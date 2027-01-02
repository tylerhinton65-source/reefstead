/* ---------- How the jellyfish swim ----------
   A jellyfish squeezes its bell, shoots forward the way the bell points, and glides while the bell opens again. When it is
   high enough it rests and sinks, then swims up once more. Arms and tentacles trail behind and swing out in a turn.
   `jw` tells the graphics card where each one is in its stroke and which way its tentacles are dragged (jelly in reef.js).
   JELLIES.step(dt,t) every frame.
   They sting a diver who swims into one (Tyler, Jan 2 2027: "I think running into a jellyfish should sting you", "nothing crazy"), only in
   games with the survival rules. One that drifts into you does nothing, they stay away from your home, and those in the Lantern Cave are harmless. */
const JELLIES=(()=>{
const jw=jelly.geometry.attributes.jw,UP=new T.Vector3(0,1,0);
const STING=.1,AGAIN=5,HOME9=32; // of your health, seconds until the next one can, and metres they keep from your home
const glow=new T.Color;
let numb=0,stung=0;
const u=new T.Vector3,w=new T.Vector3,at=new T.Vector3,q=new T.Quaternion,spin=new T.Quaternion,size=new T.Vector3,m=new T.Matrix4;
// is a landmark or a wall here? Gives the way out of it in w, or false
function shut(p,r){
  for(const b of PLACES.sites){
    const k=TYPES[b.t],hall=b.t=='atlantis'&&ATLANTIS.roofed(p.x,p.y,p.z,r);
    const dx=hall?hall[0]:p.x-b.x,dz=hall?hall[1]:p.z-b.z;
    if(b.t=='galleon'?!GALLEON.near(p.x,p.z,r+3):b.t=='wreck'?!CARRIER.near(p.x,p.z,r+3):hall?false:
      k.own&&b.t!='harbor'||Math.hypot(dx,dz)>k.r+r||p.y>b.y+k.h+r)continue;
    w.set(dx,0,dz).normalize();
    return true
  }
  return false
}
// somebody in open water, who can be stung
const diver=()=>G.craft&&D.on&&!D.in&&!D.dry&&!D.sub&&!ride&&!D.deck&&!D.camp&&!G.out&&!SWIMMERS.inside&&!PARADE.on&&!FILM.on;
// p: where it is drawn. The bell, and the arms and tentacles that hang under it
function sting(j,p){
  const s=j.s,c=D.p;
  if(numb>0||w.copy(c).sub(p).lengthSq()>(s*3+1)**2)return;
  const along=clamp(w.dot(j.u),-2.3*s,.45*s);
  w.addScaledVector(j.u,-along);
  const d=w.length()||.01;
  // only if you swim into it
  if(d>s*.85+.3||D.v.dot(w)>-.5*d)return;
  numb=AGAIN;
  j.lit=1;
  stung++;
  w.divideScalar(d);
  D.v.addScaledVector(w,-D.v.dot(w)+2.6);
  SOUND.play('sting');
  bubble(c.x,c.y-.3,c.z,6,.3);
  WARM.hurt(STING,'That jellyfish was one sting too many.',.6);
  if(!G.said.sting){
    G.said.sting=1;
    say('Ouch! Jellyfish sting if you swim into them. Go round')
  }
}
// your home is no place for them: their own spot moves out of the way, and they swim after it
function clear(j){
  const b=podB(),bx=b?.x??b?.g?.position.x,bz=b?.z??b?.g?.position.z,x=j.x-bx,z=j.z-bz,d=Math.hypot(x,z);
  if(d<HOME9+13){
    j.x+=(x/(d||1)||1)*3;
    j.z+=z/(d||1)*3
  }
  return Math.hypot(j.p.x-bx,j.p.z-bz)<HOME9
}
// look where it is going now and then, and choose where to go next
function choose(j,t){
  const p=j.p,c=cam.position;
  const off=clear(j);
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
  if(off)j.rest=false; // no resting on the way out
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
  const inStone=()=>solidAt(j.x,Math.max(j.y,H(j.x,j.z)+4),j.z);
  for(let n=0;n<12&&(shut(w.set(j.x,j.y,j.z),j.s+4)||inStone());n++){
    const a=R()*2*PI;
    j.x+=Math.sin(a)*(20+n*6);
    j.z+=Math.cos(a)*(20+n*6)
  }
  j.p.set(j.x,Math.max(j.y,H(j.x,j.z)+4),j.z);
  j.v.set(0,0,0)
}
const before=new T.Vector3;
function swimOn(j,dt,t){
  const p=j.p;
  if(Math.hypot(p.x-j.x,p.z-j.z)>45)start(j); // wilds.js moved it to where the player is now
  if((j.look-=dt)<0){
    j.look=.3+R()*.1;
    choose(j,t)
  }
  before.copy(p);
  stroke(j,dt,t);
  // never through a wall: it stays on its side and turns away
  if(solidAt(p.x,p.y,p.z)&&!solidAt(before.x,before.y,before.z)){
    p.copy(before);
    j.v.multiplyScalar(-.4);
    j.head+=dt*3
  }
}
// the swimming itself. ease: below 1 for the calm little ones in the cave
function stroke(j,dt,t,ease=1){
  const p=j.p,f0=j.ph;
  // one stroke takes longer the bigger it is, and at rest it pulses slowly
  j.ph=(f0+dt*(j.rest?.45:1)*(j.shy?1.5:1)/(1.1+j.s*.75))%1;
  const lean=j.rest?.25:j.out?1.5:.75;
  u.set(Math.sin(j.head)*lean,j.rest?1:clamp((j.want-p.y)*.35+.25,-.15,1.3),Math.cos(j.head)*lean).normalize();
  j.u.lerp(u,Math.min(1,dt*(j.shy||j.out?.9:.4))).normalize();
  if(j.ph<.3)j.v.addScaledVector(j.u,dt*(1.7+j.s*.6)*(j.rest?.25:1)*(j.shy?1.5:1)*ease);
  j.v.multiplyScalar(Math.exp(-dt*.85));
  p.addScaledVector(j.v,dt);
  p.y-=dt*(j.rest?.42:.1)*ease;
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
/* The small ones that live in the Lantern Cave: the same animal, about a quarter the size. Each follows a point that goes slowly
   round the hall, under the dripstone and over the mushrooms */
const FEW=coarse?4:8,tiny=jelly.geometry.clone(),tw=new T.InstancedBufferAttribute(new Float32Array(FEW*3),3);
tiny.setAttribute('jw',tw);
const kin=new T.InstancedMesh(tiny,jelly.material,FEW);
kin.frustumCulled=false;
kin.visible=false;
kin.renderOrder=jelly.renderOrder;
scene.add(kin);
const cave=Array.from({length:FEW},(_,i)=>({
  p:new T.Vector3,v:new T.Vector3,u:new T.Vector3(0,1,0),q:new T.Quaternion,head:i,ph:i*.37%1,o:i*2.1,dx:0,dz:0,want:0,
  s:.2+.12*hash(i,7),r:2.2+i%4*1.05,h:3.4+i*.83%2.3,c:new T.Color(['#8ff5e8','#c9a7ff','#a8ffca','#ffb0dd'][i%4])
}));
cave.forEach((j,i)=>kin.setColorAt(i,j.c)); // from the start: without colours the effect is prepared wrong
const was=new T.Vector3;
let home=null,lit=false;
function hall(dt,t){
  home||=PLACES.sites.find(b=>b.t=='cave');
  const c=cam.position,near=!!home&&Math.hypot(home.x-c.x,home.z-c.z)<48&&!D.dry;
  kin.visible=near;
  if(!near){
    lit=false;
    return
  }
  const sn=Math.sin(home.r),cs=Math.cos(home.r);
  cave.forEach((j,i)=>{
    const a=t*(.05+i%3*.012)*(i%2?-1:1)+i*2.4,X=Math.sin(a)*j.r,Z=Math.cos(a)*j.r-1,x=home.x+X*cs+Z*sn,z=home.z-X*sn+Z*cs,p=j.p;
    j.want=home.y+j.h+.5*Math.sin(t*.17+i*2);
    if(!lit){
      p.set(x,j.want,z);
      j.v.set(0,0,0)
    }
    if(p.y>j.want+.4)j.rest=true;
    else if(p.y<j.want-.3)j.rest=false;
    j.shy=D.on&&!D.in&&p.distanceTo(c)<1.3;
    if(j.shy)j.rest=false;
    j.head=j.shy?Math.atan2(p.x-c.x,p.z-c.z):Math.atan2(x-p.x,z-p.z);
    was.copy(p);
    stroke(j,dt,t,.42);
    if(solidAt(p.x,p.y+.2,p.z)){
      // off the rock, and back to the middle of the hall
      p.copy(was).lerp(at.set(home.x,j.want,home.z),Math.min(1,dt*1.2));
      j.v.multiplyScalar(.5)
    }
    kin.setMatrixAt(i,m.compose(p,j.q,size.setScalar(j.s)));
    tw.setXYZ(i,j.ph,j.dx,j.dz)
  });
  lit=true;
  kin.instanceMatrix.needsUpdate=tw.needsUpdate=true
}
function step(dt,t){
  hall(dt,t);
  numb-=dt;
  const you=diver();
  let seen=0;
  for(const[i,j]of jelly.userData.L.entries()){
    if(i>=jelly.userData.most)break;
    swimOn(j,dt,t);
    at.copy(j.p);
    giveWay(j,at,dt);
    partWays(domes,at,j.s+.4);
    if(you)sting(j,at);
    ball.center.copy(at);
    ball.radius=j.s*4+3;
    if(!viewF.intersectsSphere(ball))continue; // out of view: left out of the picture
    jelly.setMatrixAt(seen,m.compose(at,j.q,size.setScalar(j.s)));
    // it lights up when it has stung
    j.lit=Math.max(0,(j.lit||0)-dt*1.1);
    jelly.setColorAt(seen,j.lit?glow.copy(j.c).multiplyScalar(1+1.6*j.lit):j.c);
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
return{step,shut,cave,kin,diver,get stung(){return stung},rested(){numb=0}}})();
