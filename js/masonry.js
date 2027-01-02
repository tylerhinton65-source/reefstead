/* How the big buildings of Atlantis are put together: walls with doors and windows, floors with holes, domes, stairs, shelves.
   Everything you see here also stops you: each piece notes down where it is solid. Load after atlantis.js.
   One global: MASONRY. js/palace.js and js/library.js build with it, inside ATLANTIS.kit.within (a building's own space).
   Inside of a wall there is less daylight (DIM), so the lamps show. */
const MASONRY=(()=>{
const{T,PI,TAU,S,C,mix,hash,STONE,PALE,DARK,GOLD,AQUA,EMBER,note,post,block,geom,hewn,sweep,ringTop,put,tone,blk,lamp,shard,archWall,grow,glowRing}=ATLANTIS.kit;
const DIM=.34,NAVY='#1f4f78',WINE='#8c3340',TEAL='#2f7f82',WOOD='#7a5a3c';
let small=false,walls=[]; // walls: where the doors and windows of this building are, so that painted strips keep off them
// everything f adds gets less daylight, as it is indoors
function inside(k,f,dim=DIM){
  const v0=k.cur.m.length;f();
  const m=k.cur.m;for(let i=v0;i<m.length;i+=3)if(m[i]==0&&m[i+1]!=45&&m[i+1]!=46&&m[i+1]!=48)m[i]=-dim
}
/* a wall from one point to another, standing on y. With out:1 the open sea is on its left side as you walk along it, and the other
   side is indoors. ops: [how far along, width, height, sill]: round-headed doors (no sill) and windows */
function wall(k,[x0,z0],[x1,z1],y,h,ops=[],o={}){
  const L=Math.hypot(x1-x0,z1-z0),t=o.t||.8,ry=Math.atan2(z0-z1,x1-x0),seg=small?5:9,s=new T.Shape,c=C(ry),q=S(ry);
  const arch=(p,a,w,oh,y0)=>{const r=w/2;p.lineTo(a-r,y0+oh-r);for(let i=1;i<=seg;i++){const e=PI-i/seg*PI;p.lineTo(a+C(e)*r,y0+oh-r+S(e)*r)}};
  s.moveTo(0,0);
  for(const[a,w,oh,y0]of[...ops].sort((a,b)=>a[0]-b[0])){
    if(y0){const p=new T.Path;p.moveTo(a-w/2,y0);arch(p,a,w,oh,y0);p.lineTo(a+w/2,y0);p.closePath();s.holes.push(p)}
    else{s.lineTo(a-w/2,0);arch(s,a,w,oh,0);s.lineTo(a+w/2,0)}
  }
  s.lineTo(L,0);s.lineTo(L,h);s.lineTo(0,h);s.closePath();
  const g=new T.ExtrudeGeometry(s,{depth:t,bevelEnabled:false,curveSegments:1});g.translate(0,0,-t/2);
  const v0=k.cur.m.length,in1=Array.from({length:g.attributes.position.count},(_,i)=>!o.out||g.attributes.position.getZ(i)<0);
  put(k,g,tone(o.c||STONE,x0+z1+y,.05),40,x0,y,z0,0,ry,0);
  in1.forEach((v,i)=>{if(v)k.cur.m[v0+i*3]=-DIM});
  // a pale frame round each opening, standing out on both sides
  k.at(x0,y,z0,ry,()=>{
    for(const[a,w,oh,y0=0]of ops){
      const r=w/2,b=Math.min(.5,w*.16),P=[],e=t/2+.1,p=[],n=[],u=[],ix=[];
      P.push([a-r,y0]);for(let i=0;i<=seg;i++){const f=PI-i/seg*PI;P.push([a+C(f)*r,y0+oh-r+S(f)*r])}P.push([a+r,y0]);
      const N=P.map(([X,Y])=>Y<=y0+oh-r+.001?[X<a?-1:1,0]:[(X-a)/r,(Y-y0-oh+r)/r]);
      // the face in front, the face behind, and the edge all round. It reaches a hair into the opening: exactly on the cut of the wall, the two blink
      for(const[f,A,B,za,zb,nm]of[[1,-.02,b,e,e,(m)=>[0,0,1]],[-1,-.02,b,-e,-e,m=>[0,0,-1]],[1,b,b,e,-e,m=>[m[0],m[1],0]],[1,-.02,-.02,-e,e,m=>[-m[0],-m[1],0]]]){
        const v=p.length/3;
        P.forEach(([X,Y],i)=>{const m=N[i];p.push(X+m[0]*A,Y+m[1]*A,za,X+m[0]*B,Y+m[1]*B,zb);n.push(...nm(m),...nm(m));u.push(i*.4,0,i*.4,b);
          if(i){const j=v+i*2;f>0?ix.push(j-2,j-1,j,j,j-1,j+1):ix.push(j-2,j,j-1,j,j+1,j-1)}})
      }
      // turn round what faces the wrong way
      for(let i=0;i<ix.length;i+=3){const[A,B,D]=[ix[i]*3,ix[i+1]*3,ix[i+2]*3],U=[0,1,2].map(j=>p[B+j]-p[A+j]),V=[0,1,2].map(j=>p[D+j]-p[A+j]);
        if((U[1]*V[2]-U[2]*V[1])*n[A]+(U[2]*V[0]-U[0]*V[2])*n[A+1]+(U[0]*V[1]-U[1]*V[0])*n[A+2]<0)[ix[i+1],ix[i+2]]=[ix[i+2],ix[i+1]]}
      const v1=k.cur.m.length;put(k,geom(p,n,u,ix),PALE,47);
      if(!o.out)for(let i=v1;i<k.cur.m.length;i+=3)k.cur.m[i]=-DIM;
      if(y0)blk(k,w+b*2+.2,.24,t+.5,a,y0-.1,0,PALE,0,0,0,.05,47)
    }
  });
  walls.push({x0,z0,c,q,L,ops:ops.map(([a,w,oh,y0=0])=>[a,w/2+Math.min(.5,w*.16)+.06,y+y0-.2,y+y0+oh+Math.min(.5,w*.16)+.04,y+y0+oh-w/2])});
  const e=t/2+.02;
  note((X,Y,Z)=>{
    if(Y<y||Y>y+h)return false;
    X-=x0;Z-=z0;const a=X*c-Z*q,b=X*q+Z*c;
    if(a<0||a>L||Math.abs(b)>e)return false;
    for(const[m,w,oh,y0=0]of ops)if(Math.abs(a-m)<w/2&&Y>y+y0-.05&&Y<y+y0+oh-Math.max(0,Math.abs(a-m)-w*.25)*.8)return false;
    return true
  },Math.min(x0,x1)-1,Math.max(x0,x1)+1,Math.min(z0,z1)-1,Math.max(z0,z1)+1)
}
/* a floor, its top at y. holes: [x0,z0,x1,z1], or [x,z,r] for a round one. The ceiling under it is part of it.
   o.at: the middle of its mosaic. o.open: it is a roof, so daylight falls on it */
function floor(k,x0,z0,x1,z1,y,holes=[],o={}){
  const t=o.t||.6,s=new T.Shape,[cx,cz]=o.at||[(x0+x1)/2,(z0+z1)/2];
  s.moveTo(x0,z0);s.lineTo(x1,z0);s.lineTo(x1,z1);s.lineTo(x0,z1);s.closePath();
  for(const q of holes){
    const p=new T.Path;
    if(q.length==3){const n=small?16:32;for(let i=0;i<n;i++){const a=-i/n*TAU,f=i?'lineTo':'moveTo';p[f](q[0]+C(a)*q[2],q[1]+S(a)*q[2])}}
    else{p.moveTo(q[0],q[1]);p.lineTo(q[0],q[3]);p.lineTo(q[2],q[3]);p.lineTo(q[2],q[1])}
    p.closePath();s.holes.push(p)
  }
  const g=new T.ExtrudeGeometry(s,{depth:t,bevelEnabled:false,curveSegments:1}),v0=k.cur.m.length/3,p=g.attributes.position,n=g.attributes.normal;
  const N=Array.from({length:p.count},(_,i)=>n.getZ(i)<-.5?1:0),P=Array.from({length:p.count},(_,i)=>[p.getX(i)-cx,p.getY(i)-cz]);
  g.rotateX(PI/2);
  put(k,g,o.c||PALE,40,0,y,0);
  const b=k.cur;N.forEach((up,i)=>{const v=v0+i;if(up){b.m[v*3+1]=o.kd||44;b.u[v*2]=P[i][0];b.u[v*2+1]=P[i][1]}b.m[v*3]=up&&o.open?0:-DIM});
  note((X,Y,Z)=>Y>y-t-.02&&Y<y+.02&&X>x0&&X<x1&&Z>z0&&Z<z1&&!holes.some(q=>q.length==3?(X-q[0])**2+(Z-q[1])**2<q[2]*q[2]:X>q[0]&&X<q[2]&&Z>q[1]&&Z<q[3]),x0,x1,z0,z1)
}
// a round floor from r0 to r1, its top at y
function ring(k,r0,r1,y,o={}){
  const t=o.t||.5,seg=small?40:80;
  inside(k,()=>{
    put(k,ringTop(r0,r1,y,seg),PALE,44);
    put(k,sweep([...(r0?[[r0,y],[r0,y-t]]:[[0,y-t]]),[r1,y-t]],0,TAU,seg),PALE,47);
    if(r0)k.add(new T.TorusGeometry(r0,.14,5,seg),GOLD,0,k.m(0,y,0,PI/2),43)
  });
  note((X,Y,Z)=>{const q=X*X+Z*Z;return Y>y-t&&Y<y+.02&&q<r1*r1&&q>r0*r0},-r1,r1,-r1,r1)
}
/* a golden dome, blue inside with golden stars. y: where it starts. H: how high. o.eye: a round hole at the top.
   o.gone(angle,up): a spot where the tiles are missing, up runs from 0 to 1. The ribs stay */
function dome(k,R,H,y,o={}){
  const seg=small?32:64,n=small?8:14,top=o.eye?Math.acos(o.eye/R):PI/2,f=q=>[Math.max(.01,C(q)*R*(1+.05*S(q*2))),y+S(q)*H],P=[...Array(n+1)].map((_,i)=>f(i/n*top));
  const fine=o.gone?small?2:3:1,Q=o.gone?[...Array(n*fine+1)].map((_,i)=>f(i/(n*fine)*top)):P;
  const skip=o.gone?(a,t)=>o.gone(a,t):0,flip=o.gone?(a,t)=>o.gone(a,1-t):0;
  // the edge of the hole: corners between a tile that is there and one that is gone slide along to where the break really runs
  const da=TAU/seg/fine/2,dt=.5/(n*fine);
  const ragged=(g,m)=>{
    if(!o.gone)return g;
    const p=g.attributes.position,at=(a,t)=>{const[r,h]=f(Math.max(0,Math.min(1,t))*top);return[S(a)*r*m,y+(h-y)*m,C(a)*r*m]};
    for(let i=0;i<p.count;i++){
      const X=p.getX(i),Z=p.getZ(i),a=Math.atan2(X,Z),t=Math.asin(Math.max(0,Math.min(1,(p.getY(i)-y)/m/H)))/top;
      const near=[[-1,-1],[1,-1],[-1,1],[1,1]].map(([u,v])=>o.gone(a+u*da,t+v*dt)?1:0),sum=near[0]+near[1]+near[2]+near[3];
      if(!sum||sum==4)continue;
      // toward the middle of the corners that are gone, half a tile at most, until the break is reached
      let u=near[1]+near[3]-near[0]-near[2],v=near[2]+near[3]-near[0]-near[1];if(!u&&!v)continue;
      const here=o.gone(a,t),s=here?-1:1;let b=0;for(let e=1;e<=8;e++){if(!!o.gone(a+s*u*da*e/8,t+s*v*dt*e/8)!=!!here)break;b=e}
      p.setXYZ(i,...at(a+s*u*da*b/8,t+s*v*dt*b/8))
    }
    return g
  };
  const g=ragged(sweep(Q,0,TAU,seg*fine,{round:1,skip}),1),u=g.attributes.uv,sg=seg*fine;
  for(let i=0;i<u.count;i++)u.setX(i,(i>>1)%(sg+1)/sg*Math.round(R*1.7));
  put(k,g,GOLD,43);
  inside(k,()=>{
    put(k,ragged(sweep(Q.map(p=>[p[0]*.97,y+(p[1]-y)*.97]).reverse(),0,TAU,seg*fine,{round:1,skip:flip}),.97),NAVY,47);
    for(let i=0;i<(small?30:90);i++){
      const a=hash(i,R)*TAU,q=(.08+hash(i,H)*.8)*top,[r,h]=f(q);
      if(o.gone&&o.gone(a,q/top))continue;
      k.sp(.07+.1*hash(i,5),S(a)*r*.967,y+(h-y)*.967,C(a)*r*.967,'#ffd27a',.6,1,1,1,5)
    }
  },.25);
  for(let i=0;i<16;i++){
    const a=i/16*TAU,L=[];
    for(let j=0;j<=7;j++){const[r,h]=f(j/7*top);L.push(new T.Vector3(S(a)*r*1.012,h,C(a)*r*1.012))}
    k.add(new T.TubeGeometry(new T.CatmullRomCurve3(L),small?7:12,R*.013,5),GOLD,0,null,43)
  }
  if(o.eye)k.add(new T.TorusGeometry(o.eye*1.04,R*.03,6,seg),GOLD,0,k.m(0,f(top)[1],0,PI/2),43);
  else spike(k,0,y+H,0,R*.11);
  note((X,Y,Z)=>{
    if(Y<y)return false;
    const r=Math.hypot(X,Z)/R,h=(Y-y)/H,q=Math.hypot(r,h),e=Math.atan2(h,r)/top;
    return Math.abs(q-1)<.055&&e<1&&!(o.gone&&o.gone(Math.atan2(X,Z),e))
  },-R*1.1,R*1.1,-R*1.1,R*1.1)
}
// the golden point on top of a roof
const spike=(k,x,y,z,s)=>put(k,sweep([[.5,-.3],[.55,0],[.2,.5],[.16,1.1],[.42,1.6],[.36,2],[.12,2.5],[0,5]].map(p=>[p[0]*s,p[1]*s]),0,TAU,small?6:10,{round:1}),GOLD,43,x,y,z);
// a stone railing from one point to another
function rail(k,[x0,z0],[x1,z1],y,o={}){
  const L=Math.hypot(x1-x0,z1-z0),ry=Math.atan2(z0-z1,x1-x0),n=Math.max(1,Math.round(L/3.2));
  k.at((x0+x1)/2,y,(z0+z1)/2,ry,()=>{
    blk(k,L,.2,.5,0,1.12,0,PALE,0,0,0,.05,47);
    for(let i=0;i<=n;i++)blk(k,.42,1.05,.42,-L/2+.2+i*(L-.4)/n,.52,0,PALE,0,0,0,.05,47);
    for(let i=0;i<n;i++)for(let j=1;j<4;j++)put(k,sweep([[.08,0],[.17,.33],[.08,.7],[.14,1.05]],0,TAU,small?4:6,{round:1}),PALE,47,-L/2+.2+(i+j/4)*(L-.4)/n,0,0)
  });
  block((x0+x1)/2,(z0+z1)/2,L,.5,y,y+1.2,ry)
}
// the same on a circle. skip(angle): leave it open here
function roundRail(k,R,y,n,skip){
  for(let i=0;i<n;i++){
    const a=(i+.5)/n*TAU,w=TAU*R/n;if(skip&&skip(a))continue;
    k.at(S(a)*R,y,C(a)*R,a,()=>{
      blk(k,w+.03,.18,.42,0,1.08,0,PALE,0,0,0,.05,47);
      blk(k,.32,1,.32,-w/2,.5,0,GOLD,0,0,0,.04,43);
      for(const j of[-.17,.17])put(k,sweep([[.08,0],[.16,.33],[.08,.68],[.13,1]],0,TAU,small?4:6,{round:1}),PALE,47,j*w,0,0)
    })
  }
  note((X,Y,Z)=>Y>y&&Y<y+1.15&&Math.abs(Math.hypot(X,Z)-R)<.25&&!(skip&&skip(Math.atan2(X,Z))),-R-1,R+1,-R-1,R+1)
}
/* stairs of solid stone, from the floor y0 at z0 up to y1 at z1. sides: which sides have a railing, -1 and 1.
   bare: the side that needs no post at the top, because other stairs have theirs there */
function flight(k,x,z0,z1,w,y0,y1,sides=[],bare){
  const H=y1-y0,L=Math.abs(z1-z0),dir=Math.sign(z1-z0),n=Math.round(H/.29),d=L/n,h=H/n,sl=H/L,s=new T.Shape;
  s.moveTo(0,0);
  for(let i=0;i<n;i++){const X=i*d,Y=(i+1)*h;s.lineTo(X,Y-.08);s.lineTo(X-.05,Y-.08);s.lineTo(X-.05,Y);s.lineTo(X+d,Y)}
  s.lineTo(L,H-.95);s.lineTo(.95/sl,0);s.closePath();
  const g=new T.ExtrudeGeometry(s,{depth:w,bevelEnabled:false,curveSegments:1});g.translate(0,0,-w/2);g.rotateY(-dir*PI/2);
  put(k,g,PALE,47,x,y0,z0);
  const t=-Math.atan2(H,L)*dir,l=Math.hypot(H,L),line=Z=>y0+Math.abs(Z-z0)*sl;
  for(const e of sides){
    const X=x+e*(w/2-.16);
    blk(k,.3,.18,l,X,y0+H/2+1.12,z0+dir*L/2,PALE,t,0,0,.05,47);
    for(const[Z,Y]of[[z0+dir*.12,y0],[z1-dir*.12,y1]]){if(e==bare&&Y==y1)continue;blk(k,.42,1.5,.42,X,Y+.72,Z,PALE,0,0,0,.05,47);k.sp(.2,X,Y+1.6,Z,GOLD,0,1,1,1,small?6:10)}
    for(let i=1;i<n-1;i+=2){const Z=z0+dir*(i+.5)*d,Y=y0+(i+1)*h;put(k,sweep([[.08,0],[.14,.3],[.07,.62],[.11,1]],0,TAU,small?4:6,{round:1}),PALE,47,X,Y,Z)}
  }
  note((X,Y,Z)=>{
    const u=(Z-z0)*dir;if(Math.abs(X-x)>w/2||u<0||u>L)return false;
    const q=Y-line(Z);return q<.18&&q>-.95&&Y>y0-.1||q<1.2&&q>0&&sides.some(e=>Math.abs(X-x-e*(w/2-.16))<.2)
  },x-w,x+w,Math.min(z0,z1),Math.max(z0,z1))
}
// a slim round column, cheap enough to use by the dozen
function pillar(k,x,y,z,r,h){
  const n=small?8:14,g=sweep([[r,.7*r],[r*1.04,h*.4],[r*.86,h-r*1.5]],0,TAU,n,{round:1}),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setX(i,(i>>1)%(n+1)/n*.7);
  put(k,g,STONE,41,x,y,z);
  put(k,sweep([[r*1.45,0],[r*1.45,.35*r],[r*1.2,.5*r],[r,.8*r]],0,TAU,n),PALE,47,x,y,z);
  put(k,sweep([[r*.86,-1.5*r],[r*1.05,-1.45*r],[r*.95,-1.3*r],[r*1.5,-.4*r],[r*1.6,0]],0,TAU,n,{round:1}),GOLD,43,x,y+h,z);
  post(x,z,r*1.1,y,y+h)
}
// a strip with the key pattern along a wall. a and b as for wall, off: how far it stands out to the left
function band(k,[x0,z0],[x1,z1],y,h,off,c=PALE,dim=0){
  const L=Math.hypot(x1-x0,z1-z0),ry=Math.atan2(z0-z1,x1-x0),g=hewn(L,h,.1,.01),u=g.attributes.uv;
  for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)/h,Math.max(0,Math.min(1,u.getY(i)/h)));
  put(k,g,c,42,(x0+x1)/2+S(ry)*off,y,(z0+z1)/2+C(ry)*off,0,ry,0,-dim)
}
/* what stands on the shelves: real books, some leaning, some lying down, and piles of scrolls. The effect (kind 59) paints them.
   uv.x: 0..1 across the back of a book, 2 paper and plain sides, 4..5 the end of a scroll from its middle to its rim */
