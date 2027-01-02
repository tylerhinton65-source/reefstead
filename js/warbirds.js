/* Steel things from the war: tools to shape them, planes, deck guns, bombs, and the small submarine beside the carrier.
   Load after places.js, before carrier.js. One global: WARBIRDS. js/carrier.js puts everything in its place.
   WARBIRDS.use(kit,small)  every shape after this goes into that Kit. small: fewer corners, for phones
   Surface kinds, drawn by game/atlantis.js: 54 painted steel plates with rivets, 55 bare rusty metal, 56 dark glass,
   57 the hull's dazzle paint, 50 deck planks, 47 anything plain (rubber, cloth, paper). uv is in metres. */
const WARBIRDS=(()=>{
const T=THREE,PI=Math.PI,TAU=PI*2,S=Math.sin,C=Math.cos,{hash,Kit}=MODELS,{n3}=PLACES;
const mix=(a,b,t)=>a+(b-a)*t,cl=(v,a,b)=>v<a?a:v>b?b:v,ss=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const NAVY='#34506b',SKYB='#93a7ad',GUN='#4b555b',GREY='#7f8d93',PALE='#a9b5b6',RUST='#7a4a30',DARK='#23282c',RUBBER='#1f2224',BRASS='#b08a45',WHITE='#d4d9d4',YELLOW='#c79a35',RED='#99423a',OLIVE='#5d6349',CANVAS='#8d8a70';
let k=null,small=false;
const use=(kit,s)=>{k=kit;small=!!s};
const seg=n=>small?Math.max(5,Math.round(n*.55)):n;

/* ---------- tools ---------- */
const geom=(p,u,i,n)=>{
  const g=new T.BufferGeometry;
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(u,2));
  g.setIndex(i);
  if(n)g.setAttribute('normal',new T.Float32BufferAttribute(n,3));else g.computeVertexNormals();
  return g
};
const tilt=(x,y,z,rx,ry,rz,f)=>{const o=k.o;k.o=o.clone().multiply(k.m(x,y,z,rx,ry,rz));f();k.o=o};
const by=(m,f)=>{const o=k.o;k.o=o.clone().multiply(m);f();k.o=o};
const put=(g,c,kd=54,x=0,y=0,z=0,rx=0,ry=0,rz=0,gl=0)=>k.add(g,c,gl,k.m(x,y,z,rx,ry,rz),kd);
// a box whose plates and rivets are measured in metres
function box(w,h,d,x,y,z,c=GREY,o={}){
  const g=new T.BoxGeometry(w,h,d),p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv,off=hash(x*1.3+y,z*2.1)*3;
  for(let i=0;i<p.count;i++){
    const X=p.getX(i),Y=p.getY(i),Z=p.getZ(i);
    Math.abs(n.getX(i))>.5?u.setXY(i,Z+off,Y):Math.abs(n.getY(i))>.5?u.setXY(i,X+off,Z):u.setXY(i,X+off,Y)
  }
  return k.add(g,c,o.gl||0,k.m(x,y,z,o.rx||0,o.ry||0,o.rz||0),o.kd??54)
}
// how much a closed shape holds: below 0 its faces look inward, and it would be drawn inside out
const holds=(p,ix)=>{
  let v=0,x=0,y=0,z=0;const n=p.length/3;
  for(let i=0;i<p.length;i+=3){x+=p[i]/n;y+=p[i+1]/n;z+=p[i+2]/n}
  for(let i=0;i<ix.length;i+=3){
    const a=ix[i]*3,b=ix[i+1]*3,c=ix[i+2]*3,X=p[a]-x,Y=p[a+1]-y,Z=p[a+2]-z,bx=p[b]-x,by=p[b+1]-y,bz=p[b+2]-z,cx=p[c]-x,cy=p[c+1]-y,cz=p[c+2]-z;
    v+=X*(by*cz-bz*cy)+Y*(bz*cx-bx*cz)+Z*(bx*cy-by*cx)
  }
  return v
};
// a shape turned on a wheel. The points may run either way: the outside always ends up outside
const lathe=(p,n=16)=>{
  let v=0;
  for(let i=1;i<p.length;i++)v+=(p[i][1]-p[i-1][1])*(p[i][0]**2+p[i][0]*p[i-1][0]+p[i-1][0]**2);
  if(v<0)p=[...p].reverse();
  const g=new T.LatheGeometry(p.map(q=>new T.Vector2(q[0],q[1])),seg(n)),u=g.attributes.uv,q=g.attributes.position,R=Math.max(...p.map(e=>e[0]));
  for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*TAU*R,q.getY(i));
  return g
};
const ball=(r,n=12)=>new T.SphereGeometry(r,seg(n),Math.max(5,seg(n*.6)));
const ring=(R,r,n=24,a=TAU)=>new T.TorusGeometry(R,r,small?4:6,seg(n),a);
const disc=(r,h,n=16)=>new T.CylinderGeometry(r,r,h,seg(n));
const pole=(a,b,r0,r1=r0,c=GUN,n=8,kd=55,gl=0)=>{
  const A=new T.Vector3(...a),d=new T.Vector3(...b).sub(A),L=d.length(),g=new T.CylinderGeometry(r1,r0,L,seg(n),1),u=g.attributes.uv;
  for(let i=0;i<u.count;i++)u.setXY(i,u.getY(i)*L,u.getX(i)*TAU*r0);
  return k.add(g,c,gl,new T.Matrix4().compose(A.addScaledVector(d,.5),new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize()),new T.Vector3(1,1,1)),kd)
};
const pipe=(pts,r,c=GUN,kd=55,n=8)=>{
  const cv=new T.CatmullRomCurve3(pts.map(q=>new T.Vector3(...q)),false,'centripetal'),g=new T.TubeGeometry(cv,Math.max(3,pts.length*(small?3:6)),r,seg(n)),u=g.attributes.uv,L=cv.getLength();
  for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*L,u.getY(i)*TAU*r);
  return k.add(g,c,0,null,kd)
};
const wire=(a,b,r=.03,sag=0,c=GUN)=>{
  if(!sag)return pole(a,b,r,r,c,4,47);
  let q=a;const n=small?4:10;
  for(let i=1;i<=n;i++){const t=i/n,e=[mix(a[0],b[0],t),mix(a[1],b[1],t)-sag*4*t*(1-t),mix(a[2],b[2],t)];pole(q,e,r,r,c,4,47);q=e}
};
// a rail along points: posts, a top bar and a middle one
function rail(pts,h=1.05,c=GREY,step=1.8){
  for(let i=0;i<pts.length-1;i++){
    const a=pts[i],b=pts[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]),n=Math.max(1,Math.round(L/(small?step*2:step)));
    for(const e of small?[h]:[h,h*.55])pole([a[0],a[1]+e,a[2]],[b[0],b[1]+e,b[2]],.03,.03,c,5);
    for(let j=0;j<=n;j++){const t=j/n,q=[0,1,2].map(m=>mix(a[m],b[m],t));pole(q,[q[0],q[1]+h,q[2]],.035,.035,c,5)}
  }
}
// a smooth skin through rings of points. rings[i][j]=[x,y,z], all with the same number of points; closed all the way round.
// It is seen from outside, whichever way the rings run; o.in: seen from inside
function loft(rings,c,kd=54,o={}){
  const p=[],u=[],ix=[],m=rings[0].length,q=o.uv||1;let run=0;
  rings.forEach((r,i)=>{
    if(i)run+=Math.hypot(r[0][0]-rings[i-1][0][0],r[0][1]-rings[i-1][0][1],r[0][2]-rings[i-1][0][2]);
    let a=0;
    for(let j=0;j<=m;j++){const e=r[j%m];if(j){const f=r[(j-1)%m];a+=Math.hypot(e[0]-f[0],e[1]-f[1],e[2]-f[2])}p.push(...e);u.push(run*q,a*q)}
  });
  for(let i=0;i<rings.length-1;i++)for(let j=0;j<m;j++){const a=i*(m+1)+j,b=a+m+1;ix.push(a,a+1,b,a+1,b+1,b)}
  if(holds(p,ix)<0!=!!o.in)for(let i=0;i<ix.length;i+=3){const a=ix[i];ix[i]=ix[i+1];ix[i+1]=a}
  const g=geom(p,u,ix),n=g.attributes.normal,v=new T.Vector3;
  for(let i=0;i<rings.length;i++){const a=i*(m+1),b=a+m;v.set(n.getX(a)+n.getX(b),n.getY(a)+n.getY(b),n.getZ(a)+n.getZ(b)).normalize();n.setXYZ(a,v.x,v.y,v.z);n.setXYZ(b,v.x,v.y,v.z)}
  return k.add(g,c,o.gl||0,null,kd)
}
// a wing, fin or blade: a list of [distance along x, chord, front edge z, thickness, y]
function foil(L,c,o={}){
  const n=small?6:9,ringOf=([x,ch,z,t,y=0])=>{
    const r=[],f=q=>t*2.6*(.2969*Math.sqrt(q)-.126*q-.3516*q*q+.2843*q**3-.1036*q**4)*1.95;
    for(let i=0;i<=n;i++){const q=(1-C(i/n*PI))/2;r.push([x,y+f(q)*ch,z-q*ch])}
    for(let i=n-1;i>0;i--){const q=(1-C(i/n*PI))/2;r.push([x,y-f(q)*ch*.8,z-q*ch])}
    return r
  };
  // closed at both ends, so a folded or torn wing is never hollow
  const end=(a,d)=>[a[0]+d,a[1]*.02,a[2]-a[1]*.3,a[3]*.02,a[4]||0],a=L[L.length-1],d=.02*Math.sign(a[0]-L[0][0]);
  return loft([end(L[0],-d),...L,end(a,d)].map(ringOf),c,o.kd??54,{uv:o.uv??2.6})
}
/* a sheet of steel over two lists of lines, with holes. at(u,v,in) gives the spot, that far in from the outside.
   o.cut(u,v): a clean hole, whole squares. o.f(u,v): above 0 is torn away, with a ragged edge that is bent by o.curl metres.
   o.t: how thick it is; o.c and o.ci: colour outside and inside. Without ci there is no inside. The edges of clean holes show how thick it is */
function sheet(U,V,at,o={}){
  const F=o.f||(()=>-1),t=o.t??.12,q0=new T.Vector3,q1=new T.Vector3,q2=new T.Vector3;
  const P=(u,v,off)=>{const q=o.curl?F(u,v):-1;return at(u,v,off+(q>-.4?o.curl*ss(-.4,.05,q)*(n3(u*.8,v*.8,7)*2.4-.7):0))};
  const um=(U[0]+U[U.length-1])/2,vm=(V[0]+V[V.length-1])/2;
  const N=(u,v,s)=>{
    const e=.04,a=P(u,v,0);
    const uu=u+(u<um?e:-e),vv=v+(v<vm?e:-e);
    q0.fromArray(P(uu,v,0)).sub(q2.fromArray(a)).multiplyScalar(u<um?1:-1);
    q1.fromArray(P(u,vv,0)).sub(q2).multiplyScalar(v<vm?1:-1);
    const n=q0.clone().cross(q1);
    return n.lengthSq()<1e-14?n.set(0,1,0):n.normalize().multiplyScalar(s)
  };
  // which way is out
  const a=at(um,vm,0),b=at(um,vm,.2),w=N(um,vm,1),sg=w.x*(a[0]-b[0])+w.y*(a[1]-b[1])+w.z*(a[2]-b[2])>=0?1:-1;
  const uvOf=o.uv||((u,v)=>[u,v]),rim=[];
  for(const inner of o.ci?[0,1]:[0]){
    const p=[],n=[],uv=[],ix=[],seen=new Map,side=inner?-sg:sg;
    const vert=(u,v,key)=>{
      if(key!=null&&seen.has(key))return seen.get(key);
      const i=p.length/3,m=N(u,v,side);
      p.push(...P(u,v,inner?t:0));n.push(m.x,m.y,m.z);uv.push(...uvOf(u,v));
      if(key!=null)seen.set(key,i);
      return i
    };
    const tri=(a,b,c)=>side>0?ix.push(a,b,c):ix.push(a,c,b);
    for(let i=0;i<U.length-1;i++)for(let j=0;j<V.length-1;j++){
      if(o.cut&&o.cut((U[i]+U[i+1])/2,(V[j]+V[j+1])/2))continue;
      const K=[[i,j],[i+1,j],[i+1,j+1],[i,j+1]].map(([a,b])=>[U[a],V[b],F(U[a],V[b]),a*4096+b]);
      const gone=K.filter(q=>q[2]>0).length;
      if(gone==4)continue;
      const L=[],E=[];
      K.forEach((q,m)=>{
        const e=K[(m+1)%4];
        if(q[2]<=0)L.push(vert(q[0],q[1],q[3]));
        if(q[2]>0!=e[2]>0){const s=q[2]/(q[2]-e[2]),x=[mix(q[0],e[0],s),mix(q[1],e[1],s)];L.push(vert(...x));E.push(x)}
      });
      for(let m=1;m<L.length-1;m++)tri(L[0],L[m],L[m+1]);
      if(!inner&&E.length==2)rim.push(E)
    }
    if(ix.length)k.add(geom(p,uv,ix,n),inner?o.ci:o.c,0,null,inner?o.kdi??54:o.kd??54)
  }
  const edges=(L,c,kd)=>{
    if(!L.length)return;
    const p=[],uv=[],ix=[];
    for(const[a,b]of L)for(const[c,d]of[[a,b],[b,a]]){const i=p.length/3;p.push(...P(...c,0),...P(...d,0),...P(...d,t),...P(...c,t));uv.push(0,0,1,0,1,t,0,t);ix.push(i,i+1,i+2,i,i+2,i+3)}
    k.add(geom(p,uv,ix),c,0,null,kd)
  };
  edges(rim,RUST,55);
  if(o.cut&&o.ci){
    const L=[],cut=(i,j)=>i>=0&&j>=0&&i<U.length-1&&j<V.length-1&&o.cut((U[i]+U[i+1])/2,(V[j]+V[j+1])/2),whole=(a,b)=>F(...a)<=0&&F(...b)<=0;
    for(let i=0;i<U.length-1;i++)for(let j=0;j<V.length-1;j++){
      if(cut(i,j))continue;
      const q=(a,b)=>whole(a,b)&&L.push([a,b]);
      if(cut(i-1,j))q([U[i],V[j]],[U[i],V[j+1]]);
      if(cut(i+1,j))q([U[i+1],V[j]],[U[i+1],V[j+1]]);
      if(cut(i,j-1))q([U[i],V[j]],[U[i+1],V[j]]);
      if(cut(i,j+1))q([U[i],V[j+1]],[U[i+1],V[j+1]])
    }
    edges(L,o.ci,54)
  }
}
const lines=(a,b,st)=>{const n=Math.max(1,Math.round((b-a)/st));return Array.from({length:n+1},(_,i)=>mix(a,b,i/n))};

