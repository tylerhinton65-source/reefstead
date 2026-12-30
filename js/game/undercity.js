/* ---------- The city under Atlantis: its look, and walking in it ----------
   The shapes are in js/undercity.js. It stands in a place of its own 420 m below the temple, and nothing outside is drawn while you are in it.
   It is dry and the lights are on. Nobody can get there yet but Tyler, in dev mode: through the sealed door or from the map. So it is only made
   when somebody goes there, and costs nobody else anything, not even at the start (BELOW.spare is not in SPARE until the door opens).
   BELOW.go() take me there. BELOW.soon() make it bit by bit, because somebody is on the way. BELOW.step(dt,t) every frame. BELOW.solid, open, float, air, out, deep: as in js/game/under.js */
const BELOW=(()=>{
const C=UNDERCITY,L=C.LAND,TAU=PI*2,site=PLACES.sites.find(b=>b.t=='atlantis'),O=new T.Vector3(site?site.x:0,(site?site.y:0)-420,site?site.z:0);
const g=new T.Group;
g.position.copy(O);
g.visible=false;
scene.add(g);

/* ---- one effect for everything: the heart lights it all, and the light of the lamps is kept in the corners ---- */
const u={
  uT:U.uT,uO:{value:O},uFogC:{value:new T.Color('#1a3d4a')},uFogD:{value:.0027},uWet:{value:0},uClip:{value:-1e6},
  uRef:{value:null},uM:{value:new T.Matrix4},uHas:{value:0}
};
const NOISE=`float h3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}float h1(vec2 p){return h3(vec3(p,1.7));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
uniform float uT,uFogD,uWet;uniform vec3 uFogC,uO;
vec3 misty(vec3 c,vec3 p){vec3 E=p-(cameraPosition-uO);float d=length(E);
  // the air itself shines a little round the heart
  vec3 D=E/d,o=(cameraPosition-uO)-vec3(0.,28.,0.);float t=clamp(-dot(o,D),0.,d),q=length((o+D*t)*vec3(1.,.55,1.));
  float glow=exp(-q*q*.0032)*smoothstep(12.,60.,t)*.20+exp(-q*.075)*.05*smoothstep(20.,60.,t);
  float f=exp(-uFogD*uFogD*d*d*mix(1.,9.,uWet)-uFogD*d*.35);
  return mix(uFogC*mix(1.,.8,uWet),c*mix(vec3(1.),vec3(.62,.95,1.),uWet),f)+vec3(.30,.95,.88)*glow;}`;
const mStone=new T.ShaderMaterial({uniforms:u,side:T.DoubleSide,
  vertexShader:`attribute vec3 color,mk,lit;uniform vec3 uO;varying vec3 vC,vM,vL,vN,vP;varying vec2 vU;
  #ifdef USE_INSTANCING
  attribute float id;
  #endif
  void main(){
    vec4 q=vec4(position,1.);vC=color;vM=mk;vL=lit;vN=normal;vU=uv;
    #ifdef USE_INSTANCING
    q=instanceMatrix*q;vec3 s=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
    vN=mat3(instanceMatrix)*(normal/(s*s));vC*=instanceColor;vL=vec3(.26,.17,.09);if(mk.y>68.5)vL=vec3(abs(normal.x)>.5?s.z:s.x,s.y,id);
    #endif
    q=modelMatrix*q;vP=q.xyz-uO;vN=mat3(modelMatrix)*vN;gl_Position=projectionMatrix*viewMatrix*q;
  }`,
  fragmentShader:NOISE+`uniform float uClip;varying vec3 vC,vM,vL,vN,vP;varying vec2 vU;
float joints(vec2 u,vec2 size,float w){vec2 g=u/size;g.x+=.5*mod(floor(g.y),2.);vec2 e=(.5-abs(fract(g)-.5))*size;return 1.-smoothstep(w*.35,w,min(e.x,e.y));}
float seg2(vec2 p,vec2 a,vec2 b){vec2 q=p-a,d=b-a;return length(q-d*clamp(dot(q,d)/dot(d,d),0.,1.));}
float keyed(vec2 u){u.x=fract(u.x/1.15)*1.15;u.y=(u.y-.17)/.66;float d=min(seg2(u,vec2(.0,.0),vec2(1.15,.0)),seg2(u,vec2(.12,.0),vec2(.12,1.)));d=min(d,seg2(u,vec2(.12,1.),vec2(.96,1.)));d=min(d,seg2(u,vec2(.96,1.),vec2(.96,.32)));d=min(d,seg2(u,vec2(.96,.32),vec2(.42,.32)));return min(d,seg2(u,vec2(.42,.32),vec2(.42,.68)));}
#define kd(a) (abs(k-a)<.5)
void main(){if(vP.y<uClip)discard;
  float k=vM.y;vec3 N=normalize(vN),E=(cameraPosition-uO)-vP;float d=length(E);E/=d;if(dot(N,E)<0.)N=-N;
  float px=max(length(dFdx(vP)),length(dFdy(vP)));
  vec3 c=vC,add=vec3(0.);float gold=0.,big=n3(vP*.21),mid=n3(vP*.9),fine=n3(vP*4.3),rough=1.;
  if(kd(48.)){ // a lit room: warm, brighter at the bottom, with a cross of bars and somebody's shadow of furniture
    float id=vM.x,r=smoothstep(3.4,.0,vU.y);vec2 q=vU;
    vec3 w=mix(vec3(1.,.40,.09),vec3(1.,.60,.24),id);float lit=step(.13,fract(id*37.));
    float bar=1.-smoothstep(.03+px,.07+px,min(abs(q.x),abs(fract(q.y/1.25)-.5)*1.25))*0.-0.;
    float m=min(abs(q.x),abs(fract(q.y/1.3)-.5)*1.3);bar=smoothstep(.03,.05+px,m);
    vec3 o=w*(.38+.6*r*fract(id*17.)+.35*n3(vec3(q*1.7,id*50.)))*mix(.12,1.15,lit)*mix(.25,1.,bar);
    gl_FragColor=vec4(misty(o,vP),1.);
    #include <colorspace_fragment>
    return;}
  if(kd(5.)||kd(45.)){float w=kd(45.)?.5+.5*sin(vU.x*.55-uT*1.6):.6;vec3 o=c*(1.1+.9*w)*(kd(45.)?mix(.15,1.,vU.y):1.2);gl_FragColor=vec4(misty(o,vP),1.);
    #include <colorspace_fragment>
    return;}
  if(kd(40.)){float j=joints(vU,vec2(2.6,1.05),.06)*(1.-smoothstep(.05,.35,px));vec2 q=vU/vec2(2.6,1.05);float r=floor(q.y);q.x+=.5*mod(r,2.);c*=mix(1.,.86+.26*h1(vec2(floor(q.x),r)),1.-smoothstep(.2,.8,px));c*=1.-.45*j;}
  if(kd(41.)){float x=fract(vU.x*20.)*2.-1.,f=1.-smoothstep(.12,.5,fwidth(vU.x)*20.);c*=1.-.42*(1.-x*x)*f;}
  if(kd(42.)){float g=keyed(vU)*.66,e=1.-smoothstep(.09-px*.3,.12+px*.6,g);c=mix(vec3(.07,.20,.27),c,e);gold=e*.9;}
  if(kd(43.)){gold=1.;vec2 q=vU*vec2(1.,1.15);q.x+=.5*mod(floor(q.y),2.);c*=.92+.16*h1(floor(q));}
  if(kd(44.)){vec2 q=vP.xz;float r=length(q),a=atan(q.x,q.y);float st=smoothstep(.0,.1,cos(a*24.)*.5+.5-fract(r*.24));vec3 m=mix(vec3(.13,.33,.42),vec3(.80,.72,.56),st);float gl=smoothstep(.05,.03,abs(fract(r*.24)-.5));m=mix(m,vec3(.82,.52,.16),gl);
    c=mix(c,m,.62*(1.-smoothstep(.3,1.2,px)*.5));c*=1.-.25*joints(q,vec2(1.1,1.1),.04)*(1.-smoothstep(.04,.25,px));rough=.35;}
  if(kd(64.)){ // orichalcum: tall polished sheets that flash like fire
    vec2 q=vU/vec2(1.7,3.9);vec2 e=(.5-abs(fract(q)-.5))*vec2(1.7,3.9);c*=.8+.35*h1(floor(q));c*=1.-.6*(1.-smoothstep(.02,.08+px,min(e.x,e.y)));float br=n3(vec3(vU*vec2(.9,14.),2.));c*=.75+.5*br;c=mix(c,c*vec3(1.25,.72,.5),n3(vP*.3));add+=vec3(1.,.36,.10)*.10*smoothstep(0.,1.,fract(-vU.y/3.9));gold=1.;}
  if(kd(66.)){ // the dome: a night sky in blue glass, with stars of gold between the ribs
    vec2 q=vec2(fract(vU.x),fract(vU.y/6.2));float e=min(min(q.x,1.-q.x)*6.,min(q.y,1.-q.y)*6.2);
    c=mix(vec3(.62,.36,.12),mix(vec3(.018,.05,.13),vec3(.03,.13,.22),n3(vP*.06+4.)),smoothstep(.28,.36,e));gold=1.-smoothstep(.28,.36,e);
    vec2 z=vU*vec2(9.,.62*1.5),iz=floor(z);float hz=h1(iz),w=fwidth(z.y)+.0;vec2 o=fract(z)-.5-(vec2(h1(iz+3.),h1(iz+7.))-.5)*.6;float big2=step(.86,hz),ds=length(o*vec2(1.,1.)),R=mix(.10,.2,big2);
    float ray=max(smoothstep(.03,.0,abs(o.x)),smoothstep(.03,.0,abs(o.y)))*smoothstep(.42,.05,ds)*big2;
    add+=mix(vec3(1.,.72,.34),vec3(.7,1.,.95),step(.6,fract(hz*31.)))*(smoothstep(R,R*.2,ds)*step(.35,hz)*(.7+1.6*big2)+ray)*(.75+.25*sin(uT*1.3+hz*60.))*smoothstep(.36,.6,e);}
  if(kd(65.)){if(d<45.&&n3(vP*8.)<.40*smoothstep(45.,25.,d))discard;float lf=n3(vP*9.),l2=n3(vP*19.+3.);N=normalize(N+(vec3(lf,l2,n3(vP*9.+7.))-.5)*1.7*exp(-d*.02));c*=(.35+1.1*lf*(.5+l2));add+=c*.10;}
  if(kd(50.)||kd(16.)){c*=.8+.3*n3(vec3(vU.x*.7,vU.y*17.,1.));}
  if(kd(69.)){ // a far house: rows of lit windows, worked out from the wall itself. vM.x: 1 on a wall, vL its size and its number
    float wall=vM.x,base=vL.y*vU.y;vec2 q=vec2(vU.x*vL.x/2.1,base/2.9);vec2 id=floor(q),f=fract(q)-.5;f.x*=2.1;f.y*=2.9;
    float n=h3(vec3(id,vL.z*17.+floor(vN.x*2.+vN.z*5.))),top=length(vec2(f.x,max(0.,f.y-.35)))-.52,aa=.03+px;
    float win=(1.-smoothstep(-aa,aa,top))*step(-1.15,f.y)*wall*step(.5,vL.y*(1.-vU.y))*smoothstep(3.2,.7,px);
    float edge=(1.-smoothstep(.1,.16+px,abs(top-.13)))*wall*step(-1.15,f.y)*smoothstep(1.2,.2,px);
    c=mix(c*(.82+.3*n3(vP*.7)),vec3(.93,.84,.68),edge*.6);c*=1.-.25*wall*(1.-smoothstep(.03,.1+px,abs(f.y-1.4)))*smoothstep(1.2,.2,px);
    add+=win*mix(vec3(1.,.42,.10),vec3(1.,.64,.28),fract(n*7.))*step(.34,n)*(.5+.75*fract(n*31.))*2.1;c*=1.-.8*win;
    add+=c*vec3(1.,.55,.24)*wall*exp(-base*.33)*1.3*(.4+.6*n3(vP*.18));}
  c*=.86+.24*big+.12*(fine-.5);
  if(kd(67.)||kd(68.)){float f=kd(68.)?.5*n3(vec3(vU.x*5.,vU.y*.9+uT*5.,1.))+.6*n3(vec3(vU.x*13.,vU.y*2.2+uT*8.,4.)):n3(vec3(vU*1.4,uT*.6))*.8+.5*pow(1.-abs(2.*n3(vec3(vU*.9+3.,uT*.4))-1.),6.);
    vec3 o=kd(68.)?mix(vec3(.22,.55,.62),vec3(.9,1.,1.),f*f*1.2)*(.55+vL*.7):vec3(.10,.62,.66)*(.4+f)+vec3(.6,1.,.95)*pow(f,5.)*.6;gl_FragColor=vec4(misty(o,vP),1.);
    #include <colorspace_fragment>
    return;}
  // light
  vec3 H=vec3(0.,clamp(vP.y,16.,44.),0.)-vP;float hd=length(H);H/=max(hd,.01);
  float at=1./(1.+hd*hd/900.);vec3 heart=vec3(.42,1.,.93);
  float nl=max(dot(N,H),0.),wrap=max(dot(N,H)*.7+.3,0.);
  float up=.5+.5*N.y;
  vec3 amb=mix(vec3(.20,.105,.055),vec3(.035,.07,.10),smoothstep(-4.,44.,vP.y))*mix(1.,.8,up)+vec3(.018,.045,.055);
  vec3 lig=amb*1.25+heart*wrap*at*1.5+(kd(69.)?vec3(.26,.18,.10):vL)*(.62+.3*up);
  if(kd(46.)){ // the heart
    float nv=max(dot(N,E),0.),f=pow(1.-nv,2.);vec3 R=refract(-E,N,.7);float in1=n3(vP*.45+R*2.5+vec3(0.,-uT*.2,0.)),in2=n3(vP*1.3+R*4.);
    float ln=smoothstep(.09,.0,abs(fract(dot(vP+R*3.,normalize(vec3(.5,1.,-.3)))*.16)-.5));
    vec3 o=mix(vec3(.03,.42,.46),vec3(.35,1.,.90),in1*.8+in2*.35)*(.62+.25*sin(uT*.8+vP.y*.12)+.6*in2*in2)+vec3(.75,1.,.97)*(f*1.15+ln*in2*1.2);gl_FragColor=vec4(misty(o*1.15,vP),1.);
    #include <colorspace_fragment>
    return;}
  vec3 o=c*lig;
  if(gold>0.){vec3 R=reflect(-E,normalize(N+(vec3(fine,mid,n3(vP*2.1))-.5)*.12));float s=pow(max(dot(R,H),0.),18.),t=.5+.5*R.y;
    vec3 env=mix(vec3(.85,.42,.14)*1.1,vec3(.10,.30,.33),smoothstep(.2,.95,t))+heart*(s*2.4*at*2.2+pow(max(dot(R,H),0.),4.)*.5*at)+vec3(1.,.55,.2)*.8*smoothstep(.12,.0,abs(R.y+.06))*(.4+.6*n3(R*9.));
    o=mix(o,c*(env*1.25+lig*.35),gold);}
  else{vec3 h=normalize(H+E);o+=heart*pow(max(dot(N,h),0.),mix(90.,22.,rough))*at*.45*(1.2-rough);if(rough<.5){vec3 R=reflect(-E,N);o+=c*vec3(1.,.6,.3)*.22*pow(1.-max(dot(N,E),0.),3.);}}
  o+=add*(kd(66.)?1.15:kd(69.)?1.:.4+at);
  if(uWet>.5){float ca=pow(1.-abs(2.*n3(vec3(vP.xz*.8,uT*.5))-1.),7.)*smoothstep(.1,.9,N.y);o+=o*ca*1.2;}
  gl_FragColor=vec4(misty(o,vP),1.);
  #include <colorspace_fragment>
}`});
const mCanal=new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,side:T.DoubleSide,
  vertexShader:`uniform mat4 uM;uniform vec3 uO;varying vec3 vP;varying vec4 vR;
  void main(){vec4 q=modelMatrix*vec4(position,1.);vP=q.xyz-uO;vR=uM*q;gl_Position=projectionMatrix*viewMatrix*q;}`,
  fragmentShader:NOISE+`uniform sampler2D uRef;uniform float uHas;varying vec3 vP;varying vec4 vR;void main(){vec3 E=(cameraPosition-uO)-vP;float d=length(E);E/=d;
  vec2 w=vec2(n3(vec3(vP.xz*.55,uT*.4))-.5,n3(vec3(vP.xz*.55+9.,uT*.4))-.5)+.6*vec2(n3(vec3(vP.xz*1.9,uT*.7))-.5,n3(vec3(vP.xz*1.9+5.,uT*.7))-.5);
  float F=.06+.94*pow(1.-max(dot(normalize(vec3(w.x*.35,1.,w.y*.35)),E),0.),3.2);
  vec3 m=texture2D(uRef,vR.xy/vR.w*.5+.5+w*.045*mix(1.,.4,smoothstep(20.,90.,d))).rgb;
  float at=1./(1.+dot(vP.xz,vP.xz)/900.);vec3 deep=vec3(.02,.20,.24)+vec3(.06,.42,.40)*at;
  vec3 c=mix(deep,m,clamp(F*1.1+.12,0.,1.));c+=vec3(.6,1.,.95)*smoothstep(.62,.72,n3(vec3(vP.xz*2.6,uT)))*.12*at;
  gl_FragColor=vec4(misty(c,vP),mix(.86,1.,F));
  #include <colorspace_fragment>
}`});

