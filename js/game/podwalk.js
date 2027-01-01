/* ---------- On foot in the pod, and in and out through its hatch ---------- */
// Pod-side directions: x to your left, z toward the big window. The hatch is at the back, at z = -3.
const PORCH=[0,3.45,-4.7],HATCH=[0,3.36,-3],MAT=[0,POD.FLOOR+EYE,-1.62];
let podGo=null,podLook=null,podFeet=0;
function podOf(b,x,y,z,v=new T.Vector3){
  const c=Math.cos(b.r),s=Math.sin(b.r);
  return v.set(b.x+x*c+z*s,b.y+y,b.z-x*s+z*c)
}
function inPodOf(b,p){
  const c=Math.cos(b.r),s=Math.sin(b.r),x=p.x-b.x,z=p.z-b.z;
  return[x*c-z*s,p.y-b.y,x*s+z*c]
}

/* things to use: where they are, what they say, what they do */
const podUse=[
  {at:POD.spots.bed,get n(){return WARM.bed()},f:()=>sleepNow()},
  {at:POD.spots.bench,n:'Use the workbench',f:()=>NEEDS.bench()},
  {at:POD.spots.sink,n:'Drink',f:()=>NEEDS.podDrink()},
  {at:POD.spots.food,n:'Eat',f:()=>NEEDS.podEat()},
  {at:POD.spots.crate,n:'Open the supply crate',on:()=>!G.kit,f:()=>TOOLBAR.crate()},
  {at:POD.spots.hatch,n:'Open the hatch',f:()=>hatchOut()}
];
function podAct(){
  if(VISIT.on)return VISIT.act();
  if(D.camp)return CAMP.act();
  if(D.boat)return SHIP.act();
  if(podGo||!D.in||!podLook||hold||bp)return false;
  podLook.f();
  return true
}
// the thing nearest the middle of your view, if it is within reach
function podAim(b){
  let best=null,most=.86;
  for(const q of podUse){
    if(q.on&&!q.on())continue;
    podOf(b,...q.at,va).sub(D.p);
    const d=va.length(),k=va.dot(fw)/d;
    if(d<2.6&&k>most){most=k;best=q}
  }
  podLook=hold||bp?null:best;
  const n=podLook?podLook.n:'',a=$('act');
  if(!hold&&!bp)$('aimT').textContent=n&&!coarse?'E: '+n:n;
  if(n&&a.textContent!=n)a.textContent=n;
  a.hidden=!n
}

/* the hatch */
const atHatch=b=>{ // swimming, close to the hatch and looking its way
  podOf(b,...HATCH,va).sub(D.p);
  const d=va.length();
  return inPodOf(b,D.p)[2]<-2.6&&d<5.5&&va.dot(fw)/d>.72
};
function glide(b,out,pts,yaw,end){
  const turn=Math.atan2(Math.sin(yaw-D.yaw),Math.cos(yaw-D.yaw));
  podGo={t:0,out,p:pts.map(q=>q.isVector3?q:podOf(b,...q)),y0:D.yaw,turn,pit:D.pit,end};
  podLook=null;
  D.v.set(0,0,0);
  D.cruise=false;
  G.grab=false;
  G.tgt=null;
  beam.m.visible=beam.b.visible=false;
  $('act').hidden=true;
  $('aimT').textContent='';
  SOUND.door();
  POD.want=1
}
function hatchIn(){
  if(SHIP.b)return SHIP.climb();
  const b=podB();
  if(!b||podGo)return;
  leaveSub();
  if(!coarse)lock();
  glide(b,false,[D.p.clone(),PORCH,HATCH,MAT],b.r+PI,()=>podIn(true))
}
function hatchOut(){
  if(SHIP.b)return SHIP.off();
  const b=podB();
  if(!b||podGo)return;
  glide(b,true,[D.p.clone(),MAT,HATCH,PORCH,[0,3.4,-6]],b.r,()=>podOut(true))
}
function podGlide(dt){
  const g=podGo,n=g.p.length-1;
  g.t+=dt;
  // the hatch swings first, then you go through, then it shuts behind you
  const e=ss(.35,g.out?2:1.9,g.t),q=e*n,i=Math.min(n-1,q|0);
  D.p.lerpVectors(g.p[i],g.p[i+1],q-i);
  D.yaw=g.y0+g.turn*ss(0,.8,g.t);
  D.pit=mix(g.pit,-.05,ss(0,.7,g.t));
  const inn=g.out?e<.62:e>.7;
  if(inn!=D.in){D.in=inn;diveUI();if(!inn)bubble(D.p.x,D.p.y,D.p.z,14,.4)}
  podCam(0);
  if(e>=1){podGo=null;POD.want=0;g.end()}
}
function podCam(sway){
  cam.position.copy(D.p);
  cam.position.y+=sway;
  cam.rotation.set(D.pit,D.yaw,0,'YXZ');
  cam.updateMatrixWorld();
  fw.set(-Math.sin(D.yaw)*Math.cos(D.pit),Math.sin(D.pit),-Math.cos(D.yaw)*Math.cos(D.pit));
  V.now=22;
  V.x=V.gx=D.p.x;
  V.z=V.gz=D.p.z;
  V.yaw=V.gy=D.yaw;
  torch.intensity=0
}

