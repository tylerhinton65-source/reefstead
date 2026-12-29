'use strict';
/* ---------- The trees of the Lantern Deep ----------
   Two plants, made up for this place (Tyler, Dec 27 2026: the mushroom wood reminded people too much of another game):
     willow   a lantern willow: a twisted silver trunk, limbs that fork and arch over, and curtains of light that hang from them
     hook     a giant lantern plant: one tall stem that bends over at the top and carries a paper lantern with ribs.
              With air: the lantern is open below and holds a bubble big enough to rest in
   m says where one stands and how big it is: {x,y,z foot, h height of the crown's edge or the lantern's mouth, R radius, H height above that,
   lx,lz how far the top is from the foot, c color, id, kind, air, root how deep the foot goes}. js/deepcave.js plants them.
   WILLOWS.build(k,m,hi) puts wood and lanterns in a Kit. WILLOWS.strands(m) lists the hanging threads [x,y,z,length], drawn many at a time
   with WILLOWS.strand(leaves), or put in a Kit with WILLOWS.hang. WILLOWS.lantern(k,x,y,z,R,c,id,hi) hangs one lantern from a spot. */
const WILLOWS=(()=>{
const T=THREE,PI=Math.PI,TAU=PI*2,S=Math.sin,C=Math.cos,hash=MODELS.hash;
const mix=(a,b,t)=>a+(b-a)*t,cl=(x,a,b)=>Math.max(a,Math.min(b,x));
const ss=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const ink=new T.Color,cream=new T.Color('#fff2d2'),BARK=new T.Color('#8e9db8'),MOSS=new T.Color('#3f9c86'),STAR=new T.Color('#4a6f9c');
// a point on a smooth line through L, t from 0 to 1
const cr=(a,b,c,d,t)=>.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t);
// softer: it rounds the corners instead of going through them
const bs=(a,b,c,d,t)=>((1-t)**3*a+(3*t*t*t-6*t*t+4)*b+(-3*t*t*t+3*t*t+3*t+1)*c+t*t*t*d)/6;
const on=(L,t)=>{
  const n=L.length-1,s=cl(t,0,1)*n,i=Math.min(n-1,s|0),q=j=>L[cl(j,0,n)];
    // past the ends it goes straight on, so that it starts and stops exactly there
  if(L.soft){const e=(j,c)=>j<0?2*L[0][c]-L[1][c]:j>n?2*L[n][c]-L[n-1][c]:L[j][c];return L[0].map((_,c)=>bs(e(i-1,c),e(i,c),e(i+1,c),e(i+2,c),s-i))}
  return L[0].map((_,e)=>cr(q(i-1)[e],q(i)[e],q(i+1)[e],q(i+2)[e],s-i))
};
/* a surface from a grid of points. tone(u,v) gives ink its color */
function sheet(k,nu,nv,at,tone,glow,kind){
  const p=[],ix=[],row=nu+1;
  for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++)p.push(...at(i/nu,j/nv));
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*row+i,b=a+row;ix.push(a,b,a+1,b,b+1,a+1)}
  const g=new T.BufferGeometry;
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setIndex(ix);
  g.computeVertexNormals();
  const n=g.attributes.normal,q=g.attributes.position;
  // round shapes close on themselves: share the direction there
  for(let j=0;j<=nv;j++){
    const a=j*row,b=a+nu;
    if(Math.hypot(q.getX(a)-q.getX(b),q.getY(a)-q.getY(b),q.getZ(a)-q.getZ(b))>1e-3)continue;
    const v=new T.Vector3(n.getX(a)+n.getX(b),n.getY(a)+n.getY(b),n.getZ(a)+n.getZ(b)).normalize();
    n.setXYZ(a,v.x,v.y,v.z);
    n.setXYZ(b,v.x,v.y,v.z)
  }
  let e=0;
  k.add(g,()=>{
    const i=e%row,j=Math.floor(e/row);
    e++;
    return tone(i/nu,j/nv)
  },glow,null,kind)
}
// a branch along a line, as thick as r(v,a) says
const A=new T.Vector3,B=new T.Vector3,D=new T.Vector3;
function limb(k,L,r,nu,nv,tone,glow,kind){
  const F=[];
  A.set(1,0,0);
  for(let j=0;j<=nv;j++){
    const p=on(L,j/nv),q=on(L,Math.min(1,j/nv+.02)),o=on(L,Math.max(0,j/nv-.02));
    D.set(q[0]-o[0],q[1]-o[1],q[2]-o[2]).normalize();
    A.addScaledVector(D,-A.dot(D)).normalize();
    B.crossVectors(D,A);
    F.push([p,A.toArray(),B.toArray()])
  }
  sheet(k,nu,nv,(u,v)=>{
    const[p,a,b]=F[Math.round(v*nv)],w=-u*TAU,R=r(v,w);
    return p.map((q,i)=>q+(a[i]*S(w)+b[i]*C(w))*R)
  },tone,glow,kind)
}

