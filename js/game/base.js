/* ---------- Your base: rooms on a 5 x 5 grid, 3.6 a storey, dry inside ---------- */
const {PIECES,WALLS,ITEMS,CROPS,buildModule,hallShape,foundation}=ROOMS,CE=5,LV=3.6,DX=[0,1,0,-1,0],DZ=[1,0,-1,0,0],EYE=1.62;
const base={m:[],f:[],it:[],food:0};let cm=new Map,fm=new Map,y0s=[],bp=null,tab='city';
Object.assign(COST,{
  found:[6,0,0],
  hall:[5,6,0],
  bridge:[12,18,0],
  turn:[5,6,0],
  ramp:[9,12,0],
  roomS:[8,6,1],
  roomM:[12,9,2],
  roomL:[21,15,3],
  // the domes a new game builds with (js/domes.js)
  domeS:[6,5,1],
  domeM:[9,8,1],
  domeC:[9,8,1],
  domeL:[21,20,3],
  domeF:[9,12,2],
  hatch:[3,2,0],
  pano:[0,1,0], // a window is cheap, so people build a lot of them (Tyler, Jan 1 2027)
  win:[0,1,0],
  solid:[0,0,0], // free: rooms come with solid walls, and you choose where the doors go
  stairs:[8,0,0],
  ladder:[3,0,0],
  bedgrow:[2,3,0],
  plot:[6,6,1],
  filter:[5,3,3],
  tidefilter:[7,5,3],
  oxygen:[6,2,3],
  heater:[6,2,4],
  heatbig:[24,10,14],
  aid:[4,2,2],
  farmdome:[9,12,2],
  stop:[30,22,5],
  plat:[0,0,0],
  quay:[21,12,7],
  round:[24,24,3],
  long:[42,42,4],
  wide:[70,78,8],
  oval:[96,100,10],
  twist:[39,48,4],
  spire:[30,42,4],
  grand:[80,105,12],
  grand1:[0,0,0],
  grand2:[0,0,0],
  lift:[6,3,3],
  lift0:[0,0,0],
  bigtree:[0,0,0],
  vines:[0,0,0],
  bigdome:[28,36,5],
  domebed:[0,0,0],
  domebedbig:[0,0,0],
  archbed:[0,0,0],
  archbed2:[0,0,0],
  archbedbig:[0,0,0],
  archbedbig2:[0,0,0],
  dometree:[0,0,0],
  bunk:[2,1,0],
  sofa:[2,1,0],
  table:[2,1,0],
  kitchen:[4,2,2],
  desk:[2,1,2],
  shelf:[2,0,0],
  locker:[3,0,0],
  tank:[1,6,1],
  lampf:[1,1,1],
  rug:[0,2,0],
  plantp:[1,2,0],
  art:[1,1,0],
  workbench:[8,3,3],
  fountain1:[1,0,1],
  battery:[6,3,4],
  batbig:[28,16,14],
  pylon:[3,0,1],
  ...FURNITURE.COST,
  ...TRINKETS.COST,
  ...VENUES.COST,
  ...YARD.COST,
  ...MONUMENTKIT.COST
});
// one line per short list. Which shelf of the build menu each is on is in GROUPS (js/game/catalog.js)
const TABS={
  city:['City'],
  tools:['Tools','multi','workbench'],
  rooms:['Rooms','domeS','domeM','domeC','domeL','roomS','roomM','roomL','depotS','depot','found'],
  join:['Corridors, doors and stairs','hall','turn','ramp','bridge','hatch','stairs','ladder','lift'],
  walls:['Walls and windows','pano','win','solid'],
  tall:['Towers and dome','round','long','wide','oval','twist','spire','grand','lift'],
  power:['Power','turbine','solar','solarbig','geo','battery','batbig','pylon'],
  bell:['Arrivals','pad'],
  farm:['Life support','oxygen','filter','fountain1','tidefilter','heater','heatbig','aid','domeF','farmdome','bigdome','plotq','plotsq','bedgrow','potgrow','ftree','seaplot','foodbox'],
  ...VENUES.TABS,
  ...FURNITURE.TABS,
  ...TRINKETS.TABS,
  ...YARD.TABS,
  ...MONUMENTKIT.TABS,
  mine:['Mining','mine'],
  travel:['Travel','stop','quay']
};
const PN=t=>TYPES[t]?TYPES[t].name:(PIECES[t]||WALLS[t]||ITEMS[t]).n,mLeaf=wet(std({side:T.DoubleSide,envMapIntensity:.4}),{sway:.006});
const key=(i,k,l)=>i+','+k+','+l,dims=(t,r)=>r%2?[PIECES[t].d,PIECES[t].w]:[PIECES[t].w,PIECES[t].d];
const SKYP=t=>PIECES[t]?.sky; // towers and the grand dome (js/game/skyline.js)
const cellsOf=m=>{
  if(RAMP(m.t))return rampEnds(m);
  const[w,d]=dims(m.t,m.r),L=[];
  for(let a=0;a<w;a++)for(let b=0;b<d;b++)if(!SKYP(m.t)||!SKYP(m.t).cut||a%(w-1)||b%(d-1))L.push([m.i+a,m.k+b]);
  return L
};
/* a sloping corridor: two squares long, from level l up to l+1 the way r points (0 +z, 1 +x, 2 -z, 3 -x). It fills both
   squares on both levels, and only opens at its two ends. Levels run from LOW, below where the base began, to HIGH */
