/* ---------- City state ---------- */
const city={b:[],l:[],time:.3,all:false};let hold=null,uid=1,dirtyShadow=true,netDirty=true;
const deck=b=>b.m?b.y+STATIONKIT.BEAM:b.y+6.55;
function seat(t,x,z){
  const r=TYPES[t].r*.8;
  let hi=-1e9,lo=1e9;
  for(let i=0;i<9;i++){const a=i/8*2*PI,k=i==8?0:r,h=H(x+Math.sin(a)*k,z+Math.cos(a)*k);hi=Math.max(hi,h);lo=Math.min(lo,h)}
  return{y:hi,slope:hi-lo}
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
  scene.remove(b.g);
  (b.subs||[]).forEach(s=>scene.remove(s.m));
  city.b.splice(city.b.indexOf(b),1);
  city.l.filter(l=>l.a==b||l.b==b).forEach(dropL);
  dirtyShadow=true;
  netDirty=true
}
function why(t,x,z,skip){
  const d=TYPES[t],s=seat(t,x,z);
  if(d.vent&&!VENTS.some(v=>Math.hypot(v.x-x,v.z-z)<3))return'Place this on a glowing vent, down on the eastern ledge';
  if(!d.vent&&VENTS.some(v=>Math.hypot(v.x-x,v.z-z)<d.r+3))return'Leave the hot vent clear';
  if(d.node&&MINES.bad(x,z))return MINES.bad(x,z);
  if(Math.hypot(x,z)>WILDS.EDGE-20)return'Too close to the edge of the sea';
  if(s.slope>5.5)return'Too steep here';
  if(feetL.some(b=>b.sq?offCell(b.x,b.z,x,z)<d.r+.3:Math.hypot(b.x-x,b.z-z)<d.r+b.r))return'Too close to your base';
  for(const b of[...city.b,...PLACES.sites])if(b!=skip&&Math.hypot(b.x-x,b.z-z)<TYPES[b.t].r+d.r+.6)return'Too close to the '+TYPES[b.t].name.toLowerCase();
  if(SITES.hits(x,z,d.r+.6))return SITES.hits(x,z,d.r+.6);
  for(const l of city.l)if(l.a!=skip&&l.b!=skip)for(const q of l.pts)if(Math.hypot(q.x-x,q.z-z)<d.r+1)return'A monorail track runs through here';
  return''
}

PLACES.install({scene,H,Kit,TYPES,BK,build,bakeKit,wet,std,U,small:coarse});
for(const b of PLACES.sites)b.g.traverse(o=>{if(o.userData)o.userData.site=1});

