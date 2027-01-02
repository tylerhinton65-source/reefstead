/* ---------- The keepsake collection: a cabinet for your base, and a page in the journal ----------
   The keepsakes themselves (what they are, where they lie) are KEEP in js/loot.js. Here is what you do with them once you have them.
   The cabinet (ITEMS.keeps) has a place for each. Walk up to it and whatever you found since goes in by itself, one after the other.
   When all are in, the porthole on top lights up. Every cabinet shows the same collection, and nothing extra is saved.
   One global: KEEPSAKES. page() is the journal's page, step(dt,t) runs every frame. A new keepsake needs a line in SPOT. */
const KEEPSAKES=(()=>{
const PI=Math.PI,TAU=PI*2,WALNUT='#75503a',DARK='#5a3c2b',BRASS='#d0a556',VELVET='#1c4650',GLOW='#ffdfa8',INK='#2a363c',WOODY=29,board=FURNITURE.board;
// the three shelves, from top to bottom: [keepsake, size, turned, leaning back, up]
const ROWS=[
  [['duck',.7,.45],['brush',.7,-.2],['feather',.6,.3],['lantern',.74,0],['jar',.76,.4]],
  [['pearl',.72,.2],['musicbox',.72,-.35],['bowl',.72,.3],['diver',.8,.2]],
  [['teacup',.62,-.5],['whale',.56,1.15],['compass',.7,0,1.05,.17],['flute',.68,.25],['pebble',1,.4]]
];
const W=2.1,Y=[1.62,1.15,.68],HIGH=.4,NEAR=5; // Y: where each shelf is, HIGH: the free height above it
const SPOT={};
ROWS.forEach((R,r)=>R.forEach(([id,s,ry=0,rx=0,up=0],i)=>{
  SPOT[id]={x:(i-(R.length-1)/2)*(R.length>4?.385:.46),y:Y[r]+.036,z:.02,s,ry,rx,up}
}));

/* ---- the cabinet ---- */
function cabinet(k){
  // a cupboard below, with four drawers
  k.bx(W-.08,.07,.38,0,.035,-.01,INK);
  board(k,W,.56,.44,0,.35,0,DARK,WOODY,.02);
  for(let i=0;i<4;i++)for(const y of[.225,.475]){
    const x=(i-1.5)*.5;
    board(k,.47,.225,.02,x,y,.225,WALNUT,WOODY,.02);
    k.fine(()=>{k.cy(.02,.014,.03,x,y,.245,BRASS,0,14,PI/2);k.to(.026,.004,x,y,.236,BRASS,0,0,0,TAU,16)})
  }
  // sides, back and shelves
  for(const s of[-1,1]){
    board(k,.05,1.48,.42,s*(W/2-.025),1.37,-.005,WALNUT,WOODY,.014);
    k.fine(()=>{for(const y of[.72,2])k.la([[0,-.02],[.026,-.012],[.03,0],[.026,.012],[0,.02]],s*(W/2-.025),y,.21,BRASS,0,14)})
  }
  k.bx(W-.08,1.44,.015,0,1.37,-.2,VELVET,.05,0,0,0,17);
  board(k,W+.05,.05,.47,0,.655,.005,WALNUT,WOODY,.014);
  for(const y of Y.slice(0,2))board(k,W-.09,.035,.39,0,y-.0175,-.005,WALNUT,WOODY,.01);
  board(k,W+.08,.06,.48,0,2.12,.005,WALNUT,WOODY,.016);
  board(k,W+.02,.03,.45,0,2.165,.005,DARK,WOODY,.01);
  // warm light from under each shelf
  for(const y of[...Y.slice(0,2).map(y=>y-.035),2.09])k.bx(W-.16,.01,.02,0,y-.006,.15,GLOW,.95);
  // a round place with a brass edge and a name plate for each keepsake
  for(const id in SPOT){
    const q=SPOT[id];
    k.cy(.125,.135,.032,q.x,q.y-.016,q.z,VELVET,0,28);
    k.fine(()=>{
      k.to(.131,.005,q.x,q.y-.004,q.z,BRASS,0,PI/2,0,TAU,28);
      k.bx(.13,.024,.005,q.x,q.y-.054,q.y<.9?.243:.193,BRASS,0,0,0,0,2)
    })
  }
  // the porthole on top
  board(k,.62,.09,.2,0,2.22,0,WALNUT,WOODY,.02);
  k.cy(.17,.17,.05,0,2.4,0,INK,0,40,PI/2);
  k.to(.175,.028,0,2.4,.01,BRASS,0,0,0,TAU,44);
  k.fine(()=>{for(let i=0;i<8;i++){const a=i/8*TAU;k.sp(.011,Math.sin(a)*.175,2.4+Math.cos(a)*.175,.037,BRASS,0,1,1,.7,8)}})
}
// the light in it, once the collection is complete
const star=k=>{
  for(const[r,n]of[[.13,0],[.085,.785]])for(let i=0;i<4;i++){
    const a=n+i*PI/2;
    k.st([Math.sin(a)*.02,2.4+Math.cos(a)*.02,.035],[Math.sin(a)*r,2.4+Math.cos(a)*r,.035],.012,'#fff0c0',8,1)
  }
  k.sp(.035,0,2.4,.035,'#ffe3a0',1,1,1,.6,14);
  k.lamps.push([0,2.4,.06,'#ffdf9a',.9]) // only the glow, without the ball of k.lamp
};
ITEMS.keeps={n:'Keepsake cabinet',w:2.2,d:.52,h:2.6,mk:cabinet,
  dyn:[{mk:star,an(m){m.visible=done()&&m.parent.children[0].visible}}],
  early:()=>count()>0, // a new game lists it as soon as there is something to put in it
  verb:q=>D.dry?at(q)?.name||'See your keepsakes':'',
  use(q){const k=at(q);open(k&&k.id)},
  text:()=>`${count()} of ${all().length} keepsakes found. What you find goes in by itself.`,
  sample:g=>fill(g,TASTE) // for its picture in the build list
};
COST.keeps=[3,3,2];
TABS.decor.splice(2,0,'keeps');
const TASTE=['duck','musicbox','teacup','compass','lantern'];

/* ---- what you have ---- */
const all=()=>LOOT.keeps(),got=()=>all().filter(k=>k.got),count=()=>got().length,done=()=>count()==all().length;

/* ---- filling it ---- */
const sets={}; // one shape for each set of keepsakes, so a full cabinet costs no more to draw than one
function shape(L){
  const j=L.join();
  if(sets[j])return sets[j];
  const k=new Kit;
  k.indoor=true;
  for(const id of L){
    const q=SPOT[id],o=k.o;
    k.o=o.clone().multiply(k.m(q.x,q.y+q.up,q.z,q.rx,q.ry,0,q.s,q.s,q.s));
    LOOT.KEEP[id].mk(k);
    k.o=o
  }
  k.lamps.length=0; // their halos are made for the dark sea
  return sets[j]=bakeKit(k)
}
function fill(g,L){
  if(g.userData.kept)g.remove(g.userData.kept);
  g.userData.kept=null;
  if(!L.length)return;
  const m=build(shape(L),false);
  m.traverse(o=>{if(o.isMesh){o.userData.fine=1;o.receiveShadow=true}});
  g.add(g.userData.kept=m)
}
// throw away the shapes no cabinet shows any more
function tidy(){
  const used=new Set(base.it.filter(q=>q.t=='keeps').map(q=>q.has.join()));
  for(const j in sets)if(!used.has(j)&&j!=TASTE.join()){const B=sets[j];for(const n of['a','b','g'])if(B[n]?.dispose)B[n].dispose();delete sets[j]}
}
let loads=-1,busy=null;
function step(dt){
  if(todo.length)pictures();
  const L=base.it.filter(q=>q.t=='keeps');
  if(busy&&!L.includes(busy.q))busy=null;
  if(!L.length)return;
  const old=loads!=LOOT.loads,ids=got().map(k=>k.id).filter(id=>SPOT[id]);
  loads=LOOT.loads;
  for(const q of L){
    if(!q.has||old||q.has.some(id=>!ids.includes(id))){
      q.has=old?ids.slice():[];
      if(busy&&busy.q==q)busy=null;
      show(q)
    }
    if(busy||!D.dry||q.has.length==ids.length||q.g.position.distanceTo(cam.position)>NEAR)continue;
    // the next one: it comes down onto its place
    const id=ids.find(id=>!q.has.includes(id)),m=LOOT.model(id);
    m.traverse(o=>{if(o.isPoints)o.visible=false;if(o.isMesh)o.castShadow=false});
    q.g.add(m);
    busy={q,id,m,t:-.25}
  }
  if(!busy)return;
  const{q,id,m}=busy,s=SPOT[id];
  busy.t+=dt*2.2;
  const e=clamp(busy.t,0,1),n=1-Math.pow(1-e,3);
  m.position.set(s.x,s.y+s.up+(1-n)*.05,s.z+(1-n)*.35);
  m.rotation.set(s.rx,s.ry+(1-n)*2.5,0,'YXZ');
  m.scale.setScalar(Math.max(.001,s.s*n));
  if(e<1)return;
  q.g.remove(m);
  q.has=ids.filter(i=>i==id||q.has.includes(i));
  busy=null;
  show(q);
  SOUND.play('note');
  if(done()&&q.has.length==ids.length){
    SOUND.play('place');
    LOOT.toast('The whole collection',`All ${ids.length} keepsakes, home at last. The light on top is for you.`)
  }
}
function show(q){
  fill(q.g,q.has);
  q.fine=null; // new small parts to hide or show
  tidy();
  dirtyShadow=true
}
// the keepsake you are looking at, found or not
const v=new T.Vector3,w=new T.Vector3;
function at(q){
  if(!q.g)return null;
  let best=null,b=.17;
  w.set(-Math.sin(D.yaw)*Math.cos(D.pit),Math.sin(D.pit),-Math.cos(D.yaw)*Math.cos(D.pit));
  for(const k of got()){
    const s=SPOT[k.id];
    if(!s)continue;
    v.set(s.x,s.y+.13,s.z).applyMatrix4(q.g.matrixWorld).sub(cam.position);
    const a=v.dot(w);
    if(a<=0)continue;
    const d=v.addScaledVector(w,-a).length();
    if(d<b){b=d;best=k}
  }
  return best
}

/* ---- the page in the journal: the same shelves, with a shadow where one is missing ---- */
const css=document.createElement('style');
css.textContent=`#keeps{grid-column:1/-1;display:grid;grid-template-columns:minmax(0,1fr) 250px;gap:16px;align-items:start}
#keeps .row{display:flex;flex-wrap:nowrap;margin:0;justify-content:center;gap:8px;padding:6px 8px 0;border-bottom:7px solid #8a6143;border-radius:3px;box-shadow:0 1px #d0a55699,0 9px 14px -6px #000c;background:radial-gradient(60% 90% at 50% 0,#ffdfa82e,#ffdfa800),#1c465099}
#keeps .row+.row{margin-top:14px}
:is(#jr,#inv) #keeps .row button{flex:0 1 19%;min-width:0;min-height:0;aspect-ratio:1;padding:0;position:relative;background:none;box-shadow:none;border-radius:12px 12px 0 0}
:is(#jr,#inv) #keeps .row button:hover{background:#5ff0dc1f}
:is(#jr,#inv) #keeps .row button[aria-pressed=true]{background:radial-gradient(70% 70% at 50% 60%,#5ff0dc59,#5ff0dc00);box-shadow:inset 0 0 0 1.5px #5ff0dc80}
#keeps .row img{display:block;width:100%;height:100%;object-fit:contain;pointer-events:none}
#keeps img:not([src]){visibility:hidden}#keeps img.miss{filter:brightness(0);opacity:.55}
#keepT{position:sticky;top:0;padding:16px;min-height:300px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;border-radius:14px;text-align:center;background:radial-gradient(70% 45% at 50% 28%,#59c8cf40,#59c8cf00),var(--well);box-shadow:inset 0 0 0 1px #8ff5e424}
#keepT img{width:150px;height:150px;object-fit:contain}#keepT p{margin:0}:is(#jr,#inv) #keepT h3{font-size:20px}
#keepT .n{font-size:44px;line-height:1;font-weight:700;color:var(--gold)}#keepT .n small{font-size:20px;color:var(--soft)}
#keepT .bar{width:100%;height:8px;border-radius:4px;background:#02161e;overflow:hidden}#keepT .bar i{display:block;height:100%;background:linear-gradient(90deg,#d0a556,var(--gold))}
@media(max-width:640px){#keeps{grid-template-columns:1fr;gap:12px}#keepT{position:static;order:-1;min-height:196px;padding:12px;gap:6px}#keepT img{width:92px;height:92px}#keeps .row{gap:3px;padding:4px 2px 0}}`;
document.head.append(css);
const make=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const el={box:make('div'),side:make('div')};
el.box.id='keeps';
el.side.id='keepT';
let pick=null,todo=[];
const pics={};
const WHERE={
  wreck:'Aboard the Cold Comfort, a sunken aircraft carrier north-east of home.',
  outpost:'Somewhere at Outpost 7.',
  arch:'Somewhere around the Painted Arch.',
  bowl:'Near the Listening Ring.',
  flute:'The Listening Ring is keeping this one, until somebody wakes it.',
  whale:'Under Old Grandfather\'s ribs.',
  pebble:'Old Grandfather is still holding on to this one.',
  galleon:'Aboard the Greedy Magpie, a sunken galleon in the Long Sands.'
};
const where=k=>WHERE[k.id]||WHERE[k.where]||`Out in ${WILDS.R.find(r=>r.id==k.where)?.name||'the wide sea'}.`;
function image(k){
  const i=new Image;
  i.alt='';
  i.className=k.got?'':'miss';
  if(pics[k.id])i.src=pics[k.id];else todo.push([i,k.id]);
  return i
}
// a picture a frame, so the journal opens at once
function pictures(){
  const q=todo.shift();
  if(q)q[0].src=pics[q[1]]=LOOT.shot(q[1])
}
function page(){
  todo=[];
  const K=Object.fromEntries(all().map(k=>[k.id,k])),shelves=make('div');
  for(const R of ROWS){
    const r=make('div','row');
    for(const[id]of R){
      const k=K[id],b=make('button');
      b.append(image(k));
      b.setAttribute('aria-label',k.got?k.name:'Not found yet');
      b.setAttribute('aria-pressed',pick==id);
      b.onclick=()=>{pick=pick==id?null:id;page()};
      r.append(b)
    }
    shelves.append(r)
  }
  const s=el.side,k=K[pick],n=count(),N=all().length;
  s.replaceChildren();
  if(k)s.append(image(k),make('h3','',k.got?k.name:'Not found yet'),make('p','',k.got?k.txt:where(k)));
  else{
    const c=make('div','n',n),bar=make('div','bar'),i=make('i');
    c.append(make('small','',` of ${N}`));
    i.style.width=n/N*100+'%';
    bar.append(i);
    s.append(c,bar,make('p','',n==N?'You found every one of them.':'Little things people left behind in the sea. Pick a shadow for a hint about where it is.'));
    if(n&&!base.it.some(q=>q.t=='keeps'))s.append(make('p','','A keepsake cabinet shows them off at home. It is in the build list, under Furniture.'))
  }
  // the one you picked gets its picture first
  if(k&&!pics[pick])todo.unshift(todo.pop());
  el.box.replaceChildren(shelves,s);
  return el.box
}
function open(id){pick=id||null;LOOT.show('keep')}
// what the note adds when you find one. Which number it is stands above it (LOOT.found)
function news(){
  const n=count(),N=all().length;
  return n==1?' There is a cabinet for keepsakes in the build list, under Furniture.':n==N?` That is all ${N} of them!`:''
}
return{SPOT,ROWS,page,open,step,news,count}
})();
