/* ---------- The hall of the sub dock: coming in, going out, and building a sub ----------
   One global: SLIPWAY. Tyler, Jan 2 2027: "maybe it surfaces and you get out on a little dock somehow? [...] we gotta nail this room", and about
   building: "something that really brings the vehicles to life and makes you excited to get into them".
   The hall (js/quay.js) has the sea inside while the round gate is open. Everything here follows from three numbers each dock keeps in
   b.slip, and which move by themselves to what is wanted: gate (0 shut, 1 open), level (how high the water stands over the dock) and jet
   (how far the jetway is out). The gate only opens while the hall is full, and the water only drops once it is shut.
   SLIPWAY.enter(e,b)   your sub goes in by itself, turns round, the water drops, and you step out. `leave(e)` is the way back.
   SLIPWAY.born(e,b)    the show when a sub is new: it hangs in lines of light, its parts fly in, it wakes up and is lowered into the water.
   SLIPWAY.moor(e,b)    puts a sub in the hall at once. e.dock is the dock it floats in; nothing of this is saved, a sub that is found in a hall on
                        loading gets its berth back (QUAY.free). Only one fits, and the Manatee is too long: she stays outside.
   SLIPWAY.rides(e)     is it being steered from here right now? Then `steer` moves it instead of `pilot` in subs.js.
   E skips any of it. No real lights, one new effect (mPool). */
const SLIPWAY=(()=>{
const {POOL,GATE,Z0,Z1,HALF,RAIL,moving}=QUAYKIT,LOW=-.12,FULL=6.5,BERTH=8.75,FLOAT=.42,SWIM=2.1; // heights and places in the hall, in metres
const RATE={gate:1,fill:3,drop:2.1,jet:1.25};
const ss2=x=>{x=clamp(x,0,1);return x*x*(3-2*x)},part=(t,a,b)=>clamp((t-a)/(b-a),0,1);
const small=i=>SUBS[i].d.body.l<4;
let act=null,parts=null;

/* ---- the water. w says what a corner is: 1 the surface, 0 the blue along the walls, which ends where the surface is ---- */
const uL={value:0},uStir={value:0};
const mPool=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{uT:U.uT,uDay:U.uDay,uL,uStir},
  vertexShader:'attribute float w;varying vec3 vP;varying float vW;void main(){vec4 q=modelMatrix*vec4(position,1.);vP=q.xyz;vW=w;gl_Position=projectionMatrix*viewMatrix*q;}',
  fragmentShader:`uniform float uT,uDay,uL,uStir;varying vec3 vP;varying float vW;
  float net(vec2 p,float t){ // light as it dances on the floor of a pool
    p=mod(p,6.2832)-250.;vec2 i=p;float c=1.;
    for(int n=0;n<4;n++){float k=t*(1.-3.5/float(n+1));i=p+vec2(cos(k-i.x)+sin(k+i.y),sin(k-i.y)+cos(k+i.x));c+=1./length(vec2(p.x/(sin(i.x+k)*200.),p.y/(cos(i.y+k)*200.)));}
    return clamp(pow(abs(1.17-pow(c*.25,1.4)),8.),0.,1.);
  }
  void main(){
    vec3 E=cameraPosition-vP;float d=length(E);E/=d;float lit=.45+.55*uDay;vec3 c;float a;
    if(vW<.5){
      if(vP.y>uL)discard;
      float n=net(vP.xz*1.1+vP.y*.9,uT*.7),top=smoothstep(.5,0.,uL-vP.y);
      c=vec3(.02,.3,.38)*lit+vec3(.25,.6,.62)*n*lit*.5+vec3(.5,.9,.9)*top*.5;a=.4+.25*n+.3*top;
    }else{
      vec2 q=vP.xz*1.5;
      vec2 s=vec2(sin(q.x*1.7+uT*1.1+sin(q.y*1.3-uT*.6))+.5*sin(q.y*4.1+uT*1.9),cos(q.y*1.9-uT*.9+sin(q.x*1.1+uT*.5))+.5*cos(q.x*3.7-uT*1.6))*(.012+.09*uStir);
      vec3 N=normalize(vec3(s.x,1.,s.y));
      if(E.y>0.){
        float F=.03+.97*pow(1.-max(dot(N,E),0.),4.5);vec3 R=reflect(-E,N);
        // what it mirrors: dark walls, pale ribs, and the lines of light along them
        float rib=smoothstep(.16,.02,abs(fract((vP.z*abs(cos(0.))+R.z*5./max(R.y,.15))*.4)-.5)),crown=smoothstep(.75,.97,R.y);
        vec3 m=vec3(.06,.13,.16)+vec3(.4,.38,.32)*rib*.3+vec3(.15,.55,.65)*crown*uDay;
        c=mix(vec3(.004,.06,.075)*(.5+.7*lit)+vec3(.01,.08,.085)*net(vP.xz*.8,uT*.5)*lit,m,clamp(F*1.1,0.,1.));
        float f=net(vP.xz*2.3+s*9.,uT*2.2);c=mix(c,vec3(.72,.9,.9)*(.5+.4*uDay),clamp(uStir*(f*1.6-.15),0.,.85));a=.97;
      }else{
        float n=net(vP.xz*1.3,uT*.9);c=vec3(.05,.42,.5)*lit+vec3(.7,1.,.95)*n*(.35+.5*lit);a=.62+.3*n;
      }
    }
    gl_FragColor=vec4(c,a);
    #include <colorspace_fragment>
  }`});
