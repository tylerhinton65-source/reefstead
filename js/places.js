/* Fathom City: places to discover. Six landmarks modelled in code with the Kit from models.js.
   Load after models.js. One global: PLACES.
   PLACES.list[id] = {name, sub, r, h, at:[x,z], ry, mk(k,g), dyn:[{at,mk,an}], finds:[{at:[x,y,z],name,txt}]}
   mk gets g(x,z): the seafloor height at that local spot, relative to the place's origin, so things sit on the sand.
   Local units are the same as buildings. Openings are at least 2 wide, because the swim test works in half-metre blocks. */
const PLACES=(()=>{
const T=THREE,PI=Math.PI,TAU=PI*2,S=Math.sin,C=Math.cos,{coral,hash,C:P}=MODELS;
let small=false;
const mix=(a,b,t)=>a+(b-a)*t,cl=(v,a,b)=>v<a?a:v>b?b:v,ss=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const col=c=>new T.Color(c),V2=(x,y)=>new T.Vector2(x,y);
/* ---------- smooth 3D noise ---------- */
const h3=(x,y,z)=>{let n=Math.imul(x,374761393)+Math.imul(y,668265263)+Math.imul(z,2147483647-1640531527);n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296};
const n3=(x,y,z)=>{const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z);let u=x-i,v=y-j,w=z-k;u=u*u*(3-2*u);v=v*v*(3-2*v);w=w*w*(3-2*w);
  return mix(mix(mix(h3(i,j,k),h3(i+1,j,k),u),mix(h3(i,j+1,k),h3(i+1,j+1,k),u),v),mix(mix(h3(i,j,k+1),h3(i+1,j,k+1),u),mix(h3(i,j+1,k+1),h3(i+1,j+1,k+1),u),v),w)};
/* ---------- solid shapes from a distance function (negative = inside), as a smooth mesh ----------
   pick(x,y,z) sorts faces into meshes 0,1,2...; return -1 to drop a face. */
function carve(f,a,b,st,pick,parts=1){
  const nx=Math.ceil((b[0]-a[0])/st)+1,ny=Math.ceil((b[1]-a[1])/st)+1,nz=Math.ceil((b[2]-a[2])/st)+1,D=new Float32Array(nx*ny*nz),id=(i,j,k)=>i+nx*(j+ny*k);
  for(let k=0;k<nz;k++)for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)D[id(i,j,k)]=f(a[0]+i*st,a[1]+j*st,a[2]+k*st);
  const vi=new Int32Array(nx*ny*nz).fill(-1),vp=[],vn=[],E=[];for(let c=0;c<8;c++)for(const d of[1,2,4])if(!(c&d))E.push([c,c|d]);const e=st*.35;
  for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){let m=0;const q=[];for(let c=0;c<8;c++){const v=D[id(i+(c&1),j+(c>>1&1),k+(c>>2&1))];q.push(v);if(v<0)m++}if(!m||m==8)continue;
    let X=0,Y=0,Z=0,n=0;for(const[c,d]of E){if(q[c]<0==q[d]<0)continue;const t=q[c]/(q[c]-q[d]);X+=(c&1)+((d&1)-(c&1))*t;Y+=(c>>1&1)+((d>>1&1)-(c>>1&1))*t;Z+=(c>>2&1)+((d>>2&1)-(c>>2&1))*t;n++}
    const x=a[0]+(i+X/n)*st,y=a[1]+(j+Y/n)*st,z=a[2]+(k+Z/n)*st;
    let gx=f(x+e,y,z)-f(x-e,y,z),gy=f(x,y+e,z)-f(x,y-e,z),gz=f(x,y,z+e)-f(x,y,z-e);
    const l=Math.hypot(gx,gy,gz)||1;
    vi[id(i,j,k)]=vp.length/3;
    vp.push(x,y,z);
    vn.push(gx/l,gy/l,gz/l)}
  const out=Array.from({length:parts},()=>({p:[],n:[]}));
  const quad=(q,ax,sg)=>{if(q.some(v=>v<0))return;
  let x=0,y=0,z=0;
  for(const v of q){x+=vp[v*3]/4;y+=vp[v*3+1]/4;z+=vp[v*3+2]/4}
  const w=pick?pick(x,y,z):0;
  if(w<0)return;
  const o=out[w];
  {const d=(a,b,c)=>vp[q[a]*3+c]-vp[q[b]*3+c],u=(ax+1)%3,v=(ax+2)%3;if((d(2,0,u)*d(3,1,v)-d(2,0,v)*d(3,1,u))*sg<0)q=[q[0],q[3],q[2],q[1]]}
    for(const t of[[0,1,2],[0,2,3]]){let[A,B,Q]=t.map(i=>q[i]);const ux=vp[B*3]-vp[A*3],uy=vp[B*3+1]-vp[A*3+1],uz=vp[B*3+2]-vp[A*3+2],wx=vp[Q*3]-vp[A*3],wy=vp[Q*3+1]-vp[A*3+1],wz=vp[Q*3+2]-vp[A*3+2];
      let F=[uy*wz-uz*wy,uz*wx-ux*wz,ux*wy-uy*wx];const fl=Math.hypot(...F)||1;
      for(const v of[A,B,Q]){o.p.push(vp[v*3],vp[v*3+1],vp[v*3+2]);const n=[vn[v*3],vn[v*3+1],vn[v*3+2]];n[0]*F[0]+n[1]*F[1]+n[2]*F[2]<fl*.1?o.n.push(F[0]/fl,F[1]/fl,F[2]/fl):o.n.push(...n)}}};
  for(let k=1;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){const s=D[id(i,j,k)]<0;
    if(s!=D[id(i+1,j,k)]<0)quad([vi[id(i,j-1,k-1)],vi[id(i,j,k-1)],vi[id(i,j,k)],vi[id(i,j-1,k)]],0,s?1:-1);
    if(s!=D[id(i,j+1,k)]<0)quad([vi[id(i-1,j,k-1)],vi[id(i,j,k-1)],vi[id(i,j,k)],vi[id(i-1,j,k)]],1,s?1:-1);
    if(s!=D[id(i,j,k+1)]<0)quad([vi[id(i-1,j-1,k)],vi[id(i,j-1,k)],vi[id(i,j,k)],vi[id(i-1,j,k)]],2,s?1:-1)}
  return out.map(o=>{const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(o.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(o.n,3));return g})}
/* cut a carved shape in two along the line where f is 0. Gives back [where f is above 0, where it is below] */
function parting(geo,f){
  const P=geo.attributes.position.array,N=geo.attributes.normal.array,out=[0,1].map(()=>({p:[],n:[]}));
  for(let i=0;i<P.length;i+=9){
    const v=[0,3,6].map(j=>({p:[...P.slice(i+j,i+j+3)],n:[...N.slice(i+j,i+j+3)]}));
    for(const q of v)q.f=f(...q.p);
    for(const side of[0,1]){
      const keep=q=>side?q.f<0:q.f>=0,poly=[];
      for(let j=0;j<3;j++){
        const a=v[j],b=v[(j+1)%3];
        if(keep(a))poly.push(a);
        if(keep(a)==keep(b))continue;
        const t=a.f/(a.f-b.f);
        poly.push({p:a.p.map((q,d)=>mix(q,b.p[d],t)),n:a.n.map((q,d)=>mix(q,b.n[d],t))})
      }
      for(let j=1;j<poly.length-1;j++)for(const q of[poly[0],poly[j],poly[j+1]]){
        out[side].p.push(...q.p);
        out[side].n.push(...q.n)
      }
    }
  }
  return out.map(o=>{
    const g=new T.BufferGeometry;
    g.setAttribute('position',new T.Float32BufferAttribute(o.p,3));
    g.setAttribute('normal',new T.Float32BufferAttribute(o.n,3));
    return g
  })
}
const smin=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25};
const capD=(x,y,z,a,b,r)=>{const bx=b[0]-a[0],by=b[1]-a[1],bz=b[2]-a[2],px=x-a[0],py=y-a[1],pz=z-a[2],t=cl((px*bx+py*by+pz*bz)/(bx*bx+by*by+bz*bz),0,1);return Math.hypot(px-bx*t,py-by*t,pz-bz*t)-r};
/* ---------- helpers ---------- */
// group with a full tilt, not only a turn
const tilt=(k,p,r,f)=>{const o=k.o;k.o=o.clone().multiply(k.m(p[0],p[1],p[2],r[0],r[1],r[2]));f();k.o=o};
const inside=g=>{
  const q=g.index?g.toNonIndexed():g;
  for(const a of Object.values(q.attributes)){const s=a.itemSize,r=a.array;for(let i=0;i<a.count;i+=3)for(let j=0;j<s;j++){const t=r[(i+1)*s+j];r[(i+1)*s+j]=r[(i+2)*s+j];r[(i+2)*s+j]=t}}
  const n=q.attributes.normal.array;
  for(let i=0;i<n.length;i++)n[i]*=-1;
  return q
};
const RUST=['#8a4a2a','#a86238','#5e3426'].map(col),MOSS=col('#4f6f45'),tmp=col('#fff');
// old painted steel: paint, rust patches, algae on what faces up or sits low
const old=(c,am=.5,lo=1.5)=>{
  const base=col(c);
  return(x,y,z)=>{
    const a=n3(x*.55+7,y*.55,z*.55),b=n3(x*2.3,y*1.1+3,z*2.3);
    tmp.copy(base).multiplyScalar(.8+.35*b);
    tmp.lerp(RUST[b>.62?1:b<.3?2:0],ss(1-am-.16,1-am+.1,a*.7+b*.3));
    return tmp.lerp(MOSS,ss(lo+1,lo-1.6,y)*b*.8)
  }
};
const stone=(c,m=.5)=>{const base=col(c);return(x,y,z)=>{const a=n3(x*.9,y*.9+5,z*.9),b=n3(x*3.1,y*3.1,z*3.1);return tmp.copy(base).multiplyScalar(.72+.45*b).lerp(MOSS,ss(.62-m*.3,.8,a)*.75)}};
const bone=(x,y,z)=>{const a=n3(x*.8,y*.8,z*.8),b=n3(x*4,y*4,z*4);return tmp.set('#e3d9bd').multiplyScalar(.74+.36*b).lerp(MOSS,ss(.55,.8,a)*.55)};
const fan=(k,x,y,z,ry,s,c)=>k.at(x,y,z,ry,()=>{
  const f=(X,Y,a,l,d)=>{const x2=X+S(a)*l,y2=Y+C(a)*l;k.st([X,Y,0],[x2,y2,S(d*3+a)*.08*s],(.012+.014*d)*s,c,4,.14);if(d)for(const e of[-.5,0,.5])f(x2,y2,a+e*(.9+hash(d,e)*.3),l*.7,d-1)};
  for(const a of[-.35,.35])f(0,0,a,.8*s,3)
});
// tall weeds in the sand: long folded leaves that bend over at the top, dark at the foot
const frond=(k,x,y,z,w,h,a,lean,c)=>{
  const n=7,p=[],u=[],ix=[],ex=C(a),ez=-S(a),fx=S(a),fz=C(a),dark=col(c).multiplyScalar(.5),light=col(c).lerp(col('#c9dd6a'),.45);
  for(let i=0;i<=n;i++){
    const t=i/n,o=lean*t*t*h,Y=y+h*(t-.28*lean*t*t*t),v=w*(.35+1.5*t)*Math.sqrt(1-t*t*.999)*.62,m=w*.22*(1-t);
    p.push(x+fx*o-ex*v,Y,z+fz*o-ez*v,x+fx*(o+m),Y,z+fz*(o+m),x+fx*o+ex*v,Y,z+fz*o+ez*v);
    u.push(0,t,.5,t,1,t);
    if(i<n){const q=i*3;for(const e of[0,1])ix.push(q+e,q+e+1,q+e+3,q+e+1,q+e+4,q+e+3)}
  }
  const G=new T.BufferGeometry;
  G.setAttribute('position',new T.Float32BufferAttribute(p,3));
  G.setAttribute('uv',new T.Float32BufferAttribute(u,2));
  G.setIndex(ix);
  G.computeVertexNormals();
  const f=G.toNonIndexed(),paint=(X,Y)=>tmp.copy(dark).lerp(light,ss(0,.9,(Y-y)/h));
  k.add(f.clone(),paint,.03,null,19);
  k.add(inside(f),paint,.03,null,19)
};
const weeds=(k,g,x,z,n,s,c='#5f9a3f')=>{
  for(let i=0;i<n*2;i++){
    const X=x+(hash(i,x)-.5)*1.5,Z=z+(hash(z,i)-.5)*1.5;
    frond(k,X,g(X,Z)-.1,Z,.1*s,(.6+hash(i,z)*1.3)*s,i*2.4,.15+.4*hash(i,x+z),c)
  }
};
// a mushroom that shines from below, from mushrooms.js
const shroom=(k,x,y,z,s,c,rx=0,rz=0)=>tilt(k,[x,y,z],[rx,0,rz],()=>MUSHROOMS.lantern(k,s,c,Math.round(x*31+z*17)));
const gem=(k,x,y,z,w,h,rx,rz,c,gl=.6)=>{
  const q=new T.LatheGeometry([[w*.8,-h*.3],[w,h*.55],[w*.55,h*.85],[0,h]].map(p=>V2(...p)),6).toNonIndexed();
  q.computeVertexNormals();
  k.add(q,c,gl,k.m(x,y,z,rx,x*9,rz),14)
};
const vine=(k,x,y,z,l,c=MOSS,tip)=>{
  const p=[];
  for(let i=0;i<5;i++)p.push([x+S(i*1.3+x*3)*.16*i*.5,y-l*i/4,z+C(i*1.7+z)*.14*i*.5]);
  k.pipe(p,.025,c);
  k.fine(()=>{
    for(let i=1;i<9;i++){
      const t=i/9,j=Math.min(3,t*4|0),u=t*4-j,q=[0,1,2].map(a=>mix(p[j][a],p[j+1][a],u));
      k.add(new T.SphereGeometry(.09,6,4),i%2?'#5f8f3f':'#79a84a',.03,k.m(q[0]+S(i*2.4)*.09,q[1],q[2]+C(i*2.4)*.09,0,i,0,1,.35,.7))
    }
  });
  if(tip)k.sp(.07,...p[4],tip,1,1,1.3,1,8)
};
// a little brass canister with a light: something to find
const canister=(k,c=P.TEA)=>{
  k.cy(.13,.13,.34,0,0,0,'#d8a54a',0,16,0,0,PI/2);
  for(const s of[-1,1]){k.cy(.15,.15,.05,s*.17,0,0,P.DRK,0,16,0,0,PI/2);k.sp(.12,s*.19,0,0,P.WHT,0,.5,1,1,12)}
  k.cy(.135,.135,.08,0,0,0,c,.55,16,0,0,PI/2);
  k.lamps.push([0,.02,0,c,1.2])
}; // only the shine of a lamp: its ball would hide the canister
// flat wall in x/y with rectangular holes [x0,x1,y0,y1], thickness d
const wall=(k,w,h,d,c,holes=[],kd=1)=>{const xs=[-w/2,w/2,...holes.flatMap(q=>[q[0],q[1]])].sort((a,b)=>a-b),ys=[0,h,...holes.flatMap(q=>[q[2],q[3]])].sort((a,b)=>a-b);
  for(let i=0;i<xs.length-1;i++){
    let y0=null;
    for(let j=0;j<ys.length;j++){
      const x=(xs[i]+xs[i+1])/2,y=j<ys.length-1?(ys[j]+ys[j+1])/2:1e9,s=j<ys.length-1&&!holes.some(q=>x>q[0]&&x<q[1]&&y>q[2]&&y<q[3]);
      if(s&&y0==null)y0=ys[j];
      if(!s&&y0!=null){
        if(xs[i+1]-xs[i]>.001&&ys[j]-y0>.001)k.add(new T.BoxGeometry(xs[i+1]-xs[i],ys[j]-y0,d,Math.max(1,(xs[i+1]-xs[i])/.7|0),Math.max(1,(ys[j]-y0)/.7|0),1),c,0,k.m(x,(y0+ys[j])/2,0),kd);
        y0=null
      }
    }
  }
  for(const q of holes){
    const[a,b,e,f]=q;
    k.fine(()=>{for(const x of[a,b])k.bx(.12,f-e,d+.1,x,(e+f)/2,0,P.STL);k.bx(b-a+.12,.12,d+.1,(a+b)/2,f,0,P.STL);if(e>.1)k.bx(b-a+.12,.12,d+.1,(a+b)/2,e,0,P.STL)})
  }};

