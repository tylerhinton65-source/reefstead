/* ---------- Food you carry: pick it, eat it, cook it, share it ----------
   Survival only. What the foods look like is in js/food.js (FOODKIT). What hunger and thirst do is in needs.js.
   - Your backpack (`bag`) holds MAX of each food and BOTTLES of water, and each kind takes one of its slots (INV.room in inventory.js). What you pick goes in there; what doesn't fit goes to the base.
   - The base has one shared store, like the ore. `base.food` is how many meals are in it, and everything that only asks "how much
     food is there" reads that. `store` says which foods they are. A cooked food counts as two meals. When somebody eats from
     base.food or adds to it directly, settle() makes the two match again; food of no kind is shared out (mix3).
   - The window opens at a kitchen, a stove, a fridge, a food crate (every farm dome has one) and the food in a warehouse. Put food in, take it out, eat.
   - Cooking needs a kitchen or a stove with power: SECS for each piece. It goes on while you walk away, and what is done waits under
     "Completed" in every kitchen (`ready`) until you take it (Tyler, Jan 1 2027). What goes in leaves the stores when you press the button.
   - Kelp Yourself, the canteen's counter, serves at once, as if it was cooked before you came (`quick`; Tyler, Jan 2 2027).
   Numbers to play with are in RULES. Saved as `fd`. */
