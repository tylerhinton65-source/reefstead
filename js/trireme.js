/* ---------- The trireme and the wooden horse, in the Long Sands ----------
   Tyler's own idea, Dec 29 2026. A Greek warship went down with a present on board that never arrived. Pull the horse's tail and a hatch
   opens in its belly (js/game/wonders.js): benches, helmets and shields, a lamp, and air from the Bronze Age. One global: TRIREME.
   Own space: y 0 is the sea floor in the middle, the ship's bow and the horse's nose point at +z, where visitors come from.
   HORSE has the matrix of the horse, and in its space the places of what moves: the hatch, the tail and the eyes. */
const TRIREME=(()=>{
const K=ATLANTIS.kit,{T,PI,TAU,S,C,mix,cl,hash,n3,GOLD,EMBER,geom,sweep,put,tone,lamp,note}=K,{box,turn,bench}=MASONRY,H=HARBOR.kit,{PLASTER,amphora,coil,sprig}=H;
const O=OLDSHIPS.kit,{m4,pose,boxAt,rod}=O;
const PLANK=50,PAINT=47,BRONZE=52,GILT=43,BAND=42,WOOD='#7a5a3c',HIDE='#c49a63',WINE='#a5303a',SEA='#2b74a4',BZ='#b9793f';
const DARK=-.3; // indoors: this much daylight is taken away
let k,small=false;

/* a hollow shape of planks, bent over frames. secs: [x,y,z, half as wide, half as high, which way it runs (0: along z, PI/2: straight up)].
   o.in: seen from inside. o.only(point,angle): which parts to make. e: 2 is round, more is squarer */
const E=2.5;
const ring=(a,w,h)=>{const c=C(a),s=S(a),q=2/E;return[Math.sign(c)*Math.abs(c)**q*w,Math.sign(s)*Math.abs(s)**q*h]};
function smooth(secs,m){
  const L=[],at=(a,b,c,d,t)=>.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t),n=secs.length-1;
  for(let i=0;i<n;i++)for(let j=0;j<m;j++)L.push(secs[i].map((_,q)=>at(secs[Math.max(0,i-1)][q],secs[i][q],secs[i+1][q],secs[Math.min(n,i+2)][q],j/m)));
  L.push(secs[n]);
  return L
}
function loft(secs,o={}){
  const L=smooth(secs,o.m||(small?2:4)),N=o.n||(small?14:26),p=[],u=[],ix=[],W=N+1;
  let run=0;
  const mid=L.reduce((t,s)=>t+(s[3]+s[4]),0)/L.length*PI;
  L.forEach((s,i)=>{
    if(i)run+=Math.hypot(...[0,1,2].map(q=>s[q]-L[i-1][q]));
    for(let j=0;j<=N;j++){
      const a=j/N*TAU-PI/2,[X,Y]=ring(a,Math.max(.01,s[3]+(o.out||0)),Math.max(.01,s[4]+(o.out||0)));
      p.push(s[0]+X,s[1]+Y*C(s[5]),s[2]-Y*S(s[5]));
      u.push(run,j/N*Math.max(.46,Math.round(mid/.46)*.46))
    }
  });
  const P=i=>[p[i*3],p[i*3+1],p[i*3+2]];
  for(let i=0;i<L.length-1;i++)for(let j=0;j<N;j++){
    const a=i*W+j,b=a+W;
    if(o.only&&!o.only([0,1,2].map(q=>(P(a)[q]+P(b+1)[q])/2),(j+.5)/N*TAU-PI/2,i/(L.length-1)))continue;
    o.in?ix.push(a,b,a+1,a+1,b,b+1):ix.push(a,a+1,b,a+1,b+1,b)
  }
  const g=new T.BufferGeometry;
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(u,2));
  g.setIndex(ix);
  g.computeVertexNormals();
  // no seam where it closes
  const n=g.attributes.normal;
  for(let i=0;i<L.length;i++){const a=i*W,b=a+N;for(const q of['X','Y','Z']){const v=(n['get'+q](a)+n['get'+q](b))/2;n['set'+q](a,v);n['set'+q](b,v)}}
  k.add(g,o.c||HIDE,o.glow||0,null,o.kd||PLANK)
}

/* ---------- the horse. Its own space: y 0 where the wheels stand, nose +z ---------- */
const BODY=[[0,7.55,-4.15,.2,.25,0],[0,7.6,-3.95,1.1,1.2,0],[0,7.6,-3.1,1.75,1.8,0],[0,7.35,-1.5,1.95,1.95,0],[0,7.3,.5,1.9,1.9,0],[0,7.5,2.2,1.8,1.95,0],
  [0,7.8,3.3,1.45,1.65,0],[0,7.95,3.9,.8,1,0],[0,8,4.05,.2,.25,0]];
