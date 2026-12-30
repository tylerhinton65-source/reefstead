/* ---------- Groupers ----------
   Big, slow and grumpy (Tyler: "I feel like we need groupers now too"). They hang about beside corals and wrecks. Come
   near and one turns to stare at you. Come too near and it opens its great mouth, thumps, and shoves off with a few heavy strokes.
   The oldest and biggest lives in the great wrecks (WRECKS) and swims in and out through the hole in the galleon's side.
   GROUPERS.step(dt,t) every frame. GROUPERS.near() brings one in front of you, GROUPERS.old is the one in the wreck. */
const GROUPERS=(()=>{
const COUNT=coarse?1:2,ALL=COUNT+1, // beside corals, and the old one
  FAT=1.35,[HY,HZ]=CREATURES.GAPE; // the model is thin: made a third wider here
const model=CREATURES.grouper(!coarse),im=new T.InstancedMesh(model.body.geo(),mFish,ALL),jaw=new T.InstancedMesh(model.jaw.geo(),mFish,ALL);
const beat=strokes(im,ALL);
jaw.geometry.setAttribute('fi',beat); // the jaw moves along with the head
for(const m of[im,jaw]){
  m.frustumCulled=false;
  m.visible=false;
  scene.add(m)
}
// The great wrecks, each with a way round for the old one, in the ship's own space. Here: from the hold out through the
// hole, along the hull, and home. Another wreck with the same helpers (near, toWorld, solid) only needs a line
const WRECKS=[[GALLEON,[[2,7,1],[9,7,1],[17,7.4,2],[22,8,12],[24,8.6,24],[27,9,8],[24,8.4,-12],[17,7.4,0],[9,7,1]]],
  // from under the hole in the flight deck out through her side, and home by a roller door
  [CARRIER,[[0,15,20],[0,15,9],[6,13,7.5],[13,12.5,7.5],[22,13,8],[27,12.5,14],[26,12.5,23],[14,12.5,23.5],[9,12.8,23],[6,14,22.5]]]]
  .map(([ship,way])=>({ship,way:way.map(p=>ship.toWorld(...p))}));
const L=Array.from({length:ALL},(_,i)=>({
  p:new T.Vector3,home:new T.Vector3,goal:new T.Vector3,on:false,old:i==COUNT,s:i==COUNT?1.7:.95+i*.2,
  yaw:0,pitch:0,ph:i*2,pace:0,turn:0,mouth:0,wait:3+i*6,rest:0,at:0,cross:0,calm:0,bolt:0,tries:0,wreck:null
}));
const old=L[COUNT],v=new T.Vector3,q=new T.Quaternion,e=new T.Euler,size=new T.Vector3,m=new T.Matrix4,hinge=new T.Matrix4,back=new T.Matrix4().makeTranslation(0,-HY,-HZ);
const clear=(p,s)=>p.y-H(p.x,p.z)>s*.6&&!solidAt(p.x,p.y,p.z);
// where to drift next: a spot round its own coral
function wander(g){
  for(let n=0;n<6;n++){
    const a=R()*2*PI,r=1.5+R()*2.6;
    g.goal.set(g.home.x+Math.sin(a)*r,g.home.y+R()*.7,g.home.z+Math.cos(a)*r);
    g.goal.y=Math.max(g.goal.y,H(g.goal.x,g.goal.z)+g.s*.75);
    if(clear(g.goal,g.s))return
  }
  g.goal.copy(g.home)
}
function settle(g){
  g.p.copy(g.home);
  g.yaw=R()*6;
  g.on=true;
  g.rest=g.cross=g.bolt=g.mouth=g.pace=g.tries=0;
  wander(g)
}
function arrive(g,dt){
  if((g.wait-=dt)>0)return;
  g.wait=1.7;
  if(!SHY.spot(14,38,++g.tries<7,g.home)||L.some(o=>o!=g&&o.on&&o.p.distanceTo(g.home)<22))return;
  g.home.y=Math.max(H(g.home.x,g.home.z)+1.1,g.home.y-.4);
  settle(g)
}
function swim(g,dt,t){
  const p=g.p,c=cam.position,d=p.distanceTo(c),diver=D.on&&!D.in&&!D.dry;
  if(g.old){
    // in the ship for good. Nothing to work out while you are far from her
    const w=WRECKS.find(w=>w.ship.near(c.x,c.z,95));
    g.on=!!w;
    if(!w){
      g.wreck=null;
      return false
    }
    if(g.wreck!=w){
      g.wreck=w;
      g.at=0;
      p.copy(w.way[0])
    }
  }else if(g.on&&!g.cue&&d>55&&!SHY.seen(p,2)){
    g.on=false;
    g.wait=2+R()*6
  }
  const way=g.old&&g.wreck.way;
  if(!g.on){
    arrive(g,dt);
    return false
  }
  if(d>80)return false;
  g.calm-=dt;
  g.bolt-=dt;
  const send=g.cue?g.cue(g,dt):0,close=!send&&diver&&d<4.5+g.s*2; // send: its pace on the way through a still picture (parade.js)
  // too close for too long: gape, thump and go
  if(diver&&d<1.5+g.s&&g.calm<0&&(g.cross+=dt)>.9){
    g.cross=0;
    g.calm=14;
    g.bolt=2.6;
    const a=Math.atan2(p.x-c.x,p.z-c.z);
    SOUND.grunt(.9,clamp(-Math.sin(a-D.yaw-PI),-1,1)*.5);
    // the old one keeps to his way round, the others swing round to the far side of their coral
    if(g.old)g.at=(g.at+1)%way.length;
    else{
      const b=a+(angle(g.yaw-a)<0?-.9:.9);
      g.goal.set(p.x+Math.sin(b)*7,p.y+.6,p.z+Math.cos(b)*7);
      if(!clear(g.goal,g.s))wander(g)
    }
  }
  if(!close)g.cross=0;
  if(g.old)g.goal.copy(way[g.at]);
  v.copy(g.goal).sub(p);
  const left=Math.hypot(v.x,v.z),stare=close&&g.bolt<0;
  if(!send&&left<(g.old?1.3:.7)&&(g.rest-=dt)<0){
    g.rest=g.old?g.at?0:14:5+R()*9;
    if(g.old)g.at=(g.at+1)%way.length;
    else wander(g)
  }
  // it turns before it goes, and never hurries unless it is cross
  const want=stare?Math.atan2(c.x-p.x,c.z-p.z):left>.7?Math.atan2(v.x,v.z):g.yaw+Math.sin(t*.2+g.s*9)*.2,off=angle(want-g.yaw),quick=g.bolt>0;
  g.turn=mix(g.turn,clamp(off,-1,1),Math.min(1,dt*1.6));
  g.yaw+=g.turn*dt*(quick?3.2:.75);
  const speed=send?send:stare||left<.7?0:(quick?2.1:g.old?.75:.42)*Math.max(.12,Math.cos(clamp(off,-1.5,1.5)));
  g.pace=mix(g.pace,speed,Math.min(1,dt*(quick?2.5:.7)));
  const x=p.x,y=p.y,z=p.z;
  p.x+=Math.sin(g.yaw)*g.pace*dt;
  p.z+=Math.cos(g.yaw)*g.pace*dt;
  if(left<1.4)p.addScaledVector(v.set(g.goal.x-p.x,0,g.goal.z-p.z),dt*.15);
  // cross enough to give ground, but no more than that
  if(stare&&d<1.3+g.s*.7)p.addScaledVector(v.copy(p).sub(c).setY(0).normalize(),dt*.5);
  const climb=clamp((stare?clamp(c.y-.2,g.goal.y-.8,g.goal.y+1.2):g.goal.y)-p.y,-1,1)*.4+Math.sin(t*.7+g.s*7)*.03;
  p.y+=climb*dt;
  if(g.old?g.wreck.ship.solid(p.x,p.y,p.z):solidAt(p.x,p.y,p.z))p.set(x,y,z);
  p.y=Math.max(p.y,H(p.x,p.z)+g.s*.55);
  if(!g.old)hold1(p,g.s*.8);
  g.pitch=mix(g.pitch,clamp(-climb*.35,-.25,.25)-(stare?.05:0),Math.min(1,dt));
  g.ph+=dt*(1.1+g.pace*2.6+Math.abs(g.turn)*.8);
  // it breathes, and now and then it yawns
  const breath=.035+.035*Math.sin(t*1.5+g.s*11),yawn=ss(.965,1,Math.sin(t*.13+g.s*17))*.4,shout=g.bolt>0?ss(1.4,2.2,g.bolt)*ss(2.6,2.45,g.bolt)*.62:0;
  g.mouth=mix(g.mouth,Math.max(breath,yawn,shout,stare?g.cross*.2:0),Math.min(1,dt*(quick?14:3)));
  big(p,g.s*.8,g.s,g.yaw);
  return SHY.seen(p,g.s*1.3)
}
function step(dt,t){
  let n=0;
  if(D.on||ride)for(const g of L){
    if(!swim(g,dt,t))continue;
    q.setFromEuler(e.set(g.pitch,g.yaw,-g.turn*.06,'YXZ'));
    im.setMatrixAt(n,m.compose(g.p,q,size.set(g.s*FAT,g.s,g.s)));
    jaw.setMatrixAt(n,m.multiply(hinge.makeRotationX(g.mouth).setPosition(0,HY,HZ)).multiply(back));
    beat.setXYZ(n++,g.ph%(4*PI),.28+Math.min(.7,g.pace*.45),clamp(-g.turn*.3,-.35,.35))
  }
  for(const k of[im,jaw]){
    k.count=n;
    k.visible=n>0;
    if(n)k.instanceMatrix.needsUpdate=true
  }
  if(n)beat.needsUpdate=true
}
// for the console and the tests
function near(far=4){
  const g=L[0],c=cam.position;
  cam.getWorldDirection(v);
  const l=Math.hypot(v.x,v.z)||1;
  g.home.set(c.x+v.x/l*far,0,c.z+v.z/l*far);
  g.home.y=Math.max(c.y-.3,H(g.home.x,g.home.z)+1.1);
  settle(g);
  g.calm=0;
  return g
}
return{step,near,L,old,im,jaw,WRECKS}})();
