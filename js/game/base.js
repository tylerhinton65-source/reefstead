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
    const deck=f.s&&DECKS.look(f),e=[0,1,2,3].map(d=>{const n=fm.get((f.i+DX[d])+','+(f.k+DZ[d]));return!!n&&Math.abs(n.y0-f.y0)<.05}),len=LEVEL.legs(f.i,f.k,f.y0),j=deck?JSON.stringify(deck):e.join()+len;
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
/* where am I */
const cellAt=(x,y,z)=>{
  const i=Math.round(x/CE),k=Math.round(z/CE);
  for(const y0 of y0s){const l=Math.floor((y-y0+.3)/LV),m=l>=LOW&&(at3(i,k,l,y0)||QUAY.hallAt(i,k,l,y0));if(m)return{m,i,k,l,x:x-i*CE,z:z-k*CE,y:y-y0-l*LV}}
  return null
};
const inHall=(c,h,a)=>{
  if(BRIDGE.is(c.m))return BRIDGE.inside(c,a);
  const E=[0,1,2,3].map(d=>edge(c.m,c.i,c.k,d)),s=hallShape(E,c.m.r,c.m.t=='turn'),
    al=d=>c.x*DX[d]+c.z*DZ[d],
    stop=h<1.3?1.95:h<1.55?2.2:2.6; // a closed end is a wall
  if(s.ends.some(d=>E[d]!='door'&&al(d)>stop)&&s.k!='hub')return false;
  if(s.k=='line')return Math.abs(al(s.d+1))<a;
  if(s.k=='bend')return Math.abs(Math.hypot(CE/2-al(s.d),CE/2-al((s.d+1)%4))-CE/2)<a;
  if(Math.abs(c.x)<h&&Math.abs(c.z)<h)return true;
  return E.some((o,d)=>o=='door'&&al(d)>=0&&Math.abs(c.x*DZ[d]-c.z*DX[d])<a)
};
/* The last half metre of a corridor before a room is as narrow as the doorway. Without it you could stand with your face in the
   door frame, and look right through it at the sea (Tyler, Jan 1 2027) */
