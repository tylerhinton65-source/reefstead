/* ---------- The tech tree planner: Tyler's own drawing board (Tyler, Dec 28 2026: "a little dev ui ... to build a little tech tree") ----------
   Dev mode only: a button on the main menu (#bTree) and one on the pause menu (#mTree). Every landmark is a box, all in view
   at once, in the order of the game; the list on the left has every piece, by kind and with a search. Drag one piece, or all you have picked, into a box
   (Tyler, Dec 28: "5 or 6 groups one for each landmark"). Pull a line from the dot under a piece to what it leads to.
   It is only a drawing. It never changes what a game opens (that is PACKS in tech.js) and it is not in any save: it has a place of its own (KEY).
   It starts filled with what the game does today (today()). A piece that Tyler has not moved follows the game when that changes, and
   a new piece of the build list shows up by itself, marked New.
   How it gets to us: "Copy for the chat" gives readable text with one line of data at the end, and "Save as a file" the same in a file. "Open a file" reads it back.
   Pieces have the ids of the build list and SUBS. PLANNER.also([{id,n,txt,at,pic}]) adds things that are carried, not built, like food (food:<id>).
   Gear is gear:<id>, with the ids of GEAR and LOOT.BP; what is no piece at all is x:<id>; Tyler's own are idea:<n>. */
