/* Farewell Harbor: an old harbor town that sank, where ships once left for Atlantis. Shapes, and where everything stands.
   Load after masonry.js, before wilds.js. One global: HARBOR. js/game/harbor.js draws it, js/pharos.js is the lighthouse,
   js/colossus.js the fallen statue, js/oldships.js the ships. Each of those adds its maker to HARBOR.more.
   It builds with ATLANTIS.kit and MASONRY, but keeps its own lists (guest), so nothing lands in Atlantis.
   Everything is in the harbor's own space: 0,0 is the middle of the round basin, y 0 its floor, and the way out to sea is +z.
   Angles start at the way out: 0 is the sea, PI the hall at the back. From the water up: the quay (y 8), the upper street (14) and
   the high street (20). The shops are vaults under the upper street, the homes are vaults under the high street.
   The numbers to play with are in PLAN.
   HARBOR.parts(small)   a generator that makes it piece by piece, like ATLANTIS.parts
   HARBOR.solid(x,y,z)   is this spot (in the world) inside stone?
   HARBOR.ground         the ground it stands on. Called by wilds.js, so it must stay the same for saved games.
   Its own surface kind, drawn by game/atlantis.js: 60 clay roof tiles (uv.y runs down the roof, in metres). */
const HARBOR=(()=>{
const K=ATLANTIS.kit,M=MASONRY,{T,PI,TAU,S,C,mix,cl,ss,hash,n3,DARK,GOLD,AQUA,EMBER,frame,within,note,post,block,bar,geom,hewn,sweep,archWall,ringTop,put,tone,blk,column,fallen,rubble,lamp,grow,shard,brazier,arched,mural,stand,chest,scrolls,lantern,planet,telescope,dolphinG,vault}=K;
const{NAVY,WINE,TEAL,WOOD,inside,wall,floor,rail,flight,pillar,band,shelf,sconce,chandelier,box,turn,table,bench,stool,plate,cup,carpet,banner,bed,cupboard,disc}=M;
const PLAN={
  at:[-700,-250],ry:1.226,y:-14, // where it is, which way the sea gate looks (at the home reef), how high the basin floor lies (sea level is 62)
  r:118,                         // nothing else grows or is built inside this
  basin:46,quay:8,street:14,high:20, // how wide the basin is, and how high the three streets lie
  r2:66,r3:82.5,end:101,         // where the upper street starts, where the high street starts and where it ends
  mouth:.5,sheds:[.62,1.26],     // half the width of the way out, and the ship sheds, as angles
  tower:[43,84],                 // the lighthouse
  giant:[-29,90],                // where the statue stood
  slot:.142,hall:13              // how wide one vault is, as an angle. Half the width of the hall
};
// warmer than Atlantis: honey stone, white walls, red clay roofs and blue domes
const STONE='#e8c088',PALE='#f0d9ae',SAND='#ecbd7e',PLASTER='#fff3df',CLAY='#e2542a',SKY='#2b74c4',ROSE='#dd8468',OCHRE='#e0a03c',WET='#c9a06a';
const co=C(PLAN.ry),si=S(PLAN.ry),{r2:R2,r3:R3,quay:Y1,street:Y2,high:Y3,basin:R0,end:RE}=PLAN;
const toWorld=(a,b)=>[PLAN.at[0]+a*co+b*si,PLAN.at[1]-a*si+b*co];
const toLocal=(x,z)=>{x-=PLAN.at[0];z-=PLAN.at[1];return[x*co-z*si,x*si+z*co]};
const guest={solids:new Map,lamps:[],plants:[],paved:[],domes:[]};
const at=(a,r)=>[S(a)*r,C(a)*r],wrap=a=>((a+PI)%TAU+TAU)%TAU-PI;

/* ---------- the ground ---------- */
const REACH=330;
const soft=(x,z,k=0)=>n3(x,k*7.3,z);
function ground(x,z,h){
  const[a,b]=toLocal(x,z),d=Math.hypot(a,b);
  if(d>REACH)return h;
  const th=Math.abs(Math.atan2(a,b)),back=ss(1.1,1.35,th),lumps=(soft(a*.07,b*.07,1)-.5)*1.4+(soft(a*.2,b*.2,2)-.5)*.5;
  // under the streets: always a metre or so below the paving, because far ground is only drawn roughly
  let t=7*ss(48,56,d);
  const hill=t+5.8*ss(80,83.5,d)+5.8*ss(96,100,b<0?d-4*(1-ss(PLAN.hall+1,PLAN.hall+6,Math.abs(a))):d)+(1+lumps*2)*ss(101,110,d);
  const shore=t+lumps*ss(64,74,d)-9*ss(63,86,d)-12*ss(84,175,b)*(1-back);
  t=mix(shore,hill,back);
  if(b<-40&&api.land)t=api.land.land(a,b,t,d);
  if(a>0&&th>PLAN.sheds[0]-.03&&th<PLAN.sheds[1]+.03&&d<78)t=Math.min(t,mix(-1.6,5.6,ss(44,74,d)));
  const chan=-13*ss(55,175,b)+lumps*.6;
  if(b>0)t=mix(t,chan,1-ss(17,26+6*ss(80,150,b),Math.abs(a)));
  if(d<48)t=lumps*.55*(1-ss(40,47,d))-.1;
  // the rock the lighthouse stands on
  const q=Math.hypot(a-PLAN.tower[0],b-PLAN.tower[1]);
  t=mix(Math.max(t,6.4),t,ss(13,25,q+lumps*2));
  const f=ss(-.3,.6,b/(d||1)),e=mix(api.land?240:116,150,f),out=mix(api.land?REACH-3:200,287,f);
  return mix(PLAN.y+t,h,ss(e,out,d))
}
const far=(x,z)=>Math.hypot(x-PLAN.at[0],z-PLAN.at[1]);
// clear warm water, 1 in the harbor and 0 out at sea
const calm=(x,z)=>{const d=far(x,z);return d>370?0:1-ss(190,370,d)};
// how pale the sand is
const tint=(x,z)=>{const d=far(x,z);return d>320?0:1-(api.land?ss(200,320,d):ss(130,250,d))};
const near=(x,z,r=0)=>far(x,z)<PLAN.r+r;
// what stands or lies here, so nothing wild grows in it
const street=(x,z)=>{const d=far(x,z);if(d>252)return false;if(d<109)return true;const[a,b]=toLocal(x,z);if(api.land&&api.land.clear(a,b))return true;return d<124&&b>60&&Math.abs(a)<60};
// how much grass wants to grow: some on the floor of the basin and out in the channel, none in the streets. -1: no say
function lush(x,z){
  const d=far(x,z);
  if(d>252)return-1;
  const[a,b]=toLocal(x,z);
  if(api.land&&api.land.clear(a,b))return api.land.lush(a,b);
  if(d>190)return-1;
  if(d>112)return b>30?.55*ss(.5,.74,soft(a*.06+4,b*.06,5)):-1;
  if(d>43&&!(b>40&&Math.abs(a)<17)||d>38&&along(Math.atan2(a,b),d)!=null)return 0;
  return ss(.44,.66,soft(a*.09+4,b*.09,5)*.7+soft(a*.24,b*.24,6)*.3)*.7*ss(0,3,43-d+(b>40?60:0))
}
function solid(x,y,z){
  if(Math.abs(x-PLAN.at[0])>256||Math.abs(z-PLAN.at[1])>256)return null;
  const[a,b]=toLocal(x,z);
  return K.feel(guest.solids,a,y-PLAN.y,b)?api.site:null
}

/* ---------- the plan of the streets: one vault after the other, on both sides of the hall ---------- */
// i: how far from the hall, s: -1 or 1 for the side. F is its own space: 0,0 is the doorstep, +z looks at the water
const ROOM={w:3.7,h:5.2,d:11.6};
const spot=(a,r,y)=>{const[x,z]=at(a,r);return frame(x,z,y,a+PI)};
const row=(n,from,r,y,stair)=>[-1,1].flatMap(s=>[...Array(n)].map((_,i)=>{const a=wrap(PI-s*(from+(i+.5)*PLAN.slot));return{i,s,a,F:spot(a,r,y),stair:i==stair}}));
const SHOPS=row(11,.3,R2,Y1,5),HOMES=row(10,.2,R3,Y2,3);
for(const q of HOMES)q.home=!q.stair&&q.i%2==0;
const LAST2=Math.min(...SHOPS.map(q=>Math.abs(q.a)))-PLAN.slot/2,LAST3=Math.min(...HOMES.map(q=>Math.abs(q.a)))-PLAN.slot/2;
// is this spot inside one of the vaults or stairwells of this row?
function hollow(L,X,Y,Z){
  const a=Math.atan2(X,Z);
  for(const q of L){
    if(Math.abs(wrap(a-q.a))>.09||q.home===false&&!q.stair)continue;
    const F=q.F,dx=X-F.x,dz=Z-F.z,x=dx*F.c-dz*F.s,z=dx*F.s+dz*F.c,y=Y-F.y;
    if(q.stair)return Math.abs(x)<2.5&&z>-9.1&&y>0;
    if(z<-ROOM.d||Math.abs(x)>ROOM.w||y<0)return false;
    const up=y-(ROOM.h-ROOM.w);
    return up<0||x*x+up*up<ROOM.w*ROOM.w
  }
  return false
}

/* ---------- shapes the whole town uses ---------- */
let k,small=false,part;
const open=(n,p,r,see)=>{k=new MODELS.Kit;part={n,kit:k,at:p,r,see};return k};
// everything f makes is in this space
const on=(F,f)=>{const o=k.o;k.o=new T.Matrix4;within(k,F,f);k.o=o};
// a sloping roof of clay tiles. Its ridge runs along z. w: from eave to eave, h: how high, y: the eaves
function roof(k,w,d,y,h,o={}){
  const c=o.c||CLAY,l=Math.hypot(w/2,h)+.35,a=Math.atan2(h,w/2);
  for(const s of[-1,1]){
    const g=hewn(d+.9,.34,l,.05),u=g.attributes.uv,p=g.attributes.position;
    for(let i=0;i<u.count;i++)u.setXY(i,p.getX(i),p.getZ(i));
    // laid along the slope: its z runs down from the ridge
    k.at(s*w/4+s*.08,y+h/2,0,s*PI/2,()=>put(k,g,tone(c,s+d,.07),60,0,0,0,a));
  }
  put(k,sweep([[.3,-d/2-.5],[.3,d/2+.5]],0,TAU,8,{round:1}),tone(c,3),47,0,y+h+.1,0,PI/2);
  if(!o.bare)for(const s of[-1,1]){
    const q=new T.Shape;q.moveTo(-w/2+.3,0);q.lineTo(w/2-.3,0);q.lineTo(0,h-.12);q.closePath();
    const g=new T.ExtrudeGeometry(q,{depth:.5,bevelEnabled:false});
    put(k,g,o.wall||PLASTER,47,0,y,s*(d/2-.35)-.25)
  }
  note((X,Y,Z)=>Math.abs(Z)<d/2+.4&&Math.abs(X)<w/2+.3&&Math.abs(Y-y-h*(1-Math.abs(X)*2/w)-.05)<.38,-w/2-1,w/2+1,-d/2-1,d/2+1)
}
// a smooth dome, painted
function dome(k,x,y,z,r,c=SKY){
  const P=[];for(let i=0;i<=9;i++){const a=i/9*PI/2;P.push([Math.max(.01,C(a)*r),S(a)*r*1.02])}
  put(k,sweep([[r*1.08,-.5],[r*1.08,0],...P],0,TAU,small?18:36,{round:1}),c,47,x,y,z);
  put(k,sweep([[.16,0],[.12,.5],[.3,.7],[.12,.95],[0,1.6]],0,TAU,8,{round:1}),GOLD,43,x,y+r,z);
  note((X,Y,Z)=>Y>y-.5&&Math.hypot(X-x,Z-z,(Y-y)*.98)<r&&Y<y+r+.2,x-r,x+r,z-r,z+r)
}
// a jar with two handles, as wine and oil travelled. up: standing, or lying on its side
function amphora(k,x,y,z,s=1,id=0,lying=0,ry=id*1.7){
  const c=tone(['#c47a4a','#d59a63','#b9673f','#cfae86'][id&3],id,.12),n=small?8:14;
  const f=()=>{
    put(k,sweep([[0,0],[.1,.02],[.12,.12],[.3,.45],[.36,.8],[.28,1.1],[.13,1.26],[.11,1.52],[.17,1.58],[.17,1.66],[.09,1.66]],0,TAU,n,{round:1}).scale(s,s,s),c,47);
    if(!small)for(const e of[-1,1])k.add(new T.TorusGeometry(.17*s,.028*s,4,8,PI),c,0,k.m(e*.13*s,1.33*s,0,0,0,-e*PI/2),47)
  };
  const o=k.o;k.o=o.clone().multiply(k.m(x,y+(lying?.34*s:0),z,lying?PI/2:0,ry,0));f();k.o=o
}
// a heap of them, some standing in rows, some rolled away
function amphorae(k,x,y,z,nx,nz,id=0,s=1){
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const q=hash(i+id,j+id*3);if(q<.1)continue;amphora(k,x+(i-(nx-1)/2)*.8*s,y,z+(j-(nz-1)/2)*.8*s,s*(.92+q*.16),i+j*3+id)}
  block(x,z,nx*.8*s,nz*.8*s,y,y+1.5*s)
}
const crate=(k,x,y,z,s,ry=0,c='#9a7448')=>{
  k.at(x,y,z,ry,()=>{box(k,s,s*.9,s,0,s*.45,0,c,.03,50);for(const e of[-1,1])box(k,s*1.05,.1,s*1.05,0,s*(.45+e*.38),0,'#6d4d2d',.02,50)});
  block(x,z,s,s,y,y+s*.9,ry)
};
const sack=(k,x,y,z,s,id)=>k.sp(.5*s,x,y+.36*s,z,tone('#c9b283',id,.12),0,1,.85,.9,small?8:14);
const coil=(k,x,y,z,r,n=3)=>{for(let i=0;i<n;i++)k.add(new T.TorusGeometry(r-(i%2)*.05,.09,6,small?12:22),tone('#b99a64',i+x,.12),0,k.m(x,y+.1+i*.16,z,PI/2),47)};
// a small fish on a counter
const fishy=(k,x,y,z,s,c,ry)=>k.at(x,y,z,ry,()=>{k.sp(.3*s,0,.1*s,0,c,0,1.5,.36,.62,small?8:14);put(k,new T.ConeGeometry(.17*s,.26*s,4),c,47,-.5*s,.1*s,0,0,0,-PI/2)});
// a striped awning over a door. It hangs from the wall at z=0, out along +z
function awning(k,x,y,w,d,c,id=0){
  const n=Math.round(w/.7);
  for(let i=0;i<n;i++){
    const a=-w/2+(i+.5)*w/n,g=new T.BoxGeometry(w/n+.01,.07,d,1,1,6),p=g.attributes.position;
    for(let j=0;j<p.count;j++){const t=p.getZ(j)/d+.5;p.setY(j,p.getY(j)-t*.9-.32*S(t*PI)+.05*S(i*1.7+t*5+id))}
    g.computeVertexNormals();put(k,g,i%2?PLASTER:c,47,x+a,y,d/2);
    box(k,w/n-.03,.42,.06,x+a,y-1.12,d,i%2?PLASTER:c,.02)
  }
  for(const s of[-1,1]){k.st([x+s*w/2,0,d-.1],[x+s*w/2,y-.85,d-.1],.08,WOOD,7);post(x+s*w/2,d-.1,.16,0,y-.9)}
}
// a pot with something growing in it
const pot=(k,x,y,z,s,kd='fern',c='#7fa84a',id=0)=>{
  turn(k,[[.3*s,0],[.42*s,.1*s],[.5*s,.62*s],[.58*s,.74*s],[.44*s,.74*s],[0,.6*s]],x,y,z,tone(['#c8663c','#d3a04a','#2f78a8'][id%3],id),47);
  grow(kd,x,y+.6*s,z,s*.95,c);
  post(x,z,.5*s,y,y+.7*s)
};

/* ---------- inside the vaults ---------- */
const DIM=1.5; // a lantern this close to its walls would wash them out
// the bare room behind the front wall: floor, vaulted ceiling, back wall
function cave(c=PLASTER,ground=PALE){
  const{w,h,d}=ROOM;
  inside(k,()=>{
    k.at(0,0,-d,0,()=>vault(k,w,h,d-.35,c));
    blk(k,w*2+.6,h+.6,.6,0,h/2-.1,-d-.3,c,0,0,0,.05,47);
    const g=new T.PlaneGeometry(w*2+.2,d);g.rotateX(-PI/2);const p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<4;i++)u.setXY(i,p.getX(i)+90,p.getZ(i));
    put(k,g,ground,44,0,.03,-d/2)
  })
}
const shelfs=(x,z,ry,w,n,f)=>{
  k.at(x,0,z,ry,()=>{
    for(let i=0;i<n;i++){box(k,w,.1,.55,0,.75+i*.75,.28,WOOD,.02);for(let j=0;j<Math.floor(w/.5);j++)if(hash(i*7+j,x+z)>.16)f(-w/2+.3+j*.5,.8+i*.75,.3,i*9+j)}
    for(const s of[-1,1])box(k,.12,.75*n+.3,.5,s*(w/2-.06),(.75*n+.3)/2,.27,WOOD,.02)
  });
  block(x+S(ry)*.28,z+C(ry)*.28,w,.6,0,.75*n+.2,ry)
};
const vase=(x,y,z,i)=>turn(k,[[[.08,0],[.17,.16],[.1,.34],[.12,.42]],[[.12,0],[.2,.1],[.21,.2],[.16,.21]],[[.09,0],[.12,.26],[.05,.4],[.08,.5]]][i%3],x,y,z,tone(['#c47a4a','#2f7f82','#d3a04a','#8c3340','#3d5fa0'][i%5],i),47,10);
const counter=(z,w,c=ROSE,x=0)=>{box(k,w,.95,.8,x,.48,z,c,.05);box(k,w+.2,.14,1,x,1.02,z,PALE,.04);block(x,z,w,.9,0,1.1)};
const X=[[-1,PI/2],[1,-PI/2]]; // the two side walls, and which way a thing against them looks
// every trade by the quay. Each stands in its own vault: x from -3.7 to 3.7, z from 0 at the door to -11.6
const TRADES={
  fish:{c:SKY,mk(){
    counter(-3.4,4.4,'#7fb3ad');for(let i=0;i<14;i++)fishy(k,-1.9+(i%7)*.62,1.1,-3.6+(i>6)*.42,.9,tone(['#9fb4c0','#d98a6a','#c9b26a'][i%3],i),.4+hash(i,2)*.5);
    for(const[s,ry]of X)for(let i=0;i<3;i++){
      turn(k,[[.5,0],[.62,.7],[.68,.74],[.55,.74],[0,.5]],s*2.9,0,-6-i*1.7,WOOD,50);
      post(s*2.9,-6-i*1.7,.62,0,.75);
      for(let j=0;j<4;j++)fishy(k,s*2.9+(j-1.5)*.18,.62+j*.05,-6-i*1.7,.8,tone('#9fb4c0',j+i),j*1.4)
    }
    k.at(0,2.5,-11.5,0,()=>mural(k,1.7,1))}},
  wine:{c:WINE,mk(){for(const s of[-1,1])amphorae(k,s*2.4,0,-6.4,3,11,s+4);for(let i=0;i<7;i++)amphora(k,-1.9+i*.62,0,-10.8,1.15,i+3);block(0,-10.8,5,.9,0,1.8)}},
  pots:{c:CLAY,mk(){
    for(const[s,ry]of X)shelfs(s*3.62,-6.2,ry,6.4,3,(x,y,z,i)=>vase(x,y,z,i));
    turn(k,[[.6,0],[.62,.1],[.1,.14],[.1,.72],[.55,.76],[.55,.84],[0,.84]],0,0,-4,DARK,47);
    turn(k,[[.12,.84],[.3,1.05],[.27,1.36],[.14,1.5],[.2,1.6]],0,0,-4,CLAY,47);
    post(0,-4,.6,0,1.5);
    stool(k,.1,0,-5.1,CLAY);
    turn(k,[[1.5,0],[1.6,1],[1.35,1.9],[.8,2.6],[.5,3],[.5,3.6]],0,0,-10,ROSE,47,20);post(0,-10,1.55,0,3.5);box(k,1.1,1.2,.4,0,.6,-8.52,'#2a1c16',.1);shard(k,0,.4,-8.4,.3,.7,0,0,EMBER)}},
  bread:{c:OCHRE,mk(){
    counter(-3.2,4.2,OCHRE);for(let i=0;i<12;i++)k.sp(.24,-1.8+(i%6)*.7,1.2,-3.4+(i>5)*.42,tone('#c68a45',i,.12),0,1.25,.62,1,small?8:12);
    turn(k,[[1.9,0],[1.9,.9],[1.75,1.8],[1.2,2.6],[.4,3],[0,3.05]],0,0,-9.6,PLASTER,47,22);post(0,-9.6,1.9,0,3);box(k,1.4,.9,.5,0,1.3,-7.86,'#2a1c16',.2);shard(k,0,1.2,-7.75,.28,.6,0,0,EMBER);
    for(const s of[-1,1]){
      turn(k,[[.75,0],[.8,.35],[.35,.7],[.3,.75],[.62,1.05],[.62,1.15],[0,1]],s*2.5,0,-6.4,DARK,47);
      post(s*2.5,-6.4,.75,0,1.1);
      for(let i=0;i<3;i++)sack(k,s*2.9,i%2*.5,-8.2-i*.5,1.1,i)
    }}},
  tavern:{c:TEAL,mk(){
    counter(-9.4,5,WOOD);for(let i=0;i<5;i++)cup(k,-2+i*.95,1.1,-9.4);for(let i=0;i<8;i++)amphora(k,-2.8+i*.8,0,-11,1.05,i);
    for(const[x,z]of[[-2.1,-2.6],[2.1,-4.2],[-2.1,-6.2]]){
      turn(k,[[.42,0],[.12,.12],[.1,.78],[.72,.86],[.74,.94],[0,.94]],x,0,z,WOOD,50,26);
      post(x,z,.7,0,.95);
      for(const a of[.4,2.4,4.6])stool(k,x+S(a)*1.05,0,z+C(a)*1.05,TEAL);
      cup(k,x+.2,.94,z);
      plate(k,x-.25,.94,z+.15);
      cup(k,x-.1,.94,z-.35)
    }}},
  rope:{c:OCHRE,mk(){
    for(const s of[-1,1])for(let i=0;i<5;i++){coil(k,s*2.7,0,-2.4-i*1.8,.7,3+(i*7+s)%4);post(s*2.7,-2.4-i*1.8,.75,0,.8)}
    for(let i=0;i<4;i++)k.pipe([[-3.6,3.6,-3-i*2],[-1.5,3-.2*i,-3.2-i*2],[1.2,3.1,-3-i*2],[3.6,3.7,-3.3-i*2]],.07,'#b99a64');
    coil(k,0,0,-10,1.1,6);
    post(0,-10,1.15,0,1.1)
  }},
  sails:{c:PLASTER,mk(){
    for(let i=0;i<3;i++){k.st([-3.1,3.8,-3.4-i*2.8],[3.1,3.8,-3.4-i*2.8],.09,WOOD,6);banner(k,i%2?1.75:-1.75,3.7,-3.5-i*2.8,0,2,2.1,[WINE,SKY,OCHRE][i])}
    table(k,0,0,-6.2,2,3.2,.9,WOOD);
    for(let i=0;i<4;i++)box(k,1.3,.14,1.1,0,1+i*.14,-6.6,[PLASTER,ROSE,TEAL,PLASTER][i],.05);
    for(let i=0;i<5;i++)k.st([-3.3,.25+i%2*.4,-8-i*.6],[-1.2,.25+i%2*.4,-8.2-i*.6],.2,i%2?PLASTER:ROSE,10)}},
  lamps:{c:NAVY,mk(){
    for(let i=0;i<9;i++)lantern(k,[-2.2,0,2.2][i%3],4.6-(i%3!=1)*.9,-2.6-Math.floor(i/3)*3,.5+hash(i,3)*.9,i%2?EMBER:'#ffd98a',i==4?13:0,DIM);
    counter(-10.4,4.4,NAVY);
    for(let i=0;i<6;i++)shard(k,-1.8+i*.7,1.35,-10.4,.12,.5,0,0,i%2?AQUA:EMBER)
  }},
  statues:{c:STONE,mk(){
    [[-2.4,-3,.5,1],[2.4,-4.6,-.6,2],[-2.4,-6.4,.7,2]].forEach(([x,z,ry,id])=>{stand(k,x,0,z,.9,1.5);bust(x,1.5+.98*1.05,z,ry+.3,.62,id)});
    // the one nobody came to collect, turned to the wall
    stand(k,0,0,-10.4,1,1.5);bust(0,2.52,-10.4,PI,.66,0);
    blk(k,1.5,1.9,1.4,2.5,.95,-8.2,PALE,0,.3,0,.05,47);block(2.5,-8.2,1.5,1.4,0,1.9,.3);rubble(k,1.7,-6.8,7,.8,.28);k.st([1.6,.05,-7.3],[2.2,.05,-6.9],.05,WOOD,6)}},
  money:{c:GOLD,mk(){
    counter(-5,4.6,WINE);
    k.st([0,1.1,-5],[0,2.2,-5],.04,GOLD,6);
    k.st([-.8,2.1,-5],[.8,2.25,-5],.03,GOLD,6);
    for(const s of[-1,1]){k.st([s*.8,2.18+s*.07,-5],[s*.8,1.55+s*.07,-5],.012,GOLD,4);plate(k,s*.8,1.5+s*.07,-5)}
    chest(k,-2.2,0,-9.8,.5);chest(k,2.2,0,-10,-.5);for(let i=0;i<16;i++)put(k,new T.CylinderGeometry(.1,.1,.05+hash(i,2)*.3,10),GOLD,43,-1.9+hash(i,4)*3.8,1.18,-5+(hash(i,5)-.5)*.6)}},
  maps:{c:TEAL,mk(){
    scrolls(k,-1.85,0,-11,0,3);
    scrolls(k,1.6,0,-11,0,8);
    table(k,0,0,-5,2.4,3.4,.95,WOOD);
    box(k,2,.04,2.8,0,.98,-5,'#dcc896',.01);
    for(let i=0;i<9;i++)k.sp(.1+hash(i,3)*.22,-.75+hash(i,1)*1.5,1,-6.1+hash(i,2)*2.2,i?'#7f9a5a':GOLD,0,1,.12,.8,8);
    k.st([.7,1.02,-4.2],[1.05,1.35,-4],.02,GOLD,4);planet(k,2.7,0,-2.4,.5,SKY,1);k.at(-3.58,1.35,-5.4,PI/2,()=>mural(k,1,3));disc(k,3.6,1.35,-6,-PI/2,1,'#d8c090',47)}},
  dye:{c:'#7a4a86',mk(){
    [['#2f5fa8',-2.3,-3],['#b3364a',2.2,-4.4],['#d9a02f',-2.3,-6.4],['#7a4a86',2.2,-8],['#2f8f6a',-2.2,-9.8]].forEach(([c,x,z],i)=>{
      turn(k,[[1.1,0],[1.2,.8],[1.25,.86],[1.05,.86],[1,.6],[0,.6]],x,0,z,STONE,47,20);
      const g=new T.CircleGeometry(1,20);
      g.rotateX(-PI/2);
      put(k,g,c,47,x,.72,z,0,0,0,.12);
      post(x,z,1.15,0,.86);
      k.st([-3.4,3.9,z-.8],[3.4,3.9,z-.8],.05,WOOD,5);
      box(k,1.1,1.9,.07,x*.8,2.95,z-.8,c,.02)
    })
  }},
  spice:{c:'#c25a2a',mk(){
    for(const s of[-1,1])for(let i=0;i<6;i++){
      const z=-2.4-i*1.55,x=s*2.6;
      turn(k,[[.45,0],[.58,.55],[.62,.6],[0,.55]],x,0,z,'#a8864f',50,14);
      put(k,new T.ConeGeometry(.52,.62,small?10:18),['#c23f1e','#d99a1f','#8a5a2a','#e0c25a','#6f7f3a','#a83a52'][(i+(s+1)*2)%6],47,x,.9,z);
      post(x,z,.6,0,1.1)
    }
    counter(-10.3,3,'#c25a2a');
    vase(0,1.1,-10.3,1);
    vase(.6,1.1,-10.2,4);
    vase(-.7,1.1,-10.3,2)
  }},
  lost:{c:ROSE,mk(){
    for(const[s,ry]of X)shelfs(s*3.62,-6.4,ry,7,3,(x,y,z,i)=>{
      const t=i%6;
      t==0?box(k,.26,.1,.34,x,y+.05,z,'#7a4a2a',.03):t==1?k.sp(.15,x,y+.15,z,GOLD,0,1,1,1,10):t==2?vase(x,y,z,i):t==3?box(k,.3,.22,.2,x,y+.11,z,TEAL,.03):t==4?cup(k,x,y,z):plate(k,x,y,z)
    });
    // one very large sandal
    k.at(0,0,-9.6,.4,()=>{box(k,1.2,.25,2.9,0,.14,0,'#7a4a2a',.1);for(let i=0;i<4;i++)k.add(new T.TorusGeometry(.58,.09,6,14,PI),'#a8683a',0,k.m(0,.2,-1+i*.62),47)});
    block(0,-9.6,1.3,2.9,0,.8,.4);
    counter(-2.8,2.8,ROSE)}},
  bath:{c:AQUA,mk(){
    k.at(0,0,-6.4,0,()=>{
      for(const s of[-1,1]){box(k,.6,.7,6.2,s*2.3,.35,0,PALE,.08);box(k,4.02,.7,.6,0,.35,s*2.8,PALE,.08);block(s*2.3,0,.6,6.2,0,.7);block(0,s*2.9,5.2,.6,0,.7)}
      const g=new T.PlaneGeometry(4.2,5.4);
      g.rotateX(-PI/2);
      put(k,g,'#2a8f98',44,0,.42,0);
      k.sp(.24,.8,.6,1.4,'#e8b04a',0,1.2,.8,1,12);
      k.sp(.14,1.06,.82,1.4,'#e8b04a',0,1,1,1,10);
      put(k,new T.ConeGeometry(.06,.14,6),'#d9642a',47,1.24,.82,1.4,0,0,-PI/2)
    });
    k.at(0,3,-11.5,0,()=>mural(k,1.5,2));
    for(const[s,ry]of X)sconce(k,s*3.5,2.3,-3,ry)
  }},
  grain:{c:OCHRE,mk(){
    for(const s of[-1,1])for(let j=0;j<3;j++)for(let i=0;i<8-j;i++)sack(k,s*(2.9-(i%2)*.75),j*.62,-2.6-i*1.05-j*.4,1.25,i+j*8);
    for(const s of[-1,1])block(s*2.6,-6.2,1.9,8.6,0,1.8);
    turn(k,[[1,0],[1.05,1.6],[1.1,1.7],[.9,1.7],[0,1.5]],0,0,-10.2,WOOD,50,18);
    post(0,-10.2,1.05,0,1.7)
  }},
  pearls:{c:'#e7c7cf',mk(){
    counter(-4.6,4.4,NAVY);
    for(let i=0;i<9;i++){const x=-1.9+i*.48;turn(k,[[.05,0],[.16,.05],[.2,.12],[.05,.08]],x,1.1,-4.6,i%2?ROSE:PALE,47,10);k.sp(.08,x,1.24,-4.6,'#fff3ea',.35,1,1,1,8)}
    for(const[s,ry]of X)for(let i=0;i<3;i++)M.turnAt(k,s*3.58,1,-6.4-i*1.8,0,1.6,i%2?ROSE:PALE);
    k.sp(.75,0,1.9,-9.6,'#fff3ea',.3,1,1,1,small?14:26);
    stand(k,0,0,-9.6,1.2,1.2);
    lamp(0,2.2,-9.6,3,6,'#ffe6dc',.8)
  }},
  toys:{c:SKY,mk(){
    const ship=(x,y,z,s,c,ry)=>k.at(x,y,z,ry,()=>{k.sp(.5*s,0,.12*s,0,c,0,1,.34,.36,12);k.st([0,.1*s,0],[0,.95*s,0],.025*s,WOOD,5);box(k,.5*s,.45*s,.03,0,.62*s,.03,PLASTER,.01)});
    for(const[s,ry]of X)shelfs(s*3.62,-6.2,ry,6.4,3,(x,y,z,i)=>i%2?k.sp(.14,x,y+.14,z,[ROSE,SKY,OCHRE,TEAL][i%4],0,1,1,1,10):ship(x,y,z,.42,[WINE,SKY,WOOD][i%3],0));
    counter(-10.2,3.4,SKY);ship(0,1.12,-10.2,1.7,WOOD,.2);const[g]=dolphinG();k.add(g.scale(.55,.55,.55),SKY,0,k.m(0,1.3,-5.6,0,.6),43);stand(k,0,0,-5.6,.8,1)}},
  anchors:{c:DARK,mk(){
    for(const s of[-1,1])for(let i=0;i<4;i++)k.at(s*2.55,0,-2.8-i*2.2,s*-.4,()=>{
      k.st([0,.2,0],[0,2.2,-.5],.13,'#6d6a5c',8);
      k.add(new T.TorusGeometry(.85,.12,7,18,PI),'#6d6a5c',0,k.m(0,1,-.2,.2,0,PI),47);
      for(const e of[-1,1])put(k,new T.ConeGeometry(.24,.5,4),'#6d6a5c',47,e*.85,1.14,-.17,.2,PI/4);
      k.add(new T.TorusGeometry(.2,.05,6,14),'#6d6a5c',0,k.m(0,2.4,-.55),47)
    });
    for(const s of[-1,1])block(s*2.6,-6,.9,8.4,0,2);
    for(let i=0;i<7;i++)k.st([-1.5+i*.5,.05,-11.1],[-1.4+i*.48,4.2-Math.abs(i-3)*.3,-11.4],.06,WOOD,6)
  }},
  inn:{c:WINE,mk(){for(const s of[-1,1])for(let i=0;i<3;i++)bed(k,s*2.7,0,-2.8-i*3.2,s>0?-PI/2:PI/2,1.3,2,[TEAL,WINE,NAVY][i],false);carpet(k,0,0,-6,1.7,8,ROSE);cupboard(k,0,0,-11.5,0,1.7,2.2)}}
};
const ORDER={'-1':['tavern','maps','lamps','wine','money',0,'fish','rope','inn','bread','anchors'],'1':['statues','pearls','lost','bath','toys',0,'spice','pots','sails','dye','grain']};
let busts={};
// a head of stone. id: 0 a king with a beard, 1 a woman, 2 a young man. y is the middle of the head
function*heads(){
  for(const id of[0,1,2]){const L=[];for(const j of[0,1])L.push(yield*K.skinOf((x,y,z)=>K.bustParts(x,y,z,id)[j],[-1.05,-1.75,-.95],[1.05,1.02,1],small?.09:.06));busts[id]=L}
}
function bust(x,y,z,ry,s,id){for(const[j,g]of busts[id].entries())put(k,g.clone().scale(s,s,s),j?'#b5a68a':PALE,47,x,y,z,0,ry)}

