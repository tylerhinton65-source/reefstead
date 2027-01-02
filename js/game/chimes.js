/* ---------- The Listening Ring's secret ----------
   Five stone chimes stand round the ring (shapes: js/chimes.js). Look at one and use the action button to ring it, or touch the floating
   light to hear the tune. Played in the right order, the ring wakes for good and the whale comes to sing the tune back. Later the
   same tune calls her again, and once Atlantis has risen it shows that again too (veil.js). A wrong note costs nothing: the last five notes count, whatever came before.
   CHIMES.step(dt,t) every frame. CHIMES.label(), CHIMES.act(): the action button. CHIMES.ring(i): ring one, as the player would.
   CHIMES.awake: the ring is awake, saved as `ring` in the game. CHIMES.solid, .top, .columns(): for swimmers. */
const CHIMES=(()=>{
const b=PLACES.sites.find(b=>b.t=='ring'),c0=Math.cos(b.r),s0=Math.sin(b.r),Y=PLACES.list.ring.Y,TUNE=CHIMEKIT.TUNE;
const here=(x,z)=>[(x-b.x)*c0-(z-b.z)*s0,(x-b.x)*s0+(z-b.z)*c0];       // from the sea to the ring's own space
const there=(x,y,z)=>[b.x+x*c0+z*s0,b.y+y,b.z-x*s0+z*c0];               // and back
const A=CHIMEKIT.make((x,z)=>{const q=there(x,0,z);return H(q[0],q[2])-b.y},Y,coarse);
const MAKE=260,SEEN=210,BEAT=.72; // metres, and seconds between two notes when the ring plays
const g=new T.Group;
g.visible=false;
g.position.set(b.x,b.y,b.z);
g.rotation.y=b.r;
scene.add(g);

/* light: what the kinds are is explained in js/chimes.js */
const N5=()=>[0,0,0,0,0];
const u={...T.UniformsUtils.clone(T.UniformsLib.fog),uT:U.uT,uDay:U.uDay,uP:{value:N5()},uA:{value:[9,9,9,9,9]},uB:{value:N5()},
  uW:{value:0},uSince:{value:99},uFlash:{value:0}};
const mLight=new T.ShaderMaterial({
  fog:true,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:u,
  vertexShader:`attribute vec4 a;attribute vec3 c;varying vec4 v;varying vec3 vP,vN;uniform float uA[5];uniform float uSince;
  #include <fog_pars_vertex>
  void main(){
    v=a;vec3 p=position;vN=vec3(0.,0.,1.);
    if(a.x>4.5&&a.x<5.5){vN=normalize(normalMatrix*p);p=c+p*min(uSince,6.)*11.;}
    else if(a.x>5.5&&a.x<6.5){float t=uA[int(a.y+.5)];p=c+p*(t<2.4?.6+t*2.6:0.);}
    else if(a.x>6.5)vN=normalMatrix*vec3(sin(a.z*6.2832),0.,cos(a.z*6.2832));
    vec4 mvPosition=modelViewMatrix*vec4(p,1.);vP=mvPosition.xyz;gl_Position=projectionMatrix*mvPosition;
  #include <fog_vertex>
  }`,
  fragmentShader:`varying vec4 v;varying vec3 vP,vN;uniform float uT,uDay,uW,uSince,uFlash;uniform float uP[5],uA[5],uB[5];
  #include <fog_pars_fragment>
  float hh(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
  float nn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1.,0.)),f.x),mix(hh(i+vec2(0.,1.)),hh(i+vec2(1.,1.)),f.x),f.y);}
  void main(){
    vec3 tea=vec3(.08,.85,.78),ice=vec3(.45,.95,1.),gold=vec3(1.,.72,.3),col=vec3(0.);
    int n=int(v.y+.5);
    float P=n<5?uP[n]:0.,A=n<5?uA[n]:9.;
    if(v.x<.5)col=mix(tea,ice,min(1.,P))*(.42+1.9*P+.5*uW);
    else if(v.x<1.5){
      float e=1.-smoothstep(.25,1.,abs(v.w)),run=v.z-A*1.35,pulse=smoothstep(-.42,0.,run)*smoothstep(.04,0.,run)*step(A,2.);
      float flow=.5+.5*sin(v.z*16.-uT*2.6);
      col=tea*e*(.1+uW*(.2+.3*flow))+ice*e*pulse*1.7;
    }
    else if(v.x<2.5)col=mix(tea,gold,min(1.,uB[n]))*(.3+1.7*uB[n]);
    else if(v.x<3.5){
      float s=clamp(uSince*.42,0.,1.),lit=1.-smoothstep(s-.03,s+.01,v.z),head=smoothstep(s-.13,s,v.z)*lit*step(s,.999);
      float band=smoothstep(0.,.3,v.w)*smoothstep(1.,.7,v.w),wave=.75+.25*sin(v.z*37.7-uT*1.3);
      col=uW*lit*(tea*band*.34*wave)+ice*head*1.6*uW+tea*band*uFlash*.5;
    }
    else if(v.x<4.5){
      float r=length(v.zw),a=atan(v.w,v.z),t=uT*.14;
      vec2 q=v.zw*2.2;q+=1.1*vec2(nn(q+t*2.),nn(q.yx+7.-t*2.));
      float f=nn(q*1.6+t),lines=pow(1.-abs(2.*f-1.),6.),ripple=.5+.5*sin(r*26.-uT*2.1+3.*f);
      float rim=smoothstep(.45,1.,r);
      col=(tea*(.05+.42*rim*rim)+mix(tea,ice,f)*lines*(.3+.35*rim)+ice*ripple*.07*rim)*uW*smoothstep(.6,1.8,uSince);
    }
    else if(v.x<5.5){
      float e=1.-abs(dot(normalize(vN),normalize(vP)));
      col=mix(tea,ice,e)*pow(e,3.)*.9*smoothstep(6.,1.,uSince)*step(uSince,6.);
    }
    else if(v.x<6.5)col=ice*.55*pow(max(0.,1.-A/2.4),2.)*step(.001,A);
    else{
      float e=abs(dot(normalize(vN),normalize(vP)));
      col=tea*e*e*pow(1.-v.w,1.6)*(.1*uW+.4*P)*(.8+.2*sin(uT*1.7+v.y*2.));
    }
    float f=1.-exp(-fogDensity*fogDensity*vFogDepth*vFogDepth);
    gl_FragColor=vec4(col*(1.-f)*mix(.72,.85,uDay),1.);
    #include <colorspace_fragment>
  }`
});

const swing=A.at.map(()=>({a:0,v:0,o:null}));
let made=false,work=null,near=null,W=0,since=99,flash=0,got=[],right=0,plays=[],rest=2,told=false,through=0,sang=0;
const api={g,A,awake:false,now:false,spare:[mLight],get made(){return made},get right(){return right},heard:()=>VEIL.soon,
  near:(x,z,r=0)=>Math.hypot(x-b.x,z-b.z)<CHIMEKIT.RAD+5+r,
  solid(x,y,z){
    if(!api.near(x,z))return false;
    const q=here(x,z);
    return A.solid(q[0],y-b.y,q[1])&&b
  },
  columns:()=>Math.hypot(cam.position.x-b.x,cam.position.z-b.z)<140?cols:none};
const none=[],cols=A.at.map(q=>{const p=there(q.x,q.y,q.z);return{x:p[0],z:p[2],r:2.3*q.size,y:p[1],h:6.8*q.size}});
api.top=(x,z)=>api.near(x,z)?cols.reduce((y,q)=>Math.hypot(x-q.x,z-q.z)<q.r+.4?Math.max(y,q.y+q.h):y,-999):-999;

function*make(){
  g.add(build(bakeKit(A.frames())));
  yield;
  A.at.forEach((q,i)=>{
    const o=swing[i].o=new T.Group;
    o.position.set(q.x,q.top,q.z);
    o.rotation.set(0,q.ry,0,'YXZ');
    o.add(build(bakeKit(A.stone(i))),new T.Mesh(A.sign(i),mLight));
    g.add(o)
  });
  yield;
  const m=new T.Mesh(A.glow(),mLight);
  m.frustumCulled=false;
  m.renderOrder=3;
  g.add(m)
}

/* nothing grows where the stones and their paths are */
const plot0=WILDS.plot,bare0=WILDS.bare;
const open=(x,z)=>{if(!api.near(x,z,4))return 1;const q=here(x,z);return A.clear(q[0],q[1])};
WILDS.plot=(x,z,reach)=>open(x,z)<.6?{}:plot0(x,z,reach);
WILDS.bare=(x,z)=>bare0(x,z)*open(x,z);

/* ---- ringing ---- */
const side=i=>{ // left to right, and how loud from here
  const q=there(A.at[i].x,A.at[i].top-2,A.at[i].z),dx=q[0]-cam.position.x,dz=q[2]-cam.position.z,a=Math.atan2(dx,dz)-D.yaw-PI;
  return[clamp(-Math.sin(a),-1,1)*.7,clamp(1.15-Math.hypot(dx,dz)/75,.12,1)]
};
function sound(i,hard=1){
  const[at,k]=side(i);
  SOUND.chime(i,k*hard,at);
  u.uP.value[i]=1;
  u.uA.value[i]=0;
  const q=here(cam.position.x,cam.position.z),o=A.at[i],front=(q[0]-o.x)*Math.sin(o.ry)+(q[1]-o.z)*Math.cos(o.ry)>0;
  swing[i].v+=(front?1:-1)*1.15*hard;
  const p=there(o.x,o.top+A.signAt(o),o.z);
  if(!D.in&&hard>.9)bubble(p[0],p[1],p[2],6,.6)
}
api.ring=i=>{
  plays=[];
  rest=45;
  sound(i);
  got=[...got,i].slice(-5);
  // how much of the tune the last notes make
  right=0;
  for(let n=1;n<=got.length;n++)if(got.slice(-n).every((v,j)=>v==TUNE[j]))right=n;
  if(right==5){
    got=[];
    wake()
  }
};
// the ring plays the tune itself. hard: how firmly
api.play=(hard=1)=>{
  if(plays.length)return;
  got=[];
  right=0;
  plays=TUNE.map((i,n)=>({i,n,t:.35+n*BEAT,hard}))
};
function wake(){
  const first=!api.awake,big=VEIL.hear(); // big: the city answers too (veil.js)
  api.awake=true;
  since=-.9;
  rest=1e9;
  sang=3.2;
  if(first||big){
    say(big?'The whole sea went quiet. Something very big heard you':'The ring is awake. Something out there heard you');
    save()
  }else say(VEIL.soon?'The sea remembers':'Someone out there knows this one')
}
api.label=()=>near==null?'':near<5?'Ring the chime':'Hear the tune';
api.act=()=>{
  if(near==null)return false;
  if(near<5)api.ring(near);else{api.play();rest=60}
  return true
};
api.dump=()=>api.awake?{ring:1}:{};
api.load=s=>{
  api.awake=!!s.ring;
  W=api.awake?1:0;
  since=99;
  got=[];
  plays=[];
  right=0;
  told=false;
  rest=2
};

/* ---- every frame ---- */
function aim(){
  near=null;
  if(!D.on||D.in||D.dry||D.sub||ride||menuUp||FILM.on||hold||bp||sel)return;
  let best=.72;
  const p=D.p,look=(x,y,z,far)=>{
    const q=there(x,y,z),dx=q[0]-p.x,dy=q[1]-p.y,dz=q[2]-p.z,d=Math.hypot(dx,dy,dz);
    return d<far?(dx*fw.x+dy*fw.y+dz*fw.z)/(d||1):0
  };
  A.at.forEach((q,i)=>{const v=look(q.x,q.top+A.signAt(q),q.z,7);if(v>best){best=v;near=i}});
  const v=look(...A.light,4.8);
  if(v>best)near=9
}
api.step=(dt,t)=>{
  const p=cam.position,d=Math.hypot(p.x-b.x,p.z-b.z);
  near=null;
  if(!made){
    if(d>MAKE||menuUp)return;
    work||=make();
    const t0=performance.now();
    while(performance.now()-t0<(api.now?1e9:budget(4)))if(work.next().done){made=true;work=null;dirtyShadow=true;break}
    if(!made)return
  }
  g.visible=d<SEEN;
  if(!g.visible)return;
  aim();
  // near a ring that sleeps, it plays the tune by itself now and then
  if(D.on&&(!api.awake&&d<42||VEIL.due()&&d<70)&&!menuUp){
    rest-=dt;
    if(rest<0){
      rest=55;
      api.play(.55);
      if(!told){
        told=true;
        say('Five stones, five notes. The ring keeps playing the same tune')
      }
    }
  }
  for(const q of plays)if((q.t-=dt)<=0){sound(q.i,q.hard);u.uB.value[q.n]=1}
  plays=plays.filter(q=>q.t>0);
  since+=dt;
  if(since>=0&&since-dt<0){SOUND.wake();flash=1;dirtyShadow=true}
  if(sang>0&&(sang-=dt)<=0){
    if(WHALE.near<.5)SOUND.sing(.5,0,0);
    WHALE.answer(110)
  }
  W=mix(W,api.awake&&since>=0?1:0,Math.min(1,dt*1.2));
  flash*=Math.exp(-dt*.9);
  u.uW.value=W;
  u.uSince.value=since<0?99:since;
  u.uFlash.value=flash;
  for(let i=0;i<5;i++){
    u.uP.value[i]*=Math.exp(-dt*1.25);
    u.uA.value[i]+=dt;
    const on=i<right||api.awake&&!plays.length&&since>=0?.8:0;
    u.uB.value[i]=mix(u.uB.value[i],on,1-Math.exp(-dt*(plays.length?3.4:5)));
    // the stones swing on their hooks, and the sea never leaves them quite still
    const w=swing[i],k=(3.1-i*.1)**2;
    w.v+=(-k*w.a-.55*w.v+.05*Math.sin(t*.7+i*2))*dt;
    w.a=clamp(w.a+w.v*dt,-.4,.4);
    w.o.rotation.x=w.a
  }
  // swimming through the curtain of light
  through=Math.max(0,through-dt);
  if(api.awake&&D.on&&!through&&d<14){
    const q=here(D.p.x,D.p.z);
    if(Math.abs(q[1]+5.4)<.5&&Math.hypot(q[0],D.p.y-b.y-Y-6.6)<4.2){
      through=3;
      flash=Math.max(flash,.7);
      SOUND.veil()
    }
  }
};
return api
})();
