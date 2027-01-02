/* ---------- Storms ----------
   Tyler, Dec 29 2026: "I love the storm ideas but how do they impact whats going on underwater irl? and how can we mimick that?", and
   "make sure we can go back". What a real one does down here, in the order it happens:
     the air pressure drops and the animals leave first (young blacktip sharks did, before Gabrielle in 2001)
     long waves push the water back and forth all the way down, slowly, strongest near the surface
     the sand comes up, and it gets dim, green and cold. Lightning lights the water up, thunder is a low rumble
     then it clears slowly, and the sand has moved: storms really do uncover old things
   Everything here warns early, home is always safe and nothing breaks. Out in it you are thrown about and get cold quickly. Up to `warn` seconds to get home, or go deep: it's calmer there.
   STORMS            THE SWITCH. false: there are no storms, and nothing else needs changing. Players have one too, in the pause menu.
                     Only games with the new survival rules (G.craft, warm.js) get them by themselves. In dev mode the pause menu starts and stops one.
   WEATHER.k         how hard it blows, 0 to 1.  WEATHER.murk  how much sand is in the water: it comes later and stays longer
   WEATHER.omen      0 to 1, the animals are away. They leave at the start of the warning
   WEATHER.sun()     what is left of the sun for solar power.  cold(home) how many steps colder the sea is (warm.js)
   WEATHER.flow()    pushes a swimmer.  look() after everything else has set the light.  skip(s) you slept that long
   WEATHER.start(now)  one begins, with its warning, or at full strength.  stop() lets it blow over
   Saved as `we`: h the first one has been, n seconds to the next, p phase, t seconds into it, c the chests in the sand. */
