/* ---------- Something is hidden here: the furniture plans at the small landmarks ----------
   Tyler, Jan 2 2027: "i just passed a really cool one, maybe those are where you find furniture blueprints or something?" They were, and nothing
   said so. So now a card beside the small map says that something is hidden here, with only the shadow of it. After a while nearby it gives a
   clue, and what you can use there glints. Finding a plan is a moment of its own. And once in a game Ada (js/game/society.js) tells you about
   the old places, PAM after them, with a second goal that N sends away (GUIDE.side).
   Where the plans lie: NOOKKIT.PLANS in js/nooks.js. A new place needs a line in CLUES. One global: SECRETS.
   step(dt,t)     every frame
   found(q,n,N)   plan q was picked up, the n-th of N (NOOKS.took calls it)
   fresh()        pieces whose plan you just found and have not built yet: they glow in the build list
   lead()         the old place PAM sends you to, {x,y,z,n}, or null. pins() is its marker on the screen
   ada()          true once, when Ada should tell you about the old places */
const SECRETS=(()=>{
const NEAR=22,LATE=50,GLINT=26; // metres from its edge: the card shows. Seconds there before the clue. Metres: what you can use glints
const CLUES={
  trireme:'That horse sounds hollow. And somebody left the tail sticking out.',
  longship:'A good horn is still on board. Ships like this were never quiet.',
  pyramid:'The mirrors still turn. Something in there is waiting for light.',
  forge:'One bolt was never finished. The hammer is still here.',
  hand:'It has been holding up that hand for a very long time.',
  runes:'The signs on the stones look worn, as if people used to touch them.',
  turtles:'There is something under the sand in the middle.',
  clams:'She is holding a very big pearl. It looks like it wants to be touched.',
  stars:'A machine like this needs somebody to turn it.',
  arch:'Somebody spilled pink paint on the way home. Follow it.',
  ring:'Five stones hang round the ring, and it knows a tune.',
  bones:'Something is still beating, deep inside the biggest one.',
  cave:'Look between the big glowing caps, close to the ground.',
  outpost:'Somebody sat in the garden here every evening.'
};
const plans=()=>LOOT.items.filter(q=>q.d.t=='plan');
const got=()=>plans().filter(q=>q.got).length;
const shut=q=>!!q.d.wait&&!q.d.wait();
// every place with a plan: where it is, and how far it reaches
let spots=null;
const places=()=>spots||=plans().filter(q=>q.d.at||q.d.in).map(q=>{
  const b=q.d.at?NOOKS.byId(q.d.at):PLACES.sites.find(b=>b.t==q.d.in);
  return{id:q.d.at||q.d.in,x:b.x,z:b.z,r:q.d.at?b.r:TYPES[q.d.in].r,q}
});
const playing=()=>!!G.story&&D.on&&!D.in&&!ride&&!menuUp&&!FILM.on;

/* ---- the card ---- */
const css=document.createElement('style');
css.textContent=`#secret{position:fixed;z-index:1;left:12px;top:calc(var(--bar) + 186px);width:236px;box-sizing:border-box;display:grid;grid-template-columns:62px 1fr;gap:0 12px;align-items:center;padding:10px 14px 11px 10px;border-radius:14px;pointer-events:none;
  background:linear-gradient(100deg,#04212cd9,#04212c99);box-shadow:inset 0 0 0 1px #f2cf8640,0 8px 22px #00131b66;opacity:0;transform:translateX(-14px);transition:opacity .5s,transform .5s}
#secret.on{opacity:1;transform:none}#secret i{position:relative;width:62px;height:62px;border-radius:50%;background:radial-gradient(circle,#f2cf8666,#f2cf8600 70%)}
#secret img{width:100%;height:100%;object-fit:contain;filter:brightness(0) drop-shadow(0 0 5px #ffe3a1)}#secret img:not([src]){visibility:hidden}
#secret b{display:block;font-size:16px;line-height:1.2;color:var(--gold)}#secret span{display:block;margin-top:3px;font-size:14px;line-height:1.3;color:#e6f6f4}
#secret.out i{animation:secretglow 1.6s ease-in-out infinite}@keyframes secretglow{50%{transform:scale(1.14)}}
body:is(.menu,.packing,.building,.office) #secret,body.has-journal #secret{display:none}
@media(max-width:899px),(max-height:599px){#secret{top:calc(var(--bar) + 132px);width:200px;grid-template-columns:1fr;padding:7px 12px}#secret i{display:none}}
/* the plan you found: bigger than any other find, and it glows for a moment */
#ltoast.found.plan{width:min(560px,calc(100vw - 20px));grid-template-columns:150px 1fr;column-gap:20px;padding:14px 22px 16px 14px}
#ltoast.found.plan img{width:150px;height:150px;object-fit:cover;border-radius:50%;background:radial-gradient(circle,#ffe3a18c,#f2cf8626 52%,#f2cf8600 72%)}#ltoast.found.plan b{font-size:25px}#ltoast.found.plan em{font-size:16px}
#ltoast.found.plan.on{animation:planfound .8s cubic-bezier(.2,1.5,.5,1)}#ltoast.found.plan.on img{animation:planglow 2.2s ease-in-out 3}
@keyframes planfound{0%{transform:translate(-50%,40px) scale(.7)}}@keyframes planglow{50%{filter:drop-shadow(0 0 16px #ffe3a1)}}
@media(max-width:560px){#ltoast.found.plan{grid-template-columns:92px 1fr;column-gap:12px}#ltoast.found.plan img{width:92px;height:92px}#ltoast.found.plan b{font-size:20px}}
@media(prefers-reduced-motion:reduce){#secret.out i,#ltoast.found.plan.on,#ltoast.found.plan.on img{animation:none}}`;
document.head.append(css);
const box=document.createElement('div');
box.id='secret';
box.innerHTML='<i><img alt=""></i><p style="margin:0"><b></b><span></span></p>';
document.body.append(box);
const pic=box.querySelector('img'),head=box.querySelector('b'),text=box.querySelector('span');
const put=(e,t)=>{if(e.textContent!=t)e.textContent=t};
const shape=id=>thumb[id]||(thumb[id]=partThumb(id));

/* ---- what you can use there glints, so the eye finds it ---- */
const glint=new T.Points(haloGeo([[0,0,0,'#ffdf9a',-620]]),mHalo);
glint.frustumCulled=false;
glint.visible=false;
scene.add(glint);

let here=null,since=0,wait=0,drawn='';
function near(){
  let best=null,d0=1e9;
  for(const s of places()){
    const d=Math.hypot(D.p.x-s.x,D.p.z-s.z)-s.r;
    if(d<NEAR&&d<d0&&!s.q.got&&!(s.q.d.later&&shut(s.q))&&Math.abs(D.p.y-s.q.y)<40){d0=d;best=s}
  }
  return best
}
function card(){
  const s=playing()?near():null;
  if(s!=here){here=s;since=0}
  box.classList.toggle('on',!!s);
  if(!s)return;
  // at a place where you have to do something, the plan comes out after it
  const out=s.q.d.wait&&!s.q.d.later&&!shut(s.q);
  box.classList.toggle('out',!!out);
  put(head,out?'Something came out!':'Something is hidden here');
  put(text,out?'Look for the blue glint.':since>LATE?CLUES[s.id]:'Take a good look around.');
  if(drawn!=s.q.d.id){drawn=s.q.d.id;pic.src=shape(drawn)}
}
function shine(){
  const b=here&&here.q.d.at&&shut(here.q)?NOOKS.byId(here.id):null,w=b&&WONDERS[b.id];
  glint.visible=!!w&&!!NOOKS.made[b.id]?.done&&!!w.label();
  if(!glint.visible)return;
  const s=w.spot(),p=NOOKKIT.world(b,s.x,s.z);
  glint.position.set(p[0],b.y+s.y,p[1]);
  glint.visible=D.p.distanceTo(glint.position)<GLINT
}

/* ---- you found one ---- */
let news=[];
function found(q,n,N){
  const id=q.d.id;
  news.push(id);
  LOOT.card(ITEMS[id].n,`${BLURBS[id]} It is in your build menu now, under Furniture, and it glows until you build it.`,`Furniture plan found: ${n} of ${N}`,shape(id));
  // the five notes of the Listening Ring, going up
  for(let i=0;i<5;i++)setTimeout(()=>SOUND.chime(i,.8),i*130);
  first=6
}
const fresh=()=>{
  if(news.length)news=news.filter(id=>plans().some(q=>q.d.id==id&&q.got)&&!base.it.some(q=>q.t==id));
  return news
};

/* ---- Ada tells you, then PAM makes it a second goal ---- */
// the closest place that is not cold. Nobody has to go far or dress up for the first one
const easy=()=>NOOKS.L.filter(b=>!NOOKS.gave(b.id)&&WARM.level({x:b.x,y:NOOKS.floor(b)+3,z:b.z})<.3).sort((a,b)=>Math.hypot(a.x,a.z)-Math.hypot(b.x,b.z))[0]||null;
const open=()=>!!G.craft&&!!G.story&&!G.dev&&TECH.opened('galleon')&&!got()&&!G.said.oldplace;
let to=null,quiet=0,first=0;
const lead=()=>open()&&G.said.oldtold&&to?{x:to.x,y:NOOKS.floor(to)+9,z:to.z,n:NOOKS.state.s.includes(to.id)?to.name:'An old place'}:null;
GUIDE.side({id:'oldplace',far:true,
  when:()=>!!lead()&&!TECH.hunt(),
  say:()=>'Find a hidden furniture plan',
  tip:()=>here&&here.id==to.id?'It is somewhere right here':`Look round ${NOOKS.state.s.includes(to.id)?to.name:'the old place'}${D.in||D.dry?'':LEAKS.way(to.x,to.z)}`});
function talk(dt){
  if(first>0&&!menuUp&&(first-=dt)<=0&&G.story&&!G.said.planfound){G.said.planfound=1;VOICE.say('planfound')}
  if(!open()||G.said.oldtold||!GUIDE.home(140)||menuUp||TECH.hunt()){quiet=0;return}
  quiet=VOICE.quiet()&&!GUIDE.planting?quiet+dt:0;
  if(quiet<9)return;
  G.said.oldtold=1;
  VOICE.say(G.said.oldada?'oldplace':'oldplacealone');
  save()
}
const ada=()=>{
  if(G.said.oldada||G.said.oldtold||got())return false;
  G.said.oldada=1;
  return true
};

let loads=-1;
function step(dt){
  if(loads!=LOOT.loads){loads=LOOT.loads;news=[];first=quiet=0}
  since+=dt;
  if((wait-=dt)<0){
    wait=.3;
    to=open()?easy():null;
    card()
  }
  if(G.story&&D.on)talk(dt);
  shine()
}
const pins=()=>{const q=lead();return q&&!TECH.hunt()?[{id:'oldplace',kind:'side',n:q.n,x:q.x,y:q.y,z:q.z,near:24}]:[]};
return{step,found,fresh,lead,pins,ada,CLUES,get here(){return here}}
})();