const jamb=c=>{
  for(let d=0;d<4;d++){
    const al=c.x*DX[d]+c.z*DZ[d];
    if(al<2.05||Math.abs(c.x*DZ[d]-c.z*DX[d])<=Math.max(.58,.58+(2.25-al)*1.2)||edge(c.m,c.i,c.k,d)!='door')continue;
    const o=at3(c.i+DX[d],c.k+DZ[d],c.l,c.m.y0);
    if(o&&!HALL(o.t))return true
  }
  return false
};
// which end of a corridor a point on its skin belongs to; the sides are only glass
const hallSide=(c,out)=>{
  const s=shapeAt(c.m,c.i,c.k);
  let b=0,bv=-9;
  for(let d=0;d<4;d++){
    const v=c.x*DX[d]+c.z*DZ[d],e=edge(c.m,c.i,c.k,d);
    if(v>bv&&s.ends.includes(d)&&(out||e!='door')){bv=v;b=d}
  }
  return{d:b,e:s.k=='hub'||bv>1.6?edge(c.m,c.i,c.k,b):'tube'}
};
// the flat roof under a point: how high it is and whose, or null. Things from the Outside tab may stand on it (out is 2)
const ROOF=3.62;
function roofAt(x,z,y){
  const i=Math.round(x/CE),k=Math.round(z/CE);
  for(const y0 of y0s)for(let l=4;l>=0;l--){
    const m=at3(i,k,l,y0),Y=y0+l*LV+ROOF;
    if(m&&Math.abs(Y-y)<.3)return(/^room/.test(m.t)||PIECES[m.t].shell&&!PIECES[m.t].open)&&!cm.get(key(i,k,l+1))?{m,y:Y}:null
  }
  return null
}
const onRoof=(q,m)=>q.out==2&&roofAt(q.x,q.z,q.y)?.m==m;
// points along the edge of a big round rug
const rim=(I,x,z)=>[0,1,2,3,4,5,6,7].map(n=>[x+Math.sin(n*PI/4)*I.w*.45,z+Math.cos(n*PI/4)*I.w*.45]);
const inRect=(q,x,z,g=0)=>{const c=Math.cos(q.r),s=Math.sin(q.r),dx=x-q.x,dz=z-q.z,d=ITEMS[q.t];if(d.arc)return d.arc(dx*c-dz*s,dx*s+dz*c,g);if(d.round)return Math.hypot(dx,dz)<d.w/2+g;return Math.abs(dx*c-dz*s)<d.w/2+g&&Math.abs(dx*s+dz*c)<d.d/2+g};
// what stands outside, listed once a frame
let outs=[],outsAt=null;
function outNow(){
  const v=U.uT.value+base.it.length*1e6;
  if(outsAt!==v||outs.of!=base.it){
    outsAt=v;
    outs=base.it.filter(q=>q.out);
    outs.of=base.it
  }
  return outs
}
function baseSolid(x,y,z){
  if(!y0s.length)return false;
  const c=cellAt(x,y,z);
  if(c&&RAMP(c.m.t)){
    const q=onRamp(c.m,x,z);
    if(Math.abs(q.u)<1.42&&y>q.h-.45&&y<q.h+2.85)return true
  }else if(c&&(SKYP(c.m.t)?SKY.solid(c.m,x,z):!HALL(c.m.t)||inHall(c,1.75,1.42,0)))return true;
  if(SKY.bowl(x,y,z)||SUPPORT.roof(x,y,z)||MONO.solid(x,y,z)||QUAY.solid(x,y,z))return true;
  const f=fm.get(Math.round(x/CE)+','+Math.round(z/CE));
  if(f&&y>f.y0-.8&&y<f.y0-.28)return true;
  return outNow().some(q=>y>q.y&&y<q.y+(q.t=='plot'?.5:ITEMS[q.t].h)&&inRect(q,x,z,ITEMS[q.t].gap?-ITEMS[q.t].gap(y-q.y):0))
}
const nearBase=(p,m=4)=>feetL.some(b=>Math.hypot(b.x-p.x,b.z-p.z)<b.r+m&&p.y<b.y+b.h+m+1);
function stepH(q,x,z){
  const dx=x-q.x,dz=z-q.z,r=Math.hypot(dx,dz);
  if(r>1.36)return null;
  const a=((Math.atan2(dx,dz)-q.r)%(PI*2)+PI*2)%(PI*2),A=PI*2*.88;
  return{r,h:a<=A?a/A*LV:LV,land:a>A} // the last gap is a landing at the top
}
// does a step from a to b, with your feet at y, go through the railing of some spiral stairs?
function railing(ax,az,bx,bz,y){
  for(const q of SPOTS.links){
    if(q.t!='stairs'||y<q.y-.3||y>q.y+LV+.9)continue;
    const ra=Math.hypot(ax-q.x,az-q.z),rb=Math.hypot(bx-q.x,bz-q.z);
    if(ra>1.9&&rb>1.9)continue;
    const turn=(x,z)=>((Math.atan2(x-q.x,z-q.z)-q.r)%(PI*2)+PI*2)%(PI*2),a=turn(ax,az),b=turn(bx,bz),h=y-q.y,up=h>1.9;
    // the rail across the landing, from the pole outward
    if(up&&Math.min(ra,rb)<1.38&&Math.abs(a-b)>PI)return true;
    if(ra<1.3==rb<1.3)continue;
    // round the hole upstairs, then along the steps
    if(up&&b<ROOMS.STEPOFF)return true;
    const Y=b/(PI*2*.88)*LV;
    if(b>ROOMS.STEPON&&b<ROOMS.STEPOFF&&h<Y+.94&&h+1.7>Y)return true
  }
  return false
}
function floorAt(x,z,y){
  const i=Math.round(x/CE),k=Math.round(z/CE);
  let best=null;
  for(const y0 of y0s){const l=Math.round((y-y0)/LV),m=QUAY.hallAt(i,k,l,y0);if(m)return y0+l*LV}
  for(const y0 of y0s)for(let l=Math.min(HIGH,Math.floor((y+.65-y0)/LV));l>=LOW;l--){
    const m=at3(i,k,l,y0);
    if(!m)break;
    if(RAMP(m.t)){
      const h=onRamp(m,x,z).h;
      if(h<=y+.65&&(best==null||h>best))best=h;
      break
    }
    const f=y0+l*LV,dn=linkAt(i,k,l-1,y0);
    for(const q of[linkAt(i,k,l,y0),dn])if(q&&q.t=='stairs'){const s=stepH(q,x,z);if(s){const Y=q.y+s.h;if(Y<=y+.65&&(best==null||Y>best))best=Y}}
    if(dn&&dn.t=='stairs'&&Math.hypot(x-dn.x,z-dn.z)<1.33)continue;
    if(best==null||f>best)best=f;
    break
  }
  return best
}
const NEAR_IT=Math.max(5,...Object.values(ITEMS).filter(d=>!d.out||d.solidIn).map(d=>Math.hypot(d.w||0,d.d||0)/2+.3)); // nothing indoors reaches further than this
// up: how high you are jumping or standing above the floor. Only you have that, so only you get onto a bed (PERCH in moves.js)
function canStand(x,z,y,up){
  const c=cellAt(x,y+.2,z);
  if(!c||SUPPORT.mast(c.m,x,z,.24)||!MONO.stand(c,x,z)||!QUAY.stand(c.m,x,z)||!SKY.stand(c.m,x,z))return false;
  const{m}=c,hall=QUAY.floor(c,x,z);
  if(hall!=null)return hall;
  if(RAMP(m.t)){
    const q=onRamp(m,x,z);
    if(Math.abs(q.u)>.82||q.h<y-.95||q.h>y+.65)return false;
    return q.s>.6&&q.s<9.4||rampSide(m,q.s).e=='door'
  }
  if(HALL(m.t)){if(!inHall(c,1.18,.82,0)||!BRIDGE.is(m)&&jamb(c))return false}else
    for(let d=0;d<4;d++){
      const al=c.x*DX[d]+c.z*DZ[d];
      if(al<1.86)continue;
      const e=edge(m,c.i,c.k,d);
      if(e=='open')continue;
      if(e=='door'){if(Math.abs(c.x*DZ[d]-c.z*DX[d])>.58)return false}else return false
    }
  for(const q of SPOTS.near(x,z)){
    if(Math.abs(q.x-x)>NEAR_IT||Math.abs(q.z-z)>NEAR_IT||Math.abs(q.y-y)>1.2&&!q.link)continue;
    const d=ITEMS[q.t];
    if(d.lift){if(Math.hypot(q.x-x,q.z-z)<1.4&&y>q.y0+q.lo*LV-1&&y<q.y0+q.hi*LV+1)return false;continue}
    if(q.t=='stairs'){
      const s=stepH(q,x,z);
      if(!s||q.i!=c.i||q.k!=c.k||y<q.y-.3||y>q.y+LV+.3)continue;
      if(s.r<.3)return false;
      const Y=q.y+s.h;
      if(Y>y+.65&&Y<y+1.75)return false
      continue
    }
    if(q.t=='ladder'){if(q.i==c.i&&q.k==c.k&&q.l==c.l-1&&Math.abs(q.y0-m.y0)<.05&&Math.abs(c.x-DX[q.d]*1.5)<.68&&Math.abs(c.z-DZ[q.d]*1.5)<.68)return false;continue}
    if(d.flat||d.wall||q.out&&!d.solidIn)continue;
    // a piece you are moving is in your hands: where it stood is free (Tyler, Jan 1 2027: "having trouble moving around")
    if(bp&&(q==bp.from||bp.on&&bp.on.includes(q)))continue;
    if(inRect(q,x,z,.24)&&!(up&&PERCH.top(q.t)&&PERCH.top(q.t)<=up+.06))return false
  }
  const f=floorAt(x,z,y);
  return f!=null&&f>y-.95
}
/* pick what the eye is on */
function look3(reach){
  const p=cam.position,o={};
  // only what is close enough to be pointed at
  const L=base.it.filter(q=>{
    const d=ITEMS[q.t],r=reach+1+(d.w||2)+(d.d||2);
    return Math.abs(q.x-p.x)<r&&Math.abs(q.z-p.z)<r
  });
  const aiming=!!bp&&bp.t=='hatch',lids=LID.near(p,reach,aiming);
  for(let t=.15;t<reach;t+=.05){
    const x=p.x+fw.x*t,y=p.y+fw.y*t,z=p.z+fw.z*t;
    const lid=lids.length&&LID.hit(lids,x,y,z,aiming);
    if(lid)return{t,...lid};
    for(const q of L){
      const d=ITEMS[q.t];
      if(d.flat&&t<reach&&!D.dry)continue;
      const Y=y-q.y;
      if(d.wall?Math.hypot(x-q.x,z-q.z)<.6&&Math.abs(Y)<.45:Y>-.02&&Y<Math.max(.08,q.t=='stairs'?3.4:q.t=='ladder'?4.7:d.h)&&(q.t=='stairs'?Math.hypot(x-q.x,z-q.z)<.35:inRect(q,x,z,q.t=='ladder'?.1:0)))return D.dry&&TABLETOP.over(q,t)||{it:q,t}
    }
    const c=cellAt(x,y,z);
    if(c&&RAMP(c.m.t)){
      const q=onRamp(c.m,x,z),dy=y-q.h,o=rampSide(c.m,q.s),end=o.e!='door'&&(q.s<.3||q.s>9.7);
      if(D.dry){
        if(dy<0)return{t,m:c.m,floor:1};
        if(end||Math.abs(q.u)>1.25||dy>2.6)return{t,m:c.m,...o,e:end||o.e!='door'&&(q.s<1.5||q.s>8.5)?o.e:'tube',wall:1};
        continue
      }
      if(Math.abs(q.u)<1.35&&dy>-.4&&dy<2.7)return{t,m:c.m,...o,e:q.s<1.2||q.s>8.8?o.e:'tube',wall:1}
    }
    else if(D.dry){
      if(!c)return{t};
      if(c.m.t=='quay'&&c.y>=0){const q=QUAY.look(c,x,y,z);if(q)return{t,...q};if(q===null)continue}
      if(c.y<0||c.y>2.98)return{t,m:c.m,floor:c.y<0};
      if(HALL(c.m.t)){
        if(!inHall(c,1.5,1.25))return{t,m:c.m,i:c.i,k:c.k,...hallSide(c),wall:1}
      }
      else if(ROUND.soft(c.m)){
        if(!SKY.inWall(c.m,x,z)){
          // the porch of a hatch is open up to the hatch itself (Tyler, Jan 2 2027: "i cant get past the canteen into the hatch")
          const d=[0,1,2,3].find(d=>c.x*DX[d]+c.z*DZ[d]>2.18&&Math.abs(c.x*DZ[d]-c.z*DX[d])<.9&&edge(c.m,c.i,c.k,d)=='hatch');
          if(d!=null)return{t,m:c.m,i:c.i,k:c.k,d,e:'hatch',wall:1,s:9,y:c.y,at:[x,z]};
          continue
        }
        const f=SKY.face(c.m,x,z,bp&&WALLS[bp.t]?99:2);
        return{t,m:c.m,i:c.i,k:c.k,d:0,e:'tube',...(f?{...f,e:edge(c.m,f.i,f.k,f.d)}:{}),wall:1,s:9,y:c.y,at:[x,z]}
      }
      else
        for(let d=0;d<4;d++){
          const al=c.x*DX[d]+c.z*DZ[d];
          if(al>2.18){
            const e=edge(c.m,c.i,c.k,d),f=SKYP(c.m.t)&&e!='open'&&SKY.face(c.m,x,z,bp&&WALLS[bp.t]?99:2);
            if(f)return{t,m:c.m,...f,e:edge(c.m,f.i,f.k,f.d),wall:1,s:9,y:c.y};
            if(e!='open'&&(e!='door'||Math.abs(c.x*DZ[d]-c.z*DX[d])>.85||c.y>2.4))return{t,m:c.m,i:c.i,k:c.k,d,e,wall:1,s:c.x*DZ[d]-c.z*DX[d],y:c.y}
          }
        }
    }
    else if(c&&(SKYP(c.m.t)?SKY.solid(c.m,x,z):!HALL(c.m.t)||inHall(c,1.6,1.32,0))){
      if(c.m.t=='quay'){const q=QUAY.face(c,x,y,z);if(q)return{t,...q}}
      if(SKYP(c.m.t)){const f=SKY.face(c.m,x,z,bp&&WALLS[bp.t]?99:2.2);return{t,m:c.m,i:c.i,k:c.k,d:0,e:'tube',...(f?{...f,e:edge(c.m,f.i,f.k,f.d)}:{}),wall:1}}
      if(HALL(c.m.t))return{t,m:c.m,i:c.i,k:c.k,...hallSide(c,true),wall:c.y>0&&c.y<3.3?1:0};
      let b=0,bv=-9;
      for(let d=0;d<4;d++){const v=c.x*DX[d]+c.z*DZ[d];if(v>bv){bv=v;b=d}}
      return{t,m:c.m,i:c.i,k:c.k,d:b,e:edge(c.m,c.i,c.k,b),wall:c.y>0&&c.y<3.3?1:0}
    }
    else{const f=fm.get(Math.round(x/CE)+','+Math.round(z/CE));if(f&&y<f.y0-.3&&y>f.y0-.8)return{f,t}}
    if(!D.dry&&y<H(x,z))return{t,ground:1}
  }
  return null
}
/* going in and out */
const quick=f=>{
  $('fade').style.transition='opacity .16s';
  $('fade').style.opacity=1;
  setTimeout(()=>{$('fade').style.opacity=0;f();setTimeout(()=>$('fade').style.transition='',300)},170)
};
// through the hatch in a roof: down to a free spot by the ladder, or up into the water above it
function lidGo(m){
  const out=D.dry,v=out?LID.outside(m,new T.Vector3):LID.inside(m,new T.Vector3);
  if(out&&blocked(v.x,v.y,v.z))return say('Something is blocking this hatch');
  SOUND.door();
  quick(()=>{
    closeCard();
    D.cruise=false;
    D.v.set(0,0,0);
    D.sit=null;
    D.pit=0;
    D.p.copy(v);
    if(out){D.dry=false}
    else{D.dry=true;D.feet=v.y;D.p.y+=EYE}
    diveUI()
  })
}
function hatchGo(q){
  if(q.d==LID.UP)return lidGo(q.m);
  const y=sideY(q.m,q.d),hx=q.i*CE,hz=q.k*CE,out=!D.dry,[s,o]=hatchOff(q.m,q.i,q.k),dock=q.m.t=='quay';
  if(!out){const[X,Z]=dock?QUAY.doorOut(q.m):[hx+DX[q.d]*o,hz+DZ[q.d]*o];let Y=Math.max(y+1.5,H(X,Z)+1.1);if(blocked(X,Y,Z))return say('Something is blocking this hatch')}
  SOUND.door();
  quick(()=>{
    closeCard();
    D.cruise=false;
    D.v.set(0,0,0);
    D.sit=null;
    if(out){
      D.dry=true;
      D.feet=y;
      D.p.set(hx+DX[q.d]*s,y+EYE,hz+DZ[q.d]*s);
      D.yaw=Math.atan2(DX[q.d],DZ[q.d]);
      D.pit=-.04;
      if(!G.told2){G.told2=1;say(coarse?'You\'re inside and dry. Walk with your left thumb.':'You\'re inside and dry. WASD to walk, Shift to hurry, Space to jump.')}
    }
    else{D.dry=false;D.p.set(hx+DX[q.d]*o,Math.max(y+1.5,H(hx+DX[q.d]*o,hz+DZ[q.d]*o)+1.1),hz+DZ[q.d]*o);D.yaw=Math.atan2(-DX[q.d],-DZ[q.d]);D.pit=0}
    if(dock)QUAY.pass(q.m,!out);
    diveUI()
  })
}
const lampR=new T.PointLight(0xffe2b8,0,13,1.5);scene.add(lampR);
let lampHome=false; // it is the lamp of the room you are in, not one lent to the outside
function walk(dt){
  const kk=(...c)=>c.some(q=>keys[q])?1:0,f=clamp(kk('KeyW','ArrowUp')-kk('KeyS','ArrowDown')+D.jy,-1,1),r=clamp(kk('KeyD','ArrowRight')-kk('KeyA','ArrowLeft')+D.jx,-1,1),t=U.uT.value,p=D.p;
  let sp=0;
  if(D.climb){
    const c=D.climb;
    c.t=Math.min(1,c.t+dt/(c.T||1.1));
    const e=c.t,m=c.dn?1-e:e,y=mix(c.y0,c.y1,ss(.1,.85,m)),q=m<.85?0:(m-.85)/.15;
    p.set(mix(c.lx,c.x,q),y+EYE,mix(c.lz,c.z,q));
    if(c.from){
      // step into the elevator, and out of it at the end
      const a=ss(0,.13,e),b=ss(.9,1,e);
      p.x=mix(mix(c.from.x,c.x,a),c.to.x,b);
      p.z=mix(mix(c.from.z,c.z,a),c.to.z,b)
    }
    if(e>=1){D.climb=null;D.feet=c.dn?c.y0:c.y1;p.set(c.dn?c.lx:c.x,D.feet+EYE,c.dn?c.lz:c.z);if(c.end)c.end()}
  }
  else if(D.sit){if(Math.hypot(f,r)>.35||keys.Space||hopAsk){p.copy(D.sit.back);D.sit=null}else p.set(D.sit.x,D.sit.y,D.sit.z)}
  else{
    const s=Math.sin(D.yaw),c=Math.cos(D.yaw),v=(kk('ShiftLeft','ShiftRight')?6.2:3.7)*LEAKS.wade()*SUPPORT.pace();
    wish.set(c*r-s*f,0,-s*r-c*f);
    if(wish.lengthSq()>1)wish.normalize();
    wish.multiplyScalar(v);
    D.v.y=0;
    D.v.lerp(wish,footing(D.v,wish.x,wish.z,dt));
    if(!canStand(p.x,p.z,D.feet,hopY))unstick(p);
    const n=Math.max(1,Math.ceil(D.v.length()*dt/.08));
    for(let i=0;i<n;i++)for(const a of['x','z']){
      const o=p[a];
      p[a]+=D.v[a]*dt/n;
      if(!canStand(p.x,p.z,D.feet,hopY)||railing(a=='x'?o:p.x,a=='z'?o:p.z,p.x,p.z,D.feet)){p[a]=o;D.v[a]*=.2}else{const g=floorAt(p.x,p.z,D.feet);if(g!=null)D.feet=clamp(mix(D.feet,g,Math.min(1,dt/n*14)),g-.2,g+.8)}
    }
    BODIES.player(p,D.feet,dt);
    const g=floorAt(p.x,p.z,D.feet);
    if(g!=null)D.feet=clamp(mix(D.feet,g,Math.min(1,dt*14)),g-.2,g+.8); // never far behind on steep steps
    const on=PERCH.at(p.x,p.z,D.feet),up=hopStep(dt,true,on,on?2.6:4.4);
    p.y=D.feet+EYE+up;
    sp=D.v.length();
    if(up<=on)D.stride=(D.stride||0)+sp*dt
  }
  cam.position.copy(p);
  cam.position.y+=Math.abs(Math.sin((D.stride||0)*1.75))*.035*Math.min(1,sp/3)-.01;
  cam.rotation.set(D.pit,D.yaw,Math.sin((D.stride||0)*1.75)*.004*Math.min(1,sp/3),'YXZ');
  cam.updateMatrixWorld();
  fw.set(-Math.sin(D.yaw)*Math.cos(D.pit),Math.sin(D.pit),-Math.cos(D.yaw)*Math.cos(D.pit));
  V.now=22;
  V.x=V.gx=p.x;
  V.z=V.gz=p.z;
  V.yaw=V.gy=D.yaw;
  torch.intensity=0;
  const c=cellAt(p.x,p.y-.6,p.z);
  if(c){
    // on your way in the light is simply on: sliding here from a lamp outside looked like a flicker
    lampR.position.lerp(RAMP(c.m.t)?va.set(p.x,p.y+.6,p.z):va.set(c.i*CE,c.m.y0+c.l*LV+2.1,c.k*CE),lampHome?Math.min(1,dt*5):1);
    lampR.intensity=mix(lampR.intensity,mix(11,12,day)*(POWER.on(c.m)||EVERLIGHT.near(p)?1:.06)*(HALL(c.m.t)?.5:1),lampHome?Math.min(1,dt*4):1);
    if(!lampHome){
      U.uRoom.value=mix(.42,.26,day);
      U.uHome.value=.1
    }
    lampHome=true
  }
  $('sDep').textContent=depthText(p.y);
  HANDS.step(dt,t,0,innerWidth<innerHeight);
  baseAim(dt);
  homeMark()
}
/* what the action button and E do */
function verb(q){
  if(q==D.look&&NEAR.label())return NEAR.label();
  if(!q)return'';
  if(q.it){
    const t=q.it,d=ITEMS[t.t];
    if(NEEDS.verb(t))return NEEDS.verb(t);
    if(HOME.verb(t))return HOME.verb(t);
    if(FISHFARM.isFarm(t))return FISHFARM.verb(t);
    if(d.verb)return d.verb(t);
    if(d.sign)return D.dry?'Write on the sign':'';
    if(d.grow)return FARMING.verb(t);
    if(t.t=='ladder')return D.dry?(cellAt(D.p.x,D.p.y-.6,D.p.z)?.l>t.l?'Climb down':'Climb up'):'';
    return D.dry?d.act=='Sleep'?WARM.bed():d.act||'':''
  }
  if(q.wall&&q.e=='hatch')return D.dry?'Go out':'Go inside';
  return''
}
function act(){
  if(NEAR.act())return true;
  const q=D.look;
  if(!q||!verb(q))return false;
  if(q.wall){hatchGo(q);return true}
  const t=q.it,d=ITEMS[t.t];
  if(NEEDS.act(t)||HOME.act(t))return true;
  if(FISHFARM.isFarm(t)){if(FISHFARM.ready(t))FISHFARM.collect(t);else itemCard(t);return true}
  if(d.use){d.use(t);return true}
  if(d.sign)SIGNS.edit(t);
  else if(d.grow)FARMING.act(t);
  else if(t.t=='ladder'){
    const c=cellAt(D.p.x,D.p.y-.6,D.p.z),X=t.i*CE,Z=t.k*CE,dn=c.l>t.l;
    D.climb={t:0,dn,y0:t.y,y1:t.y+LV,lx:X+DX[t.d]*1.4,lz:Z+DZ[t.d]*1.4,x:X+DX[t.d]*.5,z:Z+DZ[t.d]*.5};
    D.v.set(0,0,0);
    if(!dn)D.yaw=Math.atan2(-DX[t.d],-DZ[t.d])
  }
  else if(d.act=='Sleep')sleepNow(t);else if(d.act=='Sit'){
    const[x,y,z,a=0]=d.seat,c=Math.cos(t.r),s=Math.sin(t.r);
    D.sit={x:t.x+x*c+z*s,y:t.y+y+.62,z:t.z-x*s+z*c,back:D.p.clone()};
    D.yaw=t.r+PI+a;
    D.pit=0;
    D.v.set(0,0,0);
    if(!coarse)say('Move to stand up')
  }
  return true
}
function sleepNow(q){
  if(G.craft)return WARM.sleep(0,q); // only from 4 pm to dawn there (warm.js)
  if(NAP.on)return;
  NAP.sleep(q,()=>{city.time=.3;jump=null;grow(150);MINES.skip(150);CARGO.skip(150);GOODS.skip(150);WATER.skip(150);say('Good morning'+(base.it.some(q=>q.crop)?'. Your plants grew overnight.':''))},[city.time,.3])
}
// one farm dome should feed a small colony, not a hundred people. Ages in saves count the same as before, plants only take longer
const CROPPACE=.4,cropPace=c=>CROPS[c].tree?1:CROPPACE;
function grow(s){
  FISHFARM.grow(s);
  TRAPS.grow(s);
  FARMING.grow(s)
}
/* cards for things you built */
const closeCard=()=>{D.card=null;if(!ride&&!hold&&!bp&&!sel)$('card').hidden=true;$('goal').hidden=false};
const refund=t=>pay(PIECES[t]&&PIECES[t].shell||t,-1); // a furnished room gives back its furniture piece by piece
function itemCard(q){
  unlock();
  D.card=q;
  const d=ITEMS[q.t],A=[];
  let p='';
  if(d.grow){
    p=FARMING.text(q);
    A.push(...FARMING.choices(q))
  }
  else
    p=d.text?d.text(q):ITEMS[q.t].gate?LEAKS.itemText():POWER.isBat(q.t)?POWER.itemText(q):SUPPORT.itemText(q)?SUPPORT.itemText(q):d.sea?OUTSIDE.text(q):q.link?'Joins this room to the one above.':verb({it:q})=='Sleep'?'Sleep until morning. Plants keep growing.':'';
  if(verb({it:q})&&!d.grow&&!/^Check/.test(verb({it:q})))A.push([verb({it:q}),()=>{closeCard();D.look={it:q};act()},'go']);
  if(d.sea)A.push(...OUTSIDE.choices(q));
  if(!q.link&&!d.fixed)A.push(['Move',()=>beginPart(q.t,q)]);
  if(!d.fixed)A.push(['Take apart',()=>takeItem(q),'bad']);
  A.push(['Close',()=>{closeCard();lock()}]);
  card(d.n,p,A)
}
// does it stand inside something else? Two of these never share a spot: for what comes back with Undo (aimItem checks the one in your hand)
function inside2(q){
  const d=ITEMS[q.t];
  if(d.wall||d.flat||d.small||q.link)return false;
  const P=o=>{
    const I=ITEMS[o.t],c=Math.cos(o.r),s=Math.sin(o.r),L=I.pts||[-1,-.5,0,.5,1].flatMap(u=>[-1,-.5,0,.5,1].map(v=>[u*I.w*.47,v*I.d*.47]));
    return L.map(([u,v])=>[o.x+u*c+v*s,o.z-u*s+v*c])
  };
  return base.it.some(o=>{
    const I=ITEMS[o.t];
    if(I.wall||I.flat||I.small||Math.abs(o.y-q.y)>1||Math.hypot(o.x-q.x,o.z-q.z)>(I.w+I.d+d.w+d.d)/2)return false;
    return P(q).some(([x,z])=>inRect(o,x,z))||P(o).some(([x,z])=>inRect(q,x,z))
  })
}
function takeItem(q){
  const n=ITEMS[q.t].n,on=TABLETOP.riders(q);
  if(q.s)SEEDS.clear(q);
  if(TRAPS.isTrap(q))TRAPS.empty(q);
  for(const o of[q,...on]){dropItem(o);refund(o.t)}
  closeCard();
  save();
  say(n+(on.length?` and ${on.length>1?on.length+' things':'the thing'} on it`:'')+' taken apart',()=>{if(inside2(q))return say('Something else stands there now');for(const o of[q,...on]){pay(o.t,1);addItem(o)}save()});
  lock()
}
function dropFound(f){
  const L=DECKS.group(f);
  if(L.some(f=>cm.get(key(f.i,f.k,0))))return say('Take apart the room on top first');
  for(const f of L){
    scene.remove(f.g);
    base.f.splice(base.f.indexOf(f),1);
    base.it.filter(o=>o.out&&Math.round(o.x/CE)==f.i&&Math.round(o.z/CE)==f.k).forEach(o=>{dropItem(o);refund(o.t)})
  }
  refund(DECKS.part(f));
  after();
  say(DECKS.name(f)+' taken apart')
}
function modCard(q){
  unlock();
  D.card=q;
  if(q.f){
    card(DECKS.name(q.f),'Raise or lower it, and everything joined to it moves along.',[['Lower',()=>FIX.raise(q.f,-1)],['Raise',()=>FIX.raise(q.f,1)],['Take apart',()=>dropFound(q.f),'bad'],['Close',()=>{closeCard();lock()}]]);
    return
  }
  const m=MONO.whole(q.m),A=[];
  if(q.top)A.push(['Take out the hatch',()=>setWall(q,'pano')]);
  else if(q.wall&&q.m.t!='plat'&&WALLS[q.e])for(const t in WALLS)if(t!=q.e)A.push([WALLS[t].n,()=>setWall(q,t)]);
  if(SKY.stacks(m.t))A.push(['Add a floor on top',()=>{closeCard();SKY.raise(m)},'go']);
  if(SKYP(m.t)&&!SKYP(m.t).solo)A.push(['Fill this floor',()=>{closeCard();SKY.themes(m)},'go']);
  if(SKY.stacks(m.t))A.push(['Windows',()=>{closeCard();SKY.windows(m)},'go']);
  if(FURNISH.fits(m)&&!TECH.no('auto'))A.push(['Fill this room',()=>FURNISH.open(m),'go']);
  if(D.dry&&!TECH.no('paint'))A.push(['Walls, floor and light',()=>PAINTS.show(),'go']);
  A.push(['Lower',()=>FIX.raise(m,-1)],['Raise',()=>FIX.raise(m,1)],['Move',()=>FIX.move({m})],['Take apart',()=>dropModule(m),'bad'],['Close',()=>{closeCard();lock()}]);
  card(PIECES[m.t].n,q.top?'Take out the hatch, move this piece with everything in it, or raise and lower the whole base.':q.wall&&WALLS[q.e]?'Swap this wall, move this piece with everything in it, or raise and lower the whole base.':'Raise and lower move the whole base.',A)
}
// the glass of a dome is part of it: there only the hatches cost something
const freeWall=(m,t)=>ROUND.free(m,t);
const after=()=>{refreshBase();tidyDecor();ores.draw();closeCard();hud();save();lock()};
function setWall(q,t){const s=short(t);if(s)return say(s);if(q.e==t)return say('That wall already has one');if(t=='hatch'&&ROUND.taken(q.m,q.i,q.k,q.d))return say(ROUND.TAKEN);if(t=='hatch'&&ROUND.across(q.m,q.i,q.k,q.d))return say(ROUND.NOWAY);if(t=='hatch'&&shutIn(q))return say(shutIn(q));if(!freeWall(q.m,t))pay(t,1);if(!freeWall(q.m,q.e))refund(q.e);q.m.w[q.i+','+q.k+','+q.d]=t;after();FURNISH.hides(q,t)}
const onTop=m=>!MONO.upper(m)&&m.t!='quay'&&cellsOf(m).some(([i,k])=>cm.get(key(i,k,m.l+(RAMP(m.t)?2:1))));
// hatches and windows go back too, but not the glass a piece came with, which was in its price
function wallsBack(m){
  const was=m.t=='stop'?MONO.doors(m.t,m):m.t=='quay'?QUAY.doors(m):SKYP(m.t)?SKY.walls(m,ROUND.begin(m)):{};
  for(const[j,w]of Object.entries(m.w||{})){
    const o=was[j]||first(m.t);
    if(w==o||!COST[w])continue;
    if(ROUND.soft(m)){
      if(!freeWall(m,w))refund(w);
      continue
    }
    refund(w);
    pay(o,1)
  }
}
function dropModule(m){
  m=MONO.whole(m);
  if(D.dry&&MONO.whole(cellAt(D.p.x,D.p.y-.6,D.p.z)?.m)==m)return say('Step out of this room first');
  const C=cellsOf(m);
  if(onTop(m))return say('Take apart the room above first');
  base.it.filter(o=>onRoof(o,m)||!o.out&&(o.link?C.some(([i,k])=>o.i==i&&o.k==k&&(o.l==m.l||o.l==m.l-1&&!ITEMS[o.t].lift)):MONO.whole(cellAt(o.x,o.y+.5,o.z)?.m)==m)).forEach(o=>{dropItem(o);refund(o.t)});
  scene.remove(m.g);
  freeB(m.B);
  base.m.splice(base.m.indexOf(m),1);
  refund(m.t);
  for(const q of m.parts?[m,...m.parts]:[m])wallsBack(q);
  refreshBase();
  // the station or dock outside goes with its room right away: saved without the room, it would come back with a new one for nothing
  if(m.t=='stop')MONO.link();
  if(m.t=='quay')QUAY.link();
  after();
  say(PIECES[m.t].n+' taken apart. You got everything back')
}
/* aiming a new piece */
const mGhost=new T.MeshBasicMaterial({color:0x3df0dc,transparent:true,opacity:.34,depthWrite:false,fog:false}),
  holo=g=>{
    g.traverse(o=>{if(o.isMesh){o.material=mGhost;o.castShadow=o.receiveShadow=false;delete o.userData.fine;o.renderOrder=4}else if(o.isPoints)o.visible=false});
    return g
  };
