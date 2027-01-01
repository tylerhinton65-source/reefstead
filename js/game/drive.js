/* Driving your own boat away from the dock, at the end of the opening, with the radio on (Tyler, Dec 27 and 28 2026).
   You sit in the captain's seat. Open water, no buoys (Tyler). If you only listen, the boat turns for the light by itself,
   slowly and never by much: it used to follow a row of points and tugged at the wheel (Tyler, Dec 31: "jerks me to the left and right").
   A tall gold light stands where to go (Tyler, Dec 29: "make it really obvious"), and a gold dot crawls along the route on the boat's chart.
   js/game/intro.js plays it: DRIVE.start(boat, place) once you are aboard, DRIVE.step(dt, clock, turn, gas) every frame,
   DRIVE.eye(v) for where your eyes are, DRIVE.stop() at the end. Everything here is in the dock's own room. One global: DRIVE. */
const DRIVE=(()=>{
const SEAT=[-1.14,2.12,-3.96],SPOT=[-10,-240],NEAR=16; // where the light stands, and how close is there
const at={x:0,z:0,h:0,v:0,w:0,idle:9,t:0,d:240,there:0};
// the outline of the hull as points beside each other: how far along, half how wide
const RIM=[[-6.3,2.25],[-5,2.5],[-3,2.65],[0,2.65],[2.5,2.45],[4.5,1.85],[6,1.1],[7.4,.2]];
const side=h=>Math.max(...RIM.map(([z,w])=>z*Math.cos(h)+w*Math.abs(Math.sin(h)))); // how close it comes to the dock when she points that way
let boat=null,home=null,wheel=null,foam=null,beam=null,dot=null,on=false;
/* The white water behind her, lying on the waves themselves (Tyler, Dec 31 2026: "more realistic"). It is a band laid along the way she
   came, so it bends when she turns and stays where it is while she moves on. In the middle is what the propeller churned up, which
   breaks into lace and sinks away. On both sides is the wave from her bow, which spreads and fades. */
const ROWS=64,COLS=14,GAP=.9,STERN=6.1;
const way=[]; // where the stern was: x, z, which way she pointed, how hard she pushed
function trail(sea){
  const g=new T.BufferGeometry,I=[],n=ROWS*(COLS+1);
  for(let j=0;j<ROWS-1;j++)for(let i=0;i<COLS;i++){
    const a=j*(COLS+1)+i,b=a+COLS+1;
    I.push(a,b,a+1,a+1,b,b+1)
  }
  g.setAttribute('position',new T.BufferAttribute(new Float32Array(n*3),3));
  g.setAttribute('wake',new T.BufferAttribute(new Float32Array(n*3),3)); // metres to the side, metres behind, how strong
  g.setIndex(I);
  // the same waves as the sea, so the foam rides up and down on them
  const vs=sea.sea.material.vertexShader.replace('void main(){','attribute vec3 wake;varying vec3 vW;void main(){vW=wake;').replace('vP=w;','w.y+=.04+.002*distance(w,cameraPosition);vP=w;');
  foam=new T.Mesh(g,new T.ShaderMaterial({uniforms:sea.un,vertexShader:vs,transparent:true,depthWrite:false,side:T.DoubleSide,
    fragmentShader:SURFACE.NOI+`uniform float uT;varying vec3 vP,vN,vW;
float lace(vec2 p){float a=vn(p*.8),b=vn(p*2.1+a*1.7+uT*.05),c=vn(p*5.3-b*1.3-uT*.09);return 1.-abs((a*.34+b*.38+c*.28)*2.-1.)*1.9;}
void main(){
  float l=abs(vW.x),d=vW.y,n=lace(vP.xz),f=vn(vP.xz*9.+uT*.3);
  float wash=(1.-smoothstep(.45,1.,l/(1.35+.055*d+.5*(vn(vP.xz*.7)-.5))))*(.25*exp(-d/5.)+.95*exp(-d/24.));
  float q=(l-2.-.3*d)/(.3+.045*d),arm=exp(-q*q)*.8*exp(-d/15.);
  float a=max(smoothstep(1.-wash,1.32-wash*.55,n+.12*f),.85*smoothstep(1.-arm,1.4-arm*.5,n+.1*f));
  a=(a*(.72+.28*f)+.16*wash)*vW.z*smoothstep(0.,1.2,d)*(1.-smoothstep(44.,56.,d));
  if(a<.01)discard;
  vec3 c=mix(vec3(.5,.78,.84),vec3(.93,.98,1.),smoothstep(.1,.6,a))*(.86+.14*clamp(dot(normalize(vN),normalize(vec3(.4,.8,.3))),0.,1.));
  gl_FragColor=vec4(c,min(a,.92));
}`}));
  foam.frustumCulled=false;
  foam.renderOrder=5
}
function lay(){
  const p=foam.geometry.attributes.position,w=foam.geometry.attributes.wake,x=at.x-Math.sin(at.h)*STERN,z=at.z-Math.cos(at.h)*STERN,k=Math.min(1,at.v/6),q=way[0];
  if(!q||Math.hypot(x-q[0],z-q[1])>GAP){
    way.unshift([x,z,at.h,k]);
    way.length=Math.min(way.length,ROWS-1)
  }
  let d=0,X=x,Z=z;
  for(let j=0;j<ROWS;j++){
    const e=j?way[Math.min(j,way.length)-1]:[x,z,at.h,k],c=Math.cos(e[2]),s=Math.sin(e[2]);
    d+=Math.hypot(e[0]-X,e[1]-Z);
    [X,Z]=e;
    const half=3+.45*d;
    for(let i=0;i<=COLS;i++){
      const l=(i/COLS*2-1)*half,n=j*(COLS+1)+i;
      p.setXYZ(n,X+c*l,0,Z-s*l);
      w.setXYZ(n,l,d,e[3]*(j<way.length?1:0))
    }
  }
  p.needsUpdate=w.needsUpdate=true
}
function light(){ // the gold light: brightest at the water, gone at the top, soft at the sides
  const c=document.createElement('canvas'),x=c.getContext('2d'),I=x.createImageData(c.width=64,c.height=256);
  for(let j=0;j<256;j++)for(let i=0;i<64;i++){
    const u=Math.abs(i-31.5)/32,o=(j*64+i)*4,core=Math.exp(-u*u*60),v=j/255;
    I.data.set([255,mix(176,240,core),mix(40,190,core),255*Math.min(1,core+.5*Math.exp(-u*u*7))*(1-u)**.5*v**.8],o)
  }
  x.putImageData(I,0,0);
  const t=new T.CanvasTexture(c);
  t.colorSpace=T.SRGBColorSpace;
  beam=new T.Mesh(new T.PlaneGeometry(1,1).translate(0,.5,0),new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,opacity:0,fog:false}));
  beam.renderOrder=4;
  dot=new T.Mesh(new T.SphereGeometry(.0075,12,8),new T.MeshBasicMaterial({color:0xffd23c}))
}
function make(root,sea){
  trail(sea);
  light();
  root.add(foam,beam)
}
// a spot on the boat's chart: x to the right, y up the slope, as js/boat.js draws it
const chart=(x,y)=>dot.position.set(-1.14-x,1.645+.68*y+.733*.034,-2.89+.733*y-.68*.034);
function start(model,root,sea){
  boat=model;
  if(!foam)make(root,sea);
  way.length=0;
  foam.visible=beam.visible=on=true;
  boat.add(dot);
  beam.material.opacity=0;
  if(!home){
    home={p:boat.position.clone(),h:boat.rotation.y};
    const w=BOAT.dyn[0].at;
    wheel=boat.children.find(o=>Math.hypot(o.position.x-w[0],o.position.y-w[1],o.position.z-w[2])<.01)
  }
  Object.assign(at,{x:home.p.x,z:home.p.z,h:home.h,v:0,w:0,idle:9,t:0,d:240,there:0})
}
function stop(){ // back to the dock, for the next time
  on=false;
  if(foam)foam.visible=beam.visible=false;
  if(dot)dot.removeFromParent();
  if(home){boat.position.copy(home.p);boat.rotation.set(0,home.h,0)}
}
// turn: 1 to the left, -1 to the right. gas: 1 faster, -1 slower. Gives how far the boat turned, so your head can go with it
function step(dt,clock,turn,gas){
  at.t+=dt;
  at.idle=turn?0:at.idle+dt;
  const off=mix(1,0,ss(-4.6,-12,at.z)),err=a=>Math.atan2(Math.sin(a-at.h),Math.cos(a-at.h));
  let want=turn;
  // hands off the wheel for a while: a light touch towards the gold light, never a tug
  if(!at.there)want+=clamp(err(Math.atan2(SPOT[0]-at.x,SPOT[1]-at.z))*.8,-.3,.3)*ss(2,6,at.idle);
  // beside the dock she goes straight out, so nobody hits a post
  if(off>0)want=mix(want,clamp(err(Math.PI)*1.4,-1,1),off);
  at.w+=(want-at.w)*(1-Math.exp(-dt*2.2));
  at.v+=((at.there?1.2:gas>0?8.5:gas<0?2.6:6)*ss(.4,3,at.t)-at.v)*(1-Math.exp(-dt*.8));
  const by=at.w*.42*Math.min(1,at.v/3)*dt;
  at.h+=by;
  at.x+=Math.sin(at.h)*at.v*dt;
  at.z+=Math.cos(at.h)*at.v*dt;
  // she slides away from the dock sideways as she turns, so no part of her ever goes through it (Tyler, Dec 31 2026)
  at.z=Math.min(at.z,home.p.z+side(home.h)-.9*ss(0,4,at.t)-side(at.h));
  // how far to go. Once there she drifts, and the light has done its work
  at.d=Math.hypot(SPOT[0]-at.x,SPOT[1]-at.z);
  if(at.d<NEAR)at.there=1;
  const far=Math.max(60,at.d),k0=ss(1.5,4,at.t)*(.86+.14*Math.sin(clock*2.6));
  beam.position.set(SPOT[0],home.p.y,SPOT[1]);
  beam.scale.set(far*.15,20+far*.5,1);
  beam.rotation.y=Math.atan2(at.x-SPOT[0],at.z-SPOT[1]);
  beam.material.opacity=at.there?Math.max(0,beam.material.opacity-dt*.8):k0;
  const u=clamp(1-(at.d-NEAR)/(236-NEAR),0,1);
  chart(mix(-.1,.2,u),mix(-.075,.092,u)+.02*Math.sin(u*5)*(1-u));
  dot.scale.setScalar(1+.35*Math.sin(clock*5));
  const sea=ss(-8,-50,at.z),k=at.v/8.5;
  boat.position.set(at.x,home.p.y+Math.sin(clock*.9)*.05+Math.sin(clock*1.7)*.07*sea,at.z);
  boat.rotation.set(-.035*k+Math.sin(clock*1.35)*.016*(.4+sea),at.h,Math.sin(clock*.7)*.012+at.w*.05*k+Math.sin(clock*1.1)*.012*sea,'YXZ');
  if(wheel)wheel.rotation.z=at.w*1.5+Math.sin(clock*2.3)*.03;
  lay();
  return by
}
return{start,step,stop,eye:v=>boat.localToWorld(v.set(...SEAT)),at,SPOT,RIM,get on(){return on}}
})();