/* ================= Living things that sway =================
   Each species is one small model, drawn many times. Sites call add(kind, x,y,z, size, colour, normal) while they are built. */
const SP={},ruf=(L,w,seg,o={})=>{ // a leaf blade with ruffled edges, growing up +y, curling to +z
  const g=new T.PlaneGeometry(1,1,o.n||2,seg),p=g.attributes.position;
  for(let i=0;i<p.count;i++){
    const u=p.getX(i)*2,t=p.getY(i)+.5,W=w*(o.sh?o.sh(t):Math.pow(S(Math.min(1,t*1.04)*PI*.94+.12),.7)),e=Math.abs(u);
    p.setXYZ(i,u*W,t*L*C((o.cu||0)*t*.6),t*t*L*(o.cu||0)*.7+e*e*S(t*(o.f||17)+u*2+(o.s||0))*W*(o.r??.45))
  }
  g.computeVertexNormals();
  return g};
SP.kelp={sway:.013,mk(k){
  k.pipe([[0,-.2,0],[.1,1.8,.06],[-.06,3.7,.1],[.08,5.6,0]],.035,'#a7a05a');
  for(let i=0;i<13;i++){
    const t=.5+i*.4,a=i*2.4,x=S(t*1.7)*.07;
    k.sp(.07,x+S(a)*.1,t,C(a)*.1,'#d8c86a',.06,1,1.5,1,9);
    k.add(ruf(1.5-.05*i,.17,12,{cu:.55,s:i,r:.5}),'#ffffff',.03,k.m(x+S(a)*.12,t+.05,C(a)*.12,.75,a),19)
  }
}};
SP.star={sway:.05,mk:k=>CORALFORMS.feather(k)};
SP.tubes={sway:.02,mk:k=>CORALFORMS.worms(k)};
SP.frill={sway:0,mk:k=>CORALFORMS.scroll(k,{size:.56,nu:108,nv:3,turns:3,open:.64,folds:10.3,back:1,sd:2})};
SP.anem={sway:.35,mk:k=>CORALFORMS.anemone(k,{s:.48,n:32,sides:5,rings:6,nu:16,l:.9,w:.042})};
SP.barrel={sway:0,mk:k=>CORALFORMS.barrel(k)};
/* A starfish lying on y=0. arms: how many, len: how long, wide: half as wide as an arm, tall: how plump, curl: how far the arms bend.
   Each arm is a rounded ridge that meets its neighbours in a groove. fine: small knobs along the arms, for the model used up close.
   The colours are light and dark only, because each one is tinted where it is put */
function starfish(k,{arms=5,len=.42,wide=.105,tall=.085,curl=.07,fine=false}={}){
  const T1=Math.tan(PI/arms),NU=fine?10:4,NV=fine?14:5,L=i=>len*(1+.1*S(i*2.7));
  const out=(t)=>wide*Math.pow(Math.max(0,1-Math.pow(t,2.4)),.6)*(1.12-.42*t),up=t=>tall*(1-.72*t)*Math.pow(Math.max(0,1-Math.pow(t,6)),.5);
  const at=(i,t,u,o)=>{ // t 0 to 1 along the arm, u -1 to 1 across it
    const z=t*L(i),w=out(t),x=u*Math.min(w,z*T1),h=up(t)*Math.sqrt(Math.max(0,1-Math.pow(w>1e-5?x/w:u,2))),a=i/arms*TAU,b=curl*S(i*1.9+.6)*t*t*t,X=x+b;
    return o.set(z*S(a)+X*C(a),h+.03*Math.max(0,t-.75)*(1+S(i*3.1))-.006,z*C(a)-X*S(a))
  };
  const o=new T.Vector3,o2=new T.Vector3;
  for(let i=0;i<arms;i++){
    const g=new T.PlaneGeometry(1,1,NU,NV),p=g.attributes.position,tone=[];
    for(let n=0;n<p.count;n++){
      const u=p.getX(n)*2,t=.5-p.getY(n);
      at(i,t,Math.sign(u)*Math.pow(Math.abs(u),.8),o);
      p.setXYZ(n,o.x,o.y,o.z);
      const e=Math.abs(u),band=.5+.5*S(t*26+i);
      tone.push(.44+.22*(1-e)+.75*Math.max(0,1-e*5)*(.5+.5*band)+.45*ss(.8,1,e)*ss(.25,.4,t)+.4*ss(.8,1,t))
    }
    g.computeVertexNormals();
    let n=0;
    k.add(g,()=>tmp.setScalar(tone[n++]),.02,null,10)
  }
  if(!fine)return;
  // pale knobs: one row down the middle, one on each side, and a ring round the middle
  for(let i=0;i<arms;i++)for(const[u,from,m]of[[0,.16,9],[-.55,.26,7],[.55,.26,7]])for(let q=0;q<m;q++){
    const t=from+(.93-from)*q/m;
    at(i,t,u,o);
    at(i,t,u*1.05,o2);
    const r=(u?.0085:.012)*(1.15-.5*t)*(len/.42);
    k.add(new T.ConeGeometry(r,r*1.9,5,1,true),()=>tmp.setScalar(2.4),.05,k.m(o.x,o.y+r*.5,o.z,0,0,0),10)
  }
  k.add(new T.SphereGeometry(.013,7,5),()=>tmp.setScalar(2.4),.05,k.m(.03,tall,.02,0,0,0,1,.6,1),10)
}
SP.sea5={sway:0,mk(k){starfish(k)}};
SP.clam={sway:0,mk(k){HAULKIT.clam(k,false)}}; // js/haul.js
SP.barn={sway:0,mk(k){
  for(let i=0;i<9;i++){
    const a=i*2.4,r=Math.sqrt(i/9)*.26,h=.07+hash(i,1)*.07,w=.045+hash(i,2)*.035;
    k.add(new T.LatheGeometry([[w,-.02],[w*.8,h*.6],[w*.45,h],[w*.32,h*.9],[0,h*.55]].map(p=>V2(...p)),9),(x,y)=>tmp.setScalar(y>h*.8&&Math.abs(x)<w*.2?.3:1),0,k.m(S(a)*r,0,C(a)*r,C(a)*.2,0,-S(a)*.2),8)
  }
}};
SP.muss={sway:0,mk(k){
  for(let i=0;i<12;i++){const a=i*2.4,r=Math.sqrt(i/12)*.24;k.add(new T.SphereGeometry(.1,10,7),i%5?'#28334c':'#4b4f7a',0,k.m(S(a)*r,.05,C(a)*r,hash(i,1)*1.2-.6,a*1.7,hash(i,2)-.5,.42,1.05,.6),13)}
}};
SP.shelf={sway:0,mk:k=>MUSHROOMS.shelf(k)};
SP.glowg={sway:.12,mk(k){
  for(let i=0;i<9;i++){
    const a=i*2.4,h=.35+hash(i,3)*.6;
    k.add(ruf(h,.02,5,{cu:.6,f:0,r:0}),(x,y)=>tmp.setScalar(.12+.9*ss(.3,1,y/h)),.5,k.m(S(a)*.09,-.03,C(a)*.09,hash(i,4)*.4,a),0);
    const b=new T.Vector3(0,.93*h*C(.52),.36*h).applyMatrix4(k.m(S(a)*.09,-.03,C(a)*.09,hash(i,4)*.4,a));
    k.sp(.025,b.x,b.y,b.z,'#ffffff',.9,1,1.3,1,6)
  }
}};
SP.fern={sway:.05,mk(k){
  for(let i=0;i<9;i++){const a=i*2.4,l=.7+hash(i,1)*.5;k.add(ruf(l,.1,12,{cu:.8,f:34,r:.35,s:i,sh:t=>S(Math.min(1,t+.12)*PI*.93)}),'#ffffff',.02,k.m(S(a)*.05,-.04,C(a)*.05,.25+hash(i,2)*.5,a),19)}
}};
/* surface finder for carved rock: walk along a ray until it meets the shape */
const hit=(f,o,d,far=14)=>{
  let t=0;
  for(let i=0;i<70;i++){const v=f(o[0]+d[0]*t,o[1]+d[1]*t,o[2]+d[2]*t);if(Math.abs(v)<.05)break;t+=Math.max(.05,Math.abs(v)*.55);if(t>far)return null}
  const p=d.map((v,i)=>o[i]+v*t),e=.18,n=new T.Vector3(f(p[0]+e,p[1],p[2])-f(p[0]-e,p[1],p[2]),f(p[0],p[1]+e,p[2])-f(p[0],p[1]-e,p[2]),f(p[0],p[1],p[2]+e)-f(p[0],p[1],p[2]-e)).normalize();
  return{p,n}
};

const L={};
/* 1. The wreck is the carrier now: js/carrier.js */

