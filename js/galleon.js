/* The Greedy Magpie: a giant pirate galleon on the floor of the Long Sands. Shapes, and where everything stands.
   Load after places.js, before wilds.js. One global: GALLEON. js/game/galleon.js draws it, lights it and keeps the relic.
   Everything is in the ship's own space: x is across (port, the side with the hole, is +x), y up from the keel, z along (bow is +z).
   The ship leans over and dips its bow, so that space is tilted against the sea: use toShip and toWorld.
   GALLEON.parts(small)   a generator that makes the ship piece by piece, so nothing freezes: {n, kit, at, r, see}
   GALLEON.solid(x,y,z)   is this spot (in the world) inside the ship's wood? Noted down while it is made.
   GALLEON.ground         the hollow in the sand it lies in. Called by wilds.js, so it must stay the same for saved games.
   Surface kinds, drawn by game/atlantis.js: 50 old planks, 51 heaps of coins, 52 old gold, 53 leaded window. uv is in metres.
   Wood that is indoors gets a glow below 0: that much daylight is taken away, so the lanterns show. */
const GALLEON=(()=>{
const T=THREE,PI=Math.PI,TAU=PI*2,S=Math.sin,C=Math.cos,{hash,Kit}=MODELS,{n3}=PLACES;
const mix=(a,b,t)=>a+(b-a)*t,cl=(v,a,b)=>v<a?a:v>b?b:v,ss=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const PLAN={
  at:[-292,507],y:-4,ry:.95,     // where, how high the sand lies, which way the bow points
  lean:.15,dip:.035,sunk:1.7,    // over to starboard, bow down, and how deep the keel is in the sand
  flat:60,reach:114,             // level sand out to here, and the hollow ends here
  gun:9.6,main:15.6,quarter:21,poop:26,fore:20.6,hold:3.6, // the decks
  stern:-46,bow:44,q0:-14,p0:-30,f0:20                     // where the hull ends and where the raised decks begin
};
const P=PLAN,OAK='#8a6137',TAR='#4d3a2b',PALE='#b08a58',BLUE='#1d5a72',RED='#8f3227',GOLD='#d8a13c',BRASS='#c08a3a',IRON='#3b444a',LINEN='#d9cdb0',ROPE='#8f7a55',EMBER='#ffb050',AQUA='#4ff0e0';

/* ---------- where it lies ---------- */
const tiltM=new T.Matrix4().makeRotationFromEuler(new T.Euler(P.dip,0,P.lean)).multiply(new T.Matrix4().makeTranslation(0,-P.sunk,0));
const worldM=new T.Matrix4().makeTranslation(P.at[0],P.y,P.at[1]).multiply(new T.Matrix4().makeRotationY(P.ry)).multiply(tiltM),shipM=worldM.clone().invert(),levelM=tiltM.clone().invert();
const E=shipM.elements;
const toShip=(x,y,z)=>[E[0]*x+E[4]*y+E[8]*z+E[12],E[1]*x+E[5]*y+E[9]*z+E[13],E[2]*x+E[6]*y+E[10]*z+E[14]];
const toWorld=(x,y,z)=>new T.Vector3(x,y,z).applyMatrix4(worldM);
const co=C(P.ry),si=S(P.ry),local=(x,z)=>{x-=P.at[0];z-=P.at[1];return[x*co-z*si,x*si+z*co]};
// a wide shallow hollow, with the sand swept up along the low side
const bed=(a,b)=>{
  const u=(n3(a*.05,1.3,b*.05)-.5)*1.3+(n3(a*.17,4.1,b*.17)-.5)*.4;
  return u+2.3*Math.exp(-((a+13.5)**2)/22-(b*b)/900)+2.7*Math.exp(-(a*a)/90-((b+50)**2)/70)+1.7*Math.exp(-(a*a)/80-((b-46)**2)/70)-1*Math.exp(-((a-21)**2)/60-(b*b)/700)
};
function ground(x,z,h){
  const[a,b]=local(x,z),d=Math.hypot(a,b*.92);
  if(d>P.reach)return h;
  return mix(P.y+bed(a,b),h,ss(P.flat,P.reach-2,d))
}
// the water is a little clearer round the ship, so it shows from far off
const calm=(x,z)=>{const d=Math.hypot(x-P.at[0],z-P.at[1]);return d>270?0:1-ss(110,270,d)};
const near=(x,z,r=0)=>{const[a,b]=local(x,z);return Math.abs(a)<22+r&&Math.abs(b)<58+r};
// is this where wreckage lies on the sand? Nothing else grows there
const littered=(x,z,r=0)=>FLOTSAM.near(...local(x,z),r);

/* ---------- the hull: how wide the ship is at each spot ---------- */
const sheer=z=>17+3.2*((z+2)/46)**2;
const B=z=>z>4?12.2*Math.pow(Math.max(0,1-Math.pow((z-4)/40,2.6)),.6):12.2*(1-.27*((4-z)/50)**2);
const aft=z=>ss(-8,-46,z),fwd=z=>ss(6,44,z);
const half=(z,y)=>{
  const g=y/sheer(z),l=cl(g/.6,0,1),p=g<.6?Math.pow(1-Math.pow(1-l,2.6),.62):1-.2*ss(.6,1.7,g);
  return B(z)*p*mix(1,.06+.94*l**1.5,aft(z))*mix(1,.15+.85*l,fwd(z))
};
// the bow leans out over the water and the stern leans back
const shift=(z,y)=>{const g=y/sheer(z);return fwd(z)**2*(g*9-4.5)-aft(z)*Math.max(0,g-.5)*3.4};
const top=z=>z<P.p0?P.poop+1.3:z<P.q0?P.quarter+1.25:z>P.f0?P.fore+1.3:sheer(z);
const hullAt=(z,y,s,off=0)=>[s*Math.max(.03,half(z,y)-off),y+off*(1-Math.min(1,y/4)),z+shift(z,y)];
const unshift=(y,Z)=>{let z=Z;for(let i=0;i<4;i++)z=Z-shift(z,y);return z};

/* the planking is a net of cells, one metre long. A cell can be missing: the hole in the side, gun ports, rot */
const ROWS=20,rowY=(z,j)=>{const v=j/ROWS;return sheer(z)*mix(v*v,v,.35)};
const PORTS=[-31,-25,-19,-13,-7,8,14,20,26,32];
const gash=(z,y,j)=>{ // how far inside the hole: above 0 is gone
  const w=13.5+3*S(j*1.9)+2.4*S(j*4.3+1),d=Math.abs(z-1.5)/w,e=Math.abs(y-7.6)/(6.9+1.1*S(z*1.1));
  return 1-Math.pow(d,2.4)-Math.pow(e,2.6)
};
const gone=(i,j,s)=>{
  const z=P.stern+i+.5,y=(rowY(z,j)+rowY(z,j+1))/2;
  if(s>0&&gash(z,y,j)>0)return true;
  if(y>10.5&&y<13.1&&PORTS.some(p=>Math.abs(p-z)<1&&!(s>0&&Math.abs(p-1.5)<13)))return true;
  return s<0&&Math.hypot((z+21)/2.6,(y-6.2)/2)<1+.2*S(j*5)||s<0&&Math.hypot((z-30)/2.2,(y-7)/1.7)<1 // two smaller holes on the low side
};
const HOLED={};
for(const s of[-1,1]){const a=HOLED[s]=new Uint8Array(90*ROWS);for(let i=0;i<90;i++)for(let j=0;j<ROWS;j++)a[i*ROWS+j]=gone(i,j,s)?1:0}
// no board hangs in the water by itself: what isn't joined to the ship goes too, and a hole of a few boards is closed
for(const s of[-1,1]){
  const a=HOLED[s],seen=new Uint8Array(a.length);
  const grow=q=>{
    const L=[q];
    seen[q]=1;
    for(let n=0;n<L.length;n++){
      const i=Math.floor(L[n]/ROWS),j=L[n]%ROWS;
      for(const[e,f]of[[i-1,j],[i+1,j],[i,j-1],[i,j+1]]){
        const v=e*ROWS+f;
        if(e>=0&&f>=0&&e<90&&f<ROWS&&!seen[v]&&a[v]==a[q]){seen[v]=1;L.push(v)}
      }
    }
    return L
  };
  const all=[];
  for(let q=0;q<a.length;q++)if(!seen[q])all.push([a[q],grow(q)]);
  const big=Math.max(...all.filter(q=>!q[0]).map(q=>q[1].length));
  for(const[hole,L]of all)if(hole?L.length<4:L.length<big)for(const v of L)a[v]=hole?0:1
}
const isGone=(z,y,s)=>{
  const i=cl(Math.floor(z-P.stern),0,89),g=y/sheer(z);
  if(g>=1)return false;
  // rowY backwards: .65vv+.35v=g
  const j=cl(Math.floor((-.35+Math.sqrt(.1225+2.6*Math.max(0,g)))/1.3*ROWS),0,ROWS-1);
  return HOLED[s][i*ROWS+j]
};

/* ---------- what you bump into ---------- */
const solids=new Map,GRID=6;
const note=(q,x0,x1,z0,z1)=>{
  for(let i=Math.floor(x0/GRID);i<=Math.floor(x1/GRID);i++)for(let j=Math.floor(z0/GRID);j<=Math.floor(z1/GRID);j++){const k=i*4096+j;let l=solids.get(k);if(!l)solids.set(k,l=[]);l.push(q)}
};
const block=(x,z,w,d,y0,y1,ry=0)=>{const c=C(ry),s=S(ry),R=Math.hypot(w,d)/2;note((X,Y,Z)=>{X-=x;Z-=z;return Y>y0&&Y<y1&&Math.abs(X*c-Z*s)<w/2&&Math.abs(X*s+Z*c)<d/2},x-R,x+R,z-R,z+R)};
const bar=(a,b,r)=>{
  const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=u[0]*u[0]+u[1]*u[1]+u[2]*u[2]||1;
  note((X,Y,Z)=>{
    const t=cl(((X-a[0])*u[0]+(Y-a[1])*u[1]+(Z-a[2])*u[2])/l,0,1);
    return Math.hypot(X-a[0]-u[0]*t,Y-a[1]-u[1]*t,Z-a[2]-u[2]*t)<r
  },Math.min(a[0],b[0])-r,Math.max(a[0],b[0])+r,Math.min(a[2],b[2])-r,Math.max(a[2],b[2])+r)
};
// holes in the decks: [x0,x1,z0,z1], on whole metres
const HATCH={main:[[-3,3,-2,6],[-2,2,12,17]],gun:[[-3,3,3,9],[-2,2,-18,-14]],quarter:[[-2,2,-20,-17]],poop:[],fore:[[-2,2,27,30]],hold:[]};
const DECKS=[['hold',-38,33],['gun',-45,44],['main',-45,44],['quarter',-45,P.q0],['poop',-45,P.p0],['fore',P.f0,44]];
const open=(id,x,z)=>HATCH[id].some(h=>x>h[0]&&x<h[1]&&z>h[2]&&z<h[3]);
// the deck next to the hole in the side has broken away too
const torn=(id,x,z)=>(id=='gun'||id=='hold')&&x>0&&x>(id=='gun'?5.4:8.6)+Math.abs(z-1.5)*.42+1.2*S(Math.floor(x)*3.1+Math.floor(z)*1.7);
function solid(x,y,z){
  if(Math.abs(x-P.at[0])>80||Math.abs(z-P.at[1])>80||!api.made)return null;
  const[u,w]=local(x,z);
  if(FLOTSAM.hit(u,y-P.y,w))return api.site; // what lies on the sand
  const[a,b,c]=toShip(x,y,z);
  if(b<-1||b>70)return null;
  if(c>-52&&c<52&&b<28.5){
    const h=unshift(b,c),s=a<0?-1:1;
    if(h>P.stern-.2&&h<P.bow&&b<top(h)&&b>0){
      const w=half(h,b),w2=half(h,b+.3),d=(Math.abs(a)-w+.2)/Math.sqrt(1+((w2-w)/.3)**2);
      if(Math.abs(d)<.42&&!isGone(h,b,s))return api.site;
      if(d<0)for(const[id,z0,z1]of DECKS){
        const e=P[id];
        if(b>e-.42&&b<e+.06&&h>z0&&h<z1&&!open(id,a,h)&&!torn(id,a,h))return api.site
      }
    }
  }
  const l=solids.get(Math.floor(a/GRID)*4096+Math.floor(c/GRID));
  if(l)for(const f of l)if(f(a,b,c))return api.site;
  return null
}

/* ---------- shapes ---------- */
const IN=-.62; // how dark it is indoors
let small=false,k=null;
const geom=(p,u,i,n)=>{
  const g=new T.BufferGeometry;
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(u,2));
  g.setIndex(i);
  if(n)g.setAttribute('normal',new T.Float32BufferAttribute(n,3));else g.computeVertexNormals();
  return g
};
const tone=(c,i,v=.14)=>new T.Color(c).multiplyScalar(1-v+hash(i*1.7,i+.3)*v*2);
const tilt=(x,y,z,rx,ry,rz,f)=>{const o=k.o;k.o=o.clone().multiply(k.m(x,y,z,rx,ry,rz));f();k.o=o};
// things lying on the sand beside the ship: x and z as in the ship, y from the sand
const onSand=(x,z,rx,ry,rz,f)=>{const o=k.o;k.o=o.clone().multiply(levelM).multiply(k.m(x,bed(x,z),z,rx,ry,rz));f();k.o=o};
// a plank or beam: the grain runs along its longest side
function wood(w,h,d,x,y,z,c=OAK,o={}){
  const g=new T.BoxGeometry(w,h,d),p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv,L=[w,h,d],a=w>=h&&w>=d?0:h>=d?1:2,off=hash(x*1.3+y,z*2.1)*9;
  for(let i=0;i<p.count;i++){
    const q=[p.getX(i),p.getY(i),p.getZ(i)],m=[n.getX(i),n.getY(i),n.getZ(i)].findIndex(v=>Math.abs(v)>.5),e=[0,1,2].filter(j=>j!=m),l=e.includes(a)?a:e[0],s=e.find(j=>j!=l);
    u.setXY(i,q[l]+off,q[s]+L[s]/2+Math.floor(off)*.46)
  }
  return k.add(g,typeof c=='string'?tone(c,x*3.3+z+y*7,.1):c,o.in??IN,k.m(x,y,z,o.rx||0,o.ry||0,o.rz||0),o.kd??50)
}
const gold=(g,x=0,y=0,z=0,rx=0,ry=0,rz=0,c=GOLD,gl=0)=>k.add(g,c,gl,k.m(x,y,z,rx,ry,rz),52);
const lathe=(p,n=16)=>new T.LatheGeometry(p.map(q=>new T.Vector2(q[0],q[1])),small?Math.max(6,n*.6|0):n);
const ball=(r,n=12)=>new T.SphereGeometry(r,small?8:n,small?6:Math.max(6,n*.6|0));
const pole=(a,b,r0,r1=r0,c=OAK,n=10,gl=0,kd=50)=>{
  const A=new T.Vector3(...a),d=new T.Vector3(...b).sub(A),L=d.length(),g=new T.CylinderGeometry(r1,r0,L,small?Math.max(5,n*.6|0):n,1),u=g.attributes.uv;
  for(let i=0;i<u.count;i++)u.setXY(i,u.getY(i)*L,u.getX(i)*TAU*r0);
  return k.add(g,c,gl,new T.Matrix4().compose(A.addScaledVector(d,.5),new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize()),new T.Vector3(1,1,1)),kd)
};
const rope=(a,b,r=.045,sag=0,c=ROPE)=>{
  if(!sag)return pole(a,b,r,r,c,small?4:6,0,47);
  let q=a;const n=small?4:14;
  for(let i=1;i<=n;i++){const t=i/n,e=[mix(a[0],b[0],t),mix(a[1],b[1],t)-sag*4*t*(1-t),mix(a[2],b[2],t)];pole(q,e,r,r,c,small?4:6,0,47);q=e}
};
/* a bar with square edges along a line of points. out(i) says which way its thickness points, wide is the other way */
function belt(pts,out,wide,thick,c,o={}){
  const p=[],u=[],ix=[],v=new T.Vector3,t=new T.Vector3,e=new T.Vector3,n=pts.length;let run=0;
  const Q=pts.map(q=>new T.Vector3(...q));
  const ring=Q.map((q,i)=>{
    t.copy(Q[Math.min(n-1,i+1)]).sub(Q[Math.max(0,i-1)]).normalize();
    v.set(...out(i));v.addScaledVector(t,-v.dot(t)).normalize();e.crossVectors(t,v);
    if(i)run+=q.distanceTo(Q[i-1]);
    const f=o.taper?o.taper(i/(n-1)):1;
    return{r:run,c:[[-1,0],[-1,1],[1,1],[1,0]].map(([a,b])=>q.clone().addScaledVector(e,a*wide*f/2).addScaledVector(v,b*thick*f))}
  });
  for(let s=0;s<4;s++){
    const b=p.length/3;
    for(const q of ring)for(const j of[s,(s+1)%4]){p.push(...q.c[j].toArray());u.push(q.r,j==s?0:.4)}
    for(let i=0;i<n-1;i++){const a=b+i*2;ix.push(a,a+1,a+2,a+1,a+3,a+2)}
  }
  for(const[q,f]of[[ring[0],0],[ring[n-1],1]]){const b=p.length/3;q.c.forEach((a,j)=>{p.push(...a.toArray());u.push(j&1,j>>1)});f?ix.push(b,b+1,b+2,b,b+2,b+3):ix.push(b,b+2,b+1,b,b+3,b+2)}
  return k.add(geom(p,u,ix),c,o.in??0,null,o.kd??50)
}

