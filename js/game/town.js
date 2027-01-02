/* ---------- A good place to live: rooms for your people, how happy they are, and who comes to join them ----------
   Survival only. The rooms and their furniture are modelled in js/venues.js.
   - furnish(m) puts a new room's furniture in. Its price is the empty room plus every piece, so taking it all apart gives back exactly that.
   - Three more bars per person, in c.nd: clean, fun and treat (something nice from the shops). Never a problem when low, they only count for happiness.
   - find(c): what they do in a quiet moment, a task like the ones in COLONY.JOBS. seat(c): a free place at a long table.
   - Happiness (happy) runs from 0 to 1: a bed, being clean, fun, and meals at a table. Nobody ever leaves, falls ill or works less.
   - When the base is happy enough (morale.js), and there are free beds and oxygen, you can call the diving bell for new people (bell.js). Numbers in TUNE. */
const TOWN=(()=>{
const TUNE={
  clean:900,    // seconds from clean to not
  fun:660,
  treat:1100,
  // the size of a small town (Tyler, Dec 29 2026: "lets try to make 10 before the carrier", a trial). Change it here and everything follows:
  // the step `town` in guide.js, the goals that ask for more beds, how full the boats are, and when trains come up. It was 9
  town:10,
  young:2,      // people on a boat until then, however happy they are, as long as everyone has a bed (and a shower and a table in older games)
  low:.45,      // they go and do something about it here
  shop:.2,      // shopping can wait: until here they only go when they feel like it (outings.js)
  share:{start:.3,bed:.2,clean:.15,fun:.2,table:.15}, // what makes them happy, adds up to 1
  nice:.12,     // something nice from the shops comes on top, and makes up for what is missing
};
const DOES={
  wash:['clean',1,14,'Having a shower'],
  wash2:['clean',.35,6,'Washing up'],
  wc:['clean',.3,8,'In the bathroom'],
  bar:['fun',.8,22,'Having a drink at the bar'],
  gym:['fun',.55,30,'Working out'],
  film:['fun',1,40,'Watching a film'],
  pool:['fun',.7,34,'Swimming in the pool'],
  shop:['treat',1,24,'Shopping']
};
let was=0;
/* One boat a day, and no more (Tyler, Jan 2 2027: "we should definitely not have 6 boats of new people per day haha, should be slower").
   How happy the base is decides how many people are on it (morale.js). G.said.boat is set once today's has come, so it is in the save */
const over=()=>!!G.said.boat;

/* ---- the rooms ---- */
const kitOf=t=>PIECES[t]&&PIECES[t].kit||[];
for(const t in PIECES){
  if(PIECES[t].bare)COST[t]=[...COST[PIECES[t].shell]];
  if(!PIECES[t].kit||!PIECES[t].shell)continue;
  COST[t]=COST[PIECES[t].shell].map((n,i)=>PIECES[t].kit.reduce((a,[q])=>a+COST[q][i],n))
}
// from the middle of the room to the sea floor, however it is turned
function each(m,f){
  const[w,d]=dims(m.t,m.r),X=(m.i+(w-1)/2)*CE,Z=(m.k+(d-1)/2)*CE,a=m.r%2?PI/2:0,c=Math.cos(a),s=Math.sin(a);
  for(const[t,x,z,r]of kitOf(m.t))f(t,X+x*c+z*s,Z-x*s+z*c,r+a)
}
const furnish=m=>each(m,(t,x,z,r)=>addItem({t,x,z,y:m.y0+m.l*LV,r,out:0,crop:0,age:0}));
// the picture in the build list, and nothing else
function sample(g,t){
  for(const[q,x,z,r]of kitOf(t)){
    const o=itemG(q);
    o.position.set(x,0,z);
    o.rotation.y=r;
    g.add(o)
  }
}

/* ---- using things ---- */
// the water of a shower, only there while somebody is in it
let rainGeo=null;
function rain(q,on){
  let m=q.g.userData.rain;
  if(!m){
    if(!on)return;
    if(!rainGeo){
      const k=new Kit;
      k.indoor=true;
      for(let i=0;i<46;i++){
        const a=i*2.4,r=.022*Math.sqrt(i)*1.1,h=.1+hash(i,3)*.3,y=.15+hash(i,8)*1.75,o=1+(2.1-y)*.55;
        k.st([Math.sin(a)*r*o,y,-.1+Math.cos(a)*r*o],[Math.sin(a)*r*o*.98,Math.min(2.1,y+h),-.1+Math.cos(a)*r*o*.98],.0035,'#d8f4ff',4,.5)
      }
      rainGeo=k.geo()
    }
    m=q.g.userData.rain=new T.Mesh(rainGeo,mHull);
    q.g.add(m)
  }
  m.visible=on;
  m.rotation.y=(R()*8|0)*.8;
  m.position.y=-.03+R()*.06
}
const at=(q,u)=>{const c=Math.cos(q.r),s=Math.sin(q.r);return new T.Vector3(q.x+u[0]*c+u[2]*s,q.y+u[1],q.z-u[0]*s+u[2]*c)};
const busy=(c,q,i)=>COLONY.L.some(o=>o!=c&&o.task&&o.task.q==q&&o.task.n==i);
const works=q=>!q.out&&cellAt(q.x,q.y+.5,q.z)&&POWER.on(q);
const serves=q=>works(q)&&KEEPER.open(q); // a shop needs somebody working in it (keeper.js)
// swimmers go round an oval this much narrower than it is long
const LANE=.8/1.15,ss2=v=>{const u=Math.max(0,Math.min(1,v));return u*u*(3-2*u)};
// `rest` is furniture that is only for sitting (outings.js)
const seats=q=>ITEMS[q.t].uses||ITEMS[q.t].rest;
let walled=new Set,walledAt=-1;
const seatId=(q,i)=>q.t+q.x.toFixed(1)+','+q.z.toFixed(1)+','+q.y.toFixed(1)+','+i;
function shut(q,i){walled.add(seatId(q,i))}
function open(q,i){
  if(walledAt!=SPOTS.version){walledAt=SPOTS.version;walled.clear()}
  return!walled.size||!walled.has(seatId(q,i))
}
// one use of a piece of furniture: walk up to it, get on, and get off again at the end. secs, then done()
function use(c,q,i,o,secs,done){
  const u=seats(q)[i],to=at(q,u),p=COLONY.standBy(to.x,to.z,q.y,.05,q.r+u[3]);
  const hop=ITEMS[q.t].does=='pool';
  if(!p)return null;
  // walled in by tables or plants: nobody sits there until something is moved
  if(!AFOOT.ok(p)||!hop&&Math.hypot(p.x-to.x,p.z-to.z)>1.3){
    if(SPOTS.on)shut(q,i);
    return null
  }
  const yaw=q.r+u[3],where=q.x+','+q.y+','+q.z+','+q.r;
  return{key:'use'+q.x.toFixed(1)+','+q.z.toFixed(1)+','+q.y.toFixed(1)+','+i,job:'care',score:8,x:p.x,y:p.y,z:p.z,yaw:q.r+u[3],out:false,q,n:i,pose:u[4],up:u[5],...o,step(c,dt){
    if(!base.it.includes(q)||where!=q.x+','+q.y+','+q.z+','+q.r){
      // it was taken away or moved while they sat on it
      if(c.back)c.p.copy(c.back);
      c.back=c.sat=null;
      return true
    }
    c.back=p; // where they get off, also if something calls them away
    const end=c.t>secs;
    c.over=0;
    if(ITEMS[q.t].does=='wash')rain(q,!end);
    if(hop){
      // over the rim, round and round if they swim, and out again
      const lap=u[4]=='crawl'&&ITEMS[q.t].lap?.(u[6],Math.max(0,Math.min(c.t,secs)-1)*.48),
        w=u[4]=='crawl'&&!lap?Math.max(0,Math.min(c.t,secs)-1)*.42:0,co=Math.cos(w),si=Math.sin(w),
        g=ss2(end?1-(c.t-secs)/1.1:c.t),v=at(q,lap?[lap[0],u[1],lap[1]]:w?[u[0]*co+u[2]/LANE*si,u[1],(u[2]/LANE*co-u[0]*si)*LANE]:u);
      this.yaw=lap?q.r+lap[2]:yaw+w;
      c.p.lerpVectors(p,v,g);
      c.p.y+=Math.sin(g*Math.PI)*.75
      if(end)c.pose='stand'
    }else{
      // they walk up to it, and away again. Only the last bit, sitting down, is not a step
      const g=end?p:to,dx=g.x-c.p.x,dz=g.z-c.p.z,d=Math.hypot(dx,dz);
      // a seat: they stop in front of it, turn round and sit down. Anything else they step onto
      const sits=u[4]=='sit',near=sits?.5:.3;
      if(!end&&d<near&&!this.on){
        this.turn=(this.turn||0)+dt;
        this.from=this.from||Math.max(d,.05);
        this.on=!sits||this.turn>.1+Math.abs(angle(yaw-c.yaw))*.16
      }
      if(!end&&!this.on&&this.turn){
        c.pose='stand';
        this.yaw=yaw
      }else if(end&&BODIES.up(c,p,dt)){
        this.yaw=yaw;
        return false
      }else if(end||!this.on){
        const s=Math.min(d,COLONY.TUNE.walk*dt);
        if(d>.01){
          c.p.x+=dx/d*s;
          c.p.z+=dz/d*s
        }
        c.p.y=mix(c.p.y,g.y,Math.min(1,dt*6));
        c.pose=d>.02?'walk':'stand';
        this.yaw=d>.12?Math.atan2(dx,dz):end?this.yaw:yaw;
        if(end&&d>.02&&c.t<secs+4)return false
      }else{
        this.yaw=yaw;
        // onto a bench from behind or from the end: the legs go over it, not through it
        const s=Math.sin(yaw),k=Math.cos(yaw),front=((p.x-to.x)*s+(p.z-to.z)*k)>.2;
        c.sat={p:to,front};
        c.over=front||u[4]!='sit'?0:Math.sin(Math.min(1,d/this.from)*Math.PI);
        c.p.lerp(to,Math.min(1,dt*(front?4.5:3)))
      }
    }
    if(c.t<secs+(hop?1.1:.3))return false;
    c.sat=null;
    c.p.copy(p);
    c.back=null;
    done();
    return true
  }}
}
function free(c,ok){
  const L=[];
  for(const q of base.it){
    const U=seats(q);
    if(!U||!ok(ITEMS[q.t])||!serves(q))continue;
    U.forEach((_,i)=>{if(open(q,i)&&!busy(c,q,i))L.push([q,i])})
  }
  return L
}
// one of the places close by, so nobody crosses the whole city for a chair
const pick=(c,L,n=12)=>L.length?COLONY.nearest(c,L,s=>s[0])[R()*Math.min(L.length,n)|0]:null;
// a meal or a drink sitting down
function seat(c,o,secs,done){
  const s=pick(c,free(c,d=>d.eat));
  return s&&use(c,s[0],s[1],o,secs,()=>{c.nd.table=1;done()})
}
const has=k=>base.it.some(q=>{const d=ITEMS[q.t].does;return d&&DOES[d][0]==k&&serves(q)});
// they pay with something they found: one piece of what you have least of
function bought(c,q){
  GOODS.sell(q);
  const k=['iron','sand','copper'].reduce((a,b)=>G.res[b]<G.res[a]?b:a);
  if(STORES.full(k))return;
  G.res[k]++;
  resHud()
}
// some time with something in DOES. stay: how much longer than usual
function enjoy(c,q,i,stay){
  const does=ITEMS[q.t].does,[k,v,secs,text]=DOES[does];
  return use(c,q,i,{text,mug:does=='bar'},secs*stay,()=>{
    c.nd[k]=Math.min(1,(c.nd[k]||0)+v);
    if(does=='pool')c.nd.clean=Math.min(1,c.nd.clean+.5);
    if(k=='treat')bought(c,q)
  })
}
function find(c){
  const n=c.nd;
  if(!n)return null;
  for(const k of n.clean<n.fun?['clean','fun','treat']:['fun','clean','treat']){
    if((n[k]??0)>(k=='treat'?TUNE.shop:TUNE.low))continue;
    const L=free(c,d=>d.does&&DOES[d.does][0]==k&&(k!='clean'||n.clean+DOES[d.does][1]>.6||d.does=='wash'));
    const s=k=='clean'?pick(c,L,4):OUTINGS.choose(c,L),t=s&&enjoy(c,s[0],s[1],1);
    if(!t)continue;
    if(k!='clean')OUTINGS.went(c,s[0]);
    return t
  }
  return null
}

/* ---- happiness ---- */
function tick(c,dt){
  const n=c.nd;
  n.clean=Math.max(0,(n.clean??.6)-dt/TUNE.clean);
  n.fun=Math.max(0,(n.fun??.6)-dt/TUNE.fun);
  n.treat=Math.max(0,(n.treat||0)-dt/TUNE.treat);
  n.table=Math.max(0,(n.table||0)-dt/900);
  if(c.pose=='sleep')n.bed=1;
  else if(c.pose=='floor')n.bed=0
}
// more that makes one person happier, from other files: functions of a person that return 0 to 1. Each is worth up to TUNE.nice
const BONUS=[];
const happy=c=>{
  const n=c.nd,s=TUNE.share,lot=v=>Math.min(1,(v||0)/.4);
  return n?Math.min(1,s.start+s.bed*(n.bed||0)+s.clean*lot(n.clean)+s.fun*lot(n.fun)+s.table*lot(n.table)+TUNE.nice*(lot(n.treat)+BONUS.reduce((a,f)=>a+clamp(f(c)||0,0,1),0))):s.start
};
// one number for each person, 0 to 100, and what would raise it most, in a few words
const score=c=>Math.round(happy(c)*100);
function wants(c){
  const n=c.nd;
  if(!n)return'';
  const lost=k=>TUNE.share[k]*(1-(k=='bed'?n.bed||0:Math.min(1,(n[k]||0)/.4))),k=['bed','clean','fun','table'].sort((a,b)=>lost(b)-lost(a))[0];
  if(lost(k)<.02)return'Has all they need';
  return{bed:beds()<COLONY.L.length?'Needs a bed':'Yet to sleep in a bed',clean:'Could use a shower',fun:'Could use some fun',table:'Yet to eat at a table'}[k]
}
const word=v=>v>.82?'Very happy':v>.62?'Happy':v>.42?'Content':'Settling in';
const all=()=>COLONY.L.length?COLONY.L.reduce((a,c)=>a+happy(c),0)/COLONY.L.length:0;
// what to build for more beds: a dorm, or beds for one that still has room. A new dorm comes empty
const lodge=()=>{
  const t=ROUND.now('dorm');
  return PIECES[t].bare&&base.m.some(m=>m.t==t&&!m.todo&&base.it.filter(q=>ITEMS[q.t].beds&&cellAt(q.x,q.y+.4,q.z)?.m==m).length<3)?'bunks':t
};
const beds=()=>base.it.reduce((n,q)=>n+(q.out||!ITEMS[q.t].beds?0:ITEMS[q.t].beds.length),0);
// beds for somebody new. With the survival rules you sleep at the base yourself, so one stays yours
const vacant=()=>beds()-COLONY.L.length-(G.craft?1:0);
function air(){
  const h=POWER.bases.find(h=>h.g.on&&SUPPORT.air(h).make),a=h&&SUPPORT.air(h);
  return G.easy||!!a&&(a.free||a.make>a.use)
}
const eats=()=>base.it.some(q=>ITEMS[q.t].eat&&works(q));
// a new game on its way to its first small town: nobody waits for happiness or for tomorrow, only for what there is to build
const young=()=>G.fh>0&&COLONY.here&&COLONY.L.length<TUNE.town&&beds()>=COLONY.L.length&&(G.craft||has('clean')&&eats());
// the oxygen the whole small town will need, you too
const airTown=()=>{
  const h=POWER.bases.find(h=>h.g.on&&SUPPORT.air(h).make),a=h&&SUPPORT.air(h);
  return G.easy||!!a&&(a.free||a.make>TUNE.town)
};
/* What stands between this base and a small town, for the step `town` in guide.js: [a short line, the piece to build].
   It asks for all of it right away, beds and air for everyone who is still to come, so there is something to build while the boats are on
   their way. Only when it is all there does it say what you are waiting for, with something that would cheer them up */
function grow(){
  const make=(t,why)=>{
    const L=short(t)?RK.map((k,i)=>[COST[t][i]-G.res[k],k]).filter(a=>a[0]>0).map(([v,k])=>`${v} more ${k}`).join(', ').replace(/, (?=[^,]*$)/,' and '):'';
    return[L?`${why}. Gather ${L}`:why,t]
  };
  if(GUESTS.ask.length)return[coarse?'Tap the people button to say who moves in':'Press T to say who moves in',''];
  if(!has('clean'))return make(ROUND.now('bath'),'Next: a bathroom');
  if(!eats())return make(ROUND.now('canteen'),'Next: a canteen');
  if(!BELL.pads().length)return make('pad','Next: an arrivals dock');
  if(beds()<TUNE.town)return make(lodge(),`Next: ${lodge()=='bunks'?'more beds in your dorm':'a dorm'}. You have ${beds()} beds for ${TUNE.town} people`);
  if(!airTown())return make('oxygen',`Next: an oxygen generator, so there is air for ${TUNE.town}`);
  if(!GUESTS.larder()&&base.food<GUESTS.TUNE.food)return[`Next: food in store, ${Math.floor(base.food)} of ${GUESTS.TUNE.food}. Plant and pick more`,ROUND.farm()];
  const on=BELL.trip||GUESTS.yes.length,wait=on?GUESTS.late()?'They come in the morning':'New people are on their way':over()?'The next boat can come tomorrow':'Somebody will ask to move in soon',
    p=MORALE.ideas().filter(p=>COST[p.id]&&PN(p.id)&&!short(p.id)).sort((a,b)=>b.v-a.v)[0];
  return[p?`${wait}. Meanwhile: ${p.ask||p.n.toLowerCase()} would cheer them up`:wait,p?p.id:'']
}
// what they lack for one more person
function stops(){
  if(vacant()<1)return'Everyone who comes needs a bed. Build one more and somebody new can come.';
  if(!air())return'Add an oxygen generator and somebody new can come.';
  if(base.food<GUESTS.TUNE.food&&!GUESTS.larder())return`With ${GUESTS.TUNE.food} food in store, somebody new will want to come.`;
  return BELL.pads().length?'':'Somebody new wants to come. Build an arrivals dock for the diving bell.'
}
// what would make life better here, or bring somebody new: one line for the panel
const FULL='Everyone who wanted to come is here.';
function next(){
  if(!COLONY.here)return'';
  const n=COLONY.L.length;
  if(beds()<n)return`${lodge()=='bunks'?'Put more beds in your dorm':'Build a dorm'}: ${n-beds()} of them sleep on the floor.`;
  if(!has('clean'))return'A bathroom would make them happier.';
  if(!base.it.some(q=>ITEMS[q.t].eat&&works(q)))return'A canteen would make them happier.';
  if(KEEPER.closed())return'A shop is closed, because nobody works there. Put somebody on shopkeeping.';
  const fun=has('fun')?'':TECH.no('bar')?'A bar or a gym would make them happier. The plans for those come from the aircraft carrier.':'A bar, a gym, a pool or a movie theater would make them happier.';
  if(n>=COLONY.MOST)return fun||(has('treat')?FULL:TECH.no('shops')?'Everyone is here. The plans for shops come from Farewell Harbor.':'Everyone is here. Shops would give them something nice to look forward to.');
  // from here on: what keeps somebody new from coming. The arrivals dock shows this line too
  if(!MORALE.seats())return fun||'When they are happier, somebody new will want to come.';
  if(stops())return stops();
  if(!GUESTS.larder())return`With ${GUESTS.TUNE.food} food in store, somebody new will want to come.`;
  if(GUESTS.busy||BELL.trip)return GUESTS.word();
  if(over())return'The next boat can come tomorrow.'+(MORALE.seats()<3?' The happier your base, the more people are on it.':'');
  return'There is room for somebody new. Somebody will ask to come soon.'
}
// what would make them happier, for the goal line: what daily life lacks first, then the two cheapest things to enjoy
function cheer(){
  if(beds()<COLONY.L.length||!has('clean')||!base.it.some(q=>ITEMS[q.t].eat&&works(q)))return next();
  const price=p=>COST[p.id].reduce((a,b)=>a+b,0),L=MORALE.ideas().filter(p=>COST[p.id]).sort((a,b)=>price(a)-price(b)).slice(0,2);
  return L.length?`What helps: ${L.map(p=>`${p.ask||p.n.toLowerCase()} (+${p.v})`).join(' or ')}.`:next()
}
// the goal line: somebody new would come, if only they were happier or there was a bed. Until there are enough people for a small town
function goal(){
  const n=COLONY.L.length;
  if(G.dev||!COLONY.here||POWER.dim())return null; // nothing counts in the dark, so power comes first
  if(GUESTS.ask.length)return null; // said once, then they wait on the people page
  if(n>=TUNE.town||G.craft)return null; // with the survival rules the town grows as you like, and the panel says what helps
  if(!MORALE.seats()){
    const v=MORALE.now.v,need=MORALE.TUNE.steps[1][0];
    return[`New people come when happiness is ${need}, and it is ${v}. ${cheer()}`,v/need*100]
  }
  // a bed is free, but there is no air, food or dock for one more
  if(beds()>n)return stops()?[stops(),n/TUNE.town*100]:null;
  return[`Somebody new would come if there was a bed: ${beds()} for ${n} ${n==1?'person':'people'}. A dorm has four`,n/TUNE.town*100]
}
// once every landmark is found and nobody needs anything: what keeps the city from growing, or else the next big thing for the skyline
const BIG=['round','bridge','grand','stop','spire','twist','oval','long','wide'];
const built=t=>base.m.some(m=>m.t==t)||base.it.some(q=>q.t==t)||city.b.some(b=>b.t==t);
function dream(){
  if(G.dev||!COLONY.here)return null;
  const n=COLONY.L.length;
  if(n<COLONY.MOST&&MORALE.seats()&&!GUESTS.busy&&!BELL.trip&&!over()&&stops())return[stops(),n/COLONY.MOST*100];
  const t=BIG.find(t=>COST[t]&&!TECH.no(t)&&!built(t));
  if(!t)return null;
  const lack=short(t);
  return[`When you like: your first ${(PIECES[t]?PN(t):TYPES[t].name).toLowerCase()}${lack?'. '+lack:''}`,100]
}
/* The one big thing to build with what a landmark opened, before the way to the next landmark (Tyler, Dec 29 2026: "each landmark plus
   corresponding building"). Only a suggestion: it is for when you are at home, the marker of the next landmark stays, and after HEAD
   seconds the goal line goes on without it. Without the survival rules the one after the Magpie is the step `tower` in guide.js */
const TOP={galleon:'round',wreck:'stop',atlantis:'grand',harbor:'shops'},HEAD=900;
// with the survival rules the monorail waits for the harbor (Tyler, Jan 1 2027), and the first tower
// comes with the carrier (Jan 2)
const topOf=l=>l=='wreck'&&G.craft?'round':TOP[l];
function headline(){
  if(!TECH.tree()||G.dev||GUIDE.at||G.craft&&!COLONY.here)return null; // on your own there is no town to build
  const l=Object.keys(TOP).filter(l=>LOOT.made.has('pack-'+l)).pop(),t=l&&ROUND.now(topOf(l));
  if(!t||TECH.no(t)||built(t)||built(topOf(l))||(G.said['top'+l]||0)>HEAD)return null;
  top=l;
  return[`When you like: your first ${PN(t).toLowerCase()}${short(t)?'. '+short(t):''}`,0]
}
let top='';
function step(dt){
  if(top&&GUIDE.home(140)&&D.on)G.said['top'+top]=(G.said['top'+top]||0)+dt;
  top='';
  if(!COLONY.here||!D.on)return;
  // a new day
  if(city.time<was)delete G.said.boat;
  was=city.time;
}
// how many more people could live here now
function room(){
  const n=COLONY.L.length;
  if(n>=COLONY.MOST||over()||!MORALE.seats()||!air())return 0;
  return Math.max(0,Math.min(COLONY.MOST-n,MORALE.seats(),vacant(),spare()))
}
// how many more people there is air for
function spare(){
  const h=POWER.bases.find(h=>h.g.on&&SUPPORT.air(h).make),a=h&&SUPPORT.air(h);
  return!a||a.free||G.easy?99:Math.floor(a.make-a.use)
}
const came=()=>{G.said.boat=1};
const load=()=>{MORALE.load();SETTLE.load();was=0};

/* ---- the build list ---- */
const ABOUT={
  dorm:'Four beds. Good sleep makes people happy.',
  dormC:'It comes empty. Press F inside to fill it with beds, or place your own.',
  bath:'A shower, a toilet and a washstand.',
  bathC:'Two showers, two toilets and two washstands. Nobody needs one, but people like it.',
  canteen:'A kitchen and a table for six, so they can eat together.',
  bar:'Somewhere to go after work.',
  gym:'Running, lifting and a punching bag.',
  cinema:'Twelve seats and a short film about a lonely fish. The most fun they can have in one evening.',
  swim:'They swim laps, sit in the warm water, and come out clean.',
  depotS:`Holds ${STORES.EACH.depotS} more of each resource. Mine drones land on its roof: room for 3, and every mine needs one.`,
  depot:`Holds ${STORES.EACH.depot} more of each resource. Room for 6 mine drones, which land on its roof. The shelves show what you have.`,
  workshop:'Turns spare ore into goods, and little drones bring them to your shops.',
  shops:'Clothes, toys and flowers. Shoppers pay you with something they found.'
};
const note=t=>ABOUT[t]?' '+ABOUT[t]:'';
return{FULL,goal,grow,young,dream,headline,TUNE,DOES,BONUS,works,free,use,enjoy,furnish,sample,find,seat,tick,happy,score,wants,word,all,beds,vacant,lodge,next,room,spare,came,step,load,note,has}
})();
