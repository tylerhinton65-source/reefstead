/* ---------- The Hanging Gardens: how they look, and when they are made ----------
   js/babylon.js has the mountain, js/ishtar.js the gate and the winged bulls, js/babylonrooms.js the rooms, js/hanging.js the plants.
   The brick is a few more kinds of the same effect as Atlantis (RUINS.m), so nothing new has to be prepared for it.
   Nothing is made until you come within MAKE metres; then it is made a few milliseconds a frame.
   EDEN.step(dt,t) every frame. EDEN.go() takes you there (the list beside the map in dev mode). */
const EDEN=(()=>{
const A=BABYLON,P=A.PLAN,MAKE=480,SEEN=410,SHOWN=330; // when it is made, when any of it is drawn, and how far a single part can be seen
const g=new T.Group;
g.position.set(P.at[0],P.y,P.at[1]);
g.rotation.y=P.ry;
g.visible=false;
scene.add(g);

/* ---- sand that falls like water, and the dust where it lands. fl.x: 0 a sheet, 1 dust ---- */
const mSand=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{uT:U.uT,uDay:U.uDay,uFog:U.uFog,fd:{value:.005}},
  vertexShader:'attribute vec2 fl;varying vec2 v,f;varying vec3 p;void main(){v=uv;f=fl;vec4 q=modelViewMatrix*vec4(position,1.);p=q.xyz;gl_Position=projectionMatrix*q;}',
  fragmentShader:`uniform float uT,uDay,fd;uniform vec3 uFog;varying vec2 v,f;varying vec3 p;
  float h(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}
  float n(vec2 q){vec2 i=floor(q),a=fract(q);a=a*a*(3.-2.*a);return mix(mix(h(i),h(i+vec2(1.,0.)),a.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.)),a.x),a.y);}
  void main(){
    float d=length(p),a,l;
    if(f.x<.5){
      // v.y is how far it has fallen in metres, f.y the same from 0 to 1, v.x runs from edge to edge
      float s=v.y-uT*2.1,e=smoothstep(0.,.22+.12*n(vec2(v.y*.7,uT*.6)),.5-abs(v.x-.5));
      float g1=n(vec2(v.x*15.,s*.55)),g2=n(vec2(v.x*38.+3.,s*1.3)),g3=n(vec2(v.x*90.,s*4.));
      l=.72+.4*g1+.22*g2+.2*(g3-.5)*exp(-d*.05);
      a=e*mix(.97,.42+.6*g1*g2*1.7,smoothstep(.1,1.,f.y));
    }else{
      vec2 q=v*2.-1.;float r=length(q);
      a=(1.-smoothstep(.15,1.,r))*(.35+.65*n(q*2.3+vec2(f.y*9.,-uT*.45)))*(.5+.5*n(q*5.+vec2(uT*.2,-uT*.8)))*.5;l=1.;
    }
    float k=exp(-fd*fd*d*d*.8);
    gl_FragColor=vec4(mix(uFog,vec3(1.,.72,.36)*l*mix(.32,1.,uDay),k),a*mix(.6,1.,k));
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`});
function sands(L){
  const p=[],u=[],f=[],ix=[],m=coarse?8:14;
  for(const q of L){
    const c=Math.cos(q.ry),s=Math.sin(q.ry),v0=p.length/3,put3=(x,y,z,a,b,i,j)=>{p.push(q.x+x*c+z*s,q.y+y,q.z-x*s+z*c);u.push(a,b);f.push(i,j)};
    // it slides out over the edge and then drops. Two sheets, a little apart, so that it has some body
    for(const[o,w]of[[0,1],[.22,.72]]){
      const v=p.length/3;
      for(let i=0;i<=m;i++){
        const t=i/m,y=-q.h*t*t*.55-q.h*t*.45,z=q.out*(1-Math.pow(1-t,3))*.95+o,W=q.w*w*(.82+.3*t);
        for(const e of[-1,1])put3(e*W/2,y,z,e*.5+.5,-y,0,t);
        if(i){const j=v+i*2;ix.push(j-2,j-1,j,j,j-1,j+1)}
      }
    }
    // dust: a few soft flat puffs across each other
    for(let i=0;i<4;i++){
      const a=i*PI/4+.3,r=q.w*(.95+.25*(i%2)),v=p.length/3,x=Math.cos(a),z=Math.sin(a);
      for(const[e,b]of[[-1,0],[1,0],[-1,1],[1,1]])put3(e*r*x,-q.h-.35+b*r*1.15,q.out+.2+e*r*z,e*.5+.5,b,1,i*.23+q.x*.01);
      ix.push(v,v+1,v+2,v+2,v+1,v+3)
    }
  }
  const G=new T.BufferGeometry;
  G.setAttribute('position',new T.Float32BufferAttribute(p,3));
  G.setAttribute('uv',new T.Float32BufferAttribute(u,2));
  G.setAttribute('fl',new T.Float32BufferAttribute(f,2));
  G.setIndex(ix);
  const M=new T.Mesh(G,mSand);
  M.renderOrder=2;
  return M
}