// one shop: its front on the quay, and everything in it
function shop(q,see){
  const id=ORDER[q.s][q.i],t=TRADES[id],n=q.i*2+(q.s>0);
  if(!see)return on(q.F,()=>{
    wall(k,[-4.75,0],[4.75,0],0,Y2-Y1,[[4.75,3,4.2],[2.03,1.05,2.1,1.3],[7.47,1.05,2.1,1.3]],{out:1,c:n%3?PLASTER:SAND});
    box(k,9.6,.45,1.2,0,Y2-Y1-.1+n%2*.03,.15,PALE,.08);band(k,[-4.75,0],[4.75,0],Y2-Y1-.75,.6,.46);
    box(k,3.6,.3,1.2,0,.02,.5,PALE,.06);
    if(n%2)awning(k,0,5.3,5,2.6,t.c,n);
    
  });
  on(q.F,()=>{
    cave(n%2?PLASTER:SAND);
    inside(k,()=>{t.mk();if(id!='lamps'&&id!='bath')lantern(k,0,ROOM.h-.1,-5.8,.9,EMBER,12,DIM)})
  })
}
// stairs cut into the terrace, from its lower street to its upper one
function stairway(q,h){
  on(q.F,()=>{
    const w=2.5,W=(q.F.y==Y1?4.75:5.9);
    flight(k,0,-.1,-9,w*2-.4,0,h);
    for(const s of[-1,1]){
      blk(k,W-w,h,1,s*(W+w)/2,h/2,-.1,SAND);blk(k,.7,h,9.4,s*(w+.3),h/2-.01,-4.6,SAND);block(s*(w+.35),-4.6,.8,9.4,0,h);
      box(k,.5,1.1,9.2,s*(w+.25),h+.5,-4.6,PLASTER,.08);block(s*(w+.25),-4.6,.5,9.2,h,h+1.05);
      pot(k,s*(w+1),0,1.2,1,s>0?'fern':'anem',s>0?'#7fa84a':'#ff8a5c',q.i)
    }
  })
}
// a home in the upper row, or a plain stretch of wall with something growing on it
function home(q,see){
  const n=q.i+(q.s>0?20:0),c=[PLASTER,'#e7d0b5',PLASTER,'#dfe6e2'][n&3],door=[SKY,CLAY,TEAL,WINE,OCHRE][n%5];
  if(!see)return on(q.F,()=>{
    const L=11.9,ops=q.home?[[L/2,1.9,3.3],[3.6,1.3,1.9,1.5],[L-3.6,1.3,1.9,1.5]]:[];
    wall(k,[-L/2,0],[L/2,0],0,Y3-Y2,ops,{out:1,c});
    box(k,L+.1,.4,1.1,0,Y3-Y2-.05,.12,PALE,.08);
    if(q.home){
      // a painted door standing open, and shutters
      k.at(-.98,0,.45,-1.95,()=>{box(k,1.7,3,.14,.85,1.55,0,door,.03);for(const y of[.7,2.3])box(k,1.5,.14,.2,.85,y,0,DARK,.02)});
      for(const x of[-L/2+3.6,L/2-3.6]){
        for(const s of[-1,1])box(k,.62,1.85,.1,x+s*1.05,2.4,.52,door,.02);
        box(k,1.9,.4,.5,x,1.2,.65,CLAY,.04);
        for(let i=0;i<3;i++)grow(['anem','frill','fern'][i],x-.6+i*.6,1.4,.65,.55,['#ff7fa6','#ffc04d','#7fa84a'][i])
      }
      pot(k,1.9,0,.95,.8,'fern','#93ad52',n)
    }else if(n%3){k.at(0,2.9,.42,0,()=>mural(k,1.5,n%4))}
    else for(let i=0;i<7;i++)grow('vine',-4+i*1.35,5.6,.5,1+hash(i,n)*1.5,i%2?'#7fa84a':'#5f8f4a',1,0);
  });
  on(q.F,()=>{
    cave(c);
    inside(k,()=>{
      const f=q.s,o=n%3;
      bed(k,f*2.2,0,-9.7,0,2,2.6,[TEAL,WINE,NAVY][o],false);carpet(k,-f*.6,0,-5.4,2.6,3.6,[ROSE,OCHRE,TEAL][o]);
      table(k,-f*1.9,0,-5.2,1.5,2,.9,WOOD);for(const z of[-3.8,-6.6])stool(k,-f*1.9,0,z,door);plate(k,-f*1.8,.9,-5);cup(k,-f*2.1,.9,-5.6);fishy(k,-f*1.8,.95,-5,.6,'#9fb4c0',.5);
      // the hearth
      box(k,1.6,1,1.3,f*2.9,.5,-3.2,ROSE,.06);box(k,1.3,1.9,1.1,f*3,3.3,-3.2,c,.08);turn(k,[[.3,0],[.42,.2],[.4,.45],[.5,.5],[0,.4]],f*2.8,1,-3.2,DARK,47);block(f*2.9,-3.2,1.6,1.3,0,1.4);
      cupboard(k,-f*2.1,0,-11.5,0,2.2,2.4);for(let i=0;i<3;i++)vase(-f*2.1+(i-1)*.6,2.45,-11.1,i+n);
      if(o==1)k.at(f*3.56,1.45,-6.6,-f*PI/2,()=>mural(k,.85,n%4));else if(o==2)banner(k,f*3.5,2.5,-6.4,-f*PI/2,1.4,1.4,door);else disc(k,f*3.6,1.5,-6.4,-f*PI/2,.8,'#7fb3ad',47);
      for(let i=0;i<4;i++)amphora(k,-f*3.15,0,-8.2-i*.62-(i==3?1.1:0),.8,i+n,i==3,0);
      lantern(k,0,ROOM.h-.1,-6,1,EMBER,11,DIM)
    })
  })
}

