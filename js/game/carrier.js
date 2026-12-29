/* ---------- The Cold Comfort: how the sunken carrier looks, and when she is made ----------
   js/carrier.js has the shapes, js/warbirds.js the planes, guns and submarine. The steel is a few more kinds of the same effect as
   Atlantis and the galleon (RUINS.m), so nothing new has to be prepared for it.
   Nothing is made until you come within MAKE metres; then she is made a few milliseconds a frame.
   FLATTOP.step(dt,t) every frame. FLATTOP.go() takes you there (the list beside the map in dev mode). */
const FLATTOP=(()=>{
const A=CARRIER,P=A.PLAN,MAKE=370,SEEN=300;
const g=new T.Group;
A.worldM.decompose(g.position,g.quaternion,g.scale);
g.visible=false;
scene.add(g);

/* daylight falling through the two elevator wells and the hole in the flight deck */
const mShaft=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,uniforms:{uT:U.uT,uDay:U.uDay,fd:{value:.005},uIn:{value:1}},
  vertexShader:'varying vec2 v;varying vec3 n,p;void main(){v=uv;vec4 q=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;p=q.xyz;gl_Position=projectionMatrix*q;}',
  fragmentShader:`uniform float uT,uDay,fd,uIn;varying vec2 v;varying vec3 n,p;
  void main(){float e=pow(abs(dot(normalize(n),normalize(p))),1.6),d=length(p);
    float s=.55+.45*sin(v.x*43.98+sin(uT*.23+v.x*12.566)*1.7)*sin(v.x*18.85-uT*.31);
    gl_FragColor=vec4(vec3(.55,.80,1.)*e*s*.34*exp(-fd*fd*d*d*.5)*smoothstep(1.,6.,d)*smoothstep(0.,.45,v.y)*smoothstep(1.,.72,v.y)*uDay*uIn,1.);}`});
const shafts=[];
function shaft(x,z,r,y0,y1){
  const q=new T.CylinderGeometry(r*.96,r*1.12,y1-y0,coarse?20:36,1,true),m=new T.Mesh(q,mShaft);
  m.position.set(x,(y0+y1)/2,z);
  m.renderOrder=3;
  g.add(m);
  shafts.push(m)
}

