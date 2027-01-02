/* ---------- City state ---------- */
const city={b:[],l:[],time:.3,all:false};let hold=null,uid=1,dirtyShadow=true,netDirty=true;
const deck=b=>b.m?b.y+STATIONKIT.BEAM:b.y+6.55;
function seat(t,x,z){
  const panel=!SOLARKIT.floats&&SOLARKIT.SHAPE[t],r=panel?panel.foot:TYPES[t].r*.8;
  let hi=-1e9,lo=1e9;
  for(let i=0;i<9;i++){const a=i/8*2*PI,k=i==8?0:r,h=H(x+Math.sin(a)*k,z+Math.cos(a)*k);hi=Math.max(hi,h);lo=Math.min(lo,h)}
  // a solar panel sinks in a little on the high side, and its foot reaches down on the low side (js/solar.js)
  return{y:panel?hi-Math.min(.45,(hi-lo)*.4):hi,slope:hi-lo}
}
function addB(t,x,z,r=0,p=0,pop=true){
  if(t=='turbine')r=POWER.HEAD;
  const b={id:uid++,t,x,z,r,p,y:seat(t,x,z).y,g:model(t),age:pop?0:9,near:0};
  b.g.position.set(x,b.y,z);
  b.g.rotation.y=r;
  b.g.traverse(o=>o.userData.b=b);
  scene.add(b.g);
  city.b.push(b);
  if(FLEET[t])b.subs=FLEET[t].map((f,i)=>mkSub(b,i,f));
  dirtyShadow=true;
  netDirty=true;
  return b
}
function dropB(b){
  if(b.t=='station')GLASS.lose(b);
  scene.remove(b.g);
  (b.subs||[]).forEach(s=>scene.remove(s.m));
  city.b.splice(city.b.indexOf(b),1);
  city.l.filter(l=>l.a==b||l.b==b).forEach(dropL);
  dirtyShadow=true;
  netDirty=true
}
function why(t,x,z,skip){
  const d=TYPES[t],s=seat(t,x,z);
  if(d.vent&&!VENTS.some(v=>Math.hypot(v.x-x,v.z-z)<3))return SMOKERS.where();
  if(!d.vent&&VENTS.some(v=>Math.hypot(v.x-x,v.z-z)<d.r+3))return'Leave the hot vent clear';
  const lone=d.node&&(d.node==2?CARGO:MINES).bad(x,z);
  if(lone)return lone;
  if(Math.hypot(x,z)>WILDS.EDGE-20)return'Too close to the edge of the sea';
  if(NOOKS.taken(x,z,d.r))return'Somebody left something here. Try a little further away';
  if(s.slope>5.5)return'Too steep here';
  if(feetL.some(b=>b.sq?offCell(b.x,b.z,x,z)<d.r+.3:Math.hypot(b.x-x,b.z-z)<d.r+b.r))return'Too close to your base';
  if(VEIL.no(x,z,d.r))return VEIL.no(x,z,d.r);
  if(HARBOR.street(x,z))return'Too close to '+TYPES.harbor.name;
  for(const b of[...city.b,...PLACES.sites])if(b!=skip&&Math.hypot(b.x-x,b.z-z)<TYPES[b.t].r+d.r+.6)return'Too close to the '+TYPES[b.t].name.toLowerCase();
  for(const l of city.l)if(l.a!=skip&&l.b!=skip)for(const q of l.pts)if(Math.hypot(q.x-x,q.z-z)<d.r+1)return'A monorail track runs through here';
  return''
}

PLACES.install({scene,H,Kit,TYPES,BK,build,bakeKit,wet,std,U,small:coarse});
ATLANTIS.site=PLACES.sites.find(b=>b.t=="atlantis");
GALLEON.site=PLACES.sites.find(b=>b.t=='galleon');
CARRIER.site=PLACES.sites.find(b=>b.t=='wreck');
HARBOR.site=PLACES.sites.find(b=>b.t=='harbor');
BABYLON.site=PLACES.sites.find(b=>b.t=='babylon');
for(const b of PLACES.sites)b.g.traverse(o=>{if(o.userData)o.userData.site=1});

