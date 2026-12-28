/* ---------- Manners: people keep a little room for each other, and for you, when they walk and stand indoors ----------
   Everyone still follows the way they found (colony.js). `off` is how far they lean out of it to get past someone, so nobody can lose their way.
   MANNERS.free(c,x,z,y) is false where someone else stands or is heading. MANNERS.walk(c,f) runs one step f() of a walk with the lean taken off first.
   MANNERS.pass(c,ux,uz,dt) steers round whoever is ahead and gives back how fast to go, 0 to 1. MANNERS.apart(c,dt) moves two people out of one spot. */
const MANNERS=(()=>{
const ROOM=.64,ASIDE=1.15,PATIENCE=2.5;
const none={x:0,z:0},you={p:{x:0,y:0,z:0},i:-1,speed:0};
const flat=(a,x,z,y,r)=>Math.abs(a.y-y)<1&&Math.hypot(a.x-x,a.z-z)<r;
function free(c,x,z,y,r=ROOM){
  for(const o of COLONY.L){
    if(o==c||!o.p)continue;
    const e=o.legs[o.legs.length-1];
    if(e){
      if(e.k=='walk'&&flat(e.to,x,z,y,r))return false;
      continue
    }
    if(!o.out&&(flat(o.p,x,z,y,r)||o.back&&flat(o.back,x,z,y,r)))return false
  }
  return true
}
// everyone in the way on this floor. You count too
function others(c){
  const A=COLONY.L.filter(o=>o!=c&&o.p&&!o.out&&!o.hide&&!(o.ride&&o.ride.in)&&Math.abs(o.p.y-c.p.y)<.9);
  if(D.on&&D.dry&&!D.in&&Math.abs(D.feet-c.p.y)<.9){
    you.p.x=D.p.x;
    you.p.z=D.p.z;
    A.push(you)
  }
  return A
}
const fits=(c,x,z)=>{
  if(!canStand(c.p.x+x,c.p.z+z,c.p.y))return false;
  const f=floorAt(c.p.x+x,c.p.z+z,c.p.y);
  return f!=null&&Math.abs(f-c.p.y)<.15
};
function walk(c,f){
  const o=c.off||(c.off={x:0,z:0});
  c.p.x-=o.x;
  c.p.z-=o.z;
  const done=f();
  c.p.x+=o.x;
  c.p.z+=o.z;
  if(done)o.x=o.z=0;
  return done
}
function pass(c,ux,uz,dt){
  const o=c.off,rx=-uz,rz=ux;
  let want=0,go=1;
  c.ux=ux;
  c.uz=uz;
  c.push=Math.max(0,(c.push||0)-dt);
  for(const q of others(c)){
    const b=q.speed>.2&&q.off||none,X=q.p.x-b.x-c.p.x,Z=q.p.z-b.z-c.p.z,al=X*ux+Z*uz,lat=X*rx+Z*rz,gap=Math.abs(lat);
    if(al<-.5||al>2.2||gap>=ROOM)continue;
    const same=q.speed>.2?q.ux*ux+q.uz*uz:-1;
    if(same>-.35){
      // going the same way: keep behind. Crossing: whoever came to live here first goes first
      const first=al>.02||al>-.02&&q.i<c.i;
      if(same>.35?first:al>0&&q.i<c.i)go=Math.min(go,clamp((al-.6)/.4,0,1));
      continue
    }
    // face to face, or someone standing there: both keep to the same hand, unless one is already more to one side.
    // Each looks at where the other really is, so when a wall stops one of them the other makes all the room
    const mine=o.x*rx+o.z*rz,sep=(q.p.x-c.p.x-o.x)*rx+(q.p.z-c.p.z-o.z)*rz,side=Math.abs(sep)>.1?-Math.sign(sep):-1,need=ROOM-Math.abs(sep);
    let t=mine;
    if(need>0)for(const v of[mine+side*need,mine+side*need*.5,mine-side*(ROOM+Math.abs(sep))])if(Math.abs(v)<.95&&fits(c,rx*v,rz*v)){t=v;break}
    if(Math.abs(sep)<.46&&al>.05&&al<.9)go=0;
    if(Math.abs(t)>Math.abs(want))want=t
  }
  let x=rx*want-o.x,z=rz*want-o.z;
  const l=Math.hypot(x,z),s=Math.min(l,ASIDE*dt);
  if(l>1e-4){
    x=o.x+x/l*s;
    z=o.z+z/l*s;
    if(fits(c,x,z)){o.x=x;o.z=z}else{
      const k=Math.max(0,1-dt*5);
      o.x*=k;
      o.z*=k
    }
  }
  // walking on beside your own way: back onto it before a column or a wall comes
  if(Math.hypot(o.x,o.z)>.02&&!fits(c,o.x+ux*.35,o.z+uz*.35)){
    const k=Math.max(0,1-dt*8);
    o.x*=k;
    o.z*=k
  }
  // nobody waits for ever
  if(c.push>0)return 1;
  c.held=go<.1?(c.held||0)+dt:Math.max(0,(c.held||0)-dt*.5);
  if(c.held>PATIENCE){c.held=0;c.push=2}
  return go
}
// two people standing in one spot: the one who came later steps away
function apart(c,dt){
  if(c.back||c.spot&&c.spot.q||c.hide)return false;
  for(const o of COLONY.L){
    if(o==c||!o.p||o.out||o.hide||o.legs.length||o.i>c.i||!flat(o.p,c.p.x,c.p.z,c.p.y,.5))continue;
    const a=Math.atan2(c.p.x-o.p.x,c.p.z-o.p.z)||c.i*2.1;
    for(const t of[0,.8,-.8,1.6,-1.6]){
      const x=Math.sin(a+t)*.6*dt,z=Math.cos(a+t)*.6*dt;
      if(!fits(c,x*8,z*8))continue;
      c.p.x+=x;
      c.p.z+=z;
      c.stride=(c.stride||0)+.6*dt;
      return true
    }
  }
  return false
}
return{free,walk,pass,apart}
})();
