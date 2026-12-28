/* ---------- The first ten minutes: one goal at a time, from the first dive to the first landmark ----------
   Only for games started since this was added (`gd` in START_STORY): older saves have no `gd` and are never pushed through it.
   It fills the goal line that was always there. A leak, trouble, hunger and thirst still go first (storyGoal in survival.js),
   and when the last step is done the usual goals take over.
   A step is done when `done` says so, however the player got there, so doing things in another order skips steps and nothing is
   ever locked. `wait` is for a step that is only good to know: it passes by itself after that many seconds on show.
   say: what to do. tip: a smaller line below it. want: the piece in the build list that glows. k: how far along, 0 to 1. */
const GUIDE=(()=>{
const CHAPTERS=['Into the water','Your first room','Power, air and water','Company','Room to grow','Time to explore','A strange signal'];
const CUT=10;     // pieces to cut loose by hand before the first room
const AIRTIP=14;  // seconds between the word about power for the night and the one about oxygen
const LOOK=90;    // seconds on the boat before it mentions the sea
const CLOSE=75;   // this near the ship you have found it
let id='',cut=0,moved=false,met=false,shown=0,wait=0,lost=0,nudge=0,hum=0,ride1=0;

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
// joined to the base, but there isn't enough to go round
const starved=()=>mines().some(b=>b.pg&&b.pg.rooms&&!b.pg.on);
const SANDS=DEPOSITS.L.find(d=>d.k=='sand');
const settled=()=>COLONY.here||COLONY.ready();
// air and water: colony.js knows what is missing, also when a machine stands too far from the rooms to share their power
const needs=t=>{
  if(!lit())return'Your base has no power. Add a turbine, solar raft or battery close to it';
  if(has(t)){const g=COLONY.soon(null,true);if(g)return g[0]}
  return make(t,press(t=='oxygen'?'the oxygen generator':'the water filter'))
};

// at home, or this close to it
const home=d=>D.in||D.dry||[...feetL,...(podB()?[podB()]:[])].some(q=>far(q)<d);

const STEPS=[
  // nothing to do until you first jump in the water (Tyler): the boat is for looking round
  {id:'deck',in:0,done:()=>!D.boat&&!D.in,
    say:()=>shown>LOOK?'Dive in from the back of the boat when you are ready':'',tip:()=>shown>LOOK?'A line of lamps leads down to the reef.':''},
  {id:'cut',in:0,done:()=>cut>=CUT||base.m.length>0,k:()=>cut/CUT,
    say:()=>`Cut iron, sand and copper with your multitool: ${Math.min(cut,CUT)} of ${CUT}`,
    tip:()=>rocks()+'. Keep an eye on your air: the surface always fills it up again.'},
  {id:'crate',in:0,done:()=>!!G.kit||base.m.length>0,wait:120,
    say:()=>'Fetch the supply crate from the back of your boat',
    tip:()=>'It holds enough for a first room, some power and an oxygen generator. You get fresh air up there too.'},

  {id:'room',in:1,want:'roomS',done:()=>base.m.length>0,
    say:()=>make('roomS',press('the Small room')),
    tip:()=>short('roomS')?rocks()+'.':`Aim at open sand and ${coarse?'tap Place':'click'}. You can move it later, so any spot will do.`},
  {id:'door',in:1,want:'hatch',done:()=>base.m.length>0&&!FIX.sealed().length,
    say:()=>make('hatch','Your room needs a door. '+press('the Hatch')),
    tip:()=>`Then ${coarse?'look at':'click'} the wall where you want it.`},
  {id:'inside',in:1,done:()=>!!D.dry||lit()||COLONY.here,
    say:()=>coarse?'Swim to your new door and tap Go inside':'Go inside: aim at your new door and press E',
    tip:()=>'You can breathe in there.'},

  {id:'power',in:2,want:()=>onlySun()?'battery':['turbine','solar'],done:()=>lit()&&(!onlySun()||has('battery')||has('batbig')),
    say:()=>{
      if(!gens().length)return make('turbine',(D.dry?'Swim outside. ':'')+press('a turbine or a solar raft'));
      if(onlySun()&&!has('battery')&&!has('batbig'))return make('battery',press('a battery'));
      if(onlySun()&&COLONY.night())return'Your solar raft starts again in the morning. A turbine also works at night';
      return'Your power is too far from your room, or too weak. Move it closer'
    },
    tip:()=>onlySun()?'Solar makes nothing at night. A battery close to your room fills up by day and keeps the lights on.':
      'A turbine on the sea floor runs day and night. Solar is strong by day, but wants a battery for the night.'},
  {id:'air',in:2,want:'oxygen',done:()=>settled()||has('oxygen')&&lit()&&!!COLONY.runs('oxygen'),
    say:()=>needs('oxygen'),tip:()=>'With this, your base fills your whole tank. It fits inside the room or beside it.'},
  {id:'water',in:2,want:'filter',done:settled,
    say:()=>needs('filter'),tip:()=>short('filter')?rocks()+'.':'Clean water, for you and for the people who are coming.'},

  {id:'join',in:3,want:'roomS',done:()=>base.m.length>1,wait:240,
    say:()=>make('roomS',D.menu?press('the Small room'):'Join a second room to the first'),
    tip:()=>short('roomS')?rocks()+'.':'With the Small room picked, look at a side of your first room. The new one snaps onto it.'},
  {id:'move',in:3,done:()=>moved,wait:25,
    say:()=>coarse?'Good to know: with the Builder out, tap a piece to move it':`Good to know: with the builder out (${TOOLBAR.builderKey()}), aim at a piece and press R to move it`,
    tip:()=>coarse?'You can also take it apart there, and you get everything back.':'Holding X takes it apart, and you get everything back.'},
  {id:'people',in:3,want:'pad',done:()=>COLONY.here,
    say:()=>{if(COLONY.ready()&&!BELL.pads().length)return make('pad',(D.dry?'Swim outside. ':'')+press('the landing pad'));const g=COLONY.soon(null,true);return g?g[0]:'Get your base ready for people: power, air, water and a door'},
    tip:()=>COLONY.ready()&&!BELL.pads().length?'Put it on the seafloor near your base, with open water above. New people come down there.':COLONY.ready()?COLONY.night()?'You can sleep until then, or keep building.':BELL.trip?'Look up: the bell is coming down on its cable.':'':''},
  {id:'hello',in:3,done:()=>met||!STORIES.TUNE.talk,wait:75,
    say:()=>coarse?'Say hello: go up to one of your people and tap Talk':'Say hello: aim at one of your people and press E',
    tip:()=>'They came a long way to live here.'},

  {id:'jobs',in:3,done:()=>CREW.open,wait:90,
    say:()=>`${coarse?'Tap the people button':'Press T'} to see your people and choose their jobs`,
    tip:()=>'Plus and minus set how many do each job. Anyone left over helps where it is needed.'},

  {id:'food',in:4,want:'farmdome',done:()=>base.it.some(q=>ITEMS[q.t].grow),wait:300,
    say:()=>make('farmdome',press('the Farm dome')),
    tip:()=>short('farmdome')?rocks()+'.':'It comes planted, and feeds you and your people.'},
  {id:'mine',in:4,want:'mine',done:()=>city.b.some(b=>b.t=='mine'),wait:300,
    say:()=>make('mine',press('the mine')+(D.menu?'':', then put it on the big sand deposit'+LEAKS.way(SANDS.x,SANDS.z))),
    tip:()=>'A mine digs all day, so you don\'t have to. It uses power, so check that you have some to spare.'},
  // both mines and beds are easy to get half right: a mine out of reach of the cables digs at a third of its speed
  {id:'cable',in:4,want:()=>starved()?['turbine','solar']:'pylon',done:()=>!mines().length||mines().some(POWER.on),wait:300,
    say:()=>starved()?make('turbine','Your mine needs more power. '+press('a turbine or a solar raft')):
      make('pylon',D.menu?press('the pylon'):'Give your mine power: put a pylon halfway between it and your base'),
    tip:()=>'With power it digs three times faster. A pylon carries power 60 m each way. A turbine right beside the mine works too.'},
  {id:'beds',in:4,want:'bunk',done:()=>TOWN.beds()>=COLONY.L.length,wait:300,
    say:()=>make('bunk',D.menu?press('the '+PN('bunk').toLowerCase()):`Your people sleep on the floor. Give them beds: ${TOWN.beds()} of ${COLONY.L.length}`),
    tip:()=>short('bunk')?rocks()+'.':'Put them in any room. A dorm is four beds in one go, when you can afford it.'},
  // enough for the night and for everyone. It passes by itself once there is, but stays long enough to read
  {id:'spare',in:4,want:()=>thin()?'oxygen':dim()?['battery','turbine']:'',done:()=>shown>AIRTIP+12&&!thin()&&!dim(),wait:300,
    say:()=>thin()?make('oxygen','More people than air. '+press('another oxygen generator')):
      dim()?make('battery','Not enough power for the night. '+press('a battery or a turbine')):
      'Good to know: keep enough power for the night, and enough oxygen for everyone',
    tip:()=>`Solar stops at night, so batteries or turbines take over. One oxygen generator is enough for ${SUPPORT.OXYGEN} people, and you count too.`},

  // out of the front door (Tyler): food and water, the ruins next door, then a scooter for the long swim to the galleon
  {id:'pack',in:5,want:()=>NEEDS.has('flask')?'tin':'flask',done:()=>NEEDS.has('flask')&&NEEDS.has('tin'),wait:300,
    say:()=>NEEDS.has('flask')?make('tin','Pack some food. '+press('the Lunch tin')):make('flask','Pack some water. '+press('the Water flask')),
    tip:()=>'Your base can look after itself for a while. Flask and tin fill themselves from it whenever you are home.'},
  {id:'ruins',in:5,done:()=>LOOT.made.has('scooter')||LOOT.pieces('scooter')>1,wait:480,
    say:()=>far(ruins())>25?'Explore the ruins next door'+LEAKS.way(ruins().x,ruins().z):
      `Find the plans for a dive scooter: ${LOOT.pieces('scooter')} of 2`+(shown>90?LEAKS.way(plan().x,plan().z):''),
    tip:()=>far(ruins())>25?'They are the purple mark on your heading strip and your maps. People lived there long before you.':
      'Two rolled up blueprints, one inside and one outside. The crates are yours too.'},
  {id:'scooter',in:5,done:()=>LOOT.made.has('scooter'),wait:300,
    say:()=>{
      const c=LOOT.cost('scooter'),L=RK.map((k,i)=>[c[i]-G.res[k],k]).filter(a=>a[0]>0).map(([v,k])=>`${v} more ${k}`);
      return L.length?'For the dive scooter, cut '+L.join(', ').replace(/, (?=[^,]*$)/,' and '):`Make your dive scooter: ${coarse?'open your journal':'press J'}, then Blueprints`
    },
    tip:()=>'It pulls you along, quicker than swimming. The next trip is a long one.'},

  {id:'signal',in:6,done:()=>MAGPIE.got()||found()>0||far(ship())<CLOSE,k:()=>1-far(ship())/600,
    say:()=>'Follow the strange signal'+LEAKS.way(ship().x,ship().z),
    tip:()=>'It is the purple mark on your heading strip and your maps. Come up to the surface for air whenever you like.'},
  // with several things to find in the ship, js/game/tech.js says how many and where to look
  {id:'relic',in:6,done:()=>MAGPIE.got(),k:()=>TECH.seek?TECH.seek()[1]:0,
    say:()=>TECH.seek?TECH.seek()[0]:'Something in this ship is humming. Find it'+(shown>100?LEAKS.way(relic().x,relic().z):''),
    tip:()=>TECH.seek&&found()?'The crew collected anything that glowed. There is one in almost every room.':shown>45?'A captain keeps the best things close. Try the cabin at the back, behind the big windows.':'Swim in through the hole in her side. The hum gets louder as you get closer.'},
  {id:'home',in:6,done:()=>MAGPIE.got()&&!MAGPIE.carrying(),
    say:()=>MAGPIE.goal()?MAGPIE.goal()[0]+(D.boat?'':LEAKS.way(SHIP.b?SHIP.b.x:0,SHIP.b?SHIP.b.z:0)):'Take the relic home',
    tip:()=>'Whatever it is, it is not pirate work.'}
];
const now=()=>STEPS.find(s=>s.id==id);
const on=()=>G.story&&!!id;

function enter(s){
  shown=0;
  if(s.id=='signal')hum=0;
  // a step can have a line of its own in js/lines.js: goalcut, goalpower, goalmine and so on
  const other={
    move:'moveit',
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
  shown+=dt;
  // the shape won't fit anywhere they try: say what to look for
  if(bp&&bp.t=='roomS'&&bp.bad&&bp.bad!='.'&&base.m.length<2){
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
css.textContent=`#goal.guide{width:min(430px,100%);padding:8px 15px 11px}#goal.guide #goalT{display:block;font-size:17px;line-height:1.25;font-weight:600}
#goalH{display:block;font-size:13px;line-height:1.3;font-weight:600;color:var(--gold)}#goalS{display:block;margin-top:3px;font-style:normal;font-size:14px;line-height:1.3;color:var(--soft)}
#goal.idle.idle.idle.idle{display:none!important}
/* a find is shown in the same place, so the goal waits behind it */
body:has(#ltoast.on) #goal.guide{visibility:hidden}
#goal:not(.guide) :is(#goalH,#goalS),#goalS:empty{display:none}
#tray .want{animation:toolnew 1.4s ease-in-out infinite}@media(prefers-reduced-motion:reduce){#tray .want{background:#a8691c}}
@media(max-height:480px){.story.diving:not(.insub) #goal.guide:not([hidden]){display:block!important;padding:5px 12px 7px}#goal.guide :is(#goalH,#goalS){display:none}#goal.guide #goalT{font-size:14px}}`;
document.head.append(css);
let line=null; // what goal() last gave, so that hud() can tell whether the line on show is ours
// near: at home or not far from it. The steps before the signal are all about home, so they only show there
function goal(near=true){
  const s=on()&&now();
  // no hurry: a while after the signal came, the usual goals show while you are at home. It stays on the strip and the maps
  if(!s||!near&&(s.in<5||id=='pack')||id=='signal'&&shown>150&&home(60))return line=null;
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
  if(what=='met')met=true
}
// the piece that glows in the build list, and the short list it is in
const want=()=>{const w=on()&&now().want;return[].concat(typeof w=='function'?w():w||[])};
const wants=k=>want().includes(k);
const shelf=()=>{const w=want()[0];return w?Object.keys(TABS).find(k=>TABS[k].indexOf(w)>0):''};
// where to go, for the heading strip and the maps
const signal=()=>!on()?null:id=='signal'||id=='relic'?ship():id=='ruins'?ruins():null;

/* ---- saves: `gd` is only there while there are steps left ---- */
const dumpG=()=>on()?{gd:{s:id,c:cut}}:{};
function loadG(s){
  const g=G.story&&s.gd;
  id=g?(STEPS.find(q=>q.id==g.s)||STEPS[0]).id:'';
  cut=g&&g.c||0;
  moved=met=false;
  ride1=0;
  shown=wait=lost=nudge=hum=0;
  line=null
}
return{step,home,goal,paint,note,wants,shelf,signal,dump:dumpG,load:loadG,STEPS,get at(){return id}}
})();
