/* ---------- The bone yard round Old Grandfather ----------
   Tyler: "Should we expand old grandfather into a bone yard?" Shapes and spots are in js/bones.js, Old Grandfather himself is in
   places.js. In the chest of the biggest one hangs a heart of light. It beats, and every beat runs out along her bones. Touch it, and
   the whales who lie here rise as ghosts, swim one slow round and go up through the surface.
   Everything is made when you come within MAKE metres, a piece at a time. The flowers grow and go with the squares of wilds.js.
   BONES.step(dt,t) every frame. BONES.label(), BONES.act(): the action button. BONES.woken: touched once, saved as `heart` in the
   game. BONES.rise() lets the ghosts swim now. BONES.solid, .top, .columns(): for swimmers. */
const BONES=(()=>{
const A=BONEKIT.make(H,coarse),MAKE=280,SEEN=190,BEAT=1.9; // metres, and seconds from beat to beat
const X0=-108,Z0=-516,none=[],LAST=46; // LAST: seconds until the ghosts are gone
const g=new T.Group;
g.visible=false;
scene.add(g);

/* light: veins are added to what is behind them, the heart covers it. Both are one effect */
const u={...T.UniformsUtils.clone(T.UniformsLib.fog),uT:{value:0},uE:{value:.4},uS:{value:99},uDay:U.uDay};
const light=o=>new T.ShaderMaterial({
  fog:true,transparent:true,uniforms:u,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,...o,
  vertexShader:`attribute vec4 a;varying vec4 v;varying vec3 vN,vP,vO;uniform float uT;
  #include <fog_pars_vertex>
  float beat(float t){t=fract(t);return exp(-t*8.)*smoothstep(0.,.07,t)*1.4+exp(-max(0.,t-.2)*8.)*smoothstep(.2,.27,t);}
  void main(){
    v=a;vO=position;vec3 p=position;
    if(a.x>.5)p+=normal*(.07*beat(uT-a.y*.05)-.02)*smoothstep(1.7,.2,p.y);
    vN=normalize(normalMatrix*normal);
    vec4 mvPosition=modelViewMatrix*vec4(p,1.);vP=mvPosition.xyz;gl_Position=projectionMatrix*mvPosition;
  #include <fog_vertex>
  }`,
  fragmentShader:`varying vec4 v;varying vec3 vN,vP,vO;uniform float uT,uE,uS,uDay;
  #include <fog_pars_fragment>
  float beat(float t){t=fract(t);return exp(-t*8.)*smoothstep(0.,.07,t)*1.4+exp(-max(0.,t-.2)*8.)*smoothstep(.2,.27,t);}
  float h1(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
  float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec2 e=vec2(0.,1.);
    return mix(mix(mix(h1(i),h1(i+e.yxx),f.x),mix(h1(i+e.xyx),h1(i+e.yyx),f.x),f.y),mix(mix(h1(i+e.xxy),h1(i+e.yxy),f.x),mix(h1(i+e.xyy),h1(i+e.yyy),f.x),f.y),f.z);}
  void main(){
    vec3 rose=vec3(1.,.2,.24),gold=vec3(1.,.66,.3),col;float al=0.;
    float face=abs(dot(normalize(vN),normalize(vP)));
    float front=uS*24.,wave=exp(-pow((v.y-front)/6.,2.))*step(uS,8.);
    if(v.x<.5){
      // a beat takes a second for every 16 metres
      float b=beat(uT-v.y/16.);
      col=mix(rose,gold,.35+.5*b)*(.2+1.3*b)*uE*(1.-.4*smoothstep(30.,110.,v.y))+gold*2.2*wave+rose*.16*uE;
      col*=mix(1.15,.9,uDay)*(.35+.9*face*face);
    }else{
      float b=beat(uT),n=n3(vO*3.+vec3(0.,-uT*.25,0.)),w=pow(1.-abs(2.*n3(vO*2.3+9.)-1.),5.),rim=pow(1.-face,2.2);
      col=mix(vec3(.42,.03,.06),rose,.35+.5*n)*(.5+.6*b)+gold*w*(.25+.9*b)+gold*rim*(.55+.5*b)+vec3(1.,.8,.5)*wave;
      col*=.75+.45*uE;al=1.;
    }
    float f=1.-exp(-fogDensity*fogDensity*vFogDepth*vFogDepth);
    gl_FragColor=vec4(al>.5?mix(col,fogColor,f):col*(1.-f),al);
    #include <colorspace_fragment>
  }`
});
const mVein=light({depthWrite:false}),mHeart=light({depthWrite:true});

/* the ghosts: whales made of light. uK is how bright one is, and where it is in its stroke */
const mGhostW=new T.ShaderMaterial({
  fog:true,transparent:true,depthWrite:false,side:T.FrontSide,blending:T.AdditiveBlending,
  uniforms:{...T.UniformsUtils.clone(T.UniformsLib.fog),uT:u.uT,uDay:U.uDay,uK:{value:new T.Vector2}},
  vertexShader:`uniform vec2 uK;varying vec3 vN,vP,vO;
  #include <fog_pars_vertex>
  void main(){
    vec3 p=position;float s=smoothstep(3.,-7.7,p.z);
    p.y+=sin(uK.y+p.z*.34)*(.12+1.1*s*s);
    p.y+=sin(uK.y*.5+1.)*.12*abs(p.x)*smoothstep(1.4,3.,abs(p.x))*step(-2.5,p.z);
    vO=position;vN=normalize(normalMatrix*normal);
    vec4 mvPosition=modelViewMatrix*vec4(p,1.);vP=mvPosition.xyz;gl_Position=projectionMatrix*mvPosition;
  #include <fog_vertex>
  }`,
  fragmentShader:`varying vec3 vN,vP,vO;uniform vec2 uK;uniform float uT,uDay;
  #include <fog_pars_fragment>
  void main(){
    float rim=pow(1.-abs(dot(normalize(vN),normalize(vP))),1.8);
    float run=.5+.5*sin(vO.z*2.4-uK.y*1.4+sin(vO.y*2.)*.8),heart=exp(-dot(vO-vec3(0.,-.4,1.6),vO-vec3(0.,-.4,1.6))*.55);
    vec3 col=mix(vec3(.2,.62,1.),vec3(.75,.95,1.),rim)*(rim*1.05+.1+.07*run)+vec3(1.,.42,.25)*heart*(1.1+.6*sin(uK.y*2.));
    float f=1.-exp(-fogDensity*fogDensity*vFogDepth*vFogDepth);
    gl_FragColor=vec4(col*uK.x*(1.-f*.85)*mix(.62,1.,uDay),1.);
    #include <colorspace_fragment>
  }`
});
let ghosts=null;

let made=false,work=null,site=null,box=null,near=false,rise=99,since=99,energy=.4,pulse=0,last=-1,calls=[];
const heartMesh=new T.Mesh(undefined,mHeart);
function*make(){
  for(const k of A.bones()){
    const m=new T.Mesh(k.geo(),mRock);
    m.castShadow=!coarse;
    m.receiveShadow=true;
    g.add(m);
    if(k.lamps.length)g.add(new T.Points(haloGeo(k.lamps),mHalo));
    yield
  }
  const v=new T.Mesh(A.light(),mVein);
  v.frustumCulled=false;
  v.renderOrder=2;
  g.add(v);
  yield;
  heartMesh.geometry=A.heart();
  heartMesh.position.set(...A.heartAt);
  heartMesh.rotation.set(0,1.09+Math.PI/2,.1);
  g.add(heartMesh);
  yield;
  const q=CREATURES.whale(!coarse&&level<2);
  ghosts=new T.Group;
  for(const w of A.whales){
    const mat=mGhostW.clone(),m=new T.Mesh(q,mat);
    mat.uniforms.uT=u.uT;
    mat.uniforms.uDay=U.uDay;
    m.renderOrder=4;
    m.scale.setScalar(w.s);
    m.rotation.order='YXZ';
    ghosts.add(m)
  }
  ghosts.visible=false;
  g.add(ghosts)
}

/* flowers: each square of the sea gets the ones that stand in it */
const beds=new Map,CELL=WILDS.kit.CELL,key=(i,j)=>i+','+j;
for(const q of A.garden){
  const k=key(Math.floor(q.x/CELL),Math.floor(q.z/CELL));
  if(!beds.has(k))beds.set(k,[]);
  beds.get(k).push(q)
}
const dress0=WILDS.dress,plot0=WILDS.plot,bare0=WILDS.bare;
WILDS.dress=c=>{
  dress0(c);
  const L=beds.get(key(c.i,c.j));
  if(!L)return;
  const G={};
  for(const q of L)(G[q.kind]||=[]).push(q);
  let sd=0;
  OASES.plant(c,G,()=>hash(c.i*3+ ++sd,c.j*5+sd))
};
WILDS.plot=(x,z,reach)=>A.near(x,z)&&A.top(x,z)>-900?{}:plot0(x,z,reach);
WILDS.bare=(x,z)=>bare0(x,z)*A.bare(x,z);

// for the fish: the stone in her chest, and the skulls
const cols=[{x:A.Mp.x,z:A.Mp.z,r:9.5,y:A.G0,h:11},{x:-81.5,z:-535.6,r:9,y:H(-81.5,-535.6),h:12},{x:-62,z:-486,r:6,y:H(-62,-486),h:5},{x:-145.3,z:-501,r:4.5,y:H(-145.3,-501),h:5}];
const api={g,A,eye:A.eye,spare:[mVein,mGhostW],woken:false,now:false,get made(){return made},get rising(){return rise<LAST},
  solid:(x,y,z)=>A.near(x,z)&&A.solid(x,y,z)&&(site||=PLACES.sites.find(b=>b.t=='bones')),
  top:(x,z)=>A.top(x,z),
  columns:()=>Math.hypot(cam.position.x-X0,cam.position.z-Z0)<150?cols:none,
  dump:()=>api.woken?{heart:1}:{},
  load:s=>{api.woken=!!s.heart;energy=api.woken?1:.4;rise=since=99;calls=[];if(ghosts)ghosts.visible=false},
  label:()=>near?'Touch the heart':'',
  act(){
    if(!near)return false;
    api.rise();
    if(!api.woken){
      api.woken=true;
      save()
    }
    return true
  },
  rise(){
    since=0;
    rise=-2.6;
    SOUND.bones();
    say('They remember. Swim out and look up');
    // they call to each other, near and far
    calls=[[3.5,.55,-.6],[9,.8,.5],[15,.6,-.2],[23,.9,.3],[33,.5,-.5]]
  }};

const p3=new T.Vector3;
function swim(t){
  ghosts.visible=rise>0&&rise<LAST;
  if(!ghosts.visible)return;
  A.whales.forEach((w,i)=>{
    const a=clamp(rise-i*.9,0,99),up=ss(0,9,a),leave=ss(26,LAST,a+i*.9),fade=ss(0,4,a)*(1-ss(LAST-9,LAST-1,rise));
    let yaw,pit;
    if(!i){ // the First One rises straight out of her bones and swims away over everybody
      const d=Math.max(0,a-5),go=d*d/(d+8)*1.5;
      yaw=w.yaw;
      p3.set(w.x+Math.sin(yaw)*go,w.y+ss(0,16,a)*17+leave*26,w.z+Math.cos(yaw)*go);
      pit=-.1*up*(1-ss(12,18,a))-.32*leave
    }else{ // the others swim one round above the yard
      const r0=Math.hypot(w.x-X0,w.z-Z0),b0=Math.atan2(w.x-X0,w.z-Z0),go=Math.max(0,a-3),b=b0+go*go/(go+5)*.085,r=mix(r0,25+i*4.5,ss(3,16,a));
      p3.set(X0+Math.sin(b)*r,w.y+up*(9+i*2.3)+Math.sin(a*.5+i)*.6+leave*30,Z0+Math.cos(b)*r);
      const along=b+Math.PI/2;
      yaw=w.yaw+angle(along-w.yaw)*ss(1,7,a);
      pit=-.35*ss(0,2,a)*(1-ss(5,11,a))-.45*leave
    }
    const m=ghosts.children[i];
    m.position.copy(p3);
    m.rotation.set(pit,yaw,i?-.12*up:0);
    m.material.uniforms.uK.value.set(fade,a*(i?1.5/Math.sqrt(w.s):.75)+i*2)
  })
}
api.step=(dt,t)=>{
  const p=cam.position,d=Math.hypot(p.x-X0,p.z-Z0);
  near=false;
  if(!made){
    if(d>MAKE||menuUp)return;
    work||=make();
    const t0=performance.now(),ms=api.now?1e9:budget(d<120?9:4);
    while(performance.now()-t0<ms)if(work.next().done){made=true;work=null;dirtyShadow=true;break}
    if(!made)return
  }
  g.visible=d<SEEN;
  if(!g.visible)return;
  const h=A.heartAt,dx=h[0]-p.x,dy=h[1]-p.y,dz=h[2]-p.z,far=Math.hypot(dx,dy,dz);
  pulse+=dt/BEAT*(since<6?1.35:1);
  u.uT.value=pulse;
  since+=dt;
  u.uS.value=since;
  energy=mix(energy,since<8?1.5:api.woken?1:.4,Math.min(1,dt*.8));
  u.uE.value=energy;
  // you hear the heart before you see it
  const n=Math.floor(pulse);
  if(n!=last){
    last=n;
    if(far<34&&D.on&&!D.in&&!menuUp)SOUND.heart(ss(34,3,far))
  }
  if(D.on&&!D.in&&!D.dry&&!D.sub&&!ride&&!menuUp&&!FILM.on&&!hold&&!bp&&!sel&&far<4.3&&!api.rising)near=(dx*fw.x+dy*fw.y+dz*fw.z)/(far||1)>.6;
  if(rise<LAST){
    rise+=dt;
    for(const q of calls)if((q[0]-=dt)<=0)SOUND.whale(q[1],q[2],.25);
    calls=calls.filter(q=>q[0]>0)
  }
  swim(t)
};
return api
})();
