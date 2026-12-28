/* ---------- Stingrays on the sand ----------
   Tyler: "We should add gray flatter ones too I saw them at the aquarium". Two of them (one on a phone and on Low) lie half
   buried on open sand near you, with only the eyes and the back showing. After a while one lifts off, glides low over the
   bottom with a wave running along its edge, and settles somewhere else. Come very close and it moves on sooner.
   STINGRAYS.step(dt,t) every frame. STINGRAYS.near() puts one in front of you, near(true) one that glides past. Model: js/stingray.js. */
const STINGRAYS=(()=>{
const SIZE=.78,HIGH=.85,WIDE=STINGRAY.WIDE,ALL=coarse?1:2;
const im=new T.InstancedMesh(STINGRAY.build(!coarse).geo(),mFish,ALL),beat=strokes(im,ALL);
im.frustumCulled=false;
im.visible=false;
scene.add(im);
const v=new T.Vector3,up=new T.Vector3,UP=new T.Vector3(0,1,0),m=new T.Matrix4,q4=new T.Quaternion,lie=new T.Quaternion,e=new T.Euler(0,0,0,'YXZ'),size=new T.Vector3;
// up: 0 lying in the sand, 1 gliding
const L=Array.from({length:ALL},(_,i)=>({i,p:new T.Vector3,goal:new T.Vector3,on:false,yaw:0,turn:0,v:0,up:0,go:false,rest:0,wait:4+i*9,tries:0,ph:i*3,s:SIZE*(i?.82:1),pitch:0,low:0,look:0}));
// where the sea floor is, and what stands on it
const floor=(x,z)=>Math.max(H(x,z),AROUND.top(x,z,.9));
function land(q){
  q.go=false;
  q.rest=18+R()*22
}
function arrive(q,dt){
  if((q.wait-=dt)>0)return;
  q.wait=2;
  if(!SHY.spot(9,30,false,q.goal)||L.some(o=>o!=q&&o.on&&o.p.distanceTo(q.goal)<8))return;
  q.p.copy(q.goal);
  q.p.y=sandAt(q.p.x,q.p.z);
  q.on=true;
  q.up=q.v=q.turn=q.pitch=0;
  q.yaw=R()*6;
  land(q)
}
// off to another patch of sand, away from whoever came too close
function leave(q,from){
  for(let n=0;n<8;n++){
    if(!SHY.spot(7,26,false,v))return false;
    const d=v.distanceTo(q.p);
    if(d<6||d>34||from&&(v.x-q.p.x)*(from.x-q.p.x)+(v.z-q.p.z)*(from.z-q.p.z)>0||L.some(o=>o!=q&&o.on&&o.p.distanceTo(v)<6))continue;
    q.goal.copy(v);
    q.go=true;
    return true
  }
  return false
}
function move(q,dt,t){
  const c=cam.position,p=q.p,d=p.distanceTo(c),diver=D.on&&!D.in&&!D.dry;
  if(d>58&&!SHY.seen(p,2)){
    q.on=false;
    q.wait=2+R()*5;
    return
  }
  const left=Math.hypot(q.goal.x-p.x,q.goal.z-p.z);
  if(!q.go){
    q.rest-=dt;
    const close=diver&&d<1.9;
    if((q.rest<0||close)&&!leave(q,close?c:null))q.rest=4
  }else if(left<.5||q.rest<-60)land(q);
  if(q.go)q.rest-=dt;
  const want=q.go?1:0;
  q.up=clamp(q.up+dt*(want?.9:-.55),0,1);
  // it slows down over its spot and sinks onto it
  const aim=Math.atan2(q.goal.x-p.x,q.goal.z-p.z),off=q.go&&left>.3?angle(aim-q.yaw):0,pace=q.go?clamp(left*.55,.25,1.7)*q.up:0;
  q.turn=mix(q.turn,clamp(off*1.5,-1,1)*q.up,Math.min(1,dt*2.5));
  q.yaw+=q.turn*dt;
  q.v=mix(q.v,pace,Math.min(1,dt*1.6));
  p.x+=Math.sin(q.yaw)*q.v*dt;
  p.z+=Math.cos(q.yaw)*q.v*dt;
  if(q.go){
    // big rocks and corals: over them or round them, and always round you
    if((q.look-=dt)<0){
      q.look=.15;
      const x=p.x+Math.sin(q.yaw)*1.1,z=p.z+Math.cos(q.yaw)*1.1;
      q.low=Math.max(floor(p.x,p.z),floor(x,z))
    }
    AROUND.slip(p,1,dt*2);
    if(diver&&d<1.8)p.addScaledVector(v.copy(p).sub(c).setY(0).normalize(),dt*1.4);
    hold1(p,.8)
  }
  const ease=q.up*q.up*(3-2*q.up),y=sandAt(p.x,p.z),high=Math.max(q.low||-99,H(p.x,p.z))+HIGH+.12*Math.sin(t*.6+q.i*2);
  const to=mix(y+.012,Math.min(high,SURFACE.SEA-3),ease),was=p.y;
  p.y=q.go||q.up>0?mix(p.y,to,Math.min(1,dt*(q.up<.3?6:2.2))):to;
  q.pitch=mix(q.pitch,clamp(-(p.y-was)/Math.max(dt,.001)*.35,-.35,.35)*ease,Math.min(1,dt*3));
  q.ph+=dt*(1.2+5.5*q.up+q.v*2)
}
function step(dt,t){
  let n=0;
  const most=level>2?1:ALL;
  if(D.on||ride)for(const q of L){
    if(q.i>=most&&!q.on)continue;
    if(!q.on){
      arrive(q,dt);
      continue
    }
    move(q,dt,t);
    if(!q.on||q.p.distanceTo(cam.position)>70||!SHY.seen(q.p,q.s*1.8))continue;
    // flat on the slope of the sand while it rests, level in the water
    const a=.5,x=q.p.x,z=q.p.z;
    up.set(sandAt(x-a,z)-sandAt(x+a,z),2*a,sandAt(x,z-a)-sandAt(x,z+a)).normalize().lerp(UP,q.up).normalize();
    lie.setFromUnitVectors(UP,up).multiply(q4.setFromEuler(e.set(q.pitch,q.yaw,-q.turn*.35)));
    // in the sand its back is low and its breath lifts it a little
    const h=mix(.62+.04*Math.sin(t*1.4+q.i*2),1,q.up);
    im.setMatrixAt(n,m.compose(q.p,lie,size.set(q.s*WIDE,q.s*h*mix(.8,1,q.up),q.s)));
    beat.setXYZ(n++,q.ph*2%(4*PI),.03+.05*q.up,clamp(-q.turn*.35,-.3,.3))
  }else for(const q of L)q.on=false;
  im.count=n;
  im.visible=n>0;
  if(n)im.instanceMatrix.needsUpdate=beat.needsUpdate=true
}
// for filming, the console and the tests
function near(glide=false,far=3.2){
  const q=L[0],c=cam.position;
  cam.getWorldDirection(v);
  const l=Math.hypot(v.x,v.z)||1,fx=v.x/l,fz=v.z/l,side=glide?-5:0;
  q.p.set(c.x+fx*far-fz*side,0,c.z+fz*far+fx*side);
  q.p.y=sandAt(q.p.x,q.p.z)+(glide?HIGH:0);
  q.on=true;
  q.up=glide?1:0;
  q.low=0;
  q.v=q.turn=q.pitch=0;
  q.yaw=glide?Math.atan2(-fz,fx):Math.atan2(-fx,-fz)+.6;
  if(glide){
    q.goal.set(c.x+fx*far-fz*9,0,c.z+fz*far+fx*9);
    q.go=true;
    q.rest=0
  }else{
    q.goal.copy(q.p);
    land(q)
  }
  return q
}
return{step,near,L,im}})();
