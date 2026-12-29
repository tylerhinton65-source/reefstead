/* ---------- What a moving sub leaves behind: bubbles from its screws, light ahead of it, and a whoosh as it goes by ----------
   Anything that moves like a sub calls WAKE.pass(model, look, speed, mine) once a frame while it moves:
     model  the group that is drawn    look   {prop:[[x,y,z],...], lamps:[...] if it has no beams of its own, size: metres from middle to stern}
     speed  metres a second            mine   true for the sub you are in, which you don't hear pass
   Your own sub (subs.js) and the subs on cue for filming (flyby.js) do that. The dock's errand subs are found here by themselves. The bubbles are one draw, and the graphics card moves them. */
const WAKE=(()=>{
const N=coarse?220:760,LIFE=4,SHOW=[1,1,.6,.35,.2],FAR=90; // how many bubbles, how long each lasts, the share per picture quality
const HEAR=30;                                              // how far off a passing sub can be heard, in metres
const LOOKS={ // the errand subs, modelled in models.js
  taxi:{prop:[[1.35,.1,-2.4],[-1.35,.1,-2.4]],lamps:[[.75,-.75,1.8],[-.75,-.75,1.8]],size:2.4},
  cargo:{prop:[[1.5,.1,-8],[-1.5,.1,-8]],lamps:[[.9,-.5,4.5],[-.9,-.5,4.5]],size:8},
  manta:{prop:[[1.2,.05,-2.7],[-1.2,.05,-2.7]],lamps:[[.8,.1,2.6],[-.8,.1,2.6]],size:4}
};

/* ---- the bubbles: where each started, how it was thrown, when, and how big ---- */
const P=new Float32Array(N*3).fill(-999),Q=new Float32Array(N*3),A=new Float32Array(N*2).fill(-99),g=new T.BufferGeometry;
g.setAttribute('position',new T.BufferAttribute(P,3));
g.setAttribute('aV',new T.BufferAttribute(Q,3));
g.setAttribute('aS',new T.BufferAttribute(A,2));
const uPx={value:300};
const trail=new T.Points(g,new T.ShaderMaterial({
  transparent:true,
  depthWrite:false,
  uniforms:{uT:U.uT,uDay:U.uDay,uPx},
  vertexShader:`attribute vec3 aV;attribute vec2 aS;uniform float uT,uDay,uPx;varying vec4 vC;varying float vF;
void main(){
  // a size below zero is froth: a soft pale puff between the bubbles
  float big=abs(aS.y);
  vF=step(aS.y,0.);
  float t=uT-aS.x,f=t/${LIFE.toFixed(1)},s=fract(big*913.7);
  // thrown back by the screw, slowed by the water, then up with a wobble
  vec3 p=position+aV*(1.-exp(-t*1.8))/1.8;
  p+=vec3(sin(t*3.+s*40.)*.07*t,.42*t*t/(1.+t*.55)*(.55+s),cos(t*2.6+s*60.)*.07*t);
  vec4 v=viewMatrix*vec4(p,1.);
  gl_Position=projectionMatrix*v;
  float z=max(-v.z,.05),px=big*(.7+f*mix(1.1,2.6,vF))*projectionMatrix[1][1]*uPx/z*2.;
  float a=smoothstep(0.,.05,f)*(1.-smoothstep(.45,1.,f))*exp(-z*.022)*min(1.,px*px/2.6)*smoothstep(.4,1.6,z)*mix(1.,.2,vF);
  if(f<0.||f>1.||p.y>61.4||a<.004)gl_Position=vec4(9.,9.,9.,1.);
  gl_PointSize=clamp(px,1.6,140.);
  vC=vec4(mix(vec3(.16,.36,.48),vec3(.88,1.,1.),uDay),a);
}`,
  fragmentShader:`varying vec4 vC;varying float vF;
void main(){
  vec2 q=gl_PointCoord*2.-1.;float r=length(q),rim=smoothstep(.5,.88,r)*smoothstep(1.,.9,r);
  float a=vC.a*(.16*step(r,.95)+.75*rim+.85*(1.-smoothstep(.05,.32,length(q-vec2(-.32,-.36)))));
  if(vF>.5)a=vC.a*(1.-smoothstep(.1,1.,r));
  if(a<.003)discard;
  gl_FragColor=vec4(vC.rgb,a);
}`
}));
trail.frustumCulled=false;
trail.renderOrder=2;
scene.add(trail);
for(const b of Object.values(g.attributes))b.onUpload(()=>b.clearUpdateRanges());
let next=0,left=0;
function puff(p,v,size){
  const i=next=(next+1)%Math.max(1,N*SHOW[level]|0);
  P.set([p.x,p.y,p.z],i*3);
  Q.set([v.x,v.y,v.z],i*3);
  A.set([U.uT.value,size],i*2);
  for(const b of Object.values(g.attributes)){
    b.addUpdateRange(i*b.itemSize,b.itemSize);
    b.needsUpdate=true
  }
  left=LIFE
}

/* ---- beams for the errand subs, which have lamps but no light in front of them. Six cones that go to whichever is nearest ---- */
const beamM=new T.ShaderMaterial({
  transparent:true,
  depthWrite:false,
  blending:T.AdditiveBlending,
  side:T.DoubleSide,
  uniforms:{a:{value:0}},
  vertexShader:`varying vec3 n,w;varying float z;
void main(){z=position.z;n=normalize(normalMatrix*normal);vec4 p=modelViewMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*p;}`,
  fragmentShader:`uniform float a;varying vec3 n,w;varying float z;
void main(){
  float e=abs(dot(normalize(n),normalize(w))),q=z/15.;
  gl_FragColor=vec4(vec3(.85,1.,.94)*a*pow(e,2.2)*pow(max(0.,1.-q),2.)*smoothstep(0.,.02,q)*smoothstep(.3,2.5,-w.z)*exp(w.z*.012),1.);
}`
});
const cone=new T.CylinderGeometry(3.4,.12,15,28,1,true).translate(0,7.5,0).rotateX(PI/2),cones=[];
for(let i=0;i<(coarse?2:6);i++){
  const m=new T.Mesh(cone,beamM);
  m.visible=false;
  m.renderOrder=4;
  m.matrixAutoUpdate=false;
  scene.add(m);
  cones.push(m)
}
const aim=new T.Matrix4,lit=[];

/* ---- every moving sub ---- */
const known=new Map,at=new T.Vector3,back=new T.Vector3,v=new T.Vector3,right=new T.Vector3;
let frame=0,pass=0,drop=0,side=0;
function add(m,look,speed,mine){
  let e=known.get(m);
  // new, or away for a while: it has to be followed for a moment before its sound is known
  if(!e)known.set(m,e={m,d:0,due:0});
  if(e.seen!=frame-1)e.d=0;
  Object.assign(e,{look,speed:Math.abs(speed),dir:Math.sign(speed)||1,mine,seen:frame})
}
function follow(e,dt){
  const {m,look}=e,far=m.position.distanceTo(cam.position);
  if(far<FAR){
    // more bubbles the faster it goes, from each screw in turn
    e.due=Math.min(6,e.due+dt*look.prop.length*Math.min(70,3+e.speed*8)*SHOW[level]*(far<45?1:.5));
    back.set(0,0,-e.dir).applyQuaternion(m.quaternion);
    while(e.due>1){
      e.due--;
      e.n=(e.n||0)+1;
      const o=look.prop[e.n%look.prop.length],big=look.size>5?1.5:1;
      at.set(o[0]+(R()-.5)*.34*big,o[1]+(R()-.5)*.34*big,o[2]).applyMatrix4(m.matrixWorld);
      at.addScaledVector(back,R()*e.speed*dt); // spread along the way it came, or fast subs leave clumps
      v.copy(back).multiplyScalar(.8+e.speed*.12*R());
      v.x+=(R()-.5)*.7;
      v.y+=(R()-.5)*.5;
      v.z+=(R()-.5)*.7;
      puff(at,v,e.n%4?(.08+.2*R()*R())*big:(-.34-.2*R())*big)
    }
  }
  // the whoosh: louder as it comes near, high while it comes closer, and falling as it goes away
  if(e.d&&!e.mine&&dt>0){
    const loud=Math.max(0,1-Math.max(0,far-look.size)/HEAR)*clamp(e.speed/7,0,1.15);
    if(loud>pass){
      pass=loud;
      drop=clamp((e.d-far)/dt/12,-1,1);
      right.set(1,0,0).applyQuaternion(cam.quaternion);
      side=clamp(v.subVectors(m.position,cam.position).dot(right)/(far+4),-1,1)
    }
  }
  e.d=far
}
function step(dt){
  pass=0;
  lit.length=0;
  for(const b of city.b)if(b.subs)for(const s of b.subs){
    const look=LOOKS[s.f.v];
    if(!look||!s.cv||!s.m.visible)continue;
    s.m.updateMatrixWorld();
    // the same easing at both ends of a trip as in moveSub
    const u=clamp(s.t/s.len,0,1);
    add(s.m,look,s.f.sp*clamp(Math.min(u*8,(1-u)*8)+.18,.18,1));
    lit.push(s.m,look)
  }
  for(const e of known.values()){
    if(e.seen==frame)follow(e,dt);
    else if(e.seen<frame-60)known.delete(e.m)
  }
  frame++;
  // by day only a hint of light, at night a real beam
  beamM.uniforms.a.value=mix(.24,.05,day);
  let n=0;
  const near=[];
  for(let i=0;i<lit.length;i+=2)near.push([lit[i].position.distanceToSquared(cam.position),lit[i],lit[i+1]]);
  near.sort((a,b)=>a[0]-b[0]);
  for(const[d,m,look]of near)if(d<FAR*FAR&&level<4)for(const o of look.lamps){
    if(n>=cones.length)break;
    const c=cones[n++];
    c.matrix.multiplyMatrices(m.matrixWorld,aim.makeRotationX(.13).setPosition(...o));
    c.visible=true
  }
  for(;n<cones.length;n++)cones[n].visible=false;
  left-=dt;
  trail.visible=left>0&&!SURFACE.air&&!UNDER.out&&!BELOW.out&&!(D.on&&(D.dry||D.in)&&!FILM.on);
  uPx.value=gl.getDrawingBufferSize(size).y*.25
}
const size=new T.Vector2;
return{
  pass:add,step,trail,cones,
  // for js/game/noises.js: how loud, whether it is coming (1) or going (-1), and left (-1) or right (1)
  get sound(){return{pass,drop,side}}
}
})();
