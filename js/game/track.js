/* ---------- The line a monorail track follows: wide curves and gentle slopes ----------
   pick() finds the calmest way between two stations. It is made of straights and wide arcs, like a real railway (arcs, and search
   where buildings are in the way). rise() then lifts it off the sand: like a taut string over the hills, so a track climbs at most
   once or twice instead of following every bump. pace() is how fast a train may go at each point.
   Tracks are not saved, only which stations they join, so changing this changes the tracks in old saves too. */
const TRACK=(()=>{
const STEP=2,          // metres between the points of a track
  STEEP=.08,           // the steepest a new track may be: 8 m up in 100 m
  FLAT=19,             // level beside a platform, this long
  OVER=6,              // this much higher where it crosses another track
  SIDE=2.6,            // how hard a train may push you to the side in a curve
  EASE=1.6;            // how gently it slows down for one
const dist=(p,q)=>Math.hypot(p.x-q.x,p.z-q.z);
// the same line again, with points the same distance apart
function even(P){
  const cum=[0];
  for(let i=1;i<P.length;i++)cum.push(cum[i-1]+dist(P[i],P[i-1]));
  const len=cum[P.length-1],n=Math.max(8,Math.round(len/STEP)),L=[];
  for(let i=0,j=0;i<=n;i++){
    const d=len*i/n;
    while(j<P.length-2&&cum[j+1]<d)j++;
    const t=(d-cum[j])/((cum[j+1]-cum[j])||1);
    L.push({x:mix(P[j].x,P[j+1].x,t),z:mix(P[j].z,P[j+1].z,t)})
  }
  L.len=len;
  return L
}
// flattens the jerk where a straight becomes a curve
function soften(P){
  let L=P;
  for(let r=0;r<2;r++)L=L.map((p,i)=>{
    const h=Math.min(3,i,L.length-1-i);
    let x=0,z=0;
    for(let k=-h;k<=h;k++){x+=L[i+k].x;z+=L[i+k].z}
    return{x:x/(2*h+1),z:z/(2*h+1)}
  });
  return L
}

/* ---- a way made only of straights and arcs of radius R ----
   A pose is {x, z, h}: a place and the heading there, where h=0 points along +z and grows towards +x */
const full=v=>(v%(2*PI)+2*PI)%(2*PI);
function along(p,turn,d,R){
  if(!turn)return{x:p.x+Math.sin(p.h)*d,z:p.z+Math.cos(p.h)*d,h:p.h};
  const h=p.h+turn*d/R;
  return{x:p.x-turn*R*(Math.cos(h)-Math.cos(p.h)),z:p.z+turn*R*(Math.sin(h)-Math.sin(p.h)),h}
}
// the ways to turn, go straight and turn again so that you arrive at q with its heading: [first turn, second turn, their lengths]
function arcs(p,q,R){
  const L=[];
  for(const u of[1,-1])for(const v of[1,-1]){
    // the middle of the first and of the last curve
    const cx=p.x+u*R*Math.cos(p.h),cz=p.z-u*R*Math.sin(p.h),ex=q.x+v*R*Math.cos(q.h),ez=q.z-v*R*Math.sin(q.h),
      dx=ex-cx,dz=ez-cz,D=Math.hypot(dx,dz),t=Math.atan2(dx,dz);
    let h,s;
    if(u==v){h=t;s=D}
    else{
      if(D<2*R)continue;
      s=Math.sqrt(D*D-4*R*R);
      h=t+u*Math.atan2(2*R,s)
    }
    const a=full(u*(h-p.h)),b=full(v*(q.h-h)),A=a>2*PI-1e-4?0:a,B=b>2*PI-1e-4?0:b;
    L.push({parts:[[u,A*R],[0,s],[v,B*R]],len:(A+B)*R+s,R})
  }
  return L
}
// points along such a way, STEP apart
function walk(p,parts,R){
  const L=[p];
  for(const[t,d]of parts){
    const n=Math.ceil(d/STEP);
    for(let i=1;i<=n;i++)L.push(along(p,t,d*i/n,R));
    if(n)p=along(p,t,d,R)
  }
  return L
}
// is all of it clear? Stops at the first thing in the way
function free(p,parts,R,clear){
  for(const[t,d]of parts){
    for(let x=STEP;x<d;x+=STEP)if(!clear(along(p,t,x,R)))return false;
    if(d)p=along(p,t,d,R);
    if(!clear(p))return false
  }
  return true
}
/* round buildings: small moves of 6 m, straight or along an arc, always on from the most promising place, until arcs() reaches the end */
function search(p,q,R,clear,dear,max){
  const M=6,TURN=M/R,N=Math.round(2*PI/TURN),seen=new Set,heap=[],far=s=>Math.hypot(q.x-s.x,q.z-s.z);
  const put=(v,s)=>{let i=heap.push([v,s])-1;while(i){const k=(i-1)>>1;if(heap[k][0]<=v)break;[heap[i],heap[k]]=[heap[k],heap[i]];i=k}};
  const take=()=>{
    const r=heap[0],e=heap.pop();
    if(heap.length){
      heap[0]=e;
      for(let i=0;;){let k=2*i+1;if(k>=heap.length)break;if(k+1<heap.length&&heap[k+1][0]<heap[k][0])k++;if(heap[k][0]>=e[0])break;[heap[i],heap[k]]=[heap[k],heap[i]];i=k}
    }
    return r[1]
  };
  put(far(p),{...p,g:0,up:null,t:0});
  for(let n=0;heap.length&&n<max;n++){
    const s=take(),j=Math.round(s.x/3)+','+Math.round(s.z/3)+','+Math.round(full(s.h)/TURN)%N;
    if(seen.has(j))continue;
    seen.add(j);
    if(n%6==0||far(s)<R*3){
      for(const w of arcs(s,q,R).sort((a,b)=>a.len-b.len)){
        if(!free(s,w.parts,R,clear))continue;
        const L=walk(s,w.parts,R),P=[];
        for(let c=s;c.up;c=c.up)P.unshift(along(c.up,c.t,M/3,R),along(c.up,c.t,M/1.5,R),c);
        return[p,...P,...L.slice(1)]
      }
    }
    for(const t of[0,1,-1]){
      const e=along(s,t,M,R);
      if(!clear(e)||!clear(along(s,t,M/2,R)))continue;
      const g=s.g+M*(1+dear(e))+(t?1.2:0)+(t!=s.t?1:0);
      put(g+far(e),{...e,g,up:s,t})
    }
  }
  return null
}
const slope=(Y,ds)=>Y.reduce((m,y,i)=>i?Math.max(m,Math.abs(y-Y[i-1])/ds):0,0);
/* heights: ya and yb are the platforms, low is how low each point may be. The line is the tightest string over everything in the way,
   with its bends rounded off. Of all lines that clear what is below, none has a smaller steepest part */
function level(ya,yb,low,len){
  const n=low.length-1,ds=len/n;
  let best=null;
  for(const half of[6,4,2,1]){
    const flat=Math.ceil(FLAT/ds),a=Math.min(flat+2*half,n>>1),b=Math.max(n-flat-2*half,(n>>1)+1),L=low.slice();
    let Y=null,under=0;
    for(let go=0;go<8;go++){
      // the string: always on to the point that is highest seen from here
      Y=new Array(n+1).fill(0);
      const top=i=>i<=a?ya:i>=b?yb:L[i];
      let i=a;
      while(i<b){
        let j=b,s=-1e9;
        for(let k=i+1;k<=b;k++){const v=(top(k)-top(i))/(k-i);if(v>=s){s=v;j=k}}
        for(let k=i;k<=j;k++)Y[k]=top(i)+s*(k-i);
        i=j
      }
      for(let k=0;k<=n;k++)if(k<=a)Y[k]=ya;else if(k>=b)Y[k]=yb;
      for(let r=0;r<2;r++){
        const O=Y.slice();
        for(let k=0;k<=n;k++){let v=0;for(let q=-half;q<=half;q++)v+=O[clamp(k+q,0,n)];Y[k]=v/(2*half+1)}
      }
      under=0;
      for(let k=flat+1;k<n-flat;k++){const v=low[k]-Y[k];if(v>.02){L[k]=Math.max(L[k],low[k])+v;under=Math.max(under,v)}}
      if(under<.3)break
    }
    const q={Y,under,steep:slope(Y,ds)};
    if(!best||q.under<best.under-.3)best=q;
    if(best.under<.3)break
  }
  return best
}
/* the fastest a train may go at each point, slowing down in good time before a curve */
function pace(pts,len){
  const n=pts.length-1,ds=len/n,V=new Array(n+1).fill(99),turn=(p,q)=>Math.atan2(q.x-p.x,q.z-p.z);
  for(let i=3;i<n-2;i++){
    const d=Math.abs(Math.atan2(Math.sin(turn(pts[i],pts[i+3])-turn(pts[i-3],pts[i])),Math.cos(turn(pts[i],pts[i+3])-turn(pts[i-3],pts[i]))));
    V[i]=Math.max(4.5,Math.sqrt(SIDE*3*ds/(d+1e-6)))
  }
  for(let i=1;i<=n;i++)V[i]=Math.min(V[i],Math.sqrt(V[i-1]**2+2*EASE*ds));
  for(let i=n-1;i>=0;i--)V[i]=Math.min(V[i],Math.sqrt(V[i+1]**2+2*EASE*ds));
  return V
}
// the tightest curve, as metres from the middle of it to the track
function tight(pts,len){
  const ds=len/(pts.length-1);
  let r=999;
  for(let i=3;i<pts.length-3;i++){
    const a=Math.atan2(pts[i].x-pts[i-3].x,pts[i].z-pts[i-3].z),b=Math.atan2(pts[i+3].x-pts[i].x,pts[i+3].z-pts[i].z);
    r=Math.min(r,3*ds/(Math.abs(Math.atan2(Math.sin(b-a),Math.cos(b-a)))+1e-6))
  }
  return r
}
/* ---- choosing ----
   Each station has four places a track can leave from (MONO.slots). This looks at ways between all of them and takes the calmest.
   Places from a save are kept, unless another track has them or there is no calm way from there */
const rough=p=>Math.max(0,p.steep-.04)*900+Math.max(0,p.steep-STEEP)*4000+Math.max(0,14-p.tight)*4+p.under*60;
const calm=p=>rough(p)+(loops(p)?400:0);
// does it run over itself, like a figure 8?
const loops=P=>P.some((p,i)=>{for(let j=i+6;j<P.length;j+=1)if(dist(p,P[j])<3.5)return true;return false});
const OK=20; // calm enough to stop looking
function pick(a,b,sa,sb){
  if(!a.m||!b.m)return plain(a,b,sa,sb);
  const p=find(a,b,sa,sb,true);
  if(p&&calm(p.pts)<OK*2)return p;
  const q=find(a,b,sa,sb);
  return(p&&q?p.v<=q.v?p:q:p||q)||plain(a,b,sa,sb)
}
// apart: stay clear of the other tracks. Without it a track may cross them, high enough for their trains to pass below
function find(a,b,sa,sb,apart){
  const rails=city.l.flatMap(l=>l.pts.filter((p,i)=>i%2==0));
  const ya=deck(a),yb=deck(b),top=Math.max(ya,yb)-.6,
    pose=(s,k,back)=>{
      const q=MONO.berth(s,k),h=Math.atan2(q.lead.x-q.out.x,q.lead.z-q.out.z);
      return{...q,s:k,x:q.lead.x,z:q.lead.z,h:back?h+PI:h}
    },
    // round what is higher than the platforms, and over the rest
    ob=city.b.map(q=>[q.x,q.z,TYPES[q.t].r+2.6]).concat(feetL.filter(q=>q.y+q.h>top).map(q=>[q.x,q.z,q.r+2.4]),
      apart?rails.map(p=>[p.x,p.z,5]):[]),
    known=new Map,
    at=(x,z)=>{
      const j=Math.round(x)*4096+Math.round(z);
      let v=known.get(j);
      if(v==null)known.set(j,v=!ob.some(o=>Math.hypot(o[0]-x,o[1]-z)<o[2]));
      return v
    };
  const A=MONO.slots(a,b).map(k=>pose(a,k)),B=MONO.slots(b,a).map(k=>pose(b,k,1)),
    // right beside its own platform a track may pass what is close by
    clear=(p,q)=>s=>Math.hypot(s.x-p.x,s.z-p.z)<4||Math.hypot(s.x-q.x,s.z-q.z)<4||at(s.x,s.z),
    // how high the sand may be for a track that climbs gently from both ends
    ground=new Map,
    low=(p,q)=>s=>{
      const j=Math.round(s.x/2)*4096+Math.round(s.z/2);
      let y=ground.get(j);
      if(y==null)ground.set(j,y=H(s.x,s.z)+5);
      return y<Math.min(ya+Math.hypot(s.x-p.x,s.z-p.z)*STEEP*.85,yb+Math.hypot(s.x-q.x,s.z-q.z)*STEEP*.85)+.3
    },
    dear=s=>Math.max(0,H(s.x,s.z)+4-top)*.12;
  let best=null;
  // two tracks on the same side of a platform work, but their trains have to wait for each other
  const share=(p,q)=>(MONO.taken(a,p.s^2)+MONO.taken(b,q.s^2))*45;
  const offer=(L,p,q)=>{
    const pts=rise(even(soften(even([p.in,p.out,...L,q.out,q.in]))),ya,yb,rails),
      v=calm(pts)+pts.len*.15+(MONO.taken(a,p.s)+MONO.taken(b,q.s))*300+share(p,q)+(sa!=null&&(p.s!=sa||q.s!=sb)?25:0);
    if(!best||v<best.v)best={v,pts,sa:p.s,sb:q.s}
  };
  const all=A.flatMap(p=>B.map(q=>[p,q])),mine=sa!=null?all.filter(([p,q])=>p.s==sa&&q.s==sb&&!MONO.taken(a,sa)&&!MONO.taken(b,sb)):[];
  for(const set of mine.length?[mine,all]:[all]){
    const W=set.flatMap(([p,q])=>[34,24,16].flatMap(R=>arcs(p,q,R).map(w=>({w,p,q})))).sort((x,y)=>x.w.len-y.w.len);
    let n=0;
    for(const{w,p,q}of W){
      if(!free(p,w.parts,w.R,clear(p,q)))continue;
      offer(walk(p,w.parts,w.R),p,q);
      if(++n>40)break
    }
    if(best&&calm(best.pts)<OK)return best;
    // first round the hills as well, then only round the buildings
    for(const[R,hills]of[[24,1],[16,1],[16,0],[10,0]]){
      for(const[p,q]of set.slice().sort((x,y)=>dist(...x)+share(...x)-dist(...y)-share(...y)).slice(0,6)){
        const c=clear(p,q),g=low(p,q),L=search(p,q,R,hills?s=>c(s)&&g(s):c,dear,14000);
        if(L)offer(L,p,q)
      }
      if(best&&calm(best.pts)<OK+(R<16?60:0))return best
    }
  }
  return best
}
// no room for curves, or stations of the old town: the plain way round, with its corners cut
function plain(a,b,sa,sb){
  sa??=MONO.slots(a,b)[0];
  sb??=MONO.slots(b,a)[0];
  const pts=route(a,b,0,sa,sb);
  return pts&&{pts,sa,sb}
}
// lifts a line of points off the sea floor
function rise(P,ya,yb,rails=[]){
  const pts=P.map(p=>new T.Vector3(p.x,0,p.z)),len=P.len,
    // high enough to pass over the sand and the rooms on the way
    low=pts.map(p=>feetL.reduce((h,q)=>(q.sq?offCell(q.x,q.z,p.x,p.z)<1:dist(q,p)<q.r+1)?Math.max(h,q.y+q.h+1.6):h,
      rails.reduce((h,q)=>dist(q,p)<4?Math.max(h,q.y+OVER):h,H(p.x,p.z)+5))),
    {Y,steep,under}=level(ya,yb,low,len);
  pts.forEach((p,i)=>p.y=Y[i]);
  return Object.assign(pts,{steep,under,len,tight:tight(pts,len)})
}
const fast=l=>l.pace[clamp(Math.round(l.s/l.len*(l.pace.length-1)),0,l.pace.length-1)];
/* where the pylons stand: about 24 m apart, beside rather than on rooms and other tracks. Gives numbers of points */
function pylons(pts,lines){
  const n=pts.length-1,L=[],ok=i=>{
    const p=pts[i];
    return!feetL.some(b=>onFeet(b,p.x,p.z,1.3)&&b.y+b.h<p.y+2)&&!lines.some(l=>l.pts.some(q=>q.y<p.y-1&&dist(p,q)<3))
  };
  const gap=Math.max(6,Math.round((n-8)/Math.max(1,Math.round((n-8)/12))));
  for(let i=4;i<=n-4;i+=gap)for(const d of[0,1,-1,2,-2,3,-3,4,-4])if(i+d>2&&i+d<n-2&&ok(i+d)){L.push(i+d);break}
  return L
}
return{STEEP,pylons,loops,tight,pick,rough,rise,pace,fast}
})();