const NECK=[[0,7.9,2.3,1.2,1.6,.95],[0,9.2,3.2,.98,1.45,1],[0,10.7,4,.76,1.12,1.12],[0,12,4.55,.6,.86,1.2],[0,12.75,4.75,.4,.5,1.2],[0,12.95,4.8,.1,.12,1.2]];
const HEAD=[[0,12.75,4.2,.2,.3,-.6],[0,12.62,4.6,.55,.72,-.6],[0,12.25,5.25,.62,.82,-.66],[0,11.6,6.05,.5,.6,-.7],[0,10.95,6.85,.4,.44,-.7],[0,10.6,7.28,.42,.42,-.7],[0,10.42,7.5,.3,.3,-.7],[0,10.38,7.55,.05,.05,-.7]];
const D=-PI/2,FORE=s=>[[s*.95,7.4,2.5,.55,.8,D],[s*1.1,5.9,2.6,.55,.72,D],[s*1.12,4.6,2.62,.34,.4,D],[s*1.12,4.25,2.66,.36,.42,D],[s*1.12,3.2,2.6,.25,.29,D],[s*1.12,2.75,2.66,.32,.4,D],[s*1.12,2.1,2.78,.42,.56,D],[s*1.12,2.04,2.78,.1,.1,D]],
  HIND=s=>[[s*.95,7.7,-2.6,.7,1.1,D],[s*1.12,6.1,-2.65,.66,1.02,D],[s*1.14,4.9,-3.2,.38,.5,D],[s*1.14,4.4,-3.45,.33,.42,D],[s*1.14,3.2,-3.2,.26,.31,D],[s*1.14,2.75,-3.12,.33,.42,D],[s*1.14,2.1,-3,.42,.56,D],[s*1.14,2.04,-3,.1,.1,D]];
const HATCH=[.85,-1.15,1.15],FLOOR=6.25,TOP=2.05; // half as wide, from, to. The floor in the belly, the top of the cart
const inHatch=(x,z,e=0)=>Math.abs(x)<HATCH[0]+e&&z>HATCH[1]-e&&z<HATCH[2]+e;
const bodyL=smooth(BODY,4);
const girth=z=>{for(let i=1;i<bodyL.length;i++)if(z<=bodyL[i][2]){const a=bodyL[i-1],b=bodyL[i],t=cl((z-a[2])/(b[2]-a[2]||1),0,1);return[mix(a[1],b[1],t),mix(a[3],b[3],t),mix(a[4],b[4],t)]}return[8,.1,.1]};
// how far out in the belly a point is: 1 is the outside
const belly=(x,y,z)=>{if(z<-4.1||z>4)return 9;const[c,w,h]=girth(z);return(Math.abs(x/w)**E+Math.abs((y-c)/h)**E)**(1/E)};
const HORSE={m:m4(10.5,0,1,.045,-.85,-.03),hinge:[0,5.52,HATCH[1]],tail:[0,8.35,-3.75],open:0,HATCH,FLOOR,belly,
  // the pocket of air
  inside:(x,y,z)=>belly(x,y,z)<.93&&y>FLOOR-.3};
