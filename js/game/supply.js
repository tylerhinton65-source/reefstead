/* ---------- What everybody needs: air, water, food and a bed, how much of each your people use and how much the base makes ----------
   The cards at the top of the people panel (crew.js), and the bars on a person's own page (stories.js). Survival only.
   (Tyler, Jan 1 2027: "idk what peoples needs are or how much food, O2 and water they need".) One global: SUPPLY.
   - now() counts it all: [{k,n,use,make,...}]. Air and beds are counted in people, water in drinks and food in meals, for one day of the game.
   - One person's share comes from CARE.TUNE: how fast their bars drop, awake and asleep. So change the numbers there and the panel follows.
   - `make` is what is there to make it with: filters with power, and everything that is planted, as fast as it grows right now.
   - Colonists look after themselves, and the boat always helps out, so a red card never hurts anybody. It says what to build next. */
const SUPPLY=(()=>{
const AWAKE=.58+.42*CARE.TUNE.asleep; // colonists sleep for .42 of the day (COLONY.night)
const MAKE=40;                        // seconds for a drink (water.js)
const day=()=>CRAFT.day;
const drinks=()=>day()*AWAKE/CARE.TUNE.water;
const meals=()=>day()*AWAKE/CARE.TUNE.food/CARE.TUNE.cooked;
const PLENTY=Infinity;

/* ---- what the base makes in a day ---- */
function water(){
  const L=base.it.filter(q=>WATER.is(q)),on=L.filter(q=>POWER.on(q));
  return{make:on.some(q=>q.t=='filter')?PLENTY:on.length*day()/MAKE,all:L.length,on:on.length,left:L.reduce((n,q)=>n+(q.t=='filter'?0:Math.floor((q.age||0)/MAKE+.001)),0)}
}
function food(){
  const W=base.it.filter(q=>WATER.is(q)&&POWER.on(q));
  let make=0,plots=0,planted=0,slow=0;
  for(const q of base.it){
    if(FISHFARM.isFarm(q)){
      plots++;
      planted++;
      make+=FISHFARM.CATCH*day()/FISHFARM.TIME*(POWER.on(q)?1:1/3);
      continue
    }
    if(!ITEMS[q.t].grow)continue;
    plots++;
    if(!q.s||!q.crop)continue;
    planted++;
    const quick=POWER.on(q)&&W.some(f=>f.pg&&f.pg==q.pg||Math.hypot(f.x-q.x,f.z-q.z)<15&&Math.abs(f.y-q.y)<9);
    if(!quick)slow++;
    for(const s of q.s)if(s){
      const c=CROPS[s[0]];
      make+=FARMING.gives(s[0],q)*day()/((c.time-(c.back||0))/cropPace(s[0]))*(quick?1:1/3)
    }
  }
  return{make,plots,planted,slow}
}
const home=()=>POWER.bases.find(h=>h.g.on&&SUPPORT.air(h).make)||POWER.bases.find(h=>h.own.includes(base.m[0]));
const some=(n,w,one=w)=>n==COLONY.L.length&&n>1?`Everybody is ${w}`:`${n} ${n==1?one:w}`;
const people=n=>`${n} more ${n==1?'person':'people'}`;
let kept=null,at=-9;
function now(){
  if(kept&&Math.abs(COLONY.clock-at)<1.5&&kept.n==COLONY.L.length)return kept;
  at=COLONY.clock;
  const L=COLONY.L,n=L.length,h=home(),a=h?SUPPORT.air(h):{make:0,use:n+1},W=water(),F=food(),beds=TOWN.beds(),low=k=>L.filter(c=>c.nd&&c.nd[k]<CARE.TUNE.low*.8).length;
  const more=(q,each)=>q.make==PLENTY?99:Math.floor((q.make-q.use)/each+.001);
  const A={k:'air',n:'Air',use:a.use,make:a.free?PLENTY:a.make,unit:'breathing',verb:'made',low:low('air')},
    B={k:'water',n:'Water',use:n*drinks(),make:W.make,unit:'drinks a day',verb:'made',low:low('water')},
    C={k:'food',n:'Food',use:n*meals(),make:F.make,unit:'meals a day',verb:'grown',low:low('food')},
    E={k:'bed',n:'Beds',use:n,make:beds,unit:n==1?'person':'people',verb:'beds',low:Math.max(0,n-beds)};
  A.more=more(A,1);
  B.more=more(B,drinks());
  C.more=more(C,meals());
  E.more=beds-n;
  // in words: how they are, and what to build when it is not enough
  const gen=base.it.some(q=>q.t=='oxygen');
  A.is=A.low?some(A.low,'short of air'):a.level==null?'None':SUPPORT.percent(a)+' oxygen'; // 21% is normal (life.js)
  A.todo=!gen?'Build an oxygen generator':!A.make?'The generator has no power':'Build another generator';
  B.is=B.low?some(B.low,'thirsty'):B.more<0?'Not enough':'All good';
  B.todo=!W.all?'Build a water filter':!W.on?'The water filter has no power':'Build one more water filter';
  C.is=C.low?some(C.low,'hungry'):C.more<0?base.food>n*2?'For now':'Not enough':'All good';
  C.todo=!F.plots?'Build a farm':!F.planted?'Plant something':F.slow?'Plants need power and water':F.planted<F.plots?'Plant the empty plots':'Plant more, or build more plots';
  E.is=E.low?some(E.low,'without a bed'):'All good';
  E.todo='Build a dorm';
  A.hint=()=>`Everybody breathes all the time, you too. One oxygen generator makes air for ${SUPPORT.OXYGEN} people. 21% is normal, and under ${SUPPORT.THIN}% it gets harder to breathe.`;
  B.hint=()=>`One person drinks about ${say1(drinks())} a day. ${W.make==PLENTY?'Your filter never runs out.':`One filter with power makes ${Math.round(day()/MAKE)}. ${W.left} in the tank now.`}`;
  C.hint=()=>`One person eats about ${say1(meals())} a day. ${Math.floor(base.food)} in store now, and ${F.planted} of ${F.plots} plots and fish farms are in use.`;
  E.hint=()=>'Everybody wants a bed of their own. A dorm has four.';
  kept=[A,B,C,E];
  kept.n=n;
  return kept
}
// 6, 1.4 or 120
const num=v=>v==PLENTY?'plenty':v>=3||v==0?''+Math.round(v):''+ +v.toFixed(1);
const say1=v=>v>=1.5?''+Math.round(v):v>.8?'one':'half of one';

/* ---- the cards ---- */
const st=document.createElement('style');
st.textContent=`#crew .need4{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:9px}
#crew .need4 .card{display:grid;grid-template-columns:auto 1fr auto;align-items:center;align-content:start;gap:7px 9px;padding:11px 13px 12px;--c:#8fe3a0}
#crew .need4 .card.mid{--c:var(--gold)}#crew .need4 .card.low{--c:#ff9d6b}
#crew .need4 h3{font-size:17px}#crew .need4 svg{color:var(--c)}#crew .need4 em{font-style:normal;font-size:14px;font-weight:600;color:var(--c);text-align:right}
#crew .need4 .bar,#crew .need4 .nums,#crew .need4 p{grid-column:1/-1}
.supbar{display:block;height:9px;border-radius:5px;background:#010f15;overflow:hidden;box-shadow:inset 0 1px 2px #000a}.supbar:after{content:'';display:block;height:100%;width:var(--v,0%);border-radius:5px;background:var(--c,#8fe3a0)}
#crew .need4 .nums{display:flex;justify-content:space-between;gap:8px;font-size:14px;color:var(--soft)}#crew .need4 .nums b{font-size:19px;color:var(--ink);font-variant-numeric:tabular-nums}
#crew .need4 p{margin:0;font-size:14.5px;color:var(--ink)}
#crew .lead{display:flex;flex-wrap:wrap;align-items:baseline;gap:2px 14px;margin:0 4px -5px;font-size:15px;color:var(--soft)}#crew .lead h3{font-size:16px;color:var(--gold)}
#folk .mine{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px 22px;margin-top:10px}#folk .mine div{display:grid;grid-template-columns:96px 1fr;align-items:center;font-size:15px;color:var(--ink)}
@media(max-width:820px){#crew .need4{grid-template-columns:repeat(2,minmax(0,1fr))}}`;
document.head.append(st);
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const put=(e,x)=>{if(e.textContent!==x)e.textContent=x};
let cards=[],each=null;
function panel(){
  const box=el('div','need4');
  cards=['air','water','food','bed'].map((k,i)=>{
    const d=el('div','card well'),h=el('h3'),is=el('em'),bar=el('i','supbar bar'),nums=el('div','nums'),u=el('b'),m=el('b'),p=el('p'),a=el('span'),b=el('span'),w=el('span'),un=el('span');
    a.append(u,un);
    b.append(m,w);
    nums.append(a,b);
    d.append(CREW.icon(k),h,is,bar,nums,p);
    box.append(CREW.hint(d,()=>now()[i].hint()));
    return{d,h,is,bar,u,un,m,w,p,key:''}
  });
  draw();
  return box
}
// one line over the cards: what one person takes
function lead(){
  const d=el('div','lead');
  each=el('span');
  d.append(el('h3','','What everybody needs'),each);
  return d
}
function draw(){
  if(!cards.length||!cards[0].d.isConnected&&cards[0].key)return bars();
  now().forEach((q,i)=>{
    const c=cards[i],full=q.make==PLENTY?.06:q.make?Math.min(1,q.use/q.make):1,mood=q.low||q.more<0&&q.is!='For now'?' low':q.more<0?' mid':'',
      use=num(q.use),make=num(q.make),line=q.more<0||!q.make?q.todo:q.more==0?'Just enough for now':q.more>60?'Enough for a whole city':`Enough for ${people(q.more)}`,
      key=[mood,use,make,line,q.is,Math.round(full*100)].join();
    if(c.key==key)return;
    c.key=key;
    c.d.className='card well'+mood;
    put(c.h,q.n);
    put(c.is,q.is);
    put(c.u,use);
    put(c.m,make);
    put(c.un,' '+q.unit);
    put(c.w,make=='plenty'?'':' '+q.verb);
    put(c.p,line);
    c.bar.style.setProperty('--v',Math.round(full*100)+'%')
  });
  if(each)put(each,CRAFT.day>1000?`One person: 1 air, 1 bed, and about ${say1(drinks())} drinks and ${say1(meals())} meals a day`:'One person: 1 air, 1 bed, and about a drink and a meal every two days');
  bars()
}

/* ---- one person's own bars ---- */
const MINE=[['air','Air'],['water','Water'],['food','Food'],['bed','Sleep'],['clean','Shower'],['fun','Fun'],['table','Eat together']];
let mine=null;
function page(c){
  const d=el('div','mine');
  mine={c,d,L:MINE.map(([k,n])=>{
    const r=el('div','',n),i=el('i','supbar');
    r.append(i);
    d.append(r);
    return{k,i,r,n,v:-1}
  })};
  bars();
  return d
}
function bars(){
  if(!mine)return;
  const n=mine.c.nd||{};
  for(const q of mine.L){
    // what counts for happiness is full from .4 on (town.js), so the bar shows it that way
    const v=Math.round(100*(q.k=='air'||q.k=='water'||q.k=='food'?n[q.k]??1:q.k=='bed'?n.bed||0:Math.min(1,(n[q.k]||0)/.4)));
    if(v==q.v)continue;
    q.v=v;
    q.i.style.setProperty('--v',v+'%');
    q.i.style.setProperty('--c',v<30?'#ff9d6b':v<60?'var(--gold)':'#8fe3a0');
    q.r.setAttribute('role','img');
    q.r.setAttribute('aria-label',`${q.n} ${v} percent`)
  }
}
return{now,panel,lead,draw,page,drinks,meals,num}
})();