/* ---------- houses standing by themselves on the high street, and the harbor master's ---------- */
const HOUSE_COLORS=[PLASTER,'#f0a468','#fff3df','#e58a63','#f4cf86'];
// tall: a second floor, with a gap in the ceiling to swim up through
function house(q,see){
  const{x,z,i:id,tall}=q,W=tall?8.2:9.4,D=tall?7.6:8.4,H=4.7,UP=H+.5,F=frame(x,z,Y3,q.a+PI),c=HOUSE_COLORS[id*2%5],door=[SKY,TEAL,WINE,CLAY][id%4],top=(tall?2:1)*UP+.2,w=W/2,d=D/2;
  const hole=[w-3,-d+.6,w-.7,-d+2.9];
  if(!see)return on(F,()=>{
    blk(k,W+1.4,1,D+1.4,0,-.3,0,WET);block(0,0,W+1.4,D+1.4,-1,.2);
    for(let f=0;f<(tall?2:1);f++){
      const y=.2+f*UP,o={out:1,c:f&&id%2?PLASTER:c,t:.7};
      wall(k,[-w,d],[w,d],y,H,f?[[w-1.7,1.5,2,1.2],[w+1.7,1.5,2,1.2]]:[[w,2.1,3.5],[1.6,1.2,1.9,1.4],[W-1.6,1.2,1.9,1.4]],o);
      wall(k,[w,d],[w,-d],y,H,[[d,1.3,2,1.4]],o);wall(k,[w,-d],[-w,-d],y,H,[[W*.3,1.3,2,1.4]],o);wall(k,[-w,-d],[-w,d],y,H,[[d,1.3,2,1.4]],o);
      const last=y+UP>top-.1;
      floor(k,-w-.4,-d-.4,w+.4,d+.4,y+UP,last?[]:[hole],{t:.5,open:last,c:last?c:PALE,kd:47});
      for(const s of[-1,1])box(k,.55,1.85,.1,(f?1.7:w-1.6)*1+s,y+2.35,d+.47,door,.02),box(k,.55,1.85,.1,-(f?1.7:w-1.6)+s,y+2.35,d+.47,door,.02)
    }
    for(const a of[-1,1])for(const b of[-1,1]){blk(k,.8,top+.4,.8,a*(w+.1),top/2+.1,b*(d+.1),PALE,0,0,0,.06,47);block(a*w,b*d,.9,.9,0,top+.4)}
    if(id%3!=1){roof(k,W+1.4,D+.8,top+.3,tall?2.9:2.5,{wall:c});blk(k,W+.4,.42,D+.52,0,top+.15,0,c,0,0,0,.04,47)}
    else{for(const s of[-1,1]){blk(k,W+.96,.8,.35,0,top+.38,s*(d+.25),c,0,0,0,.08,47);blk(k,.35,.76,D+.8,s*(w+.25),top+.38,0,c,0,0,0,.08,47)}dome(k,0,top+.4,0,tall?3:3.1,SKY)}
    if(tall){box(k,5.2,.24,1.3,0,UP+.1,d+.85,PALE,.06);block(0,d+.85,5.2,1.3,UP-.1,UP+.22);rail(k,[-2.6,d+1.4],[2.6,d+1.4],UP+.2);for(const s of[-1,1])box(k,.3,.5,.9,s*2.1,UP-.25,d+.7,WOOD,.05,50)}
    else within(k,frame(0,d+.35,0,0),()=>awning(k,0,4.2,4.6,2.2,door,id));
    k.at(-1.1,.2,d+.4,-2,()=>box(k,1.9,3.2,.14,.95,1.65,0,door,.03));
    for(const s of[-1,1]){pot(k,s*2,.2,d+1,.8,s>0?'fern':'anem',s>0?'#7fa84a':'#ff8a5c',id);for(let i=0;i<3;i++)grow('vine',s*(1.6+i*1.1),top-.1,d+.42,.6+hash(i,id)*(tall?1.4:.8),'#7fa84a',1,0)}
  });
  on(F,()=>inside(k,()=>{
    let y=.2;const o=id%4;
    // a swept floor: what grows on the stone outside stops at the door
    const g=new T.PlaneGeometry(W-.7,D-.7);g.rotateX(-PI/2);const p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<4;i++)u.setXY(i,p.getX(i)+90,p.getZ(i));put(k,g,PALE,44,0,y+.012,0);
    carpet(k,0,y,-.4,4,3,[ROSE,NAVY,OCHRE,TEAL][o]);
    const sleep=()=>bed(k,-w+1.6,y,-d+2.2,0,1.9,2.6,[NAVY,WINE,TEAL,ROSE][o],o==1);
    if(tall){table(k,-1.9,y,-.8,1.8,2.4,.9,WOOD);for(const z of[-2.4,.9])stool(k,-1.9,y,z,WINE);for(let i=0;i<3;i++)plate(k,-1.9,y+.9,-1.5+i*.7);amphorae(k,w-1,y,1.2,1,3,id)}
    else{
      sleep();
      if(o==0){table(k,2.3,y,-.6,1.8,2.4,.9,WOOD);for(const z of[-2.3,1.1])stool(k,2.3,y,z,WINE);for(let i=0;i<3;i++)plate(k,2.3,y+.9,-1.3+i*.7)}
      if(o==1){shelf(k,-.6,y,-3.8,0,2.3,3);k.at(0,0,0,0,()=>M.chair(k,1.8,y,-.4,.5,.9,TEAL))}
      if(o==2){for(const s of[0,1,2])pot(k,1.4+s*1.2,y,-3.1,.8,['fern','frill','anem'][s],['#7fa84a','#b98cff','#ff7fa6'][s],s);planet(k,2.4,y,.6,.55,SKY,1)}
      if(o==3){box(k,2.8,.95,.9,2.4,y+.48,-3.2,ROSE,.05);block(2.4,-3.2,2.8,.9,y,y+1);for(let i=0;i<4;i++)vase(1.4+i*.62,y+.95,-3.2,i);amphorae(k,3.4,y,.3,2,3,id)}
    }
    cupboard(k,-w+1.5,y,d-1.1,PI,1.6,2.1);lantern(k,0,.2+H,0,.9,EMBER,11,DIM);
    if(tall){
      y+=UP;
      carpet(k,-.4,y,.4,3.4,2.6,[OCHRE,TEAL,ROSE,NAVY][o]);
      sleep();
      cupboard(k,-w+1.5,y,d-1.1,PI,1.6,2.1);
      if(o%2)planet(k,1.7,y,1.2,.5,TEAL,id);else k.at(0,0,0,0,()=>M.chair(k,1.8,y,.8,-.6,.9,WINE));
      lantern(k,0,y+H,0,.9,EMBER,11,DIM)
    }
  }))
}

