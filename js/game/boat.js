/* ---------- The boat: afloat over the home reef, on foot on deck and below, and in and out of the water ----------
   New games start here (`boat:1` in the save). Older saves keep the pod, so exactly one of SHIP.b and the pod exists.
   It does everything the pod does: air, food, water, sleep, the workbench and the supply crate. D.in is true the whole time you are
   aboard, as it is in the pod. You walk in the boat's own directions (`me`), so the swell carries you along with it. */
const SHIP=(()=>{
const AT={x:3,z:-2,r:2.6},UP=new T.Vector3(0,1,0),TILT=.5; // where it lies, and how much of the swell it takes
let ropes=[]; // for AROUND, so big animals keep clear
let b=null,g=null,an=[],line=null,tie=null,go=null,look=null,steps=0,yaw0=0;
const me={x:0,z:0,y:0,f:0},m4=new T.Matrix4,inv=new T.Matrix4,qa=new T.Quaternion,qb=new T.Quaternion,eu=new T.Euler(0,0,0,'YXZ'),v1=new T.Vector3,v2=new T.Vector3;
const sway={y:0,p:0,r:0,w:0};
const LINE=[-1.72,-.02,-6.9]; // the dive line hangs from the other corner of the swim step, out of the way when you jump in (Tyler, Dec 31 2026)
const BOW=[0,1.42,7.66]; // and the anchor rope from here

/* ---- building it: once, the first time a game needs it ---- */
function make(){
  const k=new Kit;
  BOAT.mk(k);
  g=build(bakeKit(k));
  for(const d of BOAT.dyn){
    const q=new Kit;
    d.mk(q);
    const m=build(bakeKit(q));
    m.position.set(...d.at);
    m.rotation.x=d.rx||0;
    g.add(m);
    an.push([m,d.an,d.flag])
  }
  g.rotation.order='YXZ';
  // the dive line: a rope with floats and small lamps, from a joint under the boat down to a weight on the reef
  const c=Math.cos(AT.r),s=Math.sin(AT.r),x=AT.x+LINE[0]*c+LINE[2]*s,z=AT.z-LINE[0]*s+LINE[2]*c,y=H(x,z),top=SURFACE.SEA-5,L=top-y-.5,at=u=>[Math.sin(u*9.7)*.35*Math.sin(u*PI),y+.5+L*u,Math.cos(u*8.1)*.35*Math.sin(u*PI)-.35*Math.sin(u*PI)];
  const q=new Kit;
  q.pipe(Array.from({length:20},(_,i)=>at(i/19)),.035,'#d8c79a');
  for(let i=1;i<=6;i++){
    const p=at(i/6.4);
    q.sp(.17,...p,i%2?'#f8653c':'#f4f1e8',0,1,.8,1,18);
    q.cy(.06,.06,.06,p[0],p[1]+.17,p[2],DRKC,0,10);
    q.sp(.075,p[0],p[1]+.27,p[2],'#ffcf86',1,1,1.2,1,10);
    q.lamps.push([p[0],p[1]+.27,p[2],'#ffcf86',2.2])
  }
  q.la([[0,0],[.42,0],[.46,.08],[.4,.3],[.16,.42],[.1,.5],[0,.5]],0,y-.03,0,'#8d979a',0,26,8);
  q.to(.09,.025,0,y+.52,0,DRKC,0,0,0,PI*2,18);
  line=build(bakeKit(q));
  line.position.set(x,0,z);
  const e=new Kit;
  e.cy(.035,.035,1,0,.5,0,'#d8c79a',0,8);
  // the anchor rope from the bow slants away into the blue
  const bow=[Math.sin(AT.r),Math.cos(AT.r)],n=new Kit,fx=AT.x+bow[0]*9.6,fz=AT.z+bow[1]*9.6,ex=fx+bow[0]*26,ez=fz+bow[1]*26,ey=H(ex,ez);
  const slant=Array.from({length:9},(_,i)=>{const t=i/8;return[mix(fx,ex,t*t*.35+t*.65),mix(SURFACE.SEA-2.5,ey+.2,t),mix(fz,ez,t*t*.35+t*.65)]});
  n.pipe(slant,.03,'#8a765c');
  ropes=[{L:[[x,y,z],[x,SURFACE.SEA,z]],r:.6},{L:slant.slice().reverse(),r:.1}];
  for(const d of[-5,0,5])ropes.push({L:[[AT.x+bow[0]*d,SURFACE.SEA-1.5,AT.z+bow[1]*d],[AT.x+bow[0]*d,SURFACE.SEA+2,AT.z+bow[1]*d]],r:3.2}); // the hull
  n.at(ex,ey,ez,AT.r,()=>{n.st([0,.15,-.3],[0,.3,1],.07,'#3c484c',10);for(const a of[-1,1])n.pipe([[0,.25,.95],[a*.35,.3,.8],[a*.55,.55,.45]],.07,'#3c484c');n.st([-.4,.2,-.25],[.4,.2,-.25],.045,'#3c484c',8)});
  tie=new T.Group;
  tie.add(build(bakeKit(n)));
  const rope=build(bakeKit(e));
  rope.position.set(x,top,z);
  tie.add(rope);
  tie.userData.rope=rope;
  // and the last bit up to the bow, which moves
  const w=new Kit;
  w.cy(.016,.016,1,0,.5,0,'#c4b189',0,8);
  const up=build(bakeKit(w));
  up.position.set(fx,SURFACE.SEA-2.5,fz);
  tie.add(up);
  tie.userData.up=up
}
function set(on){
  go=look=null;
  D.boat=false;
  D.deck=false;
  if(on&&!g)make();
  if(!!b!=!!on&&g){
    const f=on?'add':'remove';
    scene[f](g,line,tie);
    dirtyShadow=true
  }
  b=on?{t:'boat',x:AT.x,z:AT.z,r:AT.r,y:SURFACE.SEA,g}:null;
  SURFACE.uni.uShip.value=on?1:0;
  BOAT.lid=G.kit?0:1;
  if(on)float(9,U.uT.value)
}

/* ---- afloat ---- */
// a place on the boat, in the world, and back
const out=(x,y,z,v)=>v.set(x,y,z).applyMatrix4(m4);
const inn=(p,v)=>v.copy(p).applyMatrix4(inv);
function float(dt,t){
  const c=Math.cos(b.r),s=Math.sin(b.r),h=(x,z)=>SURFACE.level(b.x+x*c+z*s,b.z-x*s+z*c,t)-SURFACE.SEA;
  const f=h(0,5),a=h(0,-5),l=h(1.8,0),r=h(-1.8,0),k=Math.min(1,dt*(STORM.live?7:2.2)); // in the storm of the film it follows every wave
  sway.y=mix(sway.y,(f+a+l+r)/4*.85,k);
  sway.p=mix(sway.p,-(f-a)/10*TILT,k);
  sway.r=mix(sway.r,(l-r)/3.6*TILT*.7+Math.sin(t*.83)*.006,k);
  sway.w=Math.sin(t*.11)*.05+Math.sin(t*.047)*.04;
  b.y=SURFACE.SEA+sway.y;
  g.position.set(b.x,b.y,b.z);
  g.rotation.set(sway.p,b.r+sway.w,sway.r);
  g.updateMatrixWorld(true);
  m4.copy(g.matrixWorld);
  inv.copy(m4).invert();
  SURFACE.uni.uBoat.value.copy(inv);
  // the short ends of the dive line and the anchor rope keep up with the boat
  for(const[o,p]of[[tie.userData.rope,LINE],[tie.userData.up,BOW]]){
    out(...p,v1).sub(o.position);
    o.scale.y=v1.length();
    o.quaternion.setFromUnitVectors(UP,v1.normalize())
  }
}
let small=null,recheck=0,beat=0;
function step(dt,t){
  if(!b)return;
  // moving parts and swell only matter where you could see them
  const near=cam.position.distanceTo(g.position);
  g.visible=near<150;
  if(near>150)return;
  float(dt,t);
  BOAT.lid+=clamp((G.kit?1:0)-BOAT.lid,-dt*2,dt*2);
  // the flag moves every point of its cloth, so from under water or far off it goes at a quarter of the pace
  const often=near<14||cam.position.y>61||FILM.on||!(++beat%4);
  for(const[m,f,flag]of an)if(often||!flag)f(m,t);
  // going through all her small parts takes longer than everything above, so only when it changes, and now and then for new ones
  const fine=near<FINE;
  if(fine!=small||--recheck<0){
    small=fine;
    recheck=30;
    g.traverse(o=>{if(o.userData.fine)o.visible=fine})
  }
}
// daylight above the water: the light comes from where the sun stands in the sky, and near the boat the shadows are drawn small and sharp.
// The shadow box ends just below the waves, so none of the reef is drawn for it.
const SOFT=new T.Color('#f3f1ea'),GOLD=new T.Color('#ffb066'),MOON=new T.Color('#9fc0ff'),LOWS=[new T.Color(0x6b8f86),new T.Color('#c3c2b4')],ray=new T.Vector3;
let close=null,tick=0;
function shade(){
  // or near the other boat (js/game/society.js). w: which one the shadows are drawn for
  const o=SURFACE.out,d=U.uDay.value,q=SURFACE.uni.uDusk.value,at=VISIT.mine?VISIT.b:b,w=at&&o&&cam.position.distanceTo(at.g.position)<45?at:null,c=sun.shadow.camera,R=w&&w!=b?15:12;
  hemi.groundColor.copy(LOWS[0]);
  if(o){
    hemi.groundColor.lerp(LOWS[1],d);
    hemi.color.lerp(SOFT,.65*d);
    sun.color.lerp(GOLD,q);
    if(d<.3)sun.color.lerp(MOON,(1-q)*.6);
    sun.intensity+=1.5*q
  }
  if(w!=close){
    close=w;
    if(w){
      Object.assign(c,{left:-R,right:R,top:R,bottom:-R,near:5,far:62});
      sun.shadow.normalBias=.025;
      sun.shadow.radius=1; // no fading (shadeBox in main.js)
      c.updateProjectionMatrix();
      tick=0
    }else{
      Object.assign(c,{near:10,far:260});
      shR=0 // the usual shadows come back on the next frame
    }
  }
  if(!w||tick++%(level>2?5:2))return; // the boat rocks slowly, so Low can wait a little longer
  ray.copy(SURFACE.uni.uSD.value);
  if(d<.12&&q<.1)ray.set(.45,.75,.35);
  ray.y=Math.max(ray.y,.3);
  ray.normalize();
  sun.target.position.set(w.x,SURFACE.SEA+1,w.z);
  sun.position.copy(sun.target.position).addScaledVector(ray,46);
  sun.target.updateMatrixWorld();
  gl.shadowMap.needsUpdate=true
}

/* ---- things to use ---- */
const USE=[
  {at:'bed',get n(){return WARM.bed()},f:()=>sleepNow()},
  {at:'bench',n:'Use the workbench',f:()=>NEEDS.bench()},
  {at:'sink',n:'Drink',f:()=>NEEDS.podDrink()},
  {at:'food',n:'Eat',f:()=>NEEDS.podEat()},
  {at:'crate',n:'Open the supply crate',on:()=>!G.kit,f:()=>TOOLBAR.crate()},
  {at:'wheel',n:'Sound the horn',f:()=>{SOUND.play('horn')}},
  {at:'dive',n:'Dive in',f:()=>off()}
];
function aim(){
  let best=null,most=.84;
  for(const q of USE){
    if(q.on&&!q.on())continue;
    const p=BOAT.spots[q.at];
    if(Math.abs(p[1]-me.f-1)>1.7)continue; // not through the deck
    out(...p,v1).sub(D.p);
    const d=v1.length(),k=v1.dot(fw)/d;
    if(d<2.4&&k>most){most=k;best=q}
  }
  if(!best&&me.f<.35&&me.z<-6)best=USE[6];
  look=hold||bp?null:best;
  const n=look?look.n:'',a=$('act');
  if(!hold&&!bp)$('aimT').textContent=n&&!coarse?'E: '+n:n;
  if(n&&a.textContent!=n)a.textContent=n;
  a.hidden=!n
}
function act(){
  if(go||!D.boat||!look||hold||bp)return false;
  look.f();
  return true
}

/* ---- on foot ---- */
const below=()=>D.boat&&me.z>-2.4&&me.y<.3&&Math.abs(me.x)<1;
function view(dt){
  // you turn with the boat. Below, the room holds still and the sea tilts; on deck, the horizon holds still
  D.yaw+=sway.w-yaw0;
  yaw0=sway.w;
  view.k=mix(view.k??1,below()?1:.3,Math.min(1,dt*3));
  cam.position.copy(D.p);
  qa.setFromAxisAngle(UP,b.r+sway.w).invert().premultiply(g.quaternion); // the tilt alone
  qb.identity().slerp(qa,view.k);
  cam.quaternion.copy(qb).multiply(qa.setFromEuler(eu.set(D.pit,D.yaw,0,'YXZ')));
  cam.updateMatrixWorld();
  cam.getWorldDirection(fw);
  V.now=22;
  V.x=V.gx=D.p.x;
  V.z=V.gz=D.p.z;
  V.yaw=V.gy=D.yaw;
  torch.intensity=0
}
function walk(dt){
  const kk=(...c)=>c.some(q=>keys[q])?1:0,
    f=clamp(kk('KeyW','ArrowUp')-kk('KeyS','ArrowDown')+D.jy,-1,1),r=clamp(kk('KeyD','ArrowRight')-kk('KeyA','ArrowLeft')+D.jx,-1,1),
    a=D.yaw-b.r-sway.w,s=Math.sin(a),c=Math.cos(a);
  wish.set(c*r-s*f,0,-s*r-c*f);
  if(wish.lengthSq()>1)wish.normalize();
  wish.multiplyScalar(kk('ShiftLeft','ShiftRight')?3.8:2.5);
  D.v.y=0;
  D.v.lerp(wish,footing(D.v,wish.x,wish.z,dt));
  if(BOAT.floor(me.x,me.z,me.f)==null)wake();
  const n=Math.max(1,Math.ceil(D.v.length()*dt/.04));
  for(let i=0;i<n;i++)for(const q of['x','z']){
    const o=me[q];
    me[q]+=D.v[q]*dt/n;
    const y=BOAT.floor(me.x,me.z,me.f);
    if(y==null){me[q]=o;D.v[q]*=.2}else me.f=y
  }
  // walk off the end of the platform and you are in
  if(me.z<-6.98&&wish.z<-1.5&&me.f<.3&&off())return;
  const up=hopStep(dt,true),sp=D.v.length();
  me.y=mix(me.y,me.f,1-Math.exp(-dt*11));
  if(!up)steps+=sp*dt;
  out(me.x,me.y+EYE+up*.6+Math.abs(Math.sin(steps*2.1))*.03*Math.min(1,sp/2),me.z,D.p);
  view(dt);
  D.deck=!below();
  $('sDep').textContent='0 ft';
  aim();
  if(hold){const q=aimSpot();if(Math.round(q.x)!=hold.x||Math.round(q.z)!=hold.z||q.no!=hold.no)moveHold(q.x,q.z,q.no)}
}
function wake(){ // beside the bed, looking down the cabin to the light on the steps
  me.x=.06;
  me.z=1.9;
  me.f=me.y=BOAT.LOW;
  D.v.set(0,0,0)
}

/* ---- into the water and out of it ---- */
function still(){
  look=null;
  D.v.set(0,0,0);
  D.cruise=false;
  G.grab=false;
  G.tgt=null;
  beam.m.visible=beam.b.visible=false;
  $('act').hidden=true;
  $('aimT').textContent=''
}
const turnTo=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
// when you want to go in yourself: not before the crate is open and PAM has finished (GUIDE.stay)
let told=-9;
function off(){
  const w=GUIDE.stay;
  if(!w){dive();return true}
  if(U.uT.value-told>3||U.uT.value<told){told=U.uT.value;say(w)}
  return false
}
function dive(){
  if(!b||go||!D.boat)return;
  still();
  const x=clamp(me.x,-1.2,1.35),f=BOAT.SOLE+EYE;
  const p=[inn(D.p,new T.Vector3)];
  if(me.z>-6.2)p.push(new T.Vector3(.93,f,-6),new T.Vector3(.93,.13+EYE,-6.6),new T.Vector3(.93,2.35,-7.5),new T.Vector3(.93,.3,-8.8),new T.Vector3(.9,-2.2,-10));
  else p.push(new T.Vector3(x,2.35,-7.5),new T.Vector3(x,.3,-8.8),new T.Vector3(x,-2.2,-10));
  go={out:true,t:0,T:.35+.36*p.length,c:new T.CatmullRomCurve3(p,false,'centripetal'),y0:D.yaw,turn:turnTo(b.r+sway.w,D.yaw),p0:D.pit}
}
function climb(){
  if(!b||go||D.boat)return;
  leaveSub();
  if(!coarse)lock();
  still();
  inn(D.p,v1);
  const p=[v1.clone()];
  if(v1.z>-7.6||Math.abs(v1.x-.93)>2.5)p.push(new T.Vector3(mix(v1.x,.93,.6),Math.min(v1.y,-.3),Math.min(v1.z,-8.2)));
  p.push(new T.Vector3(.93,.0,-7.75),new T.Vector3(.93,1.15,-7.45),new T.Vector3(.93,.13+EYE,-6.6));
  go={out:false,t:0,T:1.9+Math.min(1.2,v1.distanceTo(p[p.length-3])*.18),c:new T.CatmullRomCurve3(p,false,'centripetal'),y0:D.yaw,turn:turnTo(b.r+sway.w+PI,D.yaw),p0:D.pit}
}
function glide(dt){
  const o=go;
  o.t+=dt;
  const u=Math.min(1,o.t/o.T),e=o.out?u*u*(1.6-.6*u):ss(0,1,u);
  o.c.getPoint(e,v2);
  D.p.copy(v2.applyMatrix4(m4));
  D.yaw=o.y0+o.turn*ss(0,.55,u);
  const dip=o.out?mix(-.15,-.95,ss(.5,.85,u)):mix(.25,-.08,ss(.5,1,u));
  D.pit=mix(o.p0,dip,ss(0,.35,u));
  yaw0=sway.w;
  view(dt);
  const on=o.out?false:u>.72;
  if(on!=D.boat){
    D.boat=D.in=D.deck=on;
    diveUI();
    if(on)SOUND.play('drain')
  }
  if(u<1)return;
  go=null;
  if(o.out){D.v.copy(fw).multiplyScalar(4.5);left()}
  else{me.x=.93;me.z=-6.6;me.f=me.y=.13;D.v.set(0,0,0);aboard()}
}
// swimming near the ladder at the back, and looking its way
function near(){
  if(!b||D.boat||go||D.p.y<54)return false;
  out(.93,-.1,-7.3,v1).sub(D.p);
  const d=v1.length();
  inn(D.p,v2);
  return d<5.5&&v2.z<-6.2&&(d<1.6||v1.dot(fw)/d>.6)
}

function aboard(){
  D.in=D.boat=true;
  D.deck=!below();
  D.menu=D.cruise=false;
  yaw0=sway.w;
  diveUI();
  $('goal').hidden=false
}
function left(){
  D.in=D.boat=D.deck=false;
  D.menu=false;
  cancel();
  diveUI();
  $('act').hidden=true;
  $('goal').hidden=false;
  if(lastPtr!='touch')lock();
  if(!G.told){
    G.told=1;
    say(coarse?'Left thumb swims, right thumb looks. Follow the line of lamps down to the reef.':'WASD to swim, Space and C for up and down. Follow the line of lamps down to the reef.')
  }
}
// aboard in one go: starting a game, or waking up
function board(){
  go=null;
  leaveSub();
  if(ride)stopRide();
  D.dry=false;
  D.sit=D.climb=null;
  still();
  if(!D.on){D.on=true;U.uFade.value.set(.4,1.6);cam.near=.06;size()}
  hold&&cancel();
  sel&&select(null);
  wake();
  view.k=1;
  D.yaw=b.r+sway.w+.03;
  D.pit=-.04;
  aboard();
  out(me.x,me.y+EYE,me.z,D.p);
  view(1);
  if(!G.told3){G.told3=1;say(coarse?'Walk with your left thumb. The steps up to the deck are ahead of you.':'WASD to walk, E to use things. The steps up to the deck are ahead of you.')}
}
// and into the sea in one go
function leave(){
  go=null;
  out(.93,-1.6,-10,D.p);
  D.yaw=b.r;
  D.pit=-.3;
  D.v.set(0,0,0);
  left()
}
const solid=(x,y,z)=>{
  if(!b||y<59||Math.abs(x-b.x)>9||Math.abs(z-b.z)>9)return false;
  inn(v2.set(x,y,z),v2);
  return BOAT.solid(v2.x,v2.y,v2.z)
};
return{get model(){if(!g)make();return g},at:out,set,step,shade,walk,glide,act,near,solid,climb,dive,off,board,leave,below,me,get b(){return b},get ropes(){return b?ropes:[]},get go(){return go},get look(){return look}}
})();
