/* The ruins of Atlantis: shapes, and where everything stands. Load after places.js and cliffs.js, before wilds.js.
   One global: ATLANTIS. js/game/atlantis.js draws it: the stone's look, its lights, its fish and when it is made.
   Everything here is in the city's own space: the middle of the temple is 0,0, the ground is 0 and the avenue runs out along +z.
   The numbers to play with are in PLAN.
   ATLANTIS.parts(small)   a generator that makes the city piece by piece, so nothing freezes: {n, kit, fine, at, r}
   ATLANTIS.solid(x,y,z)   is this spot (in the world) inside stone? Shapes are noted down while the city is made.
   ATLANTIS.ground         the hill it stands on. Called by wilds.js, so it must stay the same for saved games.
   Surface kinds of its own, drawn by game/atlantis.js: 40 stone blocks, 41 fluted column, 42 carved band, 43 old gold,
   44 mosaic floor, 45 line of light, 46 crystal, 47 statue stone, 48 window, 49 picture. uv is in metres, except 41 (once round) and 42 (height 0 to 1). */
const ATLANTIS=(()=>{
const T=THREE,PI=Math.PI,TAU=PI*2,S=Math.sin,C=Math.cos,{hash,Kit,coral}=MODELS,{n3}=PLACES;
const mix=(a,b,t)=>a+(b-a)*t,cl=(v,a,b)=>v<a?a:v>b?b:v,ss=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const PLAN={
  at:[1150,-60],ry:-.3,y:-38, // where it is, which way the avenue points, how high the city floor lies (sea level is 62)
  r:138,                      // nothing else grows or is built inside this
  t1:[60,9],t2:[40,20],pod:[27,22], // the three round steps the temple stands on: how wide, how high
  statue:[0,26,-50,6.6],      // where the giant stands, and how many metres one eighth of him is
  plaza:[20,17.4],            // the round plaza he stands on bulges out of the lower terrace: how wide, and how wide its mosaic is
  arena:[-122,48,24],sky:[120,52,14], // the arena and the observatory: where, and how wide
  // the palace (js/palace.js) and the great library (js/library.js): where, how high their floor is, and which way they look.
  // Both stand on a rock of their own at the edge of the city, and a high causeway runs to each from the first terrace
  palace:[-150,-78,13.6,1.091],library:[150,-78,13.6,-1.091],crag:[50,5], // how wide those rocks are, and how high
  villas:[[-30,96.1,PI/2],[31,96.1,-PI/2],[-38,124.3,PI/2],[37,124.3,-PI/2]] // the houses you can go into: where, and which way the door looks
};
const STONE='#d9d0bb',PALE='#e9e2cf',DARK='#a89f8c',GOLD='#d8a13c',AQUA='#4ff0e0',EMBER='#ffb050',GLOW='#7dfbe8';
const co=C(PLAN.ry),si=S(PLAN.ry);
const toWorld=(a,b)=>[PLAN.at[0]+a*co+b*si,PLAN.at[1]-a*si+b*co];
const toLocal=(x,z)=>{x-=PLAN.at[0];z-=PLAN.at[1];return[x*co-z*si,x*si+z*co]};

/* ---------- the hill ---------- */
const soft=(x,z,k=0)=>n3(x,k*7.3,z);
// how far out the city floor reaches, in this direction. It runs on along the avenue
const rim=(a,b)=>{const w=Math.atan2(a,b);return 146+14*soft(S(w)*2.2+5,C(w)*2.2)+22*Math.exp(-w*w/.09)+16*Math.exp(-((Math.abs(w)-1.18)**2)/.06)};
const REACH=296; // the chasm round the city ends here
function ground(x,z,h){
  const[a,b]=toLocal(x,z),d=Math.hypot(a,b);
  if(d>REACH)return h;
  const e=rim(a,b),lumps=(soft(a*.05,b*.05,1)-.5)*1.5+(soft(a*.16,b*.16,2)-.5)*.5;
  const top=PLAN.y+lumps*ss(50,70,d)*(1-.75*ss(9,4,Math.abs(a))*ss(60,70,b));
  // the city stands on a great rock in the middle of a deep round chasm
  const crag=(soft(a*.045,b*.045,3)-.5)*16+(soft(a*.12,b*.12,4)-.5)*6;
  let y=mix(top,-72+crag,ss(e,e+24,d+crag*.4*ss(e-9,e,d)));
  for(const[X,Z]of[PLAN.palace,PLAN.library]){const q=Math.hypot(a-X,b-Z);if(q<72)y=mix(y,PLAN.y+PLAN.crag[1]+lumps,ss(PLAN.crag[0]+13,PLAN.crag[0]-2,q+crag*.35*ss(40,50,q)))}
  return mix(y,h,ss(230,REACH-3,d))
}
// 1 in the city, falling to 0 out in the open sea
const near=(x,z)=>{const d=Math.hypot(x-PLAN.at[0],z-PLAN.at[1]);return d>315?0:1-ss(212,315,d)};
// the clear water reaches further, so the whole city shows from across the chasm
const calm=(x,z)=>{const d=Math.hypot(x-PLAN.at[0],z-PLAN.at[1]);return d>440?0:(1-ss(285,440,d))*api.clear};
const ROCKS=[PLAN.palace,PLAN.library].map(([x,z])=>[x,z,PLAN.crag[0]]);
// the avenue, the arena, the observatory, the palace and the library, where nothing wild should grow
// hid: the city is not there yet (js/game/veil.js). clear: how much of its clear water there is, 0 to 1
const street=(x,z)=>{
  if(Math.abs(x-PLAN.at[0])>240||Math.abs(z-PLAN.at[1])>240)return false;
  const[a,b]=toLocal(x,z);
  for(const[X,Z,R]of[PLAN.arena,PLAN.sky,...ROCKS])if(Math.hypot(a-X,b-Z)<R+6)return true;
  return b>60&&b<185&&Math.abs(a)<11+ss(120,130,b)*17*(b<158)
};
// is this spot in or over the palace, the library or the temple, where jellyfish should not drift in? Gives the way out, or null
const roofed=(x,y,z,r=0)=>{
  if(api.hid)return null;
  for(const[a,b,R]of[[0,0,30],...ROCKS.map(q=>[q[0],q[1],46])]){const[X,Z]=toWorld(a,b);if(Math.hypot(x-X,z-Z)<R+r&&y<PLAN.y+68+r)return[x-X||.1,z-Z]}
  return null
};
// how much grass wants to grow here, or -1 where the city has no say
const paved=[];
// how high the city floor lies here, in the city's own space
const level=(a,b)=>{const[x,z]=toWorld(a,b);return ground(x,z,0)-PLAN.y};
function lush(x,z){
  if(Math.abs(x-PLAN.at[0])>200||Math.abs(z-PLAN.at[1])>200)return-1;
  const[a,b]=toLocal(x,z),d=Math.hypot(a,b),e=rim(a,b);
  if(d>e)return-1;
  let v=ss(.42,.7,soft(a*.07+40,b*.07,5)*.7+soft(a*.2,b*.2,6)*.3)*.75;
  if(wayAt(a,b))return 0;
  v*=ss(61,66,d)*ss(7,10.5,Math.abs(a)+(b<60?99:0))*(1-ss(e-14,e,d));
  for(const p of paved)if(Math.abs(p[0]-a)<p[2]+2&&Math.abs(p[1]-b)<p[2]+2)v*=ss(p[2],p[2]+1.6,Math.hypot(p[0]-a,p[1]-b));
  return v
}

/* ---------- what you bump into ---------- */
const solids=new Map,GRID=8;
/* Another landmark can build with everything here and keep its own lists: kit.lend(guest,small,f) runs f, and what f notes down goes
   into guest instead of the city. guest: {solids:new Map,lamps:[],plants:[],paved:[],domes:[]} (js/harbor.js is one) */
let host=null;
const lend=(guest,low,f)=>{const was=host,s=small;host=guest;small=!!low;try{return f()}finally{host=was;small=s}};
const feel=(M,a,y,b)=>{const l=M.get(Math.floor(a/GRID)*4096+Math.floor(b/GRID));if(l)for(const f of l)if(f(a,y,b))return true;return false};
/* Everything here takes places in the city's own space. Inside `within` they are in a building's own space instead: its middle is 0,0,
   its floor is 0 and its front looks along +z. frame(x,z,y,ry,of) makes such a space, inside another one if you like.
   slim: a tower that gets narrower: how much for each metre up. Its solids and lamps follow, its shapes are up to you (js/pharos.js) */
let now=null;
function frame(x,z,y=0,ry=0,of){
  if(of){const[X,Z]=of.to(x,z);return frame(X,Z,y+of.y,ry+of.ry)}
  const c=C(ry),s=S(ry);
  return{x,y,z,ry,c,s,to:(a,b)=>[x+a*c+b*s,z-a*s+b*c]}
}
function within(k,F,f){const was=now;now=F;k.at(F.x,F.y,F.z,F.ry,f);now=was}
const note=(q,x0,x1,z0,z1)=>{
  if(now){
    const F=now,f=q,P=[[x0,z0],[x1,z0],[x0,z1],[x1,z1]].map(p=>F.to(...p)),X=P.map(p=>p[0]),Z=P.map(p=>p[1]);
    q=(x,y,z)=>{x-=F.x;z-=F.z;y-=F.y;if(F.slim){const g=1-F.slim*y;x/=g;z/=g}return f(x*F.c-z*F.s,y,x*F.s+z*F.c)};
    x0=Math.min(...X);x1=Math.max(...X);z0=Math.min(...Z);z1=Math.max(...Z)
  }
  for(let i=Math.floor(x0/GRID);i<=Math.floor(x1/GRID);i++)for(let j=Math.floor(z0/GRID);j<=Math.floor(z1/GRID);j++){
    const k=i*4096+j;
    const M=host?host.solids:solids;
    let l=M.get(k);
    if(!l)M.set(k,l=[]);
    l.push(q)
  }};
const post=(x,z,r,y0,y1)=>note((X,Y,Z)=>Y>y0&&Y<y1&&(X-x)*(X-x)+(Z-z)*(Z-z)<r*r,x-r,x+r,z-r,z+r);
const block=(x,z,w,d,y0,y1,ry=0)=>{const c=C(ry),s=S(ry),R=Math.hypot(w,d)/2;note((X,Y,Z)=>{X-=x;Z-=z;return Y>y0&&Y<y1&&Math.abs(X*c-Z*s)<w/2&&Math.abs(X*s+Z*c)<d/2},x-R,x+R,z-R,z+R)};
const bar=(a,b,r)=>{
  const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=u[0]*u[0]+u[1]*u[1]+u[2]*u[2]||1;
  note((X,Y,Z)=>{
    const t=cl(((X-a[0])*u[0]+(Y-a[1])*u[1]+(Z-a[2])*u[2])/l,0,1);
    return Math.hypot(X-a[0]-u[0]*t,Y-a[1]-u[1]*t,Z-a[2]-u[2]*t)<r
  },Math.min(a[0],b[0])-r,Math.max(a[0],b[0])+r,Math.min(a[2],b[2])-r,Math.max(a[2],b[2])+r)
};
function solid(x,y,z){
  if(api.hid)return null;
  if(Math.abs(x-PLAN.at[0])>236||Math.abs(z-PLAN.at[1])>236)return null;
  const[a,b]=toLocal(x,z),l=solids.get(Math.floor(a/GRID)*4096+Math.floor(b/GRID));
  if(l){y-=PLAN.y;for(const f of l)if(f(a,y,b))return api.site}
  return null
}

/* ---------- shapes ---------- */
const geom=(p,n,u,i)=>{
  const g=new T.BufferGeometry;
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('normal',new T.Float32BufferAttribute(n,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(u,2));
  g.setIndex(i);
  return g
};
// a block with its edges taken off. The light runs along them, so it reads as cut stone. 24 corners, uv in metres
function hewn(w,h,d,e=.06){
  const p=[],n=[],u=[],ix=[],H=[w/2,h/2,d/2],id=(q,a)=>q*3+a;
  e=Math.min(e,w*.3,h*.3,d*.3);
  const off=hash(w*3.1+d,h)*7;
  for(let q=0;q<8;q++)for(let a=0;a<3;a++){
    const s=[q&1?1:-1,q&2?1:-1,q&4?1:-1],v=s.map((v,j)=>v*(H[j]-(j==a?0:e)));
    p.push(...v);n.push(...s.map((v,j)=>j==a?v:0));
    u.push(...(a==0?[v[2]+off,v[1]+H[1]]:a==1?[v[0]+off,v[2]]:[v[0]+off,v[1]+H[1]]))
  }
  const P=i=>[p[i*3],p[i*3+1],p[i*3+2]],poly=L=>{for(let i=1;i<L.length-1;i++){const[A,B,D]=[P(L[0]),P(L[i]),P(L[i+1])],x=[0,1,2].map(j=>B[j]-A[j]),y=[0,1,2].map(j=>D[j]-A[j]);
    const c=[x[1]*y[2]-x[2]*y[1],x[2]*y[0]-x[0]*y[2],x[0]*y[1]-x[1]*y[0]];c[0]*A[0]+c[1]*A[1]+c[2]*A[2]>0?ix.push(L[0],L[i],L[i+1]):ix.push(L[0],L[i+1],L[i])}};
  const cor=(s)=>s[0]+s[1]*2+s[2]*4;
  for(let a=0;a<3;a++){
    const b=(a+1)%3,c=(a+2)%3;
    for(const f of[0,1]){const L=[[0,0],[1,0],[1,1],[0,1]].map(([i,j])=>{const s=[0,0,0];s[a]=f;s[b]=i;s[c]=j;return id(cor(s),a)});poly(L)}
    for(const i of[0,1])for(const j of[0,1]){const k=e=>{const s=[0,0,0];s[a]=e;s[b]=i;s[c]=j;return cor(s)};poly([id(k(0),b),id(k(1),b),id(k(1),c),id(k(0),c)])}
  }
  for(let q=0;q<8;q++)poly([id(q,0),id(q,1),id(q,2)]);
  return geom(p,n,u,ix)
}
/* a profile of [radius,height] swept round the middle from angle a0 to a1. o.round: smooth along the profile. o.band: height counts
   from 0 to 1. o.ends: close the ends. o.skip(angle,t): leave this piece out. o.rough(angle,j): lift the last row */
function sweep(prof,a0,a1,seg,o={}){
  const p=[],n=[],u=[],ix=[],rows=prof.length-1;let run=0;
  const N=prof.map((q,j)=>{const a=prof[Math.max(0,j-1)],b=prof[Math.min(rows,j+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return[(b[1]-a[1])/l,-(b[0]-a[0])/l]});
  for(let j=0;j<rows;j++){
    const A=prof[j],B=prof[j+1],l=Math.hypot(B[0]-A[0],B[1]-A[1]);if(l<1e-6)continue;
    const nr=(B[1]-A[1])/l,ny=-(B[0]-A[0])/l,v0=p.length/3,R=o.R||Math.max(A[0],B[0]),k=o.band?1/l:1;
    for(let i=0;i<=seg;i++){const a=mix(a0,a1,i/seg),s=S(a),c=C(a);
      for(const e of[0,1]){const q=e?B:A,m=o.round?N[j+e]:[nr,ny],y=q[1]+(o.rough&&j+e==rows?o.rough(a):0);p.push(s*q[0],y,c*q[0]);n.push(s*m[0],m[1],c*m[0]);u.push(a*R*k,o.band?e:run+e*l)}}
    for(let i=0;i<seg;i++){if(o.skip&&o.skip(mix(a0,a1,(i+.5)/seg),(j+.5)/rows,i,j))continue;const q=v0+i*2;ix.push(q,q+2,q+1,q+1,q+2,q+3)}
    run+=l
  }
  if(o.ends)for(const[a,f]of[[a0,-1],[a1,1]]){
    const s=S(a),c=C(a),v0=p.length/3,P=prof.map(q=>new T.Vector2(q[0],q[1]));
    prof.forEach(q=>{p.push(s*q[0],q[1],c*q[0]);n.push(c*f,0,-s*f);u.push(q[0],q[1])});
    for(const t of T.ShapeUtils.triangulateShape(P,[])){
      const w=(P[t[1]].x-P[t[0]].x)*(P[t[2]].y-P[t[0]].y)-(P[t[1]].y-P[t[0]].y)*(P[t[2]].x-P[t[0]].x);
      w*f>0?ix.push(v0+t[0],v0+t[2],v0+t[1]):ix.push(v0+t[0],v0+t[1],v0+t[2])
    }
  }
  return geom(p,n,u,ix)
}
// the front of an arcade: a wall w wide and h high with a round-headed opening, d thick, standing on y=0
function archWall(w,h,d,ow,oh,seg=10){
  const s=new T.Shape,r=ow/2;
  s.moveTo(-w/2,0);s.lineTo(-r,0);s.lineTo(-r,oh-r);
  for(let i=1;i<=seg;i++){const a=PI-i/seg*PI;s.lineTo(C(a)*r,oh-r+S(a)*r)}
  s.lineTo(r,0);s.lineTo(w/2,0);s.lineTo(w/2,h);s.lineTo(-w/2,h);s.closePath();
  const g=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false,curveSegments:1});g.translate(0,0,-d/2);return g
}
const ringTop=(R0,R1,y,seg,a0=0,a1=TAU)=>{const g=sweep([[R1,y],[R0,y]],a0,a1,seg),p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i),p.getZ(i));return g};
const put=(k,g,c,kd,x=0,y=0,z=0,rx=0,ry=0,rz=0,glow=0)=>k.add(g,c,glow,k.m(x,y,z,rx,ry,rz),kd);
const tone=(c,i,v=.12)=>new T.Color(c).multiplyScalar(1-v+hash(i*1.7,i+.3)*v*2);
let small=false;
const blk=(k,w,h,d,x,y,z,c=STONE,rx=0,ry=0,rz=0,e=.07,kd=40)=>put(k,hewn(w,h,d,e),tone(c,x*3.3+z+y*7),kd,x,y,z,rx,ry,rz);

/* ---------- columns ---------- */
// a capital like an opening shell: sixteen petals over a gold collar
function capital(k,r,y,s=1){
  const n=small?16:32,rows=6,p=[],nn=[],u=[],ix=[];
  for(let j=0;j<=rows;j++)for(let i=0;i<=n;i++){
    const t=j/rows,a=i/n*TAU,q=Math.abs(C(a*8)),R=r*(.86+.66*t*t+.1*q*t),h=r*1.35*t+r*.1*q*ss(.6,1,t);
    p.push(S(a)*R,h,C(a)*R);u.push(a*r,h)
  }
  for(let j=0;j<rows;j++)for(let i=0;i<n;i++){const q=j*(n+1)+i;ix.push(q,q+1,q+n+1,q+n+1,q+1,q+n+2)}
  const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(ix);g.computeVertexNormals();
  {const m=g.attributes.normal;for(let j=0;j<=rows;j++){const a=j*(n+1),b=a+n;for(const e of['X','Y','Z']){const v=(m['get'+e](a)+m['get'+e](b))/2;m['set'+e](a,v);m['set'+e](b,v)}}}
  put(k,g,PALE,47,0,y,0);
  put(k,sweep([[r*.8,0],[r*1.02,0],[r*1.08,r*.1],[r*1.02,r*.2],[r*.8,r*.2]],0,TAU,small?12:24),GOLD,43,0,y-r*.12,0);
  put(k,hewn(r*3.1,r*.6,r*3.1,r*.09),PALE,40,0,y+r*1.62,0) // from under the petals up to 1.92 r
}
// o.cut: how much of it still stands, 0 to 1. o.r2: thinner at the top. Returns how high it is
function column(k,x,y,z,r,h,o={}){
  const id=Math.round(x*7+z*13+y),c=tone(STONE,id,.09),cut=o.cut||1,seg=small?12:24;
  k.at(x,y,z,o.ry==null?hash(id,3)*6:o.ry,()=>{
    if(!o.plain){
      put(k,hewn(r*2.9,r*.5,r*2.9,r*.1),PALE,40,0,r*.25,0);
      put(k,sweep([[r*1.36,.5*r],[r*1.42,.62*r],[r*1.36,.76*r],[r*1.18,.84*r],[r*1.22,.95*r],[r*1.12,1.05*r],[r*.98,1.1*r]],0,TAU,seg,{round:1}),PALE,47)
    }
    const y0=o.plain?0:r*1.08,y1=cut<1?mix(y0,h,cut):h-r*1.6,top=t=>r*(1-.16*t-.03*S(t*PI)*-1),P=[];
    for(let i=0;i<=5;i++){const t=i/5,q=(y0+(y1-y0)*t)/h;P.push([top(q),y0+(y1-y0)*t])}
    const jag=a=>cut<1?(hash(Math.round(a/TAU*seg)%seg,id)-.5)*r*1.1+S(a+id)*r*.6:0;
    const g=sweep(P,0,TAU,seg,{round:1,rough:jag}),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setX(i,(i>>1)%(seg+1)/seg);
    put(k,g,c,41);
    if(cut<1){
      const p=[0,y1-r*.35,0],n=[0,1,0],q=[0,0],ix=[],R=top(y1/h);
      for(let i=0;i<=seg;i++){const a=i/seg*TAU;p.push(S(a)*R,y1+jag(a%TAU),C(a)*R);n.push(S(a)*-.3,.95,C(a)*-.3);q.push(S(a)*R,C(a)*R);if(i)ix.push(0,i,i+1)}
      put(k,geom(p,n,q,ix),PALE,47)
    }
    else capital(k,r*.86,y1)
  });
  post(x,z,r*1.12,y,y+(cut<1?h*cut:h));
  return cut<1?h*cut:h
}
// a column that fell over and broke into drums
function fallen(k,x,z,ry,r,n,L,y=0){
  let q=0;
  for(let i=0;i<n;i++){
    const l=L*(.7+hash(i,x)*.5),rr=r*(1-.02*i),g=sweep([[0,0],[rr,0],[rr,l],[0,l]],0,TAU,small?10:20),u=g.attributes.uv,seg=small?10:20;
    for(let j=0;j<u.count;j++)if(j>=(seg+1)*2&&j<(seg+1)*4)u.setX(j,(j>>1)%(seg+1)/seg);
    const px=x+S(ry)*(q+l/2)+(hash(i,z)-.5)*r*.7,pz=z+C(ry)*(q+l/2)+(hash(z,i)-.5)*r*.7,a=ry+(hash(i,9+x)-.5)*.3,h=y+rr*(.45+.35*hash(i,5));
    k.at(px,h,pz,a,()=>put(k,g,tone(STONE,i+x),41,0,0,-l/2,PI/2,0,0));
    bar([px-S(a)*l/2,h,pz-C(a)*l/2],[px+S(a)*l/2,h,pz+C(a)*l/2],rr*.95);
    q+=l+r*(.1+hash(i,4)*.6)
  }
}
/* a lump of masonry that came down */
function rubble(k,x,z,n,R,s,y=0){
  for(let i=0;i<n;i++){const a=hash(i,x)*TAU,q=Math.sqrt(hash(z,i))*R,w=s*(.5+hash(i,x+z)*1.1);blk(k,w*1.4,w*.8,w,x+S(a)*q,y+w*.18,z+C(a)*q,STONE,(hash(i,1)-.5)*.9,a*3,(hash(i,2)-.5)*.9,.05)}
}

/* ---------- light, and things that grow ---------- */
const lamps=[],plants=[],domes=[],city={paved,domes};
const lamp=(x,y,z,s,reach,c=AQUA,k=3.4)=>{if(now){if(now.slim){const g=1-now.slim*y;x*=g;z*=g}[x,z]=now.to(x,z);y+=now.y}(host?host.lamps:lamps).push({x,y,z,s,reach,c,k})};
// ry: which way a vine hangs out. Its first bit reaches back over the edge it hangs from, so give the very edge as its place
const grow=(kd,x,y,z,s,c,n,ry)=>{const q={kd,x,y,z,s,c,n,ry};if(now){[q.x,q.z]=now.to(x,z);q.y+=now.y;q.ry=now.ry+(ry||0)}(host?host.plants:plants).push(q);return q};
const mark=(x,z,r,h,R=r)=>{if(now){[x,z]=now.to(x,z);h+=now.y}(host||city).paved.push([x,z,r]);(host||city).domes.push([x,z,R,h])};
// a crystal, closed below as well: many of them hang over your head
const shard=(k,x,y,z,r,h,rx=0,rz=0,c=AQUA)=>{
  const P=[[0,-h*.58],[r*.35,-h*.5],[r,-h*.18],[r*.92,h*.25],[0,h*.62]],g=sweep(P.concat(),0,TAU,6).toNonIndexed();
  g.computeVertexNormals();
  g.setIndex([...Array(g.attributes.position.count).keys()]);
  put(k,g,c,46,x,y,z,rx,hash(x,z)*6,rz,.6)
};
// a stone bowl with a crystal in it
function brazier(k,x,y,z,s=1,reach=13,c=AQUA,power){
  k.at(x,y,z,0,()=>{
    blk(k,1.5*s,.4*s,1.5*s,0,.2*s,0,PALE);
    put(k,sweep([[.3*s,.4*s],[.24*s,1*s],[.3*s,1.7*s],[.42*s,1.8*s],[1*s,2.35*s],[1.12*s,2.7*s],[1*s,2.72*s],[.86*s,2.5*s],[0,2.35*s]],0,TAU,small?12:24,{round:1}),GOLD,43);
    shard(k,0,3.15*s,0,.42*s,1.7*s,0,0,c);for(let i=0;i<4;i++){const a=i*1.57+.4;shard(k,S(a)*.45*s,2.75*s,C(a)*.45*s,.2*s,.85*s,C(a)*.5,-S(a)*.5,c)}
  });
  post(x,z,.95*s,y,y+3.4*s);lamp(x,y+3.2*s,z,s*7,reach,c,power)
}

/* ---------- lines of light ---------- */
// a ribbon along these points. uv.x runs on toward the temple, uv.y is how bright it is. fade0, fade1: metres it takes to appear and to go
function light(k,P,w,o={}){
  const p=[],n=[],u=[],ix=[],D=[0];
  for(let i=1;i<P.length;i++)D.push(D[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1],P[i][2]-P[i-1][2]));
  const L=D[P.length-1],Q=[];
  P.forEach((q,i)=>{
    if(i){
      const m=Math.max(1,Math.round((D[i]-D[i-1])/2.5));
      for(let j=1;j<=m;j++){const t=j/m;Q.push([mix(P[i-1][0],q[0],t),mix(P[i-1][1],q[1],t),mix(P[i-1][2],q[2],t),mix(D[i-1],D[i],t)])}
    }else Q.push([...q,0])
  });
  Q.forEach((q,i)=>{
    const a=Q[Math.max(0,i-1)],b=Q[Math.min(Q.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[2]-a[2])||1,sx=(b[2]-a[2])/l,sz=-(b[0]-a[0])/l;
    const v=(o.fade0?ss(0,o.fade0,q[3]):1)*(o.fade1?ss(0,o.fade1,L-q[3]):1),W=w*(.35+.65*v);
    for(const e of[-1,1]){p.push(q[0]+sx*W*e,q[1],q[2]+sz*W*e);n.push(0,1,0);u.push(q[3],v)}
    if(i){const c=i*2;ix.push(c-2,c,c-1,c-1,c,c+1)}
  });
  put(k,geom(p,n,u,ix),GLOW,45,0,0,0,0,0,0,.8)
}
const glowRing=(k,R,y,seg)=>{
  const g=sweep([[R+.17,y],[R-.17,y]],0,TAU,seg),u=g.attributes.uv;
  for(let i=0;i<u.count;i++)u.setXY(i,(i>>1)%(seg+1)/seg*Math.round(TAU*R/11.424)*11.424,1);
  put(k,g,GLOW,45,0,0,0,0,0,0,.8)
};
// a paved side way over the sand with a line of light down the middle, from a door to the avenue
const ROADEND=([x,z,R],a,d)=>[x+S(a)*(R+d),z+C(a)*(R+d)]; // where the round steps meet the sand
const VILLA=[11.5,10,5.4],ROADS=[[ROADEND(PLAN.arena,3/20*TAU,5.2),[-85,75.5],[-64,83],[-44,81.5],[-26,84.5],[-13,86.7],[-4.58,86.7]],[ROADEND(PLAN.sky,-PI/3,5.75),[85,66.5],[67,69.5],[52,75.5],[38,82.3],[25,86.2],[13,86.7],[4.58,86.7]]];
const along=(P,d)=>{const c=new T.CatmullRomCurve3(P.map(q=>new T.Vector3(q[0],0,q[1]))),n=Math.max(2,Math.round(c.getLength()/d));return c.getSpacedPoints(n)};
const house0=([x,z])=>[x-Math.sign(x)*(VILLA[1]/2+1.2),z]; // the step in front of a house by the avenue
// every side way as points a metre or so apart, and the squares they cross, so nothing grows there
const ways=()=>[...ROADS.map(P=>along(P,1.2).map(q=>[q.x,q.z])),...PLAN.villas.map(v=>{const[a,z]=house0(v),b=Math.sign(a)*4.6,n=24;return[...Array(n+1)].map((_,i)=>[mix(a,b,i/n),z])})];
let onWay=null;
const wayAt=(a,b)=>{
  if(!onWay){onWay=new Set;for(const P of ways())for(const q of P)for(let i=-2;i<3;i++)for(let j=-2;j<3;j++)onWay.add(Math.round(q[0]/.8+i)+','+Math.round(q[1]/.8+j))}
  return onWay.has(Math.round(a/.8)+','+Math.round(b/.8))
};
// how high its line lies: on the sand, rising to the height of the avenue where they meet
const lie=(x,z)=>mix(level(x,z)+.29,.325,ss(12,8.4,Math.abs(x)));
// lead: where the line comes from, inside the building, down to the paving, whose first point it stands in for
function way(k,P,lead){
  const Q=along(P,2);
  for(let i=1;i<Q.length;i++){
    const a=Q[i-1],b=Q[i],x=(a.x+b.x)/2,z=(a.z+b.z)/2,l=a.distanceTo(b),ya=lie(a.x,a.z),yb=lie(b.x,b.z);
    blk(k,2.1+.5*hash(i,x),.8,l-.05,x,(ya+yb)/2-.47,z,hash(z,i)>.5?STONE:PALE,Math.asin(cl((ya-yb)/l,-.5,.5)),Math.atan2(b.x-a.x,b.z-a.z),0,.07)
  }
  light(k,[...lead,...Q.slice(1).map(q=>[q.x,lie(q.x,q.z),q.z])],.15)
}
// a smooth stone strip that carries a line down round steps, from r0 to r1 out from the middle, where the paving starts
function chute(k,x,z,a,r0,y0,r1){
  const y1=lie(x+S(a)*r1,z+C(a)*r1)-.05;
  const t=Math.atan2(y0-y1,r1-r0),l=Math.hypot(r1-r0,y0-y1);
  k.at(x,0,z,a,()=>put(k,hewn(1.1,.5,l,.05),PALE,47,0,(y0+y1)/2-.25/C(t),(r0+r1)/2,t))
}

/* ---------- buildings ---------- */
const arched=(k,x,y,z,ry,w,h,c=PALE)=>k.at(x,y,z,ry,()=>{ // a window: a frame that stands out, and the dark room behind
  const f=archWall(w*1.7,h*1.28,.34,w,h,small?5:9);put(k,f,c,47,0,0,.05);
  const g=new T.PlaneGeometry(w,h);g.translate(0,h/2,0);put(k,g,AQUA,48,0,0,.07,0,0,0,.5);
  put(k,hewn(w*1.9,.22,.62,.05),c,40,0,-.08,.1)
});
const bandRing=(k,R,y,h,a0,a1,seg)=>{put(k,sweep([[R,y],[R,y+h]],a0,a1,seg,{band:1}),PALE,42);};
const cornice=(k,R,y,s,a0=0,a1=TAU,seg=48,ends=false)=>put(k,sweep([[R-.6*s,y],[R,y],[R+.12*s,y+.18*s],[R+.18*s,y+.4*s],[R+.55*s,y+.62*s],[R+.6*s,y+.95*s],[R-.6*s,y+.95*s]],a0,a1,seg,{ends}),PALE,47);
// a slender round tower in stages, with windows, a lantern of small columns and a golden cap. o.cut: it broke off after this many stages
function tower(k,x,z,h,r,id,o={}){
  const n=Math.max(2,Math.round(h/11)),seg=small?14:28,y0=-2,turn=hash(id,2)*6;let y=0,R=r;
  k.at(x,0,z,turn,()=>{
    // o.foot: from where to where its wide foot goes round. A tower in the corner of a building has none indoors
    const[f0,f1]=o.foot?o.foot.map(a=>a-turn):[0,TAU];
    put(k,sweep([[R*1.35,y0],[R*1.35,1.2],[R*1.2,1.5],[R*1.2,2.2],[R,2.5]],f0,f1,seg),DARK,40);
    if(o.foot)put(k,sweep([[R,y0],[R,2.5]],0,TAU,seg),DARK,40);
    y=2.5;
    for(let i=0;i<n;i++){
      const H=h/n*(1.12-.12*i),R2=R*.93,last=o.cut&&i==o.cut-1,c=tone(STONE,id+i,.08);
      if(last){
        const top=H*.62,j=a=>(n3(S(a)*2.1+id,i,C(a)*2.1)-.5)*H*.75+(hash(Math.round(a/TAU*seg)%seg,id)-.5)*.9;
        put(k,sweep([[R,y],[R*.97,y+top*.5],[R*.95,y+top]],0,TAU,seg,{rough:j}),c,40);
        put(k,sweep([[R*.78,y+top],[R*.78,y]],0,TAU,seg),DARK,40);
        const g=sweep([[R*.95,y+top],[R*.78,y+top]],0,TAU,seg),p=g.attributes.position;for(let q=0;q<p.count;q++)p.setY(q,p.getY(q)+j(((q>>1)%(seg+1))/seg*TAU));put(k,g,PALE,47);
        // the inside wall follows the broken edge
        {const b=k.cur.p,vs=(seg+1)*2,s0=b.length/3-(seg+1)*2-vs;for(let q=0;q<=seg;q++)b[(s0+q*2)*3+1]+=j(q/seg*TAU)}
        y+=top;break
      }
      put(k,sweep([[R,y],[R2,y+H]],0,TAU,seg),c,40);
      const nw=Math.max(4,Math.round(R*1.35)),wh=Math.min(H*.5,3.4),ww=wh*.38;
      for(let q=0;q<nw;q++){const a=(q+.5*(i%2))/nw*TAU,rr=mix(R,R2,.4);if(o.blind&&y<o.blind[1]&&Math.abs(angle(a+turn-o.blind[0]))<1.15)continue;arched(k,S(a)*rr,y+H*.26,C(a)*rr,a,ww,wh)}
      bandRing(k,R2+.09,y+H-1.55,1.1,0,TAU,seg);cornice(k,R2,y+H-.45,.9,0,TAU,seg);
      y+=H+.4;R=R2*.86;
    }
    if(!o.cut){
      put(k,sweep([[R*1.1,y+.025],[0,y+.025]],0,TAU,seg),PALE,40);
      const m=small?6:8,hh=R*1.5;for(let i=0;i<m;i++){const a=i/m*TAU;put(k,sweep([[R*.11,0],[R*.09,hh]],0,TAU,8),PALE,47,S(a)*R*.82,y,C(a)*R*.82)}
      put(k,sweep([[0,y+hh-.04],[R*.95,y+hh-.04]],0,TAU,seg),PALE,47);cornice(k,R*.95,y+hh-.05,.6,0,TAU,seg);y+=hh+.45;
      const D=[];for(let i=0;i<=8;i++){const a=i/8*PI/2;D.push([C(a)*R*.95*(1+.07*S(a*2)),S(a)*R*1.25])}
      const g=sweep(D,0,TAU,seg,{round:1}),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setX(i,(i>>1)%(seg+1)/seg*12);
      put(k,g,GOLD,43,0,y,0);
      put(k,sweep([[.22,0],[.14,1],[.34,1.5],[.1,2],[0,4.4]],0,TAU,8,{round:1}),GOLD,43,0,y+R*1.2,0);y+=R*1.2+4
    }
  });
  post(x,z,r*1.12,-3,y-3);
  if(small||!(id%3))lamp(x,h*.4,z,5,r+9);
  mark(x,z,r*1.35,y,r+1.5);return y
}
// a house of one to three square floors with a porch
function house(k,x,z,w,id,ry){
  const n=1+Math.floor(hash(id,4)*2.7),broken=hash(id,8)>.62;let y=0,W=w,D=w*(.75+hash(id,5)*.4);
  k.at(x,0,z,ry,()=>{
    blk(k,W*1.18,2.4,D*1.18,0,-.4,0,DARK);y=.8;
    for(let i=0;i<n;i++){
      const H=4.4-i*.3;
      if(broken&&i==n-1){ // only some walls are left
        for(const[a,b,c,d,h]of[[0,-D/2+.35,W,.7,H],[-W/2+.38,.03,.7,D-.06,H*.7],[W/2-.38,-D*.2,.7,D*.55,H*.45]])if(hash(id,a+b)>.18)blk(k,c,h,d,a,y+h/2,b,STONE);
        rubble(k,W*.2,D*.1,6,W*.3,1,y);y+=H*.6;break
      }
      blk(k,W,H,D,0,y+H/2,0,STONE,0,0,0,.09);
      for(const s of[-1,1]){const g=hewn(W+.12,.8,.06,.01),u=g.attributes.uv;for(let q=0;q<u.count;q++)u.setY(q,cl(u.getY(q)/.8,0,1)),u.setX(q,u.getX(q)/.8);put(k,g,PALE,42,0,y+H-.95,s*D/2)}
      blk(k,W+.9,.5,D+.9,0,y+H+.1,0,PALE,0,0,0,.14,47);
      const m=Math.max(2,Math.round(W/2.6));for(let q=0;q<m;q++){const a=(q-(m-1)/2)*W/m;arched(k,a,y+(i?1.1:.5),D/2,0,.95,i?2:2.5);if(!small)arched(k,a,y+1.1,-D/2,PI,.95,2)}
      const e=Math.max(1,Math.round(D/3));for(let q=0;q<e;q++)for(const s of[-1,1])arched(k,s*W/2,y+1.1,(q-(e-1)/2)*D/e,s*PI/2,.9,2);
      y+=H+.35;W*=.74;D*=.74
    }
    if(!broken&&hash(id,6)>.45){
      const R=Math.min(W,D)*.52,P=[];
      for(let i=0;i<=7;i++){const a=i/7*PI/2;P.push([C(a)*R,S(a)*R*1.05])}
      const g=sweep(P,0,TAU,small?12:24,{round:1}),u=g.attributes.uv;
      for(let i=0;i<u.count;i++)u.setX(i,u.getX(i)/R*2);
      put(k,g,GOLD,43,0,y+.5,0);
      cornice(k,R,y-.2,.7,0,TAU,small?12:24);
      y+=R+.5
    }
  });
  block(x,z,w*1.05,w*(.75+hash(id,5)*.4)*1.05,-2,5.4,ry);if(n>1&&!broken)block(x,z,w*.78,w*.8,5,y-1,ry);
  paved.push([x,z,w*.85]);domes.push([x,z,w*.8,y+1]);return y
}
// two rows of arches on a curve. h2: the height at each bay, so the end can crumble away
function aqueduct(k,R,a0,a1,bays,hs){
  const w=R*(a1-a0)/bays;
  for(let i=0;i<bays;i++){
    const a=mix(a0,a1,(i+.5)/bays),lv=hs(i);if(lv<=0)continue;
    const x=S(a)*R,z=C(a)*R;
    k.at(x,0,z,a,()=>{
      if(lv<1){for(const s of[-1,1])blk(k,1.7,(s<0?8:5)*lv+2,2.4,s*w/2,((s<0?8:5)*lv+2)/2-1,0,STONE);return}
      put(k,archWall(w+.02,12,2,w-2.1,9.6,small?7:12),tone(STONE,i),40,0,-1,0);blk(k,w+.02,.6,2.9,0,11.2,0,PALE,0,0,0,.12,47);
      if(lv>1){for(const s of[-.25,.25])put(k,archWall(w/2+.01,5.4,1.6,w/2-1.2,4.4,small?5:9),tone(STONE,i+.5),40,s*w,11.4,0);blk(k,w+.02,.9,2.6,0,17.1,0,PALE,0,0,0,.14,47)}
    });
    for(const s of[-1,1]){const q=a+s*w/2/R;post(S(q)*R,C(q)*R,1.25,-2,lv<1?6*lv:11)}
    if(lv>=1)block(x,z,w,2.2,9.4,lv>1?17.6:11.6,a);
    if(lv>=1)for(let j=0;j<3;j++){
      const f=j%2?-1:1,o=f*(lv>1?1.36:1.5);
      grow('vine',x+C(a)*(j-1)*w*.3+S(a)*o,lv>1?17.5:11.45,z-S(a)*(j-1)*w*.3+C(a)*o,.8+hash(i,j)*.9,'#6f9a4a',0,a+(f<0?PI:0))
    }
  }
}
// steps: w wide, n of them, going down along +z from y1
function stairs(k,w,n,rise,run,x,y1,z){
  const p=[],nn=[],u=[],ix=[],h=w/2,q=(A,B,c,d,N,l)=>{
    const v=p.length/3;
    for(const[a,b]of[[A,-h],[A,h],[B,-h],[B,h]])p.push(b,a[0],a[1]),nn.push(...N);
    u.push(-h,c,h,c,-h,d,h,d);
    ix.push(v,v+2,v+1,v+1,v+2,v+3)
  };
  for(let i=0;i<n;i++){const Y=y1-i*rise,Z=i*run;q([Y,Z],[Y,Z+run],Z,Z+run,[0,1,0]);q([Y,Z+run],[Y-rise,Z+run],Y,Y-rise,[0,0,1])}
  put(k,geom(p,nn,u,ix),PALE,40,x,0,z);
  const L=n*run;note((X,Y,Z)=>Math.abs(X-x)<h&&Z>z-.1&&Z<z+L&&Y<y1-(Z-z)/run*rise+.1,x-h,x+h,z-1,z+L)
}

/* ---------- the giant, as a solid shape. One unit is an eighth of him, his feet are at 0 and he looks along +z ---------- */
const smin=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25},smax=(a,b,k)=>-smin(-a,-b,k);
const ell=(x,y,z,a,b,c,r,s,t)=>{x-=a;y-=b;z-=c;const k0=Math.hypot(x/r,y/s,z/t),k1=Math.hypot(x/r/r,y/s/s,z/t/t);return k1<1e-6?-Math.min(r,s,t):k0*(k0-1)/k1};
const lim=(x,y,z,a,b,r0,r1)=>{const u=b[0]-a[0],v=b[1]-a[1],w=b[2]-a[2],p=x-a[0],q=y-a[1],r=z-a[2],t=cl((p*u+q*v+r*w)/(u*u+v*v+w*w),0,1);return Math.hypot(p-u*t,q-v*t,r-w*t)-r0-(r1-r0)*t};
const HAND=[-2.12,6.9,.72];
function headD(x,y,z){ // the head alone, in the same space
  const a=Math.abs(x);let d=ell(x,y,z,0,7.6,.06,.39,.5,.45);
  d=smin(d,ell(x,y,z,0,7.27,.2,.27,.27,.27),.16);
  d=smin(d,lim(a,y,z,[.17,7.44,.36],[.27,7.52,.24],.1,.1),.1); // cheeks
  d=smin(d,lim(a,y,z,[.03,7.695,.47],[.25,7.7,.36],.055,.05),.07); // brow
  d=smax(d,-(Math.hypot((a-.155)/1.35,y-7.585,z-.55)-.085),.07);
  d=Math.min(d,Math.hypot(a-.15,y-7.58,z-.395)-.083);
  d=smax(d,-.0-lim(a,y,z,[.08,7.612,.49],[.23,7.605,.44],.012,.012),.012); // lids
  d=smin(d,lim(x,y,z,[0,7.66,.49],[0,7.45,.61],.042,.062),.05);d=smin(d,Math.hypot(a-.055,y-7.44,z-.545)-.045,.03);
  // moustache, lips and a great curling beard
  const curl=.028*S(x*30+4*S(y*8+a*3))+.02*S(y*26+x*9+z*7);
  let b=lim(a,y,z,[.02,7.37,.55],[.25,7.16,.42],.055,.07);
  b=smin(b,ell(x,y,z,0,7.03,.36,.31,.3,.24),.1);b=smin(b,ell(x,y,z,.03,6.7,.42,.21,.36,.17),.14);b=smin(b,lim(a,y,z,[.33,7.5,.12],[.27,7.1,.26],.09,.14),.1);
  d=smin(d,b+curl,.035);
  d=Math.min(d,lim(a,y,z,[0,7.29,.575],[.07,7.285,.55],.03,.022));
  // hair, swept back and down to the shoulders
  const w=.035*S(a*24+5*S(y*6+z*3))+.022*S(y*21+a*12-z*11);
  let h=ell(x,y,z,0,7.72,-.1,.47,.47,.5);h=smax(h,-ell(x,y,z,0,7.5,.5,.33,.42,.36),.06);
  h=smin(h,lim(a,y,z,[.4,7.6,0],[.54,6.9,.02],.15,.13),.14);h=smin(h,ell(x,y,z,0,7.05,-.3,.46,.5,.24),.2);
  return smin(d,h+w,.03)
}
/* a bust for the halls: head, neck and shoulders, cut off flat at the bottom. The middle of the head is 0, it looks along +z.
   id: 0 a king with a beard, 1 a woman with her hair up, 2 a young man. Gives [skin, hair], each a distance */
