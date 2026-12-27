/* ---------- Farewell Harbor: how the sunken harbor looks, and when it is made ----------
   js/harbor.js has the town, js/pharos.js the lighthouse, js/colossus.js the fallen giant, js/oldships.js the ships. The stone, wood
   and bronze are kinds of the same effect as Atlantis (RUINS.m), so nothing new has to be prepared for them.
   Nothing is made until you come within MAKE metres; then it is made a few milliseconds a frame. Only the light shows from further off.
   PORT.step(dt,t) every frame. PORT.go() takes you there (the list beside the map in dev mode). */
const PORT=(()=>{
const A=HARBOR,P=A.PLAN,MAKE=430,SEEN=330,LIGHT=620;
const g=new T.Group,night=new T.Group;
for(const q of[g,night]){
  q.position.set(P.at[0],P.y,P.at[1]);
  q.rotation.y=P.ry;
  q.visible=false;
  scene.add(q)
}

/* ---- the light on the tower: two beams that go round, and a glare when one of them passes over you ---- */
const mRay=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,uniforms:{uT:U.uT,uDay:U.uDay,fd:{value:.005},k:{value:1},c:{value:new T.Color('#ffd48a')}},
  vertexShader:'varying vec2 v;varying vec3 n,p;void main(){v=uv;vec4 q=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;p=q.xyz;gl_Position=projectionMatrix*q;}',
  fragmentShader:`uniform float uT,uDay,fd,k;uniform vec3 c;varying vec2 v;varying vec3 n,p;
  void main(){float e=pow(abs(dot(normalize(n),normalize(p))),2.4),d=length(p);
    float s=.72+.28*sin(v.x*37.7+sin(uT*.3+v.x*12.57)*1.5)*sin(v.y*21.-uT*.7);
    gl_FragColor=vec4(c*e*s*k*exp(-fd*d*.7)*smoothstep(1.,14.,d)*smoothstep(0.,.03,v.y)*pow(1.-v.y,1.7)*mix(1.25,.62,uDay),1.);}`});
const mGlare=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{map:mHalo.uniforms.map,k:{value:1},px:mHalo.uniforms.px,fd:mRay.uniforms.fd},
  vertexShader:'uniform float px,k,fd;varying float a;void main(){vec4 q=modelViewMatrix*vec4(position,1.);float d=-q.z;a=(.35+k)*exp(-fd*d*.62);gl_PointSize=clamp((9.+26.*k)*px/d,3.,420.);gl_Position=projectionMatrix*q;}',
  fragmentShader:'uniform sampler2D map;varying float a;void main(){float m=texture2D(map,gl_PointCoord).a;gl_FragColor=vec4(vec3(1.,.82,.52)*m*a+vec3(1.)*pow(m,6.)*a,1.);}'});
const lens=new T.Group,TILT=.1,LONG=125;
lens.position.set(...PHAROS.lens);
night.add(lens);
for(const s of[-1,1]){
  const q=new T.CylinderGeometry(11,1.2,LONG,coarse?20:36,1,true);
  q.translate(0,LONG/2,0);
  const m=new T.Mesh(q,mRay);
  m.rotation.x=s*(PI/2+TILT*s);
  m.renderOrder=3;
  m.frustumCulled=false;
  lens.add(m)
}
const glare=new T.Points(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute([0,0,0],3)),mGlare);
glare.frustumCulled=false;
glare.renderOrder=4;
lens.add(glare);

