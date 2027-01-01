/* ---------- Which seeds to take in your hand: a window with a picture of every plant ----------
   Tyler, Dec 29 2026: "maybe it can show each vegetable and click which one i want". It opens at every plot you start on, and with R (seeds.js).
   A click, a tap or its number takes those seeds, and the first one goes in the plot in front of you. Nothing is picked beforehand (also
   Tyler: "make me choose each time"). In a plot that is full it changes what grows there: that comes out first, and nothing of it is lost.
   From the inventory and the seed shelves of a warehouse it only shows what the base has.
   In the first hour tomatoes wait until corn or wheat grows somewhere, because the next step is cooking (`later`; Tyler: "force them").
   A new plant needs its crop in PLANTS (farming.js) and a line in SAY. Its picture is a corner of a bed full of it, ripe, taken in the game. */
const PLANTER=(()=>{
const SAY={
  tomato:'Quick. Eat them raw.',
  corn:'Best from the grill.',
  wheat:'Bake it into bread.',
  orange:'A fruit tree. Bears again and again.',
  apple:'A fruit tree. For pies and juice.',
  lemon:'A fruit tree. For lemonade.',
  carrot:'For a soup that keeps you warm.',
  lettuce:'For a salad, with a tomato.',
  berry:'For strawberry tart.',
  gold:'A fruit tree. One is a whole meal.'
};
const RAW={tomato:'For soup and pasta sauce.',wheat:'For bread and pasta.',orange:'A fruit tree. For juice, and a snack.'}; // with the survival rules
// plants in two rows, the ones in front between the ones behind, on a strip of soil that runs out of the picture
const ROWS=[[-.9,-.42],[-.3,-.42],[.3,-.42],[.9,-.42],[-.6,.1],[0,.1],[.6,.1]];
for(const c in SAY)ITEMS['p_'+c]={n:CROPS[c].n,w:4,d:2,h:2,grow:CROPS[c].tree?[[0,-.2]]:ROWS,gy:0,plant:c,mk(k){
  k.sp(1,0,-.3,-.2,'#4a3423',0,2.6,.32,1.15,20);
  for(let i=0;i<26;i++){const a=i*2.4,r=.25+.72*(i/26);k.sp(.05+.03*(i%3),Math.sin(a)*r*2,-.01-.1*r*r,Math.cos(a)*r*.85-.2,i%4?'#5b412c':'#7a6a58',0,1,.6,1,20)}
}};
const small=k=>thumb[k]||(thumb[k]=partThumb(k));
const HIGH={tomato:.95,corn:1.5,wheat:1.05,orange:1.75,apple:1.75,lemon:1.75,gold:1.75,carrot:.75,lettuce:.55,berry:.55}; // how much of the plant to show, in metres
const pics={};
function big(c){
  if(pics[c])return pics[c];
  const h=HIGH[c]||1,k=new T.PerspectiveCamera(24,1.25,.1,60),z=h*.5/Math.tan(.2094)*1.12;
  k.position.set(0,h*.5+z*.2,z);
  k.lookAt(0,h*.43,0);
  return pics[c]=snap(partModel('p_'+c),k,{size:[600,480],ground:0xa8b8a0,hemi:1.5,sun:0xfff0d0,bright:2.5,from:[4,7,6]})
}

const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const css=el('style');
css.textContent=`#planter{position:fixed;inset:0;z-index:7;background:#03202c99;display:grid;place-items:center;grid-template-rows:100%;padding:12px}
#planter[hidden]{display:none}
#planter>div{width:min(960px,100%);max-height:100%;display:flex;flex-direction:column}
#planter .all{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:14px}
#planter .all button{position:relative;display:flex;flex-direction:column;align-items:stretch;gap:3px;padding:0 0 14px;overflow:hidden;
  border-radius:16px;text-align:left;font-weight:400;background:linear-gradient(#123f4d,#072631)}
#planter .all button:hover{background:linear-gradient(#1b5767,#0b3340)}
#planter .all .lock .scene{background:none}#planter .all .lock .padlock{right:12px;top:12px;width:34px;height:34px}#planter .all .lock .cost{font-size:16px;text-align:left;padding:0}
#planter .scene{display:block;height:210px;margin-bottom:8px;overflow:hidden;
  background:radial-gradient(75% 80% at 50% 38%,#a5f3e266,#6fe0cf00),linear-gradient(#2a8a98,#0e4552)}
#planter .scene img{width:100%;height:100%;object-fit:cover;transition:transform .25s}
#planter .all button:hover .scene img{transform:scale(1.07)}
#planter b{font-size:22px;line-height:1.2;font-weight:700}
#planter .all button>:not(.scene,kbd,.padlock){margin:0 16px}
#planter .say{font-size:16px;line-height:1.35;color:var(--soft);min-height:1.35em}
#planter .gives{display:flex;align-items:center;gap:8px;margin-top:6px!important;font-size:16px;line-height:1.3}
#planter .gives img{width:44px;height:36px;flex:none;object-fit:contain;transform:scale(1.35)}
#planter kbd{position:absolute;left:12px;top:12px}
@media(min-width:701px){#planter .many{grid-template-columns:repeat(3,1fr)}#planter .many .scene{height:clamp(84px,17vh,190px)}}
#planter .tail{display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px;margin-top:16px}
#planter .tail p{flex:1;min-width:220px;margin:0;font-size:16px;line-height:1.4;color:var(--soft)}
#planter .tail button{padding:0 14px}
@media(max-width:700px){#planter{padding:6px}#planter .all{grid-template-columns:1fr;gap:10px}
  #planter .all button{display:grid;grid-template-columns:126px 1fr;column-gap:12px;padding:0;align-content:center;min-height:118px}
  #planter h2{font-size:21px}#planter .scene{grid-row:1/4;height:100%;min-height:118px;margin:0}#planter .all button>:not(.scene,kbd,.padlock){margin:0 10px 0 0}
  #planter .all button>b{align-self:end}#planter .all button>.gives{align-self:start}#planter .all .lock .padlock{left:46px;right:auto;top:42px}}`;
document.head.append(css);
const win=el('div'),panel=el('div','metal'),head=el('div','plate'),shut=el('button','x','Close'),body=el('div','body'),title=el('h2');
win.id='planter';
win.hidden=true;
win.setAttribute('role','dialog');
win.setAttribute('aria-label','What to plant');
head.append(title,shut);
panel.append(head,body);
win.append(panel);
document.body.append(win);
shut.onclick=()=>close();
win.addEventListener('pointerdown',e=>{if(e.target==win)close()});

let bed=null,list=[];
// the first thing you plant is something to cook
const none=c=>!SEEDS.left(c);
// (with the survival rules everything you grow goes in the pan, so nothing waits)
const later=c=>!G.dev&&!G.craft&&G.story&&['food','plots','plant'].includes(GUIDE.at)&&c=='tomato'&&!base.it.some(q=>q.s&&q.s.some(s=>s&&/corn|wheat/.test(s[0])));
// how long it takes in this bed, as it is now
function minutes(c){
  const slow=!bed||watered(bed)&&POWER.on(bed)?1:3;
  return Math.max(1,Math.round(CROPS[c].time/cropPace(c)*slow/60))
}
function choice(c,i){
  const b=el('button'),s=el('span','scene'),p=new Image,g=el('span','gives'),f=new Image,n=SEEDS.left(c);
  if(bed&&bed.s.some(s=>s&&s[0]==c))b.classList.add('on');
  p.src=big(c);
  f.src=small('f_'+c);
  p.alt=f.alt='';
  s.append(p);
  g.append(f,el('span','',`${G.dev||!G.story?'Seeds':n+(n==1?' seed':' seeds')}, ripe in ${minutes(c)} minutes`));
  b.append(s,el('b','',CROPS[c].n));
  if(!coarse)b.append(el('kbd','',i+1));
  if(later(c))LOCKS.mark(b,'','After corn or wheat');
  else b.append(el('span','say',none(c)?'None left. Pick a ripe one to get more.':G.craft&&RAW[c]||SAY[c]||''),g);
  if(none(c))b.disabled=true;
  b.onclick=()=>choose(i);
  return b
}
function draw(){
  const all=el('div',list.length>4?'all many':'all'),tail=el('div','tail'),q=bed,grows=q&&q.crop,L=SEEDS.finds().filter(q=>!q.hid),far=G.craft&&!G.dev?L.filter(q=>!q.got).length:0;
  title.textContent=!q?'Seeds in your base':grows?'Change what grows here':'What do you want to plant?';
  all.append(...list.map(choice));
  const wood=FARMING.trees().filter(c=>SEEDS.left(c)),names=wood.map(FARMING.name),last=names.pop();
  // someone with lemon seeds looked for them at a plot (Tyler, Dec 31 2026), so it says where they do go
  const where=last&&(!q||!ITEMS[q.t].tree&&!ITEMS[q.t].pot)?` Fruit trees (${names.length?names.join(', ')+' and ':''}${last}) go in a planter pot or a fruit tree tub.`:'';
  tail.append(el('p','',(grows?FARMING.text(q)+(FARMING.bare(q)?' What you choose goes in the bare soil.':' What you choose takes its place. You get the seeds back, and everything ripe.'):
    q&&FARMING.slow(q)||FARMING.howTo()+'. Every plant you pick gives two seeds back.'+(far?' More kinds of seeds lie at the landmarks.':''))+where));
  if(grows){
    const b=el('button','',FARMING.woody(q)?'Dig it up':'Clear the plot');
    b.onclick=()=>{SEEDS.clear(q);save();draw()};
    tail.append(b)
  }
  body.replaceChildren(all,tail);
  body.scrollTop=0
}
function choose(i){
  const q=bed,c=list[i];
  if(!c||none(c))return;
  if(later(c))return say('Plant corn or wheat first. You can cook those.');
  close();
  if(!q)return say(FARMING.howTo()+'.');
  if(!base.it.includes(q)||!FARMING.suits(q,c))return;
  if(!FARMING.bare(q)){
    if(q.s.every(s=>s[0]==c))return;
    SEEDS.clear(q)
  }
  SEEDS.choose(c,q);
  SEEDS.sow(q)
}
// q: the plot in front of you, or nothing to only choose
function open(q){
  if(bp||hold)cancel();
  if(D.card)closeCard();
  if(D.menu)TOOLBAR.list(false);
  bed=q||null;
  SEEDS.few();
  list=q?FARMING.kinds(q):SEEDS.KINDS;
  unlock();
  keysOff();
  win.hidden=false;
  draw()
}
// `stay`: something else takes over, so leave the mouse alone
function close(stay){
  if(win.hidden)return;
  win.hidden=true;
  bed=null;
  if(stay!==true&&!menuUp&&$('menu').hidden&&lastPtr=='mouse')lock()
}
// while it is open the game hears no keys
addEventListener('keydown',e=>{
  if(win.hidden)return;
  e.stopImmediatePropagation();
  const n=/^(Digit|Numpad)(\d)$/.exec(e.code);
  if(e.repeat)return;
  if(e.code=='Escape'||e.code=='KeyE')close();
  else if(n)choose(n[2]-1)
},true);
return{open,close,choose,get on(){return !win.hidden},get list(){return list}}
})();