/* ---------- Monorail ---------- */
function route(a,b,floor,sa,sb){ // grid search around buildings, then rounded corners
  const A=!floor&&MONO.berth(a,sa),B=!floor&&MONO.berth(b,sb),a0=a,b0=b; // stations in a base: the track starts along the platform
  if(A)a=A.lead;
  if(B)b=B.lead;
  const near0=[a.x,a.z,b.x,b.z].every(v=>Math.abs(v)<108),ox=near0?0:Math.round((a.x+b.x)/6)*3,oz=near0?0:Math.round((a.z+b.z)/6)*3,
    C=Math.max(3,Math.ceil(Math.max(Math.abs(a.x-b.x),Math.abs(a.z-b.z))/66)),N=76, // bigger steps for a long line, so both ends fit the grid
    o=v=>Math.round(v/C)+N/2,w=i=>(i-N/2)*C,ob=city.b.filter(q=>q.m||q!=a0&&q!=b0).map(q=>[q.x,q.z,TYPES[q.t].r+2.6])
      .concat(feetL.filter(q=>floor||q.y+q.h>H(q.x,q.z)+9).map(q=>[q.x,q.z,q.r+1.4]));
  const free=(x,z)=>!ob.some(q=>Math.hypot(q[0]-x,q[1]-z)<q[2])&&(floor||CRAG.lane(x,z));
  const s=o(a.x-ox)+o(a.z-oz)*N,e=o(b.x-ox)+o(b.z-oz)*N,G=new Float32Array(N*N).fill(1e9),F=new Int32Array(N*N).fill(-1),done=new Uint8Array(N*N),open=[[0,s]];
  G[s]=0;
  while(open.length){
    let bi=0;
    for(let i=1;i<open.length;i++)if(open[i][0]<open[bi][0])bi=i;
    const[,c]=open.splice(bi,1)[0];
    if(c==e)break;
    if(done[c])continue;
    done[c]=1;
    const cx=c%N,cz=c/N|0;
    for(let dx=-1;dx<2;dx++)for(let dz=-1;dz<2;dz++){
      if(!dx&&!dz)continue;
      const x=cx+dx,z=cz+dz;
      if(x<0||z<0||x>=N||z>=N)continue;
      const n=x+z*N;
      if(done[n]||n!=e&&!free(w(x)+ox,w(z)+oz))continue;
      const g=G[c]+Math.hypot(dx,dz)+Math.abs(H(w(x)+ox,w(z)+oz)-H(w(cx)+ox,w(cz)+oz))*.12;
      if(g<G[n]){G[n]=g;F[n]=c;open.push([g+Math.hypot(x-e%N,z-(e/N|0)),n])}
    }
  }
  if(F[e]<0)return floor||CRAG.blind?null:CRAG.through(()=>route(a0,b0,floor,sa,sb));
  let P=[];
  for(let c=e;c>=0;c=F[c])P.unshift({x:w(c%N)+ox,z:w(c/N|0)+oz});
  P[0]={x:a.x,z:a.z};
  P[P.length-1]={x:b.x,z:b.z};
  const see=(p,q)=>{const d=Math.hypot(q.x-p.x,q.z-p.z);for(let t=0;t<=d;t+=1)if(!free(mix(p.x,q.x,t/d),mix(p.z,q.z,t/d)))return false;return true};
  const Q=[P[0]];
  for(let i=0;i<P.length-1;){let j=P.length-1;while(j>i+1&&!see(P[i],P[j]))j--;Q.push(P[j]);i=j}
  // step in from each platform's core
  const inn=(p,q)=>{const d=Math.hypot(q.x-p.x,q.z-p.z)||1;return{x:p.x+(q.x-p.x)/d*2.3,z:p.z+(q.z-p.z)/d*2.3}};
  if(A)Q.unshift(A.in,A.out);else Q[0]=inn(Q[0],Q[1]);
  if(B)Q.push(B.out,B.in);else Q[Q.length-1]=inn(Q[Q.length-1],Q[Q.length-2]);
  let W=Q;
  for(let k=0;k<4;k++){
    const X=[W[0]];
    for(let i=0;i<W.length-1;i++){const p=W[i],q=W[i+1];if(i)X.push({x:mix(p.x,q.x,.25),z:mix(p.z,q.z,.25)});if(i<W.length-2)X.push({x:mix(p.x,q.x,.75),z:mix(p.z,q.z,.75)})}
    X.push(W[W.length-1]);
    W=X
  }
  let len=0;
  const cum=[0];
  for(let i=1;i<W.length;i++)cum.push(len+=Math.hypot(W[i].x-W[i-1].x,W[i].z-W[i-1].z));
  const n=Math.max(8,Math.round(len/2)),pts=[];
  for(let i=0,j=0;i<=n;i++){
    const d=len*i/n;
    while(j<W.length-2&&cum[j+1]<d)j++;
    const t=(d-cum[j])/((cum[j+1]-cum[j])||1);
    pts.push(new T.Vector3(mix(W[j].x,W[j+1].x,t),0,mix(W[j].z,W[j+1].z,t)))
  }
  if(floor){pts.forEach(p=>p.y=H(p.x,p.z));return pts}
  pts.len=len;
  return TRACK.rise(pts,deck(a0),deck(b0))
}
// hard: only if it is not too steep. If it is, you get {steep} back and no track
function addL(a,b,sa,sb,hard){
  if(a==b||city.l.some(l=>l.a==a&&l.b==b||l.a==b&&l.b==a))return null;
  const way=TRACK.pick(a,b,sa,sb);
  if(!way||hard&&way.pts.steep>TRACK.STEEP+.005)return hard&&way?{steep:way.pts.steep}:null;
  ({sa,sb}=way);
  const pts=way.pts;
  // where another track already runs along the same side of a platform, this one lies inside it
  const side=(b,s)=>b.m&&(MONO.taken(b,s)||MONO.taken(b,s^2)),shared=side(a,sa)||side(b,sb);
  const g=new T.Group(),cv=new T.CatmullRomCurve3(pts),n=pts.length*2,k=new Kit,on=TRACK.pylons(pts,city.l);
  // twice as many points as the way itself, so the beam is smooth in curves
  RAILKIT.beam(k,Array.from({length:n-1},(_,i)=>cv.getPoint(i/(n-2))),on.map(i=>i*2),shared?.035:0);
  for(const i of on){
    const p=pts[i],q=pts[i+1],y=H(p.x,p.z);
    RAILKIT.pylon(k,p.x,y,p.z,Math.atan2(q.x-p.x,q.z-p.z),p.y-y)
  }
  g.add(build(bakeKit(k)));
  const len=cv.getLength(),nc=clamp(Math.floor((len-7)/6.500),2,a.m||b.m?3:4),cars=Array.from({length:nc},(_,i)=>{const m=vehicle(i&&i<nc-1?'trainMid':'trainNose');m.traverse(o=>{o.castShadow=false});g.add(m);return m});
  cv.arcLengthDivisions=Math.max(200,n*2);
  cv.updateArcLengths();
  const l={a,b,sa,sb,pts,pace:TRACK.pace(pts,pts.len),g,cv,len,cars,s:len*R(),d:1,v:0,wait:0};
  cars.forEach(c=>c.traverse(o=>o.userData.train=l));
  scene.add(g);
  city.l.push(l);
  dirtyShadow=true;
  return l
}
function dropL(l){
  GLASS.lose(l);
  scene.remove(l.g);
  l.g.traverse(o=>{if(o.geometry&&!o.userData.train)o.geometry.dispose()});
  city.l.splice(city.l.indexOf(l),1);
  if(ride&&ride.o==l)stopRide();
  dirtyShadow=true
}
const va=new T.Vector3,vb=new T.Vector3,vc=new T.Vector3;
// how far from the ends of the track a train stops: with its middle at the platform doors
const trainEnds=l=>[l.a,l.b].map(b=>Math.min(b.m?STATIONKIT.HALF:l.cars.length*5.150/2+.4,l.len*.49));
// a train on its own, a moment further. end: how far to the stop. rush: called by somebody who waits (MONO.call), so it hurries
function trainGo(l,end,dt){
  const want=clamp(end*.8+.5,.5,l.rush||Math.min(13,TRACK.fast(l)));
  l.v+=clamp(want-l.v,-14*dt,(l.rush?14:5)*dt);
  l.s+=l.d*l.v*dt
}
function moveTrain(l,dt){
  const L=5.150,nc=l.cars.length,[e0,e1]=trainEnds(l),stay=MONO.held(l,l.d>0?l.b:l.a)?24:0,end=Math.max(0,(l.d>0?l.len-e1-l.s:l.s-e0)-stay);
  if(TRAIN.drives(l))TRAIN.drive(l,dt);
  else if(l.wait>0&&!POWER.on(l.a))return; // no power: wait at the platform
  else if(l.wait>0){l.wait-=dt;if(l.wait<=0)l.d*=-1}else{
    trainGo(l,end,dt);
    if(end<.15){l.v=0;if(!stay){l.wait=l.rush?14:4;l.rush=0}}
  }
  l.s=clamp(l.s,e0,l.len-e1);
  l.cars.forEach((c,i)=>{
    const u=clamp((l.s+((nc-1)/2-i)*L)/l.len,.001,.999);
    l.cv.getPointAt(u,va);
    l.cv.getTangentAt(u,vb);
    c.position.copy(va);
    c.position.y+=.2;
    if(i==nc-1)vb.negate();
    c.lookAt(vc.copy(c.position).add(vb))
  })
}

