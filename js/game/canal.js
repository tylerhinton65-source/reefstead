/* ---------- The canal round the Hanging Gardens: the water, the current that carries you, and who drifts along ----------
   js/canalpark.js has the brick, the bridges and the quiet corners. What runs in the canal is brine: water so salty and heavy that
   it stays low, like the real rivers and lakes on the sea floor. It has a soft misty surface of its own, boats float on it and so do you.
   LAZY.step(dt,t) every frame, after EDEN.step. */
const LAZY=(()=>{
const A=BABYLON,P=A.PLAN,Q=CANALPARK,LEN=A.LEN,WIDE=A.LOOP.w,SPEED=2.1,SEE=260;
const g=new T.Group;
EDEN.g.add(g);

/* ---- the brine: soft sheets one above the other, like mist that lies in the canal. v.x runs across from -1 to 1, v.y is metres along,
   sh is which sheet: 0 the thin veils on top, 1 the dense one below ---- */
const SHEETS=coarse?[0,.5,1]:[0,.3,.6,1],THICK=1.1;
const mWater=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{uT:U.uT,uDay:U.uDay,uFog:U.uFog,fd:{value:.005}},
  vertexShader:`attribute float sh;uniform float uT;varying vec2 v;varying vec3 p;varying float l;
  void main(){v=uv;l=sh;vec3 q=position;q.y+=(1.-.6*sh)*(.13*sin(uv.y*.31-uT*.5+uv.x*1.3)+.09*sin(uv.y*.83-uT*1.1-uv.x*2.1));
  vec4 e=modelViewMatrix*vec4(q,1.);p=e.xyz;gl_Position=projectionMatrix*e;}`,
  fragmentShader:`uniform float uT,uDay,fd;uniform vec3 uFog;varying vec2 v;varying vec3 p;varying float l;
  float h(vec2 q){q=fract(q*vec2(.1031,.1130));q+=dot(q,q.yx+33.33);return fract((q.x+q.y)*q.x*97.);}
  float s(vec2 q){vec2 i=floor(q),a=fract(q);a=a*a*(3.-2.*a);return mix(mix(h(i),h(i+vec2(1.,0.)),a.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.)),a.x),a.y);}
  void main(){
    float d=length(p),e=abs(v.x);
    // it runs faster in the middle than along the walls, and the veils on top a little slower than what is below
    vec2 q=vec2(v.x*3.3+l*5.,(v.y-uT*(1.6+.5*l)*(1.-.3*e*e))*.34);
    float a=s(q+vec2(.8*s(q*1.7+uT*.05),0.)),b=s(q*vec2(2.6,1.7)+a*1.5),w=a*.65+b*.35;
    float veil=mix(smoothstep(.42,.8,w)*.42,.5+.38*w,l);
    // light that slides over the folds, and a few sparks of salt
    float fold=smoothstep(.5,.78,w)*(1.-.6*l),spark=smoothstep(.93,.99,s(vec2(v.x*52.,(v.y-uT*1.9)*8.)))*exp(-d*.07)*(1.-l);
    vec3 c=mix(vec3(.015,.16,.22),vec3(.20,.56,.56),w*.8+.2*(1.-l))+vec3(.42,.62,.52)*fold*.32+vec3(1.,.9,.62)*spark*.8;
    float k=exp(-fd*fd*d*d*.8);
    // it thins out right in front of your eyes, so you never see a hard edge
    float al=(veil+spark*.5)*smoothstep(.15,1.6,d);
    gl_FragColor=vec4(mix(uFog,c*mix(.34,1.,uDay),k),al*mix(.6,1.,k));
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`});
function ribbon(){
  const p=[],u=[],l=[],ix=[],n=Math.round(LEN/(coarse?5:2.5)),A4=[-1,-.33,.33,1];
  // the lowest sheet first, so that the veils are drawn over it
  for(const sh of[...SHEETS].reverse()){
    const v0=p.length/3;
    for(let i=0;i<=n;i++){
      const s=i/n*LEN,q=A.loopAt(s);
      for(const e of A4){p.push(q.x-q.dz*e*WIDE,Q.TOP-sh*THICK,q.z+q.dx*e*WIDE);u.push(e,s);l.push(sh)}
      if(i)for(const o of[0,1,2]){const j=v0+i*4+o;ix.push(j-4,j,j-3,j-3,j,j+1)}
    }
  }
  const G=new T.BufferGeometry;
  G.setAttribute('position',new T.Float32BufferAttribute(p,3));
  G.setAttribute('uv',new T.Float32BufferAttribute(u,2));
  G.setAttribute('sh',new T.Float32BufferAttribute(l,1));
  G.setIndex(ix);
  const m=new T.Mesh(G,mWater);
  m.frustumCulled=false;
  m.renderOrder=2;
  return m
}

