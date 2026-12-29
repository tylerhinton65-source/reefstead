/* ---------- Atlantis stays hidden until the Listening Ring reveals it ----------
   In a new game there is only a coral garden on the flat rock where the city will stand. Its beds lie in five bent arms, one for each
   note of the ring. Once Atlantis is next (TECH.target), the ring's tune does more than wake the ring: the whale answers, a pillar of
   light stands up over the garden, and the city rises through it. Played earlier, the tune only wakes the ring, as always.
   G.veil         1: this game still hides the city, 0: it was revealed. Not there: a game from before, where it always showed.
   ATLANTIS.hid   what everything else asks. True while the city is not there. Dev mode and the film camera always show it.
   VEIL.due()     the tune would reveal it now. VEIL.hear(): the tune was played (chimes.js). VEIL.step(dt,t) every frame.
   VEIL.show()    dev mode: go to the ring and watch it, as often as you like. It changes nothing in the game.
   The diver is carried from the ring to a seat over the edge of the chasm (drift), the sea goes dark (dusk) and the day comes back with the city.
   VEIL.no(x,z,r) why nothing can be built here, or ''. VEIL.T: seconds into the scene, below 0 before it starts. */
const VEIL=(()=>{
const A=ATLANTIS,P=A.PLAN,[X0,Z0]=P.at,TAU=PI*2,K=WILDS.kit;
const REACH=228;        // the city and its two outer rocks end here
const DEEP=112;         // how far below its place the city starts
const HEIGHT=86;        // its highest roof over its own ground
const ANSWER=9.6;       // seconds between the last note and the first light: the whale sings first
const WAIT=4;           // the light stands this long before the city moves, longer when the city is not made yet
const RISE=15,WAKE=10.5,LIT=9,END=22; // seconds: how long it rises, when its lamps start and how long they take, and the end of it all
const ring=PLACES.sites.find(b=>b.t=='ring'),site=A.site;
const far=(x,z)=>Math.hypot(x-X0,z-Z0);
let T0=0,heard=0,forced=false,last=null,seenAt=0;
const api={on:false,T:-1};

/* ---- the garden ---- the corals of oases.js, a square of the sea at a time */
const BEDS=[
  {big:['c_table','c_rose','c_stag','c_brain'],small:['anem','star'],c:['#ff8a5c','#ffb35c','#ff6f8a']},
  {big:['c_tree','c_pillars','c_rose','c_thicket'],small:['anem','glowg'],c:['#c58bff','#8f7bf0','#ff9fd8']},
  {big:['c_fan','c_thicket','c_table','c_tubes'],small:['frill','sea5'],c:['#58c8d8','#5fe0c0','#7fb0ff']},
  {big:['c_pillars','c_tubes','c_stag','c_brain'],small:['tubes','star'],c:['#ffd24d','#ffb14d','#e8f06a']},
  {big:['c_rose','c_fan','c_tree','c_table'],small:['frill','glowg'],c:['#ff6f8f','#ff9d8a','#ffd0e0']}
];
const SIZE={c_table:[1.2,3],c_rose:[.8,1.9],c_stag:[.7,1.4],c_brain:[.6,2.2],c_tree:[1.1,2.8],c_pillars:[1,2.2],c_thicket:[.9,1.7],c_tubes:[.9,1.9],c_fan:[1.1,2.4]};
const STEP=coarse?6.6:4.6;
// which arm this is, and how thick the corals stand here, 0 to 1
function arm(x,z){
  const d=far(x,z),w=(Math.atan2(x-X0,z-Z0)-P.ry)/TAU*5+d*.011+(noise(x*.03,z*.03)-.5)*.5,i=Math.floor(w),f=Math.abs(w-i-.5)*2;
  return[((i%5)+5)%5,ss(.78,.5,f)*ss(16,24,d)]
}
function garden(c){
  const G={},m=Math.floor(K.CELL/STEP);
  let sd=0;
  const rn=()=>K.hs(c.i*7+sd++,c.j*5+3,61),add=(kd,x,z,s,col,small)=>{
    const y=H(x,z),gx=(H(x+1,z)-H(x-1,z))/2,gz=(H(x,z+1)-H(x,z-1))/2;
    if(y<P.y-4||Math.abs(gx)+Math.abs(gz)>1.1)return;
    const f=small?.9:.35;
    (G[kd]||=[]).push({x,y:y-.05*s,z,s,s0:s,free:1,r:small?0:rn()*TAU,b:s*.6,rx:gz*f,rz:-gx*f,c:col})
  };
  for(let a=0;a<m;a++)for(let b=0;b<m;b++){
    const x=(c.i+(a+.15+.7*rn())/m)*K.CELL,z=(c.j+(b+.15+.7*rn())/m)*K.CELL,k=rn(),q=rn(),d=far(x,z);
    if(d>REACH)continue;
    const[i,thick]=arm(x,z),B=BEDS[i],col=B.c[Math.floor(rn()*3)],big=rn()<.62&&thick>.35;
    if(k>.1+.8*thick)continue;
    if(big){
      const kd=B.big[Math.floor(q*4)],[u,v]=SIZE[kd];
      add(kd,x,z,mix(u,v,rn()*rn()),col)
    }else add(B.small[q<.5?0:1],x,z,1.1+rn()*1.1,col,1)
  }
  // five trees of light stand round an open lawn in the middle, one for each note
  for(let n=0;n<5;n++){
    const w=P.ry+(n+.5)/5*TAU,x=X0+Math.sin(w)*15,z=Z0+Math.cos(w)*15;
    if(Math.floor(x/K.CELL)==c.i&&Math.floor(z/K.CELL)==c.j)add('lumen',x,z,2.5,BEDS[n].c[1])
  }
  OASES.plant(c,G,rn)
}
const dress=WILDS.dress;
WILDS.dress=c=>{
  dress(c);
  if(A.hid&&far(c.x,c.z)<REACH+K.CELL)garden(c)
};
// the corals go as the light runs out over them. at: how far it has come
function fold(at){
  WILDS.each(c=>{
    if(far(c.x,c.z)>at+K.CELL)return;
    for(const L of c.big){
      let some=false;
      for(const o of L.a){
        if(!o.free||!o.s)continue;
        const s=o.s0*ss(at-9,at,far(o.x,o.z));
        if(s<o.s-.001){o.s=s<.02?0:s;some=true}
      }
      if(some)K.place(L)
    }
  })
}

/* ---- the scene ---- a pillar of light, a ring of light that runs outward, and clouds of silt */
const g=new T.Group;
g.position.set(X0,P.y,Z0);
g.visible=false;
scene.add(g);
const beamLook=()=>{
  const m=RUINS.spare[1].clone();
  m.uniforms.uT=U.uT;
  m.uniforms.uDay=U.uDay;
  return m
};
const tube=(r0,r1,h)=>{
  const m=new T.Mesh(new T.CylinderGeometry(r1,r0,h,48,1,true).translate(0,h/2,0),beamLook());
  m.renderOrder=3;
  m.frustumCulled=false;
  g.add(m);
  return m
};
const pillar=[tube(4,8,98),tube(11,24,92)],hoop=tube(1,1,1);
const N=coarse?260:900,uS={uT:{value:0},uNow:U.uT,uAge:{value:0},uDay:U.uDay,uK:{value:0},px:mHalo.uniforms.px,...T.UniformsUtils.clone(T.UniformsLib.fog)};
const mSilt=new T.ShaderMaterial({
  fog:true,transparent:true,depthWrite:false,uniforms:uS,
  vertexShader:`attribute vec4 a;uniform float uAge,uK,px;varying float vA;varying vec2 vS;
  #include <fog_pars_vertex>
  void main(){
    // a: when it first comes up, how long it lives, how big, its own number
    float t=uAge-a.x,n=max(0.,floor(t/a.y)),f=clamp(t/a.y-n,0.,1.);
    vec3 p=position;p.xz*=1.+.10*f;
    p.y+=f*(7.+13.*fract(a.w*7.3))+sin(uAge*.7+a.w*40.)*.8;
    vA=step(0.,t)*smoothstep(0.,.18,f)*pow(1.-f,1.4)*uK;vS=vec2(a.w,f);
    vec4 mvPosition=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mvPosition;
    gl_PointSize=min(900.,a.z*(.5+.9*f)*px/max(1.,-mvPosition.z));
    vA*=smoothstep(3.,16.,-mvPosition.z);
  #include <fog_vertex>
  }`,
  fragmentShader:`uniform float uDay;varying float vA;varying vec2 vS;
  #include <fog_pars_fragment>
  float hh(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
  float nn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1.,0.)),f.x),mix(hh(i+vec2(0.,1.)),hh(i+vec2(1.,1.)),f.x),f.y);}
  void main(){
    vec2 q=gl_PointCoord-.5;float r=length(q)*2.;
    float c=nn(q*5.+vS.x*37.+vS.y*.8)*.65+nn(q*11.-vS.x*19.)*.35,d=smoothstep(1.,.15,r+(c-.5)*.7);
    float al=d*vA*.5;if(al<.004)discard;
    vec3 col=mix(vec3(.55,.62,.58),vec3(.86,.80,.64),c*.8+.35*(1.-gl_PointCoord.y));
    gl_FragColor=vec4(col*mix(.16,.62,uDay),al);
    #include <colorspace_fragment>
    #include <fog_fragment>
  }`
});
// how far the ring of light has run, by the time the scene has taken
const reach=t=>mix(6,REACH+14,ss(1.2,WAIT+5.5,t)*.6+.4*clamp((t-1.2)/(WAIT+4.3),0,1));
{
  const p=[],a=[];
  for(let i=0;i<N;i++){
    const w=R()*TAU,r=6+Math.sqrt(R())*(i%3?150:205),x=Math.sin(w)*r,z=Math.cos(w)*r;
    let t=1.2;
    while(reach(t)<r&&t<12)t+=.2;
    p.push(x,Math.max(-6,H(X0+x,Z0+z)-P.y)+1,z);
    a.push(t+R()*2.5,5+R()*4,14+R()*20,R())
  }
  const q=new T.BufferGeometry;
  q.setAttribute('position',new T.Float32BufferAttribute(p,3));
  q.setAttribute('a',new T.Float32BufferAttribute(a,4));
  const m=new T.Points(q,mSilt);
  m.frustumCulled=false;
  m.renderOrder=2;
  g.add(m)
}
api.spare=[mSilt];

/* ---- hidden or not ---- */
const hidden=()=>!!G.veil&&!G.dev&&!FILM.on;
function set(v){
  A.hid=v;
  A.clear=v?0:1;
  AROUND.forget();
  WILDS.renew(X0,Z0,REACH);
  if(WILDS.repaint)WILDS.repaint()
}
function stop(){
  api.on=forced=false;
  api.T=-1;
  T0=heard=0;
  g.visible=false;
  RUINS.sink=0;
  RUINS.wake=null;
  RUINS.rising=false
}
api.due=()=>A.hid&&!api.on&&TECH.target()=='atlantis';
api.hear=()=>{
  if(!api.due()||heard>0)return false;
  heard=ANSWER;
  return true
};
api.no=(x,z,r=0)=>A.hid&&far(x,z)<REACH+4+r?'The ground hums here, as if something sleeps under it. Better leave it be':'';
// in the scene the goal line has better things to say
api.goal=()=>api.on?['Something is rising out of the sand',0]:null;
api.near=()=>Math.hypot(ring.x-D.p.x,ring.z-D.p.z)<70;
api.where=()=>({x:ring.x,z:ring.z});
/* Games from before the garden: one that is played with tech packs and has never been near the city or the ring gets the secret too.
   Everybody else keeps the city they know. */
function first(s){
  if(!s.story||!(s.tree>1))return undefined;
  const p=s.pl&&s.pl.seen||[],got=s.lt&&s.lt.got||[],w=s.wl&&s.wl.seen||[];
  if(p.includes('atlantis')||p.includes('ring')||got.some(k=>/^atlantis/.test(k)))return 0;
  return w.some(k=>{const[i,j]=String(k).split(',');return far((+i+.5)*K.CELL,(+j+.5)*K.CELL)<330})?0:1
}
api.load=s=>{
  stop();
  G.veil=s.veil??first(s);
  A.hid=null // step sets it
};
api.dump=()=>G.veil==null?{}:{veil:G.veil?1:0};

function begin(){
  api.on=true;
  A.hid=true;
  T0=0;
  api.T=0;
  last=null;
  ferry=0;
  RUINS.wake=0;
  RUINS.sink=DEEP;
  g.visible=true;
  if(!FILM.on)say(forced?'Watch the garden':'Look! Something is happening out there')
}
// the diver turns toward the light, unless the player looks round by hand
function look(dt){
  if(!D.on||D.sub||D.in||FILM.on||T0>TO)return;
  if(last==='own'||last!=null&&Math.abs(D.yaw-last)+Math.abs(D.pit-seenAt)>1e-4){last='own';return}
  const a=angle(Math.atan2(D.p.x-X0,D.p.z-Z0)-D.yaw),k=Math.min(1,dt*1.7)*ss(0,.8,T0);
  D.yaw+=a*k;
  D.pit+=(-.05-D.pit)*k;
  last=D.yaw;
  seenAt=D.pit
}
/* The current takes the diver along from the ring to a front seat over the edge of the chasm. Any swimming of your own lets go of it.
   In a sub, or far from the ring, you just watch from where you are. */
const SEAT=234,FROM=1.6,TO=WAIT+7; // metres from the middle of the city, and the seconds it takes you
const seat=new T.Vector3,start=new T.Vector3;
const KEYS=['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'];
const swims=()=>D.cruise||Math.abs(D.jx)+Math.abs(D.jy)>.3||KEYS.some(k=>keys[k]);
let own=0; // seconds of swimming
let ferry=0; // 0: not yet, 1: on the way, 2: over
function drift(dt){
  if(ferry==2||T0<FROM)return;
  if(!ferry){
    const d=far(D.p.x,D.p.z);
    if(!D.on||D.sub||D.in||D.dry||FILM.on||d<SEAT+20||d>430){ferry=2;return}
    ferry=1;
    start.copy(D.p);
    seat.set(X0+(D.p.x-X0)/d*SEAT,P.y+30,Z0+(D.p.z-Z0)/d*SEAT);
    say('A warm current takes you along')
  }
  const u=clamp((T0-FROM)/(TO-FROM),0,1),k=u*u*(3-2*u);
  own=swims()?own+dt:0;
  if(D.sub||D.in||FILM.on||own>.35||u==1){ferry=2;return}
  D.p.lerpVectors(start,seat,k);
  // up first, then across, so nothing is in the way
  D.p.y=mix(start.y,seat.y,ss(0,.3,u));
  D.p.y=Math.max(D.p.y,H(D.p.x,D.p.z)+4);
  D.v.set(0,0,0)
}
/* The sea goes dark, so that its lights show, and the day comes back with the city. Everything here is worked out anew each frame. */
function dusk(){
  const k=ss(.3,3.4,T0)*(1-ss(WAIT+WAKE+3,WAIT+END-1,T0));
  api.dim=k;
  for(const c of[scene.fog.color,U.uFog.value,U.uTop.value,U.uDeep.value])c.multiplyScalar(1-.66*k);
  sun.intensity*=1-.72*k;
  hemi.intensity*=1-.5*k;
  U.uSun.value*=1-.7*k;
  U.uDay.value*=1-.75*k;
  U.uGlow.value*=1+.9*k;
  scene.fog.density*=1-.3*ss(.3,3.4,T0)*(1-ss(WAIT+END-2,WAIT+END,T0))
}
// whoever is over the garden is carried up, so nobody ends up inside a wall
function carry(dt){
  if(T0<1.5)return;
  const top=P.y-RUINS.sink+HEIGHT+5,up=p=>{if(far(p.x,p.z)<REACH&&p.y<top)p.y=Math.min(top,p.y+dt*Math.max(5,(top-p.y)*.6))};
  if(D.on&&!D.in&&!D.sub)up(D.p);
  for(const e of fleet)up(e.s.p)
}
function finish(){
  const play=forced;
  stop();
  set(hidden());
  if(!play)save()
}
api.step=(dt,t)=>{
  if(!api.on&&A.hid!==hidden())set(hidden());
  // get the city ready in good time, well before the last note
  RUINS.due=api.on||heard>0||api.due();
  if(heard>0&&(heard-=dt)<=0){
    heard=0;
    // sea lions playing in front of your eyes would be in the way
    SEALIFE.leave(WAIT+END+4);
    begin()
  }
  if(!api.on)return;
  const ready=RUINS.ready;
  if(T0<WAIT||ready){
    if(T0<WAIT&&T0+dt>=WAIT&&ready){
      SOUND.rise();
      RUINS.rising=true;
      // from here on it is found, whatever happens
      if(!forced){G.veil=0;save()}
    }
    T0=T0+dt>=WAIT&&!ready?WAIT-.001:T0+dt
  }
  api.T=T0;
  const u=clamp((T0-WAIT)/RISE,0,1),up=u*u*u*(u*(6*u-15)+10);
  RUINS.sink=DEEP*(1-up);
  RUINS.wake=clamp((T0-WAIT-WAKE)/LIT,0,1);
  A.clear=ss(.4,4,T0);
  const at=reach(T0),gone=ss(WAIT+RISE*.78,WAIT+RISE+1,T0);
  // when the last lamps come on, the light runs out over the city once more
  const E=T0-WAIT-WAKE-LIT+2,flare=ss(0,.5,E)*ss(4.5,.8,E);
  fold(at);
  pillar.forEach((m,i)=>{
    m.scale.y=.05+.95*ss(0,1.6,T0);
    m.material.uniforms.k.value=(i?1.1:2.1)*(ss(0,1.2,T0)*(1-gone)+.8*flare);
    m.material.uniforms.fd.value=scene.fog.density*.7
  });
  const w=E>0?6+E*62:at;
  hoop.position.y=E>0?12:0;
  hoop.scale.set(w,16,w);
  hoop.material.uniforms.k.value=2.4*ss(1.2,2,T0)*ss(REACH+13,REACH*.7,w);
  hoop.material.uniforms.fd.value=scene.fog.density*.7;
  uS.uAge.value=T0;
  uS.uK.value=ss(1.2,3,T0)*(1-ss(WAIT+RISE-1,WAIT+END-3,T0));
  drift(dt);
  look(dt);
  carry(dt);
  dusk();
  // the city gets its name when its lamps come on
  if(!forced&&!FILM.on&&!site.seen&&T0>WAIT+WAKE+3){
    site.seen=true;
    placeCard({place:site})
  }
  if(T0>WAIT+END)finish()
};
/* Dev mode: the big moment again, seen from the ring. */
api.show=()=>{
  const a=Math.atan2(X0-ring.x,Z0-ring.z),x=ring.x+Math.sin(a)*24,z=ring.z+Math.cos(a)*24;
  stop();
  forced=true;
  SEALIFE.leave(WAIT+END+4);
  api.on=true;
  set(true);
  D.p.set(x,Math.max(ring.y+15,H(x,z)+9),z);
  D.v.set(0,0,0);
  D.yaw=a+PI;
  D.pit=.06;
  for(let i=0;i<40;i++)WILDS.update(1/60,0,D.p,{on:true,yaw:D.yaw,fast:true});
  begin()
};
return api
})();
