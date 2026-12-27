// 1. Jerry and a diver from the game, their joints, and `bakeMesh`: a mesh as it stands right now, frozen into plain corners
(async()=>{
const T=THREE,wait=async f=>{for(let i=0;i<4000&&!f();i++)await new Promise(r=>setTimeout(r,10))};
CAST.get('jerry');await wait(()=>CAST.get('jerry')==1);
const wren=[...PEOPLE.WHO,...PEOPLE.MORE].find(w=>w.id=='theo');await wait(()=>FOLK.ready(wren));
const wq=new T.Quaternion,pq=new T.Quaternion;
const nudge=(b,q)=>{b.parent.updateWorldMatrix(true,false);b.parent.getWorldQuaternion(pq);b.quaternion.premultiply(pq).premultiply(q).premultiply(pq.invert());b.updateWorldMatrix(false,true)};
const at=b=>new T.Vector3().setFromMatrixPosition(b.matrixWorld);
const aim=(J,b,n,x,y,z)=>{J[b].updateWorldMatrix(true,true);const v=at(J[n]).sub(at(J[b])).normalize();nudge(J[b],new T.Quaternion().setFromUnitVectors(v,new T.Vector3(x,y,z).normalize()))};
const roll=(J,b,n,a)=>{const v=at(J[n]).sub(at(J[b])).normalize();nudge(J[b],new T.Quaternion().setFromAxisAngle(v,a))};
const turn=(J,b,x,y,z,a)=>nudge(J[b],new T.Quaternion().setFromAxisAngle(new T.Vector3(x,y,z).normalize(),a));
window.PO={aim,roll,turn,at};
// every corner of a mesh as it stands, in the space of root
window.bakeMesh=(m,root,skip=[])=>{
  const inv=root.matrixWorld.clone().invert(),g=m.geometry,P=g.attributes.position,N=g.attributes.normal,o={p:[],n:[],i:[]},v=new T.Vector3,w=new T.Vector3,M=inv.clone().multiply(m.matrixWorld),nm=new T.Matrix3().getNormalMatrix(M);
  for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i);w.fromBufferAttribute(N,i).normalize();
    if(m.isSkinnedMesh){const e=v.clone().addScaledVector(w,.001);m.getVertexPosition(i,v);
      const S=g.attributes.skinIndex,W=g.attributes.skinWeight,q=new T.Vector3,t=new T.Vector3,B=new T.Matrix4;
      w.applyMatrix3(new T.Matrix3().setFromMatrix4(m.bindMatrix));
      for(let k=0;k<4;k++){const c=W.getComponent(i,k);if(!c)continue;B.multiplyMatrices(m.skeleton.bones[S.getComponent(i,k)].matrixWorld,m.skeleton.boneInverses[S.getComponent(i,k)]);t.copy(w).transformDirection(B);q.addScaledVector(t,c)}
      w.copy(q).transformDirection(m.bindMatrixInverse)}
    v.applyMatrix4(M);w.applyMatrix3(nm).normalize();o.p.push(v.x,v.y,v.z);o.n.push(w.x,w.y,w.z)}
  const I=g.index?g.index.array:Array.from({length:P.count},(_,i)=>i),G=m.isSkinnedMesh&&g.groups.length?g.groups:[{start:0,count:I.length,materialIndex:0}];
  for(const q of G)if(!skip.includes(q.materialIndex))for(let i=q.start;i<q.start+q.count;i++)o.i.push(I[i]);
  return o};
const r=CAST.rig('jerry');window.JR=r;
const c={r,p:new T.Vector3(0,0,0),yaw:0,pose:'stand',speed:0,i:0,you:null,says:0,legs:[],w:{id:'jerry',smile:1},out:false};
for(let i=0;i<60;i++)CAST.pose(c,1/30,i/30);

const J=r.j;r.g.updateMatrixWorld(true);window.JC=c;
const w=wren,d=FOLK.rig(w),dc={r:d,w,p:new T.Vector3(0,0,0),yaw:0,pose:'stand',speed:0,i:0,legs:[],out:true,v:new T.Vector3,nd:{}};
window.DR=d;window.DC=dc;FOLK.wear(d,true);
for(let i=0;i<60;i++)FOLK.pose(dc,1/30,i/30);
})()