/* ---- who drifts along ---- */
const boats=[],slow=[],fo=new T.Object3D,va1=new T.Vector3;
let made=false,fish=null;
fo.rotation.order='YXZ';
function make(){
  g.add(ribbon());
  for(let i=0;i<(coarse?5:9);i++){
    const k=new Kit;
    Q.basket(k,i,coarse);
    const b=new T.Group,m=new T.Mesh(k.geo(),RUINS.m);
    m.receiveShadow=true;
    b.add(m);
    for(const e of k.extra||[]){
      const c=new T.Mesh(e.g,EDEN.mat(0));
      c.applyMatrix4(e.m);
      b.add(c)
    }
    g.add(b);
    boats.push({m:b,s:(i+.4)*LEN/(coarse?5:9),d:(hash(i,5)-.5)*5,p:i*1.7,sp:SPEED*(.8+.1*hash(i,6))})
  }
  // turtles: the ones of the reef, their shapes used again
  const parts=turtles[0].userData.p;
  for(let i=0;i<(coarse?2:4);i++){
    const m=new T.Group,p={};
    for(const n in parts){
      const o=new T.Mesh(parts[n].geometry,mBeast);
      o.position.copy(parts[n].position);
      o.scale.copy(parts[n].scale);
      m.add(o);
      p[n]=o
    }
    m.scale.setScalar(.62+hash(i,8)*.35);
    m.visible=false;
    m.userData={p,ph:i*2.3};
    scene.add(m);
    slow.push({m,s:i*LEN/(coarse?2:4)+37,d:(hash(i,9)-.5)*4,p:i*2.1})
  }
  const n=coarse?40:150,from=schools[3].im.geometry,geo=new T.BufferGeometry;
  for(const k in from.attributes)if(k!='fi')geo.setAttribute(k,from.attributes[k]);
  geo.setIndex(from.index);
  const im=new T.InstancedMesh(geo,mFish,n);
  im.frustumCulled=false;
  g.add(im);
  // small groups, each spread along a few metres of the canal
  fish={im,fi:strokes(im,n),f:Array.from({length:n},(_,i)=>{const c=Math.floor(i/10);return{s:c*LEN/(n/10)+hash(i,2)*9,d:(hash(i,3)-.5)*8,h:hash(i,4),w:hash(i,7)*6,k:.45+hash(i,1)*.5,p:i,sp:SPEED*(1.08+.1*hash(c,3))}})}
}
function drift(dt,t){
  const Y=Q.TOP,to=A.toWorld;
  for(const b of boats){
    b.s=(b.s+dt*b.sp)%LEN;
    const q=A.loopAt(b.s),d=b.d+Math.sin(t*.13+b.p)*.7;
    b.m.position.set(q.x-q.dz*d,Y-.02+Math.sin(t*.9+b.p)*.05,q.z+q.dx*d);
    b.m.rotation.set(Math.sin(t*.8+b.p)*.05,t*.09+b.p,Math.cos(t*.7+b.p)*.05);
    b.m.visible=b.m.position.distanceTo(eye)<150
  }
  for(const b of slow){
    b.s=(b.s+dt*SPEED*.72)%LEN;
    const q=A.loopAt(b.s),d=b.d+Math.sin(t*.17+b.p)*1.1,[x,z]=to(q.x-q.dz*d,q.z+q.dx*d);
    b.m.visible=EDEN.g.visible&&va1.set(q.x,Y,q.z).distanceTo(eye)<130;
    if(!b.m.visible)continue;
    b.m.position.set(x,P.y+Y+1+Math.sin(t*.3+b.p)*.5,z);
    b.m.rotation.y=Math.atan2(q.dx,q.dz)+P.ry+Math.cos(t*.17+b.p)*.09;
    paddle(b.m,t,dt)
  }
  fish.im.count=level>2?Math.ceil(fish.f.length*.5):fish.f.length;
  for(let i=0;i<fish.im.count;i++){
    const f=fish.f[i];
    f.s=(f.s+dt*f.sp)%LEN;
    const q=A.loopAt(f.s),d=f.d+Math.sin(t*.4+f.w)*.5;
    fo.position.set(q.x-q.dz*d,Y+.5+f.h*1.7+Math.sin(t*.5+f.w)*.25,q.z+q.dx*d);
    fo.rotation.set(0,Math.atan2(q.dx,q.dz)+Math.cos(t*.4+f.w)*.12,0);
    fo.scale.setScalar(f.k);
    fo.updateMatrix();
    fish.im.setMatrixAt(i,fo.matrix);
    f.p+=dt*7;
    fish.fi.setXYZ(i,f.p%(4*PI),.62,.28)
  }
  fish.im.instanceMatrix.needsUpdate=true;
  fish.fi.needsUpdate=true
}

