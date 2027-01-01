/* ---------- What the colonists wear, and when ----------
   Suits for work and outside, their own clothes at home (`home` in people.js), pajamas in bed, a swim outfit in the pool, the hot tub and the shower,
   workout clothes for the gym.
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
// on the way to the gym and while they are at it
const sweats=c=>['run','curl','punch'].includes(c.pose)||!!(c.task&&c.task.q&&ITEMS[c.task.q.t].does=='gym');
const works=c=>c.task&&c.task.job!='shop'&&(c.task.job!='care'||c.task.pose=='cut'); // in a shop they wear their own clothes
// what they would like to have on now
function wish(c,clock){
  if(c.wear)return c.wear;
  if(c.out||c.case>0)return'suit';
  if(film(c)&&!wet(c)&&!sweats(c)&&c.pose!='sleep')return['cut','bed'].includes(c.pose)?'suit':home(c);
  if(works(c))c.busy=clock;
  if(wet(c))return'swim';
  if(c.pose=='sleep')return'bed';
  if(sweats(c))return c.w.gym[0];
  const b=c.spot&&(c.spot.q||c.spot.pose=='floor'&&c.p);
  if(b&&!c.task&&Math.hypot(b.x-c.p.x,(b.y-c.p.y)*3,b.z-c.p.z)<TUNE.near)return'bed';
  return clock-(c.busy??-99)<TUNE.off?'suit':home(c)
}
/* What they have besides `home` (a T-shirt or a hoodie, both with jeans). One look for each day, and then from the front again.
   Women: leggings with a T-shirt or a sports top most days, short shorts, jeans, and a skirt for a few. Men: jeans or sweatpants, seldom shorts.
   'easy' is a T-shirt with leggings for women and with sweatpants for men. 
   'logo' is the same with the game's logo on the chest, 'active' gym shorts, with a sports top or a T-shirt. An entry is the kind and its two colors: the top, and what is below it */
const TOPS=['#d9d5cb','#e58a5c','#8fc3d1','#f0c25a','#c8505a','#8fb8a0','#5f97ab','#a88fc4','#3f4a58','#d9a0a8'];
const SHIRTS=['#3f4a58','#d9d5cb','#5f97ab','#7a3a3e','#6d7d62','#8a8f96','#c98a4a','#2f5f5a','#b9c7cf','#a8492f'];
const LEGGINGS=['#2b303a','#3a3f4a','#2f3f58','#26292f','#5a3f4f','#4a5548','#6b7078'],SWEATS=['#8a8f96','#3a3e46','#2f3b50','#6a6f76','#2a2c31'];
const DENIM=['#5b7ba3','#86a3bf','#3f5878','#d8cbb0','#e9e4da'],SHORTS=['#c9b691','#54617a','#6d7d62','#4a5568'];
const DRESS=[['#c8505a'],['#f2efe6','#5b7ba3'],['#4f8a94'],['#f0c25a'],['#54617a']];
// and everybody's clothes for the gym: the top, and the leggings or shorts
const GYM=[['#e0605a','#2f3a48'],['#4fa3a8','#3a3f4a'],['#d8dde0','#46566e'],['#7d6fb0','#2d3340'],['#f0a04a','#39424f'],['#5f86c8','#30363f'],['#8fae7a','#3b4656']];
// baseball hats, for some of the men with short hair: the hat and its brim. On whenever they are in their own clothes (hat in cast.js)
const CAPS={theo:['#2f3f58'],mason:['#7a2f34'],owen:['#3f5f4a','#d8cbb0'],brett:['#26292f'],finn:['#d8d2c4','#2f3f58'],cole:['#3f5f8a'],luis:['#2b303a','#b0453a'],dean:['#8a7a5a']};
// the T-shirt with the game's own logo. Only a few, so it stays a find
const LOGO=new Set(['hailey','felix','miles','kip','joy']);
const of=(A,n)=>A[n%A.length];
const count={f:0,m:0};
[...PEOPLE.WHO,...PEOPLE.MORE].forEach((w,i)=>{
  const f=!!w.bust,n=count[f?'f':'m']++,third=Math.floor(n/3),four=n>>2,mine=four*3+n%4*2;
  w.gym=[n&1?'active':'gym',...of(GYM,i+Math.floor(i/7)*3)];
  const easy=[LOGO.has(w.id)?'logo':'easy',of(f?TOPS:SHIRTS,mine),of(f?LEGGINGS:SWEATS,four+n%4)],bare=of(['tank','shorts','active'],n),home=w.home.slice(0,1);
  if(f)w.looks=[home,easy,[bare,of(TOPS,mine+5),of(DENIM,four+n%4)],four&1?['gym',...w.gym.slice(1)]:easy,...n%7==3?[['dress',...of(DRESS,third)]]:[]];
  else w.looks=[home,easy,home,n%3>1?easy:[of(['tank','active','shorts','active'],third),of(SHIRTS,mine+5),of(SHORTS,third)]];
  w.day=n;
  w.cap=CAPS[w.id]
});
// what they wear at home today: something else after a night's sleep
const home=c=>{
  const L=c.w.looks;
  return L[((c.w.day||0)+(c.nights||0))%L.length][0]
};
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
return{TUNE,step,wish}
})();
