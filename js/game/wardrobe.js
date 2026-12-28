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
  if(film(c)&&!wet(c)&&c.pose!='sleep')return['cut','bed'].includes(c.pose)?'suit':home(c);
  if(works(c))c.busy=clock;
  if(wet(c))return'swim';
  if(c.pose=='sleep')return'bed';
  const b=c.spot&&(c.spot.q||c.spot.pose=='floor'&&c.p);
  if(b&&!c.task&&Math.hypot(b.x-c.p.x,(b.y-c.p.y)*3,b.z-c.p.z)<TUNE.near)return'bed';
  return clock-(c.busy??-99)<TUNE.off?'suit':home(c)
}
// summer clothes for some of them, every other day: which, the color of the top, the color of the shorts
const SUMMER={wren:['tank','#f0e6d2','#5b7ba3'],juno:['shorts','#e58a5c','#51688a'],ines:['tank','#c8505a','#d8cbb0'],yuki:['shorts','#f2efe6','#6b86a8'],hailey:['tank','#8fc3d1','#e9e2d2'],paige:['shorts','#f0c25a','#5b7ba3'],
  theo:['shorts','#5f97ab','#bfa983'],kofi:['tank','#e0a53a','#4a5568'],samir:['shorts','#d97f5a','#6d7d62'],mason:['tank','#4f7fa8','#c9b691'],diego:['shorts','#8fb8a0','#54617a']};
// every second one of the neighbors has some too
const TOPS=['#f0e6d2','#e58a5c','#8fc3d1','#f0c25a','#c8505a','#8fb8a0','#5f97ab'],SHORTS=['#5b7ba3','#d8cbb0','#51688a','#6d7d62','#c9b691'];
[...PEOPLE.WHO,...PEOPLE.MORE].forEach((w,i)=>{
  w.sum=w.sum||SUMMER[w.id]||(i>14&&i>>1&1?[i>>2&1?'shorts':'tank',TOPS[i%7],SHORTS[i%5]]:null)
});
// what they wear at home today: something else after a night's sleep
const home=c=>c.w.sum&&(c.i+(c.nights||0))%2?c.w.sum[0]:c.w.home[0];
let turn=0; // one change at a time
function step(c,clock){
  const s=c.r.skin;
  if(!s)return;
  const k=wish(c,clock);
  if(k==s.kind||k!='suit'&&clock<turn)return;
  // the suit has to be on before the water is, the rest can wait
  if(!c.out&&!wet(c)&&c.pose!='sleep'&&!film(c)&&!c.wear&&seen(c)&&!c.r.fresh)return;
  const slept=s.kind=='bed'&&k!='swim';
  if(CAST.wear(s,c.w,k)){
    if(slept)c.nights=(c.nights||0)+1;
    turn=clock+.1;
    c.r.fresh=false
  }
}
return{TUNE,SUMMER,step,wish}
})();
