/* ---------- What lives in the Lantern Deep, and who was there before you ----------
   Noodle, a glowing axolotl as long as a bus, swims rounds in the Starry Lake. Now and then she comes to look at you, and sings. Small ones live
   between the mushrooms, and schools of small fish with lights on them. Then the botanist's camp on the big island, and the waterfall.
   DEEPLIFE.make(g,o) once, from under.js. DEEPLIFE.camp(kitted) builds the camp. DEEPLIFE.step(dt,t,U) while you are in the caves.
   DEEPLIFE.axolotl(k,hi) puts one in a Kit, about 2 long, nose toward +z: js/game/deepfinds.js has it in a fish tank. */
const DEEPLIFE=(()=>{
const TAU=Math.PI*2,S=Math.sin,C=Math.cos,{sheet,loft}=CREATURES,col=c=>new T.Color(c),K=DEEPKIT;
const ROSE=col('#ffc4d6'),PALE=col('#fff0ee'),GILL=col('#ff5f9a'),tone=new T.Color;

function axolotl(k,hi=true){
  const nu=hi?40:18,nv=hi?44:20;
  // head, neck, belly and the long tail, in one skin
  loft(k,[[1.02,-.02,.01,.01],[.98,-.02,.2,.07],[.88,0,.33,.15],[.7,.02,.39,.2],[.5,.02,.36,.2],[.34,.01,.24,.17],[.12,0,.235,.19],[-.16,0,.24,.19],[-.4,.01,.17,.16],[-.66,.02,.09,.12],[-.95,.03,.045,.08],[-1.25,.035,.015,.03],[-1.34,.035,.002,.004]],nu,nv,
    (u,v,x,y,z)=>{
      const belly=ss(.02,-.12,y),n=CREATURES.nz(x*9+30,z*9+y*7);
      return tone.copy(ROSE).lerp(PALE,belly*.7).lerp(GILL,.16*ss(.62,.85,n)+.12*ss(.8,1,z))
    },24);
  // fin along the back and under the tail
  const fin=(z0,z1,h,y0,up)=>sheet(k,hi?30:14,3,(u,v)=>{const z=mix(z0,z1,u),e=S(Math.min(1,u*1.15)*Math.PI*.87)*h;return[0,y0+up*(v*e)+(up>0?.1:-.05)*(1-u),z]},(u,v)=>tone.copy(ROSE).lerp(GILL,.25+.5*v),19,.3);
  fin(.05,-1.36,.24,.05,1);
  fin(-.42,-1.36,.17,.02,-1);
  // the feathers behind the head, three on each side
  for(const s of[-1,1])for(let i=0;i<3;i++){
    const a=[.95,.45,-.05][i],l=[.46,.54,.44][i],p=[],B=[s*.3,.08-i*.03,.46-i*.03];
    for(let j=0;j<=5;j++){const t=j/5;p.push([B[0]+s*C(a)*l*t,B[1]+S(a)*l*t+.07*t*t,B[2]-.32*l*t*t-.05*t])}
    k.pipe(p,.024,'#ff7fae',.35);
    const N=hi?20:6;
    for(let j=1;j<N;j++){
      const t=j/N,q=p[Math.min(4,t*5|0)],w=p[Math.min(5,(t*5|0)+1)],f=t*5%1,o=[0,1,2].map(e=>mix(q[e],w[e],f)),r=.13*(1-t*.55);
      for(const d of[-1,1])k.st(o,[o[0]+s*r*.35,o[1]+d*r,o[2]-r*.6],.009*(1.4-t),'#ff4f92',hi?5:3,.5)
    }
  }
  // stubby legs with little toes
  for(const s of[-1,1])for(const[z,l]of[[.24,.24],[-.3,.23]]){
    const e=[s*(.2+l*.62),-.17,z+.06],f=[s*(.24+l),-.27,z+.13];
    k.pipe([[s*.16,-.06,z],e,f],.045,'#ffc4d6',.1);
    for(let i=0;i<4;i++){const a=(i-1.5)*.42+.2;k.st(f,[f[0]+s*C(a)*.1,f[1]-.02,f[2]+S(a)*.1],.015,'#ffb0c8',5,.15)}
  }
  // small wide-set eyes, and the smile
  for(const s of[-1,1]){
    k.sp(.04,s*.29,.1,.83,'#1b1024',0,.8,1,1,hi?14:8);
    k.sp(.013,s*.312,.118,.85,'#ffffff',1.2,1,1,1,6);
    k.sp(.06,s*.27,-.015,.89,'#ff7fae',.25,1,.55,.5,10)
  }
  k.pipe(Array.from({length:9},(_,i)=>{const a=(i/8-.5)*2;return[a*.25,-.045+.05*a*a,.985-.13*a*a]}),.009,'#b8557c');
  return k
}

let g=null,u=null,made=false,big=null,small=null,fall=null,mLive=null;
const m4=new T.Matrix4,q4=new T.Quaternion,e4=new T.Euler(0,0,0,'YXZ'),v3=new T.Vector3,s3=new T.Vector3,w3=new T.Vector3;

/* one effect for all that swims: skin the light shines through, a tail that beats, a wave from head to tail */
const skin=()=>new T.ShaderMaterial({uniforms:u,side:T.DoubleSide,
  vertexShader:`attribute vec3 color,mk;attribute vec3 iA;varying vec3 vC,vN,vP,vO;varying float vG;
  void main(){
    vec3 p=position;float s=smoothstep(.35,-1.3,p.z);
    // iA: where the beat is, how strong it is, and 0
    p.x+=sin(iA.x+p.z*3.2)*(.03+.34*s*s)*iA.y;
    float gill=smoothstep(.3,.7,abs(p.x))*step(.1,p.z)*(1.-iA.z);
    p.z+=sin(iA.x*.7+p.y*5.)*.05*gill;p.y+=sin(iA.x*.6+abs(p.x)*6.)*.035*gill;
    vO=position;vC=color*instanceColor;vG=mk.x;vN=mat3(modelMatrix)*mat3(instanceMatrix)*normal;
    vec4 q=modelMatrix*instanceMatrix*vec4(p,1.);vP=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;
  }`,
  fragmentShader:`uniform vec3 uP,uF,uFogC;uniform float uT,uTorch,uFogD,uWaveK,uClip;uniform vec4 uWave;varying vec3 vC,vN,vP,vO;varying float vG;
  void main(){
    if(vP.y<uClip)discard;
    vec3 E=cameraPosition-vP,N=normalize(vN);float d=length(E);E/=d;if(!gl_FrontFacing)N=-N;
    float nv=max(dot(N,E),0.),rim=pow(1.-nv,2.),hq=(distance(vP,uWave.xyz)-uWave.w)/7.,wv=uWaveK*exp(-hq*hq);
    float dots=smoothstep(.985,.999,sin(vO.z*21.)*sin(vO.y*24.+vO.x*9.));
    vec3 lit=vec3(.42,.5,.62)*(.55+.45*N.y)+vec3(1.,.9,.75)*uTorch*smoothstep(.84,.97,dot(-E,uF))*nv/(1.+d*d*.012);
    vec3 c=vC*lit+vC*(vG*1.2+.16+rim*.75)*(1.+1.8*wv)+vec3(.45,1.,.95)*dots*(.7+.5*sin(uT*1.3+vO.z*4.))*step(-.9,-vO.z*0.)*.8*(1.+3.*wv);
    c+=vec3(1.)*pow(max(dot(N,normalize(E+vec3(0.,.8,0.))),0.),60.)*.25;
    gl_FragColor=vec4(mix(uFogC,c,exp(-uFogD*uFogD*d*d)),1.);
    #include <colorspace_fragment>
  }`});
function many(k,n,colors){
  const G=k.geo();
  k.B.p.length&&console.warn('deeplife: fine parts are not drawn');
  G.setAttribute('iA',new T.InstancedBufferAttribute(new Float32Array(n*3),3));
  const m=new T.InstancedMesh(G,mLive,n);
  for(let i=0;i<n;i++)m.setColorAt(i,col(colors[i%colors.length]));
  m.frustumCulled=false;
  g.add(m);
  return m
}
const set=(m,i,p,yaw,pit,roll,s,ph,amp,isFish)=>{
  m.setMatrixAt(i,m4.compose(p,q4.setFromEuler(e4.set(-pit,yaw,roll)),s3.setScalar(s)));
  m.geometry.attributes.iA.setXYZ(i,ph%(TAU*70),amp,isFish);
};
const done=m=>{m.instanceMatrix.needsUpdate=true;m.geometry.attributes.iA.needsUpdate=true};

/* Noodle's round: at every angle the spot with the most water round it, smoothed */
const loop=[],N=40;
function route(){
  const[X,Z]=K.ISLES[0],r=[];
  for(let i=0;i<N;i++){
    const a=i/N*TAU;
    let best=-1,at=26;
    for(let q=17;q<42;q++){
      let c=5;
      for(const y of[-47,-44,-41.5])for(const w of[-.12,0,.12])c=Math.min(c,-K.cav(X+S(a+w)*q,y,Z+C(a+w)*q));
      c-=Math.abs(q-24)*.04;
      if(c>best){best=c;at=q}
    }
    r.push(at)
  }
  for(let n=0;n<3;n++)r.splice(0,N,...r.map((v,i)=>(r[(i+N-1)%N]+v*2+r[(i+1)%N])/4));
  for(let i=0;i<N;i++){
    const a=i/N*TAU,x=X+S(a)*r[i],z=Z+C(a)*r[i],f=K.floorAt(x,z,-41)??-50;
    loop.push([x,clamp(f+4,-48,-42),z])
  }
}
const around=t=>{
  const f=((t%N)+N)%N,i=f|0,e=f-i,a=loop[i],b=loop[(i+1)%N];
  return v3.set(mix(a[0],b[0],e),mix(a[1],b[1],e),mix(a[2],b[2],e))
};
const noodle={p:new T.Vector3,v:new T.Vector3,yaw:0,pit:0,roll:0,ph:0,at:0,come:0,next:9,sung:20,met:false};
const pups=[];
function make(group,o){
  g=group;
  u=o.u;
  mLive=skin();
  api.spare.push(mLive);
  route();
  noodle.p.copy(around(0));
  big=many(axolotl(new Kit,!coarse),1,['#ffffff']);
  small=many(axolotl(new Kit,false),coarse?5:9,['#ffffff','#ffe2a0','#c9b0ff','#a8f0e0']);
  // the small ones each have a mushroom of their own
  const homes=K.giants.filter(m=>m.id<70).sort((a,b)=>hash(a.id,1)-hash(b.id,1));
  for(let i=0;i<small.count;i++){
    const m=homes[i%homes.length];
    pups.push({m,r:m.R*.35+2+hash(i,2),a:hash(i,3)*TAU,y:1+hash(i,4)*1.8,d:i%2?1:-1,s:.42+hash(i,5)*.2,sp:.35+hash(i,6)*.25,ph:i})
  }
  school();
  water();
  made=true
}

/* the fish: small schools that wander from spot to spot. The first one picks the way and leaves a trail, the others follow it, each a
   little behind and to the side, so a school bends round rock like a ribbon.
   KINDS: [model, color, room, how many, size, how fast]. Models: js/cavefish.js */
const FISH=[['gem',0,'VAULT',11,.36,1.5],['gem',1,'VAULT',9,.34,1.35],['veil',0,'VAULT',5,.5,.7],['gem',2,'WOOD',11,.34,1.5],['veil',1,'WOOD',5,.52,.7],
  ['gem',0,'LAKE',11,.36,1.4],['veil',0,'LAKE',5,.52,.7]];
const shoal=new T.Group,TICK=.12,LONG=80;
// open water all round, and no air: r is how much room there is
const wet9=(x,y,z,r)=>K.cav(x,y,z)<-r&&!(z<-55&&y>K.LEVEL-r-.4)&&!K.air.some(o=>y>o.y-1&&Math.hypot(x-o.x,z-o.z)<o.r+r);
const clear9=(a,b)=>{
  for(let i=1;i<=12;i++)if(!wet9(mix(a.x,b.x,i/12),mix(a.y,b.y,i/12),mix(a.z,b.z,i/12),1.1)||K.solid(mix(a.x,b.x,i/12),mix(a.y,b.y,i/12),mix(a.z,b.z,i/12)))return false;
  return true
};
function spotFor(q,out){
  const c=K[q.room];
  for(let i=0;i<12;i++){
    const a=R()*TAU,r=Math.sqrt(R())*.75;
    out.set(c.x+S(a)*r*c.rx,c.y+(R()*1.3-.9)*c.ry*.7,c.z+C(a)*r*c.rz);
    if(q.room=='LAKE')out.y=K.LEVEL-2-R()*8;
    if(wet9(out.x,out.y,out.z,1.8)&&!K.solid(out.x,out.y,out.z))return true
  }
  return false
}
function school(){
  for(const[id,hue,room,n0,size,pace]of FISH){
    const n=coarse?Math.ceil(n0*.6):n0,im=new T.InstancedMesh(CAVEFISH[id](!coarse,hue).geo(),mFish,n),q={room,n,pace,im,beat:strokes(im,n),p:new T.Vector3,to:new T.Vector3,v:new T.Vector3,way:[],t:0,
      f:Array.from({length:n},(_,i)=>({lag:i?.35+i*(id=='gem'?.16:.45)+hash(i,3)*.2:0,x:i?(hash(i,1)-.5)*1.5:0,y:i?(hash(i,2)-.5)*1.1:0,s:size*(.8+.4*hash(i,4)),ph:i*2.3,p:new T.Vector3,yaw:0}))};
    im.frustumCulled=false;
    shoal.add(im);
    for(let i=0;i<40&&!spotFor(q,q.p);i++);
    q.to.copy(q.p);
    school.all.push(q)
  }
  scene.add(shoal)
}
school.all=[];
const at9=new T.Vector3,to9=new T.Vector3;
function swim(q,dt,t,O,near){
  // the way: a slow turn toward the next spot
  if(q.p.distanceTo(q.to)<2.5||(q.wait=(q.wait||0)+dt)>16){
    q.wait=0;
    for(let i=0;i<6;i++)if(spotFor(q,to9)&&clear9(q.p,to9)){q.to.copy(to9);break}
  }
  to9.copy(q.to).sub(q.p);
  to9.multiplyScalar(q.pace*(.8+.3*S(t*.4+q.pace*9))/(to9.length()||1));
  const c=K.cav(q.p.x,q.p.y,q.p.z);
  if(c>-1.4){const e=K.normal(q.p.x,q.p.y,q.p.z);to9.addScaledVector(e,(1.4+c)*2)}
  q.v.lerp(to9,1-Math.exp(-dt*1.1));
  q.p.addScaledVector(q.v,dt);
  q.t+=dt;
  if(!q.way.length||q.t-q.way[0][3]>TICK){
    q.way.unshift([q.p.x,q.p.y,q.p.z,q.t]);
    if(q.way.length>LONG)q.way.pop()
  }
  const most=Math.max(3,Math.ceil(q.n*LIFE[level]));
  q.im.count=most;
  for(let i=0;i<most;i++){
    const f=q.f[i],W=q.way,when=q.t-f.lag;
    let j=0;
    while(j<W.length-2&&W[j+1][3]>when)j++;
    const a=W[j],b=W[Math.min(W.length-1,j+1)],e=a[3]>b[3]?clamp((a[3]-when)/(a[3]-b[3]),0,1):0;
    at9.set(mix(a[0],b[0],e)+f.x+.22*S(t*.7+f.ph),mix(a[1],b[1],e)+f.y+.16*S(t*.9+f.ph*2),mix(a[2],b[2],e)+f.x*.6+.22*C(t*.6+f.ph));
    if(near){
      const d=at9.distanceTo(lo);
      if(d<1.9)at9.addScaledVector(w3.copy(at9).sub(lo).normalize(),1.9-d)
    }
    if(!f.on){f.on=true;f.p.copy(at9)}
    w3.copy(at9).sub(f.p);
    f.p.addScaledVector(w3,1-Math.exp(-dt*3.5));
    const sp=Math.min(4,w3.length()*3.5),yaw=Math.hypot(w3.x,w3.z)>.03?Math.atan2(w3.x,w3.z):f.yaw,turn=angle(yaw-f.yaw);
    f.yaw+=turn*Math.min(1,dt*4);
    f.turn=mix(f.turn||0,clamp(turn,-1,1),Math.min(1,dt*4));
    f.ph2=(f.ph2??f.ph)+dt*(3+sp*5);
    q.beat.setXYZ(i,f.ph2%(TAU*2),.16+Math.min(.4,sp*.16),clamp(-f.turn*.6,-.5,.5));
    e4.set(clamp(-w3.y*.7,-.4,.4),f.yaw,-f.turn*.25);
    q.im.setMatrixAt(i,m4.compose(v3.set(O.x+f.p.x,O.y+f.p.y,O.z+f.p.z),q4.setFromEuler(e4),s3.setScalar(wet9(f.p.x,f.p.y,f.p.z,.1)?f.s:0)))
  }
  q.im.instanceMatrix.needsUpdate=q.beat.needsUpdate=true
}

/* the waterfall: light and water out of a crack in the wall, down into the lake */
let mFall=null;
function water(){
  const p=[],uv=[],ix=[],W=14,L=26,x0=74.5;
  const top=K.hit([x0,-30,-134],[0,1,0]),y0=top?top.p[1]-.2:-22;
  for(let j=0;j<=L;j++)for(let i=0;i<=W;i++){
    const t=j/L,q=i/W-.5,w=4.4+2.6*t;
    p.push(x0+q*w*2,mix(y0,K.LEVEL-.3,t),-138.6+2.6*Math.sqrt(t)+C(q*3)*.9);
    uv.push(i/W,(y0-mix(y0,K.LEVEL,t))/10)
  }
  for(let j=0;j<L;j++)for(let i=0;i<W;i++){const a=j*(W+1)+i,b=a+W+1;ix.push(a,b,a+1,b,b+1,a+1)}
  const q=new T.BufferGeometry;
  q.setAttribute('position',new T.Float32BufferAttribute(p,3));
  q.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  q.setIndex(ix);
  mFall=new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,side:T.DoubleSide,
    vertexShader:'varying vec2 v;varying vec3 p;void main(){v=uv;vec4 q=modelMatrix*vec4(position,1.);p=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}',
    fragmentShader:`uniform float uT,uFogD,uClip,uWaveK;uniform vec3 uFogC;uniform vec4 uWave;varying vec2 v;varying vec3 p;
    float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
    float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
    void main(){
      if(p.y<uClip)discard;
      float fall=sqrt(v.y+.05)*3.2-uT*1.5,a=n(vec2(v.x*26.,fall*1.3)),b=n(vec2(v.x*62.+9.,fall*2.4)),c=n(vec2(v.x*9.,fall*.6));
      float edge=smoothstep(0.,.13,v.x+.05*(a-.5))*smoothstep(1.,.87,v.x+.05*(b-.5)),s=smoothstep(.35,.9,a*.55+b*.45+c*.25);
      float q=(distance(p,uWave.xyz)-uWave.w)/5.;
      vec3 k=mix(vec3(.05,.42,.6),vec3(.65,1.,1.),s)*(.75+.8*s+2.*uWaveK*exp(-q*q));
      float d=distance(cameraPosition,p);
      gl_FragColor=vec4(mix(uFogC,k,exp(-uFogD*uFogD*d*d)),edge*(.42+.55*s));
      #include <colorspace_fragment>
    }`});
  api.spare.push(mFall);
  fall=new T.Mesh(q,mFall);
  fall.renderOrder=4;
  g.add(fall)
}

