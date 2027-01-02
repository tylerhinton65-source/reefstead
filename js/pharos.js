/* The great lighthouse of Farewell Harbor. It still stands, and its light still turns. Load after harbor.js, before wilds.js.
   One global: PHAROS. Everything is in the tower's own space: 0,0 is its middle, y 0 the platform, the front looks at the harbor (+z).
   Three stages, like the one at Alexandria: a square one that gets narrower (SLIM), an eight-sided one, and a round one with the light.
   You can climb all of it by the stairs, or swim straight up the well in the middle.
   PHAROS.lens: where the light is, in the harbor's space. PHAROS.turns(k) makes the part that turns, js/game/harbor.js spins it. */
const PHAROS=(()=>{
const K=ATLANTIS.kit,M=MASONRY,H=HARBOR,{T,PI,TAU,S,C,mix,hash,DARK,GOLD,AQUA,EMBER,frame,within,note,post,block,hewn,sweep,archWall,ringTop,put,tone,blk,column,rubble,lamp,grow,brazier,mural,stand,scrolls,lantern,telescope,dolphinG,shard}=K;
const{NAVY,WINE,TEAL,WOOD,inside,wall,floor,roundRail,flight,band,sconce,box,turn,table,stool,plate,cup,carpet,banner,bed,cupboard,disc,shelf}=M,{STONE,PALE,SAND,PLASTER,CLAY,ROSE,OCHRE,amphora,amphorae,sprig,pot}=H.kit;
const[TX,TZ]=H.PLAN.tower,BASE=9,UP=7,W=9.4,SLIM=.0072,T1=4*UP,R2=5.7,T2=T1+2*UP,R3=4.45,L0=T2+.6,WELL=2.1;
const F=frame(TX,TZ,BASE,PI),Q={...F,slim:SLIM}; // Q: the square stage, narrower with every metre
let small=false;
const APO=R2*C(PI/8); // from the middle to the eight walls
// what f builds in the square stage is squeezed toward the middle the higher it stands
function slim(k,f){
  const P=k.cur.p,v0=P.length;
  within(k,Q,f);
  for(let i=v0;i<P.length;i+=3){const g=1-SLIM*(P[i+1]-BASE);P[i]=TX+(P[i]-TX)*g;P[i+2]=TZ+(P[i+2]-TZ)*g}
}
function platform(k){
  blk(k,28,14,28,0,-7,0,SAND,0,0,0,.2);blk(k,26,.5,26,0,.02,0,PALE,0,0,0,.12);block(0,0,28,28,-16,.02);block(0,0,26,26,-1,.27);
  put(k,(()=>{const g=new T.PlaneGeometry(25,25);g.rotateX(-PI/2);const p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<4;i++)u.setXY(i,p.getX(i),p.getZ(i));return g})(),PALE,44,0,.29,0);
  for(const a of[-1,1])for(const b of[-1,1]){
    stand(k,a*11.4,.2,b*11.4,1.7,2.4);
    const[g]=dolphinG();
    k.add(g.scale(1.15,1.15,1.15),GOLD,0,k.m(a*11.4,3.32,b*11.4,0,a*b*.8+(b>0?PI:0),0),43);
    post(a*11.4,b*11.4,1.1,2.4,4.4)
  }
  for(const s of[-1,1])brazier(k,s*4.6,.27,12,.8,14,EMBER,1.7);
  // the ramp up from the mole
  for(let i=0;i<4;i++){blk(k,6.4,.3,.62,3,-.15-i*.27,14.2+i*.6,PALE);block(3,14.2+i*.6,6.4,.62,-2,-i*.27)}
}
const at0=[0,0];
function square(k){
  const c=SAND,w=W;
  // two courses of stone round its foot, on the outside only and open at the door
  const foot=(out,h,y,col)=>{
    const t=out+.1,m=w+out-t/2,l=w+out-2.15;
    blk(k,w*2+out*2,h,t,0,y,-m,col,0,0,0,.12);block(0,-m,w*2+out*2,t,0,y+h/2);
    for(const s of[-1,1]){
      blk(k,t,h-.03,w*2,s*m,y,0,col,0,0,0,.12);block(s*m,0,t,w*2,0,y+h/2);
      blk(k,l,h,t,s*(2.15+l/2),y,m,col,0,0,0,.12);block(s*(2.15+l/2),m,l,t,0,y+h/2)
    }
  };
  foot(1.2,1.5,.1,DARK);foot(.75,.7,1.1,PALE);
  const win=[[4.4,1.5,2.8,1.8],[w*2-4.4,1.5,2.8,1.8]];
  for(let i=0;i<4;i++){
    const y=i*UP,f=i?[[w,1.9,3.2,1.6],...win]:[[w,3.4,5]],o={out:1,c,t:1.1};
    // the top walls and the corners end inside the slab over them: two faces in one plane blink
    const u=i<3?UP:UP-.3;wall(k,[-w,w],[w,w],y,u,f,o);wall(k,[w,w],[w,-w],y,u,win,o);wall(k,[w,-w],[-w,-w],y,u,win,o);wall(k,[-w,-w],[-w,w],y,u,win,o);
    // a floor with the well in it, and a gap over the stairs. They change sides on every floor
    if(i)floor(k,-w,-w,w,w,y,[[0,0,WELL],hole(i-1)],{at:at0,t:.55});
    if(i<4){const[s,x,b,z0,z1]=run(i);flight(k,s*x,s*z0,-s*z1,b,y+(i?0:.28),y+UP,[-s])}
    if(i){for(const[a,b]of[[[-w,w],[w,w]],[[w,w],[w,-w]],[[w,-w],[-w,-w]],[[-w,-w],[-w,w]]])band(k,a,b,y-.45,.8,.62);roundRail(k,WELL+.35,y,small?8:12)}
  }
  blk(k,3.4,.3,1.4,0,.1,w+.9,PALE);
  for(const a of[-1,1])for(const b of[-1,1]){blk(k,1.9,T1-.3,1.9,a*(w-.1),T1/2-.15,b*(w-.1),PALE,0,0,0,.12);block(a*(w-.1),b*(w-.1),1.9,1.9,0,T1)}
  // the top of it: an open walk behind a wall
  floor(k,-w-1,-w-1,w+1,w+1,T1,[[0,0,WELL],hole(3)],{open:1,at:at0,t:.7});
  for(const[X,Z,d,e]of[[0,w+.8,w*2+2,.5],[0,-w-.8,w*2+2,.5],[w+.8,0,.5,w*2+1.06],[-w-.8,0,.5,w*2+1.06]]){blk(k,d,1.1,e,X,T1+.5,Z,PALE,0,0,0,.08);block(X,Z,d,e,T1,T1+1.05)}
  for(let i=0;i<4;i++)for(let j=1;j<10;j++){const s=(j-5)*1.75,q=i*PI/2;blk(k,.8,.9,.7,S(q)*(w+.45)+C(q)*s,T1-.95,C(q)*(w+.45)-S(q)*s,PALE,0,q,0,.06)}
  // four golden dolphins on the corners. On the real one they were men with horns
  for(const a of[-1,1])for(const b of[-1,1]){stand(k,a*(w-.6),T1,b*(w-.6),1.2,1.9);const[g]=dolphinG();k.add(g.scale(.95,.95,.95),GOLD,0,k.m(a*(w-.6),T1+2.36,b*(w-.6),0,a*b*.8+(b>0?PI:0),0),43)}
}
// flight i: its side, how far out it stands, how wide it is, and where it starts and ends. The last one comes up outside the eight walls
const run=i=>[i%2?-1:1,...(i<3?[W-2.2,2.3,5.6,5.6]:[W-1.9,2,4.4,7])];
// where the floor above it is open: exactly to its last step, so that no gap is left there
const hole=i=>{const[s,x,b,,z1]=run(i),z=[s*(i<3?2.4:1),-s*z1].sort((a,b)=>a-b);return[s*x-b/2-.1,z[0],s*x+b/2+.1,z[1]]};
function rooms(k){
  const w=W;
  // the way in: a mosaic, two statues of nobody in particular
  k.at(-8.75,3.6,0,PI/2,()=>mural(k,1.7,3));k.at(0,3.6,-8.75,0,()=>mural(k,1.7,0));
  sconce(k,-2.9,3.6,-8.75,0,EMBER,13,2.6);sconce(k,2.9,3.6,-8.75,0);sconce(k,-8.75,3.4,2.8,PI/2);
  
  for(const z of[-6.4,-3.6])amphora(k,-7.4,.02,z,1.2,z+9);
  // oil and stores
  let y=UP;
  amphorae(k,-3.4,y,-6.9,4,3,3);
  amphorae(k,4.4,y,-6.6,4,3,7);
  amphorae(k,-5.6,y,5.6,4,3,11);
  for(let i=0;i<4;i++)H.kit.crate(k,3.6+i%2*1.3,y+(i>1)*.95,6.6-(i>1)*.2,1.05,i*.2);
  lantern(k,-4,y+UP-.6,0,1.2,EMBER,13);
  // where the keeper lived
  y=2*UP;
  bed(k,-6.4,y,-6,0,2.2,2.8,NAVY,true);
  carpet(k,-4.2,y,-1.4,2.6,3.6,WINE);
  table(k,4.4,y,-1,1.8,2.6,.95,WOOD);
  stool(k,4.4,y,1.2);
  plate(k,4.4,y+.95,-1);
  cup(k,4.7,y+.95,-1.6);
  cupboard(k,3,y,-8.6,0,2,2.4);
  box(k,2,1,1.4,6.6,y+.5,-7.4,ROSE,.06);turn(k,[[.3,0],[.45,.22],[.42,.5],[.55,.56],[0,.4]],6.5,y+1,-7.3,DARK);block(6.6,-7.4,2,1.4,y,y+1.4);
  shelf(k,-3.6,y,8.6,PI,3,4);for(let i=0;i<3;i++)pot(k,3+i*1.3,y,7.8,.8,['fern','anem','frill'][i],['#7fa84a','#ff7fa6','#b98cff'][i],i);lantern(k,-4,y+UP-.6,2,1.2,EMBER,13);
  // the workshop: mirrors for the light, charts and bits of crystal. The spyglass is up on the open walk
  y=3*UP;
  disc(k,0,y+2.8,-8.78,0,1.6,'#cfe8e4',46);
  disc(k,8.75,y+3,0,-PI/2,1.1,'#cfe8e4',46);
  table(k,4,y,-6,3.2,1.9,.95,WOOD);
  for(let i=0;i<5;i++)box(k,.5,.05,.42,2.9+i*.55,y+.98,-6+hash(i,4)*.5,'#dcc896',.01);
  scrolls(k,-5.4,y,7.7,PI,4);
  for(let i=0;i<4;i++)shard(k,-5.6+i*.7,y+.6,2.4-i*.4,.2,1.1,0,.2,i%2?AQUA:EMBER);
  lantern(k,-4,y+UP-.7,0,1.2,EMBER,13)
}
// eight walls, with a floor every UP metres
const P8=(r,i)=>[S((i+.5)*PI/4)*r,C((i+.5)*PI/4)*r];
function eight(k){
  for(let j=0;j<2;j++){
    const y=T1+j*UP;
    for(let i=0;i<8;i++){const b=P8(R2,i-1),a=P8(R2,i),l=Math.hypot(a[0]-b[0],a[1]-b[1]);
      // walking so that the sea is on the left
      wall(k,b,a,y,UP-.3,!j&&i%4==0?[[l/2,2.2,3.7]]:[[l/2,1.4,2.8,2]],{out:1,c:j?SAND:PLASTER,t:.8});band(k,b,a,y+UP-.8,.7,.45)}
    for(let i=0;i<8;i++){const[x,z]=P8(R2,i);blk(k,.95,UP-.32,.95,x,y+UP/2-.16,z,PALE,0,(i+.5)*PI/4,0,.08,47);post(x,z,.55,y,y+UP)}
  }
  for(const y of[T1+UP,T2])octo(k,y);
  // a spyglass on the open walk, looking out over the harbor
  telescope(k,4.4,T1,6.5,-.5);
  // the stairs wind up round the well
  for(let j=0;j<2;j++)winding(k,T1+j*UP,UP,j*PI);
}
function octo(k,y){
  const top=y==T2,R=top?R2+.9:R2,t=.6;
  // drawn round, a little narrower than the eight walls
  put(k,ringTop(3.75,R*.98,y,small?24:48),PALE,44);put(k,sweep([[3.75,y],[3.75,y-t],[R*.98,y-t],[R*.98,y]],0,TAU,small?24:48),PALE,47);
  note((X,Y,Z)=>{const q=X*X+Z*Z;return Y>y-t&&Y<y+.02&&q>14.06&&q<R*R},-R,R,-R,R);
  if(top)roundRail(k,R-.35,y,small?12:20)
}
// steps round the middle, from r 1.2 to 3.7, once round for every rise of h. In the middle you can swim straight up
function winding(k,y0,h,a0){
  const n=small?20:30;
  for(let i=0;i<n;i++){const a=a0+(i+.5)/n*TAU*.86;k.at(S(a)*2.75,y0+(i+1)*h/n-.14,C(a)*2.75,a,()=>blk(k,.8,.28,1.9,0,0,0,PALE,0,0,0,.03,47))}
  // a landing at the top, from the last step to the floor
  const s=new T.Shape,a1=a0+TAU*.86-.02,m=small?5:9,at=(r,i)=>[S(a1+i/m*.8)*r,C(a1+i/m*.8)*r];
  s.moveTo(...at(1.85,0));for(let i=0;i<=m;i++)s.lineTo(...at(3.76,i));for(let i=m;i>0;i--)s.lineTo(...at(1.85,i));s.closePath();
  const g=new T.ExtrudeGeometry(s,{depth:.3,bevelEnabled:false});g.rotateX(PI/2);put(k,g,PALE,47,0,y0+h,0);
  note((X,Y,Z)=>{
    const r=Math.hypot(X,Z);
    if(r<1.85||r>3.77)return false;
    let a=(Math.atan2(X,Z)-a0)%TAU;
    if(a<0)a+=TAU;
    const t=a/(TAU*.86);
    if(t>1)return a<TAU*.86+.8&&Y<y0+h+.02&&Y>y0+h-.32;
    const y=y0+t*h;
    return Y<y+.1&&Y>y-.42
  },-3.8,3.8,-3.8,3.8);
}
function works(k){
  // why the light still turns: bronze wheels with teeth, flat on the walls over the doors and over two windows, each on its own axle
  const y=T1,wheel=(x,Y,r,n)=>{
    k.add(new T.TorusGeometry(r,.09,7,small?16:30),'#b9793f',0,k.m(x,Y,.3),52);k.sp(.16,x,Y,.34,'#b9793f',0,1,1,.7,10);k.st([x,Y,-.2],[x,Y,.3],.07,'#b9793f',7);
    for(let i=0;i<n;i++){const a=i/n*TAU;put(k,new T.BoxGeometry(.13,.2,.15),'#b9793f',52,x+S(a)*(r+.14),Y+C(a)*(r+.14),.3,0,0,-a);if(i%3==0)k.st([x,Y,.3],[x+S(a)*r,Y+C(a)*r,.3],.05,'#b9793f',5)}
  };
  const wallAt=APO-.4;
  for(const i of[0,4])k.at(S(i*PI/4)*wallAt,y,C(i*PI/4)*wallAt,i*PI/4+PI,()=>{wheel(0,5.25,.72,18);wheel(-1.24,5.55,.36,9);wheel(1.2,4.95,.36,9)});
  for(const i of[2,6])k.at(S(i*PI/4)*wallAt,y+UP,C(i*PI/4)*wallAt,i*PI/4+PI,()=>{wheel(-.62,5.72,.4,12);wheel(.36,5.72,.4,12)});
  // lamps in the corners, where there is no window
  for(let i=0;i<8;i+=2){const a=(i+.5)*PI/4,r=R2-.62;sconce(k,S(a)*r,y+3,C(a)*r,a+PI,EMBER,i%4?0:12,2.4)}
  for(let i=1;i<8;i+=2){const a=(i+.5)*PI/4,r=R2-.62;sconce(k,S(a)*r,y+UP+2.9,C(a)*r,a+PI,EMBER,i==1?12:0,2.4)}
}
// the round top: a ring of columns round the light, and a dome with a golden dolphin
function lanternRoom(k){
  const y=T2,h=6.4;
  for(let i=0;i<8;i++){const a=(i+.5)*PI/4;column(k,S(a)*R3,y,C(a)*R3,.46,h,{ry:0})}
  put(k,sweep([[R3-.9,y+h],[R3+.9,y+h],[R3+.95,y+h+.3],[R3+1.3,y+h+.9],[R3+1.3,y+h+1.2],[R3-.9,y+h+1.2]],0,TAU,small?24:48,{ends:0}),PALE,47);
  put(k,sweep([[R3-.9,y+h+1.2],[R3-.9,y+h]],0,TAU,small?24:48),PALE,47);
  const P=[];for(let i=0;i<=8;i++){const a=i/8*PI/2;P.push([Math.max(.01,C(a)*(R3+.7)),y+h+1.1+S(a)*3.5])}
  put(k,sweep(P,0,TAU,small?24:48,{round:1}),GOLD,43);inside(k,()=>put(k,sweep(P.map(p=>[p[0]*.95,p[1]-.14]).reverse(),0,TAU,small?24:48,{round:1}),NAVY,47),.2);
  note((X,Y,Z)=>{const r=Math.hypot(X,Z);if(Y>y+h&&Y<y+h+1.2)return r>R3-.95&&r<R3+1.3;return Y>=y+h+1.2&&Math.abs(Math.hypot(r/(R3+.7),(Y-y-h-1.1)/3.5)-1)<.1},-6,6,-6,6);
  // a cage for the lamp to stand in, over the well
  for(let i=0;i<4;i++){const a=(i+.5)*PI/2;k.st([S(a)*3.9,y-.1,C(a)*3.9],[S(a)*.4,y+.5,C(a)*.4],.13,'#b9793f',7)}k.sp(.6,0,y+.55,0,'#b9793f',0,1,.5,1,14);
  const[g]=dolphinG();k.add(g.scale(1.25,1.25,1.25),GOLD,0,k.m(0,y+h+6.2,0,0,.6,.5),43);turn(k,[[.7,0],[.4,.5],[.3,1.5],[0,1.6]],0,y+h+4.4,0,GOLD,43)
}
// the part that turns, round 0,0,0: a crystal between two great bowls of bronze
function turns(k,low){
  const n=low?18:36;
  for(const s of[-1,1]){
    const P=[];for(let i=0;i<=6;i++){const r=.15+i/6*1.65;P.push([r,r*r*.2])}
    for(const back of[0,1])k.add(sweep(back?P.map(p=>[p[0],p[1]-.09]).reverse():P,0,TAU,n,{round:1}),back?'#b9793f':'#ffe9b0',0,k.m(0,0,-s*1.05,s*PI/2,0,0),back?52:46);
    k.add(new T.TorusGeometry(1.8,.09,6,n),GOLD,0,k.m(0,0,-s*(1.05-.65)),43)
  }
  for(const s of[-1,1]){shard(k,0,s*.5,0,.42,1.7,s<0?PI:0,0,'#ffdf9a')}
  k.add(new T.TorusGeometry(1.95,.07,6,n),GOLD,0,k.m(0,0,0,0,PI/2),43);k.st([0,-2.2,0],[0,-1.2,0],.12,'#b9793f',8)
}
HARBOR.more.push(function*(o){
  small=o.small;
  const p=[TX,BASE+22,TZ],on=o.on;
  yield*o.step('lighthouse platform',[TX,6,TZ],22,()=>on(F,()=>platform(kOf(o))));
  yield*o.step('lighthouse',p,34,()=>slim(kOf(o),()=>square(kOf(o))));
  yield*o.step('lighthouse rooms',p,20,()=>slim(kOf(o),()=>inside(kOf(o),()=>rooms(kOf(o)))),60);
  yield*o.step('lighthouse top',[TX,BASE+42,TZ],16,()=>on(F,()=>{eight(kOf(o));lanternRoom(kOf(o))}));
  yield*o.step('lighthouse works',[TX,BASE+34,TZ],9,()=>on(F,()=>inside(kOf(o),()=>works(kOf(o)))),50);
  // weed and corals on every ledge
  within(kOf(o),F,()=>{
    for(let i=0;i<(small?14:36);i++){const q=Math.floor(hash(i,1)*4)*PI/2,s=(hash(i,2)-.5)*17,r=W*.8+.9;grow('vine',S(q)*r+C(q)*s,T1-.6,C(q)*r-S(q)*s,.7+hash(i,3)*1.4,i%3?'#7fa84a':'#5f8f4a',0,q)}
    for(let i=0;i<(small?8:20);i++){const q=hash(i,5)*TAU,r=8.8;sprig(cl(S(q)*11,7),T1+.02,cl(C(q)*11,7),hash(i,6)*.5,hash(i,7),.7)}
    for(let i=0;i<(small?14:40);i++){const q=Math.floor(i%4)*PI/2,s=(hash(i,8)-.5)*22;if(q==0&&Math.abs(s)<7)continue;sprig(S(q)*11.9+C(q)*s,.25,C(q)*11.9-S(q)*s,hash(i,9),hash(i,10),.9)}
  })
});
const cl=(v,m)=>Math.max(-m,Math.min(m,v)),kOf=o=>o.kit();
return{F,Q,BASE,UP,T1,T2,SLIM,turns,lens:[TX,BASE+T2+3.1,TZ],inside:(x,y,z)=>Math.max(Math.abs(x-TX),Math.abs(z-TZ))<W}
})();