/* ---------- the planking ---------- */
const paint=(x,y,z)=>{
  const g=y/sheer(z),h=unshift(y,z);
  let c=y<4.6?TAR:y<10.2?OAK:y<13.4?RED:g<.93?OAK:BLUE;
  if(y>sheer(h)+.1)c=y>P.quarter+.4&&h<P.p0?RED:BLUE;
  return new T.Color(c).multiplyScalar(.82+.36*n3(x*.4,y*.7,z*.4))
};
function skin(i0,i1,rows,yOf,s,off,cut,c,gl){
  const p=[],u=[],ix=[],n=i1-i0+1,out=(s>0)==!off;
  for(let i=0;i<n;i++)for(let j=0;j<=rows;j++){const z=P.stern+i0+i;p.push(...hullAt(z,yOf(z,j),s,off));u.push(z+(s>0?0:40),j*.92+(off?50:0)+i0)}
  for(let i=0;i<n-1;i++)for(let j=0;j<rows;j++){
    if(cut&&cut(i0+i,j))continue;
    const a=i*(rows+1)+j,b=a+rows+1;
    out?ix.push(a,a+1,b,a+1,b+1,b):ix.push(a,b,a+1,a+1,b,b+1)
  }
  k.add(geom(p,u,ix),c,gl,null,50)
}
/* the outside: real boards, each lying over the one below it, some thicker than others. q boards to a row */
function boards(i0,i1,rows,yOf,s,cut,q){
  const p=[],u=[],ix=[];
  for(let r=0;r<rows*q;r++){
    const j=Math.floor(r/q),t0=r/q,t1=(r+1)/q,off=Math.floor(hash(r,s+4)*6);
    let i=0;
    while(i<i1-i0){
      if(cut&&cut(i0+i,j)){i++;continue}
      let e=i+1;
      while(e<i1-i0&&(e+off)%6&&!(cut&&cut(i0+e,j)))e++;
      const th=(.15+.17*hash(r*3.1+i,s+i0))*(i0+e>88?.4:1),b=p.length/3,n=e-i+1;
      for(let c=0;c<n;c++){ // four lines along the board: its top, its lower edge twice, and back under it
        const z=P.stern+i0+i+c,a=yOf(z,t0),d=yOf(z,t1);
        for(const[y,o,v]of[[d,-.02,.44],[a,-th,.02],[a,-th,.02],[a,.04,.3]]){p.push(...hullAt(z,y,s,o));u.push(z+(s>0?0:40),v+r*.46)}
      }
      const quad=(a,b,c,d)=>s>0?ix.push(a,b,c,a,c,d):ix.push(a,c,b,a,d,c);
      for(let c=0;c<n-1;c++){const a=b+c*4;quad(a,a+4,a+5,a+1);quad(a+2,a+6,a+7,a+3)}
      // its two ends
      for(const[c,f]of[[0,1],[n-1,0]]){
        const m=p.length/3,z=P.stern+i0+i+c,a=yOf(z,t0),d=yOf(z,t1);
        for(const[y,o]of[[d,-.02],[a,-th],[a,.04]]){p.push(...hullAt(z,y,s,o));u.push(o,y)}
        (s>0)==!!f?ix.push(m,m+1,m+2):ix.push(m,m+2,m+1)
      }
      i=e
    }
  }
  k.add(geom(p,u,ix),paint,0,null,50)
}
// the broken ends of the planks, where the hull is as thick as it is
function edges(s){
  const p=[],u=[],ix=[],a=HOLED[s],at=(i,j)=>i<0||j<0||i>89||j>=ROWS?0:a[i*ROWS+j];
  const put=(z0,j0,z1,j1)=>{for(const f of[0,1]){ // seen from both sides, each with corners of its own, or the light cancels out and it turns black
    const b=p.length/3;
    for(const[z,j,o]of[[z0,j0,.045],[z1,j1,.045],[z1,j1,.42],[z0,j0,.42]]){p.push(...hullAt(P.stern+z,rowY(P.stern+z,j),s,o));u.push(z0==z1?o:z,z0==z1?j*.92:o+.03)}
    f?ix.push(b,b+2,b+1,b,b+3,b+2):ix.push(b,b+1,b+2,b,b+2,b+3)
  }};
  for(let i=0;i<90;i++)for(let j=0;j<ROWS;j++)if(at(i,j)){
    if(!at(i-1,j))put(i,j,i,j+1);
    if(!at(i+1,j))put(i+1,j,i+1,j+1);
    if(!at(i,j-1))put(i,j,i+1,j);
    if(!at(i,j+1))put(i,j+1,i+1,j+1)
  }
  k.add(geom(p,u,ix),'#a07b4c',-.15,null,50)
}
const FLUT=[P.q0-P.stern,P.p0-P.stern,P.f0-P.stern];
const CASTLE=[[0,FLUT[0],5,sheer,()=>P.quarter+1.25],[0,FLUT[1],5,()=>P.quarter+1.25,()=>P.poop+1.3],[FLUT[2],90,3,sheer,()=>P.fore+1.3]];
const castleY=(lo,hi,n)=>(z,j)=>mix(lo(z),Math.max(hi(z),lo(z)+.05),j/n);
function hull(){ // the inside, and the ends of the raised sides
  for(const s of[-1,1]){
    skin(0,90,ROWS,rowY,s,.42,(i,j)=>HOLED[s][i*ROWS+j],OAK,IN);
    edges(s);
    for(const[a,b,n,lo,hi]of CASTLE){
      skin(a,b,n,castleY(lo,hi,n),s,.42,null,OAK,lo==sheer?IN*.8:-.3);
      // a post closes the step at the front of each
      const z=P.stern+(a?a:b),L=[];
      for(let i=0;i<=5;i++)L.push(hullAt(z,mix(lo(z)-.2,hi(z)+.5,i/5),s,.2));
      belt(L.map(([x,y,Z])=>[x,y,Z-.2]),()=>[0,0,1],.62,.4,BLUE);
      gold(ball(.36,12),L[5][0],L[5][1]+.2,L[5][2])
    }
  }
}
function planks(s){
  boards(0,90,ROWS,rowY,s,(i,j)=>HOLED[s][i*ROWS+j],small?1:2);
  for(const[a,b,n,lo,hi]of CASTLE)boards(a,b,n,castleY(lo,hi,n),s,null,small?1:2);
  // carved uprights along the raised sides
  for(const[z0,z1,hi]of[[-43,-32,P.poop+1.2],[-27.2,-16,P.quarter+1.15],[23,40,P.fore+1.2]])for(let z=z0;z<=z1;z+=3.6){
    const L=[];
    for(let i=0;i<=6;i++)L.push(hullAt(z,mix(sheer(z)+.05,hi,i/6),s,-.05));
    belt(L,()=>[s,0,0],.42,.3,TAR);
    for(const t of[1,5]){const[x,y,Z]=L[t];gold(ball(.2,8),x+s*.3,y,Z)}
  }
}
function trim(){
  const line=(z0,z1,y,st=2)=>{const L=[];for(let z=z0;z<=z1+.01;z+=st)L.push([Math.min(z,43.8),y]);return L};
  for(const s of[-1,1]){
    const run=(L,wide,thick,c,o)=>{ // in pieces wherever the planks under it are missing
      let q=[];
      const flush=()=>{if(q.length>1)belt(q.map(([z,y])=>hullAt(z,y,s,.06)),()=>[s,0,0],wide,thick,c,o);q=[]};
      for(const e of L){if(e[1]<sheer(e[0])-.4&&(isGone(e[0]-.2,e[1],s)||isGone(e[0]+.2,e[1],s)))flush();else q.push(e)}
      flush()
    };
    for(const[y,w,t]of[[4.7,.6,.56],[7.43,.5,.48],[9.7,.65,.62],[13.7,.6,.58]])run([...line(-46,38,y,1),...line(38.25,43.75,y,.25)],w,t,TAR); // all the way to the stem
    run(line(-46,42,0).map(([z])=>[z,sheer(z)-1.42]),.26,.4,GOLD,{kd:52});
    // rails: gold on the castles, oak in the waist
    const rail=(z0,z1,f,c,kd)=>{const L=[];for(let z=z0;z<=z1;z+=1.5)L.push(z);belt(L.map(z=>{const q=hullAt(Math.min(z,43.6),f(z),s,.2);q[1]+=.02;return q}),()=>[0,1,0],.8,.3,c,{kd})};
    rail(P.q0,P.f0,sheer,OAK,50);
    rail(P.p0,P.q0+.5,()=>P.quarter+1.25,GOLD,52);
    rail(-46,P.p0+.5,()=>P.poop+1.3,GOLD,52);
    run(line(-46,P.q0-1,P.quarter-.2),.32,.42,GOLD,{kd:52});
    run(line(-46,P.p0-1,P.quarter+1.3),.32,.42,GOLD,{kd:52});
    // round gold shields between the gun ports
    for(const p of PORTS){
      const y=12,out=(z,y,o)=>{const a=hullAt(z,y,s),b=hullAt(z+.5,y,s);return[a[0]+s*o,y,a[2],Math.atan2(s,-(b[0]-a[0])/.5)]};
      if(isGone(p,y,s)&&!(s>0&&Math.abs(p-1.5)<13)){
        const[x,,z,r]=out(p,y,.12);
        // the frame fits the gap: how high and low it goes depends on the rows of planks there
        let lo=y,hi=y;
        for(const q of[p-.5,p+.5]){let a=y;while(a>y-2.5&&isGone(q,a-.05,s))a-=.05;lo=Math.min(lo,a);a=y;while(a<y+2.5&&isGone(q,a+.05,s))a+=.05;hi=Math.max(hi,a)}
        lo-=y-.05;hi-=y+.05;
        tilt(x,y,z,0,r,0,()=>{
          for(const e of[-1,1]){wood(.34,hi-lo+.3,.45,e*1.08,(hi+lo)/2,0,TAR,{in:0});wood(2.45,.34,.39,0,e<0?lo:hi,0,TAR,{in:0})}
          if(hash(p,s)>.22)tilt(0,hi,.2,-1.15+hash(p,s+3)*.5,0,0,()=>{
            wood(2.1,2.3,.2,0,-1.15,0,BLUE,{in:0});
            wood(1.9,2.1,.06,0,-1.15,-.12,RED,{in:0});
            gold(new T.TorusGeometry(.42,.1,6,20),0,-1.15,.12)
          })
        })
      }
    }
    // the shelf the rigging is tied to
    for(const[z0,z1,Y,w]of[[-10,-1,0,1.3],[20,30,P.fore+.9,.8]]){const L=[];for(let z=z0;z<=z1;z++)L.push(hullAt(z,Y||sheer(z)-.2,s));belt(L,()=>[s,0,0],.25,w,TAR)}
  }
  // round the bow in one piece
  {const L=[];for(let z=P.f0;z<44;z+=z<41?1.5:.5)L.push(z);const R=L.map(z=>hullAt(z,P.fore+1.3,1,.12)),q=hullAt(44,P.fore+1.3,1);
    belt([...R,[0,q[1],q[2]+.1],...R.map(([x,y,z])=>[-x,y,z]).reverse()],()=>[0,1,0],.8,.3,GOLD,{kd:52})}
  // the backbone: keel, stem and rudder
  belt([[0,-.2,-46],[0,-.2,30],[0,.6,37],[0,3,39.5]],()=>[0,-1,0],.8,.8,TAR);
  const stem=[];for(let i=0;i<=16;i++){const y=1+i*1.38;stem.push([0,y,43.7+shift(44,y)])}
  belt(stem,()=>[0,0,1],.8,1.1,TAR);
  gold(ball(.55,14),...stem[16].map((v,i)=>v+[0,.35,.5][i]));
  tilt(0,0,-47,0,.35,0,()=>{for(let i=0;i<7;i++)wood(i%3?.6:.66,i%3?1.39:1.45,3.4-i*.16,0,.9+i*1.4,-1.4,i%3?TAR:IRON,{in:0})});
  for(const y of[2.2,5.6,9])wood(.4,.3,1.5,0,y,-46.5+shift(P.stern,y),IRON,{in:0}) // what it hangs from
}
/* ---------- decks and walls ---------- */
function deck(id,z0,z1,c,up,down){
  const y=P[id],p=[],u=[],n=[],ix=[],q=[],r=[],m=[],iy=[];
  for(let z=z0;z<z1;z++)for(let x=-13;x<13;x++){
    const w0=half(z,y)-.38,w1=half(z+1,y)-.38;
    if(Math.min(Math.abs(x),Math.abs(x+1))>=Math.max(w0,w1)||open(id,x+.5,z+.5)||torn(id,x+.5,z+.5))continue;
    const P4=[[x,z,w0],[x+1,z,w0],[x+1,z+1,w1],[x,z+1,w1]].map(([a,e,w])=>[cl(a,-w,w),e+shift(e,y),a,e]),b=p.length/3;
    for(const[a,e,,o]of P4){p.push(a,y,e);n.push(0,1,0);u.push(o,a+20);q.push(a,y-.34,e);m.push(0,-1,0);r.push(o+30,a+20)}
    ix.push(b,b+2,b+1,b,b+3,b+2);
    iy.push(b,b+1,b+2,b,b+2,b+3);
    // the raw end of a broken deck
    if(torn(id,x+1.5,z+.5)&&x>0&&x+1<Math.min(w0,w1))wood(.08,.38,.98,x+1,y-.17,z+.5+shift(z,y),'#a07b4c',{in:-.2});
    if(x>0)for(const e of[0,1])if(torn(id,x+.5,z+e*2-.5))wood(.98,.38,.08,x+.5,y-.17,z+e+shift(z+e,y),'#a07b4c',{in:-.2})
  }
  k.add(geom(p,u,ix,n),c,up,null,50);
  k.add(geom(q,r,iy,m),OAK,down,null,50);
  // beams across underneath
  for(let z=z0+1.5;z<z1;z+=3){
    const w=Math.min(half(z,y-.6),half(z+1,y-.8))-.45; // the bow narrows fast
    if(w<1)continue;
    const H=HATCH[id].find(h=>z>h[2]&&z<h[3]),far=[...Array(14)].findIndex((_,x)=>torn(id,x,z)),R=far>0&&far<w?far-.5+hash(z,1):w;
    for(const[a,b]of H?[[-w,H[0]-.1],[H[1]+.1,R]]:[[-w,R]])if(b-a>.4)wood(b-a,.42,.4,(a+b)/2,y-.54,z+shift(z,y),TAR,{in:down})
  }
  // a rim round each opening
  for(const h of HATCH[id]){
    const e=id=='main'||id=='fore'||id=='quarter'?.45:.16,cx=(h[0]+h[1])/2,A=h[2]+shift(h[2],y),Z=h[3]+shift(h[3],y); // the deck is stretched where the bow leans
    for(const a of[0,1]){wood(.3,e+.4,Z-A+.6,h[a]+(a?.15:-.15),y+e/2-.2,(A+Z)/2,OAK,{in:up});wood(h[1]-h[0],e+.4,.3,cx,y+e/2-.2,a?Z+.15:A-.15,OAK,{in:up})}
  }
}
/* a wall right across the ship from y0 to y1. doors: [x0,x1,height] */
const wallZ=(z,y0,y1)=>z+shift(z,(y0+y1)/2);
function wall(z,y0,y1,doors=[],c=OAK,gl=IN){
  const s=new T.Shape,Z=wallZ(z,y0,y1),n=5,w=y=>half(z,y)-.36;
  for(let i=0;i<=n;i++){const y=mix(y0,y1,i/n);i?s.lineTo(w(y),y):s.moveTo(w(y),y)}
  for(let i=n;i>=0;i--){const y=mix(y0,y1,i/n);s.lineTo(-w(y),y)}
  for(const[a,b,h]of doors){
    const q=new T.Path,r=Math.min(.7,(b-a)/3);
    q.moveTo(a,y0+.02);
    q.lineTo(a,y0+h-r);
    q.lineTo(a+r,y0+h);
    q.lineTo(b-r,y0+h);
    q.lineTo(b,y0+h-r);
    q.lineTo(b,y0+.02);
    s.holes.push(q)
  }
  const g=new T.ExtrudeGeometry(s,{depth:.3,bevelEnabled:false}),u=g.attributes.uv;
  for(let i=0;i<u.count;i++)u.setXY(i,u.getY(i),u.getX(i)+20);
  k.add(g,tone(c,z),gl,k.m(0,0,Z-.15),50);
  for(const[a,b,h]of doors){for(const x of[a-.12,b+.12])wood(.3,h,.5,x,y0+h/2,Z,TAR,{in:gl});wood(b-a+.6,.34,.56,(a+b)/2,y0+h+.1,Z,TAR,{in:gl})}
  note((X,Y,Q)=>Math.abs(Q-Z)<.3&&Y>y0&&Y<y1&&Math.abs(X)<w(Y)&&!doors.some(d=>X>d[0]&&X<d[1]&&Y<y0+d[2]),-13,13,Z-.4,Z+.4)
}
// a wall along the ship at x, from z0 to z1
function side(x,z0,z1,y0,y1,doors=[],c=OAK){
  const cuts=[z0,...doors.flat(),z1];
  for(let i=0;i<cuts.length;i+=2){const a=cuts[i],b=cuts[i+1];wood(.26,y1-y0,b-a,x,(y0+y1)/2,(a+b)/2,c);block(x,(a+b)/2,.4,b-a,y0,y1)}
  for(const[a,b]of doors){
    wood(.26,y1-y0-3.4,b-a,x,(y0+3.4+y1)/2,(a+b)/2,c);
    block(x,(a+b)/2,.4,b-a,y0+3.4,y1);
    for(const z of[a,b])wood(.44,3.5,.26,x,y0+1.75,z,TAR);
    wood(.5,.3,b-a+.5,x,y0+3.5,(a+b)/2,TAR)
  }
}
/* a ship's stair from y0 up to y1, its middle at z, climbing along dir. rail: with a handrail */
const RUN=.85;
function stairs(x,z,y0,y1,dir,w=2.2,gl=IN,rail=0){
  const h=y1-y0,n=Math.round(h/.42),run=h*RUN,m=h/run,Z=t=>z+dir*(t-run/2);
  for(let i=0;i<n-1;i++)wood(w,.11,.4,x,y0+(i+1)*h/n-.055,Z((i+.5)*run/n),PALE,{in:gl});
  for(const s of[-1,1]){
    // the side: a board cut level at the floor and upright at the top
    const q=new T.Shape([[0,0],[.3/m,0],[run,h-.35],[run,h-.05],[run-.35/m,h-.05],[0,.3]].map(([a,b])=>new T.Vector2(a,b)));
    const g=new T.ExtrudeGeometry(q,{depth:.16,bevelEnabled:false}),u=g.attributes.uv,L=Math.hypot(h,run);
    for(let i=0;i<u.count;i++){const a=g.attributes.position.getX(i),b=g.attributes.position.getY(i);u.setXY(i,(a*run+b*h)/L,(b*run-a*h)/L+.23)}
    g.translate(0,0,-.08);
    const X=x+s*(w/2+.02);
    k.add(g,TAR,gl,k.m(X,y0,Z(0),0,dir>0?-PI/2:PI/2),50);
    if(!rail)continue;
    newel(X,y0,Z(.09),1.45);
    if(rail>1)newel(X,y1,Z(run+.12),1.42); // nothing up there to hold on to: a post of its own
    pole([X,y0+1.3,Z(.12)],[X,y1+1.18+(rail>1?.12:0),Z(run+(rail>1?.12:-.05))],.085,.085,GOLD,8,0,52);
    for(let i=1;i<(small?3:6);i++){const t=run*i/(small?3:6);pole([X,y0+t*m+.2,Z(t)],[X,y0+t*m+1.24,Z(t)],.05,.05,OAK,6)}
  }
}
// a post with a golden ball
function newel(x,y,z,h=1.4){
  wood(.26,h,.26,x,y+h/2,z,TAR,{in:0});
  wood(.34,.1,.34,x,y+h+.02,z,TAR,{in:0});
  gold(ball(.17,10),x,y+h+.2,z)
}
function ribs(){
  for(let z=-42.5;z<40;z+=3)for(const s of[-1,1]){ // the gun ports are in the middle between two of them (PORTS)
    let L=[];
    const flush=()=>{if(L.length>2)belt(L,()=>[-s,0,0],.5,.5,TAR,{in:IN*.8});L=[]};
    for(let i=0;i<=(small?9:16);i++){
      const y=mix(.6,Math.min(sheer(z)-.3,P.main-.3),i/(small?9:16)); // they end under the deck
      const q=s>0?gash(z,y,Math.round(y*1.1)):0,stub=.38+.5*hash(z,7); // in the hole they stand up bare, and most are snapped
      if(q>stub&&hash(z,3)<.86)flush();else L.push(hullAt(z,y,s,.42));
    }
    flush()
  }
}

/* ---------- the stern: three rows of lit windows, galleries, lanterns ---------- */
const WIN=[ // y of the sill, height, how many, width
  [P.gun+1.2,3,5,1.75],[P.main+1,3.5,7,1.6],[P.quarter+1,3.1,5,1.7]];
