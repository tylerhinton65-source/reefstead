'use strict';
/* ================= The Lantern Deep: the caves under the Lantern Cave =================
   Shapes only. js/game/under.js decides when they are made, how they are lit and what you can do there.
   Everything is measured from the foot of the Lantern Cave: x and z run with the world, y=0 is the sand there. The sea floor above
   never gets lower than -6, so every ceiling stays under -13.
     wood    the Lantern Wood: mushrooms as tall as houses. Some caps hold air
     vault   the crystal vault: beams of crystal from wall to wall
     lake    the Starry Lake: air under a ceiling of glowworms, islands to walk on, a waterfall with a room behind it
     river   the River of Light: a tunnel whose water carries you from the vault to the lake
   cav(x,y,z): below 0 is open water or air, above 0 is rock. The mesh, the walls you bump into and the spots of all plants come from it. */
const DEEPKIT=(()=>{
const T=THREE,PI=Math.PI,TAU=PI*2,S=Math.sin,C=Math.cos,{Kit,hash}=MODELS,n3=PLACES.n3;
const mix=(a,b,t)=>a+(b-a)*t,cl=(x,a,b)=>Math.max(a,Math.min(b,x));
const ss=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const smin=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25};
const smax=(a,b,k)=>-smin(-a,-b,k);
const hy=Math.hypot;

/* ---------- the rock ---------- */
const LEVEL=-38; // the lake
const WOOD={x:62,y:-31,z:0,rx:46,ry:17.5,rz:39,floor:-45},VAULT={x:132,y:-55,z:40,rx:25,ry:22,rz:24,floor:-71};
const LAKE={x:74,y:-37,z:-104,rx:53,ry:21,rz:47,floor:-55};
const ROOMS=[WOOD,VAULT,LAKE];
// tunnels: a list of [x,y,z,radius]
const SHAFT=[[-.4,2.5,-1.2,1.75],[-.4,-6.5,-1.2,1.9],[3.5,-12,-3.5,2.3],[10,-17,-3,2.7],[17,-22,1,3.2],[25,-26,0,3.8]];
const GATE=[[94,-39,16,6],[106,-45,23,5],[118,-51,30,5.5]];
const DIVE=[[57,-40,-30,6],[59,-46,-46,5],[65,-47,-62,5.5],[70,-46,-74,6]];
const RIVER=[[138,-57,26,4],[143,-58,14,3.6],[151,-59,0,3.3],[158,-59,-19,3.3],[147,-57,-37,3.4],[137,-56,-56,3.3],[139,-54,-76,3.4],[126,-52,-92,3.6],[112,-50,-100,4.5]];
const NOOK=[[74,-37,-142,3.2],[75,-36.5,-153,5.2]];
const TUNNELS=[SHAFT,GATE,DIVE,RIVER,NOOK];
// what holds the roof up: [x,z,radius]
const PILLARS=[[44,-20,2.6],[84,18,3],[70,-24,2],[38,18,1.8],[96,-10,2.4],[122,50,1.8],[145,30,2.2],[34,-106,2.4],[114,-84,2.2]];
// islands: [x,z,height over the water,radius]
const ISLES=[[84,-108,1.7,14],[49,-87,1.2,7.5],[46,-122,1.4,8.5],[84,-74,.9,4.5]];
const capD=(x,y,z,a,b)=>{
  const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],t=cl(((x-a[0])*ux+(y-a[1])*uy+(z-a[2])*uz)/(ux*ux+uy*uy+uz*uz),0,1);
  return hy(x-a[0]-ux*t,y-a[1]-uy*t,z-a[2]-uz*t)-mix(a[3],b[3],t)
};
const bed=(x,z)=>{
  let y=LAKE.floor;
  for(const[ix,iz,h,r]of ISLES){
    if(Math.abs(x-ix)>r*2||Math.abs(z-iz)>r*2)continue;
    const d=hy(x-ix,z-iz)/r;
    if(d<2)y=smax(y,LEVEL+h-(d<.62?d*.5:.31+(d-.62)*r*(d<1?.42:1.7)),2.5)
  }
  return y
};
const box=(R,x,y,z,m)=>Math.abs(x-R.x)<R.rx+m&&Math.abs(y-R.y)<R.ry+m&&Math.abs(z-R.z)<R.rz+m;
function room(R,x,y,z){
  let d=(hy((x-R.x)/R.rx,(y-R.y)/R.ry,(z-R.z)/R.rz)-1)*R.ry;
  if(d>14)return d;
  const big=(n3(x*.075+R.x,y*.1,z*.075)-.5)*11+(n3(x*.21,y*.24+R.x,z*.21)-.5)*4.4;
  d+=big+S(y*.75+big)*.35;
  const f=R==LAKE?bed(x,z)-y+(n3(x*.16,3,z*.16)-.5)*1.1:R.floor-y+(n3(x*.06,7,z*.06)-.5)*6+(n3(x*.2,5,z*.2)-.5)*1.5;
  d=smax(d,f,R==LAKE?1.5:3.5);
  for(const[px,pz,r]of PILLARS){
    if(!(Math.abs(px-x)<14&&Math.abs(pz-z)<14)||hy((px-R.x)/R.rx,(pz-R.z)/R.rz)>1)continue;
    const h=(y-R.y)/R.ry,k=r*(1+1.5*h*h*Math.abs(h))+(n3(x*.3,y*.22,z*.3)-.5)*1.5;
    d=smax(d,(k-hy(x-px,z-pz))*.8,2.5)
  }
  return d
}
function cav(x,y,z){
  let d=60;
  for(const R of ROOMS)if(box(R,x,y,z,16))d=Math.min(d,room(R,x,y,z));
  for(const t of TUNNELS)for(let i=0;i<t.length-1;i++){
    const a=t[i],b=t[i+1];
    let q=capD(x,y,z,a,b);
    if(q>9){if(q<d)d=q;continue}
    q+=(n3(x*.3,y*.3,z*.3)-.5)*Math.min(a[3],b[3])*.75;
    d=smin(d,q,1.6)
  }
  if(d>-3&&d<3)d+=(n3(x*.62,y*.62,z*.62)-.5)*.9;
  return d
}
const near=(x,y,z)=>x>-8&&x<176&&z>-166&&z<74&&y<8&&y>-88;
function normal(x,y,z,o=new T.Vector3){
  const e=.3;
  return o.set(cav(x-e,y,z)-cav(x+e,y,z),cav(x,y-e,z)-cav(x,y+e,z),cav(x,y,z-e)-cav(x,y,z+e)).normalize()
}
// walk from a spot in the open until the rock: {p,n,t}, or null. n points away from the rock
function hit(o,d,far=90){
  let t=0;
  for(let i=0;i<160&&t<far;i++){
    const x=o[0]+d[0]*t,y=o[1]+d[1]*t,z=o[2]+d[2]*t,q=-cav(x,y,z);
    if(q<.03)return t<.05?null:{p:[x,y,z],n:normal(x,y,z),t};
    t+=cl(q*.7,.06,4)
  }
  return null
}
const floorAt=(x,z,y0)=>{const q=hit([x,y0,z],[0,-1,0]);return q&&q.p[1]};

