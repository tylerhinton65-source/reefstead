/* ---------- The inventory: what you carry, and the 8 quick slots along the bottom of the screen ----------
   Survival only. I opens it, or the backpack button. Pick a thing, then a slot; or drag it; or press 1 to 8 while it is picked.
   The backpack has N slots. Every kind of thing takes one, however many there are of it, except empty hands. Tools and water always
   fit: when they need a slot, the food you have least of goes to the base (`fit`). Food that finds no slot goes there too (food.js).
   Building materials are not in here: they are in the shared stores, which the window shows but you never carry.
   To add something: a line in THINGS. `have` says if the player owns it, `n` how many are left (leave it out for tools),
   `tool` is what TOOLBAR.use() takes, and anything else needs `use`. New things find an empty slot by themselves, once.
   Saved as `inv`; older saves start with the multitool, the builder and whatever they had made. */
const INV=(()=>{
const N=8,S=NEEDS.S;
const THINGS={
  multi:{n:'Multitool',s:'Tool',pic:'multi',tool:'multi',have:()=>true,txt:'Cuts iron, sand and copper loose.'},
  build:{n:'Builder',s:'Build',pic:'builder',tool:'build',have:()=>GEAR.has('builder'),txt:'Opens the build menu. B does the same.'},
  scoot:{n:RIDE,s:RIDE.replace('The ',''),pic:'scooter',tool:'scoot',have:()=>hasScooter(),txt:'Pulls you along, quicker than swimming. Press its slot again to put it away.'},
  seeds:{n:'Seed pouch',free:1,s:'Seeds',pic:'pouch',tool:'seeds',have:()=>SEEDS.on&&GEAR.has('builder'),txt:'Look at the soil of a plot and press E, or hold it for a whole row. Press its slot again for other seeds.'},
  camp:{n:'Inflatable camp',s:'Camp',pic:'gcamp',do:'Set it up',have:()=>CAMP.carried(),use:()=>CAMP.use(),txt:'A tent, a heater and a bed for nights far from home. Use it from its slot, near a flat bit of sea floor.'},
  none:{n:'Empty hands',free:1,s:'Hands',pic:'hand',tool:'none',have:()=>true,txt:'Puts your tools away. Press its slot again for the multitool.'},
  bottle:{n:'Water',food:1,pic:'f_bottle',have:()=>FOOD.had,n1:()=>FOOD.count('bottle'),use:()=>FOOD.use('bottle'),get txt(){return'One bottle is a good drink. Fill them at '+(G.craft?'your sink.':'a water filter.')}},
  pony:{n:'Pony tank',s:'Spare air',pic:'gpony',do:'Breathe from it',have:()=>PONY.on(),n1:()=>PONY.n,use:()=>PONY.use(),
    get txt(){return`${PONY.TUNE.air} more seconds of air each. If you forget, it steps in by itself. Fills up where your own tank does, at home.`}},
  bandage:{n:'Bandage',food:1,pic:'bandage',do:'Use it',have:()=>WARM.on&&WARM.S.aid>0,n1:()=>WARM.S.aid,use:()=>WARM.bandage(),txt:'Kelp and a little know-how. Half a health bar, anywhere.'}
};
for(const k of FOOD.IDS)THINGS[k]={
  n:FOODKIT.KINDS[k].n,food:1,raw:FOOD.RULES[k].raw,pic:'f_'+k,have:()=>FOOD.count(k)>0,n1:()=>FOOD.count(k),use:()=>FOOD.use(k),get txt(){return FOOD.RULES[k].txt}
};
let slots=[],known=new Set,pick=null,last='';
// dev mode lends tools you have not made yet. They work, but only what you own goes on the bar by itself (Tyler, Dec 28 2026)
const lent=id=>G.dev&&!!G.fh&&(id=='build'?!GEAR.S.made.has('builder'):id=='scoot'&&!LOOT.made.has('scooter'));
const at=id=>slots.indexOf(id);
const owned=()=>Object.keys(THINGS).filter(id=>THINGS[id].have());
const packed=()=>owned().filter(id=>!THINGS[id].free);
const used=()=>packed().length,room=()=>N-used();
// a new tool, the first bottle, or an older save with more kinds than there are slots
function fit(){
  if(room()>=0)return;
  const L=packed().filter(id=>FOOD.IDS.includes(id)).sort((a,b)=>count(a)-count(b)).slice(0,-room());
  for(const id of L)FOOD.put(id);
  resHud();
  got(`Backpack full: ${L.map(id=>THINGS[id].n.toLowerCase()).join(' and ')} went to your stores`)
}
// saves from before empty hands came first: they move to slot 1, if the player never moved the two tools there
function first(q){
  const i=q.indexOf('none'),to=i>=0?i:q.indexOf(null);
  if(q[0]!='multi'||q[1]!='build'||to<0)return;
  q.splice(to,1);
  q.unshift('none')
}
function reset(d){
  // the flask and the lunch tin of older saves are water bottles and food now (food.js)
  const now=L=>L.map(id=>id=='flask'?'bottle':id=='tin'?null:id),q=now(d&&Array.isArray(d.q)?d.q:['none','multi','build']);
  if(d&&!d.a)first(q);
  slots=Array.from({length:N},(_,i)=>THINGS[q[i]]&&q.indexOf(q[i])==i?q[i]:null);
  known=new Set(d&&d.k?now(d.k).filter(Boolean):['none','multi','build']);
  // a new game makes its builder first (gear.js)
  if(!THINGS.build.have()||lent('build')){
    known.delete('build');
    slots=slots.map(id=>id=='build'?null:id)
  }
  pick=null;
  last='';
  if(d&&d.o)TOOLBAR.use('scoot'); // it was out when this was saved
  if(d&&d.e)TOOLBAR.use('none');
  toggle(false,true)
}
const dump=()=>({a:1,q:slots,k:[...known],...(TOOLBAR.held=='scoot'?{o:1}:TOOLBAR.held=='none'?{e:1}:{})});
// something new goes in the first empty slot, but never comes back by itself after the player takes it off
function sync(){
  fit();
  // what dev mode lent goes back when it is switched off
  for(const id of['build','scoot','camp'])if(!THINGS[id].have()&&(known.delete(id),at(id)>=0))slots[at(id)]=null;
  for(const id of owned())if(!known.has(id)&&!THINGS[id].raw&&!lent(id)){
    // a food that ran out makes room, and a new tool may take the place of a food
    const food=j=>!!slots[j]&&!!THINGS[slots[j]].food,all=slots.map((_,j)=>j);
    let i=slots.indexOf(null);
    if(i<0)i=all.find(j=>food(j)&&!count(slots[j]))??(THINGS[id].food?-1:all.filter(food).pop()??-1);
    // a food waits for a place, a tool is only offered once
    if(i>=0||!THINGS[id].food)known.add(id);
    if(i>=0&&at(id)<0){
      if(slots[i])known.delete(slots[i]);
      slots[i]=id
    }
    if(id=='scoot'&&TOOLBAR.held=='multi')TOOLBAR.use('scoot') // new, or from a save where it was always out
  }
}
function put(id,i){
  if(!THINGS[id])return;
  const from=at(id);
  if(from>=0)slots[from]=slots[i];
  slots[i]=id;
  SOUND.pick();
  pick=null;
  changed()
}
function off(id){
  const i=at(id);
  if(i<0)return;
  slots[i]=null;
  pick=null;
  changed()
}
function changed(){
  draw();
  save()
}
const count=id=>THINGS[id].n1?THINGS[id].n1():null;
const picOf=id=>{const p=THINGS[id].pic;return thumb[p]||(thumb[p]=partThumb(p))};

/* ---- the window ---- */
const css=document.createElement('style');
css.textContent=`#inv{position:fixed;inset:0;z-index:7;display:grid;place-items:center;grid-template-rows:100%;padding:12px;background:#03202cb8}
#inv>div{width:min(860px,100%);max-height:100%;display:flex;flex-direction:column}
#inv h3:first-child{margin-top:0}
.cells{display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:8px}
.cell{position:relative;min-height:96px;padding:4px 4px 7px;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;font-size:14px;line-height:1.15;text-align:center;overflow:hidden}
.cell img{width:72px;height:54px;transform:scale(1.3);object-fit:contain;margin:auto 0;pointer-events:none}.cell img.mid{transform:scale(1.8)}.cell img.big{transform:scale(2.1)}.cell span{z-index:1}
.cell svg{width:42px;height:42px;margin:auto 0;fill:none;stroke:#7cc6ff;stroke-width:3;stroke-linecap:round;stroke-linejoin:round}
.cell em{position:absolute;right:6px;top:5px;font-style:normal;font-weight:700;font-size:14px;z-index:1}.cell.out img{opacity:.4}
#inv .cell.worn{background:var(--well);box-shadow:inset 0 1px 3px #000a}#inv .cell.worn:hover{box-shadow:inset 0 0 0 1.5px #5ff0dc80}
#invQ{display:grid;grid-template-columns:repeat(8,1fr);gap:6px;padding:10px 14px 12px;border-top:2px solid #031a23;background:#031a2380}
#inv #invQ button{min-height:72px;padding:4px 2px 5px;font-size:12px}#inv #invQ button.free{background:var(--well);box-shadow:inset 0 1px 4px #000c,0 1px #ffffff1c}
#inv #invQ button.free:hover,#inv #invQ button.over{box-shadow:inset 0 0 0 2px var(--lit)}#invQ .cell img{width:56px;height:42px;transform:scale(1.15)}#invQ .cell img.mid{transform:scale(1.5)}#invQ .cell img.big{transform:translateX(3px) scale(1.7)}
#invQ kbd{position:absolute;left:6px;top:5px;min-width:20px;padding:3px 0;z-index:1}
/* the backpack: how many slots it has, and which are free */
#inv .pack{grid-template-columns:repeat(4,1fr)}#inv .cell.free{background:var(--well);box-shadow:inset 0 1px 4px #000c,0 1px #ffffff1c;border-radius:12px}
#invB{display:flex;align-items:center;gap:10px}#invB small{font-size:15px;font-weight:600;color:var(--soft)}#invB small.full{color:var(--coral)}#invH{margin-left:auto;display:flex;flex-wrap:wrap;justify-content:flex-end;gap:6px}#inv #invH button{min-height:32px;padding:2px 14px;font-size:14px}
#invK{display:flex;align-items:center;justify-content:space-between}#inv #invK button{min-height:32px;padding:2px 14px;font-size:14px}
#invN{display:flex;gap:6px;margin:0 auto 0 18px}#invN button{min-height:38px;padding:0 15px;font-size:15px}#inv .body.wide{display:block;min-height:min(420px,60vh)}#invL[hidden],#invQ[hidden]{display:none!important}
#invL{padding:9px 16px 0;font-size:14px;line-height:1.2;color:var(--soft);background:#031a2380;border-top:2px solid #031a23}#inv #invQ{border-top:0;padding-top:7px}
/* what the picked thing is: a card on the right, or under the things on a phone */
#inv .body{display:grid;grid-template-columns:minmax(0,1fr) 230px;gap:0 18px;align-content:start}#inv .body>*{grid-column:1}
#invT{grid-column:2!important;grid-row:1/9;align-self:start;position:sticky;top:0;min-height:250px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:16px;border-radius:14px;font-size:15px;line-height:1.4;text-align:center;color:var(--soft);background:radial-gradient(70% 45% at 50% 28%,#59c8cf40,#59c8cf00),var(--well);box-shadow:inset 0 0 0 1px #8ff5e424}
#invT img{width:170px;height:110px;object-fit:contain;filter:drop-shadow(0 6px 6px #00131b80)}#invT .art{display:grid;place-items:center;height:110px}#invT .art img{transform:scale(1.5)}#invT .art svg{width:80px;height:84px;fill:none;stroke:#7cc6ff;stroke-width:3;stroke-linecap:round;stroke-linejoin:round}#invT p{margin:0}#invT b{display:block;margin-bottom:5px;font-size:20px;line-height:1.15;color:var(--ink)}#invT button{padding:0 14px;width:100%}
#invR{display:grid;grid-template-columns:repeat(auto-fill,minmax(112px,1fr));gap:7px}#invR span{display:grid;grid-template-columns:auto 1fr;align-items:center;gap:0 10px;padding:7px 11px;border-radius:10px;background:var(--well)}#invR i{grid-row:1/3;width:17px;height:17px;clip-path:polygon(50% 0,100% 30%,86% 100%,14% 100%,0 30%);box-shadow:inset 6px 6px 0 -1px #ffffff59,inset -4px -5px 0 -1px #00131b59}#invR b{font-size:18px;line-height:1.1;font-variant-numeric:tabular-nums}#invR small{font-size:13px;color:var(--soft)}
@media(max-width:560px){#inv .plate{flex-wrap:wrap}#invN{order:3;width:100%;margin:0}#invN button{flex:1}#inv{padding:6px}.cells{grid-template-columns:repeat(3,1fr)}#inv .pack .cell{min-height:84px;font-size:13px}#inv .pack .cell img{width:60px;height:44px}#invQ{grid-template-columns:repeat(4,1fr);padding:8px 10px}#invT .art{height:56px}#invT .art svg{width:46px;height:50px}#inv #invQ button{min-height:58px}#invQ kbd{display:none}#inv .body{display:block}#invT{position:static;min-height:0;margin-top:10px;flex-direction:row;flex-wrap:wrap;text-align:left;padding:10px 12px;gap:10px}#invT img{width:72px;height:50px}#invT p{flex:1 1 170px}#invT b{font-size:17px;margin:0}}
@media(max-height:480px){.cell{min-height:70px}.cell img{height:36px}#inv #invQ button{min-height:46px}#invQ span{display:none}#invQ img{height:32px}}`;
document.head.append(css);
const mk=(t,c,...x)=>{const e=document.createElement(t);if(c)e.className=c;e.append(...x);return e};
const win=mk('div'),box=mk('div','metal'),body=mk('div','body'),row=mk('div'),shut=mk('button','x','Close');
win.id='inv';
win.hidden=true;
win.setAttribute('role','dialog');
win.setAttribute('aria-label','Inventory');
row.id='invQ';
shut.onclick=()=>toggle(false);
const label=mk('div','','Quick slots along the bottom of your screen');
label.id='invL';
// two pages: what you have, and the markers on your screen (js/game/pins.js)
let page='have';
const tabs=mk('nav'),PAGES=[['have','What you have'],['pins','Markers']];
tabs.id='invN';
box.append(mk('div','plate',mk('h2','','Inventory'),tabs,shut),body,label,row);
win.append(box);
document.body.append(win);
win.addEventListener('pointerdown',e=>{if(e.target==win)toggle(false)});

const btn=mk('button','ico');
btn.id='bInv';
btn.setAttribute('aria-label','Open your inventory');
btn.innerHTML='<svg viewBox="0 0 24 24"><path d="M6 20.500V10a6 6 0 0 1 12 0v10.500zM9.500 4.500V3h5v1.500M9 20.500V15h6v5.500M9.500 10h5"/></svg>';
btn.onclick=()=>{toggle();btn.blur()};
$('side').append(btn);

function face(id,b){
  const p=new Image,n=count(id);
  p.src=picOf(id);
  p.alt='';
  p.className=THINGS[id].tool||id=='camp'?'big':THINGS[id].food?'mid':'';
  b.append(p,mk('span','',THINGS[id].n));
  if(n!=null)b.append(mk('em','',n));
  b.classList.toggle('out',n===0);
  b.classList.toggle('on',pick==id);
  b.setAttribute('aria-pressed',pick==id);
  b.draggable=true;
  b.ondragstart=e=>e.dataTransfer.setData('text/plain',id);
  return b
}
let spot=null; // the place on your body you picked (js/game/wear.js)
let look=null; // a piece of gear or a keepsake you tapped, to read about
const choose=id=>{pick=pick==id?null:id;look=spot=null;draw()};
const show=(n,txt,src)=>{pick=spot=null;look=look&&look.n==n?null:{n,txt,src};draw()};
// Shift and a click eats or drinks one (Tyler, Dec 29 2026: no key of its own for that any more)
const press=(id,e)=>e.shiftKey&&THINGS[id].use?(THINGS[id].use(),draw()):choose(id);
function draw(){
  if(win.hidden)return;
  sync();
  tabs.replaceChildren(...PAGES.map(([k,n])=>{
    const b=mk('button',page==k?'on':'',n);
    b.setAttribute('aria-pressed',page==k);
    b.onclick=()=>{page=k;pick=look=spot=null;body.scrollTop=0;draw()};
    return b
  }));
  label.hidden=row.hidden=page=='pins';
  body.classList.toggle('wide',page=='pins');
  if(page=='pins'){
    const y=body.scrollTop;
    body.replaceChildren(PINS.page(draw));
    body.scrollTop=y;
    return
  }
  // what takes no place in the backpack still has to be easy to put in a slot
  const P=packed(),hand=mk('span');
  hand.id='invH';
  for(const id of['none','seeds']){
    if(!THINGS[id].have())continue;
    const b=mk('button',pick==id?'on':'',THINGS[id].n);
    b.onclick=()=>choose(id);
    b.draggable=true;
    b.ondragstart=e=>e.dataTransfer.setData('text/plain',id);
    hand.append(b)
  }
  const top=mk('h3','','Backpack ',mk('small',P.length<N?'':'full',P.length<N?`${P.length} of ${N} slots`:`${N} of ${N} slots, full`),hand);
  top.id='invB';
  const L=[top],C=mk('div','cells pack');
  for(const id of P){
    const b=face(id,mk('button','cell'));
    b.onclick=e=>press(id,e);
    C.append(b)
  }
  for(let i=P.length;i<N;i++)C.append(mk('div','cell free'));
  L.push(C);
  // what the picked thing is, and what to do with it
  const t=mk('div'),q=THINGS[pick];
  t.id='invT';
  if(q){
    const i=new Image;
    i.src=picOf(pick);
    i.alt='';
    t.append(i,mk('p','',mk('b','',q.n),`${q.txt} ${coarse?'Tap':'Click'} a quick slot below to put it there.`));
    if(q.use&&!q.raw){
      const b=mk('button','go',q.do||(pick=='bottle'?'Drink':'Eat')),id=pick;
      b.disabled=count(id)===0;
      b.onclick=()=>{q.use();draw()};
      t.append(b);
      if(!coarse&&id!='camp')t.append(mk('p','',`Or Shift + click ${pick=='bottle'?'the bottle':'it'}.`))
    }
    if(at(pick)>=0){const b=mk('button','','Take off the bar'),id=pick;b.onclick=()=>off(id);t.append(b)}
  }else if(spot){
    const a=WEAR.about(spot);
    if(a.pic||a.icon)t.append(mk('div','art',WEAR.picture(a)));
    t.append(mk('p','',mk('b','',a.n),a.txt+(a.worn===false?' You took it off, so it does nothing now.':'')));
    if(a.worn!==undefined){
      const b=mk('button','',a.worn?'Take it off':'Put it on'),k=spot;
      b.onclick=()=>{WEAR.turn(k);draw()};
      t.append(b)
    }
  }else if(look){
    const i=new Image;
    i.src=look.src||'';
    i.alt='';
    i.hidden=!look.src;
    t.append(i,mk('p','',mk('b','',look.n),look.txt))
  }else t.append(mk('p','',mk('b','','What you carry'),coarse?'Tap something, then tap a quick slot below.':'Click something, then a quick slot below. You can also drag it, or press 1 to 8.'));
  L.push(t);
  const R=mk('div');
  R.id='invR';
  for(const[n,v,c]of[...RK.map(k=>[RN[k],G.dev?'∞':G.res[k],RCOL[k]]),...HAUL.row(),...GEAR.row(),['Food',base.food,'#8fd14f']]){
    const i=mk('i');
    i.style.background=c;
    R.append(mk('span','',i,mk('b','',v),mk('small','',n)))
  }
  L.push(mk('h3','','In your stores, for building and making things'),R);
  // what you wear. Only the scooter has no place on you: it is a tool
  L.splice(2,0,mk('h3','','What you wear'),WEAR.section(spot,k=>{pick=look=null;spot=spot==k?null:k;draw()}));
  const K=LOOT.kept();
  if(K.length){
    const W=mk('div','cells');
    for(const k of K){
      const e=mk('button','cell worn'),p=new Image;
      p.src=k.pic;
      p.alt='';
      e.append(p,mk('span','',k.name));
      e.onclick=()=>show(k.name,k.txt,k.pic);
      W.append(e)
    }
    const all=mk('button','','See the collection'),h=mk('h3','',`Keepsakes, ${K.length} of ${LOOT.keeps().length} `,all);
    h.id='invK';
    all.onclick=()=>KEEPSAKES.open();
    L.push(h,W)
  }
  const y=body.scrollTop;
  body.replaceChildren(...L);
  body.scrollTop=y;
  row.replaceChildren(...slots.map((id,i)=>{
    const b=mk('button','cell'+(id?'':' free'),mk('kbd','',i+1));
    if(id)face(id,b);
    b.setAttribute('aria-label',`Slot ${i+1}: ${id?THINGS[id].n:'empty'}`);
    b.onclick=e=>pick&&pick!=id&&!e.shiftKey?put(pick,i):id&&press(id,e);
    b.ondragover=e=>{e.preventDefault();b.classList.add('over')};
    b.ondragleave=()=>b.classList.remove('over');
    b.ondrop=e=>{e.preventDefault();put(e.dataTransfer.getData('text/plain'),i)};
    return b
  }))
}
// quietly: pausing closes it without taking the mouse back
function toggle(v=win.hidden,quietly){
  if(v==!win.hidden)return;
  if(v&&(!G.story||menuUp||ride))return;
  if(v){
    if(WILDS.open)WILDS.toggle(false);
    LOOT.toggle(false);
    if(CREW.open)CREW.toggle(false);
    if(bp||hold)cancel();
    if(D.menu)TOOLBAR.list(false);
    unlock();
    keysOff()
  }
  pick=look=spot=null;
  page='have';
  win.hidden=!v;
  draw();
  if(!v&&!quietly&&!menuUp&&$('menu').hidden&&lastPtr=='mouse')lock()
}
addEventListener('keydown',e=>{
  if(e.repeat||menuUp||!$('menu').hidden||/INPUT|TEXTAREA/.test(e.target.tagName))return;
  if(e.code=='KeyI')return toggle();
  if(win.hidden)return;
  const n=/^Digit([1-8])$/.exec(e.code);
  if(e.code=='Escape'||n)e.stopImmediatePropagation();
  if(e.code=='Escape')toggle(false);
  if(n&&pick)put(pick,n[1]-1)
},true);
// every frame: redraw only when a number changed
function step(){
  btn.hidden=!G.story;
  if(!G.story)return;
  sync();
  if(win.hidden)return;
  const k=owned().map(id=>id+(count(id)??'')).join()+RK.map(q=>G.res[q]).join()+HAUL.row().join()+GEAR.row().join()+base.food+G.dev+
    [...GEAR.worn(),...LOOT.gear()].length;
  if(k!=last){last=k;draw()}
}
return{THINGS,N,used,room,step,toggle,put,off,at,count,picOf,reset,dump,get slots(){return slots},get open(){return !win.hidden}}
})();
