/* ---------- What you hold and wear, made to be looked at up close: the multitool and its heads, the builder, tanks, wetsuits, fins, flashlight ----------
   Only shapes are here (Tyler, Dec 30 2026: "do the hands and gear for sure"). What things cost and do is in js/game/gear.js and needs.js.
   Everything is small, so it has its own helpers with fine edges: Kit's rounded box can't go below two centimetres.
     turn(k,pts,c,o)   something round along +z, pts are [radius,z]. Corners get a fine bevel that catches the light
     loft(k,rows,c,o)  a skin over soft rectangles along +z, rows are [z,half width,half height,y,roundness 2 = oval, 6 = box]
     box(k,...)        a rounded box with an edge as fine as you like
     hose(k,pts,r,c)   a smooth hose
     skin(k,f,...)     a skin round any solid, f(x,y,z) is how far away it is. For cloth
   Tools point along +z and are about 0.4 long. One global: GEARKIT. */
const GEARKIT=(()=>{
const T=THREE,PI=Math.PI,TAU=PI*2,S=Math.sin,C=Math.cos;
const {ITEMS}=ROOMS;
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),mix=(a,b,t)=>a+(b-a)*t;
const ss=(a,b,x)=>{x=x<a?0:x>b?1:(x-a)/(b-a);return x*x*(3-2*x)};
const hash=(x,y=0,z=0)=>{const s=S(x*127.1+y*311.7+z*74.7)*43758.5453;return s-Math.floor(s)};
const ORANGE='#e0862a',INK='#1b272d',RUBBER='#26323a',STEEL='#aebbc0',DULL='#7d8a90',PALE='#e9efe9',GLOW='#8ff5e4',CORAL='#ff7a4d',COPPER='#c98652',TEAL='#2f9fb0',YELLOW='#f0b429';
const METAL=2,GLOSS=0;
// soft noise, for scuffs
const noise=(x,y,z)=>{
  const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z),f=t=>t*t*(3-2*t),a=f(x-i),b=f(y-j),c=f(z-k),h=(p,q,r)=>hash(i+p,j+q,k+r);
  return mix(mix(mix(h(0,0,0),h(1,0,0),a),mix(h(0,1,0),h(1,1,0),a),b),mix(mix(h(0,0,1),h(1,0,1),a),mix(h(0,1,1),h(1,1,1),a),b),c)
};
// used paint: a little uneven, rubbed through to the metal where hands and rocks get at it
const worn=(c,much=1)=>{
  const a=new T.Color(c),m=new T.Color('#8e9a9d'),o=new T.Color;
  return(x,y,z)=>{
    const n=noise(x*46,y*46,z*30)*.65+noise(x*130,y*130,z*90)*.35;
    return o.copy(a).multiplyScalar(.9+.16*noise(x*22,y*22,z*16)).lerp(m,much*ss(.74,.82,n)*.75)
  }
};