/* A smooth mesh of the inside of one box of rock, a slice at a time. Blocks far from any wall are skipped, which is most of them. */
function*rock(a,n,st){
  const B=8,N=n+3,D=new Float32Array(N*N*N),id=(i,j,k)=>i+N*(j+N*k),MARGIN=B*st*.62;
  D.fill(9);
  // first a wide net of spots, then only the blocks that can hold a wall
  let some=false;
  const W=Math.ceil(N/B)+1,Q0=new Float32Array(W*W*W),wd=(i,j,k)=>i+W*(j+W*k),at=(i,j,k)=>cav(a[0]+(i-1)*st,a[1]+(j-1)*st,a[2]+(k-1)*st);
  for(let k=0;k<W;k++)for(let j=0;j<W;j++)for(let i=0;i<W;i++)Q0[wd(i,j,k)]=at(i*B,j*B,k*B);
  yield;
  for(let k=0;k<N;k+=B)for(let j=0;j<N;j+=B)for(let i=0;i<N;i+=B){
    const c=at(i+B/2,j+B/2,k+B/2);
    let least=Math.abs(c)-1;
    for(let e=0;e<8&&least>MARGIN;e++){const v=Q0[wd(i/B+(e&1),j/B+(e>>1&1),k/B+(e>>2&1))];least=v<0==c<0?Math.min(least,Math.abs(v)):0}
    const skip=least>MARGIN;
    if(!skip)some=true;
    for(let r=k;r<Math.min(N,k+B);r++)for(let q=j;q<Math.min(N,j+B);q++)for(let p=i;p<Math.min(N,i+B);p++)D[id(p,q,r)]=skip?c:at(p,q,r);
    if(!skip)yield
  }
  if(!some)return null;
  const vi=new Int32Array(N*N*N).fill(-1),P=[],Q=[],E=[];
  for(let c=0;c<8;c++)for(const d of[1,2,4])if(!(c&d))E.push([c,c|d]);
  const q=new Float32Array(8);
  for(let k=0;k<N-1;k++){
    for(let j=0;j<N-1;j++)for(let i=0;i<N-1;i++){
      let m=0;
      for(let c=0;c<8;c++){q[c]=D[id(i+(c&1),j+(c>>1&1),k+(c>>2&1))];if(q[c]<0)m++}
      if(!m||m==8)continue;
      let X=0,Y=0,Z=0,h=0;
      for(const[c,d]of E){
        if(q[c]<0==q[d]<0)continue;
        const t=q[c]/(q[c]-q[d]);
        X+=(c&1)+((d&1)-(c&1))*t;
        Y+=(c>>1&1)+((d>>1&1)-(c>>1&1))*t;
        Z+=(c>>2&1)+((d>>2&1)-(c>>2&1))*t;
        h++
      }
      vi[id(i,j,k)]=P.length/3;
      P.push(a[0]+(i-1+X/h)*st,a[1]+(j-1+Y/h)*st,a[2]+(k-1+Z/h)*st)
    }
    if(k%6==5)yield
  }
  const face=(w,x,y,z,s)=>{if(w<0||x<0||y<0||z<0)return;s?Q.push(w,x,y,w,y,z):Q.push(w,y,x,w,z,y)};
  for(let k=1;k<=n;k++)for(let j=1;j<=n;j++)for(let i=1;i<=n;i++){
    const s=D[id(i,j,k)]<0;
    if(s!=D[id(i+1,j,k)]<0)face(vi[id(i,j-1,k-1)],vi[id(i,j,k-1)],vi[id(i,j,k)],vi[id(i,j-1,k)],!s);
    if(s!=D[id(i,j+1,k)]<0)face(vi[id(i-1,j,k-1)],vi[id(i-1,j,k)],vi[id(i,j,k)],vi[id(i,j,k-1)],!s);
    if(s!=D[id(i,j,k+1)]<0)face(vi[id(i-1,j-1,k)],vi[id(i,j-1,k)],vi[id(i,j,k)],vi[id(i-1,j,k)],!s)
  }
  if(!Q.length)return null;
  yield;
  // only the corners that are used, with the way they face
  const to=new Map,p=[],nr=[],ix=[],v=new T.Vector3;
  for(const o of Q){
    let e=to.get(o);
    if(e===undefined){
      to.set(o,e=p.length/3);
      const x=P[o*3],y=P[o*3+1],z=P[o*3+2];
      p.push(x,y,z);
      normal(x,y,z,v);
      nr.push(v.x,v.y,v.z);
      if(e%500==499)yield
    }
    ix.push(e)
  }
  return{p,n:nr,i:ix}
}

