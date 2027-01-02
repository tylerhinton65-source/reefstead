/* ---------- What everybody needs: air, water, food and a bed, how much of each your people use and how much the base makes ----------
   The five gauges on the people page (crew.js), what to build next for as many colonists as you plan for, and the bars on a person's own page (stories.js). Survival only.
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
const PLENTY=Infinity,PLOT=30; // PLOT: meals a day from a small plot of five tomatoes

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
const kw=v=>POWER.kw(v);
const some=(n,w,one=w)=>n==COLONY.L.length&&n>1?`Everybody is ${w}`:`${n} ${n==1?one:w}`;
/* All of it for n people: [{k, n (name), use, make, unit, more (for how many more people it is enough, minus is how many go short), is, mood, hint,
   todo (in words), fix (what to build: [{k: a piece, c: how many}] or [{t: words}])}]. n is everybody who lives here, or the number on the page */
let kept={},at=-9;
function now(n=COLONY.L.length){
  if(Math.abs(COLONY.clock-at)>1.5||kept.live!=COLONY.L.length){kept={live:COLONY.L.length};at=COLONY.clock}
  return kept[n]||(kept[n]=count(n))
}
function count(n){
  const L=COLONY.L,live=L.length,h=home(),a=h?SUPPORT.air(h):{make:0,use:live+1},W=water(),F=food(),beds=TOWN.beds(),you=G.craft?1:0,
    low=k=>L.filter(c=>c.nd&&c.nd[k]<CARE.TUNE.low*.8).length,
    more=(q,each)=>q.make==PLENTY?99:Math.floor((q.make-q.use)/each+.001);
  const A={k:'air',n:'Air',use:a.use-live+n,make:a.free?PLENTY:a.make,unit:'people',low:low('air'),fix:[]},
    B={k:'water',n:'Water',use:n*drinks(),make:W.make,unit:'drinks a day',low:low('water'),fix:[]},
    C={k:'food',n:'Food',use:n*meals(),make:F.make,unit:'meals a day',low:low('food'),fix:[]},
    P={k:'power',n:'Power',use:0,make:0,unit:'kW',low:0,fix:[]},
    E={k:'bed',n:'Beds',use:n+you,make:beds,unit:'beds',low:Math.max(0,live-beds),fix:[]}; // one bed stays yours (TOWN.vacant)
  A.more=more(A,1);
  B.more=more(B,drinks());
  C.more=more(C,meals());
  // enough is made, so whoever is thirsty is on the way to a drink: nothing for you to do, and their own page shows it
  for(const q of[A,B,C])if(q.more>=0&&(q!=C||base.food>0))q.low=0;
  E.more=beds-you-n;
  // what is missing for n people, as pieces to build
  const gen=base.it.some(q=>q.t=='oxygen'),pipe=WATER.kind(),plot=ROUND.farm();
  if(A.more<0)A.fix.push(gen&&!A.make?{t:'Your oxygen generator has no power'}:{k:'oxygen',c:Math.ceil(-A.more/SUPPORT.OXYGEN)});
  if(B.more<0)B.fix.push(W.all>W.on?{t:W.on?'A water filter has no power':'Your water filter has no power'}:{k:pipe,c:pipe=='filter'?1:Math.ceil((B.use-B.make)/(day()/MAKE)-.001)});
  if(C.more<0){
    // what there is comes first: plants that grow slowly, then empty plots
    const each=F.planted?Math.max(15,C.make/F.planted):PLOT,gap=C.use-C.make,bare=F.plots-F.planted,c=Math.ceil(gap/each-bare-.001);
    if(F.slow)C.fix.push({t:'Your plants need power and water to grow well'});
    if(bare)C.fix.push({t:bare>1?`Plant your ${bare} empty plots`:'Plant your empty plot'});
    if(!F.slow&&c>0)C.fix.push({k:plot,c})
  }
  if(E.more<0)E.fix.push({k:'bunks',c:Math.ceil(-E.more/2)});
  // power comes last: it has to carry all of the above as well
  const g=h&&h.g;
  if(g){
    const add=[A,B,C,E].reduce((v,q)=>v+q.fix.reduce((v,f)=>v+(f.k?POWER.uses(f.k)*f.c:0),0),0),sun=!!TECH.no('turbine'),k=sun?POWER.sun():'turbine';
    P.use=g.use+add;
    P.make=POWER.mean(g);
    const gap=P.use-P.make,c=gap>.01?Math.ceil(gap/POWER.gives(k)):0,
      dark=POWER.nightLack(g,add)-(sun?0:c*POWER.gives(k)*POWER.NIGHT),b=POWER.store(),n2=dark>0?Math.ceil(dark/POWER.covers(b)/POWER.NIGHT):0;
    if(c)P.fix.push({k,c});
    if(n2)P.fix.push({k:b,c:n2});
    P.more=c?-c:n2?0:99;
    P.night=n2>0;
    P.low=g.on?0:1;
    P.is=!g.on?'No power now':c?`${kw(gap)} kW short`:n2?'Dark at night':`${kw(-gap)} kW to spare`
  }else{
    P.more=-1;
    P.is='None yet';
    P.fix.push({k:POWER.first(),c:1})
  }
  // in words
  const t=(q,short)=>q.low&&n==live?short:q.more<0?q.k=='bed'?`${-q.more} short`:`${-q.more} ${q.more==-1?'person':'people'} short`:q.more==0?'Just enough':q.more>60?'Plenty':`Enough for ${q.more} more`;
  A.is=t(A,some(A.low,'short of air'));
  B.is=t(B,some(B.low,'thirsty'));
  C.is=C.more<0&&!C.low&&base.food>n*2?'For now, from your stores':t(C,some(C.low,'hungry'));
  E.is=t(E,some(E.low,'without a bed'));
  if(n>live)for(const q of[A,B,C,E])q.low=0; // how they are today says nothing about the plan
  A.hint=()=>`${SUPPORT.percent(a)} oxygen now, and 21% is normal. Everybody breathes, you too. One generator makes air for ${SUPPORT.OXYGEN} people, and a dome full of plants for a few more.`;
  B.hint=()=>`One person drinks about ${say1(drinks())} a day. ${W.make==PLENTY?'Your filter never runs out.':`One filter with power makes ${Math.round(day()/MAKE)}. ${W.left} in the tank now.`}`;
  C.hint=()=>`One person eats about ${say1(meals())} a day. ${Math.floor(base.food)} in store now, and ${F.planted} of ${F.plots} plots and fish farms are in use.`;
  P.hint=()=>'The average over a whole day. Solar panels make more at noon and nothing at night, so batteries carry you through.';
  E.hint=()=>you?'Everybody wants a bed of their own, you too. A bunk bed has two.':'Everybody wants a bed of their own. A bunk bed has two.';
  const all=[A,B,C,P,E];
  for(const q of all){
    q.mood=q.low||q.more<0&&!/^For now/.test(q.is)?'low':q.more<0||q.night||q.more==0?'mid':'';
    q.todo=q.fix.map(f=>f.t||`Build ${f.c} × ${PN(f.k).toLowerCase()}`).join(', ')
  }
  return all
}
// 6, 1.4 or 120
const num=v=>v==PLENTY?'plenty':v>=3||v==0?''+Math.round(v):''+ +v.toFixed(1);
const say1=v=>v>=1.5?''+Math.round(v):v>.8?'one':'half of one';

