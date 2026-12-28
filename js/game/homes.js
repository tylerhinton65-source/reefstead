/* ---------- Living in a tower: rooms you can't walk through the walls of, and doors that slide open ----------
   One global: HOMES. A floor with inner walls has m.plan (js/homes.js draws them). It is chosen with the floor's use, saved last in the
   piece, and optional. SKY asks `hit` for walking and for furniture. The doors are never locked: they open for you and the colonists. */
const HOMES=(()=>{
const{PLANS,GAP,THICK,turn,leaves}=HOMEKIT,NEARBY=16;
// which plan a use has in each building: [use][building]. '' where it does not fit
const FOR={flats:{wide:'flats',oval:'suites'}};
const planOf=(t,use)=>FOR[use]?.[t]||'',planned=use=>!!FOR[use],may=(t,plan)=>Object.values(FOR).some(q=>q[t]==plan);
// is this spot, in the building's own space, inside a wall or closer than pad to one?
function hit(m,u,v,pad){
  const P=PLANS[m.plan];
  if(!P)return false;
  const n=Math.floor(((Math.atan2(u,v)+PI*2)%(PI*2))/(PI/2))%4,[x,z]=P.mirror?[Math.abs(u),Math.abs(v)]:turn((4-n)%4,u,v),w=THICK/2+pad;
  return P.walls.some(([a,b,c,d,door])=>{
    const l=Math.hypot(c-a,d-b),e=(c-a)/l,f=(d-b)/l,t=(x-a)*e+(z-b)*f,q=(x-a)*f-(z-b)*e;
    if(Math.abs(q)>w||t<-w||t>l+w)return false;
    return door==null||Math.abs(t-door)>GAP/2-pad
  })
}

// is there a wall or a column between two spots on the same floor? So nobody uses a bed from the room next door
function between(x,z,X,Z,y){
  const m=cellAt(x,y+.3,z)?.m;
  if(!m||!PLANS[m.plan]&&!m.posts)return false;
  const n=Math.ceil(Math.hypot(X-x,Z-z)/.1);
  for(let i=1;i<n;i++){
    const[u,v]=SKY.own(m,mix(x,X,i/n),mix(z,Z,i/n));
    if(hit(m,u,v,0)||SKY.post(m,u,v,.2))return true
  }
  return false
}

/* ---- what stands in each apartment: [what, x, z, turn, height on a wall] in the first quarter ---- */
const H=PI/2;
const HOME=n=>[
  // the hallway outside
  ['artw',1.08,5,-H,1.75],['artm',1.08,10.3,-H,1.75],['artc',4.9,1.08,PI,1.75],['art',10.2,1.08,PI,1.75],
  // the big bedroom, its head to the hallway wall
  ['bunk',2.42,8.5,H],['nights',1.55,7.35,H],['nights',1.55,9.65,H],['rug',3.4,8.5,H],['locker',2.3,6.53,0],['monst',5,9.9,0],['art',1.32,8.5,H,1.75],
  // the bathroom
  ['shower',1.86,5.54,0],['wc',3.05,4.14,0],['basin',1.54,4.25,H],['towels',2.95,5.9,PI],
  // the kitchen along the wall, and a table
  ['kitchen',4.15,1.72,0],['table',6.05,3.32,H],
  // the living room, looking out
  ['sofa',8.15,6.2,0],['rug2',7.45,7.5,0],['coffee',7.6,7.5,0],['tv',5.98,8.1,H],['lampf',6.02,9.4,0],['snake',9.75,6.02,0],['artw',8.15,5.72,0,1.75],
  // the second bedroom: for two children, or for one with a desk
  ...n%2?[['twin',7.45,2.38,0],['twin',9.6,2.38,0],['nights',8.52,1.55,0],['rug',9,3.9,0],['shelf',8.2,5.33,PI],['fern',10.3,4.9,0]]
    :[['desk',7.75,1.95,0],['nights',9.5,1.55,0],['bunk',10.55,2.38,0],['rug2',8.7,3.9,0],['shelf',9,5.33,PI],['snake',10.5,4.8,0],['artp',6.92,3.1,H,1.75]]
];
// the bigger homes of the apartment tower
const SUITE=n=>[
  // the hallway
  ['artw',1.08,5,-H,1.75],['artm',1.08,9.8,-H,1.75],['artc',5.2,1.08,PI,1.75],['art',9.9,1.08,PI,1.75],['artp',14.4,1.08,PI,1.75],
  // the first bedroom, for one or for two children
  ...n%2?[['twin',2.32,7.25,H],['twin',2.32,9.45,H],['nights',1.55,8.35,H],['rug',4.2,8.7,H],['snake',5,10.2,0],['artp',1.32,8.7,H,1.75]]
    :[['bunk',2.42,8.5,H],['nights',1.55,7.35,H],['nights',1.55,9.65,H],['rug',3.4,8.5,H],['locker',2.3,6.53,0],['monst',5,10.1,0],['art',1.32,8.5,H,1.75]],
  // its bathroom
  ['shower',1.86,5.54,0],['wc',3.05,4.14,0],['basin',1.54,4.25,H],['towels',2.95,5.9,PI],
  // the kitchen, and a table for six
  ['kitchen',4.6,1.72,0],['kfrid',6.6,1.7,0],['ltable',6.95,4.25,0],
  // the living room, looking out
  ['sofa',8.4,8.95,PI],['rug2',8.4,7.7,0],['coffee',8.4,7.75,0],['armch',6.45,7.7,H],['lampf',6.05,9.4,0],['palm',10.4,8.3,0],['artw',10,4.02,0,1.75],
  // a corner by the glass to work or read in
  ['desk',12.35,6.75,0],['snake',13.65,6.5,0],
  // the big bedroom with its own bathroom
  ['bunk',14.05,2.38,0],['nights',12.95,1.55,0],['nights',15.15,1.55,0],['rug',14.05,3.7,0],['locker',13.4,5.68,PI],['fern',14.7,4.7,0],['artc',11.32,5.75,H,1.75],
  ['shower',9.25,1.86,0],['wc',9.35,3.2,H],['basin',10.45,1.55,0]
];
const LISTS={flats:HOME,suites:SUITE};
// everything on the floor, in the building's own space
const things=(plan='flats')=>[0,1,2,3].flatMap(n=>LISTS[plan](n).map(([t,x,z,r,y])=>{
  const to=(a,b)=>turn(n,a,b,PLANS[plan]),[a,b]=to(Math.sin(r),Math.cos(r));
  return[t,...to(x,z),Math.atan2(a,b),y||0]
}));

/* ---- the doors: only those close to you are really there ---- */
const POOL=[],SIZE=26;
let kinds=null,wait=0,L=[];
function make(){
  kinds=[GAP,GAP/2+.01].map(w=>{const k=new Kit;HOMEKIT.leaf(k,w,w<GAP);return kitB(k)});
  for(let i=0;i<SIZE;i++){
    const g=new T.Group,two=kinds.map(B=>build(B));
    g.add(...two);
    g.visible=false;
    scene.add(g);
    POOL.push({g,two})
  }
}
// where the doors of a floor are in the world. Kept on the piece until it moves
function doorsOf(m){
  const j=[m.plan,m.i,m.k,m.l,m.y0,m.r].join();
  if(m.flat&&m.flat.j==j)return m.flat.L;
  const y=m.y0+m.l*LV,to=(x,z)=>SKY.world(m,x,z),[X,Z]=SKY.mid(m);
  m.flat={j,L:leaves(m.plan).map(d=>{
    const[x,z]=to(d.x,d.z),[a,b]=to(d.dx,d.dz),[u,v]=to(...d.mid);
    return{x,z,y,dx:a-X,dz:b-Z,u,v,a:d.a+(m.r%2?H:0)+(d.turn?PI:0),half:d.half,o:0}
  })};
  return m.flat.L
}
function step(dt){
  const p=D.p;
  if((wait-=dt)<=0){
    wait=.2;
    L=[];
    for(const m of base.m)if(PLANS[m.plan]&&Math.abs(m.y0+m.l*LV+1.5-p.y)<9&&Math.hypot(m.g.position.x-p.x,m.g.position.z-p.z)<NEARBY+13)
      for(const d of doorsOf(m))if(Math.hypot(d.u-p.x,d.v-p.z)<NEARBY)L.push(d);
    if(L.length&&!kinds)make();
    const far=d=>Math.hypot(d.u-p.x,d.v-p.z)+Math.abs(d.y+1.5-p.y)*2;
    L.sort((a,b)=>far(a)-far(b));
    L.length=Math.min(L.length,SIZE)
  }
  POOL.forEach((q,i)=>{
    const d=L[i];
    q.g.visible=!!d;
    q.g.userData.flatDoor=d;
    if(!d)return;
    const me=D.dry&&Math.abs(D.feet-d.y)<1&&Math.hypot(p.x-d.u,p.z-d.v)<1.7,
      go=me||COLONY.L.some(c=>c.p&&!c.out&&Math.abs(c.p.y-d.y)<1&&Math.hypot(c.p.x-d.u,c.p.z-d.v)<1.4);
    d.o=clamp(d.o+(go?1:-1)*dt*2.6,0,1);
    const e=d.o*d.o*(3-2*d.o);
    q.two[0].visible=!d.half;
    q.two[1].visible=d.half;
    q.g.position.set(d.x+d.dx*e,d.y,d.z+d.dz*e);
    q.g.rotation.y=d.a
  })
}
return{planOf,planned,may,hit,between,things,step}
})();
