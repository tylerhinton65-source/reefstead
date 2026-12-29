/* ---------- Tech packs: what a new game starts without, and how exploring opens it ----------
   Every landmark hides ancient things (js/parts.js), ten of them, or twenty in Atlantis. Bring them all home and its pack opens at the workbench: everything in PACKS,
   and one showpiece out of PICKS that you choose. What is in no pack yet goes in LATER.
   To change what a landmark opens, move ids between `opens` (and LATER) and change `words` to match.
   Only games started since then have this: `tree` in the save (START_STORY) is 2. With tree 1, the first version, only PICKS, LATER and `first` packs are
   locked, and the relic by itself opens one of PICKS; a landmark's finds together open one more. Older saves, the finished city, the sandbox
   and dev mode have everything open. What you opened is kept with the blueprints (LOOT.made).
   TECH.no(id)      why a piece or a sub can't be built yet, or '' when it can. The id is a piece (TABS) or a sub (SUBS)
   TECH.count(l)    how many of a landmark's finds you have. TECH.all(l): all of them
   TECH.seek()      [the count and a hint for the goal line, 0 to 1]
   TECH.left()      showpieces you may still choose
   TECH.floors()    how many floors a tower may have
   Tyler's list of all packs: "Gone to Atlantis: tech packs" (Claude Doc, see docs/systems.md). Keep the two the same. */
