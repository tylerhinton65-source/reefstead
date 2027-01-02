/* ---------- Where the coral gardens are (gardens.js grows them) ---------- */
const GARDENS=[
  // where, how wide, the colours that go together, one that stands out
  {x:34,z:-74,r:11,c:['#ff7f9f','#ff9d6c','#ffd07a'],pop:'#8f7bf0'},
  {x:32,z:56,r:9,c:['#b58cff','#ff7fb8','#6fb6f0'],pop:'#ffc24d'},
  {x:-32,z:78,r:10,c:['#58d3b4','#5fc0e6','#a8dc7a'],pop:'#ff7f6a'},
  {x:-94,z:62,r:12,c:['#ffb14d','#ff6f7f','#e86fd0'],pop:'#5fd0e6'},
  {x:-14,z:-98,r:11,c:['#8f8bf5','#5fd0e6','#d99bff'],pop:'#ff9d5c'},
  {x:92,z:20,r:11,c:['#ff6f8f','#c78bff','#ffc070'],pop:'#58d3a4'}
];
// 1 in calm sea floor, 0 inside a garden, where sand shows instead of grass
const gardenBare=(x,z)=>{
  let v=1;
  for(const o of GARDENS)v*=ss(o.r*.85,o.r*1.12,Math.hypot(x-o.x,z-o.z)+(noise(x*.35,z*.35)-.5)*3);
  return v
};
{
  const bare0=PLACES.bare;
  PLACES.bare=(x,z)=>bare0(x,z)*gardenBare(x,z)
}
/* ---------- Seafloor mesh and wild reef ---------- */
{const S=320,N=200,g=new T.PlaneGeometry(S,S,N,N).rotateX(-PI/2),p=g.attributes.position,c=[],sand=col('#e6d6b0'),san2=col('#c4ab82'),rock=col('#54707a'),deep=col('#3b6f86'),k=new T.Color;
 for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),y=H(x,z),sl=Math.hypot(H(x+1.5,z)-y,H(x,z+1.5)-y)/1.5;p.setY(i,y+(noise(x*.6,z*.6)-.5)*.25);
  k.copy(sand).lerp(san2,ss(.35,.7,fbm(x*.09,z*.09))).lerp(rock,ss(.42,.85,sl)).lerp(deep,ss(-16,-34,y)*.8);
  const plain=k.clone();
  WILDS.turf(k,x,z,y,sl).lerp(plain,1-gardenBare(x,z)*DEPOSITS.bare(x,z));
  c.push(k.r,k.g,k.b)}
 g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setAttribute('mk',new T.Float32BufferAttribute(Array.from({length:p.count*3},(_,i)=>i%3==1?27:0),3));
 g.attributes.uv.array.fill(0); // no ember or deep in the home reef
 {const q=g.index.array;for(let i=0;i<q.length;i+=6){const a=q[i],c=q[i+1],b=q[i+2],d=q[i+4];if(Math.abs(p.getY(a)-p.getY(d))<Math.abs(p.getY(b)-p.getY(c)))q.set([a,c,d,a,d,b],i)}} // no saw teeth
 g.computeVertexNormals();
 for(let i=0;i<p.count;i++)ground2.d[i*2]=p.getY(i);const m=new T.Mesh(g,mRock);m.receiveShadow=true;scene.add(m)
  // a wall hanging from the outer edge, like the one round the squares of the wide sea: that ground is drawn a bit lower
  // on sharp drops, and you could see through the slit between the two
  const h=new T.BufferGeometry,A={},n=N+1,ix=[];
  for(const k of['position','normal','color','mk','uv'])A[k]=[];
  for(const[from,step]of[[0,1],[n*N,1],[0,n],[N,n]])for(let i=0;i<n;i++){
    const q=from+i*step,v=A.position.length/3;
    for(const low of[0,6])for(const k in A){
      const b=g.attributes[k],w=b.itemSize;
      for(let e=0;e<w;e++)A[k].push(b.array[q*w+e]-(k=='position'&&e==1?low:0))
    }
    if(i<N)ix.push(v,v+1,v+2,v+2,v+1,v+3,v,v+2,v+1,v+2,v+3,v+1) // seen from both sides
  }
  for(const k in A)h.setAttribute(k,new T.Float32BufferAttribute(A[k],g.attributes[k].itemSize));
  h.setIndex(ix);
  const edge=new T.Mesh(h,mRock);
  edge.receiveShadow=true;
  scene.add(edge)
}
// The height of the sand as it is drawn: H plus small bumps, up to 12 cm. Use it for anything that rests on the sand
function sandAt(x,z){
  const{n,d}=ground2,a=(x/320+.5)*(n-1),b=(z/320+.5)*(n-1);
  if(a<0||b<0||a>=n-1||b>=n-1)return H(x,z)+(noise(x*.6,z*.6)-.5)*.25;
  const i=Math.floor(a),j=Math.floor(b),u=a-i,q=(j*n+i)*2,w=n*2;
  return mix(mix(d[q],d[q+2],u),mix(d[q+w],d[q+w+2],u),b-j)
}
// join corners that are exactly the same, so the graphics card works each one out once
const weld=g=>{if(g.index)return g;
const A=Object.entries(g.attributes),n=g.attributes.position.count,seen=new Map,ix=[],keep=[];
for(let i=0;i<n;i++){let j='';for(const[,a]of A)for(let q=0;q<a.itemSize;q++)j+=a.array[i*a.itemSize+q]+',';let v=seen.get(j);if(v==null){seen.set(j,v=keep.length);keep.push(i)}ix.push(v)}
 const o=new T.BufferGeometry;
 for(const[k,a]of A)o.setAttribute(k,new T.Float32BufferAttribute(keep.flatMap(i=>Array.from(a.array.slice(i*a.itemSize,(i+1)*a.itemSize))),a.itemSize));
 o.setIndex(ix);
 return o};
