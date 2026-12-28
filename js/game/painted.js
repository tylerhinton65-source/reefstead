/* ---------- The land round the Painted Arch ----------
   Tyler: "painted arch is dope but not a whole lot on the surrounding area". Shapes and spots are in js/painted.js. The arch itself
   is in places.js, and the water round it stays open for the animals that gather there (gathering.js).
   The stones are made when you come within MAKE metres, a piece at a time. The corals grow and go with the squares of wilds.js.
   PAINTED.step(dt) every frame. PAINTED.solid, .top: for swimmers. PAINTED.columns(): the stones near you, so fish part round them.
   PAINTED.air: you are in the painter's hideout, which holds a pocket of air. PAINTED.on(x,z): something of this is here. */
const PAINTED=(()=>{
const A=PAINTEDKIT.make(H,coarse),{x:X0,z:Z0}=PAINTEDKIT.ARCH,MAKE=300,SEEN=250,LAND=92;
const g=new T.Group;
g.visible=false;
scene.add(g);
/* the water in the pools: rings of colour like a hot spring, slowly on the move, with bright lines running over it */
const mPool=new T.ShaderMaterial({
  fog:true,
  uniforms:{...T.UniformsUtils.clone(T.UniformsLib.fog),uT:U.uT,uDay:U.uDay},
  vertexShader:`attribute vec2 a;varying vec2 v,q;
  #include <fog_pars_vertex>
  void main(){v=a;q=position.xz;vec4 mvPosition=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mvPosition;
  #include <fog_vertex>
  }`,
  fragmentShader:`uniform float uT,uDay;varying vec2 v,q;
  #include <fog_pars_fragment>
  float hh(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
  float nn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1.,0.)),f.x),mix(hh(i+vec2(0.,1.)),hh(i+vec2(1.,1.)),f.x),f.y);}
  void main(){
    float n=nn(q*.8+uT*.05)*.6+nn(q*2.3-uT*.07)*.4,r=clamp(v.x+(n-.5)*.17*smoothstep(0.,.5,v.x),0.,1.);
    vec3 c=mix(vec3(.004,.05,.3),vec3(.0,.24,.62),smoothstep(0.,.36,r));
    c=mix(c,vec3(.01,.55,.6),smoothstep(.34,.5,r));
    c=mix(c,vec3(.12,.62,.22),smoothstep(.52,.64,r));
    c=mix(c,vec3(1.,.74,.08),smoothstep(.66,.77,r));
    c=mix(c,vec3(1.,.27,.03),smoothstep(.81,.92,r));
    c=mix(c,vec3(.6,.09,.03),smoothstep(.93,1.,r));
    // two sets of ripples that cross
    float w=abs(nn(q*1.9+vec2(uT*.35,0.))-nn(q*1.9+vec2(9.,uT*.3))),line=smoothstep(.09,.0,w);
    c=c*(.8+.35*n)+line*(c*.7+vec3(.05,.07,.07));
    gl_FragColor=vec4(c*mix(.34,1.05,uDay),1.);
    #include <colorspace_fragment>
    #include <fog_fragment>
  }`
});
let work=null,made=false,told=false,box=null,site=null;
function*make(){
  let i=0;
  for(const k of A.rock()){
    const m=new T.Mesh(k.geo(),mRock);
    m.castShadow=!coarse&&i!=1;
    m.receiveShadow=true;
    g.add(m);
    i++;
    yield
  }
  g.add(new T.Mesh(A.water(),mPool));
  yield;
  box=build(bakeKit(A.hideout()),false);
  g.add(box)
}

/* corals: each square of the sea gets the ones that stand in it */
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
const near=(x,z,r)=>Math.abs(x-X0)<r&&Math.abs(z-Z0)<r;
const on=(x,z)=>near(x,z,62)&&A.bare(x,z)<.6;
WILDS.plot=(x,z,reach)=>on(x,z)?{}:plot0(x,z,reach);
WILDS.bare=(x,z)=>near(x,z,62)?bare0(x,z)*A.bare(x,z):bare0(x,z);

const cols=A.spires.map(q=>({x:q.x,z:q.z,r:q.at(mix(q.y0,q.y1,.45)),y:q.y0,h:q.y1-q.y0,big:q.big}));
const none=[];
const api={g,A,spare:[mPool],on,air:false,now:false,get made(){return made},
  near:(x,z,r=0)=>near(x,z,LAND+10+r),
  // like the other places it answers with the place itself, so looking at a stone shows the name of the arch
  solid:(x,y,z)=>near(x,z,LAND+10)&&A.solid(x,y,z)&&(site||=PLACES.sites.find(b=>b.t=='arch')),
  top:(x,z)=>near(x,z,LAND+10)?A.top(x,z):-999,
  columns:()=>near(cam.position.x,cam.position.z,140)?cols:none};
api.step=()=>{
  const p=cam.position,d=Math.hypot(p.x-X0,p.z-Z0);
  api.air=D.on&&!D.in&&d<60&&A.inRoom(D.p.x,D.p.y,D.p.z);
  if(!made){
    if(d>MAKE||menuUp)return;
    work||=make();
    const t0=performance.now(),ms=api.now?1e9:budget(d<130?9:4);
    while(performance.now()-t0<ms)if(work.next().done){made=true;work=null;dirtyShadow=true;break}
    if(!made)return
  }
  g.visible=d<SEEN;
  if(!g.visible)return;
  box.visible=Math.hypot(p.x-A.room.x,p.y-A.room.y,p.z-A.room.z)<60*closer();
  if(api.air&&!told){
    told=true;
    say('A pocket of air. Somebody used to paint here')
  }
};
return api
})();