function bustParts(x,y,z,id){
  const a=Math.abs(x);
  let d=ell(x,y,z,0,.16,-.06,.56,.62,.62);
  d=smin(d,ell(x,y,z,0,-.3,.12,id==1?.37:.42,.46,.42),.22);              // jaw
  d=smin(d,ell(a,y,z,.27,-.14,.4,.16,.15,.15),.12);                       // cheeks
  d=smin(d,lim(a,y,z,[.07,.2,.55],[.38,.19,.4],id==1?.055:.075,.05),.08); // brow
  d=smax(d,-ell(a,y,z,.215,.05,.62,.15,.1,.13),.06);                      // the hollow of the eye
  d=smin(d,lim(a,y,z,[.1,.125,.56],[.33,.115,.47],.026,.02),.02);         // lids over and under it
  d=smin(d,lim(a,y,z,[.12,-.05,.545],[.31,-.035,.47],.018,.016),.03);
  d=smin(d,lim(x,y,z,[0,.17,.56],[0,-.14,.71],.05,.075),.06);             // nose
  d=smin(d,ell(a,y,z,.075,-.155,.62,.055,.045,.07),.04);
  d=smin(d,lim(a,y,z,[.02,-.325,.59],[.13,-.345,.53],.04,.022),.03);      // lips
  d=smin(d,lim(a,y,z,[0,-.42,.575],[.1,-.405,.535],.05,.028),.03);
  d=smin(d,ell(x,y,z,0,-.6,.44,.15,.11,.12),.1);                          // chin
  d=smin(d,ell(a,y,z,.56,.02,-.04,.06,.16,.11),.05);                      // ears
  d=smin(d,lim(x,y,z,[0,-.45,-.08],[0,-1.15,-.12],id==1?.25:.31,id==1?.28:.36),.12);
  d=smin(d,ell(x,y,z,0,-1.42,-.08,.86,.42,.42),.2);
  // cloth over the shoulders, in folds
  let c=ell(x,y,z,0,-1.5,-.06,.9,.46,.48)-.03*S(x*13+y*9+S(y*7)*1.2);c=smax(c,.16+y+.95+x*.5,.05);d=smin(d,c,.03);
  // hair
  const w=Math.atan2(x,z+.1);let h;
  if(id==1){
    h=ell(x,y,z,0,.25,-.12,.64,.62,.68)+.022*S(w*26+S(y*7)*1.3);
    h=smax(h,-ell(x,y,z,0,-.12,.62,.47,.56,.42),.05);h=smin(h,ell(x,y,z,0,.62,-.6,.28,.27,.27)+.02*S(y*30+x*14),.06);h=smax(h,-.42-y,.06);
    h=smin(h,lim(a,y,z,[.55,.02,.12],[.52,-.48,.16],.085,.075)+.018*S(y*26),.05)
  }else{
    h=ell(x,y,z,0,.27,-.13,.63,.6,.66)+.035*S(w*17+4*S(y*5))*S(y*15+2)+.012*S(w*40);
    h=smax(h,-ell(x,y,z,0,-.1,.6,.5,id?.52:.55,.42),.06);h=smax(h,(id?-.25:-.55)-y,.08)
  }
  if(!id){ // a full beard, combed, and a moustache over the lips
    let b=ell(x,y,z,0,-.66,.33,.4,.44,.32);b=smin(b,lim(a,y,z,[.5,-.02,.14],[.42,-.45,.2],.07,.14),.12);
    b+=.028*S(x*34+3*S(y*7))-.012*S(y*20);b=smax(b,-ell(x,y,z,0,-.36,.7,.19,.1,.25),.04);
    b=smin(b,lim(a,y,z,[.03,-.255,.645],[.27,-.36,.5],.05,.035),.03);h=Math.min(h,b)
  }
  return[smax(d,-1.62-y,.02),h]
}
function bodyD(x,y,z){
  const a=Math.abs(x);let d=9;
  if(y>3.6){
    d=ell(x,y,z,0,5.72,-.02,.76,.98,.47);
    d=smin(d,ell(x,y,z,0,4.55,0,.62,.6,.42),.35);
    d=smin(d,ell(a,y,z,.35,6.02,.3,.4,.29,.2),.12); // chest
    d=smin(d,lim(a,y,z,[.62,6.25,-.22],[.55,5.2,-.18],.24,.2),.2); // back
    for(let i=0;i<3;i++)d=smin(d,ell(a,y,z,.16,5.42-i*.3,.38-i*.015,.15,.14,.11),.05);
    d=smin(d,ell(a,y,z,.54,4.72,.1,.2,.36,.3),.12);
    d=smin(d,lim(x,y,z,[0,6.45,-.05],[0,7.15,.05],.31,.26),.14);d=smin(d,lim(a,y,z,[.12,6.85,-.12],[.8,6.45,-.08],.17,.19),.18);
    d=smin(d,ell(a,y,z,.98,6.28,-.02,.33,.36,.33),.12);
    // the arm that holds the trident
    d=smin(d,lim(x,y,z,[-1.02,6.25,0],[-1.86,5.72,.12],.27,.21),.1);d=smin(d,ell(x,y,z,-1.4,6.07,.17,.3,.17,.17),.1);
    d=smin(d,lim(x,y,z,[-1.86,5.72,.12],[-2.08,6.62,.58],.215,.125),.08);
    d=smin(d,ell(x,y,z,-2.06,6.88,.62,.15,.2,.14),.08);
    if(x<-1.6)for(let i=0;i<4;i++){const f=6.76+i*.085;d=smin(d,lim(x,y,z,[-2.0,f,.74],[-2.22,f,.84],.05,.045),.02);d=smin(d,lim(x,y,z,[-2.22,f,.84],[-2.3,f,.68],.045,.04),.02)}
    // the other arm reaches out, and is broken off below the elbow
    d=smin(d,lim(x,y,z,[1.02,6.25,0],[1.42,5.15,.12],.27,.21),.1);d=smin(d,ell(x,y,z,1.2,5.8,.16,.18,.32,.16),.1);
    if(x>.9){let f=lim(x,y,z,[1.42,5.15,.12],[1.5,4.98,1.1],.215,.15);f=Math.max(f,z-.72-.12*S(x*9)-.1*S(y*11));d=smin(d,f,.08)}
  }
  if(y<5.4){
    // legs, and the cloth round them
    const L=Math.min(lim(x,y,z,[.4,4.1,.05],[.5,2.3,.5],.42,.3),lim(x,y,z,[.5,2.3,.5],[.55,.4,.02],.3,.2)),Rr=lim(x,y,z,[-.4,4.1,0],[-.42,.3,0],.42,.22);
    let c=smin(L,Rr,.55);c=smin(c,Math.hypot(x/1.05,z/.72)*.8-mix(.72,.5,ss(.4,4.4,y)),.3)-.05;
    const w=Math.atan2(x,z+.1),f=S(w*9+y*.9+S(y*1.3+w*2)*.9),g=S(w*17-y*1.7),sag=S(y*4.2-Math.abs(x-.1)*3.4+w);
    c+=-.055*f*Math.abs(f)-.02*g-.03*sag*ss(.9,.2,Math.abs(w));c=smax(c,.42+.05*S(w*7)-y,.08);c=smax(c,y-4.5+x*.22,.1);
    d=smin(d,c,.04);
    // feet
    d=Math.min(d,smin(lim(x,y,z,[.58,.2,-.05],[.66,.13,.62],.19,.13),lim(x,y,z,[-.44,.2,-.1],[-.5,.13,.6],.19,.13),.02));
    d=Math.min(d,Math.max(Math.hypot(x*.62,z*.8)-1.05,Math.abs(y+.12)-.2))
  }
  // a thick roll of cloth round the hips, up over the shoulder and down his back
  if(y>3.4&&y<5.3){const w=Math.atan2(x/.74,z/.52),q=Math.hypot(x/.74,z/.52)-1,h=y-4.42+x*.24+.05*S(w*3);d=smin(d,Math.hypot(q*.62,h)-.165+.03*S(w*22+h*16),.05)}
  if(z<.55&&y>.1&&y<7){
    const t=ss(6.7,1,y),X=x-.12+.1*S(y*1.1),W=mix(.86,1.3,t),zc=-.5-.32*t+.13*X*X-.05;
    let c=Math.max(Math.abs(z-zc-.055*S(X*12+S(y*1.6)*1.2)-.03*S(X*23+y))-.065,Math.abs(X)-W);c=Math.max(c,y-6.62-.2*x,.3+.06*S(X*9)-y);d=smin(d,c,.05);
    if(y>4.2)d=smin(d,lim(x,y,z,[1,6.62,-.3],[.72,6.5,.3],.16,.13)+.02*S(z*30),.08);if(y>4.2)d=smin(d,lim(x,y,z,[.72,6.5,.3],[.6,5.6,.44],.13,.06)+.02*S(x*34),.06)
  }
  return d
}
// one colossal hand, wrist at 0, fingers up +y, palm to +z
function handD(x,y,z){
  let d=ell(x,y,z,0,1.05,0,.5,.62,.21);d=smin(d,lim(x,y,z,[0,-.9,0],[0,.6,0],.3,.33),.2);d=smax(d,-ell(x,y,z,0,1.05,.36,.3,.42,.2),.12);
  const F=[[-.38,1.45,.24,.98],[-.13,1.58,.3,1.12],[.13,1.55,.26,1.05],[.36,1.4,.2,.82]];
  F.forEach(([a,b,c,l],i)=>{const s=(i-1.5)*.09,p=[a,b,0],q=[a+s*.7,b+l*.42,.1+c*.3],r=[a+s,b+l*.74,.28+c],t=[a+s*1.1,b+l*.9,.52+c*1.5];
    let f=lim(x,y,z,p,q,.135,.125);f=smin(f,lim(x,y,z,q,r,.13,.115),.04);f=smin(f,lim(x,y,z,r,t,.115,.09),.04);d=smin(d,f,.05)});
  let t=lim(x,y,z,[.34,.62,.06],[.72,1.05,.26],.19,.15);t=smin(t,lim(x,y,z,[.72,1.05,.26],[.78,1.45,.5],.145,.1),.05);d=smin(d,t,.12);
  return Math.max(d,-.75-y-.12*S(x*13)-.1*S(z*17))
}
/* turns a solid shape into a smooth mesh. Only looks closely where the surface can be. Pauses often, so it can be spread out */
function*skinOf(f,a,b,st){
  const N=[0,1,2].map(i=>Math.ceil((b[i]-a[i])/st)+1),[nx,ny,nz]=N,D=new Float32Array(nx*ny*nz).fill(9),B=6,id=(i,j,k)=>i+nx*(j+ny*k),on=[];
  for(let k=0;k<nz-1;k+=B){for(let j=0;j<ny-1;j+=B){for(let i=0;i<nx-1;i+=B){
    const v=f(a[0]+(i+B/2)*st,a[1]+(j+B/2)*st,a[2]+(k+B/2)*st);if(Math.abs(v)>B*st*1.35)continue;on.push([i,j,k]);
    for(let z=k;z<=Math.min(k+B,nz-1);z++)for(let y=j;y<=Math.min(j+B,ny-1);y++)for(let x=i;x<=Math.min(i+B,nx-1);x++){const q=id(x,y,z);if(D[q]==9)D[q]=f(a[0]+x*st,a[1]+y*st,a[2]+z*st)}
  }yield}}
  const vi=new Int32Array(nx*ny*nz).fill(-1),p=[],n=[],u=[],ix=[],e=st*.5,E=[];for(let c=0;c<8;c++)for(const d of[1,2,4])if(!(c&d))E.push([c,c|d]);
  const Q=new Float32Array(8);let w=0;
  const cells=function*(){for(const[i0,j0,k0]of on)for(let k=k0;k<Math.min(k0+B,nz-1);k++)for(let j=j0;j<Math.min(j0+B,ny-1);j++)for(let i=i0;i<Math.min(i0+B,nx-1);i++)yield[i,j,k]};
  for(const[i,j,k]of cells()){
    if(++w%800==0)yield;
    let m=0;for(let c=0;c<8;c++){const v=Q[c]=D[id(i+(c&1),j+(c>>1&1),k+(c>>2&1))];if(v<0)m++}if(!m||m==8)continue;
    let X=0,Y=0,Z=0,s=0;for(const[c,d]of E){if(Q[c]<0==Q[d]<0)continue;const t=Q[c]/(Q[c]-Q[d]);X+=(c&1)+((d&1)-(c&1))*t;Y+=(c>>1&1)+((d>>1&1)-(c>>1&1))*t;Z+=(c>>2&1)+((d>>2&1)-(c>>2&1))*t;s++}
    const x=a[0]+(i+X/s)*st,y=a[1]+(j+Y/s)*st,z=a[2]+(k+Z/s)*st,gx=f(x+e,y,z)-f(x-e,y,z),gy=f(x,y+e,z)-f(x,y-e,z),gz=f(x,y,z+e)-f(x,y,z-e),l=Math.hypot(gx,gy,gz)||1;
    vi[id(i,j,k)]=p.length/3;p.push(x,y,z);n.push(gx/l,gy/l,gz/l);u.push(x,y)
  }
  const quad=(q,s)=>{if(q.some(v=>v<0))return;s?ix.push(q[0],q[1],q[2],q[0],q[2],q[3]):ix.push(q[0],q[2],q[1],q[0],q[3],q[2])};
  for(const[i,j,k]of cells()){
    if(++w%3000==0)yield;
    if(!i||!j||!k)continue;const s=D[id(i,j,k)]<0;
    if(s!=D[id(i+1,j,k)]<0)quad([vi[id(i,j-1,k-1)],vi[id(i,j,k-1)],vi[id(i,j,k)],vi[id(i,j-1,k)]],s);
    if(s!=D[id(i,j+1,k)]<0)quad([vi[id(i-1,j,k-1)],vi[id(i-1,j,k)],vi[id(i,j,k)],vi[id(i,j,k-1)]],s);
    if(s!=D[id(i,j,k+1)]<0)quad([vi[id(i-1,j-1,k)],vi[id(i,j-1,k)],vi[id(i,j,k)],vi[id(i-1,j,k)]],s)
  }
  return geom(p,n,u,ix)
}

