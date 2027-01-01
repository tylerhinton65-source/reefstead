/* ---------- A whale that swims by ----------
   Every few minutes a humpback and her calf come out of the blue, pass near the player, call twice, and are gone again.
   WHALE.step(dt,t,labs) every frame. WHALE.come(from) brings them now, WHALE.soon(s) within s seconds. WHALE.near is 0 to 1, for the sound. */
const WHALE=(()=>{
const im=new T.InstancedMesh(CREATURES.whale(!coarse),mWhale,2);
const wv=new T.InstancedBufferAttribute(new Float32Array(6),3);
wv.setUsage(T.DynamicDrawUsage);
im.geometry.setAttribute('wv',wv);
// all her detail close by, a lighter shape far away and on the lower picture settings
const fine=im.geometry,plain=coarse?fine:CREATURES.whale(false);
plain.setAttribute('wv',wv);
im.frustumCulled=false;
im.visible=false;
scene.add(im);
const FAR=235,PACE=4.6; // metres away when they appear (hidden by the water), and metres a second
const p=new T.Vector3,q=new T.Vector3,calf=new T.Vector3,o=new T.Matrix4,e=new T.Euler(0,0,0,'YXZ'),r=new T.Quaternion,size=new T.Vector3;
const api={near:0,im,p};
let sings=false; // she comes to sing the tune of the Listening Ring (chimes.js)
let on=false,wait=75,yaw=0,turn=0,pitch=0,vy=0,phase=0,small=1,side=1,off=26,passed=false,song=0,eye=0,dodge=0,safe=0,tuck=0,tucked=false;
// how high to swim here to clear the ground, buildings and landmarks
function clear(x,z){
  let y=Math.max(H(x,z)+7,AROUND.top(x,z,6)+4);
  for(const L of[city.b,PLACES.sites])for(const b of L){
    const k=TYPES[b.t];
    if(Math.hypot(b.x-x,b.z-z)<k.r+12)y=Math.max(y,AROUND.over(b,x,z)+4)
  }
  for(const b of feetL)if(Math.hypot(b.x-x,b.z-z)<b.r+12)y=Math.max(y,b.y+b.h+4);
  return y
}
// make sure she sets out within s seconds
api.soon=s=>{wait=Math.min(wait,s)};
// not for s seconds: gone from the picture, for a film shot
api.away=s=>{
  on=false;
  wait=s
};
// along a straight line, for a still picture (parade.js): from here, that way, `long` metres. She doesn't come by herself then
let line=null;
api.along=(from,dir,long,done)=>{
  const c=cam.position;
  sings=passed=false;
  yaw=Math.atan2(dir.x,dir.z);
  // the calf swims on the far side of her
  side=(c.x-from.x)*Math.cos(yaw)-(c.z-from.z)*Math.sin(yaw)>0?-1:1;
  off=20;
  p.copy(from);
  calf.set(0,-999,0);
  turn=vy=eye=dodge=tuck=0;
  pitch=-Math.atan2(dir.y,Math.hypot(dir.x,dir.z));
  song=2;
  line={from:from.clone(),dir:dir.clone(),long,done};
  on=true
};
api.free=()=>{
  line=null
};
// from: how far away she starts, wide: how far to the side she passes. Always from the side, out of the picture
api.come=(from=FAR,wide=0)=>{
  sings=false;
  line=null;
  // of a few ways past, take the one over the lowest ground
  const c=cam.position,look=D.on?D.yaw+PI:0;
  let best=1e9;
  for(let i=0;i<8;i++){
    const a=look+(i<4?1:-1)*(PI/2+(i%4-1.5)*.35),s=Math.sin(a),k=Math.cos(a);
    let top=0;
    for(let d=-FAR;d<=FAR;d+=20)top=Math.max(top,H(c.x+s*d,c.z+k*d));
    if(top<best-2){best=top;yaw=a}
  }
  // pass on the side the player is looking
  side=Math.sin(look)*Math.cos(yaw)-Math.cos(look)*Math.sin(yaw)>0?1:-1;
  off=wide||14+R()*9;
  p.set(c.x-Math.sin(yaw)*from+side*Math.cos(yaw)*off,0,c.z-Math.cos(yaw)*from-side*Math.sin(yaw)*off);
  p.y=Math.min(54,Math.max(clear(p.x,p.z),c.y+4));
  turn=pitch=vy=eye=dodge=0;
  passed=false;
  song=2;
  on=true
};
// she heard the tune: she comes at once, and sings it back. If she is here already she only sings. On her way to where you were
// before you travelled does not count
api.answer=from=>{
  if(!on||passed||p.distanceTo(cam.position)>FAR*1.5)api.come(from);
  song=1;
  sings=true
};
const angleTo=(x,z)=>angle(Math.atan2(x-p.x,z-p.z)-yaw);
function put(i,at,yw,pit,roll,s,ph,hard,bend){
  e.set(pit,yw,roll);
  o.compose(at,r.setFromEuler(e),size.setScalar(s));
  im.setMatrixAt(i,o);
  wv.setXYZ(i,ph%(4*PI),hard,bend)
}
api.step=(dt,t,labs)=>{
  const under=D.on||!!ride,c=cam.position;
  if(!under&&labs){
    // the city view keeps its whale, circling once there is a lab
    const a=t*.035;
    p.set(Math.sin(a)*82,38+Math.sin(a*4)*4,Math.cos(a)*74);
    phase+=dt*1.1;
    put(0,p,a+PI/2,0,-.06,1.4,phase,.8,.1);
    im.count=1;
    im.visible=true;
    on=false;
    wv.needsUpdate=im.instanceMatrix.needsUpdate=true;
    api.near=0;
    return
  }
  if(!on){
    im.visible=false;
    api.near=0;
    if(under&&!PARADE.on&&(wait-=dt)<0&&!ORCAS.on)api.come();
    if(!on)return
  }
  const d=p.distanceTo(c);
  // steer to pass beside the player, then carry straight on
  const fx=Math.sin(yaw),fz=Math.cos(yaw),ahead=(c.x-p.x)*fx+(c.z-p.z)*fz;
  if(ahead<4)passed=true;
  let goal=passed?0:angleTo(c.x+side*fz*off,c.z-side*fx*off),flat=0;
  if(line){
    const s=q.copy(p).sub(line.from).dot(line.dir);
    q.copy(line.from).addScaledVector(line.dir,s+14);
    goal=angleTo(q.x,q.z);
    flat=q.y;
    if(s>line.long){
      const f=line.done;
      line=null;
      on=false;
      im.visible=false;
      wait=60;
      return f()
    }
  }
  // a few times a second: ropes and towers far ahead (she needs room for the calf on one side), and rising ground
  if((eye-=dt)<0){
    eye=.25;
    dodge=line?0:AROUND.course(p,yaw+goal,75,side<0?9.5:5.5,side<0?5.5:9.5,1.2,dodge);
    tucked=[3,14,25].some(d=>AROUND.tight(q.set(p.x+fz*side*5.2+fx*d,p.y+1.4,p.z-fx*side*5.2+fz*d),3));
    safe=Math.max(clear(p.x,p.z),clear(p.x+fx*16,p.z+fz*16),clear(p.x+fx*32,p.z+fz*32))
  }
  const want=clamp((goal+dodge)*.5,-.09,.09)*(dodge?1.5:1);
  turn=mix(turn,want,Math.min(1,dt*.5));
  yaw+=turn*dt;
  const effort=.5+.5*Math.sin(t*.23),pace=PACE*(.85+.3*effort)*(line?.68:1);
  p.x+=fx*pace*dt;
  p.z+=fz*pace*dt;
  // look ahead for rising ground, stay under the surface, and come down or up near the player's height
  const high=line?flat:Math.min(55,Math.max(safe,c.y+3+Math.sin(t*.09)*2.5));
  vy=mix(vy,clamp((high-p.y)*.25,-1.3,1.6),Math.min(1,dt*.8));
  p.y+=vy*dt;
  pitch=mix(pitch,-Math.atan2(vy,pace),Math.min(1,dt));
  AROUND.slip(p,4.8,dt*1.2,true);
  phase+=dt*(.75+.5*effort);
  small+=dt*(1.25+.7*effort);
  api.near=ss(120,20,d);
  big(p,2.3,6.5,yaw);
  // the calf keeps to the far side of her, a little above and behind. Where it is narrow it falls in line after her
  tuck=mix(tuck,tucked?1:0,Math.min(1,dt*.5));
  const sx=side*(5.2+Math.sin(t*.17)*.8)*(1-tuck),bz=(-1.5+Math.sin(t*.11)*2)*(1-tuck)-10.5*tuck;
  q.set(p.x+fz*sx+fx*bz,p.y+1.4+Math.sin(t*.3)*.7,p.z-fx*sx+fz*bz);
  if(calf.distanceTo(q)>30)calf.copy(q);
  calf.lerp(q,Math.min(1,dt*1.5));
  AROUND.slip(calf,2.4,dt*3,true);
  // she calls twice: once on the way in, once close by
  if(song==2&&d<130||song==1&&d<40){
    song--;
    const a=Math.atan2(p.x-c.x,p.z-c.z)-(D.on?D.yaw+PI:0),muffled=D.in||D.dry?.6:1;
    if(sings)SOUND.sing(mix(.6,1.15,api.near)*muffled,clamp(-Math.sin(a),-1,1)*.8,api.near*muffled);
    else SOUND.whale(mix(.55,1.15,api.near)*muffled,clamp(-Math.sin(a),-1,1)*.8,api.near*muffled)
  }
  // too far to see: gone, and back in a few minutes
  if(passed&&d>FAR+10){
    on=false;
    im.visible=false;
    api.near=0;
    wait=170+R()*200;
    return
  }
  ball.center.copy(p);
  ball.radius=14;
  im.visible=viewF.intersectsSphere(ball);
  // a diver can come right up to her, but not inside
  if(D.on&&!D.dry&&!D.sub&&!D.in&&d<12)for(const[w,s]of[[p,1],[calf,.42]]){
    const dx=D.p.x-w.x,dy=D.p.y-w.y,dz=D.p.z-w.z,along=dx*fx+dz*fz,over=dx*fz-dz*fx,g=.6;
    const u=Math.hypot(over/(1.7*s+g),dy/(1.7*s+g),along/(7.4*s+g));
    if(u<1&&u>.02){
      const m=1/u-1;
      D.p.x+=over*fz*m;
      D.p.z-=over*fx*m;
      D.p.y+=dy*m
    }
  }
  if(!im.visible)return;
  const bend=clamp(turn*5,-.5,.5);
  put(0,p,yaw,pitch,-turn*2.2,1,phase,.55+.45*effort,-bend);
  put(1,calf,yaw+Math.sin(t*.4)*.07,pitch-Math.cos(t*.3)*.06,Math.sin(t*.35)*.14,.42,small,.7+.3*effort,-bend);
  im.count=2;
  im.geometry=d<(level>2?0:level?25:60)?fine:plain;
  LEAN.keep(im);
  wv.needsUpdate=im.instanceMatrix.needsUpdate=true
};
Object.defineProperty(api,'on',{get:()=>on});
return api})();
