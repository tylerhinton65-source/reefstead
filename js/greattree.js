/* The great tree in the middle of the grand dome: an old giant on spreading roots, with hanging blossom, warm lanterns, a mossy garden
   at its foot, and falling petals. Load after skyline.js. One global: GREATTREE.
   Three versions of the same tree: the full one near you, one with fewer and slightly bigger leaves, and a light one for far off.
   They trade places cloud of leaves by cloud of leaves as you come closer (`fit`), so the tree never jumps from one look to another.
   ITEMS.bigtree only points here, so its place in saves and the room it needs stay as they were. */
const GREATTREE=(()=>{
const T=THREE,PI=Math.PI,TAU=PI*2,S=Math.sin,C=Math.cos,{Kit}=MODELS;
const mix=(a,b,t)=>a+(b-a)*t,cl=(v,a,b)=>v<a?a:v>b?b:v,ss=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const h1=(i,j=0,k=0)=>{let n=Math.imul(i|0,374761393)+Math.imul(j|0,668265263)+Math.imul(k|0,1103515245);n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296};
const n3=(x,y,z)=>{
  const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z);
  let u=x-i,v=y-j,w=z-k;
  u=u*u*(3-2*u);v=v*v*(3-2*v);w=w*w*(3-2*w);
  const f=(a,b,c)=>h1(i+a,j+b,k+c);
  return mix(mix(mix(f(0,0,0),f(1,0,0),u),mix(f(0,1,0),f(1,1,0),u),v),mix(mix(f(0,0,1),f(1,0,1),u),mix(f(0,1,1),f(1,1,1),u),v),w)
};
const V=(x,y,z)=>new T.Vector3(x,y,z),col=c=>new T.Color(c),tmp=new T.Color;
const BARK=20,LEAF=19;

// which version is being made: 0 full, 1 middle, 2 far. `by` picks the number for it
let ver=0;
const by=(a,b,c)=>ver==0?a:ver==1?b:c;

/* ---- the shape: where the trunk, branches and clouds of leaves are. All versions use it ---- */
const TOP=7.4,BED=3.05;
// how high the mossy ground is, r metres from the trunk's middle
const soil=(x,z)=>{
  const r=Math.hypot(x,z);
  return .3+.56*Math.sqrt(Math.max(0,1-(r/BED)**2))+(r<BED-.25?.09*(n3(x*1.6,3,z*1.6)-.4):0)
};
const spine=y=>V(.3*S(y*.62+.4)-.12,y,.26*S(y*.5+2.4)-.17);
const thick=y=>mix(.6,.13,Math.pow(cl(y/TOP,0,1),.8));
const LIMBS=[],TIPS=[];
for(let i=0;i<9;i++){
  const a=i*2.4+.5,y=3.1+i*.46,o=i<7?3.35-i*.24:1.75-(i-7)*.5,p=spine(y),rise=1.35+.13*i;
  const at=(t,b=0)=>V(p.x+S(a+b)*o*t,y+rise*(1.25*t-.35*t*t)+.16*S(t*7+i),p.z+C(a+b)*o*t);
  LIMBS.push({p:[p,at(.18,.1),at(.45,-.1),at(.74,.07),at(1)],a:thick(y)*.62,b:.07});
  for(let j=0;j<3;j++){
    const f=at([.5,.72,.98][j],[-.1,.07,0][j]),b=a+[-.85,.8,.1][j],l=[1.35,1.2,.75][j]*(1-.045*i),e=V(f.x+S(b)*l,f.y+.55+.25*h1(i,j),f.z+C(b)*l);
    const out=Math.hypot(e.x,e.z);
    if(out>3.95){e.x*=3.95/out;e.z*=3.95/out}
    LIMBS.push({p:[f,V(mix(f.x,e.x,.5),mix(f.y,e.y,.35),mix(f.z,e.z,.5)),e],a:.085,b:.03,twig:1});
    TIPS.push({p:e,r:(1.2-.035*i)*(.88+.3*h1(i,j,5))})
  }
}
{
  const t=spine(TOP);
  for(const[x,y,z,r]of[[0,1.15,0,1.15],[.95,.6,.45,1],[-.8,.7,.55,1],[.1,.55,-.95,1]])TIPS.push({p:V(t.x+x,t.y+y,t.z+z),r}),LIMBS.push({p:[V(t.x,t.y-.3,t.z),V(t.x+x*.5,t.y+y*.4,t.z+z*.5),V(t.x+x,t.y+y-.1,t.z+z)],a:.12,b:.04,twig:1})
}

/* ---- the wood ---- */
const DARK=col('#33231c'),WOOD=col('#7d5b42'),PALE=col('#b18a66'),MOSS=col('#6f9a3e');
// g: 0 in a crack, 1 on a ridge. m: how mossy
const bark=(g,m)=>tmp.copy(DARK).lerp(WOOD,ss(0,.5,g)).lerp(PALE,ss(.55,1,g)*.75).lerp(MOSS,m).clone();
// a round shape along a curve. rad(t,a) says how thick and how light: [radius, ridge, moss]
function skin(k,pts,seg,sides,rad){
  const cv=new T.CatmullRomCurve3(pts,false,'centripetal'),fr=cv.computeFrenetFrames(seg,false),b=k.cur,P=[],c=V(0,0,0),K=[];
  for(let i=0;i<=seg;i++){
    const t=i/seg;
    cv.getPointAt(t,c);
    for(let j=0;j<=sides;j++){
      const a=j%sides/sides*TAU,q=rad(t,a,c),n=fr.normals[i],m=fr.binormals[i];
      P.push(c.x+(n.x*C(a)+m.x*S(a))*q[0],c.y+(n.y*C(a)+m.y*S(a))*q[0],c.z+(n.z*C(a)+m.z*S(a))*q[0]);
      K.push(bark(q[1],q[2]))
    }
  }
  const I=[],w=sides+1;
  for(let i=0;i<seg;i++)for(let j=0;j<sides;j++){const a=i*w+j;I.push(a,a+1,a+w,a+1,a+w+1,a+w)}
  const g=new T.BufferGeometry;
  g.setAttribute('position',new T.Float32BufferAttribute(P,3));
  g.setIndex(I);
  g.computeVertexNormals();
  const N=g.attributes.normal.array;
  // close the seam, and make sure the outside is outside
  for(let i=0;i<=seg;i++)for(let d=0;d<3;d++){const u=(i*w)*3+d,v=(i*w+sides)*3+d,s=N[u]+N[v];N[u]=N[v]=s/2}
  const v0=b.p.length/3;
  for(let i=0;i<P.length/3;i++){b.p.push(P[i*3],P[i*3+1],P[i*3+2]);b.n.push(N[i*3],N[i*3+1],N[i*3+2]);b.c.push(K[i].r,K[i].g,K[i].b);b.m.push(.01,k.rough,-2);b.u.push(j0(i,w)/sides,i/w/seg)}
  for(const i of I)b.i.push(v0+i)
}
const j0=(i,w)=>i%w;
function wood(k){
  k.rough=BARK;
  // the trunk: seven ribs that twist up it and run out into the roots
  const pts=[];
  for(let y=.35;y<=TOP+.01;y+=.47)pts.push(spine(y));
  skin(k,pts,by(58,26,14),by(56,28,14),(t,a,c)=>{
    const y=c.y,tw=a*7+y*.75,rib=.5+.5*S(tw),flare=Math.pow(1-ss(.3,2.1,y),2);
    const crack=ver<2?n3(a*7.6,y*1.15,1)*.6+n3(a*17,y*2.4,7)*.4:.5;
    const r=thick(y)*(1+.17*rib*(1-t*.6))+flare*(.22+.62*Math.pow(rib,1.5))+(crack-.5)*.13*(1-t*.6);
    const moss=ss(.45,.75,n3(a*2.2+4,y*1.2,3))*ss(3.6,.7,y)*.8*(.4+.6*rib);
    return[r,cl(crack*1.25-.12+rib*.18,0,1),moss]
  });
  // roots that snake over the moss and dive under it
  for(let i=0;i<8;i++){
    const a=i/8*TAU+.25+h1(i,2)*.3,L=1.7+h1(i,3)*.85,q=[];
    for(let j=0;j<=5;j++){
      const t=j/5,d=.35+L*t,b=a+S(t*4+i*1.7)*.3*t,x=S(b)*d,z=C(b)*d;
      q.push(V(x,soil(x,z)+(1-t)*.26-t*t*.2+.05*S(t*9+i),z))
    }
    skin(k,q,by(22,9,5),by(12,7,5),(t,b)=>{const g=n3(b*3,t*14+i*9,2);return[mix(.2,.05,t)*(1+(g-.5)*.4),g,ss(.5,.8,n3(t*5,i,b))*.6]})
  }
  LIMBS.forEach((l,i)=>{
    if(ver==2&&l.twig)return;
    skin(k,l.p,l.twig?by(8,4):by(22,10,6),l.twig?by(7,4):by(14,8,5),(t,a)=>{const g=n3(a*2.6,t*9+i*7,5);return[mix(l.a,l.b,t)*(1+(g-.5)*.3),g*.95,l.twig?0:ss(.55,.85,n3(t*6,i*3,a))*.5]})
  })
}

/* ---- leaves: thousands of small folded ones, shaded as if each cloud were one soft round thing ---- */
const GREENS=['#2f6b2c','#47862f','#62a03a','#86bb48','#aed45e'].map(col);
// p: foot, d: which way it points, n: which way its cloud faces, L: long, w: wide, c: color
function blade(b,p,d,n,L,w,c,fold,kind=LEAF,glow=.02){
  const s=V(0,0,0).crossVectors(d,n);
  if(s.lengthSq()<1e-6)s.set(1,0,0);
  s.normalize();
  const v0=b.p.length/3,put=(t,e,up,u)=>{
    b.p.push(p.x+d.x*L*t+s.x*e*w+n.x*up,p.y+d.y*L*t+s.y*e*w+n.y*up-(t*t)*L*.16,p.z+d.z*L*t+s.z*e*w+n.z*up);
    const x=n.x+s.x*e*.45,y=n.y+s.y*e*.45,z=n.z+s.z*e*.45,l=Math.hypot(x,y,z)||1;
    b.n.push(x/l,y/l,z/l);
    b.c.push(c.r,c.g,c.b);
    b.m.push(glow,kind,-2);
    b.u.push(u,t)
  };
  put(0,0,0,.5);
  put(.48,-1,.12*L,0);
  put(.55,0,0,.5);
  put(.48,1,.12*L,1);
  put(1,0,-.05*L,.5);
  if(fold)b.i.push(v0,v0+3,v0+2,v0,v0+2,v0+1,v0+2,v0+3,v0+4,v0+2,v0+4,v0+1);
  else b.i.push(v0,v0+3,v0+4,v0,v0+4,v0+1)
}
// remembers where one bunch ends in the list of triangles, so a version can be shown in part
const mark=k=>(k.marks=k.marks||[0]).push(k.cur.i.length);
const lowest=Math.min(...TIPS.map(t=>t.p.y)),highest=Math.max(...TIPS.map(t=>t.p.y));
function canopy(k){
  const fine=ver==0;
  const n=V(0,0,0),d=V(0,0,0),p=V(0,0,0);
  TIPS.forEach((o,q)=>{
    // how far out the cloud reaches in a direction
    const puff=(x,y,z)=>.8+.42*n3(x*1.9+q*3,y*1.9,z*1.9);
    const many=Math.round(by(450,235,135)*o.r*o.r);
    // the outer leaves first, then the darker ones behind them
    for(let v=0;v<many;v++){
      const outer=Math.ceil(many*.75),deep=v>=outer&&ver<2,i=ver<2?(deep?(v-outer)*4+3:v+Math.floor(v/3)):v,u=1-1.98*(i+.5)/many,a=i*2.39996+q,h=Math.sqrt(1-u*u),bump=puff(S(a)*h,u,C(a)*h);
      n.set(S(a)*h,u*1.1+.25,C(a)*h).normalize();
      const R=o.r*bump*(deep?.72:.86+.2*h1(i,q));
      p.set(o.p.x+S(a)*h*R,o.p.y+.1+u*R*.64,o.p.z+C(a)*h*R);
      // each leaf points out and to a side, and hangs a little
      const t=a+(h1(i,q,1)-.5)*2.6;
      d.set(S(t),.35*u-.3+(h1(i,q,2)-.5)*.7,C(t)).normalize();
      // sunny on top and on the ridges, deep green below and inside
      const lit=cl(.2+.34*u+.8*(bump-.95)+.42*(o.p.y-lowest)/(highest-lowest)+(h1(i,q,3)-.5)*.3-(deep?.18:0),0,.999)*4,e=Math.floor(lit);
      tmp.copy(GREENS[e]).lerp(GREENS[Math.min(4,e+1)],lit-e);
      const L=by(.21,.275,.345)*(.8+.5*h1(i,q,4));
      blade(k.cur,p,d,n,L,L*by(.3,.33,.36),tmp,fine)
    }
    // a green heart, so there is leaf wherever you look through. It comes last: what the leaves already cover is not painted again
    const g=new T.IcosahedronGeometry(1,by(2,2,1)),P=g.attributes.position,N=g.attributes.normal;
    for(let i=0;i<P.count;i++){
      const x=P.getX(i),y=P.getY(i),z=P.getZ(i),f=o.r*puff(x,y,z)*by(.66,.68,.73);
      P.setXYZ(i,x*f,y*f*.62,z*f);
      N.setXYZ(i,x,y,z)
    }
    k.add(g,(x,y)=>tmp.set('#2c5c28').lerp(GREENS[1],ss(-.5,.6,y/o.r)*.7),.03,k.m(o.p.x,o.p.y+.1,o.p.z),LEAF);
    mark(k)
  })
}

/* ---- hanging blossom, like wisteria: long soft clusters below the branches ---- */
const HANG=[];
TIPS.forEach((o,q)=>{
  if(q>20)return;
  for(let i=0;i<2;i++){
    const a=q*1.9+i*2.7,r=o.r*(.35+.4*h1(q,i,8)),x=o.p.x+S(a)*r,z=o.p.z+C(a)*r;
    HANG.push({p:V(x,o.p.y-o.r*.28,z),l:.7+.85*h1(q,i,9),k:h1(q,i,10)})
  }
});
const BLOOM=[['#f7e6ff','#c99cf0','#9a78e8'],['#fff4fa','#ffb3d6','#e988c8']].map(L=>L.map(col));
function blossom(k){
  const fine=ver==0;
  const n=V(0,0,0),d=V(0,0,0),p=V(0,0,0);
  HANG.forEach((o,q)=>{
    const K=BLOOM[o.k<.68?0:1],N=Math.round(o.l*by(62,32,18));
    if(fine)k.st([o.p.x,o.p.y+.3,o.p.z],[o.p.x,o.p.y-o.l,o.p.z],.008,'#6f8a45',4);
    for(let i=0;i<N;i++){
      const t=(i+.5)/N,a=i*2.39996+q,r=(.12*Math.pow(1-t,.65)+.018)*(.7+.5*h1(i,q));
      n.set(S(a),.25,C(a)).normalize();
      p.set(o.p.x+S(a)*r*.6,o.p.y-t*o.l,o.p.z+C(a)*r*.6);
      d.set(S(a+.5),-.5,C(a+.5)).normalize();
      tmp.copy(K[0]).lerp(K[1],ss(0,.55,t)).lerp(K[2],ss(.5,1,t)).multiplyScalar(.86+.28*h1(i,q,2));
      const L=by(.105,.145,.19)*(1.1-.5*t);
      blade(k.cur,p,d,n,L,L*.46,tmp,0,LEAF,.1)
    }
    if(q%6==5||q==HANG.length-1)mark(k)
  })
}

/* ---- the garden at its foot ---- */
function moss(k){
  k.rough=BARK;
  // soft green ground with paths of dark soil, over the round bed
  const R=by(16,9,4),A=by(64,36,18),b=k.cur,v0=b.p.length/3;
  for(let i=0;i<=R;i++)for(let j=0;j<=A;j++){
    const r=(BED-.03)*Math.sqrt(i/R),a=j%A/A*TAU,x=S(a)*r,z=C(a)*r,e=.06;
    const nx=(soil(x-e,z)-soil(x+e,z))/(2*e),nz=(soil(x,z-e)-soil(x,z+e))/(2*e),l=Math.hypot(nx,1,nz),m=n3(x*2.1,1,z*2.1),f=n3(x*7,2,z*7);
    b.p.push(x,soil(x,z)+.035,z);
    b.n.push(nx/l,1/l,nz/l);
    tmp.set('#4f3a28').lerp(col('#5f8f36'),ss(.28,.42,m)).lerp(col('#a3c653'),ss(.5,.85,f)*ss(.35,.5,m)*.7);
    b.c.push(tmp.r,tmp.g,tmp.b);
    b.m.push(.01,k.rough,-2);
    b.u.push(0,0)
  }
  for(let i=0;i<R;i++)for(let j=0;j<A;j++){const a=v0+i*(A+1)+j;b.i.push(a,a+A+1,a+1,a+1,a+A+1,a+A+2)}
}
// a spot in the bed, away from the trunk and roots
const bed=(i,k,from=1.25,to=2.75)=>{const a=i*2.39996+k*1.3,r=Math.sqrt(mix(from*from,to*to,h1(i,k)));return V(S(a)*r,soil(S(a)*r,C(a)*r)+.02,C(a)*r)};
function garden(k){
  const fine=ver==0;
  const n=V(0,0,0),d=V(0,0,0),p=V(0,0,0);
  // ferns: arching fronds with leaflets down both sides
  const ferns=by(13,13,7);
  for(let i=0;i<ferns;i++){
    const o=bed(i,1,1.5,2.5),big=.55+.4*h1(i,4),F=by(9,8,5);
    for(let f=0;f<F;f++){
      const a=f/F*TAU+h1(i,f)*.6,M=by(13,6,3);
      const at=t=>V(o.x+S(a)*big*t*.95,o.y+big*(1.25*t-1.05*t*t),o.z+C(a)*big*t*.95);
      for(let j=1;j<=M;j++){
        const t=j/M,q=at(t*.97);
        tmp.copy(GREENS[1]).lerp(GREENS[3],t*.7+h1(i,f,j)*.25);
        for(const s of[-1,1]){
          n.set(-S(a)*.3,1,-C(a)*.3).normalize();
          d.set(S(a+s*1.15),.1,C(a+s*1.15)).normalize();
          const L=big*by(.27,.36,.5)*S(PI*Math.min(1,t*.8+.2))+.02;
          blade(k.cur,q,d,n,L,L*by(.17,.23,.3),tmp,0)
        }
      }
    }
  }
  // broad leaves, in clumps
  for(let i=0;i<by(9,9,5);i++){
    const o=bed(i,5,1.5,2.7);
    for(let j=0;j<by(11,8,5);j++){
      const a=j*2.4,u=.35+.06*j;
      d.set(S(a),u,C(a)).normalize();
      n.set(-S(a)*u,1,-C(a)*u).normalize();
      tmp.set(i%3?'#5fa05a':'#7fc0a0').lerp(GREENS[4],h1(i,j)*.4);
      blade(k.cur,o,d,n,.42-.012*j,.12,tmp,1)
    }
  }
  // flowers: little stars, and tall blue spikes
  const FL=['#fff6e8','#ff9fc4','#ffd66b','#ffffff','#c7a0ff'].map(col);
  for(let i=0;i<by(120,90,34);i++){
    const o=bed(i,9,1.15,2.85),h=.13+.16*h1(i,6),c=FL[Math.floor(h1(Math.floor(i/6),7)*5)],P=by(6,4,3);
    if(fine)k.st([o.x,o.y,o.z],[o.x,o.y+h,o.z],.007,'#5b8a3c',3);
    for(let j=0;j<P;j++){
      const a=j/P*TAU+i;
      d.set(S(a),.35,C(a)).normalize();
      n.set(-S(a)*.3,1,-C(a)*.3).normalize();
      p.set(o.x,o.y+h,o.z);
      blade(k.cur,p,d,n,by(.1,.11,.14),by(.034,.045,.06),c,0,LEAF,.08)
    }
    if(fine)k.sp(.014,o.x,o.y+h+.012,o.z,'#ffc83d',.1,1,.7,1,6)
  }
  for(let i=0;i<by(16,16,6);i++){
    const o=bed(i,13,1.6,2.8),h=.42+.3*h1(i,8),N=by(26,13,6);
    for(let j=0;j<N;j++){
      const t=j/N,a=j*2.4;
      n.set(S(a),.3,C(a)).normalize();
      d.set(S(a),.25,C(a)).normalize();
      p.set(o.x,o.y+h*(.3+.75*t),o.z);
      tmp.set('#5f7fe8').lerp(col('#b79bff'),t);
      blade(k.cur,p,d,n,by(.075,.1,.13)*(1.1-.7*t),by(.025,.038,.06),tmp,0,LEAF,.1)
    }
  }
  mark(k)
}
// smooth stones, glowing mushrooms by the roots, and the lanterns. They go in the piece's solid mesh
const LAMPS=[];
for(let i=0;i<13;i++){
  const o=TIPS[(i*2+1)%25],a=i*2.1,r=o.r*.5;
  LAMPS.push({p:V(o.p.x+S(a)*r,o.p.y-o.r*.4,o.p.z+C(a)*r),l:.45+.8*h1(i,30),s:.095+.035*h1(i,31)})
}
function extras(k){
  const fine=ver==0;
  for(const[i,L]of LAMPS.entries()){
    const y=L.p.y-L.l,s=L.s;
    if(fine){
      k.cy(.006,.006,L.l+.3,L.p.x,L.p.y-L.l/2+.15,L.p.z,'#5a4a3c',0,4);
      k.cy(s*.42,s*.6,s*.4,L.p.x,y+s*.98,L.p.z,'#c79a4a',0,12);
      k.to(s*.86,.007,L.p.x,y,L.p.z,'#c79a4a',0,0,i,TAU,20)
    }
    k.sp(s,L.p.x,y,L.p.z,'#ffd48a',.95,1,1.15,1,by(14,9,6))
  }
  if(ver==2)return;
  for(let i=0;i<17;i++){const o=bed(i,17,1.5,2.85),s=.1+.16*h1(i,18);k.add(CLIFFS.hew(1,40+i,[s*1.3,s*.7,s]),i%3?'#a9aca4':'#c9c4b6',0,k.m(o.x,o.y+s*.1,o.z,0,i),BARK)}
  if(fine)for(let i=0;i<22;i++){
    // little teal ones, like the glowing trees outside
    const a=Math.floor(i/4)*1.27+.3+(i%4)*.09,r=.95+(i%4)*.13+.2*h1(i,20),x=S(a)*r,z=C(a)*r,y=soil(x,z),h=.07+.1*h1(i,21),s=.03+.028*h1(i,22);
    k.cy(s*.2,s*.32,h,x,y+h/2,z,'#d8efe6',.1,6);
    k.add(new T.SphereGeometry(s,12,6,0,TAU,0,PI*.55),'#7ff5e0',.75,k.m(x,y+h-.005,z),0)
  }
}

/* ---- petals that fall, all in one small shape that is moved while you are near ---- */
const PET=26;
function drift(){
  const b=new T.BufferGeometry,n=PET,P=new Float32Array(n*12),N=new Float32Array(n*12),K=new Float32Array(n*12),M=new Float32Array(n*12),U=new Float32Array(n*8),I=[];
  for(let i=0;i<n;i++){
    const c=BLOOM[i%3?0:1][1];
    for(let v=0;v<4;v++){
      const e=i*4+v;
      N[e*3+1]=1;
      K.set([c.r,c.g,c.b],e*3);
      M.set([.12,LEAF,-2],e*3);
      U.set([v&1,v>>1],e*2)
    }
    I.push(i*4,i*4+1,i*4+2,i*4+1,i*4+3,i*4+2)
  }
  const f=(k,a,z)=>b.setAttribute(k,new T.BufferAttribute(a,z));
  f('position',P,3);f('normal',N,3);f('color',K,3);f('mk',M,3);f('uv',U,2);
  b.setIndex(I);
  b.boundingSphere=new T.Sphere(V(0,4,0),7);
  return b
}
function blow(m,t){
  const a=m.geometry.attributes.position,P=a.array;
  let q=0;
  const quad=(x,y,z,ux,uy,uz,vx,vy,vz,thin=1)=>{for(let v=0;v<4;v++){const e=v&1?1:-1,f=(v>>1?1:-1)*(e<0?thin:1);P[q++]=x+ux*e+vx*f;P[q++]=y+uy*e+vy*f;P[q++]=z+uz*e+vz*f}};
  for(let i=0;i<PET;i++){
    const o=HANG[i*5%HANG.length],life=9+5*h1(i,40),T0=(t/life+h1(i,41))%1,h=o.p.y-o.l*.5,y=mix(h,.75,T0),w=t*1.1+i*2;
    const x=o.p.x+S(w)*.35+S(i)*T0*1.1,z=o.p.z+C(w*.8)*.35+C(i)*T0*1.1,s=.034*Math.min(1,(1-T0)*9,T0*20),r=t*2.2+i; // small as it leaves the flower and as it lands
    quad(x,Math.max(y,.4),z,C(r)*s,S(r)*s*.7,S(r*.6)*s,-S(r)*s*.5,C(r*.7)*s*.7,C(r)*s,.35)
  }
  a.needsUpdate=true
}

/* ---- what the game uses ---- */
const LOW=()=>typeof coarse!='undefined'&&coarse;
const solid=k=>{
  wood(k);
  moss(k);
  extras(k)
};
const leafy=k=>{
  canopy(k);
  blossom(k);
  garden(k);
  return k.marks
};
// makes one version. Whatever happens, `ver` is back at the full one afterwards
const as=(v,f)=>{
  ver=v;
  try{return f()}finally{ver=0}
};
let full=null,rest=null,small=null;
const mk=k=>{
  if(LOW())return;
  solid(k);
  for(const i of[1,4,7,10,12]){const L=LAMPS[i];k.lamps.push([L.p.x,L.p.y-L.l,L.p.z,'#ffcf86',3])}
};
const pl=k=>{
  if(!LOW())full=leafy(k)
};
// the same corners and triangles as g, but with its own choice of which of them to draw
const part=g=>{
  const q=new T.BufferGeometry;
  for(const n in g.attributes)q.setAttribute(n,g.attributes[n]);
  q.setIndex(g.index);
  if(!g.boundingSphere)g.computeBoundingSphere();
  q.boundingSphere=g.boundingSphere;
  return q
};
// the bunches from a up to b
const show=(m,M,a,b)=>{
  m.visible=b>a;
  if(b>a)m.geometry.setDrawRange(M[a],M[b]-M[a])
};
/* Adds the two lighter versions and the falling petals to a tree g. Between FULL[0] and FULL[1] metres its bunches of leaves change one
   after another from full to middle, and between AWAY[0] and AWAY[1] from middle to far. Low quality and phones have no full one */
const FULL=[15,25],AWAY=[42,60];
const fit=g=>{
  rest=rest||[1,2].map(v=>as(v,()=>{
    const a=new Kit,b=new Kit;
    a.indoor=b.indoor=true;
    solid(a);
    const marks=leafy(b);
    return{a:a.geo(),b:b.geo(),marks}
  }));
  const low=LOW(),glow=[],whole=[];
  let leaves=null;
  for(const o of[...g.children]){
    if(low)g.remove(o);
    else if(o.isPoints)glow.push(o);
    else if(o.material==mLeaf)leaves=o;
    else whole.push(o)
  }
  if(leaves)leaves.geometry=part(leaves.geometry);
  const add=(geo,mat)=>{
    const m=new T.Mesh(geo,mat);
    m.castShadow=m.receiveShadow=true;
    m.visible=false;
    g.add(m);
    return m
  };
  const[mid,far]=rest.map(r=>({a:add(r.a,mHull),b:add(part(r.b),mLeaf),marks:r.marks})),N=mid.marks.length-1,p=V(0,0,0);
  small=small||drift();
  const petals=new T.Mesh(small,mLeaf);
  g.add(petals);
  let was=low?1:0;
  const look=d=>{
    const thin=level>1?.75:1,
      share=([a,b])=>Math.round(N*cl((d-a*thin)/((b-a)*thin),0,1)),
      n=low||level>2?N:share(FULL),    // so many bunches are no longer full
      f=n<N?0:share(low||level>2?[24,36]:AWAY), // and so many are far
      v=f>N/2?2:n>N/2?1:0;
    // the full tree gives up its last bunches first, the middle one its first
    if(leaves)show(leaves,full,0,N-n);
    show(mid.b,mid.marks,f?f:N-n,N);
    show(far.b,far.marks,0,f);
    for(const o of whole)o.visible=v==0;
    mid.a.visible=v==1;
    far.a.visible=v==2;
    for(const o of glow)o.visible=v<2&&g.userData.lit!==false;
    // the shadows follow when the trunk has changed
    if(v!=was){was=v;dirtyShadow=true}
  };
  look(0);
  g.userData.an.push([petals,(m,t)=>{
    const d=cam.position.distanceTo(g.getWorldPosition(p).setY(p.y+4));
    look(d);
    m.visible=!low&&level<3&&d<18;
    if(m.visible)blow(m,t)
  }])
};
return{mk,pl,fit,TIPS,HANG}
})();