/* ---------- the terraces ---------- */
const arc=(r0,r1,y,a0,a1,o={})=>{const n=Math.max(2,Math.ceil((a1-a0)*(small?9:18)));put(k,ringTop(r0,r1,y,n,a0,a1),o.c||PALE,44)};
const face=(r,y0,y1,a0,a1,out,c=STONE,kd=40)=>put(k,sweep(out?[[r,y0],[r,y1]]:[[r,y1],[r,y0]],a0,a1,Math.max(2,Math.ceil((a1-a0)*(small?12:24)))),c,kd);
function quay(){
  // the quay itself, all round but for the way out and the ship sheds
  for(const[a0,a1]of[[PLAN.mouth,PLAN.sheds[0]],[PLAN.sheds[1],TAU-PLAN.mouth]]){
    const r1=a0<1?62:R2+1;
    arc(R0,r1,Y1,a0,a1);face(R0,-2.5,Y1,a0,a1,0,SAND);
    // a heavy rim along the edge, with a gap where the steps go down
    const gaps=WATERSTEPS.map(m=>[m-10.4/R0,m-6/R0]).filter(g=>g[0]>a0&&g[1]<a1).sort((p,q)=>p[0]-q[0]);let from=a0;
    for(const[g0,g1]of[...gaps,[a1,a1]]){put(k,sweep([[R0+1.2,Y1],[R0+1.2,Y1+.26],[R0-.3,Y1+.26],[R0-.3,Y1-.4],[R0+.01,Y1-.5]],from,g0,Math.ceil((g0-from)*(small?12:24)),{ends:1}),PALE,40);from=g1}
    put(k,sweep([[R0-.12,2.7],[R0-.12,2.2]],a0,a1,Math.ceil((a1-a0)*16)),DARK,40);
    if(a0<1)face(r1,-5,Y1,a0,a1,1);
    for(const[a,f]of[[a0,-1],[a1,1]]){const[x,z]=at(a,(R0+r1)/2);k.at(x,(Y1-4)/2,z,a,()=>blk(k,1.4,Y1+4.02,r1-R0+.6,0,0,0,SAND));block(x,z,1.4,r1-R0+.6,-6,Y1+.02,a)}
  }
  face(R2+1,-5,Y1,TAU-LAST2,TAU-PLAN.mouth,1);
  const M0=PLAN.mouth,[H0,H1]=PLAN.sheds;
  note((x,y,z)=>{
    if(y>Y1+.02||y<-6)return false;
    const r=Math.hypot(x,z);
    if(r<R0||r>R2+1)return false;
    const a=Math.atan2(x,z),b=Math.abs(a);
    return b>M0&&!(a>0&&(a>H0&&a<H1||a<=H0&&r>62))
  },-R2-1,R2+1,-R2-1,R2+1);
  // posts to tie a ship to, rings in the wall, and lamps on bronze stands
  for(let i=0;i<40;i++){
    const a=wrap(PLAN.sheds[1]+.05+i*(TAU-PLAN.mouth-PLAN.sheds[1]-.1)/39);
    const[x,z]=at(a,R0+1.9),[X,Z]=at(a,R0-.2),u=along(a),way=u!=null&&u>5.2&&u<11.2;
    if(way&&i%2);else if(i%2){turn(k,[[.42,0],[.3,.15],[.26,.7],[.44,.95],[.4,1.15],[0,1.25]],x,Y1,z,'#8a7a5c',52,12);post(x,z,.4,Y1,Y1+1.2);if(i%4==1)coil(k,x,Y1,z,.62,2)}
    else if(i%6==0)brazier(k,...((p)=>[p[0],Y1,p[1]])(at(a,R0+3)),.75,14,EMBER,1.7);
    if(u==null||u<-6||u>11)k.add(new T.TorusGeometry(.42,.07,6,small?10:18),'#7f8a6a',0,k.m(X,Y1-2,Z,.25,a+PI),52)
  }
}
// steps from the quay down to the water, along its wall and round with it: a landing level with the quay at the top, one of stone at the bottom
const WATERSTEPS=[-1.6,2.2,-2.7].map(a=>(a+TAU)%TAU),FOOT=.62; // where they are, and how high the lower landing lies
const along=(a,r=R0)=>{let u=null;for(const m of WATERSTEPS){const v=wrap(m-a)*R0;if(Math.abs(v)<14&&r<R0+4&&r>R0-7)u=v}return u}; // how far along a stair: -6 is its foot, 6 its top
function waterSteps(a){
  const n=20,h=(Y1-FOOT)/n,I=R0-2.5,A=u=>a-u/R0,ends={ends:1};
  // hewn blocks, each turned a little further with the wall
  for(let i=0;i<n;i++){const[x,z]=at(A(-5.7+i*.6),R0-1.2),t=FOOT+(i+1)*h;blk(k,.63,t+1.2,2.6,x,(t-1.2)/2,z,PALE,0,A(-5.7+i*.6)+PI,0,.04)}
  // the landings: a paved top, a rim of pale stone at the water, and a wall under it
  const landing=(u0,u1,r,y,rim)=>{
    const a0=A(u1),a1=A(u0),g=small?4:8;
    put(k,sweep([[R0+.02,-1.2],[R0+.02,y-.3],[r,y-.3],[r,-1.2]],a0,a1,g,ends),SAND,40);
    put(k,sweep([[R0+.02,y-.34],[R0+.02,y],[r-.14,y],[r-.14,y-.34],[R0,y-.34]],a0-.003,a1+.003,g,ends),PALE,40);
    if(rim)put(k,sweep([[r+.3,y-.02],[r+.3,y+.26],[r-.14,y+.26],[r-.14,y-.1]],a0-.003,a1+.003,g,ends),PALE,40)
  };
  landing(6,10.4,I,Y1,1);landing(-11,-6,R0-4.6,FOOT,0);landing(-11.6,-5.4,R0-5.3,FOOT/2,0);
  // a post to hold on to at the corners, and one to tie a boat to
  for(const[u,r,y,s]of[[6.35,I+.2,Y1,1],[10.05,I+.2,Y1,1],[-10.4,R0-4,FOOT,.8]]){
    const[x,z]=at(A(u),r);
    turn(k,[[.3,0],[.24,.12],[.2,.75],[.32,.95],[.28,1.1],[0,1.2]].map(p=>[p[0]*s,p[1]*s]),x,y,z,'#8a7a5c',52,10);
    post(x,z,.3,y,y+1.2*s)
  }
  const[X,Z]=at(a,R0-2);
  note((x,y,z)=>{
    const r=Math.hypot(x,z);if(r>R0+.1||y<-2)return false;
    const u=wrap(a-Math.atan2(x,z))*R0;
    if(u<-11.6||u>10.4)return false;
    if(u<-6)return r>R0-4.6&&u>-11?y<FOOT:r>R0-5.3&&y<FOOT/2;
    return r>I&&y<(u>6?Y1:FOOT+(u+6)/.6*h+.1)
  },X-15,X+15,Z-15,Z+15)
}
function terrace(L,r,rOut,y0,y1,last,c){
  // the paving, left open where the stairs come up, and the stone under it
  const cuts=L.filter(q=>q.stair).map(q=>(q.a+TAU)%TAU).sort((a,b)=>a-b),h=PLAN.slot/2,upper=y1==Y3,mid=upper?.16:0;
  const runs=[];let from=last;for(const a of cuts){runs.push([from,a-h]);from=a+h}runs.push([from,TAU-last]);
  const lay=(r0,r1,a,b)=>{if(mid&&a<PI&&b>PI){arc(r0,r1,y1,a,PI-mid);arc(r0,r1,y1,PI+mid,b)}else arc(r0,r1,y1,a,b)};
  for(const[a,b]of runs)lay(r,rOut,a,b);
  for(const q of L)if(q.stair){
    lay(r+9.4,rOut,(q.a+TAU)%TAU-h,(q.a+TAU)%TAU+h);
    on(q.F,()=>{const H=y1-y0,W=upper?6:4.8;for(const s of[-1,1]){const g=new T.PlaneGeometry(W-2.5,9.6);g.rotateX(-PI/2);put(k,g,PALE,47,s*(W+2.5)/2,H+.01,-4.7)}})
  }
  // the two ends, by the ship sheds and the harbor master's
  for(const s of[-1,1]){const[x,z]=at(s*last,(r+rOut)/2);k.at(x,(y0+y1)/2-1.5,z,s*last,()=>blk(k,1.2,y1-y0+3.02,rOut-r+.8,0,0,0,c));block(x,z,1.2,rOut-r+.8,y0-3,y1+.02,s*last)}
  if(upper)face(rOut,y1-7,y1,last,TAU-last,1,SAND);
  note((x,y,z)=>{
    if(y<y0-1||y>y1+.02)return false;
    const d=Math.hypot(x,z);if(d<r+.3||d>rOut+.5||Math.abs(Math.atan2(x,z))<last)return false;
    if(upper&&z<0&&Math.abs(x)<PLAN.hall+.3)return false;
    return!hollow(L,x,y,z)
  },-rOut,rOut,-rOut,rOut);
  // a wall to lean on along the edge
  for(const q of L){if(q.stair)continue;on(q.F,()=>{const W=upper?11.8:9.5;rail(k,[-W/2,-.1],[W/2,-.1],y1-y0+.12)})}
}
// the big trees of the upper streets are corals in stone beds
function gardens(){
  for(const s of[-1,1])for(let i=0;i<9;i++){
    const a=wrap(PI-s*(.36+i*PLAN.slot*1.12)),[x,z]=at(a,R2+5.4);
    if(SHOPS.some(q=>q.stair&&Math.abs(wrap(q.a-a))<.11))continue;
    k.at(x,Y2,z,a,()=>{for(const e of[-1,1]){box(k,3,.6,.4,0,.3,e*1.3,PALE,.06);box(k,.4,.57,2.24,e*1.3,.3,0,PALE,.06)}box(k,2.4,.4,2.4,0,.2,0,'#6b5a41',.05)});block(x,z,3,3,Y2,Y2+.6,a);
    grow(['stag','fanc','stag'][i%3],x,Y2+.4,z,1.5+hash(i,s)*.7,['#ff8a5c','#b98cff','#ffc04d','#ff7fa6'][(i+(s>0?1:0))%4]);
    for(let j=0;j<4;j++){const[g,h]=[S(j*1.6)*.9,C(j*1.6)*.9];grow(['fern','anem','frill'][j%3],x+g,Y2+.35,z+h,.8,['#7fa84a','#ff7fa6','#f2e07a'][j%3])}
    if(i%3==1){const[X,Z]=at(a+.07,R2+3);brazier(k,X,Y2,Z,.6,12,EMBER,1.5)}
  }
  // the high street has its own row, and lines of faded flags from house to house
  for(const q of HOUSES){
    const s=q.i%2?1:-1,a=wrap(q.a-s*.068),[x,z]=at(a,86.6);
    if(Math.abs(a)>LAST3+.06&&!HOMES.some(h=>h.stair&&Math.abs(wrap(h.a-a))<.08)){
      k.at(x,Y3,z,a,()=>{for(const e of[-1,1]){box(k,2.6,.55,.36,0,.27,e*1.1,PALE,.06);box(k,.36,.52,1.88,e*1.1,.27,0,PALE,.06)}box(k,2,.36,2,0,.18,0,'#6b5a41',.05)});block(x,z,2.6,2.6,Y3,Y3+.55,a);
      grow(q.i%4<2?'fanc':'stag',x,Y3+.35,z,1.5+hash(q.i,41)*.6,['#ffc04d','#ff7fa6','#ff8a5c','#b98cff'][q.i%4]);
      for(let j=0;j<3;j++)grow(['fern','anem','frill'][j],x+S(j*2.1)*.7,Y3+.3,z+C(j*2.1)*.7,.8,['#7fa84a','#ff7fa6','#f2e07a'][j])
    }
    const n=HOUSES[q.i+2];if(!n)continue;
    const A=at(q.a,89.4),B=at(n.a,89.4),yy=t=>Y3+5.7-S(t*PI)*1.1,m=small?8:16;
    for(let j=0;j<m;j++){
      const t=j/m,u=(j+1)/m,p=[mix(A[0],B[0],t),yy(t),mix(A[1],B[1],t)],e=[mix(A[0],B[0],u),yy(u),mix(A[1],B[1],u)];
      k.st(p,e,.03,'#8a7a5c',4);
      put(k,sweep([[0,-.8],[.26,0],[0,0]],0,TAU,4),[CLAY,'#f2e2bb',SKY,OCHRE][(j+q.i)%4],47,(p[0]+e[0])/2,(p[1]+e[1])/2,(p[2]+e[2])/2)
    }
  }
  // vines over every edge
  // but not over a door
  for(let i=0;i<(small?40:110);i++){
    const u=i%2,a=wrap((u?LAST3:LAST2)+.03+hash(i,5)*(TAU-2*(u?LAST3:LAST2)-.06));
    if(Math.abs(Math.abs(a)-PI)<.26||(u?HOMES:SHOPS).some(h=>Math.abs(wrap(h.a-a))<(h.stair?.045:.032)))continue;
    const[x,z]=at(a,(u?R3:R2)-.55);
    grow('vine',x,(u?Y3:Y2)-.1,z,.7+hash(i,7)*1.1,i%3?'#7fa84a':'#5f8f4a',1,a+PI);
    guest.plants.at(-1).wild=1
  }
}