/* ---------- light: every lamp is worked into the corners once, so hundreds of them cost nothing ---------- */
const lamps=[],LC=12,grid=new Map,gk=(i,j,k)=>(i+50)*40000+(j+50)*200+k+50;
const tc=new T.Color;
function lamp(x,y,z,c,power,reach){
  tc.set(c);
  const l=[x,y,z,tc.r*power,tc.g*power,tc.b*power,reach],f=v=>Math.floor(v/LC);
  lamps.push(l);
  for(let i=f(x-reach);i<=f(x+reach);i++)for(let j=f(y-reach);j<=f(y+reach);j++)for(let k=f(z-reach);k<=f(z+reach);k++){
    const q=gk(i,j,k);
    (grid.get(q)||grid.set(q,[]).get(q)).push(l)
  }
}
// the light that falls on a spot: o gets r,g,b and then the way it comes from. n: which way the spot faces
function shine(x,y,z,nx,ny,nz,o,wrap=.35){
  let r=0,g=0,b=0,X=0,Y=0,Z=0,sum=0;
  const L=grid.get(gk(Math.floor(x/LC),Math.floor(y/LC),Math.floor(z/LC)));
  if(L)for(const l of L){
    const dx=l[0]-x,dy=l[1]-y,dz=l[2]-z,d2=dx*dx+dy*dy+dz*dz,R=l[6];
    if(d2>R*R)continue;
    const d=Math.sqrt(d2)||.01,w=1-d2/(R*R),q=w*w/(1+d2*18/(R*R)),f=q*(wrap+(1-wrap)*Math.max(0,(dx*nx+dy*ny+dz*nz)/d));
    r+=l[3]*f;
    g+=l[4]*f;
    b+=l[5]*f;
    const e=q*(l[3]+l[4]+l[5]);
    X+=dx/d*e;
    Y+=dy/d*e;
    Z+=dz/d*e;
    sum+=e
  }
  sum=sum||1;
  o[0]=r;
  o[1]=g;
  o[2]=b;
  o[3]=X/sum;
  o[4]=Y/sum;
  o[5]=Z/sum;
  return o
}
const six=[0,0,0,0,0,0];
// corners and light of a piece, ready to draw. For rock, colour says how much of each: veins, stars, moss
function*lit(q,stone){
  const n=q.p.length/3,L=new Float32Array(n*3),W=new Float32Array(n*3),K=stone&&new Float32Array(n*3),M=stone&&new Float32Array(n*3);
  for(let i=0;i<n;i++){
    const x=q.p[i*3],y=q.p[i*3+1],z=q.p[i*3+2],a=q.n[i*3],b=q.n[i*3+1],c=q.n[i*3+2];
    shine(x,y,z,a,b,c,six,stone?.25:.55);
    let ao=1;
    if(stone){
      ao=cl(.22+.78*(-cav(x+a*2.4,y+b*2.4,z+c*2.4))/2.2,.18,1);
      const star=z<-52&&y>LEVEL+3?ss(-.15,-.6,b)*ss(LEVEL+3,LEVEL+9,y):ss(-.35,-.8,b)*.35;
      K[i*3]=ss(.42,.62,n3(x*.045+3,y*.06,z*.045))*(b>.6?.4:1)*(z<-56?.22:1);
      K[i*3+1]=star;
      K[i*3+2]=ss(.6,.9,b)*ss(.25,.6,n3(x*.11,2,z*.11));
      M[i*3+1]=8
    }
    L[i*3]=six[0]*ao;
    L[i*3+1]=six[1]*ao;
    L[i*3+2]=six[2]*ao;
    W[i*3]=six[3];
    W[i*3+1]=six[4];
    W[i*3+2]=six[5];
    if(i%700==699)yield
  }
  const g=new T.BufferGeometry,f=(k,v)=>g.setAttribute(k,v instanceof Float32Array?new T.BufferAttribute(v,3):new T.Float32BufferAttribute(v,3));
  f('position',q.p);
  f('normal',q.n);
  f('color',K||q.c);
  f('mk',M||q.m);
  f('lit',L);
  f('dir',W);
  g.setIndex(q.i);
  g.computeBoundingSphere();
  return g
}

