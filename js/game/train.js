/* ---------- Driving a monorail train ----------
   You sit in the glass nose of the front car. The train drives itself until you touch the throttle: W and S (or the two arrows on
   the screen) push the lever, and it stays where you leave it. Nothing can go wrong: the train always slows down in time for the
   end of the track. V looks from outside, H sounds the horn, E gets off at a station. The model is js/traincab.js.
   Or you just ride (`c.sit`): a window seat in the middle car, on a train that goes back and forth until you want to get off. */
const TRAIN=(()=>{
const TOP=17,BACK=6,PUSH=3.6,BRAKE=5.2,STOP=1.1; // metres a second, and a second again. STOP: this close to a platform you can get off
let c=null,g=null,coach=null,seat=0,lever=null,needle=null,shake=0,blew=0;
const vq=new T.Quaternion,vp=new T.Vector3,ve=new T.Euler;
const el=$('train'),btn=[...el.querySelectorAll('button')],by=Object.fromEntries(btn.map(b=>[b.dataset.k,b]));
const held={up:0,down:0};

function make(){
  if(g)return;
  const part=f=>{const k=new Kit;f(k);return build(bakeKit(k),false)};
  g=part(CABKIT.cab);
  lever=part(CABKIT.lever);
  needle=part(CABKIT.needle);
  lever.position.set(...CABKIT.LEVER);
  lever.position.y+=.02;
  lever.position.z+=.08;
  needle.position.set(...CABKIT.DIAL);
  needle.position.z+=.01;
  g.add(lever,needle);
  panes(g);
  g.visible=false;
  scene.add(g);
  coach=part(CABKIT.coach);
  coach.add(BOARDS.strip);
  panes(coach);
  coach.visible=false;
  scene.add(coach)
}
// the car you sit in is the front one on the way to `to`
const front=()=>c.l.cars[c.to==c.l.b?0:c.l.cars.length-1];
const mine=()=>c.sit?c.l.cars[1]:front();
function begin(l,from,to,sit=false){
  make();
  c={l,from,to,dir:to==l.b?1:-1,auto:true,lev:0,v:0,cab:true,t:0,sit,off:false};
  el.hidden=false;
  document.body.classList.add('intrain');
  $('card').hidden=true;
  look()
}
function end(){
  if(!c)return;
  for(const q of c.l.cars)q.visible=true;
  c=null;
  g.visible=coach.visible=false;
  held.up=held.down=0;
  el.hidden=true;
  document.body.classList.remove('intrain');
  size()
}
function look(){
  for(const q of c.l.cars)q.visible=true;
  mine().visible=!c.cab;
  g.visible=c.cab&&!c.sit;
  coach.visible=c.cab&&c.sit;
  for(const k of['up','down','auto'])by[k].hidden=c.sit;
  by.seat.hidden=!c.sit||!c.cab;
  put(by.sit,c.sit?'Drive':'Just ride');
  by.view.textContent=c.cab?'Outside':'Inside';
  rx=ry=0;
  if(ride)ride.first=true;
  size()
}
const drives=l=>!!c&&c.l==l&&!c.auto;
const lim=l=>{
  const L=5.150,far=b=>Math.min(b.m?STATIONKIT.HALF:l.cars.length*L/2+.4,l.len*.49);
  return[far(l.a),l.len-far(l.b)]
};
// from the driver's seat to a window seat, or back
function swap(){
  if(!c)return;
  const l=c.l;
  quick(()=>{
    if(!c||c.l!=l)return;
    if(!c.sit&&!c.auto)self();
    c.sit=!c.sit;
    c.off=false;
    if(!c.sit&&here()){l.wait=Math.min(l.wait,1.5)}
    look();
    if(!c.sit&&!coarse)say('Hold W or S to drive it yourself')
  })
}
function other(d=1){
  if(!c||!c.sit||!c.cab)return;
  seat=(seat+d+CABKIT.SEATS.length)%CABKIT.SEATS.length;
  rx=ry=0
}
// how far to the stop ahead (1) or behind (-1)
function room(d){
  const l=c.l,[a,b]=lim(l),up=d*c.dir>0,to=up?l.b:l.a;
  return Math.max(0,(up?b-l.s:l.s-a)-(MONO.held(l,to)?24:0))
}
/* moves the train instead of moveTrain in city.js while you have the throttle */
function drive(l,dt){
  const on=POWER.on(l.a),want=on?c.lev>0?Math.min(c.lev*TOP,TRACK.fast(l)*1.15):c.lev*BACK/.4:0,d=want||c.v,gap=room(d<0?-1:1),
    most=Math.sqrt(2*BRAKE*.8*gap)+Math.min(.5,gap*2),aim=clamp(want,-most,most);
  c.v+=clamp(aim-c.v,-(c.v>0?BRAKE:PUSH)*dt,(c.v<0?BRAKE:PUSH)*dt);
  if(Math.abs(c.v)>most&&c.v*d>0)c.v=Math.sign(c.v)*most;
  const[a,b]=lim(l);
  l.s=clamp(l.s+c.dir*c.v*dt,a,b);
  if(room(c.v<0?-1:1)<.02&&Math.abs(c.v)<.6)c.v=0;
  l.v=Math.abs(c.v);
  l.wait=0;
  l.d=c.dir*(c.v<0?-1:1)
}
// the station the train stands at, if you can step out there
function here(){
  if(!c||Math.abs(c.auto?c.l.v:c.v)>.5)return null;
  const l=c.l,[a,b]=lim(l);
  return l.s-a<STOP?l.a:b-l.s<STOP?l.b:null
}
function take(){
  if(!c.auto)return;
  c.auto=false;
  const v=c.l.wait>0?0:c.l.v*(c.l.d*c.dir);
  c.v=v;
  c.lev=clamp(v/TOP,0,1);
  c.l.wait=0
}
function self(){
  c.auto=true;
  c.l.v=Math.max(0,c.v);
  c.l.wait=0;
  c.l.d=c.dir;
  c.lev=0
}
function horn(){
  if(!c||c.t-blew<.9)return;
  blew=c.t;
  SOUND.play('horn')
}
// get off: at a station onto its platform, anywhere else into the water
function out(){
  if(!c)return;
  const b=here(),l=c.l;
  // a passenger does not jump out between stations, unless they ask twice
  if(c.sit&&!b&&D.on&&!c.off&&POWER.on(l.a)){
    c.off=true;
    say('You get off at '+MONO.name(c.to));
    return
  }
  if(!b||!D.on){stopRide();return}
  SOUND.door();
  quick(()=>{
    if(!ride||ride.o!=l)return;
    l.d=b==l.b?1:-1;                                         // it leaves the other way after a while
    l.v=0;
    l.s=lim(l)[b==l.b?1:0];
    l.wait=6;
    stopRide();
    MONO.off(b,l);
    lock();
    save()
  })
}
function step(dt){
  if(!c)return;
  if(!ride||ride.o!=c.l){end();return}
  c.t+=dt;
  if(c.sit){
    // at a platform it waits a little longer for you
    const b=here();
    if(!b)c.stop=false;
    else if(!c.stop&&c.l.wait>0&&c.t>4){
      c.stop=true;
      c.l.wait=10;
      if(c.off)out();
      else say(`${MONO.name(b)}. ${coarse?'Tap Get off':'Press E to get off'}, or stay for the ride back`)
    }
  }
  if(c.auto&&c.l.d*c.dir<0&&!(c.l.wait>0)){
    // seen from above, the train keeps going back and forth with you in it
    if(D.on&&!c.sit)c.l.d=c.dir;
    else{
      c.dir=c.l.d;
      [c.from,c.to]=[c.to,c.from];
      if(!c.sit)look()
    }
  }
  const u=(keys.KeyW||keys.ArrowUp||held.up?1:0)-(keys.KeyS||keys.ArrowDown||held.down?1:0);
  if(u&&!c.sit){
    take();
    // through the middle it stops for a moment, so that "stopped" is easy to find
    const o=c.lev;
    if(c.stick>0)c.stick-=dt;else c.lev=clamp(o+u*dt*.75,-.4,1);
    if(o*c.lev<0||o&&Math.abs(c.lev)<.02){c.lev=0;c.stick=.35}
  }else c.stick=0;
  const l=c.l,v=c.auto?(l.wait>0?0:l.v):c.v,b=here(),far=room(1),all=lim(l)[1]-lim(l)[0];
  if(c.cab&&c.sit){
    coach.position.copy(mine().position);
    coach.quaternion.copy(mine().quaternion);
    shake=mix(shake,Math.abs(v)/TOP,Math.min(1,dt*3))
  }else if(c.cab){
    const m=front();
    g.position.copy(m.position);
    g.quaternion.copy(m.quaternion);
    shake=mix(shake,Math.abs(v)/TOP,Math.min(1,dt*3));
    lever.rotation.x=.5-.1+(c.auto?clamp(v/TOP,0,1):c.lev)*.75;
    needle.rotation.z=-2.2+Math.min(1,Math.abs(v)/20)*4.4+Math.sin(c.t*21)*.01*shake
  }
  const at=b?`At ${MONO.name(b)}`:`${toFeet(far,far>30?50:0)} to ${MONO.name(c.to)}`,no=!POWER.on(l.a);
  put(by.out,b?'Get off':!c.sit||c.off?'Hop out':'Get off next stop');
  put(el.querySelector('b'),Math.round(Math.abs(v)*2.237)+' mph');
  put(el.querySelector('p'),no?'No power':at);
  el.querySelector('i').style.width=clamp(100-far/all*100,0,100)+'%';
  by.auto.classList.toggle('on',c.auto);
  by.auto.setAttribute('aria-pressed',c.auto)
}
const put=(e,t)=>{if(e.textContent!=t)e.textContent=t};
/* the camera in the cab. false: use the one that follows from outside */
function camera(dt){
  if(!c||!c.cab||!ride)return false;
  const m=mine(),t=c.t,[ex,ey,ez,turn]=c.sit?CABKIT.SEATS[seat]:[...CABKIT.EYE,0];
  vp.set(ex+Math.sin(t*1.7)*.004*shake,ey+Math.sin(t*9.3)*.005*shake,ez);
  cam.position.copy(vp.applyQuaternion(m.quaternion).add(m.position));
  rx=clamp(rx,-2.7,2.7);
  ry=clamp(ry,-1.2,1.2);
  // the car faces +z and a camera looks along -z
  cam.quaternion.copy(m.quaternion).multiply(vq.setFromEuler(ve.set(-ry*.8-(c.sit?.06:.12),PI+turn+rx,0,'YXZ')));
  D.yaw=ve.setFromQuaternion(cam.quaternion,'YXZ').y; // for the compass
  ride.first=true;
  V.now=16;
  return true
}
/* keys and buttons */
addEventListener('keydown',e=>{
  if(!c||!ride||menuUp||e.repeat)return;
  if(e.code=='KeyE')out();
  else if(e.code=='KeyH')horn();
  else if(e.code=='KeyV'){c.cab=!c.cab;look()}
  else if(e.code=='KeyF')swap();
  else if(e.code=='KeyA'||e.code=='KeyD')other(e.code=='KeyD'?1:-1);
  else if(e.code=='KeyX'&&!c.sit)take(),c.lev=0
});
for(const k of['up','down']){
  const b=by[k];
  b.addEventListener('pointerdown',e=>{e.preventDefault();held[k]=1;try{b.setPointerCapture(e.pointerId)}catch(_){}});
  for(const n of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(n,()=>held[k]=0)
}
by.view.onclick=()=>{if(c){c.cab=!c.cab;look()}};
by.horn.onclick=horn;
by.sit.onclick=swap;
by.seat.onclick=()=>other();
by.auto.onclick=()=>{if(c)c.auto?take():self()};
by.out.onclick=out;
return{begin,end,swap,other,left:()=>room(1),drives,drive,step,camera,here,out,horn,take,get c(){return c},get coach(){return coach},get speed(){return c?Math.abs(c.auto?c.l.wait>0?0:c.l.v:c.v)/TOP:0}}
})();