/* ---- the lantern ---- */
// from the top down: [radius, height], parts of R and H
const SHUT=[[.01,1.02],[.2,1],[.56,.93],[.87,.77],[1,.56],[.93,.36],[.66,.17],[.3,.02],[.06,-.12],[.004,-.17]];
const OPEN=[[.01,1.03],[.13,1],[.4,.92],[.73,.75],[.94,.52],[1,.33],[.93,.17],[.77,.05],[.7,-.03],[.68,-.1]];
// how wide an open one is at height e, 0 at the mouth and 1 at the top
const wide=e=>{
  for(let i=1;i<8;i++){
    const[a,b]=[OPEN[i-1],OPEN[i]];
    if(e<=a[1]&&e>=b[1])return mix(b[0],a[0],(e-b[1])/(a[1]-b[1]))
  }
  return e>1?0:.75
};
const RIBS=8;
// X,Y,Z: the middle of its mouth
function shade(k,X,Y,Z,R,H,c,id,hi,air,glow=.62,kind){
  kind=kind||31;
  const own=new T.Color(c),deep=own.clone().offsetHSL(-.075,.02,-.24),pale=own.clone().lerp(cream,.6),big=R>1.5,L=air?OPEN:SHUT;
  const nu=RIBS*(big?hi?10:5:hi?4:2),nv=big?hi?30:14:hi?10:6;
  const rib=a=>Math.pow(Math.abs(S(a*RIBS/2+id)),.6); // 0 on a rib, 1 between two
  const at=(u,v)=>{
    const a=-u*TAU,[r,e]=on(L,v),f=rib(a),q=R*r*(.91+.09*f)*(1+.025*S(a*2+id*3+v*5));
    // the lips of an open one end in points
    return[X+S(a)*q,Y+H*(e+(air?-.13*ss(.8,1,v)*f:0)),Z+C(a)*q]
  };
  sheet(k,nu,nv,at,(u,v)=>{
    const f=rib(-u*TAU),net=.5+.5*S(u*TAU*RIBS*4+S(v*30)*2)*S(v*46);
    ink.copy(deep).lerp(own,ss(.05,.6,f)*(.2+.8*ss(0,.5,v)));
    ink.lerp(pale,.75*ss(.2,1,f)*ss(.25,.85,v));
    return ink.multiplyScalar((1-.18*net*(big?1:.4))*(.4+.75*ss(0,.7,v)))
  },glow,kind);
  if(air){
    const it=nv;
    sheet(k,nu,it,(u,v)=>{
      const a=u*TAU,w=mix(.02,.97,v),[r,e]=on(L,w),f=rib(a),q=R*r*(.91+.09*f)*mix(.88,.95,ss(.7,1,v));
      return[X+S(a)*q,Y+H*(e-.02-.13*ss(.8,1,w)*f),Z+C(a)*q]
    },(u,v)=>ink.copy(own).lerp(pale,.15+.25*ss(0,.8,v)).multiplyScalar(.85*(.45+.4*v)*(.62+.38*ss(0,.5,rib(u*TAU)))),.42,kind)
  }
  // ribs you can see from far, and a green star of leaves where the stem holds it
  if(big)for(let i=0;i<RIBS;i++){
    const a=(i*PI-id)*2/RIBS,p=[];
    for(let j=1;j<=9;j++){const[r,e]=on(L,j/9*(air?.93:.96));p.push([X+S(a)*R*r*.925,Y+H*e,Z+C(a)*R*r*.925])}
    limb(k,p,v=>R*.018*(1.3-.6*v),hi?6:4,hi?16:9,()=>ink.copy(deep).multiplyScalar(.6),.12,24)
  }
  const n=big?6:5;
  for(let i=0;i<n;i++){
    const a=i/n*TAU+id,w=R*.17;
    sheet(k,big&&hi?6:2,big?hi?6:4:3,(u,v)=>{
      const[r,e]=on(L,.02+v*.24),side=(u-.5)*2*w*S(PI*Math.min(1,.16+v*.84))*(1-.15*v),q=R*(r*(.95)+.05)+.02*R;
      return[X+S(a)*q+C(a)*side,Y+H*(e+.03+.04*v*v)-Math.abs(u-.5)*w*.3,Z+C(a)*q-S(a)*side]
    },(u,v)=>ink.copy(STAR).multiplyScalar(.5+.5*v),.25,24)
  }
}
// one lantern that hangs from a spot on a thread of its own
function lantern(k,x,y,z,R,c,id,hi=true,cord=R*1.2,glow=.95,kind){
  const H=R*1.75;
  k.st([x,y,z],[x,y-cord-.02,z],Math.max(.012,R*.045),'#4f9c86',4,.15);
  shade(k,x,y-cord-H,z,R,H,c,id,hi,false,glow,kind)
}

