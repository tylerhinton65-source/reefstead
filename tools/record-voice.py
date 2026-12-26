#!/usr/bin/env python3
"""Records what the base computer says (js/lines.js) into voice/, one small mp3 a line, with a light machine effect.
Run it after adding or changing lines: only new ones are recorded, and clips no line uses any more are deleted.

  python3 -m venv /tmp/v && /tmp/v/bin/pip install kokoro-onnx soundfile scipy
  /tmp/v/bin/python tools/record-voice.py            (needs node and ffmpeg)
  add --all to record everything again, for example after changing VOICE

The voice is Kokoro (Apache 2.0, fine in a game that is sold). Its 325 MB model is fetched once into /tmp and never
goes in the repo. A line without a clip still works: the game falls back to the voice built into the computer."""
import json,os,subprocess,sys,urllib.request
import numpy as np,onnxruntime as ort,soundfile as sf
from scipy import signal
from kokoro_onnx.tokenizer import Tokenizer

VOICE,SPEED='bf_emma',.98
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

def name(text):
    """the same sum as clip() in js/game/voice.js"""
    h=7
    for c in text:h=(h*31+ord(c))%4294967296
    return format(h,'08x')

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

def main():
    lines=json.loads(subprocess.check_output(['node','-e',
        'const s=require("fs").readFileSync(process.argv[1],"utf8");console.log(JSON.stringify(Object.values(new Function(s+";return LINES")()).flat()))',
        os.path.join(ROOT,'js/lines.js')]))
    want={name(t):t for t in lines}
    assert len(want)==len(set(lines)),'two lines share a name: change a word in one'
    os.makedirs(OUT,exist_ok=True)
    for f in os.listdir(OUT):
        if f.endswith('.mp3') and f[:-4] not in want:os.remove(os.path.join(OUT,f))
    todo={h:t for h,t in want.items() if '--all' in sys.argv or not os.path.exists(f'{OUT}/{h}.mp3')}
    if not todo:return print('nothing new to record')
    run=ort.InferenceSession(fetch('onnx/model.onnx'),providers=['CPUExecutionProvider'])
    key=[q.name for q in run.get_inputs()]
    vocab=json.load(open(fetch('tokenizer.json')))['model']['vocab']
    style=np.fromfile(fetch(f'voices/{VOICE}.bin'),dtype=np.float32).reshape(-1,1,256)
    speak=Tokenizer()
    for h,t in todo.items():
        ids=[vocab[c] for c in speak.phonemize(t,lang='en-gb' if VOICE[0]=='b' else 'en-us') if c in vocab]
        x=run.run(None,{key[0]:np.array([[0,*ids,0]],dtype=np.int64),key[1]:style[min(len(ids),509)],key[2]:np.array([SPEED],dtype=np.float32)})[0]
        sf.write('/tmp/kokoro/line.wav',effect(np.squeeze(x).astype(np.float64)),SR)
        subprocess.check_call(['ffmpeg','-loglevel','error','-y','-i','/tmp/kokoro/line.wav','-map_metadata','-1','-b:a','40k',f'{OUT}/{h}.mp3'])
    print(len(todo),'recorded,',len(want),'in all')

main()
