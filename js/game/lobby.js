/* ---------- The living main menu ----------
   Behind the main menu lies a real place of the game: the finished city with Poseidon, seen from one spot. The city itself is two
   very sharp pictures of it, at sunset and at night, and a third that says how far away every dot is. So it costs next to nothing to
   draw, and still the camera can drift, light beams stop at the towers, and what moves (the train, turbines, a sub, the whale,
   dolphins, fish and jellyfish, the game's own models) goes behind and in front of the buildings where it should.
   The pictures are art/menu-*.js, taken in the game before its final image steps (docs/systems.md, The living menu).
   LOBBY.load() fetches them once the menu is up, so loading never waits for them. LOBBY.frame(dt) draws the menu and returns true,
   or false when the ordinary picture should stay: still loading, no main menu on the screen, or a computer that finds this too much. */
const LOBBY=(()=>{
const EYE=new T.Vector3(-74,15.5,80),LOOK=new T.Vector3(-66,19,0),TAN=Math.tan(34*PI/180),WIDE=16/9;
const EDGE=.945; // how much of the picture shows. The rest is room for the camera to drift
const NIGHTFALL=[2,17]; // the seconds in which the evening turns into night
const pics={},ask={};
let state=0,set=null,on=false,t=0,slow=0,quit=false,big=false,keep=null;
const still=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---- fetching the pictures ---- as scripts, because the Windows app may not read other files into the graphics card */
function got(name,data){
  const i=new Image;
  i.src='data:image/webp;base64,'+data;
  i.decode().then(()=>createImageBitmap(i,{imageOrientation:'flipY',premultiplyAlpha:'none',colorSpaceConversion:'none'})).then(b=>ask[name]?.(b),giveUp)
}
const fetchPic=name=>new Promise((ok,no)=>{
  ask[name]=ok;
  const s=document.createElement('script');
  s.src=`art/menu-${name}.js`;
  s.async=true;
  s.onerror=no;
  s.onload=()=>s.remove();
  document.head.append(s)
});
// the still picture instead, from now on
function giveUp(){
  quit=true;
  document.documentElement.classList.remove('lively');
  bootStill()
}
async function load(){
  if(state||!document.documentElement.classList.contains('notes'))return;
  if(quit||still())return giveUp();
  state=1;
  try{
    big=!coarse&&level<3&&gl.capabilities.maxTextureSize>=4096&&innerWidth*Math.min(2,devicePixelRatio||1)>1500;
    const L=['far',...['dusk','night'].map(n=>n+(big?'-big':''))],B=await Promise.all(L.map(fetchPic));
    ['far','dusk','night'].forEach((n,i)=>{
      const x=pics[n]=new T.Texture(B[i]);
      x.flipY=false;
      x.generateMipmaps=n!='far';
      x.minFilter=n=='far'?T.NearestFilter:T.LinearMipmapLinearFilter;
      x.magFilter=n=='far'?T.NearestFilter:T.LinearFilter;
      x.anisotropy=1;
      x.needsUpdate=true
    });
    make();
    // prepare its effects in the background, then hand over the pictures one at a time, so nothing stutters
    for(const o of[...set.sc.children])if(!o.isLight)fx.warm(o);
    for(let n=0;n<80&&gl.info.programs.some(p=>!p.isReady());n++)await new Promise(r=>setTimeout(r,60));
    for(const n in pics){
      gl.initTexture(pics[n]);
      pics[n].image.close?.();
      await new Promise(r=>setTimeout(r,60))
    }
    state=2
  }catch(e){
    giveUp();
    console.warn('The menu stays a still picture: '+(e&&e.message||e.type))
  }
}

/* ---- the city ---- a sheet in front of everything that puts every dot at its real distance.
   For each dot of the screen it walks from near to far, until it meets the first thing the pictures have there. */
const view={uCut:{value:new T.Vector4(0,0,1,1)},uOff:{value:new T.Vector3},uK:{value:0},uNF:{value:new T.Vector2(.5,600)}};
const sheet=()=>new T.ShaderMaterial({
  depthFunc:T.AlwaysDepth,
  defines:{STEPS:big?26:14},
  uniforms:{...view,uT:U.uT,far:{value:pics.far},dusk:{value:pics.dusk},night:{value:pics.night}},
  vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`varying vec2 v;
uniform sampler2D far,dusk,night;uniform vec4 uCut;uniform vec3 uOff;uniform vec2 uNF;uniform float uK,uT;
const vec2 F=vec2(${(TAN*WIDE).toFixed(5)},${TAN.toFixed(5)});
float near(vec2 p){return textureLod(far,p,0.).r*.07;} // one over the distance
float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
vec3 open(vec3 c){c=2.*pow(c,vec3(2.2));return c/max(1.-.5*c,.03);}
void main(){
  vec2 p=uCut.xy+v*uCut.zw,s=(p*2.-1.)*F,go=(s*uOff.z+uOff.xy)/F*.5,gx=dFdx(p),gy=dFdy(p);
  float q=.07,dq=.07/float(STEPS),lo=0.,hi;
  for(int i=0;i<STEPS;i++){if(near(p+go*q)>=q)break;q-=dq;}
  hi=min(.07,q+dq);lo=max(q,0.);
  for(int i=0;i<5;i++){float m=(lo+hi)*.5;if(near(p+go*m)>=m)lo=m;else hi=m;}
  vec2 w=p+go*lo;
  // the kelp on the left sways, more the higher up
  float a=(1.-smoothstep(.1,.2,w.x))*smoothstep(.12,.5,w.y);
  w.x+=a*(.0021*sin(uT*.8+w.y*5.+w.x*22.)+.001*sin(uT*1.7+w.x*60.));
  vec3 A=open(textureGrad(dusk,w,gx,gy).rgb),B=open(textureGrad(night,w,gx,gy).rgb);
  // as it gets dark the lights come on here and there, not all at once
  float lum=dot(B-A*.35,vec3(.3,.5,.2)),mine=h1(floor(w*vec2(46.,30.))),
    lit=smoothstep(mine*.62+.12,mine*.62+.3,uK);
  vec3 c=mix(A,B,mix(uK,lit,smoothstep(.12,.3,lum)));
  // light runs along the bright blue lines
  float neon=smoothstep(.35,.9,min(c.g,c.b)-c.r*.9);
  c*=1.+neon*(.1+.5*pow(.5+.5*sin(w.x*34.+w.y*9.-uT*1.3),6.));
  // the red lamps on the towers and turbines blink
  float red=smoothstep(.12,.5,c.r-max(c.g,c.b)*1.9)*step(.42,w.y)*smoothstep(.62,.7,w.y+step(w.x,.4)*.2);
  c*=1.+red*(.9*pow(.5+.5*sin(uT*2.1+floor(w.x*9.)*2.),4.)-.3);
  gl_FragColor=vec4(c,1.);
  float z=1./max(lo,.0045)+uOff.z;z*=1.006; // a little further, or a train would sink into its own track
  gl_FragDepth=clamp((1./uNF.x-1./z)/(1./uNF.x-1./uNF.y),0.,1.);
}`});

/* ---- what lives in it ---- */
const way=P=>{const c=new T.CatmullRomCurve3(P.map(a=>new T.Vector3(...a)),false,'centripetal');c.len=c.getLength();return c};
// the monorail of the finished city, from the big station round the front to behind Poseidon
const RAIL=way([[-4.1,9.4,37.5],[-4.1,9.4,45.5],[-4.1,9.4,53.5],[-4.8,9.4,61.5],[-8.4,9.4,68.5],[-15.3,9.4,72.5],[-23.3,9.3,73.1],[-31.2,9.3,71.8],[-39,9.2,69.9],[-46.8,9.1,68.1],[-54.6,9,66.3],
  [-62.4,8.8,64.4],[-69.9,8.7,61.6],[-76.1,8.6,56.6],[-79.8,8.5,49.6],[-81.6,8.4,41.7],[-82.7,8.3,33.8],[-83.9,8.2,25.9],[-85,8.1,17.9],[-86.1,8,10],[-86.4,7.9,2],
  [-84.6,7.8,-5.8],[-80.8,7.7,-12.8],[-75.1,7.6,-18.4],[-67.7,7.5,-21.4],[-59.7,7.4,-22],[-51.7,7.3,-22],[-43.6,7.2,-22.2],[-35.6,7.1,-22.4],[-27.6,7,-22.7]]);
const MILLS=[[-96,2.43,-14],[-98,2.31,6],[-96,2.78,26],[-52,-.75,-36],[-34,.54,-40]];
const WHALEWAY=way([[70,24,-70],[34,31,-34],[2,35,-6],[-26,34,16],[-54,31.5,33],[-86,31,30],[-124,32,4],[-190,30,-60]]);
const DOLPHINS=way([[-14,21,38],[-38,24,46],[-60,21,53],[-78,18.5,54],[-94,20,46],[-120,26,18],[-150,30,-30]]);
const SUBWAY=[
  way([[-58,17,92],[-64,15.6,74],[-73,15,58],[-86,17,42],[-103,22,14],[-112,28,-30],[-100,34,-90]]),
  way([[-150,20,-60],[-112,20,-14],[-90,18.5,26],[-74,19,48],[-55,20.5,60],[-34,24,74],[-10,27,100]])
];
const TAXIS=[way([[60,27,14],[12,25,26],[-26,26,32],[-52,27,34],[-76,25,26],[-96,24,-6],[-100,24,-60]]),way([[-130,30,-50],[-70,29,-16],[-40,34,2],[0,30,14],[40,24,10],[90,20,0]])];
const at=new T.Vector3,to=new T.Vector3,M4=new T.Matrix4,eu=new T.Euler(0,0,0,'YXZ'),qt=new T.Quaternion,sz3=new T.Vector3;
const HERDS=(m,n,name)=>{
  const g=m.geometry.clone(),i=new T.InstancedMesh(g,m.material,n);
  const a=new T.InstancedBufferAttribute(new Float32Array(n*3),3);
  a.setUsage(T.DynamicDrawUsage);
  g.setAttribute(name,a);
  i.frustumCulled=false;
  i.renderOrder=m.renderOrder;
  i.castShadow=i.receiveShadow=false;
  i.wave=a;
  return i
};
// along a way: at u (0 to 1), looking where it goes. Returns the lean of the turn
function along(c,u,dir=1){
  c.getPointAt(clamp(u,0,1),at);
  c.getTangentAt(clamp(u,0,1),to).multiplyScalar(dir);
  return at
}
const yawOf=v=>Math.atan2(v.x,v.z),pitOf=v=>-Math.asin(clamp(v.y,-1,1));

function make(){
  const sc=new T.Scene,L={sc};
  sc.environment=scene.environment;
  sc.fog=new T.FogExp2(0,.0074);
  // the same number and kind of lights as the sea, so every effect that is already prepared works here too
  scene.traverse(l=>{
    if(!l.isLight)return;
    const q=l.clone(false);
    q.intensity=0;
    sc.add(q);
    if(q.target)sc.add(q.target);
    if(l==hemi)L.hemi=q;
    if(l==sun)L.sun=q
  });
  L.sheet=new T.Mesh(new T.PlaneGeometry(2,2),sheet());
  L.sheet.frustumCulled=false;
  L.sheet.renderOrder=-1000;
  sc.add(L.sheet);
  const calm=g=>{g.traverse(o=>{o.castShadow=o.receiveShadow=false});sc.add(g);return g};
  L.train=['trainNose','trainMid','trainNose'].map(n=>calm(vehicle(n)));
  L.cars=L.train.map((g,i)=>({g,kind:i==1?'mid':'nose',no:RIDERS.before(i)}));
  // only the propellers: the towers under them are in the picture
  L.mills=MILLS.flatMap((p,i)=>{
    const g=model('turbine'),R=g.children.filter(c=>c.type=='Group');
    for(const c of[...g.children])if(!R.includes(c))g.remove(c);
    g.position.set(...p);
    g.rotation.y=.8;
    calm(g);
    R.forEach((r,j)=>{r.turn=(j?-1:1)*(.8+.13*i);r.rotation.z=i+j});
    return R
  });
  L.whale=HERDS(WHALE.im,2,'wv');
  sc.add(L.whale);
  L.pod=HERDS(SWIMMERS.pod.near,4,'wv');
  sc.add(L.pod);
  const few=coarse||level>1;
  L.fish=[[0,34,[-57,27,13],17,.11],[2,few?0:26,[-30,31,8],15,-.09],[1,few?0:22,[-92,14,52],7,.13]].filter(a=>a[1]).map(([k,n,c,R,sp])=>{
    const im=HERDS(schools[k].im,n,'fi');
    sc.add(im);
    return{im,n,c,R,sp,L:Array.from({length:n},(_,i)=>({a:-i*.026-hash(i,3)*.12,r:(hash(i,5)-.5)*4.2,y:(hash(i,9)-.5)*3.4,s:.75+hash(i,2)*.45,p:hash(i,7)*6}))}
  });
  L.jelly=HERDS(jelly,few?4:7,'jw');
  L.bells=[[-97,19,48,1.15,'#8ff5e8'],[-88,30,30,1.3,'#c9a7ff'],[-63,27,50,.8,'#ffb0dd'],[-40,30,40,1.2,'#8ff5e8'],[-104,27,16,1.4,'#ffc9a0'],[-24,33,24,1.3,'#a8ffca'],[-70,38,10,1.5,'#8fd8ff']]
    .slice(0,L.jelly.count).map(([x,y,z,s,c],i)=>{L.jelly.setColorAt(i,new T.Color(c));return{x,y,z,s,o:i*2.4}});
  sc.add(L.jelly);
  L.taxis=few?[]:TAXIS.map((w,i)=>({g:calm(vehicle('taxi')),w,v:7+i,s:i*70,wait:0}));
  // the player's own subs, built a while after the menu is up
  L.sub=null;
  L.subNo=1;
  L.act={whale:4,pod:19,sub:5};
  L.runs={};
  L.s=214;
  L.wait=0;
  L.v=0;
  L.dir=-1;
  set=L
}
function herd(im,i,p,yaw,pit,roll,s,a,b,c){
  eu.set(pit,yaw,roll);
  im.setMatrixAt(i,M4.compose(p,qt.setFromEuler(eu),sz3.setScalar(s)));
  im.wave.setXYZ(i,a%(4*PI),b,c)
}
const sent=im=>{im.instanceMatrix.needsUpdate=im.wave.needsUpdate=true};
// something that comes by now and then: how far along it is in metres, or -1 while it is away
function visit(name,len,pace,rest,dt){
  const A=set.act,Q=set.runs;
  if(Q[name]===undefined){
    if((A[name]-=dt)>0)return-1;
    Q[name]=0
  }
  Q[name]+=pace*dt;
  if(Q[name]<len)return Q[name];
  delete Q[name];
  A[name]=rest;
  return-1
}
function live(dt){
  const L=set,T0=t,few=coarse||level>2;
  // the train: from behind Poseidon round the front and out on the right, a pause, and back
  {
    const c=RAIL,GAP=5.15,want=L.wait>0?0:10;
    L.wait-=dt;
    L.v+=clamp(want-L.v,-6*dt,2.5*dt);
    L.s+=L.dir*L.v*dt;
    if(L.dir<0&&L.s<8||L.dir>0&&L.s>c.len-8){L.dir*=-1;L.v=0;L.wait=7}
    L.train.forEach((g,i)=>{
      along(c,(L.s+(1-i)*GAP)/c.len);
      g.position.copy(at);
      g.position.y+=.2;
      if(i==2)to.negate();
      g.lookAt(to.add(g.position))
    })
  }
  RIDERS.show(L.cars,dt,T0,...(few?[]:[90,32]));
  for(const r of L.mills)r.rotation.z+=r.turn*dt;
  // the whale and her calf, over the domes and off behind Poseidon
  {
    const d=visit('whale',WHALEWAY.len,5.2,38,dt),im=L.whale;
    im.visible=d>=0;
    if(d>=0){
      along(WHALEWAY,d/WHALEWAY.len);
      at.y+=Math.sin(T0*.31)*.8;
      herd(im,0,at,yawOf(to),pitOf(to),-.05,1.25,T0*1.05,.95,.05);
      const y=yawOf(to);
      at.x+=Math.cos(y)*6-to.x*3;
      at.z-=Math.sin(y)*6+to.z*3;
      at.y+=1.5;
      herd(im,1,at,y+.04*Math.sin(T0*.4),pitOf(to),.05,.56,T0*1.75+2,1,.05);
      sent(im)
    }
  }
  // dolphins, one of them rolls over in the middle
  {
    const n=L.pod.count,d=visit('pod',DOLPHINS.len+16,8.5,44,dt),im=L.pod;
    im.visible=d>=0;
    if(d>=0){
      for(let i=0;i<n;i++){
        const e=d-i*3.4;
        along(DOLPHINS,e/DOLPHINS.len);
        if(e<0||e>DOLPHINS.len)at.y=-500;
        const y=yawOf(to),k=i==1?clamp((e-46)/15,0,1):0,o=(i%2?1:-1)*(1+.3*i);
        at.x+=Math.cos(y)*o;
        at.z-=Math.sin(y)*o;
        at.y+=Math.sin(e*.19+i*1.3)*1.1+(i%3-1)*.7;
        herd(im,i,at,y,pitOf(to)-Math.cos(e*.19+i*1.3)*.2,k*k*(3-2*k)*2*PI,1.05-.09*i,T0*8.5+i*1.9,.95,0)
      }
      sent(im)
    }
  }
  for(const S of L.fish){
    S.L.forEach((f,i)=>{
      const a=T0*S.sp+(S.sp>0?f.a:-f.a)*17/S.R*3,R=S.R+f.r+Math.sin(T0*.3+f.p)*.5;
      at.set(S.c[0]+Math.sin(a)*R,S.c[1]+f.y+Math.sin(T0*.21+a*2)*1.6,S.c[2]+Math.cos(a)*R);
      herd(S.im,i,at,a+(S.sp>0?PI/2:-PI/2),0,0,f.s,T0*6.5+f.p,.5,.1)
    });
    sent(S.im)
  }
  {
    const im=L.jelly;
    L.bells.forEach((j,i)=>{
      const p=(T0/(1.3+j.s*.8)+j.o)%1,k=T0*.05+j.o;
      at.set(j.x+Math.sin(k)*4,j.y+Math.sin(T0*.11+j.o)*2.2+.16*Math.sin(p*2*PI-1),j.z+Math.cos(k*.8)*4);
      eu.set(.22*Math.sin(T0*.13+j.o),T0*.04+j.o,.26*Math.cos(k));
      im.setMatrixAt(i,M4.compose(at,qt.setFromEuler(eu),sz3.setScalar(j.s)));
      im.wave.setXYZ(i,p,.2*Math.sin(T0*.2+j.o),-.2*Math.cos(k))
    });
    sent(im)
  }
  for(const x of L.taxis){
    if((x.wait-=dt)>0){x.g.visible=false;continue}
    x.s+=x.v*dt;
    if(x.s>x.w.len){x.s=0;x.wait=9}
    along(x.w,x.s/x.w.len);
    x.g.visible=true;
    x.g.position.copy(at);
    x.g.position.y+=Math.sin(T0*.7+x.v)*.25;
    x.g.rotation.set(pitOf(to),yawOf(to),0,'YXZ')
  }
  sail(dt)
}
// one of the player's subs, by turns away into the city and out of it toward you
let roll=0,yaw=0;
function sail(dt){
  const L=set;
  if(coarse||level>2)return;
  if(!L.sub){
    if(L.act.sub>.4){L.act.sub-=dt;return}
    L.sub=PLAYERSUB.assemble(SUBS[1].d,k=>build(bakeKit(k)),{small:true});
    L.sub.g.traverse(o=>{o.castShadow=o.receiveShadow=false});
    L.sub.g.visible=false;
    L.sc.add(L.sub.g);
    fx.warm(L.sub.g);
    L.act.sub=1.2;
    return
  }
  const c=SUBWAY[L.subNo%2],d=visit('sub',c.len,9.5,24,dt),m=L.sub;
  if(d<0){
    if(m.g.visible)L.subNo++;
    m.g.visible=false;
    return
  }
  along(c,d/c.len);
  const y=yawOf(to),turn=m.g.visible?angle(y-yaw)/dt:0;
  yaw=y;
  roll=m.g.visible?mix(roll,clamp(-turn*.9,-.45,.45),1-Math.exp(-dt*2)):0;
  m.g.visible=true;
  m.place({p:at,yaw,pitch:-pitOf(to),roll});
  m.beam.value=.06+.14*view.uK.value;
  m.sheen.value=mix(1,.3,view.uK.value);
  m.update(U.uT.value,dt,{batt:.93,air:.98,speed:9.5,thr:1,turn:clamp(turn,-1,1),rise:0,depth:40,floor:12,heading:yaw,pitch:0,roll,x:at.x,y:at.y,z:at.z,ground:()=>2,marks:[],lights:true,still:true},false)
}

/* ---- the camera ---- it only drifts by itself. It leaned toward the mouse at first, which Tyler didn't want (Dec 28 2026) */
const off=new T.Vector3;
function look(dt){
  const a=innerWidth/innerHeight;
  // the part of the picture that fits this window. A tall one shows Poseidon and the first tower
  let w=EDGE,h=EDGE;
  if(a<WIDE)w*=a/WIDE;else h*=WIDE/a;
  const x=clamp(.5+(.47-.5)*ss(WIDE,.6,a)-w/2,.5-EDGE/2,.5+EDGE/2-w),y=.5-h/2;
  view.uCut.value.set(x,y,w,h);
  const drift=ss(0,6,t);
  off.set((.85*Math.sin(t*.075))*drift,(.3*Math.sin(t*.053))*drift,(-.45+.45*Math.cos(t*.041))*drift);
  // how far the camera went, in its own directions: right, up, back
  view.uOff.value.set(off.x,off.y,off.z);
  cam.position.copy(EYE);
  cam.lookAt(LOOK);
  cam.position.add(off.applyQuaternion(cam.quaternion));
  cam.near=.5;
  cam.far=600;
  const n=cam.near,l=(x*2-1)*TAN*WIDE*n,r=((x+w)*2-1)*TAN*WIDE*n,b=(y*2-1)*TAN*n,u=((y+h)*2-1)*TAN*n;
  cam.fov=2*Math.atan(TAN*h)*180/PI;
  cam.aspect=a;
  cam.projectionMatrix.makePerspective(l,r,u,b,n,cam.far,cam.coordinateSystem);
  cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
  cam.updateMatrixWorld();
  mHalo.uniforms.px.value=innerHeight*gl.getPixelRatio()/(2*TAN*h)
}
// the colors of the water at this hour, from the same place as the game's own
function hour(){
  const was=[city.time,jump];
  city.time=mix(SUNSET,.93,view.uK.value);
  jump=null;
  light(0);
  [city.time,jump]=was;
  set.sc.fog.color.copy(scene.fog.color);
  for(const[a,b]of[[set.hemi,hemi],[set.sun,sun]]){
    a.color.copy(b.color);
    a.intensity=b.intensity*1.5; // what moves is lit a little better, so it stands out against the dark water
    if(a.groundColor)a.groundColor.copy(b.groundColor)
  }
  set.sun.position.set(EYE.x+42,110,EYE.z+26);
  set.sun.target.position.set(EYE.x,0,EYE.z);
  jelly.material.uniforms.fd.value=set.sc.fog.density
}

function enter(){
  on=true;
  t=slow=0;
  keep={of:fx.of,ao:fx.aoOn};
  fx.ao(0); // the pictures have their soft shading already
  fx.of=set.sc;
  set.sc.add(specks);
  document.documentElement.classList.add('alive','lively')
}
function leave(){
  on=false;
  document.documentElement.classList.remove('alive');
  if(fx.of==set.sc)fx.of=INTRO.on?keep.of:null; // the opening has a scene of its own too
  scene.add(specks);
  fx.ao(keep.ao);
  size();
  shR=0;
  dirtyShadow=true
}
// every frame, from frame() in main.js
function frame(raw){
  const want=state==2&&!quit&&menuUp&&!document.hidden;
  if(want!=on)want?enter():leave();
  if(!on)return false;
  const dt=Math.min(raw,.05);
  // a computer that can't keep up gets the still picture back
  slow=clamp(slow+(raw>.045&&raw<1?raw:-raw*2),0,4);
  if(slow>=4){
    leave();
    giveUp();
    return false
  }
  draw(dt);
  return true
}
function draw(dt){
  t+=dt;
  U.uT.value+=dt;
  view.uK.value=ss(...NIGHTFALL,t);
  // borrowed from the game for this one picture and given back right after it. A game sets its own while the menu is still up:
  // the menu once put its old ones back over them, and everything within half a metre of your eyes was cut off, arms included
  const{near,far}=cam,room=U.uRoom.value,home=U.uHome.value,fade=[U.uFade.value.x,U.uFade.value.y];
  U.uRoom.value=0;
  U.uHome.value=.6;
  U.uFade.value.set(.4,1.6);
  look(dt);
  hour();
  live(dt);
  specks.userData.step(U.uT.value,dt);
  fx.draw();
  cam.near=near;
  cam.far=far;
  U.uRoom.value=room;
  U.uHome.value=home;
  U.uFade.value.set(...fade);
  SOUND.update(dt,{on:false,out:false,dry:false,depth:40,speed:0,motor:false,day,region:'home',ring:1e9,cave:1e9,fall:0,wreck:1e9,buoy:1e9})
}
return{got,load,frame,draw,enter,leave,get on(){return on},get state(){return quit?'still':state},get t(){return t},set t(v){t=v},get set(){return set},view}
})();