/* ---- the current. It is slower than you swim, holds you softly in the middle, and turns you with the bends while you do nothing ---- */
const eye=new T.Vector3;
let idle=0;
const api={spare:[mWater],slow,boats,in:false,get made(){return made}};
function carry(dt){
  const p=D.p,[a,b]=A.toLocal(p.x,p.z),y=p.y-P.y-A.kit.GL,d=A.loopD(a,b);
  api.in=false;
  if(Math.abs(d)>WIDE||y>-.9||y<-Q.DEPTH-.5)return;
  api.in=true;
  const e=.05,nx=(A.loopD(a+e,b)-d)/e,nz=(A.loopD(a,b+e)-d)/e,k=ss(WIDE,WIDE-2.2,Math.abs(d))*ss(-.9,-2.2,y);
  const still=D.v.length()<.7,mid=still?-d*.16*k:0,go=SPEED*k;
  const x=(nz*go+nx*mid)*dt,z=(-nx*go+nz*mid)*dt,[X0,Z0]=A.toWorld(0,0),[X,Z]=A.toWorld(x,z),ox=p.x,oz=p.z;
  p.x+=X-X0;
  if(solidAt(p.x,p.y,p.z))p.x=ox;
  p.z+=Z-Z0;
  if(solidAt(p.x,p.y,p.z))p.z=oz;
  // the brine is heavier than you are: let go and you float on it
  if(still)p.y+=(Q.TOP-A.kit.GL+.3-y)*Math.min(1,dt*.5)*k;
  // round a bend your eyes follow the water, once you have let go for a moment
  idle=still?idle+dt:0;
  if(idle>1.5){
    const way=Math.atan2(nz,-nx);
    if(api.way!=null){const s=Math.atan2(Math.sin(way-api.way),Math.cos(way-api.way));if(Math.abs(s)<.1)D.yaw+=s}
    api.way=way
  }else api.way=null
}
api.step=(dt,t)=>{
  if(!EDEN.made)return;
  if(!made){make();made=true}
  const near=EDEN.g.visible&&EDEN.away<SEE;
  if(!near){
    if(g.visible){g.visible=false;for(const b of slow)b.m.visible=false}
    return
  }
  g.visible=true;
  EDEN.g.worldToLocal(eye.copy(cam.position));
  mWater.uniforms.fd.value=scene.fog.density;
  drift(dt,t);
  if(D.on&&!D.dry&&!D.in&&!D.boat&&!D.sub&&!ride)carry(dt)
};
return api
})();