/* ---- helpers ---- */
// every corner becomes two points close together, so edges are crisp and still catch the light
function crisp(P,e){
  const out=[P[0]];
  for(let i=1;i<P.length-1;i++){
    const p=P[i];
    for(const q of[P[i-1],P[i+1]]){
      const d=Math.hypot(q[0]-p[0],q[1]-p[1])||1,t=Math.min(e/d,.45);
      out.push([mix(p[0],q[0],t),mix(p[1],q[1],t)])
    }
  }
  out.push(P[P.length-1]);
  return out
}
function turn(k,pts,c,o={}){
  const P=o.soft?pts:crisp(pts,o.e||.0016),g=new T.LatheGeometry(P.map(p=>new T.Vector2(Math.max(0,p[0]),p[1])),o.n||40);
  g.rotateX(PI/2);
  return k.add(g,c,o.g||0,o.m,o.k??(typeof c=='function'?GLOSS:undefined))
}
// long straight parts cut in steps, so painted wear has corners to sit on
const steps=(r,a,b,n)=>Array.from({length:n+1},(_,i)=>[r,mix(a,b,i/n)]);
function loft(k,rows,c,o={}){
  const n=o.n||36,p=[],ix=[],R=rows.length;
  for(const[z,w,h,y=0,e=2,x=0]of rows)for(let j=0;j<n;j++){
    const a=j/n*TAU,s=S(a),q=C(a),f=t=>Math.sign(t)*Math.pow(Math.abs(t),2/e);
    p.push(x+f(s)*w,y+f(q)*h,z)
  }
  for(let i=0;i<R-1;i++)for(let j=0;j<n;j++){
    const a=i*n+j,b=i*n+(j+1)%n;
    ix.push(a,a+n,b,b,a+n,b+n)
  }
  const cap=(r,flip)=>{
    const m=p.length/3,q=rows[r];
    p.push(q[5]||0,q[3]||0,q[0]);
    for(let j=0;j<n;j++){
      const a=r*n+j,b=r*n+(j+1)%n;
      flip?ix.push(m,b,a):ix.push(m,a,b)
    }
  };
  if(!o.open){cap(0,false);cap(R-1,true)}
  const g=new T.BufferGeometry;
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setIndex(ix);
  g.computeVertexNormals();
  g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(p.length/3*2),2));
  return k.add(g,c,o.g||0,o.m,o.k)
}
function box(k,w,h,d,r,x,y,z,c,o={}){
  const s=o.s||2,g=new T.BoxGeometry(1,1,1,2*s+1,2*s+1,2*s+1),P=g.attributes.position,N=g.attributes.normal,b=[w/2,h/2,d/2],v=V(),n=V();
  r=Math.min(r,...b);
  // the outer steps of the grid go round the corner, the middle one is the flat side
  const to=(t,q)=>{const i=Math.round((t+.5)*(2*s+1)),u=i<=s?i/s:i-s-1<0?0:(i-s-1)/s;return i<=s?-q+r-r*C(u*PI/2):q-r+r*S(u*PI/2)};
  for(let i=0;i<P.count;i++){
    v.set(to(P.getX(i),b[0]),to(P.getY(i),b[1]),to(P.getZ(i),b[2]));
    n.set(...[0,1,2].map(a=>{const t=v.getComponent(a),e=b[a]-r;return t-Math.max(-e,Math.min(e,t))}));
    if(n.lengthSq()<1e-14)n.fromBufferAttribute(N,i);
    n.normalize();
    v.set(...[0,1,2].map(a=>{const e=b[a]-r;return Math.max(-e,Math.min(e,v.getComponent(a)))})).addScaledVector(n,r);
    P.setXYZ(i,v.x,v.y,v.z);
    N.setXYZ(i,n.x,n.y,n.z)
  }
  return k.add(g,c,o.g||0,k.m(x,y,z,o.rx||0,o.ry||0,o.rz||0),o.k)
}
function hose(k,pts,r,c,o={}){
  const cv=new T.CatmullRomCurve3(pts.map(p=>V(...p)),false,'centripetal');
  k.add(new T.TubeGeometry(cv,o.l||pts.length*7,r,o.n||10),c,o.g||0,undefined,o.k);
  if(!o.bare)for(const t of[0,1])k.add(new T.SphereGeometry(r,o.n||10,6),c,o.g||0,new T.Matrix4().setPosition(cv.getPoint(t)),o.k);
  // crimped metal ends, where a real hose is screwed on
  if(o.ends)for(const t of[0,1]){
    const q=new T.Quaternion().setFromUnitVectors(V(0,0,1),cv.getTangent(t).multiplyScalar(t?-1:1)),e=o.ends;
    turn(k,[[0,-e*.4],[r*1.35,-e*.4],[r*1.35,e*.3],[r*1.16,e*.36],[r*1.16,e],[r,e]],STEEL,{n:16,m:new T.Matrix4().compose(cv.getPoint(t),q,V(1,1,1)),e:r*.12,k:METAL})
  }
  return cv
}
// round things in a circle: f(angle, sin, cos, i)
const round=(n,f,a0=0)=>{for(let i=0;i<n;i++){const a=a0+i/n*TAU;f(a,S(a),C(a),i)}};
// a small screw head, facing along the given direction
function bolt(k,p,dir,r,c=STEEL){
  const q=new T.Quaternion().setFromUnitVectors(V(0,0,1),V(...dir).normalize()),m=new T.Matrix4().compose(V(...p),q,V(1,1,1));
  turn(k,[[0,r*.55],[r*.45,r*.55],[r*.5,r*.25],[r*.55,r*.55],[r*.8,r*.55],[r,r*.3],[r,-r*.4]],c,{n:12,m,e:r*.08,k:METAL})
}
// smoothly joined solids for skin()
const smin=(a,b,r)=>{const h=Math.max(0,r-Math.abs(a-b))/r;return Math.min(a,b)-h*h*r*.25};
// a tapered round limb, squashed by q from front to back
const limb=(x,y,z,a,b,ra,rb,q=1)=>{
  z/=q;
  const d=[b[0]-a[0],b[1]-a[1],b[2]/q-a[2]/q],p=[x-a[0],y-a[1],z-a[2]/q],L=d[0]*d[0]+d[1]*d[1]+d[2]*d[2],t=Math.max(0,Math.min(1,(p[0]*d[0]+p[1]*d[1]+p[2]*d[2])/L));
  return(Math.hypot(p[0]-d[0]*t,p[1]-d[1]*t,p[2]-d[2]*t)-mix(ra,rb,t))*Math.min(1,q*1.15)
};
/* A net of corners round the solid: one corner in every little cube the surface goes through */
const nets=new Map; // o.id: worked out once, because the picture and the workbench both ask for it
function skin(k,f,lo,hi,s,c,o={}){
  if(nets.has(o.id))return k.add(nets.get(o.id).clone(),c,0,o.m,o.k);
  const n=[0,1,2].map(i=>Math.ceil((hi[i]-lo[i])/s)+1),X=n[0],Y=n[1],Z=n[2],D=new Float32Array(X*Y*Z),at=(i,j,l)=>i+X*(j+Y*l);
  for(let l=0;l<Z;l++)for(let j=0;j<Y;j++)for(let i=0;i<X;i++)D[at(i,j,l)]=f(lo[0]+i*s,lo[1]+j*s,lo[2]+l*s);
  const id=new Int32Array(X*Y*Z).fill(-1),p=[],nr=[],ix=[],E=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]];
  for(let l=0;l<Z-1;l++)for(let j=0;j<Y-1;j++)for(let i=0;i<X-1;i++){
    const d=[];
    let m=0;
    for(let q=0;q<8;q++){d[q]=D[at(i+(q&1),j+(q>>1&1),l+(q>>2))];if(d[q]<0)m|=1<<q}
    if(!m||m==255)continue;
    let x=0,y=0,z=0,w=0;
    for(const[a,b]of E)if((d[a]<0)!=(d[b]<0)){
      const t=d[a]/(d[a]-d[b]);
      x+=mix(a&1,b&1,t);y+=mix(a>>1&1,b>>1&1,t);z+=mix(a>>2,b>>2,t);w++
    }
    x=lo[0]+(i+x/w)*s;y=lo[1]+(j+y/w)*s;z=lo[2]+(l+z/w)*s;
    id[at(i,j,l)]=p.length/3;
    const e=s*.35,v=V(f(x+e,y,z)-f(x-e,y,z),f(x,y+e,z)-f(x,y-e,z),f(x,y,z+e)-f(x,y,z-e)).normalize(),r=f(x,y,z);
    p.push(x-v.x*r,y-v.y*r,z-v.z*r);
    nr.push(v.x,v.y,v.z)
  }
  const quad=(a,b,c,d,flip)=>flip?ix.push(a,c,b,b,c,d):ix.push(a,b,c,b,d,c);
  for(let l=1;l<Z-1;l++)for(let j=1;j<Y-1;j++)for(let i=1;i<X-1;i++){
    const a=D[at(i,j,l)]<0;
    if(a!=D[at(i+1,j,l)]<0)quad(id[at(i,j-1,l-1)],id[at(i,j,l-1)],id[at(i,j-1,l)],id[at(i,j,l)],!a);
    if(a!=D[at(i,j+1,l)]<0)quad(id[at(i-1,j,l-1)],id[at(i,j,l-1)],id[at(i-1,j,l)],id[at(i,j,l)],a);
    if(a!=D[at(i,j,l+1)]<0)quad(id[at(i-1,j-1,l)],id[at(i,j-1,l)],id[at(i-1,j,l)],id[at(i,j,l)],!a)
  }
  const g=new T.BufferGeometry;
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('normal',new T.Float32BufferAttribute(nr,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(p.length/3*2),2));
  g.setIndex(ix);
  if(o.id)nets.set(o.id,g.clone());
  return k.add(g,c,0,o.m,o.k)
}

