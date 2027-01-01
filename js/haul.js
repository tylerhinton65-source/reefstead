/* What is only found far from home, besides fire glass (js/fireglass.js): pearls from the giant clams of Table Reefs, and silk from the
   giant kelp of the Tall Kelp (Tyler, Dec 27 2026: "Wanna take a crack at one or two more?").
   Names, prices and shapes are here. The rules are in js/game/haul.js, clams.js and silk.js.
   MATS: k is its name in G.res, at the region it is found in (R in wilds.js). PRICE: how much of it something costs, on top of its iron, sand and copper. The ids are pieces and
   things. TREE: the same, but only for games with tech packs (tree 2 and later). A furnished room asks for what the things in it ask for. Every kind has its own sort of thing to build: fire glass the tall
   and the grand, pearls what people enjoy, silk what has to hold or stretch. Never put anything here that a base needs to live. */
const HAULKIT=(()=>{
const T=THREE,S=Math.sin,C=Math.cos,PI=Math.PI,TAU=PI*2;
const MATS=[
  {k:'glass',at:'ember',n:FIREGLASS.NAME,c:FIREGLASS.COL,from:'from Ember Ridge',
    way:'Fire glass is found by the lava in Ember Ridge, far to the northeast',
    first:'Fire glass! Cut it with your multitool. The grandest buildings and the bigger subs need it',
    gift:40,use:'the grandest things you can build',PRICE:FIREGLASS.PRICE},
  {k:'pearl',at:'mesa',n:'Pearls',c:'#ffd9ec',from:'from the giant clams in Table Reefs',
    way:'Pearls are kept by the giant clams of Table Reefs, far to the south, round the big red stones',
    first:'Giant clams! They shut when you rush at them. Drift up slowly, and take the pearls while they are open',
    gift:20,use:'things people enjoy, like the theater and the pool',
    PRICE:{cscreen:6,pool:8,upool:14,mjerry:12}},
  {k:'silk',at:'kelp',n:'Kelp silk',c:'#ffe28a',from:'from the Tall Kelp',
    way:'Kelp silk winds up round the giant kelp of the Tall Kelp, far to the west',
    first:'Kelp silk! It winds up round this giant kelp. Swim along it and it comes with you',
    gift:20,use:'things that have to hold, like skybridges and the big farm dome',
    PRICE:{silker:5,bridge:2,bigdome:12,fishfarm:8},
    TREE:{tadpole:15,lift:10,bigdome:25}} // the way from the galleon to the carrier: about four trips by hand, fewer with the Tadpole
];

/* ---- a giant clam. One half; the other is the same one turned round, so the wavy edges fit into each other ---- */
const WAVE=8.6,WIDE=1.22,COAT=['#1f6fe0','#18b9c9','#7a4be0'];
// a to the side (-1 to 1), v from the hinge to the edge, in: how far inside the shell
function at(a,v,inn){
  const q=a*WIDE,r=(1-inn*.05)*(v*1.02+.02)*(1-.16*a*a),bulge=(.5-inn*.07)*Math.pow(S(PI*Math.pow(v,.72)),.8)*(1-.55*a*a);
  const wave=.15*S(q*WAVE)*Math.pow(v,1.6);
  return[S(q)*r*1.12,C(q)*r*.95,bulge+wave-inn*.012]
}
function skin(k,n,m,f,c,glow,kind,flip){
  const g=new T.PlaneGeometry(1,1,n,m),p=g.attributes.position,I=g.index;
  for(let i=0;i<p.count;i++)p.setXYZ(i,...f(p.getX(i)*2,p.getY(i)+.5));
  if(flip)for(let i=0;i<I.count;i+=3){const a=I.getX(i);I.setX(i,I.getX(i+1));I.setX(i+1,a)}
  g.computeVertexNormals();
  k.add(g,c,glow,null,kind)
}
const tone=new T.Color,other=new T.Color;
// how fine: the shell, across and up, then segments and sides of the rim and of the coat, and points along the edge
const FINE={best:[60,16,70,6,66,8,40],plain:[26,7,26,4,26,5,20],near:[44,9,54,5,46,6,40],far:[26,5,30,3,20,4,26]};
function shell(k,hi,fine=hi?'best':'plain'){
  const[n,m,rim,round,coat,thick,pts]=FINE[fine];
  skin(k,n,m,(a,v)=>at(a,v,0),(x,y)=>{
    // growth rings, darker in the folds and towards the sand
    const q=Math.atan2(x/1.12,y/.95),v=Math.hypot(x/1.12,y/.95);
    return tone.set('#f2dcc0').lerp(other.set('#a9765a'),.5+.5*S(v*26+S(q*5))).multiplyScalar((.62+.38*Math.min(1,v))*(.8+.2*S(q*WAVE)))
  },0,0);
  skin(k,n,m,(a,v)=>at(a,v,1),(x,y)=>tone.set('#fbeef0').lerp(other.set('#d8b7dd'),Math.max(0,y-.45)),.05,0,1);
  // a thick pale rim
  const e=new T.CatmullRomCurve3(Array.from({length:pts+1},(_,i)=>new T.Vector3(...at(-1+2*i/pts,1,.5))));
  k.add(new T.TubeGeometry(e,rim,.034,round),'#fff0dc',0,null,0);
  // the soft coloured coat along the edge, thick and wavy
  const t=new T.CatmullRomCurve3(Array.from({length:pts>20?33:19},(_,i)=>{
    const a=-.93+1.86*i/(pts>20?32:18),[x,y,z]=at(a,.9,1);
    // far enough in that it never shows through the folds of the shell
    return new T.Vector3(x*.97,y*.97,z-.125-.04*a*a+.02*S(a*19))
  }));
  k.add(new T.TubeGeometry(t,coat,.08,thick),(x,y,z)=>tone.set(COAT[Math.abs(S(x*17))>.8?1:0]).lerp(other.set(COAT[2]),.5+.5*S(x*4)),.38,null,0);
  for(const e of[0,t.points.length-1])k.sp(.08,...t.points[e].toArray(),(x,y,z)=>tone.set(COAT[0]).lerp(other.set(COAT[2]),.5+.5*S(x*4)),.38,1,1,1,hi?10:6);
  if(hi)for(let i=0;i<13;i++){const a=-.88+i*.147,[x,y,z]=at(a,.9,1);k.sp(.022,x*.97,y*.97+.05,z-.175-.04*a*a,'#8ff5e6',.9,1,1,1,6)}
}
// what lies between the halves: a cushion with three pearls
function pearls(k,hi){
  for(const[x,y,z,r]of[[0,.53,0,.15],[-.24,.5,.04,.095],[.23,.51,-.04,.105]])k.sp(r,x,y,z,'#ffeef0',.62,1,1,1,hi?20:9)
}
function cushion(k,hi){
  // soft and folded, pink in the middle and as blue as the coat at both ends. It fills the shell, so you never see the ground through it
  const g=new T.SphereGeometry(1,hi?40:16,hi?20:8),p=g.attributes.position;
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i),f=1+.07*S(x*13+z*2)*(1-x*x);
    p.setXYZ(i,x*.84,y*.33*f+.13+.2*x*x,z*.36*f*(1-.35*x*x))
  }
  g.computeVertexNormals();
  k.add(g,x=>tone.set('#f3a3c0').lerp(other.set('#3a5fe0'),Math.min(1,Math.max(0,Math.abs(x)*1.7-.35))),.34,null,0)
}

