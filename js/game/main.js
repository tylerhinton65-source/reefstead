/* ---------- Saving: this browser only ---------- */
let menuUp=true; // where each game is kept: js/game/saves.js
document.body.classList.add('menu');
const dump=()=>({
  v:1,
  b:city.b.map(b=>[b.t,b.x,b.z,+b.r.toFixed(3),b.p]),
  l:city.l.map(l=>[city.b.indexOf(l.a),city.b.indexOf(l.b)]),
  time:city.time,
  all:city.all,
  best,
  base:dumpBase(),
  ...(G.story?{pw:POWER.dump(),...MINES.dump(),...GLASS.dump(),...HAUL.dump(),...CARRY.dump(),...CARGO.dump(),...GOODS.dump(),...COLONY.dump(),...GUESTS.dump(),...WEATHER.dump(),...CURRENTS.dump(),...STORIES.dump(),...MONO.dump(),...LEAKS.dump(),...TROUBLE.dump(),...GEAR.dump(),...REGROW.dump(),...TRAPS.dump(),...PINS.dump(),...WARM.dump(),...PONY.dump(),...WEAR.dump(),...GUIDE.dump()}:{}),
  pl:PLACES.dump(),
  lt:LOOT.dump(),
  ...(G.story?{nd:NEEDS.dump(),...FOOD.dump(),...SEEDS.dump(),inv:INV.dump(),...SUPPORT.dump(),...CAMP.dump(),...VISIT.dump()}:{}),
  wl:WILDS.dump(),
  ...WAYPOINTS.dump(),
  subs:fleet.map(e=>[e.i,...e.s.p.toArray(),e.s.yaw,...ABOARD.dump(e)].map(v=>+v.toFixed(2))),
  ...(G.story?{story:1,cn:1,...(SHIP.b?{boat:1}:{}),...(INTRO.due?{of:1}:{}),res:{...G.res},air:G.air,p:(VISIT.spot()||[...(FILM.was||D).p.toArray(),(FILM.was||D).yaw]).map(v=>+v.toFixed(2)),in:D.in&&!D.camp?1:0,told:G.told,told3:G.told3,kit:G.kit,hello:G.hello,said:{...G.said},...(G.tree?{tree:G.tree,...TECH.dump()}:{}),...(G.domes?{dm:2}:{}),...(G.show?{city:G.show}:{}),...CHIMES.dump(),...NOOKS.dump(),...VEIL.dump(),...BONES.dump(),...UNDER.dump()}:{})
});
function save(){if(!menuUp)SAVES.write()}
/* Older saves were made when hills stood round the home reef. Rooms keep their height and get longer legs, buildings find the ground
   by themselves, and this brings down what stood on the sand. */