/* ---- making it ---- */
const pieces=[],beds=[],lamps=[];
let work=null,made=false,fish=null,shaft=null;
function*make(){
  // what the shapes note down goes into the harbor's own lists, not into Atlantis: hence `lend`, one piece at a time
  const it=A.parts(coarse);
  for(;;){
    const q=ATLANTIS.kit.lend(A.guest,coarse,()=>it.next());
    if(q.done)break;
    const p=q.value;
    if(!p||!p.kit||!p.kit.A||!p.kit.A.i.length){yield;continue}
    const m=new T.Mesh(p.kit.geo(),RUINS.m);
    m.name=p.n;
    m.castShadow=!p.see||p.see>100;
    m.receiveShadow=true;
    g.add(m);
    pieces.push({m,at:p.at,r:p.r,see:p.see||1e9});
    p.kit.A=p.kit.B=null;
    yield
  }
  yield*RUINS.plantAll(A.plants,g,beds,28);
  const k=new Kit;
  PHAROS.turns(k,coarse);
  const m=new T.Mesh(k.geo(),RUINS.m);
  lens.add(m);
  yield;
  const board=new Kit;
  for(const q of A.signs){
    board.o=q.m;
    board.sign(q.t,q.w,0,0,0,0,q.c,q.bg)
  }
  g.add(build(bakeKit(board)));
  yield;
  // the first in the list always shines: it is where the beam falls on the town (see step)
  lamps.push({x:0,y:0,z:0,reach:46,k:2.6,c:new T.Color('#ffdc9c'),w:new T.Vector3});
  for(const l of A.lamps)if(l.reach){
    const[x,z]=A.toWorld(l.x,l.z);
    lamps.push({...l,c:new T.Color(l.c),w:new T.Vector3(x,l.y+P.y,z)})
  }
  const glow=new T.Points(haloGeo(A.lamps.filter(l=>l.s).map(l=>[l.x,l.y,l.z,l.c,l.s])),mHalo);
  glow.frustumCulled=false;
  g.add(glow);
  // daylight through the hole in the roof of the hall
  const q=new T.CylinderGeometry(3.4,5.4,19,coarse?20:36,1,true),u=q.attributes.uv;
  for(let i=0;i<u.count;i++)u.setY(i,.04+(1-u.getY(i))*.7);
  const mSun=mRay.clone();
  mSun.uniforms={...mRay.uniforms,k:{value:.5},c:{value:new T.Color('#dff3e4')}};
  shaft=new T.Mesh(q,mSun);
  shaft.position.set(0,P.street+9.6,-(P.r2+18));
  shaft.renderOrder=3;
  g.add(shaft);
  yield;
  shoal()
}
/* fish: a ring that climbs round the lighthouse, and a stream that comes in past the giant, round the ships and out again */
function shoal(){
  const n=coarse?70:300,from=schools[3].im.geometry,geo=new T.BufferGeometry;
  for(const k in from.attributes)if(k!='fi')geo.setAttribute(k,from.attributes[k]);
  geo.setIndex(from.index);
  const im=new T.InstancedMesh(geo,mFish,n);
  im.frustumCulled=false;
  g.add(im);
  fish={im,fi:strokes(im,n),f:Array.from({length:n},(_,i)=>({a:R()*PI*2,r:R(),h:R(),w:R()*6,s:.5+R()*.5,p:R()*20,low:i%5<2}))}
}
const WAY=new T.CatmullRomCurve3([[2,19,118],[4,21,88],[8,15,50],[27,12,16],[22,11,-22],[0,13,-34],[-27,12,-16],[-30,12,18],[-12,14,48],[-6,20,86],[-4,19,120]].map(p=>new T.Vector3(...p)),true),WL=WAY.getLength();
const fo=new T.Object3D,l0=new T.Vector3,l1=new T.Vector3;
fo.rotation.order='YXZ';
function fishStep(dt,t){
  const[X,,Z]=PHAROS.lens;
  for(let i=0;i<fish.im.count;i++){
    const f=fish.f[i];
    if(f.low){
      f.a=(f.a+dt*2.4/WL*PI*2)%(PI*2);
      // in three loose groups
      const u=((f.a*.18+Math.floor(f.w)/6*3+t*2.2/WL)%1+1)%1;
      WAY.getPoint(u,l0);
      WAY.getTangent(u,l1);
      fo.position.set(l0.x+(f.r-.5)*5,l0.y+(f.h-.5)*4+Math.sin(t*.5+f.w)*.4,l0.z+(Math.sin(f.w*9)*2.5));
      fo.rotation.set(-Math.asin(l1.y),Math.atan2(l1.x,l1.z),0)
    }else{
      const wide=14+f.r*8+Math.sin(t*.21+f.h*6)*2;
      f.a+=dt*3/wide;
      fo.position.set(X+Math.sin(f.a)*wide,26+f.h*36+Math.sin(f.a*2+f.w)*1.6,Z+Math.cos(f.a)*wide);
      fo.rotation.set(0,f.a+PI/2,-.22)
    }
    fo.scale.setScalar(f.s);
    fo.updateMatrix();
    fish.im.setMatrixAt(i,fo.matrix);
    f.p+=dt*8;
    fish.fi.setXYZ(i,f.p%(4*PI),.62,.28)
  }
  fish.im.instanceMatrix.needsUpdate=true;
  fish.fi.needsUpdate=true
}

