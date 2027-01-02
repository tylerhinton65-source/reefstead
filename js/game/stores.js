/* ---------- How much your stores hold ----------
   Tyler, Jan 1 2027: "Each warehouse should have a cap on resources it can hold, maybe 75 for small and 150 for big? That way we dont
   amass a huge stock". So you can hold so much of each resource: BASE without any warehouse, and more for each one you have (EACH).
   - Kelp counts as well, though it is picked by hand (Tyler, Jan 2 2027: "as long as its within the warehouse limits like other resources").
   - Only what you gather stops: rocks stay whole, mines rest, far materials stay in your hands, crates stay shut.
   - Nothing is ever lost: what comes back when you take something apart, gifts, and whatever an older save holds may lie above it.
   STORES.cap()       how much of each there is room for
   STORES.room(k)     how many more of k fit, 0 when it is full
   STORES.full(k)     no room left. tell(k): says so
   STORES.small(C)    a sentence for prices above the cap, or ''. C: a price, [iron, sand, copper] */
const STORES=(()=>{
const BASE=40; // Tyler, Jan 2 2027 (it was 100). No piece that opens before the warehouse costs more of anything (smoke step `stores`)
const EACH={depotS:75,depot:150};
const free=()=>!G.story||G.dev;
let hush=0;
const cap=()=>base.m.reduce((n,m)=>n+(EACH[m.t]||0),BASE);
const room=k=>free()?1e9:Math.max(0,cap()-(k=='kelp'?GEAR.S.kelp:G.res[k]||0));
const full=k=>!room(k);
const name=k=>RN[k]?.toLowerCase()||HAUL.MATS.find(m=>m.k==k)?.n.toLowerCase()||k;
const more=()=>base.m.some(DEPOT.is)?'Another warehouse makes room for more':TECH.no('depotS')?'Build something with it. Later a warehouse makes room for more':'A warehouse makes room for more';
function tell(k){
  const now=performance.now();
  if(now<hush)return;
  hush=now+2500;
  got(`Your ${name(k)} is full`,'short');
  SOUND.play('map');
  if(G.said.full)return;
  G.said.full=1;
  say(`You have all the ${name(k)} you can store, ${cap()} of it. ${more()}`)
}
const small=C=>!free()&&C&&C.some(n=>n>cap())?`. Your stores hold ${cap()} of each, so build ${base.m.some(DEPOT.is)?'another':'a'} warehouse first`:'';
return{BASE,EACH,cap,room,full,tell,small}
})();