/* ---- making it: first every shape, then the lamps near each corner ---- */
const pieces=[],spin=[],cells=new Map,tint=new T.Color,vA=new T.Vector3,vB=new T.Vector3,mA=new T.Matrix4,qA=new T.Quaternion,UPV=new T.Vector3(0,1,0);
let made=false,work=null,water=null,halos=null;
function put(m,q){
  m.matrixAutoUpdate=false;
  m.updateMatrix();
  g.add(m);
  pieces.push({m,...q});
  return m
}
function light(geo){
  const p=geo.attributes.position.array,n=geo.attributes.normal.array,o=new Float32Array(p.length);
  for(let i=0;i<p.length;i+=3){
    const x=p[i],y=p[i+1],z=p[i+2],near=cells.get(Math.floor(x/16)*4096+Math.floor(z/16));
    if(!near)continue;
    for(const q of near){
      const X=q.x-x,Y=q.y-y,Z=q.z-z,d=Math.hypot(X,Y,Z);
      if(d>q.r)continue;
      const f=(1-d/q.r)**2*q.p*(.35+.65*Math.max(0,(X*n[i]+Y*n[i+1]+Z*n[i+2])/(d||1)));
      o[i]+=q.c.r*f;
      o[i+1]+=q.c.g*f;
      o[i+2]+=q.c.b*f
    }
  }
  geo.setAttribute('lit',new T.BufferAttribute(o,3));
  return geo
}
function*make(){
  const all=[];
  for(const p of C.parts(coarse)){if(p)all.push(p);yield}
  for(const q of C.lamps)
    for(let i=Math.floor((q.x-q.r)/16);i<=Math.floor((q.x+q.r)/16);i++)
      for(let j=Math.floor((q.z-q.r)/16);j<=Math.floor((q.z+q.r)/16);j++){
        const e=i*4096+j;
        cells.has(e)||cells.set(e,[]);
        cells.get(e).push(q)
      }
  for(const p of all)for(const b of[p.kit.A,p.kit.B]){
    if(!b.p.length)continue;
    const m=put(new T.Mesh(light(p.kit.geo(b)),mStone),{n:p.n,at:p.at,r:p.r,lod:p.lod});
    if(p.spin){
      m.position.y=30;
      spin.push({m,tilt:p.spin,v:.05+.03*spin.length})
    }
    yield
  }
  water=put(new T.Mesh(new T.RingGeometry(16,56,120,4).rotateX(-PI/2),mCanal),{n:'water',at:[0,0,0],r:57});
  water.renderOrder=3;
  yield*far();
  halos=new T.Points(haloGeo(C.lamps.filter(q=>q.r>=11).map(q=>[q.x,q.y,q.z,'#'+tint.copy(q.c).multiplyScalar(.42).getHexString(),q.r*.24])),mHalo);
  halos.renderOrder=4;
  g.add(halos)
}
// the far city: thousands of houses from a handful of shapes
function*far(){
  const o=C.places(coarse),h=UNDERCITY.hash,body=(k,wall)=>{const q=k.geo();for(let i=0,m=q.attributes.mk,n=q.attributes.normal;i<m.count;i++)m.setX(i,wall&&Math.abs(n.getY(i))<.3?1:0);return q};
  const shape=(geo,c,kind,wall)=>{const k=new Kit;k.add(geo,c,0,null,kind);const q=body(k,wall);q.setAttribute('lit',new T.BufferAttribute(new Float32Array(q.attributes.position.count*3),3));return q};
  const box=new T.BoxGeometry(1,1,1).translate(0,.5,0);
  const SH={
    wall:shape(box,'#ffffff',69,1),
    slab:shape(new T.BoxGeometry(1.1,1,1.1).translate(0,.5,0),'#ffffff',47),
    roof:shape(new T.ConeGeometry(.80,1,4,1).rotateY(PI/4).translate(0,.5,0),'#ffffff',47),
    dome:shape(new T.SphereGeometry(.5,coarse?8:14,coarse?4:7,0,TAU,0,PI/2),'#ffffff',43),
    tower:shape(new T.CylinderGeometry(.42,.5,1,coarse?6:10,1,true).translate(0,.5,0),'#ffffff',69,1),
    tip:shape(new T.ConeGeometry(.6,1,coarse?6:10,1).translate(0,.5,0),'#ffffff',43),
    tree:shape(new T.IcosahedronGeometry(.5,1).translate(0,.5,0),'#ffffff',65)
  };
  const P={};
  for(const k in SH)P[k]=[];
  const WALL=['#e6dbc4','#d8c6a6','#cfd3c6','#e2c9a8','#c9bfae'],ROOF=['#8f4a33','#a3593a','#2f6468','#96623a','#7f4334'];
  for(const[x,y,z,a,w,H,d,s]of o.house){
    const c=WALL[s%5];
    P.wall.push([x,y,z,a,w,H,d,c,s]);
    P.slab.push([x,y+H,z,a,w,.35,d,'#efe6d2',s]);
    const e=h(s,21);
    if(e<.42)P.roof.push([x,y+H+.35,z,a,w,1.3+h(s,22)*1.2,d,ROOF[s%5],s]);
    else if(e<.62)P.dome.push([x,y+H+.35,z,a,w*.8,w*.75,w*.8,s%3?'#d9a23c':'#3f9a96',s]);
    else if(e<.8){P.wall.push([x,y+H+.35,z,a,w*.6,2.9,d*.6,c,s+7]);P.roof.push([x,y+H+3.25,z,a,w*.66,1.1,d*.66,ROOF[(s+2)%5],s])}
    else P.tree.push([x,y+H+.2,z,a,w*.7,1.6,d*.6,'#7f9f48',s])
  }
  for(const[x,y,z,a,r,H,s]of o.tower){
    P.tower.push([x,y,z,a,r*2,H,r*2,WALL[s%5],s]);
    P.slab.push([x,y+H*.62,z,a,r*1.9,.5,r*1.9,'#d9a23c',s]);
    P.tip.push([x,y+H,z,a,r*2.1,r*2.4,r*2.1,s%2?'#d9a23c':'#2f8a88',s])
  }
  for(const[x,y,z,H]of o.tree)P.tree.push([x,y,z,H,H*(H>4?.4:.9),H,H*(H>4?.4:.9),H>4?'#4f7f3c':'#789a42',H]);
  yield;
  for(const k in SH){
    const A=P[k],m=new T.InstancedMesh(SH[k],mStone,A.length),id=new Float32Array(A.length);
    A.forEach(([x,y,z,a,sx,sy,sz,c,s],i)=>{
      m.setMatrixAt(i,mA.compose(vA.set(x,y,z),qA.setFromAxisAngle(UPV,a+PI),vB.set(sx,sy,sz)));
      m.setColorAt(i,tint.set(c).multiplyScalar(.85+.25*h(s,30)));
      id[i]=h(s,31)
    });
    SH[k].setAttribute('id',new T.InstancedBufferAttribute(id,1));
    m.frustumCulled=false;
    put(m,{n:'far '+k,at:[0,0,0],r:1e9});
    yield
  }
  const q=new T.Points(haloGeo(o.lamp.map(p=>[...p,'#7a4a1c',2.6])),mHalo);
  g.add(q)
}