/* the botanist's camp, on the big island */
function*camp(kitted){
  const k=new Kit,f=(x,z)=>K.floorAt(x,z,-33)??-36.4,CX=77.5,CZ=-103.5,at=(x,z,ry,h)=>k.at(CX+x,f(CX+x,CZ+z),CZ+z,ry,h);
  // for things that stand on a slope: they lean with the ground
  const lean=(x,z,ry,h)=>{
    const X=CX+x,Z=CZ+z,n=new T.Vector3(f(X-.8,Z)-f(X+.8,Z),1.6,f(X,Z-.8)-f(X,Z+.8)).normalize(),q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),n),was=k.o;
    q.multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),ry));
    k.o=new T.Matrix4().compose(new T.Vector3(X,f(X,Z)-.03,Z),q,new T.Vector3(1,1,1));
    h();
    k.o=was
  };
  // a tent, open in front, with a cot in it
  lean(-1.1,-6.1,.7,()=>{
    for(const s of[-1,1]){
      const p=new T.BufferGeometry;
      p.setAttribute('position',new T.Float32BufferAttribute([0,2.2,-1.7,0,2.2,1.7,s*1.6,0,-1.9,s*1.6,0,1.9].map((v,i)=>v+(i%3==1?-.03:0)),3));
      p.setIndex(s>0?[0,1,2,2,1,3]:[0,2,1,2,3,1]);
      p.computeVertexNormals();
      k.add(p,'#f0913f',.12,null,17);
      k.st([0,2.25,s*1.75],[s*.02,-.1,s*1.8],.035,'#8a6a45',8);
      k.st([0,2.2,s*1.7],[0,0,s*3.1],.012,'#e8dcc0',4)
    }
    k.st([0,2.24,-1.8],[0,2.24,1.8],.035,'#8a6a45',8);
    k.rb(.8,.12,1.9,.05,-.45,.42,-.2,'#4f7f8f');
    k.rb(.6,.14,.4,.06,-.45,.55,-.95,'#f4ead0');
    for(const x of[-.8,-.1])for(const z of[-1,.6])k.st([x,0,z],[x,.38,z],.02,'#8a6a45',6);
    k.rb(.42,.3,.42,.04,.55,.15,-.9,'#7d5a3a');
    k.cy(.09,.09,.22,.55,.42,-.9,'#ffd27a',1.3,12)
  });
  // the desk: planks on two crates, a microscope, a lamp and far too many jars
  at(1.6,-2.2,-.35,()=>{
    for(const x of[-.85,.85])k.rb(.6,1.5,.6,.03,x,-.03,0,'#80603f');
    k.rb(2.7,.07,.86,.02,0,.76,0,'#a37b50');
    k.cy(.13,.15,.05,-.5,.82,.05,'#2f3a44',0,16);
    k.st([-.5,.84,-.02],[-.5,1.12,-.06],.028,'#c9a24a',8);
    k.st([-.5,1.14,-.1],[-.5,.95,.1],.045,'#c9a24a',10);
    k.cy(.16,.19,.05,.95,.82,-.05,'#3a464e',0,16);
    k.cy(.12,.12,.3,.95,1,-.05,'#ffcf78',1.5,14);
    k.la([[.17,0],[.14,.05],[.05,.09],[0,.1]],.95,1.15,-.05,'#3a464e',0,16);
    for(let i=0;i<6;i++){
      const x=-.15+(i%3)*.27,z=-.22+(i/3|0)*.3;
      k.cy(.075,.075,.17,x,.88,z,K.HUE[i%4],.75,12);
      k.cy(.08,.08,.03,x,.98,z,'#c49a5a',0,12)
    }
    k.rb(.34,.025,.26,.01,-1,.81,.12,'#f6efd8',.3);
    k.rb(.34,.03,.26,.01,-1.02,.835,.12,'#7a2f3a',.1);
    k.cy(.22,.2,.92,.1,-.05,.85,'#80603f',0,16)
  });
  // a garden in rows: mushrooms in pots, each with a stick and a label
  lean(4.6,1.4,.3,()=>{
    for(let i=0;i<12;i++){
      const x=(i%4)*.75-1.1,z=(i/4|0)*.8-.8,s=.24+.2*hash(i,7);
      k.la([[0,0],[.15,0],[.2,.24],[.22,.25],[.19,.26],[.17,.21],[0,.21]],x,0,z,'#c07048',0,18);
      k.at(x,.2,z,i,()=>MUSHROOMS.lantern(k,s,K.HUE[i%4],i+20));
      k.st([x+.24,0,z],[x+.24,.3,z],.01,'#a37b50',4);
      k.bx(.14,.09,.01,x+.24,.33,z,'#f6efd8',0,.2)
    }
  });
  // a string of lights from the great mushroom to a pole
  {
    const a=[83.3,f(84,-111)+4.6,-112.2],px=74.5,pz=-99.6,b=[px,f(px,pz)+3,pz],p=[];
    for(let i=0;i<=14;i++){const t=i/14;p.push([mix(a[0],b[0],t),mix(a[1],b[1],t)-S(t*Math.PI)*.9,mix(a[2],b[2],t)])}
    k.pipe(p,.014,'#2a323a');
    k.st([px,f(px,pz)-.4,pz],[px,b[1]+.1,pz],.05,'#8a6a45',8);
    p.forEach((q,i)=>{if(i&&i<14){k.sp(.085,q[0],q[1]-.12,q[2],['#ffd27a','#ff9d6c','#ffe8b0'][i%3],1.7,1,1.25,1,10)}})
  }
  // a folding chair facing the water, a gramophone, a pair of boots, and the small boat, pulled ashore
  at(-.5,1.5,2.9,()=>{
    for(const s of[-1,1]){k.st([s*.3,0,.3],[s*.3,.95,-.35],.022,'#c9d2d6',6);k.st([s*.3,0,-.3],[s*.3,.5,.3],.022,'#c9d2d6',6)}
    k.rb(.58,.04,.5,.02,0,.45,.02,'#d85a4a');
    k.add(new T.BoxGeometry(.58,.46,.03),'#d85a4a',0,k.m(0,.76,-.24,-.42),17)
  });
  at(.7,3.1,-.4,()=>{
    k.rb(.46,.26,.46,.03,0,.13,0,'#6d4630');
    k.cy(.18,.18,.02,0,.28,0,'#17191d',0,24);
    k.la([[.03,0],[.05,.14],[.1,.26],[.22,.36],[.3,.4]],0,.3,-.16,'#d9ab45',.05,24)
  });
  lean(-3.9,-.1,.25,()=>{
    // a dinghy, upside down: the hull is a stretched half ball
    const q=new T.SphereGeometry(1,26,12,0,TAU,0,Math.PI/2);
    k.add(q,'#f4efe2',0,k.m(0,.05,0,0,0,0,.72,.52,1.65),21);
    k.pipe([-1.2,-.8,-.4,0,.4,.8,1.2].map(a=>[0,.05+.53*Math.cos(a),1.66*S(a)]),.035,'#c23d33');
    for(const s of[-1,1])k.sign('OUT OF OFFICE',1,s*.73,.24,0,s*Math.PI/2,'#c23d33','#f4efe2')
  });
  DEEPKIT.stick([CX+.75,f(CX+1.6,CZ-2.2),CZ-1.9],[CX+2.45,f(CX+1.6,CZ-2.2)+.6,CZ-2.5],.5);
  yield*kitted(k,60);
  for(const s of k.signs)g.add(signMesh(s))
}

