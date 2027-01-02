#!/usr/bin/env python3
"""Works out how lips move in the recordings of the people in the opening (OFFICETALK in js/lines.js) and writes js/lips.js.
Tyler, Dec 31 2026: "can we try to match his lip movements with the talk track better?"
Run it after record-people.py, in the same surroundings: /tmp/q/v/bin/python tools/lips.py

A listener (Whisper) is told the words and says when each one is spoken. Its letters give the shapes: wide for a, spread for e and i, round for o and u,
shut for m, b and p. How loud the recording is at that moment says how far the mouth opens, so it is always shut in a pause.
25 letters a second: A is shut, then seven steps wide (B to H), seven spread (I to O) and seven round (P to V)."""
import json,os,re,subprocess
import numpy as np
from faster_whisper import WhisperModel
from faster_whisper.audio import pad_or_trim
from faster_whisper.tokenizer import Tokenizer
ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')
FPS=25
SR=16000
WHO=['jerry','nora','teller','dealer','ada','barnaby']
# letters to sounds, longest first: a wide, e spread, o round, m shut, f nearly shut, n in between (no shape of its own)
SOUNDS=[('ough','oo'),('tion','non'),('igh','ae'),('you','eo'),('oul','o'),('ow','ao'),('ou','ao'),('oo','oo'),('ee','ee'),('ea','ee'),('ai','ee'),('ay','ee'),('oa','oo'),
 ('ph','f'),('th','n'),('wh','o'),('qu','no'),('a','a'),('e','e'),('i','e'),('o','o'),('u','o'),('y','e'),('w','o'),('m','m'),('b','m'),('p','m'),('f','f'),('v','f')]
FULL={'a':1,'e':.75,'o':.85,'m':0,'f':.12,'n':.32}

def name(text):
    h=7
    for c in text:h=(h*31+ord(c))%4294967296
    return format(h,'08x')

def sounds(word):
    w,out=re.sub('[^a-z]','',word.lower()),''
    if len(w)>3 and w.endswith('e') and w[-2] not in 'aeiou':w=w[:-1] # a last e is not heard
    while w:
        for k,v in SOUNDS:
            if w.startswith(k):
                out+=v
                w=w[len(k):]
                break
        else:
            out+='n'
            w=w[1:]
    return out or 'n'

def main():
    office=json.loads(subprocess.check_output(['node','-e',
        'const s=require("fs").readFileSync(process.argv[1],"utf8");console.log(JSON.stringify(new Function(s+";return OFFICETALK")()))',
        os.path.join(ROOT,'js/lines.js')]))
    ear=WhisperModel('base.en',compute_type='int8')
    tok=Tokenizer(ear.hf_tokenizer,False)
    rows=[]
    for p in WHO:
        for t in office[p].values():
            x=np.frombuffer(subprocess.check_output(['ffmpeg','-loglevel','error','-i',f'{ROOT}/voice/{name(t)}.mp3','-ar',str(SR),'-ac','1','-f','f32le','-']),np.float32)
            n=len(x)*FPS//SR+1
            loud=np.array([np.sqrt(np.mean(x[max(0,int((i-.5)*SR/FPS)):int((i+.5)*SR/FPS)+1]**2)) for i in range(n)])
            loud=np.clip((loud/np.percentile(loud,92)-.07)/.75,0,1)**.7
            shape=['n']*n
            f=ear.feature_extractor(x)
            words=ear.find_alignment(tok,[tok.encode(' '+t)],ear.encode(pad_or_trim(f)),f.shape[-1]//2*2)[0]
            for w in words:
                q=sounds(w['word'])
                if not re.search('[a-z0-9]',w['word'].lower()):continue
                # the part of the word's time where something is heard
                own=[i for i in range(round(w['start']*FPS),min(n,round(w['end']*FPS)+1)) if loud[i]>.12]
                if not own:continue
                size=[1.5 if c in'aeo' else .8 for c in q]
                edge=np.cumsum([0]+size)/sum(size)*len(own)
                for c,l,r in zip(q,edge,edge[1:]):
                    for i in range(round(l),min(len(own),max(round(r),round(l)+1))):shape[own[i]]=c
            out,last='','e'
            for i,c in enumerate(shape):
                k=int(round(7*loud[i]*FULL[c]))
                if c in'aeo':last=c
                out+=chr(65+(0 if k==0 else k+7*'aeo'.index(last)))
            rows.append(f"  '{name(t)}':'{out}'")
            print(p,t[:40],'|',' '.join(f"{w['word'].strip()}{w['start']:.1f}" for w in words)[:110],out,flush=True)
    open(os.path.join(ROOT,'js/lips.js'),'w').write('''/* How the lips move in each recording of the opening, 25 letters a second. Made by tools/lips.py, don't edit by hand.
   A is shut, B to H opens wide (a), I to O spread (e), P to V round (o). LIPS.at(clip, seconds) gives [how open, wide, spread, round]
   or null for a recording that is not in here. js/game/intro.js asks and js/game/cast.js moves the face. One global: LIPS. */
const LIPS=(()=>{
const T={
'''+',\n'.join(rows)+'''
};
const out=[0,0,0,0];
function at(clip,t){
  const s=T[clip.slice(-12,-4)],p=t*25;
  if(!s)return null;
  out.fill(0);
  // between two letters it is a bit of both
  for(const[i,k]of[[Math.floor(p),1-p%1],[Math.floor(p)+1,p%1]]){
    const v=(s.charCodeAt(i)||65)-65;
    if(v>0){
      const w=(v-1)%7/7+1/7;
      out[0]+=w*k;
      out[1+Math.floor((v-1)/7)]+=w*k
    }
  }
  return out
}
return{at,T}
})();
''')
if __name__=='__main__':main()
