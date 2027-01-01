/* ---------- Dolphins and sharks ----------
   A pod of dolphins, hammerheads and blacktip reef sharks. All of them are friendly.
   Each one swims the way it points: it has a goal, turns toward it at its own pace, and bends in the turn.
   SWIMMERS.step(dt,t) every frame. SWIMMERS.visit() sends a shark past the player now, SWIMMERS.roll() has a dolphin
   roll over in the middle of the picture. */
const SWIMMERS=(()=>{
const CLOSE=26; // metres: nearer than this a swimmer is drawn with all its detail
const o=new T.Matrix4,e=new T.Euler(0,0,0,'YXZ'),r=new T.Quaternion,size=new T.Vector3,to=new T.Vector3;
// one kind of animal: a detailed mesh for the near ones and a light one for the rest
function herd(build,mat,L){
  const make=hi=>{
    const im=new T.InstancedMesh(build(hi).geo(),mat,L.length);
    im.geometry.setAttribute('wv',new T.InstancedBufferAttribute(new Float32Array(L.length*3),3).setUsage(T.DynamicDrawUsage));
    im.frustumCulled=false;
    im.count=0;
    scene.add(im);
    return im
  };
  const far=make(false),near=coarse?far:make(true);
  for(const q of L)Object.assign(q,{p:new T.Vector3,goal:new T.Vector3,yaw:R()*6,pitch:0,turn:0,v:q.pace,ph:R()*6,roll:0,on:false,wait:0});
  return{L,far,near}
}
const pod=herd(CREATURES.dolphin,mDolphin,Array.from({length:coarse?3:5},(_,i)=>({i,s:i==4?.62:.92+.06*i,pace:4,beat:1.15,bend:.45,r:.5,l:1.5})));
const hammers=herd(hi=>CREATURES.shark('hammer',hi),mShark,Array.from({length:coarse?2:3},(_,i)=>({i,s:1.05-.12*i,pace:2,beat:1.35,bend:.6,r:.7,l:1.8,low:5,high:11})));
const tips=herd(hi=>CREATURES.shark('reef',hi),mShark,Array.from({length:coarse?2:4},(_,i)=>({i,s:.6-.05*i,pace:2.3,beat:2.1,bend:.6,r:.4,l:1,low:2.2,high:5})));
const sharks=[...hammers.L,...tips.L];
let near=false,next=20,peek=0,inside=false; // inside: the diver is under a roof, where these are too big to follow

// the lowest a swimmer should be here: over the ground, buildings and landmarks
function floor(x,z,gap,pad){
  let y=H(x,z)+gap;
  for(const L of[city.b,PLACES.sites])for(const b of L){
    const k=TYPES[b.t];
    if(Math.hypot(b.x-x,b.z-z)<k.r+pad)y=Math.max(y,AROUND.over(b,x,z)+gap*.5+1)
  }
  for(const L of[feetL,CAMP.columns()])for(const b of L)if(Math.hypot(b.x-x,b.z-z)<b.r+pad)y=Math.max(y,b.y+b.h+gap*.5+1);
  return Math.max(y,AROUND.top(x,z,1.5)+1.3)
}
// turn toward the goal and swim on. pace: metres a second, agile: how fast it can turn
function go(q,pace,agile,gap,dt){
  if(q.cue)pace=q.cue(q,dt); // on its way through a still picture (parade.js)
  else if(PARADE.on)pace=Math.min(pace,PARADE.CALM); // and nobody else rushes through it
  const p=q.p,x0=p.x,z0=p.z,dx=q.goal.x-p.x,dz=q.goal.z-p.z,flat=Math.hypot(dx,dz);
  const aim=Math.atan2(dx,dz),want=flat>.5?clamp(angle(aim+(q.dodge||0)-q.yaw)*1.4,-agile,agile):0;
  q.turn=mix(q.turn,want,Math.min(1,dt*2.5));
  q.yaw=angle(q.yaw+q.turn*dt);
  q.v=mix(q.v,pace,Math.min(1,dt*1.2));
  const fx=Math.sin(q.yaw),fz=Math.cos(q.yaw);
  // what lies below and ahead is looked up a few times a second, not every frame
  if(!((q.look=(q.look||0)-dt)>0)||q.base==null){
    q.look=.15+R()*.06;
    q.dodge=AROUND.course(p,aim,Math.min(flat+1,6+q.v*2.5),q.r*q.s+1,q.r*q.s+1,2,q.dodge);
    q.under=AROUND.top(p.x,p.z,.6)+q.r*q.s+.3;
    // crossing the picture, only the sea floor and the corals count, or a landmark near by would send it over its roof
    q.base=q.act||q.cue?Math.max(H(p.x,p.z)+gap,q.under+.6):Math.max(floor(p.x,p.z,gap,2),floor(p.x+fx*q.v*2,p.z+fz*q.v*2,gap,2))
  }
  const y=Math.min(57,Math.max(q.base,q.goal.y));
  q.pitch=mix(q.pitch,-clamp(Math.atan2(y-p.y,Math.max(5,flat*.6)),-.6,.75),Math.min(1,dt*1.6));
  const c=Math.cos(q.pitch)*q.v*dt;
  p.x+=fx*c;
  p.z+=fz*c;
  p.y-=Math.sin(q.pitch)*q.v*dt;
  makeRoom(q,dt);
  AROUND.slip(p,q.r*q.s+.8,dt*(1.5+q.v*.8),AROUND.old(p.x,p.z));
  hold1(p,q.r+.5);
  // never through the walls of the ruins: it stops short of them and rises until it is over
  if(AROUND.old(p.x,p.z)){
    const l=q.l*q.s,wall=(x,z)=>solidAt(x+fx*l,p.y,z+fz*l)||solidAt(x,p.y,z)||AROUND.top(x+fx*l,z+fz*l,.1)>p.y+.4;
    const here=wall(p.x,p.z);
    // already in the stone, and nobody looking: set it down above
    q.stuck=here?(q.stuck||0)+dt:0;
    if(q.stuck>1&&!seen(q,3))p.y=Math.min(57,AROUND.top(p.x,p.z,2)+3);
    else if(here&&!wall(x0,z0)){
      p.x=x0;
      p.z=z0;
      p.y+=dt*3;
      q.v*=Math.exp(-dt*3)
    }
  }
  if(p.y<q.under)p.y+=Math.min(q.under-p.y,dt*2.5); // up and over a coral
  p.y=Math.max(p.y,H(p.x,p.z)+q.r+.3);
  q.ph=(q.ph+dt*(2+q.v*q.beat+Math.abs(q.turn)*1.5))%(4*PI);
  big(p,q.r,q.l*q.s,q.yaw)
}
// slides away from other big animals and from the player, never with a jump
function makeRoom(q,dt){
  const p=q.p,c=cam.position,k=Math.min(1,dt*2.5),most=dt*3.5;
  for(const b of BIG){
    const dx=p.x-b.x,dy=p.y-b.y,dz=p.z-b.z,gap=b.r+q.r+1,reach=gap+b.l;
    if(Math.abs(dx)>reach||Math.abs(dz)>reach||Math.abs(dy)>gap)continue;
    const a=clamp(dx*b.s+dz*b.c,-b.l,b.l),ex=dx-b.s*a,ez=dz-b.c*a,d=Math.hypot(ex,dy,ez)||.01;
    if(d>gap)continue;
    const m=Math.min(most,(gap-d)*k);
    p.x+=ex/d*m;
    p.z+=ez/d*m;
    p.y+=(dy<0?-.8:.8)*m
  }
  if(!(D.on||ride))return;
  const gap=(D.sub||ride?5:2.2)+q.l*q.s*.6,dx=p.x-c.x,dy=p.y-c.y,dz=p.z-c.z,d=Math.hypot(dx,dy,dz)||.01;
  if(d<gap)p.addScaledVector(to.set(dx/d,dy/d,dz/d),Math.min(most,(gap-d)*dt*4))
}
// put one somewhere the player is not looking, far enough for the water to hide it
function bringIn(q,far){
  if(q.cue)return q.cue.place(q);
  const c=cam.position;
  cam.getWorldDirection(to);
  const a=Math.atan2(-to.x,-to.z)+(R()-.5)*1.6,x=c.x+Math.sin(a)*far,z=c.z+Math.cos(a)*far;
  q.p.set(x,Math.min(55,Math.max(floor(x,z,4,6),c.y+R()*4)),z);
  q.yaw=angle(a+PI+(R()-.5));
  q.pitch=q.turn=0;
  q.wait=q.look=0
}
const seen=(q,m)=>{
  ball.center.copy(q.p);
  ball.radius=m;
  return viewF.intersectsSphere(ball)
};
// a roll on cue: the nearest dolphin swims to one side of the picture, crosses it, and rolls right over in the middle
const face=new T.Vector3,across=new T.Vector3,onView=new T.Vector3,REACH=7.5;
function roll(){
  if(!(D.on||ride)||D.in||D.dry||inside)return null;
  const c=cam.position,L=pod.L.filter(q=>q.on&&!q.act&&!q.spin&&q.i<Math.ceil(pod.L.length*LIFE[level])).sort((a,b)=>a.p.distanceTo(c)-b.p.distanceTo(c)),q=L[0];
  if(!q)return null;
  if(q.p.distanceTo(c)>45)bringIn(q,24);
  cam.getWorldDirection(face);
  q.act={t:0,go:false,side:(q.p.x-c.x)*-face.z+(q.p.z-c.z)*face.x>0?1:-1};
  return q
}
function perform(q,dt){
  const c=cam.position,A=q.act;
  A.t+=dt;
  cam.getWorldDirection(face);
  across.set(-face.z,0,face.x).normalize();
  const side=to.copy(q.p).sub(c).dot(across)*A.side,deep=to.dot(face);
  if(!A.go&&(deep>5&&side<9||A.t>9))A.go=true;
  q.goal.copy(c).addScaledVector(face,REACH).addScaledVector(across,A.side*(A.go?-18:7));
  // it starts to roll just before the middle, and only where the camera really sees it
  onView.copy(q.p).project(cam);
  const crossing=(Math.sin(q.yaw)*across.x+Math.cos(q.yaw)*across.z)*A.side<-.55;
  if(A.go&&!A.done&&crossing&&deep>3&&deep<18&&onView.x*A.side<.45&&onView.x*A.side>-.4&&Math.abs(onView.y)<.7){
    q.spin=.001;
    A.done=true
  }
  if(A.done&&!q.spin||A.t>18)q.act=null;
  // missed the picture: once more from the other side
  else if(A.go&&!A.done&&side<-9){
    A.go=false;
    A.side*=-1;
    A.t=Math.min(A.t,8)
  }
}
function dolphins(dt,t){
  podC.t+=dt;
  const under=D.on||!!ride,c=cam.position,vis=D.on&&!D.dry&&!D.in&&!inside&&c.y<50&&(GATHER.on||podC.t%95>62);
  if(vis&&!near)SOUND.clicks();
  near=vis;
  const a=t*.075,wide=D.sub?5:0;
  for(const q of pod.L){
    if(q.star){ // it follows a path of its own while a shot is filmed (shots.js)
      q.star(q,dt);
      continue
    }
    const i=q.i,b=vis?t*(.5+i*.03)+i*1.35:a-i*.055;
    if(!q.on){
      q.on=true;
      q.p.set(Math.sin(b)*64,30,Math.cos(b)*64)
    }
    // in the city view and by the first base they circle it. Further out they come along with the player
    const ox=under?c.x:0,oz=under?c.z:0,far=q.p.distanceTo(c);
    if(under&&far>(vis?130:200)&&(far>200||!seen(q,3)))bringIn(q,95+i*4);
    const w=vis?7.5+wide+Math.sin(t*.3+i*2)*2:62+Math.sin(a*3)*9+i%2*3.4;
    q.goal.set(ox+Math.sin(b)*w,vis?c.y+1.2+Math.sin(t*.55+i*1.7)*2.6:27+Math.sin(a*7-i*.5)*7+i%3*1.4,oz+Math.cos(b)*w);
    if(q.act)perform(q,dt);
    push(q.goal,1.6);
    const L=q.goal.distanceTo(q.p);
    go(q,q.act?q.act.go?6:11:clamp(2.5+L*.7,2.8,vis?10:12),q.act?2.6:vis?1.9:1.2,1.6,dt);
    // now and then one rolls right over while it plays around you
    if(vis&&!q.spin&&!q.act&&far<16&&R()<dt*(GATHER.on?.12:.07))q.spin=.001;
    if(q.spin&&(q.spin+=dt/1.7)>=1)q.spin=0;
    q.roll=mix(q.roll,clamp(-q.turn*.42,-.7,.7),Math.min(1,dt*3))
  }
}
// a new place to swim to, all around the player but not too near
function wander(q){
  const c=cam.position;
  for(let n=0;n<6;n++){
    const a=R()*2*PI,d=18+R()*40,x=c.x+Math.sin(a)*d,z=c.z+Math.cos(a)*d,y=floor(x,z,q.low+R()*(q.high-q.low),4);
    q.goal.set(x,Math.min(y,55),z);
    if(y<55)break
  }
  push(q.goal,3);
  q.wait=14+R()*14
}
function visit(){
  // the nearest one that is not already here comes over for a look
  const c=cam.position,L=sharks.filter(q=>q.on&&q.p.distanceTo(c)>14).sort((a,b)=>a.p.distanceTo(c)-b.p.distanceTo(c)),q=L[0];
  if(q)q.pass={side:R()<.5?1:-1,t:0};
  return q
}
function shark(q,dt){
  const c=cam.position,p=q.p,d=p.distanceTo(c);
  // before a storm they go deeper, as soon as you are not looking (weather.js)
  if(WEATHER.omen>.3&&(!q.on||!seen(q,4)))return void(q.on=false);
  if(!q.on||d>150&&(d>190||!seen(q,4))){
    bringIn(q,q.on?90:45+R()*40);
    q.on=true;
    q.pass=null
  }
  let pace=q.pace*(.9+.2*Math.sin(q.i*2+U.uT.value*.2));
  if(q.pass){
    // glide past about five metres to one side, then carry on
    const dx=c.x-p.x,dz=c.z-p.z,L=Math.hypot(dx,dz)||1,off=(D.sub||ride?9:4.8)*q.pass.side;
    q.pass.t+=dt;
    if(L>9)q.goal.set(c.x+dz/L*off+dx/L*6,c.y+.6,c.z-dx/L*off+dz/L*6);
    pace*=1+.6*ss(12,30,L);
    if(L<=9&&dx*Math.sin(q.yaw)+dz*Math.cos(q.yaw)<-3||q.pass.t>45){
      q.pass=null;
      q.goal.set(p.x+Math.sin(q.yaw)*25,p.y+1,p.z+Math.cos(q.yaw)*25);
      q.wait=9
    }
  }else if((q.wait-=dt)<0||Math.hypot(q.goal.x-p.x,q.goal.z-p.z)<4)wander(q);
  go(q,pace,.65,q.pass?1.4:q.low*.6,dt);
  q.roll=mix(q.roll,clamp(-q.turn*.3,-.25,.25),Math.min(1,dt*2))
}
function draw(h,most){
  let a=0,b=0;
  for(const q of h.L){
    const d=q.p.distanceTo(cam.position);
    if(!q.on||q.i>=most||d>215||!seen(q,3))continue;
    const im=h.near!=h.far&&d<(level<2?CLOSE:15)&&level<3?h.near:h.far,n=im==h.far?a++:b++,k=q.spin||0;
    e.set(q.pitch,q.yaw,q.roll+k*k*(3-2*k)*2*PI);
    im.setMatrixAt(n,o.compose(q.p,r.setFromEuler(e),size.setScalar(q.s)));
    im.geometry.attributes.wv.setXYZ(n,q.ph,clamp(.55+q.v*.09+Math.abs(q.turn)*.2,.5,1.25),clamp(-q.turn*q.bend,-.6,.6))
  }
  h.far.count=a;
  if(h.near!=h.far)h.near.count=b;
  for(const im of[h.far,h.near]){
    im.visible=im.count>0;
    if(im.visible)im.instanceMatrix.needsUpdate=im.geometry.attributes.wv.needsUpdate=true
  }
}
function step(dt,t){
  if((peek-=dt)<0){
    peek=.5;
    inside=D.on&&!D.in&&AROUND.indoors(cam.position);
    if(inside)for(const q of sharks)q.pass=null
  }
  dolphins(dt,t);
  draw(pod,Math.ceil(pod.L.length*LIFE[level]));
  if(D.on||ride){
    if((next-=dt)<0){
      next=(GATHER.on?18:45)+R()*(GATHER.on?15:50);
      if(!D.in&&!D.dry&&!inside)visit()
    }
    const share=LIFE[level];
    for(const h of[hammers,tips]){
      const most=Math.ceil(h.L.length*share);
      for(const q of h.L)if(q.i<most)shark(q,dt);
      draw(h,most)
    }
  }else for(const h of[hammers,tips])draw(h,0)
}
// the dolphins that leap at the surface are single meshes, so theirs is the light shape without the swimming numbers
const leaper=new T.BufferGeometry;
leaper.setIndex(pod.far.geometry.index);
for(const k in pod.far.geometry.attributes)if(k!='wv')leaper.setAttribute(k,pod.far.geometry.attributes[k]);
// herd, go, bringIn and seen also carry the animals in sealife.js
return{step,visit,roll,herd,go,bringIn,seen,get inside(){return inside},pod,hammers,tips,sharks,leaper}})();