const hoop=(z,r,c=GOLD)=>{const[y,w,h]=girth(z),P=[];for(let i=0;i<=24;i++){const[X,Y]=ring(i/24*TAU,w+.05,h+.05);P.push([X,y+Y,z])}k.pipe(P,r,c);return P};
const gild=f=>{const v=k.cur.m.length;f();for(let i=v;i<k.cur.m.length;i+=3)k.cur.m[i+1]=GILT};
// a hoplite's shield, its face up (+y). mark: what is painted on it
function shield(x,y,z,rx,ry,rz,mark,c=BZ,s=1){
  const o=k.o;
  k.o=o.clone().multiply(k.m(x,y,z,rx,ry,rz,s,s,s));
  turn(k,[[0,-.02],[.4,-.03],[.56,-.1],[.62,-.1],[.62,-.06],[.55,-.04],[.4,.08],[.2,.13],[0,.14]],0,0,0,c,BRONZE,small?14:26);
  const ink=(P,h=.02)=>{const s=new T.Shape;P.forEach((p,i)=>s[i?'lineTo':'moveTo'](p[0],-p[1]));const g=new T.ShapeGeometry(s);g.rotateX(-PI/2);k.add(g,mark[1],0,k.m(0,.135+h,0),PAINT)};
  if(mark[0]=='V')for(const e of[-1,1])ink([[0,.3],[e*.3,-.28],[e*.18,-.28],[0,.1]],.01);
  if(mark[0]=='sun'){for(let i=0;i<8;i++){const a=i/8*TAU;ink([[S(a-.16)*.16,C(a-.16)*.16],[S(a)*.36,C(a)*.36],[S(a+.16)*.16,C(a+.16)*.16]].reverse(),.005)}turn(k,[[.13,0],[.1,.02],[0,.025]],0,.14,0,mark[1],PAINT,12)}
  if(mark[0]=='ring')put(k,sweep([[.34,.1],[.34,.125],[.26,.145],[.26,.1]],0,TAU,small?14:24),mark[1],PAINT);
  k.o=o
}
function helmet(x,y,z,ry,s=1,c=WINE){
  const o=k.o;
  k.o=o.clone().multiply(k.m(x,y,z,0,ry,0,s,s,s));
  put(k,sweep([[.17,0],[.18,.1],[.175,.2],[.13,.31],[.05,.36],[0,.365]],-2.55,2.55,small?12:22,{round:1}).rotateY(PI),BZ,BRONZE);
  // the front: two cheeks and a guard for the nose, with the dark between them
  k.sp(.155,0,.16,0,'#14100c',0,1,1.05,1,12);
  for(const e of[-1,1]){box(k,.085,.17,.03,e*.085,.06,.16,BZ,.01,BRONZE);box(k,.15,.05,.03,e*.07,.25,.145,BZ,.01,BRONZE)}
  box(k,.035,.17,.035,0,.17,.175,BZ,.01,BRONZE);
  // the crest
  const P=[],q=new T.Shape;
  for(let i=0;i<=12;i++){const a=mix(-.55,2.35,i/12);P.push([-C(a+.35)*.2,.17+S(a+.35)*.21,.33])}
  for(let i=0;i<=12;i++){const a=mix(-.55,2.35,i/12)+.35,r0=.19,r1=.31;i?0:q.moveTo(C(a)*-r0,.17+S(a)*r0);q.lineTo(C(a)*-r1,.17+S(a)*r1)}
  for(let i=12;i>=0;i--){const a=mix(-.55,2.35,i/12)+.35;q.lineTo(C(a)*-.19,.17+S(a)*.19)}
  const g=new T.ExtrudeGeometry(q,{depth:.05,bevelEnabled:false});
  g.translate(0,0,-.025);
  put(k,g,c,PAINT,0,0,0,0,PI/2,0);
  k.o=o
}
function wheel(x,z){
  const o=k.o;
  k.o=o.clone().multiply(k.m(x,1.18,z,0,0,PI/2));
  put(k,sweep([[.95,-.16],[1.2,-.16],[1.2,.16],[.95,.16],[.95,-.16]],0,TAU,small?18:34),WOOD,PLANK);
  put(k,sweep([[1.19,-.19],[1.25,-.19],[1.25,.19],[1.19,.19]],0,TAU,small?18:34),BZ,BRONZE);
  put(k,sweep([[0,-.32],[.2,-.3],[.3,-.2],[.3,.2],[.2,.3],[0,.32]],0,TAU,12,{round:1}),GOLD,GILT);
  for(let i=0;i<8;i++){const a=i/8*TAU;k.st([S(a)*.25,0,C(a)*.25],[S(a)*1,0,C(a)*1],.085,i%2?WINE:HIDE,7)}
  k.o=o
}
function horse(outside){
  const out=([x,y,z],a)=>!(y<6.2&&inHatch(x,z,.02));
  if(outside){
    loft(BODY,{only:out,m:small?3:5,n:small?18:34});
    loft(NECK);
    loft(HEAD);
    for(const s of[-1,1])for(const L of[FORE(s),HIND(s)])loft(L,{n:small?10:18,only:([x,y,z])=>belly(x,y,z)>.94})
    // the cart it stands on
    for(let i=0;i<(small?6:11);i++){const n=small?6:11;box(k,4.3/n-.03,.34,10.4,-2.15+(i+.5)*4.3/n,TOP-.17,-.1,tone('#8d6a43',i,.16),.03,PLANK)}
    for(const z of[-4.2,0,4])box(k,4.5,.3,.42,0,TOP-.48,z,WOOD,.04,PLANK);
    for(const z of[-3.4,3.2]){put(k,new T.CylinderGeometry(.13,.13,5.4,10),WOOD,PLANK,0,1.18,z,0,0,PI/2);for(const s of[-1,1])wheel(s*2.55,z)}
    // gold: hoops round the body, a collar with a sun on it, the bridle, and nails in rows
    gild(()=>{
      for(const z of[-3.1,-1.75,1.55,2.9])hoop(z,.07);
      const nk=(i,r)=>{const s=smooth(NECK,4)[i],P=[];for(let j=0;j<=20;j++){const[X,Y]=ring(j/20*TAU,s[3]+.04,s[4]+.04);P.push([X,s[1]+Y*C(s[5]),s[2]-Y*S(s[5])])}k.pipe(P,r,GOLD)};
      nk(5,.1);nk(11,.06);
      const hd=(i,r)=>{const s=smooth(HEAD,4)[i],P=[];for(let j=0;j<=18;j++){const[X,Y]=ring(j/18*TAU,s[3]+.03,s[4]+.03);P.push([X,s[1]+Y*C(s[5]),s[2]-Y*S(s[5])])}k.pipe(P,r,GOLD);return s};
      hd(8,.05);hd(16,.055);
      for(const s of[-1,1]){k.pipe([[s*.66,12.3,5.1],[s*.56,11.7,5.9],[s*.46,11.1,6.7]],.045,GOLD);k.pipe([[s*.47,11,6.7],[s*.95,10.3,5.6],[s*1.1,9.6,4.1],[s*.9,9.7,2.6]],.05,GOLD)}
    });
    put(k,sweep([[0,.12],[.4,.1],[.55,.02],[.6,-.04]].reverse(),0,TAU,small?14:26,{round:1}),GOLD,GILT,0,9.05,4.62,PI/2-.55);
    for(let i=0;i<12;i++){const a=i/12*TAU,o=k.o;k.o=o.clone().multiply(k.m(0,9.05,4.6,-.55,0,a));put(k,new T.ConeGeometry(.1,.42,4),GOLD,GILT,0,.76,0);k.o=o}
    // the blanket, with a border of keys
    const over=(z0,z1,a0)=>([x,y,z],a)=>z>z0&&z<z1&&S(a)>a0;
    loft(BODY,{only:over(-1.5,1.35,-.12),out:.07,c:SEA,kd:PAINT,m:small?4:10,n:small?18:44});
    loft(BODY,{only:over(-1.62,1.47,-.3),out:.045,c:WINE,kd:PAINT,m:small?4:10,n:small?18:44});
    for(const s of[-1,1])for(let i=0;i<5;i++){const z=-1.2+i*.6,[y,w,h]=girth(z);put(k,new T.ConeGeometry(.09,.36,6),GOLD,GILT,s*(w+.06),y-.78,z,PI)}
    // the mane: boards, cut like waves. Ears, eyes, nostrils and a mouth
    const M=smooth(NECK,small?3:5);
    M.forEach((s,i)=>{if(i<2||i>M.length-3)return;const y=s[1]+(s[4]+.16)*C(s[5]),z=s[2]-(s[4]+.16)*S(s[5]);const o=k.o;k.o=o.clone().multiply(k.m(0,y,z,-s[5]+.25,0,0));box(k,.2+i%2*.012,.72+.12*S(i*1.3),.36,0,.14,0,i%2?WINE:'#c8453f',.04,PAINT);k.o=o});
    for(let i=0;i<4;i++){const o=k.o;k.o=o.clone().multiply(k.m(0,13.2-.17*i,4.62+.32*i,.75+.1*i,0,0));box(k,.224+i%2*.012,.6-.07*i,.3,0,.06,0,i%2?WINE:'#c8453f',.04,PAINT);k.o=o}
    for(const s of[-1,1]){
      const o=k.o;k.o=o.clone().multiply(k.m(s*.38,13.1,4.62,-.12,s*.3,-s*.16));
      put(k,sweep([[.03,0],[.2,.16],[.21,.4],[.1,.75],[0,.95]],0,TAU,small?8:14,{round:1}).scale(1,1,.55),HIDE,PLANK);
      put(k,sweep([[.02,.12],[.13,.24],[.13,.42],[.02,.72]],0,TAU,8,{round:1}).scale(1,1,.3),WINE,PAINT,0,0,.09);k.o=o;
      // an almond of white, then blue and black. When the hatch is open a light burns behind it
      k.sp(.24,s*.6,12.38,5.28,'#f6ecd2',0,.32,.72,1.25,16);k.sp(.15,s*.665,12.37,5.3,SEA,0,.26,1,1,14);k.sp(.075,s*.7,12.37,5.31,'#14100c',0,.3,1,1,10);
      k.pipe([[s*.62,12.52,4.95],[s*.7,12.66,5.25],[s*.62,12.5,5.62]],.045,'#5a3a24');
      k.sp(.085,s*.36,10.78,7.2,'#3a2416',0,.5,1,1.2,10);k.pipe([[s*.3,10.42,7.3],[s*.42,10.62,6.95],[s*.44,10.85,6.6]],.03,'#5a3a24')
    }
    return
  }
  // inside
  loft(BODY,{in:1,out:-.2,only:out,glow:DARK,c:'#a87c4c',m:small?3:5,n:small?18:30});
  for(let z=-3.1;z<3.2;z+=.32){
    const[c,w,h]=girth(z),v=Math.min(1,Math.abs((FLOOR-.1-c)/h)),W=w*(1-v**E)**(1/E)-.14;
    if(W<.2)continue;
    const cut=inHatch(0,z,.1),c1=tone('#94704a',z*7,.16),n=cut?[[-W,-HATCH[0]],[HATCH[0],W]]:[[-W,W]];
    for(const[a,b]of n)if(b-a>.1)put(k,K.hewn(b-a,.16,.3,.02),c1,PLANK,(a+b)/2,FLOOR-.08,z,0,0,0,DARK)
  }
  // the frame of the hatch, down through floor and hull
  for(const s of[-1,1]){put(k,K.hewn(.12,.95,2.5,.02),WOOD,PLANK,s*(HATCH[0]+.05),5.82,0,0,0,0,-.15);put(k,K.hewn(1.9,.95,.12,.02),WOOD,PLANK,0,5.82,s*1.2,0,0,0,-.15)}
  for(const z of[-2.3,1.7]){const P=hoopIn(z);k.pipe(P,.09,'#6d4d2d')}
  const V=k.cur.m.length;
  for(const s of[-1,1])for(const[z,l]of[[-2.05,1.5],[2.05,1.5]]){box(k,.5,.09,l,s*1.12,FLOOR+.45,z,HIDE,.02,PLANK);for(const e of[-1,1])box(k,.4,.42,.09,s*1.12,FLOOR+.2,z+e*l*.38,WOOD,.02,PLANK)}
  helmet(1.1,FLOOR+.5,-2.3,-1.4);helmet(1.12,FLOOR+.5,-1.75,-1.8,1,SEA);helmet(-1.1,FLOOR+.5,-2.2,1.2,1,'#e0a03c');helmet(-1.12,FLOOR+.5,1.7,1.9);helmet(1.1,FLOOR+.5,2.35,-2,1,'#e0a03c');
  shield(1.58,7.65,-2.1,0,0,1.42,['sun',WINE]);shield(-1.56,7.65,-2.1,0,0,-1.42,['V',WINE]);shield(1.5,7.75,1.95,0,0,1.38,['ring',SEA],'#c98a4a');shield(-1.5,7.75,1.95,0,0,-1.38,['sun',SEA]);
  for(let i=0;i<5;i++){const x=-.35+i*.14;k.st([x*1.4,FLOOR,-3.3],[x*.9,8.75,-3.45],.022,HIDE,6);put(k,new T.ConeGeometry(.05,.24,6),BZ,BRONZE,x*.9,8.85,-3.46)}
  // sandals, a jug, a game that somebody was winning
  amphora(k,-.95,FLOOR,2.75,.42,1);amphora(k,1.35,FLOOR,1.12,.36,2);
  for(let i=0;i<5;i++)k.sp(.035,-1.12+hash(i,2)*.3,FLOOR+.53,2.3+hash(i,5)*.4,'#efe3c4',0,1.5,.8,1,8);
  for(const s of[-1,1])box(k,.11,.04,.27,.75+s*.09,FLOOR+.03,-1.6+s*.06,'#8a5a34',.015,PAINT,s*.1);
  for(let i=V;i<k.cur.m.length;i+=3)if(!k.cur.m[i])k.cur.m[i]=-.16;
  put(k,K.hewn(2.1,.72,.07,.02),WOOD,PLANK,0,7.98,2.8,0,0,0,DARK);
  // the lamp under the ridge
  k.st([0,9.1,0],[0,8.72,0],.02,GOLD,5);turn(k,[[0,-.12],[.13,-.1],[.18,0],[.12,.05],[0,.05]],0,8.62,0,GOLD,GILT,14);K.shard(k,0,8.77,0,.07,.24,0,0,EMBER);
  const c=new T.Vector3(0,8.55,0).applyMatrix4(k.o);
  lamp(c.x,c.y,c.z,3,7.5,EMBER,3)
}
const hoopIn=z=>{const[y,w,h]=girth(z),P=[];for(let i=0;i<=20;i++){const[X,Y]=ring(i/20*TAU,w-.24,h-.24);P.push([X,y+Y,z])}return P};
function horseSolid(add){
  add((x,y,z)=>{
    const q=belly(x,y,z);
    if(q>1)return false;
    if(inHatch(x,z)&&y<FLOOR+.2)return!HORSE.open;
    return q>.86||y<FLOOR&&y>FLOOR-.35
  });
  add(boxAt(0,TOP-.2,-.1,4.4,.5,10.5));
  for(const L of[NECK,HEAD])for(let i=1;i<L.length;i++)add(rod(L[i-1].slice(0,3),L[i].slice(0,3),Math.max(.3,L[i][3]*.95)));
  for(const s of[-1,1]){
    for(const L of[FORE(s),HIND(s)])for(let i=1;i<L.length;i++)add(rod(L[i-1].slice(0,3),L[i].slice(0,3),Math.max(.2,L[i][3]*.95)));
    for(const z of[-3.4,3.2])add(boxAt(s*2.55,1.18,z,.4,2.4,2.4))
  }
}