/* ---- the multitool ---- It came with the boat: used, a bit battered, and it cuts ore from the first minute */
const PART={
  // a dark spine under a scuffed orange shell, with the power cell and its copper coil showing through the middle
  body(k){
    const paint=worn(ORANGE);
    turn(k,[[0,-.14],[.041,-.14],[.044,-.132],[.044,-.026],[.03,-.024],[.03,.034],[.044,.036],[.044,.1],[.04,.128],[.03,.15],[0,.15]],INK);
    // the shell: a rear half and a front collar, each with a raised rim
    turn(k,[[.043,-.128],[.0525,-.1265],[.0555,-.12],...steps(.0555,-.112,-.046,9),[.0575,-.0445],[.0575,-.034],[.055,-.0265],[.044,-.0265]],paint,{n:48});
    turn(k,[[.044,.0365],[.055,.0365],[.0575,.044],[.0575,.0535],[.0555,.055],...steps(.0555,.057,.082,4),[.051,.1],[.0475,.108],[.043,.109]],paint,{n:48});
    // the seam where two shells meet, and the screws that hold them
    for(const s of[-1,1]){
      box(k,.0022,.0032,.076,.001,s*.0552,.0125,-.079,INK);
      for(const z of[-.108,-.054])bolt(k,[s*.0545,-.0125,z],[s,-.22,0],.0042)
    }
    // the cell: a bright core, copper round it, and a cage of four bars
    turn(k,[[.0325,-.0235],[.0325,.0335]],GLOW,{g:1,n:28,soft:1});
    const coil=[];
    for(let i=0;i<=56;i++){const a=i/8*TAU;coil.push([S(a)*.0365,C(a)*.0365,mix(-.0215,.0315,i/56)])}
    k.add(new T.TubeGeometry(new T.CatmullRomCurve3(coil.map(p=>V(...p))),120,.0021,5),COPPER,0,undefined,METAL);
    round(4,(a,s,c)=>{
      box(k,.0085,.007,.064,.0025,s*.0505,c*.0505,.005,INK,{rz:-a});
      for(const z of[-.0215,.0315])bolt(k,[s*.0538,c*.0538,z],[s,c,0],.0032)
    },PI/4);
    // the back: a cap with grips to turn it, and a lit ring, which is what you see most
    turn(k,[[.03,-.128],[.0395,-.1335],[.0395,-.1375],[.0365,-.139],[.0365,-.158],[.034,-.161],[.0285,-.161],[.0275,-.1585],[0,-.1585]],STEEL,{k:METAL});
    round(18,(a,s,c)=>box(k,.0052,.0034,.016,.0013,s*.0367,c*.0367,-.1485,DULL,{rz:-a,s:1}));
    turn(k,[[.0258,-.158],[.0258,-.1605],[.0222,-.1605],[.0222,-.158]],GLOW,{g:1,n:36,e:.0005});
    turn(k,[[0,-.1625],[.012,-.1625],[.0145,-.1605],[.0145,-.158]],INK,{n:28});
    box(k,.014,.0024,.0016,.0008,0,0,-.163,DULL,{s:1});
    // cooling fins, set into a dark plate on each side
    for(const s of[-1,1]){
      box(k,.0036,.029,.046,.0016,s*.0546,.0,-.0815+.0,INK);
      for(let i=0;i<6;i++)box(k,.0052,.025,.0034,.0012,s*.0563,0,-.099+i*.0072,DULL,{s:1})
    }
    // a rail on top with the little screen, tilted toward you, in a hood
    box(k,.021,.01,.112,.003,0,.0585,-.018,INK);
    for(let i=0;i<7;i++)box(k,.0225,.0034,.0045,.001,0,.0636,-.004+i*.009,INK,{s:1});
    k.at(0,.0745,-.083,0,()=>{
      const o=k.o;
      k.o=o.clone().multiply(k.m(0,0,0,.42));
      box(k,.052,.009,.05,.0035,0,0,0,INK);
      box(k,.043,.0016,.037,.0007,0,.0046,.0035,'#0a3d47',{g:.4});
      for(const s of[-1,1])box(k,.0032,.0085,.05,.0014,s*.0252,.006,0,RUBBER,{s:1});
      box(k,.052,.0085,.0034,.0014,0,.006,.0245,RUBBER,{s:1});
      for(let i=0;i<4;i++)box(k,.0052,.0008,.008+i*.0058,.0003,-.0125+i*.0083,.0058,.0135-i*.0029,i<3?'#38ecd8':'#ff9a4a',{g:1,s:1});
      box(k,.031,.0008,.0016,.0003,0,.0058,-.0105,'#38ecd8',{g:1,s:1});
      k.sp(.0022,-.012,.0052,-.021,CORAL,.9,1,.6,1,10);
      k.sp(.0022,-.004,.0052,-.021,PALE,0,1,.6,1,10);
      k.o=o
    });
    // a wrap of tape where the last owner fixed it, with a loose end
    turn(k,[[.0556,-.0665],[.0568,-.0665],[.0572,-.056],[.0568,-.0455],[.0556,-.0455]],(x,y,z)=>new T.Color(PALE).multiplyScalar(.86+.1*noise(x*160,y*160,z*500)),{n:44,e:.0008,m:k.m(0,0,-.0025,0,0,0)});
    box(k,.02,.0012,.019,.0005,-.036,.0455,-.0585,'#d5dbd4',{rz:.72,s:1});
    // the coolant hose, screwed on at both ends
    hose(k,[[.026,-.049,-.108],[.043,-.057,-.08],[.0545,-.052,-.03],[.0535,-.047,.03],[.036,-.047,.078]],.0052,'#c8452c',{ends:.014})
  },
  // rubber, with a trigger and a guard round it. Off while the tool rides on the scooter
  handle(k){
    loft(k,[[-.112,.0125,.0165,0,3],[-.108,.015,.0195,0,3],[-.06,.0145,.0185,0,3],[-.03,.016,.021,0,3],[0,.017,.024,0,3]],RUBBER,{n:22,m:k.m(0,-.05,-.058,-PI/2+.12)});
    box(k,.03,.012,.066,.004,0,-.053,-.045,INK);
    hose(k,[[0,-.058,-.012],[0,-.082,-.006],[0,-.092,-.02],[0,-.088,-.036]],.0034,INK,{n:8});
    box(k,.007,.022,.006,.0025,0,-.069,-.024,CORAL,{rx:.3})
  },
  // three jointed claws of steel round a lit crystal. The cutter head takes its place
  nozzle(k){
    turn(k,[[.029,.148],[.0385,.15],[.0385,.158],[.035,.16],[.035,.164],[.0375,.166],[.0375,.17],[.029,.181],[.017,.183],[.015,.1865],[0,.1865]],INK,{n:36});
    turn(k,[[.0378,.1505],[.0396,.1515],[.0396,.1565],[.0378,.1575]],CORAL,{n:36,e:.0006});
    round(3,(a,s,c)=>{
      const o=k.o,m=k.m(0,0,0,0,0,-a);
      k.o=o.clone().multiply(m);
      // a knuckle on the collar, two bones and a piston between them
      box(k,.013,.012,.02,.003,0,.037,.166,DULL,{k:METAL});
      k.cy(.0052,.0052,.016,0,.0425,.176,STEEL,0,16,0,0,PI/2);
      for(const x of[-1,1])bolt(k,[x*.008,.0425,.176],[x,0,0],.0036,CORAL);
      loft(k,[[0,.0042,.0056,0,4],[.014,.0042,.006,0,4],[.03,.0036,.0046,0,4]],STEEL,{n:16,k:METAL,m:k.m(0,.0425,.176,.02)});
      k.cy(.0044,.0044,.0115,0,.042,.206,DULL,0,14,0,0,PI/2);
      loft(k,[[0,.0036,.0046,0,4],[.014,.0034,.0046,-.0015,4],[.027,.0024,.003,-.006,3],[.034,.0008,.0012,-.0105,2]],STEEL,{n:16,k:METAL,m:k.m(0,.042,.206,.34)});
      k.st([0,.0305,.176],[0,.036,.201],.0021,DULL,10);
      k.st([0,.0305,.17],[0,.0325,.186],.0034,INK,10);
      k.o=o
    });
    k.add(new T.OctahedronGeometry(.0135),GLOW,1,k.m(0,0,.2045,0,0,0,1,1,1.75));
    round(3,(a,s,c)=>k.st([s*.0125,c*.0125,.183],[s*.0095,c*.0095,.204],.0014,STEEL,8),PI/3)
  },
  // turns slowly, and fast while you cut
  spin(k){
    turn(k,[[.0585,-.0005],[.0622,.0005],[.0622,.0095],[.0585,.0105]],INK,{n:44,e:.001});
    round(12,(a,s,c,i)=>box(k,.0098,.0046,.0125,.0014,s*.0625,c*.0625,.005,i%3?DULL:CORAL,{rz:-a,s:1}))
  },
  // the cutter head: a drum with six teeth round a hot eye
  cutter(k){
    turn(k,[[.029,.148],[.039,.15],[.039,.158],[.036,.16],[.036,.166],[.053,.176],[.0545,.18],[.0545,.198],[.052,.202],[.041,.204],[.036,.198],[.012,.196]],worn('#c8452c'),{n:44});
    turn(k,[[.0547,.184],[.0562,.185],[.0562,.194],[.0547,.195]],INK,{n:44,e:.0006});
    round(12,(a,s,c)=>bolt(k,[s*.0565,c*.0565,.1895],[s,c,0],.0026));
    round(6,(a,s,c)=>{
      const o=k.o;
      k.o=o.clone().multiply(k.m(0,0,0,0,0,-a));
      loft(k,[[0,.0085,.005,0,4],[.014,.0075,.0052,0,4],[.034,.0052,.0044,-.006,4],[.052,.0018,.0012,-.0165,3]],PALE,{n:18,k:METAL,m:k.m(0,.0435,.199)});
      box(k,.0125,.0085,.009,.002,0,.0445,.2035,INK);
      k.o=o
    });
    turn(k,[[.0195,.196],[.0195,.208],[.0165,.2115],[.0145,.209]],STEEL,{n:30,k:METAL});
    turn(k,[[.0148,.206],[.009,.2115],[0,.2135]],'#ffb06a',{g:1,n:24,soft:1})
  },
  // a lamp clamped on top
  lamp(k){
    const m=k.m(0,.083,0);
    box(k,.018,.024,.022,.004,0,.068,.05,INK);
    for(const s of[-1,1])bolt(k,[s*.009,.07,.05],[s,0,0],.0036);
    turn(k,[[0,.016],[.0145,.016],[.0165,.019],[.0165,.05],[.0235,.062],[.0235,.083],[.0215,.0855],[.0195,.083]],'#2a3940',{n:36,m});
    for(let i=0;i<4;i++)turn(k,[[.016,0],[.0192,.0008],[.0192,.0028],[.016,.0036]],DULL,{n:28,e:.0005,m:k.m(0,.083,.024+i*.006)});
    turn(k,[[.0196,.0795],[.012,.0785],[0,.0785]],'#fff3c4',{g:.95,n:28,soft:1,m});
    turn(k,[[.0238,.071],[.0252,.072],[.0252,.079],[.0238,.08]],STEEL,{n:36,e:.0006,m,k:METAL})
  }
};

