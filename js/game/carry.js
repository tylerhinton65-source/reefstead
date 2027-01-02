/* ---------- Carrying what comes from far away ----------
   Fire glass, pearls and kelp silk don't land in the stores the moment you pick them up: you carry them home (Tyler, Dec 29 2026, about
   Planet Crafter: "bring resources in from other biomes, thats where i spend half my time"). Iron, sand and copper stay as they were.
   - By hand you hold HAND pieces, all kinds together. Climb into your sub and they go into its hold (HOLD), so you can fill up again.
   - They count (HAUL.earn) once you put them in a warehouse of yours, standing in it, with E (Tyler, Jan 2 2027: "tell us to deposit it in a
     warehouse as we get closer to base again and require that"). What lies in a sub parked within SUBNEAR goes with it.
     A warehouse closer than APART to where you found them doesn't count, or one beside the kelp would save you every trip.
   - When your stores are full of it (stores.js) you keep it with you.
   - Nothing is ever lost, also not when you run out of air. A full bag leaves what is there for next time.
   - Only games with tech packs (tree 2 and later) work like this. Older games, dev mode and the finished city get everything at once.
   CARRY.take(k,n)  you pick up n of k. Gives back how many you had room for
   CARRY.full()     no room left. tell(): says so
   CARRY.count(k)   how many you have with you or in a sub, but not in your stores yet
   CARRY.byhand()   this game works like that. store(): the nearest warehouse that counts, {x,y,z}, or null
   `ca` in the save: b what you hold, s where it is from, h what each sub holds. */