/* ---------- the ship ---------- */
const SHIP=m4(-7.5,-.75,-1,.02,.1,-.13);
const HULL={L:37,B:2.75,D:3.7,sharp:.46,stripes:['#2f3c46','#2f3c46','#2f3c46',WINE,WINE,'#e0a03c'],
  // the hole that sank her, on the side of the horse
  gone:(z,y,s)=>s>0?Math.hypot((z+3)/3.3,(y-1.7)/1.75)-1+(n3(z*1.3,y*1.3,4)-.5)*.6:1};
const DECK=3.05,SAIL=11;
function ship(o,part){
  pose(SHIP,add=>{
    if(part==0){
      const h=O.hull(HULL,add);
      O.eyes(h,3.35,15);
      // the ram: three bronze blades, one above the other
      k.sp(1,0,1.35,16.4,BZ,0,.55,.8,1.9,small?10:18);
      for(let v=k.cur.m.length-3;v>=0&&k.cur.m[v+1]==0;v-=3)k.cur.m[v+1]=BRONZE;
      for(const y of[.85,1.35,1.85])put(k,K.hewn(.7,.16,2.4,.05),BZ,BRONZE,0,y,18.4);
      put(k,K.hewn(.2,1.5,2.2,.05),BZ,BRONZE,0,1.35,18.2);
      add(boxAt(0,1.35,17.7,1,1.6,3.8));
      // the tail curls up over the helmsman like a wave, and opens into a fan
      for(let i=0;i<5;i++){const s=(i-2)*.34;k.pipe([[s*.5,3.6,-16.6],[s*.8,6,-18.2],[s,8.6,-17.8],[s*1.5,10.3,-15.9],[s*2,10.6+.15*i%2,-14.2-.2*Math.abs(i-2)]],.17,i%2?WINE:'#e0a03c')}
      put(k,sweep([[0,.14],[.4,.1],[.55,-.05]].reverse(),0,TAU,small?12:22),GOLD,GILT,0,8.3,-16.95,-PI/2+.35);
      add(rod([0,3.6,-16.6],[0,8.6,-17.8],.7));
      return
    }
    const h={half:(z,y)=>{const q=Math.min(1,Math.abs(z/18.5)),a=HULL.D*.75*q**5,b=HULL.D*(1+.42*q**3),v=(y-a)/(b-a);return v<=0?0:HULL.B*(1-q**2.7)**.62*Math.min(1,v)**HULL.sharp}};
    if(part==1){
      O.deck(h,add,DECK,-15.5,15.5,[[-.9,-7,.9,-3.6],[-.9,4.2,.9,7.4]]);
      // the outrigger the top row pulls on, with a rail of shields
      for(const s of[-1,1]){
        for(const[y,w]of[[3.1,.16],[3.95,.14]])for(let i=0;i<12;i++){const z=-11+i*2,x=q=>h.half(q,3.3)+.42;if(s>0&&i==4&&y>3.5)continue;k.st([s*x(z),y,z],[s*x(z+2),y,z+2],w*.6,WOOD,7)}
        for(let i=0;i<13;i++){const z=-11+i*2;k.st([s*(h.half(z,3)-.2),2.7,z],[s*(h.half(z,3.3)+.42),3.95,z],.07,WOOD,6)}
        for(let i=0;i<7;i++){const z=-10+i*3.3;if(hash(i,s+3)<.2)continue;shield(s*(h.half(z,3.3)+.55),3.62,z,0,0,-s*(PI/2-.12),[['sun','V','ring'][i%3],i%2?WINE:PLASTER],i%2?BZ:'#c98a4a')}
        add((x,y,z)=>y>3&&y<4.1&&Math.abs(z)<11.3&&Math.abs(x*s-h.half(z,3.3)-.42)<.22)
      }
      // steering oars, and the captain's chair
      for(const s of[-1,1]){k.st([s*2,5,-13.6],[s*2.9,-.1,-16.2],.12,WOOD,7);box(k,.14,2.4,.9,s*2.8,.7,-15.9,WOOD,.04,PLANK)}
      box(k,1.2,.16,1.1,0,DECK+.75,-13.4,WINE,.04);box(k,1.2,1.5,.14,0,DECK+1.4,-13.95,HIDE,.04,PLANK);for(const s of[-1,1]){box(k,.14,.5,1,s*.55,DECK+1.05,-13.4,HIDE,.03,PLANK);box(k,.14,.75,.9,s*.5,DECK+.4,-13.4,HIDE,.03,PLANK);k.sp(.12,s*.6,DECK+2.2,-13.95,GOLD,0,1,1,1,10)}
      add(boxAt(0,DECK+.9,-13.6,1.3,1.8,1.2));
      // rowing benches down below, seen through the hole
      for(let i=0;i<9;i++)box(k,3,.12,.42,0,1.45,-9.5+i*2.1,tone(HIDE,i,.1),.03,PLANK);
      return
    }
    if(part==2){
      // the mast still stands, a little tired, with what is left of the sail
      k.st([0,.6,1.6],[.5,16.5,.6],.27,WOOD,small?7:12);add(rod([0,.6,1.6],[.5,16.5,.6],.36));
      k.st([-6.6,14.1,1],[7.4,15.2,1],.17,WOOD,8);O.sail(.4,14.55,1.1,13,10.2,WINE,PLASTER,SAIL,2);
      turn(k,[[.24,0],[.4,.1],[.36,.3],[.1,.42],[.05,.8],[0,.9]],.5,16.4,.6,GOLD,GILT);
      for(const s of[-1,1])for(const z of[-6.5,8.5])k.st([.45,15.6,.7],[s*(h.half(z,3.3)+.3),4,z],.035,'#b99a64',4);
      k.st([.45,15.9,.7],[0,5,17],.035,'#b99a64',4);k.st([.45,15.9,.7],[0,8.2,-17],.035,'#b99a64',4);
      return
    }
    // three rows of oars. Some broke, some are gone
    const n=small?9:17;
    for(const s of[-1,1])for(let r=0;r<3;r++)for(let i=0;i<n;i++){
      const z=-10+i*20/(n-1)+r*.35,q=hash(i+r*20,s+2);
      if(q<.16||s>0&&r<2&&z>-6.4&&z<.6)continue;
      const x=h.half(z,[1.5,2.1,3][r])+[0,0,.42][r],y=[1.6,2.25,3.2][r],L=[3.2,3.7,4.3][r],cut=q>.86?.45:1,a=.42+.09*r+(hash(i,r+s)-.5)*.16,f=(hash(r,i+s)-.5)*.5;
      const e=[s*(x+C(a)*L*cut),y-S(a)*L*cut,z+f*cut];
      k.st([s*(x-.5),y+.2,z-f*.1],e,.05,tone(HIDE,i+r,.14),5);
      if(cut==1){const o=k.o;k.o=o.clone().multiply(k.m(e[0],e[1],e[2],0,s*-f*.3,-s*a));box(k,.95,.05,.24,s*.4,0,0,tone(HIDE,i,.14),.015,PLANK);k.o=o}
    }
  },21)
}
function sands(o){ // what fell out, and the way the horse was meant to go
  const g=o.g,lay=(x,z,f,up=0,ry=0)=>k.at(x,g(x,z)+up,z,ry,f);
  for(let i=0;i<(small?9:22);i++){const x=-4+hash(i,1)*8.5,z=-7.5+hash(i,2)*9;if(x>5.6&&z>-6)continue;amphora(k,x,g(x,z)-.12,z,.8+hash(i,3)*.35,i,hash(i,4)<.72)}
  [[1.5,7.5,'sun',WINE],[4.2,-8.6,'V',WINE],[-1.4,11,'ring',SEA],[15.6,8.2,'sun',SEA],[3,3.2,'V',PLASTER]].forEach(([x,z,m,c],i)=>shield(x,g(x,z)+.14,z,(hash(i,1)-.5)*.5,i*2,(hash(i,2)-.5)*.5,[m,c],i%2?'#c98a4a':BZ,1.25));
  [[2.2,8.6,.5],[14.7,-7,2],[5,-3,3.4]].forEach(([x,z,r])=>helmet(x,g(x,z)-.03,z,r,1.35));
  for(let i=0;i<6;i++){const x=1.5+hash(i,8)*14,z=6+hash(i,9)*7,a=hash(i,7)*TAU;k.st([x-S(a)*2,g(x-S(a)*2,z-C(a)*2)+.06,z-C(a)*2],[x+S(a)*2,g(x+S(a)*2,z+C(a)*2)+.06,z+C(a)*2],.05,HIDE,5)}
  // two ruts in the sand behind the wheels: planks laid for them, half buried, and the rope they pulled on
  for(let i=0;i<9;i++)for(const s of[-1,1]){const p=new T.Vector3(s*2.55,0,-5.2-i*.95).applyMatrix4(HORSE.m);if(hash(i,s+9)<.15)continue;k.at(p.x,g(p.x,p.z)-.05,p.z,-.18+(hash(i,s)-.5)*.5,()=>box(k,1.6,.16,.5,0,.05,0,tone('#8d6a43',i+s,.16),.03,PLANK))}
  const a=new T.Vector3(0,1.9,5).applyMatrix4(HORSE.m),R=[[a.x,a.y,a.z]];
  for(let i=1;i<=9;i++){const x=a.x+S(i*.9)*1.3-i*.5,z=a.z+i*.85;R.push([x,g(x,z)+.07,z])}
  k.pipe(R,.09,'#b99a64');lay(.4,15.2,()=>coil(k,0,0,0,.8,4));
  coil(k,16.4,g(16.4,-3.4),-3.4,.7,3);
  // a stone anchor
  lay(-13.4,12,()=>{put(k,K.hewn(1.3,2,.4,.12),'#a89f8c',40,0,.6,0,.5,0,.15);k.add(new T.TorusGeometry(.3,.07,6,14),'#b99a64',0,k.m(0,1.7,.4,.5),PAINT)},0,.6);
  // what has moved in
  const v=new T.Vector3;
  for(let i=0;i<(small?14:46);i++){const s=i%2?1:-1,z=-17+hash(i,31)*34,w=3+hash(i,32)*2.6;v.set(s*w,0,z).applyMatrix4(SHIP);if(v.x>4&&v.z>-7&&v.z<9)continue;sprig(v.x,g(v.x,v.z)-.06,v.z,hash(i,33),hash(i,34),.9)}
  for(let i=0;i<(small?5:16);i++){v.set((hash(i,41)-.5)*2.6,DECK+.02,-12+hash(i,42)*25).applyMatrix4(SHIP);sprig(v.x,v.y,v.z,hash(i,43)*.6,hash(i,44),.6)}
  for(let i=0;i<(small?4:12);i++){const q=i/12*TAU,x=10.5+S(q)*(4.6+hash(i,51)*1.6),z=1+C(q)*(7+hash(i,52)*1.5);sprig(x,g(x,z)-.05,z,hash(i,53),hash(i,54),.8)}
}
// both stand on the sand where they are, not on the sand in the middle
const settle=g=>{
  HORSE.m.elements[13]=g(10.5,1)-.22;
  SHIP.elements[13]=(g(-7.5,-1)*2+g(-8.5,-12)+g(-6.5,10))/4-.75
};
const site=NOOKKIT.add({id:'trireme',name:'The Gift That Never Arrived',sub:'A Greek warship, and a very large wooden horse. Nobody ever opened it.',
  hint:'Three rows of oars, somewhere in the Long Sands.',region:'sands',x:-525,z:570,ry:.5,r:25,
  bare:[[-7.5,-1,8],[-7,10,7],[-8,-12,7],[10.5,1,8.5],[2,6,6],[2,-5,6],[9,-9,5]],
  stand:[5,3.4,29],look:[1,5.5,0],plan(g){settle(g);const p=new T.Vector3(-1.12,FLOOR+.72,-1.75).applyMatrix4(HORSE.m);return[p.x,p.y,p.z]},
  cols:[[-7.5,-10,5,6],[-7.5,-1,5,16],[-7,9,5,6],[10.5,-1.5,3.6,10],[10.2,4.5,2.6,13.4]],
  signs:[['DAY 9. STILL WAITING',1.75,0,8.12,2.74,PI,'#3a2416','#d9b27a'],['FOR SOMEBODY TO PULL US IN',1.75,0,7.84,2.74,PI,'#3a2416','#d9b27a']],
  *build(o){
    small=o.small;
    settle(o.g);
    const step=function*(n,at,r,f,see){k=o.open(n,at,r,see);f();yield o.part()};
    yield*step('hull',[-7.5,3,-1],21,()=>ship(o,0));
    yield*step('deck',[-7.5,3,-1],20,()=>ship(o,1));
    yield*step('mast',[-7.5,10,0],12,()=>ship(o,2));
    yield*step('oars',[-7.5,2,-1],14,()=>ship(o,3),170);
    const on=f=>{const q=k.o;k.o=HORSE.m.clone();f();k.o=q};
    yield*step('horse',[10.5,7,1],9,()=>{on(()=>horse(1));pose(HORSE.m,horseSolid,8)});
    yield*step('horse inside',[10.5,7,1],6,()=>on(()=>horse(0)),45);
    yield*step('sand',[3,1,2],20,()=>sands(o),150)
  }});
