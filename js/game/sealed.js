/* ---------- The sealed door under the temple of Atlantis ----------
   The shapes are in js/sealed.js. Behind it something hums, louder the nearer you come. It stays shut for now: the five artifacts, the last
   step at the Listening Ring and the city below come later.
   SEAL.step(dt) every frame. SEAL.hum(): how far off the humming is, for SOUND, as MAGPIE.hum(). SEAL.go(): dev, stand in front of it. */
const SEAL=(()=>{
const A=ATLANTIS,at=new T.Vector3(...SEALED.toWorld(...SEALED.AT)),up=new T.Vector3(...SEALED.toWorld(0,10.6,20));
let told=false;
// round the corner, in the hall, you hear it through the forecourt
const far=()=>{
  const p=cam.position,d=at.distanceTo(p);
  return Math.abs(p.y-at.y)>12?1e9:d<19?d:up.distanceTo(p)*1.6+18
};
const api={
  at,
  hum:()=>A.hid||!RUINS.made||cam.position.distanceToSquared(at)>4900?1e9:far(),
  step(){
    if(A.hid||!RUINS.made||!D.on||menuUp||FILM.on)return;
    const d=D.p.distanceTo(at);
    if(d>60)told=false;
    if(told||d>12)return;
    told=true;
    say('A sealed door, with five empty slots. Something behind it is humming')
  },
  go(){
    RUINS.go();
    D.p.set(...SEALED.toWorld(0,9.4,27));
    const q=at.clone().sub(D.p);
    D.yaw=Math.atan2(-q.x,-q.z);
    D.pit=0
  }
};
return api
})();
