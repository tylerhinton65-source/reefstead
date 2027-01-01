/* ---------- Growing your own: place a plot, put seeds in the soil, wait, pick ----------
   Tyler, Dec 29 2026: "you place the plots and put the seeds in". Every plot (js/plots.js, and the beds of older domes) has places
   for one plant each, and each plant is on its own: `q.s` is a list with null for bare soil or [crop, age] for each place.
   - Seeds, aiming at a place, and holding E to do a whole row: seeds.js. Choosing seeds: planter.js.
   - Wait: plants grow by themselves. There is nothing to tend (Tyler, Dec 29 2026: "lets just have them grow").
   - Pick: what you pick leaves bare soil, so you choose what comes next (also Tyler). Trees stay and bear again.
     Colonists plant the same again when they pick, so a base with people feeds itself.
   One plant gives one piece of food, a tree four.
   For everybody who only wants to know "does something grow here, and is it ripe", q.crop, q.age and q.st are about the plant that is
   furthest along (`tally`). Never set them by hand: use plant, pick and empty.
   Saves: a plot where all plants are the same is saved as one crop and one age, as before, any other as a list in the crop's place (keep, read). */
const FARMING=(()=>{
/* What you can plant (Tyler, Dec 28 2026: four or five things you carry and cook): three plants for the plots, and orange trees. The others
   are swapped for one of these when an older save is loaded (NOW, below) */
const PLANTS=['tomato','corn','wheat'],TREE='orange';
// Survival games (G.craft) start with less, and with apples (Tyler, Dec 30 2026: "wheat and tomatoes, then a fruit tree or two")
const CRAFT=['wheat','tomato'],TREES=['orange','apple'];
// and what you find at the landmarks (WHERE in seeds.js)
const FOUND=['corn','carrot','berry','lettuce'],FTREES=['lemon','gold'];
const ALL=[...new Set([...PLANTS,...TREES,...FOUND,...FTREES])];
const known=L=>L.filter(c=>SEEDS.knows(c));
const plants=()=>G.craft?[...CRAFT,...known(FOUND)]:PLANTS,trees=()=>G.craft?[...TREES,...known(FTREES)]:[TREE];
const TICK=1.5; // seconds between two looks at what grew
CROPS.tomato.time=120;

const name=c=>CROPS[c].n.toLowerCase();
// a tub takes only fruit trees, a planter pot (`pot`) takes those as well as any plant: a small tree, with half the fruit
const isTree=q=>!!ITEMS[q.t].tree,pot=q=>!!ITEMS[q.t].pot;
const kinds=q=>pot(q)?[...plants(),...trees()]:isTree(q)?trees():plants();
const suits=(q,c)=>!!CROPS[c]&&(pot(q)||!!CROPS[c].tree==isTree(q));
const gives=(c,q)=>CROPS[c].tree?q&&pot(q)?Math.ceil(CROPS[c].food/2):CROPS[c].food:1;
const woody=q=>!!q.crop&&!!CROPS[q.crop].tree;
const ripe=s=>!!s&&s[1]>=CROPS[s[0]].time*.9999;
const step1=s=>Math.min(3,Math.floor(s[1]/CROPS[s[0]].time*3+.0001)); // how far along it looks, 0 to 3

/* ---- a plot's places ---- */
function tally(q){
  let b=null,k=-1;
  for(const s of q.s)if(s){
    const v=s[1]/CROPS[s[0]].time;
    if(v>k){k=v;b=s}
  }
  q.crop=b?b[0]:0;
  q.age=b?b[1]:0;
  q.st=b?step1(b):0
}
// a plot that was just put down or loaded. With only a crop it is full of that
function fill(q){
  const n=ITEMS[q.t].grow.length,old=q.s;
  if(!old)q.s=Array.from({length:n},()=>q.crop?[q.crop,q.age||0]:null);
  // a small bed of an older dome that grew: what stood in it goes round once more
  else if(old.length!=n)q.s=Array.from({length:n},(_,i)=>old.length?old[i%old.length]&&[...old[i%old.length]]:null);
  tally(q);
  if(q.crop)showCrop(q)
}
const same=q=>{const a=q.s[0];return!!a&&q.s.every(s=>s&&s[0]==a[0]&&step1(s)==step1(a))};
// the shapes that show what grows there: one for all of it when it looks the same, or else one for each plant
function parts(q){
  if(same(q))return[{B:cropB(q.t,q.s[0][0],step1(q.s[0])),x:0,y:0,z:0}];
  const d=ITEMS[q.t],L=[];
  q.s.forEach((s,i)=>{if(s)L.push({B:cropB(q.t,s[0],step1(s),i),x:d.grow[i][0],y:d.gy,z:d.grow[i][1]})});
  return L
}
const sign=q=>q.s.map(s=>s?s[0]+step1(s):'').join();
const count=(q,f)=>q.s.reduce((n,s)=>n+(f(s)?1:0),0);
const bare=q=>count(q,s=>!s),ready=q=>count(q,ripe);

/* ---- growing ---- */
// the very first crop is quicker: a test player had nothing else left to do for two minutes
const EAGER=1.35;
let due=0;
function grow(sec){
  if((due+=sec)<TICK)return;
  sec=due;
  due=0;
  for(const q of base.it){
    if(!q.crop||!q.s||q.s.every(s=>!s||ripe(s)))continue;
    const was=sign(q),v=sec*(watered(q)&&POWER.on(q)?1:1/3)*(GUIDE.unpicked?EAGER:1);
    for(const s of q.s)if(s)s[1]=Math.min(CROPS[s[0]].time,s[1]+v*cropPace(s[0]));
    if(sign(q)!=was)showCrop(q);else tally(q)
  }
}
// somebody looks after a plot, so all of it is further along
function tend(q,sec){
  for(const s of q.s)if(s)s[1]=Math.min(CROPS[s[0]].time,s[1]+sec*cropPace(s[0]));
  tally(q)
}

/* ---- planting and picking. i: which place, or all of them without it ---- */
function plant(q,c,i){
  if(!suits(q,c))return 0;
  let n=0;
  q.s.forEach((s,j)=>{if(!s&&(i==null||i==j)){q.s[j]=[c,0];n++}});
  if(n)showCrop(q);
  return n
}
// takes what is ripe and gives back how much of what it was. Yours (`mine`) leaves bare soil, a colonist plants the same again
function pick(q,mine,i){
  const got={};
  q.s.forEach((s,j)=>{
    if(!ripe(s)||i!=null&&i!=j)return;
    const c=s[0];
    got[c]=(got[c]||0)+gives(c,q);
    q.was=c;
    if(mine&&!CROPS[c].tree)q.s[j]=null;
    else s[1]=CROPS[c].back||0;
    if(!mine)SEEDS.add(c,1) // two seeds from each plant, and one went back in the soil
  });
  for(const c in got)if(mine&&G.story)FOOD.crop(c,got[c],1);else FOOD.bring(c,got[c]);
  showCrop(q);
  return got
}
// takes everything out. The seeds of what was still growing go back to the base
function empty(q,i){
  q.s.forEach((s,j)=>{
    if(!s||i!=null&&i!=j)return;
    SEEDS.add(s[0],1);
    q.s[j]=null
  });
  showCrop(q)
}

/* ---- the player: what E does at a plot is in seeds.js ---- */
const verb=q=>SEEDS.verb(q),act=q=>SEEDS.act(q);
const far=s=>Math.floor(s[1]/CROPS[s[0]].time*100);
// '3 corn are ripe. 5 wheat, 40% grown. 1 bare place'
function text(q){
  const by={},n=ready(q),b=bare(q),L=[];
  for(const s of q.s)if(s&&!ripe(s)){const o=by[s[0]]||(by[s[0]]={n:0,k:0});o.n++;o.k=Math.max(o.k,far(s))}
  if(n)L.push(n==1?'One is ripe':`${n} are ripe`);
  for(const c in by)L.push(CROPS[c].tree?`${CROPS[c].n}, ${by[c].k}% grown`:`${by[c].n} ${name(c)}, ${by[c].k}% grown`);
  if(b)L.push(isTree(q)?'Put a fruit seed in. The tree bears fruit again and again':b==1?'Room for one more seed':`Room for ${b} seeds`);
  return L.join('. ')+'.'+(q.crop&&!n?' '+slow(q):'')
}
const slow=q=>!POWER.on(q)?'There is no power, so everything grows three times slower.':watered(q)?'':'A water filter nearby makes them grow three times faster.';
// one plant in words, for the line under the crosshair
const word=(q,i)=>{const s=q.s[i];return s?ripe(s)?CROPS[s[0]].n:`${CROPS[s[0]].n}, ${far(s)}% grown`:''};
// the button on a plot's card
const choices=q=>q.crop?[['Change plants',()=>PLANTER.open(q),'go'],[woody(q)?'Dig it up':'Clear the plot',()=>{SEEDS.clear(q);save();itemCard(q)}]]:[];

/* ---- colonists ---- */
/* Bare soil is planted with the seeds of the base (Tyler, Dec 31 2026: "i kinda think the base should just hold the seeds [...] and colonists
   can auto farm"). Someone with the Farm job does it right away. Everybody else leaves a plot alone for a while after you put it down,
   planted or picked in it (`yours`), so you can still choose what goes in */
const YOURS=150;
const yours=q=>{q.mine=U.uT.value};
const waits=q=>{if(q.mine==null)yours(q);return U.uT.value-q.mine<YOURS};
const free=(q,c)=>!q.crop&&!holes(q,c);
const planted=()=>base.it.reduce((n,q)=>n+(q.s?count(q,s=>s):0),0);
const holes=(q,c)=>bare(q)>0&&(c.role=='farm'||!waits(q))&&kinds(q).some(SEEDS.left);
// what grows there already, or stood there last. In a new plot, or when those seeds ran out: what the base grows least of
function choose(q){
  const L=kinds(q).filter(SEEDS.left),n=c=>base.it.reduce((a,b)=>a+(b.s?count(b,s=>s&&s[0]==c):0),0);
  if(L.includes(q.crop))return q.crop;
  if(L.includes(q.was))return q.was;
  return L.map(c=>[c,n(c)]).sort((a,b)=>a[1]-b[1])[0]?.[0]
}

const plots=()=>base.it.filter(q=>ITEMS[q.t].grow);
const idle=()=>{const L=plots();return L.length>0&&!L.some(q=>q.crop)};
const howTo=()=>coarse?'Look at the soil and tap Plant. Hold it for a whole row':'Look at the soil and press E. Hold it for a whole row';

/* ---- saves ---- */
const keep=q=>{
  if(!q.s||!q.crop)return 0;
  const a=q.s[0];
  if(a&&q.s.every(s=>s&&s[0]==a[0]&&Math.round(s[1])==Math.round(a[1])))return a[0];
  return q.s.map(s=>s?s[0]+':'+Math.round(s[1]):'').join()
};
/* Crops you can't plant any more turn into one you can, as far along as they were. Before, colonists kept planting the old ones again,
   and those only gave "vegetables" (Tyler, Dec 28 2026). The hidden sandbox town keeps its gardens as they are */
const NOW={lettuce:'wheat',carrot:'corn',berry:'tomato',pepper:'tomato',pumpkin:'corn',sun:'wheat',apple:TREE,lemon:TREE,gold:TREE};
function one(v,age){
  const now=G.story&&!((G.craft||G.crafted)&&ALL.includes(v))&&NOW[v]||v;
  return CROPS[now]?[now,(+age||0)*(now==v?1:CROPS[now].time/CROPS[v].time)]:null
}
function read(v,age){
  if(/[:,]/.test(v))return{s:String(v).split(',').map(p=>one(...p.split(':'))),crop:0,age:0};
  const a=one(v,age); // an empty bed from an older save can say "-lettuce": it is just empty now
  return a?{crop:a[0],age:a[1]}:{crop:0,age:/^-/.test(v)?0:age} // things that are no plot keep their age too: fish pens, batteries
}
return{PLANTS,TREE,ALL,kinds,plants,trees,TICK,suits,gives,ripe,name,fill,tally,parts,sign,bare,ready,planted,grow,tend,plant,pick,empty,verb,act,text,word,choices,slow,free,holes,choose,yours,woody,
  idle,plots,howTo,keep,read}
})();
