/* ---------- What drifts in the water ----------
   Fine dust, soft flakes, tiny creatures that hop, streams of bubbles from the sea floor, and sand you stir up when you
   swim low. One draw, and the graphics card works out where everything is, so it costs the game almost nothing.
   aS on each bit: [kind, seed, size in metres, slot or birth time]. Kinds: 0 dust, 1 flake, 2 bubble, 3 stirred-up sand */
const specks=(()=>{
  const SEEPS=10,SILT=coarse?16:44,BUB=coarse?90:300,DUST=coarse?380:1500,FLAKE=coarse?220:850;
  const n=SILT+BUB+DUST+FLAKE,P=new Float32Array(n*3),A=new Float32Array(n*4),r=i=>hash(i*.731+3,i*.317+8);
  for(let i=0;i<n;i++){
    P.set([r(i),r(i+.37),r(i+.71)],i*3);
    const j=i-SILT-BUB,s=r(i+.13),q=r(i+.53);
    if(i<SILT)A.set([3,s,.5+.5*q,-99],i*4);
    else if(j<0)A.set([2,s,.05+.11*q*q,(i-SILT)%SEEPS],i*4);
    // dust and flakes take turns, so drawing only the first part of the list keeps the mix
    else if(j%(DUST+FLAKE)*FLAKE%(DUST+FLAKE)<FLAKE)A.set([1,s,.06+.1*q*q,0],i*4);
    else A.set([0,s,.022+.028*q,0],i*4)
  }
  const g=new T.BufferGeometry;
  g.setAttribute('position',new T.BufferAttribute(P,3));
  g.setAttribute('aS',new T.BufferAttribute(A,4));
  const u={
    uBeam,uTop:U.uTop,uDeep:U.uDeep,uT:U.uT,uFlow:U.uFlow,uDay:U.uDay,uSubM:U.uSubM,
    uCol:{value:col('#d8fbff')},uPx:{value:300},uStir:{value:0},uSun:{value:1},uLid:{value:1e3},uCut:{value:new T.Vector3},
    uSeep:{value:Array.from({length:SEEPS},()=>new T.Vector3(0,-900,0))}
  };
  const m=new T.ShaderMaterial({
    transparent:true,
    depthWrite:false,
    uniforms:u,
    vertexShader:SEA+`attribute vec4 aS;uniform float uT,uDay,uPx,uStir,uSun,uLid;uniform vec3 uCol,uCut,uFlow,uSeep[${SEEPS}];uniform mat4 uSubM;
varying vec4 vC;varying vec3 vK;
vec3 rnd3(float a){return fract(sin(vec3(a,a+1.7,a+4.1)*vec3(12.99,78.23,37.72))*43758.55)-.5;}
void main(){
  float k=aS.x,s=aS.y,size=aS.z,a=1.;
  vec3 e=cameraPosition,p,c=uCol;
  if(k<1.5){
    // a box of water that comes along with you. Everything in it drifts, sinks a little and rocks with the swell
    float B=k<.5?14.:44.;
    vec3 q=position*B+vec3(uT*.3+.45*sin(uT*.62),-uT*(.02+.05*s),uT*.11+.2*cos(uT*.5));
    q.xz+=uFlow.xy; // the push of a storm (weather.js). uFlow.z: how much sand it has stirred up
    q+=.3*vec3(sin(uT*.31+position.y*19.),.7*sin(uT*.23+position.x*17.),cos(uT*.27+position.z*18.));
    if(s>.86){ // these are alive: they rest, then hop
      float h=uT*(.3+s*.5)+s*90.,i=floor(h);
      q+=mix(rnd3(i+s),rnd3(i+1.+s),smoothstep(0.,.14,h-i))*.9;
    }
    p=e+mod(q-e+B*.5,B)-B*.5;
    float d=distance(p,e);
    a=(1.-smoothstep(B*.3,B*.5,d))*smoothstep(.3,1.1,d)*(k<.5?.85:.8);
    float sun=beam(p,uT)*uSun;
    float live=step(.5,fract(s*7.)),glow=pow(.5+.5*sin(uT*(.5+s*.9)+s*40.),5.)*(1.1+uStir*2.6)+.12;
    c=mix(mix(vec3(.45,.6,.8)*.5,vec3(.8,4.5,5.)*glow,live*step(.5,k)),uCol*(.8+2.6*sun),uDay);
    a*=mix(1.,.6+1.4*sun,uDay);
    c=mix(c,vec3(.34,.36,.27)*(.25+.75*uDay),uFlow.z*.75);
    a=min(1.,a*(1.+uFlow.z));
    size*=1.+uFlow.z*.9;
  }else if(k<2.5){
    // bubbles: strings of them that wobble up and grow on the way. Each spring stops for a while now and then
    vec3 o=uSeep[int(aS.w)];
    float t=uT*(.075+.02*s)+s*17.,f=fract(t),n=floor(t),h=f*20.,puff=sin(n*2.4+aS.w*1.9);
    p=o+vec3(sin(uT*1.9+s*30.+h*.6)*(.06+.012*h)+position.x*.16-.08+f*1.2,h+.05,cos(uT*1.6+s*50.+h*.5)*(.06+.012*h)+position.z*.16-.08);
    size*=.7+f*1.1;
    a=smoothstep(0.,.02,f)*smoothstep(1.,.8,f)*step(-.35,puff)*step(p.y,61.3)*.8;
    c=mix(vec3(.12,.3,.42),vec3(.85,1.,1.),uDay)*(1.+.8*beam(p,uT)*uDay);
  }else{
    // sand: hangs, spreads and settles
    float f=(uT-aS.w)/(2.6+s*1.6);
    p=position+vec3(f*.4,f*(1.-f)*.9,f*.15);
    size*=.5+1.6*sqrt(clamp(f,0.,1.));
    a=f<0.||f>1.?0.:.2*smoothstep(0.,.08,f)*(1.-f);
    c=mix(vec3(.05,.09,.13),vec3(.72,.68,.52),uDay);
  }
  // none of it inside a dry submarine
  if(uCut.x>0.){vec3 i=(uSubM*vec4(p,1.)).xyz;if(length(i.xy/uCut.xy)<1.08&&abs(i.z)<uCut.z*1.12)a=0.;}
  if(p.y>uLid)a=0.;
  vec4 v=viewMatrix*vec4(p,1.);
  if(k>1.5&&k<2.5)a*=smoothstep(.9,2.4,-v.z); // no bubble right before your eyes
  gl_Position=projectionMatrix*v;
  float z=max(-v.z,.05),px=size*projectionMatrix[1][1]*uPx/z*2.;
  a*=exp(-z*.022)*min(1.,px*px/2.6);
  if(a<.004)gl_Position=vec4(9.,9.,9.,1.);
  gl_PointSize=clamp(px,1.6,240.);
  vC=vec4(c,a);
  vK=vec3(k,s,uT*(s-.5)*.7+s*40.);
}`,
    fragmentShader:`varying vec4 vC;varying vec3 vK;
void main(){
  vec2 q=gl_PointCoord*2.-1.;float r=length(q),a=vC.a;vec3 c=vC.rgb;
  if(vK.x<.5)a*=1.-smoothstep(.3,1.,r);
  else if(vK.x<1.5){
    // no two flakes alike: torn edges, some long and thin, all slowly turning
    float C=cos(vK.z),S=sin(vK.z);q=mat2(C,S,-S,C)*q;q.y*=1.+2.6*step(.7,fract(vK.y*13.));
    float g=atan(q.y,q.x),w=.62+.17*sin(g*3.+vK.y*50.)+.12*sin(g*5.+vK.y*90.);
    a*=1.-smoothstep(w*.25,w,length(q));
  }else if(vK.x<2.5){
    // a clear middle, a bright rim, and the sky caught in its upper left
    float rim=smoothstep(.55,.88,r)*smoothstep(1.,.9,r);
    a*=.1*step(r,.95)+.8*rim+.9*(1.-smoothstep(.05,.3,length(q-vec2(-.32,-.36))))+.3*(1.-smoothstep(.05,.3,length(q-vec2(.35,.42))));
  }else{a*=1.-r*r;a*=max(a,0.)>0.?1.-smoothstep(.2,1.,r):0.;}
  if(a<.003)discard;
  gl_FragColor=vec4(c,a);
}`
  });
  m.color=u.uCol.value; // wilds.js tints it by region
  const o=new T.Points(g,m);
  o.frustumCulled=false;
  scene.add(o);

  /* springs: each 13 m square of sea floor may have one. The ten nearest are drawn */
  const have=new Map,size=new T.Vector2;
  let sx=1e9,sz=1e9,next=0,owed=0;
  const springs=(x,z)=>{
    const L=[],a=Math.floor(x/13),b=Math.floor(z/13);
    for(let i=a-3;i<=a+3;i++)for(let j=b-3;j<=b+3;j++){
      if(hash(i*1.3+5,j*2.1+9)<.55)continue;
      const X=(i+.15+.7*hash(i,j+3))*13,Z=(j+.15+.7*hash(i+7,j))*13;
      if(feetL.some(f=>Math.hypot(f.x-X,f.z-Z)<f.r+5)||city.b.some(f=>Math.hypot(f.x-X,f.z-Z)<TYPES[f.t].r+4))continue;
      L.push([Math.hypot(X-x,Z-z),i+','+j,X,Z])
    }
    L.sort((p,q)=>p[0]-q[0]);
    L.length=Math.min(L.length,SEEPS);
    const keep=new Set(L.map(l=>l[1])),free=[];
    for(const[id]of have)if(!keep.has(id))have.delete(id);
    const used=new Set(have.values());
    for(let i=0;i<SEEPS;i++)if(!used.has(i)){free.push(i);u.uSeep.value[i].y=-900}
    for(const[,id,X,Z]of L)if(!have.has(id)){
      const i=free.pop();
      have.set(id,i);
      u.uSeep.value[i].set(X,H(X,Z),Z)
    }
  };
  const silt=(x,y,z,t)=>{
    const i=next=(next+1)%SILT;
    P.set([x,y,z],i*3);
    A[i*4+3]=t;
    for(const[b,w]of[[g.attributes.position,3],[g.attributes.aS,4]]){
      b.addUpdateRange(i*w,w);
      b.needsUpdate=true
    }
  };
  for(const b of[g.attributes.position,g.attributes.aS])b.onUpload(()=>b.clearUpdateRanges());
  // call once a frame, after the camera has moved
  o.userData.step=(t,dt)=>{
    const c=cam.position,air=D.on&&(D.dry||D.in);
    // the film camera counts as swimming, so indoors it has to look where it is, or it snows in the theater
    const room=!air&&(FILM.on||SHOTS.pose)&&cellAt(c.x,c.y-.5,c.z);
    const wet=!SURFACE.air&&!UNDER.out&&!BELOW.out&&!air&&!room;
    o.visible=wet;
    if(!wet)return;
    u.uPx.value=gl.getDrawingBufferSize(size).y*.25;
    u.uSun.value=Math.min(1,LUMA(WILDS.ray));
    const v=D.on?D.v.length():0,shell=D.sub&&D.sub.i!=1?D.sub.d.cut:null;
    u.uLid.value=UNDER.deep&&UNDER.where=='lake'?UNDER.level:SURFACE.SEA-.3; // nothing drifts in the air over the lake or the sea
    u.uStir.value=mix(u.uStir.value,clamp(v/6,0,1),.04);
    if(shell)u.uCut.value.set(...shell);
    else u.uCut.value.set(0,0,0);
    g.setDrawRange(0,level>2?SILT+BUB+(DUST+FLAKE)*.45|0:level>1?SILT+BUB+(DUST+FLAKE)*.7|0:n);
    if(Math.hypot(c.x-sx,c.z-sz)>5){
      sx=c.x;
      sz=c.z;
      springs(sx,sz)
    }
    if(!D.on||v<1.6)return;
    const y=H(c.x,c.z),up=c.y-y,low=D.sub?4.5:2.3;
    if(up>low||c.y>60)return;
    owed=Math.min(3,owed+dt*v*(1-up/low)*3.2);
    while(owed>1){
      owed--;
      const x=c.x-D.v.x*.12+(R()-.5)*1.6,z=c.z-D.v.z*.12+(R()-.5)*1.6;
      silt(x,H(x,z)+.12,z,t)
    }
  };
  o.userData.springs=u.uSeep.value;
  return o
})();
function LUMA(c){return c.r*.2126+c.g*.7152+c.b*.0722}
