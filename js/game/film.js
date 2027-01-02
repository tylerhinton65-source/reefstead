/* ---------- Filming: a camera that flies by itself, and a clean screen ----------
   F8  lets go of the diver. The camera glides on its own, through anything, with nothing on the screen, and F8 or Escape
       brings you back to exactly where you were. Air, hunger, the tutorial and finds all wait meanwhile, and nothing the
       camera passes counts as discovered. It starts from open water or from inside your rooms.
   F9  only clears the screen: you play on as normal, for rides, driving a sub and the office.
   FILM.play(pose)  the game shows something by itself (veil.js): the same safety, but pose() says where the camera is, {p,yaw,pit}, and no key does
       anything until FILM.stop() brings the diver back. FILM.scene is pose meanwhile. FILM.drop() ends it on the spot, when another game is opened.
   FILM.on is true while the camera flies. FILM.was is then where the diver really is: saving uses it (dump in main.js). */
const FILM=(()=>{
const FAST=3,SLOWEST=.5,QUICKEST=60,HIGHEST=62+70; // metres a second, and how far up in the air it goes
const held=new Set,p=new T.Vector3,v=new T.Vector3,to=new T.Vector3,ahead=new T.Vector3,glide=new T.Vector3;
let sunset=false,pace=5,yaw=0,pit=0,wantYaw=0,wantPit=0,gliding=false,lamp=true,clean=false;
const F={on:false,was:null,scene:null,go,play,drop,stop,camera,tidy,clear,get clean(){return clean}};

const note=document.createElement('div');
note.id='filmnote';
document.body.append(note);
let timer=0;
function tell(text,seconds){
  note.textContent=text;
  note.classList.add('on');
  clearTimeout(timer);
  timer=setTimeout(()=>note.classList.remove('on'),seconds*1000)
}
const look=()=>document.body.classList.toggle('film',F.on||clean);
function clear(on=!clean){
  clean=on;
  look();
  if(on)tell('Clear screen. Press F9 to bring everything back.',4)
}

// the diver waits here: everything is put away, and where they were is kept
function leave(){
  cancel();
  select(null);
  if(D.card)closeCard();
  if(INV.open)INV.toggle(false,true);
  if(WILDS.open)WILDS.toggle(false);
  if(CREW.open)CREW.toggle(false);
  if(D.menu)TOOLBAR.list(false);
  LOOT.toggle(false);
  keysOff();
  D.look=null;
  D.cruise=false;
  G.tgt=null;
  beam.m.visible=beam.b.visible=false;
  F.was={p:D.p.clone(),yaw:D.yaw,pit:D.pit};
  D.v.set(0,0,0);
  F.on=true
}
function go(){
  if(F.on)return;
  if(!D.on||ride||D.sub||D.in||podGo||SHIP.go||D.climb||G.out)
    return say(ride||D.sub?'The film camera starts while you swim or walk. To film from in here, press F9 for a clear screen.':'Swim out into the water first, then press F8 for the film camera.');
  leave();
  p.copy(cam.position);
  v.set(0,0,0);
  yaw=wantYaw=D.yaw;
  pit=wantPit=D.pit;
  gliding=sunset=false;
  held.clear();
  look();
  if(SHOTS.on)return;
  tell('Film camera. 0 films the shots the trailer still needs to one video file, the number of a shot films only that one.\nP takes pictures for Steam, all by itself. Enter takes one of what you see. R films upright clips for TikTok, Shorts and Reels.\nOr by hand: W A S D to fly, mouse to look, Space up, C down, Shift faster.\nWheel changes the speed. G keeps gliding by itself. N day or night, T sunset. L lamp.\nV a sub swoops past, B a sub races the train, X another sub.'+(cues()?' J dolphin roll, K whale, U sea lion, O the fish that live here. Comma brings killer whales, again at the surface and one jumps. Period brings manatees. / a swordfish, again a sailfish. ; barracudas.':'')+'\nF8 when you are done. This text goes away before you record.',11)
}
function play(pose){
  if(F.on)return;
  leave();
  F.scene=pose;
  p.copy(pose().p);
  D.p.copy(p);
  look();
  settle(pose().yaw)
}
function drop(){
  F.on=sunset=false;
  F.was=F.scene=null;
  look()
}
function stop(){
  if(!F.on)return;
  F.on=sunset=false;
  F.scene=null;
  FLYBY.end();
  look();
  note.classList.remove('on');
  D.p.copy(F.was.p);
  D.yaw=F.was.yaw;
  D.pit=F.was.pit;
  D.v.set(0,0,0);
  F.was=null;
  keysOff();
  settle(D.yaw)
}
// the ground round the diver at once, not a square at a time
function settle(yaw){
  for(let i=0;i<40;i++)WILDS.update(1/60,0,D.p,{on:true,yaw,fast:true});
  restTune(4)
}

const k=(...c)=>c.some(q=>held.has(q))?1:0;
// Moves the camera. True while filming, so that the diver's own camera waits.
function camera(dt){
  if(!F.on)return false;
  if(sunset&&jump==null)city.time=SUNSET; // the sun waits for you
  const turn=1-Math.exp(-dt*5);
  yaw+=(wantYaw-yaw)*turn;
  pit+=(wantPit-pit)*turn;
  const s=Math.sin(yaw),c=Math.cos(yaw),f=k('KeyW','ArrowUp')-k('KeyS','ArrowDown'),r=k('KeyD','ArrowRight')-k('KeyA','ArrowLeft'),u=k('Space','KeyE')-k('KeyC','KeyQ');
  ahead.set(-s*Math.cos(pit),Math.sin(pit),-c*Math.cos(pit));
  to.set(c*r,u,-s*r).addScaledVector(ahead,f);
  if(to.lengthSq()>1)to.normalize();
  to.multiplyScalar(pace*(k('ShiftLeft','ShiftRight')?FAST:1));
  if(gliding)to.add(glide);
  v.lerp(to,1-Math.exp(-dt*1.8));
  p.addScaledVector(v,dt);
  const q=Math.hypot(p.x,p.z);
  if(q>WILDS.EDGE){p.x*=WILDS.EDGE/q;p.z*=WILDS.EDGE/q}
  p.y=clamp(p.y,UNDER.open(p)||BELOW.open(p)?-1e4:H(p.x,p.z)+.35,HIGHEST);
  const own=F.scene||SHOTS.pose;
  if(own){
    const q=own();
    p.copy(q.p);
    yaw=wantYaw=q.yaw;
    pit=wantPit=q.pit;
    v.set(0,0,0)
  }
  cam.position.copy(p);
  cam.rotation.set(pit,yaw,0,'YXZ');
  cam.updateMatrixWorld();
  // out in the water the sea is drawn round the diver, so the diver comes along. Indoors they stay in the room
  if(!D.dry){
    D.p.copy(p);
    D.yaw=yaw
  }
  FLYBY.step(dt);
  V.now=22;
  V.x=V.gx=p.x;
  V.z=V.gz=p.z;
  torch.intensity=mix(torch.intensity,lamp&&!D.dry?Math.max(1-day*1.6,ss(-8,-20,p.y),0)*22*LOOT.n.lamp:0,Math.min(1,dt*2));
  return true
}
// after the camera has moved: no hands or scooter in the picture
function tidy(){if((F.on||clean)&&!SHOTS.hands)scoot.visible=HANDS.root.visible=false}

const cues=()=>typeof GATHER!='undefined';
// T: the light glides to sunset and stays there. T again lets the evening go on
function setSunset(){
  sunset=!sunset;
  if(sunset)jump=SUNSET;
  tell(sunset?'Sunset, and it stays. T again to let time run.':'Time runs on.',2)
}
function setGlide(){
  gliding=!gliding;
  if(!gliding)return;
  glide.copy(v);
  if(glide.length()<.3)glide.copy(ahead).multiplyScalar(pace);
  held.clear()
}
/* The film camera hears everything first, so nothing gets built, opened or eaten by accident. This file is listed
   before inventory.js and saves.js for that. */
const mine=()=>F.on&&!AQUA.on&&!SAVES.paused()&&!STILLS.open&&!CLIPS.open;
addEventListener('keydown',e=>{
  if(AQUA.on)return AQUA.key(e);
  if(NIGHT.on)return NIGHT.key(e);
  if(menuUp||SAVES.paused()||e.target.tagName=='INPUT')return;
  if(F.scene){ // nothing to press while the game shows something
    if(e.code=='F3'||e.code=='F11'||e.altKey||e.metaKey)return;
    e.stopImmediatePropagation();
    e.preventDefault();
    return
  }
  if(SHOTS.on){ // a ready-made shot is being filmed: only stopping it works
    if(e.code=='F3'||e.code=='F11'||e.altKey||e.metaKey)return;
    e.stopImmediatePropagation();
    e.preventDefault();
    if(e.code=='F8'||e.code=='Escape')SHOTS.cancel();
    return
  }
  if(STILLS.open){ // the list of pictures (stills.js)
    e.stopImmediatePropagation();
    if(e.code!='Tab'&&e.code!='Enter'&&e.code!='Space')e.preventDefault();
    if(!e.repeat)STILLS.keys(e);
    return
  }
  if(CLIPS.open){ // the list of upright clips (clips.js)
    e.stopImmediatePropagation();
    e.preventDefault();
    if(!e.repeat)CLIPS.keys(e);
    return
  }
  if(e.code=='F9'||e.code=='F8'){
    e.preventDefault();
    e.stopImmediatePropagation();
    if(e.repeat)return;
    if(e.code=='F9')F.on?0:clear();
    else if(!INTRO.on)F.on?stop():go();
    return
  }
  if(!F.on||e.code=='F3'||e.code=='F11')return;
  e.stopImmediatePropagation();
  if(e.altKey||e.metaKey)return; // Win+Alt+R starts a recording
  e.preventDefault();
  held.add(e.code);
  if(e.repeat)return;
  if(SHOTS.keys(e)||STILLS.keys(e)||CLIPS.keys(e))return;
  if(e.code=='Escape')stop();
  if(e.code=='KeyG')setGlide();
  if(e.code=='KeyL')lamp=!lamp;
  if(e.code=='KeyN'){
    if(sunset)jump=.86;
    else $('bNight').onclick();
    sunset=false
  }
  if(e.code=='KeyT')setSunset();
  // subs on cue (flyby.js)
  if(e.code=='KeyV')FLYBY.swoop();
  if(e.code=='KeyB'&&!FLYBY.race())tell('There is no train with power to race.',3);
  if(e.code=='KeyX')tell(FLYBY.next(),1.5);
  // animals on cue (js/game/gathering.js)
  if(e.code=='KeyJ'&&cues())GATHER.roll();
  if(e.code=='KeyK'&&cues())GATHER.whale();
  if(e.code=='KeyU'&&cues())SEALIFE.hello();
  if(e.code=='KeyO'&&cues())(LOCALS.near(),WILDS.regionAt(cam.position.x,cam.position.z)?.id=='ember'&&FLASHFISH.near());
  if(e.code=='Comma'&&cues())GATHER.orcas();
  if(e.code=='Period'&&cues())MANATEES.near();
  if(e.code=='Slash'&&cues())GATHER.spear();
  if(e.code=='Semicolon'&&cues())BARRACUDAS.near()
},true);
addEventListener('keyup',e=>held.delete(e.code),true);
addEventListener('blur',()=>held.clear());
addEventListener('mousemove',e=>{
  if(AQUA.on)return;
  if(!mine()&&!SHOTS.on)return;
  e.stopImmediatePropagation();
  if(F.scene||SHOTS.on||!locked())return;
  wantYaw-=clamp(e.movementX,-150,150)*.0016;
  wantPit=clamp(wantPit-clamp(e.movementY,-150,150)*.0016,-1.45,1.45)
},true);
for(const n of['pointerdown','pointermove','pointerup','click'])addEventListener(n,e=>{
  if(!mine())return;
  e.stopImmediatePropagation();
  if(n=='pointerdown'&&!locked())lock()
},true);
addEventListener('wheel',e=>{
  if(!mine())return;
  e.stopImmediatePropagation();
  e.preventDefault();
  if(F.scene)return;
  pace=clamp(pace*Math.exp(-clamp(e.deltaY,-120,120)*.0018),SLOWEST,QUICKEST);
  tell('Speed '+pace.toFixed(1),1)
},{capture:true,passive:false});
return F
})();