/* ---------- the hall under the temple ---------- */
// the forecourt of the sealed door (js/sealed.js), dug into both terraces on the side of the giant: half its width, from where to where, floor, ceiling
const GATE={w:6.5,z0:21.5,z1:37,y0:3,y1:17.7};
const inGate=(X,Y,Z)=>Z<-GATE.z0&&Z>-GATE.z1&&Math.abs(X)<GATE.w&&Y<GATE.y1&&Y>GATE.y0-1;
const HALL={r:23,o:4.4,w:3.4,h:7.6}; // how wide the hall, the opening over it and its two doors are, and how high the doors
const inHall=(X,Y,Z)=>{if(inGate(X,Y,Z))return true;const y=Y-PLAN.t1[1],r=Math.hypot(X,Z);return y>0&&(r<HALL.r-.3&&y<8.2||r<HALL.o||Math.abs(Z)<HALL.w&&y<HALL.h-.8&&r>20)};
// a round-headed passage seen from inside, len long, from z=0 on
function vault(k,w,h,len,c=STONE){
  const P=[[-w,0],[-w,h-w]],p=[],n=[],u=[],ix=[],m=small?8:16;let run=0;
  for(let i=1;i<m;i++){const a=PI-i/m*PI;P.push([C(a)*w,h-w+S(a)*w])}
  P.push([w,h-w],[w,0]);
  for(let i=1;i<P.length;i++){
    const[a,b]=[P[i-1],P[i]],l=Math.hypot(b[0]-a[0],b[1]-a[1]),N=[(b[1]-a[1])/l,-(b[0]-a[0])/l,0],v=p.length/3;
    for(const[q,e]of[[a,0],[b,l]])for(const z of[0,len]){p.push(q[0],q[1],z);n.push(...N);u.push(z,run+e)}
    ix.push(v,v+2,v+1,v+1,v+2,v+3);run+=l
  }
  put(k,geom(p,n,u,ix),c,40)
}
// a round picture in small coloured stones, in a gold frame, facing +z. id: 0 sun, 1 fish, 2 trident, 3 ship
function mural(k,R,id){
  const g=new T.CircleGeometry(R,small?20:40),p=g.attributes.position,u=g.attributes.uv;
  for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i)/R+id*4,p.getY(i)/R);
  put(k,g,PALE,49,0,0,.02);
  k.add(new T.TorusGeometry(R,.16,6,small?24:48),GOLD,0,null,43)
}
function hall(k,Y1,Y2,Y3,R2,sg){
  const R=HALL.r,seg=sg,W=HALL.w,H=HALL.h,side=a=>Math.abs(Math.abs(angle(a))-PI/2),back=a=>PI-Math.abs(angle(a));
  put(k,ringTop(0,R,Y1+.01,seg),STONE,44);put(k,ringTop(R,R2,Y1+.01,seg,-2.5,2.5),STONE,44);
  put(k,sweep([[R,Y1+8.1],[R,Y1+H+.6],[R,Y1]],0,TAU,seg,{skip:(a,t,i,j)=>j==1&&(side(a)<.17||back(a)<.27)}),STONE,40);
  put(k,sweep([[HALL.o,Y2-1],[13.6,Y2-1.3],[14.4,Y2-2.1],[19.6,Y2-2.1],[20.2,Y1+8.1],[R,Y1+8.1]],0,TAU,seg),PALE,47);
  put(k,sweep([[14.38,Y2-1.35],[14.38,Y2-2.05]].reverse(),0,TAU,seg,{band:1}),GOLD,42);
  put(k,sweep([[R-.04,Y1+8.05],[R-.04,Y1+7]],0,TAU,seg,{band:1,skip:a=>side(a)<.17||back(a)<.27}),GOLD,42);
  // the round opening, with a golden rim above and below
  put(k,sweep([[HALL.o,Y3],[HALL.o,Y2-1]],0,TAU,seg),STONE,40);
  for(const[y,r]of[[Y3+.05,.3],[Y2-1,.22]])k.add(new T.TorusGeometry(HALL.o+.1,r,8,small?32:64),GOLD,0,k.m(0,y,0,PI/2),43);
  for(let i=0;i<12;i++){const a=(i+.5)/12*TAU;column(k,S(a)*17,Y1,C(a)*17,.72,Y2-2.1-Y1,{ry:a})}
  // pictures on the wall between the columns
  for(let i=0;i<12;i++){const a=i/12*TAU;if(side(a)<.3||i%6==1||i%6==5||i==6)continue;k.at(S(a)*(R-.12),Y1+3.9,C(a)*(R-.12),a+PI,()=>mural(k,2.3,i%4))}
  // under the opening: a round basin with crystals, where the light comes down
  put(k,sweep([[4.6,0],[4.6,.3],[4.1,.3],[4.1,.6],[3.6,.6],[3.6,1.05],[3.2,1.05],[3.1,.6],[0,.6]],0,TAU,small?24:48),PALE,47,0,Y1,0);
  k.add(new T.TorusGeometry(3.4,.13,6,small?24:48),GOLD,0,k.m(0,Y1+1.07,0,PI/2),43);
  for(let i=0;i<9;i++){const a=i/9*TAU,q=i%3?2.3:1.5;shard(k,S(a)*q,Y1+1.1,C(a)*q,.22+.12*(i%2),1.1+hash(i,2)*1.1,C(a)*.35,-S(a)*.35)}
  shard(k,0,Y1+1.6,0,.5,2.6);lamp(0,Y1+2.4,0,9,22);
  post(0,0,3.6,Y1-1,Y1+1.1);
  glowRing(k,6.4,Y1+.05,seg);
  for(const s of[-1,1]){
    k.at(s*21.8,Y1,0,s*PI/2,()=>{
      vault(k,W,H,17.2);
      put(k,archWall(9.2,8.05,1.3,W*2-.06,H-.03,small?8:16),PALE,40,0,0,.6);
      // the door outside: a great frame that stands out from the terrace wall, with a golden sun over it
      k.at(0,0,17.6,0,()=>{
        const h=Y2-Y1-.95,out=17.9;put(k,archWall(out,h,3,W*2-.03,H-.015,small?8:16),STONE,40);
        put(k,archWall(W*2+1.6,H+.8,.5,W*2-.07,H-.035,small?8:16),PALE,47,0,0,1.6);
        for(const e of[-1,1]){column(k,e*5.3,0,2.5,.7,h,{ry:0});blk(k,3,h,.5,e*7.6,h/2,1.6,PALE,0,0,0,.1,47)}
        blk(k,13.4,.9,3.4,0,h+.35,2.1,PALE,0,0,0,.14,47);
        put(k,new T.CylinderGeometry(.8,.8,.3,28),GOLD,43,0,H+1.4,1.75,PI/2);
        for(let i=0;i<12;i++){const a=i/12*TAU;put(k,sweep([[.13,0],[0,.6]],0,TAU,4),GOLD,43,S(a)*.85,H+1.4+C(a)*.85,1.8,0,0,-a)}
      })
    });
    for(const e of[-1,1])post(s*41.9,e*5.3,.8,Y1-1,Y2);
    light(k,[[s*(PLAN.t1[0]-6.6),Y1+.065,0],[s*6.4,Y1+.065,0]],.17);
    for(const e of[-1,1])brazier(k,s*11.3,Y1,e*9,.8,17,EMBER)
  }
}

