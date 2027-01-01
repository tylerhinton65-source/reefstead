/* ---------- Tech packs: what a new game starts without, and how exploring opens it ----------
   Every landmark hides ancient things (js/parts.js), ten of them, or twenty in Atlantis. Bring them all home and its pack opens at the workbench:
   everything in PACKS. What is in no pack yet goes in LATER.
   To change what a landmark opens, move ids between `opens` (and LATER) and change `words` to match.
   `tree` in the save (START_STORY) says with which list a game began: 4 now (MORE), 1 to 3 before (WAS). Older saves, the finished city, the sandbox and
   dev mode have everything open. What you opened is kept with the blueprints (LOOT.made).
   TECH.no(id)      why a piece or a sub can't be built yet, or '' when it can. The id is a piece (TABS) or a sub (SUBS)
   TECH.packOf(id)  the landmark that opens it
   TECH.count(l)    how many of a landmark's finds you have. TECH.all(l): all of them
   TECH.seek()      [the count and a hint for the goal line, 0 to 1]
   TECH.floors()    how many floors a tower may have. TECH.low(): why it can't have more
   Tyler's list of all packs: a Claude Doc, see docs/systems.md. Keep the two the same. */
const TECH=(()=>{
/* The story (Tyler, Dec 28 2026): the finds are ancient artifacts. Hand in all of a landmark's at the workshop on your boat (a workbench
   in the base works too), and the scientists of the Lost Cities Society send you plans for new technology. */
const SOCIETY='the Lost Cities Society',HANDIN=()=>SHIP.b?'your boat':bench();
// What each pack opens. on: its short name, for "Collect artifacts from the Magpie". dear: how the letter begins. About a fifth of all blueprints each (Tyler, Dec 28 2026), and what belongs together opens together.
// Each landmark gives a better ride to the next one. The order here is the order the game leads you in
const PACKS={
  galleon:{l:'the galleon',on:'the Magpie',opens:['tadpole','quay','silker','lift','round','solarbig','batbig','bigdome','juke','snack1','snack7','popc','cposter','pframe','borne','rugstar'],
    get words(){return'the Tadpole, a small sub, with a dock to build it in, a silk harvester, whose silk a cargo drone brings to that dock, your first tower, elevators, a large solar array, battery banks, '+(G.craft?'':'the big farm dome, ')+
      'and a captain\'s comforts: big couches, a television, a fish tank, paintings, a jukebox and a shelf full of old treasures'},
    near:75,say:'parts',sign:'Galleon',
    way:'When you like: there is more of that glow in the galleon'},
  wreck:{l:'the sunken aircraft carrier',on:'the Cold Comfort',opens:['minnow','stop','geo','heatbig','bar','gym','mwhale','barc','bar1','bar3','bar7','tread','dumb','pbag','reels','pwall'],
    get words(){return'the Minnow, a bigger and faster sub, monorail stations, geothermal plants, '+(G.craft?'a large heater, ':'')+'a big warehouse with more shelves, a galley kitchen, a bar, a gym, floodlights, and the leaping whale statue'},
    dear:'All ten artifacts have arrived. Two of our professors are no longer speaking to each other about it, so thank you.',near:115,say:'carrier',sign:'Star plate',
    lit:'One more thing. Your star plate is a chart, and it has a cross on it. Something very big lies there, far out on the sand. It is on your map now.',
    way:'When you like: the star plate points to something big'},
  atlantis:{l:'Atlantis',opens:['bridge','grand','swim','cinema','everin','everout','pool','hottub','lounge','parasol','guard','floats','cscreen','cseats','cbig','ticket','ropes','carpet'],
    words:'the grand dome, skybridges from tower to tower, towers of six floors, a glass garden, a swimming pool, a movie theater, curved bedrooms and lounges fit for a palace, and Everlights, which shine for good and never need power',
    dear:'Twenty artifacts from Atlantis. There was cake.',near:230,few:10,say:'atlantis',sign:'Atlantis',
    lit:'One more thing, and please sit down first. We know where Atlantis is. It is really there, and it is on your map now. You quit your job for this.',
    way:'Atlantis is really there. Go and see it'},
  harbor:{l:'Farewell Harbor',opens:['manatee','fishfarm','shops','workshop','shclo','shgift','shflo','clothes1','clothes7','books1','books7','flowers1','flowers7',
      'bill','billt','tvt','radar','mbill'],
    words:'the Manatee, the biggest sub of all, shops, a workshop to keep them stocked, the fish farm, signs and screens, a giant billboard, and everything a shop could sell: toys, cookies and tea sets',
    dear:'All ten artifacts are here, and only one of them has floated away.',near:130,say:'harbor',sign:'A lost harbor',
    lit:'One more thing. Everybody who ever moved to Atlantis took a ship from the same harbor, and nobody has seen that harbor since. It is on your map now.',
    way:'When you like: find the harbor where the ships to Atlantis left'},
  babylon:{l:'the Hanging Gardens',opens:['twist','spire','oval','long','wide','pyr','mpos','mjerry','edentree','edenpillar','edenpot','edenbowl','upool','wet1','wet7','cabana'],
    words:'five new kinds of tower, as tall as you like, a pyramid, a giant Poseidon, coral trees, hanging plants, palms and garden beds, a big pool with its own bar, and Jerry in solid gold',
    dear:'The ten cuttings are in water, and our office is a jungle already.',near:240,say:'eden',sign:'A garden',
    lit:'One more thing. In the harbor papers is a bill for two hundred palm trees, delivered by ship to a garden on a mountain. We thought that garden was a fairy tale. It is on your map now.',
    way:'When you like: find out where all those palm trees went'},
  // side: a place to find by yourself. Nothing waits for it. in: when you are there
  cave:{l:'the Lantern Deep',opens:['capout','gemout','capin','axotank'],side:1,in:()=>UNDER.deep,
    words:'lantern willows and crystal clusters for the sea floor, a lantern plant for your rooms, and a tank with a very small axolotl in it',near:170,say:'deep'}
};
/* Most of what makes a home nicer waits for a landmark too (Tyler, Jan 1 2027: "The majority of our blueprints should be restricted at this
   point"). Open from the start: rooms, windows, sun power, batteries, air, water, heat, farming, mines, a small warehouse, people, and one
   plain piece of each kind of furniture. Only in games with `tree` 4. The tutorial and the town of ten need nothing from this list */
const MORE={
  galleon:['tv','tank','sofa2','sofal','cdesk','clock','art','artc','artw','rug2','sign','t_shelf','t_side','t_low','t_globe','t_scope','t_hour','t_bottle',
    't_type','t_books','t_row','t_lamp','t_candles','t_lantern'],
  wreck:['depot','kdoors','kcorn','kwall','kshel','kisl','ckdoors','ckitch','cisl','cbooth','rackfood','binsiron','binssand','binscopper','sbay','cart',
    'flood','lampo','t_radio','t_pens','t_cup','t_photo','t_clock'],
  atlantis:['seaplot','cbed','cnook','cward','clong','cshelf','ctv','mfount','mdiver','artm','t_plinth','t_case','t_round','t_ledges','t_snow','t_glassjar'],
  harbor:['maker','rackgoods','towels','artp','t_cookies','t_tea','t_chess','t_sub','t_whale','t_octo','t_cradle','t_game','t_music','t_diver','t_plane'],
  babylon:['monst','snake','palm','cactus','ftree','cplant','gbed','gpot','cbench','clow','t_cacti','t_bonsai','t_fruit','t_vase','t_coral','t_shells']
};
// with the survival rules power from the sea and far cables wait as well: the pylon for the Magpie (Tyler, Dec 30 2026), the turbine for the
// carrier (Jan 1 2027). Without those rules the turbine is the first power there is
const CRAFTED={pylon:'galleon',turbine:'wreck'};
const SIZES=/^(c[a-z]+)[SLWF]$/; // curved pieces come in four sizes (js/curved.js), all locked together
const plain=id=>id.replace(SIZES,'$1');
const moreOf=id=>G.tree>3?Object.keys(MORE).find(l=>MORE[l].includes(plain(id))):undefined;
/* Nobody loses anything. What a pack gave in games that began before the five landmarks (tree 1 and 2), it still gives there, on top of what it
   gives now. Then you also chose between a tower and everlights with every pack, and the second pack brought the one you had left.
   FIRST: with tree 1 only this was locked at all */
const FUN=id=>VENUES.TABS.fun.indexOf(id)>0&&!['ltable','food1','food7'].includes(id); // what a canteen needs was always open
const WAS={
  galleon:['tadpole','quay','lift','bridge','solarbig','batbig','bigdome','fishfarm','bar','gym','cinema','swim','shops','workshop',
    'bill','billt','tvt','radar','mbill','mjerry'],
  wreck:['stop','geo','minnow','mwhale','quay'],
  harbor:['manatee'],
  atlantis:['grand','long','wide','oval','twist','spire','pyr','mpos','manatee']
};
const FIRST=['round','everin','everout',...WAS.wreck.filter(id=>id!='quay'),...WAS.harbor,...WAS.atlantis];
for(const L of[...Object.values(PACKS).map(p=>p.opens),...Object.values(WAS)])L.push(...L.filter(id=>PIECES[id+'R']).flatMap(id=>PIECES[id+'C']?[id+'R',id+'C']:[id+'R'])); // the same rooms as domes
const FEW=7;   // from this many on, the hints name the rooms that are left
const LATER=[]; // locked, but in no pack yet
const tree=()=>G.story&&!!G.tree;
const old=()=>G.tree<3; // a game from before the five landmarks
/* Games with the survival rules that began with the list before (tree 3) go over to this one when they are opened. Every kind of piece that
   stands in them by then stays open: `had`, saved as `th` */
let had=new Set;
function load(s){
  G.tree=s.tree;
  had=new Set(Array.isArray(s.th)?s.th:[])
}
const dump=()=>had.size?{th:[...had]}:{};
function settle(){
  if(!G.craft||G.tree!=3)return;
  for(const q of[...base.m,...base.it,...city.b])if(moreOf4(q.t)||CRAFTED[q.t])had.add(plain(q.t));
  G.tree=4
}
// everything a landmark opens in a new game
const given=l=>[...PACKS[l].opens,...MORE[l]||[],...Object.keys(CRAFTED).filter(id=>CRAFTED[id]==l)];
const moreOf4=id=>Object.values(MORE).some(L=>L.includes(plain(id)));
// opened by something that opened it when this game began
const kept=id=>{
  if(had.has(plain(id)))return true;
  if(!old())return false;
  if(['tadpole','quay'].includes(id)&&LOOT.made.has('tadpole'))return true;
  const n=MAIN.filter(opened).length+(G.tree==1&&found()?1:0);
  if(id=='round'&&(LOOT.made.has('tower')||n))return true;
  if(['everin','everout'].includes(id)&&(LOOT.made.has('everlight')||n>1))return true;
  return Object.keys(WAS).some(l=>opened(l)&&(WAS[l].includes(id)||l=='galleon'&&FUN(id)))
};
const found=()=>LOOT.items.filter(q=>q.d.t=='relic'&&q.got).length;
const finds=l=>LOOT.items.filter(q=>q.where==l&&(q.d.t=='part'||q.d.t=='relic'));
const many=l=>({10:'ten',20:'twenty'})[finds(l).length]||finds(l).length;
const fewOf=l=>PACKS[l].few||FEW;
const count=l=>finds(l).filter(q=>q.got).length;
const all=l=>finds(l).every(q=>q.got);
const opened=l=>LOOT.made.has('pack-'+l);
const MAIN=Object.keys(PACKS).filter(l=>!PACKS[l].side);
const packOf=id=>OLDER[id]?packOf(OLDER[id]):G.craft&&CRAFTED[id]||moreOf(id)||(G.tree==1&&!FIRST.includes(id)?undefined:Object.keys(PACKS).find(l=>PACKS[l].opens.includes(id))||
  (FUN(id)?'wreck':undefined)); // something new for the fun rooms that nobody gave a place yet
const ready=()=>tree()?Object.keys(PACKS).find(l=>all(l)&&!opened(l)):undefined;
const bench=()=>GEAR.benchAt();
const OLDER={station:'stop',dock:'quay'}; // the same two in the view from above, as they were before you could walk in
function no(id){
  id=OLDER[id]||id;
  if(!tree()||G.dev)return GEAR.no(id);
  const l=packOf(id);
  if(l?opened(l)||kept(id):!LATER.includes(id))return GEAR.no(id);
  if(!l)return'Locked for now. The tech for it comes in a later version of the game';
  return all(l)?`Locked. Take the ${many(l)} ${PARTS[l].more} to ${HANDIN()}, and ${SOCIETY} sends you the plans`:
    `Locked. The Lost Cities Society trades the plans for the ${many(l)} ${PARTS[l].more} from ${PACKS[l].l}: ${count(l)} found so far`
}
// towers start low, and grow twice
const free=()=>!tree()||G.dev||opened('babylon')||old()&&opened('atlantis');
const floors=()=>free()?1e9:opened('atlantis')?6:3;
// why a tower can't be taller yet
const low=()=>free()?'':no(opened('atlantis')?'pyr':'grand').replace('Locked. ','Too tall for now. ').replace('the plans','plans for taller towers');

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
/* After every find you look for yourself first: no room named and nothing on the heading strip for so many seconds
   (Tyler, Dec 31 2026: "Lets not give clues on the location until its been 1 minute" or 90 seconds, "Your call") */
const HUSH=90;
let rest=0;
const hush=()=>rest>0;
const tick=dt=>{if(!menuUp)rest=Math.max(0,rest-dt)};
const roomOf=q=>q.d.room||PARTS.RELIC[q.where].room;
function seek(l=near()||'galleon'){
  const n=count(l),L=finds(l),q=L.filter(q=>!q.got),w=PARTS[l].more,from=PACKS[l].on||PACKS[l].l;
  if(!q.length)return[`All ${L.length} ${w} found`,1];
  // the last few: the room that is nearest to you
  const d=q=>Math.hypot(q.x-D.p.x,q.y-D.p.y,q.z-D.p.z),next=q.sort((a,b)=>d(a)-d(b))[0];
  const hint=n?n>=fewOf(l)&&!hush()?'. Try '+roomOf(next):'':'. Look around for ancient technology';
  return[`Collect ${w} from ${from}: ${n} of ${L.length}${hint}`,n/L.length]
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
const wayTo=l=>hid(l)?'When you like: something in the east hums the same five notes':PACKS[l].way;
const signOf=l=>hid(l)?'Five notes':PACKS[l].sign;
const litOf=l=>hid(l)?'One more thing. Your artifacts have started to hum, the same five notes over and over, and something far out in the east hums them back. '+
  'It is on your map now.':PACKS[l].lit;
// the ring, Atlantis and the gardens lie in icy water, and the first wetsuit is not enough there (warm.js)
const suit=()=>{
  if(!G.craft||G.dev||!opened('wreck')||opened('babylon')||GEAR.has('suit2')||!target())return null;
  const L=GEAR.lack('suit2');
  return[L.length?`Gather ${GEAR.list(L)} for a thick wetsuit`:'Make the thick wetsuit. The sea gets icy from here',L.length?30:90]
};
const next=()=>{
  if(suit())return suit();
  if(VEIL.goal())return VEIL.goal();
  const q=signal();
  if(!q&&hid(target())&&D.on&&!D.in)return['Play the ring its own tune, on the five stones. Touch the light to hear it',CHIMES.right*20];
  // been there already: say what is left, not that the place exists
  const l=target(),n=q&&count(l);
  if(n)return[`Collect ${PARTS[l].more} from ${PACKS[l].on||PACKS[l].l}: ${n} of ${finds(l).length}${D.on&&!D.in?LEAKS.way(q.x,q.z):''}`,n/finds(l).length*100];
  return q?[`${wayTo(target())}${D.on&&!D.in?LEAKS.way(q.x,q.z):''}`,0]:null
};
// the last few are on the heading strip as well
const marks=p=>{
  const l=tree()&&near();
  return!l||hush()||count(l)<fewOf(l)?[]:finds(l).filter(q=>!q.got).map(q=>[q.x,q.z,'#7dfbe8',toFeet(Math.hypot(q.x-p.x,q.y-p.y,q.z-p.z)),0])
};
// one of them is taken: LOOT calls this. The voice only speaks when js/lines.js has these lines
function taken(q,name){
  const l=q.where,n=count(l),N=finds(l).length;
  rest=HUSH;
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
  const L=tree()?Object.keys(PACKS).filter(l=>all(l)&&!opened(l)):[];
  for(const l of L)LOOT.made.add('pack-'+l);
  if(!L.length)return L;
  SOUND.play('place');
  VOICE.say('packopen');
  drawTray();
  save();
  return L
}

/* ---- the letter ---- */
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const st=el('style');
st.textContent=`#tech{position:fixed;inset:0;z-index:7;background:#03202cb0;display:grid;place-items:center;padding:12px}#tech[hidden]{display:none}
#tech>div{width:min(860px,100%);max-height:100%;overflow:auto}
#tech p{margin:0;font-size:16px;line-height:1.4;color:var(--soft)}#tech .body>p{color:var(--ink)}#tech .body>p+p{margin-top:8px}
#tech p+.end{margin-top:14px}#tech .end{display:flex;flex-wrap:wrap;gap:10px}#tech .end button{min-height:50px;padding:0 20px;font-size:17px}#tech .end .go{flex:1}
@media(max-width:700px){#tech{padding:8px}}`;
document.head.append(st);
const box=el('div');
box.id='tech';
box.hidden=true;
box.setAttribute('role','dialog');
box.setAttribute('aria-label','Ancient tech');
document.body.append(box);
// what the workshop can make once a pack is open goes in front, only with the survival rules (gear.js, waits)
const GEARED={galleon:'power pylons for far cables, a holder for a second pony tank, ',wreck:'current turbines, which make power day and night, a thick wetsuit for icy water, '};
const wordsOf=l=>(G.craft&&GEARED[l]||'')+PACKS[l].words;
let L=[]; // the packs that just opened
function draw(){
  const card=el('div','metal'),head=el('div','plate'),body=el('div','body'),end=el('div','end'),go=el('button','go','Good to know'),
    main=L.some(l=>!PACKS[l].side),l=L[L.length-1];
  head.append(el('h2','','From the Lost Cities Society'));
  go.onclick=()=>toggle(false);
  end.append(go);
  body.append(el('p','',`${PACKS[l].dear||`Our scientists have your ${many(l)} ${PARTS[l].more}, and they can hardly sit still.`} As promised, here are the plans. `+
    `You can now build ${L.map(wordsOf).join(', ')}.`));
  // a side pack is no news about the next landmark
  if(main&&target())body.append(el('p','',litOf(target())));
  else if(main&&MAIN.every(opened))body.append(el('p','','That was the last of the lost cities we know of. The rest of the sea is yours. Do write.'));
  body.append(end);
  card.append(head,body);
  box.replaceChildren(card)
}
function toggle(v){
  if(v==!box.hidden||v&&!L.length)return;
  if(v){
    if(bp||hold)cancel();
    unlock();
    keysOff();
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
// at the workbench: hands in what is complete. False when nothing is
function choose(){
  L=openPacks();
  if(!L.length)return false;
  toggle(true);
  return true
}
return{HUSH,tick,load,dump,settle,given,MORE,CRAFTED,PACKS,HANDIN,LATER,no,packOf,low,floors,tree,toggle,count,all,finds,many,sign:()=>target()?signOf(target()):'',ready,dress,
  target,signal,next,seek,goal,marks,taken,list,opened,choose,get open(){return!box.hidden}}
})();
