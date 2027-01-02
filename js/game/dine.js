/* ---------- Eating and drinking at a table: where the hands, the bowl and the spoon go ----------
   One global: DINE. folk.js asks for it while somebody sits with a bowl or a mug, or eats standing up.
   (Tyler, Jan 1 2027, with a picture: a bowl under the table top and a hand in the air.)
   - top(c) finds the table in front of a seat: how high it is over the floor there, and how far away its edge. Measured once for each seat of
     each kind of furniture, so every table and bar works, new ones too. null when there is nothing in front of them.
   - arms(r,c,dt,u) bends both arms so the hands get to a place: the left one rests on the table, the right one goes from the bowl to the mouth.
     u is how far along it is, 0 at the bowl and 1 at the mouth. Places are seen from the person: x to their left, y up from their feet, z ahead.
   - dishes(r,c,u) puts the bowl down on the table and points the spoon. */
const DINE=(()=>{
const KEEP={},ray=new T.Raycaster,DOWN=new T.Vector3(0,-1,0);
const a=new T.Vector3,b=new T.Vector3,u1=new T.Vector3,X=new T.Vector3,Y=new T.Vector3,Z=new T.Vector3,pole=new T.Vector3,m4=new T.Matrix4,q1=new T.Quaternion,q2=new T.Quaternion;
function top(c){
  const k=c.task,q=k&&k.q;
  if(!q||!(k.n>=0)||c.pose!='sit')return null;
  const id=q.t+k.n;
  if(id in KEEP)return KEEP[id];
  const u=(ITEMS[q.t].uses||ITEMS[q.t].rest||[])[k.n];
  if(!u||!q.g)return null;
  const s=Math.sin(q.r),o=Math.cos(q.r),x=q.x+u[0]*o+u[2]*s,z=q.z-u[0]*s+u[2]*o,w=q.r+u[3],H=[];
  q.g.updateMatrixWorld(true);
  for(let f=.2;f<.62;f+=.06){
    ray.set(a.set(x+Math.sin(w)*f,q.y+1.5,z+Math.cos(w)*f),DOWN);
    ray.far=1.5-u[5]-.08;
    const h=ray.intersectObject(q.g,true)[0];
    H.push([f,h?h.point.y-q.y:0])
  }
  // the edge, and the height most of it has: a vase or a plate in the way doesn't count
  const on=H.filter(h=>h[1]>0),Y0=on.map(h=>h[1]).sort((a,b)=>a-b);
  return KEEP[id]=on.length?{y:Y0[Y0.length>>1],z:on[0][0]}:null
}

/* ---- an arm that reaches for a place ---- */
// e: L or R. p: where the wrist goes, seen from the chest. out: how far the elbow points away from the body
function reach(r,e,p,out,k){
  const s=e=='L'?1:-1,A=r.j['arm'+e],E=r.j['elbow'+e],l1=E.position.length(),l2=r.j['hand'+e].position.length();
  a.copy(p).sub(A.position);
  const d=clamp(a.length(),Math.abs(l1-l2)+.01,(l1+l2)*.985);
  a.normalize();
  pole.set(s*out,-1,-.35);
  pole.addScaledVector(a,-pole.dot(a)).normalize();
  const h=(l1*l1-l2*l2+d*d)/(2*d),t=Math.sqrt(Math.max(0,l1*l1-h*h));
  u1.copy(a).multiplyScalar(h).addScaledVector(pole,t); // the elbow
  b.copy(a).multiplyScalar(d).sub(u1).normalize();      // along the forearm
  u1.normalize();
  Y.copy(u1).negate();
  Z.copy(b).addScaledVector(u1,-b.dot(u1)).normalize();
  X.crossVectors(Y,Z);
  A.quaternion.slerp(q1.setFromRotationMatrix(m4.makeBasis(X,Y,Z)),k);
  E.quaternion.slerp(q2.setFromAxisAngle(a.set(1,0,0),-Math.acos(clamp(b.dot(u1),-1,1))),k)
}
const at=new T.Vector3,inv=new T.Matrix4,lip=new T.Vector3;
// where the mouth is, seen from the person
function mouth(r){
  const h=r.j.head;
  h.updateWorldMatrix(true,false);
  return lip.set(0,.022,.115).applyMatrix4(h.matrixWorld)
}
function arms(r,c,dt,u){
  const t=r.bowl.visible||r.mug.visible?top(c):null,k=r.dine=clamp((r.dine||0)+(t?dt*4:-dt*6),0,1);
  if(t)r.top=t;
  if(r.mug.visible)sip(r,c,u,r.top?ss(0,1,k):0);
  if(!k||!r.top)return;
  const g=r.g,J=r.j,n=g.scale.x,s=ss(0,1,k),food=r.bowl.visible;
  g.updateWorldMatrix(true,false);
  J.chest.updateWorldMatrix(true,false);
  inv.copy(J.chest.matrixWorld).invert();
  const y=(c.p.y+r.top.y-g.position.y)/n,z=(r.top.z+.13)/n,
    put=(x,Y,Z)=>at.set(x,Y,Z).applyMatrix4(g.matrixWorld).applyMatrix4(inv);
  // the left hand lies beside the bowl
  reach(r,'L',put(.16,y+.045,z-.14),.9,s);
  J.handL.quaternion.slerp(q1.setFromEuler(new T.Euler(0,-1.35,.15)),s);
  if(!food)return;
  const M=mouth(r),mx=g.worldToLocal(M);
  const x1=-.15,y1=y+.15,z1=z-.1,x2=mx.x-.15,y2=mx.y-.08,z2=mx.z+.1;
  reach(r,'R',put(mix(x1,x2,u),mix(y1,y2,u)+.03*Math.sin(u*PI),mix(z1,z2,u)),.75,s);
  // the hand turns so the spoon between thumb and finger points at the food, and then at the mouth
  const h=J.handR;
  spot(r,c,u,bite);
  h.updateWorldMatrix(true,false);
  at.copy(PINCH).addScaledVector(ALONG,.09).transformDirection(h.matrixWorld);
  bite.sub(a.setFromMatrixPosition(h.matrixWorld)).normalize();
  const w=at.angleTo(bite);
  q1.setFromUnitVectors(at,bite);
  if(w>1.25)q1.slerp(q2.identity(),1-1.25/w);
  h.parent.getWorldQuaternion(q2);
  h.quaternion.premultiply(q2).premultiply(q1).premultiply(q2.invert())
}
// seen from the right wrist: where thumb and first finger meet, and how a spoon lies between them
const PINCH=new T.Vector3(.06,-.1,.03),ALONG=new T.Vector3(.042,-.05,-.015).normalize(),bite=new T.Vector3;
// where the tip of the spoon goes, in the world: into the bowl, then to the lips
function spot(r,c,u,v){
  const n=r.g.scale.x;
  if(r.dine&&r.top)v.set(0,(c.p.y+r.top.y-r.g.position.y)/n+.05,(r.top.z+.11)/n).applyMatrix4(r.g.matrixWorld);
  else{v.copy(r.bowl.position);r.j.handL.localToWorld(v);v.y+=.04}
  a.copy(mouth(r));
  return v.lerp(a,ss(.25,.85,u))
}

// the mug stands on the table, or wherever the hand has it, and goes all the way to the lips: bend the arm, see how far off the mug is,
// and bend it by that much more. s: how much of a table there is
const RIM=.05,off=new T.Vector3,was=new T.Vector3,to=new T.Vector3;
function sip(r,c,u,s){
  const J=r.j,C=J.chest,w=ss(.05,.9,u),k=Math.max(s,w),n=r.g.scale.x;
  if(k<.01)return;
  C.updateWorldMatrix(true,true);
  inv.copy(C.matrixWorld).invert();
  // the near rim of the tipped mug touches the lips
  to.copy(mouth(r)).applyMatrix4(inv);
  to.y-=.015;
  to.z+=RIM;
  if(s&&r.top)to.lerp(at.set(-.12,(c.p.y+r.top.y-r.g.position.y)/n+.05,(r.top.z+.11)/n).applyMatrix4(r.g.matrixWorld).applyMatrix4(inv),1-w);
  for(let i=0;i<3;i++){
    was.setFromMatrixPosition(J.handR.matrixWorld).applyMatrix4(inv);
    was.add(to).sub(off.setFromMatrixPosition(r.mug.matrixWorld).applyMatrix4(inv));
    reach(r,'R',was,.8,i?1:k);
    C.updateWorldMatrix(false,true);
    if(k<.95)break
  }
}

/* ---- the bowl and the spoon ---- */
let geo=null;
function spoon(r){
  if(!geo){
    const k=new Kit;
    k.indoor=true;
    k.cap(.0042,.15,0,0,.022,'#c9d2d4',0,PI/2);
    k.sp(.017,0,0,.125,'#c9d2d4',0,.8,.3,1.25,14);
    geo=k.geo()
  }
  const m=new T.Mesh(geo,mHull);
  m.castShadow=false;
  r.j.handR.add(m);
  return r.spoon=m
}
const tip=new T.Vector3,grip=new T.Vector3,bowlAt=new T.Vector3;
function dishes(r,c,u){
  const eats=r.bowl.visible;
  if(r.spoon)r.spoon.visible=eats&&!r.far;
  if(!eats)return;
  const hl=r.j.handL,hr=r.j.handR,home=r.bowlAt||(r.bowlAt=r.bowl.position.clone()),s=ss(0,1,r.dine||0);
  r.bowl.position.copy(home);
  if(s&&r.top){
    bowlAt.set(0,(c.p.y+r.top.y-r.g.position.y)/r.g.scale.x+.004,(r.top.z+.13)/r.g.scale.x).applyMatrix4(r.g.matrixWorld);
    r.bowl.position.lerp(hl.worldToLocal(bowlAt),s)
  }
  if(r.far)return;
  const m=r.spoon||spoon(r);
  m.visible=true;
  // from between the fingers towards the food, then towards the mouth
  m.position.copy(PINCH);
  hr.worldToLocal(spot(r,c,u,tip)).sub(m.position).normalize();
  // it turns only a little in the fingers
  grip.copy(ALONG);
  const w=grip.angleTo(tip);
  if(w>.5)tip.lerp(grip,1-.5/w).normalize();
  m.position.addScaledVector(tip,-.035);
  m.quaternion.setFromUnitVectors(grip.set(0,0,1),tip);
  // no further in than the lips
  grip.copy(mouth(r));
  hr.worldToLocal(grip);
  const over=.125-grip.sub(m.position).length();
  if(over>0&&u>.5)m.position.addScaledVector(tip,-over)
}
return{top,arms,dishes,KEEP}
})();