const arch=QUAYKIT.arch,wideAt=y=>{let x=HALF;for(let u=0;u<.5;u+=.01){const q=arch(u);if(q[1]>y)break;x=-q[0]}return x};
function make(){
  if(parts)return parts;
  const mk=f=>{const k=new Kit;k.indoor=true;f(k);return bakeKit(k)},surf=new T.PlaneGeometry(1,1,1,1).rotateX(-PI/2),one=v=>g=>{g.setAttribute('w',new T.Float32BufferAttribute(Array(g.attributes.position.count).fill(v),1));return g};
  const L=[QUAYKIT.sheet(0,1,Z0+.3,Z1-.45,-.3,1),new T.ShapeGeometry(QUAYKIT.gable(-.3,1)).translate(0,0,Z1-.48),new T.ShapeGeometry(QUAYKIT.gable(-.3)).translate(0,0,Z0+.34)],o={p:[],i:[]};
  for(const g of L){const n=o.p.length/3;o.p.push(...g.attributes.position.array);for(const i of g.index.array)o.i.push(n+i)}
  const body=new T.BufferGeometry;
  body.setAttribute('position',new T.Float32BufferAttribute(o.p,3));
  body.setIndex(o.i);
  return parts={leaf:[-1,1].map(s=>mk(k=>{k.indoor=false;moving.leaf(k,s)})),jet:[0,1].map(i=>mk(k=>moving.jet(k,i))),bridge:mk(moving.bridge),hook:mk(moving.hook),cable:mk(moving.cable),surf:one(1)(surf),body:one(0)(body)}
}
function fit(b){
  const P=make(),g=new T.Group,add=(B,...at)=>{const o=panes(build(B));o.position.set(...at);g.add(o);return o};
  const s=b.slip={g,gate:0,level:LOW,jet:0,want:{gate:0,wet:0,jet:0},y:RAIL[1]-.75,hookTo:RAIL[1]-.75,stir:0};
  s.leaf=P.leaf.map(B=>add(B,0,0,Z1+.56));
  s.jet0=add(P.jet[0],-POOL.x-1.55,0,BERTH);
  s.jet1=add(P.jet[1],-POOL.x-1.55,0,BERTH);
  s.bridge=add(P.bridge,0,0,BERTH);
  s.hook=add(P.hook,0,0,BERTH);
  s.cable=add(P.cable,0,0,BERTH);
  s.surf=new T.Mesh(P.surf,mPool);
  s.body=new T.Mesh(P.body,mPool);
  s.surf.renderOrder=1;
  s.body.renderOrder=2;
  g.add(s.surf,s.body);
  g.position.z=-QUAY.OUT;
  b.g.add(g);
  s.own=1;
  show(b)
}
// puts everything where the three numbers say
function show(b){
  const s=b.slip,g=ss2(s.gate),full=s.level>.3;
  s.leaf.forEach((o,i)=>o.position.x=(i?1:-1)*g*(GATE.r+.1));
  s.jet1.position.x=-POOL.x-1.55+ss2(s.jet)*1.35;
  // at rest it only fills the pool. Rising, it reaches from wall to wall
  const w=full?wideAt(s.level)*2-.4:POOL.x*2,z0=full?Z0+.3:POOL.z0,z1=Z1-.2;
  s.surf.scale.set(s.level>.02?wideAt(Math.max(0,s.level))*2-.4:w,1,z1-(s.level>.02?Z0+.3:z0));
  s.surf.position.set(0,s.level,(z1+(s.level>.02?Z0+.3:z0))/2);
  s.body.visible=s.level>.02;
  s.hook.position.y=s.y;
  s.cable.position.y=RAIL[1];
  s.cable.scale.y=Math.max(.05,RAIL[1]-s.y)
}
const world=(b,x,y,z,v)=>{const[X,Z]=QUAY.mid(b.m),[a,c]=QUAY.turn(b.m.r%4,x,z);return v.set(X+a,b.y+y,Z+c)};
// how high a sub swims out there: at the height of the gate, or over a hill in front of it
const over=(e,b,z)=>{world(b,0,SWIM,z,v);return Math.max(SWIM,H(v.x,v.z)+e.d.near+.4-b.y)};
const nose=b=>b.m.r%4*PI/2;