/* ---------- Submarines ---------- */
const FLEET={
  dock:[{v:'taxi',x:-2.150,y:3.300,z:2.600,sp:7.500,q:3.500},{v:'taxi',x:2.150,y:3.300,z:2.900,sp:7,q:3.5}],
  yard:[{v:'cargo',x:0,y:6,z:14.500,sp:5,q:8}],
  aqua:[{v:'manta',x:0,y:8,z:14.500,sp:6,q:7}]
};
function mkSub(dock,i,f){
  const m=vehicle(f.v);
  m.traverse(o=>o.castShadow=false);
  scene.add(m);
  const s={dock,i,f,m,t:0,wait:2+i*7,cv:null,home:true};
  m.traverse(o=>o.userData.sub=s);
  berth(s,m.position);
  m.rotation.y=dock.r;
  return s
}
function berth(s,v){
  const b=s.dock,{x,y,z}=s.f;
  return v.set(b.x+Math.cos(b.r)*x+Math.sin(b.r)*z,Math.max(b.y,H(b.x+Math.sin(b.r)*z,b.z+Math.cos(b.r)*z))+y,b.z-Math.sin(b.r)*x+Math.cos(b.r)*z)
}
/* What an errand sub has to stay clear of: rooms, towers, skybridges, buildings, landmarks and monorail tracks.
   [x, z, half width of a square or radius, bottom, top, 1 for a square] */
