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
/* ---------- Keeping sea life out of the pod, rooms and parked subs ---------- */
// Everything solid is treated as a dome with its middle low down. Whatever would pass through is parted round and over it,
// like water round a stone, so nothing has to vanish or jump. bulks() lists the domes once a frame.
let domes=[];
function bulks(){
  domes=[];
  const add=(x,z,r,y,h)=>domes.push({x,z,r,y:y-1.5,h:h+1.5});
  for(const b of city.b)add(b.x,b.z,TYPES[b.t].r,b.y,TYPES[b.t].h);
  for(const b of feetL)add(b.x,b.z,b.r,b.y,b.h);
  for(const e of fleet)if(e!=D.sub){const b=e.d.body,q=e.s.p;add(q.x,q.z,b.l,q.y-b.h,b.h*2)}
}
const domesBy=(x,y,z,R)=>domes.filter(b=>Math.hypot(b.x-x,b.z-z)<b.r*2+R&&y-R<b.y+b.h*2);
// how far out a point is: 1 is right on the dome, less is inside. gap widens it.
const depth=(b,x,y,z,gap)=>{
  const h=Math.hypot(x-b.x,z-b.z)/(b.r+gap),v=(y-b.y)/(b.h+gap);
  return v<0?9:Math.sqrt(Math.sqrt(h*h*h*h+v*v*v*v))
};
// parts small fish: p moves smoothly outward, most near the middle and not at all at SPAN times the size
const SPAN=1.7;
function partWays(L,p,gap){
  let hit=false;
  for(const b of L){
    const u=Math.max(.05,depth(b,p.x,p.y,p.z,gap));
    if(u>=SPAN)continue;
    const k=1/u+(SPAN-1)/SPAN;
    p.x=b.x+(p.x-b.x)*k;
    p.y=b.y+(p.y-b.y)*k;
    p.z=b.z+(p.z-b.z)*k;
    hit=true
  }
  return hit
}
// 0 to 1: shrinks a fish that is still squeezed against a big base, where there is no way round
function squeeze(L,p){
  let k=1;
  for(const b of L)k=Math.min(k,ss(.8,1.02,depth(b,p.x,p.y,p.z,0)));
  return k
}
// holds one big animal outside: it slides along the dome instead of cutting through
function hold1(p,gap){
  for(let n=0;n<2;n++)for(const b of domes){
    const u=depth(b,p.x,p.y,p.z,gap);
    if(u>=1)continue;
    const k=1/Math.max(.05,u);
    p.x=b.x+(p.x-b.x)*k;
    p.y=b.y+(p.y-b.y)*k;
    p.z=b.z+(p.z-b.z)*k
  }
}
// big animals, listed again each frame: where, how far across, half how long, which way
const BIG=[];
const big=(p,r,l,yaw)=>BIG.push({x:p.x,y:p.y,z:p.z,r,l,s:Math.sin(yaw),c:Math.cos(yaw)});
// a jellyfish drifts aside for them, then slowly back. j.off is how far it has been moved
function giveWay(j,p,dt){
  const o=j.off||=new T.Vector3;
  o.multiplyScalar(Math.max(0,1-dt*.25));
  p.add(o);
  for(const b of BIG){
    const dx=p.x-b.x,dy=p.y-j.s*.9-b.y,dz=p.z-b.z,R=b.r+j.s*1.7+.4;
    if(Math.abs(dx)>R+b.l||Math.abs(dz)>R+b.l||Math.abs(dy)>R)continue;
    const a=clamp(dx*b.s+dz*b.c,-b.l,b.l),ex=dx-b.s*a,ez=dz-b.c*a,d=Math.hypot(ex,dy,ez)||.01;
    if(d>R)continue;
    const k=(R-d)*Math.min(1,dt*7);
    // mostly sideways and up, out of the way of whatever is coming
    const side=ex*b.c-ez*b.s<0?-1:1,m=k/Math.hypot(1,.6);
    o.x+=side*b.c*m;
    o.z-=side*b.s*m;
    o.y+=(dy<-.3?-.6:.6)*m
  }
}
const ahead=new T.Vector3;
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
  const swimmer=D.on&&!D.dry,A=D.sub?D.sub.s.p:cam.position,Q=D.sub?5+D.sub.d.body.l*1.1:7,L=domesBy(...ball.center,ball.radius);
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
    // round the pod and rooms, facing the way it really goes
    let face=yaw,tip=0,size=1;
    if(L.length){
      ahead.set(O.position.x+q*.3,O.position.y,O.position.z+c*.3);
      if(partWays(L,O.position,.6)){
        partWays(L,ahead,.6);
        ahead.sub(O.position);
        face=Math.atan2(ahead.x,ahead.z);
        tip=clamp(-Math.atan2(ahead.y,Math.hypot(ahead.x,ahead.z)),-1,1);
        size=squeeze(L,O.position)
      }
    }
    // a few strong strokes, then a glide
    const push=ss(-.5,.5,Math.sin(t*(.7+f[3]*.06)+f[3]*9)),hard=clamp(.22+push*.55+Math.abs(turn)*.3+fear*.7,0,1.25);
    f[4]=(f[4]??f[3]*7)+dt*(3+hard*7+speed*.6);
    s.fi.setXYZ(j,f[4]%(4*PI),hard,clamp(turn*.45+Math.cos(w)*.16,-.7,.7));
    O.rotation.set(tip+Math.sin(w*1.3)*.13,face+Math.cos(w)*.22,-turn*.35-Math.cos(w)*.06);
    O.scale.setScalar(size*s.s*(.75+f[3]*.07));
    O.updateMatrix();
    s.im.setMatrixAt(j,O.matrix)
  }
  O.rotation.order='XYZ';
  s.im.instanceMatrix.needsUpdate=true;
  s.fi.needsUpdate=true
}
