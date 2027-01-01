/* ---------- A finished city to look at, film and walk through ----------
   Dev mode only: "Open the finished city" in the pause menu. It is an ordinary game made of ordinary pieces, under a name and key of
   its own, so no other save is touched. The plan below is squares and floors; how high everything stands is measured on the sea floor
   when it opens, so it still fits after the ground changes. Everything goes through the same functions as building by hand. */
const SHOWCASE=(()=>{
const NAME='Finished city';
/* Each town is one group of pieces that share a height: [piece, i, k, floor, turn, walls]. `up` lists the floors of a tower. */
const run=(a,b,k,l=0)=>Array.from({length:b-a+1},(_,n)=>['hall',a+n,k,l,1]);
const down=(i,a,b,l=0)=>Array.from({length:b-a+1},(_,n)=>['hall',i,a+n,l,0]);
const over=(a,b,k,l)=>Array.from({length:b-a+1},(_,n)=>['bridge',a+n,k,l,1]);
const up=(t,i,k,n,r=0,from=0)=>Array.from({length:n},(_,l)=>[t,i,k,l+from,r]);
const TOWNS=[
  [
    ['grand',-8,2,0,0],
    // east: the tall round tower, the dock behind it and the station
    ...run(-3,-2,4),...over(-3,-2,4,1),...up('twist',-1,3,6),
    ...run(2,3,4),['quay',4,3,0,1],
    ...down(0,6,7),['stop',0,8,0,0],
    // and through the station to a tower on long legs, where the reef drops away
    ...run(1,4,10),...up('round',5,9,3),
    // north: the spire, the highest of all, and a smaller tower joined to it in the air
    ...down(-6,0,1),...up('spire',-7,-3,8),
    ...run(-11,-8,-2),...over(-11,-8,-2,2),...up('round',-14,-3,4),
    // north-east: homes with balconies, and the longest skybridge of all from there to the spire
    ...up('oval',1,-4,5),...over(-4,0,-2,3),
    // west: shops, a movie theater and four apartments under two garden terraces, homes on top, and a bridge north on the second floor
    ...run(-10,-9,4),...over(-10,-9,4,1),...up('wide',-15,2,3),...up('long',-14,3,3,0,3),...up('round',-14,3,2,0,6),
    ...down(-13,0,1,1).map(([,...q])=>['bridge',...q]),
    // south: offices and shops between two farm domes
    ...down(-6,7,8),...up('long',-8,9,2),
    ...run(-10,-9,10),['bigdome',-13,9,0,0],
    ...run(-4,-3,10),['farmdome',-2,10,0,0]
  ],
  // a small place to the north, by the rocks
  [...up('round',1,-11,2),...run(-1,0,-10),['stop',-2,-11,0,0]],
  // the square in front of the offices ends at the pyramid
  [['pyr',-4,17,0,0]]
];
// where each town has its door to the sea, besides the dock's
const WAY=['-4,10,2','3,-10,1','-2,17,2'];
// what each floor is for, from the ground up, by the corner of its building
const FILL={
  '-1,3':['canteen','gym','lounge','homes','homes','bar'],
  '-7,-3':['lounge','office','office','homes','homes','lounge','homes','bar'],
  '-14,-3':['garden','pool','lounge','bunks'],
  '1,-4':['canteen','flats','flats','pool','lounge'],
  '-15,2':['shops','cinema','flats'],
  '-14,3':[,,,'canteen','office','homes','lounge','bar'],
  '-8,9':['canteen','office'],
  '5,9':['lounge','bunks','bar'],
  '1,-11':['garden','lounge']
};
// floors with other windows than they start with
const PANES={
  '-1,3':[,'port',,'tall','tall'],
  '-7,-3':[,'port','port','tall','tall',,'tall'],
  '-14,-3':[,'port',,'tall'],
  '1,-4':[,'tall','tall','port'],
  '-15,2':[,'port','tall'],
  '-14,3':[,,,,'tall','tall'],
  '-8,9':[,'tall'],
  '5,9':[,'tall']
};
// a few turbines, out where the current is strong. [x, z]
const TURBINES=[[-96,-14],[-98,6],[-96,26],[-52,-36],[-34,-40],[-70,-38],[40,-22]];
// things on the sand: [what, x, z, turn]
const SAND=[
  ['lampo',-16,31,0],['lampo',-44,31,0],['lampo',-16,9,3.1],['lampo',-44,9,3.1],['lampo',-48,36,1.5],['lampo',-10,38,-1.5],['lampo',10,34,-1.5],
  ['lampp',-22,36,0],['lampp',-26,38,0],['lampp',-34,38,0],['lampp',-38,36,0],
  ['gpot',-20,35,0],['gpot',-40,35,0],['gbed',-14,28,1.2],['gbed',-46,28,-1.2],['gbed',-46,12,1.2],
  ['flood',-30,37,0],['flood',-12,-6,-1.2],['flood',-48,4,1.2],
  // air for each town, and water
  ['oxygen',-46,2,1.5],['oxygen',-46,34,1.5],['oxygen',18,55,1.5],['oxygen',-2,-38,0],['filter',-50,34,1.5],['filter',-49,2,1.5],
  // air for everybody and some to spare, each one beside its neighbor (Tyler, Dec 28 2026)
  ['oxygen',-46,4.6,1.5],['oxygen',-46,36.6,1.5],['oxygen',18,57.6,1.5],['oxygen',-4.6,-38,0],['filter',18,52.4,1.5],['batbig',18,62,1.5],
  ['billt',14,6,.6],['bill',-26,64,-.8],['tvt',-50,-28,0],
  // the square: a fountain, with Jerry and you on either side, and the giant from Atlantis behind the city
  ['mfount',-10,69,0],['mjerry',-21,73,2.5],['mdiver',1,73,-2.5],['mbill',14,80,-.9],['mwhale',-40,82,.6],['mpos',-84,-34,.35]
];
/* where you start: swimming in front of the city, looking at the dome */
const EYE_AT=[-72,26,80],LOOK=[-24,12,6];
const HOME={id:'city',name:NAME,TOWNS,WAY,FILL,PANES,TURBINES,SAND,eye:EYE_AT,look:LOOK,time:.42,people:COLONY.MOST};
// every ready-made city. A new one is a file of its own that calls add (js/game/embercity.js)
const PLANS={city:HOME};
let busy=false;

const seat=(m,f)=>{
  let y=-1e9;
  for(const[i,k]of f)y=Math.max(y,LEVEL.seat(i,k)[0]);
  return y
};
const squares=m=>[...cellsOf(m),...(m.t=='quay'?QUAY.slip(m):[])];
const walls=m=>{
  if(m.t=='stop')return MONO.doors(m.t,m);
  if(m.t=='quay')return QUAY.doors(m);
  if(SKYP(m.t))return SKY.walls(m);
  const w={};
  if(!HALL(m.t))for(const[i,k]of cellsOf(m))for(let d=0;d<4;d++)w[i+','+k+','+d]='pano';
  return w
};
// a thing on the sand, if nothing is there already
function put(t,x,z,r){
  const e=ITEMS[t],R=Math.max(e.w,e.d)/2;
  let y=1e9;
  for(let a=0;a<8;a++)y=Math.min(y,H(x+Math.sin(a*PI/4)*R*.7,z+Math.cos(a*PI/4)*R*.7));
  if(baseSolid(x,y+1,z,R*.7))return;
  addItem({t,x,z,y,r,out:1})
}
function build(skip,C=HOME){
  const{TOWNS,WAY,FILL,PANES,TURBINES,SAND}=C;
  for(const[P,way]of TOWNS.map((P,i)=>[P,WAY[i]])){
    const L=P.map(([t,i,k,l,r])=>({t,i,k,l,r,y0:0,w:{}})),y0=Math.max(...L.filter(m=>!m.l).map(m=>seat(m,squares(m))))+1.3;
    for(const m of L){
      m.y0=y0;
      m.w=walls(m);
      base.m.push(m)
    }
    if(way)L.find(m=>cellsOf(m).some(([i,k])=>way.startsWith(i+','+k+','))).w[way]='hatch'
  }
  refreshBase();
  // the elevators, the great tree and the hanging plants
  for(const m of base.m.filter(m=>SKYP(m.t)&&!m.main))SKY.furnish(m);
  for(const m of base.m.filter(m=>!m.of&&!m.main)){
    const f=FILL[m.i+','+m.k];
    if(m.t=='grand')SKY.fill(m,undefined,1);else if(f&&SKYP(m.t))SKY.fill(m,f[m.l],1);
    if(PANES[m.i+','+m.k]?.[m.l])m.glass=PANES[m.i+','+m.k][m.l];
    if(DOME(m.t))SUPPORT.furnish(m,1);
    if(PIECES[m.t].kit)TOWN.furnish(m)
  }
  refreshBase();
  // every floor brings its own power, so the city shines without a forest of turbines in the picture
  for(const q of[...base.m,...base.it])q.old=POWER.uses(q.t);
  for(const m of base.m)m.o2=1;
  for(const[x,z]of TURBINES)if(!blockedAt(x,z))addB('turbine',x,z,0,0,false);
  for(const q of SAND)if(!skip||!skip.includes(q[0]))put(...q);
  MONO.link();
  QUAY.link();
  // the trains: one station in the city and one in the north
  const S=base.m.filter(m=>m.t=='stop').map(m=>m.b);
  if(S[1])addL(S[0],S[1]);
  if(C.more)C.more();
  POWER.keep()
}
const blockedAt=(x,z)=>base.m.some(m=>squares(m).some(([i,k])=>Math.hypot(i*CE-x,k*CE-z)<7));
function view(C=HOME){
  const E=C.eye,L=C.look;
  if(ride)stopRide();
  if(D.sub)leaveSub();
  if(!D.on)diveIn();
  if(D.in)podOut();
  D.dry=false;
  D.p.set(...E);
  D.v.set(0,0,0);
  D.yaw=Math.atan2(E[0]-L[0],E[2]-L[2]);
  D.pit=C.pit??-.16;
  D.cruise=false
}
/* The plan above changes as the game grows, and nobody should have to know. Every city remembers which plan it was built from (`plan`)
   and what stood in it that day (`sum`), in G.show. `age` says how a save compares:
   0 not a finished city, or the newest one. 1 older and nothing changed: it is built anew in the same save. 2 older, from before cities
   remembered this: "Continue" builds a new one beside it, once. 3 older, with your own changes: it is never touched, only told about. */
const hash=s=>{
  let h=7;
  for(let i=0;i<s.length;i++)h=h*31+s.charCodeAt(i)|0;
  return h
};
// the furniture of each kind of floor counts too
const planOf=C=>hash(JSON.stringify([C.TOWNS,C.WAY,C.FILL,C.PANES,C.TURBINES,C.SAND,SKY.THEME,HOMES.things('flats'),HOMES.things('suites')]));
HOME.plan=planOf(HOME);
function add(C){
  C.plan=planOf(C);
  PLANS[C.id]=C
}
// which ready-made city a save is: G.show.id, the first one when it has none
const which=s=>PLANS[s.city&&s.city.id]||HOME;
const sum=s=>hash(JSON.stringify([
  s.base.m.map(m=>[...m.slice(0,4),...m.slice(5,6),Object.entries(m[6]).sort(),m.slice(7)]),
  s.base.it.map(q=>[q[0],Math.round(q[1]*10),Math.round(q[3]*10),q[9]||0]).sort(),
  s.base.f.length,s.b.map(b=>b[0]),s.l
]));
function age(s){
  if(!s||s.point||!s.story||!s.base||!s.base.m)return 0;
  if(!s.city)return /^Finished city/.test(s.name||'')&&s.base.m.some(m=>m[0]=='spire')?2:0;
  return s.city.plan==which(s).plan?0:sum(s)==s.city.sum?1:3
}
// what you found and carried goes along when a city is built anew
const KEEP=['pl','lt','wl','inv','gd','best','res','told','told3','hello','kit','tree'];
function renew(k,s){
  const old={};
  for(const q of KEEP)if(s[q]!==undefined)old[q]=s[q];
  open(old,k,s.name,which(s));
  say('The finished city has been rebuilt with everything new')
}
/* A city with your own changes keeps them, so it misses what the plan got since. Too little air for its people would leave it with a red
   warning forever: it gets the plan's machines and turbines it lacks, once, and nothing of yours is touched */
const MACHINES=['oxygen','filter','battery','batbig'];
function help(C){
  if(!G.show||G.show.help)return false;
  POWER.wire();
  if(!POWER.bases.some(h=>{const a=SUPPORT.air(h);return!a.free&&a.make<a.use}))return false;
  G.show={...G.show,help:1};
  const n=base.it.length+city.b.length,free=(L,x,z,r)=>!L.some(q=>Math.hypot(q.x-x,q.z-z)<r);
  for(const[x,z]of C.TURBINES)if(!blockedAt(x,z)&&free(city.b,x,z,6)&&free(base.it.filter(q=>q.out),x,z,3))addB('turbine',x,z,0,0,false);
  for(const q of C.SAND)if(MACHINES.includes(q[0])&&free(base.it.filter(o=>o.out),q[1],q[2],1.5)&&free(city.b,q[1],q[2],4))put(...q);
  POWER.keep();
  return base.it.length+city.b.length>n
}
function offer(s){
  const C=which(s);
  say(help(C)?'Your city got more oxygen generators and power. There is also a newer version of it'
    :'There is a newer version of this city. This one stays as it is',()=>open({},undefined,undefined,C),'Open it')
}
function open(old={},key,name,C=HOME){
  if(busy)return;
  busy=true;
  SAVES.fresh({
    v:1,story:1,boat:1,time:C.time,best:0,b:[],l:[],told:1,told3:1,hello:1,kit:1,ox:1,pw:{v:1},
    base:{m:[],f:[],it:[],food:200},co:{v:2,tot:Array(C.people).fill(0)},
    ...old,res:{iron:9999,sand:9999,copper:9999,glass:9999,pearl:9999,silk:9999} // enough to furnish it all
  },name||C.name,key);
  try{
    build(null,C);
    if(old.res)Object.assign(G.res,{glass:200,pearl:200,silk:200},old.res);
    after();
    view(C);
    G.show={plan:C.plan,sum:sum(dump()),...(C==HOME?{}:{id:C.id})};
    save();
    say('This city is a game of its own. Your other games are in Saved games')
  }finally{busy=false}
}
// the finished city on the screen without a save, for shots.js. Whoever calls this puts the player's own game back
function stage(time,skip,C=HOME){
  load({v:1,story:1,time,best:0,b:[],l:[],told:1,told3:1,hello:1,kit:1,ox:1,pw:{v:1},
    base:{m:[],f:[],it:[],food:200},co:{v:2,tot:Array(C.people).fill(0)},
    res:{iron:9999,sand:9999,copper:9999,glass:9999,pearl:9999,silk:9999}}); // without it the rooms stay empty unless dev mode is on
  build(skip,C);
  refreshBase();
  tidyDecor();
  ores.draw()
}
return{add,PLANS,age,renew,offer,open,build,put,view,stage,TOWNS,NAME}
})();
