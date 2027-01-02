/* ---------- Ready-made shots for the promo video ----------
   In the film camera (F8, film.js) the number of a shot on the storyboard films it (1 waits a moment for a
   second digit), and 0 films what the newest cut still needs (`next:1`), one after the other. The game sets up the scene, flies the
   camera, and draws every frame on its own time: a 60th of a second passes in the game however long the drawing takes, so the film
   is perfectly smooth on any computer, always 1920 x 1080 and drawn at twice that size first. It comes out as one video file
   without sound. Shift and a number only plays the shot on the screen.
   Nothing counts until everything is there: settle() waits for files, bodies and clothes, `rush` makes all scenery at once (budget() in
   core.js), and each shot is drawn a few times along its way first. `loose` is for a shot whose camera can't be asked ahead.
   Drawing can be far slower than the film, which looks broken on the screen, so a card with a small picture and the time left covers it.
   The graphics card finishes each frame before the next one starts, so the computer stays usable. The city shots are drawn a little smaller (`px`).
   The scenes are other games than yours. Yours is saved and set aside first (`mine`), nothing at all is saved while SHOTS.on (saves.js),
   and yours is put back at the end, also when you stop halfway with F8 or something goes wrong.
   A new shot is one more entry in LIST: name, its number on the storyboard (`no`, shared by the parts of one shot), seconds, set() to build the scene, and pose(t) for where the camera is, or each(t). */
