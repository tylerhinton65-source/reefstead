/* Your own arms and leg at the office, cut out of a ready-made person (js/game/cast.js): real hands, a shirt sleeve, trousers and a shoe
   (Tyler, Dec 28 2026). They are pulled about in the same way as the ones in js/limbs.js, which step in while the person is loading.
   SLEEVES.arm(rig, side) and SLEEVES.leg(rig) give a group with pose(root, end, q, bend); an arm also has hold(name): how the fingers lie, see HOLDS.
   Every bone here moves its part of the skin straight from where the person stood when they were modelled. Load after limbs.js. One global: SLEEVES. */
const SLEEVES=(()=>{
const T=THREE,PI=Math.PI,cl=(v,a,b)=>v<a?a:v>b?b:v,ss=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
/* How the fingers lie. f: how far each joint is bent from straight ahead, in degrees, first finger first; w: how far they spread.
   t: where the three parts of the thumb point: to its own side, towards the palm, ahead */
const HOLDS={
  // under water: easy, long fingers, and closed round a bar
  swim:{f:[[-3,7,6],[-2,7,6],[-1,8,7],[2,9,8]],w:[5,1,-3,-9],t:[[.8,.25,.55],[.55,.15,.82],[.4,.05,.91]]},
  bar:{f:[[56,84,46],[58,86,46],[60,86,46],[62,82,44]],w:[2,0,-2,-4],t:[[.4,.62,.66],[-.2,.62,.76],[-.72,.12,.68]]},
  bat:{f:[[-4,12,20],[-4,14,22],[-3,14,24],[-1,16,24]],w:[4,0,-3,-6],t:[[.2,.95,.3],[-.2,.74,.64],[-.3,-.12,.94]]},
  grip:{f:[[6,84,50],[6,86,50],[8,86,50],[4,84,46]],w:[3,0,-3,-6],t:[[.62,.5,.6],[.12,.42,.9],[-.12,.2,.97]]},
  desk:{f:[[8,22,20],[7,20,20],[8,22,22],[10,26,24]],w:[7,1,-5,-11],t:[[.6,.62,.5],[.25,.6,.76],[.05,.35,.94]]},
  mug:{f:[[28,48,40],[30,50,42],[32,52,44],[34,54,46]],w:[3,0,-3,-6],t:[[.55,.7,.45],[.1,.75,.65],[-.25,.5,.83]]},
  flat:{f:[[2,10,10],[0,8,10],[2,10,10],[6,14,12]],w:[7,1,-5,-12],t:[[.85,.2,.5],[.6,.2,.77],[.45,.12,.88]]},
  fist:{f:[[66,92,62],[70,94,62],[72,94,62],[74,94,62]],w:[2,0,-2,-4],t:[[.5,.68,.53],[.0,.8,.6],[-.62,.6,.5]]}
};
const X=V(),Y=V(),Z=V(),E=V(),D=V(),W=V(),A=V(),B=V(),M=new T.Matrix4,N=new T.Matrix4,qa=new T.Quaternion,qb=new T.Quaternion,qc=new T.Quaternion,one=V(1,1,1);
// a frame at p, z along `to`, y as close to `up` as that allows
function frame(m,p,to,up){
  Z.copy(to).normalize();
  X.crossVectors(up,Z).normalize();
  Y.crossVectors(Z,X);
  return m.makeBasis(X,Y,Z).setPosition(p)
}
// a skin of its own from the parts of the person that hang on `names`. names[n]: how to share a corner of bone n out: (place, weight) => [[bone, weight]...]
function cut(rig,names,root,count,tint,size,more,skip){
  const from=rig.body.geometry,P=from.attributes.position,I=from.attributes.skinIndex,Wt=from.attributes.skinWeight,bones=rig.body.skeleton.bones,keep=new Map,index=[];
  const grp=from.groups[1],ix=from.index,mine=i=>{let s=0;for(let j=0;j<4;j++)if(names[bones[I.getComponent(i,j)].name])s+=Wt.getComponent(i,j);return s};
  for(let t=grp.start;t<grp.start+grp.count;t+=3){
    const v=[ix.getX(t),ix.getX(t+1),ix.getX(t+2)];
    if(skip&&v.some(skip))continue;
    if(v.every(i=>mine(i)>.45||more&&more(A.fromBufferAttribute(P,i))))for(const i of v){if(!keep.has(i))keep.set(i,keep.size);index.push(keep.get(i))}
  }
  const n=keep.size,g=new T.BufferGeometry,si=new Uint16Array(n*4),sw=new Float32Array(n*4),col=new Float32Array(n*3),p=V(),c=new T.Color;
  for(const k of['position','normal','uv','mk']){
    const a=from.attributes[k],o=new Float32Array(n*a.itemSize);
    for(const[i,j]of keep)for(let e=0;e<a.itemSize;e++)o[j*a.itemSize+e]=a.getComponent(i,e)*(k=='position'?size:1);
    g.setAttribute(k,new T.BufferAttribute(o,a.itemSize))
  }
  for(const[i,j]of keep){
    const w=new Map;
    p.fromBufferAttribute(P,i).multiplyScalar(size);
    let hand=0;
    for(let e=0;e<4;e++){
      const k=Wt.getComponent(i,e),b=bones[I.getComponent(i,e)].name;
      if(!k)continue;
      if(/Hand|Finger/.test(b))hand+=k;
      for(const[to,q]of names[b]?names[b](p,k):[[root,k]])w.set(to,(w.get(to)||0)+q)
    }
    const top=[...w].sort((a,b)=>b[1]-a[1]).slice(0,4),sum=top.reduce((a,b)=>a+b[1],0);
    top.forEach(([b,k],e)=>{si[j*4+e]=b;sw[j*4+e]=k/sum});
    c.setRGB(1,1,1);
    if(tint)tint(c,p,hand);
    c.toArray(col,j*3)
  }
  g.setAttribute('skinIndex',new T.BufferAttribute(si,4));
  g.setAttribute('skinWeight',new T.BufferAttribute(sw,4));
  g.setAttribute('color',new T.BufferAttribute(col,3));
  g.setIndex(index);
  // the face's changes, all of them nothing: without them this would be another effect to prepare
  const none=new Float32Array(n*3);
  g.morphTargetsRelative=true;
  g.morphAttributes.position=from.morphAttributes.position.map(()=>new T.BufferAttribute(none,3));
  const o=new T.Group,list=Array.from({length:count},()=>new T.Bone),s=new T.SkinnedMesh(g,rig.body.material[1]);
  o.add(...list,s);
  s.bind(new T.Skeleton(list,list.map(()=>new T.Matrix4)),new T.Matrix4);
  s.frustumCulled=false;
  s.castShadow=s.receiveShadow=true;
  o.bones=list;
  o.skin=s;
  o.visible=false;
  return o
}
const spot=(rig,n,size)=>{const v=V();rig.j[n].getWorldPosition(v);return rig.g.worldToLocal(v).multiplyScalar(size)};
const back=m=>m.clone().invert();
const set=(b,m)=>m.decompose(b.position,b.quaternion,one);
// shoulder, elbow and wrist (or hip, knee and ankle): where the middle one goes. Leaves it in E and the way it points in D
function middle(root,end,bend,a,b){
  W.subVectors(end,root);
  const d=Math.min(W.length(),a+b-.004),x=(d*d+a*a-b*b)/(2*d);
  W.normalize();
  D.copy(bend).addScaledVector(W,-bend.dot(W)).normalize();
  E.copy(root).addScaledVector(W,x).addScaledVector(D,Math.sqrt(Math.max(0,a*a-x*x)));
  W.multiplyScalar(d).add(root)
}

/* ---- an arm ---- side 1 is your left. Bones: 0 upper arm, 1 to 3 the forearm, which twists with the hand, 4 the hand, 5 and on the fingers */
const MORE=.15,JOINTS=[[1,11,12],[2,21,22],[3,31,32],[4,41,42],[0,'01','02']];
function arm(rig,side,own){
  const e=side>0?'L_':'R_',at=n=>spot(rig,e+n,1),S=at('UpperArm'),L=at('Forearm'),H=at('Hand'),fore=V().subVectors(H,L),len=fore.length();
  rig.g.updateMatrixWorld(true);
  const names={UpperArm:(p,k)=>[[0,k]],Hand:(p,k)=>[[4,k]],Forearm:(p,k)=>{
    const t=cl(A.subVectors(p,L).dot(fore)/len/len,0,1)*2,i=Math.min(1,Math.floor(t));
    return[[1+i,k*(1-t+i)],[2+i,k*(t-i)]]
  }};
  JOINTS.forEach((q,i)=>q.forEach((n,j)=>names['Finger'+n]=(p,k)=>[[5+i*3+j,k]]));
  for(const n in names){names[e+n]=names[n];delete names[n]}
  // white shirt, not Jerry's blue one, and somewhat younger hands
  const o=cut(rig,names,0,20,(c,p,hand)=>hand>.5?c.setRGB(1.02,.98,.96):c.setRGB(1.42,1.16,.98),1,p=>p.x*side>.165&&p.y>1.33,own&&(i=>{ // Jerry's own hand stays behind when there is a better one
    const q=rig.body.geometry.attributes;
    let k=0;
    if(A.fromBufferAttribute(q.position,i).sub(L).dot(fore)/len/len>.78)return true; // the new cuff begins here
    for(let e=0;e<4;e++)if(/Hand|Finger/.test(rig.body.skeleton.bones[q.skinIndex.getComponent(i,e)].name))k+=q.skinWeight.getComponent(i,e);
    return k>.6
  })); // with the whole shoulder, so it never looks hollow
  // a longer sleeve above the elbow, so that its open end stays behind you
  const PS=o.skin.geometry.attributes.position,back1=V().subVectors(S,L),long=back1.length();
  back1.normalize();
  for(let i=0;i<PS.count;i++){
    const t=A.fromBufferAttribute(PS,i).sub(L).dot(back1)/long;
    if(t>.15){A.add(L).addScaledVector(back1,MORE*ss(.15,1.1,t));PS.setXYZ(i,A.x,A.y,A.z)}
  }
  S.addScaledVector(back1,MORE);
  // stronger arms than Jerry's (Tyler, Dec 30 2026): every corner goes out from the middle of the arm, a little less at the wrist
  if(own)for(let i=0;i<PS.count;i++){
    A.fromBufferAttribute(PS,i);
    const near=(p,q)=>{const d=V().subVectors(q,p);return V().copy(p).addScaledVector(d,cl(B.subVectors(A,p).dot(d)/d.lengthSq(),0,1))},u=near(S,L),f=near(L,H),c=u.distanceTo(A)<f.distanceTo(A)?u:f;
    A.sub(c).multiplyScalar(1.2-.1*cl(1-c.distanceTo(H)/len,0,1)).add(c);
    PS.setXYZ(i,A.x,A.y,A.z)
  }
  // the hand: z to the knuckles, y out of the palm, x to the thumb for a left hand
  const K=JOINTS.map(q=>q.map(n=>at('Finger'+n))),mid=V().add(K[0][0]).add(K[1][0]).add(K[2][0]).add(K[3][0]).multiplyScalar(.25).sub(H).normalize();
  const palm=V().crossVectors(mid,V().subVectors(K[0][0],K[3][0])).normalize().multiplyScalar(side);
  const F=frame(new T.Matrix4,H,mid,palm),Fi=back(F),turn=new T.Quaternion().setFromRotationMatrix(F),un=turn.clone().invert();
  // where each part of a finger points as modelled, seen from the hand. The tip is the corner of the skin furthest along
  const P=o.skin.geometry.attributes.position,SI=o.skin.geometry.attributes.skinIndex,tip=JOINTS.map((q,i)=>{
    const dir=V().subVectors(K[i][2],K[i][1]).normalize(),v=V(),b=K[i][2].clone();
    let far=0;
    for(let j=0;j<P.count;j++)if(SI.getX(j)==5+i*3+2){const d=v.fromBufferAttribute(P,j).sub(K[i][2]).dot(dir);if(d>far){far=d;b.copy(v).add(K[i][2])}}
    return b
  });
  const lies=K.map((q,i)=>q.map((p,j)=>V().subVectors(j<2?q[j+1]:tip[i],p).normalize().applyQuaternion(un)));
  // the bone straight from a hold: every part is turned from where it pointed to where it should
  const now=K.map(q=>q.map(()=>new T.Quaternion)),goal=K.map(q=>q.map(()=>new T.Quaternion));
  const aim=(h,out)=>K.forEach((q,i)=>{
    let a=0;
    q.forEach((p,j)=>{
      if(i<4){a+=h.f[i][j]*PI/180;const w=side*h.w[i]*PI/180;A.set(Math.sin(w)*Math.cos(a),Math.sin(a),Math.cos(w)*Math.cos(a))}else A.set(side*h.t[j][0],h.t[j][1],h.t[j][2]).normalize();
      out[i][j].setFromUnitVectors(lies[i][j],A)
    })
  });
  aim(HOLDS.flat,now);
  aim(HOLDS.flat,goal);
  let name='flat';
  if(own)o.add(own);
  o.hold=n=>{if(own)own.hold(n);if(n!=name){name=n;aim(HOLDS[n],goal)}};
  o.squeeze=k=>{if(own)own.squeeze(k);for(let i=0;i<5;i++)for(let j=0;j<3;j++)now[i][j].slerp(goal[i][j],k)};
  // the arm, as modelled
  middle(S,H,V(0,0,-1),S.distanceTo(L),len);
  D.subVectors(L,S).addScaledVector(W.subVectors(H,S).normalize(),-A.subVectors(L,S).dot(W)).normalize();
  const U=back(frame(new T.Matrix4,S,A.subVectors(L,S),D)),G0=back(frame(new T.Matrix4,L,fore,D));
  // which way the hand is turned, carried back along the bend of the wrist to the forearm
  const turned=(q,f)=>B.set(0,1,0).applyQuaternion(q).applyQuaternion(qa.setFromUnitVectors(A.set(0,0,1).applyQuaternion(q),Z.copy(f).normalize()));
  const G1=back(frame(new T.Matrix4,L,fore,turned(turn,fore))),up=S.distanceTo(L),f=V(),fq=[qb.clone(),qb.clone()],r=new T.Quaternion,s=new T.Quaternion;
  const pose=(root,end,q,bend)=>{
    middle(root,end,bend,up,len);
    set(o.bones[0],frame(M,root,A.subVectors(E,root),D).multiply(U));
    f.subVectors(W,E);
    const near=o.bones[1],last=o.bones[3],half=o.bones[2];
    set(near,frame(M,E,f,D).multiply(G0));
    frame(M,E,f,turned(q,f));
    if(own)own.place(W,q,r.setFromRotationMatrix(M));
    set(last,M.multiply(G1));
    // cloth can't take much of a turn: what is over 40 degrees starts at the elbow already, or the sleeve closes up and leaves the cuff
    qa.copy(last.quaternion).multiply(qb.copy(near.quaternion).invert());
    f.normalize();
    const turns=2*Math.atan2(qa.x*f.x+qa.y*f.y+qa.z*f.z,qa.w),t=turns>PI?turns-PI*2:turns<-PI?turns+PI*2:turns;
    near.quaternion.premultiply(qa.setFromAxisAngle(f,t-cl(t,-.7,.7)));
    near.position.copy(L).applyQuaternion(near.quaternion).negate().add(E);
    half.quaternion.copy(near.quaternion).slerp(last.quaternion,.5);
    half.position.copy(L).applyQuaternion(half.quaternion).negate().add(E);
    set(o.bones[4],M.compose(W,q,one).multiply(Fi));
    // the fingers hang on the hand, one part on the next
    for(let i=0;i<5;i++){
      let p=o.bones[4];
      for(let j=0;j<3;j++){
        const b=o.bones[5+i*3+j],k=K[i][j];
        r.copy(turn).multiply(now[i][j]).multiply(un); // as if the person's own hand had moved
        b.quaternion.copy(o.bones[4].quaternion).multiply(r);
        b.position.copy(k).applyQuaternion(p.quaternion).add(p.position).sub(A.copy(k).applyQuaternion(b.quaternion));
        p=b
      }
    }
  };
  o.pose=pose;
  // from the wrist to where the fingers begin
  o.palm=K[1][0].distanceTo(H);
  o.reach=up+len;
  return o
}

/* ---- a leg ---- the right one, somewhat longer than Jerry's. Bones: 0 thigh, 1 shin, 2 shoe. The shoe's z is its sole, y its toes */
const TALL=1.12;
function leg(rig){
  rig.g.updateMatrixWorld(true);
  const at=n=>spot(rig,'R_'+n,TALL),S=at('Thigh'),L=at('Calf'),H=at('Foot'),own=n=>(p,k)=>[[n,k]];
  const o=cut(rig,{R_Thigh:own(0),R_Calf:own(1),R_Foot:own(2),R_Toe0:own(2)},0,3,null,TALL,p=>p.x<-.02&&p.y<.94&&p.y>.6);
  const P=o.skin.geometry.attributes.position,up=V().subVectors(S,L).normalize(),long=S.distanceTo(L);
  for(let i=0;i<P.count;i++){ // the open end stays out of sight
    const t=A.fromBufferAttribute(P,i).sub(L).dot(up)/long;
    if(t>.4){A.add(L).addScaledVector(up,.16*ss(.4,1.1,t));P.setXYZ(i,A.x,A.y,A.z)}
  }
  S.addScaledVector(up,.16);
  const a=S.distanceTo(L),b=L.distanceTo(H),toe=V(0,0,1),f=V();
  const I=[back(frame(new T.Matrix4,S,A.subVectors(L,S),toe)),back(frame(new T.Matrix4,L,A.subVectors(H,L),toe)),back(frame(new T.Matrix4,H,A.set(0,-1,0),B.subVectors(at('Toe0'),H).setY(0)))];
  o.pose=(root,end,q,bend)=>{
    middle(f.copy(root).addScaledVector(B.subVectors(end,root).normalize(),-.1),end,bend,a,b);
    set(o.bones[0],frame(M,f,A.subVectors(E,f),D).multiply(I[0]));
    set(o.bones[1],frame(M,E,A.subVectors(W,E),D).multiply(I[1]));
    set(o.bones[2],M.compose(W,q,one).multiply(I[2]))
  };
  return o
}
return{arm,leg,HOLDS}
})();
