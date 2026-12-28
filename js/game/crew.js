/* ---------- Your people: who is doing what, and plus and minus for how many do each job ----------
   Opens with T or the button at the side once they have moved in, and before that when somebody asks to come (guests.js). The jobs and the rules are in colony.js. */
const CREW=(()=>{
let open=false,wait=0,asked='',guests=null,rows=[],who=[],spare=null,tip=null,life=null,told='',whole=null,num1=null;
const MANY=12; // more people than this get a short line each
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const COLOR={air:'#5ff0dc',water:'#5bb4ff',food:'#8fd14f'};
const st=el('style');
st.textContent=`#crew{position:fixed;inset:0;z-index:7;background:#03202cb0;display:grid;place-items:center;padding:12px}#crew[hidden]{display:none}
#crew>div{width:min(520px,100%);max-height:100%;overflow:auto}
#crew .job{display:grid;grid-template-columns:1fr auto;gap:12px;align-items:center;border-radius:9px;padding:10px 12px;margin:8px 12px 0;background:var(--well);box-shadow:inset 0 1px 3px #000a,0 1px #ffffff1c}
#crew h3{margin:0;font-size:18px;line-height:1.2;color:var(--ink)}#crew p{margin:2px 0 0;font-size:15px;line-height:1.3;color:var(--soft)}
#crew .count{color:var(--gold)}#crew .tip{margin:12px 16px 4px;color:var(--ink);font-weight:600}
#crew .num{display:flex;align-items:center;gap:4px}#crew .num b{min-width:30px;text-align:center;font-size:22px}
#crew .num button{width:46px;height:46px;font-size:26px;font-weight:700;line-height:1}
#crew ul{list-style:none;margin:4px 0 12px;padding:0 16px;font-size:16px;line-height:1.5}#crew li{display:grid;grid-template-columns:60px 1fr;gap:0 8px;margin-top:8px}
#crew .bars{grid-column:1/-1;display:grid;grid-template-columns:repeat(3,1fr);gap:10px;font-size:14px;line-height:1.3;color:var(--soft)}
#crew .bars i{display:block;height:7px;border-radius:4px;background:var(--well);overflow:hidden;box-shadow:inset 0 1px 2px #000a}
#crew .bars i:after{content:'';display:block;height:100%;width:var(--v,0%);background:var(--c)}
#crew ul.many{grid-template-columns:repeat(auto-fill,minmax(210px,1fr));display:grid;gap:8px 14px;margin-top:10px}#crew ul.many li{margin:0;align-content:start}#crew ul.many li button.who{min-width:76px}
#crew ul.many span{font-size:14px;line-height:1.25;color:var(--soft)}#crew .all{margin:14px 16px 0}
#crew .cap{margin:14px 16px 0;text-align:right}#crew .well{float:right;margin-left:8px;font-size:17px;color:#8fe3a0;font-variant-numeric:tabular-nums}#crew .well.mid{color:var(--gold)}#crew .well.low{color:#ffb14d}
@media(max-width:480px){#crew{padding:8px}}`;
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
  const card=el('div','metal'),head=el('div','plate'),x=el('button','x','Close'),names=el('ul',COLONY.L.length>MANY?'many':''),many=COLONY.L.length>MANY;
  x.onclick=()=>toggle(false);
  num1=el('span','count');
  const h2=el('h2','','Your people ');
  h2.append(num1);
  head.append(h2,x);
  guests=GUESTS.panel();
  asked=GUESTS.state();
  rows=[];
  who=[];
  // nobody lives here yet: only the ones who ask
  if(!COLONY.here)return box.replaceChildren(card),card.append(head,guests);
  tip=el('p','tip');
  life=el('div');
  told='';
  card.append(head,guests,MORALE.panel(),tip,life);
  rows=COLONY.JOBS.map(j=>{
    const r=el('div','job'),t=el('div'),p=el('p'),num=el('div','num'),n=el('b'),less=el('button','','−'),more=el('button','','+');
    less.setAttribute('aria-label',`One fewer: ${j.n}`);
    more.setAttribute('aria-label',`One more: ${j.n}`);
    less.onclick=()=>set(j,-1);
    more.onclick=()=>set(j,1);
    t.append(el('h3','',j.n),p);
    num.append(less,n,more);
    r.append(t,num);
    card.append(r);
    return{j,p,n,less,more}
  });
  const r=el('div','job rest'),t=el('div'),num=el('div','num');
  spare=el('b');
  t.append(el('h3','','Help where needed'),el('p','','Everyone without a job does whatever matters most.'));
  num.append(spare);
  r.append(t,num);
  // one set of bars for each person, or in a bigger city one for everybody together
  const gauges=()=>{const bars=el('div','bars');return[bars,CARE.NAMES.map(([k,n])=>{
      const q=el('div','',n),i=el('i');
      i.style.setProperty('--c',COLOR[k]);
      q.append(i);
      bars.append(q);
      return{k,i,v:-1}
    })]};
  let all=null;
  whole=null;
  if(many){
    const[bars,B]=gauges();
    bars.classList.add('all');
    whole=B;
    all=bars
  }
  who=COLONY.L.map(c=>{const li=el('li'),d=el('span'),s=el('b','well'),D=el('div'),[bars,B]=many?[null,[]]:gauges();
    const b=el('button','who',c.w.n);
    b.setAttribute('aria-label',`About ${c.w.n}`);
    b.onclick=()=>STORIES.page(c);
    s.title='Wellbeing, 0 to 100: a bed, being clean, fun and meals at a table';
    D.append(s,d);
    li.append(b,D);
    if(bars)li.append(bars);
    names.append(li);
    return{c,d,s,B}});
  card.append(r);
  if(all)card.append(all);
  card.append(el('p','cap','The number is their wellbeing, 0 to 100'),names);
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
  for(const{c,d,s,B}of who){
    const v=TOWN.score(c),k='well'+(v<45?' low':v<70?' mid':'');
    put(s,v);
    if(s.className!=k)s.className=k;
    s.setAttribute('aria-label',`Wellbeing ${v} of 100`);
    put(d,COLONY.doing(c)+(who.length>MANY?'':`. ${TOWN.wants(c)}.`));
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
