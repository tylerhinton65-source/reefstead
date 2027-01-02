#!/usr/bin/env python3
"""Records what the base computer says (js/lines.js) into voice/, one small mp3 a line, and the radio in the opening.
What the people there say, and your own yell, is recorded by record-people.py.
Run it after adding or changing lines: only new ones are recorded, and clips no line uses any more are deleted.

  python3 -m venv /tmp/q/v && /tmp/q/v/bin/pip install qwen-tts faster-whisper scipy pyworld "setuptools<81" kokoro-onnx onnx
  HF_HUB_DISABLE_XET=1 /tmp/q/v/bin/python tools/record-voice.py            (needs node and ffmpeg, about half a minute a line)
  add --all to record everything again, --sound to only do the computer sound again from the takes kept in /tmp (it records the ones that are missing),
  or --office for just the radio

PAM is Tyler's pick from samples (Dec 28 2026): "Northern light, now British", a warm Englishwoman who talks to you like
somebody who likes you, with a little machine laid over it. Nobody real is behind her. Her accent and way of speaking come
from tools/voices/pam.mp3 (a British voice of Kokoro) and the color of her voice from tools/voices/pam-tone.mp3 (described in
words to Qwen3-TTS, which can't do British accents by itself: the first try came out American). Qwen3-TTS puts them together
(both Apache 2.0, fine in a game that is sold), so a new line comes out in the same voice. A line is said again until a listener (Whisper) hears the right words.
The radio is Kokoro (Apache 2.0 too). The models are fetched once into /tmp and never go in the repo.
A line without a clip still works: the game falls back to the voice built into the computer."""
import dataclasses,difflib,json,os,re,subprocess,sys,urllib.request
import numpy as np,soundfile as sf
from scipy import signal

# what PAM says in tools/voices/pam.mp3, how high she speaks (Hz), and how much machine is in her voice, 0 to 1
SAID=("Welcome home. You have zero meetings today. I checked twice, because it makes me happy. You're still cutting iron by hand. "
      "It's very noble. Let the machine do it. I'd help, but I have no arms. Thirty seconds of oxygen. Up is a lovely direction.")
PITCH=205
MACHINE=.3
TAKES=4
RAW='/tmp/pam-takes/'
# the radio in the opening (OFFICETALK in js/lines.js): voice, speed, and how long they stop between two thoughts next to
# the base computer. More than one voice is said together. The people themselves are in record-people.py
WHO={'radio':(('am_puck',),1.05,.6)}
ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')
OUT=os.path.join(ROOT,'voice')
WEB='https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX/resolve/main/'
HERE='/tmp/kokoro/'
SR=24000

def fetch(name):
    p=HERE+name
    if not os.path.exists(p):
        os.makedirs(os.path.dirname(p),exist_ok=True)
        urllib.request.urlretrieve(WEB+name,p+'.part')
        os.replace(p+'.part',p)
    return p

def model():
    """the voice, also telling how long each sound lasts: it works that out inside but doesn't hand it over"""
    import onnx,onnxruntime as ort
    m=onnx.load(fetch('onnx/model.onnx'))
    m.graph.output.append(onnx.helper.make_empty_tensor_value_info('/encoder/Clip_output_0'))
    return ort.InferenceSession(m.SerializeToString(),providers=['CPUExecutionProvider'])

def name(text):
    """the same sum as clip() in js/game/voice.js"""
    h=7
    for c in text:h=(h*31+ord(c))%4294967296
    return format(h,'08x')

# she says one thought at a time and stops to think in between. In seconds:
BEAT=.5         # between two thoughts
JOKE=.8         # before the last one, which is mostly the joke
RADIO=(.35,.6)  # the same for the radio, added to the gaps it has
COMMA=.28       # at least, after a comma that joins two thoughts
MELODY=10       # how far her voice goes up and down in a line, in semitones: flatter lines get more
HURRY=.75       # warnings that can't wait take this share of a pause
URGENT=('air','airlast','airend','leak','seam','blackout','nopower','fuse','fusewarn','current','currentwarn')

