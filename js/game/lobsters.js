/* ---------- Lobsters ----------
   Each has a patch of open sand by a coral or a stone and takes short walks there. Come near and it turns to you with its
   claws up. Come too near and it curls its tail and shoots away backward in three snaps, as real ones do.
   Most are red. One in four that turn up is blue. They wear the crab effect (graphics.js), so nothing new has to be prepared.
   Two at most, and a new one takes a while to come (Tyler, Dec 27 2026: about as big as the crabs, and not so many).
   LOBSTERS.step(dt,t) every frame. LOBSTERS.near(blue) puts one in front of you. */
const LOBSTERS=(()=>{
const COUNT=coarse?1:2,WIDE=1.3,NEAR=30; // metres: further off they are too small to see
const coats=[false,true].map(blue=>{
  const g=CREATURES.lobster(!coarse,blue),im=new T.InstancedMesh(g,crabs.material,COUNT),cw=new T.InstancedBufferAttribute(new Float32Array(COUNT*3),3);
  cw.setUsage(T.DynamicDrawUsage);
  g.setAttribute('cw',cw);
  im.frustumCulled=false;
  im.visible=false;
  scene.add(im);
  return{im,cw}
});
const L=Array.from({length:COUNT},(_,i)=>({
  p:new T.Vector3,den:new T.Vector3,out:0,yaw:0,to:0,go:0,v:0,ph:i,up:0,curl:0,wait:8+i*45,think:0,on:false,blue:false,
  dash:0,dx:0,dz:0,lift:0,tilt:0,roll:0,s:1.35+i*.15
}));
const v=new T.Vector3,q=new T.Quaternion,e=new T.Euler,size=new T.Vector3,broad=new T.Vector3(WIDE,1.1,1),m=new T.Matrix4;
const flat=(x,z)=>AROUND.top(x,z,.15)-H(x,z)<.12&&!solidAt(x,H(x,z)+.3,z)&&!domes.some(b=>Math.hypot(b.x-x,b.z-z)<b.r+.6);
// how high it must climb here: over low stones, but never up something tall
const rise=(x,z)=>Math.max(0,AROUND.top(x,z,.1)-H(x,z));
const climb=(x,z)=>{
  const h=rise(x,z);
  return h>1.6?0:h
};
// room to shoot through, and which way back has the most of it: straight away from the diver if it can
const open=(x,z)=>rise(x,z)<1.6&&!solidAt(x,H(x,z)+.4,z)&&!domes.some(b=>Math.hypot(b.x-x,b.z-z)<b.r+.5);
function escape(p,a){
  let best=a,far=-1;
  for(const o of[0,.5,-.5,1,-1,1.5,-1.5]){
    let n=0;
    while(n<6&&open(p.x-Math.sin(a+o)*(n+1)*.5,p.z-Math.cos(a+o)*(n+1)*.5))n++;
    if(n>far){
      far=n;
      best=a+o
    }
    if(n==6)break
  }
  return best
}
// a patch of open sand, beside a coral or a stone if there is one
function den(l,near,far){
  const c=cam.position;
  for(let n=0;n<44;n++){
    const a=R()*2*PI,d=near+R()*(far-near),x=c.x+Math.sin(a)*d,z=c.z+Math.cos(a)*d,y=H(x,z);
    if(y>42||n<28&&AROUND.top(x,z,2.4)-y<.4||Math.hypot(H(x+.6,z)-y,H(x,z+.6)-y)>.4||!SHY.sandy(x,z)||!flat(x,z))continue;
    if(n<34&&SHY.seen(v.set(x,y+.2,z),.6))continue;
    l.den.set(x,0,z);
    l.out=R()*2*PI;
    return true
  }
  return false
}
function settle(l,blue){
  l.p.copy(l.den);
  l.yaw=l.to=l.out;
  l.on=true;
  l.blue=blue;
  l.v=l.go=l.up=l.curl=l.dash=l.lift=0;
  l.think=1+R()*3
}
function live(l,dt){
  const p=l.p,c=cam.position,d=Math.hypot(p.x-c.x,p.z-c.z,(p.y-c.y)*.7),diver=D.on&&!D.in&&!D.dry;
  if(!l.on||d>48){
    l.on=false;
    if((l.wait-=dt)<0){
      l.wait=1.9;
      if(den(l,8,26)&&!L.some(o=>o!=l&&o.on&&o.p.distanceTo(l.den)<9)){
        settle(l,R()<.25);
        l.wait=30+R()*40
      }
    }
    return false
  }
  if(l.cue)l.cue(l,dt); // on its way across a still picture (parade.js)
  const wary=!l.cue&&diver&&d<5&&l.dash<=0;
  if(l.dash>0){
    // three snaps of the tail, each a jump backward
    l.dash-=dt;
    const f=((1.5-l.dash)/.5)%1,k=ss(0,.12,f)*ss(1,.3,f);
    l.curl=mix(l.curl,k,Math.min(1,dt*22));
    const go=5.4*k*dt,X=p.x+l.dx*go,Z=p.z+l.dz*go;
    if(open(X,Z)||!open(p.x,p.z)){p.x=X;p.z=Z}
    l.lift=mix(l.lift,climb(p.x,p.z)+.35*ss(0,.4,l.dash),Math.min(1,dt*7));
    l.v=0;
    if(l.dash<=0){
      l.den.copy(p);
      l.out=l.to=l.yaw
    }
  }else{
    l.curl=mix(l.curl,0,Math.min(1,dt*5));
    l.lift=mix(l.lift,climb(p.x,p.z),Math.min(1,dt*3));
    const a=Math.atan2(c.x-p.x,c.z-p.z);
    if(wary){
      l.to=a;
      l.go=d<3.3?-.12:0;
      l.think=2;
      if(d<2.1&&Math.abs(angle(a-l.yaw))<1.2){
        l.dash=1.5;
        const w=escape(p,a+(R()-.5)*.7);
        l.dx=-Math.sin(w);
        l.dz=-Math.cos(w)
      }
    }else if(!l.cue&&(l.think-=dt)<0){
      // out for a walk, and home again
      const gone=Math.hypot(p.x-l.den.x,p.z-l.den.z);
      l.think=2+R()*5;
      l.go=R()<.6?.2:0;
      l.to=gone>1.8?Math.atan2(l.den.x-p.x,l.den.z-p.z):l.out+(R()-.5)*2.6
    }
    const off=angle(l.to-l.yaw);
    l.yaw+=clamp(off,-1,1)*Math.min(1,dt*(wary?3.4:1.4));
    l.v=mix(l.v,Math.abs(off)>1?0:l.go,Math.min(1,dt*4));
    const X=p.x+Math.sin(l.yaw)*l.v*dt,Z=p.z+Math.cos(l.yaw)*l.v*dt,s=Math.sign(l.v)*.55;
    if(l.cue||flat(X+Math.sin(l.yaw)*s,Z+Math.cos(l.yaw)*s)){p.x=X;p.z=Z}
    else if(!wary)l.to=l.yaw+2;
    // the feet keep pace with the ground
    l.ph+=clamp(-l.v/(.036*l.s),-26,26)*dt+Math.min(1,Math.abs(off)*2)*(wary?8:4)*dt;
    l.step=Math.min(1,Math.abs(l.v)*5+Math.min(1,Math.abs(off)*2)*.6)
  }
  l.up=mix(l.up,wary?ss(5,3.4,d):0,Math.min(1,dt*4));
  const h=.3,sn=Math.sin(l.yaw),cs=Math.cos(l.yaw);
  p.y=sandAt(p.x,p.z)+l.lift;
  l.tilt=-Math.atan2(H(p.x+sn*h,p.z+cs*h)-H(p.x-sn*h,p.z-cs*h),2*h);
  l.roll=Math.atan2(H(p.x+cs*h,p.z-sn*h)-H(p.x-cs*h,p.z+sn*h),2*h);
  return d<NEAR&&SHY.seen(p,.9)
}
function step(dt){
  const n=[0,0];
  if(D.on||ride)for(let i=0;i<COUNT;i++){
    const l=L[i];
    if(!live(l,dt))continue;
    const b=l.blue?1:0,{im,cw}=coats[b],far=l.p.distanceTo(cam.position);
    q.setFromEuler(e.set(clamp(l.tilt,-.7,.7)-l.up*.1,l.yaw,clamp(l.roll,-.7,.7),'YXZ'));
    v.copy(l.p).y+=.004;
    im.setMatrixAt(n[b],m.compose(v,q,size.setScalar(l.s*(l.big||1)*ss(NEAR,NEAR-4,far)+.001).multiply(broad)));
    cw.setXYZ(n[b]++,l.ph%(2*PI),l.dash>0||l.curl>.05?-l.curl:l.step||0,l.up)
  }
  coats.forEach(({im,cw},b)=>{
    im.count=n[b];
    im.visible=n[b]>0;
    if(n[b])im.instanceMatrix.needsUpdate=cw.needsUpdate=true
  })
}
// for the console and the tests
function near(blue=false,far=2.6){
  const l=L[0],c=cam.position;
  cam.getWorldDirection(v);
  const k=Math.hypot(v.x,v.z)||1;
  l.den.set(c.x+v.x/k*far,0,c.z+v.z/k*far);
  l.out=Math.atan2(-v.x,-v.z)+.6;
  settle(l,blue);
  return l
}
return{step,near,L,coats}})();
