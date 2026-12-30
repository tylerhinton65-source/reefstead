/* ---------- the grand buildings of the three cities, on the hills behind Farewell Harbor ----------
   Carthage: the temple of Eshmun at the top of sixty steps, two bronze elephants and the stable they came from.
   Rhodes: a Doric temple of Helios with the four horses of the sun, a theater in the slope, and stones shot at the city in the siege.
   Alexandria: the Serapeum, with a street of sphinxes, two obelisks and the smaller library under its floor.
   Where they stand is in js/village.js (TOPS, STAIR, THEATER, AVENUE), because the ground is shaped for them.
   Load after js/village.js. One global: QUARTERS. */
const QUARTERS=(()=>{
const V=HARBOR.land;
if(!V)return{};
const K=ATLANTIS.kit,H=HARBOR,M=MASONRY,{T,PI,TAU,S,C,mix,cl,ss,hash,n3,frame,within,note,post,block,bar,geom,hewn,sweep,put,tone,blk,column,rubble,lamp,light,brazier,scrolls,lantern,grow,skinOf,bustParts,smin,smax,ell,lim,shard,DARK,GOLD,AQUA,EMBER}=K;
const{STONE,PALE,SAND,PLASTER,CLAY,SKY,ROSE,OCHRE,WET}=H.kit,{WOOD,WINE,NAVY,TEAL}=M,BRONZE='#b9793f',GRANITE='#c9907c',WHITE='#fff6e6';
let k=null,small=false;
const box=(w,h,d,x,y,z,c,e=.05,kd=47,ry=0)=>blk(k,w,h,d,x,y,z,c,0,ry,0,e,kd);
// a block you can also bump into
const solid=(w,h,d,x,y,z,c,kd=40)=>{blk(k,w,h,d,x,y,z,c,0,0,0,.07,kd);block(x,z,w,d,y-h/2,y+h/2)};
const place=(t,y=t[3],ry=Math.atan2(-t[0],-t[1]))=>frame(t[0],t[1],y,ry);
const EF=place(V.TOPS.eshmun,V.STAIR.y),HF=place(V.TOPS.helios,V.TOPS.helios[3]+.2),SF=frame(V.TOPS.serapis[0]+1,V.TOPS.serapis[1],V.TOPS.serapis[3]+4.6,0),TF=frame(V.THEATER.x,V.THEATER.z,V.THEATER.y,V.THEATER.ry);

/* ---------- a plain Doric column: no foot, a cushion and a square slab on top. cut: how much of it still stands ---------- */
function doric(x,y,z,r,h,cut=1){
  const n=small?10:18,top=t=>r*(1-.2*t+.03*S(t*PI)),P=[],H1=cut<1?h*cut:h-r*1.1;
  for(let i=0;i<=3;i++)P.push([top(i/3*H1/h),H1*i/3]);
  const id=Math.round(x*5+z*3),jag=a=>cut<1?(hash(Math.round(a/TAU*n)%n,id)-.5)*r*1.2:0,g=sweep(P,0,TAU,n,{round:1,rough:jag}),u=g.attributes.uv;
  for(let i=0;i<u.count;i++)u.setX(i,(i>>1)%(n+1)/n);
  put(k,g,tone(PALE,id,.05),41,x,y,z);
  if(cut<1){put(k,sweep([[top(H1/h),H1-.05],[0,H1+.1]],0,TAU,n),PALE,47,x,y,z);post(x,z,r*1.05,y,y+H1);return}
  put(k,sweep([[r*.8,0],[r*1.25,r*.5],[r*1.25,r*.62]],0,TAU,n,{round:1}),PALE,47,x,y+H1,z);
  put(k,hewn(r*2.7,r*.5,r*2.7,.05),PALE,47,x,y+h-r*.25,z);
  post(x,z,r*1.05,y,y+h)
}
// broad steps all round, n of them, the top one w by d at y 0
function steps(w,d,n,h=.42,run=.55,deep=2){for(let i=0;i<n;i++){const e=(n-i-1)*run*2,H=i?h+.3:h+deep;put(k,hewn(w+e,H,d+e,.06),tone(PALE,i,.05),40,0,-(n-1-i)*h-H/2,0);block(0,0,w+e,d+e,-(n-1-i)*h-H,-(n-1-i)*h)}}
// a floor of big plates, seen from above only
const plates=(w,d,x,y,z,c=PALE,kd=44)=>{const g=new T.PlaneGeometry(w,d);g.rotateX(-PI/2);const p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<4;i++)u.setXY(i,p.getX(i)+x+90,p.getZ(i)+z);put(k,g,c,kd,x,y,z)};
// the four beams on top of a square of columns
const beams=(w,d,y,h,t,c=PALE,skip=[])=>{for(const s of[-1,1]){if(!skip.includes('z'+s)){box(w+t,h,t,0,y+h/2,s*d/2,c,.06,40);block(0,s*d/2,w+t,t,y,y+h)}if(!skip.includes('x'+s)){box(t,h-.02,d-t,s*w/2,y+h/2,0,c,.06,40);block(s*w/2,0,t,d-t,y,y+h)}}};

/* ---------- figures, sculpted once and used again ---------- */
const sphinxD=(x,y,z)=>{ // a lion lying down with the head of a king
  const a=Math.abs(x);
  let d=ell(x,y,z,0,.85,-.55,.5,.55,1.35);
  d=smin(d,ell(a,y,z,.42,.62,-1.35,.3,.55,.6),.12);
  d=smin(d,lim(a,y,z,[.5,.18,-1.2],[.55,.14,-.35],.17,.13),.08);
  d=smin(d,ell(x,y,z,0,1.15,.45,.44,.68,.45),.25);
  d=smin(d,lim(a,y,z,[.33,.5,.35],[.34,.17,1.6],.24,.15),.1);
  d=smin(d,lim(x,y,z,[0,1.6,.5],[0,1.95,.55],.27,.25),.1);
  let h=ell(x,y,z,0,2.14,.62,.27,.36,.3);
  h=smin(h,lim(x,y,z,[0,2.16,.9],[0,2.05,.95],.03,.045),.04);
  h=smax(h,-ell(a,y,z,.11,2.2,.93,.07,.045,.06),.03);
  h=smin(h,lim(x,y,z,[0,1.86,.82],[0,1.6,.88],.05,.06),.02);
  // the striped cloth of a pharaoh
  let n=ell(x,y,z,0,2.24,.5,.4,.36,.32);
  n=smin(n,ell(a,y,z,.33,1.9,.5,.2,.4,.16),.08)+.012*S(y*46);
  n=smax(n,-ell(x,y,z,0,2.1,.95,.25,.4,.35),.03);
  return Math.max(smin(d,Math.min(h,n),.03),-y)
};
const horseD=(x,y,z)=>{ // the front of a horse, rearing up out of the waves
  const a=Math.abs(x);
  let d=ell(x,y,z,0,.5,-.5,.5,.75,.95);
  d=smin(d,ell(x,y,z,0,1.05,.1,.46,.6,.5),.2);
  d=smin(d,lim(x,y,z,[0,1.3,.15],[0,2.25,.55],.38,.23),.18);
  d=smin(d,lim(x,y,z,[0,2.35,.6],[0,1.95,1.25],.23,.12),.12);
  d=smin(d,lim(a,y,z,[.07,2.45,.55],[.12,2.72,.5],.07,.02),.03);
  d=smax(d,-ell(a,y,z,.19,2.3,.78,.05,.05,.07),.02);
  d=smin(d,lim(x,y,z,[0,2.62,.45],[0,1.35,-.32],.09,.11)+.035*S(y*17+z*9),.05);
  const s=x>0?.3:0;
  d=smin(d,lim(a,y,z,[.26,.95,.3],[.28,.95+s,1.15],.17,.1),.1);
  d=smin(d,lim(a,y,z,[.28,.95+s,1.15],[.28,.35+s,1.1],.09,.07),.04);
  d=smin(d,ell(a,y,z,.28,.28+s,1.14,.09,.08,.11),.03);
  return Math.max(d,-y)
};
const elephantD=(x,y,z)=>{
  const a=Math.abs(x);
  let d=ell(x,y,z,0,2.05,-.4,.85,.95,1.35);
  d=smin(d,ell(x,y,z,0,2.55,1.05,.6,.68,.6),.25);
  for(const[X,Z]of[[.48,.55],[.48,-1.2]])d=smin(d,lim(a,y,z,[X,1.6,Z],[X,.12,Z+.05],.34,.27),.15);
  d=smin(d,ell(a,y,z,.88,2.45,.82,.16,.7,.55),.08);              // the wide ears of Africa
  d=smin(d,lim(x,y,z,[0,2.35,1.55],[0,1.35,1.95],.27,.19),.14);  // the trunk goes down and curls up again
  d=smin(d,lim(x,y,z,[0,1.35,1.95],[0,.95,2.35],.19,.14),.06);
  d=smin(d,lim(x,y,z,[0,.95,2.35],[0,1.25,2.7],.14,.1),.05);
  d=smin(d,lim(a,y,z,[.3,2.05,1.45],[.4,1.75,2.1],.09,.07),.03);d=smin(d,lim(a,y,z,[.4,1.75,2.1],[.33,1.95,2.6],.07,.02),.02);
  d=smax(d,-ell(a,y,z,.47,2.7,1.42,.07,.05,.07),.02);
  d=smin(d,lim(x,y,z,[0,2.2,-1.7],[0,1.1,-1.85],.06,.04),.05);
  return Math.max(d,-y)
};
// a bearded god from the breast up
const godD=(x,y,z)=>{const[d,h]=bustParts(x,y,z,0);return Math.min(d,h)};
const F={};
function*sculpt(){
  const e=small?1.9:1;
  F.sphinx=yield*skinOf(sphinxD,[-.95,-.1,-2.1],[.95,2.75,1.9],.105*e);
  F.horse=yield*skinOf(horseD,[-.7,-.1,-1.6],[.7,2.85,1.5],.075*e);
  F.elephant=yield*skinOf(elephantD,[-1.25,-.1,-2.1],[1.25,3.4,3],.14*e);
  F.god=yield*skinOf(godD,[-1.05,-1.7,-1.05],[1.05,1.05,1],.055*e)
}
const figure=(g,c,kd,x,y,z,ry,s=1)=>put(k,g.clone().scale(s,s,s),c,kd,x,y,z,0,ry);

/* ---------- Carthage ---------- */
function sixty(){
  const{n,w,run,rise}=V.STAIR,o=k.o;
  for(let i=0;i<n;i++){
    // the quake went through them near the top
    const q=i>20&&i<24,v=q?(hash(i,2)-.5)*.4:0;
    blk(k,w+(q?v:0),1.15,run+.1,q?v*2:0,-(i+1)*rise+rise-.575+v*.3,(i+.5)*run,i%2?WHITE:PALE,v*.2,v*.12,0,.035)
  }
  note((x,y,z)=>{const s=-Math.floor(z/run)*rise;return Math.abs(x)<w/2&&z>0&&z<n*run&&y<s&&y>s-1.2},-w,w,0,n*run);
  // low walls beside them, with bowls of fire
  for(const s of[-1,1])for(let i=0;i<6;i++){
    const z=(i*10+5)*run,y=-(i*10+5)*rise;
    solid(1.1,2.6,10*run+.02,s*(w/2+.6),y-.1,z,PLASTER,47);
    if(i%2==0)brazier(k,s*(w/2+.6),y+1.2,z,.42,i==2?14:0,EMBER,1.8)
  }
}
function eshmun(){
  steps(18,25,3,.36,.5,3);
  plates(17.6,24.6,0,.02,0,'#b5543b',47);
  const w=5.6,z0=-10.5,z1=3.6,h=9;
  // thick white walls, a tall door and hardly a window
  M.wall(k,[-w,z1],[w,z1],0,h,[[w,3,5.4]],{out:1,c:WHITE,t:1.1});
  M.wall(k,[w,z1],[w,z0],0,h,[[4,.7,1.8,6],[10,.7,1.8,6]],{out:1,c:WHITE,t:1.1});
  M.wall(k,[w,z0],[-w,z0],0,h,[],{out:1,c:WHITE,t:1.1});
  M.wall(k,[-w,z0],[-w,z1],0,h,[[4,.7,1.8,6],[10,.7,1.8,6]],{out:1,c:WHITE,t:1.1});
  for(const a of[-1,1])for(const z of[z0,z1])solid(1.5,h+.1,1.5,a*w,h/2,z,PLASTER,47);
  // the hollow cornice they had from Egypt, over the porch as well: each row a little wider
  const zc=(z0+8.6)/2,L=8.6-z0;
  for(let i=0;i<4;i++){const e=[.5,.62,.95,1.5][i];box(w*2+1.1+e,.36,L+e,0,h+.18+i*.35,zc,[PALE,WHITE,PALE,WHITE][i],.08)}
  block(0,zc,w*2+2,L+1,h,h+1.45);
  for(const s of[-1,1])for(let i=0;i<(small?6:13);i++)box(.5,.62,.2,s*0+(-w+.1+i*(w*2-.2)/(small?5:12)),h+1.7,s>0?8.6+.7:z0-.7,OCHRE,.1);
  // the winged sun over the door
  const disc=(x,y,z,r,c)=>{const g=new T.CylinderGeometry(r,r,.16,small?14:26);g.rotateX(PI/2);put(k,g,c,43,x,y,z)};
  disc(0,h+.72,9.2,.62,GOLD);for(const s of[-1,1])for(let i=0;i<5;i++)blk(k,2.6-i*.38,.13,.12,s*(1.75-i*.17),h+.95-i*.14,9.14,GOLD,0,0,s*.08,.03,43);
  // the porch: columns with a leaf rolled to either side, older than any Greek one
  for(const x of[-4.4,-1.95,1.95,4.4]){
    put(k,sweep([[.55,0],[.5,3],[.44,7.4]],0,TAU,small?10:16,{round:1}),WHITE,47,x,0,7.4);post(x,7.4,.56,0,9);
    box(1.4,.3,1.4,x,.15,7.4,PALE);
    for(const s of[-1,1]){const g=new T.TorusGeometry(.34,.17,small?5:7,small?10:16);put(k,g,OCHRE,47,x+s*.45,8.02,7.4);box(.5,.5,.52,x+s*.42,8.02,7.4,WHITE,.1)}
    put(k,new T.ConeGeometry(.34,.9,4),OCHRE,47,x,7.75,7.4,PI);box(1.9,.42,1.3,x,8.66,7.4,PALE)
  }
  // two pillars that carry nothing, one of gold and one of green stone, as in the temple of Melqart
  for(const[s,c,kd]of[[-1,GOLD,43],[1,'#3f9a78',52]]){
    solid(2.2,.9,2.2,s*7.1,.45,11,PALE,47);
    put(k,sweep([[.72,0],[.66,4],[.58,8.4],[.86,8.8],[.92,9.3],[.5,9.4],[.6,9.9],[0,10.6]],0,TAU,small?12:22,{round:1}),c,kd,s*7.1,.9,11);
    post(s*7.1,11,.72,.9,11)
  }
  M.inside(k,()=>{
    plates(w*2-1.1,z1-z0-1.1,0,.05,(z0+z1)/2,'#a8452f',47);
    // white chips in the red floor, and the sign of Tanit, a triangle, a bar and a ring
    const chip=(x,z,a=.1)=>{const g=new T.PlaneGeometry(a,a);g.rotateX(-PI/2);put(k,g,WHITE,47,x,.063,z,0,.5)};
    if(!small)for(let i=-11;i<12;i++)for(let j=-22;j<7;j++){const x=i*.42+(j&1)*.2,z=j*.44;if(Math.hypot(x,z+1.2)>2.3&&z>z0+4)chip(x,z)}
    const line=(a,b,W=.17)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]),g=new T.PlaneGeometry(W,l);g.rotateX(-PI/2);put(k,g,WHITE,47,(a[0]+b[0])/2,.066,(a[1]+b[1])/2,0,Math.atan2(b[0]-a[0],b[1]-a[1]))};
    line([-1.2,.5],[0,-1.6]);line([1.2,.5],[0,-1.6]);line([-1.2,.5],[1.2,.5]);line([-1.25,-1.75],[1.25,-1.75]);for(const s of[-1,1])line([s*1.2,-1.75],[s*1.2,-2.3]);
    {const g=new T.RingGeometry(.38,.56,small?16:30);g.rotateX(-PI/2);put(k,g,WHITE,47,0,.066,-2.35)}
    // Eshmun was a healer: a great snake of bronze round a tall staff, over a basin
    const X=0,Z=z0+3;
    solid(5.4,.5,3.6,X,.25,Z,PALE,47);solid(3.4,.5,2.4,X,.75,Z-.3,WHITE,47);
    k.st([X,1,Z-.3],[X,7.3,Z-.3],.16,GOLD,small?7:12);post(X,Z-.3,.75,1,7.4);
    const P=[];for(let i=0;i<=(small?26:60);i++){const t=i/(small?26:60),a=t*TAU*3.6,q=mix(1.15,.42,ss(0,.35,t));P.push([X+S(a)*q,1.12+t*5.5,Z-.3+C(a)*q])}
    P.push([X+.15,7.0,Z+.3],[X,7.15,Z+.95]);k.pipe(P,.2,BRONZE);k.sp(.3,X,7.12,Z+1.1,BRONZE,0,.85,.6,1.4,small?8:14);for(const s of[-1,1])k.sp(.055,X+s*.17,7.24,Z+1.24,EMBER,.7,1,1,1,6);
    put(k,sweep([[.5,0],[.4,.3],[.34,.8],[1.1,1.15],[1.25,1.4],[1.12,1.4],[.95,1.25],[0,1.2]],0,TAU,small?14:28,{round:1}),'#3f9a78',47,X,0,z0+7);post(X,z0+7,1.2,0,1.4);
    // little gifts from people who got better, on ledges, with room for more
    for(const s of[-1,1]){solid(.7,1,8,s*(w-.95),.5,-4.8,PALE,47);for(let i=0;i<13;i++){const q=hash(i,s+3),z=-8.4+i*.6;if(q<.2)continue;q<.5?H.kit.amphora(k,s*(w-.95),1,z,.34,i):q<.75?M.cup(k,s*(w-.95),1,z):k.sp(.14,s*(w-.95),1.14,z,[CLAY,GOLD,OCHRE][i%3],0,.8,1.4,.7,8)}}
    for(const s of[-1,1])lantern(k,s*3.4,h-.1,-2.5,3,EMBER,12,.5)
  })
}
function elephants(ST){
  // one still guards the foot of the steps, the other fell on its side
  const{n,run,w}=V.STAIR,z=n*run+3.2,g=(x,Z)=>V.ground(...ST.to(x,Z))-ST.y,X=-w/2-3.4,y=g(X,z)+.95;
  solid(3.4,2.6,6,X,y-1.28,z,PALE,40);figure(F.elephant,BRONZE,52,X,y,z-.2,0,1.05);bar([X,y+2.1,z-1.2],[X,y+2.3,z+1],1);
  // his tower, for two bowmen
  box(1.5,1.1,1.7,X,y+3.65,z-.7,WOOD,.05,50);for(const a of[-1,1])for(const b of[-1,1])box(.4,.4,.4,X+a*.55,y+4.35,z-.7+b*.65,WINE,.04);
  const X2=w/2+3.4,y2=g(X2,z)+.95,a=X2+3.4,b=z+1.6,h=Math.max(g(a,b),g(a-1.5,b))+.75;
  solid(3.4,2.6,6,X2,y2-1.28,z,PALE,40);
  k.at(a,h,b,.5,()=>{const o=k.o;k.o=o.clone().multiply(k.m(1.7,-.1,0,0,0,1.42));figure(F.elephant,BRONZE,52,0,0,0,0,1.05);k.o=o});bar([a-.6,h+.2,b-1],[a,h+.2,b+1],1)
}
// the wall of Carthage had stalls for three hundred of them. This one has four
const[SX,SZ]=V.STABLE,STF=frame(SX,SZ,0,Math.atan2(SX,SZ)+PI);
function stable(){
  const L=24,D=9.5,h=6.4;
  put(k,hewn(L+1,3,D+1,.08),SAND,40,0,-1.38,0);block(0,0,L+1,D+1,-3,.12);
  M.wall(k,[L/2,-D/2],[-L/2,-D/2],0,h,[],{out:1,c:WHITE});
  M.wall(k,[-L/2,-D/2],[-L/2,D/2],0,h,[[D/2,1.2,1.6,2.6]],{out:1,c:WHITE});M.wall(k,[L/2,D/2],[L/2,-D/2],0,h,[[D/2,1.2,1.6,2.6]],{out:1,c:WHITE});
  for(let i=0;i<5;i++)solid(1.1,h,1.1,(i-2)*(L-.6)/4,h/2,D/2,PLASTER);
  for(let i=1;i<7;i++)solid(5-.3,2.4,.62,L/8,.12-i*.27-1.2,D/2+.5+i*.56-.28,PALE,40); // broad low steps, for big feet
  for(let i=0;i<4;i++){const g=K.archWall(L/4-.3,2.2,.8,L/4-1.3,1.55,small?5:10);put(k,g,WHITE,47,(i-1.5)*L/4,h-2.2,D/2)}
  M.floor(k,-L/2-.6,-D/2-.6,L/2+.6,D/2+.6,h+.5,[[2.6,-3.5,9.8,3]],{t:.5,open:1,c:WHITE,kd:47});
  M.inside(k,()=>{
    for(let i=-1;i<2;i++){solid(.4,2.4,D-3,i*L/4,1.2,-1,STONE,40);k.st([i*L/4,2.6,-3],[i*L/4,2.6,2],.12,WOOD,6)}
    for(let i=0;i<4;i++){
      const x=(i-1.5)*L/4;
      solid(3.4,.9,1.1,x,.45,-D/2+1.1,PALE,47);box(2.9,.1,.7,x,.93,-D/2+1.1,'#c2a64e',.03,47); // the trough, still full of hay
      put(k,new T.TorusGeometry(.3,.06,6,14),BRONZE,52,x,2.6,-D/2+.5);
      for(let j=0;j<8;j++){const g=new T.TorusGeometry(.13,.035,4,8);put(k,g,BRONZE,52,x+j*.03,2.2-j*.215,-D/2+.53+j*.02,j%2*PI/2)}
    }
    // a war tower waiting for its elephant, and the plate for his forehead
    const x=-1.5*L/4;box(1.9,1.4,2.1,x+1,.85,1.6,WOOD,.05,50);block(x+1,1.6,1.9,2.1,.1,1.6);for(const a of[-1,1])for(const b of[-1,1])box(.5,.45,.5,x+1+a*.7,1.75,1.6+b*.8,WINE,.04);
    {const g=sweep([[0,-.75],[.5,-.3],[.6,.25],[.3,.7],[0,.75]],0,TAU,small?8:14);g.scale(1,1,.25);put(k,g,GOLD,43,-L/8,3.4,-D/2+.6)}
    H.kit.sack(k,.5*L/4+1.6,.12,2.4,1.3,3);H.kit.sack(k,.5*L/4+.6,.12,2.7,1.2,5);H.kit.amphorae(k,1.5*L/4+1,.12,1.4,3,2,4);
    lantern(k,-L/8,h,1,1.4,EMBER,13,.4);
    rubble(k,1.05*L/4,0,small?6:14,2.6,.6,.12)
  })
}

