/* ---------- The sun through the day, and the panels that follow it ----------
   SOLAR.step(dt)       turns every solar panel on the sea floor (models js/solar.js), moves the sun you see from under water
   SOLAR.hold(h)        the one in your hand
   Water bends light, so from below the sun never stands lower than about 45 degrees: it crosses a round window over your head. The panels
   follow it on one axis only, like the ones on a roof (Tyler, Jan 2 2027): they tip from side to side round their spine, and its ends stay
   level. At night, and while a storm blows, they lie flat. One that the current broke hangs its head.
   Films keep the sun where it always was, so a shot taken again looks the same. A shot that wants it to move sets SOLAR.moves=true, and
   false again after. */
const SOLAR=(()=>{
const UP=new T.Vector3(0,1,0),MOON=new T.Vector3(.3552,.9104,.2151),WATER=1.33; // MOON: SUND in graphics.js
const sunAt=new T.Vector3,to=new T.Vector3,q=new T.Quaternion,turn=new T.Quaternion,p=new T.Vector3,n=new T.Vector3;
let fell=new T.Vector3(0,1,0);
function sky(){
  const d=SURFACE.uni.uSD.value,lit=Math.max(day,Math.min(1,SURFACE.uni.uDusk.value)*.8),film=FILM.on&&!api.moves;
  sunAt.set(d.x/WATER,0,d.z/WATER);
  sunAt.y=Math.sqrt(Math.max(.1,1-sunAt.lengthSq()));
  sunAt.normalize();
  if(film)sunAt.copy(MOON);
  const sun=lit>.12;
  SOLARKIT.sun.value.copy(sun?sunAt:MOON);
  SOLARKIT.bright.value=film?1:clamp(Math.abs(lit-.12)/.1,0,1) // it fades out before the moon takes over
}
// which way the panels look
function aim(b){
  if(b&&TROUBLE.broken(b))return to.set(.72,.6,.35).normalize();
  const up=clamp(day*3,0,1)*(1-WEATHER.k);
  to.copy(UP).lerp(sunAt,ss(0,1,up));
  to.z=0; // the spine lies along z and never tips
  return to.normalize()
}
function face(g,b,k){
  const head=g.userData.an[0][0];
  q.setFromUnitVectors(UP,aim(b));
  turn.setFromAxisAngle(UP,-g.rotation.y); // all of them stand the same way, however they were turned when built
  q.premultiply(turn).multiply(turn.setFromAxisAngle(UP,g.rotation.y));
  if(k>=1)head.quaternion.copy(q);else head.quaternion.slerp(q,k);
  return head
}
// the head moves, so the solid map of the building leaves it out: this keeps you from swimming through it
function bump(b){
  const h=SOLARKIT.SHAPE[b.t].pivot,[w,l]=SOLARKIT.SIZE[b.t];
  p.copy(D.p).sub(b.g.position);
  p.y-=h;
  if(p.lengthSq()>(w+1)*(w+1))return;
  const head=b.g.userData.an[0][0];
  turn.setFromAxisAngle(UP,b.g.rotation.y).multiply(head.quaternion);
  p.applyQuaternion(q.copy(turn).invert());
  const out=b.t=='solar'?Math.abs(p.x)>w||Math.abs(p.z)>l:Math.hypot(p.x,p.z)>w,off=p.y-.15,THICK=.62;
  if(out||Math.abs(off)>=THICK)return;
  n.set(0,Math.sign(off)||1,0).applyQuaternion(turn);
  D.p.addScaledVector(n,THICK-Math.abs(off));
  const v=D.v.dot(n);
  if(v<0)D.v.addScaledVector(n,-v)
}
function step(dt){
  sky();
  if(SOLARKIT.floats)return;
  const swims=D.on&&!ride&&!D.dry&&!D.sub&&!D.in;
  let any=false;
  for(const b of city.b){
    if(!SOLARKIT.SHAPE[b.t])continue;
    face(b.g,b,b.faced?Math.min(1,dt*1.5):1);
    b.faced=any=true;
    // far away the silver lines are thinner than a pixel and would flicker, so there the cells are plain
    if(cam.position.distanceTo(b.g.position)>(level>1?28:42))b.g.userData.an[0][0].traverse(o=>{if(o.userData.fine)o.visible=false});
    if(swims)bump(b)
  }
  // their shadows are drawn again after every few degrees
  if(any&&fell.angleTo(sunAt)>.09){fell.copy(sunAt);dirtyShadow=true}
}
const api={step,hold:h=>face(h.g,null,1),moves:false,
  // for its picture in the build menu: turned to you
  pose(g,t){if(!SOLARKIT.floats&&SOLARKIT.SHAPE[t])g.userData.an[0][0].rotation.set(.75,PI/2,0)},get sun(){return sunAt}};
return api})();
