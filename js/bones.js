/* The bone yard round Old Grandfather: the First One, a whale so big that you swim through her ribs like a church, more skeletons in
   the grass, a gate of two jawbones, a trail of backbones, and a stone grown over in her chest with a heart of light inside.
   Only shapes and where they are: js/game/bones.js puts them in the sea and makes them work. Load after places.js. One global: BONEKIT.
   BONEKIT.make(H,small) needs the height of the sea floor, and gives:
     bones()         a generator: gives one Kit at a time, so nothing has to be made in one go
     light()         all veins of light in one piece, heart() the heart itself round 0,0,0. Their numbers are explained at Glow
     garden          pale flowers for WILDS.dress [{kind,x,y,z,s,r,c,b,rx,rz}]
     heartAt,mouth   where the heart hangs, and the way in at its end outside [x,y,z]. inside(x,y,z): are you in the hollow stone
     whales          where each whale lies, for the ghosts {x,y,z,yaw,s: how big, 1 is 15 m long}
     solid(x,y,z)    is there bone or stone here. top(x,z): how high it reaches (-999: none). bare(x,z): 0 where no grass grows
   All spots are in the world's own metres. */
const BONEKIT=(()=>{
const T=THREE,PI=Math.PI,TAU=PI*2,S=Math.sin,C=Math.cos,{hash,Kit}=MODELS,{n3,carve,skull}=PLACES;
const mix=(a,b,t)=>a+(b-a)*t,cl=(v,a,b)=>v<a?a:v>b?b:v,ss=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const smin=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25};
const V3=(x,y,z)=>new T.Vector3(x,y,z),V=Math.hypot;
const curve=p=>new T.CatmullRomCurve3(p.map(a=>V3(...a)),false,'centripetal');
const cap=(x,y,z,a,b,r0,r1)=>{
  const bx=b[0]-a[0],by=b[1]-a[1],bz=b[2]-a[2],px=x-a[0],py=y-a[1],pz=z-a[2],t=cl((px*bx+py*by+pz*bz)/(bx*bx+by*by+bz*bz),0,1);
  return V(px-bx*t,py-by*t,pz-bz*t)-mix(r0,r1,t)
};
const HOME={x:-104,z:-495}; // Old Grandfather himself, who is in places.js

/* ---- light ----
   Each corner has (kind, how far from the heart in metres, u, v). Kinds: 0 a vein, 1 the heart. */
class Glow{
  constructor(){this.p=[];this.n=[];this.a=[];this.i=[]}
  add(g,kind,far){
    const P=g.attributes.position,N=g.attributes.normal,U=g.attributes.uv,v0=this.p.length/3;
    for(let i=0;i<P.count;i++){
      this.p.push(P.getX(i),P.getY(i),P.getZ(i));
      this.n.push(N.getX(i),N.getY(i),N.getZ(i));
      this.a.push(kind,far(U?U.getX(i):0,P.getX(i),P.getY(i),P.getZ(i)),U?U.getX(i):0,U?U.getY(i):0)
    }
    const I=g.index;
    for(let i=0;i<(I?I.count:P.count);i++)this.i.push(v0+(I?I.getX(i):i))
  }
  geo(){
    const g=new T.BufferGeometry;
    g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));
    g.setAttribute('normal',new T.Float32BufferAttribute(this.n,3));
    g.setAttribute('a',new T.Float32BufferAttribute(this.a,4));
    g.setIndex(this.i);
    return g
  }
}

