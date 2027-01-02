/* ---------- Gear, the workshop, and when the colony may start ----------
   The first hour is about you: gather, make gear, build a small base, explore. People, mines and warehouses come after your first
   big landmark (Tyler, Dec 27 2026: "once we get back from a landmark we say ok lets have some people help with this").
   LIST is everything the workshop makes. The workbench on the boat (or in the pod) opens it, and so does one in your base (js/workbench.js). To change what something costs or does, change it there.
     cost: iron, sand, copper. kelp: lengths of kelp, picked by hand. fx: what it does, the same words as in js/loot.js, and `air` adds up.
     up: the blueprint (js/loot.js) that is the better version of it.
   The designs you find in pieces (js/loot.js), the scooter among them, are made in the same window (`designs`).
   GEAR.waits(id) says why the workshop won't make something yet.
   `fh` in the save says which kind of game it is. 1: a new game before its first landmark. 2: the colony is open. Without it, an older game:
   it keeps its bigger first tank and its builder, and everything is open.
   GEAR.has(id)   made it. GEAR.open: people, mines and warehouses are allowed. GEAR.no(id): why a piece is still locked (TECH.no asks this first).
   `craft` on a piece in ITEMS or a line in LIST: 1 only in games with the new survival rules (warm.js), 0 only in the others. */