const GB={};
function ghostOf(t){
  const g=GB[t];
  if(g)return g;
  let r;
  if(PIECES[t]){
    if(DECKS.flat(t))r=build(kitB(DECKS.is(t)?DECKS.ghost(t):foundation([0,0,0,0])));else{
      const m={t,i:0,k:0,l:0,r:0,w:{}},w=PIECES[t].w,d=PIECES[t].d,L=cellsOf(m);
      r=build(kitB(buildModule({
        t,
        r:0,
        i:0,
        k:0,
        l:0,
        cells:L.map(([i,k])=>({
          x:i-(w-1)/2,
          z:k-(d-1)/2,
          e:[0,1,2,3].map(q=>t=='hall'||t=='bridge'?(q%2?'win':'door'):t=='turn'?(q<2?'door':'win'):RAMP(t)?'door':L.some(c=>c[0]==i+DX[q]&&c[1]==k+DZ[q])?'open':first(t)),
          hu:0,
          hd:0,
          top:false,
          legs:false
        }))
      })));
      if(t=='grand')SKY.sample(r,t,1)
    }
  }
  else if(WALLS[t]){const k=new Kit;ROOMS.wall(k,t,CE,0,1);r=build(kitB(k))}else r=itemG(t);
  return GB[t]=holo(r)
}
/* a corridor's outline is the real thing: it bends and opens towards what it would join */
function hallGhost(b){
  if(b.t=='bridge')return BRIDGE.ghost(b);
  const n=[0,1,2,3].map(q=>{const x=b.i+DX[q],z=b.k+DZ[q],m=cm.get(key(x,z,b.l));return!!m&&m!=b.mod&&portOf(m,x,z,(q+2)%4)==b.l}),e=n.map(q=>q?'door':'win');
  let r=b.r%4;
  if(b.t=='turn'){
    // one end meets your base, and R goes through the ways to do that
    const fit=[0,1,2,3].filter(q=>n[q]||n[(q+1)%4]);
    if(fit.length)r=fit[b.r%fit.length]
  }
  else r%=2;
  b.rr=r;
  const j=b.t+e.join()+r;
  if(b.gk==j)return;
  b.gk=j;
  if(!GB[j])GB[j]=holo(build(kitB(buildModule({t:b.t,r,i:0,k:0,l:0,cells:[{x:0,z:0,e,hu:0,hd:0,top:false,legs:false}]}))));
  const p=b.g.position.clone();
  scene.remove(b.g);
  b.g=GB[j];
  b.g.position.copy(p);
  b.g.rotation.y=0;
  b.g.visible=true;
  scene.add(b.g)
}
// another version of the same piece in your hand
function ghostTo(b){
  scene.remove(b.g);
  b.g=ghostOf(b.t);
  scene.add(b.g)
}
function beginPart(t,from){
  if(t=='auto')return FURNISH.open();
  if(t=='paint')return PAINTS.show();
  if(!from&&TECH.no(t))return say(TECH.no(t));
  select(null);
  cancel();
  closeCard();
  const q=from;
  const mod=q&&PIECES[t]?q:null; // moving a whole room: its own shape is the ghost, so you see where the hatch will be
  bp={t,from,mod,r:mod&&!RAMP(t)?mod.r:t=='quay'?QUAY.facing():0,g:mod&&!HALL(t)&&!RAMP(t)?holo(build(mod.B)):ghostOf(t),bad:'Aim where you want it'};
  if(q){
    q.g.visible=false;
    if(!mod)bp.on=TABLETOP.riders(q); // what stands on it comes along
    for(const o of mod?roomItems(mod):bp.on)o.g.visible=false
  }
  scene.add(bp.g);
  D.menu=false;
  diveUI();
  document.activeElement&&document.activeElement.blur();
  if(lastPtr!='touch')lock();
  aimPart();
  partCard()
}
const roomItems=m=>base.it.filter(o=>onRoof(o,m)||!o.out&&!o.link&&MONO.whole(cellAt(o.x,o.y+.5,o.z)?.m)==m);
function endPart(){
  if(!bp)return;
  scene.remove(bp.g);
  if(bp.from)bp.from.g.visible=true;
  if(bp.on)for(const o of bp.on)o.g.visible=true;
  if(bp.mod)for(const o of roomItems(bp.mod))o.g.visible=true;
  bp=null
}
const turns=b=>b.mod||HALL(b.t)||RAMP(b.t)||PIECES[b.t]&&PIECES[b.t].w!=PIECES[b.t].d||!PIECES[b.t]&&!WALLS[b.t]&&!['stairs','ladder','art'].includes(b.t); // can R turn it?
// a piece can stand higher or lower on its legs, a metre at a time. If it joins your base, the base comes along
function hoist(n){if(!bp||!PIECES[bp.t])return;bp.up=(bp.used??bp.up??0)+n;aimPart()}
const partCard=()=>{
  if(!bp)return;
  card(PN(bp.t),bp.bad||(PIECES[bp.t]?(RAMP(bp.t)?(bp.down?'Goes down one level from here.':'Goes up one level from here.')+(coarse?' Rotate switches between up and down.':' The wheel or R switches between up and down.'):bp.l>0&&bp.under?'Upstairs. Add stairs or a ladder to reach it.':base.m.length||base.f.length?DECKS.is(bp.t)?DECKS.hint(bp):bp.t!='found'&&!bp.joins?'It does not touch your base here, so nobody can walk across. Move it closer until a green ring shows.':'Joins your base at the green ring.':'Your base starts here.')+(bp.t=='bridge'?BRIDGE.note(bp):'')+LEVEL.note(bp.lift,bp.used):'Looks good here.')+SUPPORT.note(bp.t)+TOWN.note(bp.t)+POWER.note(bp.t),[[bp.from||bp.mod?'Cancel':'Back',()=>TOOLBAR.back()],...(!turns(bp)?[]:[['Rotate',()=>{bp.r++;aimPart()}]]),...(PIECES[bp.t]?[['Lower',()=>hoist(-1)],['Raise',()=>hoist(1)]]:[]),[bp.from?'Move here':'Place',placePart,'go',!!bp.bad]])
};
/* Nothing is built right in front of a hatch, or over one (Tyler, Jan 2 2027: "I think i built a coridor right over my hatch, dont let me
   do that"), and no hatch goes where something stands right outside */