/* ---------- the hall of departures: where you bought a ticket to Atlantis ---------- */
const HALL=frame(0,-(R2-2),Y2+.25,0);
function hall(see){
  const W=PLAN.hall,D=34,H=12;
  if(!see)return on(HALL,()=>{
    // the stairs up from the quay, with a sloping wall and a bronze bowl on both sides
    flight(k,0,9.3,.2,14,-(Y2+.25-Y1),0);
    for(const s of[-1,1]){blk(k,1.4,7.4,9.6,s*7.7,-2.6,4.6,SAND);block(s*7.7,4.6,1.4,9.6,-8,1.1);brazier(k,s*7.7,1.1,7.6,.9,16,EMBER,3.4);
      blk(k,W-8.2,6.1,2.4,s*(W+8.4)/2,-3.2,-.9,SAND);block(s*(W+8.4)/2,-.9,W-8.2,2.4,-7,0);
      blk(k,7,6.6,2,s*(W+3.4),-3.1,-1.4,SAND,0,s*.17);block(s*(W+3.4),-1.4,7,2,-7,.1,s*.17)}
    floor(k,-W,-D,W,.2,0,[],{t:1.1,c:PALE,at:[0,-19]});
    // six columns, painted red at the foot, and the gable they carry
    for(let i=0;i<6;i++){const x=(i-2.5)*4.7;column(k,x,0,-1.2,.95,H,{ry:0});put(k,sweep([[1.0,1.05],[.985,3.4]],0,TAU,small?12:24,{round:1}),'#a8432f',47,x,0,-1.2)}
    blk(k,W*2+.6,1.7,2.6,0,H+.9,-1.3,PALE,0,0,0,.1);band(k,[-W-.3,0],[W+.3,0],H+.2,1.3,.06);
    block(0,-1.3,W*2+.6,2.6,H,H+1.8);
    const c=PLASTER,back=-D,f=-5;
    wall(k,[-W,f],[W,f],0,H,[[W,4.6,7.6],[W-7.4,2.6,5],[W+7.4,2.6,5]],{out:1,c,t:1});
    wall(k,[W,f],[W,back],0,H,[5,11,17,23].map(a=>[a,1.8,3.6,6.8]),{out:1,c,t:1});
    wall(k,[W,back],[-W,back],0,H,[],{out:1,c,t:1});
    wall(k,[-W,back],[-W,f],0,H,[6,12,18,24].map(a=>[a,1.8,3.6,6.8]),{out:1,c,t:1});
    for(const s of[-1,1])for(const z of[f,back]){blk(k,1.3,H+.06,1.3,s*W,H/2,z,PALE,0,0,0,.08,47);block(s*W,z,1.3,1.3,0,H)}
  });
}
function hallRoof(){
  // the roof is in two halves, with a long gap in the middle where it fell in and the light comes through
  const W=PLAN.hall,H=12;
  for(const[z,d,bare]of[[-6.6,15.4],[-29,11]])on(frame(0,z,0,0,HALL),()=>roof(k,W*2+2.4,d,H+(z>-10?1.7:.1),6.2,{}));
  on(HALL,()=>{
    for(const z of[-16.2,-20,-23.6]){k.st([-W,H,z],[0,H+6,z],.24,WOOD,7);k.st([W,H,z],[0,H+6,z],.24,WOOD,7);k.st([-W,H-.1,z],[W,H-.1,z],.26,WOOD,7);bar([-W,H-.1,z],[W,H-.1,z],.3)}
    // the front half of the roof lies higher: a course of stone fills the space between, and a beam closes its end
    for(const s of[-1,1])blk(k,.9,1.9,9.2,s*W,H+.85,-9.5,PALE,0,0,0,.06,47);
    blk(k,W*2+.6,1.5,.7,0,H+1,-14,PALE,0,0,0,.08,47);bar([-W,H+1,-14],[W,H+1,-14],.7);
    // the sun on the gable
    k.at(0,H+3.9,1.06,0,()=>mural(k,1.7,0));
    put(k,sweep([[.5,-.3],[.55,0],[.2,.5],[.16,1.1],[.42,1.6],[.36,2],[.12,2.5],[0,5]].map(p=>[p[0]*.8,p[1]*.8]),0,TAU,small?6:12,{round:1}),GOLD,43,0,H+8,1);
    for(const s of[-1,1]){const[g]=dolphinG();k.add(g.scale(.9,.9,.9),GOLD,0,k.m(s*(W+.4),H+3.3,.6,0,s>0?PI:0,0),43)}
  })
}
function hallRooms(){
  const W=PLAN.hall,D=34,H=12,back=-D;
  on(HALL,()=>inside(k,()=>{
    for(const s of[-1,1])for(let i=0;i<5;i++)pillar(k,s*7.6,0,-9-i*5,.6,H-.4);
    // the great map on the back wall: the way to Atlantis, in gold
    k.at(0,6.4,back+.62,0,()=>{
      box(k,17,9,.3,0,0,0,'#1d4a72',.05);
      for(const s of[-1,1]){box(k,17.6,.4,.6,0,s*4.6,.1,GOLD,.08,43);box(k,.4,9.4,.6,s*8.7,0,.1,GOLD,.08,43)}
      const isle=(x,y,r,id)=>{
        for(let i=0;i<5;i++){
          const a=i*1.26+id,g=new T.CylinderGeometry(r*(.5+hash(i,id)*.5),r*(.6+hash(i,id)*.5),.16,small?9:16);
          put(k,g,tone('#c9b98a',i+id,.1),47,x+S(a)*r*.6,y+C(a)*r*.42,.17+i*.025,PI/2)
        }
      };
      isle(-7,3,1.1,1);isle(-7.4,-3.2,1.3,2);isle(-1.5,-3.3,.8,3);isle(1,3.4,.7,4);isle(3.4,-2.6,.6,5);isle(-3.6,.4,.45,6);
      // the harbor, with its light
      box(k,.3,1.3,.2,-6.6,-.3,.25,PALE,.03);k.sp(.22,-6.6,.6,.3,'#ffd98a',.8,1,1,1,10);
      let q=[-6,-.4];
      for(let i=1;i<=24;i++){
        const t=i/24,x=mix(-6,4.7,t),y=-.4+S(t*5.4)*1.35+t*.7,l=Math.hypot(x-q[0],y-q[1]);
        if(i%2)put(k,new T.BoxGeometry(l*.9,.13,.12),GOLD,43,(x+q[0])/2,(y+q[1])/2,.22,0,0,Math.atan2(y-q[1],x-q[0]));
        q=[x,y]
      }
      // the city itself: rings, and a crystal that still glows
      for(const r of[.6,1.15,1.7])k.add(new T.TorusGeometry(r,.09,6,small?18:36),GOLD,0,k.m(6,.6,.24),43);shard(k,6,.6,.4,.24,.9);
      for(let i=0;i<6;i++)fishy(k,-4.6+i*1.9,-1.9+hash(i,4)*1,.22,.9,GOLD,0)
    });
    lamp(6,7,back+3,5,13,AQUA,3);
    // two sea murals between the pillars on the left
    for(const z of[-13.5,-19.5])k.at(-W+.56,3.4,z,PI/2,()=>mural(k,1.8,z<-15?2:1));
    // two counters: one sold the tickets, one took the letters
    for(const[x,z,ry,t]of[[W-1.7,-13.5,-PI/2,1],[W-1.7,-20.5,-PI/2,0]]){k.at(x,0,z,ry,()=>{box(k,4,1.15,.9,0,.58,.4,WINE,.06);
    box(k,4.3,.16,1.2,0,1.22,.4,PALE,.05);
    for(const s of[-1,1])box(k,.3,3.4,.3,s*2,1.7,.4,WOOD,.04,50);
    box(k,4.4,.5,.6,0,3.3,.4,WOOD,.04,50);
        if(t){
          for(let i=0;i<5;i++)box(k,.34,.03+i%3*.05,.2,-1.3+i*.5,1.32,.5,'#dcc896',.01)
        }else{
          turn(k,[[.45,0],[.7,.3],[.84,.7],[.83,1],[.7,1.35],[.48,1.6],[.45,1.7],[.55,1.8]],.8,1.3,.4,CLAY,47,22);
          for(let i=0;i<9;i++)k.st([.8+S(i*2.2)*.3,2.7,.4+C(i*2.2)*.3],[.8+S(i*2.2)*.62,3.35+hash(i,2)*.3,.4+C(i*2.2)*.5],.07,'#dcc896',6)
        }
});block(x-.4,z,.95,4,0,1.3)}
    // benches for a long wait
    for(let j=0;j<3;j++)for(const s of[-1,1])for(const e of[0,1]){
      const z=-13-j*3.4+e*1;
      box(k,3.6,.16,.7,s*3.7,.55,z,WOOD,.04,50);
      for(const q of[-1,1])box(k,.3,.5,.6,s*3.7+q*1.4,.26,z,STONE,.05);
      if(e)box(k,3.6,.9,.14,s*3.7,.95,z-.4,WOOD,.04,50);
      block(s*3.7,z,3.6,.8,0,.65)
    }
    crate(k,-5.6,0,-15.9,.8,.4);crate(k,5.8,0,-22,.9,.2);sack(k,2,0,-17.2,.9,3);
    // somebody important on both sides of the map, and a golden ship under the roof
    for(const s of[-1,1]){stand(k,s*10.6,0,back+2.6,1.4,2.2);bust(s*10.6,2.2+1.62,back+2.6,s*-.3,1,s>0?1:0)}
    chandelier(k,0,H+7.8,-10.5,8.8,1.9,EMBER,22,3.4);chandelier(k,0,H+6.2,-28,7.8,1.9,EMBER,20,3);
    for(const s of[-1,1])for(const z of[-10,-30])sconce(k,s*(W-.55),3.4,z,s>0?-PI/2:PI/2,EMBER,12,2.6);
    for(const s of[-1,1])banner(k,s*4.9,H-1.2,-5.7,PI,1.8,5.4,s>0?WINE:TEAL)
  }))
}