function make(H,small){
/* ---- what you bump into: every bone is a row of capsules, kept by squares of 5 m ---- */
const grid=new Map,Q=5,tops=new Map;
const block=(a,b,r)=>{
  const c={a,b,r},x0=Math.min(a[0],b[0])-r,x1=Math.max(a[0],b[0])+r,z0=Math.min(a[2],b[2])-r,z1=Math.max(a[2],b[2])+r;
  for(let i=Math.floor(x0/Q);i<=Math.floor(x1/Q);i++)for(let j=Math.floor(z0/Q);j<=Math.floor(z1/Q);j++){
    const k=i+','+j;
    grid.has(k)||grid.set(k,[]);
    grid.get(k).push(c);
    tops.set(k,Math.max(tops.get(k)??-999,a[1]+r,b[1]+r))
  }
};
/* ---- bone ---- pale above, stained and mossy near the ground */
const PALE=new T.Color('#fff6e2').multiplyScalar(1.45),OLD=new T.Color('#e6d6b0').multiplyScalar(1.15),MOSS=new T.Color('#7f9358'),tone=new T.Color;
const bone=(age=0)=>(x,y,z)=>{
  const n=n3(x*.55,y*.55,z*.55),h=y-H(x,z);
  tone.copy(PALE).lerp(OLD,cl(age*.7+n*1.1-.4,0,1));
  return tone.lerp(MOSS,cl(ss(1.9,.2,h+n*1.2)*.7+age*ss(.58,.8,n3(x*.3+7,y*.3,z*.3))*.6,0,.8))
};
// colours go by where the bone ends up, so it is put in place before it is painted
const put=(k,g,m,paint)=>{if(m)g.applyMatrix4(m);k.add(g,paint,.03,null,8)};
/* a bent bone that gets thinner: p its line, r(u) half its width from 0 to 1, flat: squeezed sideways */
function tube(p,r,n,sides=9){
  const cv=p.getPointAt?p:curve(p),g=new T.TubeGeometry(cv,n,1,sides),P=g.attributes.position,c=V3();
  for(let j=0,i=0;j<=n;j++){
    cv.getPointAt(j/n,c);
    const w=r(j/n);
    for(let q=0;q<=sides;q++,i++)P.setXYZ(i,c.x+(P.getX(i)-c.x)*w,c.y+(P.getY(i)-c.y)*w,c.z+(P.getZ(i)-c.z)*w)
  }
  g.userData.cv=cv;
  return g
}
const hard=(cv,r,n)=>{let a=cv.getPointAt(0).toArray();for(let j=1;j<=n;j++){const b=cv.getPointAt(j/n).toArray();block(a,b,r((j-.5)/n));a=b}};
const ends=(u,a=.05)=>.25+.75*Math.min(ss(0,a,u),ss(1,1-a,u)); // round both ends off
const jobs=[],veins=[]; // shapes to make later, and lines of light {cv, r, far(u), n}
const whales=[];
/* one bone of a back, facing along dir */
function vertebra(k,p,dir,s,paint,roll=0,wings=true){
  const m=new T.Matrix4().compose(p,new T.Quaternion().setFromEuler(new T.Euler(-Math.atan2(dir.y,V(dir.x,dir.z)),Math.atan2(dir.x,dir.z),roll,'YXZ')),V3(s,s,s)),of=(x,y,z,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1)=>m.clone().multiply(k.m(x,y,z,rx,ry,rz,sx,sy,sz));
  const prof=[[0,-.34],[.6,-.34],[.98,-.3],[1,-.2],[.78,-.06],[.78,.06],[1,.2],[.98,.3],[.6,.34],[0,.34]].map(q=>new T.Vector2(...q));
  put(k,new T.LatheGeometry(prof,small?10:16),of(0,0,0,PI/2),paint);
  if(!wings)return;
  put(k,new T.SphereGeometry(1,9,7),of(0,1.62,-.16,-.32,0,0,.15,1.02,.32),paint);
  for(const e of[-1,1])put(k,new T.SphereGeometry(1,8,6),of(e*1.42,.12,0,0,0,e*-.16,.85,.13,.3),paint)
}

/* ---- whole skeletons ----
   o: {line: the back as [x, height above the sand, z], n bones, s how thick, ribs:[from,to,how many], wide, r: how thick a rib is, age, gone: ribs that are missing} */
function skeleton(o){
  const cv=curve(o.line.map(([x,h,z])=>[x,H(x,z)+h,z])),L=cv.getLength(),paint=bone(o.age||0),d=V3(),p=V3();
  const size=t=>o.s*mix(.28,1,ss(0,.55,t))*(1-.25*ss(.9,1,t));
  // the ribs: from the back, out and down into the sand
  const ribs=[],[t0,t1,N]=o.ribs;
  for(let i=0;i<N;i++)for(const e of[-1,1]){
    const t=mix(t0,t1,i/(N-1));
    if(o.gone?.includes(e*(i+1)))continue;
    cv.getPointAt(t,p);
    cv.getTangentAt(t,d);
    const l=V(d.x,d.z)||1,fx=d.x/l,fz=d.z/l,sx=fz*e,sz=-fx*e,w=o.wide*(.62+.38*S((i+1)/(N+1)*PI)),back=-w*.16;
    const at=(a,y,b)=>[p.x+sx*a+fx*b,y,p.z+sz*a+fz*b],X=w*.8,foot=at(X,0,back*1.7),g=H(foot[0],foot[2])-.7;
    const line=curve([at(size(t)*.5,p.y+.1*o.s,0),at(w*.62,p.y+.05*w,back*.3),at(w*1.02,mix(p.y,g,.27),back*.7),at(w*1.06,mix(p.y,g,.62),back*1.2),at(X,g,back*1.7)]);
    // a few broke off long ago
    const cut=o.broke?.[e*(i+1)]||1,R=o.r*(.85+.3*hash(i,e+4));
    ribs.push({line,cut,R,t,i,e,p:p.clone()})
  }
  const part=(c,cut)=>cut==1?c:new T.CatmullRomCurve3(Array.from({length:7},(_,j)=>c.getPointAt(j/6*cut)));
  const width=(R,cut)=>u=>R*(1.15-.4*u)*(cut==1?ends(u,.03):ss(0,.05,u)*mix(1,.55,ss(.94,1,u)));
  for(const q of ribs){q.line=part(q.line,q.cut);hard(q.line,width(q.R,1),small?6:9)}
  for(let j=0;j<=18;j++){const t=j/18;if(j){const a=cv.getPointAt((j-1)/18).toArray(),b=cv.getPointAt(t).toArray();block(a,b,size(t)*1.05)}}
  jobs.push(function*(){
    let k=new Kit;
    for(let i=0;i<o.n;i++){
      const t=i/(o.n-1);
      cv.getPointAt(t,p);
      cv.getTangentAt(t,d);
      vertebra(k,p,d,size(t),paint,(hash(i,o.n)-.5)*.14,t>.1)
    }
    // one cord through all of them, or the back is a row of bones hanging in the water
    put(k,tube(cv,u=>size(u)*.42,small?24:48,small?5:8),null,paint);
    yield k;
    k=new Kit;
    for(const q of ribs)put(k,tube(q.line,width(q.R,q.cut),small?14:26,small?6:9),null,paint);
    yield k
  });
  return{cv,L,ribs,size}
}
/* a skull. at the middle of the head, s: 1 is 13 m long. It is hollow, like Old Grandfather's */
function head(x,h,z,yaw,pit,roll,s,age,jaws=true){
  const m=new T.Matrix4().compose(V3(x,H(x,z)+h,z),new T.Quaternion().setFromEuler(new T.Euler(pit,yaw,roll,'YXZ')),V3(s,s,s)),back=m.clone().invert(),q=V3();
  skulls.push({x,z,r:7.8*s,y1:H(x,z)+h+4.4*s,at:(X,Y,Z)=>{q.set(X,Y,Z).applyMatrix4(back);return Math.abs(q.x)<3.6&&q.y>-2.2&&q.y<3.2&&q.z>-5.2&&q.z<7.8&&skull(q.x,q.y,q.z)<.02}});
  const paint=bone(age),jaw=[-1,1].map(e=>curve([[e*2.1,-.5,-1.6],[e*2.7,-1.25,1.4],[e*2.1,-1.7,4.9],[e*.5,-1.55,8]].map(a=>V3(...a).applyMatrix4(m).toArray())));
  if(jaws)for(const c of jaw)hard(c,()=>.3*s,6);
  jobs.push(function*(){
    const k=new Kit;
    SKULL[small?1:0]||=carve(skull,[-3.6,-2.2,-5.2],[3.6,3.2,7.8],small?.42:.18)[0];
    put(k,SKULL[small?1:0].clone(),m,paint);
    if(jaws)for(const c of jaw)put(k,tube(c,u=>.31*s*ends(u)*(1.1-.3*u),small?12:24,8),null,paint);
    yield k
  });
  return m
}
const SKULL=[],skulls=[];

/* ---- the First One ---- */
const first=skeleton({n:small?38:54,s:1.32,ribs:[.44,.93,11],wide:8.8,r:.56,age:.32,gone:[-9,4],broke:{'-3':.55,7:.42},
  line:[[-165,.3,-552],[-154,.7,-560.5],[-140,4.6,-562.5],[-127,10.6,-558.5],[-113.5,13.6,-552],[-101,13,-545.5],[-90.5,8,-540.2]]});
head(-81.5,4.1,-535.6,1.09,.17,.05,1.72,.32);
whales.push({x:-112,y:H(-112,-551)+9,z:-551,yaw:1.09,s:3.5});

/* ---- the others ---- a mother and her calf nose to nose, an old one of whom only the ribs still stand, and a skull in the flowers */
const mother=skeleton({n:28,s:.56,ribs:[.5,.92,8],wide:3.5,r:.2,age:.1,gone:[6],broke:{'-2':.5},line:[[-172,.2,-522],[-166,.8,-523],[-160,3.2,-520],[-154.5,4.9,-515],[-150,4.7,-509.5],[-147.6,3.4,-505.5]]});
const mothers=head(-145.3,1.9,-501,.47,.16,-.12,.78,.1);
// one of her eyes, a hole that looks out sideways (+z): somebody lives in it (game/morays.js)
const eye=mothers.clone().multiply(new T.Matrix4().makeRotationY(PI/2-.3).setPosition(2.45,-.06,-.9)).scale(V3(1/.78,1/.78,1/.78)).multiply(new T.Matrix4().makeTranslation(.35,.28,-.85));
skeleton({n:18,s:.24,ribs:[.5,.92,6],wide:1.45,r:.095,age:0,line:[[-131,.15,-486],[-133.2,.5,-488.6],[-136,1.5,-490.6],[-138.6,2.1,-492.4],[-140.4,1.5,-494]]});
head(-141.6,.85,-495.2,PI+.75,.14,.1,.34,0);
whales.push({x:-156,y:H(-156,-516)+3,z:-516,yaw:.55,s:1.25},{x:-136,y:H(-136,-490)+2,z:-490,yaw:3.9,s:.5},{x:-104,y:H(-104,-495)+4,z:-495,yaw:1.62,s:1.7});
// the old one: two rows of ribs like tusks, the back is long gone
{
  const paint=bone(.45),rows=[];
  for(let i=0;i<8;i++)for(const e of[-1,1]){
    if(i==5&&e>0)continue;
    const u=i/7,x=mix(-66,-44,u)+2.5*S(u*3),z=mix(-528,-514,u),dx=.84,dz=.54,w=2.4+1.7*S((i+1)/9*PI),h=4+3.4*S((i+1)/9*PI);
    const at=(a,y,b)=>{const X=x-dz*e*a+dx*b,Z=z+dx*e*a+dz*b;return[X,H(X,Z)+y,Z]};
    rows.push(curve([at(w*.72,-.8,0),at(w*1.02,h*.3,-.1),at(w*.95,h*.7,-.35),at(w*.45,h,-.75)]))
  }
  for(const c of rows)hard(c,()=>.24,5);
  jobs.push(function*(){
    const k=new Kit;
    rows.forEach((c,i)=>put(k,tube(c,u=>.29*(1.1-.75*u)*(.35+.65*ss(1,.93,u)),small?10:20,small?6:9),null,paint));
    yield k
  });
  whales.push({x:-55,y:H(-55,-521)+3,z:-521,yaw:1,s:1.5})
}
head(-62,1.5,-486,2.6,.1,.42,.92,.2,false);
whales.push({x:-62,y:H(-62,-486)+3,z:-486,yaw:2.6,s:1.2});

/* ---- the gate: two jawbones, set up by somebody ---- */
const GATE=[-101,-458];
{
  const[x,z]=GATE,paint=bone(.05),g=H(x,z),js=[-1,1].map(e=>curve([[x+e*3.4,g-.9,z],[x+e*4.1,g+2.6,z+.1],[x+e*3.3,g+6.4,z],[x+e*1.2,g+9,z-.1],[x-e*.35,g+9.7,z+e*.2]]));
  for(const c of js)hard(c,()=>.38,8);
  jobs.push(function*(){
    const k=new Kit;
    for(const c of js)put(k,tube(c,u=>.47*(1.12-.62*u)*ends(u,.03),small?16:34,10),null,paint);
    for(const e of[-1,1]){
      // stones at the foot, and a lamp somebody still keeps full
      for(let i=0;i<9;i++){const a=i/9*TAU,r=.95+.3*hash(i,e+2),X=x+e*3.5+S(a)*r,Z=z+C(a)*r;put(k,new T.IcosahedronGeometry(.36+.2*hash(i,e+5),1),k.m(X,H(X,Z)+.1,Z,i,a,0,1,.75,1),()=>tone.set('#8b9690').multiplyScalar(.8+.4*hash(i,3)))}
      const X=x+e*2.3,Z=z+1.1,y=H(X,Z);
      k.cy(.16,.2,.1,X,y+.1,Z,'#5c4a35',0,12);
      k.cy(.115,.115,.32,X,y+.31,Z,'#ffc27a',.85,12);
      k.cy(.04,.17,.12,X,y+.53,Z,'#5c4a35',0,12);
      for(let i=0;i<4;i++)k.st([X+S(i*PI/2+.6)*.14,y+.14,Z+C(i*PI/2+.6)*.14],[X+S(i*PI/2+.6)*.14,y+.48,Z+C(i*PI/2+.6)*.14],.014,'#5c4a35',4)
    }
    yield k
  })
}
/* ---- a trail of backbones, from the gate past Old Grandfather to her ribs ---- */
const TRAIL=curve([[-101,0,-463],[-97,0,-471],[-92.5,0,-480],[-83,0,-484.5],[-74.5,0,-492],[-74.5,0,-503],[-82,0,-513],[-93,0,-520],[-101,0,-529],[-106,0,-538],[-109,0,-545]].map(([x,,z])=>[x,H(x,z),z]));
{
  const n=26,paint=bone(.25);
  jobs.push(function*(){
    const k=new Kit,p=V3(),d=V3();
    for(let i=0;i<n;i++){
      const t=(i+.5)/n;
      TRAIL.getPointAt(t,p);
      TRAIL.getTangentAt(t,d);
      const e=(i%2?1:-1)*.55,s=.36+.16*hash(i,4),x=p.x+d.z*e,z=p.z-d.x*e;
      vertebra(k,V3(x,H(x,z)+s*.32,z),V3(d.x+hash(i,1)-.5,i%5==2?.9:.05,d.z+hash(i,2)-.5),s,paint,(hash(i,3)-.5)*.8,i%3>0)
    }
    yield k
  })
}

/* ---- the stone in her chest ---- u runs along her back, v across, from the middle M */
const MT=.71,Mp=first.cv.getPointAt(MT),Md=first.cv.getTangentAt(MT),ml=V(Md.x,Md.z),AX=Md.x/ml,AZ=Md.z/ml,G0=H(Mp.x,Mp.z);
const uv=(x,z)=>[(x-Mp.x)*AX+(z-Mp.z)*AZ,(x-Mp.x)*AZ-(z-Mp.z)*AX],un=(u,y,v)=>[Mp.x+AX*u+AZ*v,G0+y,Mp.z+AZ*u-AX*v];
const ROOM=[.2,3.3,0],RR=[4.7,3.5,3.9]; // the hollow: its middle and how wide it is
const WAY=[[-3.4,2,0],[-6.2,1.7,1.7],[-9.4,1.6,1.9],[-13,1.7,.6]],HOLE=[[1.3,5.6,.3],[2.6,8.4,1.1],[3.2,11,1.6]]; // the way in from her tail, and one up into the light
const hollow=(u,y,v)=>{
  let d=(V((u-ROOM[0])/RR[0],(y-ROOM[1])/RR[1],(v-ROOM[2])/RR[2])-1)*3.5;
  for(let i=0;i<WAY.length-1;i++)d=smin(d,cap(u,y,v,WAY[i],WAY[i+1],1.6,i==1?1.75:1.55),1.1);
  for(let i=0;i<HOLE.length-1;i++)d=smin(d,cap(u,y,v,HOLE[i],HOLE[i+1],1.15+.1*i,1.2),.9);
  return d+(n3(u*.8+3,y*.8,v*.8)-.5)*.5
};
const mound=(x,y,z)=>{
  const[u,v]=uv(x,z),h=y-G0;
  let d=(V(u/7.6,(h-.6)/8.1,v/6.5)-1)*6.6;
  d=smin(d,(V((u+7.4)/4,(h+.2)/4.1,(v-1.5)/3.6)-1)*3.6,2.6);
  d=smin(d,(V((u-6.2)/3.4,(h+.4)/4,(v+2.4)/3.4)-1)*3.3,2);
  d+=(n3(x*.42,y*.42,z*.42)-.5)*1.7+(n3(x*1.3,y*1.6,z*1.3)-.5)*.6;
  return Math.max(d,-hollow(u,h,v))
};
const heartAt=un(ROOM[0],3.35,0),mouth=un(...WAY[3]);
const inside=(x,y,z)=>{const[u,v]=uv(x,z);return Math.abs(u)<12&&Math.abs(v)<7&&hollow(u,y-G0,v)<0&&(V((u-ROOM[0])/RR[0],(y-G0-ROOM[1])/RR[1],v/RR[2])<1.1)};
// the first wall from a point in a direction, in u, y and v
const wall=(a,d,max=9)=>{let t=0;for(let i=0;i<60&&t<max;i++){const q=-hollow(a[0]+d[0]*t,a[1]+d[1]*t,a[2]+d[2]*t);if(q<.02)break;t+=Math.max(.03,q*.6)}t-=.05;return[a[0]+d[0]*t,a[1]+d[1]*t,a[2]+d[2]*t]};
const ROOTS=[[-.36,1.75],[.42,1.8],[.05,1.6],[-.75,1.3],[.9,1.25]]; // where the vessels leave the heart, and up they go into the roof
const roots=ROOTS.map(([a,h],i)=>{
  const s=[ROOM[0]+a,3.35+h*.62,(i%2?.25:-.2)],e=wall([s[0],s[1],s[2]],(q=>{const l=V(...q);return q.map(v=>v/l)})([a*1.2,1,(i%2?.7:-.75)+.2*S(i*3)]));
  return curve([[ROOM[0]+a*.35,3.35+.55,0],s,[(s[0]+e[0])/2+a*.2,(s[1]+e[1])/2,(s[2]+e[2])/2],e].map(q=>un(...q)))
});
jobs.push(function*(){
  const k=new Kit,c=un(-1.5,4,0),far=14.5;
  const OUT=['#7d8a72','#94a085','#66755f'].map(q=>new T.Color(q)),IN=new T.Color('#7d4446'),rock=(x,y,z)=>{
    const[u,v]=uv(x,z),d=hollow(u,y-G0,v),n=n3(x*.35,y*.35,z*.35);
    tone.copy(OUT[0]).lerp(OUT[n>.5?1:2],Math.abs(n-.5)*1.7);
    return tone.lerp(IN,.8*ss(1.1,.1,d))
  };
  const g=carve(mound,[c[0]-far,G0-2.2,c[2]-far],[c[0]+far,G0+11,c[2]+far],small?.75:.45,(x,y,z)=>y<H(x,z)-1.2?-1:0)[0],from=k.A.m.length;
  k.add(g,rock,.02,null,8);
  // warm light on the walls, stronger near the heart
  const{p:at,m:mk}=k.A;
  for(let i=from;i<at.length;i+=3){
    const[u,v]=uv(at[i],at[i+2]);
    if(hollow(u,at[i+1]-G0,v)<.5)mk[i]=.03+.5*Math.exp(-Math.max(0,V(at[i]-heartAt[0],at[i+1]-heartAt[1],at[i+2]-heartAt[2])-2.6)/3.2)
  }
  yield k
});
jobs.push(function*(){
  const k=new Kit,c=new T.Color('#b8413f');
  for(const r of roots)k.add(tube(r,u=>mix(.21,.14,u)*(1+.8*ss(.8,1,u)),small?12:22,small?7:11),()=>c,.4,null,8);
  yield k
});

/* ---- veins ---- light runs out from the heart: up the roots, down the walls, along the way in, and over her bones */
const vein=(p,r,far,n=26)=>veins.push({cv:p.getPointAt?p:curve(p),r,far,n});
for(const r of roots)for(const b of[0,2.1,4.2]){ // three thin veins wind round every root
  const p=[];
  for(let j=0;j<=10;j++){const q=r.getPointAt(j/10),w=mix(.21,.15,j/10)*(1+.5*ss(.8,1,j/10)),a=b+j*.3;p.push([q.x+S(a)*w,q.y,q.z+C(a)*w])}
  vein(p,.028,u=>u*2.5,16)
}
const top0=[ROOM[0],5.4,0];
for(let i=0,n=small?9:15;i<n;i++){
  const a=i/n*TAU+hash(i,1)*.3,p=[];
  for(let j=0;j<=9;j++){const e=mix(1.35,-.75-.3*hash(i,2),j/9),w=a+.34*S(j*.9+i*2);
    const q=wall([ROOM[0],3.6,0],[S(w)*C(e),S(e),C(w)*C(e)]);
    // stop at the way in and at the hole in the roof, and start again behind them
    if(V((q[0]-ROOM[0])/RR[0],(q[1]-ROOM[1])/RR[1],q[2]/RR[2])<1.16)p.push(un(...q));else if(p.length>2)break;else p.length=0
  }
  if(p.length>2)vein(p,.04,u=>2.5+u*7)
}
for(const a of[-.2,1.1,2.1,3.4,4.4]){
  const p=[],W=curve(WAY);
  for(let j=0;j<=20;j++){
    const q=W.getPointAt(.12+j/20*.85).toArray(),d=W.getTangentAt(.12+j/20*.85),b=a+.35*S(j*.5+a*3),l=V(d.x,d.z)||1,w=wall(q,[-d.z/l*C(b),S(b),d.x/l*C(b)],4),o=un(...w);
    // only where there is stone to run over
    if(V(w[0]-q[0],w[1]-q[1],w[2]-q[2])<2.6&&mound(...un(...q.map((v,i)=>v+(w[i]-v)*1.25)))<0&&o[1]>H(o[0],o[2]))p.push(o);else if(p.length)break
  }
  if(p.length>3)vein(p,.042,u=>6+u*10,40)
}
// along her back, on its underside, and down the inside of every rib
const under=(t0,t1,n)=>curve(Array.from({length:n},(_,j)=>{const t=mix(t0,t1,j/(n-1)),p=first.cv.getPointAt(t),s=first.size(t);return[p.x,p.y-s*1.04,p.z]}));
vein(under(MT,.12,18),.075,u=>8+u*46,70);
vein(under(MT,.985,9),.075,u=>8+u*22,30);
vein([un(3.2,10.4,1.6),un(2.6,11.6,1.1),un(1,12.2,.3),un(0,Mp.y-G0-first.size(MT)*1.02,0)],.07,u=>5+u*3,10);
for(const q of first.ribs){
  const n=12,p=[];
  for(let j=0;j<=n;j++){
    const u=mix(.03,.93,j/n),a=q.line.getPointAt(u),R=q.R*(1.15-.4*u)*1.0,cx=q.p.x-a.x,cz=q.p.z-a.z,l=V(cx,cz)||1,down=ss(.35,.05,u);
    p.push([a.x+cx/l*R*(1-down),a.y-R*down,a.z+cz/l*R*(1-down)])
  }
  vein(p,.075,u=>8+Math.abs(q.t-MT)*first.L+u*12,30)
}
// over the sand along the trail, to Old Grandfather and the gate
{
  const n=small?60:110,p=[];
  for(let j=0;j<=n;j++){const u=1-j/n,a=TRAIL.getPointAt(u),d=TRAIL.getTangentAt(u),w=.35*S(j*.55),x=a.x+d.z*w,z=a.z-d.x*w;p.push([x,H(x,z)+.06,z])}
  vein(p,.05,u=>18+u*TRAIL.getLength(),n)
}
function light(){
  const G=new Glow;
  for(const q of veins)G.add(new T.TubeGeometry(q.cv,q.n,q.r,5),0,q.far);
  return G.geo()
}

/* ---- the heart ---- */
function heart(){
  const G=new Glow,f=(x,y,z)=>{
    let d=smin(V((x+.42)/1.02,(y-.42)/.95,z/.9)*.72-.62,V((x-.44)/.98,(y-.36)/1,(z-.05)/.92)*.72-.6,.34);
    d=smin(d,cap(x,y,z,[0,.1,0],[.3,-1.25,.1],.78,.16),.42);
    d=smin(d,cap(x,y,z,[-.3,.8,0],[-.42,1.5,.05],.25,.2),.3);
    d=smin(d,cap(x,y,z,[.18,.8,-.05],[.42,1.55,-.1],.27,.21),.3);
    d=smin(d,cap(x,y,z,[.75,.7,.05],[1.05,1.15,.1],.17,.13),.25);
    // a groove runs down the front and round the shoulders
    const w=.055*Math.exp(-(((x-.18*y+.02+.08*S(y*4))/.13)**2))+.05*Math.exp(-(((y-.62-.12*x*x)/.12)**2));
    return d+w
  };
  G.add(carve(f,[-1.6,-1.7,-1.2],[1.6,1.9,1.2],small?.16:.09)[0],1,(u,x,y,z)=>V(x,y,z));
  return G.geo()
}

/* ---- pale flowers ---- white, ice and lilac, and rose where the light comes out */
const garden=[],taken=[],WHITE=['#f6f2ff','#dfeaff','#c8b8ff','#a9dcff','#ffffff'],ROSE=['#ff9fb4','#ffc3c0','#ff8a9c'];
let sd=0;
const rn=()=>hash(++sd*.619,sd*1.17);
const slope=(x,z)=>[(H(x,z+1)-H(x,z-1))/2,(H(x+1,z)-H(x-1,z))/2];
const plant=(kind,x,z,s,c,y,flat)=>{const[gz,gx]=y==null?slope(x,z):[0,0],f=flat?.9:.3;garden.push({kind,x,y:(y??H(x,z))-.05*s,z,s,r:flat?0:rn()*TAU,c,b:s*.5,rx:gz*f,rz:-gx*f})};
const trail=TRAIL.getSpacedPoints(60),away=(x,z)=>trail.reduce((d,p)=>Math.min(d,V(p.x-x,p.z-z)),99);
const lies=[[-81.5,-535.6,9],[-145,-501,5],[-62,-486,6],[-55,-521,7],[-104,-495,12],[GATE[0]-4,GATE[1],3],[GATE[0]+4,GATE[1],3]];
for(let i=0;i<=8;i++){const p=first.cv.getPointAt(i/8);lies.push([p.x,p.z,i<4?4:9])}
for(let i=0;i<=3;i++){const p=mother.cv.getPointAt(i/3);lies.push([p.x,p.z,3.5])}
const BIG=['c_fan','c_rose','c_stag','c_tree','c_thicket','c_pillars'],LOW=['anem','star','anem','sea5','frill','tubes'];
for(const[want,list,s0,s1,low]of[[small?34:78,BIG,.8,1.7,0],[small?70:190,LOW,.9,1.8,1]])for(let t=0,n=0;t<want*30&&n<want;t++){
  const q=lies[Math.floor(rn()*lies.length)],a=rn()*TAU,d=q[2]*mix(.5,1.45,rn()),x=q[0]+S(a)*d,z=q[1]+C(a)*d,s=mix(s0,s1,rn()*rn()),r=s*(low?.3:.8);
  const[u,v]=uv(x,z),m=V(u/9.5,v/8);
  if(m<1.05||u<-6&&u>-18&&Math.abs(v)<3.2||away(x,z)<1.5+r||V(x-GATE[0],z-GATE[1])<4.5+r&&Math.abs(x-GATE[0])<2.6+r||taken.some(o=>V(o[0]-x,o[1]-z)<o[2]+r))continue;
  if(!low&&[...grid.get(Math.floor(x/Q)+','+Math.floor(z/Q))||[]].some(c=>cap(x,H(x,z)+1,z,c.a,c.b,c.r,c.r)<r))continue;
  n++;
  taken.push([x,z,r]);
  plant(list[Math.floor(rn()*list.length)],x,z,s,(m<1.9?ROSE:WHITE)[Math.floor(rn()*(m<1.9?3:5))],null,low)
}

const near=(x,z)=>x>-182&&x<-30&&z>-580&&z<-444;
const solid=(x,y,z)=>{
  if(!near(x,z)||y>32)return false;
  for(const c of grid.get(Math.floor(x/Q)+','+Math.floor(z/Q))||[])if(cap(x,y,z,c.a,c.b,c.r,c.r)<0)return true;
  for(const q of skulls)if(V(x-q.x,z-q.z)<q.r&&y<q.y1&&q.at(x,y,z))return true;
  const[u,v]=uv(x,z);
  return Math.abs(u)<14&&Math.abs(v)<10&&y<G0+11&&mound(x,y,z)<0
};
const top=(x,z)=>{
  if(!near(x,z))return-999;
  let y=tops.get(Math.floor(x/Q)+','+Math.floor(z/Q))??-999;
  for(const q of skulls)if(V(x-q.x,z-q.z)<q.r)y=Math.max(y,q.y1);
  return y
};
// flowers on the stone and on her back
for(let i=0,n=small?14:34;i<n;i++){
  const a=i*2.4,d=Math.sqrt((i+.5)/n)*7.4,[x,,z]=un(S(a)*d*1.05,0,C(a)*d*.85);
  let y=null;
  for(let h=10.5;h>1&&y==null;h-=.3)if(mound(x,G0+h,z)<0)y=G0+h;
  const[u,v]=uv(x,z);
  if(y==null||hollow(u,y-G0+.4,v)<.9)continue;
  plant([...BIG,'anem','frill'][i%8],x,z,.8+.8*hash(i,9),(i%3?ROSE:WHITE)[i%3],y-.1)
}
for(let i=0,n=small?12:30;i<n;i++){
  const t=mix(.14,.97,hash(i,21)),p=first.cv.getPointAt(t),s=first.size(t);
  plant(['anem','c_fan','frill','star','c_rose','tubes'][i%6],p.x+(hash(i,22)-.5)*s,p.z+(hash(i,23)-.5)*s,.6+.6*hash(i,24),WHITE[i%5],p.y+s*.86)
}
const bare=(x,z)=>{
  if(!near(x,z))return 1;
  const[u,v]=uv(x,z);
  return Math.min(ss(.92,1.12,V((u+2)/10.5,v/7.2)),Math.max(ss(.7,1.5,away(x,z)),.15))
};
return{*bones(){for(const f of jobs)yield*f()},light,heart,garden,heartAt,mouth,inside,whales,eye,solid,top,bare,near,GATE,first,mound,Mp,un,G0}
}
return{make,HOME}
})();