/* ---------- mushrooms as tall as houses ---------- */
const HUE=['#45d8c6','#a287ee','#ee86b4','#86dc92'],WARM=['#ffb35a','#ff7a8a','#ffd36a'];
// one side of a cap from the middle (v=0) to the lip (v=1): [part of the radius, part of the height]
const dome=v=>[S(v*PI/2),Math.pow(C(v*PI/2),.8)];
function sheet(nu,nv,at){
  const p=[],ix=[];
  for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++)p.push(...at(i/nu,j/nv));
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i,b=a+nu+1;ix.push(a,b,a+1,b,b+1,a+1)}
  const g=new T.BufferGeometry;
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setIndex(ix);
  g.computeVertexNormals();
  const n=g.attributes.normal,q=g.attributes.position;
  // round shapes close on themselves: share the direction there
  for(let j=0;j<=nv;j++){
    const a=j*(nu+1),b=a+nu;
    if(hy(q.getX(a)-q.getX(b),q.getY(a)-q.getY(b),q.getZ(a)-q.getZ(b))>1e-3)continue;
    const x=n.getX(a)+n.getX(b),y=n.getY(a)+n.getY(b),z=n.getZ(a)+n.getZ(b),l=hy(x,y,z)||1;
    n.setXYZ(a,x/l,y/l,z/l);
    n.setXYZ(b,x/l,y/l,z/l)
  }
  return g
}
const paint=(k,g,tone,glow,kind)=>{let n=0;k.add(g,()=>tone(n++),glow,null,kind)};
const ink=new T.Color,cream=new T.Color('#fff4da');
/* m: {x,y,z foot, h height of the lip, R cap radius, H cap height, lx,lz how far the top leans, c colour, id, air: hollow} */
function giant(k,m,hi){
  const A=new T.Color(m.c),deep=A.clone().offsetHSL(.05,.02,-.3),pale=A.clone().lerp(cream,.55),{x,y,z,h,R,H,id}=m;
  const X=x+m.lx,Z=z+m.lz,Y=y+h,r0=R*.13+.25,waves=5+(id*7)%4;
  const sn=hi?22:12,sm=hi?16:8,mid=t=>[x+m.lx*t*t,y+(h+H*(m.air?.8:.45))*t,z+m.lz*t*t];
  paint(k,sheet(sn,sm,(u,v)=>{
    const a=-u*TAU,c=mid(v),r=r0*(1+1.1*Math.pow(1-v,5)+(m.air?.9*ss(.86,1,v)**2:.1*ss(.75,1,v)))*(1+.06*S(a*6+id+v*3));
    return[c[0]+S(a)*r,c[1]-(v?0:m.root),c[2]+C(a)*r]
  }),n=>{
    const v=Math.floor(n/(sn+1))/sm,u=(n%(sn+1))/sn;
    return ink.set('#a9b4c8').multiplyScalar(.42+.12*S(u*TAU*6+id)).lerp(A,.12+.6*v*v)
  },.1,24);
  // the ruffled skirt
  const q=mid(m.air?.72:.8),rs=r0*2.3;
  paint(k,sheet(hi?40:18,3,(u,v)=>{
    const a=-u*TAU,r=mix(r0*1.05,rs,v)*(1+.09*S(a*9+id)*v);
    return[q[0]+S(a)*r,q[1]-v*v*rs*.55+.09*rs*S(a*9+id)*v,q[2]+C(a)*r]
  }),n=>ink.copy(pale).multiplyScalar(.35+.65*Math.floor(n/((hi?40:18)+1))/3),.22,24);
  const nu=hi?56:26,nv=hi?16:8;
  const rim=(a,r)=>1+.045*S(a*waves+id)*r*r,wob=(a,r)=>H*.07*S(a*(waves+1)+id*2)*r*r*r;
  const cap=sheet(nu,nv,(u,v)=>{
    const a=-u*TAU,[r,e]=v<.86?dome(v/.86*.985):[S(.985*PI/2)+.035*S((v-.86)/.14*PI)-.05*(v-.86)/.14,.04-.1*(v-.86)/.14],w=rim(a,r)*R*r;
    return[X+S(a)*w,Y+H*e+wob(a,r)+H*.03*S(a*14+id)*ss(.3,.8,r),Z+C(a)*w]
  });
  paint(k,cap,n=>{
    const v=Math.floor(n/(nu+1))/nv,a=(n%(nu+1))/nu*TAU,r=Math.min(1,v/.86),st=.7+.3*S(a*14+id)*ss(.15,.5,r);
    return ink.copy(deep).lerp(A,.15+.7*r*r*r).multiplyScalar(st).lerp(pale,.8*ss(.8,.97,v))
  },.55,31);
  // underneath: a glowing roof with gills, or in the hollow ones a smooth dome that holds the air
  const under=q=>m.air?H*.8*Math.pow(Math.max(0,1-Math.pow(q/.9,2.6)),.55):H*.34*(1-q*q)+.02*H;
  const un=hi?6:3;
  paint(k,sheet(nu,un,(u,v)=>{const a=u*TAU,q=mix(m.air?.02:.1,.93,v);return[X+S(a)*q*R*rim(-a,q),Y+under(q)+wob(-a,q),Z+C(a)*q*R*rim(-a,q)]}),n=>{
    const v=Math.floor(n/(nu+1))/un;
    return ink.copy(A).lerp(pale,.25+.3*v).multiplyScalar(m.air?.5+.4*v:1-.35*v)
  },m.air?.42:.85,m.air?24:0);
  if(!m.air){
    const gills=Math.round((hi?64:26)*cl(R/8,.6,1.2));
    k.fine(()=>{
      for(let i=0;i<gills;i++){
        const a=(i+.5)/gills*TAU,s=i%2?.4:.16,g=new T.BufferGeometry,p=[],ix=[],M=5;
        for(let j=0;j<=M;j++){
          const q=mix(s,.9,j/M),yy=Y+under(q)+wob(-a,q),w=q*R*rim(-a,q);
          p.push(X+S(a)*w,yy,Z+C(a)*w,X+S(a)*w,yy-H*.2*S((.1+.85*j/M)*PI),Z+C(a)*w)
        }
        for(let j=0;j<M;j++){const b=j*2;ix.push(b,b+1,b+2,b+2,b+1,b+3,b,b+2,b+1,b+2,b+3,b+1)}
        g.setAttribute('position',new T.Float32BufferAttribute(p,3));
        g.setAttribute('normal',new T.Float32BufferAttribute(p.map((v,j)=>j%3==0?C(a):j%3==1?0:-S(a)),3));
        g.setIndex(ix);
        k.add(g,pale,.5,null,24)
      }
    })
  }
  // warts of light on top
  k.fine(()=>{
    for(let i=0;i<R*2.2;i++){
      const a=hash(i,id)*TAU,v=.2+.68*Math.sqrt(hash(i,id+3)),[r,e]=dome(v),b=.05+.12*hash(i,id+5);
      k.sp(b*Math.sqrt(R),X+S(a)*r*R*rim(a,r),Y+H*e+wob(a,r),Z+C(a)*r*R*rim(a,r),pale,.4,1,.4,1,hi?14:8)
    }
  });
  // beads that hang from the lip on threads
  k.fine(()=>{
    const n=Math.round(R*(hi?2.4:1.3));
    for(let i=0;i<n;i++){
      const a=(i+.3*hash(i,id))/n*TAU,l=.5+hash(i,id+1)*R*.32,w=R*rim(a,1)*.985,px=X+S(a)*w,pz=Z+C(a)*w,py=Y+wob(a,1);
      k.st([px,py,pz],[px,py-l,pz],.012,'#bfeee8',3,.35);
      k.sp(.06+.05*hash(i,2),px,py-l,pz,pale,1.3,1,1.3,1,6)
    }
  })
}
// is there mushroom here?
function inGiant(m,x,y,z){
  const X=m.x+m.lx,Z=m.z+m.lz,Y=m.y+m.h,r=hy(x-X,z-Z)/m.R;
  if(r<1.02&&y>Y-.15){
    const top=Y+m.H*Math.pow(Math.max(0,1-r*r),.4),low=m.air?Y+m.H*.8*Math.pow(Math.max(0,1-Math.pow(r/.9,2.6)),.55):Y+m.H*.1;
    if(y>low&&y<top+.1)return true
  }
  const t=(y-m.y)/(m.h+m.H*.45);
  return t>-.1&&t<1&&hy(x-m.x-m.lx*t*t,z-m.z-m.lz*t*t)<(m.R*.13+.25)*(1+1.1*Math.pow(1-Math.max(0,t),5))
}