const STORMS=true;
const WEATHER=(()=>{
const TUNE={
  first:150,           // seconds from the last blueprint at Outpost 7 to the warning of the first one. It never comes before that (Tyler, Dec 31 2026)
  late:.55,            // the first may start until early afternoon, so it comes the same day. It is over before dark
  every:[4500,7200],   // quiet time after each
  hours:[.29,.5],      // it only starts in the morning, so there is a day of it, and batteries have to last into the night
  warn:150,            // from the first sign until it is here
  blow:240,
  clear:130,
  sun:.88,             // how much of the sun it takes
  cold:2,coldhome:2,   // steps colder (Tyler, Dec 31 2026: storms need danger, "maybe its 3 minutes at base too"). In the first wetsuit: three minutes, near home as well
  push:3.6,            // metres a second at its strongest, at the bottom at home. A real one can do about .7 there, but Tyler wants to be pushed around
  sets:[14,24],big:1,  // seconds between two surges, like the big sets real waves come in, and how much stronger one is
  wave:9,              // seconds for once back and forth. Real storm waves take 8 to 14
  far:420,             // never when you are further from home than this: you could not get back in time
  swell:1.75,          // how much higher the waves are
  flash:[9,24]         // seconds between two flashes
};
const PHASES=['warn','blow','clear'],KEY='reefstead-storms',WAY=[Math.sin(.8),Math.cos(.8)]; // WAY: the waves come from where the current does
let wish=true;
try{wish=localStorage.getItem(KEY)!='0'}catch(e){}
const S={next:TUNE.first,phase:'',t:0,had:false}; // had: the first one has been
let k=0,murk=0,omen=0,gloom=0,surge=0,gust=0,lull=8,tip=0,told={},home=true,sheltered=1,look0=0,flash=0,zap=6,bolts=[],rolls=[],swung=0,swell=1,wait=0;
const on=()=>STORMS&&wish&&!!G.craft&&G.story;
const busy=()=>!!S.phase;
const prints=()=>LOOT.items.filter(q=>q.where=='outpost'&&q.d.t=='print');
// the first one waits for all of them, then the clock starts
const held=()=>!S.had&&!prints().every(q=>q.got);

/* ---- how strong, by phase ---- */
function aim(){
  const t=S.t;
  if(S.phase=='warn')return[.3*ss(.25,1,t/TUNE.warn),ss(0,25,t),.55*ss(.35,1,t/TUNE.warn)];
  if(S.phase=='blow')return[mix(.3,1,ss(0,16,t))*(.93+.07*Math.sin(t*.13))*mix(1,.4,ss(TUNE.blow-35,TUNE.blow,t)),1,mix(1,.6,ss(TUNE.blow-30,TUNE.blow,t))];
  if(S.phase=='clear')return[.4*(1-ss(0,45,t)),1-ss(40,TUNE.clear,t),.6*(1-ss(0,60,t))];
  return[0,0,0]
}
const toward=(v,to,s)=>v<to?Math.min(to,v+s):Math.max(to,v-s);
const middle=()=>base.m.length?{x:base.m[0].i*CE,z:base.m[0].k*CE}:podB();
const away=()=>Math.min(...feetL.map(q=>Math.hypot(q.x-D.p.x,q.z-D.p.z)),...(podB()?[Math.hypot(podB().x-D.p.x,podB().z-D.p.z)]:[]),1e9);
const inside=()=>D.in||D.dry||D.camp||!!D.sub||!!ride;
const under=()=>UNDER.deep||BELOW.deep||PAINTED.air||NOOKS.air;

/* ---- when ---- */
function ready(){
  const h=city.time;
  return D.on&&!ride&&!G.out&&!G.dev&&!FILM.on&&!GUIDE.early&&base.m.length>0&&!under()&&h>TUNE.hours[0]&&h<(S.had?TUNE.hours[1]:TUNE.late)
    &&!LEAKS.leak&&!TROUBLE.busy()&&!CURRENTS.busy&&WARM.S.h>.5&&WARM.S.w>.4&&away()<TUNE.far
}
function start(now){
  S.phase=now?'blow':'warn';
  S.t=now?30:0;
  if(!G.dev)S.had=true;
  told={};
  zap=5;
  if(now){k=1;murk=.8;omen=gloom=1}
  else{
    SOUND.play('thunderfar');
    // while the Commuter is the goal she says one line about both (guide.js)
    if(!(GUIDE.at=='scooter'&&LINES.goalscooterstorm)&&!VOICE.say('stormwarn'))SOUND.warn();
    say(`A storm is coming. ${inside()?'Stay close to home':'Swim home'}. ${batteries()}`)
  }
  save()
}
function stop(){
  if(!S.phase)return;
  S.phase='clear';
  S.t=0
}
function next(){
  S.t=0;
  if(S.phase=='warn'){
    S.phase='blow';
    say(inside()?'The storm is here. You\'re safe in here':'The storm is here. Get inside, or swim deeper where it\'s calmer')
  }else if(S.phase=='blow'){
    S.phase='clear';
    VOICE.say('stormover');
    say('The storm is moving on. The water will clear in a minute')
  }else{
    S.phase='';
    S.next=TUNE.every[0]+R()*(TUNE.every[1]-TUNE.every[0]);
    uncover()
  }
  save()
}
// what to do about it, in one sentence: how long the batteries last without the sun
function batteries(){
  const m=base.m[0],g=m&&m.pg;
  if(!g||!g.gen.some(q=>POWER.isSun(q.t)))return'You have a few minutes to get home';
  const make=g.gen.reduce((a,q)=>a+POWER.makes(q.t,q.x,q.z,POWER.isSun(q.t)?day*(1-TUNE.sun):1),g.old),lack=g.use-make;
  if(lack<=0)return'Solar will drop, but you make enough power without it';
  const left=g.bat.reduce((a,q)=>a+(q.age||0),0)/lack;
  return left>TUNE.warn+TUNE.blow?'Solar will drop, but your batteries can take it':left<5?'Solar will drop, and you have nothing in your batteries':
    'Solar will drop, and your batteries may not last. Another one would help'
}
// what stands under the clock, in red (clock.js; Tyler, Dec 31 2026: "should the storm meter be under the clock in red")
function words(){
  return S.phase=='warn'?'Storm in '+clock(TUNE.warn-S.t):S.phase=='blow'?'Storm for '+clock(TUNE.blow-S.t):''
}

/* ---- the water, back and forth ---- */
// deeper is calmer, and so is the lee of your own buildings
const depthK=y=>mix(1.5,.25,ss(5,105,62-y));
// a surge: every so often a few waves come in much bigger
const set=()=>1+TUNE.big*surge;
const swing=(t=U.uT.value)=>{const w=2*PI/TUNE.wave;return[Math.sin(t*w)+.18*Math.sin(t*w*2+1),w*(Math.cos(t*w)+.36*Math.cos(t*w*2+1))]};
function flow(p,dt,hit){
  if(k<.02||under()||D.sub)return;
  const v=swing()[1]*TUNE.wave/(2*PI)*TUNE.push*k*depthK(p.y)*sheltered*set()*dt,n=Math.max(1,Math.ceil(Math.abs(v)/.15));
  // in small steps, so nothing is ever jumped over. What is in the way stops you, and you slide along it
  for(let s=0;s<n;s++)for(const[a,i]of[['x',0],['z',1]]){
    const o=p[a];
    p[a]+=v*WAY[i]/n;
    if(hit(p.x,p.y,p.z))p[a]=o
  }
  // how far you are tipped over, for the camera: with the water, sideways to where you look
  tip=clamp(-(Math.cos(D.yaw)*WAY[0]-Math.sin(D.yaw)*WAY[1])*v/Math.max(dt,1e-3)*.022,-.09,.09)
}

// the big sets: a rumble first, then the water heaves. Calm in between, so you can use the gaps
function billow(dt){
  if(k<.55){gust=0;lull=Math.max(lull,5)}
  else if(gust<=0&&(lull-=dt)<0){
    gust=TUNE.wave*1.1;
    lull=TUNE.sets[0]+R()*(TUNE.sets[1]-TUNE.sets[0]);
    SOUND.play('thunderfar')
  }
  gust=Math.max(0,gust-dt);
  surge=toward(surge,gust>1.5?1:0,dt/1.6);
  if(k<.02||D.dry||D.in||D.sub)tip=0
}

/* ---- the animals: gone before it starts, back when it is over ---- */
// a school swims off in a wider and wider circle, and stays away once you have lost sight of it
const wide=()=>1+2.2*omen;
const spot=new T.Vector3;
function left(s){
  if(omen<.3){if(s.off&&omen<.05){s.off=false;s.x=s.z=null}return!!s.off}
  if(!s.off&&(s.x==null||!SHY.seen(spot.set(s.x,s.h??s.y,s.z),17)))s.off=true;
  return!!s.off
}
let shoo=0;
function quiet(dt){
  if(omen<.3||(shoo-=dt)>0)return;
  shoo=4;
  // nobody vanishes while you look: only those who are not here are kept away
  if(!BIGFISH.L.some(q=>q.on))BIGFISH.away(30);
  if(!ORCAS.on)ORCAS.away(30);
  if(!WHALE.im.visible)WHALE.away(30);
  if(!BARRACUDAS.on)BARRACUDAS.away(30);
  SEALIFE.leave(30)
}

/* ---- lightning, and the thunder after it ---- */
function strike(dt){
  if(k>.45&&(zap-=dt)<0){
    zap=TUNE.flash[0]+R()*(TUNE.flash[1]-TUNE.flash[0]);
    const s=.45+.55*R(),far=1-s;
    bolts.push({t:0,s},{t:-.16-.1*R(),s:s*.6});
    rolls.push([.3+far*5,s])
  }
  flash=0;
  for(const b of bolts){
    b.t+=dt;
    if(b.t>0)flash=Math.max(flash,b.s*Math.min(1,b.t/.05)*Math.exp(-Math.max(0,b.t-.05)*5)) // up quickly, never a hard blink
  }
  bolts=bolts.filter(b=>b.t<1.4);
  for(const r of rolls)if((r[0]-=dt)<0)SOUND.play(r[1]>.72?'thunder':'thunderfar');
  rolls=rolls.filter(r=>r[0]>=0)
}

/* ---- how it looks ---- */
const GREEN=col('#48655a'),GREY=col('#8a979c'),BLUE=col('#a9c8ff'),c1=new T.Color;
function look(){
  const u=SURFACE.uni;
  u.uGale.value=gloom;
  u.uFlash.value=flash;
  rain.visible=k>.12&&SURFACE.out&&(!D.in||D.deck);
  if(k<.004&&murk<.004&&gloom<.004||under())return;
  const d=U.uDay.value,f=flash*mix(1,.3,ss(5,95,62-cam.position.y)),dim=gloom*mix(.45,1,d);
  if(SURFACE.out){
    c1.copy(GREY).multiplyScalar(mix(.05,.55,d)+f*.6);
    scene.fog.color.lerp(c1,gloom*.9);
    scene.fog.density=mix(scene.fog.density,.0075,gloom);
    sun.intensity=sun.intensity*(1-.95*gloom)+f*2.2;
    hemi.intensity=hemi.intensity*(1-.38*gloom)+f*.9;
    U.uDay.value*=1-.42*gloom;
    return
  }
  const C=scene.fog.color,l=C.r*.3+C.g*.59+C.b*.11;
  c1.copy(GREEN).multiplyScalar(l*3.1);
  C.lerp(c1,murk*.85).multiplyScalar(1-.74*dim);
  C.r+=BLUE.r*f*.07;C.g+=BLUE.g*f*.1;C.b+=BLUE.b*f*.12;
  U.uFog.value.copy(C);
  for(const[q,a,b]of[[U.uTop.value,.86,.55],[U.uDeep.value,.66,.03]]){
    q.lerp(c1,murk*.7).multiplyScalar(1-a*dim);
    q.r+=BLUE.r*f*b*.6;q.g+=BLUE.g*f*b*.9;q.b+=BLUE.b*f*b
  }
  scene.fog.density*=1+2.1*murk;
  U.uMurk.value=mix(U.uMurk.value,1,murk*.85);
  sun.intensity=sun.intensity*(1-.9*dim)+f*1.5;
  hemi.intensity=hemi.intensity*(1-.6*dim)+f*.7;
  U.uSun.value*=1-.97*gloom;
  U.uGlow.value*=1+.9*gloom*d; // lamps and windows show in the dark
  U.uDay.value*=1-.65*gloom
}
// the plants bend with the water, and dust and sand ride along (graphics.js, drift.js)
function bend(){
  const s=swing()[0]*k*depthK(cam.position.y)*(1+.5*surge);
  U.uSurge.value.set(WAY[0]*s*2.1,WAY[1]*s*2.1);
  const m=s*1.9*TUNE.wave/(2*PI);
  U.uFlow.value.set(WAY[0]*m,WAY[1]*m,murk)
}
// rain, for when you look out from the deck: thin streaks in a box that comes along with you
const rain=(()=>{
  const n=coarse?900:3600,P=new Float32Array(n*6),W=new Float32Array(n*2);
  for(let i=0;i<n;i++){
    const a=[hash(i,1),hash(i,2),hash(i,3)],w=hash(i,4)*.98;
    P.set([...a,...a],i*6);
    W.set([w,w+2],i*2)
  }
  const g=new T.BufferGeometry;
  g.setAttribute('position',new T.BufferAttribute(P,3));
  g.setAttribute('w',new T.BufferAttribute(W,1));
  const o=new T.LineSegments(g,new T.ShaderMaterial({
    transparent:true,
    depthWrite:false,
    uniforms:{uT:U.uT,uDay:U.uDay,uGale:SURFACE.uni.uGale,uFlash:SURFACE.uni.uFlash,uBoat:SURFACE.uni.uBoat,uShip:SURFACE.uni.uShip},
    vertexShader:`attribute float w;uniform float uT,uGale,uShip;uniform mat4 uBoat;varying float a;
void main(){
  float k=mod(w,2.),e=step(1.5,w),B=mix(12.,36.,k);
  vec3 v=vec3(-4.,-(19.+7.*k),2.4),p=mod(position*B+v*uT-cameraPosition+B*.5,B)-B*.5+cameraPosition;
  p+=v*e*.026;
  vec4 m=viewMatrix*vec4(p,1.);
  a=mix(.34,.14,k)*uGale*smoothstep(.8,2.6,-m.z)*(1.-.5*e);
  // none of it falls through the roof of the boat
  if(uShip>.5){vec3 q=(uBoat*vec4(p,1.)).xyz;if(abs(q.x)<2.1&&q.z>-3.6&&q.z<4.6&&q.y<3.4)a=0.;}
  gl_Position=projectionMatrix*m;
}`,
    fragmentShader:'uniform float uDay,uFlash;varying float a;void main(){gl_FragColor=vec4(vec3(.62,.7,.76)*(mix(.18,1.,uDay)+2.*uFlash),a);}'
  }));
  o.frustumCulled=false;
  o.renderOrder=6;
  o.visible=false;
  scene.add(o);
  return o
})();

/* ---- what it leaves behind: an old sea chest the sand has given up ---- */
const MOST=3;
let finds=[],id=1; // {id,x,y,z,r,i iron,c copper,o opened,a how far its lid is up, g its model}
const shut=()=>finds.filter(q=>!q.o);
const lid=q=>q.g.userData.lid.rotation.x=-1.75*(1-Math.pow(1-q.a,3));
function put(q){
  q.id=q.id||id; // saved with it, because its mark on the screen goes by it
  id=Math.max(id,q.id+1);
  q.g=LOOT.box('chest');
  q.a=q.o?1:0;
  lid(q);
  q.g.position.set(q.x,q.y-.04,q.z);
  q.g.rotation.set(.12,q.r,.13);
  scene.add(q.g);
  finds.push(q)
}
const taken=(x,z)=>feetL.some(b=>Math.hypot(b.x-x,b.z-z)<b.r+5)||city.b.some(b=>Math.hypot(b.x-x,b.z-z)<TYPES[b.t].r+4)||PLACES.sites.some(b=>Math.hypot(b.x-x,b.z-z)<TYPES[b.t].r+5)
  ||ores.L.some(o=>Math.hypot(o.x-x,o.z-z)<2)||finds.some(o=>Math.hypot(o.x-x,o.z-z)<12)||DEPOSITS.at(x,z,4);
// open sand, so the grass doesn't hide it
const grassy=(x,z,y)=>WILDS.grass(x,z,y,WILDS.homeGrass(x,z,y))*PLACES.bare(x,z)>.1;
function uncover(){
  const h=middle();
  if(!on()&&!G.dev||!h||shut().length>=MOST)return false;
  // the sand takes back the ones you opened, when you are not there to see it
  for(const q of finds.filter(q=>q.o))if(Math.hypot(q.x-cam.position.x,q.z-cam.position.z)>45)gone(q);
  for(let n=0;n<300;n++){
    const a=R()*2*PI,d=28+R()*55,x=+(h.x+Math.sin(a)*d).toFixed(1),z=+(h.z+Math.cos(a)*d).toFixed(1),y=H(x,z);
    if(y>30||Math.abs(H(x+1.5,z)-y)+Math.abs(H(x,z+1.5)-y)>.7||n<220&&[[0,0],[1.4,0],[-1.4,0],[0,1.4],[0,-1.4]].some(q=>grassy(x+q[0],z+q[1],y))||taken(x,z)||solidAt(x,y+.8,z)||AROUND.top(x,z,1)-y>.6)continue;
    put({x,y:+y.toFixed(2),z,r:+(R()*6.28).toFixed(2),i:10+(R()*9|0),c:6+(R()*7|0)});
    PINS.show('washed:'+finds[finds.length-1].id);
    dirtyShadow=true;
    if(busyNow())return true;
    VOICE.say('stormfind');
    say('The storm moved the sand, and an old chest is sticking out of it. Look for the marker');
    return true
  }
  return false
}
function gone(q){
  scene.remove(q.g);
  finds=finds.filter(o=>o!=q);
  dirtyShadow=true
}
// it stays there, open, and a little drone takes home what was in it (Tyler, Jan 1 2027)
function open(q){
  if(STORES.full('iron')&&STORES.full('copper'))return STORES.tell('iron');
  G.res.iron+=q.i;
  G.res.copper+=q.c;
  q.o=1;
  DEPOT.send(q.x,q.y+.4,q.z);
  SOUND.play('stored');
  bubble(q.x,q.y+.8,q.z,14,.6);
  say(`The old chest held ${q.i} iron and ${q.c} copper. A drone takes it home for you`);
  resHud();
  save()
}
NEAR.L.push(()=>{
  if(D.dry||D.in)return null;
  let b=null;
  for(const q of shut()){
    const v=NEAR.score(q.x,q.y+.4,q.z,5);
    if(v>0&&(!b||v+.3>b.v))b={v:v+.3,n:'Open the old chest',f:()=>open(q)}
  }
  return b
});
// no marker and no word about it while the tutorial still leads to the first ship: the chest just lies there (Tyler, Dec 31 2026)
const busyNow=()=>!!G.craft&&!G.dev&&!!GUIDE.at&&!GUIDE.reached('home');
const marks=()=>busyNow()?[]:shut().map(q=>({id:'washed:'+q.id,x:q.x,y:q.y,z:q.z}));

/* ---- every frame ---- */
function step(dt){
  if(!G.story){if(S.phase||k)clear();return}
  if(menuUp)dt=0;
  if(!S.phase){
    if(on()&&!G.dev&&!FILM.on&&D.on){
      if(!S.had)S.next=held()?TUNE.first:Math.min(S.next,TUNE.first);
      S.next-=dt;
      if(S.next<=0&&(wait-=dt)<=0){wait=5;if(ready())start()}
    }
  }else{
    // switched off in the middle of one: it blows over
    if(!STORMS||!wish)if(S.phase!='clear')stop();
    S.t+=dt;
    if(S.t>TUNE[S.phase])next()
  }
  for(const q of finds)if(q.o&&q.a<1){
    q.a=Math.min(1,q.a+dt*1.5);
    lid(q);
    dirtyShadow=true
  }
  const[a,o,g]=aim();
  k=toward(k,a,dt/12);
  omen=toward(omen,o,dt/10);
  gloom=toward(gloom,g,dt/9);
  billow(dt);
  murk=k>murk?murk+(k-murk)*Math.min(1,dt/22):toward(murk,k,dt/90);
  if((look0-=dt)<0){
    look0=.5;
    home=away()<45;
    // she says it is dark once it is, and tells you to come in when you are out in it
    if(S.phase=='blow'&&!told.s&&gloom>.95&&k>.8&&!G.dev){
      told.s=1;
      VOICE.say(inside()?'storm':'stormout')
    }
    if(S.phase=='blow'&&S.t>60&&!told.p&&!G.dev&&POWER.grids.some(g=>g.rooms&&g.on&&g.bat.length&&g.gen.some(q=>POWER.isSun(q.t))&&g.make<g.use)){
      told.p=1;
      VOICE.say('stormpower')
    }
    for(const q of finds)q.g.visible=Math.hypot(q.x-cam.position.x,q.z-cam.position.z)<120
  }
  sheltered=toward(sheltered,home?.75:1,dt/3);
  quiet(dt);
  strike(dt);
  bend();
  const w=1+(TUNE.swell-1)*k;
  if(!STORM.live&&w!=swell){swell=w;SURFACE.swell(w)}
}
// a night's sleep. It passes while you sleep, and never starts the moment you wake up
function skip(s){
  if(S.phase){
    while(S.phase&&s>0){
      const l=TUNE[S.phase]-S.t;
      if(s<l){S.t+=s;s=0}
      else{s-=l;S.t=0;S.phase=PHASES[PHASES.indexOf(S.phase)+1]||''}
    }
    if(!S.phase){S.next=TUNE.every[0]+R()*(TUNE.every[1]-TUNE.every[0]);uncover()}
    [k,omen,gloom]=aim();
    murk=k
  }else S.next=Math.max(90,S.next-s)
}
// not called sun: that is the light itself (graphics.js), which look() has to reach. It once was, and storms stayed bright
const solar=()=>1-TUNE.sun*gloom;

/* ---- for the film shots (survivalshots.js): exactly this hard, whatever the clock says, and lightning only when asked for ---- */
function film(v,sand=v){
  k=gloom=v;
  murk=sand;
  omen=1;
  zap=99
}
const bolt=(s=1)=>bolts.push({t:0,s},{t:-.2,s:s*.6});

/* ---- the switches in the pause menu ---- */
const label=()=>{option('mStorm','Storms',wish?'on':'off');$('mStorm').hidden=!STORMS};
label();
$('mStorm').onclick=()=>choose(!wish);
function choose(v){
  wish=v;
  try{localStorage.setItem(KEY,wish?'1':'0')}catch(e){}
  label()
}
$('mBlow').onclick=()=>{
  $('menu').hidden=true;
  if(S.phase&&S.phase!='clear'){stop();say('The storm blows over')}
  else{if(!wish)$('mStorm').onclick();start()}
};

/* ---- saves ---- */
function clear(){
  Object.assign(S,{next:TUNE.first,phase:'',t:0,had:false});
  k=murk=omen=gloom=surge=gust=tip=flash=0;
  lull=8;
  bolts=[];
  rolls=[];
  told={};
  for(const s of schools)s.off=false;
  while(finds.length)gone(finds[0]);
  id=1;
  bend();
  if(swell!=1){swell=1;SURFACE.swell(1)}
}
const dump=()=>G.craft||S.phase||finds.length?{we:{n:Math.round(S.next),p:S.phase,t:Math.round(S.t),h:S.had?1:0,c:finds.map(({id,x,y,z,r,i,c,o})=>({id,x,y,z,r,i,c,...(o?{o}:{})}))}}:{};
function load(s){
  clear();
  const q=s.we;
  if(!q)return;
  S.next=q.n??TUNE.first;
  S.had=!!(q.h??(q.p||(q.c||[]).length)); // saves from before this kept no note of it
  for(const c of q.c||[])put({...c});
  if(!PHASES.includes(q.p))return;
  S.phase=q.p;
  S.t=q.t||0;
  [k,omen,gloom]=aim();
  murk=k
}
return{TUNE,S,choose,get wish(){return wish},film,bolt,start,stop,step,look,flow,left,wide,skip,sun:solar,uncover,marks,dump,load,spare:[rain.material],
  cold:near=>k*(near?TUNE.coldhome:TUNE.cold),
  // for noises.js: how loud the storm is where you are, and how fast the water moves
  sound:()=>under()?null:{storm:k,surge:Math.abs(swing()[1])*TUNE.wave/(2*PI)},
  clock:words,
  get phase(){return S.phase}, // '', warn, blow or clear
  get tip(){return k>.02&&!under()?tip:0},
  get surge(){return surge},
  get gloom(){return gloom},
  get busy(){return busy()},get k(){return k},get murk(){return murk},get omen(){return omen},get flash(){return flash},get finds(){return finds},get wish(){return wish}}
})();