/* ---- making her ---- */
const pieces=[],beds=[],lamps=[];
let work=null,made=false,fish=null,glow=null;
function*make(){
  for(const q of A.parts(coarse)){
    if(!q.kit.A.i.length)continue;
    const m=new T.Mesh(q.kit.geo(),RUINS.m);
    m.name=q.n;
    m.castShadow=m.receiveShadow=true;
    g.add(m);
    pieces.push({m,at:q.at,r:q.r,see:q.see||1e9});
    q.kit.A=q.kit.B=null;
    yield
  }
  TECH.dress('wreck'); // the ten finds of its tech pack
  yield;
  yield*RUINS.plantAll(A.plants,g,beds);
  const board=new Kit;
  for(const q of A.signs){
    if(q.m){board.o=q.m;board.sign(q.t,q.w,0,0,0,0,q.c,q.bg);board.o=new T.Matrix4}
    else board.sign(q.t,q.w,q.x,q.y,q.z,q.ry,q.c,q.bg)
  }
  const names=build(bakeKit(board));
  g.add(names);
  for(const l of A.lamps)if(l.reach)lamps.push({...l,c:new T.Color(l.c),w:A.toWorld(l.x,l.y,l.z)});
  glow=new T.Points(haloGeo(A.lamps.filter(l=>l.s).map(l=>[l.x,l.y,l.z,l.c,l.s])),mHalo);
  glow.frustumCulled=false;
  g.add(glow);
  shaft(0,44,5.2,P.hang+.4,P.fly+2.5);
  shaft(0,-44,5.2,P.hang+4.4,P.fly+2.5);
  shaft(3,7,4.4,P.hang-3,P.fly+2.5);
  yield;
  shoal()
}
/* the new crew: fish that stream through the hangar and out of the doors, and a ring round the tower */
function shoal(){
  const n=coarse?60:230,from=schools[3].im.geometry,geo=new T.BufferGeometry;
  for(const k in from.attributes)if(k!='fi')geo.setAttribute(k,from.attributes[k]);
  geo.setIndex(from.index);
  const im=new T.InstancedMesh(geo,mFish,n);
  im.frustumCulled=false;
  g.add(im);
  fish={im,fi:strokes(im,n),low:coarse?24:90,f:Array.from({length:n},()=>({a:R()*PI*2,r:R(),h:R(),w:R()*6,s:.5+R()*.45,p:R()*20}))}
}
const fo=new T.Object3D;
fo.rotation.order='YXZ';
// a long loop down the middle of the hangar, over the parked planes
const loop=(a,o)=>o.set(Math.sin(a)*2.2+Math.sin(a*3)*.7,P.hang+6.3+Math.sin(a*2)*.7,2+Math.cos(a)*34);
const l0=new T.Vector3,l1=new T.Vector3;
function fishStep(dt,t){
  fish.f.forEach((f,i)=>{
    if(i<fish.low){
      f.a+=dt*1.6/22;
      const a=f.a+(i%3)*.12;
      loop(a,l0);
      loop(a+.02,l1);
      fo.position.set(l0.x+(f.r-.5)*2,l0.y+(f.h-.5)*1.5+Math.sin(t*.6+f.w)*.2,l0.z);
      fo.rotation.set(0,Math.atan2(l1.x-l0.x,l1.z-l0.z),0);
      fo.scale.setScalar(f.s*.5)
    }else{
      const wide=9+f.r*6+Math.sin(t*.2+f.h*6)*2;
      f.a+=dt*2.5/wide;
      fo.position.set(-15+Math.sin(f.a)*wide,31+f.h*13+Math.sin(f.a*2+f.w)*1.5,3+Math.cos(f.a)*wide*1.5);
      fo.rotation.set(0,f.a+PI/2,-.2);
      fo.scale.setScalar(f.s)
    }
    fo.updateMatrix();
    fish.im.setMatrixAt(i,fo.matrix);
    f.p+=dt*7;
    fish.fi.setXYZ(i,f.p%(4*PI),.6,.25)
  });
  fish.im.instanceMatrix.needsUpdate=true;
  fish.fi.needsUpdate=true
}

/* ---- every frame ---- */
const local=new T.Vector3;
let away=1e9,drawn=-1;
const api={g,pieces,beds,spare:[mShaft],now:false,get made(){return made}};
api.step=(dt,t)=>{
  const p=cam.position,d=Math.hypot(p.x-P.at[0],p.z-P.at[1]);
  away=d;
  if(!made){
    if(d>MAKE||menuUp)return;
    if(!work)work=make();
    const t0=performance.now(),ms=api.now?1e9:budget(d<170?9:4);
    while(performance.now()-t0<ms)if(work.next().done){made=true;work=null;dirtyShadow=true;break}
    if(d<SEEN)g.visible=true;
    if(!made)return
  }
  g.visible=d<SEEN;
  if(!g.visible)return;
  g.worldToLocal(local.copy(p));
  const less=[1,1,.75,.55,.4][level];
  for(const q of pieces)if(q.see<1e9)q.m.visible=Math.hypot(q.at[0]-local.x,q.at[1]-local.y,q.at[2]-local.z)-q.r<q.see*less;
  if(drawn!=level){
    // a slower card gets fewer corals and fish, and only the big ones throw a shadow
    drawn=level;
    for(const q of beds){
      const all=q.im.instanceMatrix.count;
      q.im.count=Math.ceil(all*[1,.9,.6,.45,.4][level]);
      q.im.castShadow=!coarse&&level<2
    }
    fish.im.count=Math.ceil(fish.f.length*[1,.9,.6,.5,.42][level])
  }
  for(const q of beds)q.im.visible=q.at.center.distanceTo(local)-q.at.radius<q.see*less*(coarse?.6:1);
  if(RUINS.g.visible||MAGPIE.g.visible)return; // both at once never happens in play: they are far apart
  RUINS.uFoot.value=-P.y;
  RUINS.uPulse.value=1;
  mShaft.uniforms.fd.value=scene.fog.density;
  // seen from outside the light would hang over the deck like a box, so it only shows once you are in the hangar
  const out=Math.max(0,Math.abs(local.x)-12,Math.abs(local.z)-74,local.y-P.fly+1);
  mShaft.uniforms.uIn.value=Math.max(0,1-out/5);
  for(const q of shafts)q.visible=out<5;
  fish.im.visible=d<170;
  if(fish.im.visible)fishStep(dt,t);
  RUINS.shine(lamps,t)
};
api.creak=()=>away<100?away*.25:1e9;