/* what moves, each in the horse's space round its own hinge */
const door=q=>{k=q;const o=k.o;
  for(let i=0;i<5;i++)box(k,.33,.13,2.24,-.67+i*.335,-.06,1.13,tone(HIDE,i,.12),.02,PLANK);
  for(const z of[.35,1.1,1.85])box(k,1.6,.1,.16,0,.05,z,WOOD,.02,PLANK);
  k.add(new T.TorusGeometry(.13,.028,6,14),BZ,0,k.m(0,-.2,1.95,0,PI/2),BRONZE);k.o=o};
const tail=q=>{k=q;
  for(let i=0;i<9;i++){const a=i/9*TAU,s=S(a)*.2,c=C(a)*.2;k.pipe([[s*.4,0,.1],[s,.18+c*.5,-.55],[s*1.4,-.7,-1.1-c],[s*1.8,-2.2,-1.15-c*1.4],[s*1.2,-3.6,-.85-c],[s*.3,-4.4,-.75]],.1,i%2?WINE:'#c8453f')}
  put(k,sweep([[.3,-.12],[.36,-.05],[.36,.05],[.3,.12]],0,TAU,16,{round:1}),GOLD,GILT,0,.05,-.45,-1.3);put(k,sweep([[.36,-.14],[.42,-.05],[.42,.05],[.36,.14]],0,TAU,16,{round:1}),GOLD,GILT,0,-2.3,-1.16)};
const eyes=q=>{k=q;for(const s of[-1,1])k.sp(.17,s*.655,12.37,5.3,EMBER,1,.34,1,1,14)};
return{HORSE,SHIP,site,door,tail,eyes,shield,helmet,loft(q,s,secs,o){k=q;small=s;loft(secs,o)}}
})();
