/* Driving your own boat away from the dock, at the end of the opening, with the radio on (Tyler, Dec 27 and 28 2026).
   You sit in the captain's seat. Buoys mark the way out to sea, and the boat finds it by itself if you only listen.
   js/game/intro.js plays it: DRIVE.start(boat, place, solid) once you are aboard, DRIVE.step(dt, clock, turn, gas) every frame,
   DRIVE.eye(v) for where your eyes are, DRIVE.stop() at the end. Everything here is in the dock's own room. One global: DRIVE. */
const DRIVE=(()=>{
const SEAT=[-1.14,2.12,-3.96],GATE=[[-13,-20],[-20,-45],[-22,-74],[-17,-106],[-10,-140],[-6,-176],[-8,-214],[-12,-254]],WIDE=4.6;
const at={x:0,z:0,h:0,v:0,w:0,idle:9,gate:0,t:0};
let boat=null,home=null,wheel=null,buoys=null,foam=null,on=false;
function buoy(k,c){ // a steel can on the water with a light on top
  k.indoor=true;
  k.la([[0,-.35],[.5,-.3],[.58,-.05],[.58,.22],[.5,.3],[0,.3]],0,0,0,c,0,28,21);
  k.cy(.6,.6,.09,0,.02,0,'#2a2f31',0,28);
  for(let i=0;i<4;i++){const a=i*Math.PI/2+.4,s=Math.sin(a),q=Math.cos(a);k.st([s*.42,.28,q*.42],[s*.14,1.5,q*.14],.025,c,8)}
  k.cy(.2,.26,.42,0,1.14,0,c,0,20);
  k.cy(.17,.17,.05,0,1.52,0,'#2a2f31',0,20);
  k.sp(.09,0,1.6,0,c=='#c4392d'?'#ff8a6a':'#8dffb4',1,1,1.2,1,14)
}
function trail(){ // the white water behind her: wider and thinner the further back
  const c=document.createElement('canvas'),x=c.getContext('2d');
  c.width=128;
  c.height=512;
  for(let i=0;i<2600;i++){
    const v=Math.random()**1.5,e=.25+.75*v,u=(Math.random()*2-1),edge=Math.abs(u)**3;
    x.fillStyle=`rgba(255,255,255,${(.1+.5*edge+.35*(1-v)**4)*(1-v)**1.2})`;
    x.beginPath();
    x.ellipse(64+u*56*e,v*505+3,1+Math.random()*4,2+Math.random()*7,0,0,7);
    x.fill()
  }
  const t=new T.CanvasTexture(c),g=new T.PlaneGeometry(8,26,1,1);
  t.colorSpace=T.SRGBColorSpace;
  g.rotateX(-Math.PI/2).rotateY(Math.PI).translate(0,.42,-19);
  foam=new T.Mesh(g,new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,opacity:0,fog:false}));
  foam.renderOrder=5
}
function make(root,solid){
  trail();
  root.add(foam);
  buoys=new T.Group;
  const L=[['#c4392d',1],['#2c8a57',-1]].map(([c,s])=>{const k=new MODELS.Kit;buoy(k,c);return[k,s]});
  for(const[k,s]of L){
    const one=solid(k,false);
    GATE.forEach(([x,z],i)=>{
      const b=i?one.clone():one,a=GATE[i-1]||[0,-8],d=Math.hypot(x-a[0],z-a[1]);
      b.position.set(x-(z-a[1])/d*WIDE*s,0,z+(x-a[0])/d*WIDE*s);
      b.at=i*1.7+s;
      b.home=b.position.clone();
      buoys.add(b)
    })
  }
  root.add(buoys)
}
function start(model,root,solid){
  boat=model;
  if(!buoys)make(root,solid);
  buoys.visible=foam.visible=on=true;
  for(const b of buoys.children)b.position.copy(b.home);
  if(!home){
    home={p:boat.position.clone(),h:boat.rotation.y};
    const w=BOAT.dyn[0].at;
    wheel=boat.children.find(o=>Math.hypot(o.position.x-w[0],o.position.y-w[1],o.position.z-w[2])<.01)
  }
  Object.assign(at,{x:home.p.x,z:home.p.z,h:home.h,v:0,w:0,idle:9,gate:0,t:0})
}
function stop(){ // back to the dock, for the next time
  on=false;
  if(buoys)buoys.visible=foam.visible=false;
  if(home){boat.position.copy(home.p);boat.rotation.set(0,home.h,0)}
}
// turn: 1 to the left, -1 to the right. gas: 1 faster, -1 slower. Gives how far the boat turned, so your head can go with it
function step(dt,clock,turn,gas){
  at.t+=dt;
  at.idle=turn?0:at.idle+dt;
  const mid=GATE[at.gate],off=mix(1,0,ss(-4.6,-9,at.z));
  if(mid&&at.z<mid[1]+3)at.gate++;
  let want=turn;
  // hands off the wheel for a moment, or too close to the dock: she finds the way herself
  if(at.idle>1.4||off>.02){
    const to=mid||[at.x,at.z-40],a=off>.02?Math.PI:Math.atan2(to[0]-at.x,to[1]-at.z),d=Math.atan2(Math.sin(a-at.h),Math.cos(a-at.h));
    want=mix(clamp(d*2.2,-1,1),turn,at.idle>1.4?0:1-off)
  }
  at.w+=(want-at.w)*(1-Math.exp(-dt*2.6));
  at.v+=((gas>0?8.5:gas<0?2.6:6)*ss(.4,3,at.t)-at.v)*(1-Math.exp(-dt*.8));
  const by=at.w*.42*Math.min(1,at.v/3)*dt;
  at.h+=by;
  at.x+=Math.sin(at.h)*at.v*dt;
  at.z=Math.min(home.p.z,at.z+Math.cos(at.h)*at.v*dt);
  const sea=ss(-8,-50,at.z),k=at.v/8.5;
  boat.position.set(at.x,home.p.y+Math.sin(clock*.9)*.05+Math.sin(clock*1.7)*.07*sea,at.z);
  boat.rotation.set(-.035*k+Math.sin(clock*1.35)*.016*(.4+sea),at.h,Math.sin(clock*.7)*.012+at.w*.05*k+Math.sin(clock*1.1)*.012*sea,'YXZ');
  if(wheel)wheel.rotation.z=at.w*1.5+Math.sin(clock*2.3)*.03;
  foam.position.set(at.x,home.p.y,at.z);
  foam.rotation.y=at.h-at.w*.12;
  foam.material.opacity=.85*k;
  for(const b of buoys.children){
    // one that is in the way gets shoved aside
    const dx=b.position.x-at.x,dz=b.position.z-at.z,c=Math.cos(at.h),q=Math.sin(at.h),side=dx*c-dz*q,along=dx*q+dz*c;
    if(Math.abs(side)<2.7&&along>-6.5&&along<8){
      const go=(side<0?-1:1)*(2.7-Math.abs(side))*Math.min(1,dt*9);
      b.position.x+=c*go;
      b.position.z-=q*go
    }
    b.position.y=home.p.y+Math.sin(clock*1.1+b.at)*.07;
    b.rotation.x=Math.sin(clock*.9+b.at)*.07;
    b.rotation.z=Math.sin(clock*1.2+b.at*2)*.07
  }
  return by
}
return{start,step,stop,eye:v=>boat.localToWorld(v.set(...SEAT)),at,GATE,get on(){return on}}
})();