const RAMP=t=>t=='ramp',LOW=-3,HIGH=10;
// its squares, the low one first. The third number is how far the floor has climbed where the square begins
const rampEnds=m=>[[m.i+(m.r==3?1:0),m.k+(m.r==2?1:0),0],[m.i+(m.r==1?1:0),m.k+(m.r==0?1:0),1.7]];
// the level on which side d of this square opens, or null if it never does
function portOf(m,i,k,d){
  if(SKYP(m.t)&&!SKY.port(m,i,k,d))return null;
  if(m.t=='bridge')return BRIDGE.port(m,d);
  if(!RAMP(m.t))return m.l;
  const[a,b]=rampEnds(m);
  return d==m.r&&i==b[0]&&k==b[1]?m.l+1:d==(m.r+2)%4&&i==a[0]&&k==a[1]?m.l:null
}
// the floor by side d, as a height in the world
const sideY=(m,d)=>m.y0+(m.l+(RAMP(m.t)&&d==m.r?1:0))*LV;
// a point in a sloping corridor: s along it from the low end (0 to 10), u across, h the floor there
function onRamp(m,x,z){
  const[a]=rampEnds(m),X=x-a[0]*CE,Z=z-a[1]*CE,s=X*DX[m.r]+Z*DZ[m.r]+CE/2;
  return{s,u:X*DZ[m.r]-Z*DX[m.r],h:m.y0+(m.l+clamp((s-.5)/9,0,1))*LV}
}
// the end nearest to s: its square, side and what is there
function rampSide(m,s){
  const n=s>CE?1:0,[i,k]=rampEnds(m)[n],d=n?m.r:(m.r+2)%4;
  return{i,k,d,e:edge(m,i,k,d)}
}
// the piece on side d of a square, if the two could open into each other
function mateOf(m,i,k,d){
  const l=portOf(m,i,k,d),a=i+DX[d],b=k+DZ[d],n=l!=null&&cm.get(key(a,b,l));
  return n&&(n==m||portOf(n,a,b,(d+2)%4)==l)?n:null
}
// every finished piece you can walk or climb to from this one
const joined=m=>cellsOf(m).flatMap(([i,k])=>[
  ...[0,1,2,3].map(d=>mateOf(m,i,k,d)),
  ...RAMP(m.t)?[]:[at3(i,k,m.l+1,m.y0),at3(i,k,m.l-1,m.y0)].filter(n=>n&&!RAMP(n.t))
]).concat(m.up,m.main,MONO.whole(m)).filter(n=>n&&n!=m&&!n.todo&&Math.abs(n.y0-m.y0)<.05);
const DOME=t=>PIECES[t]?.dome; // farm domes: what is known about their glass, or nothing
const plain=t=>DOME(t)||SKYP(t)?'pano':'win'; // a wall with nothing saved for it: rooms from before Dec 26 2026 had windows all round
const HALL=t=>t=='hall'||t=='turn'||t=='bridge';
const first=t=>t=='domeL'||t=='domeS'||t=='domeC'||PIECES[t]?.shell=='domeC'?'solid':DOME(t)||SKYP(t)?'pano':HALL(t)||RAMP(t)?'win':'solid'; // what a new one starts with: solid walls, easy to put things against
// `todo` marks squares that are taken but have no floor: the upper storey of a station (MONO.fill)
const at3=(i,k,l,y0)=>{const m=cm.get(key(i,k,l));return m&&!m.todo&&(y0==null||Math.abs(m.y0-y0)<.05)?m:null};
const edge=(m,i,k,d)=>{
  if(d==LID.UP)return m.w[i+','+k+','+d]=='hatch'?'hatch':'pano'; // the roof (js/game/lid.js)
  if(m.t=='quay'){const q=QUAY.side(m,i,k,d);if(q)return q}
  if(portOf(m,i,k,d)==null)return ROUND.across(m,i,k,d)?ROUND.pane(m.w[i+','+k+','+d]):'tube';
  const n=mateOf(m,i,k,d);
  if(n==m)return'open';
  if(n&&!n.todo&&Math.abs(n.y0-m.y0)<.05)return'door';
  return m.w[i+','+k+','+d]||plain(m.t)
};
// a corridor's shape where it stands, and the sides of a piece that have a real wall
const shapeAt=(m,i,k)=>hallShape([0,1,2,3].map(d=>edge(m,i,k,d)),m.r,m.t=='turn');
const facesOf=(m,i,k)=>HALL(m.t)?shapeAt(m,i,k).ends:[0,1,2,3];
// how far a hatch is from the middle of its square: where you stand inside, and where you come out
const hatchOff=(m,i,k)=>m.t=='quay'?[1.35,14.4]:RAMP(m.t)?[1.2,4.1]:HALL(m.t)?shapeAt(m,i,k).k=='hub'?[.3,3.3]:[1.2,4.1]:ROUND.soft(m)?ROUND.hatchAt(m):[1.35,4.1];
const linkAt=(i,k,l,y0)=>SPOTS.links.find(q=>(q.t=='stairs'||q.t=='ladder')&&q.i==i&&q.k==k&&q.l==l&&Math.abs(q.y0-y0)<.05)||SKY.liftAt(i,k,l,y0);
const holeSpec=q=>q&&(q.t=='stairs'?{t:'stairs'}:SKY.isLift(q)?{t:'lift',d:q.d}:{t:'ladder',x:DX[q.d]*1.5,z:DZ[q.d]*1.5});
const feet=()=>[...base.m.flatMap(m=>cellsOf(m).map(([i,k])=>({x:i*CE,z:k*CE,r:3.4,sq:1,m,over:DECKS.over(fm.get(i+','+k)),y:m.y0+m.l*LV,h:DOME(m.t)?.high||PIECES[m.t].high||(RAMP(m.t)?8:m.t=='stop'?7:m.t=='grand2'?10:4)}))),...QUAY.feet(),...base.f.map(f=>({x:f.i*CE,z:f.k*CE,r:3.4,sq:1,over:DECKS.over(f),y:f.y0-1,h:.8})),...base.it.filter(q=>q.out).map(q=>({x:q.x,z:q.z,r:Math.max(ITEMS[q.t].w,ITEMS[q.t].d)*.62,y:q.y,h:ITEMS[q.t].h}))];
let feetL=[];
// how far a point is from a room or foundation (squares, not circles, so things can stand close along a wall)
const offCell=(cx,cz,x,z)=>Math.hypot(Math.max(0,Math.abs(cx-x)-2.6),Math.max(0,Math.abs(cz-z)-2.6));
// is this point on something you built, or within m of it? Rooms are square, so a circle would leave grass in their corners
const onFeet=(b,x,z,m)=>b.sq?offCell(b.x,b.z,x,z)<m:Math.hypot(b.x-x,b.z-z)<b.r+m;
/* Would something r wide on the sea floor be under what you built? With the real outline, so ore beside a dome stays
   (Tyler, Dec 30 2026: an iron node near a new dome was gone). A solar panel only stands on its foot, and a raft on its cable */