/* ---------- Rhodes ---------- */
// six columns in front and ten along the side. What the quake took: i along the front, j along the side
const GONE={'5,0':.3,'5,1':.55,'5,2':0,'5,3':.2,'4,0':1,'5,4':1};
const NX=6,NZ=10,CW=14,CD=24.5,CH=8.4;
function helios(){
  steps(CW+2.4,CD+2.4,4,.42,.6,3.2);
  plates(CW+2.2,CD+2.2,0,.02,0);
  for(let i=0;i<NX;i++)for(let j=0;j<NZ;j++){
    if(i&&i<NX-1&&j&&j<NZ-1)continue;
    // the side that broke is the back, on the right
    const q=GONE[i+','+(NZ-1-j)],cut=q==null?1:q;
    if(cut)doric(-CW/2+i*CW/(NX-1),.02,-CD/2+(NZ-1-j)*CD/(NZ-1),.62,CH,cut)
  }
  const top=CH+.02,zb=-CD/2+4.4*CD/9;
  // the beam, with its row of three-grooved blocks. It breaks off where the columns are gone
  const run=(x0,z0,x1,z1)=>{
    const L=Math.hypot(x1-x0,z1-z0),ry=Math.atan2(z0-z1,x1-x0),mx=(x0+x1)/2,mz=(z0+z1)/2,n=Math.round(L/1.4),e0=x0==x1?1:0; // the long sides fit between the two ends
    k.at(mx,top,mz,ry,()=>{
      blk(k,L+1.2-e0*2.5,.85,1.25,0,.43,0,PALE);blk(k,L+1.1-e0*2.3,.85,1.1,0,1.28,0,ROSE);blk(k,L+1.9-e0*3.8,.36,1.9,0,1.88,0,PALE);
      for(let i=0;i<=n;i++)for(const s of small?[1]:[-1,1])for(const e of[-1,0,1])blk(k,.17,.82,.12,-L/2+i*L/n+e*.21,1.28,s*.58,NAVY,0,0,0,.02,47)
    });
    block(mx,mz,L+1.4,1.6,top,top+2.05,ry)
  };
  run(-CW/2,CD/2,CW/2,CD/2);run(-CW/2,-CD/2,-CW/2,CD/2);run(CW/2,zb+CD/9*.6,CW/2,CD/2);run(-CW/2,-CD/2,CW/2-CW/5*1.4,-CD/2);
  // the roof stands over the front, the back of it is on the ground
  within(k,frame(0,CD/2-6.4,top+2.05,0),()=>{H.kit.roof(k,CW+2.6,13.2,0,3.3,{wall:PALE})});
  k.sp(.55,0,top+5.9,CD/2+.2,GOLD,0,1,1,1,small?10:18);
  for(const s of[-1,1])box(.8,1.1,.8,s*(CW/2+.8),top+2.6,CD/2+.2,GOLD,.2,43);
  // the sun in the gable
  for(let i=0;i<(small?8:16);i++)blk(k,.13,.95,.1,S(i*TAU/(small?8:16))*1.02,top+3.45+C(i*TAU/(small?8:16))*1.02,CD/2+.36,GOLD,0,0,-i*TAU/(small?8:16),.02,43);
  {const g=new T.CylinderGeometry(.62,.62,.2,small?14:28);g.rotateX(PI/2);put(k,g,GOLD,43,0,top+3.45,CD/2+.36)}
  // the room of the god
  const w=3.9,z0=-7.6,z1=6.6,h=8.1,o={out:1,c:PLASTER,t:.8};
  M.wall(k,[-w,z1],[w,z1],0,h,[[w,3.2,5.6]],o);M.wall(k,[w,z1],[w,-1.4],0,h,[],o);M.wall(k,[-w,z0],[-w,z1],0,h,[],o);M.wall(k,[w,z0],[-w,z0],0,h-1.4,[],o);
  M.wall(k,[w,-5],[w,z0],0,3.1,[],o); // broken here, so you can swim in from the back
  K.fallen(k,CW/2+3.4,-6.5,.5,.6,4,1.8,-1.6);K.fallen(k,CW/2+3,-10.6,1.9,.6,3,1.7,-1.6);rubble(k,CW/2-1.4,-8.4,small?8:20,4.2,.9,.05);
  for(let i=0;i<4;i++)blk(k,3.4,.36,2.6,2.6+hash(i,1)*4,.4+i*.3,-10+i*1.5,CLAY,(hash(i,2)-.5)*.7,hash(i,3)*3,(hash(i,4)-.5)*.6,.05,60)
}
// four horses of gold pull the sun up out of the sea: Rhodes threw a team into the waves for him every year
function sunteam(){
  M.inside(k,()=>{
    plates(7,13.4,0,.04,-.5);
    solid(6.6,.7,5.6,0,.35,-4.2,PALE,47);
    for(let i=0;i<4;i++)figure(F.horse,GOLD,43,(i-1.5)*1.45,.68,-3+(i%3?.35:0),(i-1.5)*.12,1);
    for(let i=0;i<(small?10:26);i++){const x=(hash(i,1)-.5)*6,z=-4.6+hash(i,2)*2.7;k.sp(.42,x,.72,z,SKY,0,1.3,.45+hash(i,3)*.4,.8,small?6:9)}
    bar([-2.2,1.6,-3],[2.2,1.6,-3],1);
    // the god himself behind them: his face in front of the sun
    solid(1.7,2.4,1.3,0,1.9,-5.9,PALE,47);figure(F.god,GOLD,43,0,4.55,-5.75,0,.9);post(0,-5.8,.9,3,5.6);
    const n=small?12:24;for(let i=0;i<n;i++){const a=i/n*TAU,l=i%2?1.15:.75;put(k,sweep([[.1,0],[.07,l*.6],[0,l]],0,TAU,4),GOLD,43,S(a)*1.3,4.75+C(a)*1.3,-6.35,0,0,-a)}
    {const g=new T.CylinderGeometry(1.34,1.34,.16,small?18:36);g.rotateX(PI/2);put(k,g,GOLD,43,0,4.75,-6.4)}
    lamp(0,5.4,-4.6,3,13,EMBER,2.4);
    for(const s of[-1,1]){brazier(k,s*2.9,.04,4.9,.42,s>0?11:0,EMBER,1.6);k.at(s*3.35,0,1.5,-s*PI/2,()=>M.banner&&box(1.6,3.2,.06,0,4.6,0,s>0?WINE:NAVY,.02,47))}
    H.kit.amphorae(k,-2.8,.04,2.6,1,3,2);H.kit.amphorae(k,2.8,.04,2.6,1,3,6)
  })
}
function theater(){
  const{r0,r1,rake}=V.THEATER,n=11,dr=(r1-r0)/n,A0=PI/2-.12,A1=PI*3/2+.12,N=small?20:44;
  // the round floor where the chorus danced: pebbles, a rose, the flower that gave the island its name
  put(k,K.ringTop(0.01,r0,.05,small?24:48),PALE,44);face(r0,-1.5,.05);
  for(let i=0;i<8;i++){const a=i/8*TAU,g=new T.CircleGeometry(.62,small?8:16);g.rotateX(-PI/2);put(k,g,i%2?WINE:ROSE,47,S(a)*.95,.07+i%2*.008,C(a)*.95)}
  {const g=new T.CircleGeometry(.4,14);g.rotateX(-PI/2);put(k,g,OCHRE,47,0,.095,0)}
  {const g=K.ringTop(2.3,2.6,.07,small?24:48);put(k,g,NAVY,47)}
  function face(r,y0,y1){put(k,sweep([[r,y0],[r,y1]],0,TAU,small?24:48),PALE,40)}
  note((x,y,z)=>Math.hypot(x,z)<r0&&y<.05&&y>-1.5,-r0,r0,-r0,r0);
  // eleven rows of seats, cut by three stairs. A piece of the left end slid down
  const cuts=[A0,PI*.75,PI,PI*1.25,A1];
  for(let j=0;j<n;j++){
    const r=r0+.4+j*dr,y=(j+1)*dr*rake;
    for(let c=0;c<4;c++){
      const g=.75/r,a0=cuts[c]+(c?g:0),a1=cuts[c+1]-(c<3?g:0);
      if(c==3&&j>6)continue;
      const drop=c==3?-.35:0;
      put(k,sweep([[r+dr,y-.12],[r+.62,y-.12],[r+.62,y],[r,y],[r,y-dr*rake-.12]],a0,a1,Math.max(3,Math.round(N*(a1-a0)/PI)),{ends:1}),tone(j==0?WHITE:PALE,j+c*3,.05),47,0,drop,0)
    }
    for(let c=1;c<4;c++)for(const e of[0,1]){const a=cuts[c],R=r+e*dr/2;k.at(S(a)*(R+dr/4),y-(e?0:dr*rake/2)-.28,C(a)*(R+dr/4),a,()=>blk(k,1.5,.5,dr/2+.04,0,0,0,WHITE,0,0,0,.03))}
  }
  // the seats stand on walls: one round the back, and one under each open end
  const back=(rows,a0,a1,drop)=>{
    const r=r0+.4+rows*dr;
    put(k,sweep([[r,-5],[r,rows*dr*rake-.12]],a0,a1,Math.max(4,Math.round(N*(a1-a0)/PI))),PALE,40,0,drop,0)
  };
  back(n,A0,cuts[3],0);
  back(7,cuts[3],A1,-.35);
  const end=(a,side,j0,j1,drop)=>{
    for(let j=j0;j<j1;j++){
      const r=r0+.4+(j+.5)*dr,h=(j+1)*dr*rake+drop-.14+5;
      k.at(S(a)*r,h/2-5,C(a)*r,a,()=>blk(k,.3,h,dr,side*.18,0,0,PALE,0,0,0,.01))
    }
  };
  end(A0,1,0,n,0);
  end(A1,-1,0,7,-.35);
  end(cuts[3],3.2,7,n,-.4);
  note((x,y,z)=>{
    const r=Math.hypot(x,z),a=(Math.atan2(x,z)+TAU)%TAU;
    if(r<r0+.4||r>r1+.4||a<A0||a>A1||a>cuts[3]+.75/r&&r>r0+.4+7*dr)return false;
    return y<Math.ceil((r-r0-.4)/dr)*dr*rake&&y>-1.6
  },-r1-1,r1+1,-r1-1,r1+1);
  for(let i=0;i<(small?7:16);i++){const a=mix(cuts[3]+.1,A1,hash(i,1)),r=r0+1+hash(i,2)*9;blk(k,1.6,.55,.8,S(a)*r,.4+Math.max(0,r-r0-2)*rake*.8,C(a)*r,PALE,hash(i,3)-.5,a+hash(i,4),hash(i,5)-.5,.05,47)}
  // the stage house, one storey of half columns, its middle door still standing
  const z=r0+5.4,L=17;
  solid(L,1.7,3.6,0,-.1,z,PALE);
  for(let i=0;i<7;i++){const x=(i-3)*2.6;if(i==5)continue;doric(x,.75,z+.6,.3,3.6,i==6?.4:1)}
  box(11.6,.6,1.1,-1.6,4.65,z+.6,PALE,.05,40);block(-1.6,z+.6,11.6,1.1,4.35,4.95);
  // two masks, one laughing, one not. They fell off the front
  for(const[x,s,c]of[[-3.4,1,'#d98a5c'],[2.6,-1,'#f2e2c4']])k.at(x,.42,r0-1.6,s*.4,()=>{
    const o=k.o;k.o=o.clone().multiply(k.m(0,0,0,-.95));
    k.sp(.7,0,0,-.05,c,0,.82,1.12,.5,small?10:20);k.sp(.16,0,.02,.3,c,0,.7,1.3,1,8);
    // hollow eyes under heavy brows, a mouth wide open to speak through, and rolls of hair
    for(const e of[-1,1]){k.sp(.15,e*.24,.2,.2,DARK,0,1.25,.75,.7,8);k.cap(.05,.26,e*.25,.38,.24,c,0,0,PI/2-e*s*.4)}
    k.sp(.27,0,-.36,.17,DARK,0,1.25,s>0?.75:1.05,.6,10);const g=new T.TorusGeometry(.3,.06,5,small?10:18);g.scale(1.25,s>0?.75:1.05,1);put(k,g,c,47,0,-.36,.24);
    for(let i=0;i<9;i++){const a=(i-4)*.33;k.sp(.17,S(a)*.6,C(a)*.72,.02,s>0?WINE:'#7a5a3c',0,1,1,1,7)}
    k.o=o
  })
}
// stones from the great siege, kept as a memory: the bronze giant was paid for with what the enemy left behind
function siege(){
  const[x,z]=[63,-122],y=V.ground(x,z);
  k.at(x,y,z,.4,()=>{
    let i=0;for(const[n,h]of[[3,0],[2,1],[1,2]])for(let a=0;a<n;a++)for(let b=0;b<n;b++)k.sp(.52,(a-(n-1)/2)*1.05,.45+h*.78,(b-(n-1)/2)*1.05,tone(STONE,i++,.1),0,1,1,1,small?8:14);
    // a stone thrower with a broken arm
    for(const s of[-1,1]){box(.35,.45,5,4.4+s*.9,.5,0,WOOD,.04,50);k.st([4.4+s*.9,.6,1.2],[4.4+s*.9,3,-.2],.14,WOOD,6);k.st([4.4+s*.9,.6,-2],[4.4+s*.9,3,-.2],.14,WOOD,6)}
    box(2.6,.4,.4,4.4,3,-.2,WOOD,.04,50);for(const s of[-1,1])put(k,new T.CylinderGeometry(.26,.26,1.5,8),BRONZE,52,4.4+s*1,3.3,.3);k.st([4.4,1,2.2],[4.4,1.3,-1.5],.2,WOOD,6);k.st([5.4,3.5,.3],[7.2,3.8,.9],.12,WOOD,6);k.st([3.4,3.5,.3],[2.7,1,1.6],.12,WOOD,6)
  });
  block(x,z,3.2,3.2,y,y+2,.4);const c=C(.4),s=S(.4);block(x+4.4*c,z-4.4*s,2.4,5,y,y+3.6,.4)
}