/* ================= 2. Lantern Cave ================= */
const LCH=['#38ecd8','#a77bf0','#5dff9a','#ff7fc6'],LC=LCH.map(col);
L.cave={bare:(x,z)=>ss(12,15,Math.hypot(x,z)),name:'Lantern Cave',sub:'It makes its own light',r:22,h:15,at:[-679,494],ry:-1.9,mk(k,g,add){
  const R=15.5,Ry=11.5,ch=[0,2.6,-1],cx=9.2,cy=6.2,tun=[[[0,2.3,4],[1.5,2.5,10],[.5,2.7,18]],[[-6,2.6,-3],[-11,3.2,-6],[-17,3.8,-7]]].map(p=>p.map(q=>[q[0],q[1]+Math.max(0,g(q[0],q[2])),q[2]])),sky=[[2.4,6,-3],[3.2,18,-4]];
  const room=(x,y,z)=>(Math.hypot((x-ch[0])/cx,(y-ch[1])/cy,(z-ch[2])/cx)-1)*cy;
  const cav=(x,y,z)=>{
    let d=room(x,y,z);
    for(const t of tun)for(let i=0;i<2;i++)d=smin(d,capD(x,y,z,t[i],t[i+1],2.5),1.4);
    d=smin(d,capD(x,y,z,sky[0],sky[1],1.55),1.2);
    return d+(n3(x*.55,y*.55,z*.55)-.5)*1.3+(n3(x*1.5,y*1.5+9,z*1.5)-.5)*.4
  };
  const ST=[];
  for(let i=0;i<26;i++){
    const a=i*2.4,r=1.6+Math.sqrt(i/26)*6.8,x=S(a)*r,z=C(a)*r-1;
    if(Math.hypot(x-2.6,z+3.2)<2.4)continue;
    const f=1-Math.min(.97,(r/cx)**2),y=ch[1]+cy*Math.sqrt(f);
    ST.push([x,y+.6,z,1.4+hash(i,4)*2.2,.4+hash(i,6)*.3])
  }
  const mound=(x,y,z)=>smin(hill(x,y,z),room(x,y,z)-2.3-n3(x*.4,y*.4,z*.4)*1.4,1.6);
  const hill=(x,y,z)=>(Math.hypot(x/R,(y+.8)/Ry,z/R)-1)*Ry*.85+(n3(x*.17+4,y*.2,z*.17)-.5)*6+(n3(x*.5,y*.5,z*.5)-.5)*2.2+(n3(x*1.4,y*1.4,z*1.4)-.5)*.6;
  const f=(x,y,z)=>{
    const c=cav(x,y,z);
    let d=Math.max(mound(x,y,z),-c);
    if(c<.6)for(const s of ST){const t=(s[1]-y)/s[3];if(t<-.3||t>1.25)continue;const q=Math.hypot(x-s[0],z-s[2]);if(q<1.4)d=smin(d,(q-s[4]*(1-cl(t,0,1))+(t>1?(t-1)*s[3]:0))*.85,.5)}
    return d
  };
  // the crack in the floor that leads down to the Lantern Deep (js/deepcave.js) stays clear
  const crack=(x,z,r=2.7)=>Math.hypot(x+1,z-.77)<r;
  const LM=[];
  for(let i=0;i<13;i++){const a=i*TAU/13+.3,r=i%3?7:5;LM.push([S(a)*r,1+hash(i,2)*4,C(a)*r-1,LC[i%4]])}
  for(const t of tun)LM.push([t[1][0],t[1][1]-1,t[1][2],LC[0]],[t[2][0]*.86,t[2][1]-1,t[2][2]*.86,LC[1]]);
  const G=carve(f,[-19,-2.6,-19],[19,16.5,19],small?.62:.46,(x,y,z)=>y<g(x,z)-1?-1:0);
  // the glowing inside and the dark outside meet in a smooth line at each mouth
  G.push(...parting(G.shift(),(x,y,z)=>Math.max(cav(x,y,z)-.75,mound(x,y,z)+.45)));
  k.add(G[0],(x,y,z)=>{const a=n3(x*.35,y*.35,z*.35),b=n3(x*1.7,y*1.7,z*1.7);return tmp.set('#5d6c74').lerp(RUST[2],.22*a).multiplyScalar(.65+.6*b).lerp(MOSS,ss(.45,.8,a)*.6)},0,null,8);
  k.indoor=true;
  k.add(G[1],(x,y,z)=>{
    const b=n3(x*1.7,y*1.7,z*1.7);
    tmp.set('#141c36').multiplyScalar(.35+.8*b);
    for(const l of LM){const d2=(x-l[0])**2+(y-l[1])**2+(z-l[2])**2,q=.62*Math.exp(-d2*.1);tmp.r+=l[3].r*q;tmp.g+=l[3].g*q;tmp.b+=l[3].b*q}
    return tmp
  },.55,null,8);
  // mushrooms on the floor and shelves on the walls
  LM.forEach((l,i)=>{
    const c=LCH[i%4],x=l[0],z=l[2],y=g(x,z);
    if(i<13){
      shroom(k,x,y-.05,z,1.3+hash(i,1)*1.7,c,hash(i,3)*.2-.1,hash(i,5)*.2-.1);
      k.fine(()=>{for(let j=0;j<6;j++){const a=j*2.1+i,q=.7+hash(i,j)*1,X=x+S(a)*q,Z=z+C(a)*q;if(crack(X,Z))continue;shroom(k,X,g(X,Z)-.04,Z,.28+hash(j,i)*.5,c,S(a)*.2,C(a)*.2)}});
      if(i%2)k.lamp(x,y+2,z,c,3)
    }else{
      for(let j=0;j<4;j++){const X=x+S(j*2+i)*1.5,Z=z+C(j*2+i)*1.5;if(f(X,g(X,Z)+.35,Z)<.1)continue;shroom(k,X,g(X,Z)-.05,Z,.5+hash(j,i)*.7,c)}
      k.lamp(x,y+1.4,z,c,4.5)
    }
  });
  // crystal garden under the skylight
  for(let i=0;i<20;i++){
    const a=i*2.4,r=.25+Math.sqrt(i)*.42,x=2.4+S(a)*r,z=-3.2+C(a)*r;
    gem(k,x,g(x,z)-.1,z,.12+hash(i,2)*.2,(.7+hash(i,1)*2)*(1-i*.022),C(a)*(.12+r*.17),-S(a)*(.12+r*.17),i%3?'#9fe9ff':'#c9a7ff',.55)
  }
  k.lamp(2.4,g(2.4,-3.2)+1.6,-3.2,'#9fe9ff',4);
  // they start well inside the rock, because the carved ceiling is a little rougher than the shape it was made from
  k.fine(()=>{ST.forEach((s,i)=>{if(!(i%2))return;k.st([s[0]+.5,s[1]+.8,s[2]+.3],[s[0]+.5,s[1]-.5,s[2]+.3],.025,'#46606a',5);vine(k,s[0]+.5,s[1]-.5,s[2]+.3,1.3+hash(i,1)*1.6,'#46606a',LCH[i%4])})});
  // the walls are alive: shelf caps, glowing grass, worms and lettuce found by walking out to the rock
  for(let i=0;i<230;i++){const a=hash(i,41)*TAU,v=hash(i,42)*1.5-.35,o=[S(a)*2.5,3.2,C(a)*2.5-1],d=[S(a)*C(v),S(v),C(a)*C(v)],q=hit(f,o,d,11);
  if(!q||q.p[1]<g(q.p[0],q.p[2])+.3||cav(...q.p)>.5)continue;
  const n=q.n,c=LCH[(i+(a*1.3|0))%4];
  if(n.y<-.55){
    k.fine(()=>{const l=.4+hash(i,3)*1.7;k.st([q.p[0],q.p[1]+1,q.p[2]],[q.p[0],q.p[1]-l,q.p[2]],.006,'#9fd8e0',3,.4);for(let j=1;j<5;j++)k.sp(.028,q.p[0],q.p[1]-l*j/4.2,q.p[2],LCH[1],.95,1,1.5,1,6)})
  }
    else if(Math.abs(n.y)<.6&&i%4){
      const w=new T.Vector3(n.x,0,n.z).normalize(),o=MUSHROOMS.snug(q.p,w,.8+hash(i,5)*1.1,(x,y,z)=>-f(x,y,z));
      if(o)add('shelf',...o.p,o.s,c,w,1)
    }else if(Math.abs(n.y)<.6)add('glowg',...q.p,.8+hash(i,5)*1.1,c,n);else add(['glowg','frill','anem'][i%3],...q.p,.8+hash(i,5)*.7,c,n)}
  for(let i=0;i<120;i++){
    const a=i*2.4,q=1.2+Math.sqrt(i/120)*7.6,x=S(a)*q,z=C(a)*q-1;
    if(cav(x,g(x,z)+.4,z)>-.5)continue;
    if(crack(x,z))continue;
    add(['glowg','glowg','fern','sea5','glowg','anem'][i%6],x,g(x,z)-.03,z,.7+hash(i,6)*.9,LCH[i*7%4])
  }
  k.fine(()=>{
    for(let i=0;i<90;i++){
      const a=i*2.4,q=1+Math.sqrt(i/90)*8,x=S(a)*q,z=C(a)*q-1;
      if(crack(x,z,3))continue;
      k.add(new T.IcosahedronGeometry(.06+hash(i,2)*.2,1),i%4?'#39455c':'#4d5a78',0,k.m(x,g(x,z)+.02,z,i,i*2,0,1,.6,1.2),8)
    }
  });
  // dripstone rising to meet the ceiling
  ST.forEach((s,i)=>{
    if(i%3||crack(s[0],s[2],3.2)||LM.some((l,j)=>j<13&&Math.hypot(l[0]-s[0],l[2]-s[2])<1.1+hash(j,1)*.9))return;
    const y=g(s[0],s[2]),h=.7+hash(i,9)*1.3;
    k.add(new T.LatheGeometry([[.42,-.2],[.3,h*.2],[.2,h*.5],[.12,h*.8],[.05,h],[0,h*1.02]].map((p,j)=>V2(p[0]*(1+.15*S(j*2.7+i)),p[1])),16),'#42506e',.05,k.m(s[0],y,s[2]),8)
  });
  for(let i=0;i<9;i++){const a=i*.7+.8,x=S(a)*16,z=C(a)*16;weeds(k,g,x,z,5,1.1)}
  for(let i=0;i<80;i++){
    const a=hash(i,51)*TAU,v=.15+hash(i,52)*1.1,o=[S(a)*C(v)*24,S(v)*20,C(a)*C(v)*24],q=hit((x,y,z)=>mound(x,y,z),o,[-S(a)*C(v),-S(v)*.8,-C(a)*C(v)].map((v,j,A)=>v/Math.hypot(...A)),26);
    if(!q||q.p[1]<g(q.p[0],q.p[2])||cav(...q.p)<.8)continue;
    add(['frill','star','fern','tubes','anem','barrel'][i%6],...q.p,.9+hash(i,5)*.9,['#c98fd8','#ffb14d','#7f9a45','#e8503c','#ff8fc0','#b0785a'][i%6],q.n)
  }
  for(const[x,z,c]of[[4.6,16.6,P.TEA],[-3.6,16.8,P.VIO],[5.6,18,P.VIO],[-4.8,17.6,P.TEA],[-16.6,-2.6,P.TEA],[-16.4,-11,P.VIO]].map(([x,z,c])=>{
    // out from the rock until there is room for the stem
    while(f(x,g(x,z)+.8,z)<1)x*=1.02,z*=1.02;
    return[x,z,c]
  })){shroom(k,x,g(x,z)-.1,z,2.1,c);shroom(k,x+.8,g(x+.8,z+.7)-.1,z+.7,.9,c);k.lamp(x,g(x,z)+1.7,z,c,6)}},
 // a shaft of daylight down the hole in the roof, and glowing dust
 fx(o,{U}){const m=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,uniforms:{uT:U.uT,uDay:U.uDay},vertexShader:'varying vec2 v;varying vec3 n,p;void main(){v=uv;vec4 q=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;p=q.xyz;gl_Position=projectionMatrix*q;}',fragmentShader:'uniform float uT,uDay;varying vec2 v;varying vec3 n,p;void main(){float e=pow(abs(dot(normalize(n),normalize(p))),1.6);float s=.55+.45*sin(v.x*44.+sin(uT*.4+v.x*9.)*2.)*sin(v.x*17.-uT*.3);gl_FragColor=vec4(vec3(.5,.95,1.)*e*s*smoothstep(0.,.35,v.y)*(.1+.3*uDay)*.55,1.);}'});
 const c=new T.Mesh(new T.CylinderGeometry(1.25,2.7,12,40,1,true),m);
 c.position.set(2.7,5.6,-3.3);
 c.rotation.z=-.06;
 c.renderOrder=3;
 o.add(c);
  const n=small?120:320,a=new Float32Array(n*3),b=new Float32Array(n*3);
  for(let i=0;i<n;i++){const t=hash(i,1)*TAU,r=Math.sqrt(hash(i,2))*8;a.set([S(t)*r,.4+hash(i,3)*6.5,C(t)*r-1],i*3);const q=LC[i%4];b.set([q.r,q.g,q.b],i*3)}
  const g=new T.BufferGeometry;
  g.setAttribute('position',new T.BufferAttribute(a,3));
  g.setAttribute('color',new T.BufferAttribute(b,3));
  o.add(new T.Points(g,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{uT:U.uT},vertexShader:'attribute vec3 color;varying vec3 c;uniform float uT;void main(){float k=position.x*3.7+position.z*5.1;vec3 q=position+vec3(sin(uT*.31+k),sin(uT*.23+k*1.7)*.7,cos(uT*.27+k*.6))*.6;c=color*(.35+.65*pow(.5+.5*sin(uT*1.1+k*4.),3.));vec4 p=modelViewMatrix*vec4(q,1.);gl_PointSize=clamp(34./-p.z,1.5,22.);gl_Position=projectionMatrix*p;}',fragmentShader:'varying vec3 c;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(c*(smoothstep(.5,0.,d)*.5+smoothstep(.16,.05,d))*1.1,1.);}'})))},
 // its jellyfish are in game/jellies.js
 finds:[{at:[-5.6,1.2,-5.6],name:'Botanist\'s sketch',txt:'The caps glow brighter when they think nobody is looking. I pretended to read for an hour. For science.'},{at:[4.6,1.2,3.6],name:'Jar of seeds',txt:'Lantern caps, dried. The label says: plant somewhere dark, water always, be patient.'},
  // down in the Lantern Deep (js/deepcave.js). Spots worked out as DEEPKIT.spot does
  ...[[30,-37.4,-20,'Botanist\'s note, day 12','The floor of my cave has opened. I went to look for my sandwich and found a forest. Some of the lanterns are hollow and full of air, so I have moved my office in.'],
    [130,-68,56,'Botanist\'s note, day 31','The crystals grow about one millimeter in a hundred years. I have decided to wait.'],
    [79.33,-35.3,-105.3,'Botanist\'s note, day 58','She is as long as a bus and afraid of my hat. I have named her Noodle. Sit by the water for a while and she comes. Bring nothing. She only wants to look at you.'],
    [76.4,-35.95,-110.4,'Botanist\'s last note','I came down here for a weekend. That was eleven years ago. Gone swimming with Noodle, back in five minutes. Please water the garden.']]
    .map(([x,y,z,name,txt])=>{const c=C(-1.9),s=S(-1.9);return{at:[x*c-z*s,y,x*s+z*c],name,txt,still:z<-60}})]};

