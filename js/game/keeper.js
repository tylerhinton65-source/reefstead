/* ---------- Shopkeepers: a shop is open while somebody works there ----------
   Survival only (Tyler, Jan 1 2027: "In order to have shops, we should make sure someone is working it, we should add that option").
   One global: KEEPER.
   - The job `shop` stands with the other jobs in the people panel. People without a job take turns in the shops by themselves, half of everybody
     at most, so a base with people to spare needs no planning.
   - Closed means: nobody goes shopping there, and it counts for nothing in the base happiness. It is never broken and nothing is lost.
   - A shop stays open for TUNE.grace seconds while its keeper eats, drinks or takes a break, and all night. A game that was just opened starts
     with every shop open, and with free building (G.dev) they are always open.
   Snack bars serve themselves, and so does everything that is not a shop.
   q.kept is how many seconds it stays open without anybody there. It is not saved. */
const KEEPER=(()=>{
const TUNE={
  grace:240,  // seconds
  shift:75,   // how long they stay before they look after themselves
  wave:45     // seconds between two hellos to you
};
// where the keeper stands, in the piece's own measures: beside the till in a shop you walk into, at the end of a stall
const AT={1:[.58,.3],7:[1.4,.2],0:[1.72,.35]};
const is=q=>ITEMS[q.t].does=='shop'&&!/^snack/.test(q.t);
const shops=()=>base.it.filter(q=>is(q)&&TOWN.works(q));
const open=q=>!is(q)||G.dev||q.kept>0;
const key=q=>'shop'+Math.round(q.x*4)+','+Math.round(q.z*4)+','+Math.round(q.y);
const who=q=>COLONY.L.find(c=>c.task&&c.task.key==key(q));
const closed=()=>shops().filter(q=>!open(q)).length;
function spot(q,side){
  const[x,z]=AT[+(/\d$/.exec(q.t)||[0])[0]]||AT[0],s=Math.sin(q.r),c=Math.cos(q.r),X=x*side;
  return COLONY.standBy(q.x+X*c+z*s,q.z-X*s+z*c,q.y,.02,q.r)
}
COLONY.JOBS.push({id:'shop',n:'Shopkeeping',get now(){const n=shops().length,c=closed();return c?`${c} of ${n} ${n==1?'shop':'shops'} closed`:n==1?'Your shop is open':`All ${n} shops open`},none:'No shop yet. People love to go shopping, and every shop needs somebody who works there.',
  get t(){const n=closed();return'One person in each shop keeps it open. '+(n?`${n} ${n==1?'is':'are'} closed now.`:'All of them are open.')},
  room:()=>base.it.filter(is).length,
  find(c){
    // helpers take turns in the shops, but never more than half of everybody: there is other work too
    if(c.role!='shop'&&COLONY.L.filter(o=>o!=c&&o.role!='shop'&&o.task&&o.task.job=='shop').length>=Math.ceil(COLONY.L.length/2))return null;
    let b=null,low=1e9;
    for(const q of shops()){
      if(COLONY.L.some(o=>o!=c&&o.task&&o.task.key==key(q)))continue;
      // the one that has been alone the longest
      const v=q.kept||0;
      if(v<low){low=v;b=q}
    }
    if(!b)return null;
    const q=b,p=spot(q,1)||spot(q,-1);
    if(!p||!AFOOT.ok(p))return null;
    return{key:key(q),x:p.x,y:p.y,z:p.z,yaw:q.r+(AT[1][0]&&Math.atan2(-.35,1)),out:false,pose:'stand',score:1.4,text:'Working in the '+ITEMS[q.t].n.replace(/^Curved /,'').toLowerCase(),step(c,dt){
      if(!base.it.includes(q)||!TOWN.works(q)||Math.hypot(c.p.x-p.x,c.p.z-p.z)>1.2)return true;
      q.kept=TUNE.grace;
      // a wave for you when you come in
      if(D.dry&&D.p.distanceTo(c.p)<3.4&&!(c.greet>COLONY.clock)){
        c.greet=COLONY.clock+TUNE.wave;
        c.wave=COLONY.clock+2.3
      }
      return c.t>TUNE.shift
    }}
  }});
// what it says about itself
function text(q){
  const c=who(q);
  return c&&q.kept>0?`${c.w.n} is working here. `:q.kept>0?'':G.dev?'':`Closed until somebody works here. ${coarse?'Tap the people button':'Press T'} to give someone this job. `
}
for(const t in ITEMS)if(is({t})){
  const was=ITEMS[t].text;
  ITEMS[t].text=q=>text(q)+(was&&open(q)?was(q):'')
}
function step(dt){
  if(!G.story||!COLONY.here||COLONY.night())return;
  for(const q of base.it)if(q.kept>0&&is(q))q.kept-=dt
}
const load=()=>{for(const q of base.it)if(is(q))q.kept=TUNE.grace};
return{TUNE,is,open,closed,who,shops,step,load}
})();
