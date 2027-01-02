/* ---------- Hot vents: lava in the cracked ground, bubbles, hot water, and stone you can't swim through ----------
   Shapes are in js/vents.js. There are three looks, shared by every vent, so each vent only adds its own bit of ground.
   Two small effects do the moving parts, and the graphics card does all of it: nothing is worked out per frame here. */
const SMOKERS=(()=>{
const R0=6.4,FAR=160,NEAR=42; // how far the hot ground reaches, and how far off a vent and its small things are drawn
const NOISE=`float hh(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
  float nn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1.,0.)),f.x),mix(hh(i+vec2(0.,1.)),hh(i+vec2(1.,1.)),f.x),f.y);}
`;
/* Tyler, Dec 28 2026: "should be mostly rock". So most cracks have gone cold, and only a few of them glow.
   the ground round a vent (a.y 0): plates of cooled stone, fading out into the sand. Only cracks close to the chimneys glow. a.x is how far out, 0 to 1
   a pool or a river (a.y .25): the same stone, but more of the cracks are alive
   the chimneys (a.y 1): only the seams. a.x is how hot */
const mLava=new T.ShaderMaterial({
  fog:true,
  transparent:true,
  depthWrite:false,
  polygonOffset:true,
  polygonOffsetFactor:-2,
  polygonOffsetUnits:-2,
  uniforms:{...T.UniformsUtils.clone(T.UniformsLib.fog),uT:U.uT,uDay:U.uDay},
  vertexShader:`attribute vec2 a;varying vec2 v,b;
  #include <fog_pars_vertex>
  void main(){v=uv;b=a;vec4 mvPosition=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mvPosition;
  #include <fog_vertex>
  }`,
  fragmentShader:NOISE+`uniform float uT,uDay;varying vec2 v,b;
  #include <fog_pars_fragment>
  void main(){
    float ground=1.-step(.5,b.y),pool=ground*step(.1,b.y),far=fwidth(v.x)+fwidth(v.y);
    vec2 p=v*mix(1.9,1.05,ground);p+=.55*vec2(nn(p*1.3),nn(p*1.3+31.));
    // the seams are the borders between stones: how much closer the nearest middle is than the next one
    vec2 c=floor(p),f=fract(p);float d1=9.,d2=9.;
    for(int j=-1;j<2;j++)for(int i=-1;i<2;i++){vec2 g=vec2(float(i),float(j)),o=vec2(hh(c+g),hh(c+g+17.3));float d=length(g+o-f);if(d<d1){d2=d1;d1=d;}else d2=min(d2,d);}
    float e=d2-d1,heat=mix(clamp(b.x,0.,1.),1.-smoothstep(mix(.05,.3,pool),mix(.42,.95,pool),b.x),ground);
    // which cracks are alive: patches that wander over the stone
    heat*=mix(smoothstep(.34,.62,nn(v*.62+11.)),.14+.86*smoothstep(.3,.66,nn(v*.34+5.)),pool);
    float w=mix(.02,mix(.1,.13,pool),heat);
    float seam=smoothstep(w+far*.8,w*.15,e)*smoothstep(0.,.22,heat);
    // slow bright waves run along them
    float flow=.62+.38*sin(uT*.9+nn(v*1.6-uT*.12)*9.),core=smoothstep(w*.5,0.,e)*heat;
    vec3 lava=mix(vec3(1.,.13,.015),vec3(1.,.62,.16),core)*(.75+1.5*flow*heat);
    float n=nn(v*3.1)*.6+nn(v*9.7)*.4,al=seam;
    vec3 col=lava;
    if(ground>.5){
      // every plate has its own grey, a dark crack round it and small bumps lit from one side
      float bump=nn(v*5.3)*.6+nn(v*11.)*.4-nn(v*5.3+.35)*.6-nn(v*11.+.35)*.4;
      vec3 crust=mix(vec3(.045,.038,.04),vec3(.15,.125,.12),n)*(.75+.5*nn(p*.9+3.))*(1.+1.3*bump);
      crust*=mix(.2,1.,uDay)*mix(1.,.8,pool)*(.22+.78*smoothstep(.02,.22,e));
      crust+=vec3(.3,.045,.006)*heat*smoothstep(.34,0.,e)*(.2+.25*flow); // the stone is only warm right beside a live crack
      crust=mix(crust,vec3(.42,.36,.2)*mix(.22,.8,uDay),smoothstep(.62,.8,n)*smoothstep(.35,.7,b.x)*.75); // pale mats where it is cooler
      col=mix(crust,lava,seam);
      al=smoothstep(1.,.62,b.x+(nn(v*1.3+7.)-.5)*.5)*smoothstep(1.,.93,b.x);
    }
    gl_FragColor=vec4(col,al);
    #include <colorspace_fragment>
    #include <fog_fragment>
  }`
});
/* What comes out of a chimney, all in one draw. Tyler, Jan 2 2027: smoke looked too much like smoke in air, "bubbles?"
   s: [seed, kind, size of the mouth]. kind 0: hot water, a pale shimmer that wavers over the mouth and is gone a few metres up.
   1: a bubble, which rises, wobbles and grows. 2: a thin dark wisp, only right at the mouth */
const mPlume=new T.ShaderMaterial({
  transparent:true,
  depthWrite:false,
  blending:T.CustomBlending,
  blendSrc:T.OneFactor,
  blendDst:T.OneMinusSrcAlphaFactor,
  uniforms:{uT:U.uT,uDay:U.uDay,uFog:U.uFog,flow:{value:new T.Vector2(Math.sin(.8),Math.cos(.8))}},
  vertexShader:`attribute vec3 s;uniform float uT;uniform vec2 flow;varying vec2 v;varying vec3 q;varying float al;
  void main(){
    float bub=step(.5,s.y)*step(s.y,1.5),wisp=step(1.5,s.y),h=fract(s.x*7.3),k=fract(s.x*91.7),z=s.z;
    float t=fract(uT*mix(mix(.16,.3,wisp),.115+.05*h,bub)+s.x),up=mix(mix(5.5,2.1,wisp),10.5,bub)*(.7+.3*z);
    vec3 p=position;
    p.y+=t*up;
    // bubbles leave anywhere in the mouth and spread a little on their way, each on its own winding path
    float a=k*6.283,o=z*(.22+.62*t)*sqrt(h);
    p.xz+=flow*t*t*mix(mix(.7,.25,wisp),2.3,bub);
    p.xz+=bub*(vec2(sin(a),cos(a))*o+vec2(sin(uT*3.1+a*5.),cos(uT*2.7+a*7.))*.07*(.3+t));
    p.xz+=(1.-bub)*vec2(sin(s.x*40.+uT*.7+t*5.),cos(s.x*57.+uT*.6+t*4.))*t*.22;
    vec4 m=modelViewMatrix*vec4(p,1.);
    v=uv*2.-1.;
    q=vec3(t,s.x,s.y);
    float big=(.035+.085*k*k+.07*step(.93,k))*(.7+.6*t),least=-m.z*.0018;
    vec2 size=mix(mix(vec2(.75,1.5),vec2(.3,.6),wisp)*z*(.6+.7*t),vec2(max(big,least)),bub);
    size*=1.+bub*.16*vec2(sin(uT*9.+a*9.),-sin(uT*9.+a*9.));
    m.xy+=v*size;
    al=smoothstep(0.,mix(.16,.02,bub),t)*mix(pow(1.-t,1.3),smoothstep(1.,.75,t),bub)*smoothstep(.3,mix(2.5,.8,bub),-m.z)*exp(-m.z*m.z*.00016);
    al*=mix(1.,min(1.,big/least),bub);
    gl_Position=projectionMatrix*m;
  }`,
  fragmentShader:NOISE+`uniform float uT,uDay;uniform vec3 uFog;varying vec2 v;varying vec3 q;varying float al;
  void main(){
    float r=dot(v,v),day=mix(.3,1.,uDay);if(r>1.)discard;
    vec3 warm=vec3(1.5,.5,.12)*exp(-q.x*mix(9.,26.,step(.5,q.z)*step(q.z,1.5)));
    if(q.z>.5&&q.z<1.5){
      // a bright rim, a clear middle, a glint at the top and a smaller one below
      float rim=smoothstep(.35,.95,r)*smoothstep(1.,.88,r),hi=smoothstep(.3,.05,length(v-vec2(-.34,.42))),lo=smoothstep(.2,.04,length(v-vec2(.34,-.44)));
      float a=(.16+.75*rim+.9*hi+.45*lo)*al;
      vec3 c=mix(uFog*1.5+.1,vec3(.86,1.,1.)*day,.35+.45*rim+hi)+warm*.8;
      gl_FragColor=vec4(c*min(a,1.),min(a,1.)*.8);return;}
    float soft=smoothstep(1.,.1,r);
    if(q.z>1.5){
      float n=nn(vec2(v.x*2.6+q.y*50.,v.y*1.5-uT*1.1)),a=soft*smoothstep(.3,.75,n)*al*.8;
      gl_FragColor=vec4((uFog*.3+.015+warm*.35)*a,a);return;}
    // threads of light that waver, like the air over a hot road
    float w=nn(vec2(v.x*3.+q.y*40.,v.y*1.3-uT*1.6)),x=abs(nn(vec2(v.x*4.5+w*2.2+q.y*20.,v.y*1.1-uT*1.3))-.5);
    float a=soft*al*(.13+.5*smoothstep(.09,.0,x));
    gl_FragColor=vec4((uFog*1.3+vec3(.16,.2,.2)*day+warm*.7)*a,a*.55);
  }`
});
const geo=(p,a,u,ix)=>{
  const g=new T.BufferGeometry;
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('a',new T.Float32BufferAttribute(a,2));
  g.setAttribute('uv',new T.Float32BufferAttribute(u,2));
  g.setIndex(ix);
  return g
};
// the living part moves a little. The same effect as leaves, so nothing new to prepare
const mLife=wet(std({side:T.DoubleSide,envMapIntensity:.4}),{sway:.02});
const LOOK=[];
function look(n){
  if(LOOK[n])return LOOK[n];
  const m=VENTKIT.make(n),k=m.k,h=m.hot,p=[],s=[],u=[],ix=[],lam=[];
  m.tubes.forEach((q,i)=>{
    const x=q.x+q.lx*q.h,z=q.z+q.lz*q.h,y=q.h-q.r*.4,big=q.r*2,
      puff=(kd,seed)=>{const o=p.length/3;for(const[a,b]of[[0,0],[1,0],[1,1],[0,1]]){p.push(x,y,z);s.push(seed,kd,big);u.push(a,b)}ix.push(o,o+1,o+2,o,o+2,o+3)};
    // [hot water, bubbles, dark wisps] for the middle chimney, the big ones beside it and the small ones
    (i?i<4?[3,30,2]:[0,12,0]:[7,120,5]).forEach((n,kd)=>{
      for(let j=0;j<n;j++)puff(kd,kd==1?(j*.618034+i*.21)%1:(j+.13*i)/n+.001)
    });
    lam.push([x,y+.1,z,'#ff7a2c',i?1.5:4])
  });
  lam.push([0,.5,0,'#ff4a14',4.5]);
  const g=new T.BufferGeometry;
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('s',new T.Float32BufferAttribute(s,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(u,2));
  g.setIndex(ix);
  g.boundingSphere=new T.Sphere(new T.Vector3(0,8,0),12);
  return LOOK[n]={a:k.geo(),b:k.geo(k.B),hot:geo(h.p,h.h.flatMap(q=>[q,1]),h.u,h.i),plume:g,halo:haloGeo(lam),tubes:m.tubes,loose:m.loose}
}
// The chimneys are the same everywhere, but the ground is not: stones, worms and mussels each go down (or up) to the sand
// where they lie, so nothing hangs in the water on a slope. Only the places of the corners are copied, the rest is shared
function settle(q,fine,v,y,r){
  const g=fine?q.b:q.a,o=new T.BufferGeometry,p=g.attributes.position.clone(),c=Math.cos(r),s=Math.sin(r);
  for(const n in g.attributes)o.setAttribute(n,n=='position'?p:g.attributes[n]);
  o.setIndex(g.index);
  for(const[f,from,to,x,z,w]of q.loose){
    if(f!=fine)continue;
    const X=v.x+x*c+z*s,Z=v.z-x*s+z*c;
    // the lowest ground under it, so its low side rests too
    const d=Math.min(H(X,Z),H(X+w,Z),H(X-w,Z),H(X,Z+w),H(X,Z-w))-y;
    for(let i=from;i<to;i++)p.setY(i,p.getY(i)+d)
  }
  o.computeBoundingSphere();
  return o
}
// the hot ground lies on the sand, so every vent has its own
function crust(v,y){
  const p=[v.x,H(v.x,v.z)+.07-y,v.z],a=[0,0],u=[v.x,v.z],ix=[],M=44,N=11;
  for(let j=1;j<=N;j++)for(let i=0;i<M;i++){
    const t=i/M*PI*2,x=v.x+Math.sin(t)*R0*j/N,z=v.z+Math.cos(t)*R0*j/N;
    p.push(x,Math.max(H(x,z),H(x+.35,z),H(x-.35,z),H(x,z+.35),H(x,z-.35))+.07-y,z);
    a.push(j/N,0);
    u.push(x,z)
  }
  for(let i=0;i<M;i++){
    ix.push(0,1+i,1+(i+1)%M);
    for(let j=0;j<N-1;j++){const q=1+j*M+i,r=1+j*M+(i+1)%M;ix.push(q,q+M,r,r,q+M,r+M)}
  }
  for(let i=0;i<p.length;i+=3){p[i]-=v.x;p[i+2]-=v.z}
  return geo(p,a,u,ix)
}
function stand(v,i){
  const q=look(i%VENTKIT.LOOKS),g=new T.Group,r=hash(v.x,v.z)*6.28,
    // stand on the lowest ground near the middle, so no chimney floats on a slope
    y=Math.min(...[0,1,2,3,4,5].map(j=>H(v.x+Math.sin(j)*1.4,v.z+Math.cos(j)*1.4)))-.05,
    a=new T.Mesh(settle(q,false,v,y,r),mRock),b=new T.Mesh(settle(q,true,v,y,r),mLife),hot=new T.Mesh(q.hot,mLava),plume=new T.Mesh(q.plume,mPlume),ground=new T.Mesh(crust(v,y),mLava);
  a.castShadow=a.receiveShadow=b.receiveShadow=true;
  ground.renderOrder=1;
  hot.renderOrder=2;
  plume.renderOrder=4;
  for(const m of[a,b,hot])m.rotation.y=r;
  const halo=new T.Points(q.halo,mHalo);
  halo.rotation.y=r;
  // the plume must lean with the current, so its mouths are turned and not the whole mesh
  plume.geometry=q.plume.clone().rotateY(r);
  plume.geometry.boundingSphere=q.plume.boundingSphere;
  g.add(a,b,ground,hot,plume,halo);
  g.position.set(v.x,y,v.z);
  scene.add(g);
  return{v,y,g,b,plume,c:Math.cos(r),s:Math.sin(r),tubes:q.tubes}
}
// the ones by the home reef are ready before you play, which also prepares the effects. Far ones are made as you come near, one at a time
const L=VENTS.slice(0,3).map(stand),later=VENTS.slice(3).map((v,i)=>[v,i+3]);
let wait=0;
function step(dt){
  if((wait-=dt)>0)return;
  wait=.3;
  const c=cam.position,n=later.findIndex(([v])=>Math.hypot(c.x-v.x,c.z-v.z)<FAR+20);
  if(n>=0)L.push(stand(...later.splice(n,1)[0]));
  for(const o of L){
    const d=Math.hypot(c.x-o.v.x,c.z-o.v.z);
    o.g.visible=d<FAR&&!city.b.some(b=>b.t=='vent'&&Math.hypot(b.x-o.v.x,b.z-o.v.z)<4); // a power plant sits right on it
    o.b.visible=d<NEAR*(level>2?.6:1)
  }
}
// is this point inside a chimney?
function solid(x,y,z){
  for(const o of L){
    const X=x-o.v.x,Z=z-o.v.z;
    if(X*X+Z*Z>36||!o.g.visible)continue;
    const lx=X*o.c-Z*o.s,lz=X*o.s+Z*o.c,h=y-o.y;
    for(const q of o.tubes)if(h<q.h&&Math.hypot(lx-q.x-q.lx*h,lz-q.z-q.lz*h)<VENTKIT.wide(q,Math.max(0,h))*.95)return true
  }
  return false
}
// vents nobody has built on yet, nearest first
const open=()=>{
  const p=D.on?D.p:cam.position;
  return VENTS.filter(v=>!city.b.some(b=>TYPES[b.t].vent&&Math.hypot(b.x-v.x,b.z-v.z)<4)).map(v=>({...v,d:Math.hypot(v.x-p.x,v.z-p.z)})).sort((a,b)=>a.d-b.d)
};
const WAY=['north','northeast','east','southeast','south','southwest','west','northwest'];
// what to say when you hold a vent plant anywhere else
function where(){
  const v=open()[0],p=D.on?D.p:cam.position;
  if(!v)return'This goes on a hot vent, and they are all taken';
  const n=Math.round(Math.atan2(v.x-p.x,p.z-v.z)/(PI/4));
  return`This goes on a hot vent. The nearest is ${toFeet(v.d)} ${WAY[(n+8)%8]}`
}
// marks on the compass while you hold one
const marks=()=>hold&&TYPES[hold.t].vent?open().filter(v=>v.d>9&&v.d<700).slice(0,4).map(v=>[v.x,v.z,'#ff8a3c',toFeet(v.d),0]):[];
return{step,solid,open,where,marks,list:L,mLava,geo}
})();
