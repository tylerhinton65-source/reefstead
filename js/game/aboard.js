/* ---------- Life aboard: what your subs carry, and how they hold up ----------
   Survival only; the sandbox and dev mode keep every sub full and fresh.
   Nothing here can strand you. An empty battery means slow, a battered hull means no fast speed, and both
   mend by themselves. Near the pod, a base or a building everything refills. Iron, sand and copper go straight to your stores;
   what a sub carries from far away is in carry.js.
   Each sub keeps its own numbers in e.kit: {batt 0..1, hull 0..1}. Every one has a dry cabin that keeps your air full. */
const ABOARD=(()=>{
// run: seconds of normal driving on a full battery (0: pedals, never runs out)
const FIT={
  tadpole:{run:0},
  minnow:{run:900},
  manatee:{run:2400}
};
const HOME=45;                                   // how close to home counts as home
const FAST=1.7;                                  // fast driving uses this much more power
const CHARGE=40,DRIFT=360;                       // seconds to fill a battery at home, and drifting anywhere
const MEND=25,HEAL=240;                          // the same for the hull
const WEAR=.1;                                   // the hull never gets worse than this
const real=()=>G.story&&!G.dev;
const fit=e=>FIT[e.k];
const fresh=()=>({batt:1,hull:1});
let calm=0,told={},shown='';

/* ---- saving: after each sub's place, its battery and hull, four empty places (old saves had spare air and ore there; load in main.js moves it to
   the pool) and whether it is on loan. Older saves have none and start full ---- */
const dump=e=>[e.kit.batt,e.kit.hull,0,0,0,0,e.loan?1:0];
function load(e,a=[]){
  const q=e.kit=fresh(),n=(v,d,m)=>Number.isFinite(v)?clamp(v,0,m):d;
  q.batt=n(a[0],1,1);
  q.hull=n(a[1],1,1);
  e.loan=!!a[6]
}

/* ---- dev mode lends you the Minnow and the Manatee if you don't have them, parked by the pod. Not the Tadpole, which was too much
   like the hand scooter (Tyler, Dec 26 2026); you can still build one at a dock. Turning dev mode off takes them back; subs you built stay ---- */
function lend(){
  if(!G.story)return false;
  takeBack(e=>!G.dev||!e.i); // older dev saves still hold a loaned Tadpole
  if(G.dev){
    const b=podB();
    let n=0;
    if(b)for(const i of[1,2]){ // the Minnow gets the nearest spot
      if(fleet.some(e=>e.i==i))continue;
      const e=launch(i,b);
      if(e){e.loan=true;n++}
    }
    return n>0
  }
  return false
}
function takeBack(which){
  for(const e of fleet.filter(e=>e.loan&&which(e))){
    if(D.sub==e)swimOut(e);
    // the lights ride with the last sub you drove, and must not be hidden with it
    if(headL&&headL.parent==e.sub.g)scene.add(...cabL,headL,headL.target);
    e.sub.g.visible=false;
    fleet.splice(fleet.indexOf(e),1)
  }
}
// how a sub handles right now: in dev mode they all race
const fast={};
const handling=e=>G.story&&G.dev?fast[e.k]??={...e.d.handling,top:PACE.dev[e.k][0],fast:PACE.dev[e.k][1]}:e.d.handling;

/* ---- near home ---- */
// 0: out at sea, 1: close enough to mend faster, 2: there is power to charge from as well
function home(e){
  const p=e.s.p,r=HOME+e.d.body.l;
  let h=0;
  if(SHIP.b&&p.y>40&&Math.hypot(SHIP.b.x-p.x,SHIP.b.z-p.z)<r)return 2; // the boat's solar panels
  for(const b of city.b)
    if(Math.hypot(b.x-p.x,b.z-p.z)<r+TYPES[b.t].r){
      if(POWER.on(b))return 2;
      h=1
    }
  for(const m of base.m)
    if(Math.hypot(m.i*CE-p.x,m.k*CE-p.z)<r){
      if(POWER.on(m))return 2;
      h=1
    }
  return h
}

/* ---- every frame ---- */
function step(dt){
  calm-=dt;
  if(G.story)for(const e of fleet){
    const q=e.kit,f=fit(e),me=D.sub==e,go=me?Math.abs(e.s.thr):0;
    // looking for home twice a second is plenty
    if((e.look=(e.look??0)-dt)<0){e.look=.5;e.home=home(e)}
    if(f.run&&go>.08)q.batt-=dt*go*(e.quick?FAST:1)/f.run;
    if(e.home==2)q.batt+=dt/CHARGE;else if(go<=.08)q.batt+=dt/DRIFT;
    q.batt=f.run?clamp(q.batt,0,1):1;
    if(me&&(e.s.deep||0)>.7)q.hull-=dt*.02;else q.hull+=dt/(e.home?MEND:HEAL);
    q.hull=clamp(q.hull,WEAR,1);
    if(G.dev)Object.assign(q,{batt:1,hull:1});
    if(me){
      if(f.run)warn('batt',q.batt,.2,`${e.d.name}: power is low. Park near the ${podWord()} or a powered base to charge.`);
      warn('hull',q.hull,.3,'The hull took a beating, so no fast speed for a bit. It mends by itself, quicker at home.');
      if(q.batt<=0&&!told.flat){told.flat=1;say('Out of power, so it runs slowly. Let it drift and the battery fills again.')}
      if(q.batt>.1)told.flat=0
    }
  }
  panel();
  keyHint()
}
function warn(k,v,lim,t){
  if(v<lim&&!told[k]){told[k]=1;SOUND.warn();say(t)}
  if(v>lim+.15)told[k]=0
}
// what the driver asked for, and what the sub can give
function drive(e,i){
  e.quick=i.fast&&!weak(e);
  const k=real()&&e.kit.batt<=0?.55:1;
  return{...i,go:i.go*k,fast:e.quick}
}
const weak=e=>real()&&(e.kit.batt<=0||e.kit.hull<.3);
function bump(e,v){
  if(!real()||v<3||calm>0)return;
  calm=1;
  e.kit.hull=Math.max(WEAR,e.kit.hull-(v-2)*.025)
}
// what the screens and needles in the cabin show
function state(e){
  const r=real(),q=e.kit;
  return{
    batt:r?q.batt:1,
    hull:r?q.hull:1,
    air:r?clamp(G.air/airMax(),0,1):1,
    top:handling(e).fast,
    hold:null
  }
}

/* ---- a night in the bunk ---- */
function sleep(){
  const e=D.sub;
  if(G.craft)return WARM.sleep(()=>{if(e){e.kit.batt=e.kit.hull=1}});
  $('fade').style.opacity=1;
  setTimeout(()=>{
    city.time=.3;
    jump=null;
    grow(150);
    if(e){e.kit.batt=e.kit.hull=1}
    $('fade').style.opacity=0;
    say('Good morning. The battery filled up overnight.');
    save()
  },1000)
}

/* ---- the sub's own part of the top bar, in place of the base's ---- */
const el=document.createElement('div');
el.id='kit';
el.hidden=true;
$('near').insertBefore(el,$('pRes'));
let wait=0;
function panel(){
  const e=D.sub;
  el.hidden=!e||!G.story||!D.on||!!ride;
  if(el.hidden||--wait>0)return;
  wait=8;
  const s=state(e),f=fit(e),pc=v=>Math.round(v*100)+'%',L=[];
  if(f.run)L.push([e.home==2&&s.batt<.995?'Charging':'Battery',pc(s.batt),s.batt,.2]);
  L.push(['Hull',pc(s.hull),s.hull,.3]);
  const sig=e.k+L.map(a=>a[0]+a[1]).join();
  if(sig==shown)return;
  shown=sig;
  const mk=(t,x,...c)=>{const q=document.createElement(t);if(x)q.textContent=x;q.append(...c);return q};
  el.replaceChildren(mk('h3',e.d.name),...L.map(([n,v,k,lo])=>{
    const c=mk('section','',mk('b',n),mk('span',v),mk('i'));
    dial(c,k);
    c.className=(n=='Hull'?'h':'b')+(k<lo?' low':'');
    return c
  }))
}
/* ---- a reminder along the bottom of which key does what, most of all how to get out ---- */
const keyBar=document.createElement('div'),keyCss=document.createElement('style');
keyCss.textContent=`#subKeys{display:flex;flex-wrap:wrap;justify-content:center;gap:4px 16px;padding:7px 14px;border-radius:12px;color:#e9fbf8;background:#06212ce0;font-size:15px;font-weight:600;pointer-events:none!important}
#subKeys[hidden]{display:none}#subKeys kbd{display:inline-block;min-width:21px;margin-right:6px;padding:4px 0;text-align:center;font:700 14px/1 Saira,sans-serif;color:#0b2f3a;background:#e8f7f4;border-radius:4px}`;
keyBar.id='subKeys';
keyBar.hidden=true;
document.head.append(keyCss);
$('dock').append(keyBar);
let keysShown='';
function keyHint(){
  const e=D.sub,L=[];
  if(e&&D.on&&!ride&&!menuUp){
    const l=subLabel(),walk=D.sm=='walk';
    // on a phone the buttons already say all this, except where the way out of the Manatee is
    if(l&&!coarse)L.push(['E',l]);
    if(!l)L.push(['',`Way out: the round pool at the back${coarse?'':', then press E'}`]);
    if(!walk&&!coarse)L.push(['V',D.sm=='out'?'Look from inside':'Look from outside'],['F','Lights'])
  }
  const sig=L.join('|');
  if(sig==keysShown)return;
  keysShown=sig;
  keyBar.hidden=!L.length;
  keyBar.replaceChildren(...L.map(([k,t])=>{
    const s=document.createElement('span');
    if(k){const b=document.createElement('kbd');b.textContent=k;s.append(b)}
    s.append(t);
    return s
  }))
}
return{
  FIT,lend,handling,load,dump,step,drive,bump,state,sleep
}
})();
