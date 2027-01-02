/* ---------- Your people: who is doing what, and plus and minus for how many do each job ----------
   Opens with T or the button at the side once they have moved in, and before that when somebody asks to come (guests.js). The jobs and the rules are in colony.js. */
const CREW=(()=>{
let open=false,wait=0,asked='',guests=null,rows=[],who=[],spare=null,notes=null,told='',num1=null;
const MANY=12; // more people than this get smaller faces
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const st=el('style');
st.textContent=`#crew{position:fixed;inset:0;z-index:7;background:#03202cb0;display:grid;place-items:center;grid-template-rows:100%;padding:12px}#crew[hidden]{display:none}
#crew>div{width:min(1080px,100%);max-height:100%;display:flex;flex-direction:column}#crew>.few{width:min(560px,100%)}
/* from top to bottom: who asks to come, what everybody needs (supply.js), happiness, jobs, what would help, and everybody's face */
#crew .body{display:flex;flex-direction:column;gap:12px;padding:14px 18px 18px}#crew .body>*{flex:none}
#crew h3{margin:0;font-size:18px;line-height:1.2;color:var(--ink)}#crew p{margin:2px 0 0;font-size:15px;line-height:1.3;color:var(--soft)}#crew .count{color:var(--gold)}
#crew svg.i{width:24px;height:24px;flex:none;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}
#crew .well{border-radius:14px;background:var(--well);box-shadow:inset 0 0 0 1px #8ff5e41f}
/* anything round that fills up: --w is how full, --c its color */
#crew .ring{--c:#8fe3a0;border-radius:50%;background:radial-gradient(circle closest-side,#06222d calc(100% - var(--t,5px)),#0000 calc(100% - var(--t,5px) + 1px)),conic-gradient(var(--c) var(--w,0%),#02141c 0)}
#crew .ring.mid{--c:var(--gold)}#crew .ring.low{--c:#ff9d6b}
#crew .jobs{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:9px}
#crew .job{display:flex;flex-direction:column;gap:8px;padding:10px 12px}#crew .job h3{display:flex;align-items:center;gap:9px;font-size:17px}#crew .job svg{color:#5ff0dc}
#crew .job.none h3,#crew .job.none svg{color:var(--soft)}#crew .job .no1{margin:0;min-height:42px;display:flex;align-items:center;font-size:14.5px}
#crew .num{display:flex;align-items:center;justify-content:space-between;min-height:42px}#crew .num b{min-width:32px;text-align:center;font-size:22px;font-variant-numeric:tabular-nums}#crew .num b.no{opacity:.45}
#crew .num button{width:42px;height:42px;min-height:0;padding:0;font-size:24px;font-weight:700;line-height:1;border-radius:50%}
#crew .notes{display:flex;flex-wrap:wrap;gap:8px 30px;padding:11px 16px}#crew .notes[hidden]{display:none}#crew .notes div{display:flex;align-items:center;gap:9px;font-size:15.5px;line-height:1.3;font-weight:600;color:var(--ink)}#crew .notes svg{color:var(--gold)}
#crew .every{display:flex;align-items:center;gap:8px 22px;margin:2px 4px 9px;font-size:16px;color:var(--gold)}
#crew ul.folk{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:12px 8px}#crew ul.many{grid-template-columns:repeat(auto-fill,minmax(88px,1fr));gap:9px 6px}
#crew .folk li{margin:0;min-width:0}#crew .folk button{display:flex;flex-direction:column;align-items:center;gap:3px;width:100%;min-width:0;min-height:0;padding:5px 2px 6px;border:0;border-radius:12px;background:none;box-shadow:none;font-size:14px;line-height:1.2;color:var(--ink)}
#crew .folk button:hover,#crew .folk button:focus-visible{background:#8ff5e41a}#crew .folk small{font-size:13px;font-weight:400;color:var(--soft)}
#crew .face{display:grid;place-items:center;width:84px;height:84px;padding:5px;--t:4px}#crew .many .face{width:62px;height:62px;padding:4px;--t:3px}
#crew .face u{display:grid;place-items:center;width:100%;height:100%;border-radius:50%;overflow:hidden;text-decoration:none;font-size:22px;color:#8ff5e480;background:radial-gradient(circle at 50% 30%,#2b6473,#041c26)}#crew .face img{display:block;width:100%;height:100%;object-fit:cover}
/* what a picture means, while you point at it or after a tap */
#crewHint{position:fixed;z-index:8;max-width:min(300px,calc(100vw - 20px));padding:8px 12px;border-radius:10px;background:#02161ef5;box-shadow:0 0 0 1px #8ff5e44d,0 6px 18px #000a;font-size:14.5px;line-height:1.3;color:var(--ink);pointer-events:none}#crewHint[hidden]{display:none}
#crew [hidden]{display:none!important}#crew [data-h]{cursor:help}#crew .folk [data-h]{cursor:pointer}
@media(max-width:820px){#crew{padding:8px}#crew .body{padding:12px}#crew .jobs{grid-template-columns:repeat(2,minmax(0,1fr))}#crew .job.rest{grid-column:1/-1;flex-direction:row;align-items:center;justify-content:space-between}#crew .every{flex-wrap:wrap}
#crew ul.many{grid-template-columns:repeat(4,minmax(0,1fr))}#crew ul.folk:not(.many){grid-template-columns:repeat(3,minmax(0,1fr))}}`;
st.textContent+=`
#bCrew.hey{animation:crewhey 1.3s ease-in-out infinite}
@keyframes crewhey{50%{box-shadow:0 0 0 1.5px #03161d,0 0 0 4px var(--gold),0 0 0 12px #f2cf8640,0 0 34px 8px #f2cf86b3}}
@media(prefers-reduced-motion:reduce){#bCrew.hey{animation:none;box-shadow:0 0 0 4px var(--gold)}}`;
document.head.append(st);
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

const FIRST={farm:'Build a farm first'};
function build(){
  const many=COLONY.L.length>MANY,card=el('div','metal'),head=el('div','plate'),body=el('div','body'),every=el('div','all'),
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
  notes=el('div','well notes');
  told='';
  const jobs=el('div','jobs');
  rows=COLONY.JOBS.map(j=>{
    const r=el('div','job well'),h=el('h3'),num=el('div','num'),n=el('b'),less=el('button','','−'),more=el('button','','+'),no=el('p','no1',FIRST[j.id]||'Build one first'),q={j,r,num,no,n,less,more,why:''};
    less.setAttribute('aria-label',`One fewer: ${j.n}`);
    more.setAttribute('aria-label',`One more: ${j.n}`);
    less.onclick=()=>set(j,-1);
    more.onclick=()=>set(j,1);
    h.append(icon(j.id),j.n);
    num.append(less,n,more);
    r.append(h,num,no);
    hint(r,()=>q.why);
    jobs.append(r);
    return q
  });
  const r=el('div','job well'),h=el('h3'),num=el('div','num');
  spare=el('b');
  h.append(icon('help'),'Helpers');
  num.append(spare);
  r.append(h,num);
  r.classList.add('rest');
  jobs.append(hint(r,()=>'Everyone without a job does whatever matters most.'));
  const top=el('h3','every','Everybody');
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
  body.append(guests,SUPPLY.lead(),SUPPLY.panel(),MORALE.panel(),jobs,notes,every);
  box.replaceChildren(card)
}
function set(j,n){
  if(!COLONY.assign(j.id,n))return;
  SOUND.play('map');
  save();
  draw()
}
const put=(e,x)=>{if(e.textContent!==String(x))e.textContent=x};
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
  const f=COLONY.free();
  for(const q of rows){
    const{j,n,less,more}=q,v=COLONY.want[j.id]||0,room=j.room(),none=!room&&!!j.none;
    put(n,v);
    n.classList.toggle('no',!v);
    q.why=none?j.none:v>room?`Only work for ${room} here. The rest help elsewhere.`:j.t;
    q.r.classList.toggle('none',none);
    // somebody who still has this job can be taken off it
    q.num.hidden=none&&!v;
    q.no.hidden=!q.num.hidden;
    less.disabled=!v;
    more.disabled=!f||none
  }
  // what would help, wishes and the latest news, made again only when something changed
  const next=TOWN.next(),now=next+STORIES.state();
  if(now!=told){
    told=now;
    const L=STORIES.notes();
    if(next&&next!=TOWN.FULL&&!GUESTS.ask.length)L.unshift({i:'star',t:next});
    notes.replaceChildren(...L.map(q=>{
      const d=el('div');
      d.append(icon(q.i),q.t);
      return q.more?hint(d,()=>q.more):d
    }));
    notes.hidden=!L.length
  }
  put(spare,f);
  put(num1,COLONY.L.length);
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
function step(dt){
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
