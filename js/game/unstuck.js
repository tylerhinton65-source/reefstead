/* ---------- "Unstuck" on the pause menu ----------
   UNSTUCK.go() lets go of whatever you are doing and puts you somewhere open, close to where you were:
     at a landmark             where you first come up to it (the same spot dev mode travels to)
     in your rooms             just inside the nearest hatch with room to stand
     on the boat, in the pod   back in the cabin
     anywhere else             the nearest open water with nothing above it
   A sub you are driving comes along. Nothing is used up or lost. */
const UNSTUCK=(()=>{
const EDGE=12; // this far outside a landmark still counts as being there
// the landmark you are at, or null
function place(){
  let best=null,least=EDGE;
  for(const b of PLACES.sites){
    const d=Math.hypot(b.x-D.p.x,b.z-D.p.z)-TYPES[b.t].r;
    if(d<least){least=d;best=b}
  }
  return best
}
const byRooms=()=>base.m.some(m=>cellsOf(m).some(([i,k])=>Math.hypot(i*CE-D.p.x,k*CE-D.p.z)<EDGE));

// just inside the nearest hatch, looking into the room
function inside(){
  const L=base.m.flatMap(LID.hatches).map(({m,i,k,d})=>{
    if(d==LID.UP)return{...LID.inside(m,new T.Vector3),d:0};
    const s=hatchOff(m,i,k)[0];
    return{x:i*CE+DX[d]*s,y:sideY(m,d),z:k*CE+DZ[d]*s,d}
  });
  const far=q=>Math.hypot(q.x-D.p.x,(q.y+EYE-D.p.y)*2,q.z-D.p.z);
  const q=L.sort((a,b)=>far(a)-far(b)).find(q=>canStand(q.x,q.z,q.y));
  if(!q)return false;
  D.v.set(0,0,0);
  D.sit=D.climb=null;
  D.cruise=false;
  D.dry=true;
  D.feet=q.y;
  D.p.set(q.x,q.y+EYE,q.z);
  D.yaw=Math.atan2(DX[q.d],DZ[q.d]);
  D.pit=-.04;
  return true
}

/* The nearest open water: `bad(x,y,z)` says a spot is taken. Up is tried before sideways, and nothing may hang overhead. */
const TRIES=[];
for(let r=0;r<=64;r+=4)
  for(let up=0;up<=24;up+=3)
    for(let j=0,n=r?12:1;j<n;j++)TRIES.push({x:Math.sin(j/n*PI*2)*r,z:Math.cos(j/n*PI*2)*r,up,cost:r+up*.6});
TRIES.sort((a,b)=>a.cost-b.cost);
function open(p,bad){
  for(const t of TRIES){
    const x=p.x+t.x,z=p.z+t.z,y=Math.min(59.5,Math.max(p.y,H(x,z)+2.5)+t.up);
    if(y<H(x,z)+2||Math.hypot(x,z)>WILDS.EDGE-10||bad(x,y,z))continue;
    let clear=true;
    for(let u=y+2;clear&&u<Math.min(60,y+20);u+=1.5)clear=!solidAt(x,u,z)&&!baseSolid(x,u,z);
    if(clear)return new T.Vector3(x,y,z)
  }
  return null
}
function swim(){
  const q=open(D.p,blocked);
  if(q)D.p.copy(q);
  D.v.set(0,0,0);
  D.sit=D.climb=null;
  D.dry=D.cruise=false;
  D.pit=0;
  return!!q
}
// the sub stays yours: it is put down in open water, with you at the wheel
function sail(e){
  const yaw=D.yaw+PI,deep=e.d.handling.limit-3,q=open(D.p,(x,y,z)=>62-y>deep||subHit(e,x,y,z,yaw));
  if(!q)return false;
  e.s=PLAYERSUB.fresh(q.x,q.y,q.z,yaw);
  e.sub.place(e.s);
  e.sub.g.updateMatrixWorld(true);
  if(D.sub==e){D.sm='seat';D.yaw=yaw-PI;D.pit=0}else enterSub(e);
  return true
}

function go(){
  if(!D.on||menuUp)return;
  cancel();
  closeCard();
  D.menu=false;
  if(ride)stopRide();
  const e=D.sub,b=place();
  let text='You are in open water again';
  if(D.camp){
    podOut();
    text=VISIT.on?'You are back in the water':'You are back outside your camp'
  }else if(D.in){
    podIn();
    text=SHIP.b?'You are back in the cabin':'You are back in the pod'
  }else if(!e&&D.dry){
    if(inside())text='You are back at the door';
    else swim()
  }else if(e){
    D.p.copy(e.s.p);
    if(b)TRAVEL.go(b.t);
    if(!sail(e))swim()
  }else if(b&&!byRooms())TRAVEL.go(b.t);
  else swim();
  if(b&&!D.dry&&!D.in&&(e||!byRooms()))text='You are back outside '+TYPES[b.t].name;
  diveUI();
  say(text);
  save();
  if(lastPtr!='touch')lock()
}
$('mUnstuck').onclick=()=>{
  $('menu').hidden=true;
  go()
};
return{go,place,open}
})();
