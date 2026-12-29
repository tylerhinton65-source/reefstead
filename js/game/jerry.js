/* Jerry's arms at the office. The recordings are of a slimmer man, so on Jerry both arms stood away from the body
   (Tyler, Dec 28 2026: "still pretty wonky"). Runs after CAST.pose: brings the arms in, and puts a mug in the left hand.
   JERRY.arms(c, dt, mug): c.hold is how much the left arm belongs to the mug, 1 unless they sit. One global: JERRY. */
const JERRY=(()=>{
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),a=V(),b=V(),d=V(),up=V(),along=V(),palm=V(),axis=V(),to=V(),q=new T.Quaternion,qp=new T.Quaternion,m0=new T.Matrix4,m1=new T.Matrix4;
const at=(o,v)=>v.setFromMatrixPosition(o.matrixWorld);
// turn a bone by a turn seen from the world
function turn(o,w){
  o.parent.getWorldQuaternion(qp);
  o.quaternion.premultiply(qp).premultiply(w).premultiply(qp.invert());
  o.updateMatrixWorld(true)
}
// the way from one joint to the next, seen from the front of the body
const way=(r,o,n)=>at(n,d).sub(at(o,a)).normalize().applyQuaternion(r.back);
function send(r,o,n,x,y,z,k){
  way(r,o,n);
  b.set(x,y,z).normalize().lerp(d,1-k).normalize();
  turn(o,q.setFromUnitVectors(d,b).premultiply(qp.copy(r.back).invert()).multiply(r.back))
}
// how far out an arm may point. What is over that counts for a third, so big gestures only get smaller
const near=(v,most)=>v>most?most+(v-most)*.33:v;
function axes(J,e,s){
  at(J[e+'Finger1'],up).sub(at(J[e+'Finger4'],a));
  at(J[e+'Finger2'],along).sub(at(J[e+'Hand'],a)).normalize();
  up.addScaledVector(along,-up.dot(along)).normalize();
  palm.crossVectors(up,along).multiplyScalar(-s)
}
function curl(r,s){ // once: the fingers go round the mug and stay
  const J=r.j,e=s>0?'L_':'R_';
  axes(J,e,s);
  axis.crossVectors(along,palm);
  for(let f=1;f<5;f++)['','1','2'].forEach((n,i)=>{
    const o=J[e+'Finger'+f+n];
    if(o)turn(o,q.setFromAxisAngle(axis,[.5,.62,.4][i]))
  });
  r.curled=true
}
function arms(c,dt,mug){
  const r=c.r,J=r.j,go=c.pose!='sit';
  if(!r.cast)return mug.visible=false;
  c.hold=go?1:0;
  mug.visible=go;
  if(!go)return;
  r.g.updateMatrixWorld(true);
  if(!r.curled)curl(r,1);
  for(const[e,s]of[['L_',1],['R_',-1]]){
    const U=J[e+'UpperArm'],F=J[e+'Forearm'],H=J[e+'Hand'];
    way(r,U,F);
    send(r,U,F,s*near(d.x*s,.15),d.y,d.z,1);
    way(r,F,H);
    send(r,F,H,s*near(d.x*s,.06),d.y,d.z,1)
  }
  // the mug: elbow by the side, forearm forward, and a little of the recording left in it so it isn't a statue
  const U=J.L_UpperArm,F=J.L_Forearm,H=J.L_Hand;
  send(r,U,F,.2,-.95,.12,.9);
  send(r,F,H,-.28,.2,.94,.93);
  // the hand upright: most of the roll in the forearm, the rest in the wrist
  axes(J,'L_',1);
  at(H,a).sub(at(F,b)).normalize();
  axis.copy(a);
  to.set(0,1,0).addScaledVector(axis,-axis.y).normalize();
  up.addScaledVector(axis,-up.dot(axis)).normalize();
  turn(F,q.setFromAxisAngle(axis,Math.atan2(a.crossVectors(up,to).dot(axis),up.dot(to))*.75));
  axes(J,'L_',1);
  m0.makeBasis(palm,up,along);
  qp.copy(r.back).invert();
  b.set(-.45,.0,.9).normalize().applyQuaternion(qp);
  to.set(0,1,0);
  a.crossVectors(to,b).multiplyScalar(-1);
  m1.makeBasis(a,to,b);
  turn(H,q.setFromRotationMatrix(m1.multiply(m0.transpose())));
  axes(J,'L_',1);
  at(H,mug.position).addScaledVector(along,.085).addScaledVector(palm,.052);
  mug.position.y-=.05;
  mug.parent.worldToLocal(mug.position);
  mug.rotation.y=c.yaw-.35 // the handle around the fingers, not out in front (Tyler, Dec 29 2026)
}
return{arms}
})();