/* ---------- the harbor master's tower house, the cranes, and the yard full of jars ---------- */
const MASTER=[-1.02,74]; // where, as an angle and how far out
function master(see){
  const F=spot(MASTER[0],MASTER[1]-6,Y1),W=6,D=6,h=5.4;
  on(F,()=>{
    if(!see){
      blk(k,16,12,18,0,-6.02,-6,SAND);block(0,-6,16,18,-13,0);
      const c=PLASTER;
      for(let i=0;i<3;i++){
        const y=i*h,f=i?[[W,1.7,2.7,1.2]]:[[W,2.4,3.7]];
        wall(k,[-W,0],[W,0],y,h,[...f,[2.4,1.2,2.2,1.4],[W*2-2.4,1.2,2.2,1.4]],{out:1,c});wall(k,[W,0],[W,-D*2],y,h,[[3.4,1.2,2.2,1.4],[8.6,1.2,2.2,1.4]],{out:1,c});
        wall(k,[W,-D*2],[-W,-D*2],y,h,i?[[3.4,1.2,2.2,1.4]]:[],{out:1,c});wall(k,[-W,-D*2],[-W,0],y,h,[[3.4,1.2,2.2,1.4],[8.6,1.2,2.2,1.4]],{out:1,c});
        floor(k,-W,-D*2,W,0,y+.02,i==1?[[-W+.5,-11,-W+3.4,-3.2]]:i?[[W-3.4,-11,W-.5,-3.2]]:[],{t:.55,at:[0,-6]});
        box(k,W*2+1.4,.4,1.5,0,y+h-.1,-.1,PALE,.08);for(const s of[-1,1])box(k,1.3,.34,D*2+1.4,s*W,y+h-.1,-6,PALE,.08);box(k,W*2+1.4,.4,1.3,0,y+h-.1,-12,PALE,.08);
        if(i<2)flight(k,(i?1:-1)*(W-1.95),i?-3.4:-10.8,i?-10.8:-3.4,2.4,y,y+h,[i?-1:1])
      }
      for(const a of[-1,1])for(const b of[0,-D*2]){blk(k,1,h*3,1,a*W,h*1.5,b,PALE,0,0,0,.07,47);block(a*W,b,1,1,0,h*3)}
      on(frame(0,-D,h*3,0,F),()=>roof(k,W*2+2,D*2+1.6,.02,3,{}));
      // a big bell under a little roof, to call the ships in
      k.at(9.4,0,1.5,0,()=>{
        for(const s of[-1,1])k.st([s*1.2,0,0],[s*.9,3.8,0],.14,WOOD,7);
        k.st([-1.3,3.7,0],[1.3,3.7,0],.14,WOOD,7);
        turn(k,[[.85,1.7],[.72,1.85],[.55,2.5],[.42,2.95],[.12,3.2],[.08,3.6]],0,0,0,'#b9793f',52,18);
        k.sp(.16,0,1.7,0,'#8a5a2f',0,1,1,1,8);
        k.st([0,1.7,0],[0,2.9,0],.05,'#8a5a2f',5)
      });
      post(9.4,1.5,.85,Y1-Y1+1.6,3.4)
    }else inside(k,()=>{
      // ground floor: the counter. Then the office, and the room with the best view
      box(k,4.4,1,.9,2.6,.5,-5,WINE,.05);
      box(k,4.6,.14,1.1,2.6,1.06,-5,PALE,.04);
      block(2.6,-5,4.4,.9,0,1.1);
      shelf(k,2.6,0,-11.5,0,5,4);
      amphorae(k,4.4,0,-2,2,2,3);
      chest(k,1,0,-9,.2);
      lantern(k,1.5,h-.6,-6,.7,EMBER,12,DIM*1.4);
      table(k,.2,h,-6,3,2,.95,WOOD);
      k.at(0,0,0,0,()=>M.chair(k,.2,h,-8,0,.9,TEAL));
      for(let i=0;i<4;i++)box(k,.5,.05,.4,-.8+i*.6,h+.98,-6+hash(i,3)*.5,'#dcc896',.01);
      scrolls(k,0,h,-11.2,0,5);
      planet(k,4,h,-1.5,.45,TEAL,2);
      lantern(k,.2,2*h-.6,-4.4,.7,EMBER,12,DIM*1.4);
      bed(k,-3.9,h*2,-9.6,0,2.2,2.8,NAVY,true);telescope(k,0,h*2,-1.5,0);carpet(k,-1.4,h*2,-5.4,3.4,3,ROSE);cupboard(k,-.4,h*2,-11.5,0,1.8,2.2);lantern(k,-.4,3*h-.4,-6,.8,EMBER,12,DIM*1.4)
    })
  })
}
// a wooden crane with a wheel to walk in, and something heavy on the hook
function crane(a,load){
  on(spot(a,R0+4.6,Y1),()=>{
    const c='#8a6a44';
    box(k,3.2,.5,3.2,0,.25,0,DARK,.08);block(0,0,3.2,3.2,0,.5);
    for(const s of[-1,1]){k.st([s*1.2,.4,-1.2],[s*.35,7,0],.17,c,8);
    k.st([s*1.2,.4,1.2],[s*.35,7,0],.17,c,8);
    k.st([s*.35,5.6,0],[s*.25,10.6,7.2],.15,c,8);
    for(let i=0;i<2;i++)k.st([s*1.2,2+i*2,-.9+i*.3],[s*1.1,2+i*2,.9-i*.3],.1,c,6);
      k.add(new T.TorusGeometry(1.5,.12,7,small?18:32),c,0,k.m(s*2,2.2,0,0,PI/2),50);for(let i=0;i<4;i++){const q=i*PI/4;k.st([s*2,2.2+S(q)*1.5,C(q)*1.5],[s*2,2.2-S(q)*1.5,-C(q)*1.5],.06,c,5)}}
    k.st([-2.2,2.2,0],[2.2,2.2,0],.12,c,8);k.st([0,2.2,0],[0,10.5,7.1],.035,'#b99a64',4);k.st([0,10.4,7.1],[0,load,7.1],.04,'#b99a64',4);k.st([0,7,-.2],[0,1,-4],.05,'#b99a64',4);
    bar([0,6.4,1],[0,10.6,7.2],.35);block(0,0,2.8,2.8,0,5);
    k.at(0,load-1.9,7.1,.4,()=>{
      box(k,1.8,1.6,1.8,0,.8,0,'#9a7448',.04,50);
      for(const s of[-1,1]){box(k,1.9,.14,.3,0,.8,s*.95,'#6d4d2d',.02,50);k.st([s*.8,1.6,s*.8],[0,1.95,0],.03,'#b99a64',4);k.st([-s*.8,1.6,s*.8],[0,1.95,0],.03,'#b99a64',4)}
    });
    block(0,7.1,1.9,1.9,load-1.9,load-.3)
  })
}
function yard(){
  // the open side of the quay on the left: rows of jars, crates, sacks, nets, two market stalls
  const L=[[-.68,57],[-.8,60],[-.95,55],[-1.12,61],[-1.24,56]];
  L.forEach(([a,r],i)=>{
    const[x,z]=at(a,r);
    if(Math.abs(a-MASTER[0])<.2&&r>58)return;
    within(k,frame(x,z,Y1,a),()=>{
      if(i%2)amphorae(k,0,0,0,4,3,i*5,1.1);else{crate(k,0,0,0,1.7,.2);crate(k,1.9,0,.5,1.3,.8);crate(k,.2,1.53,0,1.1,.5);sack(k,-1.6,0,.6,1.3,i);sack(k,-1.9,0,-.5,1.2,i+1)}
    })
  });
  const stalls=[-1.5,-1.66,-1.82,1.55,1.71,1.87,-2.2,2.12,-2.36,2.28,-2.52,2.44];
  stalls.forEach((a,i)=>on(spot(a,55.2,Y1),()=>{
    const c=[CLAY,SKY,OCHRE,TEAL,'#c23f3f','#9a5fae'][i%6];
    table(k,0,0,0,3.4,1.3,.95,WOOD);
    for(const s of[-1,1]){k.st([s*1.8,0,-.9],[s*1.8,3.3,-.9],.08,WOOD,6);k.st([s*1.8,0,.9],[s*1.8,2.8,.9],.08,WOOD,6);post(s*1.8,-.9,.15,0,3.2);post(s*1.8,.9,.15,0,2.8)}
    k.at(0,0,-1.25,0,()=>{for(let j=0;j<6;j++)for(const s of[0,1])blk(k,.72,.09,1.75,-1.8+j*.72,3.35-.02*s,s?2.05:.45,j%2?'#ffe9bd':c,s?.42:-.42,0,0,.02,47)});
    for(let j=0;j<10;j++){
      const x=-1.45+j*.32,z=(j%2-.5)*.6;
      i%4==0?fishy(k,x,.93,z,.7,tone('#9fb4c0',j),.5):i%4==1?vase(x,.95,z,j+i):i%4==2?k.sp(.15,x,1.08,z,['#d9642a','#c23f3f','#d9b03a'][j%3],0,1,.95,1,9):box(k,.3,.12+j%3*.08,.34,x,1.02,z,[ROSE,TEAL,OCHRE,NAVY][j%4],.03)
    }
    for(let j=0;j<3;j++)j%2?sack(k,-2.5,0,-.6+j*.6,1,j+i):amphora(k,2.5,0,-.5+j*.5,.9,j+i)
  }))
}