const TZ=y=>P.stern+shift(P.stern,y);
const flatZ=(g)=>{const p=g.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,p.getZ(i)+TZ(p.getY(i)));g.computeVertexNormals();return g};
// a window with small diamond panes. It glows by itself on both sides
function pane(w,h,x,y,put=g=>g,m){
  const s=new T.Shape,r=w/2;s.moveTo(-r,0);s.lineTo(r,0);s.lineTo(r,h-r*.7);s.quadraticCurveTo(r,h,0,h);s.quadraticCurveTo(-r,h,-r,h-r*.7);
  for(const f of[1,-1]){
    const g=new T.ShapeGeometry(s,5);
    if(f<0){const i=g.index.array;for(let q=0;q<i.length;q+=3){const t=i[q];i[q]=i[q+1];i[q+1]=t}const n=g.attributes.normal.array;for(let q=2;q<n.length;q+=3)n[q]*=-1}
    g.translate(x,y,f*.05);
    k.add(put(g),EMBER,0,m,53)
  }
}
/* leave out what was made since corner list place first and lies where gone(x,y,z) says so. Triangles across the edge are cut into smaller ones */
function trimOff(first,gone){
  const A=k.A,all=A.i.splice(first),each=[[A.p,3],[A.n,3],[A.c,3],[A.m,3],[A.u,2]],known=new Map;
  const cut=v=>gone(A.p[v*3],A.p[v*3+1],A.p[v*3+2]);
  const mid=(a,b)=>{
    const key=Math.min(a,b)*1e7+Math.max(a,b);
    let v=known.get(key);
    if(v==null){
      v=A.p.length/3;
      for(const[L,n]of each)for(let j=0;j<n;j++)L.push(L==A.m?L[a*n+j]:(L[a*n+j]+L[b*n+j])/2);
      known.set(key,v)
    }
    return v
  };
  const go=(a,b,c,left)=>{
    const half=(a,b)=>gone((A.p[a*3]+A.p[b*3])/2,(A.p[a*3+1]+A.p[b*3+1])/2,(A.p[a*3+2]+A.p[b*3+2])/2);
    const n=[a,b,c].filter(cut).length+half(a,b)+half(b,c)+half(c,a);
    if(!n)A.i.push(a,b,c);
    else if(n<6&&left){const ab=mid(a,b),bc=mid(b,c),ca=mid(c,a);go(a,ab,ca,left-1);go(ab,b,bc,left-1);go(ca,bc,c,left-1);go(ab,bc,ca,left-1)}
  };
  for(let i=0;i<all.length;i+=3)go(all[i],all[i+1],all[i+2],small?2:4)
}
// inside the cabins at the stern, at least d from the outside of the ship
const within=(x,y,z,d)=>y<P.poop-.3&&z>TZ(y)+d&&Math.abs(x)<half(unshift(y,z),y)-d;
function stern(){
  const w=y=>half(P.stern,y),band=(y0,y1,c)=>{
    const s=new T.Shape;s.moveTo(-w(y0),y0);s.lineTo(w(y0),y0);s.lineTo(w(y1),y1);s.lineTo(-w(y1),y1);
    k.add(flatZ(new T.ExtrudeGeometry(s,{depth:.5,bevelEnabled:false})),tone(c,y0),0,k.m(0,0,-.1),50)
  };
  const rows=[2.2,WIN[0][0],WIN[0][0]+WIN[0][1],WIN[1][0],WIN[1][0]+WIN[1][1],WIN[2][0],WIN[2][0]+WIN[2][1],P.poop+1.3];
  for(let i=0;i<7;i+=2)for(let y=rows[i];y<rows[i+1]-.01;y+=1.6)band(y,Math.min(rows[i+1],y+1.6),i<1?TAR:i<3?RED:BLUE);
  note((X,Y,Z)=>Y>2&&Y<P.poop+1.3&&Math.abs(Z-TZ(Y)-.15)<.4&&Math.abs(X)<w(Y)&&!(Math.abs(X)<.95&&Y>WIN[1][0]&&Y<rows[4]),-10,10,-52,-44);
  for(const[r,[y,h,n,ww]]of WIN.entries()){
    const W=w(y+h/2),gap=(W*2-.6)/n;
    for(let i=0;i<n;i++){
      const x=(i-(n-1)/2)*gap;
      if(r==1&&i==3)continue; // the middle one of the captain's cabin is gone: a way in, and a view of the relic
      pane(Math.min(ww,gap-.45),h-.2,x,y+.1,flatZ,k.m(0,0,.12))
    }
    // the wall round the windows, closed right up to the ship's sides, and a gold frame in each opening
    const s=new T.Shape([[-w(y),y],[w(y),y],[w(y+h),y+h],[-w(y+h),y+h]].map(q=>new T.Vector2(...q)));
    for(let i=0;i<n;i++){
      const x=(i-(n-1)/2)*gap,way=r==1&&i==3,R=way?gap/2-.2:Math.min(ww,gap-.45)/2-.04,Y=y+(way?.06:.13),e=way?h-.12:h-.26,q=[];
      for(let j=0;j<=10;j++){const a=PI*j/10;q.push([x+R*C(a),Y+e-R*.6+R*.6*S(a)])}
      const o=[[x-R,Y],[x+R,Y],...q];
      s.holes.push(new T.Path(o.map(v=>new T.Vector2(...v))));
      belt([[x,Y],...o.slice(1),o[0],[x,Y]].map(([a,b])=>[a,b,TZ(b)-.12]),()=>[0,0,-1],.12,.07,GOLD,{kd:52})
    }
    const g=new T.ExtrudeGeometry(s,{depth:.5,bevelEnabled:false}),u=g.attributes.uv,P0=g.attributes.position;
    for(let i=0;i<u.count;i++)u.setXY(i,P0.getX(i)+P0.getZ(i),P0.getY(i));
    k.add(flatZ(g),tone(r?BLUE:RED,y),0,k.m(0,0,-.1),50);
    // carved posts between them, with a small golden head on each
    for(let i=0;i<=n;i++){
      const x=(i-n/2)*gap;
      tilt(x,y,TZ(y)-.27,.17,PI,0,()=>{ // leaning back as the wall does
        wood(gap*.25,h,.5,0,h/2,-.1,BLUE,{in:0});
        gold(lathe([[.2,0],[.26,.15],[.14,.4],[.12,h*.35],[.24,h*.6],[.2,h*.74],[.1,h*.78],[.1,h*.82]],10),0,0,.22);
        gold(ball(.2,10),0,h*.89,.24);
        if(!small)for(const s of[-1,1])gold(ball(.16,8).scale(1,2.3,.6),s*.24,h*.66,.2,0,0,s*.5)
      })
    }
  }
  // a corner board over the ends of the side planks
  for(const e of[-1,1]){
    const L=[];
    for(let i=0;i<=12;i++){const y=mix(2.4,P.poop+1.35,i/12);L.push([e*(w(y)+.02),y,TZ(y)-.12])}
    belt(L,()=>[0,0,-1],.8,.22,TAR);
    belt(L.map(([x,y,z])=>[x+e*.3,y,z+.35]),()=>[e,0,0],.9,.16,TAR)
  }
  // two galleries you can stand on, with golden balusters
  for(const[y,out]of[[P.main-.1,2],[P.quarter-.05,1.6]]){
    const z=TZ(y),W=w(y)+.5;
    wood(W*2,.35,out+.4,0,y,z-out/2,OAK,{in:0});
    block(0,z-out/2,W*2,out+.4,y-.3,y+.2);
    belt([[-W,y+1.3,z],[-W,y+1.3,z-out],[-W+.01,y+1.3,z-out],[W-.01,y+1.3,z-out],[W,y+1.3,z-out],[W,y+1.3,z]],()=>[0,1,0],.32,.22,GOLD,{kd:52});
    belt([[-W,y-.1,z-out-.05],[W,y-.1,z-out-.05]],()=>[0,0,-1],.5,.2,GOLD,{kd:52});
    const n=Math.round(W*2/(small?1.1:.62));
    for(let i=0;i<=n;i++)gold(lathe([[.1,0],[.05,.2],[.14,.5],[.05,.85],[.1,1.15]],7),mix(-W,W,i/n),y+.17,z-out);
    for(let i=0;i<9;i++){const x=mix(-W+.6,W-.6,i/8);gold(lathe([[0,-1.1],[.14,-1],[.24,-.5],[.42,0]],8),x,y-.15,z-out*.45,.45)}
  }
  // the round towers on both corners
  for(const s of[-1,1]){
    const y0=P.main-1.6,x=s*(w(P.main+2)+.35),z=TZ(P.main+2)+1.6,n=small?20:40,first=k.A.i.length;
    const g=lathe([[0,-3.4],[.35,-2.9],[.7,-1.6],[1.75,-.2],[1.95,0],[1.95,.5]],n);
    gold(g,x,y0,z);
    for(const[a,b,c]of[[.5,2.3,BLUE],[5.4,7.1,RED],[10,10.8,BLUE]])k.add(new T.CylinderGeometry(1.8,1.8,b-a,n,1,true),c,0,k.m(x,y0+(a+b)/2,z),50);
    k.add(new T.CylinderGeometry(1.55,1.55,10.4,n,1,true),'#6a3f1c',0,k.m(x,y0+5.6,z),50); // a core, so nothing shows between the panes
    for(const y of[.5,2.3,5.4,7.1,10,10.8])gold(new T.TorusGeometry(1.84,.15,6,n),x,y0+y,z,PI/2);
    for(const[y,h]of[[2.4,3],[7.2,2.8]])for(let i=0;i<7;i++){
      const a=s*(PI/2)+(i-3)*.62-s*.35;
      if(within(x+S(a)*1.74,y0+y+h/2,z+C(a)*1.74,0))continue;
      tilt(x+S(a)*1.74,y0+y,z+C(a)*1.74,0,a,0,()=>{pane(1.02,h,0,0);gold(new T.CylinderGeometry(.09,.1,h+.1,7),.54,h/2,0)})
    }
    k.add(lathe([[1.95,0],[2,.25],[1.8,1.1],[1.1,2.1],[.4,2.7],[.22,3.2],[.3,3.5],[0,4.4]],n),GOLD,0,k.m(x,y0+10.8,z),52);
    // leave out what would stick into the cabins
    trimOff(first,(x,y,z)=>within(x,y,z,.3));
    note((X,Y,Z)=>Y>y0-1&&Y<y0+13&&Math.hypot(X-x,Z-z)<1.95&&!within(X,Y,Z,.4),x-2,x+2,z-2,z+2);
    lamps.push({x:x+s*2.2,y:y0+5,z:z-1.4,c:EMBER,s:0,reach:9,k:1})
  }
  // the crest: a sun between two curling waves
  const cy=P.poop+1.3,cz=TZ(cy)+.1;
  belt([-1,-.8,-.55,-.3,0,.3,.55,.8,1].map(t=>[t*w(cy),cy+2.4*C(t*PI/2)**1.5+.1,cz]),()=>[0,1,0],.7,.4,GOLD,{kd:52});
  {
    const s=new T.Shape;
    s.moveTo(-w(cy),-.03);
    for(let i=1;i<20;i++){const t=i/10-1;s.lineTo(t*w(cy),2.4*C(t*PI/2)**1.5)}
    s.lineTo(w(cy),-.03);
    k.add(new T.ExtrudeGeometry(s,{depth:.4,bevelEnabled:false}),BLUE,0,k.m(0,cy,cz-.2),50)
  }
  gold(ball(.85,18).scale(1,1,.35),0,cy+1.25,cz-.35);
  for(let i=0;i<14;i++){const a=i/14*TAU;gold(new T.ConeGeometry(.17,i%2?.6:.95,5),S(a)*(i%2?1.2:1.35),cy+1.25+C(a)*(i%2?1.2:1.35),cz-.3,0,0,-a)}
  for(const s of[-1,1])for(let j=0;j<3;j++)gold(new T.TorusGeometry(.55-j*.12,.12,6,18,4.6),s*(2.7+j*1.4),cy+1-.28*j,cz-.32,0,s>0?0:PI,.4);
  // three great lanterns
  for(const[x,h,q]of[[-6.2,2.2,.85],[0,4.2,1.15],[6.2,2.2,.85]]){
    const Y=cy+(x?.4:2.4),Z=cz-1.1;
    // a curled arm comes out of the crest and ends upright, in a cup right under the lantern
    const F=Y+h*.45;
    tube([[x,F-1.7*q,cz+.1],[x,F-1.75*q,cz-.45],[x,F-1.3*q,Z-.1],[x,F-.6*q,Z],[x,F-.05,Z]],.11*q);
    tube([[x,F-1.75*q,cz-.3],[x,F-2.15*q,cz-.6],[x,F-2.05*q,cz-.95],[x,F-1.75*q,cz-.85],[x,F-1.8*q,cz-.65]],.07*q);
    gold(lathe([[0,-.5],[.13,-.48],[.16,-.36],[.1,-.3],[.2,-.12],[.34,-.02],[.3,.04],[0,.05]].map(([a,b])=>[a*q,b*q]),14),x,F-.06*q,Z,0,0,0,BRASS);
    gold(lathe([[0,0],[.42,0],[.42,.1],[.2,.2],[0,.22]].map(([a,b])=>[a*q,b*q]),14),x,F-1.7*q,cz-.18,-PI/2);
    lantern(x,Y+h*.45,Z,q,{s:x?8:12,reach:x?13:20,k:x?1.5:2.4})
  }
}
const lamps=[];
// a ship's lantern: six panes, golden bars and a little roof. y is its foot
const flat=g=>{const q=g.index?g.toNonIndexed():g;q.setIndex([...Array(q.attributes.position.count).keys()]);q.computeVertexNormals();return q};
const tube=(pts,r,c=GOLD,kd=52,gl=0)=>k.add(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(q=>new T.Vector3(...q))),small?8:18,r,small?5:9),c,gl,null,kd);
function lantern(x,y,z,q=.5,o={}){
  const six=L=>flat(new T.LatheGeometry(L.map(([a,b])=>new T.Vector2(a*q,b*q)),6)),at=(a,r,h)=>[x+S(a)*r*q,y+h*q,z+C(a)*r*q];
  k.add(new T.CylinderGeometry(.6*q,.45*q,1.46*q,6,1,true),EMBER,0,k.m(x,y+.95*q,z),53);
  for(let i=0;i<6;i++){const a=i/6*TAU;pole(at(a,.46,.2),at(a,.62,1.7),.045*q,.045*q,BRASS,5,0,52)}
  // foot and roof, both closed all round and wider than the glass between them
  gold(six([[0,-.12],[.13,-.1],[.17,0],[.46,.08],[.56,.15],[.56,.24],[0,.25]]),x,y,z,0,0,0,BRASS);
  gold(six([[0,1.64],[.7,1.64],[.8,1.7],[.76,1.8],[.44,2.08],[.24,2.2],[.24,2.32],[.32,2.36],[.1,2.5],[0,2.52]]),x,y,z,0,0,0,BRASS);
  gold(ball(.13*q,8),x,y+2.58*q,z,0,0,0,BRASS);
  lamps.push({x,y:y+q,z,c:EMBER,s:o.s??3.4,reach:o.reach??11,k:o.k??1.5})
}
// the deck over a spot, seen from below
const over=(y,z)=>Math.min(...[P.gun,P.main,...z>P.f0?[P.fore]:z<P.q0?[P.quarter]:[],...z<P.p0?[P.poop]:[]].filter(h=>h>y+.5))-.33;
const hang=(x,y,z,q=.42,o)=>{pole([x,y+2.6*q+.1,z],[x,over(y+2.6*q-.4,z),z],.03,.03,IRON,5,IN,47);k.add(new T.TorusGeometry(.075,.022,5,12),IRON,IN,k.m(x,y+2.6*q+.09,z),47);lantern(x,y,z,q,o)};

/* ---------- the bow: a golden magpie with a jewel in its beak ---------- */
function bow(){
  const z0=43.6+shift(43.6,17);
  // the beak of the ship under it
  for(const s of[-1,1]){
    const lo=[hullAt(33,15,s,.1),hullAt(38,15,s,-.1),[s*1.6,16,z0+1.5],[s*.6,17.6,z0+6],[0,19.2,z0+8.6]];
    const hi=[hullAt(33,18.4,s,.1),hullAt(38,18.4,s,-.1),[s*2,18.6,z0+1.5],[s*.8,19.6,z0+6],[0,20.6,z0+8.4]];
    belt(lo,()=>[0,1,0],.5,.45,GOLD,{kd:52});
    belt(hi,()=>[0,1,0],.4,.35,GOLD,{kd:52});
    // posts from the middle of the lower rail to the upper one
    const on=(L,z)=>{const i=Math.max(1,L.findIndex(q=>q[2]>=z)),a=L[i-1],b=L[i],t=(z-a[2])/(b[2]-a[2]);return a.map((v,j)=>mix(v,b[j],t))};
    for(let i=0;i<5;i++){const z=z0+.6+i*1.25,a=on(lo,z),b=on(hi,z);a[1]+=.2;b[1]+=.15;pole(a,b,.12,.1,BLUE,6)}
  }
  // the beam that carries the bird: it starts low on the stem, lies against it, then curves out
  {
    const stem=y=>43.7+shift(44,y),L=[];
    for(const y of[7.5,9,10.5,12])L.push([0,y,stem(y)+.75]);
    L.push([0,13.4,stem(13.4)+1.05],[0,14.6,z0+1.3],[0,15.6,z0+3],[0,17.4,z0+6.4],[0,19.4,z0+9]);
    belt(L,()=>[0,-1,.2],1,.9,TAR,{taper:t=>Math.min(1,.35+t*2)});
    bar([0,14,z0],[0,17.4,z0+6.4],.6)
  }
  tilt(0,20.2,z0+9.6,-.5,0,0,()=>{
    gold(ball(1.5,22).scale(.85,.9,1.55));
    gold(ball(.85,18).scale(.95,1,1.05),0,1.25,2);
    gold(new T.ConeGeometry(.34,1.9,10),0,1.15,3.4,PI/2+.12);
    for(const s of[-1,1]){k.add(ball(.13,8),'#7dfbe8',.6,k.m(s*.62,1.5,2.5),46);
      // wings swept back, five long feathers over five short ones
      for(let r=0;r<2;r++)for(let i=0;i<(small?4:6);i++){
        const L=(r?2.6:4.4)-i*.32,a=.35+i*.2;
        tilt(s*1,.6-r*.25,.7-i*.42,0,0,0,()=>gold(ball(1,10).scale(.12,.36,L/2),s*L*.36*S(a+.5),L*.34*C(a)*.9,-L*.33,.55-i*.03,-s*(.75+i*.07),0))
      }
    }
    for(let i=-2;i<3;i++)gold(ball(1,10).scale(.24,.09,2.3),i*.32,-.35-Math.abs(i)*.06,-3.3,.12,i*.13);
    k.add(new T.OctahedronGeometry(.5),'#ff3f5e',.6,k.m(0,1,4.32,.3,.4),46); // the tip of the beak is inside it
  });
  lamps.push({x:0,y:23.2,z:z0+12.9,c:'#ff5a70',s:4,reach:12,k:1.3});
  // bowsprit
  pole([0,19.45,34],[0,33.5,68],.7,.3,OAK,14);
  bar([0,20,36],[0,33.5,68],.6);
  wood(2,1.75,.5,0,P.fore-1.15,33.85,TAR); // a heavy block under the deck holds its foot
  rope([0,33,67],[0,49,24.5],.06,1.2);
  rope([0,29,58],[0,37,24.5],.06,.8);
  tilt(0,29.8,59,0,0,.12,()=>pole([-6.5,0,0],[6.5,0,0],.22,.12,OAK,8));
  for(const s of[-1,1]){ // anchor cables, and one great anchor still hanging
    const q=hullAt(39,17.6,s,-.2);
    gold(new T.TorusGeometry(.4,.13,6,16),q[0],q[1],q[2],0,s*.9,0,BRASS);
    if(s>0){rope(q,[q[0]+1.4,9.5,q[2]+.6],.14,.2,'#4d4a44');tilt(q[0]+1.5,3.6,q[2]+.7,0,.8,.12,()=>{anchor()})}
  }
}
function anchor(){
  const c='#4a4038',o=[c,8,0,47];
  pole([0,.4,0],[0,6,0],.24,.18,...o);
  k.add(new T.TorusGeometry(.5,.1,6,16),c,0,k.m(0,6.4,0),47);
  wood(3.6,.36,.36,0,5.2,0,TAR,{ry:PI/2,in:0});
  const L=[];for(let i=0;i<=10;i++){const a=(i/10-.5)*2.2;L.push([S(a)*2.6,2.9-C(a)*2.6,0])}
  belt(L,()=>[0,0,1],.42,.4,c,{kd:47});
  for(const s of[-1,1])tilt(s*2.3,1.7,.2,0,0,-s*.8,()=>k.add(new T.ConeGeometry(.6,1.2,4),c,0,null,47))
}

/* ---------- masts, yards and rigging ---------- */
const sails=[]; // cloth, drawn by game/galleon.js so it can sway: {x,y,z,w,h,ry,sd,flag}
const MASTS=[{z:-5,h:59,tops:[33,47],yards:[[27,31],[39,23],[51,14]],r:.95},{z:24,h:51,tops:[31.5,43],yards:[[27,26],[37,19],[46.5,12]],r:.85}];
function basket(y,z,R,free){
  k.add(lathe([[.7,-1.1],[R*.8,-.15],[R,0],[R,.12],[.6,.12]],small?10:18),OAK,0,k.m(0,y,z),50);
  for(let i=0;i<(small?8:14);i++){const a=i/(small?8:14)*TAU;pole([S(a)*R*.95,y,z+C(a)*R*.95],[S(a)*R*1.06,y+1.2,z+C(a)*R*1.06],.07,.07,OAK,5)}
  k.add(new T.TorusGeometry(R*1.06,.1,6,small?14:26),GOLD,0,k.m(0,y+1.2,z,PI/2),52);
  if(!free)note((X,Y,Z)=>Y>y-.6&&Y<y+.2&&Math.hypot(X,Z-z)<R,-R,R,z-R,z+R)
}
function mast(m){
  const{z,h,tops,yards,r}=m,foot=z>16?P.main:3.2; // the front one stands in the galley, so the bunks and the cells below stay open
  // three lengths, each stepped in front of the one below, with iron bands
  const L=[[foot,tops[0]+3,r,r*.75,0],[tops[0]-1.5,tops[1]+2,r*.66,r*.5,.55],[tops[1]-1,h,r*.42,r*.16,.9]];
  for(const[a,b,p,q,f]of L){pole([0,a,z+f],[0,b,z+f],p,q,OAK,14);bar([0,a,z+f],[0,b,z+f],p)}
  if(z>16)k.add(lathe([[0,0],[1.5,0],[1.5,.26],[1.24,.36],[1.1,.7],[0,.7]],12),TAR,-.3,k.m(0,P.main,z),50); // its foot
  for(let y=P.main+2;y<tops[0];y+=3)hoop(mix(r,r*.75,(y-foot)/(tops[0]+3-foot)),.08,0,y,z,14);
  basket(tops[0],z+.2,2.3);
  basket(tops[1],z+.6,1.5);
  k.add(ball(.35,10),GOLD,0,k.m(0,h+.2,z+.9),52);
  for(const[i,[y,w]]of yards.entries()){
    const t=[.05,-.1,.13][i]*(z>0?-1:1),ry=[.1,-.12,.2][i],f=z+[1.1,1.3,1.35][i];
    (m.on||=[])[i]=x=>[x*C(ry),y+x*S(t),f-x*S(ry)]; // a spot on this yard
    tilt(0,y,f,0,ry,t,()=>{
      for(const s of[-1,1])pole([0,0,0],[s*w/2,0,0],.34-.07*i,.13,OAK,9);
      if(!small)for(let x=-w/2+1;x<w/2;x+=1.7)k.add(new T.TorusGeometry(.3-.05*i,.05,4,8),ROPE,0,k.m(x,0,0,0,PI/2),47)
    });
    const c=C(ry),s=S(ry);
    bar([-w/2*c,y-w/2*S(t),f+w/2*s],[w/2*c,y+w/2*S(t),f-w/2*s],.3);
    sails.push({x:0,y:y-.3,z:f+.12,w:w*.86,h:Math.min([9.6,8.6,6][i],y-(z>16?P.fore:P.main)-2.7),ry,rz:t,sd:z+i*7,bad:[.5,.36,.25][i]});
    for(const e of[-1,1]){
      // to the front of the mast, never past its top
      const Y=Math.min(y+5.5,h-.9);
      rope([e*w/2*c,y+e*w/2*S(t),f-e*w/2*s],[0,Y,z+(i==2?1.05:i?.95:1.1)],.04)
    }
  }
  // shrouds with rungs, from the ship's side to each basket
  for(const s of[-1,1]){
    const n=small?4:6,y0=z>16?P.fore+1:sheer(z)-.1,A=[...Array(n)].map((_,i)=>{const Z=z-(z>16?3.2:4.4)+i*1.5;return[s*(half(Z,y0)+(z>16?.7:1.2)),y0,Z+shift(Z,y0)]}),top=[s*1.9,tops[0]-.2,z];
    A.forEach((a,i)=>{if(!(s<0&&z>0&&i==2))rope(a,[top[0],top[1],top[2]+(i-n/2)*.2],.055)});
    for(let y=1;y<(tops[0]-y0)-1.4;y+=small?1.6:.95){
      const t=y/(tops[0]-y0);
      if(hash(y+z,s)<.16)continue;
      const e=i=>[mix(A[i][0],top[0],t),mix(A[i][1],top[1],t),mix(A[i][2],top[2]+(i-n/2)*.2,t)];
      rope(e(0),e(n-1),.03,.05)
    }
    for(let i=0;i<3;i++)rope([s*2.1,tops[0]+.2,z-1+i],[s*1.2,tops[1]-.3,z+.3+i*.2],.04)
  }
}
function rigging(){
  for(const m of MASTS)mast(m);
  sails.push({flag:1,x:0,y:58,z:-4,w:8.2,h:5.1,ry:-.5,rz:0,sd:3});
  rope([0,33,24],[0,46,-4.4],.07,1.4);
  rope([0,20,P.f0+.4],[0,33,-5],.08,.8);
  rope([0,44,24.6],[0,58,-4.2],.05,1.8);
  // the third mast snapped. Its top leans on the rail on the open side (js/flotsam.js). It starts on the poop, to keep the cabins below open
  pole([0,P.poop-.2,-33],[.3,37.5,-33],.72,.6,OAK,12);
  bar([0,P.poop-.2,-33],[.3,37.5,-33],.7);
  for(let i=0;i<9;i++){const a=i/9*TAU;tilt(.3+S(a)*.4,37.5,-33+C(a)*.4,C(a)*.2,0,-S(a)*.2,()=>k.add(new T.ConeGeometry(.16,1+hash(i,4)*1.6,4),PALE,0,k.m(0,.5,0),50))}
  basket(33,-33,1.7);
  // the ropes that turn the yards: from their ends down to pins on the rail. None hangs loose over the deck (Tyler, Jan 1 2027)
  for(const m of MASTS)for(let j=0;j<(small?1:2);j++)for(const s of[-1,1]){
    const a=m.on[j](s*m.yards[j][1]*(j?.46:.36)),z=m.z+(m.z>16?[-7.5,-9][j]:[-10.5,-7.6][j]),h=m.z>16?sheer(z):top(z),q=hullAt(z,h,s,.2);
    if(!j&&s<0&&m.z<16)continue; // torn off on this side
    const y=h+.34;
    rope(a,[q[0],y,q[2]],.045,.5);
    pole([q[0],h-.12,q[2]],[q[0],h+.62,q[2]],.05,.065,PALE,7);
    for(let i=0;i<3;i++)k.add(new T.TorusGeometry(.1,.04,5,10),ROPE,0,k.m(q[0],y-.08+i*.07,q[2],PI/2,i*.3),47)
  }
}