/* ---------- planes ----------
   They point along +z; y 0 is the middle of the body and z 0 is by the wings. o:
   big      a three-seat bomber with a long glasshouse, not a fighter
   fold     wings folded back along the body, as in the hangar
   l, r     0: that wing is gone. gear 0: wheels up. prop: 'bent' or 0. stand: lifted onto its wheels, tail down
   c        the paint on top
   star     from when the badge was a star: does nothing any more */
// what is painted on a plane: a round badge in the style of the Allies, but made up, so it is no real country's (Tyler, Jan 2 2027:
// "yes made up badge for the planes is great"). Navy blue, a cream ring, and a cream anchor
function badge(x,y,z,rx,ry,rz,r){
  // painted steel like the rest, so weed takes to it no more than to the wing, but with no seams or rivets across it
  const CREAM='#eadfbd',n=small?20:40,flat=(g,c,l)=>{const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,.8,.62);put(g,c,54,0,0,l,0,0,0,.08)};
  const hoop=(a,b,y=0,p=0,l=TAU)=>new T.RingGeometry(a*r,b*r,Math.ceil(n*l/TAU)+2,1,p,l).translate(0,y*r,0),bar=(w,h,X,Y)=>new T.PlaneGeometry(w*r,h*r).translate(X*r,Y*r,0);
  // each layer stands a centimetre over the last one, or they flicker from far off
  tilt(x,y,z,rx,ry,rz,()=>{
    flat(disc(r,.012,n).rotateX(PI/2),CREAM,0);
    flat(new T.CircleGeometry(r*.93,n),'#1f3f66',.016);
    flat(hoop(.68,.76),CREAM,.027);
    flat(hoop(.055,.115,.44),CREAM,.027);flat(bar(.1,.86,0,-.05),CREAM,.027);flat(bar(.44,.085,0,.24),CREAM,.027);
    flat(hoop(.37,.47,-.06,PI*1.08,PI*.84),CREAM,.027);
    for(const s of[-1,1]){const f=new T.Shape([[.3,-.1],[.55,-.2],[.47,.08]].map(q=>new T.Vector2(s*q[0]*r,q[1]*r)));flat(new T.ShapeGeometry(f),CREAM,.038)}
  })
}
function propeller(z,R,o){
  put(lathe([[0,.42],[.1,.38],[.17,.22],[.2,0],[.2,-.18],[0,-.18]],14),GUN,55,0,0,z,PI/2);
  for(let i=0;i<3;i++)tilt(0,0,z,0,0,i/3*TAU+(o.turn||.4),()=>{
    const bent=o.prop=='bent'&&i!=1?1:0,L=[];
    for(let j=0;j<=7;j++){
      const t=j/7,x=.15+t*(R-.15),w=mix(.1,.36,ss(0,.35,t))*(t>.85?1-ss(.85,1.04,t)*.7:1),a=mix(1.1,.35,t),zz=-bent*1.1*t*t*t,r=[];
      for(let e=0;e<8;e++){const q=e/8*TAU,X=C(q)*w/2*1.4,Y=S(q)*mix(.075,.018,t);r.push([X*C(a)-Y*S(a),x*(1-bent*.12*t),zz+X*S(a)+Y*C(a)])}
      L.push(r)
    }
    loft(L,(x,y)=>new T.Color(y>R*.88?YELLOW:DARK),47)
  })
}
function wheel(x,y,z,r,w,ry=0){
  tilt(x,y,z,0,ry,PI/2,()=>{
    put(lathe([[r*.55,-w/2],[r*.86,-w/2],[r,-w*.28],[r,w*.28],[r*.86,w/2],[r*.55,w/2]],22),RUBBER,47);
    put(lathe([[0,-w*.3],[r*.3,-w*.42],[r*.56,-w*.3],[r*.56,w*.3],[r*.3,w*.42],[0,w*.3]],16),PALE,55)
  })
}
// a round engine whose back is at z n0: a cowling and two rings of cylinders. A: top colour, D: below
function radial(n0,R,A,D=A,l=1){
  const tmp=new T.Color;
  put(lathe([[R*.96,-.05],[R*1.03,.2*l],[R*1.03,l],[R*.98,1.45*l],[R*.86,1.72*l],[R*.78,1.76*l],[R*.72,1.7*l],[R*.74,1.3*l],[R*.9,.9*l],[R*.9,.1]],26),(x,y,z)=>tmp.copy(D).lerp(A,ss(.35,-.15,z)),54,0,0,n0,PI/2);
  put(disc(R*.9,.05,20),DARK,55,0,0,n0+.5*l,PI/2);
  put(lathe([[0,.62],[.16,.6],[.2,.4],[.32,.3],[.36,-.2],[0,-.2]],14),GREY,55,0,0,n0+l,PI/2);
  for(let r=0;r<(small?1:2);r++)for(let i=0;i<9;i++){
    const a=(i+r*.5)/9*TAU;
    tilt(0,0,n0+1.12*l-r*.3,0,0,a,()=>{
      put(disc(.13,R*.49,9),DARK,55,0,R*.555,0);
      for(let j=0;j<(small?2:5);j++)put(disc(.17,.022,9),GREY,55,0,R*(.38+j*.09),0)
    })
  }
}
function plane(o={}){
  const B=o.big?1:0,q=B?1.22:1,top=o.c||NAVY,A=new T.Color(top),D=new T.Color(SKYB),tmp=new T.Color;
  const skin=(x,y,z)=>tmp.copy(D).lerp(A,ss(-.5,-.05,y+.18*n3(x*2,y*2,z*2))).multiplyScalar(.85+.3*n3(x*1.3,y*1.3,z*1.3));
  // body: [z, half width, top, bottom, how square]
  const F=B?[[1.75,.92,.92,-1],[1.2,.93,.94,-1.12],[0,.92,.96,-1.24],[-1.4,.86,.98,-1.22],[-2.6,.76,1,-1.05],[-3.6,.62,.92,-.72],[-4.8,.42,.72,-.36],[-6,.24,.55,-.1],[-6.8,.06,.4,.1]]
    :[[1.55,.86,.86,-.92],[1,.86,.9,-1],[.2,.83,.95,-1.04],[-.8,.78,1.02,-.98],[-1.8,.67,.98,-.8],[-3,.5,.8,-.5],[-4.3,.3,.58,-.2],[-5.3,.16,.46,.02],[-5.9,.05,.36,.16]];
  const m=small?12:22,rg=([z,w,t,b])=>Array.from({length:m},(_,i)=>{const a=i/m*TAU,s=S(a),c=C(a),g=.88;return[Math.sign(s)*Math.abs(s)**g*w,(t+b)/2+Math.sign(c)*Math.abs(c)**g*(t-b)/2,z]});
  loft(F.map(rg),skin,54,{uv:2.6});
  const n0=B?1.75:1.55,R=B?.98:.9,cz=n0+1.75;
  radial(n0,R,A,D);
  if(o.prop!==0)propeller(cz+.1,B?2:1.95,o);
  // the glasshouse, with its frames
  const gz=B?[[.95,.38,.98],[.35,.52,1.62],[-.6,.52,1.72],[-1.6,.5,1.72],[-2.5,.46,1.58],[-3.4,.3,1.22]]:[[.75,.34,.94],[.25,.44,1.44],[-.5,.46,1.56],[-1.15,.42,1.45],[-1.75,.26,1.06]];
  const gr=([z,w,t])=>{const y=.78;return Array.from({length:12},(_,i)=>{const a=i/12*TAU;return[S(a)*w,y+Math.max(-.12,C(a))*(t-y),z]})};
  if(!o.open){
    loft([[gz[0][0]+.12,.2,.84],...gz,[gz[gz.length-1][0]-.12,.18,.9]].map(gr),'#16323c',56);
    for(const e of gz)pipe(gr(e).filter(v=>v[1]>.76).sort((a,b)=>a[0]-b[0]),.022,top,54,4);
    for(const s of[-1,0,1])pipe(gz.map(e=>[s*e[1]*.8,s?.78+(e[2]-.78)*.6:e[2],e[0]]),.018,top,54,4)
  }else{ // open to the sea: a seat, a headrest and the windscreen
    put(new T.CylinderGeometry(.46,.44,.1,seg(16)),DARK,47,0,.93,-.3,0,0,0);put(ring(.47,.045,26),top,54,0,.975,-.3,PI/2);
    box(.5,.7,.1,0,1.1,-.72,OLIVE,{kd:47,rx:-.12});
    pipe([[-.42,.8,.35],[-.34,1.35,.2],[0,1.5,.15],[.34,1.35,.2],[.42,.8,.35]],.025,top,54,5);
    put(new T.PlaneGeometry(.7,.55),'#16323c',56,0,1.12,.33,-.35)
  }
  // wings: a short middle piece, and outer ones that can fold
  const ch=B?3.2:2.75,X0=.55,X1=B?2.9:2.2,X2=B?8.2:6.5,wy=B?-.55:-.62,zf=B?1.35:1.15;
  for(const s of[-1,1]){
    const on=s>0?o.l:o.r;
    if(on===0){for(let i=0;i<4;i++)pole([s*.7,wy+.05,zf-.5-i*.55],[s*(1.1+hash(i,s)*.7),wy+(hash(s,i)-.5)*.3,zf-.55-i*.55],.05,.02,RUST,5);continue}
    const wing=(x)=>[x,mix(ch,ch*.5,ss(X1,X2,x)*.9+(x>X1?.1*(x-X1)/(X2-X1):0)),mix(zf,zf-.55,cl((x-X1)/(X2-X1),0,1)),mix(.15,.09,x/X2)];
    const mir=L=>L.map(([x,c,z,t,y=0])=>[s*x,c,z,t,y]);
    const under=(x,y,z)=>tmp.copy(D).lerp(A,ss(-.03,.03,y)).multiplyScalar(.85+.3*n3(x*1.1,3,z*1.1));
    tilt(0,wy,0,0,0,0,()=>foil(mir([X0,mix(X0,X1,.5),X1].map(wing)),under));
    const outer=()=>{
      const xs=small?[0,.5,.9,1]:[0,.25,.5,.75,.9,.97,1];
      foil(mir(xs.map(t=>{const w=wing(mix(X1,X2,t));w[0]-=X1;if(t>.8){const e=Math.sqrt(1-((t-.8)/.23)**2);w[2]-=w[1]*(1-e)*.4;w[1]*=e}return w})),under);
      const mid=(X2-X1)*.62;
      badge(s*mid,.17,zf-1.35,-PI/2,0,0,B?.75:.62);
      if(!small)badge(s*mid,-.16,zf-1.35,PI/2,0,0,B?.75:.62);
      if(!B)for(let i=0;i<3;i++)pole([s*(.35+i*.24),0,zf-.3],[s*(.35+i*.24),0,zf+.35-i*.09],.035,.035,DARK,6);
      // a line where the flaps begin
      box((X2-X1)*.8,.02,.03,s*(X2-X1)*.44,.075,zf-ch*.62,DARK,{kd:47,ry:s*.03})
    };
    if(o.fold)tilt(s*X1,wy+.1,zf-1.1,0,s*(PI/2-.07),0,()=>tilt(0,0,0,-PI/2+.12,0,0,()=>tilt(0,0,.2,0,0,0,outer)));
    else tilt(s*X1,wy,0,0,0,s*(.11+(on||0)),outer)
  }
  // tail
  const tz=B?-5.15:-4.45,ts=B?3:2.45;
  for(const s of[-1,1])tilt(0,.36,0,0,0,0,()=>foil([[s*.08,1.7*q,tz+.35,.1],[s*ts*.75,1.25*q,tz,.09],[s*ts*.95,.8*q,tz-.25,.08],[s*ts,.35*q,tz-.5,.06]],skin));
  tilt(0,.3,0,0,0,PI/2,()=>foil([[.1,2*q,tz+.45,.09],[1.05*q,1.55*q,tz-.05,.09],[1.55*q,1.05*q,tz-.4,.08],[1.75*q,.45*q,tz-.8,.06]],top));
  badge(.72*(B?.9:.86),.15,-2.35,0,PI/2-.14,0,.42);badge(-.72*(B?.9:.86),.15,-2.35,0,-PI/2+.14,0,.42);
  // wheels, a tail wheel and the hook that caught the wire
  const gy=B?-2.3:-2.05;
  if(o.gear!==0){
    for(const s of[-1,1]){
      const x=s*(B?1.9:1.75);
      pole([x,wy,.75],[x,gy+.1,1.05],.075,.06,PALE,8);
      pole([x,wy,-.1],[x,gy+.55,.95],.04,.04,PALE,6);
      wheel(x+s*.16,gy,1.05,.42,.24);
      box(.03,1,.55,x+s*.32,gy+.75,1,SKYB)
    }
    pole([0,-.1,F[7][0]+.4],[0,-.62,F[7][0]+.1],.045,.045,PALE,6);
    wheel(0,-.68,F[7][0]+.05,.16,.12)
  }
  pole([0,-.05,F[7][0]+.5],[0,-.42,F[7][0]-.9],.03,.03,DARK,5);
  if(!small&&!o.open)pole([.2,1.2,B?-2:-1.6],[.2,2.2,B?-2:-1.6],.02,.01,DARK,4)
}
// on its own wheels on a deck at y 0, tail down
// how high her middle is, and how far she leans back, with both big wheels and the tail wheel on the deck
const stance=(o={})=>{
  const gy=o.big?-2.3:-2.05,L=1.05-(o.big?-5.95:-5.25),t=Math.atan2(-.68-gy,L)+Math.asin(.26/Math.hypot(gy+.68,L));
  return[.42-gy*C(t)-1.05*S(t),-t]
};
const stands=(o={})=>{const[h,a]=stance(o);tilt(0,h,0,a,0,0,()=>plane(o))};
/* a flying boat: a big slow plane with a ship for a body, which looked for people in the water. y 0 is the middle of her body.
   Her side is torn open behind the wing, so you can swim in and sit in front */
