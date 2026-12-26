/* ---------- Life aboard: what your subs carry, and how they hold up ----------
   Survival only; the sandbox and dev mode keep every sub full and fresh.
   Nothing here can strand you. An empty battery means slow, a battered hull means no fast speed, and both
   mend by themselves. Near the pod, a base or a building everything refills and the hold unloads itself.
   Each sub keeps its own numbers in e.kit: {batt 0..1, hull 0..1, spare seconds of air, hold:{iron,sand,copper}}. */
const ABOARD=(()=>{
// run: seconds of normal driving on a full battery (0: pedals, never runs out). spare: seconds of air carried. hold: how much ore fits.
const FIT={
  tadpole:{run:0,spare:150,hold:12},
  minnow:{run:900,spare:0,hold:36},
  manatee:{run:2400,spare:0,hold:120}
};
const HOME=45;                                   // how close to home counts as home
const FAST=1.7;                                  // fast driving uses this much more power
const CHARGE=40,DRIFT=360;                       // seconds to fill a battery at home, and drifting anywhere
const MEND=25,HEAL=240;                          // the same for the hull
const WEAR=.1;                                   // the hull never gets worse than this
const real=()=>G.story&&!G.dev;
const fit=e=>FIT[e.k];
const fresh=e=>({batt:1,hull:1,spare:fit(e).spare,hold:{iron:0,sand:0,copper:0}});
const held=e=>RK.reduce((a,k)=>a+e.kit.hold[k],0);
let calm=0,told={},shown='';

/* ---- saving: seven more numbers after each sub's place. Older saves have none and start full ---- */
const dump=e=>[e.kit.batt,e.kit.hull,e.kit.spare,...RK.map(k=>e.kit.hold[k]),e.loan?1:0];
function load(e,a=[]){
  const q=e.kit=fresh(e),n=(v,d,m)=>Number.isFinite(v)?clamp(v,0,m):d;
  q.batt=n(a[0],1,1);
  q.hull=n(a[1],1,1);
  q.spare=n(a[2],q.spare,q.spare);
  RK.forEach((k,i)=>q.hold[k]=n(a[3+i],0,999));
  e.loan=!!a[6]
}

/* ---- dev mode lends you a Minnow, parked by the pod. Turning dev mode off takes it back; subs you built stay ---- */
function lend(){
  if(!G.story)return false;
  if(G.dev){
    const b=podB();
    if(!b||fleet.some(e=>e.i==1))return false;
    const e=launch(1,b);
    if(e)e.loan=true;
    return !!e
  }
  for(const e of fleet.filter(e=>e.loan)){
    if(D.sub==e)swimOut(e);
    unload(e);
    // the lights ride with the last sub you drove, and must not be hidden with it
    if(headL&&headL.parent==e.sub.g)scene.add(...cabL,headL,headL.target);
    e.sub.g.visible=false;
    fleet.splice(fleet.indexOf(e),1)
  }
  return false
}
// how a sub handles right now: in dev mode they all race
const fast={};
const handling=e=>G.story&&G.dev?fast[e.k]??={...e.d.handling,top:PACE.dev[0],fast:PACE.dev[1]}:e.d.handling;

/* ---- near home ---- */
// 0: out at sea, 1: close enough to unload, 2: there is power to charge from as well
function home(e){
  const p=e.s.p,r=HOME+e.d.body.l;
  let h=0;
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
const list=o=>RK.filter(k=>o[k]).map(k=>`${o[k]} ${k}`).join(', ');
function stow(e){
  let room=fit(e).hold-held(e);
  const put={};
  for(const k of RK){
    const n=Math.min(room,G.bag[k]);
    if(!n)continue;
    put[k]=n;
    room-=n;
    G.bag[k]-=n;
    e.kit.hold[k]+=n
  }
  if(!list(put)){
    if(!told.full){told.full=1;say('The hold is full. Take it home to unload.')}
    return
  }
  got('In the hold: '+list(put));
  SOUND.store();
  resHud();
  save()
}
function unload(e){
  const t=list(e.kit.hold);
  if(!t)return;
  for(const k of RK){G.res[k]+=e.kit.hold[k];e.kit.hold[k]=0}
  told.full=0;
  got(`${e.d.name} unloaded ${t}`);
  SOUND.store();
  resHud();
  save()
}

/* ---- every frame ---- */
function step(dt){
  calm-=dt;
  if(G.story)for(const e of fleet){
    const q=e.kit,f=fit(e),me=D.sub==e,go=me?Math.abs(e.s.thr):0;
    // looking for home twice a second is plenty
    if((e.look=(e.look??0)-dt)<0){e.look=.5;e.home=home(e);if(e.home)unload(e)}
    if(f.run&&go>.08)q.batt-=dt*go*(e.quick?FAST:1)/f.run;
    if(e.home==2)q.batt+=dt/CHARGE;else if(go<=.08)q.batt+=dt/DRIFT;
    q.batt=f.run?clamp(q.batt,0,1):1;
    if(me&&(e.s.deep||0)>.7)q.hull-=dt*.02;else q.hull+=dt/(e.home?MEND:HEAL);
    q.hull=clamp(q.hull,WEAR,1);
    if(f.spare&&(e.home||me&&SURFACE.air||e.s.p.y>62-e.d.body.h*1.5))q.spare=Math.min(f.spare,q.spare+dt*15);
    if(G.dev)Object.assign(q,{batt:1,hull:1,spare:f.spare});
    if(me){
      if(bagN())stow(e);
      if(f.run)warn('batt',q.batt,.2,`${e.d.name}: power is low. Park near the pod or a powered base to charge.`);
      warn('hull',q.hull,.3,'The hull took a beating, so no fast speed for a bit. It mends by itself, quicker at home.');
      if(q.batt<=0&&!told.flat){told.flat=1;say('Out of power, so it runs slowly. Let it drift and the battery fills again.')}
      if(q.batt>.1)told.flat=0
    }
  }
  panel()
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
// an open sub's spare air: it tops up your own tank first, then you breathe it. True while it lasts.
function breathe(dt,mx){
  const e=D.sub,q=e&&e.d.wet&&e.kit;
  if(!q||q.spare<=0)return false;
  const n=Math.min(q.spare,dt*20,Math.max(0,mx-G.air));
  G.air+=n;
  q.spare=Math.max(0,q.spare-n-dt*LOOT.n.use);
  G.warn=0;
  if(q.spare<=0)say('The spare air is used up. Surface or go home to fill it.');
  return true
}
const airing=()=>!!(D.sub&&D.sub.d.wet&&D.sub.kit.spare>0&&G.story);
// what the screens and needles in the cabin show
function state(e){
  const r=real(),q=e.kit;
  return{
    batt:r?q.batt:1,
    hull:r?q.hull:1,
    air:r?clamp(G.air/airMax(),0,1):1,
    top:handling(e).fast,
    hold:G.story?[held(e),fit(e).hold]:null
  }
}

/* ---- a night in the bunk ---- */
function sleep(){
  const e=D.sub;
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

/* ---- the little display beside your air ---- */
const st=document.createElement('style'),el=document.createElement('div');
st.textContent=`#kit{position:fixed;left:214px;top:12px;width:176px;padding:9px 12px 11px;color:#e9fbf8;background:linear-gradient(160deg,#0a3a49e0,#06212ce0);border-radius:14px;font-size:14px;font-weight:600;line-height:1.3}
#kit b{display:block;font-size:15px;margin-bottom:2px}#kit p{margin:5px 0 0;display:flex;justify-content:space-between;font-variant-numeric:tabular-nums}
#kit i{display:block;height:6px;border-radius:3px;background:#ffffff22;overflow:hidden;margin-top:2px}#kit i u{display:block;height:100%;border-radius:3px;background:#58f0dc}#kit .low u{background:#ff8a5c}
@media(max-width:1000px){#kit{left:12px;top:auto;bottom:12px}}
@media(max-width:760px){#kit{left:174px;right:62px;top:74px;bottom:auto;width:auto;font-size:13px;padding:7px 10px 9px}}`;
el.id='kit';
el.hidden=true;
document.head.append(st);
$('dive').append(el);
let wait=0;
function panel(){
  const e=D.sub;
  el.hidden=!e||!G.story||!D.on||!!ride;
  if(el.hidden||--wait>0)return;
  wait=8;
  const s=state(e),f=fit(e),pc=v=>Math.round(v*100)+'%',L=[];
  if(f.spare)L.push(['Spare air',G.dev?'full':Math.ceil(e.kit.spare)+' s',G.dev?1:e.kit.spare/f.spare,.25]);
  if(f.run)L.push([e.home==2&&s.batt<.995?'Charging':'Power',pc(s.batt),s.batt,.2]);
  L.push(['Hull',pc(s.hull),s.hull,.3],['Hold',`${s.hold[0]} of ${s.hold[1]}`,s.hold[0]/s.hold[1],-1]);
  const sig=e.k+L.map(a=>a[0]+a[1]).join();
  if(sig==shown)return;
  shown=sig;
  const mk=(t,x,...c)=>{const q=document.createElement(t);if(x)q.textContent=x;q.append(...c);return q};
  el.replaceChildren(mk('b',e.d.name),...L.flatMap(([n,v,k,lo])=>{
    const u=mk('u'),i=mk('i','',u);
    u.style.width=clamp(k,0,1)*100+'%';
    if(k<lo)i.className='low';
    return[mk('p','',mk('span',n),mk('span',v)),i]
  }))
}
// ore riding in the holds, so goals can count it
const cargo=k=>fleet.reduce((a,e)=>a+e.kit.hold[k],0);
return{
  FIT,lend,handling,load,dump,step,drive,bump,breathe,airing,state,sleep,cargo,held
}
})();