/* ---- only the city is drawn while you are in it ---- */
let deep=false,keep=[];
const draw0=fx.draw,CLEAR=new T.Color;
fx.draw=function(){
  if(!deep||INTRO.on)return draw0.call(fx);
  const all=scene.children,bg=scene.background,a=gl.getClearAlpha();
  gl.getClearColor(CLEAR);
  scene.children=keep;
  scene.background=null;
  gl.setClearColor(u.uFogC.value,1);
  try{
    mirror();
    draw0.call(fx)
  }finally{
    scene.children=all;
    scene.background=bg;
    gl.setClearColor(CLEAR,a)
  }
};
const keepers=()=>scene.children.filter(o=>{
  let l=o==cam||o==g||o==bub.m||o==sun.target;
  o.traverse(q=>{if(q.isLight)l=true});
  return l
});
// the canals show the city upside down
const REF=!coarse,rt=new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType}),mir=new T.PerspectiveCamera,size=new T.Vector2,frust=new T.Frustum,ball=new T.Sphere(O,57);
function mirror(){
  u.uHas.value=0;
  if(!REF||level>2||!water||cam.position.y<O.y+.02)return;
  cam.updateMatrixWorld();
  frust.setFromProjectionMatrix(mA.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
  if(!frust.intersectsSphere(ball))return;
  gl.getDrawingBufferSize(size);
  const k=level?.35:.5,w=Math.max(4,size.x*k|0),h=Math.max(4,size.y*k|0);
  if(rt.width!=w||rt.height!=h)rt.setSize(w,h);
  mir.projectionMatrix.copy(cam.projectionMatrix);
  mir.projectionMatrixInverse.copy(cam.projectionMatrixInverse);
  mir.near=cam.near;
  mir.far=cam.far;
  mir.position.setFromMatrixPosition(cam.matrixWorld);
  mir.position.y=2*O.y-mir.position.y;
  vA.set(0,0,-1).transformDirection(cam.matrixWorld);
  vA.y*=-1;
  vB.set(0,1,0).transformDirection(cam.matrixWorld);
  vB.y*=-1;
  mir.up.copy(vB);
  mir.lookAt(vA.add(mir.position));
  mir.updateMatrixWorld();
  u.uM.value.copy(mir.projectionMatrix).multiply(mir.matrixWorldInverse);
  const was=pieces.map(q=>q.m.visible);
  // plain versions will do in the water, and what is far from it not at all
  for(const q of pieces)q.m.visible=q!=water&&q.n!='water'&&(q.lod=='far'||!q.lod&&q.n!='far rings');
  water.visible=false;
  halos.visible=false;
  u.uClip.value=.02;
  scene.children=keep.filter(o=>o==g);
  gl.setRenderTarget(rt);
  gl.clear();
  gl.render(scene,mir);
  gl.setRenderTarget(null);
  scene.children=keep;
  pieces.forEach((q,i)=>q.m.visible=was[i]);
  halos.visible=true;
  u.uClip.value=-1e6;
  u.uRef.value=rt.texture;
  u.uHas.value=1
}

/* ---- where you are, and walking ---- */
const inside=p=>p.y<O.y+C.FAR.y+C.FAR.H+20&&p.y>O.y-30&&Math.hypot(p.x-O.x,p.z-O.z)<C.FAR.R+20;
const api={
  g,O,pieces,u,spare:[mStone,mCanal],now:false,air:false,out:false,foot:false,
  get made(){return made},get deep(){return deep},
  world:(x,y,z)=>new T.Vector3(O.x+x,O.y+y,O.z+z),
  open:p=>!!site&&inside(p),
  solid:(x,y,z)=>made&&y<O.y+200&&C.solid(x-O.x,y-O.y,z-O.z)&&site
};
let fall=0,paces=0,wet=false,climb=null;
// a and b: the ways you want to go, from the keys. up: how much you want to rise
api.float=(p,v,dt,wish,up)=>{
  api.foot=false;
  if(!made||!inside(p)){
    api.air=api.out=false;
    return
  }
  const x=p.x-O.x,z=p.z-O.z,y=p.y-O.y,f=C.floor(x,z,y-EYE+.75);
  api.out=y>0||f!=null;
  api.air=api.out&&y>.08;
  if(climb){
    // out of the canal, over the rail
    climb.t+=dt/.8;
    const t=Math.min(1,climb.t),e=t*t*(3-2*t);
    p.lerpVectors(climb.a,climb.b,e);
    p.y=mix(climb.a.y,climb.b.y,Math.min(1,e*1.7))+Math.sin(e*PI)*1.2;
    v.set(0,0,0);
    fall=0;
    if(t>=1)climb=null;
    return
  }
  if(f==null&&C.wet(x,z)&&y<.5){
    // in a canal: you swim, and Space takes you up onto the land
    if(!wet){wet=true;SOUND.play('splash')}
    fall=0;
    if(Math.abs(up)<.1&&y>-1.6&&wish.y>-.3)v.y=(.12-y)*2.5;
    if(y>-.6&&v.y>0&&y>.1)v.y=0;
    if(up>.5&&y>-.6){
      const r=Math.hypot(x,z),to=[14.6,29.6,40.4,56.3].reduce((a,b)=>Math.abs(b-r)<Math.abs(a-r)?b:a),X=x/r*to,Z=z/r*to,F=C.floor(X,Z,8);
      if(F!=null)climb={t:0,a:p.clone(),b:api.world(X,F+EYE,Z)}
    }
    return
  }
  wet=false;
  if(y<-12){
    // nowhere to stand: back up to the balcony
    api.go();
    fall=0;
    return
  }
  const rest=f==null?-1e9:f+EYE,s=Math.hypot(wish.x,wish.z),fast=keys.ShiftLeft||keys.ShiftRight?6.4:3.7,k=1-Math.exp(-dt*11);
  if(y<=rest+.35&&fall<=0){
    api.foot=true;
    fall=up>.45&&y<rest+.1?4.9:0;
    p.y+=(rest-y)*(1-Math.exp(-dt*13));
    v.x=mix(v.x,s>.05?wish.x/s*fast:0,k);
    v.z=mix(v.z,s>.05?wish.z/s*fast:0,k);
    v.y=fall;
    paces+=Math.hypot(v.x,v.z)*dt;
    if(paces>1.9){paces=0;SOUND.play('land')}
  }else{
    fall=Math.max(-16,fall-13*dt);
    v.y=fall;
    const h=Math.hypot(v.x,v.z);
    if(h>fast){v.x*=fast/h;v.z*=fast/h}
    if(y+fall*dt<rest)fall=0
  }
};

const mood=()=>{
  u.uWet.value=cam.position.y<O.y?1:0;
  u.uFogC.value.set(u.uWet.value?'#0a3a4a':'#1a3d4a');
  scene.fog.color.copy(u.uFogC.value);
  scene.fog.density=.002;
  U.uFog.value.copy(scene.fog.color);
  hemi.color.set('#ffe0b8');
  hemi.intensity=.9;
  sun.intensity*=.0;
  U.uSun.value=0;
  U.uGlow.value=1;
  U.uWild.value=0
};
let told=false,early=false;
api.soon=()=>{early=true};
api.step=(dt,t)=>{
  const p=cam.position,was=deep,here=!!site&&inside(p);
  if(!made){
    if(!here&&!api.now&&!early)return;
    work||=make();
    const t0=performance.now(),ms=here||api.now?1e6:7;
    while(performance.now()-t0<ms)if(work.next().done){made=true;work=null;break}
  }
  deep=made&&here;
  g.visible=deep;
  if(was!=deep){
    dirtyShadow=true;
    keep=keepers();
    told=false
  }
  if(!deep){api.air=api.out=false;return}
  mood();
  const near=level>2?14:level?26:44;
  for(const q of pieces){
    if(!q.lod)continue;
    const d=Math.hypot(q.at[0]+O.x-p.x,q.at[1]+O.y-p.y,q.at[2]+O.z-p.z)-q.r;
    q.m.visible=(q.lod=='near')==(d<near)
  }
  for(const q of spin){
    q.m.rotation.set(q.tilt[0]+Math.sin(t*.11+q.v*50)*.1,t*q.v,q.tilt[1]);
    q.m.updateMatrix()
  }
  // the water in the arch leads back to the front of the door
  if(D.on&&!FILM.on&&!menuUp){
    const x=D.p.x-O.x,z=D.p.z-O.z-L.up.z;
    if(Math.abs(x)<3.4&&z<L.up.r+.5&&z>2&&D.p.y>O.y+L.up.y){SEAL.back();return}
    if(!told){told=true;placeCard({region:{name:'The city below',sub:'It goes a long way down'}})}
  }
};
// give its memory back: it is made anew the next time
api.drop=()=>{
  g.traverse(o=>o.geometry&&o.geometry.dispose());
  g.clear();
  pieces.length=spin.length=0;
  cells.clear();
  rt.dispose();
  water=halos=work=null;
  made=deep=early=api.now=api.air=api.out=false
};
// dev travel: on the balcony, just out of the water
api.go=()=>{
  api.now=true;
  D.p.copy(api.world(0,L.up.y+EYE,L.up.z+L.up.r+2.5));
  D.v.set(0,0,0);
  D.yaw=PI;
  D.pit=-.2
};
return api
})();