/* ---------- the two moles that guard the way out ---------- */
const MOLES=[[[-29,42],[-31,66],PLAN.giant],[[29,42],[32,64],[PLAN.tower[0]-3,PLAN.tower[1]-11]]];
function mole(P,w=7.4){
  for(let i=1;i<P.length;i++){
    const[a,b]=[P[i-1],P[i]],l=Math.hypot(b[0]-a[0],b[1]-a[1]),ry=Math.atan2(b[0]-a[0],b[1]-a[1]),n=Math.round(l/3.3);
    for(let j=0;j<n;j++){const t=(j+.5)/n,x=mix(a[0],b[0],t),z=mix(a[1],b[1],t);
      blk(k,w,1.2,l/n-.04,x,Y1-.6+.05*i,z,tone(PALE,j+i),0,ry,0,.09);blk(k,w+1,16,l/n-.02,x,Y1-9.1,z,SAND,0,ry,0,.1);
      if(j%2)for(const s of[-1,1])blk(k,1,1.1,1.6,x+C(ry)*s*(w/2-.5),Y1+.5,z-S(ry)*s*(w/2-.5),PALE,0,ry)
    }
    block((a[0]+b[0])/2,(a[1]+b[1])/2,w+.6,l+1,-12,Y1+.02,ry)
  }
  // boulders heaped against the outside
  for(let i=0;i<(small?14:34);i++){
    const q=P[i%2],r=P[i%2+1],t=hash(i,3),s=Math.sign(P[0][0]),d=5+hash(i,4)*3.4;
    blk(k,2.4+hash(i,5)*1.6,2+hash(i,6),2.4+hash(i,7)*1.4,mix(q[0],r[0],t)+s*d,-1.6+hash(i,8)*3.4,mix(q[1],r[1],t),WET,hash(i,9)*2,hash(i,10)*6,hash(i,11)*2,.35,47)
  }
}

