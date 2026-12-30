/* ---------- The quick slots, what is in your hand, and the builder that makes your base ----------
   Eight slots along the bottom, keys 1 to 8. What is in them comes from js/game/inventory.js: the multitool and the builder
   to begin with. A tool stays in your hand; a drink or a bite is used at once. B is always the builder.
   Taking the builder out opens the build list; pick a piece, aim, click to place. The builder stays out until you go back to the
   multitool, and cutting ore does that by itself. The dive scooter has the multitool on its nose, so it can stay out
   while you cut; its key puts it away again. The seed pouch is a tool too (seeds.js).
   TOOLBAR.held says what is out: 'multi', 'build', 'scoot', 'seeds', or 'none' for empty hands.
   The sandbox has no inventory, so its bar shows only the builder.
   A crate in the pod (KIT) is a head start on the first room and the turbine that powers it; the rest is gathered. It opens once, saved as `kit`. */
const KIT={iron:15,sand:6,copper:8};
const TOOLBAR=(()=>{
let held='multi',zap=0,used=false; // used: the player has found the builder

/* ---- the builder itself: same size and grip as the multitool, pointing along +z ---- */
function mk(k){
  const DARK='#26343a',PALE='#e9efe9',GLOW='#8ff5e4';
  k.rb(.105,.1,.27,.035,0,0,-.01,PALE,0,0,21);
  k.rb(.112,.03,.2,.012,0,-.035,-.02,'#2f9fb0',0,0,21);
  k.rb(.085,.075,.07,.02,0,0,.145,DARK);
  // a coil of building stuff on each side
  for(const s of[-1,1]){
    k.cy(.036,.036,.03,s*.062,.004,-.05,'#e08a2c',0,24,0,0,PI/2);
    k.cy(.014,.014,.036,s*.063,.004,-.05,DARK,0,16,0,0,PI/2)
  }
  // a little screen, showing the room it will make
  k.rb(.085,.012,.1,.008,0,.056,-.045,DARK);
  k.bx(.066,.003,.078,0,.063,-.045,'#0b4a55',.35);
  for(const s of[-1,1])k.bx(.004,.003,.034,s*.018,.065,-.04,GLOW,1);
  for(const s of[-1,1])k.bx(.04,.003,.004,0,.065,-.04+s*.017,GLOW,1);
  // three arms around a bright lens
  for(let i=0;i<3;i++){
    const a=i*PI*2/3,x=Math.sin(a),y=Math.cos(a);
    k.pipe([[x*.035,y*.035,.165],[x*.062,y*.062,.2],[x*.05,y*.05,.25],[x*.026,y*.026,.275]],.008,'#aebbc0');
    k.sp(.01,x*.026,y*.026,.277,'#ff7a4d',.5)
  }
  k.cy(.02,.028,.03,0,0,.19,DARK,0,20,PI/2);
  k.sp(.018,0,0,.208,GLOW,1);
  for(const s of[-1,1])k.st([s*.03,-.04,-.04],[s*.05,-.1,-.05],.009,DARK)
}
ITEMS.builder={n:'Builder',w:.7,d:.7,h:.6,mk(k){
  const o=k.o;
  k.o=o.clone().multiply(k.m(0,.3,0,0,.9,0,2,2,2));
  mk(k);
  k.o=o
}};
// the scooter's picture for its slot
ITEMS.scooter={n:RIDE,w:.7,d:.7,h:.6,mk(k){
  const o=k.o;
  k.o=o.clone().multiply(k.m(0,.3,0,0,.9,0,1.05,1.05,1.05));
  scootBody(k);
  k.o=o
}};
// and one for empty hands: an open glove, cut off just above the cuff
ITEMS.hand={n:'Empty hands',w:.7,d:.7,h:.6,mk(k){
  const o=k.o,p=k.cur.p,from=p.length;
  k.o=o.clone().multiply(k.m(0,.3,0,0,PI+.65)).multiply(k.m(0,0,0,-PI/2-.2,0,0,3.4,3.4,3.4)).multiply(k.m(.285,-.078,.17));
  ARMS.mk(k,{side:-1,open:true});
  const end=new T.Vector3(-.285,.078,-.3).applyMatrix4(k.o),up=new T.Vector3(0,0,1).transformDirection(k.o),v=new T.Vector3;
  for(let i=from;i<p.length;i+=3)if(v.fromArray(p,i).sub(end).dot(up)<0)end.toArray(p,i);
  k.o=o
}};
const rig=(()=>{
  const k=new Kit;
  mk(k);
  const m=new T.Mesh(k.geo(),mHull);
  m.frustumCulled=false;
  m.visible=false;
  HANDS.grip.add(m);
  return m
})();
const ray3=new T.Mesh(beam.m.geometry,beam.m.material);
ray3.visible=false;
ray3.frustumCulled=false;
scene.add(ray3);
const spot=new T.Vector3;

const on=()=>D.on&&!ride&&!D.sub;
// survival also shows it in the view from above, where a press dives back in
const seen=()=>!menuUp&&!ride&&!D.sub&&(D.on||G.story);
// a piece being placed is always held by the builder, however it was picked
const out=()=>D.on&&(held=='build'||!!bp||!!hold);

/* ---- the build list ---- */
function list(v=!D.menu,first){ // first: from the page with all the shelves
  if(v){
    if(D.card)closeCard();
    if(bp||hold)cancel();
    if(G.story&&!base.m.length)tab='rooms';
    tab=GUIDE.shelf()||tab;
    if(GUIDE.shelf())CATALOG.go(tab);else if(first)CATALOG.home();
    unlock()
  }
  D.menu=v;
  diveUI();
  CATALOG.place();
  if(!v)lock()
}
/* You gather with the builder out: the multitool comes by itself, and a moment after the last cut the builder is back (Tyler, Dec 28 2026).
   Picking anything yourself in between counts instead */
let lent=0;
function lend(){
  if(held=='build'){use('multi');lent=1.4}
  else if(held=='none'||held=='seeds')use('multi');
  else if(lent)lent=1.4
}
function use(id){
  lent=0;
  if(id!='build'&&(bp||hold))cancel();
  held=id;
  if(id!='build'&&D.menu){D.menu=false;diveUI();lock()}
  draw()
}
function pick(id){
  if(!seen())return;
  if(id=='build'&&G.story&&!GEAR.has('builder'))return say(`You have no builder yet. Make one at the workshop on ${SHIP.b?'your boat, up on the back deck':'the workbench in your pod'}.`);
  if(!D.on)diveIn();
  used=true;
  if((id=='scoot'||id=='none')&&held==id&&!out())id='multi'; // the same key again: back to the multitool
  if(id=='seeds'&&(held==id&&!out()||!SEEDS.kind))PLANTER.open(null); // its key again: other seeds
  if(id!='build')return use(id);
  const was=held=='build';
  use(id);
  list(!was||!!(bp||hold)||!D.menu,!bp&&!hold)
}
function slot(i){
  const id=G.story?INV.slots[i]:i==1?'build':null,q=INV.THINGS[id];
  if(!q)return;
  q.tool?pick(q.tool):D.on&&seen()&&q.use()
}
function key(c){
  if(!seen()||!D.on&&!G.story)return false;
  const n=/^Digit([1-8])$/.exec(c);
  if(n)slot(n[1]-1);
  else if(c=='KeyB')pick('build');
  else return false;
  return true
}
// the key that brings the builder out, for hints on screen
const builderKey=()=>G.story&&INV.at('build')>=0?INV.at('build')+1:G.story?'B':2;
// a click with the builder out and nothing picked yet
function click(){
  if(!on()||D.in||held!='build'||bp||hold||D.menu)return false;
  list(true);
  return true
}
// right click with a piece on show: back to the build list. Moving something you already built just stops
function back(){
  if(!bp&&!hold)return false;
  if(bp&&(bp.from||bp.mod)||hold&&hold.from){cancel();lock()}else list(true);
  return true
}
// one step out of whatever is open on the way to a new piece: the choices for something built, or the build list
function leave(){
  if(!D.on||menuUp||ride||!D.menu&&!D.card)return false;
  if(D.card){closeCard();lock()}else if(!CATALOG.up())list(false);
  return true
}
// right click anywhere, also on the list itself. It swallows the press, or letting go would open the list again
addEventListener('pointerdown',e=>{
  if(e.button!=2||e.target!=cv&&e.target.id!='dim'&&!$('dock').contains(e.target)||!leave())return;
  e.preventDefault();
  e.stopImmediatePropagation()
},true);
$('dock').addEventListener('contextmenu',e=>e.preventDefault());
// a flash from the builder to what it just made
function made(x,y,z){
  if(!on())return;
  spot.set(x,y,z);
  zap=.45
}

/* ---- the bar on the screen ---- */
const css=document.createElement('style');
css.textContent=`#tools{display:flex;gap:5px;padding:5px}
#tools button{position:relative;width:76px;min-height:66px;padding:2px 3px 5px;font-size:13px;line-height:1.1;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;overflow:hidden}
#tools button[hidden]{display:none}#tools .free{background:var(--well);box-shadow:inset 0 1px 4px #000c,0 1px #ffffff1c;}
#tools .new{animation:toolnew 1.4s ease-in-out infinite}@keyframes toolnew{50%{background:#a8691c;box-shadow:inset 0 0 0 2px #ffb14d,0 0 18px #ffb14dcc}}
@media(prefers-reduced-motion:reduce){#tools .new{background:#a8691c}}
#tools img{width:60px;height:42px;object-fit:contain;display:block;margin:auto 0;transform:scale(1.15)}#tools img.mid{transform:scale(1.6)}#tools img.big{transform:translateX(5px) scale(1.9)}#tools span,#tools kbd,#tools em{z-index:1}#tools .out img{opacity:.4}
#tools kbd{position:absolute;left:4px;top:4px;min-width:19px;padding:3px 0;text-align:center;font:700 13px/1 Saira,sans-serif;color:#0b2f3a;background:#e8f7f4;border-radius:4px}#tools .free kbd{opacity:.45}
#tools em{position:absolute;right:6px;top:4px;font:700 14px/1.2 Saira,sans-serif}#tools .bag svg{width:32px;height:32px;margin:auto 0;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}#tools .s{display:none}
#pick{display:none}
@media(pointer:coarse){#tools kbd,#tools .bag{display:none}}@media(pointer:fine){.diving #bInv{display:none}}
@media(max-width:800px){#tools{gap:3px;padding:3px;width:100%}#tools button{width:auto;flex:1 1 0;min-height:54px;padding:1px 1px 4px;font-size:11px}#tools img{width:100%;height:30px}#tools .s{letter-spacing:-.02em}#tools .l{display:none}#tools .s{display:inline}.sandbar{max-width:120px!important}}
@media(max-height:480px){#tools button{min-height:44px;padding:2px}#tools img{height:28px}#tools span{display:none}}`;
document.head.append(css);
const bar=document.createElement('div');
bar.id='tools';
bar.className='metal small';
bar.hidden=true;
bar.setAttribute('role','toolbar');
bar.setAttribute('aria-label','Quick slots');
const add=(b,t,x,c)=>{const e=document.createElement(t);if(c)e.className=c;e.textContent=x;b.append(e);return e};
const B=Array.from({length:INV.Q},(_,i)=>{
  const b=document.createElement('button');
  b.onclick=()=>{b.blur();G.story&&!INV.slots[i]?INV.toggle(true):slot(i)};
  bar.append(b);
  return b
});
const bag=document.createElement('button');
bag.className='bag';
bag.innerHTML='<kbd>I</kbd><svg viewBox="0 0 24 24"><path d="M6 20.500V10a6 6 0 0 1 12 0v10.500zM9.500 4.500V3h5v1.500M9 20.500V15h6v5.500M9.500 10h5"/></svg><span>Inventory</span>';
bag.onclick=()=>{bag.blur();INV.toggle()};
bar.append(bag);
$('dock').append(bar);
let shown='';
function draw(){
  const v=seen(),fresh=!used&&!base.m.length,L=G.story?INV.slots:[null,'build'],
    j=[v,out(),held,D.on,G.story,fresh,L.map(id=>id+(id?INV.count(id):''))].join();
  if(j==shown)return;
  shown=j;
  bar.hidden=!v;
  if(!v)return;
  bag.hidden=!G.story;
  bar.classList.toggle('sandbar',!G.story);
  B.forEach((b,i)=>{
    const id=L[i],q=INV.THINGS[id],on=!!q&&D.on&&(q.tool=='build'?out():q.tool==held&&!out());
    b.hidden=!G.story&&!q;
    b.replaceChildren();
    add(b,'kbd',i+1);
    b.className=!q?'free':on?'on':q.tool=='build'&&fresh?'new':'';
    b.setAttribute('aria-pressed',on);
    b.setAttribute('aria-label',`Slot ${i+1}: ${q?q.n:'empty'}`);
    if(!q)return;
    const p=new Image,n=INV.count(id);
    p.src=INV.picOf(id);
    p.alt='';
    p.className=q.tool?'big':q.food?'mid':'';
    b.append(p);
    add(b,'span',q.n,'l');
    add(b,'span',q.s||q.n,'s');
    if(n!=null){add(b,'em',n);b.classList.toggle('out',!n)}
  })
}
function step(dt){
  FIX.step(dt);
  if(held=='scoot'&&G.story&&!hasScooter()||held=='seeds'&&!SEEDS.on&&!G.dev)use('multi');
  SEEDS.step(dt);
  if(lent&&!G.fire&&!G.grab&&!G.pulse&&!keys.KeyE&&(lent-=dt)<=0)use('build');
  rig.visible=out();
  draw();
  zap-=dt;
  ray3.visible=zap>0&&on();
  if(ray3.visible){
    rig.localToWorld(va.set(0,0,.21));
    ray3.position.copy(va);
    ray3.lookAt(spot);
    ray3.scale.set(1.6,1.6,va.distanceTo(spot))
  }
  if(on()&&held=='build'&&!bp&&!hold&&!D.in&&!D.card&&!D.menu&&locked()&&!$('aimT').textContent)$('aimT').textContent='Click to pick what to build'
}

/* ---- the crate in the pod ---- */
function crate(){
  if(G.kit)return;
  G.kit=1;
  SEEDS.start();
  for(const k of RK)G.res[k]+=KIT[k];
  SOUND.store();
  got(RK.map(k=>`+${KIT[k]} ${k}`).join('  ')+'  and a pouch of seeds');
  if(!GEAR.has('builder'))say('Enough to start a base. Now make a builder at the workshop, a few steps away.');
  else say(coarse?'Enough to start a base. '+(SHIP.b?'Dive in':'Swim out')+' and tap Builder.':`Enough to start a base. ${SHIP.b?'Dive in':'Swim out'} and press ${builderKey()} for your builder.`);
  resHud();
  save()
}

/* ---- the first goals: a room, then power for it. Hunger and thirst come first ---- */
function goal(w){
  if(!GEAR.has('builder'))return[`Make a builder at the workshop ${SHIP.b?'on your boat':'in your pod'}`,0];
  const low=NEEDS.TUNE.low,how=t=>`${D.in?SHIP.b?'Dive in, ':'Swim out, ':''}${coarse?'tap Builder':'press '+builderKey()}${D.in||coarse?'':' for your builder'} and pick ${t}`,up=s=>s[0].toUpperCase()+s.slice(1);
  if(G.dev||Math.min(NEEDS.S.food,NEEDS.S.water)<low)return null;
  if(!base.m.length){
    const t=ROUND.first();
    if(!short(t))return[up(how(t=='domeM'?'a Dome':'a Small room')),100];
    return G.kit?w(t):[SHIP.b?'Open the supply crate, up on deck at the back':'Open the supply crate in your pod, on the bench beside the hatch',0]
  }
  if(FIX.sealed().length)return['Your room needs a door. '+FIX.HOWDOOR(),100];
  if(!base.m.some(m=>m.old)&&!city.b.some(b=>POWER.isGen(b.t))){
    const t=POWER.first();
    return short(t)?w(t):[up(how(`Power and air, then the ${t=='solar'?'solar raft':'turbine'}`)),100]
  }
  return null
}
return{builderKey,key,click,back,leave,use,lend,list,made,step,goal,crate,out,pick,get held(){return held},reset(){held='multi';lent=0;used=false}}
})();
