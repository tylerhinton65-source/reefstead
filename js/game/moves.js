/* ---------- How fast everything goes: [normal, fast], in metres a second. This is the only place to change it ----------
   Before Dec 25 2026: swimming 8.5 and 17 everywhere, Tadpole 3.6 and 4.8, Minnow 6 and 9, Manatee 4.6 and 6.4. */
const PACE={
  swim:[4,4],       // survival, with just your hands
  scooter:[4,6],    // survival, with the hand scooter
  free:[8.5,17],    // dev mode and the sandbox
  tadpole:[7,9],
  minnow:[10,14],
  manatee:[8,11]
};
const swimPace=()=>G.story&&!G.dev?glide()?PACE.scooter:PACE.swim:PACE.free;
for(const S of SUBS)[S.d.handling.top,S.d.handling.fast]=PACE[S.k];

/* ---------- Key presses that never get lost, jumping indoors, and dev mode ---------- */
// A quick tap can start and end between two slow frames. Hold each press until one frame has seen it.
const tapped=new Set,letGo=new Set;
function keyDown(e){
  if(e.code=='ControlLeft'&&!window.desktop)return; // in a browser, Ctrl with W would close the tab
  if(e.ctrlKey&&D.on&&/^Key[WASDEFR]$/.test(e.code))e.preventDefault();
  keys[e.code]=1;
  letGo.delete(e.code);
  if(!e.repeat){tapped.add(e.code);podKey(e)}
}
function keyUp(e){if(tapped.has(e.code))letGo.add(e.code);else keys[e.code]=0}
function keysSeen(){for(const c of letGo)keys[c]=0;letGo.clear();tapped.clear()}
function keysOff(){for(const k in keys)keys[k]=0;letGo.clear();tapped.clear()}

// The pod is one seat with nowhere to walk, so the first movement key swims out.
const MOVE=/^(Key[WASD]|Arrow(Up|Down|Left|Right)|Space)$/;
function podKey(e){
  if(menuUp||ride||!D.in||!MOVE.test(e.code)||e.ctrlKey||e.altKey||e.metaKey||!$('menu').hidden)return;
  if(hold||bp)return say('Place it first, or press Esc to put it away');
  if(!coarse)lastPtr='mouse';
  podOut()
}

// A small hop. Returns how far off the floor you are.
let hopY=0,hopV=0,hopAsk=false;
const hop=()=>{hopAsk=true};
function hopStep(dt,can){
  if(!can){hopY=hopV=0;hopAsk=false;return 0}
  if((keys.Space||hopAsk)&&!hopY)hopV=3.9;
  hopAsk=false;
  hopV-=13*dt;
  hopY=Math.max(0,hopY+hopV*dt);
  if(!hopY)hopV=0;
  return hopY
}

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
  $('mDev').textContent='Dev mode: '+(on?'on':'off')
}
try{setDev(localStorage.getItem(DEVKEY)=='1')}catch(e){setDev(false)}
$('mDev').onclick=()=>{
  setDev(!G.dev);
  $('menu').hidden=true;
  resHud();
  save();
  say(G.dev?'Dev mode is on. Building is free, the whole map is showing and air stays full.':'Dev mode is off. Your own supplies are back.')
};