const FB=[[9,.12,.35,-.1],[8.6,.62,.85,-.62],[7.6,1.05,1.25,-1.15],[6,1.32,1.5,-1.5],[3,1.42,1.62,-1.72],[0,1.42,1.66,-1.7],[-2.4,1.36,1.62,-1.5],[-5,1.12,1.5,-1.02],[-8,.72,1.35,-.35],[-10.6,.4,1.25,.2],[-11.6,.1,1.05,.6]];
const fbAt=z=>{let i=0;while(i<FB.length-2&&z<FB[i+1][0])i++;const a=FB[i],b=FB[i+1],t=cl((z-a[0])/(b[0]-a[0]),0,1);return[mix(a[1],b[1],t),mix(a[2],b[2],t),mix(a[3],b[3],t)]};
const fbGone=(z,a)=>1-Math.hypot((z+3.9)/2.2,(a-1.45)/.95)+jagS(a,z)*.35;
const FBTOP='#4d6472',FBLOW='#aebcc0';
function flyingBoat(){
  const lo=new T.Color(FBLOW),hi=new T.Color(FBTOP),tmp=new T.Color,skin=(x,y,z)=>tmp.copy(lo).lerp(hi,ss(-.25,.25,y+.2*n3(x*2,y*2,z*2))).multiplyScalar(.82+.34*n3(x*1.1,y*1.1,z*1.1));
  const Z=[...lines(-11.6,-6.8,small?1.2:.6),...lines(-6.3,-1.4,small?.6:.3),...lines(-.9,9,small?1:.45)],A=lines(-PI,PI,PI/(small?12:22));
  sheet(Z,A,(z,a,off)=>{
    const[w,t,b]=fbAt(z),c=C(a),s=S(a),h=(t-b)/2,V=c<0?1-.16*Math.abs(s)*(1-Math.abs(s))*4*Math.min(1,w):1; // a keel like a boat's
    return[Math.sign(s)*Math.abs(s)**.8*Math.max(.02,w-off)*V,(t+b)/2+Math.sign(c)*Math.abs(c)**.85*Math.max(.02,h-off),z]
  },{f:fbGone,t:.09,curl:.7,c:skin,ci:'#7f9088',uv:(z,a)=>[z,a*1.5]});
  // the hard edge where water meets hull, and a line of small windows
  for(const s of[-1,1]){pipe(lines(-1.6,8.4,1.4).map(z=>{const[w,t,b]=fbAt(z);return[s*(w*.96+.03),(t+b)/2-(t-b)*.24,z]}),.06,FBLOW,54,5);
    for(const z of[1.6,3.1,-7.2]){const[w]=fbAt(z);tilt(s*(w-.01),.42,z,0,s*PI/2,0,()=>{put(ring(.24,.035,18),GUN,55);put(disc(.22,.05,16),'#16323c',56,0,0,0,PI/2)})}}
  // the pilots' glass, a round window in the nose, and a blister on the side that is still whole
  const gz=[[7.35,.5,1.24],[6.7,.86,1.78],[5.6,.98,2.12],[4.5,.86,1.9],[4,.5,1.62]],gr=([z,w,t])=>Array.from({length:12},(_,i)=>{const a=i/12*TAU;return[S(a)*w,1.1+Math.max(-.1,C(a))*(t-1.1),z]});
  loft(gz.map(gr),'#16323c',56);
  for(const e of gz)pipe(gr(e).filter(v=>v[1]>1.08).sort((a,b)=>a[0]-b[0]),.035,FBTOP,54,5);
  for(const s of[-1,0,1])pipe(gz.map(e=>[s*e[1]*.78,s?1.1+(e[2]-1.1)*.62:e[2],e[0]]),.03,FBTOP,54,5);
  put(ball(.5,18),'#16323c',56,0,.35,8.55);for(const a of[0,PI/2])put(ring(.505,.025,24),FBTOP,54,0,.35,8.55,0,a);
  put(ball(.82,20).scale(.62,.85,1.35),'#16323c',56,-1.05,.5,-3.9);for(const a of[-.5,0,.5])tilt(-1.05,.5,-3.9,a,0,0,()=>put(ring(.83,.03,26).scale(.63,1,1),FBTOP,54,0,0,0));
  // the wing stands on a pylon, over everything
  const wy=2.95,L=[[0,3.9,1.9,.16],[4,3.8,1.9,.16],[9,2.9,1.45,.13],[12.4,2.1,1.05,.1],[13.6,1.2,.7,.07]];
  loft([[1.62,1,2.1],[2.1,.72,1.9],[2.85,.8,2]].map(([y,w,d])=>Array.from({length:14},(_,i)=>{const a=i/14*TAU;return[S(a)*w*.7,y,.1+C(a)*d*.85]})),FBTOP,54);
  const wing=(L,s)=>foil(L.map(([x,c,z,t])=>[s*x,c,z,t]),(x,y,z)=>tmp.copy(lo).lerp(hi,ss(-.04,.04,y)).multiplyScalar(.85+.3*n3(x*.9,3,z*.9)));
  tilt(0,wy,0,0,0,0,()=>{
    wing(L,-1);wing([L[0],L[1],[6.1,3.4,1.7,.15]],1);
    for(let i=0;i<6;i++)pole([5.9,.05,1.3-i*.5],[6.6+hash(i,3)*.9,(hash(i,5)-.6)*.5,1.2-i*.5],.05,.02,RUST,5);
    badge(-9.4,.2,.1,-PI/2,0,0,.95);if(!small)badge(-9.4,-.2,.1,PI/2,0,0,.95);
    for(const x of[-11.6,-8,-4.5,2,4.6])box(.04,.1,.9,x,.12,-1.15,GUN)
  });
  // the outer half of the other wing hangs off, its tip in the sand
  tilt(6.7,2.35,-.2,0,-.16,-.5,()=>{wing([[0,3.4,1.7,.15],[2.6,2.9,1.45,.13],[6,2.1,1.05,.1],[7.1,1.2,.7,.07]],1);badge(3,.2,.1,-PI/2,0,0,.95)});
  for(const s of[-1,1]){
    for(const z of[.9,-1])pole([s*1.42,.27,z],[s*4.7,wy-.1,z*.9],.07,.07,FBLOW,8);
    // engines on the front of the wing, one with its propeller bent
    tilt(s*3,wy+.12,0,0,0,0,()=>{
      loft([[1.6,.82],[.4,.78],[-1,.5],[-2,.12]].map(([z,q])=>Array.from({length:14},(_,i)=>{const a=i/14*TAU;return[S(a)*q,C(a)*q,z]})),skin,54);
      radial(1.6,.86,hi,lo,.8);propeller(3.1,1.75,{prop:s>0?'bent':1,turn:s})
    })
  }
  // a float under the good wing
  tilt(-11.2,wy,.2,0,0,0,()=>{
    for(const z of[.4,-.6])pole([0,-.05,z],[.1,-1.6,z],.05,.05,FBLOW,6);
    loft([[1.7,.06],[1.2,.26],[.2,.36],[-1,.28],[-1.7,.05]].map(([z,q])=>Array.from({length:10},(_,i)=>{const a=i/10*TAU;return[.1+S(a)*q,-1.75+C(a)*q,z]})),skin,54)
  });
  // tail
  tilt(0,1.1,0,0,0,PI/2,()=>foil([[0,3.2,-8.2,.12],[1.3,2.3,-8.9,.11],[2.4,1.8,-9.3,.09],[3,.9,-9.8,.06]],FBTOP));
  for(const s of[-1,1])tilt(0,2.3,0,0,0,0,()=>foil([[s*.05,2.1,-8.7,.1],[s*3,1.6,-8.9,.09],[s*4.2,.8,-9.3,.06]],skin));
  // inside: boards to walk on, two seats, wheels like a car's, two bunks, a stove with a kettle, and rolled-up rafts
  const f=-.95;
  sheet(lines(-6,6.6,small?1.6:.8),[-1,0,1],(z,x,off)=>[x*(fbAt(z)[0]-.12)*.86,f-off,z],{f:(z,x)=>x>0?1-Math.hypot((z+3.9)/1.6,(x-1.2)/.6):-1,t:.08,c:'#6b5a40',ci:'#6b5a40',kd:50,kdi:50,uv:(z,x)=>[x,z]});
  for(let z=-7;z<7;z+=1.1){if(z>-6.4&&z<-1.6)continue;const[w,t,b]=fbAt(z);put(ring(1,.045,small?16:28).scale(w-.13,(t-b)/2-.13,1),'#74847e',54,0,(t+b)/2,z)}
  for(const s of[-1,1]){
    box(.62,.14,.62,s*.5,-.4,5,'#6b4632',{kd:47});box(.62,.8,.14,s*.5,.02,4.7,'#6b4632',{kd:47,rx:-.12});pole([s*.5,f,5],[s*.5,-.45,5],.06,.06,GUN,6);
    pole([s*.5,f,5.95],[s*.5,.02,5.7],.03,.03,GUN,6);put(ring(.2,.022,18,s>0?TAU*.75:TAU),DARK,55,s*.5,.12,5.66,-.3,0,s>0?-.8:0);
    box(.62,.1,1.9,s*.92,-.3,1.4,CANVAS,{kd:47});box(.5,.1,.32,s*.92,-.21,2.1,WHITE,{kd:47});box(.63,.07,1.1,s*.92,-.23,1,s>0?'#6f9aa0':'#8a7a62',{kd:47})
  }
  box(1.9,.62,.12,0,.18,6.25,GUN);for(let i=0;i<8;i++){const x=-.7+i%4*.46,y=.34-Math.floor(i/4)*.3;put(disc(.12,.05,14),BRASS,55,x,y,6.18,PI/2);put(disc(.1,.06,14),WHITE,47,x,y,6.178,PI/2)}
  box(.5,.7,.55,-.85,f+.35,-.7,GUN);put(lathe([[0,0],[.13,0],[.15,.1],[.1,.2],[.03,.22],[0,.25]],14),RED,54,-.85,f+.7,-.7);
  for(let i=0;i<3;i++)put(disc(.2,.8,12),i%2?YELLOW:OLIVE,47,.1+i*.02,f+.2+(i==2?.34:0),-5.3+(i==2?.2:i*.42),0,0,PI/2)
}
// 1 on her skin, less inside
const boatIn=(x,y,z)=>{if(z>8.9||z<-11.5)return 9;const[w,t,b]=fbAt(z);return Math.abs(x/w)**2.5+Math.abs((y-(t+b)/2)/(t-b)*2)**2.35};
const inBoat=(x,y,z)=>{
  if(z<9.3&&z>-11.8){
    const[w,t,b]=fbAt(z),h=(t-b)/2,m=(t+b)/2,e=Math.hypot(x/w,(y-m)/h),d=(e-1)*Math.min(w,h);
    if(d<.12&&(d>-.34||z>6||z<-6.2)&&(z<-6.2||fbGone(z,Math.atan2(x/w,(y-m)/h))<=0))return true;
    if(d<0&&y<-.9&&y>-1.5&&!(x>0&&Math.hypot((z+3.9)/1.6,(x-1.4)/.6)<1))return true;
    if(d<0&&z>4.4&&y<.1&&Math.abs(x)>.16||d<0&&z>.4&&z<2.4&&Math.abs(x)>.55&&y<-.15)return true
  }
  if(Math.abs(x)<1&&y>1.4&&y<3&&Math.abs(z-.1)<1.8)return true;
  if(y>2.65&&y<3.3&&x>-13.4&&x<6.3&&z<1.9&&z>-2)return true;
  if(x>6.3&&x<13&&Math.abs(y-2.35+(x-6.7)*.55)<.3&&z<2&&z>-1.7)return true;
  if(Math.hypot(Math.abs(x)-3,y-3.07)<.95&&z>-1.4&&z<3.2)return true;
  if(Math.hypot(x+11.1,y-1.2)<.4&&Math.abs(z-.2)<1.6)return true;
  return Math.abs(x)<.25&&y>1&&y<4.1&&z<-8.2&&z>-11.4||Math.abs(y-2.3)<.25&&Math.abs(x)<4.1&&z<-8.7&&z>-10.6
};
/* a little scout: two wings, one over the other, two open seats, and a float instead of wheels. y 0 is the middle of the body */
function scout(o={}){
  const Y=new T.Color('#c9952f'),G=new T.Color('#8d9ba0'),tmp=new T.Color,cloth=(x,y,z)=>tmp.copy(Y).multiplyScalar(.82+.34*n3(x*1.3,3,z*1.3)),tin=(x,y,z)=>tmp.copy(G).multiplyScalar(.82+.34*n3(x*1.3,y*1.3,z*1.3)),m=small?10:18;
  loft([[1.5,.62,.62,-.66],[.9,.64,.68,-.72],[-.4,.58,.72,-.68],[-1.8,.46,.66,-.52],[-3.2,.26,.5,-.24],[-4.4,.07,.36,.02]].map(([z,w,t,b])=>Array.from({length:m},(_,i)=>{
    const a=i/m*TAU,s=S(a),c=C(a);
    return[Math.sign(s)*Math.abs(s)**.75*w,(t+b)/2+Math.sign(c)*Math.abs(c)**.75*(t-b)/2,z]
  })),tin,54);
  radial(1.5,.64,G,G,.62);propeller(2.7,1.35,o);
  // two seats, open to the sea
  for(const z of[-.35,-1.55]){
    put(new T.CylinderGeometry(.34,.32,.08,seg(16)),DARK,47,0,.7,z);
    put(ring(.34,.04,18),'#6b4632',47,0,.74,z,PI/2);
    put(new T.PlaneGeometry(.5,.3),'#16323c',56,0,.92,z+.38,-.4);
    box(.4,.34,.07,0,.88,z-.33,'#6b4632',{kd:47,rx:-.15})
  }
  const up=1.55,dn=-.42,W=(s,x0)=>[[s*x0,1.5,.95,.13],[s*3.9,1.5,.95,.13],[s*4.5,1.25,.85,.11],[s*4.8,.6,.6,.07]];
  for(const s of[-1,1]){
    tilt(0,up,.35,0,0,0,()=>foil(W(s,0),cloth));
    if(!(s>0&&o.r===0))tilt(0,dn,0,0,0,s*.03,()=>foil(W(s,.4),cloth));
    else for(let i=0;i<3;i++)pole([.55,dn,.6-i*.4],[1.1+hash(i,2)*.5,dn-.1*i,.5-i*.4],.04,.02,'#7a6a52',5,47);
    badge(s*3.5,up+.13,.55,-PI/2,0,0,.52);
    for(const z of[.85,-.05])pole([s*.35,.6,z-.2],[s*.6,up-.05,z+.2],.035,.035,DARK,6);
    if(!(s>0&&o.r===0))for(const z of[.65,-.25]){
      pole([s*3.3,dn+.05,z],[s*3.3,up-.03,z+.35],.045,.045,'#7a6a52',7,47);
      wire([s*.5,dn,z],[s*3.3,up,z+.35],.012,0,DARK);
      wire([s*.6,up,z+.3],[s*3.3,dn,z],.012,0,DARK)
    }
    foil([[s*.05,1.1,-3.3,.07],[s*1.3,.85,-3.4,.06],[s*1.6,.4,-3.6,.05]],cloth)
  }
  tilt(0,.3,0,0,0,PI/2,()=>foil([[0,1.3,-3.2,.07],[.8,1,-3.5,.06],[1.2,.5,-3.8,.05]],cloth));
  // the big float, and the struts that hold it
  loft([[3.2,.05,-1.3,-1.4],[2.7,.3,-1.22,-1.62],[1.4,.42,-1.2,-1.85],[-.4,.4,-1.2,-1.8],[-2,.24,-1.22,-1.55],[-3,.06,-1.2,-1.32]].map(([z,w,t,b])=>Array.from({length:12},(_,i)=>{
    const a=i/12*TAU;
    return[S(a)*w,(t+b)/2+C(a)*(t-b)/2,z]
  })),tin,54);
  for(const s of[-1,1])for(const[a,b]of[[1,1.6],[-.6,-.2],[1,-.2]])pole([s*.4,-.5,a],[s*.22,-1.28,b],.035,.035,DARK,6)
}
const inScout=(o,x,y,z)=>z<2.9&&z>-4.3&&Math.hypot(x,y)<mix(.75,.25,ss(-.5,-4.3,z))||Math.hypot(x,(y+1.5)*1.3)<.45&&z<3.1&&z>-2.9||Math.abs(x)<4.7&&z<1.3&&z>-.75&&(Math.abs(y-1.55)<.26||Math.abs(y+.42)<.26&&!(o.r===0&&x>.6));
// is this spot inside a plane? In its own space, for bumping into it
const inPlane=(o,x,y,z)=>{
  const L=o.big?6.8:5.9,F=o.big?3.6:3.4;
  if(z<F&&z>-L&&Math.hypot(x,y+.05)<mix(1,.3,ss(-1,-L,z)))return true;
  if(y>-.95&&y<-.2&&z<1.3&&z>-1.9&&Math.abs(x)<(o.fold?2.3:o.big?8:6.4))return!(x>1&&o.l===0||x<-1&&o.r===0);
  return!!o.fold&&Math.abs(Math.abs(x)-(o.big?3:2.4))<.45&&z<.3&&z>-(o.big?5.4:4.4)&&y<1.4&&y>-1.9
};