const buried=(x,z,r)=>feetL.some(b=>{
  if(!b.sq)return Math.hypot(b.x-x,b.z-z)<b.r+r;
  if(b.m&&ROUND.soft(b.m)){
    const[X,Z]=SKY.mid(b.m);
    return Math.hypot(X-x,Z-z)<SKYP(b.m.t).R+r||SKY.lane(b.m,x,z,1.5+r,0)&&Math.max(Math.abs(b.x-x),Math.abs(b.z-z))<2.5+r
  }
  return Math.max(Math.abs(b.x-x),Math.abs(b.z-z))<(b.m&&HALL(b.m.t)?1.9:2.5)+r
})||city.b.some(b=>Math.hypot(b.x-x,b.z-z)<(SOLARKIT.SHAPE[b.t]?SOLARKIT.floats?.6:SOLARKIT.SHAPE[b.t].foot:TYPES[b.t].r)+r);
const mPane=new T.ShaderMaterial({
  transparent:true,
  depthWrite:false,
  side:T.DoubleSide,
  uniforms:{uDay:U.uDay,uHome:U.uHome},
  vertexShader:'varying vec3 n,p;void main(){vec4 q=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;p=q.xyz;gl_Position=projectionMatrix*q;}',
  fragmentShader:'varying vec3 n,p;uniform float uDay,uHome;void main(){float f=pow(max(0.,1.-abs(dot(normalize(n),normalize(p)))),3.),h=uHome*(1.-uDay);gl_FragColor=vec4(mix(mix(vec3(.12,.3,.4),vec3(.6,.95,1.),uDay),vec3(1.,.66,.34),h*.8),(.045+.42*f*(1.-.5*h)+.1*h)*exp(-dot(p,p)*dot(p,p)*1e-9));}' // gone in the water by 250 metres
});
const panes=g=>{g.traverse(o=>{if(o.material==mGlass)o.material=mPane});return g};
const kitB=k=>({a:k.geo(),b:k.B.p.length?k.geo(k.B):null,g:k.glass(),h:k.lamps.length?haloGeo(k.lamps):null,s:k.signs,pl:k.plants?k.plants.geo():null,soil:k.soil,
  pl2:k.plants2?k.plants2.geo():null,soil2:k.soil2});