/* ---------- round buildings of arches: the arena and the observatory ---------- */
// one ring of n arches. o.gone(i): this one has fallen, 0 to 1 of it still stands
function arches(k,x,z,R,y,H,n,ow,oh,d,o={}){
  const W=2*R*Math.tan(PI/n),stand=i=>o.gone?o.gone(i):1;
  for(let i=0;i<n;i++){
    const a=i/n*TAU,q=stand(i);
    k.at(x+S(a)*R,y,z+C(a)*R,a,()=>{
      if(q<=0)return;
      if(q<1){for(const s of[-1,1])blk(k,(W-ow)/2,H*q*(s<0?1:.6),d,s*(W+ow)/4,H*q*(s<0?.5:.3),0,STONE,0,0,0,.12);return}
      put(k,archWall(W+.04,H,d,ow,oh,small?6:12),tone(STONE,i+x),40);
      put(k,archWall(ow+.9,oh+.45,.3,ow-.04,oh-.02,small?6:12),PALE,47,0,0,d/2);
      const g=hewn(W+.06,.9,.12,.01),u=g.attributes.uv;for(let j=0;j<u.count;j++)u.setXY(j,u.getX(j)/.9,cl(u.getY(j)/.9,0,1));put(k,g,PALE,42,0,H-.75,d/2+.02);
      blk(k,W+.5,.6,d+1,0,H+.1-(i%2)*.015,.1,PALE,0,0,0,.12,47)
    });
    // a half column in front of every pier
    if(q>=1){const b=a+PI/n,D=R/C(PI/n)+d/2;k.at(x+S(b)*D,y,z+C(b)*D,b,()=>put(k,sweep([[.62,0],[.62,.5],[.46,.7],[.4,H-1.6],[.62,H-1.3],[.62,H-1.15]],0,TAU,small?8:14),PALE,47))}
  }
  note((X,Y,Z)=>{X-=x;Z-=z;Y-=y;if(Y<0||Y>H+.4)return false;const r=Math.hypot(X,Z);if(Math.abs(r-R)>d/2+.9)return false;
    const t=Math.atan2(X,Z)/TAU*n,i=Math.round(t),e=(t-i)/n*TAU,q=stand((i+n)%n);if(Math.abs(r*C(e)-R)>d/2+.1)return false;
    if(Math.abs(r*S(e))<ow/2&&Y<oh-.2*ow)return false;return Y<H*q},x-R-3,x+R+3,z-R-3,z+R+3)
}
function steps(k,x,z,R,n,rise,run,y=0){ // round steps, n of them, R at the top
  const P=[[R+n*run,y-1.2]];for(let i=0;i<n;i++)P.push([R+(n-i)*run,y+(i+1)*rise],[R+(n-1-i)*run,y+(i+1)*rise]);
  const g=sweep(P,0,TAU,small?40:80);put(k,g,PALE,40,x,0,z);put(k,ringTop(0,R,y+n*rise,small?40:80),STONE,44,x,0,z);
  note((X,Y,Z)=>{const r=Math.hypot(X-x,Z-z);return r<R+n*run&&Y<y+Math.min(n,Math.floor((R+n*run-r)/run)+1)*rise},x-R-4,x+R+4,z-R-4,z+R+4)
}
function arena(k,x,z,R){
  const n=20,fell=i=>i==13?.55:i==14?.3:i==15?.7:i==5?.8:1,door=Math.round(Math.atan2(20,12)/TAU*n),seg=small?40:80;
  steps(k,x,z,R+2.4,3,.3,.7);
  arches(k,x,z,R,.9,8.6,n,4.6,7,1.7);
  arches(k,x,z,R-.5,9.9,6.6,n,3.2,5,1.4,{gone:i=>fell(i)<1?0:i>8&&i<13||i==16?1:i%7==4?.4:1});
  // rows of seats go down to the floor, with a way through at both ends
  const P=[[R-1,.9],[R-1,8.4]],m=9;for(let i=0;i<m;i++)P.push([R-1.9-i*1.05,8.4-i*.82],[R-1.9-i*1.05,8.4-(i+1)*.82]);P.push([R-1.9-(m-1)*1.05,.9]);
  const a0=door/n*TAU,g=.17;
  for(const b of[a0+g,a0+PI+g])put(k,sweep(P,b,b+PI-2*g,seg/2,{ends:1}),PALE,40,x,0,z);
  note((X,Y,Z)=>{
    X-=x;
    Z-=z;
    const r=Math.hypot(X,Z);
    if(r>R-1||r<R-1.9-(m-1)*1.05||Math.abs(S(Math.atan2(X,Z)-a0))<S(g))return false;
    return Y<8.4-Math.max(0,Math.ceil((R-1.9-r)/1.05))*.82
  },x-R,x+R,z-R,z+R);
  // in the middle a great crystal on a golden wheel, and a ring of tall lamps
  put(k,sweep([[3.4,.9],[3.4,1.3],[2.9,1.3],[2.9,1.7],[0,1.7]],0,TAU,small?20:40),PALE,47,x,0,z);
  k.add(new T.TorusGeometry(2.4,.2,6,small?24:48),GOLD,0,k.m(x,1.85,z,PI/2),43);
  shard(k,x,4.4,z,1,6);for(let i=0;i<6;i++){const a=i/6*TAU;shard(k,x+S(a)*1.3,2.5,z+C(a)*1.3,.4,2.2,C(a)*.4,-S(a)*.4)}
  post(x,z,3,0,6);lamp(x,5,z,13,30,AQUA,1.5);
  for(let i=0;i<6;i++){const a=a0+(i+.5)/6*TAU;brazier(k,x+S(a)*9.4,.9,z+C(a)*9.4,.8,12,EMBER,1.8)}
  glowRing2(k,x,z,6,.94);
  chute(k,x,z,a0,R+3.1,.93,R+5.2);
  for(let i=0;i<n;i++)if(hash(i,31)>.3){const a=(i+hash(i,8)*.6)/n*TAU;grow('vine',x+S(a)*(R+1.2),fell(i)<1?9.6:i%7==4?9.6:16.4,z+C(a)*(R+1.2),1+hash(i,3)*1.6,i%2?'#7fa84a':'#5f8f4a',0,a)}
  rubble(k,x+S(13.9/n*TAU)*(R+4),z+C(13.9/n*TAU)*(R+4),16,4.5,1.7);
  paved.push([x,z,R+5]);domes.push([x,z,R,17])
}
const glowRing2=(k,x,z,R,y)=>k.at(x,0,z,0,()=>glowRing(k,R,y,small?40:80));
// an open round hall of two storeys. A golden globe turns on top of it (game/atlantis.js)
function observatory(k,x,z,R){
  const n=12,seg=small?36:72,y0=1.2,H1=10.5,y1=y0+H1+.4,R2=R-3.4,H2=7.6,y2=y1+H2+.4;
  steps(k,x,z,R+2,4,.3,.75);
  arches(k,x,z,R,y0,H1,n,4.8,8.2,1.6);
  arches(k,x,z,R2,y1,H2,n,3.4,5.6,1.3);
  // the floor between the storeys has a round hole, so you can look (and swim) up
  const ho=5;
  put(k,ringTop(ho,R+.4,y1+.025,seg),STONE,44,x,0,z);put(k,sweep([[ho,y1-.7],[R,y1-.7]],0,TAU,seg),PALE,47,x,0,z);put(k,sweep([[ho,y1+.025],[ho,y1-.7]],0,TAU,seg),GOLD,43,x,0,z);
  note((X,Y,Z)=>{const r=Math.hypot(X-x,Z-z);return r>ho&&r<R+.6&&Y>y1-.7&&Y<y1},x-R-1,x+R+1,z-R-1,z+R+1);
  // the roof: a low golden dome with a round opening under the globe
  cornice(k,R2+.7,y2-.1,1,0,TAU,seg);
  const D=[],oh=2.6;for(let i=0;i<=8;i++){const t=i/8;D.push([mix(R2+.9,oh,t),y2+.75+3.4*S(t*PI/2)])}
  for(const f of[0,1]){const g=sweep(f?D.map(q=>[q[0],q[1]-.35]).reverse():D,0,TAU,seg,{round:1}),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setX(i,(i>>1)%(seg+1)/seg*30);put(k,g,GOLD,43,x,0,z)}
  note((X,Y,Z)=>{const r=Math.hypot(X-x,Z-z);if(r<oh||r>R2+1.2)return false;const h=y2+.75+3.4*S(cl((R2+.9-r)/(R2+.9-oh),0,1)*PI/2);return Y<h+.1&&Y>h-.5},x-R2-2,x+R2+2,z-R2-2,z+R2+2);
  // four golden arms hold the globe up
  const G=api.globe;
  for(let i=0;i<4;i++){
    const a=(i+.5)/4*TAU,P=[[R2*.72,y2+2.6],[R2*1.02,y2+6],[G[3]+1.5,G[1]-2],[G[3]+.4,G[1]+1.2]].map(([r,h])=>new T.Vector3(x+S(a)*r,h,z+C(a)*r));
    k.add(new T.TubeGeometry(new T.CatmullRomCurve3(P),small?10:20,.3,small?6:9),GOLD,0,null,43);
    k.sp(.55,P[3].x,P[3].y,P[3].z,AQUA,.6,1,1,1,8)
  }
  // inside: a round table with a map of the stars, and lamps
  put(k,sweep([[.9,y0],[.7,y0+.5],[.7,y0+1],[2.3,y0+1.3],[2.4,y0+1.5],[2.2,y0+1.55]],0,TAU,small?20:40),PALE,47,x,0,z);
  {
    const g=new T.CircleGeometry(2.2,small?20:40);
    g.rotateX(-PI/2);
    const p=g.attributes.position,u=g.attributes.uv;
    for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i)*7,p.getZ(i)*7);
    put(k,g,PALE,44,x,y0+1.56,z)
  }
  shard(k,x,y0+2.28,z,.3,1.5);post(x,z,2.3,y0,y0+1.6);lamp(x,y0+3,z,8,20);lamp(x,G[1],z,16,30);
  for(let i=0;i<4;i++){const a=(i+.5)/4*TAU;brazier(k,x+S(a)*8.4,y0,z+C(a)*8.4,.75,13,EMBER)}
  for(let i=0;i<n;i++)if(hash(i,41)>.35){const a=(i+hash(i,8)*.6)/n*TAU;grow('vine',x+S(a)*(R+1.2),y1,z+C(a)*(R+1.2),.9+hash(i,3)*1.3,i%2?'#7fa84a':'#93ad52',0,a)}
  glowRing2(k,x,z,4.2,y0+.04);
  chute(k,x,z,-PI/3,R+2.75,y0+.03,R+5.75);
  paved.push([x,z,R+5]);domes.push([x,z,R,y2+4])
}

