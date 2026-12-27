/* ---------- The cast: people who look real, made from ready-made ones ----------
   Jerry and Nora come from the Microsoft Rocketbox library (free to use and sell, its licence is in every file in people/), repainted for this game.
   Everybody else is still modelled in js/people.js and moved by folk.js. A person here is a skin over 80 bones with two pictures, moved by recordings.
   people/<name>.js holds a body and its pictures, people/moves.js the recordings. They are only fetched when somebody asks for them:
   CAST.get('jerry') is 0 while loading, 1 when Jerry is there and -1 if Jerry can't be loaded (then use FOLK).
   CAST.rig(id) gives a body, CAST.pose(c,dt,clock) moves it by the same c.pose, c.says, c.mood, c.you and c.wave as FOLK.pose.
   The pictures are inside the .js files because the Windows app opens the game from disk, where a picture file can't go on a model. */
const CAST=(()=>{
const VERSION=1,SEX={jerry:'m',nora:'f'}; // raise VERSION whenever a file in people/ changes, or browsers keep the old one
const all={};
let clips=null,names=null;

/* ---- paint: the same light as everything else, plus skin that lets a little light in ----
   Surface kinds only used here: 60 clothes, 61 skin and hair on the head, 62 eyes, 63 inside of the mouth, 64 loose hair */
KINDS.cast=[];
const uSmooth={value:.72};
function paint(map,normalMap){
  // one effect for all of it: a flat bump picture and a cut-out edge cost nothing, a second effect costs loading time
  const m=wet(std({map,normalMap,side:T.DoubleSide,alphaTest:.35,envMapIntensity:.45}),{kinds:'cast'}),base=m.onBeforeCompile;
  m.onBeforeCompile=s=>{
    base(s);
    s.uniforms.uSmooth=uSmooth;
    s.fragmentShader='uniform float uSmooth;\n'+s.fragmentShader
      .replace('#include <metalnessmap_fragment>',`#include <metalnessmap_fragment>
        roughnessFactor=kd(60.)?.86:kd(61.)?.62:kd(62.)?.12:kd(64.)?.55:.9;`.replace(/kd\((\d+)\.\)/g,'(abs(vMk.y-$1.)<.5)'))
      .replace('float rm=1.-abs(dot(normal,normalize(vViewPosition)));',`float rm=1.-abs(dot(normal,normalize(vViewPosition)));
        {float K=vMk.y;vec3 Lk=normalize((viewMatrix*vec4(.35,.8,.45,0.)).xyz);float wr=dot(normal,Lk);
          if(abs(K-61.)<.5)outgoingLight+=diffuseColor.rgb*vec3(1.,.42,.3)*smoothstep(.06,.2,diffuseColor.r)*(.11*smoothstep(-.6,.2,wr)*smoothstep(.8,.1,wr)+.12*rm*rm);
          else if(abs(K-62.)<.5){vec3 h=normalize(normalize(vViewPosition)+normalize((viewMatrix*vec4(.3,.8,.25,0.)).xyz+vec3(0.,0.,.9)));outgoingLight=outgoingLight*.82+vec3(.8)*smoothstep(.986,.994,dot(normal,h));}
          else if(abs(K-63.)<.5)outgoingLight=diffuseColor.rgb*.42;                       // no lamp reaches in there
          else if(abs(K-64.)<.5)outgoingLight+=diffuseColor.rgb*.35*rm*rm;}`)
  };
  m.customProgramCacheKey=()=>'cast';
  return m
}
const dot4=(r,g,b)=>{const t=new T.DataTexture(new Uint8Array([r,g,b,255]),1,1);t.needsUpdate=true;return t};
const flat=dot4(128,128,255),white=dot4(255,255,255);
white.colorSpace=T.SRGBColorSpace;

/* ---- fetching ---- */
const src={};
function fetchJs(n){
  if(src[n])return;
  src[n]=document.createElement('script');
  src[n].src=`people/${n}.js?v=${VERSION}`;
  src[n].onerror=()=>src[n].bad=true;
  document.head.append(src[n])
}
function get(id){
  fetchJs('moves');
  fetchJs(id);
  const a=all[id];
  if(src[id].bad||src.moves.bad||a&&a.bad)return-1;
  return a&&a.ready&&clips?1:0
}
const bytes=t=>Uint8Array.from(atob(t),c=>c.charCodeAt(0)).buffer;
function moves(n,H,data){
  const b=bytes(data);
  let at=0;
  names=n;
  for(const s in H)for(const k in H[s]){
    const c=H[s][k];
    c.q=new Int16Array(b,at,c.n*n.length*4);
    at+=c.q.byteLength;
    c.p=new Int16Array(b,at,c.n*3);
    at+=c.p.byteLength
  }
  clips=H
}
async function picture(url,color){
  const i=new Image;
  i.src=url;
  await i.decode();
  let from=i;
  if(coarse&&i.width>1024){ // a phone's screen can't show more
    from=document.createElement('canvas');
    from.width=from.height=1024;
    from.getContext('2d').drawImage(i,0,0,1024,1024)
  }
  const t=new T.Texture(from);
  if(color)t.colorSpace=T.SRGBColorSpace;
  t.anisotropy=8;
  t.needsUpdate=true;
  gl.initTexture(t); // one at a time as they arrive, not all in the frame they first show
  return t
}
// a file in people/ calls this: H says how the numbers in data are laid out
function got(id,H,data,pics){
  const a=all[id]={ready:false,H,sex:SEX[id]||'m'},b=bytes(data),n=H.n;
  let at=0;
  const take=(A,k)=>{const r=new A(b,at,k);at+=Math.ceil(r.byteLength/4)*4;return r};
  const g=a.geo=new T.BufferGeometry,att=(k,v,s,norm)=>g.setAttribute(k,new T.BufferAttribute(v,s,norm));
  att('position',Float32Array.from(take(Int16Array,n*3),x=>x/8192),3);
  att('normal',new Int8Array(take(Int8Array,n*3)),3,true);
  const uv=new Float32Array(take(Float32Array,n*2));
  att('uv',uv,2);
  att('skinIndex',Uint16Array.from(take(Uint8Array,n*4)),4);
  att('skinWeight',new Uint8Array(take(Uint8Array,n*4)),4,true);
  att('color',new Uint8Array(n*3).fill(255),3,true);
  const idx=[],mk=new Float32Array(n*3);
  H.i.forEach((k,j)=>{
    const t=take(Uint16Array,k);
    g.addGroup(idx.length,k,j);
    for(const v of t){
      idx.push(v);
      const x=uv[v*2],y=uv[v*2+1];
      // on the head's picture the mouth and the eye sit in the corner below the neck
      mk[v*3+1]=j==1?60:j==2?64:y<.16&&x>.2&&x<.36?62:y<.405&&x<.225?63:61;
      mk[v*3+2]=-1
    }
  });
  g.setIndex(idx);
  att('mk',mk,3);
  g.morphTargetsRelative=true;
  g.morphAttributes.position=H.m.map(k=>{
    const v=take(Uint16Array,k),d=take(Int16Array,k*3),f=new Float32Array(n*3);
    v.forEach((q,i)=>{for(let e=0;e<3;e++)f[q*3+e]=d[i*3+e]/65536});
    return new T.BufferAttribute(f,3)
  });
  Promise.all([picture(pics.head,1),picture(pics.head_normal),picture(pics.body,1),picture(pics.body_normal),pics.opacity?picture(pics.opacity,1):white]).then(p=>{
    a.pics=p;
    a.mats=[paint(p[0],p[1]),paint(p[2],p[3]),paint(p[4],flat)];
    a.ready=true
  },()=>a.bad=true)
}

/* ---- a body ---- */
function rig(id){
  const a=all[id],H=a.H,g=new T.Group,bones=H.b.map(([n])=>{const b=new T.Bone;b.name=n;return b}),J={},from=new T.Matrix4,one=new T.Vector3(1,1,1);
  const place=H.b.map(([,,p,q])=>new T.Matrix4().compose(new T.Vector3(...p),new T.Quaternion(...q),one));
  H.b.forEach(([n,u],i)=>{
    J[n]=bones[i];
    (u<0?g:bones[u]).add(bones[i]);
    if(u>=0)from.copy(place[u]).invert().multiply(place[i]);else from.copy(place[i]);
    from.decompose(bones[i].position,bones[i].quaternion,bones[i].scale)
  });
  g.updateMatrixWorld(true);
  const body=new T.SkinnedMesh(a.geo,a.mats);
  body.bind(new T.Skeleton(bones),new T.Matrix4);
  body.frustumCulled=false;
  body.castShadow=body.receiveShadow=true;
  g.add(body);
  for(const i in H.f)bones[i].quaternion.fromArray(H.f[i]); // relaxed fingers
  const eye=['LEye','REye'].map(n=>({b:J[n],q:J[n].quaternion.clone()}));
  g.visible=false;
  return{g,j:J,body,id,cast:true,w:{id,size:1},moves:clips[a.sex],drive:names.map(n=>J[n]),wt:{idle:1},t:{},eye,face:[0,0,0,0,0,0,0,0],turn:[0,0],look:[0,0],
    blink:2,dart:0,to:[0,0],u:{uFeel:{value:new T.Vector4}}}
}

/* ---- moving ---- */
const qA=new T.Quaternion,qB=new T.Quaternion,qC=new T.Quaternion,vA=new T.Vector3,vB=new T.Vector3,vC=new T.Vector3,eul=new T.Euler(0,0,0,'YXZ');
const read=(q,A,i)=>q.set(A[i]/32767,A[i+1]/32767,A[i+2]/32767,A[i+3]/32767);
// turn a bone about directions seen from the front of the whole body, on top of what it is doing
function nudge(r,b,q){
  b.parent.updateWorldMatrix(true,false);
  b.parent.getWorldQuaternion(qB).premultiply(r.back);
  b.quaternion.premultiply(qB).premultiply(q).premultiply(qB.invert())
}
// point a limb somewhere: b is the bone, n the next one along
function aim(r,b,n,x,y,z,k){
  b.updateWorldMatrix(true,true);
  vA.setFromMatrixPosition(n.matrixWorld).sub(vB.setFromMatrixPosition(b.matrixWorld)).normalize().applyQuaternion(r.back);
  qA.setFromUnitVectors(vA,vC.set(x,y,z).normalize());
  nudge(r,b,qC.identity().slerp(qA,k))
}
function pose(c,dt,clock){
  const r=c.r,g=r.g,go=c.pose=='walk'&&c.speed>.05,say=c.says||0,loud=c.mood&&c.mood[1]>.55;
  const want=c.pose=='sit'?'sit':go?'walk':'',k=1-Math.exp(-dt*(c.pose=='sit'||r.wt.sit>.02?30:7));
  // how much of each recording to use. They fade into each other
  for(const n in r.moves){
    let to=n==want?1:0;
    if(!want)to=n=='idle'?1-say:n=='talk'?(loud&&r.moves.mad?0:say):n=='mad'?(loud?say:0):0;
    r.wt[n]=mix(r.wt[n]||0,to,k)
  }
  let sum=0;
  vC.set(0,0,0);
  for(const n in r.moves){
    const w=r.wt[n],m=r.moves[n];
    if(w<.004)continue;
    // a walk keeps step with the ground, the others with the clock
    const t=r.t[n]=m.go?(c.stride||0)/m.go%1*m.n:((r.t[n]??(c.i*31)%m.n)+dt/m.d*m.n)%m.n,i=Math.floor(t),f=t-i,o=(i+1)%m.n,N=names.length*4,h=w/(sum+=w);
    r.drive.forEach((b,j)=>{
      read(qA,m.q,i*N+j*4).slerp(read(qB,m.q,o*N+j*4),f);
      if(h>=1)b.quaternion.copy(qA);else b.quaternion.slerp(qA,h)
    });
    for(let e=0;e<3;e++)vC.setComponent(e,mix(vC.getComponent(e),mix(m.p[i*3+e],m.p[o*3+e],f)/8192,h))
  }
  r.j.Pelvis.position.copy(vC);
  g.position.copy(c.p);
  g.rotation.set(0,c.yaw,0);
  g.updateMatrixWorld(true);
  r.back=(r.back||new T.Quaternion).setFromAxisAngle(vA.set(0,1,0),-c.yaw);
  if(c.wave>clock&&c.pose!='sit')wave(r,ss(0,.4,c.wave-clock)*ss(0,.35,r.wave=(r.wave||0)+dt),clock);else r.wave=0;
  // the head turns to whoever they talk to. The recording still nods along
  let yaw=0,pit=0;
  const J=r.j,to=c.you?vA.set(c.you.p.x,cam.position.y,c.you.p.z):null;
  J.Head.updateWorldMatrix(true,false);
  if(to){
    vB.setFromMatrixPosition(J.Head.matrixWorld);
    vB.y+=.08;
    to.sub(vB);
    yaw=clamp(angle(Math.atan2(to.x,to.z)-c.yaw),-1.1,1.1);
    pit=clamp(-Math.atan2(to.y,Math.hypot(to.x,to.z)),-.6,.6)
  }
  const see=to?1:0,s=1-Math.exp(-dt*5);
  r.see=mix(r.see||0,see,s);
  // where the recording holds the head, seen from the front: mostly undone while they look at you
  J.Head.getWorldQuaternion(qA).premultiply(r.back).multiply(r.head0||(r.head0=headRest(r)));
  eul.setFromQuaternion(qA);
  r.turn[0]=mix(r.turn[0],yaw,s);
  r.turn[1]=mix(r.turn[1],pit,s);
  const hy=(r.turn[0]*.85-eul.y*.85)*r.see,hx=(r.turn[1]*.8-eul.x*.75)*r.see,hz=-eul.z*.6*r.see;
  nudge(r,J.Neck,qC.setFromEuler(eul.set(hx*.4,hy*.4,0)));
  nudge(r,J.Head,qC.setFromEuler(eul.set(hx*.6,hy*.6,hz)));
  features(r,c,dt,clock,to?yaw-r.turn[0]*.85:0,to?pit-r.turn[1]*.8:0)
}
const headRest=r=>new T.Quaternion(...all[r.id].H.b.find(b=>b[0]=='Head')[3]).invert();
function wave(r,k,clock){
  const J=r.j,m=Math.sin(clock*8.5);
  aim(r,J.R_UpperArm,J.R_Forearm,-.62,-.62,.42,k);
  aim(r,J.R_Forearm,J.R_Hand,-.22-.26*m,.95,.28,k);
  // then turn the palm to the front
  J.R_Hand.updateWorldMatrix(true,true);
  const at=(n,v)=>v.setFromMatrixPosition(J[n].matrixWorld),along=at('R_Finger2',vA).sub(at('R_Hand',vB)).normalize().clone(),across=at('R_Finger4',vA).sub(at('R_Finger1',vB)).clone();
  const palm=across.cross(along).normalize().applyQuaternion(r.back);
  along.applyQuaternion(r.back);
  const a=Math.atan2(vA.crossVectors(palm,vB.set(0,0,1)).dot(along),palm.z)*k;
  nudge(r,J.R_Forearm,qC.setFromAxisAngle(along,a*.45));
  nudge(r,J.R_Hand,qC.setFromAxisAngle(along,a*.55))
}
// smile, sad, brows up, brows down, blink, and three shapes of an open mouth
function features(r,c,dt,clock,ex,ey){
  const open=FEEL.face(c,dt,clock,false),f=r.u.uFeel.value,F=r.body.morphTargetInfluences,s=Math.min(1,dt*20);
  r.blink-=dt;
  if(r.blink<-.16)r.blink=1.4+R()*4;
  const lid=r.blink<0?Math.sin(clamp(-r.blink/.16,0,1)*PI):0,kind=Math.sin(clock*7.3+c.i)*.6+Math.sin(clock*11.9)*.4;
  const to=[Math.max(0,f.x)*.75,Math.max(0,-f.x)*.9,Math.max(0,f.y),Math.max(0,f.z),0,open*.5*ss(-.5,.1,kind)*ss(.95,.4,kind),open*.65*ss(.2,.8,kind),open*.6*ss(-.1,-.7,kind)];
  to.forEach((v,i)=>F[i]=mix(F[i]||0,v,s));
  F[4]=Math.max(lid,clamp(f.w,0,1)*.55);
  if((r.dart-=dt)<0){r.dart=.5+R()*2.2;r.to=c.you?[(R()-.5)*.07,(R()-.5)*.05]:[(R()-.5)*.5,(R()-.6)*.18]}
  r.look[0]=mix(r.look[0],clamp(ex+r.to[0],-.45,.45),s);
  r.look[1]=mix(r.look[1],clamp(ey+r.to[1],-.25,.25),s);
  for(const e of r.eye){e.b.quaternion.copy(e.q);nudge(r,e.b,qC.setFromEuler(eul.set(r.look[1],r.look[0],0)))}
}

/* ---- loading and tidying ---- */
// something small with the same look, so the effect is ready before the first person walks in
function spare(){
  const g=new T.BufferGeometry,A=(k,n,v=0)=>g.setAttribute(k,new T.BufferAttribute(new Float32Array(3*n).fill(v),n));
  A('position',3);A('normal',3,.5);A('uv',2);A('skinIndex',4);A('skinWeight',4,.25);A('color',3,1);A('mk',3);
  g.morphTargetsRelative=true;
  g.morphAttributes.position=Array.from({length:8},()=>new T.BufferAttribute(new Float32Array(9),3));
  const o=new T.SkinnedMesh(g,paint(white,flat));
  o.bind(new T.Skeleton([new T.Bone]),new T.Matrix4);
  o.receiveShadow=true;
  o.frustumCulled=false;
  return[o]
}
// gives the graphics card its memory back when nobody is on screen. It all comes back by itself
function away(){for(const id in all){const a=all[id];if(a.ready){a.geo.dispose();for(const p of a.pics)p.dispose()}}}
return{get,rig,pose,got,moves,spare,away}
})();
