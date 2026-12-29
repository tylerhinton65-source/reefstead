/* ---------- Finding your way in the build list ----------
   Eight big tabs, and a box that finds a piece by name. A tab shows all its short lists below each other, each under a heading, because
   Tyler could not find the corridors when they were behind a second row of tabs. The buttons above them jump to a heading.
   What is in a short list is a line in TABS (base.js, and the files that add to it). A new short list needs its key in GROUPS here.
   `tab`, in base.js, is the short list you are looking at. */
const GROUPS=[
  ['city','City','city'],
  ['base','Base','rooms','join','walls','tall'],
  ['life','Power and air','power','farm'],
  ['dig','Mining','mine'],
  ['town','For your people','bell','town','wash','fun'],
  ['home','Furniture','home','round','sleep','cook','plants','decor','store'],
  ['out','Outside','out','show','monu'],
  ['travel','Travel','travel'],
  ['tools','Tools','tools']
];
// a line picture for each big tab
const TABPIC={
  back:'M14 5l-7 7 7 7',
  city:'M4 20V9l5-3v14M9 20V4h6v16M15 20v-9l5 3v6',
  tools:'M14.5 6.5a4 4 0 0 1 5-2.500l-2.500 2.500.5 2 2 .5 2.500-2.500a4 4 0 0 1-5.500 4.500L8 20l-3.500-3.500 9-9z',
  base:'M4 18v-6a8 8 0 0 1 16 0v6zM9 18v-5h6v5M3 21h18',
  find:'M10.500 17a6.500 6.500 0 1 0 0-13 6.500 6.500 0 0 0 0 13zM15.500 15.500L21 21',
  life:'M13 2L5 13.500h6L9.500 22 19 9.500h-6.500z',
  dig:'M4.500 9.500C8 5 15 3.500 20.500 5.500M12.700 6L4 20.500M12.700 6l3.300 2M4.500 9.500l1 2M20.500 5.500l-1 2',
  town:'M9 11a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7zM2.500 20c0-3.500 2.900-6 6.500-6s6.500 2.500 6.500 6M16 11a3.200 3.200 0 1 0-1-6.200M18 14.400c2.100.7 3.500 2.700 3.500 5.600',
  home:'M5 11V8a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v3M3 13a2 2 0 0 1 4 0v2h10v-2a2 2 0 0 1 4 0v5H3zM6 18v2M18 18v2',
  out:'M12 21V9M8 21h8M9 9h6l-1.200-4.500h-3.600zM5 8L3 7M5 4.500l-1-1.500M19 8l2-1M19 4.500l1-1.500',
  travel:'M6 4h12a2 2 0 0 1 2 2v9a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V6a2 2 0 0 1 2-2zM4 11h16M8 14.500v.01M16 14.500v.01M8 18l-2 3M16 18l2 3'
};
const tabPic=k=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${TABPIC[k]||TABPIC.base}"/></svg>`;
const CATALOG=(()=>{
const last={}; // the short list you had open in each big tab
let find='';
// other words people may type
const ALSO={csofa:'couch round',clong:'couch round',cbench:'seat round',cshelf:'shelf books round',clow:'shelf books round',ckitch:'round cook',cisl:'round stools island',cdesk:'round computer',cbed:'round sleep',cnook:'round sleep',cward:'round closet locker',ctv:'round screen',cplant:'round flowers',cbooth:'round eat table seat',
  domeM:'house room round',domeS:'house room round bedroom',domeL:'house room round glass big',domeF:'food grow round',roomS:'house',roomM:'house',roomL:'house',grand:'skyline glass',round:'skyscraper skyline',long:'skyscraper skyline',wide:'skyscraper skyline terrace',oval:'skyscraper skyline homes flats balcony',twist:'skyscraper skyline',spire:'skyscraper skyline',lift:'lift',hatch:'door',bulkhead:'door',
  turbine:'electricity',solar:'electricity',solarbig:'electricity panels',geo:'electricity vent heat lava volcano',battery:'electricity storage',batbig:'electricity storage',pylon:'electricity cable',oxygen:'air',filter:'drink',farmdome:'food grow',bigdome:'food grow',bedgrow:'food',plot:'food',fishfarm:'food',
  everin:'light relic atlantis',everout:'light street relic atlantis',
  edentree:'plant coral garden babylon',edenpillar:'plant coral garden babylon',edenpot:'plant coral garden babylon',edenbowl:'plant vine garden babylon',
  capout:'light glow cave',gemout:'light glow cave',capin:'light glow cave',axotank:'aquarium pet cave noodle',
  wc:'bathroom',tv:'screen',tank:'aquarium',stop:'train',quay:'submarine',lampf:'light',lampp:'light',lampo:'light',flood:'light',stairs:'steps',found:'floor platform',
  workshop:'goods factory shop stock',maker:'goods workshop factory',depotS:'storage store drone delivery supplies mine ore',depot:'storage store drone delivery supplies mine ore',dorm:'beds sleep',canteen:'eat food',gym:'fitness',cinema:'film',juke:'music',bill:'ad sign',billt:'ad sign'};
for(const t in PIECES)if(PIECES[t].was)ALSO[t]='round dome '+(ALSO[PIECES[t].was]||'');
const shows=k=>solo()?k!='city':!['travel','power','tools','mine'].includes(k);
// a new game only lists the basics (gear.js), and a list without pieces has no button
const seen=k=>MAGPIE.known(k)&&GEAR.lists(k)&&NOOKS.known(k); // hidden plans stay a surprise
const lists=g=>g.slice(2).filter(l=>shows(l)&&(l=='city'||of(l).length));
const group=()=>GROUPS.find(g=>g.includes(tab,2))||GROUPS[1];
const words=s=>s.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
// every word typed must begin a word of the piece's name, its lists, or the extra words above
function search(){
  const q=words(find),hit=new Map;
  for(const g of GROUPS)for(const l of lists(g)){
    if(l=='city')continue;
    for(const k of TABS[l].slice(1)){
      if(!seen(k))continue;
      const name=words(PN(k)),all=[...name,...words(TABS[l][0]+' '+g[1]+' '+(ALSO[k]||''))];
      if(!q.every(w=>all.some(a=>a.startsWith(w))))continue;
      hit.set(k,Math.max(hit.get(k)||0,q.every(w=>name.some(a=>a.startsWith(w)))?2:1))
    }
  }
  return[...hit.keys()].sort((a,b)=>hit.get(b)-hit.get(a))
}
const of=l=>TABS[l].slice(1).filter(seen);
const list=()=>words(find).length?search():of(tab);
// what to show: [short list, its heading, its pieces]
function parts(){
  if(words(find).length)return[['','',search()]];
  const L=lists(group()).map(l=>[l,TABS[l][0],of(l)]).filter(p=>p[2].length);
  if(L.length<2)for(const p of L)p[1]='';
  return L.map(([l,name,K])=>{
    // what you can build comes first. Many locked ones are folded into one row, so a new game looks as simple as it is
    const shut=K.filter(k=>TECH.no(k)),free=K.filter(k=>!shut.includes(k)),fold=shut.length>FOLD&&!opened.has(l);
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
/* the heading of `tab` comes to the front when you pick it, and `tab` follows when you scroll. On a phone the list runs sideways */
let at='',put=[0,0];
const tray=$('tray'),wide=()=>getComputedStyle(tray).display=='grid',heads=()=>[...tray.querySelectorAll('h3')];
function place(){
  if(!tray.offsetParent){at='';return}
  if(at==tab||words(find).length)return;
  at=tab;
  const h=heads().find(h=>h.dataset.l==tab);
  tray.scrollTop=h&&wide()&&h!=heads()[0]?h.offsetTop-6:0;
  tray.scrollLeft=h&&!wide()?h.offsetLeft-6:0;
  put=[tray.scrollLeft,tray.scrollTop];
  marks()
}
tray.addEventListener('scroll',()=>{
  const x=tray.scrollLeft,y=tray.scrollTop,H=heads();
  if(!tray.offsetParent||!H.length||Math.abs(x-put[0])+Math.abs(y-put[1])<3)return;
  put=[-9,-9];
  const g=wide(),end=g?y+tray.clientHeight>tray.scrollHeight-3:x+tray.clientWidth>tray.scrollWidth-3,
    h=end?H[H.length-1]:H.filter(h=>g?h.offsetTop<y+60:h.offsetLeft<x+60).pop()||H[0];
  if(h.dataset.l==tab)return;
  at=tab=h.dataset.l;
  last[group()[0]]=tab;
  marks()
},{passive:true});

const box=document.createElement('label'),inp=document.createElement('input'),chips=$('chips'),empty=document.createElement('p');
box.id='find';
box.innerHTML=tabPic('find');
inp.type='search';
inp.placeholder='Find a piece';
inp.setAttribute('aria-label','Find a piece to build');
inp.autocomplete='off';
inp.maxLength=30;
box.append(inp);
empty.id='nofind';
empty.hidden=true;
empty.textContent='Nothing by that name. Try a shorter word, like "bed" or "light".';
$('tray').before(empty);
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
  if(!k)return info.replaceChildren('Point at a piece to see what it does.');
  const n=document.createElement('b'),t=document.createElement('span');
  n.textContent=PN(k);
  t.textContent=BLURBS[k]||'';
  info.replaceChildren(...(no?[LOCKS.badge()]:[]),n,t);
  if(!no&&!short.length)return;
  const s=document.createElement('em');
  s.textContent=no?no.replace(/^Locked(\.| for now\.)\s*/,''):'You need '+short.map(q=>q.join(' more ')).join(' and ');
  info.append(s)
}
for(const e of['pointerover','focusin'])$('tray').addEventListener(e,ev=>{
  const b=ev.target.closest('button[data-k]');
  if(b&&ev.pointerType!='touch')tell(b.dataset.k)
});
tell('');
inp.oninput=()=>{
  find=inp.value;
  $('tray').scrollLeft=$('tray').scrollTop=0;
  marks();
  drawParts()
};
// typing is for the box, not for the game. Escape empties it first, then leaves it
inp.onkeydown=e=>{
  e.stopPropagation();
  if(e.code=='Enter'){const b=$('tray').querySelector('button');if(find&&b){inp.blur();b.click()}}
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
  last[group()[0]]=k;
  find=inp.value='';
  inp.blur();
  at='';
  drawTray()
}
let tabsL=[],chipsL=[],tabsFor='';
function marks(){
  const on=!words(find).length;
  for(const[b,g]of tabsL){
    const v=on&&g==group();
    b.classList.toggle('on',v);
    b.setAttribute('aria-pressed',v)
  }
  for(const[b,k]of chipsL){
    b.classList.toggle('on',on&&k==tab);
    b.setAttribute('aria-pressed',on&&k==tab)
  }
  // on a phone both rows run sideways: keep the chosen one in sight
  for(const e of[$('tabs'),chips]){
    const b=e.querySelector('.on');
    if(b&&e.scrollWidth>e.clientWidth+2)e.scrollLeft=b.offsetLeft-(e.clientWidth-b.offsetWidth)/2
  }
}
let shown='';
function draw(){
  const e=$('tabs');
  e.hidden=chips.hidden=!D.on;
  $('fixrow').hidden=true;
  if(!D.on&&tab!='city')tab='city';
  if(D.on&&tab=='city'&&solo())tab='rooms';
  if(!D.on||!D.menu){
    find=inp.value='';
    opened.clear();
    tell('')
  }
  if(!D.on)none(false);
  const g=group(),L=lists(g),sig=[D.on,solo(),g[0],GEAR.open].join();
  if(sig!=shown){
    // only made again when it changes, so the box keeps what you are typing
    const mode=solo()+'/'+GEAR.open;
    if(!tabsL.length||tabsFor!=mode){
      tabsFor=mode;
      const back=document.createElement('button');
      back.className='back';
      back.innerHTML=tabPic('back');
      back.append('Back');
      back.title='Or right click';
      back.onclick=()=>TOOLBAR.leave();
      tabsL=GROUPS.filter(g=>lists(g).length).map(g=>{
        const b=document.createElement('button');
        b.innerHTML=tabPic(g[0]);
        b.append(g[1]);
        b.onclick=()=>go(last[g[0]]||lists(g)[0]);
        return[b,g]
      });
      e.replaceChildren(back,...tabsL.map(t=>t[0]),box)
    }
    chipsL=L.length<2?[]:L.map(k=>{
      const b=document.createElement('button');
      b.textContent=TABS[k][0];
      b.onclick=()=>go(k);
      return[b,k]
    });
    chips.replaceChildren(...chipsL.map(t=>t[0]));
    shown=sig
  }
  marks()
}
function none(v){empty.hidden=!v}
return{draw,tell,folded,list,parts,place,none,go,search:s=>{find=inp.value=s;return list()}}
})();
