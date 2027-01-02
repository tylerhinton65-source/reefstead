/* ---------- The inventory: what you carry, what you wear, and the 8 quick slots along the bottom of the screen ----------
   Survival only. I opens it, or the backpack button. It fills the screen over a blurred picture of the sea, under the top bar.
   Tyler, Dec 30 2026: "slots for stuff and slots for your diver", like Subnautica's. Of two drawings Tyler picked both: at sea the backpack and
   the big glowing diver, at a base a smaller diver, the backpack and the stores of the base side by side.
   - A click does what the thing is for (`acts`): eat it, hold it, put it on, or at a base move one across. Shift and a click eats.
     Point at something to read about it. On a phone a tap shows the same words with a button for each.
   - Drag a thing to a quick slot, to the other side (all of it), or press 1 to 8 while you point at it.
   The backpack has SLOTS places, MORE with a satchel on your hip. Every kind of thing takes one, however many there are of it, and so does
   gear you took off. Empty hands take none. Tools and water always fit: when they need a slot, the food you have least of goes to
   the base (`fit`). Food that finds no slot goes there too (food.js). Building materials are only ever in the stores.
   To add something: a line in THINGS. `have` says if the player owns it, `n1` how many are left (leave it out for tools),
   `tool` is what TOOLBAR.pick() takes, and anything else needs `use`. New things find an empty quick slot by themselves, once.
   How it looks: css/inventory.css. The other pages: BASES.page, PINS.page, and three windows of their own that lie under the same row of tabs:
   your people (crew.js), the map (chart.js) and the journal (loot.js). Tyler, Jan 2 2027: "maybe all of that should be part of our inventory menu?"
   INV.host(k) is what such a window calls when it opens, INV.left(k) when it closes.
   Saved as `inv`; older saves start with the multitool, the builder and whatever they had made. */