function settleItems(before){
  const top=(q,h)=>{
    const I=ITEMS[q.t],C=Math.abs(Math.cos(q.r)),S=Math.abs(Math.sin(q.r)),w=(C*I.w+S*I.d)/2,d=(S*I.w+C*I.d)/2;
    let a=-1e9;
    for(const u of[-1,0,1])for(const v of[-1,0,1])a=Math.max(a,h(q.x+u*w,q.z+v*d));
    return a
  };
  for(const q of base.it){
    if(q.out!=1||q.link||fm.get(Math.round(q.x/CE)+','+Math.round(q.z/CE)))continue; // what is on a foundation stays there
    q.y+=top(q,H)-top(q,before);
    q.g.position.y=q.y
  }
}
function load(s){
  restTune();
  G.story=!!s.story;
  G.out=0;
  NAP.stop();
  G.crafted=!!s.cr; // began with them, whatever the switch says
  G.craft=CRAFT.of(s); // the new survival rules (warm.js), before anything asks about them
  POWER.pace();
  $('fade').style.opacity=0;
  document.body.classList.toggle('story',G.story);
  $('mMode').textContent=G.story?'Go to sandbox':'Go to survival';
  clearFleet();
  (s.subs||[]).forEach(a=>SUBS[a[0]]&&addSub(...a));
  G.toldS=s.subs&&s.subs.length||0;
  Object.assign(G.res,{iron:0,sand:0,copper:0,glass:0,pearl:0,silk:0},s.res);
  GLASS.clear();
  HAUL.clear();
  CLAMS.clear();
  SILK.clear();
  CARGO.clear();
  // older saves had ore in the bag and in the subs' holds: it all goes in the pool
  RK.forEach((k,i)=>{
    G.res[k]+=s.bag&&+s.bag[k]||0;
    for(const a of s.subs||[])G.res[k]+=Math.round(a[8+i])||0
  });
  packKey='';
  WEAR.load(s);
  TRAPS.load(s);
  GEAR.load(s); // before the quick slots and the blueprints, which ask what you have made
  G.air=s.air??GEAR.firstAir();
  G.told=s.told;
  G.told3=s.told3;
  G.said={...s.said}; // remarks made once in a whole game, and iron cut by hand (js/game/voice.js)
  G.hello=s.hello; // the base computer has introduced itself
  G.kit=s.kit;
  G.show=s.city; // which plan a finished city was built from (showcase.js)
  CHIMES.load(s);
  NOOKS.load(s);
  BONES.load(s);
  UNDER.load(s);
  TECH.load(s); // the bigger buildings start locked (tech.js)
  ROOMS.soft=!!s.dm; // warehouses with round corners, too
  G.domes=s.dm; // a game that begins with domes, without square rooms in its build list (js/game/domes.js)
  TOOLBAR.reset();
  INV.reset(s.inv);
  ores.L.forEach(o=>o.hp=fullOf(o));
  REGROW.load(s);
  while(city.b.length)dropB(city.b[0]);
  loadBase(s.base,s.dm==1,!s.cn); // cn: the corners of a dome are what the save says (domes.js, cornered)
  // low: 1 without the hills round home, 2 with the gorge in the Tall Kelp too, 3 with the dunes of the Long Sands, 4 with the hills of Turtle Meadows
  if(!(s.wl?.low>3))settleItems([groundBefore,groundFlat,groundSmooth,groundDunes][s.wl?.low||0]);
  PLACES.load(s.pl||{seen:[],got:[]});
  WILDS.load(s.wl);
  VEIL.load(s);
  LOOT.load(s.lt||s.p&&{got:[]});
  best=s.best||0;
  city.all=!!s.all;
  city.time=s.time??.3;
  SHIP.set(G.story&&s.boat);
  VISIT.set(G.story,s);
  const B=s.b.map(a=>TYPES[a[0]]?addB(...a,false):null);
  MONO.adopt(B);
  QUAY.adopt(B);
  CRAG.fit(true); // before the tracks, which go round the rocks
  s.l.forEach(([i,j],n)=>{
    const q=s.mono&&s.mono.l&&s.mono.l[n]||[];
    if(B[i]&&B[j])addL(B[i],B[j],q[0],q[1])
  });
  POWER.load(s.pw,B);
  SUPPORT.upgrade();
  MINES.load(s,B);
  HAUL.load(s);
  CARRY.load(s);
  CARGO.load(s);
  GLASS.load(s,B);
  BELL.clear();
  COLONY.load(s);
  GUESTS.load(s);
  GOODS.load(s);
  KEEPER.load();
  STORIES.load(s);
  oldOutlines(s.todo);
  SUPPORT.load(s);
  MONO.load(s);
  LEAKS.load(s);
  TROUBLE.load(s,B);
  WEATHER.load(s);
  CURRENTS.load(s);
  QUAY.load();
  NEEDS.load(s);
  WARM.load(s);
  PONY.load(s);
  SEEDS.load(s);
  GUIDE.load(s);
  WAYPOINTS.load(s);
  PINS.load(s);
  INTRO.due=!!s.of;
  CAMP.load(s);
  TECH.settle();
  tidyDecor();
  ores.draw();
  lastOpen='';
  resHud();
  tick();
  if(G.story){cancel();select(null);if(s.p&&!s.in){D.p.fromArray(s.p);D.yaw=s.p[3];D.in=false;diveIn()}else podIn()}else if(D.on||D.in){D.in=false;diveOut()}
  CAMP.resume();
  if(ABOARD.lend())say(`Dev mode: your subs are parked ${SHIP.b?'on the reef under the boat':'by the pod'}`);
}
const START_STORY={get cr(){return CRAFT.on?1:0},v:1,story:1,boat:1,tree:4,veil:1,dm:2,fh:1,of:1,gd:{s:'crate',v:4},time:.25,best:0,b:[],l:[]}; // dm: domes instead of square rooms (domes.js), cr: the new survival rules (warm.js), fh: the first hour (gear.js), gd: the first goals (guide.js)
const go=st=>SAVES.play(st);
// behind the start screen: the pod on its reef, which is quick to load
const BACKDROP={v:1,time:.3,best:0,b:[['pod',0,0,.7,0]],l:[]};
const START={
  v:1,
  time:.3,
  best:0,
  b:[['spire',0,0,0,0],['station',-21,14,0,0],['station',25,-16,0,0],['station',15,33,0,0],['terrace',-34,-2,.4,18],['pods',-36,17,0,8],['dock',-8,-24,2.6,0],['turbine',-49,-15,.8,0],['turbine',-53,2,.8,0],['kelp',39,4,.3,0],['garden',-20,-4,0,0],['pods',32,30,0,0]],
  l:[[1,2],[1,3],[3,2]]
};

