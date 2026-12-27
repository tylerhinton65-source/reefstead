/* ---------- Subs on cue, for filming ----------
   While the film camera flies (film.js), V sends a sub sweeping past the camera and away into the picture, from the left and the
   right in turn. B has it come up beside the nearest train and overtake it. X picks which sub. It is a copy that belongs to nobody:
   your own subs stay where you parked them, and it is gone when you stop filming.
   FLYBY.swoop() and FLYBY.race() start one, FLYBY.next() picks the next sub, FLYBY.step(dt) moves it (from film.js every frame). */
const FLYBY=(()=>{
const SPEED=[11,14,10],WIDE=[2.6,3.4,6.5],NEAR=[5,6.5,12]; // for each sub: metres a second, the room it needs, how near it passes
const made=[],at=new T.Vector3,to=new T.Vector3,face=new T.Vector3,side=new T.Vector3,track=new T.Vector3,along=new T.Vector3;
let kind=1,turn=1,act=null,roll=0,yaw=0,pitch=0,lift=0;
const api={get on(){return !!act},get sub(){return act?act.m.g:null},swoop,race,next,step,end};

function model(){
  const d=SUBS[kind].d;
  if(!made[kind]){
    const m=made[kind]=PLAYERSUB.assemble(d,k=>build(bakeKit(k)),{small:coarse});
    m.g.visible=false;
    scene.add(m.g)
  }
  return made[kind]
}
function next(){
  if(act)end();
  kind=(kind+1)%SUBS.length;
  return SUBS[kind].d.name
}
function end(){
  if(act)act.m.g.visible=false;
  act=null
}
function begin(a){
  end();
  act={m:model(),k:kind,t:0,L:inWay({}),...a};
  act.m.redraw();
  roll=lift=0;
  yaw=null;
  restTune(3)
}
const hits=(L,p,r)=>L.some(o=>bumps(o,p,r));
// how high the middle of the sub has to be here to miss the sea floor
const low=(x,z)=>H(x,z)+WIDE[kind]*.6+1;

// past the camera: in from behind and above one shoulder, close by, and away across the picture
function swoop(){
  const c=cam.position,n=NEAR[kind],L=inWay({}).filter(o=>!bumps(o,c,3));
  cam.getWorldDirection(face);
  side.set(-face.z,0,face.x).normalize();
  let best=null,least=1e9;
  for(const s of[turn,-turn])for(const up of[0,4,9]){
    const P=[[-26,15,7+up*.6],[-8,11,3.4+up*.3],[5,n,1+up*.12],[20,1,.3+up*.8],[42,-11,3+up],[74,-34,9+up],[120,-70,16+up]].map(([f,r,u])=>{
      const p=new T.Vector3().copy(c).addScaledVector(face,f).addScaledVector(side,r*s);
      p.y+=u;
      p.y=clamp(p.y,low(p.x,p.z),56);
      return p
    });
    const cv=new T.CatmullRomCurve3(P,false,'centripetal'),len=cv.getLength();
    let bad=up*.05+(s==turn?0:.5);
    for(let d=6;d<len;d+=2.5){
      cv.getPointAt(d/len,at);
      if(at.y<low(at.x,at.z)-.8||hits(L,at,WIDE[kind]*.7))bad+=d<70?3:1
    }
    if(bad<least){least=bad;best={cv,len}}
  }
  turn=-turn;
  begin(best)
}

// beside the nearest train: up from behind it on the camera's side, level with it for a while, then ahead and away
function race(){
  const c=cam.position;
  let l=null,d=1e9;
  for(const q of city.l){
    if(!q.cars||!q.cars.length||!POWER.on(q.a))continue;
    const e=q.cars[0].position.distanceTo(c);
    if(e<d){d=e;l=q}
  }
  if(!l)return false;
  if(l.wait>.4)l.wait=.4; // it leaves right away
  begin({l,off:-26,s:0});
  return true
}
// a place on the track, also a while past its ends, where it goes straight on
function rail(l,s){
  const u=clamp(s/l.len,.001,.999);
  l.cv.getPointAt(u,track);
  l.cv.getTangentAt(u,along);
  track.addScaledVector(along,s-u*l.len)
}
function beside(dt){
  const A=act,l=A.l;
  if(l.wait>0&&!A.d)return at.copy(l.cars[0].position).addScaledVector(face.set(0,-1,0),200); // still at the platform
  if(!A.d){
    A.d=l.d;
    rail(l,l.s);
    A.side=Math.sign((cam.position.x-track.x)*-along.z+(cam.position.z-track.z)*along.x)||1
  }
  A.run=(A.run||0)+dt;
  A.off+=dt*(A.run<3?8.5:A.run<8?1.4:mix(1.4,15,ss(8,11,A.run)));
  const away=ss(8,14,A.run);
  rail(l,l.s+A.d*A.off);
  const w=mix(13,WIDE[A.k]+3.2,ss(0,3.2,A.run))+away*22;
  at.copy(track);
  at.x-=along.z*w*A.side;
  at.z+=along.x*w*A.side;
  at.y+=mix(5,1.7,ss(0,3.5,A.run))+away*12;
  // over whatever stands beside the track
  let up=0;
  while(up<24&&hits(A.L.filter(o=>o[2]!=1.3),to.copy(at).setY(at.y+up),WIDE[A.k]*.7))up+=3;
  lift+=clamp(up-lift,-dt*5,dt*9);
  at.y+=lift;
  if(A.run>17)end();
  return at
}

function step(dt){
  if(!act||!dt)return;
  const A=act,g=A.m.g,was=to.copy(g.position).clone();
  A.t+=dt;
  if(A.l)beside(dt);
  else{
    const d=A.t*SPEED[A.k];
    if(d>=A.len)end();
    else A.cv.getPointAt(d/A.len,at)
  }
  if(!act)return;
  at.y=clamp(at.y,low(at.x,at.z)-.4,57);
  g.visible=!A.l||!!A.d;
  g.position.copy(at);
  const v=at.clone().sub(was),fast=v.length()/dt,first=yaw==null;
  if(first&&A.t<dt*1.5||fast>90||fast<.1){
    if(A.l){yaw=null;return g.visible=false}
    A.cv.getTangentAt(0,v)
  }
  const y=Math.atan2(v.x,v.z),q=Math.asin(clamp(v.y/(v.length()||1),-.42,.42));
  if(yaw==null){yaw=y;pitch=q}
  const swing=((y-yaw+PI)%(2*PI)+2*PI)%(2*PI)-PI,ease=1-Math.exp(-dt*5);
  yaw+=swing*ease;
  pitch+=(q-pitch)*ease;
  roll+=(clamp(-swing*3.2,-.6,.6)-roll)*(1-Math.exp(-dt*2.4)); // it leans into its turns
  A.m.place({p:at,yaw,pitch,roll});
  const lamps=ss(.75,.3,day);
  A.m.beam.value=mix(.06,.2,lamps); // a hint of light by day
  A.m.update(U.uT.value,dt,{batt:.93,air:.98,speed:SPEED[A.k],thr:1,turn:clamp(swing*2,-1,1),rise:pitch,depth:62-at.y,floor:at.y-H(at.x,at.z),heading:yaw,pitch,roll,x:at.x,y:at.y,z:at.z,
    ground:H,marks:[],lights:lamps>.5,still:true},false);
  A.m.sheen.value=mix(.3,1,day);
  // bubbles from its screws, and a whoosh as it goes by (wake.js)
  g.updateMatrixWorld();
  const d=SUBS[A.k].d;
  WAKE.pass(g,A.look??={prop:d.prop,size:d.body.l},fast<90?fast:0,false)
}
return api})();
