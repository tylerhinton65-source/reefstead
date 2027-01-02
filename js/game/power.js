/* ---------- Power: what makes it, what uses it, and which things share it ----------
   Everything you build passes power on to whatever is within RANGE of it, so the grid grows with the base.
   Cables appear by themselves, and monorail tracks carry power any distance. Things that share are a "grid" (q.pg).
   Things joined without a track are a "base" (q.hb): Base 1, Base 2, in the order you built them. A grid with too little goes dark, never breaks:
   rooms stay dry and fill your tank slowly, trains wait at the platform, plants grow slowly.
   Only survival uses power. Rooms from saves made before power existed bring their own supply (q.old). */
const POWER=(()=>{
const RANGE=18,FAR=32,WIDE={mine:3}, // how far anything passes power on, and how far a pylon does. A mine joins as soon as its near side is within reach
  // Until Jan 1 2027 it was twice as far, and pylons were hardly needed (Tyler: "make our power grid less wide so that pylons are more
  // necessary"). What stood before then keeps its old reach among itself, so no base loses its power (`kept`)
  WAS=36,WASFAR=60,
  // One power is KW kilowatts. Only what the player reads is in kW: Tyler, Dec 31 2026, "2 rafts giving me like 28 kw lol my whole roof
  // array is about 10 irl". Now two rafts say 10 kW and a heater half a one. Always write it with kw(), everywhere
  KW=.24,kw=v=>{const n=v*KW;return String(Math.abs(n)<9.95?+n.toFixed(1):Math.round(n))},
  // what one battery holds, in hours of one power. In games with the survival rules one battery and one raft last a small base the
  // whole first night: two domes, air, heater and water filter (Tyler, same day)
  KEEPS=()=>G.craft?140:70,
  // and the first two you build come this full, because the first evening is too close to fill one (the scripted player, Dec 30 2026)
  NEW=.6;
let HOUR=420/24,STORE=70*HOUR; // HOUR: seconds in an hour of the game's day (CRAFT.day in warm.js). STORE: one battery
// what is in a battery you just built. Only the first two in a game: taking one apart and building it again must not fill it
function charged(t){
  if(!G.craft||t!='battery'||(G.said.charged||0)>1)return 0;
  G.said.charged=(G.said.charged||0)+1;
  return STORE*NEW
}
const kwh=v=>Math.round(v/HOUR*KW);
const SUN={solar:14,solarbig:48},HOLDS={battery:STORE,batbig:STORE*5}; // most a raft makes, and what a battery holds
const isBat=t=>!!HOLDS[t],holds=L=>L.reduce((a,q)=>a+HOLDS[q.t],0);
const USE={hall:1,bridge:1,turn:1,ramp:1,roomS:2,roomM:3,roomL:5,domeS:1,domeM:2,domeC:2,domeL:4,domeF:2,bedgrow:1,seaplot:1,filter:2,tidefilter:2,farmdome:2,bigdome:4,round:4,long:5,wide:7,oval:9,twist:4,spire:3,grand:8,fishfarm:2,dorm:3,bath:2,canteen:3,bar:3,gym:3,cinema:4,swim:4,shops:4,workshop:4,oxygen:2,heater:2,heatbig:5,kitchen:1,food1:1,food7:1,kstove:1,desk:1,tank:1,tv:1,radar:1,bill:1,billt:2,tvt:2,station:6,dock:4,mine:2,...MONUMENTKIT.USE};
for(const t in PIECES)if(PIECES[t].was)USE[t]=USE[PIECES[t].was]; // furnished domes
const ABOUT={
  station:'Connect two stations and trains run between them. Tracks carry power too.',
  stop:'A hall you can walk into, with an elevator to the platform. Join it to your rooms with corridors.',
  dock:'Build submarines here and park them.',
  quay:'A room with a harbour in front, for building and parking submarines. Join it with a corridor.',
  turbine:'Turns in the current, day and night.',
  solar:(SOLARKIT.floats?'Floats in the sun':'Turns to the sun all day')+'. Makes nothing at night, so pair it with a battery.',
  solarbig:'Turns to the sun all day. Makes nothing at night, so pair it with a battery bank.',
  geo:'Runs on the heat of the vent, day and night.',
  mine:'Digs this deposit by itself, straight into your stores.'
};
let NIGHT=190; // seconds without enough sun for a solar raft
// a game with longer days has longer nights, and batteries that hold as many hours
function pace(){
  HOUR=CRAFT.day/24;
  STORE=KEEPS()*HOUR;
  SUN.solar=G.craft?21:14;
  SUN.solarbig=G.craft?72:48;
  HOLDS.battery=STORE;
  HOLDS.batbig=STORE*5;
  NIGHT=190/420*CRAFT.day;
  // with the survival rules the fridge is where food is kept, and it takes a little power (Tyler, Dec 31 2026)
  for(const t in ITEMS)if(ITEMS[t].fridge&&!ITEMS[t].cook)USE[t]=G.craft?1:0
}
let grids=[],bases=[],sig='',feetWas=null,wait=0,count=0,cables=null,told=null,ends=[]; // ends: where hanging cables were tied, for the tests

/* ---- how much ---- */
const HEAD=.8; // the way every turbine faces: into the one current that runs through this sea
const flow=(x,z)=>ss(.32,.68,fbm(x*.021+50,z*.021+9));   // 0 calm water, 1 strong current
const HEAT=60; // a geothermal plant, day and night
const makes=(t,x,z,d=day*WEATHER.sun())=>t=='geo'?HEAT:t=='turbine'?Math.round(8+8*flow(x,z)):SUN[t]?Math.round(SUN[t]*d):0;
// new games start with the sun alone: the turbine comes with the aircraft carrier's pack (tech.js)
const late=()=>!!G.craft&&!!TECH.no('turbine');
const first=()=>late()?'solar':'turbine',RAFT=SOLARKIT.word, // solar panel, or solar raft
  word=()=>late()?'a '+RAFT:'a turbine',either=()=>late()?'a '+RAFT:'a turbine or a '+RAFT;
const isGen=t=>t=='turbine'||t=='geo'||!!SUN[t];
const made=b=>makes(b.t,b.x,b.z); // what this one makes right now
const uses=t=>USE[t]||0;
const on=o=>!G.story||!LEAKS.wet(o)&&!TROUBLE.off(o)&&(!o.pg||o.pg.on||!!o.out&&!uses(o.t)&&!isBat(o.t));

/* ---- who shares with whom ---- */
// the places of everything built while power still reached twice as far
const kept=new Set,spot=(x,z)=>Math.round(x)+','+Math.round(z);
function nodes(){
  const N=[],of=new Map;
  for(const m of base.m){
    if(of.has(m))continue;
    const n={pts:[],own:[],low:m.y0-.5,cell:1},Q=[m];
    of.set(m,n);
    while(Q.length){
      const q=Q.pop();
      n.own.push(q);
      for(const[i,k]of cellsOf(q)){
        n.pts.push([i*CE,k*CE])
      }
      for(const o of joined(q))if(!of.has(o)){of.set(o,n);Q.push(o)}
    }
    N.push(n)
  }
  for(const q of base.it){
    const c=q.out==2?roofAt(q.x,q.z,q.y):!q.out&&cellAt(q.x,q.y+.5,q.z),n=c&&of.get(c.m); // on a roof it is part of the room
    q.pg=null;
    if(ITEMS[q.t].free)continue; // lamps and garden beds need no cable
    if(n)n.own.push(q);else N.push({pts:[q.t=='pylon'?[q.x,q.z,FAR]:[q.x,q.z]],own:[q],q:q.out&&q,pole:q.t=='pylon'})
  }
  for(const f of base.f)N.push({pts:[[f.i*CE,f.k*CE]],own:[],low:f.y0-1,cell:1});
  for(const b of city.b)if(b.m&&of.get(b.m))of.get(b.m).own.push(b);else if(uses(b.t)||isGen(b.t))N.push({pts:[[b.x,b.z]],own:[b],b});
  return N
}
function wire(){
  const N=nodes(),E=[],lines=[],was=kept.size?N.map(n=>n.pts.filter(p=>kept.has(spot(p[0],p[1])))):[],
    sets=()=>{const up=N.map((_,i)=>i),find=i=>up[i]==i?i:up[i]=find(up[i]);return[find,(i,j)=>{i=find(i);j=find(j);if(i==j)return false;up[i]=j;return true}]},
    [find,join]=sets(),[findB,joinB]=sets();
  for(const l of city.l){
    const a=N.findIndex(n=>n.b==l.a||n.own.includes(l.a)),b=N.findIndex(n=>n.b==l.b||n.own.includes(l.b));
    if(a>=0&&b>=0)join(a,b)
  }
  for(let i=0;i<N.length;i++)for(let j=0;j<i;j++){
    let d=1e9,e=null;
    const near=(P,Q)=>{for(const p of P)for(const q of Q){const v=Math.hypot(p[0]-q[0],p[1]-q[1]);if(v<d){d=v;e=[p,q]}}},pole=N[i].pole||N[j].pole;
    near(N[i].pts,N[j].pts);
    d-=(WIDE[N[i].b?.t]||0)+(WIDE[N[j].b?.t]||0);
    if(d<=(pole?FAR:RANGE)){E.push([d,i,j,e]);continue}
    if(d>(pole?WASFAR:WAS)||!kept.size)continue;
    d=1e9;
    near(was[i],was[j]);
    if(d<=(pole?WASFAR:WAS))E.push([d,i,j,e])
  }
  E.sort((a,b)=>a[0]-b[0]);
  for(const[d,i,j,e]of E){
    if(!N[i].pole&&!N[j].pole)joinB(i,j); // a pylon carries power, like a track, but not air
    if(join(i,j)&&!(N[i].cell&&N[j].cell&&d<CE*1.5))lines.push([e,N[i],N[j]]) // pieces that touch need no cable
  }
  const by=new Map,local=new Map;
  N.forEach((n,i)=>{
    const r=find(i);
    if(!by.has(r))by.set(r,{gen:[],bat:[],own:[],use:0,old:0,rooms:0,make:0,on:true});
    const g=by.get(r),l=findB(i);
    if(!local.has(l))local.set(l,{own:[],pts:[],rooms:0,use:0,g});
    const h=local.get(l);
    h.pts.push(...n.pts);
    for(const q of n.own){
      if(q.pg){g.on=g.on&&q.pg.on;g.keep=g.keep||q.pg.keep} // keep the lights as they were while the wiring changes
      q.pg=g;
      q.hb=h;
      h.own.push(q);
      h.use+=uses(q.t);
      if(PIECES[q.t])h.rooms++;
      g.own.push(q);
      g.use+=uses(q.t);
      g.old+=q.old||0;
      if(PIECES[q.t])g.rooms++;
      if(isGen(q.t))g.gen.push(q);
      if(isBat(q.t))g.bat.push(q)
    }
  });
  grids=[...by.values()].filter(g=>g.own.length);
  bases=[...local.values()].filter(h=>h.own.length);
  let c=0;
  for(const m of base.m)if(!m.hb.name)m.hb.name=`Base ${++c}`;
  bases.sort((a,b)=>(a.name||'z').localeCompare(b.name||'z',undefined,{numeric:true}));
  draw(lines)
}
// where cables plug in: [how far out, how high] all the way round, or a list of places [x, y, z] on the building
const PORT={turbine:[2,1.95],solar:[2.2,.45],solarbig:[3,.6],geo:[7.2,1.4],station:[2.35,1.1],
  dock:[[-6.4,1.4,5.6],[6.4,1.4,5.6],[-6.4,1.4,-.5],[6.4,1.4,-.5],[-5,1.4,-6],[5,1.4,-6]],
  mine:[[1.6,.42,1.6],[-1.6,.42,1.6],[1.6,.42,-1.6],[-1.6,.42,-1.6]]};
// the plug on n that faces the point `to`: i inside the building, o outside it, g where the cable meets the sand
function socket(n,to){
  const o=n.b||n.q,t=o&&(PORT[o.t]||[1,.4]);
  if(!o)return null;
  let x=o.x,z=o.z,far=t[0],y=t[1],co=Math.cos(o.r||0),si=Math.sin(o.r||0);
  if(Array.isArray(far)){
    const at=t.map(([a,h,b])=>[o.x+a*co+b*si,h,o.z-a*si+b*co]),D=v=>Math.hypot(v[0]-to[0],v[2]-to[1]);
    at.sort((a,b)=>D(a)-D(b));
    [x,y,z]=at[0];
    far=.3
  }
  let dx=to[0]-x,dz=to[1]-z;
  const l=Math.hypot(dx,dz)||1;
  dx/=l;
  dz/=l;
  if(n.q){
    // the edge of the item's own box
    const d=ITEMS[o.t],a=Math.abs(dx*co-dz*si),b=Math.abs(dx*si+dz*co);
    far=Math.min(d.w/2/Math.max(a,1e-3),d.d/2/Math.max(b,1e-3))
  }
  y+=o.y;
  const p=(r,h)=>[x+dx*r,h,z+dz*r];
  return{i:p(far-.25,y),p:p(far-.1,y),o:p(far+.2,y),g:[x+dx*(far+1.1),z+dz*(far+1.1)]}
}
// where a hanging cable from a pylon should land on a base: the nearest room, unless a corridor is much nearer
const CLOSER=12;
function landing(n,to){
  let best=null,bd=1e9;
  for(const m of n.own)if(PIECES[m.t])for(const[i,k]of cellsOf(m)){
    const d=Math.hypot(i*CE-to[0],k*CE-to[1]),w=d+(HALL(m.t)||RAMP(m.t)?CLOSER:0);
    if(d<=WASFAR&&w<bd){bd=w;best=[i,k]}
  }
  return best
}
// where a hanging cable ends on n, whose nearest point is `at`: a pylon's arm, a building's plug, or a post on a room's roof
const ray=new T.Raycaster,DOWN=new T.Vector3(0,-1,0);
function top(n,at,to){
  if(n.pole)return[at[0],n.q.y+POWERKIT.POLE+.02,at[1]];
  const s=socket(n,to);
  if(s)return s.o;
  const c=landing(n,to)||[Math.round(at[0]/CE),Math.round(at[1]/CE)],x=c[0]*CE,z=c[1]*CE,l=Math.hypot(to[0]-x,to[1]-z)||1,
    L=n.own.filter(m=>PIECES[m.t]&&m.g&&cellsOf(m).some(q=>q[0]==c[0]&&q[1]==c[1])),
    high=Math.max(n.low+1.1,...L.map(m=>m.y0+m.l*LV+LV+.35));
  // feel for the real roof from above, near the edge first: a curved corridor or a round tower does not fill its square
  const skin=[];
  for(const m of L){m.g.updateMatrixWorld(true);m.g.traverse(o=>{if(o.isMesh&&!o.userData.fine)skin.push(o)})}
  const spots=[1.8,1.35,.9,.45,0].map(r=>[x+(to[0]-x)/l*r,z+(to[1]-z)/l*r]);
  // the middle line of a bend lies towards the corner it turns round
  for(const m of L)if(HALL(m.t)){const q=shapeAt(m,c[0],c[1]);if(q.k=='bend'){const e=(q.d+1)%4;spots.unshift([x+(DX[q.d]+DX[e])*.73,z+(DZ[q.d]+DZ[e])*.73])}else spots.splice(0,4)}
  // a dome leaves the corners of its squares empty, and the post stood there in mid-air (Tyler, Jan 2 2027). So it goes
  // on the dome itself, a little way in, where the roof is less steep. On a tower only when nothing else is there
  for(const m of L)if(SKYP(m.t)){
    const[X,Z]=SKY.mid(m),f=Math.hypot(to[0]-X,to[1]-Z)||1,R=SKYP(m.t).R||5;
    const on=[R-1.6,R*.5,0].map(r=>[X+(to[0]-X)/f*r,Z+(to[1]-Z)/f*r]);
    ROUND.soft(m)?spots.unshift(...on):spots.push(...on)
  }
  for(const[X,Z]of spots){
    ray.set(va.set(X,high+14,Z),DOWN);
    const hit=ray.intersectObjects(skin,false)[0];
    if(hit&&hit.point.y>high-LV+1)return[X,hit.point.y+.55,Z]
  }
  return[x,high,z]
}
// what holds that end up: a plug on a building, a short post on a roof
function hang(k,n,p,to){
  if(n.pole)return;
  const s=socket(n,to);
  if(s){k.st(s.i,s.o,.2,GRY,16);return}
  const[x,y,z]=p;
  k.cy(.2,.24,.28,x,y-.62,z,DRKC,0,20); // sunk in, so it has no gap under it on a slope
  k.cy(.05,.09,.6,x,y-.3,z,GRY,0,14);
  k.cy(.09,.1,.12,x,y,z,TEA,.25,18)
}
function strand(k,a,b){
  const L=Math.hypot(b[0]-a[0],b[2]-a[2]),n=Math.max(4,Math.round(L/2.5)),P=[];
  for(let i=0;i<=n;i++){
    const t=i/n,x=mix(a[0],b[0],t),z=mix(a[2],b[2],t),y=mix(a[1],b[1],t)-Math.min(2.2,L*.05)*4*t*(1-t);
    P.push([x,i&&i<n?Math.max(y,H(x,z)+.5):y,z]) // over a rise in the sea floor, not through it
  }
  k.pipe(P,.055,DRKC);
  P.forEach(([x,y,z],i)=>{if(i&&i<n&&i%3==0)k.sp(.1,x,y,z,YEL)})
}
// how high a cable may come under the rooms of n: below the lowest floor right there. A base with a slope has floors at several heights
function under(n,x,z){
  let y=99;
  for(const m of n.own)if(PIECES[m.t]&&cellsOf(m).some(([i,k])=>Math.abs(i*CE-x)<CE/2+.3&&Math.abs(k*CE-z)<CE/2+.3))y=Math.min(y,m.y0+m.l*LV-.5);
  return y<99?y:n.cell&&!n.own.length?n.low:99
}
function draw(lines){
  if(cables){scene.remove(cables);cables.geometry.dispose();cables=null}
  ends=[];
  if(!lines.length)return;
  const k=new Kit;
  for(const[[a,b],A,B]of lines){
    const d=Math.hypot(b[0]-a[0],b[1]-a[1]);
    if(d<2)continue;
    if(A.pole||B.pole){const p=top(A,a,b),q=top(B,b,a);hang(k,A,p,b);hang(k,B,q,a);strand(k,p,q);ends.push(p,q);continue}
    const pa=socket(A,b),pb=socket(B,a),s=pa?pa.g:a,e=pb?pb.g:b,L=Math.hypot(e[0]-s[0],e[1]-s[1]),P=[];
    const n=Math.max(2,Math.round(L/1.5)),dx=(b[0]-a[0])/d,dz=(b[1]-a[1])/d,bend=Math.min(1.2,L*.12)*Math.sin(a[0]+b[1]);
    // side by side: straight from plug to plug
    const close=(e[0]-s[0])*dx+(e[1]-s[1])*dz<.5;
    if(close){const x=(s[0]+e[0])/2,z=(s[1]+e[1])/2;P.push([x,H(x,z)+.12,z])}
    else for(let i=0;i<=n;i++){
      const w=Math.sin(i/n*PI)*bend,x=mix(s[0],e[0],i/n)-dz*w,z=mix(s[1],e[1],i/n)+dx*w;
      P.push([x,H(x,z)+.12,z])
    }
    // up off the sand and into a plug on each building
    if(pa)P.unshift(pa.p,pa.o);
    if(pb)P.push(pb.o,pb.p);
    for(const t of[pa,pb])if(t){
      k.st(t.i,t.o,.2,GRY,16);
      k.st(t.o,t.o.map((v,i)=>v+(t.o[i]-t.i[i])*.35),.15,YEL,16)
    }
    for(const p of P)p[1]=Math.min(p[1],under(A,p[0],p[2]),under(B,p[0],p[2]));
    // straight up into the bottom of a room, and never through its floor
    for(const[n,[x,y,z]]of[[A,P[0]],[B,P[P.length-1]]])if(n.low!=null)k.cy(.1,.1,Math.max(.1,under(n,x,z)-y+.1),x,(y+under(n,x,z)+.1)/2,z,DRKC,0,8);
    k.pipe(P,.1,DRKC);
    k.pipe(P.map(([x,y,z])=>[x-dz*.17,y-.03,z+dx*.17]),.045,YEL);
    P.forEach(([x,y,z],i)=>{if(i%3==1&&y<H(x,z)+.5)k.bx(.6,.12,.2,x,H(x,z)+.08,z,GRY,0,Math.atan2(dx,dz))})
  }
  cables=new T.Mesh(k.geo(),mHull);
  cables.receiveShadow=true;
  scene.add(cables)
}

/* ---- lights on, lights off ---- */
const mDark=wet(std({color:0x9aa6ad})),lit=mDark.onBeforeCompile;
mDark.onBeforeCompile=s=>{lit(s);s.uniforms.uGlow={value:.03};s.uniforms.uCab={value:.1};s.uniforms.uRoom={value:0};s.uniforms.uHome={value:0}};
// the same for window glass and for plants: without power there is no lamplight to see from outside
const mPaneOff=mPane.clone(),mLeafOff=wet(std({side:T.DoubleSide,envMapIntensity:.4}),{sway:.006}),leafLit=mLeafOff.onBeforeCompile;
mPaneOff.uniforms={...mPane.uniforms,uHome:{value:0}};
mLeafOff.onBeforeCompile=s=>{leafLit(s);s.uniforms.uRoom={value:0};s.uniforms.uHome={value:0}};
const OFF=new Map([[mHull,mDark],[mPane,mPaneOff],[mLeaf,mLeafOff]]),LIT=new Map([...OFF].map(([a,b])=>[b,a]));
function dress(g,v){
  const u=g.userData,n=g.children[g.children.length-1]?.id; // a new crop or a new part starts out lit
  if((u.lit??true)==v&&(v||u.parts==n))return;
  u.lit=v;
  u.parts=n;
  g.traverse(o=>{
    if(o.isPoints)o.visible=v;
    else if(o.material)o.material=(v?LIT:OFF).get(o.material)||o.material
  })
}

/* ---- every frame ---- */
// the glowing columns in a battery stand as high as its charge
function gauge(q){
  const d=ITEMS[q.t].dyn,v=clamp(q.age/HOLDS[q.t],0,1),A=q.g&&q.g.userData.an;
  if(A)d.forEach((p,i)=>{
    if(p.gauge==null)return;
    A[i][0].position.y=p.gauge;
    A[i][0].scale.y=Math.max(.004,v)
  })
}
function flowOf(g,dt){
  g.make=g.old+g.gen.reduce((a,b)=>a+made(b),0);
  const cut=TROUBLE.cut(g);
  if(g.keep&&!cut){g.on=true;g.keep=false} // the fuse is back in
  const cap=holds(g.bat),had=g.bat.reduce((a,q)=>a+(q.age||0),0);
  let have=clamp(had+(g.make-(g.on?g.use:0))*dt,0,cap);
  g.on=g.make>0&&g.make>=g.use||(g.on?have>0:have>cap*.15);
  if(cut){g.keep=g.keep||g.on;g.on=false}
  g.full=cap?have/cap:null;
  // a battery keeps its charge in the save slot plants use for age. All in one grid are equally full
  for(const q of g.bat){
    q.age=cap?have/cap*HOLDS[q.t]:0;
    gauge(q)
  }
}
function step(dt,t){
  SOLAR.step(dt);
  if(SOLARKIT.floats){
    for(const b of city.b)if(SUN[b.t])float(b.g,b.x,b.y,b.z,t,b.t);
    if(hold&&SUN[hold.t])float(hold.g,hold.g.position.x,hold.g.position.y,hold.g.position.z,t,hold.t)
  }else if(hold&&SUN[hold.t])SOLAR.hold(hold);
  if(!G.story){if(cables)draw([]);grids=[];bases=[];sig='';panel.hidden=true;edge.visible=false;return}
  mDark.envMapIntensity=mHull.envMapIntensity*.45;
  // something new is wired up at once: for half a second the goal line said that it had no power (tests/live.js, Jan 2 2027)
  if((wait-=dt)<0||feetL!=feetWas||city.b.length!=count){
    wait=.4;
    count=city.b.length;
    const s=city.b.map(b=>b.id).join()+'|'+city.l.map(l=>l.a.id+'-'+l.b.id).join();
    if(s!=sig||feetL!=feetWas){sig=s;feetWas=feetL;wire();for(const g of grids)flowOf(g,0)}
    show()
  }
  reach(dt);
  for(const g of grids){flowOf(g,dt);for(const q of g.own)if(q.g)dress(q.g,on(q))}
  for(const l of city.l)dress(l.g,on(l.a))
}
/* Time that passes while you sleep: batteries run down until the sun is back. Gives the grids that went dark on the way, and after how many
   seconds. With `look` nothing changes: it only tells what is going to happen. */
function skip(secs,look){
  const out=new Map,STEP=10;
  for(const g of grids){
    const cap=holds(g.bat);
    let have=g.bat.reduce((a,q)=>a+(q.age||0),0),on=g.on;
    for(let t=0;t<secs;t+=STEP){
      const d=sunAt((city.time+t/CRAFT.day)%1),make=TROUBLE.cut(g)?0:g.old+g.gen.reduce((a,b)=>a+makes(b.t,b.x,b.z,d),0);
      have=clamp(have+(make-(on?g.use:0))*STEP,0,cap);
      on=make>0&&make>=g.use||(on?have>0:have>cap*.15);
      if(!on&&!out.has(g))out.set(g,t+STEP)
    }
    if(!look)for(const q of g.bat)q.age=cap?have/cap*HOLDS[q.t]:0
  }
  return out
}
const SUNWARD=Math.atan2(.355,.215); // where the sun stands (main.js)
// the old rafts, when SOLARKIT.LOOK is 'float' (js/solar.js)
function float(g,x,y,z,t,type){
  const[[c],[r],top]=g.userData.an,h=SURFACE.level(x,z,t),wide=type=='solarbig'?6:3.2,far=wide>4?70:45;
  r.position.y=h-y-.05;
  const rock=wide>4?.018:.045; // the bigger raft lies steadier
  r.rotation.set(Math.sin(t*.9+x)*rock,0,Math.sin(t*.7+z)*rock);
  if(top){
    // the panels follow the sun and turn back overnight
    top[0].position.copy(r.position);
    top[0].quaternion.copy(r.quaternion);
    top[0].rotateY(SUNWARD-g.rotation.y+(1-day)*1.3)
  }
  c.scale.y=Math.max(.1,h-y-.4-c.position.y);
  const p=cam.position,d=Math.hypot(p.x-x,p.y-h,p.z-z);
  for(const q of top?[r,top[0]]:[r])q.traverse(o=>{if(o.userData.fine)o.visible=d<far});
  if(D.on&&!ride&&!D.dry&&!D.sub&&Math.abs(D.p.y-h)<1.3){  // you can't swim through the raft
    const dx=D.p.x-x,dz=D.p.z-z,l=Math.hypot(dx,dz)||.01;
    if(l<wide){D.p.x=x+dx/l*wide;D.p.z=z+dz/l*wide}
  }
}

/* ---- adding something: what it joins, and what that leaves ---- */
// a pylon or a far battery has no name of its own: the base it shares power with
const kin=h=>h.name?h:bases.find(b=>b.name&&b.g==h.g)||h;
const aimed=()=>hold?{t:hold.t,x:hold.x,z:hold.z,from:hold.from}
  :bp&&bp.g.visible&&!WALLS[bp.t]&&!ITEMS[bp.t]?.wall&&!ITEMS[bp.t]?.free?{t:bp.t,from:bp.from,...(PIECES[bp.t]?{x:bp.i*CE,z:bp.k*CE}:{x:bp.x,z:bp.z})}:null;
function plan(a=aimed()){
  if(!G.story||!a||a.x==null)return null;
  const my=(a.t=='pylon'?FAR:RANGE)+(WIDE[a.t]||0),near=bases.map(h=>[h,Math.min(...h.pts.map(p=>{
    const d=Math.hypot(p[0]-a.x,p[1]-a.z);
    return d<=Math.max(my,(p[2]||RANGE)+(WIDE[a.t]||0))?d:1e9
  }))]).filter(q=>q[1]<1e9).sort((p,q)=>p[1]-q[1]).map(q=>q[0]),
    named=near.filter(h=>h.name),g=[...new Set(near.map(h=>h.g))],sum=k=>g.reduce((n,q)=>n+q[k],0),add=a.from?0:1;
  return{a,near,h:named[0]||near.map(kin).find(h=>h.name)||near[0]||null,named,
    use:sum('use')+add*uses(a.t),make:sum('make')+add*makes(a.t,a.x,a.z),had:sum('make'),
    moreMake:named.length?add*SUPPORT.airMake(a.t):0}
}
function planText(t){
  const p=plan();
  if(t=='pylon'){
    const n=p&&p.a.t==t?[...new Set(p.near.map(kin).map(h=>h.name).filter(Boolean))]:[];
    return` Carries power ${toFeet(FAR,5)}.`+(n.length>1?` Joins ${n[0]} and ${n[1]}.`:n.length?` Joins ${n[0]}.`:p&&p.near.length?' Joins what is near.':bases.length?' Too far from your base to join it.':'')
  }
  if(!p||p.a.t!=t||p.a.from)return uses(t)?` Uses ${kw(uses(t))} kW.`:isBat(t)?` Stores ${kwh(HOLDS[t])} kWh of spare power for the night.`:'';
  const n=p.h&&(p.h.name||'This grid'),both=p.named.length>1?` Joins ${p.named[0].name} and ${p.named[1].name}.`:'';
  if(isGen(t))return(n?` ${n} goes from ${kw(p.had)} to ${kw(p.make)} kW.`:base.m.length?' Too far from your base to join it.':' Everything you build near it grows its reach.')+both;
  if(isBat(t))return(n?` Joins ${n} and stores ${kwh(HOLDS[t])} kWh of spare power for the night.`:' Too far from your base to join it.')+both;
  if(!uses(t))return both;
  if(!p.near.length)return base.m.length?` Uses ${kw(uses(t))} kW. Too far from your base to join it.`:` Uses ${kw(uses(t))} kW.`;
  return(p.use>p.make?` ${n} will need ${kw(p.use-p.make)} kW more.`:` ${n} will use ${kw(p.use)} of ${kw(p.make)} kW.`)+both
}

/* ---- the glowing line on the sand: how far power reaches, growing as you aim something new ----
   What you see is what connects (Tyler, Jan 2 2027: "copper mine was within the power area but still not getting power"). Each grid has a line
   of its own. They used to melt into one, also round a mine that no cable reached, so that mine looked as if it stood inside. A piece with
   nothing to give and no room gets no line, and neither does the one in your hand when it is too far off to join. */
const edge=new T.Mesh(new T.BufferGeometry,new T.MeshBasicMaterial({color:0x3df0dc,transparent:true,opacity:.9,depthWrite:false,fog:false,side:T.DoubleSide}));
edge.visible=false;
edge.frustumCulled=false;
scene.add(edge);
let edgeT=0,edgeKey='',aimText='';
function reach(dt){
  const v=!D.dry&&!ride&&(!!hold||!!bp&&!WALLS[bp.t]||!!sel&&!!sel.hb);
  edge.visible=v;
  if((edgeT-=dt)>0)return;
  edgeT=.12;
  aimText=bp?planText(bp.t):'';
  if(!v)return;
  const a=aimed(),near=a&&a.x!=null?plan(a).near:[],j=near.length+(a?Math.round(a.x)+','+Math.round(a.z):'')+(a?a.t=='pylon':'')+'|'+bases.map(h=>h.pts.length+':'+h.pts[0]).join();
  if(j==edgeKey)return;
  edgeKey=j;
  const P=[],S=new Map,gives=h=>h.name||h.g.rooms||h.g.gen.length||h.g.bat.length;
  for(const h of bases)if(gives(h))S.set(h.g,[...(S.get(h.g)||[]),...h.pts]);
  if(a&&a.x!=null){
    // it joins every grid within reach into one
    const mine=[[a.x,a.z,a.t=='pylon'?FAR:RANGE]],G=new Set(near.map(h=>h.g).filter(g=>S.has(g)));
    for(const g of G){mine.push(...S.get(g));S.delete(g)}
    if(G.size||!S.size||isGen(a.t))S.set(a,mine)
  }
  for(const C of S.values())C.forEach(([x,z,w=RANGE],i)=>{
    if(Math.hypot(x-cam.position.x,z-cam.position.z)>RANGE*4)return;
    for(let n=0;n<150;n++){
      const q=n/150*PI*2,X=x+Math.sin(q)*w,Z=z+Math.cos(q)*w;
      if(!C.some((c,k)=>k!=i&&(c[0]!=x||c[1]!=z||k<i)&&Math.hypot(c[0]-X,c[1]-Z)<(c[2]||RANGE)-.01)){
        // one dash, bent to the sand
        const v=(s,r)=>{const u=q+s*.013,a=x+Math.sin(u)*r,b=z+Math.cos(u)*r;return[a,H(a,b)+.5,b]},A=v(-1,w-.25),B=v(1,w-.25),E=v(1,w+.25),F=v(-1,w+.25);
        P.push(...A,...B,...E,...A,...E,...F)
      }
    }
  });
  edge.geometry.dispose();
  edge.geometry=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(P,3))
}

/* ---- the base's part of the top bar: only the base you are at (Tyler, Dec 30 2026). bases.js warns about the others ---- */
const panel=document.createElement('div'),PE={};
panel.id='pwr';
panel.hidden=true;
panel.innerHTML='<h3><span></span><small></small></h3>'+[['p','Power'],['b','Battery'],['o','Oxygen']].map(([c,n])=>
  `<section class="${c}"><b>${n}</b><span></span><i></i><small></small></section>`).join('');
for(const c of['p','b','o']){const s=panel.querySelector('.'+c);PE[c]={s,v:s.querySelector('span'),t:s.querySelector('small')}}
let stay=''; // the name of the base you were at last
const PH=panel.querySelector('h3 span'),PL=panel.querySelector('h3 small'),PT=document.createElement('p');
$('near').prepend(panel);
$('under').prepend(PT);
const txt=(e,s)=>{if(e.textContent!=s)e.textContent=s};
// used and more are what is there and what the piece in your hand would add
// bad: 'low' is red and needs you, 'bat' is yellow, running on battery
function cell(e,v,used,more,top,bad,note){
  txt(e.v,v);
  dial(e.s,used/top,more/top);
  txt(e.t,note);
  e.s.className=e.s.className[0]+(bad?' '+bad:'')
}
function here(){
  const p=D.p,c=D.dry&&cellAt(p.x,p.y-.6,p.z);
  if(c)return c.m.hb;
  let d=18,b=null;
  // the one you just were at stays a little longer, or it would come and go at the edge
  for(const h of bases)for(const q of h.pts){const v=Math.hypot(q[0]-p.x,q[1]-p.z)-(h.name&&h.name==stay?12:0);if(v<d){d=v;b=h}}
  return b
}
// what will go wrong tonight, if anything
function tonight(g){
  if(!g.gen.some(b=>SUN[b.t]))return'';
  const lack=g.use-g.old-g.gen.reduce((a,b)=>a+(SUN[b.t]?0:makes(b.t,b.x,b.z)),0),miss=lack*NIGHT-holds(g.bat);
  if(lack<=0||miss<=0)return'';
  const n=Math.ceil(miss/STORE),b=Math.ceil(miss/HOLDS.batbig);
  return`${g.bat.length?'Your batteries won\'t last the night':'Nothing keeps the power on tonight'}. ${n==1?'One more battery':n<4||TECH.no('batbig')?n+' more batteries':b==1?'A battery bank':b+' battery banks'} would cover it.`
}
function show(){
  const on1=D.on&&!D.in&&!D.sub&&!ride,pl=on1&&(bp||hold)?plan():null,at=on1?pl&&pl.h||(q=>q&&kin(q))(here()):null,h=at;
  panel.hidden=!h;
  stay=h&&h.name||'';
  if(!h){told=null;txt(PT,'');return}
  const g=h.g,a=SUPPORT.air(h),mine=pl&&pl.h==h,make=mine?pl.make:g.make,more=mine?pl.use-g.use:0,use=g.use+more,
    adds=mine&&(more||make!=g.make),bat=g.on&&g.make<g.use;
  panel.className=g.on?'':'off';
  txt(PH,h.name||'Outpost');
  txt(PL,g.on?SUPPORT.status(h):TROUBLE.cut(g)?'Fuse blown':'No power');
  // the numbers are what is there now. What the piece in your hand would change is the white part of the gauge and the note
  cell(PE.p,g.make||bat?`${kw(g.use)}/${kw(g.make)} kW`:`Needs ${kw(g.use)} kW`,g.use,more,Math.max(use,make,1),bat?'bat':use>make?'low':'',
    adds?use>make?`${kw(use-make)} kW short with this`:`${kw(make-use)} kW to spare with this`:
    bat?'Running on battery':!make?'Add '+(late()?'a ':'a turbine or ')+RAFT:use>make?`Needs ${kw(use-make)} kW more`:`${kw(make-use)} kW to spare`);
  // it shows before there is one too, so you think of the night early
  PE.b.s.hidden=g.full==null&&!h.rooms;
  if(g.full==null)cell(PE.b,'None',0,0,1,'','Keeps power for the night');
  if(g.full!=null){
    const d=g.make-g.use,cap=holds(g.bat),left=g.full*cap;
    cell(PE.b,Math.round(g.full*100)+'%',g.full,0,1,d<0?g.full<.15?'low':'bat':'',
      `${kwh(left)}/${kwh(cap)} kWh`);
    // how long that lasts stands behind it, and goes first when the bar is full (css/topbar.css)
    PE.b.t.dataset.left=d<0&&g.on?`, ${Math.max(1,Math.round(left/-d/HOUR))} h left`:''
  }
  PE.o.s.hidden=!h.rooms;
  if(h.rooms){
    // percent of oxygen in the air, 21 is normal (life.js), and how many people its generators support
    const then=mine&&pl.moreMake?`, ${a.make+pl.moreMake} with this`:'';
    cell(PE.o,SUPPORT.percent(a),a.level,0,1,a.free?'':SUPPORT.grade(a.level)>1?'low':a.make<a.use||SUPPORT.grade(a.level)?'bat':'',
      a.free?'Fresh in every room':!g.on&&h.own.some(q=>q.t=='oxygen')?'Off without power':!a.make&&!then?'Add a generator':
      then?`For ${a.make}${then}`:a.make<a.use?`For ${a.make} of ${a.use} people`:`${a.level<.993?'Rising, for':'Air for'} ${a.make} people`)
  }
  txt(PT,tonight(g)||WARM.shortText(h)||MINELIGHT.text());
  if(!g.on&&told!=g&&!bp&&!hold&&!TROUBLE.cut(g)){
    if(!told)say(g.gen.length?`The power is out here. Add ${late()?'':'a turbine, '}a ${RAFT} or a battery.`:`No power here yet. Build ${either()} nearby.`);
    told=g
  }
  if(g.on)told=null
}
const note=t=>!G.story?'':planText(t);
function holdText(h){
  if(h.t=='turbine'){const c=flow(h.x,h.z);return`${c>.7?'Strong':c>.3?'Good':'Gentle'} current here. Makes ${kw(makes(h.t,h.x,h.z))} kW.`+planText(h.t)}
  if(h.t=='geo')return`Makes ${kw(HEAT)} kW, day and night.`+planText(h.t);
  if(SUN[h.t])return`Makes up to ${kw(makes(h.t,0,0,1))} kW by day.`+planText(h.t);
  return(ABOUT[h.t]||TYPES[h.t].txt)+note(h.t)
}
function cardText(b){
  if(!ABOUT[b.t])return'';
  if(b.t=='mine')return MINES.text(b);
  if(isGen(b.t))return`${ABOUT[b.t]} Making ${kw(makes(b.t,b.x,b.z))} kW now.`;
  return on(b)?`${ABOUT[b.t]} Uses ${kw(uses(b.t))} kW.`:`No power, so it's switched off. It needs ${kw(uses(b.t))} kW from ${either()} nearby.`
}
const itemText=q=>isBat(q.t)?`${Math.round((q.age||0)/HOLDS[q.t]*100)}% full, ${kwh(q.age||0)} of ${kwh(HOLDS[q.t])} kWh. Fills from spare power and keeps the lights on at night.`:'';
const roomNear=p=>{let d=1e9,r=null;for(const m of base.m){const v=Math.hypot(m.i*CE-p.x,m.k*CE-p.z);if(v<d){d=v;r=m}}return r};
const gridAt=p=>{const c=cellAt(p.x,p.y-.6,p.z),m=c?c.m:roomNear(p);return m?m.pg:null};
const baseAt=p=>{const c=cellAt(p.x,p.y-.6,p.z),m=c?c.m:roomNear(p);return m?m.hb:null};
const roomOn=p=>{const c=cellAt(p.x,p.y-.6,p.z),m=c?c.m:roomNear(p);return!m||on(m)};

/* ---- the next thing to aim for, shown above the build list ---- */
// a base in the dark, for the goal line. With more than one it says which, and where: power put down at home does nothing for the other
function dim(){
  const h=bases.find(h=>h.rooms&&!h.g.on);
  if(!h)return null;
  const night=COLONY.night(),what=late()?`a ${RAFT} and a battery`:night?'a turbine':`a turbine, ${RAFT} or battery`; // in the dark only a turbine helps at once
  if(!h.name||bases.filter(q=>q.rooms).length<2)return[`Your base has no power. Add ${what} nearby${night?late()?', or sleep until the sun is back':', it turns at night too':''}.`,50];
  const m=h.own.find(q=>base.m.includes(q));
  return[`${h.name} has no power${m?LEAKS.way(m.i*CE,m.k*CE):''}. Put ${what} beside it.`,50]
}
/* Once the guide is done nothing asked for power before a night any more, and a town that grows had its heaters off nearly every night (the
   scripted player, Dec 30 2026). So with the survival rules the goal line asks in the afternoon, like the guide does (`evening` in guide.js) */
/* Once the Magpie's pack is open you know how power works: no goal asks for panels or batteries any more, and a dark base is your own doing
   (Tyler, Jan 2 2027: "i deserve to be burned here haha"). What goes wrong is still said, by PAM and at the bottom of the screen */
const yours=()=>!!G.craft&&TECH.tree()&&TECH.opened('galleon');
function dusk(cost){
  if(yours())return null;
  if(!G.craft||GUIDE.at||city.time<.42||city.time>.68)return null;
  if(!grids.some(g=>g.rooms&&g.on&&g.own.some(q=>WARM.isHeat(q.t))&&nightLack(g)>0))return null;
  const t=late()?grids.some(g=>g.rooms&&mean(g)<g.use)?sun():store():'turbine',c=cost(t);
  return short(t)?c:[`Build a ${(TYPES[t]?TYPES[t].name:PN(t)).toLowerCase()} before dark, or the heaters go off`,c[1]]
}
function goal(cost){
  const has=t=>city.b.filter(b=>b.t==t).length;
  if(!base.m.length)return cost(ROUND.first());
  if(!city.b.some(b=>isGen(b.t))&&!base.m.some(m=>m.old))return cost(first());
  if(grids.some(g=>g.rooms&&!g.on))return yours()?null:dim();
  if(!base.it.some(q=>ITEMS[q.t].grow))return cost(ROUND.farm());
  if(!has('dock')&&!TECH.no('quay'))return cost('quay');
  if(TECH.no('stop')||!has('station')&&COLONY.L.length<TOWN.TUNE.town)return null; // a train is for a town, not for one room
  if(!has('station'))return cost('stop');
  if(has('station')<2)return['Build a second Monorail station somewhere far off',50];
  if(!city.l.length)return['Go up to a station platform and connect a track',75];
  if(!MONO.rode&&!MONO.hinted)return[coarse?'Take the elevator up to a station platform and tap the button to ride':'Take the elevator up to a station platform and press E at the doors to ride',90];
  return null
}

/* ---- saves ---- */
// r: a save from after power began to reach less far, w: what stood before that
const dumpP=()=>({v:2,r:1,...(kept.size?{w:[...kept].join(' ')}:{}),o:base.m.map(q=>+(q.o2??1).toFixed(3)),m:base.m.map(q=>q.old||0),i:base.it.map(q=>q.old||0),b:city.b.map(q=>q.old||0)});
// everything that stands now keeps the old reach. Ready-made cities are laid out for it
function keep(){
  for(const n of nodes())for(const p of n.pts)kept.add(spot(p[0],p[1]));
}
function loadP(s,B){
  sig='';feetWas=null;wait=0;grids=[];bases=[];told=null;edgeKey='';
  kept.clear();
  if(!G.story)return;
  if(s&&s.r)for(const k of(s.w||'').split(' '))k&&kept.add(k);
  else keep();
  base.m.forEach((m,i)=>m.o2=s&&s.o&&s.v>1?s.o[i]??1:1); // before Jan 1 2027 this was another scale (v 1), so those start with fresh air
  const set=(L,a)=>L.forEach((q,i)=>{if(q)q.old=s?a&&a[i]||0:uses(q.t)});
  set(base.m,s&&s.m);
  set(base.it,s&&s.i);
  set(B,s&&s.b)
}
document.body.classList.toggle('solo',SOLO);
// what a grid makes on average, day and night together
const MEAN=7.6/14;
const mean=g=>g.old+g.gen.reduce((a,b)=>a+(SUN[b.t]?SUN[b.t]*MEAN:makes(b.t,b.x,b.z)),0);
// kWh a base will be short of in one night, with its batteries full
/* A town on sun and batteries alone, before the carrier's pack brings the turbine: once it is big, the Magpie's large ones are what to
   build, or you would be asked for eight small ones in a row */
const most=f=>Math.max(0,...grids.filter(g=>g.rooms).map(f));
const store=()=>!TECH.no('batbig')&&most(nightLack)>STORE*3?'batbig':'battery';
const sun=()=>!TECH.no('solarbig')&&most(g=>g.use-mean(g))>SUN.solar*MEAN*2?'solarbig':'solar';
const nightLack=(g,more=0)=>(g.use+more-g.old-g.gen.reduce((a,b)=>a+(SUN[b.t]?0:makes(b.t,b.x,b.z)),0))*NIGHT-holds(g.bat);
// for the page about your base (supply.js): what one of these makes on average, day and night together, and what one battery is good for over a night
const gives=t=>SUN[t]?SUN[t]*MEAN:t=='geo'?HEAT:12,covers=t=>HOLDS[t]/NIGHT;
return{gives,covers,get NIGHT(){
  return NIGHT
},yours,keep,kw,charged,pace,skip,under,at:()=>D.on&&!D.sub&&!ride&&!D.in?(q=>q&&kin(q))(here())||null:null,cell,nightLack,dusk,mean,store,sun,first,word,dim,dark:mDark,mats:[mPaneOff,mLeafOff],isBat,isSun:t=>!!SUN[t],HEAD,step,on,uses,makes,isGen,flow,note,holdText,cardText,itemText,roomOn,gridAt,baseAt,goal,plan,get aimText(){
  return aimText
},get bases(){
  return bases
},get ends(){
  return ends
},dump:dumpP,load:loadP,RANGE,get grids(){
  return grids
},wire}
})();
