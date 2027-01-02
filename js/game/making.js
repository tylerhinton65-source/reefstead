/* ---------- Making gear: the exploded view ----------
   One global: MAKING. Tyler, Dec 30 2026: "make our constructor really cool, subnautica uses lasers", and of this idea: "maybe it can have
   some cool lights or something too, have fun with it!"
   The plate of the workbench lights up and draws every part of the thing in the air, in lines of light, pulled apart like in a plan. Beams
   make the parts real one after the other, then they click together, the biggest first. The finished thing lights up, turns to you and
   flies into your hands. It works at a workbench in the base, at the workshop on the boat and in the old pod (`plates`).
   What you make counts at once: this is only a picture, so nothing waits for it and a save can't fall in between.
   MAKING.mode   the switch. 'on': everybody sees it. 'soon': only with ?plan in the address, to try it. 'off': as it was, made at once.
   MAKING.tallest is how many metres high the thing being made is.
   MAKING.show(pic,done)   plays it for ITEMS[pic] at the nearest plate and calls done() when it is finished. False when it can't.
   Nothing here has to be prepared by hand: a model is taken apart by itself (`apart`), so new gear in GEAR.LIST needs nothing extra.
   All the light is one effect (`mHolo`) and no real lights, and the parts wear the paint they always have. */