/* ---- silk: one length of thread round a stem, with a soft tuft at its end. Every length is the same one, turned and raised ---- */
const COIL={n:12,r:4.3,turn:TAU*2.15/12,up:2.35};
function strand(k,hi){
  const{r,turn,up}=COIL,P=Array.from({length:9},(_,i)=>{
    const u=i/8,a=(u-1)*turn,q=r-.3*S(PI*u);
    return new T.Vector3(S(a)*q,(u-1)*up-.35*S(PI*u),C(a)*q)
  });
  const line=(w,dy,dz,c)=>{
    const g=new T.TubeGeometry(new T.CatmullRomCurve3(P.map((p,i)=>new T.Vector3(p.x,p.y+dy*S(i*1.7),p.z+dz*C(i*1.7)))),hi?26:9,w,hi?5:3);
    k.add(g,c,.5,null,0)
  };
  line(.034,0,0,'#ffc845');
  line(.018,.1,.1,'#ffb52e');
  if(hi)line(.014,-.11,.07,'#ffe9a0');
  // the tuft: a spindle of threads with loose ends
  k.sp(.13,0,0,r,'#ffe08a',.8,1,1.5,1,hi?12:7);
  for(let i=0;i<(hi?8:4);i++){
    // loops wound round it, each tilted its own way
    const g=new T.TorusGeometry(.2+.025*(i%3),hi?.026:.034,hi?6:4,hi?22:9);
    k.add(g,i%3?'#ffb52e':'#fff0b8',.45,k.m(0,0,r,i*.9,i*1.3,0,.8,1.35,.8),0)
  }
  for(let i=0;i<(hi?10:3);i++){
    const a=i*2.4,q=.42+.13*(i%3),b=i%2?1:-1;
    k.st([S(a)*.1,b*.2,r+C(a)*.1],[S(a)*.26,b*q*1.3,r+C(a)*.26],.012,'#ffd977',3)
  }
}
// the common clam that lies about on the sand: two ribbed, rounded halves like a cockle, a little open to the front, with the soft
// animal to see inside. No pearl: only the giant ones have those. Flat on the sand it looks like a clam from above too (Tyler, Dec 31 2026)
const SHELLC=['#ecd9b8','#a8683f','#74402f','#f8ecd6'].map(c=>new T.Color(c));
function half(k,up,n,rows,hi){
  // a fan from the hinge: v from there to the rim and back again on the inside, every rib on a line of its own
  const P=[],I=[],m=rows+3;
  for(let j=0;j<=m;j++){
    const inn=j>rows,v=inn?[1,.72,.05][j-rows-1]:j/rows;
    for(let i=0;i<=n;i++){
      const w=(i/n-.5)*PI*.985,sw=S(w),cw=C(w),far=.88*cw/(cw*cw+sw*sw*.617),rib=(hi?C(i*PI/2):i%2?-1:1)*Math.sqrt(v)*cw;
      const r=far*v*(inn?.985:1+.022*rib),x=sw*r,z=cw*r-.44,q=Math.min(1,Math.hypot(x/.56,z/.44));
      const top=.235*Math.pow(1-q*q,.62)*(1-.42*z/.44),rim=.03*C(w*6.5)*v*v*v*up;
      P.push(x,inn?Math.max(0,top-.035)-.01*v+rim:top+.014*rib+rim,z)
    }
  }
  for(let j=0;j<m;j++)for(let i=0;i<n;i++){
    const a=j*(n+1)+i,b=a+1,c=a+n+1;
    I.push(a,c,b,b,c,c+1)
  }
  const g=new T.BufferGeometry;
  g.setAttribute('position',new T.Float32BufferAttribute(P,3));
  g.setIndex(I);
  g.computeVertexNormals();
  let e=0;
  k.add(g,()=>{
    const j=Math.floor(e/(n+1)),i=e++%(n+1),low=hi?i%4==2:i%2;
    if(j>rows)return tone.set('#f6d9d2').lerp(other.set('#c9a2c4'),j==rows+1?.05:.5);
    // rings of growth, dark and light, and a shadow between the ribs
    const v=j/rows,ring=hi?S(v*17)*.5+.5:j%2;
    tone.copy(SHELLC[0]).lerp(SHELLC[1],ring*.7).lerp(SHELLC[2],Math.max(0,.4-v)*1.6).lerp(SHELLC[3],v>.95?.6:0);
    return tone.multiplyScalar(low?.72:1)
  },0,null,0)
}
function clam(k,hi){
  const o=k.o,base=(o?o.clone():new T.Matrix4()).multiply(k.m(0,.1,0,.1,0,.05)),n=hi?52:26,rows=hi?11:5;
  k.o=base.clone().multiply(k.m(0,0,0,0,0,PI));
  half(k,-1,n,rows,hi);
  // the upper half swings on the hinge at the back
  k.o=base.clone().multiply(k.m(0,.012,-.42,-.27,0,0)).multiply(k.m(0,0,.42));
  half(k,1,n,rows,hi);
  k.o=base;
  // the animal: a soft cushion with a frilled edge
  const g=new T.SphereGeometry(1,hi?36:18,hi?10:6),p=g.attributes.position;
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=Math.atan2(x,z),e=1-y*y;
    p.setXYZ(i,x*.49,y*.1-.005+e*e*(.05*z+.022*S(a*9)),z*.38+.01)
  }
  g.computeVertexNormals();
  k.add(g,(x,y,z)=>tone.set('#f0a08e').lerp(other.set('#ffe0c8'),Math.min(1,Math.max(0,Math.hypot(x/.47,z/.35)*2.4-1.45))),.12,null,0);
  k.o=o
}
return{MATS,clam,shell,pearls,cushion,strand,COIL}
})();