/* ---------- Monorail ---------- */
const mBeam=new T.MeshStandardMaterial({color:0xdfe9e7,roughness:.45,envMapIntensity:.5}),mLine=new T.MeshBasicMaterial({color:0x3df0dc}),mPyl=new T.MeshStandardMaterial({color:0x1c5061,roughness:.6});
const pylG=new T.BoxGeometry(1.7,.35,.6),footG=new T.CylinderGeometry(.9,1.2,.5,14),bandG=new T.TorusGeometry(.3,.06,6,16);
function route(a,b,floor,sa,sb){ // grid search around buildings, then rounded corners
  const A=!floor&&MONO.berth(a,sa),B=!floor&&MONO.berth(b,sb),a0=a,b0=b; // stations in a base: the track starts along the platform
  if(A)a=A.lead;
  if(B)b=B.lead;
  const near0=[a.x,a.z,b.x,b.z].every(v=>Math.abs(v)<108),ox=near0?0:Math.round((a.x+b.x)/6)*3,oz=near0?0:Math.round((a.z+b.z)/6)*3,
    C=Math.max(3,Math.ceil(Math.max(Math.abs(a.x-b.x),Math.abs(a.z-b.z))/66)),N=76, // bigger steps for a long line, so both ends fit the grid
    o=v=>Math.round(v/C)+N/2,w=i=>(i-N/2)*C,ob=city.b.filter(q=>q.m||q!=a0&&q!=b0).map(q=>[q.x,q.z,TYPES[q.t].r+2.6])
      .concat(feetL.filter(q=>floor||q.y+q.h>H(q.x,q.z)+9).map(q=>[q.x,q.z,q.r+1.4]),floor&&solo()?MINES.lumps:[]);
  const free=(x,z)=>!ob.some(q=>Math.hypot(q[0]-x,q[1]-z)<q[2]);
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
  if(F[e]<0)return null;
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
  // level along a platform, and high enough to pass over the rooms on the way
  const ya=deck(a0),yb=deck(b0),fa=A?Math.ceil(21/len*n):1,fb=B?Math.ceil(21/len*n):1,
    low=pts.map(p=>feetL.reduce((h,q)=>Math.abs(q.x-p.x)<q.r+1.2&&Math.abs(q.z-p.z)<q.r+1.2?Math.max(h,q.y+q.h+1.6):h,H(p.x,p.z)+5)),
    Y=pts.map((p,i)=>Math.max(low[i]+1,mix(ya,yb,i/n)));
  for(let i=0;i<=n;i++)if(i<=fa)Y[i]=ya;else if(i>=n-fb)Y[i]=yb;
  for(let k=0;k<60;k++)for(let i=fa+1;i<n-fb;i++)Y[i]=Math.max(low[i],(Y[i-1]+Y[i+1])/2*.7+Y[i]*.3);
  pts.forEach((p,i)=>p.y=Y[i]);
  return pts
}
function addL(a,b,sa,sb){
  if(a==b||city.l.some(l=>l.a==a&&l.b==b||l.a==b&&l.b==a))return null;
  sa??=MONO.slot(a,b);
  sb??=MONO.slot(b,a);
  const pts=route(a,b,0,sa,sb);
  if(!pts)return null;
  const g=new T.Group(),cv=new T.CatmullRomCurve3(pts),n=pts.length*2;
  const beam=new T.Mesh(new T.TubeGeometry(cv,n,.44,8),mBeam);
  beam.castShadow=beam.receiveShadow=true;
  g.add(beam);
  {const lo=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(p.x,p.y-.62,p.z)));const m=new T.Mesh(new T.TubeGeometry(lo,n,.15,6),mPyl);g.add(m)}
  for(const s of[-1,1]){
    const side=new T.CatmullRomCurve3(pts.map((p,i)=>{
      const q=pts[Math.min(i+1,pts.length-1)],o=pts[Math.max(i-1,0)],dx=q.x-o.x,dz=q.z-o.z,d=Math.hypot(dx,dz)||1;
      return new T.Vector3(p.x+dz/d*.42*s,p.y,p.z-dx/d*.42*s)
    }));
    g.add(new T.Mesh(new T.TubeGeometry(side,n,.07,4),mLine))
  }
  for(let i=5;i<pts.length-4;i+=7){
    const p=pts[i],h=p.y-H(p.x,p.z)+1,m=new T.Mesh(new T.CylinderGeometry(.24,.42,h,12),mBeam),q=pts[i+1];
    m.position.set(p.x,p.y-h/2-.3,p.z);
    m.castShadow=m.receiveShadow=true;
    g.add(m);
    const e=new T.Mesh(pylG,mPyl);
    e.position.set(p.x,p.y-.35,p.z);
    e.rotation.y=Math.atan2(q.x-p.x,q.z-p.z);
    g.add(e);
    const f=new T.Mesh(footG,mPyl);
    f.position.set(p.x,H(p.x,p.z)+.15,p.z);
    f.receiveShadow=true;
    g.add(f);
    const r=new T.Mesh(bandG,mLine);
    r.position.set(p.x,p.y-1.900,p.z);
    r.rotation.x=PI/2;
    g.add(r)
  }
  const len=cv.getLength(),nc=clamp(Math.floor((len-7)/6.500),2,a.m||b.m?3:4),cars=Array.from({length:nc},(_,i)=>{const m=vehicle(i&&i<nc-1?'trainMid':'trainNose');m.traverse(o=>{o.castShadow=false});g.add(m);return m});
  cv.arcLengthDivisions=Math.max(200,n*2);
  cv.updateArcLengths();
  const l={a,b,sa,sb,pts,g,cv,len,cars,s:len*R(),d:1,v:0,wait:0};
  cars.forEach(c=>c.traverse(o=>o.userData.train=l));
  scene.add(g);
  city.l.push(l);
  dirtyShadow=true;
  return l
}
function dropL(l){
  scene.remove(l.g);
  l.g.traverse(o=>{if(o.geometry&&o.geometry.type=='TubeGeometry')o.geometry.dispose()});
  city.l.splice(city.l.indexOf(l),1);
  if(ride&&ride.o==l)stopRide();
  dirtyShadow=true
}
const va=new T.Vector3,vb=new T.Vector3,vc=new T.Vector3;
function moveTrain(l,dt){
  const L=5.150,nc=l.cars.length,far=b=>Math.min(b.m?STATIONKIT.HALF:nc*L/2+.4,l.len*.49), // the train stops with its middle at the platform doors
    e0=far(l.a),e1=far(l.b),stay=MONO.held(l,l.d>0?l.b:l.a)?24:0,end=Math.max(0,(l.d>0?l.len-e1-l.s:l.s-e0)-stay);
  if(l.wait>0&&!POWER.on(l.a))return; // no power: wait at the platform
  if(l.wait>0){l.wait-=dt;if(l.wait<=0)l.d*=-1}else{const want=clamp(end*.8+.5,.5,13);l.v+=clamp(want-l.v,-14*dt,5*dt);l.s+=l.d*l.v*dt;if(end<.15){l.v=0;if(!stay)l.wait=4}}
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
function sendSub(s){
  const from=s.m.position.clone(),f=new T.Vector3(Math.sin(s.m.rotation.y),0,Math.cos(s.m.rotation.y));
  let to;
  if(s.home){
    const c=city.b.filter(b=>b!=s.dock);
    if(!c.length){s.wait=5;return}
    const b=c[R()*c.length|0],a=R()*6.3,q=TYPES[b.t].r+s.f.q;
    to=new T.Vector3(b.x+Math.sin(a)*q,Math.max(b.y,H(b.x+Math.sin(a)*q,b.z+Math.cos(a)*q))+4.500+R()*6,b.z+Math.cos(a)*q)
  }else to=berth(s,new T.Vector3);
  const d=from.distanceTo(to);
  let alt=Math.max(from.y,to.y)+7+R()*6;
  for(let t=0;t<=1;t+=.05){
    const x=mix(from.x,to.x,t),z=mix(from.z,to.z,t);
    alt=Math.max(alt,H(x,z)+9);
    for(const b of city.b)if(b!=s.dock&&Math.hypot(b.x-x,b.z-z)<TYPES[b.t].r+3)alt=Math.max(alt,b.y+TYPES[b.t].h+4)
  }
  const P=[from,from.clone().addScaledVector(f,s.home?s.f.q+4:1).setY(mix(from.y,alt,.4))];
  for(const t of[.25,.5,.75])P.push(new T.Vector3(mix(from.x,to.x,t)+(t==.5?(R()-.5)*8:0),alt,mix(from.z,to.z,t)));
  P.push(to.clone().setY(mix(to.y,alt,.35)).lerp(from.clone().setY(to.y),4/(d+4)),to);
  s.cv=new T.CatmullRomCurve3(P,false,'centripetal');
  s.len=s.cv.getLength();
  s.t=0;
  s.home=!s.home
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
  // in survival they haul for the mines: one each, back and forth to the pod
  const digs=G.story?city.b.filter(b=>b.t=='mine').slice(0,4):[],pod=G.story&&city.b.find(b=>b.t=='pod');
  const want=G.story?pod?digs.length:0:city.b.length<4?0:Math.min(7,1+(city.b.length/4|0));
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
  rovers.forEach((r,n)=>{
    const m=r.m;
    if(!r.cv){
      r.wait-=dt;
      if(r.wait>0)return;
      const L=city.b.filter(b=>b.t!='vent');
      if(!r.at||!city.b.includes(r.at)||digs.length&&r.at!=digs[n]&&r.at!=pod)r.at=digs[n]||L[R()*L.length|0];
      const o=L.filter(b=>b!=r.at).sort((p,q)=>Math.hypot(p.x-r.at.x,p.z-r.at.z)-Math.hypot(q.x-r.at.x,q.z-r.at.z)).slice(0,5),b=digs.length?r.at==pod?digs[n]:pod:o[R()*o.length|0];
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
      m.visible=true;
      MINES.haul(r,b==pod&&digs[n])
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
  const nb=Math.min(14,G.story?Math.max(0,city.b.length-2):city.b.length);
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