const MAKING=(()=>{
const api={mode:'on',show,step,clear,get now(){return run&&run.t},get tallest(){return run&&run.hy*2*run.near[3]}};
const on=()=>api.mode=='on'||api.mode=='soon'&&/[?&]plan\b/.test(location.search);
const TAU=PI*2,UP=.42,MOST=[18,14,10]; // metres above the plate at home, and how many parts on High, Medium and Low
// seconds: the lines are drawn, the parts turn real, they click together, the thing shows itself, and it is in your hands
const DRAW=[.1,.8],REAL=[.75,1.45],SNAP=[1.55,2.6],EACH=.24,DONE=2.72,KEEP=3.5,END=3.95;
// blueprints that have no model of their own borrow one
const LIKE={fins:'gfins',tank:'gtank',reb:'greb',lamp:'glight',cutter:'multi',scan:'multi',satchel:'pouch',scooter:'scooter'};
/* Real sizes (Tyler, Jan 2 2027: "when i build a westuit or a bigger object, can we make the object actually be built at those sizes?").
   Models are in metres, so a big thing is drawn one to one and the light grows with it. Small things are still shown bigger than they are.
   The pictures of these are larger than the real thing, so they only ever fill the plate: */
const TOY=new Set(['builder','pouch','multi']);
const uT={value:0},uPx={value:.001};

/* a.x is what it is: 0 a skin of light, 1 a line (position and b are its ends, a.y the side, a.z the end, a.w how wide), 2 the cone of light over the
   plate, 3 the rings on it, 4 a spark. uK: how much of it there is, how white hot, how far the lines are drawn, seconds since the last click */
const holo=()=>new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,
  uniforms:{uT,uPx,uK:{value:new T.Vector4(0,0,0,9)},uC:{value:new T.Color('#46e6ff')}},
  vertexShader:`attribute vec4 a;attribute vec3 b,c;uniform float uT,uPx;uniform vec4 uK;varying vec3 vN,vE,vP;varying vec4 vA;varying vec3 vC;
  void main(){
    vec3 p=position;vA=a;vC=c;vP=p;vN=vec3(0.,0.,1.);
    vec4 m;
    if(a.x<.5){vN=normalize(normalMatrix*normal);m=modelViewMatrix*vec4(p,1.);m.z+=.0015;}
    else if(a.x<1.5){
      vec4 A=modelViewMatrix*vec4(p,1.),B=modelViewMatrix*vec4(b,1.);
      m=mix(A,B,a.z);
      vec3 s=cross(B.xyz-A.xyz,m.xyz);float l=length(s);
      m.xyz+=(l>1e-9?s/l:vec3(0.))*a.y*max(a.w,uPx*-m.z);
      m.z+=.002;
    }else if(a.x<3.5)m=modelViewMatrix*vec4(p,1.);
    else{
      // sparks fly out of a click: b is the way it goes, a.w how long it lives
      float t=uK.w/a.w;
      m=modelViewMatrix*vec4(b*(t*(1.6-.6*t))*.34-vec3(0.,.25*t*t,0.),1.);
      m.xy+=p.xy*.0045*max(0.,1.-t);
    }
    vE=-m.xyz;gl_Position=projectionMatrix*m;
  }`,
  fragmentShader:`uniform float uT;uniform vec4 uK;uniform vec3 uC;varying vec3 vN,vE,vP;varying vec4 vA;varying vec3 vC;
  void main(){
    vec3 gold=vec3(1.,.66,.24),amber=vec3(1.,.5,.1),white=vec3(1.),col;float k;
    if(vA.x<.5){
      float f=pow(1.-abs(dot(normalize(vN),normalize(vE))),2.);
      k=(.07+.75*f)*uK.x*(.8+.2*sin(vE.y*420.+uT*9.));
      col=mix(uC,gold,uK.y*.6)*k+mix(gold,white,.55)*uK.y*uK.y*(.3+.9*f);
    }else if(vA.x<1.5){
      // c: where along the lines this one is drawn, how bright, and dashes to the metre
      float w=1.-abs(vA.y),at=smoothstep(vC.x-.02,vC.x+.02,uK.z*1.04),hot=smoothstep(.12,0.,abs(uK.z*1.04-vC.x))*step(uK.z,.995);
      k=at*vC.y*uK.x*(vC.z>0.?step(.45,fract(vA.z*vC.z-uT*1.5)):1.)*smoothstep(0.,.7,w);
      col=mix(uC,gold,uK.y)*k*1.7+white*hot*2.*w*uK.x*vC.y;
    }else if(vA.x<2.5){
      float h=vA.y,run=.5+.5*sin(h*46.-uT*13.);
      k=uK.x*pow(1.-h,1.6)*(.1+.05*run)*(.7+.3*sin(vA.z*6.2832*12.+uT*2.));
      col=mix(uC,amber,uK.y*.9)*k*(1.+.5*uK.y);
    }else if(vA.x<3.5){
      float r=vA.y,an=vA.z*6.2832;
      float ring=smoothstep(.012,.004,abs(r-.27))+smoothstep(.01,.003,abs(r-.36))*step(.35,fract(vA.z*9.-uT*.22))+.6*smoothstep(.02,.006,abs(r-.42))*step(.86,fract(vA.z*36.+uT*.1));
      float sweep=smoothstep(.75,1.,fract(vA.z-uT*.55))*smoothstep(.27,.2,r)*.45;
      float w=uK.w*1.5,wave=smoothstep(.07,0.,abs(r-w))*max(0.,1.-w)*1.6;
      k=(ring*.9+sweep+.22*exp(-r*r*7.))*uK.x*smoothstep(1.,.6,r);
      col=mix(uC,amber,uK.y*.9)*k+mix(gold,white,.3)*wave*step(uK.w,1.);
    }else{
      k=max(0.,1.-uK.w/vA.w);
      col=mix(gold,white,k)*k*2.6*smoothstep(1.,.2,length(vP.xy));
    }
    gl_FragColor=vec4(col,1.);
  }`});
const mHolo=holo();

/* ---- where it can happen: [the thing the plate belongs to, the plate in its own directions, which way its front is, how big it all is, how high it floats, how wide the parts may spread,
   how far a thing too tall for the bench comes forward, clear of its frame, and how high the ceiling is over the plate] ---- */
