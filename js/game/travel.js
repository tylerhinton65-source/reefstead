/* ---------- Dev mode: go straight to any landmark, coral garden, hot vent, or home ----------
   TRAVEL.go(name) takes you there: 'base', 'boat', 'pod', 'garden', 'vent', or the name of a place in PLACES (like 'arch').
   The list sits beside the big map (M), and a tap on a landmark's dot does the same. A new place in PLACES gets its button by
   itself. A place can say which side looks best with an angle in FACE, or, if it is big, name the spot with
   arrive:{at:[x,y,z],to:[x,y,z]} in PLACES: where you swim and what you look at, measured from the middle of
   the place. Outside dev mode nothing of this shows. */
const TRAVEL=(()=>{
const FACE={cave:2.2,arch:3.49,outpost:2.35};
const turn={garden:0,sand:0,lava:0,stone:0,vent:0}; // the next one of each, so every press shows another
const site=t=>PLACES.sites.find(b=>b.t==t);

/* Let go of whatever you were doing and swim. */
function free(){
  if(ride)stopRide();
  if(D.sub)leaveSub();
  if(D.in||SHIP.b&&SHIP.go)podOut();
  D.sit=D.climb=null;
  D.dry=false;
  if(!D.on)diveIn();
  // in a story game diveIn can put you back in bed
  if(D.in)podOut();
  D.dry=false;
  D.menu=D.cruise=false;
  D.v.set(0,0,0)
}
function look(p,to){
  D.p.copy(p);
  D.yaw=Math.atan2(p.x-to.x,p.z-to.z);
  D.pit=Math.atan2(to.y-p.y,Math.hypot(p.x-to.x,p.z-to.z))
}
// the ground round you at once, not a square at a time
function ground(){
  for(let i=0;i<40;i++)WILDS.update(1/60,0,D.p,{on:true,yaw:D.yaw,fast:true})
}
/* Find an open spot `far` metres from `to`, looking at it, with nothing in between until `r` metres from it. */
function stand(to,r,far,up,face=0){
  D.p.set(to.x+Math.sin(face)*far,to.y+up,to.z+Math.cos(face)*far);
  ground();
  restTune(4);
  const p=new T.Vector3,q=new T.Vector3,best=new T.Vector3(D.p.x,Math.min(60,Math.max(D.p.y,H(D.p.x,D.p.z)+12)),D.p.z);
  let most=-1e9;
  for(let i=0;i<16;i++){
    const a=face+(i%2?1:-1)*Math.ceil(i/2)*PI/8,x=to.x+Math.sin(a)*far,z=to.z+Math.cos(a)*far;
    const y=Math.min(59,Math.max(to.y+up,H(x,z)+3,AROUND.top(x,z,1.5)+2));
    if(blocked(x,y,z))continue;
    p.set(x,y,z);
    let open=0;
    const n=10;
    for(let j=1;j<=n;j++){
      q.lerpVectors(p,to,j/n*(1-r/far));
      if(q.y<H(q.x,q.z)+.6||q.y<AROUND.top(q.x,q.z,.5)||solidAt(q.x,q.y,q.z)||baseSolid(q.x,q.y,q.z))break;
      open++
    }
    const score=open*3-i*.6-Math.abs(y-to.y-up)*.4;
    if(score>most){most=score;best.copy(p)}
  }
  look(best,to);
  ground()
}

/* The biggest group of rooms, or of other buildings when there are no rooms yet: {x,y,z,r}, or null. */
function home(){
  const all=base.m.length?base.m.flatMap(m=>cellsOf(m).map(([i,k])=>({x:i*CE,z:k*CE,y:m.y0}))):
    city.b.filter(b=>b.t!='pod'&&!b.m).map(b=>({x:b.x,z:b.z,y:b.y}));
  let left=all,big=[];
  while(left.length>big.length){
    const L=[left[0]];
    let rest=left.slice(1);
    for(let n=0;n<L.length;n++){
      const near=q=>Math.hypot(q.x-L[n].x,q.z-L[n].z)<26;
      L.push(...rest.filter(near));
      rest=rest.filter(q=>!near(q))
    }
    if(L.length>big.length)big=L;
    left=rest
  }
  if(!big.length)return null;
  const span=k=>[Math.min(...big.map(q=>q[k])),Math.max(...big.map(q=>q[k]))],[x0,x1]=span('x'),[y0,y1]=span('y'),[z0,z1]=span('z');
  return{x:(x0+x1)/2,z:(z0+z1)/2,y:y0+(y1-y0)*.4+1.6,r:Math.max(4,Math.hypot(x1-x0,z1-z0)/2)}
}
// gardens, finds or vents nobody has built over, nearest to the middle of the map first
const sorted=L=>[...L].filter(q=>!base.m.some(m=>cellsOf(m).some(([i,k])=>Math.hypot(i*CE-q.x,k*CE-q.z)<(q.r||4)))).sort((a,b)=>Math.hypot(a.x,a.z)-Math.hypot(b.x,b.z));
function next(kind,L,name){
  L=sorted(L);
  if(!L.length)return say('Your base has covered them all');
  const q=L[turn[kind]%L.length],n=turn[kind]++%L.length+1;
  const to=new T.Vector3(q.x,H(q.x,q.z)+1.5,q.z);
  stand(to,Math.min(q.r||4,5),(q.r||4)+7,4);
  say(`${name} ${n} of ${L.length}. Press again for the next one`)
}
function go(t){
  WILDS.toggle(false);
  free();
  if(t=='atlantis')RUINS.go();
  else if(t=='rise')VEIL.show();
  else if(t=='galleon')MAGPIE.go();
  else if(t=='wreck')FLATTOP.go();
  else if(t=='harbor')PORT.go();
  else if(t=='babylon')EDEN.go();
  else if(t=='deep')UNDER.go();
  else if(t=='below')BELOW.go();
  else if(t=='garden')next(t,[...GARDENS,...OASES.samples(1)],'Coral garden');
  else if(t=='sand')next(t,OASES.finds(2),'Find in the sands');
  else if(t=='lava')next(t,EMBERLIFE.big(12),'Lava pool');
  else if(t=='stone')next(t,MESALIFE.big(4),'Big stone');
  else if(FLATS.L.some(p=>p.id==t)){
    // from the open side, looking over the level ground at the lava
    const p=FLATS.L.find(p=>p.id==t);
    look(new T.Vector3(p.x+30,p.y+16,p.z-50),new T.Vector3(p.x-30,p.y+2,p.z+20));
    ground();
    say(p.name)
  }else if(NOOKS.where(t)){
    const q=NOOKS.where(t);
    look(q.at,q.look);
    ground();
    say(NOOKS.byId(t).name)
  }else if(t=='vent')next(t,VENTS,'Hot vent');
  else if(t=='otters'){
    const{x,z}=OTTERS.SITE;
    look(new T.Vector3(x+5,61.4,z+6),new T.Vector3(x,62,z));
    say('The sea otters. Look just above the water')
  }else if(t=='manatees'){
    const{x,z}=MANATEES.SITE,y=H(x,z);
    look(new T.Vector3(x+7,y+3,z+8),new T.Vector3(x,y+.8,z));
    say('The manatees. Come close and one says hello')
  }else if(t=='barracudas'){
    const p=BARRACUDAS.spot();
    look(new T.Vector3(p.x+9,p.y+.5,p.z+9),p);
    say('The barracudas. Swim into the middle')
  }else if(t=='moray'){
    const h=MORAYS.next(),p=MORAYS.near(h.id,3.4);
    look(new T.Vector3(p.x,p.y,p.z),h.p);
    say('The moray eel. Press again for its next home')
  }
  else if(t=='boat'){
    const b=SHIP.b.g.position;
    look(new T.Vector3(.93,-3,-15).applyMatrix4(SHIP.b.g.matrixWorld),b);
    ground();
    say('Back at the boat')
  }else if(t=='base'){
    const h=home();
    if(!h)return go(SHIP.b?'boat':'pod');
    stand(new T.Vector3(h.x,h.y,h.z),h.r+2,Math.min(80,h.r*1.25+12),4+h.r*.2);
    say('Back at your base')
  }else{
    const b=t=='pod'?city.b.find(b=>b.t=='pod'):site(t);
    if(!b)return;
    const d=TYPES[b.t],c=Math.cos(b.r),s=Math.sin(b.r),spot=([x,y,z])=>new T.Vector3(b.x+x*c+z*s,b.y+y,b.z-x*s+z*c);
    if(d.arrive){
      look(spot(d.arrive.at),spot(d.arrive.to));
      ground()
    }else stand(new T.Vector3(b.x,b.y+d.h*.35,b.z),d.r,d.r+11,3,FACE[t]??0);
    say(t=='pod'?'Back at your pod':d.name)
  }
  D.v.set(0,0,0);
  if(lastPtr!='touch')lock()
}

/* ---- the list beside the map ---- */
const el=document.createElement('div');
el.id='wgo';
el.className='metal small';
el.hidden=true;
const add=(t,text)=>{
  const b=document.createElement('button');
  b.dataset.t=t;
  b.textContent=text;
  b.onclick=()=>go(t);
  el.append(b);
  return b
};
function list(){
  el.innerHTML='';
  // the fog of a normal game, to see the map as a player does
  const fog=add('fog',CHART.fogged?'Show everything':'See it with fog');
  fog.onclick=()=>{CHART.fogged=!CHART.fogged;list()};
  const title=document.createElement('b');
  title.textContent='Travel to';
  el.append(title);
  const pod=city.b.some(b=>b.t=='pod');
  if(home())add('base','Back to base');
  if(SHIP.b)add('boat','Back to the boat');
  if(pod)add('pod','Back to the pod');
  const first=['atlantis','babylon','harbor','galleon'],rank=b=>(first.indexOf(b.t)+1)||9;
  for(const b of[...PLACES.sites].sort((a,b)=>rank(a)-rank(b))){
    add(b.t,TYPES[b.t].name);
    if(b.t=='cave')add('deep','The Lantern Deep');
    if(b.t=='atlantis'){
      add('rise','Watch Atlantis rise');
      add('below','The city under Atlantis')
    }
  }
  for(const p of FLATS.L)add(p.id,p.name);
  for(const b of NOOKS.L)add(b.id,b.name);
  add('otters','The sea otters');
  add('moray','The moray eel');
  add('manatees','The manatees');
  add('barracudas','The barracudas');
  add('garden','Next coral garden');
  add('sand','Next find in the sands');
  add('lava','Next lava pool');
  add('stone','Next big stone');
  add('vent','Next hot vent')
}
let opened=false;
function install(){
  const map=$('wmap'),c=map.querySelector('canvas'),was=WILDS.toggle;
  map.append(el);
  WILDS.toggle=v=>{
    was(v);
    const on=!!G.dev&&WILDS.open;
    el.hidden=!on;
    map.classList.toggle('go',on);
    if(!on)return;
    list();
    // the landmarks are far apart: show them all the first time
    if(!opened){opened=true;WILDS.zoom(1e9)}
  };
  // the landmark under the pointer, if there is one
  const at=e=>{
    if(!G.dev||!WILDS.spot)return null;
    const r=c.getBoundingClientRect();
    let b=null,least=e.pointerType=='touch'?26:18;
    for(const s of PLACES.sites){
      const q=CHART.where[s.t]||WILDS.spot(s.x,s.z),d=Math.hypot(r.left+q[0]*r.width-e.clientX,r.top+q[1]*r.height-e.clientY);
      if(d<least){least=d;b=s}
    }
    return b
  };
  c.addEventListener('click',e=>{const b=at(e);if(b)go(b.t)});
  c.addEventListener('pointermove',e=>{const b=at(e);c.style.cursor=b?'pointer':'';c.title=b?'Go to '+TYPES[b.t].name:''})
}
return{go,home,install,FACE,turn,el}
})();