/* ---- the plants. They stand in squares of CELL metres, for finding what is in view. All of a kind is drawn at once ----
   One shape for each square meant a thousand drawings here. Now each kind has three: light ones, those close by with all their leaves, and the
   very closest, which throw a shadow. gather() fills them again when you have moved or turned a little. */
const CELL=26,beds=[],crowds=[],mats={};
const FINE=[28,23,18,13,10]; // how close a plant must be for all its leaves, by picture quality
const CAST=14;               // and for its shadow
const matOf=(sway)=>mats[sway]||=wet(std({side:T.DoubleSide,envMapIntensity:.35}),sway?{sway,wild:1}:{wild:1});
function*plantAll(){
  const L={},by={},o=new T.Object3D,c=new T.Color;
  const bow=new T.Quaternion,axis=new T.Vector3,at=new T.Vector3,box=new T.Box3;
  o.rotation.order='YXZ';
  for(const q of A.green)(L[[q.kd,q.side,Math.floor(q.x/CELL),Math.floor(q.y/14),Math.floor(q.z/CELL)].join()]||=[]).push(q);
  for(const id in L)(by[id.split(',')[0]]||=[]).push(L[id]);
  for(const kd in by){
    const K=HANGKIT.L[kd],n=by[kd].reduce((a,l)=>a+l.length,0),M=new Float32Array(n*16),C=new Float32Array(n*3);
    const shape=low=>{const k=new Kit;K.mk(k,low);return weld(k.geo())};
    const mesh=(geo,most)=>{
      const im=new T.InstancedMesh(geo,matOf(K.sway),most);
      im.setColorAt(0,c.set('#fff'));
      im.frustumCulled=false; // gather() leaves out what is not in view
      im.receiveShadow=true;
      im.count=0;
      im.visible=false;
      g.add(im);
      return im
    };
    const light=shape(true),far=mesh(light,n);
    yield;
    let full=null,cast=null;
    if(!coarse){
      const geo=shape(false);
      full=mesh(geo,Math.min(n,900));
      cast=mesh(geo,Math.min(n,300));
      cast.castShadow=true;
      yield
    }
    light.computeBoundingSphere();
    const reach=light.boundingSphere.center.length()+light.boundingSphere.radius;
    crowds.push({kd,M,C,far,full,cast});
    let i=0;
    for(const l of by[kd]){
      const from=i;
      let most=0;
      box.makeEmpty();
      l.forEach((q,j)=>{
        o.position.set(q.x,q.y,q.z);
        o.rotation.set((hash(q.x,j)-.5)*.12,q.ry,(hash(j,q.z)-.5)*.12);
        if(q.lean)o.quaternion.premultiply(bow.setFromAxisAngle(axis.set(q.lean[1],0,-q.lean[0]),q.lean[2]));
        o.scale.setScalar(q.s);
        o.updateMatrix();
        o.matrix.toArray(M,i*16);
        c.set(q.c).offsetHSL((hash(q.z,q.x)-.5)*.04,0,(hash(q.x+1,q.z)-.5)*.1).toArray(C,i*3);
        box.expandByPoint(at.set(q.x,q.y,q.z));
        most=Math.max(most,q.s*reach);
        i++
      });
      beds.push({kd,w:crowds.at(-1),from,n:l.length,at:box.getCenter(new T.Vector3),r:box.getSize(at).length()/2+most,most,side:l[0].side,small:['tuft','brain','stag','vase'].includes(kd)});
      if(beds.length%40==0)yield
    }
  }
}
const seenFrom=new T.Vector3(1e9,0,0),seenTo=new T.Vector3,facing=new T.Vector3,view=new T.Frustum,toClip=new T.Matrix4,ball=new T.Sphere;
let shownAt=-1,wideAt=0;
function gather(p,less,fine){
  cam.getWorldDirection(facing);
  // the margins below cover what comes into view before the next time, also when you turn fast
  if(shownAt==level&&wideAt==cam.projectionMatrix.elements[0]&&p.distanceToSquared(seenFrom)<.36&&facing.dot(seenTo)>.9985)return;
  shownAt=level;
  wideAt=cam.projectionMatrix.elements[0];
  seenFrom.copy(p);
  seenTo.copy(facing);
  cam.updateMatrixWorld();
  view.setFromProjectionMatrix(toClip.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse).multiply(g.matrixWorld));
  for(const w of crowds)for(const im of[w.far,w.full,w.cast])if(im)im.count=0;
  const part=[1,1,.75,.55,.4][level];
  const add=(im,w,i)=>{
    const n=im.count++,a=im.instanceMatrix.array,c=im.instanceColor.array;
    for(let e=0,f=i*16,t=n*16;e<16;e++)a[t+e]=w.M[f+e];
    c[n*3]=w.C[i*3];
    c[n*3+1]=w.C[i*3+1];
    c[n*3+2]=w.C[i*3+2]
  };
  for(const q of beds){
    const d=q.at.distanceTo(p),e=d-q.r;
    if(e>=(q.small?150:SHOWN)*less||turned(q,p))continue;
    // what throws a shadow counts even behind you
    ball.center.copy(q.at);
    ball.radius=q.r+.7+Math.min(d,SHOWN)*.15;
    if(e>CAST&&!view.intersectsSphere(ball))continue;
    const w=q.w,n=q.small?Math.ceil(q.n*part):q.n;
    if(!w.full||e>fine){
      for(let i=q.from;i<q.from+n;i++)add(w.far,w,i);
      continue
    }
    for(let i=q.from;i<q.from+n;i++){
      const v=Math.hypot(w.M[i*16+12]-p.x,w.M[i*16+13]-p.y,w.M[i*16+14]-p.z)-q.most; // from its nearest leaf: a curtain hangs far down from its root
      add(v<CAST&&level<2&&w.cast.count<w.cast.instanceMatrix.count?w.cast:v<fine&&w.full.count<w.full.instanceMatrix.count?w.full:w.far,w,i)
    }
  }
  for(const w of crowds)for(const im of[w.far,w.full,w.cast])if(im){
    im.visible=im.count>0;
    if(im.visible)for(const[a,k]of[[im.instanceMatrix,16],[im.instanceColor,3]]){
      a.clearUpdateRanges();
      a.addUpdateRange(0,im.count*k);
      a.needsUpdate=true
    }
  }
}

