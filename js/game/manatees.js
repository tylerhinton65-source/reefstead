/* ---------- Manatees ----------
   Tyler asked what else from a sea park is missing. A mother, her calf and an old bull graze where the seagrass of the Turtle
   Meadows begins, a short swim from home. They creep along the bottom on their flippers with their nose in the grass, and now
   and then one goes up for air. Come close and one of them ambles over, looks at you, and rolls on its back for a belly rub.
   MANATEES.step(dt,t) every frame. MANATEES.near() brings one to you, for filming and the tests. Model: js/manatee.js. */
const MANATEES=(()=>{
const SITE={x:-88,z:-96},SEE=120,WIDE=9,{SHOULDER}=MANATEEKIT;
const v=new T.Vector3,m=new T.Matrix4,M=new T.Matrix4,q4=new T.Quaternion,q5=new T.Quaternion,e=new T.Euler(0,0,0,'YXZ'),size=new T.Vector3,ONE=new T.Vector3(1,1,1),HALF=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),PI);
const L=[1.08,.52,1].map((s,i)=>({i,s,calf:i==1,p:new T.Vector3,goal:new T.Vector3,yaw:i*2,pitch:0,turn:0,v:.3,ph:i*2,beat:1,r:.45,l:1.3,look:0,dodge:0,
  mode:'eat',left:4+i*6,nose:0,roll:0,arm:i,up:40+i*45,on:false}));
