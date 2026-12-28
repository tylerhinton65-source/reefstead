/* PROTOTYPE, not loaded by the game: rounded versions of the starter rooms, to look at (Tyler, Dec 27 2026: early bases look blocky).
   SOFT.style picks one: '' is the game as it is, 'soft' has rounded corners and a rolled roof edge, 'shell' has bigger corners and a
   curved roof with a round skylight. Both keep the 5 by 5 squares, the doors, the floor height and the walls furniture stands against.
   Every wall is one smooth surface: a place on it is `x` along the side and `y` up, and `at` says where that is in the room. */
const SOFT=(()=>{
const T=THREE,PI=Math.PI,TAU=PI*2,S=Math.sin,C=Math.cos;
const{C:{GRY,STL,COR,TEA,RED}}=MODELS,{PIECES,bits:{hatch,doorFrame,legs}}=ROOMS,{INK,AQUA,PEARL,PANEL,WARM}=SHELL;
const HUL='#dfe6e5',SILVER='#b4c0c3',PET='#8399a0',GLOW='#fff0d4',THICK=.3,TOP=3.585;
const LOOKS={soft:{r:1,roll:.6},shell:{r:1.5,roll:1,vault:1,y0:2.05,out:4.15,in:3.78,n:2.3}};

/* ---- surfaces: f(x,y) gives a point, P is a grid of [x,y] places, rows of the same length ---- */
function sheet(k,f,rows,c,kind,flip,glow=0,glass){
  const p=[],n=[],u=[],ix=[],W=rows[0].length,e=.004,a=new T.Vector3,b=new T.Vector3;
  for(const R of rows)for(const[x,y]of R){
    const q=f(x,y),q1=f(x+e,y),q0=f(x-e,y),r1=f(x,y+e),r0=f(x,y-e);
    a.set(q1[0]-q0[0],q1[1]-q0[1],q1[2]-q0[2]);
    b.set(r1[0]-r0[0],r1[1]-r0[1],r1[2]-r0[2]);
    a.cross(b).normalize().multiplyScalar(flip?-1:1);
    p.push(...q);
    n.push(a.x,a.y,a.z);
    u.push(x,y)
  }
  for(let j=0;j<rows.length-1;j++)for(let i=0;i<W-1;i++){
    const A=j*W+i,B=A+1,D=A+W,E=D+1;
    flip?ix.push(A,D,B,B,D,E):ix.push(A,B,D,B,E,D)
  }
  const g=new T.BufferGeometry;
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('normal',new T.Float32BufferAttribute(n,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(u,2));
  g.setIndex(ix);
  glass?k.gl(g):k.add(g,c,glow,null,kind)
}
const span=(a,b,n)=>Array.from({length:n+1},(_,i)=>a+(b-a)*i/n);
// a rounded opening: its middle x,y, size and corner; the point at angle t (0 is up)
function ringAt(o,t){
  const s=S(t),c=C(t),a=o.w/2-o.r,b=o.h/2-o.r;
  // walk out along the ray until the rounded box ends
  let lo=0,hi=9;
  for(let i=0;i<26;i++){const m=(lo+hi)/2,q=Math.max(0,Math.abs(s*m)-a),w=Math.max(0,Math.abs(c*m)-b);Math.hypot(q,w)>o.r||Math.abs(s*m)>o.w/2||Math.abs(c*m)>o.h/2?hi=m:lo=m}
  return[o.x+s*lo,o.y+c*lo]
}
function angles(o,B,n=64){
  const L=Array.from({length:n},(_,i)=>i/n*TAU);
  if(B)for(const x of[B[0],B[1]])for(const y of[B[2],B[3]])L.push((Math.atan2(x-o.x,y-o.y)+TAU)%TAU);
  L.sort((a,b)=>a-b);
  return[...L.filter((t,i)=>!i||t-L[i-1]>1e-3),TAU]
}
// the wall between an opening and the edges x0,x1,y0,y1
function holed(k,f,o,B,c,kind,flip){
  const A=angles(o,B),edge=t=>{const s=S(t),q=C(t),m=Math.min(s>1e-6?(B[1]-o.x)/s:s<-1e-6?(B[0]-o.x)/s:9e9,q>1e-6?(B[3]-o.y)/q:q<-1e-6?(B[2]-o.y)/q:9e9);return[o.x+s*m,o.y+q*m]};
  sheet(k,f,span(0,1,7).map(j=>A.map(t=>{const a=ringAt(o,t),b=edge(t);return[a[0]+(b[0]-a[0])*j,a[1]+(b[1]-a[1])*j]})),c,kind,flip)
}
const fillIn=(k,f,o,c,kind,flip,g,glass)=>sheet(k,f,[.001,.2,.4,.6,.8,1].map(j=>angles(o).map(t=>{const a=ringAt(o,t);return[o.x+(a[0]-o.x)*j,o.y+(a[1]-o.y)*j]})),c,kind,flip,g,glass);
class Loop extends T.Curve{
  constructor(P){super();this.P=P}
  getPoint(t,v=new T.Vector3){const n=this.P.length,u=(t%1+1)%1*n,i=Math.floor(u)%n,a=this.P[i],b=this.P[(i+1)%n],f=u-Math.floor(u);return v.set(a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,a[2]+(b[2]-a[2])*f)}
}
const loop=(k,P,r,c,g=0,n=8,kind)=>k.add(new T.TubeGeometry(new Loop(P),P.length,r,n,true),c,g,null,kind);

/* ---- a room ---- */
function room(k,sp){
  const Q=LOOKS[SOFT.style],W=Math.max(...sp.cells.map(c=>c.x))*5+2.5,D=Math.max(...sp.cells.map(c=>c.z))*5+2.5,r=Q.r,
    held=sp.cells.some(c=>c.top),vault=Q.vault&&!held;
  // the round skylight of a curved roof, and where its rim lies for each place on the outline
  const small=Math.min(W,D),E=small>3?{X:2.05,Z:2.05,r:2.05}:W==D?{X:1.05,Z:1.05,r:1.05}:W>D?{X:3.3,Z:1.05,r:1.05}:{X:1.05,Z:3.3,r:1.05};
  // side d, x along it, `dep` in from the outside
  const line=(d,x,dep,X,Z,r,k0=1)=>{
    const F=X-r,s=Math.sign(x)||1,over=Math.max(0,Math.abs(x)-F),a=over/r,cx=over?s*F:x,nx=s*S(a),nz=C(a),lx=cx+nx*(r-dep),lz=Z-r+nz*(r-dep),q=d*PI/2;
    return[lx*C(q)+lz*S(q),-lx*S(q)+lz*C(q)]
  };
  const half=d=>d%2?[D,W]:[W,D],end=d=>half(d)[0]-r+r*PI/4;
  const eye=(d,x)=>{
    const[X]=half(d),[A,B]=d%2?[E.Z,E.X]:[E.X,E.Z],F=X-r,f=A-E.r,s=Math.sign(x)||1,over=Math.max(0,Math.abs(x)-F);
    return line(d,over?s*(f+over/r*E.r):x/F*f,0,A,B,E.r)
  };
  // the height a wall leaves the upright and bends in, and how far
  const roll=y=>{const y0=TOP-Q.roll;return y<=y0?0:Q.roll*(1-Math.sqrt(Math.max(0,1-((y-y0)/Q.roll)**2)))};
  const at=(d,x,y,inn)=>{
    const[X,Z]=half(d),dep=inn===undefined?0:inn,p=line(d,x,dep+(vault||dep>=THICK?0:roll(y)),X,Z,r);
    if(!vault||y<=Q.y0)return[p[0],y,p[1]];
    const H=Q.out+(Q.in-Q.out)*Math.min(1,dep/THICK)-Q.y0,m=(1-Math.min(1,(y-Q.y0)/H)**Q.n)**(1/Q.n),o=eye(d,x);
    return[o[0]+(p[0]-o[0])*m,y,o[1]+(p[1]-o[1])*m]
  };
  const around=(n,f)=>[0,1,2,3].flatMap(d=>{const e=end(d);return places(d,n).slice(0,-1).map(x=>f(d,x))});
  // enough points on the bends, few on the straights
  const places=(d,n=6)=>{const F=half(d)[0]-r,e=end(d);return[...span(-e,-F,n),...span(-F,F,Math.round(F*2)).slice(1),...span(F,e,n).slice(1)]};
  const ring=(y,dep,n)=>around(n,(d,x)=>at(d,x,y,dep));

  const LOW=-.3,wallTop=vault?2.86:2.98,skins=[[0,HUL,0,false],[THICK,PANEL,15,true]];
  for(const c of sp.cells)c.e.forEach((e,d)=>{
    if(e=='open')return;
    const q=d*PI/2,xc=c.x*5*C(q)-c.z*5*S(q),x0=Math.max(-end(d),xc-2.5),x1=Math.min(end(d),xc+2.5),
      o=e=='pano'?{x:xc,y:1.5,w:Math.min(3.9,2*Math.min(xc-x0,x1-xc)-.1),h:2.35,r:.62}:e=='win'?{x:xc,y:1.72,w:2.9,h:1.62,r:.72}:e=='door'?{x:xc,y:1.13,w:1.66,h:2.4,r:.5}:null;
    for(const[dep,col,kind,flip]of skins){
      k.indoor=dep>0;
      const f=(x,y)=>at(d,x,y,dep),y1=dep?wallTop:vault?2.86:TOP-Q.roll;
      const y0=dep?0:LOW,mid=dep?y1:Math.max(y1,2.86);
      if(o)holed(k,f,o,[x0,x1,y0-.0001*(e=='door'&&dep?800:0),mid],col,kind,flip);
      else sheet(k,f,span(y0,mid,vault?8:6).map(y=>[x0,...places(d).filter(x=>x>x0+.01&&x<x1-.01),x1].map(x=>[x,y])),col,kind,flip)
    }
    k.indoor=true;
    if(o){
      const A=angles(o).slice(0,-1),edge=(dep,g=0)=>A.map(t=>{const[x,y]=ringAt({...o,w:o.w+g*2,h:o.h+g*2,r:o.r+g},t);return at(d,x,y,dep)});
      // through the thickness of the wall
      const f2=(t,dep)=>{const[x,y]=ringAt(o,t);return at(d,x,y,dep)};
      sheet(k,f2,span(0,THICK,2).map(q=>[...A,TAU].map(t=>[t,q])),'#eef2f0',15,false);
      if(e!='door'){
        loop(k,edge(-.02,.06),.095,SILVER,0,8,2);
        loop(k,edge(.13,-.03),.03,PET,0,6);
        loop(k,edge(THICK+.005,.045),.05,PEARL,0,8,15);
        loop(k,edge(THICK-.05,-.012),.012,AQUA,.95,5);
        fillIn(k,(x,y)=>at(d,x,y,.14),o,0,0,false,0,1);
        if(e=='pano')for(const s of o.w>3.4?[-1,1]:[0]){const P=span(o.y-o.h/2,o.y+o.h/2,8).map(y=>at(d,xc+s*o.w/6,y,.12));k.add(new T.TubeGeometry(new T.CatmullRomCurve3(P.map(p=>new T.Vector3(...p))),10,.032,6),HUL,0,null,0)}
      }else k.at(0,0,0,q,()=>k.at(xc,0,half(d)[1]-2.5,0,()=>{
        doorFrame(k,1.64,2.32,.47,.08,2.17,.36,'#dfe6e5',0);
        doorFrame(k,1.8,2.4,.56,.06,2.15,.05,COR,0,0,.018);
        k.bx(1.7,.03,.33,0,-.003,2.335,STL)
      }))
    }
    if(e=='hatch')k.at(0,0,0,q,()=>k.at(xc,0,half(d)[1]-2.5,0,()=>hatch(k,2.2,2.36)));
    // soft upright seams, so a plain wall is not one blank sheet
    if(!o&&e!='hatch')k.fine(()=>{
      for(const s of[-1.25,0,1.25])if(xc+s>x0+.2&&xc+s<x1-.2)sheet(k,(x,y)=>at(d,x,y,THICK+.004),[.2,1.1,2,vault?2.5:2.8].map(y=>[xc+s-.012,xc+s+.012].map(x=>[x,y])),'#aab4b4',15,true)
    })
  });

  /* floor, ceiling and roof */
  const cuts=n=>sp.cells.map(c=>[c,n?c.hd:c.hu]).filter(q=>q[1]).map(([c,h])=>h.t=='stairs'?[c.x*5,c.z*5,1.36]:[c.x*5+(h.x||0),c.z*5+(h.z||0),.62]),up=cuts(0),dn=cuts(1),
    flatAt=(P,H)=>{const s=new T.Shape(P.map(p=>new T.Vector2(p[0],-p[2])));for(const[x,z,q]of H){const o=new T.Path;o.absarc(x,-z,q,0,TAU,true);s.holes.push(o)}return new T.ShapeGeometry(s,24).rotateX(-PI/2)},
    under=g=>g.rotateX(PI).scale(1,1,-1);
  const eyes=vault?[]:sp.cells.filter(c=>!c.top&&!c.hu&&sp.t!='roomS').map(c=>[c.x*5,c.z*5,1.08]);
  k.indoor=true;
  { // the floor tells the surface effect how far the wall is (600 and up is a round room, graphics.js SHELLFX)
    const near=(g,f)=>{const u=g.attributes.uv,p=g.attributes.position;for(let i=0;i<u.count;i++)u.setXY(i,600+Math.max(0,f(p.getX(i),p.getZ(i))),0);return g};
    k.add(near(flatAt(ring(0,1.0,7),dn),()=>.7),'#ab7547',0,null,16);
    const A=ring(0,.28,7),B=ring(0,1.0,7),p=[],u=[],ix=[],n=A.length;
    for(let i=0;i<=n;i++)for(const[P,v]of[[A,0],[B,.7]]){const q=P[i%n];p.push(q[0],0,q[2]);u.push(600+v,0)}
    for(let i=0;i<n;i++){const a=i*2;ix.push(a,a+2,a+1,a+1,a+2,a+3)}
    const g=new T.BufferGeometry;
    g.setAttribute('position',new T.Float32BufferAttribute(p,3));
    g.setAttribute('normal',new T.Float32BufferAttribute(p.map((_,i)=>i%3==1?1:0),3));
    g.setAttribute('uv',new T.Float32BufferAttribute(u,2));
    g.setIndex(ix);
    k.add(g,'#ab7547',0,null,16)
  }
  const doors=sp.cells.flatMap(c=>c.e.map((e,d)=>e=='door'&&[d,c.x*5*C(d*PI/2)-c.z*5*S(d*PI/2)]).filter(Boolean));
  // skirting and the light above it, open at doorways
  for(let d=0;d<4;d++){
    let P=[[]];
    const stops=doors.filter(q=>q[0]==d).flatMap(q=>[q[1]-.93,q[1]+.93]),L=[...places(d,6),...stops].sort((a,b)=>a-b);
    for(const x of L){if(doors.some(q=>q[0]==d&&Math.abs(q[1]-x)<.92)){if(P[P.length-1].length)P.push([]);continue}
      P[P.length-1].push(x);if(stops.indexOf(x)%2==0)P.push([])}
    for(const X of P)if(X.length>1){
      const f=(o)=>(x,y)=>at(d,x,y,o);
      sheet(k,f(THICK+.045),[.0,.16].map(y=>X.map(x=>[x,y])),INK,15,true);
      sheet(k,(x,t)=>at(d,x,.16,THICK+.045*(1-t)),[0,1].map(y=>X.map(x=>[x,y])),INK,15,true);
      sheet(k,f(THICK+.008),[.166,.184].map(y=>X.map(x=>[x,y])),AQUA,5,true,.95)
    }
  }
  loop(k,ring(vault?2.9:2.8,THICK+.03,5),.035,PEARL,0,6,15);
  loop(k,ring(vault?2.95:2.86,THICK+.035,5),.016,WARM,.95,5);
  if(vault){
    // the ceiling is the inside of the roof
    for(const[dep,col,kind,flip]of skins){
      k.indoor=dep>0;
      const top=dep?Q.in:Q.out,y0=2.86,H=top-Q.y0,f0=Math.asin((y0-Q.y0)/H);
      for(let d=0;d<4;d++)sheet(k,(x,t)=>{
        const f=f0+(PI/2-f0)*Math.min(.9999,Math.max(0,t)),y=Q.y0+H*S(f);
        return at(d,x,y,dep)
      },span(0,1,12).map(t=>places(d,7).map(x=>[x,t])),dep?'#eceae3':col,kind,flip,dep?.05:0)
    }
    const O=around(10,(d,x)=>{const q=eye(d,x);return[q[0],0,q[1]]}),lift=(y,g=0)=>O.map(p=>{const l=Math.hypot(p[0],p[2])||1;return[p[0]*(1+g/l),y,p[2]*(1+g/l)]});
    k.indoor=false;
    loop(k,lift(Q.out+.02,.06),.14,SILVER,0,10,2);
    loop(k,lift(Q.out+.1,.2),.03,'#a8f4ff',1,6);
    k.indoor=true;
    loop(k,lift(Q.in+.02,.05),.09,PEARL,0,8,15);
    loop(k,lift(Q.in-.05,.12),.022,WARM,.95,5);
    { // through the roof
      const p=[],ix=[],A=lift(Q.in),B=lift(Q.out),n=A.length;
      for(let i=0;i<=n;i++)for(const P of[A,B])p.push(...P[i%n]);
      for(let i=0;i<n;i++){const a=i*2;ix.push(a,a+1,a+2,a+1,a+3,a+2)}
      const g=new T.BufferGeometry;
      g.setAttribute('position',new T.Float32BufferAttribute(p,3));
      g.setIndex(ix);
      g.computeVertexNormals();
      k.add(g,PEARL,0,null,15)
    }
    // the glass bulges up like a lens
    for(const[j0,j1]of[[0,1]]){
      const f=(i,j)=>{const n=O.length,a=O[((Math.floor(i)%n)+n)%n],b=O[(Math.floor(i)+1+n)%n],q=i-Math.floor(i),w=C(j*PI/2);return[(a[0]+(b[0]-a[0])*q)*w,Q.out+.05+.42*S(j*PI/2),(a[2]+(b[2]-a[2])*q)*w]};
      sheet(k,f,span(0,.999,7).map(j=>span(0,O.length,O.length).map(i=>[i,j])),0,0,false,0,1)
    }
    const long=E.X!=E.Z;
    if(long)for(const s of[-1.1,1.1]){const P=span(-1,1,8).map(t=>{const y=Q.out+.06+.4*Math.sqrt(1-t*t);return new T.Vector3(E.X>E.Z?s:t*1.05,y,E.X>E.Z?t*1.05:s)});k.add(new T.TubeGeometry(new T.CatmullRomCurve3(P),12,.045,6),HUL,0,null,0)}
    else for(let i=0;i<(small>3?3:0);i++){const a=i/3*PI,P=span(-1,1,10).map(t=>new T.Vector3(S(a)*t*E.r,Q.out+.06+.42*Math.sqrt(1-t*t),C(a)*t*E.r));k.add(new T.TubeGeometry(new T.CatmullRomCurve3(P),16,.04,6),HUL,0,null,0)}
  }else{
    const g=flatAt(ring(2.98,THICK-.02,7),[...up,...eyes]);
    k.add(under(g),'#eceae3',.08,k.m(0,2.98,0),15);
    // the rolled edge, and the flat top other rooms and lamps can stand on
    k.indoor=false;
    for(let d=0;d<4;d++)sheet(k,(x,t)=>at(d,x,TOP-Q.roll+Q.roll*S(Math.min(.9999,t)*PI/2),0),span(TOP-Q.roll<2.86?Math.asin((2.86-TOP+Q.roll)/Q.roll)/PI*2:0,1,9).map(t=>places(d,6).map(x=>[x,t])),HUL,0,false);
    k.add(flatAt(ring(0,Q.roll-.01,7).map(p=>[p[0],0,p[2]]),[...up,...eyes]),HUL,0,k.m(0,TOP,0),0);
    if(!held||sp.cells.length>1)k.fine(()=>{if(!held)loop(k,ring(0,Q.roll+.12,5).map(p=>[p[0],TOP,p[2]]),.018,SILVER,0,5,2)});
    k.indoor=true;
    for(const[x,z,q]of[...up,...eyes])k.add(new T.CylinderGeometry(q,q,TOP-2.98,40,1,true).scale(-1,1,1),PEARL,0,k.m(x,(TOP+2.98)/2,z),15);
    for(const[x,z,q]of eyes){
      k.to(q+.03,.11,x,TOP+.03,z,SILVER,0,PI/2,0,TAU,44);
      k.to(q+.02,.05,x,2.97,z,PEARL,0,PI/2,0,TAU,44);
      k.to(q+.1,.018,x,2.955,z,WARM,.95,PI/2,0,TAU,44);
      k.gl(new T.SphereGeometry(q,32,8,0,TAU,0,PI/2),k.m(x,TOP+.05,z,0,0,0,1,.42,1))
    }
    for(const c of sp.cells)if(!c.hu&&(c.top||sp.t=='roomS')){k.to(.62,.05,c.x*5,2.92,c.z*5,STL,0,PI/2,0,TAU,40);k.cy(.58,.58,.03,c.x*5,2.95,c.z*5,WARM,.95,36);
      if(!c.top){k.la([[0,.2],[.5,.17],[.72,.08],[.78,0]].reverse(),c.x*5,TOP,c.z*5,HUL,0,40,0);k.to(.76,.03,c.x*5,TOP+.03,c.z*5,TEA,1,PI/2,0,TAU,40)}}
  }
  k.indoor=false;
  // the underside, tucked in, and a line of light round the top and the bottom
  for(let d=0;d<4;d++){
    const[X,Z]=half(d),f=(x,t)=>{const p=line(d,x,.5*(1-C(t*PI/2)),X,Z,r);return[p[0],LOW-.26*S(t*PI/2),p[1]]};
    sheet(k,f,span(0,1,5).map(t=>places(d,6).map(x=>[x,t])),PET,0,true)
  }
  k.add(under(flatAt(ring(0,.5,6).map(p=>[p[0],0,p[2]]),dn)),PET,0,k.m(0,LOW-.26,0),0);
  const open=(P,test)=>P.filter(test);
  loop(k,ring(vault?2.95:TOP-Q.roll*.62,-.012,6),.035,TEA,1,6);
  loop(k,ring(-.3,-.02,6),.06,PET,0,6);
  const len=Math.max(0,...sp.cells.map(c=>c.legs===true?8:c.legs||0));
  for(const c of sp.cells)if(c.legs)k.at(c.x*5,0,c.z*5,0,()=>legs(k,1.6,-.5,c.legs));
  if(!held&&!vault)k.beacon(W-.95,TOP,D-.95,'#3cf08c',2.4,.8);
}

/* ---- domes instead of square rooms. SOFT.dome picks the look: 'shell' has solid walls with big round windows under a glass top,
   'glass' is glass from the sill up. The same corridors join them: a short porch reaches out to the edge of the square.
   R: how wide, up: how high the wall stands straight (furniture stands against that), cap: how high the roof is above it ---- */
const DOMES={
  pod:{n:'Small dome',w:1,d:1,R:2.4,up:1.9,cap:1.75,eye:.95,N:8},
  dome:{n:'Dome',w:2,d:2,R:4.6,up:2,cap:3,eye:2.75,N:8},
  domeL:{n:'Large dome',w:3,d:3,R:7.05,up:2.1,cap:4.9,eye:4.7,N:8},
  domeF:{n:'Farm dome',w:2,d:2,R:4.6,up:2,cap:3.2,eye:2.5,N:8,farm:1}
};
for(const[t,q]of Object.entries(DOMES))PIECES[t]={n:q.n,w:q.w,d:q.d};
function dome(k,sp){
  const Q=DOMES[sp.t],{R,up,cap,N}=Q,glass=SOFT.dome=='glass'||SOFT.dome=='mix'&&Q.w>2||Q.farm,{outline,rod,dry}=SKYKIT,doors=[],s={R,a:0},HALF=Q.w*2.5;
  for(const c of sp.cells)c.e.forEach((e,d)=>{if(e=='door'||e=='hatch'){const q=d*PI/2,x=c.x*5*C(q)-c.z*5*S(q);doors.push({d,e,x,a:q+Math.asin(x/R),at:d%2?c.z*5:c.x*5})}});
  // how wide the dome is at height y. dep: in from the outside
  const wide=(y,dep=0)=>y<=up?R-dep:(R-dep)*Math.sqrt(Math.max(0,1-((y-up)/(cap-dep*.8))**2)),
    at=(x,y,dep=0)=>{const a=x/R,q=wide(y,dep);return[S(a)*q,y,C(a)*q]},
    roof=(dep,x,f)=>{const a=x/R,q=(R-dep)*C(f);return[S(a)*q,up+(cap-dep*.8)*S(f),C(a)*q]},
    gap=(a,b)=>Math.abs(((a-b)%TAU+TAU+PI)%TAU-PI),WAY=Math.min(.62,1.5/R),free=(a,m=0)=>!doors.some(o=>gap(a,o.a)<WAY+m);
  const eyeF=glass?1.42:Math.acos(Q.eye/R),line=(y,dep,n=96)=>Array.from({length:n},(_,i)=>at(i/n*TAU*R,y,dep));
  k.indoor=true;
  dry(k,s,outline(s,doors,96),doors,[],[],{ceil:false,sky:1,...(Q.farm?{c:'#c9cfbf',kd:18}:{})});
  // the wall, in stretches of equal size: a doorway, a window or a plain wall in each
  const H0=-.32,WTOP=up+cap*.33,n=Q.w==1?4:8,step=TAU/n;
  const slots=Array.from({length:n},(_,i)=>({a:i*step,o:null}));
  for(const o of doors){const q=slots.reduce((a,b)=>gap(a.a,o.a)<gap(b.a,o.a)?a:b);q.o=o}
  const skins=[[0,HUL,0,false],[.24,PANEL,15,true]];
  const pane=(f,o)=>{
    const A=angles(o).slice(0,-1),edge=(dep,g=0)=>A.map(t=>{const[x,y]=ringAt({...o,w:o.w+g*2,h:o.h+g*2,r:o.r+g},t);return at(x,y,dep)});
    sheet(k,(t,dep)=>{const[x,y]=ringAt(o,t);return at(x,y,dep)},[0,.12,.24].map(q=>[...A,TAU].map(t=>[t,q])),'#eef2f0',15,false);
    loop(k,edge(-.02,.06),.09,SILVER,0,8,2);
    loop(k,edge(.1,-.03),.03,PET,0,6);
    loop(k,edge(.245,.05),.05,PEARL,0,8,15);
    loop(k,edge(.2,-.012),.012,AQUA,.95,5);
    fillIn(k,(x,y)=>at(x,y,.12),o,0,0,false,0,1)
  };
  // a doorway as seen along the corridor, on the round wall
  const wayRing=o=>t=>{const[x,y]=ringAt({x:0,y:.98,w:1.72,h:2.76,r:.52},t);return[(o.d*PI/2+Math.asin((o.x+x)/R))*R,y]};
  const wrap=(x,m)=>{while(x-m>PI*R)x-=TAU*R;while(x-m<-PI*R)x+=TAU*R;return x};
  for(const q of slots){
    const m=q.a*R,x0=m-step*R/2,x1=m+step*R/2,o=q.o;
    if(o||!glass){
      const G=o?wayRing(o):null,w=Math.min(step*R-1,Q.w==1?2.2:Q.w==2?2.75:4.3),win=!o&&(Q.w==1||Q.w==2||slots.indexOf(q)%3!=1||true)?{x:m,y:1.68,w,h:Math.min(Q.w>2?2.25:2.05,w*.86),r:Math.min(w,2.05)*.45}:null,
        // beside a door in a small dome there is less room
        near=!o&&doors.some(o=>gap(o.a,q.a)<step*1.05&&Q.w==2)&&q.a%(PI/2)<.01;
      if(near)win.w=Math.min(win.w,1.7),win.h=1.7,win.r=.85;
      for(const[dep,col,kind,flip]of skins){
        k.indoor=dep>0;
        const f=(x,y)=>at(x,y,dep),B=[x0,x1,dep?-.02:H0,glass&&o?2.75:WTOP];
        if(o){
          const c0=(o.a)*R,cy=1.1,A=angles({x:0,y:.98,w:1.72,h:2.76,r:.52},null,80),
            edge=t=>{const s=S(t),c=C(t),M=Math.min(s>1e-6?(B[1]-wrap(c0,m))/s:s<-1e-6?(B[0]-wrap(c0,m))/s:9e9,c>1e-6?(B[3]-cy)/c:c<-1e-6?(B[2]-cy)/c:9e9);return[wrap(c0,m)+s*M,cy+c*M]},
            L=[...A,...[[B[0],B[2]],[B[1],B[2]],[B[0],B[3]],[B[1],B[3]]].map(([x,y])=>(Math.atan2(x-wrap(c0,m),y-cy)+TAU)%TAU)].sort((a,b)=>a-b);
          sheet(k,f,span(0,1,6).map(j=>L.map(t=>{const a=G(t),b=edge(t),ax=wrap(a[0],m);return[ax+(b[0]-ax)*j,a[1]+(b[1]-a[1])*j]})),col,kind,flip)
        }else holed(k,f,win,B,col,kind,flip)
      }
      k.indoor=true;
      if(win)pane(0,win)
    }
  }
  k.indoor=false;
  const rim=(y,dep,r,c,g=0,kind)=>loop(k,line(y,dep),r,c,g,8,kind);
  if(!glass){
    // the roof: a shell that ends in a great round eye of glass
    const f0=Math.asin((WTOP-up)/cap);
    for(const[dep,col,kind,flip]of skins){
      k.indoor=dep>0;
      const g0=Math.asin((WTOP-up)/(cap-dep*.8));
      sheet(k,(x,t)=>roof(dep,x,g0+(eyeF-g0)*t),span(0,1,8).map(t=>span(0,TAU*R,80).map(x=>[x,t])),dep?'#f3f2ec':col,kind,flip,dep?.16:0)
    }
    k.indoor=false;
    rim(WTOP+.02,-.012,.035,TEA,1);
    const[er,ey]=[Q.eye,up+cap*S(eyeF)];
    k.to(er+.02,.13,0,ey+.02,0,SILVER,0,PI/2,0,TAU,64);
    k.to(er+.2,.03,0,ey+.02,0,'#a8f4ff',1,PI/2,0,TAU,64);
    k.to(er-.08,.035,0,ey-.2,0,WARM,.95,PI/2,0,TAU,64);
    const h=cap*(1-S(eyeF))*1.25+.12;
    k.gl(new T.SphereGeometry(er,48,12,0,TAU,0,PI/2),k.m(0,ey,0,0,0,0,1,h/er,1));
    for(let i=0;i<(Q.w==1?2:3);i++){const a=(i+.5)/(Q.w==1?2:3)*PI;rod(k,span(-1,1,10).map(t=>[S(a)*t*er,ey+h*Math.sqrt(Math.max(0,1-t*t))+.02,C(a)*t*er]),.045,HUL,18,6)}
    if(Q.w>1)k.to(er*.5,.04,0,ey+h*.866+.02,0,HUL,0,PI/2,0,TAU,48);
    // ribs that run up the shell
    for(let i=0;i<N;i++){const a=(i+.5)/N*TAU;if(!free(a,-.1))continue;
      const P=[...span(-.1,up,3).map(y=>at(a*R,y,-.02)),...span(.15,eyeF,6).map(f=>roof(-.02,a*R,f))];rod(k,P,.055,SILVER,18,6)}
    k.indoor=true;
    rim(up+(Q.w>2?1:.72),.27,.03,PEARL,0,15);
    rim(up+(Q.w>2?1.08:.8),.275,.02,WARM,.95,5);
    // slim ribs inside, up to the skylight
    for(let i=0;i<N;i++){const a=(i+.5)/N*TAU;rod(k,span(Math.asin((Q.w>2?1.05:.77)/(cap-.2)),eyeF,6).map(f=>roof(.26,a*R,f)),.035,PEARL,12,6)}
  }else{
    // glass from the sill up, open where there is a doorway
    const bits=[];
    for(let i=0;i<96;i++){const a=(i+.5)/96*TAU;if(!slots.some(q=>q.o&&gap(q.a,a)<step/2+.001))bits.push([i/96*TAU*R,(i+1)/96*TAU*R])}
    for(const[a,b]of bits){sheet(k,(x,y)=>at(x,y,.02),[.42,up,2.75].map(y=>[[a,y],[b,y]]),0,0,false,0,1)}
    const g0=Math.asin((2.75-up)/cap);
    sheet(k,(x,f)=>roof(.02,x,f),span(g0,eyeF,12).map(f=>span(0,TAU*R,80).map(x=>[x,f])),0,0,false,0,1);
    for(const[a,b]of bits){
      sheet(k,(x,t)=>{const z=[[-.05,-.4],[.16,-.38],[.32,-.2],[.36,0],[.3,.22],[.12,.4],[-.14,.44]],i=Math.max(0,Math.min(5,Math.floor(t))),f=t-i,q=[z[i][0]+(z[i+1][0]-z[i][0])*f,z[i][1]+(z[i+1][1]-z[i][1])*f],A=x/R;return[S(A)*(R+q[0]),q[1],C(A)*(R+q[0])]},span(0,5.999,12).map(t=>[[a,t],[b,t]]),HUL,0,false);
      sheet(k,(x,y)=>{const A=x/R;return[S(A)*(R+.355),y,C(A)*(R+.355)]},[.05,.12].map(y=>[[a,y],[b,y]]),TEA,5,false,.95)
    }
    const M=Q.w==1?8:Q.w==2?12:16;
    for(let i=0;i<M;i++){
      const a=(i+.5)/M*TAU,low=free(a,.02);
      const P=[...(low?span(.2,up,3).map(y=>at(a*R,y,-.05)):[]),...span(low?.12:g0,eyeF,8).map(f=>roof(-.05,a*R,f))];
      rod(k,P,Q.farm&&i%2?.07:.075,Q.farm&&i%2?COR:HUL,20,8)
    }
    for(const f of[g0+.02,.95]){const[x,y]=[(R+.03)*C(f),up+(cap+.03)*S(f)];k.to(x,.05,0,y,0,HUL,0,PI/2,0,TAU,72)}
    const cr=(R-.02)*C(eyeF),cy=up+cap*S(eyeF);
    k.la([[cr+.2,-.1],[cr+.28,.04],[cr+.16,.2],[0,.26]],0,cy,0,HUL,0,48,0);
    k.to(cr+.27,.028,0,cy+.06,0,'#a8f4ff',1,PI/2,0,TAU,48);
    k.cy(cr+.1,cr+.1,.03,0,cy-.09,0,GLOW,.95,36);
    k.beacon(0,cy+.25,0,'#3cf08c',2.4,.7)
  }
  k.indoor=false;
  // underneath: a bowl
  k.la([[0,-.72],[R*.55,-.7],[R-.5,-.62],[R-.12,-.46],[R+.02,-.28],[R+.02,-.2]],0,0,0,PET,0,72,0);
  if(!glass)rim(-.27,-.03,.07,PET);
  /* the porches */
  const slab=(P,H,z,d,c,kind)=>{const sh=new T.Shape(P.map(p=>new T.Vector2(...p)));if(H)sh.holes.push(new T.Path(H.map(p=>new T.Vector2(...p))));k.add(new T.ExtrudeGeometry(sh,{depth:d,bevelEnabled:false}),c,0,k.m(0,0,z),kind)};
  for(const o of doors)k.at(0,0,0,o.d*PI/2,()=>k.at(o.x,0,0,0,()=>{
    const IN={x:0,y:.98,w:1.72,h:2.76,r:.52},OUTR={x:0,y:1.23,w:2.96,h:3.1,r:1.35},Z=HALF-.012,A=angles(IN,null,72),B=angles(OUTR,null,72),
      wall0=(x,y,dep)=>Math.sqrt(Math.max(.01,wide(y,dep)**2-(o.x+x)**2));
    k.indoor=false;
    const tube=(O,L,dep,c,kind,flip)=>sheet(k,(t,j)=>{const[x,y]=ringAt(O,t),z=Math.min(Z-.02,wall0(x,Math.max(y,-.3),dep));return[x,y,z+(Z-z)*j]},[0,.5,1].map(j=>L.map(t=>[t,j])),c,kind,flip);
    tube(OUTR,B,.12,HUL,0,true);
    k.indoor=true;
    tube(IN,A,.24,'#eef2f0',15,false);
    k.indoor=false;
    const ring=(O,n)=>angles(O,null,n).slice(0,-1).map(t=>ringAt(O,t));
    if(o.e=='hatch'){slab(ring(OUTR,72),null,Z-.1,.1,HUL,0);k.at(0,0,HALF-2.5,0,()=>hatch(k,2.2,2.36))}
    else slab(ring(OUTR,72),ring(IN,72).reverse(),Z-.1,.1,HUL,0);
    const P=(O,z,g)=>angles(O,null,72).slice(0,-1).map(t=>{const[x,y]=ringAt({...O,w:O.w+g*2,h:O.h+g*2,r:O.r+g},t);return[x,y,z]});
    loop(k,P(OUTR,Z-.1,.0),.07,SILVER,0,8,2);
    k.indoor=true;
    // a frame round the opening inside, on the curved wall
    const F=angles(IN,null,80).slice(0,-1).map(t=>{const[x,y]=ringAt({...IN,w:IN.w+.16,h:IN.h+.16,r:IN.r+.08},t);return[x,y,wall0(x,y,.25)]});
    loop(k,F,.075,PEARL,0,8,15);
    loop(k,F.map(([x,y,z])=>[x*1.1,y+.09*(y>1?1:0),z-.05]),.018,COR,.3,6);
    k.bx(1.7,.05,HALF-wall0(.8,0,0)+.75,0,-.03,(HALF+wall0(.8,0,0)-.75)/2-.02,'#ab7547',0,0,0,0,16);
    k.bx(1.2,.03,.05,0,2.33,Z-.5,WARM,.95)
  }));
  if(Q.farm)farm(k,R);
  const len=Math.max(0,...sp.cells.map(c=>c.legs===true?8:c.legs||0)),m=Q.w==1?4:Q.w==2?6:8;
  k.indoor=false;
  if(len)for(let i=0;i<m;i++){const a=(i+.5)/m*TAU,q=R*.66;k.st([S(a)*q,-.5,C(a)*q],[S(a)*(q+.3),-len,C(a)*(q+.3)],Q.w==1?.12:.17,HUL,14);k.la([[.2,-.2],[.34,-.1],[.36,0]],S(a)*q,-.62,C(a)*q,SILVER,0,18)}
}
// the lamps, paths and water mast of a farm dome, for the ordinary beds
function farm(k,R){
  const flat=(g,x,y,z)=>k.add(g.rotateX(-PI/2),'#dccfae',0,k.m(x,y,z),7),GROW='#ffd6ec';
  k.indoor=true;
  k.to(2.05,.09,0,4.0,0,HUL,0,PI/2,0,TAU,60);
  k.to(2.05,.05,0,3.91,0,GROW,.95,PI/2,0,TAU,60);
  for(let i=0;i<4;i++){const a=i*PI/2+PI/4;k.st([S(a)*2.05,4.05,C(a)*2.05],[S(a)*.4,5.0,C(a)*.4],.022,GRY,6)}
  flat(new T.CircleGeometry(1.02,48),0,.012,0);
  flat(new T.RingGeometry(3.06,3.72,72),0,.012,0);
  for(let d=0;d<4;d++)k.at(0,0,0,d*PI/2,()=>flat(new T.PlaneGeometry(.84,2.2),0,.01,1.95));
  k.cy(.13,.17,2.1,0,1.05,0,HUL,0,20);
  k.to(.15,.03,0,1.5,0,COR,0,PI/2,0,TAU,24);
  k.sp(.17,0,2.18,0,'#8cf5ff',.6,1,.8,1,20);
  for(let i=0;i<4;i++){const a=i*PI/2+PI/4;k.pipe([[0,1.95,0],[S(a),2.22,C(a)],[S(a)*1.95,1.95,C(a)*1.95]],.025,GRY)}
}
const SOFT={style:'',dome:'shell',room,build:dome,LOOKS,DOMES};
return SOFT
})();