/* ---- who floats there ---- */
const held=b=>fleet.find(e=>e.dock==b)||null;
function seat(e){
  const b=e.dock;
  if(act&&act.e==e||!b.slip)return;
  world(b,0,Math.min(SWIM,b.slip.level+FLOAT),BERTH,e.s.p);
  e.s.yaw=nose(b);
  e.s.pitch=e.s.roll=0;
  e.s.v.set(0,0,0);
  e.sub.place(e.s);
  e.sub.g.updateMatrixWorld(true)
}
function moor(e,b){
  const o=held(b);
  if(o==e)return e;
  e.dock=b;
  if(o){o.dock=null;launch(o.i,b,true)}
  b.slip.want.jet=b.slip.jet=b.slip.own=1;
  seat(e);
  return e
}
function unmoor(e){if(e.dock){const s=e.dock.slip;if(s)s.want.jet=0;e.dock=null}}

/* ---- in and out ---- */
const rides=e=>!!act&&act.e==e&&act.k!='born';
const from=new T.Vector3,to=new T.Vector3,v=new T.Vector3;
function enter(e,b){
  if(act||!b.slip)return;
  const o=held(b);
  if(o&&o!=e){o.dock=null;launch(o.i,b,true)}
  e.dock=b;
  D.sm='seat';
  size();
  act={k:'in',e,b,n:0,t:0,from:e.s.p.clone(),yaw:e.s.yaw,long:clamp(e.s.p.distanceTo(world(b,0,SWIM,Z1+5,v))/4,1.5,3.4)};
  b.slip.want={gate:1,wet:1,jet:0};
  SOUND.play('ding')
}
function leave(e){
  const b=e.dock;
  if(act||!b)return;
  act={k:'out',e,b,n:0,t:0};
  b.slip.want={gate:0,wet:0,jet:0};
  SOUND.play('ding')
}
const turnTo=(a,b,k)=>a+wrapA(b-a)*k;
function steer(e,dt){
  const a=act,{b}=a,s=b.slip,p=e.s,y0=p.yaw,at=q1.copy(p.p),next=()=>{a.n++;a.t=0};
  a.t+=dt;
  const y=Math.min(SWIM,s.level+FLOAT),out=nose(b);
  p.pitch=p.roll=0;
  p.thr=0;
  if(a.k=='in'){
    if(a.n==0){ // in front of the gate
      const k=ss2(a.t/a.long);
      p.p.lerpVectors(a.from,world(b,0,over(e,b,Z1+5),Z1+5,to),k);
      p.yaw=turnTo(a.yaw,out+PI,ss2(a.t/a.long*1.15));
      p.thr=.5*(1-k);
      if(k>=1&&s.gate>.97)next()
    }else if(a.n==1){ // through it
      const k=ss2(a.t/3);
      p.p.copy(world(b,0,mix(over(e,b,Z1+5),SWIM,clamp(k*2.2,0,1)),mix(Z1+5,BERTH,k),to));
      p.yaw=out+PI;
      p.thr=.6*Math.sin(k*PI);
      if(k>=1){s.want.gate=0;next()}
    }else if(a.n==2){ // round on the spot, while the gate shuts and the water drops
      if(s.gate<.02)s.want.wet=0;
      const k=ss2(a.t/3.2);
      p.p.copy(world(b,0,y,BERTH,to));
      p.yaw=out+PI*(1-k);
      p.roll=.05*Math.sin(k*PI);
      if(k>=1&&s.level<=LOW+.01){s.want.jet=1;next()}
    }else{
      p.p.copy(world(b,0,y,BERTH,to));
      p.yaw=out;
      if(s.jet>.97&&!a.off)end(a)
    }
  }else{
    p.yaw=out;
    if(a.n==0){
      p.p.copy(world(b,0,y,BERTH,to));
      if(s.jet<.03)s.want.wet=1;
      if(s.level>=FULL-.02){s.want.gate=1;if(s.gate>.9)next()}
    }else{
      const z=BERTH+1.7*a.t*a.t;
      p.p.copy(world(b,0,mix(SWIM,over(e,b,Z1+6.5),part(z,Z1,Z1+6)),z,to));
      p.thr=Math.min(1,a.t);
      if(z>Z1+6.5&&!a.off)end(a)
    }
  }
  if(dt>0)p.v.copy(p.p).sub(at).divideScalar(dt).clampLength(0,7);
  p.speed=p.v.length();
  p.turn=wrapA(p.yaw-y0)/Math.max(dt,.001);
  p.wy=0
}
// the end of a trip, also when you skip it
function end(a){
  if(a.off)return;
  a.off=1;
  const{e,b}=a,s=b.slip;
  if(a.k=='in')quick(()=>{
    if(act!=a)return;
    act=null;
    Object.assign(s,{gate:0,level:LOW,jet:1,own:1,want:{gate:0,wet:0,jet:1}});
    seat(e);
    if(D.sub==e)QUAY.ashore(e,b)
  });
  else{
    act=null;
    e.dock=null;
    world(b,0,over(e,b,Z1+6.5),Z1+6.5,e.s.p);
    e.s.yaw=nose(b);
    // something was built in front of the gate: then beside it
    const q=subHit(e,e.s.p.x,e.s.p.y,e.s.p.z,e.s.yaw)&&QUAY.park(e.d,b,(...w)=>subHit(e,...w));
    if(q){e.s.p.set(q[0],q[1],q[2]);e.s.yaw=q[3]}
    e.s.v.set(Math.sin(e.s.yaw),0,Math.cos(e.s.yaw)).multiplyScalar(6);
    D.yaw=e.s.yaw-PI;
    D.pit=0;
    Object.assign(s,{gate:1,level:FULL,jet:0,own:1,want:{gate:0,wet:0,jet:0}});
    save()
  }
}
function skip(){
  if(!act)return;
  if(act.k=='born')return act.t=Math.max(act.t,TIME.end-.01),void 0;
  if(act.k=='out'&&act.e==D.sub){const a=act;if(a.skip)return;a.skip=1;quick(()=>{if(act==a)end(a)})}
  else end(act)
}