/* ---------- a house you can go into. The door looks along +z before it is turned ---------- */
function villa(k,x,z,ry,id){
  const[W,D,H]=VILLA,t=.7,y=.5,c=tone(STONE,id*3+1,.06),co=C(ry),si=S(ry);
  // the same place in the city's own space
  const to=(a,b)=>[x+a*co+b*si,z-a*si+b*co],solidBox=(a,b,w,d,y0,y1)=>{const[X,Z]=to(a,b);block(X,Z,w,d,y0,y1,ry)};
  k.at(x,0,z,ry,()=>{
    blk(k,W+2.4,2,D+2.4,0,-.72,0,DARK);
    put(k,(()=>{
      const g=new T.PlaneGeometry(W,D);
      g.rotateX(-PI/2);
      const p=g.attributes.position,u=g.attributes.uv;
      for(let i=0;i<4;i++)u.setXY(i,p.getX(i)*1.6,p.getZ(i)*1.6);
      return g
    })(),PALE,44,0,y,0);
    blk(k,W+.3,.5,D+.3,0,y-.27,0,PALE);
    // walls: a wide door in front, arched windows on the sides
    put(k,archWall(W,H,t,2.8,3.9,small?6:12),c,40,0,y,D/2-t/2);
    put(k,archWall(3.8,4.5,.4,2.76,3.88,small?6:12),PALE,47,0,y,D/2+.05);
    blk(k,W,H,t,0,y+H/2,-D/2+t/2,STONE);
    for(const s of[-1,1]){
      blk(k,t,1.5,D-1.3,s*(W/2-t/2),y+.75,0,STONE);
      for(const q of[-1,1])put(k,archWall((D-1.3)/2+.02,H-1.5,t,1.7,2.5,small?5:9),c,40,s*(W/2-t/2),y+1.5,q*(D-1.3)/4,0,PI/2);
      column(k,s*3.4,y-.1,D/2+1.3,.36,4.6,{ry:0});
      for(const q of[-1,1]){
        const g=hewn(q>0?W:D,.8,.06,.01),u=g.attributes.uv;
        for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)/.8,cl(u.getY(i)/.8,0,1));
        q>0?put(k,g,PALE,42,0,y+H-.6,s*D/2):put(k,g,PALE,42,s*W/2,y+H-.6,0,0,PI/2)
      }
    }
    blk(k,8.6,.45,2.9,0,y+4.7,D/2+1.2,PALE,0,0,0,.1,47); // the porch
    // the roof, with a square opening in the middle, a low wall round it and a frame for the vines
    const o=1.8,rw=W+1.1,rd=D+1.1,ty=y+H+.22;
    for(const s of[-1,1]){
      blk(k,rw,.5,rd/2-o,0,ty,s*(rd/4+o/2),PALE,0,0,0,.1,47);blk(k,rw/2-o,.5,o*2,s*(rw/4+o/2),ty,0,PALE,0,0,0,.1,47);
      blk(k,W,.7,.35,0,ty+.55,s*(D/2-.2),STONE);blk(k,.35,.7,D-.8,s*(W/2-.2),ty+.55,0,STONE);
      blk(k,.3,.3,o*2+.9,s*(o+.15),ty+.35,0,GOLD,0,0,0,.05,43);blk(k,o*2+.86,.27,.26,0,ty+.35,s*(o+.15),GOLD,0,0,0,.05,43)
    }
    if(id%2)for(const[a,b]of[[-3.9,-3.2],[3.9,-3.2],[-3.9,3.2],[3.9,3.2]])column(k,a,ty+.2,b,.3,3.4,{ry:0});
    if(id%2)for(const s of[-1,1]){blk(k,9,.35,.4,0,ty+3.76,s*3.2,PALE);for(const q of[-3,-1,1,3])if(s>0)blk(k,.3,.25,7.6,q,ty+4.05,0,PALE)}
    else for(const s of[-1,1]){
      const g=sweep([[1.5,0],[1.5,.3],[1.35,.8],[.95,1.3],[.4,1.6],[0,1.7]],0,TAU,small?12:24,{round:1}),u=g.attributes.uv;
      for(let i=0;i<u.count;i++)u.setX(i,u.getX(i)*1.2);
      put(k,g,GOLD,43,s*3.7,ty+.2,-2.6)
    }
    // inside: a table with two benches, a stone bed, jars, a shelf and a picture on the wall
    blk(k,2.6,.16,1.3,-2.9,y+.86,1.5,PALE,0,0,0,.05,47);for(const s of[-1,1]){blk(k,.3,.8,.9,-2.9+s*.9,y+.4,1.5,STONE,0,0,0,.05,47);blk(k,2.2,.45,.45,-2.9,y+.22,1.5+s*1.15,STONE,0,0,0,.05,47)}
    put(k,sweep([[.05,0],[.3,.04],[.42,.2],[.38,.2],[.26,.08],[0,.06]],0,TAU,16,{round:1}),GOLD,43,-2.6,y+.94,1.5);
    put(k,sweep([[.12,0],[.05,.05],[.05,.2],[.14,.3],[.13,.46],[.1,.46]],0,TAU,12,{round:1}),GOLD,43,-3.5,y+.94,1.3);
    blk(k,2.1,.7,4,3.9,y+.35,-2.1,STONE,0,0,0,.1,47);blk(k,1.9,.25,.8,3.9,y+.8,-3.6,PALE,-.2,0,0,.1,47);
    const jar=(a,b,s,q,tip)=>put(k,sweep([[0,0],[.16,0],[.42,.5],[.46,.85],[.3,1.25],[.15,1.42],[.15,1.6],[.25,1.7],[.17,1.7]],0,TAU,small?10:18,{round:1}),q%3?tone('#c08a62',q,.15):GOLD,q%3?47:43,a,tip?y+.42*s:y,b,tip?1.45:0,q,0,0);
    [[-4.6,-3.9,1],[-3.6,-4,.9],[-4.5,-2.9,.85],[-2.7,-3.9,1,1],[4.5,3.6,1],[3.6,3.8,.9,1]].forEach(([a,b,s,f],i)=>k.at(0,0,0,0,()=>jar(a,b,s,i+id+1,f)));
    blk(k,3.4,.16,.55,3.2,y+2.6,-D/2+.95,PALE,0,0,0,.04,47);
    for(let i=0;i<5;i++)put(k,sweep([[.13,0],[.2,.16],[.16,.36],[.08,.42],[.12,.5]],0,TAU,10,{round:1}),i%2?GOLD:tone('#7fb3ad',i),i%2?43:47,1.9+i*.62,y+2.68,-D/2+.95);
    k.at(-.8,y+2.9,-D/2+t+.02,0,()=>mural(k,1.45,(id+1)%4));
  });
  // a small crystal bowl gives light, under the opening in the roof
  {const[a,b]=to(0,-.6);brazier(k,a,y,b,.62,11,EMBER,1.7)}
  const top=y+H+.5;
  for(const s of[-1,1]){
    solidBox(s*(W/4+.7),D/2-t/2,W/2-1.4,t,0,top);solidBox(s*(W/2-t/2),0,t,D,0,top);
    solidBox(0,s*(D/4+1.2),W+1,D/2-1.4,y+H,top);solidBox(s*(W/4+1.2),0,W/2-1.4,4,y+H,top)
  }
  solidBox(0,D/2-t/2,3,t,y+3.8,top);solidBox(0,-D/2+t/2,W,t,0,top);solidBox(0,0,W+2.4,D+2.4,-2,y-.02);
  solidBox(-2.9,1.5,2.6,1.3,0,y+.95);solidBox(3.9,-2.1,2.1,4,0,y+.7);solidBox(0,D/2+1.2,8.4,2.7,y+4.5,y+4.95);
  for(let i=0;i<7;i++){
    if(i==3)continue;
    const f=i%2,[a,b]=to((i-3)*1.7,f?D/2+2.7:-D/2-.6);
    grow('vine',a,y+(f?4.92:H+.45),b,f?.45+hash(i,id)*.25:.7+hash(i,id)*.9,i%3?'#7fa84a':'#93ad52',0,ry+(f?0:PI))
  }
  paved.push([x,z,W*.75]);domes.push([x,z,W*.6,top+1])
}

