/* ---------- Ready-made shots for the promo video ----------
   In the film camera (F8, film.js) the keys 1 to 7 each film one shot, and 0 films them all. The game sets up the scene, flies the
   camera, and draws every frame on its own time: a 60th of a second passes in the game however long the drawing takes, so the film
   is perfectly smooth on any computer, always 1920 x 1080 and drawn at twice that size first. It comes out as one video file
   without sound. Shift and a number only plays the shot on the screen.
   The scenes are other games than yours. Yours is saved and set aside first (`mine`), nothing at all is saved while SHOTS.on (saves.js),
   and yours is put back at the end, also when you stop halfway with F8 or something goes wrong.
   A new shot is one more entry in LIST: name, seconds, set() to build the scene, and pose(t) for where the camera is, or each(t). */
const SHOTS=(()=>{
const W=1920,H9=1080,FPS=60;
const api={on:false,wide:0,hands:false,film,camera,cancel,keys,pose:null,LIST:[]};
let halt=false;
const wait=ms=>new Promise(r=>setTimeout(r,ms));

const note=document.createElement('div');
note.id='shotnote';
note.hidden=true;
document.body.append(note);
function tell(t){
  note.textContent=t;
  note.hidden=!t
}

/* ---- a small video file: Matroska, one picture track ---- */
const bytes=n=>{const b=[];do{b.unshift(n%256);n=Math.floor(n/256)}while(n);return b};
const text=s=>[...new TextEncoder().encode(s)];
const float=x=>[...new Uint8Array(new Float64Array([x]).buffer)].reverse();
const long=n=>[1,...Array.from({length:7},(_,i)=>Math.floor(n/256**(6-i))%256)];
const tag=(id,...L)=>{const b=L.flat();return[...bytes(id),...long(b.length),...b]};
function movie(codec,extra,frames){
  const parts=[],STEP=100000; // times in tenths of a millisecond
  parts.push(new Uint8Array([
    ...tag(0x1A45DFA3,tag(0x4286,[1]),tag(0x42F7,[1]),tag(0x42F2,[4]),tag(0x42F3,[8]),tag(0x4282,text('matroska')),tag(0x4287,[4]),tag(0x4285,[2])),
    ...bytes(0x18538067),1,255,255,255,255,255,255,255, // as long as it turns out to be
    ...tag(0x1549A966,tag(0x2AD7B1,bytes(STEP)),tag(0x4489,float(frames.length/FPS*1e4)),tag(0x4D80,text('shots')),tag(0x5741,text('shots'))),
    ...tag(0x1654AE6B,tag(0xAE,tag(0xD7,[1]),tag(0x73C5,[1]),tag(0x83,[1]),tag(0x9C,[0]),tag(0x86,text(codec)),tag(0x23E383,bytes(Math.round(1e9/FPS))),
      extra?tag(0x63A2,[...extra]):[],tag(0xE0,tag(0xB0,bytes(W)),tag(0xBA,bytes(H9)))))
  ]));
  let at=0;
  for(let i=0;i<frames.length;){
    let j=i+1,size=0;
    while(j<frames.length&&!frames[j].key)j++;
    at=Math.round(i/FPS*1e4);
    const head=tag(0xE7,bytes(at)),L=[];
    size=head.length;
    for(let k=i;k<j;k++){
      const f=frames[k],t=Math.round(k/FPS*1e4)-at,h=new Uint8Array([0xA3,...long(f.data.length+4),0x81,t>>8,t&255,f.key?0x80:0]);
      L.push(h,f.data);
      size+=h.length+f.data.length
    }
    parts.push(new Uint8Array([...bytes(0x1F43B675),...long(size),...head]),...L);
    i=j
  }
  return new Blob(parts,{type:'video/x-matroska'})
}
async function camera(){
  if(!window.VideoEncoder)return null;
  for(const[c,id]of[['avc1.64002A','V_MPEG4/ISO/AVC'],['avc1.4D402A','V_MPEG4/ISO/AVC'],['vp09.00.41.08','V_VP9']]){
    const o={codec:c,width:W,height:H9,framerate:FPS,bitrate:5e7,latencyMode:'quality',...(c[0]=='a'?{avc:{format:'avc'}}:{})};
    try{if(!(await VideoEncoder.isConfigSupported(o)).supported)continue}catch(e){continue}
    const q={frames:[],id,extra:null,bad:null,n:0};
    q.enc=new VideoEncoder({
      output(k,m){
        const d=new Uint8Array(k.byteLength);
        k.copyTo(d);
        q.frames.push({data:d,key:k.type=='key'});
        if(m&&m.decoderConfig&&m.decoderConfig.description)q.extra=new Uint8Array(m.decoderConfig.description.slice?m.decoderConfig.description.slice(0):m.decoderConfig.description)
      },
      error(e){q.bad=e}
    });
    q.enc.configure(o);
    const cv=document.createElement('canvas'),x=cv.getContext('2d',{alpha:false});
    cv.width=W;
    cv.height=H9;
    x.imageSmoothingQuality='high';
    q.take=async first=>{
      x.drawImage(gl.domElement,0,0,W,H9);
      const f=new VideoFrame(cv,{timestamp:Math.round(q.n*1e6/FPS),duration:Math.round(1e6/FPS)});
      q.enc.encode(f,{keyFrame:first||q.n%FPS==0});
      f.close();
      q.n++;
      while(q.enc.encodeQueueSize>6&&!q.bad)await wait(4);
      if(q.bad)throw q.bad
    };
    q.done=async()=>{await q.enc.flush();q.enc.close();return movie(q.id,q.extra,q.frames)};
    return q
  }
  return null
}

/* ---- scenes ---- */
const ss01=t=>t*t*(3-2*t);
// a smooth flight through points [x,y,z], always looking along points of its own. soft: how gently it starts and stops, 0 to 1
function flight(P,L,sec,soft=.35){
  const c=q=>new T.CatmullRomCurve3(q.map(a=>new T.Vector3(...a)),false,'centripetal'),a=c(P),b=c(L),p=new T.Vector3,to=new T.Vector3;
  return t=>{
    const u=clamp(t/sec,0,1),k=mix(u,ss01(u),soft);
    a.getPointAt(k,p);
    if(L.length>1)b.getPoint(k,to);else to.set(...L[0]);
    return aimed(p,to)
  }
}
const out={p:new T.Vector3,yaw:0,pit:0};
function aimed(p,to){
  out.p.copy(p);
  out.yaw=Math.atan2(p.x-to.x,p.z-to.z);
  out.pit=Math.atan2(to.y-p.y,Math.hypot(p.x-to.x,p.z-to.z));
  return out
}
function swim(){
  if(ride)stopRide();
  if(D.sub)leaveSub();
  if(!D.on)diveIn();
  if(D.in||SHIP.b&&SHIP.go)podOut();
  D.in=false;
  D.dry=false;
  D.menu=D.cruise=false;
  D.v.set(0,0,0)
}
const plain=(time=.42)=>{
  load({v:1,story:1,time,best:0,b:[['pod',0,0,.7,0]],l:[],told:1,told3:1,hello:1,kit:1});
  swim()
};
const town=(time=.42)=>{
  SHOWCASE.stage(time);
  swim()
};
// let the place fill up: landmarks are built a little each frame, fish arrive, plants grow in
async function settle(sec,go){
  for(let i=0;i<sec*30&&!halt;i++){
    D.v.set(0,0,0);
    if(go)go(i/30);
    step(1/30);
    if(i%6==5)await wait(0)
  }
}
const hold=t=>{city.time=t;jump=null};
const local=(A,L)=>L.map(([a,b,y])=>{const[x,z]=A.toWorld(a,b);return[x,A.PLAN.y+y,z]});

// how many of a few sight lines between two points something really drawn gets in the way of, plants too. Slow: a few dozen at most
const ray=new T.Raycaster;
function inView(from,to,wide,end=.8){
  const d=new T.Vector3,q=new T.Vector3,right=new T.Vector3(to.z-from.z,0,from.x-to.x).normalize();
  let n=0;
  for(const[a,b]of[[0,0],[-wide,0],[wide,0],[0,wide],[0,-wide*.4]]){
    q.copy(to).addScaledVector(right,a);
    q.y+=b;
    d.copy(q).sub(from);
    ray.far=d.length()-end;
    ray.near=.15;
    ray.camera=cam;
    ray.set(from,d.normalize());
    // one thing at a time: a few kinds can't be asked
    if(scene.children.some(o=>{
      if(o==dome)return false;
      try{return ray.intersectObject(o,true).some(h=>h.object.isMesh&&!h.object.material.transparent)}catch(e){return false}
    }))n++
  }
  return n
}
// the best stretch of a monorail track to film from beside it: `far` metres out, for `run` metres, with nothing in the way
function clearRun(l,far,run){
  const L=inWay({}).filter(o=>o[2]!=1.3),p=new T.Vector3,at=new T.Vector3,along=new T.Vector3;
  const all=[];
  for(const d of[1,-1])for(const side of[1,-1])for(let s0=14;s0<l.len-14;s0+=8){
    if(d>0?s0+run>l.len-20:s0-run<20)continue;
    let bad=0,y=null;
    for(let m=-10;m<=run+16;m+=4){
      const u=clamp((s0+d*m)/l.len,.001,.999);
      l.cv.getPointAt(u,at);
      l.cv.getTangentAt(u,along);
      for(const k of[.4,1]){
        p.set(at.x-along.z*far*side*k,at.y+3,at.z+along.x*far*side*k);
        if(L.some(o=>bumps(o,p,3))||blocked(p.x,p.y,p.z)||baseSolid(p.x,p.y,p.z,2))bad+=4;
        if(p.y<H(p.x,p.z)+2)bad+=2
      }
      const w=Math.atan2(along.x,along.z);
      if(y!=null)bad+=Math.abs(((w-y+PI)%(2*PI)+2*PI)%(2*PI)-PI)*1.5;
      y=w
    }
    all.push({s0,d,side,bad})
  }
  all.sort((a,b)=>a.bad-b.bad);
  let best=all[0],least=1e9;
  for(const q of all.slice(0,10)){
    let n=q.bad;
    for(let m=0;m<=run&&n<least;m+=9){
      const u=clamp((q.s0+q.d*(m+12))/l.len,.001,.999);
      l.cv.getPointAt(u,at);
      l.cv.getTangentAt(u,along);
      p.set(at.x-along.z*far*q.side,at.y+3.4,at.z+along.x*far*q.side);
      l.cv.getPointAt(clamp((q.s0+q.d*m)/l.len,.001,.999),at);
      at.y+=2;
      n+=inView(p,at,2.5,4)*3
    }
    if(n<least){least=n;best=q}
  }
  return best
}

const LIST=api.LIST;
LIST.push({name:'Sunset over the city',sec:10,async set(){
  town(SUNSET);
  this.pose=flight([[-112,20,112],[-92,25,96],[-70,31,72]],[[-22,20,0],[-20,19,0]],this.sec);
  await settle(4)
},each(t){
  hold(SUNSET);
  if(t>2.6&&!this.sub){this.sub=1;FLYBY.swoop()}
}});

LIST.push({name:'A sub races the monorail',sec:8,async set(){
  town(.45);
  const l=this.l=city.l[0],{s0,d,side}=clearRun(l,13,76);
  Object.assign(l,{d,wait:0,v:8,s:s0});
  const p=new T.Vector3,to=new T.Vector3,along=new T.Vector3,at=new T.Vector3;
  let s=null;
  // rides along beside the track, a little ahead of the train, and lets the sub come between
  this.pose=t=>{
    const u=clamp((l.s+d*mix(15,10,ss01(clamp(t/this.sec,0,1))))/l.len,.001,.999);
    l.cv.getPointAt(u,at);
    l.cv.getTangentAt(u,along);
    p.set(at.x-along.z*13*side,at.y+3.4,at.z+along.x*13*side);
    p.y=Math.max(p.y,H(p.x,p.z)+3);
    l.cv.getPointAt(clamp((l.s-d)/l.len,.001,.999),to);
    to.y+=1.6;
    s=s?[s[0].lerp(p,.06),s[1].lerp(to,.09)]:[p.clone(),to.clone()];
    return aimed(s[0],s[1])
  };
  await settle(4,()=>{l.s=s0;l.d=d;l.wait=0;l.v=8;s=null});
  FLYBY.race();
  await settle(2.6)
},each(){hold(.45)}});

LIST.push({name:'Atlantis',sec:12,async set(){
  plain(.45);
  RUINS.go();
  this.pose=flight(local(ATLANTIS,[[5,176,3.2],[3,150,4.5],[0,118,9],[0,84,21]]),local(ATLANTIS,[[0,60,9],[0,20,16],[0,0,22]]),this.sec);
  await settle(8)
},each(){hold(.45)}});

LIST.push({name:'The city goes up',sec:12,async set(){
  town(.42);
  const full=dump(),M=full.base.m,c=M.map(m=>[m[1]*CE,m[2]*CE]),cx=-24,cz=6,NEAR=55;
  const far=i=>Math.hypot(c[i][0]-cx,c[i][1]-cz)+(M[i][3]||0)*7,big=i=>cellsOf(base.m[i]).length;
  const order=[...M.keys()].sort((a,b)=>far(a)-far(b)),front=order.filter(i=>Math.hypot(c[i][0]-cx,c[i][1]-cz)<NEAR),all=front.reduce((a,i)=>a+big(i),0),upTo=[];
  front.reduce((a,i)=>(upTo.push((a+big(i))/all),a+big(i)),0);
  this.pose=flight([[-80,17,84],[-74,25,82],[-68,31,78]],[[-24,8,6],[-24,13,4]],this.sec);
  // from the middle outward and from the bottom up, a step on every beat of the music
  this.grow=async k=>{
    const n=k<1?Math.max(1,upTo.filter(q=>q<=k).length):M.length,d=structuredClone(full);
    if(k<1){
      d.base.m=order.slice(0,n).map(i=>M[i]);
      d.base.it=[];
      d.base.f=[];
      if(k<.75)d.l=[]
    }
    load(d);
    swim();
    this.pose(this.t||0);
    D.p.copy(out.p);
    step(1/240)
  };
  this.k=0;
  await this.grow(0);
  await settle(3)
},async each(t){
  this.t=t;
  hold(.42);
  const MOST=24,n=Math.min(MOST,Math.floor(t/.375+1e-6)); // two steps a beat of the promo music (.75 s), done at 9 s
  if(n>this.k){
    this.k=n;
    await this.grow(n/MOST)
  }
}});

LIST.push({name:'The Greedy Magpie',sec:10,async set(){
  plain(.42);
  MAGPIE.go();
  const w=L=>L.map(q=>GALLEON.toWorld(...q).toArray());
  this.pose=flight(w([[62,24,-34],[56,24,14],[34,27,66]]),w([[0,16,-14],[0,17,8],[0,17,20]]),this.sec);
  await settle(8)
},each(){hold(.42)}});

LIST.push({name:'Gathering by hand',sec:6,hands:true,async set(){
  plain(.42);
  // a clump of fire glass by the lava of Hearth Hollow, seen with the lava behind it
  const f=FLATS.L[0];
  D.p.set(f.x-50,H(f.x-50,f.z+27)+4,f.z+27);
  await settle(3);
  const all=[];
  for(const o of ores.L)if(o.on&&o.k=='glass')for(let a=0;a<6.3;a+=.3){
    const x=o.x+Math.sin(a)*2.9,z=o.z+Math.cos(a)*2.9,y=Math.max(o.y+1.9,H(x,z)+1.2);
    if(blocked(x,y,z)||H((x+o.x)/2,(z+o.z)/2)>o.y+.5)continue;
    let q=o.s*2;
    for(let m=2;m<14;m+=2)q-=Math.min(6,Math.max(0,FLATS.lava(o.x-Math.sin(a)*m,o.z-Math.cos(a)*m)))*.5;
    all.push({o,x,y,z,q})
  }
  all.sort((a,b)=>b.q-a.q);
  let best=all[0],most=-1e9;
  for(const w of all.slice(0,45)){
    const n=w.q-inView(new T.Vector3(w.x,w.y,w.z),new T.Vector3(w.o.x,w.o.y+.9*w.o.s,w.o.z),.8,1)*3;
    if(n>most){most=n;best=w}
  }
  const o=this.o=best.o;
  D.p.set(best.x,best.y,best.z);
  D.yaw=Math.atan2(D.p.x-o.x,D.p.z-o.z);
  D.pit=Math.atan2(o.y+.7*o.s-D.p.y,2.9);
  const at=D.p.clone();
  await settle(4,()=>D.p.copy(at));
  TOOLBAR.use('multi');
  await settle(1,()=>D.p.copy(at))
},each(t){
  hold(.42);
  D.v.set(0,0,0);
  if(t<2.6&&this.o.on)this.o.hp=Math.max(this.o.hp,2); // it holds out a little longer than usual
  G.grab=t>.8&&this.o.on&&this.o.hp>0
}});

LIST.push({name:'Wildlife at the Painted Arch',sec:14,async set(){
  plain(.4);
  TRAVEL.go('arch');
  const p=D.p.clone(),b=PLACES.sites.find(b=>b.t=='arch'),to=new T.Vector3(b.x,b.y+TYPES.arch.h*.45,b.z),side=new T.Vector3(p.z-to.z,0,to.x-p.x).normalize();
  const at=(s,k,u)=>{const q=p.clone().lerp(to,k).addScaledVector(side,s);return[q.x,Math.max(q.y+u,H(q.x,q.z)+2),q.z]};
  this.pose=flight([at(-5,-.25,1),at(0,-.1,1.6),at(5,.05,2.2)],[to.toArray(),[to.x,to.y+1.5,to.z]],this.sec);
  await settle(6);
  GATHER.whale();
  await settle(12)
},each(t){
  hold(.4);
  const cue=[[.6,()=>GATHER.roll()],[4,()=>SEALIFE.hello()],[8,()=>GATHER.roll()]][this.n||0];
  if(cue&&t>cue[0]){this.n=(this.n||0)+1;cue[1]()}
}});

/* ---- filming ---- */
let mine=null;
async function play(i,cam9,live){
  const S=Object.create(LIST[i]);
  tell(`Setting up "${S.name}"`);
  if(FILM.on)FILM.stop();
  FILM.clear(false);
  api.pose=null;
  await wait(30);
  await S.set();
  if(halt)return;
  api.hands=!!S.hands;
  if(S.hands)FILM.clear(true);
  else{
    FILM.go();
    api.pose=()=>S.pose(S.now||0)
  }
  for(let n=0;n<4;n++)step(1/60);
  const N=Math.round(S.sec*FPS);
  if(live){
    for(let n=3;n&&!halt;n--){tell(`"${S.name}" starts in ${n}`);await wait(1000)}
    tell('');
    let was=performance.now();
    for(let t=0;t<S.sec&&!halt;){
      await new Promise(requestAnimationFrame);
      const now=performance.now(),dt=Math.min(.05,(now-was)/1000);
      was=now;
      S.now=t+=dt;
      if(S.each)await S.each(t);
      step(dt);
      fx.draw()
    }
    return
  }
  for(let n=0;n<N&&!halt;n++){
    S.now=n/FPS;
    if(S.each)await S.each(S.now);
    step(1/FPS);
    fx.draw();
    await cam9.take(!n);
    if(n%15==0){
      tell(`Filming "${S.name}", ${Math.round(n/N*100)}%. Leave the game open. F8 stops.`);
      await wait(0)
    }
  }
}
function save9(blob,name){
  const a=document.createElement('a');
  a.href=URL.createObjectURL(blob);
  a.download=name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(()=>URL.revokeObjectURL(a.href),6e5)
}
// to: a stand-in for the video file, for tests: {take(first),done(),n,wide}
async function film(which,live,to){
  if(api.on||!FILM.on)return;
  save();
  mine=dump();
  const quality=level;
  let q=null,end='';
  halt=false;
  api.on=true;
  try{
    q=live?null:to||await camera();
    if(!live&&!q)throw Error('This computer has no way to make the video file. Hold Shift with the number and record the screen instead.');
    if(!live){
      api.wide=to?to.wide:W;
      setQuality(0);
      size()
    }
    for(const i of which){
      if(halt)break;
      await play(i,q,live)
    }
    if(to)end='';
    else if(q&&q.n>FPS){
      tell('Finishing the file');
      const name=which.length>1?'all shots':LIST[which[0]].name,b=await q.done();
      api.last=b;
      save9(b,`Gone to Atlantis - ${name}.mkv`);
      end='The video is ready. You are back in your own game.'
    }else end='You are back in your own game.'
  }catch(e){
    console.error(e);
    end='That shot failed: '+(e.message||e)
  }finally{
    api.pose=null;
    FLYBY.end();
    G.grab=false;
    if(FILM.on)FILM.stop();
    FILM.clear(false);
    jump=null;
    load(mine);
    mine=null;
    api.wide=0;
    api.hands=false;
    if(level!=quality)setQuality(quality);
    size();
    restTune(8);
    tell('');
    api.on=false;
    if(end)say(end)
  }
}
function cancel(){halt=true}
// a key from the film camera. True if it was one of ours
function keys(e){
  const m=/^(?:Digit|Numpad)(\d)$/.exec(e.code);
  if(!m||+m[1]>LIST.length)return false;
  film(+m[1]?[m[1]-1]:LIST.map((_,i)=>i),e.shiftKey);
  return true
}
return api})();