/* ---- the builder: a clean white shell, two spools of building stuff, and three arms that lay it down ---- */
function builder(k){
  const shell=worn(PALE,.35),bot=worn(TEAL,.6);
  loft(k,[[-.148,.03,.028,0,4],[-.146,.036,.034,0,4],[-.14,.042,.04,0,4],[-.128,.046,.0435,0,4.4],...Array.from({length:7},(_,i)=>[-.11+i*.03,.049,.046,0,4.6]),
    [.086,.0465,.044,0,4.4],[.1,.043,.041,0,4],[.108,.038,.037,0,4]],shell,{n:56});
  // a teal belly with a thin gap above it, and a dark spine round the back
  loft(k,[[-.13,.04,.012,-.0335,8],[-.127,.0475,.016,-.032,9],[-.115,.0517,.0175,-.032,9],[-.03,.0525,.0175,-.032,9],[.06,.0525,.0175,-.032,9],[.082,.0505,.016,-.0325,9],[.09,.043,.012,-.0335,8]],bot,{n:44});
  for(const s of[-1,1])box(k,.0016,.0022,.2,.0007,s*.0493,-.0125,-.02,INK,{s:1});
  for(const s of[-1,1])for(const z of[-.108,.066])bolt(k,[s*.0483,.02,z],[s,0,0],.0036);
  // the back, which is what you see most: a dark plate with a lit ring, a slot for warm air, and two little lights
  box(k,.062,.06,.008,.004,0,.002,-.1475,INK);
  for(const q of[-1,1])for(const c of[-1,1])bolt(k,[q*.0255,.002+c*.0245,-.1518],[0,0,-1],.0028);
  for(let i=0;i<3;i++)box(k,.026,.0016,.002,.0006,0,-.0205-i*.0035,-.152,DULL,{s:1});
  for(const q of[-1,1])k.sp(.0022,q*.007,.0275,-.1515,q<0?GLOW:CORAL,1,1,1,.5,10);
  turn(k,[[.0215,-.149],[.0215,-.154],[.0195,-.1562],[.0155,-.1562],[.0145,-.1535],[0,-.1535]],DULL,{n:32,k:METAL,m:k.m(0,.004,0)});
  turn(k,[[.0142,-.153],[.0142,-.155],[.0108,-.155],[.0108,-.153]],GLOW,{g:1,n:32,e:.0004,m:k.m(0,.004,0)});
  // the spools: real windings between two cheeks
  for(const s of[-1,1]){
    const m=k.m(s*.0485,.003,-.046,0,s*PI/2),orange=new T.Color(ORANGE);
    turn(k,[[0,-.002],[.0385,-.002],[.0385,.002],[0,.002]],INK,{n:40,m});
    const wind=[];
    for(let i=0;i<=24;i++)wind.push([.0315+(i%2?.0012:0),.0025+i*.0006]);
    turn(k,wind,(x,y,z)=>orange.clone().multiplyScalar(z*1e4%12<6?.78:1.02),{n:40,m,soft:1});
    turn(k,[[.0335,.0165],[.0385,.0165],[.0385,.02],[.0225,.0212],[.02,.0195],[0,.0195]],DULL,{n:40,m,k:METAL});
    const o=k.o;
    k.o=o.clone().multiply(m);
    round(3,(a,q,c)=>turn(k,[[0,.0212],[.0052,.0212],[.0062,.0202]],INK,{n:14,m:k.m(q*.029,c*.029,0),e:.0004}));
    bolt(k,[0,0,.0205],[0,0,1],.0075);
    k.o=o
  }
  // the screen on top, showing the room it will make
  box(k,.074,.01,.092,.004,0,.0485,-.05,INK);
  box(k,.062,.0014,.07,.0006,0,.0538,-.045,'#0a3d47',{g:.35});
  for(let i=-2;i<=2;i++){
    box(k,.056,.0004,.0005,.0002,0,.0547,-.045+i*.013,'#1d7f86',{g:.6,s:1});
    box(k,.0005,.0004,.064,.0002,i*.0125,.0547,-.045,'#1d7f86',{g:.6,s:1})
  }
  for(const s of[-1,1])box(k,.0026,.0012,.036,.0005,s*.0185,.0553,-.045,GLOW,{g:1,s:1});
  for(const s of[-1,1])box(k,.0396,.0012,.0026,.0005,0,.0553,-.045+s*.017,GLOW,{g:1,s:1});
  for(let i=0;i<3;i++)k.sp(.0032,-.018+i*.018,.0535,-.0885,[CORAL,PALE,TEAL][i],i?0:.8,1,.55,1,12);
  // the head: a dark collar, a lens in rings, and the arms
  loft(k,[[.1,.0375,.036,0,4],[.104,.0405,.0385,0,4],[.128,.0405,.0385,0,3.4],[.134,.037,.0355,0,3],[.15,.03,.03,0,2],[.166,.029,.029,0,2],[.17,.026,.026,0,2]],INK,{n:44});
  turn(k,[[.0305,.151],[.0322,.152],[.0322,.158],[.0305,.159]],CORAL,{n:36,e:.0006});
  turn(k,[[.0265,.168],[.0265,.178],[.0235,.182],[.0195,.182],[.0185,.178]],DULL,{n:36,k:METAL});
  turn(k,[[.019,.1775],[.0165,.186],[.0095,.1925],[0,.1945]],GLOW,{g:1,n:28,soft:1});
  round(3,(a,s,c)=>{
    const o=k.o;
    k.o=o.clone().multiply(k.m(0,0,0,0,0,-a));
    box(k,.016,.013,.024,.0035,0,.0375,.153,DULL,{k:METAL});
    k.cy(.0062,.0062,.0195,0,.044,.163,STEEL,0,18,0,0,PI/2);
    for(const x of[-1,1])bolt(k,[x*.0098,.044,.163],[x,0,0],.0042,CORAL);
    loft(k,[[0,.0052,.0065,0,4],[.03,.0046,.0062,0,4],[.05,.004,.0052,0,4]],PALE,{n:18,m:k.m(0,.044,.163,-.3)});
    k.cy(.0052,.0052,.0125,0,.0585,.211,STEEL,0,16,0,0,PI/2);
    loft(k,[[0,.0042,.0052,0,4],[.03,.0036,.0048,0,4],[.058,.0026,.003,0,3]],PALE,{n:18,m:k.m(0,.0585,.211,.36)});
    k.st([0,.034,.168],[0,.0505,.204],.0026,STEEL,10);
    // the tip that glows while it works
    turn(k,[[0,0],[.0052,.0015],[.0058,.006],[.003,.012],[0,.0125]],CORAL,{g:.7,n:16,m:k.m(0,.0385,.2645,.36)});
    k.o=o
  });
  // the handle
  loft(k,[[-.112,.0125,.0165,0,3],[-.108,.015,.0195,0,3],[-.06,.0145,.0185,0,3],[-.03,.016,.021,0,3],[0,.017,.024,0,3]],RUBBER,{n:22,m:k.m(0,-.044,-.058,-PI/2+.12)});
  hose(k,[[0,-.048,-.008],[0,-.076,-.004],[0,-.088,-.018],[0,-.084,-.036]],.0034,INK,{n:8});
  box(k,.007,.022,.006,.0025,0,-.062,-.022,CORAL,{rx:.3})
}

