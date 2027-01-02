/* ---------- The tutorial: one goal at a time, from the first dive to the first people and the first mine ----------
   Only for games started since this was added (`gd` in START_STORY): older saves have no `gd` and are never pushed through it.
   It fills the goal line that was always there. A leak, trouble, hunger and thirst still go first (storyGoal in survival.js),
   and when the last step is done the usual goals take over.
   A step is done when `done` says so, however the player got there, so doing things in another order skips steps and nothing is
   ever locked. `wait` is for a step that is only good to know: it passes by itself after that many seconds on show.
   cr: 1 is only for games with the survival rules (G.craft), 0 only for the others. piece: skipped while there is no such piece.
   say: what to do. tip: a smaller line below it. want: the piece in the build list that glows. k: how far along, 0 to 1. */
const GUIDE=(()=>{
const CUT=10;     // pieces of each kind to cut loose by hand before the builder (Tyler, Dec 30 2026: "at least 10 of each resource")
const HOLD=.6;    // the first afternoon waits here until there is a bed: the time of day, 0 to 1
const AIRTIP=14;  // seconds between the word about power for the night and the one about oxygen
const HELLO=9;    // seconds on the boat before PAM mentions the crate, for somebody who stays in the cabin and has her switched off
const LATEST=16;  // the hour after which the first trip to the ruins waits for the morning
const HUSH=30;    // seconds without small news after you planted something (Tyler, Dec 31 2026)
const TALK=25;    // the longest anybody waits on the boat for PAM to finish, in seconds
const WON=1.3;    // seconds a finished goal stays on show, ticked off
const SIX=6;       // beds for a small base that runs itself
const CLOSE=75;   // this near the ship you have found it
let id='',cut={},moved=false,picked=false,cooked=false,filled=false,baited=false,caught=false,slept=false,up=false,shown=0,wait=0,lost=0,nudge=0,hum=0,ride1=0,asked='',won=0,wonT='',lastT='',goodT='',heldT=0;

const carrier=()=>PLACES.sites.find(b=>b.t=='wreck');
const ship=()=>PLACES.sites.find(b=>b.t=='galleon');
const ruins=()=>PLACES.sites.find(b=>b.t=='outpost');
// the piece of the scooter's plans you have not found yet
const plan=()=>LOOT.items.find(q=>q.d.t=='print'&&q.d.id=='scooter'&&!q.got)||ruins();
const found=()=>TECH.count?TECH.count('galleon'):0;
const relic=()=>LOOT.items.find(q=>q.d.t=='relic');
const far=q=>Math.hypot(q.x-D.p.x,q.z-D.p.z);
// what is missing, as words: '3 more iron and 2 more sand'
const words=L=>L.map(([v,k])=>`${v} more ${k}`).join(', ').replace(/, (?=[^,]*$)/,' and ');
const nameOf=t=>(TYPES[t]?TYPES[t].name:PN(t)).toLowerCase();
// a piece you may not have the materials for yet: the objective, and the small line below it
/* The objective stays the thing to build, also while you are short of something: what is missing goes below it. It used to say "Gather 3 more iron"
   instead (Tyler, Dec 30 2026: "Dont have it give you a task to gather more resources, by then people know to do that") */
const make=(t,say)=>say;
const needsMore=L=>'Needs '+words(L);
const missing=t=>RK.map((k,i)=>[COST[t][i]-G.res[k],k]).filter(a=>a[0]>0);
const hint=(t,more='')=>short(t)&&missing(t).length?needsMore(missing(t)):D.menu?'Pick the one that glows':(coarse?'Tap Builder':`Press ${TOOLBAR.builderKey()} for your builder`)+(more?'. '+more:'');
const rocks=()=>coarse?'Hold Grab near a glowing rock':'Hold the mouse button near a glowing rock';
const lit=()=>POWER.grids.some(g=>g.rooms&&g.on);
const has=t=>base.it.some(q=>q.t==t);
const gens=()=>city.b.filter(b=>POWER.isGen(b.t));
const onlySun=()=>gens().length>0&&gens().every(b=>POWER.isSun(b.t));
// a base with more people than air, or without the power to get through a night
const thin=()=>!G.easy&&POWER.bases.some(h=>{const a=h.g.on&&SUPPORT.air(h);return a&&a.make&&a.use>a.make});
const dim=()=>POWER.grids.some(g=>g.rooms&&POWER.nightLack(g)>0);
// a piece you built, inside or out on the sand
const placed=t=>has(t)||city.b.some(b=>b.t==t);
// the outdoor filter and the taps inside (js/game/water.js)
const tide=()=>lit()&&placed('tidefilter')&&(WATER.runs?WATER.runs():true);
const tap=()=>base.it.find(q=>ITEMS[q.t].tap||ITEMS[q.t].drink);
const pours=q=>(ITEMS[q.t].tap||ITEMS[q.t].drink)&&WATER.ready(q)>0;
// not enough made in a whole day for what the base uses in one. A raft gives about half of its best over a day and a night
// how much of each kind you cut loose so far, up to CUT
const dug=k=>Math.min(CUT,cut[k]||0);
const left=()=>base.m.length?[]:RK.filter(k=>dug(k)<CUT);
const weak=()=>POWER.grids.some(g=>g.rooms&&POWER.mean(g)<g.use);
const mines=()=>city.b.filter(b=>b.t=='mine');
/* A base that went dark comes before the next thing to build: rooms, mines and drones all want power, and without it there is no air or
   water at home either. Only once you have been shown power, air and water (the steps with in:3) */
const dark=()=>now().in>3&&!POWER.yours()&&gens().length>0&&POWER.bases.find(h=>h.rooms&&!h.g.on);
const kw=POWER.kw;
// only the sun makes power in a new game, until the aircraft carrier's pack brings the turbine
const GEN=()=>POWER.first();
const aGen=()=>POWER.word();
const dusky=()=>G.craft&&onlySun()&&COLONY.night(); // no sun, no power: the morning helps, building doesn't
const darkSay=()=>dusky()?'Sleep until the sun is back':make(GEN(),'Bring your power back');
// everything from the Magpie is found, but not handed in: that opens the most, so it goes before whatever step you are at.
// It happens when you go home early and fetch the rest later
const bring=()=>now().in>7&&MAGPIE.carrying()&&MAGPIE.goal();
const bringSay=q=>q[0]+wayHand();
// where that is: the boat of the Lost Cities Society (js/game/society.js). In a game where everything is open it is still home
const handAt=()=>TECH.ready()&&VISIT.b?VISIT.b:podB();
const wayHand=()=>VISIT.on?'':handAt()==podB()?wayHome():LEAKS.way(VISIT.b.x,VISIT.b.z);
// their boat is a trip of its own (Tyler, Jan 1 2027)
const farTip=()=>VISIT.on?'Talk to Ada':far(VISIT.b)<170?'Climb aboard at the back and talk to Ada':
  G.craft&&dimming()?'It is far, and the nights are cold. Better go in the morning':'It is a long trip. Eat, drink and fill your air before you go';
const darkTip=h=>`Your base needs ${kw(h.g.use)} kW and makes ${kw(h.g.make)}. `+
  (dusky()?'A battery keeps power for the night':short(GEN())?needsMore(missing(GEN())):`Add ${aGen()} close by`);
const FIRSTMINE=DEPOSITS.L.find(d=>d.k=='iron'); // iron: most things need it, and it lies close
// air and water: colony.js knows what is missing, also when a machine stands too far from the rooms to share their power
const needs=t=>!lit()?'Bring your power back':has(t)?`Give your ${nameOf(t)} power`:make(t,`Build ${t=='oxygen'?'an':'a'} ${nameOf(t)}`);
const needsTip=(t,more)=>!lit()?`Add ${aGen()} or a battery close by`:has(t)?'Move it closer, or make more power':hint(t,more);

// to the nearest place to make things, when you are not beside it
const wayBench=()=>{
  const b=D.boat?null:base.it.find(q=>q.t=='workbench')||podB();
  return b&&far(b)>20?LEAKS.way(b.x,b.z):''
};
const wayHome=()=>{const b=podB();return b&&!D.boat?LEAKS.way(b.x,b.z):''};
// at home, or this close to it
const home=d=>D.in&&!D.camp||D.dry||[...feetL,...(podB()?[podB()]:[])].some(q=>far(q)<d);

// gear from the workshop: what to gather for it, then where to make it
const craft=id=>{
  const L=GEAR.lack(id),n=GEAR.LIST.find(q=>q.id==id).n.toLowerCase();
  // kelp is new at the fins, so there the line sends you to it. After that you know
  if(!L.length||id!='fins')return`Make ${/s$/.test(n)?'':'a '}${n}`;
  const k=L[0][1]=='kelp'&&GEAR.nearKelp();
  return'Pick '+words(L.filter(l=>l[1]=='kelp').concat(L.filter(l=>l[1]!='kelp')))+(k&&far(k)>6?LEAKS.way(k.x,k.z):'')
};
// the first fins and wetsuit, made and still in the backpack
const undressed=()=>['feet','body'].filter(k=>WEAR.loose().includes(k));
// with the survival rules one trip to the kelp is enough for the fins and the wetsuit
const KELPS=12;
const twoKelp=()=>!!G.craft&&!G.dev&&!GEAR.has('fins')&&!GEAR.has('suit1')&&GEAR.S.kelp<KELPS;
const kelpWay=()=>{const k=GEAR.nearKelp();return k&&far(k)>6?LEAKS.way(k.x,k.z):''};
const craftTip=id=>{
  const L=GEAR.lack(id),n=GEAR.LIST.find(q=>q.id==id).n.toLowerCase();
  if(id=='fins'&&L.some(l=>l[1]=='kelp'))return`For the ${n}. Kelp is the tall plant that sways`;
  return L.length?needsMore(L):benchTip()
};
const benchTip=()=>D.boat?D.deck?'At the workshop, beside the cabin door':'At the workshop, up on deck':
  GEAR.inBase()?'At your workbench':SHIP.b?'At the workshop on your boat':'At the workbench in your pod';
const ROOMS1=()=>G.domes?['domeC','domeL']:['roomS','roomM','roomL'];
const room1=()=>base.it.reduce((n,q)=>n+(ITEMS[q.t].grow&&!ITEMS[q.t].tree?ITEMS[q.t].grow.length:0),0); // places for plants
const lived=()=>base.m.filter(m=>!HALL(m.t)&&!RAMP(m.t)&&m.t!='found'); // domes and rooms, not what joins them
const joined=()=>base.m.some(m=>HALL(m.t));
const PLOTS=2;
const FIRSTTAP=()=>COST.fountain1&&!GEAR.no('fountain1')?'fountain1':'ksink';
const FRIDGES=['ckfrid','kfrid'];
const fridge=()=>base.it.find(q=>FRIDGES.includes(q.t)||ITEMS[q.t].fridge);
const batteries=()=>base.it.reduce((n,q)=>n+(q.t=='batbig'?2:q.t=='battery'?1:0),0);
// too late in the day to go out to the ruins for the first time. Someone who is there already may stay
const dimming=()=>CLOCK.hour(city.time)>=LATEST||CLOCK.hour(city.time)<5.5;
const late=()=>!!G.craft&&!G.dev&&dimming()&&!ruins().seen&&far(ruins())>25;
// busy with seeds: PAM keeps what can wait to herself, until this long after the last of them
let sown=-999,sownN=0,clock=0,storm='',waited=false;
const planting=()=>on()&&(id=='plant'||id=='plots2')&&!!D.dry&&shown<300||clock-sown<HUSH;
const plots=()=>base.it.filter(q=>ITEMS[q.t].grow&&!ITEMS[q.t].tree).length;
const grows=c=>base.it.some(q=>q.s&&q.s.some(s=>s&&s[0]==c));
const seeded=()=>`Put seeds in the soil: ${Math.min(SEED,FARMING.planted())} of ${SEED}`;
const SEED=10; // plants to put in the soil before the next step
const cooker=()=>{const L=base.it.filter(q=>ITEMS[q.t].cook);return L.find(q=>POWER.on(q))||L[0]};
// what the scooter still needs
const parts=()=>{const c=LOOT.cost('scooter');return RK.map((k,i)=>[c[i]-G.res[k],k]).filter(a=>a[0]>0)};
const cookable=()=>FOOD.cookable();
// the finds in the ship: how many you have, and a hint
const seek=()=>TECH.seek('galleon')[0].split('. ').concat('');
// bread needs wheat and the grill wants corn, so one of those comes first (Tyler)
// something to cook grows. With the survival rules that is everything you plant
const grain=()=>base.it.some(q=>q.s&&q.s.some(s=>s&&(s[0]=='corn'||s[0]=='wheat')));
const ripe=()=>base.it.some(q=>q.crop&&q.st>2);
const docked=()=>base.m.some(m=>m.t=='quay')||city.b.some(b=>b.t=='dock');
// the first sub: the Tadpole, or the Minnow once the Tadpole is no longer open first (Tyler, Jan 2 2027)
const sub1=()=>(HAUL.need('minnow','silk')>0||TECH.no('tadpole'))&&!TECH.no('minnow')?'minnow':'tadpole';
const sub1n=()=>sub1()=='minnow'?'Minnow':'Tadpole';
const silkFor=()=>HAUL.need(sub1(),'silk');
// silk no longer moves in by itself, you put it in a warehouse (js/game/carry.js; Tyler, Jan 2 2027)
const byhand=()=>!!CARRY.byhand&&CARRY.byhand();
const putSilk=()=>{
  const w=CARRY.store();
  return w?'Put your kelp silk in a warehouse'+LEAKS.way(w.x,w.z):'Build a warehouse for your kelp silk'+wayHome()
};
const silky=()=>!old()&&!G.dev&&silkFor()>0&&!TECH.no(sub1())&&!fleet.length;
const old=()=>!G.fh; // a game from before the first hour changed: it knows its people already

/* The order of the first hour: the supply crate and the builder, still on the boat, then the sea, fins, a small base, food you grow
   yourself, a bigger tank, the ruins next door, the galleon. Then GEAR.open: a warehouse, a sand and an iron mine, a bigger base, and only after that people, and the carrier.
   Few words (Tyler, Dec 28 2026: "Main objective: Grab the supply crate"): `say` is what to do, about five words, no full stop.
   `tip` is one short line at most. `info` is a step that is only good to know. */
// what is left in the Magpie
const REST={done:()=>old()||TECH.opened('galleon')&&!MAGPIE.carrying()||TECH.all('galleon')&&!MAGPIE.carrying(),k:()=>TECH.seek('galleon')[1],wait:1200,
    say:()=>far(ship())<CLOSE*1.6?seek()[0]:`Collect artifacts from the Magpie: ${found()} of ${TECH.finds('galleon').length}`+LEAKS.way(ship().x,ship().z),
    tip:()=>far(ship())<CLOSE*1.6?seek()[1]:'The Lost Cities Society trades them for new technology'};
const STEPS=[
  // first of all, because Tyler had it before the tutorial asked for it and was sent back up
  {id:'crate',in:0,boat:1,done:()=>!!G.kit||base.m.length>0,
    say:()=>'Grab the supply crate'+wayHome(),
    tip:()=>D.deck?'At the very back of the boat':D.boat?'Up the steps, at the back of the boat':'On the back deck of your boat'},
  {id:'deck',in:0,done:()=>!D.boat&&!D.in,say:()=>'Dive into the sea',tip:()=>'Off the back of the boat'},
  // one rock of each kind is marked while this is on (js/game/firstrocks.js)
  {id:'cut',in:1,done:()=>!left().length,k:()=>RK.reduce((a,k)=>a+dug(k),0)/CUT/3,
    say:()=>`Gather materials: ${CUT} of each`,
    tip:()=>RK.some(dug)?RK.map(k=>`${RN[k]} ${dug(k)}`).join(', '):rocks()},
  // earned: the workshop only makes it after that (GEAR.waits), and it is a reason to come back up (Tyler, Dec 30 2026)
  {id:'builder',in:1,boat:1,done:()=>GEAR.has('builder'),say:()=>craft('builder')+wayHome(),tip:()=>GEAR.lack('builder').length?craftTip('builder'):D.boat?benchTip():'Back up to the boat. You can build with it'},
  // the kelp she asks for is marked too (firstrocks.js). Fins and wetsuit are one trip (Tyler, Dec 31 2026)
  {id:'fins',in:1,boat:1,want:'fins',done:()=>GEAR.has('fins'),wait:600,say:()=>twoKelp()?'Pick kelp'+kelpWay():craft('fins')+wayHome(),
    tip:()=>twoKelp()?`${GEAR.S.kelp} of ${KELPS} for swim fins and a wetsuit. It is the tall plant that sways`:craftTip('fins')},
  // the first word about the cold, early and close to home (Tyler, Dec 30 2026). The kelp for it came along with the kelp for the fins
  {id:'suit1',in:1,cr:1,piece:'suit1',boat:1,want:'suit1',done:()=>GEAR.has('suit1'),wait:600,say:()=>craft('suit1')+wayHome(),
    tip:()=>GEAR.lack('suit1').length?craftTip('suit1'):D.boat?benchTip():'At the workshop. It keeps the cold out'},
  // both start in the backpack (GUIDE.dressing), so that everybody has opened the inventory once (Tyler, Dec 31 2026)
  {id:'wear',in:1,cr:1,done:()=>!undressed().length,say:()=>`Put on your ${undressed().map(k=>k=='feet'?'fins':'wetsuit').join(' and ')}`,
    tip:()=>INV.open?coarse?'Tap them in your backpack, then Put it on':'Click them in your backpack':coarse?'They are in your inventory':'Press I for your inventory'},

  {id:'room',in:2,want:()=>G.craft?ROUND.first():ROOMS1(),done:()=>base.m.length>0,
    say:()=>`Build your first ${G.domes?'dome':'room'}`,
    tip:()=>hint(ROUND.first(),G.craft?'On open, flat sand':'Any size, on open sand')},
  {id:'door',in:2,want:'hatch',done:()=>base.m.length>0&&!FIX.sealed().length,
    say:()=>make('hatch','Add a door'),tip:()=>D.menu?'Pick the hatch, then a wall':hint('hatch','It is called a hatch')},
  {id:'inside',in:2,done:()=>!!D.dry||lit()||COLONY.here,
    say:()=>'Go inside',tip:()=>coarse?'Swim to your new door and tap Go inside':'Aim at your new door and press E'},

  {id:'power',in:3,want:()=>onlySun()?'battery':GEN()=='solar'?'solar':['turbine','solar'],done:()=>lit()&&(!onlySun()||has('battery')||has('batbig')),
    say:()=>{
      if(!gens().length)return make(GEN(),`Build ${aGen()}`);
      if(onlySun()&&!has('battery')&&!has('batbig'))return make('battery','Build a battery');
      if(onlySun()&&COLONY.night())return G.craft?'Sleep until the sun is back':'Build a turbine, or wait for the sun';
      return'Move your power closer to your base'
    },
    tip:()=>!gens().length?hint(GEN(),D.dry?'It goes outside':G.craft?SOLARKIT.floats?'It floats up in the sun':'It turns to the sun':'Solar works too, by day'):
      onlySun()&&!has('battery')&&!has('batbig')?hint('battery','Solar stops at night'):onlySun()&&COLONY.night()?'':'It is too far away, or too weak'},
  {id:'air',in:3,want:'oxygen',done:()=>COLONY.here||has('oxygen')&&lit()&&!!COLONY.runs('oxygen'),
    say:()=>needs('oxygen'),tip:()=>needsTip('oxygen','It fits inside or beside your base')},
  // the evening gets cold, and a cold night is the first real trouble: warmth comes before water
  {id:'heat',in:3,cr:1,piece:'heater',want:'heater',done:()=>has('heater')&&lit()&&!!COLONY.runs('heater'),wait:900,
    say:()=>needs('heater'),tip:()=>needsTip('heater','One keeps five rooms warm')},
  // something to look at (Tyler, Dec 31 2026). Skipped when a room came with windows
  {id:'window',in:3,cr:1,want:['win','pano'],done:()=>lived().some(m=>Object.values(m.w||{}).some(w=>w=='win'||w=='pano')),wait:600,
    say:()=>make('win','Build a window'),tip:()=>D.menu?'Pick the window, then a wall':hint('win','It goes on any wall of your dome')},
  {id:'tide',in:3,cr:1,piece:'tidefilter',want:'tidefilter',done:()=>COLONY.here||tide(),wait:900,
    say:()=>!lit()?'Bring your power back':placed('tidefilter')?'Give your water filter power':make('tidefilter','Build a water filter outside'),
    tip:()=>!lit()?`Add ${aGen()} or a battery close by`:placed('tidefilter')?'Move it closer, or make more power':hint('tidefilter','On the sand, close to your base')},
  // a drinking fountain: the sink is for the kitchen, later (Tyler, Dec 31 2026: two sinks look funny)
  {id:'sink',in:3,cr:1,piece:'tidefilter',want:FIRSTTAP,done:()=>COLONY.here||base.it.some(pours),wait:900,
    say:()=>tap()?`Bring water to your ${nameOf(tap().t)}`:make(FIRSTTAP(),FIRSTTAP()=='ksink'?'Put a sink inside':'Put a water fountain inside'),
    tip:()=>tap()?WATER.why&&WATER.why(tap())||'It needs your water filter outside, with power':hint(FIRSTTAP(),'Your water comes in here')},
  // the first night only comes once this is done (`noon`)
  {id:'sleep',in:3,cr:1,want:['bunk','twin'],done:()=>COLONY.here||base.it.some(q=>ITEMS[q.t].act=='Sleep'),wait:900,
    say:()=>make('bunk','Build a bed'),tip:()=>hint('bunk','Somewhere to sit out the cold nights')},
  {id:'water',in:3,cr:0,want:'filter',done:()=>COLONY.here||has('filter')&&lit()&&!!COLONY.runs('filter'),
    say:()=>needs('filter'),tip:()=>needsTip('filter','Your plants like it too')},
  {id:'move',in:3,info:1,done:()=>moved,wait:25,
    say:()=>'You can move anything you build',
    tip:()=>coarse?'Tap a piece with the Builder out':`Builder out, aim, press R. Hold X to take it apart`},

  {id:'food',cr:0,in:4,want:()=>ROUND.farm(),done:()=>G.craft||base.m.some(m=>DOME(m.t))||base.it.some(q=>ITEMS[q.t].grow),wait:400,
    say:()=>make(ROUND.farm(),'Build a farm dome'),tip:()=>hint(ROUND.farm(),'It snaps onto your base')},
  // a second dome before the garden (Tyler, Dec 30 2026: "so you arent growing tomatoes next to your bed haha"): a corridor, then the dome on its end
  {id:'roomy',in:4,cr:1,want:()=>!joined()?'hall':G.domes?[...new Set([ROUND.first(),'domeL'])]:['roomM','roomL'],done:()=>COLONY.here||room1()>=SEED||lived().length>1,wait:900,k:()=>joined()?.5:0,
    say:()=>joined()?`Build a second ${G.domes?'dome':'room'} on your corridor`:`Add a corridor to your ${G.domes?'dome':'room'}`,
    tip:()=>joined()?hint(G.domes?ROUND.first():'roomM','For your garden, away from your bed'):hint('hall',`A second ${G.domes?'dome':'room'} goes on the other end`)},
  {id:'plots',cr:0,in:4,want:['plotq','plotsq','bedgrow'],done:()=>COLONY.here||room1()>=SEED,wait:400,
    say:()=>make('plotq','Place a plot in your farm dome'),tip:()=>hint('plotq',D.dry?'It clicks into place round the middle':'Go inside first')},
  // both in one go: one for wheat, one for tomatoes (Tyler, Dec 30 2026)
  {id:'plots2',cr:1,in:4,want:['plotq','plotsq','bedgrow'],done:()=>COLONY.here||plots()>=PLOTS,wait:600,k:()=>plots()/PLOTS,
    say:()=>`Place ${PLOTS} plots: ${Math.min(PLOTS,plots())} of ${PLOTS}`,tip:()=>hint('plotq',D.dry?'One for wheat, one for tomatoes':'Go inside first')},
  {id:'plant',in:4,done:()=>COLONY.here||(G.craft?grows('wheat')&&grows('tomato'):grain())&&(FARMING.planted()>=SEED||picked),wait:400,k:()=>FARMING.planted()/SEED,
    say:()=>!G.craft?grain()?seeded():'Plant corn or wheat':grows('wheat')&&grows('tomato')?seeded():grows('wheat')?'Plant tomatoes in the other plot':grows('tomato')?'Plant wheat in the other plot':'Plant wheat and tomatoes',
    tip:()=>FARMING.howTo()},

  // somebody hungry eats first, and then hears about the next thing (Tyler, Dec 31 2026)
  {id:'bite',cr:1,in:4,done:()=>!NEEDS.S.lvl.food&&!planting(),wait:240,say:()=>NEEDS.S.lvl.food?'Eat something':'Let your plants grow',
    tip:()=>!NEEDS.S.lvl.food?'It takes a few minutes':FOOD.count('bread')?'There is bread in your backpack':'Sea grapes grow outside. You can eat them raw'},
  // the same workshop as on the boat, at home (Tyler, Dec 28 2026)
  {id:'bench',in:4,want:'workbench',done:()=>GEAR.inBase()||COLONY.here,wait:600,
    say:()=>make('workbench','Build a workbench'),tip:()=>hint('workbench','No more trips to the boat')},

  // the plants need a few minutes: time for the rest of the gear
  {id:'light',in:5,boat:1,want:'light',done:()=>GEAR.has('light'),wait:300,say:()=>craft('light'),tip:()=>GEAR.lack('light').length||coarse?craftTip('light'):benchTip()+'. L turns it off and on'},
  // more power before the kitchen: a raft, and a battery straight after it (Tyler, Dec 31 2026)
  {id:'raft2',in:5,cr:1,want:'solar',done:()=>!onlySun()||gens().length>1,wait:900,
    say:()=>make('solar','Build a second '+SOLARKIT.word),tip:()=>hint('solar','You use more power now')},
  {id:'store2',in:5,cr:1,want:'battery',done:()=>batteries()>1,wait:900,
    say:()=>make('battery','Build a second battery'),tip:()=>hint('battery','It keeps the extra power for the night')},
  {id:'reb',in:5,cr:0,boat:1,want:'reb',done:()=>GEAR.has('reb')||LOOT.made.has('reb'),wait:400,say:()=>craft('reb'),tip:()=>craftTip('reb')},
  {id:'trap',in:5,cr:1,piece:'trap',want:()=>placed('trap')?'':'trap',done:()=>baited||caught||COLONY.here||base.it.some(q=>q.t=='trap'&&TRAPS.state(q)!='empty'),wait:480,
    say:()=>placed('trap')?'Put bait in your fish trap':make('trap','Build a fish trap'),
    tip:()=>placed('trap')?GEAR.S.kelp?'A length of kelp will do':'Kelp is the bait. Pick some first':hint('trap','On the sand, where the fish are')},
  {id:'pick',in:5,done:()=>picked||COLONY.here,wait:480,
    say:()=>ripe()?'Pick something ripe':'Let your plants grow',
    tip:()=>ripe()?coarse?'Go up to it and tap Harvest':'Aim at it and press E':'It takes a few minutes'},
  {id:'cook',in:5,want:()=>cooker()?'cook':'kitchen',done:()=>cooked||COLONY.here,wait:420,
    say:()=>!cooker()?make('kitchen','Build a kitchen'):!POWER.on(cooker())?'Give your kitchen power':cookable()?'Cook a meal':G.craft?'Pick tomatoes or wheat':'Pick some corn or wheat',
    tip:()=>!cooker()?hint('kitchen','It goes in your room'):!POWER.on(cooker())?'Move it closer, or make more power':
      cookable()?coarse?'Tap Cook at your kitchen':'Aim at your kitchen and press E':'When it is ripe, take it to your kitchen'},
  // a kitchen cooks, a fridge keeps the food, and a canteen lets you fill bottles (Tyler, Dec 31 2026; the rules are in food.js and water.js)
  {id:'fridge',in:5,cr:1,piece:'kfrid',want:FRIDGES,done:()=>!!fridge()&&POWER.on(fridge())||!!GEAR.no('kfrid'),wait:600,
    say:()=>fridge()?'Give your fridge power':make('kfrid','Build a fridge by your kitchen'),
    tip:()=>fridge()?'Move it closer, or make more power':hint('kfrid','Your food goes in there')},
  {id:'canteen',in:5,cr:1,want:()=>ROUND.now('canteen'),done:()=>FOOD.bottles()||!!GEAR.no(ROUND.now('canteen')),wait:900,
    say:()=>make(ROUND.now('canteen'),'Build a canteen'),tip:()=>hint(ROUND.now('canteen'),'Then you can fill bottles at a sink')},
  {id:'aid',in:5,cr:1,piece:'aid',want:'aid',done:()=>has('aid')||COLONY.here,wait:420,
    say:()=>make('aid','Build a first aid station'),tip:()=>hint('aid','It turns kelp into first aid kits')},
  {id:'pack',in:5,done:()=>(filled||FOOD.count('bottle')>0||!FOOD.bottles())&&FOOD.IDS.some(k=>FOOD.count(k)&&(G.craft?FOOD.RULES[k].f>=.3:!FOOD.RULES[k].raw)),wait:300,
    say:()=>!filled&&!FOOD.count('bottle')&&FOOD.bottles()?'Fill your water bottles':G.craft?'Pack a cooked meal':'Pack something to eat',
    tip:()=>!filled&&!FOOD.count('bottle')&&FOOD.bottles()?G.craft?coarse?'Tap Get water at your sink':'Aim at your sink and press E':coarse?'Tap Get water at the water filter':'Aim at the water filter and press E':FOOD.waits()?'What you cooked is in your kitchen, under Completed':'It goes in your quick slots'},
  // locked in the workshop until your base runs (GEAR.waits): the last thing to make before the first trip (Tyler, Dec 28 2026)
  {id:'tank',in:5,cr:0,boat:1,want:'tank',done:()=>GEAR.has('tank'),wait:600,say:()=>craft('tank'),tip:()=>craftTip('tank')},

  // out of the front door (Tyler): the ruins next door, then a scooter for the long swim to the galleon
  {id:'ruins',in:6,done:()=>LOOT.made.has('scooter')||LOOT.pieces('scooter')>1,wait:480,
    say:()=>late()?'Explore the ruins in the morning':far(ruins())>25?'Explore the ruins nearby'+LEAKS.way(ruins().x,ruins().z):
      `Find the scooter plans: ${LOOT.pieces('scooter')} of 2`+(shown>90?LEAKS.way(plan().x,plan().z):''),
    tip:()=>late()?WARM.bedtime()?'Go to bed first. Nights are cold and dark':'It gets dark and cold soon. Go to bed now, and swim there in the morning':far(ruins())>25?'Bring food and water, and follow the purple mark':'Blue rolls, one inside and one outside'},
  {id:'scooter',in:6,boat:1,want:'scooter',done:()=>LOOT.made.has('scooter')||!G.craft&&shown>300, // with the survival rules it stays until it is made (Tyler, Dec 31 2026)
    say:()=>{
      return`Make ${RIDE}`+(parts().length?'':wayBench())
    },
    tip:()=>parts().length?needsMore(parts())+'. It is your scooter':(WEATHER.phase??WEATHER.S.phase)&&!D.dry&&!D.in?'Get home first, out of the storm':benchTip()},

  {id:'signal',in:7,done:()=>MAGPIE.got()||found()>0||far(ship())<CLOSE,k:()=>1-far(ship())/600,
    say:()=>(G.craft?'Follow the strange hum':'Swim to the beacon')+LEAKS.way(ship().x,ship().z),
    tip:()=>!G.craft?'Look for clues about Atlantis':dimming()?'It gets dark and cold soon. Better go in the morning':'It comes from a shipwreck. Bring food and water'},
  // with several things to find in the ship, js/game/tech.js says how many and where to look
  // all of them in one go (Tyler, Dec 28 2026). Going home early is fine too: that opens the colony, and `back` asks for the rest later
  {id:'relic',in:7,done:()=>TECH.all('galleon')||old()&&MAGPIE.got()||!old()&&GEAR.open&&!G.dev,k:()=>TECH.seek()[1],
    say:()=>far(ship())>CLOSE*1.6?'Collect artifacts from the Magpie'+LEAKS.way(ship().x,ship().z):seek()[0],
    tip:()=>MAGPIE.follow()?'Follow the humming':shown>600&&found()&&shown%40>20?'Or go home, and come back for the rest':found()?seek()[1]:shown>TECH.HUSH?'Try the captain\'s cabin, at the back':'Swim in through the hole in her side'},
  {id:'home',in:7,done:()=>GEAR.open&&!MAGPIE.carrying(),
    say:()=>MAGPIE.goal()&&MAGPIE.carrying()?MAGPIE.goal()[0]+wayHand():'Take your artifacts home'+wayHome(),
    tip:()=>TECH.ready()?farTip():''},

  // machines first, people after (Tyler, Dec 28 2026: "lets not do that until the mines are set up"). A mine with power needs nobody
  {id:'store',in:8,want:()=>PIECES.depotS?['depotS','depot']:'depot',done:()=>DEPOT.all().length>0,wait:480,
    // it comes up far out at sea, on the Society's boat
    say:()=>home(140)?make(PIECES.depotS?'depotS':'depot','Build a warehouse'):'Swim home and build a warehouse'+wayHome(),
    tip:()=>hint(PIECES.depotS?'depotS':'depot',`A small one holds ${STORES.EACH.depotS} more of each resource, and stores what your mines dig up`)},
  // whoever came home with only some of the finds gets the rest first: a mine needs power to dig, and pylons come with the Magpie's pack
  {id:'rest',cr:1,in:8,...REST},
  {id:'mine',in:8,want:'mine',done:()=>mines().some(m=>m.pg),wait:480,
    say:()=>make('mine','Place a mine on the iron deposit'+LEAKS.way(FIRSTMINE.x,FIRSTMINE.z)),
    tip:()=>hint('mine',TECH.no('pylon')?`Put ${aGen()} right beside it, it needs power`:'Connect it to power, with power pylons if needed')},
  // passes by itself when the cables reach it. PAM's word about it is in `wires`, for every mine (Tyler, Jan 2 2027)
  {id:'wire',in:8,want:()=>TECH.no('pylon')?'':'pylon',done:()=>!loose().length||!!TECH.no('pylon'),wait:480,
    say:()=>make('pylon','Connect your mine to the grid'),
    tip:()=>hint('pylon','Place power pylons between the mine and your base')},

  // then a bigger base, still on your own (Tyler, Dec 28 2026: "build mines, build base more, get colonists, get onto the carrier").
  // Only things that are open without any pack
  {id:'join',in:9,want:ROOMS1,done:()=>base.m.length>1||COLONY.here,wait:240,
    say:()=>ROOMS1().every(t=>short(t))?make(ROUND.first()):'Add another room',
    tip:()=>hint(ROUND.first(),'It snaps onto your base')},
  // a dorm, not loose beds: by now the first dome is full, and players spent minutes looking for a free spot in it
  {id:'more',cr:0,in:9,want:()=>TOWN.lodge(),done:()=>TOWN.beds()>=SIX,wait:600,
    say:()=>make(TOWN.lodge(),`${TOWN.lodge()=='bunks'?'Put beds in your dorm':'Build a dorm'}: ${TOWN.beds()} of ${SIX} beds`),tip:()=>hint(TOWN.lodge(),'Nobody moves in without a bed')},
  {id:'bath',cr:0,in:9,want:()=>ROUND.now('bath'),done:()=>TOWN.has('clean'),wait:600,
    say:()=>make(ROUND.now('bath'),'Build a bathroom'),tip:()=>hint(ROUND.now('bath'),'Your people will thank you')},
  {id:'eat',cr:0,in:9,want:()=>ROUND.now('canteen'),done:()=>base.it.some(q=>ITEMS[q.t].eat),wait:600,
    say:()=>make(ROUND.now('canteen'),'Build a canteen'),tip:()=>hint(ROUND.now('canteen'),'A table and chairs will do too')},
  // enough for the night and for everyone. It passes by itself once there is, but stays long enough to read
  {id:'spare',cr:0,in:9,info:()=>!thin()&&!dim(),want:()=>thin()?'oxygen':dim()?[lack(),...(spins()?[]:['battery',GEN()])]:'',done:()=>shown>AIRTIP+12&&!thin()&&!dim(),wait:300,
    say:()=>thin()?make('oxygen','Build another oxygen generator'):
      dim()?lack()!='battery'?make(lack(),`Build ${placed(lack())?'another':'a'} ${nameOf(lack())} for the night`):make('battery','Store power for the night'):
      'Keep power for the night, and air for everyone',
    tip:()=>thin()?hint('oxygen','More people than air'):dim()?spins()?hint(GEN(),'It turns at night too'):hint(lack(),`A battery or ${aGen()}`):
      `One oxygen generator is enough for ${SUPPORT.OXYGEN} people, you too`},

  // now you get help. With the survival rules people are up to you, and come later: `company`, below
  {id:'dock',cr:0,in:10,want:'pad',done:()=>BELL.pads().length>0||COLONY.here,
    say:()=>make('pad','Build an arrivals dock'),
    tip:()=>hint('pad','On open sand, near your base')},
  {id:'people',cr:0,in:10,want:()=>BELL.pads().length?'':'pad',done:()=>COLONY.here,
    say:()=>{const g=COLONY.soon(null,true);return g?g[0]:lit()?'Get ready for people':'Bring your power back'},
    tip:()=>!lit()?`Add ${aGen()} or a battery close by`:/^Store food/.test((COLONY.soon(null,true)||[''])[0])?FOOD.carried()>0?'Put the food you carry in a fridge or food crate':'Pick what is ripe, then put it in a fridge or food crate':
      !COLONY.ready()?'They need power, air, water, food and a bed':
      COLONY.night()?'You can sleep until then':BELL.trip?'Look up, the bell is coming down':'You decide who moves in'},
  {id:'jobs',cr:0,in:10,done:()=>CREW.open||old(),wait:90,
    say:()=>'Give your people jobs',tip:()=>coarse?'Tap the people button':'Press T'},

  // and out again: what is left in the galleon, then the next landmark
  {id:'back',in:11,...REST},
  // the first thing for the skyline, with what the Magpie opened. Swimming on to the carrier is fine too
  // (domes count as `sky` pieces too, so ask for the tower itself)
  {id:'tower',cr:0,in:11,want:'round',done:()=>old()||G.dev||!!TECH.no('round')||base.m.some(m=>m.t=='round')||TECH.count('wreck')>0,wait:900,
    say:()=>make('round','Build your first tower'),tip:()=>hint('round','Put another on top for more floors')},
  // a small town first (Tyler, Dec 29 2026). How many: TOWN.TUNE.town. Away from home the next landmark shows, and going there early is fine
  {id:'town',cr:0,in:11,want:()=>TOWN.grow()[1],done:()=>old()||G.dev||COLONY.L.length>=TOWN.TUNE.town||!MAGPIE.carrying()&&TECH.target()!='wreck'||TECH.count('wreck')>0,
    k:()=>COLONY.L.length/TOWN.TUNE.town,wait:3600,
    say:()=>`Grow your town: ${COLONY.L.length} of ${TOWN.TUNE.town} people`,tip:()=>TOWN.grow()[0]},
  {id:'carrier',in:11,done:()=>old()||G.dev||!MAGPIE.carrying()&&TECH.target()!='wreck'||TECH.count('wreck')>0||far(carrier())<130,k:()=>1-far(carrier())/700,wait:1200,
    say:()=>'Follow the other strange hum'+LEAKS.way(carrier().x,carrier().z),
    // it lies deep, and nobody has a sub yet: a camp beside it is air, warmth and a bed (Dec 29 2026: the scripted player blacked out four times)
    tip:()=>fleet.length?`Take your ${fleet[0].d.name}. Its cabin keeps your air full`:!G.craft?'Something very big, far out on the sand':
      CAMP.carried()?'Set up your camp beside it, for air and warmth':'Take a camp from the workshop. It has air, warmth and a bed'},
  // at the carrier and until its pack is open there is nothing to add: the usual goals lead the way (`quiet`)
  {id:'deep',in:12,quiet:1,done:()=>old()||G.dev||!TECH.tree()||TECH.opened('wreck')||!MAGPIE.carrying()&&TECH.target()!='wreck',say:()=>'',tip:()=>''},
  // the first sub, once the carrier's pack has opened it (Tyler, Jan 1 2027: "they dont know what that is", "lets move that to after the carrier")
  {id:'silk',in:11,done:()=>!silky()||G.res.silk>=silkFor(),k:()=>(G.res.silk+CARRY.count('silk'))/silkFor(),wait:1200,
    say:()=>G.res.silk+CARRY.count('silk')>=silkFor()||CARRY.full()||byhand()&&CARRY.count('silk')&&home(140)?byhand()?putSilk():'Take your kelp silk home'+wayHome():
      `Gather kelp silk: ${G.res.silk+CARRY.count('silk')} of ${silkFor()}`+(SILK.first()?LEAKS.way(SILK.first().x,SILK.first().z):''),
    tip:()=>CARRY.count('silk')?byhand()?'It counts once it is in a warehouse':'It counts once you are home':`For the ${sub1n()}, your first sub. Look for golden kelp`},
  {id:'tadpole',in:11,want:()=>docked()?'':'quay',done:()=>!silky(),wait:900,
    say:()=>docked()?`Build the ${sub1n()} at your sub dock`:make('quay','Build a sub dock'),
    tip:()=>docked()?`It carries ${sub1()=='minnow'?'four times':'twice'} as much as you do`:hint('quay',`For the ${sub1n()}, your first sub`)},
];
const AWAY=['ruins','scooter','signal','relic','home','store','rest','mine','back','silk','carrier','deep']; // steps that also show far from home
const WAS={night:'sleep',beds:'more',cable:'spare',hello:'jobs',knife:'fins',pony:'signal',mine2:'join'}; // steps that are gone, for older saves
const FIRST={deck:'crate',cut:'crate',tank:'room'}; // saves from before the crate came first and the tank later (no `v`)
const EARLY=['join','beds','dock','people','jobs']; // came before the warehouse and the mines until version 3
const LATER=['silk','tadpole']; // came before the carrier until version 6
const now=()=>STEPS.find(s=>s.id==id);
// steps of the other kind of game are passed over
const fits=s=>(s.cr==null||!!s.cr==!!G.craft)&&(!s.piece||!!COST[s.piece]||GEAR.LIST.some(q=>q.id==s.piece));
/* In the afternoon, while there is still time: a base with a heater that won't get through the night. Rooms added since the step `night` use
   power too, and the heater went off that very night, before `spare` asked for a battery (the scripted player, Dec 30 2026) */
const LATE=[.42,.68];
const evening=()=>G.craft&&!POWER.yours()&&now().in>3&&city.time>LATE[0]&&city.time<LATE[1]&&has('heater')&&lit()&&(slept?nth(id)>nth('store2')&&(poor()||dim()):dim());
// before the first night only what is stored counts: one raft fills the battery, and no word about a second raft yet (Tyler, Dec 30 2026)
const poor=()=>slept&&weak();
// once the carrier has opened the turbine it beats batteries: it turns at night too, and a town would need eight of them for one night
const spins=()=>G.craft&&GEN()=='turbine';
const lack=()=>spins()?GEN():poor()?POWER.sun():POWER.store();
const evenSay=()=>lack()!='battery'?make(lack(),`Build ${placed(lack())?'another':'a'} ${nameOf(lack())} before dark`):make('battery','Store more power for the night');
const evenTip=()=>hint(lack(),spins()?'It turns at night too, so your heater stays on':'Or your heater goes off tonight');
/* The first night (survival rules): too cold and too dark to swim, so the line sends you to bed, from dusk until you have slept once.
   After that you know. Someone who stays up is asked until morning, and not again */
const bedtime=()=>G.craft&&!POWER.yours()&&!slept&&now().in>2&&WARM.bedtime();
const BEDS=()=>base.it.find(q=>ITEMS[q.t].act=='Sleep')||podB();
const bedSay=()=>'Go to bed'+(D.dry||D.boat||!BEDS()?'':LEAKS.way(BEDS().x,BEDS().z));
const bedTip=()=>lit()?'Nights are cold and dark. Sleep until morning':'Too cold to swim, and no sun for power';
const on=()=>G.story&&!!id;

/* People are up to you (Tyler, Jan 1 2027: "the colonists should come after the carrier", and "if we should let people choose whether or not
   they go solo"). With the survival rules nothing asks for them: PAM offers once, after the carrier. Only when an arrivals dock stands does the
   goal line help, at home and in front of the step you are at: enough plants for the first three, food in store, then the three themselves.
   Beds are no goal, PAM says it (Tyler, same day). It gives up after PATIENCE seconds on show: whoever wants fewer people is left alone.
   The numbers: a meal lasts somebody about ten minutes and a plant is ripe in five to seven, so three people need about three plants with
   power and water, and nine without. Gives [the line, the tip, how far, the piece that glows] */
const FIRST3=3,CROP3=12,PATIENCE=1200;
function company(){
  if(!G.craft||G.dev||G.fh<2||on()&&now().in<8||!BELL.pads().length||COLONY.L.length>=FIRST3||(G.said.company||0)>PATIENCE||!lit())return null;
  const n=COLONY.L.length,add=`Add colonists: ${n} of ${FIRST3}`,k=n/FIRST3;
  if(GUESTS.ask.length)return null; // they wait quietly on the people page
  if(GUESTS.busy||BELL.trip)return[add,GUESTS.word(),k];
  const need=n?'':COLONY.machine();
  if(need)return[needs(need),needsTip(need,'People need air and water'),0,has(need)?'':need];
  const p=FARMING.planted(),food=GUESTS.TUNE.food,f=Math.floor(base.food);
  if(p<CROP3)return[`Grow enough food for ${FIRST3} colonists: ${p} of ${CROP3} plants`,room1()<CROP3?hint('plotq','Add another grow plot'):'Put seeds in your grow plots',p/CROP3,room1()<CROP3?'plotq':''];
  if(!GUESTS.larder()&&f<food)return[`Store food for your first colonists: ${f} of ${food}`,FOOD.carried()>0?'Put the food you carry in a fridge or food crate':'Pick what is ripe, then put it in a fridge or food crate',f/food];
  return[add,TOWN.vacant()<1?'Each of them needs a bed of their own':!GUESTS.larder()?'Word is getting around, give it a minute':COLONY.ready()||n?'Somebody will ask to come soon':'Your base needs power, air and water',k]
}
/* Mines no cable reaches: nothing beside them makes power, and they are not on the grid of your rooms. `pg` is theirs once power.js has looked.
   PAM explains pylons for each one you place, also long after the tutorial (Tyler, Jan 2 2027: "make sure PAM tells me about pylons") */
const loose=()=>mines().filter(m=>m.pg&&!m.pg.rooms&&!MINES.fed(m));
let wired=new WeakSet,apart=0;
function wires(dt){
  const L=G.dev||TECH.no('pylon')?[]:loose().filter(m=>!wired.has(m));
  apart=L.length?apart+dt:0;
  if(apart<4||!VOICE.quiet())return;
  L.forEach(m=>wired.add(m));
  VOICE.say('minewire')
}
let co=null,athome=0;
const ATHOME=180; // seconds at home before PAM says you don't have to explore all the time
/* A second, smaller goal under the main one, which you can send away for good (Tyler, Jan 2 2027: "make build an arrivals dock a secondary objective
   that is dismissable"). It comes with PAM's offer, and the dock glows in the build list as long as it is up */
const ATSIDE=[{id:'solo',say:'Build an arrivals dock',want:'pad',
  when:()=>!!G.said.offer&&TECH.opened('wreck')&&!TECH.no('pad')&&!BELL.pads().length&&!COLONY.L.length,
  tip:()=>short('pad')&&missing('pad').length?needsMore(missing('pad')):'If you want people to live here'}];
/* Another file adds its own with GUIDE.side({id, say, tip, when, want}), and the first one that fits shows, at home. `when` is true while it makes sense
   and false once it is done, `tip` is the small line, `want` the piece that glows. say, tip and want can be functions. N sends one away for good and
   remembers it as G.said[id], so the id has to be new there. far: it shows away from home too */
const side=q=>ATSIDE.push(q);
const val=v=>typeof v=='function'?v():v||'';
const aside=()=>G.craft&&G.story&&!G.dev&&D.on?ATSIDE.find(q=>!G.said[q.id]&&(q.far||home(140))&&q.when()):null;
function dismiss(){
  const q=aside();
  if(!q)return false;
  G.said[q.id]=1;
  SOUND.play('switch');
  hud();
  save();
  return true
}
// what PAM says about it: once each in a game
function talk(dt){
  if(!G.craft||G.dev||!D.on||!G.story)return;
  const once=(n,l)=>{if(G.said[n]||!VOICE.quiet())return;G.said[n]=1;VOICE.say(l)};
  const pad=BELL.pads().length>0,n=COLONY.L.length;
  if(TECH.opened('wreck')&&!pad&&!n&&!TECH.no('pad')&&home(140))once('offer','company');
  if(byhand()&&CARRY.count('silk')&&home(140)&&!D.dry&&!D.in)once('silkhome','silkhome');
  // in place of a message that said "That is all you need to know" (Tyler, Jan 2 2027: "PAM can say at some point you know you dont have to
  // explore all the time"): after a few quiet minutes at home with the second landmark behind you
  if(TECH.opened('wreck')&&home(140)&&!G.said.athome&&(athome+=dt)>ATHOME)once('athome','athome');
  if(!co)return;
  G.said.company=(G.said.company||0)+dt;
  // enough grows already: nothing to say about food
  if(!n&&/^Add/.test(co[0]))G.said.feed=G.said.feed||1;
  if(!n)once('feed','goalfeed');
  if(G.said.feed&&/^Add/.test(co[0])){
    if(TOWN.vacant()<1)once('beds','goalbeds');
    else if(!n)once('people','goalpeople')
  }
}

function enter(s){
  shown=0;
  if(!won)flash(); // otherwise once the finished one is gone
  if(s.id=='signal')hum=0;
  // a step can have a line of its own in js/lines.js: goalcut, goalpower, goalmine and so on
  const other={
    move:'moveit',
    rest:'goalback',
    ...(sub1()=='minnow'?{silk:'goalsilkminnow',tadpole:'goalminnow'}:{}),
    sink:FIRSTTAP()=='fountain1'?'goalfountain':'goalsink',
    ruins:late()?'goalruinslate':'goalruins',
    store:'goalstore', // goalstore2 is about the second battery (`store2`)
    sleep:LINES.goalsleep?'goalsleep':'goalbed2',
    roomy:LINES.goalroomy?'goalroomy':'goalsecond',
    plots2:LINES.goalplots2?'goalplots2':'goalplots',
    more:LINES.goalmore?'goalmore':'goalbeds',
    power:G.craft&&LINES.goalpowersun?'goalpowersun':'goalpower',
    air:'goaloxygen', // goalair is the second half of the word about spare power
    signal:G.craft?'signalhum':LOOT.made.has('scooter')&&LINES.signalride?'signalride':'signal',
    jobs:coarse&&LINES.goaljobstouch?'goaljobstouch':'goaljobs'
  };
  if(s.id=='dock')VOICE.say('goalopen'); // the one about the dock waits its turn
  // the one about ripe plants waits until something is. These two are about the people who live here, and nobody does yet
  // with the survival rules the word about the night came early (`night`), so not again at `spare`
  // all ten in one go: PAM has just said to take them to the boat, so not twice (Tyler, Dec 31 2026)
  if(s.id=='home'&&TECH.tree()&&TECH.all('galleon'))return;
  if(!['pick','carrier'].includes(s.id)&&!(G.craft&&s.id=='spare')&&(COLONY.L.length||!['bath','eat'].includes(s.id)))VOICE.say(other[s.id]||(G.craft&&LINES[`goal${s.id}2`]?`goal${s.id}2`:'goal'+s.id));
  if(!s.want||!D.menu)return;
  drawTray()
}
function next(){
  // the second dome stands: the word about windows comes before the next step
  if(id=='roomy'&&G.craft&&lived().length>1)VOICE.say('windows');
  // one mine is the lesson. The rest is up to you (Tyler, Dec 31 2026: no more holding hands this far into the game)
  if(['mine','wire'].includes(id)&&mines().length==1&&!loose().length)VOICE.say('minesalso');
  // what is done already is passed over in silence: PAM sent Tyler back to an empty galleon (Jan 2 2027)
  shown=0;
  const i=STEPS.findIndex(s=>s.id==id),s=STEPS.slice(i+1).find(s=>fits(s)&&!s.done());
  if(!s){
    id='';
    return
  }
  id=s.id;
  enter(s)
}
function step(dt){
  // how to ride is worth saying once, not for the rest of the game
  if(!MONO.hinted&&!menuUp&&D.on&&!box.hidden&&/to ride$/.test($('goalT').textContent)&&(ride1+=dt)>40)MONO.hinted=1;
  if(!menuUp&&D.on&&!G.out){
    talk(dt);
    wires(dt);
    if(G.craft&&!G.dev&&COLONY.here&&!G.said.jobs&&VOICE.quiet()){G.said.jobs=1;if(COLONY.L.length<=FIRST3)VOICE.say(coarse&&LINES.goaljobstouch?'goaljobstouch':'goaljobs')}
  }
  // with the steps behind you only the ones about people are left, and nothing else refreshes those
  if(!on()&&G.craft&&!menuUp&&D.on&&(wait-=dt)<=0){
    wait=.5;
    if(co||company())hud()
  }
  if(!on()||menuUp||!D.on||G.out)return;
  if(won>0&&(won-=dt)<=0){
    won=0;
    flash();
    hud()
  }
  // the first step begins with the game, so nothing else says its line. As soon as you step out of the cabin, before you walk past the crate
  if(id=='crate'&&D.boat&&asked!=id&&(D.deck||shown>HELLO||G.said.startboat)&&!VOICE.text){
    asked=id;
    VOICE.say('goalcrate')
  }
  if(id=='pick'&&asked!=id&&ripe()){
    asked=id;
    VOICE.say('goalpick')
  }
  // not right behind the word about more mines. It comes onto the map with this step (TECH.signal)
  if(id=='carrier'&&asked!=id&&shown>45){
    asked=id;
    VOICE.say('goalcarrier')
  }
  // the steps about home wait while you are away, so none of them gives up during a trip
  if(!(id=='ruins'&&late())&&(AWAY.includes(id)||home(140)))shown+=dt;
  clock+=dt;
  const n0=FARMING.planted();
  if(n0>sownN)sown=clock;
  sownN=n0;
  // the first storm comes soon after both plans: one word for both. The storm itself shows under the clock (weather.js)
  const ph=WEATHER.phase??WEATHER.S.phase;
  if(id=='scooter'&&G.craft&&ph=='warn'&&storm!=ph)VOICE.say('goalscooterstorm');
  storm=ph;
  // the morning after a late start
  if(id=='ruins'){
    if(late())waited=true;
    else if(waited){waited=false;VOICE.say('goalmorning')}
  }
  // a card or a tool that was put away in an unusual way left the line hidden (Tyler, Dec 31 2026: "My objective disappeared")
  if(box.hidden&&!hold&&!sel&&!mode&&!ride&&!bp&&!D.card&&!FILM.on)box.hidden=false;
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
  // making something spends what you gathered, so for a blink the line asks for it again: what gets ticked off is the line you could read
  if((heldT+=dt)>.6)goodT=lastT;
  if((wait-=dt)>0)return;
  wait=.25;
  if(!fits(now()))next(); // a step this game doesn't have
  if(!on())return;
  // up all night: that was the first one too
  if(bedtime()){
    if(!up&&!G.said.dusk)VOICE.say('goalbed'); // the word at sunset (warm.js) was enough
    up=true
  }else if(up&&!WARM.bedtime())slept=true;
  const was=id,seen=shown>.5&&!box.classList.contains('idle')&&(goodT||lastT);
  for(let s=now();s&&(s.done()||s.wait&&shown>s.wait);s=now())next();
  if(id!=was){
    goodT='';
    if(seen){
      won=WON;
      wonT=seen;
      clearTimeout(glow);
      box.classList.remove('fresh')
    }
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
const more=document.createElement('p'),small=document.createElement('span'),shoo=document.createElement('button');
more.id='goalX';
more.hidden=true;
more.innerHTML='<b>Secondary objective:</b><strong></strong>';
shoo.type='button';
shoo.innerHTML=coarse?'No thanks':'<kbd>N</kbd> No thanks';
shoo.onclick=dismiss;
more.append(small,shoo);
box.append(more);
addEventListener('keydown',e=>{
  if(e.code=='KeyN'&&!e.repeat&&!e.ctrlKey&&!menuUp&&!FILM.on&&!D.menu&&!D.card&&!/INPUT|TEXTAREA/.test(e.target.tagName))dismiss()
});
const css=document.createElement('style');
css.textContent=`#goal.guide{position:relative;overflow:hidden;width:min(500px,100%);padding:11px 18px 13px 16px;background:linear-gradient(90deg,var(--edge,var(--gold)),#f2cf8600 72%) 0 100%/100% 2px no-repeat,radial-gradient(130% 150% at 0 0,#f2cf862e,#f2cf8600 46%),linear-gradient(100deg,#0d3a48f7,#052029ee 62%,#052029d6);transition:background .3s}
#goal.guide #goalT{display:block;margin-top:2px;font-size:23px;line-height:1.18;font-weight:700;letter-spacing:.1px;color:#fff;text-shadow:0 0 20px #5ff0dc59,0 1px 3px #031a23;text-wrap:balance}
#goal.guide.long #goalT{font-size:18.5px}
#goalH{display:flex;align-items:center;gap:8px;font-size:14.5px;line-height:1.3;font-weight:700;letter-spacing:.3px;color:var(--gold)}
#goalH::before{content:"";flex:none;width:9px;height:9px;margin:0 2px;border-radius:2px;background:linear-gradient(135deg,#fff3cf,var(--gold) 55%,#b8862f);transform:rotate(45deg);box-shadow:0 0 10px #f2cf8699}
#goalS{display:block;margin-top:4px;font-style:normal;font-size:15.5px;line-height:1.3;font-weight:500;color:var(--soft)}
#goal.guide i{height:4px;margin-top:10px}
/* a finished one is ticked off before the next comes */
#goal.won{--edge:var(--lit);box-shadow:inset 0 0 0 1px #8ff5e455,0 0 26px #5ff0dc55}#goal.won #goalH{color:var(--lit)}#goal.won #goalT{color:var(--soft)!important}
#goal.won #goalH::before{width:5px;height:10px;margin:-3px 5px 0 4px;border-radius:0;background:none;border:solid var(--lit);border-width:0 3px 3px 0;box-shadow:none}
/* a new step steps forward for a moment, and light runs over it, so nobody misses it */
#goal.guide::after{content:"";position:absolute;inset:0;background:linear-gradient(105deg,#fff0 38%,#fff6da52 50%,#fff0 62%);transform:translateX(-110%);pointer-events:none}
#goal.guide.fresh{animation:goalnew 1.3s ease-in-out 3;transform-origin:100% 0}#goal.guide.fresh::after{animation:goalshine 1.3s ease-in-out 3}
@keyframes goalnew{45%{transform:scale(1.05);box-shadow:0 0 0 2px #f2cf86,0 0 34px #f2cf8699}}@keyframes goalshine{to{transform:translateX(110%)}}
@media(prefers-reduced-motion:reduce){#goal.guide.fresh{animation:none;box-shadow:0 0 0 2px #f2cf86}#goal.guide.fresh::after{animation:none}}
/* at the top right, below the heading strip and beside the round buttons (Tyler, Dec 27 2026: not on the toolbar).
   Wide windows have room for it next to the strip. z-index: the open build list goes over it */
.story.diving #goal{position:fixed;z-index:-1;right:86px;top:calc(var(--bar) + 82px);width:min(380px,40vw);box-sizing:border-box;pointer-events:none}
@media(min-width:1400px){.story.diving #goal{top:calc(var(--bar) + 12px);width:min(420px,calc(50vw - 366px))}}
@media(max-width:760px){.story.diving #goal{left:10px;right:74px;width:auto;top:calc(var(--bar) + 132px)}}
@media(max-height:480px){.story.diving #goal{left:auto;right:100px;width:250px;top:calc(var(--bar) + 64px)}}
#goal.idle.idle.idle.idle{display:none!important}
/* a find is shown in the same place, so the goal waits behind it */
body.has-note:not(#_) #goal.guide{visibility:hidden}
#goal:not(.guide) :is(#goalH,#goalS),#goalS:empty{display:none}
#goalT u{font-size:0}#goalT .way{display:block;margin-top:2px;font-size:max(15px,.76em);font-weight:600;color:#bff3ea;white-space:nowrap;font-variant-numeric:tabular-nums}
#goalX{display:grid;grid-template-columns:1fr auto;align-items:center;gap:1px 12px;margin:12px 0 0;padding-top:9px;border-top:1px solid #8ff5e433;font-size:14px;line-height:1.3;font-weight:500;color:var(--soft)}
#goalX[hidden]{display:none}#goalX>*{grid-column:1}#goalX b{font-size:13px;font-weight:700;color:var(--lit)}#goalX strong{font-size:17px;font-weight:700;color:#fff}
#goalX button{grid-column:2;grid-row:1/4;padding:5px 10px;border:0;border-radius:8px;background:#8ff5e41f;color:var(--soft);font:inherit;pointer-events:auto;cursor:pointer}
#goalX kbd{font:inherit;font-weight:700;color:#fff;padding:0 6px;margin-right:3px;border-radius:5px;background:#8ff5e433}
#goal.only :is(#goalH,#goalT,#goalS,#goalT~i){display:none}#goal.only #goalX{margin:0;padding:0;border:0}
#tray .want{animation:toolnew 1.4s ease-in-out infinite}@media(prefers-reduced-motion:reduce){#tray .want{background:#a8691c}}
@media(max-height:480px){.story.diving:not(.insub) #goal.guide:not([hidden]){display:block!important;padding:5px 12px 7px}#goalS{display:none!important}#goal.guide.guide #goalH{font-size:12px}#goal.guide.guide #goalT{font-size:15px;margin:0}#goal.guide i{margin-top:5px}}`;
document.head.append(css);
let glow=0;
function flash(){
  clearTimeout(glow);
  box.classList.remove('fresh');
  void box.offsetWidth; // so it starts over
  box.classList.add('fresh');
  glow=setTimeout(()=>box.classList.remove('fresh'),4200)
}
let line=null; // what goal() last gave, so that hud() can tell whether the line on show is ours
// near: at home or not far from it. The steps before the signal are all about home, so they only show there
function goal(near=true){
  const s=on()&&now();
  co=null;
  // no hurry: a while after the signal came, the usual goals show while you are at home. It stays on the strip and the maps
  if(won&&on())return line=[wonT,100];
  const b=s&&bring();
  if(near&&!b&&!(s&&(bedtime()||dark()||evening()))&&(co=company()))return line=[co[0],co[2]*100];
  if(!s||!b&&!near&&!AWAY.includes(id)||id=='signal'&&shown>150&&home(60))return line=null;
  const n=near&&bedtime(),h=near&&dark(),e=!h&&near&&evening(),t=n?bedSay():b?bringSay(b):h?darkSay():e?evenSay():s.say();
  if(s.quiet&&!b&&!n&&!h&&!e)return line=null;
  if(t!=lastT)heldT=0;
  lastT=t;
  const L=STEPS.filter(q=>q.in==s.in&&fits(q)),at=Math.max(0,L.indexOf(s)),k=s.k?clamp(s.k(),0,1):0;
  return line=[t,(at+k)/L.length*100]
}
/* How far and which way has a line of its own that never wraps: the numbers change as you swim, and the words jumped back and forth between two
   lines (Tyler, Jan 2 2027) */
const halves=t=>{
  const m=t.match(/^(.*), ([\d.,]+ \S+ (?:ahead|behind you|to your (?:left|right)))$/);
  return m?[m[1],m[2]]:[t,'']
};
const say1=document.createTextNode(''),comma=document.createElement('u'),way1=document.createElement('span');
comma.textContent=', ';
way1.className='way';
function write(t){
  const[a,b]=halves(t),e=$('goalT'),x=aside();
  box.classList.toggle('idle',!t&&!x);
  box.classList.toggle('only',!t&&!!x);
  if(say1.parentNode!=e)e.replaceChildren(say1);
  if(say1.data!=a)say1.data=a;
  if(way1.textContent!=b)way1.textContent=b;
  if(!b==!!way1.parentNode)b?e.append(comma,way1):(comma.remove(),way1.remove());
  more.hidden=!x;
  if(!x)return;
  const big=more.querySelector('strong'),l=val(x.say),m=val(x.tip);
  if(big.textContent!=l)big.textContent=l;
  if(small.textContent!=m)small.textContent=m
}
function paint(q){
  if(q&&q[2]){ // the finds of a landmark (TECH.hunt)
    box.classList.add('guide');
    box.classList.remove('won');
    box.classList.toggle('long',halves(q[0])[0].length>52);
    if(head.textContent!='Main objective:')head.textContent='Main objective:';
    if(tip.textContent!=q[2].trim())tip.textContent=q[2].trim();
    return
  }
  const s=q&&q==line&&q[0]&&(co?{tip:()=>co[1]}:now());
  box.classList.toggle('guide',!!s);
  if(!s)return;
  const b=!won&&!co&&bring(),info=!b&&(typeof s.info=='function'?s.info():s.info),h=won?'Done':info?'Good to know:':'Main objective:',d=!won&&!co&&dark();
  const t=won?'':co?co[1]:b&&q[0]==bringSay(b)?TECH.ready()?farTip():'For the Lost Cities Society':!won&&bedtime()&&q[0]==bedSay()?bedTip():d&&q[0]==darkSay()?darkTip(d):!won&&!d&&evening()&&q[0]==evenSay()?evenTip():s.tip();
  box.classList.toggle('won',won>0);
  box.classList.toggle('long',halves(q[0])[0].length>52);
  if(head.textContent!=h)head.textContent=h;
  if(tip.textContent!=t)tip.textContent=t
}

/* ---- things other files tell it, and ask it ---- */
function note(what,n=1,k){
  if(what=='cut'&&RK.includes(k))cut[k]=(cut[k]||0)+n;
  if(what=='moved')moved=true;
  if(what=='cooked')cooked=true;
  if(what=='water')filled=true;
  if(what=='baited')baited=true;
  if(what=='caught')caught=true;
  if(what=='slept')slept=true;
  if(what=='picked')picked=true
}
// the piece that glows in the build list, and the short list it is in
const want=()=>{
  const w=co?co[3]:on()&&!bring()&&(home(140)&&dark()?dusky()?'battery':GEN():home(140)&&evening()?lack():now().want);
  return[].concat(typeof w=='function'?w():w||[],val((aside()||{}).want)||[],SECRETS.fresh())
};
const wants=k=>want().includes(k);
const shelf=()=>{const w=want()[0];return w?Object.keys(TABS).find(k=>TABS[k].indexOf(w)>0):''};
// where to go, for the heading strip and the maps
// a deposit or the kelp silk, for the marker on the screen
const dig=()=>id=='mine'?FIRSTMINE:id=='silk'&&!CARRY.full()?SILK.first():null;
const signal=()=>!on()?null:bring()&&!(handAt()==podB()?D.boat:VISIT.on)?handAt():dig()?dig():id=='home'&&TECH.ready()?VISIT.on?null:VISIT.b:id=='home'&&!D.boat&&!GEAR.inBase()?podB():id=='signal'||id=='relic'||id=='back'||id=='rest'?ship():id=='ruins'?ruins():now().boat&&!D.boat&&!GEAR.inBase()&&!TECH.target()&&podB()?podB():null;
const sign=()=>id=='home'||on()&&bring()?TECH.ready()?'Lost Cities Society':'Your '+podWord():on()&&dig()?id=='silk'?'Kelp silk':dig().n||'Deposit':id=='ruins'?'Ruins':id=='back'||id=='rest'?'Galleon':now()&&now().boat?'Workshop':id=='relic'?'Magpie':G.craft?'Shipwreck':'Beacon';

/* ---- saves: `gd` is only there while there are steps left ---- */
const dumpG=()=>on()?{gd:{s:id,c:cut,v:6,...(slept?{n:1}:{})}}:{};
function loadG(s){
  const g=G.story&&s.gd;
  const to=g&&(!g.v&&FIRST[g.s]||!(g.v>2)&&EARLY.includes(g.s)&&'store'||!(g.v>4)&&g.s=='carrier'&&'town'||!(g.v>5)&&G.craft&&G.tree==3&&LATER.includes(g.s)&&'back'||WAS[g.s]||g.s);
  id=g?(STEPS.find(q=>q.id==to)||STEPS[0]).id:'';
  // before Dec 30 2026 it was one number for all three
  cut=g&&g.c?typeof g.c=='number'?Object.fromEntries(RK.map(k=>[k,g.c])):{...g.c}:{};
  sown=-999;
  sownN=1e9;
  clock=0;
  waited=false;
  moved=picked=cooked=filled=baited=caught=up=false;
  slept=!!(g&&g.n);
  ride1=0;
  shown=wait=lost=nudge=hum=0;
  asked='';
  won=0;
  co=null;
  athome=0;
  wonT=lastT=goodT='';
  heldT=0;
  line=null
}
const nth=n=>STEPS.findIndex(s=>s.id==n);
return{step,home,goal,paint,write,side,dismiss,note,wants,shelf,signal,sign,dump:dumpG,load:loadG,STEPS,fits,get at(){
  return id
},get unpicked(){
  return!!id&&!picked&&nth(id)<=nth('pick')
},get won(){
  return won>0
},
  // the clock stands still until the first dive
  get early(){return on()&&['crate','deck'].includes(id)&&!!D.boat},
  // why you can't dive yet, or '': first the crate, then PAM finishes what she is saying (Tyler, Dec 31 2026: no jumping off "before PAM is done talking")
  get stay(){return !this.early||G.dev?'':id=='crate'?'Open the supply crate first':VOICE.quiet()||shown>TALK?'':'One moment, PAM is still talking'},
  // the kelp for the fins and the wetsuit is being picked
  get kelping(){return on()&&id=='fins'&&twoKelp()},
  // new fins and the first wetsuit go into the backpack, for the step that shows how to put them on
  get dressing(){return on()&&G.craft&&!G.dev&&nth(id)<=nth('wear')},
  // why the workshop keeps something for later: it opens when its step comes (Tyler, Dec 31 2026)
  later(s){return !on()||!G.craft||G.dev||this.reached(s)?'':'Not yet. PAM tells you when it\'s time'},
  has:k=>!!cut[k],
  // and in the first afternoon, until there is a bed to go to (Tyler, Dec 30 2026)
  get noon(){return on()&&G.craft&&!slept&&city.time>=HOLD&&city.time<LATE[1]&&nth(id)<=nth('sleep')},
  // still gathering the first pieces: which kinds are left. The workshop keeps the builder until then
  get digging(){return on()&&!G.dev&&nth(id)<=nth('cut')?left():[]},
  get planting(){return planting()},
  // is the tutorial at this step yet, or past it, or over
  reached:s=>!on()||nth(id)>=nth(s)}
})();
