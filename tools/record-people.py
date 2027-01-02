#!/usr/bin/env python3
"""Records what the people in the opening say (OFFICETALK in js/lines.js) into voice/, one small mp3 a line.
The base computer and the radio are recorded by record-voice.py instead.
Tyler picked Jerry from samples: breezy and a little smug. The others were made in the same way.

  python3 -m venv /tmp/q/v && /tmp/q/v/bin/pip install qwen-tts faster-whisper scipy     (needs node and ffmpeg)
  HF_HUB_DISABLE_XET=1 /tmp/q/v/bin/python tools/record-people.py           (only new lines)
  add --all for everything again, or names (jerry nora teller dealer you ada barnaby) for just those people

The voices are Qwen3-TTS (Apache 2.0, fine in a game that is sold), 4 GB, fetched once into /tmp and never put in the repo.
Nobody real is behind them: each was described in words to its VoiceDesign model, and that one recording is kept in tools/voices/,
so a new line comes out in the same voice. A new person: describe one, save the clip there, and add them to WHO.
'you' is the player: ordinary, about thirty, dry and fed up. Your own yell for Jerry is not cloned: a shout only works once. It is the clip in tools/voices/yell.mp3 (described as an ordinary office
worker of about thirty who has had it), with the hall ringing after it. Run this with the name yell to put it in place again.
It acts a little differently every time. A line is said again until a listener (Whisper) hears the right words."""
import difflib,json,os,re,subprocess,sys
import numpy as np,soundfile as sf
from scipy import signal

# what each person says in their clip in tools/voices/
WHO={'jerry':"Anyway. We're restructuring, and your job is going away. It's not personal. It's a spreadsheet.",
     'nora':"Fourteen versions. Honestly? I would have quit at three. Send me a postcard, okay?",
     'teller':"All of it? Oh! Are you buying a house? Honestly, that sounds smarter to me.",
     'dealer':"There she is. One owner. Quit an office, too. So, where are you headed?",
     'you':"You know what? I quit. I've made fourteen versions of this thing, and I am done. I'm going to find Atlantis.",
     # Ada, on the boat of the Lost Cities Society: in their fifties, weathered by the sea, low and warm, amused and curious
     'ada':"Oh, company! I'm Ada, from the Lost Cities Society. Ten artifacts? These are wonderful. Honestly, I could look at them all day.",
     # Barnaby, on the same boat: in his sixties, a professor once, gravelly, dry and in no hurry
     'barnaby':"Morning. I'm Barnaby. Ada finds out what things are. I find out what's under the barnacles. That's most of the job, honestly."}
HERE=os.path.dirname(os.path.abspath(__file__))
ROOT=os.path.join(HERE,'..')
OUT=os.path.join(ROOT,'voice')
SR=24000
TAKES=4
# real pauses (seconds) after these words, where a line ran together (Tyler, Dec 28 2026)
PAUSE={'You get two weeks':{'severance':.85,'one':.9},'Ten more!':{'more':.75}} # the last one: Tyler, Jan 2 2027

def name(text):
    """the same sum as clip() in js/game/voice.js"""
    h=7
    for c in text:h=(h*31+ord(c))%4294967296
    return format(h,'08x')

def trim(x):
    """cut the silence at both ends"""
    loud=np.flatnonzero(np.convolve(np.abs(x),np.ones(240)/240,'same')>.02*np.abs(x).max())
    a,b=max(0,loud[0]-1200),min(len(x),loud[-1]+2400)
    x=x[a:b].copy()
    x[:240]*=np.linspace(0,1,240)
    x[-960:]*=np.linspace(1,0,960)
    return x

def pauses(x,text,heard):
    """silence put in after the words in PAUSE. heard: Whisper's words with their times"""
    want=next((dict(v) for k,v in PAUSE.items() if text.startswith(k)),{})
    env=np.convolve(np.abs(x),np.ones(480)/480,'same')
    out,pos=[],0
    for w,n in zip(heard,heard[1:]):
        s=want.pop(re.sub('[^a-z]','',w.word.lower()),0)
        if not s:continue
        # the quietest spot between the middles of the two words
        a,b=(int((k.start+k.end)/2*SR) for k in(w,n))
        c=a+int(np.argmin(env[a:b]))
        still=env[a:b]<.05*env.max()
        l=r=c-a
        while l>0 and still[l-1]:l-=1
        while r<b-a-1 and still[r+1]:r+=1
        p=x[pos:c].copy()
        p[-240:]*=np.linspace(1,0,240)
        out+=[p,np.zeros(max(0,int(s*SR)-(r-l)))]
        x=x.copy()
        x[c:c+240]*=np.linspace(0,1,240)
        pos=c
    if want:print('no pause after',*want)
    return np.concatenate([*out,x[pos:]])