/* ---------- Alexandria ---------- */
const PW=44,PD=42; // the platform
// a slim needle of rose granite with a golden tip. It stands on y 0
function needle(h,c=GRANITE){
  const w=h*.09,g=sweep([[w*.71,0],[w*.5,h*.93]],PI/4,PI/4+TAU,4);put(k,g,c,47);
  put(k,sweep([[w*.5,h*.93],[0,h]],PI/4,PI/4+TAU,4),GOLD,43);
  // rows of signs cut into it: birds, eyes, waves and reeds, too worn to read
  if(small)return;
  for(let f=0;f<4;f++)k.at(0,0,0,f*PI/2,()=>{for(let i=0;i<22;i++){
    const t=.06+i*.038,z=w*mix(.71,.5,t/.93)*C(PI/4)+.015,y=t*h,q=Math.floor(hash(i,f+2)*5),D='#7a4a3e',o=(W,H,x,Y,r=0)=>{const g=new T.PlaneGeometry(W*w,H*w);put(k,g,D,47,x*w,y+Y*w,z,0,0,r)};
    if(q==0){o(.34,.05,0,.06);o(.05,.16,-.1,-.04);o(.05,.16,.1,-.04)}
    if(q==1){o(.3,.13,-.02,0,.3);o(.12,.12,.16,.11);o(.04,.13,0,-.12)}
    if(q==2)for(let j=0;j<4;j++)o(.12,.04,(j-1.5)*.1,0,j%2?.7:-.7);
    if(q==3)for(let j=0;j<3;j++)o(.05,.24,(j-1)*.12,0);
    if(q==4){const g=new T.RingGeometry(.07*w,.13*w,10);put(k,g,D,47,0,y,z);o(.3,.04,0,-.14)}
  }})
}
function platform(){
  const top=0,h=5.6;
  // under the floor lies the smaller library. Its walls are the walls of the platform
  const o={out:1,c:SAND,t:1.4},w=PW/2,d=PD/2;
  M.wall(k,[-w,d],[w,d],-h,h-.5,[],o);M.wall(k,[w,d],[w,-d],-h,h-.5,[],o);M.wall(k,[w,-d],[-w,-d],-h,h-.5,[],o);
  // the crack in the ground broke it open on this side
  M.wall(k,[-w,-d],[-w,-3],-h,h-.5,[],o);M.wall(k,[-w,4],[-w,d],-h,h-.5,[],o);
  rubble(k,-w-1.5,.5,small?8:22,3.6,.9,-h+.5);
  // the floor of the court, open where the stairs go down behind the temple
  M.floor(k,-w-.5,-d-.5,w+.5,d+.5,top,[[11.6,-15.5,15.4,-9.8]],{t:.6,open:1,c:PALE,kd:44});
  // the broad steps up from the street of the sphinxes
  within(k,frame(0,d+.7,-h,0),()=>{
    const n=14,H=h/n,run=.62;for(let i=0;i<n;i++)blk(k,15,H+.7,run+.08,0,h-(i+1)*H+H/2-.35,(i+.5)*run,i%2?PALE:WHITE,0,0,0,.04);
    note((x,y,z)=>Math.abs(x)<7.5&&z>0&&z<n*run&&y<h-(Math.floor(z/run)+1)*H+H&&y>h-(Math.floor(z/run)+1)*H-.7,-8,8,0,n*run);
    for(const s of[-1,1]){solid(1.6,h+.7,6.6,s*8.4,h/2-.1,2.9,SAND);figure(F.sphinx,STONE,47,s*8.4,h+.24,3.4,0,1.35);bar([s*8.4,h+1.3,1.5],[s*8.4,h+1.5,4.5],.75)}
  })
}
const goneAt=(x,z)=>x<-16&&z<6&&z>-9;
function court(){
  // a covered walk round three sides. On the side of the crack it fell in
  const w=PW/2-1.4,d=PD/2-1.4,h=5.2,P=[];
  for(let i=0;i<=11;i++)for(const s of[-1,1])P.push([s*(w-3.6),-d+3.6+i*3.3]);
  for(let i=1;i<=9;i++)P.push([-w+3.6+i*3.5,-d+3.6]);
  P.forEach(([x,z],i)=>{const g=goneAt(x,z);column(k,x,.02,z,.36,h,{plain:0,cut:g?.25+hash(i,4)*.5:1})});
  const slab=(x,z,W,D)=>{blk(k,W,.5,D,x,h+.3,z,PALE);blk(k,W+.5,.24,D+.5,x,h+.64,z,CLAY,0,0,0,.06,60);block(x,z,W,D,h,h+.75)};
  slab(w-1.7,0,4.9,d*2);slab(0,-d+1.7,w*2-9.4,4.9);slab(-w+1.7,(d+7)/2,4.9,d-7);slab(-w+1.7,(-d-9.6)/2,4.9,d-9.6);
  for(const[x0,z0,x1,z1]of[[w+.4,-d,w+.4,d],[-w,-d-.4,w,-d-.4]]){const L=Math.hypot(x1-x0,z1-z0),ry=Math.atan2(z0-z1,x1-x0);k.at((x0+x1)/2,h/2,(z0+z1)/2,ry,()=>blk(k,L,h,.6,0,0,0,'#f1d49a'));block((x0+x1)/2,(z0+z1)/2,L,.6,0,h,ry)}
  // the gate in front
  for(const s of[-1,1]){solid(5.4,7.4,2.6,s*7.6,3.7,d-.3,'#f1d49a');for(let i=0;i<3;i++)box(5.6+i*.4,.34,2.8+i*.4,s*7.6,7.55+i*.33,d-.3,i==1?SKY:PALE,.08)}
  for(const s of[-1,1])column(k,s*2.9,.02,d-.3,.5,7,{});box(10.2,.8,2,0,7.4,d-.3,PALE,.06,40);block(0,d-.3,10.2,2,7,7.8);
  {const g=new T.CylinderGeometry(.55,.55,.2,small?14:26);g.rotateX(PI/2);put(k,g,GOLD,43,0,7.9,d+.8);for(const s of[-1,1])for(let i=0;i<5;i++)blk(k,2.5-i*.36,.12,.1,s*(1.65-i*.16),8.12-i*.13,d+.76,GOLD,0,0,s*.09,.03,43)}
  for(let i=0;i<4;i++)blk(k,4.6,.5,3,-w+2+hash(i,1)*2,.5+hash(i,2)*.5,-7+i*4,PALE,(hash(i,3)-.5)*.5,hash(i,4),.3+hash(i,5)*.3,.06);
  // palms of the sea in stone beds
  for(const[x,z]of[[-9.5,10],[9.5,10],[12,-4],[-10,-13]]){solid(2.6,.6,2.6,x,.3,z,PALE,47);grow('gkelp',x,.5,z,.8,'#8c9e3d');grow('fanc',x+.5,.55,z+.4,1.3,'#ff8a5c');grow('fern',x-.6,.55,z-.4,1.1,'#7fa84a')}
}
function serapis(){
  // a Greek temple in an Egyptian town
  within(k,frame(0,-6.5,1.4,0),()=>{
    steps(13.4,19,3,.45,.6,.6);plates(13.2,18.8,0,.02,0);
    const w=5.2,z0=-8.2,z1=3.4,h=7.8,o={out:1,c:PLASTER,t:.8};
    M.wall(k,[-w,z1],[w,z1],0,h,[[w,3.4,5.6]],o);M.wall(k,[w,z1],[w,z0],0,h,[[5.6,1.1,2,4.2]],o);M.wall(k,[w,z0],[-w,z0],0,h,[],o);M.wall(k,[-w,z0],[-w,z1],0,h,[[5.6,1.1,2,4.2]],o);
    for(let i=0;i<4;i++)column(k,(i-1.5)*3.5,.02,8,.52,h-.02,{});for(const s of[-1,1])column(k,s*5.25,.02,5.4,.52,h-.02,{});
    beams(10.9,16.4,h,.9,1,PALE);H.kit.roof(k,13.6,18.2,h+.9,3.1,{wall:PALE});
    k.sp(.5,0,h+4.7,9,GOLD,0,1,1,1,small?10:18);
    M.inside(k,()=>{
      M.carpet(k,0,.04,-1,3,8,WINE);
      // he has the beard of Zeus and a basket of grain on his head: half Greek, half Egyptian, so both could pray to him
      solid(5,1,3.6,0,.5,-5.8,PALE,47);solid(2.9,1.3,2.3,0,1.6,-6,'#f1d49a',47);figure(F.god,'#2f6f8f',47,0,4.75,-5.9,0,1.55);post(0,-6,1.3,2.2,7);
      put(k,sweep([[.62,0],[.7,.5],[.86,1.15],[.74,1.15],[.6,.95],[0,1]],0,TAU,small?10:20,{round:1}),GOLD,43,0,5.95,-6);
      for(let i=0;i<9;i++)k.sp(.14,S(i*2.4)*.42,7,-6+C(i*2.4)*.42,OCHRE,0,.7,1.3,.7,6);
      // his dog with three heads was already gone. The bowls are still full
      for(const s of[-1,1]){brazier(k,s*3.6,.04,-4.4,.55,s>0?14:0,EMBER,2);M.table(k,s*3.4,.04,.4,1.4,2.6,1,PALE);for(let i=0;i<3;i++)M.plate(k,s*3.4,1.04,-.5+i*.9)}
    })
  })
}
function crypt(){
  // the smaller library, and the long passage of the Serapeum
  const y=-5.35;
  M.inside(k,()=>{
    plates(PW-1.6,PD-1.6,0,y,0,SAND);
    note((x,Y,z)=>Math.abs(x)<PW/2&&Math.abs(z)<PD/2&&Y<y&&Y>y-1,-PW/2,PW/2,-PD/2,PD/2);
    // pillars that carry the court
    for(let i=0;i<5;i++)for(let j=0;j<5;j++){const x=(i-2)*8,z=(j-2)*8;solid(1.3,4.8,1.3,x,y+2.4,z,'#f1d49a');box(2.1,.4,2.1,x,y+4.6,z,PALE)}
    // racks of scrolls between them. Some came down
    let id=0;for(let i=0;i<4;i++)for(let j=0;j<4;j++){const x=(i-1.5)*8,z=(j-1.5)*8;id++;if(i==3&&j==0||hash(id,3)<.2)continue;const s=j%2?PI:0;scrolls(k,x-1.7,y,z,s,id);scrolls(k,x+1.8,y,z,s,id+30)}
    for(let i=0;i<(small?14:44);i++){const x=-PW/2+2+hash(i,1)*16,z=(hash(i,2)-.5)*22;put(k,new T.CylinderGeometry(.11,.11,.72,7),tone('#d8c090',i,.2),47,x,y+.12,z,PI/2,0,hash(i,3)*6)}
    M.table(k,-4,y,-1.6,3.2,1.5,.95,WOOD);M.stool(k,-4,y,-.2,WINE);for(let i=0;i<4;i++)put(k,new T.CylinderGeometry(.09,.09,.7,7),'#d8c090',47,-5+i*.5,y+1.05,-1.6,PI/2,0,i*.4);
    for(const[x,z]of[[-12,4],[4,-4],[12,12],[-4,12],[12,-12]])lantern(k,x,y+4.75,z,.9,EMBER,11,.6);
    // the way up
    M.flight(k,13.5,-9.3,-15.4,3,y,0,[])
  },.24)
}
function avenue(){
  const[X,z0,z1]=V.AVENUE,n=5;
  for(let i=0;i<n;i++)for(const s of[-1,1]){
    const z=mix(z0-2,z1+1,i/(n-1)),x=X+s*5.4,y=V.ground(x,z);
    if(i==1&&s<0){ // one rolled off its stone
      solid(2,2.6,4.4,x,y-.3,z,SAND);k.at(x+2.6,y+.7,z+1,.7,()=>{const o=k.o;k.o=o.clone().multiply(k.m(.7,0,0,0,0,1.45));figure(F.sphinx,STONE,47,0,0,0,0,1);k.o=o});continue
    }
    solid(2,2.6,4.4,x,y-.3,z,SAND);figure(F.sphinx,STONE,47,x,y+.98,z,-s*PI/2*.0,1.05);bar([x,y+1.9,z-1.2],[x,y+2,z+.6],.6)
  }
  // the slabs between them
  for(let z=z0;z>z1-2;z-=2)for(let i=-1;i<2;i++){const x=X+i*2.35,y=V.ground(x,z),q=hash(z,i);if(q<.05)continue;blk(k,2.28,.5,1.94,x,y-.04+q*.05,z,q>.5?PALE:WHITE,Math.atan((V.ground(x,z+1)-V.ground(x,z-1))/2)+(q-.5)*.05,0,(q-.5)*.05,.06)}
}
function needles(){
  // one still stands in front of the Serapeum. The other fell across the crack, and now it is the only bridge that holds
  const x=V.AVENUE[0]+13.5,z=-180,y=V.ground(x,z);
  k.at(x,y,z,.1,()=>{blk(k,3.6,2.4,3.6,0,.2,0,GRANITE);k.at(0,1.4,0,0,()=>needle(21))});block(x,z,3.6,3.6,y-1,y+1.4,.1);post(x,z,1.25,y+1.4,y+22);
  const A=[-24.5,-184.5],B=[-57,-187],a=[A[0],V.ground(...A)+.9,A[1]],b=[B[0],V.ground(...B)+.7,B[1]],d=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]),l=d.length(),o=k.o;
  k.o=o.clone().multiply(new T.Matrix4().compose(new T.Vector3(...a),new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.clone().normalize()),new T.Vector3(1,1,1)));needle(l);k.o=o;
  bar(a,b,1.2);
  const X=A[0]+3.4,Z=A[1]+.4,Y=V.ground(X,Z);blk(k,3.8,2.4,3.8,X,Y+.3,Z,GRANITE,.1,.2,.16);block(X,Z,3.6,3.6,Y-1,Y+1.4,.2)
}