function plates(){
  const L=base.it.filter(q=>q.t=='workbench').map(q=>[q.g,[0,.98,.05],0,1,UP,.58,.12,1.85]),b=podB();
  if(SHIP.b)L.push([SHIP.b.g,BOAT.spots.plate,PI,.78,.5,.42,.3,1.84]);
  else if(b){const p=POD.spots.plate;L.push([b.g,p,Math.atan2(-p[0],-p[2]),1,.52,.46,.15,1.3])}
  return L
}

/* ---- taking a model apart ---- */
const some=(i,k)=>MODELS.hash(i*3.7+k*11.3,k*5.1+i*1.9);
const shape=o=>{
  const g=new T.BufferGeometry;
  for(const k in o)if(k!='ix')g.setAttribute(k,new T.Float32BufferAttribute(o[k],k=='a'?4:3));
  if(o.ix)g.setIndex(o.ix);
  return g
};
// corners in the same place belong together, so every block, pipe and ball of a model comes out by itself
function pieces(o){
  const g=o.geometry,P=g.attributes.position,I=g.index,n=(I||P).count,up=new Int32Array(P.count).map((_,i)=>i),seen=new Map,ix=i=>I?I.getX(i):i;
  const top=i=>{while(up[i]!=i)i=up[i]=up[up[i]];return i};
  for(let i=0;i<P.count;i++){
    const k=Math.round(P.getX(i)*5e3)+','+Math.round(P.getY(i)*5e3)+','+Math.round(P.getZ(i)*5e3),w=seen.get(k);
    if(w==null)seen.set(k,i);else up[top(i)]=top(w)
  }
  for(let i=0;i<n;i+=3){const r=top(ix(i));up[top(ix(i+1))]=r;up[top(ix(i+2))]=r}
  const L=new Map,whole=o.material!=mHull;
  for(let i=0;i<n;i+=3){
    const r=whole?0:top(ix(i));
    if(!L.has(r))L.set(r,[]);
    L.get(r).push(ix(i),ix(i+1),ix(i+2))
  }
  return[...L.values()].map(ix=>{
    const box=new T.Box3,v=new T.Vector3;
    for(const i of ix)box.expandByPoint(v.fromBufferAttribute(P,i).applyMatrix4(o.matrixWorld));
    return{L:[[o,ix]],box,size:box.getSize(new T.Vector3).length()}
  })
}
// real parts only: not the soft shadow under a thing
const PAINT=o=>o.isMesh&&[mHull,mGlass,mLeaf].includes(o.material);
const mid=(p,v=new T.Vector3)=>p.box.getCenter(v);
function apart(thing,most=MOST[coarse||level>2?2:level?1:0]){
  let L=[];
  thing.traverse(o=>{if(PAINT(o)&&o.geometry.attributes.position)L.push(...pieces(o))});
  L.sort((a,b)=>b.size-a.size);
  const keep=[];
  // small things stay on the part they sit on
  for(const p of L){
    if(keep.length<most&&p.size>L[0].size*.055){keep.push(p);continue}
    let to=keep[0],d=1e9;
    const c=mid(p);
    for(const q of keep){const e=q.box.distanceToPoint(c)+q.size*.02;if(e<d){d=e;to=q}}
    to.L.push(...p.L);
    to.box.union(p.box)
  }
  return keep
}
// only the corners a part needs, so it can be thrown away without touching the real model
function cut(o,ix){
  const g=new T.BufferGeometry,at=new Map,list=[],to=ix.map(i=>{let n=at.get(i);if(n==null){at.set(i,n=list.length);list.push(i)}return n});
  for(const[k,A]of Object.entries(o.geometry.attributes)){
    const s=A.itemSize,d=new A.array.constructor(list.length*s);
    list.forEach((i,n)=>{for(let j=0;j<s;j++)d[n*s+j]=A.array[i*s+j]});
    g.setAttribute(k,new T.BufferAttribute(d,s,A.normalized))
  }
  g.setIndex(to);
  return g
}
// a strip for each line, which the effect turns towards you: L is [from, to, when it is drawn, how bright, dashes, how wide]
function strips(L){
  const o={position:[],a:[],b:[],c:[],ix:[]};
  for(const[p,q,when,bright,dash=0,wide=.0009]of L){
    const n=o.a.length/4;
    for(const[y,z]of[[-1,0],[1,0],[-1,1],[1,1]]){
      o.position.push(p.x,p.y,p.z);
      o.b.push(q.x,q.y,q.z);
      o.a.push(1,y,z,wide);
      o.c.push(when,bright,dash)
    }
    o.ix.push(n,n+1,n+2,n+1,n+3,n+2)
  }
  return shape(o)
}
function outline(g){
  const P=new T.EdgesGeometry(g,24),A=P.attributes.position,L=[];
  g.computeBoundingBox();
  const lo=g.boundingBox.min.y,h=g.boundingBox.max.y-lo||1,n=A.count/2,skip=Math.max(1,Math.ceil(n/(coarse||level>2?220:700)));
  for(let i=0;i<n;i++){
    if(i%skip)continue;
    const p=new T.Vector3().fromBufferAttribute(A,i*2),q=new T.Vector3().fromBufferAttribute(A,i*2+1);
    L.push([p,q,((p.y+q.y)/2-lo)/h,1])
  }
  P.dispose();
  return strips(L)
}

