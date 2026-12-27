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
const geom=(p,u,i,n)=>{const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(i);if(n)g.setAttribute('normal',new T.Float32BufferAttribute(n,3));else g.computeVertexNormals();return g};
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
const lathe=(p,n=16)=>{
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
// a smooth skin through rings of points. rings[i][j]=[x,y,z], all with the same number of points; closed all the way round
function loft(rings,c,kd=54,o={}){
  const p=[],u=[],ix=[],m=rings[0].length,q=o.uv||1;let run=0;
  rings.forEach((r,i)=>{
    if(i)run+=Math.hypot(r[0][0]-rings[i-1][0][0],r[0][1]-rings[i-1][0][1],r[0][2]-rings[i-1][0][2]);
    let a=0;
    for(let j=0;j<=m;j++){const e=r[j%m];if(j){const f=r[(j-1)%m];a+=Math.hypot(e[0]-f[0],e[1]-f[1],e[2]-f[2])}p.push(...e);u.push(run*q,a*q)}
  });
  for(let i=0;i<rings.length-1;i++)for(let j=0;j<m;j++){const a=i*(m+1)+j,b=a+m+1;o.flip?ix.push(a,b,a+1,a+1,b,b+1):ix.push(a,a+1,b,a+1,b+1,b)}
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
  const a=L[L.length-1],e=[a[0]+.02,a[1]*.5,a[2]-a[1]*.25,a[3]*.1,a[4]||0];
  return loft([...L,e].map(ringOf),c,o.kd??54,{uv:o.uv??2.6,flip:o.flip})
}
/* a sheet of steel over two lists of lines, with holes. at(u,v,in) gives the spot, that far in from the outside.
   o.cut(u,v): a clean hole, whole squares. o.f(u,v): above 0 is torn away, with a ragged edge that is bent by o.curl metres.
   o.t: how thick it is; o.c and o.ci: colour outside and inside. Without ci there is no inside */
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
  if(rim.length){
    const p=[],uv=[],ix=[];
    for(const[a,b]of rim){const i=p.length/3;p.push(...P(...a,0),...P(...b,0),...P(...b,t),...P(...a,t));uv.push(0,0,1,0,1,t,0,t);ix.push(i,i+1,i+2,i,i+2,i+3,i,i+2,i+1,i,i+3,i+2)}
    k.add(geom(p,uv,ix),RUST,0,null,55)
  }
}
const lines=(a,b,st)=>{const n=Math.max(1,Math.round((b-a)/st));return Array.from({length:n+1},(_,i)=>mix(a,b,i/n))};

/* ---------- planes ----------
   They point along +z; y 0 is the middle of the body and z 0 is by the wings. o:
   big      a three-seat bomber with a long glasshouse and a turret, not a fighter
   fold     wings folded back along the body, as in the hangar
   l, r     0: that wing is gone. gear 0: wheels up. prop: 'bent' or 0. stand: lifted onto its wheels, tail down
   c        the paint on top */
