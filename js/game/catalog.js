/* ---------- The build menu: picture shelves ----------
   Tyler picked this look on Dec 29 2026 ("picture shelves"): one page of picture cards, one for each kind of thing, and a click opens
   the shelf with its pieces. Above them a box that finds anything by name, the pieces you starred, and what you used lately.
   What is in a short list is a line in TABS (base.js, and the files that add to it). GROUPS says which shelf each list is on, and a new
   list needs its key there. `tab`, in base.js, is the short list you are looking at. The look is css/build.css. */
// the long list of things for bars, shops and fun, split up. What nobody gave a place goes with the bars
{
  const PUT={
    canteen:['In a canteen','ltable','food1','food7'],
    bars:['Bars and snacks'],
    shop:['Shops','shclo','shgift','shflo','clothes1','clothes7','books1','books7','flowers1','flowers7'],
    gym:['Gym','tread','dumb','pbag'],
    pool:['Swimming pool','pool','upool','lounge','hottub','cabana','parasol','guard','floats','wet1','wet7'],
    film:['Movie theater','cscreen','cbig','cseats','popc','cposter','pwall','pframe','ropes','carpet','ticket','reels']
  },LIVING=['borne','rugstar'],has=Object.values(PUT).flat();
  for(const id of TABS.fun.slice(1))if(LIVING.includes(id))TABS.home.push(id);else if(!has.includes(id))PUT.bars.push(id);
  delete TABS.fun; // the whole list stays in VENUES.TABS.fun
  Object.assign(TABS,PUT);
  TABS.air=['Life support','oxygen','filter','tidefilter','heater','heatbig','aid'];
  TABS.farm=['Farming',...TABS.farm.slice(1).filter(id=>!TABS.air.includes(id))]
}
const GROUPS=[
  ['city','City','city'],
  ['rooms','Rooms','rooms'],
  ['join','Corridors, doors, windows','join','walls'],
  ['tall','Towers','tall'],
  ['power','Power and air','power','air'],
  // Tyler, Jan 2 2027: mining goes with food, "mining and travel isnt the right combo"
  ['farm','Mining and food','mine','farm'],
  ['go','Travel and arrivals','travel','bell'],
  ['town','Ready-made rooms','town'],
  ['home','Living room','home','round'],
  ['sleep','Bedroom','sleep','roundbed'],
  ['cook','Kitchen','cook','roundcook','canteen'],
  ['wash','Bathroom','wash'],
  ['shop','Bar and shops','bars','shop'],
  ['swim','Gym and pool','gym','pool'],
  ['film','Movie theater','film'],
  ['plants','Plants','plants'],
  ['decor','Walls, floors, art','decor'],
  ['small','Small things','shelve','small','cozy','play'],
  ['store','Storage and tools','store','tools'],
  ['out','Outside','out','show','monu']
];
// the shelves under the first title. The rest are furniture and placeables
const BASE=new Set(['city','rooms','join','tall','power','farm','go','town']);
// the three pieces on each card, the middle one in front. Pieces you can't see yet are left out, and others from the shelf step in
const FACES={
  rooms:'domeC domeL depot',join:'hall bridge pano',tall:'spire round twist',power:'geo solar oxygen',farm:'plotsq mine seaplot',go:'pad stop quay',
  town:'barR swimR cinemaR',home:'lampf sofal tv',sleep:'nights twin desk',cook:'kfrid kisl kstove',wash:'wc shower basin',shop:'flowers1 shclo barc',
  swim:'tread upool cabana',film:'ticket cscreen popc',plants:'palm monst cactus',decor:'artw paint keeps',small:'t_duck t_vase t_bottle',store:'rackiron cart maker',out:'gbed edentree bill'
};
const TABPIC={
  back:'M14 5l-7 7 7 7',
  shut:'M6 6l12 12M18 6L6 18',
  find:'M10.500 17a6.500 6.500 0 1 0 0-13 6.500 6.500 0 0 0 0 13zM15.500 15.500L21 21'
};
const tabPic=k=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${TABPIC[k]}"/></svg>`;
const CATALOG=(()=>{
let find='',front=true; // front: the page with a card for each shelf
// other words people may type
const ALSO={fountain1:'drink thirst tap',kfrid:'refrigerator cold food storage',ckfrid:'refrigerator cold food storage',
t_books:'read',t_row:'read library',t_globe:'world map office',t_scope:'telescope',t_type:'office write',t_scan:'office',t_mug:'office jerry coffee',t_jelly:'office joke',t_lamp:'light',t_vase:'flower plant',t_cacti:'cactus plant',t_bonsai:'plant',t_shelf:'bookshelf empty',t_ledges:'bookshelf empty',t_case:'bookshelf shelves empty',t_side:'empty cabinet dresser',t_plinth:'pedestal column empty',t_low:'coffee table empty',t_round:'side table empty night stand',
paint:'color colour wallpaper wood tiles carpet marble lighting lamp mood decorate',csofa:'couch round',clong:'couch round',cbench:'seat round',cshelf:'shelf books round',clow:'shelf books round',ckitch:'round cook',cisl:'round stools island',cdesk:'round computer',cbed:'round sleep',cnook:'round sleep',cward:'round closet locker',ctv:'round screen',cplant:'round flowers',cbooth:'round eat table seat',
  domeM:'house room round',domeC:'house room round medium',domeS:'house room round bedroom',domeL:'house room round glass big',domeF:'food grow round',roomS:'house',roomM:'house',roomL:'house',grand:'skyline glass',round:'skyscraper skyline',long:'skyscraper skyline',wide:'skyscraper skyline terrace',oval:'skyscraper skyline homes flats balcony',twist:'skyscraper skyline',spire:'skyscraper skyline',lift:'lift',hatch:'door',bulkhead:'door',
  heater:'warm warmth heating stove radiator cold',heatbig:'warm warmth heating stove radiator cold',aid:'health medicine doctor bandage kit heal',
  turbine:'electricity',solar:'electricity',solarbig:'electricity panels',geo:'electricity vent heat lava volcano',battery:'electricity storage',batbig:'electricity storage',pylon:'electricity cable',oxygen:'air',filter:'drink',tidefilter:'drink pump tank outside',farmdome:'food grow',bigdome:'food grow',bedgrow:'food plot',plotq:'food grow bed round',plotsq:'food grow bed',potgrow:'food grow flower',seaplot:'food grow plot outside bell',fishfarm:'food',trap:'food fish fishing bait net',
  ksink:'water drink tap kitchen',cksink:'water drink tap kitchen round',foodbox:'food store crate farm kitchen',ftree:'food grow orange apple',
  everin:'light relic atlantis',everout:'light street relic atlantis',
  edentree:'plant coral garden babylon',edenpillar:'plant coral garden babylon',edenpot:'plant coral garden babylon',edenbowl:'plant vine garden babylon',
  capout:'light glow cave',gemout:'light glow cave',capin:'light glow cave',axotank:'aquarium pet cave noodle',
  silker:'kelp mine drone cargo',wc:'bathroom',tv:'screen',tank:'aquarium',stop:'train',quay:'submarine',lampf:'light',lampp:'light',lampo:'light',flood:'light',stairs:'steps',found:'floor platform',
  workshop:'goods factory shop stock',maker:'goods workshop factory',depotS:'storage store drone delivery supplies mine ore',depot:'storage store drone delivery supplies mine ore',dorm:'beds sleep',canteen:'eat food',gym:'fitness',cinema:'film',juke:'music',bill:'ad sign',billt:'ad sign'};
for(const t in PIECES)if(PIECES[t].was)ALSO[t]='round dome '+(ALSO[PIECES[t].was]||'');
const shows=k=>solo()?k!='city':!['travel','power','air','tools','mine'].includes(k);
// a new game only lists the basics (gear.js), and a list without pieces is not there. What needs a hidden plan shows once it is found (nooks.js)
const seen=k=>MAGPIE.known(k)&&NOOKS.known(k)&&GEAR.lists(k);
const of=l=>TABS[l].slice(1).filter(seen);
const lists=g=>g.slice(2).filter(l=>shows(l)&&(l=='city'||of(l).length));
const group=()=>GROUPS.find(g=>g.includes(tab,2))||GROUPS[1];
const words=s=>s.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
// every word typed must begin a word of the piece's name, its lists, or the extra words above
function search(){
  const q=words(find),hit=new Map;
  for(const g of GROUPS)for(const l of lists(g)){
    if(l=='city')continue;
    for(const k of of(l)){
      const name=words(PN(k)),all=[...name,...words(TABS[l][0]+' '+g[1]+' '+(ALSO[k]||''))];
      if(!q.every(w=>all.some(a=>a.startsWith(w))))continue;
      hit.set(k,Math.max(hit.get(k)||0,q.every(w=>name.some(a=>a.startsWith(w)))?2:1))
    }
  }
  return[...hit.keys()].sort((a,b)=>hit.get(b)-hit.get(a))
}
const list=()=>words(find).length?search():of(tab);
// what to show: [short list, its heading, its pieces, the locked ones folded away]
function parts(){
  if(words(find).length)return[['','',search()]];
  const L=lists(group()).map(l=>[l,TABS[l][0],of(l)]);
  if(L.length<2)for(const p of L)p[1]='';
  return L.map(([l,name,K])=>{
    // what you can build comes first. Many locked ones are folded into one row, so a new game looks as simple as it is
    const shut=K.filter(k=>TECH.no(k)),free=K.filter(k=>!shut.includes(k)),fold=free.length&&shut.length>FOLD&&!opened.has(l);
    return[l,name,fold?free:[...free,...shut],fold?shut:[]]
  })
}
const FOLD=2,opened=new Set; // the lists where you asked to see the locked ones
function folded(l,K){
  const b=document.createElement('button'),t=document.createElement('b'),pics=document.createElement('span');
  b.className='fold';
  t.textContent=`${K.length} more to unlock`;
  pics.className='peek';
  for(const k of K.slice(0,9)){
    const i=new Image;
    i.dataset.t=k;
    i.alt='';
    if(thumb[k])i.src=thumb[k];else picture(k);
    pics.append(i)
  }
  b.append(LOCKS.badge(),t,pics);
  b.setAttribute('aria-label',`${K.length} locked pieces. Show them`);
  b.onclick=()=>{opened.add(l);drawParts()};
  return b
}

/* ---- your stars, and what you used lately ---- kept on this device, for every game */
const KEEP_AT='reefstead-build',MOST=12;
let mine={star:[],used:[]};
try{
  const q=JSON.parse(localStorage.getItem(KEEP_AT));
  for(const k in mine)if(q&&Array.isArray(q[k]))mine[k]=q[k].filter(id=>typeof id=='string').slice(0,k=='used'?MOST:60)
}catch(e){}
const keep=()=>{try{localStorage.setItem(KEEP_AT,JSON.stringify(mine))}catch(e){}};
const real=k=>GROUPS.some(g=>g.slice(2).some(l=>TABS[l].indexOf(k)>0))&&seen(k)&&!TECH.no(k);
function used(k){
  if(k=='auto'||k=='paint'||k=='multi'||mine.used[0]==k)return;
  mine.used=[k,...mine.used.filter(q=>q!=k)].slice(0,MOST);
  keep()
}
function star(k){
  mine.star=mine.star.includes(k)?mine.star.filter(q=>q!=k):[...mine.star,k];
  keep();
  SOUND.play('switch');
  for(const s of tray.querySelectorAll('.star'))if(s.dataset.s==k)dress(s,k);
  quick()
}
function dress(s,k){
  const on=mine.star.includes(k);
  s.classList.toggle('on',on);
  s.title=on?'Take it out of your favorites (F)':'Keep it with your favorites (F)'
}
// the star in the corner of a piece
function starOf(k){
  const s=document.createElement('span');
  s.className='star';
  s.dataset.s=k;
  s.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.200l2.700 5.600 6.100.8-4.500 4.300 1.100 6.100-5.400-3-5.400 3 1.100-6.100-4.500-4.300 6.100-.8z"/></svg>';
  s.onclick=e=>{e.stopPropagation();star(k)};
  dress(s,k);
  return s
}
function face(k){
  const i=new Image;
  i.dataset.t=k;
  i.alt='';
  if(thumb[k])i.src=thumb[k];else if(!TYPES[k])picture(k);
  return i
}
let quickFor='';
function quick(){
  const q=$('quick'),S=mine.star.filter(real).slice(0,8),U=mine.used.filter(k=>real(k)&&!S.includes(k)).slice(0,6),sig=S+'/'+U;
  if(sig==quickFor)return;
  quickFor=sig;
  const row=(name,L)=>{
    const t=document.createElement('b');
    t.textContent=name;
    return[t,...L.map(k=>{
      const b=document.createElement('button');
      b.dataset.k=k;
      b.title=PN(k);
      b.setAttribute('aria-label',PN(k));
      b.append(face(k));
      b.onclick=()=>pickPiece(k);
      return b
    })]
  };
  q.replaceChildren(...(S.length?row('Favorites',S):[]),...(U.length?row('Used lately',U):[]))
}

/* ---- the first page ---- */
const tray=$('tray');
let cardsFor='';
function cards(){
  const L=GROUPS.filter(g=>g[0]!='city'&&lists(g).length).map(g=>{
    const K=[...new Set(lists(g).flatMap(of))],free=K.filter(k=>!TECH.no(k)),want=K.some(k=>GUIDE.wants(k)),
      first=(FACES[g[0]]||'').split(' ').filter(k=>K.includes(k)),pics=[...new Set([...first,...free,...K])].filter(k=>k!='auto').slice(0,3);
    return{g,n:K.filter(k=>k!='auto'&&k!='paint').length,free:free.filter(k=>k!='auto'&&k!='paint').length,want,pics}
  }),sig=L.map(q=>[q.g[0],q.n,q.free,q.want,q.pics].join()).join('|');
  if(sig==cardsFor&&tray.querySelector('.shelf'))return;
  cardsFor=sig;
  const card=({g,n,free,want,pics})=>{
    const b=document.createElement('button'),p=document.createElement('span'),t=document.createElement('b'),s=document.createElement('small');
    b.className='shelf'+(want?' want':'')+(free?'':' shut');
    b.dataset.g=g[0];
    p.className='pics n'+pics.length;
    p.append(...pics.map(face));
    t.textContent=g[1];
    s.textContent=!free?`${n} to unlock`:free<n?`${free} of ${n} open`:n==1?'1 piece':n+' pieces';
    b.append(p,t,s);
    if(!free)b.append(LOCKS.badge());
    b.onclick=()=>go((lists(g).find(l=>of(l).some(k=>GUIDE.wants(k)))||lists(g)[0]));
    return b
  };
  // two titles (Tyler, Dec 30 2026), and as many cards in a row as gives the fewest rows
  const parts=[['Base',L.filter(q=>BASE.has(q.g[0]))],['Furniture and placeables',L.filter(q=>!BASE.has(q.g[0]))]].filter(q=>q[1].length),
    rows=n=>parts.reduce((a,q)=>a+Math.ceil(q[1].length/n),0);
  let n=7;
  while(n>3&&rows(n-1)==rows(n))n--;
  tray.style.setProperty('--n',n);
  tray.replaceChildren(...parts.flatMap(([t,L])=>{
    const h=document.createElement('h3'),d=document.createElement('div');
    h.textContent=t;
    d.className='cards';
    d.style.setProperty('--r',Math.ceil(L.length/n));
    d.style.setProperty('--r3',Math.ceil(L.length/3));
    d.append(...L.map(card));
    return[h,d]
  }))
}
/* the heading of `tab` comes to the front when it is not the first of its shelf */
let at='';
const heads=()=>[...tray.querySelectorAll('h3')];
function place(){
  if(!tray.offsetParent){at='';return}
  if(front||at==tab||words(find).length)return;
  at=tab;
  const h=heads().find(h=>h.dataset.l==tab);
  tray.scrollTop=h&&h!=heads()[0]?h.offsetTop-6:0
}

/* ---- the row on top ---- */
const box=document.createElement('label'),inp=document.createElement('input'),empty=document.createElement('p'),backB=document.createElement('button'),title=document.createElement('h2');
box.id='find';
box.innerHTML=tabPic('find');
inp.type='search';
inp.placeholder='Find anything';
inp.setAttribute('aria-label','Find a piece to build');
inp.autocomplete='off';
inp.maxLength=30;
box.append(inp);
backB.className='back';
backB.title='Or right click';
backB.onclick=()=>TOOLBAR.leave();
$('tabs').append(backB,title,box,$('quick'),$('fixrow'));
empty.id='nofind';
empty.hidden=true;
empty.textContent='Nothing by that name. Try a shorter word, like "bed" or "light".';
tray.before(empty);
const IDLE=()=>front&&!words(find).length?'':GUIDE.shelf()&&of(tab).some(k=>GUIDE.wants(k))?'Pick the one that glows.':coarse?'Tap the star to keep a piece with your favorites.':'Point at a piece to see what it does. F keeps it with your favorites.';
/* the line under the list: what the piece you point at does, and what it still needs. On a phone it only shows for a locked one you tap */
const info=document.createElement('div');
info.id='info';
info.setAttribute('role','status');
$('tray').after(info);
let told='';
function tell(k,tapped){
  const no=k&&TECH.no(k),short=k&&G.story&&!G.dev&&!no&&COST[k]&&!NEEDS.has(k)?RK.map((q,j)=>[COST[k][j]-G.res[q],RN[q].toLowerCase()]).filter(q=>q[0]>0):[],
    key=[k,no,tapped,short].join();
  if(tapped&&no){
    SOUND.play('map');
    info.classList.remove('nudge');
    void info.offsetWidth;
    info.classList.add('nudge')
  }
  if(key==told)return;
  told=key;
  info.classList.toggle('tap',!!(tapped&&no));
  info.classList.toggle('shut',!!no);
  if(!k)return info.replaceChildren(IDLE());
  const n=document.createElement('b'),t=document.createElement('span');
  n.textContent=PN(k);
  t.textContent=BLURBS[k]||BLURBS[PIECES[k]?.was]||''; // a furnished dome says what its square room said
  info.replaceChildren(...(no?[LOCKS.badge()]:[]),n,t);
  if(!no&&!short.length)return;
  const s=document.createElement('em');
  s.textContent=no?no.replace(/^Locked(\.| for now\.)\s*/,''):'You need '+short.map(q=>q.join(' more ')).join(' and ');
  info.append(s)
}
let hot='';
for(const e of['pointerover','focusin'])tray.addEventListener(e,ev=>{
  const b=ev.target.closest('button[data-k]');
  hot=b?b.dataset.k:'';
  if(b&&ev.pointerType!='touch')tell(b.dataset.k)
});
tray.addEventListener('pointerleave',()=>hot='');
addEventListener('keydown',e=>{
  if(e.code!='KeyF'||e.repeat||e.ctrlKey||e.metaKey||/INPUT|TEXTAREA/.test(e.target.tagName)||!D.on||!D.menu||menuUp||!hot||hot=='auto'||hot=='paint'||TECH.no(hot))return;
  star(hot)
});
// a click beside the menu closes it, like a click on the sea
const shade=document.createElement('div');
shade.id='dim';
$('dock').before(shade);
shade.onclick=()=>TOOLBAR.list(false);

inp.oninput=()=>{
  find=inp.value;
  tray.scrollTop=0;
  told=null;
  tell('');
  drawTray()
};
// typing is for the box, not for the game. Escape empties it first, then leaves it
inp.onkeydown=e=>{
  e.stopPropagation();
  if(e.code=='Enter'){const b=tray.querySelector('button[data-k]');if(find&&b){inp.blur();b.click()}}
  if(e.code!='Escape')return;
  e.preventDefault();
  find?clear():inp.blur()
};
inp.onkeyup=e=>e.stopPropagation();
function clear(){
  inp.value=at='';
  inp.oninput()
}
function go(k){
  tab=k;
  front=false;
  find=inp.value='';
  inp.blur();
  at=hot='';
  tray.scrollTop=0;
  told=null;
  tell('');
  drawTray()
}
// the shelf a piece stands on, with the piece in sight
function show(k){
  const g=GROUPS.find(g=>lists(g).some(l=>of(l).includes(k)));
  if(!g)return home();
  go(lists(g).find(l=>of(l).includes(k)));
  tray.querySelector(`[data-k=${k}]`)?.scrollIntoView({block:'center'});
  tell(k)
}
function home(){
  front=true;
  find=inp.value='';
  at=hot='';
  tray.scrollTop=0;
  told=null;
  tell('');
  drawTray()
}
// one step back inside the menu: from what you typed, or from a shelf, to the first page. False when that is where you are
function up(){
  if(front&&!words(find).length)return false;
  home();
  return true
}
function draw(){
  $('tabs').hidden=!D.on;
  $('fixrow').hidden=true;
  if(!D.on&&tab!='city')tab='city';
  if(D.on&&tab=='city'&&solo())tab='rooms';
  if(!D.on||!D.menu){
    find=inp.value='';
    opened.clear();
    tell('')
  }
  if(!D.on){
    tray.classList.remove('front'); // it squeezed the pieces of the view from above into empty bars
    return none(false)
  }
  const typed=words(find).length;
  const out=front&&!typed;
  if(backB.dataset.out!=+out){
    backB.dataset.out=+out;
    backB.innerHTML=tabPic(out?'shut':'back');
    backB.append(out?'Close':'Back')
  }
  title.textContent=typed?'Found':front?'Build':group()[1];
  tray.classList.toggle('front',front&&!typed);
  $('build').classList.toggle('deep',!front||!!typed);
  quick()
}
function none(v){empty.hidden=!v}
return{face,faces:Object.values(FACES).join(' ').split(' '),draw,tell,folded,list,parts,place,none,go,show,home,up,cards,used,starOf,star,get front(){return front&&!words(find).length},get stars(){return mine.star},search:s=>{find=inp.value=s;return list()}}
})();