const COVERS=['#7a2320','#8c3340','#14505a','#2f7f82','#8a5a1f','#b08a3a','#1f3566','#3d5fa0','#2f5a2c','#5c3a6e','#c9b27a','#5a3a24'].map(c=>new T.Color(c)),LEAF=new T.Color('#e2cf9c'),SHADE=new T.Color('#1a1410');
function volumes(k,w,n,seed){
  const p=[],nn=[],u=[],ix=[],col=[];let q=0;
  const R=()=>hash(seed+(q+=1.37),q*.31+seed);
  // four corners, counter-clockwise
  const quad=(P,N,U,c)=>{const v=p.length/3;for(let i=0;i<4;i++){p.push(...P[i]);nn.push(...N);u.push(...U[i]);col.push(c.r,c.g,c.b)}ix.push(v,v+1,v+2,v,v+2,v+3)};
  const flat=[[2,0],[2,0],[2,0],[2,0]],spine=[[0,0],[1,0],[1,1],[0,1]];
  // a book: its lower left corner, how thick and tall, how far out it stands and how much it leans
  const book=(x,y,t,h,f,a,c)=>{
    const s=S(a),o=C(a),at=(X,Y)=>[x+X*o+Y*s,y-X*s+Y*o],A=at(0,0),B=at(t,0),D=at(t,h),E=at(0,h),b=-.02;
    quad([[...A,f],[...B,f],[...D,f],[...E,f]],[0,0,1],spine,c);
    quad([[...E,f-.02],[...D,f-.02],[...D,b],[...E,b]],[s,o,0],flat,LEAF);
    quad([[...B,f],[...B,b],[...D,b],[...D,f]],[o,-s,0],flat,c);
    quad([[...A,b],[...A,f],[...E,f],[...E,b]],[-o,s,0],flat,c)
  };
  const scroll=(x,y,r,f)=>{
    const m=8,v=p.length/3,c=LEAF.clone().multiplyScalar(.72+.4*R());
    p.push(x,y,f);nn.push(0,0,1);u.push(4,0);col.push(c.r,c.g,c.b);
    for(let i=0;i<=m;i++){const a=i/m*TAU,X=C(a),Y=S(a);
      p.push(x+X*r,y+Y*r,f, x+X*r,y+Y*r,f, x+X*r,y+Y*r,-.02);nn.push(0,0,1,X,Y,0,X,Y,0);u.push(5,0,2,0,2,0);for(let e=0;e<3;e++)col.push(c.r,c.g,c.b);
      if(i){const b=v+1+i*3;ix.push(v,b-3,b,b-2,b-1,b+1,b+1,b-1,b+2)}}
  };
  for(let j=0;j<n;j++){
    const y=.16+j*.86,end=w/2-.12;let x=-w/2+.12;
    while(x<end-.08){
      const k0=R(),left=end-x;
      if(k0<.2&&left>.7){const m=3+(R()>.5),r=.094;for(let a=0;a<3;a++)for(let b=0;b<m-a;b++)if(a<1||R()>.12)scroll(x+r+b*r*2.04+a*r*1.02,y+r+a*r*1.75,r*.98,.36+R()*.1);x+=m*r*2.04+.05}
      else if(k0<.31&&left>.62){let Y=y;for(let a=0;a<2+R()*3;a++){const t=.075+R()*.05,l=.4+R()*.14,c=COVERS[Math.floor(R()*12)],X=x+R()*.05;
        // lying down: a book turned on its side
        quad([[X,Y,.4],[X+l,Y,.4],[X+l,Y+t,.4],[X,Y+t,.4]],[0,0,1],[[0,0],[0,1],[1,1],[1,0]],c);
        quad([[X,Y+t,.4],[X+l,Y+t,.4],[X+l,Y+t,0],[X,Y+t,0]],[0,1,0],flat,c);
        quad([[X+l,Y,.4],[X+l,Y,0],[X+l,Y+t,0],[X+l,Y+t,.4]],[1,0,0],flat,LEAF);
        quad([[X,Y,0],[X,Y,.4],[X,Y+t,.4],[X,Y+t,0]],[-1,0,0],flat,LEAF);
        Y+=t+.004}
        x+=.62}
      else if(k0<.37)x+=.1+R()*.2;
      else{
        const m=4+Math.floor(R()*7),set=R()<.35?Math.floor(R()*12):-1,H=.5+R()*.18;
        for(let a=0;a<m;a++){const t=.062+R()*.062;if(x+t>end)break;book(x,y,t,set<0?.44+R()*.27:H,set<0?.32+R()*.12:.4,0,COVERS[set<0?Math.floor(R()*12):set]);x+=t+.003}
        if(R()<.4&&end-x>.4){book(x+.012,y,.08,.6,.37,-.0,COVERS[Math.floor(R()*12)]);x+=.095;book(x+.17,y,.075,.6,.38,-.26,COVERS[Math.floor(R()*12)]);x+=.26}
      }
    }
  }
  quad([[-w/2,.1,-.03],[w/2,.1,-.03],[w/2,n*.86+.2,-.03],[-w/2,n*.86+.2,-.03]],[0,0,1],flat,SHADE);
  const v0=k.cur.c.length;put(k,geom(p,nn,u,ix),'#ffffff',59);
  for(let i=0;i<col.length;i++)k.cur.c[v0+i]=col[i]
}
/* a wall of books, w wide, n shelves of .86 high, against the wall behind it and facing +z. On phones the books are only painted, by the effect (kind 58):
   u in metres, one whole number of v for each shelf. bare: no solid, the caller sees to it */
