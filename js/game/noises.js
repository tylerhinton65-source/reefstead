/* ---------- What you hear yourself and your base do: hatches, ladders, building, machines, submarines, power ----------
   Like voice.js this only watches the game, so other files need no hooks. The sounds themselves are made in js/sound.js. */
const NOISES=(()=>{ // a passing sub is measured in wake.js
// walking is silent: the footsteps sounded like radio static (Tyler, Dec 27 2026)
const EAR={air:9,spin:26,dig:34};                   // how far off each kind of machine can be heard
const KIND={oxygen:'air',filter:'air',turbine:'spin',geo:'spin',mine:'dig'};
const FAR={rail:38,crane:22,leak:20};               // a passing train, the crane over a dock, water coming in
let was=null,step0=0,wait=0,lifted=false,near={air:0,spin:0,dig:0};
const last=new T.Vector3;

// loudest machine of each kind that has power
function machines(){
  const p=cam.position,n={air:0,spin:0,dig:0};
  for(const L of[base.it,city.b])for(const q of L){
    const k=KIND[q.t];
    if(!k||!POWER.on(q))continue;
    const v=1-Math.hypot(q.x-p.x,q.y+1-p.y,q.z-p.z)/EAR[k];
    if(v>n[k])n[k]=v
  }
  // the nearest moving train that you are not on, and how fast it goes
  n.flow=WATER.near(); // the pump strokes and the wash are played by water.js
  n.rail=n.run=n.crane=n.leak=0;
  for(const l of city.l){
    if(!(l.v>.3)||l.wait>0||TRAIN.c&&TRAIN.c.l==l)continue;
    for(const c of l.cars){const v=1-c.position.distanceTo(p)/FAR.rail;if(v>n.rail){n.rail=v;n.run=l.v/17}}
  }
  // its trolley slows down and stops at each end of the beam (quay.js)
  const pace=Math.min(1,Math.abs(Math.cos(U.uT.value*.09))*1.6);
  for(const b of city.b)if(b.t=='dock'&&b.m&&POWER.on(b))n.crane=Math.max(n.crane,(1-Math.hypot(b.x-p.x,b.y+7-p.y,b.z-p.z)/FAR.crane)*pace);
  const q=LEAKS.leak;
  if(q&&q.state=='leak')n.leak=Math.max(0,1-Math.hypot(q.x-p.x,q.m.y0+q.m.l*3.6+1.5-p.y,q.z-p.z)/FAR.leak);
  n.crane=Math.max(n.crane,BELL.hum());
  if(typeof WARM!='undefined'&&WARM.heat)n.heat=WARM.heat();
  near=n;
  SOUND.cue(D.on&&!D.dry&&!D.in?company():'')
}
// who is swimming with you has a song of its own (SONGS in js/sound.js)
function company(){
  const p=cam.position,by=(L,d,n)=>L.filter(q=>q.on!==false&&q.p.distanceToSquared(p)<d*d).length>=n;
  if(by(SEALIFE.lions.L,20,1)||by(SWIMMERS.pod.L,24,1))return'leap';
  if(by([SEALIFE.mahis.lead],18,1))return'shirt';
  if(by([SEALIFE.tunas.lead],22,1))return'rush';
  return JELLIES.kin.visible&&by(JELLIES.cave,14,2)||by(jelly.userData.L,20,2)?'jelly':''
}
function rungs(on,p){
  const d=Math.hypot(p.x-last.x,p.z-last.z),up=Math.abs(p.y-last.y);
  if(on&&d<1)step0+=up*2.6;                         // a jump further than that is not a step
  last.copy(p);
  if(!on)return void(step0=.9);
  if(step0>1){step0=0;SOUND.play('rung')}
}
function step(dt){
  if(!D.on||ride||menuUp){was=null;SOUND.near(TRAIN.c&&!menuUp?{sub:TRAIN.c.cab?.5:.3,push:TRAIN.speed,rail:TRAIN.speed>.02?TRAIN.c.cab?.75:.9:0,run:TRAIN.speed,dull:TRAIN.c.cab}:null);return}
  const s=D.sub,home=!!(D.dry||D.in),grids=POWER.grids.filter(g=>g.rooms),
    n={home,sub:s,held:TOOLBAR.held,out:G.out,dark:grids.some(g=>!g.on),rooms:base.m.length,
      air:G.story&&!G.dev&&!home&&!s?G.air:99,high:D.dry&&D.p.y-D.feet>1.95};
  const o=was;
  was=n;
  if((wait-=dt)<0){wait=.3;machines()}
  const up=!!(D.climb&&D.climb.lift);
  if(up!=lifted){lifted=up;if(!up)SOUND.play('ding')}
  SOUND.near({...near,...WAKE.sound,...WEATHER.sound(),...WEATHER.k<.03&&CURRENTS.sound(),lift:up?1:0,dull:home,sub:s?1:0,push:s?Math.abs(s.s.thr):0});
  rungs(home&&!!D.climb&&!D.sit&&!podGo&&!up,D.p);
  if(!o)return;
  // through a hatch, but not when you wake up in the pod or change from one dry place to another
  if(!n.out&&!o.out&&n.sub==o.sub&&!s){
    if(o.home&&!home)SOUND.play('plunge');
    else if(!o.home&&home)SOUND.play('drain')
  }
  if(o.high&&!n.high&&home)SOUND.play('land');
  if(n.held!=o.held)SOUND.play('switch');
  if(n.rooms==o.rooms&&n.dark!=o.dark&&grids.length)SOUND.play(n.dark?'powerdown':'powerup');
  if(n.air<=10&&o.air>10)SOUND.alarm();
}
return{step}
})();