function inWay(s){
  const L=[];
  for(const f of feetL)L.push([f.x,f.z,f.sq?2.6:f.r,f.y,f.y+f.h,f.sq]);
  // roofs and masts on top of the towers. The spire's needle is the tallest
  for(const m of base.m)if(SKYP(m.t)&&!DOME(m.t)&&!cm.has(key(m.i,m.k,m.l+1)))for(const[i,k]of cellsOf(m))L.push([i*CE,k*CE,2.6,m.y0+m.l*LV,m.y0+m.l*LV+(m.t=='spire'?24:SKYP(m.t).tall||8),1]);
  for(const q of CRAG.all((s.dock||cam.position).x,(s.dock||cam.position).z,150))L.push(...CRAG.posts(q));
  for(const b of[...city.b,...PLACES.sites])if(b!=s.dock&&!b.m)L.push([b.x,b.z,TYPES[b.t].r,b.y-9,b.y+TYPES[b.t].h]);
  for(const l of city.l)for(const p of l.pts)L.push([p.x,p.z,1.3,p.y-1.5,p.y+3.4]);
  return L
}
const SUBR={cargo:5.5,manta:5}; // half a sub's length, with a little to spare. A taxi: 3.4
const bumps=(o,p,r)=>{
  if(p.y>o[4]+2.2||p.y<o[3]-2)return false;
  const x=Math.abs(p.x-o[0]),z=Math.abs(p.z-o[1]);
  return o[5]?Math.hypot(Math.max(0,x-o[2]),Math.max(0,z-o[2]))<r:Math.hypot(x,z)<o[2]+r
};
// is the way free from metre `at` on? Whatever the sub is touching to begin with, such as its own dock, doesn't count
function subWay(s,cv,len,at,ends){
  const r=SUBR[s.f.v]||3.4,v=new T.Vector3,L=inWay(s).filter(o=>!ends.some(p=>bumps(o,p,r)));
  for(let d=at;d<len;d+=1.5){
    cv.getPointAt(d/len,v);
    if(v.y>57||d>10&&d<len-6&&v.y<H(v.x,v.z)+2.5||L.some(o=>bumps(o,v,r)))return false
  }
  return true
}
/* The way round everything at height `alt`, from A to B: squares of 4 metres, flooded outward from B, then followed back from A
   and pulled straight. Returns the corners between them, or nothing if there is no way at this height. */