/* ================= 3. The Listening Ring ================= */
const GLY='#59f5e0';
// a flat round frame. The points go round once without a double one at the end, which left a spike in the rim
const ringPts=(R,n,s)=>Array.from({length:n},(_,i)=>new T.Vector2(C(i/n*TAU)*R,S(i/n*TAU)*R*s));
const ring=(R,r2,w,c)=>{
  const s=new T.Shape(ringPts(R,88,1));
  s.holes.push(new T.Path(ringPts(r2,88,-1)));
  const g=new T.ExtrudeGeometry(s,{depth:w-.2,bevelEnabled:true,bevelSize:.1,bevelThickness:.1,bevelSegments:2,curveSegments:44});
  g.translate(0,0,-w/2+.1);
  return g
};
const column=(k,x,y,z,h,broke,c)=>{
  k.rb(1.9,.4,1.9,.15,x,y+.2,z,c,0,0,8);
  k.cy(.78,.86,.3,x,y+.55,z,c,0,20,0,0,0);
  const g=new T.CylinderGeometry(.58,.72,h,30,Math.max(2,h/.7|0)),p=g.attributes.position;
  for(let i=0;i<p.count;i++){
    const a=Math.atan2(p.getX(i),p.getZ(i)),r=Math.hypot(p.getX(i),p.getZ(i)),f=1-.07*Math.pow(Math.abs(S(a*7.5)),.6);
    if(r>.3){p.setX(i,p.getX(i)*f);p.setZ(i,p.getZ(i)*f)}
    if(broke&&p.getY(i)>h/2-.05)p.setY(i,p.getY(i)-.75*n3(p.getX(i)*2.3+x,z,p.getZ(i)*2.3))
  }
  g.computeVertexNormals();
  k.add(g,c,0,k.m(x,y+.7+h/2,z),8);
  if(!broke){k.la([[.58,0],[.95,.35],[1,.5],[0,.5]],x,y+.6+h,z,c,0,20,8);k.rb(2,.35,2,.12,x,y+1.27+h,z,c,0,0,8)}
};
// one of the two waves in a sign of the ring, the same as in js/chimes.js
const ripple=y=>{const g=new T.BoxGeometry(.5,.065,.05,24,1,1),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,p.getY(i)+y+.05*S(p.getX(i)*TAU*4));g.computeVertexNormals();return g};
L.ring={bare:(x,z)=>ss(11.5,13,Math.hypot(x,z)),name:'The Listening Ring',sub:'Older than the reef. Still humming.',r:18,h:17,at:[977,218],ry:-1.05,mk(k,g,add){const c=stone('#8d9aa3',.45),c2=stone('#6d7d88',.6);
  let hi=-9,lo=9;for(let i=0;i<20;i++)for(const r of[0,6,11]){const y=g(S(i/20*TAU)*r,C(i/20*TAU)*r);hi=Math.max(hi,y);lo=Math.min(lo,y)}const Y=hi+.3;L.ring.Y=Y;
  k.cy(12,12.6,1+Y-lo,0,Y-.1-(1+Y-lo)/2-.3,0,c2,0,56);k.cy(11.5,11.8,.55,0,Y-.1,0,c,0,56);k.cy(8.9,9.2,.5,0,Y+.35,0,c2,0,52);k.cy(4.2,4.5,.5,0,Y+.8,0,c,0,40);const F=Y+.6;
  // light set into the floor: rings, spokes and dots
  for(const[r,w]of[[8.2,.05],[6.2,.09],[4.75,.05]])k.to(r,w,0,F+.01,0,GLY,1,PI/2,0,TAU,64);
  for(let i=0;i<24;i++){const a=i/24*TAU;if(i%2)k.bx(.09,.05,1.6,S(a)*7.2,F+.01,C(a)*7.2,GLY,1,a);else k.cy(.13,.13,.05,S(a)*7.2,F+.01,C(a)*7.2,GLY,1,12)}
  k.fine(()=>{for(let i=0;i<40;i++){const a=i/40*TAU;k.bx(.05,.04,.22+.5*hash(i,2),S(a)*5.5,F+.01,C(a)*5.5,GLY,.95,a)}});
  // the great stone ring, open to swim through
  tilt(k,[0,Y+6.6,-5.4],[0,0,0],()=>{k.add(ring(6,4.3,1.5),c,0,null,8);
  k.add(ring(6.25,5.75,.7),c2,0,null,8);
  for(const s of[-1,1]){k.to(4.62,.05,0,0,s*.77,GLY,1,0,0,TAU,64);k.to(5.72,.05,0,0,s*.77,GLY,1,0,0,TAU,64)}
    for(let i=0;i<18;i++){const a=i/18*TAU;
    for(const s of[-1,1])tilt(k,[S(a)*5.17,C(a)*5.17,s*.77],[0,0,-a],()=>{
      const q=i%5;
      if(q==0){
        k.to(.24,.035,0,0,0,GLY,1,0,0,TAU,18);
        k.sp(.07,0,0,0,GLY,1,1,1,.5,8)
      }else if(q==1){
        for(const e of[-.11,.1])k.add(ripple(e),GLY,1)
      }else if(q==2){
        for(const e of[-1,0,1])k.bx(.07,.46-.12*Math.abs(e),.05,e*.16,0,0,GLY,1)
      }else if(q==3){
        k.add(new T.TorusGeometry(.24,.035,6,16,PI),GLY,1,k.m(0,-.1,0));
        k.bx(.48,.07,.05,0,-.14,0,GLY,1)
      }else for(let j=0;j<3;j++)k.bx(.36-.1*j,.06,.05,0,-.16+j*.16,0,GLY,1)
    });
      if(i%3==0)tilt(k,[S(a)*6.2,C(a)*6.2,0],[0,0,-a],()=>k.rb(1.1,.75,1.8,.12,0,.1,0,c2,0,0,8))}});
  for(const s of[-1,1]){k.rb(2.6,3.6,3,.3,s*3.9,Y+1.6,-5.4,c2,0,0,8);k.rb(2,1.4,2.4,.25,s*4.5,Y+4,-5.4,c,0,0,8);k.lamp(s*3.9,Y+3.55,-4.05,GLY,4)}
  // colonnade, some of it fallen
  for(let i=0;i<12;i++){const a=(i+.5)/12*TAU,x=S(a)*10,z=C(a)*10;if(z<-6.8)continue;const st=[7,7,3.2,7,1.6,7,7,4.4,7,2.2,7,7][i];column(k,x,Y+.1,z,st,st<7,i%2?c:c2)}
  for(const[a,b]of[[0,1],[10,11],[11,0]]){
    const A=(a+.5)/12*TAU,B=(b+.5)/12*TAU,m=[(S(A)+S(B))*5,(C(A)+C(B))*5],w=Math.hypot(S(A)-S(B),C(A)-C(B))*10+1.5,e=Math.atan2(S(B)-S(A),C(B)-C(A));
    k.bx(1.35,.8,w,m[0],Y+9,m[1],c,0,e,0,0,8);
    k.bx(1.6,.25,w+.2,m[0],Y+9.5,m[1],c2,0,e,0,0,8)
  }
  for(const[x,z,a,l]of[[13.5,3,.4,3.4],[-12.5,7,1.2,2.6],[14.2,-4.5,2.2,2.2]])tilt(k,[x,g(x,z)+.45,z],[PI/2,a,0],()=>{
    const q=new T.CylinderGeometry(.62,.68,l,24,3);
    k.add(q,c2,0,null,8);
    k.cy(.88,.88,.3,0,l/2,0,c,0,20)
  });
  // steps up and two stone whales keeping watch
  for(let i=0;i<4;i++)k.rb(5-i*.3,.5,1.2,.1,0,Y-.75+i*.33,13-i*.85,i%2?c:c2,0,0,8);
  for(const s of[-1,1])k.at(s*4.7,Math.max(Y-.6,g(s*4.7,13)),13,s*-.25,()=>{
    k.rb(2.2,1.3,3.4,.2,0,.4,0,c2,0,0,8);
    const w=new T.LatheGeometry([[0,-1.9],[.12,-1.7],[.3,-1.1],[.62,-.1],[.72,.7],[.55,1.3],[0,1.6]].map(p=>V2(...p)),24).rotateX(PI/2);
    k.add(w,c,0,k.m(0,1.75,0,.12),8);
    for(const e of[-1,1]){
      k.add(new T.SphereGeometry(.6,12,7),c,0,k.m(e*.42,1.99,-1.8,.3,e*.5,0,1,.16,.5),8);
      k.add(new T.SphereGeometry(.5,12,7),c,0,k.m(e*.72,1.5,.5,0,e*.5,-e*.4,1.3,.2,.55),8);
      k.sp(.07,e*.53,1.95,.95,GLY,1,1,1,1,8)
    }
  });
  k.fine(()=>{
    for(let i=0;i<16;i++){const a=hash(i,3)*TAU,r=8+hash(i,5)*7,x=S(a)*r,z=C(a)*r;const y=r<11?Y:g(x,z);k.bx(.3+hash(i,1)*.7,.3+hash(i,2)*.3,.4+hash(i,4)*.5,x,y+.2,z,c2,0,a,hash(i,6)*.4,0,8)}
  });
  k.fine(()=>{ // paving joints, cracks and worn steps
    for(let i=0;i<30;i++){const a=(i+.5)/30*TAU;k.bx(.045,.03,1.3,S(a)*9.8,Y+.19,C(a)*9.8,'#2c353d',0,a);if(i%2)k.bx(.04,.03,2.1,S(a)*3,F+.46,C(a)*3,'#2c353d',0,a)}
    for(let i=0;i<14;i++){
      const a=hash(i,61)*TAU,q=5+hash(i,62)*3,p=[];
      for(let j=0;j<5;j++)p.push([S(a)*q+j*.35*C(a*3)+S(j*2.2+i)*.12,F+.005,C(a)*q+j*.35*S(a*3)+C(j*3.1+i)*.12]);
      k.pipe(p,.018,'#20282f')
    }});
  for(let i=0;i<110;i++){
    const a=hash(i,71)*TAU,q=4.5+hash(i,72)*13,x=S(a)*q,z=C(a)*q,on=q<11.4;
    if(Math.abs(q-10)<1||Math.abs(x)<5.4&&Math.abs(z+5.4)<2)continue;
    if(on&&i%3)continue;
    add(['star','glowg','fern','tubes','glowg','frill'][i%6],x,on?(q<8.9?Y+.6:Y+.17):g(x,z)-.04,z,(on?.7:1)*(.7+hash(i,7)*.8),[GLY,'#7fb8ff','#5d8f7a','#e8503c',GLY,'#a77bf0'][i%6])
  }
  for(const[x,z]of[[11.8,-8],[-13.4,-2],[13.5,9]])for(let j=0;j<7;j++){
    const X=x+S(j*2.4)*.5*Math.sqrt(j),Z=z+C(j*2.4)*.5*Math.sqrt(j);
    gem(k,X,g(X,Z)-.1,Z,.1+hash(j,x)*.14,.6+hash(j,z)*1.2,C(j*2.4)*.3,-S(j*2.4)*.3,'#7fd8ff',.6)
  }
  k.gl(new T.SphereGeometry(.95,28,18),k.m(0,Y+3.4,1.2));k.cy(.9,1.2,1,0,Y+1.5,1.2,c2,0,24);k.lamp(0,Y+3.4,1.2,GLY,11)},
 // rings that turn around a floating light
 dyn:[0,1,2].map(i=>({at:[0,3.4,1.2],base:1,mk(k){
   k.to(1.35+i*.42,.075,0,0,0,'#d8a54a',0,0,0,TAU,56);
   k.fine(()=>{for(let j=0;j<12;j++){const a=j/12*TAU;k.sp(.085,C(a)*(1.35+i*.42),S(a)*(1.35+i*.42),0,j%3?'#b0793c':GLY,j%3?0:1,1,1,1,8)}});
   if(!i)k.sp(.48,0,0,0,GLY,1,1,1,1,22)
 },an:(o,t)=>{
   o.rotation.set(t*(.22+i*.09),t*(.31-i*.12)+i,i*.8)
 }})),
 finds:[{at:[0,1.7,-1.6],base:1,name:'Field notes',txt:'It hums one low note all day. At dusk it goes up by half a step. We have no idea who tuned it.'},{at:[-7.6,1.3,-1],base:1,name:'Clay tablet',txt:'Rows of little whales, then a ring, then more whales going the other way. A timetable, maybe?'},{at:[6.4,1.3,3.2],base:1,name:'Field notes, day nine',txt:'Touch the light and the ring hums its tune. The table shows the signs in order. I know exactly what to do. I play it like a man falling down the stairs.'}]};