function freeB(B){for(const q of['a','b','g','h','t','pl','pl2'])B[q]&&B[q].dispose()}
// is there a room, or a foundation, somewhere under this square to stand on?
const below=(i,k,l)=>{for(let q=l-1;q>=LOW;q--)if(cm.has(key(i,k,q)))return true;return l==0&&fm.has(i+','+k)};
function specOf(m){
  const[w,d]=dims(m.t,m.r);
  let air; // a bridge between two buildings
  return{
    t:m.t,
    r:m.r,
    i:m.i,
    k:m.k,
    l:m.l,
    ...(SKYP(m.t)?SKY.spec(m):{}),
    ...(BRIDGE.is(m)?{run:BRIDGE.run(m)}:{}),
    ...(m.look?{look:m.look}:{}),
    ...(LID.has(m)?{lid:1}:{}),
    cells:cellsOf(m).map(([i,k])=>{
      const up=at3(i,k,m.l+1,m.y0);
      return{
        x:i-m.i-(w-1)/2,
        z:k-m.k-(d-1)/2,
        e:[0,1,2,3].map(q=>edge(m,i,k,q)),
        hu:holeSpec(up&&linkAt(i,k,m.l,m.y0))||0,
        hd:holeSpec(linkAt(i,k,m.l-1,m.y0))||0,
        top:!!up,
        legs:!below(i,k,m.l)&&!(air??=HALL(m.t)&&m.l>0&&SKY.held(m))&&LEVEL.legs(i,k,m.y0+m.l*LV)
      }
    })
  }
}
// one room, built again if anything about it changed
function roomAgain(m){
  const s=specOf(m),j=JSON.stringify(s);
  if(j==m.j)return;
  m.j=j;
  if(m.g){scene.remove(m.g);freeB(m.B)}
  const k=buildModule(s);
  PAINTS.on(k,s);
  m.posts=k.posts;
  m.B=kitB(k);
  m.g=panes(build(m.B));
  const[w,d]=dims(m.t,m.r);
  for(const[leaves,y]of[[m.B.pl,m.B.soil],[m.B.pl2,m.B.soil2]])if(leaves){ // what grows on a terrace or a balcony, only up close
    const q=new T.Mesh(leaves,OUTSIDE.leaf);
    q.position.y=y;
    q.receiveShadow=true;
    q.userData.fine=1;
    q.userData.wide=Math.max(w,d)*CE/2; // they stand at the edge, not in the middle
    m.g.add(q)
  }
  m.g.position.set((m.i+(w-1)/2)*CE,m.y0+m.l*LV,(m.k+(d-1)/2)*CE);
  scene.add(m.g)
}
function refreshBase(){
  FARAWAY.stale();
  MONO.fit();
  SKY.fit();
  cm=new Map;
  fm=new Map;
  for(const f of base.f)fm.set(f.i+','+f.k,f);
  for(const m of base.m)for(const[i,k]of cellsOf(m)){
    cm.set(key(i,k,m.l),m);
    if(RAMP(m.t))cm.set(key(i,k,m.l+1),m)
  }
  base.low=Math.min(0,...base.m.map(m=>m.l));
  MONO.fill(cm);
  QUAY.fill(cm);
  y0s=[...new Set([...base.m,...base.f].map(q=>q.y0))];
  SKY.spans();
  feetL=feet();
  ROUND.corners();
  LEVEL.stale();
  FIX.stale();
  WAYS.stale();
  base.m.forEach(roomAgain);
  for(const f of base.f){
    const deck=f.s&&DECKS.look(f),e=[0,1,2,3].map(d=>{
      const n=fm.get((f.i+DX[d])+','+(f.k+DZ[d]));
      return!!n&&Math.abs(n.y0-f.y0)<.05
    }),len=LEVEL.legs(f.i,f.k,f.y0),j=deck?JSON.stringify(deck):e.join()+len;
    if(j==f.j)continue;
    f.j=j;
    if(f.g){scene.remove(f.g);freeB(f.B)}
    f.B=kitB(deck?DECKS.model(deck):foundation(e,len));
    f.g=build(f.B);
    f.g.position.set(f.i*CE,f.y0,f.k*CE);
    scene.add(f.g)
  }
  dirtyShadow=true
}
/* items */
const IB={},CB={};
function itemB(t){
  if(IB[t])return IB[t];
  const d=ITEMS[t],k=new Kit;
  k.indoor=!d.out;
  k.leafy=true;
  d.mk(k);
  const B=IB[t]=kitB(k);
  if(d.pl){const q=new Kit;q.indoor=!d.sea;d.pl(q);B.pl=q.geo()}
  B.d=(d.dyn||[]).map(q=>{const k=new Kit;k.indoor=!d.sea;q.mk(k);return{B:kitB(k),an:q.an}});
  return B
}
function itemG(t){
  const B=itemB(t),g=build(B),an=[];
  if(B.pl){const m=new T.Mesh(B.pl,ITEMS[t].sea?OUTSIDE.leaf:mLeaf);m.castShadow=m.receiveShadow=true;g.add(m)}
  B.d.forEach(q=>{const m=build(q.B,false);g.add(m);an.push([m,q.an])});
  g.userData.an=an;
  // small things indoors are drawn, but not a second time for their shadow
  if(!ITEMS[t].out)g.traverse(o=>{if(o.userData.fine)o.castShadow=false});
  HOME.fit(t,g);
  SHOWS.fit(t,g);
  OUTSIDE.fit(t,g);
  if(ITEMS[t].fit)ITEMS[t].fit(g);
  if(ITEMS[t].small)g.traverse(o=>{o.castShadow=false}); // dozens of them, and nobody misses it
  return panes(g)
}
// what grows in a plot, all of it or only the plant at place `one`, around where that stands. Four plants of a kind take turns
function cropB(t,c,s,one){
  const d=ITEMS[t],z=d.pot&&CROPS[c].tree?.72:d.zoom||(d.out?1.55:d.big?1.25:1),j=one==null?t+c+s:'one'+c+s+one%4+z+!!d.out;
  if(CB[j])return CB[j];
  const k=new Kit;
  k.indoor=!d.out;
  const wide=CROPS[c].wide&&d.grow.length>8;
  const at=(x,h,y,i)=>{const o=k.o;k.o=k.m(x,h,y,0,0,0,z,z,z);CROPS[c].mk(k,s,i%4*1.3+1);k.o=o};
  if(one!=null)at(0,0,0,one);
  else d.grow.forEach(([x,y],i)=>{if(!wide||i%2==0)at(x,d.gy,y,i)});
  return CB[j]={a:k.geo(),b:k.B.p.length?k.geo(k.B):null}
}
const stage=q=>Math.min(3,Math.floor(q.age/CROPS[q.crop].time*3+.0001));
// after anything changed in a plot
function showCrop(q){
  FARAWAY.stale();
  if(q.cg){q.g.remove(q.cg);q.cg=null}
  FARMING.tally(q);
  if(!q.crop)return;
  q.fine=null; // the new plant has small parts to hide or show
  const g=new T.Group;
  for(const p of FARMING.parts(q))for(const n of['a','b'])if(p.B[n]){
    const m=new T.Mesh(p.B[n],mLeaf);
    m.position.set(p.x,p.y,p.z);
    m.castShadow=m.receiveShadow=true;
    if(n=='b')m.userData.fine=1;
    g.add(m)
  }
  q.cg=g;
  q.g.add(g);
  dirtyShadow=true
}
// the lowest and the highest sand under a thing w by d, turned by r, looked at in n steps from its middle to each side
function groundUnder(x,z,w,d,r=0,n=1){
  const c=Math.cos(r)/n/2,s=Math.sin(r)/n/2;
  let a=-1e9,l=1e9;
  for(let i=-n;i<=n;i++)for(let j=-n;j<=n;j++){
    const h=H(x+i*w*c+j*d*s,z-i*w*s+j*d*c);
    a=Math.max(a,h);
    l=Math.min(l,h)
  }
  return[l,a]
}
function addItem(q){
  // a monument stands on the highest sand under it, also one from a save from before that was so
  const I=ITEMS[q.t];
  if(I.big&&q.out)q.y=Math.max(q.y,groundUnder(q.x,q.z,I.w,I.d,q.r,4)[1]+.05);
  q.g=itemG(q.t);
  q.g.position.set(q.x,q.y,q.z);
  q.g.rotation.y=q.r;
  FOOTING.fit(q);
  scene.add(q.g);
  OUTSIDE.stale();
  FARAWAY.stale();
  base.it.push(q);
  if(I.grow)FARMING.fill(q);
  if(q.name)SIGNS.draw(q);
  if(q.link)refreshBase();else feetL=feet();
  dirtyShadow=true;
  return q
}
// turns a thing into another kind where it stands, and keeps everything else about it, such as what grows in it
function swapItem(q,to){
  scene.remove(q.g);
  Object.assign(q,to);
  q.cg=q.far=q.fine=null;
  q.g=itemG(q.t);
  q.g.position.set(q.x,q.y,q.z);
  q.g.rotation.y=q.r;
  FOOTING.fit(q);
  scene.add(q.g);
  OUTSIDE.stale();
  FARAWAY.stale();
  if(ITEMS[q.t].grow)FARMING.fill(q);
  dirtyShadow=true
}
function dropItem(q){OUTSIDE.stale();FARAWAY.stale();scene.remove(q.g);base.it.splice(base.it.indexOf(q),1);if(q.link)refreshBase();else feetL=feet();dirtyShadow=true}
const watered=q=>base.it.some(f=>WATER.is(f)&&POWER.on(f)&&(f.pg&&f.pg==q.pg||Math.hypot(f.x-q.x,f.z-q.z)<15&&Math.abs(f.y-q.y)<9));
const dumpBase=()=>({
  m:base.m.map(m=>[m.t,m.i,m.k,m.l,+m.y0.toFixed(3),m.r,{...m.w},...(m.use||m.plan||m.glass||m.look?[m.use||0]:[]),...(m.plan||m.glass||m.look?[m.plan||0]:[]),...(m.glass||m.look?[m.glass||0]:[]),...(m.look?[m.look]:[])]),
  f:base.f.map(f=>[f.i,f.k,+f.y0.toFixed(3),...DECKS.keep(f)]),
  it:base.it.map(q=>[q.t,+q.x.toFixed(3),+q.y.toFixed(3),+q.z.toFixed(3),+q.r.toFixed(4),FARMING.keep(q),Math.round(q.age||0),q.out||0,q.link?[q.i,q.k,q.l,+q.y0.toFixed(3),q.d??0]:0,...(q.name?[q.name]:[])]),
  food:base.food
});
function loadBase(s,walls,corners){ // walls: a save from before large domes came with them
  LEVEL.clear();
  endPart();
  for(const m of[...base.m,...base.f]){scene.remove(m.g);freeB(m.B)}
  base.it.forEach(q=>scene.remove(q.g));
  base.m=[];
  base.f=[];
  base.it=[];
  base.food=0;
  D.dry=false;
  D.sit=D.climb=D.card=null;
  if(s){
    base.food=s.food||0;
    base.m=(s.m||[]).filter(a=>PIECES[a[0]]).map(([t,i,k,l,y0,r,w,use,plan,glass,look])=>({t,i,k,l,y0,r,w:w||{},...(use?{use}:{}),...(plan&&HOMES.may(t,plan)?{plan}:{}),...(SKYP(t)&&SKY.GLASS[glass]?{glass}:{}),...(PAINTS.clean(look)?{look:PAINTS.clean(look)}:{})}));
    base.f=(s.f||[]).map(([i,k,y0,s,n])=>({i,k,y0,...DECKS.read(s,n)}))
  }
  ROUND.walled(walls);
  if(corners)ROUND.cornered();
  refreshBase();
  if(s)
    for(const[t,x,y,z,r,crop,age,out,K,name]of s.it||[])if(ITEMS[t])addItem({t,x,y,z,r,...FARMING.read(crop,age),out,...(SIGNS.clean(name)?{name:SIGNS.clean(name)}:{}),...(K?{link:1,i:K[0],k:K[1],l:K[2],y0:K[3],d:K[4]}:{})})
}