/* ---------- crystals ---------- */
const ICE=['#7fe6ff','#a98bff','#ff8fe0','#7fa8ff','#8fffe0'];
const up=new T.Vector3(0,1,0),va=new T.Vector3,qa=new T.Quaternion;
// a six-sided crystal from a towards b, with a point at the end (both: at each end). Flat faces, so each catches the light by itself
function crystal(k,a,b,r,c,id,both){
  va.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]);
  const L=va.length(),A=new T.Color(c),n=6,tip=Math.min(L*.3,r*2.2),R=[],U=[],tw=hash(id,1)*TAU;
  qa.setFromUnitVectors(up,va.normalize());
  for(let i=0;i<n;i++)R.push([S(i/n*TAU+tw)*r*(.8+.4*hash(id,i)),C(i/n*TAU+tw)*r*(.8+.4*hash(id,i+9))]);
  const rows=both?[[0,0],[tip,1],[L-tip,1],[L,0]]:[[0,.82],[L-tip,1],[L,.02]],p=[],m=new T.Matrix4().compose(new T.Vector3(...a),qa,new T.Vector3(1,1,1));
  for(let j=0;j<rows.length-1;j++)for(let i=0;i<n;i++){
    const[u,v]=[R[i],R[(i+1)%n]],[y0,s0]=rows[j],[y1,s1]=rows[j+1],e=[u[0]*s0,y0,u[1]*s0],f=[v[0]*s0,y0,v[1]*s0],g=[u[0]*s1,y1,u[1]*s1],h=[v[0]*s1,y1,v[1]*s1];
    if(s0){p.push(...e,...f,...h);U.push(0,1,1)}
    if(s1){p.push(...e,...h,...g);U.push(0,1,0)}
  }
  const g=new T.BufferGeometry;
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.computeVertexNormals();
  const foot=A.clone().multiplyScalar(.45);
  k.add(g,(x,y)=>ink.copy(foot).lerp(A,both?.75:cl(y/L*1.25,0,1)),.5,m,30);
  // how far across its face each corner is, so the edges can shine
  const M=k.cur.m,m0=M.length-U.length*3;
  U.forEach((v,i)=>M[m0+i*3+2]=v)
}

