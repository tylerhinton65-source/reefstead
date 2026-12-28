/* ---------- The tutorial: one goal at a time, from the first dive to the first people and the first mine ----------
   Only for games started since this was added (`gd` in START_STORY): older saves have no `gd` and are never pushed through it.
   It fills the goal line that was always there. A leak, trouble, hunger and thirst still go first (storyGoal in survival.js),
   and when the last step is done the usual goals take over.
   A step is done when `done` says so, however the player got there, so doing things in another order skips steps and nothing is
   ever locked. `wait` is for a step that is only good to know: it passes by itself after that many seconds on show.
   say: what to do. tip: a smaller line below it. want: the piece in the build list that glows. k: how far along, 0 to 1. */
const GUIDE=(()=>{
const CHAPTERS=['Into the water','Your own gear','Your first room','Power, air and water','Food of your own','Ready to explore','The ruins next door','A strange signal','Some help at last','Room to grow','A base that runs itself'];
const CUT=10;     // pieces to cut loose by hand before the first room
const AIRTIP=14;  // seconds between the word about power for the night and the one about oxygen
const LOOK=90;    // seconds on the boat before it mentions the sea
const SIX=6;       // beds for a small base that runs itself
const CLOSE=75;   // this near the ship you have found it
let id='',cut=0,moved=false,planted=0,picked=false,cooked=false,filled=false,shown=0,wait=0,lost=0,nudge=0,hum=0,ride1=0;

const press=t=>D.menu?`Pick ${t}, the one that glows`:coarse?`Tap Builder and pick ${t}`:`Press ${TOOLBAR.builderKey()} for your builder and pick ${t}`;
const ship=()=>PLACES.sites.find(b=>b.t=='galleon');
const ruins=()=>PLACES.sites.find(b=>b.t=='outpost');
// the piece of the scooter's plans you have not found yet
const plan=()=>LOOT.items.find(q=>q.d.t=='print'&&q.d.id=='scooter'&&!q.got)||ruins();
const found=()=>TECH.count?TECH.count('galleon'):0;
const relic=()=>LOOT.items.find(q=>q.d.t=='relic');
const far=q=>Math.hypot(q.x-D.p.x,q.z-D.p.z);
// what to do about a piece you may not have the materials for yet
const make=(t,words)=>{
  if(!short(t))return words;
  const n=TYPES[t]?TYPES[t].name:PN(t);
  return`For the ${n.toLowerCase()}, cut `+RK.map((k,i)=>[COST[t][i]-G.res[k],k]).filter(a=>a[0]>0).map(([v,k])=>`${v} more ${k}`).join(', ').replace(/, (?=[^,]*$)/,' and ')
};
const rocks=()=>coarse?'Hold Grab close to a glowing rock':'Hold the mouse button close to a glowing rock';
const lit=()=>POWER.grids.some(g=>g.rooms&&g.on);
const has=t=>base.it.some(q=>q.t==t);
const gens=()=>city.b.filter(b=>POWER.isGen(b.t));
const onlySun=()=>gens().length>0&&gens().every(b=>POWER.isSun(b.t));
// a base with more people than air, or without the power to get through a night
const thin=()=>!G.easy&&POWER.bases.some(h=>{const a=h.g.on&&SUPPORT.air(h);return a&&a.make&&a.use>a.make});
const dim=()=>POWER.grids.some(g=>g.rooms&&POWER.nightLack(g)>0);
const mines=()=>city.b.filter(b=>b.t=='mine');
const SANDS=DEPOSITS.L.find(d=>d.k=='sand');
// air and water: colony.js knows what is missing, also when a machine stands too far from the rooms to share their power
const needs=t=>{
  if(!lit())return'Your base has no power. Add a turbine, solar raft or battery close to it';
  if(has(t))return`Your ${PN(t).toLowerCase()} has no power. Move it closer to your room, or make more power`;
  return make(t,press(t=='oxygen'?'the oxygen generator':'the water filter'))
};

const wayHome=()=>{const b=podB();return b&&!D.boat?LEAKS.way(b.x,b.z):''};
// at home, or this close to it
const home=d=>D.in||D.dry||[...feetL,...(podB()?[podB()]:[])].some(q=>far(q)<d);

// gear from the workshop: what to gather for it, then where to make it
const shop=()=>SHIP.b?'the workshop on your boat':'the workbench in your pod';
const craft=id=>{
  const L=GEAR.lack(id),n=GEAR.LIST.find(q=>q.id==id).n.toLowerCase();
  if(!L.length)return`Make ${/s$/.test(n)?'':'a '}${n} at ${shop()}`;
  const k=L[0][1]=='kelp'&&GEAR.nearKelp();
  return`For the ${n}, ${L.every(l=>l[1]=='kelp')?'pick':'gather'} `+L.map(([v,k])=>`${v} more ${k}`).join(', ').replace(/, (?=[^,]*$)/,' and ')+(k&&far(k)>6?LEAKS.way(k.x,k.z):'')
};
const kelp=id=>GEAR.lack(id).some(l=>l[1]=='kelp');
const KELPTIP=()=>`Kelp is the tall plant that sways. ${coarse?'Swim up to one and tap Pick kelp':'Aim at one and press E'}.`;
const SHOPTIP=()=>D.boat?'It is the workbench on the back deck, next to the cabin door.':'Climb aboard at the back. The workshop is on the deck, next to the cabin door.';
const beds=()=>COLONY.L.length||3;
const ROOMS1=()=>G.domes?['domeM','domeS','domeL']:['roomS','roomM','roomL'];
const growing=()=>base.it.filter(q=>q.crop).length;
const cooker=()=>{const L=base.it.filter(q=>ITEMS[q.t].cook);return L.find(q=>POWER.on(q))||L[0]};
const cookable=()=>FOOD.IDS.some(k=>FOOD.RULES[k].from&&FOOD.raw(FOOD.RULES[k].from));
const old=()=>!G.fh; // a game from before the first hour changed: it knows its people already

/* The order of the first hour: your own gear, a small base, food you grow yourself, the ruins next door, the galleon.
   Then GEAR.open, and only after that people, a warehouse and mines. */
const STEPS=[
  // nothing to do until you first jump in the water (Tyler): the boat is for looking round
  {id:'deck',in:0,done:()=>!D.boat&&!D.in,
    say:()=>shown>LOOK?'Dive in from the back of the boat when you are ready':'',tip:()=>shown>LOOK?'A line of lamps leads down to the reef.':''},
  {id:'cut',in:0,done:()=>cut>=CUT||base.m.length>0,k:()=>cut/CUT,
    say:()=>`Cut iron, sand and copper with your multitool: ${Math.min(cut,CUT)} of ${CUT}`,
    tip:()=>rocks()+'. Keep an eye on your air: the surface always fills it up again.'},

  {id:'crate',in:1,boat:1,done:()=>!!G.kit||base.m.length>0,
    say:()=>D.boat?'Open the supply crate, on the back deck':'Go back to your boat and open the supply crate'+wayHome(),
    tip:()=>D.boat?`Walk up to the crate at the very back and ${coarse?'tap Open':'press E'}.`:'Climb aboard at the back. The crate is right there on the deck, and it holds enough to start a base.'},
  {id:'builder',in:1,boat:1,done:()=>GEAR.has('builder'),say:()=>craft('builder'),tip:()=>GEAR.lack('builder').length?rocks()+'.':SHOPTIP()},
  {id:'fins',in:1,boat:1,want:'fins',done:()=>GEAR.has('fins'),wait:600,
    say:()=>craft('fins'),tip:()=>kelp('fins')?KELPTIP():GEAR.lack('fins').length?rocks()+'.':SHOPTIP()},
  {id:'tank',in:1,boat:1,want:'tank',done:()=>GEAR.has('tank'),wait:600,
    say:()=>craft('tank'),tip:()=>GEAR.lack('tank').length?'A minute and a half more air. '+rocks()+'.':SHOPTIP()},

  {id:'room',in:2,want:ROOMS1,done:()=>base.m.length>0,
    say:()=>ROOMS1().every(t=>short(t))?make(ROUND.first()):D.menu?`Pick a ${G.domes?'dome':'room'}, any size you like`:`${coarse?'Tap Builder':`Press ${TOOLBAR.builderKey()} for your builder`} and pick a ${G.domes?'dome':'room'}`,
    tip:()=>short(ROUND.first())?rocks()+'.':`Small, medium or large, it is up to you. Aim at open sand and ${coarse?'tap Place':'click'}. You can move it later.`},
  {id:'door',in:2,want:'hatch',done:()=>base.m.length>0&&!FIX.sealed().length,
    say:()=>make('hatch','Your room needs a door. '+press('the Hatch')),
    tip:()=>`Then ${coarse?'look at':'click'} the wall where you want it.`},
  {id:'inside',in:2,done:()=>!!D.dry||lit()||COLONY.here,
    say:()=>coarse?'Swim to your new door and tap Go inside':'Go inside: aim at your new door and press E',
    tip:()=>'You can breathe in there.'},

  {id:'power',in:3,want:()=>onlySun()?'battery':['turbine','solar'],done:()=>lit()&&(!onlySun()||has('battery')||has('batbig')),
    say:()=>{
      if(!gens().length)return make('turbine',(D.dry?'Swim outside. ':'')+press('a turbine or a solar raft'));
      if(onlySun()&&!has('battery')&&!has('batbig'))return make('battery',press('a battery'));
      if(onlySun()&&COLONY.night())return'Your solar raft starts again in the morning. A turbine also works at night';
      return'Your power is too far from your room, or too weak. Move it closer'
    },
    tip:()=>onlySun()?'Solar makes nothing at night. A battery close to your room fills up by day and keeps the lights on.':
      'A turbine on the sea floor runs day and night. Solar is strong by day, but wants a battery for the night.'},
  {id:'air',in:3,want:'oxygen',done:()=>COLONY.here||has('oxygen')&&lit()&&!!COLONY.runs('oxygen'),
    say:()=>needs('oxygen'),tip:()=>'With this, your base fills your whole tank. It fits inside the room or beside it.'},
  {id:'water',in:3,want:'filter',done:()=>COLONY.here||has('filter')&&lit()&&!!COLONY.runs('filter'),
    say:()=>needs('filter'),tip:()=>short('filter')?rocks()+'.':'Clean water to drink, and plants grow three times faster with it.'},
  {id:'move',in:3,done:()=>moved,wait:25,
    say:()=>coarse?'Good to know: with the Builder out, tap a piece to move it':`Good to know: with the builder out (${TOOLBAR.builderKey()}), aim at a piece and press R to move it`,
    tip:()=>coarse?'You can also take it apart there, and you get everything back.':'Holding X takes it apart, and you get everything back.'},

  {id:'food',in:4,want:()=>ROUND.farm(),done:()=>base.it.some(q=>ITEMS[q.t].grow),wait:400,
    say:()=>make(ROUND.farm(),press('the Farm dome')),
    tip:()=>short(ROUND.farm())?rocks()+'.':'Four big beds under glass. You decide what grows in them.'},
  {id:'plant',in:4,done:()=>planted>1||COLONY.here||growing()>1,wait:400,k:()=>Math.max(planted,growing())/2,
    say:()=>`Plant two beds in your dome: ${Math.min(2,Math.max(planted,growing()))} of 2. `+FARMING.howTo(),
    tip:()=>'Tomatoes are the quickest. Corn or wheat in the other one gives you something to cook. Look after them now and then, and they are ready sooner.'},

  // the plants need a few minutes: time for the rest of the gear
  {id:'light',in:5,boat:1,want:'light',done:()=>GEAR.has('light'),wait:300,
    say:()=>craft('light'),tip:()=>GEAR.lack('light').length?'It comes on by itself in the dark. '+rocks()+'.':SHOPTIP()},
  {id:'reb',in:5,boat:1,want:'reb',done:()=>GEAR.has('reb')||LOOT.made.has('reb'),wait:400,
    say:()=>craft('reb'),tip:()=>kelp('reb')?KELPTIP():GEAR.lack('reb').length?'It makes your air last longer. '+rocks()+'.':SHOPTIP()},
  {id:'pick',in:5,done:()=>picked||COLONY.here,wait:480,
    say:()=>base.it.some(q=>q.crop&&q.st>2)?`Something is ripe in your dome. ${coarse?'Go up to it and tap Harvest':'Aim at it and press E to pick it'}`:'Look after your plants until something is ripe',
    tip:()=>`It goes in your backpack. ${coarse?'Tap Eat and drink':'Press Q'} when you are hungry.`},
  {id:'cook',in:5,want:()=>cooker()?'cook':'kitchen',done:()=>cooked||COLONY.here,wait:420,
    say:()=>!cooker()?make('kitchen',press('the kitchen, for inside your room')):!POWER.on(cooker())?'Your kitchen has no power. Move it closer, or make more':
      cookable()?`Cook something: ${coarse?'tap Cook at':'aim at'} your kitchen${coarse?'':' and press E'}`:'Pick corn or wheat when it is ripe, and take it to your kitchen',
    tip:()=>'Wheat becomes bread, corn goes on the grill. A cooked meal fills you twice as much.'},
  {id:'pack',in:5,done:()=>(filled||FOOD.count('bottle')>0)&&FOOD.IDS.some(k=>FOOD.count(k)&&!FOOD.RULES[k].raw),wait:300,
    say:()=>!filled&&!FOOD.count('bottle')?`Fill your water bottles${has('filter')?`: ${coarse?'tap Get water at':'aim at'} the water filter${coarse?'':' and press E'}`:' at a water filter'}`:'Take something to eat with you',
    tip:()=>'They go in your quick slots. What you don\'t need, you can leave for the base: at the kitchen, a warehouse, or the food crate in your dome.'},

  // out of the front door (Tyler): the ruins next door, then a scooter for the long swim to the galleon
  {id:'ruins',in:6,done:()=>LOOT.made.has('scooter')||LOOT.pieces('scooter')>1,wait:480,
    say:()=>far(ruins())>25?'Explore the ruins next door'+LEAKS.way(ruins().x,ruins().z):
      `Find the plans for ${RIDE}: ${LOOT.pieces('scooter')} of 2`+(shown>90?LEAKS.way(plan().x,plan().z):''),
    tip:()=>far(ruins())>25?'They are the purple mark on your heading strip and your maps. People lived there long before you.':
      'Two rolled up blueprints, one inside and one outside. The crates are yours too.'},
  {id:'scooter',in:6,done:()=>LOOT.made.has('scooter'),wait:300,
    say:()=>{
      const c=LOOT.cost('scooter'),L=RK.map((k,i)=>[c[i]-G.res[k],k]).filter(a=>a[0]>0).map(([v,k])=>`${v} more ${k}`);
      return L.length?`For ${RIDE}, cut `+L.join(', ').replace(/, (?=[^,]*$)/,' and '):`Make ${RIDE}: ${coarse?'open your journal':'press J'}, then Blueprints`
    },
    tip:()=>'It pulls you along, quicker than swimming. The next trip is a long one.'},

  {id:'signal',in:7,done:()=>MAGPIE.got()||found()>0||far(ship())<CLOSE,k:()=>1-far(ship())/600,
    say:()=>'Follow the strange signal'+LEAKS.way(ship().x,ship().z),
    tip:()=>'It is the purple mark on your heading strip and your maps. Come up to the surface for air whenever you like.'},
  // with several things to find in the ship, js/game/tech.js says how many and where to look
  {id:'relic',in:7,done:()=>MAGPIE.got()||!old()&&GEAR.open&&!G.dev,k:()=>TECH.seek?TECH.seek()[1]:0,
    say:()=>TECH.seek?TECH.seek()[0]:'Something in this ship is humming. Find it'+(shown>100?LEAKS.way(relic().x,relic().z):''),
    tip:()=>TECH.seek&&found()?'The crew collected anything that glowed. There is one in almost every room. Take home what you have whenever you like.':shown>45?'A captain keeps the best things close. Try the cabin at the back, behind the big windows.':'Swim in through the hole in her side. The hum gets louder when you are close.'},
  {id:'home',in:7,done:()=>GEAR.open&&!MAGPIE.carrying(),
    say:()=>MAGPIE.goal()&&MAGPIE.carrying()?MAGPIE.goal()[0]+(D.boat?'':wayHome()):'Take what you found home'+wayHome(),
    tip:()=>'Whatever it is, it is not pirate work.'},

  // from here on you get help
  {id:'join',in:8,want:ROOMS1,done:()=>base.m.length>1||COLONY.here,wait:240,
    say:()=>ROOMS1().every(t=>short(t))?make(ROUND.first()):'You could use some help down here. Make space: join another room to your base',
    tip:()=>short(ROUND.first())?rocks()+'.':'With a room picked, look at a side of the one you have. The new one snaps onto it.'},
  {id:'beds',in:8,want:'bunk',done:()=>TOWN.beds()>=beds(),wait:600,
    say:()=>make('bunk',D.menu?press('the '+PN('bunk').toLowerCase()):`Nobody moves in without a bed. Put some in a room: ${TOWN.beds()} of ${beds()}`),
    tip:()=>short('bunk')?rocks()+'.':'They go in any room. A dorm is four beds in one go, when you can afford it.'},
  {id:'dock',in:8,want:'pad',done:()=>BELL.pads().length>0||COLONY.here,
    say:()=>make('pad',(D.dry?'Swim outside. ':'')+press('the '+PN('pad').toLowerCase())),
    tip:()=>'This is how people get here: a boat stops overhead and a diving bell comes down to it. Put it on the sea floor near your base, with open water above.'},
  {id:'people',in:8,want:'pad',done:()=>COLONY.here,
    say:()=>{const g=COLONY.soon(null,true);return g?g[0]:lit()?'Get your base ready for people: power, air, water, food and beds':'Your base has no power. Add a turbine, solar raft or battery close to it'},
    tip:()=>COLONY.ready()?COLONY.night()?'You can sleep until then, or keep building.':BELL.trip?'Look up: the bell is coming down on its cable.':'You decide who moves in.':'They need what you need: power, air, water, food and a bed.'},
  {id:'jobs',in:8,done:()=>CREW.open||old(),wait:90,
    say:()=>`${coarse?'Tap the people button':'Press T'} to see your people and choose their jobs`,
    tip:()=>'Plus and minus set how many do each job. Anyone left over helps where it is needed.'},

  {id:'store',in:9,want:()=>PIECES.depotS?['depotS','depot']:'depot',done:()=>DEPOT.all().length>0,wait:480,
    say:()=>make(PIECES.depotS?'depotS':'depot',press(PIECES.depotS?'a warehouse':'the '+PN('depot').toLowerCase())),
    tip:()=>'Next comes a mine, and its drones need a warehouse to bring the ore to. So the warehouse goes first.'},
  {id:'mine',in:9,want:'mine',done:()=>mines().length>0,wait:480,
    say:()=>make('mine',press('the mine')+(D.menu?'':', then put it on the big sand deposit'+LEAKS.way(SANDS.x,SANDS.z))),
    tip:()=>'It digs all day, and drones fly the ore to your warehouse. With power it digs three times faster: a turbine right beside it will do.'},
  // enough for the night and for everyone. It passes by itself once there is, but stays long enough to read
  {id:'spare',in:9,want:()=>thin()?'oxygen':dim()?['battery','turbine']:'',done:()=>shown>AIRTIP+12&&!thin()&&!dim(),wait:300,
    say:()=>thin()?make('oxygen','More people than air. '+press('another oxygen generator')):
      dim()?make('battery','Not enough power for the night. '+press('a battery or a turbine')):
      'Good to know: keep enough power for the night, and enough oxygen for everyone',
    tip:()=>`Solar stops at night, so batteries or turbines take over. One oxygen generator is enough for ${SUPPORT.OXYGEN} people, and you count too.`},

  // hour two: comfort for the people you have, a second mine so you stop cutting ore, and back to the ship for the rest
  {id:'bath',in:10,want:()=>ROUND.now('bath'),done:()=>TOWN.has('clean')||!COLONY.here,wait:600,
    say:()=>make(ROUND.now('bath'),D.menu?press('the '+PN(ROUND.now('bath')).toLowerCase()):'Your people would love a shower. Build them a bathroom'),
    tip:()=>'Happy people bring new ones: at 50 happiness a boat can come every day. The people panel says what they miss.'},
  {id:'eat',in:10,want:()=>ROUND.now('canteen'),done:()=>base.it.some(q=>ITEMS[q.t].eat)||!COLONY.here,wait:600,
    say:()=>make(ROUND.now('canteen'),D.menu?press('the '+PN(ROUND.now('canteen')).toLowerCase()):'Give them a place to eat together: build a canteen, or put a table and chairs in a room'),
    tip:()=>'A meal at a table counts for more than a snack standing up.'},
  // a dorm, not loose beds: by now the first dome is full, and players spent minutes looking for a free spot in it
  {id:'more',in:10,want:()=>ROUND.now('dorm'),done:()=>TOWN.beds()>=SIX||!COLONY.here,wait:600,
    say:()=>make(ROUND.now('dorm'),D.menu?press('the '+PN(ROUND.now('dorm')).toLowerCase()):`More people would come if they had somewhere to sleep. Build a dorm: ${TOWN.beds()} of ${SIX} beds`),
    tip:()=>'It is a room of its own with four beds in it. Single beds count too, if you have the space. Whoever wants to come asks first, and you say yes or no.'},
  {id:'mine2',in:10,want:'mine',done:()=>mines().length>1||!ore(),wait:480,
    say:()=>{const o=ore();return make('mine',press('the mine')+(D.menu?'':`, and put this one on the ${o.k} deposit`+LEAKS.way(o.x,o.z)))},
    tip:()=>'One more mine, and your people and drones do the gathering. You only cut ore yourself when you want to.'},
  {id:'back',in:10,done:()=>old()||TECH.all('galleon'),k:()=>TECH.seek('galleon')[1],wait:1200,
    say:()=>far(ship())<CLOSE*1.6?TECH.seek('galleon')[0]:`Your base can look after itself. Go back to the ship for the rest: ${found()} of ${TECH.finds('galleon').length} found`+LEAKS.way(ship().x,ship().z),
    tip:()=>'All of them together, taken to your workshop, open elevators, bigger power, a bar, a pool and your first small sub.'}
];
// where the next mine goes: the nearest deposit of something you don't mine yet
const ore=()=>{
  const had=mines().map(MINES.kind),b=podB()||{x:0,z:0},d=q=>Math.hypot(q.x-b.x,q.z-b.z);
  // iron first: most things need it
  const k=['iron','copper','sand'].find(k=>!had.includes(k));
  return DEPOSITS.L.filter(q=>q.k==k).sort((a,c)=>d(a)-d(c))[0]
};
const AWAY=['ruins','scooter','signal','relic','home','back']; // steps that also show far from home
const WAS={cable:'spare',hello:'jobs',knife:'fins'}; // steps that are gone, for older saves
const now=()=>STEPS.find(s=>s.id==id);
const on=()=>G.story&&!!id;

function enter(s){
  shown=0;
  flash();
  if(s.id=='signal')hum=0;
  // a step can have a line of its own in js/lines.js: goalcut, goalpower, goalmine and so on
  const other={
    move:'moveit',
    air:'goaloxygen', // goalair is the second half of the word about spare power
    signal:LOOT.made.has('scooter')&&LINES.signalride?'signalride':'signal',
    jobs:coarse&&LINES.goaljobstouch?'goaljobstouch':'goaljobs'
  };
  VOICE.say(other[s.id]||'goal'+s.id);
  if(!s.want||!D.menu)return;
  drawTray()
}
function next(){
  const i=STEPS.findIndex(s=>s.id==id),s=STEPS[i+1];
  if(!s){
    id='';
    setTimeout(()=>on()||!G.story||LOOT.toast('That is all you need to know','You have a home, good company and a first strange find. There are more places out there. Go and look, or stay in and build.'),13000);
    return
  }
  id=s.id;
  enter(s)
}
function step(dt){
  // how to ride is worth saying once, not for the rest of the game
  if(!MONO.hinted&&!menuUp&&D.on&&!box.hidden&&/to ride$/.test($('goalT').textContent)&&(ride1+=dt)>40)MONO.hinted=1;
  if(!on()||menuUp||!D.on||G.out)return;
  // the steps about home wait while you are away, so none of them gives up during a trip
  if(AWAY.includes(id)||home(140))shown+=dt;
  // the shape won't fit anywhere they try: say what to look for
  if(bp&&ROOMS1().includes(bp.t)&&bp.bad&&bp.bad!='.'&&base.m.length<2){
    if((lost+=dt)>6&&nudge<3){
      lost=-14;
      nudge++;
      say(base.m.length?'Look straight at a wall of your first room, from a little way off':'Red means it doesn\'t fit there. Try flat, open sand, and swim back a little')
    }
  }else lost=0;
  // the signal itself: three low notes, now and then
  if(id=='signal'&&!D.in&&!D.dry&&(hum-=dt)<0){
    hum=22;
    [196,233,294].forEach((f,i)=>SOUND.tone(f,.035,.3+i*.55,2.6))
  }
  if(id=='spare'&&shown>=AIRTIP&&shown-dt<AIRTIP)VOICE.say('goalair');
  if((wait-=dt)>0)return;
  wait=.25;
  const was=id;
  for(let s=now();s&&(s.done()||s.wait&&shown>s.wait);s=now())next();
  if(id!=was){
    SOUND.play('note');
    save()
  }
  hud()
}

/* ---- the goal line: a small title above it and a tip below ---- */
const box=$('goal'),head=document.createElement('b'),tip=document.createElement('em');
head.id='goalH';
tip.id='goalS';
$('goalT').before(head);
$('goalT').after(tip);
const css=document.createElement('style');
css.textContent=`#goal.guide{width:min(500px,100%);padding:11px 18px 14px}#goal.guide #goalT{display:block;font-size:20px;line-height:1.25;font-weight:600}
#goalH{display:block;font-size:14px;line-height:1.3;font-weight:600;color:var(--gold)}#goalS{display:block;margin-top:3px;font-style:normal;font-size:16px;line-height:1.35;color:var(--soft)}
/* a new step steps forward for a moment, so nobody misses it */
#goal.guide.fresh{animation:goalnew 1.1s ease-in-out 5;transform-origin:100% 0}@keyframes goalnew{50%{transform:scale(1.07);box-shadow:0 0 0 3px #ffb14d,0 0 34px #ffb14daa}}
@media(prefers-reduced-motion:reduce){#goal.guide.fresh{animation:none;box-shadow:0 0 0 3px #ffb14d}}
/* at the top right, below the heading strip and beside the round buttons (Tyler, Dec 27 2026: not on the toolbar).
   Wide windows have room for it next to the strip. z-index: the open build list goes over it */
.story.diving #goal{position:fixed;z-index:-1;right:86px;top:calc(var(--bar) + 82px);width:min(380px,40vw);box-sizing:border-box;pointer-events:none}
@media(min-width:1400px){.story.diving #goal{top:calc(var(--bar) + 12px);width:min(420px,calc(50vw - 366px))}}
@media(max-width:760px){.story.diving #goal{left:10px;right:74px;width:auto;top:calc(var(--bar) + 132px)}}
@media(max-height:480px){.story.diving #goal{left:auto;right:100px;width:250px;top:calc(var(--bar) + 64px)}}
#goal.idle.idle.idle.idle{display:none!important}
/* a find is shown in the same place, so the goal waits behind it */
body:has(#ltoast.on) #goal.guide{visibility:hidden}
#goal:not(.guide) :is(#goalH,#goalS),#goalS:empty{display:none}
#tray .want{animation:toolnew 1.4s ease-in-out infinite}@media(prefers-reduced-motion:reduce){#tray .want{background:#a8691c}}
@media(max-height:480px){.story.diving:not(.insub) #goal.guide:not([hidden]){display:block!important;padding:5px 12px 7px}#goal.guide :is(#goalH,#goalS){display:none}#goal.guide #goalT{font-size:14px}}`;
document.head.append(css);
let glow=0;
function flash(){
  if(id=='deck')return;
  clearTimeout(glow);
  box.classList.remove('fresh');
  void box.offsetWidth; // so it starts over
  box.classList.add('fresh');
  glow=setTimeout(()=>box.classList.remove('fresh'),6000)
}
let line=null; // what goal() last gave, so that hud() can tell whether the line on show is ours
// near: at home or not far from it. The steps before the signal are all about home, so they only show there
function goal(near=true){
  const s=on()&&now();
  // no hurry: a while after the signal came, the usual goals show while you are at home. It stays on the strip and the maps
  if(!s||!near&&!AWAY.includes(id)||id=='signal'&&shown>150&&home(60))return line=null;
  const t=s.say();
  if(!t)return line=['',0];
  const L=STEPS.filter(q=>q.in==s.in),n=L.indexOf(s),k=s.k?clamp(s.k(),0,1):0;
  return line=[t,(n+k)/L.length*100]
}
function paint(q){
  const s=q&&q==line&&q[0]&&now();
  box.classList.toggle('guide',!!s);
  if(!s)return;
  head.textContent=`${CHAPTERS[s.in]}, ${s.in+1} of ${CHAPTERS.length}`;
  const t=s.tip?s.tip():'';
  if(tip.textContent!=t)tip.textContent=t
}

/* ---- things other files tell it, and ask it ---- */
function note(what,n=1){
  if(what=='cut')cut+=n;
  if(what=='moved')moved=true;
  if(what=='planted')planted+=n;
  if(what=='cooked')cooked=true;
  if(what=='water')filled=true;
  if(what=='picked')picked=true
}
// the piece that glows in the build list, and the short list it is in
const want=()=>{const w=on()&&now().want;return[].concat(typeof w=='function'?w():w||[])};
const wants=k=>want().includes(k);
const shelf=()=>{const w=want()[0];return w?Object.keys(TABS).find(k=>TABS[k].indexOf(w)>0):''};
// where to go, for the heading strip and the maps
const signal=()=>!on()?null:id=='signal'||id=='relic'||id=='back'?ship():id=='ruins'?ruins():now().boat&&!D.boat&&podB()?podB():null;
const sign=()=>id=='ruins'?'Ruins':id=='back'?'Galleon':now()&&now().boat?'Workshop':'Strange signal';

/* ---- saves: `gd` is only there while there are steps left ---- */
const dumpG=()=>on()?{gd:{s:id,c:cut}}:{};
function loadG(s){
  const g=G.story&&s.gd;
  id=g?(STEPS.find(q=>q.id==(WAS[g.s]||g.s))||STEPS[0]).id:'';
  cut=g&&g.c||0;
  moved=picked=cooked=filled=false;
  planted=0;
  ride1=0;
  shown=wait=lost=nudge=hum=0;
  line=null
}
return{step,home,goal,paint,note,wants,shelf,signal,sign,dump:dumpG,load:loadG,STEPS,get at(){return id}}
})();
