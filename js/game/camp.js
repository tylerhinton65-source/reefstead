/* ---------- The inflatable camp: carry it, blow it up on the sea floor, crawl in, pack it up again ----------
   Tyler, Dec 29 2026, about a small camp you carry: "is it like a lifeboat?" It is: a life raft with a tent on it (model js/camp.js).
   Only in games with the new survival rules (G.craft, js/game/warm.js). You make one at the workshop, and it takes one slot in the backpack.
   - Use it from its slot (`use`): it goes down on the first flat spot ahead of you and blows itself up, with the door toward you.
   - Inside, D.in is true like in the pod and on the boat, and D.camp as well, so it can be told apart from home. It gives air, warmth
     (warm.js), a bed and a small locker. It gives no food and no water, and nothing you carry counts as brought home.
   - The yellow valve beside the door packs it up. What is in the locker comes along with you.
   There is one camp. A blackout never costs it: it stays where it stands, or in your backpack.
   CAMP.b  where it stands {x,y,z,r}, or null. CAMP.solid, columns, near, taken: for swimmers, fish, air and plants.
   Saved as `cm`: p where, s what is in the locker, in: you were inside. That it is yours at all is with the other gear (`gr`). */
const CAMP=(()=>{
const SLOTS=4,FLAT=1.1,UP=2.6,DOWN=1.7;   // places in the locker, how uneven the ground may be, seconds to blow up and to pack
const EYEIN=CAMPKIT.FLOOR+EYE,MAT=[0,EYEIN,-1.35],DOOR=[0,1.75,-2.5],PORCH=[0,1.75,-4.3];
let b=null,busy='',t=0,go=null,look=null,feet=0,open=0,want=0,from=new T.Vector3;
let box=[];                               // the locker: [kind, how many]
const has=()=>G.story&&GEAR.S.made.has('camp');
const carried=()=>has()&&!b;

/* ---- the model, made the first time it is needed ---- */
let M=null;
function made(){
  if(M)return M;
  const part=f=>{const k=new Kit;f(k);return build(bakeKit(k))};
  M={g:new T.Group,shell:part(CAMPKIT.shell),room:part(CAMPKIT.inside),flap:part(CAMPKIT.flap),bag:part(CAMPKIT.bag)};
  M.flap.position.set(...CAMPKIT.HANG);
  M.g.add(M.shell,M.room,M.flap);
  return M
}
ITEMS.gcamp={n:'Inflatable camp',w:1,d:.6,h:.7,mk:CAMPKIT.bag};

/* ---- places on it, in the world and back ---- */
function out(x,y,z,v=new T.Vector3){
  const c=Math.cos(b.r),s=Math.sin(b.r);
  return v.set(b.x+x*c+z*s,b.y+y,b.z-x*s+z*c)
}
function inn(p){
  const c=Math.cos(b.r),s=Math.sin(b.r),x=p.x-b.x,z=p.z-b.z;
  return[x*c-z*s,p.y-b.y,x*s+z*c]
}

/* ---- where it can stand ---- why not, or the height it lies at */
const W=CAMPKIT.WIDE;
function fits(x,z){
  let hi=-1e9,lo=1e9;
  for(let i=0;i<17;i++){
    const a=i*PI/8,r=i==16?0:i%2?W:W*.6,y=H(x+Math.sin(a)*r,z+Math.cos(a)*r);
    hi=Math.max(hi,y);
    lo=Math.min(lo,y)
  }
  if(hi-lo>FLAT)return'The ground is too steep here. Look for a flatter spot';
  if(SURFACE.SEA-hi<CAMPKIT.HIGH+2)return'The water is too shallow here';
  if(Math.abs(hi-D.p.y)>14)return'Swim down to the sea floor first';
  const by=(L,far)=>L.some(o=>Math.hypot(o.x-x,o.z-z)<far(o)),NO='Something is in the way here. Try a little further on';
  if(by(city.b,o=>TYPES[o.t].r+W+1)||by(feetL,o=>o.r+W+1.2))return'Too close to a building. Try a little further on';
  if(by(VENTS,()=>W+5)||DEPOSITS.at(x,z,W)||LOOT.near(x,z,W)||NOOKS.taken(x,z,W)||GALLEON.littered(x,z,W))return NO;
  if(by(fleet.map(e=>e.s.p),()=>W+4))return'Too close to your sub';
  // big rocks stay where they are. Grass and small corals lie down under it until you leave
  if(decor.some(d=>d.rock&&d.L.some(o=>o.s>1.2&&!o.gone&&Math.hypot(o.x-x,o.z-z)<W+o.s*.9))||WILDS.tallest(x,z,W-.6)>hi+1.4)return NO;
  for(let i=0;i<13;i++)for(const h of[.7,1.7,CAMPKIT.HIGH]){
    const a=i*PI/6,r=i==12?0:W+.1,X=x+Math.sin(a)*r,Z=z+Math.cos(a)*r;
    if(solidAt(X,hi+h,Z)||baseSolid(X,hi+h,Z)||SMOKERS.solid(X,hi+h,Z))return NO
  }
  return hi
}
// from its slot: the first place that will do, straight ahead or a little to the side
function use(){
  if(!carried()||!D.on||G.out)return false;
  if(D.in||D.dry)return say('Set up your camp outside, on the sea floor.'),false;
  if(D.sub||ride)return say('Swim out first, then set up your camp.'),false;
  if(UNDER.deep||BELOW.deep||UNDER.air||PAINTED.air||NOOKS.air||SURFACE.air)return say('There is no room for your camp here.'),false;
  if(INV.open)INV.toggle(false);
  if(bp||hold)cancel();
  let why='';
  for(let far=5.5;far<12;far+=1.3)for(const turn of[0,.35,-.35,.7,-.7]){
    const a=D.yaw+PI+turn,x=D.p.x+Math.sin(a)*far,z=D.p.z+Math.cos(a)*far,y=fits(x,z);
    if(typeof y=='string'){why=why||y;continue}
    from.copy(D.p).addScaledVector(fw,.8);
    set({x,z,r:Math.atan2(x-D.p.x,z-D.p.z)},y);
    busy='up';
    t=0;
    SOUND.play('inflate');
    say('Stand back. Your camp blows itself up.');
    changed();
    return true
  }
  say(why+'.');
  return false
}
function set(q,y){
  const m=made();
  b={x:q.x,y:y??ground(q.x,q.z),z:q.z,r:q.r};
  m.g.position.set(b.x,b.y+.02,b.z);
  m.g.rotation.y=b.r;
  scene.add(m.g,m.bag);
  shape(1);
  col.length=0;
  col.push({x:b.x,z:b.z,y:b.y,r:W,h:CAMPKIT.HIGH});
  tidyDecor();
  ores.draw();
  dirtyShadow=true
}
const ground=(x,z)=>{
  let y=-1e9;
  for(let i=0;i<17;i++){const a=i*PI/8,r=i==16?0:i%2?W:W*.6;y=Math.max(y,H(x+Math.sin(a)*r,z+Math.cos(a)*r))}
  return y
};
function clear(){
  if(M)scene.remove(M.g,M.bag);
  b=go=look=null;
  busy='';
  open=want=0;
  col.length=0;
  D.camp=false;
  shut()
}
function changed(){
  resHud();
  save()
}

/* ---- blowing up and packing ---- k: 0 is the roll, 1 is full of air */
function shape(k){
  const m=M,full=k>=1,e=clamp(k,0,1);
  // the tubes fill first and pull the cloth out wide, then the roof comes up and shakes a little
  const wide=.16+.84*ss(0,.5,e),wob=full?0:Math.sin(e*26)*.05*(1-e)*ss(.3,.5,e),tall=.05+.95*ss(.28,.95,e)+wob;
  m.g.scale.set(wide*(1-wob*.4),tall,wide*(1-wob*.4));
  m.g.visible=e>.02;
  m.room.visible=full;
  for(const o of m.shell.children)if(o.material==mGlass||o.isPoints)o.visible=full;
  m.bag.visible=!full&&e<.1
}
function blow(dt){
  const up=busy=='up',FLY=.8;
  t+=dt;
  if(up){
    // the roll sinks from your hands to the sand first
    const f=clamp(t/FLY,0,1),k=(t-FLY)/UP;
    M.bag.position.set(mix(from.x,b.x,f),mix(from.y,b.y+.05,f*f)+Math.sin(f*PI)*.5,mix(from.z,b.z,f));
    M.bag.rotation.set(0,b.r+f*2.4,(1-f)*.6);
    shape(Math.max(0,k));
    if(k>0&&k<1&&R()<dt*30){const a=R()*6.3;bubble(b.x+Math.sin(a)*W*k,b.y+.6,b.z+Math.cos(a)*W*k,2,.4)}
    if(k>=1){
      busy='';
      SOUND.play('stored');
      if(!G.said.camp){G.said.camp=1;say(`Your camp is up. ${coarse?'Swim to the door to crawl in':'Press E at the door to crawl in'}. The yellow valve packs it up again.`)}
      changed()
    }
  }else{
    const k=1-t/DOWN;
    shape(Math.max(0,Math.min(.99,k)));
    M.bag.position.set(b.x,b.y+.05,b.z);
    M.bag.rotation.set(0,b.r,0);
    if(k>.1&&R()<dt*50){out(...CAMPKIT.spots.valve,va);bubble(va.x,va.y,va.z,2,.3)}
    if(k<-.35){
      bubble(b.x,b.y+.4,b.z,10,.5);
      clear();
      tidyDecor();
      ores.draw();
      dirtyShadow=true;
      SOUND.pick();
      got('Camp packed');
      changed()
    }
  }
  dirtyShadow=true
}
// out of the locker into your hands. What finds no slot in the backpack goes to the base, like all food (food.js)
function pack(){
  if(!b||busy||go||D.camp)return;
  const load=box.filter(q=>far(q[0]));
  if(load.reduce((n,q)=>n+q[1],0)>CARRY.free())return say(`You can't carry all the ${load.map(q=>name(q[0])).join(' and ')} from the locker. Take some home first.`);
  for(const[k,n]of box)far(k)?CARRY.pass(k,n):FOOD.pass(k,n);
  box=[];
  busy='down';
  t=0;
  SOUND.play('deflate')
}

/* ---- in and out through the door ---- */
function still(){
  look=null;
  D.v.set(0,0,0);
  D.cruise=false;
  G.grab=false;
  G.fire=0;
  G.tgt=null;
  beam.m.visible=beam.b.visible=false;
  $('act').hidden=true;
  $('aimT').textContent=''
}
function glide(o,pts,yaw,end){
  still();
  go={o,t:0,p:pts,y0:D.yaw,turn:Math.atan2(Math.sin(yaw-D.yaw),Math.cos(yaw-D.yaw)),pit:D.pit,end};
  want=1;
  SOUND.play('zip')
}
function crawl(){
  if(!b||busy||go||D.camp||D.sub)return;
  if(bp||hold)cancel();
  if(!coarse)lock();
  glide(false,[D.p.clone(),out(...PORCH),out(...DOOR),out(...MAT)],b.r+PI,()=>{});
}
function leave(){
  if(!b||go||!D.camp)return;
  shut();
  glide(true,[D.p.clone(),out(...MAT),out(...DOOR),out(...PORCH),out(0,1.9,-5.4)],b.r,()=>{})
}
function sliding(dt){
  const g=go,n=g.p.length-1;
  g.t+=dt;
  const e=ss(.3,g.o?1.9:2,g.t),q=e*n,i=Math.min(n-1,q|0);
  D.p.lerpVectors(g.p[i],g.p[i+1],q-i);
  D.yaw=g.y0+g.turn*ss(0,.8,g.t);
  D.pit=mix(g.pit,-.06,ss(0,.7,g.t));
  const on=g.o?e<.55:e>.72;
  if(on!=!!D.camp){
    inside(on);
    SOUND.play(on?'drain':'plunge');
    if(!on)bubble(D.p.x,D.p.y,D.p.z,14,.4)
  }
  podCam(0);
  if(e<1)return;
  go=null;
  want=0;
  if(g.o&&lastPtr!='touch')lock();
  save()
}
function inside(on){
  D.camp=D.in=on;
  D.menu=false;
  if(!on)snack();
  diveUI();
  $('goal').hidden=false
}
// in or out in one go: opening a save, or when something else takes you away
function board(){
  if(!b)return;
  still();
  go=null;
  want=open=0;
  out(...MAT,D.p);
  D.yaw=b.r+PI;
  D.pit=-.06;
  inside(true);
  podCam(0)
}
function away(){
  still();
  shut();
  go=null;
  want=open=0;
  out(0,1.9,-5.4,D.p);
  D.yaw=b.r;
  D.pit=0;
  inside(false);
  if(lastPtr!='touch')lock()
}
// home is somewhere else: a blackout, or Unstuck
const quit=()=>{D.camp=false;go=look=null;want=0;shut()};

/* ---- on foot inside ---- */
const USE=[
  {at:'bed',get n(){return WARM.bed()},f:()=>sleepNow()},
  {at:'store',n:'Open the locker',f:()=>toggle(true)},
  {at:'door',n:'Crawl out',f:()=>leave()}
];
function aim(){
  let best=null,most=.84;
  for(const q of USE){
    out(...CAMPKIT.spots[q.at],va).sub(D.p);
    const d=va.length(),k=va.dot(fw)/d;
    if(d<2.9&&k>most){most=k;best=q}
  }
  look=best;
  const n=best?best.n:'',a=$('act');
  $('aimT').textContent=n&&!coarse?'E: '+n:n;
  if(n&&a.textContent!=n)a.textContent=n;
  a.hidden=!n
}
function act(){
  if(go||!D.camp||!look)return false;
  look.f();
  return true
}
function walk(dt){
  const p=D.p,kk=(...c)=>c.some(q=>keys[q])?1:0,
    f=clamp(kk('KeyW','ArrowUp')-kk('KeyS','ArrowDown')+D.jy,-1,1),r=clamp(kk('KeyD','ArrowRight')-kk('KeyA','ArrowLeft')+D.jx,-1,1),
    s=Math.sin(D.yaw),c=Math.cos(D.yaw),ok=()=>{const q=inn(p);return CAMPKIT.free(q[0],q[2])};
  if(bp||hold)cancel();
  wish.set(c*r-s*f,0,-s*r-c*f);
  if(wish.lengthSq()>1)wish.normalize();
  wish.multiplyScalar(kk('ShiftLeft','ShiftRight')?2.8:2);
  D.v.y=0;
  D.v.lerp(wish,footing(D.v,wish.x,wish.z,dt));
  if(!ok())out(...MAT,p);
  const n=Math.max(1,Math.ceil(D.v.length()*dt/.05));
  for(let i=0;i<n;i++)for(const a of['x','z']){
    const o=p[a];
    p[a]+=D.v[a]*dt/n;
    if(!ok()){p[a]=o;D.v[a]*=.2}
  }
  const up=hopStep(dt,true),sp=D.v.length();
  p.y=b.y+EYEIN+up*.35;
  if(!up)feet+=sp*dt;
  // the floor is an air mattress, so it gives a little
  podCam(Math.abs(Math.sin(feet*2.1))*.045*Math.min(1,sp/2)+Math.sin(U.uT.value*.8)*.006);
  $('sDep').textContent=toFeet(62-b.y,1);
  aim()
}

/* ---- from outside: the door and the valve ---- */
NEAR.L.push(()=>{
  if(!b||busy||go||D.dry||G.tgt||Math.hypot(b.x-D.p.x,b.z-D.p.z)>9)return null;
  out(...CAMPKIT.spots.valve,va);
  const v=NEAR.score(va.x,va.y,va.z,3);
  out(...DOOR,va);
  const d=inn(D.p)[2]<-2.3?NEAR.score(va.x,va.y,va.z,5):0;
  // the door is big, so whenever you look about straight at the valve you mean the valve
  return v>0&&(v>.84||v>=d)?{v:v+.05,n:'Let the air out and pack up',f:pack}:d>0?{v:d,n:'Crawl into your camp',f:crawl}:null
});

/* ---- the locker ---- food, water and what comes from far away. Each kind takes one of its places */
const MATS=Object.fromEntries(HAULKIT.MATS.map(m=>[m.k,m])),far=k=>!!MATS[k];
const name=k=>far(k)?MATS[k].n.toLowerCase():INV.THINGS[k].n.toLowerCase();
const with1=()=>[...FOOD.IDS,'bottle'].map(k=>[k,FOOD.count(k)]).concat(Object.keys(MATS).map(k=>[k,CARRY.bag(k)])).filter(q=>q[1]>0);
function put(k){
  const q=box.find(q=>q[0]==k);
  if(!q&&box.length>=SLOTS)return got('The locker is full');
  const n=-(far(k)?CARRY:FOOD).pass(k,-1e9);
  if(!n)return;
  q?q[1]+=n:box.push([k,n]);
  moved()
}
function take(k){
  const q=box.find(q=>q[0]==k);
  if(!q)return;
  // food needs a free slot, unless you have some of it already
  if(!far(k)&&!FOOD.count(k)&&!INV.room()&&!(k=='bottle'))return got('Your backpack is full');
  const n=far(k)?CARRY.pass(k,q[1]):FOOD.pass(k,q[1],true);
  if(!n)return got('You carry all you can');
  if(!(q[1]-=n))box=box.filter(o=>o!=q);
  moved()
}
function moved(){
  SOUND.pick();
  NEEDS.show();
  draw();
  changed()
}
const el=(k,c,...x)=>{const e=document.createElement(k);if(c)e.className=c;e.append(...x);return e};
const css=el('style');
css.textContent=`#camp{position:fixed;inset:0;z-index:7;background:#03202c99;display:grid;place-items:center;grid-template-rows:100%;padding:12px}#camp[hidden]{display:none}
#camp>div{width:min(620px,100%);max-height:100%;display:flex;flex-direction:column}#camp .body{overflow:auto}
#camp h3{margin:20px 0 9px}#camp h3:first-child{margin-top:0}#camp h3 small{font-size:15px;font-weight:600;color:var(--soft)}
#camp .cells{display:grid;grid-template-columns:repeat(4,1fr);gap:9px}
#camp .cell{position:relative;min-height:112px;padding:8px;display:flex;flex-direction:column;align-items:center;font-size:15px;line-height:1.15;
  border-radius:13px;background:linear-gradient(#1c5a6acc,#0d3b48cc);box-shadow:inset 0 0 0 1px #7fd8d04d}
#camp button.cell:is(:hover,:focus-visible){box-shadow:inset 0 0 0 2px #5ff0dc,0 0 16px #5ff0dc4d}
#camp .cell.free{background:var(--well);box-shadow:inset 0 1px 4px #000c,0 1px #ffffff1c}
#camp .cell img{width:92px;height:69px;margin:auto 0;transform:scale(1.35);object-fit:contain;pointer-events:none}#camp .cell span{position:relative}
#camp .cell em{position:absolute;right:10px;top:7px;font-style:normal;font-weight:700;font-size:17px;text-shadow:0 1px 3px #000}
#camp .cell i{width:26px;height:26px;margin:auto;border-radius:6px;transform:rotate(45deg);box-shadow:0 0 14px currentColor}
#camp p{margin:0;font-size:15px;color:var(--soft)}
@media(max-width:560px){#camp{padding:6px}#camp .cell{min-height:88px;padding:5px;font-size:13px}#camp .cell img{width:64px;height:48px}}`;
document.head.append(css);
const win=el('div'),body=el('div','body'),x=el('button','x','Close');
win.id='camp';
win.hidden=true;
win.setAttribute('role','dialog');
win.setAttribute('aria-label','Camp locker');
x.onclick=()=>toggle(false);
win.append(el('div','metal',el('div','plate',el('h2','','Camp locker'),x),body));
document.body.append(win);
win.addEventListener('pointerdown',e=>{if(e.target==win)toggle(false)});
function cell([k,n],f){
  const c=el('button','cell');
  if(far(k)){
    const i=el('i');
    i.style.background=i.style.color=MATS[k].c;
    c.append(i)
  }else{
    const p=new Image;
    p.src=INV.picOf(k);
    p.alt='';
    p.className='mid';
    c.append(p)
  }
  c.append(el('span','',far(k)?MATS[k].n:INV.THINGS[k].n),el('em','',n));
  c.onclick=()=>f(k);
  return c
}
function draw(){
  if(win.hidden)return;
  const L=with1(),A=el('div','cells'),B=el('div','cells');
  A.append(...box.map(q=>cell(q,take)));
  for(let i=box.length;i<SLOTS;i++)A.append(el('div','cell free'));
  B.append(...L.map(q=>cell(q,put)));
  body.replaceChildren(el('h3','','In the locker ',el('small','',`${box.length} of ${SLOTS} places`)),A,
    el('h3','','With you'),L.length?B:el('p','','You carry nothing that goes in here. Food, water, pearls and silk do.'))
}
function toggle(v){
  if(v==!win.hidden)return;
  if(v){unlock();keysOff()}
  win.hidden=!v;
  draw();
  if(!v&&!menuUp&&$('menu').hidden&&lastPtr=='mouse')lock()
}
const shut=()=>{win.hidden=true};
addEventListener('keydown',e=>{
  if(win.hidden)return;
  e.stopImmediatePropagation();
  if(e.code=='Escape'||e.code=='KeyE'&&!e.repeat)toggle(false)
},true);

/* ---- every frame ---- */
const SEEN=150,CLOSE=26;
function step(dt){
  if(!b)return;
  if(busy)blow(dt);
  const d=cam.position.distanceTo(M.g.position),was=open;
  if(!busy){
    M.g.visible=d<SEEN;
    M.room.visible=d<CLOSE;
    M.shell.children.forEach(o=>{if(o.userData.fine)o.visible=d<FINE*.5})
  }
  open=want>open?Math.min(want,open+dt*2.4):Math.max(want,open-dt*1.8);
  if(open!=was||busy){
    // it rolls up toward its top edge
    M.flap.scale.y=1-.93*open*open*(3-2*open)
  }
}

/* ---- for the others ---- */
const col=[],none=[];
const columns=()=>b&&busy!='down'?col:none;
function solid(x,y,z){
  if(!b||busy||D.camp||go)return null;
  const h=y-b.y,X=x-b.x,Z=z-b.z;
  if(h<-1.2||h>CAMPKIT.HIGH+.3||X*X+Z*Z>W*W)return null;
  return Math.hypot(X,Z)<CAMPKIT.wall(h)?SPOT:null
}
const SPOT={t:'camp',name:'Your camp'};
// close enough to breathe from it
const near=(p,m)=>!!b&&!busy&&Math.hypot(b.x-p.x,b.z-p.z)<W+m&&p.y<b.y+CAMPKIT.HIGH+m;
// nothing grows under it
const taken=(x,z,r)=>!!b&&Math.hypot(b.x-x,b.z-z)<W+r;

/* ---- saves ---- */
const dump=()=>b&&busy!='down'?{cm:{p:[b.x,b.z,b.r].map(v=>+v.toFixed(2)),...(box.length?{s:box}:{}),...(D.camp===true?{in:1}:{})}}:{};
let wake=false;
function load(s){
  clear();
  const q=s.cm;
  box=q&&q.s?q.s.filter(a=>far(a[0])||a[0]=='bottle'||FOOD.IDS.includes(a[0])).map(a=>[...a]):[];
  wake=!!(q&&q.in);
  if(q)set({x:q.p[0],z:q.p[1],r:q.p[2]})
}
// after everything else is back: you were asleep in there
const resume=()=>{if(wake)board();wake=false};
return{use,at:out,step,walk,sliding,act,leave,away,quit,board,crawl,pack,put,take,toggle,solid,columns,near,taken,fits,dump,load,resume,carried,SLOTS,
  get b(){return b},get busy(){return busy},get go(){return go},get look(){return look},get box(){return box},get shown(){return!win.hidden},get model(){return made()}}
})();
