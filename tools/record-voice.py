#!/usr/bin/env python3
"""Records what the base computer says (js/lines.js) into voice/, one small mp3 a line, with a light machine effect,
and the radio and the yell in the opening, without it. What the people there say is recorded by record-people.py.
Run it after adding or changing lines: only new ones are recorded, and clips no line uses any more are deleted.

  python3 -m venv /tmp/v && /tmp/v/bin/pip install kokoro-onnx onnx soundfile scipy
  /tmp/v/bin/python tools/record-voice.py            (needs node and ffmpeg)
  add --all to record everything again, for example after changing VOICE, or --office for just the radio and the yell

The voice is Kokoro (Apache 2.0, fine in a game that is sold). Its 325 MB model is fetched once into /tmp and never
goes in the repo. A line without a clip still works: the game falls back to the voice built into the computer."""
import json,os,subprocess,sys,urllib.request
import numpy as np,onnx,onnxruntime as ort,soundfile as sf
from scipy import signal
from kokoro_onnx.tokenizer import Tokenizer

VOICE,SPEED='bf_emma',.98
# the radio and the yell in the opening (OFFICETALK in js/lines.js): voice, speed, and how long they stop between two thoughts next to
# the base computer. More than one voice is said together. yell: pushed until it cracks. The people themselves are in record-people.py
WHO={'yell':(('am_fenrir','af_bella'),.86,0),'radio':(('am_puck',),1.05,.6)}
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
    m=onnx.load(fetch('onnx/model.onnx'))
    m.graph.output.append(onnx.helper.make_empty_tensor_value_info('/encoder/Clip_output_0'))
    return ort.InferenceSession(m.SerializeToString(),providers=['CPUExecutionProvider'])

def name(text):
    """the same sum as clip() in js/game/voice.js"""
    h=7
    for c in text:h=(h*31+ord(c))%4294967296
    return format(h,'08x')

# she says one thought at a time and stops to think in between. In seconds:
BEAT=.35        # added between two thoughts
JOKE=.6         # added before the last one, which is mostly the joke
HURRY=.75       # warnings that can't wait take this share of a pause
URGENT=('air','airmin','airlast','airend','leak','seam','blackout','nopower','fuse','fusewarn','clog','clogwarn','current','currentwarn')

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
        if i<len(at):parts.append(np.zeros(int(SR*share*(JOKE if i==len(at)-1 else BEAT))))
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

def effect(x):
    """two copies a hair off pitch, a very short metallic echo, clean top, no boom, and a small room"""
    x=np.concatenate([x,np.zeros(int(SR*.35))])
    i=np.arange(len(x));t=i/SR
    copy=lambda d,r,ph:np.interp(i-(d+.0011*np.sin(2*np.pi*r*t+ph))*SR,i,x,left=0)
    y=x+.42*copy(.011,.7,0)+.36*copy(.017,.9,2)
    c=np.zeros_like(y)
    for d,g in((.0043,.34),(.0071,-.24),(.0113,.17)):
        k=int(d*SR)
        c[k:]+=g*y[:-k]
    y=y+c+.1*x*np.sin(2*np.pi*62*t)
    y=signal.sosfilt(signal.butter(2,170,'highpass',fs=SR,output='sos'),y)
    y=y+.45*signal.sosfilt(signal.butter(1,2600,'highpass',fs=SR,output='sos'),y)
    n=int(SR*.3)
    room=np.random.default_rng(4).standard_normal(n)*np.exp(-np.arange(n)/SR/.055)
    y=y+.13*signal.fftconvolve(y,room/np.sqrt((room**2).sum()))[:len(y)]
    # the same loudness for every line, without clipping
    loud=np.sqrt(np.mean(y[np.abs(y)>.05*np.abs(y).max()]**2))
    return np.tanh(y/loud*.17)*.95