/* ---------- things on board ---------- */
const BIN={in:IN};
// an iron band round something turned, with the same corners as the wood, or it dips in and out of it
// a rope you see from close by: three strands that wind round each other, along a line of points. Plain on a phone
const cable=(pts,r,turn=r*6.5,c='#b0935f')=>{
  const way=new T.CatmullRomCurve3(pts.map(q=>new T.Vector3(...q)));
  way.arcLengthDivisions=pts.length*12;
  const L=way.getLength();
  if(small)return k.add(new T.TubeGeometry(way,Math.round(L*5),r,5),c,0,null,47);
  const n=Math.max(8,Math.round(L/turn*7)),m=6,q=new T.Vector3,t=new T.Vector3,v=new T.Vector3,e=new T.Vector3,up=new T.Vector3(.02,1,.03),mid=[],p=[],nn=[],u=[],ix=[];
  for(let i=0;i<=n;i++){
    way.getPointAt(i/n,q);
    way.getTangentAt(i/n,t);
    if(!i)v.crossVectors(t,up);
    v.addScaledVector(t,-v.dot(t)).normalize(); // carried along, so the strands never jump
    e.crossVectors(t,v);
    mid.push([q.clone(),v.clone(),e.clone()])
  }
  for(let s=0;s<3;s++){
    const b=p.length/3;
    mid.forEach(([q,v,e],i)=>{
      const a=i/n*L/turn*TAU+s/3*TAU;
      for(let j=0;j<=m;j++){
        const w=a+j/m*TAU,X=C(w),Y=S(w),x=C(a)*r*.52+X*r*.54,y=S(a)*r*.52+Y*r*.54;
        p.push(q.x+v.x*x+e.x*y,q.y+v.y*x+e.y*y,q.z+v.z*x+e.z*y);
        nn.push(v.x*X+e.x*Y,v.y*X+e.y*Y,v.z*X+e.z*Y);
        u.push(i/n*L,j/m*r*3)
      }
    });
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=b+i*(m+1)+j,d=a+m+1;ix.push(a,a+1,d,a+1,d+1,d)}
  }
  return k.add(geom(p,u,ix,nn),c,0,null,47)
};
// a coil of rope as a sailor lays it down: round and round, never quite even, two ties, and the end left on the deck
function coil(x,y,z,R=.66,turns=5,ry=0){
  const r=.072,L=[],up=r*1.8;
  tilt(x,y,z,0,ry,0,()=>{
    for(let i=0;i<turns*12;i++){
      const a=i/12*TAU,f=Math.floor(i/12),w=R+(hash(f*7+1,x)-.5)*.07+.02*S(a*2+f);
      L.push([S(a)*w,r+i/12*up,C(a)*w])
    }
    const h=r+turns*up;
    L.push([.34,h*.97,R*1.04],[.74,h*.72,R*.92],[1,h*.32,R*.62],[1.1,r,.08],[1.12,r,-.3],[1.32,r,-.58],[1.72,r,-.62]);
    cable(L,r);
    for(const a of[2.2,4.4]){
      const X=S(a),Z=C(a),at=(d,y)=>[X*(R+d),y,Z*(R+d)],o=r+.045,T=h-up*(1-a/TAU)+r+.03;
      for(const d of[-.035,.035]){
        const q=([x,y,z])=>[x+Z*d,y,z-X*d];
        cable([at(o,.02),at(o,T*.5),at(o*.9,T-.05),at(.03,T+.02),at(-.03,T+.02),at(-o*.9,T-.05),at(-o,T*.5),at(-o,.02)].map(q),.022,.16,'#7d6540')
      }
    }
  })
}
const hoop=(r,q,x,y,z,n,i=0)=>k.add(new T.TorusGeometry(r,q,4,n),IRON,i,k.m(x,y,z,PI/2,0,PI/2),47);
function barrel(x,y,z,q=1,o={}){
  const g=lathe([[0,0],[.42,0],[.54,.35],[.58,.65],[.54,.95],[.42,1.3],[.4,1.24],[0,1.24]].map(([a,b])=>[a*q,b*q]),14),u=g.attributes.uv;
  for(let i=0;i<u.count;i++)u.setXY(i,u.getY(i)*1.3*q,u.getX(i)*3.7*q);
  tilt(x,y,z,o.rx||0,o.ry||hash(x,z)*6,o.rz||0,()=>{
    k.add(g,tone(o.c||OAK,x*7+z),o.in??IN,null,50);
    for(const h of[.2,.45,.86,1.12])hoop(mix(.42,.58,1-Math.abs(h-.65)/.65*(h<.36||h>.94?1:.75))*q,.035*q,0,h*q,0,14,o.in??IN)
  })
}
function crate(x,y,z,q,ry=0,o={}){
  tilt(x,y,z,o.rx||0,ry,o.rz||0,()=>{
    wood(q,q,q,0,q/2,0,PALE,o);
    for(const a of[-1,1]){for(const e of[-1,1]){wood(.13,q+.04,.13,a*q*.47,q/2,e*q*.47,TAR,o);wood(q*.94,.13,.06,0,q*(.5+a*.44),e*(q*.47+.06),TAR,o)}}
  })
}
function heap(x,y,z,R,h,sx=1,sz=1,ry=0,sand,tidy){ // a hill of coins. sand: where it lies beside the ship, as [x,z]. tidy: no loose coins round it
  const n=small?18:34,m=small?8:14,p=[],u=[],ix=[];
  // how much higher the ground is there than under the middle
  const low=(X,Z)=>sand?bed(sand[0]+x+X,sand[1]+z+Z)-bed(sand[0],sand[1]):0;
  // in the hold it stops short of the broken edge of the deck and of the sides of the ship. The ends of its rays, and the smallest of a few neighbors
  const N=72,out=[...Array(N)].map((_,i)=>{
    const a=i/N*TAU;
    let r=R*(1+.13*S(a*3+x)+.08*S(a*7+z));
    if(sand||Math.abs(y-P.hold)>1)return r;
    const bad=q=>{const X=x+S(a)*q*sx,Z=z+C(a)*q*sz;return torn('hold',X+.45,Z)||torn('hold',X+.45,Z+.5)||torn('hold',X+.45,Z-.5)||Math.abs(X)>half(Z,P.hold)-.45};
    for(let q=.4;q<r;q+=.1)if(bad(q))return q-.1;
    return r
  });
  const reach=a=>{
    const q=((a/TAU%1)+1)%1*N,i=Math.floor(q),e=j=>Math.min(out[(j+N-1)%N],out[j%N],out[(j+1)%N]);
    return mix(e(i),e(i+1),q-i)
  };
  const at=(a,t)=>{
    const r=reach(a)*t,X=S(a)*r*sx,Z=C(a)*r*sz;
    return[X,h*Math.pow(C(t*PI/2),1.35)+(n3(X*1.1+x,3,Z*1.1)-.5)*.5*(1-t)-.1*t+low(X,Z)*t,Z]
  };
  for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){const q=at(i/n*TAU,j/m);p.push(...q);u.push(q[0],q[2])}
  for(let j=0;j<m;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i,b=a+n+1;ix.push(a,b,a+1,a+1,b,b+1)}
  k.add(geom(p,u,ix),GOLD,sand||tidy?0:-.35,k.m(x,y,z,0,ry),51);
  // loose coins round the foot, and richer things on top
  const floor=sand?0:[P.hold,P.gun,P.main].reduce((a,b)=>Math.abs(b-y)<Math.abs(a-y)?b:a);
  for(let i=0;i<(tidy?0:small?14:46);i++){
    const a=hash(i,x)*TAU,r=(sand?R:reach(a))*(.92+hash(i,z)*.5),X=S(a)*r*sx,Z=C(a)*r*sz;
    if(!sand&&(Math.abs(x+X)>half(z+Z,floor)-.5||floor==P.hold&&torn('hold',x+X+.3,z+Z)))continue;
    tilt(x,(sand?0:floor)+low(X,Z)+.02,z,0,ry,0,()=>k.add(new T.CylinderGeometry(.11,.11,.03,9),GOLD,0,k.m(X,hash(i,1)*.03,Z,hash(i,2)*.3,0,hash(i,3)*.3),52))
  }
  const G=['#ff3f5e','#4ff08a','#5fb0ff','#ffd24a','#c46bff'];
  for(let i=0;i<(small?6:18);i++){
    const a=hash(i,x+5)*TAU,[X,Y,Z]=at(a,.15+hash(i,z+5)*.62),q=i%6;
    tilt(x,y,z,0,ry,0,()=>{
      if(q<3)k.add(new T.OctahedronGeometry(.13+hash(i,8)*.12),G[i%5],.5,k.m(X,Y+.08,Z,i,a),46);
      else if(q==3)goblet(X,Y-.03,Z,.8,.3);
      else if(q==4)crown(X,Y+.06,Z,.34,a);
      else gold(new T.TorusGeometry(.3,.05,6,18),X,Y+.1,Z,1.2,a)
    })
  }
}
const goblet=(x,y,z,q=.5,rz=0)=>gold(lathe([[0,0],[.28,0],[.26,.05],[.06,.12],[.05,.4],[.16,.52],[.28,.7],[.27,1],[.23,1],[.22,.72],[0,.6]].map(([a,b])=>[a*q,b*q]),12),x,y,z,0,0,rz);
function crown(x,y,z,r,ry=0){
  tilt(x,y,z,.3,ry,.2,()=>{
    gold(new T.CylinderGeometry(r,r*.94,r*.5,14,1,true));
    gold(new T.CylinderGeometry(r*.93,r*.88,r*.5,14,1,true).scale(-1,1,1));
    gold(new T.RingGeometry(r*.92,r,14),0,r*.25,0,-PI/2);
    gold(new T.RingGeometry(r*.87,r*.94,14),0,-r*.25,0,PI/2);
    for(let i=0;i<7;i++){const a=i/7*TAU;gold(new T.ConeGeometry(r*.16,r*.6,4),S(a)*r,r*.5,C(a)*r);k.add(ball(r*.11,6),i%2?'#ff3f5e':'#5fb0ff',.5,k.m(S(a)*r,r*.86,C(a)*r),46)}
  })
}
/* a chest: boards with an iron-bound frame, a hollow rounded lid on hinges, a lock, and handles. full: the lid stands open on treasure */
function chest(x,y,z,ry,q=1,full=1,o={}){
  const W=1.7,H=.78,D=1.06,t=.09,gl=o.in??IN,RED2='#7a4a2a';
  const G=(g,c,kd,m)=>k.add(g.scale(q,q,q),c,gl,m,kd),bx=(w,h,d,X,Y,Z,c=RED2,rx=0)=>wood(w*q,h*q,d*q,X*q,Y*q,Z*q,c,{in:gl,rx});
  const metal=(w,h,d,X,Y,Z)=>k.add(new T.BoxGeometry(w*q,h*q,d*q),BRASS,gl,k.m(X*q,Y*q,Z*q),52);
  // a curved strip from r0 to r1, l long: what the lid is made of
  const arc=(r0,r1,l)=>{
    const n=small?8:16,a=new T.Shape;
    for(let i=0;i<=n;i++){const e=PI*i/n;i?a.lineTo(C(e)*r1,S(e)*r1*.84):a.moveTo(r1,0)}
    for(let i=n;i>=0;i--){const e=PI*i/n;a.lineTo(C(e)*r0,S(e)*r0*.84)}
    const g=new T.ExtrudeGeometry(a,{depth:l,bevelEnabled:false}),P0=g.attributes.position,u=g.attributes.uv;
    for(let i=0;i<P0.count;i++)u.setXY(i,P0.getZ(i),Math.atan2(P0.getY(i)/.84,P0.getX(i))*.55);
    return flat(g.translate(0,0,-l/2).rotateY(PI/2))
  };
  tilt(x,y,z,o.rx||0,ry,o.rz||0,()=>{
    // four sides and a bottom
    for(const s of[-1,1]){
      for(let i=0;i<2;i++)bx(W,H/2-.015,t,0,.06+H/4+i*H/2,s*(D-t)/2,i?'#80502f':'#6f4226');
      for(let i=0;i<2;i++)bx(t,H/2-.015,D-t*2,s*(W-t)/2,.06+H/4+i*H/2,0,i?'#754729':'#7d4d2c')
    }
    bx(W+.1,.1,D+.1,0,.05,0,'#4d3020');
    // straps, corner irons and a rim
    for(const X of[-.52,.52])for(const s of[-1,1]){metal(.13,H,.03,X,.06+H/2,s*(D/2+.012));if(!small)for(const Y of[.2,.68])gold(ball(.032*q,6),X*q,Y*q,s*(D/2+.03)*q,0,0,0,GOLD,gl)}
    for(const X of[-1,1])for(const s of[-1,1]){metal(.16,H+.02,.03,X*(W/2-.07),.06+H/2,s*(D/2+.012));metal(.03,H+.02,.16,X*(W/2+.012),.06+H/2,s*(D/2-.07))}
    for(const s of[-1,1]){
      metal(W+.05,.07,.05,0,H+.045,s*(D/2));
      metal(.05,.066,D+.05,s*(W/2),H+.045,0);
      // a ring to carry it by
      G(new T.TorusGeometry(.15,.028,6,14,PI),IRON,47,k.m((W/2+.05)*q*s,.5*q,0,0,PI/2,PI));
      for(const e of[-1,1])metal(.06,.09,.09,s*(W/2+.03),.5,e*.15)
    }
    // the lid turns about the back edge
    tilt(0,(H+.07)*q,-D/2*q,full?-1.15:0,0,0,()=>tilt(0,0,D/2*q,0,0,0,()=>{
      G(arc(.45,.53,W),'#7a4a2a',50,null);
      for(const s of[-1,1])G(arc(0,.5,.06),'#6a3f24',50,k.m(s*(W/2-.05)*q,0,0));
      for(const X of[-.52,.52])G(arc(.5,.565,.13),BRASS,52,k.m(X*q,0,0));
      for(const s of[-1,1])G(arc(.42,.56,.09),BRASS,52,k.m(s*(W/2-.01)*q,0,0));
      for(const s of[-1,1])metal(W+.06,.07,.06,0,.02,s*(D/2));
      metal(.2,.26,.05,0,.02,D/2+.04)
    }));
    // the lock
    metal(.3,.34,.05,0,.62,D/2+.03);
    G(new T.CylinderGeometry(.035,.035,.03,8),'#15110d',47,k.m(0,.65*q,(D/2+.06)*q,PI/2));
    metal(.028,.09,.03,0,.59,D/2+.046);
    if(!full)return;
    // coins up to the rim, heaped in the middle, and richer things on top
    const nx=small?8:16,nz=small?6:10,a=W/2-t,b=D/2-t,p=[],u=[],ix=[],top=(X,Z)=>H-.1+.3*(1-(X/a)**2)*(1-(Z/b)**2)+(n3(X*3+x,2,Z*3+z)-.5)*.14;
    for(let i=0;i<=nx;i++)for(let j=0;j<=nz;j++){const X=(i/nx*2-1)*a,Z=(j/nz*2-1)*b;p.push(X*q,top(X,Z)*q,Z*q);u.push(X*1.7,Z*1.7)}
    for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const e=i*(nz+1)+j,f=e+nz+1;ix.push(e,e+1,f,f,e+1,f+1)}
    k.add(geom(p,u,ix),GOLD,gl*.5,null,51);
    for(let i=0;i<(small?4:14);i++){
      const X=(hash(i,x)-.5)*1.4*a,Z=(hash(i,z+2)-.5)*1.4*b;
      k.add(new T.CylinderGeometry(.075*q,.075*q,.02*q,10),GOLD,gl*.5,k.m(X*q,(top(X,Z)+.035)*q,Z*q,hash(i,3)*1.1-.5,0,hash(i,4)*1.1-.5),52)
    }
    const J=['#ff3f5e','#4ff08a','#5fb0ff','#c46bff'];
    for(let i=0;i<5;i++){
      const X=(hash(i,z)-.5)*1.3*a,Z=(hash(i,x+7)-.5)*1.3*b;
      k.add(new T.OctahedronGeometry((.06+hash(i,5)*.05)*q),J[(i+Math.floor(hash(x,z)*4))%4],.5,k.m(X*q,(top(X,Z)+.06)*q,Z*q,i,i*2),46)
    }
    goblet(-.42*q,(top(-.42,.1)-.03)*q,.1*q,.42*q,.55);
    // a string of pearls over the front edge
    if(!small)for(let i=0;i<13;i++){const e=i/12;k.add(ball(.032*q,7),'#f4ead8',0,k.m((.12+.42*e)*q,(H+.12-.42*S(e*PI)*(1))*q,(D/2+.075)*q),47)}
  });
  if(!o.free)block(x,z,1.6*q,1*q,y,y+q,ry)
}
function cannon(x,y,z,ry,rich){
  tilt(x,y,z,0,ry,0,()=>{ // the mouth points along +z
    const g=lathe([[0,-1.75],[.12,-1.7],[.16,-1.6],[.1,-1.5],[.3,-1.42],[.44,-1.35],[.44,-1.2],[.4,-1.15],[.37,-.3],[.4,-.25],[.4,-.15],[.34,-.1],[.27,1.5],[.36,1.62],[.38,1.74],[.3,1.8],[.17,1.8],[.16,1.2],[0,1.2]],small?10:18);
    g.rotateX(PI/2);
    k.add(g,rich?BRASS:IRON,-.4,k.m(0,1.12,.35),rich?52:47);
    for(const s of[-1,1]){wood(.2,.75,2.5,s*.46,.68,-.2,RED);for(const e of[-1,1])k.add(new T.CylinderGeometry(.32,.32,.2,small?12:20),TAR,IN,k.m(s*.68,.32,e*.8-.2,0,0,PI/2),50)}
    wood(.9,.2,2.2,0,.5,-.2,OAK)
  });
  block(x,z,1.3,3.2,y,y+1.5,ry)
}
function table(x,y,z,w,d,ry=0,h=1.15){
  tilt(x,y,z,0,ry,0,()=>{
    wood(w,.14,d,0,h,0,PALE);
    for(const a of[-1,1])for(const b of[-1,1])k.add(lathe([[.1,0],[.16,.1],[.09,.35],[.17,.6],[.08,.85],[.14,h]],8),OAK,IN,k.m(a*(w/2-.3),0,b*(d/2-.25)),50);
    wood(w-.6,.12,.16,0,.3,0,OAK);
    for(const a of[-1,1])wood(.16,.14,d-.5,a*(w/2-.3),.3,0,OAK)
  });
  block(x,z,w,d,y,y+h+.1,ry)
}
const stool=(x,y,z,ry=0,rz=0)=>tilt(x,y,z,0,ry,rz,()=>{
  k.add(new T.CylinderGeometry(.42,.4,.12,12),PALE,IN,k.m(0,.66,0),50);
  for(let i=0;i<3;i++){const a=i/3*TAU;pole([S(a)*.25,.62,C(a)*.25],[S(a)*.4,0,C(a)*.4],.06,.06,OAK,5,IN)}
});
function chair(x,y,z,ry,q=1,c=RED){
  tilt(x,y,z,0,ry,0,()=>{ // looks along +z
    k.add(ball(1,14).scale(.55*q,.16*q,.5*q),c,IN,k.m(0,.72*q,0),47);
    wood(1.15*q,.16,1.05*q,0,.6*q,0,OAK);
    wood(1.15*q,1.5*q,.14,0,1.5*q,-.48*q,OAK,{rx:-.1});
    k.add(ball(1,14).scale(.44*q,.6*q,.1),c,IN,k.m(0,1.5*q,-.38*q,-.1),47);
    for(const s of[-1,1]){
      pole([s*.52*q,0,.45*q],[s*.52*q,1.05*q,.45*q],.07,.07,GOLD,7,IN,52);
      pole([s*.52*q,1.05*q,-.45*q],[s*.52*q,1.05*q,.5*q],.09,.09,GOLD,7,IN,52);
      wood(.12,.6*q,.12,s*.5*q,.3*q,-.45*q,OAK);
      gold(ball(.13*q,8),s*.55*q,2.35*q,-.56*q)
    }
  })
}
const COVER=['#7a2e2a','#1f4f63','#8a6a2a','#3f5a3a','#5a3a5e','#a08a62'];
function shelf(x,y,z,ry,w=3,h=3,what='books',free){
  tilt(x,y,z,0,ry,0,()=>{ // looks along +z
    wood(w,h,.08,0,h/2,-.3,TAR);
    for(const s of[-1,1])wood(.12,h,.65,s*w/2,h/2,0,OAK);
    const n=Math.round(h/.85);
    for(let j=0;j<=n;j++){
      const Y=j*h/n;
      wood(w,.09,.6,0,Y,0,OAK);
      if(j==n)continue;
      let X=-w/2+.2;
      for(let i=0;X<w/2-.25;i++){
        const r=hash(i+x*3,j+z);
        if(what=='books'){const t=.09+r*.09,H=.42+r*.22;if(r>.12)wood(t,H,r>.9?.47:.42,X+t/2,Y+.05+H/2,0,COVER[(i*7+j)%6],{rz:r>.9?.22:0});X+=t+.015}
        else if(what=='bottles'){
          const c=['#2f6b4a','#7a4a22','#2c5a78'][i%3];
          k.add(lathe([[0,0],[.14,0],[.15,.05],[.15,.3],[.05,.42],[.05,.56],[.07,.58],[0,.58]],9),c,-.35,k.m(X+.12,Y+.05,(r-.5)*.2),46);
          X+=.36
        }
        else{k.add(lathe([[0,0],[.16,0],[.24,.2],[.2,.38],[.13,.44],[.16,.5],[0,.5]],10),['#b5764a','#7fa3a0','#c9b182'][i%3],IN,k.m(X+.22,Y+.05,0),47);X+=.52}
      }
    }
  });
  if(!free)block(x,z,w,.7,y,y+h,ry)
}
/* a made-up bed, its head at -z: a mattress, a sheet, a wool blanket that hangs over the sides in folds with the sheet turned back
   over its edge, and plump pillows. y is the top of the frame */