function star(x,y,z,rx,ry,rz,r){
  tilt(x,y,z,rx,ry,rz,()=>{
    put(disc(r,.012,24),'#2b4560',47,0,0,0,PI/2);
    const s=new T.Shape;
    for(let i=0;i<10;i++){const a=i/10*TAU,q=i%2?r*.38:r*.97;i?s.lineTo(S(a)*q,C(a)*q):s.moveTo(0,q)}
    put(new T.ShapeGeometry(s),WHITE,47,0,0,.012)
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
function plane(o={}){
  const B=o.big?1:0,q=B?1.22:1,top=o.c||NAVY,A=new T.Color(top),D=new T.Color(SKYB),tmp=new T.Color;
  const skin=(x,y,z)=>tmp.copy(D).lerp(A,ss(-.5,-.05,y+.18*n3(x*2,y*2,z*2))).multiplyScalar(.85+.3*n3(x*1.3,y*1.3,z*1.3));
  // body: [z, half width, top, bottom, how square]
  const F=B?[[1.75,.92,.92,-1],[1.2,.93,.94,-1.12],[0,.92,.96,-1.24],[-1.4,.86,.98,-1.22],[-2.6,.76,1,-1.05],[-3.6,.62,.92,-.72],[-4.8,.42,.72,-.36],[-6,.24,.55,-.1],[-6.8,.06,.4,.1]]
    :[[1.55,.86,.86,-.92],[1,.86,.9,-1],[.2,.83,.95,-1.04],[-.8,.78,1.02,-.98],[-1.8,.67,.98,-.8],[-3,.5,.8,-.5],[-4.3,.3,.58,-.2],[-5.3,.16,.46,.02],[-5.9,.05,.36,.16]];
  const m=small?12:22,rg=([z,w,t,b])=>Array.from({length:m},(_,i)=>{const a=i/m*TAU,s=S(a),c=C(a),g=.88;return[Math.sign(s)*Math.abs(s)**g*w,(t+b)/2+Math.sign(c)*Math.abs(c)**g*(t-b)/2,z]});
  loft(F.map(rg),skin,54,{uv:2.6,flip:1});
  // the engine: a cowling, two rings of cylinders, and flaps that let the air out
  const n0=B?1.75:1.55,R=B?.98:.9,cz=n0+1.75;
  put(lathe([[R*.96,-.05],[R*1.03,.2],[R*1.03,1],[R*.98,1.45],[R*.86,1.72],[R*.78,1.76],[R*.72,1.7],[R*.74,1.3],[R*.9,.9],[R*.9,.1]],26),(x,y,z)=>tmp.copy(D).lerp(A,ss(.35,-.15,z)),54,0,0,n0,PI/2);
  put(disc(R*.9,.05,20),DARK,55,0,0,n0+.5,PI/2);
  put(lathe([[0,.62],[.16,.6],[.2,.4],[.32,.3],[.36,-.2],[0,-.2]],14),GREY,55,0,0,n0+1,PI/2);
  for(let r=0;r<(small?1:2);r++)for(let i=0;i<9;i++){
    const a=(i+r*.5)/9*TAU;
    tilt(0,0,n0+1.12-r*.3,0,0,a,()=>{
      put(disc(.13,.44,9),DARK,55,0,.5,0);
      for(let j=0;j<(small?2:5);j++)put(disc(.17,.022,9),GREY,55,0,.34+j*.08,0)
    })
  }
  for(let i=0;i<14;i++){const a=i/14*TAU;if(C(a)<-.7)continue;box(.34,.3,.025,S(a)*R*1.04,C(a)*R*1.04,n0-.1,top,{rz:-a,rx:0})}
  if(o.prop!==0)propeller(cz+.1,B?2:1.95,o);
  // the glasshouse, with its frames
  const gz=B?[[.95,.38,.98],[.35,.52,1.62],[-.6,.52,1.72],[-1.6,.5,1.72],[-2.5,.46,1.62]]:[[.75,.34,.94],[.25,.44,1.44],[-.5,.46,1.56],[-1.15,.42,1.45],[-1.75,.26,1.06]];
  const gr=([z,w,t])=>{const y=.78;return Array.from({length:12},(_,i)=>{const a=i/12*TAU;return[S(a)*w,y+Math.max(-.12,C(a))*(t-y),z]})};
  if(!o.open){
    loft([[gz[0][0]+.12,.2,.84],...gz,[gz[4][0]-.1,.2,.9]].map(gr),'#16323c',56,{flip:1});
    for(const e of gz)pipe(gr(e).filter(v=>v[1]>.76).sort((a,b)=>a[0]-b[0]),.022,top,54,4);
    for(const s of[-1,0,1])pipe(gz.map(e=>[s*e[1]*.8,s?.78+(e[2]-.78)*.6:e[2],e[0]]),.018,top,54,4)
  }else{ // open to the sea: a seat, a headrest and the windscreen
    put(new T.CylinderGeometry(.46,.44,.1,seg(16)),DARK,47,0,.93,-.3,0,0,0);
    box(.5,.7,.1,0,1.1,-.72,OLIVE,{kd:47,rx:-.12});
    pipe([[-.42,.8,.35],[-.34,1.35,.2],[0,1.5,.15],[.34,1.35,.2],[.42,.8,.35]],.025,top,54,5);
    put(new T.PlaneGeometry(.7,.55),'#16323c',56,0,1.12,.33,-.35)
  }
  if(B){ // a turret at the back of the glasshouse
    put(ball(.5,18),'#16323c',56,0,1.42,-3.05);
    for(const a of[0,PI/2])put(ring(.505,.02,24),top,54,0,1.42,-3.05,0,a);
    pole([.12,1.5,-3.4],[.12,1.72,-4.35],.03,.03,DARK,6)
  }
  // wings: a short middle piece, and outer ones that can fold
  const ch=B?3.2:2.75,X0=.55,X1=B?2.9:2.2,X2=B?8.2:6.5,wy=B?-.55:-.62,zf=B?1.35:1.15;
  for(const s of[-1,1]){
    const on=s>0?o.l:o.r;
    if(on===0){for(let i=0;i<4;i++)pole([s*.7,wy+.05,zf-.5-i*.55],[s*(1.1+hash(i,s)*.7),wy+(hash(s,i)-.5)*.3,zf-.55-i*.55],.05,.02,RUST,5);continue}
    const wing=(x)=>[x,mix(ch,ch*.5,ss(X1,X2,x)*.9+(x>X1?.1*(x-X1)/(X2-X1):0)),mix(zf,zf-.55,cl((x-X1)/(X2-X1),0,1)),mix(.15,.09,x/X2)];
    const flip=s<0,mir=L=>L.map(([x,c,z,t,y=0])=>[s*x,c,z,t,y]);
    const under=(x,y,z)=>tmp.copy(D).lerp(A,ss(-.03,.03,y)).multiplyScalar(.85+.3*n3(x*1.1,3,z*1.1));
    tilt(0,wy,0,0,0,0,()=>foil(mir([X0,mix(X0,X1,.5),X1].map(wing)),under,{flip}));
    const outer=()=>{
      const xs=small?[0,.5,.9,1]:[0,.25,.5,.75,.9,.97,1];
      foil(mir(xs.map(t=>{const w=wing(mix(X1,X2,t));w[0]-=X1;if(t>.8){const e=Math.sqrt(1-((t-.8)/.23)**2);w[2]-=w[1]*(1-e)*.4;w[1]*=e}return w})),under,{flip});
      const mid=(X2-X1)*.62;
      star(s*mid,.17,zf-1.35,-PI/2,0,0,B?.75:.62);
      if(!small)star(s*mid,-.16,zf-1.35,PI/2,0,0,B?.75:.62);
      if(!B)for(let i=0;i<3;i++)pole([s*(.35+i*.24),0,zf-.3],[s*(.35+i*.24),0,zf+.35-i*.09],.035,.035,DARK,6);
      // a line where the flaps begin
      box((X2-X1)*.8,.02,.03,s*(X2-X1)*.44,.075,zf-ch*.62,DARK,{kd:47,ry:s*.03})
    };
    if(o.fold)tilt(s*X1,wy+.1,zf-1.1,0,s*(PI/2-.07),0,()=>tilt(0,0,0,-PI/2+.12,0,0,()=>tilt(0,0,.2,0,0,0,outer)));
    else tilt(s*X1,wy,0,0,0,s*(.11+(on||0)),outer)
  }
  // tail
  const tz=B?-5.15:-4.45,ts=B?3:2.45;
  for(const s of[-1,1])tilt(0,.36,0,0,0,0,()=>foil([[s*.08,1.7*q,tz+.35,.1],[s*ts*.75,1.25*q,tz,.09],[s*ts*.95,.8*q,tz-.25,.08],[s*ts,.35*q,tz-.5,.06]],skin,{flip:s<0}));
  tilt(0,.3,0,0,0,PI/2,()=>foil([[.1,2*q,tz+.45,.09],[1.05*q,1.55*q,tz-.05,.09],[1.55*q,1.05*q,tz-.4,.08],[1.75*q,.45*q,tz-.8,.06]],top));
  star(.72*(B?.9:.86),.15,-2.35,0,PI/2-.14,0,.42);star(-.72*(B?.9:.86),.15,-2.35,0,-PI/2+.14,0,.42);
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
  if(!small)pole([.2,1.2,B?-2:-1.6],[.2,2.2,B?-2:-1.6],.02,.01,DARK,4)
}
// on its own wheels on a deck at y 0, tail down
const stands=(o={})=>{const g=o.big?2.72:2.47;tilt(0,g*.985,0,-.17,0,0,()=>plane(o))};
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
    put(lathe([[.42,0],[.42,.08],[.2,.16],[.15,.9],[.2,1.05],[0,1.05]],14),GUN,54);
    tilt(0,1.3,0,-up,0,0,()=>{
      box(.2,.24,1,0,0,-.1,GUN,{kd:55});
      pole([0,0,.3],[0,0,1.9],.045,.035,DARK,8);
      put(disc(.24,.16,16),DARK,55,0,.3,-.05,PI/2);
      for(const s of[-1,1]){pipe([[s*.1,0,-.5],[s*.3,.02,-.75],[s*.26,-.05,-1.1]],.03,DARK,55,5);box(.4,.8,.03,s*.33,.05,.42,GREY,{ry:s*.15})}
    })
  })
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
function tractor(){ // the little tug that pushed planes about, front along +z
  box(1.5,.62,2.6,0,.72,0,YELLOW);box(1.3,.32,1,0,1.15,.65,YELLOW);box(1.1,.1,.5,0,1.1,-.45,DARK,{kd:47});box(1.1,.5,.1,0,1.35,-.75,DARK,{kd:47,rx:-.15});
  for(const s of[-1,1])for(const e of[-1,1])wheel(s*.78,.42,e*.8,.42,.28);
  put(ring(.24,.03,18),DARK,47,0,1.5,-.02,.9);pole([0,1.15,.2],[0,1.5,-.02],.03,.03,DARK,6);
  for(const s of[-1,1])put(disc(.13,.1,12),WHITE,56,s*.45,1.02,1.32,PI/2);
  box(1.6,.16,.2,0,.5,1.4,GUN)
}
function motor(){ // a spare plane engine on a stand
  for(const s of[-1,1]){pole([s*.7,0,-.6],[s*.4,1.3,0],.06,.06,YELLOW,6);pole([s*.7,0,.7],[s*.4,1.3,0],.06,.06,YELLOW,6);pole([s*.7,.08,-.6],[s*.7,.08,.7],.06,.06,YELLOW,6)}
  tilt(0,1.45,0,0,0,0,()=>{
    put(lathe([[0,.7],[.12,.68],[.14,.4],[.32,.3],[.38,-.35],[.3,-.55],[0,-.55]],16),GREY,55,0,0,0,PI/2);
    for(let r=0;r<2;r++)for(let i=0;i<9;i++)tilt(0,0,.12-r*.32,0,0,(i+r*.5)/9*TAU,()=>{put(disc(.13,.4,9),DARK,55,0,.52,0);for(let j=0;j<(small?2:5);j++)put(disc(.175,.022,10),PALE,55,0,.38+j*.075,0);if(!small)pole([.09,.72,.05],[.06,.25,.35],.02,.02,BRASS,4)})
  })
}

/* ---------- the submarine ----------
   In its own space: z along (bow +z), y 0 in the middle of the pressure hull. Broken open behind the tower */
const SUB={r:2.7,z0:-25,z1:25,floor:-1.35,tower:[4,10]};
const subR=z=>z>12?SUB.r*Math.sqrt(Math.max(.02,1-((z-12)/14.2)**2.2)):z<-8?SUB.r*Math.sqrt(Math.max(.02,1-((-8-z)/18)**2.1)):SUB.r;
const jagS=(a,z)=>.3*S(a*5+z)+.22*S(a*11+1)+.16*S(z*3.1);
// the crack goes most of the way round. a: angle from straight up, toward +x
const subGone=(z,a)=>Math.max(1-Math.hypot((z+4.5)/4.1,(a-.75)/1.5)+jagS(a,z)*.4,1-Math.hypot((z-20.5)/1.5,(a-.2)/.7)+jagS(a,z)*.2);
function subShell(){
  const steel=(x,y,z)=>new T.Color(y<-.9?'#6b3b33':'#56646b').multiplyScalar(.8+.4*n3(x*.6,y*.6,z*.6));
  const Z=[...lines(-25.8,-10,1.6),...lines(-9.3,.4,small?.7:.4),...lines(1.4,18,1.6),...lines(18.6,22.5,small?.7:.4),...lines(23.2,26,.7)];
  sheet(Z,lines(-PI,PI,PI/(small?12:22)),(z,a,off)=>{const r=Math.max(.05,subR(z)-off);return[S(a)*r,C(a)*r,z]},{f:subGone,t:.16,curl:.9,c:steel,ci:'#8b9a94',uv:(z,a)=>[z,a*2.7]});
  // the outer hull: a flat deck on top, with slots, and a tank down each side
  const dk=z=>1.15*Math.min(1,Math.sqrt(Math.max(0,(27-z)/9)),Math.sqrt(Math.max(0,(z+26)/12)));
  sheet(lines(-23,26.5,small?1.6:.8),[-1,-.5,0,.5,1],(z,x,off)=>[x*dk(z)*1.05,3.12-off,z],{f:(z,x)=>1-Math.abs(z+4.4)/(3.4+.8*S(x*7)),t:.1,c:'#4c5860',ci:'#4c5860',curl:.4,uv:(z,x)=>[z,x*1.2]});
  for(const s of[-1,1])for(const[a,b]of[[-22,-8.4],[-.6,26]]){
    const L=lines(a,b,1);
    sheet(L,[0,.5,1],(z,v,off)=>[s*(dk(z)*mix(1.05,1.12,v)-off),mix(3.12,Math.sqrt(Math.max(.1,subR(z)**2-(dk(z)*1.12)**2))-.05,v),z],{t:.05,c:steel,uv:(z,v)=>[z,v]});
    if(!small)for(let z=a+1.5;z<b-3;z+=1.1)box(.05,.16,.6,s*dk(z)*1.09,2.92,z,DARK,{kd:47,ry:0})
  }
  for(const s of[-1,1])loft(lines(-15,15,2.5).map(z=>{const q=Math.sqrt(Math.max(0,1-(z/15.6)**2));return Array.from({length:10},(_,i)=>{const a=i/10*TAU;return[s*(2.35+S(a)*.95*q),-.75+C(a)*1.45*q,z]})}),steel,54,{flip:1});
  // tower
  const tw=(y,e=0)=>Array.from({length:20},(_,i)=>{const a=i/20*TAU;return[S(a)*(1.05+e),y,7+C(a)*(C(a)>0?2.7:3)*(1+e*.4)]});
  loft([tw(2.7),tw(4.2),tw(5.6),tw(5.7,.12),tw(5.9,.12)],steel,54);
  loft([tw(5.9,.04),tw(5.05,-.06),tw(5,-.9)],'#4c5860',54);
  for(const[x,z,h]of[[0,7.4,9.4],[.12,6.4,8.6]]){pole([x,4.9,z],[x,h,z],.13,.09,PALE,10);put(ball(.12,10),DARK,56,x,h,z)}
  pole([-.3,5,5.4],[-.3,8,5.2],.05,.03,GUN,6);
  rail([[-.9,5.8,4.6],[-.6,5.8,3.9],[.6,5.8,3.9],[.9,5.8,4.6]],1,GUN);
  wire([0,8.4,6.4],[0,3.3,-20],.025,1.4);wire([0,9.2,7.4],[0,3.3,25.6],.025,.6);
  // a deck gun, planes and rudders, two screws
  tilt(0,3.12,13.4,0,.35,0,()=>{put(lathe([[.7,0],[.7,.15],[.34,.3],[.3,.8],[0,.8]],16),GUN,54);tilt(0,1.05,0,-.12,0,0,()=>{box(.5,.45,1.1,0,0,-.2,GUN);pole([0,.05,.2],[0,.05,3.1],.13,.08,GUN,12);pole([0,.05,3],[0,.05,3.25],.12,.12,DARK,12)});for(const s of[-1,1])put(ring(.2,.02,16),PALE,55,s*.45,1.1,-.3,0,PI/2)});
  for(const s of[-1,1]){
    foil([[s*.6,1.6,21.4,.09,.6],[s*3.3,1.1,21.1,.07,.6]],'#56646b',{uv:1,flip:s<0});
    foil([[s*.4,1.8,-22.4,.09,0],[s*3,1.2,-22.8,.07,0]],'#56646b',{uv:1,flip:s<0});
    pole([s*1.5,-.9,-14],[s*1.5,-.9,-22.6],.13,.13,GUN,8);
    tilt(s*1.5,-.9,-22.8,0,0,s,()=>{put(ball(.24,10),BRASS,55);for(let i=0;i<4;i++)tilt(0,0,0,0,0,i*PI/2,()=>tilt(0,.62,0,0,.7,0,()=>put(ball(.5,12).scale(.5,1,.07),BRASS,55)))})
  }
  tilt(0,0,0,0,0,PI/2,()=>{foil([[.4,2,-23,.1],[2.9,1.4,-23.4,.08]],'#56646b',{uv:1});foil([[-.4,2,-23,.1],[-2.6,1.4,-23.4,.08]],'#56646b',{uv:1,flip:1})});
  for(const s of[-1,1])for(const y of[-.55,.55])put(ring(.42,.05,18),DARK,55,s*.62,y,25,0,s*.28);
  // its number, on the tower
  api.signs.push({t:'SMALL FRY',w:2.4,x:1.17,y:4.6,z:7,ry:PI/2},{t:'SMALL FRY',w:2.4,x:-1.17,y:4.6,z:7,ry:-PI/2})
}
function subRooms(lamp){
  const f=SUB.floor,half=y=>Math.sqrt(Math.max(.1,(SUB.r-.2)**2-y*y));
  // floor plates, ribs, pipes along the roof
  sheet([...lines(-21,-8.5,1.5),...lines(-7.8,-.6,.6),...lines(.5,22,1.5)],[-1,0,1],(z,x,off)=>[x*Math.min(half(f),Math.sqrt(Math.max(.1,(subR(z)-.2)**2-f*f))),f-off,z],{f:(z,x)=>x>0?1-Math.hypot((z+4.5)/3.4,(x-1.1)/.9):-1,t:.08,c:'#6d7a7a',ci:'#6d7a7a',curl:-.3,uv:(z,x)=>[z,x*2]});
  for(let z=-21;z<23;z+=1.5){if(z>-9&&z<.2)continue;const r=subR(z)-.24;put(ring(r,.07,small?18:36),'#74847e',54,0,0,z)}
  for(const[x,y,r,c]of[[-.9,2.05,.07,RED],[-.65,2.15,.05,PALE],[.8,2.1,.08,'#5f7f86'],[1.05,1.95,.04,BRASS],[0,2.3,.05,GUN]])for(const[a,b]of[[-19,-8.6],[.2,17]])pole([x,y,a],[x,y,b],r,r,c,6);
  // two walls with round doors
  for(const z of[1.2,11.4]){
    const s=new T.Shape;s.absarc(0,0,SUB.r-.2,0,TAU);const h=new T.Path;h.ellipse(0,.02,.85,1.32,0,TAU);s.holes.push(h);
    const g=new T.ExtrudeGeometry(s,{depth:.14,bevelEnabled:false,curveSegments:seg(28)});put(g,'#8b9a94',54,0,0,z-.07);
    put(ring(1,.08,30).scale(.88,1.36,1),GUN,54,0,.02,z);
    tilt(.95,.02,z+.1,0,-2.2,0,()=>{put(new T.CylinderGeometry(1,1,.1,seg(28)).scale(.85,1,1.32),'#7f8d88',54,.85,0,0,PI/2);put(ring(.3,.03,18),PALE,55,.85,0,.12)})
  }
  // control room: the periscope with its handles, wheels, dials, a chart table and one stool
  pole([0,f,7.4],[0,2.6,7.4],.16,.16,PALE,14);
  tilt(0,.25,7.4,0,.5,0,()=>{box(.34,.5,.36,0,0,.12,GUN);for(const s of[-1,1])pole([s*.17,-.1,.12],[s*.62,-.12,.12],.035,.04,DARK,8);put(disc(.07,.12,10),DARK,56,-.07,.1,.34,PI/2);put(disc(.07,.12,10),DARK,56,.09,.1,.34,PI/2)});
  pole([.12,1.2,6.4],[.12,2.6,6.4],.12,.12,PALE,10);
  for(const s of[-1,1]){
    for(let i=0;i<(small?3:6);i++){const z=2.6+i*1.35;tilt(s*2.02,.1+(i%2)*.5,z,0,-s*PI/2,0,()=>{put(disc(.24,.08,20),BRASS,55,0,0,0,PI/2);put(disc(.2,.1,20),WHITE,47,0,0,.005,PI/2);box(.02,.15,.01,.02,.05,.06,RED,{kd:47,rz:i})})}
    for(let i=0;i<4;i++){const z=3.2+i*1.9;pole([s*2.2,-.5,z],[s*1.75,-.5,z],.03,.03,GUN,5);put(ring(.24,.03,16),[RED,BRASS,PALE,RED][i],55,s*1.75,-.5,z,0,PI/2);if(!small)for(let j=0;j<3;j++)tilt(s*1.75,-.5,z,j*PI/3,0,0,()=>pole([0,-.24,0],[0,.24,0],.018,.018,GUN,4))}
  }
  box(1,.08,1.5,1.35,-.45,4.2,'#7a6a52',{kd:47});box(.9,.7,1.3,1.4,-.9,4.2,GUN);box(.75,.01,1.1,1.3,-.4,4.2,WHITE,{kd:47,ry:.1});
  for(const z of[2.9,3.9]){pole([-1.3,f,z],[-1.3,-.7,z],.05,.05,GUN,6);put(disc(.24,.08,14),RED,47,-1.3,-.68,z)}
  // forward: four tubes, spare torpedoes, bunks hung over them
  for(const s of[-1,1])for(const y of[-.55,.6]){
    pole([s*.68,y,19],[s*.68,y,24],.4,.4,GUN,16);
    put(lathe([[0,-.08],[.3,-.08],[.45,0],[.47,.1],[.4,.14]],20),BRASS,55,s*.68,y,18.9,PI/2);
    put(ring(.17,.025,14),RED,55,s*.68,y,18.72)
  }
  for(const s of[-1,1]){
    tilt(s*1.65,-.85,15.2,0,0,0,()=>torpedo(5,.27));
    for(const z of[13.6,16.6])box(.7,.1,.2,s*1.75,-1.14,z,GUN);
    for(const y of[-.1,1.05]){box(.75,.06,2,s*1.75,y,14.8,PALE);box(.7,.14,1.9,s*1.75,y+.1,14.8,CANVAS,{kd:47});box(.6,.12,.36,s*1.75,y+.2,15.6,WHITE,{kd:47});for(const z of[13.8,15.8])pole([s*1.42,y,z],[s*1.5,2,z],.02,.02,GUN,4)}
  }
  // aft: two long diesels with a walk between them
  for(const s of[-1,1]){
    box(1.05,1.25,7.4,s*1.32,-.75,-14.2,'#5f7f86');box(.8,.35,7,s*1.32,.05,-14.2,GUN);
    for(let i=0;i<6;i++){const z=-17.2+i*1.2;put(disc(.24,.3,12),PALE,55,s*1.32,.34,z);pole([s*1.55,.2,z],[s*1.85,.75,z],.09,.09,RUST,7);if(!small)put(ring(.12,.025,10),BRASS,55,s*.78,-.35,z,0,PI/2)}
    pole([s*1.85,.8,-18],[s*1.85,.8,-10.4],.17,.17,RUST,9);
    for(let i=0;i<3;i++)tilt(s*.78,-.75,-16.4+i*2.2,0,-s*PI/2,0,()=>box(.8,.5,.05,0,0,0,GREY))
  }
  box(1.5,1.6,.1,0,.1,-19.4,GUN);
  for(let i=0;i<8;i++)tilt(-.5+i%4*.34,.4-Math.floor(i/4)*.45,-19.33,0,0,0,()=>{put(disc(.13,.04,14),BRASS,55,0,0,0,PI/2);put(disc(.105,.05,14),WHITE,47,0,0,.005,PI/2)});
  // and the reason it came
  tilt(-1.2,f,9.8,0,.4,0,()=>{put(lathe([[0,0],[.34,0],[.36,.9],[.3,1],[0,1.02]],16),PALE,54);for(const y of[.2,.8])put(ring(.36,.03,18),GUN,55,0,y,0,PI/2);box(.4,.22,.01,0,.5,.36,WHITE,{kd:47})});
  lamp(0,2.1,6.2,'#ff5648',1.5,9);lamp(0,2.05,14.2,'#cfe6ff',1.4,10);lamp(0,2.05,-14,'#ffd9a0',1.4,10)
}
function inSub(x,y,z){
  if(z<-26||z>26.5||y>6||y<-3)return false;
  const r=Math.hypot(x,y),R=subR(z);
  if(y>2.5&&z>3.9&&z<9.8){const e=Math.hypot(x/1.1,(z-7)/(z>7?2.7:3));if(e<1)return true}
  if(Math.abs(y-3.1)<.2&&Math.abs(x)<1.2&&Math.abs(z+4.4)>3.2)return true;
  if(r<R+.12&&r>R-.3&&subGone(z,Math.atan2(x,y))<=0)return true;
  if(r>R&&Math.abs(z)<14.6&&Math.hypot((Math.abs(x)-2.35)/.95,(y+.75)/1.45)<1&&subGone(z,Math.atan2(x,y))<=0)return true;
  if(r>=R)return false;
  if(y<SUB.floor&&y>SUB.floor-.4&&!(x>0&&Math.abs(z+4.5)<3))return true;
  for(const w of[1.2,11.4])if(Math.abs(z-w)<.22&&Math.hypot(x/.85,(y-.02)/1.32)>1)return true;
  if(z<-10.4&&z>-18&&Math.abs(x)>.76&&y<.4||z<-19.2)return true;
  if(z>12.4&&z<17.8&&Math.abs(x)>1.32&&y<1.4)return true;
  return z>18.7||Math.hypot(x,z-7.4)<.3
}
const api={use,tilt,by,put,box,lathe,ball,ring,disc,pole,pipe,wire,rail,loft,foil,sheet,lines,seg:n=>seg(n),
  plane,stands,inPlane,star,wheel,quad,single,bomb,torpedo,tractor,motor,SUB,subShell,subRooms,inSub,signs:[],
  get k(){return k},get small(){return small},
  col:{NAVY,SKYB,GUN,GREY,PALE,RUST,DARK,RUBBER,BRASS,WHITE,YELLOW,RED,OLIVE,CANVAS}};
return api})();