const GEAR=(()=>{
const START=90;                                   // seconds of air in the first tank of a new game
/* What a new game can build before that trip. Everything else in the build list waits, so people focus on the basics (Tyler, Dec 27 2026:
   "heavily restrict furniture and stuff out of the gate"). After it, only what js/game/tech.js locks is still locked. */
const BASICS=new Set(('multi domeS domeM domeC domeL roomS roomM roomL found hall turn ramp hatch bulkhead stairs ladder pano win solid '+
  'turbine solar battery pylon oxygen filter tidefilter heater aid domeF farmdome fishfarm trap plotq plotsq bedgrow potgrow ftree seaplot ksink cksink twin bunk bunks locker table workbench kitchen foodbox kfrid ckfrid fountain1 canteen canteenR canteenC lampf').split(' '));
const PEOPLE1=['pad','mine','depotS','depot'];    // these get a reason of their own
const KELP={each:2,back:240,reach:4};     // lengths from one plant (your stores say how many fit, stores.js), seconds before it can be picked again
const DARK='#26343a',STEEL='#aebbc0',PALE='#e9efe9',TEAL='#2f9fb0',CORAL='#ff7a4d';
const LIST=[
  {id:'builder',n:'Builder',cost:[4,2,3],pic:'builder',txt:'Makes rooms, power and everything else your base needs.'},
  {id:'fins',n:'Swim fins',cost:[2,3,0],kelp:4,pic:'gfins',up:'fins',txt:'You swim a little faster, all the time.',fx:{swim:1.12}},
  {id:'tank',craft:0,n:'Bigger tank',cost:[8,0,4],pic:'gtank',up:'tank',txt:'A whole minute more air on every dive.',fx:{air:60}},
  {id:'light',n:'Flashlight',cost:[2,3,4],pic:'glight',up:'lamp',txt:'Comes on by itself at night and in deep water. L turns it off and on.'},
  {id:'reb',craft:0,n:'Rebreather',cost:[6,4,8],kelp:4,pic:'greb',up:'reb',txt:'Your air lasts a fifth longer.',fx:{use:1/1.2}},
  // warm: how cold the water may be before you lose warmth (js/game/warm.js)
  {id:'suit1',n:'Wetsuit',craft:1,cost:[2,3,2],kelp:8,pic:'gsuit1',warm:1,txt:'Keeps you warm in cool water, like the tall kelp and the wreck in the blue. It helps in the evening near home, but not all night. Good down to 67°F.'},
  {id:'suit2',n:'Thick wetsuit',craft:1,cost:[8,20,10],kelp:12,pic:'gsuit2',warm:2,txt:'Quilted, with a hood. For the deepest and coldest places, and for swimming at night. Good down to 58°F.'},
  // without it the Commuter only pulls you along (Tyler, Jan 2 2027: an upgrade after the carrier)
  {id:'drill',n:'Mining head for the Commuter',cost:[12,6,10],pic:'gdrill',txt:'Your multitool clicks onto the nose of the Commuter, so you can gather while it pulls you along.'},
  // spare air (js/game/pony.js)
  {id:'pony',n:'Pony tank',craft:1,cost:[5,0,4],pic:'gpony',txt:'A small spare tank for your back: 90 more seconds of air when you need them. It fills up again at home.'},
  {id:'pony2',n:'Second pony tank',craft:1,cost:[9,0,8],pic:'gpony',txt:'Another 90 seconds, for long days in big wrecks.'},
  {id:'camp',n:'Inflatable camp',craft:1,cost:[8,6,4],kelp:8,pic:'gcamp',txt:'A little life raft with a tent on it. Take it on long trips: air, warmth and a bed.'}
];
const S={made:new Set,kelp:0};
// `craft` in LIST: 1 only with the new survival rules (warm.js), 0 only without them
const fits=q=>q.craft==null||q.craft==(G.craft?1:0);
const by=id=>LIST.find(q=>q.id==id&&fits(q));
const fresh=()=>G.story&&!!G.fh;
const owned=id=>!G.story||S.made.has(id)||!fresh()&&(id=='builder'||id=='light');
// dev mode lends the builder and a light. Everything else is made there too, for free: it once said Made and did nothing (Tyler, Dec 28 2026)
const has=id=>{
  if(!by(id))return false;
  return owned(id)||G.dev&&(id=='builder'||id=='light')
};

/* ---- what it looks like: most of it is in js/gearkit.js ---- */
const show=(w,mk)=>({w:.7,d:.7,h:.6,mk});
ITEMS.gfins={n:'Swim fins',...show(.7,GEARKIT.fins)};
ITEMS.gtank={n:'Bigger tank',...show(.7,GEARKIT.tank)};
ITEMS.glight={n:'Flashlight',...show(.7,GEARKIT.light)};
ITEMS.gdrill={n:'Mining head for the Commuter',...show(.7,k=>{
  const o=k.o;
  k.o=o.clone().multiply(k.m(0,.3,0,0,.9,0,1.05,1.05,1.05));
  scootBody(k);
  k.o=k.o.clone().multiply(k.m(...SCOOTKIT.NOSE)); // where needs.js puts it
  for(const p of['body','nozzle','spin'])GEARKIT.PART[p](k);
  k.o=o
})};
ITEMS.greb={n:'Rebreather',...show(.7,k=>{
  k.rb(.46,.36,.2,.07,0,.25,0,PALE,0,0,21);
  for(const s of[-1,1]){
    k.cy(.075,.075,.3,s*.12,.25,.13,TEAL,0,24);
    k.pipe([[s*.18,.42,0],[s*.24,.58,.05],[s*.12,.66,.12],[s*.05,.62,.16]],.03,DARK)
  }
  k.rb(.14,.09,.09,.03,0,.61,.18,CORAL);
  k.cy(.03,.03,.02,0,.25,.235,'#8ff5e4',1,18,PI/2)
})};

/* ---- making things ---- */
// what is still missing for it: [['3','iron'],...]
const lack=id=>{
  const q=by(id)||LIST.find(q=>q.id==id),L=RK.map((k,i)=>[q.cost[i]-G.res[k],k]);
  L.push([(q.kelp||0)-S.kelp,'kelp']);
  return G.dev?[]:L.filter(a=>a[0]>0)
};
// why the workshop won't make it yet, or ''. The bigger tank waits until the base runs (Tyler, Dec 28 2026), and never stops the tutorial
const RUNS=['oxygen','filter'],LATE=['tank','camp'];
// with the survival rules each thing opens when the tutorial gets there, the fins and the first wetsuit together
const STEP={fins:'fins',suit1:'fins',light:'light',camp:'light',pony:'signal'};
const DRILL=()=>G.dev?'':!TECH.opened('wreck')?'The plans are in an old wreck, somewhere in cold water':hasScooter()?'':'Make the Commuter first';
// can what is in your hand gather ore? The Commuter only with its mining head
const digs=()=>!G.story||G.dev||S.made.has('drill')||!scooterOut();
const waits=id=>id=='drill'?DRILL():STEP[id]&&GUIDE.later(STEP[id])||(id=='builder'&&GUIDE.digging.length?`Gather 10 of each first. Still to go: ${GUIDE.digging.join(', ')}`:id=='pony2'?!S.made.has('pony')?'Make the first one before this one':G.dev||TECH.opened('galleon')?'':'The plans for a double holder are in an old ship, not far from home':id=='suit2'?G.dev||TECH.opened('wreck')?'':'The plans are in an old wreck, somewhere in cold water':!LATE.includes(id)||!fresh()||G.dev||G.fh>1||GUIDE.wants(id)||LOOT.made.has('scooter')||
  RUNS.every(t=>base.it.some(q=>q.t==t||t=='filter'&&WATER.is(q)))&&base.it.some(q=>ITEMS[q.t].grow)?'':'Get your base going first: air, water and a farm');
const list=L=>L.map(([v,k])=>`${v} more ${k}`).join(', ').replace(/, (?=[^,]*$)/,' and ');
function make(id){
  const q=by(id);
  if(!q||owned(id)||waits(id)||lack(id).length)return false;
  if(!G.dev){
    RK.forEach((k,i)=>G.res[k]-=q.cost[i]);
    S.kelp-=q.kelp||0
  }
  S.made.add(id);
  if(GUIDE.dressing)WEAR.pack(id);
  if(PONY.IDS.includes(id))PONY.n++; // it comes full
  LOOT.count();
  const told=()=>say(`${q.n} made. ${q.txt}`);
  if(MAKING.show(q.pic,told))toggle(false);
  else{SOUND.place();told()}
  resHud();
  save();
  if(id=='tank')G.air=airMax();
  draw();
  return true
}
// a design you found (js/loot.js), like the scooter. It needs a workbench too. Some share an id with the gear they improve, so never use make() for one
const lackD=id=>G.dev?[]:RK.map((k,i)=>[LOOT.cost(id)[i]-G.res[k],k]).filter(a=>a[0]>0);
function design(id){
  if(!LOOT.whole(id)||lackD(id).length)return false;
  if(!G.dev)RK.forEach((k,i)=>G.res[k]-=LOOT.cost(id)[i]);
  const q=LOOT.BP.find(b=>b.id==id),told=()=>say(`${q.name} made. ${q.txt}`),seen=MAKING.show(id,told);
  LOOT.make(id,seen);
  if(seen)toggle(false);else told();
  resHud();
  if(id=='tank')G.air=airMax();
  draw();
  return true
}
// LOOT adds up what your gear does and asks this for the workshop's share. A blueprint is never made worse by it
function add(n){
  for(const q of LIST){
    if(!q.fx||!fits(q)||!S.made.has(q.id)||WEAR.off(q.id))continue;
    if(q.fx.air)n.air+=q.fx.air;
    if(q.fx.swim)n.swim=Math.max(n.swim,q.fx.swim);
    if(q.fx.use)n.use=Math.min(n.use,q.fx.use)
  }
}
// for the inventory
const worn=()=>LIST.filter(q=>q.id!='builder'&&q.id!='camp'&&fits(q)&&(S.made.has(q.id)||q.id=='light'&&has('light'))&&!(q.up&&q.up!='tank'&&LOOT.made.has(q.up))).map(q=>({id:q.id,name:q.n,txt:q.txt,pic:picOf(q.pic)}));
// how warm your wetsuit is: 0 without one
const warm=()=>LIST.reduce((v,q)=>q.warm&&fits(q)&&S.made.has(q.id)&&!WEAR.off(q.id)?Math.max(v,q.warm):v,0);
const firstAir=()=>fresh()&&!G.craft&&!G.crafted?START:AIR; // the survival rules give the big tank from the start: the cold sends you home, not your air (Tyler, Dec 29 2026)
// how strong the light on you is. Without a flashlight there is only the glow of the multitool
const lamp=()=>has('light')&&!WEAR.off('light')||LOOT.made.has('lamp')?1:.25;

/* ---- kelp: every tall plant, round home and out in the wilds, picked by hand ----
   A picked one is cut down to a stump (`cut`, read where plants are drawn), so you see which ones have something to give.
   It is whole again after KELP.back seconds, once you are not next to it. */
let plants=null,aim=null,cuts=[]; // in NEAR (mines.js), so what you look at most directly wins, ore or kelp
const wild=()=>plants=plants||decor.filter(d=>d.im&&d.im.material==mKelp).flatMap(d=>{
  d.L.forEach((o,i)=>o.again=()=>{
    if(o.gone)return;
    O.position.set(o.x,o.y-.15,o.z);
    O.rotation.set(0,o.r,0);
    O.scale.set(o.s,o.s*(o.cut||1),o.s);
    O.updateMatrix();
    d.im.setMatrixAt(i,O.matrix);
    d.im.instanceMatrix.needsUpdate=true
  });
  return d.L
});
function regrow(){
  cuts=cuts.filter(q=>{
    if(q.o.back>U.uT.value||Math.hypot(q.o.x-D.p.x,q.o.z-D.p.z)<14)return true;
    q.o.cut=0;
    q.again()
  })
}
// the nearest one, for the tutorial
const nearKelp=()=>wild().filter(o=>!o.cut&&!o.gone).map(o=>[Math.hypot(o.x-D.p.x,o.z-D.p.z),o]).sort((a,b)=>a[0]-b[0])[0]?.[1];
NEAR.L.push(()=>{
  aim=null;
  if(G.dev||D.dry)return null;
  regrow();
  let bs=0;
  const see=(o,tall,again)=>{
    if(Math.abs(o.x-D.p.x)>KELP.reach||Math.abs(o.z-D.p.z)>KELP.reach||o.cut||o.gone||o.gold)return; // golden kelp: silk.js
    const v=NEAR.score(o.x,clamp(D.p.y,o.y+.6,o.y+tall*o.s),o.z,KELP.reach);
    if(v>bs&&!feetL.some(b=>Math.hypot(b.x-o.x,b.z-o.z)<b.r)){bs=v;aim={o,tall,again}}
  };
  for(const o of wild())see(o,8,o.again);
  WILDS.kelp(D.p.x,D.p.z,KELP.reach,see);
  const full=STORES.full('kelp');
  return aim&&{v:full?bs*.4:bs,n:full?'Kelp: your stores are full':'Pick kelp',f:full?()=>STORES.tell('kelp'):pick}
});
function pick(){
  if(!aim)return false;
  const{o,tall,again}=aim;
  o.back=U.uT.value+KELP.back;
  o.cut=.22;
  cuts.push({o,again});
  again();
  aim=null;
  const n=Math.min(KELP.each,STORES.room('kelp'));
  S.kelp+=n;
  for(let i=0;i<4;i++)bubble(o.x,clamp(D.p.y,o.y+.6,o.y+tall*o.s)+(i-2)*.3,o.z,4,.35);
  SOUND.pick();
  got(`+${n} kelp`);
  resHud();
  save();
  return true
}
const row=()=>S.kelp?[['Kelp',S.kelp,'#8a9a34','kelp']]:[];

/* ---- back from a landmark: the colony opens ---- */
const open=()=>!G.story||G.dev||G.fh!=1;
const listed=id=>Object.values(TABS).some(l=>l.indexOf(id)>0);
const early=id=>!!(ITEMS[id]&&ITEMS[id].early&&ITEMS[id].early()); // a piece can say for itself that it is ready
const no=id=>open()||BASICS.has(id)||early(id)||!listed(id)?'':PEOPLE1.includes(id)?
  'Locked. Get by on your own first: explore the beacon, come home, and then it is time for some help':
  'Locked. The basics first. This opens when you come home from your first big trip';
// what the build list shows. The rest stays out of sight until then, except the things people bring with them
const lists=id=>!(G.craft?id=='filter':id=='tidefilter')&&(!ITEMS[id]||ITEMS[id].craft==null||ITEMS[id].craft==(G.craft?1:0))&&(open()||BASICS.has(id)||early(id)||PEOPLE1.includes(id));
const been=()=>Object.keys(TECH.PACKS).some(l=>!TECH.PACKS[l].side&&TECH.count(l)>0);
let wait=0;
function step(dt){
  if((wait-=dt)>0||open()||!D.on||FILM.on||!been()||!(VISIT.on?TECH.opened('galleon'):D.in&&!D.camp||D.dry))return; // the Society counts once you have traded
  wait=.5;
  if(near(TECH))return;
  G.fh=2;
  // no card and no word about people yet: the tutorial asks for the mines first (Tyler, Dec 28 2026)
  if(!GUIDE.at&&!G.craft)VOICE.say('goalopen');
  drawTray();
  save()
}
// a room beside the wreck is not home yet
const near=()=>PLACES.sites.some(b=>TECH.PACKS[b.t]&&Math.hypot(b.x-D.p.x,b.z-D.p.z)<TECH.PACKS[b.t].near);

/* ---- the workshop's window ---- */
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const css=el('style');
css.textContent=`#gear{position:fixed;inset:0;z-index:7;background:#03202cb0;display:grid;place-items:center;grid-template-rows:100%;padding:12px}#gear[hidden]{display:none}
#gear>div{width:min(820px,100%);max-height:100%;display:flex;flex-direction:column}#gear .body{overflow:auto}
#gear .all{display:grid;grid-template-columns:repeat(auto-fill,minmax(330px,1fr));gap:10px}
#gear article{overflow:hidden;display:grid;grid-template-columns:84px 1fr;gap:2px 12px;padding:10px 12px;border-radius:12px;background:var(--well);box-shadow:inset 0 1px 3px #000a;align-content:start}
#gear article.want{box-shadow:inset 0 0 0 2px #ffb14d,0 0 16px #ffb14d88}
#gear article>img{width:84px;height:84px;object-fit:contain;grid-row:1/4;transform:scale(1.9)}#gear article.done>img{opacity:.55}
#gear article>svg{width:84px;height:84px;padding:12px;box-sizing:border-box;grid-row:1/4;fill:none;stroke:#7cc6ff;stroke-width:3;stroke-linecap:round;stroke-linejoin:round}
#gear h3{margin:0;font-size:18px;line-height:1.2}#gear p{margin:0;font-size:15px;line-height:1.35;color:var(--soft)}
#gear .foot{display:flex;flex-wrap:wrap;align-items:center;gap:6px 12px;margin-top:4px;font-size:15px;font-weight:600}#gear .foot i{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:5px;transform:rotate(45deg)}
#gear .foot .no{color:#ffb09a}#gear .foot button{min-height:40px;padding:0 18px;margin-left:auto}#gear .made{color:#9ff0c0}#gear .why{color:var(--gold)}
@media(max-width:560px){#gear{padding:6px}#gear .all{grid-template-columns:1fr}#gear article{grid-template-columns:60px 1fr;padding:8px 10px}#gear article>img,#gear article>svg{width:60px;height:60px;padding:0}}`;
document.head.append(css);
const box=el('div'),card=el('div','metal'),head=el('div','plate'),shut=el('button','x','Close'),body=el('div','body');
box.id='gear';
box.hidden=true;
box.setAttribute('role','dialog');
box.setAttribute('aria-label','Workshop');
shut.onclick=()=>toggle(false);
head.append(el('h2','','Workshop'),shut);
card.append(head,body);
box.append(card);
document.body.append(box);
box.addEventListener('pointerdown',e=>{if(e.target==box)toggle(false)});
// where to make things: a workbench in the base counts too
const inBase=()=>base.it.some(q=>q.t=='workbench');
const benchAt=()=>inBase()?'your workbench':`the workbench ${SHIP.b?'on your boat':'in the pod'}`;
const picOf=p=>thumb[p]||(thumb[p]=partThumb(p));
// what a thing costs, red where you are short, and the button
function price(f,L,cost,kelp,f2){
  [...RK.map((k,n)=>[k,cost[n],RCOL[k],RN[k]]),['kelp',kelp,'#8a9a34','Kelp']].forEach(([k,n,c,w])=>{
    if(!n)return;
    const s=el('span',L.some(l=>l[1]==k)?'no':''),d=el('i');
    d.style.background=c;
    s.append(d,`${w} ${n}`);
    f.append(s)
  });
  const b=el('button','go','Make');
  b.disabled=!!L.length;
  b.onclick=f2;
  f.append(b)
}
// the designs you found pieces of: complete ones go on top, the others at the end. Made ones step aside, they are in the inventory
function designs(whole){
  return LOOT.BP.filter(b=>LOOT.pieces(b.id)&&!LOOT.made.has(b.id)&&LOOT.whole(b.id)==whole).map(b=>{
    const a=el('article',GUIDE.wants(b.id)?'want':''),f=el('div','foot'),w=LOOT.whole(b.id);
    a.dataset.d=b.id;
    a.insertAdjacentHTML('beforeend',`<svg viewBox="0 0 64 68"><path d="${LOOT.icon(b.id)}"/></svg>`);
    if(w)price(f,lackD(b.id),b.cost,0,()=>design(b.id));
    else f.append(el('span','why',`${LOOT.pieces(b.id)} of ${b.n} blueprint pieces found`));
    a.append(el('h3','',b.name),el('p','',b.txt),f);
    return a
  })
}
function draw(){
  if(box.hidden)return;
  const all=el('div','all');
  all.append(...designs(true));
  for(const q of LIST.filter(fits)){
    const a=el('article'),i=new Image,f=el('div','foot'),on=owned(q.id),L=lack(q.id),why=on?'':waits(q.id);
    i.src=picOf(q.pic);
    i.alt='';
    a.className=on?'done':GUIDE.wants(q.id)?'want':'';
    if(on){
      f.append(el('span','made','Made'));
      const b=q.up&&LOOT.BP.find(b=>b.id==q.up);
      if(b)f.append(el('span','',LOOT.made.has(q.up)?`Upgraded: ${b.name}`:`Upgrade: ${LOOT.pieces(q.up)} of ${b.n} blueprint pieces found`))
    }else if(why){
      a.className='lock';
      a.append(LOCKS.badge());
      f.append(el('span','why',why))
    }else{
      price(f,L,q.cost,q.kelp||0,()=>make(q.id))
    }
    a.append(i,el('h3','',q.n),el('p','',q.txt),f);
    all.append(a)
  }
  all.append(...designs(false));
  const y=body.scrollTop;
  body.replaceChildren(all);
  body.scrollTop=y
}
function toggle(v){
  if(v==!box.hidden)return;
  if(v){
    if(bp||hold)cancel();
    unlock();
    keysOff()
  }
  box.hidden=!v;
  draw();
  if(!v&&!menuUp&&$('menu').hidden&&lastPtr=='mouse')lock()
}
// while it is open the game hears no keys, but the buttons do
addEventListener('keydown',e=>{
  if(box.hidden)return;
  e.stopImmediatePropagation();
  if(e.code=='Escape'||e.code=='KeyE'&&!e.repeat)toggle(false)
},true);

/* ---- saves ---- */
const dumpG=()=>G.fh||S.made.size||S.kelp?{gr:{m:[...S.made],k:S.kelp},...(G.fh?{fh:G.fh}:{})}:{};
function loadG(s){
  torchOn=null;
  G.fh=s.fh||0;
  // whatever the rules are now: what the other rules made waits in the save until they are back
  S.made=new Set((s.gr&&s.gr.m||[]).filter(id=>LIST.some(q=>q.id==id)));
  S.kelp=s.gr&&s.gr.k||0;
  if(plants)for(const o of plants)o.back=0;
  box.hidden=true
}
return{inBase,benchAt,waits,LIST,BASICS,L:LIST.map(q=>({id:q.id,n:q.n})),KELP,S,has,digs,make,warm,lack,list,add,firstAir,lamp,nearKelp,row,worn,no,lists,step,toggle,load:loadG,dump:dumpG,
  get open(){return open()},get shown(){return!box.hidden}}
})();