function shelf(k,x,y,z,ry,w,n,bare){
  const h=n*.86;
  k.at(x,y,z,ry,()=>{
    const g=new T.PlaneGeometry(w,h),u=g.attributes.uv,q=Math.round(hash(x,z+y)*60);for(let i=0;i<4;i++)u.setXY(i,u.getX(i)*w+q,u.getY(i)*n+Math.round(y));
    if(small)put(k,g,'#ffffff',58,0,h/2+.12,.16);else volumes(k,w,n,x*3.1+z*1.7+y*5.3);
    for(const s of[-1,1])blk(k,.2,h+.3,.62,s*w/2,h/2+.12,.2,WOOD,0,0,0,.03,47);
    for(let i=0;i<=n;i++)blk(k,w,.1,.6,0,.1+i*.86,.2,WOOD,0,0,0,.02,47);
    blk(k,w+.5,.3,.8,0,h+.32,.2,GOLD,0,0,0,.05,43)
  });
  if(!bare)block(x+S(ry)*.2,z+C(ry)*.2,w,.7,y,y+h+.4,ry)
}
// a lamp of crystal in a golden bowl, on a wall. It looks along +z
function sconce(k,x,y,z,ry,c=EMBER,reach=12,power=2.4){
  k.at(x,y,z,ry,()=>{
    put(k,sweep([[0,-.3],[.2,-.22],[.34,.05],[.3,.05],[0,-.05]],0,TAU,small?6:12,{round:1}),GOLD,43,0,0,.5);
    blk(k,.3,.7,.42,0,-.1,-.09,GOLD,0,0,0,.03,43);k.st([0,-.2,.1],[0,-.2,.5],.05,GOLD,5);
    shard(k,0,.32,.5,.17,.75,0,0,c)
  });
  lamp(x+S(ry)*.6,y+.4,z+C(ry)*.6,3.5,reach,c,power)
}
// a golden wheel of crystals on a chain. y: the ceiling
function chandelier(k,x,y,z,drop,R,c=EMBER,reach=20,power=3){
  k.add(new T.CylinderGeometry(.05,.05,drop,5),GOLD,0,k.m(x,y-drop/2,z),43);
  k.add(new T.TorusGeometry(R,.09,5,small?16:32),GOLD,0,k.m(x,y-drop,z,PI/2),43);
  const n=8;for(let i=0;i<n;i++){const a=i/n*TAU;k.st([x,y-drop+R*.7,z],[x+S(a)*R,y-drop,z+C(a)*R],.03,GOLD,4);shard(k,x+S(a)*R,y-drop+.35,z+C(a)*R,.13,.62,0,0,c)}
  shard(k,x,y-drop-.2,z,.3,1.3,0,0,c);
  note((X,Y,Z)=>{const q=Math.hypot(X-x,Z-z),u=Y-y+drop;return q<R+.2&&u>-.25&&u<Math.max(.45,(1-q/R)*R*.7)||q<.4&&u>-1.1&&u<drop},x-R-1,x+R+1,z-R-1,z+R+1);
  lamp(x,y-drop,z,7,reach,c,power)
}
// things of cloth, wood and metal, one shape each
const box=(k,w,h,d,x,y,z,c,e=.04,kd=47,ry=0)=>blk(k,w,h,d,x,y,z,c,0,ry,0,e,kd);
const turn=(k,P,x,y,z,c=GOLD,kd=43,n=14)=>put(k,sweep(P,0,TAU,small?Math.ceil(n*.6):n,{round:1}),c,kd,x,y,z);
function table(k,x,y,z,w,d,h=.95,c=PALE,ry=0){
  k.at(x,y,z,ry,()=>{box(k,w,.16,d,0,h-.08,0,c,.05);box(k,w*.94,.12,d*.9,0,h-.22,0,GOLD,.03,43);for(const s of w>4?[-1,0,1]:[-1,1])box(k,.4,h-.28,d*.62,s*w*.38,(h-.28)/2,0,STONE,.06)});
  block(x,z,w,d,y,y+h,ry)
}
const bench=(k,x,y,z,w,ry=0)=>k.at(x,y,z,ry,()=>{box(k,w,.14,.5,0,.5,0,WOOD);for(const s of[-1,1])box(k,.16,.44,.44,s*w*.42,.22,0,STONE)});
const stool=(k,x,y,z,c=WINE)=>{turn(k,[[.3,0],[.12,.12],[.1,.34],[.3,.48],[0,.48]],x,y,z,GOLD,43,14);turn(k,[[.3,.44],[.35,.5],[.35,.57],[.3,.62],[0,.63]],x,y,z,c,47,20)};
const plate=(k,x,y,z,c=GOLD)=>turn(k,[[0,.01],[.12,.01],[.2,.05],[.18,.05],[0,.03]],x,y,z,c,43,10);
const cup=(k,x,y,z)=>turn(k,[[.09,0],[.03,.04],[.03,.13],[.09,.18],[.1,.32],[.07,.31],[0,.2]],x,y,z,GOLD,43,8);
const carpet=(k,x,y,z,w,d,c=WINE,ry=0)=>k.at(x,y,z,ry,()=>{box(k,w,.05,d,0,.03,0,GOLD,.01,43);box(k,w-.4,.07,d-.4,0,.03,0,c,.01)});
// a long banner with a golden rod and a golden trident on it, facing +z
function banner(k,x,y,z,ry,w,h,c=TEAL){
  k.at(x,y,z,ry,()=>{
    k.add(new T.CylinderGeometry(.07,.07,w+.5,6),GOLD,0,k.m(0,0,.14,0,0,PI/2),43);for(const s of[-1,1])k.st([s*(w/2+.1),0,.14],[s*(w/2+.1),0,-.14],.05,GOLD,5);
    const g=new T.PlaneGeometry(w,h,6,8),p=g.attributes.position;
    for(let i=0;i<p.count;i++){const X=p.getX(i),Y=p.getY(i);p.setZ(i,.12+.09*S(X*5.5+Y*.8)*(.5-Y/h));if(Y<-h*.49)p.setY(i,Y-(1-Math.abs(X)/w*2)*w*.35)}
    g.computeVertexNormals();
    // its back, so that it never vanishes from behind
    const b=g.clone(),q=b.index.array,N=b.attributes.normal.array;
    for(let i=0;i<q.length;i+=3)[q[i],q[i+1]]=[q[i+1],q[i]];
    for(let i=0;i<N.length;i++)N[i]=-N[i];
    put(k,g,c,47,0,-h/2,0);
    put(k,b,c,47,0,-h/2,-.02);
    const m=(a,b,W,H)=>box(k,W,H,.16,a,b,.2,GOLD,.01,43);m(0,-h*.52,.09,h*.5);m(0,-h*.4,w*.5,.09);for(const s of[-1,1])m(s*w*.25,-h*.33,.09,h*.16)
  })
}
function bed(k,x,y,z,ry,w,l,c=NAVY,canopy=true){
  k.at(x,y,z,ry,()=>{
    box(k,w,.6,l,0,.27,0,WOOD,.08);box(k,w-.2,.3,l-.2,0,.66,0,'#efe8d6',.12);
    // the blanket: on top, and tucked in down the sides and at the foot
    box(k,w-.07,.1,l*.62,0,.83,l*.18,c,.04);
    for(const s of[-1,1])box(k,.07,.34,l*.62,s*(w/2-.085),.7,l*.18,c,.02);
    box(k,w-.1,.34,.07,0,.7,l*.49-.02,c,.02);
    box(k,w-.06,.13,.34,0,.84,-l*.1,'#efe8d6',.04);
    for(const s of w>1.6?[-1,1]:[0])box(k,Math.min(w*.4,.9),.24,.55,s*w*.24,.88,-l*.36,'#efe8d6',.1);
    for(let i=0;i<7;i++){const a=(i-3)*.3;turnAt(k,0,.5,-l/2+.02,-a,w*.62-.1*Math.abs(i-3),i%2?PALE:GOLD)}
    if(canopy){
      for(const a of[-1,1])for(const b of[-1,1])turn(k,[[.14,0],[.08,.3],[.07,2.7],[.16,2.95],[0,3.2]],a*w*.5,0,b*l*.5,GOLD,43,8);
      box(k,w+.3,.12,l+.3,0,2.95,0,c,.04);
      for(const s of[-1,1]){box(k,.06,2.2,.7,s*w*.52,1.8,-l*.36,c,.02);box(k,.06,.36,l+.2,s*(w*.5+.12),2.74,0,GOLD,.02,43)}
    }
  });
  block(x,z,w,l,y,y+1,ry)
}
// one rib of a shell, for the backs of beds and chairs
const turnAt=(k,x,y,z,rz,L,c)=>put(k,sweep([[.08,0],[.17,L*.5],[.24,L*.86],[.16,L],[0,L+.06]],0,TAU,small?5:8,{round:1}).scale(1,1,.5),c,c==GOLD?43:47,x,y,z,0,0,rz);
function chair(k,x,y,z,ry,s=1,c=WINE){
  k.at(x,y,z,ry,()=>{
    box(k,.9*s,.6*s,.8*s,0,.27*s,0,PALE,.06);
    box(k,.8*s,.14*s,.7*s,0,.6*s,.02,c,.05);
    for(let i=0;i<5;i++)turnAt(k,0,.45*s,-.36*s,-(i-2)*.32,(1.25-.1*Math.abs(i-2))*s,i%2?GOLD:PALE)
  });
  post(x,z,.5*s,y,y+1.4*s)
}
// a wooden cupboard with two golden doors
const cupboard=(k,x,y,z,ry,w,h)=>{
  k.at(x,y,z,ry,()=>{
    box(k,w,h,.8,0,h/2,.4,WOOD,.06);
    for(const s of[-1,1]){
      box(k,w*.44,h*.8,.06,s*w*.235,h*.48,.82,'#8f6c48',.02);
      k.sp(.07,s*w*.06,h*.5,.88,GOLD,0,1,1,1,6);
      box(k,w*.3,.06,.05,s*w*.235,h*.75,.86,GOLD,.01,43);
      box(k,w*.3,.06,.05,s*w*.235,h*.22,.86,GOLD,.01,43)
    }
    box(k,w+.3,.18,1,0,h+.05,.42,GOLD,.05,43)
  });
  block(x+S(ry)*.4,z+C(ry)*.4,w,.85,y,y+h,ry)
};
// a round mirror or a window of light in a golden frame, facing +z
const disc=(k,x,y,z,ry,R,c='#3fa8a8',kd=46)=>{
  const g=new T.CircleGeometry(R,small?16:32);
  k.at(x,y,z,ry,()=>{put(k,g,c,kd,0,0,.08);k.add(new T.TorusGeometry(R,.13,6,small?16:32),GOLD,0,k.m(0,0,.06),43)})
};
// still water, glowing from below
const pool=(k,g,x,y,z)=>put(k,g,'#1f9c9c',46,x,y,z,0,0,0,.1);
// a painted strip along the top of the walls of a room, h high, with a golden key pattern under it. y1: the ceiling.
function trim(k,x0,z0,x1,z1,y1,h,c){
  // low enough to leave room for the strip? Then it gets narrower, and goes round the whole room in one piece
  const near=q=>Math.max(q.x0,q.x0+q.c*q.L)>x0-.7&&Math.min(q.x0,q.x0+q.c*q.L)<x1+.7&&Math.max(q.z0,q.z0-q.q*q.L)>z0-.7&&Math.min(q.z0,q.z0-q.q*q.L)<z1+.7;
  for(const q of walls)if(near(q))for(const o of q.ops)if(o[2]<y1&&o[3]<y1-.66)h=Math.min(h,y1-.33-o[3]);
  const low=y1-h-.32;
  for(const[a,b,L,ry]of[[(x0+x1)/2,z0,x1-x0,0],[(x0+x1)/2,z1,x1-x0,PI],[x0,(z0+z1)/2,z1-z0,PI/2],[x1,(z0+z1)/2,z1-z0,-PI/2]]){
    // leave out the stretches where a door or a window reaches this high
    const u=C(ry),v=-S(ry),cut=[];
    const at=(X,Z)=>(X-a)*u+(Z-b)*v,off=(X,Z)=>Math.abs((X-a)*S(ry)+(Z-b)*C(ry));
    for(const q of walls){
      if(off(q.x0,q.z0)>.7||off(q.x0+q.c*q.L,q.z0-q.q*q.L)>.7)continue;
      for(const[m,w,o0,o1,cy]of q.ops)if(o1>low&&o0<y1){const t=at(q.x0+q.c*m,q.z0-q.q*m),e=low>cy?Math.sqrt(Math.max(0,w*w-(low-cy)**2)):w;cut.push([t-e,t+e,o1])}
    }
    let from=-(L-.8)/2;const to=-from,P=[],over=[];
    for(const[s,e]of cut.sort((p,q)=>p[0]-q[0])){if(e<from||s>to)continue;if(s>from+.05)P.push([from,s]);from=Math.max(from,e)}
    for(const[s,e,o]of cut)if(o<y1-.12)over.push([Math.max(s,-to),Math.min(e,to),y1-o]); // what fits over the frame
    if(from<to-.05)P.push([from,to]);
    k.at(a+S(ry)*.42,0,b+C(ry)*.42,ry,()=>{for(const[s,e]of P){
      const l=e-s,g=new T.PlaneGeometry(l,.5),t=g.attributes.uv;for(let i=0;i<4;i++)t.setX(i,t.getX(i)*Math.max(1,Math.round(l/.5)));
      put(k,new T.PlaneGeometry(l,h),c,47,(s+e)/2,y1-h/2,0);put(k,g,PALE,42,(s+e)/2,y1-h-.05,.03)
    }for(const[s,e,q]of over)if(e>s)put(k,new T.PlaneGeometry(e-s,Math.min(q,h)),c,47,(s+e)/2,y1-Math.min(q,h)/2,0)})
  }
}
const glowRingAt=(k,x,y,z,R)=>k.at(x,y,z,0,()=>glowRing(k,R,0,small?20:40));
// the bridge from a building's landing, which ends at z0, down to the edge of the first terrace
function causeway(k,F,z0){
  const R=Math.hypot(F.x,F.z),z1=R-ATLANTIS.PLAN.t1[0]+.3,y1=ATLANTIS.PLAN.t1[1]-F.y,n=6,L=(z1-z0)/n,at=z=>y1*(z-z0)/(z1-z0),w=8;
  const t=Math.atan2(-y1,z1-z0);
  for(let i=0;i<n;i++){
    const z=z0+(i+.5)*L,y=at(z),h=15+y;
    k.at(0,y-h-.9,z,PI/2,()=>put(k,archWall(L+.02,h,w-1.2,L-2.6,h-1.6,small?8:14),tone(STONE,i),40));
    for(const s of[-1,1]){const p=z0+(i+1)*L;if(i<n-1){blk(k,1.6,h+1.6,1.8,s*(w/2-.3),at(p)-h/2-.2,p,PALE,0,0,0,.12,47)}post(s*(w/2-1.5),p,1.5,-20,at(p)-2)}
    blk(k,w,.8,L+.06,0,y-.4,z,PALE,t,0,0,.06);
    for(const s of[-1,1]){blk(k,.6,1,L+.04,s*(w/2-.1),y+.4,z,PALE,t,0,0,.08,47);band(k,s>0?[0,z+L/2]:[0,z-L/2],s>0?[0,z-L/2]:[0,z+L/2],y-.5,.7,w/2+.03)}
    if(i<n-1)for(const s of[-1,1]){const p=z0+(i+1)*L,q=at(p);blk(k,1,1.6,1,s*(w/2-.1),q+.8,p,PALE,0,0,0,.08,47);shard(k,s*(w/2-.1),q+2.4,p,.3,1.6);if((i+(s>0?1:0))%2)lamp(s*(w/2-.1),q+2.4,p,5,13)}
    if(i%2)for(const s of[-1,1])for(let j=0;j<2;j++)grow('vine',s*(w/2+.25),y-.2,z+(j-.5)*L*.5,.9+hash(i,j)*1.1,j?'#7fa84a':'#5f8f4a',0,s*PI/2)
  }
  note((X,Y,Z)=>{if(Z<z0-.2||Z>z1||Math.abs(X)>w/2+.2)return false;const y=at(Z);return Y<y+(Math.abs(X)>w/2-.4?.95:.02)&&Y>y-1.6},-w,w,z0,z1);
  return{z0,z1,y1}
}
return{DIM,NAVY,WINE,TEAL,WOOD,inside,wall,floor,ring,dome,spike,rail,roundRail,flight,pillar,band,shelf,sconce,chandelier,box,turn,turnAt,table,bench,stool,plate,cup,carpet,banner,bed,chair,cupboard,disc,pool,trim,causeway,glowRingAt,
  size(v){small=v;walls=[]}}
})();