def radio(x):
    """a small old speaker: no lows, no highs, a little overdriven, with some hiss"""
    x=np.concatenate([np.zeros(int(SR*.05)),x,np.zeros(int(SR*.15))])
    y=signal.sosfilt(signal.butter(4,(380,3100),'bandpass',fs=SR,output='sos'),x)
    y=np.tanh(y/np.abs(y).max()*2.6)
    y+=.012*signal.sosfilt(signal.butter(1,(900,5000),'bandpass',fs=SR,output='sos'),np.random.default_rng(4).standard_normal(len(y)))
    loud=np.sqrt(np.mean(y[np.abs(y)>.05*np.abs(y).max()]**2))
    return np.tanh(y/loud*.16)*.95

def room(x,yell):
    """an ordinary voice in an ordinary office. A yell starts higher, breaks up a little and rings down the hall"""
    if yell:
        x=np.interp(np.arange(0,len(x),1.13),np.arange(len(x)),x)
        x=np.tanh(x/np.abs(x).max()*5)
        x=x+.6*signal.sosfilt(signal.butter(2,(900,3200),'bandpass',fs=SR,output='sos'),x)
    x=np.concatenate([x,np.zeros(int(SR*(.7 if yell else .2)))])
    y=signal.sosfilt(signal.butter(2,95,'highpass',fs=SR,output='sos'),x)
    n=int(SR*(.8 if yell else .25))
    tail=np.random.default_rng(4).standard_normal(n)*np.exp(-np.arange(n)/SR/(.17 if yell else .045))
    y=y+(.3 if yell else .09)*signal.fftconvolve(y,tail/np.sqrt((tail**2).sum()))[:len(y)]
    loud=np.sqrt(np.mean(y[np.abs(y)>.05*np.abs(y).max()]**2))
    return np.tanh(y/loud*(.3 if yell else .17))*.95

def main():
    lists,office=json.loads(subprocess.check_output(['node','-e',
        'const s=require("fs").readFileSync(process.argv[1],"utf8");console.log(JSON.stringify(new Function(s+";return[LINES,OFFICETALK]")()))',
        os.path.join(ROOT,'js/lines.js')]))
    by={t:p for p,L in office.items() for t in L.values()}
    lines=[t for L in lists.values() for t in L]+list(by)
    urgent={t for n in URGENT for t in lists.get(n,[])}
    want={name(t):t for t in lines}
    assert len(want)==len(set(lines)),'two lines share a name: change a word in one'
    os.makedirs(OUT,exist_ok=True)
    for f in os.listdir(OUT):
        if f.endswith('.mp3') and f[:-4] not in want:os.remove(os.path.join(OUT,f))
    todo={h:t for h,t in want.items() if '--all' in sys.argv or '--office' in sys.argv and t in by or not os.path.exists(f'{OUT}/{h}.mp3')}
    people=[h for h,t in todo.items() if by.get(t,'radio') not in WHO]
    for h in people:
        if not os.path.exists(f'{OUT}/{h}.mp3'):print('for record-people.py:',todo[h])
        del todo[h]
    if not todo:return print('nothing new to record')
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
        if t in by:
            voices,speed,share=WHO[by[t]]
            all=[think(*read(t,v,speed),share) if share else trim(read(t,v,speed)[0]) for v in voices]
            x=np.zeros(max(map(len,all)))
            for a in all:x[:len(a)]+=a/np.abs(a).max()
            sf.write(HERE+'line.wav',radio(x) if by[t]=='radio' else room(x,by[t]=='yell'),SR)
            subprocess.check_call(['ffmpeg','-loglevel','error','-y','-i',HERE+'line.wav','-map_metadata','-1','-b:a','40k',f'{OUT}/{h}.mp3'])
            continue
        x,spans,said=read(t,VOICE,SPEED)
        sf.write(HERE+'line.wav',effect(think(x,spans,said,HURRY if t in urgent else 1)),SR)
        subprocess.check_call(['ffmpeg','-loglevel','error','-y','-i',HERE+'line.wav','-map_metadata','-1','-b:a','40k',f'{OUT}/{h}.mp3'])
    print(len(todo),'recorded,',len(want),'in all')

main()
