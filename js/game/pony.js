/* ---------- Pony tanks: spare air you carry along ----------
   Tyler, Dec 29 2026: "We need pony tanks! Like in planetcrafter you can bring o2 tanks". Only with the new survival rules (warm.js).
   The workshop makes one, and a second one once the Magpie has given up its plans (gear.js). Each is a small tank with TUNE.air seconds in it.
   Breathe from it whenever you like (quick slot or inventory). If you forget, it steps in by itself just before you would pass out.
   They fill up again for nothing wherever your own tank gets full, only not in a sub. Passing out never takes them from you.
   PONY.have()   how many you own        PONY.n   how many of them are full
   PONY.save()   the last breath: true if a tank took over        Saved as `po`: the full ones */
const PONY=(()=>{
const TUNE={air:90,fill:3}; // seconds of air in one, and seconds to fill one up
const IDS=['pony','pony2'];
let n=0,t=0;
const have=()=>IDS.filter(id=>GEAR.has(id)).length;
const top=()=>airMax()+(G.snack||0);
const left=()=>n?`${n} pony tank${n>1?'s':''} left`:'Your pony tank'+(have()>1?'s are':' is')+' empty now';
function breathe(){
  n--;
  t=0;
  G.air=Math.min(top(),Math.max(0,G.air)+TUNE.air);
  G.warn=0;
  SOUND.pick();
  SOUND.play('pony');
  resHud();
  save()
}
// taken off in the inventory: it stays home
const on=()=>have()>0&&!WEAR.off('pony');
function use(){
  if(!on())return say('Put your pony tank on first, in your inventory'),false;
  if(!n)return say('Empty. It fills up by itself where your own tank does, at home'),false;
  if(D.dry||D.in||inS()||G.air>top()-TUNE.air*.5)return say('You have plenty of air. Keep it for later'),false;
  breathe();
  got(`${TUNE.air} more seconds of air. ${left()}`);
  return true
}
function rescue(){
  if(!on()||!n)return false;
  breathe();
  VOICE.say('pony');
  say(`Out of air, so you switch to your pony tank. ${TUNE.air} seconds: head for air now`);
  return true
}
// full: your own tank is being filled here
function step(dt,full){
  const h=have();
  if(n>h)n=h;
  if(!full||inS()||n>=h||G.air<top()-1){t=0;return}
  if((t+=dt)<TUNE.fill)return;
  t=0;
  n++;
  SOUND.play('pony');
  got(h>1?`Pony tanks filled: ${n} of ${h}`:'Pony tank filled');
  resHud()
}
const dump=()=>n?{po:n}:{};
const load=s=>{
  n=Math.max(0,Math.min(IDS.length,s.po|0));
  t=0
};
return{TUNE,IDS,on,have,use,save:rescue,step,dump,load,get n(){return n},set n(v){n=v}}
})();