/* ================= 4. Painted Arch ================= */
// a spot in the hideout of js/painted.js, in the arch's own space. y is the world's own height, and the arch stands at 5.289
const PAINTEDSPOT=(x,y,z)=>{const c=C(.35),s=S(.35),a=x-333,b=z-517;return[a*c-b*s,y-5.289,a*s+b*c]};
L.arch={name:'Painted Arch',sub:'Every coral on the reef wanted a spot here',r:16,h:17,at:[333,517],ry:.35,mk(k,g,add){
  const A=[];
  for(let i=0;i<=14;i++){const a=i/14*PI;A.push([-C(a)*10.5,S(a)*10.4-1.2,S(a*2)*1.6,2.7-.95*S(a)+.4*S(i*2.1)])}
  const B=[];
  for(let i=0;i<=8;i++){const a=i/8*PI;B.push([-9-C(a)*4.2,S(a)*5.2-1,4.4*(i/8)+1.5,1.35])}
  const ft=[[-10.5,0,4],[10.5,0,4.2],[12.8,3.4,2.4],[-13,5.8,2.2]].map(q=>[...q,g(q[0],q[1])]);
  const f=(x,y,z)=>{
    let d=9;
    for(const Q of[A,B])for(let i=0;i<Q.length-1;i++){const a=Q[i],b=Q[i+1];d=smin(d,capD(x,y,z,a,b,(a[3]+b[3])/2),1.1)}
    for(const[X,Z,r,G]of ft)d=smin(d,(Math.hypot((x-X)/r,(y-G+.4)/(r*.62),(z-Z)/r)-1)*r*.62,1.6);
    return d+(n3(x*.5,y*.5,z*.5)-.5)*1.7+(n3(x*1.5,y*1.5,z*1.5)-.5)*.55
  };
  const G=carve(f,[-18,-2.8,-6.5],[17,12.6,9.5],small?.55:.42,(x,y,z)=>y<g(x,z)-1?-1:0);const pal=['#c98f86','#b9778f','#d0a070','#8c86a8'].map(col);
  k.add(G[0],(x,y,z)=>{const a=n3(x*.32,y*.32,z*.32)*3.6,i=cl(a|0,0,3),b=n3(x*1.9,y*1.9,z*1.9);return tmp.copy(pal[i]).lerp(pal[(i+1)%4],ss(.3,.9,a-i)).multiplyScalar(.68+.55*b)},.02,null,8);
  // coat it: drop corals onto the surface by marching in from outside
  const hue=['#ff7fa6','#f8653c','#ffc21f','#a77bf0','#ff5f8a','#38c8d8','#8fe07a','#ff9d6c'],nrm=(x,y,z)=>{
    const e=.25,v=new T.Vector3(f(x+e,y,z)-f(x-e,y,z),f(x,y+e,z)-f(x,y-e,z),f(x,y,z+e)-f(x,y,z-e));
    return v.normalize()
  },up=new T.Vector3(0,1,0);
  let n=0;
  for(let i=0;i<260&&n<74;i++){const s=A[1+hash(i,1)*13|0],q=new T.Vector3(hash(i,2)-.5,(hash(i,3)-.38)*1.2,hash(i,4)-.5).normalize();
  let t=4.6,x,y,z,d=9;
  for(let j=0;j<40;j++){x=s[0]+q.x*t;y=s[1]+q.y*t;z=s[2]+q.z*t;d=f(x,y,z);if(d<.03)break;t-=Math.max(.04,d*.6);if(t<0)break}
  if(d>.08||y<g(x,z)+.2)continue;
  n++;
  const N=nrm(x,y,z),o=k.o,c=hue[i%8];
  if(N.y<-.45){k.fine(()=>vine(k,x,y,z,1+hash(i,5)*1.8,'#7b5a78',i%3?0:c));continue}
    k.o=o.clone().multiply(new T.Matrix4().compose(new T.Vector3(x,y-.05,z),new T.Quaternion().setFromUnitVectors(up,N.lerp(up,.25).normalize()),new T.Vector3(1,1,1)));const w=i%6;
    if(w<2)coral(k,0,-.05,0,c,.9+hash(i,6)*.9,i,1,10);else if(w==2)fan(k,0,0,0,i,.9+hash(i,6)*.6,c);else if(w==3)for(let j=0;j<6;j++){
      const a=j*2.4,r=.16+j*.05,h=.35+hash(i,j)*.6;
      k.add(new T.LatheGeometry([[.07,0],[.1,h*.5],[.15,h],[.12,h+.02],[.07,h*.6]].map(p=>V2(...p)),9),c,.1,k.m(S(a)*r,0,C(a)*r,C(a)*.3,0,-S(a)*.3),10)
    }
    else if(w==4){
      k.add(new T.SphereGeometry(.45+hash(i,7)*.35,20,12),c,.04,k.m(0,.1,0,0,0,0,1,.62,1),9)
    }else k.fine(()=>{
      for(let j=0;j<16;j++){
        const a=j*2.4,r=Math.sqrt(j/16)*.3;
        k.add(new T.CylinderGeometry(.02,.035,.8,5),c,.14,k.m(S(a)*r*1.1,.1,C(a)*r*1.1,C(a)*r*1.4,0,-S(a)*r*1.4));
        k.sp(.04,S(a)*r*1.9,.5,C(a)*r*1.9,'#ffe9f4',.7,1,1,1,6)
      }
    });
    k.o=o}
  for(let i=0;i<330;i++){
    const s=A[1+hash(i,81)*13|0],d=new T.Vector3(hash(i,82)-.5,(hash(i,83)-.4)*1.3,hash(i,84)-.5).normalize(),o=[s[0]+d.x*4.8,s[1]+d.y*4.8,s[2]+d.z*4.8],q=hit(f,o,[-d.x,-d.y,-d.z],5);
    if(!q||q.p[1]<g(q.p[0],q.p[2])+.15||f(...o)<.2)continue;
    const w=q.n.y<-.3?['star','anem','star'][i%3]:['frill','anem','star','tubes','fern','frill','barn','sea5','anem','barrel'][i%10];
    add(w,...q.p,(w=='barrel'?.6:.75)+hash(i,85)*.7,hue[(i*5+(i>>3))%8],q.n)
  }
  for(let i=0;i<70;i++){
    const a=hash(i,91)*TAU,q=5+hash(i,92)*11,x=S(a)*q,z=C(a)*q;
    if(f(x,g(x,z)+.4,z)<.5||Math.abs(x)<4&&Math.abs(z)<9)continue;
    add(['kelp','fern','clam','frill','anem','barrel','tubes','sea5'][i%8],x,g(x,z)-.04,z,[.7,1.2,.9,1.2,1.1,.9,1,1.2][i%8]*(.7+hash(i,93)*.7),['#8a9c3c','#9ac05a','#e0cda8','#ff8fc0','#ffb14d','#c77a5a','#ff4f3c','#ff9a3d'][i%8])
  }
  for(let i=0;i<11;i++){const a=i*.62,r=7+hash(i,1)*8,x=S(a)*r,z=C(a)*r;i%3?weeds(k,g,x,z,6,1):coral(k,x,g(x,z)-.1,z,hue[i%8],1.5+hash(i,2),i,1,10)}},
 // a slow ring of fish through the arch
 dyn:[[1,3.4,'#ffc23d','#ffffff'],[-1,4.6,'#4cc9f0','#ffd21f']].map(([d,r,c,s],q)=>({at:[0,4.6,0],mk(k){
   for(let i=0;i<9;i++){
     const a=i/9*TAU+hash(i,q)*.4;
     k.at(S(a)*r*.62,S(i*2.3)*1.5,C(a)*r*1.7,0,()=>{const v=Math.atan2(C(a)*.62*d,-S(a)*1.7*d);k.at(0,0,0,v,()=>MODELS.fishShape(k,c,.34+hash(i,q)*.16,{stripe:s,tall:1.2}))})
   }
 },an:(o,t)=>{
   o.position.y=4.6+S(t*.5+q)*.5;
   o.rotation.y=S(t*.13*d+q)*.35
 }})),
 finds:[{at:[-9.4,1.1,7.4],name:'Painter\'s tin',txt:'Forty shades of pink and I still ran out. Whoever finds this, please bring more pink.'},{at:[1.2,10.6,2],up:1,name:'Carved initials',txt:'M + J, first dive off the Marigold. A small fish has been carved next to it, with a hat.'},
  {at:PAINTEDSPOT(357.3,-6.2,548.1),name:'A letter, used to wipe brushes',txt:'"Dear Jerry, I quit. I have gone to paint fish. The fish are better listeners. PS: I took the good stapler." The rest is forty shades of pink.'}]};

/* ================= 5. Outpost 7 ================= */
// Outpost 7, seen from above in its own coordinates: how far a spot is outside the cabin and the garden dome
const outGap=(x,z)=>Math.min(Math.hypot(Math.max(0,Math.abs(x+3)-6.5),Math.max(0,Math.abs(z+1)-2.9)),Math.max(0,Math.hypot(x-8,z-1)-5));
// openings in the cabin: [piece along its length, from, to], where the angle is 0 at the top and goes round by the back wall
const OUTHOLES=[[1,.95,2.05],[2,.95,2.05],[5,.95,2.05],[6,.95,2.05],[3,4.25,5.35],[4,4.25,5.35],[7,4.25,5.35],[8,4.25,5.35],
  [4,0,.4],[4,5.88,TAU],[5,0,.45],[5,5.8,TAU]];
const outHole=(x,a,m=.12)=>OUTHOLES.some(h=>x>h[0]*1.3-6.5-m*2&&x<h[0]*1.3-5.2+m*2&&a>h[1]-m&&a<h[2]+m);
// part of a ring with round ends, t from a to b, turned by the matrix m
const arcTube=(k,R,r,a,b,m,c)=>{
  const g=new T.TorusGeometry(R,r,9,Math.max(3,Math.ceil((b-a)*11)),b-a);
  g.rotateZ(a);
  k.add(g,c,0,m);
  for(const t of[a,b]){const e=new T.SphereGeometry(r,9,6);e.translate(C(t)*R,S(t)*R,0);k.add(e,c,0,m)}
};
// the thickness of the cabin's wall, shown round every opening. Without it you could look in between the two skins
const windowEdges=(k,c,R=2.9,w=.18)=>{
  for(const[i,a,b]of OUTHOLES){
    const x=-5.85+i*1.3;
    for(const q of[a,b])if(q>0&&q<TAU)k.add(new T.BoxGeometry(1.3,w,.04),c,0,k.m(x,(R-w/2)*C(q),-(R-w/2)*S(q),-q),1);
    for(const e of[-1,1]){
      if(OUTHOLES.some(h=>h[0]==i+e&&h[1]<=a&&h[2]>=b))continue;
      const f=()=>new T.RingGeometry(R-w,R,12,1,PI/2-b,b-a);
      k.add(e<0?f():inside(f()),c,0,k.m(x+e*.65,0,0,0,PI/2),1)
    }
  }
};
// a vine that lies on the outside of the round cabin: x along it, a the angle it starts at (0 is the top), l how far it hangs down
const creeper=(k,x,a,l,c=MOSS)=>{
  const at=(t,r=2.98)=>{const q=a+(a<PI?t:-t)*l/r;return[x+S(t*5+x*3)*.12*t,r*C(q),-S(q)*r]};
  k.pipe([0,.25,.5,.75,1].map(t=>at(t)),.025,c);
  for(let i=1;i<9;i++){
    const p=at(i/9,3.02);
    k.add(new T.SphereGeometry(.09,6,4),i%2?'#5f8f3f':'#79a84a',.03,k.m(p[0]+S(i*2.4)*.09,p[1],p[2],0,i,0,1,.35,.7))
  }
};
// the three supply cases in the sand: [x, z, size, turn, colour, what became of it]
const CASES=[[1.35,5.55,1,.4,P.COR,0],[3.35,6.75,.85,1.1,P.TEA,1],[-9.4,-4.9,1,.2,P.YEL,2]];
const caseGap=(x,z)=>Math.min(...CASES.map(q=>Math.hypot(x-q[0],z-q[1])));
/* An old supply case, long since emptied, so it stands open and nobody tries the lid. A hollow box with ribs, corner guards, latches
   and handles, faded and rusty. what: 0 the lid leans back over tins and a blanket, 1 the lid lies next to it, 2 cups packed in straw */
function oldCase(k,s,c,what){
  const O=old(c,.3,-.4),D=old('#33444c',.35,-1),n=(a,f)=>{for(let i=0;i<a;i++)f(i)},w=.74,d=.47,h=.78,q=v=>v*s;
  const bx=(a,b,e,x,y,z,col=O,kd=0,rx=0,rz=0,ry=0)=>k.bx(q(a),q(b),q(e),q(x),q(y),q(z),col,0,ry,rx,rz,kd);
  const rb=(a,b,e,x,y,z,col,kd=0)=>k.rb(q(a),q(b),q(e),q(.045),q(x),q(y),q(z),col,0,0,kd);
  // floor and four walls, dark inside
  bx(w*2,.06,d*2,0,.03,0);
  for(const t of[-1,1]){
    bx(w*2,h,.05,0,h/2,t*(d-.025));
    bx(.05,h,d*2-.1,t*(w-.025),h/2,0);
    bx(w*2-.1,h-.1,.01,0,h/2,t*(d-.056),'#4c5f63');
    bx(.01,h-.1,d*2-.12,t*(w-.056),h/2,0,'#4c5f63');
    // a rim all round the top, a skid underneath
    rb(w*2+.07,.075,.09,0,h-.01,t*(d-.01),D);
    rb(.09,.075,d*2-.07,t*(w-.01),h-.01,0,D);
    rb(.16,.1,d*2+.05,t*w*.62,.03,0,D);
    for(const v of[-1,1])rb(.13,h-.03,.13,t*(w-.03),h/2,v*(d-.03),D)
  }
  // the lid: a shallow tray, seen from outside or inside
  const lid=()=>{
    rb(w*2+.06,.09,d*2+.06,0,.12,0,O);
    for(const t of[-1,1]){bx(w*2+.05,.12,.05,0,.05,t*d);bx(.05,.12,d*2-.05,t*w,.05,0);rb(.12,.17,.12,t*w,.075,d,D);rb(.12,.17,.12,t*w,.075,-d,D)}
    bx(w*2-.06,.012,d*2-.06,0,.07,0,'#54676b');
    k.fine(()=>n(3,i=>rb(.09,.035,d*1.7,(i-1)*.42,.175,0,O)))
  };
  if(what==1)k.at(q(1.5),0,q(.5),.5,()=>tilt(k,[0,q(.02),0],[.1,0,-.13],lid));
  else tilt(k,[0,q(h+.02),q(-d-.03)],[-1.82,0,0],()=>k.at(0,0,q(d),0,lid));
  k.fine(()=>{
    // ribs pressed into the front and back, a plate with the stencil, latches hanging open, handles
    for(const t of[-1,1])n(5,i=>{if(t<0||i!=2)rb(.085,h-.24,.035,(i-2)*.265,h/2-.01,t*(d+.004),O)});
    rb(.36,.25,.03,0,.42,d+.008,old('#efe8d2',.25,-1));
    bx(.24,.028,.012,0,.47,d+.022,'#3b4a50');
    bx(.17,.028,.012,-.035,.41,d+.022,'#3b4a50');
    bx(.09,.045,.012,.07,.345,d+.022,P.COR);
    for(const t of[-1,1]){
      rb(.1,.15,.035,t*.4,h-.12,d+.02,'#aab4b4',2);
      bx(.055,.15,.018,t*.4,h-.2,d+.06,'#8d9896',2,.35);
      k.pipe([[t*w,.5,-.15],[t*(w+.075),.47,-.13],[t*(w+.075),.47,.13],[t*w,.5,.15]].map(v=>v.map(q)),q(.02),'#8d9896');
      for(const v of[-1,1])k.cy(q(.034),q(.034),q(.05),q(t*(w+.01)),q(.5),q(v*.15),'#8d9896',0,8,0,0,PI/2)
    }
    // barnacles low on two corners
    n(14,i=>{
      const t=i%2?1:-1,a=hash(i,71),b=hash(i,72),e=.018+.022*hash(i,73),f=i%4<2;
      const x=f?t*(w-.12-a*a*.35):t*(w+.008),z=f?d+.008:d-.12-a*a*.35;
      k.cy(q(e*.5),q(e),q(e),q(x),q(.08+b*b*.3),q(z),'#cfc4a8',0,9,f?PI/2:0,0,f?0:-t*PI/2)
    });
    // what is left inside, on sand that washed in
    bx(w*2-.13,.05,d*2-.13,0,.36,0,'#d9c79c',7);
    if(what==2){
      n(26,i=>bx(.3,.012,.02,(hash(i,81)-.5)*1.05,.4+.03*hash(i,82),(hash(i,83)-.5)*.6,['#d8b765','#c39c4a'][i%2],0,.15,.1,i*1.7));
      n(7,i=>{
        const x=-.48+(i%4)*.32,z=i<4?-.17:.2,y=.43;
        tilt(k,[q(x),q(y),q(z)],[i%3==1?1.3:.1,i,.12],()=>{
          k.la([[0,0],[.055,0],[.085,.05],[.1,.14],[.088,.14],[.07,.05],[0,.02]].map(v=>v.map(q)),0,0,0,['#f4efe2','#8fd6cf','#f0a58c'][i%3],0,14);
          k.to(q(.04),q(.011),q(.115),q(.08),0,['#f4efe2','#8fd6cf','#f0a58c'][i%3],0,0,0,TAU,10)
        })
      })
    }else{
      n(what?3:6,i=>{
        const x=-.5+(i%3)*.24,z=i<3?-.18:.12;
        k.cy(q(.09),q(.09),q(.22),q(x),q(.49),q(z),'#b5bdba',0,14,0,0,(hash(i,85)-.5)*.3,2);
        k.cy(q(.093),q(.093),q(.13),q(x),q(.49),q(z),[P.COR,'#e8dcb4',P.TEA][i%3],0,14,0,0,(hash(i,85)-.5)*.3)
      });
      tilt(k,[q(.36),q(.44),0],[.04,.2,.05],()=>n(3,i=>rb(.44,.085,.56,0,i*.085,0,['#7f96a8','#c9b48a','#7f96a8'][i],17)))
    }
  })
}
// the old radio on the desk, still switched on: a cloth front, a dial with a faint light behind it, knobs and a handle
function radio(k,x,y,z){
  k.at(x,y,z,0,()=>{
    k.rb(.92,.56,.38,.07,0,.31,0,P.PET);
    for(const a of[-.34,.34])k.rb(.12,.05,.3,.02,a,.025,0,'#22343c');
    k.rb(.84,.47,.03,.03,0,.31,.19,'#e4dac0');
    k.cy(.165,.165,.012,-.2,.31,.21,'#4a3a30',0,28,PI/2);
    k.fine(()=>{
      k.to(.17,.014,-.2,.31,.214,'#b9a26a',0,0);
      for(let i=-4;i<5;i++){const w=Math.sqrt(1-(i/5)**2)*.155;k.bx(w*2,.011,.012,-.2,.31+i*.032,.222,'#8a7456')}
      // the dial, its numbers and the needle
      k.rb(.34,.14,.012,.02,.2,.42,.21,'#22343c');
      k.bx(.3,.1,.006,.2,.42,.218,'#e8b765',.22);
      for(let i=0;i<9;i++)k.bx(.005,i%2?.025:.045,.004,.075+i*.031,.435,.223,'#3a2c20');
      k.bx(.007,.09,.004,.235,.42,.225,P.RED);
      for(let i=0;i<3;i++){
        const a=.09+i*.11,b=i==1?.03:.042;
        k.cy(b,b*1.12,.04,a,.24,.225,'#3a2c26',0,18,PI/2);
        k.cy(b*.7,b*.7,.012,a,.24,.25,'#b9a26a',0,18,PI/2);
        k.bx(.007,b*.9,.006,a+.008,.24+b*.4,.257,'#f3ead2')
      }
      k.sp(.011,.37,.13,.212,'#7ee08a',.5,1,1,.6,10);
      k.pipe([[-.3,.58,0],[-.27,.67,0],[.27,.67,0],[.3,.58,0]],.017,P.STL);
      k.cy(.02,.024,.05,.38,.6,-.1,P.STL,0,10);
      k.st([.38,.6,-.1],[.58,1.42,-.15],.009,P.STL,6);
      k.sp(.018,.58,1.42,-.15,P.STL,0,1,1,1,8)
    })
  })
}
/* an old rowing boat on the sea floor, bow towards +z, gunwale near y 0. Inside and outside are one skin that turns over at the
   edge, so nothing can gape there (Tyler, Dec 31 2026), and the rail follows the same line */
