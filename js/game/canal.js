/* ---------- The canal round the Hanging Gardens: the current that carries you, and who drifts along ----------
   js/canalpark.js has the brick, the bridges and the quiet corners. There is no water surface in the canal: it is under the sea like
   everything else. What runs in it is a strong current, seen by its streaks and bubbles, by the weed that bends with it, and by the fish,
   turtles and round basket boats that ride it.
   LAZY.step(dt,t) every frame, after EDEN.step. */
const LAZY=(()=>{
const A=BABYLON,P=A.PLAN,Q=CANALPARK,LEN=A.LEN,WIDE=A.LOOP.w,SPEED=4,SEE=260;
const g=new T.Group;
EDEN.g.add(g);

/* ---- the current itself, one mesh. fl.x: 0 a streak, 1 a string of bubbles, 2 the soft skin round all of it. uv.x runs across from
   -1 to 1, uv.y is metres along. dir: which way the water runs there, or for the skin which way it faces ---- */
const MID=-2.9,TALL=2.6; // the middle of the current below the banks, and half its height
const mFlow=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{uT:U.uT,uDay:U.uDay,uFog:U.uFog,fd:{value:.005}},
  vertexShader:`attribute vec3 dir;attribute vec4 fl;varying vec2 v;varying vec3 p,n;varying vec4 f;
  void main(){v=uv;f=fl;vec4 e=modelViewMatrix*vec4(position,1.);n=normalize((modelViewMatrix*vec4(dir,0.)).xyz);
  if(fl.x<1.5)e.xyz+=normalize(cross(n,e.xyz))*uv.x*fl.y*(1.+.012*length(e.xyz)); // a streak always turns its flat side to you
  p=e.xyz;gl_Position=projectionMatrix*e;}`,
  fragmentShader:`uniform float uT,uDay,fd;uniform vec3 uFog;varying vec2 v;varying vec3 p,n;varying vec4 f;
  float h(vec2 q){q=fract(q*vec2(.1031,.1130));q+=dot(q,q.yx+33.33);return fract((q.x+q.y)*q.x*97.);}
  float s(vec2 q){vec2 i=floor(q),a=fract(q);a=a*a*(3.-2.*a);return mix(mix(h(i),h(i+vec2(1.,0.)),a.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.)),a.x),a.y);}
  void main(){
    float d=length(p),al;vec3 c;
    if(f.x<.5){
      // a bright head with a long tail, faster than you drift
      float q=fract((v.y-uT*(5.2+2.*f.z))/11.+f.z),w=1.-v.x*v.x;
      al=w*w*smoothstep(0.,.75,q)*(1.-smoothstep(.93,1.,q))*.62;c=vec3(.55,.95,.95);
    }else if(f.x<1.5){
      float a=v.y-uT*(4.4+f.z),i=floor(a/1.7),o=h(vec2(i,f.z*91.));vec2 q=vec2(v.x,(fract(a/1.7)-.2-.6*o)*1.7/f.y);
      float r=length(q)/(.45+.5*o);al=(1.-smoothstep(.8,1.,r))*(.35+.65*smoothstep(.45,.9,r))*.8+.8*(1.-smoothstep(.0,.3,length(q-vec2(.25,.25))));c=vec3(.8,1.,1.);
    }else{
      // seen from the side the skin of the current shimmers. Straight on you look right through it
      float e=1.-abs(dot(normalize(n),normalize(p))),k=s(vec2(v.x*4.,(v.y-uT*4.2)*.16)),m=s(vec2(v.x*11.,(v.y-uT*5.)*.3));
      al=(.02+.17*e*e)*smoothstep(.4,.9,k*.6+m*.5)+.02*e;c=vec3(.38,.82,.86);
    }
    al*=f.w*smoothstep(.3,2.2,d);
    float k=exp(-fd*fd*d*d*.8);
    gl_FragColor=vec4(mix(uFog,c*mix(.3,1.,uDay),k),al*k);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`});
