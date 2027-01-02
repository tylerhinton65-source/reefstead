/* ---------- Warmth, health, a night's sleep, first aid, and the bag that waits where you fell ----------
   Tyler, Dec 29 2026: more of a survival craft game, but "still pretty cozy, so not hardcore survival": a warmth meter, wetsuits, heaters
   in the base, a health bar without any violence, sleep that matters, kelp bandages, quicker hunger and thirst, and "they can pick it up from
   their death spot". Everything warns early, home is always warm and safe, and nothing is ever lost.
   CRAFT.mode   THE SWITCH for all the new survival rules. 'on': every new game has them. 'soon': only one started with ?craft in the
                address. 'off': the way back (Tyler, Dec 29 2026: "make sure we can go back"). Then every game plays by the old rules,
                also those that began with the new ones; their mark stays in the save, so 'on' brings the new rules back to them.
                G.craft says how a game plays. It is saved as `cr` and set at the top of load(). Ask that, never CRAFT.mode.
   CRAFT.day    how many seconds one day takes: 30 minutes, 15 of them light, or 7 in older games. Power, batteries and nights follow it (power.js)
   How cold a place is: level(p) gives 0 warm, 1 cool, 2 cold. Night adds NIGHT, close to home only NIGHTHOME. What your wetsuit can take
   (GEAR.warm, 0 to 2) is subtracted. What is left over is how fast you lose warmth.
     warm: the home reef, the way to the Greedy Magpie, Ember Ridge, the caves.  cool: the tall kelp, the sea round the carrier
     cold: deeper than DEEP, Atlantis, the Hanging Gardens, the Listening Ring
   WARM.temp       the water temperature by the meter, in °F, or null indoors. It is the same number of steps, written as degrees
   WARM.S          w warmth and h health, both 0 to 1, aid: how many bandages you carry
   WARM.meal(k)    hot soup: k of the bar at once. No other food warms you (Tyler, Jan 1 2027)
   WARM.frost()    0 to 1: how much ice there is round the edges of the screen (frost.js)
   WARM.hurt(k,why,red)   a bump, k of your health. red: how strong the edge of the screen flashes, 1 if left out. Nothing in older games, dev mode, a sub or indoors. `why` is said if it empties the bar
   WARM.bedtime()  it is night.  WARM.bed()  what a bed says: it works from 4 pm.  WARM.sleep(end)  a night's sleep, until morning. end(): what else happens when you wake
   WARM.drop()     leaves what you carry in a bag right here (survival.js calls it when you black out)
   Saved as `wm`: w, h, b (bandages), d the bags. */
