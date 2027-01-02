/* ---------- How fast everything goes: [normal, fast], in metres a second. This is the only place to change it ----------
   Before Dec 25 2026: swimming 8.5 and 17 everywhere, Tadpole 3.6 and 4.8, Minnow 6 and 9, Manatee 4.6 and 6.4.
   Before Dec 26: Tadpole 7 and 9, and every sub 16 and 38 in dev mode. */
const PACE={
  swim:[4,5],       // survival, with just your hands
  scooter:[6,7.5],  // survival, with the dive scooter: half as fast again as your hands (Tyler, Jan 1 2027). Before that 4.6 and 5.8
  free:[8.5,11],    // dev mode and the sandbox, fast was 17 until Dec 26
  // the subs in dev mode, to cross the map quickly. The Tadpole stays the slow one
  dev:{tadpole:[8.5,13],minnow:[16,38],manatee:[16,34]},
  tadpole:[7.8,9.4], // keep the first number above the scooter's fast one. Before Jan 1 2027 6.7 and 8
  minnow:[10,14],
  manatee:[8,11]
};
const swimPace=()=>G.story&&!G.dev?scooterOut()?PACE.scooter:PACE.swim:PACE.free;
/* How much of the way to the wanted speed (x, z) a walker gets in this frame. Setting off is soft. Letting go of a key stops you within
   a small step, about 10 cm (Tyler, Dec 30 2026: "he kinda keeps going a bit after you let go"). Before that it was 34. Swimming still glides. */
function footing(v,x,z,dt){
  const now=v.x*v.x+v.z*v.z,less=v.x*x+v.z*z<now*.75;
  if(less&&now<.04&&!x&&!z)return 1;
  return 1-Math.exp(-dt*(less?36:11))
}
for(const S of SUBS)[S.d.handling.top,S.d.handling.fast]=PACE[S.k];

/* ---------- Key presses that never get lost, jumping indoors, and dev mode ---------- */
// A quick tap can start and end between two slow frames. Hold each press until one frame has seen it.
const tapped=new Set,letGo=new Set;
function keyDown(e){
  if(e.code=='ControlLeft'&&!window.desktop)return; // in a browser, Ctrl with W would close the tab
  if(e.ctrlKey&&D.on&&/^Key[WASDEFR]$/.test(e.code))e.preventDefault();
  keys[e.code]=1;
  letGo.delete(e.code);
  if(!e.repeat)tapped.add(e.code)
}
function keyUp(e){if(tapped.has(e.code))letGo.add(e.code);else keys[e.code]=0}
function keysSeen(){for(const c of letGo)keys[c]=0;letGo.clear();tapped.clear()}
function keysOff(){G.grab=false;G.fire=0;for(const k in keys)keys[k]=0;letGo.clear();tapped.clear()}

// A small hop. Returns how far off the floor you are. on: how high the thing you stand on is, like a bed (PERCH); v: how hard you jump
let hopY=0,hopV=0,hopAsk=false;
const hop=()=>{hopAsk=true};
function hopStep(dt,can,on=0,v=3.9){
  if(!can){hopY=hopV=0;hopAsk=false;return 0}
  if((keys.Space||hopAsk)&&hopY<=on)hopV=v;
  hopAsk=false;
  hopV-=13*dt;
  hopY=Math.max(on,hopY+hopV*dt);
  if(hopY<=on)hopV=0;
  return hopY
}
/* Low furniture you can jump onto and walk over: beds, benches and low tables (Tyler, Jan 1 2027: a bed can be in the way).
   PERCH.top(t) is how high it is, 0 when it is too high. PERCH.at(x,z,y) is what is under your feet there. Only for you, never for
   colonists: they walk round. */
const PERCH={
  top(t){
    const d=ITEMS[t];
    if(d.beds)return d.beds.length==1?d.beds[0][1]:0;
    return/^(coffee|t_low|cbench|cnook)/.test(t)?d.h:0
  },
  at(x,z,y){
    let h=0;
    for(const q of SPOTS.near(x,z)){
      if(q.out||Math.abs(q.y-y)>.5||bp&&q==bp.from)continue;
      const top=PERCH.top(q.t);
      if(top>h&&inRect(q,x,z,.24))h=top
    }
    return h
  }
};

// If you end up inside furniture or a wall, step to the nearest free bit of floor.
function unstick(p){
  for(let r=.1;r<3;r+=.1)for(let i=0;i<16;i++){
    const x=p.x+Math.sin(i*PI/8)*r,z=p.z+Math.cos(i*PI/8)*r;
    if(canStand(x,z,D.feet)){p.x=x;p.z=z;return}
  }
}

// Dev mode: building is free, everything is unlocked, the whole map shows and air never runs out. Remembered on this device, not in the save.
const DEVKEY='reefstead-dev';
function setDev(on){
  G.dev=on;
  try{on?localStorage.setItem(DEVKEY,'1'):localStorage.removeItem(DEVKEY)}catch(e){}
  option('mDev','Dev mode',on?'on':'off');
  $('mShow').hidden=$('mEmber').hidden=$('mBlow').hidden=$('mStream').hidden=$('mTree').hidden=$('bTree').hidden=!on
}
try{setDev(localStorage.getItem(DEVKEY)=='1')}catch(e){setDev(false)}
$('mShow').onclick=()=>SHOWCASE.open();
$('mEmber').onclick=()=>EMBERCITY.open();
$('mDev').onclick=()=>{
  setDev(!G.dev);
  ABOARD.lend();
  $('menu').hidden=true;
  if(!aerial()&&!D.on&&!ride)diveIn();else diveUI();
  resHud();
  save();
  say(G.dev?`Dev mode is on. Building is free, the whole map is showing, air stays full and the Minnow and the Manatee are parked ${SHIP.b?'on the reef under the boat':'by the pod'}.`:'Dev mode is off. Your own supplies are back.')
};
