/* ---------- No submarine ever stands inside a building ----------
   Buildings can turn up where a sub is parked: a room you build over it, the finished city, or a save from before this was checked.
   Whenever something was built or a game was loaded, BERTHS looks at every parked sub, and one that is inside a building goes to the
   nearest open water with nothing above it. The sub you are in is yours to steer, so it is left alone until you get out.
   `launch` in subs.js asks `free` as well, so a new sub never starts under a roof. */
const BERTHS=(()=>{
let feet=null,count=-1,mine=null;
// how much of the hull to look at: along it, across it and up it
const LONG=[-1,-.66,-.33,0,.33,.66,1],WIDE=[-.8,0,.8],HIGH=[-.8,0,.8];
function inside(e,x,y,z,yaw){
  const b=e.d.body,s=Math.sin(yaw),c=Math.cos(yaw);
  for(const l of LONG)for(const w of WIDE){
    const X=x+s*b.l*l+c*b.w*w,Z=z+c*b.l*l-s*b.w*w;
    for(const h of HIGH)if(baseSolid(X,y+b.h*h,Z)||solidIn(city.b,X,y+b.h*h,Z))return true
  }
  return false
}
// open water: off the sand, not too deep for this sub, touching nothing and with nothing overhead
function free(e,x,y,z,yaw){
  if(y<H(x,z)+e.d.near+.3||62-y>e.d.handling.limit-3||subHit(e,x,y,z,yaw)||inside(e,x,y,z,yaw))return false;
  for(let u=y+2;u<Math.min(60,y+24);u+=2)if(baseSolid(x,u,z)||solidIn(city.b,x,u,z))return false;
  return true
}
function move(e){
  const p=e.s.p,yaw=e.s.yaw,
    // low over the sand if there is room, or else as high as it was
    q=UNSTUCK.open({x:p.x,y:-99,z:p.z},(x,y,z)=>!free(e,x,y,z,yaw))||UNSTUCK.open(p,(x,y,z)=>!free(e,x,y,z,yaw));
  if(!q)return false;
  e.s=PLAYERSUB.fresh(q.x,q.y,q.z,yaw);
  e.sub.place(e.s);
  e.sub.g.updateMatrixWorld(true);
  return true
}
function check(){
  let n=0;
  for(const e of fleet)if(e!=D.sub&&inside(e,e.s.p.x,e.s.p.y,e.s.p.z,e.s.yaw)&&move(e))n++;
  return n
}
// cheap: it only looks when something was built or taken away, a sub was added, or you got out of one
function step(){
  const n=city.b.length*100+fleet.length;
  if(feet==feetL&&count==n&&mine==D.sub)return;
  feet=feetL;
  count=n;
  mine=D.sub;
  check()
}
return{inside,free,check,step}
})();