/* ---- the light over the plate, the same every time ---- */
let glow=null;
function light(){
  if(glow)return glow;
  const o={position:[],a:[],ix:[]},N=40,quad=(n,w)=>o.ix.push(n,n+1,n+w,n+1,n+w+1,n+w);
  for(const[r0,y0,r1,y1]of[[.17,0,.36,.62],[.1,0,.16,.72]]){
    const s=o.a.length/4;
    for(let i=0;i<=N;i++){
      const a=i/N*TAU;
      o.position.push(Math.cos(a)*r0,y0,Math.sin(a)*r0,Math.cos(a)*r1,y1,Math.sin(a)*r1);
      o.a.push(2,0,i/N,0,2,1,i/N,0)
    }
    for(let i=0;i<N;i++)quad(s+i*2,2)
  }
  const s=o.a.length/4,Q=10;
  for(let i=0;i<=N;i++)for(let j=0;j<=Q;j++){const a=i/N*TAU,r=j/Q;o.position.push(Math.cos(a)*r*.6,.004,Math.sin(a)*r*.36);o.a.push(3,r,i/N,0)}
  for(let i=0;i<N;i++)for(let j=0;j<Q;j++)quad(s+i*(Q+1)+j,Q+1);
  return glow=shape(o)
}
let burst=null;
function sparks(){
  if(burst)return burst;
  const o={position:[],a:[],b:[],ix:[]};
  for(let i=0;i<(coarse?10:22);i++){
    const n=o.a.length/4,an=some(i,1)*TAU,y=some(i,2)*1.6-.6,r=Math.sqrt(Math.max(0,1-y*y)),f=.4+.6*some(i,3);
    for(const[x,z]of[[-1,-1],[1,-1],[-1,1],[1,1]]){
      o.position.push(x,z,0);
      o.b.push(Math.cos(an)*r*f,y*f,Math.sin(an)*r*f);
      o.a.push(4,0,0,.22+.3*some(i,4))
    }
    o.ix.push(n,n+1,n+2,n+1,n+3,n+2)
  }
  return burst=shape(o)
}