/* ---- tanks ---- Drawn upright: a steel bottle, its valve, a regulator with hoses, and what holds it */
// k.o turned so that +z of the helpers points up
const up=(k,f)=>{const o=k.o;k.o=o.clone().multiply(k.m(0,0,0,-PI/2));f();k.o=o};
function bottle(k,r,h,c,o={}){
  const col=worn(c,.12),band=new T.Color(PALE),ink=new T.Color(INK),A=new T.Color;
  const paint=(x,y,z)=>{
    // z is the height here. One pale band with a thin dark line on both sides
    const t=z-(o.band||h*.62),w=o.bw||.05;
    return Math.abs(t)<w?A.copy(band).multiplyScalar(.92+.1*noise(x*20,y*20,z*20)):Math.abs(t)<w+.012?ink:col(x,y,z)
  };
  const side=[];
  for(const w of[-(o.bw||.05)-.012,-(o.bw||.05),(o.bw||.05),(o.bw||.05)+.012])for(const e of[-.0006,.0006])side.push([r,(o.band||h*.62)+w+e]);
  const wall=steps(r,r*.5,h-r*.92,16).concat(side).sort((a,b)=>a[1]-b[1]),dome=[];
  for(let i=1;i<=10;i++){const a=i/10*1.36;dome.push([r*C(a),h-r*.92+r*.86*S(a)])}
  up(k,()=>{
    turn(k,[[0,.004],[r*.8,.004],[r*.95,.03],[r,r*.5],...wall.slice(1),...dome],paint,{n:52,soft:1});
    // a rubber boot with ribs, so it stands
    turn(k,[[0,0],[r*1.01,0],[r*1.045,.008],[r*1.045,r*.52],[r*1.03,r*.56],[r*.99,r*.56]],RUBBER,{n:52,e:.004});
    round(20,(a,s,q)=>box(k,.011,.008,r*.36,.003,s*r*1.045,q*r*1.045,r*.28,INK,{rz:-a,s:1}));
    // the neck
    const y=h-r*.92+r*.84;
    turn(k,[[r*.34,y-.012],[r*.34,y+.006],[r*.24,y+.014],[r*.24,y+.03]],STEEL,{n:32,k:METAL,e:.003})
  });
  return h-r*.92+r*.84+.03
}
// the valve on top with its knob to the right, y is where the neck ends
function valve(k,y,s,knob){
  up(k,()=>{
    turn(k,[[.036*s,y-.006],[.036*s,y+.05*s],[.031*s,y+.058*s],[.031*s,y+.092*s],[.024*s,y+.1*s],[0,y+.1*s]],STEEL,{n:32,k:METAL,e:.003*s})
  });
  const X=k.m(0,y+.034*s,0,0,PI/2);
  turn(k,[[.019*s,.02*s],[.019*s,.062*s],[.024*s,.064*s],[.024*s,.074*s],[.015*s,.076*s],[.015*s,.09*s]],STEEL,{n:26,m:X,k:METAL,e:.002*s});
  turn(k,[[.02*s,.084*s],[.043*s,.086*s],[.048*s,.093*s],[.048*s,.122*s],[.043*s,.13*s],[.018*s,.132*s],[.015*s,.128*s],[0,.128*s]],knob,{n:36,m:X,e:.003*s});
  const o=k.o;
  k.o=o.clone().multiply(X);
  round(14,(a,q,c)=>box(k,.0085*s,.008*s,.032*s,.003*s,q*.0475*s,c*.0475*s,.1075*s,knob,{rz:-a,s:1}));
  k.o=o;
  bolt(k,[0,y+.034*s,-.036*s],[0,0,-1],.012*s)
}
// a round regulator that screws on in front, and the places hoses leave from
function stage(k,y,s){
  const m=k.m(0,y,.03*s);
  turn(k,[[.02*s,0],[.03*s,.003*s],[.03*s,.02*s],[.042*s,.024*s],[.044*s,.03*s],[.044*s,.07*s],[.04*s,.078*s],[.026*s,.08*s],[.024*s,.074*s],[0,.074*s]],DULL,{n:36,m,k:METAL,e:.0025*s});
  for(let i=0;i<3;i++)turn(k,[[.043*s,0],[.0465*s,.001*s],[.0465*s,.005*s],[.043*s,.006*s]],INK,{n:36,e:.0008*s,m:k.m(0,y,(.066+i*.0115)*s)})
}
// what goes in your mouth
function mouth(k,p,ry,s,c){
  k.at(...p,ry,()=>{
    turn(k,[[0,-.03*s],[.036*s,-.03*s],[.05*s,-.018*s],[.054*s,-.004*s],[.054*s,.014*s],[.05*s,.022*s],[.044*s,.026*s],[0,.026*s]],INK,{n:40,e:.003*s});
    turn(k,[[.041*s,.0255*s],[.039*s,.032*s],[.024*s,.035*s],[.02*s,.031*s],[0,.031*s]],c,{n:36,e:.002*s});
    round(6,(a,q,w)=>box(k,.004*s,.011*s,.002*s,.0009*s,q*.031*s,w*.031*s,.034*s,INK,{rz:-a,s:1}));
    // the exhaust below, with two wings
    loft(k,[[-.02*s,.03*s,.012*s,0,3],[0,.036*s,.014*s,0,3],[.02*s,.034*s,.011*s,0,3]],RUBBER,{n:22,m:k.m(0,-.05*s,-.002*s)});
    // and the soft piece behind it
    loft(k,[[-.066*s,.026*s,.014*s,0,3],[-.06*s,.028*s,.016*s,0,3],[-.05*s,.018*s,.011*s,0,3],[-.026*s,.02*s,.013*s,0,3]],RUBBER,{n:22})
  })
}
function gauge(k,x,y,z,ry,s,at=.6){
  k.at(x,y,z,ry,()=>{
    turn(k,[[0,-.016*s],[.034*s,-.016*s],[.042*s,-.009*s],[.042*s,.01*s],[.038*s,.0145*s],[.035*s,.0125*s]],INK,{n:36,e:.002*s});
    turn(k,[[.036*s,.0125*s],[0,.0125*s]],PALE,{n:30,soft:1});
    // the last part is red, and the needle is still far from it
    for(let i=0;i<9;i++){
      const a=-2.2+i*.55;
      box(k,.0028*s,.0075*s,.0012*s,.0005*s,S(a)*.028*s,C(a)*.028*s,.0135*s,i<2?'#d8402c':INK,{rz:-a,s:1})
    }
    const a=-2.2+4.4*at;
    box(k,.003*s,.026*s,.0014*s,.0006*s,S(a)*.011*s,C(a)*.011*s,.015*s,CORAL,{rz:-a,s:1});
    turn(k,[[0,.0185*s],[.0045*s,.0175*s],[.005*s,.0125*s]],INK,{n:14,e:.0004*s})
  })
}
// a webbing strap pulled tight, with a steel buckle in front
function strap(k,r,y,w){
  up(k,()=>turn(k,[[r*.99,y-w],[r*1.022,y-w],[r*1.03,y-w*.6],[r*1.03,y+w*.6],[r*1.022,y+w],[r*.99,y+w]],(x,q,z)=>new T.Color(INK).multiplyScalar(Math.abs(z-y)>w*.62?1.5:1.05),{n:52,e:.002}));
  k.at(0,y,0,-.5,()=>{
    box(k,.078,w*2.5,.012,.004,0,0,r*1.05,STEEL,{k:METAL});
    box(k,.05,w*1.9,.012,.004,.004,0,r*1.05+.008,DULL,{k:METAL});
    box(k,.044,w*1.8,.006,.002,-.055,0,r*1.035,INK,{ry:-.35})
  })
}
function tank(k){
  const r=.155,y=bottle(k,r,.66,YELLOW,{band:.4,bw:.045});
  for(const h of[.27,.525])strap(k,r,h,.02);
  valve(k,y,1.05,INK);
  stage(k,y+.04,1);
  hose(k,[[-.03,y+.045,.075],[-.12,y+.06,.09],[-.235,y-.02,.1],[-.265,y-.2,.13],[-.2,y-.36,.19]],.0135,RUBBER,{ends:.034,n:12});
  mouth(k,[-.165,y-.41,.225],-.25,1.15,YELLOW);
  hose(k,[[.028,y+.03,.075],[.1,y-.02,.13],[.15,y-.13,.165],[.135,y-.26,.185]],.0095,RUBBER,{ends:.026,n:10});
  gauge(k,.128,y-.31,.19,.25,1.25)
}
if(ITEMS.gpony)ITEMS.gpony.mk=k=>{
  const r=.108,y=bottle(k,r,.52,YELLOW,{band:.33,bw:.038});
  strap(k,r,.2,.016);
  strap(k,r,.425,.012);
  // clips, to hang it at your side
  hose(k,[[-r*.9,.2,-.02],[-r*1.28,.24,-.02],[-r*1.36,.33,-.02],[-r*1.25,.4,-.02],[-r*.9,.425,-.02]],.008,CORAL,{n:8});
  valve(k,y,.85,CORAL);
  gauge(k,0,y+.03,.055,0,1.05,.85);
  hose(k,[[-.02,y+.05,.02],[-.09,y+.075,.05],[-.17,y-.01,.09],[-.165,y-.14,.13],[-.1,y-.25,.15]],.0115,RUBBER,{ends:.028,n:12});
  mouth(k,[-.06,y-.285,.17],-.1,.95,YELLOW)
};

