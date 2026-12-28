/* ---------- Your people: who is doing what, and plus and minus for how many do each job ----------
   Opens with T or the button at the side once they have moved in, and before that when somebody asks to come (guests.js). The jobs and the rules are in colony.js. */
const CREW=(()=>{
let open=false,wait=0,asked='',guests=null,rows=[],who=[],spare=null,tip=null,life=null,told='',whole=null,num1=null;
const MANY=12; // more people than this get a short line each
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const COLOR={air:'#5ff0dc',water:'#5bb4ff',food:'#8fd14f'};
const st=el('style');
st.textContent=`#crew{position:fixed;inset:0;z-index:7;background:#03202cb0;display:grid;place-items:center;grid-template-rows:100%;padding:12px}#crew[hidden]{display:none}
#crew>div{width:min(1080px,100%);max-height:100%;display:flex;flex-direction:column}#crew>.few{width:min(560px,100%)}
/* two columns: how they are doing on the left, who does what on the right. Everybody has a card below, across both */
#crew .body{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:0 20px;align-items:start;padding:14px 18px 18px}#crew .few .body{display:block}
#crew .body>.all{grid-column:1/-1}#crew h3{margin:0;font-size:18px;line-height:1.2;color:var(--ink)}#crew p{margin:2px 0 0;font-size:15px;line-height:1.3;color:var(--soft)}
#crew .body h3.t{margin:0 2px 8px;font-size:16px;color:var(--gold)}#crew .count{color:var(--gold)}
#crew .tip{margin:10px 0 0;padding:10px 14px;border-radius:12px;color:var(--ink);font-weight:600;background:#f2cf8614;box-shadow:inset 3px 0 var(--gold)}
#crew .jobs{border-radius:14px;background:var(--well);box-shadow:inset 0 0 0 1px #8ff5e41f;overflow:hidden}
#crew .job{display:grid;grid-template-columns:1fr auto;gap:12px;align-items:center;padding:8px 10px 8px 14px}#crew .job+.job{border-top:1px solid #8ff5e41f}#crew .job.rest{background:#8ff5e40d}
#crew .job h3{font-size:17px}#crew .job p{margin:1px 0 0;font-size:14px;line-height:1.25}
#crew .num{display:flex;align-items:center;gap:2px}#crew .num b{min-width:32px;text-align:center;font-size:22px;font-variant-numeric:tabular-nums}#crew .num b.no{opacity:.45}
#crew .num button{width:42px;height:42px;min-height:0;padding:0;font-size:24px;font-weight:700;line-height:1;border-radius:50%}
/* a card for each person: their face, what they are doing, and their wellbeing in a ring */
#crew .all{margin-top:16px}#crew .all>p{margin:0 2px 8px}
#crew ul.folk{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:9px}
#crew .folk li{display:grid;grid-template-columns:58px minmax(0,1fr) 50px;gap:0 12px;align-items:center;margin:0;padding:9px 11px;border-radius:14px;background:var(--well);box-shadow:inset 0 0 0 1px #8ff5e41f}
#crew .folk .face{width:58px;height:58px;border-radius:50%;overflow:hidden;background:radial-gradient(circle at 50% 30%,#2b6473,#041c26);box-shadow:0 0 0 1.5px #02141c,0 0 0 2.5px #9fb9be8c}#crew .folk .face img{display:block;width:100%;height:100%;object-fit:cover}
#crew .folk span{display:block;font-size:14px;line-height:1.3;color:var(--soft)}
#crew .folk button.who{min-height:32px;min-width:0;padding:2px 12px;font-size:16px;margin:0 0 4px -2px}
#crew .well{--c:#8fe3a0;justify-self:end;display:grid;place-items:center;width:46px;height:46px;border-radius:50%;font-size:16px;font-variant-numeric:tabular-nums;color:var(--ink);background:radial-gradient(circle,#06222d 57%,#0000 59%),conic-gradient(var(--c) var(--w,0%),#02141c 0)}
#crew .well.mid{--c:var(--gold)}#crew .well.low{--c:#ff9d6b}
#crew .bars{grid-column:1/-1;margin-top:9px;display:grid;grid-template-columns:repeat(3,1fr);gap:10px;font-size:13px;line-height:1.3;color:var(--soft)}
#crew .bars i{display:block;height:6px;border-radius:4px;background:#010f15;overflow:hidden;box-shadow:inset 0 1px 2px #000a}
#crew .bars i:after{content:'';display:block;height:100%;width:var(--v,0%);border-radius:4px;background:var(--c)}#crew .all>.bars{margin:0 2px 12px}
/* a whole city: short lines */
#crew ul.many{grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:6px}#crew ul.many li{grid-template-columns:minmax(0,1fr) 40px;padding:6px 9px}#crew ul.many .well{width:38px;height:38px;font-size:14px}#crew ul.many span{font-size:13.5px;line-height:1.2}
@media(max-width:820px){#crew{padding:8px}#crew .body{display:flex;flex-direction:column;align-items:stretch;padding:12px}#crew .body>*{flex:none}#crew .r{order:3;margin-top:16px}#crew ul.folk{grid-template-columns:1fr}}`;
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

function build(){
  const many=COLONY.L.length>MANY,card=el('div','metal'),head=el('div','plate'),body=el('div','body'),left=el('div','l'),right=el('div','r'),every=el('div','all'),
    x=el('button','x','Close'),names=el('ul',many?'folk many':'folk');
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
  // nobody lives here yet: only the ones who ask
  if(!COLONY.here){
    card.classList.add('few');
    body.append(guests);
    return box.replaceChildren(card)
  }
  tip=el('p','tip');
  life=el('div');
  told='';
  left.append(guests,MORALE.panel(),tip);
  const jobs=el('div','jobs');
  rows=COLONY.JOBS.map(j=>{
    const r=el('div','job'),t=el('div'),p=el('p'),num=el('div','num'),n=el('b'),less=el('button','','−'),more=el('button','','+');
    less.setAttribute('aria-label',`One fewer: ${j.n}`);
    more.setAttribute('aria-label',`One more: ${j.n}`);
    less.onclick=()=>set(j,-1);
    more.onclick=()=>set(j,1);
    t.append(el('h3','',j.n),p);
    num.append(less,n,more);
    r.append(t,num);
    jobs.append(r);
    return{j,p,n,less,more}
  });
  const r=el('div','job rest'),t=el('div'),num=el('div','num');
  spare=el('b');
  t.append(el('h3','','Help where needed'),el('p','','Everyone without a job does whatever matters most.'));
  num.append(spare);
  r.append(t,num);
  jobs.append(r);
  right.append(el('h3','t','Jobs'),jobs,life);
  // one set of bars for each person, or in a bigger city one for everybody together
  const gauges=()=>{const bars=el('div','bars');return[bars,CARE.NAMES.map(([k,n])=>{
      const q=el('div','',n),i=el('i');
      i.style.setProperty('--c',COLOR[k]);
      q.append(i);
      bars.append(q);
      return{k,i,v:-1}
    })]};
  every.append(el('h3','t','Everybody'),el('p','','The number is their wellbeing, from 0 to 100. Pick a name to read about them.'));
  whole=null;
  if(many){
    const[bars,B]=gauges();
    whole=B;
    every.append(bars)
  }
  who=COLONY.L.map(c=>{
    const li=el('li'),face=many?null:el('div','face'),d=el('span'),w=el('span'),s=el('b','well'),D=el('div'),[bars,B]=many?[null,[]]:gauges(),b=el('button','who',c.w.n);
    b.setAttribute('aria-label',`About ${c.w.n}`);
    b.onclick=()=>STORIES.page(c);
    s.title='Wellbeing, 0 to 100: a bed, being clean, fun and meals at a table';
    D.append(b,d,w);
    if(face)li.append(face);
    li.append(D,s);
    if(bars)li.append(bars);
    names.append(li);
    return{c,d,w,s,B,face}
  });
  every.append(names);
  body.append(left,right,every);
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
  for(const{j,p,n,less,more}of rows){
    const v=COLONY.want[j.id]||0,room=j.room();
    put(n,v);
    n.classList.toggle('no',!v);
    put(p,!room&&j.none?j.none:v>room?`Only work for ${room} here. The rest help elsewhere.`:j.t);
    less.disabled=!v;
    more.disabled=!f
  }
  // wishes and news, made again only when something changed (stories.js)
  const now=STORIES.state();
  if(now!=told){
    told=now;
    const p=STORIES.panel();
    life.replaceWith(p);
    life=p
  }
  put(spare,f);
  put(num1,COLONY.L.length);
  put(tip,TOWN.next());
  MORALE.draw();
  const fill=(b,v)=>{
    v=Math.round(v*100);
    if(v==b.v)return;
    b.v=v;
    b.i.style.setProperty('--v',v+'%');
    b.i.parentNode.setAttribute('aria-label',`${b.k} ${v} percent`)
  };
  const has=(c,k)=>c.nd?c.nd[k]:1;
  // one picture at a time: each has to be taken first
  const q=who.find(q=>q.face&&!q.face.firstChild),pic=q&&STORIES.face(q.c);
  if(pic){
    const i=el('img');
    i.src=pic;
    i.alt='';
    q.face.append(i)
  }
  for(const{c,d,w,s,B}of who){
    const v=TOWN.score(c),k='well'+(v<45?' low':v<70?' mid':'');
    put(s,v);
    if(s.className!=k)s.className=k;
    s.setAttribute('aria-label',`Wellbeing ${v} of 100`);
    s.style.setProperty('--w',v+'%');
    put(d,COLONY.doing(c));
    if(who.length<=MANY)put(w,TOWN.wants(c));
    for(const b of B)fill(b,has(c,b.k))
  }
  if(whole)for(const b of whole)fill(b,who.reduce((n,{c})=>n+has(c,b.k),0)/Math.max(1,who.length))
}
function toggle(v=!open){
  if(v&&!COLONY.here&&!GUESTS.busy)return;
  open=v;
  box.hidden=!v;
  STORIES.shut();
  if(!v)return;
  INV.toggle(false,true);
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
  const show=(COLONY.here||GUESTS.busy)&&G.story,ask=GUESTS.ask.length>0;
  if(btn.classList.contains('asking')!=ask)btn.classList.toggle('asking',ask);
  if(btn.hidden==show)btn.hidden=!show;
  if(!open)return;
  if(!show)return toggle(false);
  if((wait-=dt)>0)return;
  wait=.4;
  if(COLONY.here!=!!rows.length||who.length!=COLONY.L.length||who.some(q=>!COLONY.L.includes(q.c)))build();
  draw()
}
return{toggle,step,get open(){return open}}
})();
