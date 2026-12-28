/* ---------- What the colonists wear, and when ----------
   Suits for work and outside, their own clothes at home (`home` in people.js), pajamas in bed, a swim outfit in the pool, the hot tub and the shower.
   Nobody changes in front of you: they wait until you look away, except for the water and the bed, where it happens as they get in.
   The clothes themselves are in people/, CAST.wear puts them on. */
const WARDROBE=(()=>{
const TUNE={off:25,far:26,near:12}; // seconds without work before the suit comes off, how far away a change can't be seen, how close to bed the pajamas go on
const to=new T.Vector3,front=new T.Vector3;
function seen(c){
  to.set(c.p.x,c.p.y+1,c.p.z).sub(cam.position);
  const d=to.length();
  return d<TUNE.far&&(d<2||to.dot(cam.getWorldDirection(front))/d>(cam.aspect>1?.45:.6))
}
const wet=c=>['soak','crawl','wash'].includes(c.pose);
// somebody put in place for a film (person in shots.js). `c.wear` says what they have on; without it, what they wear at home
const film=c=>c.task&&String(c.task.key).startsWith('film');
const works=c=>c.task&&(c.task.job!='care'||c.task.pose=='cut');
// what they would like to have on now
function wish(c,clock){
  if(c.wear)return c.wear;
  if(c.out||c.case>0)return'suit';
  if(film(c)&&!wet(c)&&c.pose!='sleep')return['cut','bed'].includes(c.pose)?'suit':c.w.home[0];
  if(works(c))c.busy=clock;
  if(wet(c))return'swim';
  if(c.pose=='sleep')return'bed';
  const b=c.spot&&(c.spot.q||c.spot.pose=='floor'&&c.p);
  if(b&&!c.task&&Math.hypot(b.x-c.p.x,(b.y-c.p.y)*3,b.z-c.p.z)<TUNE.near)return'bed';
  return clock-(c.busy??-99)<TUNE.off?'suit':c.w.home[0]
}
let turn=0; // one change at a time
function step(c,clock){
  const s=c.r.skin;
  if(!s)return;
  // somebody posed for the promo video changes at once, whoever is looking
  if(c.film){
    if(s.kind!=c.w.home[0])CAST.wear(s,c.w,c.w.home[0]);
    return
  }
  const k=wish(c,clock);
  if(k==s.kind||k!='suit'&&clock<turn)return;
  // the suit has to be on before the water is, the rest can wait
  if(!c.out&&!wet(c)&&c.pose!='sleep'&&!film(c)&&!c.wear&&seen(c)&&!c.r.fresh)return;
  if(CAST.wear(s,c.w,k)){turn=clock+.1;c.r.fresh=false}
}
return{TUNE,step,wish}
})();
