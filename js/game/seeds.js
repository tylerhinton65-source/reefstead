/* ---------- Seeds: what the base has of them, and putting them in the soil by hand ----------
   Tyler, Dec 29 2026: "you place the plots and put the seeds in". You never carry them: the base holds every seed (Tyler, Dec 31 2026: "i
   kinda think the base should just hold the seeds instead of having a seed pouch so we dont have to worry about it and colonists can auto
   farm"), from the supply crate on, and any plot takes from there. You see them on the seed shelves of a warehouse (`rackfood`), and in
   the inventory next to the other stores.
   - Aim at a plot: a ring shows which place it is about. E, a click, or Plant on a phone puts in one seed or picks
     one plant. Hold it and look along the soil, and it goes on by itself, one after the other (`hold`).
   - Which seeds: a window (planter.js) opens at every plot you start on. What you chose counts for that plot until it is full (`job`).
     R opens the window again, also to change what grows there already.
   - More kinds lie at the landmarks (WHERE), only with the survival rules (Tyler, Dec 30 2026: "i can collect seeds at the various landmarks").
     They are finds like the coins: js/loot.js keeps them, js/parts.js says where they are.
   - Every plant you or a colonist picks gives BACK seeds, so there are always more. If there are none of a kind left, and none growing, a
     few turn up (`few`): nobody can get stuck.
   - Colonists plant with `hand`. Who may, and when: free and holes in farming.js.
   Dev mode and the sandbox have as many as they like. Saved as `sd`; a game without it gets the first ones. */