function current(){
  const p=[],u=[],m=[],l=[],ix=[],Y=A.kit.GL+MID;
  const row=(L,first)=>{
    const v=p.length/3,n=L.length;
    for(const[x,y,z,e,a,dir,f]of L){p.push(x,y,z);u.push(e,a);m.push(...dir);l.push(...f)}
    if(!first)for(let i=0;i<n-1;i++){const j=v+i;ix.push(j-n,j,j-n+1,j-n+1,j,j+1)}
  };
  // the skin
  const N=coarse?8:14,M=Math.round(LEN/(coarse?6:3));
  for(let i=0;i<=M;i++){
    const a=i/M*LEN,q=A.loopAt(a),L=[];
    for(let j=0;j<=N;j++){
      const w=j/N*PI,c=Math.cos(w),h=Math.sin(w);
      L.push([q.x-q.dz*c*WIDE*.97,Y+h*TALL,q.z+q.dx*c*WIDE*.97,j/N*2-1,a,[-q.dz*c*TALL,h*WIDE,q.dx*c*TALL],[2,0,0,1]])
    }
    row(L,!i)
  }
  // streaks and bubbles wind slowly round the middle
  const C=coarse?230:640,S=coarse?7:12;
  for(let i=0;i<C;i++){
    const from=hash(i,61)*LEN,long=18+hash(i,62)*20,r=Math.sqrt(.04+.92*hash(i,63)),w0=hash(i,64)*PI*2,turn=.03+.03*hash(i,65),b=i%4==3;
    for(let j=0;j<=S;j++){
      const a=from+j/S*long,q=A.loopAt(a),w=w0+a*turn,d=Math.cos(w)*r*WIDE*.93,y=Y+Math.sin(w)*r*TALL*.95,L=[];
      const f=[b?1:0,b?.05+.05*hash(i,66):.02+.05*hash(i,66),hash(i,67),Math.sin(j/S*PI)];
      for(const e of[-1,1])L.push([q.x-q.dz*d,y,q.z+q.dx*d,e,a,[q.dx,0,q.dz],f]);
      row(L,!j)
    }
  }
  const G=new T.BufferGeometry;
  G.setAttribute('position',new T.Float32BufferAttribute(p,3));
  G.setAttribute('uv',new T.Float32BufferAttribute(u,2));
  G.setAttribute('dir',new T.Float32BufferAttribute(m,3));
  G.setAttribute('fl',new T.Float32BufferAttribute(l,4));
  G.setIndex(ix);
  const o=new T.Mesh(G,mFlow);
  o.frustumCulled=false;
  o.renderOrder=2;
  return o
}

