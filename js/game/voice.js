/* ---------- PAM, the base computer: a dry voice that greets you, warns you and now and then says something ----------
   What it says is in js/lines.js. This file watches the game and decides when, so other files need no hooks for it.
   VOICE.say(name)  says a line from LINES[name], unless something more important is being said or it is too soon.
   WHEN gives each occasion a rank (3, danger, cuts in, 2 waits its turn, 1 is small talk and only comes after a quiet spell)
   and how many seconds must pass before the same occasion is mentioned again. A new occasion without a row is rank 2.
   Every line is recorded in voice/, one small file each (tools/record-voice.py). A line without a recording is said by the
   voice built into the computer. Both work offline. The words always show on screen as well.
   Three settings in the pause menu: on, words only, off. Kept per device under `reefstead-voice`, not in saves. */
const VOICE=(()=>{
const QUIET=50; // seconds between small talk
const WHEN={
  air60:[3,60],airlast:[3,40],airend:[3,40],leak:[3,60],seam:[3,60],patched:[2,60],mended:[2,60],battery:[3,200],
  fusewarn:[3,60],fuse:[3,60],currentwarn:[3,60],stormwarn:[3,60],storm:[3,60],stormout:[3,60],stormpower:[3,60],stormover:[2,60],stormfind:[2,60],air:[3,60],blackout:[3,5],nopower:[3,600],
  thirsty:[2,300],waterlow:[2,300],hungry:[2,300],thin:[2,900],nofood:[2,900],power:[2,60],
  hungrybread:[2,300],hungrygrapes:[2,300],map:[2,60],maptouch:[2,60],waypoint:[2,60],waypointtouch:[2,60],coldzone:[2,60],
  subdeep:[3,60],start:[2,60],startboat:[2,60],nightdive:[2,60],colonists:[2,60],alive:[2,60],
  movein:[2,60],moveintouch:[2,60],join:[2,60],train:[1,1200],station:[2,300],dock:[2,300],
  mine:[2,240],sub:[2,60],whale:[1,900],ripe:[1,900],
  chilly:[2,60],cold:[2,240],colder:[3,90],coldcamp:[2,240],coldercamp:[3,90],coldlava:[2,240],colderlava:[3,90],warmed:[2,600],dusk:[2,300],shark:[3,45],sharkbump:[3,30],trapfull:[2,240],
  pony:[3,60],heatoff:[2,600],chillybase:[2,600],hurt:[2,300],fainted:[2,5],dropped:[2,5],gotback:[2,30],
  signal:[2,60],signalhum:[2,60],moveit:[2,60],relic:[2,5],relichome:[3,5],atlantisrises:[4,5],
  oldplace:[2,60],oldplacealone:[2,60],planfound:[2,60],
  iron:[2,60],enter:[2,60],long:[2,60],night:[2,200],gasp:[2,60],dark:[2,120],pod:[2,240],boat:[2,240],idle:[1,200]
};
// jokes and remarks nobody needs. They share one rest between them, all other lines come when they are needed
// (Tyler, Dec 27 2026: "only make a joke every 20 min orr so", and a few hours later "talk way less often for random stuff"). The same kind also skips a turn, so they take turns
const REST=45*60;
const JOKES=new Set(['enter','long','night','gasp','dark','pod','boat','idle','ripe','mine','sub',
  'station','train','dock','join','patched','mended','power']);
// said once in a whole game. G.said remembers it in the save
const ONCE={chilly:1,dusk:1,whale:1,iron:1,mine:1,sub:1,station:1,train:1,dock:1,ripe:1,join:1,start:1,startboat:1,nightdive:1,
  map:1,maptouch:1,waypoint:1,waypointtouch:1,coldzone:1,chillybase:1,movein:1,moveintouch:1};
const BREATH=()=>GUIDE.early?.35:1.5; // seconds of quiet between two lines. On the boat, before the first dive, one follows the other quickly (Tyler, Dec 31 2026)
const AFTER=30; // and how long jokes stay away after a step of the tutorial
const LESSON=/^(goal|signal|moveit)/;
const PATIENT=/^(windows$|minesalso$|minewire$|company$|athome$|silkhome$|alive$|relic$|parts|heatoff$|chillybase$)/; // these wait as long as it takes, one after the other
const NAMES={on:'on',text:'words only',off:'off'},KEY='reefstead-voice';
let mode='on',now=0,free=0,lastTalk=-99,lastJoke=-REST,queue=null,lesson=null,lastLesson=-99,greet=null,bags={},told={},was=null,game=null,rank=0,speaking=null,later=[],cur='';
try{const v=localStorage.getItem(KEY);if(NAMES[v])mode=v}catch(e){}

/* ---- the words on screen ---- */
const el=document.createElement('div');
el.id='vox';
el.className='metal small';
el.setAttribute('role','status');
el.hidden=true;
el.innerHTML='<b>PAM</b><span></span>';
$('msg').before(el);

/* ---- the voice ---- */
const synth=window.speechSynthesis;
// a voice that is on this computer, so it works offline. The British ones have the driest delivery
function pickVoice(){
  const L=synth.getVoices().filter(v=>/^en/i.test(v.lang)),home=L.filter(v=>v.localService),A=home.length?home:L;
  for(const n of[/george/i,/hazel|susan/i,/daniel/i,/en[-_]GB/i,/zira/i,/samantha/i]){
    const v=A.find(v=>n.test(v.name)||n.test(v.lang));
    if(v)return v
  }
  return A[0]||null
}
if(synth)synth.getVoices(); // the list fills in a moment after it is first asked for
function done(u){
  if(u!=speaking)return;
  speaking=null;
  SOUND.duck(false)
}
// the recording of a line: the same sum as name() in tools/record-voice.py
function clip(text){
  let h=7;
  for(let i=0;i<text.length;i++)h=(h*31+text.charCodeAt(i))%4294967296;
  return'voice/'+h.toString(16).padStart(8,'0')+'.mp3'
}
let player=null,held=false; // held: the game is paused, and she waits with it
function talk(text,other){ // other: somebody else speaks, so no chime of the base computer first
  if(mode!='on'||!SOUND.on)return;
  still();
  const u=speaking={text}; // whoever speaks now. Anything that finishes later than the next line is ignored
  const a=player=player||new Audio;
  let failed=false;
  const plain=()=>{if(speaking==u&&!failed){failed=true;builtin(u)}};
  a.onended=()=>done(u);
  a.onerror=plain;
  a.volume=1;
  // the next line waits until this one is really over, however slowly she says it
  a.onloadedmetadata=()=>{if(speaking==u&&a.duration<60)free=Math.max(free,now+.42+a.duration+BREATH())};
  a.src=clip(text);
  SOUND.duck(true);
  if(!other)SOUND.play('comm');
  u.go=()=>{
    if(speaking!=u||held||failed)return;
    const p=a.play();
    if(p)p.catch(()=>{if(!held)plain()}) // a pause right at the start is no reason for the other voice
  };
  setTimeout(()=>{u.on=true;u.go()},other?60:420) // after the chime
}
// a pause stops her in the middle of a word, and she goes on from there (Tyler, Dec 30 2026: "it stopped the good morning im pam message")
function hold(h){
  if(h==held)return;
  held=h;
  const u=speaking;
  if(!u)return;
  if(h){
    if(player)player.pause();
    if(u.s)synth.pause()
  }else if(game!=SAVES.cur)hush(); // another game was opened meanwhile
  else if(u.s)synth.resume();
  else if(u.on)u.go()
}
function builtin(u){
  const v=synth&&pickVoice();
  if(!v)return done(u);
  const s=new SpeechSynthesisUtterance(u.text);
  s.voice=v;
  s.lang=v.lang;
  s.pitch=.85;
  s.onend=s.onerror=()=>done(u);
  u.s=s;
  synth.speak(s)
}
function still(){
  speaking=null;
  if(player)player.pause();
  if(synth)synth.cancel()
}
// a line of a story (js/lore.js) that was cut off is told again
function lost(){
  if(now<free-BREATH()&&LORE.is(cur)&&game==SAVES.cur){
    delete G.said[cur];
    delete told[cur]
  }
  cur=''
}
function hush(){
  lost();
  still();
  SOUND.duck(false);
  el.hidden=true;
  free=now
}

/* ---- choosing a line ---- */
function line(n){
  if(!bags[n]||!bags[n].length){
    const a=bags[n]=LINES[n].map((_,i)=>i);
    for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}
    if(a.length>1&&a[a.length-1]==bags[n].last)a.reverse()
  }
  return LINES[n][bags[n].pop()]
}
function say(n){
  if(mode=='off'||!LINES[n])return false;
  if((ONCE[n]||LORE.is(n))&&G.said[n])return false;
  const[r,gap]=WHEN[n]||[2,60],joke=JOKES.has(n);
  if(joke&&(now-lastJoke<REST||now<free||lesson||queue||now-lastLesson<AFTER))return false; // tasks come first
  if(told[n]!=null&&now-told[n]<(joke?REST*1.5:gap))return false;
  if(r==1&&(now-lastTalk<QUIET||now<free))return false;
  // a step of the tutorial waits as long as it takes, and only a newer step takes its place
  if(now<free&&(r<3||r<=rank)&&LESSON.test(n)){lesson=n;return false}
  if(now<free&&PATIENT.test(n)){if(!later.includes(n))later.push(n);return false}
  if(now<free&&(r<3||r<=rank)){queue=[n,now+12];return false} // wait for the line before it, but not so long that it is old news
  lost();
  cur=n;
  told[n]=lastTalk=now;
  if(joke||ONCE[n])lastJoke=now; // a joke that comes once is never held back, but the next one waits for it
  if(LESSON.test(n))lastLesson=now;
  if(ONCE[n]||LORE.is(n))G.said[n]=1;
  rank=r;
  queue=null;
  const t=KEYHINTS.spoken(line(n));
  free=now+2.2+t.length*.068;
  el.firstChild.textContent=LORE.title(n);
  el.lastChild.textContent=t;
  el.hidden=false;
  talk(t);
  return true
}

// somebody else has the word (Ada, js/game/society.js): in the same box, and PAM waits until they are done
function aloud(name,text){
  lost();
  still();
  rank=9;
  free=now+1.6+text.length*.068;
  el.firstChild.textContent=name;
  el.lastChild.textContent=text;
  el.hidden=false;
  talk(text,true)
}

// a greeting, unless you only just had one
let lastHi=-99;
// she lets you get in first, and if there is a new task by then, that is what she says instead
function hi(n){if(now-lastHi>45){lastHi=now;greet=[n,now+1.5]}}

/* ---- watching the game ---- */
const night=()=>city.time<.2||city.time>.78;
function look(){
  const rooms=POWER.grids.filter(g=>g.rooms),S=NEEDS.S,c=COLONY.L.filter(q=>q.nd);
  return{
    in:D.dry,pod:!!D.in&&!D.camp,out:!!G.out,air:G.air,
    rooms:base.m.length,
    mines:city.b.filter(b=>b.t=='mine').length,subs:fleet.filter(e=>!e.birth).length,
    dark:rooms.some(g=>!g.on),lit:rooms.some(g=>g.on),
    thin:!G.easy&&POWER.bases.some(h=>{const a=h.g.on&&SUPPORT.air(h);return a&&a.make&&a.use>a.make}),
    here:COLONY.here,folk:COLONY.L.length,stops:city.b.filter(b=>b.t=='station').length,docks:city.b.filter(b=>b.t=='dock').length,life:!!G.life,starved:c.some(q=>q.nd.food<.25)&&base.food<1,
    ripe:base.it.some(q=>q.crop&&q.st>2),whale:WHALE.near>.45,night:night(),
    food:S.lvl.food,water:S.lvl.water,map:!!WILDS.open
  }
}
// what to eat, as long as the base doesn't feed you yet: the loaf from the supply crate, or what grows outside (Tyler, Dec 30 2026)
const hungry=()=>!G.craft||G.life?'hungry':FOOD.count('bread')?'hungrybread':'hungrygrapes';
const MAPTIP=60; // seconds in the water before she mentions the map
let swum=0;
let calm=-99; // no word about food or water until then, just after you passed out
let away=0,low=99,wait=0,since=0,idle=140;
function step(dt){
  now+=dt;
  if(!el.hidden&&now>free+.6)el.hidden=true;
  if(speaking&&now>free+10)done(speaking); // some browsers never say that they have finished
  if(G.story&&TRAIN.c&&TRAIN.c.t>3&&!menuUp)say('train');
  if(!G.story||!D.on||ride||menuUp){was=null;return}
  if(lesson&&now>=free){const n=lesson;lesson=null;say(n)}
  if(queue&&now>=free){const[n,t]=queue;queue=null;if(now<t)say(n)}
  if(later.length&&now>=free)say(later.shift());
  if(greet&&now>=greet[1]){const n=greet[0];greet=null;if(D.dry||D.in)say(n)}
  if(D.dry||D.in){since+=dt;away=0}else{away+=dt;since=0;low=Math.min(low,G.air)}
  if((wait-=dt)>0)return;
  wait=.25;
  const n=look(),o=was,home=n.in||n.pod;
  was=n;
  if(game!=SAVES.cur){game=SAVES.cur;reset();return}
  if(!o)return;
  // hands full of seeds: thirst and hunger are noticed a little later
  if(GUIDE.planting){n.food=Math.min(n.food,o.food);n.water=Math.min(n.water,o.water)}
  // danger first
  if(n.out&&!o.out){greet=null;if(G.craft)calm=now+20;else{queue=['blackout',now+12];free=Math.max(free,now+2.6)}return} // warm.js says it with the survival rules: fainted or dropped
  if(n.out)return;
  if(!home&&!G.dev){
    if(n.air<5&&o.air>=5)say('airend');
    else if(n.air<10&&o.air>=10)say('airlast');
    else if(n.air<=30&&o.air>30)say('air');
    else if(n.air<=60&&o.air>60&&airMax()>150)say('air60'); // half of a small tank is no news
  }
  if(n.dark&&!o.dark&&o.lit&&n.rooms==o.rooms&&!TROUBLE.busy())say('nopower');
  if(!n.dark&&o.dark&&told.nopower!=null)say('power');
  if(now>calm){
    if(n.water>o.water)say('thirsty');
    if(n.food>o.food)say(hungry())
  }
  if(n.thin&&!o.thin)say('thin');
  if(n.starved&&!o.starved)say('nofood');
  // good news
  if(n.here&&!o.here)say('colonists');
  if(n.folk==o.folk+1&&o.here)say('join');
  if(n.stops>o.stops)say('station');
  if(n.docks>o.docks)say('dock');
  if(n.life&&!o.life)say('alive');
  if(n.mines>o.mines&&MINES.list().every(MINES.fed))say('mine');
  if(n.subs>o.subs&&!G.dev)say('sub');
  // the map, early on, and waypoints the first time it is open. Somebody who found out alone isn't told
  if(n.map){
    if(G.craft&&!o.map&&!G.said.waypoint&&typeof WAYPOINTS!='undefined')say(coarse?'waypointtouch':'waypoint');
    G.said.map=G.said.maptouch=1
  }
  if(!home&&G.craft&&!G.said.map&&!G.said.maptouch&&base.m.length<3&&(swum+=.25)>MAPTIP&&now>free+4&&!lesson&&!queue)say(coarse?'maptouch':'map');
  // coming and going
  if(n.in&&!o.in&&!o.pod){
    const b=POWER.baseAt(D.p);
    hi(b&&b.g&&!b.g.on?'dark':low<20&&SUPPORT.airOn(D.p)>.9?'gasp':gone>240?'long':n.night&&R()<.6?'night':'enter')
  }
  if(n.pod&&!o.pod&&!o.out)hi(low<20?'gasp':D.boat?'boat':'pod');
  // the first night of a new game. dawn: she has seen the sun come up since you moved out here
  if(o.night&&!n.night&&G.said.startboat)G.said.dawn=1;
  if(!home&&(o.in||o.pod)&&n.night&&G.said.startboat&&!G.said.dawn)say('nightdive');
  if(home)low=99;else gone=away;
  // small talk
  if(n.whale)say('whale');
  if(home){
    if(n.ripe&&!o.ripe)say('ripe');
    if(n.pod&&!G.kit&&!base.m.length&&since>3)say(D.boat?'startboat':'start');
    if(n.in&&since>idle&&say('idle'))idle=since+240+R()*200
  }else idle=140
}
let gone=0;
// iron you cut yourself, for a remark at the tenth piece.
function dug(k,n){
  if(k!='iron')return;
  const q=G.said.dug=(G.said.dug||0)+n;
  if(q>=10&&q<25)say('iron')
}
// a different game: nothing said yet
function reset(){
  cur='';
  later=[];
  LORE.reset();
  hush();
  bags={};
  told={};
  queue=lesson=greet=null;
  lastLesson=-99;
  lastTalk=now-QUIET;
  lastJoke=now-REST;
  lastHi=-99;
  idle=140;
  low=99;
  calm=-99;
  swum=0;
  away=gone=0
}

/* ---- settings ---- */
const btn=$('mVoice'),label=()=>option('mVoice','PAM, your base computer',NAMES[mode]);
label();
btn.onclick=()=>choose({on:'text',text:'off',off:'on'}[mode]);
function choose(v){
  mode=v;
  try{localStorage.setItem(KEY,mode)}catch(e){}
  label();
  if(mode!='on')hush()
}
// she waits while the game is paused or out of sight
const hide=SOUND.hide;
SOUND.hide=h=>{hide(h);hold(h)};
const toggle=SOUND.toggle;
SOUND.toggle=v=>{const on=toggle(v);if(!on)hush();return on};
return{clip,say,aloud,get at(){
  return player?player.currentTime:0
},get talking(){
  return now<free-BREATH()
},get over(){
  return now>=free-1.1
},quiet:()=>now>=free&&!lesson&&!queue&&!later.length&&!greet,step,dug,hush,reset,choose,WHEN,get mode(){
  return mode
},get text(){
  return el.hidden?'':el.lastChild.textContent
}}
})();