/* ---- a new sub ----
   seconds: lines of light draw it, pulled apart, the parts turn real and fly home one after the other, faster and faster, it wakes up,
   and goes down into the water */
const TIME={draw:[.3,2.1],fly:[2.3,8.4],each:.75,whole:8.9,wake:9.5,down:[11,13.4],jet:13.5,end:15.2},HANG=2.55,MOST=[30,22,14];
const halo={p:new Float32Array(90*3),v:[],n:0};
let dots=null;
const title=document.createElement('div');
title.id='newsub';
title.innerHTML='<b></b><span></span>';
title.hidden=true;
document.head.append(Object.assign(document.createElement('style'),{textContent:`#newsub{position:fixed;left:0;right:0;bottom:13%;text-align:center;pointer-events:none;z-index:6;color:#fff;opacity:0;transition:opacity .9s;text-shadow:0 2px 24px #03202ccc,0 0 3px #03202c}
#newsub[hidden]{display:none}#newsub.on{opacity:1}#newsub b{display:block;font:700 clamp(40px,7vw,92px)/1 Saira,sans-serif;letter-spacing:.14em;margin-right:-.14em;text-transform:uppercase}
#newsub span{display:block;margin-top:12px;font:600 clamp(16px,1.6vw,22px)/1.3 Saira,sans-serif;color:#ffd98f}body.menu #newsub{visibility:hidden}`}));
document.body.append(title);
function sparks(){
  if(dots)return dots;
  const g=new T.BufferGeometry,c=new Float32Array(90*3),z=new Float32Array(90);
  halo.p.fill(-999);
  g.setAttribute('position',new T.BufferAttribute(halo.p,3));
  for(let i=0;i<90;i++){c.set([1,.62+R()*.3,.25+R()*.3],i*3);z[i]=.35+R()*.5;halo.v.push({x:0,y:0,z:0,t:0})}
  g.setAttribute('color',new T.BufferAttribute(c,3));
  g.setAttribute('size',new T.BufferAttribute(z,1));
  dots=new T.Points(g,mHalo);
  dots.frustumCulled=false;
  return dots
}
function burst(p,n){
  for(;n--;){
    const i=halo.n=(halo.n+1)%90,q=halo.v[i],a=R()*PI*2,u=R()*2-.5,f=1.2+R()*2.6;
    halo.p.set([p.x,p.y,p.z],i*3);
    Object.assign(q,{x:Math.cos(a)*f,y:u*1.8,z:Math.sin(a)*f,t:.35+R()*.6})
  }
}
function fly(dt){
  for(let i=0;i<90;i++){
    const q=halo.v[i];
    if(q.t<=0){halo.p[i*3+1]=-999;continue}
    q.t-=dt;
    q.y-=5*dt;
    halo.p[i*3]+=q.x*dt;
    halo.p[i*3+1]+=q.y*dt;
    halo.p[i*3+2]+=q.z*dt
  }
  dots.geometry.attributes.position.needsUpdate=true
}
function born(e,b){
  const K=MAKING.tools,sub=e.sub,inn=small(e.i),g=new T.Group,bin=[],was=[sub.g.position.clone(),sub.g.rotation.clone()];
  clear();
  sub.g.position.set(0,0,0);
  sub.g.rotation.set(0,0,0);
  sub.g.updateMatrixWorld(true);
  // the hull and what turns on it. The cabin comes along with the whole
  const model=new T.Group;
  model.children=[sub.hull,...sub.parts.map(p=>p[0])]; // only to walk through them, so they keep their real parent
  const P=K.apart(model,MOST[coarse||level>2?2:level?1:0]);
  const B=e.d.body,wide=inn?3.2:B.w*1.9,long=inn?3.1:B.l*1.35;
  P.forEach((p,i)=>{
    const c=p.box.getCenter(new T.Vector3),h=j=>MODELS.hash(i*3.7+j*11.3,j*5.1+i*1.9);
    p.mid=c;
    // out to the side it belongs on, a little further for each
    p.off=new T.Vector3(clamp(c.x*2.1+(c.x<0?-1:1)*(.5+h(1)*1.1),-wide,wide)-c.x,clamp(c.y*1.5+(h(2)-.35)*1.6,-1.7,1.9)-c.y,clamp(c.z*1.35+(h(3)-.5)*1.2,-long,long)-c.z);
    p.m=K.holo();
    p.g=new T.Group;
    p.g.matrixAutoUpdate=false;
    p.solid=new T.Group;
    p.solid.visible=false;
    p.g.add(p.solid);
    bin.push(p.m);
    for(const[o,ix]of p.L){
      const k=K.cut(o,ix),l=K.outline(k);
      bin.push(k,l);
      for(const[x,m,q]of[[k,o.material,p.solid],[k,p.m,p.g],[l,p.m,p.g]]){
        const M=new T.Mesh(x,m);
        M.frustumCulled=false;
        M.matrixAutoUpdate=false;
        M.matrix.copy(o.matrixWorld);
        if(m==p.m)M.renderOrder=6;
        q.add(M)
      }
    }
    p.spin=new T.Vector3(h(5)-.5,h(6)-.5,h(7)-.5).normalize();
    p.much=.5+.7*h(8);
    g.add(p.g)
  });
  sub.g.position.copy(was[0]);
  sub.g.rotation.copy(was[1]);
  sub.g.updateMatrixWorld(true);
  const rest=inn?0:1.5;
  g.position.copy(e.s.p);
  if(inn)world(b,0,HANG,BERTH,g.position);else g.position.y+=rest;
  g.rotation.y=e.s.yaw;
  scene.add(g,sparks());
  e.birth={hide:true,spin:0};
  act={k:'born',e,b,t:0,g,P,bin,inn,n:0,hot:-1,y:e.s.p.y};
  if(inn)b.slip.want.jet=b.slip.jet=0;
  SOUND.play('plan')
}
function clear(){
  if(!act||act.k!='born')return;
  const a=act;
  act=null;
  scene.remove(a.g,dots);
  for(const x of a.bin)x.dispose();
  delete a.e.birth;
  a.e.sub.beam.value=0;
  title.classList.remove('on');
  if(a.inn&&a.e.dock&&a.b.slip){a.b.slip.want.jet=1;a.b.slip.hookTo=RAIL[1]-.75;seat(a.e)}
}
// the Manatee is built outside: you float beside her and watch
function watch(e){
  const p=e.s.p,a=e.s.yaw,x=p.x+Math.cos(a)*11+Math.sin(a)*3,z=p.z-Math.sin(a)*11+Math.cos(a)*3;
  D.dry=false;
  D.sit=D.climb=null;
  D.v.set(0,0,0);
  D.p.set(x,Math.max(p.y+1.5,H(x,z)+1.5),z);
  D.yaw=Math.atan2(x-p.x,z-p.z);
  D.pit=0;
  diveUI()
}
const M1=new T.Matrix4,Q=new T.Quaternion;
function grow(dt){
  const a=act,{e,b,P,g}=a,N=P.length,t=a.t+=Math.min(dt,.05),K=MAKING.tools,s=b.slip;
  if(t>=TIME.end||!fleet.includes(e))return clear();
  K.tick(t);
  fly(dt);
  const drawn=part(t,...TIME.draw),[f0,f1]=TIME.fly;
  if(t<TIME.whole+.5)P.forEach((p,i)=>{
    // the gaps get shorter and shorter
    const f=N>1?i/(N-1):0,go=f0+(f1-f0-TIME.each)*Math.pow(f,.72),x=part(t,go,go+TIME.each),k=1-x*x*(2.1*x-1.1),u=ss2(part(t,.4,2));
    p.solid.visible=t>=go&&t<TIME.whole;
    if(x>=1&&i>=a.n){
      a.n=i+1;
      SOUND.play(i%4==0||p.size>2?'weld':'click');
      burst(v.copy(p.mid).applyMatrix4(g.matrixWorld),p.size>1.5?14:6)
    }
    const flash=Math.max(1-Math.abs(t-go)/.2,x>=1?1-(t-go-TIME.each)/.3:0,0),end=1-part(t,TIME.whole,TIME.whole+.5);
    p.m.uniforms.uK.value.set((t<go?.34:mix(.34,.1,part(t,go,go+.4)))*part(t,.2+f*.7,.8+f*.7)*(t>TIME.whole-.25?Math.max(1-part(t,TIME.whole-.25,TIME.whole),0)+end*.9:1),Math.max(flash,t>TIME.whole-.1?end*.6:0),clamp(drawn*1.5-f*.5,0,1),9);
    const o=k*mix(.45,1,u),bob=k*.05*Math.sin(t*1.7+i*1.9);
    p.g.matrix.makeTranslation(p.mid.x+p.off.x*o,p.mid.y+p.off.y*o+bob,p.mid.z+p.off.z*o).multiply(M1.makeRotationFromQuaternion(Q.setFromAxisAngle(p.spin,p.much*k*(1+.2*Math.sin(t+i))))).multiply(M1.makeTranslation(-p.mid.x,-p.mid.y,-p.mid.z));
    p.g.matrixWorldNeedsUpdate=true
  });
  g.visible=t<TIME.whole+.5;
  // whole: the real sub takes over from its parts
  const down=ss2(part(t,...TIME.down)),hang=g.position.y;
  if(t>=TIME.whole){
    if(e.birth.hide){
      e.birth.hide=false;
      e.sub.redraw();
      SOUND.play('made');
      for(let i=0;i<5;i++)burst(v.set((R()-.5)*2,(R()-.5)*1.6,(R()-.5)*5).applyMatrix4(g.matrixWorld),10);
      dirtyShadow=true
    }
    const low=a.inn?b.y+LOW+FLOAT:a.y;
    e.s.p.y=mix(hang,low,down)
  }
  // it opens its eyes: a flicker, then the beams, and the screws turn
  const w=t-TIME.wake;
  if(w>0){
    if(!a.woke){
      a.woke=1;
      SOUND.play('powerup');
      title.hidden=false;
      title.firstChild.textContent=e.d.name;
      title.lastChild.textContent=e.i==2?'A home that moves':e.i?'Your first submarine':'Small, round and yours';
      if(fleet.some(o=>o!=e)&&e.i==1)title.lastChild.textContent='Ready for the deep';
      void title.offsetWidth;
      title.classList.add('on')
    }
    const k=w<.5?(Math.sin(w*47)>.1?.7:.05):1;
    e.sub.beam.value=.34*k*(1-.6*part(t,12.5,TIME.end));
    e.birth.spin=ss2(w/1.2)*(1-part(t,TIME.down[1],TIME.end))
  }
  if(w>.9&&!a.horn){a.horn=1;SOUND.play('horn')}
  if(t>TIME.down[0]&&!a.low){a.low=1;SOUND.play('lower')}
  if(a.inn&&s){
    s.hookTo=mix(RAIL[1]-.75,e.s.p.y-b.y+1.75,t>TIME.whole?1-part(t,TIME.down[1]-.2,TIME.end):0);
    const near=1-Math.abs(t-TIME.down[1]+.7)/1.1;
    if(near>0){s.stir=Math.max(s.stir,near);if(!a.splash){a.splash=1;SOUND.play('splash');burst(world(b,0,.2,BERTH,v),0)}}
    if(t>TIME.jet)s.want.jet=1
  }
  if(t>TIME.end-1.4)title.classList.remove('on')
}