/* ---------- guns, bombs, carts ---------- */
function quad(ry=0,up=.45){ // four barrels on a turning base, with two seats
  tilt(0,0,0,0,ry,0,()=>{
    put(lathe([[1.5,0],[1.5,.18],[1.2,.24],[.9,.3],[.9,.55],[0,.55]],26),GUN,54);
    box(2.2,.18,1.9,0,.64,0,GREY);
    for(const s of[-1,1]){
      box(.16,1.2,1.3,s*.86,1.2,0,GREY);
      box(.55,.08,.5,s*1.3,.95,-.35,DARK,{kd:47});box(.5,.55,.08,s*1.3,1.25,-.62,DARK,{kd:47,rx:-.15});
      put(ring(.24,.025,18),PALE,55,s*1.3,1.4,.15,.5);
      box(.9,1.15,.05,s*1,1.6,1.05,GREY,{rx:-.2})
    }
    tilt(0,1.65,0,-up,0,0,()=>{
      box(1.35,.55,1.5,0,0,-.2,GUN);
      for(const s of[-.42,-.18,.18,.42]){
        pole([s,.05,.5],[s,.05,1.4],.1,.1,GUN,10);
        if(!small)for(let i=0;i<7;i++)put(ring(.105,.018,10),PALE,55,s,.05,.6+i*.11);
        pole([s,.05,1.3],[s,.05,3.4],.06,.045,GUN,8);
        put(new T.CylinderGeometry(.11,.05,.32,seg(10),1),DARK,55,s,.05,3.5,PI/2);
        box(.12,.5,.35,s,.4,-.35,BRASS,{kd:55})
      }
    })
  })
}
function single(ry=0,up=.5){ // one light gun on a post, with a shield
  tilt(0,0,0,0,ry,0,()=>{
    put(lathe([[.42,0],[.42,.08],[.2,.16],[.15,.85],[.24,.94],[.24,1.02],[0,1.02]],14),GUN,54);
    // a fork on the post carries the gun by a pin through both its arms
    for(const s of[-1,1]){box(.07,.42,.26,s*.17,1.2,0,GREY);put(disc(.09,.05,12),PALE,55,s*.215,1.3,0,0,0,PI/2)}
    pole([-.2,1.3,0],[.2,1.3,0],.045,.045,PALE,8);
    tilt(0,1.3,0,-up,0,0,()=>{
      box(.2,.24,1,0,0,-.1,GUN,{kd:55});
      pole([0,0,.3],[0,0,1.9],.045,.035,DARK,8);
      put(disc(.24,.16,16),DARK,55,0,.3,-.05,PI/2);
      for(const s of[-1,1]){pipe([[s*.1,0,-.5],[s*.3,.02,-.75],[s*.26,-.05,-1.1]],.03,DARK,55,5);box(.4,.8,.03,s*.33,.05,.42,GREY,{ry:s*.15})}
    })
  })
}
// the wheel that locks a ship's door: rim, spokes and hub on a short shaft, with rods out to the dogs. On a wall at z 0, facing +z
function doorWheel(R=.3,out=0,up=0){
  put(disc(.13,.05,14),GUN,55,0,0,.02,PI/2);
  pole([0,0,0],[0,0,.17],.045,.04,PALE,10);
  put(ring(R,R*.09,22),RED,55,0,0,.15);
  for(let i=0;i<5;i++){const a=i/5*TAU+.2;pole([0,0,.15],[S(a)*R,C(a)*R,.15],R*.06,R*.05,RED,6)}
  put(disc(R*.24,.07,14),RED,55,0,0,.16,PI/2);
  if(!out)return;
  for(const s of[-1,1]){
    for(const y of[-up,0,up]){ // three dogs a side, each worked by the rod
      if(y)pole([s*.09,y*.12,.03],[s*out,y,.03],.02,.02,PALE,5);else pole([s*.12,0,.03],[s*out,0,.03],.02,.02,PALE,5);
      box(.16,.07,.07,s*(out+.05),y,.035,GUN)
    }
  }
}
function bomb(L=1.5,r=.24,c=OLIVE){ // lies along z
  put(lathe([[0,L*.5],[r*.35,L*.47],[r*.8,L*.34],[r,L*.16],[r,-L*.16],[r*.62,-L*.36],[r*.3,-L*.48],[0,-L*.48]],14),c,55,0,0,0,PI/2);
  put(new T.CylinderGeometry(r*1.02,r*1.02,.05,seg(14)),YELLOW,47,0,0,L*.2,PI/2);
  for(let i=0;i<4;i++)tilt(0,0,-L*.45,0,0,i*PI/2+PI/4,()=>box(.02,r*.95,L*.2,0,r*.55,0,c,{kd:55}));
  put(ring(r*.95,.015,16),c,55,0,0,-L*.5)
}
function torpedo(L=5.4,r=.27,c=GREY){
  put(lathe([[0,L*.5],[r*.55,L*.49],[r*.9,L*.45],[r,L*.4],[r,-L*.34],[r*.55,-L*.46],[r*.2,-L*.5],[0,-L*.5]],18),(x,y)=>new T.Color(y>L*.3?RED:c),54,0,0,0,PI/2);
  for(let i=0;i<4;i++)tilt(0,0,-L*.43,0,0,i*PI/2,()=>box(.025,.3,.5,0,.24,0,GUN,{kd:55}));
  for(const s of[0,1])for(let i=0;i<4;i++)tilt(0,0,-L*(.49+s*.02),0,0,i*PI/2+s*.6,()=>box(.1,.24,.02,0,.15,0,BRASS,{kd:55,ry:s?.6:-.6}))
}
// a pressed steel body along z, with soft corners. F: [z, half width, top, bottom], from back to front
function shell(F,c,kd=54,g=.3,n=small?12:28){
  const at=(z,w,t,b)=>Array.from({length:n},(_,i)=>{const a=(i+.5)/n*TAU,s=S(a),q=C(a);return[Math.sign(s)*Math.abs(s)**g*w,(t+b)/2+Math.sign(q)*Math.abs(q)**g*(t-b)/2,z]});
  // small things get a smaller bevel, or it would turn the end inside out
  const a=F[0],b=F[F.length-1],e=Math.min(.045,...[a,b].map(q=>Math.min(q[1],(q[2]-q[3])/2)*.55)),end=([z,w,t,b],d)=>[[z,.02,(t+b)/2+.02,(t+b)/2-.02],[z,w-e*1.6,t-e*1.6,b+e*1.6],[z,w-e,t-e,b+e],[z+d*e*.4,w-e*.3,t-e*.3,b+e*.3]];
  const mid=F.map((q,i)=>i==0?[q[0]+e,...q.slice(1)]:i==F.length-1?[q[0]-e,...q.slice(1)]:q);
  return loft([...end(a,1),...mid,...end(b,-1).reverse()].map(q=>at(...q)),c,kd)
}
/* a made-up bed: a soft mattress, a blanket that hangs over the sides with the sheet turned back over it, and a plump pillow.
   Its head is at -z, y is the top of the frame. mess is how badly it was left, n how round it is, cover and pillow can be left out */
