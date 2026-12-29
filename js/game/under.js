/* ---------- The Lantern Deep: the caves under the Lantern Cave ----------
   Tyler: "expand the cave into a huge cave system", "We could go nuts with glowy things". The shapes and where everything stands are in
   js/deepcave.js. The way in is a crack in the Lantern Cave's floor. It is made a piece at a time when you come within MAKE metres.
   While you are down there nothing outside is drawn (see `draw`), so the caves may be as rich as they like.
   UNDER.step(dt,t) every frame, after everything that sets the light. UNDER.solid(x,y,z): rock, mushrooms and crystals.
   UNDER.open(p): this spot is in the caves, so the sea floor above does not count. UNDER.float: swimming up into the air, and walking.
   UNDER.air: you can breathe here. UNDER.deep: only the caves are drawn. UNDER.label(), UNDER.act(): the action button.
   UNDER.where: '', 'wood', 'vault', 'lake' or 'river'. Which ones you have seen is saved as `deep`. */
const UNDER=(()=>{
const TAU=Math.PI*2,K=DEEPKIT,site=PLACES.sites.find(b=>b.t=='cave'),O=site||{x:0,y:-1e5,z:0},MAKE=coarse?110:260;
const DOWN=-10.5,LV=O.y+K.LEVEL; // below DOWN the way in has turned a corner, and nothing outside can be seen
const g=new T.Group,mouth=new T.Group;
g.position.set(O.x,O.y,O.z);
mouth.position.copy(g.position);
g.visible=mouth.visible=false;
scene.add(g,mouth);

/* ---- one effect for everything that stands still: the light of all lamps is already in the corners ---- */
const u={
  uT:U.uT,uP:{value:new T.Vector3},uTorch:{value:0},uF:{value:new T.Vector3(0,0,1)},uFogC:{value:new T.Color('#04101c')},uFogD:{value:.012},
  uWave:{value:new T.Vector4(0,0,0,-99)},uWaveK:{value:0},uClip:{value:-1e6},uFine:{value:1}
};
const NOISE=`float h3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
vec4 n4(vec3 x){vec3 i=floor(x),f=fract(x),w=f*f*(3.-2.*f),d=6.*f*(1.-f);vec2 e=vec2(0.,1.);
  float a=h3(i),b=h3(i+e.yxx),c=h3(i+e.xyx),q=h3(i+e.yyx),k=h3(i+e.xxy),l=h3(i+e.yxy),m=h3(i+e.xyy),n=h3(i+e.yyy);
  float k1=b-a,k2=c-a,k3=k-a,k4=a-b-c+q,k5=a-c-k+m,k6=a-b-k+l,k7=-a+b+c-q+k-l-m+n;
  return vec4(d*vec3(k1+k4*w.y+k6*w.z+k7*w.y*w.z,k2+k5*w.z+k4*w.x+k7*w.z*w.x,k3+k6*w.x+k5*w.y+k7*w.x*w.y),a+k1*w.x+k2*w.y+k3*w.z+k4*w.x*w.y+k5*w.y*w.z+k6*w.z*w.x+k7*w.x*w.y*w.z);}`;
const LOOK=`uniform vec3 uP,uF,uFogC;uniform float uT,uTorch,uFogD,uWaveK,uFine;uniform vec4 uWave;
vec3 misty(vec3 c,float d){return mix(uFogC,c,exp(-uFogD*uFogD*d*d));}
float wave(vec3 p){float q=(distance(p,uWave.xyz)-uWave.w)/5.;return uWaveK*exp(-q*q);}`;
const cave=(o={})=>new T.ShaderMaterial({uniforms:u,...o,
  vertexShader:`attribute vec3 color,mk,lit,dir;
  #ifdef USE_INSTANCING
  attribute vec3 iL,iD;
  #endif
  varying vec3 vC,vL,vD,vN,vP;varying vec3 vM;uniform float uT;
  void main(){
    vec4 q=vec4(position,1.);vC=color;vM=mk;vN=normal;
    #ifdef USE_INSTANCING
    float sw=position.y<0.?position.y*position.y*length(instanceMatrix[1].xyz)*.55:min(1.,position.y)*position.y;
    // the leaves of a willow get thin right in front of your face
    if(mk.y>31.5&&mk.y<32.5){vec3 e=(modelMatrix*instanceMatrix*q).xyz-cameraPosition;q.xz*=smoothstep(.35,3.2,length(e));}
    q=instanceMatrix*q;vec3 w0=(modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.)).xyz;
    q.xz+=vec2(sin(uT*.9+w0.x*.7+position.y),cos(uT*.7+w0.z*.8+position.y))*.09*sw;
    vN=mat3(instanceMatrix)*vN;vC*=instanceColor;vL=iL;vD=iD;
    #else
    vL=lit;vD=dir;
    #endif
    q=modelMatrix*q;vP=q.xyz;vN=mat3(modelMatrix)*vN;gl_Position=projectionMatrix*viewMatrix*q;
  }`,
  fragmentShader:NOISE+LOOK+`uniform float uClip;varying vec3 vC,vL,vD,vN,vP;varying vec3 vM;
  void main(){
    if(vP.y<uClip)discard;
    vec3 E=cameraPosition-vP,N=normalize(vN);float d=length(E);E/=d;
    if(!gl_FrontFacing)N=-N;
    float near=exp(-dot(vP-uP,vP-uP)*.028),wv=wave(vP),k=vM.y,wet=.0;
    vec3 c=vC,add=vec3(0.);
    if(k>7.5&&k<8.5){ // rock. Its colour says how much of each: veins, stars, moss
      vec4 a=n4(vP*vec3(.42,.6,.42)),b=n4(vP*1.7+a.w*2.);
      if(uFine>.5&&d<30.){vec4 f=n4(vP*6.1);N=normalize(N-(f.xyz-N*dot(f.xyz,N))*.16*exp(-d*.09));}
      vec3 G=a.xyz*.34+b.xyz*.3;N=normalize(N-(G-N*dot(G,N))*.62);
      c=mix(vec3(.10,.115,.17),vec3(.30,.29,.36),a.w*.6+b.w*.4);if(uFine>.5)c=mix(c,vec3(.22,.17,.24),smoothstep(.5,.8,n4(vP*.13).w));
      wet=.55+.5*b.w;
      // veins: threads of light where the noise crosses the middle, measured in metres so they stay thin everywhere
      vec4 v1=n4(vP*.15+b.w*.1),v2=uFine>.5?n4(vP*.37+7.):vec4(1.);
      float w=.035+d*.0026,r=abs(v1.w-.5)/(length(v1.xyz)*.15+.012),r2=abs(v2.w-.5)/(length(v2.xyz)*.37+.03);
      float line=smoothstep(w,w*.3,r)+exp(-r*2.2)*.16+(smoothstep(w*.7,w*.2,r2)*.7+exp(-r2*4.)*.1)*smoothstep(3.2,.4,r);
      float run=.45+.55*sin(uT*.7-vP.y*.5+a.w*9.+vP.x*.12);
      vec3 vein=mix(vec3(.12,.95,.85),vec3(.62,.3,1.),smoothstep(.35,.65,n4(vP*.03+3.).w));
      add+=vein*line*vC.x*(.35+.9*run*run+2.2*near+3.*wv);
      // glowworms: a dot in some of the cells
      vec3 q=vP*1.25,id=floor(q);float h=h3(id),s=smoothstep(.70,.72,h)*vC.y;
      vec3 o=fract(q)-.5-(vec3(h3(id+3.),h3(id+7.),h3(id+11.))-.5)*.55;
      float R=min(.34,.05+.1*fract(h*37.)+d*.0024),tw=.6+.4*sin(uT*(.5+h)+h*600.);
      add+=mix(vec3(.45,.85,1.),vec3(.75,1.,.85),fract(h*91.))*s*smoothstep(R,R*.25,length(o))*tw*(1.5+2.*fract(h*17.)+4.*wv);
      // glowing moss: dots that wake up when you come near
      vec2 z=vP.xz*3.4+b.xy*.35,iz=floor(z);float hz=h3(vec3(iz,2.)),R2=.07+.13*fract(hz*57.)*fract(hz*57.);
      float dm=smoothstep(R2,R2*.3,length(fract(z)-.5-(vec2(h3(vec3(iz,5.)),h3(vec3(iz,9.)))-.5)*.7))*step(.5,hz)*exp(-d*.06)*smoothstep(.45,.75,abs(normalize(cross(dFdx(vP),dFdy(vP))).y)); // flat ground only: on a wall the dots would be long streaks
      add+=vC.z*(mix(vec3(.1,.9,.75),vec3(.4,.6,1.),hz)*dm*(.5+1.6*near+2.*wv)+mix(vec3(.05,.7,.6),vec3(.2,.35,.9),b.w)*(.03+.09*near)*(.4+a.w));
    }
    float nl=max(dot(N,normalize(vD+1e-4)),0.),dl=length(vD),nv=max(dot(N,E),0.);
    vec3 L=vL*mix(1.,.35+1.35*nl,dl);
    vec3 H=normalize(normalize(vD+1e-4)+E);
    // your lamp
    float t=smoothstep(.84,.97,dot(-E,uF))*uTorch/(1.+d*d*.012)*exp(-d*.03);
    vec3 lamp=vec3(1.,.9,.72)*t*(.25+.75*max(dot(N,E),0.));
    vec3 o;
    if(k>29.5&&k<30.5){ // crystal: bright inside, brighter along the edges you look past
      vec3 T=refract(-E,N,.68),Q=vP+T*.9;float f=pow(1.-nv,2.2),in1=n4(Q*vec3(1.3)).w,in2=n4(vP*.5+T*2.6).w;
      // planes of light deep inside, that slide as you move past
      vec3 ax=normalize(vec3(.6,1.,-.4));float pl=abs(fract(dot(Q,ax)*.33+dot(T,ax)*1.7)-.5),shard=smoothstep(.12,.0,pl)*in2;
      vec3 deepc=c*c*.4;float ed=min(vM.z,1.-vM.z),line=smoothstep(.05+d*.0015,.0,ed),bev=smoothstep(.3,.0,ed);
      o=mix(deepc,c,in1*.55+in2*.3)*(.22+.55*vM.x*(1.+.6*near+2.6*wv))+c*(L*.38+lamp*.7);
      o+=mix(c,vec3(1.),.35)*(shard*.5+f*.7+line*.75+bev*.16)*(.7+.5*near+2.*wv)+vL*pow(max(dot(N,H),0.),50.)*dl*1.3;
      o+=vec3(1.)*pow(max(dot(N,normalize(E-uF*.6)),0.),90.)*t*1.4;
    }else if(k>31.5&&k<32.5){ // threads of light: drops of it run down them
      float dr=fract(vP.y*.16+uT*.13+fract(vP.x*.37+vP.z*.29)*3.),run=smoothstep(.0,.12,dr)*smoothstep(.3,.12,dr);
      o=c*(L*.35+lamp*.6)+c*vM.x*(.62+.95*run)*(1.+.5*near+2.4*wv)+c*run*.35;o*=mix(.4,1.,smoothstep(.6,4.5,d));
    }else{
      if(k>32.5){ // bark: long grooves, with light rising in the deepest
        vec4 z=n4(vP*vec3(2.1,.42,2.1));N=normalize(N-(z.xyz*vec3(1.,.3,1.)-N*dot(z.xyz,N))*.55);
        float gr=smoothstep(.13,.0,abs(z.w-.5)),up=.5+.5*sin(vP.y*1.1-uT*.9+z.w*7.);
        c*=.55+.85*z.w;nl=max(dot(N,normalize(vD+1e-4)),0.);L=vL*mix(1.,.35+1.35*nl,dl);L=mix(vec3(dot(L,vec3(.34))),L,.45)*.6;
        add+=mix(vec3(.25,.95,.8),c*3.,.35)*gr*gr*(.1+.4*up*up+1.4*wv)*(.35+vM.x*3.);
      }
      float rim=pow(1.-nv,3.);
      o=c*(L+lamp)+add+vL*wet*pow(max(dot(N,H),0.),26.)*dl*1.3+wet*lamp*pow(max(dot(N,E),0.),20.)*.6;
      float gl=vM.x*(1.+1.1*near+2.6*wv);
      o+=c*gl*1.05;
      if(k>30.5&&k<31.5){float net=smoothstep(.15,.6,n4(vP*vec3(4.,.22,4.)).w);o=c*(L*.4+lamp*.7)*(.75+.25*net)+c*(gl*(.78+.22*net)+rim*.5*(1.+2.*wv))+vL*pow(max(dot(N,H),0.),14.)*dl*.2;o/=1.+max(0.,dot(o,vec3(.34))-.7)*.8;} // paper: light shines through, with fibers in it
      else if(k>8.5)o+=c*rim*.35*(1.+vM.x*2.);
    }
    gl_FragColor=vec4(misty(o,d),1.);
    #include <colorspace_fragment>
  }`});
const mCave=cave({side:T.DoubleSide});

/* ---- the lake: what is above it is drawn once more, upside down, and laid on the water ---- */
const REF=!coarse,rt=new T.WebGLRenderTarget(REF?1024:4,REF?576:4,{type:T.HalfFloatType}),mir=new T.PerspectiveCamera;
const uw={...u,uRef:{value:rt.texture},uM:{value:new T.Matrix4},uHas:{value:0},uTint:{value:new T.Color('#0a5a78')},uStep:{value:0}};
const water=o=>new T.ShaderMaterial({uniforms:{...uw,...o},transparent:true,depthWrite:false,side:T.DoubleSide,
  vertexShader:'uniform mat4 uM;varying vec3 vP;varying vec4 vR;void main(){vec4 q=modelMatrix*vec4(position,1.);vP=q.xyz;vR=uM*q;gl_Position=projectionMatrix*viewMatrix*q;}',
  fragmentShader:NOISE+LOOK+`uniform sampler2D uRef;uniform float uHas,uStep;uniform vec3 uTint;varying vec3 vP;varying vec4 vR;
  void main(){
    vec3 E=cameraPosition-vP;float d=length(E);E/=d;
    vec4 a=n4(vec3(vP.xz*.9,uT*.35)),b=n4(vec3(vP.xz*2.7+4.,uT*.6));
    vec2 q=vP.xz-uP.xz;float r=length(q),ring=sin(r*5.-uT*7.)*exp(-r*.42)*uStep;
    vec2 n=(a.xy*.035+b.xy*.03)*mix(1.,.35,smoothstep(5.,40.,d))+q/(r+.1)*ring*.12;
    vec3 c;float al;
    if(E.y>0.){
      float F=.05+.95*pow(1.-max(dot(normalize(vec3(n.x,1.,n.y)),E),0.),4.);
      vec3 mirror=uHas>.5?texture2D(uRef,vR.xy/vR.w*.5+.5+n*.35).rgb:uFogC*1.6;
      if(uHas<-.5)mirror=uTint*(.8+.5*a.w);
      else if(uHas<.5){ // no second picture: glowworms worked out from the way the light bounces
        vec3 R=reflect(-E,normalize(vec3(n.x*1.5,1.,n.y*1.5)));vec2 z=(vP.xz+R.xz/max(R.y,.12)*19.)*1.2,id=floor(z);float h=h3(vec3(id,1.));
        mirror+=vec3(.5,.9,1.)*step(.72,h)*smoothstep(.3,.05,length(fract(z)-.5))*exp(-d*.09);
      }
      // small lights in the water where it moves, most of them round you
      float sp=smoothstep(.62,.8,b.w)*(.06+1.1*exp(-r*r*.05)*uStep+2.*wave(vP));
      c=mix(uTint*.12,mirror,clamp(F*1.15+.18,0.,1.))+vec3(.15,.85,.9)*sp;al=mix(.62,1.,F);
    }else{
      float F=smoothstep(.75,.45,-E.y);
      c=mix(uTint*.9+vec3(.2,.5,.6)*smoothstep(.55,.9,a.w)*.7,uFogC*1.5+uTint*.15,F)+vec3(.3,.8,.9)*pow(1.-abs(2.*n4(vec3(vP.xz*1.4+n*8.,uT*.3)).w-1.),9.)*.55;al=.78;
    }
    gl_FragColor=vec4(misty(c,d),al);
    #include <colorspace_fragment>
  }`});
const mLake=water(),mPool=water({uHas:{value:-1},uTint:{value:new T.Color('#1b8a86')}});

/* ---- dots of light: spores that float, and the river's stars that rush along ---- */
const mSpore=new T.ShaderMaterial({uniforms:{...u,px:mHalo.uniforms.px,map:mHalo.uniforms.map},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:`attribute vec3 color,flow;attribute float size;uniform float px;varying vec3 vC;${LOOK}
  void main(){
    float k=position.x*3.7+position.z*5.1;vec3 p=position;
    if(size>0.)p+=vec3(sin(uT*.21+k),sin(uT*.17+k*1.7)*.8,cos(uT*.19+k*.6))*1.3;
    else{float f=fract(uT*.11+k);p+=flow*(f-.5);vC=vec3(sin(f*3.14159));}
    vec4 w=modelMatrix*vec4(p,1.),q=viewMatrix*w;float d=-q.z,b=.35+.65*pow(.5+.5*sin(uT*.8+k*4.),3.);
    vC=color*(size>0.?b:vC.x*.9)*exp(-uFogD*uFogD*d*d)*(1.+3.*wave(w.xyz))*smoothstep(.3,1.5,d);
    gl_PointSize=clamp(abs(size)*px/max(d,.1)*.11,1.5,60.);gl_Position=projectionMatrix*q;
  }`,
  fragmentShader:'uniform sampler2D map;varying vec3 vC;void main(){gl_FragColor=vec4(vC*texture2D(map,gl_PointCoord).a,1.);}'});

// one plant that is never seen, so that the loading screen prepares the look of all the others
{
  const q=new T.BoxGeometry(.01,.01,.01),n=q.attributes.position.count;
  for(const k of['color','mk','lit','dir'])q.setAttribute(k,new T.BufferAttribute(new Float32Array(n*3),3));
  for(const k of['iL','iD'])q.setAttribute(k,new T.InstancedBufferAttribute(new Float32Array(3),3));
  const m=new T.InstancedMesh(q,mCave,1);
  m.setMatrixAt(0,new T.Matrix4().makeScale(0,0,0));
  m.setColorAt(0,new T.Color);
  g.add(m)
}

/* ---- making it ---- */
const pieces=[],seen=new Set;
let made=false,work=null,open=false,busy=0,door=false; // door: the way in is there, down to its first bend
const tile=24,vA=new T.Vector3,vB=new T.Vector3,mA=new T.Matrix4,qA=new T.Quaternion,UPV=new T.Vector3(0,1,0),cA=new T.Color;
function add(geo,mat,far=1e9,on=g){
  const m=new T.Mesh(geo,mat);
  m.matrixAutoUpdate=false;
  on.add(m);
  geo.boundingSphere||geo.computeBoundingSphere();
  pieces.push({m,c:geo.boundingSphere.center.clone(),r:geo.boundingSphere.radius,far});
  return m
}
function*kitted(k,fine){
  for(const[b,far]of[[k.A,1e9],[k.B,fine]]){
    if(!b.p.length)continue;
    const it=K.lit(b);
    let r;
    while(!(r=it.next()).done)yield;
    add(r.value,mCave,far)
  }
}
function*make(){
  yield*K.lay();
  // rock, nearest to the way in first
  const st=coarse?1.3:level?.95:.75,n=Math.round(tile/st),s=tile/n,L=[];
  for(let x=-14;x<176;x+=tile)for(let y=-86;y<6;y+=tile)for(let z=-166;z<74;z+=tile)L.push([x,y,z,Math.hypot(x+12,(y+22)*1.5,z+12)]);
  const way=a=>a[1]>-24&&a[0]<12&&a[2]>-40;
  L.sort((a,b)=>way(b)-way(a)||a[3]-b[3]);
  for(const a of L){
    if(!door&&!way(a)){
      rim();
      door=true
    }
    const it=K.rock(a,n,s);
    let r;
    while(!(r=it.next()).done)yield;
    if(!r.value)continue;
    const top=way(a);
    if(top)trim(r.value);
    const l=K.lit(r.value,true);
    while(!(r=l.next()).done)yield;
    add(r.value,mCave,1e9,top&&a[1]+tile>-4?mouth:g);
    yield
  }
  yield*trees();
  for(let i=0;i<K.beams.length;i+=60){
    const k=new Kit;
    for(const b of K.beams.slice(i,i+60))K.crystal(k,b.a,b.b,b.r,b.c,b.id,!b.small);
    yield*kitted(k)
  }
  {
    const k=new Kit;
    for(const[p,l,c]of K.threads){
      k.st(p,[p[0],p[1]-l,p[2]],.014,'#9fd8e0',3,.35);
      for(let j=1;j<=l*1.4;j++)k.sp(.05+.03*hash(j,l),p[0],p[1]-j/1.4,p[2],c,1.1,1,1.6,1,6)
    }
    yield*kitted(k)
  }
  yield*sow();
  pools();
  dust();
  DEEPLIFE.make(g,{mCave,u,K});
  yield*DEEPCAMP(g,kitted);
  TECH.dress('cave')
}
// the shaft ends at the sand
function trim(q){
  const I=[];
  for(let i=0;i<q.i.length;i+=3){
    let y=-99;
    for(let e=0;e<3;e++){const v=q.i[i+e]*3;y=Math.max(y,O.y+q.p[v+1]-H(O.x+q.p[v],O.z+q.p[v+2]))}
    if(y<.12)I.push(q.i[i],q.i[i+1],q.i[i+2])
  }
  q.i=I
}
// the trees: wood and lanterns are one piece each, the threads of light one leaf shape drawn hundreds of times
function*trees(){
  const o=[0,0,0,0,0,0],glow=[],pale=new T.Color('#f2fff4'),dim=c=>'#'+cA.set(c).multiplyScalar(.3).getHexString();
  const G=(coarse?[[6,1.5],[10,1.6],[16,1.8]]:[[10,1],[24,1],[44,1.1]]).map(q=>WILLOWS.strandGeo(...q));
  for(const m of K.giants){
    const k=new Kit;
    WILLOWS.build(k,m,!coarse&&level<3);
    yield;
    yield*kitted(k,55);
    if(m.kind=='hook'){glow.push([m.x+m.lx,m.y+m.h+m.H*.35,m.z+m.lz,dim(m.c),m.R*4]);continue}
    for(const[x,y,z,r]of m.lit)glow.push([x,y,z,dim(m.lamp),r*9]);
    const isle=m.id>=900,L=[[],[],[]];
    for(const q of WILLOWS.strands(m,coarse?.35:level>2?.5:level?.7:1)){
      let[x,y,z,l]=q;
      // over an island they stay above your head, over the lake just above the water
      if(isle)l=Math.min(l,y-Math.max(K.LEVEL+.35,m.y+(Math.hypot(x-m.x,z-m.z)<13?1.6:-9)));
      // they end above a lantern: a big one under the tree, or the small ones in its crown
      for(const h of K.giants)if(h.kind=='hook'&&!h.air&&Math.hypot(x-h.x-h.lx,z-h.z-h.lz)<h.R*1.1&&y>h.y+h.h)l=Math.min(l,y-h.y-h.h-h.H*1.1);
      for(const h of m.lit)if(Math.hypot(x-h[0],z-h[2])<h[3]*1.1&&y>h[1]-h[3])l=Math.min(l,y-h[1]-h[3]*1.05);
      if(l<.4||K.cav(x,y,z)>-.25||K.air.some(a=>Math.hypot(x-a.x,z-a.z)<a.r*1.3&&y-l<a.top+2&&y>a.y-3))continue;
      while(l>.6&&K.cav(x,y-l,z)>-.25)l-=.5;
      L[l>4.2?2:l>1.6?1:0].push([x,y,z,l])
    }
    yield;
    for(let e=0;e<3;e++){
      const n=L[e].length;
      if(!n)continue;
      const g0=G[e].clone(),im=new T.InstancedMesh(g0,mCave,n),iL=new Float32Array(n*3),iD=new Float32Array(n*3);
      L[e].forEach(([x,y,z,l],i)=>{
        qA.setFromAxisAngle(UPV,i*2.4);
        im.setMatrixAt(i,mA.compose(vA.set(x,y,z),qA,vB.set(1+l*.05,l,1+l*.05)));
        im.setColorAt(i,cA.set(m.c).lerp(pale,.12+.4*hash(i,m.id)));
        K.shine(x,y-l*.5,z,0,0,1,o,.8);
        iL.set(o.slice(0,3),i*3);
        iD.set(o.slice(3),i*3)
      });
      g0.setAttribute('iL',new T.InstancedBufferAttribute(iL,3));
      g0.setAttribute('iD',new T.InstancedBufferAttribute(iD,3));
      im.computeBoundingSphere();
      im.matrixAutoUpdate=false;
      g.add(im);
      pieces.push({m:im,c:im.boundingSphere.center.clone(),r:im.boundingSphere.radius,far:m.R>6||isle?1e9:60});
      yield
    }
  }
  const h=new T.Points(haloGeo(glow),mHalo);
  h.renderOrder=4;
  g.add(h)
}
// plants: each kind once, drawn in many places. Every cave has its own, so what is out of sight costs nothing
function*sow(){
  const rooms=[K.WOOD,K.VAULT,K.LAKE],o=[0,0,0,0,0,0];
  for(const kind in K.plants){
    const k=new Kit;
    PLACES.species[kind].mk(k);
    const geo=k.geo();
    for(let r=0;r<3;r++){
      const L=K.plants[kind].filter((q,i)=>{
        const e=rooms.map(R=>Math.hypot((q.p[0]-R.x)/R.rx,(q.p[2]-R.z)/R.rz));
        return e.indexOf(Math.min(...e))==r&&!(coarse&&i%2)
      });
      if(!L.length)continue;
      const G=geo.clone(),m=new T.InstancedMesh(G,mCave,L.length),iL=new Float32Array(L.length*3),iD=new Float32Array(L.length*3);
      L.forEach((q,i)=>{
        qA.setFromUnitVectors(UPV,vA.copy(q.n).lerp(UPV,kind=='shelf'?0:.4).normalize());
        if(kind=='shelf')qA.setFromUnitVectors(vB.set(0,0,1),vA.copy(q.n));
        else qA.multiply(new T.Quaternion().setFromAxisAngle(UPV,i*2.4));
        mA.compose(vA.set(...q.p),qA,vB.setScalar(q.s));
        m.setMatrixAt(i,mA);
        m.setColorAt(i,cA.set(q.c));
        K.shine(q.p[0]+q.n.x*.4,q.p[1]+q.n.y*.4,q.p[2]+q.n.z*.4,q.n.x,q.n.y,q.n.z,o,.7);
        iL.set(o.slice(0,3),i*3);
        iD.set(o.slice(3),i*3)
      });
      G.setAttribute('iL',new T.InstancedBufferAttribute(iL,3));
      G.setAttribute('iD',new T.InstancedBufferAttribute(iD,3));
      m.computeBoundingSphere();
      m.matrixAutoUpdate=false;
      g.add(m);
      pieces.push({m,c:m.boundingSphere.center.clone(),r:m.boundingSphere.radius,far:70});
      yield
    }
  }
}
let lake=null;
function pools(){
  const R=K.LAKE;
  const sheet=new T.CircleGeometry(1,64).rotateX(-PI/2),q=sheet.attributes.position;
  // on the side of the waterfall it reaches to the back of the room behind it
  for(let i=0;i<q.count;i++)if(q.getZ(i)<0)q.setZ(i,q.getZ(i)*1.16);
  lake=new T.Mesh(sheet,mLake);
  lake.scale.set(R.rx+3,1,R.rz+3);
  lake.position.set(R.x,K.LEVEL,R.z);
  lake.renderOrder=3;
  g.add(lake);
  for(const a of K.air){
    const m=new T.Mesh(new T.CircleGeometry(a.r,40).rotateX(-PI/2),mPool);
    m.position.set(a.x,a.y,a.z);
    m.renderOrder=3;
    g.add(m)
  }
}
function dust(){
  const P=[],C=[],F=[],Z=[],n=coarse?500:level?1100:1800;
  const dot=(x,y,z,c,s,f)=>{
    cA.set(c);
    P.push(x,y,z);
    C.push(cA.r,cA.g,cA.b);
    Z.push(s);
    F.push(...f||[0,0,0])
  };
  for(let i=0;i<n;i++){
    const R=[K.WOOD,K.WOOD,K.VAULT,K.LAKE][i%4],a=hash(i,1)*TAU,r=Math.sqrt(hash(i,2))*.95,x=R.x+Math.sin(a)*r*R.rx,z=R.z+Math.cos(a)*r*R.rz,y=R.y+(hash(i,3)*1.7-.9)*R.ry;
    if(K.cav(x,y,z)<-.5)dot(x,y,z,(R==K.VAULT?K.ICE:R==K.LAKE?K.WARM:K.HUE)[i%3],.5+hash(i,4)*1.3)
  }
  // the rivers and the way down to the lake: every dot runs a few metres along and starts again
  const V=K.VAULT,run=(L,n,colors,size,wide)=>{
    for(let i=0;i<(coarse?n*.3:n);i++){
      const f=hash(i,5+n)*(L.length-1),j=f|0,e=f-j,a=L[j],b=L[j+1],q=hash(i,6)*TAU,r=Math.sqrt(hash(i,7))*mix(a[3],b[3],e)*wide;
      const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],l=Math.hypot(dx,dy,dz),h=Math.hypot(dx,dz),sx=dz/h,sz=-dx/h;
      dot(mix(a[0],b[0],e)+sx*Math.cos(q)*r,mix(a[1],b[1],e)+Math.sin(q)*r,mix(a[2],b[2],e)+sz*Math.cos(q)*r,colors[i%3],-(.6+hash(i,8)*1.6)*size,[dx/l*13,dy/l*13,dz/l*13])
    }
  };
  // it starts out in the vault, so you see where it goes in
  run([[V.x-9,-61,V.z+6,1.2],[V.x-1,-60,V.z,2],[V.x+5,-58,V.z-9,3.4],K.RIVER[0]],420,['#5fffe0','#7fd8ff','#c8fff0'],1.25,.8);
  run(K.RIVER,1000,['#5fffe0','#7fd8ff','#c8fff0'],1,.85);
  run(K.PATH,620,['#ffd27a','#ffb85c','#fff0b8'],1.05,.55);
  run(K.BROOK.map(q=>[q[0],q[1]-q[3]*.3,q[2],q[3]*.5]),120,['#c8f4ff','#8fe4ff','#ffffff'],.7,.8);
  // over the way in, so you can see from the cave above that something is down there
  for(let i=0;i<70;i++){const a=hash(i,9)*TAU,r=hash(i,10)*1.6,s=K.SHAFT[0];dot(s[0]+Math.sin(a)*r,-9+hash(i,11)*12.5,s[2]+Math.cos(a)*r,K.HUE[i%3],-(.5+hash(i,12)),[0,5,0])}
  const q=new T.BufferGeometry;
  for(const[k,a,c]of[['position',P,3],['color',C,3],['flow',F,3],['size',Z,1]])q.setAttribute(k,new T.Float32BufferAttribute(a,c));
  const m=new T.Points(q,mSpore);
  m.frustumCulled=false;
  m.renderOrder=4;
  g.add(m)
}
// boulders and small mushrooms round the crack
function rim(){
  const k=new Kit,m=new Kit,[X,,Z]=K.SHAFT[0],at=(x,z)=>H(O.x+x,O.z+z)-O.y;
  for(let i=0;i<17;i++){
    const a=i/17*TAU,r=2.75+hash(i,1)*.7,x=X+Math.sin(a)*r,z=Z+Math.cos(a)*r,s=.75+hash(i,2)*.55,G=new T.IcosahedronGeometry(s,3),p=G.attributes.position;
    for(let j=0;j<p.count;j++){const f=.8+.42*PLACES.n3(p.getX(j)*1.3+i*9,p.getY(j)*1.3,p.getZ(j)*1.3);p.setXYZ(j,p.getX(j)*f*1.15,p.getY(j)*f*.72,p.getZ(j)*f)}
    G.computeVertexNormals();
    k.add(G,'#4a5570',0,k.m(x,at(x,z)-.1,z,0,a),8)
  }
  for(let i=0;i<13;i++){
    const a=i*2.4+1,r=2.3+hash(i,5)*1.5,x=X+Math.sin(a)*r,z=Z+Math.cos(a)*r;
    m.at(x,at(x,z)+(r<3.4?.22:-.05),z,a,()=>MUSHROOMS.lantern(m,.35+hash(i,6)*.55,K.HUE[i%4],i+3))
  }
  const a=new T.Mesh(k.geo(),mRock),b=new T.Mesh(m.geo(),mHull);
  a.receiveShadow=true;
  mouth.add(a,b,new T.Points(haloGeo([[X,-2.5,Z,'#4fffe0',9],[X,.8,Z,'#7fd8ff',5]]),mHalo))
}

/* ---- where you are ---- */
const loc=p=>vA.set(p.x-O.x,p.y-O.y,p.z-O.z);
const X0=O.x+K.SHAFT[0][0],Z0=O.z+K.SHAFT[0][2];
let live=false,deep=false,keep=[],all=null;
const inBox=p=>K.near(p.x-O.x,p.y-O.y,p.z-O.z);
const at=p=>{
  const x=p.x-O.x,y=p.y-O.y,z=p.z-O.z;
  if(y>-12||!K.near(x,y,z))return'';
  let best='',m=.12;
  for(const[n,R]of[['wood',K.WOOD],['vault',K.VAULT],['lake',K.LAKE]]){
    const d=1-Math.hypot((x-R.x)/R.rx,(z-R.z)/R.rz);
    if(d>m){m=d;best=n}
  }
  if(!best&&(x>108&&z<24&&z>-104))best='river';
  return best
};
// the water over there, if there is air above it
function waterAt(p){
  const x=p.x-O.x,y=p.y-O.y,z=p.z-O.z,R=K.LAKE;
  if(y>K.LEVEL-4&&y<-8&&Math.hypot((x-R.x)/(R.rx+4),(z-R.z)/(R.rz+4))<1&&z<-54||y>K.LEVEL-4&&y<-28&&Math.hypot(x-75,z+153)<8)return LV;
  for(const a of K.air)if(y>a.y-2.5&&y<a.top+.5&&Math.hypot(x-a.x,z-a.z)<a.r)return O.y+a.y;
  return null
}
const api={g,mouth,K,O,pieces,spare:[mCave,mLake,mPool,mSpore],now:false,air:false,out:false,foot:false,where:'',u,seen,
  get made(){return made},get deep(){return deep},get level(){return LV},
  world:(x,y,z)=>new T.Vector3(O.x+x,O.y+y,O.z+z),
  open:p=>!!site&&inBox(p)&&(Math.hypot(p.x-X0,p.z-Z0)<2.6||p.y<O.y-3.5&&p.y<H(p.x,p.z)-2),
  // where a bubble is gone: in the air over the lake, in a lantern, or against rock
  pops(x,y,z){
    x-=O.x;
    y-=O.y;
    z-=O.z;
    return z<-52&&y>K.LEVEL-.08||K.cav(x,y,z)>0||K.air.some(a=>y>a.y&&y<a.top&&Math.hypot(x-a.x,z-a.z)<a.r)
  },
  solid(x,y,z){
    if(!live||y>O.y+4||y>H(x,z)-.25)return false;
    x-=O.x;
    y-=O.y;
    z-=O.z;
    return K.near(x,y,z)&&K.solid(x,y,z)&&site
  },
  // the hole in the sea floor, for the ground's own mesh (wilds.js)
  hole:(x,z)=>!!site&&Math.hypot(x-X0,z-Z0)<2.7,
  lip(x,z){
    const d=Math.hypot(x-X0,z-Z0);
    return site&&d>.01&&d<3?[X0+(x-X0)/d*3,Z0+(z-Z0)/d*3]:null
  },
  dump:()=>seen.size?{deep:[...seen].join()}:{},
  load(s){
    seen.clear();
    for(const k of(s.deep||'').split(','))if(k)seen.add(k);
    DEEPLIFE.load(s)
  }
};

// how far the nearest air in the caves is, for the tank on the screen
api.breath=p=>{
  if(!site||!api.open(p))return 1e9;
  const x=p.x-O.x,y=p.y-O.y,z=p.z-O.z,R=K.LAKE,q=Math.max(1,Math.hypot((x-R.x)/R.rx,(z-R.z)/R.rz)/.8);
  return K.air.reduce((d,a)=>Math.min(d,Math.hypot(x-a.x,y-a.y,z-a.z)),Math.hypot((x-R.x)*(1-1/q),y-K.LEVEL,(z-R.z)*(1-1/q)))
};
// how near the waterfall is, for the sound: 0 to 1
api.fall=()=>{
  if(!deep||!D.on)return 0;
  const p=cam.position;
  return ss(55,6,Math.hypot(p.x-O.x-74.5,p.y-LV-2,p.z-O.z+137))**2
};

/* ---- air: come up in the lake or under a hollow cap, climb onto an island, walk about ---- */
let splashed=false,step=0;
api.float=(p,v,dt,want)=>{
  api.foot=false;
  const y=live&&open?waterAt(p):null;
  api.air=y!=null&&p.y>y+.08;
  api.out=y!=null&&p.y>y;
  if(y==null){splashed=false;return}
  const fl=K.floorAt(p.x-O.x,p.z-O.z,p.y-O.y),land=fl==null?-1e9:fl+O.y+EYE,rest=Math.max(y+.42,land);
  if(land>y+.42&&p.y<=rest+.06){
    // your feet are on the ground
    api.foot=true;
    p.y+=Math.min(rest-p.y,dt*5);
    v.y=want>.45?4.6:0;
    const s=Math.hypot(v.x,v.z),m=keys.ShiftLeft?5.4:3.4;
    if(s>m){v.x*=m/s;v.z*=m/s}
    step+=s*dt;
    if(step>1.9&&s>.6){step=0;SOUND.play('land')}
  }else if(p.y>rest+.2){
    v.y-=(13+Math.max(0,want)*25)*dt;
    const s=Math.hypot(v.x,v.z);
    if(s>4.5){v.x*=4.5/s;v.z*=4.5/s}
  }else if(p.y>y-1.2&&want>-.18&&v.y<3.5){
    const f=ss(-1.2,-.2,p.y-y);
    p.y+=(rest-p.y)*f*Math.min(1,dt*6.5);
    v.y*=1-f*Math.min(1,dt*7)
  }
  if(api.out!=splashed){
    splashed=api.out;
    SOUND.play('splash')
  }
};
// stems and trunks push you aside a little, so that you slide round them and don't stop dead
const round=(p,dt,hit)=>{
  const x=p.x-O.x,y=p.y-O.y,z=p.z-O.z;
  for(const m of K.giants){
    if(Math.abs(m.x-x)>4||Math.abs(m.z-z)>4||y<m.y||y>m.y+m.h)continue;
    for(const[a,b,r]of m.S??=WILLOWS.sticks(m)){
      if(y<Math.min(a[1],b[1])-1||y>Math.max(a[1],b[1])+1.4)continue;
      const t=clamp((y-a[1])/(b[1]-a[1]||1),0,1),dx=x-mix(a[0],b[0],t),dz=z-mix(a[2],b[2],t),d=Math.hypot(dx,dz)||1,q=r+.9-d;
      if(q<=0)continue;
      const k=Math.min(.12,q*8*dt)/d,ox=p.x,oz=p.z;
      // a bit to the side as well, or you would hang in front of the middle of it
      const side=D.v.x*dz-D.v.z*dx>0?.5:-.5;
      p.x+=(dx+dz*side)*k;
      p.z+=(dz-dx*side)*k;
      if(hit(p.x,p.y,p.z)){p.x=ox;p.z=oz}
    }
  }
};
// the river carries you along, from the crystal vault to the lake. Swim against it and it gives way: nobody is ever pushed back
let yields=1;
api.flow=(p,dt,hit)=>{
  if(!live||!open)return;
  round(p,dt,hit);
  const x=p.x-O.x,y=p.y-O.y,z=p.z-O.z,L=K.RIVER;
  let best=1e9,b=null;
  for(let i=0;i<L.length-1;i++){
    const a=L[i],c=L[i+1],dx=c[0]-a[0],dy=c[1]-a[1],dz=c[2]-a[2],t=clamp(((x-a[0])*dx+(y-a[1])*dy+(z-a[2])*dz)/(dx*dx+dy*dy+dz*dz),0,1);
    const d=Math.hypot(x-a[0]-dx*t,y-a[1]-dy*t,z-a[2]-dz*t);
    if(d<best){best=d;b=[a,c,t]}
  }
  if(best>4.6||!b)return;
  const[a,c,t]=b,l=Math.hypot(c[0]-a[0],c[1]-a[1],c[2]-a[2]),w=D.v,up=(w.x*(c[0]-a[0])+w.y*(c[1]-a[1])+w.z*(c[2]-a[2]))/l;
  yields=mix(yields,up<-.4?.05:1,Math.min(1,dt*4));
  const k=ss(4.6,2.5,best)*5.2*yields*dt;
  // along the tunnel, and gently back to its middle
  vB.set((c[0]-a[0])/l*k+(mix(a[0],c[0],t)-x)*dt*.35,(c[1]-a[1])/l*k+(mix(a[1],c[1],t)-y)*dt*.35,(c[2]-a[2])/l*k+(mix(a[2],c[2],t)-z)*dt*.35);
  for(const e of['x','y','z']){const o=p[e];p[e]+=vB[e];if(hit(p.x,p.y,p.z))p[e]=o}
};

/* ---- only the caves are drawn while you are down there. That gives them the whole budget of the sea ---- */
function keepers(){
  const L=new Set([cam,g,mouth,DEEPLIFE.shoal,bub.m,specks,beam.m,beam.b,LOOT.gleam,...PLACES.items.filter(q=>q.y<O.y-12).map(q=>q.m)]);
  for(const o of scene.children)o.traverse(q=>{if(q.isLight||q==sun.target)L.add(o)});
  for(const q of LOOT.items)if(q.where=='cave'&&q.y<O.y-12)L.add(q.g);
  return scene.children.filter(o=>L.has(o))
}
const draw0=fx.draw;
fx.draw=function(){
  if(!deep||INTRO.on)return draw0.call(fx);
  all=scene.children;
  scene.children=keep;
  try{
    mirror();
    draw0.call(fx)
  }finally{scene.children=all}
};
const DARK={
  wood:['#0b2a3a',.0135,'#7fd0ff','#1c2a3c'],vault:['#120f33',.0135,'#b8a8ff','#241c44'],lake:['#050f26',.0085,'#8fb4ff','#141c34'],
  river:['#04282c',.021,'#8fffe6','#0c2c2c'],'':['#06161f',.022,'#8fd8e0','#10202c']
};
const fogA=new T.Color,fogN=.02,cur={f:new T.Color('#06161f'),d:.022,h:new T.Color('#8fd8e0'),e:new T.Color('#10202c')};
function mood(dt,k){
  const D0=DARK[api.where],e=1-Math.exp(-dt*(busy?99:.9));
  cur.f.lerp(cA.set(D0[0]),e);
  cur.d=mix(cur.d,D0[1]*(api.out?.62:1),e);
  cur.h.lerp(cA.set(D0[2]),e);
  cur.e.lerp(cA.set(D0[3]),e);
  if(k<=0)return;
  scene.fog.color.lerp(cur.f,k);
  scene.fog.density=mix(scene.fog.density,cur.d,k);
  U.uFog.value.copy(scene.fog.color);
  U.uTop.value.lerp(cur.f,k);
  U.uDeep.value.lerp(cur.f,k);
  hemi.color.lerp(cur.h,k);
  hemi.groundColor&&(hemi.userData.g||=hemi.groundColor.clone());
  hemi.intensity=mix(hemi.intensity,.5,k);
  sun.intensity*=1-k;
  U.uSun.value*=1-k;
  U.uGlow.value=mix(U.uGlow.value,1.1,k);
  U.uWild.value=mix(U.uWild.value,1,k)
}
const rP=new T.Vector3,size2=new T.Vector2;
function mirror(){
  uw.uHas.value=0;
  if(!REF||level>2||!lake||!lake.visible||cam.position.y<LV)return;
  lakeSphere.set(vA.set(O.x+K.LAKE.x,LV,O.z+K.LAKE.z),56);
  frust.setFromProjectionMatrix(mA.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
  if(!frust.intersectsSphere(lakeSphere))return;
  gl.getDrawingBufferSize(size2);
  const k=level?.4:.55,w=Math.max(4,size2.x*k|0),h=Math.max(4,size2.y*k|0);
  if(rt.width!=w||rt.height!=h)rt.setSize(w,h);
  // the same view from under the water, looking up
  cam.updateMatrixWorld();
  mir.projectionMatrix.copy(cam.projectionMatrix);
  mir.projectionMatrixInverse.copy(cam.projectionMatrixInverse);
  mir.near=cam.near;
  mir.far=cam.far;
  mA.copy(cam.matrixWorld);
  rP.setFromMatrixPosition(mA);
  rP.y=2*LV-rP.y;
  vA.set(0,0,-1).transformDirection(mA);
  vA.y*=-1;
  vB.set(0,1,0).transformDirection(mA);
  vB.y*=-1;
  mir.position.copy(rP);
  mir.up.copy(vB);
  mir.lookAt(vA.add(rP));
  mir.updateMatrixWorld();
  uw.uM.value.copy(mir.projectionMatrix).multiply(mir.matrixWorldInverse);
  const was=[lake.visible,cam.visible,specks.visible];
  lake.visible=cam.visible=specks.visible=false;
  u.uClip.value=LV-.05;
  const fine=u.uFine.value;
  u.uFine.value=0;
  gl.setRenderTarget(rt);
  gl.clear();
  scene.children=keep.filter(o=>o==g||lightsOf.has(o));
  gl.render(scene,mir);
  scene.children=keep;
  gl.setRenderTarget(null);
  u.uClip.value=-1e6;
  u.uFine.value=fine;
  [lake.visible,cam.visible,specks.visible]=was;
  uw.uHas.value=1
}
const lakeSphere=new T.Sphere,frust=new T.Frustum,lightsOf=new Set;

/* ---- when Noodle sings, a wave of light runs out from her through the caves ---- */
let waveR=99;
api.wave=(x,y,z)=>{
  waveR=0;
  u.uWave.value.set(O.x+x,O.y+y,O.z+z,0)
};
const NAMES={wood:['The Lantern Deep','Somebody left the lights on'],vault:['The Crystal Vault','It was busy growing. Mind your head'],lake:['The Starry Lake','No sky for a mile, and all these stars'],river:['The River of Light','No swimming needed']};

api.step=(dt,t)=>{
  if(!site)return;
  const p=cam.position,far=Math.hypot(p.x-X0,p.z-Z0),y=p.y-O.y,inside=api.open(p);
  live=far<45||inside||D.on&&api.open(D.p);
  if(!made){
    if(!inside&&(far>MAKE||menuUp))return;
    work||=make();
    const t0=performance.now(),ms=api.now||inside&&y<DOWN?1e9:budget(inside?25:far<60?10:5);
    // the crack in the floor is never seen without its walls: if you got here faster than they were made, they come first
    while(performance.now()-t0<ms||!door&&far<60){
      if(work.next().done){
        made=true;
        work=null;
        keep=keepers();
        for(const o of keep)o.traverse(q=>{if(q.isLight||q==sun.target)lightsOf.add(o)});
        break
      }
    }
    if(!door)return
  }
  open=true;
  mouth.visible=far<70||inside;
  g.visible=inside&&y<-3;
  DEEPLIFE.shoal.visible=made&&g.visible;
  const was=deep;
  deep=made&&inside&&y<DOWN;
  if(was!=deep){
    dirtyShadow=true;
    keep=keepers()
  }
  const now=inside?at(p):'';
  api.where=now;
  busy=was!=deep&&!was&&y<-20;
  mood(dt,inside?ss(-1.5,DOWN,y):0);
  if(!inside&&far>70){api.air=api.out=false;return}
  u.uFine.value=coarse||level>2?0:1;
  u.uP.value.copy(p);
  u.uF.value.set(0,0,-1).transformDirection(cam.matrixWorld);
  u.uTorch.value=torch.intensity/22*.8;
  u.uFogC.value.copy(scene.fog.color);
  u.uFogD.value=scene.fog.density;
  uw.uStep.value=mix(uw.uStep.value,D.on&&Math.abs(p.y-LV)<2.4&&!api.foot?clamp(D.v.length()/3,.15,1):0,Math.min(1,dt*2));
  waveR+=dt*19;
  u.uWave.value.w=waveR;
  u.uWaveK.value=.5*ss(170,60,waveR);
  if(lake)lake.visible=inside&&(now=='lake'||now=='wood'&&p.z<O.z-20||now=='river'||!now);
  if(inside){
    for(const q of pieces)q.m.visible=q.far>1e8||Math.hypot(q.c.x+O.x-p.x,q.c.y+O.y-p.y,q.c.z+O.z-p.z)-q.r<q.far*(level>2?.6:1);
    DEEPLIFE.step(dt,t,api)
  }
  if(now&&deep&&!menuUp&&!FILM.on&&!seen.has(now)){
    seen.add(now);
    placeCard({region:{name:NAMES[now][0],sub:NAMES[now][1]}})
  }
};
// dev travel: just inside the wood, looking over it
api.go=(k='wood')=>{
  const[a,b]={wood:[[27,-25,0],[60,-30,3]],vault:[[121,-51,31],[136,-55,44]],lake:[[70,-37.4,-74],[84,-34,-112]],river:[[126,-52,-92],[137,-55,-68]]}[k];
  api.now=true;
  D.p.copy(api.world(...a));
  D.yaw=Math.atan2(a[0]-b[0],a[2]-b[2]);
  D.pit=Math.atan2(b[1]-a[1],Math.hypot(b[0]-a[0],b[2]-a[2]))
};
return api
})();