const INV=(()=>{
const Q=8,SLOTS=15,MORE=5; // quick slots, places in the backpack, and what a satchel adds
const satchel=()=>LOOT.made.has('satchel')&&!WEAR.off('satchel');
const size=()=>SLOTS+(satchel()?MORE:0);
const THINGS={
  multi:{n:'Multitool',s:'Tool',pic:'multi',tool:'multi',have:()=>true,get txt(){const a=WEAR.about('tool');return'Cuts iron, sand and copper loose.'+(a.n=='Multitool'?'':` On it: ${a.n}.`)}},
  build:{n:'Builder',s:'Build',pic:'builder',tool:'build',have:()=>GEAR.has('builder'),txt:'Opens the build menu. B does the same.'},
  scoot:{n:RIDE,s:'Scooter',pic:'scooter',tool:'scoot',have:()=>hasScooter(),get txt(){
    return'Pulls you along, quicker than swimming. '+(GEAR.S.made.has('drill')?'It gathers ore with the mining head on its nose. ':'')+'Press its slot again to put it away.'
  }},
  // never on the quick bar (Tyler, Dec 30 2026)
  camp:{n:'Inflatable camp',s:'Camp',pic:'gcamp',do:'Set it up',have:()=>CAMP.carried(),use:()=>CAMP.use(),txt:'A tent, a heater and a bed for nights far from home. Use it from its slot, near a flat bit of sea floor.'},
  none:{n:'Empty hands',free:1,s:'Hands',pic:'hand',tool:'none',have:()=>true,txt:'Puts your tools away. Press its slot again for the multitool.'},
  bottle:{n:'Water',food:1,pic:'f_bottle',have:()=>FOOD.had,n1:()=>FOOD.count('bottle'),use:()=>FOOD.use('bottle'),get txt(){return'One bottle is a good drink. Fill them at '+(!G.craft?'a water filter.':FOOD.bottles()?'your sink.':'your sink, once you have a canteen.')}},
  pony:{n:'Pony tank',s:'Spare air',pic:'gpony',do:'Breathe from it',have:()=>PONY.on(),n1:()=>PONY.n,use:()=>PONY.use(),
    get txt(){return`${PONY.TUNE.air} more seconds of air each. If you forget, it steps in by itself. Fills up where your own tank does, at home.`}},
  bandage:{n:'First aid kit',s:'Aid kit',food:1,pic:'bandage',do:'Use it',have:()=>WARM.on&&WARM.S.aid>0,n1:()=>WARM.S.aid,use:()=>WARM.bandage(),txt:'Bandages, salve and a foil blanket. Half a health bar, anywhere.'}
};
for(const k of FOOD.IDS)THINGS[k]={
  n:FOODKIT.KINDS[k].n,s:{tomato:'Tomato',orange:'Orange'}[k],food:1,raw:FOOD.RULES[k].raw,pic:'f_'+k,have:()=>FOOD.count(k)>0,n1:()=>FOOD.count(k),use:()=>FOOD.use(k),get txt(){return FOOD.RULES[k].txt}
};
let slots=[],known=new Set;
let pick=null; // what you tapped, on a phone
// dev mode lends tools you have not made yet. The builder works, but goes on the bar only once you own it (Tyler, Dec 28 2026).
// The scooter always goes on the bar in dev mode (Tyler, Dec 31 2026), but not straight into your hands
const lent=id=>id=='build'&&G.dev&&!!G.fh&&!GEAR.S.made.has('builder');
const loan=id=>id=='scoot'&&G.dev&&!LOOT.made.has('scooter');
const at=id=>slots.indexOf(id);
const owned=()=>Object.keys(THINGS).filter(id=>THINGS[id].have());
const packed=()=>owned().filter(id=>!THINGS[id].free);
const used=()=>packed().length+WEAR.loose().length,room=()=>size()-used();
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
  slots=Array.from({length:Q},(_,i)=>THINGS[q[i]]&&q.indexOf(q[i])==i?q[i]:null);
  known=new Set(d&&d.k?now(d.k).filter(Boolean):['none','multi','build']);
  // a new game makes its builder first (gear.js)
  if(!THINGS.build.have()||lent('build')){
    known.delete('build');
    slots=slots.map(id=>id=='build'?null:id)
  }
  // taken off the bar, or never found a place there: dev mode offers it again
  if(G.dev&&at('scoot')<0)known.delete('scoot');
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
    // a food waits for a place, and so does a lent scooter; any other tool is only offered once
    if(i>=0||!THINGS[id].food&&!loan(id))known.add(id);
    if(i>=0&&at(id)<0){
      if(slots[i])known.delete(slots[i]);
      slots[i]=id
    }
    if(id=='scoot'&&TOOLBAR.held=='multi'&&!(loan(id)&&G.fh))TOOLBAR.use('scoot') // new, or from a save where it was always out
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
const mk=(t,c,...x)=>{const e=document.createElement(t);if(c)e.className=c;e.append(...x);return e};
const win=mk('div'),head=mk('div'),tabs=mk('nav'),body=mk('div'),row=mk('div'),tip=mk('div'),shut=mk('button','x','Close');
win.id='inv';
head.id='invHead';
tabs.id='invN';
body.id='invBody';
row.id='invQ';
tip.id='invT';
win.hidden=tip.hidden=true;
win.setAttribute('role','dialog');
win.setAttribute('aria-label','Inventory');
shut.onclick=()=>toggle(false);
head.append(mk('h2','','Inventory'),tabs,shut);
win.append(head,body,row,tip);
document.body.append(win);
let page='have';
const PAGES=[['have','Backpack'],['crew','People','T'],['map','Map','M'],['log','Journal','J'],['bases','Bases'],['pins','Markers']];
const GUESTROOM={
  crew:{open:()=>CREW.open,set:v=>CREW.toggle(v),news:()=>GUESTS.ask.length>0},
  map:{open:()=>WILDS.open,set:v=>WILDS.toggle(v)},
  log:{open:()=>!$('jr').hidden,set:v=>LOOT.toggle(v),news:()=>$('bLog').classList.contains('new')}
};
let moving=false; // one window makes room for another
function others(but){
  moving=true;
  for(const k in GUESTROOM)if(k!=but&&GUESTROOM[k].open())GUESTROOM[k].set(false);
  moving=false
}
function turn(k){
  if(k==page)return;
  pick=over=null;
  if(GUESTROOM[k])return GUESTROOM[k].set(true);
  page=k;
  others();
  draw()
}
function host(k){
  if(!G.story||menuUp||ride){toggle(false,true);return}
  page=k;
  others(k);
  if(win.hidden)show();
  draw()
}
// closed by its own key: the whole inventory closes with it
function left(k){
  if(!moving&&!win.hidden&&page==k)toggle(false)
}

const btn=mk('button','ico');
btn.id='bInv';
btn.setAttribute('aria-label','Open your inventory');
btn.innerHTML='<svg viewBox="0 0 24 24"><path d="M6 20.500V10a6 6 0 0 1 12 0v10.500zM9.500 4.500V3h5v1.500M9 20.500V15h6v5.500M9.500 10h5"/></svg>';
btn.onclick=()=>{toggle();btn.blur()};
$('side').append(btn);

/* a picture cut down to the thing in it, so that everything fills its slot. Worked out once for each */
const cut={};
function image(src){
  const i=new Image;
  i.alt='';
  i.draggable=false;
  if(cut[src])i.src=cut[src];
  else if(src){
    const a=new Image;
    a.onload=()=>{
      const c=document.createElement('canvas'),x=c.getContext('2d',{willReadFrequently:true}),w=c.width=a.width,h=c.height=a.height;
      x.drawImage(a,0,0);
      const d=x.getImageData(0,0,w,h).data;
      let l=w,r=0,t=h,b=0;
      for(let y=0;y<h;y++)for(let q=0;q<w;q++)if(d[(y*w+q)*4+3]>40){l=Math.min(l,q);r=Math.max(r,q);t=Math.min(t,y);b=Math.max(b,y)}
      if(r>l&&b>t){
        const s=Math.max(r-l,b-t)+6;
        c.width=c.height=s;
        x.drawImage(a,(s-r-l)/2,(s-b-t)/2);
        cut[src]=c.toDataURL()
      }else cut[src]=src;
      i.src=cut[src]
    };
    a.src=src
  }
  return i
}

/* ---- where you are: the base whose stores stand open, or null out at sea ---- */
function where(){
  if(VISIT.on)return'The Lost and Found';
  if(D.in)return SHIP.b?'Your boat':'Your pod';
  const h=POWER.at();
  return h&&h.rooms?h.name||'Outpost':null
}

/* ---- one slot. o: {k what it is, for the tip; id the thing it can put in a quick slot; pic, icon or gem; n how many; name; txt;
   acts: [[key word, what it does, f]], the first is a click and the second Shift and a click; all: what dragging it across does} ---- */
let over=null,drag=null,last='';
const cells=new Map;
function cell(o,c=''){
  const b=mk('button','cell'+(c?' '+c:''));
  if(o.pic)b.append(image(o.pic));
  else if(o.icon)b.insertAdjacentHTML('beforeend',`<svg viewBox="0 0 64 68"><path d="${o.icon}"/></svg>`);
  else if(o.gem){
    const g=mk('i','gem');
    g.style.background=o.gem;
    b.append(g)
  }
  if(o.n!=null)b.append(mk('em','',o.n));
  b.classList.toggle('out',o.n===0);
  b.classList.toggle('on',pick==o.k);
  b.setAttribute('aria-label',o.name+(o.n==null?'':`, ${o.n}`));
  b.onclick=e=>{
    if(coarse){pick=pick==o.k?null:o.k;return draw()}
    const a=o.acts&&(e.shiftKey&&o.acts[1]||o.acts[0]);
    if(a){a[1]();draw()}
  };
  b.onpointerenter=b.onfocus=()=>{if(!coarse){over=o.k;card()}};
  b.onpointerleave=b.onblur=()=>{if(over==o.k){over=null;card()}};
  if(o.id||o.all||o.gear){
    b.draggable=true;
    b.ondragstart=e=>{
      drag=o;
      over=null;
      card();
      e.dataTransfer.setData('text/plain',o.name);
      win.classList.add('drag')
    };
    b.ondragend=()=>{
      // a thing pulled off the quick slots and let go anywhere else leaves them
      if(drag&&o.from!=null)off(o.id);
      drag=null;
      win.classList.remove('drag')
    }
  }
  cells.set(o.k,[b,o]);
  return b
}
function drop(e,ok,f){
  e.addEventListener('dragover',q=>{if(drag&&ok(drag)){q.preventDefault();e.classList.add('over')}});
  e.addEventListener('dragleave',q=>{if(!e.contains(q.relatedTarget))e.classList.remove('over')});
  e.addEventListener('drop',q=>{
    e.classList.remove('over');
    if(!drag||!ok(drag))return;
    q.preventDefault();
    const o=drag;
    drag=null;
    win.classList.remove('drag');
    f(o);
    draw()
  });
  return e
}
/* what the thing you point at is. On a phone it lies above the quick slots and has the buttons */
function card(){
  const k=coarse?pick:over,q=k!=null&&cells.get(k);
  tip.hidden=!q;
  if(!q)return;
  const[b,o]=q,L=[mk('b','',o.name),mk('p','',o.txt||'')],id=o.id;
  tip.className=coarse?'low':'';
  if(coarse){
    const a=mk('div','acts');
    for(const[w,f]of o.acts||[]){
      const x=mk('button','',w);
      x.onclick=()=>{f();draw()};
      a.append(x)
    }
    if(o.all){
      const x=mk('button','',o.all[0]);
      x.onclick=()=>{o.all[1]();draw()};
      a.append(x)
    }
    if(id&&at(id)>=0){
      const x=mk('button','','Off the quick slots');
      x.onclick=()=>off(id);
      a.append(x)
    }
    if(a.children.length)L.push(a);
    if(id&&at(id)<0)L.push(mk('small','','Tap a quick slot to put it there'))
  }else{
    const A=o.acts||[];
    if(A[0])L.push(mk('small','','Click: '+A[0][0].toLowerCase()));
    if(A[1])L.push(mk('small','','Shift + click: '+A[1][0].toLowerCase()));
    if(o.all)L.push(mk('small','','Drag it across: '+o.all[0].toLowerCase()));
    if(id&&o.from==null)L.push(mk('small','',`Drag, or 1 to ${Q}: quick slot`));
    if(o.from!=null)L.push(mk('small','','Drag it away: empty this slot'))
  }
  tip.replaceChildren(...L);
  if(coarse)return void(tip.style.left=tip.style.top='');
  const r=b.getBoundingClientRect(),w=tip.offsetWidth,h=tip.offsetHeight,
    x=r.right+10+w<innerWidth-8?r.right+10:r.left-w-10,y=clamp(r.top+r.height/2-h/2,8,innerHeight-h-8);
  tip.style.left=Math.max(8,x)+'px';
  tip.style.top=y+'px'
}

/* ---- what is in the slots ---- */
const eats=q=>q.use&&!q.raw;
function thing(id,home,from){
  const q=THINGS[id],food=FOOD.IDS.includes(id),A=[];
  if(home&&food&&from==null&&FOOD.larder())A.push([G.craft?'Put one in the fridge':'Put one in the stores',()=>{if(FOOD.put(id,1)){SOUND.store();stocked()}}]);
  if(eats(q))A.push([q.do||q.word||(id=='bottle'||q.cold||FOOD.RULES[id]&&FOOD.RULES[id].cold?'Drink it':'Eat it'),()=>{q.use();if(q.word)toggle(false)}]);
  if(q.tool)A.push([q.tool=='build'?'Open the build menu':q.tool=='none'?'Put your tools away':'Take it in your hand',()=>{
    toggle(false);
    if(q.tool=='build'||TOOLBAR.held!=q.tool)TOOLBAR.pick(q.tool)
  }]);
  return{k:(from==null?'':'q'+from)+id,id,from,pic:picOf(id),n:count(id),name:q.n,txt:q.txt,acts:A,
    ...(home&&food&&from==null&&FOOD.larder()?{all:['Put them all in',()=>{if(FOOD.put(id)){SOUND.store();stocked()}}]}:{})}
}
const stocked=()=>{resHud();NEEDS.show();save()};
function stored(k){
  const q=THINGS[k],n=FOOD.store[k];
  return{k:'s_'+k,pic:picOf(k),n,name:q.n,txt:q.txt,side:'store',
    acts:[['Take one',()=>{FOOD.takeOut(k,1)?SOUND.pick():got(room()>0?'You carry all you can of this':'Your backpack is full');stocked()}],
      ...(q.raw?[]:[['Eat one',()=>{if(FOOD.count(k)||FOOD.takeOut(k,1,true))FOOD.use(k);stocked()}]])],
    all:['Take all you can carry',()=>{if(FOOD.takeOut(k,FOOD.MAX))SOUND.pick();stocked()}]}
}
// a place on the diver, for WEAR.stage
function gear(q){
  const a=WEAR.about(q.k),full=a.worn||a.worn===undefined&&!!a.pic;
  return drop(cell(full?{k:'g_'+q.k,gear:a.worn&&q.k,pic:a.pic,icon:a.icon,name:a.n,txt:a.txt,acts:a.worn?[['Take it off',()=>WEAR.turn(q.k)]]:[]}:
    {k:'g_'+q.k,name:q.n,txt:a.worn===false?'What you wear here is in your backpack.':a.txt,icon:HINT[q.k]},full?'':'free'),o=>o.wear==q.k,()=>WEAR.turn(q.k))
}
// what belongs in an empty place, faintly
const HINT={head:'M12 24h26l14-8v36l-14-8H12zM20 24v20',face:'M14 22h36v18a10 10 0 0 1-10 10H24a10 10 0 0 1-10-10zM24 36h16M32 50v8',
  back:'M22 20a10 10 0 0 1 20 0v36H22zM28 10V6h8v4M22 30h20',body:'M22 8l10 6 10-6 12 8-6 12-4-3v35H34V40h-4v20H20V25l-4 3-6-12z',
  hip:'M12 28h40v28a6 6 0 0 1-6 6H18a6 6 0 0 1-6-6zM20 28v-8a12 12 0 0 1 24 0v8M12 40h40',wrist:'M18 22h28v24H18zM24 22V8h16v14M24 46v14h16V46M32 28v6l5 3',
  feet:'M10 34c0-14 4-26 10-26s7 12 6 26c-1 14-4 30-9 30S10 48 10 34zM36 34c0-14 4-26 10-26s7 12 6 26c-1 14-4 30-9 30S36 48 36 34z'};
const loose=k=>{const a=WEAR.about(k);return{k:'w_'+k,wear:k,gear:1,pic:a.pic,icon:a.icon,name:a.n,txt:a.txt+' You took it off, so it does nothing now.',acts:[['Put it on',()=>WEAR.turn(k)]]}};

const title=(n,s,...x)=>mk('h3','',n+' ',mk('small','',s),...x);
function pack(home){
  const P=packed(),W=WEAR.loose(),n=P.length+W.length,N=size(),L=mk('div','cells'),H=mk('span','more');
  // what takes no place in the backpack still has to be easy to put in a quick slot
  for(const id of['none']){
    if(!THINGS[id].have()||at(id)>=0)continue;
    const o=thing(id,home);
    H.append(Object.assign(cell(o),{className:'word'+(pick==o.k?' on':''),textContent:THINGS[id].n}))
  }
  if(home&&FOOD.carried()&&FOOD.larder()){
    const b=mk('button','word','Put all food in');
    b.onclick=()=>{
      for(const k of FOOD.IDS)FOOD.put(k);
      SOUND.store();
      stocked();
      draw()
    };
    H.append(b)
  }
  L.append(...P.map(id=>cell(thing(id,home))),...W.map(k=>cell(loose(k),GUIDE.at=='wear'?'want':'')));
  for(let i=n;i<N;i++)L.append(mk('div','cell free'));
  // the places a satchel would add: beside the stores they fill the last row
  if(!satchel()&&home)for(let i=0;i<MORE;i++)L.append(mk('div','cell free locked'));
  const e=mk('section','pack',title('Backpack',`${n} of ${N}${n<N?'':', full'}`,H),L);
  if(!satchel()&&!home){
    const K=mk('div','cells lock');
    for(let i=0;i<MORE;i++)K.append(mk('div','cell free locked'));
    e.append(mk('p','lockT',`${MORE} more with a satchel`),K)
  }
  const C=CARRY.held();
  if(C)e.append(mk('p','hold',`In your hands: ${C} of ${CARRY.HAND} pieces to take home`));
  // away from a base there is no box of stores beside it, so what you own is one slim line
  const M=home?[]:BASES.stores().filter(q=>q.v);
  if(M.length){
    const S=mk('p','supplies');
    S.id='invR';
    for(const q of M){
      const g=mk('i');
      g.style.background=q.c;
      S.append(mk('span','',g,mk('b','',q.v),q.n))
    }
    e.append(S)
  }
  return drop(e,o=>o.side=='store'||!!o.gear&&!o.wear,o=>o.side=='store'?o.all[1]():WEAR.turn(o.gear))
}
function stores(home){
  const L=mk('div','cells'),F=FOOD.IDS.filter(k=>FOOD.store[k]),M=BASES.stores();
  for(const q of M)L.append(cell({k:'m_'+q.k,gem:q.c,n:q.v,name:q.n,txt:'For building and making things. It is used from here by itself.'+(G.dev?'':q.full?` It is full: your stores hold ${STORES.cap()} of each. A warehouse makes room for more.`:` There is room for ${STORES.cap()} of each.`)}));
  // all kinds of seeds are one thing here: a click shows them (planter.js)
  const see=()=>{toggle(false);setTimeout(()=>PLANTER.open(null))};
  if(SEEDS.on)L.append(cell({k:'m_seeds',pic:thumb.pouch||(thumb.pouch=partThumb('pouch')),n:SEEDS.total(),name:'Seeds',acts:[['See your seeds',see]],
    txt:'Your plots use them from here by themselves, and your people plant them too.'}));
  L.append(...F.map(k=>cell(stored(k))));
  for(let i=M.length+SEEDS.on+F.length;i<20;i++)L.append(mk('div','cell free'));
  return drop(mk('section','store',title(home,'stores'),L),o=>o.all&&!o.side,o=>o.all[1]())
}
const small=matchMedia('(max-width:760px),(max-height:480px)');
let bodyKey='';
function draw(){
  if(win.hidden)return;
  sync();
  cells.clear();
  tabs.replaceChildren(...PAGES.filter(([k])=>k!='crew'||CREW.any()).map(([k,n,key])=>{
    const b=mk('button',page==k?'on':'',n);
    if(key&&!coarse)b.append(mk('kbd','',key));
    if(page!=k&&GUESTROOM[k]?.news?.())b.classList.add('news');
    b.setAttribute('aria-pressed',page==k);
    b.onclick=()=>turn(k);
    return b
  }));
  const home=page=='have'&&where(),y=body.scrollTop,key=page+!!home;
  row.hidden=page!='have';
  body.className=page=='have'?home?'home':'sea':'list';
  if(page=='have'){
    const me=mk('section','you',WEAR.stage(home||small.matches?'b':'a',gear));
    if(home)me.prepend(title('You',''));
    body.replaceChildren(...(home?[me,pack(home),mk('div','ways'),stores(home)]:[pack(null),me]))
  }else if(GUESTROOM[page])body.replaceChildren();
  else body.replaceChildren(page=='bases'?BASES.page(draw):PINS.page(draw));
  body.scrollTop=key==bodyKey?y:0;
  bodyKey=key;
  row.replaceChildren(...slots.map((id,i)=>{
    const b=id?cell(thing(id,home,i)):mk('button','cell free'),was=b.onclick;
    b.append(mk('kbd','',i+1));
    b.setAttribute('aria-label',`Slot ${i+1}: ${id?THINGS[id].n:'empty'}`);
    b.onclick=e=>{
      const o=coarse&&pick!=null&&cells.get(pick);
      if(o&&o[1].id&&o[1].id!=id)put(o[1].id,i);
      else if(was)was(e)
    };
    return drop(b,o=>!!o.id,o=>put(o.id,i))
  }));
  card()
}
function show(){
  if(bp||hold)cancel();
  if(D.menu)TOOLBAR.list(false);
  unlock();
  keysOff();
  pick=over=drag=null;
  win.hidden=false;
  document.body.classList.add('packing');
  quiet()
}
// quietly: pausing closes it without taking the mouse back. `on`: which page
function toggle(v=win.hidden,quietly,on='have'){
  if(v==!win.hidden){
    if(v)turn(on);
    return
  }
  if(v&&(!G.story||menuUp||ride))return;
  if(v&&GUESTROOM[on])return GUESTROOM[on].set(true);
  page=on;
  others();
  if(v)show();
  else{
    win.hidden=true;
    pick=over=drag=null;
    document.body.classList.remove('packing');
    quiet()
  }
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
  const o=n&&cells.get(over??pick);
  if(o&&o[1].id)put(o[1].id,n[1]-1)
},true);
addEventListener('resize',()=>draw());
// every frame: redraw only when a number changed, and never while you drag something
function step(){
  btn.hidden=!G.story;
  if(!G.story)return;
  sync();
  if(win.hidden||drag)return;
  const k=owned().map(id=>id+(count(id)??'')).join()+BASES.stores().map(q=>q.v).join()+base.food+'s'+SEEDS.total()+G.dev+where()+CARRY.held()+
    [...GEAR.worn(),...LOOT.gear()].length+(page=='bases'?Math.floor(performance.now()/2000):'')+CREW.any()+GUESTS.ask.length+$('bLog').className;
  if(k!=last){last=k;draw()}
}
return{THINGS,Q,used,room,step,toggle,host,left,get page(){return page},put,off,at,count,picOf,reset,dump,get N(){return size()},get slots(){return slots},get open(){return !win.hidden}}
})();