/* ---- the wetsuits, hanging up ---- One smooth skin of neoprene with panels, taped seams and pads. Colours are WARMKIT.SUITS */
function suit(k,q,thick){
  const w=thick?1.09:1,OUT=[.335,.52],HIP=.56;
  // half a suit is enough, x is always positive
  const solid=(x,y,z)=>{
    x=Math.abs(x);
    let d=limb(x,y,z,[.045,1.02,0],[.05,.84,0],.105*w,.118*w,.72);        // chest
    d=smin(d,limb(x,y,z,[.055,.88,0],[.035,.7,0],.108*w,.1*w,.72),.06);   // waist
    d=smin(d,limb(x,y,z,[.05,.64,0],[.062,.6,0],.112*w,.112*w,.78),.07);  // hips
    d=smin(d,limb(x,y,z,[.02,1.11,-.005],[.14,1.075,-.005],.05*w,.052*w,.95),.07); // shoulders
    const arm=limb(x,y,z,[.158,1.06,0],[.262,.8,.012],.058*w,.047*w,.9),fore=limb(x,y,z,[.262,.8,.012],[OUT[0],OUT[1]-.03,.03],.047*w,.034*w,.92);
    d=smin(d,Math.max(smin(arm,fore,.02),OUT[1]-y-(OUT[0]-x)*.28),.035);
    const leg=smin(limb(x,y,z,[.085,HIP,0],[.1,.3,.008],.088*w,.062*w,.95),limb(x,y,z,[.1,.3,.008],[.112,.02,-.004],.062*w,.045*w,.95),.03);
    d=smin(d,leg,.045);
    d=smin(d,limb(x,y,z,[0,1.1,-.008],[0,1.2,-.008],.062*w,.058*w,.95),.05);
    if(thick)d=smin(d,Math.hypot(x/.9,(y-1.285)/1.1,z+.004)-.094,.045);
    // cut open at the ankles and the neck (or the face)
    d=Math.max(d,.055-y);
    if(thick)d=Math.max(d,.074-Math.hypot(x*1.12,(y-1.275)*.86,(z-.1)*.9));
    else d=Math.max(d,y-1.165+z*.25);
    // empty cloth hangs in soft folds, at the elbow, the waist and the knee
    const fold=Math.exp(-(((x-.262)/.07)**2+((y-.79)/.09)**2))+Math.exp(-(((x-.1)/.08)**2+((y-.31)/.08)**2))+.7*Math.exp(-(((y-.72)/.07)**2));
    d+=fold*.0032*S(y*150+x*38+z*30);
    // quilting: cushions between the stitches
    if(thick&&y>.62&&y<1.06&&x<.17)d-=.0075*Math.abs(S((y-.62)*PI/.073))**.6*ss(.17,.14,x);
    return d
  };
  // the parts of the cut that face down or forward are the inside
  const base=new T.Color(q.c),arm=new T.Color(q.arm),line=new T.Color(q.line),dark=new T.Color('#0c1418'),pad=new T.Color(q.c).lerp(new T.Color('#0f1a20'),.45),o=new T.Color;
  const side=(x,y)=>.108*w+.03*Math.cos((y-.78)*9);                         // where the side panel starts on the body
  const tone=(x,y,z)=>{
    const X=Math.abs(x),n=.93+.12*noise(x*240,y*240,z*240);
    const inside=y<.058||OUT[1]-y-(OUT[0]-X)*.28>-.003&&X>.25||!thick&&y-1.165+z*.25>-.003||thick&&.0765-Math.hypot(X*1.12,(y-1.275)*.86,(z-.1)*.9)>0;
    if(inside)return o.copy(dark);
    const knee=Math.hypot((X-.1)/.047,(y-.3)/.075)<1&&z>.012,sleeve=X>mix(.2,.135,ss(.8,1,y))&&y>.45,flank=X>(y>.6?side(0,y):mix(.105,side(0,.6),(y-.08)/.52));
    o.copy(knee?pad:sleeve||flank?arm:base);
    // ribs on the knee pads
    if(knee)o.multiplyScalar(.85+.4*(Math.abs((y*95)%1-.5)<.28));
    return o.multiplyScalar(n)
  };
  k.at(0,0,0,0,()=>{
    skin(k,solid,[-.44*w,.03,-.15*w],[.44*w,1.42,.15*w],.0115,tone,{k:GLOSS,id:thick?'suit2':'suit1'});
    // tape on the seams lies exactly on the skin: slide each point in until it touches
    const on=(x,y,front=1)=>{let z=.2;for(let i=0;i<60;i++){const d=solid(x,y,z);z-=Math.max(d*.8,.0004);if(d<.0006||z<-.1)break}return[x,y,(z+.0008)*front]};
    const tape=(P,r,c)=>{for(const s of[-1,1])hose(k,P.map(([x,y])=>{const p=on(x,y);p[0]*=s;return p}),r,c,{n:6,l:P.length*4})};
    const L=[];
    for(let i=0;i<=12;i++){const y=mix(1.05,.6,i/12);L.push([side(0,y),y])}
    for(let i=1;i<=9;i++)L.push([mix(side(0,.6),.105,i/9),mix(.6,.08,i/9)]);
    tape(L,.0042,q.line);
    // down the sleeves
    tape(Array.from({length:10},(_,i)=>{const t=i/9;return[mix(.165,OUT[0]-.012,t)+.012*S(t*PI),mix(1.085,OUT[1]+.03,t)]}),.0036,q.line);
    // cuffs with a bright edge
    for(const s of[-1,1]){
      const a=Math.atan2(OUT[0]-.262,.8-OUT[1]);
      k.add(new T.TorusGeometry(.0355*w,.005,8,30),q.line,0,k.m(s*(OUT[0]-.004),OUT[1]+.012,.0295,PI/2,s*a*0,0).multiply(new T.Matrix4().makeRotationY(s*a)));
      k.add(new T.TorusGeometry(.0455*w,.005,8,34),q.line,0,k.m(s*.1115,.062,-.003,PI/2))
    }
    // the zip, with a puller on a cord
    const Z=[];
    for(let i=0;i<=16;i++)Z.push(on(0,mix(thick?1.12:1.13,.74,i/16)));
    hose(k,Z,.0062,INK,{n:8,l:60});
    for(let i=0;i<54;i++){
      const p=on(0,mix(thick?1.115:1.125,.745,i/53));
      k.bx(.0062,.0034,.004,0,p[1],p[2]+.0055,STEEL)
    }
    const top=on(0,thick?1.115:1.125);
    box(k,.013,.022,.006,.002,0,top[1]-.008,top[2]+.012,STEEL);
    hose(k,[[0,top[1]-.02,top[2]+.013],[.005,top[1]-.05,top[2]+.017],[0,top[1]-.085,top[2]+.02]],.0028,q.line,{n:6});
    // a badge on the chest. The thick one has a little heater under it
    const b=on(.068,.985);
    if(thick){
      turn(k,[[0,.007],[.014,.007],[.0165,.004],[.0165,-.004]],'#ffd27a',{g:.9,n:26,m:k.m(b[0],b[1],b[2],0,.25)});
      turn(k,[[.0165,-.004],[.0165,.006],[.021,.006],[.023,-.004]],INK,{n:26,m:k.m(b[0],b[1],b[2],0,.25)})
    }else for(let i=0;i<3;i++)box(k,.03-.007*i,.0045,.003,.001,b[0],b[1]-i*.009,b[2]+.001,q.line,{ry:.3,s:1});
    // the hanger: a broad one, so the shoulders keep their shape
    if(!thick){
      up(k,()=>turn(k,[[0,1.13],[.05*w,1.13]],'#0c1418',{n:24,soft:1}));
      k.add(new T.TorusGeometry(.0575*w,.0075,8,36),q.arm,0,k.m(0,1.166,-.008,PI/2+.24,0,0,1,.95,1))
    }else loft(k,[[-.02,.05,.062,0,2],[0,.052,.066,0,2]],'#0c1418',{n:24,m:k.m(0,1.275,.03)});
    const h=thick?1.375:1.12;
    hose(k,[[0,h,-.005],[0,h+.09,-.005],[.004,h+.115,-.005],[.036,h+.14,-.005],[.03,h+.18,-.005],[-.004,h+.19,-.005],[-.03,h+.17,-.005]],.0052,STEEL,{n:8,k:METAL});
    if(!thick)hose(k,[[-.15,1.115,-.005],[-.06,1.15,-.005],[0,1.165,-.005],[.06,1.15,-.005],[.15,1.115,-.005]],.0085,'#9a6a3c',{n:10})
  })
}
for(const id of['suit1','suit2'])ITEMS['g'+id].mk=k=>suit(k,WARMKIT.SUITS[id],id=='suit2');