const decor=[],O=new T.Object3D;
// Plants are split into tiles so anything off screen or far away costs nothing.
function scatter(geo,mat,n,cond,size,cols,cast,see=260,hi,every=1){ // every=3 keeps one in three without moving anything else
  const cells={};let guard=0,c=0;
  while(c<n&&guard++<n*60){
    const x=(rnd()-.5)*250,z=(rnd()-.5)*250,y=H(x,z);
    if(!cond(x,z,undug(x,z)))continue;
    c++;
    const o={x,y,z,s:size[0]+rnd()*rnd()*(size[1]-size[0]),r:rnd()*6.3,c:col(cols[rnd()*cols.length|0])};
    if(c%every==0)(cells[Math.floor(x/38)+','+Math.floor(z/38)]||=[]).push(o)
  }
  geo.computeBoundingSphere();const gr=geo.boundingSphere.radius+geo.boundingSphere.center.length();
  for(const k in cells){
    const L=cells[k],im=new T.InstancedMesh(geo,mat,L.length),b=new T.Box3;
    L.forEach((o,i)=>{im.setColorAt(i,o.c);b.expandByPoint(va0.set(o.x,o.y,o.z))});
    im.boundingSphere=b.getBoundingSphere(new T.Sphere);
    im.boundingSphere.radius+=gr*size[1]+1;
    im.castShadow=!!cast;
    im.receiveShadow=true;
    scene.add(im);
    let hm=null;
    if(hi){
      hm=new T.InstancedMesh(hi,mat,L.length);
      hm.instanceColor=im.instanceColor;
      hm.instanceMatrix=im.instanceMatrix;
      hm.boundingSphere=im.boundingSphere;
      hm.receiveShadow=true;
      hm.visible=false;
      scene.add(hm)
    }
    decor.push({im,L,see,hi:hm})
  }}
const va0=new T.Vector3;
// corals that rocklife.js also grows on the rocks: [far model, near model, colours]
// Half of the single corals are left out: they grow in the gardens instead (gardens.js)
// The boulders on the building ground round the boat stay small, so there is room for a huge base (Tyler, Dec 31 2026)
const openGround=(x,z)=>Math.hypot(x,z)<90&&H(x,z)>-5;
const lowStones=()=>{
  for(const d of decor)for(const o of d.L)if(o.s>1.5&&openGround(o.x,o.z))o.s=.9+o.s*.09
};
const OLDLOW={}; // the scattered urchins and starfish, settled in rocklife.js
const CORALS=[],keepCoral=()=>{const d=decor.at(-1);CORALS.push([d.im.geometry,d.hi&&d.hi.geometry,d.L.slice(0,9).map(o=>'#'+o.c.getHexString())])};
{const rock=(d,sd)=>{const k=new Kit;k.add(CLIFFS.hew(d,sd,[1.2,.9,1],17,1),'#ffffff',0,null,CLIFFS.ROCK);return weld(k.geo())};
 const RC=['#8b9c9e','#74888d','#9ba6a0','#98907f'];
 scatter(rock(5,5),mRock,110,(x,z)=>Math.hypot(x,z)>30&&(fbm(x*.05,z*.05)>.52||rnd()<.05),[1.5,7],RC,1);
 decor.forEach(d=>d.rock=1);
 lowStones();
 scatter(rock(2,9),mRock,420,(x,z)=>fbm(x*.05,z*.05)>.44,[.15,1.3],RC,1,150);
 const kit=(f,d)=>{const k=new Kit;k.dk=d;f(k);return k.geo()},W='#ffffff';let k;
 const stag=lo=>kit(k=>CORALFORMS.stag(k,!lo),10);scatter(stag(1),mRock,260,(x,z,y)=>y>-9&&fbm(x*.06+8,z*.06)>.53,[.5,1.7],[PNK,COR,YEL,'#b58cff','#ff9d6c','#ff5f8a'],1,260,stag(0),2);keepCoral();
 const tubes=n=>kit(k=>CORALFORMS.tubes(k,n>10),10);
 scatter(tubes(8),mRock,200,(x,z)=>fbm(x*.07,z*.07+30)>.55,[.5,1.7],['#5fd0e6','#8f7bf0','#ffb14d','#58d3a4','#e86fd0'],1,230,tubes(20),2);keepCoral();
 const table=n=>kit(k=>CORALFORMS.table(k,[[0,1.3,0,1.5],[.9,2,.4,1.05],[-.7,.8,.6,.95]],n>16?52:14,n>16?8:5),10);
 scatter(table(14),mRock,140,(x,z,y)=>y>-12&&fbm(x*.06+15,z*.06+3)>.56,[.6,1.7],['#d9a45f','#c4738a','#7aa6a0','#b7a24c'],1,260,table(34),2);decor.at(-1).im.geometry.userData.crown='table';
 const fanG=q=>kit(k=>{
  // a branch starts where the one before it ends, and a hair inside it
  // the sheet is cupped and a little wavy: a flat one is only a ragged line when you swim past its edge
  const cup=(x,y)=>.24*x*x+.13*Math.sin(x*2.1+y*1.7)*y-.1*y;
  const fan=(x,y,z,a,l,d)=>{
    const X=x+Math.sin(a)*l,Y=y+Math.cos(a)*l,Z=cup(X,Y)+Math.sin(d*3+a*2)*.09,r=q?.007+.009*d:.02+.018*d;
    k.st([x-Math.sin(a)*r*.6,y-Math.cos(a)*r*.6,z],[X,Y,Z],r,W,q?6:3,.12);
    if(d)for(const e of[-.5,0,.5])fan(X,Y,Z,a+e*(.9+hash(d,e)*.3),l*.7,d-1)
  };
  fan(0,0,0,-.35,.8,q?4:3);
  fan(0,0,0,.35,.8,q?4:3);
  fan(0,0,0,0,.95,q?4:3)},10);
 scatter(fanG(0),mFan,130,(x,z,y)=>fbm(x*.08+40,z*.08)>.58,[.7,1.6],['#ff6fa0','#a56bf0','#ff8a4d','#e8d35a'],1,230,fanG(1),2);keepCoral();
 // a lumpy dome that flares a little at the foot, with a few young ones beside it
 const brain=n=>kit(k=>{
  const dome=(x,y,z,s,sd,m)=>{
   const g=new T.SphereGeometry(1,m,m*.6|0),p=g.attributes.position;
   for(let i=0;i<p.count;i++){
    const X=p.getX(i),Y=p.getY(i),Z=p.getZ(i),a=Math.atan2(X,Z),side=Math.sqrt(Math.max(0,1-Y*Y));
    const lobes=side*(.075*Math.sin(a*3+sd)+.05*Math.sin(a*5+sd*2.3)*(1-Y));
    const f=.9+.2*noise(X*1.5+4+sd,Z*1.5+Y)+lobes,foot=1+.16*ss(.1,-.35,Y)*ss(-1,-.45,Y);
    p.setXYZ(i,X*f*foot,Y*f*.8,Z*f*foot)
   }
   g.computeVertexNormals();
   k.add(g,W,.03,k.m(x,y,z,0,sd,0,s,s,s))
  };
  dome(0,.3,0,1,0,n);
  dome(1.02,.06,.38,.36,2,n*.5|0);
  dome(-.62,.02,.95,.27,4,n*.45|0);
  dome(.3,0,-1.1,.22,5,n*.4|0)
 },9);
 scatter(brain(14),mRock,130,(x,z,y)=>y>-14&&fbm(x*.07+70,z*.07)>.5,[.45,1.9],['#c98f4e','#7fa65a','#b56a7c','#5fa39a','#d8b45a'],1,230,brain(48),2);keepCoral();
 const anem=n=>kit(k=>CORALFORMS.anemone(k,n>16?{n:64,sides:5,rings:7,nu:24}:{n:18,sides:3,rings:4,nu:10,w:.06}),10);
 scatter(anem(16),mAnem,120,(x,z,y)=>y>-16&&fbm(x*.09+22,z*.09+60)>.55,[.7,1.7],['#ff7fb0','#8fe07a','#b98cff','#ffa25c','#6fd8e8'],0,110,anem(70),2);
 k=new Kit;
 k.sp(.3,0,.2,0,'#2a1c33',0,1,.8,1,12);
 for(let i=0;i<70;i++){const y=1-i/70*1.25,r=Math.sqrt(Math.max(0,1-y*y)),a=i*2.4;k.st([Math.sin(a)*r*.25,.2+y*.2,Math.cos(a)*r*.25],[Math.sin(a)*r*.85,.2+y*.75,Math.cos(a)*r*.85],.013,'#4a2a58',3)}
 scatter(OLDLOW.spiny=k.geo(),mRock,110,(x,z,y)=>y>-22&&rnd()<.4,[.4,1],['#ffffff','#ffb3a0','#b0a0ff'],0,55,null,3);
const kelpG=(hi,far)=>kit(k=>{const ns=hi?4:3;
for(let q=0;q<ns;q++){const bx=(hash(q,1)-.5)*1.3,bz=(hash(q,2)-.5)*1.3,h=6.5+hash(q,4)*4.5,P=y=>[bx+Math.sin(y*.5+q*2)*.22,y,bz+Math.cos(y*.42+q)*.22],pts=[];
for(let y=0;y<=h;y+=h/(hi?9:5))pts.push(P(y));
if(far)for(let i=1;i<pts.length;i++)k.st(pts[i-1],pts[i],.04,'#cfc27a',3);else k.pipe(pts,.035,'#cfc27a');
const n=hi?26:13;
for(let i=0;i<n;i++){const t=(i+.7)/n,y=h*Math.pow(t,.9),a=i*2.4+q,L=(1.5+hash(i,q)*.9)*(1-t*.35)*Math.min(1,.45+t*2.2),w=(hi?.17:.21)*L/1.7,o=P(y),S=Math.sin(a),C=Math.cos(a);
if(hi)k.sp(.06,o[0]+S*.09,y+.04,o[2]+C*.09,'#e3d488',.05,.8,1.3,.8,8);
  CREATURES.sheet(k,hi?4:far?1:2,hi?12:far?3:5,(u,v)=>{
    const e=(u-.5)*2,W=w*Math.pow(Math.sin(Math.min(1,v*.94+.06)*PI),.6)*e,r=.1+L*v*.8,up=L*(.62*v-.42*v*v),rf=Math.sin(v*19+i+e)*.045*Math.abs(e)*L*.6;
    return[o[0]+S*r+C*W,y+.04+up+rf+Math.abs(e)*W*0,o[2]+C*r-S*W]
  },(u,v)=>col('#ffffff'),26)}}},0);
 const kelp0=kelpG(0);
 kelp0.userData.far=kelpG(0,1);
 kelp0.userData.far.userData.last=1;
 scatter(kelp0,mKelp,300,(x,z,y)=>y>-24&&Math.hypot(x,z)>24&&fbm(x*.04+20,z*.04)>.55,[.55,1.7],['#6d8f2e','#8a9a34','#4f8038','#a39a3a'],0,260,coarse?null:kelpG(1));
 k=new Kit;for(let i=0;i<9;i++)blade(k,(hash(i,1)-.5)*1.4,0,(hash(i,2)-.5)*1.4,.13,.7+hash(i,4)*.8,i*1.3,'#ffffff');
 scatter(k.geo(),mFarm,1500,(x,z,y)=>y>-20&&fbm(x*.045+60,z*.045)>.5&&rnd()<.8,[.6,1.500],['#6fa844','#4d9150','#92b84e'],0,95);
 k=new Kit;
 for(let i=0;i<5;i++){const a=i/5*2*PI;k.sp(.22,Math.sin(a)*.28,.08,Math.cos(a)*.28,'#ffffff',.05,.5,.35,1.300,8,0,a)}
 k.sp(.17,0,.1,0,'#ffffff',.05,1,.5,1,8);
 scatter(OLDLOW.crude=k.geo(),mRock,150,(x,z,y)=>y>-20&&rnd()<.5,[.7,1.700],[COR,'#ffb14d','#d65a8c'],0,80,null,3)}