function bedding(w,l,y,c,{h=.2,sheet:C0=WHITE,mess=0,n=small?10:24,cover=1,pillow=1}={}){
  const X=w/2,Z=l/2,top=y+h;
  shell([[-Z,X-.03,top,y],[-Z+.08,X,top+.01,y],[Z-.08,X,top+.01,y],[Z,X-.03,top,y]],C0,47,.3,n);
  if(cover)tilt(mess*.12,0,mess*.1,0,mess*.22,0,()=>{
    const a=-Z*(.3-Math.abs(mess)*.4),low=y+h*.18;
    shell([[a,X+.02,top+.03,low+.02],[a+.12,X+.035,top+.05,low],[Z*.3,X+.03,top+.035+mess*.03,low+.03],[Z*.75,X+.035,top+.05,low],[Z+.025,X+.02,top+.02,low]],c,47,.32,n);
    shell([[a-.05,X+.03,top+.045,low+.03],[a+.02,X+.05,top+.072,low+.02],[a+.15,X+.05,top+.072,low+.02],[a+.2,X+.035,top+.045,low+.03]],C0,47,.34,n)
  });
  if(pillow)tilt(mess*.1,top,-Z+.1+l*.09,-.1,mess*.7,0,()=>{
    const q=l*.085,p=X*.74,t=h*.72;
    shell([[-q,p*.9,t*.34,t*.1],[-q*.7,p*.97,t*.8,0],[0,p,t,0],[q*.7,p*.97,t*.8,0],[q,p*.9,t*.34,t*.1]],C0,47,.5,n)
  })
}
// a mudguard over the wheel at x,y,z
const guard=(x,y,z,R,w,c,a=-1.5,b=1.5)=>sheet(lines(a,b,small?.6:.2),[x-w/2,x+w/2],(q,X,off)=>[X,y+C(q)*(R-off),z+S(q)*(R-off)],{t:.045,c,ci:DARK,uv:(q,X)=>[q*R,X]});
// a fat wheel with tread and bolts
function tyre(x,y,z,r,w){
  wheel(x,y,z,r,w);if(small)return;
  tilt(x,y,z,0,0,0,()=>{
    for(let i=0;i<18;i++)for(const e of[-1,1]){const a=(i+(e>0?.5:0))/18*TAU;tilt(0,C(a)*r,S(a)*r,a,0,0,()=>box(w*.4,.035,r*.2,e*w*.21,0,0,'#2a2e30',{kd:47,ry:e*.35}))}
    for(const e of[-1,1])for(let i=0;i<5;i++){const a=i/5*TAU;put(disc(.028,.05,6),GUN,55,e*w*.3,C(a)*r*.36,S(a)*r*.36,0,0,PI/2)}
  })
}
const lantern=(x,y,z,r=.13)=>{put(lathe([[0,-.16],[r*.6,-.14],[r,-.02],[r*1.1,.04],[r*.95,.05]],18),GUN,55,x,y,z,PI/2);put(ball(r*.94,14).scale(1,1,.3),'#dfe9e6',47,x,y,z+.03,0,0,0,.12)};
function steering(x,y,z,rx,r=.23){
  tilt(x,y,z,rx,0,0,()=>{
    pole([0,-.6,0],[0,0,0],.03,.025,GUN,8);
    put(ring(r,.022,24),DARK,47,0,0,0,PI/2);
    put(disc(.05,.04,12),BRASS,55);
    for(let i=0;i<3;i++){const a=i/3*TAU;pole([0,0,0],[S(a)*r,0,C(a)*r],.013,.013,PALE,5)}
  })
}
const cushion=(w,h,d,x,y,z,rx=0)=>tilt(x,y,z,rx,0,0,()=>{
  shell([[-d/2,w/2,h/2,-h/2],[0,w/2+.01,h/2+.015,-h/2],[d/2,w/2,h/2,-h/2]],'#6b4632',47,.45);
  if(!small)for(let i=-1;i<2;i++)box(.012,.012,d*.86,i*w/4,h/2+.012,0,'#4d3324',{kd:47})
});
function tractor(){ // the little tug that pushed planes about, front along +z
  shell([[-1.42,.6,.74,.36],[0,.64,.74,.34],[1.36,.56,.74,.36]],GUN);
  // the back: a body with room for tools, and a well for your feet
  shell([[-1.4,.7,1.08,.62],[-.9,.74,1.12,.62],[-.42,.74,1.1,.62]],YELLOW);
  box(1.34,.05,.62,0,.76,-.1,GUN);for(let i=-3;i<4;i++)box(.03,.03,.54,i*.18,.79,-.1,PALE,{kd:55});
  // the bonnet, narrower at the nose, with a grille and slots down its sides
  shell([[.14,.58,1.3,.66],[.5,.56,1.3,.66],[1.05,.5,1.23,.66],[1.34,.45,1.12,.68]],YELLOW);
  box(.7,.34,.05,0,.9,1.34,DARK,{kd:47});for(let i=-4;i<5;i++)box(.028,.34,.05,i*.08,.9,1.372,PALE,{kd:55});for(const y of[-1,1])box(.78,.05,.07,0,.9+y*.19,1.36,GUN,{kd:55});
  if(!small)for(const s of[-1,1]){for(let i=0;i<6;i++)box(.03,.24,.035,s*.555,1.02,.36+i*.1,DARK,{kd:47,rx:.25});pole([s*.58,1.17,.22],[s*.545,1.13,.96],.014,.014,'#a8812c',5,54)}
  pole([0,1.315,.18],[0,1.25,1.04],.016,.016,PALE,5);put(lathe([[0,0],[.06,0],[.06,.06],[.03,.08],[0,.08]],12),BRASS,55,0,1.2,1.2);
  // the dash with two dials, the wheel, and a stick
  shell([[.02,.6,1.36,.78],[.14,.6,1.34,.78]],DARK,55,.4);
  for(const s of[-1,1]){put(ring(.075,.014,16),BRASS,55,s*.34,1.2,.01);put(disc(.07,.02,16),WHITE,47,s*.34,1.2,.012,PI/2);box(.008,.06,.01,s*.34+.01,1.21,-.004,RED,{kd:47,rz:s})}
  steering(0,1.5,-.2,-.62);pole([.36,.78,-.16],[.42,1.22,-.26],.016,.014,PALE,6);put(ball(.04,8),RED,47,.42,1.24,-.26);
  // a sprung seat for two
  cushion(1.12,.16,.5,0,1.2,-.68);cushion(1.12,.16,.46,0,1.5,-1.02,PI/2-.2);
  for(const s of[-1,1])pole([s*.46,1.06,-1.02],[s*.46,1.62,-1.12],.022,.022,GUN,6);
  pipe([[-.6,1.12,-1.2],[-.6,1.74,-1.24],[-.5,1.82,-1.24],[.5,1.82,-1.24],[.6,1.74,-1.24],[.6,1.12,-1.2]],.028,GUN,55,7);
  for(const s of[-1,1]){
    guard(s*.8,.42,.82,.53,.34,YELLOW,-1.35,1.2);guard(s*.8,.42,-.84,.53,.34,YELLOW,-1.2,1.35);
    tyre(s*.8,.42,.82,.41,.27);tyre(s*.8,.42,-.84,.41,.27);
    box(.22,.05,.66,s*.76,.52,0,GUN);
    pole([s*.4,1.02,1.16],[s*.62,1.1,1.2],.025,.025,GUN,6);lantern(s*.62,1.14,1.24);
    put(disc(.05,.05,12),RED,47,s*.6,.94,-1.43,PI/2)
  }
  // a push bar with rubber on it, a hook and chain behind
  pipe([[-.74,.5,1.4],[-.66,.5,1.58],[.66,.5,1.58],[.74,.5,1.4]],.055,GUN,55,8);box(1.1,.2,.09,0,.5,1.64,RUBBER,{kd:47});for(const s of[-1,1])pole([s*.4,.5,1.34],[s*.4,.5,1.58],.045,.045,GUN,7);
  put(ring(.08,.024,14,4.7),GUN,55,0,.52,-1.52,0,PI/2);box(.16,.16,.1,0,.52,-1.42,GUN);
  if(!small)for(let i=0;i<7;i++)put(ring(.045,.012,8).scale(1.4,1,1),PALE,55,-.3+i*.075,.42-S(i/6*PI)*.12,-1.46,i%2?PI/2:0);
  // an exhaust, a can and a fire bottle
  pipe([[.6,.6,.3],[.68,.62,.2],[.7,1,.12],[.7,1.56,.1],[.72,1.64,.02]],.032,RUST,55,7);
  tilt(-.42,1.12,-1.27,0,.1,0,()=>{shell([[-.09,.15,.36,0],[.09,.15,.36,0]],OLIVE);box(.18,.03,.03,0,.39,0,OLIVE)});
  put(lathe([[0,0],[.06,0],[.065,.03],[.065,.28],[.03,.34],[.03,.38],[0,.38]],14),RED,54,-.68,.79,-.2)
}
function crane(){ // the lorry that lifted whole planes: a cab, a winch and a long lattice arm. Front along +z
  shell([[-2,.72,.98,.6],[0,.76,.98,.58],[2,.68,.98,.6]],GUN);
  shell([[-1.98,1.04,1.2,.94],[.5,1.06,1.2,.94]],YELLOW);
  for(const s of[-1,1]){
    for(const z of[-1.35,1.25]){tyre(s*.98,.52,z,.52,.36);guard(s*.98,.52,z,.66,.42,YELLOW,-1.25,1.25)}
    box(.3,.05,1.1,s*.98,.62,-.05,GUN);
    for(let i=0;i<4;i++)box(.3,.02,.04,s*.98,.655,-.4+i*.24,PALE,{kd:55})
  }
  // the bonnet, its grille, lamps and bumper
  shell([[.72,.66,1.62,.94],[1.4,.62,1.58,.94],[1.96,.52,1.44,.94]],YELLOW);
  box(.8,.4,.05,0,1.18,1.965,DARK,{kd:47});for(let i=-5;i<6;i++)box(.028,.4,.05,i*.075,1.18,1.995,PALE,{kd:55});
  if(!small)for(const s of[-1,1])for(let i=0;i<6;i++)box(.03,.26,.04,s*.655,1.28,.95+i*.11,DARK,{kd:47,rx:.25});
  for(const s of[-1,1]){pole([s*.5,1.3,1.75],[s*.76,1.36,1.8],.028,.028,GUN,6);lantern(s*.76,1.42,1.84,.15)}
  pipe([[-1.05,.72,1.86],[-.92,.72,2.12],[.92,.72,2.12],[1.05,.72,1.86]],.07,GUN,55,8);
  // the cab: corner posts, open windows, a rounded roof, a seat and a wheel
  shell([[-.62,.8,1.78,1.16],[.74,.76,1.78,1.16]],YELLOW);
  for(const s of[-1,1]){pole([s*.74,1.72,.68],[s*.7,2.52,.5],.045,.045,YELLOW,7,54);pole([s*.76,1.72,-.56],[s*.72,2.52,-.52],.05,.05,YELLOW,7,54);
    pole([s*.79,1.5,.1],[s*.79,1.5,.3],.02,.02,PALE,5);box(.02,.5,.02,s*.795,1.47,-.2,DARK,{kd:47});box(.02,.5,.02,s*.785,1.47,.5,DARK,{kd:47})}
  shell([[-.66,.8,2.68,2.5],[0,.82,2.72,2.5],[.62,.78,2.66,2.5]],YELLOW);
  box(1.36,.72,.02,0,2.14,.6,'#16323c',{kd:56,rx:-.2});pole([.06,1.8,.68],[.34,2.3,.56],.012,.012,DARK,4);
  steering(-.3,1.98,.3,-.7,.2);cushion(.6,.14,.46,-.3,1.84,-.14);cushion(.6,.12,.44,-.3,2.12,-.42,PI/2-.15);
  put(lathe([[0,0],[.1,0],[.1,.04],[.075,.06],[.075,.17],[.04,.22],[0,.23]],14),'#d9822e',47,.5,2.7,-.3,0,0,0,.15);
  // behind the cab a turning ring, the winch with its rope, and a weight
  put(lathe([[.72,0],[.72,.1],[.6,.14],[0,.14]],28),GUN,55,0,1.18,-1.25);
  for(const s of[-1,1])box(.09,.85,.8,s*.5,1.68,-1.3,YELLOW);
  put(disc(.24,.8,20),CANVAS,47,0,1.78,-1.34,0,0,PI/2);for(const s of[-1,1])put(disc(.34,.04,22),GUN,55,s*.42,1.78,-1.34,0,0,PI/2);
  if(!small)for(let i=0;i<14;i++)put(ring(.245,.018,18),'#77745c',47,-.36+i*.055,1.78,-1.34,0,PI/2);
  shell([[-2.02,.7,1.7,1.2],[-1.74,.7,1.7,1.2]],GUN);
  put(ring(.13,.02,14),PALE,55,.6,1.9,-1.34,0,PI/2);pole([.5,1.78,-1.34],[.62,1.78,-1.34],.03,.03,PALE,6);
  // the arm goes over the cab
  const at=(t,x,u)=>[x*mix(.42,.13,t),mix(2.05,6.5,t)+u*mix(.24,.1,t)*.75,mix(-1.15,4.9,t)-u*mix(.24,.1,t)*.66],N=small?5:10;
  for(const x of[-1,1])for(const u of[-1,1])pole(at(0,x,u),at(1,x,u),.045,.035,YELLOW,6,54);
  for(let i=0;i<=N;i++){const t=i/N;for(const u of[-1,1])pole(at(t,-1,u),at(t,1,u),.022,.022,YELLOW,4,54);for(const x of[-1,1])pole(at(t,x,-1),at(t,x,1),.022,.022,YELLOW,4,54);
    if(i<N&&!small){const q=(i+1)/N,f=i%2?1:-1;for(const x of[-1,1])pole(at(t,x,f),at(q,x,-f),.02,.02,YELLOW,4,54);for(const u of[-1,1])pole(at(t,f,u),at(q,-f,u),.02,.02,YELLOW,4,54)}}
  // a frame that holds it up, ropes, and the hook on its block
  for(const s of[-1,1]){pole([s*.5,1.5,-1.7],[s*.12,3.5,-1.95],.045,.04,YELLOW,7,54);pole([s*.5,2,-1.1],[s*.12,3.5,-1.95],.035,.035,YELLOW,6,54);wire([s*.1,3.5,-1.95],[s*.1,6.55,4.85],.016);}
  pole([-.18,3.5,-1.95],[.18,3.5,-1.95],.05,.05,GUN,8);put(disc(.17,.07,18),GUN,55,0,6.56,4.98,0,0,PI/2);
  wire([0,2.02,-1.3],[0,6.72,4.9],.016);for(const s of[-1,1])wire([s*.05,6.5,5.12],[s*.05,3.45,5.12],.014);
  shell([[5.06,.09,3.5,3.12],[5.18,.09,3.5,3.12]],RED);
  put(disc(.13,.2,16),GUN,55,0,3.36,5.12,0,0,PI/2);
  pole([0,3.14,5.12],[0,2.98,5.12],.035,.035,GUN,7);
  put(ring(.13,.04,16,4.4),GUN,55,0,2.86,5.12,0,0,2);
}
function motor(){ // a spare plane engine on a stand
  for(const s of[-1,1]){pole([s*.7,0,-.6],[s*.4,1.3,0],.06,.06,YELLOW,6);pole([s*.7,0,.7],[s*.4,1.3,0],.06,.06,YELLOW,6);pole([s*.7,.08,-.6],[s*.7,.08,.7],.06,.06,YELLOW,6)}
  tilt(0,1.45,0,0,0,0,()=>{
    put(lathe([[0,.7],[.12,.68],[.14,.4],[.32,.3],[.38,-.35],[.3,-.55],[0,-.55]],16),GREY,55,0,0,0,PI/2);
    for(let r=0;r<2;r++)for(let i=0;i<9;i++)tilt(0,0,.12-r*.32,0,0,(i+r*.5)/9*TAU,()=>{
      put(disc(.13,.4,9),DARK,55,0,.52,0);
      for(let j=0;j<(small?2:5);j++)put(disc(.175,.022,10),PALE,55,0,.38+j*.075,0);
      if(!small)pole([.09,.72,.05],[.06,.25,.35],.02,.02,BRASS,4)
    })
  })
}