function dinghy(k){
  const LEN=2.3,N=26,M=7,half=z=>{const t=(z+LEN)/(2*LEN);return .84*Math.pow(S(PI*Math.min(1,.27+.73*t)),.72)+.004};
  const sheer=z=>.02+.24*Math.pow(Math.max(0,z)/LEN,2)+.09*Math.pow(Math.max(0,-z)/LEN,2);
  const keel=z=>-.56+.5*Math.pow(Math.max(0,z)/LEN,3.4)+.07*Math.pow(Math.max(0,-z)/LEN,2);
  // u from -1 (left edge) over the keel to 1 (right edge)
  const at=(z,u,inn)=>{
    const w=Math.max(.004,half(z)-inn),lo=keel(z)+inn*.9,hi=sheer(z),a=Math.abs(u);
    return[Math.sign(u)*w*Math.pow(S(a*PI/2),.8),lo+(hi-lo)*Math.pow(a,2.5),Math.min(z,LEN-inn*1.3)]
  };
  const R=[];
  for(let i=0;i<=2*M;i++)R.push([i/M-1,0]);
  for(let i=2*M;i>=0;i--)R.push([i/M-1,.07]);
  const P=[],I=[],n=R.length;
  for(let j=0;j<=N;j++)for(const[u,inn]of R)P.push(...at(-LEN+2*LEN*j/N,u,inn));
  for(let j=0;j<N;j++)for(let i=0;i<n;i++){
    const a=j*n+i,b=j*n+(i+1)%n;
    I.push(a,b,a+n,b,b+n,a+n)
  }
  const g=new T.BufferGeometry;
  g.setAttribute('position',new T.Float32BufferAttribute(P,3));
  g.setIndex(I);
  g.computeVertexNormals();
  const paint=old('#c9562f',.34,-2),white=old('#e6dfc8',.3,-2),wood=new T.Color;
  let v=0;
  k.add(g,(x,y,z)=>{
    const i=v++%n;
    if(i>2*M)return wood.set('#8a6a48').multiplyScalar(.82+.3*n3(x*3,y*3,z*1.2));
    return i<2||i>2*M-2?white(x,y,z):paint(x,y,z)
  },0,null,16);
  // the flat stern
  const q=new T.Shape,e=-LEN;
  for(let i=0;i<=2*M;i++){const[x,y]=at(e,i/M-1,0);i?q.lineTo(x,y):q.moveTo(x,y)}
  k.add(new T.ExtrudeGeometry(q,{depth:.07,bevelEnabled:false}),paint,0,k.m(0,0,e-.01),16);
  // rails, keel, ribs, seats
  const line=(f,a,b,m)=>Array.from({length:m+1},(_,i)=>f(a+(b-a)*i/m));
  for(const s of[-1,1])k.pipe(line(z=>{const[x,y]=at(z,s,.03);return[x,y+.015,z]},-LEN,LEN-.04,14),.05,'#7a4f30');
  k.pipe([[-half(e),sheer(e)+.015,e+.02],[0,sheer(e)+.05,e+.02],[half(e),sheer(e)+.015,e+.02]],.05,'#7a4f30');
  k.pipe([...line(z=>[0,keel(z)-.02,z],e,LEN-.02,12),[0,sheer(LEN)+.1,LEN+.03]],.055,'#6a4329');
  for(let i=0;i<7;i++){
    const z=-1.85+i*.56;
    k.pipe(line(u=>{const[x,y]=at(z,u,.085);return[x,y,z]},-.94,.94,10),.026,'#a9825a')
  }
  for(const z of[-1.75,-.55,.75]){
    const y=-.13,w=at(z,.84,.07)[0];
    k.rb(w*2,.06,.34,.02,0,y,z,'#a9825a',0,0,29)
  }
  // sand that drifted in
  k.add(new T.SphereGeometry(1,18,8),'#dccb9f',0,k.m(.05,-.5,-1,.1,0,0,.5,.2,.95),7);
  // one oar across the seats, one leaning on the sand outside, both with a blade
  const oar=(a,b)=>{
    const A=new T.Vector3(...a),d=new T.Vector3(...b).sub(A),L=d.length();
    k.st(a,b,.028,'#b98f62',8);
    k.add(new T.SphereGeometry(1,12,8),'#c9562f',0,new T.Matrix4().compose(A.clone().addScaledVector(d,1-.12/L*1),
      new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.clone().normalize()),new T.Vector3(.1,.34,.022)),16)
  };
  oar([.22,-.06,-1.7],[-.24,-.06,1.35]);
  oar([1.02,-.52,-1.3],[.72,.12,1.15]);
  // oarlocks and a ring at the bow
  for(const s of[-1,1]){
    const[x,y]=at(-.1,s,.03);
    k.to(.055,.014,x,y+.11,-.1,'#8d979c',0,0,PI/2,TAU,14)
  }
  k.to(.06,.014,0,sheer(LEN)-.05,LEN+.08,'#8d979c',0,0,PI/2,TAU,14)
}
L.outpost={bare:(x,z)=>ss(.2,1.2,outGap(x,z))*ss(1.8,2.5,caseGap(x,z))*ss(1.7,2.6,Math.hypot(x-3.4,z-9.5)),name:'Outpost 7',sub:'The first people to live down here',r:15,h:15,at:[-53,-57],ry:2.35,mk(k,g,add){const W=old('#e6ebe4',.33,.5),I=old('#d9cfb4',.25,-1),F=3;
  // long cabin along x, windows broken out, open at both ends
  // every piece of the wall has corners at the same angles, or thin cracks show between them
  const cab=(L0,R,holes)=>{
    const cuts=[...new Set([...Array.from({length:49},(_,i)=>i/48*TAU),...holes.flatMap(h=>[h[1],h[2]])])].sort((a,b)=>a-b);
    const at=(x,q,o)=>[x,C(q)*o,-S(q)*o];
    for(let i=0;i<10;i++){
      const x0=-L0/2+i*L0/10,x1=x0+L0/10;
      for(const inner of[0,1]){
        const p=[],nn=[],u=[],o=R-inner*.18,e=inner?-1:1;
        for(let j=1;j<cuts.length;j++){
          const a=cuts[j-1],b=cuts[j],m=(a+b)/2;
          if(b-a<1e-5||holes.some(h=>h[0]==i&&m>h[1]&&m<h[2]))continue;
          const Q=[[x0,a,0,a],[x1,a,1,a],[x1,b,1,b],[x0,b,0,b]];
          for(const w of inner?[0,2,1,0,3,2]:[0,1,2,0,2,3]){
            p.push(...at(Q[w][0],Q[w][1],o));
            nn.push(0,C(Q[w][1])*e,-S(Q[w][1])*e);
            u.push(Q[w][1]/TAU,Q[w][2])
          }
        }
        const G=new T.BufferGeometry;
        G.setAttribute('position',new T.Float32BufferAttribute(p,3));
        G.setAttribute('normal',new T.Float32BufferAttribute(nn,3));
        G.setAttribute('uv',new T.Float32BufferAttribute(u,2));
        k.add(G,inner?I:W,0,null,1)
      }
    }
    // the ribs stop at the windows, so no bar runs across one
    for(let i=0;i<=5;i++){
      const x=-L0/2+i*L0/5;
      if(i%5==0){k.to(R+.17,.13,x,0,0,P.COR,0,0,PI/2,TAU,64);continue}
      const gaps=holes.filter(h=>h[0]==i*2-1||h[0]==i*2).sort((a,b)=>a[1]-b[1]);
      let a=0;
      const rib=b=>{if(b-a>.05)arcTube(k,R+.06,.13,PI/2-b,PI/2-a,k.m(x,0,0,0,PI/2),P.GRY)};
      for(const h of gaps){
        if(h[1]>a)rib(h[1]);
        a=Math.max(a,h[2])
      }
      rib(TAU)
    }
  };
  k.at(-3,0,-1,0,()=>{for(const x of[-4.5,0,4.5])for(const s of[-1,1]){const y=g(x-3,s*2-1);k.cy(.2,.28,F-y+1,x,(F+y)/2-.4,s*2,'#7d5a44',0,12);k.cy(.6,.75,.35,x,y+.1,s*2,P.GRY,0,16)}
    tilt(k,[0,F+2.2,0],[0,0,0],()=>{cab(13,2.9,OUTHOLES);
      for(const s of[-1,1]){const r=ring(2.95,s>0?2.45:2.2,.3);k.add(r,W,0,k.m(s*6.5,0,0,0,PI/2),1);k.to(s>0?2.35:2.1,.07,s*6.5,0,0,YELLOW,0,0,PI/2,TAU,64)}
      windowEdges(k,I);
      k.bx(12.6,.14,4.02,0,-1.95,0,'#5a6d74',0,0,0,0,2);k.fine(()=>{for(let i=-6;i<7;i++)k.bx(.04,.03,3.9,i*.95,-1.87,0,'#42555c')});
      // bunks, desk, radio, table, shelves, plant wall
      k.at(-4.6,-1.88,-1.55,0,()=>{
        for(const y of[.35,1.75]){k.rb(2.3,.16,.95,.08,0,y,0,'#c8d6d4');k.rb(2.2,.14,.9,.07,0,y+.13,0,y>1?P.COR:P.TEA);k.rb(.45,.12,.6,.06,-.8,y+.26,0,P.WHT)}
        for(const x of[-1.12,1.12]){k.cy(.04,.04,2.3,x,1.1,.42,P.STL,0,8);k.cy(.04,.04,2.1,x,1.15,-.4,P.STL,0,8);k.fine(()=>k.cy(.025,.025,.82,x,2.1,.01,P.STL,0,8,PI/2))}
      });
      k.at(3,-1.88,-1.65,0,()=>{k.bx(2.5,.1,.85,0,.95,0,'#8a6a48',0,0,0,0,16);for(const x of[-1.1,1.1])k.bx(.1,.95,.7,x,.47,0,P.STL);
        radio(k,-.5,1,-.1);k.fine(()=>{k.cy(.07,.06,.13,.4,1.07,.1,P.WHT,0,14);k.bx(.5,.02,.36,.75,1.01,.05,'#e9dcb8',0,.3)})});
      k.at(.4,-1.88,.9,0,()=>{
        k.cy(.85,.85,.08,0,.85,0,'#8a6a48',0,28);
        k.cy(.08,.2,.85,0,.42,0,P.STL,0,12);
        k.fine(()=>{for(let i=0;i<3;i++){const a=i*2.1;k.cy(.16,.13,.03,S(a)*.5,.91,C(a)*.5,P.WHT,0,18);k.cy(.055,.05,.11,S(a+.5)*.55,.95,C(a+.5)*.55,[P.COR,P.TEA,P.YEL][i],0,12)}});
        for(const a of[.5,3.4]){k.cy(.3,.26,.08,S(a)*1.3,.5,C(a)*1,P.COR,0,18);k.cy(.04,.12,.5,S(a)*1.3,.25,C(a),P.STL,0,8)}
      });
      for(let j=0;j<3;j++)k.at(-1.3,-1.88,[-2.12,-2.36,-2.48][j],0,()=>{k.bx(1.9,.06,.46,0,.6+j*.65,0,'#8a6a48',0,0,0,0,16);
        for(const x of[-.7,.7])k.bx(.05,.16,.36,x,.5+j*.65,-.03,P.STL);
        k.fine(()=>{
          for(let i=0;i<8;i++)i%3==2?k.cy(.09,.08,.22,-.8+i*.22,.75+j*.65,0,['#8fd6cf','#e8b46a'][i%2],.1,12):k.bx(.08,.3+hash(i,j)*.12,.24,-.8+i*.22,.8+j*.65,0,[P.COR,P.PET,P.YEL,P.GRN][(i+j)%4])
        })});
      k.st([-1.3,2.4,0],[-1.3,2.95,0],.03,P.STL,6);
      k.lamp(-1.3,2.3,0,P.AMB,3.4);
      k.sign('OUTPOST 7',1.3,0,.2,3.0,0,'#ffffff','#1c5061');
      k.fine(()=>{for(let i=0;i<16;i++)for(const a of[1.1,5.18])if(![.1,.4,.7].some(d=>outHole(-6+i*.8,a<PI?a+d:a-d,.05)))creeper(k,-6+i*.8,a,.8+hash(i,3)*1.2);
        for(let i=0;i<7;i++)vine(k,-1.2+i*.4,2.45,i%2?1.2:-1.2,.5+hash(i,1)*.7)})})});
  // garden dome, half its panes gone, still growing
  k.at(8,0,1,0,()=>{const R=5;for(let i=0;i<6;i++){const a=(i+.5)/6*TAU,x=S(a)*4,z=C(a)*4,y=g(8+x,1+z);k.cy(.2,.28,F-y+.6,x,(F+y)/2-.3,z,'#7d5a44',0,12)}
    // the round floor ends where the cabin and its passage begin: nothing of it is further that way than x=-4.42 for z under .6
    const EDGE=-4.42,SIDE=.6,flat=(q,h,y,c,kd)=>{
      const sh=new T.Shape,m=Math.min(1,-EDGE/q),b=Math.acos(m);
      const from=PI+b,to=TAU+PI-Math.asin(SIDE/q);
      for(let i=0;i<=64;i++){const a=from+(to-from)*i/64;sh[i?'lineTo':'moveTo'](C(a)*q,S(a)*q)}
      sh.lineTo(EDGE,SIDE);
      const G=new T.ExtrudeGeometry(sh,{depth:h,bevelEnabled:false});
      k.add(G,c,0,k.m(0,y+h/2,0,PI/2),kd)
    };
    flat(R,.3,F+.1,W);flat(R-.35,.44,F-.27,W);flat(R-.35,.1,F+.28,'#d9c69a',7);
    arcTube(k,R,.16,PI+Math.asin(3.9/R),TAU+PI-Math.asin(SIDE/R),k.m(0,F+.25,0,PI/2),P.COR);
    // the way in from the cabin: a short round passage, and nothing of the dome in front of it
    const loose=v=>v[0]<-2.4&&Math.hypot(v[1]-F-2.2,v[2]+2)<2.4; // a bar that would end in the open way in
    const door=v=>v[0]<-2.95&&Math.hypot(v[1]-F-2.2,v[2]+2)<(v[0]<-4.2?3.1:2.6),mid=(a,b,t)=>a.map((n,i)=>mix(n,b[i],t));
    for(const q of[0,1]){const e=new T.CylinderGeometry(2.55-q*.08,2.55-q*.08,1.5,72,1,true);k.add(q?inside(e):e,q?I:W,0,k.m(-3.8,F+2.2,-2,0,0,PI/2),1)}
    k.to(2.52,.12,-3.05,F+2.2,-2,P.COR,0,0,PI/2,TAU,72);
    const d=new T.IcosahedronGeometry(R,1),p=d.attributes.position,E={};
    for(let i=0;i<p.count;i+=3){const A=[0,1,2].map(j=>[p.getX(i+j),p.getY(i+j),p.getZ(i+j)]);
    const cy=(A[0][1]+A[1][1]+A[2][1])/3;
    for(let j=0;j<3;j++){
      const a=A[j],b=A[(j+1)%3];
      if(a[1]<-.4||b[1]<-.4)continue;
      const h=[a,b].map(v=>v.map(n=>n.toFixed(1)).join()).sort().join('|');
      if(E[h])continue;
      E[h]=1;
      const u=v=>[v[0],Math.max(0,v[1])+F+.25,v[2]];
      {
        const A=u(a),B=u(b),N=24;
        let n0=-1;
        for(let n=0;n<=N+1;n++){
          const open=n>N||door(mid(A,B,n/N));
          if(!open&&n0<0)n0=n;
          if(open&&n0>=0){if(n-1>n0&&!loose(mid(A,B,n0/N))&&!loose(mid(A,B,(n-1)/N)))k.st(mid(A,B,n0/N),mid(A,B,(n-1)/N),.07,P.WHT,6);n0=-1}
        }
      }
    }
      const inWay=[0,.25,.5,.75,1].some(s=>[0,.25,.5,.75,1].some(t=>{const v=mid(mid(A[0],A[1],s),A[2],t);return door([v[0],v[1]+F+.25,v[2]])}));
      if(cy>0&&hash(i,7)>.58&&!inWay){
        const q=new T.BufferGeometry;
        q.setAttribute('position',new T.Float32BufferAttribute(A.flatMap(v=>[v[0]*.985,Math.max(0,v[1])*.985,v[2]*.985]),3));
        q.computeVertexNormals();
        k.gl(q,k.m(0,F+.25,0))
      }}
    // sand has drifted in, and the reef has taken the beds over (Tyler, Dec 31 2026: no garden plants under water)
    for(const[x,z,r,h]of[[1.9,1.2,1.7,.42],[-.9,2.9,1.25,.3],[2.4,-1.9,1.3,.26]]){
      const g=new T.SphereGeometry(r,26,7,0,TAU,0,PI/2),p=g.attributes.position;
      for(let i=0;i<p.count;i++){
        const a=Math.atan2(p.getX(i),p.getZ(i)),f=1+.1*S(a*2+x)+.06*S(a*5+z);
        p.setXYZ(i,p.getX(i)*f,Math.pow(p.getY(i)/r,1.5)*h,p.getZ(i)*f)
      }
      g.computeVertexNormals();
      k.add(g,'#dccb9f',0,k.m(x,F+.31,z),7)
    }
    coral(k,1.9,F+.6,1.2,P.COR,1.9,4,1);
    coral(k,-.9,F+.5,2.9,P.VIO,1.35,8,1);
    fan(k,2.5,F+.45,-2,.7,1.5,P.PNK);
    fan(k,2.9,F+.4,-1.6,-.4,1.1,P.YEL);
    k.st([0,F+3.7,0],[0,F+5.25,0],.025,P.STL,6);k.lamp(0,F+3.6,0,'#fff3c4',4)});
  // a plate over the gap between the two floors, tipped mast, crates, a rowing boat
  k.bx(2.34,.14,2.9,4.45,F+.23,-1,'#5a6d74',0,0,0,0,2);
  tilt(k,[-6.5,g(-6.5,6),6],[0,.5,1.28],()=>{k.cy(.1,.2,9,0,4.5,0,P.GRY,0,10);k.fine(()=>{for(let i=1;i<9;i++)k.bx(.9-.07*i,.05,.05,0,i,0,P.GRY)});k.dish(0,8.6,0,.9);k.lamp(.27,7.6,0,P.RED,2)});
  // each stands on the slope it is on, sunk in a little
  for(const[x,z,s,a,c,what]of CASES)tilt(k,[x,g(x,z)-.07,z],[-Math.atan((g(x,z+.6)-g(x,z-.6))/1.2),0,Math.atan((g(x+.7,z)-g(x-.7,z))/1.4)],()=>
    k.at(0,0,0,a,()=>oldCase(k,s,c,what)));
  tilt(k,[3.4,g(3.4,9.5)+.58,9.5],[.05,.9,.16],()=>dinghy(k));
  for(let i=0;i<70;i++){
    const a=hash(i,31)*TAU,q=4+hash(i,32)*12,x=S(a)*q-1,z=C(a)*q;
    if(outGap(x,z)>(i%8==1?4:1.4)&&caseGap(x,z)>1.5)add(['fern','kelp','anem','tubes','frill','clam','fern','sea5'][i%8],x,g(x,z)-.04,z,[1.2,.6,1,1,1.1,.8,1,1.2][i%8]*(.7+hash(i,33)*.6),['#9ac05a','#8a9c3c','#ff8fc0','#e8503c','#b58cff','#e0cda8','#6fa04a','#ff8a4d'][i%8])
  }
  for(let i=0;i<60;i++){
    const a=(hash(i,41)-.5)*2.6,x=-9+hash(i,42)*12,y=F+2.2+C(a)*2.93,z=-1+S(a)*2.93;
    if(!outHole(x+3,(TAU-a)%TAU,.3))add(['fern','barn','star','frill','barn','anem'][i%6],x,y,z,.5+hash(i,43)*.6,['#7f9a45','#d8cfb8','#ffb14d','#ff8fc0','#d8cfb8','#a77bf0'][i%6],new T.Vector3(0,C(a),S(a)))
  }
  // inside the garden dome: [kind, size, colours]
  const BED=[['anem',1.1,['#ff8fc0','#8fe07a','#ffb36b']],['frill',1,['#b58cff','#ff9a7a','#5fd0c6']],['star',.9,['#ffb14d','#ff6f6a','#f2e06a']],
    ['anem',1,['#ff8fc0','#ff7a5a']],['barrel',.62,['#c77a5a','#b98ad8']],['sea5',1,['#ff8a4d','#d94f6a']],['anem',.8,['#6fd8e8','#d39bff']]];
  for(let i=0;i<52;i++){
    const a=i*2.4,q=.9+Math.sqrt(i/52)*3.45,X=S(a)*q,Z=C(a)*q;
    if(X<-1.6&&Math.abs(Z+2)<2)continue;
    if([[1.9,1.2],[-.9,2.9]].some(t=>Math.hypot(t[0]-X,t[1]-Z)<.7))continue;
    const[kd,s0,cs]=BED[i%BED.length],lie=Math.max(0,1-Math.hypot(X-1.9,Z-1.2)/1.5)*.3+Math.max(0,1-Math.hypot(X+.9,Z-2.9)/1.1)*.2;
    add(kd,8+X,F+.3+lie,1+Z,s0*(.55+hash(i,44)*.6),cs[Math.floor(hash(i,45)*cs.length)])
  }
  // kelp that found the light, and a crust of life round the rim
  for(const[x,z,s0]of[[3.5,1.4,.5],[3.2,2.4,.56],[.3,4,.42],[1,3.5,.54],[-2.4,3,.46]])add('kelp',8+x,F+.3,1+z,s0,'#8a9c3c');
  for(let i=0;i<30;i++){
    const a=PI+1+i/30*(TAU-1.7),X=C(a)*5,Z=-S(a)*5;
    add(['barn','muss','anem'][i%3],8+X,F+.38,1+Z,.45+.35*hash(i,46),['#d8cfb8','#8fa0c8','#ff9fc4'][i%3],new T.Vector3(C(a)*.5,.85,-S(a)*.5))
  }
  for(const[x,z,n]of[[-8,3.8,7],[-12.4,-3.4,8],[7,8,7],[12.5,-4.5,8],[0,-6,7],[4.4,7.4,5]])weeds(k,g,x,z,n,1.2);
  coral(k,-1.5,g(-1.5,4.6)-.1,4.6,P.PNK,1.5,3,1);
  coral(k,14.2,g(14.2,3)-.1,3,P.YEL,1.6,6,1);
  coral(k,-11.8,g(-11.8,3)-.1,3,P.VIO,1.4,9,1)},
 finds:[{at:[.85,4.66,-2.5],name:'Radio log',txt:'Day 212. Everyone moves to the big reef tomorrow. Leaving the kettle, the garden and the good chairs for whoever comes next.'},{at:[9.4,4,-1.6],name:'Garden journal',txt:'Tomatoes, no. Peppers, no. Then the first pane went, and the sea started planting. It has never lost a single one.'},{at:[3.4,1,9.5],base:0,sand:1,name:'Message in a bottle',txt:'To the next neighbors: the big old skeleton to the north is friendly. Say good morning to him.'}]};