/* ---------- Day, night and the frame loop ---------- */
const DAY={fog:col('#269fb8'),top:col('#5cc8dc'),deep:col('#0d5572'),hemi:col('#c4f6ff')},NIT={fog:col('#07304c'),top:col('#124a70'),deep:col('#031a30'),hemi:col('#5c9fd8')},DUS={fog:col('#2f7f9c'),top:col('#f0889c'),deep:col('#123f63')};
// sunset has colors of its own: gold above, rose and violet far off. Sunrise keeps DUS
const EVE={fog:col('#94608e'),top:col('#ff8f3c'),deep:col('#2b2a70'),hemi:col('#d9a6c8'),sun:col('#ffa04e'),beams:col('#ff9440')},EVK={fog:.8,top:.88,deep:.75};
const SUNSET=.733,DAWNBEAMS=duskC.clone(); // SUNSET: the time of day when it is at its best
const c1=new T.Color;
let day=1;
LOOT.install({
  scene,H,Kit,build,bakeKit,U,gl,bubble,
  small:coarse,
  story:()=>G.story&&!G.dev,
  room:g=>RK.some(k=>g[k]&&!STORES.full(k))||!G.story,
  full:g=>STORES.tell(RK.find(k=>g[k])),
  has:c=>RK.every(k=>G.res[k]>=(c[k]||0)),
  take:c=>{for(const k of RK)G.res[k]-=c[k]||0;resHud()},
  give:g=>{if(!G.story)return;for(const k of RK)G.res[k]+=g[k]||0;resHud()},
  changed:()=>{packKey='';resHud();save()},
  sound:n=>SOUND.play(n),
  send:(x,y,z)=>DEPOT.send(x,y,z), // a little drone takes it home
  recall:()=>DEPOT.clear()
});
WILDS.install({
  hole:UNDER.hole,
  lip:UNDER.lip,
  scene,
  H,
  Kit,
  wet,
  std,
  U,
  ground2,
  mRock,
  mHalo:mHaloWild,
  haloGeo,
  RCOL,
  specks,
  weld,
  level:()=>level,
  ores,
  bubble,
  schools,
  jelly:jelly.userData.L,
  small:coarse,
  sun,
  hemi,
  kelpKind:26,
  story:()=>G.story&&!AQUA.on, // no piles of ore in the aquarium
  taken:(x,z,r)=>LOOT.near(x,z,r)||CAMP.taken(x,z,r)||NOOKS.taken(x,z,r)||ATLANTIS.street(x,z)||GALLEON.near(x,z,14)||GALLEON.littered(x,z,r+.5)||CARRIER.near(x,z,14)||HARBOR.street(x,z)||BABYLON.street(x,z)||city.b.some(b=>Math.hypot(b.x-x,b.z-z)<TYPES[b.t].r+r)||feetL.some(b=>Math.hypot(b.x-x,b.z-z)<b.r+r)||PLACES.sites.some(b=>Math.hypot(b.x-x,b.z-z)<TYPES[b.t].r+r)||VENTS.some(v=>Math.hypot(v.x-x,v.z-z)<5.4+r),
  bareAt:(x,z)=>CLAMS.bare(x,z)||CAMP.taken(x,z,1)||city.b.some(b=>Math.hypot(b.x-x,b.z-z)<TYPES[b.t].r*.8)||feetL.some(b=>onFeet(b,x,z,1.6)&&!DECKS.clear(b,H(x,z)+1.8)),
  all:()=>G.dev,
  marks:()=>CHART.marks()
});
CHART.install();
TRAVEL.install();
SURFACE.install({
  scene,
  cam,
  U,
  dome,
  specks,
  hemi,
  sun,
  Kit,
  build,
  bakeKit,
  H,
  bubble,
  dot,
  fx,
  small:coarse,
  dolphin:i=>{const m=new T.Mesh(SWIMMERS.leaper,mWave);m.scale.setScalar(.95-.12*i);return m}
});
// how much of its old light a clear night keeps: 1 is the night before Tyler asked for a slightly darker one (Dec 31 2026).
// Lamps, windows and glowing plants keep theirs, so home still shows from afar
const NIGHTLIGHT=.55;
const sunAt=a=>ss(.14,.25,a)*(1-ss(.68,.8,a)); // how much daylight at a time of day
function light(dt){
  if(jump!=null){let d=((jump-city.time)%1+1)%1;const s=dt*.22;if(d<s||d>1-1e-6){city.time=jump;jump=null}else city.time=(city.time+s)%1}else if(!(G.story&&(GUIDE.early||GUIDE.noon)))city.time=(city.time+dt/CRAFT.day)%1; // the first morning waits until you dive in
  const a=VEIL.noon??city.time;
  day=sunAt(a);
  const dk=Math.max(0,1-Math.abs(a-.72)/.08,1-Math.abs(a-.19)/.07);
  const eve=a>.5?dk:0;
  const m=(o,k)=>o.copy(NIT[k]).lerp(DAY[k],day).lerp(eve?EVE[k]:DUS[k],dk*(eve?EVK[k]:.55));
  m(c1,'fog');
  scene.fog.color.copy(c1);
  U.uFog.value.copy(c1);
  m(U.uTop.value,'top');
  m(U.uDeep.value,'deep');
  scene.fog.density=.62/(V.now+62);
  U.uMurk.value=1; // WILDS.update sets it near a landmark
  hemi.color.copy(NIT.hemi).lerp(DAY.hemi,day);
  hemi.color.lerp(EVE.hemi,eve*.6);
  hemi.intensity=mix(.42,.72,day);
  sun.intensity=mix(.55,2.05,day);
  U.uDay.value=day;
  const ev=mix(.16,.36,day);
  mHull.envMapIntensity=ev;
  mHide.envMapIntensity=mRock.envMapIntensity=mFish.envMapIntensity=mKelp.envMapIntensity=mFarm.envMapIntensity=mFan.envMapIntensity=mFlap.envMapIntensity=mCrab.envMapIntensity=mWhale.envMapIntensity=mDolphin.envMapIntensity=mShark.envMapIntensity=ev*.6;
  mGlass.envMapIntensity=mix(.7,2,day);
  sun.color.set(day>.5?0xfff1d0:0x8fc4ff).lerp(EVE.sun,eve*.9);
  duskC.copy(a>.5?EVE.beams:DAWNBEAMS);
  lights=mix(lights,pow<0?.3:1,Math.min(1,dt*2));
  U.uSun.value=mix(.07,.34,day);
  U.uGlow.value=(mix(1.500,.62,day)+eve*.35)*lights; // the city lights come on at sunset
  U.uWild.value=mix(.36,.62,day);
  // full daylight is a little softer: less of it straight from the sun, more from all around. Sunrise and sunset keep theirs
  const hard=day*(1-Math.min(1,SURFACE.uni.uDusk.value));
  sun.intensity-=.25*hard;
  hemi.intensity+=.1*hard;
  U.uSun.value-=.07*hard;
  mGlass.envMapIntensity-=.5*hard;
  // the night itself. Sunset and sunrise keep their colors
  const low=mix(1,NIGHTLIGHT,(1-day)*(1-dk));
  for(const c of[scene.fog.color,U.uFog.value,U.uTop.value,U.uDeep.value])c.multiplyScalar(low);
  hemi.intensity*=low;
  sun.intensity*=low;
  U.uSun.value*=low
}
let sx=1e9,sz=1e9;
let plT;
// the neighbours left a chart at Outpost 7: finding it puts a ? on the map for every far landmark
const charted=()=>PLACES.sites.some(b=>b.t=='outpost'&&b.seen);
function placeCard(e){
  const el=$('place'),d=e.place?TYPES[e.place.t]:e.region||0,q=e.find;
  // PAM reads a log aloud, with the words on screen (js/lore.js), so it needs no card
  if(q&&q.log&&VOICE.mode!='off'){
    SOUND.play('note');
    say(q.name+': kept in your journal');
    return save()
  }
  if(q){
    SOUND.play('note');
    NOTES.show(q); // js/game/notes.js
    return save()
  }
  el.firstChild.textContent=d.name;
  el.lastChild.textContent=d.sub;
  el.classList.add('on');
  clearTimeout(plT);
  plT=setTimeout(()=>el.classList.remove('on'),4200);
  SOUND.play('place');
  if(e.place&&e.place.t=='outpost'&&!menuUp)say('The neighbors left a sea chart. New places are marked ? on your map');
  save()
}
const push=(p,r)=>{
  for(const e of fleet){const q=e.s.p,R=e.d.body.l+r,dx=p.x-q.x,dz=p.z-q.z,l=Math.hypot(dx,dz)||.01;if(l<R&&Math.abs(p.y-q.y)<e.d.body.h+r){p.x=q.x+dx/l*R;p.z=q.z+dz/l*R}}
  for(const b of feetL){const R=b.r+r;if(p.y-b.y>b.h+r*.6)continue;const dx=p.x-b.x,dz=p.z-b.z,d=Math.hypot(dx,dz)||.01;if(d<R){p.x=b.x+dx/d*R;p.z=b.z+dz/d*R}}
  for(const b of[...city.b,...PLACES.sites]){const q=TYPES[b.t],R=q.r+r;if(q.own||p.y-b.y>q.h+r*.6)continue;const dx=p.x-b.x,dz=p.z-b.z,d=Math.hypot(dx,dz)||.01;if(d<R){p.x=b.x+dx/d*R;p.z=b.z+dz/d*R}}
};
const goal=new T.Vector3;
const swim=(m,x,y,z,r,yaw,roll,dt)=>{
  goal.set(x,y,z);
  if(!m.userData.cue){
    push(goal,r);
    push(goal,r)
  }
  if(!m.userData.on){m.position.copy(goal);m.userData.on=1}
  va.copy(goal).sub(m.position);
  m.position.addScaledVector(va,Math.min(1,dt*.9));
  const w=va.x*va.x+va.z*va.z>.4?Math.atan2(va.x,va.z):yaw,d=((w-m.rotation.y+PI)%(2*PI)+2*PI)%(2*PI)-PI;
  m.rotation.order='YXZ';
  m.rotation.y+=d*Math.min(1,dt*1.300);
  m.rotation.z=clamp(-d*.35,-.35,.35)+roll
};
let shR=75;
/* The sun only throws shadows inside a box round you (half as wide as shR), drawn again after every few metres. Its edge was a hard line that
   jumped ahead as you swam, so the shadow of a spire came in in pieces (Tyler, Jan 2 2027). Now they fade out before they get there: light.shadow.radius,
   which this kind of shadow has no use for, says how far they reach (js/game/thrift.js; 1: no fading) */
