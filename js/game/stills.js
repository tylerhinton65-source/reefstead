/* ---------- Pictures for the Steam page, all by themselves ----------
   In the film camera (F8) P opens the list. "Take them all" sets up one place after the other, waits until everything there has loaded,
   takes the picture and saves all of them in one file. One picture can be taken again by itself, and Enter in the film camera takes
   whatever you are looking at. It works like the film shots and uses the same machinery (SHOTS in shots.js): other games are put on the
   screen meanwhile, yours is set aside and comes back, and nothing is ever written to a save.
   Steam wants at least five, 1920 x 1080 or larger, 16:9, only the game itself and no words on them. These are 2560 x 1440.
   A new picture is one more add(id, name, {...}):
     set()    builds the place. plain(time) is the empty sea, town(time) the finished city; settle(s) lets it fill up
     look     [from, to], or pose(t) for a camera that moves. With hands:true it is the diver's own view instead
     takes    the moments to take, in seconds after it is ready. More than one where something moves, so there is a choice
     time     the time of day (.42 noon, 'sunset', .93 night). fov: how wide. px: how large it is drawn first (1.5 for the city)
     skip:1   not part of "Take them all", only when asked for by itself
     dark:1   without the diver's lamp, for rooms at night
     each(t), after(), whale:1   as in shots.js
   ORDER below says which come first.
   film(id, name, shot, {...}) takes a moment out of one of the film shots there, by its name. */