def room(x,ring=.05,long=.04,rest=.15,level=.17):
    """a touch of an ordinary room, and the same loudness for every line"""
    x=np.concatenate([x,np.zeros(int(SR*rest))])
    y=signal.sosfilt(signal.butter(2,80,'highpass',fs=SR,output='sos'),x)
    n=int(SR*long*5)
    tail=np.random.default_rng(4).standard_normal(n)*np.exp(-np.arange(n)/SR/long)
    y=y+ring*signal.fftconvolve(y,tail/np.sqrt((tail**2).sum()))[:len(y)]
    loud=np.sqrt(np.mean(y[np.abs(y)>.05*np.abs(y).max()]**2))
    return np.tanh(y/loud*level)*.95

def save(x,text):
    wav=f'/tmp/line-{name(text)}.wav'
    sf.write(wav,x,SR)
    subprocess.check_call(['ffmpeg','-loglevel','error','-y','-i',wav,'-map_metadata','-1','-b:a','48k',f'{OUT}/{name(text)}.mp3'])
    os.remove(wav)

def shout(text):
    x=np.frombuffer(subprocess.check_output(['ffmpeg','-loglevel','error','-i',os.path.join(HERE,'voices/yell.mp3'),'-ar',str(SR),'-ac','1','-f','f32le','-']),np.float32)
    save(room(trim(x.astype(np.float64)),.16,.14,.6,.27),text)

words=lambda t:re.sub(r"[^a-z ]",'',t.lower().replace('$4','four dollar').replace('14','fourteen').replace(' 3',' three')).split()

def main():
    office=json.loads(subprocess.check_output(['node','-e',
        'const s=require("fs").readFileSync(process.argv[1],"utf8");console.log(JSON.stringify(new Function(s+";return OFFICETALK")()))',
        os.path.join(ROOT,'js/lines.js')]))
    if 'yell' in sys.argv or not os.path.exists(f"{OUT}/{name(office['yell']['jerry'])}.mp3"):shout(office['yell']['jerry'])
    if sys.argv[1:]==['yell']:return
    only=[a for a in sys.argv[1:] if a in WHO]
    todo=[(p,t) for p in WHO for t in office[p].values()
          if (p in only or '--all' in sys.argv or not only and not os.path.exists(f'{OUT}/{name(t)}.mp3'))]
    if not todo:return print('nothing new to record')
    import torch
    from qwen_tts import Qwen3TTSModel
    from faster_whisper import WhisperModel
    model=Qwen3TTSModel.from_pretrained(os.environ.get('VOICES','Qwen/Qwen3-TTS-12Hz-1.7B-Base'),device_map='cpu',dtype=torch.bfloat16)
    ear=WhisperModel('base.en',compute_type='int8')
    torch.manual_seed(3)
    ref={}
    for p,t in todo:
        if p not in ref:ref[p]=model.create_voice_clone_prompt(ref_audio=os.path.join(HERE,'voices',p+'.mp3'),ref_text=WHO[p])
        best=(-1,None,'')
        for i in range(TAKES):
            w,sr=model.generate_voice_clone(text=t,language='English',voice_clone_prompt=ref[p])
            assert sr==SR
            x=trim(np.asarray(w[0],dtype=np.float64))
            heard=' '.join(s.text for s in ear.transcribe(signal.resample_poly(x,2,3).astype(np.float32))[0])
            like=difflib.SequenceMatcher(None,words(t),words(heard)).ratio()
            if len(x)/SR>2+len(t)*.11:like-=.5 # it sometimes rambles on
            if like>best[0]:best=(like,x,heard)
            if like>.92:break
        x=best[1]
        if any(t.startswith(k) for k in PAUSE):
            x=pauses(x,t,[w for s in ear.transcribe(signal.resample_poly(x,2,3).astype(np.float32),word_timestamps=True)[0] for w in s.words])
        save(room(x),t)
        print(f'{p} {best[0]:.2f} {len(best[1])/SR:.1f}s, take {i+1}: {t} | {best[2]}',flush=True)

if __name__=='__main__':main()