// the heaps of sand you gather lie in a little open patch, or tall grass hides them
const sandPatch=(x,z)=>{
  let v=1;
  for(const o of ores.L)if(o.k=='sand'&&!o.wild)v*=ss(1.1,2.4,Math.hypot(o.x-x,o.z-z)/o.s);
  return v
};
function bakeGround(){
  const{n,d,half,tex}=ground2,F=T.DataUtils.toHalfFloat;
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const q=(j*n+i)*2,x=(i/(n-1)-.5)*320,z=(j/(n-1)-.5)*320,y=d[q];
    let v=WILDS.homeGrass(x,z,y);
    v=WILDS.grass(x,z,y,v)*PLACES.bare(x,z)*DEPOSITS.bare(x,z);
    if(v>0)v*=sandPatch(x,z);
    for(const b of city.b){const r=TYPES[b.t].r;v*=ss(r*.5,r+1,Math.hypot(x-b.x,z-b.z))}
    for(const b of feetL)if(!DECKS.clear(b,y+1.8))v*=b.sq?ss(1.5,2,offCell(b.x,b.z,x,z)):ss(b.r*.86,b.r*.86+.5,Math.hypot(x-b.x,z-b.z));
    if(CAMP.taken(x,z,2))v*=ss(2.8,3.8,Math.hypot(x-CAMP.b.x,z-CAMP.b.z));
    half[q]=F(y);
    half[q+1]=F(v)
  }
  tex.needsUpdate=true
}
/* Grass, ferns and shells are thousands of small copies that follow you. They are sorted into square patches, tied to
   places on the sea floor, and only patches that are in view and have something growing on them are drawn.
   side: how many patches along each edge. all: also draw where no grass grows. */