/* ---- swim fins: a soft shoe on a springy blade. The pair on the boat has its own colours, and a bigger `cell` for fewer triangles ---- */
function fins(k,{blade=TEAL,deep='#1d6f7d',trim=CORAL,cell=.0072}={}){
  for(const s of[-1,1])k.at(s*.165,.03,.02,s*.13,()=>{
    const paint=worn(blade,.25),dark=new T.Color(deep),A=new T.Color;
    // the blade: thin, a little bent, with two soft channels, rails and a cut in the tip
    const rows=18,cols=20,p=[],ix=[],W=t=>.074+.056*ss(0,.75,t)-.012*ss(.85,1,t),tip=x=>.43+.035*Math.cos(x*PI*1.5)-.02,
      h=(x,t,top)=>{const a=Math.abs(x),rib=.016*ss(.86,.93,a)*(1-t*.55),mid=.008*ss(.16,.08,a)*(1-t*.8);return(top?1:-1)*(.0045*(1-t*.5)+rib+mid)+.03+.03*t*t};
    for(const top of[1,0])for(let i=0;i<=rows;i++)for(let j=0;j<=cols;j++){
      const t=i/rows,x=Math.sin((j/cols*2-1)*PI/2*.98)/Math.sin(PI/2*.98),e=Math.abs(x)>.995;
      p.push(x*W(t),e?h(.99,t,1)*.5+h(.99,t,0)*.5:h(x,t,top),mix(-.05,tip(x),t))
    }
    const N=(rows+1)*(cols+1);
    for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){
      const a=i*(cols+1)+j,b=a+1,c=a+cols+1,d=c+1;
      ix.push(a,c,b,b,c,d,a+N,b+N,c+N,b+N,d+N,c+N)
    }
    for(let j=0;j<cols;j++){const a=rows*(cols+1)+j;ix.push(a,a+N,a+1,a+1,a+N,a+1+N)}
    const g=new T.BufferGeometry;
    g.setAttribute('position',new T.Float32BufferAttribute(p,3));
    g.setIndex(ix);
    g.computeVertexNormals();
    g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(p.length/3*2),2));
    k.add(g,(x,y,z)=>{const t=(z+.05)/.46,a=Math.abs(x)/W(t);return a>.88?A.set(INK):a<.13?A.set(INK):a>.4&&a<.6&&t>.25&&t<.93?A.copy(dark):paint(x,y,z)},0,undefined,GLOSS);
    // the shoe, open at the heel and at the toes
    const shoe=(x,y,z)=>{
      let d=limb(x*.86,y,z,[0,.058,-.2],[0,.05,.02],.052,.05,1);
      d=smin(d,limb(x*.8,y,z,[0,.045,.0],[0,.036,.1],.047,.026,1),.04);
      // cut away on top and straight at the back of the heel, then hollowed out. Soft edges: a sharp rim comes out ragged
      const soft=(a,b,r)=>-smin(-a,-b,r);
      d=soft(d,Math.max(((y-.078)-(z+.2)*.42)*.92,-.208-z),.008);
      return Math.max(soft(d,-limb(x*.86,y,z,[0,.068,-.26],[0,.046,.01],.037,.032,1),.012),.008-y)
    };
    skin(k,shoe,[-.085,0,-.28],[.085,.13,.15],cell,(x,y,z)=>A.set(RUBBER).multiplyScalar(y<.02?.75:.95+.14*noise(x*160,y*160,z*160)),{k:GLOSS});
    for(let i=0;i<4;i++)hose(k,[-1,-.6,0,.6,1].map(u=>{const z=-.02+i*.024;let y=.14;const x=u*.036;for(let q=0;q<40;q++){const d=shoe(x,y,z);y-=Math.max(d*.8,.0003);if(d<.0005)break}return[x,y+.0008,z]}),.0032,i==1?trim:INK,{n:6});
    // the strap round the heel, with a buckle on each side
    hose(k,[[-.058,.05,-.17],[-.062,.064,-.24],[-.036,.074,-.3],[0,.078,-.318],[.036,.074,-.3],[.062,.064,-.24],[.058,.05,-.17]],.0085,trim,{n:8,l:44});
    for(const q of[-1,1]){
      box(k,.012,.034,.044,.005,q*.0645,.054,-.18,INK);
      box(k,.007,.02,.026,.003,q*.0705,.055,-.18,STEEL,{k:METAL})
    }
  })
}

