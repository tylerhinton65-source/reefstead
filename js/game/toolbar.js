/* ---------- The quick slots, what is in your hand, and the builder that makes your base ----------
   Eight slots along the bottom, keys 1 to 8. What is in them comes from js/game/inventory.js: the multitool and the builder
   to begin with. A tool stays in your hand; a drink or a bite is used at once. B is always the builder.
   Taking the builder out opens the build list; pick a piece, aim, click to place. The builder stays out until you go back to the
   multitool, and cutting ore does that by itself. The dive scooter has the multitool on its nose, so it can stay out
   while you cut; its key puts it away again. TOOLBAR.held says what is out: 'multi', 'build' or 'scoot'.
   The sandbox has no inventory, so its bar shows only the builder.
   A crate in the pod (KIT) holds enough for a first room, the turbine that powers it and an oxygen generator. It opens once, saved as `kit`. */
const KIT={iron:14,sand:5,copper:8};
// a line picture for each tab of the build list
const TABPIC={
  back:'M14 5l-7 7 7 7',
  city:'M4 20V9l5-3v14M9 20V4h6v16M15 20v-9l5 3v6',
  tools:'M14.5 6.5a4 4 0 0 1 5-2.500l-2.500 2.500.5 2 2 .5 2.500-2.500a4 4 0 0 1-5.500 4.500L8 20l-3.500-3.500 9-9z',
  rooms:'M4 18v-6a8 8 0 0 1 16 0v6zM9 18v-5h6v5M3 21h18',
  tall:'M8 21V7a4 4 0 0 1 8 0v14M8 11h8M8 15h8M4 21h16M12 3V1',
  power:'M13 2L5 13.500h6L9.500 22 19 9.500h-6.500z',
  farm:'M12 21v-9M12 14C6.500 14 4 11 4 6c5.500 0 8 3 8 8zM12 11c0-4.500 2.500-7 8-7 0 5-2.500 7.500-8 8',
  town:'M9 11a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7zM2.500 20c0-3.500 2.900-6 6.500-6s6.500 2.500 6.500 6M16 11a3.200 3.200 0 1 0-1-6.200M18 14.400c2.100.7 3.500 2.700 3.500 5.600',
  home:'M5 11V8a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v3M3 13a2 2 0 0 1 4 0v2h10v-2a2 2 0 0 1 4 0v5H3zM6 18v2M18 18v2',
  cook:'M5 10h14v6a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4zM2.500 12H5M19 12h2.500M9 6.500c0-1.500 1.500-1.500 1.500-3M13.500 6.500c0-1.500 1.500-1.500 1.500-3',
  decor:'M7 14h10l-1.500 7h-7zM12 14V8M12 10C8 10 6 8 6 4c4 0 6 2 6 6zM12 9c0-3 2-5 6-5 0 3.500-2 5.500-6 6',
  out:'M12 21V9M8 21h8M9 9h6l-1.200-4.500h-3.600zM5 8L3 7M5 4.500l-1-1.500M19 8l2-1M19 4.500l1-1.500',
  mine:'M4 9c5-5 11-5 16 0M12 5.500V21M9.500 21h5M12 5.500V3',
  travel:'M6 4h12a2 2 0 0 1 2 2v9a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V6a2 2 0 0 1 2-2zM4 11h16M8 14.500v.01M16 14.500v.01M8 18l-2 3M16 18l2 3'
};
const tabPic=k=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${TABPIC[k]||TABPIC.rooms}"/></svg>`;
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
ITEMS.scooter={n:'Dive scooter',w:.7,d:.7,h:.6,mk(k){
  const o=k.o;
  k.o=o.clone().multiply(k.m(0,.3,0,0,.9,0,1.05,1.05,1.05));
  scootBody(k);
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
function list(v=!D.menu){
  if(v){
    if(D.card)closeCard();
    if(bp||hold)cancel();
    if(G.story&&!base.m.length)tab='rooms';
    unlock()
  }
  D.menu=v;
  diveUI();
  if(!v)lock()
}
function use(id){
  if(id!='build'&&(bp||hold))cancel();
  held=id;
  if(id!='build'&&D.menu){D.menu=false;diveUI();lock()}
  draw()
}
function pick(id){
  if(!seen())return;
  if(!D.on)diveIn();
  used=true;
  if(id=='scoot'&&held=='scoot'&&!out())id='multi'; // the same key puts it away
  if(id!='build')return use(id);
  const was=held=='build';
  use(id);
  list(!was||!!(bp||hold)||!D.menu)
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
  if(D.card){closeCard();lock()}else list(false);
  return true
}
// right click anywhere, also on the list itself. It swallows the press, or letting go would open the list again
addEventListener('pointerdown',e=>{
  if(e.button!=2||e.target!=cv&&!$('dock').contains(e.target)||!leave())return;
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
#tools img{width:60px;height:42px;object-fit:contain;display:block;margin:auto 0;transform:scale(1.15)}#tools img.big{transform:translateX(5px) scale(1.9)}#tools span,#tools kbd,#tools em{z-index:1}#tools .out img{opacity:.4}
#tools kbd{position:absolute;left:4px;top:4px;min-width:19px;padding:3px 0;text-align:center;font:700 13px/1 Saira,sans-serif;color:#0b2f3a;background:#e8f7f4;border-radius:4px}#tools .free kbd{opacity:.45}
#tools em{position:absolute;right:6px;top:4px;font:700 14px/1.2 Saira,sans-serif}#tools .bag svg{width:32px;height:32px;margin:auto 0;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}#tools .s{display:none}
#pick{display:none}
@media(pointer:coarse){#tools kbd,#tools .bag{display:none}}@media(pointer:fine){.diving #bInv{display:none}}
@media(max-width:800px){#tools{gap:3px;padding:3px;width:100%}#tools button{width:auto;flex:1 1 0;min-height:54px;padding:1px 1px 4px;font-size:11px}#tools img{width:100%;height:30px}#tools .l{display:none}#tools .s{display:inline}.sandbar{max-width:120px!important}}
@media(max-height:480px){#tools button{min-height:44px;padding:2px}#tools img{height:28px}#tools span{display:none}}`;
document.head.append(css);
const bar=document.createElement('div');
bar.id='tools';
bar.className='metal small';
bar.hidden=true;
bar.setAttribute('role','toolbar');
bar.setAttribute('aria-label','Quick slots');
const add=(b,t,x,c)=>{const e=document.createElement(t);if(c)e.className=c;e.textContent=x;b.append(e);return e};
const B=Array.from({length:INV.N},(_,i)=>{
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
    if(q.tool)p.className='big';
    b.append(p);
    add(b,'span',q.n,'l');
    add(b,'span',q.s||q.n,'s');
    if(n!=null){add(b,'em',n);b.classList.toggle('out',!n)}
  })
}
function step(dt){
  FIX.step(dt);
  if(held=='scoot'&&G.story&&!hasScooter())use('multi');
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
  for(const k of RK)G.res[k]+=KIT[k];
  SOUND.store();
  got(RK.map(k=>`+${KIT[k]} ${k}`).join('  '));
  say(coarse?'Enough to start a base. '+(SHIP.b?'Dive in':'Swim out')+' and tap Builder.':`Enough to start a base. ${SHIP.b?'Dive in':'Swim out'} and press ${builderKey()} for your builder.`);
  resHud();
  save()
}

/* ---- the first goals: a room, then power for it. Hunger and thirst come first ---- */
function goal(w){
  const low=NEEDS.TUNE.low,how=t=>`${D.in?SHIP.b?'Dive in, ':'Swim out, ':''}${coarse?'tap Builder':'press '+builderKey()}${D.in||coarse?'':' for your builder'} and pick ${t}`,up=s=>s[0].toUpperCase()+s.slice(1);
  if(G.dev||Math.min(NEEDS.S.food,NEEDS.S.water)<low)return null;
  if(!base.m.length){
    if(!short('roomS'))return[up(how('a Small room')),100];
    return G.kit?w('roomS'):[SHIP.b?'Open the supply crate, up on deck at the back':'Open the supply crate in your pod, on the bench beside the hatch',0]
  }
  if(FIX.sealed().length)return['Your room needs a door. '+FIX.HOWDOOR(),100];
  if(!base.m.some(m=>m.old)&&!city.b.some(b=>POWER.isGen(b.t)))return short('turbine')?w('turbine'):[up(how('Power, then the turbine')),100];
  return null
}
return{builderKey,key,click,back,leave,use,list,made,step,goal,crate,out,pick,get held(){return held},reset(){held='multi';used=false}}
})();