const YELLOW=P.YEL;

/* ================= 6. Old Grandfather ================= */
// from the world's own metres to Old Grandfather's space, for things in the bone yard (js/bones.js). y is above the ground
const BONESPOT=(x,y,z)=>{const c=C(1.62),s=S(1.62),a=x+104,b=z+495;return[a*c-b*s,y,a*s+b*c]};
// a whale's skull, nose to +z and about 13 long: below 0 is bone
const skull=(x,y,z)=>{const a=Math.abs(x);
let d=(Math.hypot(x/2.5,(y-.5)/1.9,(z+1.9)/2.5)-1)*1.9;
const w=mix(1.75,.42,cl((z+.5)/7,0,1));
d=smin(d,Math.max(Math.hypot(x/w,(y-.1-.1*z*.5)/.85)-1,(z-6.8)*1.1,-(z+1.6))*.55,1.1);
d=smin(d,(Math.hypot((a-2)/.75,(y-.2)/.6,(z-.1)/1.3)-1)*.6,.6);
      d=-smin(-d,smin((Math.hypot(x/1.75,(y-.45)/1.35,(z+2.6)/2)-1)*1.3,Math.hypot((a-2.45)/1.35,(y-.75)/1.05,(z+.9)/1.1)-1,.35),.3);
      d=Math.max(d,-(Math.hypot((a-.45)/.28,(y-1.1)/.6,(z-2.6)/1)-1)*.28);
      d=Math.max(d,-capD(a,y,z,[0,.4,-4],[0,.4,-6],1.35));
      return d+(n3(x*1.4,y*1.4,z*1.4)-.5)*.22};