HARBOR.more.push(function*(o){
  small=o.small;
  yield*sculpt();
  const run=function*(n,Q,p,r,f,see){k=o.open(n,Q?[...Q.to(p[0],p[2]),0].slice(0,1).concat(Q.y+p[1],Q.to(p[0],p[2])[1]):p,r,see);if(Q)within(k,Q,f);else f();yield o.part()};
  const ST=frame(V.STAIR.x,V.STAIR.z,V.STAIR.y,V.STAIR.ry),sy=V.ground(SX,SZ)+.35,SF2=frame(SX,SZ,sy,STF.ry);
  yield*run('sixty steps',ST,[0,-9,14],20,sixty);
  yield*run('elephants',ST,[0,-16,29],14,()=>elephants(ST),130);
  yield*run('Eshmun',EF,[0,5,0],18,eshmun);
  yield*run('elephant stable',SF2,[0,3,0],15,stable,240);
  yield*run('Helios',HF,[0,6,0],20,helios);
  yield*run('horses of the sun',HF,[0,3,-3],9,sunteam,90);
  yield*run('theater',TF,[0,4,0],21,theater,300);
  yield*run('siege stones',null,[66,30,-122],9,siege,130);
  yield*run('platform',SF,[0,-3,0],32,platform);
  yield*run('court',SF,[0,3,0],30,court,230);
  yield*run('Serapis',SF,[0,6,-6],15,serapis);
  yield*run('smaller library',SF,[0,-3,0],29,crypt,42);
  yield*run('sphinxes',null,[7,30,-165],20,avenue,130);
  yield*run('needles',null,[-20,38,-182],42,needles)
});
return{ESHMUN:EF,HELIOS:HF,SERAPIS:SF,THEATER:TF,STABLE:STF}
})();