def cuts(tokens,spans,x):
    """where one thought ends and the next begins: the quietest moment around each full stop inside the line.
    The line is spoken in one go, because the voice adds a stray breath to a thought that is recorded alone"""
    ends=np.cumsum(spans)*len(x)/np.sum(spans)
    quiet=np.convolve(np.abs(x),np.ones(480)/480,'same')
    out=[]
    for i,c in enumerate(tokens):
        if c not in '.!?…' or tokens[i+1] in '.!?…' or not any(q.isalpha() for q in tokens[i:]):continue
        a=int(ends[i-1]-.02*SR)
        b=int(ends[min(i+1,len(ends)-1)]+.01*SR)
        out.append(a+int(np.argmin(quiet[a:b])))
    return out

def think(x,spans,said,share=1):
    """the same line with the gaps between its thoughts made longer. share: how much of a pause this speaker takes"""
    at=cuts([' ',*said,' '],np.squeeze(spans),x)
    parts=[]
    for i,(a,b)in enumerate(zip([0,*at],[*at,len(x)])):
        p=x[a:b].copy()
        if i:p[:120]*=np.linspace(0,1,120)
        if i<len(at):p[-240:]*=np.linspace(1,0,240)
        parts.append(p)
        if i<len(at):parts.append(np.zeros(int(SR*share*RADIO[i==len(at)-1])))
    return trim(np.concatenate(parts))

def trim(x):
    """cut the silence the voice puts at both ends"""
    loud=np.flatnonzero(np.convolve(np.abs(x),np.ones(240)/240,'same')>.012*np.abs(x).max()/.6)
    if not len(loud):return x
    a,b=max(0,loud[0]-2400),min(len(x),loud[-1]+1200)
    x=x[a:b].copy()
    x[:240]*=np.linspace(0,1,240)
    x[-960:]*=np.linspace(1,0,960)
    return x

def words(t):
    t=t.lower().replace('...',' ').replace('-',' ')
    for a,b in(('60','sixty'),('30','thirty'),('10','ten'),('okay','ok')):t=t.replace(a,b)
    return re.sub(r"[^a-z ]",'',t).split()

def joints(x,text,heard):
    """where one thought ends and the next begins: (how long to stop there in seconds, start and end of the quiet stretch,
    whether it is the end of a sentence). heard: Whisper's words with their times"""
    H=[''.join(words(w.word)) for w in heard]
    M={a+k:b+k for a,b,c in difflib.SequenceMatcher(None,words(text),H,False).get_matching_blocks() for k in range(c)}
    env=np.convolve(np.abs(x),np.ones(480)/480,'same')
    said=[q for q in re.split(r'(?<=[.?!,]) |(?<=[.][.][.])',text) if q]
    last=max([j for j,q in enumerate(said[:-1]) if q[-1]!=','],default=-1)
    out=[]
    n=0
    for j,q in enumerate(said[:-1]):
        n+=len(words(q))
        # a comma with a whole thought after it is a small stop. "Water and food" and "please" are not a thought
        if q[-1]==',' and (len(words(said[j+1]))<3 or re.match(r"\w+ (and|or) \w+\W*$",said[j+1])):continue
        i=M.get(n-1,M.get(n,0)-1)
        if i<0 or i+1>=len(heard):continue
        a,b=(int((heard[k].start+heard[k].end)/2*SR) for k in(i,i+1))
        # the longest quiet stretch between the middles of the two words, or the quietest moment if she ran on
        best=(0,0)
        start=None
        for k,e in enumerate([*(env[a:b]<.03*env.max()),False]):
            if e and start is None:start=k
            if not e and start is not None:
                if k-start>best[1]-best[0]:best=(start,k)
                start=None
        if best[1]==0:best=(int(np.argmin(env[a:b])),)*2 if b>a else (0,0)
        out.append((COMMA if q[-1]==',' else JOKE if j==last else BEAT,a+best[0],a+best[1],q[-1]!=','))
    return out