const TECH=(()=>{
const PICKS=[
  {id:'tower',n:'Your first tower',pic:'round',opens:['round'],where:'Base, then Towers and dome',
    txt:'A round glass tower with an elevator. Three floors to start with, for homes, shops, a gym or whatever you like.'},
  {id:'everlight',n:'Everlights',pic:'everout',opens:['everin','everout'],where:'Outside and Furniture',
    txt:'Lamps that shine for good, day and night, and never need power. One for indoors and one for the seafloor.'}
];
const PORT=!!PARTS.harbor; // the sunken harbor counts as soon as js/parts.js has its finds. Until then its sub comes with Atlantis
/* The story (Tyler, Dec 28 2026): the finds are ancient artifacts. Hand in all of a landmark's at the workshop on your boat (a workbench
   in the base works too), and the scientists of the Lost Cities Society send you plans for new technology. */
const SOCIETY='the Lost Cities Society',HANDIN=()=>SHIP.b?'your boat':bench();
// what each pack opens. on: its short name, for "Collect artifacts from the Magpie". The things for the fun rooms come out of their list, so new ones are locked by themselves.
// Each landmark gives a better ride to the next one (Tyler, Dec 27 2026). was: things it opened in an earlier version, so it still does
const PACKS={
  galleon:{l:'the galleon',on:'the Magpie',opens:['tadpole','quay','lift','bridge','solarbig','batbig','bigdome','fishfarm','bar','gym','cinema','swim','shops','workshop','bill','billt','tvt','radar','mbill','mjerry'],
    words:'the Tadpole, a small sub, with a dock to build it in, elevators, skybridges, a large solar array, battery banks, the big farm dome, the fish farm, a bar, a gym, a movie theater, a pool, shops, a workshop to keep them stocked, signs and screens, a giant billboard, and Jerry in solid gold',
    near:75,say:'parts',sign:'Galleon',
    way:'When you like: there is more of that glow in the galleon'},
  // first: these were locked in the first version already
  wreck:{l:'the sunken aircraft carrier',on:'the Cold Comfort',opens:['stop','geo','minnow','mwhale'],was:['quay'],
    words:'monorail stations, geothermal plants, the leaping whale statue, and the Minnow, a bigger and faster sub',near:115,say:'carrier',first:1,sign:'Star plate',
    lit:'And the star plate has lit up. It points to something very big, far out on the sand. It is on your map now.',
    way:'When you like: the star plate points to something big'},
  ...(PORT?{harbor:{l:'Farewell Harbor',opens:['manatee'],words:'the Manatee, the biggest sub of all',
    near:130,say:'harbor',first:1,sign:'A strange pull',
    lit:'And the artifacts have started to pull, gently, all the same way, to a place that is on no chart. It is on your map now.',
    way:'When you like: the artifacts all pull the same way'}}:{}),
  atlantis:{l:'Atlantis',opens:['grand','long','wide','oval','twist','spire','pyr','mpos',...(PORT?[]:['manatee'])],was:['manatee'],
    words:'the grand dome, five new kinds of tower, a pyramid, the giant Poseidon for your own base, '+(PORT?'and towers as tall as you like':'towers as tall as you like, and the Manatee, the biggest sub of all'),
    near:230,say:'atlantis',
    first:1,few:10,sign:'The last heading',
    lit:PORT?'And now you know where every ship in that harbor was going. It is on your map now. You quit your job for this.':
      'And the artifacts have started to pull, gently, all the same way: far out, and deep. It is on your map now. You quit your job for this.',
    way:'When you like: '+(PORT?'go where all those ships were going':'the artifacts all pull the same way')},
  // side: a place to find by yourself. Nothing on the way to Atlantis waits for it, and it gives no showpiece. in: when you are there
  cave:{l:'the Lantern Deep',opens:['capout','gemout','capin','axotank'],side:1,in:()=>UNDER.deep,
    words:'lantern willows and crystal clusters for the sea floor, a lantern plant for your rooms, and a tank with a very small axolotl in it',near:170,say:'deep'},
  // the four plants are a first proposal: change opens and words together
  babylon:{l:'the Hanging Gardens',opens:['edentree','edenpillar','edenpot','edenbowl'],side:1,
    words:'coral trees and tall pillar corals for the sea floor, a small coral tree in a glazed pot, and a hanging garden in a golden stand for your rooms',near:240,say:'eden'}
};
for(const l in PACKS)PACKS[l].opens.push(...PACKS[l].opens.filter(id=>PIECES[id+'R']).map(id=>id+'R')); // the same rooms as domes
const FOOD=['ltable','food1','food7']; // what a canteen needs stays open
const FEW=7;   // from this many on, the hints name the rooms that are left
const LATER=[],FLOORS=3; // LATER: locked, but in no pack yet
const pickOf=id=>PICKS.find(p=>p.opens.includes(id));
const tree=()=>G.story&&!!G.tree;
const packs=()=>tree()&&G.tree>1;
// opened by a pack, or in a version when it came another way
const kept=id=>Object.keys(PACKS).some(l=>opened(l)&&(PACKS[l].was||[]).includes(id))||
  ['tadpole','quay'].includes(id)&&LOOT.made.has('tadpole');
const chosen=p=>LOOT.made.has(p.id);
const found=()=>LOOT.items.filter(q=>q.d.t=='relic'&&q.got).length;
const finds=l=>LOOT.items.filter(q=>q.where==l&&(q.d.t=='part'||q.d.t=='relic'));
const many=l=>({10:'ten',20:'twenty'})[finds(l).length]||finds(l).length;
const fewOf=l=>PACKS[l].few||FEW;
const count=l=>finds(l).filter(q=>q.got).length;
const all=l=>finds(l).every(q=>q.got);
const opened=l=>LOOT.made.has('pack-'+l);
const MAIN=Object.keys(PACKS).filter(l=>!PACKS[l].side);
const full=()=>MAIN.filter(all).length;
const left=()=>tree()?Math.max(0,Math.min(PICKS.length,(packs()?0:found())+full())-PICKS.filter(chosen).length):0;
const more=()=>MAIN.some(l=>!all(l));
const packOf=id=>Object.keys(PACKS).find(l=>(packs()||PACKS[l].first)&&(PACKS[l].opens.includes(id)||l=='galleon'&&TABS.fun.indexOf(id)>0&&!FOOD.includes(id)));
const ready=()=>Object.keys(PACKS).find(l=>(packs()||PACKS[l].first)&&all(l)&&!opened(l));
const bench=()=>GEAR.benchAt();
function no(id){
  if(!tree()||G.dev)return GEAR.no(id);
  const p=pickOf(id),l=packOf(id);
  if(l&&opened(l)||p&&chosen(p)||kept(id))return GEAR.no(id);
  if(l&&!p){
    return all(l)?`Locked. Take the ${many(l)} ${PARTS[l].more} to ${HANDIN()}, and ${SOCIETY} sends you the plans`:
      `Locked. The Lost Cities Society trades the plans for the ${many(l)} ${PARTS[l].more} from ${PACKS[l].l}: ${count(l)} found so far`
  }
  if(!p&&!LATER.includes(id))return GEAR.no(id);
  if(p&&left())return`Locked. Take what you found to ${bench()} to choose what it opens`;
  if(p&&more()){
    const l=MAIN.find(l=>!all(l));
    return`Locked. Find all ${many(l)} ${PARTS[l].more} in ${PACKS[l].l} to choose what they open`
  }
  return'Locked for now. The tech for it comes in a later version of the game'
}
const floors=()=>tree()&&!G.dev&&!opened('atlantis')?FLOORS:1e9;

/* ---- finding them ---- */
// their shapes, made with the landmark they lie in. LOOT turns them and hides them
function dress(l){
  for(const q of LOOT.items)if(q.where==l&&q.d.t=='part'){
    const c=new Kit;
    PARTS[l].L.find(d=>d.name==q.d.name).mk(c);
    const m=new T.Mesh(c.geo(),RUINS.m);
    m.scale.setScalar(1.25);
    q.spin.add(m)
  }
}
const at=l=>PLACES.sites.find(b=>b.t==l);
// Atlantis is not there before the Listening Ring reveals it (veil.js): until then everything leads to the ring
const hid=l=>l=='atlantis'&&ATLANTIS.hid;
const near=()=>Object.keys(PACKS).find(l=>!all(l)&&!hid(l)&&(!PACKS[l].in||PACKS[l].in())&&Math.hypot(at(l).x-D.p.x,at(l).z-D.p.z)<PACKS[l].near);
const roomOf=q=>q.d.room||PARTS.RELIC[q.where].room;
function seek(l=near()||'galleon'){
  const n=count(l),L=finds(l),q=L.filter(q=>!q.got),w=PARTS[l].more,from=PACKS[l].on||PACKS[l].l;
  if(!q.length)return[`All ${L.length} ${w} found`,1];
  // the last few: the room that is nearest to you
  const d=q=>Math.hypot(q.x-D.p.x,q.y-D.p.y,q.z-D.p.z),next=q.sort((a,b)=>d(a)-d(b))[0];
  const hint=n>=fewOf(l)?'Try '+roomOf(next):n?'Almost every room has one':'Look around for ancient technology';
  return[`Collect ${w} from ${from}: ${n} of ${L.length}. ${hint}`,n/L.length]
}
// the goal line while you are at the landmark
const goal=()=>{
  const l=tree()&&!G.dev&&D.on&&!D.in&&near();
  if(!l||!count(l)&&l!=target())return null; // before the first one, the ship itself is the surprise
  const s=seek(l);
  return[s[0],s[1]*100]
};
// a pack that is open points to the landmark after it
const target=()=>{
  if(!tree()||G.dev)return'';
  const L=MAIN,i=L.findIndex(l=>!opened(l));
  // in a new game the first find already opens the colony, so the ship itself is worth pointing to until it is empty
  return(i>0||i==0&&G.fh==2&&!GUIDE.at)&&!all(L[i])?L[i]:''
};
const signal=()=>{
  const l=target();
  if(hid(l))return VEIL.near()?null:VEIL.where();
  return l&&near()!=l?{x:at(l).x,z:at(l).z}:null
};
const atLast=l=>l=='atlantis'&&G.veil===0;
const wayTo=l=>hid(l)?'When you like: something in the east hums the same five notes':atLast(l)?'Atlantis is really there. Go and see it':PACKS[l].way;
const signOf=l=>hid(l)?'Five notes':atLast(l)?'Atlantis':PACKS[l].sign;
const litOf=l=>hid(l)?'And listen: they have started to hum, the same five notes over and over. Far out in the east, something hums them back. '+
  'It is on your map now.':PACKS[l].lit;
const next=()=>{
  if(VEIL.goal())return VEIL.goal();
  const q=signal();
  if(!q&&hid(target())&&D.on&&!D.in)return['Play the ring its own tune, on the five stones. Touch the light to hear it',CHIMES.right*20];
  return q?[`${wayTo(target())}${D.on&&!D.in?LEAKS.way(q.x,q.z):''}`,0]:null
};
// the last few are on the heading strip as well
const marks=p=>{
  const l=tree()&&near();
  return!l||count(l)<fewOf(l)?[]:finds(l).filter(q=>!q.got).map(q=>[q.x,q.z,'#7dfbe8',Math.round(Math.hypot(q.x-p.x,q.y-p.y,q.z-p.z))+' m',0])
};
// one of them is taken: LOOT calls this. The voice only speaks when js/lines.js has these lines
function taken(q,name){
  const l=q.where,n=count(l),N=finds(l).length;
  // the relic has a line of its own, so the first of the others explains what all of this is for
  const first=q.d.t!='relic'&&finds(l).filter(p=>p.got&&p.d.t!='relic').length==1&&n<N;
  let end='';
  if(n==N)end=G.story&&!G.dev&&tree()?`That is all of them. Take them to ${HANDIN()}, and they go to ${SOCIETY}.`:'That is all of them. This game already has everything they open.';
  LOOT.toast(`${name}, ${n} of ${N}`,end);
  const s=first?'first':n==N/2?'half':n==fewOf(l)?'few':n==N-1?'last':n==N?'all':'';
  if(s&&(n==N||q.d.t!='relic'))VOICE.say(PACKS[l].say+s)
}
// for the journal
const list=()=>Object.keys(PACKS).filter(count).map(l=>`${PARTS[l].n}: ${count(l)} of ${finds(l).length} ${PARTS[l].more}. `+
  finds(l).filter(q=>q.got).map(q=>q.d.name||'The humming relic').join(', ')+'.').join(' ');
// the workbench: every pack that is complete opens
function openPacks(){
  const L=tree()?Object.keys(PACKS).filter(l=>(packs()||PACKS[l].first)&&all(l)&&!opened(l)):[];
  for(const l of L)LOOT.made.add('pack-'+l);
  if(!L.length)return L;
  SOUND.play('place');
  VOICE.say('packopen');
  drawTray();
  save();
  return L
}

/* ---- choosing ---- */
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const st=el('style');
st.textContent=`#tech{position:fixed;inset:0;z-index:7;background:#03202cb0;display:grid;place-items:center;padding:12px}#tech[hidden]{display:none}
#tech>div{width:min(860px,100%);max-height:100%;overflow:auto}
#tech p{margin:0;font-size:16px;line-height:1.4;color:var(--soft)}#tech .body>p{color:var(--ink)}#tech .body>p+p{margin-top:8px}
#tech .three{display:grid;grid-template-columns:repeat(var(--n,3),1fr);gap:12px;margin:14px 0}
#tech .three button{display:flex;flex-direction:column;align-items:center;gap:6px;padding:12px 14px 16px;text-align:center;font-weight:400;border-radius:14px}
#tech .three img{width:100%;height:150px;object-fit:contain}#tech .three b{font-size:20px;line-height:1.2}#tech .three span{font-size:15px;line-height:1.35;color:var(--soft)}
#tech .three .on span{color:#e6fbf8}
#tech p+.end{margin-top:14px}#tech .end{display:flex;flex-wrap:wrap;gap:10px}#tech .end button{min-height:50px;padding:0 20px;font-size:17px}#tech .end .go{flex:1}
@media(max-width:700px){#tech{padding:8px}#tech .three{grid-template-columns:1fr;gap:8px}#tech .three button{display:grid;grid-template-columns:92px 1fr;gap:2px 12px;text-align:left;padding:8px 12px}
#tech .three img{height:74px;grid-row:1/3}#tech .three b{font-size:18px;align-self:end}#tech .three span{align-self:start}}`;
document.head.append(st);
const box=el('div');
box.id='tech';
box.hidden=true;
box.setAttribute('role','dialog');
box.setAttribute('aria-label','Ancient tech');
document.body.append(box);
const pics={};
// the build list's own pictures, but the tower shows three floors, and the sub has no picture there
function pic(id){
  if(id=='everout')return thumb[id]||(thumb[id]=partThumb(id));
  if(pics[id])return pics[id];
  const g=new T.Group,c=new T.PerspectiveCamera(24,1.26,.1,200);
  const L=cellsOf({t:id,i:0,k:0,r:0}),q=SKYP(id),has=(i,k)=>L.some(c=>c[0]==i&&c[1]==k),w=(PIECES[id].w-1)/2,d=(PIECES[id].d-1)/2;
  for(let l=0;l<FLOORS;l++){
    const m=build(kitB(ROOMS.buildModule({
      t:id,r:0,i:0,k:0,l,
      ...(l<FLOORS-1?{over:{x:0,z:0,R:q.R,a:q.a,turn:0,flush:true,ledge:true}}:{}),
      cells:L.map(([i,k])=>({x:i-w,z:k-d,e:[0,1,2,3].map(n=>has(i+DX[n],k+DZ[n])?'open':l||n||i!=w?'pano':'hatch'),hu:0,hd:0,top:l<FLOORS-1,legs:false}))
    })));
    m.position.y=l*LV;
    g.add(m)
  }
  c.position.set(0,17,54);
  c.lookAt(0,LV*FLOORS/2+1,0);
  g.rotation.y=.8;
  g.updateMatrixWorld(true);
  return pics[id]=snap(g,c,{ground:0xb8b0a0,hemi:1.5,sun:0xfff4e0,bright:2.2,from:[5,8,7]})
}
let pick=null,fresh='',woke='ten',aside=false; // aside: only a side pack opened, so there is no news about the next landmark
function draw(){
  const L=left()?PICKS.filter(p=>!chosen(p)):[],card=el('div','metal'),head=el('div','plate'),body=el('div','body'),three=el('div','three'),end=el('div','end'),
    one=L.length==1,go=el('button','go',!L.length?'Good to know':pick?`Open: ${pick.n}`:'Pick one of them first'),later=el('button','','Decide later');
  head.append(el('h2','',packs()||fresh?'From the Lost Cities Society':'The relic is humming again'));
  for(const p of L){
    const b=el('button',p==pick?'on':''),i=new Image;
    i.src=pic(p.pic);
    i.alt='';
    b.setAttribute('aria-pressed',p==pick);
    b.append(i,el('b','',p.n),el('span','',p.txt));
    b.onclick=()=>{pick=p;draw()};
    three.append(b)
  }
  three.style.setProperty('--n',L.length);
  go.disabled=!pick&&!!L.length;
  go.onclick=()=>L.length?take(pick):toggle(false);
  later.onclick=()=>toggle(false);
  end.append(go,...(L.length?[later]:[]));
  if(fresh)body.append(el('p','',`Our scientists have your ${woke} artifacts, and they can hardly sit still. As promised, here are the plans. You can now build ${fresh}.`));
  if(fresh&&target()&&!aside)body.append(el('p','',litOf(target())));
  if(L.length)body.append(el('p','',one?'And there is one more plan, the one you left last time.':
    fresh?'We can share one more plan, and it is a big one. Which will it be?':
    'It wants to show you how to build something, but it only has the strength for one. Which will it be?'),three);
  body.append(end);
  card.append(head,body);
  box.replaceChildren(card)
}
function take(p){
  if(!p||chosen(p)||!left())return;
  LOOT.made.add(p.id);
  toggle(false);
  SOUND.play('place');
  LOOT.toast(p.n,`You know how it works now. Find it in the build list, under ${p.where}.`);
  if(p.id=='everlight')VOICE.say('relichome');
  drawTray();
  save()
}
function toggle(v){
  if(v==!box.hidden||v&&!left()&&!fresh)return;
  if(v){
    if(bp||hold)cancel();
    unlock();
    keysOff();
    const L=PICKS.filter(p=>!chosen(p));
    pick=L.length==1&&left()?L[0]:null; // nothing to choose between
    draw()
  }
  box.hidden=!v;
  if(!v&&!menuUp&&$('menu').hidden&&lastPtr=='mouse')lock()
}
// while it is open the game hears no keys, but the buttons do
addEventListener('keydown',e=>{
  if(box.hidden)return;
  e.stopImmediatePropagation();
  if(e.code=='Escape')toggle(false)
},true);
return{PICKS,PACKS,HANDIN,LATER,no,left,floors,tree,toggle,take,count,all,finds,many,sign:()=>target()?signOf(target()):'',ready,dress,target,signal,next,seek,goal,marks,taken,list,opened,
  choose:()=>{const L=openPacks();if(!left()&&!L.length)return false;fresh=L.map(l=>PACKS[l].words).join(', ');if(L.length)woke=many(L[L.length-1]);aside=L.every(l=>PACKS[l].side);toggle(true);return true},get open(){return!box.hidden}}
})();
