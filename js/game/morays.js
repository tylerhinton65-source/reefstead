/* ---------- The moray eel in the wrecks ----------
   A friendly one. It lives in a cannon beside the galleon, in an old clay jar in the Sunken Harbor, in a broken pipe by the
   aircraft carrier, in a barrel near the start, in a diving helmet on the Long Sands, in a lava rock on Ember Ridge and in the
   eye of a skull in the bone yard. It is one and the same animal: only the home close to you has it in it. Its head shows, its mouth
   slowly opens and closes to breathe, and when you come near it slides out and looks at you. Too close, and it backs in for
   a few seconds. MORAYS.step(dt,t) every frame. MORAYS.near(id) says where to float in front of a home; the travel list on the map
   (dev mode) goes there. Models: js/moray.js. */
const MORAYS=(()=>{
const SEE=42,NEAR=12,LONG=1.77,NOSE=.62,SIZE=1.12;
const[HY,HZ]=MORAYKIT.GAPE;
// each home: the ship or town, the opening as a matrix whose +z points out of the hole, and what lies there, if it is ours
const PIPE=(v=>Math.atan2(v.x,v.z))(CARRIER.toWorld(1,0,.6).sub(CARRIER.toWorld(0,0,0)));
const inSand=(x,z,yaw,up,tip)=>new T.Matrix4().compose(new T.Vector3(x,H(x,z)+up,z),new T.Quaternion().setFromEuler(new T.Euler(-tip,yaw,0,'YXZ')),new T.Vector3(1,1,1));
const HOMES=[
  {id:'cannon',at:()=>GALLEON.muzzle()},
  {id:'jar',spot:[HARBOR.toWorld(12,31),2.5],up:.34,tip:.13},
  {id:'pipe',spot:[(v=>[v.x,v.z])(CARRIER.toWorld(33,3,-4)),PIPE],up:.3,tip:.1},
  // Tyler, Dec 29 2026: "LOL bro theres an eel in the fucking cannon!!!", and more hiding places are welcome. Few and far apart
  {id:'barrel',spot:[[-20.5,60.8],2.82],up:.37,tip:.05},
  {id:'helmet',spot:[[-157.1,44.4],1.85],up:.33,tip:.1},
  {id:'den',spot:[[208.2,-132.7],-1],up:.42,tip:.05},
  {id:'skull',at:()=>BONES.eye}
];
const sets=[0,1].map(hi=>{
  if(hi&&coarse)return null;
  const k=MORAYKIT.build(!!hi),body=new T.InstancedMesh(k.body.geo(),mFish,1),jaw=new T.InstancedMesh(k.jaw.geo(),mFish,1),beat=strokes(body,1);
  jaw.geometry.setAttribute('fi',beat);
  for(const m of[body,jaw]){
    m.frustumCulled=false;
    m.visible=false;
    scene.add(m)
  }
  return{body,jaw,beat}
});
function place(h,s){
  h.m=s?inSand(...s[0],s[1],h.up,h.tip):h.at();
  h.p=new T.Vector3().setFromMatrixPosition(h.m);
  h.q=new T.Quaternion().setFromRotationMatrix(h.m);
  h.out=new T.Vector3(0,0,1).applyQuaternion(h.q)
}
for(const h of HOMES){
  const s=h.spot;
  place(h,s);
  if(!s)continue;
  const k=MORAYKIT.homes(!coarse)[h.id];
  h.mesh=new T.Mesh(k.geo(),mHull);
  h.mesh.position.copy(h.p);
  h.mesh.quaternion.copy(h.q);
  h.mesh.visible=false;
  LEAN.keep(h.mesh);
  scene.add(h.mesh)
}
const E={home:null,out:0,want:0,turn:0,nod:0,mouth:0,shy:0,peek:5,idle:0,p:new T.Vector3};
const v=new T.Vector3,u=new T.Vector3,m=new T.Matrix4,hinge=new T.Matrix4,back=new T.Matrix4().makeTranslation(0,-HY,-HZ),q=new T.Quaternion,e=new T.Euler(0,0,0,'YXZ'),size=new T.Vector3(SIZE,SIZE,SIZE),inv=new T.Quaternion;
function hide(){
  for(const s of sets)if(s)s.body.visible=s.jaw.visible=false
}
function step(dt,t){
  const c=cam.position;
  let h=null,near=SEE;
  for(const o of HOMES){
    const d=o.p.distanceTo(c);
    if(o.mesh)o.mesh.visible=d<(level?50:75);
    if(d<near){
      near=d;
      h=o
    }
  }
  if(h!=E.home){
    E.home=h;
    E.out=E.want=.3;
    E.shy=0
  }
  hide();
  if(!h||!(D.on||ride))return;
  const diver=D.on&&!D.in&&!D.dry;
  // how far out: the face as a rule, a good part of it when you are close, and back in when you are too close
  if(diver&&near<1.15+E.out*.75&&E.shy<=0&&E.out>.5)E.shy=3.5+R()*2.5;
  E.shy-=dt;
  if((E.idle-=dt)<0){
    E.idle=6+R()*9;
    E.peek=.34+R()*.3
  }
  E.want=E.shy>0?.04:diver&&near<7||(long-=dt)>0?1.02+.06*Math.sin(t*.4):E.peek;
  const rate=E.shy>0?4.5:.75;
  E.out=mix(E.out,E.want,Math.min(1,dt*rate));
  // toward you, as far as its neck allows
  v.copy(c).sub(h.p).applyQuaternion(inv.copy(h.q).invert());
  const free=clamp(E.out/.7,0,1),look=(near<11||long>0)&&v.z>0,side=look?Math.atan2(v.x,Math.max(.3,v.z-E.out*.5)):.5*Math.sin(t*.23)+.2*Math.sin(t*.61),rise=look?Math.atan2(v.y,Math.hypot(v.x,v.z)):.05*Math.sin(t*.4);
  E.turn=mix(E.turn,clamp(side,-.6,.6)*free+.05*Math.sin(t*.9)*free,Math.min(1,dt*1.6));
  E.nod=mix(E.nod,clamp(rise,-.12,.3)*free,Math.min(1,dt*1.6));
  const breath=.5+.5*Math.sin(t*1.7+.5*Math.sin(t*.3));
  E.mouth=mix(E.mouth,.05+.2*breath*breath+(E.shy>0?.12:0),Math.min(1,dt*5));
  // the spot of the body that lies in the opening, bent the way the fish effect bends it
  const l=Math.max(.05,E.out/SIZE/LONG),turn=E.turn*Math.min(1,l/.3),bend=Math.tan(turn)*LONG/Math.max(l,.16),ph=t*1.1%(4*PI),beat=.1*free;
  const x=beat*(.02+.32*l*l)*Math.sin(ph-l*3.9)-beat*.03*(1-l)*Math.sin(ph)+bend*l*l*.5;
  q.copy(h.q).multiply(inv.setFromEuler(e.set(-E.nod,turn,0)));
  E.p.set(-x,-.012,l*LONG-NOSE).multiplyScalar(SIZE).applyQuaternion(q).add(h.p);
  const s=sets[!coarse&&level<3&&near<NEAR*(level?.6:1)?1:0];
  if(!SWIMMERS.seen({p:h.p},2.5))return;
  s.body.setMatrixAt(0,m.compose(E.p,q,size));
  s.jaw.setMatrixAt(0,m.multiply(hinge.makeRotationX(E.mouth).setPosition(0,HY,HZ)).multiply(back));
  s.beat.setXYZ(0,ph,beat,bend);
  s.beat.needsUpdate=s.body.instanceMatrix.needsUpdate=s.jaw.instanceMatrix.needsUpdate=true;
  s.body.visible=s.jaw.visible=true
}
// where to float to look it in the eye, for the console, the film camera and the tests
function near(id,far=2.6){
  const c=cam.position,L=id?HOMES.filter(h=>h.id==id):[...HOMES].sort((a,b)=>a.p.distanceTo(c)-b.p.distanceTo(c)),h=L[0];
  u.copy(h.p).addScaledVector(h.out,far);
  u.y=Math.max(u.y+.35,H(u.x,u.z)+.7);
  return{x:u.x,y:u.y,z:u.z,yaw:Math.atan2(u.x-h.p.x,u.z-h.p.z),home:h}
}
// a jar of its own at the bottom of a still picture (parade.js), and null when that is over. peek(s): it comes out to look for s seconds
const guest={id:'guest',up:.34,tip:.13};
let long=0;
function visit(x,z,yaw){
  if(x==null)return void(guest.mesh&&(guest.mesh.visible=false,HOMES.includes(guest)&&HOMES.splice(HOMES.indexOf(guest),1)));
  if(!guest.mesh){
    guest.mesh=new T.Mesh(HOMES.find(h=>h.id=='jar').mesh.geometry,mHull);
    LEAN.keep(guest.mesh);
    scene.add(guest.mesh)
  }
  place(guest,[[x,z],yaw]);
  guest.mesh.position.copy(guest.p);
  guest.mesh.quaternion.copy(guest.q);
  if(!HOMES.includes(guest))HOMES.push(guest);
  return guest
}
const peek=s=>{long=s};
let turnTo=0;
const next=()=>HOMES[turnTo++%HOMES.length];
return{step,near,next,visit,peek,HOMES,E,sets}})();
