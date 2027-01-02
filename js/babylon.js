/* The Hanging Gardens of Babylon: the only one of the seven wonders that nobody ever found. Shapes, and where everything stands.
   Load after masonry.js, harbor.js and hanging.js, before wilds.js. One global: BABYLON. js/game/babylon.js draws it, js/ishtar.js has the
   gate, the street and the winged bulls, js/babylonrooms.js what is in the rooms, js/hanging.js the plants.
   It builds with ATLANTIS.kit and MASONRY and keeps its own lists (guest), like the harbor.
   Everything is in its own space: 0,0 is the middle of the garden mountain, y 0 the paving, and you come in from +z.
   THE MOUNTAIN is five boxes, one on the other (TIERS), with a great arch in front (PORTAL). It is solid, and every room, door, niche and
   shaft is one line in HOLES that is cut out of it. The walls you see and the walls you bump into both come from that list, so to move a
   room or a door, change its line and everything follows.
   Surface kinds of its own, drawn by game/atlantis.js: 61 baked brick, 62 glazed brick, 63 a glazed band of daisies (uv.y from 0 to 1). */
const BABYLON=(()=>{
const K=ATLANTIS.kit,M=MASONRY,{T,PI,TAU,S,C,mix,cl,ss,hash,n3,GOLD,AQUA,EMBER,frame,within,note,post,block,geom,hewn,sweep,put,tone,blk,lamp}=K;
const PLAN={
  at:[30,980],ry:PI-.16,y:-7, // where it is, which way the gate looks (home), how high the paving lies (sea level is 62)
  r:172,                       // nothing else grows or is built inside this
  gate:148,street:220,canal:[128,7.5] // how far out the gate stands, where the street starts, the canal and half its width
};
const BRICK='#f7a868',PALE='#ffd6a0',DARK='#c4814c',BLUE='#1f78d8',DEEP='#1450a0',SKYB='#37a3e6',WHITE='#fff2d8',YEL='#ffae2b';
const co=C(PLAN.ry),si=S(PLAN.ry);
const toWorld=(a,b)=>[PLAN.at[0]+a*co+b*si,PLAN.at[1]-a*si+b*co];
const toLocal=(x,z)=>{x-=PLAN.at[0];z-=PLAN.at[1];return[x*co-z*si,x*si+z*co]};
const guest={solids:new Map,lamps:[],plants:[],paved:[],domes:[]};
const turning=[]; // things that still turn: {kit,at:[x,y,z],m: how it is tilted, rate}
const quiet=[]; // where people sit in the park: [x,z,r]. No grass grows there (js/canalpark.js)
const green=[],falls=[]; // plants for js/game/babylon.js: {kd,x,y,z,s,c,ry,side}. Falls of sand: {x,y,z,ry,h,w,out}

/* ---------- the ground ---------- */
// the sea floor lies GL below the paving the great arch stands on: two huge floors and a stair as wide as a street lead up to it
const GL=-26,LOW=[{x:80,z0:-72,z1:78,y0:GL-3,y1:-12.5},{x:64,z0:-60,z1:66,y0:-12.5,y1:1.2}];
const REACH=400,soft=(x,z,k=0)=>n3(x,k*7.3,z);
/* the canal: a loop with round corners all the way round the mountain. loopD: how far outside its middle line you are (inside is below 0).
   loopAt(s): the spot s metres along it and the way the water runs there */
const LOOP={x:102,z:110,mid:18,r:46,w:6.6};
const loopD=(a,b)=>{const x=Math.abs(a)-LOOP.x+LOOP.r,z=Math.abs(b-LOOP.mid)-LOOP.z+LOOP.r;return Math.hypot(Math.max(x,0),Math.max(z,0))+Math.min(Math.max(x,z),0)-LOOP.r};
const canal=(a,b)=>Math.abs(loopD(a,b));
const SX=2*(LOOP.x-LOOP.r),SZ=2*(LOOP.z-LOOP.r),ARC=LOOP.r*PI/2,LEN=2*(SX+SZ)+4*ARC;
function loopAt(s){
  s=(s%LEN+LEN)%LEN;
  // from the front on the left, along the front to the right, back, and round again
  for(let i=0;i<4;i++){
    const l=i%2?SZ:SX,dx=[1,0,-1,0][i],dz=[0,-1,0,1][i],nx=-dz,nz=dx; // the way it runs, and the way out
    const cx=[-1,1,1,-1][i]*SX/2,cz=LOOP.mid+[1,1,-1,-1][i]*SZ/2;
    if(s<l)return{x:cx+nx*LOOP.r+dx*s,z:cz+nz*LOOP.r+dz*s,dx,dz};
    s-=l;
    if(s<ARC){const a=s/LOOP.r,ex=cx+dx*l,ez=cz+dz*l,c=C(a),q=S(a);return{x:ex+(nx*c+dx*q)*LOOP.r,z:ez+(nz*c+dz*q)*LOOP.r,dx:dx*c-nx*q,dz:dz*c-nz*q}}
    s-=ARC
  }
  return loopAt(0)
}
/* The gardens stood on an island, and the island went down in one piece (Tyler, Dec 29 2026). So the sea floor drops away all round them:
   a cliff to where the water once stood, a ledge the waves cut, and rocks down to the old sea bed. All heights are the gardens' own.
   old: the sea level of back then. In front is a bay with a harbor (js/isle.js) between two headlands. stacks: rocks that stand in the sea */
const ISLE={old:-42,quay:-40.5,ledge:-40.6,bed:-55,pool:-47.6,x:44,back:228,edge:272,out:300,top:224,foot:264,
  stacks:[[-128,262,8,-35],[-112,281,5,-40],[126,262,9,-32],[143,247,5,-39],[262,66,10,-33],[270,97,6,-41],[-262,-34,11,-30],[-268,16,6,-39],[64,-266,10,-32],[-92,-262,8,-37],[-206,176,7,-38],[196,-190,8,-34]]};
// how far out beyond the edge of the cliff a spot is. Inside is below 0
function shoreAt(a,b){
  const d=Math.hypot(a,b),th=Math.atan2(a,b),s=d>1?a/d:0,c=d>1?b/d:0,q=Math.abs(th)-.265;
  return d-(229+38*(soft(s*2.6+7,c*2.6,5)-.5)+20*(soft(s*8+3,c*8,6)-.5)+50*Math.exp(-q*q*95))+(soft(a*.11,b*.11,7)-.5)*9
}
function shore(a,b,t){
  const e=shoreAt(a,b),I=ISLE,way=ss(24,12,Math.abs(a))*(b>0?1:0);
  // a rim of rock along the edge, then the cliff, the ledge and the way down
  t+=4.5*ss(-26,-5,e)*ss(.42,.7,soft(a*.045,b*.045,9))*(1-way);
  t-=3.5*ss(-34,-8,e)*ss(.5,.3,soft(a*.03,b*.03,13))*(1-way);
  t=mix(t,I.ledge-GL,ss(-2,6,e));
  t=mix(t,I.old-1.6-GL,ss(8,17,e));
  t=mix(t,I.bed-GL+(soft(a*.04,b*.04,10)-.5)*5,ss(17,38,e));
  for(const[x,z,w,top]of I.stacks){
    const d=Math.hypot(a-x,b-z);
    if(d<w*2.6)t=Math.max(t,top-GL-2.6*Math.max(0,d*(.8+.45*soft(a*.16,b*.16,11))-w*.5))
  }
  // the bay: level ground behind the quay, and deep enough for boats in front of it
  const m=ss(I.x+12,I.x+1,Math.abs(a))*ss(I.back-1,I.back+7,b);
  if(m>0){
    const y=b<I.edge-2.4?I.quay-.45:mix(mix(I.quay-.45,I.pool,ss(I.edge-2.4,I.edge-.4,b)),I.bed,ss(I.out+4,I.out+34,b));
    t=mix(t,y-GL+(b>I.edge+2?(soft(a*.2,b*.2,12)-.5)*.5:0),m)
  }
  return t
}
function ground(x,z,h){
  const[a,b]=toLocal(x,z),d=Math.hypot(a,b);
  if(d>REACH)return h;
  const lumps=(soft(a*.05,b*.05,1)-.5)*2.2+(soft(a*.17,b*.17,2)-.5)*.6,way=ss(17,9,Math.abs(a))*ss(104,110,b);
  let t=-1.1+lumps*ss(84,120,Math.max(Math.abs(a),Math.abs(b-10)))*(1-way);
  // dunes round about
  t+=3.6*ss(135,190,d)*soft(a*.028+3,b*.028,3)*(1-way);
  // level banks, and the bed of the canal under its brick
  const c=canal(a,b);
  t=mix(t,-.55,ss(26,13,c));
  t=mix(t,-7.4,ss(9.8,7.8,c));
  if(d>170)t=shore(a,b,t);
  // the hills on the other side of the water
  return mix(PLAN.y+GL+t,h,ss(322,REACH-3,d))
}
const far=(x,z)=>Math.hypot(x-PLAN.at[0],z-PLAN.at[1]);
const calm=(x,z)=>{const d=far(x,z);return d>450?0:1-ss(260,450,d)};
const tint=(x,z)=>{const d=far(x,z);return d>330?0:1-ss(195,330,d)};
const near=(x,z,r=0)=>far(x,z)<PLAN.r+r;
const harbor=(a,b)=>Math.abs(a)<ISLE.x+3&&b>PLAN.street-6&&b<ISLE.out+12;
const street=(x,z)=>{
  const d=far(x,z);
  if(d>330)return false;
  if(d>200&&harbor(...toLocal(x,z)))return true;
  if(d>245)return false;
  if(d<120)return true;
  const[a,b]=toLocal(x,z);
  return loopD(a,b)<17||b>0&&Math.abs(a)<24
};
// how much grass wants to grow: along the canal, and in patches round the walls. -1: no say
// what stands on the sea floor round the gardens, with a metre to spare, so that no blade of grass comes up through it:
// the mountain and its basins, the court, the street, the gate, and the town wall with its towers (js/ishtar.js)
function built(a,b){
  const x=Math.abs(a),g=PLAN.gate;
  if(x<86&&b>-76&&b<86||x<27&&b>50&&b<119||x<13&&b>50&&b<PLAN.street+6)return true;
  if(x<20.5&&b>g-12&&b<g+16)return true;
  if(x>18&&x<53&&Math.abs(b-(g-4+.0108*(x-18)*(x-18)))<4.2+x*.02)return true;
  return Math.abs(x-55.6)<5.6&&Math.abs(b-(g+9.5))<5.6
}
function lush(x,z){
  const d=far(x,z);
  if(d>330)return-1;
  const[a,b]=toLocal(x,z);
  // bare rock on the cliffs and the ledge, and in the harbor
  if(built(a,b)||d>195&&(harbor(a,b)||shoreAt(a,b)>-6))return 0;
  const c=canal(a,b);
  if(c<13.3||quiet.some(q=>Math.hypot(a-q[0],b-q[1])<q[2]))return 0;
  // lawns of seagrass along both banks
  return Math.max(.95*ss(10.8,12.5,c)*ss(66,30,c)*ss(.36,.5,soft(a*.06+9,b*.06,8)),d>205?-1:ss(.5,.7,soft(a*.08+4,b*.08,5)*.7+soft(a*.22,b*.22,6)*.3)*.6)
}
function solid(x,y,z){
  if(Math.abs(x-PLAN.at[0])>330||Math.abs(z-PLAN.at[1])>330)return null;
  const[a,b]=toLocal(x,z);
  return K.feel(guest.solids,a,y-PLAN.y,b)?api.site:null
}

/* ---------- the mountain, and what is cut out of it ---------- */
const BASE=1.2;
const TIERS=[ // half as wide, back, front, bottom, top
  {x:50,z0:-46,z1:48,y0:BASE,y1:10},
  {x:41,z0:-38,z1:38,y0:10,y1:19},
  {x:32,z0:-30,z1:28,y0:19,y1:28},
  {x:22,z0:-22,z1:15,y0:28,y1:36},
  {x:12.5,z0:-14.5,z1:4,y0:36,y1:43}
];
const PORTAL={x:15,z0:22,z1:54,y0:BASE,y1:34};
const TOP=43,SHAFT={x:0,z:-5,r:3.4};
/* Every hole: ax, the way it runs; c, its middle across; w, half as wide; a to b, from where to where along ax; y, its floor; h, how high;
   rise, how much of that is the arch (0: a flat ceiling). kind room, door or niche. Doors end exactly on the walls they join. */
const HOLES=[];
const cut=q=>(HOLES.push(q),q);
const room=(id,ax,c,w,a,b,y,h,rise=0,o={})=>cut({kind:'room',id,ax,c,w,a,b,y,h,rise,...o});
const door=(ax,c,w,a,b,y,h,o={})=>cut({kind:'door',ax,c,w,a,b,y,h,rise:w,...o});
const HALL=room('hall','z',0,8,-16,54,BASE,25.4,11,{open:'b',cut:1});
const R={
  pots:room('pots','x',34,7.6,-38,-16,BASE,7.6,3.2),        // left, on the ground, in front: where the gardeners worked
  beer:room('beer','x',34,7.6,16,38,BASE,7.6,3.2),          // right: bread and beer
  works:room('works','x',8,8,-37,-16,BASE,16.2,2.6),          // left, in the middle, two floors high: the great screw
  seeds:room('seeds','x',8,8,16,37,BASE,16.2,2.6),            // right: the library of seeds
  home:room('home','x',-24,11,-40,-14,BASE,7.8,3.4),        // left, at the back: her mountains, small
  bath:room('bath','x',-24,11,14,40,BASE,7.8,3.4),          // right: the bath
  grotto:room('grotto','z',0,8,-39,-24,BASE,8,5.4),         // behind the hall, behind the falling sand
  feast:room('feast','x',27,5.4,-35,-16,10,7.4,3),          // one floor up, left: supper under the vines
  scent:room('scent','x',27,5.4,16,35,10,7.4,3),            // right: the perfume maker
  bed:room('bed','x',-22,9,-35,-13,10,7.6,3.2),             // her bedroom
  stars:room('stars','x',-22,9,13,35,10,7.6,3.2),           // the star room
  young:room('young','z',-20.5,6.6,-4,20,19,7.4,3),         // two floors up, left: where the seedlings glow
  king:room('king','z',20.5,6.6,-4,20,19,7.4,3),            // right: the king's quiet office
  cloud:room('cloud','x',-4,12,-17,17,28,6.6,0,{cut:1})     // near the top: the hanging room, round the shaft
};
// under all of it: the vaults that carry the gardens, and a well in the floor of the hall that looks down into them
const WELL=[-2.6,23.4,2.6,28.6];
R.cellar=room('cellar','z',0,20,-14,52,GL+1,19,9,{gap:WELL});
for(const s of[-1,1])door('z',s*17,2.4,52,78,GL+1,6.5);
// from the terraces in
const gate1=[23.75,22.8]; // where the doors in front are: on the ground, and one floor up
for(const s of[-1,1]){
  door('z',s*gate1[0],1.5,41.6,48,BASE,5);
  door('z',s*gate1[1],1.4,32.4,38,10,4.8);
  door('z',s*23.5,1.4,20,28,19,4.8);
  // from the hall
  const x=(a,b)=>s<0?[-b,-a]:[a,b],sd=(z,a,b,y,h,w=1.4)=>door('x',z,w,...x(a,b),y,h);
  sd(34,8,16,BASE,4.8);sd(8,8,16,BASE,5.2,1.7);sd(-14.6,8,14,BASE,4.4,1.1);
  sd(27,8,16,10,4.4);sd(-14.6,8,13,10,4.2,1.1);
  // to the sides
  sd(-24,40,50,BASE,5);sd(8,37,50,BASE,5);sd(-22,35,41,10,4.8);sd(8,27.1,32,19,4.6);
  // from room to room
  door('z',s*27,1.4,16,26.4,BASE,4.6);door('z',s*27,1.4,-13,0,BASE,4.6);door('z',s*26,1.3,-13,0,10,4.4);door('z',s*26,1.3,16,21.6,10,4.4);
  // the hanging room has a door to its terrace on both sides
  sd(-6.58,17,22,28,4.8,1.6);
  // windows: the upstairs rooms look out over the terraces, the park and the current. win: it stands on a sill, not on the floor
  const win=(ax,c,w,a,b,y,h)=>door(ax,c,w,a,b,y,h,{win:1});
  win('z',s*32.7,1.4,32.4,38,11.1,2.6);
  win('z',s*18.5,1.3,20,28,20.1,2.5);
  win('x',14.2,1.3,...x(27.1,32),20.1,2.5);win('x',.6,1.3,...x(27.1,32),20.1,2.5);
  if(s>0)win('z',30,1.4,-38,-31,11.4,2.8);                                     // the telescope looks out of this one
  else{win('z',-29.3,1.1,-38,-31,11.1,2.6);win('z',-20.2,1.1,-38,-31,11.1,2.6)}
}
door('z',0,1.6,-24,-16,BASE,4.6);   // behind the falling sand
door('z',0,1.6,-46,-39,BASE,4.4);   // and out at the back
door('z',0,1.7,8,15,28,4.8);
// a door in the long side of a vaulted room stays below the daisies that run along the foot of the vault. Higher than that wall and
// the wall can't be cut out properly: it hangs down into the opening
for(const d of HOLES)if(d.kind=='door')for(const r of Object.values(R)){
  if(!r.rise||r.ax==d.ax||d.c<r.a||d.c>r.b||Math.abs(d.y-r.y)>.1)continue;
  if([d.a,d.b].some(t=>Math.abs(Math.abs(t-r.c)-r.w)<.03))d.h=Math.min(d.h,r.h-r.rise-.66)
}
// inside this hole? u across, t along, v up
const inHole=(q,x,y,z)=>{
  const u=(q.ax=='z'?x:z)-q.c,t=q.ax=='z'?z:x,v=y-q.y;
  if(v<0||v>q.h||t<q.a-.02||t>q.b+.02||Math.abs(u)>q.w)return false;
  if(!q.rise||v<q.h-q.rise)return true;
  const e=(v-q.h+q.rise)/q.rise;
  return u*u/(q.w*q.w)+e*e<1
};
const inShaft=(x,y,z)=>Math.abs(x-SHAFT.x)<SHAFT.r&&Math.abs(z-SHAFT.z)<SHAFT.r&&y>20;
const inBox=(q,x,y,z)=>Math.abs(x)<q.x&&z>q.z0&&z<q.z1&&y>q.y0&&y<q.y1;
const inWell=(x,y,z)=>x>WELL[0]&&x<WELL[2]&&z>WELL[1]&&z<WELL[3]&&y>-9&&y<BASE+.1;
const inMount=(x,y,z)=>LOW.some(q=>inBox(q,x,y,z))||TIERS.some(q=>inBox(q,x,y,z))||inBox(PORTAL,x,y,z);

/* ---------- tools ---------- */
let k,small=false,part;
const open=(n,p,r,see)=>{k=new MODELS.Kit;part={n,kit:k,at:p,r,see};return k};
const on=(F,f)=>{const o=k.o;k.o=new T.Matrix4;within(k,F,f);k.o=o};
// the outline of a hole, from its left foot over the arch to its right foot. grow: a little wider
function outline(q,grow=0,n=small?8:16){
  const P=[],w=q.w+grow,r=q.rise?q.rise+grow:0,y=q.h-q.rise;
  P.push([-w,0]);
  if(!q.rise){P.push([-w,q.h+grow],[w,q.h+grow],[w,0]);return P}
  for(let i=0;i<=n;i++){const a=PI-i/n*PI;P.push([C(a)*w,y+S(a)*r])}
  P.push([w,0]);
  return P
}
/* a flat wall. dir: which way it looks ('x' or 'z', 1 or -1), at: where it stands, from a to b along the other way, y0 to y1.
   Holes that end on it are left open. top: the outline of a room, for the wall at its end */
const DIRS={z1:0,'z-1':PI,x1:PI/2,'x-1':-PI/2};
function panel(ax,s,at,a,b,y0,y1,o={}){
  const u0=ax=='z'?s:-s; // which way the wall's own x runs, seen from the front
  const P=new T.Shape,mid=o.top?o.top.c:0,U=v=>(v-mid)*u0;
  const L=HOLES.filter(q=>q.ax==ax&&(Math.abs(q.a-at)<.03||Math.abs(q.b-at)<.03)&&q!=o.top&&q.c>a&&q.c<b&&q.y>y0-.05&&q.y<y1);
  if(o.top&&!o.box)outline(o.top).forEach(([x,y],i)=>P[i?'lineTo':'moveTo'](x,y+o.top.y));
  else{
    const e=[U(a),U(b)].sort((p,q)=>p-q);
    P.moveTo(e[0],y1);
    P.lineTo(e[0],y0);
    // holes that stand on the foot of the wall are bites out of its edge
    for(const q of L.filter(q=>q.y<y0+.05).sort((p,q)=>U(p.c)-U(q.c)))for(const[x,y]of outline(q))P.lineTo(U(q.c)+x,Math.max(y0,q.y+y));
    P.lineTo(e[1],y0);
    P.lineTo(e[1],y1)
  }
  P.closePath();
  for(const q of L){
    if(!(o.top&&!o.box)&&q.y<y0+.05)continue;
    const p=new T.Path;
    outline(q).reverse().forEach(([x,y],i)=>p[i?'lineTo':'moveTo'](U(q.c)+x,Math.max(q.y+y,o.top&&!o.box?o.top.y+.012:-99)));
    p.closePath();
    P.holes.push(p)
  }
  const g=new T.ShapeGeometry(P,1),x=ax=='z'?mid:at,z=ax=='z'?at:mid;
  put(k,g,o.c||BRICK,o.kd||61,x,0,z,0,DIRS[ax+s]);
  return L
}
// a flat floor or roof made of rectangles [x0,z0,x1,z1]. up: 1 a floor, -1 a ceiling
function flat(L,y,o={}){
  for(const[x0,z0,x1,z1]of L){
    if(x1-x0<.01||z1-z0<.01)continue;
    const g=new T.PlaneGeometry(x1-x0,z1-z0),u=g.attributes.uv;
    g.rotateX(o.up==-1?PI/2:-PI/2);
    const p=g.attributes.position;
    for(let i=0;i<4;i++)u.setXY(i,p.getX(i)+(x0+x1)/2+(o.shift||0),p.getZ(i)+(z0+z1)/2);
    put(k,g,o.c||PALE,o.kd||61,(x0+x1)/2,y,(z0+z1)/2)
  }
}
// a rectangle with a rectangular gap in it
const around=([x0,z0,x1,z1],[a0,b0,a1,b1])=>[[x0,z0,x1,b0],[x0,b1,x1,z1],[x0,b0,a0,b1],[a1,b0,x1,b1]];
const GAP=[SHAFT.x-SHAFT.r,SHAFT.z-SHAFT.r,SHAFT.x+SHAFT.r,SHAFT.z+SHAFT.r];
// a band round an arch, standing out from the wall. grow: how far from the opening it starts, w: how wide, d: how far it stands out
function arch(q,ax,s,at,grow,w,d,c,kd=62){
  const A=outline(q,grow),B=outline(q,grow+w),p=[],n=[],u=[],ix=[];
  let run=0;
  const strip=(P,Q,za,zb,N,ua,ub)=>{
    const v=p.length/3;
    P.forEach((e,i)=>{const m=N(i);p.push(e[0],e[1],za,Q[i][0],Q[i][1],zb);n.push(...m,...m);u.push(D[i]/w,ua,D[i]/w,ub);if(i){const j=v+i*2;ix.push([j-2,j-1,j],[j,j-1,j+1])}})
  };
  const D=A.map((e,i)=>{if(i)run+=Math.hypot(B[i][0]-B[i-1][0],B[i][1]-B[i-1][1]);return run});
  const out=i=>{const a=A[Math.max(0,i-1)],b=A[Math.min(A.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return[-(b[1]-a[1])/l,(b[0]-a[0])/l,0]};
  strip(A,B,d,d,()=>[0,0,1],0,1);
  strip(B,B,d,0,out,1,1);
  strip(A,A,d,0,i=>out(i).map(v=>-v),0,0);
  const F=[];
  for(const[a,b,e]of ix){
    const V=(i,j)=>[0,1,2].map(m=>p[j*3+m]-p[i*3+m]),X=V(a,b),Y=V(a,e),N=[X[1]*Y[2]-X[2]*Y[1],X[2]*Y[0]-X[0]*Y[2],X[0]*Y[1]-X[1]*Y[0]];
    N[0]*n[a*3]+N[1]*n[a*3+1]+N[2]*n[a*3+2]>0?F.push(a,b,e):F.push(a,e,b)
  }
  const x=ax=='z'?q.c:at,z=ax=='z'?at:q.c;
  put(k,geom(p,n,u,F),c,kd,x,q.y,z,0,DIRS[ax+s])
}
// the sides and the arch of a hole that you swim through
function tube(q,o={}){
  const P=outline(q),p=[],n=[],u=[],ix=[];
  let run=0;
  for(let i=1;i<P.length;i++){
    const[a,b]=[P[i-1],P[i]],l=Math.hypot(b[0]-a[0],b[1]-a[1]);
    if(l<1e-5||o.arch&&(i==1||i==P.length-1))continue; // arch: only the vault, because the walls below it are panels
    const N=[(b[1]-a[1])/l,-(b[0]-a[0])/l],arc=q.rise&&i>1&&i<P.length-1,v=p.length/3;
    const nm=e=>{if(!arc)return N;const X=e[0]/q.w/q.w,Y=(e[1]-q.h+q.rise)/q.rise/q.rise,m=Math.hypot(X,Y)||1;return[-X/m,-Y/m]};
    const cuts=q.gap&&arc&&Math.abs((a[0]+b[0])/2)<WELL[2]?[[q.a,WELL[1]],[WELL[3],q.b]]:q.cut&&arc&&Math.abs((a[0]+b[0])/2)<SHAFT.r?[[q.a,GAP[1]],[GAP[3],q.b]]:[[q.a,q.b]];
    for(const[s,t]of cuts){
      const v=p.length/3;
      for(const[e,r]of[[a,run],[b,run+l]])for(const z of[s,t]){p.push(e[0],e[1],z);n.push(...nm(e),0);u.push(z,r)}
      ix.push(v,v+2,v+1,v+2,v+3,v+1)
    }
    run+=l
  }
  const x=q.ax=='z'?q.c:0,z=q.ax=='z'?0:q.c;
  // along x the tube is turned a quarter: its own z becomes x
  put(k,geom(p,n,u,ix),o.c||BRICK,61,x,q.y,z,0,q.ax=='z'?0:PI/2)
}

/* ---------- walls in steps on top, as every city here had them ---------- */
let MER=null;
const merlon=()=>{
  if(MER)return MER;
  const s=new T.Shape;
  [[-.95,0],[.95,0],[.95,.72],[.6,.72],[.6,1.28],[.26,1.28],[.26,1.8],[-.26,1.8],[-.26,1.28],[-.6,1.28],[-.6,.72],[-.95,.72]].forEach((p,i)=>s[i?'lineTo':'moveTo'](...p));
  s.closePath();
  const g=new T.ExtrudeGeometry(s,{depth:.7,bevelEnabled:false});
  g.translate(0,0,-.35);
  return MER=g
};
// a low wall along an edge with merlons on it. dir: which way it looks out. skip(t): leave it open here
function parapet(ax,s,at,a,b,y,o={}){
  const L=b-a,n=Math.max(1,Math.round(L/(o.step||3.6))),d=L/n,h=o.h??.75,q=at-s*.42,lie=ax=='x'?.015:0,put1=(t,f)=>ax=='z'?f(t,q):f(q,t);
  let from=null;
  const wall=(p,e)=>{
    const m=(p+e)/2,l=e-p;
    put1(m,(x,z)=>{
      const[w,dd]=ax=='z'?[l,.8]:[.8,l];
      blk(k,w,h,dd,x,y+h/2-lie,z,o.c||PALE,0,0,0,.05,61);
      block(x,z,w,dd,y,y+h)
    })
  };
  for(let i=0;i<=n;i++){
    const t=a+(i+.5)*d,no=i==n||o.skip&&o.skip(t);
    if(!no&&from==null)from=a+i*d;
    if(no&&from!=null){wall(from,a+i*d);from=null}
    if(no||o.plain)continue;
    put1(t,(x,z)=>{put(k,merlon().clone(),o.m||PALE,o.m?62:61,x,y+h-.02,z,0,ax=='z'?0:PI/2);block(x,z,1.3,1.3,y+h,y+h+1.4)})
  }
}
// a strip of daisies along a wall
function daisies(ax,s,at,a,b,y,h=1,out=.06,c=BLUE){
  const g=new T.PlaneGeometry(b-a,h),u=g.attributes.uv,n=Math.max(1,Math.round((b-a)/h));
  for(let i=0;i<4;i++)u.setX(i,u.getX(i)*n);
  const m=(a+b)/2,q=at+s*out;
  ax=='z'?put(k,g,c,63,m,y+h/2,q,0,DIRS[ax+s]):put(k,g,c,63,q,y+h/2,m,0,DIRS[ax+s])
}

/* ---------- the plants on the terraces ---------- */
// every terrace has its own colours, from the evening blue of the lowest to the gold near the top
const HUES=[
  ['#ff7a5a','#ffb545','#8a6bff','#48b6ff','#ff5fa0'],
  ['#ff5fb0','#ff8a4a','#d85fff','#ffd04a','#ff4f6a'],
  ['#ff6a3a','#ff4f5f','#ffa040','#ff7fb0','#ffd85a'],
  ['#ffc23a','#ff8f4a','#ffe066','#ff6f8a','#ffa83a'],
  ['#ff9fc4','#ffd0e0','#ffc6a0','#ffe6a8','#ff8fb0'],
  ['#3fd2e8','#ff8a5a','#ff6aa8','#ffc84a','#6a8cff'], // the two huge floors below
  ['#ff5f8a','#ff9a4a','#c86bff','#ffd25a','#ff6ad0']
],GREENS=['#6fae45','#8cc04a','#4f9a5a','#a9c94e','#3f8f6a'];
const WARM=['#ffb03a','#ff7a4a','#ff5f7a','#ffd45a','#ff7fb8','#c88aff'];
let loose=false; // may it step aside when something is in its way? Not if it stands in a pot
const plant=(kd,x,y,z,s,c,side='',ry=hash(x,z)*TAU)=>green.push({mv:loose||y<GL-.2,kd,x,y,z,s,c:kd=='pillar'||kd=='cactus'?WARM[Math.floor(hash(x*1.3,z)*6)]:c,side,ry});
/* No plant grows through a wall. WIDE: how far each kind reaches out, at which height. Whatever would stick into something solid steps
   aside, and what can't, or still has no room, stays smaller. This looks at every plant once, when everything else stands */
const WIDE={tree:[[1.75,1.2],[2.5,2.6]],plate:[[.8,1.75]],stag:[[.7,.85]],brain:[[.4,1.15]],vase:[[1.2,1]],fan:[[.75,1.2]],tuft:[[.5,1.2]],pillar:[[.6,1.7],[1.75,2.4],[2.75,2.4],[4.5,1.6]],cactus:[[.6,.8],[1.75,1.2],[2.75,1.8],[4.5,2]]};
function*makeRoom(){
  let n=0;
  for(const q of green){
    const W=WIDE[q.kd];
    if(!W)continue;
    if(++n%300==0)yield;
    const x0=q.x,z0=q.z;
    for(let i=0;i<9;i++){
      let a=0,b=0,hit=0;
      for(const[h,r]of W)for(let j=0;j<8;j++){
        const e=S(j*PI/4),f=C(j*PI/4),R=r*q.s;
        for(const m of[.35,.62,.9])if(K.feel(guest.solids,q.x+e*R*m,q.y+h*q.s,q.z+f*R*m)){
          const d=R*(1-m)+.06;
          a-=e*d;b-=f*d;hit++;
          break
        }
      }
      if(!hit)break;
      const l=Math.hypot(a,b),g=Math.min(l,.4);
      // aside first, at most a metre. Then smaller
      if(q.mv&&i<4&&l>.05&&Math.hypot(q.x+a/l*g-x0,q.z+b/l*g-z0)<1){q.x+=a/l*g;q.z+=b/l*g}
      else q.s*=.84
    }
    // whatever still stands inside a wall is left out
    if(q.mv&&K.feel(guest.solids,q.x,q.y+.3,q.z))q.s=1e-4;
    if(q.y<GL-.2&&(q.x!=x0||q.z!=z0)){const G=api.kit.bed0;q.y+=G(q.x,q.z)-G(x0,z0)}
  }
}
// a bed along an edge, 4 metres deep, with a kerb on the inside. skip as for parapet
function bed(tier,ax,s,at,a,b,y,skip=()=>false,deep=4){
  const n=Math.max(1,Math.round((b-a)/3.6)),d=(b-a)/n,H=HUES[tier],side=ax+s,xz=(t,o)=>ax=='z'?[t,at-s*o]:[at-s*o,t];
  let from=null;
  loose=true;
  for(let i=0;i<=n;i++){
    const t=a+(i+.5)*d,no=i==n||skip(t);
    if(!no&&from==null)from=a+i*d;
    if(no&&from!=null){
      const p=from,e=a+i*d,[x,z]=xz((p+e)/2,deep+.75),l=e-p;
      const[w,dd]=ax=='z'?[l,.5]:[.5,l];
      blk(k,w,.72,dd,x,y+.36,z,BLUE,0,0,0,.05,62);
      block(x,z,w,dd,y,y+.72);
      const[X,Z]=xz((p+e)/2,deep/2+.62),[W,D]=ax=='z'?[l,deep+.1]:[deep+.1,l];
      flat([[X-W/2,Z-D/2,X+W/2,Z+D/2]],y+.55,{c:'#5b4a35',kd:47});
      block(X,Z,W,D,y,y+.5);
      // the ends
      for(const t of[p,e]){const[x,z]=xz(t+(t==p?.2:-.2),deep/2+.6),[w,dd]=ax=='z'?[.4,deep]:[deep,.4];blk(k,w,.68,dd,x,y+.33,z,DEEP,0,0,0,.05,62)}
      from=null
    }
    if(no)continue;
    // weed over the edge between the merlons
    for(const e of[-.5,0]){
      const q=hash(t+e,at+tier);
      if(q<.13||skip(t+e*d)||gateAt(ax,at,t+e*d,y,.7))continue; // and none in front of a door
      const[x,z]=xz(t+(e+.02)*d+.1,.02);
      plant('drape',x,y+.78,z,.75+q*.85,GREENS[Math.floor(q*77)%5],side,DIRS[side]+(hash(t,e)-.5)*.25)
    }
    const at2=(o,j)=>xz(t+(hash(i+j,at+y)-.5)*d*.9,o);
    const r=hash(i*1.7+at,y),pick=j=>H[Math.floor(hash(i+j*3.1,at*2+y)*5)];
    if(hash(i,at*3)<.75){const[x,z]=at2(1.5,9),q=hash(i*3.3,y+at);plant(q<.55?'plate':q<.8?'tree':'fan',x,y+.5,z,.7+q*.5,pick(9),side,q<.8?q*40:DIRS[side]+q-.9)}
    // something tall, then something wide, then what fills the gaps
    {
      const[x,z]=at2(2.7,1);
      r<.34?plant('tree',x,y+.5,z,1.1+hash(i,y)*.7,pick(1),side):r<.62?plant('plate',x,y+.5,z,1.15+hash(i,y)*.75,pick(1),side):r<.72&&tier<3?plant('pillar',x,y+.5,z,.62+hash(i,y)*.3,GREENS[i%5],side):r<.86?plant('fan',x,y+.5,z,1.1+hash(i,y)*.6,pick(1),side,DIRS[side]+(hash(i,3)-.5)):plant('vase',x,y+.5,z,1.2+hash(i,y)*.7,pick(1),side)
    }
    for(let j=2;j<(small?5:9);j++){
      const[x,z]=at2(.95+hash(j,i+at)*3.3,j),q=hash(i*2.3+j,at+y*3),s=.85+hash(j*5,i)*.75;
      q<.3?plant('stag',x,y+.5,z,s,pick(j),side):q<.5?plant('brain',x,y+.45,z,s*.9,pick(j),side):q<.72?plant('tuft',x,y+.5,z,s*1.2,GREENS[(i+j)%5],side):q<.86?plant('vase',x,y+.5,z,s*.9,pick(j),side):plant('plate',x,y+.4,z,s*.6,pick(j),side)
    }
  }
  loose=false
}

/* ---------- the outside of the mountain ---------- */
const BAY=5.7;
// niches along a wall, one to a bay, where there is no door. They are noted down as holes before anything is drawn
const FACES=[];
function plan(){
  for(const[i,t]of TIERS.entries()){
    const w=i<2?1.45:i<4?1.35:1.2,h=[5.6,5.6,5.4,5,4.4][i];
    const add=(ax,s,at,a,b,y0=t.y0)=>{
      const n=Math.max(1,Math.round((b-a)/BAY)),d=(b-a)/n,F={i,ax,s,at,a,b,y0,y1:t.y1,n,d};
      FACES.push(F);
      for(let j=0;j<n;j++){
        const c=a+(j+.5)*d;
        if(HOLES.some(q=>q.ax==ax&&(Math.abs(q.a-at)<.03||Math.abs(q.b-at)<.03)&&q.y<t.y1&&q.y>=t.y0-.1&&Math.abs(q.c-c)<q.w+w+.7))continue;
        cut({kind:'niche',ax,c,w,a:s>0?at-1.3:at,b:s>0?at:at+1.3,y:t.y0+(i?.9:1.1),h,rise:w,s,i,j})
      }
    };
    const X=i<3?PORTAL.x:0;
    if(X){add('z',1,t.z1,X,t.x);add('z',1,t.z1,-t.x,-X)}else add('z',1,t.z1,-t.x,t.x);
    add('x',1,t.x,t.z0,t.z1);
    add('x',-1,-t.x,t.z0,t.z1);
    add('z',-1,t.z0,-t.x,t.x)
  }
  // the great arch: five rows of small blind arches on both sides, as at Ctesiphon
  for(const s of[-1,1])for(let j=0;j<5;j++)for(const x of[10.55,13.2])cut({kind:'niche',ax:'z',c:s*x,w:.78,a:PORTAL.z1-.9,b:PORTAL.z1,y:3.2+j*5.6,h:4,rise:.78,s:1,i:9,j})
}
plan();
// the two huge floors below: bays twice as wide, with tall niches
LOW.forEach((t,i)=>{
  const add=(ax,s,at,a,b)=>{
    const n=Math.round((b-a)/9.6),d=(b-a)/n,F={ax,s,at,a,b,y0:t.y0,y1:t.y1,n,d,i:5+i,big:1};
    FACES.push(F);
    for(let j=0;j<n;j++){
      const c=a+(j+.5)*d,h=9.2,y=i?-11.9:GL+1;
      if(ax=='z'&&s>0&&Math.abs(c)<24)continue;
      cut({kind:'niche',ax,c,w:2.7,a:s>0?at-1.7:at,b:s>0?at:at+1.7,y,h,rise:2.7,s,i:5+i,j})
    }
  };
  for(const s of[-1,1]){add('z',1,t.z1,s<0?-t.x:0,s<0?0:t.x);add('x',s,s*t.x,t.z0,t.z1)}
  add('z',-1,t.z0,-t.x,t.x)
});
// is there a door in this wall, within m of t along it, that starts below y?
const gateAt=(ax,at,t,y,m)=>HOLES.some(q=>q.kind=='door'&&q.ax==ax&&(Math.abs(q.a-at)<.03||Math.abs(q.b-at)<.03)&&q.y<y&&q.y>y-20&&Math.abs(q.c-t)<q.w+m);
function face(F){
  const{ax,s,at,a,b,y0,y1,n,d,i}=F;
  panel(ax,s,at,a,b,y0,y1);
  daisies(ax,s,at,a,b,y1-1.25,.95);
  // stepped pillars between the bays
  for(let j=0;j<=n;j++){
    const t=a+j*d,e=j==0||j==n;
    if(gateAt(ax,at,t,y1,.9))continue; // never in the middle of a doorway
    for(const[w,o,h]of[[1.7,.32,y1-y0-1.55],[.9,.62,y1-y0-2.3]]){
      const x=ax=='z'?t:at+s*o/2,z=ax=='z'?at+s*o/2:t,[W,D]=ax=='z'?[w,o+.1]:[o+.1,w];
      blk(k,W,h,D,x,y0+h/2,z,w>1?BRICK:PALE,0,0,0,.05,61)
    }
    const x=ax=='z'?t:at+s*.25,z=ax=='z'?at+s*.25:t;
    block(x,z,ax=='z'?1.5:.8,ax=='z'?.8:1.5,y0,y1-1.5)
  }
}
const LANT=['#ffb050','#ffc878'];
function niche(q){
  // the sides, a glazed back with a gold sun, and a rim
  tube(q);
  const s=q.s,back=s>0?q.a:q.b,front=s>0?q.b:q.a,g=new T.Shape;
  outline(q).forEach(([x,y],i)=>g[i?'lineTo':'moveTo'](x,y));
  g.closePath();
  const x=q.ax=='z'?q.c:back,z=q.ax=='z'?back:q.c,at=(o,u=0)=>q.ax=='z'?[q.c+u,back+s*o]:[back+s*o,q.c+u];
  put(k,new T.ShapeGeometry(g,1),q.i==9?DEEP:(q.j+q.i)%2?SKYB:BLUE,62,x,q.y,z,0,DIRS[q.ax+s]);
  flat(q.ax=='z'?[[q.c-q.w,q.a,q.c+q.w,q.b]]:[[q.a,q.c-q.w,q.b,q.c+q.w]],q.y);
  arch(q,q.ax,s,front,0,q.i==9?.2:.34,.105,q.i==9?YEL:WHITE);
  if(q.i==9)return;
  const[X,Z]=at(.55),r=hash(q.c*1.3,front+q.y);
  if(r<.3){
    // a bronze bowl with a light in it
    put(k,sweep([[0,0],[.3,0],[.12,.2],[.12,.8],[.5,1.1],[.55,1.25],[.4,1.2],[0,1.05]],0,TAU,small?7:12,{round:1}),GOLD,43,X,q.y,Z);
    K.shard(k,X,q.y+1.6,Z,.2,.95,0,0,EMBER);
    lamp(X,q.y+1.7,Z,3.2,r<.12?11:0,LANT[q.j&1],2.6)
  }else if(r<.8){
    put(k,sweep([[.3,0],[.5,.12],[.62,.7],[.7,.85],[.55,.85],[0,.7]],0,TAU,small?7:14,{round:1}),[YEL,DEEP,'#c8552f'][q.j%3],62,X,q.y,Z);
    const H=HUES[q.i];
    plant(['stag','vase','tuft','plate'][Math.floor(r*40)%4],X,q.y+.75,Z,.8,r<.5?H[q.j%5]:GREENS[q.j%5],q.ax+s)
  }
}
function doorway(q){
  tube(q);
  flat(q.ax=='z'?[[q.c-q.w,q.a,q.c+q.w,q.b]]:[[q.a,q.c-q.w,q.b,q.c+q.w]],q.y+.02,{c:q.win?YEL:DARK,kd:q.win?62:61});
  // a window has a gold rim and a sill on the inside too
  if(q.win){
    const e=FACES.some(F=>F.ax==q.ax&&Math.abs(q.a-F.at)<.03)?1:-1,at=e>0?q.b:q.a,m=at+e*.16;
    M.inside(k,()=>arch(q,q.ax,e,at,0,.3,.14,YEL));
    blk(k,...(q.ax=='z'?[q.w*2+1,.22,.5]:[.5,.22,q.w*2+1]),q.ax=='z'?q.c:m,q.y-.1,q.ax=='z'?m:q.c,BLUE,0,0,0,.05,62)
  }
  // a glazed frame wherever it comes out in the open
  for(const F of FACES)if(F.ax==q.ax&&q.y>=F.y0-.1&&q.y<F.y1&&(Math.abs(q.a-F.at)<.03||Math.abs(q.b-F.at)<.03)){
    arch(q,q.ax,F.s,F.at,0,q.win?.4:.5,.2,YEL);
    q.win?arch(q,q.ax,F.s,F.at,.4,.66,.12,BLUE):arch(q,q.ax,F.s,F.at,.5,.85,.135,BLUE,63);
    if(q.win){
      const m=F.at+F.s*.3;
      blk(k,...(q.ax=='z'?[q.w*2+1.3,.3,.9]:[.9,.3,q.w*2+1.3]),q.ax=='z'?q.c:m,q.y-.14,q.ax=='z'?m:q.c,PALE,0,0,0,.05,61);
      continue
    }
    const s=F.s,o=1.2,[x,z]=q.ax=='z'?[q.c,F.at+s*o]:[F.at+s*o,q.c];
    lamp(x,q.y+q.h+.4,z,3,10,EMBER,2)
  }
}
// every stair leans against the wall it climbs, starts on open paving and ends on a landing at a gap in the edge above.
// In front, then twice along the sides, then in front again up to the tree
const STAIRS=[];
for(const s of[-1,1]){
  STAIRS.push({x:s*48.7,z:48+1.9,ry:-s*PI/2,run:14.6,y0:BASE,y1:10,w:3.2,tier:0,ax:'z',sd:1,from:s*48.7,to:s*34.1});
  STAIRS.push({x:s*(41+1.9),z:-33,ry:0,run:15,y0:10,y1:19,w:3.2,tier:1,ax:'x',sd:s,from:-33,to:-18});
  STAIRS.push({x:s*(32+1.9),z:-26,ry:0,run:15,y0:19,y1:28,w:3.2,tier:2,ax:'x',sd:s,from:-26,to:-11});
  STAIRS.push({x:s*25.2,z:15+1.9,ry:-s*PI/2,run:11,y0:28,y1:36,w:3.2,tier:3,ax:'z',sd:1,from:s*25.2,to:s*14.2})
}
STAIRS.push({x:12.4,z:4+1.9,ry:-PI/2,run:10.8,y0:36,y1:TOP,w:3.2,tier:4,ax:'z',sd:1,from:12.4,to:1.6});
// where a stair arrives, the edge above is open: [tier whose edge it is, side, from, to]
const OPENINGS=[];
for(const q of STAIRS){
  if(q.front){OPENINGS.push([q.tier,'z1',q.x-2.6,q.x+2.6]);continue}
  const d=Math.sign(q.to-q.from),e=q.to+d*3.4;
  OPENINGS.push([q.tier,q.ax+q.sd,Math.min(q.to,e)-.4,Math.max(q.to,e)+.4])
}
// and where one starts, there is no bed
const foot=(tier,side)=>t=>STAIRS.some(q=>q.front&&side=='z1'&&q.tier==tier+1&&Math.abs(t-q.x)<q.w/2+2.2);
const gap=(tier,side)=>t=>OPENINGS.some(q=>q[0]==tier&&q[1]==side&&t>q[2]-1.6&&t<q[3]+1.6);
function stairs(q){
  on(frame(q.x,q.z,0,q.ry),()=>{
    M.flight(k,0,0,q.run,q.w,q.y0,q.y1-.015,q.front?[-1,1]:[]);
    if(q.front)return;
    // the landing at the top
    blk(k,q.w,q.y1-q.y0,3.4,0,(q.y0+q.y1)/2-.03,q.run+1.7,BRICK,0,0,0,.05,61);
    block(0,q.run+1.7,q.w,3.4,q.y0,q.y1)
  });
  if(q.front)return;
  // a low wall along the open side
  const L=Math.hypot(q.run,q.y1-q.y0),t=Math.atan2(q.y1-q.y0,q.run);
  on(frame(q.x,q.z,0,q.ry),()=>{
    const out=q.ax=='z'?(q.from>0?1:-1):-q.sd*-1,e=out*(q.w/2-.2);
    k.at(e,(q.y0+q.y1)/2+.62,q.run/2,0,()=>blk(k,.42,.8,L,0,0,0,BLUE,-t,0,0,.05,62));
    blk(k,.42,1.02,3.4,e,q.y1+.5,q.run+1.7,BLUE,0,0,0,.05,62);
    // solid all the way up, for you and for the corals beside it
    const c=C(q.ry),n=S(q.ry),far=q.run+3;
    note((X,Y,Z)=>{
      const x=X-q.x,z=Z-q.z,t=x*n+z*c;
      return t>0&&t<q.run&&Math.abs(x*c-z*n-e)<.3&&Math.abs(Y-q.y0-(q.y1-q.y0)*t/q.run-.6)<.6
    },q.x-far,q.x+far,q.z-far,q.z+far);
    block(e,q.run+1.7,.42,3.4,q.y1,q.y1+1)
  })
}
// the flat top of one floor, without what stands on it
function terraceTop(i){
  const t=TIERS[i],u=TIERS[i+1],P=PORTAL,e=.25;
  if(!u)return[...around([-t.x,t.z0,t.x,t.z1],GAP)];
  if(i<3)return[[-t.x,t.z0,t.x,u.z0+e],[-t.x,u.z0+e,-u.x+e,t.z1],[u.x-e,u.z0+e,t.x,t.z1],[-u.x+e,u.z1-e,-P.x+e,t.z1],[P.x-e,u.z1-e,u.x-e,t.z1],...(P.z0>u.z1?[[-P.x+e,u.z1-e,P.x-e,P.z0+e]]:[])];
  return[[-t.x,t.z0,t.x,u.z0+e],[-t.x,u.z1-e,t.x,t.z1],[-t.x,u.z0+e,-u.x+e,u.z1-e],[u.x-e,u.z0+e,t.x,u.z1-e]]
}
function edges(i){
  const t=TIERS[i],y=t.y1,P=PORTAL.x+.1,g=n=>gap(i,n),deep=i<4?4:2.2;
  if(i<3)for(const[a,b]of[[P,t.x],[-t.x,-P]]){
    parapet('z',1,t.z1,a,b,y,{skip:g('z1')});
    bed(i,'z',1,t.z1,a+(a>0?.6:4.9),b-(a>0?4.9:.6),y,q=>g('z1')(q)||foot(i,'z1')(q)||falls.some(f=>f.ry==0&&f.tier==i&&Math.abs(f.x-q)<2.6),deep)
  }
  else{parapet('z',1,t.z1,-t.x,t.x,y,{skip:g('z1')});if(i<4)bed(i,'z',1,t.z1,-t.x+4.9,t.x-4.9,y,q=>g('z1')(q)||foot(i,'z1')(q),deep)}
  for(const s of[-1,1]){parapet('x',s,s*t.x,t.z0,t.z1,y,{skip:g('x'+s)});if(i<4)bed(i,'x',s,s*t.x,t.z0+.6,t.z1-.6,y,q=>g('x'+s)(q)||falls.some(f=>f.tier==i&&f.ry==s*PI/2&&Math.abs(f.z-q)<2.6),deep)}
  parapet('z',-1,t.z0,-t.x,t.x,y,{skip:g('z-1')});
  if(i<4)bed(i,'z',-1,t.z0,-t.x+4.9,t.x-4.9,y,g('z-1'),deep)
}

/* ---------- sand that falls like water ---------- */
// from a gutter on every edge down into a basin on the next floor
const FALLX=28.6,FALLZ=5.4;
for(const s of[-1,1]){
  for(const i of[2,1,0]){const t=TIERS[i];falls.push({x:s*FALLX,y:t.y1+.5,z:t.z1+.35,ry:0,h:t.y1-(i?t.y0:BASE)+.1,w:2.4,out:1,tier:i,ax:'z',s:1})}
  for(const i of[3,2,1,0]){const t=TIERS[i];falls.push({x:s*(t.x+.35),y:t.y1+.5,z:FALLZ,ry:s*PI/2,h:t.y1-(i?t.y0:BASE)+.1,w:2.4,out:1,tier:i,ax:'x',s})}
  falls.push({x:s*11.9,y:32.4,z:PORTAL.z1+.9,ry:0,h:31,w:1.5,out:1.6,tier:9,ax:'z',s:1})
}
// from the paving of the great arch down to the sea floor
for(const s of[-1,1]){
  falls.push({x:s*17,y:BASE+.6,z:LOW[1].z1+.35,ry:0,h:14.2,w:5.4,out:1.3,tier:21,ax:'z',s:1},{x:s*17,y:-11.9,z:LOW[0].z1+.35,ry:0,h:14.6,w:6.4,out:1.6,tier:21,ax:'z',s:1});
  for(const x of[44,60])falls.push({x:s*x,y:x>50?-12:BASE+.5,z:x>50?LOW[0].z1+.35:LOW[1].z1+.35,ry:0,h:x>50?14.4:13.9,w:3,out:1.2,tier:21,ax:'z',s:1});
  for(const z of[FALLZ,-34,40]){
    const u=z==FALLZ;
    falls.push({x:s*(LOW[1].x+.35),y:BASE+.5,z,ry:s*PI/2,h:13.9,w:3,out:1.2,tier:21,ax:'x',s});
    if(!u)falls.push({x:s*(LOW[0].x+.35),y:-12,z:z+9,ry:s*PI/2,h:14.4,w:3,out:1.2,tier:21,ax:'x',s})
  }
}
const heap=(x,y,z,r,h)=>{
  const P=[];
  for(let i=0;i<=7;i++){const t=i/7;P.push([r*(1-t),h*(t*t*.6+t*.4)])}
  P[0][0]=r*1.01;
  P.push([0,h]);
  put(k,sweep(P,0,TAU,small?12:24,{round:1}),'#e9bd78',47,x,y,z)
};
// the sand in a basin: a funnel down to a drain, or, where a channel carries it on, a slope towards that
function funnel(W,D,y,on){
  if(on){
    const g=new T.PlaneGeometry(W+.2,D+.75,small?4:12,small?4:12),p=g.attributes.position;
    g.rotateX(-PI/2);
    for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);p.setY(i,.5*Math.exp(-(x*x*.5+(z+D*.2)*(z+D*.2)*1.6))-.2*ss(-D/2,D/2,z)+.03*S(z*5+3*S(x*2)))}
    g.computeVertexNormals();
    put(k,g,'#e9bd78',47,0,y-.02,.2);
    return
  }
  const R=.62,P=[];
  for(let i=0;i<=6;i++){const t=i/6;P.push([mix(1,R/(D/2),t),-.42*Math.pow(t,1.6)])}
  const g=sweep(P,0,TAU,small?16:36,{round:1}),p=g.attributes.position;
  for(let i=0;i<p.count;i++){
    // round at the drain, square at the rim
    const x=p.getX(i),z=p.getZ(i),r=Math.hypot(x,z)||1,m=mix(1,1/Math.max(Math.abs(x),Math.abs(z),.01)*r,ss(R/(D/2),1,r));
    const q=ss(R/(D/2),1,r);
    p.setXYZ(i,x*m*mix(D/2,W/2,q),p.getY(i),z*m*D/2)
  }
  g.computeVertexNormals();
  put(k,g,'#e9bd78',47,0,y,0);
  put(k,new T.CylinderGeometry(R+.02,R+.02,.04,small?12:24),'#1a1009',47,0,y-.5,0);
  k.add(new T.TorusGeometry(R,.09,6,small?14:28),GOLD,0,k.m(0,y-.4,0,PI/2),43);
  for(let i=-2;i<3;i++)k.st([i*.22,y-.4,-Math.sqrt(R*R-i*i*.05)],[i*.22,y-.4,Math.sqrt(R*R-i*i*.05)],.035,GOLD,4)
}
function gutter(f){
  if(f.tier==20)return; // the one in the hall falls into nothing: there is a door behind it
  /* where the sand lands: a glazed basin as wide as the fall. Where the next edge follows, it is open in front and a channel carries the
     sand on. Everywhere else the sand slides down a funnel into a drain with a bronze grate, and you see where it goes */
  const t=f.tier,y0=f.y-f.h-.6+.1,[dx,dz]=[S(f.ry),C(f.ry)],D=t==9?2.9:3.8,W=Math.max(D,f.w+1.5),next=TIERS[t-1];
  const bx=f.x+dx*(D/2-.13),bz=f.z+dz*(D/2-.13),z0=f.ax=='z';
  k.at(bx,0,bz,f.ry,()=>{
    for(const e of[-1,1]){blk(k,.42,1,D,e*(W/2-.21),y0+.5,0,DEEP,0,0,0,.06,62);blk(k,.6,.2,D+.2,e*(W/2-.21),y0+1.02,0,YEL,0,0,0,.05,62)}
    for(const e of next?[-1]:[-1,1]){blk(k,W-.8,1,.42,0,y0+.5,e*(D/2-.21),DEEP,0,0,0,.06,62);blk(k,W-1,.2,.6,0,y0+1.005,e*(D/2-.21),YEL,0,0,0,.05,62)}
    if(next){for(const e of[-1,1]){blk(k,(W-2.6)/2,1,.42,e*(W/2+1.3)/2,y0+.5,D/2-.21,DEEP,0,0,0,.06,62);blk(k,(W-2.6)/2-.2,.2,.6,e*(W/2+1.3)/2,y0+1.005,D/2-.21,YEL,0,0,0,.05,62)}}
    funnel(W-.7,D-.7,y0+.92,next)
  });
  for(const e of[-1,1])block(bx+dz*e*(W/2-.21),bz-dx*e*(W/2-.21),z0?.5:D,z0?D:.5,y0,y0+1.1);
  block(bx,bz,z0?W-.5:D-.4,z0?D-.4:W-.5,y0,y0+.45);
  if(t==9){
    // a lion's head high on the arch lets it out
    const q=PORTAL.z1;
    blk(k,2.5,1.5,1.5,f.x,f.y+.1,q+.35,YEL,0,0,0,.2,62);
    return
  }
  if(!next)return;
  const to=(t&&(f.ax=='z'?next.z1:next.x))-(f.ax=='z'?f.z:Math.abs(f.x))-D+.1,at=o=>[f.x+dx*o,f.z+dz*o],L=to;
  for(const e of[-1,1]){const[x,z]=at(D-.1+L/2);blk(k,...(f.ax=='z'?[.45,1.1,L+.5]:[L+.5,1.1,.45]),x+dz*e*1.45,y0+.5,z+dx*e*1.45,BLUE,0,0,0,.05,62)}
  {const[x,z]=at(D-.1+L/2);const g=new T.PlaneGeometry(2.6,L+.7);g.rotateX(-PI/2);put(k,g,'#e9bd78',47,x,y0+.72,z,0,f.ry);block(x,z,...(f.ax=='z'?[3.2,L]:[L,3.2]),y0,y0+.75)}
}

/* ---------- the great arch and the hall ---------- */
function portal(){
  const P=PORTAL;
  panel('z',1,P.z1,-P.x,P.x,P.y0,P.y1);
  // its sides, only where they stand in the open. Behind that are rooms and doors, and a wall there would cut them in two
  TIERS.slice(0,3).forEach((t,i)=>{for(const s of[-1,1])panel('x',s,s*P.x,t.z1-.02,P.z1,t.y0,t.y1)});
  for(const s of[-1,1])panel('x',s,s*P.x,P.z0,P.z1,TIERS[2].y1,P.y1);
  panel('z',-1,P.z0,-P.x,P.x,28,P.y1);
  flat([[-P.x,P.z0,P.x,P.z1]],P.y1);
  // rings round the arch
  arch(HALL,'z',1,P.z1,0,.55,.5,YEL);
  arch(HALL,'z',1,P.z1,.55,1.15,.36,BLUE,63);
  // a deep blue top with daisies, and merlons all round
  for(const[ax,s,at,a,b]of[['z',1,P.z1,-P.x,P.x],['x',1,P.x,P.z0,P.z1],['x',-1,-P.x,P.z0,P.z1],['z',-1,P.z0,-P.x,P.x]]){
    daisies(ax,s,at,a,b,P.y1-1.5,1.2,.1);
    parapet(ax,s,at,a,b,P.y1,{step:2.6,h:.6,skip:t=>ax=='x'&&(hash(Math.round(t),s)<.22||t>40&&t<44)})
  }
  for(let j=0;j<5;j++)for(const s of[-1,1])blk(k,5.2,.35,.6,s*11.95,2.4+j*5.6,P.z1+.12,j%2?YEL:DEEP,0,0,0,.05,62);
  for(const s of[-1,1]){blk(k,1.1,P.y1-P.y0-1.6,.7,s*(P.x-.35),(P.y0+P.y1)/2-.8,P.z1+.2,PALE,0,0,0,.06,61)}
  // green on its roof, and long weed down over its brow
  flat([[-P.x+1.6,P.z0+1.6,P.x-1.6,P.z1-1.6]],P.y1+.5,{c:'#5b4a35',kd:47});
  for(let i=0;i<13;i++){const x=-13.2+i*2.2,q=hash(i,71);if(Math.abs(Math.abs(x)-11.9)<1.2)continue;plant('drape',x,P.y1+.7,P.z1+.05,1.1+q*(Math.abs(x)<8?.75:1.5),GREENS[i%5],'z1',(q-.5)*.3)}
  for(const s of[-1,1])for(let i=0;i<9;i++)plant('drape',s*(P.x+.05),P.y1+.1,P.z0+2+i*3.4,1+hash(i,s+5)*.9,GREENS[(i+2)%5],'x'+s,s*PI/2);
  for(let i=0;i<34;i++){
    const x=(hash(i,81)-.5)*25,z=24.4+hash(i,82)*27,q=hash(i,83),c=HUES[3][i%5];
    plant(q<.28?'tree':q<.5?'plate':q<.7?'stag':q<.85?'tuft':'vase',x,P.y1+.45,z,.8+hash(i,84)*.6,q>=.7&&q<.85?GREENS[i%5]:c,'')
  }
}
// the long sides of the great arch: rows of blind arches, two hanging gardens on ledges, and a top that time has bitten
function flanks(){
  const P=PORTAL;
  for(const s of[-1,1]){
    const at=s*P.x,ledge=(z0,z1,y)=>{
      const m=(z0+z1)/2,l=z1-z0,x=at+s*1.2;
      blk(k,2.5,.6,l,x,y-.3,m,PALE,0,0,0,.08,61);
      blk(k,.4,.8,l,at+s*2.3,y+.3,m,BLUE,0,0,0,.05,62);
      flat([[Math.min(at,at+s*2.1),z0+.1,Math.max(at,at+s*2.1),z1-.1]],y+.42,{c:'#5b4a35',kd:47});
      block(x,m,2.5,l,y-.6,y+.55);
      for(let z=z0+.8;z<z1;z+=2.8){blk(k,1.7,.7,.7,at+s*.8,y-.92,z,PALE,0,0,0,.12,61);blk(k,.9,.7,.66,at+s*.42,y-1.55,z,PALE,0,0,0,.12,61)}
      const n=Math.round(l/1.15);
      for(let i=0;i<n;i++){
        const z=z0+.7+i*(l-1.4)/(n-1),q=hash(z,y+s),c=HUES[y>24?2:1][i%5];
        plant(q<.34?'tree':q<.56?'plate':q<.72?'stag':q<.84?'fan':'tuft',at+s*(1+.5*hash(i,y)),y+.38,z,.6+hash(y,z)*.55,q<.84?c:GREENS[i%5],'x'+s);
        if(i%2==0)plant('drape',at+s*2.45,y+.62,z,.7+q*.75,GREENS[(i>>1)%5],'x'+s,s*PI/2+(q-.5)*.2)
      }
    };
    const row=(z0,z1,n,y,h,w)=>{
      for(let i=0;i<n;i++){
        const q={ax:'x',c:z0+(i+.5)*(z1-z0)/n,w,y,h,rise:w},O=outline(q),g=new T.Shape;
        O.forEach(([a,b],j)=>g[j?'lineTo':'moveTo'](a,b));
        g.closePath();
        put(k,new T.ShapeGeometry(g,1),hash(i,y)<.3?DEEP:BLUE,62,at+s*.03,y,q.c,0,s*PI/2);
        arch(q,'x',s,at,0,.4,.45,PALE,61);
        arch(q,'x',s,at,.4,.62,.24,YEL);
        for(const e of[-1,1])blk(k,.5,h+2.2,.5,at+s*.2,y+h/2+.5,q.c+e*(z1-z0)/n/2,PALE,0,0,0,.08,61)
      }
      blk(k,.7,.4,z1-z0,at+s*.284,y-.2,(z0+z1)/2,YEL,0,0,0,.06,62)
    };
    row(48.8,53.8,1,3,4.6,1.45);
    row(39,53.8,3,11.4,5,1.5);
    row(28.8,53.8,5,20.6,4.2,1.5);
    ledge(39,53.8,18.9);
    ledge(29,53.8,27.2);
    // where the corner fell off, its bricks still lie on the terrace below
    K.rubble(k,s*18.5,42,small?4:11,3.2,1,10)
  }
}
/* ---------- the great stair, and the edges of the two huge floors ---------- */
const STAIR={w:20,z:[112,94,88,66],m:-12.5};
function greatStair(){
  const{w,z:[a,b,c,d],m}=STAIR,W=2.8,X=w/2+W/2;
  M.flight(k,0,a,b,w,GL,m);
  M.flight(k,0,c,d,w,m,BASE);
  blk(k,w-.04,.9,b-c+.5,0,m-.466,(b+c)/2,PALE,0,0,0,.05,61);
  block(0,(b+c)/2,w,b-c+.5,m-.9,m);
  // a strip of blue and gold up the middle, laid on the steps
  for(const[z0,z1,y0,y1]of[[a,b,GL,m],[c,d,m,BASE]]){
    const l=Math.hypot(z0-z1,y1-y0),t=Math.atan2(y1-y0,z0-z1);
    for(const[w,x,o,q]of[[4.4,0,.2,BLUE],[.36,2.3,.24,YEL],[.36,-2.3,.24,YEL]])blk(k,w,.3,l,x,(y0+y1)/2+o-.12,(z0+z1)/2,q,t,0,0,.04,62)
  }
  // walls on both sides that step down with it, with a garden running down their backs
  const top=z=>z>a?GL+1.4:z>b?mix(m,GL,(z-b)/(a-b))+1.6:z>c?m+1.6:mix(BASE,m,(z-d)/(c-d))+1.6,n=18,L=(a+2-d)/n;
  for(const s of[-1,1]){
    for(let i=0;i<n;i++){
      const z=d+(i+.5)*L,h=top(z-L/2),y0=GL-2,x=s*X;
      blk(k,W,h-y0,L+.02,x,(h+y0)/2,z,i%2?BRICK:PALE,0,0,0,.06,61);
      blk(k,W+.3,.36,L+.04,x,h-.1,z,BLUE,0,0,0,.05,62);
      block(x,z,W,L,y0,h);
      for(let j=0;j<3;j++){
        const q=hash(i*3+j,s+2),kd=q<.3?'tree':q<.52?'plate':q<.7?'stag':q<.82?'vase':'tuft';
        plant(kd,x+(hash(j,i)-.5)*1.5,h+.05,z+(j-1)*L*.33,.55+hash(i,j+s)*.45,kd=='tuft'?GREENS[i%5]:HUES[z<c?6:z<b?0:5][(i+j)%5],'')
      }
      plant('drape',s*(w/2+W+.03),h+.1,z,1+hash(i,s)*1.3,GREENS[i%5],'x'+s,s*PI/2);
      if(i%2)plant('drape',s*(w/2-.03),h+.1,z,.3,GREENS[(i+2)%5],'',-s*PI/2)
    }
    // bowls of fire where the stair rests, and at its foot
    for(const z of[a+3.4,(b+c)/2])K.brazier(k,s*(z>a?X+2.8:w/2-1.3),z>a?GL-.2:m,z,1.3,18,EMBER,3)
  }
}
function lowEdges(i){
  const t=LOW[i],y=t.y1,g=q=>Math.abs(q)<14.2,at=(z,x)=>falls.some(f=>f.tier==21&&Math.abs(f.y-y)<1.2&&(x?f.ax=='x'&&f.s==x&&Math.abs(f.z-z)<2.8:f.ax=='z'&&Math.abs(f.x-z)<(f.w+2.6)/2)),deep=i?4:5.4;
  for(const[a,b]of[[14.2,t.x],[-t.x,-14.2]]){
    parapet('z',1,t.z1,a,b,y,{});
    bed(5+i,'z',1,t.z1,a+(a>0?.6:deep+.9),b-(a>0?deep+.9:.6),y,q=>g(q)||at(q),deep)
  }
  for(const s of[-1,1]){parapet('x',s,s*t.x,t.z0,t.z1,y);bed(5+i,'x',s,s*t.x,t.z0+.6,t.z1-.6,y,q=>at(q,s),deep)}
  parapet('z',-1,t.z0,-t.x,t.x,y);
  bed(5+i,'z',-1,t.z0,-t.x+deep+.9,t.x-deep-.9,y,undefined,deep);
  // tall pillars and big corals further in, where the floor is wide
  if(!i)for(let j=0;j<(small?30:64);j++){
    const q=hash(j,91),e=j%4,s=e%2?1:-1,x=e<2?s*(70+hash(j,92)*3):(hash(j,93)-.5)*150,z=e<2?-66+hash(j,93)*136:s>0?72:-66-hash(j,92)*2;
    if(e>1&&s>0&&Math.abs(x)<24||falls.some(f=>f.tier==21&&f.y>0&&Math.hypot(f.x-x,f.z-z)<6))continue;
    plant(q<.42?'pillar':q<.72?'tree':q<.9?'plate':'fan',x,y+.3,z,q<.42?.8+q:1.1+q*.7,q<.42?GREENS[j%5]:HUES[j%2?5:0][j%5],'');
    turn2(x,y,z)
  }
}
// a round blue kerb for a tree that stands in the paving
const turn2=(x,y,z)=>{put(k,sweep([[1.25,-.05],[1.25,.42],[1.05,.5],[.95,.4],[0,.4]],0,TAU,small?8:16,{round:1}),BLUE,62,x,y,z);post(x,z,.4,y,y+4)};
function cellarShell(){
  const q=R.cellar;
  M.inside(k,()=>{
    // the well up to the hall
    const[x0,z0,x1,z1]=WELL;
    for(const[ax,s,at,a,b]of[['x',1,x0,z0,z1],['x',-1,x1,z0,z1],['z',1,z0,x0,x1],['z',-1,z1,x0,x1]])panel(ax,s,at,a,b,-6.4,BASE,{c:BLUE,kd:62,box:1});
    flat(around([-5,21,5,31],WELL),-6.38,{up:-1,c:BRICK});
    for(let z=q.a+4;z<q.b;z+=8)if(Math.abs(z-26)>4)for(const s of[-1,1])arch({...q,w:q.w-.5,h:q.h-.5,rise:q.rise-.5},'z',s,z,0,.6,.5,YEL)
  })
}
function hallShell(){
  const q=HALL;
  M.inside(k,()=>{
    tube(q,{arch:1});
    flat(around([-q.w,q.a,q.w,q.b],WELL),q.y+.004,{c:PALE,kd:61});
    for(const s of[-1,1]){
      blk(k,.5,1,6.2,s*2.95,q.y+.5,26,BLUE,0,0,0,.05,62);
      block(s*2.95,26,.5,6.2,q.y,q.y+1);
      blk(k,5.4,.96,.5,0,q.y+.48,26+s*2.85,BLUE,0,0,0,.05,62);
      block(0,26+s*2.85,5.4,.5,q.y,q.y+1)
    }
    for(const s of[-1,1])panel('x',-s,s*q.w,q.a,q.b,q.y,q.y+q.h-q.rise);
    panel('z',1,q.a,-q.w,q.w,q.y,q.y+q.h,{top:q});
    // the shaft: up to the hanging room, and from there into the open
    for(const[y0,y1]of[[24.6,28],[34.6,TOP]])for(const[ax,s,at]of[['x',1,GAP[0]],['x',-1,GAP[2]],['z',1,GAP[1]],['z',-1,GAP[3]]]){
      const c=ax=='x'?SHAFT.z:SHAFT.x;
      panel(ax,s,at,c-SHAFT.r,c+SHAFT.r,y0,y1,{c:BLUE,kd:62})
    }
    // upstairs doors open onto small balconies that look out over the hall
    for(const s of[-1,1])for(const[z,l]of[[27,2.3],[-14.35,1.6]]){
      const y=10,x=s*(q.w-1.1);
      blk(k,2.2,.4,l*2,x,y-.18,z,PALE,0,0,0,.06,61);block(x,z,2.2,l*2,y-.4,y+.02);
      for(const e of[-1,1]){blk(k,1.5,.5,.5,s*(q.w-.75),y-.62,z+e*(l-.5),YEL,0,0,0,.12,62);blk(k,.8,.5,.46,s*(q.w-.4),y-1.1,z+e*(l-.5),YEL,0,0,0,.12,62)}
      blk(k,.24,.8,l*2,s*(q.w-2.08),y+.42,z,BLUE,0,0,0,.05,62);blk(k,.36,.14,l*2+.1,s*(q.w-2.08),y+.87,z,YEL,0,0,0,.04,62);block(s*(q.w-2.08),z,.3,l*2,y,y+.95);
      for(const e of[-1,1]){if(e<0&&z<0)continue;const Z=z+e*(l-.12);blk(k,2,.8,.24,x,y+.42,Z,BLUE,0,0,0,.05,62);blk(k,2,.14,.36,x,y+.87,Z,YEL,0,0,0,.04,62);block(x,Z,2,.3,y,y+.95)}
      for(let i=0;i<3;i++)plant('drape',s*(q.w-2.24),y+.9,z+(i-1)*l*.6,.34+.1*hash(i,z),GREENS[(i+2)%5],'',-s*PI/2)
    }
    // glazed ribs over the hall, and a blue foot along the walls
    for(const z of[51,44.6,38.2,31.7,25,19,12.6,5.7,-.2,-12.6]){
      arch({...q,w:q.w-.42,h:q.h-.42,rise:q.rise-.42},'z',1,z,0,.5,.5,YEL);
      arch({...q,w:q.w-.42,h:q.h-.42,rise:q.rise-.42},'z',-1,z,0,.5,.5,YEL)
    }
    for(const[a,b,e]of[[GAP[0],0,1],[GAP[2],0,1]]){blk(k,.5,.9,SHAFT.r*2+1,a,25.1,SHAFT.z,YEL,0,0,0,.06,62)}
    for(const z of[GAP[1],GAP[3]])blk(k,SHAFT.r*2-.5,.86,.5,0,25.1,z,YEL,0,0,0,.06,62)
  })
}
// the bare walls of a room. What is in it comes from js/babylonrooms.js
const LOOKS={};
function shell(q){
  const o=LOOKS[q.id]||{},c=o.c||BRICK,z=q.ax=='z';
  M.inside(k,()=>{
    if(q.rise)tube(q,{c:o.top||c,arch:1});
    else flat(q.cut?around([q.a,q.c-q.w,q.b,q.c+q.w],GAP):[[q.a,q.c-q.w,q.b,q.c+q.w]],q.y+q.h,{up:-1,c:o.top||c});
    const f=z?[q.c-q.w,q.a,q.c+q.w,q.b]:[q.a,q.c-q.w,q.b,q.c+q.w];
    flat(q.cut?around(f,GAP):[f],q.y+.004,{c:o.floor||PALE,kd:o.fk||61,shift:o.fk==44?90:0});
    for(const s of[-1,1])panel(z?'x':'z',-s,q.c+s*q.w,q.a,q.b,q.y,q.y+q.h-q.rise,{c,kd:o.kd});
    for(const s of[-1,1])panel(q.ax,s,s>0?q.a:q.b,q.c-q.w,q.c+q.w,q.y,q.y+q.h,{top:q,c,kd:o.kd});
    // a daisy band where the arch begins
    if(q.rise)for(const s of[-1,1])daisies(z?'x':'z',-s,q.c+s*q.w,q.a,q.b,q.y+q.h-q.rise-.62,.6,.03)
  })
}

/* ---------- making it ---------- */
const wide=q=>[(q.ax=='z'?q.c:(q.a+q.b)/2),q.y+q.h/2,(q.ax=='z'?(q.a+q.b)/2:q.c)];
function*parts(low){
  small=!!low;
  M.size(small);
  green.length=0;
  turning.length=0;
  const step=function*(n,p,r,f,see){open(n,p,r,see);f();yield part};
  // what is solid: the mountain without its holes, asked eight metres at a time so only the holes nearby are looked at
  for(let a=-80;a<80;a+=8)for(let b=-72;b<80;b+=8){
    const L=HOLES.filter(q=>{const[x0,x1,z0,z1]=q.ax=='z'?[q.c-q.w,q.c+q.w,q.a,q.b]:[q.a,q.b,q.c-q.w,q.c+q.w];return x1>=a&&x0<=a+8&&z1>=b&&z0<=b+8});
    note((x,y,z)=>inMount(x,y,z)&&!inShaft(x,y,z)&&!inWell(x,y,z)&&!L.some(q=>inHole(q,x,y,z)),a+.01,a+7.99,b+.01,b+7.99)
  }
  for(const F of FACES){
    const m=(F.a+F.b)/2;
    yield*step('face',F.ax=='z'?[m,F.y0+4,F.at]:[F.at,F.y0+4,m],(F.b-F.a)/2+4,()=>{
      part.side=F.ax+F.s;
      face(F);
      for(const q of HOLES)if(q.kind=='niche'&&q.i==F.i&&q.ax==F.ax&&q.s==F.s&&(q.s>0?q.b:q.a)==F.at&&q.c>F.a&&q.c<F.b)niche(q)
    })
  }
  for(let i=0;i<5;i++)yield*step('terrace',[0,TIERS[i].y1,0],TIERS[i].x+12,()=>{flat(terraceTop(i),TIERS[i].y1);edges(i)});
  for(const i of[0,1])yield*step('huge floor',[0,LOW[i].y1,0],LOW[i].x+20,()=>{
    const t=LOW[i];
    flat(i?around([-t.x,t.z0,t.x,t.z1],[-49.7,-45.7,49.7,47.7]):around([-t.x,t.z0,t.x,t.z1],[-63.7,-59.7,63.7,65.7]),t.y1);
    lowEdges(i)
  });
  yield*step('great stair',[0,-12,94],30,greatStair);
  yield*step('cellar',[0,-15,20],38,cellarShell,60);
  yield*step('great arch',[0,18,38],26,()=>{portal();flanks();for(const q of HOLES)if(q.i==9)niche(q)});
  yield*step('hall',[0,12,18],38,hallShell);
  yield*step('doors',[0,14,0],60,()=>{for(const q of HOLES)if(q.kind=='door')doorway(q)},150);
  yield*step('stairs',[0,20,0],60,()=>STAIRS.forEach(stairs));
  yield*step('falls',[0,20,0],62,()=>falls.forEach(gutter));
  for(const q of Object.values(R))yield*step('room '+q.id,wide(q),16,()=>shell(q),46);
  for(const f of api.more)yield*f({kit:()=>k,part:()=>part,open,step,on,small});
  yield*makeRoom();
  api.made=true
}
/* what you are looking at, for the name on the screen: the gate, the street and every room have their own */
const NAMES={hall:'The great hall',pots:"The gardeners' workshop",beer:'The brewery and bakery',works:'The great screw',seeds:'The library of seeds',home:'The little green hills',bath:'The royal bath',
  grotto:'The golden tree',feast:'The supper room',scent:"The perfume maker's room",bed:"The queen's bedroom",stars:'The star room',young:'The seedling nursery',king:"The king's quiet office",cloud:'The hanging room',cellar:'The vaults'};
function nameAt(x,y,z){
  const[a,b]=toLocal(x,z),v=y-PLAN.y,q=HOLES.find(q=>q.kind=='room'&&inHole(q,a,v,b));
  if(q)return NAMES[q.id];
  if(Math.abs(a)<24&&Math.abs(b-PLAN.gate)<11)return'The Ishtar Gate';
  if(Math.abs(a)<16&&b>PLAN.gate&&b<PLAN.street+4)return'The Processional Way';
  if(harbor(a,b))return'The old harbor';
}
// how high the mountain reaches over a spot in the world, or -999: known at once, for the schools of fish (js/game/fish.js)
function mount(x,z){
  const[a,b]=toLocal(x,z);
  let y=-999;
  for(const q of[...LOW,...TIERS,PORTAL])if(inBox(q,a,q.y0+.01,b))y=Math.max(y,q.y1);
  return y+PLAN.y
}
const api={mount,ISLE,shoreAt,nameAt,PLAN,TIERS,HOLES,R,HALL,SHAFT,TOP,PORTAL,LOOKS,HUES,GREENS,ground,calm,tint,near,street,lush,solid,LOOP,LEN,loopD,loopAt,parts,toWorld,toLocal,guest,green,falls,quiet,turning,lamps:guest.lamps,plants:guest.plants,more:[],made:false,site:null,
  WELL,LOW,inner:[...TIERS,...LOW].map(q=>[-q.x+.5,q.x-.5,q.y0,q.y1-.5,q.z0+.5,q.z1-.5]).concat([[-PORTAL.x+.5,PORTAL.x-.5,PORTAL.y0,PORTAL.y1-.5,PORTAL.z0,PORTAL.z1-7]]),
  kit:{BASE,GL,BRICK,PALE,DARK,BLUE,DEEP,SKYB,WHITE,YEL,merlon,parapet,daisies,flat,plant,heap,outline,arch,DIRS,canal,panel,spot:(x,y,z)=>[x,y+PLAN.y-ground(...PLAN.at,0),z],bed0:(a,b)=>{
    const[x,z]=toWorld(a,b);
    return ground(x,z,0)-PLAN.y
  }}};
PLACES.list.babylon={
  name:'The Hanging Gardens',sub:'Nobody ever found them. They were looking on land',
  r:PLAN.r,h:92,at:PLAN.at,ry:PLAN.ry,
  own:1,secret:1,ground,reach:REACH,
  mk(){},
  finds:[]
};
return api
})();