const SEEDS=(()=>{
const ALL=FARMING.ALL,START={corn:10,wheat:10,tomato:10,orange:2,apple:2},BACK={orange:1,apple:1,lemon:1,gold:1},TWO=2,MOST=60,FEW=5;
const WHERE={corn:'Outpost 7',lemon:'the Greedy Magpie',carrot:'the Cold Comfort',berry:'Atlantis',lettuce:'Farewell Harbor',gold:'the Hanging Gardens'};
const STORY={
  corn:'Somebody at the outpost planned a garden. They got as far as the seeds.',
  lemon:'Pirates with lemons keep their teeth. Pirates without them do not.',
  carrot:'The night pilots ate a lot of carrots. They said it was for their eyes.',
  berry:'From the palace kitchen. The king did not like to share these.',
  lettuce:'It was on its way to somebody\'s lunch, about two thousand years ago.',
  gold:'The queen kept these apart from all the others. You will see why.'
};
const GIFT=8,ALSO={wheat:4,tomato:4}; // how many seeds a find has, two for a tree, and what else is in it
const finds=()=>LOOT.items.filter(q=>q.d.t=='seed');
// a kind you can plant: one of the first ones, or one you found
const knows=c=>!WHERE[c]||!G.craft||free()||bag[c]>0||finds().some(q=>q.got&&q.d.id==c);
const kinds=()=>[...FARMING.plants(),...FARMING.trees()],isTree=c=>!!CROPS[c]&&!!CROPS[c].tree;
const EVERY=.13,WAIT=.3; // seconds between two while you hold the key, and before it starts to repeat
let bag={},on=false,job=null,at=null,mode='',next=0,held=false,swept=false,sum=null,quiet=0,drop=0;
const free=()=>!G.story||G.dev;
const left=c=>free()?MOST:bag[c]||0;
const growing=c=>base.it.some(q=>q.s&&q.s.some(s=>s&&s[0]==c));
function add(c,n){if(ALL.includes(c))bag[c]=Math.min(MOST,(bag[c]||0)+n)}
function start(){
  if(on)return;
  on=true;
  for(const c of kinds())add(c,START[c])
}
// the last one of a kind is gone and nothing of it grows: some turned up in a corner
function few(){
  for(const c of kinds())if(!left(c)&&!growing(c))add(c,isTree(c)?1:FEW)
}

/* ---- which place in a plot you look at ---- */
const p0=new T.Vector3;
// how far the line you look along passes from the plant at place i
function miss(q,i){
  const d=ITEMS[q.t],[x,z]=d.grow[i],c=Math.cos(q.r),s=Math.sin(q.r),up=q.s[i]?.12+.13*q.st*(FARMING.woody(q)?3:1):0;
  let best=9;
  for(const h of up?[0,up*.5,up]:[0]){
    p0.set(q.x+x*c+z*s,q.y+d.gy+h,q.z-x*s+z*c).sub(cam.position);
    const t=Math.max(0,p0.dot(fw));
    best=Math.min(best,Math.sqrt(Math.max(0,p0.lengthSq()-t*t)))
  }
  return best
}
// what you are putting in this plot: job is {q,c}. With one kind of tree there is nothing to choose
const chosen=q=>{
  const L=FARMING.kinds(q);
  if(L.length<2)return L[0];
  return job&&(!job.q||job.q==q)&&L.includes(job.c)?job.c:''
};
// what can be done at place i: pick, plant, or nothing
const can=(q,i)=>FARMING.ripe(q.s[i])?'pick':q.s[i]?'':'plant';
/* What you just did decides where the ring goes next (Tyler, Jan 1 2027: "can it just move to slots with plants in them if youre picking crops, and
   just go to empty ones if you are clearly planting?"). `did` is that: {q,i,w,t,seen}. With none of that kind left, the ring rests for a
   moment, so quick presses never start something else. Looking away from the plot for AWAY seconds, doing nothing for LONG, or R, starts afresh */
const REST=1,AWAY=1.2,LONG=20;
let did=null;
const now=()=>U.uT.value;
const note=(q,a)=>{did={q,i:a.i,w:a.w,t:now(),seen:now()}};
/* The closest place where there is something to do, even if you only look at the side of the plot. `only`: just this kind of thing.
   With nothing to do anywhere, the plant you look at */
function aim(q,only){
  if(!q||!q.s)return null;
  if(!only&&did&&did.q==q){
    const a=aim(q,did.w);
    if(a)return a;
    if(mode||now()-did.t<REST)return{q,i:did.i,w:'',d:0,rest:true}
  }
  let a=null,b=null;
  q.s.forEach((s,i)=>{
    const d=miss(q,i),w=can(q,i);
    if(w&&(!only||w==only)&&(!a||d<a.d))a={q,i,w,d};
    if(s&&(!b||d<b.d))b={q,i,w:'',d}
  });
  // a plant right in front of you, with work only at the other end: say how far along it is
  return a&&!(b&&!only&&b.d<.1&&a.d>.55)?a:only?null:b
}
function verb(q){
  const a=aim(q);
  if(!a||!a.w)return coarse&&q.crop?'Change plants':'';
  if(a.w=='pick')return'Pick '+FARMING.name(q.s[a.i][0]);
  const c=chosen(q);
  if(!c)return'Choose seeds';
  if(!left(c))return ITEMS[q.t].tree&&FARMING.kinds(q).length<2?'':'Choose other seeds';
  return isTree(c)?`Plant ${/^[aeiou]/.test(CROPS[c].one||c)?'an':'a'} ${CROPS[c].one||c} seed`:'Plant '+FARMING.name(c)+(free()?'':` (${left(c)} left)`)
}
// R at a plot: other seeds, or other plants
const more=q=>!coarse&&q&&q.s&&(q.crop||chosen(q))&&FARMING.kinds(q).length?`\u2003R: ${q.crop?'change plants':'other seeds'}`:'';
const word=q=>{const a=q.s&&aim(q);return a?FARMING.word(q,a.i):''};

/* ---- doing it ---- */
function one(q,a){
  if(a.w=='pick'){
    const got=FARMING.pick(q,true,a.i);
    for(const c in got){
      const n=G.story?BACK[c]||TWO:0;
      add(c,n);
      tell(c,got[c],n)
    }
    FARMING.yours(q);
    GUIDE.note('picked')
  }else{
    const c=chosen(q);
    if(!FARMING.plant(q,c,a.i))return false;
    if(!free())bag[c]--;
    tell(c,-1,0);
    fall(q,a.i,c);
    FARMING.yours(q);
    if(!FARMING.bare(q))job=null; // the next plot asks again
    few();
    GUIDE.note('planted')
  }
  SOUND.pick();
  return true
}
// E or a tap: one place, and if you keep holding, the next ones follow
function act(q){
  const a=aim(q);
  if(a&&a.rest)return true;
  if(!a||!a.w){
    if(!q||!q.s||!q.crop)return false;
    PLANTER.open(q);
    return true
  }
  if(a.w=='plant'){
    const c=chosen(q);
    if(!c||!left(c)){
      if(ITEMS[q.t].tree&&FARMING.kinds(q).length<2)return say('You have no orange seeds. Pick a ripe orange to get one.'),false;
      few();
      PLANTER.open(q);
      return true
    }
  }
  mode=a.w;
  next=WAIT;
  if(one(q,a))note(q,a);
  return true
}
// the first seed of a kind you just chose, even if you look at something ripe
function sow(q){
  const a=aim(q,'plant');
  if(!a)return;
  mode='plant';
  next=WAIT;
  if(one(q,a))note(q,a)
}
// takes everything out: what is ripe goes in your backpack, the rest goes back to the base as seeds
function clear(q){
  q.s.forEach((s,i)=>{if(FARMING.ripe(s))one(q,{w:'pick',i})});
  flush();
  did=null;
  FARMING.empty(q);
  FARMING.yours(q);
  job=null
}
// a colonist fills the bare places of a plot, as far as the seeds go
function hand(q){
  for(let n=FARMING.bare(q);n>0;n--){
    const c=FARMING.choose(q);
    if(!c||!FARMING.plant(q,c,q.s.findIndex(s=>!s)))break;
    if(!free())bag[c]--
  }
  few()
}
const total=()=>ALL.reduce((n,c)=>n+(bag[c]||0),0);
// something from a landmark
function took(q){
  const c=q.d.id,n=isTree(c)?2:GIFT,L=finds();
  add(c,n);
  for(const k in ALSO)add(k,ALSO[k]);
  const left=L.filter(o=>!o.got).length;
  LOOT.toast(`${CROPS[c].n[0]+(CROPS[c].one||c).slice(1)} seeds`,`${STORY[c]} They are in your base now. ${isTree(c)?'Plant them in a planter pot or a fruit tree tub':'Plant them in any plot'}. ${left?`${left} more kind${left>1?'s':''} of seeds to find, one at each landmark.`:'That is every kind there is!'}`)
}
// several in a row make one line on the screen
function tell(c,n,s){
  if(!sum||sum.c!=c||sum.n<0!=n<0){flush();sum={c,n:0,s:0,k:0}}
  sum.n+=n;
  sum.s+=s;
  sum.k++;
  quiet=.7;
  show()
}
const say1=()=>sum.n<0?`Planted ${-sum.n>1?-sum.n+' ':''}${FARMING.name(sum.c)}`:`+${sum.n} ${FARMING.name(sum.c)}${sum.s?`, +${sum.s} seed${sum.s>1?'s':''}`:''}`;
const show=()=>got(say1());
function flush(){
  if(!sum)return;
  sum=null;
  resHud();
  NEEDS.show();
  save()
}

/* ---- what you see: a ring round the place, seeds that fall in, ---- */
const mesh=(f,...a)=>{
  const k=new Kit;
  k.indoor=true;
  f(k,...a);
  const m=new T.Mesh(k.geo(),mHull);
  m.visible=false;
  return m
};
const ring=mesh(k=>{
  k.to(.13,.008,0,0,0,'#8ff5e4',1,Math.PI/2,0,Math.PI*2,40);
  for(let i=0;i<4;i++){const a=i*Math.PI/2+.785;k.sp(.014,Math.sin(a)*.13,0,Math.cos(a)*.13,'#fff3cf',1,1,.7,1,8)}
});
scene.add(ring);
const falls=Object.fromEntries(ALL.map(c=>[c,null]));
let fell=null;
function fall(q,i,c){
  const m=falls[c]||(falls[c]=mesh(k=>{for(let j=0;j<5;j++)k.sp(.013,hash(j,1)*.07-.035,hash(j,2)*.12,hash(j,3)*.07-.035,PLOTS.GRAIN[c],0,1,.7,1.3,8,j,j*2)}));
  if(!m.parent)scene.add(m);
  if(fell)fell.m.visible=false;
  const d=ITEMS[q.t],[x,z]=d.grow[i],co=Math.cos(q.r),s=Math.sin(q.r);
  fell={m,x:q.x+x*co+z*s,y:q.y+d.gy,z:q.z-x*s+z*co};
  drop=1
}
// the pouch in your hand is only for the film camera now (survivalshots.js)
const grip={};
let tip=0;
function pouch(){
  const c=job&&job.c||'wheat',out=TOOLBAR.held=='seeds'&&!TOOLBAR.out()&&D.on;
  for(const k in grip)grip[k].visible=out&&k==c;
  if(!out)return;
  if(!grip[c]){
    grip[c]=mesh(PLOTS.pouch,c);
    grip[c].frustumCulled=false;
    HANDS.grip.add(grip[c])
  }
  const g=grip[c];
  g.visible=true;
  g.scale.setScalar(.95);
  g.position.set(.072,-.24,-.045); // the hand has it by the rim, and the bag hangs beside it
  g.rotation.set(tip*.9,0,0)
}

/* ---- every frame ---- */
function step(dt){
  const q=D.look&&D.look.it,ok=!!q&&!!q.s&&!menuUp&&!bp&&!hold&&!D.card&&!PLANTER.on&&D.on,down=held||keys.KeyE;
  if(!down)mode='';
  if(did){
    if(ok&&q==did.q)did.seen=now();
    else if(now()-did.seen>AWAY)did=null;
    if(did&&now()-did.t>LONG)did=null
  }
  at=ok?aim(q):null;
  if(mode&&ok&&(next-=dt)<=0){
    const a=aim(q,mode),c=chosen(q);
    // only what you look at, or the whole plot would be done from one spot
    if(a&&a.d<.3&&(mode=='pick'||left(c))){
      if(one(q,a))note(q,a);
      swept=true;
      next=EVERY
    }
  }
  if(sum&&(quiet-=dt)<0)flush();
  const mark=at&&at.w&&(D.dry||q.out);
  ring.visible=!!mark;
  if(mark){
    const d=ITEMS[q.t],[x,z]=d.grow[at.i],c=Math.cos(q.r),s=Math.sin(q.r),wide=d.tree?1.7:1,b=1+.06*Math.sin(U.uT.value*5);
    ring.position.set(q.x+x*c+z*s,q.y+d.gy+.03,q.z-x*s+z*c);
    ring.scale.set(b*wide,1,b*wide)
  }
  if(drop>0){
    drop-=dt*4.5;
    fell.m.visible=drop>0;
    fell.m.position.set(fell.x,fell.y+Math.max(0,drop)**2*.24,fell.z)
  }
  tip=mix(tip,drop>0?1:0,Math.min(1,dt*14));
  pouch()
}

/* ---- the mouse at a plot, and a long press on a phone ---- */
// true: this press was for the plot, so nothing else should hear it
function press(){
  const q=D.look&&D.look.it;
  if(!locked()||!D.dry||TOOLBAR.out()||bp||hold||!q||!q.s||D.card)return false;
  const a=aim(q);
  if(a&&a.rest)return true; // a press too many, right after the last one
  if(!verb(q))return false;
  held=true;
  act(q);
  return true
}
const release=()=>{held=false};
$('act').addEventListener('pointerdown',()=>{
  const q=D.look&&D.look.it,a=q&&q.s&&!G.tgt&&aim(q);
  swept=false;
  if(!a||!a.w||a.w=='plant'&&!left(chosen(q)))return;
  held=true;
  mode=a.w;
  next=WAIT
});
for(const n of['pointerup','pointercancel','pointerleave'])$('act').addEventListener(n,release);
// after a long press the tap at its end does nothing more
$('act').addEventListener('click',e=>{if(swept){swept=false;e.stopImmediatePropagation()}},true);

/* ---- saves ---- */
const dump=()=>on?{sd:{...Object.fromEntries(ALL.filter(c=>bag[c]).map(c=>[c,bag[c]]))}}:{};
function load(s){
  const o=s.sd;
  bag={};
  on=false;
  at=sum=null;
  mode='';
  job=did=null;
  if(o){
    on=true;
    for(const c of ALL)bag[c]=clamp(Math.floor(+o[c]||0),0,MOST)
  }else if(s.story&&(s.kit||base.m.length))start()
}
return{get KINDS(){return kinds()},START,WHERE,left,add,knows,finds,took,clear,sow,hand,total,more,chosen,start,few,aim,verb,word,act,press,release,step,dump,load,ring,
  // q: the plot it is for. Without it, for any plot
  choose(c,q){job={q:q||null,c}},get on(){return on},get bag(){return bag},get at(){return at}}
})();
