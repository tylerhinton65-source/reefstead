/* ---------- Growing your own: plant, wait, pick ----------
   New beds are empty (Tyler, Dec 28 2026), so you plant them yourself until a colonist has the Farm job.
   - Plant: E on an empty bed. A window shows what you can plant (planter.js).
   - Wait: plants grow by themselves. There is nothing to tend (Tyler, Dec 29 2026: "lets just have them grow").
   - Pick: a bed you pick is empty again, so you choose each time what comes next (also Tyler). Trees stay and bear again.
     Colonists plant the same again when they pick, so a base with people feeds itself.
   How plants grow and look is in base.js: grow, stage, showCrop, yieldOf. */
const FARMING=(()=>{
const AGAIN=['tomato','berry','pepper']; // these bear again after a colonist picked them
/* What you can plant (Tyler, Dec 28 2026: four or five things you carry and cook): three plants for the beds, and orange trees. The others
   are swapped for one of these when an older save is loaded (NOW, below) */
const PLANTS=['tomato','corn','wheat'],TREE='orange';
CROPS.tomato.time=120;
for(const c of AGAIN)CROPS[c].back=Math.ceil(CROPS[c].time*.34);

const name=c=>CROPS[c].n.toLowerCase();
const kinds=q=>ITEMS[q.t].tree?[TREE]:PLANTS;
function plant(q,c){
  q.crop=c;
  q.age=0;
  showCrop(q)
}
// takes what is ripe and gives back how much it was. Yours (`mine`) goes in your backpack and leaves the bed empty,
// a colonist's goes to the stores and grows again
function pick(q,mine){
  const n=yieldOf(q),back=CROPS[q.crop].back;
  if(mine&&G.story)FOOD.crop(q.crop,n);
  else FOOD.bring(q.crop,n);
  q.age=back||0;
  if(mine&&!ITEMS[q.t].tree)q.crop=q.age=0;
  showCrop(q);
  return n
}

/* ---- the player ---- */
const puff=q=>bubble(q.x,q.y+1,q.z,D.dry?0:8);
function sow(q,c){
  plant(q,c);
  SOUND.pick();
  got(`Planted ${name(c)}`);
  puff(q);
  GUIDE.note('planted');
  save()
}
function harvest(q){
  const n=pick(q,true);
  if(!G.story)got(`+${n} food`);
  puff(q);
  GUIDE.note('picked');
  resHud();
  save()
}
const grownBy=q=>Math.round(q.age/CROPS[q.crop].time*100);
const verb=q=>!q.crop?ITEMS[q.t].tree?'Plant an orange tree':'Plant':stage(q)==3?'Harvest':'';
function act(q){
  if(!q.crop){if(ITEMS[q.t].tree)sow(q,TREE);else PLANTER.open(q)}
  else if(stage(q)==3)harvest(q)
}
function text(q){
  if(!q.crop)return'Plant an orange tree. It bears fruit again and again: food, and a little water.';
  const n=CROPS[q.crop].n;
  if(stage(q)==3)return`${n} are ready.`;
  return`${n}, ${grownBy(q)}% grown. `+(watered(q)?'Watered.':'A water filter nearby makes them grow three times faster.')+
    (POWER.on(q)?'':' There is no power, so it grows slowly.')
}
// the buttons on a bed's card
function choices(q){
  const done=f=>()=>{f();closeCard();lock()};
  if(!q.crop)return[['Plant',done(()=>sow(q,TREE)),'go']]; // only trees: beds have a window of their own (planter.js)
  return[
    ...(stage(q)==3?[['Harvest',done(()=>harvest(q)),'go']]:[]),
    [ITEMS[q.t].tree?'Dig it up':'Clear bed',()=>{q.crop=0;showCrop(q);itemCard(q)}]
  ]
}

/* ---- colonists ---- */
// an empty bed is up to you, or to someone with the Farm job
const free=(q,c)=>!q.crop&&c.role!='farm';
// a bit of everything, and always the same in the same bed
function choose(q){
  const L=kinds(q);
  return L[Math.abs(Math.round(q.x*3)+Math.round(q.z*5))%L.length]
}

const beds=()=>base.it.filter(q=>ITEMS[q.t].grow);
const empty=()=>{const L=beds();return L.length>0&&!L.some(q=>q.crop)};
const howTo=()=>coarse?'Go up to an empty bed and tap Plant':'Aim at an empty bed and press E to plant it';

/* ---- saves ---- */
const keep=q=>q.crop||0;
/* Crops you can't plant any more turn into one you can, as far along as they were. Before, colonists kept planting the old ones again,
   and those only gave "vegetables" (Tyler, Dec 28 2026). The hidden sandbox town keeps its gardens as they are */
const NOW={lettuce:'wheat',carrot:'corn',berry:'tomato',pepper:'tomato',pumpkin:'corn',sun:'wheat',apple:TREE,lemon:TREE};
function read(v,age){
  const now=G.story&&NOW[v]||v; // an empty bed from an older save can say "-lettuce": it is just empty now
  if(!CROPS[now])return{crop:0,age:/^-/.test(v)?0:age}; // things that are no bed keep their age too: fish pens, batteries
  return{crop:now,age:now==v?age:(age||0)*CROPS[now].time/CROPS[v].time}
}
return{PLANTS,sow,verb,act,text,choices,plant,pick,free,choose,empty,howTo,keep,read}
})();