const mum=L[0];
const sets=[0,1].map(hi=>{
  if(hi&&coarse)return null;
  const k=MANATEEKIT.build(!!hi),o={};
  for(const n of['body','arm']){
    const c=L.length*(n=='arm'?2:1),im=o[n]=new T.InstancedMesh(k[n].geo(),mDolphin,c);
    im.geometry.setAttribute('wv',new T.InstancedBufferAttribute(new Float32Array(c*3),3).setUsage(T.DynamicDrawUsage));
    im.frustumCulled=false;
    im.visible=false;
    im.count=0;
    LEAN.keep(im);
    scene.add(im)
  }
  return o
});
let on=false,hello=5,home=SITE;
const floor=(x,z,s)=>H(x,z)+.5*s+.28;
// a new mouthful of grass, a few steps on
function eat(q){
  q.mode='eat';
  for(let j=0;j<8;j++){
    const a=R()*2*PI,d=R()*WIDE;
    q.goal.set(home.x+Math.sin(a)*d,0,home.z+Math.cos(a)*d);
    if(!L.some(o=>o!=q&&!o.calf&&Math.hypot(o.goal.x-q.goal.x,o.goal.z-q.goal.z)<4))break
  }
  q.left=16+R()*20
}
function live(q,dt,t){
  const c=cam.position,p=q.p,d=p.distanceTo(c),diver=D.on&&!D.in&&!D.dry;
  if(!q.on){
    const a=q.i*2.1;
    p.set(home.x+Math.sin(a)*4,0,home.z+Math.cos(a)*4);
    p.y=floor(p.x,p.z,q.s);
    q.on=true;
    eat(q)
  }
  q.left-=dt;
  let pace=.4,nose=0,belly=0;
  if(q.mode=='eat'){
    if(q.calf){
      // beside its mother, on the side away from you
      const f=(c.x-mum.p.x)*Math.cos(mum.yaw)-(c.z-mum.p.z)*Math.sin(mum.yaw)>0?-1:1,s=Math.sin(mum.yaw),k=Math.cos(mum.yaw);
      q.goal.set(mum.p.x+k*f*1.25-s*.1,mum.p.y+.25,mum.p.z-s*f*1.25-k*.1);
      const far=Math.hypot(q.goal.x-p.x,q.goal.z-p.z);
      pace=clamp(far*.8,.15,2.6);
      if(far<1){
        q.goal.x+=s*3;
        q.goal.z+=k*3
      }
    }else{
      const far=Math.hypot(q.goal.x-p.x,q.goal.z-p.z);
      q.goal.y=floor(p.x,p.z,q.s);
      if(far<1.6)pace=.05;
      if(p.y<q.goal.y+.6)nose=q.cue?0:.2+.09*Math.sin(t*.9+q.i*2);
      if(q.left<0)eat(q);
      if((q.up-=dt)<0){
        q.mode='up';
        q.up=110+R()*90
      }
    }
  }else if(q.mode=='up'){
    // straight to the top for a breath, in no hurry
    q.goal.set(p.x+Math.sin(q.yaw)*6,57,p.z+Math.cos(q.yaw)*6);
    pace=1.7;
    if(p.y>55.8)eat(q)
  }else{
    // over to you, and look. When it is close it rolls over
    v.copy(p).sub(c);
    const l=Math.max(.1,Math.hypot(v.x,v.z)),r=1.9+q.s;
    q.goal.set(c.x+v.x/l*r,c.y-.35,c.z+v.z/l*r);
    const far=q.goal.distanceTo(p);
    pace=clamp(far*.7,.06,1.8);
    if(far<1.2){
      // turned toward you, however little it moves
      q.yaw+=angle(Math.atan2(-v.x,-v.z)+.35*Math.sin(t*.4)-q.yaw)*Math.min(1,dt*1.1);
      q.goal.set(p.x+Math.sin(q.yaw)*.4,q.goal.y,p.z+Math.cos(q.yaw)*.4);
      if(q.left<8&&q.left>1.5)belly=1
    }
    if(q.left<0||!diver||d>26)eat(q)
  }
  SWIMMERS.go(q,pace,q.mode=='hi'?.9:.45,.5*q.s+.24,dt);
  // up and down is slow for something that hardly moves forward, so it floats there
  if(q.mode=='hi'||q.calf&&!q.cue)p.y+=clamp(Math.max(q.goal.y,floor(p.x,p.z,q.s))-p.y,-.5,.5)*Math.min(1,dt*1.3);
  if(q.mode=='eat'&&!q.calf&&!q.cue&&p.y>q.goal.y)p.y-=Math.min(p.y-q.goal.y,dt*.35);
  q.nose=mix(q.nose,nose,Math.min(1,dt*1.2));
  q.roll=mix(q.roll,belly*2.7-q.turn*.3,Math.min(1,dt*.9));
  q.arm+=dt*(.7+q.v*1.6)
}
function draw(){
  const n=[0,0];
  if(on)for(const q of L){
    const d=q.p.distanceTo(cam.position);
    if(d>SEE||!SWIMMERS.seen(q,q.s*2))continue;
    const hi=!coarse&&level<3&&d<(level?9:18)?1:0,o=sets[hi],i=n[hi]++;
    e.set(q.pitch*.7+q.nose,q.yaw,q.roll);
    M.compose(q.p,q4.setFromEuler(e),size.setScalar(q.s));
    o.body.setMatrixAt(i,M);
    const beat=clamp(.25+q.v*.35,.25,.9),bend=clamp(-q.turn*.6,-.5,.5);
    o.body.geometry.attributes.wv.setXYZ(i,q.ph,beat,bend);
    // the flippers walk along the ground, one after the other, and lie on the belly when it is on its back
    for(const s of[1,-1]){
      const w=Math.sin(q.arm+(s>0?0:PI)),k=i*2+(s>0?0:1),up=clamp(q.roll/2.7,0,1);
      q5.setFromEuler(e.set(0,s*(.75+.3*w),s*(-.8+.12*w-.4*up)));
      if(s<0)q5.multiply(HALF);
      m.compose(v.set(s*SHOULDER[0],SHOULDER[1],SHOULDER[2]),q5,ONE).premultiply(M);
      o.arm.setMatrixAt(k,m);
      o.arm.geometry.attributes.wv.setXYZ(k,q.ph,0,0)
    }
  }
  sets.forEach((o,i)=>{
    if(o)for(const k in o){
      const im=o[k];
      im.count=n[i]*(k=='arm'?2:1);
      im.visible=im.count>0;
      if(im.count)im.instanceMatrix.needsUpdate=im.geometry.attributes.wv.needsUpdate=true
    }
  })
}
function step(dt,t){
  const c=cam.position,far=Math.hypot(c.x-home.x,c.z-home.z);
  on=(D.on||!!ride)&&far<SEE+20;
  if(home!=SITE&&!on)home=SITE;
  if(!on)for(const q of L)q.on=false;
  else{
    const near=L.filter(q=>q.on&&q.mode=='eat'&&q.p.distanceTo(c)<11);
    if(D.on&&!D.in&&!D.dry&&!D.sub&&!L[0].cue&&near.length&&(hello-=dt)<0&&!L.some(q=>q.mode=='hi')){
      hello=14+R()*16;
      greet(near[Math.floor(R()*near.length)])
    }
    for(const q of L)live(q,dt,t)
  }
  draw()
}
function greet(q){
  q.mode='hi';
  q.left=17;
  return q
}
// the family comes to where you are, and one of them says hello
function near(i=0,from=9){
  const c=cam.position,f=cam.rotation.y;
  home={x:c.x-Math.sin(f)*from,z:c.z-Math.cos(f)*from};
  for(const q of L)q.on=false;
  on=true;
  for(const q of L)live(q,0,0);
  return greet(L[i])
}
// the family crosses a still picture (parade.js): `send` gives each one its cue. free() lets them go home
function pass(send){
  home={x:cam.position.x,z:cam.position.z};
  on=true;
  for(const q of L){
    eat(q);
    q.on=true;
    q.left=q.up=999;
    q.nose=q.roll=0;
    send(q)
  }
}
function free(){
  if(home!=SITE)on=false;
  home=SITE;
  for(const q of L){
    q.cue=null;
    if(!on)q.on=false
  }
}
return{step,near,greet,pass,free,L,SITE,sets,get on(){return on}}})();
