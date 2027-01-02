/* ---------- Discord: what your friends see while you play ----------
   Only in the Windows app. It picks one short line about what you are doing, and desktop/discord.js hands it to the Discord app.
   Nothing private goes in a line: no names of saves. The only number is how many people live in your city. The pause menu turns it off, and that is remembered on this device.
   ID is the game's Application ID from discord.com/developers/applications. It is public, not a password. Empty means the whole thing is off. */
const DISCORD=(()=>{
const ID='1588742110440587277';
const KEY='reefstead-discord';
const can=!!(window.desktop&&desktop.discord&&ID);
const STORM='Riding out a storm on the seafloor';
let on=true,sent=null;
try{on=localStorage.getItem(KEY)!='off'}catch(e){}

// Tyler picked these lines on Jan 2 2027. None may give away a surprise, Atlantis above all: a landmark says only that it is strange.
const SHIPS=new Set(['galleon','wreck','trireme','longship']),HOME=40;
const close=(b,r)=>Math.hypot(D.p.x-b.x,D.p.z-b.z)<r+15;
// the big landmarks by their name in PLACES, the small ones by theirs in NOOKKIT
const landmark=()=>PLACES.sites.find(b=>!(b.t=='atlantis'&&ATLANTIS.hid)&&close(b,PLACES.list[b.t].r))?.t||NOOKKIT.L.find(b=>close(b,b.r))?.id;
const home=()=>{const n=COLONY.L.length;return n>1?`Running a city of ${n} under the sea`:'Building a base under the sea'};
// The first one that fits. Paused keeps the last line, because looking at Discord pauses the game.
function line(){
  if(menuUp||SAVES.paused())return sent||'Packing for the bottom of the sea';
  if(ride)return ride.kind=='train'?'Riding a train under the sea':'Along for the ride in a submarine';
  if(!D.on)return home();
  if(VISIT.on)return'On a small boat with odd company';
  if(D.camp)return'Camping at the bottom of the sea';
  if(D.boat)return'On a small boat, out of office';
  if(UNDER.deep)return'Lost in a cave, on purpose';
  if(WEATHER.phase=='blow')return STORM;
  const b=landmark();
  if(b)return SHIPS.has(b)?'Poking around a shipwreck':'Poking around something strange';
  if(D.sub&&D.sm!='out')return'Driving a submarine';
  if(base.m.length&&(D.dry||nearBase(D.p,HOME)))return home();
  return CLOCK.dark?STORM:'Somewhere deep, low on air' // at night too: Tyler's pick
}
function tell(){
  if(!can)return;
  const l=on?line():null;
  if(l===sent)return;
  sent=l;
  desktop.discord(l&&{id:ID,line:l})
}
const label=()=>option('mDiscord','Show on Discord',on?'on':'off');
function choose(v){
  on=v;
  try{localStorage.setItem(KEY,on?'on':'off')}catch(e){}
  label();
  tell()
}
if(can){
  $('mDiscord').hidden=false;
  label();
  $('mDiscord').onclick=()=>choose(!on);
  setInterval(tell,5000) // its own clock, because the game's stops while paused
}
return{line,tell,choose,get on(){return on}}
})();
