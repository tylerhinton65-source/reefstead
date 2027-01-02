/* ---------- Goods: a workshop turns spare ore into things for the shops, and little drones keep the shops stocked ----------
   Survival only (Tyler, Dec 27 2026). One kind of goods, on purpose, so nobody has to plan anything.
   - The machine (`maker`, js/workshop.js) takes ore, always the kind you have most of, and never the last TUNE.keep of a kind: that is yours to
     build with. It needs power. Someone working there makes it twice as fast (the job `goods`). It stops when the stores are full.
   - A little drone (DEPOT.send) flies TUNE.load at a time from the workshop's roof to a shop that runs low.
   - Every shopper takes one (sell, called by town.js). A shop without goods still works as it always did.
   - Shops with something on the shelves raise the base happiness (MORALE.PLACES), by up to TUNE.fun.
   q.age is how far the next piece is, 0 to 100, on a machine, and how many goods are on the shelves, on a shop. Items save it already.
   What is in the stores is `gs` in the save, with whatever is in the air. */
const GOODS=(()=>{
const TUNE={
  ore:4,      // for one piece of goods
  keep:40,    // of each kind of ore, for you
  secs:40,    // to make one
  work:2,     // how much faster with someone there
  store:40,   // room for goods, for each machine
  shelf:10,   // what fits in one shop
  load:5,     // what a drone carries
  fun:8       // happiness when every shop has goods
};
let have=0,wait=0,flights=[],shops=[];
const {BELT,FROM,TO,WARES}=WORKKIT;
const isShop=q=>ITEMS[q.t].does=='shop'&&!/^snack/.test(q.t);
const makers=()=>base.it.filter(q=>q.t=='maker'&&TOWN.works(q));
const room=()=>base.it.filter(q=>q.t=='maker').length*TUNE.store;
const air=()=>flights.reduce((a,f)=>a+f.n,0);
// the ore it would take next, or '' when there is none to spare
const ore=()=>{
  const k=RK.reduce((a,b)=>G.res[b]>G.res[a]?b:a);
  return G.dev||G.res[k]>=TUNE.keep+TUNE.ore?k:''
};
const runs=()=>have<room()&&!!ore();
const rate=q=>(q.busy>0?TUNE.work:1)/TUNE.secs;

function make(q,s){
  let v=(q.age||0)/100+rate(q)*s;
  while(v>=1&&runs()){
    v--;
    if(!G.dev)G.res[ore()]-=TUNE.ore;
    have++;
    resHud()
  }
  q.age=Math.min(100,v*100)
}

/* ---- the drones ---- */
// open water right above a room, where a little drone can start or land
function above(q){
  const c=cellAt(q.x,q.y+.5,q.z);
  if(!c)return null;
  const x=c.i*CE,z=c.k*CE;
  let l=c.m.l;
  for(let i=l;i<=HIGH;i++)if(cm.has(key(c.i,c.k,i)))l=i;
  for(let y=c.m.y0+(l+1)*LV+.9,n=0;n<50;n++,y+=.3)if(DEPOT.clearAt(x,y,z))return{x,y:y-.75,z};
  return null
}
function stock(){
  const M=makers();
  if(!M.length||have<1)return;
  // the emptiest shop first
  const L=shops.filter(q=>(q.age||0)<=TUNE.shelf-TUNE.load&&!flights.some(f=>f.q==q)&&TOWN.works(q)).sort((a,b)=>(a.age||0)-(b.age||0));
  for(const q of L){
    if(have<1||flights.length>=M.length*2)return;
    const m=M.reduce((a,b)=>Math.hypot(b.x-q.x,b.z-q.z)<Math.hypot(a.x-q.x,a.z-q.z)?b:a),from=above(m),to=above(q);
    const f={q,n:Math.min(TUNE.load,Math.floor(have))};
    have-=f.n;
    flights.push(f);
    const done=()=>{
      const i=flights.indexOf(f);
      if(i<0)return; // another game was opened meanwhile
      flights.splice(i,1);
      if(base.it.includes(q))q.age=Math.min(TUNE.shelf,(q.age||0)+f.n);
      else have+=f.n
    };
    from&&to?DEPOT.send(from.x,from.y,from.z,{pad:to,done}):done();
    wait=5; // the next one leaves a little later, so they never start on top of each other
    return
  }
}
// somebody buys something. True when there was anything on the shelves
function sell(q){
  if(!(q.age>=1))return false;
  q.age--;
  return true
}
const joy=()=>{
  const n=shops.length;
  return n?TUNE.fun*shops.filter(q=>q.age>=1&&KEEPER.open(q)).length/n:0
};
MORALE.PLACES.push({id:'workshop',n:'Stocked shops',v:TUNE.fun,pts:joy,ask:'a workshop to stock your shops',when:()=>shops.length>0&&!room()});

/* ---- working there ---- */
COLONY.JOBS.push({id:'goods',n:'Workshop',get now(){return`${Math.floor(have)} goods for the shops`},none:'No workshop yet. It turns spare ore into goods for your shops. Build one from For your people.',
  get t(){return`Makes goods for your shops, twice as fast with someone there. ${Math.floor(have)} in store.`},
  room:()=>base.it.filter(q=>q.t=='maker').length,
  find(c){
    if(!runs())return null;
    for(const q of makers()){
      const key='maker'+Math.round(q.x*4)+','+Math.round(q.z*4)+','+Math.round(q.y);
      if(COLONY.L.some(o=>o!=c&&o.task&&o.task.key==key))continue;
      const s=Math.sin(q.r),k=Math.cos(q.r),p=COLONY.standBy(q.x+k*.62+s*1.02,q.z-s*.62+k*1.02,q.y,.05,q.r);
      if(!p)continue;
      return{key,x:p.x,y:p.y,z:p.z,yaw:q.r+PI,out:false,pose:'desk',score:1.5,text:'Making goods in the workshop',step(c){
        if(!base.it.includes(q)||!runs())return true;
        q.busy=.5;
        return c.t>60
      }}
    }
    return null
  }});

/* ---- every frame ---- */
function look(q,dt){
  const A=q.g.userData.an,on=TOWN.works(q)&&runs();
  if(!A||cam.position.distanceTo(q.g.position)>30)return;
  q.run=mix(q.run||0,on?q.busy>0?1.6:1:0,Math.min(1,dt*2));
  q.turn=((q.turn||0)+q.run*dt*.09)%1;
  // four things on the belt, and the arm goes along with one of them, then back for the next
  WARES.forEach((_,i)=>{
    const u=(q.turn+i/4)%1,m=A[i+1][0];
    m.position.set(mix(FROM,TO,u),BELT,0);
    m.scale.setScalar(Math.max(.01,Math.min(1,u*12,(1-u)*12)))
  });
  const u=q.turn*4%1,go=u<.7?u/.7:1-ss(.7,1,u);
  A[0][0].position.x=mix(.35,1.05,go);
  A[0][0].position.y=u<.7?-.06*Math.sin(u/.7*PI)-.2:0
}
function step(dt){
  if(!G.story)return;
  for(const q of base.it){
    if(q.t!='maker')continue;
    q.busy=Math.max(0,(q.busy||0)-dt);
    if(TOWN.works(q)&&runs())make(q,dt);
    look(q,dt)
  }
  if((wait-=dt)>0)return;
  wait=2;
  // what was on the shelves of a shop that is gone goes back to the stores
  const now=base.it.filter(isShop);
  for(const q of shops)if(!now.includes(q)&&q.age>=1){have+=q.age;q.age=0}
  shops=now;
  stock()
}
// time that passes while you sleep
function skip(s){for(const q of makers())if(runs())make(q,s)}

/* ---- what the player reads ---- */
ITEMS.maker.text=q=>`Turns ${TUNE.ore} spare ore into goods, and drones bring them to your shops. ${Math.floor(have)} of ${room()} in store. `+(
  !TOWN.works(q)?'It has no power.':
  have>=room()?shops.length?'The stores and shops are full, so it rests.':'The stores are full. Build some shops.':
  !ore()?`It rests until you have more than ${TUNE.keep+TUNE.ore} of some ore, so there is always enough left for you.`:
  q.busy>0?'Someone is working here, so it goes twice as fast.':'Someone working here makes it twice as fast.');
for(const t in ITEMS)if(ITEMS[t].does=='shop'&&!/^snack/.test(t))ITEMS[t].text=q=>q.age>=1?`${q.age} of ${TUNE.shelf} goods on the shelves.`:
  room()?'Nothing new on the shelves yet. A drone is bringing goods as soon as there are some.':'People like to look around here. With a workshop there would be new things to buy.';

const dump=()=>have||flights.length?{gs:Math.floor(have+air())}:{};
function load(s){have=Math.max(0,s.gs|0);flights=[];wait=0;shops=base.it.filter(isShop)}
return{TUNE,make,sell,step,skip,dump,load,joy,above,flights:()=>flights,get have(){return have},set have(v){have=v},get shops(){return shops}}
})();