/* ---------- where everything stands ---------- */
const giants=[],beams=[],solids=[],air=[],threads=[],plants={},walls=[];
const G8=8,cells=new Map,ck=(x,y,z)=>Math.floor(x/G8)+','+Math.floor(y/G8)+','+Math.floor(z/G8);
function fill(q,x0,y0,z0,x1,y1,z1){
  for(let x=Math.floor(x0/G8);x<=Math.floor(x1/G8);x++)for(let y=Math.floor(y0/G8);y<=Math.floor(y1/G8);y++)for(let z=Math.floor(z0/G8);z<=Math.floor(z1/G8);z++){
    const k=x+','+y+','+z;
    (cells.get(k)||cells.set(k,[]).get(k)).push(q)
  }
}
// a stick you bump into
const stick=(a,b,r)=>fill({a:[...a,r],b:[...b,r]},Math.min(a[0],b[0])-r,Math.min(a[1],b[1])-r,Math.min(a[2],b[2])-r,Math.max(a[0],b[0])+r,Math.max(a[1],b[1])+r,Math.max(a[2],b[2])+r);
function solid(x,y,z){
  if(cav(x,y,z)>0)return true;
  const L=cells.get(ck(x,y,z));
  if(L)for(const q of L)if(q.a?capD(x,y,z,q.a,q.b)<0:inGiant(q,x,y,z))return true;
  return false
}
const lanes=[...SHAFT.slice(3),...GATE,...DIVE,...RIVER,...NOOK];
// how far a spot is from the ways in and out, which stay open
const lane=(x,y,z)=>{let d=1e9;for(const q of lanes)d=Math.min(d,hy(x-q[0],y-q[1],z-q[2])-q[3]);return d};
function grow(x,z,y0,h,R,c,id,o={}){
  const y=floorAt(x,z,y0);
  if(y==null)return null;
  const a=hash(id,11)*TAU,l=o.lean??h*.14,m={x,y,z,h,R,H:R*(o.air?.62:.42+.18*hash(id,4)),lx:S(a)*l,lz:C(a)*l,c,id,air:!!o.air,root:.8};
  const X=x+m.lx,Z=z+m.lz,Y=y+h;
  if(!o.sure){
    for(let i=0;i<10;i++){const b=i/10*TAU;if(cav(X+S(b)*R,Y+m.H*.3,Z+C(b)*R)>-.6)return null}
    if(cav(X,Y+m.H+1,Z)>-.8||lane(X,Y,Z)<R*.75+2)return null;
    for(const g of giants){
      const d=hy(X-g.x-g.lx,Z-g.z-g.lz),v=Math.abs(Y-g.y-g.h);
      if(d<(R+g.R)*(v>4.5?.5:.92)||hy(x-g.x-g.lx,z-g.z-g.lz)<g.R*.45&&y+h>g.y+g.h||hy(X-g.x,Z-g.z)<R*.6)return null
    }
  }
  // on a slope the foot goes deeper, so that no side of it hangs in the open
  for(let i=0;i<12;i++){
    const b=i/12*TAU,f=(R*.13+.25)*2.1,q=floorAt(x+S(b)*f,z+C(b)*f,y+1.5);
    if(q!=null&&y-q<5)m.root=Math.max(m.root,y-q+.3)
  }
  giants.push(m);
  fill(m,Math.min(x,X-R)-1,y-1,Math.min(z,Z-R)-1,Math.max(x,X+R)+1,Y+m.H+1,Math.max(z,Z+R)+1);
  if(m.air)air.push({x:X,z:Z,y:Y+m.H*.2,r:R*.86,top:Y+m.H*.8});
  // the light comes from under the cap, and a little from the top
  lamp(X,Y-R*.12,Z,c,2.6*Math.sqrt(R/6),R*2.6+7);
  lamp(X,Y+m.H+2,Z,c,.7,R*1.6+4);
  return m
}
// the botanist's camp, kept free of plants: tent, desk, pots, chair, gramophone, boat [x,z,radius]
const CAMP=[[76.4,-109.6,3],[79.1,-105.7,2.1],[82.1,-102.1,2.1],[77,-102,1],[78.2,-100.4,.8],[73.6,-103.6,2.2]];
const put=(kind,p,s,c,n)=>{
  if(cav(p[0]-n.x*.03,p[1]-n.y*.03,p[2]-n.z*.03)>.4)return;
  if(p[1]>LEVEL-.3&&CAMP.some(q=>hy(p[0]-q[0],p[2]-q[1])<q[2]))return;
  if(giants.some(m=>Math.abs(p[1]-m.y)<3&&hy(p[0]-m.x,p[2]-m.z)<(m.R*.13+.25)*1.9))return;
  (plants[kind]||=[]).push({p,s,c,n})
};

