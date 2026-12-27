/* Fathom City: the surface. Load after models.js. One global: SURFACE.
   Real waves you can swim up through, the water's skin seen from below, open sky, clouds, islands, a marker buoy,
   gulls and a pod of dolphins. The sea level is y = 62, the same number the depth gauge uses.
   SURFACE.install(ctx)            build it once. ctx: {scene,cam,U,dome,specks,hemi,sun,Kit,build,bakeKit,H,bubble,small}
   SURFACE.level(x,z,t)            height of the water at a spot
   SURFACE.float(p,v,dt,t,want)    keeps a swimmer in the water: bobbing, breaching, falling back. want = upward wish
   SURFACE.update(dt,t,o)          call after the camera moves. o: {on, time (0..1), day (0..1)}
   SURFACE.air                     true while the player's head is out of the water */
const SURFACE=(()=>{
const T=THREE,PI=Math.PI,TAU=PI*2,S=Math.sin,C=Math.cos,SEA=62,cl=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)};
// direction, height, length, steepness: a long swell with shorter chop crossing it
const W=[[.92,.39,.52,41,.55],[.55,.83,.3,23,.6],[-.32,.95,.17,13.5,.6],[.71,-.7,.1,8.1,.55],[-.86,-.5,.055,4.9,.5],[.18,.98,.032,2.9,.45]].map(([x,z,a,l,q])=>{const k=TAU/l;return{x,z,a,k,w:Math.sqrt(9.8*k)*.82,q:q/(k*a*6)}});
const put=(x,z,t,o)=>{let X=0,Y=0,Z=0;for(const w of W){const f=w.k*(w.x*x+w.z*z)-w.w*t,c=C(f);X+=w.q*w.a*w.x*c;Z+=w.q*w.a*w.z*c;Y+=w.a*S(f)}o[0]=X;o[1]=Y;o[2]=Z;return o},tm=[0,0,0];
function level(x,z,t){let a=x,b=z;for(let i=0;i<4;i++){put(a,b,t,tm);a=x-tm[0];b=z-tm[2]}return SEA+put(a,b,t,tm)[1]}
const glW=W.map(w=>`wv(p,vec2(${w.x.toFixed(4)},${w.z.toFixed(4)}),${w.a.toFixed(4)},${w.k.toFixed(5)},${w.w.toFixed(5)},${w.q.toFixed(5)},o,tx,tz);`).join('\n');
const NOI=`float h1(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
`;
/* One sky for the dome, for reflections and for the view up through the water. */
const SKY=NOI+`uniform float uT,uDay,uDusk;uniform vec3 uSD;
float cloud(vec2 p,int n){float s=0.,a=.5;for(int i=0;i<6;i++){if(i>=n)break;s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;a*=.5;}return s;}
vec3 sky(vec3 d,int n){float y=max(d.y,0.),sd=max(dot(d,uSD),0.);
  vec3 zen=mix(vec3(.006,.013,.04),vec3(.022,.17,.56),uDay),hor=mix(vec3(.02,.045,.09),vec3(.36,.66,.82),uDay);
  float low=pow(1.-y,3.);zen=mix(zen,vec3(.13,.16,.36),uDusk*.8);hor=mix(hor,mix(vec3(.5,.3,.42),vec3(1.1,.48,.17),pow(sd,3.)),uDusk*.9);
  vec3 c=mix(zen,hor,low);c+=vec3(1.,.72,.42)*(pow(sd,7.)*.16+pow(sd,60.)*.3)*(uDay+uDusk*.7);
  if(n>0){vec2 p=d.xz/(y+.13)*.72+vec2(uT*.006,uT*.0025);float q=cloud(p,n),m=smoothstep(.5,.66,q)*smoothstep(.015,.16,y);if(m>.001){float th=cloud(p+uSD.xz*.16,3)-q;vec3 lt=mix(vec3(.05,.06,.1),vec3(.98,.99,.98),uDay);lt=mix(lt,vec3(1.05,.5,.36),uDusk*.8);vec3 dk=mix(vec3(.02,.025,.05),vec3(.4,.53,.68),uDay);dk=mix(dk,vec3(.33,.2,.36),uDusk*.8);
    c=mix(c,mix(lt,dk,smoothstep(-.12,.16,th)+.25*smoothstep(.62,.85,q)),m*.92);c+=vec3(1.,.8,.55)*pow(sd,14.)*m*(1.-m)*1.6*(uDay+uDusk);}}
  return c;}
vec3 orb(vec3 d){float s=dot(d,uSD);vec3 c=vec3(0.);float up=max(uDay,uDusk);c+=mix(vec3(6.,5.,3.7),vec3(5.,2.1,.8),uDusk)*smoothstep(.99965,.9998,s)*up;c+=vec3(1.6,1.75,1.9)*smoothstep(.9996,.99968,dot(d,normalize(vec3(-.45,.42,-.6))))*(1.-uDay)*(1.-uDusk);return c;}
`;
const FOAM=`float foamy(vec2 p){float a=vn(p*1.3+vec2(uT*.12,0.)),b=vn(p*3.1-vec2(0.,uT*.2)),c=vn(p*8.7+uT*.1);return smoothstep(.42,.8,abs(a-.5)*-2.+1.)*(.45+.55*b)*(.5+.5*c);}
vec2 rip(vec2 p,float t){float e=.09;vec2 g=vec2(0.);for(int i=0;i<3;i++){float f=float(i),s=1.15+f*1.75;vec2 q=p*s+vec2(t*(.55+f*.2),-t*(.4-f*.33))+f*7.;float a=vn(q);g+=vec2(vn(q+vec2(e,0.))-a,vn(q+vec2(0.,e))-a)/e*(.17-.035*f);}return g;}
`;
let X=null,sea,dome2,lens,buoy,tie,gulls=[],pod=[],spl,was=false,wet=0,lastY=0,time=.4,ao0=null;
const uni={uSD:{value:new T.Vector3(0,1,0)},uDusk:{value:0},uUnder:{value:1},uHaze:{value:new T.Color},uSeen:{value:1},uShip:{value:0},uBoat:{value:new T.Matrix4},uLie:{value:new T.Vector2(SEA,1)}}; // uLie: how high the sea lies and how big its waves are
const end=new T.Vector3,UP=new T.Vector3(0,1,0);
const api={SEA,level,air:false,active:false,uni};
/* The water behind the boat is held down below the step you dive from, so no wave washes over it. calm() is the same sum as in the shader */
const cq=new T.Vector3;
const calm=(x,z,y)=>{if(!uni.uShip.value)return y;const q=cq.set(x,y,z).applyMatrix4(uni.uBoat.value),e=Math.hypot(Math.max(0,Math.abs(q.x)-1.8),Math.max(0,-7.5-q.z,q.z+5.4));return y-Math.max(0,q.y+.1)*(1-ss(0,1.8,e))};
/* The same sea and sky somewhere else: for the dock in the opening. y is how high it lies, wave how big the waves are (1 is the open sea) */
api.twin=(y,wave)=>{
  const un={...sea.material.uniforms};
  for(const n of['uSD','uDusk','uUnder','uShip','uBoat','uLie','uT'])un[n]={value:un[n].value.clone?un[n].value.clone():un[n].value};
  un.uLie.value.set(y,wave);un.uUnder.value=0;un.uShip.value=1;un.uDusk.value=0;
  const mk=(o,x)=>{const m=new T.ShaderMaterial({...x,uniforms:un,vertexShader:o.material.vertexShader,fragmentShader:o.material.fragmentShader}),q=new T.Mesh(o.geometry,m);q.frustumCulled=false;q.renderOrder=o.renderOrder;return q};
  return{un,sea:mk(sea,{side:T.DoubleSide}),sky:mk(dome2,{side:T.BackSide,depthWrite:false})}};