/* ---------- things to look at: statues, treasure, lanterns, books ---------- */
// a leaping dolphin, nose to +x, about 3 long, the middle of its back at the top of the jump. It is the living one from
// creatures.js, bent into a curve. One uv for all of it, so the gold has no joints: only the eyes,
// the mouth and the blowhole differ, which makes them dark. dark: how much, for every corner
function dolphinG(){
  const b=CREATURES.dolphin(!small).A,n=b.p.length/3,p=new Float32Array(n*3),N=new Float32Array(n*3),u=new Float32Array(n*2).fill(.44),dark=new Float32Array(n);
  // how steep the body is at z, and the curve that makes: nose and tail both hang down
  const steep=z=>z>0?-.5*z:-.62*z,st=.01,walk=(z,e)=>{let x=0,y=0;for(let i=0,m=Math.round(Math.abs(z)/st);i<m;i++){const a=steep(e*(i+.5)*st);x+=e*C(a)*st;y+=e*S(a)*st}return[x,y]};
  const seen=new Map,mid=z=>{const q=Math.round(z/st);if(!seen.has(q))seen.set(q,walk(q*st,Math.sign(q)));const[x,y]=seen.get(q),a=steep(q*st),d=z-q*st;return[x+C(a)*d,y+S(a)*d,a]};
  for(let i=0;i<n;i++){
    const j=i*3,[x,y,a]=mid(b.p[j+2]),h=b.p[j+1],ny=b.n[j+1],nz=b.n[j+2];
    p[j]=x-S(a)*h;p[j+1]=y+C(a)*h;p[j+2]=-b.p[j];
    dark[i]=ss(.045,.012,b.c[j]*.2+b.c[j+1]*.7+b.c[j+2]*.1);u[i*2+1]=.44*(1-dark[i]);
    N[j]=C(a)*nz-S(a)*ny;N[j+1]=S(a)*nz+C(a)*ny;N[j+2]=-b.n[j]
  }
  const g=new T.BufferGeometry;
  g.setAttribute('position',new T.BufferAttribute(p,3));
  g.setAttribute('normal',new T.BufferAttribute(N,3));
  g.setAttribute('uv',new T.BufferAttribute(u,2));
  g.setIndex(b.i.slice());
  return[g,dark]
}
const stand=(k,x,y,z,w,h,ry=0)=>{
  k.at(x,y,z,ry,()=>{
    blk(k,w*1.3,.3,w*1.3,0,.15,0,PALE,0,0,0,.06,47);
    blk(k,w,h-.5,w,0,h/2,0,STONE,0,0,0,.06,47);
    blk(k,w*1.25,.24,w*1.25,0,h-.12,0,PALE,0,0,0,.06,47);
    const g=hewn(w+.03,.5,w+.03,.01),u=g.attributes.uv;
    for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)/.5,cl(u.getY(i)/.5,0,1));
    put(k,g,PALE,42,0,h-.6,0)
  });
  post(x,z,w*.75,y,y+h)
};
const jar=(k,x,y,z,s,q,tip)=>put(k,sweep([[0,0],[.16,0],[.42,.5],[.46,.85],[.3,1.25],[.15,1.42],[.15,1.6],[.25,1.7],[.17,1.7]],0,TAU,small?10:18,{round:1}).scale(s,s,s),q%3?tone(['#c08a62','#7fb3ad'][q%2],q,.15):GOLD,q%3?47:43,x,tip?y+.42*s:y,z,tip?1.45:0,q*1.3,0);
// an open chest with gold in it, and coins that spilled
function chest(k,x,y,z,ry){
  k.at(x,y,z,ry,()=>{
    blk(k,1.9,.8,1.1,0,.4,0,'#8a6a4a',0,0,0,.06,47);
    for(const s of[-.75,0,.75])blk(k,.16,.84,1.16,s,.41,0,GOLD,0,0,0,.02,43);
    // the lid is open, on its hinges along the back
    tilt(k,[0,.8,-.53],[-1.8,0,0],1,()=>{
      put(k,new T.CylinderGeometry(.55,.55,1.9,small?10:18,1,false,0,PI),'#8a6a4a',47,0,0,.55,0,0,PI/2);
      put(k,new T.PlaneGeometry(1.9,1.1).rotateX(PI/2),'#5a4230',47,0,0,.55);
      for(const s of[-.75,0,.75])k.add(new T.TorusGeometry(.55,.06,5,small?8:14,PI),GOLD,0,k.m(s,0,.55,0,PI/2),43)
    });
    const g=new T.SphereGeometry(.8,small?12:22,8,0,TAU,0,PI/2);put(k,g.scale(1.05,.5,.58),GOLD,43,0,.76,0);
    for(let i=0;i<(small?14:34);i++){
      const a=hash(i,x)*TAU,r=.7+hash(z,i)*1.1,up=i%4==0;
      put(k,new T.CylinderGeometry(.11,.11,.03,10),GOLD,43,S(a)*r*(up?.6:1),up?1.02+hash(i,1)*.12:.03+hash(i,5)*.03,up?C(a)*.25:.75+Math.abs(C(a))*r*.7,(hash(i,2)-.5)*(up?1.6:.4),0,(hash(i,3)-.5)*(up?1.6:.4))
    }
  });
  post(x,z,.95,y,y+1.1)
}
// a stone rack full of scrolls
function scrolls(k,x,y,z,ry,id){
  k.at(x,y,z,ry,()=>{
    for(const s of[-1,1])blk(k,.22,2.7,.8,s*1.6,1.35,0,STONE,0,0,0,.04,47);
    for(let j=0;j<4;j++)blk(k,3.2,.14,.8,0,.12+j*.82,0,PALE,0,0,0,.03,47);
    for(let j=0;j<3;j++)for(let i=0;i<9;i++){if(hash(i+j*9,id)<.25)continue;const h=.2+j*.82+.13+(i%3==1?.2:0);
      k.add(new T.CylinderGeometry(.115,.115,.72,8),tone('#d8c090',i+j*5+id,.2),0,k.m(-1.3+i*.32,h,.02,PI/2),47);k.add(new T.CylinderGeometry(.05,.05,.86,6),GOLD,0,k.m(-1.3+i*.32,h,.02,PI/2),43)}
  });
  const c=C(ry),s=S(ry);block(x,z,3.4,.9,y,y+2.8,ry)
}
// a golden lantern on a chain
function lantern(k,x,y,z,drop,c=EMBER,reach=0,power=3.4){
  k.add(new T.CylinderGeometry(.035,.035,drop,5),GOLD,0,k.m(x,y-drop/2,z),43);
  k.at(x,y-drop,z,0,()=>{
    put(k,sweep([[.05,-.2],[.55,-.25],[.5,-.15],[.05,.1]],0,TAU,small?8:14),GOLD,43);
    put(k,sweep([[0,-1.25],[.3,-1.2],[.5,-1.05],[.42,-1],[0,-1.12]],0,TAU,small?8:14),GOLD,43);
    for(let i=0;i<6;i++){const a=i/6*TAU;put(k,new T.CylinderGeometry(.03,.03,.86,4),GOLD,43,S(a)*.46,-.62,C(a)*.46)}
    shard(k,0,-.66,0,.24,.75,0,0,c)
  });
  lamp(x,y-drop-.6,z,4,reach,c,power);
  post(x,z,.55,y-drop-1.35,y-drop+.15)
}
// the great shell throne, facing +z
function throne(k,x,y,z){
  k.at(x,y,z,0,()=>{
    for(let i=0;i<3;i++)blk(k,7-i*1.3,.35,5.4-i*1.1,0,.17+i*.35,-.2*i,PALE,0,0,0,.07,47);
    blk(k,2.6,.9,1.7,0,1.5,-.7,STONE,0,0,0,.1,47);
    for(const s of[-1,1]){blk(k,.5,1.7,1.9,s*1.5,1.9,-.7,PALE,0,0,0,.1,47);k.sp(.3,s*1.5,2.9,.1,AQUA,.6,1,1,1,small?8:12)}
    // the back is a fan of golden ribs
    const n=13;
    for(let i=0;i<n;i++){
      const t=(i-(n-1)/2)/((n-1)/2),a=t*1.15,L=3.9-.9*t*t;
      put(k,sweep([[.1,0],[.2,L*.5],[.3,L*.86],[.2,L],[0,L+.08]],0,TAU,small?6:10,{round:1}),i%2?PALE:GOLD,i%2?47:43,0,1.6,-1.5,0,0,-a)
    }
    k.sp(.42,0,2,-1.3,GOLD,0,1,1,.6,small?8:14)
  });
  block(x,z-.3,6.6,4.8,y,y+1);block(x,z-1.2,3.6,1.6,y,y+5)
}
// the whole city, small, on a round table
function model(k,x,y,z){
  put(k,sweep([[1.5,0],[1.1,.3],[1,.9],[2.5,1.15],[2.7,1.2],[2.7,1.4],[0,1.4]],0,TAU,small?20:40),PALE,47,x,y,z);
  k.add(new T.TorusGeometry(2.7,.08,6,small?24:48),GOLD,0,k.m(x,y+1.38,z,PI/2),43);
  k.at(x,y+1.4,z,0,()=>{
    for(const[r,a,b]of[[1.05,0,.16],[.72,.16,.36],[.5,.36,.42]])put(k,sweep([[r,a],[r,b],[0,b]],0,TAU,28),PALE,47);
    for(let i=0;i<12;i++){const a=i/12*TAU;put(k,new T.CylinderGeometry(.03,.03,.26,6),PALE,47,S(a)*.36,.55,C(a)*.36)}
    put(k,new T.CylinderGeometry(.42,.42,.05,24),PALE,47,0,.7,0);put(k,new T.SphereGeometry(.36,20,8,0,TAU,0,PI/2),GOLD,43,0,.72,0);
    blk(k,.4,.03,.75,0,.1,1.3,PALE,.24,0,0,.005,47);
    for(let i=0;i<(small?46:110);i++){const a=hash(i,3)*TAU,d=1.25+hash(i,4)*1.2;
    if(Math.abs(S(a)*d)<.24&&C(a)>0)continue;
    const t=i%3==0,h=t?.4+hash(i,6)*.45:.14+hash(i,6)*.16,w=t?.07:.1+hash(i,7)*.07;
      t?(put(k,new T.CylinderGeometry(w*.7,w,h,8),PALE,47,S(a)*d,h/2,C(a)*d),put(k,new T.SphereGeometry(w*.8,8,5,0,TAU,0,PI/2),GOLD,43,S(a)*d,h,C(a)*d)):blk(k,w*2,h,w*1.7,S(a)*d,h/2,C(a)*d,i%2?PALE:STONE,0,a,0,.01,47)}
    shard(k,0,1.25,0,.06,.34)
  });
  post(x,z,2.6,y,y+1.6)
}
// a golden spyglass on a stand, pointing up and away
function telescope(k,x,y,z,ry,up=.62){
  k.at(x,y,z,ry,()=>{
    for(let i=0;i<3;i++){const a=i/3*TAU;k.dk=43;k.st([S(a)*1.1,0,C(a)*1.1],[0,2.1,0],.09,GOLD,8);k.dk=undefined}
    k.sp(.3,0,2.2,0,AQUA,.6,1,1,1,12);
    k.o=k.o.clone().multiply(k.m(0,2.5,0,-up));
    put(k,sweep([[0,-1.9],[.2,-1.9],[.2,-1.2],[.27,-1.15],[.27,.4],[.34,.45],[.34,2],[.46,2.1],[.46,2.4],[.38,2.4],[.38,2.2],[0,2.2]],0,TAU,small?12:22),GOLD,43,0,0,0,PI/2)
  });
  post(x,z,.9,y,y+3.4)
}
// a coloured globe with a golden hoop, on a stand
const planet=(k,x,y,z,r,c,id)=>{
  stand(k,x,y,z,.9,1.5);
  k.add(new T.SphereGeometry(r,small?14:26,small?9:16),c,0,k.m(x,y+1.48+r,z),47);
  const m=k.m(x,y+1.48+r,z,PI/2+.4*(id%3-1),0,.3);
  k.add(new T.TorusGeometry(r*1.45,.05,6,small?20:40),GOLD,0,m,43);
  k.add(new T.CylinderGeometry(.025,.025,r*2.9,5),GOLD,0,m,43)
};
/* everything that stands about in the temple, its hall, the arena and the observatory. bust, dolphin: the two carved shapes */
function*things(open){
  const[R1,Y1]=PLAN.t1,Y2=PLAN.t2[1],Y3=PLAN.pod[1];
  // three busts. The hair is a little darker than the face, so you can tell from far off where they look
  const busts=[],[dol,dark]=dolphinG();
  for(const id of[0,1,2]){
    const g=yield*skinOf((x,y,z)=>{const[d,h]=bustParts(x,y,z,id);return Math.min(d,h)},[-1.05,-1.7,-1.05],[1.05,1.05,1],small?.085:.046),q=g.attributes.position;
    busts.push([g,Array.from({length:q.count},(_,i)=>{const[d,h]=bustParts(q.getX(i),q.getY(i),q.getZ(i),id);return ss(.02,-.02,h-d)})]);yield
  }
  const face=(k,x,y,z,ry,s,crowned)=>{
    const id=Math.floor(hash(Math.round(x*3),Math.round(z*3))*(crowned?2:3)),[g,hair]=busts[id],e=s*.8,Y=1.6*e;
    stand(k,x,y,z,s*1.05,1.7,ry);
    k.at(x,y+1.7,z,ry,()=>{
      const v0=k.cur.c.length;k.add(g.clone(),'#c2b594',0,k.m(0,Y,0,0,0,0,e,e,e),47);
      const q=k.cur.c;hair.forEach((d,i)=>{if(d>.01){q[v0+i*3]*=1-.42*d;q[v0+i*3+1]*=1-.5*d;q[v0+i*3+2]*=1-.56*d}});
      for(const a of[-1,1]){
        k.add(new T.SphereGeometry(.118*e,small?8:14,small?6:10),'#f7f2e4',0,k.m(a*.215*e,Y+.04*e,.475*e),47);
        k.add(new T.SphereGeometry(.068*e,small?6:12,small?5:8),'#1c4a56',0,k.m(a*.206*e,Y+.03*e,.546*e),47);
        k.add(new T.SphereGeometry(.128*e,small?8:14,small?4:7,0,TAU,0,1.2),'#b3a583',0,k.m(a*.215*e,Y+.04*e,.475*e,.12),47); // the upper lid, so that they don't stare
        k.add(new T.TubeGeometry(new T.CatmullRomCurve3([[.075,.215,.61],[.21,.265,.56],[.38,.2,.42]].map(p=>new T.Vector3(a*p[0]*e,Y+p[1]*e,p[2]*e))),small?4:8,(id==1?.02:.032)*e,5),'#8f7d62',0,null,47)
      }
      k.add(new T.TubeGeometry(new T.CatmullRomCurve3([[-.13,-.372,.545],[0,-.377,.618],[.13,-.372,.545]].map(p=>new T.Vector3(p[0]*e,Y+p[1]*e,p[2]*e))),6,.012*e,4),'#5e4a3e',0,null,47);
      if(crowned)crown(k,0,Y+.44*e-7.86*1.36*e,-.1*e,1.36*e)
    });
    post(x,z,s*.75,y,y+1.7+s*2.1)
  };
  // y: the middle of its body. y0: where the spout of water that carries it starts. The spout ends inside the belly
  const leap=(k,x,y,z,ry,s,y0,c=GOLD)=>{
    const h=y-y0-.12*s,kd=c==GOLD?43:47,q=k.cur.c,v0=q.length;
    k.add(dol.clone(),c,0,k.m(x,y,z,0,ry,0,s,s,s),kd);
    dark.forEach((d,i)=>{if(d)for(let e=0;e<3;e++)q[v0+i*3+e]*=1-.8*d});
    const g=sweep([[.36*s,0],[.34*s,.07],[.2*s,.16],[.12*s,h*.35],[.095*s,h*.62],[.13*s,h-.28*s],[.2*s,h-.1*s],[0,h]],0,TAU,small?10:20,{round:1}),u=g.attributes.uv;
    for(let i=0;i<u.count;i++)u.setXY(i,.44,.44);
    put(k,g,c,kd,x,y0,z)
  };
  Object.assign(api.kit,{face,leap}); // the palace and the library have statues too
  let[k,part]=open('hall things',[0,13,0],24,95);
  // three golden dolphins leap out of the basin
  for(let i=0;i<3;i++){const a=i/3*TAU+.5;leap(k,S(a)*3,Y1+3.5,C(a)*3,a-PI/2,1.1,Y1+.95)}
  for(const[i,a]of[[0,1],[1,5],[2,7],[3,11]].map(([i,q])=>[i,q/12*TAU]))face(k,S(a)*20.6,Y1,C(a)*20.6,a+PI,1.35,i%2);
  // the throne looks across the basin at the sealed door
  within(k,frame(0,0,0,PI),()=>{throne(k,0,Y1,-13.2);for(const s of[-1,1]){chest(k,s*5.4,Y1,-13.6,-s*.5);chest(k,s*7.6,Y1,-16.2,-s*.9)}});
  model(k,-9.2,Y1,-8.6);
  for(let i=0;i<8;i++){const a=(i+.5)/8*TAU;lantern(k,S(a)*11,Y2-1.25,C(a)*11,1.7+(i%2)*.8)}
  for(const[a,n]of[[.34,4],[-.34,3],[2.74,3],[-2.8,4],[1.02,2],[-2.1,2]])for(let i=0;i<n;i++)jar(k,S(a+i*.055)*(21.6-i%2*.9),Y1,C(a+i*.055)*(21.6-i%2*.9),.8+hash(i,a)*.5,i+Math.round(a*9)+30,i==2);
  yield part;
  [k,part]=open('temple things',[0,24,0],16,120);
  // on the temple floor: a ring of light, four dolphins on stands, golden bowls and gifts
  glowRing(k,8.6,Y3+.04,small?40:80);
  for(let i=0;i<4;i++){const a=(i+.5)/4*TAU;light(k,[[S(a)*8.6,Y3+.055,C(a)*8.6],[S(a)*4.9,Y3+.055,C(a)*4.9]],.13);
    stand(k,S(a)*10,Y3,C(a)*10,1.4,1.6,a);leap(k,S(a)*10,Y3+3,C(a)*10,a+PI/2,1,Y3+1.6,i%2?PALE:GOLD)}
  for(let i=0;i<4;i++){const a=i/4*TAU;brazier(k,S(a)*10.6,Y3,C(a)*10.6,.7,9,EMBER,1.6);for(let j=0;j<3;j++)jar(k,S(a+.16+j*.07)*(11.4-j%2*.8),Y3,C(a+.16+j*.07)*(11.4-j%2*.8),.6+j*.14,i*4+j,j==2)}
  for(const s of[-1,1])chest(k,s*7.2,Y3,-9.4,-s*.6);
  yield part;
  // the arena: four kings watch, dolphins play round the crystal, and a shell chariot waits
  {const[X,Z,R]=PLAN.arena,a0=3/20*TAU;[k,part]=open('arena things',[X,5,Z],R,75);
    for(let i=0;i<4;i++){const a=a0+[.42,-.42,PI+.42,PI-.42][i];face(k,X+S(a)*11.6,.9,Z+C(a)*11.6,i<2?a:a+PI,1.5,1)}
    for(let i=0;i<4;i++){const a=a0+(i+.5)/4*TAU;leap(k,X+S(a)*3,4+(i%2)*.7,Z+C(a)*3,a-PI/2,1.2,1.1)}
    const c=a0+PI/2,cx=X+S(c)*8.4,cz=Z+C(c)*8.4;k.at(cx,.9,cz,c+.12,()=>{
      for(const s of[-1,1])k.at(0,1.05,s*1.35,0,()=>{
        k.add(new T.TorusGeometry(1,.1,6,small?20:36),GOLD,0,null,43);
        k.add(new T.CylinderGeometry(.18,.18,.4,10),GOLD,0,k.m(0,0,0,PI/2),43);
        for(let i=0;i<4;i++)k.add(new T.CylinderGeometry(.05,.05,1.95,5),GOLD,0,k.m(0,0,0,0,0,i*PI/4),43)
      });
      k.add(new T.CylinderGeometry(.08,.08,2.8,8),GOLD,0,k.m(0,1.05,0,PI/2),43);blk(k,2.4,.2,2,-.1,1.3,0,PALE,0,0,0,.05,47);
      for(let i=0;i<11;i++){
        const a=(i-5)*.3,l=1.9-Math.abs(i-5)*.09;
        put(k,sweep([[.12,0],[.24,l*.6],[.2,l],[0,l+.1]],0,TAU,small?6:9,{round:1}),i%2?PALE:GOLD,i%2?47:43,C(a)*1.05,1.35,S(a)*.95,0,-a,-.3)
      }
      k.add(new T.CylinderGeometry(.07,.07,3.2,6),GOLD,0,k.m(2.6,1.3,0,0,0,PI/2),43);
      for(const s of[-1,1])leap(k,4.4,2,s*.85,0,1.05,0,PALE)});
    block(cx,cz,3,3,.9,3.2,c+.12);
    for(const s of[-1,1])chest(k,X+S(c+PI+s*.35)*9.6,.9,Z+C(c+PI+s*.35)*9.6,c+s*.35);
    yield part}
  // the observatory: star globes below, a great spyglass and the planets above
  {const[X,Z,R]=PLAN.sky,y0=1.2,y1=12.1;[k,part]=open('observatory things',[X,8,Z],R,80);
    for(let i=0;i<4;i++){const a=i/4*TAU+.2;planet(k,X+S(a)*6.2,y0,Z+C(a)*6.2,.55+.12*(i%3),['#c8643c','#3f8fb0','#d9b45a','#6f9a7a'][i],i)}
    for(let i=0;i<6;i++){const a=(i+.5)/6*TAU;lantern(k,X+S(a)*7.2,y1-.7,Z+C(a)*7.2,1.5+(i%2)*.7)}
    for(let i=0;i<5;i++){const a=(i+1)/6*TAU-PI/3;planet(k,X+S(a)*7.4,y1,Z+C(a)*7.4,.5+.14*(i%4),['#4f7fc0','#c98a4a','#9a6fb0','#5fb0a0','#c05a5a'][i],i+1)}
    telescope(k,X+S(-PI/3)*7.6,y1,Z+C(-PI/3)*7.6,-PI/3);
    for(let i=0;i<6;i++)jar(k,X+S(i*.12+2.4)*(8.9-i%2*.5),y1,Z+C(i*.12+2.4)*(8.9-i%2*.5),.6+hash(i,2)*.4,i+3);
    yield part}
}