/* ---- her story, told by PAM (js/lore.js): the war room, the radio room, the cold room, the hole, and leaving ----
   The parts always come in this order, wherever you go first. Each has the place it belongs to, and most have a second way in:
   the same line again, after a longer quiet, so that nobody misses the end by skipping a room. */
const here=()=>A.toShip(D.p.x,D.p.y,D.p.z);
const box=(x0,x1,y0,y1,z0,z1)=>()=>{
  const[x,y,z]=here();
  return x>x0&&x<x1&&y>y0&&y<y1&&z>z0&&z<z1
};
const inTower=box(-19.4,-12.6,P.fly-.5,P.isle[2]+3,-9,15),upTower=box(-19.4,-12.6,P.isle[0],P.isle[2]+3,-9,15),inHull=box(-11.5,11.5,0,P.fly-1,-76,76);
const inside=()=>inTower()||inHull();
const inCold=box(-9,9,P.low-.5,P.crew,33.5,44.5),byHole=box(-2,30,P.low-1,P.hang+2,-6,20);
const cold=()=>LOOT.items.some(q=>q.where=='wreck'&&q.got&&q.d.name=='Warm stone');
const off=()=>Math.hypot(D.p.x-P.at[0],D.p.z-P.at[1]);
LORE.add('wreck',[
  {say:'fleet1',when:()=>off()<115},
  {say:'fleetlog',log:1,title:'PAM reads the admiral\'s log'},
  {say:'fleetdot',log:2,title:'PAM reads Dot\'s note'},
  {say:'fleet2',after:'fleet1',rest:2,when:()=>inTower()||inCold()},
  {say:'fleet2',after:'fleet1',rest:25,when:inside},
  {say:'fleet3',after:'fleet2',rest:2,when:()=>upTower()||inCold()},
  {say:'fleet3',after:'fleet2',rest:20,when:inside},
  {say:'fleet4',after:'fleet3',rest:2,when:inCold},
  {say:'fleet4',after:'fleet3',rest:12,when:()=>cold()&&inside()},
  {say:'fleet5',after:'fleet4',rest:4,when:()=>byHole()||!inside()},
  {say:'fleet6',after:'fleet5',rest:3},
  {say:'fleet7',after:'fleet6',rest:4,when:()=>TECH.all('wreck')&&off()>75}
]);

/* Dev mode: straight to the ship, looking at the hole in her side (js/game/travel.js asks). */
api.go=()=>{
  const v=A.toWorld(70,31,72),to=A.toWorld(0,15,2);
  if(ride)stopRide();
  if(D.sub)leaveSub();
  if(D.in)podOut();
  D.dry=false;
  if(!D.on)diveIn();
  D.p.copy(v);
  D.v.set(0,0,0);
  D.yaw=Math.atan2(v.x-to.x,v.z-to.z);
  D.pit=Math.atan2(to.y-v.y,Math.hypot(v.x-to.x,v.z-to.z));
  D.cruise=false;
  api.now=true;
  for(let i=0;i<40;i++)WILDS.update(1/60,0,D.p,{on:true,yaw:D.yaw,fast:true});
  say('The Cold Comfort')
};
return api
})();
