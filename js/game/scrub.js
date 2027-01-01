/* ---------- Low plants on the bare sand of Table Reefs ----------
   Tyler, Dec 28 2026, about the red rock country round the Painted Arch: "make sure some of the bigger sandy areas have enough plants
   to cover them". Four small ones: silvery weed, red whip coral, golden sea grass and flat cushions of polyps. They stand in drifts of one kind and only where no grass grows, so the sand shows between them as paths, never as an empty
   floor. Each 40 m square is one list per kind, drawn while you are near, with a detailed model within NEAR metres. Medium and
   Low draw fewer of them (KEEP). A room built over them hides them, like all plants of wilds.js. No new effects. */
const SCRUB=(()=>{
const K=WILDS.kit,{B,GEO,CELL,hs:h0,place,geoOf,matOf}=K,S=Math.sin,C=Math.cos,TAU=Math.PI*2;
const hs=(i,j,k)=>h0(i+2100,j+2100,k+17000),STEP=1.6,FAR=80,NEAR=30,KEEP=[1,1,.6,.38,.3];
const tone=new T.Color;

/* ---- the models ---- about half a metre wide at size 1. Their colours are light and dark only, each is tinted where it stands */
// a leaf that bends outward: a its direction, lean from upright, l long, w wide
function leaf(k,a,lean,l,w,seg,foot=.4,tip=1.15,r=.03,kind=19){
  const g=new T.PlaneGeometry(1,1,1,seg),p=g.attributes.position;
  let x=r,y=-.04,at=0;
  const mid=[];
  for(let i=0;i<=seg;i++){
    mid.push([x,y]);
    const b=lean*(.55+.9*i/seg);
    x+=S(b)*l/seg;
    y+=C(b)*l/seg
  }
  for(let i=0;i<p.count;i++){
    const t=p.getY(i)+.5,m=mid[Math.round(t*seg)],s=p.getX(i)*2*w*(.35+1.1*t)*(1-ss(.55,1,t)*.9);
    p.setXYZ(i,S(a)*m[0]+C(a)*s,m[1],C(a)*m[0]-S(a)*s)
  }
  g.computeVertexNormals();
  k.add(g,()=>tone.setScalar(mix(foot,tip,Math.floor(at++/2)/seg<.5?1:.35)),.03,null,kind)
}
const make=f=>hi=>{const k=new Kit;f(k,hi);return weld(k.geo())};
const sage=make((k,hi)=>{
  const n=hi?30:11;
  for(let i=0;i<n;i++)leaf(k,i*2.4,.12+1.15*Math.sqrt(i/n),.36+.16*hash(i,3),hi?.032:.06,hi?3:2,.42,1.1,.03+.05*hash(i,5))
});
const bunch=make((k,hi)=>{
  const n=hi?34:12;
  for(let i=0;i<n;i++)leaf(k,i*2.4,.1+.75*Math.sqrt(i/n),.6+.3*hash(i,4),hi?.013:.03,hi?4:2,.4,1.3,.03+.06*hash(i,6))
});
const brush=make((k,hi)=>{
  // a whip coral: stems that fork twice into blunt fingers, darker at the foot, bright at the ends
  const n=hi?5:3,up=new T.Vector3(0,1,0),w=hi?.02:.03;
  const arm=(x,y,z,a,lean,l,deep,i)=>{
    const d=new T.Vector3(S(a)*S(lean),C(lean),C(a)*S(lean)),g=new T.CylinderGeometry(w*(deep?.95:.8),w*(deep?1.1:.95),l,hi?6:4,1,true).translate(0,l/2,0);
    const m=new T.Matrix4().makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(up,d)).setPosition(x,y,z),lit=Y=>.95-.28*deep+.18*Y/l;
    k.add(g,(X,Y)=>tone.setScalar(lit(Y)),.06,m,0);
    const ex=x+d.x*l,ey=y+d.y*l,ez=z+d.z*l;
    if(!deep)return k.add(new T.SphereGeometry(w*.82,hi?6:4,hi?3:2,0,TAU,0,Math.PI/2),()=>tone.setScalar(1.3),.15,m.clone().multiply(new T.Matrix4().makeTranslation(0,l,0)),0);
    for(const s of[-1,1]){
      const q=hash(i+deep*7,s+4);
      arm(ex-d.x*w*.4,ey-d.y*w*.4,ez-d.z*w*.4,a+s*(.5+.9*q),lean*.7+.22+.2*q,l*(.62+.3*q),hi?deep-1:0,i*2+s+3)
    }
  };
  for(let i=0;i<n;i++)arm(S(i*2.4)*.03,-.04,C(i*2.4)*.03,i*2.4,.1+.4*Math.sqrt(i/n),.2+.08*hash(i,2),2,i)
});
const cushion=make((k,hi)=>{
  const g=new T.SphereGeometry(.42,hi?14:8,hi?4:2,0,TAU,0,Math.PI/2),p=g.attributes.position;
  for(let i=0;i<p.count;i++){
    const a=Math.atan2(p.getX(i),p.getZ(i)),f=1+.13*S(a*3+1)+.08*S(a*5);
    p.setXYZ(i,p.getX(i)*f,p.getY(i)*.36-.02,p.getZ(i)*f)
  }
  g.computeVertexNormals();
  k.add(g,(x,y)=>tone.setScalar(.3+1.1*Math.max(0,y)),0,null,10);
  // open polyps all over it
  const n=hi?26:8;
  for(let i=0;i<n;i++){
    const a=i*2.4,q=Math.sqrt((i+.4)/n)*1.25,x=S(a)*S(q)*.42,y=C(q)*.152,z=C(a)*S(q)*.42;
    k.add(new T.ConeGeometry(hi?.034:.075,.03,hi?6:4,1,true),()=>tone.setScalar(1.25),.12,k.m(x,y+.015,z,Math.PI+C(a)*q*.5,0,-S(a)*q*.5),10);
  }
});
// the same swaying stuff as the sea worms in sands.js, so there is no new effect to prepare
for(const[id,f]of[['b_sage',sage],['b_bunch',bunch],['b_brush',brush],['b_cushion',cushion]])
  OASES.learn(id,f(false),null,coarse?null:f(true),{sway:.35});

/* ---- where they stand ---- one drift after another: [kind, size from, to, colours] */
const DRIFT=[
  ['b_sage',1.5,3.5,['#a9bfa0','#8fb0a0','#b9c6a8','#9aa8b8']],
  ['b_bunch',1.5,3,['#e3bf6a','#d8a558','#e8cf8a','#c9a860']],
  ['b_brush',1.3,2.5,['#ff5a3c','#ff7a45','#f0405a','#ff9a4a']],
  ['b_sage',1.4,3.2,['#b9a0c4','#a99ac0','#c9a8b8','#9fb0a8']],
  ['b_bunch',1.4,2.8,['#dcae62','#e6c67c','#cfa05a','#d8b878']],
  ['b_cushion',1.3,2.5,['#f58fb0','#f0c070','#f2a6c4','#e8a0a8']]
];
const mesa=(i,j)=>WILDS.regionAt((i+.5)*CELL,(j+.5)*CELL)?.id=='mesa';
const{ARCH}=PAINTEDKIT,ac=C(ARCH.ry),as=S(ARCH.ry);
// round the arch: off the stones and pools, and the way through stays open
const free=(x,z,y)=>{
  const dx=x-ARCH.x,dz=z-ARCH.z;
  if(Math.abs(dx)>90||Math.abs(dz)>90)return true;
  const A=PAINTED.A;
  if(Math.abs(dx*ac-dz*as)<4&&Math.abs(dx*as+dz*ac)<20)return false;
  return!A.solid(x,y+.2,z)&&A.pools.every(p=>Math.hypot(p.x-x,p.z-z)>p.R*1.45+1.6)&&A.garden.every(q=>Math.hypot(q.x-x,q.z-z)>q.s*1.05+.35)
};
// puts what is listed in G (kind: [{x,y,z,s,r,b,rx,rz,c,o}]) in the square c, with detailed models near you. bloom.js uses this too
function show(c,G,keep=KEEP){
  for(const kd in G){
    // in a mixed order, so leaving out the end of the list thins them evenly
    const a=G[kd].sort((p,q)=>p.o-q.o),im=new T.InstancedMesh(geoOf(kd),matOf(kd),a.length);
    a.forEach((e,i)=>im.setColorAt(i,tone.set(e.c).offsetHSL((e.o-.5)*.03,0,(e.r/TAU-.5)*.1)));
    const add=q=>{
      q.im.userData.kd=q.kd;
      place(q);
      q.im.computeBoundingSphere();
      q.im.receiveShadow=true;
      q.im.onBeforeRender=()=>{q.im.count=Math.ceil(a.length*keep[level])};
      c.big.push(q);
      scene.add(q.im)
    };
    if(coarse||!GEO[kd+'+']){
      add({im,a,kd,far:coarse?45:FAR});
      continue
    }
    const near=new T.InstancedMesh(geoOf(kd+'+'),matOf(kd+'+'),a.length);
    near.instanceColor=im.instanceColor;
    add({im,a,kd,far:FAR,near:NEAR});
    add({im:near,a,kd:kd+'+',far:NEAR})
  }
}
function sow(c){
  if(Math.hypot(c.x,c.z)<150||!mesa(c.i,c.j))return;
  let sd=0;
  // the big corals and stones already here: nothing grows up through them
  const tall=c.big.flatMap(q=>q.a?.[0]?.s?q.a.filter(e=>e.s>.7).map(e=>[e.x,e.z,(e.s*.95+.25)**2]):[]);
  for(const p of c.low||[])tall.push([p.x,p.z,(p.r+.55)**2]); // starfish and sea urchins
  const rn=()=>hs(c.i*7+sd++,c.j*5+3,60),G={},n=Math.floor(CELL/STEP),skip=coarse?.6:0;
  for(let i=0;i<n;i++)for(let j=0;j<n;j++){
    const x=c.x-CELL/2+(i+rn())*STEP,z=c.z-CELL/2+(j+rn())*STEP,luck=rn(),pick=rn(),big=rn(),turn=rn();
    // thick in the middle of a drift, a few strays outside
    const thick=ss(.16,.42,noise(x*.09+40,z*.09)),want=(.2+.68*thick)*(1-skip);
    if(luck>want)continue;
    const y=H(x,z),gx=(H(x+.8,z)-H(x-.8,z))/1.6,gz=(H(x,z+.8)-H(x,z-.8))/1.6;
    if(Math.abs(gx)+Math.abs(gz)>.85||WILDS.grass(x,z,y,0)*PLACES.bare(x,z)>.25)continue;
    const arch=Math.hypot(x-ARCH.x,z-ARCH.z)<62;
    if(!arch&&WILDS.plot(x,z,.95)||!free(x,z,y))continue;
    if(tall.some(q=>(q[0]-x)**2+(q[1]-z)**2<q[2]))continue;
    if(c.rocks.some(r=>Math.hypot(r.o.x-x,r.o.z-z)<r.q+.3)||c.ore.some(o=>Math.hypot(o.x-x,o.z-z)<1.3)||DEPOSITS.at(x,z,.5))continue;
    // the kind changes slowly over the land, with some of the next one mixed in
    const v=noise(x*.035+7,z*.035+90)*9+pick*.9,D=DRIFT[Math.floor(v)%DRIFT.length],s=mix(D[1],D[2],big*big)*(.75+.35*thick);
    (G[D[0]]||=[]).push({x,y:y-.02,z,s,r:turn*TAU,b:.4,rx:gz*.8,rz:-gx*.8,c:D[3][Math.floor(pick*97)%D[3].length],o:turn*61%1})
  }
  show(c,G)
}
const was=WILDS.dress;
WILDS.dress=c=>{
  was(c);
  sow(c)
};
return{DRIFT,leaf,make,show}
})();