/* inside or out in one go: starting a game, waking up, or at the end of the glide */
function podIn(walked){
  CAMP.quit();
  VISIT.quit();
  if(SHIP.b)return SHIP.board();
  const b=podB();
  if(!b)return;
  podGo=null;
  if(walked!==true)POD.want=0;
  leaveSub();
  if(ride)stopRide();
  D.dry=false;
  D.sit=D.climb=null;
  G.snack=0;
  G.grab=false;
  G.tgt=null;
  beam.m.visible=beam.b.visible=false;
  if(!D.on){D.on=true;U.uFade.value.set(.4,1.6);cam.near=.06;size()}
  D.in=true;
  D.menu=D.cruise=false;
  D.v.set(0,0,0);
  if(walked!==true){
    podOf(b,0,MAT[1],-.55,D.p);
    D.yaw=b.r+PI;
    D.pit=-.06
  }
  hold&&cancel();
  sel&&select(null);
  $('goal').hidden=false;
  diveUI();
  if(!G.told3){G.told3=1;say(coarse?'Walk with your left thumb. The hatch is behind you.':'WASD to walk, E to use things. The hatch is behind you.')}
}
function podOut(swum){
  if(VISIT.on)return VISIT.away();
  if(D.camp)return CAMP.away();
  if(SHIP.b)return SHIP.leave();
  const b=podB();
  snack();
  podGo=null;
  podLook=null;
  D.in=false;
  D.menu=false;
  if(swum!==true){
    podOf(b,0,3.4,-6,D.p);
    D.yaw=b.r;
    D.pit=0;
    POD.want=0
  }
  cancel();
  diveUI();
  $('act').hidden=true;
  $('goal').hidden=false;
  if(lastPtr!='touch')lock();
  if(!G.told){
    G.told=1;
    say(coarse?'Left thumb swims, right thumb looks. Hold Grab near ore.':'WASD to swim, Space and C for up and down. Hold the mouse button on ore and your multitool cuts it loose.')
  }
}
function inPod(dt){
  const b=podB(),p=D.p,kk=(...c)=>c.some(q=>keys[q])?1:0,
    f=clamp(kk('KeyW','ArrowUp')-kk('KeyS','ArrowDown')+D.jy,-1,1),r=clamp(kk('KeyD','ArrowRight')-kk('KeyA','ArrowLeft')+D.jx,-1,1),
    s=Math.sin(D.yaw),c=Math.cos(D.yaw),ok=()=>{const q=inPodOf(b,p);return POD.free(q[0],q[2])};
  wish.set(c*r-s*f,0,-s*r-c*f);
  if(wish.lengthSq()>1)wish.normalize();
  wish.multiplyScalar(kk('ShiftLeft','ShiftRight')?3.6:2.4);
  D.v.y=0;
  D.v.lerp(wish,footing(D.v,wish.x,wish.z,dt));
  // an old save, or a wall: back to the middle of the rug
  if(!ok())podOf(b,0,MAT[1],0,p);
  const n=Math.max(1,Math.ceil(D.v.length()*dt/.05));
  for(let i=0;i<n;i++)for(const a of['x','z']){
    const o=p[a];
    p[a]+=D.v[a]*dt/n;
    if(!ok()){p[a]=o;D.v[a]*=.2}
  }
  const up=hopStep(dt,true),sp=D.v.length();
  p.y=b.y+MAT[1]+up*.6;
  if(!up)podFeet+=sp*dt;
  podCam(Math.abs(Math.sin(podFeet*2.1))*.03*Math.min(1,sp/2)+Math.sin(U.uT.value*.8)*.006);
  $('sDep').textContent=toFeet(62-b.y,1);
  podAim(b);
  if(hold){const a=aimSpot();if(Math.round(a.x)!=hold.x||Math.round(a.z)!=hold.z||a.no!=hold.no)moveHold(a.x,a.z,a.no)}
}
// the hatch eases toward open or shut
function podStep(dt){
  const w=POD.want,o=POD.open;
  POD.open=w>o?Math.min(w,o+dt*2.2):Math.max(w,o-dt*1.7);
  if(o>0&&!POD.open)SOUND.place()
  POD.lid+=clamp((G.story&&G.kit?1:0)-POD.lid,-dt*2,dt*2);
  // while you are home your multitool hangs between the workbench and the hatch
  const b=podB();
  if(!b||SHIP.b)return;
  if(!b.tool){
    b.tool=NEEDS.model();
    b.tool.rotation.set(PI/2,2.79+PI,0,'YXZ');
    b.tool.position.set(Math.sin(2.79)*2.66,3.4,Math.cos(2.79)*2.66);
    b.g.add(b.tool)
  }
  b.tool.visible=!!D.in&&!!G.story
}