const shadeX=new T.Vector3,shadeY=new T.Vector3,shadeAt=new T.Vector3,RAY=new T.Vector3(42,110,26).normalize();
shadeX.set(0,1,0).cross(RAY).normalize();
shadeY.copy(RAY).cross(shadeX);
let sy=1e9;
function shadeBox(x,y,z){
  const R=!D.on?75:level>2?40:level?46:52,sh=sun.shadow;
  if(Math.hypot(x-sx,y-sy,z-sz)>(D.on?7:9)||shR!=R){
    if(shR!=R){
      shR=R;
      Object.assign(sh.camera,{left:-R,right:R,top:R,bottom:-R});
      sh.camera.updateProjectionMatrix();
      sh.normalBias=D.on?.09+.0015*(R-38):.25;
      sh.radius=D.on?R-9:1
    }
    sx=x;
    sy=y;
    sz=z;
    dirtyShadow=true
  }
  if(!dirtyShadow)return;
  // in whole dots of the shadow picture, or every edge trembles when it is drawn again
  const dot=2*R/sh.mapSize.x,at=shadeAt.set(sx,sy,sz),a=at.dot(shadeX),b=at.dot(shadeY);
  at.addScaledVector(shadeX,Math.round(a/dot)*dot-a).addScaledVector(shadeY,Math.round(b/dot)*dot-b);
  sun.target.position.copy(at);
  sun.position.copy(at).addScaledVector(RAY,120);
  sun.target.updateMatrixWorld();
  gl.shadowMap.needsUpdate=true;
  dirtyShadow=false
}
function step(dt){
  U.uT.value+=dt;
  keyMove(dt);
  light(dt);
  const t=U.uT.value;
  for(const b of city.b){
    if(b.age<1.2){
      b.age+=dt;
      const k=clamp(b.age/1.1,0,1),e=1-Math.pow(1-k,3);
      b.g.scale.set(1,Math.max(.01,e*(1+Math.sin(k*PI)*.08)),1);
      if(k>=1)b.g.scale.set(1,1,1);
      dirtyShadow=true
    }
    {
      const q=b.g.userData;
      for(const[m,f]of q.an)f(m,t+q.ph);
      const D=cam.position.distanceTo(b.g.position)-TYPES[b.t].r;
      b.g.traverse(o=>{if(o.userData.fine)o.visible=D<FINE})
    }
    if(TYPES[b.t].home||b.t=='kelp'){if(R()<dt*.12)bubble(b.x,b.y+TYPES[b.t].h*.8,b.z,3)}
    if(b.subs)b.subs.forEach(s=>moveSub(s,dt))
  }
  for(const d of decor){
    const q=d.im.boundingSphere.center.distanceTo(cam.position)-d.im.boundingSphere.radius,seen=q<d.see*SEE;
    CLOSEBY.show(d,q,seen);
    HERDS.take(d,q,seen)
  }
  HERDS.step();
  CRAG.step();
  const low=D.on||!!ride;
  shells.visible=farShells.visible=ferns.visible=low;
  PASTURE.g.visible=low||!coarse;
  baseStep(dt,t);
  POWER.step(dt,t);
  BASES.step(dt);
  MINES.step(dt);
  MINELIGHT.step(dt);
  GLASS.step(dt);
  HAUL.step(dt);
  CARRY.step(dt);
  CLAMS.step(dt);
  SILK.step(dt);
  CARGO.step(dt,t);
  COLONY.step(dt,t);
  GUESTS.step(dt);
  STORIES.step(dt);
  BELL.step(dt,t);
  LEAKS.step(dt);
  TROUBLE.step(dt);
  WEATHER.step(dt);
  CURRENTS.step(dt);
  MONO.step(dt);
  BOARDS.step(dt);
  QUAY.step(dt);
  MORALE.step(dt);
  CREW.step(dt);
  SETTLE.step(dt);
  NEAR.step();
  podStep(dt);
  SHIP.step(dt,t);
  VISIT.step(dt,t);
  CAMP.step(dt);
  if(D.on||ride)U.uC.value.copy(cam.position);else U.uC.value.set(V.x,900,V.z);
  if(hold)for(const[m,f]of hold.g.userData.an)f(m,t);
  if(netDirty)wireUp();
  moveRovers(dt);
  movePeople(dt,t);
  if(G.story&&!FILM.on)survive(dt);
  TECH.tick(dt);
  if(!FILM.on)GUIDE.step(dt);
  FIRSTROCKS.step(dt);
  if(G.story&&!menuUp)GEAR.step(dt);
  city.l.forEach(l=>moveTrain(l,dt));
  SHOVE.step(dt);
  TRAIN.step(dt);
  SMOKERS.step(dt);
  for(let i=0;i<NB;i++)if(bub.p[i*3+1]>-900){bub.p[i*3+1]+=bub.v[i]*dt;bub.p[i*3]+=Math.sin(t*3+i)*dt*.5;if(bub.p[i*3+1]>62||UNDER.deep&&UNDER.pops(bub.p[i*3],bub.p[i*3+1],bub.p[i*3+2]))bub.p[i*3+1]=-999}
  bub.m.geometry.attributes.position.needsUpdate=true;
  const labs=city.b.filter(b=>b.t=='lab').length,nS=Math.min(MAXS,6+labs*2);
  bulks();
  schools.forEach((s,i)=>moveSchool(s,PARADE.on?!!(s.cue||s.back):i<nS&&!WEATHER.left(s),dt,t));
  const close=low?domesBy(cam.position.x,cam.position.y,cam.position.z,22):[];
  minnows.turn=((minnows.turn||0)+1)%3;
  minnows.forEach((L,q)=>{
    L.im.visible=low&&q>0; // the clownfish stay at home in their anemones (anemones.js)
    if(!L.im.visible)return;
    const B=34;
    L.f.forEach((f,j)=>{
      const pace=f[3],w=t*pace*.35+f[4],bx=f[0]+Math.sin(w)*4+Math.sin(w*2.3+f[4])*1.2,bz=f[1]+Math.cos(w*.83)*4,wr=(b,c)=>(((b-c+B/2)%B)+B)%B-B/2,rx=wr(bx,cam.position.x),rz=wr(bz,cam.position.z),e=Math.hypot(rx,rz);
      let x=cam.position.x+rx,z=cam.position.z+rz;
      const y=H(x,z)+f[2]*(1-.72*WEATHER.omen)+Math.sin(w*1.7)*.3*(1-.6*WEATHER.omen),sy=y-cam.position.y,k=Math.max(0,(D.sub?1.5+D.sub.d.body.l*1.15:2.6)-Math.hypot(e,sy))/(e+.1);
      x+=rx*k;
      z+=rz*k;
      O.position.set(x,y,z);
      const vx=Math.cos(w)*4+Math.cos(w*2.3+f[4])*2.8,vz=-Math.sin(w*.83)*3.3,go=Math.hypot(vx,vz)*pace*.35;
      let yaw=Math.atan2(vx,vz),size=1;
      if(close.length){
        ahead.set(x+Math.sin(yaw)*.3,y,z+Math.cos(yaw)*.3);
        if(partWays(close,O.position,.4)){
          partWays(close,ahead,.4);
          ahead.sub(O.position);
          yaw=Math.atan2(ahead.x,ahead.z)
        }
        // parted slowly: past the middle of a pillar the way round is suddenly the other one, and they shot across
        const fresh=!f[9],o=f[9]||=new T.Vector3;
        fishMove.copy(O.position).sub(fishFree.set(x,y,z)).sub(o);
        o.addScaledVector(fishMove,fresh?1:Math.min(1,2.2*dt/(fishMove.length()||1)));
        if(o.lengthSq()>1e-4){
          O.position.copy(fishFree).add(o);
          size=squeeze(close,O.position)
        }
      }else if(f[9])f[9].set(0,0,0);
      // they know nothing of rocks, so they are gone just before they reach one and back on the other side
      if(f[10]==null||(j+minnows.turn)%3==0)f[10]=[0,.45,.9].some(a=>solidAt(x+Math.sin(yaw)*a,y,z+Math.cos(yaw)*a))?0:1;
      f[11]=f[11]==null?f[10]:clamp(f[11]+(f[10]?2:-5)*dt,0,1);
      size*=f[11];
      const turn=dt>0&&f[6]!=null?clamp(angle(yaw-f[6])/dt,-3,3):0;
      f[6]=yaw;
      f[7]=mix(f[7]||0,turn,Math.min(1,dt*5));
      f[8]=(f[8]||f[4])+dt*(5+go*4+Math.abs(f[7])*2);
      L.fi.setXYZ(j,f[8]%(4*PI),clamp(.35+go*.3+Math.abs(f[7])*.2,.3,1.1),f[7]*.28);
      O.rotation.set(0,yaw,-f[7]*.12);
      O.scale.setScalar(L.s*(.7+f[5]*.6)*ss(17,14,e)*size);
      O.updateMatrix();
      L.im.setMatrixAt(j,O.matrix)
    });
    L.fi.needsUpdate=true;
    L.im.instanceMatrix.needsUpdate=true
  });
  BIG.length=0;
  GATHER.step();
  for(const m of[...rays,...turtles]){
    const q=m.userData;
    q.a+=dt*q.sp*q.d;
    const wide=GATHER.wide*WEATHER.wide(),x=GATHER.x+Math.sin(q.a)*q.R*wide,z=GATHER.z+Math.cos(q.a)*q.R*.85*wide;
    if(!((q.look=(q.look||0)-dt)>0)){
      q.look=.5;
      q.low=Math.max(H(x,z)+5,AROUND.top(x,z,3)+3)
    }
    va0.set(x,Math.max(q.y,q.low)+Math.sin(t*.3+q.R)*1.500,z);
    AROUND.detour(va0,Math.sin(q.a),Math.cos(q.a),q.p?1.8:4);
    const head=q.cue?q.cue(va0,dt):q.a+q.d*PI/2;
    swim(m,va0.x,va0.y,va0.z,3.500,head,-q.d*.1,dt);
    if(!q.cue){
      AROUND.slip(m.position,q.p?1.2:3,dt*4);
      hold1(m.position,q.p?1.2:3)
    }
    m.scale.setScalar(q.s);
    if(q.p)paddle(m,t,dt);
    big(m.position,q.s*(q.p?1.1:2.9),q.p?.5:1.2,m.rotation.y)
  }
  scuttle(dt,t);
  {
    liner.visible=!G.story||city.b.some(b=>b.t=='yard');
    const a=t*.022+2.200;
    liner.position.set(Math.sin(a)*112,25+Math.sin(a*3)*3,Math.cos(a)*104);
    liner.rotation.set(0,a+PI/2,-.06)
  }
  WHALE.step(dt,t,labs);
  SWIMMERS.step(dt,t);
  SHY.step(dt,t);
  GROUPERS.step(dt,t);
  LOBSTERS.step(dt,t);
  ELBOWS.step(dt);
  JELLIES.step(dt,t);
  SEALIFE.step(dt,t);
  LOCALS.step(dt,t);
  OTTERS.step(dt,t);
  MORAYS.step(dt,t);
  STINGRAYS.step(dt,t);
  BIGFISH.step(dt,t);
  ANEMONES.step(dt,t);
  BARRACUDAS.step(dt,t);
  FLASHFISH.step(dt,t);
  GRUMPY.step(dt,t);
  ORCAS.step(dt,t);
  MANATEES.step(dt,t);
  camera(dt);
  FILM.tidy();
  {
    const pt=D.on&&!ride,e=WILDS.update(dt,t,pt?D.p:{x:ride?cam.position.x:V.x,y:0,z:ride?cam.position.z:V.z},{on:pt,yaw:pt?D.yaw:V.yaw,fast:menuUp||SHOTS.rush,film:FILM.on});
    // by a landmark only the landmark says its name
    if(e&&e.region&&!UNDER.deep&&!BELOW.deep&&!PLACES.sites.some(b=>Math.hypot(b.x-D.p.x,b.z-D.p.z)<TYPES[b.t].r+30))placeCard(e);
    HOLLOW.step(dt,pt)
  }
  PASTURE.step(U.uC.value.x,U.uC.value.z);
  carpetStep();
  PASTURE.draw();
  {
    // what only lives in the home reef is not worth drawing from far away
    const near=Math.hypot(cam.position.x,cam.position.z);
    eels.visible=near<190;
    for(const k of RK){const o=ores.S[k];o.im.visible=o.h.visible=G.story&&near<240}
    ores.look();
  }
  {
    const dw=id=>{const b=PLACES.sites.find(b=>b.t==id);return b?Math.hypot(b.x-cam.position.x,(b.y+(id=="ring"?10:3)-cam.position.y),b.z-cam.position.z):1e9},bu=SURFACE.buoy.position;
    SOUND.update(dt,{
      on:D.on&&!ride,
      out:SURFACE.out,
      dry:D.dry||D.in&&!D.deck||!!dryS(),
      depth:62-cam.position.y,
      speed:D.sub?D.v.length():0, // swimming fast makes no sound of its own
      ride:scooterOut()&&!D.sub&&!FILM.on?D.v.length()/PACE.scooter[1]:0,
      day,
      region:WILDS.region||"home",
      ring:Math.min(dw("ring"),MAGPIE.hum(),SEAL.hum()),
      cave:UNDER.deep?0:dw("cave"),
      lair:UNDER.deep, // the caves have a song of their own
      fall:UNDER.fall(),
      wreck:Math.min(FLATTOP.creak(),MAGPIE.creak()),
      buoy:Math.hypot(bu.x-cam.position.x,bu.z-cam.position.z)
    })
  }
  {const q=D.on&&!ride&&!D.in&&!menuUp&&!FILM.on,e=PLACES.tick(q?D.p:{x:cam.position.x,y:1e4,z:cam.position.z},t);if(e)placeCard(e)}
  VEIL.step(dt,t);
  RUINS.step(dt,t);
  SEAL.step(dt);
  MAGPIE.step(dt,t);
  WRECKAGE.step(dt);
  PAINTED.step();
  CHIMES.step(dt,t);
  NOOKS.step(dt,t);
  SECRETS.step(dt);
  BONES.step(dt,t);
  FLATTOP.step(dt,t);
  PORT.step(dt,t);
  EDEN.step(dt,t);
  LAZY.step(dt,t);
  LOOT.update(dt,t,{on:D.on&&!ride&&!D.in&&!D.dry&&!D.sub&&!menuUp&&!FILM.on,p:D.p,fw});
  ABOARD.step(dt);
  fleetStep(dt,t);
  WAKE.step(dt);
  SURFACE.update(dt,t,{on:D.on&&!ride&&(!D.in||D.boat||VISIT.on)&&!D.dry,above:D.boat||VISIT.on,time:VEIL.noon??city.time,day});
  WEATHER.look();
  GULLS.step(dt,t);
  UNDER.step(dt,t);
  BELOW.step(dt,t);
  hudDraw(dt,t);
  MINI.tick(dt);
  PINS.step(dt);
  NOTES.step(dt);
  CLOCK.step(dt);
  WAYPOINTS.step(dt);
  INV.step();
  TOOLBAR.step(dt);
  MAKING.step(dt);
  SUPPORT.step(dt);
  if(!FILM.on||FILM.scene)VOICE.step(dt); // she may say something in a scene
  if(!FILM.on)LORE.step(dt);
  NOISES.step(dt);
  SOUND.tick(dt,{
    swim:D.on&&!D.dry&&!D.in,
    dry:D.on&&(D.dry||D.in||!!dryS())||SURFACE.air||UNDER.out||BELOW.out,
    speed:D.on?D.v.length():0,
    night:day<.4,
    cut:beam.m.visible,
    whaleNear:WHALE.near
  });
  specks.userData.step(t,dt);
  dome.position.copy(cam.position);
  const fx=ride?cam.position.x:V.x,fz=ride?cam.position.z:V.z;
  shadeBox(fx,ride?cam.position.y:D.on?V.y:0,fz);
  SHIP.shade();
  keysSeen()
}
function size(){
  const film=SHOTS.wide,w=film||innerWidth,h=film?SHOTS.tall||film*9/16:innerHeight,k=film?SHOTS.k:dpr; // shots are drawn larger than they come out
  gl.setPixelRatio(k);
  gl.setSize(w,h,false);
  fx.size(w*k|0,h*k|0);
  cam.aspect=w/h;
  cam.fov=TRAIN.c&&TRAIN.c.cab?(w<h?86:72):D.on&&D.sub?(D.sm=='out'?(w<h?58:50):w<h?82:D.sm=='seat'&&D.sub.i?70:75):D.on?(w<h?80:68):w<h?58:46;
  cam.updateProjectionMatrix();
  mHalo.uniforms.px.value=h*k/(2*Math.tan(cam.fov*PI/360))
}
addEventListener('resize',size);
let FINE=coarse?52:85,SEE=coarse?.7:1;let last=0,acc=0,run=true;
function frame(n){
  if(!run)return;
  requestAnimationFrame(frame);
  const raw=Math.max(0,(n-last)/1000)||.016; // never backwards: an animal that has just come in would lose its place for good
  last=n;
  const still=SAVES.held()||SHOTS.on;
  const lobby=LOBBY.frame(raw);
  HUSH.look(lobby||still);
  if(lobby||still)return;
  SAVES.clock(raw);
  const dt=Math.min(raw,.05);
  if(INTRO.due&&!menuUp&&!INTRO.on)INTRO.begin();
  if(INTRO.on){
    if(fpsE)METER.start();
    INTRO.step(dt);
    if(fpsE)METER.drawing();
    fx.draw();
    if(fpsE)METER.end();
    return fpsTick(raw)
  }
  acc+=dt;
  if(acc>1.2){acc=0;tick();if(sel&&!hold&&!ride&&mode!='link'&&TYPES[sel.t].home)selCard()}
  if(fpsE)METER.start();
  step(dt);
  if(fpsE)METER.drawing();
  fx.draw();
  if(fpsE)METER.end();
  fpsTick(raw);
  tune(raw)
}
let sv=setInterval(()=>{if(!menuUp)SAVES.auto()},8000);document.addEventListener('visibilitychange',()=>document.hidden&&save());
// also when the page is left for any reason, such as an update or a reload
addEventListener('pagehide',()=>save());
// the side buttons of a mouse mean "back" and "forward", which would leave the game
for(const n of['mousedown','mouseup','auxclick'])addEventListener(n,e=>{if(e.button==3||e.button==4)e.preventDefault()},true);

