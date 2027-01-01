/* ---------- Seagulls ----------
   Tyler: "Can we elevate the seagull graphics a bit when I surface?" A small flock turns over you at the surface: a few
   strong beats, then a long glide on bent wings, and now and then one skims the waves close by. Two sit on the water, bob
   on the swell and look at you, and one likes the top of the buoy. Come close and they fly up, and later one lands again.
   GULLS.step(dt,t) every frame, after the camera has moved. GULLS.near() puts one on the water in front of you. Model: js/gull.js. */
const GULLS=(()=>{
const{NECK,HELD,SHOULDER,WRIST}=GULLKIT,SIZE=.92,CLOSE=13,FLY=coarse?4:7,REST=coarse?2:3; // the last of REST is the one on the buoy
const ALL=FLY+REST,PARTS=['body','sit','head','legs','inL','inR','outL','outR'],DAY=.25;
const back=new T.Matrix4,v=new T.Vector3,w=new T.Vector3,m=new T.Matrix4,M=new T.Matrix4,q4=new T.Quaternion,qh=new T.Quaternion,e=new T.Euler(0,0,0,'YXZ'),e2=new T.Euler(0,0,0,'YXZ'),size=new T.Vector3,ONE=new T.Vector3(1,1,1),UP=new T.Vector3(0,1,0);
const sets=[0,1].map(hi=>{
  if(hi&&coarse)return null;
  const k=GULLKIT.build(!!hi),o={};
  for(const n of PARTS){
    const im=o[n]=new T.InstancedMesh(k[n].geo(),mDolphin,ALL);
    im.geometry.setAttribute('wv',new T.InstancedBufferAttribute(new Float32Array(ALL*3),3)); // 0: nothing on it swims
    im.frustumCulled=false;
    im.visible=false;
    LEAN.keep(im); // it would draw the far shape one frame late, and there is a light bird already
    scene.add(im)
  }
  return o
});
const n=[{},{}];
const bird=i=>({i,p:new T.Vector3,was:new T.Vector3,goal:new T.Vector3,s:SIZE*(.92+.16*hash(i,3)),yaw:0,pitch:0,roll:0,ph:i*2,beat:0,look:0,nod:0,tilt:0});
// over you: each on a ring of its own
const flock=Array.from({length:FLY},(_,i)=>({...bird(i),a:i*1.7,R:11+i*4.2,h:5+i*1.9,way:i%3?1:-1,dip:0,next:10+i*13}));
// at rest. mode: 'sit', 'off' it flies away, 'gone', 'land' it comes down
const resting=Array.from({length:REST},(_,i)=>({...bird(i+FLY),buoy:i==REST-1,mode:'gone',wait:0,v:0,left:0}));
const mid=new T.Vector3;
let on=false,perch=0;
const wave=(x,z,t)=>SURFACE.level(x,z,t);
const daylight=()=>U.uDay.value>DAY;
// how high the top of the buoy is over its middle, measured once
function buoyTop(){
  if(perch)return perch;
  const b=SURFACE.buoy;
  b.geometry||b.updateWorldMatrix(true,true);
  const g=b.geometry;
  if(g){
    g.computeBoundingBox();
    perch=g.boundingBox.max.y
  }else{
    const r=b.rotation.clone();
    b.rotation.set(0,0,0);
    b.updateWorldMatrix(true,true);
    perch=new T.Box3().setFromObject(b).max.y-b.position.y;
    b.rotation.copy(r)
  }
  return perch
}
/* ---- in the air ---- */
function wheel(q,dt,t,fresh){
  const c=cam.position;
  q.a+=dt*q.way*(4.6+.6*Math.sin(t*.3+q.i))/q.R;
  if((q.next-=dt)<0){
    q.next=30+R()*40;
    q.dip=9
  }
  q.dip-=dt;
  // a dip: down to the waves and up again
  const low=q.dip>0?Math.sin(clamp(1-q.dip/9,0,1)*PI)**2:0,x=mid.x+Math.sin(q.a)*q.R*(1-.35*low)+3*Math.sin(t*.11+q.i),z=mid.z+Math.cos(q.a)*q.R*(1-.35*low);
  const y=mix(62+q.h+1.4*Math.sin(t*.37+q.i*1.7),wave(x,z,t)+.75,low*(q.i%2?.55:1));
  q.was.copy(q.p);
  q.p.set(x,y,z);
  if(q.p.distanceTo(c)<2.2)q.p.y+=1.2;
  if(fresh){
    q.yaw=q.a+q.way*PI/2;
    q.beat=0;
    return
  }
  const k=Math.min(1,dt*4),dx=q.p.x-q.was.x,dz=q.p.z-q.was.z,yaw=Math.atan2(dx,dz),flat=Math.hypot(dx,dz)||.001;
  if(flat<3)q.yaw+=angle(yaw-q.yaw)*k;
  q.pitch=mix(q.pitch,-clamp((q.p.y-q.was.y)/flat,-.5,.5)*.8,k);
  q.roll=mix(q.roll,-q.way*(.2+1.6/q.R)-.1*Math.sin(t*.7+q.i),k);
  // a few beats and a long glide; more beats when it climbs
  const work=ss(.25,.6,Math.sin(t*.5+q.i*2.1))+(q.pitch<-.06?.8:0);
  q.beat=mix(q.beat,clamp(work,0,1),Math.min(1,dt*2.5));
  q.ph+=dt*(7.5+2*q.beat);
  q.look=.25*Math.sin(t*.6+q.i*2);
  q.nod=.12
}
/* ---- on the water and on the buoy ---- */
function place(q){
  const c=cam.position;
  for(let j=0;j<8;j++){
    const a=R()*2*PI,d=7+R()*8;
    q.goal.set(c.x+Math.sin(a)*d,62,c.z+Math.cos(a)*d);
    if(H(q.goal.x,q.goal.z)<56&&!resting.some(o=>o!=q&&!o.buoy&&o.goal.distanceTo(q.goal)<2)&&!solidAt(q.goal.x,62.3,q.goal.z)&&(!SHIP.b||SHIP.b.g.position.distanceTo(q.goal)>13)&&(!VISIT.b||VISIT.b.g.position.distanceTo(q.goal)>16))return true
  }
  return false
}
const seat=(q,t)=>{
  if(q.buoy){
    const b=SURFACE.buoy;
    v.set(0,buoyTop()+.232*q.s,0).applyQuaternion(b.quaternion).add(b.position)
  }else v.set(q.goal.x,wave(q.goal.x,q.goal.z,t)+.045*q.s,q.goal.z);
  return v
};
function rest(q,dt,t,fresh){
  const c=cam.position,k=Math.min(1,dt*6);
  if(q.buoy&&!SURFACE.buoy.visible){
    q.mode='gone';
    q.wait=5
  }
  if(q.mode=='gone'){
    if((q.wait-=dt)>0&&!fresh)return false;
    if(q.buoy?SURFACE.buoy.position.distanceTo(c)<8||!SURFACE.buoy.visible:!place(q)){
      q.wait=6;
      return false
    }
    if(fresh){
      q.mode='sit';
      q.p.copy(seat(q,t));
      q.yaw=R()*6;
      q.pitch=q.roll=0
    }else{
      // from up in the sky, down against the way it looks from here
      q.mode='land';
      const a=R()*2*PI,s=seat(q,t);
      q.p.set(s.x+Math.sin(a)*42,s.y+16,s.z+Math.cos(a)*42);
      q.yaw=a+PI;
      q.v=8
    }
  }
  const d=q.p.distanceTo(c);
  if(q.mode=='sit'){
    const s=seat(q,t);
    q.p.x=s.x;
    q.p.z=s.z;
    q.p.y=q.buoy?s.y:mix(q.p.y,s.y,Math.min(1,dt*20));
    if(q.buoy){
      e2.setFromQuaternion(SURFACE.buoy.quaternion,'YXZ');
      q.pitch=q.roll=0
    }else{
      // it paddles about a little and tips with the swell
      q.yaw+=dt*.16*Math.sin(t*.21+q.i*3);
      q.goal.x+=Math.sin(q.yaw)*dt*.09;
      q.goal.z+=Math.cos(q.yaw)*dt*.09;
      const f=Math.sin(q.yaw)*.4,g=Math.cos(q.yaw)*.4,x=q.p.x,z=q.p.z;
      q.pitch=mix(q.pitch,-Math.atan2(wave(x+f,z+g,t)-wave(x-f,z-g,t),.8)*.8,k);
      q.roll=mix(q.roll,Math.atan2(wave(x+g,z-f,t)-wave(x-g,z+f,t),.8)*.7,k)
    }
    // it looks round in quick turns, and at you when you are near
    const to=d<8&&Math.sin(t*.35+q.i)>-.5?clamp(angle(Math.atan2(c.x-q.p.x,c.z-q.p.z)-q.yaw),-1.5,1.5):1.1*Math.sin(Math.floor(t*.55+q.i*.4)*2.4+q.i);
    q.look+=angle(to-q.look)*Math.min(1,dt*7);
    q.nod=mix(q.nod,.05+.1*Math.sin(Math.floor(t*.4+q.i)*5),Math.min(1,dt*5));
    q.tilt=mix(q.tilt,d<6?.22*Math.sin(Math.floor(t*.5)*3+q.i):0,Math.min(1,dt*6));
    if(d<(q.buoy?3.4:3)||d>70&&!q.buoy){
      q.mode=d>70?'gone':'off';
      q.left=9;
      q.v=2;
      q.wait=14+R()*16;
      q.yaw=Math.atan2(q.p.x-c.x,q.p.z-c.z);
      if(q.mode=='off'&&!q.buoy)SURFACE.splash(q.p.x,q.p.z,5,.8,t)
    }
    return q.mode!='gone'
  }
  q.look=mix(q.look,0,k);
  q.tilt=mix(q.tilt,0,k);
  q.nod=mix(q.nod,.1,k);
  if(q.mode=='off'){
    q.left-=dt;
    q.v=mix(q.v,9,Math.min(1,dt*1.2));
    q.yaw+=dt*.12*(q.i%2?1:-1);
    q.pitch=mix(q.pitch,-.42*ss(0,3,q.left),Math.min(1,dt*2.5));
    q.roll=mix(q.roll,.12,k);
    q.beat=mix(q.beat,ss(0,2.5,q.left),k);
    if(q.left<0&&(d>55||!SWIMMERS.seen(q,2))||d>140){
      q.mode='gone';
      return false
    }
  }else{
    const s=seat(q,t),far=Math.hypot(s.x-q.p.x,s.z-q.p.z),want=clamp(far*.5,.7,8);
    q.yaw+=angle(Math.atan2(s.x-q.p.x,s.z-q.p.z)-q.yaw)*Math.min(1,dt*(far<6?5:1.6));
    q.v=mix(q.v,want,Math.min(1,dt*2));
    // glides in, and backs its wings for the last metres
    q.pitch=mix(q.pitch,far<5?-.5:.12,Math.min(1,dt*3));
    q.roll=mix(q.roll,0,k);
    q.beat=mix(q.beat,far<8?1:0,Math.min(1,dt*3));
    q.p.y=mix(q.p.y,s.y+far*.34+(far>.5?.12:0),Math.min(1,dt*2.5));
    if(far<.35){
      q.mode='sit';
      q.pitch=q.roll=0;
      if(!q.buoy)SURFACE.splash(q.p.x,q.p.z,4,.6,t)
    }
  }
  q.p.x+=Math.sin(q.yaw)*q.v*dt;
  q.p.z+=Math.cos(q.yaw)*q.v*dt;
  if(q.mode=='off')q.p.y=Math.max(q.p.y+Math.sin(-q.pitch)*q.v*dt,wave(q.p.x,q.p.z,t)+.3);
  q.ph+=dt*(9+3*q.beat);
  return true
}
/* ---- drawing ---- */
function part(set,name){
  const i=n[set][name]++;
  sets[set][name].setMatrixAt(i,m)
}
function draw(q,still){
  const d=q.p.distanceTo(cam.position),set=!coarse&&level<3&&d<CLOSE*(level?.6:1)?1:0;
  const beat=still?0:q.beat,up=Math.sin(q.ph);
  e.set(q.pitch,q.yaw,q.roll);
  // the body rises as the wings go down
  M.compose(v.set(q.p.x,q.p.y-.05*beat*up,q.p.z),q4.setFromEuler(e),size.setScalar(q.s));
  m.copy(M);
  part(set,still?'sit':'body');
  m.compose(v.set(...(still?HELD:NECK)),qh.setFromEuler(e2.set(q.nod-(still?.05:0),q.look,q.tilt-(still?0:q.roll*.7))),ONE).premultiply(M);
  part(set,'head');
  if(still){
    if(q.buoy){
      m.copy(M);
      part(set,'legs')
    }
    return
  }
  // wings: a shallow M when it glides. The outer half follows the inner one and folds on the way up
  const a=.2+beat*(.12+.58*up),b=-.3+beat*(.12+.52*Math.sin(q.ph-1.05)),sweep=beat*.16*Math.max(0,Math.cos(q.ph));
  for(const s of[1,-1]){
    m.compose(v.set(s*SHOULDER[0],SHOULDER[1],SHOULDER[2]),qh.setFromEuler(e2.set(-.04+.1*beat*Math.cos(q.ph),s*sweep*.4,s*a)),ONE).premultiply(M);
    part(set,s>0?'inL':'inR');
    w.set(s*WRIST*.985,0,0).applyMatrix4(m);
    m.multiply(back.compose(v.set(s*WRIST*.985,0,0),qh.setFromEuler(e2.set(0,s*(.06+sweep),s*b)),ONE));
    part(set,s>0?'outL':'outR')
  }
}
// at the surface or just below it, by day
function step(dt,t){
  const c=cam.position,want=SURFACE.near&&(SURFACE.out||c.y>53)&&daylight(),fresh=want&&!on;
  if(!want&&!on)return;
  on=want;
  for(const set of[0,1])for(const name of PARTS)n[set][name]=0;
  if(want){
    if(fresh)mid.copy(c);
    mid.lerp(v.copy(c).add(w.set(-4,0,9)),fresh?1:Math.min(1,dt*.25));
    flock.forEach((q,i)=>{
      if(level==3&&i>3)return;
      wheel(q,dt,t,fresh);
      draw(q,false)
    });
    for(const q of resting)if(rest(q,dt,t,fresh))draw(q,q.mode=='sit')
  }
  sets.forEach((o,set)=>{
    if(o)for(const name of PARTS){
      const im=o[name];
      im.count=n[set][name];
      im.visible=im.count>0;
      if(im.count)im.instanceMatrix.needsUpdate=true
    }
  })
}
// one on the water straight ahead, for tests and pictures
function near(d=4){
  const q=resting[0],f=cam.rotation.y;
  on=true;
  q.mode='sit';
  q.goal.set(cam.position.x-Math.sin(f)*d,62,cam.position.z-Math.cos(f)*d);
  q.p.copy(q.goal);
  q.yaw=f+1.9;
  return q
}
return{step,near,flock,resting,sets}})();
