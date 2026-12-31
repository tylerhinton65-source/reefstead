/* ---------- Free spots for starfish and sea urchins ----------
   Tyler, Dec 28 2026: they sat inside rocks and plants, and two starfish shared one spot.
   SEABED.home(L) settles the ones on the sand of the home reef, SEABED.cling(...) finds a flat enough place on a rock,
   and SEABED.settle(c,G) does the same for a plant square of the wide sea before its plants are made (called by wilds.js
   and oases.js). Each one moves a little until nothing is in its way, or is left out. */
const SEABED=(()=>{
const RING=8,TAU=Math.PI*2,UP=new T.Vector3(0,1,0),n=new T.Vector3,flat=new T.Quaternion,spin=new T.Quaternion,e=new T.Euler;
const REACH={sea5:.46,s_pad:.34,s_urchin:.5}; // how far each one reaches from its middle at size 1
// how far a model reaches sideways close to the ground, at size 1
const feet=new Map;
function foot(g){
  let r=feet.get(g);
  if(r!==undefined)return r;
  const p=g.attributes.position;
  r=0;
  for(let i=0;i<p.count;i++)if(p.getY(i)<.8)r=Math.max(r,Math.hypot(p.getX(i),p.getZ(i)));
  r=Math.min(r,1.3); // kelp and big corals spread wide, but well above the sand
  feet.set(g,r);
  return r
}
// the top of a rock model as a grid of heights, worked out once for each model
const N=44,tops=new Map;
function topOf(g){
  let m=tops.get(g);
  if(m)return m;
  const p=g.attributes.position,ix=g.index,q=[0,0,0].map(()=>new T.Vector3);
  let R=0;
  for(let i=0;i<p.count;i++)R=Math.max(R,Math.abs(p.getX(i)),Math.abs(p.getZ(i)));
  const h=new Float32Array(N*N).fill(-1e9),k=(N-1)/(2*R),T3=[];
  for(let i=0;i<(ix?ix.count:p.count);i+=3){
    q.forEach((v,j)=>v.fromBufferAttribute(p,ix?ix.getX(i+j):i+j));
    const[a,b,c]=q;
    T3.push([a.clone(),b.clone(),c.clone()]);
    const d=(b.z-c.z)*(a.x-c.x)+(c.x-b.x)*(a.z-c.z);
    if(Math.abs(d)<1e-9)continue;
    const lo=o=>Math.max(0,Math.floor((Math.min(a[o],b[o],c[o])+R)*k)),hi=o=>Math.min(N-1,Math.ceil((Math.max(a[o],b[o],c[o])+R)*k));
    for(let x=lo('x');x<=hi('x');x++)for(let z=lo('z');z<=hi('z');z++){
      const X=x/k-R,Z=z/k-R,u=((b.z-c.z)*(X-c.x)+(c.x-b.x)*(Z-c.z))/d,w=((c.z-a.z)*(X-c.x)+(a.x-c.x)*(Z-c.z))/d;
      if(u<-.05||w<-.05||u+w>1.05)continue;
      h[x*N+z]=Math.max(h[x*N+z],u*a.y+w*b.y+(1-u-w)*c.y)
    }
  }
  m={h,k,R,T3};
  tops.set(g,m);
  return m
}
// how high rock o (model g) reaches at x,z
function rockTop(o,g,x,z){
  const m=topOf(g),dx=x-o.x,dz=z-o.z,c=Math.cos(o.r),s=Math.sin(o.r);
  const i=Math.round(((dx*c-dz*s)/o.s+m.R)*m.k),j=Math.round(((dx*s+dz*c)/o.s+m.R)*m.k);
  return i<0||j<0||i>=N||j>=N?-1e9:o.y-.15+m.h[i*N+j]*o.s
}

/* ---- what is in the way: a grid of round spots ---- */
const TILE=6;
const grid=()=>{
  const m=new Map;
  return{
    add(x,y,z,r,rock){
      const o={x,y,z,r,rock},q=Math.ceil(r/TILE);
      const a=Math.floor(x/TILE),b=Math.floor(z/TILE);
      for(let i=a-q;i<=a+q;i++)for(let j=b-q;j<=b+q;j++){
        const k=i+','+j;
        m.has(k)?m.get(k).push(o):m.set(k,[o])
      }
    },
    at:(x,z)=>m.get(Math.floor(x/TILE)+','+Math.floor(z/TILE))||[]
  }
};
const reef=grid();
// in the grass nobody sees them
const grass=(x,z)=>{
  const y=H(x,z);
  return WILDS.grass(x,z,y,WILDS.homeGrass(x,z,y))*PLACES.bare(x,z)>.1
};
// is the sand free here, r metres round x,z? Rocks count with their real shape
function open(g,x,z,r,y){
  for(const o of g.at(x,z)){
    const d=Math.hypot(o.x-x,o.z-z);
    if(!o.rock){
      if(d<o.r+r&&Math.abs(o.y-y)<1.4)return false
    }else if(d<o.r+r)for(let i=0;i<=RING;i++){
      const a=i/RING*TAU,w=i?r:0;
      if(rockTop(o.rock.o,o.rock.g,x+Math.sin(a)*w,z+Math.cos(a)*w)>y-.08)return false
    }
  }
  return true
}
// turns `out` so that a starfish of reach r lies along the ground at x,z. False where the ground is too uneven for it
function lie(high,x,z,r,turn,out){
  const y=high(x,z),dx=(high(x+r,z)-high(x-r,z))/(2*r),dz=(high(x,z+r)-high(x,z-r))/(2*r);
  if(Math.hypot(dx,dz)>1)return false;
  for(let i=0;i<RING;i++){
    const X=Math.sin(i/RING*TAU)*r,Z=Math.cos(i/RING*TAU)*r;
    if(Math.abs(high(x+X,z+Z)-y-dx*X-dz*Z)>.05+r*.06)return false
  }
  out.setFromUnitVectors(UP,n.set(-dx,1,-dz).normalize()).multiply(spin.setFromAxisAngle(UP,turn));
  return true
}
// tries the spot itself and then a widening spiral round it. ok(x,z) says yes or no
function near(x,z,ok,far=6){
  for(let i=0;i<30;i++){
    const a=i*2.4+x,d=i?.5+(far-.5)*i/29:0,X=x+Math.sin(a)*d,Z=z+Math.cos(a)*d;
    if(ok(X,Z))return[X,Z]
  }
  return null
}

/* ---- the home reef ---- */
// one on the sand: {x,z,s,id,turn} gives its matrix, or null when there is no room
function home({x,z,s,id,turn}){
  const r=REACH[id]*s;
  const p=near(x,z,(X,Z)=>!grass(X,Z)&&open(reef,X,Z,r,sandAt(X,Z))&&lie(sandAt,X,Z,r,turn,flat));
  if(!p)return null;
  const y=sandAt(...p);
  reef.add(p[0],y,p[1],r);
  return new T.Matrix4().compose(new T.Vector3(p[0],y-(id=='s_urchin'?.02:0),p[1]),flat,new T.Vector3(s,s,s))
}
// the distance along the line p + t*d to triangle a,b,c, or null
const E1=new T.Vector3,E2=new T.Vector3,P=new T.Vector3,Q=new T.Vector3,S=new T.Vector3;
function hit(p,d,[a,b,c]){
  E1.subVectors(b,a);
  E2.subVectors(c,a);
  P.crossVectors(d,E2);
  const k=E1.dot(P);
  if(Math.abs(k)<1e-9)return null;
  const u=S.subVectors(p,a).dot(P)/k;
  if(u<0||u>1)return null;
  const v=Q.crossVectors(S,E1).dot(d)/k;
  return v<0||u+v>1?null:E2.dot(Q)/k
}
// one on rock o (model g) at a spot chosen by the numbers f(i) from 0 to 1. It has to lie flat there, all arms on the stone
const mid=new T.Vector3,ax=new T.Vector3,az=new T.Vector3,p0=new T.Vector3,q0=new T.Quaternion;
function cling({o,g,s,id,turn,f}){
  const L=topOf(g).T3,R=REACH[id]*s/o.s,tilt=q0.setFromAxisAngle(UP,o.r);
  for(let i=0;i<34;i++){
    const t=L[Math.floor(f(i)*L.length)];
    let u=f(i+50),w=f(i+100);
    if(u+w>1){
      u=1-u;
      w=1-w
    }
    mid.copy(t[0]).multiplyScalar(1-u-w).addScaledVector(t[1],u).addScaledVector(t[2],w);
    n.crossVectors(E1.subVectors(t[1],t[0]),E2.subVectors(t[2],t[0])).normalize();
    if(n.dot(mid)<0)n.negate();
    if(n.y<.12)continue;
    const close=L.filter(q=>q[0].distanceToSquared(mid)<(R*1.3+.35)**2);
    let good=true,h0=0;
    // twice: first along this one face, then along the rock as it really runs under the arms
    for(let pass=0;pass<2&&good;pass++){
      ax.set(n.y,-n.x,0).normalize();
      az.crossVectors(ax,n);
      const h=[];
      for(let j=0;j<=RING*2&&good;j++){
        const a=j/RING*TAU,r=!j?0:j>RING?R*.55:R;
        p0.copy(mid).addScaledVector(ax,Math.sin(a)*r).addScaledVector(az,Math.cos(a)*r);
        let b=null;
        for(const q of close){
          const d=hit(p0,n,q);
          if(d!=null&&(b==null||Math.abs(d)<Math.abs(b)))b=d
        }
        if(b==null||Math.abs(b)>(pass?.09:.4)*R)good=false;
        h.push([Math.sin(a)*r,Math.cos(a)*r,b])
      }
      if(!good)break;
      let sx=0,sz=0,k=0;
      h0=0;
      for(const[x,z,b]of h){
        sx+=x*b;
        sz+=z*b;
        k+=x*x;
        h0+=b/h.length
      }
      if(!pass){
        mid.addScaledVector(n,h0);
        n.addScaledVector(ax,-sx/k).addScaledVector(az,-sz/k).normalize()
      }
    }
    if(!good)continue;
    mid.addScaledVector(n,h0-.01*R).multiplyScalar(o.s).applyQuaternion(tilt);
    n.applyQuaternion(tilt);
    const x=o.x+mid.x,y=o.y-.15+mid.y,z=o.z+mid.z,r=REACH[id]*s;
    if(y-r*Math.hypot(n.x,n.z)<H(x,z)+.08)continue;
    // nothing on it, and no other rock over it
    if(reef.at(x,z).some(q=>q.rock?q.rock.o!=o&&rockTop(q.rock.o,q.rock.g,x,z)>y-r:Math.hypot(q.x-x,q.y-y,q.z-z)<q.r+r))continue;
    reef.add(x,y,z,r);
    flat.setFromUnitVectors(UP,n).multiply(spin.setFromAxisAngle(UP,turn));
    return new T.Matrix4().compose(new T.Vector3(x,y,z),flat,new T.Vector3(s,s,s))
  }
  return null
}

// what is put on the home reef later, like ore and sea grapes, pushes away the ones that lie there. L: [{x,z,r}]
function clear(L){
  const lying=Object.keys(REACH).map(WILDS.kit.geoOf);
  for(const d of decor){
    const id=lying.indexOf(d.im.geometry);
    if(id<0||!d.L[0]?.m)continue;
    const r=REACH[Object.keys(REACH)[id]];
    d.L=d.L.filter(o=>!L.some(p=>Math.hypot(p.x-o.x,p.z-o.z)<p.r+r*o.m.getMaxScaleOnAxis()));
    for(const im of[d.im,d.hi])if(im)im.count=d.L.length;
    d.L.forEach((o,i)=>{
      d.im.setMatrixAt(i,o.m);
      d.im.setColorAt(i,o.c)
    });
    d.im.instanceMatrix.needsUpdate=true;
    if(d.im.instanceColor)d.im.instanceColor.needsUpdate=true
  }
}

/* ---- the wide sea ---- */
// G: what this square is about to grow (kind: [{x,y,z,s,r,rx,rz}]). Starfish and urchins find a free spot or are left out
function settle(c,G,small){
  // a square that was put away and grows again starts afresh
  if(c.lowFor!=c.rocks){
    c.lowFor=c.rocks;
    c.low=[]
  }
  if(small)c.low=c.low.filter(p=>!p.small);
  const K=WILDS.kit,g=grid(),low=c.low,size=K.CELL/2-1.6;
  const add=(kd,o)=>g.add(o.x,H(o.x,o.z),o.z,foot(K.geoOf(kd))*o.s*.85);
  for(const l of['big','small'])for(const{a,kd}of c[l])if(!REACH[kd]&&!/\+$|fine$/.test(kd))for(const o of a)add(kd,o);
  for(const o of c.ore)g.add(o.x,o.y,o.z,1);
  for(const{o,q}of c.rocks)g.add(o.x,H(o.x,o.z),o.z,q);
  for(const kd in G){
    if(REACH[kd])continue;
    // a plant that would grow on one that is here already stays away
    G[kd]=G[kd].filter(o=>K.B[kd]?.solid||!low.some(p=>Math.hypot(p.x-o.x,p.z-o.z)<p.r+foot(K.geoOf(kd))*o.s*.6));
    for(const o of G[kd])add(kd,o)
  }
  for(const p of low)g.add(p.x,H(p.x,p.z),p.z,p.r);
  for(const kd in REACH){
    if(!G[kd])continue;
    G[kd]=G[kd].filter(o=>{
      const r=REACH[kd]*o.s;
      const p=near(o.x,o.z,(x,z)=>Math.abs(x-c.x)<size&&Math.abs(z-c.z)<size&&!grass(x,z)&&open(g,x,z,r,H(x,z))
        &&lie(H,x,z,r,o.r+(o.x*7+o.z*3)%TAU,flat)&&!solidAt(x,H(x,z)+.25,z));
      if(!p)return false;
      [o.x,o.z]=p;
      o.y=H(o.x,o.z)-.02*o.s;
      e.setFromQuaternion(flat);
      o.rx=e.x;
      o.r=e.y;
      o.rz=e.z;
      low.push({x:o.x,z:o.z,r,small});
      g.add(o.x,o.y,o.z,r);
      return true
    })
  }
  for(const kd in G)if(!G[kd].length)delete G[kd]
}
WILDS.settle=settle;
return{foot,reef,open,home,clear,cling,settle,rockTop,REACH}})();
