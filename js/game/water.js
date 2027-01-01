/* ---------- Water: the filter outside and the taps inside ----------
   Games with the survival rules (G.craft) have a water filter that stands on the sea floor (`tidefilter`, js/tidefilter.js) in place of the
   indoor machine, which older games keep (Tyler, Dec 29 2026: "the filter be an outdoor placable and inside you get water from the sink").
   - With power it makes one drink every MAKE seconds and keeps up to HOLD of them in the glass on top. One drink is one bottle, or one visit
     to a sink. The first few come quicker, so a new base doesn't have to wait.
   - Without power it stands still, but what is in the glass still runs from every tap on the same cables.
   - How full it is sits in the item's `age`, as seconds of work, which base.js already saves.
   - Every now and then it washes its own sand. That is only something to look at and listen to: it never needs cleaning.
   What the rest of the game asks:
   WATER.is(q)       is this a water filter, of either kind?          WATER.kind()   which kind this game builds
   WATER.runs(g)     does one have power, on this grid or anywhere?
   WATER.ready(q)    how many drinks a tap, stove or plot can get now. An indoor filter with power never runs out
   WATER.take(q,n)   takes them, and says how many it got              WATER.why(q)   a sentence for when there are none
   WATER.sip(q,v)    a colonist drinks part of one
   WATER.skip(s)     so many seconds went by at once (sleeping) */
