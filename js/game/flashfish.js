/* ---------- Flashlight fish on Ember Ridge ----------
   Tyler, Jan 2 2027: "any glowing or cool fish we can have exclusively in the lava zone? [...] i want them to be real fish tho".
   Real ones: splitfin flashlight fish (Anomalops katoptron), black, with a bean of glowing bacteria under each eye. By day they hide
   under dark overhangs, so here they keep to the shade of the stone arches over the lava. At night they come out in a school and blink
   a lot. Scared, they do what the real ones do, "blink and run": lights out, a few quick zigzags, and lights on again somewhere else.
   Real ones blink three times a second. These are slower, because that flickers on a screen.
   One school, only on Ember Ridge. FLASHFISH.step(dt,t) every frame, FLASHFISH.near() puts it in front of you (key O there).
   A lit fish is its dark body plus a pair of lamps drawn a second time in the same place, so blinking costs nothing and no new effect.
   Models: js/schoolfish.js. */
const FLASHFISH=(()=>{
const N=coarse?10:26,SIZE=.25,CLOSE=6,FAR=75,BLOCK=WILDS.kit.CELL*3;
const v=new T.Vector3,w=new T.Vector3,e3=new T.Vector3,m=new T.Matrix4,q4=new T.Quaternion,e=new T.Euler(0,0,0,'YXZ'),size=new T.Vector3;
const make=k=>{
  const im=new T.InstancedMesh(k.geo(),mFish,N);
  im.frustumCulled=false;
  im.visible=false;
  im.count=0;
  LEAN.keep(im); // it has a light shape of its own
  scene.add(im);
  return{im,beat:strokes(im,N),n:0}
};
const far=make(SCHOOLKIT.flash(false)),fine=coarse?far:make(SCHOOLKIT.flash(true)),lamp=make(SCHOOLKIT.lamps()),all=[far,fine,lamp];
// a soft glow round each pair of lamps. The ones that are out are far under the ground
const halo=new T.Points(haloGeo(Array.from({length:N},()=>[0,-999,0,'#56c8f2',.34])),mHalo),dots=halo.geometry.attributes.position;
dots.setUsage(T.DynamicDrawUsage);
halo.frustumCulled=halo.visible=false;
scene.add(halo);
const L=Array.from({length:N},(_,i)=>({
  i,lag:(hash(i,3)-.5)*1.9,out:.72+.56*hash(i,5),up:hash(i,8)*2-1,s:SIZE*(.8+.4*hash(i,11)),ph:i*1.7,oar:i*1.9,
  p:new T.Vector3,off:new T.Vector3,yaw:null,lit:i%3>0,wait:hash(i,13)*2
}));
const api={L,N,home:new T.Vector3,p:new T.Vector3,on:false,step,near,far,fine,lamp,halo,arch:false,run:0};
let placed=false,look=0,spin=0,turn=0,rest=0,called=0,night=0;
const ember=(x,z)=>WILDS.regionAt(x,z)?.id=='ember';
// how wide they go round: a tight knot by day, a long loop out from under the arch at night. a is along the arch, b through it
const loop=()=>api.arch?[mix(2.7,3.3,night),mix(2.9,8.5,night)]:[mix(2.6,4,night),mix(2.6,5,night)];
const spotAt=(a,wide,long,out)=>{
  const A=Math.sin(a)*wide,B=Math.cos(a)*long,h=api.home;
  return out.set(h.x+Math.cos(turn)*A+Math.sin(turn)*B,h.y,h.z-Math.sin(turn)*A+Math.cos(turn)*B)
};
// room for the school all the way round, at both widths
function clear(){
  const h=api.home;
  if(domes.some(b=>Math.hypot(b.x-h.x,b.z-h.z)<b.r+12))return false;
  for(let i=0;i<16;i++){
    spotAt(i*PI/8,...(api.arch?i%2?[3.3,8.5]:[2.7,2.9]:i%2?[4,5]:[2.6,2.6]),w);
    if(H(w.x,w.z)>h.y+.6||solidAt(w.x,Math.max(w.y,H(w.x,w.z)+1.4),w.z))return false
  }
  return true
}
function place(x,y,z,arch,r){
  api.home.set(x,y,z);
  api.p.copy(api.home);
  api.arch=arch;
  turn=r;
  placed=clear();
  for(const f of L){
    f.off.set(0,0,0);
    f.yaw=null
  }
  return placed
}
// under the nearest stone arch, or else over a quiet bit of black rock close to you
function settle(){
  const c=cam.position,i=Math.floor(c.x/BLOCK),j=Math.floor(c.z/BLOCK),P=[];
  placed=false;
  for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){
    const q=EMBERLIFE.bigOf(i+a,j+b);
    if(q&&Math.hypot(q.x-c.x,q.z-c.z)<FAR-10)P.push(q)
  }
  P.sort((a,b)=>Math.hypot(a.x-c.x,a.z-c.z)-Math.hypot(b.x-c.x,b.z-c.z));
  for(const q of P)if(place(q.x,H(q.x,q.z)+3.3,q.z,true,q.turn))return;
  for(let n=0;n<8;n++){
    const a=R()*2*PI,d=16+R()*16,x=c.x+Math.sin(a)*d,z=c.z+Math.cos(a)*d;
    if(!ember(x,z)||Math.abs(H(x,z)-c.y)>20||n<6&&SHY.seen(w.set(x,H(x,z)+2.6,z),4))continue;
    if(place(x,H(x,z)+2.6,z,false,R()*PI))return
  }
}
function step(dt,t){
  const c=cam.position,water=D.on||!!ride;
  called-=dt;
  if((look-=dt)<0){
    look=1.3;
    const d=api.home.distanceTo(c),here=ember(c.x,c.z);
    // never while you can see it
    if(placed&&called<0&&(d>FAR||!here&&d>20||!clear())&&!SHY.seen(api.home,6))placed=false;
    if(!placed&&here&&water&&!PARADE.on)settle()
  }
  api.on=water&&placed&&!PARADE.on&&api.home.distanceTo(c)<FAR&&SHY.seen(api.home,api.arch?10:7);
  for(const o of all)o.n=0;
  if(api.on)swim(dt,t);
  for(const o of all){
    o.im.count=o.n;
    o.im.visible=o.n>0;
    if(o.n)o.im.instanceMatrix.needsUpdate=o.beat.needsUpdate=true
  }
  halo.visible=lamp.n>0;
  if(halo.visible)dots.needsUpdate=true
}
function swim(dt,t){
  const c=cam.position,swimmer=D.on&&!D.dry&&!D.in,room=D.sub||ride?4:2.2,most=Math.ceil(N*LIFE[level]);
  night=clamp(1-U.uDay.value*1.4,0,1);
  const[wide,long]=loop(),reach=level<2?CLOSE*CLOSE:level<3?9:0;
  api.run=Math.max(0,api.run-dt);
  rest-=dt;
  const dash=Math.min(1,api.run*3),pace=mix(.55,1.1,night)+dash*3.4;
  spin+=dt*pace/((wide+long)*.5);
  spotAt(spin,wide,long,api.p);
  let close=99;
  for(let i=0;i<N;i++){
    if(i>=most){
      dots.setY(i,-999);
      continue
    }
    const f=L[i],a=spin+f.lag*mix(1.5,.8,night)+.1*Math.sin(t*.37+f.ph),r=f.out+.06*Math.sin(t*.29+f.ph*2);
    spotAt(a,wide*r,long*r,v);
    v.y+=f.up*mix(.8,1.2,night)+.16*Math.sin(t*.5+f.ph);
    if(dash){
      // zigzag, every one its own way
      const z=Math.sin(t*6+f.ph)*.45*dash;
      v.x+=Math.sin(a)*z;
      v.z+=Math.cos(a)*z;
      v.y+=.3*Math.cos(t*5+f.ph)*dash
    }
    v.y=Math.max(v.y,H(v.x,v.z)+1);
    w.copy(v);
    if(swimmer||ride){
      const d=w.distanceTo(c);
      close=Math.min(close,d);
      if(d<room*2)w.addScaledVector(e3.copy(w).sub(c).multiplyScalar(1/(d||1)),(room*2-d)*(room*2-d)/(room*4))
    }
    w.sub(v);
    f.off.lerp(w,Math.min(1,dt*3));
    w.copy(f.p);
    f.p.copy(v).add(f.off);
    f.p.y=Math.max(f.p.y,H(f.p.x,f.p.z)+.6);
    // it looks where it goes
    const dx=f.p.x-w.x,dz=f.p.z-w.z,want=Math.atan2(dx,dz);
    if(f.yaw==null)f.yaw=spin+f.lag+turn+PI/2;
    else if(dt>0&&Math.hypot(dx,dz)/dt>.12)f.yaw+=clamp(angle(want-f.yaw),-dt*(3+dash*6),dt*(3+dash*6));
    f.oar+=dt*(2+pace*4.5);
    // the lamps: long on and short off at night, by day only now and then
    if((f.wait-=dt)<0){
      f.lit=!f.lit;
      f.wait=f.lit?mix(.7,1.3,night)+R()*mix(.8,1.7,night):mix(1.1,.22,night)+R()*mix(2.2,.3,night)
    }
    if(dash>.3){
      f.lit=false;
      f.wait=.15+R()*.9
    }
    const o=fine!=far&&f.p.distanceToSquared(c)<reach?fine:far,bend=.15+.2*dash;
    e.set(.04*Math.sin(t*.7+f.ph),f.yaw,0);
    m.compose(f.p,q4.setFromEuler(e),size.setScalar(f.s));
    for(const g of f.lit?[o,lamp]:[o]){
      g.beat.setXYZ(g.n,f.oar%(4*PI),bend,0);
      g.im.setMatrixAt(g.n++,m)
    }
    if(f.lit)dots.setXYZ(i,f.p.x+Math.sin(f.yaw)*.54*f.s,f.p.y,f.p.z+Math.cos(f.yaw)*.54*f.s);
    else dots.setY(i,-999)
  }
  if(close<3&&rest<0){
    api.run=1.5;
    rest=7
  }
}
// for filming, the console and the tests: in front of you for a minute, where there is room
function near(ahead=6){
  const c=cam.position;
  cam.getWorldDirection(v).setY(0).normalize();
  const at=Math.atan2(v.x,v.z);
  for(const a of[0,.5,-.5,1,-1,1.6,-1.6,PI]){
    const x=c.x+Math.sin(at+a)*ahead,z=c.z+Math.cos(at+a)*ahead;
    if(!place(x,Math.max(c.y,H(x,z)+2.2),z,false,at+a+PI/2))continue;
    called=60;
    return api
  }
  return null
}
// the nearest stone arch they could be under, for the travel list
api.spot=()=>EMBERLIFE.big(1)[0];
return api})();
