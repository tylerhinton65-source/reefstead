#!/usr/bin/env python3
"""Records what the people in the opening say (OFFICETALK in js/lines.js) into voice/, one small mp3 a line.
The base computer, the radio and the yell are recorded by record-voice.py instead.
Tyler picked Jerry from samples: breezy and a little smug. The others were made in the same way.

  python3 -m venv /tmp/q/v && /tmp/q/v/bin/pip install qwen-tts faster-whisper scipy     (needs node and ffmpeg)
  HF_HUB_DISABLE_XET=1 /tmp/q/v/bin/python tools/record-people.py           (only new lines)
  add --all for everything again, or names (jerry nora teller dealer) for just those people

The voices are Qwen3-TTS (Apache 2.0, fine in a game that is sold), 4 GB, fetched once into /tmp and never put in the repo.
Nobody real is behind them: each was described in words to its VoiceDesign model, and that one recording is kept in tools/voices/,
so a new line comes out in the same voice. A new person: describe one, save the clip there, and add them to WHO.
It acts a little differently every time. A line is said again until a listener (Whisper) hears the right words."""
import difflib,json,os,re,subprocess,sys
import numpy as np,soundfile as sf
from scipy import signal

# what each person says in their clip in tools/voices/
WHO={'jerry':"Anyway. We're restructuring, and your job is going away. It's not personal. It's a spreadsheet.",
     'nora':"Fourteen versions. Honestly? I would have quit at three. Send me a postcard, okay?",
     'teller':"All of it? Oh! Are you buying a house? Honestly, that sounds smarter to me.",
     'dealer':"There she is. One owner. Quit an office, too. So, where are you headed?"}
HERE=os.path.dirname(os.path.abspath(__file__))
ROOT=os.path.join(HERE,'..')
OUT=os.path.join(ROOT,'voice')
SR=24000
TAKES=4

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

def room(x):
    """a touch of an ordinary room, and the same loudness for every line"""
    x=np.concatenate([x,np.zeros(int(SR*.15))])
    y=signal.sosfilt(signal.butter(2,80,'highpass',fs=SR,output='sos'),x)
    n=int(SR*.2)
    tail=np.random.default_rng(4).standard_normal(n)*np.exp(-np.arange(n)/SR/.04)
    y=y+.05*signal.fftconvolve(y,tail/np.sqrt((tail**2).sum()))[:len(y)]
    loud=np.sqrt(np.mean(y[np.abs(y)>.05*np.abs(y).max()]**2))
    return np.tanh(y/loud*.17)*.95

words=lambda t:re.sub(r"[^a-z ]",'',t.lower().replace('$4','four dollar').replace('14','fourteen').replace(' 3',' three')).split()

def main():
    office=json.loads(subprocess.check_output(['node','-e',
        'const s=require("fs").readFileSync(process.argv[1],"utf8");console.log(JSON.stringify(new Function(s+";return OFFICETALK")()))',
        os.path.join(ROOT,'js/lines.js')]))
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
        wav=f'/tmp/line-{name(t)}.wav'
        sf.write(wav,room(best[1]),SR)
        subprocess.check_call(['ffmpeg','-loglevel','error','-y','-i',wav,'-map_metadata','-1','-b:a','48k',f'{OUT}/{name(t)}.mp3'])
        os.remove(wav)
        print(f'{p} {best[0]:.2f} {len(best[1])/SR:.1f}s, take {i+1}: {t} | {best[2]}',flush=True)

main()