/* ---- making it ---- */
const pieces=[],near=[],lamps=[];
let work=null,made=false,fish=null;
function*make(){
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
    pieces.push({m,at:p.at,r:p.r,see:p.see||1e9,side:p.side});
    p.kit.A=p.kit.B=null;
    yield
  }
  for(const q of A.turning){
    const m=new T.Mesh(q.kit.geo(),RUINS.m);
    m.matrixAutoUpdate=false;
    m.receiveShadow=true;
    m.name='turning';
    q.kit=null;
    g.add(m);
    pieces.push({m,at:q.at,r:9,see:60,side:null,base:new T.Matrix4().setPosition(...q.at).multiply(q.m),rate:q.rate})
  }
  yield*plantAll();
  // the walls are only skins: these blocks inside the mountain keep the sun out of the rooms. They are never seen
  const hide=new T.MeshBasicMaterial({colorWrite:false,depthWrite:false,side:T.FrontSide,shadowSide:T.FrontSide});
  for(const[x0,x1,y0,y1,z0,z1]of A.inner){
    const m=new T.Mesh(new T.BoxGeometry(x1-x0,y1-y0,z1-z0),hide);
    m.position.set((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);
    m.castShadow=true;
    m.name='shade';
    g.add(m)
  }
  yield*RUINS.plantAll(A.plants,g,near,28);
  g.add(sands(A.falls));
  yield;
  lamps.push({x:0,y:0,z:0,reach:46,k:4.2,c:new T.Color('#ffc983'),w:new T.Vector3(...(([x,z])=>[x,P.y+16,z])(A.toWorld(0,22)))});
  for(const l of A.lamps)if(l.reach){
    const[x,z]=A.toWorld(l.x,l.z);
    lamps.push({...l,c:new T.Color(l.c),w:new T.Vector3(x,l.y+P.y,z)})
  }
  const glow=new T.Points(haloGeo(A.lamps.filter(l=>l.s).map(l=>[l.x,l.y,l.z,l.c,l.s])),mHalo);
  glow.frustumCulled=false;
  g.add(glow)
}