/* ---- every frame ---- */
function step(dt){
  api.lit=false;
  if(act&&(!city.b.includes(act.b)||act.k!='born'&&D.sub!=act.e)){if(act.k=='born')clear();else{const a=act;act=null;if(a.b.slip&&a.e.dock)a.k=='in'&&fleet.includes(a.e)?moor(a.e,a.b):a.e.dock=null}}
  for(const e of fleet)if(e.dock&&(!city.b.includes(e.dock)||!e.dock.slip))e.dock=null;
  uStir.value=0;
  for(const b of city.b){
    const s=b.slip;
    if(!s)continue;
    const mine=act&&act.b==b,w=s.want,near=Math.hypot(b.x-D.p.x,b.z-D.p.z)<70,was=[s.gate,s.level,s.jet,s.y];
    if(!mine&&!held(b))w.jet=0;
    if(!mine){w.gate=0;w.wet=0}
    const move=(v,to,r)=>v+clamp(to-v,-r*dt,r*dt),g=w.gate&&s.level>=FULL-.02?1:0;
    if(g!=(s.gTo||0)){s.gTo=g;if(near)SOUND.play(g?'gateup':'gate')}
    s.gate=move(s.gate,g,RATE.gate);
    const l=w.wet||s.gate>.02?FULL:LOW;
    if(l!=(s.lTo??LOW)){s.lTo=l;if(near)SOUND.play(l==FULL?'plunge':'drain')}
    s.level=move(s.level,l,l==FULL?RATE.fill:RATE.drop*clamp((s.level-LOW)*1.4+.12,.1,1));
    s.jet=move(s.jet,w.jet,RATE.jet);
    s.y=move(s.y,s.hookTo,3);
    s.stir=Math.max(Math.abs(s.level-was[1])>1e-4?.8:0,s.stir-dt*.7);
    if(Math.hypot(b.x-D.p.x,b.z-D.p.z)<20)uStir.value=Math.max(uStir.value,s.stir);
    if([s.gate,s.level,s.jet,s.y].some((v,i)=>v!=was[i])||s.own){s.own=0;uL.value=b.y+s.level;show(b);if(was[0]!=s.gate)dirtyShadow=true}
    s.g.visible=near||Math.hypot(b.x-D.p.x,b.z-D.p.z)<160;
    // froth while it rises and falls
    if(near&&s.level>.4&&Math.abs(s.level-was[1])>1e-4)for(let i=0;i<2;i++){world(b,(R()-.5)*11,s.level-R()*1.2-.3,mix(Z0+.8,Z1-.8,R()),v);bubble(v.x,v.y,v.z,1,.3)}
    const e=held(b);
    if(e&&!(mine&&act.e==e)&&e!=D.sub)seat(e)
  }
  if(act&&act.k=='born')grow(dt);
  // with the water below your eyes you are in a lit room, also in the sub
  const b=D.sub&&D.sub.dock;
  if(b&&b.slip&&cam.position.y>b.y+b.slip.level)api.lit=true
}
// what E does beside the pool
NEAR.L.push(()=>{
  if(!D.dry||D.card||act)return null;
  const c=cellAt(D.p.x,D.feet+.6,D.p.z),b=c&&c.m.t=='quay'&&c.m.b,e=b&&held(b);
  if(!e)return null;
  world(b,-POOL.x+.5,1,BERTH,v);
  const k=NEAR.score(v.x,v.y,v.z,5);
  return k>0?{v:k,n:'Climb into the '+e.d.name,f:()=>board(e)}:null
});
function board(e){
  quick(()=>{
    if(act||!e.dock)return;
    D.dry=false;
    D.sit=D.climb=null;
    enterSub(e);
    leave(e)
  })
}
const api={lit:false,mPool,LOW,FULL,fit,held,seat,moor,unmoor,small,enter,leave,board,steer,skip,born,watch,step,rides,
  get act(){return act},clear(){clear();act=null}};
return api
})();
