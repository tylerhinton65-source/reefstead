/* ---------- The storm that opens the promo video ----------
   Night, heavy rain, waves three times as high, and lightning beside the little boat. One flash shows the rings of Atlantis on the sea floor
   under it. Only a film shot turns it on (shots.js, 'The storm'), so its effects are made then and cost a normal start nothing.
   STORM.on() and off() swap the look of the sea and the sky of js/surface.js for stormy copies. step(t) sets everything for t seconds into the
   shot, light() comes after the game's own light. STRIKES says when lightning is seen and how bright, `bolt` that it comes down close by. */
const STORM=(()=>{
const SWELL=2.7;
const STRIKES=[{t:.85,k:.28,a:2.5},{t:2,k:1,bolt:1,a:0},{t:2.2,k:.75,bolt:1,a:0},{t:2.42,k:.45,bolt:1,a:0},{t:3.3,k:.22,a:-1.7}];
const api={live:false,SWELL,flash:0};
const un={uFl:{value:0},uFd:{value:new T.Vector3(0,.3,1)},uAt:{value:new T.Vector4(0,0,60,0)},uMap:{value:null}};
let sea,sky,rain,bolt,was=null;

/* The plan of the lost city from above: rings of land and water, roads to the middle, houses along the rings */
function plan(){
  const n=1024,c=document.createElement('canvas'),x=c.getContext('2d'),m=n/2;
  c.width=c.height=n;
  x.fillStyle='#000';
  x.fillRect(0,0,n,n);
  x.translate(m,m);
  x.strokeStyle=x.fillStyle='#fff';
  const ring=(r,w,a)=>{x.globalAlpha=a;x.lineWidth=w;x.beginPath();x.arc(0,0,r,0,7);x.stroke()};
  for(const[r,w]of[[470,5],[425,16],[330,5],[288,16],[196,5],[158,14],[448,2],[400,2],[264,2],[308,2],[222,2],[176,2]])ring(r,w,w>9?.85:.6);
  for(let i=0;i<8;i++){
    x.save();
    x.rotate(i*PI/4+PI/8);
    x.globalAlpha=.8;
    x.fillRect(-5,96,10,i%2?232:374);
    x.restore()
  }
  let s=7;
  const rn=()=>(s=s*16807%2147483647)/2147483647;
  for(const[r,k]of[[450,110],[402,96],[376,90],[352,80],[310,74],[266,60],[242,54],[218,48],[178,38],[120,22]])for(let i=0;i<k;i++){
    if(rn()<.18)continue;
    x.save();
    x.rotate((i+rn()*.4)/k*2*PI);
    x.translate(0,r);
    x.globalAlpha=.35+rn()*.6;
    const w=5+rn()*9;
    if(rn()<.35){x.beginPath();x.arc(0,0,w*.6,0,7);x.fill()}else x.fillRect(-w/2,-w/2,w,w*(.7+rn()*.6));
    x.restore()
  }
  // the temple in the middle
  x.globalAlpha=1;
  x.beginPath();
  x.arc(0,0,34,0,7);
  x.fill();
  ring(56,7,1);
  ring(84,9,.9);
  for(let i=0;i<16;i++){
    x.save();
    x.rotate(i*PI/8);
    x.fillRect(-4,64,8,14);
    x.restore()
  }
  const t=new T.CanvasTexture(c);
  t.anisotropy=8;
  return t
}

function make(){
  const S0=SURFACE.parts(),swap=(s,L)=>{
    for(const[a,b]of L){
      if(!s.includes(a))throw Error('storm: '+a.slice(0,40));
      s=s.replace(a,b)
    }
    return s
  };
  // low racing clouds, lit from inside by the lightning. No stars, no moon
  const dark=[['vec3 sky(vec3 d,int n){',`uniform float uFl;uniform vec3 uFd;vec3 sky0(vec3 d,int n);
vec3 sky(vec3 d,int n){float y=max(d.y,0.);vec2 p=d.xz/(y+.2)*.95+vec2(uT*.05,uT*.02);float q=cloud(p,n>3?6:4),r=cloud(p*2.3+7.,3);
  vec3 g=mix(vec3(.008,.013,.022),vec3(.05,.066,.088),smoothstep(.25,.8,q));g=mix(vec3(.05,.07,.09),g,smoothstep(0.,.2,y));
  float a=max(dot(normalize(d+vec3(0.,.001,0.)),uFd),0.);
  g+=uFl*vec3(.62,.76,1.)*(.07+.3*pow(a,5.)+.12*pow(a,30.))*(.12+1.5*smoothstep(.3,.75,q)+.5*r);return g;}
vec3 sky0(vec3 d,int n){`],['vec3 orb(vec3 d){','vec3 orb(vec3 d){return vec3(0.);']];
  // no wave comes over the side: near the hull the sea stays below the rail
  const wet9=s=>s.includes('uShip>.5')?swap(s,[['vP=w;vN=',
    'if(uShip>.5){vec3 q=(uBoat*vec4(w,1.)).xyz;w.y-=max(0.,q.y-.12)*(1.-smoothstep(.6,5.,length(max(vec2(0.),abs(q.xz-vec2(0.,.4))-vec2(1.7,6.)))));}vP=w;vN=']]):s;
  const mk=(o,L)=>new T.ShaderMaterial({side:o.material.side,transparent:true,depthWrite:o.material.depthWrite,uniforms:{...o.material.uniforms,...un},vertexShader:wet9(o.material.vertexShader),
    fragmentShader:swap(o.material.fragmentShader,[...dark,...L])});
  sky=mk(S0.sky,[['c+=vec3(.85,.92,1.)*step','c+=0.*step'],['smoothstep(0.,-.05,n.y))','.25*smoothstep(0.,-.05,n.y))']]);
  sea=mk(S0.sea,[['void main(){float sd=9.;','uniform vec4 uAt;uniform sampler2D uMap;\nvoid main(){float sd=9.;'],
    ['vec3 c=mix(body,rf,F);',`body+=vec3(.006,.03,.038)*(.4+cr);body+=uFl*vec3(.02,.13,.15)*(.35+cr);vec3 c=mix(body,rf,F*.8);
    // the city down there: look through the water, bent by the waves, and only while the lightning shines in
    {vec3 M=normalize(mix(vec3(0.,1.,0.),N,.11)),rr=refract(-V,M,.75);vec2 q=(vP.xz+rr.xz/max(-rr.y,.3)*6.-uAt.xy)/(uAt.z*2.)+.5;
     {float e=.004,a=texture2D(uMap,q).r*.4+.15*(texture2D(uMap,q+vec2(e,0.)).r+texture2D(uMap,q-vec2(e,0.)).r+texture2D(uMap,q+vec2(0.,e)).r+texture2D(uMap,q-vec2(0.,e)).r);
       float r=length(q-.5)*2.;c+=uAt.w*(1.-smoothstep(.93,1.,r))*(vec3(.0,.07,.08)+a*a*vec3(.12,.62,.58)+a*vec3(.0,.2,.2))*(.55+.75*cloud(vP.xz*.09+uT*.1,3))*(1.-F*.6);}}`],
    // drops hitting the water, and wind-blown foam
    ['float fo=foamy(vP.xz)*(fm*1.5','{vec2 u=vP.xz*3.4,id=floor(u);float k=h1(id+floor(uT*9.+h1(id)*9.)*3.7),l=length(fract(u)-.5);c+=vec3(.3,.36,.4)*step(.92,k)*smoothstep(.13,.0,abs(l-.22))*nr*(.35+2.*uFl);}\n    float fo=foamy(vP.xz)*(fm*1.5+.22*smoothstep(.45,1.1,vH)'],
    ['clamp(fo,0.,.85));','clamp(fo,0.,.85));c+=fo*uFl*vec3(.4,.5,.6);']]);
  un.uMap.value=plan();
  // rain: thin streaks in a box round the camera, blown sideways
  const N=9000,p=new Float32Array(N*6),w=new Float32Array(N*2);
  for(let i=0;i<N;i++){
    const a=[Math.random(),Math.random(),Math.random()],k=Math.random();
    p.set([...a,...a],i*6);
    w.set([k,k+2],i*2)
  }
  const g=new T.BufferGeometry;
  g.setAttribute('position',new T.BufferAttribute(p,3));
  g.setAttribute('w',new T.BufferAttribute(w,1));
  rain=new T.LineSegments(g,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{uT:un.uT||{value:0},uFl:un.uFl,uP:{value:new T.Vector3}},
    vertexShader:`attribute float w;uniform float uT;uniform vec3 uP;varying float a;
void main(){float k=mod(w,2.),e=step(1.5,w),B=mix(9.,34.,k);vec3 v=vec3(-7.,-(24.+8.*k),3.);vec3 p=position*B+v*uT;p=mod(p-uP+B*.5,B)-B*.5+uP;p+=v*e*.022;
  vec4 m=viewMatrix*vec4(p,1.);a=mix(.24,.085,k)*smoothstep(.6,2.2,-m.z)*(1.-.45*e);gl_Position=projectionMatrix*m;}`,
    fragmentShader:'uniform float uFl;varying float a;void main(){gl_FragColor=vec4(vec3(.52,.62,.72)*(1.+3.2*uFl),a);}'}));
  rain.frustumCulled=false;
  rain.renderOrder=6;
  bolt=new T.Mesh(new T.BufferGeometry,new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{k:{value:0}},
    vertexShader:'attribute vec2 u;varying vec2 q;void main(){q=u;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'uniform float k;varying vec2 q;void main(){float x=abs(q.x),c=smoothstep(.13,.04,x)*5.,h=pow(max(0.,1.-x),3.)*.5;gl_FragColor=vec4((vec3(1.,1.,1.)*c+vec3(.35,.55,1.)*h)*k*q.y,1.);}'}));
  bolt.frustumCulled=false;
  bolt.renderOrder=5;
  scene.add(rain,bolt)
}
/* a crooked line from the clouds to the water with a few branches, as flat strips that face `from` */
function crack(at,from,seed){
  let s=seed;
  const rn=()=>(s=s*16807%2147483647)/2147483647-.5,P=[],Q=[],I=[],side=new T.Vector3(at.z-from.z,0,from.x-at.x).normalize(),v=new T.Vector3;
  const line=(a,b,rough,w,k,depth)=>{
    let L=[a,b];
    for(let n=0,r=rough;n<6;n++,r*=.54){
      const M=[L[0]];
      for(let i=1;i<L.length;i++){
        const m=L[i-1].clone().lerp(L[i],.5+rn()*.2).addScaledVector(side,rn()*r*2);
        m.y+=rn()*r*.5;
        M.push(m,L[i])
      }
      L=M
    }
    L.forEach((p,i)=>{
      const f=i/(L.length-1),d=L[Math.min(L.length-1,i+1)].clone().sub(L[Math.max(0,i-1)]).normalize(),n=v.copy(from).sub(p).cross(d).normalize(),z=w*(depth?1-f*.85:1),b=P.length/3;
      P.push(p.x+n.x*z,p.y+n.y*z,p.z+n.z*z,p.x-n.x*z,p.y-n.y*z,p.z-n.z*z);
      const e=k*(depth?1-f:1);
      Q.push(1,e,-1,e);
      if(i)I.push(b-2,b-1,b,b,b-1,b+1);
      if(depth<2&&i>6&&i<L.length-8&&rn()>.455)
        line(p.clone(),p.clone().addScaledVector(side,(rn()>0?1:-1)*(9+rn()*8)*(depth?.5:1)).add(new T.Vector3(0,-(12+rn()*10)*(depth?.5:1),0)),rough*.35,w*.5,k*.6,depth+1)
    })
  };
  line(new T.Vector3(at.x+side.x*13,at.y+92,at.z+side.z*13),at.clone(),8,2.6,1,0);
  const g=bolt.geometry=new T.BufferGeometry;
  g.setAttribute('position',new T.Float32BufferAttribute(P,3));
  g.setAttribute('u',new T.Float32BufferAttribute(Q,2));
  g.setIndex(I)
}
api.on=(boat,from)=>{
  un.uT=SURFACE.parts().sea.material.uniforms.uT;
  if(!sea)make();
  if(!was){
    const q=SURFACE.parts();
    was=[q.sea.material,q.sky.material];
    q.sea.material=sea;
    q.sky.material=sky
  }
  SURFACE.swell(SWELL);
  un.uAt.value.set(boat.x,boat.z,40,0);
  // behind the boat, a little to the right as the camera sees it
  const d=new T.Vector3(boat.x-from.x,0,boat.z-from.z).normalize(),at=new T.Vector3(boat.x+d.x*34-d.z*19,SURFACE.SEA-1,boat.z+d.z*34+d.x*19);
  api.at=at;
  crack(at,from,41);
  api.dir=new T.Vector3(at.x-from.x,26,at.z-from.z).normalize();
  rain.visible=bolt.visible=api.live=true
};
api.step=t=>{
  let f=0,b=0;
  for(const s of STRIKES){
    const h=t-s.t;
    if(h<0||h>1.4)continue;
    const e=s.k*(h<.05?1:Math.exp(-(h-.05)*(s.bolt?7:5)));
    if(e>f){
      f=e;
      un.uFd.value.copy(api.dir);
      if(!s.bolt)un.uFd.value.applyAxisAngle(new T.Vector3(0,1,0),s.a*.25)
    }
    if(s.bolt)b=Math.max(b,h<.16?s.k:0)
  }
  api.flash=f;
  un.uFl.value=f;
  bolt.material.uniforms.k.value=b;
  // the rings stay in the eye a little longer than the flash
  const h=t-2;
  un.uAt.value.w=h<0?0:Math.min(1,h/.04)*(1-ss(.55,1.5,h))*1.1;
  rain.material.uniforms.uP.value.copy(cam.position)
};
// after the game has set its light for this frame
api.light=()=>{
  sun.color.set('#b9d2ff');
  sun.intensity=.12+api.flash*5;
  hemi.color.set('#8fb0d8');
  hemi.intensity=.3+api.flash*1.6;
  scene.fog.color.setRGB(.03+.12*api.flash,.045+.15*api.flash,.06+.18*api.flash);
  scene.fog.density=.006
};
api.off=()=>{
  if(!was)return;
  const q=SURFACE.parts();
  [q.sea.material,q.sky.material]=was;
  was=null;
  SURFACE.swell(1);
  rain.visible=bolt.visible=api.live=false;
  dirtyShadow=true
};
return api})();