const CARRY=(()=>{
const HAND=15,HOLD={tadpole:30,minnow:60,manatee:120},APART=200;
const SUBNEAR=150;
const KINDS=HAULKIT.MATS.map(m=>m.k),NAMES=Object.fromEntries(HAULKIT.MATS.map(m=>[m.k,m.n.toLowerCase()]));
let bag={},holds={},from=null,wait=0,hush=0,last='silk';
const on=()=>G.story&&!G.dev&&G.tree>=2;
const sum=o=>KINDS.reduce((n,k)=>n+(o[k]||0),0);
const words=o=>KINDS.filter(k=>o[k]).map(k=>`${o[k]} ${NAMES[k]}`).join(' and ');
const holdOf=e=>holds[e.i]??={};
const free=()=>on()?Math.max(0,HAND-sum(bag)):1e9;
const full=()=>!free();
function move(a,b,room){
  for(const k of KINDS){
    const n=Math.min(a[k]||0,room);
    if(!n)continue;
    a[k]-=n;
    b[k]=(b[k]||0)+n;
    room-=n
  }
}
function take(k,n){
  last=k;
  if(!on()){
    n=Math.min(n,STORES.room(k));
    if(n)HAUL.earn(k,n);
    return n
  }
  n=Math.min(n,free());
  if(!n)return 0;
  bag[k]=(bag[k]||0)+n;
  from=[Math.round(D.p.x),Math.round(D.p.z)];
  G.said[k+'got']=1;
  if(!G.said.carry){G.said.carry=1;say(`You can carry ${HAND}. Put it in a warehouse at home`)}
  resHud();
  return n
}
function tell(){
  if(!on())return STORES.tell(last);
  if(hush>0)return;
  hush=8;
  got(fleet.length?'You carry all you can. Load your sub, or take it to a warehouse':'You carry all you can. Take it to a warehouse')
}
// the warehouses that count for what you found at `from`
const houses=()=>base.m.filter(DEPOT.is).map(m=>{
  const[w,d]=dims(m.t,m.r);
  return{x:(m.i+(w-1)/2)*CE,y:m.y0+m.l*LV,z:(m.k+(d-1)/2)*CE,m}
}).filter(h=>!from||Math.hypot(h.x-from[0],h.z-from[1])>APART);
const gap=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const store=()=>houses().sort((a,b)=>gap(a,D.p)-gap(b,D.p))[0]||null;
// what you can put away here: what you hold and the holds of the subs parked close by. L: [], or null when this is no warehouse
function here(){
  const c=D.dry&&cellAt(D.p.x,D.feet+.5,D.p.z);
  if(!c||!DEPOT.is(c.m)||!houses().some(h=>h.m==c.m))return null;
  return[bag,...fleet.filter(e=>gap(e.s.p,D.p)<SUBNEAR&&holds[e.i]).map(holdOf)].filter(sum)
}
NEAR.L.push(()=>{
  if(!on()||!sum(bag)&&!Object.values(holds).some(sum))return null;
  const L=here();
  if(!L||!L.length)return null;
  const all={};
  for(const o of L)for(const k of KINDS)if(o[k])all[k]=(all[k]||0)+o[k];
  // a small score, so whatever you look at straight on comes first
  return{v:.06,n:`Put ${words(all)} in the warehouse`,f:()=>unload(...L)}
});
function unload(...L){
  const all={};
  let stays='';
  for(const o of L)for(const k of KINDS){
    const n=Math.min(o[k]||0,STORES.room(k));
    if(n){
      o[k]-=n;
      all[k]=(all[k]||0)+n;
      HAUL.earn(k,n)
    }
    if(o[k])stays=k
  }
  // no room for it at home: you keep it until there is
  if(stays)STORES.tell(stays);
  if(!sum(all))return;
  got(`In your stores: ${words(all)}`);
  SOUND.pick();
  save()
}
function step(dt){
  hush-=dt;
  if(!G.story||(wait-=dt)>0)return;
  wait=.4;
  // dev mode was switched on: nothing is carried there
  if(!on())return unload(bag,...Object.values(holds));
  if(!D.on&&!D.in)return;
  const e=D.sub;
  if(e&&sum(bag)){
    const h=holdOf(e),n=sum(bag);
    move(bag,h,HOLD[e.k]-sum(h));
    const put=n-sum(bag);
    if(put){got(`Loaded: ${sum(h)} of ${HOLD[e.k]} in the ${e.d.name}`);resHud();save()}
  }
}
// into the locker of your camp and back out of it (camp.js): how many really moved
function pass(k,n){
  n=n>0?Math.min(n,free()):Math.max(n,-(bag[k]||0));
  if(!n)return 0;
  bag[k]=(bag[k]||0)+n;
  resHud();
  return n
}
const count=k=>(bag[k]||0)+Object.values(holds).reduce((n,h)=>n+(h[k]||0),0);
// for the lists of what you own
function row(){
  if(!on())return[];
  const e=D.sub,n=sum(bag),h=e?sum(holdOf(e)):0,L=[];
  if(e&&h)L.push([`In the ${e.d.name}`,`${h}/${HOLD[e.k]}`,'#6ff5e2']);
  if(n)L.push(['Carrying',`${n}/${HAND}`,'#ffd9a0']);
  return L
}

/* When you black out, what you hold stays there in a bag (warm.js). drop() gives it, or null. back(o) takes as much as you can carry
   and gives what is left over, or null */
const held=()=>on()?sum(bag):0;
function drop(){
  if(!held())return null;
  const o={b:some(bag),s:from};
  bag={};
  return o
}
function back(o){
  const b={...o.b};
  move(b,bag,free());
  from=o.s||from;
  return sum(b)?{b:some(b),s:o.s}:null
}

/* ---- saves ---- */
const some=o=>Object.fromEntries(KINDS.filter(k=>o[k]).map(k=>[k,o[k]]));
function dump(){
  const h=Object.entries(holds).filter(q=>sum(q[1])).map(([i,o])=>[+i,some(o)]);
  return sum(bag)||h.length?{ca:{b:some(bag),s:from,h}}:{}
}
function load(s){
  const q=s.ca||{};
  bag={...q.b};
  from=q.s||null;
  holds=Object.fromEntries((q.h||[]).map(([i,o])=>[i,{...o}]));
  wait=.4
}
return{HAND,HOLD,on,byhand:on,store,take,pass,bag:k=>bag[k]||0,free,full,tell,count,held,drop,back,row,step,dump,load}
})();
