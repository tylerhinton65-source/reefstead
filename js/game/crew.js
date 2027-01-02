/* ---------- Your people and your base on one page: the gauges (supply.js), who does what, everybody's face, and how happy they are (morale.js) ----------
   How it looks is in css/crew.css.
   Opens with T or the button at the side once they have moved in, and before that when somebody asks to come (guests.js). The jobs and the rules are in colony.js. */
const CREW=(()=>{
let open=false,wait=0,asked='',guests=null,rows=[],who=[],spare=null,num1=null,num2=null;
const MANY=12; // more people than this get smaller faces
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const box=el('div');
box.id='crew';
box.hidden=true;
box.setAttribute('role','dialog');
box.setAttribute('aria-label','Your people');
document.body.append(box);
const btn=el('button','ico');
btn.id='bCrew';
btn.hidden=true;
btn.setAttribute('aria-label','Your people and their jobs');
btn.innerHTML='<svg viewBox="0 0 24 24"><path d="M9 11.500a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7zM2.500 20c0-3.500 2.900-6 6.500-6s6.500 2.500 6.500 6M16 11.300a3.200 3.200 0 1 0-1-6.200M18 14.400c2.100.7 3.500 2.700 3.500 5.600"/></svg>';
btn.onclick=()=>{toggle();btn.blur()};
$('side').append(btn);

/* ---- small pictures: CREW.icon('bed') ---- */
const ICONS={
  bed:'<path d="M3 20v-6h18v6M3 14V6M6 14v-4h6v4M3 17h18"/>',
  clean:'<path d="M5 20V7a3 3 0 0 1 6 0M8 9h6M9 12.500v.500M12 12.500v.500M9 16.500v.500M12 16.500v.500M15 12.500v.500M15 16.500v.500"/>',
  fun:'<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M10 9.500v5l4.500-2.500z"/>',
  table:'<path d="M6 11v9M4 4v4a2 2 0 0 0 4 0V4M6 4v7M17 4c-2 1-3 4-3 7h3v9z"/>',
  farm:'<path d="M12 21v-9M12 14c0-4-3-6-7-6 0 4 3 6 7 6zM12 12c0-4 3-6 7-6 0 4-3 6-7 6z"/>',
  mine:'<path d="M5 20 15.500 8.500M7 5.500c5-2 10 1 12 7"/>',
  dig:'<path d="M12 4l7 5-3 10H8L5 9zM5 9h14M12 4 9.500 9 12 19l2.500-10z"/>',
  goods:'<path d="M4 20V9l5 3.500V9l5 3.500V9l6 3.500V20zM8 16.500h2M14 16.500h2"/>',
  shop:'<path d="M5 9h14l-1 11H6zM9 9V7a3 3 0 0 1 6 0v2"/>',
  air:'<path d="M3 9h11a3 3 0 1 0-3-3M3 13h15a3 3 0 1 1-3 3M3 17h7"/>',
  power:'<path d="M13 3 5 13.500h6L10.500 21 19 10h-6.500z"/>',
  water:'<path d="M12 3.500c4 4.500 6 7.500 6 10.500a6 6 0 0 1-12 0c0-3 2-6 6-10.500zM9 14.500a3 3 0 0 0 2.500 2.800"/>',
  food:'<path d="M4 12h16a8 8 0 0 1-5 7.400V20H9v-.600A8 8 0 0 1 4 12zM9 8.500c-1.200-1.500 1.200-2.500 0-4M14 8.500c-1.200-1.500 1.200-2.500 0-4"/>',
  help:'<path d="M9 11a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7zM2.500 20c0-3.500 2.900-6 6.500-6s6.500 2.500 6.500 6M18.500 8v6M15.500 11h6"/>',
  cinema:'<path d="M3 10h18v10H3zM3 10l1-4 16-2 .500 3L4 10M9 5.500l2 3.500M14 5l2 3.500"/>',
  swim:'<path d="M3 18.500c2 0 2.500-1.500 4.500-1.500s2.500 1.500 4.500 1.500 2.500-1.500 4.500-1.500 2.500 1.500 4.500 1.500M8 14V6a2 2 0 0 1 4 0M15 14V6a2 2 0 0 1 4 0M8 10h7"/>',
  bar:'<path d="M5 5h14l-7 8zM12 13v7M8 20h8"/>',
  shops:'<path d="M5 9h14l-1 11H6zM9 9V7a3 3 0 0 1 6 0v2"/>',
  gym:'<path d="M3 10v4M6 7v10M18 7v10M21 10v4M6 12h12"/>',
  tv:'<rect x="3" y="5" width="18" height="12" rx="2"/><path d="M8 20.500h8"/>',
  tank:'<path d="M3 12c3-5 9-5 13 0-4 5-10 5-13 0zM16 12l5-3.500v7zM7 11v.500"/>',
  plantp:'<path d="M8 20h8l1-6H7zM12 14V8M12 10c0-3-2-5-5-5 0 3 2 5 5 5zM12 9c0-3 2-4 5-4 0 3-2 4-5 4z"/>',
  monuments:'<path d="M12 3l3 14H9zM6 20.500h12"/>',
  star:'<path d="M12 4l2.400 5 5.600.700-4 4 1 5.600-5-2.700-5 2.700 1-5.600-4-4 5.600-.700z"/>',
  news:'<path d="M4 5h16v11H11l-4 4v-4H4zM8 9h8M8 12h5"/>'
};
const icon=k=>{
  const d=el('div');
  d.innerHTML=`<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${ICONS[k]||ICONS.star}</svg>`;
  return d.firstChild
};

/* ---- hint(element, words): what it means, while the mouse is on it, or after a tap. `words` is asked each time ---- */
const bub=el('div');
let over=null;
bub.id='crewHint';
bub.hidden=true;
document.body.append(bub);
function tell(e,words){
  const t=e?words():'';
  over=t?e:null;
  bub.hidden=!t;
  if(!t)return;
  bub.textContent=t;
  bub.style.left=0;
  const r=e.getBoundingClientRect(),w=bub.offsetWidth,h=bub.offsetHeight,up=r.bottom+h+10>innerHeight;
  bub.style.left=clamp(r.left+r.width/2-w/2,10,Math.max(10,innerWidth-w-10))+'px';
  bub.style.top=(up?r.top-h-7:r.bottom+7)+'px'
}
function hint(e,words,tap=true){
  e.dataset.h='';
  e.addEventListener('pointerenter',q=>q.pointerType=='mouse'&&tell(e,words));
  e.addEventListener('pointerleave',q=>q.pointerType=='mouse'&&tell());
  if(tap)e.addEventListener('click',q=>{if(!q.target.closest('button'))tell(over==e&&lastPtr!='mouse'?null:e,words)});
  return e
}

/* ---- who does what: each job is a share of everybody (colony.js). Ore comes last, because there is plenty of it (Tyler, Jan 2 2027).
   A job with `quiet` only shows while somebody has it ---- */
const ORDER=['farm','shop','goods'],LAST=['dig','mine'],rank=j=>ORDER.includes(j.id)?ORDER.indexOf(j.id):LAST.includes(j.id)?90+LAST.indexOf(j.id):50;
const TINT={farm:'#8fe3a0',shop:'#f2cf86',goods:'#f0a37e',dig:'#6fd3e6',mine:'#a9b8bd'};
let strip=null,later=null;
function jobs(){
  const box=el('section','jobs well'),top=el('header');
  top.append(el('h3','','Who does what'));
  strip=el('div','strip');
  const L=el('div','rows');
  rows=[...COLONY.JOBS].sort((a,b)=>rank(a)-rank(b)).map(j=>{
    const r=el('div','job'),name=el('b','',j.n),now=el('small'),less=el('button','','−'),n=el('output'),more=el('button','','+'),who=el('span','who'),
      bit=el('i'),q={j,r,n,now,who,less,more,bit,why:''};
    r.dataset.job=j.id;
    r.style.setProperty('--c',TINT[j.id]||'#c9b6f0');
    bit.style.setProperty('--c',TINT[j.id]||'#c9b6f0');
    less.setAttribute('aria-label',`Fewer: ${j.n}`);
    more.setAttribute('aria-label',`More: ${j.n}`);
    less.onclick=()=>set(j,-1);
    more.onclick=()=>set(j,1);
    bit.append(icon(j.id));
    strip.append(bit);
    r.append(icon(j.id),name,now,less,n,more,who);
    L.append(hint(r,()=>q.why));
    return q
  });
  const r=el('div','job rest'),n=el('output'),w=el('span','who'),bit=el('i','rest');
  bit.append(icon('help'));
  strip.append(bit);
  r.append(icon('help'),el('b','','Helping out'),el('small','','Whatever needs doing most'),n,w);
  L.append(hint(r,()=>'Everyone without a job helps where it matters most: planting, picking, minding a shop.'));
  spare={n,w,bit};
  later=el('p','later');
  box.append(top,strip,L,later);
  return box
}
function build(){
  const many=COLONY.L.length>MANY,card=el('div','metal'),head=el('div','plate'),body=el('div','body'),every=el('section','all well'),
    x=el('button','x','Close'),names=el('ul',many?'folk many':'folk');
  tell();
  x.onclick=()=>toggle(false);
  num1=el('span','count');
  const h2=el('h2','','Your people ');
  h2.append(num1);
  head.append(h2,x);
  guests=GUESTS.panel();
  asked=GUESTS.state();
  rows=[];
  who=[];
  card.append(head,body);
  body.addEventListener('scroll',()=>tell());
  // nobody lives here yet: only the ones who ask
  if(!COLONY.here){
    card.classList.add('few');
    body.append(guests);
    return box.replaceChildren(card)
  }
  const top=el('h3','','Everybody '),num=el('span','count');
  top.append(num);
  num2=num;
  who=COLONY.L.map(c=>{
    const li=el('li'),b=el('button','who'),ring=el('div','ring face'),face=el('u','',c.w.n[0]),d=many?null:el('small');
    b.onclick=()=>{tell();STORIES.page(c)};
    ring.append(face);
    b.append(ring,c.w.n);
    if(d)b.append(d);
    hint(b,()=>`${COLONY.doing(c)}. Wellbeing ${TOWN.score(c)} of 100. ${TOWN.wants(c)}`,false);
    li.append(b);
    names.append(li);
    return{c,b,d,ring,face,pic:false}
  });
  every.append(top,names);
  body.append(guests,SUPPLY.panel(),jobs(),every,MORALE.panel());
  box.replaceChildren(card)
}
function set(j,n){
  if(!COLONY.shift(j.id,n))return;
  SOUND.play('map');
  save();
  draw()
}
const put=(e,x)=>{if(e.textContent!==String(x))e.textContent=x};
const people=n=>n?n==1?'1 person':n+' people':'nobody';
function draw(){
  // people who ask, made again only when something changed
  const g=GUESTS.state();
  if(g!=asked){
    asked=g;
    const p=GUESTS.panel();
    guests.replaceWith(p);
    guests=p
  }
  if(!COLONY.here)return;
  const f=COLONY.spare(),wait=[];
  for(const q of rows){
    const{j,n,less,more,bit}=q,v=COLONY.want[j.id]||0,p=COLONY.part(j.id),room=j.room(),none=!room&&!!j.none;
    put(n,Math.round(p*100)+'%');
    put(q.who,people(v));
    put(q.now,none?'Nothing to do yet':v>room?`Only work for ${room}`:j.now||'');
    q.why=none?j.none:v>room?`There is only work for ${room} here. The rest help elsewhere.`:j.t;
    q.r.classList.toggle('no',!v);
    // a job there is no place for yet stays out of the way, unless somebody still has it
    const gone=!v&&!p&&(none||!!j.quiet);
    if(q.r.hidden!=gone)q.r.hidden=gone;
    if(none&&gone)wait.push(j.id);
    less.disabled=!p;
    more.disabled=f<.001||none;
    bit.hidden=!v;
    bit.style.flexGrow=v
  }
  const free=COLONY.free();
  put(spare.n,Math.round(f*100)+'%');
  put(spare.w,people(free));
  spare.bit.hidden=!free;
  spare.bit.style.flexGrow=free;
  const W=[wait.includes('farm')&&'grow plots',wait.includes('shop')&&'a shop',wait.includes('goods')&&'a workshop'].filter(Boolean);
  put(later,W.length?`More jobs come with ${W.join(W.length>2?', ':' and ').replace(/, ([^,]*)$/,' and $1')}.`:'');
  later.hidden=!W.length;
  put(num1,COLONY.L.length);
  put(num2,COLONY.L.length);
  SUPPLY.draw();
  MORALE.draw();
  // one picture at a time: each has to be taken first
  const w=who.find(q=>!q.pic&&STORIES.face(q.c));
  if(w){
    const i=el('img');
    i.src=STORIES.face(w.c);
    i.alt='';
    w.pic=true;
    w.face.replaceChildren(i)
  }
  for(const{c,b,d,ring}of who){
    const v=TOWN.score(c),k='ring face'+(v<45?' low':v<70?' mid':''),a=`${c.w.n}, wellbeing ${v} of 100`;
    if(ring.className!=k)ring.className=k;
    if(b.getAttribute('aria-label')!=a){
      b.setAttribute('aria-label',a);
      ring.style.setProperty('--w',v+'%')
    }
    if(d)put(d,COLONY.doing(c))
  }
}
// somebody lives here, or wants to
const any=()=>!!(COLONY.here||GUESTS.busy);
function toggle(v=!open){
  if(v&&!any())return;
  const was=open;
  open=v;
  box.hidden=!v;
  STORIES.shut();
  tell();
  if(!v){
    if(was)INV.left('crew');
    return
  }
  G.said.crew=1;
  INV.host('crew'); // it lies under the tabs of the inventory
  if(WILDS.open)WILDS.toggle(false);
  if(!$('jr').hidden)LOOT.toggle(false);
  if(document.pointerLockElement)document.exitPointerLock();
  build();
  draw()
}
box.addEventListener('pointerdown',e=>{if(e.target==box)toggle(false)});
addEventListener('keydown',e=>{
  if(e.code=='KeyT'&&!e.repeat&&!menuUp&&e.target.tagName!='INPUT')toggle();
  if(e.code=='Escape'&&open)toggle(false)
});
// the dot on the people button: gold while somebody asks to come, red while your people go short of something
let look=0;
function watch(dt){
  if((look-=dt)>0)return;
  look=2;
  const low=COLONY.here&&G.story&&SUPPLY.now().some(q=>q.low&&q.k!='bed');
  if(btn.classList.contains('short')!=low)btn.classList.toggle('short',low)
}
function step(dt){
  watch(dt);
  const show=any()&&G.story,ask=GUESTS.ask.length>0,hey=ask&&!COLONY.here&&!G.said.crew&&!coarse;
  // the first time somebody asks, the button at the side says so until you have looked
  if(btn.classList.contains('hey')!=hey)btn.classList.toggle('hey',hey);
  if(btn.classList.contains('asking')!=ask)btn.classList.toggle('asking',ask);
  if(btn.hidden==show)btn.hidden=!show;
  if(!open)return;
  if(!show)return toggle(false);
  if((wait-=dt)>0)return;
  // quicker while their pictures are still being taken
  wait=who.some(q=>!q.pic)?.15:.4;
  if(COLONY.here!=!!rows.length||who.length!=COLONY.L.length||who.some(q=>!COLONY.L.includes(q.c)))build();
  draw()
}
return{toggle,step,icon,hint,any,get open(){return open}}
})();
