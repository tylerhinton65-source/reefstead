/* Furniture that does something: the television.
   Every television shares one small moving picture, drawn 12 times a second and only while somebody is near a set that is on.
   One global: HOME. base.js calls fit, verb, act and step. */
const HOME=(()=>{
const W=320,H=180,LOOP=9,NEAR=13,TV=FURNITURE.TV; // LOOP: seconds until the film starts again
let c=null,x=null,tex=null,mat=null,last=-1;
// a soft shadow on the floor under every piece, so furniture stands on the floor instead of floating above it
const shade=new THREE.ShaderMaterial({
  transparent:true,
  depthWrite:false,
  polygonOffset:true,
  polygonOffsetFactor:-1,
  polygonOffsetUnits:-2,
  vertexShader:`varying vec2 p,s;
    void main(){
      s=vec2(length(modelMatrix[0].xyz),length(modelMatrix[2].xyz));
      p=position.xz*s;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
  fragmentShader:`varying vec2 p,s;
    void main(){
      vec2 q=abs(p)-s*.5+.48;
      float d=length(max(q,0.))+min(max(q.x,q.y),0.);
      float a=1.-smoothstep(-.05,.48,d);
      gl_FragColor=vec4(.05,.035,.03,.5*a*a);
    }`
}),flat=new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2);
function ground(t,g){
  const d=ITEMS[t];
  if(d.out||d.wall||d.flat||d.at||d.built||t=='stairs'||t=='ladder')return;
  const m=new THREE.Mesh(flat,shade);
  m.scale.set(d.w+.42,1,d.d+.42);
  m.position.y=.034;
  m.userData.fine=1;
  g.add(m)
}
const wave=(t,n,p=0)=>Math.sin((t/LOOP*n+p)*Math.PI*2); // n whole swings in every loop, so the end meets the start
const oval=(a,b,r,s,turn=0)=>{x.beginPath();x.ellipse(a,b,r,s,turn,0,7);x.fill()};
function hills(t,y,h,n,laps,color){
  x.fillStyle=color;
  x.beginPath();
  x.moveTo(0,H);
  for(let i=0;i<=W;i+=8){
    const u=(i/W+t/LOOP*laps)*n*Math.PI*2;
    x.lineTo(i,y+Math.sin(u)*h+Math.sin(u*2+1)*h*.4)
  }
  x.lineTo(W,H);
  x.fill()
}
function whale(a,b,t){
  const flick=wave(t,6);
  x.save();
  x.translate(a,b);
  x.rotate(wave(t,2)*.05);
  x.fillStyle='#3f7f9b';
  x.beginPath();
  x.moveTo(62,-6);
  x.bezierCurveTo(48,-42,-20,-38,-70,-6+flick*3);
  x.lineTo(-98,-24+flick*9);
  x.lineTo(-88,-2+flick*7);
  x.lineTo(-100,18+flick*9);
  x.lineTo(-68,8+flick*3);
  x.bezierCurveTo(-20,34,52,32,62,-6);
  x.fill();
  x.fillStyle='#e9e2cf';
  x.beginPath();
  x.moveTo(60,2);
  x.bezierCurveTo(44,32,-6,30,-34,16);
  x.bezierCurveTo(0,20,36,16,60,2);
  x.fill();
  x.fillStyle='#2f6a86';
  oval(4,20,20,7,.6+flick*.2);
  // it winks once in every loop
  x.fillStyle='#16303c';
  if(t%LOOP>5.2&&t%LOOP<5.6)x.fillRect(35,-6,9,2);
  else{
    oval(40,-5,3.6,4.2);
    x.fillStyle='#ffffff';
    oval(41.2,-6.4,1.2,1.4)
  }
  x.restore()
}
function sub(a,b,t){
  x.save();
  x.translate(a,b);
  x.rotate(wave(t,3)*.07);
  x.fillStyle='rgba(255,240,180,.22)';
  x.beginPath();
  x.moveTo(24,-2);
  x.lineTo(92,-20);
  x.lineTo(92,28);
  x.lineTo(24,6);
  x.fill();
  x.fillStyle='#c98a1e';
  x.fillRect(-6,-26,10,14);
  x.fillRect(-2,-31,14,5);
  x.fillStyle='#f0b532';
  oval(0,0,28,15);
  x.fillStyle='#d9613c';
  x.fillRect(-33,-3,7,6);
  oval(-35,0,2.5,11*Math.abs(wave(t,27))+2);
  for(const q of[-10,4,17]){
    x.fillStyle='#8a5a1c';
    oval(q,-1,5.4,5.4);
    x.fillStyle='#c6f2f0';
    oval(q,-1,3.8,3.8)
  }
  x.restore()
}
function draw(t){
  const g=x.createLinearGradient(0,0,0,H);
  g.addColorStop(0,'#8fd9d4');
  g.addColorStop(.5,'#3a9db0');
  g.addColorStop(1,'#1d5f7c');
  x.fillStyle=g;
  x.fillRect(0,0,W,H);
  x.fillStyle='rgba(255,250,220,.13)';
  for(let i=0;i<4;i++){
    const a=30+i*85+wave(t,1,i*.3)*14;
    x.beginPath();
    x.moveTo(a,0);
    x.lineTo(a+26,0);
    x.lineTo(a-24,H);
    x.lineTo(a-80,H);
    x.fill()
  }
  hills(t,122,12,1,1,'#2b7f93');
  whale(W*(.6+wave(t,1)*.1),70+wave(t,2,.2)*7,t);
  hills(t,142,9,2,1,'#1f6279');
  // a small shoal going the other way
  for(let i=0;i<9;i++){
    const a=W+20-((t/LOOP+i*.035)%1)*(W+60)+(i%3)*9,b=116+(i%4)*8+wave(t,4,i*.2)*3;
    x.fillStyle=i%3?'#ffb45e':'#ff8a6b';
    oval(a,b,5.5,2.8);
    x.beginPath();
    x.moveTo(a+4,b);
    x.lineTo(a+10,b-3.5);
    x.lineTo(a+10,b+3.5);
    x.fill()
  }
  sub(W*(.25+wave(t,1,.1)*.08),104+wave(t,2,.6)*8,t);
  hills(t,166,5,3,2,'#e3c790');
  for(let i=0;i<8;i++){
    const a=((i/8-t/LOOP*2)%1+1)%1*(W+40)-20,k=['#e8718d','#f08a4b','#a77bd0','#57b08a'][i%4];
    x.strokeStyle=k;
    x.lineWidth=5;
    x.lineCap='round';
    for(const s of[-1,0,1]){
      x.beginPath();
      x.moveTo(a,H);
      x.quadraticCurveTo(a+s*4,H-14,a+s*10+wave(t,3,i*.2)*2,H-22-(s?0:8));
      x.stroke()
    }
  }
  x.fillStyle='rgba(235,255,255,.6)';
  for(let i=0;i<12;i++){
    const u=(t/LOOP*2+i*.137)%1;
    oval(W*(.25+wave(t,1,.1)*.08)-38-u*34+Math.sin(i*5+u*9)*4,104-u*90+i%3*4,1.2+i%3,1.2+i%3)
  }
}
function start(){
  c=document.createElement('canvas');
  c.width=W;
  c.height=H;
  x=c.getContext('2d');
  tex=new T.CanvasTexture(c);
  tex.colorSpace=T.SRGBColorSpace;
  tex.generateMipmaps=false;
  tex.minFilter=T.LinearFilter;
  // the same kind of look as the signs, so there is no new effect to prepare
  mat=new T.MeshBasicMaterial({map:tex,transparent:true});
  draw(3)
}
const isOn=q=>POWER.on(q)&&!q.age; // age 1 means switched off; it is saved with every item
return{
  // the screen, added to each television as it is put together
  spare:[shade],
  fit(t,g){
    ground(t,g);
    if(t!='tv')return;
    if(!c)start();
    const m=new T.Mesh(new T.PlaneGeometry(TV.w,TV.h),mat);
    m.position.set(0,TV.y,TV.z);
    g.add(m);
    g.userData.screen=m
  },
  verb:q=>q.t=='tv'&&D.dry?q.age?'Turn on':'Turn off':'',
  act(q){
    if(q.t!='tv')return false;
    q.age=q.age?0:1;
    if(!q.age&&!POWER.on(q))say('The television needs power.');
    SOUND.pick();
    save();
    return true
  },
  isOn,
  step(t){
    let near=false;
    for(const q of base.it){
      const m=q.g.userData.screen;
      if(!m)continue;
      const d=cam.position.distanceTo(q.g.position);
      m.visible=isOn(q)&&d<(coarse?28:48);
      near=near||m.visible&&d<NEAR
    }
    const f=Math.floor(t*12);
    if(!near||f==last)return;
    last=f;
    draw(f/12%LOOP);
    tex.needsUpdate=true
  }
}
})();