const carpets=[];
// far: these belong to the wide field of stones (`big` in CARPET), which the effect knows by a third number above 1
const carpet=(geo,mat,n,ts,side,all,ground={h:U.uH,g:U.uG},far=false)=>{
  geo=weld(geo);
  const a=new Float32Array(n*4),lists=Array.from({length:side*side},()=>[]),g=new T.Group;
  for(let i=0;i<a.length;i++)a[i]=rnd()+(far&&i%4==2?1:0);
  for(let i=0;i<n;i++)lists[Math.min(side-1,a[i*4]*side|0)*side+Math.min(side-1,a[i*4+1]*side|0)].push(...a.subarray(i*4,i*4+4));
  for(const l of lists){
    const q=new T.InstancedBufferGeometry;
    q.setIndex(geo.index);
    for(const k in geo.attributes)q.setAttribute(k,geo.attributes[k]);
    q.setAttribute('ia',new T.InstancedBufferAttribute(new Float32Array(l),4));
    q.instanceCount=l.length/4;
    const m=new T.Mesh(q,mat);
    m.frustumCulled=false;
    m.receiveShadow=true;
    m.userData.n=l.length/4;
    g.add(m)
  }
  g.visible=false;
  // share: how much of it to draw, 0 to 1
  g.userData.share=s=>{for(const m of g.children)m.geometry.instanceCount=Math.ceil(m.userData.n*s)};
  scene.add(g);
  carpets.push({g,ts,side,all,ground,on:new Uint8Array(side*side),seen:new Map,key:''});
  return g
};
const viewF=new T.Frustum,viewM=new T.Matrix4,viewB=new T.Box3;
// how high the ground lies in one patch, and whether anything grows there, read from the picture the grass itself uses
function patch(x0,z0,w,all,ground){
  const{x:cx,y:cz,z:size,w:n}=ground.g.value,d=ground.h.value.image.data,st=size/(n-1),F=T.DataUtils.fromHalfFloat;
  const at=(v,c)=>clamp((v-c)/st+(n-1)/2,0,n-1);
  const i0=Math.floor(at(x0,cx)),i1=Math.ceil(at(x0+w,cx)),j0=Math.floor(at(z0,cz)),j1=Math.ceil(at(z0+w,cz));
  let lo=1e9,hi=-1e9,any=!!all;
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){
    const q=(j*n+i)*2,y=F(d[q]);
    if(y<lo)lo=y;
    if(y>hi)hi=y;
    if(d[q+1]>0x1c00)any=true // more than 0.004, still packed
  }
  return any?[lo-.3,hi+2.4]:null
}
function carpetStep(){
  cam.updateMatrixWorld();
  viewF.setFromProjectionMatrix(viewM.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
  const X=U.uC.value.x,Z=U.uC.value.z;
  for(const c of carpets){
    if(!c.g.visible)continue;
    const key=c.ground.h.value.uuid+c.ground.h.value.version;
    if(c.key!=key||c.seen.size>900){c.key=key;c.seen.clear()}
    const{side,ts,on}=c,w=ts/side,R=ts*.49;
    on.fill(0);
    for(let i=Math.floor((X-R)/w);i<=Math.floor((X+R)/w);i++)for(let j=Math.floor((Z-R)/w);j<=Math.floor((Z+R)/w);j++){
      const x=i*w,z=j*w,dx=Math.max(x-X,0,X-x-w),dz=Math.max(z-Z,0,Z-z-w);
      if(dx*dx+dz*dz>R*R)continue;
      const id=i+','+j;
      let p=c.seen.get(id);
      if(p===undefined)c.seen.set(id,p=patch(x,z,w,c.all,c.ground));
      if(!p)continue;
      viewB.min.set(x-1,p[0],z-1);
      viewB.max.set(x+w+1,p[1],z+w+1);
      if(viewF.intersectsBox(viewB))on[((i%side+side)%side)*side+(j%side+side)%side]=1
    }
    c.g.children.forEach((m,q)=>m.visible=!!on[q])
  }
}
const blades=(n,seg,w0)=>{const p=[],nn=[],c=[],mk=[],uv=[],A=col('#0d2c1f'),B=col('#7fae55'),q=new T.Color;
for(let b=0;b<n;b++){
  const a=b*2.4+.6,r=.035+.05*Math.sqrt(b),x=Math.sin(a)*r,z=Math.cos(a)*r,h=.55+.45*hash(b,3),w=w0*(.75+.5*hash(b,7)),l=.1+.16*hash(b,9),d=a+hash(b,5);
  const P=(t,s)=>{const k=w*Math.min(1,.55+t*1.6)*Math.sqrt(Math.max(0,1-Math.pow(t,seg>3?7:3)));return[x+Math.sin(d)*l*t*t+Math.cos(d)*s*k,t*h,z+Math.cos(d)*l*t*t-Math.sin(d)*s*k]};
  for(let i=0;i<seg;i++){
    const t0=Math.pow(i/seg,.85),t1=Math.pow((i+1)/seg,.85),T3=i==seg-1?[[t0,-1],[t0,1],[t1,0]]:[[t0,-1],[t0,1],[t1,1],[t0,-1],[t1,1],[t1,-1]];
    for(const[t,s]of T3){p.push(...P(t,s));nn.push(0,1,0);q.copy(A).lerp(B,Math.pow(t,1.1));c.push(q.r,q.g,q.b);mk.push(0,6,b);uv.push(s*.5+.5,t)}
  }
}
 const g=new T.BufferGeometry,f=(k,a,z)=>g.setAttribute(k,new T.Float32BufferAttribute(a,z));f('position',p,3);f('normal',nn,3);f('color',c,3);f('mk',mk,3);f('uv',uv,2);return g};
const ferns=(()=>{const p=[],nn=[],c=[],mk=[],uv=[],tri=(...v)=>{for(const[x,y,z,u,t]of v){p.push(x,y,z);nn.push(0,1,0);c.push(1,1,1);mk.push(0,25,0);uv.push(u,t)}};
for(let b=0;b<7;b++){
  const a=b/7*6.283+.3,S=Math.sin(a),C=Math.cos(a),n=coarse?6:11,L=.62+.2*hash(b,2),at=t=>[S*L*.62*t*t,L*(1.15*t-.35*t*t),C*L*.62*t*t];
  for(let i=0;i<n;i++){
    const t0=i/n,t1=(i+1)/n,q=at(t0),r=at(t1),w=.17*Math.sin(Math.min(1,t0+.12)*PI)*(1-t0*.4)+.012;
    tri([q[0]-C*.006,q[1],q[2]+S*.006,.5,t0],[q[0]+C*.006,q[1],q[2]-S*.006,.5,t0],[...r,.5,t1]);
    for(const s of[-1,1])tri([...q,.5,t0],[q[0]+s*C*w+S*.05,q[1]+w*.55,q[2]-s*S*w+C*.05,s*.5+.5,t0+.12],[r[0],r[1],r[2],.5,t1])
  }
}
 const g=new T.BufferGeometry,f=(k,a,z)=>g.setAttribute(k,new T.Float32BufferAttribute(a,z));
 f('position',p,3);
 f('normal',nn,3);
 f('color',c,3);
 f('mk',mk,3);
 f('uv',uv,2);
 return carpet(g,mFern,coarse?260:900,coarse?24:38,4)})();
/* Loose stones and shells. Each one appears at its own distance, the small ones close by and the big ones far off, so nothing springs up
   in front of you (Tyler, Jan 2 2027). Two fields do that for the price of one: many small ones within 14, and a few plainer, bigger ones out to 37 */
const pebbles=far=>{
  const k=new Kit,st=far?new T.SphereGeometry(.09,7,4):new T.IcosahedronGeometry(.09,1);
  st.scale(1,.55,.8);
  k.add(st,'#a59a86',0,k.m(0,.02,0),8);
  k.add(new T.SphereGeometry(.05,far?5:6,far?3:4),'#cfc3ab',0,k.m(.3,.015,.12,0,0,0,1.2,.5,1),8);
  k.add(new T.SphereGeometry(.075,far?6:8,far?2:4,0,PI*2,0,PI/2),'#f0c9b4',0,k.m(-.24,.0,.22,0,.6,0,1,.45,1.15),0);
  k.add(new T.ConeGeometry(.035,.16,far?4:7,1,true),'#e9dcc4',0,k.m(-.1,.03,-.3,PI/2-.2,1.1),0);
  return k.geo()
};
const shells=carpet(pebbles(false),mShell,coarse?500:1600,coarse?20:30,3,true);
const farShells=carpet(pebbles(true),mShell,coarse?700:5200,STONEWIDE,6,true,undefined,true);
let farGrass=null; // set by pasture.js
// how high something in the reef reaches
const topOf=(d,q)=>{const g=d.im.geometry;if(!g.boundingBox)g.computeBoundingBox();return q.m?1e9:q.y+g.boundingBox.max.y*q.s};
function tidyDecor(){
  CRAG.fit();
  bakeGround();
  WILDS.tidy();
  farGrass?.redo();
  for(const d of decor){
    d.L.forEach((q,i)=>{
      const o=q.host||q; // what grows on a rock comes and goes with it
      const hide=!!o.hid||!!q.hid||G.story&&o.s<3&&ores.L.some(q=>Math.abs(q.x-o.x)<1.7&&Math.abs(q.z-o.z)<1.7)
        ||!d.ore&&DEPOSITS.at(o.x,o.z,-.5)
        ||!d.ore&&!d.rock&&VENTS.some(v=>Math.hypot(v.x-o.x,v.z-o.z)<5.6+(q.host?0:o.s*.6)) // nothing grows on a hot vent
        ||[...city.b,...PLACES.sites].some(b=>Math.hypot(b.x-o.x,b.z-o.z)<TYPES[b.t].r+o.s*.9)
        ||feetL.some(b=>Math.hypot(b.x-o.x,b.z-o.z)<b.r+o.s*.9&&!DECKS.clear(b,topOf(d,q),o.x,o.z,o.s))||CAMP.taken(o.x,o.z,o.s*.8)
        ||ANEMONES.near(o.x,o.z,o.s);
      if(q.m)O.matrix.copy(q.m);
      else{
        O.position.set(o.x,o.y-.15,o.z);
        O.rotation.set(0,o.r,0);
        O.scale.set(o.s,o.s*(o.cut||1),o.s); // cut: picked kelp (gear.js)
        O.updateMatrix()
      }
      q.gone=hide;
      if(hide)O.matrix.makeScale(0,0,0);
      d.im.setMatrixAt(i,O.matrix)
    });
    d.im.instanceMatrix.needsUpdate=true
  }
}
// Hot vents are in vents.js

/* ---------- Water: sky dome, sunbeams, specks, bubbles ---------- */
const dome=new T.Mesh(new T.SphereGeometry(380,32,24),new T.ShaderMaterial({
  side:T.BackSide,
  depthWrite:false,
  uniforms:{...U,uBeam,uDusk:SURFACE.uni.uDusk,uAt:SOLARKIT.sun,uBright:SOLARKIT.bright},
  vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  // looking up, the waves glitter: brighter where they let the sun through, and most of all around the sun itself
  fragmentShader:CA+SEA+`uniform vec3 uFog;uniform vec3 uAt;uniform float uDay,uDusk,uBright;varying vec3 d;
void main(){
  vec3 n=normalize(d),c=haze(uFog,n);
  if(n.y>.1){
    vec2 q=n.xz/n.y;
    float up=smoothstep(.1,.6,n.y),w=ca(q*4.,uT*.9)*(.35+2.2*beam(vec3(q.x*62.,62.,q.y*62.)+vec3(cameraPosition.x,0.,cameraPosition.z),uT));
    float s=max(0.,dot(n,uAt)); // it moves through the day (game/solar.js)
    float hard=uDay*(1.-uDusk);
    c+=uTop*w*mix(.55,.4,hard)*up;
    // the sun: a small bright spot in a soft glow. It was a white patch as wide as a dome, and spoiled pictures (Tyler, Dec 27 2026).
    // Low in the sky it turns gold. The moon keeps its look
    float lit=max(uDay,uDusk);
    vec3 disc=mix(vec3(1.,.97,.85),vec3(1.,.7,.38),uDusk*.8)*pow(s,mix(300.,1100.,lit))*mix(5.,2.6,lit);
    c+=(disc+vec3(.55,.95,.9)*pow(s,18.)*mix(.3,.13,hard))*(.5+min(w,mix(9.,.8,lit))*1.2)*uSun*uBright*(uRoom>0.?1.1:3.);
  }
  gl_FragColor=vec4(c,1.);
}`}));
dome.renderOrder=-1;scene.add(dome);
// the color and strength of the beams: the region's own by day, gold at dusk, thin moonlight at night
const duskC=col('#ffb070'),moonC=col('#5f8fe0');
const sunbeams=c=>{
  const dusk=Math.min(1,SURFACE.uni.uDusk.value),d=day*(D.dry?.5:1)*mix(.3,1,dusk)*(1-.95*WEATHER.k); // full daylight is held back, sunrise is not
  c.copy(WILDS.ray).lerp(duskC,dusk*.6).multiplyScalar(d);
  const m=(1-day)*.2;
  c.r+=moonC.r*m;
  c.g+=moonC.g*m;
  c.b+=moonC.b*m;
  return c
};
// Dust, flakes and bubbles in the water are in drift.js
// a bubble: a clear middle, a bright rim, and the sky caught in its upper left
const round=(()=>{
  const c=document.createElement('canvas'),x=c.getContext('2d'),ring=(X,Y,r,L)=>{
    const g=x.createRadialGradient(X,Y,0,X,Y,r);
    for(const[a,v]of L)g.addColorStop(a,`rgba(255,255,255,${v})`);
    x.fillStyle=g;
    x.fillRect(0,0,64,64)
  };
  c.width=c.height=64;
  ring(32,32,31,[[0,.1],[.62,.16],[.84,.55],[.93,.85],[1,0]]);
  ring(22,21,9,[[0,1],[.4,.8],[1,0]]);
  ring(42,45,8,[[0,.45],[1,0]]);
  return new T.CanvasTexture(c)
})();
const NB=260,bub={p:new Float32Array(NB*3).fill(-999),v:new Float32Array(NB),i:0};
{
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.BufferAttribute(bub.p,3));
  bub.m=new T.Points(g,new T.PointsMaterial({map:round,size:.24,transparent:true,opacity:.75,depthWrite:false,color:0xeaffff}));
  bub.m.frustumCulled=false;
  scene.add(bub.m)
}
// close to your eyes a bubble shrinks to nothing, so none ever covers the view (Tyler, Dec 27 2026: nothing may cover the edges of the screen)
bub.m.material.onBeforeCompile=s=>{
  s.vertexShader=s.vertexShader.replace('#include <logdepthbuf_vertex>','gl_PointSize=min(gl_PointSize,scale*.08)*smoothstep(.9,2.4,-mvPosition.z);\n#include <logdepthbuf_vertex>')
};
function bubble(x,y,z,n=1,s=.6){while(n--){const i=bub.i=(bub.i+1)%NB;bub.p.set([x+(R()-.5)*s*2,y+R()*s,z+(R()-.5)*s*2],i*3);bub.v[i]=2.5+R()*3}}