function bedding(w,l,y,c,inn,pillows=1,x=0){
  const big=w>2,h=big?.34:.17,r=big?.13:.07,X=w/2,Z=l/2,id=hash(w*9+l,y+x);
  // a cloth over the mattress. a and b run along the cloth, and it bends down where the mattress ends
  const bend=(d,e)=>{const q=Math.abs(d)-(e-r),s=Math.sign(d);return q<=0?[d,0]:q<r*1.57?[s*(e-r+r*S(q/r)),r*(1-C(q/r))]:[s*e,r+q-r*1.57]};
  const cloth=(z0,z1,drop,off,col,puff)=>{
    const nx=small?12:30,nz=Math.max(3,Math.round((z1-z0)*(small?4:12)/(big?1:.8))),p=[],u=[],ix=[],A=X+drop;
    for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){
      const a=(i/nx*2-1)*A,b=mix(z0,z1,j/nz),[px,dx]=bend(a,X),[pz,dz]=b>0?bend(b,Z):[b,0],d=Math.max(dx,dz),t=Math.min(1,d/(h+.06));
      const fold=t*(.022*S(b*11+id*9)+.014*S(b*23+a))*(dx>=dz?1:0),foot=t*.02*S(a*10+id*5)*(dz>dx?1:0);
      const soft=(1-t)*((n3(a*1.7+id*40,2,b*1.7)-.5)*.15+(n3(a*5,id*30,b*5)-.5)*.045)*(big?1:.55);
      p.push(px+Math.sign(a)*(off+fold*1.3+t*.015),y+h+off+puff*(1-t)+soft*(1-t)-Math.min(d,h-.012),pz+(dz?off+foot*1.3:0));
      u.push(a,b)
    }
    for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const q=j*(nx+1)+i,d=q+nx+1;ix.push(q,d,q+1,q+1,d,d+1)}
    k.add(geom(p,u,ix),col,inn,k.m(x,0,0),47)
  };
  cloth(-Z+.02,-Z*.3,h-r*1.57+r,.004,LINEN,0);
  k.add(new T.BoxGeometry(w-.02,h-.04,l-.02),LINEN,inn,k.m(x,y+(h-.04)/2,0),47);
  cloth(-Z*.42,Z+h-.02,h-r*1.57+r,big?.035:.02,c,big?.05:.025);
  cloth(-Z*.52,-Z*.36,h-r*1.57+r,big?.055:.032,LINEN,big?.055:.028);
  for(let i=0;i<pillows;i++){
    const g=ball(1,24),q=g.attributes.position,pw=(w/pillows-.16)/2,pd=big?.34:.17,ph=big?.17:.085;
    for(let n=0;n<q.count;n++){
      const e=v=>Math.sign(v)*Math.pow(Math.abs(v),.5),a=q.getX(n),b=q.getY(n),d=q.getZ(n),R=Math.hypot(a,d)||1,m=Math.max(Math.abs(a),Math.abs(d))/R||1,f=R/Math.max(.72,m);
      q.setXYZ(n,a*f*pw*(1-.07*(1-e(a)**2)),b*ph*(1-.18*Math.exp(-(a*a+d*d)*5)*(b>0?1:0))+.01*S(a*9+d*7),d*f*pd)
    }
    g.computeVertexNormals();
    const X0=(i-(pillows-1)/2)*w/pillows;
    k.add(g,LINEN,inn,k.m(x+X0,y+h+ph*.72,-Z+pd+.1,-.2,(hash(i*3.1,id)-.5)*.25),47)
  }
}
function bunk(x,y,z,ry,c){
  tilt(x,y,z,0,ry,0,()=>{
    for(const h of[.45,2.05]){wood(1.25,.14,2.7,0,h,0,PALE);bedding(1.02,2.5,h+.07,c,IN,1,-.03);wood(.1,.34,2.7,.62,h+.12,0,OAK)}
    for(const a of[-1,1])for(const b of[-1,1])wood(.14,3.1,.14,a*.62,1.55,b*1.35,TAR)
  });
  block(x,z,1.4,2.8,y,y+2.4,ry)
}
function hammock(x,y,z,L,c,ry=0){ // its ropes go up to the deck above
  const n=small?10:22,m=small?6:12,H=L/2-.42,id=hash(x*3,z),deep=.62+.14*id,p=[],u=[],ix=[];
  // canvas that hangs: a deep trough in the middle, gathered into folds at both ends
  const at=(t,q,o=0)=>{
    const e=1-t*t,w=mix(.2,.62,Math.pow(e,.55)),a=q*mix(.5,1.28,Math.pow(e,.6));
    const fold=.035*C(q*13+id*6)*(1-e*.82)+.012*S(q*7+t*5);
    return[S(a)*w*.9,-deep*Math.pow(e,.9)+(1-C(a))*w*.95+fold+o*C(a)+.03*S(t*4+id*9)*q,t*H+.05*q*q*t]
  };
  for(const f of[0,1]){
    const b=p.length/3;
    for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){const t=i/n*2-1,q=j/m*2-1;p.push(...at(t,q,f?.025:0));u.push(t*H,q*.6)}
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=b+i*(m+1)+j,d=a+m+1;f?ix.push(a,d,a+1,a+1,d,d+1):ix.push(a,a+1,d,a+1,d+1,d)}
  }
  tilt(x,y,z,0,ry,0,()=>{
    k.add(geom(p,u,ix),c,-.34,null,47);
    for(const q of[-1,1]){ // a seam with a rope in it along both edges
      const E=[];
      for(let i=0;i<=8;i++)E.push(at(i/4-1,q,.01));
      tube(E,.021,ROPE,47,-.3)
    }
    const up=over(y,z)-y;
    for(const s of[-1,1]){
      // strings from the end of the canvas to an iron ring, and one rope from there to the deck
      const r=[0,.34,s*(L/2+.02)],N=small?3:7;
      for(let i=0;i<N;i++)pole(at(s,i/(N-1)*2-1,.01),r,.011,.011,ROPE,4,-.3,47);
      k.add(new T.TorusGeometry(.055,.014,5,12),IRON,-.3,k.m(r[0],r[1]+.03,r[2],0,PI/2),47);
      rope([r[0],r[1]+.06,r[2]],[0,up,s*(L/2+.45)],.03)
    }
    if(id<.5){ // somebody's pillow and blanket
      const P0=at(.52,0),B=at(-.18,0),c2=['#7a2e2a','#1f4f63','#6b5a33'][Math.floor(id*6)%3];
      k.add(ball(1,small?8:12).scale(.27,.1,.19),LINEN,-.3,k.m(P0[0],P0[1]+.12,P0[2],-.35),47);
      k.add(ball(1,small?8:14).scale(.37,.13,.62),c2,-.32,k.m(B[0],B[1]+.13,B[2],.1),47)
    }
  })
}
function sword(x,y,z,rx,ry,rz){
  tilt(x,y,z,rx,ry,rz,()=>{
    const L=[];
    for(let i=0;i<=8;i++)L.push([.22*(i/8)**2,.25+i*.2,0]);
    belt(L,()=>[0,0,1],.14,.035,'#9fb0b4',{kd:47,in:-.3,taper:t=>1-.7*t**3});
    gold(new T.TorusGeometry(.16,.035,5,12),0,.1,0,0,0,0,GOLD,-.3);
    pole([0,-.12,0],[0,.24,0],.04,.04,TAR,6,IN)
  })
}
const candle=(x,y,z,q=1)=>{
  gold(lathe([[0,0],[.2,0],[.18,.05],[.04,.1],[.04,.34],[.14,.4],[.12,.44],[0,.44]].map(([a,b])=>[a*q,b*q]),10),x,y,z);
  k.add(new T.CylinderGeometry(.05*q,.05*q,.3*q,8),'#f2e6c8',0,k.m(x,y+.58*q,z),47);
  k.sp(.055*q,x,y+.8*q,z,'#ffd27a',1,1,1.7,1,8)
};

