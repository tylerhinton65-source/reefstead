/* ---------- Where the animals gather: the Painted Arch ----------
   Tyler: "maybe we can have one spot on the map where we know a bunch of cool stuff spawns?" Nothing extra is made. The schools,
   rays and turtles that live round the home reef move over while you are at the arch, the dolphins stay to play, and the whale and the
   sharks come by often. Everything goes by the camera, so it also works while a film camera flies free.
   GATHER.step() every frame. GATHER.on: you are there. GATHER.roll() a dolphin crosses the picture and rolls over. GATHER.whale()
   brings the whale. In dev mode those two are on the keys J and K, and U calls a sea lion (sealife.js) and O brings
   the fish that live in this region (localfish.js). */
const GATHER=(()=>{
const IN=80,OUT=140; // metres from the arch: when they come, and when they go home
const api={on:false,x:0,z:0,wide:1};
let site=null;
// everything that swims in circles gets a new middle. The arch is far from home, so nobody sees them move
function move(on){
  api.on=on;
  api.x=on?site.x:0;
  api.z=on?site.z:0;
  api.wide=on?.62:1;
  for(const m of[...rays,...turtles]){
    m.userData.on=0;
    m.userData.look=0
  }
  schools.forEach((s,i)=>{
    s.R0??=s.R;
    s.R=on?23+i*3.5:s.R0;
    if(!on)return; // wilds.js brings them along again
    s.cx=site.x;
    s.cz=site.z;
    s.y=H(site.x,site.z)+7+i*2.2;
    s.x=s.z=null
  })
}
api.step=()=>{
  site||=PLACES.sites.find(b=>b.t=='arch');
  if(!site)return;
  const c=cam.position,d=Math.hypot(c.x-site.x,c.z-site.z),under=D.on||!!ride;
  if(!api.on&&under&&d<IN){
    move(true);
    WHALE.soon(14);
    if(G.dev&&!menuUp)say('The animals gather here. J: a dolphin rolls over. K: the whale comes by. U: a sea lion says hello. Comma: killer whales. Period: manatees. Slash: a swordfish or a sailfish. Semicolon: barracudas')
  }
  if(api.on&&(!under||d>OUT))move(false);
  if(api.on)WHALE.soon(50)
};
api.roll=()=>SWIMMERS.roll();
api.whale=()=>WHALE.come(95);
// brings the killer whales, and once they are here has one of them jump, breach or look out of the water, in turn
let act=0,spear=0;
api.spear=()=>BIGFISH.run(['sword','sail'][spear++%2],40);
api.orcas=()=>ORCAS.on?ORCAS.act(['jump','breach','spy'][act++%3]):ORCAS.run(45);
document.addEventListener('keydown',e=>{
  if(e.repeat||menuUp||!G.dev||!(D.on||ride)||e.target.tagName=='INPUT')return;
  if(e.code=='KeyJ')api.roll();
  if(e.code=='KeyK')api.whale();
  if(e.code=='KeyU')SEALIFE.hello();
  if(e.code=='KeyO')(LOCALS.near(),WILDS.regionAt(cam.position.x,cam.position.z)?.id=='ember'&&FLASHFISH.near());
  if(e.code=='Comma')api.orcas();
  if(e.code=='Period')MANATEES.near();
  if(e.code=='Slash')api.spear();
  if(e.code=='Semicolon')BARRACUDAS.near()
});
return api})();
