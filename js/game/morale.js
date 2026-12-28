/* ---------- Base happiness: one number for the whole base, from 0 to 100 ----------
   Survival only. Two parts, added up:
   - Daily life, up to TUNE.life: the average of everyone's own happiness (TOWN.happy): beds, washing, fun and meals at a table.
   - Things to enjoy, up to TUNE.fun: each kind of place in PLACES counts once, as soon as it stands in a room with power.
     So a movie theater raises the number the moment it is built. `v` is how much it gives.
     Other files add their own with MORALE.PLACES.push({id,n,pts}): pts() is how many points it gives now, 0 for none, and it is asked
     often, so keep it quick. A bonus for one person goes in TOWN.BONUS instead.
   Low happiness never hurts anyone. It only decides how many boats a day bring new people: boats(), asked by town.js.
   Shown at the top of the panel with your people (crew.js), and in the top bar beside your base's power. */
const MORALE=(()=>{
const TUNE={
  life:70,
  fun:30,
  // from this number on, this many boats a day, and what it is called
  steps:[[0,0,'Settling in'],[50,1,'Content'],[70,2,'Happy'],[85,3,'Very happy']]
};
const does=k=>q=>{const d=ITEMS[q.t].does;return!!d&&TOWN.DOES[d]&&d==k};
const is=(...T)=>q=>T.includes(q.t);
// id is what TECH and the build list call it
const PLACES=[
  {id:'cinema',n:'Movie theater',v:10,is:does('film')},
  {id:'swim',n:'Pool',v:8,is:does('pool')},
  {id:'bar',n:'Bar',v:6,is:does('bar')},
  {id:'shops',n:'Shops',v:6,is:q=>does('shop')(q)&&!/^snack/.test(q.t)},
  {id:'gym',n:'Gym',v:5,is:does('gym')},
  {id:'tv',n:'Television',v:4,is:is('tv')},
  {id:'tank',n:'Fish tank',v:3,is:is('tank')},
  {id:'plantp',n:'Plants indoors',v:3,is:is('plantp','monst','snake','palm','fern','cactus')}
];
let now={v:0,life:0,fun:0,open:[]},wait=0,had=null,was=-1;

/* ---- counting ---- */
function count(){
  const pts=p=>p.pts?Math.round(p.pts())||0:base.it.some(q=>p.is(q)&&TOWN.works(q))?p.v:0,
    open=PLACES.filter(p=>pts(p)>0),
    life=TOWN.all()*TUNE.life,fun=Math.min(TUNE.fun,open.reduce((a,p)=>a+pts(p),0));
  now={v:Math.round(life)+fun,life:Math.round(life),fun,open}
}
const at=v=>TUNE.steps.reduce((a,s,i)=>v>=s[0]?i:a,0);
const boats=()=>{count();return TUNE.steps[at(now.v)][1]};
const word=()=>TUNE.steps[at(now.v)][2];
// what is missing from daily life: [points lost, words], the worst first
function lacks(){
  const L=COLONY.L.filter(c=>c.nd),n=L.length,s=TOWN.TUNE.share,w=TUNE.life/Math.max(1,n);
  if(!n)return[];
  const full=(k,c)=>k=='bed'?c.nd.bed||0:Math.min(1,(c.nd[k]||0)/.4),
    lost=k=>L.reduce((a,c)=>a+s[k]*(1-full(k,c)),0)*w,
    some=k=>{const m=L.filter(c=>full(k,c)<.995).length;return m==n?'Everyone':m+(m==1?' person':' people')},
    eat=base.it.some(q=>ITEMS[q.t].eat&&TOWN.works(q));
  return[
    ['bed',TOWN.beds()<n?`${n-TOWN.beds()} without a bed`:some('bed')+' yet to sleep in a bed'],
    ['clean',TOWN.has('clean')?some('clean')+' could use a shower':'No bathroom'],
    ['fun',TOWN.has('fun')?some('fun')+' could use some fun':'Nowhere to have fun'],
    ['table',eat?some('table')+' yet to eat at a table':'No table to eat at together']
  ].map(([k,t])=>[Math.round(lost(k)),t]).filter(q=>q[0]>0).sort((a,b)=>b[0]-a[0])
}
// what would raise it at once, the best first, and only what can be built now
const ideas=()=>now.fun>=TUNE.fun?[]:PLACES.filter(p=>p.v&&(!p.when||p.when())&&!now.open.includes(p)&&!TECH.no(p.id));

/* ---- the panel ---- */
const st=document.createElement('style');
st.textContent=`#crew #morale{margin:12px 12px 0;padding:12px 14px;border-radius:9px;background:var(--well);box-shadow:inset 0 1px 3px #000a,0 1px #ffffff1c}
#crew #morale h3{display:flex;align-items:baseline;gap:10px}#crew #morale h3 b{margin-left:auto;font-size:28px;line-height:1;font-variant-numeric:tabular-nums}
#crew #morale .bar{position:relative;display:flex;height:12px;margin:10px 0 6px;border-radius:6px;background:#02141c;overflow:hidden;box-shadow:inset 0 1px 2px #000a}
#crew #morale .bar i{height:100%;transition:width .4s}#crew #morale .bar i:first-child{background:#5ff0dc}#crew #morale .bar i:nth-child(2){background:#ffd15c}
#crew #morale .bar s{position:absolute;top:0;width:2px;height:100%;background:#ffffff70}
#crew #morale ul{margin:8px 0 0;padding:0;font-size:15px;line-height:1.35}
#crew #morale li{display:grid;grid-template-columns:38px 1fr;gap:0 6px;margin-top:3px;color:var(--ink)}
#crew #morale li b{text-align:right;font-variant-numeric:tabular-nums}#crew #morale .up b{color:#8fe3a0}#crew #morale .down b{color:#ffb14d}
#crew #morale .could{margin-top:8px}`;
document.head.append(st);
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
let box=null,shown='';
function panel(){
  box=el('div');
  box.id='morale';
  shown='';
  draw();
  return box
}
function draw(){
  if(!box)return;
  count();
  const bad=lacks(),plus=ideas().slice(0,2),n=TUNE.steps[at(now.v)][1],next=TUNE.steps[at(now.v)+1],
    key=JSON.stringify([now.v,now.life,now.open.map(p=>p.id),bad,plus.map(p=>p.id)]);
  if(key==shown)return;
  shown=key;
  const h=el('h3','','Base happiness'),bar=el('div','bar'),L=el('ul');
  h.append(el('span','',word()),el('b','',now.v));
  for(const v of[now.life,now.fun]){const i=el('i');i.style.width=v+'%';bar.append(i)}
  for(const[v]of TUNE.steps.slice(1)){const s=el('s');s.style.left=v+'%';bar.append(s)}
  const row=(c,v,t)=>{const l=el('li',c);l.append(el('b','',(c=='up'?'+':'−')+v),el('span','',t));L.append(l)};
  row('up',now.life,'Daily life: beds, washing, fun and meals');
  if(now.fun)row('up',now.fun,now.open.map(p=>p.n).join(', ')+(now.fun==TUNE.fun?' (the most it can be)':''));
  for(const[v,t]of bad)row('down',v,t);
  const more=COLONY.L.length<COLONY.MOST,boat=k=>k+(k==1?' boat':' boats')+' a day can bring new people';
  box.replaceChildren(h,bar,
    el('p','',more?(n?`${boat(n)[0].toUpperCase()+boat(n).slice(1)}.`:'New people come once it is 50.')+(next&&n?` At ${next[0]}, ${next[1]} a day.`:''):'Everyone who wanted to come is here.'),L);
  if(plus.length)box.append(el('p','could','Would help right away: '+plus.map(p=>`${p.ask||p.n.toLowerCase()} +${p.v}`).join(', ')))
}

/* ---- the top bar ---- */
const cellE=el('section','j');
cellE.innerHTML='<b>Happiness</b><span></span><i></i><small></small>';
$('pwr').append(cellE);
const put=(e,x)=>{if(e.textContent!==String(x))e.textContent=x};
const[,cv,,ct]=cellE.children;

function step(dt){
  if((wait-=dt)>0)return;
  wait=.6;
  const on=G.story&&COLONY.here,hide=!on||$('pwr').querySelector('.o').hidden;
  if(cellE.hidden!=hide)cellE.hidden=hide;
  if(!on){had=null;was=-1;return}
  count();
  if(!hide){
    put(cv,now.v+'%');
    put(ct,word());
    dial(cellE,now.v/100)
  }
  // a word when something new opens, and when the base gets happier than ever. Never right after a game is opened
  if(!had){had=new Set(now.open);was=Math.max(at(now.v),G.said.joy||0);return}
  const fresh=now.open.filter(p=>!had.has(p));
  for(const p of fresh)had.add(p);
  const s=at(now.v);
  if(s>was){
    was=G.said.joy=s;
    if(COLONY.L.length<COLONY.MOST&&s>1)return say(`Your base is ${word().toLowerCase()} now. ${s==2?'Two':'Three'} boats a day can bring new people`)
  }
  if(fresh.length)say(`${fresh[0].n}: base happiness is ${now.v} now`)
}
const load=()=>{had=null;was=-1;wait=0};
return{TUNE,PLACES,count,boats,word,lacks,ideas,panel,draw,step,load,get now(){count();return now}}
})();