/* ---- the rooms ---- */
const top3=y=>y-.8; // where a hanging lamp goes, under the deck above
function hold(){
  const y=P.hold;
  wall(-22,y,P.gun-.3,[[-1.6,1.6,3.6]]);
  wall(17,y,P.gun-.3,[[-1.6,1.6,3.6]]);
  // the great heap, spilling out through the hole
  heap(4.3,y-.1,-2.3,5.3,3.2,1,1.15); // clear of the foot of the stairs
  heap(-5.2,y-.1,-8,3.4,1.7);
  heap(-4.4,y-.1,11.5,3,1.5);
  onSand(20,3,0,0,0,()=>heap(0,-.05,0,5.6,1.35,1,1.5,0,[20,3]));
  onSand(26.5,-7,0,0,0,()=>heap(0,-.05,0,2.1,.6,1,1,0,[26.5,-7]));
  onSand(24,13,.1,.6,.12,()=>chest(0,0,0,0,1.25,1,{in:0,free:1}));
  onSand(18.5,-12,0,-.5,.35,()=>chest(0,.1,0,0,1.1,1,{in:0,free:1}));
  onSand(30,2.5,.4,2,1.2,()=>barrel(0,.4,0,1.1,{in:0}));
  chest(-6.2,y,2.4,1.2,1.3);chest(-5.6,y,-3.5,1.9,1.15);chest(-1.8,y,-13.5,.3,1.3);chest(1.6,y,13.8,2.8,1.2);
  chest(5.5,y+1.85,-4.9,-.9,1.1,1,{rx:.14,free:1});
  for(const[x,z,q,a]of[[-6.4,-16.5,1.7,.2],[-4.4,-17.6,1.4,.7],[-6.2,-19.4,1.9,0],[5.6,-18.5,1.8,.4],[6.6,-15.6,1.3,1]]){crate(x,y,z,q,a);block(x,z,q,q,y,y+q,a)}
  crate(-6.3,y+1.9,-19.3,1.3,.5);
  for(const[x,z]of[[-6.8,6.4],[-7.4,7.8],[-6,8.2],[4.6,14.6],[5.8,13.4],[4.4,-14.4]]){barrel(x,y,z,1.25);block(x,z,1.2,1.2,y,y+1.6)}
  tilt(-1.5,y,8.6,0,.6,0,()=>{
    gold(lathe([[0,0],[.7,0],[.72,.2],[.3,.35],[.3,.6],[0,.6]],14));
    gold(ball(.6,14).scale(1,1.2,.8),0,1.3,0);
    gold(ball(.36,12),0,2.2,0);
    for(const s of[-1,1])gold(ball(1,10).scale(.15,.75,.35),s*.62,1.5,-.15,0,0,s*.4)
  }); // a golden bird
  stairs(0,9-(P.gun-y)*RUN/2,y,P.gun,1,2.4,IN,2);
  hang(-3,top3(P.gun)-1,-6,.42,{reach:13});hang(-3,top3(P.gun)-1,12.5,.42,{reach:12});
  lamps.push({x:4.3,y:y+4.3,z:-2,c:'#ffc35a',s:0,reach:13,k:1.5})
}
function vault(){ // behind the hold, toward the stern: what the crew never got to spend
  const y=P.hold;
  wall(-37.6,y,P.gun-.3);
  for(let x=-1.45;x<1.6;x+=.36)if(Math.abs(x)>.55)pole([x,y,-22.4],[x,y+3.6,-22.4],.05,.05,IRON,6,IN,47);
  heap(0,y-.1,-33.5,2.9,2.1,1.2,.9);
  chest(-3,y,-26,1.3,1.3);chest(3,y,-26.6,-1.4,1.3);chest(-2.3,y,-30,1,1.1);
  shelf(3.55,y,wallZ(-22,y,P.gun-.3)-.5,PI,3,3.2,'jars'); // against the flat wall: the sides have ribs
  for(const s of[-1,1]){tilt(s*1.9,y,-24,0,s*.4,0,()=>{gold(lathe([[0,0],[.42,0],[.44,.14],[.2,.3],[.17,.8],[.45,1.3],[.52,1.8],[.4,2.2],[.24,2.35],[.32,2.5],[.26,2.5],[0,2.36]],14))})}
  crown(0,y+2.25,-33.4,.5,.4);
  hang(0,top3(P.gun)-1,-29,.45,{reach:13,k:1.8})
}
function brig(){ // in front of the hold: three cells and a jailer's stool
  const y=P.hold,H=P.gun-.35-y;
  // the bars run from wall to wall and from floor to ceiling. Each cell has a door, and all three stand open
  const Z0=wallZ(17,y,P.gun-.3)+.15,Z1=wallZ(30.6,y,P.gun-.3)-.15,iron=(a,b,r=.06)=>pole(a,b,r,r,IRON,6,IN,47),high=y+3.3;
  for(const[x,doors]of[[-1.7,[[19.4,21.8]]],[1.7,[[19.4,21.6],[24.6,26.8]]]]){
    const at=z=>doors.find(d=>z>d[0]&&z<d[1]);
    for(let z=Z0+.12;z<Z1;z+=.44)iron([x,at(z)?high:y,z],[x,y+H,z]);
    for(const h of[y+.06,y+1.1,high,y+H-.08]){
      let a=Z0;
      for(const d of h<high?doors:[]){wood(.14,.12,d[0]-a,x,h,(a+d[0])/2,IRON);a=d[1]}
      wood(.14,.12,Z1-a,x,h,(a+Z1)/2,IRON)
    }
    for(const[a,b]of doors){
      for(const z of[a,b])wood(.17,H,.17,x,y+H/2,z,IRON);
      block(x,(a+b)/2,.3,b-a,high-.05,y+H);
      // the door, swung into the cell
      const w=b-a-.2,s=Math.sign(x);
      tilt(x+s*.1,y,b-.12,0,-s*.35,0,()=>{
        for(let i=0;i<=5;i++)iron([s*w*i/5,.12,0],[s*w*i/5,3.12,0],.05);
        for(const h of[.12,1.1,3.12])wood(w+.1,.11,.11,s*w/2,h,0,IRON);
        wood(.34,.4,.16,s*(w-.18),1.45,0,IRON)
      })
    }
    let a=Z0;
    for(const d of[...doors,[Z1]]){block(x,(a+d[0])/2,.3,d[0]-a,y,y+H);a=d[1]}
  }
  // between the two cells on the open side, out to the planks: every bar starts where the side of the ship lets it
  for(let x=2.1;x<11;x+=.44){
    let b=y;
    while(b<y+H&&half(23.4,b)-.5<x)b+=.1;
    if(b<y+H-.3)iron([x,b,23.4],[x,y+H,23.4])
  }
  for(const h of[1.1,3.3]){const w=half(23.4,y+h)-.45;wood(w-1.7,.12,.14,(w+1.7)/2,y+h,23.4,IRON)}
  {const w=half(23.4,y+2)-.5;block((w+1.7)/2,23.4,w-1.7,.3,y,y+H)}
  for(const[x,z,w,d]of[[-4.6,23,1.3,2.6],[4,20,2.4,1.2]]){wood(w,.14,d,x,y+.7,z,PALE);for(const a of[-1,1])for(const b of[-1,1])wood(.13,.64,.13,x+a*(w/2-.12),y+.32,z+b*(d/2-.12),OAK)}
  // somebody counted the days
  for(let i=0;i<23;i++)wood(.035,.42,.03,-.9+i%12*.16,y+(i>11?1.6:2.3),wallZ(30.6,y,P.gun-.3)-.155,'#d8cba6',{rz:i%6==5?1:0,in:-.2});
  wall(30.6,y,P.gun-.3);
  stool(.2,y,28.4);
  tilt(.3,y+.72,28.5,PI/2,0,.3,()=>{gold(new T.TorusGeometry(.2,.03,5,14));for(let i=0;i<3;i++)gold(new T.BoxGeometry(.05,.45,.03),(i-1)*.12,-.4,0,0,0,(i-1)*.3)});
  chest(3.15,y,29.45,PI,.9,0); // clear of the door
  hang(0,top3(P.gun)-1,24,.4,{reach:11})
}
function guns(){
  const y=P.gun;
  wall(-20,y,P.main-.3,[[-1.4,1.4,3.6]]);
  wall(22,y,P.main-.3,[[-1.4,1.4,3.6]]);
  for(const p of[-19,-13,-7,8,14,20])for(const s of[-1,1]){
    if(s>0&&Math.abs(p-1.5)<13||p==-19||p==20)continue;
    const w=half(p,y+2);
    cannon(s*(w-2.6),y,p,s*PI/2,Math.round(p+s)%3==0);
    tilt(s*(w-5.4),y,p+1.7,0,p,0,()=>{for(const[a,b,c]of[[0,0,0],[.4,0,0],[.2,.34,0],[.2,0,.35],[.2,.24,.18]])k.add(ball(.2,8),IRON,IN,k.m(a,b+.2,c),47)});
  }
  for(const[x,z]of[[-1.8,-9],[-2.8,-8.4],[2.7,13.4],[-2.8,13.8]]){barrel(x,y,z,.9);block(x,z,.9,.9,y,y+1.2)}
  // ramrods and swords on the posts
  for(const z of[-10,12]){for(const x of[-1,1]){wood(.42,P.main-y-.4,.42,x*4.4,(y+P.main)/2-.2,z,TAR);block(x*4.4,z,.5,.5,y,P.main);if(!torn('gun',x*4.4,z))sword(x*4.4-.25*x,y+1.7,z+.28,0,0,.5)}}
  // one way up through the ship: the stair from the hold ends at the edge of its hatch, and two steps further the next begins (Tyler, Jan 1 2027)
  stairs(0,17-(P.main-y)*RUN/2,y,P.main,1,2.4,IN,2);
  hang(-2.6,top3(P.main)-1.1,-12,.42,{reach:13});hang(-2.6,top3(P.main)-1.1,17.5,.42,{reach:12});hang(-5.2,top3(P.main)-1.1,5,.42,{reach:12})
}
function officers(){ // four small cabins on a passage, with the chart room at the end
  const y=P.gun,h=P.main-.35;
  side(-1.7,-34,-20,y,h,[[-31.5,-29.3],[-24.5,-22.3]]);
  side(1.7,-34,-20,y,h,[[-31.5,-29.3],[-24.5,-22.3]]);
  wall(-34,y,P.main-.3,[[-1.3,1.3,3.6]]);
  for(const s of[-1,1]){const w=half(-27,y+2)-.5;wood(w-1.7,h-y,.24,s*(1.7+w)/2,(y+h)/2,-27,OAK);block(s*(1.7+w)/2,-27,w-1.7,.35,y,h)}
  // first mate: a bunk, a desk and too many books
  bunk(-7.2,y,-22.6,0,'#7a2e2a');shelf(-4.4,y,-26.5,0,3,3.4);table(-6.8,y,-25.4,1.7,1.1,0);stool(-5.6,y,-24.3,1);candle(-7.2,y+1.22,-25.4);
  // the weapon room
  for(let i=0;i<7;i++)sword(2.6+i*.72,y+1.5,-26.7,0,0,.18);
  wood(5.4,.16,.24,4.7,y+1.4,-26.78,TAR);wood(5.4,.16,.2,4.7,y+2.9,-26.8,TAR);
  chest(6.6,y,-22.4,-1.4,1.1,0);barrel(4,y,-21,.9);
  for(let i=0;i<5;i++)pole([3+i*.5,y,-20.6],[3+i*.5,y+3.6,-20.35],.05,.05,OAK,5,IN);
  // the rum store: nobody is in charge of it, everybody is
  shelf(-4.5,y,-27.5,PI,3.4,3.4,'bottles');wallShelf(-1,y,-29,2.3,3.4,'bottles');
  for(const[x,z]of[[-3,-33],[-4.3,-33.1],[-5.5,-32.8]]){tilt(x,y+.62,z,PI/2,0,0,()=>barrel(0,-.6,0,1))}
  // the musician, and a cage with the door open
  bunk(6.8,y,-32,0,'#1f4f63');
  tilt(3.7,y,wallZ(-34,y,P.main-.3)+.72,-.14,.12,0,cello);
  tilt(4.45,y,wallZ(-34,y,P.main-.3)+.5,-.13,0,-.06,()=>{
    pole([0,.02,0],[0,1.75,0],.014,.011,'#7d3b1a',6,IN,47);
    pole([.05,.12,.02],[.035,1.7,.02],.006,.006,'#efe6d0',4,-.1,47);
    wood(.08,.1,.03,.02,.1,.01,'#241a16',{kd:47})
  }); // its bow
  tilt(5.2,y+3.1,-28.6,0,0,.05,()=>{
    for(let i=0;i<12;i++){
      const a=i/12*TAU,L=[];
      for(let j=0;j<=5;j++){const b=j/5*PI/2;L.push([S(a)*.5*C(b),j?.7+S(b)*.5:0,C(a)*.5*C(b)])}
      if(i!=1&&i!=2)for(let j=0;j<5;j++)pole(L[j],L[j+1],.02,.02,GOLD,4,-.3,52)
    }
    gold(new T.CylinderGeometry(.54,.54,.06,16));
    pole([0,1.2,0],[0,P.main-.33-y-3.1,0],.02,.02,IRON,4,IN,47)
  });
  chest(3.2,y,-28.4,0,.8,0);
  hang(0,top3(P.main)-1.1,-27,.36,{reach:10});
  for(const[x,z]of[[-5,-23.4],[5,-23.4],[-5,-30.4],[5,-30.4]])hang(x,top3(P.main)-1,z,.3,{reach:8,k:1.2});
  // the chart room, under the captain's cabin
  table(0,y,-39.4,4.6,2.4,0);
  chart(0,y+1.24,-39.4,4,2);
  globe(-4.6,y,-42,1);
  onSide(1,y,-38,2.3,3,()=>chartRack(2.3,3));
  onSide(-1,y,-38,2.3,1.9,()=>planChest(2.3));
  for(const s of[-1,1])tilt(s*3.6,y+2.35,wallZ(-34,y,P.main-.3)-.2,0,PI,0,()=>framed(2.6,1.8,s>0));
  chair(0,y,-41.7,0,.95,'#1f4f63');stool(3.1,y,-38.4);
  gold(new T.TorusGeometry(.16,.025,5,16),1.4,y+1.28,-38.9,PI/2);candle(-1.8,y+1.22,-40.2);
  hang(0,top3(P.main)-1.2,-38,.42,{reach:12})
}
function chart(x,y,z,w,d){ // a map on the table, with the way to the city in gold
  tilt(x,y,z,0,.06,0,()=>{
    k.add(new T.BoxGeometry(w,.02,d),'#d8c493',-.2,null,47);
    for(const s of[-1,1])k.add(new T.CylinderGeometry(.09,.09,d+.1,8),'#c9b27c',-.3,k.m(s*w/2,.05,0,PI/2),47);
    for(const[a,b,r]of[[-1.2,-.4,.34],[-.6,.45,.24],[.3,-.5,.3]])k.add(new T.CylinderGeometry(r,r*1.1,.012,9),'#7d9a6a',-.2,k.m(a,.018,b,0,a*3,0,1,1,.7),47);
    for(let i=0;i<9;i++){const t=i/8;k.add(new T.BoxGeometry(.13,.012,.035),'#a02f22',0,k.m(mix(-1.2,1.35,t),.02,.05+.42*S(t*5),0,-.4*C(t*5)),47)}
    for(const r of[.8,-.8])k.add(new T.BoxGeometry(.34,.014,.06),'#a02f22',0,k.m(1.55,.022,.12,0,r),47);
    gold(new T.TorusGeometry(.26,.02,5,20),1.55,.03,.12,PI/2)
  })
}
function globe(x,y,z,q){
  tilt(x,y,z,0,0,0,()=>{
    gold(lathe([[0,0],[.5,0],[.46,.1],[.1,.25],[.08,.9]].map(([a,b])=>[a*q,b*q]),12));
    gold(new T.TorusGeometry(.72*q,.05*q,6,28),0,1.6*q,0,0,.4,.4);
    k.add(ball(.64*q,18),(a,b,c)=>new T.Color(n3(a*2.6+4,b*2.6,c*2.6)>.54?'#8f9a5a':'#2f6f86'),-.2,k.m(0,1.6*q,0),47)
  });
  block(x,z,1.2*q,1.2*q,y,y+2.3*q)
}
function crew(){ // hammocks for thirty, and one long game of cards
  const y=P.gun,C5=['#c9b58a','#a8b5a4','#b98f74','#8fa7b0'];
  let n=0;
  for(const z of[25,29.6,34])for(let x=-7;x<=7;x+=1.75){
    if(Math.abs(x)<1||Math.abs(x)>half(z,y+2.6)-1.4)continue;
    if(hash(x,z)<.12)continue;
    hammock(x,y+(n%2?2.5:3.4),z,3,C5[n++%4],(hash(z,x)-.5)*.15)
  }
  tilt(0,y,31.5,0,.2,0,()=>barrel(0,0,0,1.05));
  for(let i=0;i<5;i++)wood(.17,.012,.26,(i-2)*.2,y+1.33+i*.004,31.4+(i%2)*.14,i%2?'#e8dcc0':'#b5483c',{ry:i,in:-.1});
  stool(1.3,y,31.2);stool(-1.2,y,32,1);stool(.3,y,33.1,2,.3);
  for(const[x,z]of[[-6.6,23.6],[6.2,23.5],[5.2,35.4]])chest(x,y,z,x>0?-1.2:1.2,.85,0);
  hang(0,top3(P.main)-1.1,26.5,.4,{reach:12});hang(0,top3(P.main)-1.1,34.6,.36,{reach:10})
}
function galley(){ // under the bow deck
  const y=P.main;
  wall(P.f0+.2,y,P.fore-.3,[[-4.6,-2.2,3.4],[2.2,4.6,3.4]],BLUE,-.15);
  // a brick stove with a pot that would feed the lot of them
  for(let j=0;j<4;j++)for(let i=0;i<6;i++)for(const e of[0,1])k.add(new T.BoxGeometry(.56,.34,.6),tone(['#9a5240','#8a4636','#a8604a'][(i+j*2+e)%3],i+j*7+e,.12),IN,k.m(-1.45+i*.58+(j%2)*.06,y+.2+j*.36,33.6+e*1.6),47);
  wood(3.7,.2,2.5,0,y+1.6,34.4,'#6a4a3a');
  k.add(new T.BoxGeometry(2.4,.06,1),'#ff7a35',.55,k.m(0,y+1.73,34.4),47);
  k.add(lathe([[0,0],[.5,.05],[.8,.4],[.82,.8],[.7,1],[.78,1.06],[.66,1.06],[.6,.7],[0,.7]],16),IRON,-.4,k.m(0,y+1.75,34.4),47);
  block(0,34.4,3.7,2.6,y,y+2.8);
  // a copper chimney with a cap, through the deck beside the bowsprit. You can bump into it
  const cx=1.55,cz=34.4;
  pole([cx,y+3.4,cz],[cx,P.fore+2.4,cz],.42,.38,'#a8683a',16,0,52);
  bar([cx,y+3.4,cz],[cx,P.fore+3.1,cz],.5);
  k.add(new T.CylinderGeometry(.72,.78,.12,16),'#8a5330',0,k.m(cx,P.fore+.06,cz),52); // the plate where it comes out
  for(const h of[y+3.7,P.fore+.2,P.fore+2.3])k.add(new T.TorusGeometry(.43,.06,6,20),'#8a5330',0,k.m(cx,h,cz,PI/2),52);
  k.add(flat(lathe([[0,0],[.68,0],[.72,.06],[.1,.46],[0,.48]],12)),'#a8683a',0,k.m(cx,P.fore+2.75,cz),52);
  for(let i=0;i<4;i++){const a=i/4*TAU;pole([cx+S(a)*.36,P.fore+2.3,cz+C(a)*.36],[cx+S(a)*.46,P.fore+2.8,cz+C(a)*.46],.035,.035,'#8a5330',5,0,52)}
  k.add(lathe([[.4,.76],[1.1,.06],[1.1,0],[1.15,0],[1.15,.08],[.42,.8]],14),'#a8683a',IN,k.m(cx-.2,y+2.75,cz),52); // the hood, with an inside
  table(-5,y,26.5,2.2,4.2);table(5,y,26.5,2.2,4.2);
  for(const[x,z]of[[-3.4,25.4],[-3.4,27.6],[3.4,25.2],[3.5,27.8]])stool(x,y,z,z,z>27.7?1.3:0);
  for(let i=0;i<7;i++){
    const s=i%2?1:-1,z=25+i*.55;
    k.add(lathe([[0,0],[.26,.02],[.34,.08],[.3,.09],[0,.05]],12),i%3?'#b9a27a':BRASS,IN,k.m(s*(4.7+hash(i,1)*.6),y+1.23,z),i%3?47:52);
    if(i%3==0)goblet(s*5.6,y+1.23,z+.3,.4)
  }
  wallShelf(-1,y,31,2.4,3.2,'jars');wallShelf(1,y,31,2.4,3.2,'bottles');
  // pans on a rail
  pole([-2.6,y+3.7,31.6],[2.6,y+3.7,31.6],.05,.05,IRON,6,IN,47);
  for(const e of[-2.45,0,2.45])pole([e,y+3.7,31.6],[e,P.fore-.33,31.6],.035,.035,IRON,5,IN,47);
  for(let i=0;i<6;i++){
    const x=-2.2+i*.88,r=.24+hash(i,1)*.16;
    pole([x,y+3.65,31.6],[x,y+3,31.6],.03,.03,IRON,4,IN,47);
    k.add(new T.CylinderGeometry(r,r*.85,.12,14),i%2?BRASS:IRON,-.35,k.m(x,y+3-r,31.6,PI/2),i%2?52:47)
  }
  hang(-3.4,top3(P.fore)-.8,28,.36,{reach:10});hang(3.4,top3(P.fore)-.8,28,.36,{reach:10});
  lamps.push({x:0,y:y+2.6,z:33,c:'#ff8a45',s:3,reach:9,k:1.7})
}
function mess(){ // the long room before the captain's door
  const y=P.main;
  wall(P.q0+.1,y,P.quarter-.3,[[-4.8,-2.2,3.6],[2.2,4.8,3.6]],BLUE,-.15);
  wall(-28,y,P.quarter-.3,[[-1.4,1.4,3.7]]);
  for(const s of[-1,1]){tilt(s*2.2,y,-27.7,0,0,0,()=>{gold(lathe([[.34,0],[.36,.3],[.22,.45],[.2,3.2],[.36,3.5],[.3,3.7]],12),0,0,0,0,0,0,GOLD,-.3)})}
  table(4.6,y,-21.5,2.4,8); // the captain's log lies on its near corner (LOGS)
  for(let i=0;i<4;i++){stool(2.8,y,-24.6+i*2.1,i);stool(6.5,y,-24.4+i*2.1,i*2,i==2?1.4:0)}
  for(let i=1;i<8;i++){k.add(lathe([[0,0],[.26,.02],[.34,.08],[.3,.09],[0,.05]],12),BRASS,IN,k.m(4.6+(i%2?.7:-.7),y+1.23,-24.8+i*.9),52);if(i%2&&i>1)goblet(4.3,y+1.23,-24.4+i*.9,.42)}
  candle(4.6,y+1.23,-23,1.4);candle(4.6,y+1.23,-20,1.4);
  wallShelf(-1,y,-18.6,3.6,3.6,'bottles');
  // the wall of wanted posters, all of the same bird
  for(let i=0;i<6;i++)tilt(-7.3+(i%3)*1.45,y+1.7+(i>2?1.75:0),wallZ(-28,y,P.quarter-.3)+.16,0,0,(hash(i,5)-.5)*.16,()=>{
    k.add(new T.BoxGeometry(1.05,1.4,.03),'#d8c493',-.25,null,47);
    k.add(ball(.24,10).scale(1,.9,.12),'#2b2b33',-.2,k.m(0,.02,.03),47);
    k.add(ball(.13,8).scale(1,1,.2),'#2b2b33',-.2,k.m(.2,.26,.03),47);
    k.add(new T.ConeGeometry(.05,.22,4),'#c08a3a',-.2,k.m(.4,.25,.03,0,0,-PI/2),47);
    wood(.7,.1,.02,0,.52,.02,'#7a2e2a');
    wood(.55,.07,.02,0,-.5,.02,'#7a2e2a')
  });
  chest(-7.2,y,-22.6,1.5,1.05,0);
  hang(-3,top3(P.quarter)-1.1,-18,.42,{reach:12});hang(1,top3(P.quarter)-1.1,-24.5,.42,{reach:12})
}
const DESK=[0,P.main,-37];
// a three-cornered hat: a dome, a brim folded up on three sides, gold braid and a plume. It hangs a little crooked
function hat(x,y,z,q){
  const n=small?24:60,m=small?3:6,FELT='#2a2d36',up=a=>.5-.5*C(3*a),
    rim=(a,t,o=0)=>{const u=up(a),r=.33+t*(.5-.27*u*t);return[S(a)*(r+o*u),.05+t*t*.46*u-t*.05*(1-u)+o*(1-u),C(a)*r+C(a)*o*u]};
  tilt(x,y,z,-.1,.45,.16,()=>tilt(0,0,0,0,0,0,()=>{
    k.add(lathe([[0,.02],[.36,0],[.35,.16],[.31,.3],[.2,.39],[0,.42]].map(([a,b])=>[a*q,b*q]),small?12:24),FELT,-.25,null,47);
    for(const o of[0,.022]){
      const p=[],u=[],ix=[];
      for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){p.push(...rim(i/n*TAU,j/m,o?-o:o).map(v=>v*q));u.push(i/n*3,j/m*.4)}
      for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=i*(m+1)+j,b=a+m+1;o?ix.push(a,a+1,b,a+1,b+1,b):ix.push(a,b,a+1,a+1,b,b+1)}
      k.add(geom(p,u,ix),FELT,-.25,null,47)
    }
    const edge=[...Array(n)].map((_,i)=>new T.Vector3(...rim(i/n*TAU,1,-.01)).multiplyScalar(q));
    k.add(new T.TubeGeometry(new T.CatmullRomCurve3(edge,true),n,.022*q,5,true),GOLD,-.2,null,52);
    gold(new T.TorusGeometry(.352*q,.02*q,5,24),0,.1*q,0,PI/2,0,0,GOLD,-.2);
    // the plume: soft barbs on both sides of a curved quill, sweeping back over the side
    const quill=t=>new T.Vector3(.34+.16*S(t*2.2),.2+.62*S(t*1.9),.12-.95*t).multiplyScalar(q),N=small?12:30;
    for(const f of[-1,0,1]){
      const p=[],u=[],ix=[];
      for(let i=0;i<=N;i++){
        const t=i/N,c=quill(t),w=(.03+.15*Math.pow(S(PI*Math.pow(t,.75)),.7))*(i%2?.78:1)*q,e=new T.Vector3(C(f*.75),S(f*.75),0);
        for(const s of[-1,0,1]){const v=c.clone().addScaledVector(e,s*w);v.y-=s?w*.35:0;v.z-=s?w*.5:0;p.push(v.x,v.y,v.z);u.push(t,s)}
      }
      for(let i=0;i<N;i++)for(const s of[0,1]){const a=i*3+s,b=a+3;ix.push(a,b,a+1,a+1,b,b+1)}
      const g=geom(p,u,ix),h=geom([...p],[...u],ix.map((v,i,A)=>A[i-i%3+2-i%3]));
      for(const x of[g,h])k.add(x,(X,Y,Z)=>new T.Color('#f3efe2').lerp(new T.Color('#e2604a'),cl(-Z/q*.9,0,1)),-.12,null,47)
    }
    gold(ball(.05*q,10),.33*q,.2*q,.12*q);
    k.add(new T.OctahedronGeometry(.055*q),'#ff3f5e',.5,k.m(.37*q,.22*q,.14*q),46)
  }))
}
// a shelf that stands right against the ship's leaning, curving side
const inner=(Z,y)=>half(unshift(y,Z),y)-.42;
// against the leaning side of the ship: f draws it, w wide and h high, looking along +z with its back at z=-.34
function onSide(s,y,z,w,h,f){
  const a=inner(z-w/2,y+.1),b=inner(z+w/2,y+.1),t=Math.min(inner(z,y+h),inner(z+w/2,y+h),inner(z-w/2,y+h)),yaw=Math.atan2(b-a,w),x=(a+b)/2;
  const lean=Math.atan2(Math.max(0,x-t),h);
  // turned with the side, then tipped with it. .34 is from the middle of a shelf to its back
  const r=.36;
  tilt(s*(x-r-.03),y,z,0,s*(yaw-PI/2),0,()=>tilt(0,.04,0,lean,0,0,f));
  block(s*(x-.55),z,w,.9,y,y+h,s*(yaw-PI/2))
}
// on the deck with the cannons and in the hold the ribs stand every 3 m: at most 2.3 wide there, in the middle between two of them
const wallShelf=(s,y,z,w,h,what)=>onSide(s,y,z,w,h,()=>shelf(0,0,0,0,w,h,what,1));
/* ---- the chart room ---- */
function chartRack(w,h){ // pigeonholes full of rolled charts
  const nx=5,ny=6,cw=w/nx,ch=(h-.3)/ny;
  wood(w,h,.08,0,h/2,-.3,TAR);
  for(let i=0;i<=nx;i++)wood(i%nx?.05:.12,h,.62,-w/2+i*cw,h/2,0,OAK);
  for(let j=0;j<=ny;j++)wood(w,j%ny?.05:.1,.6,0,.12+j*ch,0,OAK);
  wood(w+.24,.14,.76,0,h+.04,.02,PALE);
  for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){
    const x=-w/2+(i+.5)*cw,y=.15+j*ch,n=hash(i*3+1,j)<.14?0:1+Math.floor(hash(i,j+4)*3);
    for(let q=0;q<n;q++){
      const R=.062+hash(i+q,j)*.026,X=x+(n>1?(q%2-.5)*.17:0),Y=y+R+(q>1?.14:0),L=.62+hash(q,i+j)*.22,c=['#e0cd9c','#d3bb84','#c9b27c','#e8dab4'][Math.floor(hash(i+q,j*2)*4)];
      k.add(new T.CylinderGeometry(R,R,L,small?6:10),c,-.25,k.m(X,Y,L/2-.24,PI/2),47);
      k.add(new T.CylinderGeometry(R*.45,R*.45,.012,6),'#5a4428',-.3,k.m(X,Y,L-.235,PI/2),47);
      if((i+j+q)%3==0)k.add(new T.TorusGeometry(R+.006,.013,4,10),'#a02f22',-.1,k.m(X,Y,.24),47)
    }
  }
}
function planChest(w){ // wide flat drawers for charts, and what a navigator needs on top
  const h=1.2,n=5;
  wood(w,h-.1,.66,0,h/2+.02,0,'#6d472a');
  wood(w+.16,.09,.82,0,h+.05,.02,PALE);
  wood(w+.1,.12,.74,0,.06,0,TAR);
  for(let j=0;j<n;j++){
    const Y=.24+j*.205,out=j==3?.3:0;
    wood(w-.12,.18,.05,0,Y,.36+out,OAK);
    if(out){ // one was left open, with a chart hanging out
      wood(w-.16,.03,out,0,Y-.07,.34+out/2,PALE);
      for(const e of[-1,1])wood(.03,.16,out,e*(w/2-.08),Y,.34+out/2,PALE);
      k.add(new T.BoxGeometry(w*.6,.02,out-.02),'#e0cd9c',-.2,k.m(-.1,Y+.05,.35+out/2),47);
    }
    for(const e of[-1,1]){gold(new T.TorusGeometry(.055,.014,5,12),e*w*.27,Y-.02,.4+out);gold(ball(.028,6),e*w*.27,Y+.035,.395+out)}
  }
  const Y=h+.095;
  // an hourglass
  tilt(-w*.36,Y,.02,0,.4,0,()=>{
    for(const e of[0,.56])gold(new T.CylinderGeometry(.15,.15,.04,14),0,e+.02,0);
    for(let i=0;i<3;i++){const a=i/3*TAU;pole([S(a)*.125,.03,C(a)*.125],[S(a)*.125,.57,C(a)*.125],.012,.012,GOLD,5,-.2,52)}
    k.add(lathe([[0,0],[.1,.02],[.11,.13],[.02,.26],[.11,.39],[.1,.5],[0,.52]],12),'#a9d4d8',-.1,k.m(0,.04,0),46);
    k.add(lathe([[0,0],[.085,0],[.06,.06],[0,.12]],10),'#e8cf8a',0,k.m(0,.055,0),47)
  });
  // a sextant on its stand
  tilt(.05,Y,.02,0,-.25,0,()=>{
    gold(lathe([[0,0],[.16,0],[.15,.04],[.03,.07],[.03,.24]],12));
    const a0=PI*1.22,a1=PI*1.78,L=[];
    for(let i=0;i<=8;i++){const a=mix(a0,a1,i/8);L.push([C(a)*.42,.72+S(a)*.42,0])}
    belt(L,()=>[0,0,1],.07,.03,GOLD,{kd:52});
    for(const a of[a0,a1])pole([0,.72,.015],[C(a)*.42,.72+S(a)*.42,.015],.018,.018,GOLD,5,-.2,52);
    pole([0,.74,.05],[.07,.27,.05],.016,.022,BRASS,5,-.2,52);
    pole([-.3,.6,.07],[.02,.66,.07],.035,.045,BRASS,10,-.2,52);
    gold(new T.BoxGeometry(.09,.12,.02),0,.76,.05)
  });
  // a spyglass, pulled out, on two rests
  tilt(w*.31,Y,.08,0,.5,0,()=>{
    for(const e of[-.2,.24])wood(.05,.12,.18,e,.06,0,TAR);
    for(const[a,b,q]of[[-.44,-.06,.075],[-.06,.22,.06],[.22,.46,.046]]){pole([a,.17,0],[b,.17,0],q,q,q>.07?'#6b2f22':BRASS,12,-.2,q>.07?50:52);gold(new T.TorusGeometry(q,.012,5,14),a,.17,0,0,PI/2)}
  })
}
function framed(w,h,sky){ // a chart on the wall: the sea with its islands, or the stars to steer by
  k.add(new T.BoxGeometry(w,h,.05),sky?'#1d3550':'#dcc793',-.2,null,47);
  for(const e of[-1,1]){wood(.12,h+.2,.12,e*(w/2+.03),0,.02,TAR);wood(w+.2,.12,.13,0,e*(h/2+.03),.025,TAR)}
  const dot=(x,y,q,c)=>k.add(new T.CylinderGeometry(q,q,.014,small?6:10),c,sky?.25:-.15,k.m(x,y,.034,PI/2),47);
  const line=(a,b,c,q=.012)=>wood(Math.hypot(b[0]-a[0],b[1]-a[1]),q*2,.01,(a[0]+b[0])/2,(a[1]+b[1])/2,.032,c,{rz:Math.atan2(b[1]-a[1],b[0]-a[0]),in:-.1,kd:47});
  if(sky){
    for(let i=0;i<(small?14:34);i++)dot((hash(i,1)-.5)*w*.9,(hash(i,2)-.5)*h*.88,.012+hash(i,3)*.014,'#cfe0ee');
    // the Magpie, as a constellation of course
    const B=[[-.72,-.1],[-.3,.12],[.12,.2],[.42,.42],[.7,.36],[.36,.12],[.1,-.28],[-.3,.12]].map(([x,y])=>[x*w*.42,y*h*.9]);
    B.forEach((q,i)=>{dot(q[0],q[1],.035,'#ffd98a');if(i)line(B[i-1],q,'#b98f45',.008)})
  }else{
    for(const[x,y,q,e]of[[-.33,.2,.2,1.5],[-.24,.05,.13,1],[.3,-.18,.24,1.3],[.37,.02,.12,1],[.02,.33,.09,1.6],[-.1,-.33,.1,1.2]])k.add(new T.CylinderGeometry(q,q,.012,9),'#8f9f68',-.15,k.m(x*w,y*h,.032,PI/2,0,0,e,1,1),47);
    for(let i=1;i<5;i++)line([-w/2+.06,-h/2+i*h/5],[w/2-.06,-h/2+i*h/5],'#b59d68',.004);
    for(let i=1;i<7;i++)line([-w/2+i*w/7,-h/2+.06],[-w/2+i*w/7,h/2-.06],'#b59d68',.004);
    for(let i=0;i<8;i++){const t=i/8,p=t=>[mix(-.2,.24,t)*w,(.05-.2*t+.12*S(t*6))*h];line(p(t),p(t+.07),'#a02f22',.014)}
    // a compass rose in the corner
    for(let i=0;i<8;i++){const a=i*PI/4;gold(new T.ConeGeometry(.03,i%2?.13:.22,4),w*.38+S(a)*(i%2?.07:.11),h*.3+C(a)*(i%2?.07:.11),.036,0,0,-a)}
  }
}
/* a cello, its front along +z, standing on its spike */
function cello(){
  const out=q=>{ // the outline: two round halves with a waist between them
    const s=new T.Shape,R=[[0,0],[.2,.01],[.4,.1],[.47,.32],[.42,.52],[.29,.64],[.27,.78],[.3,.9],[.37,.97],[.38,1.12],[.31,1.28],[.16,1.36],[.05,1.38]].map(([x,y])=>[x*q,.69+(y-.69)*q]);
    const c=new T.SplineCurve([...R,...R.slice(1).reverse().map(([x,y])=>[-x,y]),R[0]].map(p=>new T.Vector2(...p)));
    s.setFromPoints(c.getPoints(small?30:72));
    return s
  };
  const plate=(q,d,z,c)=>{
    const g=new T.ExtrudeGeometry(out(q),{depth:d,bevelEnabled:false}),u=g.attributes.uv;
    for(let i=0;i<u.count;i++)u.setXY(i,u.getY(i),u.getX(i)*.3+.1);
    k.add(g,c,-.35,k.m(0,.3,z),47)
  };
  plate(.95,.2,-.1,'#6b3115');                       // the sides
  plate(1,.03,-.125,'#7d3b1a');plate(1,.03,.1,'#b8662a'); // back and front
  plate(.9,.012,.13,'#c67531');                     // the front swells a little
  // two f-shaped holes
  for(const s of[-1,1]){
    const L=[];
    for(let i=0;i<=8;i++){const t=i/8;L.push([s*(.2+.045*S((t-.5)*PI)*-1),.78+t*.32,.142])}
    belt(L,()=>[0,0,1],.028,.008,'#1c0f08',{kd:47,in:-.5});
    for(const t of[0,1])k.add(new T.CylinderGeometry(.026,.026,.01,8),'#1c0f08',-.5,k.m(s*(.2+(t?-.07:.07)),.78+t*.32,.146,PI/2),47)
  }
  const BLACK='#241a16';
  // the board under the strings, the neck, the box with its pegs and the scroll
  belt([[0,1.18,.2],[0,2.42,.16]],()=>[0,0,1],.13,.035,BLACK,{kd:47,in:-.35,taper:t=>1-.35*t});
  belt([[0,1.6,.08],[0,2.44,.09]],()=>[0,0,1],.09,.08,'#8a4319',{kd:47,in:-.35});
  belt([[0,2.42,.1],[0,2.62,.07],[0,2.74,0]],()=>[0,0,1],.1,.09,'#8a4319',{kd:47,in:-.35});
  {
    const L=[];
    for(let i=0;i<=14;i++){const a=i/14*PI*3.1-.3,q=.1-.0062*i;L.push([0,2.78+S(a)*q,.02+C(a)*q])}
    belt(L,()=>[1,0,0],.05,.11,'#8a4319',{kd:47,in:-.35});
    k.add(new T.CylinderGeometry(.03,.03,.17,10),'#6b3115',-.35,k.m(.05,2.78,.02,0,0,PI/2),47)
  }
  for(let i=0;i<4;i++){const s=i%2?1:-1,Y=2.5+i*.05;pole([0,Y,.08],[s*.19,Y,.08],.013,.016,BLACK,6,-.35,47);k.add(ball(1,8).scale(.045,.032,.016),BLACK,-.35,k.m(s*.21,Y,.08),47)}
  // the bridge, the tailpiece and four strings over them
  wood(.24,.13,.025,0,.93,.2,'#d8b27a',{in:-.2,kd:47});
  belt([[0,.4,.165],[0,.76,.21]],()=>[0,0,1],.1,.03,BLACK,{kd:47,in:-.35,taper:t=>.6+.7*t});
  for(let i=0;i<4;i++){const e=i-1.5;pole([e*.028,.75,.245],[e*.05,.995,.265],.005,.005,'#e8d9a8',4,0,52);pole([e*.05,.995,.265],[e*.024,2.44,.2],.005,.005,'#e8d9a8',4,0,52)}
  pole([0,0,0],[0,.32,0],.012,.018,IRON,6,IN,47)
}
function captain(){ // the relic stands on the desk, against the great windows
  const y=P.main,[x,,z]=DESK;
  k.add(new T.CylinderGeometry(4.4,4.4,.05,small?20:40),RED,-.35,k.m(0,y+.04,-37),47);
  for(const[r,q]of[[4.2,.09],[3,.06]])gold(new T.TorusGeometry(r,q,4,small?24:44),0,y+.07,-37,PI/2,0,0,GOLD,-.3);
  table(x,y,z,3.8,1.9,0,1.25);
  // a golden stand of three birds' claws for it
  gold(lathe([[0,0],[.5,0],[.52,.08],[.26,.16],[.16,.3],[.34,.42],[.2,.44],[0,.44]],16),x,y+1.32,z);
  for(let i=0;i<3;i++){
    const a=i/3*TAU;
    belt([[x+S(a)*.2,y+1.7,z+C(a)*.2],[x+S(a)*.52,y+1.95,z+C(a)*.52],[x+S(a)*.6,y+2.3,z+C(a)*.6],[x+S(a)*.48,y+2.55,z+C(a)*.48]],()=>[S(a),0,C(a)],.1,.08,GOLD,{kd:52,taper:t=>1-.6*t})
  }
  tilt(1.25,y+1.34,z+.2,0,-.3,0,()=>{for(const s of[-1,1])k.add(new T.BoxGeometry(.5,.05,.66),'#e6d8b0',-.1,k.m(s*.25,.05,0,0,0,s*.09),47);wood(1.06,.04,.72,0,.01,0,'#7a2e2a')});
  candle(-1.4,y+1.32,z-.3,1.3);candle(-1.65,y+1.32,z+.25,1);
  chair(0,y,-40.2,0,1.25);
  table(2,y,-30.7,1.3,1); // for the last entry of the log (LOGS)
  candle(2.4,y+1.23,-31,1);
  hat(.69,y+2.93,-40.9,.72);
  for(const s of[-1,1])wallShelf(s,y,-32.8,5,4);
  globe(-5.6,y,-39.6,1.15);
  chest(5.3,y,-39.8,-.7,1.35);
  heap(4.6,y-.04,-42.3,1.5,.7);
  for(const s of[-1,1]){ // curtains by the windows, and portraits of nobody in particular
    const w=half(-45,y+2)-1,Z=TZ(y+2.2)+.9,Y=y+4.3,e=w-1.6;
    pole([s*(w+.75),Y,Z],[s*e,Y,Z],.05,.05,GOLD,7,-.3,52); // the rod they hang from
    pole([s*(e+.1),Y,Z],[s*(e+.1),Y,TZ(Y)+.35],.04,.04,GOLD,6,-.3,52);
    gold(ball(.1,8),s*e,Y,Z);
    for(let i=0;i<5;i++)k.add(new T.CylinderGeometry(.2,.26,4.1,8),i%2?'#8c2f2a':'#742420',-.35,k.m(s*(w-i*.3),y+2.2,Z),47);
    tilt(s*4,y+2.6,wallZ(-28,y,P.quarter-.3)-.17,0,PI,0,()=>{
      k.add(new T.BoxGeometry(1.5,1.9,.05),'#2f3a35',-.3,null,47);
      k.add(ball(1,12).scale(.34,.42,.05),'#c99a78',-.25,k.m(0,.25,.04),47);
      k.add(ball(1,12).scale(.6,.5,.04),s>0?'#7a2e2a':'#1f4f63',-.25,k.m(0,-.5,.035),47);
      k.add(ball(1,12).scale(.55,.13,.06),'#23262c',-.25,k.m(0,.62,.05),47);
      for(const e of[-1,1]){gold(new T.BoxGeometry(.14,2.14,.12),e*.8,0,.04,0,0,0,GOLD,-.3);gold(new T.BoxGeometry(1.7,.14,.1),0,e*1,.04,0,0,0,GOLD,-.3)}
    })
  }
  // a chandelier of six lights
  const cy=P.quarter-2.1;
  gold(new T.TorusGeometry(1.1,.07,6,28),0,cy,-33.4,PI/2);
  for(let i=0;i<6;i++){const a=i/6*TAU;candle(S(a)*1.1,cy,-33.4+C(a)*1.1,.8);rope([S(a)*1.1,cy,-33.4+C(a)*1.1],[0,cy+1.5,-33.4],.025)}
  lamps.push({x:0,y:cy+.6,z:-33.4,c:EMBER,s:4,reach:13,k:1.7})
}
/* the captain's bath: beaten copper, lined with tin, high at the back to lean on, a rolled rim and four feet like a lion's */
function bath(){
  const n=small?20:44,COPPER='#9f5b3a',TIN='#b9b6a6';
  const back=a=>Math.pow(Math.max(0,-C(a)),2),rim=a=>1.02+.42*back(a),wide=.74,long=1.38;
  // [how far up, how wide]: the outside, and the inside a little smaller
  const sheet=(Q,c,turn,gl,kd)=>{
    const p=[],u=[],ix=[];
    for(let i=0;i<=n;i++)for(let j=0;j<Q.length;j++){
      const a=i/n*TAU,[t,w,d=0]=Q[j],h=.2+(rim(a)-.2)*t;
      p.push(S(a)*(wide*w-d),h,C(a)*(long*w-d)-.14*back(a)*t);
      u.push(a*1.1,h)
    }
    const m=Q.length;
    for(let i=0;i<n;i++)for(let j=0;j<m-1;j++){const a=i*m+j,b=a+m;turn?ix.push(a,a+1,b,a+1,b+1,b):ix.push(a,b,a+1,a+1,b,b+1)}
    k.add(geom(p,u,ix),c,gl,null,kd)
  };
  sheet([[0,0],[0,.62],[.06,.74],[.2,.83],[.45,.9],[.75,.95],[1,1]],COPPER,0,-.3,52);
  sheet([[.06,0],[.06,.6],[.12,.72],[.25,.8],[.5,.87],[.78,.93],[1,1,.035]],TIN,1,-.36,55);
  const ring=(t,w,r,c,out=0)=>{
    const L=[];
    for(let i=0;i<n;i++){const a=i/n*TAU;L.push(new T.Vector3(S(a)*(wide*w+out),.2+(rim(a)-.2)*t,C(a)*(long*w+out)-.14*back(a)*t))}
    k.add(new T.TubeGeometry(new T.CatmullRomCurve3(L,true),n*2,r,small?5:9,true),c,-.28,null,52)
  };
  ring(1,1,.06,'#c98a4e',.01);
  ring(.17,.815,.028,BRASS,.012);
  for(let i=0;i<(small?0:26);i++){const a=i/26*TAU;gold(ball(.022,6),S(a)*(wide*.845+.02),.2+(rim(a)-.2)*.25,C(a)*(long*.845+.02)-.035*back(a),0,0,0,BRASS,-.25)}
  // feet: a knee, a slim ankle and three toes
  for(const a of[-1,1])for(const b of[-1,1])tilt(a*.5,0,b*.86,0,Math.atan2(a*.8,b),0,()=>{
    tube([[0,.34,-.08],[0,.3,.08],[0,.17,.1],[0,.08,.1]],.062,BRASS,52,-.28);
    gold(ball(.1,9).scale(1,1.1,.7),0,.33,.02,0,0,0,BRASS,-.28);
    for(const t of[-1,0,1])gold(ball(.045,7).scale(1,.8,1.5),t*.055,.036,.15-Math.abs(t)*.02,0,t*.4,0,BRASS,-.28)
  });
  // a linen towel over the side and a brush with a long handle across the rim
  const p=[],u=[],ix=[],W=small?4:9,D=[[.16,-.5],[.1,-.16],[.05,.03],[0,.075],[-.07,.03],[-.1,-.2],[-.12,-.62]];
  for(let i=0;i<=W;i++)for(let j=0;j<D.length;j++){const z=(i/W-.5)*.62,f=.018*S(i*2.1+j)*Math.abs(j-3)/3;p.push(wide-D[j][0]*-1-.02+f,rim(PI/2)+D[j][1],z+.25+f);u.push(i*.1,j*.15)}
  const m=D.length,q=p.length/3;
  p.push(...p);u.push(...u);
  for(let i=0;i<W;i++)for(let j=0;j<m-1;j++){const a=i*m+j,b=a+m;ix.push(a,b,a+1,a+1,b,b+1,q+a,q+a+1,q+b,q+a+1,q+b+1,q+b)}
  k.add(geom(p,u,ix),LINEN,-.25,null,47);
  pole([-.84,1.11,.55],[.55,1.11,.62],.022,.018,PALE,7,-.3);
  k.add(new T.BoxGeometry(.24,.05,.1),OAK,-.3,k.m(.66,1.11,.628),50);
  k.add(new T.BoxGeometry(.21,.07,.08),LINEN,-.3,k.m(.66,1.055,.628),47)
}
/* the captain's telescope: a leather barrel, three brass draws that slide into each other, on a fork over three hinged legs */
function telescope(){
  const LEATHER='#4a2618',DARK='#14191c';
  for(let i=0;i<3;i++){
    const a=i/3*TAU+.5,x=S(a),z=C(a),foot=[x*.72,.05,z*.72],hip=[x*.1,1.34,z*.1],at=t=>[0,1,2].map(j=>mix(foot[j],hip[j],t));
    pole(foot,at(.56),.03,.034,OAK,8,-.3);                    // the lower half slides between two slats
    for(const s of[-1,1])pole([at(.44)[0]+z*.042*s,at(.44)[1],at(.44)[2]-x*.042*s],[hip[0]+z*.05*s,hip[1],hip[2]-x*.05*s],.02,.022,'#6f4526',7,-.3);
    for(const t of[.46,.55])k.add(new T.CylinderGeometry(.062,.062,.045,10),BRASS,-.28,k.m(...at(t)),52);
    pole([foot[0],0,foot[2]],[foot[0],.09,foot[2]],.012,.04,BRASS,8,-.28,52);
    pole(at(.3),[0,.47,0],.01,.01,BRASS,6,-.28,52)             // a stay, so they can't slide apart
  }
  gold(new T.CylinderGeometry(.05,.05,.04,12),0,.47,0,0,0,0,BRASS,-.28);
  gold(lathe([[0,0],[.15,0],[.16,.05],[.1,.09],[.05,.13],[.045,.27],[.07,.3],[0,.3]],18),0,1.32,0,0,0,0,BRASS,-.28);
  // the fork holds it by two pins
  tube([[-.125,1.84,0],[-.125,1.72,0],[-.08,1.63,0],[0,1.61,0],[.08,1.63,0],[.125,1.72,0],[.125,1.84,0]],.022,BRASS,52,-.28);
  for(const s of[-1,1])gold(new T.CylinderGeometry(.04,.04,.05,10),s*.14,1.84,0,0,0,PI/2,BRASS,-.28);
  tilt(0,1.84,0,-.3,0,0,()=>{ // +z looks up and out of the window
    const ring=(z,l,r,c,kd=52,r2=r)=>k.add(new T.CylinderGeometry(r2,r,l,small?12:24).rotateX(PI/2),c,-.28,k.m(0,0,z+l/2),kd);
    ring(-.42,.95,.088,LEATHER,47,.096);
    ring(.53,.2,.1,'#d2a04a',52,.118);
    k.add(new T.TorusGeometry(.116,.016,7,small?12:24),'#e0b45c',-.25,k.m(0,0,.73),52);
    k.add(ball(.1,14).scale(1,1,.16),DARK,0,k.m(0,0,.72),0);    // the big lens
    for(const z of[-.42,.1,.51])ring(z,.045,.1,BRASS);
    ring(-.72,.32,.072,'#cf9f4c');ring(-.75,.05,.08,BRASS);
    ring(-.99,.26,.058,'#cf9f4c');ring(-1.02,.05,.066,BRASS);
    ring(-1.2,.2,.045,'#cf9f4c');
    ring(-1.27,.08,.05,DARK,47,.036);                            // where the eye goes
    k.add(new T.CylinderGeometry(.03,.03,.05,8),BRASS,-.28,k.m(.1,.02,-.3,0,0,PI/2),52) // the screw that sets it sharp
  })
}
function bedroom(){ // on top: the captain's bed and, for some reason, a bathtub
  const y=P.quarter;
  wall(P.p0+.1,y,P.poop-.3,[[-1.4,1.4,3.6]],BLUE,-.1);
  tilt(-3.7,y,-40.4,0,0,0,()=>{
    wood(3.4,.6,4.2,0,.5,0,OAK);
    bedding(2.9,3.8,.8,'#8c2f2a',-.35,2);
    for(const a of[-1,1])for(const b of[-1,1])k.add(lathe([[.13,0],[.2,.3],[.1,.8],[.16,1.6],[.08,2.4],[.14,3.2]],9),GOLD,-.3,k.m(a*1.65,0,b*2.05),52);
    wood(3.7,.24,4.5,0,3.3,0,BLUE);
    for(const s of[-1,1])for(let i=0;i<4;i++)k.add(new T.CylinderGeometry(.13,.2,3,7),'#1f4f63',-.35,k.m(s*1.68,1.75,-1.6+i*.26),47)
  });
  block(-3.7,-40.4,3.4,4.2,y,y+1.3);
  tilt(3.6,y,-38.6,0,.3,0,bath);
  block(3.6,-38.6,1.7,3,y,y+1.2,.3);
  wallShelf(1,y,-34,3,3.4);chest(-5.8,y,-33.4,1.5,1.1,0);
  tilt(1.3,y,-43.2,0,2.75,0,telescope);
  hang(0,top3(P.poop)-1,-37,.42,{reach:13})
}
function topside(){
  const y=P.main;
  // the raised decks begin where the leaning walls under them end. [height, where, which way is forward to climb, stairs at x, from]
  const FRONT=[[P.quarter,P.q0,-1,6.4,2.2,y],[P.poop,P.p0,-1,5.2,2,P.quarter],[P.fore,P.f0,1,6.6,2,y]];
  for(const[Y,z0,dir,X,w,from]of FRONT){
    const F=z0+shift(z0,Y),R=F+dir*.18,W=half(z0,Y)-.42;
    wood(W*2,.36,.3,0,Y-.2,F-dir*.08,TAR,{in:0}); // the edge of the deck
    for(const s of[-1,1])stairs(s*X,F-dir*(Y-from)*RUN/2,from,Y,dir,w,0,1);
    // the railing leaves room at the top of each stair
    const g=X+w/2+.02,e=X-w/2-.02;
    for(const[a,b]of[[-W,-g],[-e,e],[g,W]]){
      if(b-a<.3)continue;
      wood(b-a,.16,.34,(a+b)/2,Y+1.14,R,GOLD,{in:0,kd:52});
      wood(b-a,.12,.22,(a+b)/2,Y+.14,R,OAK,{in:0});
      const n=Math.max(1,Math.round((b-a)/(small?1.2:.55)));
      for(let i=1;i<n;i++)k.add(lathe([[.07,0],[.05,.12],[.13,.38],[.05,.72],[.08,.9]],7),OAK,0,k.m(mix(a,b,i/n),Y+.2,R),50)
    }
    for(const s of[-1,1]){newel(s*g,Y,R);newel(s*e,Y,R)}
  }
  // the wheel, on the top deck behind the broken mast. Whoever steers stands behind it and looks toward the bow
  const D0=P.poop,WZ=-37.6;
  wood(3.4,.14,3,0,D0+.07,WZ-.9,PALE,{in:0});
  tilt(0,D0+.1,WZ,0,PI,0,()=>{
    for(const s of[-1,1]){wood(.3,1.8,.4,0,.9,s*.5,TAR,{in:0});wood(1.1,.2,.36,0,.12,s*.5,TAR,{in:0})}
    wood(.36,.2,1.5,0,1.86,0,TAR,{in:0});
    pole([0,1.6,-.7],[0,1.6,.9],.14,.14,OAK,10);
    k.add(new T.CylinderGeometry(.34,.34,.62,14),ROPE,0,k.m(0,1.6,0,PI/2),47); // the drum with the steering rope
    for(const r of[1,.62])k.add(new T.TorusGeometry(r,r>.9?.1:.05,8,32),r>.9?OAK:GOLD,0,k.m(0,1.6,.8),r>.9?47:52);
    for(let i=0;i<8;i++){const a=i/8*TAU;pole([S(a)*.15,1.6+C(a)*.15,.8],[S(a)*1.42,1.6+C(a)*1.42,.8],.05,.06,OAK,7)}
    gold(ball(.2,12),0,1.6,.92)
  });
  block(0,WZ-.1,1,1.7,D0,D0+2.8);
  tilt(2.3,D0,WZ-.6,0,0,0,()=>{k.add(lathe([[.4,0],[.42,.2],[.25,.35],[.25,.9],[.42,1.05],[.42,1.3],[0,1.42]],16),GOLD,0,null,52)}); // the compass
  // where it stood: a capstan to haul the anchor
  tilt(0,P.quarter,-25.2,0,0,0,()=>{
    k.add(lathe([[1,0],[1,.16],[.62,.22],[.46,.7],[.46,1],[.74,1.12],[.78,1.42],[.6,1.5],[0,1.52]],16),OAK,0,null,50);
    for(const h of[.2,1.16])k.add(new T.TorusGeometry(h>1?.77:.64,.05,6,20),BRASS,0,k.m(0,h,0,PI/2),52);
    for(let i=0;i<6;i++){const a=i/6*TAU+.2;pole([S(a)*.5,1.28,C(a)*.5],[S(a)*2,1.3,C(a)*2],.07,.055,PALE,7)}
    gold(ball(.16,10),0,1.56,0)
  });
  block(0,-25.2,1.5,1.5,P.quarter,P.quarter+1.5);
  // the bell, small boats' chocks, coils of rope, and guns along the waist
  tilt(0,P.fore,21.6,0,0,0,()=>{
    for(const s of[-1,1])wood(.24,2.6,.3,s*.9,1.3,0,TAR,{in:0});
    wood(2.4,.26,.4,0,2.6,0,TAR,{in:0});
    gold(lathe([[0,-.3],[.3,-.6],[.46,-.95],[.52,-.95],[.36,-.6],[.3,-.15],[.12,-.02],[0,0]],16),0,2.5,0);
    gold(ball(.1,10),0,1.62,0);
    pole([0,1.65,0],[0,2.2,0],.02,.02,IRON,5,0,47)
  });
  for(const[x,z]of[[-7.6,9],[7.8,9.6],[-7.7,-9]])cannon(x,y,z,x>0?PI/2:-PI/2,1);
  for(const[x,z]of[[4.6,14],[-9.2,-12.4],[-8.6,12.6],[5.2,-21.6]]){const h=z<P.q0?P.quarter:y;coil(x,h,z,z==14?.72:.62,z<0?4:5,x*2+z)}
  for(const[x,z]of[[9.2,-12.4],[9.3,-10.9],[-6.8,3]])barrel(x,y,z,1.1,{in:0});
  crate(-5.4,y,7,1.5,.3,{in:0});block(-5.4,7,1.5,1.5,y,y+1.5,.3);
  // the ship's boat, upside down on two beams, wedged and tied to rings in the deck
  tilt(5.7,y,1.6,0,.08,0,()=>{
    const n=small?14:30,m=small?8:18,L=3.6,wide=t=>1.2*Math.pow(1-t*t*t*t,.6),bow=t=>.55-.4*t*t; // half as wide as it is at t, and how high its edge
    const at=(t,q,o=0)=>{const a=q*PI/2;return[(wide(t)+o)*S(a)*Math.sign(1),bow(t)+(1.15*(1-.35*t*t)+o)*Math.pow(Math.max(0,C(a)),.75),t*L]};
    for(const o of[0,-.09]){
      const p=[],u=[],ix=[];
      for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){const t=i/n*2-1,q=j/m*2-1;p.push(...at(t,q,o));u.push(t*L,j/m*8*.46)}
      for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=i*(m+1)+j,b=a+m+1;o?ix.push(a,a+1,b,a+1,b+1,b):ix.push(a,b,a+1,a+1,b,b+1)}
      k.add(geom(p,u,ix),o?OAK:RED,o?-.2:0,null,50)
    }
    const run=(q,o)=>[...Array(small?9:17)].map((_,i)=>at((i/(small?8:16)*2-1)*.985,q,o));
    for(const s of[-1,1])belt(run(s,.02),()=>[s,0,0],.16,.08,PALE); // its edge
    belt(run(0,-.02),()=>[0,1,0],.16,.16,TAR);                         // its keel
    for(const s of[-1,1]){
      const t=s*.56,z=t*L,w=wide(t);
      wood(3.5,bow(t)-.02,.34,0,(bow(t)-.02)/2,z,TAR,{in:0});
      for(const e of[-1,1]){
        wood(.2,.62,.3,e*(w+.2),bow(t)+.12,z,TAR,{in:0,rz:e*.22});
        k.add(new T.TorusGeometry(.13,.035,6,14),IRON,0,k.m(e*1.95,.12,z+s*.35,0,PI/2),47);
        k.add(new T.CylinderGeometry(.14,.16,.05,10),IRON,0,k.m(e*1.95,.025,z+s*.35),47)
      }
      // the rope goes over the hull and down to both rings
      const T0=t+s*.35/L,R=[[-1.95,.2,z+s*.35]];
      for(let i=0;i<=(small?6:14);i++)R.push(at(T0,i/(small?6:14)*1.9-.95,.05));
      R.push([1.95,.2,z+s*.35]);
      for(let i=0;i<R.length-1;i++)pole(R[i],R[i+1],.05,.05,ROPE,6,0,47);
    }
    // its oars, laid beside it
    for(const e of[0,1]){pole([2.35+e*.24,.09,-2.4+e*.3],[2.35+e*.24,.09,1.5+e*.3],.055,.05,PALE,7);k.add(ball(1,10).scale(.15,.04,.6),PALE,0,k.m(2.35+e*.24,.09,1.95+e*.3),47)}
  });
  block(5.7,1.6,2.3,7,y,y+1.7);
  // a lantern on a post in the middle of two of the railings
  for(const[Y,z0,dir]of[FRONT[0],FRONT[2]]){const R=z0+shift(z0,Y)+dir*.18;wood(.3,1.5,.3,0,Y+.75,R,TAR,{in:0});lantern(0,Y+1.58,R,.5,{s:5,reach:12})}
}
/* ---------- what lies round the ship, and what grows on it ---------- */
const plants=[];
const grow=(kd,x,y,z,s,c,ry,dir)=>plants.push({kd,x,y,z,s,c,ry,dir}); // dir: which way it grows, if not straight up
function strewn(){
  // planks and ribs torn out of the side
  for(let i=0;i<(small?14:34);i++){
    const a=15+hash(i,1)*20,b=1.5+(hash(i,2)-.5)*44;
    onSand(a,b,(hash(i,3)-.5)*.3,hash(i,4)*6,(hash(i,5)-.5)*.35,()=>wood(.5+hash(i,6)*.3,.16,2+hash(i,7)*5,0,.12,0,[OAK,PALE,TAR][i%3],{in:0}))
  }
  for(const[a,b,r,l]of[[27,-16,.7,7],[21,18,2.2,8],[32,8,1.2,6]])onSand(a,b,0,r,0,()=>{
    const L=[];
    for(let i=0;i<=8;i++){const t=i/8;L.push([0,-.15+2.6*S(t*2.2),t*l])}
    belt(L,()=>[0,1,0],.55,.55,TAR)
  });
  onSand(23,-22,0,.8,0,()=>{tilt(0,-.4,0,0,0,.25,()=>cannon(0,0,0,0,1))});
  onSand(-20,22,0,2.2,0,()=>tilt(0,.3,0,1.25,0,0,anchor));
  onSand(17.5,21,0,1,0,()=>barrel(0,0,0,1.2,{in:0,rz:.2}));onSand(30,-3.5,0,1,0,()=>crate(0,-.3,0,1.8,.4,{in:0,rz:.25}));
}
function garden(){
  const pinks=['#ff7fa6','#ff8a5c','#ffc04d','#b98cff','#5fd0e6','#ff5f8a','#f2e07a'],greens=['#7fa84a','#5f8f4a','#a3b352'];
  const col=q=>pinks[Math.floor(q*97)%7],n=small?.35:1;
  const sprig=(x,y,z,r,q,s=1,n)=>{
    const t=q*13%1,K=[['stag',.5],['fanc',.75],['anem',1.2],['frill',1.1],['tubes',1.1],['star',1.1],['fern',1]][Math.floor(t*7)];
    grow(K[0],x,y,z,(K[1]+r*K[1])*s,K[0]=='fern'?greens[Math.floor(r*30)%3]:col(q),0,n)
  };
  // on the rails and the shelves along the sides, in clumps
  for(let i=0;i<130*n;i++){
    const c=Math.floor(hash(i,1)*17),z=-44+c*5.2+hash(i,2)*2.6,s=hash(i,3)<.5?1:-1;
    if(z>42||z>19&&z<P.f0+1)continue;
    const y=top(z)+.25,q=hullAt(z,y-.2,s,.2+hash(i,4)*.2);
    sprig(q[0],y,q[2],hash(i,5),hash(i,6),.8)
  }
  for(let i=0;i<150*n;i++){
    const z=-42+Math.floor(hash(i,11)*21)*4+hash(i,12)*2,s=i%3?1:-1,y=[4.9,7.6,9.95,13.9][i%4];
    if(z>40||isGone(z,y+.3,s)||isGone(z,y-.6,s))continue;
    const q=hullAt(z,y,s,-.3),e=[s,(half(z,y-.3)-half(z,y+.3))/.6+.12,0];
    sprig(q[0],y,q[2],hash(i,13)*.8,hash(i,14),.8,e)
  } // straight out of the side: upright ones came through into the rooms
  // on deck, by the walls
  for(let i=0;i<90*n;i++){
    const id=['main','quarter','poop','fore'][i%4],[z0,z1]=[[-12,19],[-28,-15],[-44,-31],[22,38]][i%4],z=mix(z0,z1,hash(i,21)),s=hash(i,22)<.5?1:-1,x=s*(half(z,P[id])-.7-hash(i,23)**2*3);
    if(open(id,x,z)||Math.abs(x)<1.5)continue;
    sprig(x,P[id],z+shift(z,P[id]),hash(i,24)*.7,hash(i,25),.75)
  }
  // up the masts, on the baskets
  for(const m of MASTS)for(const[j,y]of m.tops.entries())for(let i=0;i<9*n;i++){const a=i*2.4+j,r=[1.8,1.1][j];sprig(S(a)*r,y-.08,m.z+.4+C(a)*r,hash(i,31)*.5,hash(i+j*9,m.z),.8)}
  // weed hanging from the yards, the galleries and the bowsprit
  for(const m of MASTS)for(const[j,[y,w]]of m.yards.entries())for(let i=0;i<4*n;i++){const q=m.on[j]((hash(i,y)-.5)*w*.86);grow('vine',q[0],q[1]-.15,q[2],.8+hash(y,i)*.9,greens[i%3],0)}
  for(let i=0;i<10*n;i++)grow('vine',mix(-8,8,i/9),P.main-.3,TZ(P.main)-2.1,.7+hash(i,3)*.5,greens[i%3],PI);
  for(let i=0;i<6*n;i++){const t=.45+i*.09;grow('vine',0,mix(18.6,33.5,t)-.3,mix(32,68,t),.7+hash(i,8)*.5,greens[i%3],PI/2)}
  // round the ship on the sand
  const v=new T.Vector3,sand=(kd,a,b,s,c)=>{if(FLOTSAM.near(a,b,.8))return;v.set(a,bed(a,b)-.12,b).applyMatrix4(levelM);grow(kd,v.x,v.y,v.z,s,c)};
  for(let i=0;i<170*n;i++){
    const c=Math.floor(hash(i,41)*26),g=c/26*TAU+(hash(i,42)-.5)*.16,r=1.14+hash(c,43)*.35+hash(i,44)*.12,a=S(g)*17*r,b=C(g)*50*r;
    if(a>14&&Math.abs(b-2)<17)continue;
    const q=hash(i,45),r2=hash(i,46),K=[['stag',.8],['frill',1.4],['fanc',1.1],['barrel',1],['fern',1.3],['anem',1.5]][Math.floor(q*6)];
    sand(K[0],a,b,K[1]*(.7+r2*.9),K[0]=='fern'?greens[i%3]:col(r2))
  }
  for(let i=0;i<34*n;i++){
    const c=i%6,g=c/6*TAU+.4+(hash(i,51)-.5)*.2;
    if(S(g)>.3&&Math.abs(C(g))<.62)continue;
    sand('gkelp',S(g)*34+(hash(i,52)-.5)*7,C(g)*62+(hash(i,53)-.5)*7,.7+hash(i,54)*.5,['#8c9e3d','#a3a83f','#6f8f3f'][i%3])
  }
}