function subRoute(s,A,B,alt,L){
  const C=4,M=60,r=(SUBR[s.f.v]||3.4)+1.6,x0=Math.min(A.x,B.x)-M,z0=Math.min(A.z,B.z)-M,
    W=Math.ceil((Math.abs(A.x-B.x)+M*2)/C),N=W*Math.ceil((Math.abs(A.z-B.z)+M*2)/C),shut=new Uint8Array(N),far=new Int32Array(N).fill(-1);
  const at=p=>Math.floor((p.x-x0)/C)+W*Math.floor((p.z-z0)/C),mid=q=>new T.Vector3(x0+(q%W+.5)*C,alt,z0+((q/W|0)+.5)*C);
  const p=new T.Vector3(0,alt,0);
  for(const o of L){
    const R=o[2]+r;
    if(alt>o[4]+2.4||alt<o[3]-2.2)continue;
    for(let i=Math.max(0,Math.floor((o[0]-R-x0)/C));i<=Math.min(W-1,Math.floor((o[0]+R-x0)/C));i++)
      for(let k=Math.max(0,Math.floor((o[1]-R-z0)/C));k<=Math.min(N/W-1,Math.floor((o[1]+R-z0)/C));k++){
        p.x=x0+(i+.5)*C;
        p.z=z0+(k+.5)*C;
        if(bumps(o,p,r))shut[i+W*k]=1
      }
  }
  const end=at(B),Q=[end];
  far[end]=0;
  for(let n=0;n<Q.length&&far[at(A)]<0;n++){
    const q=Q[n],i=q%W;
    for(const e of[i?q-1:-1,i<W-1?q+1:-1,q-W,q+W]){
      if(e<0||e>=N||far[e]>=0)continue;
      if(shut[e]||H(x0+(e%W+.5)*C,z0+((e/W|0)+.5)*C)>alt-4)continue;
      far[e]=far[q]+1;
      Q.push(e)
    }
  }
  let q=at(A);
  if(far[q]<0)return null;
  if(q==end)return[A,B]; // right beside the dock
  const way=[A];
  while(q!=end){
    q=[q-1,q+1,q-W,q+W].find(e=>far[e]==far[q]-1&&e>=0&&e<N&&(Math.abs(e%W-q%W)<2));
    way.push(mid(q))
  }
  way[way.length-1]=B;
  // skip every corner that can be seen past
  const free=(u,v)=>{
    const n=Math.ceil(u.distanceTo(v)/2);
    for(let i=1;i<n;i++)if(far[at(p.lerpVectors(u,v,i/n))]<0)return false;
    return true
  };
  const P=[A];
  for(let i=0;i<way.length-1;){
    let j=way.length-1;
    while(j>i+1&&!free(way[i],way[j]))j--;
    const n=Math.ceil(way[i].distanceTo(way[j])/14);
    for(let k=1;k<=n;k++)P.push(way[i].clone().lerp(way[j],k/n)); // close together, so the curve can't swing wide
    i=j
  }
  return P
}
/* Plan a trip out or back. Without a clear way it stays where it is, and moveSub asks again soon for another place or height,
   so a sub waits rather than drive through a tower. */