api.install=ctx=>{X=ctx;const{scene,cam,U,Kit,build,bakeKit,H,small}=ctx,un={uT:U.uT,uDay:U.uDay,uFog:U.uFog,uDeep:U.uDeep,uTop:U.uTop,...uni};
  /* ---- the water ---- a disc that follows you: fine underfoot, coarse at the horizon */
  const N=small?86:128,M=small?96:168,P=[0,0,0],I=[];let r=.12;const gr=Math.pow(430/.12,1/(N-1));for(let i=0;i<N;i++){for(let j=0;j<M;j++){const a=(j+(i%2)*.5)/M*TAU;P.push(S(a)*r,0,C(a)*r)}r*=gr}
  for(let j=0;j<M;j++)I.push(0,1+j,1+(j+1)%M);for(let i=0;i<N-1;i++)for(let j=0;j<M;j++){const a=1+i*M+j,b=1+i*M+(j+1)%M,c=a+M,d=b+M;i%2?I.push(a,c,d,a,d,b):I.push(a,c,b,b,c,d)}
  const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);
  sea=new T.Mesh(g,new T.ShaderMaterial({side:T.DoubleSide,transparent:true,uniforms:un,
   vertexShader:`uniform float uT,uShip;uniform mat4 uBoat;uniform vec2 uLie;varying vec3 vP,vN;varying float vH,vJ;
void wv(vec2 p,vec2 d,float a,float k,float w,float q,inout vec3 o,inout vec3 tx,inout vec3 tz){float f=k*dot(d,p)-w*uT,s=sin(f),c=cos(f),h=k*a;o+=vec3(q*a*d.x*c,a*s,q*a*d.y*c);tx+=vec3(-q*d.x*d.x*h*s,d.x*h*c,-q*d.x*d.y*h*s);tz+=vec3(-q*d.x*d.y*h*s,d.y*h*c,-q*d.y*d.y*h*s);}
void main(){vec2 p=(modelMatrix*vec4(position,1.)).xz;vec3 o=vec3(0.),tx=vec3(1.,0.,0.),tz=vec3(0.,0.,1.);${glW}
  vH=o.y;o*=uLie.y;tx=mix(vec3(1.,0.,0.),tx,uLie.y);tz=mix(vec3(0.,0.,1.),tz,uLie.y);vec3 w=vec3(p.x,uLie.x,p.y)+o;
  if(uShip>.5){vec3 q=(uBoat*vec4(w,1.)).xyz;w.y-=max(0.,q.y+.1)*(1.-smoothstep(0.,1.8,length(vec2(max(0.,abs(q.x)-1.8),max(0.,max(-7.5-q.z,q.z+5.4))))));}
  vP=w;vN=normalize(cross(tz,tx));vJ=tx.x*tz.z-tx.z*tz.x;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
   fragmentShader:SKY+FOAM+`uniform float uUnder,uSeen,uShip;uniform mat4 uBoat;uniform vec3 uFog,uDeep,uTop,uHaze;varying vec3 vP,vN;varying float vH,vJ;
// half the width of the boat at the waterline, the same sum as hull() in js/boat.js
float hullW(float z,float y){float e=6.25+1.15*clamp((y+1.15)/2.4,0.,1.1),u=clamp((z+6.2)/(e+6.2),0.,1.);
  return 2.2*pow(clamp((y+1.15)/1.9,0.,1.4),.28)*(u<.45?1.-.1*pow((.45-u)/.45,2.):pow(max(0.,1.-pow((u-.45)/.55,2.4)),.9));}
void main(){float sd=9.; // how far this bit of sea is from the boat
  if(uShip>.5){vec3 q=(uBoat*vec4(vP,1.)).xyz;if(abs(q.x)<12.&&abs(q.z)<15.){float w=hullW(q.z,q.y),ex=max(0.,max(-6.2-q.z,q.z-7.));if(ex<=0.&&abs(q.x)<w-.02)discard;sd=length(vec2(max(0.,abs(q.x)-w),ex));}}
  vec3 V=cameraPosition-vP;float d=length(V);V/=d;float nr=1./(1.+d*d*.0006);vec2 rp=rip(vP.xz,uT)*mix(.35,1.,nr)+rip(vP.xz*.21+40.,uT*.6)*.55;vec3 N=normalize(vN+vec3(-rp.x,0.,-rp.y)*(.62*mix(.4,1.,nr)));
  if(uUnder<.5){ // from above
    if(dot(N,V)<.02)N=normalize(N+V*(.03-dot(N,V)));float nv=max(dot(N,V),0.),F=.02+.98*pow(1.-nv,5.);F*=mix(.72,1.,nr);vec3 R=reflect(-V,N);R.y=abs(R.y)+.015;R=normalize(R);
    vec3 rf=sky(R,2);float day=max(uDay,uDusk*.55);vec3 body=mix(vec3(.001,.008,.016),vec3(.002,.115,.165),day),lit=mix(vec3(.004,.03,.04),vec3(.02,.56,.52),day);
    float bk=pow(max(dot(-V,normalize(uSD*vec3(1.,.25,1.))),0.),2.5);float cr=smoothstep(-.35,1.05,vH);body=mix(body,lit,cr*(.2+.62*bk)+.2*nv*nv);body+=lit*vec3(1.4,.5,.4)*uDusk*bk*cr*.35;
    vec3 c=mix(body,rf,F);
    vec3 HV=normalize(uSD+V);float sp=pow(max(dot(N,HV),0.),mix(190.,620.,nr));c+=mix(vec3(1.,.93,.78),vec3(1.,.5,.2),uDusk)*sp*3.6*max(uDay,uDusk)*smoothstep(-.02,.06,uSD.y);c+=vec3(.6,.7,.85)*pow(max(dot(N,normalize(normalize(vec3(-.45,.42,-.6))+V)),0.),300.)*1.6*(1.-day);
    float fm=smoothstep(.72,.36,vJ)*smoothstep(.1,.9,vH);float fo=foamy(vP.xz)*(fm*1.5+.07*smoothstep(.2,.9,vH));c=mix(c,mix(vec3(.05,.07,.1),vec3(.74,.82,.83),uDay)+vec3(.3,.12,.03)*uDusk,clamp(fo,0.,.85));
    // the boat darkens the water beside it, and a little foam laps at the planks
    if(sd<4.){c*=mix(.55,1.,smoothstep(0.,1.9,sd));float lap=smoothstep(.42,.05,sd+.16*sin(vP.x*3.+uT*1.7)*sin(vP.z*2.7-uT*1.3))*(.35+.65*vn(vP.xz*7.+uT*.4));c=mix(c,mix(vec3(.06,.08,.11),vec3(.8,.88,.88),uDay),lap*.7);}
    vec3 far=normalize(vec3(-V.x,.012,-V.z));c=mix(c,sky(far,0)*mix(vec3(.82,.92,.96),vec3(1.),.2),1.-exp(-d*d*.000022));gl_FragColor=vec4(c,1.);
  }else{ // from below: a bright window straight up, a mirror of the reef light around it
    vec3 n=-N;if(dot(n,V)<.02)n=normalize(n+V*(.03-dot(n,V)));vec3 rr=refract(-V,n,1.333);float nv=max(dot(n,V),0.);
    vec3 mir=mix(uDeep,uFog,.55+.45*clamp(reflect(-V,n).y+1.,0.,1.));mir+=uTop*.22*smoothstep(.25,1.,vH*.5+.5+rp.x);vec3 c=mir;
    if(dot(rr,rr)>.01){float cs=max(dot(rr,-n),0.),F=pow(1.-cs,4.);vec3 up=sky(normalize(vec3(rr.x,max(rr.y,.03),rr.z)),4)*vec3(.62,.96,1.)*.92;float s=max(dot(rr,uSD),0.);up+=vec3(1.,.95,.8)*(pow(s,420.)*5.+pow(s,40.)*.45)*max(uDay,uDusk);c=mix(up,mir,clamp(F,0.,1.));}
    float ln=1.-abs(vn(vP.xz*1.25+rp*2.4+uT*.25)*2.-1.);c+=uTop*pow(ln,9.)*.5*(.25+uDay)*nr;float fo=foamy(vP.xz)*smoothstep(.72,.36,vJ)*smoothstep(.1,.9,vH);c=mix(c,uTop*1.15,fo*.6);
    float f=1.-exp(-d*d*.00042);c=mix(c,uFog,f*.92);gl_FragColor=vec4(c,uSeen*(1.-smoothstep(30.,58.,d*.55+(${SEA.toFixed(1)}-cameraPosition.y)*.75)));}
}`}));sea.frustumCulled=false;sea.renderOrder=1;sea.visible=false;scene.add(sea);
  /* ---- open sky, with hazy islands on the horizon and stars at night ---- */
  dome2=new T.Mesh(new T.SphereGeometry(500,40,24),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:un,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:SKY+`varying vec3 d;void main(){vec3 n=normalize(d);vec3 c=sky(n,${small?4:6});float a=atan(n.x,n.z);
  if(n.y>0.){vec2 q=n.xz/(n.y+.35)*90.;vec2 id=floor(q);float s=h1(id);vec2 f=fract(q)-.5-(vec2(h1(id+7.),h1(id+13.))-.5)*.6;c+=vec3(.85,.92,1.)*step(.955,s)*smoothstep(.13,.02,length(f))*(.5+.5*sin(uT*1.7+s*900.))*(1.-uDay)*(1.-uDusk)*smoothstep(.02,.25,n.y);}
  c+=orb(n);
  for(int i=0;i<2;i++){float f=float(i),w=smoothstep(.52,.72,vn(vec2(a*1.15+f*9.+3.,f*4.)))*(.85+.3*f),h=w*(.012+.05*vn(vec2(a*6.+f*20.,1.))+.018*vn(vec2(a*19.,f))+.007*vn(vec2(a*57.,f)));vec3 is=mix(sky(normalize(vec3(n.x,.02,n.z)),0),mix(vec3(.01,.02,.04),vec3(.1,.24,.27),uDay),.36+.24*f);is=mix(is,is*vec3(1.1,.75,.8),uDusk*.5);c=mix(c,is,smoothstep(.0012,-.0012,n.y-h)*step(.001,w));}
  if(n.y<0.)c=mix(sky(normalize(vec3(n.x,.01,n.z)),0),vec3(.004,.05,.07)*(.1+uDay),smoothstep(0.,-.05,n.y));gl_FragColor=vec4(c,1.);}`}));
  dome2.renderOrder=-1;dome2.visible=false;dome2.frustumCulled=false;scene.add(dome2);
  /* ---- drops running off the mask ---- */
  lens=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,uniforms:{uT:U.uT,k:{value:0},as:{value:1}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
   fragmentShader:NOI+`uniform float uT,k,as;varying vec2 v;void main(){vec2 p=v*vec2(as,1.);float a=0.,hi=0.;for(int i=0;i<3;i++){float s=5.+float(i)*5.;vec2 q=p*s;float col=floor(q.x);q.y+=(1.-k)*(1.5+2.5*h1(vec2(col,float(i))))*2.;vec2 id=floor(q),f=fract(q)-.5;float r=h1(id+float(i)*17.);if(r<.72)continue;vec2 o=(vec2(h1(id+3.),h1(id+9.))-.5)*.5;float z=(.07+.17*h1(id+5.))*smoothstep(0.,.35,k-(r-.72));if(z<.012)continue;vec2 e=(f-o)*vec2(1.15,.85);float l=length(e);float m=smoothstep(z,z*.72,l);a=max(a,m*(.1+.35*smoothstep(z*.45,z,l)));hi=max(hi,smoothstep(z*.35,0.,length(e-vec2(-.3,.32)*z))*step(.01,z));}
   float sh=smoothstep(.75,1.,k)*(.25+.35*vn(vec2(p.x*5.,p.y*2.+(1.-k)*14.)));gl_FragColor=vec4(mix(vec3(.03,.12,.15),vec3(.9,1.,1.),clamp(hi+sh,0.,1.)),clamp(a+hi*.85+sh*.6,0.,.85)*smoothstep(0.,.12,k));}`}));
  lens.frustumCulled=false;lens.renderOrder=60;lens.visible=false;scene.add(lens);
  /* ---- a marker buoy tied to the reef ---- */
  {const P=MODELS.C,k=new Kit;k.la([[0,-1.5],[.35,-1.45],[.5,-1],[1.1,-.55],[1.5,-.1],[1.55,.25],[1.35,.5],[.7,.62]],0,0,0,P.COR,0,40);k.to(1.56,.12,0,.08,0,'#23343c',0,PI/2,0,TAU,48);for(let i=0;i<4;i++){const a=i*PI/2+PI/4;k.st([S(a)*1.05,.5,C(a)*1.05],[S(a)*.32,3.5,C(a)*.32],.055,P.YEL,10);k.st([S(a)*.82,1.45,C(a)*.82],[S(a+PI/2)*.82,1.45,C(a+PI/2)*.82],.035,P.YEL,8);k.st([S(a)*.58,2.45,C(a)*.58],[S(a+PI/2)*.58,2.45,C(a+PI/2)*.58],.035,P.YEL,8)}
   k.cy(.5,.5,.1,0,3.52,0,P.DRK,0,24);k.cy(.2,.24,.38,0,3.78,0,P.TEA,1,20);k.la([[.3,3.96],[.2,4.12],[0,4.18]],0,0,0,P.DRK,0,20);k.la([[0,2.5],[.1,2.48],[.17,2.3],[.21,2.05],[.31,1.9],[.29,1.88]],0,0,0,'#d8a54a',0,26);k.sp(.07,0,1.9,0,'#8a6a32');k.st([0,2.5,0],[0,3.5,0],.025,P.STL);
   for(const s of[-1,1]){k.at(0,0,0,s>0?0:PI,()=>{k.sign('FATHOM CITY',1.5,0,1.42,.86,0,'#ffffff','#1c5061')})}k.ladder(1.4,0,-.9,.7,PI/2);k.fine(()=>{for(let i=0;i<26;i++){const a=i*2.4;k.cy(.02,.07,.09,S(a)*(1.1+.35*((i%5)/5)),-.62+.1*(i%4),C(a)*1.3,'#d9d2bd',0,7)}for(let i=0;i<14;i++){const a=i*.45,q=S(i*3)*.2;k.pipe([[S(a)*1.2,-.5,C(a)*1.2],[S(a)*1.25,-1.1,C(a)*1.25],[S(a)*1.2+q,-1.9,C(a)*1.2]],.03,'#5f7a3a')}});k.lamp(0,3.8,0,P.TEA,6);
   buoy=build(bakeKit(k),false);const bx=-14,bz=46,by=H(bx,bz);buoy.position.set(bx,SEA,bz);scene.add(buoy);
   // its rope: a slack curve with floats threaded on it, up to a joint, then a taut end that follows the buoy (tie)
   const q=new Kit,top=SEA-6,L=top-by-.6,at=u=>[S(u*11.7)*.5*S(u*PI),by+.6+L*u,C(u*9.1)*.5*S(u*PI)];
   q.pipe(Array.from({length:22},(_,i)=>at(i/21)),.05,'#8a765c');
   for(let i=1;i<=6;i++){const p=at(i/6);q.sp(.26,...p,i%2?P.COR:P.WHT,0,1,.8,1,18);for(const e of[-1,1])q.cy(.08,.08,.07,p[0],p[1]+e*.21,p[2],'#23343c',0,12)}
   q.rb(1.6,.8,1.6,.15,0,by+.3,0,'#8d979a',.4,0,8);q.to(.16,.05,0,by+.74,0,'#23343c',0,0,0,TAU,20);
   const m=build(bakeKit(q),false);m.position.set(bx,0,bz);scene.add(m);
   const e=new Kit;e.cy(.05,.05,1,0,.5,0,'#8a765c',0,10);tie=build(bakeKit(e),false);tie.position.set(bx,top,bz);scene.add(tie);api.buoy=buoy}
  /* ---- gulls ---- */
  const wing=s=>{const k=new Kit,g=new T.BufferGeometry,p=[],A=[[0,.17,.0],[.34,.15,.07],[.66,.02,.04],[.98,-.2,-.03]],B=[[0,-.13,0],[.34,-.13,.07],[.66,-.16,.04],[.98,-.24,-.03]];for(let i=0;i<3;i++){const f=(a)=>[s*a[0],a[2],a[1]],q=[A[i],A[i+1],B[i+1],A[i],B[i+1],B[i]].map(f);for(const v of[...q,...q.slice().reverse()])p.push(...v)}g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.computeVertexNormals();k.add(g,(x)=>Math.abs(x)>.8?'#2a3034':Math.abs(x)>.1?'#c9d3d8':'#ffffff',.25,null,0);return build(bakeKit(k),false)};
  for(let i=0;i<7;i++){const k=new Kit;k.add(new T.LatheGeometry([[0,-.42],[.05,-.36],[.1,-.1],[.105,.08],[.07,.24],[.065,.3],[.05,.37],[0,.4]].map(p=>new T.Vector2(...p)),14).rotateX(PI/2),'#f7fafa',.3,null,0);k.add(new T.ConeGeometry(.022,.13,7),'#f0a63a',.2,k.m(0,-.015,.45,PI/2));for(const e of[-1,1])k.sp(.012,e*.045,.02,.34,'#10181c');k.add(new T.ConeGeometry(.09,.2,4),'#ffffff',.25,k.m(0,0,-.46,PI/2,0,0,1,1,.2));const g=new T.Group,b=build(bakeKit(k),false),l=wing(-1),r=wing(1);g.add(b,l,r);g.scale.setScalar(1.15);g.visible=false;scene.add(g);gulls.push({g,l,r,o:i*1.7,R:13+i*4.5,h:6+i*2.1,d:i%3?1:-1,x:0,z:0})}
  /* ---- dolphins ---- */
  if(ctx.dolphin)for(let i=0;i<3;i++){const m=ctx.dolphin(i);m.rotation.order='YXZ';m.visible=false;scene.add(m);pod.push({m,o:i})}else
  {const k=new Kit,top=new T.Color('#4d6b7c'),bel=new T.Color('#dfe8ea'),q=new T.Color,g=new T.LatheGeometry([[0,-1.25],[.05,-1.2],[.09,-1],[.2,-.6],[.31,-.1],[.34,.25],[.3,.6],[.22,.85],[.12,1.0],[.075,1.08],[.065,1.25],[.045,1.33],[0,1.35]].map(p=>new T.Vector2(...p)),30).rotateX(PI/2);k.add(g,(x,y,z)=>q.copy(top).lerp(bel,ss(-.02,-.17,y-Math.max(0,z-.7)*.12)),.02,null,0);
   const fin=(m,w)=>k.add(new T.SphereGeometry(1,16,8),'#48636f',0,m,0);fin(k.m(0,.4,-.12,-.5,0,0,.025,.24,.13));for(const e of[-1,1]){fin(k.m(e*.36,-.2,.35,.1,e*.5,-e*.5,.26,.025,.1));fin(k.m(e*.2,.02,-1.28,0,-e*.45,0,.25,.025,.11));k.sp(.02,e*.2,.06,.86,'#0b1418',0,1,1,1,8)}k.fine(()=>{for(const e of[-1,1])k.pipe([[e*.05,-.03,1.28],[e*.1,-.04,1.02],[e*.17,0,.92]],.006,'#2d434e')});const B=bakeKit(k);for(let i=0;i<3;i++){const m=build(B,false);m.scale.setScalar(1.05-i*.1);m.rotation.order='YXZ';m.visible=false;scene.add(m);pod.push({m,o:i})}}
  /* ---- spray ---- */
  {const n=90,g=new T.BufferGeometry;g.setAttribute('position',new T.BufferAttribute(new Float32Array(n*3).fill(-999),3));spl=new T.Points(g,new T.PointsMaterial({color:0xeefcff,size:.09,transparent:true,opacity:.85,depthWrite:false,map:X.dot||null}));spl.frustumCulled=false;spl.userData={v:new Float32Array(n*3),i:0,n};scene.add(spl)}
  return api};
function splash(x,z,n,f,t){const a=spl.geometry.attributes.position.array,u=spl.userData,y=level(x,z,t);while(n--){const i=u.i=(u.i+1)%u.n,q=Math.random()*TAU,r=Math.random();a.set([x+S(q)*r*.7,y+.05,z+C(q)*r*.7],i*3);u.v.set([S(q)*f*(.3+r*.7),f*(.7+Math.random()),C(q)*f*(.3+r*.7)],i*3)}}
api.splash=splash;
api.float=(p,v,dt,t,want=0)=>{const y=calm(p.x,p.z,level(p.x,p.z,t));let h=p.y-y;
  if(h>.62){v.y-=(15+Math.max(0,want)*30)*dt} // out of the water: no thrust, only gravity
  else if(h>-1.2&&want>-.18&&v.y<3.5){const f=ss(-1.2,-.2,h);p.y+=(.42-h)*f*Math.min(1,dt*6.5);v.y*=1-f*Math.min(1,dt*7)} // ride the waves with your eyes just clear
  h=p.y-y;if(h>2.6){p.y=y+2.6;v.y=Math.min(v.y,0)}return h};
const e1=new T.Vector3;
api.update=(dt,t,o)=>{const{scene,cam,U,dome,specks,hemi,sun}=X,c=cam.position,near=o.on&&c.y>SEA-46;api.active=near;time=o.time;
  // a sun that really rises and sets, for the sky
  const a=o.time,k=cl((a-.165)/.61,-.12,1.12),el=S(k*PI)*1.05;uni.uSD.value.set(C(k*PI)*.92,Math.max(el,-.25),.38).normalize();uni.uDusk.value=cl(Math.max(1-Math.abs(a-.725)/.085,1-Math.abs(a-.195)/.07),0,1);
  // on the boat you are above the water, also down in the cabin
  const lv=o.on?calm(c.x,c.z,level(c.x,c.z,t)):1e9,out=o.on&&(c.y>lv||!!o.above);api.air=o.on&&(c.y>lv-.12||!!o.above);uni.uUnder.value=out?0:1;sea.visible=near;dome2.visible=out;dome.visible=!out;specks.visible=!out;
  if(near){sea.position.set(c.x,0,c.z);dome2.position.copy(c);sea.material.transparent=!out;sea.material.depthWrite=out||c.y>SEA-20}
  if(o.on&&o.above&&!was)was=true; // woke up aboard: no splash
  if(o.on&&out!=was){const sp=Math.abs(c.y-lastY)/Math.max(dt,.001);splash(c.x-S(cam.rotation.y)*1.1,c.z-C(cam.rotation.y)*1.1,Math.min(46,12+sp*4|0),1.3+Math.min(3,sp*.28),t);if(out)wet=1;else X.bubble&&X.bubble(c.x,c.y-.6,c.z,14,.7);was=out}lastY=c.y;
  if(out){const d=U.uDay.value,q=uni.uDusk.value;U.uSun.value=.015;scene.fog.density=.0022;scene.fog.color.setRGB(mix(.03,.46,d)+.3*q,mix(.06,.66,d)*(1-.25*q),mix(.1,.74,d)*(1-.35*q));hemi.intensity*=1.5;sun.intensity*=1.12}
  if(X.fx&&X.fx.ao){if(near&&ao0==null)ao0=X.fx.aoOn;if(ao0){X.fx.ao(near?ao0*ss(-14,-34,c.y-SEA):ao0);if(!near)ao0=null}}
  wet=Math.max(0,wet-dt/3.4);lens.visible=out&&wet>0;lens.material.uniforms.k.value=wet;lens.material.uniforms.as.value=cam.aspect;
  // buoy rides the waves
  {const b=buoy.position,y=level(b.x,b.z,t),e=1.3,dx=(level(b.x+e,b.z,t)-level(b.x-e,b.z,t))/(2*e),dz=(level(b.x,b.z+e,t)-level(b.x,b.z-e,t))/(2*e);b.y=mix(b.y,y-.1,Math.min(1,dt*5));buoy.rotation.set(dz*.9+S(t*.9)*.05,S(t*.1)*.6,-dx*.9+C(t*.7)*.05);
   end.set(0,-1.45,0).applyEuler(buoy.rotation).add(b).sub(tie.position);tie.scale.y=end.length();tie.quaternion.setFromUnitVectors(UP,end.normalize())}
  for(const g of gulls){g.g.visible=near&&(out||c.y>SEA-9)&&U.uDay.value>.25;if(!g.g.visible)continue;const b=t*.22*g.d*(12/g.R+.35)+g.o,cx=c.x*.25-6+S(g.o)*14,cz=c.z*.25+20+C(g.o)*14,x=cx+S(b)*g.R,z=cz+C(b)*g.R;g.g.position.set(x,SEA+g.h+S(t*.37+g.o)*1.6,z);g.g.rotation.set(0,b+g.d*PI/2,-g.d*.3);const f=S(t*7+g.o*3)*ss(-.1,.5,S(t*.45+g.o*2))*.65+.12;g.l.rotation.z=-f;g.r.rotation.z=f}
  // the pod swims in a wide loop and leaps in turn
  for(const q of pod){const m=q.m;m.visible=near;if(!near)continue;const b=t*.075-q.o*.05,R=27+q.o*1.7,x=c.x*.35+S(b)*R,z=c.z*.35+C(b)*R*1.15,T0=8.5,ph=((t-q.o*.55)%T0)/T0,J=.2,j=ph<J?ph/J:-1,base=level(x,z,t),y=j>=0?base-1.1+S(j*PI)*3:base-1.1-.5*S((ph-J)/(1-J)*PI),sl=j>=0?C(j*PI)*1.05:.12*S(t*2+q.o);
    m.position.set(x,y,z);m.rotation.set(-sl,Math.atan2(C(b),-S(b)*1.15),S(t*1.3+q.o)*.08);const up=y>base-.15;if(up!=q.up){q.up=up;if(e1.copy(m.position).distanceTo(c)<60)splash(x,z,9,1.5,t)}}
  {const p=spl.geometry.attributes.position,u=spl.userData;for(let i=0;i<u.n;i++){if(p.array[i*3+1]<-900)continue;u.v[i*3+1]-=9.8*dt;for(let j=0;j<3;j++)p.array[i*3+j]+=u.v[i*3+j]*dt;if(p.array[i*3+1]<SEA-1.6)p.array[i*3+1]=-999}p.needsUpdate=true}
  api.out=out;return{out,air:api.air,level:lv}};
return api})();
