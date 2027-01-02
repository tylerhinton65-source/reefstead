/* ---------- Strong currents: the water carries you off ----------
   Tyler, Jan 2 2027: "All the tasks for currents like tying doing the mine lets remove, but lets have currents push you around more so
   there is more incentive to go inside". So nothing breaks, nobody has to tie or mend anything, and it costs nothing. It only pushes.
   Every so often, while you swim, the one current that runs through this sea (POWER.HEAD, the way every turbine faces) gets strong:
   a warning with a countdown under the clock, then gusts that swimming hardly beats. What helps: going inside, the lee of anything big,
   staying close to the bottom, the Commuter, or a sub, which doesn't feel it at all.
   STREAMS          THE SWITCH. false: there are none. A player who turned storms off in the pause menu has none either.
                    Only with the survival rules (G.craft), and only after the first storm, so they never meet a beginner.
   CURRENTS.flow()  pushes the swimmer (player.js).  step() after WEATHER.step, because it adds to how plants bend and sand runs
   CURRENTS.start(now)  one begins, with its warning or at full strength.  stop() lets it fade
   Saved as `cu`: n seconds of swimming to the next, c how many there have been. One that is going on is over after loading. */
const STREAMS=true;
const CURRENTS=(()=>{
const TUNE={
  every:[420,780],  // seconds between two. Only time in the water counts, so you are there when it comes
  first:120,        // after the first storm
  warn:30,          // seconds of warning: about 130 metres of swimming
  blow:50,
  push:2.9,gust:1.5,beat:9, // metres a second, how much more a gust is, seconds from one gust to the next. You swim 4, or 5 in a hurry
  home:.7,          // near home it is this much weaker, so you always reach a hatch
  low:.5,           // and this much close to the bottom
  lee:.1,           // and this much behind something big
  air:100           // it never starts with less than this many seconds of air
};
const WAY=[-Math.sin(POWER.HEAD),-Math.cos(POWER.HEAD)]; // where the water goes
const S={next:TUNE.first,phase:'',t:0,n:0};
let k=0,gust=0,lee=1,near=1,wet=0,look=0,tip=0,run=[0,0],cleared=true;
const on=()=>STREAMS&&WEATHER.wish&&!!G.craft&&G.story;
const under=()=>UNDER.deep||BELOW.deep||PAINTED.air||NOOKS.air;
const toward=(v,to,s)=>v<to?Math.min(to,v+s):Math.max(to,v-s);
// where you can get in: a room of the base or the boat
const away=()=>Math.min(...feetL.map(q=>Math.hypot(q.x-D.p.x,q.z-D.p.z)),podB()?Math.hypot(podB().x-D.p.x,podB().z-D.p.z):1e9);

/* ---- when ---- */
const ready=()=>!under()&&!SURFACE.out&&!FILM.on&&!GUIDE.early&&WEATHER.S.had&&!WEATHER.busy&&WEATHER.S.next>TUNE.warn+TUNE.blow+20
  &&!LEAKS.leak&&!TROUBLE.busy()&&G.air>TUNE.air&&WARM.S.h>.5&&WARM.S.w>.35;
function start(now){
  S.phase=now?'blow':'warn';
  S.t=now?6:0;
  if(now){k=1;return}
  SOUND.play('low');
  // she explains the first two, later ones only have the line and the countdown
  if(S.n++>=2||!VOICE.say('currentwarn'))say('A strong current is coming. Get inside, or behind something big')
}
function rest(){S.phase='';S.t=0;S.next=TUNE.every[0]+R()*(TUNE.every[1]-TUNE.every[0])}
const words=()=>S.phase=='warn'?'Current in '+clock(TUNE.warn-S.t):S.phase=='blow'?'Current for '+clock(TUNE.blow-S.t):'';

/* ---- is something big between you and the water that comes? ---- */
function behind(p){
  for(let d=1.2;d<9;d+=1.1){
    const x=p.x-WAY[0]*d,z=p.z-WAY[1]*d,y=p.y-.3;
    if(H(x,z)>y||solidAt(x,y,z)||baseSolid(x,y,z))return true
  }
  for(const d of decor)if(d.rock)for(const o of d.L){
    if(o.s<2.2)continue;
    const dx=p.x-o.x,dz=p.z-o.z,a=dx*WAY[0]+dz*WAY[1]; // how far down the current you are from it
    if(a>0&&a<o.s+8&&Math.abs(dx*WAY[1]-dz*WAY[0])<o.s*.9&&p.y<o.y+o.s)return true
  }
  return false
}
function flow(p,dt,hit){
  wet=.25; // only called while you swim
  if(k<.02||under()||SURFACE.out){tip=0;return}
  if((look-=dt)<0){
    look=.2;
    near=away()<40?TUNE.home:1;
    flow.lee=behind(p)?TUNE.lee:mix(TUNE.low,1,ss(1.5,6,p.y-H(p.x,p.z)))
  }
  lee=toward(lee,flow.lee,dt*1.6);
  const t=U.uT.value,v=TUNE.push*k*near*lee*(1+(TUNE.gust-1)*gust),side=v*.22*Math.sin(t*1.3)*Math.sin(t*.47+1),
    m=[WAY[0]*v+WAY[1]*side,WAY[1]*v-WAY[0]*side],n=Math.max(1,Math.ceil(v*dt/.15));
  // in small steps, so nothing is ever jumped over. What is in the way stops you, and you slide along it
  for(let s=0;s<n;s++)for(const[a,i]of[['x',0],['z',1]]){
    const o=p[a];
    p[a]+=m[i]*dt/n;
    if(hit(p.x,p.y,p.z))p[a]=o
  }
  // it leans on you from the side, and shakes you a little
  tip=clamp(-(Math.cos(D.yaw)*m[0]-Math.sin(D.yaw)*m[1])*.016+Math.sin(t*5.3)*Math.sin(t*3.1)*.003*v,-.09,.09)
}
flow.lee=1;

/* ---- what you see: thin lines of water rushing past, always around you ---- */
const mat=mGhost.clone();
mat.color.set(0xd8fbff);
mat.opacity=0;
const N=coarse?90:340,lines=new T.InstancedMesh(new T.BoxGeometry(.034,.034,4.4),mat,N),
  m1=new T.Matrix4,q1=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),POWER.HEAD),s1=new T.Vector3(1,1,1),p1=new T.Vector3;