def rushed(x,text,heard):
    """how many thoughts she ran together"""
    return sum(b-a<.05*SR for _,a,b,_ in joints(x,text,heard))

def pauses(x,text,heard,share=1):
    """every gap between two sentences the same length, a longer one before the last, and a small stop after a comma.
    Also tells where each sentence starts"""
    out=[]
    marks=[0]
    pos=0
    for stop,A,B,end in joints(x,text,heard):
        want=int(stop*share*SR)
        if not end and B-A>=want:continue # she already took her time
        keep=min(int(.09*SR),max(72,(B-A)//2))
        x=x.copy()
        p=x[pos:A+keep].copy()
        p[-keep:]*=np.linspace(1,0,keep)
        out+=[p,np.zeros(max(0,want-2*keep))]
        x[B-keep:B]*=np.linspace(0,1,keep)
        pos=B-keep
        if end:marks.append(sum(map(len,out)))
    return np.concatenate([*out,x[pos:]]),marks

def spread(f):
    """how much her voice goes up and down, in semitones"""
    return float(np.subtract(*np.percentile(12*np.log2(f[f>0]),[95,5])))

def lively(x,marks,text):
    """more ups and downs when a line came out flat, and no two sentences in a row at the same height, the way people
    talk: a question starts higher, and the joke at the end comes a little lower"""
    import pyworld as pw
    x=np.concatenate([x,np.zeros(1200)]).astype(np.float64)
    f,t=pw.harvest(x,SR,f0_floor=80,f0_ceil=600)
    f=pw.stonemask(x,f,t,SR)
    note=12*np.log2(np.maximum(f,1))
    more=np.clip(MELODY/spread(f),1,1.35)
    said=re.split(r'(?<=[.?!]) |(?<=[.][.][.])',text)
    ends=[*marks[1:],len(x)]
    mid=np.median(note[f>0])
    new=note.copy()
    before=None
    for i,(a,b) in enumerate(zip(marks,ends)):
        at=(t*SR>=a)&(t*SR<b)
        on=at&(f>0)
        if on.sum()<10:continue
        own=np.median(note[on])
        up=0
        if before is not None and abs(own-before)<1.2:
            q=len(said)==len(marks) and said[i].endswith('?')
            up=1.3 if q else -1 if i==len(marks)-1 else 1 if own>=before else -1
        new[at]=mid+(own-mid)+up+(note[at]-own)*more
        before=own+up
    if more<1.03 and np.allclose(new,note):return x
    f2=np.where(f>0,np.clip(2**(new/12),90,520),0)
    return pw.synthesize(f2,pw.cheaptrick(x,f,t,SR),pw.d4c(x,f,t,SR),SR)

def level(y,to=.17):
    """the same loudness for every line, without clipping"""
    return np.tanh(y/np.sqrt(np.mean(y[np.abs(y)>.05*np.abs(y).max()]**2))*to)*.95

def computer(x,much=MACHINE):
    """her voice taken apart and put together again: steps between the notes, less breath, a quiet copy an octave up,
    a very short metallic echo, less chest and more small speaker, and a small room. She still talks like a person"""
    import pyworld as pw
    x=np.concatenate([np.zeros(600),x,np.zeros(int(SR*.4))]).astype(np.float64)
    f,t=pw.harvest(x,SR,f0_floor=80,f0_ceil=600)
    f=pw.stonemask(x,f,t,SR)
    tone=pw.cheaptrick(x,f,t,SR)
    breath=pw.d4c(x,f,t,SR)
    note=12*np.log2(np.maximum(f,1)/440)
    f=np.where(f>0,440*2**((note+(np.round(note)-note)*(.35+.6*much))/12),0)
    fit=lambda y:level(np.pad(y[:len(x)],(0,max(0,len(x)-len(y)))))
    v=fit(pw.synthesize(f,tone,breath**(1+1.2*much),SR))
    high=fit(pw.synthesize(f*2,tone,breath**2,SR))
    i=np.arange(len(x))
    late=np.interp(i-(.013+.0009*np.sin(2*np.pi*.8*i/SR))*SR,i,v,left=0)
    y=(.62-.5*much)*level(x)+(.38+.5*much)*v+(.03+.09*much)*high+(.1+.24*much)*late
    c=np.zeros_like(y)
    for d,g in((.0043,.3),(.0071,-.2)):
        k=int(d*SR)
        c[k:]+=g*(.25+.75*much)*y[:-k]
    y=signal.sosfilt(signal.butter(2,130,'highpass',fs=SR,output='sos'),y+c)
    y=y-(.3+.3*much)*signal.sosfiltfilt(signal.butter(1,320,'lowpass',fs=SR,output='sos'),y)
    y=y+(.5+.7*much)*signal.sosfiltfilt(signal.butter(1,2200,'highpass',fs=SR,output='sos'),y)
    n=int(SR*.25)
    room=np.random.default_rng(4).standard_normal(n)*np.exp(-np.arange(n)/SR/.05)
    return level(y+.1*signal.fftconvolve(y,room/np.sqrt((room**2).sum()))[:len(y)])

def listener():
    from faster_whisper import WhisperModel
    ear=WhisperModel('base.en',compute_type='int8')
    def hear(x):
        return [w for s in ear.transcribe(signal.resample_poly(x,2,3).astype(np.float32),word_timestamps=True)[0] for w in s.words]
    return hear

def pam(todo,urgent):
    """record these lines ({clip name: words}), or only do the sound of kept takes again"""
    import pyworld as pw
    os.makedirs(RAW,exist_ok=True)
    hear=listener()
    say=None
    for h,t in todo.items():
        raw=f'{RAW}{h}.wav'
        if '--sound' in sys.argv and os.path.exists(raw):x=sf.read(raw)[0]
        else:
            if not say:
                import torch
                from qwen_tts import Qwen3TTSModel
                m=Qwen3TTSModel.from_pretrained('Qwen/Qwen3-TTS-12Hz-1.7B-Base',device_map='cpu',dtype=torch.bfloat16)
                her=lambda f:m.create_voice_clone_prompt(ref_audio=os.path.join(ROOT,'tools/voices',f),ref_text=SAID)[0]
                me=[dataclasses.replace(her('pam.mp3'),ref_spk_embedding=her('pam-tone.mp3').ref_spk_embedding)]
                def say(t,i):
                    torch.manual_seed(i+1)
                    long=int((3+len(t)*.1)*12.5) # 12.5 steps a second. Without a limit it sometimes never stops
                    # she runs over some commas. With a full stop there she takes a breath, so every other try has those
                    if i%2:t=re.sub(r', (?=(\S+ ){2})(?!\w+ (and|or) )',lambda q:'. ',t)
                    return trim(np.asarray(m.generate_voice_clone(text=t,language='English',voice_clone_prompt=me,max_new_tokens=long)[0][0],dtype=np.float64))
            best=(-9,None,'')
            for i in range(TAKES):
                x=say(t,i)
                h2=hear(x)
                got=' '.join(w.word.strip() for w in h2)
                f=pw.harvest(x,SR,f0_floor=80,f0_ceil=600)[0]
                off=abs(12*np.log2(np.median(f[f>0])/PITCH))
                like=difflib.SequenceMatcher(None,words(t),words(got),False).ratio()-.04*max(0,off-2)-.5*(len(x)/SR>2.5+len(t)*.1)-.04*rushed(x,t,h2)-.02*max(0,7-spread(f))
                if like>best[0]:best=(like,x,got)
                if like>.97:break
            x=best[1]
            sf.write(raw,x,SR)
            print(f'{h} {best[0]:.2f} {len(x)/SR:.1f}s, take {i+1}: {t} | {best[2]}',flush=True)
        x,marks=pauses(x,t,hear(x),HURRY if t in urgent else 1)
        save(computer(lively(x,marks,t)),f'{OUT}/{h}.mp3')

def save(x,to):
    wav=f'/tmp/line-{os.path.basename(to)}.wav'
    sf.write(wav,x,SR)
    subprocess.check_call(['ffmpeg','-loglevel','error','-y','-i',wav,'-map_metadata','-1','-b:a','40k',to])
    os.remove(wav)

def radio(x):
    """a small old speaker: no lows, no highs, a little overdriven, with some hiss"""
    x=np.concatenate([np.zeros(int(SR*.05)),x,np.zeros(int(SR*.15))])
    y=signal.sosfilt(signal.butter(4,(380,3100),'bandpass',fs=SR,output='sos'),x)
    y=np.tanh(y/np.abs(y).max()*2.6)
    y+=.012*signal.sosfilt(signal.butter(1,(900,5000),'bandpass',fs=SR,output='sos'),np.random.default_rng(4).standard_normal(len(y)))
    loud=np.sqrt(np.mean(y[np.abs(y)>.05*np.abs(y).max()]**2))
    return np.tanh(y/loud*.16)*.95

def main():
    lists,office=json.loads(subprocess.check_output(['node','-e',
        'const s=require("fs").readFileSync(process.argv[1],"utf8");console.log(JSON.stringify(new Function(s+";return[{...LINES,keyless:Object.values(KEYLESS)},OFFICETALK]")()))',
        os.path.join(ROOT,'js/lines.js')]))
    by={t:p for p,L in office.items() for t in L.values()}
    lines=[t for L in lists.values() for t in L]+list(by)
    urgent={t for n in URGENT for t in lists.get(n,[])}
    want={name(t):t for t in lines}
    assert len(want)==len(set(lines)),'two lines share a name: change a word in one'
    os.makedirs(OUT,exist_ok=True)
    for f in os.listdir(OUT):
        if f.endswith('.mp3') and f[:-4] not in want:os.remove(os.path.join(OUT,f))
    todo={h:t for h,t in want.items() if '--all' in sys.argv or '--sound' in sys.argv and t not in by or '--office' in sys.argv and t in by or not os.path.exists(f'{OUT}/{h}.mp3')}
    people=[h for h,t in todo.items() if by.get(t,'radio') not in WHO]
    for h in people:
        if not os.path.exists(f'{OUT}/{h}.mp3'):print('for record-people.py:',todo[h])
        del todo[h]
    if not todo:return print('nothing new to record')
    hers={h:t for h,t in todo.items() if t not in by}
    if hers:pam(hers,urgent)
    todo={h:t for h,t in todo.items() if t in by}
    if not todo:return print(len(hers),'recorded,',len(want),'in all')
    from kokoro_onnx.tokenizer import Tokenizer
    run=model()
    key=[q.name for q in run.get_inputs()]
    vocab=json.load(open(fetch('tokenizer.json')))['model']['vocab']
    speak=Tokenizer()
    def read(t,voice,speed):
        style=np.fromfile(fetch(f'voices/{voice}.bin'),dtype=np.float32).reshape(-1,1,256)
        said=[c for c in speak.phonemize(t,lang='en-gb' if voice[0]=='b' else 'en-us') if c in vocab]
        ids=[0,*(vocab[c] for c in said),0]
        x,spans=run.run(None,{key[0]:np.array([ids],dtype=np.int64),key[1]:style[min(len(said),509)],key[2]:np.array([speed],dtype=np.float32)})[:2]
        return np.squeeze(x).astype(np.float64),spans,said
    for h,t in todo.items():
        voices,speed,share=WHO[by[t]]
        all=[think(*read(t,v,speed),share) if share else trim(read(t,v,speed)[0]) for v in voices]
        x=np.zeros(max(map(len,all)))
        for a in all:x[:len(a)]+=a/np.abs(a).max()
        save(radio(x),f'{OUT}/{h}.mp3')
    print(len(todo)+len(hers),'recorded,',len(want),'in all')

main()