function sendSub(s){
  const from=s.m.position.clone(),b=s.dock,L=inWay(s),n=s.tries=(s.tries||0)+1,r=SUBR[s.f.v]||3.4,home=berth(s,new T.Vector3);
  s.wait=n%8?.3:4;
  // the open water in front of the dock, on the way out and back
  const door=home.clone();
  door.x+=Math.sin(b.r)*(s.f.q+6);
  door.z+=Math.cos(b.r)*(s.f.q+6);
  let to=home;
  if(s.home){
    const c=city.b.filter(q=>q!=b);
    if(!c.length){s.wait=5;return}
    to=null;
    for(let i=0;i<12&&!to;i++){
      const g=c[R()*c.length|0],a=R()*6.3,q=TYPES[g.t].r+s.f.q,x=g.x+Math.sin(a)*q,z=g.z+Math.cos(a)*q;
      const p=new T.Vector3(x,Math.min(50,Math.max(g.y,H(x,z))+4.500+R()*6),z);
      if(!L.some(o=>bumps(o,p,r+1.6)))to=p
    }
    if(!to)return
  }
  const alt=Math.min(50,Math.max(from.y,to.y)+4+(n-1)%5*5+R()*3),A=(s.home?door:from).clone().setY(alt),B=(s.home?to:door).clone().setY(alt),P=subRoute(s,A,B,alt,L);
  if(!P)return;
  // climb and come down on a slope, never straight up. The dock's end has `door` for that
  const e=P.length-1;
  if(s.home)P[e].lerp(P[e-1],.5);else P[0].lerp(P[1],.5);
  P[0].y=mix(from.y,alt,.5);
  P[e].y=mix(to.y,alt,.5);
  P.unshift(from);
  P.push(to);
  const cv=new T.CatmullRomCurve3(P,false,'centripetal'),len=cv.getLength();
  if(!subWay(s,cv,len,0,s.home?[from]:[from,to]))return;
  s.cv=cv;
  s.len=len;
  s.t=s.tries=0;
  s.home=!s.home;
  s.saw=feetL;
  s.saw1=city.b.length+city.l.length
}
function moveSub(s,dt){
  const m=s.m;
  if(!s.cv){
    s.wait-=dt;
    m.position.y+=Math.sin(U.uT.value*1.3+s.i*2)*.0035;
    if(s.home){let d=((s.dock.r-m.rotation.y+PI)%(2*PI)+2*PI)%(2*PI)-PI;m.rotation.y+=d*Math.min(1,dt*.9)}
    m.rotation.z*=1-dt*2;
    if(s.wait<0)sendSub(s);
    return
  }
  // something was built since it left: if that is in the way, stop and look for another way home
  if(s.saw!=feetL||s.saw1!=city.b.length+city.l.length){
    s.saw=feetL;
    s.saw1=city.b.length+city.l.length;
    if(!subWay(s,s.cv,s.len,s.t,s.home?[m.position,berth(s,new T.Vector3)]:[m.position])){s.cv=null;s.home=false;s.wait=1;return}
  }
  const u0=s.t/s.len;
  s.t+=dt*s.f.sp*clamp(Math.min(u0*8,(1-u0)*8)+.18,.18,1);
  const u=s.t/s.len;
  if(u>=1){s.cv=null;s.wait=s.home?6+R()*8:4+R()*3;return}
  s.cv.getPointAt(u,va);
  s.cv.getTangentAt(u,vb);
  m.position.copy(va);
  const yaw=Math.atan2(vb.x,vb.z);
  let d=((yaw-m.rotation.y+PI)%(2*PI)+2*PI)%(2*PI)-PI;
  m.rotation.y+=d*Math.min(1,dt*2);
  m.rotation.z=clamp(-d*.4,-.3,.3);
  m.rotation.order='YXZ';
  if(R()<dt*5){const k=s.f.v=='cargo'?8:2.500;bubble(m.position.x-Math.sin(m.rotation.y)*k,m.position.y,m.position.z-Math.cos(m.rotation.y)*k,1,.4)}
}