const FOOD=(()=>{
const MAX=20,BOTTLES=3,SIP=.5,SECS=3;
/* f: how much it fills you, w: how much it helps thirst, raw: only for cooking, p: meals it counts for in the store,
   uses: what goes in, how: the word for cooking it, warm: how much a hot meal warms you (warm.js), cold: made without power, by hand */
const RULES={
  tomato:{f:.2,w:.04,txt:'A quick snack, straight from the plant.'},
  orange:{f:.2,w:.25,txt:'Food and a little water in one. Good to take on a long dive.'},
  corn:{f:.2,txt:'Filling, and much better from the grill.'},
  wheat:{raw:1,txt:'Bake bread with it in a kitchen.'},
  fish:{raw:1,txt:'From your fish farm. Grill it in a kitchen.'},
  bread:{f:.5,p:2,uses:{wheat:1},how:'Bake',txt:'Baked in your own kitchen.'},
  hotcorn:{f:.5,p:2,uses:{corn:1},how:'Grill',txt:'Hot, a little burnt, perfect.'},
  hotfish:{f:.6,p:2,uses:{fish:1},how:'Grill',txt:'With lemon. The best meal down here.'},
  grapes:{f:.15,w:.05,txt:'They grow wild on the reef.'},
  apple:{f:.2,w:.1,txt:'Crisp. Even better in a pie.'}
};
/* The survival rules (G.craft; Tyler, Dec 30 2026: "i dont want people running around eating tomatoes for sustanance we gotta make cooking
   worth it"). What you pick is a bite, a cooked meal fills you well. Only soup warms you, a little (Tyler, Jan 1 2027). Old games keep the rules above and never see these dishes */
const CRAFT={
  tomato:{f:.05,w:.04,txt:'Only a bite. Cook soup or pasta sauce with it.'},
  orange:{f:.05,w:.08,txt:'A small snack. Two of them make a glass of juice.'},
  apple:{f:.06,w:.06,txt:'A small snack. Bake a pie, or press juice.'},
  corn:{f:.05,txt:'Only a bite. Grill it in a kitchen.'},
  grapes:{f:.05,w:.025,txt:'They grow wild on the reef. A bite, not a meal.'},
  wheat:{raw:1,txt:'For bread and pasta. Cook it in a kitchen.'},
  fish:{raw:1,txt:'Fresh from the sea. Grill it in a kitchen.'},
  bread:{f:.35,txt:'Baked in your own kitchen. Keeps well on a long trip.'},
  soup:{f:.45,w:.15,warm:.1,p:3,uses:{tomato:2},how:'Cook',txt:'Hot soup. It warms you up a little.'},
  pasta:{f:.6,p:3,uses:{wheat:1,tomato:1},how:'Cook',txt:'A big plate of pasta. Fills you right up.'},
  pie:{f:.65,p:4,uses:{apple:2,wheat:1},how:'Bake',txt:'Still warm. Hard to share.'},
  hotfish:{f:.55,txt:'Hot from the grill, with lemon.'},
  crab:{raw:1,txt:'From your fish trap. Steam it in a kitchen. PAM checked: it isn\'t her crab.'},
  hotcrab:{f:.6,p:2,uses:{crab:1},how:'Steam',txt:'Steamed in the shell, with lemon. Worth the mess.'},
  hotcorn:{f:.4,txt:'Hot, a little burnt, perfect.'},
  juiceo:{f:.05,w:.5,p:2,uses:{orange:2},how:'Press',cold:1,txt:'Freshly pressed. A big drink to take along.'},
  juicea:{f:.05,w:.5,p:2,uses:{apple:2},how:'Press',cold:1,txt:'Sweet and cold. A big drink to take along.'},
  // from seeds you find at the landmarks
  lemon:{f:.02,w:.1,txt:'Very sour. Two of them make lemonade.'},
  carrot:{f:.07,txt:'Crunchy. Makes a good hot soup.'},
  lettuce:{f:.04,w:.05,txt:'For a salad, with a tomato.'},
  berry:{f:.06,w:.05,txt:'Hard not to eat them all. Bake a tart.'},
  gold:{f:.8,w:.3,p:4,txt:'It glows a little, and one is a whole meal.'},
  soupc:{f:.5,w:.15,warm:.1,p:3,uses:{carrot:2},how:'Cook',txt:'Thick and hot. It warms you up a little.'},
  salad:{f:.5,w:.25,p:3,uses:{lettuce:1,tomato:1},how:'Make',txt:'Fresh and crisp. A meal and half a drink.'},
  tart:{f:.6,p:4,uses:{berry:2,wheat:1},how:'Bake',txt:'Far too pretty to eat. For about a second.'},
  lemonade:{f:.05,w:.7,p:2,uses:{lemon:2},how:'Press',cold:1,txt:'The biggest drink there is. Sour, sweet and cold.'}
};
const PLAIN=Object.fromEntries(Object.keys({...RULES,...CRAFT}).map(k=>[k,{...RULES[k]}]));
let play=null; // which rules are in RULES now
function rules(){
  if(play===!!G.craft)return;
  play=!!G.craft;
  for(const k in PLAIN){
    const r=RULES[k]||(RULES[k]={});
    for(const i in r)delete r[i];
    Object.assign(r,play?{txt:'',f:0,...PLAIN[k],...CRAFT[k]}:{txt:'',f:0,...CRAFT[k],...PLAIN[k]})
  }
}
rules();
const IDS=Object.keys(RULES),COOK=['bread','soup','pasta','pie','soupc','salad','tart','hotfish','hotcrab','hotcorn','juiceo','juicea','lemonade'],{KINDS,BINS,COOKED}=FOODKIT;
// what a plant in a bed gives you. No bed in a game grows anything else (NOW in farming.js)
const GIVES={tomato:'tomato',corn:'corn',wheat:'wheat',orange:'orange',apple:'apple',lemon:'lemon',carrot:'carrot',berry:'berry',lettuce:'lettuce',gold:'gold'};
// what a kitchen makes in this game. A dish shows once you have found the seeds for it, or have what goes in, and crab once you have caught one
const meals=()=>COOK.filter(k=>k=='hotcrab'&&!raw('crab')&&!TRAPS.caught.has('crab')?false:play?Object.keys(RULES[k].uses).every(c=>raw(c)>0||SEEDS.knows(c)):PLAIN[k].uses);
const worth=k=>RULES[k].p||1,name=(k,n=2)=>n==1?KINDS[k].one:KINDS[k].n.toLowerCase();
const zero=()=>Object.fromEntries(IDS.map(k=>[k,0]));
let bag=zero(),store=zero(),water=0,had=false,pan=null,ready=zero(); // ready: cooked, and waiting in the kitchen. had: you have had a bottle before. pan: what is cooking

/* ---- the stores of the base ---- */
/* Food of no kind, from older saves and the finished city: a bit of everything you can eat as it is. It used to be called "Vegetables",
   which told you nothing (Tyler, Dec 28 2026) */
const mix3=()=>play?['tomato','wheat','orange']:['tomato','corn','orange'];
function mixed(o,n){
  const M=mix3();
  while(n-->0)o[M.reduce((a,k)=>o[k]<o[a]?k:a)]++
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
/* When you black out, what you carried waits in a bag there (warm.js). drop() empties your backpack into {b food, w bottles}, or gives null.
   back(o) puts it back; what doesn't fit any more goes to the base */
function drop(){
  if(!carried()&&!water)return null;
  const o={b:some(bag),w:water};
  bag=zero();
  water=0;
  return o
}
function back(o){
  for(const k in o.b)if(bag[k]!=null)give(k,o.b[k],true);
  water=Math.min(BOTTLES,water+(o.w||0))
}
const count=k=>k=='bottle'?water:bag[k];
// into the locker of your camp (n below 0) and back out of it (camp.js). Says how much really moved. only: what doesn't fit stays there, otherwise it goes to the base
function pass(k,n,only){
  if(k=='bottle'){
    const was=water;
    water=clamp(water+n,0,BOTTLES);
    if(water)had=true;
    return water-was
  }
  if(n>0)return only?(n=fits(k)?Math.min(n,MAX-bag[k]):0,bag[k]+=n,n):(give(k,n,true),n);
  n=Math.max(n,-bag[k]);
  bag[k]+=n;
  return n
}
const carried=()=>IDS.reduce((a,k)=>a+bag[k],0);

/* ---- eating and drinking: it just happens, with a sound. No hand with food in it (Tyler, Dec 29 2026) ---- */
const S=NEEDS.S;
const wants=k=>S.food<.95&&!RULES[k].cold||RULES[k].w>.1&&S.water<.9;
function swallow(k){
  const r=RULES[k];
  NEEDS.fill('food',r.f);
  if(r.w)NEEDS.fill('water',r.w);
  if(r.warm&&G.craft&&typeof WARM!='undefined')WARM.meal(r.warm);
  SOUND.play(r.cold?'gulp':'crunch')
}
// from a quick slot or a button: one piece
function use(k){
  if(!G.story||!D.on||G.out)return false;
  const bottle=k=='bottle',r=RULES[k];
  if(!count(k))return say(bottle?'You have no water with you. Fill your bottles at '+(play?'your sink.':'a water filter.'):`You have no ${name(k)} with you.`),false;
  if(r&&r.raw)return say(`You can't eat ${name(k)} like this. Cook it in a kitchen.`),false;
  if(bottle?S.water>.9:!wants(k))return say(bottle||r.cold?'You\'re not thirsty.':'You\'re full.'),false;
  if(bottle){
    water--;
    NEEDS.fill('water',SIP);
    SOUND.play('gulp');
    got('You had a drink')
  }else{
    bag[k]--;
    swallow(k);
    const n=k=='bread'?k:KINDS[k].one;
    got(`You ${r.cold?'drank':'ate'} ${/s$|^bread$/.test(n)?'some':/^[aeiou]/.test(n)?'an':'a'} ${n}`)
  }
  done();
  return true
}
// the one that suits your hunger: a real meal when you are hungry, a snack when you are not
const best=()=>IDS.filter(k=>bag[k]&&!RULES[k].raw&&!RULES[k].cold).sort((a,b)=>{
  const gap=1-S.food+.12,v=k=>RULES[k].f<=gap?RULES[k].f:.01;
  return v(b)-v(a)
})[0];
const canEat=()=>S.food<=.84&&!!best();
const canDrink=()=>S.water<=.9&&(water>0||bag.juiceo+bag.juicea+bag.lemonade>0);

/* ---- water: E at a filter with power gives a drink and fills your bottles ---- */
function fillUp(){
  const n=BOTTLES-water;
  water=BOTTLES;
  had=true;
  got(n?`${n} full bottle${n>1?'s':''} of water`:'Fresh water');
  if(S.water<.95)SOUND.play('gulp')
}

/* ---- the food you see in the crates: the stores are shared, so all crates show the same ---- */
const heaps=BINS.map(b=>{
  let g=null;
  return{t:b.t,x:b.x,get geo(){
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
  const m=heaps.map(h=>Math.min(FOODKIT.MOST,store[h.t]+COOK.reduce((a,k)=>a+(COOKED[k]==h.t?store[k]:0),0)));
  // of the foods that share a bin, the one there is most of
  const n=m.map((v,i)=>heaps.some((h,j)=>j!=i&&h.x==heaps[i].x&&(m[j]>v||m[j]==v&&j<i))?0:v),j=n.join();
  if(j==shown)return;
  shown=j;
  heaps.forEach((h,i)=>h.geo.setDrawRange(0,n[i]*h.geo.each))
}

/* ---- the places where you get to it ---- */
const WORD={rackfood:'See your seeds',sbay:'Take or store food'};
const cooks=q=>!!(q&&ITEMS[q.t].cook);
/* Pieces with a tap. With the survival rules the big filter stands outside and the water comes out here (Tyler, Dec 30 2026: "inside you
   get water from the sink"). How much there is, and why not, is in water.js; without that file any filter with power near by will do */
for(const t of['ksink','cksink','basin','kitchen','ckitch','food1','food7'])if(ITEMS[t])ITEMS[t].tap=1;
const wet=()=>typeof WATER=='undefined'?null:WATER;
const flows=q=>wet()?WATER.ready(q):watered(q)?99:0;
const pour=(q,n)=>wet()?WATER.take(q,n):n;
const dryTap=q=>wet()?WATER.why(q):'No water yet. The sink needs a water filter with power.';
const taps=q=>!!(q&&G.craft&&(ITEMS[q.t].tap||ITEMS[q.t].drink));
/* Bottles to take along come from a base with a canteen. Before that a tap or a drinking fountain (`drink` in ITEMS) gives a drink, so nobody
   goes thirsty at home (Tyler, Dec 31 2026: "you can only get water for your inventory from the sink if you've constructed a canteen") */
const bottles=()=>!G.craft||G.dev||base.it.some(q=>q.t=='food1'||q.t=='food7'); // what a canteen cooks on
const fills=q=>bottles()&&!ITEMS[q.t].drink;
/* Food is kept in a fridge, a food crate or the station of a small warehouse (Tyler, same day: "have that be my "food storage" instead of the kitchen"). It is
   still one store for the whole base, so nothing is lost, and a kitchen cooks with it. You can always take food out */
for(const t of['kfrid','ckfrid','ckitch','food1','food7'])if(ITEMS[t])ITEMS[t].fridge=1;
const keeps=q=>!!(q&&(ITEMS[q.t].store||ITEMS[q.t].fridge||q.t=='sbay'));
const cold=q=>!ITEMS[q.t].fridge||POWER.on(q);
const larder=()=>!G.craft||G.dev||base.it.some(q=>keeps(q)&&cold(q));
const noShelf=()=>base.it.some(q=>ITEMS[q.t].fridge)?'Your fridge has no power':'Build a fridge to keep food in';
// a drink, and your bottles full again, as far as the water goes
function tap(q){
  const thirst=S.water<.95?1:0,n=fills(q)?BOTTLES-water:0,got1=pour(q,thirst+n);
  if(!thirst&&!n)return say(fills(q)?'Your bottles are full, and you\'re not thirsty.':
    bottles()?'You\'re not thirsty. Fill your bottles at a sink.':'You\'re not thirsty. Build a canteen to fill water bottles.'),false;
  if(!got1)return say(dryTap(q)),false;
  if(thirst)NEEDS.fill('water',1);
  const b=got1-thirst;
  if(b>0){water+=b;had=true}
  SOUND.play('gulp');
  got(b>0?`${thirst?'You had a drink, and filled ':'You filled '}${b} bottle${b>1?'s':''}`:'You had a drink');
  GUIDE.note('water');
  done();
  return true
}
const verb=q=>!G.story||!D.dry?'':cooks(q)?waits()?`Cook, ${waits()} ready to take`:'Cook':taps(q)?fills(q)?'Get water':'Have a drink':ITEMS[q.t].fridge?'Open the fridge':ITEMS[q.t].store?'Food':WORD[q.t]||'';
function act(q){
  if(!verb(q))return false;
  if(!cooks(q)&&taps(q)){tap(q);return true}
  if(q.t=='rackfood'){PLANTER.open(null);return true} // seeds lie there now (seeds.js)
  toggle(true,q);
  return true
}

/* ---- cooking ---- */
const raw=k=>bag[k]+store[k];
// how many of a dish there is enough for
// What is in the pan already has left the stores
const able=k=>Math.min(...Object.entries(RULES[k].uses).map(([c,n])=>Math.floor(raw(c)/n)));
const quick=q=>!!q&&(q.t=='food1'||q.t=='food7');
function cook(k,n=1){
  const now=quick(at),cold=RULES[k].cold;
  if(!now&&pan&&pan.k!=k)return;
  n=Math.min(n,able(k));
  if(n<1)return;
  if(now&&cold){
    // a drink's worth of water for each glass, as many as the tap has
    let w=0;
    while(w<n&&pour(at,1))w++;
    if(!w)return say(dryTap(at));
    n=w
  }
  // what you carry goes in first
  for(const[c,m]of Object.entries(RULES[k].uses))for(let i=0;i<m*n;i++){
    if(bag[c])bag[c]--;
    else{settle();store[c]--;base.food-=worth(c)}
  }
  if(now){
    ready[k]+=n;
    if(!cold)GUIDE.note('cooked',n)
  }else if(pan)pan.n+=n;
  else pan={k,n,t:0,q:at};
  SOUND.play(cold?'pour':now?'stored':'fry');
  done()
}
// what can't be finished goes back where it came from
function spill(){
  const p=pan;
  pan=null;
  if(p)for(const[c,m]of Object.entries(RULES[p.k].uses))give(c,m*p.n,true)
}
const stands=q=>!!q&&base.it.includes(q);
const near=q=>!stands(q)||Math.hypot(q.x-D.p.x,q.z-D.p.z)<9;
function sizzle(dt){
  if(!pan)return;
  const r=RULES[pan.k];
  // the kitchen it stood in is gone, or this is a loaded game: any other will do
  if(!stands(pan.q))pan.q=base.it.find(cooks);
  if(pan.q&&!r.cold&&!POWER.on(pan.q))return; // it waits for the power
  if((pan.t+=dt)<SECS)return;
  // a glass of juice takes a drink's worth of water as well
  if(r.cold&&!(pan.q&&pour(pan.q,1))){
    if(near(pan.q))say(pan.q?dryTap(pan.q):'There is no kitchen any more');
    spill();
    return void done()
  }
  ready[pan.k]++;
  if(!r.cold)GUIDE.note('cooked');
  const here=near(pan.q);
  if(here)SOUND.play('stored');
  pan.t=0;
  if(--pan.n<1){
    const k=pan.k,n=ready[k];
    pan=null;
    if(win.hidden)say(`${n>1?n+' '+name(k,n):'Your '+name(k,1)} ${n>1?'are':'is'} ready in the kitchen`)
  }else if(!r.cold&&here)SOUND.play('fry');
  done()
}
const waits=()=>IDS.reduce((a,k)=>a+ready[k],0);
// into your backpack. What doesn't fit stays there
function collect(k,n=ready[k]){
  if(!fits(k))return 0;
  n=Math.min(n,ready[k],MAX-bag[k]);
  ready[k]-=n;
  bag[k]+=n;
  if(n)SOUND.pick();
  return n
}
function finished(k){
  const no=bag[k]>=MAX||!fits(k),a=card(k,ready[k],()=>collect(k,1),no),f=el('div','foot');
  button(f,ready[k]>1?'Take all':'Take',()=>collect(k),'go',no);
  button(f,RULES[k].cold?'Drink':'Eat',()=>{
    if(!wants(k))return;
    ready[k]--;
    swallow(k)
  },'',!wants(k));
  a.append(f);
  return a
}

/* ---- the window ---- */
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const css=el('style');
css.textContent=`#food{position:fixed;inset:0;z-index:7;background:#03202c99;display:grid;place-items:center;grid-template-rows:100%;padding:12px}
#food[hidden]{display:none}
#food>div{width:min(980px,100%);max-height:100%;display:flex;flex-direction:column}
#food h3{display:flex;align-items:center;gap:12px;margin:22px 0 10px;font-size:19px}#food h3:first-child{margin-top:0}
#food h3 small{font-size:15px;font-weight:600;color:var(--soft)}#food h3 button{margin-left:auto;min-height:38px;padding:0 16px;font-size:15px}
#food .all{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:12px}
#food .all.meals{grid-template-columns:repeat(3,1fr)}
#food article{position:relative;overflow:hidden;display:flex;flex-direction:column;gap:3px;padding:0 0 12px;border-radius:16px;
  background:linear-gradient(#123f4d,#072631)}
#food article.want{box-shadow:0 0 0 2px #ffb14d,0 0 16px #ffb14d88}
#food .scene{display:block;width:100%;height:104px;min-height:0;margin:0 0 6px;padding:0;overflow:hidden;border-radius:0;box-shadow:none;
  background:radial-gradient(75% 80% at 50% 45%,#a5f3e255,#6fe0cf00),linear-gradient(#2a8a98,#0e4552)}
#food .meals .scene{height:150px;background:radial-gradient(75% 80% at 50% 45%,#ffd58a66,#ffb14d00),linear-gradient(#8a5a32,#3a2a22)}
#food .cool .scene{background:radial-gradient(75% 80% at 50% 45%,#a5f3e255,#6fe0cf00),linear-gradient(#2a8a98,#0e4552)}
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
#food .num{display:grid;grid-template-columns:36px 1fr 36px 46px;gap:5px;margin-top:8px!important}#food .meals .num{grid-template-columns:44px 1fr 44px 54px;gap:6px}
#food .num button{min-height:42px;padding:0;font-size:24px;line-height:1}#food .num .most{font-size:15px}
#food .num input{width:100%;min-width:0;height:42px;border:0;border-radius:10px;text-align:center;font:700 21px/1 Saira,sans-serif;color:var(--ink);
  background:var(--well);box-shadow:inset 0 1px 4px #000c}
#food .bar{position:absolute;left:0;bottom:0;height:6px;width:100%;background:#ffb14d;transform-origin:0 0}
#food .tail{margin:16px 0 0}
/* the same food as a slim row, in a kitchen: what there is at a glance, without pushing the cooking down */
#food .all.slim{grid-template-columns:repeat(auto-fill,minmax(262px,1fr));gap:8px}
#food .all.slim.two{grid-template-columns:repeat(auto-fill,minmax(400px,1fr))}#food .slim button{white-space:nowrap}
#food .slim article{display:grid;grid-template-columns:58px auto minmax(0,1fr) auto;align-items:center;gap:0 10px;min-height:54px;padding:0 8px 0 0;border-radius:12px}
#food .slim article>*{margin:0}#food .slim .scene{height:54px;margin:0}
#food .slim em{position:static;min-width:26px;padding:0;background:none;text-align:left;font-size:24px}
#food .slim h4{font-size:16px;min-width:0}#food .slim h4 small{display:block;white-space:nowrap;font-size:13px;font-weight:600;color:var(--soft)}
#food .slim .none em{opacity:.5}#food .slim .foot{margin:0!important;padding:0;gap:5px}#food .slim .foot button{flex:0 0 auto;min-height:36px;padding:0 9px;font-size:14px}
#food .slim .num{grid-template-columns:30px 40px 30px 36px;gap:4px;margin:0!important}#food .slim .num button{padding:0;font-size:20px}#food .slim .num .most{font-size:14px}
#food .slim .num input{height:36px;font-size:18px}#food .slim .foot>.go{min-width:52px}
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
const title1=k=>k=='bottle'?'Water':KINDS[k].n;
// a card with a big picture. `f`: what a click on the picture does
function card(k,n,f,off){
  const a=el('article'),s=el(f?'button':'span','scene'),i=new Image;
  i.src=big(k);
  i.alt='';
  s.append(i);
  if(f){
    s.setAttribute('aria-label',title1(k));
    s.disabled=!!off;
    s.onclick=()=>{f();done()}
  }
  a.append(s,el('h4','',title1(k)));
  if(n!=null)a.append(el('em','',n));
  return a
}
const eat=k=>{if(!bag[k])takeOut(k,1,true);use(k)};
const take=(k,n)=>{if(takeOut(k,n))SOUND.pick()};
const stow=(k,n)=>{if(put(k,n))SOUND.store()};

/* what you can cook: a number you type, or change by one, and a button (Tyler, Dec 29 2026) */
const many={};
const plenty=r=>{const c=Object.keys(r.uses)[0],n=raw(c);return`${n} ${name(c,n)} to use`};
// '2 tomatoes', and what is missing in front: 'Needs 1 wheat, 1 tomato'
const needs=r=>(Object.entries(r.uses).every(([c,n])=>raw(c)>=n)?'Takes ':'Needs ')+Object.entries(r.uses).map(([c,n])=>`${n} ${name(c,n)}`).join(' and ');
// what a meal does, in little words: how much it fills and warms you
const does=r=>[r.cold?'A big drink':r.f>=.6?'Fills you up':r.f>=.4?'Filling':'A light meal',r.warm?'warms you a little':''].filter(Boolean).join(', ');
// the tap in a kitchen
function water1(){
  const a=card('bottle',`${water} of ${BOTTLES}`),f=el('div','foot'),n=flows(at);
  a.append(el('p','',!n?dryTap(at):fills(at)?'Straight from the tap':'Build a canteen to fill your bottles'));
  button(f,fills(at)?'Drink and fill':'Have a drink',()=>tap(at),'go',!n||S.water>=.95&&(!fills(at)||water>=BOTTLES));
  a.append(f);
  return a
}
/* How many: a number you type, one less, one more, or all of them, and the button that does it. The same for cooking, putting in and taking out
   (Tyler, Jan 1 2027). `id` keeps the number apart for each of those, `label` is what the button says, `f` does it */
function amount(id,k,most,off,label,f){
  const row=el('div','num'),i=el('input'),go=el('button','go'),top=Math.max(1,most);
  const set=x=>{
    const n=many[id]=clamp(Math.floor(+x)||1,1,top);
    go.textContent=label(n);
    less.disabled=off||n<2;
    more.disabled=all.disabled=off||n>=top
  };
  const by=(t,l,n)=>{
    const b=el('button','',t);
    b.setAttribute('aria-label',l);
    b.onclick=()=>{set(n());i.value=many[id]};
    return b
  };
  const less=by('\u2212','One less',()=>many[id]-1),more=by('+','One more',()=>many[id]+1),all=by('All','As many as you can',()=>top);
  all.className='most';
  i.type='text';
  i.inputMode='numeric';
  i.maxLength=3;
  i.disabled=off;
  i.dataset.k=id;
  i.setAttribute('aria-label',`How many: ${KINDS[k].n}`);
  i.onfocus=()=>i.select();
  i.oninput=()=>{i.value=i.value.replace(/\D/g,'');set(i.value)};
  i.onblur=()=>{i.value=many[id]};
  i.onkeydown=e=>{if(e.key=='Enter'&&!off)go.click()};
  go.disabled=off;
  go.onclick=()=>{const n=many[id];many[id]=1;f(n);done()};
  row.append(less,i,more,all);
  set(many[id]||1);
  i.value=many[id];
  return[row,go]
}
function meal(k,on){
  const r=RULES[k],n=able(k),pot=quick(at)?null:pan,busy=pot&&pot.k==k,most=n,a=card(k),dry=r.cold&&!flows(at);
  const off=!on&&!r.cold||dry||most<1||pot&&!busy;
  a.className=n?GUIDE.wants('cook')&&!r.cold?'want':'':'none';
  a.append(el('p','',busy?`${r.cold?'Pressing':'Cooking'}, ${pot.n} to go`:pot&&n?'The stove is busy':dry&&n?'Needs water from the tap':play?needs(r):plenty(r)));
  const[row,go]=amount(k,k,most,off,n=>`${r.how} ${n}${busy?' more':''}`,n=>cook(k,n));
  const f=el('div','foot');
  f.append(go);
  a.append(row,f);
  if(play)a.children[2].after(el('p','does',does(r)));
  if(busy){bar=el('i','bar');a.append(bar)}
  return a
}
// the number and its button on a card, in one line where the card is a slim row. One of something needs no number
function moved(a,f,slim,most,[row,go]){
  if(most>1)slim?f.append(row):a.append(row);
  f.append(go)
}
function stored(k,slim){
  const no=bag[k]>=MAX||!fits(k),most=Math.min(store[k],MAX-bag[k]),a=card(k,store[k],()=>take(k,1),no),f=el('div','foot');
  if(!RULES[k].raw&&!bag[k])button(f,'Eat',()=>eat(k),'',!wants(k));
  moved(a,f,slim,most,amount('take-'+k,k,most,no,n=>most>1&&!slim?'Take '+n:'Take',n=>take(k,n)));
  a.append(f);
  return a
}
// can food go in here? With the survival rules not in a kitchen, and a fridge needs its power
const open1=()=>!G.craft||G.dev||keeps(at)&&cold(at);
function mine(k,slim){
  const in1=open1(),a=card(k,bag[k],in1&&(()=>stow(k,1))),f=el('div','foot'),n=bag[k];
  if(!RULES[k].raw)button(f,'Eat',()=>eat(k),'',!wants(k));
  if(in1)moved(a,f,slim,n,amount('put-'+k,k,n,false,v=>n>1&&!slim?'Put in '+v:'Put in',v=>stow(k,v)));
  a.append(f);
  return a
}
/* In a kitchen, what there is comes first and takes little room (Tyler, Dec 31 2026: "so its easier to see what we have in stock").
   Cooking uses what you carry as well, so that is counted beside it */
function slim(a,note){
  const h=a.children[1];
  a.insertBefore(a.querySelector('em'),h);
  if(note)h.append(el('small','',note));
  return a
}
function stocked(k){
  if(!store[k]){
    const a=slim(card(k,0),`${bag[k]} with you`);
    a.className='none';
    return a
  }
  return slim(stored(k,true),bag[k]?`${bag[k]} with you`:'')
}
function draw(){
  rules();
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
  const shelf=open1();
  if(kitchen){
    // what is done, and what is still on the stove
    const done1=IDS.filter(k=>ready[k]),[t,all]=group('Completed',pan?`${pan.n} ${name(pan.k,pan.n)} to go`:'',done1.map(finished),
      pan?'The first one is almost done. You can walk away, it goes on without you.':quick(at)?'Nothing yet. Everything here is ready the moment you ask for it.':'Nothing yet. What you cook waits here until you take it.');
    if(done1.length){
      all.classList.add('slim','two');
      for(const c of all.children)slim(c);
      if(done1.length>1)button(t,'Take everything',()=>{for(const k of done1)collect(k)},'go')
    }
    group('In stock','',IDS.filter(k=>store[k]||bag[k]).map(stocked),
      `No food yet. ${shelf?'What you grow and pick can go in here.':larder()?'Put food in at your fridge.':noShelf()+'.'}`)[1].classList.add('slim','two');
    const M=meals(),hot=M.filter(k=>!RULES[k].cold),cold=M.filter(k=>RULES[k].cold);
    group('Cook',on?'':'Needs power',hot.map(k=>meal(k,on)))[1].classList.add('meals');
    if(play)group('Drinks','',[...(taps(at)?[water1()]:[]),...cold.map(k=>meal(k,on))])[1].classList.add('meals','cool')
  }
  // a kitchen has its stock at the top. Food from before there was a fridge can still be taken out there
  if(!kitchen)group(G.craft&&ITEMS[at.t].fridge?'In your fridge':'In your stores',shelf?`${coarse?'Tap':'Click'} a picture to take one`:keeps(at)?'No power, so nothing can go in':
    larder()?'Put food in at your fridge':noShelf(),IDS.filter(k=>store[k]).map(k=>stored(k)),
    shelf?'Nothing here yet. What you grow and pick can go in here, and your people eat from it.':'No food stored yet.');
  // a kitchen only cooks: nothing to press there, but it says where food goes (Tyler, Jan 1 2027)
  const[t,own]=group('In your backpack',`${INV.used()} of ${INV.N} slots`+(shelf||!carried()?'':larder()?'. To keep food, put it in your fridge':'. '+noShelf()),IDS.filter(k=>bag[k]).map(k=>kitchen?slim(mine(k,true)):mine(k)),'You carry no food.');
  if(kitchen)own.classList.add('slim',...(shelf?['two']:[])); // two buttons need more room
  if(carried()&&shelf)button(t,'Put everything in',()=>{for(const k of IDS)put(k);SOUND.store()},'go');
  const y=body.scrollTop;
  body.replaceChildren(...L);
  body.scrollTop=y;
  if(typing){const i=body.querySelector(`input[data-k="${typing}"]`);if(i&&!i.disabled)i.focus()}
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
  rules();
  sizzle(dt);
  if(bar&&pan)bar.style.transform=`scaleX(${Math.min(1,pan.t/SECS)})`;
  if((wait-=dt)>0)return;
  wait=.5;
  stock()
}

/* ---- saves. Older ones had a dive knife, a claw, a flask and a lunch tin: what was in them is kept, and what they cost comes back ---- */
const GONE={blade:[3,0,1],flask:[3,1,2],tin:[4,0,1]};
const some=o=>Object.fromEntries(IDS.filter(k=>o[k]).map(k=>[k,o[k]]));
const dump=()=>({fd:{b:some(bag),s:some(settle()),w:water,...(had?{h:1}:{}),...(waits()?{r:some(ready)}:{}),...(pan?{p:[pan.k,pan.n]}:{})}});
function load(s){
  rules();
  const f=s.fd,o=s.nd||{},n=v=>Math.max(0,Math.floor(+v||0));
  bag=zero();
  store=zero();
  pan=null;
  ready=zero();
  shown='';
  toggle(false);
  if(f){
    for(const k of IDS){bag[k]=Math.min(MAX,n(f.b&&f.b[k]));store[k]=n(f.s&&f.s[k])}
    mixed(bag,Math.min(MAX,n(f.b&&f.b.veg)));
    for(const k of mix3())if(bag[k]>MAX){
      base.food+=bag[k]-MAX;
      bag[k]=MAX
    }
    for(const k of IDS)ready[k]=n(f.r&&f.r[k]);
    if(f.p&&RULES[f.p[0]]?.uses&&n(f.p[1]))pan={k:f.p[0],n:n(f.p[1]),t:0,q:null};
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
if(PLANNER.also)PLANNER.also([...IDS.map(k=>({id:'food:'+k,n:KINDS[k].n,txt:RULES[k].txt,at:'start',pic:()=>pic(k)})).filter(q=>PLAIN[q.id.slice(5)].txt),
  {id:'food:bottle',n:'Water bottles',txt:'Filled at a water filter. You carry three.',at:'start',pic:()=>pic('bottle')}]);

return{MAX,BOTTLES,RULES,IDS,COOK,GIVES,verb,act,use,best,canEat,canDrink,fillUp,give,pass,crop,bring,add,put,takeOut,cook,count,carried,drop,back,step,toggle,load,dump,raw,able,tap,cookable:()=>meals().some(k=>!RULES[k].cold&&able(k)>0),flows,bottles,larder,noShelf,
  get bag(){return bag},get store(){return settle()},get pan(){return pan},get ready(){return ready},collect,waits,get had(){return had},get open(){return !win.hidden}}
})();