const WATER=(()=>{
const MAKE=40,HOLD=20,           // seconds for one drink, and how many fit
  FIRST=3,HURRY=4,               // the first drinks come this much quicker
  LOW=5,                         // without power, this many left is worth a word
  TURN=3.6,                      // seconds for the ring to go round once: three strokes
  RINSE=[110,6],                 // it washes its sand this often, and for so long
  EAR=17,SEEN=70,                // how far off you hear it, and how far off it moves
  PIPE=44;                       // the longest water pipe along the sand
const LOUD=false; // its strokes, wash and hum. Off for now: "We can probably skip the water filter noise since it's outside but keep it" (Tyler, Dec 29 2026)
const FULL=MAKE*HOLD,TAU=PI*2,NEW='tidefilter';
const tide=q=>q.t==NEW,is=q=>q.t=='filter'||tide(q),kind=()=>G.craft?NEW:'filter';
const all=()=>base.it.filter(is);
const left=q=>Math.floor((q.age||0)/MAKE+.001);
const runs=g=>(g?g.own:base.it).some(q=>is(q)&&POWER.on(q));

/* ---- what a tap gets ---- */
// the filters on the same cables as this. Something that needs no cable of its own counts with the room it is in
function feed(q){
  const g=q&&(q.pg||q.x!=null&&!q.out&&cellAt(q.x,q.y+.5,q.z)?.m.pg);
  return g?g.own.filter(is):[]
}
const endless=L=>L.some(f=>!tide(f)&&POWER.on(f));
const sum=L=>L.reduce((n,f)=>n+(tide(f)?left(f):0),0);
function ready(q){
  const L=feed(q);
  return endless(L)?99:sum(L)
}
function take(q,n=1){
  const L=feed(q);
  if(endless(L))return n;
  let got=0;
  for(const f of L.filter(tide).sort((a,b)=>b.age-a.age))while(got<n&&left(f)>0){f.age=Math.max(0,f.age-MAKE);got++}
  return got
}
// your people sip: what they drink adds up to whole ones
let owed=0;
function sip(q,v){
  if(endless(feed(q)))return;
  owed+=v;
  while(owed>=1){owed--;take(q)}
}
function why(q){
  const L=feed(q);
  if(ready(q))return'';
  if(!all().length)return'There is no water yet. A water filter makes it out of the sea.';
  if(!L.length)return'No water filter shares its power with this room. Move yours closer.';
  if(!L.some(f=>POWER.on(f)))return L.some(tide)?'The water filter has no power, and its tank is empty.':'The water filter needs power before it makes drinking water.';
  const s=Math.min(...L.filter(f=>tide(f)&&POWER.on(f)).map(wait));
  return`The tank is empty. The next drink is ready in ${Math.max(1,Math.ceil(s))} seconds.`
}
// seconds until this one has another drink ready
const wait=f=>((left(f)+1)*MAKE-(f.age||0))/pace(f);
const pace=f=>(f.age||0)<MAKE*FIRST?HURRY:1;
const fill=(q,s)=>{
  const quick=Math.min(s,Math.max(0,MAKE*FIRST-(q.age||0))/HURRY);
  q.age=Math.min(FULL,(q.age||0)+quick*HURRY+(s-quick))
};
function skip(s){for(const q of base.it)if(tide(q)&&POWER.on(q))fill(q,s)}

/* ---- what you read ---- */
const drinks=n=>`${n} drink${n==1?'':'s'}`;
const text=q=>!tide(q)?'':`${drinks(left(q))} in the tank, of ${HOLD}. `+(!POWER.on(q)?left(q)?'It has no power, so it makes no more, but the taps still give what is left.':'It has no power, so it makes no more.'
  :left(q)>=HOLD?'It is full.':`Another one every ${MAKE} seconds.`)+(G.craft?' You get the water at a sink inside.':'');
// the line in the power panel: only when there is no water (Tyler, Jan 1 2027: no count of drinks there)
function status(g){
  const L=g.own.filter(is),n=sum(L);
  return endless(L)||L.some(tide)&&n>0?'':'Water: none'
}
const verb=q=>tide(q)?'Check the water':'';

/* ---- once a frame ---- */
const v=new T.Vector3;
let told=false,look=0;
// how loud something there sounds, and on which side
function hear(q){
  v.set(q.x,q.y+2.6,q.z).sub(cam.position);
  const d=v.length(),k=clamp(1-d/EAR,0,1);
  return[k*k,(v.x*Math.cos(D.yaw)-v.z*Math.sin(D.yaw))/Math.max(3,d),!!(D.dry||D.in||D.sub)]
}
const near=()=>{
  if(!LOUD)return 0;
  let n=0;
  for(const q of base.it)if(tide(q)&&q.w)n=Math.max(n,(1-Math.hypot(q.x-cam.position.x,q.y+2-cam.position.y,q.z-cam.position.z)/EAR)*q.w.go);
  return n
};
function move(q,dt){
  const w=q.w||(q.w={ph:R()*TAU,lvl:0,go:0,rinse:0,t:R()*RINSE[0]*.5});
  q.g.userData.w=w; // it changes when the thing is made again
  const on=POWER.on(q);
  if(w.on!=on){w.on=on;OUTSIDE.stale()} // its light on the sand
  w.lvl+=((q.age||0)/FULL-w.lvl)*Math.min(1,dt*2);
  if(on)w.t+=dt;
  const wash=on&&w.t>RINSE[0],loud=LOUD&&D.on&&!menuUp;
  if(wash&&!w.wash&&loud)SOUND.tide('rinse',...hear(q));
  if(wash&&w.t>RINSE[0]+RINSE[1])w.t=0;
  w.wash=wash&&w.t>0;
  // it takes a moment to get going, and longer to come to a stop
  w.go+=((on&&!w.wash?1:0)-w.go)*Math.min(1,dt*(on?1.6:.7));
  w.rinse+=((w.wash?1:0)-w.rinse)*Math.min(1,dt*2.2);
  w.rest=w.go<.25;
  const was=w.ph;
  w.ph+=dt*TAU/TURN*w.go;
  if(w.ph>TAU*1e3)w.ph-=TAU*1e3;
  // a stroke each time the low side of the ring comes by a plunger
  const P=TIDEKIT.PUMPS;
  for(let i=0;i<P.length;i++)if(Math.floor((w.ph-P[i])/TAU)>Math.floor((was-P[i])/TAU)&&loud)SOUND.tide(i,...hear(q),w.go);
  if(D.dry||!D.on)return;
  const at=(a,r)=>[q.x+Math.sin(a+q.r)*r,q.z+Math.cos(a+q.r)*r];
  if(w.wash&&R()<dt*16){const[x,z]=at(TIDEKIT.OUT,1.3);bubble(x,q.y+2.1,z,2,.22)}
  else if(on&&R()<dt*.8)bubble(q.x,q.y+5,q.z,1,.12)
}
function step(dt){
  const L=base.it.filter(tide);
  if(L.length||pipes)lay(L);
  if(!L.length)return;
  for(const q of L){
    if(G.story&&POWER.on(q))fill(q,dt);
    if(!G.story)q.age=FULL;
    if(cam.position.distanceToSquared(q.g.position)<SEEN*SEEN)move(q,dt)
  }
  if((look-=dt)>0||!G.story||G.dev||!D.on)return;
  look=1;
  // the last drinks, and nothing makes new ones
  const dry=!L.some(q=>POWER.on(q)),n=sum(L);
  if(dry&&n<=LOW&&!told){
    told=true;
    VOICE.say('waterlow');
    say(n?`The water filter has no power, and only ${drinks(n)} ${n==1?'is':'are'} left`:'The water filter has no power, and the tank is empty')
  }else if(!dry&&n>LOW)told=false
}

/* ---- the pipe along the sand, from each filter to the nearest room ---- */
let pipes=null,sig='';
function lay(L){
  const j=L.map(q=>[q.x,q.y,q.z,q.pg?POWER.grids.indexOf(q.pg):-1]).join('|')+'#'+base.m.map(m=>[m.t,m.i,m.k,m.l,m.r]).join('|');
  if(j==sig)return;
  if(L.some(q=>!q.pg&&G.story))return; // the cables are not done yet
  sig=j;
  if(pipes){scene.remove(pipes);pipes.geometry.dispose();pipes=null}
  const k=new Kit;
  for(const q of L)pipe(k,q);
  if(!k.A.p.length)return;
  pipes=new T.Mesh(k.geo(),mHull);
  pipes.receiveShadow=true;
  scene.add(pipes)
}
function pipe(k,q){
  let best=null,bd=PIPE;
  for(const m of base.m){
    if(q.pg&&m.pg!=q.pg||m.l>0)continue;
    for(const[i,c]of cellsOf(m)){
      const d=Math.hypot(i*CE-q.x,c*CE-q.z)+(HALL(m.t)||RAMP(m.t)?6:0);
      if(d<bd){bd=d;best=[i*CE,c*CE,m]}
    }
  }
  if(!best)return;
  // beside the power cable, which goes straight from middle to middle
  const[X,Z,m]=best,L=Math.hypot(X-q.x,Z-q.z)||1,dx=(X-q.x)/L,dz=(Z-q.z)/L,side=.95,
    from=[q.x+dx*1.05-dz*side*.7,q.z+dz*1.05+dx*side*.7],to=[X-dx*1.1-dz*side,Z-dz*1.1+dx*side],
    low=m.y0+m.l*LV-.5,n=Math.max(3,Math.round(L/1.4)),P=[[from[0],q.y+.9,from[1]],[from[0]+dx*.45,q.y+.72,from[1]+dz*.45]];
  for(let i=1;i<=n;i++){
    const t=i/n,w=Math.sin(t*PI)*Math.min(.9,L*.06),x=mix(from[0]+dx*.9,to[0],t)-dz*w,z=mix(from[1]+dz*.9,to[1],t)+dx*w;
    P.push([x,Math.min(H(x,z)+.17,POWER.under({own:base.m},x,z)),z])
  }
  const e=P[P.length-1];
  k.pipe(P,.13,'#dfe7e6');
  k.cy(.13,.13,Math.max(.1,low+.1-e[1]),e[0],(e[1]+low+.1)/2,e[2],'#dfe7e6',0,12);
  // a coral ring at every joint, and a saddle that holds it down
  for(let i=2;i<P.length-1;i+=3){
    const[x,y,z]=P[i],a=P[i-1],b=P[i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])||1,f=[(b[0]-a[0])/l*.07,(b[1]-a[1])/l*.07,(b[2]-a[2])/l*.07];
    k.st([x-f[0],y-f[1],z-f[2]],[x+f[0],y+f[1],z+f[2]],.175,'#ff7a4d',14);
    if(y<H(x,z)+.4)k.bx(.62,.1,.2,x,H(x,z)+.05,z,GRY,0,Math.atan2(dx,dz))
  }
}
return{is,tide,kind,runs,ready,take,sip,why,skip,text,status,verb,near,step,left,MAKE,HOLD,get pipe(){return pipes}}
})();
Object.assign(ITEMS.tidefilter,{text:WATER.text,verb:WATER.verb,use:itemCard});
// it belongs on the sea floor: a roof has no sand to stand its feet in
ITEMS.tidefilter.clear=(x,y,z)=>roofAt(x,z,y+.2)?'This stands on the sea floor':'';
