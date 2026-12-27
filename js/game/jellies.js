/* ---------- How the jellyfish swim ----------
   A jellyfish squeezes its bell, shoots forward the way the bell points, and glides while the bell opens again. When it is
   high enough it rests and sinks, then swims up once more. Arms and tentacles trail behind and swing out in a turn.
   `jw` tells the graphics card where each one is in its stroke and which way its tentacles are dragged (jelly in reef.js).
   JELLIES.step(dt,t) every frame. */
const JELLIES=(()=>{
const jw=jelly.geometry.attributes.jw,UP=new T.Vector3(0,1,0);
const u=new T.Vector3,w=new T.Vector3,at=new T.Vector3,q=new T.Quaternion,spin=new T.Quaternion,size=new T.Vector3,m=new T.Matrix4;
// is a landmark or a wall here? Gives the way out of it in w, or false
function shut(p,r){
  for(const b of PLACES.sites){
    const k=TYPES[b.t],hall=b.t=='atlantis'&&ATLANTIS.roofed(p.x,p.y,p.z,r);
    const dx=hall?hall[0]:p.x-b.x,dz=hall?hall[1]:p.z-b.z;
    if(b.t=='galleon'?!GALLEON.near(p.x,p.z,r+3):b.t=='wreck'?!CARRIER.near(p.x,p.z,r+3):hall?false:
      k.own||Math.hypot(dx,dz)>k.r+r||p.y>b.y+k.h+r)continue;
    w.set(dx,0,dz).normalize();
    return true
  }
  return false
}
// look where it is going now and then, and choose where to go next
function choose(j,t){
  const p=j.p,c=cam.position;
  if((j.turn-=1)<0){
    j.turn=14+R()*22;
    j.head+=(R()-.5)*2.6
  }
  const hx=j.x-p.x,hz=j.z-p.z;
  if(Math.hypot(hx,hz)>13)j.head=Math.atan2(hx,hz)+(R()-.5)*.8;
  const low=H(p.x,p.z)+j.s*3.5+1.5;
  j.want=Math.min(54,Math.max(low+1.5,j.y+Math.sin(t*.05+j.o)*3));
  if(p.y>j.want+1.4)j.rest=true;
  else if(p.y<j.want-1.4||p.y<low)j.rest=false;
  j.out=shut(p,j.s+1);
  if(j.out)j.head=Math.atan2(w.x,w.z);
  // stone, a hull or a wall ahead: turn round
  else if(solidAt(p.x+j.u.x*(1.5+j.s*2),p.y+j.u.y*(1.5+j.s*2),p.z+j.u.z*(1.5+j.s*2)))j.head+=2.2;
  // a diver close by: move off, and hurry a little
  j.shy=D.on&&!D.in&&p.distanceTo(c)<2.5+j.s*2;
  if(j.shy){
    j.head=Math.atan2(p.x-c.x,p.z-c.z);
    j.rest=false
  }
}
function start(j){
  // never begin inside a landmark
  for(let n=0;n<12&&shut(w.set(j.x,j.y,j.z),j.s+4);n++){
    const a=R()*2*PI;
    j.x+=Math.sin(a)*(20+n*6);
    j.z+=Math.cos(a)*(20+n*6)
  }
  j.p.set(j.x,Math.max(j.y,H(j.x,j.z)+4),j.z);
  j.v.set(0,0,0)
}
function swimOn(j,dt,t){
  const p=j.p,f0=j.ph;
  if(Math.hypot(p.x-j.x,p.z-j.z)>45)start(j); // wilds.js moved it to where the player is now
  if((j.look-=dt)<0){
    j.look=.3+R()*.1;
    choose(j,t)
  }
  // one stroke takes longer the bigger it is, and at rest it pulses slowly
  j.ph=(f0+dt*(j.rest?.45:1)*(j.shy?1.5:1)/(1.1+j.s*.75))%1;
  const lean=j.rest?.25:j.out?1.5:.75;
  u.set(Math.sin(j.head)*lean,j.rest?1:clamp((j.want-p.y)*.35+.25,-.15,1.3),Math.cos(j.head)*lean).normalize();
  j.u.lerp(u,Math.min(1,dt*(j.shy||j.out?.9:.4))).normalize();
  if(j.ph<.3)j.v.addScaledVector(j.u,dt*(1.7+j.s*.6)*(j.rest?.25:1)*(j.shy?1.5:1));
  j.v.multiplyScalar(Math.exp(-dt*.85));
  p.addScaledVector(j.v,dt);
  p.y-=dt*(j.rest?.42:.1);
  p.y=Math.min(p.y,57);
  // tentacles hang back from where it swims, and sink straight down when it rests
  w.copy(j.v).multiplyScalar(-.55).addScaledVector(UP,-.12).applyQuaternion(q.copy(j.q).invert());
  j.dx=mix(j.dx,clamp(w.x,-.6,.6),Math.min(1,dt*1.3));
  j.dz=mix(j.dz,clamp(w.z,-.6,.6),Math.min(1,dt*1.3));
  j.q.setFromUnitVectors(UP,j.u).multiply(spin.setFromAxisAngle(UP,j.o+t*.04))
}
for(const j of jelly.userData.L){
  Object.assign(j,{p:new T.Vector3,v:new T.Vector3,u:new T.Vector3(0,1,0),q:new T.Quaternion,head:R()*6,ph:R(),look:R()*.3,turn:R()*20,dx:0,dz:0,want:j.y});
  j.p.set(1e6,0,0)
}
function step(dt,t){
  let seen=0;
  for(const[i,j]of jelly.userData.L.entries()){
    if(i>=jelly.userData.most)break;
    swimOn(j,dt,t);
    at.copy(j.p);
    giveWay(j,at,dt);
    partWays(domes,at,j.s+.4);
    ball.center.copy(at);
    ball.radius=j.s*4+3;
    if(!viewF.intersectsSphere(ball))continue; // out of view: left out of the picture
    jelly.setMatrixAt(seen,m.compose(at,j.q,size.setScalar(j.s)));
    jelly.setColorAt(seen,j.c);
    jw.setXYZ(seen,j.ph,j.dx,j.dz);
    seen++
  }
  jelly.count=seen;
  jelly.visible=seen>0;
  jelly.instanceColor.needsUpdate=true;
  jelly.instanceMatrix.needsUpdate=true;
  jw.needsUpdate=true;
  jelly.material.uniforms.fd.value=scene.fog.density
}
return{step,shut}})();
