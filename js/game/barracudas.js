/* ---------- A school of barracudas ----------
   Tyler, Dec 30 2026: "Also we need barracudas lol". They hang in one slow silver wheel in open water near the home reef, sometimes flat,
   sometimes a tall tower. Swim in and it opens round you, and closes again behind you. They mind nobody.
   The same school waits at the Painted Arch while you are there (GATHER), beside it, so it is not in the way of the view.
   BARRACUDAS.step(dt,t) every frame. BARRACUDAS.near() puts the wheel in front of you (dev mode and film camera: semicolon).
   away(s) keeps them out of a film shot.
   Nothing is worked out for one fish alone: each is a place on the wheel plus how far it is pushed aside. Model: js/barracuda.js. */
const BARRACUDAS=(()=>{
const N=coarse?14:36,SIZE=.72,WIDE=4.7,CLOSE=8,FAR=110,SPEED=.85;
// places in the home reef with nothing within reach. If somebody builds there, they move on to the next one: x, z, metres above the sand
const HOMES=[[46,-38,9],[-48,40,9],[-52,-44,9],[20,74,9]];
const v=new T.Vector3,w=new T.Vector3,e3=new T.Vector3,m=new T.Matrix4,q4=new T.Quaternion,e=new T.Euler(0,0,0,'YXZ'),size=new T.Vector3;
const make=hi=>{
  const im=new T.InstancedMesh(BARRAKIT.build(hi).geo(),mFish,N);
  im.frustumCulled=false;
  im.visible=false;
  im.count=0;
  LEAN.keep(im); // it has a light shape of its own
  scene.add(im);
  return{im,beat:strokes(im,N),n:0}
};
const far=make(false),fine=coarse?far:make(true);
const L=Array.from({length:N},(_,i)=>({
  i,a:i/N*2*PI+hash(i,3)*.5,out:.66+.48*hash(i,5),up:hash(i,8)*2-1,s:SIZE*(.8+.42*hash(i,11)),ph:i*1.7,oar:i*1.9,p:new T.Vector3,off:new T.Vector3,quick:0
}));
const api={L,N,home:new T.Vector3,p:new T.Vector3,on:false,step,near,ims:[far.im,fine.im]};
let at=-1,look=0,spin=0,called=0,gone=0,arch=false,dart=8;
// open water all round: no building, no wall and no hillside
const clear=(x,y,z)=>{
  if(domes.some(b=>Math.hypot(b.x-x,b.z-z)<b.r+WIDE+4))return false;
  for(let i=0;i<20;i++){
    const r=WIDE*(i%2?1.7:.9),X=x+Math.sin(i*PI/10)*r,Z=z+Math.cos(i*PI/10)*r;
    if(H(X,Z)>y-1.6||AROUND.top(X,Z,1)>y-3||solidAt(X,y,Z)||solidAt(X,y+3,Z))return false
  }
  return true
};
// beside the way the aquarium's camera takes round the arch, not on it
const apart=(x,y,z)=>{
  for(let i=0;i<60;i++)if(AQUA.pose(i*5).p.distanceTo(v.set(x,y,z))<WIDE*2+2)return false;
  return true
};
// where the wheel turns: at home, beside the arch, or where somebody called it
function settle(){
  if(called>0)return;
  const near=GATHER.on;
  if(near&&(!arch||at<0)){
    arch=true;
    let best=null;
    for(let i=0;i<48;i++){
      // as near to the height of the arch as it goes
      const a=i*PI/8,d=32+(i>>4)*9,x=GATHER.x+Math.sin(a)*d,z=GATHER.z+Math.cos(a)*d,y=Math.max(H(x,z)+6,H(GATHER.x,GATHER.z)+7),off=Math.abs(y-H(x,z)-7)+(i>>4);
      if(y<SURFACE.SEA-7&&apart(x,y,z)&&clear(x,y,z)&&(!best||off<best.off))best={x,y,z,off}
    }
    if(best)return void place(best.x,best.y,best.z,99);
  }
  if(near&&at==99)return;
  arch=near;
  if(at>=0&&at<99&&clear(api.home.x,api.home.y,api.home.z))return;
  const i=HOMES.findIndex(([x,z,up])=>clear(x,H(x,z)+up,z));
  if(i<0)return void(at=-1);
  const[x,z,up]=HOMES[i];
  place(x,H(x,z)+up,z,i)
}
function place(x,y,z,n){
  api.home.set(x,y,z);
  api.p.copy(api.home);
  at=n;
  for(const f of L)f.off.set(0,0,0)
}
function step(dt,t){
  const c=cam.position,water=D.on||!!ride;
  if(called>0&&((called-=dt)<=0||c.distanceTo(api.home)>70)){
    called=0;
    at=-1
  }
  if((look-=dt)<0){
    look=1;
    // it never changes its place while you can see it
    if(at<0||!SWIMMERS.seen(api,WIDE+3)||c.distanceTo(api.home)>FAR)settle()
  }
  gone-=dt;
  // a film shot or a still picture has them only when it calls them
  const kept=called<=0&&(gone>0||PARADE.on);
  api.on=water&&!kept&&at>=0&&api.home.distanceTo(c)<FAR&&SHY.seen(api.home,WIDE+4);
  far.n=fine.n=0;
  if(api.on)swim(dt,t);
  for(const o of[far,fine]){
    o.im.count=o.n;
    o.im.visible=o.n>0;
    if(o.n)o.im.instanceMatrix.needsUpdate=o.beat.needsUpdate=true
  }
}
function swim(dt,t){
  const c=cam.position,swimmer=D.on&&!D.dry&&!D.in,room=D.sub||ride?5:2.3,most=Math.ceil(N*LIFE[level]),p=api.p;
  // the whole wheel drifts a little and breathes: wide and flat, then narrow and tall
  p.set(api.home.x+1.6*Math.sin(t*.05),api.home.y+.9*Math.sin(t*.083+1),api.home.z+1.6*Math.cos(t*.043));
  const tall=ss(-.5,.8,Math.sin(t*.07)),wide=WIDE*mix(1,.68,tall),high=mix(.9,3,tall),B=domesBy(p.x,p.y,p.z,WIDE+4);
  const reach=level<2?CLOSE*CLOSE:level<3?16:0; // how near one must be to be drawn in full
  spin+=dt*SPEED/wide;
  // now and then one shoots ahead of the others
  if((dart-=dt)<0){
    dart=6+R()*9;
    L[Math.floor(R()*most)].quick=1
  }
  for(let i=0;i<most;i++){
    const f=L[i];
    f.quick=Math.max(0,f.quick-dt*.8);
    const dash=Math.sin(f.quick*PI)*2.4;
    f.a+=dt*dash/wide;
    const a=f.a+spin/(.75+.25*f.out)+.08*Math.sin(t*.31+f.ph),r=wide*(f.out+.07*Math.sin(t*.23+f.ph*2));
    v.set(p.x+Math.sin(a)*r,p.y+f.up*high+.22*Math.sin(t*.4+f.ph),p.z+Math.cos(a)*r);
    v.y=clamp(v.y,H(v.x,v.z)+1.1,SURFACE.SEA-1.5);
    // round buildings, and round you
    w.copy(v);
    if(B.length)partWays(B,w,.9);
    if(swimmer||ride){
      const d=w.distanceTo(c);
      if(d<room*2)w.addScaledVector(e3.copy(w).sub(c).multiplyScalar(1/(d||1)),(room*2-d)*(room*2-d)/(room*4))
    }
    w.sub(v);
    const x=f.off.x,z=f.off.z;
    f.off.lerp(w,Math.min(1,dt*2.6));
    f.p.copy(v).add(f.off);
    // it looks where it goes, the push from the side included
    const go=SPEED*f.out+dash,dx=Math.cos(a)*go+(f.off.x-x)/Math.max(dt,.004)*.7,dz=-Math.sin(a)*go+(f.off.z-z)/Math.max(dt,.004)*.7,want=Math.atan2(dx,dz);
    f.yaw=f.yaw==null?want:f.yaw+clamp(angle(want-f.yaw),-dt*2.4,dt*2.4);
    f.oar+=dt*(1.7+go*1.6+dash*2.5);
    // a glint runs round the wheel: one after the other they tip their side to the light
    const flash=Math.pow(Math.max(0,Math.sin(a*1-t*.55)),14),o=fine!=far&&f.p.distanceToSquared(c)<reach?fine:far;
    o.beat.setXYZ(o.n,f.oar%(4*PI),.13+.1*Math.min(1,dash),.12);
    e.set(-.03+.05*Math.sin(t*.37+f.ph),f.yaw,-.1+.5*flash);
    o.im.setMatrixAt(o.n++,m.compose(f.p,q4.setFromEuler(e),size.setScalar(f.s)))
  }
}
// for filming, the console and the tests: the wheel in front of you, for a minute and a half
function near(ahead=11){
  const c=cam.position;
  cam.getWorldDirection(v).setY(0).normalize();
  for(const turn of[0,.5,-.5,1,-1,1.6,-1.6,PI]){
    const a=Math.atan2(v.x,v.z)+turn,x=c.x+Math.sin(a)*ahead,z=c.z+Math.cos(a)*ahead,y=clamp(c.y+.6,H(x,z)+4,SURFACE.SEA-6);
    if(!clear(x,y,z))continue;
    place(x,y,z,98);
    called=90;
    return api
  }
  return null
}
// out of the picture for `s` seconds
api.away=s=>{
  gone=s;
  if(called>0){
    called=0;
    at=-1
  }
};
// where they are at home, for the travel list
api.spot=()=>{
  called=0;
  at=-1;
  const on=HOMES.find(([x,z,up])=>clear(x,H(x,z)+up,z))||HOMES[0];
  return v.set(on[0],H(on[0],on[1])+on[2],on[1]).clone()
};
return api})();