/* ---------- the city, piece by piece ---------- */
const tilt=(k,p,r,s,f)=>{const o=k.o;k.o=o.clone().multiply(k.m(p[0],p[1],p[2],r[0],r[1],r[2],s,s,s));f();k.o=o};
const CAUSE=[PLAN.palace,PLAN.library].map(p=>Math.atan2(p[0],p[1])); // which way each causeway runs
function*parts(low){
  small=!!low;
  let k,part;
  // see: how far away it is still drawn, for small things
  const open=(n,at,r,see)=>{k=new Kit;part={n,kit:k,at,r,see};return k};
  const[R1,Y1]=PLAN.t1,[R2,Y2]=PLAN.t2,[R3,Y3]=PLAN.pod,sg=small?48:96;

  /* the two round terraces */
  open('terraces',[0,5,0],64);
  const gap=9.5/R1; // the wall stops where the stairs are
  for(const[R,y0,y1,bays,w]of[[R1,-3,Y1,36,10.4],[R2,Y1,Y2,26,9.6]]){
    const h=y1-Math.max(0,y0),a=w/R+.02;
    const up=R==R2,door=(q,w)=>up&&Math.abs(Math.abs(angle(q))-PI/2)<w;
    put(k,sweep([[R-1,y0],[R-1,y1-.9]],0,TAU,sg,{skip:q=>door(q,.1)}),DARK,40);
    put(k,sweep([[R+.5,y0],[R+.5,Math.max(0,y0)+.7],[R+.25,Math.max(0,y0)+.95],[R-1,Math.max(0,y0)+.95]],a,TAU-a,sg,{skip:q=>door(q,.13)}),PALE,40);
    const pz=up?0:PZ;
    cornice(k,R,y1-.95,1,PI+pz-TAU,PI-pz,sg);
    for(let i=0;i<bays;i++){
      const q=a+(TAU-2*a)*(i+.5)/bays,W=(TAU-2*a)*R/bays,b0=Math.max(0,y0)+.95;
      if(door(q,.2)||Math.abs(angle(q-PI))<pz)continue;
      k.at(S(q)*(R-.35),b0,C(q)*(R-.35),q,()=>{
        put(k,archWall(W+.05,h-1.85,.95,W*.56,h-2.35,small?6:11),tone(STONE,i+R),40);
        for(const s of i==bays-1||door(q+(TAU-2*a)/bays,.2)?[-1,1]:[-1])blk(k,.85,h-1.8,.5,s*W/2,(h-1.8)/2,.5,PALE,0,0,0,.08,47);
        if(i%2)shard(k,0,.55,-.25,.3,1.5,.1*(hash(i,1)-.5),.2*(hash(i,2)-.5))
      })
    }
    note((X,Y,Z)=>Y<y1&&X*X+Z*Z<R*R&&!(up?inHall(X,Y,Z):inGate(X,Y,Z)),-R,R,-R,R)
  }
  plaza(k);
  put(k,ringTop(R2-1,R1-.6,Y1,sg),STONE,44);put(k,ringTop(R3-1,R2-.6,Y2,sg),STONE,44);
  // lines of light run from ring to ring: round the foot of the temple, and round the edge of each terrace
  const G0=R3+1.9,G1=R2-4.2,G2=R2+5.8,G3=R1-6.6;
  for(const[r0,r1,y]of[[G0,G1,Y2],[G2,G3,Y1]]){
    for(const R of[r0,r1])glowRing(k,R,y+.04,sg);
    for(let i=0;i<8;i++){const a=(i+.5)/8*TAU;light(k,[[S(a)*r1,y+.055,C(a)*r1],[S(a)*r0,y+.055,C(a)*r0]],.17)}
  }
  yield part;

  /* the hall under the temple: in through a door on either side, or down through the round opening under the crystal */
  open('hall',[0,14,0],42);
  hall(k,Y1,Y2,Y3,R2,sg);
  yield part;

  /* grand stairs with braziers */
  open('stairs',[0,5,56],26);
  const n1=Math.round(Y1/.25),n2=Math.round((Y2-Y1)/.25),r1=.42,r2=.36;
  stairs(k,21,n1,.25,r1,0,Y1+.015,R1-.6);stairs(k,18,n2,.25,r2,0,Y2+.015,R2-.6);
  for(const s of[-1,1])for(const[x,w,z0,top,low,L,m]of[[11.7,2.4,R1-.4,Y1,0,n1*r1,5],[10.1,2.2,R2-.4,Y2,Y1,n2*r2,5]]){
    for(let i=0;i<m;i++){
      const d=L/m,z=z0+d*(i+.5),h=top+.6-(top-low)*i/m;
      blk(k,w,h-low+1,d+.04,s*x,(h+low-1)/2,z,STONE,0,0,0,.12);
      blk(k,w+.4,.4,d+.1,s*x,h,z,PALE,0,0,0,.1,47);
      block(s*x,z,w,d,low-1,h+.2)
    }
    brazier(k,s*x,top+.8,z0+L/m/2,1.25,18);brazier(k,s*x,low+.8+(top-low)/m,z0+L-L/m/2,1.25,18)
  }
  yield part;

  /* railings round both terraces */
  open('railings',[0,8,0],62,110);
  for(const[R,y,n,a0]of[[R1-.4,Y1,112,.2],[R2-.4,Y2,76,.27]])for(let i=0;i<n;i++){
    const a=a0+(TAU-2*a0)*(i+.5)/n,W=(TAU-2*a0)*R/n;if(R>50&&Math.abs(angle(a-PI))<PZ+.02||n3(i*.21,R,3)>.58||R>50&&CAUSE.some(q=>Math.abs(angle(a-q))<.1))continue;
    k.at(S(a)*R,y,C(a)*R,a,()=>{
      blk(k,W,.22,.6,0,1.22,0,PALE,0,0,0,.05,47);
      blk(k,.5,1.15,.5,-W/2+.25,.57,0,PALE,0,0,0,.06,47);
      for(let j=0;j<3;j++)put(k,sweep([[.1,0],[.2,.35],[.09,.75],[.16,1.12]],0,TAU,small?5:9,{round:1}),PALE,47,-W/2+.9+j*(W-1)/2.6,0,0)
    })
  }
  yield part;

  /* the temple: 24 columns outside, 12 inside, and a golden dome with a great hole in it */
  open('temple',[0,24,0],32);
  {const P=[];for(let i=0;i<8;i++)P.push([R3+1.6-i*.36,Y2+i*.25],[R3+1.6-i*.36,Y2+(i+1)*.25]);P.push([HALL.o,Y3]);
    put(k,sweep(P.slice(0,-1),0,TAU,sg),PALE,40);put(k,ringTop(HALL.o,R3+1.6-7*.36,Y3,sg),PALE,44)}
  note((X,Y,Z)=>Y<Y2+Math.min(8,Math.max(0,(R3+1.6-Math.hypot(X,Z))/.36+1))*.25&&X*X+Z*Z<(R3+1.6)*(R3+1.6)&&!inHall(X,Y,Z),-R3-2,R3+2,-R3-2,R3+2);
  const N=24,RC=23,ch=10.5,gone={2:.32,3:.55,9:.7,16:.4,17:.22},open1=(a)=>{a=(a%TAU+TAU)%TAU;return a>1.6/N*TAU&&a<4/N*TAU||a>15.6/N*TAU&&a<18.1/N*TAU};
  for(let i=0;i<N;i++){const a=(i+.5)/N*TAU;column(k,S(a)*RC,Y3,C(a)*RC,.95,ch,{cut:gone[i],ry:a})}
  yield part;
  open('temple top',[0,30,0],30);
  const y4=Y3+ch;
  // the ring of stone on the columns, in pieces between the gaps
  for(const[b,e]of[[4/N*TAU,15.6/N*TAU],[18.1/N*TAU,(N+1.6)/N*TAU]]){
    const s=Math.round((e-b)*(small?7:14)),P=[[RC-1.05,y4],[RC+1.05,y4],[RC+1.05,y4+.9],[RC+1.14,y4+.95],[RC+1.14,y4+1.1],[RC+1,y4+1.1],[RC+1,y4+2.2],[RC+1.5,y4+2.5],[RC+1.9,y4+2.6],[RC+1.95,y4+3.05],[RC-1.05,y4+3.05],[RC-1.05,y4]];
    put(k,sweep(P,b,e,s,{ends:1}),PALE,47);put(k,sweep([[RC+1.03,y4+1.12],[RC+1.03,y4+2.18]],b,e,s,{band:1}),PALE,42);
    note((X,Y,Z)=>{if(Y<y4||Y>y4+3)return false;const r=Math.hypot(X,Z);if(Math.abs(r-RC)>1.4)return false;return!open1(Math.atan2(X,Z))},-26,26,-26,26);
    for(let i=0;i<s;i+=2){const a=mix(b,e,(i+.5)/s);k.at(S(a)*(RC+1.5),y4+3.05,C(a)*(RC+1.5),a,()=>put(k,sweep([[.34,0],[.42,.25],[.2,.7],[0,1]],0,TAU,6),GOLD,43))}
    for(let i=0;i<s;i++)if(hash(i,b)>.35){const a=mix(b,e,(i+hash(i,3))/s);grow('vine',S(a)*(RC+1.97),y4+3.03,C(a)*(RC+1.97),.7+hash(i,7)*1.3,['#7fa84a','#5f8f4a','#93ad52'][i%3],0,a)}
  }
  const RI=13,hi=12;for(let i=0;i<12;i++){const a=(i+.5)/12*TAU;column(k,S(a)*RI,Y3,C(a)*RI,.8,hi,{ry:a})}
  const y5=Y3+hi;
  put(k,sweep([[RI-1.1,y5],[RI+1.1,y5],[RI+1.1,y5+.8],[RI+.95,y5+.9],[RI+.95,y5+2.5],[RI+1.5,y5+2.9],[RI+1.6,y5+3.4],[RI-1.1,y5+3.4],[RI-1.1,y5]],0,TAU,sg),PALE,47);
  bandRing(k,RI+.99,y5+1,1.45,0,TAU,sg);
  put(k,sweep([[RI-1.12,y5+3.1],[RI-1.12,y5+.3]],0,TAU,sg,{band:1}),GOLD,42);
  note((X,Y,Z)=>Y>y5&&Y<y5+3.4&&Math.abs(Math.hypot(X,Z)-RI)<1.3,-15,15,-15,15);
  // the dome. hole(): where its golden tiles are gone
  const y6=y5+3.4,RD=RI+.9,HD=9.6,hole=(a,t)=>{const d=Math.hypot(angle(a-.55)*1.15*(1-t*.75),(t-.52)*1.55);return d+(n3(S(a)*4,t*7,C(a)*4)-.5)*.55<.62||t>.95||n3(S(a)*6+9,t*9,C(a)*6)>.82};
  const DP=[];for(let i=0;i<=20;i++){const q=i/20*PI/2;DP.push([Math.max(.01,C(q)*RD*(1+.05*S(q*2))),y6+S(q)*HD])}
  const ds=small?48:96,shell=f=>{
    const P=f?DP.map(p=>[p[0]*.965,y6+(p[1]-y6)*.965]).reverse():DP,g=sweep(P,0,TAU,ds,{round:1,skip:(a,t)=>hole(a,f?1-t:t)}),u=g.attributes.uv;
    for(let i=0;i<u.count;i++)u.setX(i,(i>>1)%(ds+1)/ds*24);
    return g
  };
  put(k,shell(0),GOLD,43);put(k,shell(1),'#b98a3a',43);
  // its ribs still stand across the hole
  for(let i=0;i<16;i++){
    const a=i/16*TAU,P=[];
    for(let j=0;j<=9;j++){const q=j/9*1.42;P.push(new T.Vector3(S(a)*C(q)*RD*1.01*(1+.05*S(q*2)),y6+S(q)*HD*1.01,C(a)*C(q)*RD*1.01*(1+.05*S(q*2))))}
    k.add(new T.TubeGeometry(new T.CatmullRomCurve3(P),small?9:18,.2,6),GOLD,0,null,43)
  }
  for(const q of[.45,.9,1.4]){const R=C(q)*RD*1.01*(1+.05*S(q*2));k.add(new T.TorusGeometry(R,.17,6,small?32:64),GOLD,0,k.m(0,y6+S(q)*HD*1.01,0,PI/2),43)}
  note((X,Y,Z)=>{
    if(Y<y6)return false;
    const r=Math.hypot(X,Z)/RD,h=(Y-y6)/HD,q=Math.hypot(r,h);
    if(Math.abs(q-.99)>.045)return false;
    return!hole(Math.atan2(X,Z),Math.atan2(h,r)/(PI/2))
  },-15,15,-15,15);
  yield part;

  /* what fell from it */
  open('fallen',[8,6,20],46,150);
  fallen(k,22,23.5,2.3,.9,2,2.2,Y2);fallen(k,-9.5,-31,1.87,.9,2,2.2,Y2);fallen(k,33,39,2.3,.9,3,2.3,Y1);
  rubble(k,17.4,27.6,9,2.2,1.2,Y2);rubble(k,29.5,41.5,8,2.4,1.2,Y1);rubble(k,16.5,8.5,6,1.8,.9,Y3);
  for(const[x,y,z,a,b]of[[17,Y2+.6,28,.5,.2],[26,Y1+.7,44,-.4,1.1]])tilt(k,[x,y,z],[.35,a,b],1,()=>put(k,sweep([[RC-1,0],[RC+1,0],[RC+1,1],[RC+1.8,1.5],[RC+1.8,2],[RC-1,2],[RC-1,0]],-.09,.1,4,{ends:1}),PALE,47,0,0,-RC));
  tilt(k,[-7,Y3+.5,9],[1.9,.4,.3],1,()=>put(k,sweep(DP.slice(4,10).map(p=>[p[0],p[1]-y6-6]),0,.55,8,{round:1}),GOLD,43,0,0,-RD*.8));
  yield part;

  /* the giant */
  {const[x,y,z,s]=PLAN.statue;
    open('giant stand',[x,8,z],14);
    drum(k,x,Y1,y,z);
    // trident and crown, in gold
    const P=(a,b,c)=>[x+a*s,y+b*s,z+c*s],[hx,hy,hz]=HAND,tx=hx-.1,tz=hz-.02;
    const rod=(a,b,r,n=small?7:12)=>k.st(P(...a),P(...b),r*s,GOLD,n);k.dk=43;
    rod([tx,-.1,tz],[tx,9.55,tz],.065);k.dk=undefined;
    const prong=(L,r)=>k.add(new T.TubeGeometry(new T.CatmullRomCurve3(L.map(p=>new T.Vector3(...P(...p)))),small?10:20,r*s,small?6:9),GOLD,0,null,43);
    for(const q of[-1,1])prong([[tx,9.35,tz],[tx+q*.36,9.4,tz],[tx+q*.52,9.75,tz],[tx+q*.46,10.5,tz]],.055);
    const tip=(a,b,h,w)=>put(k,sweep([[.06*s,0],[w*s,.06*s],[w*.7*s,.25*s],[0,h*s]],0,TAU,4),GOLD,43,...P(a,b,tz),0,.78,0);tip(tx,9.5,1.75,.13);tip(tx-.46,10.45,.6,.12);tip(tx+.46,10.45,.6,.12);
    put(k,sweep([[.1*s,-.1*s],[.13*s,0],[.1*s,.1*s]],0,TAU,16,{round:1}),GOLD,43,...P(tx,9.3,tz));put(k,sweep([[.09*s,-.06*s],[.11*s,0],[.09*s,.06*s]],0,TAU,16,{round:1}),GOLD,43,...P(tx,6.45,tz));
    // the underside of the round stone at his feet
    {const g=sweep([[0,-.33],[1,-.33]],0,TAU,small?24:48);g.scale(1.05/.62*s,s,1.05/.8*s);put(k,g,PALE,47,x,y,z)}
    crown(k,x,y,z,s);
    yield part;
    for(const[n,f,a,b,st]of[['giant',bodyD,[-2.45,-.4,-1.42],[1.95,7.05,1.42],small?.085:.052],['giant head',headD,[-.85,6.2,-.75],[.85,8.35,.85],small?.05:.026]]){
      open(n,P(0,n=='giant'?4:7.4,0),n=='giant'?30:8);
      const g=yield*skinOf(f,a,b,st),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*s,u.getY(i)*s);
      k.add(g,PALE,0,k.m(x,y,z,0,0,0,s,s,s),47);yield part
    }
    for(const[a,b,r]of[[[0,1,0],[0,4,0],1],[[0,4.4,0],[0,6.1,0],.75],[[0,7,.05],[0,7.75,.05],.55],[[-1,6.3,0],[-1.86,5.72,.12],.25],[[-1.86,5.72,.12],[-2.1,6.8,.6],.2],[[1,6.3,0],[1.42,5.15,.12],.25],[[tx,0,tz],[tx,10.6,tz],.1],[[0,.6,-.75],[0,6,-.5],.7]])bar(P(...a),P(...b),r*s);
    lamp(x+9,y-3,z+9,9,24)
  }

  /* the avenue */
  open('avenue',[0,8,90],90);
  for(let j=0;j<30;j++)for(let i=-2;i<3;i++){
    const h=hash(i+9,j*1.3),z=R1+16.6+j*3.05,x=i*3.05;if(h<.07+.012*Math.max(0,j-12))continue;
    const lift=n3(i*.7,j*.5,8)*.5-.3;blk(k,2.98,.5,2.98,x,-.08+lift*.35,z,i?STONE:PALE,(h-.5)*.05,(hash(j,i)-.5)*.03,(hash(i,j)-.5)*.06,.07,44);
  }
  // short stones, not one long one: beside a stone that runs on behind you, the light on it would blink
  // two lines of light come out of the sand, follow the avenue, climb both stairs and join the ring round the temple
  for(const s of[-1,1]){
    const x=s*4.58,za=R1-.6+r1,zb=R1-.6+n1*r1,zc=R2-.6+r2,zd=R2-.6+(n2+1)*r2,ramp=(z0,y0,z1,y1)=>{
      const t=Math.atan2(y0-y1,z1-z0),l=Math.hypot(z1-z0,y0-y1);
      for(let i=0,n=Math.ceil(l/2.2);i<n;i++)put(k,hewn(.9,.5,l/n,.02),PALE,47,x,mix(y0,y1,(i+.5)/n)-.25/C(t),mix(z0,z1,(i+.5)/n),t)
    };
    for(let z=zb+.9;z<169;z+=3.05)blk(k,.62,.7,3.02,x,-.06,z+1.5,PALE,0,0,0,.06,47);
    ramp(za,Y1+.03,zb+r1,.03);ramp(zc,Y2+.03,zd,Y1+.03);
    light(k,[[x,.32,170],[x,.32,zb+1.2],[x,.4,zb],[x,Y1+.13,za],[x,Y1+.07,za-.5],[x,Y1+.07,zd+.5],[x,Y1+.13,zd],[x,Y2+.13,zc],[x,Y2+.07,zc-.5],[x,Y2+.07,Math.sqrt(G0*G0-x*x)]],.15,{fade0:26});
    // side ways run to the houses you can go into, and on to the arena and the observatory
    const y=.54;
    for(const v of PLAN.villas)if(v[0]*s>0){
      const[a,z]=house0(v);
      // a small ramp takes it down the front step
      const x0=a+s*.95,x1=a-s*1.75,y1=lie(x1,z),t=Math.atan2(y-y1,2.7),l=Math.hypot(2.7,y-y1);
      put(k,hewn(1,.5,l,.05),PALE,47,(x0+x1)/2,(y+y1)/2-.05-.25/C(t),z,t,-s*Math.PI/2);
      way(k,[[a,z],[(a+x)/2,z],[x,z]],[[v[0]-s*.7,y,z],[x0,y,z],[x1,y1,z]])
    }
    const[[X,Z,R],a,h,d,r]=s<0?[PLAN.arena,3/20*TAU,.9,3.1,6]:[PLAN.sky,-PI/3,1.2,2.75,4.2],at=(q,y)=>[X+S(a)*q,y,Z+C(a)*q];
    way(k,s<0?ROADS[0]:ROADS[1],[at(r,h+.05),at(R+d,h+.07),(e=>[e[0],lie(...e),e[1]])(ROADEND([X,Z,R],a,s<0?5.2:5.75))])
  }
  const brk={1:.45,4:.7,7:.3,10:.55,13:.8};
  for(let j=0;j<8;j++)for(const s of[-1,1]){
    const i=j*2+(s>0?1:0),z=R1+22+j*9.4;if(Math.abs(z-112)<5)continue;
    column(k,s*11.5,-.3,z,1.05,14,{cut:brk[i],ry:0});
    if(!brk[i]&&j%2==0){shard(k,s*11.5,14.9,z,.7,3);for(let q=0;q<3;q++)shard(k,s*11.5+S(q*2.1)*.7,14.1,z+C(q*2.1)*.6,.26,1.2,C(q*2.1)*.5,-S(q*2.1)*.5);lamp(s*11.5,14.9,z,9,20)}
  }
  fallen(k,-16,127,-1.1,1,4,2.7);fallen(k,15,77.5,1.75,.95,2,2.4);rubble(k,16,103.5,8,2.4,1.2);rubble(k,-13,152,9,4,1.3);
  yield part;

  /* the gate */
  open('gate',[0,12,112],32);
  {const z=112,X0=17.5;
    for(const s of[-1,1]){
      const H=s<0?30:21,m=s<0?4:3;
      blk(k,11,3.4,11,s*X0,.6,z,DARK,0,0,0,.24);
      for(let i=0;i<m;i++){
        const h0=2.3+i*(H-2.3)/m,h1=2.3+(i+1)*(H-2.3)/m,w=9.4-i*.6;
        blk(k,w,h1-h0,w,s*X0,(h0+h1)/2,z,STONE,0,0,0,.2);
        if(i<m-1||s<0){blk(k,w+.8,.7,w+.8,s*X0,h1-.1,z,PALE,0,0,0,.18,47)}
      }
      for(const q of[.36,.62])for(const f of[-1,1]){
        const e=(H-2.3)/m,j=Math.floor((H*q-2.3)/e),w=9.4-j*.6,g=hewn(w-.5,2,.12,.01),u=g.attributes.uv;
        for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)/2,cl(u.getY(i)/2,0,1));
        put(k,g,PALE,42,s*X0,Math.min(H*q,2.3+(j+1)*e-1.6),z+f*(w/2+.02))
      }
      for(const f of[-1,1])arched(k,s*X0,H*.68+1.2,z+f*(s<0?4.1:4.12),f>0?0:PI,1.8,4.6);
      block(s*X0,z,9.4,9.4,-2,H);
      brazier(k,s*9.9,.3,z+7.5,1.3,18)
    }
    if(!small)rubble(k,X0,z,12,3.6,1.5,20.9);
    // the great arch between them is broken: both ends still reach for each other
    const n=21,r0=11.2,r1=14.4,yc=11;
    for(let i=0;i<n;i++){if(i>4&&i<13)continue;const am=(i+.5)/n*PI,o=(hash(i,3)-.5)*.3,w=(r0+r1)/2*PI/n,drop=i==4||i==13?.08:0;
      blk(k,r1-r0+(hash(i,8)-.5)*.3,w*1.1,5.4+o,C(am)*(r0+r1)/2,yc+S(am)*(r0+r1)/2-drop,z,STONE,0,0,am+drop,.14,47);
      if(i>13&&i<18)grow('vine',C(am)*r0,yc+S(am)*r0+.5,z+(i%2?2.85:-2.85),1+hash(i,3)*1.4,i%2?'#7fa84a':'#5f8f4a',0,i%2?0:PI)}
    note((X,Y,Z)=>{if(Math.abs(Z-z)>2.8||Y<yc-1)return false;const q=Math.atan2(Y-yc,X)/PI*n;return Math.abs(Math.hypot(X,Y-yc)-12.8)<1.7&&(q<5||q>13)},-15,15,z-3,z+3);
    // its keystone lies on the avenue, with a golden sun on it
    tilt(k,[5.2,1.1,z+1],[.5,.7,.25],1,()=>{
      blk(k,3.8,2.7,3.6,0,0,0,STONE,0,0,0,.2,47);
      k.at(0,0,1.86,0,()=>{
        put(k,new T.CylinderGeometry(.8,.8,.2,28),GOLD,43,0,0,0,PI/2);
        for(let i=0;i<12;i++){const a=i/12*TAU;put(k,sweep([[.12,0],[0,.6]],0,TAU,4),GOLD,43,S(a)*.84,C(a)*.84,0,0,0,-a)}
      })
    });
    block(5.2,z+1,3.6,3.6,-1,2.4);rubble(k,-4.5,z-1.5,7,2.6,1.2);
    for(const f of[-1,1])k.at(-X0,24.6,z+f*3.9,f>0?0:PI,()=>{
      put(k,new T.CylinderGeometry(1.5,1.5,.3,32),GOLD,43,0,0,0,PI/2);
      for(let i=0;i<12;i++){const a=i/12*TAU;put(k,sweep([[.2,0],[0,1.1]],0,TAU,4),GOLD,43,S(a)*1.55,C(a)*1.55,0,0,0,-a)}
    });
    for(let i=0;i<9;i++)grow('vine',-X0+(i-4)*.95,30.2,z+(i%2?4.2:-4.2),1+hash(i,3)*2,i%2?'#7fa84a':'#5f8f4a',0,i%2?0:PI)}
  yield part;

  /* the second giant came down: his head and one hand lie by the avenue */
  open('fallen head',[-22,3,138],12);
  {const g=yield*skinOf(headD,[-.85,6.2,-.75],[.85,8.35,.85],small?.055:.036),u=g.attributes.uv,s=8.2;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*s,u.getY(i)*s);
    tilt(k,[-22,3.4,138],[-.42,1.1,.62],1,()=>{k.add(g,PALE,0,k.m(0,-7.35*s,0,0,0,0,s,s,s),47);crown(k,0,-7.35*s,0,s)});
    bar([-22.5,2.6,137],[-20.5,3.4,138.5],4);paved.push([-22,138,5])}
  yield part;
  open('fallen hand',[19,3,146],9);
  {const g=yield*skinOf(handD,[-.75,-1,-.45],[1.05,2.75,1.15],small?.06:.041),u=g.attributes.uv,s=3.6;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*s,u.getY(i)*s);
    tilt(k,[19,-.6,147],[-.5,-.75,-.12],1,()=>k.add(g,PALE,0,k.m(0,0,0,0,0,0,s,s,s),47));
    bar([19,0,147],[19.8,5,144.6],2);paved.push([19,146.5,3])}
  yield part;

  /* a long aqueduct curls in from the west, and breaks off */
  open('aqueduct',[-60,9,40],70);
  aqueduct(k,88,-1.92,-.42,14,i=>[.4,1,2,1.5,.6,0,.4,1,2,2,2,1,.7,.3][i]);
  yield part;
  open('aqueduct east',[70,9,-30],60);
  aqueduct(k,86,1.12,1.92,8,i=>[.3,.6,1,2,2,2,1,.4][i]);
  yield part;

  /* towers and houses, a slice of the city at a time */
  const T0=[[-36,72,30,4.6],[31,76,38,4.9],[56,55,27,4.2,1],[73,28,46,5.6],[80,-18,34,4.8],[62,-62,40,5.2],[24,-86,40,5],[-22,-90,58,6.2],[-66,-66,36,4.8,2],[-84,-14,48,5.6],[-74,28,31,4.4],[-58,60,44,5.2,2],[99,8,24,3.8],[-100,2,28,4,1],[46,88,24,3.6,1],[-50,90,33,4.2],
    [-137,0,40,5],[-88,-112,46,5.6],[-34,-132,34,4.6],[48,-126,50,5.8],[88,-112,42,5.2],[137,-2,30,4.4,2],[-140,6,26,4],[-84,112,36,4.6],[82,106,40,5]];
  for(let q=0;q<T0.length;q+=2){
    for(const[x,z,h,r,cut]of T0.slice(q,q+2)){open('tower',[x,h*.5,z],h*.6+8);tower(k,x,z,h,r,Math.round(x+z*3+400),{cut});yield part}
  }
  /* the arena, the observatory, and the houses you can go into */
  open('arena',[PLAN.arena[0],8,PLAN.arena[1]],30);
  arena(k,...PLAN.arena);
  yield part;
  open('observatory',[PLAN.sky[0],12,PLAN.sky[1]],24);
  observatory(k,...PLAN.sky);
  yield part;
  for(const[i,[x,z,ry]]of PLAN.villas.entries()){open('villa',[x,5,z],12);villa(k,x,z,ry,i);yield part}

  yield*things((...a)=>[open(...a),part]);

  // the palace and the great library, each with a causeway. They are files of their own
  for(const f of api.more)yield*f({open:(...a)=>[open(...a),part],small,F:frame,sg});

  const taken=T0.map(t=>[t[0],t[1],t[3]*1.5]);
  taken.push([PLAN.statue[0],PLAN.statue[2],PLAN.plaza[0]+1]);
  for(const[x,z,R]of[PLAN.arena,PLAN.sky])taken.push([x,z,R+3]);
  for(const[x,z]of PLAN.villas)taken.push([x,z,9.5]);
  for(const[x,z]of ROCKS)taken.push([x,z,PLAN.crag[0]+3]);
  for(const a of CAUSE)for(let d=60;d<130;d+=6)taken.push([S(a)*d,C(a)*d,6]);
  for(const P of ROADS)for(const q of along(P,5))taken.push([q.x,q.z,2.4]);
  const homes=[],rim1=(x,z)=>Math.hypot(x,z)+9<rim(x,z);
  // near the terraces first, then a wide ring of them out to the edge
  for(const[n,d0,d1,sd]of[[small?24:54,68,109,71],[small?20:80,96,152,171]]){
    let made=0;
    for(let i=0;i<620&&made<n;i++){
      const a=hash(i,sd)*TAU,d=d0+hash(i,sd+1)*(d1-d0),w=5.6+hash(i,sd+2)*4.6,x=S(a)*d,z=C(a)*d;
      if(Math.abs(x)<17+w*.5&&z>0||Math.abs(x)<44&&z>128||Math.abs(d-87)<w*.8+2||!rim1(x,z)||taken.some(t=>Math.hypot(t[0]-x,t[1]-z)<t[2]+w*.9))continue;
      taken.push([x,z,w*.8]);made++;
      homes.push([x,z,w,i+(sd>99?700:0),Math.round((a+PI)/(PI/8))*PI/8])
    }
  }
  // drawn a quarter of a street at a time, so there are few things to draw
  for(let q=0;q<(small?12:16);q++){
    const m=small?12:16,L=homes.filter(h=>Math.floor((Math.atan2(h[0],h[1])+PI)/TAU*m)%m==q);if(!L.length)continue;
    const cx=L.reduce((t,h)=>t+h[0],0)/L.length,cz=L.reduce((t,h)=>t+h[1],0)/L.length;
    open('houses',[cx,6,cz],Math.max(...L.map(h=>Math.hypot(h[0]-cx,h[1]-cz)))+14,330);
    for(const h of L){house(k,...h);yield}
    yield part
  }

  /* gardens: corals and weed on everything flat, thickest by the water's warm lights */
  const pinks=['#ff7fa6','#ff8a5c','#ffc04d','#b98cff','#5fd0e6','#ff5f8a','#f2e07a'],greens=['#7fa84a','#5f8f4a','#a3b352'];
  const spots=(n,sd,f)=>{for(let i=0;i<n;i++)f(i,hash(i,sd),hash(i,sd+1),hash(i,sd+2))};
  const walk=ways().flat();
  const sprig=(x,y,z,r,q)=>{
    if(y<0&&walk.some(w=>Math.abs(w[0]-x)<2.6&&Math.abs(w[1]-z)<2.6))return;
    const t=q*13%1;
    t<.2?grow('stag',x,y,z,.5+r*1,pinks[r*70%7|0]):t<.36?grow('fanc',x,y,z,.7+r*1.4,pinks[r*50%7|0]):t<.5?grow('anem',x,y,z,1.1+r*1.6,pinks[r*90%7|0]):t<.64?grow('frill',x,y,z,1+r*1.6,pinks[r*30%7|0]):t<.74?grow('tubes',x,y,z,1+r*1.2,'#e8503c'):t<.88?grow('fern',x,y,z,1+r*1.4,greens[r*60%3|0]):grow('kelp',x,y,z,.6+r*.7,'#8a9c3c')
  };
  // in clumps along the foot of the walls and the edges of the terraces
  spots(small?120:330,81,(i,a,b,c)=>{
    const g=Math.floor(a*46)/46*TAU+(b-.5)*.1,d=[R1+1.4+c*4,R1-1.6-c*3.5,R2+1.6+c*3.5,R2-1-c*1.8][i%4],y=[-.25,Y1,Y1,Y2][i%4];
    if(Math.abs(S(g)*d)<13.5&&C(g)>0||i%4==2&&Math.abs(C(g)*d)<9||i%4<3&&Math.hypot(S(g)*d,C(g)*d-PLAN.statue[2])<PLAN.plaza[0]+1)return;
    sprig(S(g)*d,y,C(g)*d,b,c)
  });
  spots(small?60:170,85,(i,a,b,c)=>{const s=i%2?1:-1,z=R1+18+Math.floor(a*16)/16*84+b*4;sprig(s*(9+c*6),-.25,z,b,c)});
  spots(small?60:220,89,(i,a,b,c)=>{const q=taken[Math.floor(a*taken.length)],g=b*TAU;sprig(q[0]+S(g)*(q[2]+.8+c*1.6),-.25,q[1]+C(g)*(q[2]+.8+c*1.6),c,b)});
  spots(small?20:64,93,(i,a,b,c)=>{
    const g=a*TAU,d=66+b*76,x=S(g)*d,z=C(g)*d;
    if(Math.abs(x)<15&&z>0||!rim1(x,z)||taken.some(t=>Math.hypot(t[0]-x,t[1]-z)<t[2]+1.5))return;
    for(let j=0;j<4;j++)grow('gkelp',x+S(j*2.4)*1.7*j**.5,-.4,z+C(j*2.4)*1.7*j**.5,.65+c*.55+j*.04,['#8c9e3d','#a3a83f','#6f8f3f'][j%3])
  });
  // on the giant's shoulders and round his feet, and on the fallen head
  {
    const[x,y,z,s]=PLAN.statue;
    for(const[a,b,c,q]of[[-.95,6.62,-.05,.4],[.95,6.66,-.05,.7],[.8,6.62,-.15,.1],[-.75,6.63,-.12,.55],[1.42,5.1,.68,.3]])sprig(x+a*s,y+b*s-.25,z+c*s,.4,q);
    spots(26,97,(i,a,b,c)=>{const g=a*TAU;sprig(x+S(g)*9.6,Y1+3.35,z+C(g)*7.1,b,c)})
  }
  spots(14,99,(i,a,b,c)=>sprig(-22+(a-.5)*14,-.2,138+(b-.5)*12,b,c));
  return
}
const angle=a=>((a+PI)%TAU+TAU)%TAU-PI;
/* The plaza round the giant (Tyler, Dec 30 2026): he used to stand on the road as if he had been dropped there. Now the lower terrace has a round
   bay for him. Its mosaic lies a hand higher than the paving, over the two lines of light, and one line runs all round him in their place */
