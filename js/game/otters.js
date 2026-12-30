/* ---------- Sea otters ----------
   A small raft of sea otters at the surface over the Tall Kelp, the only place they live. Two of them drift side by side and
   sometimes hold hands, a mother carries her pup on her belly, and the last one likes to dive: when you are under water near
   the raft it comes down, swims round you once and goes back up. They look at you when you come close, and never swim off.
   OTTERS.step(dt,t) every frame. The travel list on the map (dev mode) goes there, OTTERS.dive() sends one down to you now,
   OTTERS.hold(true) makes the pair hold hands. Models: js/otter.js. */
const OTTERS=(()=>{
const SITE={x:-206,z:-88},SEE=95,NEAR=15,SIZE=.46;
const{NECK,SHOULDER,HIP}=OTTERKIT;
const m=new T.Matrix4,M=new T.Matrix4,back=new T.Matrix4,q4=new T.Quaternion,q5=new T.Quaternion,e=new T.Euler(0,0,0,'YXZ'),size=new T.Vector3;
const v=new T.Vector3,w=new T.Vector3,X=new T.Vector3,Y=new T.Vector3,Z=new T.Vector3,ONE=new T.Vector3(1,1,1),RX=new T.Vector3(1,0,0),RY=new T.Vector3(0,1,0);
const wander=t=>Math.sin(t)*.6+Math.sin(t*1.7+2)*.4;
// the raft: where each one lies, measured from the middle. The first two are the pair, the third has the pup, the fourth dives
const L=(coarse?[[0,0],[0,0],[2.6,1.7]]:[[0,0],[0,0],[2.6,1.7],[-2.7,2.3]]).map(([x,z],i)=>({
  i,x,z,p:new T.Vector3(SITE.x,62,SITE.z),yaw:0,pitch:0,roll:0,flip:1,s:SIZE*[1,.93,1.02,.96][i],ph:i*2,beat:.1,look:0,side:0,tilt:1.5,
  paws:0,busy:4+i*5,wash:0,dive:0,v:0,goal:new T.Vector3,turn:0,nose:new T.Quaternion
}));
const pup={s:SIZE*.46};
const all=L.length+1; // and the pup
let gap=1.5,held=false,clock=8,next=14,on=false;

/* ---- the meshes: every part once in detail and once light ---- */
const PARTS=['body','head','arm','feet'],sets=[0,1].map(hi=>{
  if(hi&&coarse)return null;
  const k=OTTERKIT.build(!!hi),o={};
  for(const n of PARTS){
    const c=all*(n=='arm'?2:1),im=o[n]=new T.InstancedMesh(k[n].geo(),mDolphin,c);
    im.geometry.setAttribute('wv',new T.InstancedBufferAttribute(new Float32Array(c*3),3).setUsage(T.DynamicDrawUsage))
  }
  o.drape=new T.InstancedMesh(k.drape.geo(),mFarm,2);
  for(let i=0;i<2;i++)o.drape.setColorAt(i,new T.Color('#ffffff'));
  for(const n in o){
    o[n].frustumCulled=false;
    o[n].count=0;
    scene.add(o[n])
  }
  return o
});
// kelp that reaches the surface: leaves lying on the water and a long stem below, so the raft can be found from under water
const MATS=coarse?4:7,mats=(()=>{
  const k=new Kit,A=new T.Color('#59621f'),B=new T.Color('#8a7a30'),c=new T.Color,TAU=PI*2;
  const stem=t=>[.5*Math.sin(t*3.1)*t,-11*t,.4*Math.sin(t*2.3+1)*t],n=coarse?6:14;
  for(let i=0;i<n;i++)k.st(stem(i/n),stem((i+1)/n),.022,'#7a6c30',5);
  const leaf=(o,a,l,wd,up,i)=>CREATURES.sheet(k,2,coarse?4:8,(u,r)=>{
    const x=wd*Math.pow(Math.sin(Math.min(1,r*.98+.02)*PI),.7)*(u-.5)*2,b=a+.5*r*r*(hash(i,4)-.5);
    return[o[0]+Math.sin(b)*l*r+Math.cos(b)*x,o[1]+up(r)+.012*Math.sin(r*11+i)-.02*Math.abs(u-.5),o[2]+Math.cos(b)*l*r-Math.sin(b)*x]
  },(u,r)=>c.copy(A).lerp(B,.55*Math.abs(u-.5)+.4*r*hash(i,7)),26);
  for(let i=0;i<(coarse?9:20);i++){
    const a=i*2.4,r=.1+.5*hash(i,1);
    leaf([Math.sin(a)*r,.015+.012*(i%4),Math.cos(a)*r],a+.6*(hash(i,2)-.5),.55+.5*hash(i,3),.075,r=>.035*r,i);
    if(i%3==0)k.sp(.045,Math.sin(a)*r,.02,Math.cos(a)*r,'#8c7a34',0,1,1,1.3,8)
  }
  for(let i=0;i<(coarse?9:24);i++){
    const t=.03+.95*i/(coarse?9:24);
    leaf(stem(t),i*2.4,.8+.4*hash(i,5),.1,r=>.25*r-.5*r*r,i)
  }
  const im=new T.InstancedMesh(k.geo(),mFarm,MATS);
  for(let i=0;i<MATS;i++)im.setColorAt(i,new T.Color().setHSL(.19+.03*hash(i,3),.35,.8));
  im.frustumCulled=false;
  im.visible=false;
  scene.add(im);
  return im
})();

/* ---- what they do ---- */
// lying on the water: up and down with it, tipped the way it slopes
function afloat(q,dt,t){
  const c=Math.cos(q.yaw),s=Math.sin(q.yaw),l=.5,lv=(x,z)=>SURFACE.level(q.p.x+x,q.p.z+z,t);
  const y=lv(0,0)+.015+.012*Math.sin(t*1.3+q.i*2),k=Math.min(1,dt*6);
  q.p.y=mix(q.p.y,y,k);
  q.pitch=mix(q.pitch,-Math.atan2(lv(s*l,c*l)-lv(-s*l,-c*l),2*l)-.06,k);
  q.roll=mix(q.roll,Math.atan2(lv(c*l,-s*l)-lv(-c*l,s*l),2*l)*.7,k)
}
function rest(q,dt,t){
  const c=cam.position,ax=Math.sin(RAFT.yaw),az=Math.cos(RAFT.yaw);
  let x=RAFT.x+q.x*az+q.z*ax,z=RAFT.z-q.x*ax+q.z*az,yaw=RAFT.yaw+[0,0,.7,-.9][q.i]+.12*wander(t*.13+q.i*4);
  if(q.i<2){
    const s=q.i?-1:1;
    x+=s*az*gap/2;
    z-=s*ax*gap/2;
    yaw=RAFT.yaw+(held?s*.1:s*-.12+.1*wander(t*.17+q.i*3))
  }
  const k=Math.min(1,dt*.9);
  q.p.x=mix(q.p.x,x,k);
  q.p.z=mix(q.p.z,z,k);
  q.yaw+=angle(yaw-q.yaw)*Math.min(1,dt*.8);
  q.turn=mix(q.turn,0,k);
  q.flip=mix(q.flip,1,Math.min(1,dt*2.4));
  afloat(q,dt,t);
  // it watches you when you are near, and dozes or washes its face when you are not
  const d=q.p.distanceTo(c);
  q.look=mix(q.look,d<9?1:d<16?.4:0,Math.min(1,dt*1.5));
  if((q.busy-=dt)<0){
    q.wash=q.wash?0:1;
    q.busy=q.wash?4+R()*3:9+R()*12
  }
  q.paws=mix(q.paws,q.wash&&!(held&&q.i<2)&&q.i!=2?1:0,Math.min(1,dt*3));
  q.ph+=dt*(1+.4*q.i);
  q.beat=.05+.03*Math.sin(t*.7+q.i)
}
// down, once round the diver, and up again
function swim(q,dt,t){
  const c=cam.position,p=q.p;
  q.dive-=dt;
  const send=q.cue&&q.cue(q,dt),up=!send&&(q.dive<=0||!(D.on||ride)||D.dry||D.in);
  if(send);
  else if(up){
    q.goal.set(RAFT.x+q.x,64,RAFT.z+q.z);
    if(Math.hypot(p.x-q.goal.x,p.z-q.goal.z)>6)q.goal.y=Math.min(60,p.y+6)
  }else{
    const a=q.from+(17-q.dive)*.62*q.way,far=D.sub||ride?7:3.4;
    q.goal.set(c.x+Math.sin(a)*far,Math.min(60.5,c.y+.3+.9*wander(t*.6)),c.z+Math.cos(a)*far)
  }
  if(!send)push(q.goal,1);
  v.copy(q.goal).sub(p);
  const d=v.length()||.01,flat=Math.hypot(v.x,v.z),want=clamp(angle(Math.atan2(v.x,v.z)-q.yaw)*2,-2.6,2.6);
  q.turn=mix(q.turn,flat>.4?want:0,Math.min(1,dt*3));
  q.yaw=angle(q.yaw+q.turn*dt);
  q.pitch=mix(q.pitch,-clamp(Math.atan2(v.y,Math.max(1.5,flat*.7)),-1.1,1.1),Math.min(1,dt*2));
  q.v=mix(q.v,send||clamp(d*1.1,1.2,4.6),Math.min(1,dt*1.5));
  const f=Math.cos(q.pitch)*q.v*dt,x=p.x,y=p.y,z=p.z;
  p.set(x+Math.sin(q.yaw)*f,y-Math.sin(q.pitch)*q.v*dt,z+Math.cos(q.yaw)*f);
  p.y=Math.max(p.y,H(p.x,p.z)+.5);
  if(!send)hold1(p,.6);
  w.copy(p).sub(c);
  const near=w.length();
  if(near<1.7)p.addScaledVector(w,Math.min(1.7-near,dt*5)/near);
  if(solidAt(p.x,p.y,p.z)&&!solidAt(x,y,z))p.set(x,y+dt,z);
  q.flip=mix(q.flip,0,Math.min(1,dt*2.4));
  q.roll=mix(q.roll,clamp(-q.turn*.4,-.9,.9),Math.min(1,dt*3));
  q.ph+=dt*(3+q.v*1.7);
  q.beat=mix(q.beat,.42,Math.min(1,dt*2));
  q.look=mix(q.look,near<9?.8:0,Math.min(1,dt*2));
  q.paws=mix(q.paws,0,Math.min(1,dt*3));
  // a silver trail: the air it carries in its fur
  if(R()<dt*(q.v>2?9:3))bubble(p.x-Math.sin(q.yaw)*.4,p.y+.08,p.z-Math.cos(q.yaw)*.4,1,.05);
  if(up&&p.y>SURFACE.level(p.x,p.z,t)-.15)q.diving=false
}
const RAFT={x:SITE.x,z:SITE.z,yaw:.6};
function dive(q=L[L.length-1]){
  if(q.diving)return q;
  const c=cam.position;
  q.diving=true;
  q.dive=17;
  q.way=R()<.5?-1:1;
  q.from=Math.atan2(q.p.x-c.x,q.p.z-c.z);
  q.v=1.5;
  return q
}

/* ---- drawing ---- */
const n=[{},{}],qh=new T.Quaternion;
function part(set,name,ph,beat,turn){
  const im=sets[set][name],i=n[set][name]=(n[set][name]??-1)+1;
  im.setMatrixAt(i,m);
  im.geometry.attributes.wv?.setXYZ(i,ph,beat,turn)
}
// an arm from the shoulder on side s to a spot (in the otter's own measure)
function reach(set,s,to){
  v.set(s*SHOULDER[0],SHOULDER[1],SHOULDER[2]);
  Z.copy(to).sub(v);
  const l=Z.length();
  Z.divideScalar(l||1);
  Y.set(0,-1,.2).addScaledVector(Z,Z.y-.2*Z.z).normalize();
  X.crossVectors(Y,Z);
  back.makeBasis(X,Y,Z);
  q5.setFromRotationMatrix(back);
  m.compose(v,q5,size.set(1,1,clamp(l/.3,.72,1.5))).premultiply(M);
  part(set,'arm',0,0,0)
}
const to=new T.Vector3,inv=new T.Matrix4,hand=new T.Vector3,put=(x,y,z)=>to.set(x,y,z);
function draw(q,t){
  const d=q.p.distanceTo(cam.position),set=!coarse&&level<3&&d<NEAR*(level?.6:1)?1:0;
  e.set(q.pitch,q.yaw,q.roll+q.flip*PI);
  M.compose(q.p,q4.setFromEuler(e),size.setScalar(q.s));
  m.copy(M);
  part(set,'body',q.ph,q.beat,clamp(-q.turn*.3,-.8,.8));
  // the head: up off the water and toward you, or laid back
  inv.copy(M).invert();
  v.copy(cam.position).applyMatrix4(inv).sub(w.set(...NECK));
  const nod=Math.atan2(-v.y,v.z),side=Math.atan2(v.x,Math.hypot(v.y,v.z));
  const f=q.flip,rest0=1.12+.07*Math.sin(t*.5+q.i*2)+q.paws*.25,k=q.look;
  const tilt=mix(mix(-.1,clamp(nod,-.7,.7),k),mix(rest0,clamp(nod<-1?1.9:nod,.75,1.95),k),f),turn=clamp(side,-.75,.75)*k+(1-k)*.25*wander(t*.23+q.i*5);
  q.tilt+=(tilt-q.tilt)*.12;
  q.side+=(turn-q.side)*.12;
  qh.setFromAxisAngle(RX,q.tilt).multiply(q5.setFromAxisAngle(RY,q.side));
  m.compose(v.set(...NECK),qh,ONE).premultiply(M);
  part(set,'head',0,0,0);
  q.nose.copy(qh);
  // the feet: toes up out of the water, or paddling behind
  const kick=Math.sin(q.ph*(q.flip>.5?.7:1.6));
  qh.setFromAxisAngle(RX,mix(-.1+.4*kick,-.62+.16*kick,f));
  m.compose(v.set(...HIP),qh,ONE).premultiply(M);
  part(set,'feet',0,0,0);
  for(const s of[1,-1]){
    if(held&&q.i<2&&gap<.75&&s==(q.i?1:-1)*(f>.5?-1:1)*SIDE){
      // paw in paw, halfway between the two
      put(...hand.copy(L[0].p).lerp(L[1].p,.5).add(w.set(Math.sin(RAFT.yaw)*.2,.075,Math.cos(RAFT.yaw)*.2)).applyMatrix4(inv).toArray())
    }else if(q.paws>.02){
      // washing its face: small quick rounds over the cheeks
      const a=t*9+s,h=q.paws;
      w.set(s*(.13+.02*Math.cos(a)),-.03+.05*Math.sin(a),.37).applyQuaternion(q.nose);
      put(s*.075,-.33,.62).lerp(w.set(w.x+NECK[0],w.y+NECK[1],w.z+NECK[2]),h)
    }else if(q.i==2&&f>.5)put(s*.16,-.34,.34+.02*Math.sin(t*.9)); // round the pup
    else put(s*(.07+.01*Math.sin(t*.8+q.i)),mix(-.24,-.34,f),mix(.8,.6,f)+.015*Math.sin(t*1.1+q.i));
    reach(set,s,to)
  }
  if(q.i<2){
    m.copy(M);
    part(set,'drape')
  }
}
const SIDE=1;
function drawPup(t){
  const q=L[2],d=q.p.distanceTo(cam.position),set=!coarse&&level<3&&d<NEAR*(level?.6:1)?1:0;
  // asleep on her belly, face down in the warm fur, its head on her chest
  e.set(q.pitch,q.yaw,q.roll+q.flip*PI);
  M.compose(q.p,q4.setFromEuler(e),size.setScalar(q.s));
  qh.setFromEuler(e.set(.1,.18,PI));
  m.compose(v.set(.01,-.37-.008*Math.sin(t*1.4),.06),qh,size.setScalar(pup.s/SIZE));
  M.multiply(m);
  m.copy(M);
  part(set,'body',t*.8,.05,0);
  m.compose(v.set(...NECK),qh.setFromAxisAngle(RX,.12+.05*Math.sin(t*.6)).multiply(q5.setFromAxisAngle(RY,.35+.2*wander(t*.2))),size.setScalar(1.22)).premultiply(M);
  part(set,'head',0,0,0);
  m.compose(v.set(...HIP),qh.setFromAxisAngle(RX,.1),ONE).premultiply(M);
  part(set,'feet',0,0,0);
  for(const s of[1,-1])reach(set,s,put(s*.24,-.2,.82))
}
function show(yes){
  mats.visible=yes;
  if(!yes)for(const o of sets)if(o)for(const k in o)o[k].count=0
}
let guest=false;
function clean(){
  for(const o of n)for(const k in o)delete o[k]
}
// what was drawn, off to the graphics card
function sent(){
  for(let i=0;i<2;i++)if(sets[i])for(const k in sets[i]){
    const im=sets[i][k];
    im.count=(n[i][k]??-1)+1;
    if(!im.count)continue;
    im.instanceMatrix.needsUpdate=true;
    if(im.geometry.attributes.wv)im.geometry.attributes.wv.needsUpdate=true
  }
}
function step(dt,t){
  const c=cam.position,far=Math.hypot(c.x-SITE.x,c.z-SITE.z),was=on;
  on=far<SEE&&(D.on||!!ride);
  if(on!=was)show(on);
  if(!on){
    // one of them crosses a still picture (parade.js)
    const q=L.find(q=>q.cue);
    if(!q&&!guest)return;
    guest=!!q;
    clean();
    if(q){
      swim(q,dt,t);
      if(SWIMMERS.seen(q,1.5))draw(q,t)
    }
    return sent()
  }
  // the raft drifts round its spot and turns slowly
  RAFT.x=SITE.x+3*wander(t*.021);
  RAFT.z=SITE.z+3*wander(t*.017+3);
  RAFT.yaw=.6+.5*wander(t*.03);
  // the pair: apart, then together, paw in paw
  if((clock-=dt)<0){
    held=!held;
    clock=held?24+R()*14:12+R()*10
  }
  gap=mix(gap,held?.5:1.5,Math.min(1,dt*(held?.9:.4)));
  const diver=L[L.length-1],under=D.on&&!D.dry&&!D.in&&c.y<58;
  if(!coarse&&(next-=dt)<0){
    next=35+R()*25;
    if(under&&far<70)dive()
  }
  for(const q of L){
    if(!was){
      q.diving=false;
      q.p.set(RAFT.x,62,RAFT.z)
    }
    q.diving?swim(q,dt,t):rest(q,was?dt:9,t)
  }
  clean();
  const most=level>2?3:L.length;
  if(c.y>40||far<60)for(const q of L)if((q.i<most||q.diving)&&SWIMMERS.seen(q,1.5))draw(q,t);
  if(level<3&&!L[2].diving&&n[0].body+n[1].body!==undefined&&SWIMMERS.seen(L[2],1.5))drawPup(t);
  sent();
  mats.count=level>2?4:MATS;
  for(let i=0;i<mats.count;i++){
    const a=i*2.4+.5,r=1.9+1.1*(i%3),x=RAFT.x+Math.sin(a)*r,z=RAFT.z+Math.cos(a)*r,y=SURFACE.level(x,z,t);
    // flat on the slope of the water, so that no leaf is cut off by it
    w.set(SURFACE.level(x-.6,z,t)-SURFACE.level(x+.6,z,t),1.2,SURFACE.level(x,z-.6,t)-SURFACE.level(x,z+.6,t)).normalize();
    q4.setFromUnitVectors(RY,w).multiply(q5.setFromAxisAngle(RY,a*3));
    mats.setMatrixAt(i,m.compose(v.set(x,y+.02,z),q4,size.setScalar(.85+.3*hash(i,2))))
  }
  mats.instanceMatrix.needsUpdate=true
}
return{step,dive,L,sets,mats,RAFT,SITE,hold(yes=true){held=yes;clock=yes?40:20},get held(){return held&&gap<.75},get on(){return on}}})();
