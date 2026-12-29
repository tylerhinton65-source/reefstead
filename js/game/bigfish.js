/* ---------- A sailfish that flashes by, and a giant ocean sunfish ----------
   Two rare visitors that take turns with the killer whales (orcas.js): one of the three every few minutes (TURNS), and never
   together with the tuna, the mahi mahi or the humpback.
   The sailfish shoots in with its sail folded, puts on the brakes beside you, raises the sail for a lap, and is gone. The
   sunfish, bigger than you are, drifts past, looks you over and rows on. Neither minds you, and neither ever swims at you.
   BIGFISH.step(dt,t) every frame. BIGFISH.run('sail') or run('sun') calls one now, away(s) keeps both away. Models: js/bigfish.js. */
const BIGFISH=(()=>{
const{SAIL,TOP,UNDER,FAT}=BIGFISHKIT;
const v=new T.Vector3,m=new T.Matrix4,M=new T.Matrix4,part=new T.Matrix4,q4=new T.Quaternion,e=new T.Euler(0,0,0,'YXZ'),size=new T.Vector3;
const instanced=(k,beat)=>{
  const im=new T.InstancedMesh(k.geo(),mFish,1);
  if(beat)im.geometry.setAttribute('fi',beat);
  else im.userData.beat=strokes(im,1);
  im.frustumCulled=false;
  im.visible=false;
  scene.add(im);
  return im
};
// r and l: how thick and long it is for whatever keeps it out of walls. pace: [slow, fast], wide: how far off it circles
const fish=(id,kit,o)=>{
  const names=Object.keys(kit),ims={};
  for(const n of names)ims[n]=instanced(kit[n],ims.body?.userData.beat);
  return Object.assign({id,ims,p:new T.Vector3,goal:new T.Vector3,yaw:0,pitch:0,turn:0,v:0,ph:0,beat:1,oar:0,look:0,on:false,mode:'in',left:0,a:0,way:1,up:0,far0:0},o)
};
const L=[
  fish('sail',BIGFISHKIT.sailfish(!coarse),{s:1.55,r:.3,l:.9,pace:[2.4,13],wide:6,from:55,stay:13,agile:1.7}),
  fish('sun',BIGFISHKIT.sunfish(!coarse),{s:1.75,r:.75,l:.8,pace:[.75,1.5],wide:6.5,from:24,stay:55,agile:.45})
];
let next=100,turn=0,quiet=0;
const TURNS=[()=>ORCAS.run(80),()=>start(L[0]),()=>start(L[1])];
const outside=()=>D.on&&!D.dry&&!D.in&&!SWIMMERS.inside;
const busy=()=>SEALIFE.tunas.here||SEALIFE.mahis.here||WHALE.im.visible||ORCAS.on;
function start(q){
  const c=cam.position;
  SWIMMERS.bringIn(q,q.from);
  q.on=true;
  q.mode='in';
  q.left=q.id=='sail'?12:45;
  q.v=q.pace[1];
  q.up=0;
  q.way=R()<.5?-1:1;
  q.a=Math.atan2(q.p.x-c.x,q.p.z-c.z);
  return q
}
function swim(q,dt,t){
  const p=q.p,c=cam.position,d=p.distanceTo(c),sail=q.id=='sail',wide=q.wide+(D.sub||ride?6:0);
  q.left-=dt;
  if(q.mode=='in'){
    // to a spot beside you, not to you
    const a=Math.atan2(p.x-c.x,p.z-c.z)+q.way*.75;
    q.goal.set(c.x+Math.sin(a)*wide,c.y+(sail?.5:.9),c.z+Math.cos(a)*wide);
    if(d<wide+(sail?7:3)||q.left<0){
      q.mode='show';
      q.left=q.stay;
      q.a=Math.atan2(p.x-c.x,p.z-c.z)
    }
  }else if(q.mode=='show'){
    // round you, always a little ahead of itself on the circle
    q.a=Math.atan2(p.x-c.x,p.z-c.z)+q.way*.8;
    q.goal.set(c.x+Math.sin(q.a)*wide,c.y+(sail?.4:.6)+.7*Math.sin(t*.25),c.z+Math.cos(q.a)*wide);
    if(q.left<0)q.mode='off'
  }else{
    v.copy(p).sub(c).setY(0).normalize();
    q.goal.copy(p).addScaledVector(v,40);
    if(d>95||!sail&&d>30&&!SWIMMERS.seen(q,3)||d>60&&!sail)q.on=false
  }
  if(!outside())q.mode='off';
  if(!q.on)return;
  push(q.goal,2);
  const fast=q.mode!='show';
  SWIMMERS.go(q,q.mode=='in'&&sail?clamp((d-wide)*.9,q.pace[0]*1.3,q.pace[1]):fast?q.pace[1]:q.pace[0],q.agile*(fast&&sail?.8:1),1.8,dt);
  // the sail goes up when it slows down
  q.up=mix(q.up,sail&&q.mode=='show'&&q.v<6?1:0,Math.min(1,dt*(q.mode=='show'?2.2:7)));
  q.oar+=dt*(sail?2.5+q.v*1.5:1.5+q.v*.6);
  // never closer than an arm's length
  v.copy(p).sub(c);
  const room=q.s+1.1,l=v.length();
  if(l<room)p.addScaledVector(v,Math.min(room-l,dt*3)/(l||1))
}
function draw(q,t){
  const sail=q.id=='sail',s=q.s,o=q.ims;
  const on=q.p.distanceTo(cam.position)<120&&SWIMMERS.seen(q,s*1.6);
  for(const n in o)o[n].visible=on;
  if(!on)return;
  e.set(q.pitch*.8,q.yaw,-q.turn*(sail?.35:.3)+(sail?0:.09*Math.sin(t*.7)));
  M.compose(q.p,q4.setFromEuler(e),size.setScalar(s));
  o.body.userData.beat.setXYZ(0,q.oar%(4*PI),sail?.16+Math.min(.3,q.v*.03):.05,clamp(-q.turn*.3,-.35,.35)*(sail?1:.35));
  o.body.userData.beat.needsUpdate=true;
  if(sail){
    o.body.setMatrixAt(0,M);
    m.compose(v.set(0,SAIL,0),q4.identity(),size.set(1,.16+.84*q.up,1)).premultiply(M);
    o.sail.setMatrixAt(0,m)
  }else{
    m.copy(M).multiply(part.makeScale(FAT,1,1));
    o.body.setMatrixAt(0,m);
    // both tall fins row to the same side together, and turn their edge into it
    const a=.42*Math.sin(q.oar),b=.3*Math.cos(q.oar);
    for(const[n,at,w]of[['top',TOP,1],['under',UNDER,-1]]){
      e.set(0,b,-a*w);
      m.compose(v.set(...at),q4.setFromEuler(e),size.setScalar(1)).premultiply(M);
      o[n].setMatrixAt(0,m)
    }
  }
  for(const n in o)o[n].instanceMatrix.needsUpdate=true
}
function hide(q){
  for(const n in q.ims)q.ims[n].visible=false
}
function step(dt,t){
  quiet-=dt;
  if(outside()&&quiet<0&&!L.some(q=>q.on)&&(next-=dt)<0&&!busy()){
    next=110+R()*80;
    TURNS[turn++%TURNS.length]()
  }
  for(const q of L){
    if(q.on&&(D.on||ride))swim(q,dt,t);
    else q.on=false;
    q.on?draw(q,t):hide(q)
  }
}
// for filming, the console and the tests
function run(id='sail',from){
  const q=L.find(q=>q.id==id),was=q.from;
  for(const o of L)if(o!=q)o.on=false;
  q.from=from||was;
  start(q);
  q.from=was;
  return q
}
function away(s){
  quiet=s;
  for(const q of L)q.on=false
}
return{step,run,away,any:()=>L.some(q=>q.on),L}})();
