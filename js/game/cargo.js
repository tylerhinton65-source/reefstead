/* ---------- Cargo drones: far materials come home by themselves ----------
   Survival only. The first load of a far material you carry (carry.js). After that a silk harvester beside a giant kelp, or a mine on the fire
   glass, keeps gathering, and the cargo drone of your sub dock brings it home (Tyler, Dec 29 2026: "place a mine in the biome with the unique resource and
   have it come back"). No track and no cable: the drone charges the place on every visit, so a mine it serves digs as if it had power.
   - Every sub dock with a room has one drone. It flies to the fullest place that has LEAST pieces waiting, takes up to LOAD, and lands on the pier.
     Out in the open it flies high, and comes down in a long slope at both ends. The way round buildings is the one of the sea drones (drones.js).
   - Without a dock the pieces wait where they are (TUNE.hold, GLASS.CAP), and you can take them by hand.
   - Fire glass that a train already fetches stays with the train.
   Models: js/cargo.js. What waits is b.bin (`fg` in the save), what is in the air is `cd`. */
const CARGO=(()=>{
const{KELP,FANS,HANG,DECK}=CARGOKIT;
const TUNE={
  each:60,   // seconds a harvester needs for one length of silk. It was 120, and a test game had built everything before it mattered. A trip by hand stays the quicker way
  hold:30,   // and how many wait beside it at most
  least:4,   // pieces that must wait before the drone sets off
  load:20,   // and the most it carries
  speed:9,
  high:44,   // how high it flies in the open sea, above nearly everything
  slope:.45, // how steeply it comes down
  over:11.5, // over a dock it stays above the crane until it is over its pad
  rest:3.5   // seconds on a pad
};
const PIER=[5,0],ROOF=3.58; // its pad, on the roof of the control room: to the side, how far out, and how high
const sites=()=>city.b.filter(b=>b.t=='silker'||b.t=='mine'&&b.p==4);
const docks=()=>city.b.filter(b=>b.t=='dock'&&b.m);
const kind=b=>b.t=='silker'?'silk':'glass';
const word=k=>HAULKIT.MATS.find(m=>m.k==k).n.toLowerCase();
const far=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
let isServed=new Set;
const serves=b=>isServed.has(b);

/* ---- where a harvester can stand: beside a giant kelp, on the side that is flattest ---- */
const memo=new Map;
function standAt(v){
  let s=memo.get(v);
  if(s!==undefined)return s;
  s=null;
  const home=Math.atan2(-v.x,-v.z);
  for(let i=0;i<16;i++){
    const a=home+(i%2?1:-1)*Math.ceil(i/2)*PI/8,x=Math.round(v.x+Math.sin(a)*KELP),z=Math.round(v.z+Math.cos(a)*KELP),q=seat('silker',x,z).slope+i*.12;
    if(!s||q<s.q)s={x,z,q,v,r:Math.atan2(v.x-x,v.z-z)}
  }
  memo.set(v,s);
  return s
}
function stands(p,reach){
  const W=WILDS.kit.CELL*4,A=Math.floor(p.x/W),B=Math.floor(p.z/W),n=Math.ceil(reach/W),L=[];
  for(let a=-n;a<=n;a++)for(let b=-n;b<=n;b++){
    const v=SILK.spotOf(A+a,B+b);
    if(v&&far(v,p)<reach)L.push(standAt(v))
  }
  return L
}
const at=(x,z)=>stands({x,z},KELP+3).find(s=>Math.hypot(s.x-x,s.z-z)<1);
function snapTo(x,z,skip){
  let d=18,n=null;
  for(const s of stands({x,z},30)){
    const e=Math.min(Math.hypot(s.x-x,s.z-z),Math.hypot(s.v.x-x,s.v.z-z));
    if(e<d&&!why('silker',s.x,s.z,skip)){d=e;n=s}
  }
  return n
}
const bad=(x,z)=>at(x,z)?'':'It stands beside a giant golden kelp in the Tall Kelp. Follow the marks at the top of the screen.';
// marks on the compass while you hold one
function marks(p){
  if(!hold||hold.t!='silker')return[];
  const L=stands(p,190).filter(s=>!city.b.some(b=>b.t=='silker'&&far(b,s)<2)).map(s=>s.v);
  if(!L.length&&SILK.first())L.push(SILK.first());
  return L.filter(v=>far(v,p)>12).map(v=>[v.x,v.z,HAULKIT.MATS.find(m=>m.k=='silk').c,toFeet(far(v,p)),0])
}

/* ---- gathering ---- */
const room=b=>TUNE.hold-(b.bin||0);
function wind(b,s){
  const v=(b.part||0)+(room(b)>0?s/TUNE.each:0),n=Math.floor(v);
  b.part=v-n;
  if(n)b.bin=Math.min(TUNE.hold,(b.bin||0)+n)
}
let bobG=null;
function dress(b,dt){
  const g=b.g.userData;
  b.spin=mix(b.spin||0,room(b)>0?1.1:0,Math.min(1,dt));
  g.an[0][0].rotation.x-=b.spin*dt;
  // a full bobbin on the deck for every few pieces
  if(!g.bobs){
    if(!bobG){const k=new Kit;CARGOKIT.bobbin(k,0,.25,0);bobG=k.geo()}
    g.bobs=Array.from({length:7},(_,i)=>{
      const m=new T.Mesh(bobG,mHull);
      m.position.set(DECK[0]+(i<6?i%3-1:0)*.58,DECK[1]+(i<6?0:.42),DECK[2]+(i<3?-.29:i<6?.29:0));
      m.userData.b=b;
      b.g.add(m);
      return m
    })
  }
  const n=Math.ceil((b.bin||0)/TUNE.hold*7);
  g.bobs.forEach((m,i)=>m.visible=i<n)
}

/* ---- the drones ---- */
const crews=[],w={x:0,z:0};
let parts=null,wait=0;
const geo=f=>{const k=new Kit;f(k);return k.geo()};
function hire(b){
  parts??={body:geo(CARGOKIT.mule),fan:geo(CARGOKIT.rotor),plate:geo(CARGOKIT.plate),silk:geo(CARGOKIT.bobbins)};
  const g=new T.Group,mesh=(q,m=mHull)=>{const o=new T.Mesh(q,m);o.castShadow=true;return o};
  const c={b,g,p:new T.Vector3,v:new T.Vector3,y:b.r+PI/2,wait:TUNE.rest,m:null,k:'',n:0,look:0,high:0,left:0,air:false,out:false};
  g.add(mesh(parts.body));
  c.fans=FANS.map(f=>{const o=mesh(parts.fan);o.position.set(...f);g.add(o);return o});
  c.load=mesh(parts.silk);
  c.load.position.y=-HANG;
  c.load.visible=false;
  g.add(c.load);
  c.plate=mesh(parts.plate);
  c.heap=mesh(parts.silk);
  c.heap.visible=false;
  scene.add(g,c.plate,c.heap);
  c.p.copy(pier(c));
  c.from=c.p.clone();
  return c
}
function fire(c){
  if(c.n)HAUL.earn(c.k,c.n);
  scene.remove(c.g,c.plate,c.heap)
}
const spot=new T.Vector3;
// where its middle is when its load stands on the pier
function pier(c){
  const m=c.b.m,[X,Z]=QUAY.mid(m),[x,z]=QUAY.turn(m.r%4,...PIER);
  return spot.set(X+x,c.b.y+ROOF+HANG,Z+z)
}
// and over the bobbins of a harvester, or the bin of a mine
function stop(b){
  const mine=b.t=='mine',x=mine?MINEKIT.BIN[0]:DECK[0],z=mine?0:DECK[2],co=Math.cos(b.r),si=Math.sin(b.r);
  return spot.set(b.x+x*co+z*si,b.y+(mine?MINEKIT.BIN[1]+1.1:DECK[1])+HANG+.1,b.z-x*si+z*co)
}
const looks=(m,k)=>{m.geometry=k=='silk'?parts.silk:MINES.bundle(k);m.material=k=='silk'?mHull:mRock};
function plan(){
  const D=docks(),S=G.story?sites().filter(b=>b.t=='silker'||GLASS.stuck(b)):[];
  isServed=new Set(D.length?S:[]);
  for(let i=crews.length;i--;)if(!S.length||!D.includes(crews[i].b)){fire(crews[i]);crews.splice(i,1)}
  if(S.length)for(const b of D)if(!crews.some(c=>c.b==b))crews.push(hire(b));
  for(const c of crews){
    if(c.m&&!isServed.has(c.m))c.m=null;
    if(c.m||c.n||c.air)continue;
    c.m=S.filter(b=>(b.bin||0)>=TUNE.least&&!STORES.full(kind(b))&&!crews.some(o=>o.m==b)).sort((a,b)=>b.bin-a.bin)[0]||null
  }
}
function land(c){
  c.wait=TUNE.rest;
  c.look=0;
  if(c.n){
    const n=c.n,k=c.k;
    HAUL.earn(k,n);
    c.n=0;
    c.left=1;
    looks(c.heap,k);
    if(!G.said.cargo){G.said.cargo=1;say(`Your cargo drone is home with ${n} ${word(k)}. From now on it comes by itself`)}
    else if(D.on&&Math.hypot(D.p.x-c.p.x,D.p.z-c.p.z)<70)got(`Cargo drone: +${n} ${word(k)}`);
    save();
    if(cam.position.distanceTo(c.p)<60){SOUND.pick();bubble(c.p.x,c.p.y-1.2,c.p.z,14,.5)}
  }else if(c.m){
    const b=c.m;
    c.k=kind(b);
    c.n=Math.min(TUNE.load,b.bin||0);
    b.bin-=c.n;
    c.m=null;
    if(c.n)looks(c.load,c.k);
    if(cam.position.distanceTo(c.p)<60)bubble(c.p.x,c.p.y-1.2,c.p.z,10,.4)
  }
}
function fly(c,dt,t){
  const out=!!c.m&&!c.n,to=out?stop(c.m):pier(c),dx=to.x-c.p.x,dz=to.z-c.p.z,h=Math.hypot(dx,dz),near=cam.position.distanceTo(c.p)<220;
  if(!c.air){
    // resting. It sets off when there is something to fetch or to bring
    c.p.copy(c.from);
    if((c.wait-=dt)<=0&&h>1){c.air=true;c.v.set(0,0,0);c.start=c.p.clone()}
  }
  if(c.air){
    const ux=dx/(h||1),uz=dz/(h||1),down=h<.8,dock=far(c.p,c.b)<18;
    if((c.look-=dt)<0){c.look=near?.2:.6;c.high=DRONES.height(c.p.x,c.p.z,ux,uz)}
    // up in a slope, high across the open sea, and down in a slope. Straight down only over the pad
    const slope=Math.min(h,far(c.p,c.start))*TUNE.slope;
    let y=down?to.y:Math.max(c.high+1.5,to.y+4,dock?c.b.y+TUNE.over:-99,Math.min(TUNE.high,Math.min(to.y,c.start.y)+5+slope));
    y=Math.min(y,57);
    // a diver right underneath: wait
    if(down&&D.on&&!D.dry&&!D.in&&D.p.y<c.p.y&&Math.hypot(D.p.x-to.x,D.p.z-to.z)<2.6)y=Math.max(to.y,D.p.y+3.6);
    const low=Math.max(c.high,dock?c.b.y+TUNE.over-1:-99),v=Math.min(TUNE.speed,h*.7)*(down?1:clamp(1-(low-c.p.y-.4)/2,0,1)),e=Math.min(1,dt*1.5);
    w.x=ux*v;
    w.z=uz*v;
    DRONES.round(c,w);
    c.v.x=mix(c.v.x,w.x,e);
    c.v.z=mix(c.v.z,w.z,e);
    c.v.y=mix(c.v.y,clamp((y-c.p.y)*1.1,-3,4),e);
    c.p.addScaledVector(c.v,dt);
    if(!down&&D.on&&!ride){
      vb.copy(c.p).sub(D.p);
      const l=vb.length()||.01;
      if(l<3.4)c.p.addScaledVector(vb,(3.4-l)/l*Math.min(1,dt*4))
    }
    if(down&&Math.abs(c.p.y-to.y)<.12&&h<.4){c.air=false;c.from=c.p.clone().lerp(to,.5);land(c)}
  }
  c.left=Math.max(0,c.left-dt/6);
  // what you see of it
  const p=pier(c);
  c.plate.position.set(p.x,p.y-HANG-.05,p.z);
  c.plate.visible=c.g.visible=near;
  c.heap.visible=near&&c.left>0;
  if(!near)return;
  c.heap.position.set(p.x,p.y-HANG+(c.left-1)*.5,p.z);
  c.heap.scale.setScalar(Math.min(1,c.left*1.6));
  const s=Math.hypot(c.v.x,c.v.z),turn=c.air?s>.6?Math.atan2(c.v.x,c.v.z):null:far(c.from,p)>1?null:c.b.r;
  if(turn!=null)c.y+=wrapA(turn-c.y)*Math.min(1,dt*2);
  c.tilt=mix(c.tilt||0,c.air?Math.min(.26,s*.03):0,Math.min(1,dt*3));
  c.g.position.copy(c.p);
  if(c.air)c.g.position.y+=Math.sin(t*1.7)*.08;
  c.g.rotation.set(c.tilt,c.y,0,'YXZ');
  c.whirl=mix(c.whirl||0,c.air?26:0,Math.min(1,dt*2));
  c.fans.forEach((o,i)=>o.rotation.y+=(i%3?1:-1)*c.whirl*dt);
  c.load.visible=c.n>0
}

/* ---- every frame ---- */
function step(dt,t=U.time.value){
  if(!G.story){if(crews.length)plan();return}
  if((wait-=dt)<=0){wait=.5;plan();hint()}
  for(const b of city.b)if(b.t=='silker'){wind(b,dt);dress(b,dt)}
  for(const c of crews)fly(c,dt,t)
}
// time that passes while you sleep: what was gathered is home when you wake
function skip(s){
  plan();
  for(const b of sites()){
    if(b.t=='silker')wind(b,s);
    if(!serves(b)||(b.bin||0)<TUNE.least)continue;
    const n=Math.min(b.bin,STORES.room(kind(b)));
    if(!n)continue;
    HAUL.earn(kind(b),n);
    b.bin-=n
  }
}
// said once in a game: you know silk, you have a dock, and could do without the trips
function hint(){
  if(G.said.silker||!D.on||G.dev||!docks().length||!HAUL.on()||short('silker')||city.b.some(b=>b.t=='silker'))return;
  G.said.silker=1;
  say('New in Mining: a silk harvester. Put it beside a giant kelp, and your dock\'s cargo drone brings the silk home')
}

/* ---- what the player reads and presses ---- */
const wayHome=b=>serves(b)?'The cargo drone of your sub dock brings it home.':'Build a sub dock at home, and its cargo drone brings it.';
const text=b=>`Winds ${Math.round(600/TUNE.each)/10} kelp silk a minute. The current drives it, so it needs no power. ${b.bin||0} of ${TUNE.hold} lie here${room(b)>0?'':', so it rests'}. `+wayHome(b);
function take(b){
  if(!b.bin)return;
  const n=CARRY.take('silk',b.bin);
  if(!n)return CARRY.tell();
  b.bin-=n;
  got(`+${n} kelp silk`);
  SOUND.pick();
  save();
  if(sel==b)selCard()
}
const buttons=b=>b.t=='silker'&&b.bin?[[`Take ${b.bin} kelp silk`,()=>take(b),'go']]:[];
NEAR.L.push(()=>{
  if(D.dry)return null;
  let q=null;
  for(const b of city.b){
    if(b.t!='silker')continue;
    const v=NEAR.score(b.x,b.y+2,b.z,9);
    if(v>0&&(!q||v>q.v))q=b.bin?{v,n:`Take ${b.bin} kelp silk`,f:()=>take(b)}:{v,n:'Check the silk harvester',f:()=>select(b)}
  }
  return q
});
// it is taken away: what lay there is yours
function lose(b){
  if(b.t!='silker'||!b.bin)return;
  if(G.story)HAUL.earn('silk',b.bin);
  b.bin=0
}

/* ---- saves ---- */
function clear(){
  for(const c of crews){c.n=0;fire(c)}
  crews.length=0;
  isServed.clear();
  wait=0
}
function dump(){
  const L=crews.filter(c=>c.n).map(c=>[c.k,c.n]);
  return L.length?{cd:L}:{}
}
// what was in the air arrived while you were away
function load(s){for(const[k,n]of s.cd||[])if(k in G.res)G.res[k]+=n}
return{TUNE,crews,sites,serves,stands,snapTo,bad,marks,standAt,step,skip,text,buttons,take,lose,wayHome,clear,dump,load}
})();