const PLANNER=(()=>{
const KEY='reefstead-tree-plan',SHELF='shelf';

/* ---- what there is, and where it opens today ---- */
const GEARS=[ // id, name, layer, what it does
  ['builder','Builder tool','start','You build it at the workshop on your boat. Everything else is built with it.'],
  ['fins','Long fins','start','Swim faster.'],
  ['tank','Bigger air tank','start','More air on every dive.'],
  ['light','Flashlight','start','For caves, wrecks and the night.'],
  ['reb','Rebreather','start','Your air lasts longer.'],
  ['satchel','Big satchel','explore','Five more slots in your backpack, and one more piece from every lump of ore.'],
  ['lamp','Lamp head','explore','A much stronger light on the multitool.'],
  ['cutter','Cutter head','explore','Cuts ore loose twice as fast.'],
  ['scan','Finder','explore','The compass points at crates and finds nearby.'],
  ['scooter','Dive scooter','outpost','Pulls you along, quicker than swimming.'],
  ['drill','Mining head for the Commuter','wreck','The Commuter can gather ore too.']
];
const EXTRA=[ // id, name, group, layer, what it does
  ['mine1','Mine upgrade 1','dig','','The mine digs twice as fast.'],
  ['mine2','Mine upgrade 2','dig','','Three times as fast. Costs fire glass.'],
  ['floors','Towers as tall as you like','base','atlantis','Until then a tower stops at three floors.']
];
const WAYS=[ // lines that are true in the game today
  ['quay','tadpole'],['quay','minnow'],['quay','manatee'],['mine','x:mine1'],['x:mine1','x:mine2'],
  ['multi','gear:lamp'],['multi','gear:cutter'],['gear:scooter','gear:drill']
];
const GONE=['blade','claw','flask','tin']; // Tyler, Dec 28 2026: these leave the game
const ALSO=[];
const NAMED={start:'The boat and your first base',explore:'Found out in the sea',outpost:'Outpost 7',galleon:'The Greedy Magpie',wreck:'The Cold Comfort',harbor:'Farewell Harbor',atlantis:'Atlantis',cave:'The Lantern Deep',babylon:'The Hanging Gardens'};
const FIRST=['domeC','hall','hatch',CRAFT.mode=='on'?'solar':'turbine','oxygen','filter','tidefilter','domeF','bedgrow','twin']; // nobody can live down here without these
const CANTEEN=['ltable','food1','food7']; // open from the start today, like in tech.js (FUN)
const LINE={ // simple drawings for what has no model of its own
  builder:'M4 20l8-8M10 6l4-3 7 7-3 4zM12 12l3 3',fins:'M8 3c0 5-4 8-4 14 0 3 6 3 6 0V3zM16 3c0 5 4 8 4 14 0 3-6 3-6 0V3z',
  tank:'M8 8a4 4 0 0 1 8 0v11a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2zM12 4V2M9 2h6M8 13h8',light:'M3 10h9l4-3v10l-4-3H3zM19 12h3M18.500 7.500l2-2M18.500 16.500l2 2',
  reb:'M5 9a7 6 0 0 1 14 0v4a7 6 0 0 1-14 0zM9 12h6M12 19v3M5 11H2v7M19 11h3v7',
  satchel:'M5 9h14l1 11H4zM8 9V7a4 4 0 0 1 8 0v2M5 13h14',lamp:'M9 21h6M10 18h4M7 10a5 5 0 0 1 10 0c0 3-3 4-3 8h-4c0-4-3-5-3-8zM12 2v1M3 10h1M20 10h1',
  cutter:'M12 12m-7 0a7 7 0 1 0 14 0 7 7 0 1 0-14 0M12 12m-2 0a2 2 0 1 0 4 0 2 2 0 1 0-4 0M12 2v3M12 19v3M2 12h3M19 12h3',
  scan:'M12 12m-9 0a9 9 0 1 0 18 0 9 9 0 1 0-18 0M12 12m-4 0a4 4 0 1 0 8 0 4 4 0 1 0-8 0M12 12l6-6',
  scooter:'M3 12c0-3 3-4 7-4h6l5 4-5 4h-6c-4 0-7-1-7-4zM10 8V5h5M10 16v3h5M16 8v8',
  drill:'M3 9h8v6H3zM11 10l10 2-10 2M13 10v4M16 11v2M5 9V6h4v3',
  sub:'M3 14c0-4 4-5 9-5s9 1 9 5-4 5-9 5-9-1-9-5zM9 9V5h5v4M14 5h3M8 14v.01M12 14v.01M16 14v.01',
  mine1:'M12 20V5M5 12l7-7 7 7',mine2:'M12 21V10M5 15l7-7 7 7M5 9l7-7 7 7',floors:'M7 21V3h10v18M7 8h10M7 13h10M7 18h10M4 21h16',
  food:'M12 8c-5-4-9 0-8 6 1 5 4 8 8 6 4 2 7-1 8-6 1-6-3-10-8-6zM12 8c0-3 1-5 4-6',
  idea:'M9 21h6M10 18h4M7 10a5 5 0 0 1 10 0c0 3-3 4-3 8h-4c0-4-3-5-3-8z'
};
// the groups inside a layer: the big tabs of the build list, with gear and ideas around them
const GROUP=[['gear','Gear and tools','#f2cf86'],['food','Food and drink','#b8e986'],['subs','Subs and trains','#7fd4ff'],['base','Rooms and towers','#8ff5e4'],['life','Power and air','#ffe08a'],['dig','Mining','#e0a27a'],
  ['town','For your people','#ffa9c6'],['fun','Bars, shops and bathrooms','#ffc09e'],['home','Furniture','#c9b6ff'],['out','Outside','#9be38a'],['idea','Your ideas','#ffffff']];
// the shelves and short lists of the build menu, in the kinds above
const KIND={rooms:'base',join:'base',tall:'base',power:'life',farm:'life',dig:'dig',town:'town',out:'out',tools:'gear',travel:'subs',bell:'town',wash:'fun'};
let ALL=null,LAYERS=[]; // id -> {n,g,txt,cost}, and the layers of today: {id,n,side}
function gather(){
  ALL=new Map;
  const add=(id,n,g,txt,cost,at)=>ALL.has(id)||ALL.set(id,{n,g,txt:txt||'',cost,at});
  const known=l=>GEARS.find(g=>g[0]==l);
  for(const[id,n,at,txt]of GEARS)add('gear:'+id,n,'gear',txt,null,at);
  // gear that was added to the game after this list was written
  if(typeof GEAR!='undefined'&&Array.isArray(GEAR.L))for(const q of GEAR.L)if(q&&q.id&&!GONE.includes(q.id)){
    if(!known(q.id))add('gear:'+q.id,q.n||q.name||q.id,'gear',q.txt,null,'start');
    else if(q.n||q.name)ALL.get('gear:'+q.id).n=q.n||q.name
  }
  for(const S of SUBS)add(S.k,S.d.name,'subs',S.txt,S.cost&&RK.map(k=>S.cost[k]||0));
  for(const g of GROUPS)for(const l of g.slice(2))if(l!='city')for(const id of TABS[l].slice(1)){
    if(GONE.includes(id))continue;
    // the first square rooms are only in games from before the domes, and a furnished dome is the same thing as its square room
    if(ROUND.SQUARE.includes(id)&&!PIECES[id+'R']||PIECES[id]?.was)continue;
    const q=PIECES[id]||WALLS[id]||ITEMS[id]||{};
    add(id,PN(id),VENUES.TABS.fun.includes(id)?'fun':KIND[l]||KIND[g[0]]||'home',q.txt,COST[id])
  }
  for(const q of ALSO)add('food:'+q.id,q.n,'food',q.txt,q.cost,q.at||'start');
  for(const[id,n,g,at,txt]of EXTRA)add('x:'+id,n,g,txt,null,at);
  const P=TECH.PACKS,L=Object.keys(P),row=l=>({id:l,n:NAMED[l]||P[l].l[0].toUpperCase()+P[l].l.slice(1),side:P[l].side?1:0});
  LAYERS=[{id:'start',n:NAMED.start},{id:'explore',n:NAMED.explore,side:1},{id:'outpost',n:NAMED.outpost},...L.filter(l=>!P[l].side).map(row),...L.filter(l=>P[l].side).map(row)];
  for(const[id,q]of ALL)q.at=today(id,q)
}
// the layer where the game opens a piece now
function today(id,q){
  if(q.at)return q.at;
  if(id.startsWith('x:mine'))return today('mine',{});
  const own=TECH.CRAFTED[id]&&CRAFT.mode!='on'; // what only waits with the survival rules (tech.js)
  const l=Object.keys(TECH.PACKS).find(l=>(own?TECH.PACKS[l].opens:TECH.given(l)).includes(id));
  if(TECH.LATER.includes(id))return SHELF;
  if(l)return l;
  if(VENUES.TABS.fun.indexOf(id)>0&&!CANTEEN.includes(id))return'wreck';
  // since the first hour was reworked, all but the basics waits for the first big landmark
  if(!GEAR.BASICS.has(id))return'galleon';
  return'start'
}
/* ---- the plan ---- layers [{id,n,side}], at {piece:layer}, was {piece:where the game had it}, order [pieces], links [[needed, opens]], notes, ideas, fold, seen [layers the game had] */
let plan=null,hist=[],later=[],fresh=new Set;
const blank=()=>({v:1,layers:LAYERS.map(l=>({id:l.id,n:l.n,side:l.side?1:0})),at:{},was:{},order:[],links:WAYS.filter(w=>w.every(id=>ALL.has(id))).map(w=>[...w]),notes:{},ideas:{},fold:{},seen:LAYERS.map(l=>l.id)});
const isObj=o=>!!o&&typeof o=='object'&&!Array.isArray(o),str=(s,n=300)=>typeof s=='string'?s.slice(0,n):'';
// only what belongs in a plan comes through, whatever is in the file. null if it is no plan
function clean(o){
  if(!isObj(o)||o.v!=1||!Array.isArray(o.layers)||!isObj(o.at))return null;
  const p={v:1,layers:[],at:{},was:{},order:[],links:[],notes:{},ideas:{},fold:{},seen:[]},ok=id=>typeof id=='string'&&id.length<60&&!(id in Object.prototype);
  for(const l of o.layers.slice(0,60))if(isObj(l)&&ok(l.id)&&l.id!=SHELF&&!p.layers.some(q=>q.id==l.id))p.layers.push({id:l.id,n:str(l.n,60)||l.id,side:l.side?1:0});
  if(!p.layers.length)return null;
  for(const k of['at','was'])for(const id in o[k])if(ok(id)&&ok(o[k][id]))p[k][id]=o[k][id];
  for(const id in p.at)if(!p.layers.some(l=>l.id==p.at[id]))p.at[id]=SHELF;
  p.order=[...new Set((Array.isArray(o.order)?o.order:[]).filter(ok))];
  for(const w of Array.isArray(o.links)?o.links.slice(0,2000):[])if(Array.isArray(w)&&ok(w[0])&&ok(w[1])&&w[0]!=w[1])p.links.push([w[0],w[1]]);
  for(const id in o.notes||{})if(ok(id)&&str(o.notes[id]))p.notes[id]=str(o.notes[id],600);
  for(const id in o.ideas||{})if(ok(id)&&id.startsWith('idea:'))p.ideas[id]=str(o.ideas[id],60)||'New idea';
  for(const k in o.fold||{})p.fold[str(k,80)]=o.fold[k]?1:0;
  p.seen=(Array.isArray(o.seen)?o.seen:[]).filter(ok);
  return p
}
// what the game got since the plan was made joins in, and what nobody moved follows the game
function follow(p,first){
  for(const l of LAYERS)if(!p.seen.includes(l.id)){
    const i=LAYERS.indexOf(l),b=p.layers.findIndex(q=>LAYERS.findIndex(a=>a.id==q.id)>i);
    if(!p.layers.some(q=>q.id==l.id))p.layers.splice(b<0?p.layers.length:b,0,{id:l.id,n:l.n,side:l.side?1:0});
    p.seen.push(l.id)
  }
  for(const[id,q]of ALL){
    const to=p.layers.some(l=>l.id==q.at)?q.at:SHELF;
    if(!(id in p.at)){if(!first)fresh.add(id);p.at[id]=to}
    else if(p.at[id]==p.was[id]&&q.at!=p.was[id])p.at[id]=to;
    p.was[id]=q.at;
  }
  for(const id in p.ideas)if(!(id in p.at))p.at[id]=SHELF;
  const have=new Set(p.order);
  for(const id of[...ALL.keys(),...Object.keys(p.ideas)])if(!have.has(id))p.order.push(id);
  return p
}
const thing=id=>ALL.get(id)||(id in plan.ideas?{n:plan.ideas[id],g:'idea',txt:'',idea:1}:null);
const nameOf=id=>thing(id)?.n||id;
const shown=()=>plan.order.filter(thing);
const layerOf=id=>plan.layers.find(l=>l.id==plan.at[id]);
const layerName=l=>l==SHELF?'No place yet':(plan.layers.find(q=>q.id==l)||LAYERS.find(q=>q.id==l)||{n:l}).n;
const moved=()=>shown().filter(id=>ALL.has(id)&&plan.at[id]!=ALL.get(id).at);
let full=false;
function keep(){
  try{localStorage.setItem(KEY,JSON.stringify(plan));full=false}catch(e){full=true}
}
function open1(){
  gather();
  let old=null;
  try{old=clean(JSON.parse(localStorage.getItem(KEY)))}catch(e){}
  fresh.clear();
  plan=follow(old||blank(),!old)
}
// every change goes through here, so every change can be undone
function change(f,words){
  const was=JSON.stringify(plan);
  if(f()===false)return;
  if(JSON.stringify(plan)==was)return;
  hist.push(was);
  if(hist.length>150)hist.shift();
  later=[];
  keep();
  draw();
  words?tell(words,true):note.hidden=true
}
function back(from,to){
  if(!from.length)return;
  to.push(JSON.stringify(plan));
  plan=JSON.parse(from.pop());
  note.hidden=true;
  sel=new Set([...sel].filter(thing));
  keep();
  draw()
}
const undo=()=>back(hist,later),redo=()=>back(later,hist);
// pieces go to a layer, before another piece if there is one
function move(ids,l,before){
  change(()=>{
    for(const id of ids)plan.at[id]=l;
    if(before&&!ids.includes(before)){
      const L=plan.order.filter(id=>!ids.includes(id));
      L.splice(L.indexOf(before),0,...plan.order.filter(id=>ids.includes(id)));
      plan.order=L
    }
    for(const id of ids)fresh.delete(id)
  })
}
// does a lead to b already, by any road?
function leads(a,b,seen=new Set){
  if(a==b)return true;
  if(seen.has(a))return false;
  seen.add(a);
  return plan.links.some(w=>w[0]==a&&leads(w[1],b,seen))
}
function link(a,b){
  if(a==b||!thing(a)||!thing(b))return;
  if(plan.links.some(w=>w[0]==a&&w[1]==b))return tell('Those two are joined already.');
  if(leads(b,a))return tell(`That would go round in a circle: ${nameOf(b)} already leads to ${nameOf(a)}.`);
  change(()=>{plan.links.push([a,b])},`${nameOf(a)} now leads to ${nameOf(b)}.`)
}
const cut=(a,b)=>change(()=>{plan.links=plan.links.filter(w=>w[0]!=a||w[1]!=b)},'Line taken away.');
// what does not add up yet: [words, the pieces it is about]
function checks(){
  const L=[],rank=id=>{const i=plan.layers.findIndex(l=>l.id==plan.at[id]);return i<0||plan.layers[i].side?-1:i};
  for(const[a,b]of plan.links){
    if(!thing(a)||!thing(b)||plan.at[b]==SHELF)continue;
    if(plan.at[a]==SHELF)L.push([`${nameOf(b)} needs ${nameOf(a)}, which has no place yet`,[a,b]]);
    else if(rank(a)>=0&&rank(b)>=0&&rank(a)>rank(b))L.push([`${nameOf(b)} needs ${nameOf(a)}, but that opens later`,[a,b]])
  }
  for(const id of FIRST)if(ALL.has(id)&&plan.layers.some(l=>l.id=='start')&&plan.at[id]!='start')L.push([`${nameOf(id)}: nobody can live down there without one, so it is safest at the start`,[id]]);
  return L
}

/* ---- the way out and back in ---- */
function words(){
  const N=nameOf,L=[],n=id=>`${N(id)} [${id}]`,M=moved(),links=plan.links.filter(w=>w.every(thing)),S=id=>shown().filter(q=>plan.at[q]==id);
  L.push(`${GAMENAME.toUpperCase()} TECH TREE, `+new Date().toLocaleString('sv').slice(0,16),`${M.length} pieces moved, ${links.length} lines, ${Object.keys(plan.ideas).length} new ideas`);
  if(M.length)L.push('','MOVED, COMPARED TO THE GAME TODAY',...M.map(id=>`- ${n(id)}: from ${layerName(ALL.get(id).at)} to ${layerName(plan.at[id])}`));
  if(links.length)L.push('','LINES (the first one is needed for the second)',...links.map(w=>`- ${n(w[0])} > ${n(w[1])}`));
  const T=shown().filter(id=>plan.notes[id]);
  if(T.length)L.push('','NOTES',...T.map(id=>`- ${n(id)}: ${plan.notes[id].replace(/\s+/g,' ')}`));
  L.push('','THE WHOLE TREE',...plan.layers.map((l,i)=>`${i+1}. ${l.n}${l.side?' (side trip)':''}: ${S(l.id).map(N).join(', ')||'nothing'}`));
  if(S(SHELF).length)L.push('No place yet: '+S(SHELF).map(N).join(', '));
  L.push('','DATA, leave this line as it is',JSON.stringify(plan));
  return L.join('\n')
}
function read(text){
  const at=text.lastIndexOf('{"v":1,');
  let p=null;
  try{p=clean(JSON.parse(text.slice(at).split('\n')[0]))}catch(e){}
  if(at<0||!p)return tell('That file has no tech tree in it. Nothing changed.');
  sel.clear();
  change(()=>{plan=follow(p)},'Your tech tree from the file is open.')
}
async function copy(){
  const t=words();
  let ok=false;
  try{await navigator.clipboard.writeText(t);ok=true}catch(e){
    const a=document.createElement('textarea');
    a.value=t;
    a.style.cssText='position:fixed;left:0;top:0;opacity:0;user-select:text;-webkit-user-select:text';
    box.append(a);
    a.select();
    try{ok=document.execCommand('copy')}catch(e){}
    a.remove()
  }
  tell(ok?'Copied. Now paste it in the chat with Claude (Ctrl+V).':'Copying did not work here. Use "Save as a file" and drop the file in the chat.');
  return ok
}
function toFile(){
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([words()],{type:'text/plain'}));
  a.download=`${GAMENAME} tech tree ${new Date().toLocaleString('sv').slice(0,16).replace(':','.')}.txt`;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(()=>URL.revokeObjectURL(a.href),6e4);
  tell('Saved as a file. Look in Downloads if you weren\'t asked where, then drop it in the chat.')
}

/* ---- pictures, one at a time so nothing freezes ---- */
const subPic={},broken=new Set;
let want=[],picT=0;
const icon=k=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${LINE[k]||LINE.idea}"/></svg>`;
const lineOf=id=>id.startsWith('gear:')||id.startsWith('x:')?id.slice(id.indexOf(':')+1):id.startsWith('idea:')?'idea':id.startsWith('food:')?'food':SUBS.some(S=>S.k==id)?'sub':'';
// gear has models of its own in GEAR.LIST
const worn=id=>{
  if(!id.startsWith('gear:'))return'';
  const p=id=='gear:knife'?'blade':GEAR.LIST.find(q=>'gear:'+q.id==id)?.pic;
  return p&&ITEMS[p]?p:''
};
const carried=id=>id.startsWith('food:')&&ALSO.find(q=>'food:'+q.id==id&&q.pic);
const picOf=id=>thumb[id]||subPic[id];
function subShot(id){
  const S=SUBS.find(S=>S.k==id),m=PLAYERSUB.assemble(S.d,k=>build(bakeKit(k)),{small:true}).g,c=new T.PerspectiveCamera(24,1.26,.1,200);
  // the headlight beams are light in the water: here they would be black cones
  const glow=[];
  m.traverse(o=>{if(o.isMesh&&(o.material.isShaderMaterial||o.material.blending==T.AdditiveBlending))glow.push(o)});
  for(const o of glow)o.removeFromParent();
  m.rotation.y=.9;
  m.updateMatrixWorld(true);
  const b=new T.Box3().setFromObject(m),o=b.getCenter(new T.Vector3),s=b.getSize(new T.Vector3),z=Math.max(s.y*1.26,s.x)*.62;
  c.position.set(o.x,o.y+z*1.3,o.z+z*4.7);
  c.lookAt(o);
  return snap(m,c,{ground:0xb8b0a0,hemi:1.5,sun:0xfff4e0,bright:2.2,from:[5,8,7]})
}
function face(id){
  const e=el('span','pic');
  e.dataset.p=id;
  if(picOf(id)){
    const i=new Image;
    i.src=picOf(id);
    i.alt='';
    i.draggable=false;
    e.append(i)
  }else{
    e.innerHTML=icon(lineOf(id)||'floors');
    if(!lineOf(id)||lineOf(id)=='sub'||carried(id)||worn(id)){
      if(!lineOf(id))e.classList.add('wait');
      if(!broken.has(id)&&!want.includes(id))want.push(id)
    }
  }
  return e
}
function nextPic(){
  picT=0;
  if(box.hidden)return;
  const id=want.shift();
  if(!id)return;
  try{
    if(!picOf(id))if(worn(id))subPic[id]=partThumb(worn(id));else if(carried(id))subPic[id]=carried(id).pic();else if(lineOf(id)=='sub')subPic[id]=subShot(id);else thumb[id]=partThumb(id);
    for(const e of box.querySelectorAll('.pic'))if(e.dataset.p==id)e.replaceWith(face(id))
  }catch(e){broken.add(id)}
  if(want.length)picT=setTimeout(nextPic,12)
}

/* ---- the window ---- */
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const btn=(x,f,c,tip)=>{const b=el('button',c,x);b.type='button';b.onclick=f;if(tip)b.title=tip;return b};
const box=el('div');
box.id='plan';
box.hidden=true;
box.setAttribute('role','dialog');
box.setAttribute('aria-label','Tech tree planner');
box.innerHTML=`<div class="metal"><div class="plate"><h2>Tech tree</h2><span class="grow"></span>
  <button class="un" title="Ctrl+Z">Undo</button><button class="re" title="Ctrl+Y">Redo</button><button class="ck"></button><button class="go cp">Copy for the chat</button><button class="x">Close</button></div>
  <div class="work"><section class="lib" data-l="shelf" aria-label="All pieces"><input type="search" placeholder="Find a piece" aria-label="Find a piece" maxlength="30" autocomplete="off">
  <div class="kinds"></div><div class="tally"></div><div class="list"></div></section>
  <main><div class="sea"><div class="rows"></div><svg class="wires"></svg></div></main><aside></aside></div>
  <p role="status" hidden></p></div><input type="file" accept=".txt,.json,text/plain" hidden>`;
document.body.append(box);
const q=s=>box.querySelector(s),lib=q('.lib'),list=q('.list'),main=q('main'),sea=q('.sea'),rows=q('.rows'),side=q('aside'),note=q('p[role=status]'),
  find=q('input[type=search]'),file=q('input[type=file]'),wires=q('.wires');
let kind='',big=''; // the kind the list shows ('' is all, shelf what has no place yet), and the box that is made bigger
let sel=new Set,join=null,hot='',tellT=0; // join: {from} or {to}, waiting for a click on the other end. hot: the piece under the mouse
function tell(t,un){
  note.replaceChildren(t);
  if(un)note.append(btn('Undo',()=>{note.hidden=true;undo()}));
  note.hidden=false;
  clearTimeout(tellT);
  tellT=setTimeout(()=>note.hidden=true,join?6e4:6000)
}
const mix=(a,b,t)=>a.map((v,i)=>Math.round(v+(b[i]-v)*t));
const deep=(i,n)=>{const t=n>1?i/(n-1):0;return`rgb(${t<.5?mix([38,132,150],[18,78,104],t*2):mix([18,78,104],[9,32,56],t*2-1)})`};
const wordsOf=s=>s.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
const hit=id=>{const w=wordsOf(find.value);return(!kind||(kind==SHELF?plan.at[id]==SHELF:thing(id).g==kind))&&(!w.length||w.every(s=>wordsOf(nameOf(id)+' '+GROUP.find(g=>g[0]==thing(id).g)[1]).some(a=>a.startsWith(s))))};
const folded=(l,g,n)=>plan.fold[l+'|'+g]??(n>6?1:0);
function tile(id,inList){
  const b=el('button','pc'),d=thing(id);
  b.type='button';
  b.dataset.i=id;
  b.title=d.txt||d.n;
  b.setAttribute('aria-pressed',sel.has(id));
  b.classList.toggle('pick',sel.has(id));
  b.append(face(id),el('b','',d.n));
  if(fresh.has(id))b.append(el('i','new','New'));
  else if(ALL.has(id)&&plan.at[id]!=d.at)b.append(el('i','mv','Moved'));
  if(plan.notes[id])b.append(el('i','nt','Note'));
  if(inList){
    const i=plan.layers.findIndex(l=>l.id==plan.at[id]),n=el('em',i<0?'none':'',i<0?'':i+1);
    n.title=layerName(plan.at[id]);
    b.append(n)
  }else{
    const dot=el('u');
    dot.title='Pull a line from here to what it leads to';
    b.append(dot)
  }
  return b
}
function group(l,g,L){
  const[k,n,c]=g,e=el('section','cl'),shut=l!='lib'&&folded(l,k,L.length),h=btn(`${n} ${L.length}`,()=>{},'gh',l=='lib'?'Click to pick them all, or drag them all':shut?'Click to open, or drag them all':'Click to fold, or drag them all');
  e.style.setProperty('--c',c);
  e.dataset.l=l;
  e.dataset.g=k;
  h.setAttribute('aria-expanded',!shut);
  e.append(h);
  const d=el('div','pcs');
  if(shut){
    e.classList.add('shut');
    const s=btn('',()=>{},'stack');
    s.setAttribute('aria-label',`Open ${n}`);
    s.append(...L.slice(0,4).map(face),el('b','',L.length>4?`and ${L.length-4} more`:''));
    d.append(s)
  }else d.append(...L.map(id=>tile(id,l=='lib')));
  e.append(d);
  return e
}
// what has to be done to open a layer today
function how(l){
  if(l=='start')return'Open from the first minute';
  if(l=='explore')return'Blueprints in crates and caves, in any order';
  if(l=='outpost')return'The ruins next door';
  const P=TECH.PACKS[l];
  return P&&PARTS[l]?`Find all ${TECH.many(l)} ${PARTS[l].more}`:'Your own landmark'
}
function row(l,i,n){
  const L=shown().filter(id=>plan.at[id]==l.id),e=el('article'),h=el('header'),d=el('div','cls'),t=el('input'),a=el('div','acts');
  e.dataset.l=l.id;
  e.style.setProperty('--deep',deep(i,n));
  e.classList.toggle('big',big==l.id);
  t.value=l.n;
  t.maxLength=60;
  t.setAttribute('aria-label','Name of this landmark');
  t.onchange=()=>change(()=>{const p=plan.layers.find(q=>q.id==l.id);if(!t.value.trim())return draw(),false;p.n=t.value.trim()});
  const act=(x,f,tip,c)=>{const b=btn(x,f,c,tip);b.setAttribute('aria-label',tip);a.append(b);return b};
  if(l.id!='start')act('Side trip',()=>change(()=>{const p=plan.layers.find(q=>q.id==l.id);p.side=p.side?0:1}),'Off the main path: the player can skip it',l.side?'on':'').setAttribute('aria-pressed',!!l.side);
  act('←',()=>shift(l.id,-1),'Earlier in the game').disabled=!i;
  act('→',()=>shift(l.id,1),'Later in the game').disabled=i==n-1;
  if(l.id!='start')act('×',()=>{
    change(()=>{
      for(const id in plan.at)if(plan.at[id]==l.id)plan.at[id]=SHELF;
      plan.layers=plan.layers.filter(q=>q.id!=l.id)
    },`${l.n} is gone. Its pieces are under "No place yet" in the list.`)
  },'Remove this landmark','bad');
  act(big==l.id?'Smaller':'Bigger',()=>{big=big==l.id?'':l.id;draw();main.scrollTop=0},'Make this box bigger or smaller');
  h.append(el('i','',i+1),t,el('small','',L.length));
  const s=el('span','',how(l.id));
  s.title=how(l.id);
  a.prepend(s);
  const put=btn('',()=>place(l.id),'go put');
  for(const g of GROUP){
    const Q=L.filter(id=>thing(id).g==g[0]);
    if(Q.length)d.append(group(l.id,g,Q))
  }
  if(!L.length)d.append(el('p','none','Drop pieces here'));
  e.append(h,a,put,d);
  return e
}
// the picked pieces go to a box: by its button, or by dropping them
function place(l,ids=[...sel],before){
  const L=ids.filter(thing),M=L.filter(id=>plan.at[id]!=l),n=M.length,what=n==1?nameOf(M[0]):n+' pieces';
  sel.clear();
  move(L,l,before);
  choose([]);
  if(!n)return;
  tell(l==SHELF?`${what} taken out of the tree.`:`${what} now ${n==1?'opens':'open'} at ${layerName(l)}.`,true);
  const e=rows.querySelector(`article[data-l="${CSS.escape(l)}"]`);
  if(e&&e.animate)e.animate([{boxShadow:'inset 0 0 0 4px #5ff0dc'},{boxShadow:'inset 0 0 0 4px #5ff0dc00'}],900)
}
// "Put 5 here" on every box while something is picked
function puts(){
  for(const e of rows.children){
    const b=e.querySelector('.put');
    if(!b)continue;
    const n=[...sel].filter(id=>thing(id)&&plan.at[id]!=e.dataset.l).length;
    b.hidden=!n;
    e.querySelector('.acts').hidden=!!n; // it takes the same room, so nothing jumps while you pick
    b.textContent=n==1?'Put it here':`Put ${n} here`
  }
}
function drawList(){
  const top=list.scrollTop,L=shown().filter(hit),has=new Set(shown().map(id=>thing(id).g)),lost=shown().filter(id=>plan.at[id]==SHELF).length;
  q('.kinds').replaceChildren(...[['','All'],[SHELF,`No place yet ${lost}`],...GROUP.filter(g=>has.has(g[0]))].map(([k,n,c])=>{
    const b=btn(n,()=>{kind=kind==k?'':k;list.scrollTop=0;drawList()},kind==k?'on':'');
    b.setAttribute('aria-pressed',kind==k);
    if(c)b.style.color=c;
    return b
  }));
  const out=[...sel].filter(thing).length;
  q('.tally').replaceChildren(btn(`Pick all ${L.length}`,()=>choose([...sel,...L])),btn(out?`Let go of ${out}`:'Nothing picked',()=>choose([])),btn('+ Idea',newIdea,'','Something the game does not have yet'));
  q('.tally').children[0].disabled=!L.length;
  q('.tally').children[1].disabled=!out;
  list.replaceChildren(...GROUP.map(g=>[g,L.filter(id=>thing(id).g==g[0])]).filter(a=>a[1].length).map(([g,Q])=>group('lib',g,Q)));
  if(!L.length)list.append(el('p','none',find.value?'Nothing by that name':'Everything has a place. Nice.'));
  list.scrollTop=top;
  if(want.length&&!picT)picT=setTimeout(nextPic,30)
}
function shift(id,by){
  change(()=>{
    const i=plan.layers.findIndex(l=>l.id==id),[l]=plan.layers.splice(i,1);
    plan.layers.splice(i+by,0,l)
  });
  rows.querySelector(`article[data-l="${CSS.escape(id)}"]`)?.scrollIntoView({block:'nearest'})
}
function draw(){
  if(box.hidden)return;
  const top=main.scrollTop,n=plan.layers.length,bad=checks(),at={};
  for(const e of rows.children)if(e.dataset.l)at[e.dataset.l]=e.querySelector('.cls').scrollTop;
  want=[];
  rows.replaceChildren(...plan.layers.map((l,i)=>row(l,i,n)),btn('+ New landmark',newLayer,'add'));
  for(const e of rows.children)if(at[e.dataset.l])e.querySelector('.cls').scrollTop=at[e.dataset.l];
  drawList();
  puts();
  q('.un').disabled=!hist.length;
  q('.re').disabled=!later.length;
  const c=q('.ck');
  c.hidden=!bad.length;
  c.textContent=bad.length==1?'1 thing to check':`${bad.length} things to check`;
  drawSide(bad);
  main.scrollTop=top;
  wire();
  if(want.length&&!picT)picT=setTimeout(nextPic,30)
}
function newLayer(){
  let n=1,id;
  while(plan.layers.some(l=>l.id=='own'+n))n++;
  id='own'+n;
  // Atlantis stays the last stop
  change(()=>{const a=plan.layers.findIndex(l=>l.id=='atlantis');plan.layers.splice(a<0?plan.layers.length:a,0,{id,n:'New landmark',side:0})});
  const t=rows.querySelector(`article[data-l="${id}"] input`);
  t.scrollIntoView({block:'center'});
  t.focus({preventScroll:true});
  t.select()
}
function newIdea(){
  let n=1;
  while('idea:'+n in plan.ideas)n++;
  const id='idea:'+n,one=[...sel][0];
  find.value=kind='';
  change(()=>{
    plan.ideas[id]='New idea';
    plan.at[id]=one&&thing(one)?plan.at[one]:SHELF;
    plan.order.push(id);
    sel=new Set([id])
  });
  show(id);
  const t=side.querySelector('input');
  t.focus();
  t.select()
}
function show(id){
  const t=thing(id);
  if(!t)return;
  if(folded(plan.at[id],t.g,99)){plan.fold[plan.at[id]+'|'+t.g]=0;keep();draw()}
  rows.querySelector(`[data-i="${CSS.escape(id)}"]`)?.scrollIntoView({block:'center'});
  wire()
}
function choose(ids){
  sel=new Set(ids);
  for(const b of box.querySelectorAll('.pc')){
    b.classList.toggle('pick',sel.has(b.dataset.i));
    b.setAttribute('aria-pressed',sel.has(b.dataset.i))
  }
  const n=[...sel].filter(thing).length,b=q('.tally').children[1];
  b.disabled=!n;
  b.textContent=n?`Let go of ${n}`:'Nothing picked';
  puts();
  drawSide(checks());
  wire()
}

/* ---- the panel on the right ---- */
function places(ids){
  const d=el('div','to');
  for(const l of[...plan.layers,{id:SHELF,n:layerName(SHELF)}]){
    const on=ids.every(id=>plan.at[id]==l.id),b=btn(l.n,()=>move(ids,l.id),on?'on':'');
    b.setAttribute('aria-pressed',on);
    d.append(b)
  }
  return d
}
function drawSide(bad){
  const L=[...sel].filter(thing),A=[];
  if(L.length==1){
    const id=L[0],d=thing(id),h=el('div','who');
    h.append(face(id));
    if(d.idea){
      const t=el('input');
      t.value=d.n;
      t.maxLength=60;
      t.setAttribute('aria-label','Name of your idea');
      t.onchange=()=>change(()=>{plan.ideas[id]=t.value.trim()||'New idea'});
      h.append(t)
    }else h.append(el('strong','',d.n));
    A.push(h);
    if(d.txt)A.push(el('p','',d.txt));
    if(d.cost&&d.cost.some(Boolean))A.push(el('p','','Costs '+d.cost.map((v,i)=>v&&v+' '+RK[i]).filter(Boolean).join(', ')+'.'));
    if(!d.idea){
      const p=el('p','',`In the game now: ${layerName(d.at)}.`);
      A.push(p);
      if(plan.at[id]!=d.at)A.push(btn('Put it back there',()=>move([id],plan.layers.some(l=>l.id==d.at)?d.at:SHELF)))
    }
    for(const[t,mine,other,way]of[['You need first',1,0,{to:id}],['It leads to',0,1,{from:id}]]){
      A.push(el('h3','',t));
      const W=plan.links.filter(w=>w[mine]==id&&thing(w[other])),s=el('div','chain');
      for(const w of W){
        const c=el('span'),x=btn('×',()=>cut(...w),'','Take this line away');
        x.setAttribute('aria-label',`Take away the line with ${nameOf(w[other])}`);
        c.append(btn(nameOf(w[other]),()=>{choose([w[other]]);show(w[other])}),x);
        s.append(c)
      }
      const on=join&&('to'in join)==('to'in way);
      s.append(btn(on?'Now click the other piece':'+ Add',()=>{
        join=on?null:way;
        box.classList.toggle('join',!!join);
        drawSide(bad);
        if(join)tell(way.to?`Click what you need before ${d.n}. Escape stops.`:`Click what ${d.n} leads to. Escape stops.`);else note.hidden=true
      },on?'on':''));
      A.push(s)
    }
    A.push(el('h3','','Opens at'),places([id]),el('h3','','Your note'));
    const t=el('textarea');
    t.rows=3;
    t.maxLength=600;
    t.placeholder='Anything we should know';
    t.setAttribute('aria-label','Your note');
    t.value=plan.notes[id]||'';
    t.onchange=()=>change(()=>{t.value.trim()?plan.notes[id]=t.value.trim():delete plan.notes[id]});
    A.push(t);
    if(d.idea)A.push(btn('Delete this idea',()=>drop([id]),'bad'))
  }else if(L.length){
    A.push(el('h3','',`${L.length} pieces picked`),el('p','',L.slice(0,12).map(nameOf).join(', ')+(L.length>12?` and ${L.length-12} more`:'')),el('h3','','Open them all at'),places(L),btn('Let go of them',()=>choose([])))
  }else{
    if(bad.length){
      A.push(el('h3','','To check'));
      for(const[t,ids]of bad.slice(0,12))A.push(btn(t,()=>{choose(ids);show(ids[ids.length-1])},'warn'));
      if(bad.length>12)A.push(el('p','',`and ${bad.length-12} more`))
    }
    A.push(el('h3','','How it works'),...[
      'Each box is a landmark, in the order of the game. Drop a piece in the box that should open it.',
      'Pick several: hold Ctrl or Shift and click, or draw a frame with the mouse. Then drag one of them, or press "Put them here" on a box.',
      'Drag the name of a kind to move all of it at once.',
      'Drop a piece on the list at the left to take it out of the tree.',
      'Pull the dot under a piece to another piece: the first one is needed for the second.',
      'It saves by itself, and it never changes your games.'
    ].map(t=>el('p','',t)));
    A.push(el('h3','','Your tree'),el('p','',`${shown().length} pieces, ${moved().length} moved, ${plan.links.filter(w=>w.every(thing)).length} lines.${full?' Not saved: the storage of this browser is full. Copy it or save it as a file.':''}`));
    A.push(btn('Save as a file',toFile),btn('Open a file',()=>file.click()),
      btn('Take everything off',()=>change(()=>{for(const id of shown())plan.at[id]=SHELF},'Every piece is in the list at the left, without a place.')),
      btn('Start again from the game',()=>{fresh.clear();sel.clear();change(()=>{plan=follow(blank(),true)},'This is what the game does now.')},'bad'))
  }
  side.replaceChildren(...A);
  side.scrollTop=0
}
function drop(ids){
  const own=ids.filter(id=>id in plan.ideas),rest=ids.filter(id=>!(id in plan.ideas));
  if(own.length)sel=new Set(rest);
  change(()=>{
    for(const id of rest)plan.at[id]=SHELF;
    for(const id of own){
      delete plan.ideas[id];
      delete plan.at[id];
      delete plan.notes[id];
      plan.order=plan.order.filter(q=>q!=id);
      plan.links=plan.links.filter(w=>!w.includes(id))
    }
  },own.length?'Idea deleted.':'Taken out of the tree.')
}

/* ---- the lines ---- */
const NS='http://www.w3.org/2000/svg';
// where a line ends. A piece that is scrolled out of its box counts as the edge of the box
const spot=(e,o)=>{
  const r=e.getBoundingClientRect(),c=e.closest('.cls').getBoundingClientRect(),in_=y=>Math.max(c.top,Math.min(c.bottom,y));
  return{x:r.left-o.left+r.width/2,t:in_(r.top)-o.top,b:in_(r.bottom)-o.top}
};
function curve(a,b){
  if(b.t>=a.b-2){const d=Math.max(18,(b.t-a.b)*.45);return`M${a.x} ${a.b}C${a.x} ${a.b+d} ${b.x} ${b.t-d} ${b.x} ${b.t-3}`}
  if(Math.abs(a.t-b.t)<8)return`M${a.x} ${a.b}C${a.x} ${a.b+34} ${b.x} ${b.b+34} ${b.x} ${b.b+4}`; // side by side: under both
  return`M${a.x} ${a.t}C${a.x} ${a.t-40} ${b.x} ${b.b+40} ${b.x} ${b.b+4}` // uphill
}
function wire(){
  const o=sea.getBoundingClientRect(),at=new Map,wrong=new Set(checks().filter(c=>c[1].length==2).map(c=>c[1].join('>')));
  for(const e of rows.querySelectorAll('.pc'))at.set(e.dataset.i,e);
  // what is folded away hangs on its group
  const of=id=>at.get(id)||rows.querySelector(`.shut[data-l="${CSS.escape(plan.at[id])}"][data-g="${thing(id).g}"] .stack`);
  wires.setAttribute('width',o.width);
  wires.setAttribute('height',o.height);
  wires.innerHTML=['A','B'].map(k=>`<defs><marker id="tip${k}" viewBox="0 0 8 8" refX="5" refY="4" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L8 4L0 8z"/></marker></defs>`).join('');
  const P=new Map,lit=id=>sel.has(id)||hot==id;
  for(const w of plan.links){
    if(!w.every(thing))continue;
    const A=of(w[0]),B=of(w[1]);
    if(!A||!B||A==B)continue;
    for(const e of[A,B])if(!P.has(e))P.set(e,spot(e,o));
    const on=w.some(lit),p=document.createElementNS(NS,'path');
    p.setAttribute('d',curve(P.get(A),P.get(B)));
    p.setAttribute('class','w'+(on?' lit':'')+(wrong.has(w.join('>'))?' bad':''));
    p.setAttribute('marker-end',`url(#${on?'tipB':'tipA'})`);
    wires.append(p)
  }
}

/* ---- dragging ---- */
let drag=null;
const ghost=el('div','ghost');
ghost.hidden=true;
box.append(ghost);
const under=(x,y,s)=>document.elementFromPoint(x,y)?.closest('#plan '+s);
const inGroup=s=>shown().filter(id=>(s.dataset.l=='lib'?hit(id):plan.at[id]==s.dataset.l)&&thing(id).g==s.dataset.g);
function begin(e){
  if(e.button||!e.target.closest)return;
  const t=e.target,pc=t.closest('.pc'),cl=t.closest('.gh,.stack'),area=t.closest('main,.list'),mouse=e.pointerType!='touch';
  if(!area||t.closest('input,textarea,header button,.acts button,.put,.add')||e.offsetX>t.clientWidth&&t.matches('.cls,.list,main'))return; // the last one is a scrollbar
  drag={x:e.clientX,y:e.clientY,go:false,more:e.shiftKey||e.ctrlKey||e.metaKey};
  if(pc){
    drag.id=pc.dataset.i;
    drag.kind=t.tagName=='U'&&mouse?'line':'piece'
  }else if(cl){
    const s=cl.closest('.cl');
    drag.kind='group';
    drag.s=s;
    drag.ids=inGroup(s)
  }else drag.kind='net';
  drag.mouse=mouse;
  if(mouse)e.preventDefault();
  if(document.activeElement&&box.contains(document.activeElement))document.activeElement.blur() // so a name or a note being written is kept
}
function on(e){
  const d=drag;
  if(!d||!d.mouse)return;
  if(!d.go){
    if(Math.hypot(e.clientX-d.x,e.clientY-d.y)<6||join)return;
    d.go=true;
    box.classList.add('busy');
    if(d.kind=='piece')d.ids=sel.has(d.id)?[...sel]:[d.id];
    else if(d.ids&&d.ids.some(id=>sel.has(id)))d.ids=[...new Set([...sel,...d.ids])];
    if(d.ids){
      ghost.replaceChildren(...d.ids.slice(0,3).map(face),el('b','',d.ids.length>1?`${d.ids.length} pieces`:nameOf(d.ids[0])));
      ghost.hidden=false
    }
    if(d.kind=='line'){
      d.w=document.createElementNS(NS,'path');
      d.w.setAttribute('class','w lit');
      wires.append(d.w)
    }
    if(d.kind=='net'){
      d.n=el('div','net');
      box.append(d.n)
    }
    // near the edge the sea scrolls along
    d.t=setInterval(()=>{
      const r=main.getBoundingClientRect(),v=d.cy<r.top+50?d.cy-r.top-50:d.cy>r.bottom-50?d.cy-r.bottom+50:0;
      if(v&&!d.n&&d.cx>r.left&&d.cx<r.right){main.scrollTop+=Math.max(-24,Math.min(24,v*.5));follow1(d)}
    },16)
  }
  d.cx=e.clientX;
  d.cy=e.clientY;
  follow1(d)
}
function follow1(d){
  const x=d.cx,y=d.cy;
  for(const e of box.querySelectorAll('.here'))e.classList.remove('here');
  if(d.ids){
    ghost.style.transform=`translate(${x+10}px,${y+8}px)`;
    under(x,y,'[data-l]:not(.cl)')?.classList.add('here');
    const p=under(x,y,'.pc');
    d.before=p&&!d.ids.includes(p.dataset.i)?p.dataset.i:'';
    if(d.before)p.classList.add('here')
  }
  if(d.w){
    const r=sea.getBoundingClientRect(),a=spot(rows.querySelector(`[data-i="${CSS.escape(d.id)}"]`),r);
    d.w.setAttribute('d',`M${a.x} ${a.b}C${a.x} ${a.b+40} ${x-r.left} ${y-r.top-40} ${x-r.left} ${y-r.top}`);
    under(x,y,'.pc')?.classList.add('here')
  }
  if(d.n){
    Object.assign(d.n.style,{left:Math.min(x,d.x)+'px',top:Math.min(y,d.y)+'px',width:Math.abs(x-d.x)+'px',height:Math.abs(y-d.y)+'px'})
  }
}
function stop(){
  const d=drag;
  drag=null;
  if(!d)return null;
  clearInterval(d.t);
  box.classList.remove('busy');
  ghost.hidden=true;
  for(const e of box.querySelectorAll('.here'))e.classList.remove('here');
  if(d.w)d.w.remove();
  return d
}
function end(e){
  const d=drag;
  if(!d)return;
  if(d.go){d.cx=e.clientX;d.cy=e.clientY}
  const net=d.n&&d.n.getBoundingClientRect();
  if(d.n)d.n.remove();
  stop();
  if(!d.go){
    if(e.type=='pointercancel')return;
    if(d.kind=='piece'||d.kind=='line'){
      if(join){
        const j=join;
        join=null;
        box.classList.remove('join');
        note.hidden=true;
        j.to?link(d.id,j.to):link(j.from,d.id);
        return drawSide(checks())
      }
      if(d.more)return choose(sel.has(d.id)?[...sel].filter(i=>i!=d.id):[...sel,d.id]);
      fresh.delete(d.id);
      return choose(sel.size==1&&sel.has(d.id)?[]:[d.id])
    }
    if(d.kind=='group'){
      if(d.more||d.s.dataset.l=='lib'){
        const L=inGroup(d.s),all=L.every(id=>sel.has(id));
        return choose(all?[...sel].filter(id=>!L.includes(id)):d.more?[...sel,...L]:L)
      }
      const k=d.s.dataset.l+'|'+d.s.dataset.g;
      plan.fold[k]=d.s.classList.contains('shut')?0:1;
      keep();
      return draw()
    }
    return join||choose([])
  }
  if(d.ids){
    const t=under(d.cx,d.cy,'[data-l]:not(.cl)'),p=under(d.cx,d.cy,'.pc');
    if(t)place(t.dataset.l,d.ids,p&&!p.closest('.lib')&&p.dataset.i);
    return
  }
  if(d.kind=='line'){
    const p=under(d.cx,d.cy,'.pc');
    return p?link(d.id,p.dataset.i):wire()
  }
  // what the frame touches and what you can really see there. A folded kind counts as all its pieces
  const L=[];
  for(const b of box.querySelectorAll('.pc,.stack')){
    const r=b.getBoundingClientRect(),c=b.closest('.cls,.list').getBoundingClientRect();
    if(Math.max(r.left,c.left)>=net.right||Math.min(r.right,c.right)<=net.left||Math.max(r.top,c.top,net.top)>=Math.min(r.bottom,c.bottom,net.bottom))continue;
    L.push(...b.dataset.i?[b.dataset.i]:inGroup(b.closest('.cl')))
  }
  choose(d.more?[...sel,...L]:L)
}
box.addEventListener('pointerdown',begin);
box.addEventListener('pointermove',on);
box.addEventListener('pointerup',end);
box.addEventListener('pointercancel',end);
addEventListener('blur',()=>{if(drag&&drag.go){drag.n?.remove();stop()}});
box.addEventListener('contextmenu',e=>{if(!e.target.closest('input,textarea'))e.preventDefault()});
// a press of Enter or Space on a piece is a click without a pointer
q('.work').addEventListener('click',e=>{
  if(e.detail)return;
  const pc=e.target.closest('.pc'),s=e.target.closest('.gh,.stack')?.closest('.cl');
  if(!pc&&!s)return;
  drag=pc?{kind:'piece',id:pc.dataset.i}:{kind:'group',s};
  end({type:'key'})
});
rows.addEventListener('scroll',()=>drag&&drag.w||wire(),true); // a box that scrolls takes its lines along
q('.work').addEventListener('pointerover',e=>{
  const id=e.target.closest('.pc')?.dataset.i||'';
  if(id==hot||drag)return;
  const was=hot;
  hot=id;
  if(plan.links.some(w=>w.includes(hot)||w.includes(was)))wire()
});

/* ---- open and close ---- */
let ours=false;
function open(){
  if(!box.hidden||!G.dev||!FATHOM.ready)return;
  ours=!SAVES.paused();
  if(ours)SAVES.pause();
  hist=[];
  later=[];
  sel.clear();
  join=null;
  find.value=kind=big='';
  note.hidden=true;
  open1();
  box.hidden=false;
  document.body.classList.add('planning');
  draw();
  main.scrollTop=0
}
function close(){
  if(box.hidden)return;
  if(box.contains(document.activeElement))document.activeElement.blur();
  if(drag){drag.n?.remove();stop()}
  box.classList.remove('join');
  keep();
  box.hidden=true;
  document.body.classList.remove('planning');
  clearTimeout(picT);
  picT=0;
  fx.draw(); // taking the pictures used the same graphics card, so show the sea again
  if(ours)SAVES.resume()
}
find.oninput=()=>{list.scrollTop=0;drawList()};
q('.x').onclick=close;
q('.un').onclick=undo;
q('.re').onclick=redo;
q('.ck').onclick=()=>choose([]);
q('.cp').onclick=copy;
file.onchange=async()=>{
  const f=file.files[0];
  if(f)read(await f.text());
  file.value=''
};
addEventListener('resize',()=>{if(!box.hidden)wire()});
// while it is up, the game and the menus hear no keys
addEventListener('keydown',e=>{
  if(box.hidden||e.code=='F11')return;
  e.stopImmediatePropagation();
  const typing=/INPUT|TEXTAREA/.test(e.target.tagName),ctrl=e.ctrlKey||e.metaKey;
  if(e.code=='Escape'){
    e.preventDefault();
    if(e.repeat)return;
    if(drag){drag.n?.remove();stop()}
    else if(join){join=null;box.classList.remove('join');note.hidden=true;drawSide(checks())}
    else if(e.target==find&&find.value){find.value='';drawList()}
    else if(typing)e.target.blur();
    else if(sel.size)choose([]);
    else close();
    return
  }
  if(typing){if(e.code=='Enter'&&e.target.tagName=='INPUT')e.target.blur();return}
  if(ctrl&&e.code=='KeyZ'){e.preventDefault();e.shiftKey?redo():undo()}
  else if(ctrl&&e.code=='KeyY'){e.preventDefault();redo()}
  else if(ctrl&&e.code=='KeyF'){e.preventDefault();find.focus()}
  else if((e.code=='Delete'||e.code=='Backspace')&&sel.size){e.preventDefault();drop([...sel])}
},true);
addEventListener('keyup',e=>{if(!box.hidden)e.stopImmediatePropagation()},true);
$('bTree').onclick=$('mTree').onclick=open;
return{open,close,also:L=>ALSO.push(...L),move,place,link,cut,undo,redo,words,read,copy,checks,choose,draw,KEY,el:box,get plan(){return plan},get sel(){return sel},get all(){return ALL}}
})();