L.bones={name:'Old Grandfather',sub:'He came here to rest a very long time ago',r:21,h:11,at:[-104,-495],ry:1.62,mk(k,g,add){
  const sp=t=>{const z=mix(-19,9,t);return[S(t*3.1)*1.5,g(S(t*3.1)*1.5,z)+mix(.1,5.1,ss(0,.55,t))-ss(.8,1,t)*.7,z]};
  const N=34;
  for(let i=0;i<N;i++){
    const t=i/(N-1),q=sp(t),n=sp(Math.min(1,t+.02)),s=mix(.22,.72,ss(0,.6,t));
    tilt(k,q,[-Math.atan2(n[1]-q[1],n[2]-q[2]),Math.atan2(n[0]-q[0],n[2]-q[2]),0],()=>{
      k.la([[0,-.28],[s*.95,-.28],[s*.72,-.1],[s*.72,.1],[s*.95,.28],[0,.3]].map(p=>[p[0],p[1]*Math.min(1,s*1.8)]).concat(),0,0,0,bone,0,14);
      k.add(new T.CylinderGeometry(s*.95,s*.95,.5*Math.min(1,s*1.6),16),bone,0,k.m(0,0,0,PI/2),0);
      if(i>4){k.add(new T.BoxGeometry(.13,s*1.7,.3),bone,0,k.m(0,s*1.25,-.1,-.35));for(const e of[-1,1])k.add(new T.BoxGeometry(s*1.4,.13,.28),bone,0,k.m(e*s*1.1,.1,0,0,0,e*-.12))}
    })
  }
  // one cord through all of it, so no bone of the back floats by itself
  k.pipe(Array.from({length:N},(_,i)=>sp(i/(N-1))),.09,bone);
  // ribs: tall arches with room to swim between them
  for(let i=0;i<8;i++){
    const t=.5+i*.058,q=sp(t),w=3.1+1.5*S((i+1)/9*PI);
    for(const e of[-1,1]){
      if(i==2&&e>0||i==6&&e<0)continue;
      const X=q[0]+e*w*.72,by=g(X,q[2]-1.1)-.5,p=[[q[0]+e*.5,q[1]+.05,q[2]],[q[0]+e*w*.75,q[1]+.15,q[2]-.3],[q[0]+e*w*1.12,mix(q[1],by,.38),q[2]-.6],[q[0]+e*w*1.06,mix(q[1],by,.74),q[2]-.9],[X,by,q[2]-1.1]],cv=new T.CatmullRomCurve3(p.map(a=>new T.Vector3(...a)));
      k.add(new T.TubeGeometry(cv,30,.24,9),bone,0,null,0);
      k.sp(.3,...p[0],bone,0,1,1,1,10)
    }
  }
  {const x=6.4,z=2;tilt(k,[x,g(x,z)+.2,z],[PI/2,.6,0],()=>{k.add(new T.TorusGeometry(3,.24,9,30,1.9),bone,0,null,0);for(const a of[0,1.9])k.sp(.24,3*C(a),3*S(a),0,bone,0,1,1,1,10)})}
  // skull: a carved shape with a hollow to look out of
  tilt(k,[1.1,g(1,14.5)+2.3,14.2],[.2,-.1,.05],()=>{k.add(carve(skull,[-3.6,-2.2,-5.2],[3.6,3.2,7.8],small?.24:.15)[0],bone,0,null,0);
    for(const e of[-1,1]){
      const cv=new T.CatmullRomCurve3([[e*2.1,-.4,-1],[e*2.45,-1.15,1.5],[e*1.7,-1.5,4.6],[e*.45,-1.35,7.3]].map(a=>new T.Vector3(...a)));
      k.add(new T.TubeGeometry(cv,30,.27,9),bone,0,null,0);
      for(const t of[0,1])k.sp(.27,...cv.getPoint(t).toArray(),bone,0,1,1,1,10)
    }});
  // fluke bones and a flipper laid out on the sand
  for(const e of[-1,1]){
    for(let i=0;i<4;i++){const z=-19.6-i*.28,x=e*(.6+i*.1);k.st([S(0)*0+e*.2,g(0,-19)+.2,-19.1],[e*(3-i*.6),g(e*2,-20)+.18,-20.4+i*.55],.13,bone,8)}
    k.at(e*6.2,g(e*6.2,7.5)+.16,7.5,e*.9,()=>{
      k.st([0,.1,1.4],[0,.05,-.4],.26,bone,9);
      for(let i=0;i<4;i++){let a=(i-1.5)*.22;for(let j=0;j<4;j++){const r0=.2+j*.68,r1=r0+.55;k.st([S(a)*r0,.02,-.6-C(a)*r0],[S(a)*r1,0,-.6-C(a)*r1],.105-.015*j,bone,8)}}
    })
  }
  // life has moved in
  const c=[P.PNK,P.YEL,P.COR,P.VIO,'#5fd0e6'];
  [[4.8,3],[-4.9,-1],[3.6,-8],[-2.8,-14],[-5.4,11],[5.2,14.6]].forEach(([x,z],i)=>coral(k,x,g(x,z)-.1,z,c[i%5],1.3+hash(i,3)*.9,i,1,10));
  for(let i=0;i<12;i++){const z=-16+i*3,x=(i%2?1:-1)*(2.6+hash(i,1)*3.6);weeds(k,g,x,z,5,1)}
  for(let i=0;i<150;i++){
    const t=hash(i,51)*.97,q=sp(t),s=mix(.22,.72,ss(0,.6,t)),a=(hash(i,52)-.5)*2.2;
    add(['barn','fern','star','anem','frill','tubes'][i%6],q[0]+S(a)*s*.95,q[1]+C(a)*s*.95,q[2],.5+hash(i,53)*.6,['#d8cfb8','#8fb04c','#ffb14d','#ff8fc0','#b58cff','#e8503c'][i%6],new T.Vector3(S(a),C(a),0))
  }
  for(let i=0;i<80;i++){
    const z=-19+hash(i,61)*36,x=(i%2?1:-1)*(2+hash(i,62)*8);
    add(['fern','kelp','clam','anem','tubes','frill','sea5','barrel'][i%8],x,g(x,z)-.04,z,[1.2,.7,.9,1,1,1.1,1.2,.8][i%8]*(.7+hash(i,63)*.6),['#9ac05a','#8a9c3c','#e0cda8','#ff8fc0','#e8503c','#b58cff','#ff8a4d','#c77a5a'][i%8])
  }
  k.fine(()=>{for(let i=0;i<8;i++){const q=sp(.5+i*.06);vine(k,q[0]+(i%2?.4:-.4),q[1]-.5,q[2]+.5,.8+hash(i,2)*1.4)}});for(let i=0;i<5;i++){const q=sp(.35+i*.14);fan(k,q[0],q[1]+.4,q[2],i,.75,c[i])}},
 finds:[{at:[1,2.7,11.4],up:2,name:'Good morning card',txt:'"Good morning, Grandfather." Signed by eleven people, one child, and what looks like a paw print.'},{at:[-1.2,.7,0],sand:1,name:'Whale song reel',txt:'A tape loop marked: play near the ring. He sings the same note.'},{at:BONESPOT(-113.9,.8,-550.2),sand:1,name:'A page from the logbook',txt:'We were sent to measure the bones, eleven of us and one child. By the second week everybody said good morning to him. By the third we stopped measuring. Something in the big one is still keeping time.'}]};

/* ---------- Putting them in the world ----------
   ctx: {scene, H, Kit, TYPES, BK, build, bakeKit}. Returns placed sites shaped like buildings ({t,x,z,y,r,g}),
   so the game's own swim-through test (solidMap/solidAt) works on them. */
const sites=[],items=[];
function install(ctx,ids=Object.keys(L)){const{scene,H,Kit,TYPES,BK,build,bakeKit,wet,std,U}=ctx;small=!!ctx.small;
  const SG={},mats={},plant=w=>mats[w]||(mats[w]=wet?wet(std({side:T.DoubleSide,envMapIntensity:.35}),w?{sway:w}:{}):null),geoOf=id=>{
    if(!SG[id]){const k=new Kit;SP[id].mk(k);SG[id]=k.geo();SG[id].computeBoundingSphere()}
    return SG[id]
  };
  for(const id of ids){const d=L[id],[x,z]=d.at,ry=d.ry||0,c=C(ry),s=S(ry),y=H(x,z),g=(a,b)=>H(x+a*c+b*s,z-a*s+b*c)-y,k=new Kit,crop={};
  const add=(kind,X,Y,Z,s=1,c='#ffffff',n=null,wall=0)=>{
    if(small&&hash(X*3.1,Z*7.7)<.45)return;
    const o=new T.Matrix4,q=new T.Quaternion;
    if(wall){
      q.setFromAxisAngle(new T.Vector3(0,1,0),Math.atan2(n.x,n.z))
    }else{
      if(n)q.setFromUnitVectors(new T.Vector3(0,1,0),n);
      q.multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),hash(X,Z)*TAU))
    }
    o.compose(new T.Vector3(X,Y,Z),q,new T.Vector3(s,s,s));
    (crop[kind]||(crop[kind]=[])).push([k.o.clone().multiply(o),col(c).offsetHSL((hash(Z,X)-.5)*.05,0,(hash(X+1,Z)-.5)*.12)])
  };
  d.mk(k,g,add);
  const base=d.Y||0;
    Object.defineProperty(TYPES,id,{value:{...d,place:1},configurable:true}); // hidden from the build menu, but TYPES[id] works
    const B=BK[id]=bakeKit(k),o=build(B),an=[];
    B.d=[];
    for(const e of d.dyn||[]){const k=new Kit;e.mk(k);const m=build(bakeKit(k),false),G=new T.Group;G.add(m);m.position.set(...e.at);if(e.base)G.position.y=base;e.an(m,0);o.add(G);an.push([m,e.an])}
    if(wet)for(const id in crop){
      const L=crop[id],im=new T.InstancedMesh(geoOf(id),plant(SP[id].sway),L.length);
      L.forEach((e,i)=>{im.setMatrixAt(i,e[0]);im.setColorAt(i,e[1])});
      im.receiveShadow=true;
      im.computeBoundingSphere();
      im.userData.live=1;
      o.add(im)
    }
    if(d.fx&&U)d.fx(o,{U,g});
    o.position.set(x,y,z);o.rotation.y=ry;scene.add(o);const b={t:id,x,z,y,r:ry,g:o,an,seen:false};sites.push(b);
    d.finds.forEach((q,i)=>{
      const k=new Kit;
      q.mk?q.mk(k):canister(k,[P.TEA,P.COR,P.YEL][i%3]);
      const m=build(bakeKit(k),false),[a,h,e]=q.at,wy=y+(q.sand?g(a,e):q.base?base:0)+h;
      m.position.set(x+a*c+e*s,wy,z-a*s+e*c);
      scene.add(m);
      if(q.lie)m.quaternion.setFromRotationMatrix(q.lie());
      items.push({id:id+(q.n??i),log:q.log,loose:q.loose,site:b,m,y:wy,still:q.still,name:q.name,txt:q.txt,got:false})
    })}
  return sites}
/* call each frame while swimming. p = player position. Returns what just happened: {place:site} or {find:item} or null */
const SHOW=230; // farther than this the water hides a place completely, so it isn't drawn at all
function tick(p,t,near=95){let ev=null;
for(const b of sites){
  const d=Math.hypot(b.x-p.x,b.z-p.z),far=d-L[b.t].r;
  if(!(b.g.visible=far<SHOW))continue;
  for(const o of b.g.children){if(o.userData.fine)o.visible=far<(small?14:26);else if(o.userData.live)o.visible=far<(small?22:48)}
  b.g.traverse(o=>{if(o.userData.fine)o.visible=far<(small?14:26)});
  if(far<near)for(const[m,f]of b.an)f(m,t);
  if(!b.seen&&far<2&&p.y<b.y+L[b.t].h+4&&!(b.t=="atlantis"&&ATLANTIS.hid)){b.seen=true;ev={place:b}}
}
  // Outpost 7 has nothing to take before the tutorial sends you there, its notes included (js/loot.js does the same)
  const early=G.craft&&!G.dev&&!GUIDE.reached('ruins');
  for(const q of items){
    if(q.got||!(q.m.visible=q.site.g.visible&&!(early&&q.site.t=='outpost')))continue;/* on a table in the dry it lies still */
    if(!q.still){q.m.position.y=q.y+S(t*1.6+q.y)*.08;q.m.rotation.y=t*.7}
    if(q.m.position.distanceTo(p)<(q.log?2.7:1.9)){/* a story in parts is read in order: whichever book you reach first is part one */
      const a=q.log&&!q.loose&&items.filter(o=>o.site==q.site&&o.log<q.log&&!o.loose&&!o.got).sort((a,b)=>a.log-b.log)[0],w=a||q;
      if(a)[a.m,a.y,q.m,q.y]=[q.m,q.y,a.m,a.y];
      w.got=true;
      w.m.visible=false;
      ev=ev||{find:w}
    }
  }
  return ev}
// 0 where a floor or cave should have no grass, 1 elsewhere
const bare=(x,z)=>{
  let v=1;
  for(const b of sites){const f=L[b.t].bare;if(!f)continue;const dx=x-b.x,dz=z-b.z;if(Math.abs(dx)+Math.abs(dz)>50)continue;const c=C(b.r),s=S(b.r);v*=cl(f(dx*c-dz*s,dx*s+dz*c),0,1)}
  return v
};
return{list:L,painted:PAINTEDSPOT,boneyard:BONESPOT,skull,bare,species:SP,starfish,sites,items,install,tick,carve,n3,dump:()=>({seen:sites.filter(b=>b.seen).map(b=>b.t),got:items.filter(q=>q.got).map(q=>q.id)}),load(d){
  if(!d)return;
  sites.forEach(b=>b.seen=(d.seen||[]).includes(b.t));
  items.forEach(q=>{q.got=(d.got||[]).includes(q.id);q.m.visible=!q.got})
}};
})();
