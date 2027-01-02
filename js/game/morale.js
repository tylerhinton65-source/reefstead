/* ---------- Base happiness: one number for the whole base, from 0 to 100 ----------
   Survival only. Two parts, added up:
   - Daily life, up to TUNE.life: the average of everyone's own happiness (TOWN.happy): beds, washing, fun and meals at a table.
   - Things to enjoy, up to TUNE.fun: each kind of place in PLACES counts once, as soon as it stands in a room with power.
     So a movie theater raises the number the moment it is built. `v` is how much it gives.
     Other files add their own with MORALE.PLACES.push({id,n,pts}): pts() is how many points it gives now, 0 for none, and it is asked
     often, so keep it quick. A bonus for one person goes in TOWN.BONUS instead.
   Low happiness never hurts anyone. One boat a day brings new people, and this decides how many: seats(), asked by town.js.
   Shown at the top of the panel with your people (crew.js), and in the top bar beside your base's power. */
const MORALE=(()=>{
const TUNE={
  life:70,
  fun:30,
  // from this number on, this many people on the daily boat, and what it is called
  steps:[[0,0,'Settling in'],[50,1,'Content'],[70,2,'Happy'],[85,3,'Very happy']]
};
const does=k=>q=>{const d=ITEMS[q.t].does;return!!d&&TOWN.DOES[d]&&d==k};
const is=(...T)=>q=>T.includes(q.t);
// id is what TECH and the build list call it
const PLACES=[
  {id:'cinema',n:'Movie theater',v:10,is:does('film')},
  {id:'swim',n:'Pool',v:8,is:does('pool')},
  {id:'bar',n:'Bar',v:6,is:does('bar')},
  {id:'shops',n:'Shops',v:6,is:q=>does('shop')(q)&&KEEPER.is(q)&&KEEPER.open(q)},
  {id:'gym',n:'Gym',v:5,is:does('gym')},
  {id:'tv',n:'Television',v:4,is:q=>q.t=='tv'||!!ITEMS[q.t].tv},
  {id:'tank',n:'Fish tank',v:3,is:is('tank')},
  {id:'plantp',n:'Plants indoors',v:3,is:is('plantp','monst','snake','palm','fern','cactus','cplant','cplantS','cplantL','cplantW','cplantF')}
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
const seats=()=>{count();return Math.max(TUNE.steps[at(now.v)][1],TOWN.young()?TOWN.TUNE.young:0)}; // a new base fills up faster (town.js)
const word=()=>TUNE.steps[at(now.v)][2];
// the four parts of daily life: p is how well it goes for everybody, 0 to 1, lost the points it costs, t what is missing in words
function needs(){
  const L=COLONY.L.filter(c=>c.nd),n=L.length,s=TOWN.TUNE.share,w=TUNE.life/Math.max(1,n);
  const full=(k,c)=>k=='bed'?c.nd.bed||0:Math.min(1,(c.nd[k]||0)/.4),
    some=k=>{const m=L.filter(c=>full(k,c)<.995).length;return m==n?'Everyone':m+(m==1?' person':' people')},
    eat=base.it.some(q=>ITEMS[q.t].eat&&TOWN.works(q));
  return[
    ['bed','Beds',TOWN.beds()<n?`${n-TOWN.beds()} without a bed`:some('bed')+' yet to sleep in a bed'],
    ['clean','Showers',TOWN.has('clean')?some('clean')+' could use a shower':'No bathroom'],
    ['fun','Fun',TOWN.has('fun')?some('fun')+' could use some fun':'Nowhere to have fun'],
    ['table','Eat together',eat?some('table')+' yet to eat at a table':'No table to eat at together']
  ].map(([k,name,t])=>{
    const p=n?L.reduce((a,c)=>a+full(k,c),0)/n:1;
    return{k,n:name,p,t,lost:Math.round((1-p)*n*s[k]*w)}
  })
}
// what is missing from daily life: [points lost, words], the worst first
const lacks=()=>needs().map(q=>[q.lost,q.t]).filter(q=>q[0]>0).sort((a,b)=>b[0]-a[0]);
// what would raise it at once, the best first, and only what can be built now
const ideas=()=>now.fun>=TUNE.fun?[]:PLACES.filter(p=>p.v&&(!p.when||p.when())&&!now.open.includes(p)&&!TECH.no(p.id));

/* ---- the panel ---- */
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
let box=null,shown='';
function panel(){
  box=el('section','well');
  box.id='morale';
  shown='';
  draw();
  return box
}
function draw(){
  if(!box)return;
  count();
  const N=needs().filter(q=>q.k!='bed'),n=seats(),tip=TOWN.beds()<COLONY.L.length?'':TOWN.next(), // a missing bed is on the list beside it
   
    key=JSON.stringify([now.v,now.open.map(p=>p.id),N.map(q=>[Math.round(q.p*100),q.t]),n,tip,COLONY.L.length]);
  if(key==shown)return;
  shown=key;
  const ring=(c,p)=>{const r=el('div',`ring ${c}${p<.45?' low':p<.9?' mid':''}`);r.style.setProperty('--w',Math.round(p*100)+'%');return r},{icon,hint}=CREW;
  const sum=ring('sum',now.v/100),line=el('div','say'),all=el('div','needs');
  sum.classList.remove('low','mid');
  if(now.v<70)sum.classList.add(now.v<50?'low':'mid');
  sum.append(''+now.v);
  hint(sum,()=>`Daily life gives ${now.life} of ${TUNE.life}. Things to enjoy give ${now.fun} of ${TUNE.fun}${now.open.length?': '+now.open.map(p=>p.n.toLowerCase()).join(', '):''}`);
  line.append(el('h3','',word()),
    el('p','',COLONY.L.length>=COLONY.MOST?'Everyone who wanted to come is here':n?`One boat a day, with up to ${['','one new colonist','two new colonists','three new colonists'][n]}`:'New colonists come from 50'));
  for(const q of N){
    const d=el('div'),r=ring('',q.p),t=q.p>.994?'All good':q.t+(q.lost?`, −${q.lost}`:'');
    d.setAttribute('role','img');
    d.setAttribute('aria-label',`${q.n}: ${t}`);
    r.append(icon(q.k));
    d.append(r,q.n);
    all.append(hint(d,()=>t))
  }
  box.replaceChildren(sum,line,all);
  if(tip&&tip!=TOWN.FULL)box.append(el('p','tip',tip))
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
    if(COLONY.L.length<COLONY.MOST&&s>1)return say(`Your base is ${word().toLowerCase()} now. Up to ${s==2?'two':'three'} new people can come on each boat`)
  }
  if(fresh.length)say(`${fresh[0].n}: base happiness is ${now.v} now`)
}
const load=()=>{had=null;was=-1;wait=0};
return{TUNE,PLACES,count,seats,word,lacks,ideas,needs,panel,draw,step,load,get now(){count();return now}}
})();
