/* ---------- The toolbar: what is in your hand, and the builder that makes your base ----------
   1 is the multitool, 2 is the builder (B works too). Taking the builder out opens the build list;
   pick a piece, aim, click to place. The builder stays out until you go back to the multitool, and cutting ore does that by itself.
   New tools go in SLOTS. TOOLBAR.held says what is out: 'multi' or 'build'.
   A crate in the pod (KIT) holds enough for a first room, the turbine that powers it and an oxygen generator. It opens once, saved as `kit`. */
const KIT={iron:14,sand:5,copper:8};
const TOOLBAR=(()=>{
const SLOTS=[
  {id:'multi',n:'Multitool',pic:'multi'},
  {id:'build',n:'Builder',sub:'Build menu',pic:'builder'}
];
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
  if(id!='build')return use(id);
  const was=held=='build';
  use(id);
  list(!was||!!(bp||hold)||!D.menu)
}
function key(c){
  if(!seen()||!D.on&&!G.story)return false;
  const i=SLOTS.findIndex((s,i)=>c=='Digit'+(i+1));
  if(i<0&&c!='KeyB'||SLOTS[i]&&!G.story&&SLOTS[i].id!='build')return false;
  pick(i<0?'build':SLOTS[i].id);
  return true
}
// a click with the builder out and nothing picked yet
function click(){
  if(!on()||D.in||held!='build'||bp||hold||D.menu)return false;
  list(true);
  return true
}
// right click with a piece on show: back to the build list. Moving something you already built just stops
function back(){
  if(!bp&&!hold)return false;
  if(bp&&bp.from||hold&&hold.from){cancel();lock()}else list(true);
  return true
}
// a flash from the builder to what it just made
function made(x,y,z){
  if(!on())return;
  spot.set(x,y,z);
  zap=.45
}

/* ---- the bar on the screen ---- */
const css=document.createElement('style');
css.textContent=`#tools{display:flex;gap:6px;background:linear-gradient(160deg,#0a3a49e0,#06212ce0);border-radius:14px;padding:5px}#tools[hidden]{display:none}
#tools button[hidden]{display:none}#tools small{display:block;font-size:12px;font-weight:500;color:#a9d3d2}
#tools .new{border-color:#ffb14d;animation:toolnew 1.4s ease-in-out infinite}@keyframes toolnew{50%{background:#ffb14d55;box-shadow:0 0 18px #ffb14dcc}}
@media(prefers-reduced-motion:reduce){#tools .new{animation:none;background:#ffb14d44}}
#tools button{position:relative;width:104px;border-radius:10px;padding:2px 4px 5px;color:#d5efec;font-size:13px;line-height:1.15;font-weight:600;display:flex;flex-direction:column;align-items:center;border:2px solid transparent}
#tools button:hover{background:#ffffff14}#tools button.on{background:#1d6a78;border-color:#5ff0dc;color:#fff}
#tools button{overflow:hidden}#tools img{width:60px;height:44px;object-fit:contain;display:block;transform:scale(1.7)}#tools span,#tools kbd{z-index:1}#tools kbd{position:absolute;left:5px;top:5px;min-width:22px;padding:4px 0;text-align:center;font:700 15px/1 Saira,sans-serif;color:#0b2f3a;background:#f3faf8;border-radius:5px}
#pick{display:none}
@media(pointer:coarse){#tools kbd{display:none}}
@media(max-width:760px){#tools button{width:92px}#tools img{height:36px}}
@media(max-height:480px){#tools button{padding:2px 4px}#tools img{height:28px}#tools span{display:none}}`;
document.head.append(css);
const bar=document.createElement('div'),B={};
bar.id='tools';
bar.hidden=true;
bar.setAttribute('role','toolbar');
bar.setAttribute('aria-label','Tools');
SLOTS.forEach((s,i)=>{
  const b=B[s.id]=document.createElement('button'),k=document.createElement('kbd'),p=new Image,t=document.createElement('span');
  k.textContent=i+1;
  p.alt='';
  t.textContent=s.n;
  if(s.sub){const e=document.createElement('small');e.textContent=s.sub;t.append(e)}
  b.append(k,p,t);
  b.onclick=()=>{b.blur();pick(s.id)};
  bar.append(b)
});
$('dock').append(bar);
let shown='';
function draw(){
  const v=seen(),j=[v,out(),D.on,G.story,used||base.m.length>0].join();
  if(j==shown)return;
  shown=j;
  bar.hidden=!v;
  if(!v)return;
  for(const s of SLOTS){
    const b=B[s.id],a=D.on&&(s.id=='build')==out(),p=b.querySelector('img');
    b.hidden=s.id!='build'&&!G.story;
    b.className=a?'on':s.id=='build'&&!used&&!base.m.length?'new':'';
    b.setAttribute('aria-pressed',a);
    if(!p.src)p.src=thumb[s.pic]||(thumb[s.pic]=partThumb(s.pic))
  }
}
function step(dt){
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
  if(held=='build'&&!bp&&!hold&&!D.in&&!D.card&&!D.menu&&locked()&&!$('aimT').textContent)$('aimT').textContent='Click to pick what to build'
}

/* ---- the crate in the pod ---- */
function crate(){
  if(G.kit)return;
  G.kit=1;
  for(const k of RK)G.res[k]+=KIT[k];
  SOUND.store();
  got(RK.map(k=>`+${KIT[k]} ${k}`).join('  '));
  say(coarse?'Enough to start a base. Swim out and tap Builder.':'Enough to start a base. Swim out and press 2 for your builder.');
  resHud();
  save()
}

/* ---- the first goals: a room, then power for it. Hunger and thirst come first ---- */
function goal(w){
  const low=NEEDS.TUNE.low,how=t=>`${D.in?'Swim out, ':''}${coarse?'tap Builder':'press 2'}${D.in||coarse?'':' for your builder'} and pick ${t}`,up=s=>s[0].toUpperCase()+s.slice(1);
  if(G.dev||Math.min(NEEDS.S.food,NEEDS.S.water)<low)return null;
  if(!base.m.length){
    if(!short('roomS'))return[up(how('a Small room')),100];
    return G.kit?w('roomS'):['Open the supply crate in your pod, on the bench beside the hatch',0]
  }
  if(!base.m.some(m=>m.old)&&!city.b.some(b=>POWER.isGen(b.t)))return short('turbine')?w('turbine'):[up(how('Power, then the turbine')),100];
  return null
}
return{key,click,back,use,list,made,step,goal,crate,out,pick,get held(){return held},reset(){held='multi';used=false}}
})();