/* ---------- what grows ---------- */
const PINKS=['#ff7fa6','#ff8a5c','#ffc04d','#b98cff','#5fd0e6','#ff5f8a','#f2e07a'],GREENS=['#7fa84a','#5f8f4a','#a3b352'];
const bed0=(a,b)=>{const[x,z]=toWorld(a,b);return ground(x,z,0)-PLAN.y};
function sprig(x,y,z,r,q,s=1){
  const c=PINKS[r*70%7|0],t=q*13%1;
  const[kd,m]=t<.2?['stag',.6+r]:t<.36?['fanc',.8+r*1.3]:t<.5?['anem',1.2+r*1.4]:t<.66?['frill',1.1+r*1.4]:t<.76?['tubes',1.1+r]:t<.9?['fern',1.1+r*1.2]:['barrel',.8+r];
  grow(kd,x,y,z,m*s,kd=='fern'?GREENS[r*60%3|0]:c).wild=1
}
function growth(){
  const n=small?.4:1;
  // along the foot of the quay, on the floor of the basin, on the rocks by the moles
  for(let i=0;i<150*n;i++){
    const c=Math.floor(hash(i,21)*34)/34,a=.55+c*(TAU-1.1)+(hash(i,22)-.5)*.1,b=wrap(a);
    if(b>PLAN.sheds[0]&&b<PLAN.sheds[1])continue;
    const[x,z]=at(a,R0-.9-hash(i,23)*3),u=along(a);
    if(u!=null&&u>-12.6&&u<11&&(u<-5||hash(i,23)<.8))continue;
    sprig(x,bed0(x,z)-.05,z,hash(i,24),hash(i,25))
  }
  for(let i=0;i<70*n;i++){const c=Math.floor(hash(i,31)*16),a=c*2.4+hash(i,32)*.35,r=8+c*2.1+hash(i,33)*2,[x,z]=at(a,r);sprig(x,bed0(x,z)-.05,z,hash(i,34),hash(i,35))}
  for(let i=0;i<120*n;i++){
    const s=i%2?1:-1,z=46+hash(i,41)*62,x=s*(38+hash(i,42)*12);
    if(s>0&&Math.hypot(x-PLAN.tower[0],z-PLAN.tower[1])<15)continue;
    sprig(x,bed0(x,z)-.05,z,hash(i,44),hash(i,45),1.2)
  }
  for(let i=0;i<60*n;i++){const s=i%2?1:-1,z=44+hash(i,51)*50,x=s*(24.6-hash(i,52)*3);sprig(x,bed0(x,z)-.05,z,hash(i,54),hash(i,55))}
  // kelp in both corners and behind the town, as a frame
  for(let i=0;i<26*n;i++){
    const s=i%2?1:-1,a=s*(.86+hash(i,61)*.4),[x,z]=at(a,88+hash(i,62)*18);
    for(let j=0;j<4;j++)grow('gkelp',x+S(j*2.4)*1.7*j**.5,bed0(x,z)-.4,z+C(j*2.4)*1.7*j**.5,.65+hash(i,j)*.6,['#8c9e3d','#a3a83f','#6f8f3f'][j%3]),guest.plants.at(-1).wild=1
  }
  // cushions and fans on the edges of the high street
  for(let i=0;i<60*n;i++){const a=wrap(LAST3+.1+hash(i,71)*(TAU-2*LAST3-.2));if(Math.abs(Math.abs(a)-PI)<.18)continue;const[x,z]=at(a,RE-.9);sprig(x,Y3,z,hash(i,73)*.7,hash(i,74),.8)}
}

/* ---------- making it ---------- */
// low and tall ones in turn, all along the high street
const HOUSES=[...Array(14)].map((_,i)=>{const s=i%2?1:-1,j=i>>1,a=wrap(PI-s*(.34+j*.136)),r=j%2?95.5:94;return{a,i,tall:j%2,x:at(a,r)[0],z:at(a,r)[1]}});
function*parts(low){
  small=!!low;M.size(small);
  const step=function*(n,p,r,f,see){open(n,p,r,see);f();yield part};
  open('',[0,0,0],1);
  yield*heads();yield null;
  yield*step('quay',[0,6,0],70,quay);
  yield*step('water steps',[0,4,0],50,()=>WATERSTEPS.forEach(waterSteps));
  yield*step('upper street',[0,12,0],84,()=>terrace(SHOPS,R2,R3+1,Y1,Y2,LAST2,SAND));
  yield*step('high street',[0,18,0],102,()=>terrace(HOMES,R3,RE,Y2,Y3,LAST3,SAND));
  for(const q of SHOPS){
    const p=[q.F.x,Y1+3,q.F.z];
    if(q.stair){yield*step('stairs',p,8,()=>stairway(q,Y2-Y1));continue}
    yield*step('shop front',p,8,()=>shop(q,0));
    yield*step('shop',p,12,()=>shop(q,1),38)
  }
  for(const q of HOMES){
    const p=[q.F.x,Y2+3,q.F.z];
    if(q.stair){yield*step('stairs',p,8,()=>stairway(q,Y3-Y2));continue}
    yield*step('home front',p,8,()=>home(q,0));
    if(q.home)yield*step('home',p,12,()=>home(q,1),34)
  }
  for(const q of HOUSES){const p=[q.x,Y3+3,q.z];yield*step('house',p,9,()=>house(q,0));yield*step('house rooms',p,9,()=>house(q,1),36)}
  yield*step('hall',[0,20,-80],32,()=>hall(0));
  yield*step('hall roof',[0,30,-80],32,hallRoof);
  yield*step('hall rooms',[0,20,-82],26,hallRooms,75);
  {const[x,z]=at(...MASTER);yield*step('harbor master',[x,16,z],20,()=>master(0));yield*step('harbor master rooms',[x,16,z],14,()=>master(1),40)}
  yield*step('cranes',[0,14,0],56,()=>{crane(-1.86,9.5);crane(1.95,6);crane(-.74,8.6)});
  yield*step('yard',[0,10,0],64,yard,170);
  yield*step('gardens',[0,15,0],84,gardens);
  yield*step('moles',[0,4,66],46,()=>{for(const P of MOLES)mole(P)});
  for(const f of api.more)yield*f({kit:()=>k,part:()=>part,open,step,on,small,bust});
  growth();
  api.made=true
}
const api={PLAN,ground,calm,tint,near,street,lush,solid,parts,toWorld,toLocal,guest,lamps:guest.lamps,plants:guest.plants,more:[],land:null,made:false,site:null,
  SHOPS,HOMES,HOUSES,HALL,
  kit:{STONE,PALE,SAND,PLASTER,CLAY,SKY,ROSE,OCHRE,WET,at,spot,wrap,roof,dome,amphora,amphorae,crate,sack,coil,fishy,pot,bed0,sprig}};
// a spot in the harbor's space, measured from the ground under its middle, as finds want it
const w3=(F,x,y,z)=>{const[a,b]=F.to(x,z);return[a,y+F.y-(ground(...PLAN.at,0)-PLAN.y),b]};
const shopAt=id=>SHOPS.find(q=>ORDER[q.s][q.i]==id).F;
api.shopAt=shopAt;
api.spotIn=w3;
api.MASTER=spot(MASTER[0],MASTER[1]-6,Y1);
PLACES.list.harbor={
  name:'Farewell Harbor',sub:'The last stop before Atlantis. Mind the giant',
  r:PLAN.r,h:84,at:PLAN.at,ry:PLAN.ry,
  own:1,           // it shapes its own ground and is drawn by game/harbor.js
  secret:1,        // on no chart: the finds of the carrier point here
  ground,reach:REACH,
  mk(){},
  finds:[
    {at:w3(HALL,8.6,1.9,-13.4),name:'A ticket, never used',txt:'"One way. Harbor to Atlantis. One small bag, no goats. Keep this ticket, the city is very strict about tickets and very relaxed about everything else."'},
    {at:w3(HALL,8.6,1.9,-22.6),name:'Letter from the complaints jar',txt:'"To whom it may concern. The water has come up to my door. I have complained about this before. It is now a very nice door for fish."'},
    {at:w3(shopAt('tavern'),1.6,1.7,-9.4),name:'Tab at the Last Sip',txt:'"The sculptor owes for forty cups. He says he will pay when the giant is finished. The giant is finished. He says the giant looks tired and might need to lie down."'},
    {at:w3(frame(...PLAN.tower,9,PI),3.2,16.2,1.6),name:'Lighthouse keeper\'s diary',txt:'"Everybody left on the last ship. Somebody has to keep the light on, I said, and then I found out nobody does. The tide turns it. I have been dusting for eleven years."'}
  ]
};
return api})();