/* ---------- Rovers, divers, drones ---------- */
const rovers=[];
function moveRovers(dt){
  // only in the city: in survival sea drones carry the ore (js/game/drones.js)
  const want=G.story?0:city.b.length<4?0:Math.min(7,1+(city.b.length/4|0));
  while(rovers.length<want){
    const m=vehicle('rover');
    m.traverse(o=>o.castShadow=false);
    m.visible=false;
    scene.add(m);
    const r={m,cv:null,wait:R()*6,at:null};
    m.traverse(o=>o.userData.sub=r);
    rovers.push(r)
  }
  while(rovers.length>want)scene.remove(rovers.pop().m);
  rovers.forEach(r=>{
    const m=r.m;
    if(!r.cv){
      r.wait-=dt;
      if(r.wait>0)return;
      const L=city.b.filter(b=>b.t!='vent');
      if(!r.at||!city.b.includes(r.at))r.at=L[R()*L.length|0];
      const o=L.filter(b=>b!=r.at).sort((p,q)=>Math.hypot(p.x-r.at.x,p.z-r.at.z)-Math.hypot(q.x-r.at.x,q.z-r.at.z)).slice(0,5),b=o[R()*o.length|0];
      if(!b)return;
      const A=r.at;
      r.wait=3;
      let p=route(A,b,1);
      if(!p)return;
      p=p.filter(q=>Math.hypot(q.x-A.x,q.z-A.z)>TYPES[A.t].r+1&&Math.hypot(q.x-b.x,q.z-b.z)>TYPES[b.t].r+1);
      if(p.length<4||p.some(q=>q.y<-19))return;
      r.cv=new T.CatmullRomCurve3(p);
      r.len=r.cv.getLength();
      r.t=0;
      r.to=b;
      m.visible=true
    }
    const u=r.t/r.len;
    r.t+=dt*4.200*clamp(Math.min(u,1-u)*10+.15,.15,1);
    if(u>=1){r.cv=null;r.at=r.to;r.wait=4+R()*7;return}
    r.cv.getPointAt(Math.min(u,1),va);
    r.cv.getTangentAt(Math.min(u,1),vb);
    const x=va.x,z=va.z,l=Math.hypot(vb.x,vb.z)||1,fx=vb.x/l,fz=vb.z/l,y=H(x,z);
    m.position.set(x,y+.02,z);
    const F=va.set(fx,(H(x+fx*1.500,z+fz*1.500)-H(x-fx*1.5,z-fz*1.5))/3,fz).normalize(),S=vb.set(fz,(H(x+fz,z-fx)-H(x-fz,z+fx))/2,-fx).normalize(),Y=vc.crossVectors(F,S).normalize();
    S.crossVectors(Y,F);
    mt.makeBasis(S,Y,F);
    m.quaternion.setFromRotationMatrix(mt);
    if(R()<dt*2)bubble(x,y+.4,z,1,.6)
  })
}
const mt=new T.Matrix4,keepOff=p=>{if(!D.on||ride)return;push(p,.8);vb.copy(p).sub(D.p);const l=vb.length()||.01;if(l<4.5)p.addScaledVector(vb,(4.5-l)/l)};
function movePeople(dt,t){
  const n=G.story?Math.min(ND,pop>>1):Math.min(ND,6+(pop/4|0),city.b.length*5);
  crew.count=n;
  crew.userData.L.forEach((d,i)=>{
    if(i>=n)return;
    if(!d.b||!city.b.includes(d.b)||R()<dt*.008){d.b=city.b[R()*city.b.length|0];const q=TYPES[d.b.t];d.r=q.r+.8+R()*3.500;d.y=2.500+R()*q.h*.7;d.first=1}
    d.a+=dt*d.s*d.d;
    const X=d.b.x+Math.sin(d.a)*d.r,Z=d.b.z+Math.cos(d.a)*d.r,Y=Math.max(H(X,Z)+1,d.b.y+d.y+Math.sin(t*.4+d.o)*1.400);
    if(!d.p||!isFinite(d.p.x))d.p=new T.Vector3(X,Y,Z);
    va.set(X,Y,Z).sub(d.p);
    const L=va.length();
    d.p.addScaledVector(va,Math.min(1,dt*Math.min(3,5/(L+.1))));
    keepOff(d.p);
    O.position.copy(d.p);
    O.rotation.set(1.150+Math.sin(t*2+d.o)*.08,L>2.500?Math.atan2(va.x,va.z):d.a+d.d*PI/2,0,'YXZ');
    O.scale.setScalar(1.150);
    O.updateMatrix();
    crew.setMatrixAt(i,O.matrix)
  });
  O.rotation.order='XYZ';
  crew.instanceMatrix.needsUpdate=true;
  if(G.story)return DRONES.fly(dt,t);
  DRONES.ground();
  const nb=Math.min(14,city.b.length);
  bots.count=nb;
  bots.userData.L.forEach((d,i)=>{
    if(i>=nb)return;
    d.w-=dt;
    if(d.w<0||d.p.y<-80){
      const b=city.b[d.p.y<-80?i%city.b.length:R()*city.b.length|0],a=R()*6.300,q=TYPES[b.t];
      d.t.set(b.x+Math.sin(a)*(q.r+1),b.y+4+R()*q.h*.8,b.z+Math.cos(a)*(q.r+1));
      if(d.p.y<-80)d.p.copy(d.t);
      d.w=5+R()*9
    }
    va.copy(d.t).sub(d.p);
    const L=va.length();
    d.p.addScaledVector(va,Math.min(1,dt*4/(L+1.500)));
    keepOff(d.p);
    // turn smoothly, and not at all when the way is nearly straight up or down
    if(L>1&&Math.hypot(va.x,va.z)>.6)d.y+=wrapA(Math.atan2(va.x,va.z)-d.y)*Math.min(1,dt*2.5);
    O.position.copy(d.p);
    O.position.y+=Math.sin(t*2+i)*.15;
    O.rotation.set(Math.min(.35,L*.05),d.y,0);
    O.scale.setScalar(1);
    O.updateMatrix();
    bots.setMatrixAt(i,O.matrix)
  });
  bots.instanceMatrix.needsUpdate=true
}