const STILLS=(()=>{
const W=2560,H9=1440,FPS=60,FOV=68;
const {flight,aimed,local,town,plain,settle,person,middle,floorOf,hold,inView}=SHOTS;
const V3=a=>new T.Vector3(...a);
const LIST=[],got=new Map; // got: id to [{blob,url}]
/* Every picture is also kept on this computer the moment it is taken. The one file only comes at the very end, so without this a
   restart half way, or a "Save as" window that gets closed, would lose them all. */
const KEEP='oceanova-stills';
let shelf=null,back=false;
const ask=q=>new Promise((ok,no)=>{q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error)});
async function kept(mode='readonly'){
  if(!shelf){
    const q=indexedDB.open(KEEP,1);
    q.onupgradeneeded=()=>q.result.createObjectStore('pictures',{keyPath:'id'});
    shelf=await ask(q)
  }
  return shelf.transaction('pictures',mode).objectStore('pictures')
}
const keep=async id=>ask((await kept('readwrite')).put({id,L:got.get(id).map(({blob,name})=>({blob,name}))}));
// the pictures from before, once. A new one that is already here wins
async function bring(){
  if(back)return;
  back=true;
  try{
    for(const{id,L}of await ask((await kept()).getAll())){
      if(!got.has(id)&&LIST.some(S=>S.id==id))got.set(id,L.map(q=>({...q,url:URL.createObjectURL(q.blob)})))
    }
  }catch(e){console.warn('stills: '+e)}
}
let busy=false,open=false; // open: the panel is on the screen

/* ---- the list ---- */
function add(id,name,o){
  const at=(o.takes||[.5]).map(t=>Math.round(t*FPS)),S={
    ...o,id,name,no:0,takes:at,sec:(Math.max(...at)+1)/FPS,loose:1,
    async set(){
      if(INTRO.on)INTRO.due=false;
      await o.set.call(this);
      const L=this.look;
      if(L)this.pose=()=>aimed(V3(L[0]),V3(L[1]))
    },
    each(t){
      if(o.time)hold(o.time=='sunset'?SUNSET:o.time); // main.js comes later
      if(o.each)return o.each.call(this,t)
    },
    after(){
      if(o.after)o.after.call(this);
      if(o.dark)torch.intensity=0;
      if(!o.own&&cam.fov!=(o.fov||FOV)){
        cam.fov=o.fov||FOV;
        cam.updateProjectionMatrix()
      }
    }
  };
  LIST.push(S)
}
function film(id,name,shot,o){
  const F=SHOTS.LIST.find(S=>S.name==shot);
  if(!F)return console.error('stills: no film shot called '+shot);
  const at=o.takes.map(t=>Math.round(t*FPS)),S=Object.create(F);
  LIST.push(Object.assign(S,{id,name,takes:at,sec:F.sec}))
}
// people on the furniture of a floor, doing what it is for. pick: which kinds of furniture, most: how many people
function fill(m,first,most,pick,o={}){
  let i=first;
  for(const q of base.it){
    const U=ITEMS[q.t].uses||q.t=='table'&&[[-.78,0,0,PI/2,'eat',.56],[.78,0,0,-PI/2,'eat',.56]];
    if(!U||q.out||pick&&!pick.includes(q.t)||cellAt(q.x,q.y+.5,q.z)?.m!=m)continue;
    for(const u of U){
      if(i>=first+most)return i;
      const c=Math.cos(q.r),s=Math.sin(q.r),p=person(i++,q.x+u[0]*c+u[2]*s,q.y+u[1],q.z-u[0]*s+u[2]*c,q.r+u[3],u[4]);
      if(!p)return i;
      Object.assign(p.task,{q,up:u[5],mug:!!o.mug});
      if(o.wear)p.wear=o.wear[i%o.wear.length]
    }
  }
  return i
}

// in a room: be there while it settles, or nobody bothers to get dressed for you
async function inside(S,eye,to,sec=4){
  const a=V3(eye),b=V3(to);
  S.pose=()=>aimed(a,b);
  await settle(sec,()=>D.p.copy(a))
}

/* ---- the pictures, best first: Steam shows the first ones the most ---- */
add('city-night','The city at night',{time:.93,px:1.5,look:[[-27,30,84],[-25,11,0]],async set(){
  town(.93);
  await settle(5)
}});
film('sub-race','A sub races the monorail','A sub races the monorail',{takes:[1.2,2.2,3.2]});
add('atlantis','Atlantis',{time:.45,look:[local(ATLANTIS,[[108,60,60]])[0],local(ATLANTIS,[[-16,8,6]])[0]],async set(){
  plain(.45);
  RUINS.go();
  await settle(8)
}});
film('dome','Under the great tree','Life inside, the garden dome',{takes:[.5,3.5]});
add('build','Building',{time:.42,px:1.5,hands:true,async set(){
  town(.42);
  TOOLBAR.use('build');
  await settle(4);
  const dev=G.dev;
  G.dev=true; // every piece can be had here
  this.turn=()=>{
    D.p.set(-88,11,82);
    D.v.set(0,0,0);
    D.yaw=5.25;
    D.pit=-.12
  };
  this.turn();
  beginPart('bigdome');
  G.dev=dev;
  await settle(1,this.turn)
},each(){this.turn()}});
add('city-day','The city by day',{time:.42,px:1.5,look:[[-66,17,74],[-44,10,54]],async set(){
  town(.42);
  await settle(6)
}});
film('whale','A whale at the window','Life inside, the whale at the window',{takes:[.5,2,3.5]});
add('bar','The bar at night',{time:.93,px:1.5,fov:80,dark:1,async set(){
  town(.93);
  await settle(3);
  const m=floorOf('twist',5),[x,y,z]=middle(m);
  const n=fill(m,0,3,['bar3','barc'],{mug:1});
  fill(m,n,5,['table'],{mug:1});
  await inside(this,[x+.1,y+1.6,z+1.5],[x+3,y+1.45,z+2.6])
}});
add('pool','The pool',{skip:1,time:.42,px:1.5,fov:72,takes:[.5,3],async set(){
  town(.42);
  await settle(3);
  const m=base.m.find(m=>m.use=='pool'&&m.t=='round'),[x,y,z]=middle(m);
  fill(m,0,16);
  await inside(this,[x+1.6,y+2.1,z+6.4],[x+.9,y+.7,z-1])
}});
film('arch','Dolphins at the Painted Arch','Wildlife at the Painted Arch',{takes:[2,3]});
film('magpie','The Greedy Magpie','The Greedy Magpie',{takes:[0,5]});
add('train','Driving the monorail',{time:'sunset',px:1.5,hands:true,own:1,takes:[.5,1.2,1.9],async set(){
  town(SUNSET);
  await settle(4);
  const l=city.l[0];
  startRide(l,'train');
  l.d=1;
  l.wait=0;
  l.v=8;
  l.s=l.len*.8;
  TRAIN.begin(l,l.a,l.b);
  await settle(1)
},each(t){
  // three places on the last bend, always on the move, with the station and the towers ahead
  const l=city.l[0],at=[.825,.875,.9],i=Math.floor(t/.7);
  if(i==this.spot)return;
  this.spot=i;
  l.d=1;
  l.wait=0;
  l.v=8;
  l.s=l.len*at[Math.min(i,2)]
}});
add('sub','At the helm of a sub',{time:.45,hands:true,own:1,async set(){
  plain(.45);
  RUINS.go();
  await settle(6);
  const[p]=local(ATLANTIS,[[10,150,16]]),[to]=local(ATLANTIS,[[0,0,22]]),e=this.e=addSub(1,...p,Math.atan2(to[0]-p[0],to[2]-p[2]));
  enterSub(e);
  await settle(1)
}});
add('gardens','The Hanging Gardens',{time:.42,look:[[0,0,0],[0,0,0]],async set(){
  plain(.42);
  EDEN.go();
  const P=BABYLON.PLAN,w=(x,y,z)=>{const[a,b]=BABYLON.toWorld(x,z);return[a,P.y+y,b]};
  this.look=[w(74,16,128),w(-6,20,0)];
  await settle(9)
}});
film('home','A first home','One small base, noon to dusk',{takes:[2.4,3.8,5.6]});
film('dolphin','A dolphin rolls at the Painted Arch','The dolphin rolls at the Painted Arch',{takes:[3.2,3.6,4.2,4.6]});
add('carrier','The Cold Comfort',{time:.42,async set(){
  plain(.42);
  FLATTOP.go();
  const f=CARRIER.PLAN.fly,w=(...q)=>CARRIER.toWorld(...q).toArray();
  this.look=[w(-34,f+9,40),w(4,f+3,-10)];
  await settle(8)
}});
add('lake','The starry lake',{time:.42,async set(){
  plain(.42);
  UNDER.go('lake');
  const p=D.p.toArray();
  this.look=[p,UNDER.world(84,-34,-112).toArray()];
  await settle(8)
}});
add('noodle','Noodle',{time:.42,far:11,takes:[.1,.6,1.2],async set(){
  plain(.42);
  UNDER.go('lake');
  await settle(5);
  // in front of her and a little to the side, where the water is open. She counts in the caves' own metres
  const n=DEEPLIFE.noodle,p=new T.Vector3,q=new T.Vector3,at=v=>UNDER.world(v.x,v.y,v.z),still=D.p.clone();
  let best=null;
  for(let i=0;i<160&&!best;i++){
    await settle(.25,()=>D.p.copy(still));
    for(const a of[.6,-.6,.9,-.9])for(const up of[.4,1.6]){
      p.set(n.p.x+Math.sin(n.yaw+a)*this.far,n.p.y+up,n.p.z+Math.cos(n.yaw+a)*this.far);
      if(!best&&p.y<DEEPKIT.LEVEL-.8&&[0,.25,.5,.75].every(k=>{q.lerpVectors(p,n.p,k);return DEEPKIT.cav(q.x,q.y,q.z)<-1.2}))best=at(p)
    }
  }
  if(!best)throw Error('Noodle never came by');
  this.pose=()=>aimed(best,at(n.p))
}});
add('harbor','Farewell Harbor',{time:.45,async set(){
  plain(.45);
  PORT.go();
  const p=D.p.clone(),to=new T.Vector3(-Math.sin(D.yaw),Math.tan(D.pit),-Math.cos(D.yaw)).multiplyScalar(20).add(p);
  this.look=[p.toArray(),to.toArray()];
  await settle(8)
}});
add('cinema','The movie theater',{time:.42,px:1.5,fov:55,takes:[.5,3,5],async set(){
  town(.42);
  await settle(3);
  const m=base.m.find(m=>m.use=='cinema'),[x,y,z]=middle(m);
  fill(m,0,30,['cseats']);
  await inside(this,[x+.9,y+2.2,z+3],[x-.2,y+1.15,z+9]);
  // on to the part of the film with the little fish and its lamp (js/reels.js)
  U.uT.value+=(REELS.LOOP+9.5-U.uT.value%REELS.LOOP)%REELS.LOOP
}});
add('gym','The gym',{time:.42,px:1.5,async set(){
  town(.42);
  await settle(3);
  const m=base.m.find(m=>m.use=='gym'),[x,y,z]=middle(m);
  fill(m,0,12);
  await inside(this,[x+5.2,y+1.7,z-3],[x-2.6,y+1.1,z+1.44])
}});
film('sunset','The city at sunset','Sunset over the city',{takes:[2,4.6,6]});
film('towers','Between the towers','Up the towers',{takes:[2.9]});
add('atlantis-night','Atlantis at night',{time:.95,look:[local(ATLANTIS,[[70,120,30]])[0],local(ATLANTIS,[[0,0,15]])[0]],async set(){
  plain(.95);
  RUINS.go();
  await settle(8)
}});
add('boat','Your boat at sunset',{time:'sunset',async set(){
  load({v:1,story:1,boat:1,time:SUNSET,best:0,b:[],l:[],told:1,told3:1,hello:1,kit:1});
  SHOTS.swim();
  const b=SHIP.b,S=SURFACE.SEA;
  this.look=[[b.x+11,S+3.4,b.z+13],[b.x,S+1.8,b.z]];
  await settle(5)
}});
add('office','A bad day at the office',{hands:true,own:1,takes:[.25,.75,.9],async set(){
  plain(.42);
  const P=HTMLMediaElement.prototype,play=P.play;
  // nobody talks meanwhile, and the words don't wait for a recording
  P.play=function(){this.onerror&&this.onerror();return Promise.reject()};
  try{
    INTRO.begin(()=>{});
    for(let n=0;n<9000&&!(INTRO.folk.nora&&INTRO.legs.real);n++){
      INTRO.step(.0005);
      if(n%4==0)await new Promise(r=>setTimeout(r,8))
    }
    for(let n=0;n<4500&&INTRO.did.screen!==0;n++){
      INTRO.step(1/30);
      if(n%4==0)INTRO.use();
      if(n%60==0)await new Promise(r=>setTimeout(r))
    }
  }finally{P.play=play}
  const look=()=>{const m=INTRO.me,k=INTRO.parts.screen.position;m.yaw=Math.atan2(m.x-k.x,m.z-k.z);m.pit=-.3};
  for(let n=0;n<30;n++){look();INTRO.step(1/30)}
  this.go=look
},each(t){
  this.go();
  if(!this.hit){this.hit=1;INTRO.use()}
},after(){INTRO.step(1/FPS)}});
const ORDER=['city-night','build','sub-race','atlantis','dome','whale','dolphin','arch','pool','gardens','magpie','train','bar','sub','cinema','home','city-day','lake',
  'noodle','sunset','carrier','harbor','towers','atlantis-night','gym','boat','office'];
const rank=S=>ORDER.indexOf(S.id)<0?99:ORDER.indexOf(S.id);
LIST.sort((a,b)=>rank(a)-rank(b));

/* ---- one file with all pictures in it: a zip that doesn't squeeze anything, because a .jpg is small already ---- */
const CRC=new Int32Array(256).map((_,n)=>{for(let k=0;k<8;k++)n=n&1?n>>>1^0xEDB88320:n>>>1;return n});
const crc=b=>{let c=-1;for(let i=0;i<b.length;i++)c=CRC[(c^b[i])&255]^c>>>8;return~c>>>0};
async function zip(files){
  const now=new Date,parts=[],end=[],text=new TextEncoder;
  const time=now.getHours()<<11|now.getMinutes()<<5|now.getSeconds()>>1,date=now.getFullYear()-1980<<9|now.getMonth()+1<<5|now.getDate();
  let at=0,size=0;
  for(const f of files){
    const b=new Uint8Array(await f.blob.arrayBuffer()),name=text.encode(f.name),h=new DataView(new ArrayBuffer(26));
    h.setUint16(0,20,true);
    h.setUint16(2,0x800,true); // names are UTF-8
    h.setUint16(6,time,true);
    h.setUint16(8,date,true);
    h.setUint32(10,crc(b),true);
    h.setUint32(14,b.length,true);
    h.setUint32(18,b.length,true);
    h.setUint16(22,name.length,true);
    const c=new DataView(new ArrayBuffer(14));
    c.setUint32(10,at,true);
    parts.push(new Uint8Array([80,75,3,4]),h.buffer,name,f.blob);
    end.push(new Uint8Array([80,75,1,2,20,0]),h.buffer,c.buffer,name);
    at+=30+name.length+b.length;
    size+=46+name.length
  }
  const e=new DataView(new ArrayBuffer(22));
  e.setUint32(0,0x06054B50,true);
  e.setUint16(8,files.length,true);
  e.setUint16(10,files.length,true);
  e.setUint32(12,size,true);
  e.setUint32(16,at,true);
  return new Blob([...parts,...end,e.buffer],{type:'application/zip'})
}

/* ---- taking them ---- */
// what is on the screen right now, at the size Steam gets
function grab(){
  const c=document.createElement('canvas'),x=c.getContext('2d',{alpha:false});
  c.width=W;
  c.height=H9;
  x.imageSmoothingQuality='high';
  x.drawImage(gl.domElement,0,0,W,H9);
  return new Promise((f,no)=>c.toBlob(b=>b?f(b):no(Error('no picture')),'image/jpeg',.95))
}
const nameOf=(S,i)=>`${String(LIST.indexOf(S)+1).padStart(2,'0')} ${S.name}${S.takes.length>1?' '+'abcdefgh'[i]:''}.jpg`;
const filesOf=L=>L.flatMap(S=>(got.get(S.id)||[]).map(q=>({name:q.name,blob:q.blob})));
async function store(files){
  if(!files.length)return;
  if(files.length==1)SHOTS.save(files[0].blob,`${GAMENAME} - `+files[0].name);
  else SHOTS.save(await zip(files),`${GAMENAME} - pictures.zip`)
}
// takes these, one place after the other, then saves them in one file. to: other ways out, for tests
async function take(L,to={}){
  if(busy||SHOTS.on||!L.length)return;
  if(!FILM.on)FILM.go();
  if(!FILM.on)return;
  busy=true;
  show(false);
  const failed=[],done=[];
  let now=null;
  const cam9={
    wide:to.wide||1920,
    failed(S,e){
      console.error('picture of '+S.name+': '+(e.stack||e));
      failed.push(S.name)
    },
    async take(first,S,n){
      const i=S.takes.indexOf(n),blob=await grab(),base9=LIST.find(q=>q.id==S.id);
      if(now!=S.id){
        // the old ones only go once a new one is here
        for(const q of got.get(S.id)||[])URL.revokeObjectURL(q.url);
        got.set(now=S.id,[]);
        done.push(base9)
      }
      got.get(S.id).push({blob,url:URL.createObjectURL(blob),name:nameOf(base9,i)});
      if(!to.quiet)await keep(S.id).catch(e=>console.warn('stills: '+e))
    }
  };
  try{
    await SHOTS.film(L,false,cam9);
    if(cam9.bad)failed.push('the rest');
    if(!to.quiet)await store(filesOf(to.whole?LIST:done))
  }finally{
    if(INTRO.on)INTRO.due=false;
    busy=false
  }
  const left=L.length-done.length;
  said=!failed.length&&done.length&&left?`Stopped. ${done.length} taken and saved, ${left} to go: "Take the missing ones" goes on from there.`:failed.length?`Not taken: ${failed.join(', ')}. The others are saved.`:done.length?'Saved. You are back in your own game.':'Nothing was taken.';
  if(!FILM.on)FILM.go();
  show(true);
  return{done:done.map(S=>S.id),failed}
}
// Enter: the view you have right now, large and at the best quality
let mineN=0;
async function here(to={}){
  if(busy||SHOTS.on)return;
  busy=true;
  const was=level;
  try{
    SHOTS.on=SHOTS.rush=true; // the game holds still, and nothing is saved
    SHOTS.wide=to.wide||1920;
    SHOTS.k=2;
    if(was)setQuality(0);
    size();
    for(let i=0;i<6;i++)step(1/240);
    fx.draw();
    const blob=await grab();
    await SHOTS.drawn();
    if(!to.quiet)SHOTS.save(blob,`${GAMENAME} - my view ${++mineN}.jpg`);
    return blob
  }finally{
    SHOTS.on=SHOTS.rush=false;
    SHOTS.wide=0;
    if(was)setQuality(was);
    size();
    restTune(4);
    busy=false
  }
}

/* ---- the panel ---- */
let said='';
const el=document.createElement('div');
el.id='stills';
el.hidden=true;
el.innerHTML=`<div class="metal"><div class="plate"><h2>Pictures for Steam</h2><button data-k="all" class="go">Take them all</button><button data-k="rest">Take the missing ones</button><button data-k="save">Save all again</button><button data-k="x" aria-label="Close">Close</button></div>
<p></p><div class="grid"></div></div><figure hidden><img alt=""><button data-k="back">Back</button></figure>`;
document.body.append(el);
const grid=el.querySelector('.grid'),line=el.querySelector('p'),fig=el.querySelector('figure');
const all=()=>LIST.filter(S=>!S.skip),missing=()=>all().filter(S=>!got.has(S.id));
function draw(){
  line.textContent=said||'Takes a few minutes. The game sets up every place by itself and saves one file at the end. If a window asks where, press Save. Your own game is put aside and comes back.';
  el.querySelector('[data-k=save]').disabled=!got.size;
  el.querySelector('[data-k=rest]').hidden=!got.size||!missing().length;
  grid.replaceChildren(...LIST.map((S,i)=>{
    const a=document.createElement('article'),L=got.get(S.id)||[],pics=document.createElement('div'),h=document.createElement('h3'),b=document.createElement('button');
    for(const q of L){
      const m=document.createElement('img');
      m.src=q.url;
      m.alt=q.name;
      m.onclick=()=>{fig.querySelector('img').src=q.url;fig.hidden=false};
      pics.append(m)
    }
    if(!L.length)pics.className='none';
    h.textContent=`${i+1}. ${S.name}`;
    b.textContent=L.length?'Take again':'Take this one';
    b.onclick=()=>take([S]);
    a.append(pics,h,b);
    return a
  }))
}
function show(on){
  open=on&&!busy;
  el.hidden=!open;
  fig.hidden=true;
  if(!open)return;
  unlock();
  draw();
  if(!back)bring().then(()=>open&&draw())
}
el.addEventListener('click',e=>{
  const k=e.target.dataset&&e.target.dataset.k;
  if(k=='all')take(all());
  if(k=='rest')take(missing(),{whole:true});
  if(k=='save')store(filesOf(LIST));
  if(k=='back')fig.hidden=true;
  if(k=='x'){said='';show(false);lock()}
});
// keys, from the film camera (film.js). True if it was one of ours
function keys(e){
  if(open){
    if(e.code=='Escape'&&!fig.hidden)fig.hidden=true;
    else if(['Escape','KeyP','F8'].includes(e.code))show(false);
    return true
  }
  if(e.code=='KeyP')show(true);
  else if(e.code=='Enter'||e.code=='NumpadEnter')here();
  else return false;
  return true
}
return{LIST,add,film,fill,got,take,here,zip,keys,show,get open(){return open},get busy(){return busy}}
})();