const PZ=(R=>Math.acos((R*R+PLAN.statue[2]**2-PLAN.plaza[0]**2)/(2*R*-PLAN.statue[2])))(PLAN.t1[0]); // how far to either side it takes up the edge of the terrace
function plaza(k){
  const[X,,Z]=PLAN.statue,[R,Q]=PLAN.plaza,[R1,Y1]=PLAN.t1,wall=PLAN.t2[0]+.55,H=.1,sg=small?28:64;
  // from the middle of the plaza, the edge of the terrace is this far to either side of the way out
  const e=PI-Math.atan2(S(PZ)*R1,-Z-C(PZ)*R1),a0=PI-e,a1=PI+e;
  k.at(X,0,Z,0,()=>{
    put(k,sweep([[R-1,-3],[R-1,Y1-.9]],a0-.05,a1+.05,sg),DARK,40);
    put(k,sweep([[R+.5,-3],[R+.5,.7],[R+.25,.95],[R-1,.95]],a0,a1,sg),PALE,40);
    cornice(k,R,Y1-.95,1,a0,a1,sg);
    const n=7,A=(a1-a0)/n,W=A*R;
    for(let i=0;i<n;i++){
      const q=a0+A*(i+.5);
      k.at(S(q)*(R-.4),.95,C(q)*(R-.4),q,()=>{
        put(k,archWall(W+.12,Y1-1.85,.95,W*.56,Y1-2.35,small?6:11),tone(STONE,i+R),40);
        for(const s of i==n-1?[-1,1]:[-1])blk(k,.85,Y1-1.8,.5,s*W/2,(Y1-1.8)/2,.5,PALE,0,0,0,.08,47);
        if(i%2)shard(k,0,.55,-.25,.3,1.5,.1*(hash(i,1)-.5),.2*(hash(i,2)-.5))
      })
    }
    // the railing, whole, with fire at both ends and behind his back
    const m=small?14:18,B=(a1-a0-.08)/m,w=B*(R-.4);
    for(let i=0;i<m;i++){
      const q=a0+.04+B*(i+.5);
      k.at(S(q)*(R-.4),Y1,C(q)*(R-.4),q,()=>{
        blk(k,w+.05,.22,.6,0,1.22,0,PALE,0,0,0,.05,47);
        blk(k,.5,1.15,.5,-w/2+.25,.57,0,PALE,0,0,0,.06,47);
        for(let j=0;j<3;j++)put(k,sweep([[.1,0],[.2,.35],[.09,.75],[.16,1.12]],0,TAU,small?5:9,{round:1}),PALE,47,-w/2+.9+j*(w-1)/2.6,0,0)
      })
    }
    for(const q of[a0+.13,a1-.13])brazier(k,S(q)*(R-1.9),Y1,C(q)*(R-1.9),1.15,15,EMBER);
    // the mosaic: as far as it is wide, but never into the wall of the upper terrace. r(q): how far out in that direction
    const N=small?72:160,to=(lim,min)=>q=>{const c=C(q),b=-Z*c,d=b*b-Z*Z+min*min;if(d<=0||c<=0)return lim;return Math.min(lim,b-Math.sqrt(d))};
    const ring=(f0,f1,y0,y1,c,kd,u)=>{
      const p=[],nn=[],uv=[],ix=[];
      for(let i=0;i<=N;i++){
        const q=i/N*TAU,s=S(q),c=C(q);
        for(const[f,y,v]of[[f0,y0,0],[f1,y1,1]]){const r=f(q);p.push(s*r,y,c*r);y0==y1?nn.push(0,1,0):nn.push(s,0,c);uv.push(...(u?u(i,v):y0==y1?[s*r,c*r]:[q*r,y]))}
        if(i){const a=i*2;ix.push(a-2,a-1,a,a,a-1,a+1)}
      }
      put(k,geom(p,nn,uv,ix),c,kd,0,0,0,0,0,0,kd==45?.8:0)
    };
    const out=to(Q,wall),lip=to(Q-.55,wall+.02),line=to(Q-1.5,wall+.85);
    // the floor between the terrace and the railing
    {const g=ringTop(0,1,Y1-.004,small?24:48,a0-.06,a1+.06),p=g.attributes.position,u=g.attributes.uv;
      for(let i=0;i<p.count;i++){const s=p.getX(i),c=p.getZ(i),far=s*s+c*c>.5;if(!far)continue;p.setXYZ(i,s*(R-.55),Y1-.004,c*(R-.55))}
      for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i)+X,p.getZ(i)+Z);put(k,g,STONE,44)}
    ring(q=>out(q)+.02,out,Y1-.02,Y1+H+.05,PALE,47);
    ring(lip,out,Y1+H+.05,Y1+H+.05,PALE,47);
    ring(()=>6,lip,Y1+H,Y1+H,STONE,44);
    ring(q=>line(q)-.17,q=>line(q)+.17,Y1+H+.05,Y1+H+.05,GLOW,45,(i,v)=>[i/N*11.424*9,1]);
    for(let i=0;i<8;i++){const q=(i+.5)/8*TAU,r=line(q);if(r>12)light(k,[[S(q)*r,Y1+H+.06,C(q)*r],[S(q)*11.2,Y1+H+.06,C(q)*8.9]],.15)}
  });
  note((x,y,z)=>y<Y1&&(x-X)**2+(z-Z)**2<R*R&&x*x+z*z>R1*R1-20,X-R,X+R,Z-R,Z+R)
}
// what the giant stands on: a round drum, wider than it is deep, so there is a way through between him and the upper terrace too
function drum(k,X,y0,y1,Z){
  const A=9.4,B=6.7,M=8,sg=small?32:72,oval=(P,c,kd,o={})=>{const g=sweep(P,0,TAU,sg,o);g.scale(A/M,1,B/M);put(k,g,c,kd,X,0,Z)};
  oval([[M+1.2,y0],[M+1.2,y0+.5],[M+1.05,y0+.65],[M+.75,y0+.65],[M+.75,y0+1.1]],PALE,47);
  oval([[M+.75,y0+1.1],[M+.75,y0+2.9]],PALE,42,{band:1});
  oval([[M+.75,y0+2.9],[M+1.1,y0+3.05],[M+1.1,y0+3.35],[M,y0+3.4]],PALE,47);
  oval([[M,y0+3.35],[M,y1-3.3]],STONE,40);
  oval([[M,y1-3.3],[M+.25,y1-3.2],[M+.25,y1-2.9],[M,y1-2.8],[M+.15,y1-2.5],[M+1.6,y1-1.9]],PALE,47);
  const oo=(a,b)=>(x,z)=>((x-X)/a)**2+((z-Z)/b)**2<1,low=oo(A+1.3,B+1),up=oo(A+.1,B+.1),top=oo(1.05/.62*PLAN.statue[3],1.05/.8*PLAN.statue[3]);
  note((x,y,z)=>y>y0-1&&y<y1&&(y<y0+3.4?low(x,z):y>y1-2.2?top(x,z):up(x,z)),X-12,X+12,Z-10,Z+10)
}
// a golden circlet with nine points, a little askew
function crown(k,x,y,z,s){
  tilt(k,[x,y+7.86*s,z-.0*s],[-.12,0,0],s,()=>{
    put(k,sweep([[.44,-.05],[.485,-.05],[.5,.02],[.485,.09],[.44,.09],[.44,-.05]],0,TAU,small?20:40),GOLD,43);
    for(let i=0;i<9;i++){
      const a=i/9*TAU;
      put(k,sweep([[.055,0],[.045,.12],[0,i%2?.26:.4]],0,TAU,5),GOLD,43,S(a)*.475,.07,C(a)*.475,C(a)*.12,0,-S(a)*.12);
      k.sp(.035,S(a)*.505,.02,C(a)*.505,AQUA,.6,1,1,1,8)
    }
  })
}

/* ---------- a landmark like the others, so it is on the map and remembered once found ---------- */
const api={
  more:[], // generators for more of the city, each in a file of its own
  // what those files build with
  kit:{lend,feel,GRID,skinOf,handD,bustParts,smin,smax,ell,lim,vault,T,PI,TAU,S,C,mix,cl,ss,hash,n3,STONE,PALE,DARK,GOLD,AQUA,EMBER,GLOW,frame,within,note,post,block,bar,geom,hewn,sweep,archWall,ringTop,put,tone,blk,column,fallen,rubble,
    lamp,grow,mark,shard,brazier,light,glowRing,arched,bandRing,cornice,tower,mural,stand,jar,chest,scrolls,lantern,throne,planet,telescope,tilt,crown,dolphinG,stairs,angle:a=>angle(a)},
  giant:{bodyD,headD,handD,skinOf,smin,lim,ell,HAND}, // js/monuments.js builds him again, whole and smaller
  PLAN,GATE,ground,near,calm,street,roofed,lush,solid,parts,toWorld,toLocal,lamps,plants,domes,made:false,site:null,hid:false,clear:1,
  // the heart of the city, high in the temple
  heart:[0,PLAN.pod[1]+8.5,0],
  // the golden globe over the observatory: where, and how wide
  globe:[PLAN.sky[0],33,PLAN.sky[1],7.6]};
PLACES.list.atlantis={
  name:'Atlantis',sub:'It was real. It was here all along.',
  r:PLAN.r,h:90,at:PLAN.at,ry:PLAN.ry,
  own:1,    // it shapes its own ground and is drawn by game/atlantis.js
  secret:1, // the neighbors' chart does not show it
  mk(){},finds:[]
};
return api})();
