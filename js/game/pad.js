/* ---------- Playing with a controller ----------
   Any controller the browser knows as "standard": Xbox, PlayStation, Switch Pro, and Valve's own through Steam, which shows it to
   games as an Xbox one. It plays by pressing the game's own keys and mouse buttons (KEYMAP.send, `mouse`), so what is new in the
   game works with it by itself, as long as it has a key.
   Three ways of reading the buttons, `mode()`:
     play  you swim, walk, drive or place something. ACTS says which button does what, and the player can change it
     ride  on a train, where the mouse is free but there is a view to look around
     menu  anything with buttons on the screen: js/game/padui.js
   The mouse: the game asks for it (requestPointerLock) before you can look around, and browsers refuse that after a button of a
   controller. So while a controller is used, a refused request counts as granted (`virt`), and the game never notices.
   Mouse and controller work at the same time, as Valve asks, so Steam may turn a touch pad or tilting into mouse movement. The
   pictures in the hints follow what you used last: `PAD.on`. */
const PAD=(()=>{
// standard order of the buttons
const BTN={A:0,B:1,X:2,Y:3,LB:4,RB:5,LT:6,RT:7,VIEW:8,MENU:9,L3:10,R3:11,UP:12,DOWN:13,LEFT:14,RIGHT:15};
// what a button does, the button it starts with, and the words for the controls page. Sticks, Steam's own button and menus are fixed
const ACTS=[
  ['use','Use what you aim at',BTN.X],['fire','Gather, pick, place',BTN.RT],['back','Go back, look around in a sub',BTN.LT],
  ['up','Up, or jump',BTN.A],['down','Down',BTN.B],['fast','Go fast',BTN.L3],
  ['build','Builder',BTN.Y],['extra','Fill a room, move a piece, sub view',BTN.R3],['light','Lights, hold to take apart',BTN.DOWN],
  ['prev','Quick slot before, turn left',BTN.LB],['next','Next quick slot, turn right',BTN.RB],
  ['bag','Inventory',BTN.VIEW],['map','Map',BTN.UP],['people','Your people',BTN.LEFT],['journal','Journal, hold to skip a side goal',BTN.RIGHT],['pause','Pause',BTN.MENU]
];
const IDS=ACTS.map(a=>a[0]),NORMAL=Object.fromEntries(ACTS.map(a=>[a[0],a[2]]));
const btnOf=id=>KEYMAP.pad[id]??NORMAL[id];
function bind(id,b){
  const old=btnOf(id),other=IDS.find(q=>q!=id&&btnOf(q)==b);
  KEYMAP.pad[id]=b;
  if(other)KEYMAP.pad[other]=old;
  for(const q of IDS)if(KEYMAP.pad[q]==NORMAL[q])delete KEYMAP.pad[q];
  KEYMAP.changed();
  return other||''
}
const all=v=>{
  if(v===undefined)return JSON.stringify(KEYMAP.pad,Object.keys(KEYMAP.pad).sort());
  for(const q of IDS)delete KEYMAP.pad[q];
  Object.assign(KEYMAP.pad,JSON.parse(v));
  KEYMAP.changed()
};

/* ---- which controller ---- */
let on=false,kind='xbox',was=[],now=[],ax=[0,0,0,0],ear=null,idle=99;
// Steam shows every controller as an Xbox one, so there the player picks the pictures (pics on the controls page)
const family=id=>/054c|dualsense|dualshock|playstation|wireless controller/i.test(id)&&!/xbox/i.test(id)?'ps':/057e|nintendo|switch|joy-con/i.test(id)?'switch':/28de|steam/i.test(id)?'steam':'xbox';
const pics=()=>KEYMAP.get('pics')=='auto'?kind:KEYMAP.get('pics');
function use(v){
  if(on==v)return;
  on=v;
  if(!v)letGo();
  document.body.classList.toggle('pad',v);
  PADUI.show(v);
  for(const f of heard)f()
}
const heard=new Set;

/* ---- the mouse, as if you held it ---- */
const ID=77,nativeLock=Object.getOwnPropertyDescriptor(Document.prototype,'pointerLockElement');
let virt=false,asked=0;
const real=()=>nativeLock?nativeLock.get.call(document):null;
Object.defineProperty(document,'pointerLockElement',{configurable:true,get:()=>real()||(virt?cv:null)});
const tell=()=>document.dispatchEvent(new Event('pointerlockchange'));
const ask=cv.requestPointerLock&&cv.requestPointerLock.bind(cv),drop=document.exitPointerLock;
cv.requestPointerLock=(...a)=>{
  const n=++asked,instead=e=>{
    if(!on)throw e;
    if(n!=asked||virt||real())return; // something else opened meanwhile
    virt=true;
    tell()
  };
  let p;
  try{p=ask(...a)}catch(e){p=Promise.reject(e)}
  return p&&p.catch?p.catch(instead):p
};
document.exitPointerLock=()=>{
  asked++;
  if(drop)drop.call(document); // saves.js listens here: it still sees the mouse as held
  if(virt){
    virt=false;
    tell()
  }
};
document.addEventListener('pointerlockchange',e=>{if(e.isTrusted&&real())virt=false},true);
// pointers that no hand moves can't be captured the usual way
const grabbed=new Map,cap=Element.prototype.setPointerCapture;
Element.prototype.setPointerCapture=function(id){id==ID?grabbed.set(ID,this):cap.call(this,id)};
let buttons=0;
function mouse(type,b,at,x=innerWidth/2,y=innerHeight/2,more={},from=cv){ // from: where it was pressed
  at=at||grabbed.get(ID)||from;
  const bit=[1,4,2][b]||0;
  if(type=='down')buttons|=bit;
  if(type=='up')buttons&=~bit;
  const o={bubbles:true,cancelable:true,composed:true,view:window,clientX:x,clientY:y,button:type=='move'?-1:b,buttons,...more};
  at.dispatchEvent(new PointerEvent('pointer'+type,{...o,pointerId:ID,pointerType:'mouse',isPrimary:true}));
  if(at.isConnected)at.dispatchEvent(new MouseEvent('mouse'+type,{...o,button:Math.max(0,o.button)}));
  if(type=='up')grabbed.delete(ID)
}
const look=(dx,dy)=>document.dispatchEvent(new MouseEvent('mousemove',{bubbles:true,movementX:dx,movementY:dy}));

/* ---- what is held down ---- */
const held=new Map; // button: how to let it go
const key=c=>{
  KEYMAP.send('keydown',c);
  return()=>KEYMAP.send('keyup',c)
};
const tapKey=c=>key(c)();
const press=b=>{
  mouse('down',b);
  return()=>mouse('up',b)
};
function letGo(){
  for(const f of held.values())f();
  held.clear();
  walk(0,0);
  run();
  if(D.jx||D.jy)D.jx=D.jy=0
}
let fast=null;
function run(v){ // go fast: a press switches it on, standing still switches it off
  if(!v==!fast)return;
  if(fast){fast();fast=null}else fast=key('ShiftLeft')
}
const ways={};
function walk(x,y){ // the sticks as keys, for the parts that only know keys
  for(const[c,v]of[['KeyW',-y],['KeyS',y],['KeyA',-x],['KeyD',x]]){
    const d=v>(ways[c]?.3:.45);
    if(d==!!ways[c])continue;
    if(d)ways[c]=key(c);
    else{ways[c]();ways[c]=null}
  }
}

/* ---- the quick slots: LB and RB go along them. A tool is in your hand at once, food waits for the gather button ---- */
let spot=-1,bite=false;
function step1(n){
  if(!G.story)return tapKey('Digit2');
  const L=INV.slots,N=L.length,tool=i=>INV.THINGS[L[i]]?.tool;
  if(!bite||spot<0)spot=L.findIndex((id,i)=>tool(i)==(TOOLBAR.out()?'build':TOOLBAR.held));
  for(let k=0,i=spot;k<N;k++){
    i=(i+n+N)%N;
    if(!INV.THINGS[L[i]])continue;
    spot=i;
    bite=!tool(i);
    if(!bite)TOOLBAR.use(tool(i));
    SOUND.play('switch');
    return mark()
  }
}
function mark(){
  [...document.querySelectorAll('#tools button:not(.bag)')].forEach((b,i)=>b.classList.toggle('padat',bite&&i==spot))
}
function unbite(){
  if(!bite)return;
  bite=false;
  mark()
}

/* ---- playing ---- */
const placing=()=>!!(bp||hold);
const aimed=()=>TOOLBAR.held=='build'&&FIX.at;
// the room you stand in can't be moved, so there the button for that fills it instead
const inRoom=()=>D.dry&&!!FIX.at&&!FIX.at.it&&!FIX.at.f;
const DO={
  use:()=>placing()?press(0):key('KeyE'),
  fire(){
    if(bite&&!placing()){tapKey('Digit'+(spot+1));return null}
    return press(0)
  },
  back(){unbite();return press(2)},
  up:()=>key('Space'),
  down:()=>placing()&&D.dry?press(2):key('KeyC'),
  fast(){run(!fast)},
  build(){unbite();return key('KeyB')},
  extra(){
    if(D.sub&&D.sm!='walk')return key('KeyV');
    const at=aimed()&&!inRoom();
    if(!placing()&&!at&&!$('msgB').hidden&&!$('msg').hidden)return void $('msgB').click();
    return key(placing()||at||D.look&&D.look.it&&SEEDS.more(D.look.it)?'KeyR':'KeyF')
  },
  light:()=>placing()?again('KeyQ'):key(D.sub?'KeyF':aimed()?'KeyX':'KeyL'),
  prev:()=>placing()?turn(-1):void step1(-1),
  next:()=>placing()?turn(1):void step1(1),
  bag:()=>key('KeyI'),
  map:()=>placing()?again('KeyE'):key('KeyM'),
  people:()=>key('KeyT'),
  // a short press opens the journal, holding it waves a side goal away
  journal(){
    const t=clock;
    return()=>{if(clock-t<.5)tapKey('KeyJ')}
  },
  pause:()=>key('KeyP')
};
// held buttons that go on doing it
let rep=null;
const repeat=f=>{
  f();
  const r=rep={f,t:.38};
  return()=>{if(rep==r)rep=null}
};
const again=c=>repeat(()=>tapKey(c)),turn=n=>repeat(()=>spin(n));
// in the office there is less to do, and A is free
const OFFICE={use:()=>key('KeyE'),fire:()=>press(0),up:()=>key('KeyE'),build:()=>key('KeyX'),fast:DO.fast,pause:DO.pause};
const TRAINS={use:()=>key('KeyE'),down:()=>key(TRAIN.c?'KeyE':'Escape'),extra:()=>key('KeyF'),build:()=>key('KeyV'),prev:()=>key('KeyH'),next:()=>key('KeyH'),back:()=>key('KeyX'),pause:DO.pause};

const RIDETIPS=[['down','Hop out'],['extra','Auto drive'],['build','Outside view'],['prev','Horn'],['back','Just ride']];
const NAMEOF=id=>Object.keys(BTN).find(k=>BTN[k]==btnOf(id));
let clock=0,seenMode='';
function mode(){
  if(!window.FATHOM||!FATHOM.ready)return'off';
  if(PADUI.typing)return'menu';
  if(SAVES.paused()||menuUp)return'menu';
  if(SHOTS.on||AQUA.on||FILM.on)return'menu';
  if(ride)return'ride';
  return locked()?'play':'menu'
}
// how far a stick is pushed, without the middle where it never rests quite still
function stick(x,y){
  const l=Math.hypot(x,y),dead=.16;
  if(l<dead)return[0,0];
  const k=Math.min(1,(l-dead)/(.95-dead))/l;
  return[x*k,y*k]
}
const SPEED=1250; // as many dots of mouse movement a second as a stick pushed all the way is
let free=0; // the mouse is free though nothing is open: take it back
function step(dt){
  const P=navigator.getGamepads?[...navigator.getGamepads()].filter(p=>p&&p.connected):[];
  if(!document.hasFocus()&&!PAD.test){if(on)letGo();return}
  // the one that is being used, when there are more
  const live=p=>p.buttons.some(b=>b.value>.5)||p.axes.slice(0,4).some(v=>Math.abs(v)>.35),p=P.find(live)||P.find(q=>q.index==step.at)||P[0];
  clock+=dt;
  was=now;
  if(!p){
    now=[];
    if(on){
      use(false);
      if(FATHOM.ready&&!SAVES.paused()&&!menuUp&&!INTRO.on){SAVES.pause();say('The controller is gone. Keyboard and mouse still work.')}
    }
    return
  }
  step.at=p.index;
  now=p.buttons.map(b=>b.pressed&&b.value!==0||b.value>.5);
  ax=p.axes;
  const any=live(p);
  idle=any?0:idle+dt;
  if(any&&!on){
    kind=family(p.id);
    lastPtr='mouse';
    use(true);
    was=now.slice() // the press that woke it does nothing else
  }else if(any&&family(p.id)!=kind){
    kind=family(p.id);
    for(const f of heard)f()
  }
  if(!on)return;
  const swap=KEYMAP.get('swap'),L=stick(ax[swap?2:0]||0,ax[swap?3:1]||0),R=stick(ax[swap?0:2]||0,ax[swap?1:3]||0),
    down=i=>now[i]&&!was[i],upI=i=>!now[i]&&was[i],m=mode();
  if(ear){
    const i=now.findIndex((v,i)=>v&&!was[i]&&i<16);
    if(i>=0){const f=ear;ear=null;f(i)}
    return
  }
  // what was held in one way of playing is let go when it changes
  if(m!=seenMode){
    letGo();
    PADUI.leave();
    seenMode=m;
    free=0
  }
  for(const[i,f]of held)if(!now[i]){held.delete(i);f()}
  if(m=='off')return;
  if(m=='menu'){
    if(D.on&&!ride&&!SAVES.paused()&&!menuUp&&!INTRO.on&&!PADUI.busy()){
      if((free+=dt)>.25){free=0;lastPtr='mouse';lock()}
    }else free=0;
    return PADUI.step(dt,{L,R,now,was,down,up:upI})
  }
  if(rep&&(rep.t-=dt)<0){rep.t=.11;rep.f()}
  const T=m=='ride'?TRAINS:INTRO.on?OFFICE:DO;
  for(const id of IDS){
    const i=btnOf(id);
    if(!down(i)||!T[id])continue;
    const f=T[id]();
    if(f)held.set(i,f)
  }
  const jb=btnOf('journal');
  if(T==DO&&held.has(jb)&&!$('goalX').hidden&&(held.t=(held.t||0)+dt)>.5){held.delete(jb);held.t=0;tapKey('KeyN')}
  else if(!held.has(jb))held.t=0;
  // sticks. Softer in the middle, so small moves are easy
  const l=Math.hypot(...R),soft=m=='play'&&!INTRO.on&&(G.tgt||D.look&&D.look.it)?.62:1,
    k=SPEED*KEYMAP.get('look')*(.25+.75*l*l)*soft*dt,dx=R[0]*k,dy=R[1]*k*.72*(KEYMAP.get('padflip')?-1:1);
  if(m=='ride'){
    PADUI.tips(TRAIN.c?RIDETIPS.map(([id,t])=>[NAMEOF(id),t]):[]);
    if(l){rx-=dx*.0022;ry=clamp(ry+dy*.0022,-.8,2.2)}
    walk(...L);
    return
  }
  if(l)look(dx,dy);
  if(INTRO.on)walk(...L);
  else{
    D.jx=L[0];
    D.jy=-L[1]
  }
  if(fast&&Math.hypot(...L)<.3)run(false)
}
// a mouse or a key takes over, and its words come back. A little movement alone doesn't count: Steam may send that for a touch pad
const other=e=>{
  if(!e.isTrusted||!on||idle<.3)return;
  if(e.type=='mousemove'&&(locked()||Math.hypot(e.movementX,e.movementY)<4))return;
  if(e.type=='mousedown'&&virt){virt=false;if(!SAVES.paused()&&!menuUp)setTimeout(()=>lock())}
  use(false)
};
for(const n of['mousemove','mousedown','keydown'])addEventListener(n,other,true);
// a browser only lets sound begin after a real key or click, and the one the game waits for may have come from here
for(const n of['pointerup','keydown'])addEventListener(n,e=>{if(e.isTrusted&&SOUND.on)SOUND.start()},true);

let before=performance.now();
function frame(t){
  requestAnimationFrame(frame);
  const dt=Math.min(.1,Math.max(0,(t-before)/1000));
  before=t;
  step(dt)
}
requestAnimationFrame(frame);

// a short shake, where the controller can
function shake(strong=.5,ms=160){
  if(!on||!KEYMAP.get('shake'))return;
  const p=navigator.getGamepads()[step.at],v=p&&p.vibrationActuator;
  try{v&&v.playEffect('dual-rumble',{duration:ms,strongMagnitude:strong,weakMagnitude:strong*.7}).catch(()=>{})}catch(e){}
}
// what you feel goes with what you hear: a shark, something breaking, a piece put in its place
const FELT={chomp:[.9,260],sting:[.5,160],bump:[.9,260],crash:[.8,240],burst:[.6,300],trap:[.5,200],build:[.35,110],remove:[.25,90],land:[.3,120],knock:[.25,80]};
const heardPlay=SOUND.play;
SOUND.play=function(n){
  if(on&&FELT[n])shake(...FELT[n]);
  return heardPlay.apply(this,arguments)
};
return{BTN,ACTS,inRoom,NORMAL,btnOf,bind,all,step,mode,mouse,tapKey,shake,pics,stick,use,listen(f){ear=f},heard:f=>heard.add(f),get on(){return on},get virt(){return virt},get waiting(){return!!ear},test:false}
})();