const SHOTS=(()=>{
const W=1920,H9=1080,FPS=60;
const api={on:false,rush:false,wide:0,tall:0,k:2,hands:false,film,camera,cancel,keys,pose:null,LIST:[]};
let halt=false;
// let the page and the computer breathe. A timer is slowed down a lot in a window that is out of sight, a message isn't
const breath=()=>document.hidden?new Promise(r=>{const m=new MessageChannel;m.port1.onmessage=()=>{m.port1.close();r()};m.port2.postMessage(0)}):new Promise(r=>setTimeout(r,1));
async function wait(ms){
  if(!document.hidden)return new Promise(r=>setTimeout(r,ms));
  const end=performance.now()+ms;
  do await breath();while(performance.now()<end)
}
// wait until the graphics card has really finished what it was given, so work can't pile up
async function drawn(){
  const G=gl.getContext(),f=G.fenceSync(G.SYNC_GPU_COMMANDS_COMPLETE,0);
  G.flush();
  if(!f)return breath();
  const late=performance.now()+4000;
  do await breath();while(G.clientWaitSync(f,0,0)==G.TIMEOUT_EXPIRED&&performance.now()<late);
  G.deleteSync(f)
}

const note=document.createElement('div');
note.id='shotnote';
note.hidden=true;
document.body.append(note);
function tell(t){
  note.textContent=t;
  note.hidden=!t
}
// what covers the screen while a film is made
const card=document.createElement('div');
card.id='shotcard';
card.hidden=true;
card.innerHTML='<canvas width="640" height="360"></canvas><h3></h3><i><b></b></i><p></p><small>The picture here only changes now and then. What is saved is smooth and sharp. You can use your computer, but leave the game open. F8 stops and keeps what is done.</small>';
document.body.append(card);
const mini=card.querySelector('canvas').getContext('2d',{alpha:false});
let made=0,total=0,began=0;
function show(name,picture,k=total?made/total:0,from=began){
  card.hidden=false;
  if(picture){
    const c=gl.domElement,k=Math.min(640/c.width,360/c.height),w=c.width*k,h=c.height*k;
    mini.fillRect(0,0,640,360);
    mini.drawImage(c,(640-w)/2,(360-h)/2,w,h)
  }
  const left=k>.03?(performance.now()-from)/k*(1-k)/60000:0;
  card.querySelector('h3').textContent=name;
  card.querySelector('b').style.transform=`scaleX(${k})`;
  card.querySelector('p').textContent=`${Math.round(k*100)}% done${left?left<1?', less than a minute left':`, about ${Math.ceil(left)} minute${left>1?'s':''} left`:''}`
}

/* ---- a small video file: Matroska, one picture track ---- */
const bytes=n=>{const b=[];do{b.unshift(n%256);n=Math.floor(n/256)}while(n);return b};
const text=s=>[...new TextEncoder().encode(s)];
const float=x=>[...new Uint8Array(new Float64Array([x]).buffer)].reverse();
const long=n=>[1,...Array.from({length:7},(_,i)=>Math.floor(n/256**(6-i))%256)];
const tag=(id,...L)=>{const b=L.flat();return[...bytes(id),...long(b.length),...b]};
// marks: [[name, first frame, one past the last]], put in as chapters, so whoever cuts it knows what is where
function movie(codec,extra,frames,w=W,h=H9,marks=[]){
  const parts=[],STEP=100000; // times in tenths of a millisecond
  parts.push(new Uint8Array([
    ...tag(0x1A45DFA3,tag(0x4286,[1]),tag(0x42F7,[1]),tag(0x42F2,[4]),tag(0x42F3,[8]),tag(0x4282,text('matroska')),tag(0x4287,[4]),tag(0x4285,[2])),
    ...bytes(0x18538067),1,255,255,255,255,255,255,255, // as long as it turns out to be
    ...tag(0x1549A966,tag(0x2AD7B1,bytes(STEP)),tag(0x4489,float(frames.length/FPS*1e4)),tag(0x4D80,text('shots')),tag(0x5741,text('shots'))),
    ...tag(0x1654AE6B,tag(0xAE,tag(0xD7,[1]),tag(0x73C5,[1]),tag(0x83,[1]),tag(0x9C,[0]),tag(0x86,text(codec)),tag(0x23E383,bytes(Math.round(1e9/FPS))),
      extra?tag(0x63A2,[...extra]):[],tag(0xE0,tag(0xB0,bytes(w)),tag(0xBA,bytes(h))))),
    ...marks.length?tag(0x1043A770,tag(0x45B9,...marks.map(([name,a,b],i)=>tag(0xB6,tag(0x73C4,[i+1]),tag(0x91,bytes(Math.round(a*1e9/FPS))),tag(0x92,bytes(Math.round(b*1e9/FPS))),
      tag(0x80,tag(0x85,text(name)),tag(0x437C,text('eng'))))))):[]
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
async function camera(rate=5e7,w=W,h=H9){
  if(!window.VideoEncoder)return null;
  for(const[c,id]of[['avc1.64002A','V_MPEG4/ISO/AVC'],['avc1.4D402A','V_MPEG4/ISO/AVC'],['vp09.00.41.08','V_VP9']]){
    const o={codec:c,width:w,height:h,framerate:FPS,bitrate:rate,latencyMode:'quality',...(c[0]=='a'?{avc:{format:'avc'}}:{})};
    try{if(!(await VideoEncoder.isConfigSupported(o)).supported)continue}catch(e){continue}
    const q={frames:[],id,extra:null,bad:null,n:0,size:0,safe:0,gone:0,color:null};
    const open=()=>{
      q.bad=null;
      q.enc=new VideoEncoder({
        output(k,m){
          const d=new Uint8Array(k.byteLength);
          k.copyTo(d);
          q.frames.push({data:d,key:k.type=='key'});
          if(m&&m.decoderConfig)q.color=m.decoderConfig.colorSpace||null;
          q.size+=d.length;
          if(m&&m.decoderConfig&&m.decoderConfig.description)q.extra=new Uint8Array(m.decoderConfig.description.slice?m.decoderConfig.description.slice(0):m.decoderConfig.description)
        },
        error(e){q.bad=e}
      });
      q.enc.configure(o)
    };
    open();
    const gone=()=>q.bad||q.enc.state=='closed';
    // everything so far is really in the file. Between shots, so a lost recorder never costs more than one shot
    q.keep=async()=>{
      await q.enc.flush();
      if(gone())throw q.bad||Error('the recorder was closed');
      q.safe=q.n
    };
    // Windows can take the recorder away, for example while the game is out of sight. Get a new one, back to the last keep()
    q.back=()=>{
      try{q.enc.close()}catch(e){}
      q.n=q.safe;
      q.frames.length=q.safe-q.gone;
      q.size=q.frames.reduce((a,f)=>a+f.data.length,0);
      open()
    };
    const cv=document.createElement('canvas'),x=cv.getContext('2d',{alpha:false});
    cv.width=w;
    cv.height=h;
    x.imageSmoothingQuality='high';
    // what: a canvas to film instead of the game (clips.js). play() passes the shot here, which is not a picture
    q.take=async(first,what)=>{
      if(first&&gone()&&q.safe==q.n)q.back(); // lost while the next shot was set up: nothing is missing
      x.drawImage(what instanceof HTMLCanvasElement?what:gl.domElement,0,0,w,h);
      const f=new VideoFrame(cv,{timestamp:Math.round(q.n*1e6/FPS),duration:Math.round(1e6/FPS)});
      try{q.enc.encode(f,{keyFrame:first||q.n%FPS==0})}catch(e){throw q.bad||e}finally{f.close()}
      q.n++;
      while(q.enc.encodeQueueSize>6&&!q.bad)await wait(4);
      if(q.bad)throw q.bad
    };
    // hands over the frames so far, for a film too long to keep in memory. Right after keep()
    q.out=()=>{
      const F=q.frames;
      q.frames=[];
      q.gone+=F.length;
      return F
    };
    q.done=async marks=>{await q.enc.flush();q.enc.close();return movie(q.id,q.extra,q.frames,w,h,marks)};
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
const ADBOARDS=['bill','billt','mbill']; // Tyler, Dec 28: no Soggy Puffs in the promo, so nothing with ads
const town=(time=.42,skip=['mjerry'])=>{
  // the one square farm dome in there becomes a round one, like in a new game
  const old=SHOWCASE.TOWNS.flat().find(m=>m[0]=='farmdome');
  if(old)old[0]='domeF';
  try{
    SHOWCASE.stage(time,[...skip,...ADBOARDS]) // Tyler, Dec 27: Jerry's statue stays out of the pictures
  }finally{
    if(old)old[0]='farmdome'
  }
  swim()
};
// let the place fill up: landmarks are built a little each frame, fish arrive, plants grow in
// is anything still on its way? Files come at their own pace, and people need a body and the right clothes
const loading=()=>CAST.busy||MONUMENTS.busy||
  COLONY.L.some(c=>c.p&&c.near&&(!c.r||c.r.skin&&c.r.skin.kind!=WARDROBE.wish(c,0)&&c.task&&String(c.task.key).startsWith('film')));
// it takes at least `sec` seconds of game time, and goes on until nothing has been on its way for half a second
async function settle(sec,go){
  const late=performance.now()+6e4;
  for(let i=0,calm=0;(i<sec*30||calm<15&&performance.now()<late)&&!halt;i++){
    D.v.set(0,0,0);
    if(go)go(i/30);
    step(1/30);
    calm=loading()?0:calm+1;
    if(i>sec*30&&!calm)await wait(30);
    else if(i%6==5)await wait(0)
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
const BEAT=.5; // seconds in one beat of the promo music. Things that land do it on a beat, so a new tempo is one number
LIST.push({name:'Sunset over the city',no:16,sec:10,async set(){
  town(SUNSET);
  this.pose=flight([[-112,20,112],[-92,25,96],[-70,31,72]],[[-22,20,0],[-20,19,0]],this.sec);
  await settle(4)
},each(t){
  hold(SUNSET);
  if(t>2.6&&!this.sub){this.sub=1;FLYBY.swoop()}
}});

const beside={async set(){
  town(this.time||SUNSET,['mjerry','mwhale']); // the camera flies right through where the whale statue stands
  const l=this.l=city.l[0],{s0,d,side}=clearRun(l,this.out,76);
  Object.assign(l,{d,wait:0,v:8,s:s0});
  const p=new T.Vector3,to=new T.Vector3,along=new T.Vector3,at=new T.Vector3;
  let s=null;
  // rides along beside the track, a little ahead of the train, and lets the sub come between
  this.pose=t=>{
    const u=clamp((l.s+d*mix(15,10,ss01(clamp(t/this.sec,0,1))))/l.len,.001,.999);
    l.cv.getPointAt(u,at);
    l.cv.getTangentAt(u,along);
    p.set(at.x-along.z*this.out*side,at.y+3.4,at.z+along.x*this.out*side);
    p.y=Math.max(p.y,H(p.x,p.z)+3);
    l.cv.getPointAt(clamp((l.s-d)/l.len,.001,.999),to);
    to.y+=1.6;
    s=s?[s[0].lerp(p,.06),s[1].lerp(to,.09)]:[p.clone(),to.clone()];
    return aimed(s[0],s[1])
  };
  await settle(4,()=>{l.s=s0;l.d=d;l.wait=0;l.v=8;s=null});
  if(this.race){
    FLYBY.race();
    await settle(2.6)
  }
},each(){hold(this.time||SUNSET)}};
LIST.push({...beside,name:'A sub races the monorail',loose:1,no:9,px:1.5,sec:4.5,out:13,race:1});
LIST.push({...beside,name:'The train at night',loose:1,no:17,px:1.5,sec:3,out:8,time:.93});
// up along the lit towers, fast
const LATE=.05; // the last light, with every lamp in the city on
LIST.push({name:'Up the towers',no:13,px:1.5,sec:3,async set(){
  town(SUNSET+LATE);
  this.pose=flight([[-60,13,45],[-59,22,43],[-55,38,42]],[[-24,14,4],[-24,20,2],[-24,22,0]],this.sec,.5);
  await settle(5)
},each(){hold(SUNSET+LATE)}});
// the whole city from the side of the pyramid. The logo goes over it
LIST.push({name:'The city at twilight',no:13,px:1.5,sec:8,async set(){
  town(SUNSET+LATE);
  this.pose=flight([[-60,17,84],[-62,18.5,92],[-64,20,100]],[[-30,15,0],[-31,19,0]],this.sec,.5);
  await settle(5)
},each(){hold(SUNSET+LATE)}});

// a second city, among the lava of Hearth Hollow (Tyler, Dec 28). In over the lava pool
LIST.push({name:'The lava city',no:14,sec:5,async set(){
  EMBERCITY.stage(.783);
  swim();
  const L=q=>q.map(a=>EMBERCITY.at(...a));
  this.pose=flight(L([[-58,17,63],[-50,14,55],[-42,11,47]]),L([[1,17,-8],[2,18,-8]]),this.sec);
  await settle(8)
},each(){hold(.783)}});

LIST.push({name:'Atlantis',no:15,sec:12,async set(){
  plain(.45);
  RUINS.go();
  this.pose=flight(local(ATLANTIS,[[5,176,3.2],[3,150,4.5],[0,118,9],[0,84,21]]),local(ATLANTIS,[[0,60,9],[0,20,16],[0,0,22]]),this.sec);
  await settle(8)
},each(){hold(.45)}});

LIST.push({name:'The city goes up',no:8,px:1.5,sec:11,async set(){
  town(.42);
  const full=dump();
  // three turbines would stand between the camera and Poseidon: they give their power from behind the city
  const back=[[-24,-52],[-14,-60],[26,-32]];
  for(const b of full.b)if(b[0]=='turbine'&&b[1]<-90)[b[1],b[2]]=back.pop();
  // and he stands in front of the city here, or he is lost in the haze
  const pos=full.base.it.find(q=>q[0]=='mpos');
  if(pos)[pos[1],pos[2],pos[3],pos[4]]=[-94,H(-94,30),30,.06];
  const M=full.base.m,c=M.map(m=>[m[1]*CE,m[2]*CE]),cx=-24,cz=6,NEAR=55;
  const far=i=>Math.hypot(c[i][0]-cx,c[i][1]-cz)+(M[i][3]||0)*4,big=i=>Math.sqrt(cellsOf(base.m[i]).length); // big rooms don't hold up the rest
  const order=[...M.keys()].sort((a,b)=>far(a)-far(b)),front=order.filter(i=>Math.hypot(c[i][0]-cx,c[i][1]-cz)<NEAR),all=front.reduce((a,i)=>a+big(i),0),upTo=[];
  front.reduce((a,i)=>(upTo.push((a+big(i))/all),a+big(i)),0);
  this.pose=flight([[-52,12,52],[-70,22,80],[-88,29,95]],[[-24,11,10],[-34,12,7],[-55,15,-3]],this.sec);
  // from the middle outward and from the bottom up. A third of it lands at once as the music drops, then a piece at a time
  this.grow=async k=>{
    const n=k<1?Math.max(1,upTo.filter(q=>q<=(k&&.32+.68*k)).length):M.length,d=structuredClone(full);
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
  const MOST=33,n=Math.min(MOST,Math.floor((t-.25)/BEAT*2+1+1e-6)); // cut in at .25. Two steps a beat, done 16 beats later
  if(n>this.k){
    this.k=n;
    await this.grow(n/MOST)
  }
}});

LIST.push({name:'The Greedy Magpie',no:10,sec:6,async set(){
  plain(.42);
  MAGPIE.go();
  const w=L=>L.map(q=>GALLEON.toWorld(...q).toArray());
  this.pose=flight(w([[60,24,-22],[56,24,14],[40,26,50]]),w([[0,16,-14],[0,17,8],[0,17,20]]),this.sec);
  await settle(8)
},each(){hold(.42)}});

// low over the sand, along the trail of coins and cargo to the hole in the hull
LIST.push({name:'The trail to the Magpie',no:10,sec:3.5,async set(){
  plain(.42);
  MAGPIE.go();
  const w=L=>L.map(q=>GALLEON.toWorld(...q).toArray());
  this.pose=flight(w([[84,10,-16],[70,7,-13],[56,4.5,-9]]),w([[0,19,0],[4,16,0],[12,13,-2]]),this.sec);
  await settle(8)
},each(){hold(.42)}});

LIST.push({name:'Gathering by hand',no:6,sec:4,hands:true,async set(){
  plain(.42);
  await settle(3);
  // a lump of ore in the grass of the home reef, with nothing in front of either arm
  const all=[],arm=new T.Vector3;
  // the grass is tall enough to hide the lump, so there is sand under it and in front of it, and grass behind
  const tall=(x,z)=>{
    const y=H(x,z);
    return Math.min(1,WILDS.grass(x,z,y,WILDS.homeGrass(x,z,y))*PLACES.bare(x,z)*3)
  };
  for(const o of ores.L)if(o.on&&o.k!='glass'&&Math.hypot(o.x,o.z)<75)for(let a=0;a<6.3;a+=.4){
    const x=o.x+Math.sin(a)*2.9,z=o.z+Math.cos(a)*2.9,y=Math.max(o.y+1.9,H(x,z)+1.5);
    if(blocked(x,y,z)||H((x+o.x)/2,(z+o.z)/2)>o.y+.5)continue;
    all.push({o,x,y,z,a,q:o.s*2+R()*.5-Math.abs(H(x,z)-o.y)
      -[0,.25,.5,.75].reduce((n,k)=>n+tall(o.x+(x-o.x)*k,o.z+(z-o.z)*k),0)*2+tall(o.x*2-x,o.z*2-z)*.6})
  }
  all.sort((a,b)=>b.q-a.q);
  let best=all[0],most=-1e9;
  for(const w of all.slice(0,70)){
    const eye=new T.Vector3(w.x,w.y,w.z),fx=-Math.sin(w.a),fz=-Math.cos(w.a);
    let n=w.q-inView(eye,arm.set(w.o.x,w.o.y+.9*w.o.s,w.o.z),.8,1)*3;
    for(const s of[-1.1,-.7,-.3,.3,.7,1.1,1.5])for(const d of[.8,1.5,2.3])
      n-=inView(eye,arm.set(w.x+fx*d-fz*s,w.y-.42*d,w.z+fz*d+fx*s),.25,0);
    if(n>most){most=n;best=w}
  }
  const o=this.o=best.o;
  D.p.set(best.x,best.y,best.z);
  D.yaw=Math.atan2(D.p.x-o.x,D.p.z-o.z);
  D.pit=Math.atan2(o.y+.7*o.s-D.p.y,2.9)-(this.tilt||0);
  const at=D.p.clone();
  await settle(4,()=>D.p.copy(at));
  TOOLBAR.use('multi');
  await settle(1,()=>D.p.copy(at))
},each(t){
  hold(.42);
  D.v.set(0,0,0);
  if(t<2.4&&this.o.on)this.o.hp=Math.max(this.o.hp,2);
  G.grab=t>.4&&this.o.on&&this.o.hp>0
}});

LIST.push({name:'Fire glass by the lava',no:6,sec:3.5,hands:true,async set(){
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
  const o=this.o=best.o,l=Math.hypot(best.x-o.x,best.z-o.z);
  // a step to the left, past the big red flower that stands there
  D.p.set(best.x-(best.z-o.z)/l*1.25,best.y+.25,best.z+(best.x-o.x)/l*1.25);
  D.yaw=Math.atan2(D.p.x-o.x,D.p.z-o.z);
  D.pit=Math.atan2(o.y+.7*o.s-D.p.y,2.9)-(this.tilt||0);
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

LIST.push({name:'Wildlife at the Painted Arch',whale:1,no:5,sec:9,async set(){
  plain(.4);
  TRAVEL.go('arch');
  const p=D.p.clone(),b=PLACES.sites.find(b=>b.t=='arch'),to=new T.Vector3(b.x,b.y+TYPES.arch.h*.45,b.z),side=new T.Vector3(p.z-to.z,0,to.x-p.x).normalize();
  const at=(s,k,u)=>{const q=p.clone().lerp(to,k).addScaledVector(side,s);return[q.x,Math.max(q.y+u,H(q.x,q.z)+2),q.z]};
  this.pose=flight([at(-3,-.2,1),at(0,-.1,1.6),at(3,.02,2.1)],[to.toArray(),[to.x,to.y+1.5,to.z]],this.sec);
  const o=this.pose(0),q=o.p.clone(),still=()=>D.p.copy(q);
  still();
  D.yaw=o.yaw;
  D.pit=o.pit;
  SEALIFE.away(99);
  await settle(8,still);
  GATHER.whale();
  await settle(9,still);
  // the star: one dolphin swims a path of its own, close by the camera, and rolls right over in the middle
  const F=new T.Vector3(-Math.sin(o.yaw),0,-Math.cos(o.yaw)),X=new T.Vector3(-F.z,0,F.x);
  const cv=new T.CatmullRomCurve3([[17,17,2.4],[8,8,.5],[0,4.8,.1],[-8,6.5,.9],[-20,15,4]].map(([r,f,u])=>{
    const v=q.clone().addScaledVector(X,r).addScaledVector(F,f);
    v.y+=u;
    return v
  }),false,'centripetal'),len=cv.getLength(),v=new T.Vector3,S=this;
  SWIMMERS.pod.L[0].star=(d,dt)=>{
    const t=S.now||0,u=clamp((t+.9)*5.4/len,0,1),y=d.yaw;
    cv.getPointAt(u,d.p);
    cv.getTangentAt(u,v);
    d.on=true;
    d.act=null;
    d.v=5.4;
    d.ph+=dt*7;
    d.yaw=Math.atan2(v.x,v.z);
    d.pitch=-Math.asin(clamp(v.y,-1,1));
    d.turn=mix(d.turn,clamp((d.yaw-y)/Math.max(dt,.001),-1,1),Math.min(1,dt*4));
    d.roll=mix(d.roll,-d.turn*.4,Math.min(1,dt*3));
    d.spin=clamp((u-.5)*len/5.4/1.7+.5,0,1)%1;
    if(u>=1)d.star=null
  }
},each(t){
  hold(.4);
  // the sea lion only comes to say hello at the end
  if(t>3.4&&!this.n){this.n=1;SEALIFE.hello()}
}});

// one of your people, put to one thing for the whole shot. Without x it is whoever stands there already
function person(i,x,y,z,yaw,pose,out=false){
  const c=COLONY.L[i];
  if(!c)return null;
  c.p=new T.Vector3(x,y,z);
  c.yaw=yaw;
  c.out=out;
  c.legs=[];
  c.spot=null;
  c.hide=false;
  c.pose=pose;
  c.task={key:'film'+i,x,y,z,yaw,out,pose,score:9,text:'',step:()=>false};
  return c
}
const middle=m=>{const L=cellsOf(m);return[L.reduce((a,q)=>a+q[0],0)/L.length*CE,m.y0+(m.l||0)*LV,L.reduce((a,q)=>a+q[1],0)/L.length*CE]};
const floorOf=(t,l=0)=>base.m.find(m=>m.t==t&&(m.l||0)==l);

LIST.push({name:'The storm',no:1,storm:1,sec:4.8,async set(){
  load({v:1,story:1,boat:1,time:.95,best:0,b:[],l:[],told:1,told3:1,hello:1,kit:1});
  swim();
  const b=SHIP.b,S=SURFACE.SEA;
  // high over the tiny boat, so the city shows under it in the flash (STRIKES in storm.js), then down to the waves
  this.pose=flight([[b.x-45,S+21,b.z-25],[b.x-40,S+18,b.z-22],[b.x-34,S+13,b.z-19],[b.x-25,S+3,b.z-14]],
    [[b.x,S+7,b.z],[b.x,S+6,b.z],[b.x,S+3.5,b.z],[b.x-4,S-3,b.z-2]],this.sec,.6);
  const p=this.pose(0).p.clone();
  STORM.on(b,this.pose(2).p.clone());
  D.p.copy(p);
  await settle(5)
},each(t){
  hold(.95);
  STORM.step(t)
},after:()=>STORM.light()});

LIST.push({name:'Atlantis wakes up',no:2,sec:6.7,async set(){
  plain(.95);
  RUINS.go();
  this.pose=flight(local(ATLANTIS,[[4,156,5],[1,118,10],[-11,66,40]]),local(ATLANTIS,[[0,60,12],[0,20,24],[0,-26,52]]),this.sec);
  await settle(8);
  RUINS.wake=0;
  RUINS.beam=.1;
  const[x,z]=ATLANTIS.toWorld(-10,-14);
  RUINS.star={x:-10,y:66,z:-14,reach:80,k:24,c:new T.Color('#9ff0dc'),w:new T.Vector3(x,66+ATLANTIS.PLAN.y,z)}
},each(t){
  hold(.95);
  RUINS.wake=clamp((t-1.9)/2.4,0,1) // dark under the logo, then the lights come on
}});

LIST.push({name:'The first dome',no:3,sec:3.5,async set(){
  // a small starter base: a solid dome in the middle, the farm on one side, a big glass dome on the other, and a bedroom behind
  const P=[['domeM',-6,2,0,{'-5,3,0':'hatch','-6,2,2':'solid'}],['hall',-7,2,1,{}],['domeF',-9,2,0,{}],['hall',-4,2,1,{}],['domeL',-3,1,0,{}],['hall',0,2,1,{}],['domeM',1,2,0,{}]];
  const STEPS=this.steps||[0,1,3,5,7]; // how many of them stand after each beat
  const y=Math.max(...P.flatMap(([t,i,k])=>cellsOf({t,i,k,l:0,r:0}).map(c=>LEVEL.seat(c[0],c[1])[0])))+.95;
  this.base=n=>{
    load({v:1,story:1,time:this.now||.42,best:0,b:n?(this.sun||[['solar',-46,-2,0,0],['solar',-50,20,0,0]]):[],l:[],told:1,told3:1,hello:1,kit:1,ox:1,pw:{v:1},
      base:{m:P.slice(0,STEPS[n]).map(([t,i,k,r,w])=>[t,i,k,0,y,r,w]),f:[],it:[],food:20}});
    // something to see through the glass: a living room, and beds full of ripe plants
    for(const m of base.m){
      if(m.t=='domeL')for(const q of FURNISH.plan(m,'live',3))addItem({...q,out:0,crop:0,age:0});
      const[X,Z]=SKY.mid(m);
      // solar panels make nothing at dusk: full batteries in the solid dome keep the lamps on
      if(m.t=='domeM')for(const a of[-.5,.5])addItem({t:'battery',x:X+a*2,y:m.y0,z:Z-2,r:0,out:0,crop:0,age:1e5});
      if(m.t=='domeF')['tomato','berry','pepper','tomato'].forEach((crop,i)=>{
        addItem({t:'bedgrow',x:X+(i%2?1.5:-1.5),y:m.y0,z:Z+(i>1?1.3:-1.3),r:0,out:0,crop,age:CROPS[crop].time})
      })
    }
    swim();
    this.pose(this.t||0);
    D.p.copy(out.p);
    step(1/240)
  };
  const w=this.wide||0,a=this.left||0; // further back and more to the right, for the bigger one. left: stands and looks that much further left
  this.pose=flight([[-29+w*.6-a*1.6,y+7.8,36+w],[-26+w*.6-a*1.6,y+7.2,36+w],[-23+w*.6-a*1.6,y+6.6,35.5+w]],[[-26+w*.5-a,y+.2,13],[-23+w*.5-a,y+.2,13]],this.sec);
  SOLAR.moves=!!this.dusk; // the panels follow the sun
  this.n=0;
  this.base(0);
  await settle(5)
},each(t){
  this.t=t;
  // with `dusk` the day goes by while it is built, and the lamps come on
  this.now=this.dusk?mix(.42,this.dusk,ss01(clamp(t/this.sec*1.1,0,1))):.42;
  hold(this.now);
  const n=Math.min((this.steps||[0,1,2,3,4]).length-1,Math.floor((t-.25)/BEAT+1+1e-6)); // one on every beat, the first as the shot is cut in
  if(n>this.n)this.base(this.n=n)
}});

LIST.push({name:'Life inside, the garden dome',no:4,px:1.5,sec:4,async set(){
  town(.42);
  const[x,y,z]=middle(floorOf('grand'));
  this.pose=flight([[x+7.5,y+1.62,z+6.4],[x+4,y+1.62,z+7.8],[x+.8,y+1.62,z+8.2]],[[x,y+1.7,z+4],[x-5,y+1.9,z+4],[x-8,y+2.1,z+1]],this.sec,.2);
  await settle(6);
  // some in summer clothes, some as on any day
  person(0,x+1.2,y,z+6,1.5,'stand').wear='tank';
  person(1,x+2.5,y,z+6.1,-1.5,'stand').wear='hood';
  person(4,x-3.6,y,z+5,2.4,'stand').wear='shorts';
  person(5,x-5.6,y,z+3.4,.6,'stand').wear='tank';
  await settle(2)
},each(){hold(.42)}});

LIST.push({name:'Life inside, the whale at the window',whale:1,no:4,px:1.5,sec:4.5,async set(){
  town(.42);
  const m=floorOf('twist',5),[x,y,z]=middle(m);
  this.pose=flight([[x-2.2,y+1.62,z+.4],[x-1.2,y+1.62,z+2.2],[x-.4,y+1.62,z+3.3]],[[x+2,y+2,z+30],[x-5,y+6.5,z+30]],this.sec,.6);
  await settle(6);
  person(2,x-2.7,y,z+4.1,0,'stand'); // at the window, but well inside it
  // the whale steers by where you are, so stand at the window
  D.dry=true;
  D.feet=y;
  D.p.set(x-.4,y+1.62,z+3.3);
  D.yaw=PI;
  D.pit=0;
  await settle(1);
  WHALE.come(50,30);
  await settle(7.5)
},each(){hold(.42)}});

LIST.push({name:'The mine',no:7,sec:3.5,async set(){
  const d=DEPOSITS.L.find(d=>d.k=='iron'),s=d.spots[0],r=.6;
  load({v:1,story:1,time:.42,best:0,b:[['mine',s.x,s.z,r,2],['turbine',s.x+16,s.z+10,0,0]],l:[],told:1,told3:1,hello:1,kit:1,ox:1,pw:{v:1},base:{m:[],f:[],it:[],food:99},co:{v:2,tot:[0,0,0]}});
  swim();
  const m=city.b.find(b=>b.t=='mine'),at=(x,y,z)=>[m.x+x*Math.cos(r)+z*Math.sin(r),m.y+y,m.z-x*Math.sin(r)+z*Math.cos(r)];
  this.pose=flight([at(6.6,2.7,6.4),at(5.4,2.4,6.4),at(4.2,2.1,6.2)],[at(0,2,1),at(0,1.9,1.4)],this.sec);
  await settle(4);
  const[a,b,c]=MINEKIT.STAND;
  person(0,...at(a,b+.9,c),r+PI,'desk',true);
  this.m=m;
  await settle(3)
},each(){
  hold(.42);
  this.m.busy=.5
}});

LIST.push({name:'The sub turns at sunset',no:9,px:1.5,sec:4.5,async set(){
  town(SUNSET);
  this.pose=flight([[-100,22,104],[-92,25,96],[-84,28,86]],[[-22,20,0],[-20,19,0]],this.sec);
  await settle(4)
},each(){
  hold(SUNSET);
  if(this.sub)return;
  this.sub=1;
  FLYBY.swoop();
  // it starts behind the camera, so it is well on its way when the picture begins
  for(let i=0;i<110;i++)FLYBY.step(1/60)
}});

LIST.push({name:'The sunken harbor',no:11,sec:2.75,async set(){
  plain(.42);
  PORT.go();
  this.pose=flight(local(HARBOR,[[-10,158,43],[-6,149,40],[-2,141,37]]),local(HARBOR,[[6,60,16],[7,56,16]]),this.sec);
  await settle(9)
},each(){hold(.42)}});

LIST.push({name:'A plane on the carrier',no:11,sec:2.75,async set(){
  plain(.42);
  FLATTOP.go();
  const w=(x,y,z)=>CARRIER.toWorld(x,y,z).toArray(),f=CARRIER.PLAN.fly;
  this.pose=flight([w(1,f+5,45),w(-1,f+4,41),w(-2.5,f+3.4,38)],[w(-7,f+2,30),w(-7,f+2.2,29)],this.sec);
  await settle(8)
},each(){hold(.42)}});

// 12: more to find. In through the lion gate, then the whole mountain from the canal
const eden=(P,L)=>[P,L].map(q=>q.map(([a,y,b])=>{const[x,z]=BABYLON.toWorld(a,b);return[x,y+BABYLON.PLAN.y,z]}));
LIST.push({name:'The lion gate',no:12,sec:3,async set(){
  plain(.42);
  EDEN.go();
  this.pose=flight(...eden([[0,-23,158],[0,-22,146],[0,-19,133]],[[0,8,60],[0,9,50]]),this.sec);
  await settle(9)
},each(){hold(.42)}});
LIST.push({name:'The Hanging Gardens',no:12,sec:3,async set(){
  plain(.42);
  EDEN.go();
  this.pose=flight(...eden([[127,-19,112],[121,-14,106],[113,-7,100]],[[80,-19,20],[70,-12,14]]),this.sec);
  await settle(9)
},each(){hold(.42)}});

LIST.push({name:'Glowing willows',no:11,sec:2.75,async set(){
  plain(.42);
  UNDER.go('wood');
  const w=(...q)=>UNDER.world(...q).toArray();
  // towards the big blue willow in the middle. The lake stays a secret (Tyler, Dec 28)
  this.pose=flight([w(63,-27.5,4),w(66,-28,.5),w(69,-28,-3)],[w(80,-27,-13),w(81,-26.5,-13)],this.sec);
  await settle(8)
},each(){hold(.42)}});

LIST.push({name:'Your city at night',no:18,px:1.5,sec:14,async set(){
  town(.93);
  const m=floorOf('twist',5),[x,y,z]=middle(m),a=-.45,s=Math.sin(a),c=Math.cos(a),far=(d,u,q=0)=>[x+s*d+c*q,y+u,z+c*d-s*q];
  // from someone at a window all the way out. The last seconds hardly move: the logo goes there
  const go=flight([far(9.2,1.7,2.6),far(16,2.6,1),far(42,8,-5),far(84,13,-22),far(106,16,-32)],[far(0,1.4),far(0,0),[-24,14,6]],7,1);
  this.pose=t=>go(Math.min(7,t*.985+.1));
  await settle(6);
  person(3,...far(5,0,2),a,'stand');
  await settle(2)
},each(){hold(.93)}});

/* ---- the short trailer (Tyler, Dec 29 2026): one small base, more room under the ore, and landmarks only from the inside ---- */
const again=(name,o)=>LIST.push({...LIST.find(S=>S.name==name),no:19,...o});
again('Gathering by hand',{name:'Gathering, with room for words',tilt:.3});
again('The first dome',{name:'One small base, noon to dusk',next:1,sec:5.75,steps:[0,1,2,3,4,5,6,7],dusk:.783,wide:10,left:4,
  sun:[['solar',-51,16,0,0],['solar',-58,3,0,0]]});
// low over a coral garden, then up, and there is the whole city behind it (Tyler, Dec 29: "show the city and the reef")
LIST.push({name:'The reef, then the city',no:19,px:1.5,sec:4.5,garden:3,aside:-6,async set(){
  const TIME=SUNSET-.02;
  this.time=TIME;
  town(TIME);
  const q=this.aside,o=GARDENS[this.garden],l=Math.hypot(o.x+24,o.z),dx=(-24-o.x)/l,dz=-o.z/l;
  const at=(d,w,u)=>{
    const x=o.x+dx*d-dz*w,z=o.z+dz*d+dx*w;
    return[x,H(x,z)+u,z]
  };
  this.pose=flight([at(-18,q,2.3),at(-13.5,q,4.6),at(-9,q,8.6)],[at(4,q*.4,2.6),at(16,0,5.5),[-24,11,0]],this.sec,.6);
  D.p.set(...at(-18,q,2.3));
  await settle(7)
},each(t){
  hold(this.time);
  if(t>.7&&!this.sub){this.sub=1;FLYBY.swoop()}
}});
const inside=(name,go,where,P,L)=>LIST.push({name,no:19,sec:2.5,async set(){
  plain(.42);
  go();
  await settle(2);
  this.pose=flight(P.map(where),L.map(where),this.sec);
  D.p.set(...where(P[0]));
  await settle(7)
},each(){hold(.42)}});
const books=([x,y,z])=>{
  const[a,b,h,r]=ATLANTIS.PLAN.library,q=ATLANTIS.toWorld(a+x*Math.cos(r)+z*Math.sin(r),b-x*Math.sin(r)+z*Math.cos(r));
  return[q[0],ATLANTIS.PLAN.y+h+y,q[1]]
};
const ship=q=>GALLEON.toWorld(...q).toArray();
inside('Inside the Magpie, the treasure',()=>MAGPIE.go(),ship,[[-2.6,6.9,13.5],[-3.3,6.3,8.5]],[[.2,5,-4],[1.2,4.8,-5]]);
const deck=q=>CARRIER.toWorld(...q).toArray();
inside('Inside the carrier, the hangar',()=>FLATTOP.go(),deck,[[2,15.5,-26],[1,14.6,-15]],[[0,13.5,8],[0,13,14]]);
inside('Inside the library',()=>RUINS.go(),books,[[1.5,3.6,10.5],[-2.5,7.5,9.5],[-5.5,11,8]],[[0,12,-3],[0,14.5,-2]]);
const temple=([a,y,b])=>local(ATLANTIS,[[a,b,y]])[0];
inside('Under the crystal',()=>RUINS.go(),temple,[[10,24,15],[5,24.5,10]],[[0,31,0],[0,32,0]]);

LIST.sort((a,b)=>a.no-b.no);

/* ---- filming ---- */
let mine=null,undo=null; // undo: puts back what a shot moved
// a shot is a number in LIST, or a shot of its own (stills.js)
// the storm leads to the city: a flash shows it far below the boat, the camera sinks to it, and its lamps come on under the logo
LIST.push({name:'Down to the lost city',no:19,sec:10.5,async set(){
  load({v:1,story:1,boat:1,time:.95,best:0,b:[],l:[],told:1,told3:1,hello:1,kit:1});
  swim();
  RUINS.go();
  const top=SURFACE.SEA-ATLANTIS.PLAN.y,L=q=>local(ATLANTIS,q);
  const dive=flight(L([[8,196,top-9],[7,190,top-20],[4,176,34],[2,168,20]]),L([[2,130,top-17],[0,70,34],[0,10,34],[0,-14,40]]),3.1,1);
  const slow=flight(L([[2,168,20],[0,141,17]]),L([[0,-14,40],[0,-14,40]]),7.5,0);
  this.pose=t=>t<3?dive(t):slow(t-3);
  this.boat=L([[-5,162,top]])[0];
  D.p.set(...L([[8,196,top-9]])[0]);
  await settle(8);
  RUINS.wake=0;
  RUINS.beam=.35
},each(t){
  hold(.95);
  RUINS.wake=clamp((t-2.95)/1.6,0,1)
},after(){
  const t=this.now,g=SHIP.model,h=[0,.2,.42,1.6].reduce((a,s,i)=>t<s?a:Math.max(a,[1,.75,.5,.4][i]*Math.exp(-(t-s)*4.5)),0);
  // black water, and in a flash the city stands dark against the light behind it. Then, slowly, what it really looks like
  const dark=1-ss(2.6,4.4,t),glow=new T.Color(.13,.46,.56);
  for(const c of[scene.fog.color,U.uFog.value,U.uTop.value,U.uDeep.value])c.multiplyScalar(1-.8*dark).lerp(glow,h*.95);
  scene.fog.density=mix(scene.fog.density,h>.04?.0042:.0085,dark);
  hemi.intensity*=1-.86*dark;
  sun.intensity*=1-.9*dark;
  g.visible=t<2;
  g.position.set(...this.boat);
  g.updateMatrixWorld(true)
}});
// the dolphin's own show at the Painted Arch (Tyler, Dec 29: "the dolphin barrel rolling is the star of the show with some swordfish and
// lots of other colorful fish"). Everybody has a path made for this one picture, so it is the same every time.
// Cut in at ROLL-2: the middle of its two rolls is the beat after the first bar
const ROLL=3.5;
LIST.push({name:'The dolphin rolls at the Painted Arch',whale:1,no:19,sec:7.5,async set(){
  plain(.4);
  TRAVEL.go('arch');
  const S=this,p=D.p.clone(),b=PLACES.sites.find(b=>b.t=='arch'),to=new T.Vector3(b.x,b.y+TYPES.arch.h*.45,b.z),side=new T.Vector3(p.z-to.z,0,to.x-p.x).normalize();
  const at=(s,k,u)=>{const q=p.clone().lerp(to,k).addScaledVector(side,s);return[q.x,Math.max(q.y+u,H(q.x,q.z)+2),q.z]};
  this.pose=flight([at(-1.6,-.06,1.4),at(0,0,1.7),at(1.6,.06,2)],[to.toArray(),[to.x,to.y+.8,to.z]],this.sec,0);
  const o=this.pose(ROLL),q=o.p.clone(),still=()=>D.p.copy(q);
  still();
  D.yaw=o.yaw;
  D.pit=o.pit;
  SEALIFE.away(99);
  await settle(8,still);
  // places in the picture: metres to the right, away from the camera, and up
  const F=new T.Vector3(-Math.sin(o.yaw),0,-Math.cos(o.yaw)),X=new T.Vector3(-F.z,0,F.x);
  const spot=(r,f,u)=>new T.Vector3(q.x+X.x*r+F.x*f,q.y+u,q.z+X.z*r+F.z*f);
  // a path at an even pace that is at point `mid` when the clock says `when`
  const path=(P,mid,v,when)=>{
    const c=new T.CatmullRomCurve3(P.map(a=>spot(...a)),false,'centripetal'),len=c.getLength(),n=400,L=c.getLengths(n);
    const s0=L[Math.round(mid/(P.length-1)*n)],a=new T.Vector3;
    return(t,out)=>{
      const s=s0+(t-when)*v,u=clamp(s/len,0,1);
      c.getPointAt(u,out);
      c.getTangentAt(u,a);
      out.addScaledVector(a,s-u*len);
      return a
    }
  };
  this.path=path;
  this.spot=spot;
  const now=()=>S.now||0;
  // the star comes out of the arch, sweeps round to the camera and rolls over twice. Two more follow, winding round its trail
  const way=path([[2,30,1],[-1.5,20,.3],[-4.4,10.5,-.2],[0,3.6,.1],[6,5,.6],[17,12,3]],3,5.2,ROLL),v=new T.Vector3,r=new T.Vector3;
  SWIMMERS.pod.L.slice(0,3).forEach((d,i)=>{
    d.star=(d,dt)=>{
      const t=now(),d0=way(t-(i&&.3+i*.62),d.p),y=d.yaw;
      v.copy(d0);
      d.yaw=Math.atan2(v.x,v.z);
      d.pitch=-Math.asin(clamp(v.y,-1,1));
      if(i){
        const a=t*1.5+i*PI;
        r.set(-v.z,0,v.x).normalize();
        d.p.addScaledVector(r,-1.9+Math.cos(a)*.9); // on the far side of its trail, so the star stays the biggest
        d.p.y+=Math.sin(a)*.9+.3
      }
      d.on=true;
      d.act=null;
      d.spin=0;
      d.v=5.2;
      d.ph+=dt*8;
      if(dt)d.turn=mix(d.turn,clamp(angle(d.yaw-y)/dt,-1,1),Math.min(1,dt*4));
      d.roll=-d.turn*.4+(i?0:ss01(clamp((t-ROLL)/2.6+.5,0,1))*4*PI);
      if(!i&&dt&&Math.abs(t-ROLL)<1.5&&R()<.5)bubble(d.p.x-v.x*.9,d.p.y,d.p.z-v.z*.9,1,.16)
    }
  });
  // whoever swims by SWIMMERS.go gets its place from a cue
  const cue=(q,P,mid,pace,when)=>{
    const w=path(P,mid,pace,when),z=new T.Vector3;
    q.cue=()=>{
      const t=now(),a=w(t,q.p);
      q.yaw=Math.atan2(a.x,a.z);
      q.pitch=-Math.asin(clamp(a.y,-1,1));
      w(t+1.2,q.goal);
      q.v=pace;
      return pace
    };
    q.cue.place=()=>w(now(),q.p)
  };
  this.cast=()=>{
    // a swordfish to the left behind the dolphins, and a sailfish with its sail up over the arch
    BIGFISH.L.forEach(q=>{
      if(!q.bill)return;
      Object.assign(q,{on:true,called:true,mode:'show',left:99,up:1});
      if(q.id=='sword')cue(q,[[16,10,1.7],[4,7.5,2.1],[-14,10,3]],1,3.6,ROLL);
      else cue(q,[[-18,12,3.4],[-6,11,3.9],[14,14,5.4]],1,1.4,ROLL)
    });
    cue(SEALIFE.mahis.lead,[[20,12,.6],[6.5,8.5,.5],[-12,11,1.6]],1,2.4,ROLL);
    SEALIFE.mahis.lead.on=false;
    SEALIFE.run(1);
    // the biggest manta glides over the arch
    const m=rays[2],w=path([[-22,24,8.5],[0,19,8],[20,22,9]],1,2.4,ROLL-1);
    m.userData.cue=to=>{
      const a=w(now(),to);
      m.position.copy(to);
      return m.rotation.y=Math.atan2(a.x,a.z)
    };
    // the bright schools turn in circles round the arch, the others stay out of it. They go back to their own rounds afterwards
    const was=schools.map(({R,cx,cz,y})=>({R,cx,cz,y,x:null,z:null}));
    undo=()=>schools.forEach((s,i)=>Object.assign(s,was[i]));
    const near={0:[7,19,5],4:[9,14,1.6],5:[-8,15,2],6:[-5,21,5.5]};
    schools.forEach((s,i)=>{
      const n=near[i],c=spot(...n||[90,0,0]);
      s.R=n?4:8;
      s.a=i*1.1;
      s.cx=c.x;
      s.cz=c.z;
      s.y=c.y;
      s.x=s.z=null
    });
    // and the reef fish hang close by, in front
    [['emperor',-3.3,4,-.9],['idol',3.2,3.9,-.8],['trigger',2.1,3.3,-1.3],['tusk',-2.1,3.4,-1.35],['tang',-.2,4.2,-1.7],['parrot',4.6,5.5,-1.8]].forEach(([id,r,f,u])=>{
      const g=LOCALS.near(id,4),h=g.home.clone();
      g.home.copy(spot(r,f,u));
      for(const q of g.f){
        q.p.add(g.home).sub(h);
        q.goal.copy(q.p)
      }
    })
  }
},each(t){hold(.4)}});
const shotOf=i=>typeof i=='object'?i:LIST[i];
const frames=S=>S.takes?Math.max(...S.takes)+1:Math.round(S.sec*FPS); // takes: only these frames are wanted
async function play(i,cam9,live){
  const S=Object.create(shotOf(i));
  if(live)tell(`Setting up "${S.name}"`);
  else show(`Setting up "${S.name}"`);
  if(!live&&api.k!=(S.px||2)){
    api.k=S.px||2;
    size()
  }
  if(FILM.on)FILM.stop();
  FILM.clear(false);
  api.pose=null;
  api.rush=true;
  STORM.off();
  await wait(30);
  await S.set();
  if(halt)return;
  // the big ones only come when a shot asks for them, or they swim right through the camera
  SEALIFE.away(99);
  BIGFISH.away(99);
  BARRACUDAS.away(99);
  GRUMPY.away(99);
  ORCAS.away(99);
  if(!S.whale)WHALE.away(99);
  if(S.cast)S.cast();
  SURFACE.moor(!S.px&&!S.storm); // its rope hangs right in front of the city
  api.hands=!!S.hands;
  if(S.hands)FILM.clear(true);
  else{
    FILM.go();
    api.pose=()=>S.pose(S.now||0)
  }
  for(let n=0;n<4;n++)step(1/60);
  // draw it a few times before it counts, all along the way: the graphics card gets every shape, picture and effect of the shot now
  for(const t of S.loose||S.hands?[0,0,0]:[0,.2,.4,.6,.8,1,0,0]){
    if(halt)return;
    if(!S.hands)api.pose=()=>S.pose(t*S.sec);
    step(1/240);
    if(S.after)S.after();
    fx.draw();
    await drawn();
    await wait(60)
  }
  if(!S.hands)api.pose=()=>S.pose(S.now||0);
  step(1/240);
  await wait(live?0:1200);
  const N=frames(S);
  if(live){
    api.rush=false;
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
      if(S.after)S.after();
      fx.draw()
    }
    return
  }
  for(let n=0;n<N&&!halt;n++){
    S.now=n/FPS;
    if(S.each)await S.each(S.now);
    step(1/FPS);
    if(S.after)S.after();
    made++;
    // a still only needs its own moments drawn
    if(S.takes&&!S.takes.includes(n)){
      if(n%6==0)await breath();
      continue
    }
    fx.draw();
    await cam9.take(!n,S,n);
    if(n%15==0||S.takes)show(`${S.takes?'Picture of':'Filming'} "${S.name}"`,true);
    await drawn()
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
// the computer stays awake while it films. The lock ends by itself when the game is out of sight, so it is asked for again
let lock=null;
const relight=()=>{
  if(document.hidden||!navigator.wakeLock)return;
  navigator.wakeLock.request('screen').then(l=>{
    if(!api.on)return l.release();
    lock=l
  }).catch(()=>{})
};
function awake(on){
  document[on?'addEventListener':'removeEventListener']('visibilitychange',relight);
  if(on)return relight();
  if(lock)lock.release().catch(()=>{});
  lock=null
}
// to: takes the frames instead of the video file, for stills.js and tests: {take(first,shot,frame),wide,failed(shot,error)}
async function film(which,live,to){
  if(api.on||!FILM.on)return;
  save();
  mine=dump();
  const quality=level;
  let q=null,end='',good=false;
  const missed=[];
  halt=false;
  api.on=api.rush=true;
  awake(true);
  try{
    q=live?null:to||await camera(which.reduce((n,i)=>n+shotOf(i).sec,0)>60?28e6:5e7); // all of them have to stay under 400 MB
    if(!live&&!q)throw Error('This computer has no way to make the video file. Hold Shift with the number and record the screen instead.');
    if(!live){
      api.wide=to?to.wide:W;
      api.tall=to&&to.tall||0; // upright, for clips.js
      made=0;
      total=which.reduce((a,i)=>a+frames(shotOf(i)),0);
      began=performance.now();
      setQuality(0);
      size()
    }
    for(const i of which){
      if(halt)break;
      try{for(let again=2;;again--){
        const was=made;
        try{
          await play(i,q,live);
          if(q&&q.keep&&!halt)await q.keep();
          break
        }catch(e){
          if(to||!q)throw e;
          if(!q.bad&&q.enc.state!='closed'){
            // something in this one shot went wrong: the others still come
            console.error(e);
            q.back();
            made=was+frames(shotOf(i));
            missed.push(shotOf(i).name);
            break
          }
          if(!again)throw e;
          console.warn('the recorder was lost, this shot again: '+(e.message||e));
          q.back();
          made=was
        }
      }}catch(e){
        if(!to||!to.failed)throw e;
        to.failed(shotOf(i),e) // the other pictures still come
      }
    }
    if(to)end='';
    else if(q&&q.n>FPS){
      show('Finishing the file');
      const S=LIST[which[0]],name=LIST[which.at(-1)].no==S.no?`${S.no} ${S.name}`:'new shots',b=await q.done();
      api.last=b;
      save9(b,`${GAMENAME} - ${name}.mkv`);
      good=true;
      end='The video is ready. You are back in your own game.'+(missed.length?'\nMissing, tell Claude: '+missed.join(', '):'')
    }else if(missed.length)throw Error(missed.join(', '));
    else end='You are back in your own game.'
  }catch(e){
    console.error(e);
    if(to)to.bad=e;
    end='That shot failed: '+(e.message||e);
    // the shots before it are fine, so they are saved
    if(!to&&q&&q.safe>FPS)try{
      q.back();
      save9(await q.done(),`${GAMENAME} - first shots.mkv`);
      end+='. The shots before it are saved.'
    }catch(e){console.error(e)}
  }finally{
    api.pose=null;
    FLYBY.end();
    RUINS.wake=null;
    RUINS.beam=1;
    RUINS.star=null;
    for(const d of SWIMMERS.pod.L)d.star=null;
    PARADE.stop(); // nobody keeps a path that was made for a shot
    if(undo)undo();
    undo=null;
    G.grab=false;
    HANDS.wear(null);
    SOLAR.moves=false;
    if(FILM.on)FILM.stop();
    FILM.clear(false);
    jump=null;
    SURFACE.moor(true);
    STORM.off();
    load(mine);
    mine=null;
    api.wide=api.tall=0;
    api.k=2;
    api.hands=false;
    card.hidden=true;
    if(level!=quality)setQuality(quality);
    size();
    restTune(8);
    tell('');
    api.on=api.rush=false;
    awake(false);
    if(end)say(end);
    // nobody watches while it films, so the game waits: else your air runs out before you are back (Tyler, Jan 1 2027)
    if(!to)SAVES.rest(good?'Your film is saved':'The film is over')
  }
}
function cancel(){halt=true}
// a key from the film camera. True if it was one of ours. The numbers are those of the storyboard, so 1 waits a moment for a second digit
let first=0,late=0;
function pick(n,live){
  first=0;
  const L=LIST.map((S,i)=>i).filter(i=>n?LIST[i].no==n:LIST[i].next); // 0 films what the newest cut still needs
  if(L.length)film(L,live)
}
function keys(e){
  const m=/^(?:Digit|Numpad)(\d)$/.exec(e.code);
  if(!m)return false;
  const d=+m[1],live=e.shiftKey;
  clearTimeout(late);
  if(first)pick(10+d,live);
  else if(d==1){
    first=1;
    tell('Shot 1, or a second number for 10 to 19');
    late=setTimeout(()=>{tell('');pick(1,live)},900)
  }else pick(d,live);
  return true
}
// Aquarium mode (aquarium.js) borrows the stage: nothing is saved, the game stands still, and the computer stays awake
function stage(on){
  halt=false;
  api.on=api.rush=on;
  awake(on);
  if(!on)card.hidden=true
}
Object.assign(api,{stage,show,breath,hide(){card.hidden=true},save:save9,flight,aimed,local,town,plain,swim,settle,person,middle,floorOf,hold,drawn,inView}); // for stills.js
return api})();