const api={axolotl,make,camp,noodle,loop,shoal,schools:school.all,spare:[],get made(){return made},
  load(){noodle.come=0}
};
const lo=new T.Vector3;
api.step=(dt,t,U0)=>{
  if(!made)return;
  const O=U0.O,p=cam.position,here=U0.where;
  lo.set(p.x-O.x,p.y-O.y,p.z-O.z);
  big.visible=here!='wood'||lo.z<-24;
  fall.visible=big.visible;
  small.visible=here=='wood'||!here;
  if(big.visible){
    const n=noodle;
    let speed=2.6;
    n.come-=dt;
    // she comes by herself: soon after you reach the lake, and every minute or two after that
    if(here=='lake'&&D.on&&!menuUp&&!FILM.on&&(n.next-=dt)<0){
      n.next=70+R()*60;
      n.come=26
    }
    if(n.come>0){
      // to a spot in front of you, just under the surface, and then she only looks
      w3.set(-S(cam.rotation.y),0,-C(cam.rotation.y));
      v3.copy(lo).addScaledVector(w3,9);
      v3.y=Math.min(K.LEVEL-1.1,lo.y-.4);
      for(let i=0;i<6&&K.cav(v3.x,v3.y,v3.z)>-2.2;i++)v3.lerp(around(n.at),.25);
      speed=5
    }else{
      if(n.p.distanceTo(around(n.at))<7)n.at+=dt*.55;
      around(n.at+1);
      v3.y+=S(t*.13)*1.4
    }
    w3.copy(v3).sub(n.p);
    const d=w3.length(),stay=n.come>0&&d<3;
    w3.multiplyScalar(Math.min(speed,d*.6)/(d||1));
    n.v.lerp(w3,1-Math.exp(-dt*.9));
    // she goes round rock, not through it
    const c=K.cav(n.p.x,n.p.y,n.p.z);
    if(c>-2.6){const q=K.normal(n.p.x,n.p.y,n.p.z);n.v.addScaledVector(q,dt*(2.6+c)*2.4)}
    n.p.addScaledVector(n.v,dt);
    n.p.y=Math.min(n.p.y,K.LEVEL-.9);
    const h=Math.hypot(n.v.x,n.v.z),to=stay?Math.atan2(lo.x-n.p.x,lo.z-n.p.z):h>.15?Math.atan2(n.v.x,n.v.z):n.yaw,a=angle(to-n.yaw);
    n.yaw+=clamp(a,-1,1)*Math.min(1,dt*1.1);
    n.roll=mix(n.roll,clamp(-a*.35,-.3,.3),Math.min(1,dt*1.5));
    n.pit=mix(n.pit,stay?.12:clamp(n.v.y/(h+1.2),-.4,.4),Math.min(1,dt));
    n.ph+=dt*(1.1+n.v.length()*.75);
    set(big,0,n.p,n.yaw,n.pit,n.roll,5,n.ph,.55+Math.min(.5,n.v.length()*.14),0);
    done(big);
    n.sung-=dt;
    const far=n.p.distanceTo(lo);
    if((n.come>0&&far<13&&n.sung<18||n.sung<0&&far<45)&&!menuUp){
      n.sung=n.come>0?26:34+R()*30;
      if(far<26)U0.wave(n.p.x,n.p.y,n.p.z);
      SOUND.croon(ss(60,8,far)*.9+.1,clamp((n.p.x-lo.x)/20,-.7,.7))
    }
    if(far<16&&!n.met&&!menuUp&&D.on&&!FILM.on){n.met=true;say('That is the biggest smile in the sea')}
  }
  if(small.visible){
    pups.forEach((q,i)=>{
      const m=q.m,X=m.x+m.lx*.2,Z=m.z+m.lz*.2;
      // they circle their mushroom, stop now and then, and turn to look at you when you are near
      const rest=ss(.55,.8,S(t*.21+q.ph*2.3)),look=lo.distanceTo(v3.set(X+S(q.a)*q.r,m.y+q.y,Z+C(q.a)*q.r))<5?1:0;
      const go=(1-rest)*(1-look*.85);
      q.a+=dt*q.sp*q.d*go/(q.r*.45);
      q.b=mix(q.b||0,go,Math.min(1,dt*2));
      v3.set(X+S(q.a)*q.r,m.y+q.y+S(t*.6+q.ph)*.25,Z+C(q.a)*q.r);
      v3.y=Math.max(v3.y,(q.f??=K.floorAt(v3.x,v3.z,m.y+4)??m.y)+.5);
      if((i+(t*7|0))%9==0)q.f=K.floorAt(v3.x,v3.z,v3.y+1)??q.f;
      const along=q.a+q.d*Math.PI/2,to=look?Math.atan2(lo.x-v3.x,lo.z-v3.z):along;
      q.yaw=(q.yaw??along)+angle(to-(q.yaw??along))*Math.min(1,dt*2.5);
      q.t=(q.t||q.ph)+dt*(1.6+q.b*4.5);
      set(small,i,v3,q.yaw,S(t*.6+q.ph)*.08,0,q.s,q.t,.4+q.b*.6,0)
    });
    done(small)
  }
  for(const q of school.all){
    q.im.visible=q.room=='LAKE'?big.visible:here=='wood'||here==q.room.toLowerCase()||!here;
    if(q.im.visible)swim(q,dt,t,O,D.on)
  }
};
return api
})();
