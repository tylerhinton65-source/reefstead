/* ---------- Outside things at work: light at night, billboards that change, the light you swim in ----------
   Shapes are in js/yard.js, ads in js/ads.js. Everything here is kept cheap:
   - Lamps are not real lights. Their glow, the bright patch on the sand and the floodlight beams are all one mesh, `glow`, made again only
     when something moves (stale). One real light is lent to the lamp nearest you: the one that lights rooms while you are inside (lampR).
   - All screens share one picture and one effect, which moves the ads by itself. Nothing is drawn or sent to the graphics card while playing.
   An item's choice, the color of its light or which ad comes first, is kept in q.age, the number every item saves. */
const OUTSIDE=(()=>{
const TINT=[['Warm',0xffd9a0],['White',0xeaf6ff],['Sea green',0x4df5d8],['Coral',0xff7a55],['Violet',0xb48bff],['Pink',0xff7fb8]];
const leaf=wet(std({side:T.DoubleSide,envMapIntensity:.4}),{sway:.03});
const uNight={value:0},uBright={value:1};

/* ---- screens ---- */
let art=null;
const blank=new T.DataTexture(new Uint8Array([20,40,50,255]),1,1);
blank.needsUpdate=true;
const mScreen=murky(new T.ShaderMaterial({
  fog:true,
  uniforms:{...T.UniformsUtils.clone(T.UniformsLib.fog),map:{value:blank},uT:U.uT,uB:uBright},
  vertexShader:`attribute vec2 ad;varying vec2 v;flat varying vec2 a;
  #include <fog_pars_vertex>
  void main(){v=uv;a=ad;vec4 mvPosition=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mvPosition;
  #include <fog_vertex>
  }`,
  fragmentShader:`uniform sampler2D map;uniform float uT,uB;varying vec2 v;flat varying vec2 a;
  #include <fog_pars_fragment>
  const float N=${ADS.rows}.,TALL=${ADS.rows*ADS.H+ADS.TK*2}.,H=${ADS.H}.,TK=${ADS.TK}.;
  void main(){vec2 p,dx,dy;
  if(a.x<.5){ // an ad: seven seconds each, then the next one pushes it up and away
    float s=uT/7.+a.y*3.7,n=floor(s)+a.y,k=smoothstep(.93,1.,fract(s)),y=v.y-k;
    if(y<0.){y+=1.;n+=1.;}
    float r=mod(n,N),f=step(.5,fract(uT*.9+a.y*.31));
    vec2 q=clamp(vec2(v.x,1.-y),.004,.996);
    p=vec2((q.x+f)*.5,1.-(r+q.y)*H/TALL);
    dx=dFdx(v)*vec2(.5,H/TALL);dy=dFdy(v)*vec2(.5,H/TALL);
  }else{ // the news, one long line running past
    float x=fract(v.x*.42+uT*.035)*2.,r=floor(x);
    p=vec2(fract(x),1.-(N*H+(r+clamp(1.-v.y,.03,.97))*TK)/TALL);
    dx=dFdx(v)*vec2(.84,TK/TALL);dy=dFdy(v)*vec2(.84,TK/TALL);
  }
  vec3 c=textureGrad(map,p,dx,dy).rgb;
  // a band of light slides over it now and then
  c+=.13*smoothstep(.1,0.,abs(v.x+v.y*.35-fract(uT*.11+a.y*.27)*4.))*step(a.x,.5);
  // very close up you see the little lamps it is made of
  vec2 g=v*(a.x<.5?vec2(640.,320.):vec2(640.,60.)),w=fwidth(g);float fine=1.-smoothstep(.25,.7,max(w.x,w.y));
  vec2 e=abs(fract(g)-.5);c*=mix(1.,1.1*(1.-.45*smoothstep(.28,.5,max(e.x,e.y))),fine);
  gl_FragColor=vec4(c*uB,1.);
  #include <colorspace_fragment>
  #include <fog_fragment>
  }`
}));
function picture(){
  if(art)return;
  art=new T.CanvasTexture(ADS.draw(coarse?1:2));
  art.colorSpace=T.SRGBColorSpace;
  art.anisotropy=coarse?4:8;
  mScreen.uniforms.map.value=art
}
// one mesh for all the screens on a piece. at: which ad it starts with
function screens(L,at){
  const p=[],u=[],a=[],i=[],v=new T.Vector3,m=new T.Matrix4;
  for(const[x,y,z,w,h,r,kind,n]of L){
    const o=p.length/3;
    m.makeRotationY(r).setPosition(x,y,z);
    for(const[s,t]of[[0,0],[1,0],[1,1],[0,1]]){
      v.set((s-.5)*w,(t-.5)*h,0).applyMatrix4(m);
      p.push(v.x,v.y,v.z);
      u.push(s,t);
      a.push(kind,(n+at)%ADS.rows)
    }
    i.push(o,o+1,o+2,o,o+2,o+3)
  }
  const g=new T.BufferGeometry;
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(u,2));
  g.setAttribute('ad',new T.Float32BufferAttribute(a,2));
  g.setIndex(i);
  return g
}
function fit(t,g){
  const L=ITEMS[t].scr;
  if(!L)return;
  picture();
  const m=new T.Mesh(screens(L,0),mScreen);
  m.userData.at=0;
  g.add(m);
  g.userData.ads=m
}

/* ---- the glow of every lamp ---- */
// kd: 0 a patch on the ground, 1 a beam. k: how bright here
const mGlow=new T.ShaderMaterial({
  transparent:true,
  depthWrite:false,
  side:T.DoubleSide,
  blending:T.AdditiveBlending,
  polygonOffset:true,
  polygonOffsetFactor:-2,
  polygonOffsetUnits:-2,
  uniforms:{n:uNight},
  vertexShader:`attribute vec3 color,normal2;attribute vec2 k;varying vec3 c;varying vec3 nn,pp;flat varying float kd;varying float b;
  void main(){c=color;kd=k.y;b=k.x;vec4 q=modelViewMatrix*vec4(position,1.);nn=normalMatrix*normal2;pp=q.xyz;c*=exp(-q.z*q.z*.00016);gl_Position=projectionMatrix*q;}`,
  fragmentShader:`varying vec3 c;varying vec3 nn,pp;flat varying float kd;varying float b;uniform float n;
  void main(){float f=b*b;if(kd>.5){float e=abs(dot(normalize(nn),normalize(pp)));f=b*e*e*smoothstep(.4,3.,-pp.z);}gl_FragColor=vec4(c*f*n,1.);}`
});
let glow=null,halo=null,dirty=true,lamps=[],lent=null;
const tint=q=>col(TINT[(ITEMS[q.t].glow.still?ITEMS[q.t].glow.c:q.age||0)%TINT.length][1]); // still: a machine's own light, on only with power
function make(){
  dirty=false;
  for(const m of[glow,halo])if(m){scene.remove(m);m.geometry.dispose()}
  glow=halo=null;
  lamps=[];
  const p=[],n=[],c=[],k=[],ix=[],H1=[];
  for(const q of base.it){
    const G=ITEMS[q.t].glow;
    if(!G||G.still&&!POWER.on(q))continue;
    const co=Math.cos(q.r),si=Math.sin(q.r),K=tint(q),
      turn=(x,y,z)=>[x*co+z*si,y,-x*si+z*co],
      add=(P,N,b,kd)=>{p.push(...P);n.push(...N);c.push(K.r,K.g,K.b);k.push(b,kd)},
      [ax,ay,az]=turn(...G.at),X=q.x+ax,Y=q.y+ay,Z=q.z+az;
    H1.push([X,Y,Z,K,G.beam?2:G.halo||G.r*.5]);
    if(G.beam){
      const[D0,len,wide]=G.beam,d=new T.Vector3(...turn(...D0)).normalize(),s=new T.Vector3(-d.z,0,d.x).normalize(),u=new T.Vector3().crossVectors(s,d),o=p.length/3,M=20;
      for(let j=0;j<=5;j++)for(let i=0;i<M;i++){
        const a=i/M*PI*2,t=j/5,r=.26+(wide-.26)*t,N=s.clone().multiplyScalar(Math.cos(a)).addScaledVector(u,Math.sin(a));
        add([X+d.x*len*t+N.x*r,Y+d.y*len*t+N.y*r,Z+d.z*len*t+N.z*r],[N.x,N.y,N.z],.62*Math.pow(1-t,.9),1)
      }
      for(let j=0;j<5;j++)for(let i=0;i<M;i++){const a=o+j*M+i,b=o+j*M+(i+1)%M;ix.push(a,a+M,b,b,a+M,b+M)}
      lamps.push({x:X+d.x*3,y:Y+d.y*3,z:Z+d.z*3,c:K,v:40})
    }else lamps.push({x:X,y:Y-.1,z:Z,c:K,v:G.r*4});
    // the patch follows the sand, or lies flat on a foundation or roof
    const ground=q.out!=2&&!fm.get(Math.round(q.x/CE)+','+Math.round(q.z/CE)),r=ground?G.r:Math.min(G.r,2),o=p.length/3,M=24,B=G.beam?.4:.62;
    const at=(x,z)=>ground?Math.max(H(x,z),H(x+.3,z),H(x-.3,z),H(x,z+.3),H(x,z-.3))+.07:q.y+.04;
    add([X,at(X,Z),Z],[0,1,0],B,0);
    for(let j=1;j<=5;j++)for(let i=0;i<M;i++){
      const a=i/M*PI*2,x=X+Math.sin(a)*r*j/5,z=Z+Math.cos(a)*r*j/5;
      add([x,at(x,z),z],[0,1,0],B*(1-j/5),0)
    }
    for(let i=0;i<M;i++){
      ix.push(o,o+1+i,o+1+(i+1)%M);
      for(let j=0;j<4;j++){const a=o+1+j*M+i,b=o+1+j*M+(i+1)%M;ix.push(a,a+M,b,b,a+M,b+M)}
    }
  }
  if(!lamps.length)return;
  const g=new T.BufferGeometry,f=(s,a,q)=>g.setAttribute(s,new T.Float32BufferAttribute(a,q));
  f('position',p,3);
  f('normal2',n,3);
  f('color',c,3);
  f('k',k,2);
  g.setIndex(ix);
  glow=new T.Mesh(g,mGlow);
  glow.renderOrder=3;
  halo=new T.Points(haloGeo(H1),mHalo);
  scene.add(glow,halo)
}
// outside, the light from indoors goes to the lamp nearest you. It fades down before it moves on
const WARM=lampR.color.clone();
function lend(dt){
  let n=null,d=30;
  if(D.on&&!D.dry&&uNight.value>.05)for(const l of lamps){const v=Math.hypot(l.x-cam.position.x,l.y-cam.position.y,l.z-cam.position.z)-(l==lent?2:0);if(v<d){d=v;n=l}}
  if(lent!=n&&lampR.intensity<.3){
    lent=n;
    if(n){lampR.position.set(n.x,n.y,n.z);lampR.color.copy(n.c)}
  }
  lampR.intensity=mix(lampR.intensity,n&&n==lent?n.v*uNight.value*ss(30,18,d):0,Math.min(1,dt*5))
}

/* ---- every frame ---- */
function step(){
  uNight.value=1-ss(.1,.75,day);
  uBright.value=mix(1.25,.95,day);
  if(dirty)make();
  if(glow)glow.visible=uNight.value>.01;
  if(D.dry&&D.on){lent=null;lampR.color.copy(WARM).multiply(PAINTS.tone)}
  for(const q of base.it){
    const m=q.g.userData.ads;
    if(!m)continue;
    m.visible=POWER.on(q);
    if(m.userData.at!=(q.age||0)){
      m.userData.at=q.age||0;
      m.geometry.dispose();
      m.geometry=screens(ITEMS[q.t].scr,q.age||0)
    }
  }
}

/* ---- the card when you click one with the builder ---- */
const TEXT={radar:'Turns all day, watching nothing in particular.',tvt:'Its red lights blink so whales don\'t bump into it.',bill:'Proudly sponsored.',billt:'Six screens and the latest news.',
  gbed:'Grows by itself.',gpot:'Grows by itself.',lampo:'Comes on at dusk.',lampp:'Comes on at dusk.',flood:'Comes on at dusk. Aim it at a wall.'};
const text=q=>TEXT[q.t]+(ITEMS[q.t].free?'':POWER.on(q)?` Uses ${POWER.kw(POWER.uses(q.t))} kW.`:' It has no power.');
function choices(q){
  const d=ITEMS[q.t],n=d.glow&&!d.glow.still?TINT.length:d.scr?ADS.rows:0;
  if(!n)return[];
  const at=(q.age||0)%n;
  return[[d.glow?'Color: '+TINT[at][0].toLowerCase():'Next ad',()=>{q.age=(at+1)%n;stale();save();itemCard(q)},'go']]
}
const stale=()=>{dirty=true};
return{leaf,spare:[leaf,mScreen,mGlow],fit,step,lend,text,choices,stale,TINT}
})();