/* ---- who drifts along ---- */
const boats=[],slow=[],fo=new T.Object3D,va1=new T.Vector3;
let made=false,fish=null;
fo.rotation.order='YXZ';
function make(){
  g.add(current());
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
    boats.push({m:b,s:(i+.4)*LEN/(coarse?5:9),d:(hash(i,5)-.5)*5,p:i*1.7,x:0,z:0,sp:SPEED*(.78+.1*hash(i,6))})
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
  fish={im,fi:strokes(im,n),f:Array.from({length:n},(_,i)=>{const c=Math.floor(i/10);return{s:c*LEN/(n/10)+hash(i,2)*9,d:(hash(i,3)-.5)*8,h:hash(i,4),w:hash(i,7)*6,k:.45+hash(i,1)*.5,p:i,sp:SPEED*(1.05+.15*hash(c,3))}})}
}
function drift(dt,t){
  const Y=A.kit.GL,to=A.toWorld;
  for(const b of boats){
    b.s=(b.s+dt*b.sp)%LEN;
    const q=A.loopAt(b.s),d=b.d+Math.sin(t*.13+b.p)*.7;
    b.m.position.set(q.x-q.dz*d,Y-1.15+Math.sin(t*.9+b.p)*.16,q.z+q.dx*d);
    b.m.rotation.set(Math.sin(t*.8+b.p)*.13,t*.3+b.p,Math.cos(t*.7+b.p)*.13);
    b.m.visible=b.m.position.distanceTo(eye)<150
  }
  for(const b of slow){
    b.s=(b.s+dt*SPEED*.9)%LEN;
    const q=A.loopAt(b.s),d=b.d+Math.sin(t*.17+b.p)*1.1,[x,z]=to(q.x-q.dz*d,q.z+q.dx*d);
    b.m.visible=EDEN.g.visible&&va1.set(q.x,Y,q.z).distanceTo(eye)<130;
    if(!b.m.visible)continue;
    b.m.position.set(x,P.y+Y-2.1+Math.sin(t*.3+b.p)*.7,z);
    b.m.rotation.y=Math.atan2(q.dx,q.dz)+P.ry+Math.cos(t*.17+b.p)*.09;
    paddle(b.m,t,dt)
  }
  fish.im.count=level>2?Math.ceil(fish.f.length*.5):fish.f.length;
  for(let i=0;i<fish.im.count;i++){
    const f=fish.f[i];
    f.s=(f.s+dt*f.sp)%LEN;
    const q=A.loopAt(f.s),d=f.d+Math.sin(t*.4+f.w)*.5;
    fo.position.set(q.x-q.dz*d,Y-4.9+f.h*3.9+Math.sin(t*.5+f.w)*.25,q.z+q.dx*d);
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

/* ---- it takes you along: slower than you swim, softly to the middle, and round the bends while you do nothing ---- */
const eye=new T.Vector3;
let idle=0;
const api={spare:[mFlow],slow,boats,in:false,get made(){return made}};
function carry(dt){
  const p=D.p,[a,b]=A.toLocal(p.x,p.z),y=p.y-P.y-A.kit.GL,d=A.loopD(a,b);
  api.in=false;
  if(Math.abs(d)>WIDE||y>.6||y<-Q.DEPTH-.5)return;
  api.in=true;
  const e=.05,nx=(A.loopD(a+e,b)-d)/e,nz=(A.loopD(a,b+e)-d)/e,k=ss(WIDE,WIDE-2.2,Math.abs(d))*ss(.6,-.9,y);
  const still=D.v.length()<.7,mid=still?-d*.16*k:0,go=SPEED*k;
  const x=(nz*go+nx*mid)*dt,z=(-nx*go+nz*mid)*dt,[X0,Z0]=A.toWorld(0,0),[X,Z]=A.toWorld(x,z),ox=p.x,oz=p.z;
  p.x+=X-X0;
  if(solidAt(p.x,p.y,p.z))p.x=ox;
  p.z+=Z-Z0;
  if(solidAt(p.x,p.y,p.z))p.z=oz;
  // let go and you hang in the middle of it, just under the basket boats
  if(still)p.y+=(MID-.4-y)*Math.min(1,dt*.7)*k;
  // round a bend your eyes follow the water, once you have let go for a moment
  idle=still?idle+dt:0;
  if(idle>1.5){
    const way=Math.atan2(nz,-nx);
    if(api.way!=null){const s=Math.atan2(Math.sin(way-api.way),Math.cos(way-api.way));if(Math.abs(s)<.1)D.yaw+=s}
    api.way=way
  }else api.way=null
}
// the basket boats are solid: they push you gently out of their way
function bump(){
  const p=D.p,[a,b]=A.toLocal(p.x,p.z),y=p.y-P.y;
  for(const o of boats){
    const q=o.m.position,x=a-q.x,z=b-q.z,u=(y-q.y)*1.25,r=Math.hypot(x,u,z);
    if(r>=1.75||!r)continue;
    const w=(1.75-r)/r,[X,Z]=A.toWorld(a+x*w,b+z*w),Y=p.y+u*w;
    if(!solidAt(X,p.y,Z)){p.x=X;p.z=Z}
    if(!solidAt(p.x,Y,p.z))p.y=Y
  }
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
  mFlow.uniforms.fd.value=scene.fog.density;
  drift(dt,t);
  if(D.on&&!D.dry&&!D.in&&!D.boat&&!D.sub&&!ride){carry(dt);bump()}
};
return api
})();
