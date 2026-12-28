/* ---------- Outings: who goes where in their free time, so every place in the city gets visitors ----------
   Survival only (Tyler, Dec 28 2026: "the people seem to congregate in the movie theater, can we make sure they are using all of our other facilities too?").
   One global: OUTINGS. People used to take the nearest free seat, and a theater has the most seats by far.
   - choose(c,L) picks one of L ([piece, seat] pairs): first the kind of place, then which one, then a seat there.
     Everybody has their own taste, wants something else than last time, and likes a place less the more people are in it already.
   - find(c) is a free moment (pastime.js): any place for fun, a sofa, a small table with a coffee, or a garden.
   REST has the seats of furniture that is only for sitting: like `uses` in the furniture files, but it never counts as fun or as a canteen. */
const OUTINGS=(()=>{
const TUNE={
  again:.12,  // how much they still feel like what they did last time
  before:.45, // and the time before that
  film:.5,    // how often somebody joins a film that is already on
  walk:45,    // metres to walk that make a place half as tempting
  full:45,    // metres they walk further for an empty place instead of a full one
  stay:2.2,   // how much longer they stay than when they only go because they need it. A film is long enough
  linger:.7,  // how often somebody does one more thing on the same floor before they move on
  treat:.7,   // whoever bought something lately doesn't go shopping again
  garden:6    // people strolling in one garden at the same time
};
const side=(x,z=.05)=>[x,0,z,0,'sit',.54];
const REST={
  sofa:[side(-.49),side(.49)],
  sofa2:[side(-.3),side(.3)],
  armch:[side(0)],
  table:[[-.78,0,0,PI/2,'sit',.54],[.78,0,0,-PI/2,'sit',.54]]
};
for(const t in REST)if(ITEMS[t]&&!ITEMS[t].uses)ITEMS[t].rest=REST[t];
const kind=q=>ITEMS[q.t].does||(q.t=='table'?'cafe':ITEMS[q.t].rest?'sofa':'garden');
// a number that is always the same for this person and this kind of place, .6 to 1.6
const taste=(c,k)=>{let h=c.i*37+11;for(const s of k)h=(h*31+s.charCodeAt(0))%9973;return .6+h%101/100};
const floorOf=q=>cellAt(q.x,q.y+.5,q.z)?.m;
const far=(c,q)=>Math.hypot(q.x-c.p.x,q.z-c.p.z)+Math.abs(q.y-c.p.y)*3;
// everybody who is at a place or on their way there
const visits=c=>COLONY.L.filter(o=>o!=c&&o.task&&o.task.q&&base.it.includes(o.task.q)).map(o=>o.task.q);
const any=L=>L[Math.random()*L.length|0];
function group(L,f){
  const M=new Map;
  for(const e of L){const k=f(e);if(!M.has(k))M.set(k,[]);M.get(k).push(e)}
  return M
}
function choose(c,L){
  if(!L.length)return null;
  const V=visits(c),went=c.went||[];
  let K=null,most=-1;
  for(const[k,A]of group(L,e=>kind(e[0]))){
    const n=V.filter(q=>kind(q)==k).length,d=Math.min(...A.map(e=>far(c,e[0])));
    const v=taste(c,k)*(k==went[0]?TUNE.again:k==went[1]?TUNE.before:1)/(1+n)/(1+d/TUNE.walk)*(.4+Math.random());
    if(v>most){most=v;K=[k,A]}
  }
  const[k,A]=K,on=new Map;
  for(const q of V)if(kind(q)==k){const m=floorOf(q);on.set(m,(on.get(m)||0)+1)}
  const places=[...group(A,e=>floorOf(e[0]))],join=k=='film'&&Math.random()<TUNE.film&&places.filter(([m])=>on.get(m));
  let best=null,low=1e9;
  for(const[m,S]of join&&join.length?join:places){
    const n=on.get(m)||0,v=Math.min(...S.map(e=>far(c,e[0])))+TUNE.full*n/(n+S.length)+Math.random()*30;
    if(v<low){low=v;best=S}
  }
  return any(best)
}
// remember it, so the next time is something else
function went(c,q){c.went=[kind(q),(c.went||[])[0]]}
// the plants people like to look at: a garden floor, and the great tree
function gardens(c){
  const V=visits(c).map(floorOf),L=[];
  for(const q of base.it){
    if(q.out||q.t!='bigtree'&&!ITEMS[q.t].grow)continue;
    const m=floorOf(q);
    if(m&&(q.t=='bigtree'||m.use=='garden')&&V.filter(o=>o==m).length<TUNE.garden)L.push([q,-1])
  }
  return L
}
function stroll(c,q){
  const d=ITEMS[q.t],p=COLONY.standBy(q.x,q.z,q.y,Math.max(d.w,d.d)/2+.35,Math.random()*PI*2),secs=24+Math.random()*24;
  return p&&{key:'garden'+c.i,x:p.x,y:p.y,z:p.z,yaw:Math.atan2(q.x-p.x,q.z-p.z),out:false,q,n:-1,pose:'stand',
    text:q.t=='bigtree'?'Admiring the great tree':'Enjoying the garden',step:()=>c.t>secs||!base.it.includes(q)}
}
function find(c){
  if(c.out||!c.nd)return null;
  const fun=d=>d.rest||d.does&&TOWN.DOES[d.does]&&(TOWN.DOES[d.does][0]=='fun'||TOWN.DOES[d.does][0]=='treat'&&(c.nd.treat||0)<TUNE.treat);
  // not onto the sofa you are sitting on yourself
  const mine=e=>D.sit&&Math.hypot(D.sit.x-e[0].x,D.sit.z-e[0].z)<1.4;
  const L=[...TOWN.free(c,fun).filter(e=>!mine(e)),...gardens(c)],m=cellAt(c.p.x,c.p.y+.3,c.p.z)?.m,
    here=Math.random()<TUNE.linger&&L.filter(e=>e[0]!=c.last&&floorOf(e[0])==m),s=choose(c,here&&here.length?here:L);
  if(!s)return null;
  const[q,i]=s,t=i<0?stroll(c,q):ITEMS[q.t].rest?
    TOWN.use(c,q,i,{text:q.t=='table'?'Having a coffee':'Sitting on the sofa',mug:q.t=='table'},30+Math.random()*30,()=>{}):TOWN.enjoy(c,q,i,kind(q)=='film'?1:TUNE.stay);
  if(t){
    went(c,q);
    c.last=q
  }
  return t
}
return{TUNE,REST,choose,went,find,kind}
})();