let run=null;
const v=new T.Vector3,w=new T.Vector3,q0=new T.Quaternion,q1=new T.Quaternion,Y=new T.Vector3(0,1,0),M=new T.Matrix4,ONE=new T.Vector3(1,1,1);
const part=(t,a,b)=>clamp((t-a)/(b-a),0,1),smooth=x=>x*x*(3-2*x);
function clear(){
  if(!run)return;
  const r=run;
  run=null;
  scene.remove(r.g);
  for(const x of r.bin)x.dispose();
  if(!r.told&&r.done)r.done()
}
function show(pic,done){
  pic=LIKE[pic]||pic;
  if(!on()||!ITEMS[pic]&&pic!='multi'||!D.on||FILM.on)return false;
  let near=null,d=3.2;
  for(const L of plates()){
    if(!L[1])continue;
    L[0].updateWorldMatrix(true,false);
    const l=v.set(...L[1]).applyMatrix4(L[0].matrixWorld).distanceTo(D.p);
    if(l<d){d=l;near=L}
  }
  if(!near)return false;
  clear();
  const g=new T.Group,turn=new T.Group,thing=ITEMS[pic]?itemG(pic):NEEDS.model(),bin=[],box=new T.Box3,add=(geo,m,to)=>{const o=new T.Mesh(geo,m);o.frustumCulled=false;to.add(o);return o};
  thing.updateMatrixWorld(true);
  const P=apart(thing);
  for(const p of P)box.union(p.box);
  const size=box.getSize(new T.Vector3),c=box.getCenter(new T.Vector3),fit0=Math.min(.56/Math.hypot(size.x,size.z),.44/size.y),s=TOY.has(pic)?fit0:Math.max(fit0,1/near[3]),grown=s/fit0;
  // how much taller than the space over the plate: 0 to 1
  const tall=clamp((size.y*s-.5)/.4,0,1);
  // it hangs just over the plate, however tall it is
  const hx=size.x*s/2,hy=size.y*s/2,hz=size.z*s/2,up=Math.min(Math.max(near[4],hy+.07),Math.max(near[4],near[7]-hy)),wide=Math.max(near[5],hx+.14),top=Math.max(.44,hy+.06),deep=Math.max(.22,Math.min(.4,hz+.06));
  thing.traverse(o=>{
    o.castShadow=o.receiveShadow=false;
    if(o.isMesh&&!PAINT(o))o.visible=false
  });
  const fit=new T.Matrix4().makeScale(s,s,s).multiply(new T.Matrix4().makeTranslation(-c.x,-c.y,-c.z));
  // where each part floats: away from the middle, then a little further until nothing touches
  P.forEach((p,i)=>{
    p.mid=mid(p).applyMatrix4(fit);
    p.r=Math.max(.02,p.size*s*.42);
    p.off=p.mid.clone();
    if(p.off.length()<.03)p.off.set(some(i,5)-.5,.2+some(i,6)*.6,some(i,7)-.5);
    p.off.normalize().multiplyScalar(i?.16+p.mid.length()*.7:0)
  });
  for(let n=0;n<14;n++)P.forEach((p,i)=>{
    P.forEach((q,j)=>{
      if(i==j)return;
      v.copy(p.mid).add(p.off).sub(q.mid).sub(q.off);
      const l=v.length(),e=Math.min(.24*Math.min(grown,1.8),(p.r+q.r)*.9)-l;
      if(e>0&&i)p.off.addScaledVector(l>.001?v.divideScalar(l):v.set(some(i,j),some(j,i),.3),e*.5)
    });
    v.copy(p.mid).add(p.off);
    w.set(clamp(v.x,-wide,wide),clamp(v.y,-up+.06+Math.min(p.r*.5,hy),top),clamp(v.z,-deep,deep+.02));
    if(i)p.off.add(w.sub(v))
  });
  P.forEach((p,i)=>{
    p.m=holo();
    p.g=new T.Group;
    p.g.matrixAutoUpdate=false;
    p.solid=new T.Group;
    p.g.add(p.solid);
    p.solid.visible=false;
    bin.push(p.m);
    for(const[o,ix]of p.L){
      const k=cut(o,ix),e=outline(k),at=fit.clone().multiply(o.matrixWorld);
      bin.push(k,e);
      for(const x of[add(k,o.material,p.solid),add(k,p.m,p.g),add(e,p.m,p.g)]){x.matrixAutoUpdate=false;x.matrix.copy(at);if(x.material==p.m)x.renderOrder=6}
    }
    p.spin=new T.Vector3(some(i,1)-.5,some(i,2)-.5,some(i,3)-.5).normalize();
    p.much=i?.25+.5*some(i,4):0;
    turn.add(p.g)
  });
  // the finished thing takes over from its parts at the end, lamps and glass included
  thing.scale.setScalar(s);
  thing.position.copy(c).multiplyScalar(-s);
  thing.visible=false;
  turn.add(thing);
  const mP=holo(),mL=holo(),mS=holo(),plate=add(light(),mP,g),dots=add(sparks(),mS,turn);
  // beams from three lamps at the edge of the plate, and a dotted line from each part to its place
  const L=[];
  for(let i=0;i<3+P.length;i++)L.push([v.set(0,0,0),v,0,i<3?1:.35,i<3?0:9,i<3?.0035:.0008]);
  const lines=add(strips(L),mL,turn);
  plate.position.y=-up;
  plate.scale.y=Math.max(1,(up+hy)/.8); // the cone of light reaches to its top
  plate.renderOrder=dots.renderOrder=lines.renderOrder=6;
  dots.visible=false;
  bin.push(mP,mL,mS,lines.geometry);
  g.add(turn);
  scene.add(g);
  run={t:0,near,g,turn,thing,P,mP,mL,mS,plate,dots,lines,bin,done,up,hy,tall,out:tall*near[6],click:9,n:0};
  step(0);
  SOUND.play('plan');
  return true
}
const put=(geo,i,p,q)=>{
  const A=geo.attributes.position,B=geo.attributes.b;
  for(let k=i*4;k<i*4+4;k++){A.setXYZ(k,p.x,p.y,p.z);B.setXYZ(k,q.x,q.y,q.z)}
};
function step(dt){
  if(!run)return;
  const r=run,[of,spot,face,big]=r.near,up=r.up,P=r.P,N=P.length;
  if(!D.on||!of.parent)return clear();
  const t=r.t+=Math.min(dt,.05);
  if(t>END)return clear();
  of.updateWorldMatrix(true,false);
  r.g.position.set(...spot).applyMatrix4(of.matrixWorld);
  r.g.position.y+=up*big;
  r.g.scale.setScalar(big);
  r.g.quaternion.copy(of.getWorldQuaternion(q0)).multiply(q1.setFromAxisAngle(Y,face));
  r.g.position.add(v.set(0,0,r.out*big).applyQuaternion(r.g.quaternion));
  r.plate.position.z=-r.out;
  uT.value=t;
  uPx.value=1.1*Math.tan(cam.fov*PI/360)/gl.domElement.height;
  r.turn.rotation.y=(1-.55*r.tall)*(mix(-.5,.55,smooth(part(t,0,SNAP[1])))+.25*Math.sin(Math.max(0,t-DONE)*1.6));
  r.click+=dt;
  let hot=-1;
  const out=smooth(part(t,DRAW[0],DRAW[1]));
  P.forEach((p,i)=>{
    const f=N>1?i/(N-1):0,real=mix(REAL[0],REAL[1],f),snap=mix(SNAP[0],SNAP[1]-EACH,f),x=part(t,snap,snap+EACH);
    // pulls back a little, then shoots home
    const go=i?1-x*x*(2.4*x-1.4):0,k=go*mix(.55,1,out);
    p.solid.visible=t>=real&&t<DONE;
    if(t>=real&&t<real+.16)hot=i;
    if(x>=1&&i>=r.n&&t<DONE+.3){
      r.n=i+1;
      r.click=0;
      r.last=p;
      SOUND.play('click')
    }
    const flash=Math.max(1-Math.abs(t-real)/.13,x>=1?1-(t-snap-EACH)/.2:0,0),bob=go*.008*Math.sin(t*2.6+i*1.7);
    p.m.uniforms.uK.value.set((t<real?1:mix(1,.32,part(t,real,real+.3)))*part(t,.05+f*.25,.3+f*.25)*(1-part(t,snap+EACH,snap+EACH+.3)),flash,part(t,DRAW[0]+f*.2,DRAW[1]-.2+f*.2),9);
    p.g.visible=t<DONE;
    p.now=(p.now||new T.Vector3).copy(p.off).multiplyScalar(k);
    p.now.y+=bob;
    // turned round its own middle
    p.g.matrix.makeTranslation(p.now.x+p.mid.x,p.now.y+p.mid.y,p.now.z+p.mid.z).multiply(M.makeRotationFromQuaternion(q0.setFromAxisAngle(p.spin,p.much*go*(1+.25*Math.sin(t*1.3+i))))).multiply(M.makeTranslation(-p.mid.x,-p.mid.y,-p.mid.z));
    p.g.matrixWorldNeedsUpdate=true;
    put(r.lines.geometry,3+i,p.mid,v.copy(p.mid).add(i&&x<1?p.now:w.set(0,0,0)))
  });
  // the beams go to whatever is turning real, and sweep over the finished thing
  const show=t>DONE-.05&&t<DONE+.45,aim=hot>=0?v.copy(P[hot].mid).add(P[hot].now):show?v.set(0,mix(-r.hy,r.hy,part(t,DONE-.05,DONE+.45)),0):null;
  for(let i=0;i<3;i++){
    const a=i/3*TAU+.5-r.turn.rotation.y;
    w.set(Math.sin(a)*.18,-up+.01,Math.cos(a)*.18);
    w.x+=r.out*Math.sin(r.turn.rotation.y);
    w.z-=r.out*Math.cos(r.turn.rotation.y);
    put(r.lines.geometry,i,w,aim||w)
  }
  r.lines.geometry.attributes.position.needsUpdate=r.lines.geometry.attributes.b.needsUpdate=true;
  r.lines.visible=t<DONE+.45;
  r.mL.uniforms.uK.value.set(part(t,.4,.8),show?.8:0,1,9);
  const off=1-part(t,KEEP-.2,KEEP+.2);
  r.mP.uniforms.uK.value.set(part(t,0,.25)*off,Math.max(0,1-r.click*5),1,r.click);
  r.dots.visible=!!r.last&&r.click<.55;
  if(r.dots.visible){
    r.dots.position.copy(r.last.mid);
    r.mS.uniforms.uK.value.w=r.click
  }
  r.thing.visible=t>=DONE;
  if(r.thing.visible&&!r.told){
    r.told=true;
    r.click=0;
    r.last={mid:new T.Vector3};
    SOUND.play('made');
    if(r.done)r.done()
  }
  // a last sheet of light over all of it, and then it is yours
  const f=part(t,KEEP,END),e=f*f;
  r.turn.position.set(0,.006*Math.sin(t*2.4),0);
  if(t>=DONE&&t<DONE+.35)P.forEach(p=>{
    const k=1-part(t,DONE,DONE+.35);
    p.g.visible=true;
    p.m.uniforms.uK.value.set(k,k*.6,1,9)
  });
  if(e){
    v.set(0,-.38,-.25).applyQuaternion(cam.quaternion).add(cam.position);
    r.g.updateMatrixWorld();
    r.turn.position.lerp(r.g.worldToLocal(v),e)
  }
  r.turn.scale.copy(ONE).multiplyScalar(1-.75*e)
}
// the same way of taking apart and drawing in light, for a whole submarine (js/game/slipway.js)
api.tools={apart,cut,outline,holo,tick(t){uT.value=t;uPx.value=1.1*Math.tan(cam.fov*PI/360)/gl.domElement.height}};
api.spare=on()?[mHolo]:[];
return api
})();