/* ---- the willow ---- */
// its lines: trunk, limbs, and the twigs on them. Worked out the same way every time
function lines(m){
  if(m.L)return m.L;
  const{x,y,z,h,R,H,id}=m,hf=h*(.4+.12*hash(id,31)),F=[x+m.lx*.6,y+hf,z+m.lz*.6],w=hash(id,32)*TAU,b=h*.07;
  const trunk=[[x,y,z],[x+S(w)*b,y+hf*.34,z+C(w)*b],[F[0]-S(w)*b*.8,y+hf*.7,F[2]-C(w)*b*.8],F],limbs=[],twigs=[];
  const arm=(a,reach,peak,drop)=>{
    const p=(f,Y,b=0)=>[F[0]+S(a+b)*reach*f,y+Y,F[2]+C(a+b)*reach*f],s=(hash(id,a*9)-.5)*.5;
    const L=[F,p(.2,mix(hf,peak,.62),s),p(.5,peak*1.04,s*.6),p(.84,peak-drop*.2),p(1.04,peak-drop*1.15)];
    L.soft=1;
    return L
  };
  const n=5+id%3;
  for(let i=0;i<n;i++){
    const a=i/n*TAU+hash(id,i+33)*.8+id,reach=R*(.72+.36*hash(id,i+43)),L=arm(a,reach,h+H*(.3+.5*hash(id,i+53)),H*.55+h*.06);
    limbs.push(L);
    for(let j=0;j<3;j++){
      const t=[.42,.6,.78][j],P=on(L,t),e=a+(j%2?1:-1)*(i%2?1:-1)*(.65+.4*hash(id,i*3+j)),l=R*(.42-.07*j);
      const w=[P,[P[0]+S(e)*l*.4,P[1]+l*.16,P[2]+C(e)*l*.4],[P[0]+S(e)*l*.8,P[1]-l*.02,P[2]+C(e)*l*.8],[P[0]+S(e)*l,P[1]-l*.34,P[2]+C(e)*l]];
      w.soft=1;
      twigs.push(w)
    }
  }
  for(let i=0;i<3;i++)limbs.push(arm(i/3*TAU+id*2.1,R*(.3+.16*hash(id,i+63)),h+H*(.8+.2*hash(id,i+73)),H*.3));
  return m.L={trunk,limbs,twigs,F}
}
const thick=m=>m.R*.075+.14;
function willow(k,m,hi){
  const L=lines(m),r0=thick(m),id=m.id,own=new T.Color(m.c),wood=m.plain?24:33;
  const bark=(v0,v1)=>(u,v)=>ink.copy(BARK).multiplyScalar(.62+.2*S(u*TAU*4+v*9+id)).lerp(own,.04+.22*mix(v0,v1,v));
  // three stems twisted into one, with roots that spread
  // its top is round and closes a little above the fork, inside the limbs that start there
  const root=[L.trunk[0][0],L.trunk[0][1]-m.root,L.trunk[0][2]],F=L.F,E=L.trunk[2],T0=[root,...L.trunk,F.map((v,e)=>v+(v-E[e])/Math.hypot(F[0]-E[0],F[1]-E[1],F[2]-E[2])*r0*3)];
  limb(k,T0,(v,a)=>{
    v*=1.25;
    const f=Math.max(0,1-v*1.6),o=Math.max(0,v-1)*4;
    return r0*Math.sqrt(Math.max(.0004,1-o*o))*(1+.2*S(a*3+v*7+id)+1.5*f*f*f*(.55+.45*S(a*5+id)))*(1.05-.3*Math.min(1,v))
  },hi?24:12,hi?35:15,bark(0,.38),.1,wood);
  for(const q of L.limbs)limb(k,q,(v,a)=>r0*mix(.62,.07,Math.pow(v,.7))*(1+.12*S(a*3+v*9)),hi?10:6,hi?24:9,bark(.3,1),.16,wood);
  for(const q of L.twigs)limb(k,q,v=>r0*mix(.2,.035,v),hi?6:4,hi?14:5,bark(.7,1),.22,wood);
  // paper lanterns in the crown
  const n=Math.round(1.5+m.R*.8);
  m.lit=[];
  for(let i=0;i<n;i++){
    const q=L.twigs[(i*5+id)%L.twigs.length],p=on(q,.45+.5*hash(id,i+83)),R=(.2+.2*hash(id,i+93))*(.6+m.R*.09),cord=.3+hash(id,i+103)*m.h*.14;
    // never two in one place
    if(m.lit.some(l=>Math.hypot(p[0]-l[0],p[1]-cord-R*.9-l[1],p[2]-l[2])<(R+l[3])*1.15))continue;
    lantern(k,p[0],p[1],p[2],R,m.lamp||'#ffae42',i+id,hi,cord,.95,m.plain&&24);
    m.lit.push([p[0],p[1]-cord-R*.9,p[2],R])
  }
}
// where its threads hang: closer together toward the ends of the limbs, longest at the outside
function strands(m,dense=1){
  const L=lines(m),out=[],id=m.id;
  let n=0;
  const along=(q,l,t0,k)=>{
    const c=Math.ceil(l*3.4*dense*k);
    for(let i=0;i<c;i++){
      n++;
      const t=mix(t0,1,(i+hash(n,id))/c),p=on(q,t),e=hash(n,id+1)*TAU,o=.16*hash(n,id+2)*Math.sqrt(m.R),y=p[1]-.03,rise=y-m.y;
      const far=ss(.2,.9,Math.hypot(p[0]-m.x-m.lx*.6,p[2]-m.z-m.lz*.6)/m.R),l=rise*(.22+.5*far*(.45+.55*hash(n,id+3))+.12*hash(n,id+4));
      out.push([p[0]+S(e)*o,y,p[2]+C(e)*o,l])
    }
  };
  L.limbs.forEach((q,i)=>along(q,i<L.limbs.length-3?m.R:m.R*.5,.36,1));
  for(const q of L.twigs)along(q,m.R*.36,.12,1.15);
  return out
}
// one thread of light, one long and hanging down from 0: small pointed leaves in pairs, and a drop at the end
function strand(leaves,wide=1){
  const p=[],c=[],mk=[],n=[],w=.0052*wide;
  const tri=(a,b,d,nx,nz)=>{
    for(const q of[a,b,d]){
      p.push(...q);
      const f=-q[1],v=.32+.68*f*f;
      c.push(v,v,v);
      mk.push(.5+.75*f,32,0);
      n.push(nx,.25,nz)
    }
  };
  for(const[x,z]of[[1,0],[0,1]]){
    tri([-w*x,0,-w*z],[w*x,0,w*z],[-w*x,-1,-w*z],z,x);
    tri([w*x,0,w*z],[w*x,-1,w*z],[-w*x,-1,-w*z],z,x)
  }
  for(let i=0;i<leaves;i++){
    const y=-(i+.8)/(leaves+.6),a=i*2.2,s=(.042+.02*S(i*1.7))*wide*(1.1-.45*Math.pow(1+y,2)),l=.8/leaves+.004,x=S(a),z=C(a);
    tri([0,y,0],[x*s-z*s*.22,y-l*.45,z*s+x*s*.22],[x*s*1.1,y-l*1.25,z*s*1.1],z,x);
    tri([0,y,0],[x*s*1.1,y-l*1.25,z*s*1.1],[x*s+z*s*.22,y-l*.45,z*s-x*s*.22],-z,x)
  }
  return{p,c,mk,n}
}
function strandGeo(leaves,wide){
  const q=strand(leaves,wide),g=new T.BufferGeometry;
  for(const[a,b]of[['position','p'],['color','c'],['mk','mk'],['normal','n']])g.setAttribute(a,new T.Float32BufferAttribute(q[b],3));
  for(const a of['lit','dir'])g.setAttribute(a,new T.Float32BufferAttribute(new Float32Array(q.p.length),3));
  return g
}
// the same threads as part of a model, for the small willow you can build
function hang(k,m,dense,leaves,wide,glow=.8){
  const q=strand(leaves,wide),own=new T.Color(m.c);
  for(const[x,y,z,l]of strands(m,dense)){
    const g=new T.BufferGeometry,p=q.p.map((v,i)=>v*(i%3==1?l:1));
    g.setAttribute('position',new T.Float32BufferAttribute(p,3));
    g.setAttribute('normal',new T.Float32BufferAttribute(q.n,3));
    k.add(g,(X,Y)=>ink.copy(own).lerp(cream,.3*ss(0,-1,Y/l)).multiplyScalar(.5+.5*ss(0,-l,Y)),glow,k.m(x,y,z,0,x*9),19)
  }
}