/* ---- the flashlight ---- */
function light(k){
  const o=k.o,cor=worn(CORAL,.7);
  k.o=o.clone().multiply(k.m(0,.2,0,-.12));
  turn(k,[[0,-.25],[.034,-.25],[.045,-.243],[.048,-.235],[.048,-.205],[.045,-.2],[.045,-.196],[.0505,-.193],[.0505,.0],[.047,.006],[.047,.014],[.058,.022],[.064,.034],[.066,.05]],INK,{n:44,e:.002});
  // a grip you can hold with cold hands
  for(let i=0;i<9;i++)turn(k,[[.0495,0],[.0545,.0025],[.0545,.0095],[.0495,.012]],RUBBER,{n:40,e:.001,m:k.m(0,0,-.182+i*.0155)});
  // the head, with fins to cool it and a thick rim
  turn(k,[[.064,.046],[.07,.05],[.074,.062],...steps(.078,.076,.09,2),[.098,.118],...steps(.104,.13,.186,5),[.1,.194],[.094,.194]],cor,{n:56,e:.002});
  for(let i=0;i<4;i++)turn(k,[[.07,0],[.0855,.001],[.0855,.005],[.07,.006]],INK,{n:44,e:.001,m:k.m(0,0,.058+i*.0115)});
  turn(k,[[.1035,.15],[.1075,.152],[.1075,.17],[.1035,.172]],INK,{n:56,e:.001});
  round(6,(a,s,c)=>bolt(k,[s*.098,c*.098,.1945],[0,0,1],.0048));
  // inside: a polished bowl and seven lights
  turn(k,[[.0945,.193],[.0905,.186],[.08,.168],[.06,.154],[0,.15]],PALE,{n:48,k:METAL,soft:1,g:.25});
  const led=(x,y)=>{
    turn(k,[[.0205,.153],[.0205,.166],[.0175,.169],[.015,.164]],STEEL,{n:22,k:METAL,m:k.m(x,y,0),e:.0008});
    turn(k,[[.0165,.162],[.011,.168],[0,.1705]],'#fff3c4',{g:1,n:18,soft:1,m:k.m(x,y,0)})
  };
  led(0,0);
  round(6,(a,s,c)=>led(s*.046,c*.046));
  // the switch, and a cord for your wrist
  box(k,.03,.012,.052,.005,0,.0525,-.022,INK);
  box(k,.018,.01,.026,.004,0,.0605,-.018,CORAL);
  bolt(k,[0,0,-.25],[0,0,-1],.012);
  hose(k,[[0,-.02,-.246],[.03,-.06,-.27],[.09,-.12,-.24],[.13,-.165,-.16],[.09,-.172,-.09],[.035,-.17,-.13],[.03,-.12,-.21],[0,-.02,-.246]],.0045,YELLOW,{n:7,l:60});
  k.o=o
}
return{PART,builder,tank,fins,light,turn,loft,box,hose,skin,bolt,worn,noise,smin}
})();
