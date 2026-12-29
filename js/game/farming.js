/* ---------- Growing your own: plant, tend, pick ----------
   New beds are empty (Tyler, Dec 28 2026), so you look after them until a colonist has the Farm job.
   - Plant: E on an empty bed. A window shows what you can plant (planter.js). A bed remembers what grew there last, in q.was.
   - Tend: once in each stage of growing, for a push forward. Plants you leave alone are only slower. Nothing dies.
   - Pick: trees and the plants in AGAIN stay and bear again. The others leave an empty bed.
   How plants grow and look is in base.js: grow, stage, showCrop, yieldOf. */
const FARMING=(()=>{
const PUSH=.15;                         // how much of its growing time a plant gains each time you tend it. Three times in all
const AGAIN=['tomato','berry','pepper'];
/* What you can plant (Tyler, Dec 28 2026: four or five things you carry and cook): three plants for the beds, and orange trees. The others
   are swapped for one of these when an older save is loaded (NOW, below) */
const PLANTS=['tomato','corn','wheat'],TREE='orange';
CROPS.tomato.time=120;
for(const c of AGAIN)CROPS[c].back=Math.ceil(CROPS[c].time*.34);

const name=c=>CROPS[c].n.toLowerCase();
const kinds=q=>ITEMS[q.t].tree?[TREE]:PLANTS;
const wants=q=>!!q.crop&&stage(q)<3&&q.tended!==stage(q); // this stage has not been tended yet
function plant(q,c){
  q.crop=c;
  q.was=c;
  q.age=0;
  q.tended=null;
  showCrop(q)
}
function tend(q){
  q.tended=stage(q);
  q.age=Math.min(CROPS[q.crop].time,q.age+CROPS[q.crop].time*PUSH);
  if(stage(q)!=q.st)showCrop(q)
}
// takes what is ripe and gives back how much it was. Yours goes in your backpack, a colonist's to the stores. Someone with the job plants again in the same go
function pick(q,replant,mine){
  const n=yieldOf(q),back=CROPS[q.crop].back;
  if(mine&&G.story)FOOD.crop(q.crop,n);
  else FOOD.bring(q.crop,n);
  q.was=q.crop;
  q.tended=null;
  if(back||replant)q.age=back||0;else q.crop=q.age=0;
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
  const n=pick(q,false,true);
  if(!G.story)got(`+${n} food`);
  puff(q);
  GUIDE.note('picked');
  resHud();
  save()
}
function care(q){
  tend(q);
  SOUND.pick();
  got(stage(q)==3?`Your ${name(q.crop)} are ready`:`${CROPS[q.crop].n}: ${grownBy(q)}%`);
  puff(q);
  save()
}
const grownBy=q=>Math.round(q.age/CROPS[q.crop].time*100);
const verb=q=>!q.crop?ITEMS[q.t].tree?'Plant an orange tree':'Plant':stage(q)==3?'Harvest':wants(q)?'Tend':'';
function act(q){
  if(!q.crop){if(ITEMS[q.t].tree)sow(q,TREE);else PLANTER.open(q)}
  else if(stage(q)==3)harvest(q);
  else if(wants(q))care(q)
}
function text(q){
  if(!q.crop)return'Plant an orange tree. It bears fruit again and again: food, and a little water.';
  const n=CROPS[q.crop].n;
  if(stage(q)==3)return`${n} are ready.`;
  return`${n}, ${grownBy(q)}% grown. `+(watered(q)?'Watered.':'A water filter nearby makes them grow three times faster.')+
    (POWER.on(q)?'':' There is no power, so it grows slowly.')+(wants(q)?' A little care now speeds them up.':'')
}
// the buttons on a bed's card
function choices(q){
  const done=f=>()=>{f();closeCard();lock()};
  if(!q.crop)return[['Plant',done(()=>sow(q,TREE)),'go']]; // only trees: beds have a window of their own (planter.js)
  return[
    ...(stage(q)==3?[['Harvest',done(()=>harvest(q)),'go']]:wants(q)?[['Tend',done(()=>care(q)),'go']]:[]),
    [ITEMS[q.t].tree?'Dig it up':'Clear bed',()=>{q.crop=q.was=0;q.tended=null;showCrop(q);itemCard(q)}]
  ]
}

/* ---- colonists ---- */
// anyone plants again what grew there. What goes in a new bed is up to you, or to someone with the Farm job
const free=(q,c)=>!q.crop&&!q.was&&c.role!='farm';
// a bit of everything, and always the same in the same bed
function choose(q){
  const L=kinds(q);
  return q.was||L[Math.abs(Math.round(q.x*3)+Math.round(q.z*5))%L.length]
}

const beds=()=>base.it.filter(q=>ITEMS[q.t].grow);
const empty=()=>{const L=beds();return L.length>0&&!L.some(q=>q.crop)};
const howTo=()=>coarse?'Go up to an empty bed and tap Plant':'Aim at an empty bed and press E to plant it';

/* ---- saves: an empty bed keeps what grew there last as "-lettuce" in the place of the crop ---- */
const keep=q=>q.crop||(q.was?'-'+q.was:0);
/* Crops you can't plant any more turn into one you can, as far along as they were. Before, colonists kept planting the old ones again,
   and those only gave "vegetables" (Tyler, Dec 28 2026). The hidden sandbox town keeps its gardens as they are */
const NOW={lettuce:'wheat',carrot:'corn',berry:'tomato',pepper:'tomato',pumpkin:'corn',sun:'wheat',apple:TREE,lemon:TREE};
function read(v,age){
  const old=String(v||'').replace('-',''),was=G.story&&NOW[old]||old;
  if(!CROPS[was])return{crop:0,age};
  return{crop:v==old?was:0,was,age:was==old?age:(age||0)*CROPS[was].time/CROPS[old].time}
}
return{PLANTS,sow,verb,act,text,choices,plant,tend,pick,free,choose,empty,howTo,keep,read}
})();