async function start(d){
  if(innerWidth<innerHeight){V.gd=V.d=88}
  const begun=()=>{
    menuUp=false;
    document.body.classList.remove('menu');
    SAVES.hideMenu()
  };
  const mine=d&&d.b;
  setQuality(startLevel());
  boot(.32,'Building your base');
  await breathe();
  SAVES.backdrop(mine&&d);
  boot(.36,'Waking up the fish');
  await breathe();
  for(let i=0;i<60;i++)step(.05);
  boot(.4,'Lighting the water');
  // whatever goes wrong in there, carry on: things not prepared yet are prepared when they first come into view
  await warm(k=>boot(.4+.55*k)).catch(e=>console.error('warm: '+(e.stack||e)));
  await PIECEPICS.start(k=>boot(.95+.04*k,'Drawing the plans'));
  size();
  bootDone();
  fx.draw();
  if(mine)begun();else{
    $('bootmsg').textContent=SOLO?'Dive in, gather, and build a home of your own.':'Build a city under the sea, then swim through it.';
    $('modes').hidden=false;
    $('boot').className='ready';
    SAVES.menu(begun)
  }
  FATHOM.ready=true;
  requestAnimationFrame(frame);
  thumbs();
  LOBBY.load();
  NIGHT.wake()
}
const hot=window.claude&&window.claude.hot;hot&&hot.snapshot&&hot.snapshot(()=>menuUp?{}:dump());
// Small handle for testing and tinkering from the console.
window.FATHOM={
  LOBBY,
  INTRO,
  SHIP,
  CAMP,
  ready:false,
  POWER,
  MINES,
  GLASS,
  HAUL,
  CARRY,
  CARGO,
  CLAMS,
  SILK,
  MORALE,
  GOODS,
  DRONES,
  DEPOT,
  COLONY,
  STORIES,
  CARE,
  WARM,
  PONY,
  CRAFT,
  WEATHER,
  CURRENTS,
  TOWN,
  addItem,
  cancel,
  CREW,
  NEAR,
  LEAKS,
  TROUBLE,
  MONO,
  QUAY,
  TRAIN,
  BOARDS,
  SUPPORT,
  SKY,
  city,
  V,
  TYPES,
  step,
  stop(){run=false},
  draw(){fx.draw()},
  model,
  cam,
  VK,
  scene,
  load,
  vehicle,
  H,
  fx,
  setFine(v){FINE=v},
  say,
  begin,
  place,
  startRide,
  tick,
  why,
  moveHold,
  get hold(){return hold},
  stats:()=>gl.info.render,
  turtles,
  rays,
  SWIMMERS,
  SHY,
  JELLIES,
  GATHER,
  SEALIFE,
  OTTERS,MORAYS,STINGRAYS,BIGFISH,ANEMONES,BARRACUDAS,FLASHFISH,GRUMPY,GULLS,ORCAS,MANATEES,
  LOCALS,
  GROUPERS,
  LOBSTERS,ELBOWS,
  FISHFARM,TRAPS,
  BELL,
  GUESTS,
  RUINS,
  VEIL,
  MAGPIE,
  FLATTOP,
  PORT,
  EDEN,
  FILM,
  SHOTS,
  STILLS,
  CLIPS,
  NIGHT,
  AQUA,
  podC,
  jelly,
  eels,
  PLACES,
  D,
  G,
  ores,
  go,
  base,
  beginPart,
  placePart,
  aimPart,
  act,
  look3,
  fleet,
  ABOARD,
  PACE,
  SUBS,
  launch,
  enterSub,
  leaveSub,
  subAct,
  subLabel,
  subYard,
  foot,
  swimOut,
  clearFleet,
  subView,
  keys,
  setDev,
  hop,
  schools,
  scoot,
  crabs,
  cellAt,
  canStand,
  floorAt,
  fitStruct,
  FIX,
  LEVEL,
  baseSolid,
  grow,
  hatchGo,
  edge,
  partThumb,
  get bp(){return bp},
  podIn,
  podOut,
  hatchIn,
  hatchOut,
  podAct,
  get podLook(){return podLook},
  dump,
  survive,
  diveIn,
  diveOut,
  solidAt,
  blocked,
  tap,
  get ride(){return ride}
};
hot&&hot.ready?hot.ready(start):start(hot&&hot.data);