/* ---- the giant lantern plant ---- */
const stem=m=>{
  if(m.L)return m.L;
  const{x,y,z,h,H,lx,lz}=m,at=(f,Y)=>[x+lx*f,y+Y,z+lz*f],top=h+H*1.3;
  return m.L=[at(0,0),at(-.2,top*.3),at(-.2,top*.66),at(.12,top*.94),at(.55,top*1.02),at(.9,h+H*1.16),at(1,h+H*.99)]
};
function hook(k,m,hi){
  const L=stem(m),r0=m.R*.07+.1,own=new T.Color(m.c),{id}=m;
  limb(k,[[m.x,m.y-m.root,m.z],...L],(v,a)=>r0*(1+1.5*Math.pow(Math.max(0,1-v*1.5),4)*(.7+.3*S(a*5+id))+.1*S(a*4+v*12))*mix(1,.5,v),hi?16:8,hi?34:16,
    (u,v)=>ink.copy(MOSS).multiplyScalar(.5+.25*S(u*TAU*4+v*12)).lerp(own,.45*ss(.6,1,v)),.14,m.plain?24:33);
  shade(k,m.x+m.lx,m.y+m.h,m.z+m.lz,m.R,m.H,m.c,id,hi,m.air,m.glow,m.plain&&24);
  // leaves on the stem, folded along the middle, the lowest the biggest
  for(let i=0;i<5;i++){
    const t=.16+i*.13,p=on(L,t),a=i*2.4+id,l=(m.R*.42+.5)*(1.1-.13*i),w=l*.36;
    sheet(k,hi?8:4,hi?9:5,(u,v)=>{
      const s=(u-.5)*2,b=w*Math.pow(S(PI*Math.min(1,.02+Math.pow(v,.72)*.98)),.8)*s,f=l*(.12+v),Y=l*(.42*S(v*2.1)-.24*v*v)+Math.abs(s)*w*.3*(1-v)+.05*l*S(v*9+s*3)*Math.abs(s);
      return[p[0]+S(a)*f+C(a)*b,p[1]+Y,p[2]+C(a)*f-S(a)*b]
    },(u,v)=>ink.copy(MOSS).lerp(own,.12*v).multiplyScalar(.6+.5*Math.abs(S(v*24+Math.abs(u-.5)*14))*.5+.4*ss(.1,0,Math.abs(u-.5))),.22,m.plain?24:31)
  }
}
// the small ones you can build, and those in the botanist's pots: made big and drawn small. s: how much smaller
const small=(k,x,y,z,s,ry,m,hi=false)=>{
  const was=k.o;
  k.o=was.clone().multiply(k.m(x,y,z,0,ry,0,s,s,s));
  build(k,{x:0,y:0,z:0,lx:0,root:.4,...m,lz:m.lz??m.R*1.15+.3,H:m.H??m.R*1.36,kind:m.kind||'hook'},hi);
  k.o=was
};
const build=(k,m,hi)=>(m.kind=='hook'?hook:willow)(k,m,hi);
// is there wood or lantern here? The stem and the trunk are sticks (DEEPKIT.stick)
function inside(m,x,y,z){
  if(m.kind!='hook')return false;
  const e=(y-m.y-m.h)/m.H;
  if(e<-.04||e>1)return false;
  const r=Math.hypot(x-m.x-m.lx,z-m.z-m.lz)/m.R,w=wide(cl(e,0,1));
  return r<w&&!(m.air&&r<w*.9&&e<.9)
}
const sticks=m=>{
  const L=m.kind=='hook'?stem(m):lines(m).trunk,n=m.kind=='hook'?9:4,r=m.kind=='hook'?m.R*.07+.1:thick(m),out=[];
  for(let i=0;i<n;i++)out.push([on(L,i/n),on(L,(i+1)/n),r*(m.kind=='hook'?1-.045*i:1.15)]);
  return out
};
return{build,small,lantern,strands,strandGeo,hang,inside,sticks,lines,wide,thick}
})();
