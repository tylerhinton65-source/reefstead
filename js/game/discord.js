/* ---------- Discord: what your friends see while you play ----------
   Only in the Windows app. It picks one short line about what you are doing, and desktop/discord.js hands it to the Discord app.
   Nothing private goes in a line: no names of saves, no numbers. The pause menu turns it off, and that is remembered on this device.
   ID is the game's Application ID from discord.com/developers/applications. It is public, not a password. Empty means the whole thing is off. */
const DISCORD=(()=>{
const ID='1588742110440587277';
const KEY='reefstead-discord';
const can=!!(window.desktop&&desktop.discord&&ID);
let on=true,sent=null;
try{on=localStorage.getItem(KEY)!='off'}catch(e){}

const close=(kit,far)=>{const[x,z]=kit.PLAN.at;return Math.hypot(D.p.x-x,D.p.z-z)<far};
// The first one that fits. Paused keeps the last line, because looking at Discord pauses the game.
function line(){
  if(menuUp||SAVES.paused())return sent||'Packing for the bottom of the sea';
  if(ride)return ride.kind=='train'?'Riding a train under the sea':'Along for the ride in a submarine';
  if(!D.on)return'Building a city under the sea';
  if(VISIT.on)return'Visiting the Lost Cities Society';
  if(D.camp)return'Camping at the bottom of the sea';
  if(D.boat)return'On a small boat, out of office';
  if(!ATLANTIS.hid&&close(ATLANTIS,230))return'Exploring Atlantis. It was real!';
  if(close(BABYLON,210))return'Lost in the Hanging Gardens';
  if(close(HARBOR,150))return'Exploring a sunken harbor';
  if(UNDER.deep)return'Lost in a glowing cave, on purpose';
  if(close(GALLEON,100))return'Snooping around a pirate ship';
  if(D.sub&&D.sm!='out')return'Driving a submarine';
  if(!base.m.length)return'Swimming with the fish';
  return'Building a city under the sea'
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