/* ---------- Sea life ---------- */
const PERS=56,MAXS=11;
// how each fish is swimming right now: where its tail is in the stroke, how hard it swims, how far its body bends in a turn
const strokes=(im,n)=>{const a=new T.InstancedBufferAttribute(new Float32Array(n*3),3);a.setUsage(T.DynamicDrawUsage);im.geometry.setAttribute('fi',a);return a};
// a closer look for when they are near you (js/schoolfish.js; LEAN picks it): it swims with the same strokes as the plain one
const nearer=(im,k,fi)=>{const g=k.geo();g.setAttribute('fi',fi);return g};
const schools=Array.from({length:MAXS},(_,i)=>{
  const im=new T.InstancedMesh(SCHOOLKIT.build(i,false).geo(),mFish,PERS),fi=strokes(im,PERS);
  im.frustumCulled=false;
  scene.add(im);
  im.userData.geo=1;
  return{im,fi,full:im.geometry,best:coarse?null:nearer(im,SCHOOLKIT.build(i,true),fi),way:[],a:rnd()*6,sp:.05+rnd()*.05,R:22+rnd()*42,y:7+rnd()*17,cx:(rnd()-.5)*50,cz:(rnd()-.5)*50,s:.34+rnd()*.42,d:rnd()<.5?-1:1,f:Array.from({length:PERS},()=>[(rnd()-.5)*7,(rnd()-.5)*4,(rnd()-.5)*10,rnd()*6])}
});
// the first of the small ones by the corals are clownfish (localfish.js)
const minnows=[.2,.24,.22,.19].map((z,i)=>{
  const n=coarse?6:11,k=i?SCHOOLKIT.small(i,false):FISHKIT.clown(!coarse),im=new T.InstancedMesh(k.geo(),mFish,n),fi=strokes(im,n);
  im.frustumCulled=false;
  im.visible=false;
  scene.add(im);
  return{im,fi,full:im.geometry,best:i&&!coarse?nearer(im,SCHOOLKIT.small(i,true),fi):null,s:z,f:Array.from({length:n},()=>[rnd()*34,rnd()*34,1.2+rnd()*3.2,.6+rnd()*1.2,rnd()*50,rnd()])}
});
const beast=(geo,mat,r)=>{const m=new T.Mesh(geo,mat);m.castShadow=false;m.userData=r;scene.add(m);return m};
const rays=(()=>{
  const k=CREATURES.manta(!coarse),G=k.geo(),F=k.geo(k.B);
  return[0,1,2].map(i=>{const m=beast(G,mFlap,{a:i*2.1,R:34+i*13,y:13+i*4,s:.75+i*.2,d:i%2?-1:1,sp:.075});const f=new T.Mesh(F,mFlap);f.userData.fine=1;m.add(f);return m})
})();
const turtles=(()=>{
  const P=CREATURES.turtle(!coarse),G={};
  for(const k in P)G[k]=P[k].geo();
  return[0,2].map(i=>{
    const g=new T.Group,q={a:i*1.7,R:17+i*10,y:4+i*2.3,s:.6+i*.09,d:i%2?1:-1,sp:.05,ph:i*2.7,p:{}};
    const add=(n,geo,x,y,z,fx=1)=>{const m=new T.Mesh(geo,mBeast);m.position.set(x,y,z);m.scale.x=fx;g.add(m);q.p[n]=m;return m};
    add('body',G.body,0,0,0);
    add('head',G.head,0,.035,1.16);
    add('fl',G.fl,.5,-.05,.72);
    add('fr',G.fl,-.5,-.05,.72,-1);
    add('rl',G.rl,.36,-.07,-.78);
    add('rr',G.rl,-.36,-.07,-.78,-1);
    g.userData=q;
    scene.add(g);
    return g
  })
})();
// Turtle stroke, called after swim() has placed the body. It never stops flapping: the old long
// glides with still flippers looked like floating.
function paddle(m,t,dt){
  const q=m.userData,p=q.p,effort=.5+.5*Math.sin(t*.21+q.ph*2),A=mix(.6,.85,effort);
  q.w=(q.w??q.ph)+dt*mix(1.9,2.5,effort);
  const w=q.w,f=Math.sin(w),dn=Math.cos(w),surge=Math.max(0,-dn)-1/PI; // surge averages zero, so the path holds
  for(const[n,s]of[['fl',1],['fr',-1]])p[n].rotation.set(-dn*.5*A-.05,s*(-.22-.3*f*A),s*(f*A-.06),'YXZ');
  for(const[n,s,o]of[['rl',1,0],['rr',-1,1.4]])p[n].rotation.set(.16*Math.sin(w+o),s*(-.35+.26*Math.sin(w+o)),s*(-.12+.2*Math.sin(w+o)));
  // the body answers each stroke: a surge forward, a small lift, and the nose follows the climb or dive
  const rise=dt>0&&q.ly!=null?clamp((m.position.y-q.ly)/dt,-1.5,1.5):0;
  q.pitch=mix(q.pitch||0,-rise*.28,Math.min(1,dt*1.5));
  m.position.x+=Math.sin(m.rotation.y)*surge*1.3*dt;
  m.position.z+=Math.cos(m.rotation.y)*surge*1.3*dt;
  m.position.y-=dn*.3*dt;
  q.ly=m.position.y;
  m.rotation.x=q.pitch-f*.09;
  // look at a diver who comes close
  let hy=0,hx=-.05+f*.06;
  if(m.position.distanceTo(cam.position)<13&&D.on&&!D.dry){
    va.copy(cam.position);m.worldToLocal(va);va.z-=1.16;
    if(va.z>-1.5){hy=clamp(Math.atan2(va.x,Math.max(.6,va.z)),-.75,.75);hx=clamp(-Math.atan2(va.y,Math.hypot(va.x,va.z)),-.45,.45)}
  }
  p.head.rotation.y=mix(p.head.rotation.y,hy,Math.min(1,dt*1.6));
  p.head.rotation.x=mix(p.head.rotation.x,hx,Math.min(1,dt*1.6));
}
const podC={t:0}; // the dolphins' clock (js/game/swimmers.js)
const eels=(()=>{const G=CREATURES.eel(!coarse).geo(),L=[];
for(let c=0,g=0;c<(coarse?7:15)&&g++<900;){
  const x=(rnd()-.5)*150,z=(rnd()-.5)*150,y=H(x,z);
  if(y<-16||y>5||fbm(x*.045+60,z*.045)>.42||Math.hypot(x,z)<14||Math.abs(H(x+1.5,z)-y)>.35)continue;
  c++;
  const n=14+rnd()*16|0;
  for(let i=0;i<n;i++){const a=rnd()*6.28,r=Math.sqrt(rnd())*2.4;const e=[x+Math.sin(a)*r,z+Math.cos(a)*r,1.1+rnd()*.7];if(c%3==0&&i%2&&!VENTS.some(v=>Math.hypot(v.x-e[0],v.z-e[1])<6))L.push(e)}
}
  // a mesh for each part of the reef, so eels out of view cost nothing
  const parts={},all=new T.Group;
  for(const e of L)(parts[Math.floor(e[0]/30)+','+Math.floor(e[1]/30)]||=[]).push(e);
  for(const k in parts){
    const im=new T.InstancedMesh(G,mEel,parts[k].length);
    parts[k].forEach(([x,z,s],i)=>{O.position.set(x,H(x,z)-.03,z);O.rotation.set(0,(rnd()-.5)*.7,0);O.scale.setScalar(s);O.updateMatrix();im.setMatrixAt(i,O.matrix)});
    im.computeBoundingSphere();
    im.boundingSphere.radius+=1;
    all.add(im)
  }
  O.scale.setScalar(1);
  scene.add(all);
  return all})();
