/* ---------- Food you carry: pick it, eat it, cook it, share it ----------
   Survival only. What the foods look like is in js/food.js (FOODKIT). What hunger and thirst do is in needs.js.
   - Your backpack (`bag`) holds MAX of each food and BOTTLES of water, and each kind takes one of its slots (INV.room in inventory.js). What you pick goes in there; what doesn't fit goes to the base.
   - The base has one shared store, like the ore. `base.food` is how many meals are in it, and everything that only asks "how much
     food is there" reads that. `store` says which foods they are. A cooked food counts as two meals. When somebody eats from
     base.food or adds to it directly, settle() makes the two match again; food of no kind is shared out (MIX).
   - The window opens at a kitchen, a stove, a fridge, a food crate (every farm dome has one) and the food in a warehouse. Put food in, take it out, eat.
   - Cooking needs a kitchen or a stove with power: SECS for each piece, and it goes on when you close the window.
   Numbers to play with are in RULES. Saved as `fd`. */
const FOOD=(()=>{
const MAX=20,BOTTLES=3,SIP=.5,SECS=3;
/* f: how much it fills you, w: how much it helps thirst, raw: only for cooking, p: meals it counts for in the store,
   from: what it is cooked from, how: the word for cooking it */
const RULES={
  tomato:{f:.2,w:.04,txt:'A quick snack. The plant bears again after you pick it.'},
  orange:{f:.2,w:.25,txt:'Food and a little water in one. Good to take on a long dive.'},
  corn:{f:.2,txt:'Filling, and much better from the grill.'},
  wheat:{raw:1,txt:'Bake bread with it in a kitchen.'},
  fish:{raw:1,txt:'From your fish farm. Grill it in a kitchen.'},
  bread:{f:.5,p:2,from:'wheat',how:'Bake',txt:'Baked in your own kitchen.'},
  hotcorn:{f:.5,p:2,from:'corn',how:'Grill',txt:'Hot, a little burnt, perfect.'},
  hotfish:{f:.6,p:2,from:'fish',how:'Grill',txt:'With lemon. The best meal down here.'},
  grapes:{f:.15,w:.05,txt:'They grow wild on the reef.'}
};
const IDS=Object.keys(RULES),MEALS=IDS.filter(k=>RULES[k].from),{KINDS,BINS,COOKED}=FOODKIT;
// what a plant in a bed gives you. No bed in a game grows anything else (NOW in farming.js)
const GIVES={tomato:'tomato',corn:'corn',wheat:'wheat',orange:'orange'};
const worth=k=>RULES[k].p||1,name=(k,n=2)=>n==1?KINDS[k].one:KINDS[k].n.toLowerCase();
const zero=()=>Object.fromEntries(IDS.map(k=>[k,0]));
let bag=zero(),store=zero(),water=0,had=false,pan=null; // had: you have had a bottle before. pan: what is cooking

/* ---- the stores of the base ---- */
/* Food of no kind, from older saves and the finished city: a bit of everything you can eat as it is. It used to be called "Vegetables",
   which told you nothing (Tyler, Dec 28 2026) */
const MIX=['tomato','corn','orange'];
function mixed(o,n){
  while(n-->0)o[MIX.reduce((a,k)=>o[k]<o[a]?k:a)]++
}
function settle(){
  let d=base.food-IDS.reduce((a,k)=>a+store[k]*worth(k),0);
  if(d>0)mixed(store,d);
  // somebody ate: what there is most of first, cooked food last
  while(d<0){
    const k=IDS.filter(k=>store[k]>0).sort((a,b)=>worth(a)-worth(b)||store[b]-store[a])[0];
    if(!k)break;
    store[k]--;
    d+=worth(k);
    if(d>0){mixed(store,d);d=0}
  }
  return store
}
function add(k,n){
  settle();
  store[k]+=n;
  base.food+=n*worth(k)
}
// what the farm brings in, for a colonist or for the sandbox
const bring=(crop,n)=>add(GIVES[crop]||(RULES[crop]?crop:'tomato'),n);
// a kind you don't carry yet needs a free slot
const fits=k=>bag[k]>0||INV.room()>0;
// into your backpack, and what doesn't fit goes to the base. `quiet`: no message
function give(k,n,quiet){
  const full=!fits(k),a=full?0:Math.min(n,MAX-bag[k]),b=n-a;
  bag[k]+=a;
  if(b)add(k,b);
  if(!quiet)got(full?`Backpack full: ${n} ${name(k,n)} went to your stores`:b&&a?`+${a} ${name(k,a)}, and ${b} to your stores`:b?`+${b} ${name(k,b)} to your stores`:`+${a} ${name(k,a)}`);
  return a
}
const crop=(c,n)=>give(GIVES[c]||'tomato',n);
function done(){
  resHud();
  NEEDS.show();
  draw();
  save()
}
function put(k,n=bag[k]){
  n=Math.min(n,bag[k]);
  if(!n)return 0;
  bag[k]-=n;
  add(k,n);
  return n
}
// `now`: it is eaten right away, so it needs no slot
function takeOut(k,n=1,now){
  settle();
  if(!now&&!fits(k))return 0;
  n=Math.min(n,store[k],MAX-bag[k]);
  if(n<=0)return 0;
  store[k]-=n;
  base.food-=n*worth(k);
  bag[k]+=n;
  return n
}
const count=k=>k=='bottle'?water:bag[k];
const carried=()=>IDS.reduce((a,k)=>a+bag[k],0);

/* ---- eating and drinking ---- */
const S=NEEDS.S;
const wants=k=>S.food<.95||RULES[k].w>.1&&S.water<.9;
function swallow(k){
  const r=RULES[k];
  NEEDS.fill('food',r.f);
  if(r.w)NEEDS.fill('water',r.w);
  if(r.f>=.2)S.fed=true;
  HAND.eat(k)
}
// from a quick slot or a button: one piece
function use(k){
  if(!G.story||!D.on||G.out)return false;
  const bottle=k=='bottle',r=RULES[k];
  if(!count(k))return say(bottle?'You have no water with you. Fill your bottles at a water filter.':`You have no ${name(k)} with you.`),false;
  if(r&&r.raw)return say(`You can't eat ${name(k)} like this. Cook it in a kitchen.`),false;
  if(bottle?S.water>.9:!wants(k))return say(bottle?'You\'re not thirsty.':'You\'re full.'),false;
  if(bottle){
    water--;
    NEEDS.fill('water',SIP);
    HAND.eat('bottle');
    got('You had a drink')
  }else{
    bag[k]--;
    swallow(k);
    got(`You ate ${/s$|^bread$/.test(KINDS[k].one)?'some':/^[aeiou]/.test(KINDS[k].one)?'an':'a'} ${k=='bread'?'bread':KINDS[k].one}`)
  }
  done();
  return true
}
// the one that suits your hunger: a real meal when you are hungry, a snack when you are not
const best=()=>IDS.filter(k=>bag[k]&&!RULES[k].raw).sort((a,b)=>{
  const gap=1-S.food+.12,v=k=>RULES[k].f<=gap?RULES[k].f:.01;
  return v(b)-v(a)
})[0];
const canEat=()=>S.food<=.84&&!!best();
const canDrink=()=>S.water<=.9&&water>0;

/* ---- water: E at a filter with power gives a drink and fills your bottles ---- */
function fillUp(){
  const n=BOTTLES-water;
  water=BOTTLES;
  had=true;
  got(n?`${n} full bottle${n>1?'s':''} of water`:'Fresh water');
  if(S.water<.95)HAND.eat('bottle')
}

/* ---- your hand, with what you eat in it ----
   A right hand of its own, palm up, that comes from below to just under your eyes. It works indoors too */
const HAND=(()=>{
  const root=new T.Group,LONG=2,A={};
  let arm=null,food=null,t=9,kind='',bites=0,full=1;
  root.visible=false;
  cam.add(root);
  // how each lies in the palm: where, how it is turned, how far the fingers close
  const HOLD={
    tomato:[[-.283,.026,-.112],[PI,0,.2],.5],orange:[[-.283,.026,-.112],[PI,0,.2],.5],
    bottle:[[-.285,.032,-.12],[0,0,PI/2-.25],.75],any:[[-.285,.034,-.12],[0,0,PI/2-.25],.8]
  };
  function build(){
    const k=new Kit;
    ARMS.mk(k,{side:1,open:true,part:'hand'});
    const palm=new T.Mesh(k.geo(),mHull),q=new Kit;
    ARMS.mk(q,{side:-1,open:true,part:'sleeve'});
    const sleeve=new T.Mesh(q.geo(),mHull);
    arm=new T.Group;
    palm.scale.x=-1;
    palm.frustumCulled=sleeve.frustumCulled=false;
    arm.add(palm,sleeve);
    arm.curl=ARMS.fingers(palm.geometry);
    root.add(arm)
  }
  const mesh=k=>{
    if(A[k])return A[k];
    const q=new Kit;
    (k=='bottle'?FOODKIT.bottle:KINDS[k].mk)(q);
    const g=A[k]=new T.Group,m=new T.Mesh(q.geo(),mHull);
    m.frustumCulled=false;
    if(k=='bread')m.rotation.y=PI;  // its cuts up
    g.add(m);
    if(q.G.length){const c=new T.Mesh(q.glass(),mGlass);c.frustumCulled=false;c.renderOrder=3;g.add(c)}
    return g
  };
  function eat(k){
    if(!arm)build();
    if(food)arm.remove(food);
    food=mesh(k);
    const h=HOLD[k]||HOLD.any;
    food.position.fromArray(h[0]);
    food.rotation.set(...h[1]);
    full=k=='hotfish'?.78:1;
    food.scale.setScalar(full);
    arm.curl(h[2],.05);
    arm.add(food);
    t=0;
    kind=k;
    bites=0
  }
  const AT=[.62,1.02,1.42]; // when you bite
  function step(dt,now){
    root.visible=t<LONG&&D.on&&!menuUp;
    if(!root.visible)return;
    t+=dt;
    const drink=kind=='bottle',up=ss(0,.42,t)*ss(LONG,LONG-.4,t),b=drink?0:AT.reduce((v,a)=>v+Math.max(0,1-Math.abs(t-a)/.13),0),tip=drink?ss(.35,.7,t)*ss(1.75,1.45,t):0;
    const narrow=innerWidth<innerHeight,s=D.dry?.42:1;
    if(!drink&&bites<3&&t>AT[bites]){
      bites++;
      food.scale.setScalar([1,.86,.68,.001][bites]*full);
      SOUND.play('crunch');
      if(!D.dry&&!D.in){va.set(0,-.12,-.5).applyMatrix4(cam.matrixWorld);bubble(va.x,va.y,va.z,5,.2)}
    }
    if(drink&&bites<3&&t>.7+bites*.28){bites++;SOUND.play('gulp')}
    root.scale.setScalar(s);
    root.position.set(mix(.3,narrow?.05:.13,up)*s-D.lx*.1,(mix(-.72,-.165,up)+b*.035+tip*.03+Math.sin(now*1.7)*.004)*s,(mix(-.42,-.47,up)+b*.03)*s);
    root.rotation.set(mix(-.5,.1,up)+b*.1+tip*.75,mix(-.2,.42,up),mix(.5,.12,up),'YXZ')
  }
  // the hand turned palm up, with its wrist at the origin of root
  function pose(){
    if(!arm||arm.set)return;
    arm.set=1;
    const o=new T.Group;
    root.remove(arm);
    root.add(o);
    o.add(arm);
    o.rotation.set(0,PI,PI,'YXZ');
    arm.position.set(.285,-.078,.13)
  }
  return{eat:k=>{eat(k);pose()},step,root,get up(){return root.visible?ss(0,.3,t)*ss(LONG,LONG-.3,t):0},at(k,x){eat(k);pose();t=x}}
})();

/* ---- the food you see in the crates: the stores are shared, so all crates show the same ---- */
const heaps=BINS.map(b=>{
  let g=null;
  return{t:b.t,get geo(){
    if(!g){const h=FOODKIT.heap(b.t);g=h.geo;g.each=h.each}
    return g
  }}
});
for(const t of['foodbox','domebox'])ITEMS[t].fit=g=>{
  for(const h of heaps){
    const m=new T.Mesh(h.geo,mHull);
    m.userData.fine=true;
    m.receiveShadow=true;
    g.add(m)
  }
};
let shown='';
function stock(){
  if(!G.story)return;
  settle();
  const n=heaps.map(h=>Math.min(FOODKIT.MOST,store[h.t]+MEALS.reduce((a,k)=>a+(COOKED[k]==h.t?store[k]:0),0))),j=n.join();
  if(j==shown)return;
  shown=j;
  heaps.forEach((h,i)=>h.geo.setDrawRange(0,n[i]*h.geo.each))
}

/* ---- the places where you get to it ---- */
const WORD={kfrid:'Open the fridge',rackfood:'Take or store food',sbay:'Take or store food'};
const cooks=q=>!!(q&&ITEMS[q.t].cook);
const verb=q=>!G.story||!D.dry?'':cooks(q)?'Cook':ITEMS[q.t].store?'Food':WORD[q.t]||'';
function act(q){
  if(!verb(q))return false;
  toggle(true,q);
  return true
}

/* ---- cooking ---- */
const raw=k=>bag[k]+store[k];
function cook(k,n=1){
  if(pan&&pan.k==k)pan.n+=n;
  else if(!pan)pan={k,n,t:0};
  pan.n=Math.min(pan.n,raw(RULES[k].from));
  if(!pan.n)pan=null;
  else SOUND.play('fry');
  draw()
}
function sizzle(dt){
  if(!pan)return;
  const r=RULES[pan.k];
  if(!raw(r.from))return void(pan=null);
  if((pan.t+=dt)<SECS)return;
  // what you carry goes in the pan first
  if(bag[r.from])bag[r.from]--;
  else{store[r.from]--;base.food-=worth(r.from)}
  give(pan.k,1);
  GUIDE.note('cooked');
  SOUND.play('stored');
  pan.t=0;
  if(--pan.n<1||!raw(r.from))pan=null;
  else SOUND.play('fry');
  done()
}

/* ---- the window ---- */
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const css=el('style');
css.textContent=`#food{position:fixed;inset:0;z-index:7;background:#03202c99;display:grid;place-items:center;grid-template-rows:100%;padding:12px}
#food[hidden]{display:none}
#food>div{width:min(900px,100%);max-height:100%;display:flex;flex-direction:column}
#food h3{display:flex;align-items:center;gap:12px;margin:22px 0 10px;font-size:19px}#food h3:first-child{margin-top:0}
#food h3 small{font-size:15px;font-weight:600;color:var(--soft)}#food h3 button{margin-left:auto;min-height:38px;padding:0 16px;font-size:15px}
#food .all{display:grid;grid-template-columns:repeat(auto-fill,minmax(158px,1fr));gap:12px}
#food .all.meals{grid-template-columns:repeat(3,1fr)}
#food article{position:relative;overflow:hidden;display:flex;flex-direction:column;gap:3px;padding:0 0 12px;border-radius:16px;
  background:linear-gradient(#123f4d,#072631)}
#food article.want{box-shadow:0 0 0 2px #ffb14d,0 0 16px #ffb14d88}
#food .scene{display:block;width:100%;height:104px;min-height:0;margin:0 0 6px;padding:0;overflow:hidden;border-radius:0;box-shadow:none;
  background:radial-gradient(75% 80% at 50% 45%,#a5f3e255,#6fe0cf00),linear-gradient(#2a8a98,#0e4552)}
#food .meals .scene{height:150px;background:radial-gradient(75% 80% at 50% 45%,#ffd58a66,#ffb14d00),linear-gradient(#8a5a32,#3a2a22)}
#food .scene img{width:100%;height:100%;object-fit:contain;transform:scale(1.35);transition:transform .2s}
#food button.scene:not(:disabled):hover img{transform:scale(1.5)}#food button.scene:disabled{opacity:1}
#food .none .scene img{opacity:.4}
#food article>:not(.scene,em,.bar){margin:0 12px}
#food h4{margin:0;font-size:18px;line-height:1.2}#food .meals h4{font-size:21px}
#food p{font-size:15px;line-height:1.35;color:var(--soft)}
#food em{position:absolute;right:8px;top:8px;min-width:30px;padding:3px 8px;border-radius:9px;text-align:center;font:700 17px/1.2 Saira,sans-serif;
  color:var(--ink);background:#04202ad9}
#food .foot{display:flex;gap:6px;margin-top:auto!important;padding-top:8px}
#food .foot button{flex:1 1 0;min-height:38px;padding:0 4px;font-size:15px}
#food .num{display:grid;grid-template-columns:44px 1fr 44px;gap:6px;margin-top:8px!important}
#food .num button{min-height:42px;padding:0;font-size:24px;line-height:1}
#food .num input{width:100%;min-width:0;height:42px;border:0;border-radius:10px;text-align:center;font:700 21px/1 Saira,sans-serif;color:var(--ink);
  background:var(--well);box-shadow:inset 0 1px 4px #000c}
#food .bar{position:absolute;left:0;bottom:0;height:6px;width:100%;background:#ffb14d;transform-origin:0 0}
#food .tail{margin:16px 0 0}
@media(max-width:700px){#food{padding:6px}#food .all{grid-template-columns:repeat(2,1fr);gap:8px}#food .all.meals{grid-template-columns:1fr}
  #food .meals article{display:grid;grid-template-columns:112px 1fr;column-gap:0;padding:0}#food .meals .foot{margin-bottom:10px!important}
  #food .meals .scene{grid-row:1/6;height:100%;margin:0}#food .meals h4{margin-top:10px!important}}`;
document.head.append(css);
const win=el('div'),panel=el('div','metal'),head=el('div','plate'),title=el('h2'),shut=el('button','x','Close'),body=el('div','body');
let at=null,bar=null;
win.id='food';
win.hidden=true;
win.setAttribute('role','dialog');
win.setAttribute('aria-label','Food');
shut.onclick=()=>toggle(false);
head.append(title,shut);
panel.append(head,body);
win.append(panel);
document.body.append(win);
win.addEventListener('pointerdown',e=>{if(e.target==win)toggle(false)});
const pic=k=>{const p='f_'+k;return thumb[p]||(thumb[p]=partThumb(p))};
const pics={},big=k=>pics[k]||(pics[k]=partThumb('f_'+k,[480,380]));
const button=(b,x,f,c,off)=>{const e=el('button',c||'',x);e.disabled=!!off;e.onclick=()=>{f();done()};b.append(e);return e};
// a card with a big picture. `f`: what a click on the picture does
function card(k,n,f,off){
  const a=el('article'),s=el(f?'button':'span','scene'),i=new Image;
  i.src=big(k);
  i.alt='';
  s.append(i);
  if(f){
    s.setAttribute('aria-label',KINDS[k].n);
    s.disabled=!!off;
    s.onclick=()=>{f();done()}
  }
  a.append(s,el('h4','',KINDS[k].n));
  if(n!=null)a.append(el('em','',n));
  return a
}
const eat=k=>{if(!bag[k])takeOut(k,1,true);use(k)};
const take=(k,n)=>{if(takeOut(k,n))SOUND.pick()};
const stow=(k,n)=>{if(put(k,n))SOUND.store()};

/* what you can cook: a number you type, or change by one, and a button (Tyler, Dec 29 2026) */
const many={};
function meal(k,on){
  const r=RULES[k],n=raw(r.from),busy=pan&&pan.k==k,most=n-(busy?pan.n:0),a=card(k);
  const off=!on||most<1||pan&&!busy,v=many[k]=clamp(many[k]||1,1,Math.max(1,most));
  a.className=n?GUIDE.wants('cook')?'want':'':'none';
  a.append(el('p','',busy?`Cooking, ${pan.n} to go`:pan&&n?'The stove is busy':`${n} ${name(r.from,n)} to use`));
  const row=el('div','num'),i=el('input'),go=el('button','go');
  const set=x=>{
    many[k]=clamp(Math.floor(+x)||1,1,Math.max(1,most));
    go.textContent=`${r.how} ${many[k]}${busy?' more':''}`;
    less.disabled=off||many[k]<2;
    more.disabled=off||many[k]>=most
  };
  const by=(t,d,l)=>{
    const b=el('button','',t);
    b.setAttribute('aria-label',l);
    b.onclick=()=>{set(many[k]+d);i.value=many[k]};
    return b
  };
  const less=by('\u2212',-1,'One less'),more=by('+',1,'One more');
  i.type='text';
  i.inputMode='numeric';
  i.maxLength=3;
  i.value=v;
  i.disabled=off;
  i.dataset.k=k;
  i.setAttribute('aria-label',`How many: ${KINDS[k].n}`);
  i.onfocus=()=>i.select();
  i.oninput=()=>{i.value=i.value.replace(/\D/g,'');set(i.value)};
  i.onblur=()=>{i.value=many[k]};
  i.onkeydown=e=>{if(e.key=='Enter'&&!off)go.click()};
  go.disabled=off;
  go.onclick=()=>{const c=many[k];many[k]=1;cook(k,c);done()};
  row.append(less,i,more);
  set(v);
  const f=el('div','foot');
  f.append(go);
  a.append(row,f);
  if(busy){bar=el('i','bar');a.append(bar)}
  return a
}
function stored(k){
  const no=bag[k]>=MAX||!fits(k),a=card(k,store[k],()=>take(k,1),no),f=el('div','foot');
  button(f,'Take',()=>take(k,1),'',no);
  if(store[k]>1)button(f,'All',()=>take(k,MAX),'',no);
  if(!RULES[k].raw&&!bag[k])button(f,'Eat',()=>eat(k),'',!wants(k));
  a.append(f);
  return a
}
function mine(k){
  const a=card(k,bag[k],()=>stow(k,1)),f=el('div','foot');
  if(!RULES[k].raw)button(f,'Eat',()=>eat(k),'',!wants(k));
  button(f,'Put in',()=>stow(k));
  a.append(f);
  return a
}
function draw(){
  if(win.hidden)return;
  settle();
  const L=[],kitchen=cooks(at),on=kitchen&&POWER.on(at),was=document.activeElement,typing=body.contains(was)&&was.dataset.k;
  const group=(h,l,cards,none)=>{
    const t=el('h3','',h);
    if(l)t.append(el('small','',l));
    const all=el('div','all');
    all.append(...cards);
    L.push(t,cards.length?all:el('p','',none));
    return[t,all]
  };
  title.textContent=ITEMS[at.t].n;
  bar=null;
  if(kitchen)group('Cook',on?'':'Needs power',MEALS.map(k=>meal(k,on)))[1].classList.add('meals');
  group('In your stores',`${coarse?'Tap':'Click'} a picture to take one`,IDS.filter(k=>store[k]).map(stored),
    'Nothing here yet. What you grow and pick can go in here, and your people eat from it.');
  const[t]=group('In your backpack',`${INV.used()} of ${INV.N} slots`,IDS.filter(k=>bag[k]).map(mine),'You carry no food.');
  if(carried())button(t,'Put everything in',()=>{for(const k of IDS)put(k);SOUND.store()},'go');
  const y=body.scrollTop;
  body.replaceChildren(...L);
  body.scrollTop=y;
  if(typing){const i=body.querySelector(`input[data-k=${typing}]`);if(i&&!i.disabled)i.focus()}
}
function toggle(v,q){
  if(v==!win.hidden)return;
  if(v){
    if(bp||hold)cancel();
    if(D.card)closeCard();
    at=q;
    unlock();
    keysOff()
  }
  win.hidden=!v;
  draw();
  if(!v&&!menuUp&&$('menu').hidden&&lastPtr=='mouse')lock()
}
// while it is open the game hears no keys, but the buttons do
addEventListener('keydown',e=>{
  if(win.hidden)return;
  e.stopImmediatePropagation();
  if(e.code=='Escape'||e.code=='KeyE'&&!e.repeat&&e.target.tagName!='INPUT')toggle(false)
},true);

/* ---- every frame ---- */
let wait=0;
function step(dt,now){
  HAND.step(dt,now);
  sizzle(dt);
  if(bar&&pan)bar.style.transform=`scaleX(${Math.min(1,pan.t/SECS)})`;
  if((wait-=dt)>0)return;
  wait=.5;
  stock()
}

/* ---- saves. Older ones had a dive knife, a claw, a flask and a lunch tin: what was in them is kept, and what they cost comes back ---- */
const GONE={blade:[3,0,1],flask:[3,1,2],tin:[4,0,1]};
const some=o=>Object.fromEntries(IDS.filter(k=>o[k]).map(k=>[k,o[k]]));
const dump=()=>({fd:{b:some(bag),s:some(settle()),w:water,...(had?{h:1}:{})}});
function load(s){
  const f=s.fd,o=s.nd||{},n=v=>Math.max(0,Math.floor(+v||0));
  bag=zero();
  store=zero();
  pan=null;
  shown='';
  toggle(false);
  if(f){
    for(const k of IDS){bag[k]=Math.min(MAX,n(f.b&&f.b[k]));store[k]=n(f.s&&f.s[k])}
    mixed(bag,Math.min(MAX,n(f.b&&f.b.veg)));
    for(const k of MIX)if(bag[k]>MAX){
      base.food+=bag[k]-MAX;
      bag[k]=MAX
    }
    water=Math.min(BOTTLES,n(f.w));
    had=!!f.h
  }else{
    mixed(bag,Math.min(MAX,n(o.tin)));
    bag.grapes=Math.min(MAX,n(o.g));
    water=Math.min(BOTTLES,n(o.sips));
    had=water>0||(o.made||[]).includes('flask');
    for(const t of o.made||[])if(GONE[t])RK.forEach((k,i)=>G.res[k]+=GONE[t][i]||0)
  }
  settle();
  stock()
}

// the tech tree builder (planner.js) can list the foods and what you cook
if(PLANNER.also)PLANNER.also([...IDS.map(k=>({id:'food:'+k,n:KINDS[k].n,txt:RULES[k].txt,at:'start',pic:()=>pic(k)})),
  {id:'food:bottle',n:'Water bottles',txt:'Filled at a water filter. You carry three.',at:'start',pic:()=>pic('bottle')}]);

return{MAX,BOTTLES,RULES,IDS,GIVES,verb,act,use,best,canEat,canDrink,fillUp,give,crop,bring,add,put,takeOut,cook,count,carried,step,toggle,load,dump,hand:HAND,raw,
  get bag(){return bag},get store(){return settle()},get pan(){return pan},get had(){return had},get open(){return !win.hidden}}
})();
