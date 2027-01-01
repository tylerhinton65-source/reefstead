/* ---------- What the colonists need: air, water and food. They look after it all by themselves ----------
   Three bars each, 1 is full. Nothing bad ever happens: when a bar gets low they go and see to it, and the pod always helps for free.
   - Air drops while they are in the sea, and fills in a room with power (as far as yours would) or beside the pod.
   - Water: a drink in the kitchen when the base has a water filter with power, else at the filter, else from the pod.
   - Food: a cooked meal in the kitchen when there is food in store, else straight from a ripe bed, else a snack from the stores, else the pod.
   One meal costs one food. The pod only fills them halfway, so a base of their own saves them trips.
   colony.js asks: tick (every frame), low (must they go up for air now?) and find (a task, like the ones in COLONY.JOBS, or null). */
const CARE=(()=>{
const TUNE={
  air:240,       // seconds a tank lasts
  water:600,     // seconds from full to empty
  food:840,
  asleep:.25,    // how much slower the bars drop in bed
  gasp:.28,      // they head home for air here
  low:.4,        // they go for a drink or a meal here
  also:.75,      // in the kitchen they have the other one too if it is under this
  cooked:.75,    // how much a cooked meal fills, for one food
  fresh:.5,      // and one straight from the bed or the stores
  pod:.6,        // the pod fills them to here
  keep:2         // the last food in store is yours
};
const NAMES=[['air','Air'],['water','Water'],['food','Food']];
const FROM=[[1,.72,.52],[1,.55,.8],[1,.85,.62]]; // how they are when they arrive, so they don't all eat at once
const news=i=>({air:FROM[i%3][0],water:FROM[i%3][1],food:FROM[i%3][2]});
const told=new Set;
const pod=()=>podB()||{x:0,z:0,y:H(0,0)};
const byPod=p=>{const b=pod();return Math.hypot(p.x-b.x,p.z-b.z)<11};
const p0=new T.Vector3;

/* ---- every frame ---- */
function tick(c,dt){
  const n=c.nd=c.nd||news(c.i),s=dt*(c.pose=='sleep'||c.pose=='floor'?TUNE.asleep:1);
  n.water=Math.max(0,n.water-s/TUNE.water);
  n.food=Math.max(0,n.food-s/TUNE.food);
  // how full the tank gets here, asked for twice a second
  if((c.sniff=(c.sniff||0)-dt)<=0){
    c.sniff=.5;
    p0.set(c.p.x,c.p.y+1.62,c.p.z);
    c.fresh=c.out?byPod(c.p)?1:0:SUPPORT.airOn(p0)
  }
  if(c.fresh>n.air)n.air=Math.min(c.fresh,n.air+dt/8);
  else if(c.out||!c.fresh)n.air=Math.max(0,n.air-dt/TUNE.air) // also inside, when there is too little oxygen in the base
}
const low=c=>c.out&&c.nd&&c.nd.air<TUNE.gasp&&!c.fresh;

/* ---- where to go ---- */
const inside=q=>!q.out&&cellAt(q.x,q.y+.5,q.z);
// a place at the counter for each of them, with their backs to the room
function counter(c,q){
  const f=ITEMS[q.t].d/2+.42;
  // a built-in kitchen says where people are served
  for(const[u,,v]of ITEMS[q.t].front||[]){
    const x=q.x+Math.sin(q.r)*v+Math.cos(q.r)*u,z=q.z+Math.cos(q.r)*v-Math.sin(q.r)*u;
    if(canStand(x,z,q.y)&&MANNERS.free(c,x,z,q.y))return new T.Vector3(x,q.y,z)
  }
  for(const s of[0,-.75,.75]){
    const x=q.x+Math.sin(q.r)*f+Math.cos(q.r)*s,z=q.z+Math.cos(q.r)*f-Math.sin(q.r)*s;
    if(canStand(x,z,q.y)&&MANNERS.free(c,x,z,q.y))return new T.Vector3(x,q.y,z)
  }
  return COLONY.standBy(q.x,q.z,q.y,.9,q.r)
}
const kitchen=c=>COLONY.nearest(c,base.it.filter(q=>(q.t=='kitchen'||ITEMS[q.t].cook)&&inside(q)&&POWER.on(q)))[0];
const filter=()=>base.it.find(q=>WATER.is(q)&&WATER.ready(q)>0);
// a drink out of its tank: as much as they are short of
const drinkUp=c=>{const f=filter();if(f){WATER.sip(f,1-c.nd.water);c.nd.water=1}};
const task=(c,p,yaw,o)=>({key:'care'+c.i,job:'care',score:9,x:p.x,y:p.y,z:p.z,yaw,...o});
const fill=(c,k,v)=>{c.nd[k]=Math.min(1,c.nd[k]+v)};
function meal(c,v){
  if(base.food<1)return;
  base.food--;
  fill(c,'food',v);
  resHud()
}
// at the pod: air, a drink and a snack, whatever they came for
function atPod(c,text){
  const b=pod(),a=2.6+c.i*.5,x=b.x+Math.sin(a)*7.5,z=b.z+Math.cos(a)*7.5;
  return task(c,{x,y:H(x,z)+1.8,z},a+PI,{out:true,pose:'swim',text,step(){
    const n=c.nd;
    if(n.air<.98)return false;
    n.water=Math.max(n.water,TUNE.pod);
    n.food=Math.max(n.food,TUNE.pod);
    return true
  }})
}
// a cooked meal sitting down together, when there is a kitchen, a free place at a table and food in store
const dine=c=>base.food>TUNE.keep&&kitchen(c)&&TOWN.seat(c,{text:'Eating at the table',bowl:true},14,()=>{
  meal(c,TUNE.cooked);
  drinkUp(c)
});
function drink(c){
  // thirst comes before hunger: whoever could eat too sits down for both, or nobody would ever use the table
  const both=c.nd.food<TUNE.also&&filter()&&dine(c);
  if(both)return both;
  const f=filter(),k=f&&kitchen(c),p=k&&counter(c,k);
  if(p)return task(c,p,k.r+PI,{out:false,pose:'eat',mug:true,text:'Having a drink in the kitchen',step(){
    if(c.t<4)return false;
    drinkUp(c);
    if(c.nd.food<TUNE.also&&base.food>TUNE.keep)meal(c,TUNE.cooked);
    return true
  }});
  if(!f)return atPod(c,'Getting a drink from your '+podWord());
  const r=ITEMS[f.t].d/2+.8,q=f.out?{x:f.x+Math.sin(f.r)*r,y:f.y+1.2,z:f.z+Math.cos(f.r)*r}:COLONY.standBy(f.x,f.z,f.y,r,f.r);
  return q&&task(c,q,Math.atan2(f.x-q.x,f.z-q.z),{out:!!f.out,pose:'desk',text:'Getting a drink at the water filter',step(){
    if(c.t<4)return false;
    drinkUp(c);
    return true
  }})
}
function eat(c){
  const stock=base.food>TUNE.keep,k=stock&&kitchen(c),sit=dine(c);
  if(sit)return sit;
  const p=k&&counter(c,k);
  if(p)return task(c,p,k.r+PI,{out:false,pose:'eat',text:'Having a meal in the kitchen',step(){
    if(c.t<9)return false;
    meal(c,TUNE.cooked);
    if(c.nd.water<TUNE.also)drinkUp(c);
    return true
  }});
  // straight from the bed: the rest of what was ripe goes into the stores
  const ripe=base.it.find(q=>ITEMS[q.t].grow&&inside(q)&&q.crop&&stage(q)>2&&!COLONY.L.some(o=>o!=c&&o.task&&o.task.bed==q));
  const w=ripe&&Math.max(ITEMS[ripe.t].w,ITEMS[ripe.t].d)/2,b=ripe&&COLONY.standBy(ripe.x,ripe.z,ripe.y,w*.7+.3,ripe.r);
  if(b)return task(c,b,Math.atan2(ripe.x-b.x,ripe.z-b.z),{bed:ripe,out:false,pose:'eat',text:`Eating fresh ${CROPS[ripe.crop].n.toLowerCase()}`,step(){
    if(c.t<7)return false;
    if(base.it.includes(ripe)&&ripe.crop&&stage(ripe)>2)FARMING.pick(ripe);
    meal(c,TUNE.fresh);
    return true
  }});
  const q=stock&&(base.it.find(q=>q.t=='table'&&inside(q))||base.it.find(q=>inside(q)&&!q.link&&!ITEMS[q.t].flat&&!ITEMS[q.t].wall)),s=q&&COLONY.standBy(q.x,q.z,q.y,Math.max(ITEMS[q.t].w,ITEMS[q.t].d)*.4+.3,c.i*2.1);
  if(s)return task(c,s,Math.atan2(q.x-s.x,q.z-s.z),{out:false,pose:'eat',text:'Having a snack',step(){
    if(c.t<7)return false;
    meal(c,TUNE.fresh);
    return true
  }});
  return atPod(c,'Getting food from your '+podWord())
}
// once per game: why they keep swimming to the pod
function hint(c,k){
  if(told.has(k)||!D.on)return;
  told.add(k);
  const why=k=='food'?'hungry, so the '+podWord()+' is sharing its food. Grow some and they\'ll eat at home':'thirsty, so the '+podWord()+' is sharing its water. A water filter with power lets them drink at home';
  say(`${c.w.n} is ${why}.`)
}
function find(c){
  const n=c.nd;
  if(!n)return null;
  if(n.air<TUNE.gasp)return c.out||!c.fresh?atPod(c,'Getting air from your '+podWord()):null;
  for(const k of n.water<n.food?['water','food']:['food','water']){
    if(n[k]>TUNE.low)continue;
    const q=k=='food'?eat(c):drink(c);
    if(q&&/(pod|boat)$/.test(q.text))hint(c,k);
    if(q)return q
  }
  return null
}
// what they say about it when you talk to them
function mood(c){
  const n=c.nd;
  if(!n||c.task&&c.task.job=='care')return'';
  return TOWN.happy(c)>.82?' I love it here!':n.food<.5?' Getting a bit hungry.':n.water<.5?' I could use a drink soon.':''
}
// the three bars, then what counts for happiness (town.js)
const MORE=['clean','fun','table','bed','treat'];
const dump=c=>c.nd?[...NAMES.map(([k])=>k),...MORE].map(k=>+(c.nd[k]||0).toFixed(2)):0;
const load=a=>Array.isArray(a)?{air:clamp(+a[0]||0,0,1),water:clamp(+a[1]||0,0,1),food:clamp(+a[2]||0,0,1),...Object.fromEntries(MORE.map((k,i)=>[k,a[i+3]]).filter(q=>q[1]!=null))}:null;
return{TUNE,NAMES,tick,low,find,mood,dump,load,fresh:()=>told.clear()}
})();
