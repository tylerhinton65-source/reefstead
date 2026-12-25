/* ---------- How schools of fish swim ---------- */
// A school leaves a trail, and every fish follows it some way behind the first, so the school bends round corners like a
// ribbon. Each fish beats its tail, then glides, leans and curls into turns, and bolts when something big comes close.
const angle=a=>((a+PI)%(2*PI)+2*PI)%(2*PI)-PI;
const STEP=.12,TRAIL=72; // seconds between marks on the trail (at least), and how many are kept
const ball=new T.Sphere;
// where the trail was, lag seconds ago: [x, y, z, heading, how fast it was turning, when]
const mark=[0,0,0,0,0];
function back(s,lag){
  const L=s.way,when=s.now-lag;
  let i=0;
  while(i<L.length-2&&L[i+1][5]>when)i++;
  const a=L[i],b=L[i+1],f=clamp((a[5]-when)/(a[5]-b[5]),0,1);
  for(let k=0;k<3;k++)mark[k]=a[k]+(b[k]-a[k])*f;
  mark[3]=a[3]+angle(b[3]-a[3])*f;
  mark[4]=a[4]+(b[4]-a[4])*f;
  return mark
}
function moveSchool(s,on,dt,t){
  s.im.visible=on;
  if(!on)return;
  s.a+=dt*s.sp*s.d;
  const x0=s.cx+Math.sin(s.a)*s.R,z0=s.cz+Math.cos(s.a*1.3)*s.R,vx=Math.cos(s.a)*s.d,vz=-Math.sin(s.a*1.3)*1.3*s.d;
  goal.set(x0,s.y,z0);
  push(goal,5);
  const fresh=s.x==null||!s.way.length,k=Math.min(1,dt*.8);
  s.x=s.x==null?goal.x:mix(s.x,goal.x,k);
  s.z=s.z==null?goal.z:mix(s.z,goal.z,k);
  const speed=Math.max(.8,s.sp*s.R*Math.hypot(vx,vz)),y=Math.max(s.y,H(s.x,s.z)+6)+Math.sin(s.a*3)*2;
  if(fresh){
    // moved somewhere new: lay a straight trail behind it
    const yaw=Math.atan2(vx,vz);
    s.now=0;
    s.way=Array.from({length:TRAIL},(_,i)=>[s.x-Math.sin(yaw)*speed*STEP*i,y,s.z-Math.cos(yaw)*speed*STEP*i,yaw,0,-STEP*i]);
    s.h=y
  }
  s.h=mix(s.h,y,Math.min(1,dt*1.2));
  s.now+=dt;
  const top=s.way[0],dx=s.x-top[0],dz=s.z-top[2],since=s.now-top[5];
  if(since>=STEP&&dx*dx+dz*dz>1e-4){
    // steer smoothly even when the school is pushed aside
    const last=top[3],yaw=last+clamp(angle(Math.atan2(dx,dz)-last),-1.8*since,1.8*since);
    const m=s.way.pop();
    m[0]=s.x;m[1]=s.h;m[2]=s.z;m[3]=yaw;m[5]=s.now;
    m[4]=mix(top[4],clamp(angle(yaw-last)/since,-1.5,1.5),.4);
    s.way.unshift(m)
  }
  // nothing more to work out when the whole school is out of sight
  ball.center.fromArray(back(s,5/speed));
  ball.radius=17;
  if(!viewF.intersectsSphere(ball)||ball.center.distanceTo(cam.position)>210){s.im.visible=false;return}
  const swimmer=D.on&&!D.dry,A=D.sub?D.sub.s.p:cam.position,Q=D.sub?5+D.sub.d.body.l*1.1:7,walls=feetL.length;
  O.rotation.order='YXZ';
  for(let j=0;j<PERS;j++){
    const f=s.f[j],w=t*.6+f[3],lx=f[0]+Math.sin(w)*1.1,ly=f[1]+Math.cos(w*1.3)*.7,lz=5-f[2]-Math.sin(w*.7)*1.6;
    const[mx,my,mz,yaw,turn]=back(s,STEP*1.5+Math.max(0,lz)/speed),c=Math.cos(yaw),q=Math.sin(yaw);
    O.position.set(mx+lx*c,my+ly,mz-lx*q);
    let fear=0;
    if(swimmer){
      const ex=O.position.x-A.x,ey=O.position.y-A.y,ez=O.position.z-A.z,e=Math.hypot(ex,ey,ez)||1;
      if(e<Q){const g=(Q-e)*(Q-e)*.075/e;fear=1-e/Q;O.position.x+=ex*g;O.position.y+=ey*g;O.position.z+=ez*g}
    }
    // a few strong strokes, then a glide
    const push=ss(-.5,.5,Math.sin(t*(.7+f[3]*.06)+f[3]*9)),hard=clamp(.22+push*.55+Math.abs(turn)*.3+fear*.7,0,1.25);
    f[4]=(f[4]??f[3]*7)+dt*(3+hard*7+speed*.6);
    s.fi.setXYZ(j,f[4]%(4*PI),hard,clamp(turn*.45+Math.cos(w)*.16,-.7,.7));
    O.rotation.set(Math.sin(w*1.3)*.13,yaw+Math.cos(w)*.22,-turn*.35-Math.cos(w)*.06);
    O.scale.setScalar(walls&&baseSolid(O.position.x,O.position.y,O.position.z)?0:s.s*(.75+f[3]*.07));
    O.updateMatrix();
    s.im.setMatrixAt(j,O.matrix)
  }
  O.rotation.order='XYZ';
  s.im.instanceMatrix.needsUpdate=true;
  s.fi.needsUpdate=true
}
