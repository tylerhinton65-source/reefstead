/* Your own hands, up close: one bare, one in a glove (Tyler, Dec 30 2026: "maybe we can draw some realistic hands").
   The shape and the skin are in people/hands.js (public domain, see there), fetched on the first HANDKIT.get(). They are painted like the
   people in js/game/cast.js, so there is no new effect to prepare. HANDKIT.off=1 brings the old hands back everywhere.
   HANDKIT.get() is 0 while loading, 1 when they are there, -1 when they can't be loaded.
   HANDKIT.mk(side,{glove,size}) gives a hand; side 1 is your left. In its own space it points to +z, the palm faces +y, the wrist is at 0.
     place(p,q)      where the wrist is and how the hand is turned
     hold(name)      how the fingers should lie (HOLDS in js/sleeves.js), squeeze(k) goes part of the way there, 1 all of it
     blend(a,b,k)    between two of those, for hands that keep moving
   Load after sleeves.js. One global: HANDKIT. */
const HANDKIT=(()=>{
const T=THREE,PI=Math.PI,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),VERSION=1;
const FINGERS=['Index','Middle','Ring','Little'].map(f=>[f+'_Proximal',f+'_Intermediate',f+'_Distal',f+'_Tip']).concat([['Thumb_Metacarpal','Thumb_Proximal','Thumb_Distal','Thumb_Tip']]);
let src=null,all=null,mats=null,state=0;
function get(){
  if(K.off)return-1;
  if(!src){
    src=document.createElement('script');
    src.src='people/hands.js?v='+VERSION;
    src.onerror=()=>state=-1;
    document.head.append(src)
  }
  return state
}
function unpack(q){
  const b=CAST.bytes(q.d),n=q.n;
  let at=0;
  const take=(A,k)=>{const r=new A(b,at,k);at+=Math.ceil(r.byteLength/4)*4;return r};
  return{n,p:Float32Array.from(take(Int16Array,n*3),x=>x/100000),nr:Float32Array.from(take(Int8Array,n*3),x=>x/127),uv:new Float32Array(take(Float32Array,n*2)),
    si:Uint16Array.from(take(Uint8Array,n*4)),sw:new Uint8Array(take(Uint8Array,n*4)),i:Uint16Array.from(take(Uint16Array,q.i)),j:q.j}
}
function got(q){
  const N=['skin','skinN','glove','gloveN','weave','weaveN'];
  Promise.all(N.map(k=>CAST.picture(q.pics[k],!/N$/.test(k)))).then(P=>{
    all={bare:unpack(q.bare),glove:unpack(q.glove)};
    mats={bare:CAST.paint(P[0],P[1]),glove:CAST.paint(P[2],P[3]),weave:CAST.paint(P[4],P[5])};
    for(const t of[P[4],P[5]])t.wrapS=t.wrapT=T.RepeatWrapping;
    mats.bare.normalScale.setScalar(.26);
    mats.glove.normalScale.setScalar(.8);
    mats.weave.normalScale.setScalar(.7);
    state=1
  },()=>state=-1)
}
const X=V(),Y=V(),Z=V(),A=V(),M=new T.Matrix4,r=new T.Quaternion,one=V(1,1,1);
const none=new Map; // the people's effect also moves faces: a hand has none, but has to say so
function still(n){
  if(!none.has(n))none.set(n,new T.BufferAttribute(new Float32Array(n*3),3));
  return Array(8).fill(none.get(n))
}
/* Rings along a line, from the wrist up the arm: at(t) gives where each is and which way its sides point */
function along(pts){
  const cv=new T.CatmullRomCurve3(pts,false,'centripetal'),p=V(),t=V(),u=V(),v=V();
  return{len:cv.getLength(),at(k,up){
    cv.getPointAt(k,p);
    cv.getTangentAt(k,t);
    u.copy(up).addScaledVector(t,-up.dot(t)).normalize();
    v.crossVectors(t,u);
    return{p,t,u,v}
  }}
}
const ss=(a,b,x)=>{x=x<a?0:x>b?1:(x-a)/(b-a);return x*x*(3-2*x)};
// the open end of the wrist: its corners in order, round and round
function rim(ix,pos){
  const same=new Map,key=i=>pos.slice(i*3,i*3+3).map(x=>x.toFixed(5)).join(),id=i=>{const k=key(i);if(!same.has(k))same.set(k,i);return same.get(k)},E=new Map;
  for(let i=0;i<ix.length;i+=3)for(let j=0;j<3;j++){
    const a=id(ix[i+j]),b=id(ix[i+(j+1)%3]),k=b+'_'+a;
    if(E.has(k))E.delete(k);else E.set(a+'_'+b,[a,b])
  }
  const next=new Map([...E.values()]);
  let best=[];
  while(next.size){
    const L=[];
    let a=next.keys().next().value;
    while(next.has(a)){L.push(a);const b=next.get(a);next.delete(a);a=b}
    const low=L.reduce((m,i)=>m+pos[i*3+2],0)/L.length;
    if(L.length>9&&!(low>best.low)){best=L;best.low=low} // the lowest one: nails have edges too
  }
  return best
}
/* tint(c,p): the color at a corner, with p seen from the hand (its own space, for a left hand) */
function mk(side,o={}){
  const kind=o.glove?'glove':'bare',s=all[kind],size=o.size||1,n=s.n,p=s.p.slice(),nr=s.nr.slice();
  for(let i=0;i<n;i++){
    p[i*3]*=size*side;p[i*3+1]*=size;p[i*3+2]*=size;
    nr[i*3]*=side
  }
  const ix=s.i.slice();
  if(side<0)for(let i=0;i<ix.length;i+=3){const t=ix[i];ix[i]=ix[i+1];ix[i+1]=t}
  const at=k=>V(...s.j[k]).multiply(A.set(side,1,1)).multiplyScalar(size);
  const J=FINGERS.map(q=>q.map(at)),H=at('Wrist'),mid=V();
  for(let i=0;i<4;i++)mid.addScaledVector(J[i][0],.25);
  mid.sub(H).normalize();
  // the hand's own space: z to the knuckles, y out of the palm
  const palm=V().crossVectors(mid,V().subVectors(J[0][0],J[3][0])).multiplyScalar(side);
  Z.copy(mid);
  X.crossVectors(palm,Z).normalize();
  Y.crossVectors(Z,X);
  const own=new T.Matrix4().makeBasis(X,Y,Z).setPosition(H).invert();
  // everything is kept in that space from here on
  const P=new T.BufferAttribute(p,3),Nr=new T.BufferAttribute(nr,3);
  P.applyMatrix4(own);
  for(let i=0;i<n;i++)A.fromBufferAttribute(Nr,i).transformDirection(own).toArray(nr,i*3);
  for(const q of J)for(const v of q)v.applyMatrix4(own);
  if(o.arm)return longer(side,o,kind,{p,nr,ix,J});
  return build(side,o,kind,{p,nr,ix,J,uv:s.uv,si:s.si,sw:s.sw})
}
/* the same hand with skin going on up the arm. arm: {pts: a line from the wrist on, in the hand's own space and as big as it is, wide(t,a): how thick} */
function longer(side,o,kind,h){
  const s=all[kind],R=rim(h.ix,h.p),L=along(o.arm.pts),rings=o.arm.rings||26,p=[...h.p],uv=[...s.uv],si=[...s.si],sw=[...s.sw],ix=[...h.ix];
  const up=V(0,1,0),mid=V(),q=V(),m=R.length;
  for(const i of R)mid.add(A.fromArray(h.p,i*3));
  mid.divideScalar(m);
  // twice as many corners as the hand has there, and the arm's own piece of the picture (tools/hands/pack.py): u from its back to the inside
  const E=R.flatMap((i,j)=>[V().fromArray(h.p,i*3),V().fromArray(h.p,i*3).add(A.fromArray(h.p,R[(j+1)%m]*3)).multiplyScalar(.5)]),ring=[];
  for(let r=0;r<=rings;r++){
    const t=(r/rings)**1.25,f=L.at(t,up),row=[],d=t*L.len,go=ss(0,.07,d),hand=Math.round(255*(1-ss(0,o.arm.bend||.06,d)));
    for(const e of E){
      A.copy(e).sub(mid);
      const x=A.dot(f.v),y=A.dot(f.u),a=Math.atan2(y,x),k=Math.hypot(x,y)*(1-go)+o.arm.wide(t,a)*go;
      if(r)q.copy(f.p).addScaledVector(mid,1-go).addScaledVector(f.v,Math.cos(a)*k).addScaledVector(f.u,Math.sin(a)*k);else q.copy(e);
      row.push(p.length/3);
      p.push(q.x,q.y,q.z);
      uv.push((664+342*Math.acos(-Math.sin(a))/PI)/1024,1-(284+692*t)/1024);
      si.push(0,16,0,0);
      sw.push(hand,255-hand,0,0)
    }
    ring.push(row)
  }
  for(let r=0;r<rings;r++)for(let j=0,n=E.length;j<n;j++){
    const a=ring[r][j],b=ring[r][(j+1)%n],c=ring[r+1][j],d=ring[r+1][(j+1)%n];
    ix.push(b,a,c,b,c,d)
  }
  // smooth across the seam: corners in the same place share how they catch the light
  const g=new T.BufferGeometry;
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setIndex(ix);
  g.computeVertexNormals();
  const nr=g.attributes.normal.array,by=new Map;
  for(let i=0;i<p.length/3;i++){
    const k=p.slice(i*3,i*3+3).map(x=>x.toFixed(5)).join(),v=by.get(k)||[0,0,0];
    for(let e=0;e<3;e++)v[e]+=nr[i*3+e];
    v.push(i);
    by.set(k,v)
  }
  for(const v of by.values()){const l=Math.hypot(v[0],v[1],v[2])||1;for(const i of v.slice(3))for(let e=0;e<3;e++)nr[i*3+e]=v[e]/l}
  // the corners in between, on the seam itself, take after their neighbors
  ring[0].forEach((i,j)=>{
    if(j%2)A.fromArray(nr,ring[0][j-1]*3).add(X.fromArray(nr,ring[0][(j+1)%E.length]*3)).normalize().toArray(nr,i*3)
  });
  return build(side,o,kind,{p:Float32Array.from(p),nr,ix:Uint16Array.from(ix),J:h.J,uv:Float32Array.from(uv),si:Uint16Array.from(si),sw:Uint8Array.from(sw)})
}
function build(side,o,kind,{p,nr,ix,J,uv,si,sw}){
  const g=new T.BufferGeometry,n=p.length/3,size=o.size||1,P=new T.BufferAttribute(p,3),Nr=new T.BufferAttribute(nr,3);
  const col=new Float32Array(n*3).fill(1),mark=new Float32Array(n*3),c=new T.Color;
  for(let i=0;i<n;i++)mark[i*3+1]=o.glove?60:61;
  if(o.tint)for(let i=0;i<n;i++){
    c.setRGB(1,1,1);
    A.fromBufferAttribute(P,i).multiplyScalar(1/size);
    A.x*=side;
    o.tint(c,A);
    c.toArray(col,i*3)
  }
  g.setAttribute('position',P);
  g.setAttribute('normal',Nr);
  g.setAttribute('uv',new T.BufferAttribute(uv,2));
  g.setAttribute('skinIndex',new T.BufferAttribute(si,4));
  g.setAttribute('skinWeight',new T.BufferAttribute(sw,4,true));
  g.setAttribute('color',new T.BufferAttribute(col,3));
  g.setAttribute('mk',new T.BufferAttribute(mark,3));
  g.setIndex(new T.BufferAttribute(ix,1));
  g.morphTargetsRelative=true;
  g.morphAttributes.position=still(n);
  const bones=Array.from({length:17},()=>new T.Bone),m=new T.SkinnedMesh(g,mats[kind]),e=new T.Group;
  e.add(...bones,m);
  m.bind(new T.Skeleton(bones,bones.map(()=>new T.Matrix4)),new T.Matrix4);
  m.frustumCulled=false;
  m.castShadow=m.receiveShadow=true;
  const lies=J.map(q=>[0,1,2].map(j=>V().subVectors(q[j+1],q[j]).normalize()));
  const now=J.map(()=>[0,1,2].map(()=>new T.Quaternion)),goal=J.map(()=>[0,1,2].map(()=>new T.Quaternion));
  const aim=(h,out,b=h,k=0)=>{
    const mix=(x,y)=>x+(y-x)*k;
    for(let i=0;i<5;i++){
      let a=0;
      for(let j=0;j<3;j++){
        if(i<4){
          a+=mix(h.f[i][j],b.f[i][j])*PI/180;
          const w=side*mix(h.w[i],b.w[i])*PI/180;
          A.set(Math.sin(w)*Math.cos(a),Math.sin(a),Math.cos(w)*Math.cos(a))
        }else A.set(side*mix(h.t[j][0],b.t[j][0]),mix(h.t[j][1],b.t[j][1]),mix(h.t[j][2],b.t[j][2])).normalize();
        out[i][j].setFromUnitVectors(lies[i][j],A)
      }
    }
  };
  const HOLDS=SLEEVES.HOLDS;
  aim(HOLDS.flat,now);
  aim(HOLDS.flat,goal);
  let name='flat';
  e.hold=n=>{if(n!=name){name=n;aim(HOLDS[n],goal)}};
  e.squeeze=k=>{for(let i=0;i<5;i++)for(let j=0;j<3;j++)now[i][j].slerp(goal[i][j],k)};
  e.blend=(a,b,k)=>{name='';aim(HOLDS[a],now,HOLDS[b],k)};
  const root=bones[0];
  // fore: how the forearm is turned, for a hand with an arm
  e.place=(p,q,fore=q)=>{
    root.position.copy(p);
    root.quaternion.copy(q);
    bones[16].position.copy(p);
    bones[16].quaternion.copy(fore);
    for(let i=0;i<5;i++){
      let up=root;
      for(let j=0;j<3;j++){
        const b=bones[1+i*3+j],k=J[i][j];
        b.quaternion.copy(q).multiply(now[i][j]);
        b.position.copy(k).applyQuaternion(up.quaternion).add(up.position).sub(A.copy(k).applyQuaternion(b.quaternion));
        up=b
      }
    }
  };
  e.palm=J[1][0].length();
  e.skin=m;
  return e
}
/* A sleeve, or anything else round an arm. o: pts, a line. from, to: which part of it. wide(t,a): how thick, tint(c,t,a): its color.
   It is painted like the hands, with the weave of a wetsuit */
function sleeve(o){
  const L=along(o.pts),n=o.rings||90,m=o.round||40,p=[],uv=[],col=[],ix=[],c=new T.Color,up=o.up||V(0,1,0),t0=o.from||0,t1=o.to||1,q=V();
  for(let i=0;i<=n;i++){
    const t=t0+(t1-t0)*i/n,f=L.at(t,up);
    for(let j=0;j<=m;j++){
      const a=j/m*PI*2,r=o.wide(t,a);
      q.copy(f.p).addScaledVector(f.v,Math.cos(a)*r).addScaledVector(f.u,Math.sin(a)*r);
      p.push(q.x,q.y,q.z);
      uv.push(j/m*(o.times||2),t*L.len/.12);
      c.setRGB(1,1,1);
      o.tint(c,t,a);
      col.push(c.r,c.g,c.b);
      if(i<n&&j<m){const b=i*(m+1)+j;ix.push(b,b+m+1,b+1,b+1,b+m+1,b+m+2)}
    }
  }
  const g=new T.BufferGeometry,N=p.length/3;
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setIndex(ix);
  g.computeVertexNormals();
  const nr=g.attributes.normal.array;
  for(let i=0;i<=n;i++)for(let e=0;e<3;e++){const a=i*(m+1)*3+e,b=a+m*3,v=(nr[a]+nr[b])/2;nr[a]=nr[b]=v}
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setAttribute('color',new T.Float32BufferAttribute(col,3));
  g.setAttribute('mk',new T.BufferAttribute(new Float32Array(N*3).map((_,i)=>i%3==1?60:0),3));
  g.setAttribute('skinIndex',new T.BufferAttribute(new Uint16Array(N*4),4));
  g.setAttribute('skinWeight',new T.BufferAttribute(new Float32Array(N*4).map((_,i)=>i%4?0:1),4));
  g.morphTargetsRelative=true;
  g.morphAttributes.position=still(N);
  const s=new T.SkinnedMesh(g,mats.weave),b=new T.Bone,e=new T.Group;
  e.add(b,s);
  s.bind(new T.Skeleton([b],[new T.Matrix4]),new T.Matrix4);
  s.frustumCulled=false;
  s.castShadow=s.receiveShadow=true;
  return e
}
// a bare hand with its wrist in a buttoned shirt cuff, for the office. The cuff hides where the sleeve ends (js/sleeves.js)
function shirt(side){
  const back=[V(),V(0,0,-.05),V(0,0,-.11)],h=mk(side,{size:1.03,arm:{rings:10,bend:.028,pts:back,wide:()=>.0265}}),white=new T.Color('#cfdfec').multiplyScalar(1.05),shade=new T.Color('#9db2c4'),button=new T.Color('#f6f3ea');
  const cuff=sleeve({pts:[V(0,-.001,.02),V(0,0,-.05),V(0,0,-.1)],rings:46,round:44,times:3,up:V(0,1,0),
    // turned over at the front, a hem, and a little slack
    wide:(t,a)=>(.0378+.0042*ss(0,1,t))*(1+.05*Math.cos(a*2+.4)+.012*Math.sin(a*3+1))-(t<.05?.0052*(1-ss(0,.05,t)):0)-(t>.93?.004*ss(.93,1,t):0)+(Math.abs(t-.11)<.012?-.0006:0),
    tint:(c,t,a)=>{
      c.copy(white);
      if(Math.abs(t-.11)<.012||Math.abs(t-.87)<.014)c.lerp(shade,.6);
      const x=(a-(side>0?5.3:4.1))*.034,y=(t-.42)*.12,d=Math.hypot(x,y);
      if(x>-.012&&x<-.009)c.lerp(shade,.8);
      if(d<.0052)c.copy(d<.0016||d>.0044?shade:button)
    }});
  h.add(cuff);
  const place=h.place;
  h.place=(p,q,fore=q)=>{
    place(p,q,fore);
    cuff.position.copy(p);
    cuff.quaternion.copy(fore)
  };
  return h
}
const K={shirt,get,got,mk,sleeve,ss,off:0};
return K
})();
