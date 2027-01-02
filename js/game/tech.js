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
   Tyler's list of all packs: a Claude Doc, see docs/survival.md. Keep the two the same. */
const TECH=(()=>{
/* The story (Tyler, Dec 28 2026, and Jan 1 2027): the finds are ancient artifacts. Bring all of a landmark's to the boat of the Lost Cities Society,
   far out at sea, and Ada gives you blueprints for new technology (js/game/society.js). */
const HANDIN='the Lost Cities Society';
// What each pack opens. on: its short name, for "Collect artifacts from the Magpie". About a fifth of all blueprints each (Tyler, Dec 28 2026), and what belongs together opens together.
// Each landmark gives a better ride to the next one. The order here is the order the game leads you in
const PACKS={
  galleon:{l:'the galleon',on:'the Magpie',opens:['tadpole','quay','lift','round','solarbig','batbig','bigdome','juke','snack1','snack7','popc','cposter','pframe','borne','rugstar'],
    near:75,say:'parts',sign:'Galleon',
    way:'When you like: there is more of that glow in the galleon'},
  wreck:{l:'the sunken aircraft carrier',on:'the Cold Comfort',opens:['minnow','stop','geo','heatbig','bar','gym','mwhale','barc','bar1','bar3','bar7','tread','dumb','pbag','reels','pwall'],
    near:115,say:'carrier',sign:'Shipwreck',seen:'Aircraft carrier',
    way:'When you like: look into the other strange hum, for Ada'},
  atlantis:{l:'Atlantis',opens:['bridge','grand','swim','cinema','everin','everout','pool','hottub','lounge','parasol','guard','floats','cscreen','cseats','cbig','ticket','ropes','carpet'],
    near:230,few:10,say:'atlantis',sign:'Atlantis',
    way:'Atlantis is really there. Go and see it'},
  harbor:{l:'Farewell Harbor',opens:['manatee','fishfarm','shops','workshop','shclo','shgift','shflo','clothes1','clothes7','books1','books7','flowers1','flowers7',
      'bill','billt','tvt','radar','mbill'],
    near:130,say:'harbor',sign:'A lost harbor',
    way:'When you like: find the harbor where the ships to Atlantis left'},
  babylon:{l:'the Hanging Gardens',opens:['twist','spire','oval','long','wide','pyr','mpos','mjerry','edentree','edenpillar','edenpot','edenbowl','upool','wet1','wet7','cabana'],
    near:240,say:'eden',sign:'A garden',
    way:'When you like: find out where all those palm trees went'},
  // side: a place to find by yourself. Nothing waits for it. in: when you are there
  cave:{l:'the Lantern Deep',opens:['capout','gemout','capin','axotank'],side:1,in:()=>UNDER.deep,
    near:170,say:'deep'}
};
/* Most of what makes a home nicer waits for a landmark too (Tyler, Jan 1 2027: "The majority of our blueprints should be restricted at this
   point"). Open from the start: rooms, windows, sun power, batteries, air, water, heat, farming, mines, a small warehouse, beds, and one
   plain piece of each kind of furniture. Only in games with `tree` 4. The tutorial needs nothing from this list. What only waits with
   the survival rules is in CRAFTED */
const MORE={
  galleon:['tv','tank','sofa2','sofal','cdesk','clock','art','artc','artw','rug2','sign','t_shelf','t_side','t_low','t_globe','t_scope','t_hour','t_bottle',
    't_type','t_books','t_row','t_lamp','t_candles','t_lantern','depot','rackfood','binsiron','binssand','binscopper'],
  wreck:['kdoors','kcorn','kwall','kshel','kisl','ckdoors','ckitch','cisl','cbooth',
    'flood','lampo','t_radio','t_pens','t_cup','t_photo','t_clock'],
  atlantis:['seaplot','cbed','cnook','cward','clong','cshelf','ctv','mfount','mdiver','artm','t_plinth','t_case','t_round','t_ledges','t_snow','t_glassjar'],
  harbor:['maker','sbay','cart','rackgoods','towels','artp','t_cookies','t_tea','t_chess','t_sub','t_whale','t_octo','t_cradle','t_game','t_music','t_diver','t_plane'],
  babylon:['monst','snake','palm','cactus','ftree','cplant','gbed','gpot','cbench','clow','t_cacti','t_bonsai','t_fruit','t_vase','t_coral','t_shells']
};
// with the survival rules power from the sea and far cables wait as well: the pylon for the Magpie (Tyler, Dec 30 2026), the turbine for the
// carrier (Jan 1 2027). Without those rules the turbine is the first power there is
// The first sub and everything for colonists wait for the carrier too (Tyler, Jan 1 2027): the time before it is survival craft, on your own
const CRAFTED={pylon:'galleon',turbine:'wreck',quay:'wreck',pad:'wreck',dorm:'wreck',dormR:'wreck',dormC:'wreck',
  // Tyler, Jan 2 2027: big power right after the carrier, one simple tower with it, two more shapes at Atlantis, the other three at the gardens
  solarbig:'wreck',batbig:'wreck',round:'wreck',oval:'atlantis',long:'atlantis',
  stop:'harbor'}; // the monorail station waits for landmark 4 (Tyler, Jan 1 2027)
const LATER4=['stop','round','solarbig','batbig']; // came sooner when tree 4 was new. Who has one standing can build more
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
const LATER=['tadpole']; // locked, but in no pack. With the survival rules the Minnow is the first sub (Tyler, Jan 2 2027); who has a Tadpole keeps it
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
  if(G.craft&&fleet.some(e=>e.k=='tadpole'))had.add('tadpole');
  if(G.craft&&G.tree==4)for(const q of[...base.m,...base.it,...city.b])if(LATER4.includes(q.t))had.add(q.t);
  if(!G.craft||G.tree!=3)return;
  for(const q of[...base.m,...base.it,...city.b])if(moreOf4(q.t)||CRAFTED[q.t])had.add(plain(q.t));
  // who has a small sub, or a colonist, keeps what belongs to it
  if(fleet.some(e=>e.k=='tadpole')||had.has('quay'))['quay'].forEach(id=>had.add(id));
  if(COLONY.here||had.has('pad'))['pad','dorm','dormR','dormC'].forEach(id=>had.add(id));
  G.tree=4
}
// everything a landmark opens in a new game
const given=l=>[...PACKS[l].opens.filter(id=>!CRAFTED[id]&&!LATER.includes(id)),...MORE[l]||[],...Object.keys(CRAFTED).filter(id=>CRAFTED[id]==l)];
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
const packOf=id=>G.craft&&LATER.includes(id)?undefined:OLDER[id]?packOf(OLDER[id]):G.craft&&CRAFTED[id]||moreOf(id)||(G.tree==1&&!FIRST.includes(id)?undefined:Object.keys(PACKS).find(l=>PACKS[l].opens.includes(id))||
  (FUN(id)?'wreck':undefined)); // something new for the fun rooms that nobody gave a place yet
const ready=()=>tree()?Object.keys(PACKS).find(l=>all(l)&&!opened(l)):undefined;
const OLDER={station:'stop',dock:'quay'}; // the same two in the view from above, as they were before you could walk in
function no(id){
  id=OLDER[id]||id;
  if(!tree()||G.dev)return GEAR.no(id);
  const l=packOf(id);
  if(l?opened(l)||kept(id):kept(id)||!LATER.includes(id))return GEAR.no(id);
  if(!l)return'Locked for now. The tech for it comes in a later version of the game';
  return all(l)?`Locked. Take the ${many(l)} ${PARTS[l].more} to Ada, on the boat of the Lost Cities Society, and the blueprints are yours`:
    `Locked. The Lost Cities Society trades the plans for the ${many(l)} ${PARTS[l].more} from ${PACKS[l].l}: ${count(l)} found so far`
}
// towers start low, and grow twice
const free=()=>!tree()||G.dev||opened('babylon')||old()&&opened('atlantis');
const floors=()=>free()?1e9:opened('atlantis')?6:3;
// why a tower can't be taller yet
const low=()=>free()?'':no(opened('atlantis')?'pyr':'grand').replace('Locked. ','Too tall for now. ').replace('the plans','plans for taller towers').replace('the blueprints are yours','you can build taller towers');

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
// PAM's instruments pick something up (Tyler, Jan 2 2027: "maybe the clues should be like artifact detected around xyz"). Rooms that begin with
// "the" or "a" get a "near", the ones that say where already ("behind the waterfall") don't
const spotted=(l,q)=>{
  const w=PARTS[l].one,r=roomOf(q);
  return w[0].toUpperCase()+w.slice(1)+' detected '+(/^(the|a|an) /.test(r)?'near ':'')+r
};
function seek(l=near()||'galleon'){
  const n=count(l),L=finds(l),q=L.filter(q=>!q.got),w=PARTS[l].more,from=PACKS[l].on||PACKS[l].l;
  if(!q.length)return[`All ${L.length} ${w} found`,1];
  // the last few: the room that is nearest to you
  const d=q=>Math.hypot(q.x-D.p.x,q.y-D.p.y,q.z-D.p.z),next=q.sort((a,b)=>d(a)-d(b))[0];
  const hint=n?n>=fewOf(l)&&!hush()?'. '+spotted(l,next):'':'. Look around for ancient technology';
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
  if(ready()&&VISIT.b)return VISIT.on?null:VISIT.b;
  const l=target();
  // the carrier waits until the goals at home are done (Tyler, Jan 2 2027: not "until i finsih the stuff at my base")
  if(l=='wreck'&&!count(l)&&!GUIDE.reached(G.craft?'carrier':'tower'))return null;
  if(hid(l))return VEIL.near()?null:VEIL.where();
  return l&&near()!=l?{x:at(l).x,z:at(l).z}:null
};
const wayTo=l=>hid(l)?'When you like: something in the east hums the same five notes':PACKS[l].way;
const signOf=l=>hid(l)?'Five notes':at(l).seen&&PACKS[l].seen||PACKS[l].sign; // what it is, and no more than you know (Tyler, Jan 2 2027)
// the ring, Atlantis and the gardens lie in icy water, and the first wetsuit is not enough there (warm.js)
const suit=()=>{
  if(!G.craft||G.dev||!opened('wreck')||opened('babylon')||GEAR.has('suit2')||!target())return null;
  const L=GEAR.lack('suit2');
  return[L.length?`Gather ${GEAR.list(L)} for a thick wetsuit`:'Make the thick wetsuit. The sea gets icy from here',L.length?30:90]
};
// at the Listening Ring, as the main objective (Tyler, Jan 2 2027)
const TUNE=()=>[CHIMES.heard()?'Something very big is listening':'Play the ring its own tune',CHIMES.heard()?100:CHIMES.right*20,
  CHIMES.heard()?'Wait and see what it does':'Ring the five stones in the right order. Touch the light to hear the tune'];
// the secret of the ring, and then Atlantis itself, until you have its first artifact. Before the ring only once the steps at home are done
const fable=l=>{
  if(l!='atlantis'||count(l))return null;
  if(hid(l)&&VEIL.near()&&D.on&&!D.in)return TUNE();
  if(GUIDE.at||GUIDE.home(140)||!hid(l)&&G.veil!==0)return null; // at home, what the base needs goes first
  const s=suit();
  if(s)return[s[0],s[1],hid(l)?'Then find out what hums the same five notes':'Then swim to Atlantis'];
  const q=D.on&&!D.in&&signal();
  return[(hid(l)?'Find what hums the same five notes':'Swim to Atlantis')+(q?LEAKS.way(q.x,q.z):''),0,hid(l)?'It comes from the east':'It is really there. Look for its artifacts']
};
const next=()=>{
  if(suit())return suit();
  if(VEIL.goal())return VEIL.goal();
  // everything there is in your bag: bringing it to the Society is the goal (MAGPIE.goal)
  if(!target())return null;
  const q=signal();
  if(!q&&hid(target())&&D.on&&!D.in)return TUNE();
  // been there already: say what is left, not that the place exists
  const l=target(),n=count(l);
  if(q&&(n||at(l).seen))return[`Collect ${PARTS[l].more} from ${PACKS[l].on||PACKS[l].l}: ${n} of ${finds(l).length}${D.on&&!D.in?LEAKS.way(q.x,q.z):''}`,n/finds(l).length*100];
  return q?[`${wayTo(target())}${D.on&&!D.in?LEAKS.way(q.x,q.z):''}`,0]:null
};
/* A landmark you have started on is the main objective, at home as well, until Ada has its finds (Tyler, Jan 2 2027). The tutorial leads the way
   through the Magpie by itself. Gives [the goal, for the bar, the smaller line under it] and GUIDE.paint draws it like the tutorial */
const hunt=()=>{
  if(!tree()||G.dev)return null;
  if(ready()){
    const s=!GUIDE.at&&MAGPIE.goal();
    return s?[s[0],s[1],'She trades them for new technology']:null
  }
  const here=goal(),l=here?near():target();
  if(fable(l))return fable(l);
  if(!l||l=='galleon'||hid(l)||!count(l))return null;
  const s=seek(l),[,line,clue]=s[0].match(/^(.*: \d+ of \d+)(?:\. )?(.*)$/),q=!here&&D.on&&!D.in&&signal(),way=q?LEAKS.way(q.x,q.z):'';
  return[line+way,s[1]*100,clue||' ']
};
// true while you collect for the Society or stand at the ring. On the long way to Atlantis there is room for a second goal (secrets.js)
const busy=()=>!!hunt()&&(ready()||VEIL.near()||!fable(goal()?near():target()));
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
  if(n==N)end=G.story&&!G.dev&&tree()?`That is all of them. Take them to ${HANDIN}. It is a long trip, so get ready at home first.`:'That is all of them. This game already has everything they open.';
  LOOT.toast(`${name}, ${n} of ${N}`,(q.d.note?`The note tied to it says: "${q.d.note}" `:'')+end);
  const s=first?'first':n==N/2?'half':n==fewOf(l)?'few':n==N-1?'last':n==N?'all':'';
  if(s&&(n==N||q.d.t!='relic'))VOICE.say(PACKS[l].say+s)
}
// for the journal
const list=()=>Object.keys(PACKS).filter(count).map(l=>`${PARTS[l].n}: ${count(l)} of ${finds(l).length} ${PARTS[l].more}. `+
  finds(l).filter(q=>q.got).map(q=>(q.d.name||'The humming relic')+(q.d.note?` ("${q.d.note}")`:'')).join(', ')+'.').join(' ');
// Ada takes them: every pack that is complete opens. Gives the landmarks they came from
function give(){
  const L=tree()?Object.keys(PACKS).filter(l=>all(l)&&!opened(l)):[];
  for(const l of L)LOOT.made.add('pack-'+l);
  if(!L.length)return L;
  SOUND.play('place');
  drawTray();
  save();
  return L
}
const done=()=>tree()&&MAIN.every(opened);
// every piece and sub a pack opens, each once: the same room as a dome or a square is one thing
const brings=l=>{
  const L=G.tree>3?given(l):[...Object.keys(CRAFTED).filter(id=>packOf(id)==l),...PACKS[l].opens];
  return[...new Set(L.filter(id=>!(/[RC]$/.test(id)&&L.includes(id.slice(0,-1)))))]
};
return{HUSH,tick,load,dump,settle,given,MORE,CRAFTED,PACKS,HANDIN,LATER,no,packOf,low,floors,tree,give,done,brings,count,all,finds,many,sign:()=>ready()?'Lost Cities Society':target()?signOf(target()):'',ready,dress,
  target,signal,next,hunt,busy,seek,goal,marks,taken,list,opened}
})();