/* ---- every frame ---- */
const local=new T.Vector3,SPIN=new T.Matrix4;
let away=1e9;
const api={g,pieces,beds,crowds,near,lamps,spare:[mSand,matOf(0)],mat:matOf,now:false,get made(){return made},get away(){return away}};
// the back of the mountain is hidden by the mountain itself: a wall that looks the other way is not drawn
const turned=(q,b)=>q.side&&b.y<A.TOP+8&&(q.side[0]=='x'?(b.x-q.at0)*(q.side=='x1'?1:-1):(b.z-q.at0)*(q.side=='z1'?1:-1))<-6;
api.step=(dt,t)=>{
  const p=cam.position,d=Math.hypot(p.x-P.at[0],p.z-P.at[1]);
  away=d;
  if(!made){
    if(d>MAKE||menuUp)return;
    if(!work)work=make();
    const t0=performance.now(),ms=api.now?1e9:d<200?9:4;
    while(performance.now()-t0<ms)if(work.next().done){
      TECH.dress('babylon');
      made=true;
      work=null;
      dirtyShadow=true;
      for(const q of[...pieces,...beds])if(q.side)q.at0=q.side[0]=='x'?q.at[0]??q.at.x:q.at[2]??q.at.z;
      break
    }
    if(d<SEEN)g.visible=true;
    if(!made)return
  }
  g.visible=d<SEEN;
  if(!g.visible)return;
  g.worldToLocal(local.copy(p));
  const less=[1,1,.75,.6,.45][level],fine=FINE[level];
  for(const q of pieces)q.m.visible=!turned(q,local)&&Math.hypot(q.at[0]-local.x,q.at[1]-local.y,q.at[2]-local.z)-q.r<(q.see==1e9?SHOWN:q.see*less);
  for(const q of pieces)if(q.rate&&q.m.visible){
    q.m.matrix.copy(q.base).multiply(SPIN.makeRotationY(t*q.rate));
    q.m.matrixWorldNeedsUpdate=true
  }
  gather(local,less,fine);
  for(const q of near)q.im.visible=q.at.center.distanceTo(local)-q.at.radius<q.see*less;
  mSand.uniforms.fd.value=scene.fog.density;
  RUINS.uFoot.value=-P.y-A.kit.GL;
  RUINS.uPulse.value=1;
  RUINS.shine(lamps,t)
};
/* Dev mode: straight to the start of the street, looking through the gate at the gardens. */
api.go=()=>{
  const[x,z]=A.toWorld(0,204),[a,b]=A.toWorld(0,40),y=P.y+A.kit.GL+4,h=P.y+A.kit.GL+24;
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
  say('The Hanging Gardens')
};
return api
})();