function*lay(){
  // the wood: a few great ones first, then smaller ones wherever there is room
  const BIG=[[60,3,20,10.5,0,1],[36,-7,13,6.5,1],[80,-13,17,8.5,2],[74,23,14,7.5,3,1],[48,21,17,7,2],[90,4,11,6,1,1],[52,-23,11,5.5,3],[66,-15,8,4.5,1]];
  BIG.forEach(([x,z,h,R,c,a],i)=>grow(x,z,-31,h,R,HUE[c],i+1,{air:a}));
  yield;
  for(let i=0,n=0;i<220&&n<20;i++){
    const a=hash(i,21)*TAU,r=Math.sqrt(hash(i,22));
    if(grow(WOOD.x+S(a)*r*42,WOOD.z+C(a)*r*35,-33,3+hash(i,23)*8,2+hash(i,24)*3,HUE[i%4],20+i))n++;
    if(i%20==19)yield
  }
  // the lake: warm ones on the islands
  [[84,-113,11,6.5,0],[90,-104,5,3,1],[49,-88,8,4.6,2],[46,-124,9,5.2,1],[50,-119,3.6,2.1,0],[84,-74,4.2,2.6,0]].forEach(([x,z,h,R,c],i)=>grow(x,z,-30,h,R,WARM[c],70+i,{sure:1,lean:h*.1}));
  yield;
  // the vault: beams from wall to wall
  const o=[VAULT.x,-55,VAULT.z];
  for(let i=0,n=0;i<90&&n<15;i++){
    const f=k=>(hash(i,k)-.5)*2,a=[f(1),f(2)*.75,f(3)],l=hy(...a),d=a.map(v=>v/l),s=[o[0]+f(4)*13,o[1]+f(5)*9,o[2]+f(6)*13];
    if(cav(...s)>-3)continue;
    const p=hit(s,d,60),q=hit(s,d.map(v=>-v),60);
    if(!p||!q||p.t+q.t<11||p.t+q.t>40)continue;
    const A=p.p.map((v,j)=>v+d[j]*.8),B=q.p.map((v,j)=>v-d[j]*.8),r=.55+hash(i,7)*1.05;
    if([0,.15,.3,.5,.7,.85,1].some(t=>lane(...A.map((v,j)=>mix(v,B[j],t)))<r+1.5))continue;
    if(beams.some(b=>[.2,.5,.8].some(t=>capD(...A.map((v,j)=>mix(v,B[j],t)),[...b.A,b.r],[...b.B,b.r])<r+2.2)))continue;
    const c=ICE[n%5];
    // the points at both ends go as deep into the rock as they can, without coming out on the other side of a pillar
    const deep=(P,s)=>{
      let best=P,m=cav(...P);
      for(let t=.2;t<r*2.4;t+=.2){
        const q=P.map((v,j)=>v+s*d[j]*t),e=cav(...q);
        if(e<=m)break;
        m=e;
        best=q
      }
      if(m>r*.7)return best;
      // only the edge of a pillar: grow on past it, to the next wall
      for(let t=.4;t<6;t+=.4){
        const q=P.map((v,j)=>v+s*d[j]*t);
        if(cav(...q)>-.8)continue;
        const h=hit(q,d.map(v=>v*s),40);
        if(!h||[0,.25,.5,.75,1].some(f=>lane(...q.map((v,j)=>mix(v,h.p[j],f)))<r+1.2))break;
        return h.p.map((v,j)=>v+s*d[j]*r*3.6)
      }
      return best
    },a2=deep(A,1),b2=deep(B,-1);
    beams.push({a:a2,b:b2,A,B,r,c,id:i});
    stick(a2,b2,r*.95);
    for(const t of[.2,.5,.8])lamp(...A.map((v,j)=>mix(v,B[j],t)),c,1.5,17);
    n++
  }
  yield;
  // clusters on every side of the vault, and a few in the wood and the river
  const burst=(q,big,i,c)=>{
    const N=q.n,n=4+(hash(i,31)*5|0);
    for(let j=0;j<n;j++){
      const a=j*2.4+i,t=j?.35+.5*hash(i,j+40):0,d=va.set(N.x+S(a)*t,N.y+S(a*1.7)*t,N.z+C(a)*t).normalize().toArray(),L=big*(j?.35+.5*hash(i,j+50):1),r=L*.13+.05,s=q.p.map((v,e)=>v-N.getComponent(e)*.3+(j?d[e]*.12*big:0));
      const e=s.map((v,m)=>v+d[m]*L);
      // the foot goes back until it is inside the rock
      for(let m=0;m<12&&cav(...s)<r*.8;m++)s.forEach((v,m)=>s[m]=v-d[m]*.2);
      beams.push({a:s,b:e,r,c,id:i*13+j,small:1});
      if(L>1.6)stick(s,e,r*.8)
    }
    lamp(...q.p.map((v,e)=>v+N.getComponent(e)*(big*.6+.6)),c,.55+big*.22,7+big*2.4)
  };
  for(let i=0;i<120;i++){
    const a=hash(i,81)*TAU,v=S((hash(i,82)-.5)*PI),h=Math.sqrt(1-v*v),q=hit(o,[S(a)*h,v,C(a)*h],50);
    if(!q||lane(...q.p)<1.5)continue;
    burst(q,.7+Math.pow(hash(i,83),2.5)*5,i,ICE[(a*1.3|0)%5]);
    if(i%12==11)yield
  }
  for(let i=0;i<16;i++){
    const a=hash(i,86)*TAU,q=hit([WOOD.x+20*(hash(i,1)-.5),-36,20*(hash(i,2)-.5)],[S(a),-.25+.5*hash(i,87),C(a)],60);
    if(q&&lane(...q.p)>2)burst(q,.8+hash(i,88)*1.6,200+i,ICE[i%5])
  }
  // along the tunnels: light on alternating sides
  TUNNELS.forEach((t,T0)=>{
    for(let i=0;i<t.length-1;i++)for(let j=0;j<4;j++){
      const f=(j+.5)/4,c=t[i].map((v,e)=>mix(v,t[i+1][e],f)),a=i*2.1+j*2.7;
      if(c[1]>-4)continue;
      const u=va.set(t[i+1][0]-t[i][0],t[i+1][1]-t[i][1],t[i+1][2]-t[i][2]).normalize().clone(),w=new T.Vector3(S(a),C(a),S(a*1.3)).cross(u).normalize(),q=hit(c.slice(0,3),w.toArray(),12);
      const col=T0==3?['#3fffd0','#5fd8ff'][j%2]:T0==1?ICE[j%5]:HUE[(i+j)%4];
      lamp(c[0],c[1],c[2],col,T0==3?1.1:.8,c[3]*3.2+3);
      if(q&&(T0==1||T0==3&&j==1))burst(q,.5+hash(i,j)*.8,300+T0*40+i*4+j,col);
      else if(q)walls.push([q,col])
    }
  });
  yield;
  lamp(74,-20,-104,'#3a62c8',1.1,60);
  lamp(76,-36.5,-151,'#ffc96a',2.2,13);
  lamp(74,-30,-140,'#7fe0ff',2,24);
  lamp(74,-48,-104,'#2a6fd0',1.5,48);
  lamp(-.4,-3.5,-1.2,'#4fffe0',2.2,9);
  lamp(1,-10,-2.5,'#7fb0ff',2,10);
  // small life on the floors: [room, how many, height to drop from, colours]
  const BED=['glowg','glowg','fern','anem','glowg','frill','sea5','tubes'];
  for(const[R,N,y0,L]of[[WOOD,760,-33,HUE],[LAKE,520,-30,[...WARM,'#5fd8ff','#38e8d0']],[VAULT,120,-55,ICE]]){
    for(let i=0;i<N;i++){
      const a=i*2.39996,r=Math.sqrt((i+.5)/N)*.93,x=R.x+S(a)*r*R.rx,z=R.z+C(a)*r*R.rz,y=floorAt(x,z,y0);
      if(y==null)continue;
      const n=normal(x,y,z);
      if(n.y<.45)continue;
      const dry=R==LAKE&&y>LEVEL-.2;
      if(R==LAKE&&y<LEVEL-9&&i%3)continue;
      put(dry?['fern','glowg','glowg'][i%3]:BED[(i*5+(a|0))%8],[x,y-.03,z],(dry?.6:.8)+hash(i,6)*1.1,L[Math.floor(n3(x*.09,1,z*.09)*7+hash(i,3)*1.4)%L.length],n);
      if(i%60==59)yield
    }
  }
  // shelves and grass on the walls
  for(const[R,N]of[[WOOD,260],[LAKE,150]])for(let i=0;i<N;i++){
    const a=hash(i,41)*TAU,v=(hash(i,42)-.42)*1.4,q=hit([R.x,R==LAKE?-34:R.y,R.z],[S(a)*C(v),S(v),C(a)*C(v)],80);
    if(!q||q.n.y>.6||lane(...q.p)<1)continue;
    const c=(R==LAKE?WARM:HUE)[Math.floor(a*2)%3];
    if(q.n.y<-.5){if(R==WOOD){
        const long=1.5+hash(i,3)*7;
        let l=.5;
        while(l<long&&!solid(q.p[0],q.p[1]-l-.7,q.p[2]))l+=.25;
        if(l>1)threads.push([q.p,Math.min(l,long),c])
      }}
    else put(i%4?'shelf':'glowg',q.p,1.2+hash(i,5)*2.4,c,i%4?new T.Vector3(q.n.x,0,q.n.z).normalize():q.n);
    if(i%40==39)yield
  }
  for(const[q,c]of walls)put(q.n.y<-.3?'glowg':'shelf',q.p,.8+hash(q.p[0],1)*.8,c,q.n.y<-.3?q.n:new T.Vector3(q.n.x,.01,q.n.z).normalize())
}
// a spot in the caves, in the Lantern Cave's own space, which is turned
const spot=(x,y,z)=>{const r=PLACES.list.cave.ry,c=C(r),s=S(r);return[x*c-z*s,y,x*s+z*c]};
return{spot,cav,near,hit,normal,floorAt,rock,lit,shine,lamp,lamps,giant,crystal,lay,solid,stick,lane,giants,beams,air,threads,plants,sheet,paint,
  LEVEL,WOOD,VAULT,LAKE,SHAFT,GATE,DIVE,RIVER,NOOK,ISLES,HUE,WARM,ICE}
})();