/* ---------- Seafloor pipes and path lights joining the buildings ---------- */
let net=null;
function wireUp(){
  netDirty=false;
  if(net){scene.remove(net);net.children.forEach(m=>m.geometry.dispose());net=null}
  const L=solo()?city.b.filter(b=>!KEEP.includes(b.t)):city.b; // power.js lays its own cables
  if(L.length<2)return;
  const k=new Kit,seen=[L[0]],rest=L.slice(1),lam=[];
  while(rest.length){
    let bd=1e9,bi=0,to=null;
    rest.forEach((b,i)=>seen.forEach(a=>{const d=Math.hypot(a.x-b.x,a.z-b.z);if(d<bd){bd=d;bi=i;to=a}}));
    const b=rest.splice(bi,1)[0];
    seen.push(b);
    if(bd>75)continue;
    const dx=(to.x-b.x)/bd,dz=(to.z-b.z)/bd,nx=-dz,nz=dx,r0=TYPES[b.t].r*.55,r1=TYPES[to.t].r*.55,n=Math.max(3,Math.round((bd-r0-r1)/2.200)),P=[];
    for(let i=0;i<=n;i++){const d=mix(r0,bd-r1,i/n),w=Math.sin(i/n*PI)*Math.sin(b.id*3)*2.500;P.push([b.x+dx*d+nx*w,b.z+dz*d+nz*w])}
    const run=(o,r,c,g)=>k.pipe(P.map(([x,z])=>[x+nx*o,H(x+nx*o,z+nz*o)+r*.7,z+nz*o]),r,c,g);
    run(-.38,.22,WHT);
    run(.12,.16,COR);
    run(.42,.07,TEA,1);
    P.forEach(([x,z],i)=>{
      const y=H(x,z);
      k.bx(1.350,.16,.3,x,y+.1,z,PET,0,Math.atan2(dx,dz));
      if(i%4==2){
        const X=x+nx*1.400,Z=z+nz*1.400,h=H(X,Z);
        k.cy(.07,.14,1.700,X,h+.8,Z,GRY,0,8);
        k.cy(.24,.1,.16,X,h+1.720,Z,WHT,0,12);
        k.sp(.15,X,h+1.580,Z,AMB,1,1,1,1,8);
        lam.push([X,h+1.500,Z,AMB,4.500])
      }
    })
  }
  net=new T.Group;
  const m=new T.Mesh(k.geo(),mHull);
  m.receiveShadow=true;
  net.add(m);
  if(lam.length)net.add(new T.Points(haloGeo(lam),mHalo));
  scene.add(net)
}
