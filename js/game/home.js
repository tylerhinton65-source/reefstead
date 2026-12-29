/* Furniture that does something: the television.
   Every television shares one moving picture (REELS.tele in js/reels.js), drawn 12 times a second and only while somebody is near a set that is on.
   One global: HOME. base.js calls fit, verb, act and step. */
const HOME=(()=>{
const{W,H,LOOP}=REELS.TV,NEAR=13,TV=FURNITURE.TV; // LOOP: seconds until the film starts again
let c=null,x=null,tex=null,mat=null,last=-1,shots=false;
// a soft shadow on the floor under every piece, so furniture stands on the floor instead of floating above it
const shade=new THREE.ShaderMaterial({
  transparent:true,
  depthWrite:false,
  polygonOffset:true,
  polygonOffsetFactor:-1,
  polygonOffsetUnits:-2,
  // q is only there under curved furniture, whose shadow is bent: where in the straight shadow this is, and how big that is
  vertexShader:`attribute vec4 q;
    varying vec2 p,s;
    void main(){
      s=vec2(length(modelMatrix[0].xyz),length(modelMatrix[2].xyz));
      p=position.xz*s;
      if(q.z>0.){p=q.xy;s=q.zw;}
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
  const m=new THREE.Mesh(d.bend?d.shadow():flat,shade);
  if(!d.bend)m.scale.set(d.w+.42,1,d.d+.42);
  m.position.y=.034;
  m.userData.fine=1;
  g.add(m)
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
  REELS.tele(x,3)
}
const isTV=t=>t=='tv'||!!ITEMS[t].tv;
const isOn=q=>POWER.on(q)&&!q.age; // age 1 means switched off; it is saved with every item
return{
  // the screen, added to each television as it is put together
  spare:[shade],
  fit(t,g){
    ground(t,g);
    if(!isTV(t))return;
    if(!c)start();
    const m=new T.Mesh(new T.PlaneGeometry(TV.w,TV.h),mat);
    m.position.set(0,TV.y,TV.z);
    g.add(m);
    g.userData.screen=m
  },
  verb:q=>isTV(q.t)&&D.dry?q.age?'Turn on':'Turn off':'',
  act(q){
    if(!isTV(q.t))return false;
    q.age=q.age?0:1;
    if(!q.age&&!POWER.on(q))say('The television needs power.');
    SOUND.pick();
    save();
    return true
  },
  isOn,
  step(t){
    // pictures for the screens, one every other frame, while something asks for them
    if(shots=!shots)STUDIO.step();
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
    REELS.tele(x,f/12%LOOP);
    tex.needsUpdate=true
  }
}
})();