lines.frustumCulled=false;
lines.visible=false;
scene.add(lines);
let went=0;
function draw(dt){
  const e=k*mix(.25,1,lee)*(.6+.4*gust);
  went+=dt*mix(6,17,k)*(1+.3*gust);
  lines.visible=k>.03&&wet>0&&!under()&&!SURFACE.out;
  if(!lines.visible)return;
  mat.opacity=.75*e;
  const t=U.uT.value,c=cam.position,wrap=(a,b)=>((a-b)%44+66)%44-22+b;
  for(let i=0;i<N;i++){
    const w=went*(.75+hash(i,5)*.5);
    p1.set(wrap(hash(i,1)*44+WAY[0]*w,c.x),wrap(hash(i,2)*44+Math.sin(t*.8+i)*.4,c.y),wrap(hash(i,3)*44+WAY[1]*w,c.z));
    if(p1.distanceToSquared(c)<30||p1.y>SURFACE.level(p1.x,p1.z,t)-.5)p1.y=-99; // not through your mask, not in the sky
    lines.setMatrixAt(i,m1.compose(p1,q1,s1))
  }
  lines.instanceMatrix.needsUpdate=true
}
// plants lie down in it, and dust and sand run along (graphics.js, drift.js). WEATHER.step has just set both
function bend(dt){
  const v=k*(1+.35*gust),a=4*v*(.9+.1*Math.sin(U.uT.value*2.1));
  for(const i of[0,1])run[i]=(run[i]+WAY[i]*v*6*dt)%308; // 308: both boxes of dust fit into it, so nothing jumps
  U.uSurge.value.x+=WAY[0]*a;
  U.uSurge.value.y+=WAY[1]*a;
  const f=U.uFlow.value;
  f.x+=run[0];
  f.y+=run[1];
  f.z=Math.max(f.z,.5*k)
}

/* ---- every frame ---- */
function step(dt){
  if(!G.story){if(!cleared)clear();return}
  cleared=false;
  if(menuUp)dt=0;
  wet=Math.max(0,wet-dt);
  const t=S.t+=S.phase?dt:0;
  if(!S.phase){
    if(wet>0&&on()&&!G.dev&&WEATHER.S.had){
      S.next-=dt;
      if(S.next<=0){if(ready())start();else S.next=15}
    }
  }else if(WEATHER.busy&&S.phase=='warn'||!STREAMS)rest();
  else if(S.phase=='warn'&&t>TUNE.warn){
    S.phase='blow';
    S.t=0;
    SOUND.play('plunge');
    if(wet>0)say('Here it comes. Get inside, or hide from it behind something big')
  }else if(S.phase=='blow'&&t>TUNE.blow){
    rest();
    if(wet>0)say('The current lets go of you')
  }
  // the grass starts to lean before it is here
  k=toward(k,S.phase=='blow'?1:S.phase=='warn'?.12*ss(.3,1,S.t/TUNE.warn):0,dt/5);
  gust=S.phase=='blow'?Math.pow(.5-.5*Math.cos(S.t*2*PI/TUNE.beat),2):toward(gust,0,dt/2);
  if(wet<=0)tip=0;
  bend(dt);
  draw(dt)
}

/* ---- in dev mode: the pause menu starts and stops one ---- */
$('mStream').onclick=()=>{
  $('menu').hidden=true;
  if(S.phase){rest();say('The current fades')}
  else start()
};

/* ---- saves ---- */
function clear(){
  Object.assign(S,{next:TUNE.first,phase:'',t:0,n:0});
  k=gust=tip=wet=0;
  lee=flow.lee=near=1;
  lines.visible=false;
  cleared=true
}
const dump=()=>G.craft?{cu:{n:Math.round(S.phase?TUNE.every[0]:S.next),c:S.n}}:{};
function load(s){
  clear();
  const q=s.cu;
  if(!q)return;
  S.next=q.n??TUNE.first;
  S.n=q.c||0
}
return{TUNE,S,start,stop:rest,step,flow,dump,load,spare:[mat],clock:words,
  sound:()=>k>.03&&!under()?{storm:.55*k*mix(.4,1,lee),surge:.3+.8*gust}:null, // the low roar of a storm, without one (noises.js)
  get tip(){return tip},get k(){return k},get lee(){return lee},get busy(){return!!S.phase}}
})();