/* ---------- making it, piece by piece ---------- */
function*parts(s){
  small=!!s;
  const p=(n,at,r,see,f)=>{k=new Kit;f();return{n,kit:k,at,r,see}};
  yield p('hull',[0,12,0],55,0,hull);
  for(const e of[-1,1])yield p('planks '+e,[0,12,0],55,0,()=>planks(e));
  yield p('trim',[0,12,0],55,0,trim);
  yield p('ribs',[0,8,0],48,170,ribs);
  for(const[id,z0,z1]of DECKS){
    const out=id=='main'||id=='poop'||id=='quarter'||id=='fore';
    yield p('deck '+id,[0,P[id],(z0+z1)/2],46,id=='hold'?120:0,()=>deck(id,z0,z1,out?PALE:OAK,out&&id!='main'?0:id=='main'?-.12:IN,IN))
  }
  yield p('stern',[0,20,-48],16,0,stern);
  yield p('bow',[0,20,52],20,0,bow);
  yield p('topside',[0,18,0],42,130,topside);
  yield p('rigging',[0,36,5],45,0,rigging);
  yield p('sand',[22,3,0],36,120,strewn);
  for(const[n,z,r,f]of[['hold',0,20,hold],['vault',-30,9,vault],['brig',24,8,brig],['guns',0,20,guns],['officers',-32,14,officers],['crew',29,9,crew],['galley',29,10,galley],['mess',-21,9,mess],['captain',-37,11,captain],['bedroom',-38,10,bedroom]])yield p(n,[0,12,z],r,n=='hold'?110:n=='captain'?80:46,f);
  yield*FLOTSAM.parts({small,p,wood,pole,rope,belt,gold,lathe,ball,chest,crate,barrel,heap,goblet,crown,candle,anchor,basket,onSand,tilt,bed,grow,sails,
    c:{OAK,TAR,PALE,BLUE,RED,GOLD,BRASS,IRON,ROPE,LINEN},
    get k(){return k},
    // between the ship's own space and level space: 1 to level, -1 back
    level:(v,d)=>new T.Vector3(...v).applyMatrix4(d>0?tiltM:levelM).toArray(),
    flat(f){const o=k.o;k.o=o.clone().multiply(levelM);f();k.o=o},
    scaled(q,f){const o=k.o;k.o=o.clone().multiply(new T.Matrix4().makeScale(q,q,q));f();k.o=o},
    rail:hullAt(-33,top(-33),1),   // where the fallen mast leans
    hawse:hullAt(36,14.4,1,-.1)}); // where the chain comes out of her side
  garden();
  api.made=true
}
// the mouth of the cannon that lies on the sand, pointing along +z: the moray lives in it (js/game/morays.js)
const muzzle=()=>{
  const at=(...a)=>new T.Matrix4().compose(new T.Vector3(...a),new T.Quaternion(),new T.Vector3(1,1,1)),turn=(x,y,z)=>new T.Matrix4().makeRotationFromEuler(new T.Euler(x,y,z));
  return worldM.clone().multiply(levelM).multiply(at(23,bed(23,-22),-22)).multiply(turn(0,.8,0)).multiply(at(0,-.4,0)).multiply(turn(0,0,.25)).multiply(at(0,1.12,2.15))
};
const api={PLAN,ground,near,littered,calm,solid,parts,toShip,toWorld,worldM,muzzle,lamps,plants,sails,DESK,made:false,site:null,
  // is this spot (in the ship's own space) in one of the rooms? Nothing that grows outside may reach in here
  columns:()=>HULL,                                 // the whole hull as upright columns: small fish part round it (js/game/fish.js)
  depth:(x,y,z)=>Math.abs(x)-half(unshift(y,z),y), // how far outside the planks
  indoors(x,y,z){
    const h=unshift(y,z),c=h<P.p0-.8?P.poop:h<P.q0-.8?P.quarter:h>P.f0+.8?P.fore:P.main;
    return h>P.stern+1&&h<42&&y>P.hold&&y<c-.4&&Math.abs(x)<half(h,y)-.5&&!(x>0&&gash(h,y,Math.round(y))>-.9)
  },
  board:[0,14.65,TZ(14.65)-.22],rake:-.17,
  relic:[0,P.main+2.35,-37]};