/* ---- the gauges: five glass tubes with one gold line across all of them. The line is what your people need, the water is what you make.
   Water over the line is enough. Tyler, Jan 2 2027: "that should kind of show us how much we produce and consume [...] hard to tell how much of
   what i need to build" ---- */
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const put=(e,x)=>{if(e.textContent!==x)e.textContent=x};
// half full at the line. Above it, twice as much as you need stands at three quarters
const level=q=>q.make==PLENTY?.96:!q.use?q.make?.96:0:q.make<q.use?.5*q.make/q.use:Math.min(.96,1-.5*q.use/q.make);
let cols=[],list=null,listKey='',goal=null,goalB=[],plan=0;
const aim=()=>Math.max(plan,COLONY.L.length);
function panel(){
  const box=el('section','need well'),top=el('header'),pick=el('div','pick'),less=el('button','','−'),more=el('button','','+'),tubes=el('div','tubes');
  plan=0;
  listKey='';
  goal=el('b');
  less.setAttribute('aria-label','Plan for fewer colonists');
  more.setAttribute('aria-label','Plan for more colonists');
  const go=n=>{plan=Math.max(COLONY.L.length,Math.min(COLONY.MOST,aim()+n));SOUND.play('map');draw()};
  less.onclick=()=>go(-1);
  more.onclick=()=>go(1);
  goalB=[less,more];
  pick.append('Plan for',less,goal,more);
  CREW.hint(pick,()=>'How many colonists you want to have. The gauges and the list show what that takes.');
  const key=el('p','key','What you need');
  top.append(el('h3','','Your base in one day'),key,pick);
  cols=['air','water','food','power','bed'].map((k,i)=>{
    const d=el('div','col'),h=el('h4'),name=el('span'),tube=el('i','tube'),w=el('i','fill'),m=el('b'),u=el('b'),M=el('p','made'),U=el('p','used'),unit=el('small'),is=el('p','is');
    h.append(CREW.icon(k),name);
    tube.append(w);
    const uw=el('span');
    M.append(m,k=='bed'?'built':k=='food'?'grown':k=='air'?'supplied':'made');
    U.append(u,uw);
    d.append(h,unit,tube,M,U,is);
    tubes.append(CREW.hint(d,()=>now(aim())[i].hint()));
    return{d,name,tube,w,m,u,uw,unit,is,key:''}
  });
  list=el('div','list');
  box.append(top,tubes,list);
  draw();
  return box
}
// what runs out first once everything is fine: [for how many more, the piece]
const LIMIT={air:()=>'oxygen',water:()=>WATER.kind(),food:()=>ROUND.farm(),bed:()=>'bunks'};
function next(n){
  const q=now(n).filter(q=>LIMIT[q.k]).sort((a,b)=>a.more-b.more)[0];
  return[q.more,LIMIT[q.k]()]
}
const fixes=n=>now(n).filter(q=>q.more<0||q.night||q.low).sort((a,b)=>(b.low>0)-(a.low>0)).flatMap(q=>q.fix);
function draw(){
  if(!cols.length||!cols[0].d.isConnected&&cols[0].key)return bars();
  const n=aim(),live=COLONY.L.length;
  put(goal,`${n} colonist${n==1?'':'s'}`);
  goalB[0].disabled=n<=live;
  goalB[1].disabled=n>=COLONY.MOST;
  now(n).forEach((q,i)=>{
    const c=cols[i],f=q.k=='power'?kw:num,use=f(q.use),make=q.make==PLENTY?'∞':f(q.make),key=[q.mood,use,make,q.is,n>live].join();
    if(c.key==key)return;
    c.key=key;
    c.d.className='col'+(q.mood?' '+q.mood:'');
    put(c.name,q.n);
    put(c.unit,q.unit);
    put(c.m,make);
    put(c.u,use);
    put(c.uw,n>live||q.k=='bed'?'needed':q.k=='air'?'breathing':'used');
    put(c.is,q.is);
    c.w.style.height=Math.round(level(q)*100)+'%'
  });
  // the list under them: the pieces that are missing, or what will run out first
  const F=fixes(n),key=n+'/'+live+JSON.stringify(F)+(F.length?'':next(n));
  if(key!=listKey){
    listKey=key;
    const head=el('h3','',n>live?F.length?`For ${n} colonists, build`:`You have all you need for ${n}`:F.length?'Build next':'You have all you need');
    list.replaceChildren(head);
    if(!F.length){
      const[m,k]=next(n);
      if(n<COLONY.MOST)list.append(el('p','',m>0?`There is room for ${m>60?'a whole city':m+' more'}.`+(m>60?'':' After that you need'):'For one more you need'));
      if(n<COLONY.MOST&&m<=60)list.append(piece({k,c:1}))
    }else list.append(...wants(n))
  }
  bars()
}
const wants=n=>fixes(n).map(f=>f.k?piece(f):el('p','do',f.t));
// a piece with its picture. A click puts it in your hand, or opens the builder
function piece({k,c}){
  const b=el('button','piece'),i=new Image,t=el('span','',(c>1?c+' × ':'')+PN(k));
  i.alt='';
  i.dataset.t=k;
  if(thumb[k])i.src=thumb[k];
  else if(!TYPES[k])picture(k);
  b.append(i,t);
  b.onclick=()=>build(k);
  return b
}
function build(k){
  CREW.toggle(false);
  if(!D.on||D.in||D.sub||ride)return say('Go to your base with your builder to build this');
  TOOLBAR.use('build');
  if(!TECH.no(k)&&(G.dev||!short(k))&&!(TYPES[k]&&D.dry)){pickPiece(k);if(bp||hold)return lock()}
  TOOLBAR.list(true);
  CATALOG.show(k)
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
return{now,fixes,wants,panel,draw,page,drinks,meals,num}
})();
