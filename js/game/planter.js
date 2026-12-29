/* ---------- What to plant: a window with a picture of every plant ----------
   Tyler, Dec 29 2026: "maybe it can show each vegetable and click which one i want". It opens on an empty bed (farming.js), and in place of
   the bed's card. A click, a tap or its number plants it. E plants the marked one: what grew here last, so E twice plants the same again.
   A new plant needs its crop in PLANTS (farming.js) and a line in SAY. Its picture is a corner of a bed full of it, ripe, taken in the game. */
const PLANTER=(()=>{
const SAY={
  tomato:'Eat raw. Grows back.',
  corn:'Best from the grill.',
  wheat:'Bake it into bread.'
};
// plants in two rows, the ones in front between the ones behind, on a strip of soil that runs out of the picture
const ROWS=[[-.9,-.42],[-.3,-.42],[.3,-.42],[.9,-.42],[-.6,.1],[0,.1],[.6,.1]];
for(const c in SAY)ITEMS['p_'+c]={n:CROPS[c].n,w:4,d:2,h:2,grow:ROWS,gy:0,plant:c,mk(k){
  k.sp(1,0,-.3,-.2,'#4a3423',0,2.6,.32,1.15,20);
  for(let i=0;i<26;i++){const a=i*2.4,r=.25+.72*(i/26);k.sp(.05+.03*(i%3),Math.sin(a)*r*2,-.01-.1*r*r,Math.cos(a)*r*.85-.2,i%4?'#5b412c':'#7a6a58',0,1,.6,1,20)}
}};
const small=k=>thumb[k]||(thumb[k]=partThumb(k));
const HIGH={tomato:.95,corn:1.5,wheat:1.05}; // how much of the plant to show, in metres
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
#planter>div{width:min(860px,100%);max-height:100%;display:flex;flex-direction:column}
#planter .all{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:14px}
#planter .all button{position:relative;display:flex;flex-direction:column;align-items:stretch;gap:3px;padding:0 0 14px;overflow:hidden;
  border-radius:16px;text-align:left;font-weight:400;background:linear-gradient(#123f4d,#072631)}
#planter .all button:hover{background:linear-gradient(#1b5767,#0b3340)}
#planter .all button.on{background:linear-gradient(#1b5f6a,#0b3a45)}
#planter .scene{display:block;height:210px;margin-bottom:8px;overflow:hidden;
  background:radial-gradient(75% 80% at 50% 38%,#a5f3e266,#6fe0cf00),linear-gradient(#2a8a98,#0e4552)}
#planter .scene img{width:100%;height:100%;object-fit:cover;transition:transform .25s}
#planter .all button:hover .scene img{transform:scale(1.07)}
#planter .all button.on::after{content:"";position:absolute;inset:0;border-radius:16px;box-shadow:inset 0 0 0 3px var(--lit);pointer-events:none}
#planter b{font-size:22px;line-height:1.2;font-weight:700}
#planter .all button>:not(.scene,kbd){margin:0 16px}
#planter .say{font-size:16px;line-height:1.35;color:var(--soft);min-height:1.35em}
#planter .gives{display:flex;align-items:center;gap:8px;margin-top:6px!important;font-size:16px;line-height:1.3}
#planter .gives img{width:44px;height:36px;flex:none;object-fit:contain;transform:scale(1.35)}
#planter kbd{position:absolute;left:12px;top:12px}
#planter .last{position:absolute;right:0;top:12px;margin:0 12px!important;padding:3px 10px;border-radius:9px;font-size:14px;line-height:1.3;
  color:#062b33;background:var(--gold);font-weight:600}
#planter .tail{display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px;margin-top:16px}
#planter .tail p{flex:1;min-width:220px;margin:0;font-size:16px;line-height:1.4;color:var(--soft)}
#planter .tail button{padding:0 14px}
@media(max-width:700px){#planter{padding:6px}#planter .all{grid-template-columns:1fr;gap:10px}
  #planter .all button{display:grid;grid-template-columns:126px 1fr;column-gap:12px;padding:0;align-content:center;min-height:118px}
  #planter h2{font-size:21px}#planter .scene{grid-row:1/4;height:100%;min-height:118px;margin:0}#planter .all button>:not(.scene,kbd,.last){margin:0 10px 0 0}
  #planter .all button>b{align-self:end}#planter .all button>.gives{align-self:start}#planter .last{left:8px;right:auto;top:8px;margin:0!important;padding:2px 7px;font-size:13px}}`;
document.head.append(css);
const win=el('div'),panel=el('div','metal'),head=el('div','plate'),shut=el('button','x','Close'),body=el('div','body');
win.id='planter';
win.hidden=true;
win.setAttribute('role','dialog');
win.setAttribute('aria-label','What to plant');
head.append(el('h2','','What will you plant?'),shut);
panel.append(head,body);
win.append(panel);
document.body.append(win);
shut.onclick=()=>close();
win.addEventListener('pointerdown',e=>{if(e.target==win)close()});

let bed=null,list=[],mark=0;
// how long it takes in this bed, as it is now. Care makes it shorter
function minutes(c){
  const q={...bed,crop:c},slow=watered(bed)&&POWER.on(bed)?1:3;
  return Math.max(1,Math.round(CROPS[c].time/cropPace(q)*slow/60))
}
function choice(c,i){
  const b=el('button',i==mark?'on':''),s=el('span','scene'),p=new Image,g=el('span','gives'),f=new Image,n=yieldOf({...bed,crop:c});
  p.src=big(c);
  f.src=small('f_'+c);
  p.alt=f.alt='';
  s.append(p);
  g.append(f,el('span','',`${n} in ${minutes(c)} minutes`));
  b.append(s,el('b','',CROPS[c].n),el('span','say',SAY[c]||''),g);
  if(!coarse)b.append(el('kbd','',i+1));
  if(bed.was==c)b.append(el('span','last','Grew here last'));
  b.onclick=()=>choose(i);
  return b
}
function draw(){
  const all=el('div','all'),tail=el('div','tail'),d=ITEMS[bed.t],q=bed;
  all.append(...list.map(choice));
  tail.append(el('p','',!POWER.on(q)?'This bed has no power, so everything grows three times slower.':
    !watered(q)?'There is no working water filter nearby. With one, everything grows three times faster.':
    'Look in on your plants now and then. A little care makes them grow faster.'));
  if(!d.fixed)for(const[t,f,c]of[['Move the bed',()=>beginPart(q.t,q),''],['Take apart',()=>takeItem(q),'bad']]){
    const b=el('button',c,t);
    b.onclick=()=>{close(true);f()};
    tail.append(b)
  }
  body.replaceChildren(all,tail);
  body.scrollTop=0
}
function choose(i){
  const q=bed,c=list[i];
  if(!c)return;
  close();
  if(base.it.includes(q)&&!q.crop)FARMING.sow(q,c)
}
function open(q){
  if(bp||hold)cancel();
  if(D.card)closeCard();
  bed=q;
  list=FARMING.PLANTS;
  mark=Math.max(0,list.indexOf(q.was));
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
  if(e.code=='Escape')close();
  else if(e.repeat)return;
  else if(e.code=='KeyE')choose(mark);
  else if(n)choose(n[2]-1)
},true);
return{open,close,choose,get on(){return !win.hidden},get list(){return list}}
})();
