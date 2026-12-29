/* ---------- The story of a place, told by PAM ----------
   Tyler, Dec 29 2026: PAM is the storyteller. She says something as you swim through, reads the logs you find, and has feelings about it.
   Load right after places.js. One global: LORE. A place gives its story once:  LORE.add('galleon',[beat, beat, ...])  The words are in js/lines.js, one line to a name.
   A beat:  say     the name of the line in js/lines.js
            log     number of the log she reads, once it is found (see below)
            spot    [x,y,z,r] in the world, or a function that gives it: you are within r of it. keep:1 remembers that you were there while she is busy
            when    a function: anything else that has to be true. LORE.said(name): that line was said already
            after   the name of the line that has to come before this one, rest: and how many quiet seconds after it
            skip    a function: true drops the beat for good, unsaid
            then    a function, called when she says it
   All that a beat has must be true. The first in the list that is ready is said, only while VOICE.quiet(), so nothing falls on another line or on
   the guide's. Each is said once in a whole game (G.said, in the save). One that danger or the pause menu cuts off is said again from the start.
   A log is a find of the place (finds in PLACES.list): log:1, log:2 and so on, mk:LORE.book, still:1 and txt with the same words as the line, for the
   journal. Books of one place are read in order: whichever you reach first is part one (tick in js/places.js). loose:1 on a log keeps it out of that. */
const LORE=(()=>{
const all={},names=new Map,been=new Set;
let still=0;
const told=n=>!!G.said[n];
const add=(place,beats)=>{
  all[place]=beats;
  for(const b of beats)names.set(b.say,b)
};
const site=l=>PLACES.sites.find(b=>b.t==l);
function there(b){
  if(been.has(b.say))return true;
  const[x,y,z,r]=typeof b.spot=='function'?b.spot():b.spot,ok=Math.hypot(D.p.x-x,D.p.y-y,D.p.z-z)<r;
  if(ok&&b.keep)been.add(b.say);
  return ok
}
const found=(l,n)=>PLACES.items.some(q=>q.site.t==l&&q.log==n&&q.got);
const ready=(l,b)=>(!b.after||told(b.after)&&still>=(b.rest||0))&&(!b.log||found(l,b.log))&&(!b.spot||there(b))&&(!b.when||b.when());
function step(dt){
  if(!G.story||!D.on||menuUp||ride)return;
  const free=VOICE.quiet();
  still=free?still+dt:0;
  for(const l in all){
    const s=site(l);
    if(!s||Math.hypot(s.x-D.p.x,s.z-D.p.z)>(PLACES.list[l].reach||PLACES.list[l].r)+60)continue;
    for(const b of all[l]){
      if(told(b.say))continue;
      if(!free){
        if(b.keep&&b.spot)there(b);
        continue
      }
      if(!ready(l,b))continue;
      if(b.skip&&b.skip()){
        G.said[b.say]=1;
        continue
      }
      if(VOICE.say(b.say)&&b.then)b.then();
      return
    }
  }
}
// an open book, with a red cover and a ribbon that shines a little, so nobody swims past it
function book(k){
  for(const s of[-1,1]){
    k.add(new T.BoxGeometry(.52,.03,.74),'#8c2f2a',0,k.m(s*.255,.03,0,0,0,s*.09),17);
    k.add(new T.BoxGeometry(.47,.07,.66),'#f1e4bd',.3,k.m(s*.245,.075,0,0,0,s*.09),0);
    for(let i=0;i<7;i++)k.add(new T.BoxGeometry(i%3==2?.22:.34,.004,.022),'#5a4630',0,k.m(s*.245,.115,-.24+i*.08,0,0,s*.09),0)
  }
  k.add(new T.BoxGeometry(.05,.012,.86),'#ffd27a',1,k.m(0,.125,.08),17);
  k.lamps.push([0,.2,0,'#ffd27a',1.6])
}
return{add,step,book,said:told,is:n=>names.has(n),title:n=>{const b=names.get(n);return b&&b.log?b.title||'PAM reads the log':'PAM'},reset:()=>been.clear()}
})();
