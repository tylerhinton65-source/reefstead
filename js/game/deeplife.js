/* ---------- What lives in the Lantern Deep, and who was there before you ----------
   Noodle, an axolotl as long as a bus (js/axolotl.js), swims rounds in the Starry Lake. Now and then she comes up beside you, looks at you,
   keeps you company for a bit and dives. Small ones live between the willows, and schools of small fish with lights on them. Then the river
   that falls into the lake. The botanist's camp is in js/game/deepcamp.js.
   DEEPLIFE.make(g,o) once, from under.js. DEEPLIFE.step(dt,t,U) while you are in the caves. */
const DEEPLIFE=(()=>{
const TAU=Math.PI*2,S=Math.sin,C=Math.cos,col=c=>new T.Color(c),K=DEEPKIT;

let g=null,u=null,made=false,big=null,small=null,fall=null,mLive=null;
const m4=new T.Matrix4,q4=new T.Quaternion,e4=new T.Euler(0,0,0,'YXZ'),v3=new T.Vector3,s3=new T.Vector3,w3=new T.Vector3;

/* one effect for all that swims: skin the light shines through, a tail that beats, a wave from head to tail */
const skin=()=>new T.ShaderMaterial({uniforms:u,side:T.DoubleSide,
  vertexShader:`attribute vec3 color,mk;attribute vec3 iA;varying vec3 vC,vN,vP,vO;varying float vG,vK;
  void main(){
    vec3 p=position;float s=smoothstep(.35,-1.4,p.z),soft=step(mk.y,20.);
    // iA: where the beat is, how strong it is, and 0
    p.x+=sin(iA.x+p.z*3.2)*(.03+.36*s*s)*iA.y;
    // the feathers sway, the ends the most, and fold back when she hurries
    float gill=soft*smoothstep(.12,.6,length(position.xy))*step(.1,p.z);
    p.z+=(sin(iA.x*.55+p.y*6.+p.x*2.)*.05-.1*iA.y)*gill;p.y+=sin(iA.x*.45+abs(p.x)*5.+position.x)*.04*gill;p.x+=sin(iA.x*.4+p.y*4.)*.02*gill;
    // the legs paddle, one pair against the other
    float leg=(1.-soft)*smoothstep(.17,.38,abs(p.x))*smoothstep(-.07,-.17,p.y)*step(p.z,.5),ph=iA.x*.62+(p.x>0.?3.14:0.)+(position.z<0.?1.7:0.);
    p.z+=(sin(ph)*.13-.05*iA.y)*leg;p.y+=max(cos(ph),0.)*.07*leg;
    vO=position;vC=color*instanceColor;vG=mk.x;vK=mk.y;vN=mat3(modelMatrix)*mat3(instanceMatrix)*normal;
    vec4 q=modelMatrix*instanceMatrix*vec4(p,1.);vP=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;
  }`,
  fragmentShader:`uniform vec3 uP,uF,uFogC;uniform float uT,uTorch,uFogD,uWaveK,uClip;uniform vec4 uWave;varying vec3 vC,vN,vP,vO;varying float vG,vK;
  void main(){
    if(vP.y<uClip)discard;
    vec3 E=cameraPosition-vP,N=normalize(vN);float d=length(E);E/=d;if(!gl_FrontFacing)N=-N;
    float nv=max(dot(N,E),0.),rim=pow(1.-nv,2.),hq=(distance(vP,uWave.xyz)-uWave.w)/7.,wv=uWaveK*exp(-hq*hq);
    // a row of small lights along each side
    vec2 q=vec2(fract(vO.z*7.5)-.5,(vO.y-.05-.018*sin(vO.z*7.))*7.5);
    float body=step(23.5,vK),row=body*smoothstep(.19,.08,length(q))*step(vO.z,.38)*step(-1.2,vO.z)*step(.03,abs(vO.x));
    vec3 lit=vec3(.42,.5,.62)*(.55+.45*N.y)+vec3(1.,.9,.75)*uTorch*.8*smoothstep(.84,.97,dot(-E,uF))*(.25+.75*nv)/(1.+d*d*.012);
    // light goes in and comes out redder where she is thin
    vec3 thin=mix(vec3(1.),vec3(1.,.5,.52),body*(.3+.5*nv*(1.-vC.g)));
    vec3 c=vC*lit+vC*thin*(vG*1.25+.2+rim*.7*vec3(1.,.72,.86))*(1.+1.8*wv); c=mix(c,vec3(.25,1.05,1.)*(1.+2.*wv),row*(.65+.35*sin(uT*1.3+vO.z*4.)));
    if(vK>22.5&&vK<23.5)c=vC*lit*.8;
    c+=vec3(.9,.97,1.)*(pow(max(dot(N,normalize(E+vec3(0.,.9,0.))),0.),70.)*.35+pow(max(dot(N,normalize(E+vec3(0.,1.4,0.))),0.),12.)*.06)*body;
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
  big=many(AXOLOTL.build(new Kit,!coarse),1,['#ffffff']);
  small=many(AXOLOTL.build(new Kit,false),coarse?5:9,['#ffffff','#ffe2a0','#c9b0ff','#a8f0e0']);
  // the small ones each have a tree of their own
  const homes=K.giants.filter(m=>m.id<900).sort((a,b)=>hash(a.id,1)-hash(b.id,1));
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
  const p=[],uv=[],ix=[],W=14,B=K.BROOK,row=[],lip=B[B.length-1],P=new T.CatmullRomCurve3(B.map(q=>new T.Vector3(q[0],q[1]-q[3]*.5,q[2]))),n=34;
  // the river: along the floor of its own tunnel, over the edge
  let run=0,was=null;
  for(let j=0;j<=n;j++){
    const t=j/n,m=P.getPoint(t),d=P.getTangent(t),e=t*(B.length-1),i=Math.min(B.length-2,e|0),r=mix(B[i][3],B[i+1][3],e-i)*.98,l=Math.hypot(d.x,d.z);
    if(was)run+=m.distanceTo(was);
    was=m;
    row.push({x:m.x,y:m.y,z:m.z,sx:d.z/l*r,sz:-d.x/l*r,v:run,c:0})
  }
  // then down, wider and wider
  const top=row[n],L=26;
  for(let j=1;j<=L;j++){
    const t=j/L,w=(lip[3]*.98+1.7*t);
    row.push({x:top.x+(74.5-top.x)*t,y:mix(top.y,K.LEVEL-.3,t*t*.55+t*.45),z:top.z+4.6*Math.sqrt(t),sx:mix(top.sx,Math.sign(top.sx)*w,Math.min(1,t*4)),sz:top.sz*(1-Math.min(1,t*4)),v:run+(top.y-K.LEVEL)*t*.55,c:t})
  }
  row.forEach((o,j)=>{
    for(let i=0;i<=W;i++){
      const s=i/W*2-1;
      p.push(o.x+o.sx*s,o.y+.05*S(s*9+j*1.7)*(1-o.c),o.z+o.sz*s+C(s*1.5)*.9*Math.min(1,o.c*3));
      uv.push(i/W,o.v/10)
    }
  });
  for(let j=0;j<row.length-1;j++)for(let i=0;i<W;i++){const a=j*(W+1)+i,b=a+W+1;ix.push(a,b,a+1,b,b+1,a+1)}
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
      float fall=v.y*3.4-uT*1.5,a=n(vec2(v.x*26.,fall*1.3)),b=n(vec2(v.x*62.+9.,fall*2.4)),c=n(vec2(v.x*9.,fall*.6));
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

const api={make,noodle,loop,shoal,schools:school.all,spare:[],get made(){return made},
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
      // up beside you, a little in front, so that her back and feathers break the water. She stays there while you swim on
      const side=cam.rotation.y-(n.side??=S(cam.rotation.y)*(n.p.z-lo.z)<C(cam.rotation.y)*(n.p.x-lo.x)*-1?-1:1)*.75;
      w3.set(-S(side),0,-C(side));
      v3.copy(lo).addScaledVector(w3,10.5);
      v3.y=Math.min(K.LEVEL-.6,lo.y+.2);
      for(let i=0;i<6&&K.cav(v3.x,v3.y,v3.z)>-2.2;i++)v3.lerp(around(n.at),.25);
      speed=5
    }else{
      if(n.side){
        // down again, to the nearest spot of her round
        n.side=undefined;
        let far=1e9;
        loop.forEach((q,i)=>{const e=Math.hypot(q[0]-n.p.x,q[2]-n.p.z);if(e<far){far=e;n.at=i}})
      }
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
    n.p.y=Math.min(n.p.y,K.LEVEL-.6);
    const h=Math.hypot(n.v.x,n.v.z),to=stay?Math.atan2(lo.x-n.p.x,lo.z-n.p.z)-.45*(n.side||1):h>.15?Math.atan2(n.v.x,n.v.z):n.yaw,a=angle(to-n.yaw);
    n.yaw+=clamp(a,-1,1)*Math.min(1,dt*1.1);
    n.roll=mix(n.roll,clamp(-a*.35,-.3,.3),Math.min(1,dt*1.5));
    n.pit=mix(n.pit,stay?.2:clamp(n.v.y/(h+1.2),-.4,.4),Math.min(1,dt));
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
      // they circle their tree, stop now and then, and turn to look at you when you are near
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