// for what fell off her on the way down (js/game/wreckage.js): a model of its own, made with the same tools
api.C={OAK,TAR,PALE,BLUE,RED,GOLD,BRASS,IRON};
api.craft=(f,tiny)=>{
  const was=[k,small];
  k=new Kit;
  small=!!tiny;
  f({k,wood,pole,rope,belt,gold,lathe,ball,chest,crate,barrel,anchor,basket,tilt});
  const mine=k;
  [k,small]=was;
  return mine
};
// the two books of the captain's log: on the table of the long room, and just inside the captain's door
const LOGS=[[3.9,P.main+1.27,-24.4],[1.75,P.main+1.27,-30.7]];
api.logs=LOGS;
const HULL=[...Array(13)].map((_,i)=>{const z=-44+i*7,q=toWorld(0,9,z+shift(z,9)),h=z<P.p0+3?29:z<P.q0+3?25:z>P.f0-3?24:19;return{x:q.x,z:q.z,r:half(cl(z,-44,40),13)+.7,y:P.y,h}});
const w3=(x,y,z)=>{const v=new T.Vector3(x,y,z).applyMatrix4(tiltM);return[v.x,v.y-bed(0,0),v.z]};
api.placed=w3; // a spot on the ship, measured from the sand under its middle, as finds and crates want it
PLACES.list.galleon={
  name:'The Greedy Magpie',sub:'A pirate galleon that stole one shiny thing too many',
  r:60,h:56,at:P.at,ry:P.ry,
  own:1,           // it shapes its own ground and is drawn by game/galleon.js
  ground,reach:P.reach,
  mk(){},
  // n: the number a find is saved under, so 0 to 2 (older notes that no longer fit the story) stay unused.
  // The logs are Tyler's story (Dec 29 2026), word for word, and PAM reads them: the same words are in js/lines.js (magpielog1, magpielog2)
  finds:[
    {at:w3(0,P.gun+2.1,31.5),name:'Card game, unfinished',txt:'"Whoever wins this hand gets the parrot. Whoever loses also gets the parrot. The parrot knows eleven words and ten are about me."',n:3},
    {at:w3(...LOGS[0]),n:4,log:1,still:1,mk:LORE.book,lie:()=>api.worldM,name:'Captain\'s log',
      txt:'"We found a treasure hidden in a cave in Crete, and a mysterious artifact with it. I have never seen anything like it. It just won\'t stop humming."'},
    {at:w3(...LOGS[1]),n:5,log:2,still:1,mk:LORE.book,lie:()=>api.worldM,name:'Captain\'s log, last entry',
      txt:'"We\'ve lost five men to disease, and we\'re limping home. Bad luck has followed us ever since we found that artifact. I have to go. There\'s a monster storm coming."'}
  ]
};
return api})();
