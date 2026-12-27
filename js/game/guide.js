/* ---------- The first ten minutes: one goal at a time, from the boat to the first landmark ----------
   Only for games started since this was added (`gd` in START_STORY): older saves have no `gd` and are never pushed through it.
   It fills the goal line that was always there. A leak, trouble, hunger and thirst still go first (storyGoal in survival.js),
   and when the last step is done the usual goals take over.
   A step is done when `done` says so, however the player got there, so doing things in another order skips steps and nothing is
   ever locked. `wait` is for a step that is only good to know: it passes by itself after that many seconds on show.
   say: what to do. tip: a smaller line below it. want: the piece in the build list that glows. k: how far along, 0 to 1. */
const GUIDE=(()=>{
const CHAPTERS=['On the boat','Your first room','Power, air and water','Company','A strange signal'];
const CUT=6;      // pieces to cut loose by hand before the first room
const CLOSE=75;   // this near the ship you have found it
let id='',cut=0,moved=false,met=false,shown=0,wait=0,lost=0,nudge=0,hum=0,ride1=0;

const press=t=>D.menu?`Pick ${t}, the one that glows`:coarse?`Tap Builder and pick ${t}`:`Press ${TOOLBAR.builderKey()} for your builder and pick ${t}`;
const ship=()=>PLACES.sites.find(b=>b.t=='galleon');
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
const settled=()=>COLONY.here||COLONY.ready();
// air and water: colony.js knows what is missing, also when a machine stands too far from the rooms to share their power
const needs=t=>{
  if(!lit())return'Your base has no power. Add a turbine or a battery close to it';
  if(has(t)){const g=COLONY.soon(null,true);if(g)return g[0]}
  return make(t,press(t=='oxygen'?'the oxygen generator':'the water filter'))
};

// at home, or this close to it
const home=d=>D.in||D.dry||[...feetL,...(podB()?[podB()]:[])].some(q=>far(q)<d);

const STEPS=[
  {id:'deck',in:0,done:()=>!D.boat||D.deck||!!G.kit,
    say:()=>'Go up the steps to the deck',tip:()=>'Have a look round first. It\'s your boat, and nothing here is in a hurry.'},
  {id:'crate',in:0,done:()=>!!G.kit||base.m.length>0||!D.boat&&cut>=CUT,
    say:()=>D.boat?'Open the supply crate at the back of the deck':'Climb back aboard and open the supply crate',
    tip:()=>'It holds enough for a first room, a turbine and an oxygen generator.'},
  {id:'dive',in:0,done:()=>!D.boat,
    say:()=>'Dive in from the back of the boat',tip:()=>'A line of lamps leads down to the reef.'},

  {id:'cut',in:1,done:()=>cut>=CUT||base.m.length>0,k:()=>cut/CUT,
    say:()=>`Cut some iron, sand or copper loose: ${Math.min(cut,CUT)} of ${CUT}`,
    tip:()=>rocks()+'. It all goes straight into your stores.'},
  {id:'room',in:1,want:'roomS',done:()=>base.m.length>0,
    say:()=>make('roomS',press('the Small room')),
    tip:()=>short('roomS')?rocks()+'.':`Aim at open sand and ${coarse?'tap Place':'click'}. You can move it later, so any spot will do.`},
  {id:'door',in:1,want:'hatch',done:()=>base.m.length>0&&!FIX.sealed().length,
    say:()=>'Your room needs a door. '+press('the Hatch'),
    tip:()=>`Then ${coarse?'look at':'click'} the wall where you want it. Doors are free.`},
  {id:'inside',in:1,done:()=>!!D.dry||lit()||COLONY.here,
    say:()=>coarse?'Swim to your new door and tap Go inside':'Go inside: aim at your new door and press E',
    tip:()=>'You can breathe in there.'},

  {id:'power',in:2,want:'turbine',done:lit,
    say:()=>city.b.some(b=>POWER.isGen(b.t))?'Your turbine is too far from your room, or too weak. Move it closer':
      make('turbine',(D.dry?'Swim outside. ':'')+press('the turbine')),
    tip:()=>short('turbine')?rocks()+'.':'Put it on the sea floor near your room. The card shows how much power each spot gives.'},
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
  {id:'hello',in:3,done:()=>met,wait:75,
    say:()=>coarse?'Say hello: go up to one of your people and tap Talk':'Say hello: aim at one of your people and press E',
    tip:()=>`They find work by themselves. ${coarse?'The people button':'T'} lets you choose who does what.`},

  {id:'signal',in:4,done:()=>MAGPIE.got()||far(ship())<CLOSE,k:()=>1-far(ship())/600,
    say:()=>'Follow the strange signal'+LEAKS.way(ship().x,ship().z),
    tip:()=>'It is the purple mark on your heading strip and your maps. Come up to the surface for air whenever you like.'},
  {id:'relic',in:4,done:()=>MAGPIE.got(),
    say:()=>'Something in this ship is humming. Find it'+(shown>100?LEAKS.way(relic().x,relic().z):''),
    tip:()=>shown>45?'A captain keeps the best things close. Try the cabin at the back, behind the big windows.':'Swim in through the hole in her side. The hum gets louder as you get closer.'},
  {id:'home',in:4,done:()=>MAGPIE.got()&&!MAGPIE.carrying(),
    say:()=>MAGPIE.goal()?MAGPIE.goal()[0]+(D.boat?'':LEAKS.way(SHIP.b?SHIP.b.x:0,SHIP.b?SHIP.b.z:0)):'Take the relic home',
    tip:()=>'Whatever it is, it is not pirate work.'}
];
const now=()=>STEPS.find(s=>s.id==id);
const on=()=>G.story&&!!id;

function enter(s){
  shown=0;
  if(s.id=='move')VOICE.say('moveit');
  if(s.id=='signal'){
    hum=0;
    VOICE.say('signal')
  }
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
  if(!s||!near&&s.in<4||id=='signal'&&shown>150&&home(60))return line=null;
  const L=STEPS.filter(q=>q.in==s.in),n=L.indexOf(s),k=s.k?clamp(s.k(),0,1):0;
  return line=[s.say(),(n+k)/L.length*100]
}
function paint(q){
  const s=q&&q==line&&now();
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
const want=()=>on()&&now().want||'';
const shelf=()=>{const w=want();return w?Object.keys(TABS).find(k=>TABS[k].indexOf(w)>0):''};
// where the signal comes from, for the heading strip and the maps
const signal=()=>on()&&(id=='signal'||id=='relic')?ship():null;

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
return{step,home,goal,paint,note,want,shelf,signal,dump:dumpG,load:loadG,STEPS,get at(){return id}}
})();