const crabs=(()=>{
  const n=coarse?5:8,im=new T.InstancedMesh(CREATURES.crab(!coarse),mCrab,n);
  im.frustumCulled=false;
  im.userData.cw=new T.InstancedBufferAttribute(new Float32Array(n*3),3);
  im.userData.cw.setUsage(T.DynamicDrawUsage);
  im.geometry.setAttribute('cw',im.userData.cw);
  im.userData.L=Array.from({length:n},()=>({x:(rnd()-.5)*40,z:(rnd()-.5)*40,r:rnd()*6,g:0,w:rnd()*4,v:0,s:0,up:0}));
  scene.add(im);
  return im
})();
// where one goes when nobody sent it anywhere. Says whether it is wary of you
function roam(q,c,dt){
  const B=42;
  q.x=c.x+(((q.x-c.x+B/2)%B)+B)%B-B/2;
  q.z=c.z+(((q.z-c.z+B/2)%B)+B)%B-B/2;
  const dx=q.x-c.x,dz=q.z-c.z,d=Math.hypot(dx,dz,(H(q.x,q.z)-c.y)*.6),flee=d<2.3,wary=!flee&&d<5.5&&q.g<2;
  if(flee){
    q.g=2.6;
    q.to=Math.atan2(dx,dz)-PI/2;
    q.w=1
  }else if(wary){
    q.g=0;
    q.to=Math.atan2(-dx,-dz)
  }else if((q.w-=dt)<0){
    q.w=1+R()*5;
    q.g=R()<.55?(R()<.5?-1:1)*.5:0;
    q.to=q.r+(R()-.5)*1.4
  }
  if(q.to!=null)q.r+=angle(q.to-q.r)*Math.min(1,dt*(flee?12:3.5));
  q.v=mix(q.v,q.g,Math.min(1,dt*6));
  q.up=mix(q.up,wary?1:0,Math.min(1,dt*5));
  const X=q.x+Math.cos(q.r)*q.v*dt,Z=q.z-Math.sin(q.r)*q.v*dt,y=H(X,Z);
  if(!solidAt(X,y+.5,Z)&&!(feetL.length&&baseSolid(X,y+.6,Z))){q.x=X;q.z=Z}
  return wary
}
// Crabs walk sideways. Come close and one turns to face you with its claws up; closer still and it runs.
function scuttle(dt,t){
  crabs.visible=(D.on&&!D.dry||!!ride)&&!SHOTS.hands; // none under what is being cut in the promo video
  if(!crabs.visible)return;
  const c=cam.position,{L,cw}=crabs.userData;
  let seen=0;
  O.rotation.order='YXZ';
  L.forEach((q,i)=>{
    if(i>=L.length*LIFE[level])return;
    // or it walks across a still picture (parade.js)
    const wary=q.cue?q.cue(q,dt):roam(q,c,dt),y=H(q.x,q.z);
    const far=Math.hypot(q.x-c.x,q.z-c.z);
    ball.center.set(q.x,y,q.z);
    ball.radius=2;
    // only the crabs near enough and in view are drawn: each one is a detailed model
    if(far>=20||!viewF.intersectsSphere(ball))return;
    // the legs keep pace with the ground, and the body lies along the slope
    const s=(1.05+(i%5)*.14)*(q.big||1)*ss(20,17,far),e=.25,cs=Math.cos(q.r),sn=Math.sin(q.r),turning=wary?Math.min(1,Math.abs(angle(q.to-q.r))*2):0;
    q.s=(q.s+clamp(q.v/(.036*s+.001),-32,32)*dt+turning*9*dt)%(2*PI);
    const roll=Math.atan2(H(q.x+cs*e,q.z-sn*e)-H(q.x-cs*e,q.z+sn*e),2*e),pitch=-Math.atan2(H(q.x+sn*e,q.z+cs*e)-H(q.x-sn*e,q.z-cs*e),2*e);
    O.position.set(q.x,sandAt(q.x,q.z)+.005,q.z);
    O.rotation.set(clamp(pitch,-.8,.8)-q.up*.12,q.r,clamp(roll,-.8,.8));
    O.scale.setScalar(s);
    O.updateMatrix();
    cw.setXYZ(seen,q.s,Math.min(1,Math.abs(q.v)*2.2+turning*.6),q.up);
    crabs.setMatrixAt(seen++,O.matrix)
  });
  crabs.count=seen;
  O.scale.setScalar(1);
  O.rotation.order='XYZ';
  crabs.instanceMatrix.needsUpdate=true;
  cw.needsUpdate=true
}
const liner=vehicle('liner');scene.add(liner);
/* ---------- People in the water, drones, rovers ---------- */
const ND=54,crew=(()=>{
  const g=VK.diver.a,b=VK.diver.b,im=new T.InstancedMesh(g,mHull,ND);
  im.frustumCulled=false;
  scene.add(im);
  im.userData.L=Array.from({length:ND},()=>({b:null,a:R()*6,r:0,y:0,s:.12+R()*.16,d:R()<.5?-1:1,o:R()*9}));
  return im
})();
const bots=(()=>{
  const im=new T.InstancedMesh(VK.drone.a,mHull,14);
  im.frustumCulled=false;
  scene.add(im);
  im.userData.L=Array.from({length:14},()=>({p:new T.Vector3(0,-90,0),t:new T.Vector3(),w:0,y:0}));
  return im
})();
const jelly=(()=>{const n=coarse?9:14,g=CREATURES.jelly(!coarse),m=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{uT:U.uT,uFog:U.uFog,uDay:U.uDay,uGlow:U.uGlow,uCab:U.uCab,uSubM:U.uSubM,uSubR:U.uSubR,fd:{value:.008}},vertexShader:`attribute float part;attribute vec3 jw;varying float vP,vZ;varying vec2 vU;varying vec3 vN,vV,vC;uniform float uT;
  // one stroke: a quick squeeze, then a slow opening. jw: where in the stroke (0 to 1), and which way the tentacles drag
  float squeeze(float f){f=fract(f);return f<.3?smoothstep(0.,.3,f):1.-smoothstep(.3,.95,f);}
  void main(){
  vP=part;vU=uv;vC=instanceColor;vec3 p=position;float ph=length(instanceMatrix[0].xyz)*43.;
  if(part<.7){
    // the squeeze runs down the bell to its rim, which snaps in last and flares out again
    float e=part<.25?uv.y:1.-uv.y,k=squeeze(jw.x-e*.09);
    p.xz*=1.+e*e*(.07-.42*k);
    p.y+=k*(.17-.3*e*e);
    p.y+=.035*e*e*e*sin(atan(position.x,position.z)*5.+uT*1.7+ph)*(1.-k);
  }else{
    // arms and tentacles follow later the further down they are
    float d=uv.y,far=part>1.5?1.7:1.,k=squeeze(jw.x-.1),lag=squeeze(jw.x-.2-d*.45);
    p.xz*=1.-.38*k*(1.-d)-.12*lag*d;
    p.y*=1.+.2*lag*d;
    p.y+=.17*k*(1.-d);
    p.xz+=jw.yz*d*d*3.2*far;
    p.x+=sin(uT*.8+ph+d*4.)*.22*d*d*far;
    p.z+=cos(uT*.65+ph*1.3+d*3.4)*.2*d*d*far;
  }
  vec4 q=modelViewMatrix*instanceMatrix*vec4(p,1.);vN=normalMatrix*mat3(instanceMatrix)*normal;vV=-q.xyz;vZ=-q.z;gl_Position=projectionMatrix*q;}`,
  fragmentShader:`varying float vP,vZ;varying vec2 vU;varying vec3 vN,vV,vC;uniform vec3 uFog;uniform float uDay,uGlow,fd,uT;void main(){float f=1.-abs(dot(normalize(vN),normalize(vV))),a;vec3 c=clamp(vC,0.,1.);if(vP<.25){float r=pow(abs(cos(vU.x*50.27)),14.)*smoothstep(.1,.5,vU.y),sp=smoothstep(.75,.95,sin(vU.x*100.5)*sin(vU.y*32.));a=.16+.62*f*f+.22*r+.16*sp+.3*smoothstep(.93,1.,vU.y);c=mix(c,vec3(1.),.25*f+.35*sp);}else if(vP<.7){a=.12+.2*f;c*=1.25;}else if(vP<1.5){a=(.2+.34*pow(abs(vU.x*2.-1.),3.))*(1.-vU.y*.75);c=mix(c,vec3(1.),.3);}else{a=.42*(1.-vU.y*.8);c=mix(c,vec3(1.),.35);}
  float fo=1.-exp(-fd*fd*vZ*vZ);c*=mix(1.5,.95,uDay);c=mix(c,uFog,fo);gl_FragColor=vec4(clamp(c,0.,9.),clamp(a*(1.-fo*.75),0.,1.));}`});
  g.setAttribute('jw',new T.InstancedBufferAttribute(new Float32Array(n*3),3).setUsage(T.DynamicDrawUsage));
  const im=new T.InstancedMesh(g,m,n);
  im.frustumCulled=false;
  im.renderOrder=3;
  im.userData.most=n;
  im.userData.L=Array.from({length:n},(_,i)=>{
    const c=col(['#ff9fd6','#9fd8ff','#ffc58a','#c7a2ff'][i%4]);
    im.setColorAt(i,c);
    return{c,x:(rnd()-.5)*150,z:(rnd()-.5)*150,y:8+rnd()*22,s:.45+rnd()*rnd()*1.3,o:rnd()*6}
  });
  scene.add(im);
  return im})();
