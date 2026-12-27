/* ---------- What people feel, and who they are talking to: small things that make them look alive ----------
   FEEL.way(c) is how someone moves: numbers that stay the same for each person. FEEL.mate(c,clock) is who they are chatting with, or null.
   FEEL.talking(c,clock) says whose turn it is. FEEL.face(c,dt,clock,near) sets the face: uFeel is smile, eyebrows up, frown, lids. folk.js bends the head with it. */
const FEEL=(()=>{
const some=(i,k)=>MODELS.hash(i*3.17+k*1.3+.7,k*5.1+i*.9);
const ways=[];
// swing: arms, bounce: up and down, sway: hips, lean: into the walk, busy: hands while they talk, cheer: how easily they smile
const way=c=>ways[c.i]||(ways[c.i]={
  swing:.7+.65*some(c.i,1),
  bounce:.6+.9*some(c.i,2),
  sway:(c.w.bust?1.15:.7)*(.75+.5*some(c.i,3)),
  lean:.01+.05*some(c.i,4),
  busy:.6+.6*some(c.i,5),
  cheer:.35+.65*some(c.i,6)*(c.w.smile||1),
  slouch:.07*some(c.i,7)
});
const idle=c=>c.p&&!c.out&&!c.hide&&!c.legs.length&&!(c.spot&&c.spot.q)&&['stand','sit','eat'].includes(c.pose);
function mate(c,clock){
  if(c.you)return c.you; // someone who is talking to the player (intro.js)
  if(!idle(c))return c.mate=null;
  const m=c.mate;
  if(m&&idle(m)&&m.mate==c&&Math.abs(m.p.y-c.p.y)<.9&&m.p.distanceTo(c.p)<2.6)return m;
  c.mate=null;
  if(c.look>clock)return null;
  c.look=clock+.6+R()*.5;
  let b=null,d=2.3;
  for(const o of COLONY.L){
    if(o==c||!idle(o)||o.mate&&o.mate!=c||Math.abs(o.p.y-c.p.y)>.9)continue;
    const l=o.p.distanceTo(c.p);
    if(l<d){d=l;b=o}
  }
  if(b){c.mate=b;b.mate=c}
  return c.mate
}
// they take turns of a few seconds, with a pause in between
function talking(c,clock){
  if(c.says!=null)return c.says;
  const m=c.mate;
  if(!m)return 0;
  const a=Math.min(c.i,m.i),n=(clock+a*3.1)/(3.4+some(a+m.i,8)*1.6),k=Math.floor(n),u=n-k,mine=(k+(c.i<m.i?0:1))%2==0&&some(k,a)>.12;
  return mine?ss(0,.08,u)*ss(.9,.8,u):0
}
function mood(c,dt,clock,near){
  mate(c,clock);
  const f=c.r.feel||(c.r.feel={v:[0,0,0,0],to:[0,0,0],t:0,mouth:0}),w=way(c),say=Math.max(c.talk>clock?1:0,talking(c,clock)),p=c.pose;
  if((f.t-=dt)<0){
    f.t=1.2+R()*3.4;
    f.to=[(R()-.3)*.45*w.cheer,(R()-.45)*.5,R()<.16?.5:0]
  }
  let[a,b,d]=f.to,lid=0;
  a+=.12*w.cheer;
  if(near)a+=.35*w.cheer;
  if(c.wave>clock)a=1,b=.6;
  if(c.mate)a+=.22*w.cheer*(1-say)+.12*Math.sin(clock*.9+c.i);
  if(say)b+=.35*Math.sin(clock*2.3+c.i)*w.busy;
  if(['desk','cut','bed','curl','shop'].includes(p))d+=.45,a-=.15,lid=.12;
  if(['run','punch'].includes(p))d+=.55,a-=.3;
  if(['soak','wash'].includes(p))a+=.35,lid=.35;
  if(p=='sleep')a=.1,b=-.2,d=0;
  if(c.nd&&p!='sleep'&&Math.min(c.nd.food??1,c.nd.water??1)<.25)a-=.45,b+=.1,lid+=.1;
  if(c.mood)[a,b,d,lid]=c.mood; // a fixed face: smile, eyebrows up, frown, lids
  const k=Math.min(1,dt*6);
  [a,b,d,lid].forEach((v,i)=>{f.v[i]=mix(f.v[i],clamp(v,i==0?-.6:-.7,1),k)});
  c.r.u.uFeel.value.fromArray(f.v);
  // syllables: quick and uneven, with little stops
  const s=say*Math.max(0,.42+.4*Math.sin(clock*12.5+c.i)*Math.sin(clock*7.1+c.i*2)+.35*Math.sin(clock*19.3))*(Math.sin(clock*2.9+c.i)>-.75?1:.1);
  f.mouth=mix(f.mouth,p=='run'||p=='punch'?.3+.12*Math.sin(clock*5):s,Math.min(1,dt*18));
  return f.mouth
}
return{way,mate,talking,face:mood}
})();