/* ---------- the submarine ----------
   In its own space: z along (bow +z), y 0 in the middle of the pressure hull. Broken open behind the tower. Rooms from the bow: torpedoes, where the crew ate and slept, control, engines */
const SUB={r:2.7,z0:-25,z1:37,floor:-1.35,tower:[4,10]};
const subR=z=>z>24?SUB.r*Math.sqrt(Math.max(1e-5,1-((z-24)/14.2)**2.2)):z<-8?SUB.r*Math.sqrt(Math.max(1e-5,1-((-8-z)/18)**2.1)):SUB.r;
const jagS=(a,z)=>.3*S(a*5+z)+.22*S(a*11+1)+.16*S(z*3.1);
// the crack goes most of the way round. a: angle from straight up, toward +x
const subGone=(z,a)=>1-Math.hypot((z+4.5)/4.1,(a-.75)/1.5)+jagS(a,z)*.4;
// the casing that carries the flat deck: half its width, and where its two sides meet in an edge at the bow and the stern.
// v: 0 at the deck, 1 where it stands on the round hull. The edges lean, so the ends run further out at one height than at another
const BOW=39,AFT=-20,deckW=z=>1.15*Math.min(1,Math.max(0,(BOW-z)/9)**.7,Math.max(0,(z-AFT)/8)**.7);
const lean=(z,v)=>z>30?30+(z-30)*(9-1.1*v)/9:z<-12?-12+(z+12)*(8+1.8*v)/8:z;
const unlean=(z,v)=>z>30?30+(z-30)*9/(9-1.1*v):z<-12?-12+(z+12)*8/(8+1.8*v):z;
function subShell(){
  const steel=(x,y,z)=>new T.Color(y<-.9?'#6b3b33':'#56646b').multiplyScalar(.8+.4*n3(x*.6,y*.6,z*.6));
  const Z=[-25.995,-25.97,-25.9,-25.75,-25.5,...lines(-25,-10,1.5),...lines(-9.3,.4,small?.7:.4),...lines(1.4,30,1.6),...lines(31.6,35,1.6),...lines(35.8,37.6,small?.6:.45),37.85,38.02,38.12,38.17,38.195];
  sheet(Z,lines(-PI,PI,PI/(small?12:22)),(z,a,off)=>{const r=Math.max(.004,subR(z)-off);return[S(a)*r,C(a)*r,z]},{f:subGone,t:.16,curl:.9,c:steel,ci:'#8b9a94',uv:(z,a)=>[z,a*2.7]});
  for(const z of[38.17,-25.97])put(new T.SphereGeometry(.15,12,8).scale(1,1,.5),GUN,54,0,0,z); // where the plates meet
  // the outer hull: a flat deck on top, with slots, and a tank down each side
  const dk=deckW,ends=(a,b)=>[...lines(a,b,1),...(b>30?[38.3,38.6,38.8,38.92,BOW]:[])],tail=[AFT,AFT+.08,AFT+.25,AFT+.6];
  sheet([...tail,...lines(-19,38,small?1.6:.8),38.3,38.6,38.8,38.92,BOW],[-1,-.5,0,.5,1],(z,x,off)=>[x*dk(z)*1.05,3.12-off,z],{f:(z,x)=>1-Math.abs(z+4.4)/(3.4+.8*S(x*7)),t:.1,c:'#4c5860',ci:'#4c5860',curl:.4,uv:(z,x)=>[z,x*1.2]});
  for(const s of[-1,1])for(const[a,b]of[[-19,-8.4],[-.6,38]]){
    const L=a<-9?[...tail,...lines(a,b,1)]:ends(a,b);
    sheet(L,[0,.5,1],(z,v,off)=>[s*(dk(z)*mix(1.05,1.12,v)-off),mix(3.12,Math.sqrt(Math.max(.1,subR(lean(z,1))**2-(dk(z)*1.12)**2))-.05,v),lean(z,v)],{t:.08,c:steel,ci:'#4c5860',uv:(z,v)=>[z,v]});
    if(!small)for(let z=a+1.5;z<b-3;z+=1.1)if(dk(z)>1.13)box(.05,.16,.6,s*dk(z)*1.09,2.92,z,DARK,{kd:47,ry:0})
  }
  for(const s of[-1,1])loft(lines(-15,27,2.5).map(z=>{
    const q=Math.sqrt(Math.max(0,1-((z-6)/21.6)**2));
    return Array.from({length:10},(_,i)=>{const a=i/10*TAU;const x=2.35+S(a)*.95*q,y=-.75+C(a)*1.45*q,r=Math.max(1,(subR(z)-.07)/Math.hypot(x,y));return[s*x*r,y*r,z]})
  }),steel,54);
  // tower
  // its wall is one skin that goes up outside, over a round rim and down inside, so it is as thick as it looks and has no gap along the top
  const tn=small?20:40,tw=(y,e=0,n=tn)=>Array.from({length:n},(_,i)=>{const a=i/n*TAU;return[S(a)*(1.05+e),y,7+C(a)*(C(a)>0?2.7:3)*(1+e*.4)]});
  loft([tw(2.7),tw(4.2),tw(5.5),tw(5.64,.07),tw(5.74,.15),tw(5.84,.18),tw(5.93,.15),tw(5.97,.07),tw(5.94,-.02),tw(5.84,-.07),tw(5.6,-.08),tw(5,-.08)],steel,54);
  if(!small){ // ribs inside the wall, and a step-rail along it
    for(const i of[2,5,8,11,14,17]){const a=i/20*TAU,x=S(a)*.94,z=7+C(a)*(C(a)>0?2.7:3)*.955;pole([x,5.1,z],[x,5.9,z],.03,.03,'#4c5860',6)}
    // a compass on its stand, and a speaking tube down to the room below
    put(lathe([[0,0],[.13,0],[.1,.05],[.07,.1],[.07,.5],[.14,.56],[.15,.66],[.12,.68],[0,.68]],20),PALE,55,-.42,5.1,8.35);put(new T.SphereGeometry(.125,16,8,0,TAU,0,PI/2),GUN,54,-.42,5.77,8.35);
    pipe([[.5,5.1,8.3],[.5,5.5,8.32],[.5,5.66,8.26],[.48,5.7,8.14]],.035,BRASS,55,8);put(new T.CylinderGeometry(.085,.035,.1,14),BRASS,55,.475,5.71,8.08,-PI/2-.2)
  }
  // a floor to stand on, with a round hatch, and a step up to look over the front
  {const s=new T.Shape(tw(5.1,-.03).map(q=>new T.Vector2(q[0],-q[2])));for(const[y,d]of[[5,.1]])put(new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false}),'#6d7a7a',54,0,y,0,-PI/2)}
  put(disc(.42,.09,22),GUN,55,0,5.14,5.3);put(ring(.44,.045,24),PALE,55,0,5.16,5.3,PI/2);put(ring(.16,.025,16),RED,55,0,5.24,5.3,PI/2);
  box(1.3,.24,.6,0,5.2,8.7,GUN);
  for(const[x,z,h]of[[0,7.4,9.4],[.12,6.4,8.6]]){pole([x,4.9,z],[x,h,z],.13,.09,PALE,10);put(ball(.12,10),DARK,56,x,h,z)}
  pole([-.3,5,5.4],[-.3,8,5.2],.05,.03,GUN,6);
  // a rail that stands on the rim, round the back
  {const R=tw(5.9,.05,20),b=[7,8,9,10,11,12,13].map(i=>R[i]);rail(b,.8,GUN,9)}
  // the aerial, from the two masts down to a post at each end of the deck
  for(const[z,x,Y,Z]of[[-17.6,.12,8.4,6.4],[36.6,0,9.2,7.4]]){
    pole([0,3.08,z],[0,3.95,z],.07,.05,GUN,8);
    put(ball(.085,8),PALE,55,0,3.96,z);
    wire([x,Y,Z],[0,3.96,z],.025,z<0?1:.6)
  }
  // a deck gun, planes and rudders, two screws
  tilt(0,3.12,19,0,.35,0,()=>{
    put(lathe([[.7,0],[.7,.15],[.34,.3],[.3,.8],[0,.8]],16),GUN,54);
    tilt(0,1.05,0,-.12,0,0,()=>{box(.5,.45,1.1,0,0,-.2,GUN);pole([0,.05,.2],[0,.05,3.1],.13,.08,GUN,12);pole([0,.05,3],[0,.05,3.25],.12,.12,DARK,12)});
    pole([-.45,1.1,-.3],[.45,1.1,-.3],.03,.03,GUN,7);
    for(const s of[-1,1]){put(ring(.2,.02,16),PALE,55,s*.45,1.1,-.3,0,PI/2);pole([s*.45,.91,-.3],[s*.45,1.29,-.3],.014,.014,PALE,5)}
  });
  for(const s of[-1,1]){
    foil([[s*.6,1.6,33.4,.2,.6],[s*3.3,1.1,33.1,.14,.6]],'#56646b',{uv:1});
    foil([[s*.4,1.8,-22.4,.2,0],[s*3,1.2,-22.8,.14,0]],'#56646b',{uv:1});
    pole([s*1.5,-.9,-14],[s*1.5,-.9,-22.6],.13,.13,GUN,8);
    tilt(s*1.5,-.9,-22.8,0,0,s,()=>{put(ball(.24,10),BRASS,55);for(let i=0;i<4;i++)tilt(0,0,0,0,0,i*PI/2,()=>tilt(0,.62,0,0,.7,0,()=>put(ball(.5,12).scale(.5,1,.07),BRASS,55)))})
  }
  tilt(0,0,0,0,0,PI/2,()=>{foil([[.4,2,-23,.22],[2.9,1.4,-23.4,.15]],'#56646b',{uv:1});foil([[-.4,2,-23,.22],[-2.6,1.4,-23.4,.15]],'#56646b',{uv:1})});
  // the shutters of the four torpedo tubes, each flat on the curve of the bow
  {let z=36;while(subR(z)>1.02)z+=.02;
  const R=subR(z),m=(subR(z-.05)-subR(z+.05))/.1,l=Math.hypot(1,m);
  for(const s of[-1,1])for(const y of[-.62,.5]){
    const x=Math.sqrt(R*R-y*y),n=[s*x/R/l,y/R/l,m/l],at=e=>[s*x+n[0]*e,y+n[1]*e,z+n[2]*e];
    pole(at(-.2),at(.045),.3,.3,GUN,18);
    pole(at(0),at(.075),.24,.23,'#6d7a7a',18,54)
  }}
  // its number, on the tower
  api.signs.push({t:'47',w:1.1,x:1.17,y:4.6,z:7,ry:PI/2},{t:'47',w:1.1,x:-1.17,y:4.6,z:7,ry:-PI/2})
}
function subRooms(lamp){
  const f=SUB.floor,half=y=>Math.sqrt(Math.max(.1,(SUB.r-.2)**2-y*y));
  // floor plates, ribs, pipes along the roof
  sheet([...lines(-21,-8.5,1.5),...lines(-7.8,-.6,.6),...lines(.5,34,1.5)],[-1,0,1],(z,x,off)=>[x*Math.min(half(f),Math.sqrt(Math.max(.1,(subR(z)-.2)**2-f*f))),f-off,z],{f:(z,x)=>x>0?1-Math.hypot((z+4.5)/3.4,(x-1.1)/.9):-1,t:.08,c:'#6d7a7a',ci:'#6d7a7a',curl:-.3,uv:(z,x)=>[z,x*2]});
  for(let z=-21;z<35;z+=1.5){if(z>-9&&z<.2)continue;const r=subR(z)-.24;put(ring(r,.07,small?18:36),'#74847e',54,0,0,z)}
  for(const[x,y,r,c]of[[-.9,2.05,.07,RED],[-.65,2.15,.05,PALE],[.8,2.1,.08,'#5f7f86'],[1.05,1.95,.04,BRASS],[0,2.3,.05,GUN]])for(const[a,b]of[[-15.5,-8.6],[.2,29]])pole([x,y,a],[x,y,b],r,r,c,6);
  // three walls with round doors
  for(const z of[1.2,11.4,23.4]){
    const s=new T.Shape;s.absarc(0,0,SUB.r-.2,0,TAU);const h=new T.Path;h.ellipse(0,.02,.85,1.32,0,TAU);s.holes.push(h);
    const g=new T.ExtrudeGeometry(s,{depth:.14,bevelEnabled:false,curveSegments:seg(28)});put(g,'#8b9a94',54,0,0,z-.07);
    put(ring(1,.1,30).scale(.88,1.36,1),GUN,54,0,.02,z);
    tilt(.95,.02,z+.1,0,-1.45,0,()=>{put(new T.CylinderGeometry(1,1,.1,seg(28)).scale(.85,1,1.32),'#7f8d88',54,.85,0,0,PI/2);for(const s of[-1,1])tilt(.85,0,s*.05,0,s<0?PI:0,0,()=>doorWheel(.3))})
  }
  // control room: the periscope with its handles, wheels, dials, a chart table and one stool
  pole([0,f,7.4],[0,2.6,7.4],.16,.16,PALE,14);
  tilt(0,.25,7.4,0,.5,0,()=>{
    box(.34,.5,.36,0,0,.12,GUN);
    for(const s of[-1,1])pole([s*.17,-.1,.12],[s*.62,-.12,.12],.035,.04,DARK,8);
    for(const e of[-.085,.085]){
      put(lathe([[.045,0],[.07,0],[.075,.02],[.06,.09],[.085,.13],[.08,.15],[.055,.14],[.045,.06]],16),DARK,47,e,.1,.3,PI/2);
      put(disc(.046,.02,14),'#9fd0d8',56,e,.1,.38,PI/2)
    }
    for(const s of[-1,1])pole([s*.4,-.115,.12],[s*.62,-.12,.12],.052,.052,'#2a211c',10,47);
    tilt(0,-.14,.31,0,0,0,()=>WARKIT.gauge(.06,1));
    put(ring(.19,.035,20),BRASS,55,0,.3,0,PI/2);
    put(ring(.19,.035,20),BRASS,55,0,-.3,0,PI/2)
  });
  pole([.12,1.2,6.4],[.12,2.6,6.4],.12,.12,PALE,10);
  for(const s of[-1,1]){
    for(let i=0;i<(small?3:6);i++){
      const z=2.6+i*1.35;
      tilt(s*2.02,.1+(i%2)*.5,z,0,-s*PI/2,0,()=>{pole([0,0,-.55],[0,0,0],.05,.05,GUN,7);put(lathe([[0,-.1],[.14,-.1],[.2,-.04],[.21,.02],[0,.02]],20),GUN,55,0,0,0,PI/2);WARKIT.gauge(.23,i*1.9+s)})
    }
    for(let i=0;i<4;i++){
      const z=3.2+i*1.9;
      pole([s*2.5,-.5,z],[s*1.75,-.5,z],.03,.03,GUN,5);
      put(ring(.24,.03,16),[RED,BRASS,PALE,RED][i],55,s*1.75,-.5,z,0,PI/2);
      if(!small)for(let j=0;j<3;j++)tilt(s*1.75,-.5,z,j*PI/3,0,0,()=>pole([0,-.24,0],[0,.24,0],.018,.018,GUN,4))
    }
  }
  box(1,.08,1.5,1.35,-.45,4.2,'#7a6a52',{kd:47});
  box(.9,.7,1.3,1.4,-.9,4.2,GUN);
  for(let i=0;i<3;i++){box(.03,.19,1.2,.94,-.66-i*.22,4.2,'#7a6a52',{kd:47});for(const e of[-.3,.3])box(.03,.03,.14,.92,-.64-i*.22,4.2+e,BRASS,{kd:55})}
  pipe([[1.75,-.4,3.6],[1.75,.05,3.62],[1.6,.2,3.7],[1.45,.16,3.78]],.018,BRASS,55,6);
  put(lathe([[.02,0],[.05,-.02],[.11,-.1],[.1,-.1],[.03,-.02]],14),OLIVE,54,1.42,.17,3.8);
  tilt(1.25,-.39,4.35,0,.4,0,()=>{box(.5,.012,.035,0,.004,0,BRASS,{kd:55});pole([0,.01,.1],[.16,.012,.2],.006,.006,DARK,4)});
  box(.75,.01,1.1,1.3,-.4,4.2,WHITE,{kd:47,ry:.1});
  for(const z of[2.9,3.9]){pole([-1.3,f,z],[-1.3,-.7,z],.05,.05,GUN,6);put(disc(.24,.08,14),RED,47,-1.3,-.68,z)}
  // forward: four tubes, spare torpedoes, bunks hung over them
  for(const s of[-1,1])for(const y of[-.55,.6]){
    pole([s*.68,y,31],[s*.68,y,36],.4,.4,GUN,16);
    put(lathe([[0,-.08],[.3,-.08],[.45,0],[.47,.1],[.4,.14]],20),BRASS,55,s*.68,y,30.9,PI/2);
    put(ring(.17,.025,14),RED,55,s*.68,y,30.72)
  }
  for(const s of[-1,1]){
    tilt(s*1.65,-.85,27.2,0,0,0,()=>torpedo(5,.27));
    for(const z of[25.6,28.6])box(.7,.1,.2,s*1.75,-1.14,z,GUN);
    // where bunks hung once: a second rack with a spare torpedo on one side, and shelves with tools and hoses on the other
    if(s>0){
      tilt(1.72,.25,27,0,0,0,()=>torpedo(4.6,.27));
      for(const z of[25.6,28.4]){box(.66,.09,.16,1.78,-.06,z,GUN);pole([1.46,-.1,z],[1.46,1.75,z],.03,.03,GUN,6);put(ring(.3,.025,20),PALE,55,1.72,.25,z)}
    }
    else{
      for(const y of[-.2,.5,1.15]){const d=y>1?.42:.6,x=y>1?-1.72:-1.86;box(d,.045,3.2,x,y,26.9,PALE);box(.03,.12,3.2,x+d/2,y+.05,26.9,GUN)}
      for(const z of[25.35,28.45])pole([-1.52,-1.3,z],[-1.52,1.5,z],.03,.03,GUN,6);
      for(let i=0;i<4;i++)box(.34,.24+.06*(i%2),.42,-1.9,-.05,25.7+i*.62,[OLIVE,'#4f6a73','#7a6a52',OLIVE][i],{kd:54,ry:(i%3-1)*.1});
      tilt(-1.84,.57,25.9,0,.4,0,()=>{for(let i=0;i<3;i++)put(ring(.17-.015*i,.035,20),DARK,47,0,.01+i*.055,0,PI/2)});
      for(let i=0;i<5;i++)put(lathe([[0,0],[.06,0],[.065,.02],[.065,.2],[.03,.24],[.03,.27],[0,.27]],12),[RED,BRASS,PALE,RED,'#5f7f86'][i],55,-1.9+.1*(i%2),.525,26.5+i*.17);
      tilt(-1.82,.56,28,0,.5,0,()=>{box(.44,.16,.24,0,.06,0,RED);pipe([[-.14,.14,0],[-.12,.24,0],[.12,.24,0],[.14,.14,0]],.014,PALE,55,5)});
      for(let i=0;i<3;i++)tilt(-1.72,1.2,25.9+i*.75,0,.2*i,PI/2,()=>put(disc(.065,.34,12),['#7fa3a8',WHITE,CANVAS][i],47))
    }
  }
  // where they ate and slept. First a table that everybody took turns at, and a galley no bigger than a wardrobe
  const Q=['#6f7f6a','#7d8a92','#8a7a62','#5f7486'];
  box(.85,.06,3.3,-1.5,-.42,14.3,'#7a6a52',{kd:47});box(.9,.05,.05,-1.5,-.37,12.65,BRASS,{kd:55});box(.9,.05,.05,-1.5,-.37,15.95,BRASS,{kd:55});box(.05,.05,3.3,-1.07,-.37,14.3,BRASS,{kd:55});
  for(const z of[13,15.6])pole([-1.5,f,z],[-1.5,-.42,z],.06,.06,GUN,7);
  // the bench stands a little way in from the hull, or the ribs come through its back. Three padded seats
  for(let i=0;i<3;i++)tilt(0,0,13.22+i*1.08,0,0,0,()=>{
    tilt(-2,-.8,0,0,0,0,()=>shell([[-.52,.17,.14,0],[-.45,.19,.17,0],[.45,.19,.17,0],[.52,.17,.14,0]],'#7a3a34',47,.3));
    tilt(-2.1,-.2,0,0,0,.1,()=>shell([[-.52,.045,.24,-.36],[-.45,.07,.28,-.4],[.45,.07,.28,-.4],[.52,.045,.24,-.36]],'#7a3a34',47,.3))
  });
  box(.36,.34,3.2,-2,-.97,14.3,GUN);
  for(const z of[13.2,14.3,15.4]){pole([-.86,f,z],[-.86,-.86,z],.05,.05,GUN,6);put(disc(.19,.08,14),'#7a3a34',47,-.86,-.83,z)}
  for(let i=0;i<4;i++){
    const z=13+i*.86;
    if(i!=2)put(lathe([[0,0],[.1,0],[.17,.035],[.16,.045],[.09,.015],[0,.015]],16),WHITE,47,-1.5+(i%2)*.14,-.39,z);
    if(i==1)put(ball(.09,10).scale(1.2,.45,.8),'#c9a070',47,-1.36,-.35,z);
    if(i%2)put(lathe([[0,.01],[.055,0],[.06,.13],[.05,.13],[.045,.02],[0,.02]],10),['#7fa3a8',WHITE][i>>1],47,-1.28,-.39,z+.3)
  }
  tilt(-1.55,-.39,14.75,0,.5,0,()=>{
    box(.5,.02,.5,0,0,0,'#c9b98c',{kd:47});
    for(let i=0;i<8;i++)for(let j=0;j<8;j++)if((i+j)%2)box(.055,.026,.055,(i-3.5)*.058,.001,(j-3.5)*.058,'#6b4a30',{kd:47});
    for(let i=0;i<9;i++)put(disc(.022,.03,8),i%2?DARK:RED,47,(Math.floor(hash(i,3)*8)-3.5)*.058,.025,(Math.floor(hash(i,8)*8)-3.5)*.058)
  });
  // stove, sink and a coffee pot that was never once empty
  box(.75,.85,3.2,1.72,-.92,14.2,PALE);box(.8,.05,3.25,1.7,-.48,14.2,GUN,{kd:55});
  for(const z of[13.1,13.7])put(ring(.17,.025,16),DARK,55,1.62,-.45,z,PI/2);
  box(.04,.4,.6,1.34,-.95,13.4,DARK,{kd:55});pole([1.29,-.78,13.15],[1.29,-.78,13.65],.02,.02,PALE,5);
  put(lathe([[0,0],[.13,0],[.14,.1],[.09,.26],[.1,.3],[.03,.34],[0,.38]],16),'#34506b',54,1.62,-.45,13.1);pole([1.5,-.3,13.1],[1.36,-.2,13.1],.03,.02,'#34506b',6,54);
  put(lathe([[0,0],[.18,0],[.19,.2],[.2,.21],[.17,.21],[.16,.03],[0,.03]],16),BRASS,55,1.62,-.45,13.7);
  box(.5,.03,.6,1.65,-.445,15,DARK,{kd:55});pipe([[1.9,-.45,15],[1.9,-.1,15],[1.7,-.06,15],[1.66,-.16,15]],.025,BRASS,55,6);
  for(const y of[.35,.85]){
    box(.34,.04,3.1,2.05,y,14.2,GUN);
    pole([1.88,y+.12,12.7],[1.88,y+.12,15.7],.012,.012,PALE,5);
    for(let i=0;i<(small?6:12);i++){const q=hash(i,y);if(q>.15)put(disc(.075,.2,10),[RED,PALE,OLIVE,BRASS,'#5f7f86'][Math.floor(q*17)%5],54,2.05,y+.12,12.85+i*.25,0,q)}
  }
  for(let i=0;i<4;i++)tilt(1.9,1.3,13+i*.45,0,0,.15*S(i*3),()=>{pole([0,.25,0],[0,0,0],.014,.014,PALE,5);put(lathe([[0,0],[.1+.03*(i%2),0],[.11+.03*(i%2),.1],[0,.1]],12),i%2?BRASS:PALE,55,0,-.1,0)});
  // then bunks, three high on both sides, each with a curtain, and never quite enough of them
  for(const s of[-1,1])for(const z0 of[16.7,19.9])for(let j=0;j<3;j++){
    const y=-.92+j*.88,x=s*(j==1?1.95:1.78),q=hash(j+z0,s+2),z=z0+1.5;
    box(.86,.07,2.7,x,y,z,PALE);box(.05,.2,2.7,x-s*.43,y+.06,z,GUN);
    tilt(x,0,z,0,0,0,()=>bedding(.76,2.5,y+.03,Q[Math.floor(q*31)%4],{h:.15,mess:(q-.5)*.5,n:small?6:12}));
    // the curtain, pushed to one end
    pole([x-s*.42,y+.76,z-1.3],[x-s*.42,y+.76,z+1.3],.012,.012,BRASS,5);
    tilt(x-s*.42,y+.745,z+1-q*.06,0,0,0,()=>WARKIT.curtain(.53,.5,['#4b6a5e','#4f6076','#7a5a48'][Math.floor(q*29)%3],q*6));
    // a small reading light on the hull
    const X=s*(Math.sqrt(2.54**2-(y+.6)**2)-.07);
    put(disc(.05,.1,10),GUN,55,X+s*.05,y+.6,z-1.2,0,0,PI/2);
    k.sp(.035,X,y+.6,z-1.2,'#ffd9a0',1,1,1,1,8)
  }
  for(const s of[-1,1])for(const z of[16.62,19.75,22.88])pole([s*1.36,f,z],[s*1.36,1.7,z],.035,.035,GUN,6);
  // three photographs, a pair of boots, a guitar
  for(let i=0;i<3;i++)box(.012,.16,.22,-1.32,.12+i*.24,16.6,i%2?'#c9b98c':WHITE,{kd:47,rz:(i-1)*.1,ry:PI/2});
  tilt(1.06,f+.01,19.95,0,-PI/2+.25,0,WARKIT.boots);
  tilt(1.16,f+.32,23.1,-.12,PI,.12,()=>{
    for(const[r,y]of[[.21,0],[.15,.27]])put(disc(r,.09,18),'#a8703a',47,0,y-.12,0,PI/2);
    put(disc(.06,.1,12),DARK,47,0,.02,0,PI/2);
    box(.05,.62,.03,0,.55,.02,'#5a3a26',{kd:47});
    box(.09,.14,.03,0,.9,.02,'#5a3a26',{kd:47});
    for(let i=0;i<4;i++)pole([-.015+i*.01,-.2,.06],[-.015+i*.01,.9,.045],.003,.003,PALE,3)
  });
  // aft: two long diesels with a walk between them
  for(const s of[-1,1]){
    // a long block with soft edges on a bed of steel, a row of round doors down its side, and a cover with two springs on every cylinder
    tilt(s*1.32,-.75,-14.2,0,0,0,()=>{
      shell([[-3.72,.5,.56,-.5],[-3.64,.53,.62,-.5],[3.64,.53,.62,-.5],[3.72,.5,.56,-.5]],'#5f7f86',54,.2,16);
      box(1.14,.16,7.5,0,-.56,0,GUN);box(1.1,.05,7.5,0,.2,0,'#4f6a73');
      shell([[-3.5,.36,.95,.55],[-3.4,.4,1,.55],[3.4,.4,1,.55],[3.5,.36,.95,.55]],GUN,54,.3,16)
    });
    for(let i=0;i<6;i++){
      const z=-17.2+i*1.2;
      tilt(s*1.32,.24,z,0,0,0,()=>{
        shell([[-.3,.25,.3,0],[-.24,.29,.34,0],[.24,.29,.34,0],[.3,.25,.3,0]],PALE,54,.35,12);
        if(small)return;
        for(const e of[-.13,.13]){put(lathe([[.045,0],[.066,.012],[.045,.03],[.066,.045],[.045,.062],[.066,.078],[.045,.1],[.05,.14],[0,.14]],8),GUN,55,-s*.12,.34,e)}
        pipe([[-s*.16,.3,0],[-s*.3,.34,0],[-s*.44,.2,0],[-s*.46,-.1,0]],.018,BRASS,55,5)
      });
      pipe([[s*1.5,.42,z],[s*1.68,.5,z],[s*1.82,.62,z],[s*1.85,.8,z]],.085,RUST,55,8);
      tilt(s*.79,-.95,z,0,-s*PI/2,0,()=>{
        put(lathe([[0,.05],[.2,.05],[.23,.03],[.25,0]],20),GREY,54,0,0,0,PI/2);
        if(small)return;
        for(let j=0;j<6;j++)put(new T.CircleGeometry(.024,6),PALE,55,S(j*PI/3)*.2,C(j*PI/3)*.2,.055);
        box(.16,.03,.03,0,0,.07,BRASS,{kd:55})
      })
    }
    for(const y of[-.42,-.32])pole([s*.77,y,-17.8],[s*.77,y,-10.6],.02,.02,y<-.4?BRASS:PALE,6,55);
    tilt(s*1.32,-.1,-10.47,0,0,0,()=>{for(const e of[-.24,.24])tilt(e,.02,.03,0,0,0,()=>WARKIT.gauge(.15,e*9+s));tilt(0,-.42,.06,0,0,0,()=>doorWheel(.24))});
    pole([s*1.85,.8,-18],[s*1.85,.8,-10.4],.17,.17,RUST,9);
  }
  box(1.5,1.6,.1,0,.1,-19.4,GUN);
  for(let i=0;i<8;i++)tilt(-.5+i%4*.34,.5-Math.floor(i/4)*.42,-19.34,0,0,0,()=>WARKIT.gauge(.14,i*2.3));
  for(let i=0;i<4;i++)tilt(-.5+i*.34,-.28,-19.34,0,0,0,()=>WARKIT.knob(.06,i*1.7));
  // and the reason it came
  tilt(-1.2,f,9.8,0,.4,0,()=>{put(lathe([[0,0],[.34,0],[.36,.9],[.3,1],[0,1.02]],16),PALE,54);for(const y of[.2,.8])put(ring(.36,.03,18),GUN,55,0,y,0,PI/2);box(.4,.22,.01,0,.5,.36,WHITE,{kd:47})});
  for(const[x,z]of[[0,6.2],[0,26.2],[-.2,14.4],[0,19.8],[0,-14]])pole([x,2.04,z],[x,2.52,z],.045,.045,GUN,8);
  lamp(0,2.1,6.2,'#ff5648',1.5,9);lamp(0,2.05,26.2,'#cfe6ff',1.4,10);lamp(-.2,2.1,14.4,'#ffd9a0',1.6,8);lamp(0,2.1,19.8,'#ffd9a0',1.1,7);lamp(0,2.05,-14,'#ffd9a0',1.4,10)
}
function inSub(x,y,z){
  if(z<-26.2||z>39.2||y>6||y<-3)return false;
  const r=Math.hypot(x,y),R=subR(z);
  if(y>2.5&&z>3.9&&z<9.8){const e=Math.hypot(x/1.1,(z-7)/(z>7?2.7:3));if(e<1)return true}
  if(Math.abs(y-3.1)<.2&&Math.abs(x)<deckW(z)+.05&&Math.abs(z+4.4)>3.2)return true;
  if(r<R+.15&&r>R-.34&&subGone(z,Math.atan2(x,y))<=0)return true;
  if(r>R&&Math.abs(z-6)<20.6&&Math.hypot((Math.abs(x)-2.35)/.95,(y+.75)/1.45)<1&&subGone(z,Math.atan2(x,y))<=0)return true;
  if(r>R&&y>.3&&y<3.2&&(z>28||z<-10)&&Math.abs(x)<deckW(unlean(z,Math.min(1,(3.2-y)/2.2))))return true; // the casing
  if(r>=R)return false;
  if(y<SUB.floor&&y>SUB.floor-.55&&!(x>0&&Math.abs(z+4.5)<3))return true;
  for(const w of[1.2,11.4,23.4])if(Math.abs(z-w)<.24&&Math.hypot(x/.85,(y-.02)/1.32)>1)return true;
  for(const w of[1.2,11.4,23.4]){const c=C(1.45),s=S(1.45),X=x-.95,Z=z-w-.1,u=X*c+Z*s,v=Z*c-X*s;if(Math.abs(v)<.16&&u>.05&&((u-.85)/.85)**2+((y-.02)/1.32)**2<1)return true} // the open doors
  if(z<-10.4&&z>-18&&Math.abs(x)>.76&&y<.4||z<-19.2)return true;
  if(z>24.4&&z<29.8&&(x>1.32&&y<.62||x<-1.45&&y<1.4))return true;
  if(z>16.6&&z<22.9&&Math.abs(x)>1.32&&y<1.7)return true;
  if(z>12.6&&z<16&&(x>1.3&&y<1.1||x<-1.05&&y<-.35))return true;
  return z>30.7||Math.hypot(x,z-7.4)<.3
}
const api={use,tilt,by,put,box,lathe,ball,ring,disc,pole,pipe,wire,rail,loft,foil,sheet,lines,seg:n=>seg(n),
  plane,stands,stance,inPlane,flyingBoat,inBoat,boatIn,scout,inScout,badge,wheel,doorWheel,quad,single,bomb,torpedo,tractor,crane,shell,bedding,motor,SUB,subShell,subRooms,inSub,signs:[],
  get k(){return k},get small(){return small},
  col:{NAVY,SKYB,GUN,GREY,PALE,RUST,DARK,RUBBER,BRASS,WHITE,YELLOW,RED,OLIVE,CANVAS}};
return api})();