const CRAFT={
  mode:'on',
  get on(){return CRAFT.mode=='on'||CRAFT.mode=='soon'&&/[?&]craft\b/.test(location.search)},
  of:s=>CRAFT.mode=='off'?0:s.cr||0, // the rules for a saved game
  get day(){return G.craft?1800:420}
};
const WARM=(()=>{
const TUNE={
  lose:180,       // seconds from full to empty in a storm for each step too cold, and in a room without a heater
  drain:2,        // everywhere else warmth goes this much faster, and faster still the colder it is (Tyler, Jan 1 2027: "Cold meter needs to
  steep:.15,      // drain maybe twice as fast", "As it gets colder, can warmth drain faster?"): `steep` more for each step
  fastest:60,     // but never quicker than this, from full to empty
  night:1.9,      // steps colder at night, far from home
  nighthome:1.35, // and within `near` metres of home: with the first wetsuit about four minutes, so a bed matters
  cool:1.3,       // how cold a cool place is. A bit more than the first wetsuit takes: about five minutes there
  ship:1.21,      // and round the carrier, which takes long to search: about seven minutes
  stale:300, faint:.3, // seconds the air in a base under 16% oxygen takes to empty your health, and where it stops
  bare:240,       // without a wetsuit even the home reef takes warmth, this slowly (seconds from full to empty), and only down to `floor`:
  floor:.45,      // it teaches the cold and never hurts (Tyler, Dec 31 2026: "get a little cold in the intro zone")
  near:45,
  heat:20,        // seconds from empty to full in a warm place: your boat, a heated base, a camp
  chilly:900,     // in a base with too few heaters: seconds from full to empty, but it stops long before that (share)
  sub:32,
  sea:120,        // outside, where your wetsuit is warm enough
  room:.6,        // a room without a heater keeps you between here by day
  roomnight:.3,   // and here at night
  hot:14,         // metres from a hot vent where the water is warm
  hotlava:10,     // and from the edge of lava
  vent:25,        // seconds from empty to full right beside one (Tyler, Jan 2 2027: "When i get to a lava vent it should warm up a bit around me")
  low:.3,         // first warning, once until you have been warm again (Tyler, Dec 31 2026)
  slow:.85,       // swimming speed while you are frozen through
  // health: seconds from full to empty when a bar is at zero
  cold:100,
  water:170,
  food:220,
  heal:300,       // seconds from empty to full when you are fine, and at home
  healhome:75,
  aid:.5,         // one first aid kit. In the code it is still `bandage`, which it was until Jan 2 2027
  most:3,         // kits you carry
  kelp:2,         // lengths of kelp for each
  wake:.5,        // health and warmth when you wake up after a blackout
  hungry:.15,     // what a night takes from food and water, never below `breakfast`
  breakfast:.3
};
const DEEP=[84,94],RING=70; // metres: where it gets cold on the way down, and how far round the Listening Ring
// what the player reads (Tyler, Dec 31 2026: "do we need a water temperature gauge somewhere?"): 80 °F at home by day, 67 one step colder and
// 58 two steps, then less and less. So the first wetsuit is good down to 67 and the second to 58, which their cards say (gear.js). Tyler, a
// day later: "i dont think 71 degrees would make me cold with a westuit"
const degrees=v=>Math.round(42+38*Math.exp(-.42*v));
const S={w:1,h:1,aid:0};
const on=()=>!!G.craft&&G.story;
const smooth=(a,b,v)=>ss(a,b,v);

/* ---- how cold it is ---- */
const caved=()=>!!(UNDER.deep||BELOW.deep||PAINTED.air||NOOKS.air);
/* 0 to 1: how hot the water is from a hot vent or lava close by. It takes that much off every cold, the night and storms too, and it
   warms you up quickly */
function hotAt(p){
  if(caved())return 0;
  let k=1-ss(0,TUNE.hotlava,FLATS.lava(p.x,p.z));
  for(const v of VENTS)k=Math.max(k,1-ss(TUNE.hot*.45,TUNE.hot,Math.hypot(v.x-p.x,v.z-p.z)));
  for(const v of EMBERLIFE.pools)k=Math.max(k,1-ss(0,TUNE.hotlava,Math.hypot(v.x-p.x,v.z-p.z)-v.r));
  return k
}
// a cave, or beside something hot: warm, whatever you wear
const snug=p=>caved()||hotAt(p)>.05;
// 0 to 2, without the night
function level(p){
  if(caved())return 0;
  const A=ATLANTIS.PLAN.at,r=TYPES.ring&&PLACES.sites.find(b=>b.t=='ring'),far=(x,z)=>Math.hypot(x-p.x,z-p.z);
  const cold=Math.max(smooth(...DEEP,62-p.y),1-smooth(230,330,far(A[0],A[1])),BABYLON.calm(p.x,p.z),r?1-smooth(RING*.7,RING,far(r.x,r.z)):0);
  const reg=WILDS.regionAt(p.x,p.z),kelp=reg&&reg.id=='kelp'?smooth(150,175,Math.hypot(p.x,p.z)):0;
  const cool=Math.max(kelp*TUNE.cool,CARRIER.calm(p.x,p.z)*(1-FLATS.calm(p.x,p.z))*TUNE.ship);
  return Math.max(cool,cold*2)*(1-hotAt(p))
}
const byHome=p=>{
  const b=podB();
  return!!b&&Math.hypot(b.x-p.x,b.z-p.z)<TUNE.near||feetL.some(q=>Math.hypot(q.x-p.x,q.z-p.z)<TUNE.near)
};
const night=p=>CLOCK.cold(city.time,day)*(UNDER.deep||BELOW.deep||PAINTED.air?0:byHome(p)?TUNE.nighthome:TUNE.night);
/* A heater with power is enough for WARMS rooms; corridors come free. With more rooms than that the whole base slowly gets chilly (Tyler,
   Dec 31 2026: "one for every 5 rooms or so and have PAM say the base is starting to get chilly", "have it drain slowly though in that
   situation"). It sinks to the share of the rooms the heaters can take, at the lowest CHILLY, so it is a nudge and never hurts.
   The big one is for four times as many and comes with the second landmark */
const WARMS={heater:5,heatbig:20},isHeat=t=>!!WARMS[t],CHILLY=.5;
const LINKS={hall:1,bridge:1,turn:1,ramp:1};
const roomsOf=h=>h.own.filter(m=>PIECES[m.t]&&!LINKS[PIECES[m.t].was||m.t]&&base.m.includes(m)).length;
const takes=L=>L.reduce((a,q)=>a+(WARMS[q.t]||0),0);
const burning=h=>h.own.filter(q=>isHeat(q.t)&&POWER.on(q));
const heated=h=>!!h&&burning(h).length>0;
const warmAt=p=>heated(POWER.baseAt(p));
// a base with heaters, but too few: how many rooms it has too many, for the bar at the top and the goal line
const lacking=h=>on()&&h&&heated(h)?Math.max(0,roomsOf(h)-takes(burning(h))):0;
// how warm you stay in there, 0 to 1
const share=h=>lacking(h)?Math.max(CHILLY,takes(burning(h))/roomsOf(h)):1;
const bigger=()=>!!COST.heatbig&&!TECH.no('heatbig');
const wants=n=>bigger()&&n>WARMS.heater?'heatbig':'heater';
const shortText=h=>{
  const n=lacking(h);
  return n?`This base is getting chilly. It needs ${wants(n)=='heatbig'?'a large':'another'} heater.`:''
};
function goal(cost){
  if(!on()||GUIDE.at)return null;
  const h=POWER.bases.find(h=>h.rooms&&lacking(h));
  if(!h)return null;
  const t=wants(lacking(h)),c=cost(t);
  return short(t)?c:[`Build ${t=='heater'?'another':'a large'} heater, your base is getting chilly`,c[1]]
}
const heaterText=q=>{
  if(!on()||!q.hb)return'';
  if(!POWER.on(q))return'It is off, because there is no power.';
  const R=roomsOf(q.hb),n=lacking(q.hb);
  return`Enough for ${WARMS[q.t]} rooms. ${n?`This base has ${R}, so it needs ${wants(n)=='heatbig'?'a large':'another'} heater.`:R==1?'Your room is warm.':`All ${R} rooms here are warm.`}`
};
// PAM says it when a base has grown past its heaters, and again only after that was put right. A power cut is not that
function chillyBase(h){
  const R=roomsOf(h);
  if(R<=takes(h.own))delete G.said.chillybase;
  else if(lacking(h)&&!G.said.chillybase)VOICE.say('chillybase')
}
// where you are: warm, sub, room or sea
function where(){
  if(D.in||D.camp||ride)return'warm';
  if(D.sub)return'sub';
  if(D.dry)return warmAt(D.p)?'warm':'room';
  return'sea'
}
let at='warm',hot=0,lvl=0,dark=0,over=0,blown=0,bare=false,cosy=1,wait=0,lit=0,chill=false,eve=false,temp=null; // over: how much colder it is than your wetsuit can take
function sense(){
  at=where();
  // from inside a sub you can read the water outside, but it doesn't cool you
  const wet=at=='sea'||at=='sub';
  hot=wet?hotAt(D.p):0;
  const l=wet?level(D.p):0,w=wet&&!(UNDER.deep||BELOW.deep||PAINTED.air)?WEATHER.cold(byHome(D.p))*(1-hot):0,n=wet?night(D.p)*(1-hot)+w:0;
  blown=w;
  temp=wet?Math.round(degrees(l+n)+16*hot):null;
  lvl=at=='sea'?l:0;
  dark=at=='sea'?n:0;
  over=at=='sea'?Math.max(0,lvl+dark-GEAR.warm()):0;
  if(over<.08)over=0;
  bare=at=='sea'&&!over&&!GEAR.warm()&&!snug(D.p);
  // indoors: how warm this base can keep you
  const h=D.dry&&!D.in&&!D.sub&&!D.camp?POWER.baseAt(D.p):null;
  cosy=at=='warm'&&h?share(h):1;
  if(on()&&h&&!G.dev&&!G.out)chillyBase(h);
  // the heaters went off because the power is gone
  const L=base.it.filter(q=>isHeat(q.t)),run=L.filter(q=>POWER.on(q)).length;
  if(on()&&lit>0&&L.length>=lit&&!run&&!G.out)VOICE.say('heatoff');
  lit=run
}
/* how much warmth a second takes. The cold of a storm was set on its own (three minutes in the first wetsuit), so it keeps the plain rate:
   whichever takes more counts, never both */
function chilling(){
  const calm=Math.max(0,over-blown);
  return Math.max(over/TUNE.lose*(blown?1:0),Math.min(1/TUNE.fastest,calm*TUNE.drain*(1+TUNE.steep*calm)/TUNE.lose))
}
// 0 to 1: how close a running heater is, to hear it
const heat=()=>base.it.reduce((v,q)=>isHeat(q.t)&&POWER.on(q)?Math.max(v,1-Math.hypot(q.x-cam.position.x,q.y+.5-cam.position.y,q.z-cam.position.z)/8):v,0);
// tonight will be too cold here for what you wear, and you are out in it
const nightly=()=>on()&&where()=='sea'&&level(D.p)+(byHome(D.p)?TUNE.nighthome:TUNE.night)*(1-hotAt(D.p))-GEAR.warm()>.3;
const toward=(v,to,s)=>v<to?Math.min(to,v+s):Math.max(to,v-s);

/* ---- every frame, from survive() ---- */
let told={},hush=0,flash=0;
// a warning: PAM says her line for it (js/lines.js), and when she can't, the words come up on the screen
const tell=(k,s,secs=90,pam='',snd='')=>{
  if(told[k]>0||hush>0)return false;
  told[k]=secs;
  hush=6;
  if(snd)SOUND.play(snd);else SOUND.warn();
  if(!pam||!VOICE.say(pam))say(s);
  return true
};
function cold(k,s,pam,spot){
  const once='told'+k+spot;
  if(!G.said[once]){
    if(tell(k,s,1e6,pam+(k=='zero'?camped()?'camp':lava()?'lava':'':spot),'cold'))G.said[once]=1
  }else if(!(told[k]>0)){
    told[k]=1e6;
    SOUND.play('cold')
  }
}
function step(dt){
  show2(dt);
  flash=Math.max(0,flash-dt*1.4);
  if(!on()||menuUp)return;
  if((wait-=dt)<=0){wait=.4;sense();lift()}
  if(G.dev){S.w=S.h=1;return}
  hush-=dt;
  for(const k in told)told[k]-=dt;
  // warmth
  if(at=='warm'&&S.w>cosy)S.w=Math.max(cosy,S.w-dt/TUNE.chilly);
  else if(at=='warm'||at=='sub')S.w=toward(S.w,cosy,dt/(at=='sub'?TUNE.sub:TUNE.heat));
  else if(at=='room')S.w=toward(S.w,mix(TUNE.room,TUNE.roomnight,CLOCK.cold(city.time,day)),dt/TUNE.lose);
  else if(over)S.w=Math.max(0,S.w-dt*chilling());
  else if(bare&&S.w>TUNE.floor)S.w=Math.max(TUNE.floor,S.w-dt/TUNE.bare);
  else S.w=Math.min(bare?TUNE.floor:1,S.w+dt*mix(1/TUNE.sea,1/TUNE.vent,hot));
  // health
  const N=NEEDS.S,safe=at!='sea'&&at!='sub',bad=safe?0:(S.w<=0?1/TUNE.cold:0)+(N.water<=0?1/TUNE.water:0)+(N.food<=0?1/TUNE.food:0);
  if(bad)S.h-=dt*bad;
  else if(SUPPORT.breathing==2)S.h=Math.max(Math.min(S.h,TUNE.faint),S.h-dt/TUNE.stale); // bad air makes you weak, it never knocks you out
  else if(S.w>.25&&Math.min(N.food,N.water)>.05)S.h=Math.min(1,S.h+dt/(safe?TUNE.healhome:TUNE.heal));
  words();
  if(S.h<=0){
    S.h=0;
    blackout(`${S.w<=0?'The cold was too much for you.':N.water<=0?'You were too thirsty to go on.':'You were too hungry to go on.'} ${reeled()}`)
  }
}
const suits=()=>GEAR.warm();
function words(){
  if(chill&&S.w>.45&&at!='sea'){
    chill=false;
    SOUND.play('warm');
    VOICE.say('warmed')
  }
  const now=city.time>.68&&city.time<.8;
  if(now&&!eve&&at=='sea')SOUND.play('dusk');
  // one word about the night in a whole game, before the first sunset and wherever you are (Tyler, Dec 31 2026)
  if(!G.said.dusk&&city.time>.635&&city.time<.72&&VOICE.say('dusk'))told.dusk=500;
  eve=now;
  if(S.w>.6)told.low=told.zero=0;
  if(at!='sea')return;
  if(S.w<TUNE.low&&over)chill=true;
  // what the meter is for, once in a game. In the tutorial `goalfins2` says it, once you have gathered and have your builder: never two things to do at once
  if(bare&&S.w<.8&&!G.said.chilly&&GUIDE.reached('room'))VOICE.say('chilly');
  /* Each of these once in a game (Tyler, Jan 2 2027: "no need to pop up the warning at the bottom that says im freezing and what to do again").
     After that the ice, the meter and a shiver tell you */
  const spot=camped()?'camp':lava()?'lava':'';
  if(S.w<=0)return void cold('zero',`You're freezing, and it hurts your health. ${way()}`,'colder','');
  if(S.w<TUNE.low&&over)return void cold('low',`You're getting very cold. ${way()}`,'cold',spot);
  // a word before it goes wrong: evening far from home, or water your wetsuit is not made for
  // not once you are past the Magpie: by then you know (Tyler, Jan 2 2027)
  if(!POWER.yours()&&city.time>.655&&city.time<.8&&suits()<1.5&&!byHome(D.p))return void tell('dusk','Night is coming, and the sea gets cold. Time to swim home to bed',500);
  const kind=lvl>1.4?'cold':'cool';
  if(lvl-suits()>.2&&over&&!G.said['zone'+kind]&&tell(kind,
    suits()&&lvl-suits()<=.6?'It\'s colder here, even in a wetsuit. Keep an eye on your warmth':
    suits()?'This water is too cold for your wetsuit. Don\'t stay long':
    lvl>1.4?'The water is icy here. You need a good wetsuit for this place':'The water is colder here. A wetsuit from the workshop would keep you warm',400,'coldzone'))G.said['zone'+kind]=1
}
// a camp you set up close by is the quickest way to warm up
const camped=()=>CAMP.b&&Math.hypot(CAMP.b.x-D.p.x,CAMP.b.z-D.p.z)<180;
/* At the carrier the next wetsuit doesn't exist yet (Tyler, Jan 2 2027: "I vote the next upgraded wetsuit happens after the carrier"), so there
   the warm water over the lava of Hearth Hollow is the place to go and come back from. It starts about 120 m from her */
const LAVA=FLATS.L[0];
const lava=()=>CARRIER.calm(D.p.x,D.p.z)>.1&&Math.hypot(LAVA.x-D.p.x,LAVA.z-D.p.z)<330;
const way=()=>camped()?'Your camp will warm you up':
  lava()?'The water over the lava is warm'+LEAKS.way(LAVA.x,LAVA.z):
  fleet.length?`Your sub, your ${podWord()} or a heated room will warm you up`:`Your ${podWord()} or a heated room will warm you up`;
// how fast you swim (NEEDS.slow)
const pace=()=>!on()||G.dev?1:S.w<=0?TUNE.slow:1;
function meal(k){
  if(!on())return;
  S.w=Math.min(1,S.w+k);
  show()
}
function hurt(k,why,red=1){
  if(!on()||G.dev||G.out||!D.on||D.in||D.dry||D.sub||D.camp||ride||FILM.on)return false;
  S.h-=k;
  flash=red;
  if(S.h<=0){
    S.h=0;
    blackout(`${why||'That knocked the wind out of you.'} ${reeled()}`)
  }else if(S.h<.35)tell('hurt',S.aid?'You\'re hurt. Use a first aid kit from your quick slots':'You\'re hurt. Rest at home, or make first aid kits from kelp at a first aid station',30,'hurt');
  show();
  return true
}
// the red edge of the screen: a bump, or little health left
const red=()=>on()&&!G.dev?Math.max(flash*1.25,clamp((.3-S.h)/.3,0,1)*.6):0;

// ice round the edges: from the first warning on, and all of it when you are frozen through (Tyler, Jan 1 2027)
const frost=()=>on()&&!G.dev&&at!='warm'&&(S.w>.5||(FROST.warmup(),1))?clamp((TUNE.low+.005-S.w)/TUNE.low,0,1):0;

/* ---- first aid ---- */
function bandage(){
  if(!S.aid)return say(`You have no first aid kits. A first aid station makes them, ${TUNE.kelp} kelp each`),false;
  if(S.h>.97)return say('You\'re not hurt.'),false;
  S.aid--;
  S.h=Math.min(1,S.h+TUNE.aid);
  SOUND.play('bandage');
  got('You used a first aid kit');
  show();
  save();
  return true
}
// how many you can make right now, and making them. The menu of the station is in firstaid.js
const can=()=>G.dev?TUNE.most-S.aid:Math.max(0,Math.min(TUNE.most-S.aid,Math.floor(GEAR.S.kelp/TUNE.kelp)));
function roll(n){
  n=Math.min(n,can());
  if(n<1)return 0;
  if(!G.dev)GEAR.S.kelp-=n*TUNE.kelp;
  S.aid+=n;
  SOUND.play('stored');
  say(`You made ${n} first aid kit${n>1?'s':''}. Each one is half a health bar.`);
  resHud();
  show();
  save();
  return n
}
// the station makes you well again, for free. True if you needed it
function patch(){
  if(S.h>=.97)return false;
  S.h=1;
  SOUND.pick();
  say('Patched up, good as new.');
  GUIDE.note('aid');
  show();
  save();
  return true
}
ITEMS.heater.text=ITEMS.heatbig.text=q=>heaterText(q);
// what it can do for you right now. Without kelp nothing seemed to happen (Tyler, Dec 31 2026: "I cant use the first aid station, can i make
// bandages there?")
ITEMS.aid.verb=()=>{
  if(!D.dry)return'';
  if(!on())return'First aid';
  if(S.h<.97)return'Get patched up';
  return can()?'Make first aid kits':S.aid>=TUNE.most?`First aid, you carry ${TUNE.most} kits`:`First aid kits take ${TUNE.kelp} kelp, you have ${Math.floor(GEAR.S.kelp)}`
};

/* ---- a night's sleep ---- */
const MORNING=.3;
const SUNSET=.68,AFTERNOON=.585; // 7 pm and 4 pm on the clock
const bedtime=()=>city.time>SUNSET||city.time<.24;
/* You can go to bed from 4 pm, so you can skip to the next day when you want to get somewhere (Tyler, Jan 1 2027: "Lets make it so you cant go
   to bed before say 7pm? Or should we let people so they can get onto the next day"). The hours before sunset cost the food and water they
   would have cost at home, and nobody sleeps through a storm: a storm is never skipped */
const sleepy=()=>city.time>=AFTERNOON||city.time<.24;
const stormy=()=>{const w=WEATHER.S;return w.phase=='warn'?WEATHER.TUNE.warn-w.t+WEATHER.TUNE.blow:w.phase=='blow'?WEATHER.TUNE.blow-w.t:0}; // seconds
const bed=()=>!G.craft?'Sleep':stormy()?'Too stormy to sleep':sleepy()?'Sleep until morning':'You can sleep from 4 pm';
const cost=k=>TUNE.hungry+(city.time<.24?0:Math.max(0,SUNSET-city.time))*CRAFT.day*NEEDS.tune('indoors')/NEEDS.tune(k);
const untilMorning=()=>((MORNING-city.time)%1+1)%1*CRAFT.day;
/* When the power of the base you sleep in runs out, you wake up (Tyler, Jan 2 2027: "i think it should wake you up when the power runs out!").
   After how many seconds that is, or nothing when it lasts until morning */
function outage(h){
  const g=h&&h.g;
  if(!g||!g.on)return 0;
  const all=untilMorning(),n=POWER.skip(all,true).get(g);
  return n&&n<all?n:0
}
function sleep(end,q){
  if(G.out||NAP.on)return false;
  if(!sleepy()){say('You\'re not tired yet. You can go to bed from 4 pm.');return false}
  if(stormy()){
    const m=Math.ceil(stormy()/60);
    say(`Nobody sleeps through a storm like this. It passes in about ${m} minute${m>1?'s':''}.`);
    return false
  }
  const dry=D.dry&&!D.in&&!D.camp&&!D.sub,h=dry&&POWER.baseAt(D.p),heat=dry&&warmAt(D.p);
  const woken=outage(h),secs=woken||untilMorning(),then=(city.time+secs/CRAFT.day)%1;
  G.out=2; // nothing can happen to you in bed
  NAP.sleep(q,()=>{
    if(G.out!=2)return;
    G.out=0;
    // it was warm until the power went, so a night cut short does you no harm
    const part=secs/untilMorning(),eats={food:cost('food')*part,water:cost('water')*part},warm=!dry||heat;
    POWER.skip(secs);
    city.time=then;
    jump=null;
    grow(secs);
    MINES.skip(secs);
    WEATHER.skip(secs);
    CARGO.skip(secs);
    GOODS.skip(secs);
    if(typeof WATER!='undefined'&&WATER.skip)WATER.skip(secs);
    if(typeof TRAPS!='undefined'&&TRAPS.skip)TRAPS.skip(secs);
    for(const L of[ores.L,NEEDS.grapes])for(const o of L)if(o.back>0)o.back-=secs;
    NEEDS.draw(); // sea grapes that grew back overnight
    if(end)end();
    const N=NEEDS.S;
    for(const k of['food','water'])N[k]=Math.min(N[k],Math.max(TUNE.breakfast,N[k]-eats[k]));
    S.h=warm?1:Math.max(S.h,.7);
    S.w=warm?1:woken?Math.min(S.w,.6):.3;
    G.air=Math.max(G.air,airMax());
    // a good night needs no word (Tyler, Jan 2 2027)
    if(woken)holdSay(`It's ${CLOCK.text(then)}. The power ran out, and that woke you up. More batteries would help.`);
    else if(!warm)holdSay(h&&h.own.some(q=>isHeat(q.t))?'The heater had no power, so it was a cold night and you slept badly. More batteries would help.':
      'It was a cold night, so you slept badly. A heater would help.');
    GUIDE.note('slept');
    show();
    save()
  },[city.time,then]);
  return true
}

/* ---- the bag that waits where you fell: far materials, food, bottles and bandages. Kelp is in your stores since
   Jan 2 2027, so it stays; a bag from before still gives it back ---- */
const MERGE=20;
let bags=[]; // {id,x,y,z,k kelp,a bandages,f food,c far materials,g its model}
let next=1,made=null,left=false; // left: something was dropped by the last blackout
const any=b=>!!(b.k||b.a||b.f||b.c);
const carries=()=>on()&&!G.dev&&(S.aid>0||FOOD.carried()>0||FOOD.count('bottle')>0||CARRY.held()>0);
function model(){
  if(!made){const k=new Kit;WARMKIT.bag(k);made=bakeKit(k)}
  return build(made)
}
function put(b){
  b.id=b.id||next; // saved with the bag, because its mark on the screen goes by it
  next=Math.max(next,b.id+1);
  b.g=model();
  b.g.position.set(b.x,b.y,b.z);
  scene.add(b.g);
  bags.push(b);
  return b
}
const plus=(a,b)=>{const o={...a};for(const k in b)o[k]=(o[k]||0)+b[k];return o};
function drop(){
  if(on())SOUND.play('faint');
  if(!carries())return false;
  const p=D.p,n={k:0,a:S.aid,f:FOOD.drop(),c:CARRY.drop()};
  S.aid=0;
  const old=bags.find(b=>Math.hypot(b.x-p.x,b.y-p.y,b.z-p.z)<MERGE);
  if(old){
    old.k+=n.k;
    old.a+=n.a;
    if(n.f)old.f=old.f?{b:plus(old.f.b,n.f.b),w:old.f.w+n.f.w}:n.f;
    if(n.c)old.c=old.c?{b:plus(old.c.b,n.c.b),s:n.c.s}:n.c
  }else{
    // it floats where you were, and never sinks into the ground. In the caves the ground is somewhere else
    const cave=UNDER.deep||BELOW.deep,y=cave?p.y:clamp(p.y,H(p.x,p.z)+1.1,58);
    const b=put({x:+p.x.toFixed(1),y:+y.toFixed(1),z:+p.z.toFixed(1),...n});
    PINS.show('bag:'+b.id)
  }
  left=true;
  resHud();
  return true
}
function gone(b){
  scene.remove(b.g);
  bags=bags.filter(q=>q!=b);
}
function take(b){
  GEAR.S.kelp+=b.k||0;
  S.aid+=b.a||0;
  if(b.f)FOOD.back(b.f);
  b.k=b.a=0;
  b.f=null;
  b.c=b.c?CARRY.back(b.c):null;
  SOUND.play('mybag');
  if(any(b))say('You can\'t carry it all. The rest waits here for you');
  else{
    gone(b);
    got('You have your things back');
    VOICE.say('gotback')
  }
  resHud();
  show();
  save()
}
NEAR.L.push(()=>{
  let q=null;
  for(const b of bags){
    const v=NEAR.score(b.x,b.y,b.z,5);
    if(v>0&&(!q||v>q.v))q={v:v+.1,n:'Pick up your things',f:()=>take(b)}
  }
  return q
});
// they bob on their line, and are only drawn when you are not too far away
function lift(){for(const b of bags)b.g.visible=Math.hypot(b.x-cam.position.x,b.z-cam.position.z)<150}
function bob(t){for(const b of bags)if(b.g.visible){b.g.position.y=b.y+Math.sin(t*.9+b.x)*.09;b.g.rotation.y=Math.sin(t*.4+b.z)*.35}}
const marks=()=>bags.map(b=>({id:'bag:'+b.id,x:b.x,y:b.y,z:b.z}));

/* ---- the two cells in the top bar ---- */
const cells={};
for(const[k,n]of[['health','Health'],['warmth','Warmth']]){
  const e=cells[k]=document.createElement('section');
  e.innerHTML=`<b>${n}</b><span></span><i></i><small></small>`;
  e.className=k;
  e.style.display='none'
}
// the number, and the water's temperature beside it
cells.warmth.children[1].innerHTML='<q></q><em></em>';
$('me').querySelector('.air').after(cells.health,cells.warmth);
const text=(e,s)=>{if(e.textContent!=s)e.textContent=s};
function show(){
  const v=on();
  for(const k in cells){const d=v?'':'none';if(cells[k].style.display!=d)cells[k].style.display=d}
  $('me').classList.toggle('five',v);
  if(!v)return;
  const set=(k,x,l,note)=>{
    const e=cells[k],[,n,,s]=e.children,c=k+' l'+l;
    if(e.className!=c)e.className=c;
    text(n.querySelector('q')||n,Math.round(x*100)+'%');
    dial(e,x);
    text(s,note)
  };
  set('health',S.h,S.h<.15?3:S.h<.3?2:S.h<.5?1:0,S.aid?S.aid==1?'1 aid kit':S.aid+' aid kits':'');
  set('warmth',S.w,S.w<=0?3:S.w<TUNE.low?2:S.w<.5&&over?1:0,
    at=='sea'?over>1.2?'Very cold here':bare?'A bit chilly':over?dark>lvl?WEATHER.k>.3?'Cold storm':'Cold night':'Cold water':S.w<.99?hot>.3?'The heat warms you':'Warming up':'Warm':
    at=='room'?'No heater here':cosy<1?'A bit chilly':S.w<.99?'Warming up':'Nice and warm');
  const t=cells.warmth.querySelector('em');
  text(t,temp==null?'':temp+'°F');
  t.title=temp==null?'':'Water temperature';
  t.className=over?'cold':''
}
let draw=0;
function show2(dt){
  bob(U.uT.value);
  if((draw-=dt)>0)return;
  draw=.4;
  show()
}
// what goes before every other goal
function urgent(){
  if(!on()||G.dev)return null;
  if(S.h<.3)return[S.aid?'You\'re hurt. Use a first aid kit':`You're hurt. Rest at home${base.it.some(q=>q.t=='aid')?', or go to your first aid station':''}`,S.h*100];
  // past the Magpie you know what to do about it, so it never hides what you came for (Tyler, Jan 2 2027)
  if(S.w<TUNE.low&&at=='sea'&&!POWER.yours())return[way(),S.w*100];
  return null
}

/* ---- saves ---- */
const r2=v=>+v.toFixed(2);
let kept=null; // with the switch off: what this game had, for when it goes back on
const dump=()=>kept||(G.craft?{cr:G.craft,wm:{w:r2(S.w),h:r2(S.h),b:S.aid,
  d:bags.map(({id,x,y,z,k,a,f,c})=>({id,x,y,z,k,a,f,c}))}}:{});
function load(s){
  const q=s.wm||{};
  while(bags.length)gone(bags[0]);
  next=1;
  Object.assign(S,{w:q.w??1,h:q.h??1,aid:q.b||0,meal:q.c||0});
  if(S.h<=0)S.h=TUNE.wake;
  told={};
  hush=flash=lit=0;
  left=chill=false;
  wait=draw=0;
  kept=s.cr&&!G.craft?{cr:s.cr,wm:{...q,d:[]}}:null;
  // the old rules know no bags: what is in them comes home
  if(kept)for(const b of q.d||[]){
    GEAR.S.kelp+=b.k||0;
    kept.wm.b=(kept.wm.b||0)+(b.a||0);
    if(b.f)FOOD.back(b.f);
    for(const k in b.c?b.c.b:{})HAUL.earn(k,b.c.b[k])
  }
  if(G.craft)for(const b of q.d||[])put({...b});
  sense();
  show()
}
// after a blackout
function wake(){
  if(!on())return;
  S.h=Math.max(S.h,TUNE.wake);
  S.w=Math.max(S.w,TUNE.wake);
  for(const k of['food','water'])NEEDS.S[k]=Math.max(NEEDS.S[k],TUNE.breakfast);
  VOICE.say(left?'dropped':'fainted');
  left=chill=false;
  sense();
  show()
}
return{TUNE,S,sense,level,meal,hurt,red,frost,pace,step,bandage,bedtime,bed,sleep,can,patch,roll,drop,carries,take,marks,urgent,wake,heated,heat,isHeat,goal,shortText,heaterText,nightly,show,dump,load,
  get on(){return on()},get bags(){return bags},get at(){return at},get temp(){return temp},get over(){return over}}
})();