/* ---- every frame ---- */
const local=new T.Vector3,dir=new T.Vector3,eye=new T.Vector3;
let away=1e9,drawn=-1;
const api={g,night,pieces,beds,spare:[mRay,mGlare],now:false,get made(){return made},get away(){return away}};
function turn(t){
  const p=cam.position;
  lens.rotation.y=t*.19;
  mRay.uniforms.fd.value=scene.fog.density;
  // how near one of the two beams is to your eyes
  night.updateMatrixWorld();
  dir.set(0,0,1).transformDirection(lens.matrixWorld);
  eye.setFromMatrixPosition(lens.matrixWorld).sub(p).negate().setY(0).normalize();
  mGlare.uniforms.k.value=Math.pow(Math.abs(dir.dot(eye)),40);
  mRay.uniforms.k.value=.5;
  if(!lamps.length)return;
  // the bright spot that sweeps over the roofs, on the side where the town is
  const s=dir.x*(P.at[0]-p.x)+dir.z*(P.at[1]-p.z);
  lamps[0].w.setFromMatrixPosition(lens.matrixWorld).addScaledVector(dir,(s<0?-1:1)*62);
  lamps[0].w.y-=24
}
api.step=(dt,t)=>{
  const p=cam.position,d=Math.hypot(p.x-P.at[0],p.z-P.at[1]);
  away=d;
  night.visible=d<LIGHT&&!menuUp;
  if(night.visible)turn(t);
  if(!made){
    if(d>MAKE||menuUp)return;
    if(!work)work=make();
    const t0=performance.now(),ms=api.now?1e9:d<190?9:4;
    while(performance.now()-t0<ms)if(work.next().done){TECH.dress('harbor');made=true;work=null;dirtyShadow=true;break}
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
    for(const q of pieces)if(q.see>100&&q.see<1e9)q.m.castShadow=level<2;
    for(const q of beds){
      q.im.count=Math.ceil(q.im.instanceMatrix.count*[.9,.8,.6,.45,.4][level])
    }
    fish.im.count=Math.ceil(fish.f.length*[1,.9,.6,.45,.4][level])
  }
  for(const q of beds){
    const near=q.at.center.distanceTo(local)-q.at.radius;
    q.im.visible=near<q.see*(q.at.center.z>58?1.7:1.1)*less*(coarse?.7:1);
    q.im.castShadow=near<26&&level<2&&!coarse
  }
  RUINS.uFoot.value=-P.y;
  RUINS.uPulse.value=1;
  shaft.visible=level<3;
  fish.im.visible=d<240;
  if(fish.im.visible)fishStep(dt,t);
  RUINS.shine(lamps,t)
};

/* Dev mode: straight to the way in, looking past the giant at the town (js/game/travel.js asks). */
api.go=()=>{
  const[x,z]=A.toWorld(-10,152),[a,b]=A.toWorld(6,60),y=P.y+27,h=P.y+21;
  if(ride)stopRide();
  if(D.sub)leaveSub();
  if(D.in)podOut();
  D.dry=false;
  if(!D.on)diveIn();
  D.p.set(x,y,z);
  D.v.set(0,0,0);
  D.yaw=Math.atan2(x-a,z-b);
  D.pit=Math.atan2(h-y,Math.hypot(x-a,z-b));
  D.cruise=false;
  api.now=true;
  for(let i=0;i<40;i++)WILDS.update(1/60,0,D.p,{on:true,yaw:D.yaw,fast:true});
  say('Farewell Harbor')
};
return api
})();