const ATHATCH='There is a hatch right here. Use another side, or take the hatch out first';
// (the open water inside a quay is its own, and stays fine)
const shutIn=q=>!q.top&&q.d<4&&(o=>o&&!QUAY.own(o,q.m)&&!QUAY.own(q.m,o))(cm.get(key(q.i+DX[q.d],q.k+DZ[q.d],q.m.l)))?'Something is built right outside. A hatch needs open water':'';
function fitStruct(t,i,k,l,r,skip,up=0,wait=false){
  const me={t,i,k,l,r:r%4},L=cellsOf(me),touch=[],mine=q=>QUAY.own(q,skip),near=q=>q&&!mine(q)&&touch.push(q);
  let side=false,under=false,back='',corner=false;
  const high=SKY.fits(t,L,l,r,skip);
  if(high)return{bad:high};
  for(const[a,b]of L){
    const o=DECKS.flat(t)?fm.get(a+','+b):cm.get(key(a,b,l));
    if(o&&!mine(o)||RAMP(t)&&cm.has(key(a,b,l+1))&&!mine(cm.get(key(a,b,l+1)))||l<0&&fm.has(a+','+b))return{bad:'Something is already there'};
    for(let q=LOW;q<=HIGH;q++){const m=cm.get(key(a,b,q));if(m&&!mine(m)){
      if(DECKS.flat(t)&&q<0)return{bad:'Something is already there'};
      touch.push(m);
      if(q==l-1)under=!HALL(m.t)&&!RAMP(m.t)&&!m.of;
      if(q==l-1&&DOME(m.t)||q>l&&DOME(t))return{bad:'A farm dome needs open water above its glass'};
      if(q==l-1&&PIECES[m.t].open||q>l&&PIECES[t].open)return{bad:'The drones need open water above a warehouse'}
    }}
    near(fm.get(a+','+b));
    for(let q=0;q<4;q++){
      near(fm.get((a+DX[q])+','+(b+DZ[q])));
      const at=portOf(me,a,b,q);
      for(let e=LOW;e<=HIGH;e++){
        const m=cm.get(key(a+DX[q],b+DZ[q],e));
        if(!m||mine(m))continue;
        if(e==l&&!m.todo&&edge(m,a+DX[q],b+DZ[q],(q+2)%4)=='hatch')return{bad:ATHATCH};
        touch.push(m);
        if(e==at&&!m.of&&portOf(m,a+DX[q],b+DZ[q],(q+2)%4)==e){
          if(ROUND.taken(m,a+DX[q],b+DZ[q],(q+2)%4,skip))corner=true;else side=true
        }else if(e==at&&ROUND.taken(m,a+DX[q],b+DZ[q],(q+2)%4,skip))corner=true
      }
    }
  }
  if(corner&&!side)return{bad:ROUND.TAKEN};
  if(DECKS.is(t)&&DECKS.beside(L))side=true;
  if(!DECKS.flat(t)&&l&&!under&&!side)return{bad:'Needs a room below or beside it'};
  for(const[a,b]of L){
    const x=a*CE,z=b*CE;
    if(Math.hypot(x,z)>WILDS.EDGE-20)return{bad:'Too close to the edge of the sea'};
    if(VEIL.no(x,z,CE/2))return{bad:VEIL.no(x,z,CE/2)};
    if(HARBOR.street(x,z))return{bad:'Too close to '+TYPES.harbor.name};
    for(const c of[...city.b,...PLACES.sites])if(!c.m&&offCell(x,z,c.x,c.z)<TYPES[c.t].r+.3)return{bad:'Too close to the '+TYPES[c.t].name.toLowerCase()};
    if(NOOKS.taken(x,z,CE/2))return{bad:'Somebody left something here. Try a little further away'};
    if(VENTS.some(v=>Math.hypot(v.x-x,v.z-z)<6))return{bad:'Leave the hot vent clear'}
  }
  const f=LEVEL.plan(t,t=='quay'?[...L,...QUAY.slip(me)]:L,l,touch,skip,up);
  if(f.bad)return f;
  const no=MONO.clash(t,L,l,f.y0,r,skip)||QUAY.clash(t,l,f.y0,r,i,k,skip);
  if(no)return{bad:no};
  const Y=f.y0+l*LV;
  for(const[a,b]of L){
    const x=a*CE,z=b*CE;
    for(const q of base.it)if(q.out&&!(skip&&onRoof(q,skip))&&q.y>Y-2.5&&q.y<Y+(RAMP(t)?7:3.5)&&offCell(x,z,q.x,q.z)<Math.min(ITEMS[q.t].w,ITEMS[q.t].d)/2)return{bad:`The ${ITEMS[q.t].n.toLowerCase()} is in the way`};
    for(const c of city.l)for(const q of c.pts)if(Math.abs(q.x-x)<3.6&&Math.abs(q.z-z)<3.6&&q.y>Y-1&&q.y<Y+(DOME(t)?DOME(t).high+1:RAMP(t)?9:t=='grand'?18:(PIECES[t].high||4)+1))return{bad:'A monorail track runs through here'};
    if(!D.dry&&Math.abs(D.p.x-x)<3.1&&Math.abs(D.p.z-z)<3.1&&D.p.y>Y-1&&D.p.y<Y+(RAMP(t)?8:t=='grand'?18:(PIECES[t].high||3.6)+.8))back='Back up a little'
  }
  // a tower keeps its place and waits for you to swim clear, and so does a piece in your hand that would join your base (`wait`).
  // Other pieces look for a spot beside you
  if(back&&(!SKYP(t)||SKYP(t).soft)&&!(wait&&side))return{bad:back};
  return{...f,side,under,back}
}
/* where you are pointing. Aim at a room and it is the place on that side of it, or on its roof */
function pointAt(w,d,skip){
  const p=cam.position,max=D.dry?26:8+(w+d)*1.4+(bp&&SKYP(bp.t)&&!SKYP(bp.t).soft?10:0);
  let far=D.dry?3.4+(w+d)*.9:max,out=false;
  for(let q=1;q<max+(D.dry?0:8);q+=.25){
    const x=p.x+fw.x*q,y=p.y+fw.y*q,z=p.z+fw.z*q,c=cellAt(x,y,z),m=c&&c.m!=skip&&c.m;
    if(D.dry){
      // from inside: the first open water past your own rooms
      if(c)continue;
      far=q+1.5;
      break
    }
    if(m&&RAMP(m.t)){
      // whichever end is nearer
      const o=onRamp(m,x,z);
      if(Math.abs(o.u)<1.5&&y>o.h-.4&&y<o.h+2.8){
        const e=rampSide(m,o.s),s=DX[e.d]?w:d;
        return{X:(e.i+DX[e.d]*(s+1)/2)*CE,Y:sideY(m,e.d)+1.7,Z:(e.k+DZ[e.d]*(s+1)/2)*CE,hit:1}
      }
    }
    else if(m&&(!SKYP(m.t)||SKY.solid(m,x,z))){
      const Y=m.y0+c.l*LV,X=c.i*CE,Z=c.k*CE;
      if(SKYP(m.t)){
        // the same tower in hand: its next floor. Anything else: the nearest side that can be joined
        const up=bp&&SKY.above(m,bp,y-Y);
        if(up)return up;
        const f=SKY.face(m,p.x,p.z);
        if(f){const s=DX[f.d]?w:d;return{X:(f.i+DX[f.d]*(s+1)/2)*CE,Y:Y+1.7,Z:(f.k+DZ[f.d]*(s+1)/2)*CE,hit:1}}
      }
      // a tower or a dome never stands on an ordinary room, so aimed at its roof it goes beside it
      if(p.y>Y+LV&&c.y>LV-.9&&!(bp&&SKYP(bp.t)&&!SKYP(m.t)))return{X,Y:Y+LV+1.7,Z,hit:1};
      const bx=p.x-X,bz=p.z-Z,e=Math.abs(c.x)>Math.abs(c.z)?(c.x>0?1:3):c.z>0?0:2,s=DX[e]?w:d;
      if(bx*DX[e]+bz*DZ[e]>0)return{X:X+DX[e]*CE*(s+1)/2,Y:Y+1.7,Z:Z+DZ[e]*CE*(s+1)/2,hit:1}
    }
    const f=fm.get(Math.round(x/CE)+','+Math.round(z/CE));
    if(f&&y<f.y0&&y>f.y0-1)return DECKS.aim(f,w,d,x,z)||{X:f.i*CE,Y:f.y0+1.7,Z:f.k*CE,hit:1};
    if(y<H(x,z)){far=Math.max(Math.min(q,max),4.5);break}
  }
  return{X:p.x+fw.x*far,Y:p.y+fw.y*far,Z:p.z+fw.z*far}
}
/* a sloping corridor always starts at a side of your base. An even turn goes up from there, an odd one down */
function aimRamp(b){
  if(!base.m.length)return b.g.visible=false,'Build a room first';
  const{X,Y,Z}=pointAt(1,1,b.mod),I=Math.round(X/CE),K=Math.round(Z/CE);
  let best=null,bv=1e9,bad='';
  b.down=b.r%2==1;
  for(let a=-1;a<2;a++)for(let c=-1;c<2;c++)for(let q=0;q<4;q++)for(let l=base.low;l<=HIGH;l++){
    // this end's square, and the piece on its side q
    const i=I+a,k=K+c,n=cm.get(key(i+DX[q],k+DZ[q],l));
    if(!n||n==b.mod||portOf(n,i+DX[q],k+DZ[q],(q+2)%4)!=l)continue;
    const r=b.down?q:(q+2)%4,L=b.down?l-1:l;
    if(L<LOW||L>=HIGH)continue;
    // the square given is the corner of the two
    const back=(q+2)%4,i0=Math.min(i,i+DX[back]),k0=Math.min(k,k+DZ[back]),dx=i*CE-X,dz=k*CE-Z,v=dx*dx+dz*dz+((n.y0+l*LV+1.7-Y)*1.15)**2;
    if(v>90||v>=bv)continue;
    const f=fitStruct(b.t,i0,k0,L,r,b.mod,b.up||0);
    if(f.bad){if(!a&&!c)bad=f.bad;continue}
    bv=v;
    best={i:i0,k:k0,l:L,rr:r,y0:f.y0,lift:f.lift,used:f.up,under:false}
  }
  if(!best){b.lift=null;b.g.visible=false;return bad||'Aim at a side of a room or the end of a corridor'}
  Object.assign(b,best);
  const m={t:b.t,i:b.i,k:b.k,l:b.l,r:b.rr,w:{},y0:b.y0},[w,d]=dims(b.t,b.rr),
    e=rampEnds(m).map(([i,k])=>[0,1,2,3].map(q=>{const n=mateOf(m,i,k,q);return n&&n!=b.mod?'door':'win'})),j=b.t+b.rr+e.join();
  if(b.gk!=j){
    b.gk=j;
    if(!GB[j])GB[j]=holo(build(kitB(buildModule({t:b.t,r:b.rr,i:0,k:0,l:0,cells:e.map(e=>({e,legs:false}))}))));
    scene.remove(b.g);
    b.g=GB[j];
    scene.add(b.g)
  }
  b.g.visible=true;
  b.g.rotation.y=0;
  b.g.position.set((b.i+(w-1)/2)*CE,b.y0+b.l*LV,(b.k+(d-1)/2)*CE);
  return''
}
function aimPart(){
  const b=bp,t=b.t,p=cam.position;
  let bad='';
  b.g.visible=true;
  if(RAMP(t))bad=aimRamp(b);
  else if(PIECES[t]){
    const[w,d]=dims(t,b.r);
    const{X,Y,Z}=pointAt(w,d,b.mod),I=Math.round(X/CE-(w-1)/2),K=Math.round(Z/CE-(d-1)/2);
    let best=null,bv=1e9;
    for(let a=-2;a<3;a++)for(let c=-2;c<3;c++)for(let l=DECKS.flat(t)?0:base.low;l<(DECKS.flat(t)||!base.m.length?1:HIGH);l++){
      const f=fitStruct(t,I+a,K+c,l,t=='bridge'?BRIDGE.facing(I+a,K+c,l,b.r,b.mod):b.r,b.mod,b.up||0,true);
      if(f.bad){if(!a&&!c&&!l)bad=f.bad;continue}
      const cx=(I+a+(w-1)/2)*CE-X,cz=(K+c+(d-1)/2)*CE-Z,cy=(f.y0-f.up+l*LV+1.7-Y)*(base.m.length?1.15:.15),
        // a dome upstairs needs stairs to get in, so it goes beside your rooms unless you aim well up.
        // a spot that joins your rooms beats one that leaves a gap
        v=cx*cx+cz*cz+cy*cy+(DOME(t)||SKYP(t)?.soft?l*45:0)-(f.side?DOME(t)||SKYP(t)?.soft?110:60:0)+(l&&!f.under?12:0)+(!f.back||SKYP(t)&&!SKYP(t).soft?0:DOME(t)||SKYP(t)?105:55)+f.lift.reduce((q,g)=>q+Math.abs(g[1]-f.up)*2,0);
      if(v<bv){bv=v;best={i:I+a,k:K+c,l,y0:f.y0,lift:f.lift,used:f.up,under:f.under,back:f.back}}
    }
    if(best&&bv<110){bad=best.back;Object.assign(b,best);b.g.position.set((b.i+(w-1)/2)*CE,b.y0+b.l*LV,(b.k+(d-1)/2)*CE);b.g.rotation.y=b.mod?(b.r-b.mod.r)*PI/2:t=='quay'?b.r%4*PI/2:PIECES[t].w!=PIECES[t].d&&b.r%2?PI/2:0}else{b.g.visible=false;bad=bad||'Aim at open space'}
    if(HALL(t)&&!bad)hallGhost(b)
  }
  else if(WALLS[t]){
    const q=look3(14);
    if(q&&q.wall&&WALLS[q.e]&&q.m.t!='plat'){
      b.q=q;
      const h=RAMP(q.m.t)?.01:HALL(q.m.t)?(shapeAt(q.m,q.i,q.k).k=='hub'?-.85:.01):0;
      b.g.position.set(q.i*CE+DX[q.d]*h,sideY(q.m,q.d),q.k*CE+DZ[q.d]*h);
      b.g.rotation.y=q.d*PI/2;
      b.g.scale.set(h?.62:1.004,1.004,1.004);
      if(q.top)b.g.visible=t=='hatch';
      if(ROUND.soft(q.m)&&t!='hatch'){
        // on the curve itself
        const[X,Z]=SKY.mid(q.m),a=ROUND.where(q.m,q.i,q.k,q.d),R=SKYP(q.m.t).R,o=R>3?Math.sqrt(R*R-6.25)-2.5:-.4;
        b.g.position.set(X+Math.sin(a)*o,b.g.position.y,Z+Math.cos(a)*o);
        b.g.rotation.y=a
      }
      if(q.top&&t!='hatch')bad='Windows and walls go on the sides. Only a hatch fits up here';
      else if(q.e==t)bad=q.top?'This roof already has a hatch':'That wall already has one';
      else if(t=='hatch'&&ROUND.across(q.m,q.i,q.k,q.d))bad=ROUND.NOWAY;
      else if(t=='hatch'&&ROUND.taken(q.m,q.i,q.k,q.d))bad=ROUND.TAKEN;
      else if(t=='hatch')bad=shutIn(q)
    }else{b.g.visible=false;bad=q&&q.m&&q.m.t=='plat'?'The platform keeps its glass':q&&q.m&&q.m.t=='quay'?'The hall and its gate stay as they are. Aim at the back or the sides':q&&q.e=='tube'?'Corridor sides are glass. This goes on a room or at the end of a corridor':base.m.length?'Aim at an outside wall':'Build a room first'}
  }
  else{const I=ITEMS[t],q=look3(9);bad=aimItem(b,I,q)}
  if(!bad&&!b.from)bad=short(t);
  mGhost.color.set(bad?0xff5a36:0x3df0dc);
  const sh=LEVEL.note(b.lift,b.used),jn=b.joins;
  JOINS.show(b);
  if(b.bad!=bad||b.joins!=jn||b.cl!=b.l+(b.down?.5:0)||b.sh!=sh||b.pw!=POWER.aimText){b.bad=bad;b.cl=b.l+(b.down?.5:0);b.sh=sh;b.pw=POWER.aimText;partCard()}
}
function aimItem(b,I,q){
  if(I.gate)return LEAKS.aim(b);
  if(I.small)return TABLETOP.aim(b,I);
  const p=cam.position,no=m=>{b.g.visible=false;return m};
  if(I.wall){
    if(!q||!q.wall||!D.dry)return no('Aim at a solid wall inside');
    if(HALL(q.m.t)||RAMP(q.m.t)||q.m.t=='plat')return no('Hang this in a room');
    if(ROUND.soft(q.m)){
      if(!q.at)return no('Aim at a solid wall inside');
      const h=ROUND.hang(q.m,...q.at,I.w,I.sign);
      if(typeof h=='string')return no(h);
      Object.assign(b,{x:h.x,z:h.z,a:h.a,y:q.m.y0+q.m.l*LV+(h.over?SIGNS.OVER:I.at||clamp(q.y,1.1,2))});
      return hung(b,I)
    }
    // a sign also goes above a door
    const over=I.sign&&(q.e=='door'||q.e=='hatch');
    if(q.e!='solid'&&!over)return no('Hang this on a solid wall');
    // kitchen cupboards hang at one height and line up with each other, right into the corner
    const m=I.row?2.12-I.w/2:clamp(2-I.w/2,.5,1.5),s=over?0:clamp(Math.round(q.s*4)/4,-m,m),y=over?SIGNS.OVER:I.at||clamp(q.y,1.1,2.2);
    b.x=q.i*CE+DX[q.d]*2.13+DZ[q.d]*s;
    b.z=q.k*CE+DZ[q.d]*2.13-DX[q.d]*s;
    b.y=q.m.y0+q.m.l*LV+y;
    b.a=q.d*PI/2+PI
  }
  else{
    let x,y,z,c=null,top=null;
    const dist=q&&q.t?Math.max(1,q.t-.1):4.5;
    if(D.dry&&I.sea)return no('This goes outside. Swim out to place it');
    if(D.dry){
      const l=D.feet;
      let t=dist;
      if(fw.y<-.02)t=Math.min(dist,(p.y-l)/-fw.y);
      x=p.x+fw.x*t;
      z=p.z+fw.z*t;
      y=l;
      c=cellAt(x,l+.3,z)||cellAt(p.x,l+.3,p.z);
      if(!c)return no('Aim at the floor');
      y=c.m.y0+c.m.l*LV
      if(c.m.t=='plat'||c.m.t=='stop'&&I.snap)return no('This goes inside a room');
    }
    else{
      if(!I.out)return no('This goes inside a room');
      const far=I.big?36:16; // you stand well back for a monument
      let t=1;
      for(;t<far;t+=.15){
        const X=p.x+fw.x*t,Y=p.y+fw.y*t,Z=p.z+fw.z*t,f=fm.get(Math.round(X/CE)+','+Math.round(Z/CE));
        if(f&&Y<f.y0-.3&&Y>f.y0-1){y=f.y0-.32;break}
        if(I.sea&&fw.y<0&&(top=roofAt(X,Z,Y))&&Y<top.y){y=top.y;break}
        top=null;
        if(Y<H(X,Z)){y=null;break}
      }
      if(t>=far)return no(I.sea?'Aim at the seafloor, a foundation or a flat roof':'Aim at a foundation or the seafloor');
      x=p.x+fw.x*t;
      z=p.z+fw.z*t
    }
    if(c&&RAMP(c.m.t))return no('The floor slopes here');
    if(I.snap){
      if(!c)return no('This goes inside a room');
      if(I.lift){
        const bad=SKY.aimLift(b,c,p);
        b.g.position.set(b.x,b.y,b.z);
        b.g.rotation.y=b.a;
        return bad
      }
      let{m,i,k}=c;
      // look down at the floor of an upper room and it goes down from here
      const low=at3(i,k,m.l-1,m.y0),above=at3(i,k,m.l+1,m.y0),
        dn=low&&!HALL(low.t)&&!RAMP(low.t)&&!linkAt(i,k,low.l,m.y0)&&(!above||HALL(above.t)||RAMP(above.t)||fw.y<-.35);
      if(dn)m=low;
      b.i=i;
      b.k=k;
      b.l=m.l;
      b.y0=m.y0;
      if(HALL(m.t))return no('Needs a full room');
      if(ROUND.soft(m))return no('Nothing goes on top of a dome, so there is no way up');
      if(SKYP(m.t)&&SKYP(m.t).grand>=0)return no('The dome has its own elevator');
      b.y=m.y0+m.l*LV;
      let bad='';
      const up=at3(i,k,m.l+1,m.y0);
      if(!up||HALL(up.t)||RAMP(up.t))bad=m.l?'Needs a room above or below':'Build a room above this one first';else if(linkAt(i,k,m.l,m.y0))bad='There is already a way up here';else if(linkAt(i,k,m.l-1,m.y0))bad='Stairs come up here already';
      if(t0(b)=='stairs'){b.x=i*CE;b.z=k*CE;b.a=(Math.round(Math.atan2(p.x-b.x,p.z-b.z)/(PI/2))+(dn?1:0))*PI/2}else{ // the top step faces you when it goes down

        let D0=0,v=-9;
        const lx=x-i*CE,lz=z-k*CE;
        for(let d=0;d<4;d++){
          const e=edge(m,i,k,d),u=up&&edge(up,i,k,d);
          if(e=='door'||e=='open'||e=='hatch'||u=='door'||u=='open')continue;
          const w=lx*DX[d]+lz*DZ[d];
          if(w>v){v=w;D0=d}
        }
        if(v==-9)bad=bad||'Needs a wall to lean on';
        b.d=D0;
        b.x=i*CE+DX[D0]*1.88;
        b.z=k*CE+DZ[D0]*1.88;
        b.a=D0*PI/2+PI
      }
      const R=t0(b)=='stairs'?1.5:0;
      for(const o of base.it)
        if(!o.link&&!ITEMS[o.t].flat&&!ITEMS[o.t].wall&&(Math.abs(o.y-b.y)<.3||Math.abs(o.y-b.y-LV)<.3)&&(R?Math.hypot(o.x-b.x,o.z-b.z)<R+Math.min(ITEMS[o.t].w,ITEMS[o.t].d)/2:inRect(o,i*CE+DX[b.d]*1.5,k*CE+DZ[b.d]*1.5,.55)))bad=bad||'Move the furniture first';
      if(R&&Math.hypot(p.x-b.x,p.z-b.z)<1.6)bad=bad||'Back up a little';
      b.g.position.set(b.x,b.y,b.z);
      b.g.rotation.y=b.a;
      return bad
    }
    b.a=Math.round(Math.atan2(p.x-x,p.z-z)/(PI/2))*PI/2+b.r*PI/4;
    const C=Math.abs(Math.cos(b.a)),S=Math.abs(Math.sin(b.a)),hx=(C*I.w+S*I.d)/2,hz=(S*I.w+C*I.d)/2;
    x=Math.round(x*8)/8;
    z=Math.round(z*8)/8;
    const curve=c&&I.bend?CURVES.aim(b,c,x,z,b.a):null, // furniture for round walls picks its own place
      nest=c&&I.quarter&&SUPPORT.nest(c.m,x,z,b.from); // and a quarter plot clicks into a farm dome
    if(nest){
      x=nest.x;
      z=nest.z;
      b.a=nest.a
    }
    else if(curve&&(!curve.free||SKYP(c.m.t))){
      x=curve.x;
      z=curve.z;
      b.a=curve.a
    }
    else if(c&&ROUND.soft(c.m)){
      const s=ROUND.snap(c.m,I,x,z,b.r,b.a);
      x=s.x;
      z=s.z;
      b.a=s.a
    }
    else if(c){
      const{m,i,k}=c;
      let lx=x-i*CE,lz=z-k*CE;
      const lim=HALL(m.t)?1.15:2.12;
      for(let d=0;d<4;d++){if(edge(m,i,k,d)=='open')continue;const e=I.brim||(DX[d]?hx:hz),al=lx*DX[d]+lz*DZ[d];if(al+e>lim){const o=lim-e-al;lx+=DX[d]*o;lz+=DZ[d]*o}}
      x=i*CE+lx;
      z=k*CE+lz
    }
    else if(y==null){const[l,a]=I.big?groundUnder(x,z,I.w,I.d,b.a,4):groundUnder(x,z,hx*2,hz*2);y=I.root?l+(a-l)*.35:a+(I.big?.05:-.02);b.steep=a-l>(I.steep||I.legs||.8)}
    b.x=x;
    b.y=y;
    b.z=z;
    b.top=top?2:1;
    const me={t:b.t,x,z,r:b.a};
    b.g.position.set(x,y,z);
    b.g.rotation.y=b.a;
    if(!c&&I.clear){const no=I.clear(x,y,z);if(no)return no}
    const pts=o=>{
      const d=ITEMS[o.t],c=Math.cos(o.r),s=Math.sin(o.r),L=[];
      if(d.pts)return d.pts.map(([u,v])=>[o.x+u*c+v*s,o.z-u*s+v*c]);
      for(const u of[-1,-.5,0,.5,1])for(const v of[-1,-.5,0,.5,1])L.push([o.x+u*d.w*.48*c+v*d.d*.48*s,o.z-u*d.w*.48*s+v*d.d*.48*c]);
      return L
    };
    if(!c){
      if(top&&!pts(me).every(([X,Z])=>roofAt(X,Z,y)))return'Needs flat roof all the way round';
      if(!top&&b.steep&&y!=null&&!fm.get(Math.round(x/CE)+','+Math.round(z/CE)))return'Too steep here. Put a foundation under it';
      if(pts(me).some(([X,Z])=>baseSolid(X,y+.4,Z)))return'Something is in the way';
      for(const o of city.b)if(Math.hypot(o.x-x,o.z-z)<TYPES[o.t].r+Math.max(hx,hz))return'Too close to the '+TYPES[o.t].name.toLowerCase()
    }
    const P=pts(me);
    for(const o of base.it){
      if(o==b.from||Math.abs(o.y-y)>1||ITEMS[o.t].wall||ITEMS[o.t].small)continue;
      const d=ITEMS[o.t];
      if(!!d.flat!=!!I.flat&&!o.link)continue;
      if(o.link&&I.flat&&o.t=='ladder')continue;
      if(o.t=='stairs'||ITEMS[o.t].lift?P.some(([X,Z])=>Math.hypot(X-o.x,Z-o.z)<1.42):P.some(([X,Z])=>inRect(o,X,Z))||pts(o).some(([X,Z])=>inRect(me,X,Z)))return'Something is in the way'
    }
    if(c&&c.m.t=='quay'&&P.some(([X,Z])=>QUAY.local(c.m,X,Z)[1]>1.9))return'The docks stay free';
    if(c&&P.some(([X,Z])=>SUPPORT.mast(c.m,X,Z,.03)||!MONO.stand(cellAt(X,y+.3,Z)||c,X,Z,0)||!QUAY.stand(c.m,X,Z,0)||!SKY.holds(cellAt(X,y+.3,Z)?.m||c.m,X,Z)))return'Something is in the way';
    if(c&&!SKY.roomy(c.m,I,x,z))return'Too close to the glass';
    // a giant rug lies on the floor, not through the outer walls
    if(c&&I.flat&&I.w>CE&&!ROUND.soft(c.m)&&rim(I,x,z).some(([X,Z])=>!cellAt(X,y+.3,Z)))return'Too big for this room';
    if(c&&!I.flat){
      if(P.some(([X,Z])=>{
        const w=cellAt(X,y+.3,Z);
        if(!w)return true;
        const dn=linkAt(w.i,w.k,w.l-1,w.m.y0);
        if(dn&&(dn.t!='ladder'?Math.hypot(X-dn.x,Z-dn.z)<1.45:Math.abs(w.x-DX[dn.d]*1.5)<.6&&Math.abs(w.z-DZ[dn.d]*1.5)<.6))return true;
        return false
      }))return'Something is in the way';
      if(P.some(([X,Z])=>{const w=cellAt(X,y+.3,Z);return[0,1,2,3].some(d=>/door|hatch/.test(edge(w.m,w.i,w.k,d))&&w.x*DX[d]+w.z*DZ[d]>(ROUND.soft(w.m)?ROUND.doorway(w.m):1.35)&&Math.abs(w.x*DZ[d]-w.z*DX[d])<.8)}))return'Keep the doorway clear'
    }
    if(D.dry&&!I.flat&&inRect(me,p.x,p.z,.3))return'Back up a little';
    return''
  }
  return hung(b,I)
}
// a thing on the wall, shown where it goes. '' when nothing hangs there yet
function hung(b,I){
  b.g.position.set(b.x,b.y,b.z);
  b.g.rotation.y=b.a;
  const near=(o,w)=>Math.min(w=='w'?1.2:.9,(ITEMS[o.t][w]+I[w])/2-.02);
  return base.it.some(o=>o!=b.from&&ITEMS[o.t].wall&&Math.hypot(o.x-b.x,o.z-b.z)<near(o,'w')&&Math.abs(o.y-b.y)<near(o,'h'))?'Something hangs there':''
}
const t0=b=>b.t;
function newRoom(m){
  base.m.push(m);
  refreshBase();
  if(DOME(m.t))SUPPORT.furnish(m);
  if(SKYP(m.t))SKY.furnish(m);
  if(PIECES[m.t].kit)TOWN.furnish(m)
}
function placePart(){
  const b=bp;
  if(!b)return;
  if(b.bad)return say(b.bad);
  const t=b.t;
  SOUND.place();
  TOOLBAR.made(b.g.position.x,b.g.position.y+(PIECES[t]?1.7:.5),b.g.position.z);
  if(PIECES[t])LEVEL.apply(b.lift);
  if(b.mod){
    const m=b.mod,to={i:b.i,k:b.k,l:b.l,y0:b.y0,r:HALL(t)||RAMP(t)?b.rr:b.r};
    endPart();
    GUIDE.note('moved');
    FIX.carry(m,to,HALL(t)||RAMP(t)?0:to.r-m.r);
    cancel();
    after();
    return
  }
  if(t=='found'){pay(t,1);base.f.push({i:b.i,k:b.k,y0:b.y0});after()}
  else if(DECKS.is(t)){pay(t,1);DECKS.place(b);after()}
  else if(PIECES[t]){
    const shut=FIX.sealed().length;
    pay(t,1);
    const m={t,i:b.i,k:b.k,l:b.l,y0:b.y0,r:HALL(t)||RAMP(t)?b.rr:b.r%(t=='quay'?4:2),w:{}};
    if(t=='stop')m.w=MONO.doors(t,m);
    else if(t=='quay')m.w=QUAY.doors(m);
    else if(SKYP(t))m.w=SKY.walls(m,ROUND.begin(m));
    else if(first(t)!=plain(t))for(const[i,k]of cellsOf(m))for(let d=0;d<4;d++)m.w[i+','+k+','+d]=first(t);
    newRoom(m);
    if(b.span)BRIDGE.finish(b.span,m);
    if(FIX.sealed().length>shut){
      // a new base: next you pick where its door goes
      after();
      cancel();
      if(!FIX.door(m))lock();
      return
    }
    after();
    bubble(b.g.position.x,b.y0+1,b.g.position.z,40,3)
  }
  else if(WALLS[t]){
    const shut=FIX.sealed().length;
    pay(t,1);
    if(freeWall(b.q.m,t))refund(t);
    if(!freeWall(b.q.m,b.q.e))refund(b.q.e);
    b.q.m.w[b.q.i+','+b.q.k+','+b.q.d]=t;
    after();
    FURNISH.hides(b.q,t);
    if(shut&&!FIX.sealed().length){
      cancel();
      lock();
      return say(D.dry?'Now you can go in and out here':coarse?'Your base has a door. Swim to it and tap Go inside':'Your base has a door. Aim at it and press E to go inside')
    }
  }
  else{
    const from=b.from,q={t,x:b.x,y:b.y,z:b.z,r:b.a,out:ITEMS[t].out&&!D.dry?ITEMS[t].sea?b.top:1:0,crop:from?from.crop:0,age:from?from.age:POWER.charged(t),s:from?from.s:undefined,old:from?from.old:0};
    if(ITEMS[t].snap)Object.assign(q,{link:1,i:b.i,k:b.k,l:b.l,y0:b.y0,d:b.d});
    if(from&&from.name)q.name=from.name;
    if(from){from.g.visible=true;dropItem(from);b.from=null}else pay(t,1);
    addItem(q);
    if(from&&b.on)TABLETOP.follow(b.on,from,q);
    if(q.out){tidyDecor();ores.draw()}
    save();
    if(from){GUIDE.note('moved');cancel();lock();return}
    if(ITEMS[t].sign){cancel();return SIGNS.edit(q)}
  }
  if(lastPtr!='mouse'||short(t)||ITEMS[t]?.snap){cancel();lock()}else{b.bad='.';b.up=b.used=0;lock()}
}
const placeHint=()=>`${JOINS.words(bp)}Click to place${turns(bp)?', wheel or R to turn':''}${PIECES[bp.t]?', E higher, Q lower':''}, right click or B to go back`;
/* shared by swimming, walking and the pod */
function baseAim(dt){
  if(bp)aimPart();
  D.hint3=(D.hint3||0)-dt;
  if(D.hint3<0){
    D.hint3=.12;
    D.look=bp||hold||D.climb?null:look3(D.dry?3.3:6);
    const v=verb(D.look);
    if(D.dry||v){
      $('aimT').textContent=bp?bp.bad||(coarse?'':placeHint()):(v?(coarse?v:'E: '+v):D.look&&D.look.it?SEEDS.word(D.look.it)||ITEMS[D.look.it.t].n:'')+(D.look&&D.look.it?SEEDS.more(D.look.it):'');
      if(D.dry){const a=$('act');if(v)a.textContent=v.replace('Climb ','').replace('Go inside','Go in');a.hidden=!v}
    }
  }
}
let growT=0;
function baseStep(dt,t){
  growT+=dt;
  if(growT>2){grow(growT);growT=0}
  const p=cam.position,less=closer();
  HOME.step(t);
  KEEPSAKES.step(dt);
  SHOWS.step(t);
  FURNISH.step(dt);
  PAINTS.step(dt);
  OUTSIDE.step(dt);
  SKY.step(dt);
  JOINS.step();
  MONUMENTS.step(dt,t);
  HOMES.step(dt);
  FARAWAY.step(dt);
  LEAN.step(dt);
  FISHFARM.step(t);
  TRAPS.step(t);
  WATER.step(dt);
  DEPOT.step(dt,t);
  GOODS.step(dt);
  KEEPER.step(dt);
  for(const q of base.it){
    if(q.t!='oxygen'&&!ITEMS[q.t].stop||POWER.on(q))for(const[m,f]of q.g.userData.an)f(m,t);
    const d=p.distanceTo(q.g.position);
    // furniture leaves out its small parts sooner than things in the sea, and is not drawn at all from far off
    const far=FARAWAY.away(q)||!q.out&&d>(ITEMS[q.t].seen?400:ITEMS[q.t].small?TABLETOP.SHOWN*(coarse?.6:1):coarse?28:48)*less,fine=!far&&d<(coarse?7:q.out?22:14)*less;
    if(q.far!=far||q.fine!=fine){
      q.far=far;
      q.fine=fine;
      for(const o of q.g.children)if(!o.userData.fine)o.visible=!far&&!(o.isPoints&&q.g.userData.lit===false); // no glow without power
      q.g.traverse(o=>{if(o.userData.fine)o.visible=fine})
    }
    if((q.t=='filter'||q.t=='oxygen'&&POWER.on(q))&&!D.dry&&q.out&&R()<dt)bubble(q.x,q.y+2,q.z,1,.2)
  }
  for(const m of[...base.m,...base.f]){const d=p.distanceTo(m.g.position);m.g.traverse(o=>{if(o.userData.fine)o.visible=d<(coarse?20:48)*less+(o.userData.wide||0)})}
  if(!D.dry||!D.on){
    lampHome=false;
    OUTSIDE.lend(dt)
  }
  // the ceiling lamps: brighter as it gets dark outside
  U.uRoom.value=mix(U.uRoom.value,D.dry&&D.on||SLIPWAY.lit?mix(.42,.26,day):0,Math.min(1,dt*6));
  if(U.uRoom.value<.002)U.uRoom.value=0;
  // lamplight you see through the windows from outside: a warm glow at night
  U.uHome.value=mix(U.uHome.value,D.in||D.sub?0:D.dry&&D.on?.1:mix(1,.16,day),Math.min(1,dt*6))
}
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
// a click on a piece in the build menu: hold it, let go of it, or say why not
function pickPiece(k){
  if(TECH.no(k))return CATALOG.tell(k,true);
  if(bp&&bp.t==k){cancel();return lock()}
  if(TYPES[k]){
    if(hold&&hold.t==k)return cancel();
    if(D.dry||D.in)return say('Swim outside to build this');
    begin(k)
  }else if(NEEDS.tool(k))NEEDS.make(k);
  else if(D.in)return say('Swim outside to build this');
  else beginPart(k);
  if(bp&&bp.t==k||hold&&hold.t==k)CATALOG.used(k)
}
function drawParts(){
  const f=$('fixrow');
  f.hidden=D.in||!(base.m.length||base.f.length||base.it.length);
  f.children[0].onclick=()=>FIX.start('move');
  f.children[1].onclick=()=>FIX.start('apart');
  const t=$('tray'),x=t.scrollLeft,y=t.scrollTop;
  wantPic.clear(); // the page you are looking at comes first
  if(CATALOG.front){
    CATALOG.none(false);
    CATALOG.cards();
    return missing()
  }
  const P=CATALOG.parts();
  CATALOG.none(!P.some(p=>p[2].length||p[3]&&p[3].length));
  const piece=k=>{
    const b=document.createElement('button'),i=new Image,s=document.createElement('span');
    i.dataset.t=k;
    if(thumb[k])i.src=thumb[k];else if(!TYPES[k])picture(k);
    i.alt='';
    s.textContent=PN(k);
    b.append(i,s);
    const shut=TECH.no(k);
    b.className=shut?'':k=='auto'||k=='paint'?'big':bp&&bp.t==k||hold&&hold.t==k?'on':GUIDE.wants(k)?'want':'';
    if(shut)LOCKS.mark(b,k);
    else if(NEEDS.has(k)){const c=document.createElement('div');c.className='cost';c.textContent='Made';b.append(c)}
    else if(G.story){
      const c=document.createElement('div');
      c.className='cost';
      if(k=='auto')c.textContent='Pay per piece';else if(!COST[k].some(Boolean))c.textContent='Free';
      RK.forEach((q,j)=>{
        const n=COST[k][j];
        if(!n)return;
        const e=document.createElement('span'),o=document.createElement('i');
        o.style.background=RCOL[q];
        e.append(o,''+n);
        if(!G.dev&&G.res[q]<n)e.className='no';
        c.append(e)
      });
      HAUL.tag(k,c);
      b.append(c)
    }
    b.dataset.k=k;
    b.setAttribute('aria-label',PN(k)+(shut?', locked':k=='auto'?', you pay for each piece':G.story?', costs '+[...RK.map((q,j)=>COST[k][j]+' '+q),HAUL.words(k)].filter(Boolean).join(', '):''));
    b.onclick=()=>pickPiece(k);
    if(!shut&&k!='auto'&&k!='paint')b.append(CATALOG.starOf(k));
    return b
  };
  // one short list below the other, each under its own heading
  t.replaceChildren(...P.flatMap(([l,name,L,shut])=>{
    const B=L.map(piece);
    if(shut&&shut.length)B.push(CATALOG.folded(l,shut));
    if(!name)return B;
    const h=document.createElement('h3');
    h.dataset.l=l;
    h.textContent=name;
    return[h,...B]
  }));
  t.scrollLeft=x;
  t.scrollTop=y;
  CATALOG.place();
  missing()
}
// ask for every picture that is still to be made
function missing(){
  for(const i of document.querySelectorAll('#build img'))if(!i.src&&!TYPES[i.dataset.t])picture(i.dataset.t)
}
// the pictures are made one at a time, so a long list opens at once
const wantPic=new Set;
let picT=0;
function picture(k){
  wantPic.add(k);
  if(!picT)picT=setTimeout(nextPic,10)
}
function nextPic(){
  const[k]=wantPic;
  picT=0;
  if(!k)return;
  if(!thumb[k])thumb[k]=partThumb(k);
  wantPic.delete(k);
  for(const i of document.querySelectorAll('#build img,#crew .piece img'))if(i.dataset.t==k)i.src=thumb[k];
  if(wantPic.size)picT=setTimeout(nextPic,10)
}
// a whole piece by itself, as it looks from the outside
function partModel(t){
  let g;
  if(PIECES[t]){
    const w=PIECES[t].w,d=PIECES[t].d;
    if(DECKS.flat(t))g=build(kitB(DECKS.is(t)?DECKS.ghost(t):foundation([0,0,0,0])));else{
      const L=cellsOf({t,i:0,k:0,r:0});
      g=build(kitB(buildModule({
        t,
        r:0,
        i:0,
        k:0,
        l:0,
        cells:L.map(([i,k])=>({
          x:i-(w-1)/2,
          z:k-(d-1)/2,
          e:[0,1,2,3].map(q=>t=='hall'||t=='bridge'?(q%2?'win':'door'):t=='turn'?(q<2?'door':'win'):RAMP(t)?'door':L.some(c=>c[0]==i+DX[q]&&c[1]==k+DZ[q])?'open':q==0&&i==(SKYP(t)?.soft&&PIECES[t].w>2?1:0)?'hatch':first(t)),
          hu:0,
          hd:0,
          top:false,
          legs:false
        }))
      })))
    }
  }else if(WALLS[t]){const k=new Kit;ROOMS.wall(k,t,CE,-2.35,1);g=build(kitB(k))}else g=itemG(t);
  if(DOME(t))SUPPORT.sample(g,t);
  if(SKYP(t))SKY.sample(g,t);
  if(PIECES[t]&&PIECES[t].kit)TOWN.sample(g,t);
  if(ITEMS[t]&&ITEMS[t].sample)ITEMS[t].sample(g);
  if(ITEMS[t]&&ITEMS[t].grow){const B=cropB(t,ITEMS[t].plant||(ITEMS[t].tree?'orange':t=='plot'?'pumpkin':'tomato'),3),m=new T.Mesh(B.a,mLeaf);g.add(m)}
  return g
}
// `size`: in dots, when it is shown bigger than in the menus
function partThumb(t,size){
  const g=partModel(t);
  const done=ITEMS[t]?.out&&FOOTING.bare(g);
  g.rotation.y=WALLS[t]?-.45:ITEMS[t]&&ITEMS[t].wall?-.3:.55;
  g.updateMatrixWorld(true);
  const bb=new T.Box3;
  g.traverse(o=>{if(o.isMesh)bb.expandByObject(o)});
  if(PIECES[t])bb.min.y=Math.max(bb.min.y,-1.2);
  const c=bb.getCenter(new T.Vector3),s=bb.getSize(new T.Vector3),z=Math.max(s.y*.62,s.x*.42)*1.08,k=new T.PerspectiveCamera(22,1.26,.1,300);
  k.position.set(c.x,c.y+z*1.9,c.z+z*5.4);
  k.lookAt(c);
  const pic=snap(g,k,{size,ground:0xb8b0a0,hemi:1.5,sun:0xfff4e0,bright:2.2,from:[5,8,7]});
  if(done)done();
  if(PIECES[t])g.traverse(o=>{if(o.isMesh)o.geometry.dispose()}); // built for this picture alone: don't leave it on the graphics card
  return pic
}
