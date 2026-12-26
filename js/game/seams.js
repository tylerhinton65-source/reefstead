/* ---------- Rich seams: the far ocean's big ore, brought home by monorail ----------
   Survival only. A dozen seams lie more than 400 out. A seam drill stands over one and needs power. What it digs is
   too heavy to carry and does NOT go to your stores by itself: it waits in the drill's hopper until a train stops at
   a station within REACH. The train takes it one line closer to home at a time, and it is yours once it reaches a
   station beside the pod or a base (HOME away from the seam at least, so the ore always makes a real journey).
   Seams give their ore and starstone, a fourth material found nowhere else (G.res.star). STARS says what costs it. */
const STARS={starcore:12};
Object.assign(COST,{seamdrill:[16,10,8],starcore:[14,10,10]});
// the little starstone price tag in the build list
function starTag(k,box){
  if(!STARS[k])return;
  const e=document.createElement('span'),o=document.createElement('i');
  o.style.background=SEAMKIT.STAR;
  e.append(o,''+STARS[k]);
  if(!G.dev&&(G.res.star||0)<STARS[k])e.className='no';
  box.append(e)
}
const SEAMS=(()=>{
const TUNE={
  each:4,     // seconds for one piece of ore
  star:6,     // one starstone comes with every this many pieces
  bin:80,     // how much the hopper holds before the drill waits for a train
  car:16,     // how much one ore car carries
  home:200    // a base this close to a drill does not count as home for its ore
};
// where they lie: [x, z, ore]. Level clearings, nearest first. Saves remember them by number, so only add at the end
const L=[[417,-220,'iron'],[-412,226,'sand'],[-232,-503,'copper'],[61,600,'iron'],[506,334,'sand'],[690,216,'copper'],
  [-611,-427,'iron'],[320,-678,'sand'],[859,28,'iron'],[-319,796,'sand'],[340,800,'copper'],[-858,210,'copper']]
  .map(([x,z,k],i)=>({x,z,k,i,y:H(x,z),found:false,g:null}));
const R0=4.7,NAME={iron:'Iron seam',sand:'Sand seam',copper:'Copper seam'};
const near=(x,z,r=0)=>L.some(s=>Math.abs(s.x-x)<R0+r+1&&Math.hypot(s.x-x,s.z-z)<R0+r+.8);
// what tracks have to go round
const obstacles=()=>G.story?L.map(s=>[s.x,s.z,6.5]):[];
const drills=()=>city.b.filter(b=>b.t=='seamdrill');
const seamOf=b=>L.reduce((a,s)=>Math.hypot(s.x-b.x,s.z-b.z)<Math.hypot(a.x-b.x,a.z-b.z)?s:a);
const sum=o=>o?RK.reduce((a,k)=>a+(o[k]||0),0)+(o.star||0):0;

/* ---- where the drill can go ---- */
const at=(x,z,d=2)=>L.find(s=>Math.hypot(s.x-x,s.z-z)<d);
const bad=(x,z)=>at(x,z)?'':'Aim at a rich seam. They lie far out, and the map marks the nearest one.';
const snapTo=(x,z,skip)=>L.find(s=>Math.hypot(s.x-x,s.z-z)<22&&!why('seamdrill',s.x,s.z,skip))||null;

/* ---- the lines: how many tracks each station is from home ---- */
let sig='',far=new Map;
const isHome=(st,d)=>{
  const ok=(x,z)=>!d||Math.hypot(x-d.x,z-d.z)>TUNE.home;
  return ok(st.x,st.z)&&(city.b.some(b=>b.t=='pod'&&Math.hypot(b.x-st.x,b.z-st.z)<REACH+12)||base.m.some(m=>Math.hypot(m.i*CE-st.x,m.k*CE-st.z)<REACH+12))
};
function lines(){
  const s=city.l.map(l=>[l.a.id,l.b.id]).join('|')+'/'+drills().map(b=>b.id)+'/'+base.m.length+'/'+city.b.length;
  if(s==sig)return;
  sig=s;
  far=new Map;
  const D=drills(),Q=city.b.filter(b=>b.t=='station'&&(D.length?D.every(d=>isHome(b,d)):isHome(b)));
  for(const b of Q)far.set(b,0);
  while(Q.length){
    const b=Q.shift();
    for(const l of city.l){
      const o=l.a==b?l.b:l.b==b?l.a:null;
      if(o&&!far.has(o)){far.set(o,far.get(b)+1);Q.push(o)}
    }
  }
  for(const l of city.l)freight(l,D.length&&far.has(l.a)&&far.has(l.b)&&far.get(l.a)!=far.get(l.b)&&serves(l,D))
}
// does anything heavy ever travel on this line? True when a drill is reached by going further out along it
function serves(l,D){
  const out=far.get(l.a)>far.get(l.b)?l.a:l.b,seen=new Set([out]),Q=[out];
  while(Q.length){
    const b=Q.shift();
    if(D.some(d=>by(d,b)))return true;
    for(const q of city.l){const o=q.a==b?q.b:q.b==b?q.a:null;if(o&&!seen.has(o)&&far.get(o)>far.get(b)){seen.add(o);Q.push(o)}}
  }
  return false
}
const by=(d,st)=>Math.hypot(d.x-st.x,d.z-st.z)<=REACH;
const stationOf=d=>city.b.filter(b=>b.t=='station'&&by(d,b)).sort((a,b)=>(far.get(a)??99)-(far.get(b)??99))[0];
// what stops this drill's ore from getting home, or nothing
function stuck(d){
  lines();
  const s=stationOf(d);
  if(!s)return'Build a Monorail station inside the white ring to take the ore home.';
  if(!far.has(s))return'This station has no track home yet. Link it to a station beside your pod or base.';
  if(!far.get(s))return'The ore has to travel. Link this station to one beside your pod.';
  return''
}

/* ---- ore cars ---- */
const heapG={};
function freight(l,yes){
  if(!!l.freight==!!yes||l.cars.length<3)return void(l.freight=yes);
  l.freight=yes;
  for(let i=1;i<l.cars.length-1;i++){
    const o=l.cars[i],m=vehicle(yes?'trainOre':'trainMid');
    m.traverse(q=>{q.castShadow=false;q.userData.train=l});
    m.position.copy(o.position);
    m.quaternion.copy(o.quaternion);
    l.g.remove(o);
    l.g.add(m);
    l.cars[i]=m
  }
  l.g.userData.lit='new'; // so power.js sets its lights again
  heaps(l)
}
const mainOre=o=>RK.reduce((a,k)=>(o[k]||0)>(o[a]||0)?k:a,'iron');
function heaps(l){
  if(!l.freight)return;
  const n=sum(l.load),k=n?mainOre(l.load):'';
  for(let i=1;i<l.cars.length-1;i++){
    const c=l.cars[i];
    if(c.userData.heap){c.remove(c.userData.heap);c.userData.heap=null}
    if(!n)continue;
    if(!heapG[k]){const K=new Kit;SEAMKIT.heap(K,k);heapG[k]=K.geo()}
    const m=c.userData.heap=new T.Mesh(heapG[k],mRock);
    m.userData.train=l;
    c.add(m)
  }
}
const move=(from,to,most)=>{
  let n=0;
  // starstone first, so it never gets left behind
  for(const k of['star',...RK]){const v=Math.min(Math.floor(from[k]||0),most-n);if(v>0){from[k]-=v;to[k]=(to[k]||0)+v;n+=v}}
  return n
};
const words=o=>[...RK,'star'].filter(k=>o[k]).map(k=>`${o[k]} ${k=='star'?'starstone':k}`).join(', ');
function home(o,b){
  for(const k of[...RK,'star'])G.res[k]=(G.res[k]||0)+(o[k]||0);
  resHud();
  if(!told.home){told.home=1;say('Your first ore train is in: '+words(o)+'. Starstone builds a Star core.')}
  else if(D.on&&!D.in&&Math.hypot(b.x-D.p.x,b.z-D.p.z)<90)got('Train: '+words(o))
}
// a track or building is being taken away: what waits there goes to your stores
function drop(q){
  const o=q.load||q.ore;
  if(G.story&&sum(o)){for(const k in o)G.res[k]=(G.res[k]||0)+o[k];resHud()}
  q.load=q.ore=null
}
// another game is about to open: its stores must not get what was waiting in this one
const clear=()=>{for(const q of[...city.l,...city.b])q.load=q.ore=null};
// a train has just stopped at this station
function stop(l,b){
  if(!G.story)return;
  lines();
  if(!l.freight){if(sum(l.load))home(l.load,b);l.load=null;return}
  const o=l.a==b?l.b:l.a,out=far.get(b)>far.get(o);
  if(!out&&sum(l.load)){
    if(!far.get(b))home(l.load,b);else move(l.load,b.ore=b.ore||{},1e9);
    l.load=null
  }
  if(out){
    l.load=l.load||{};
    let room=TUNE.car*Math.max(1,l.cars.length-2)-sum(l.load);
    if(b.ore)room-=move(b.ore,l.load,room);
    for(const d of drills())if(room>0&&d.ore&&by(d,b)&&stationOf(d)==b)room-=move(d.ore,l.load,room);
    if(!sum(l.load))l.load=null
  }
  heaps(l)
}

/* ---- every frame ---- */
let told={},look=0;
const geo={};
function show(){
  const c=cam.position;
  for(const s of L){
    const d=Math.hypot(s.x-c.x,s.z-c.z),v=G.story&&d<(coarse?150:225);
    if(v&&!s.g){
      if(!geo[s.k]){const K=new Kit;SEAMKIT.seam(K,s.k,coarse);geo[s.k]=weld(K.geo())}
      s.g=new T.Mesh(geo[s.k],mRock);
      s.g.position.set(s.x,s.y,s.z);
      s.g.rotation.y=s.i*1.9;
      s.g.castShadow=!coarse;
      s.g.receiveShadow=true;
      scene.add(s.g);
      dirtyShadow=true
    }else if(!v&&s.g){scene.remove(s.g);s.g=null}
    if(v&&!s.found&&D.on&&!D.in&&d<48){
      s.found=true;
      say(`You found a rich ${s.k} seam. A Seam drill can dig it, and a monorail brings the ore home`);
      SOUND.play('place');
      save()
    }
  }
  glow.visible=G.story
}
const glow=new T.Points(haloGeo(L.map(s=>[s.x,s.y+3.6,s.z,SEAMKIT.STAR,15])),mHalo);
glow.visible=false;
glow.frustumCulled=false;
scene.add(glow);
function dig(b,s){
  const o=b.ore=b.ore||{},k=seamOf(b).k,v=Math.min((b.part||0)+s/TUNE.each,TUNE.bin),n=Math.min(Math.floor(v),Math.max(0,TUNE.bin-Math.floor(sum(o))));
  b.part=v-Math.floor(v);
  if(n<=0)return;
  o[k]=(o[k]||0)+n;
  b.dug=(b.dug||0)+n;
  while(b.dug>=TUNE.star){b.dug-=TUNE.star;o.star=(o.star||0)+1}
}
const full=b=>sum(b.ore)>=TUNE.bin;
function step(dt){
  if((look-=dt)<0){look=.5;show();if(G.story)lines()}
  for(const b of city.b){
    if(b.t!='seamdrill')continue;
    const go=G.story&&POWER.on(b)&&!full(b);
    if(go)dig(b,dt);
    b.spin=mix(b.spin||0,go?1:0,Math.min(1,dt*1.5));
    b.turn=((b.turn||0)+b.spin*dt*2.6)%(PI*4);
    const d=b.g.userData.an[0][0];
    d.rotation.y=b.turn;
    d.position.y=Math.sin(b.turn*.5)*.22*b.spin;
    if(go&&R()<dt*5&&cam.position.distanceTo(b.g.position)<80)bubble(b.x+R()*2-1,b.y+3.2,b.z+R()*2-1,3,.6)
  }
}
// time that passes while you sleep: the trains keep running
function skip(s){
  lines();
  for(const b of drills()){
    if(!POWER.on(b))continue;
    if(stuck(b)){dig(b,s);continue}
    const st=stationOf(b),n=Math.floor(s/TUNE.each*.8);
    if(!POWER.on(st))continue;
    G.res[seamOf(b).k]+=n;
    G.res.star=(G.res.star||0)+Math.floor(n/TUNE.star)
  }
  resHud()
}
// keeps swimmers and subs out of the rock
const p0=WILDS.push;
WILDS.push=(p,ex=.5)=>{
  p0(p,ex);
  if(!G.story)return;
  for(const s of L){
    if(!s.g)continue;
    const dx=p.x-s.x,dy=(p.y-s.y-.6)*1.15,dz=p.z-s.z,d=Math.hypot(dx,dy,dz),r=R0-.4+ex;
    if(d<r){const f=(r-d)/(d||1);p.x+=dx*f;p.z+=dz*f;p.y+=Math.max(0,dy*f*.7)}
  }
};

/* ---- what the player reads ---- */
const nearest=()=>L.reduce((a,s)=>Math.hypot(s.x,s.z)<Math.hypot(a.x,a.z)?s:a);
const known=s=>s.found||G.dev||s==nearest()&&city.b.some(b=>b.t=='dock'||b.t=='station');
const marks=()=>!G.story?[]:L.filter(known).map(s=>({x:s.x,z:s.z,s:5,c:SEAMKIT.STAR,n:NAME[s.k]}));
function text(b){
  const w=words(b.ore||{}),s=stuck(b);
  return`Digs ${Math.round(60/TUNE.each)} ${seamOf(b).k} a minute, and starstone with it. `+
    (!POWER.on(b)?'It has no power. A track from home carries power too. ':full(b)?'The hopper is full, so it is waiting. ':w?`In the hopper: ${w}. `:'')+(s||'The train takes it home.')
}
const compass=s=>{const a=Math.round(Math.atan2(s.x,-s.z)/(PI/4));return['north','north-east','east','south-east','south','south-west','west','north-west'][(a+8)%8]};
// after the sub dock: find a seam, drill it, join it to home. Then a star core
function goal(cost){
  const d=drills(),f=L.filter(s=>s.found);
  if(!d.length){
    const s=nearest();
    if(!f.length)return[`Find the rich seam ${Math.round(Math.hypot(s.x,s.z)/10)*10} m ${compass(s)} (on your map)`,0];
    return cost('seamdrill')
  }
  if(!told.home){
    const n=city.b.filter(b=>b.t=='station').length;
    if(n<2)return n?['Build a second station, so a track joins the seam to home',60]:cost('station');
    return[d.some(b=>!stuck(b))?'Wait for the ore train to come home':'Join the Seam drill to home by monorail',80]
  }
  if(!city.b.some(b=>b.t=='starcore')){
    const h=G.res.star||0;
    return[h<STARS.starcore?`For a Star core: starstone ${h}/${STARS.starcore}`:'You can build a Star core now',h/STARS.starcore*100]
  }
  return null
}

/* ---- saves: what waits at drills and stations, by building. What was on a train is handed over on load ---- */
const dump=()=>{
  const w={};
  for(const l of city.l)if(sum(l.load))move({...l.load},w,1e9);
  return{sm:{f:L.filter(s=>s.found).map(s=>s.i),h:told.home?1:0,b:city.b.map((b,i)=>sum(b.ore)?[i,b.ore]:0).filter(Boolean),t:w}}
};
function load(s,B){
  sig='';
  look=0;
  const m=s.sm||{};
  told={home:m.h};
  for(const q of L)q.found=!!m.f&&m.f.includes(q.i);
  for(const[i,o]of m.b||[])if(B[i])B[i].ore={...o};
  if(m.t)for(const k in m.t)G.res[k]=(G.res[k]||0)+m.t[k]
}
return{TUNE,L,near,obstacles,drop,clear,bad,snapTo,step,stop,skip,text,goal,marks,dump,load,stuck,drills,lines,get far(){return far}}
})();
// the rules for a building that must stand on ore: node 1 is a lump, node 2 a rich seam
const nodeOf=t=>TYPES[t].node>1?SEAMS:MINES;
