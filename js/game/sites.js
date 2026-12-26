/* ---------- Building sites: a new room or building is an outline until someone comes and builds it ----------
   Survival only. Placing a room (PIECES, not foundations) or a building (TYPES) pays for it and leaves a site. You build the nearest one
   by staying close, colonists swim over and do the rest (JOBS 'build' in colony.js). Furniture, walls, foundations and moving things are instant.
   SITES.M are rooms: they sit in base.js's map `cm` with todo set, so new pieces snap to them, but at3, cellAt and edge act as if they weren't there.
   SITES.B are buildings. Each has done, 0 to 1. When it is full the real thing goes in: finish(). Saved as `todo`. */
const SITES=(()=>{
const REACH=9;            // how near you must be, from its edge
const M=[],B=[];
const all=()=>[...M,...B],has=s=>M.includes(s)||B.includes(s);
const name=s=>PIECES[s.t]?PIECES[s.t].n:TYPES[s.t].name;
const time=t=>3+(COST[t]?COST[t][0]+COST[t][1]+COST[t][2]:10)*.12; // seconds for one person
let tick0=0,mine=null,no='';

/* ---- its shape: the middle, half its width and depth, its floor and its height ---- */
function box(s){
  if(!PIECES[s.t]){const d=TYPES[s.t];return{x:s.x,z:s.z,w:d.r*.75,d:d.r*.75,y:s.y,h:d.h}}
  const[w,d]=dims(s.t,s.r);
  return{x:(s.i+(w-1)/2)*CE,z:(s.k+(d-1)/2)*CE,w:w*CE/2,d:d*CE/2,y:s.y0+s.l*LV,h:s.t=='farmdome'?8:4}
}
const off=(b,p,m=0)=>Math.hypot(Math.max(0,Math.abs(p.x-b.x)-b.w-m),Math.max(0,p.y-b.y-b.h-m,b.y-m-p.y),Math.max(0,Math.abs(p.z-b.z)-b.d-m));
// upstairs waits for the room that holds it up
const ready=s=>!s.l||!PIECES[s.t]||cellsOf(s).some(([i,k])=>[[0,0,-1],[1,0,0],[-1,0,0],[0,1,0],[0,-1,0]].some(([a,b,l])=>at3(i+a,k+b,s.l+l,s.y0)));

/* ---- a new one ---- */
const on=()=>G.story;
function room(m){
  m.todo=1;
  m.done=m.done||0;
  M.push(m)
}
function building(t,x,z,r,done=0){
  if(t=='turbine')r=POWER.HEAD;
  const s={t,x,z,r,done,todo:1,y:seat(t,x,z).y,g:holo(model(t))};
  s.g.position.set(x,s.y,z);
  s.g.rotation.y=r;
  scene.add(s.g);
  B.push(s);
  return s
}
// is there an outline here? for new buildings: the middle and how far out they reach
function hits(x,z,r){
  const s=B.find(b=>Math.hypot(b.x-x,b.z-z)<TYPES[b.t].r+r)||M.find(m=>cellsOf(m).some(([i,k])=>offCell(i*CE,k*CE,x,z)<r));
  return s?'Too close to the '+name(s).toLowerCase()+' you planned':''
}

/* ---- done: the real thing goes in ---- */
function finish(s){
  const b=box(s);
  if(PIECES[s.t]){
    M.splice(M.indexOf(s),1);
    s.todo=0;
    s.j='';
    base.m.push(s);
    refreshBase();
    if(s.t=='farmdome')SUPPORT.furnish(s);
    FIX.waysIn();
    if(base.m.length==1)say(coarse?'Your room is ready. Swim to the hatch and tap Go inside':'Your room is ready. Aim at the hatch and press E to go inside')
  }else{
    B.splice(B.indexOf(s),1);
    scene.remove(s.g);
    raise(s.t,s.x,s.z,s.r)
  }
  bubble(b.x,b.y+1,b.z,40,3);
  SOUND.place();
  tidyDecor();
  ores.draw();
  hud();
  tick();
  save()
}
// one person building for dt seconds. True when there is nothing more to do
function work(s,dt){
  if(!has(s))return true;
  if(!ready(s))return false;
  s.done=Math.min(1,s.done+dt/time(s.t));
  if(s.done<1)return false;
  // never close the walls on you
  if(D.on&&!D.in&&!D.dry&&!D.sub&&off(box(s),D.p,.7)==0){no='Back up a little, so it can be finished';return false}
  finish(s);
  return true
}
function cancel(s){
  if(!has(s))return;
  pay(s.t,-1);
  const L=PIECES[s.t]?M:B;
  L.splice(L.indexOf(s),1);
  scene.remove(s.g);
  if(s.B)freeB(s.B);
  refreshBase();
  resHud();
  save()
}
// the outline straight ahead of you
function look(reach){
  const p=cam.position,L=all().map(s=>[s,box(s)]);
  for(let t=.5;t<reach;t+=.4){
    va.set(p.x+fw.x*t,p.y+fw.y*t,p.z+fw.z*t);
    const q=L.find(([,b])=>off(b,va)==0);
    if(q)return q[0]
  }
  return null
}

/* ---- every frame ---- */
function step(dt){
  mine=null;
  no='';
  if(!M.length&&!B.length)return;
  if(D.on&&!D.in&&!D.sub&&!ride&&!menuUp){
    let d=REACH;
    for(const s of all()){const v=off(box(s),D.p);if(v<d&&ready(s)){d=v;mine=s}}
  }
  if(!mine)return;
  const s=mine,b=box(s);
  if((tick0-=dt)<0&&s.done<1){
    tick0=.5;
    const x=b.x+(R()-.5)*b.w*1.6,y=b.y+R()*b.h*.7,z=b.z+(R()-.5)*b.d*1.6;
    if(TOOLBAR.held=='build')TOOLBAR.made(x,y,z);
    bubble(x,y,z,3,.4)
  }
  work(s,dt*(G.dev?3:1))
}

/* ---- what the player reads ---- */
function goal(){
  if(mine)return[no||`Building the ${name(mine).toLowerCase()}. Stay close`,Math.round(mine.done*100)];
  const s=COLONY.here&&!night()?null:all().find(ready);
  return s?[`Swim to the outline of the ${name(s).toLowerCase()} and stay close to build it`,Math.round(s.done*100)]:null
}
const night=()=>city.time<.2||city.time>.78;

/* ---- saves ---- */
const dump=()=>M.length||B.length?{todo:{
  m:M.map(m=>[m.t,m.i,m.k,m.l,+m.y0.toFixed(3),m.r,{...m.w},+m.done.toFixed(2)]),
  b:B.map(s=>[s.t,s.x,s.z,+s.r.toFixed(3),+s.done.toFixed(2)])
}}:{};
function clear(){
  for(const s of all()){scene.remove(s.g);if(s.B)freeB(s.B)}
  M.length=B.length=0
}
function load(s){
  const q=s.todo;
  if(!q||!G.story)return;
  for(const[t,i,k,l,y0,r,w,done]of q.m||[])if(PIECES[t])room({t,i,k,l,y0,r,w:w||{},done:done||0});
  for(const[t,x,z,r,done]of q.b||[])if(TYPES[t])building(t,x,z,r,done||0);
  refreshBase()
}
return{M,B,all,has,name,box,off,ready,on,room,building,hits,work,finish,cancel,look,step,goal,dump,clear,load}
})();
