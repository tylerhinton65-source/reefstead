/* ---------- Renderer, light, water ---------- */
let gl;
try{gl=new T.WebGLRenderer({canvas:$('view'),antialias:false,alpha:true,powerPreference:'high-performance'})}
catch(e){$('bootmsg').textContent=window.THREE?'This browser has 3D graphics switched off, so the city can\'t load here.':'The 3D library didn\'t load. Check the connection and reopen the page.';throw e}
const coarse=matchMedia('(pointer:coarse)').matches;
let dpr=Math.min(devicePixelRatio||1,2);
gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFSoftShadowMap;gl.shadowMap.autoUpdate=false;

const scene=new T.Scene(),cam=new T.PerspectiveCamera(46,1,.5,600);
scene.fog=new T.FogExp2(0x1b8fa8,.008);
const hemi=new T.HemisphereLight(0xbdf4ff,0x6b8f86,1.5),sun=new T.DirectionalLight(0xfff3d6,2.6);
sun.castShadow=true;sun.shadow.mapSize.setScalar(coarse?2048:3072);sun.shadow.bias=-.0006;sun.shadow.normalBias=.25;
Object.assign(sun.shadow.camera,{left:-75,right:75,top:75,bottom:-75,near:10,far:260});
scene.add(hemi,sun,sun.target);

/* Near a big landmark the water is clear for hundreds of metres, so you can see all of it. But only the water round the landmark: what
   lies beyond, your base on the other side of the map too, fades as it does anywhere else. uClear: its middle, how far it is all clear and
   where that ends. uMurk: how many times thicker the water is out there; 1 where no landmark is near. Set in wilds.js, every frame */
const MURK=`uniform vec4 uClear;uniform float uMurk;
float murk(vec3 p){return uMurk>1.?mix(1.,uMurk,smoothstep(uClear.z,uClear.w,distance(p.xz,uClear.xy))):1.;}
`;
const U={uClear:{value:new T.Vector4(0,0,1,2)},uMurk:{value:1},uT:{value:0},uSurge:{value:new T.Vector2},uFlow:{value:new T.Vector3},uWide:{value:1},uFine:{value:.06},uLeaf:{value:30},uTri:{value:3},uThin:{value:new T.Vector3(14,1,0)},uMoods:{value:0},uMoodA:{value:Array.from({length:6},()=>new T.Vector4)},uMoodB:{value:Array.from({length:6},()=>new T.Vector4)},uMoodH:{value:[0,0,0,0,0,0]},uSun:{value:1},uGlow:{value:.3},uWild:{value:.3},uCab:{value:1},uRoom:{value:0},uHome:{value:0},uSubM:{value:new T.Matrix4},uSubR:{value:new T.Vector3(.001,.001,.001)},uC:{value:new T.Vector3},uDay:{value:1},uFade:{value:new T.Vector2(9,26)},uFog:{value:new T.Color()},uTop:{value:new T.Color()},uDeep:{value:new T.Color()}};
/* ---------- The light in the water ---------- */
// One small picture of soft blotches says where the waves let the sun through. The beams in the water, the pools of light
// on the sea floor and the glitter overhead all read it, so they line up and drift together.
const uBeam={value:(()=>{
  const n=128,d=new Uint8Array(n*n),v=new Float32Array(n*n);
  let lo=9,hi=-9;
  for(const[w,k]of[[5,1],[11,.75],[23,.4]]){
    const G=Float32Array.from({length:w*w},(_,i)=>hash(i,w)),at=(i,j)=>G[(j%w)*w+i%w];
    for(let j=0;j<n;j++)for(let i=0;i<n;i++){
      const x=i/n*w,y=j/n*w,a=Math.floor(x),b=Math.floor(y),p=ss(0,1,x-a),q=ss(0,1,y-b);
      v[j*n+i]+=k*mix(mix(at(a,b),at(a+1,b),p),mix(at(a,b+1),at(a+1,b+1),p),q)
    }
  }
  for(const x of v){lo=Math.min(lo,x);hi=Math.max(hi,x)}
  v.forEach((x,i)=>d[i]=(x-lo)/(hi-lo)*255);
  const t=new T.DataTexture(d,n,n,T.RedFormat);
  t.wrapS=t.wrapT=T.RepeatWrapping;
  t.minFilter=t.magFilter=T.LinearFilter;
  t.needsUpdate=true;
  return t
})()};
const SUND='vec3(.3552,.9104,.2151)'; // toward the sun, and at night the moon
// beam: how much light reaches a place, 0 to 1. haze: the color of far water in a direction, brighter toward the sun
const SEA=`uniform sampler2D uBeam;uniform vec3 uTop,uDeep;
float beam(vec3 p,float t){vec2 q=p.xz-(p.y-62.)*vec2(.39,.236);
  return smoothstep(.5,.8,.5*textureLod(uBeam,q*.021+t*vec2(.0028,.0012),0.).r+.5*textureLod(uBeam,q*.037-t*vec2(.0019,.0034),0.).r);}
vec3 haze(vec3 fog,vec3 n){float s=max(dot(n,${SUND}),0.);
  return mix(mix(fog,uTop,smoothstep(.02,.75,n.y)),uDeep,smoothstep(0.,-.5,n.y))+uTop*.28*s*s*s;}
`;
const CA=`uniform float uT,uSun,uGlow,uCab,uRoom,uHome;
float ca(vec2 p,float t){vec2 q=p;float s=0.;for(int i=0;i<3;i++){float f=float(i);q+=vec2(sin(q.y*1.25+t+f*1.7),cos(q.x*1.15-t*.83+f*2.3))*.62;s+=pow(1.-abs(sin(q.x*.9+f)*cos(q.y*.9-f*.6)),7.);}return s*.55;}
`;
const VSH=`attribute vec3 mk;flat varying vec3 vMk;varying vec3 vW,vO,vNo;varying vec2 vU;varying float vUp;uniform float uT;
`;
// Is any part of a color broken? Looks at the raw bits: graphics drivers may throw away isnan() and comparisons that do the same job
const BROKEN='bool broken(vec3 c){return any(equal(floatBitsToUint(c)&uvec3(0x7f800000u),uvec3(0x7f800000u)));}\n';
const FSH=BROKEN+MURK+SEA+`flat varying vec3 vMk;varying vec3 vW,vO,vNo;varying vec2 vU;varying float vUp;uniform float uDay,uFine;uniform vec2 uFade;uniform int uTri,uMoods;uniform vec4 uMoodA[6],uMoodB[6];uniform float uMoodH[6];
// how much of vO, vW and vU one dot on the screen covers. Worked out once at the start: asking for it inside an if makes Windows run every branch
vec3 dotO,dotW;vec2 dotU;
${CA}
float h1(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
// the noise works out four corners at once. Same numbers as one by one, but Windows needs far less time to prepare it
float vn(vec2 p){
  vec2 i=floor(p),f=fract(p);
  f=f*f*(3.-2.*f);
  vec4 x=fract((i.x+vec4(0.,1.,0.,1.))*.1031),y=fract((i.y+vec4(0.,0.,1.,1.))*.1031),d=x*(y+33.33)+(x+y)*(x+33.33);
  d=fract((x+y+2.*d)*(x+d));
  d.xy=mix(d.xz,d.yw,f.x);
  return mix(d.x,d.y,f.y);
}
// turns the fine grain a little, or its square cells show on flat rock seen from close by
const mat3 TW=mat3(.8,.36,-.48,-.6,.48,-.64,0.,.8,.6);
// sand grains: two layers, each turned its own way. One layer straight along the map shows as square tiles seen from close by
const mat2 TW2=mat2(.829,.559,-.559,.829);
float grain(vec2 p){return .75*(vn(TW2*p*83.)+vn(p*TW2*131.)-1.);}
float h3(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float v3(vec3 p){
  vec3 i=floor(p),f=fract(p);
  f=f*f*(3.-2.*f);
  vec4 x=fract((i.x+vec4(0.,1.,0.,1.))*.1031),y=fract((i.y+vec4(0.,0.,1.,1.))*.1031);
  vec2 z=fract((i.z+vec2(0.,1.))*.1031);
  vec4 q=y*(y+31.32),a=q+x*(z.x+31.32)+z.x*(x+31.32),b=q+x*(z.y+31.32)+z.y*(x+31.32);
  a=mix(fract((x+y+2.*a)*(z.x+a)),fract((x+y+2.*b)*(z.y+b)),f.z);
  a.xy=mix(a.xz,a.yw,f.x);
  return mix(a.x,a.y,f.y);
}
vec3 h33(vec3 p){return fract(sin(vec3(dot(p,vec3(127.1,311.7,74.7)),dot(p,vec3(269.5,183.3,246.1)),dot(p,vec3(113.5,271.9,124.6))))*43758.5453);}
vec2 cells(vec3 p){vec3 i=floor(p),f=fract(p);float a=9.,b=9.,id=0.;for(int x=-1;x<2;x++)for(int y=-1;y<2;y++)for(int z=-1;z<2;z++){vec3 g=vec3(float(x),float(y),float(z)),q=g+h33(i+g)*.85-f;float d=dot(q,q);if(d<a){b=a;a=d;id=h3(i+g);}else if(d<b)b=d;}return vec2(sqrt(b)-sqrt(a),id);}
// the skin of a coral: tiny soft mouths. Turned and bent, so they never line up in rows on a flat one, and each of another size
float polyp(vec3 o){vec3 p=TW*o*38.;p+=.55*sin(p.zxy*.73+vec3(1.,4.,2.));float h=h3(floor(p));return (.35+.65*h)*(1.-smoothstep(.05,.2+.2*h,length(fract(p)-.5-.28*(fract(h*vec3(17.,43.,91.))-.5))));}
// brain coral: nine waves of nearly one length, crossing in all directions, make long winding grooves an even distance apart.
// 0 in a groove, 1 on a ridge. Dividing by the slope keeps every groove equally wide
const mat3 B1=mat3(13.6,12.2,-27.0,2.0,6.2,8.8,32.3,-34.3,14.3),B2=mat3(34.9,-14.6,-5.0,15.3,15.4,23.5,9.0,-22.4,30.0),B3=mat3(18.1,-19.5,8.3,23.9,29.4,34.7,-14.0,-1.5,8.8);
float maze(vec3 o){
  vec3 a=B1*o+vec3(0.7,2.6,4.6),b=B2*o+vec3(0.2,2.2,4.1),c=B3*o+vec3(6.1,1.7,3.7);
  vec3 g=sin(a)*B1+sin(b)*B2+sin(c)*B3;
  float w=dot(cos(a)+cos(b)+cos(c),vec3(1.));
  return abs(w)/sqrt(w*w+dot(g,g)*.0011+.02);
}
float ridge(float z){return smoothstep(.08,.85,z);}
bool kd(float k){return abs(vMk.y-k)<.4;}
// SHELLFX: floors and ceilings made by SHELL.slab carry a code in vU: which sides have a wall, and which lamp hangs above.
// Round buildings (SKYKIT.dry) carry 600 plus the distance to the wall, and in vU.y whether there is water above
bool shell(){return vU.x>299.;}
bool ringy(){return vU.x>599.;}
vec2 inCell(){float o=floor(vU.y+.1),l=mod(o,4.);o=(o-l)/4.;return fract((vO.xz-vec2(mod(o,2.),floor(o/2.))*2.5)/5.+.5)*5.-2.5;}
float side(int d){return mod(floor((vU.x-299.9)/pow(4.,float(d))),4.);}
vec2 dirOf(int d){return d==0?vec2(0.,1.):d==1?vec2(1.,0.):d==2?vec2(0.,-1.):vec2(-1.,0.);}
// what shiny furniture mirrors: a made-up room with a lamp overhead, a line of light high on the walls, blue windows and an oak floor.
// e: how blurred
vec3 around(vec3 r,float e){
  vec3 c=mix(vec3(.3,.19,.11),vec3(.5,.51,.49),smoothstep(-.12-e,.06+e,r.y));c=mix(c,vec3(.36,.37,.36),smoothstep(.45-e,.6+e,r.y));
  vec2 p=r.xz/max(r.y,.05);float m=max(abs(p.x),abs(p.y));c+=vec3(1.,.9,.72)*2.3*smoothstep(.5+e*1.6,.5-e*1.2,m)*step(.05,r.y)/(1.+e*2.);
  c+=vec3(1.,.86,.62)*.9*smoothstep(.05+e,0.,abs(r.y-.42))/(1.+e*9.);
  float a=abs(fract(atan(r.x,r.z)*.31831+.2)-.5);c=mix(c,mix(vec3(.03,.12,.17),vec3(.35,.85,.95),uDay),.85*smoothstep(.17+e*.3,.17-e*.3,a)*smoothstep(-.18-e,-.12+e,r.y)*smoothstep(.34+e,.28-e,r.y));
  return c;}
// the same for a round room with glass all the way round: water, the light line on top of it, and the ceiling or more water
vec3 mirrorRound(vec3 r){
  float y=r.y/max(length(r.xz),.05);vec3 water=mix(vec3(.02,.09,.13),vec3(.2,.72,.82),uDay);
  vec3 c=mix(vec3(.1,.15,.17),water*(.7+.5*min(y,1.)),smoothstep(.02,.1,y));
  if(vU.y>.5)return c+vec3(1.,.8,.5)*.5*smoothstep(.07,0.,abs(y-.42));
  c=mix(c,vec3(.42,.42,.4),smoothstep(.44,.54,y));return c+vec3(1.,.8,.5)*1.5*smoothstep(.07,0.,abs(y-.49));}
// what a polished floor mirrors: the lamps, the windows and the walls of its own square
vec3 mirror(vec3 r){
  if(ringy())return mirrorRound(r);
  vec2 q=inCell();float lamp=mod(floor(vU.y+.1),4.),t=2.9/max(r.y,.02),b=.05+.06*t;vec3 water=mix(vec3(.02,.09,.13),vec3(.2,.72,.82),uDay);
  vec2 h=q+r.xz*t;vec3 c=vec3(.42,.42,.4);bool hit=false;float first=t;
  for(int d=0;d<4;d++){float s=side(d);if(s<.5)continue;vec2 n=dirOf(d);float k=dot(r.xz,n);if(k<.001)continue;float u=(2.2-dot(q,n))/k;if(u>first)continue;
    float y=r.y*u,x=dot(q+r.xz*u,n.yx),e=.05+.06*u;x=fract(x/5.+.5)*5.-2.5;hit=true;first=u;
    vec3 w=vec3(.36,.38,.38)*(.55+.45*smoothstep(0.,1.4,y));
    if(s>1.5){vec2 z=s>2.5?vec2(2.12,1.3):vec2(1.62,.84);float yc=s>2.5?1.5:1.72;w=mix(w,water*(.75+.35*y/3.),smoothstep(z.x+e,z.x-e,abs(x))*smoothstep(z.y+e,z.y-e,abs(y-yc)));}
    w+=vec3(1.,.8,.5)*1.3*smoothstep(e+.03,0.,abs(y-2.78));c=w;}
  if(!hit){h=fract(h/5.+.5)*5.-2.5;float m=max(abs(h.x),abs(h.y));
    if(lamp>1.5){c=mix(c,water*1.15+.25,smoothstep(1.1+b,1.1-b,m));c+=vec3(1.,.8,.5)*1.7*smoothstep(b+.05,0.,abs(m-1.32));}
    else if(lamp>.5)c+=vec3(1.,.84,.58)*2.1*smoothstep(.6+b,.6-b,length(h));}
  return c;}
vec2 flatW(){vec3 a=abs(vNo);return a.y>.62?dotO.xz:(a.x>a.z?dotO.zy:dotO.xy);}
vec2 flat2(){vec3 a=abs(vNo);return a.y>.62?vO.xz:(a.x>a.z?vO.zy:vO.xy);}
// the ground (27) turns from sand to cliff as it gets steep; loose rock (28) is all cliff. Set once in surf, used again in relief
float gRk,gWp;
// sand: broad swells you see from afar, ripples, and small ripples and pebbles close by. Each fades out before it can shimmer
float gPw,gPeb; // how much sea floor one dot on the screen covers, and how pebbly it is here
// each row is shifted by one amount of its own, and every stone stays inside its cell. Otherwise some are cut in half
vec2 pebble(vec2 p,float s){p=p*s+vec2(s*.37*h1(vec2(floor(p.y*s),s)),0.);vec2 i=floor(p);float a=h1(i+s),r=.12+.22*h1(i+s+7.3);
  vec2 o=fract(p)-.5-(vec2(h1(i+3.1),h1(i+5.7))-.5)*(1.-2.26*r);o=vec2(o.x+o.y*(a-.5),o.y*(1.+.6*a));return vec2(a<gPeb*.6?sqrt(max(0.,1.-dot(o,o)/(r*r))):0.,h1(i+s+11.));}
vec3 ripples(vec2 p){float n=vn(p*.16)*6.+vn(p*.5)*1.6,a=1.-abs(sin(p.x*.62+p.y*1.3+n*.55));return vec3(a*(.55+.45*a),.5+.5*sin(p.x*7.3+p.y*15.+n*4.5),n);}
float sandy(vec2 p){vec3 r=ripples(p);float near=1.-smoothstep(.03,.12,gPw),h=.17*r.x+.017*r.y*near*(.35+.65*r.x);
  if(gPeb>.02&&gPw<.12)h+=(.035*pebble(p,3.1).x+.014*pebble(p+9.,8.3).x)*near;return h;}
float crack(vec3 w){return abs(v3(w*vec3(.5,.17,.5)+vec3(gWp*.35,0.,gWp*.2))-.5);}
float edge(float n){return 1.-abs(n*2.-1.);}
// x: big crags, y: small ones. Stretched sideways, so they read as layers
vec2 crag(vec3 w){float a=edge(v3(w*vec3(.3,.85,.3)+gWp));return vec2(a*a,edge(v3(w*vec3(.95,2.3,.95)+a*.5)));}
float cliff(vec3 w){vec2 g=crag(w);float L=w.y*.42+gWp,f=fract(L);
  return .6*g.x+.24*g.y+.045*v3(w*vec3(4.2,6.,4.2))+.3*h1(vec2(floor(L),3.))*smoothstep(0.,.3,f)*smoothstep(1.,.45,f)*smoothstep(.95,.7,vUp)+(gPw<uFine?(1.-smoothstep(.02,.06,gPw))*(.05*edge(v3(w*3.1+g.x))+.024*v3(w*13.)):0.);}
float relief(vec3 w,vec3 o){
  if(kd(27.)||kd(28.))return(gRk>.01?gRk*cliff(w):0.)+(gRk<.99?(1.-gRk)*sandy(w.xz):0.);
  if(kd(7.)){vec2 p=w.xz;float n=vn(p*.16)*6.+vn(p*.5)*1.6;return .05*sin(p.x*1.1+p.y*2.3+n)+.016*sin(p.x*3.1+p.y*5.7+n*2.)+.012*vn(p*7.)+.005*vn(p*26.);}
  if(kd(8.)){return .3*v3(o*1.4)+.12*v3(TW*o*4.)+.035*v3(TW*o*13.)-.05*smoothstep(.55,.62,v3(o*2.6+9.));}
  if(kd(9.)){float z=maze(o);return .034*z*(2.-z);}if(kd(10.))return .003*polyp(o)+.02*v3(o*4.)+.007*v3(TW*o*29.);if(kd(13.))return .05*v3(o*9.)+.03*v3(o*23.);if(kd(14.))return .012*v3(o*22.);
  if(kd(16.)){if(abs(vMk.y-16.)>.05)return 0.;vec3 p=o*vec3(1.);float g=abs(vNo.y)>.6?v3(vec3(o.x*34.,o.y,o.z*1.8)):v3(vec3((o.x+o.z)*2.,o.y*30.,o.z*2.));float e=abs(vNo.y)>.6?smoothstep(.465,.5,abs(fract(o.x*4.6)-.5)):0.;return .0007*g-.0028*e;}
  if(kd(17.)){vec2 q=abs(vNo.y)>.6?o.xz:abs(vNo.x)>.6?o.zy:o.xy;return .0004*sin(q.x*560.)*sin(q.y*560.)+.005*v3(o*9.);}
  if(kd(18.)){vec2 q=fract(o.xz*7.)-.5;return .006*(1.-smoothstep(.2,.3,length(q)));}
  if(kd(15.))return .00035*v3(o*70.);
  if(kd(22.))return .006*v3(o*vec3(26.,8.,26.))+.004*v3(o*60.);
  if(kd(24.))return .0035*v3(o*18.);
  if(kd(20.))return .03*v3(o*22.)+.015*v3(o*60.);return 0.;}
// the floors and walls you can pick (js/game/paints.js). Which one it is, is in the tenths of the kind: 16.1 is a floor in a zigzag, 15.2 a tiled wall
int laidAs(float k){return int(floor((vMk.y-k)*10.+.5));}
vec3 floorOf(vec3 c,int p,vec2 q,float w){
  vec3 o=c;
  if(p==1){ // short planks in a zigzag
    q=vec2(q.x+q.y,q.y-q.x)*.7071*7.;w*=7.;vec2 i=floor(q),f=q-i;float d=mod(i.x-i.y,10.);bool up=d>4.5;vec2 id=up?vec2(i.x,i.y-9.+d):vec2(i.x-d,i.y);
    float al=up?9.-d+f.y:d+f.x,ac=up?f.x:f.y,e=min(min(ac,1.-ac),min(al,5.-al)),r=h1(id+3.),fd=1.-smoothstep(.08,.4,w);
    c*=.82+.34*r+.18*(mix(.5,v3(vec3(al*.35+r*40.,ac*7.,r*9.)),fd)-.5)+.12*(vn(vec2(al*.5+r*30.,ac*2.))-.5);
    c*=1.-.6*(1.-smoothstep(.02,.05+w,e))*(1.-smoothstep(.2,.9,w));}
  else if(p==2){q*=2.;w*=2.;vec2 i=floor(q),e=abs(q-i-.5);float g=smoothstep(.482-w,.49,max(e.x,e.y))*(1.-smoothstep(.1,.5,w));
    c*=.93+.1*h1(i+5.)+.06*vn(q*3.);c=mix(c,o*.55+.05,g*.8);}
  else if(p==3){vec2 z=q*.8;float n=vn(z*1.3)+.5*vn(z*3.1+4.),v=abs(vn(z*1.1+n*1.6+9.)-.5),t=abs(vn(z*2.7+n*2.2+31.)-.5);
    c*=.94+.1*vn(z*.9+2.);vec3 ink=mix(o*.42,vec3(.3,.31,.32)*dot(o,vec3(.6)),.4);c=mix(c,ink,.55*smoothstep(.05+w,0.,v)*smoothstep(.3,.8,vn(z*.8+17.))+.2*smoothstep(.02+w,0.,t)*smoothstep(.35,.7,vn(z*1.3+51.)));
    vec2 e=abs(fract(z)-.5);c*=1.-.35*smoothstep(.494-w,.498,max(e.x,e.y))*(1.-smoothstep(.02,.2,w));}
  else if(p==-1){for(int k=0;k<2;k++){float s=k==0?13.:29.;vec2 z=q*s+float(k)*7.3,i=floor(z),f=z-i-.5;float r=h1(i+2.),a=r*6.283;f-=vec2(h1(i+4.),h1(i+6.))*.44-.22;
      f=vec2(f.x*cos(a)+f.y*sin(a),(f.y*cos(a)-f.x*sin(a))*(1.2+r));float u=w*s,b=smoothstep(.26+.12*r+u*.5,.26+.12*r-u*.5-.02,abs(f.x)+abs(f.y)*.9);
      vec3 chip=r<.3?vec3(.85,.83,.78):r<.55?o*.35:r<.8?vec3(.5,.24,.15):vec3(.16,.32,.34);c=mix(c,chip,b*.8*(1.-smoothstep(.3,1.2,u)));}}
  else if(p==-2){vec2 z=q*4.,k=vec2(1.,1.7320508),a=mod(z,k)-k*.5,b=mod(z-k*.5,k)-k*.5,g=dot(a,a)<dot(b,b)?a:b,id=z-g;w*=4.;g=abs(g);float e=max(g.x,dot(g,vec2(.5,.8660254)));
    c*=.86+.22*h1(floor(id*2.+.5)+7.);c=mix(c,o*.42+.03,smoothstep(.47-w,.485,e)*(1.-smoothstep(.15,.6,w))*.85);}
  else if(p==-3){vec2 z=q*1.6,s=abs(fract(z*.5)-.5)*2.-.5;w*=1.6;s=clamp(s/max(w,.004),-.5,.5);float m=s.x*s.y*2.+.5;
    vec3 other=dot(o,vec3(.33))>.25?o*.16:o*.4+.42;c=mix(o,other,m);c*=.94+.1*vn(z*2.3+floor(z));vec2 e=abs(fract(z)-.5);c*=1.-.3*smoothstep(.49-w,.496,max(e.x,e.y))*(1.-smoothstep(.05,.4,w));}
  return c;}
// along the wall, in pieces of this width. On a round wall a whole number of them goes round
float alongW(float w){if(vU.x>599.)return atan(vO.x,vO.z)/6.2831853*floor(6.2831853*vU.y/w+.5);vec2 n=normalize(vNo.xz+vec2(1e-5));return(vO.x*n.y-vO.z*n.x)/w;}
vec3 wallOf(vec3 c,int p,float w){
  float y=vO.y;vec3 o=c;
  if(p==1){float x=alongW(.11),i=floor(x),f=x-i,u=w/.11,r=h1(vec2(i,2.));float g=v3(vec3(i*7.3+f*2.,y*1.1,f*3.));
    c*=.8+.24*r+.3*(g-.5)*(1.-smoothstep(.1,.5,u));float e=abs(f-.5);c*=mix(.72,mix(1.12-.5*e,.22,smoothstep(.36-u*.5,.4+u*.5,e)),1.-smoothstep(.3,1.2,u));}
  else if(p==2){float v=y/.11,j=floor(v),x=alongW(.22)+.5*mod(j,2.),i=floor(x);vec2 e=vec2((.5-abs(x-i-.5))*2.,.5-abs(v-j-.5));float u=w/.11,m=min(e.x,e.y),r=h1(vec2(i,j)),fd=1.-smoothstep(.25,.9,u);
    c*=mix(1.,.9+.18*r,fd);c*=1.+fd*.16*smoothstep(.17,.05,1.-(v-j)-.03)-fd*.1*smoothstep(.2,.05,v-j);c=mix(c,o*.6+.1,fd*smoothstep(.055+u*.5,.03,m));}
  else if(p==3){float x=alongW(.36),f=abs(fract(x)-.5),u=w/.36;c=mix(c,o*.72+.02,smoothstep(.25+u,.25-u,f));c=mix(c,o*.4+.35,.7*smoothstep(.014+u*.7,.01,abs(f-.31))*(1.-smoothstep(.05,.3,u)));}
  else if(p==-1){float x=alongW(.3),v=y/.15,j=floor(v),u=w/.15,m=0.;vec3 a=c;
    // scales: each row lies over the one above it
    for(int k=0;k<2;k++){float r=j+float(k),z=x+.5*mod(r,2.);vec2 d=vec2((fract(z)-.5)*2.,v-r);float l=length(d);if(l<1.||k==1){m=l;break;}}
    c=o*(.86+.2*m);c=mix(c,mix(o*.35+.4,vec3(.85,.6,.25),.35),.75*(1.-smoothstep(.03,.05+u,abs(m-.93)))*(1.-smoothstep(.3,1.1,u)));}
  else if(p==-2){float x=alongW(.5),i=floor(x),f=(x-i-.5)*.5,s=.035*sin(y*3.6+i*2.),u=w,v=y/.17+.5*mod(i,2.),j=floor(v);f-=s;float sd=mod(j,2.)<.5?1.:-1.;
    vec2 d=vec2(f*sd,(v-j-.5)*.17);d=vec2(d.x*.8+d.y*.6,d.y*.8-d.x*.6)-vec2(.085,-.005);float lf=length(d/vec2(.085,.026)),a=max(smoothstep(1.+u*22.,1.-u*22.,lf),smoothstep(.006+u,.003,abs(f)));
    vec3 leaf=dot(o,vec3(.33))>.22?o*vec3(.42,.6,.5):o*1.5+vec3(.05,.1,.075);c=mix(c,leaf,a*.8);c*=1.-.25*smoothstep(.0025+u*.6,.001,abs(d.y))*step(lf,1.);}
  else if(p==-3){float v=y/.085,j=floor(v),x=alongW(.25)+.5*mod(j,2.),i=floor(x);vec2 e=vec2((.5-abs(x-i-.5))*2.94,.5-abs(v-j-.5));float u=w/.085,m=min(e.x,e.y),r=h1(vec2(i,j)),fd=1.-smoothstep(.25,.9,u),n=vn(vec2(x*9.,v*3.));
    c*=.8+.24*mix(.5,r,fd)+.18*mix(.5,n,fd);c*=1.+fd*(.14*smoothstep(.72,.86,v-j)-.16*smoothstep(.26,.12,v-j));c=mix(c,o*.62,fd*smoothstep(.1+u*.5,.05,m+.04*n)*.85);}
  return c;}
void surf(inout vec3 c){
  bool dryk=vMk.z<0.;if(!(dryk&&!kd(1.))&&(kd(1.)||kd(2.))){vec2 p=flat2(),g=p*vec2(.45,.7);g.x+=.5*mod(floor(g.y),2.);vec2 e=abs(fract(g)-.5),w=flatW()*vec2(.45,.7)+1e-4;float fd=1.-smoothstep(.06,.3,max(w.x,w.y));
    float l=max(smoothstep(.482-w.x,.494,e.x),smoothstep(.474-w.y,.49,e.y))*fd;c*=1.-l*.34;c*=1.+(h1(floor(g)+vMk.z)-.5)*.1*fd;
    float gr=vn(vec2(p.x*2.2,p.y*.35)+vMk.z)*vn(p*.7+3.);c=mix(c,c*vec3(.72,.8,.7),smoothstep(.25,.7,gr)*.55);c=mix(c,vec3(.2,.3,.16),smoothstep(3.,-.5,vO.y)*vn(p*1.7)*.75);}
  if(kd(4.)){float b=step(.5,fract((vO.x+vO.y+vO.z)*.9));c=mix(vec3(.03,.035,.04),vec3(1.,.55,.02),b);}
  if(kd(7.)){vec2 p=vW.xz;float n=vn(p*.16)*6.+vn(p*.5)*1.6,r=sin(p.x*1.1+p.y*2.3+n);float fd=1.-smoothstep(.12,.7,max(dotW.x,dotW.z));c*=1.+(.11*r-.05*sin(p.x*3.1+p.y*5.7+n*2.))*fd*smoothstep(.75,.95,vUp);c*=.93+.14*vn(p*.09+4.)+(vn(p*9.)-.5)*.12*fd;}
  if(kd(27.)||kd(28.)){bool gd=kd(27.);float em=gd?vU.x:0.,dp=gd?vU.y:0.,pw=max(dotW.y,max(dotW.x,dotW.z));
    gRk=gd?smoothstep(.87,.76,vUp+(vn(vW.xz*.8)-.5)*.14-em*.09):1.;gWp=(v3(vW*vec3(.09,.05,.09))-.5)*3.4;
    gPw=pw;gPeb=0.;
    if(gRk<.99){vec2 p=vW.xz;vec3 r=ripples(p),s=c;float near=1.-smoothstep(.03,.12,pw),mid=1.-smoothstep(.5,1.6,pw),big=vn(p*.045+4.),pat=vn(p*.21+30.);
      gPeb=smoothstep(.5,.68,vn(p*.1+17.)+.16*(pat-.5));
      s*=.8+.26*big+.13*pat+.05*sin(p.x*.21-p.y*.33+r.z*.7);
      s*=1.+mid*(.3*r.x-.14);s*=1.+near*(.17*r.y-.085)*(.3+.7*r.x);
      s*=1.+(vn(TW2*p*19.)-.5)*.09*(1.-smoothstep(.01,.05,pw))+grain(p)*.2*(1.-smoothstep(.003,.012,pw));
      s*=1.-.13*gPeb*(.7+.6*vn(p*1.7));
      if(gPeb>.02&&pw<.12)for(int i=0;i<2;i++){vec2 q=pebble(i==0?p:p+9.,i==0?3.1:8.3);vec3 st=q.y>.82?c*vec3(1.25,1.2,1.15):dot(c,vec3(.33))*mix(vec3(.42,.47,.52),vec3(.95,.8,.66),q.y);s=mix(s,st*(.82+.22*q.x),smoothstep(.12,.4,q.x)*near);}
      c=mix(s,c,gRk);}
    if(gRk>.01){vec3 b=c;float f=vW.y*.42+gWp,id=h1(vec2(floor(f),3.)),i2=h1(vec2(floor(f)+1.,3.)),sd=smoothstep(.95,.7,vUp),fd=1.-smoothstep(.3,1.6,pw),big=v3(vW*vec3(.17,.24,.17)+5.);
      vec2 g=crag(vW);float hi=g.x*.62+g.y*.38;
      b*=.66+.6*big;b*=mix(1.,.8+.4*mix(id,i2,smoothstep(.8,1.,fract(f))),sd);
      b*=mix(1.,.42+1.15*hi,fd);
      b=mix(b,c*1.2,fd*(1.-dp)*(1.-em)*smoothstep(.55,.85,vUp)*smoothstep(.55,.25,hi)*.6);
      float live=smoothstep(-34.,-8.,vW.y)*(1.-em)*(1.-dp);
      if(pw<.06){float near=1.-smoothstep(.02,.06,pw),gt=v3(vW*13.),sp=v3(vW*5.3+3.);
        b*=1.+near*(.55*(gt-.5)+.22*(v3(vW*37.)-.5));                                          // grain
        if(pw<.008)b*=1.+(1.-smoothstep(.002,.008,pw))*(.34*(v3(mod(vW,64.)*97.)-.5)+.2*(v3(vW.zxy*61.)-.5)); // and finer, an arm's length away
        b*=1.-near*.5*smoothstep(.05,.0,abs(v3(vW*vec3(1.7,2.6,1.7)+gt*.12)-.5))*smoothstep(.4,.6,big); // hairline cracks
        b=mix(b,c*vec3(1.35,1.32,1.12),near*live*.6*smoothstep(.69,.74,sp+.1*(gt-.5)));}         // pale crusts
      b=mix(b,b*vec3(.62,.95,.5)+vec3(.0,.015,.0),smoothstep(.45,.75,big*.7+g.y*.3)*smoothstep(.3,.9,vUp)*live*.8);
      b=mix(b,vec3(.34,.15,.23)*(.5+.9*hi),smoothstep(.6,.78,v3(vW*.45+31.)+g.y*.08)*live*.45*(1.-.8*smoothstep(.03,.14,pw))); // pink crust, up close. From afar it was camouflage
      c=mix(c,b,gRk);}
  }
  else if(kd(8.)&&vMk.x>.003&&vMk.x<.005){float a=v3(vW*vec3(.16,.42,.16)),b=v3(vW*vec3(.9,1.6,.9)+7.),e=v3(vW*4.3);c*=.5+.55*a+.38*b+.2*e;c*=.93+.11*sin(vW.y*1.7+a*7.);c=mix(c,c*vec3(.62,.8,.6),smoothstep(.55,.9,b)*smoothstep(.2,.8,vUp)*.6);}
  else if(kd(8.)){vec2 p=vW.xz+vW.y*.7;float a=vn(p*1.3),b=vn(p*4.7+8.);c*=.7+.6*b*a+.15;c=mix(c,vec3(.42,.2,.36),smoothstep(.55,.8,vn(p*.8+19.))*.55*smoothstep(-.1,.7,vUp));c=mix(c,vec3(.25,.4,.16),smoothstep(.5,.85,a)*.6*smoothstep(.2,.9,vUp));}
  if(kd(6.)){c=mix(c,vec3(.2,.36,.085)*(.55+.6*vU.y),.85*(.45+.55*smoothstep(2.,20.,distance(vW,cameraPosition)))); // far blades are mostly sunlit tips
    float hue=vNo.y,pt=vNo.z,tp=vU.y;c*=mix(vec3(.62,.95,.86),vec3(1.32,1.06,.56),smoothstep(.15,.9,pt*.65+hue*.4));c*=.72+.42*h1(vec2(floor(hue*91.),3.));
    c=mix(c,vec3(.36,.24,.09)*(.6+tp),smoothstep(.72,1.,tp)*smoothstep(.62,.8,hue)*.75);c*=1.+.3*(1.-smoothstep(.03,.13,abs(vU.x-.5)))*tp;float sp=vn(vec2(vU.x*9.+hue*40.,tp*34.));c=mix(c,vec3(.62,.6,.42),smoothstep(.72,.86,sp)*.4*smoothstep(.25,.6,tp));c*=1.+.42*smoothstep(.45,.9,vNo.x)*tp;}
  if(kd(26.)){float e=abs(vU.x-.5)*2.;c*=.62+.5*vU.y+.25*e;c*=1.+.35*(1.-smoothstep(.04,.16,e));c*=.86+.28*vn(vec2(vU.x*7.+vNo.z*0.,vU.y*22.));}\n  if(kd(25.)){float q=vNo.y*4.;vec3 a=q<1.?vec3(.45,.09,.08):q<2.?vec3(.5,.24,.05):q<3.?vec3(.24,.3,.08):vec3(.42,.12,.26);c=a*(.35+1.25*vU.y)*(.8+.4*vNo.z);}
  if(kd(21.)){float gr=v3(vO*3.1+vMk.z)*v3(vO*vec3(7.,2.,7.));c=mix(c,c*vec3(.8,.87,.8),smoothstep(.28,.6,gr)*.5);float sc=smoothstep(.72,.78,v3(vO*vec3(60.,60.,5.)))*smoothstep(.5,.7,v3(vO*2.3+7.));c=mix(c,c*.72+.05,sc*.45*(1.-smoothstep(.01,.05,dotO.x+dotO.z)));}
  if(kd(22.)){float g=v3(vO*vec3(30.,6.,30.));c*=.78+.4*g;c=mix(c,vec3(.2,.27,.12),smoothstep(.55,.85,v3(vO*3.+5.))*.4*smoothstep(.2,.8,vUp));}
  if(kd(23.)){float q=1.-smoothstep(.02,.09,dotO.x+dotO.y+dotO.z);if(q>.01){vec2 e=cells(vO*vec3(13.,13.,11.));float bd=smoothstep(.02,.11,e.x);vec3 dk=c*(.3+.42*e.y)*vec3(1.,.86,.62),lt=mix(c,vec3(.8,.7,.42),.5);c=mix(c,mix(lt,dk,bd),q);}}
  if(kd(24.))c*=.88+.2*v3(vO*2.3)+.06*v3(vO*21.);
  if(kd(9.)){
    float near=1.-smoothstep(.008,.026,dotO.x+dotO.y+dotO.z);
    float z=maze(vO),h=ridge(z);
    vec3 pit=mix(c*vec3(.24,.3,.26),vec3(.05,.13,.1),.35);
    vec3 top=c*(.92+.2*vUp)*mix(vec3(1.08,.92,.86),vec3(.88,1.06,.92),smoothstep(.35,.65,v3(vO*1.6)));
    if(near>.01){
      // up close: grainy sides, a pale crest and tiny polyps down in the grooves
      top*=1.+near*.3*(v3(vO*42.)-.5);
      top=mix(top,top*1.25+.07,near*smoothstep(.75,1.,z));
      pit*=1.+near*.9*(polyp(vO*2.2)-.3);
    }
    c=mix(pit,top,h)*mix(.55,1.,smoothstep(-.35,.35,vUp));}
  // coral skin: soft patches, a fine grain that is darker in its hollows, and the little mouths
  if(kd(10.)){float px=max(dotO.x,max(dotO.y,dotO.z)),z=polyp(vO),q=1.-smoothstep(.05,.35,px*38.),m=v3(vO*2.3+1.7),g=v3(TW*vO*29.);c*=mix(1.,mix(.95,1.2,z),q)*mix(.76,1.1,smoothstep(.2,.8,m))*mix(1.,.88+.22*smoothstep(.2,.75,g),1.-smoothstep(.15,.6,px*29.));}
  // fish scales: rounded, each overlapping the one behind it, with a soft outline, a deeper shade of the fish's own color, that fades out with distance
  if(kd(11.)){
    float big=vMk.z>100.?44.:15.; // small ones on the barracudas
    vec2 p=vec2(vO.z,vO.y)*big;
    float w=big*max(dotO.z,dotO.y),q=1.-smoothstep(.12,.6,w),i=floor(p.x)+1.,y=p.y+.5*mod(i,2.);
    float d=length(vec2((i-p.x)/1.12,(fract(y)-.5)/.56)),n=floor(y);
    if(d>1.){i-=1.;y=p.y+.5*mod(i,2.);n=floor(y);d=length(vec2((i-p.x)/1.12,(fract(y)-.5)/.56));}
    float line=smoothstep(.84-w,.97,d);
    c*=mix(1.,(.86+.36*smoothstep(.1,.8,d)+.12*(h1(vec2(i,n))-.5))*(1.-.36*line),q);
  }
  // wall panels: satin paint with a breath of unevenness. The seams are real edges now (js/shell.js)
  if(kd(15.)){int lay=laidAs(15.);if(lay!=0&&abs(vNo.y)<.7)c=wallOf(c,lay,max(dotO.y,length(dotO.xz)));vec2 p=flat2();c*=.965+.05*vn(p*1.3+vMk.z)+.02*vn(p*31.);if(dryk&&abs(vNo.y)<.5&&vO.y>-.01&&vO.y<3.)c*=1.-.3*exp(-vO.y*5.)-.16*exp(-(2.98-vO.y)*6.);}
  // wood: planks on floors, long grain on everything else
  if(kd(16.)&&laidAs(16.)!=0)c=floorOf(c,laidAs(16.),vO.xz,max(dotO.x,dotO.z)+1e-4);
  else if(kd(16.)){bool fl=abs(vNo.y)>.6;float id=fl?floor(vO.x*4.6):0.,j=h1(vec2(id,3.))*3.,bd=fl?floor(vO.z*.52+j):0.;vec3 q=fl?vec3(vO.x*52.,vO.y*3.,vO.z*2.2):abs(vNo.x)>.6?vec3(vO.z*1.8,vO.y*24.,vO.x):vec3(vO.x*1.8,vO.y*24.,vO.z);q.z+=id*7.3+bd*3.1;
    float w=max(dotO.x,dotO.z),fd=1.-smoothstep(.006,.03,w),g=mix(.5,v3(q),fd),k=v3(q*vec3(.16,.25,.8)+11.),ring=.5+.5*sin((q.x*.16+k*5.)*3.1);
    c*=.78+.2*g+.16*k+.1*ring;c*=.88+.24*h1(vec2(id+3.7,bd));c=mix(c,c*vec3(1.06,.95,.84),h1(vec2(id,bd+9.))*.7);
    if(fl){vec2 e=vec2(abs(fract(vO.x*4.6)-.5),abs(fract(vO.z*.52+j)-.5)),f=dotO.xz*vec2(4.6,.52)+1e-4;c*=1.-.62*max(smoothstep(.484-f.x,.499,e.x),smoothstep(.4965-f.y,.4995,e.y))*(1.-smoothstep(.1,.5,f.x));}}
  if(kd(17.)){vec2 q=abs(vNo.y)>.6?vO.xz:abs(vNo.x)>.6?vO.zy:vO.xy;vec2 qw=abs(vNo.y)>.6?dotO.xz:abs(vNo.x)>.6?dotO.zy:dotO.xy;float fw=max(qw.x,qw.y),fd=1.-smoothstep(.0012,.0045,fw);c*=.9+.12*vn(q*7.)+.1*vn(q*vec2(150.,38.))*(1.-smoothstep(.002,.01,fw))+.13*sin(q.x*560.)*sin(q.y*560.)*fd;}
  if(kd(29.)){vec3 q=abs(vNo.y)>.6?vO.xzy:abs(vNo.x)>.6?vO.zyx:vO.xyz;q=vec3(q.x*1.6,q.y*17.,q.z*4.)+vMk.z*5.3;float n=v3(q*.45),g=v3(q*vec3(1.4,4.,1.)),r=.5+.5*sin(q.y*1.1+n*11.);c*=.8+.16*g+.16*r+.08*n;c=mix(c,c*c*1.25,.18*(1.-r));}
  if(kd(18.)){vec2 q=fract(vO.xz*7.)-.5;c*=mix(1.,.86+.3*(1.-smoothstep(.2,.3,length(q))),1.-smoothstep(.03,.2,dotO.x*7.));}
  if(kd(19.)){float md=abs(vU.x-.5),vn2=abs(fract(vU.y*7.-md*3.2)-.5);c*=.8+.32*vU.y;c=mix(c,c*1.55+.03,smoothstep(.035,.01,md)+.35*smoothstep(.12,.02,vn2)*(1.-smoothstep(.1,.5,dotU.y*7.)));}
  if(kd(20.))c*=.55+.8*v3(vO*18.)*v3(vO*5.+3.);
  if(kd(13.))c*=.7+.7*v3(vO*7.);
  if(kd(14.))c*=.85+.3*v3(vO*18.);
  if(kd(12.))c*=.72+.5*abs(sin(atan(vO.y+.02,vO.z+.45)*26.));
  // the dark edge where a floor or ceiling meets a wall, and a border laid into wooden floors
  if(dryk&&shell()&&abs(vNo.y)>.6){vec2 q=inCell();float a=1.,near=9.,f=1.;if(ringy()){near=vU.x-600.;f=dotU.x+1e-4;a=1.-(vNo.y>0.?.42:.26)*exp(-near*(vNo.y>0.?3.4:2.6));}
    else for(int d=0;d<4;d++){float s=side(d);if(s<.5)continue;float x=2.2-dot(q,dirOf(d));if(x<near){near=x;f=dot(dotO.xz,abs(dirOf(d)))+1e-4;}a*=1.-(vNo.y>0.?.42:.26)*exp(-max(x,0.)*(vNo.y>0.?3.4:2.6));}
    if(kd(16.)&&abs(vMk.y-16.)<.15)c=mix(c,c*vec3(.44,.38,.36),smoothstep(.255-f,.255,near)*smoothstep(.325+f,.325,near));c*=a;}
  if(kd(3.))c=vec3(.02,.07,.09);
}
vec3 room(){
  vec3 vd=normalize(vW-cameraPosition),px=dFdx(vW),py=dFdy(vW);vec2 ux=dFdx(vU),uy=dFdy(vU);float det=ux.x*uy.y-ux.y*uy.x;if(abs(det)<1e-12)return vec3(.4,.3,.18);
  vec3 tt=(px*uy.y-py*ux.y)/det,bb=(py*ux.x-px*uy.x)/det,n=normalize(cross(tt,bb));if(dot(n,vd)>0.)n=-n;
  vec3 d=vec3(dot(vd,tt)/dot(tt,tt),dot(vd,bb)/dot(bb,bb),-dot(vd,n)*.55);d+=vec3(1e-5);vec2 f=fract(vU),id=floor(vU)+vMk.z*7.;float r=h1(id),r2=h1(id+31.7),r3=h1(id+71.3);
  vec3 t3=(step(vec3(0.),d)-vec3(f,0.))/d;float t=min(min(t3.x,t3.y),t3.z);vec3 h=vec3(f,0.)+d*t;
  vec3 wl=r>.8?vec3(.45,.95,.95):r>.65?vec3(1.,.55,.5):vec3(1.,.7,.38),c=wl*.62;
  if(h.y>.985)c=wl*1.5;else if(h.y<.015)c=vec3(.34,.2,.11);
  else if(t==t3.z){c=wl*.8;vec2 q=h.xy;if(abs(q.x-.25-r2*.5)<.13&&abs(q.y-.66)<.12)c=mix(vec3(.1,.45,.55),vec3(.95,.35,.2),r3);if(q.y<.3&&abs(q.x-.5)<.36)c=mix(vec3(.13,.3,.38),vec3(.6,.25,.2),r2)*.8;
    if(r3>.35){float x=.25+.5*fract(r*13.)+.06*sin(uT*.35+r*40.);vec2 b=q-vec2(x,.3);if(length(b*vec2(1.,.52))<.13||length(q-vec2(x,.62))<.075)c=vec3(.07,.09,.12);}}
  c*=mix(1.15,.62,h.z);float lit=step(r2*.999,mix(.86,.8,uDay));c*=mix(.05,1.,lit);
  vec2 fr=min(f,1.-f);c*=smoothstep(0.,.05,min(fr.x,fr.y))*.6+.4;
  return mix(c,wl*.5*mix(.25,1.,lit),smoothstep(.3,1.,max(length(ux),length(uy))));
}
`;
const ground2={n:201,d:new Float32Array(201*201*2),tex:null};
ground2.half=new Uint16Array(201*201*2);ground2.tex=new T.DataTexture(ground2.half,201,201,T.RGFormat,T.HalfFloatType);ground2.tex.minFilter=ground2.tex.magFilter=T.LinearFilter;
U.uH={value:ground2.tex};U.uG={value:new T.Vector4(0,0,320,201)};
U.uFarH={value:ground2.tex};
U.uFarG={value:new T.Vector4(0,0,320,201)};
const STONEWIDE=coarse?36:76; // how wide the field of loose stones is that reaches far out
const CARPET=o=>`{${o.inv?`float big=step(1.,ia.z),iz=ia.z-big,ts=mix(${o.carpet.toFixed(1)},${STONEWIDE.toFixed(1)},big);`:`const float ts=${o.carpet.toFixed(1)};`}vec2 w=uC.xz+mod(ia.xy*ts-uC.xz+ts*.5,ts)-ts*.5;vec2 hd=texture2D(uH,((w-uG.xy)/uG.z+.5)*((uG.w-1.)/uG.w)+.5/uG.w).xy;${o.inv?'\n  // stones and shells lean with the ground, and none hang on a cliff\n  vec2 e=vec2(.7,0.),lean=vec2(texture2D(uH,((w+e.xy-uG.xy)/uG.z+.5)*((uG.w-1.)/uG.w)+.5/uG.w).x,texture2D(uH,((w+e.yx-uG.xy)/uG.z+.5)*((uG.w-1.)/uG.w)+.5/uG.w).x)-hd.x;lean/=.7;':''}
  float dm=length(w-uC.xz),ds=dm/ts,pt=gn(w*.11+7.)${o.fern?',p2=gn(w*.31+40.)':''};
  ${o.thin?'// how many of the clumps are kept this far away. The ones left are wider, so it looks equally full\n  float kp=min(1.3,1.3*pow(uThin.x/max(1.,length(vec2(dm,uThin.z))),1.15))*uThin.y,big=min(pow(1.3/kp,.62),5.);':''}
  float q=${o.inv?'(1.-hd.y)*(.04+.7*smoothstep(.5,.68,gn(w*.1+17.)+.16*(gn(w*.21+30.)-.5)))':o.fern?'hd.y*(.25+.75*p2)':'hd.y'},s=smoothstep(ia.w,ia.w+.1,q*${o.fern?'.8':'1.7'})${o.inv?'*(1.-smoothstep(0.,.1,ds-mix(mix(.28,.2,big),.39,iz)))*(1.-smoothstep(.55,.85,length(lean)))':'*(1.-smoothstep(.36,.49,ds))'}${o.thin?'*(1.-smoothstep(kp*.8,kp,fract(ia.z*61.)))':''};float an=${o.inv?'iz':'ia.z'}*47.;mat2 ro=mat2(cos(an),sin(an),-sin(an),cos(an));
  if(s<.03)transformed=vec3(0.,-400.,0.);else{ // nothing grows here: skip the rest
  float hh=${o.inv?'(.5+iz*(.45+.45*big))':o.fern?'(.5+ia.z*.8)':'(.36+ia.z*.32+smoothstep(.34,.72,pt)*(.42+ia.z*.7))*(.5+q*.65)'}*s;vec3 p=position;p.xz=ro*p.xz*${o.inv?'hh':o.fern?'hh':(o.thin?'2.6*big':'uWide')+'*(.5+.5*s)*(.75+hh*.55)'};p.y*=hh${o.thin?'*(1.05+.08*big)':''};
  ${o.inv?'vNo=vec3(0.,1.,0.);':`float y=position.y,gu=gn(w*.085-vec2(uT*.42,uT*.17)),g2=${o.thin?'.5':'gn(w*.4-vec2(uT*.9,uT*.35))'};vec2 wv=vec2(.86,.42)*(gu*1.15-.18+g2*.25)+vec2(sin(uT*1.7+an+w.x),cos(uT*1.4+an*1.3))*.1+uSurge*.55;vec2 aw=w-uC.xz;float cl=length(vec3(aw,(hd.x+.5-uC.y)*.8));wv+=normalize(aw+1e-3)*1.5*(1.-smoothstep(.3,2.1,cl));wv*=${o.fern?'.45':'1.'};
  float k=min(length(wv),1.5);vec2 dr=wv/max(k,1e-3);float a1=k*y*1.15;p.xz+=dr*hh*(1.-cos(a1))/max(k*1.15,.05);p.y=k>.05?hh*sin(a1)/(k*1.15)+(position.y<1e-4?0.:0.):p.y;vNormal=normalize(normalMatrix*normalize(vec3(ro*position.xz,0.).xzy*0.+vec3(dr.x*sin(a1),cos(a1)*1.3+.25,dr.y*sin(a1))+vec3(ro[0].x,0.,ro[0].y)*(uv.x-.5)*1.1));vNo=vec3(gu,ia.z,pt);`}
  transformed=vec3(w.x+p.x,hd.x+p.y-.03${o.inv?'+dot(lean,p.xz)':''},w.y+p.z);vO=position+ia.z*20.;}}`;
// how a crab or a lobster moves. cw on each: where it is in its walk, how big its steps are, how alarmed it is (claws up and open)
const CRAB=['attribute vec3 lg,cw;\nvec2 turn(vec2 p,vec2 c,float a){p-=c;return c+vec2(p.x*cos(a)+p.y*sin(a),p.y*cos(a)-p.x*sin(a));}\n',`{
  float sd=position.x<0.?1.:0.,idle=sin(uT*.8+ph*3.+sd*2.4);
  if(lg.x>.5&&lg.x<1.5){float a=cw.x+lg.z,st=max(0.,cw.y)*lg.y;transformed.xz+=(lg.x>1.1?vec2(0.,1.):vec2(1.,0.))*sin(a)*.036*st;transformed.y+=max(0.,cos(a))*.045*st;}
  if(lg.x>2.5&&lg.x<3.5)transformed.yz=turn(transformed.yz,lg.yz,.1+.12*max(0.,idle)+cw.z*(.42+.2*sin(uT*7.+sd)));
  if(lg.x>1.5&&lg.x<3.5){float a=.1*idle+cw.z*(.62+.08*sin(uT*2.3+sd*2.));transformed.yz=turn(transformed.yz,vec2(.095,.075),a);transformed.x+=(1.-2.*sd)*cw.z*.35*max(0.,position.z-.1);}
  // a lobster's tail curls under it when cw.y falls below 0, and its long feelers wave
  if(lg.x>3.5&&lg.x<4.5){float k=.9+.35*sin(uT*.8+ph*3.)+7.*max(0.,-cw.y),q=max(0.,-.1-position.z),h=position.y-.085,a=k*q;transformed.yz=vec2(.085-(1.-cos(a))/k+h*cos(a),position.z+q-sin(a)/k-h*sin(a));}
  if(lg.x>4.5){float q=lg.y*lg.y;transformed.x+=sin(uT*.9+ph*2.+lg.z)*.09*q;transformed.y+=sin(uT*1.27+ph+lg.z*2.)*.07*q;transformed.z+=(sin(uT*.61+lg.z)*.06-cw.z*.05+min(0.,cw.y)*-.25)*q;}
  if(lg.x<.5||lg.x>1.5)transformed.y+=sin(cw.x*2.)*.004*cw.y;
}`];
// how whales, dolphins and sharks swim. wv: where each is in its stroke, how hard it swims, how far it bends in a turn.
// uSwim: how many times smaller than the whale it is, and 0 to beat up and down or 1 to beat side to side like a shark
const WHALEBEND=`{
  vec3 b=position*uSwim.x;
  float z=b.z,u=max(0.,(2.-z)/9.),hd=max(0.,z-2.)/5.5,w=max(0.,abs(b.x)-1.7)*step(-3.,z)*step(z,5.),up=1.-uSwim.y;
  float beat=wv.y*(1.25*u*u*sin(wv.x-u*(1.4+uSwim.y*1.3))-.16*hd*sin(wv.x+.5)+.42*max(0.,-6.-z)*cos(wv.x-1.9-uSwim.y));
  b=vec3(beat*uSwim.y,beat*up,0.);
  b.y+=(w*.13+w*w*.045)*sin(wv.x*.5+.6)*(.2+.8*up);
  b.z-=w*w*.03*cos(wv.x*.5+.6)*up;
  b.x+=wv.z*(1.9*u*u+.9*hd*hd);
  transformed+=b/uSwim.x;
}`;
// a manta's wings: a slow wave that runs out to the tips and back along the wing. Each size of ray keeps its own time
const FLAP=f=>`{
  float ax=abs(position.x),w=uT*${f.toFixed(2)}+length(modelMatrix[0].xyz)*23.-ax*.62+position.z*.38,a=.052*(.72+.28*sin(uT*.23+length(modelMatrix[0].xyz)*9.));
  float dy=(sin(w)+.18)*ax*ax*a;
  transformed.y+=dy;
  transformed.x-=sign(position.x)*dy*dy*.16/max(ax,1.);
  transformed.z-=max(0.,cos(w))*ax*ax*.018;
  transformed.y+=.05*sin(w+2.6)*smoothstep(-1.6,-5.,position.z)*4.;
}`;
// Which surface kinds each sort of thing can show. Only those parts go into its effect: preparing all of them for all
// took 80 seconds on Windows. A kind that is missing here shows as plain paint, and the smoke test (kinds) complains.
const KINDS={
  build:[0,1,2,3,4,5,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,24,29], // rooms, furniture, vehicles
  land:[0,5,7,8,9,10,12,13,14,19,20,27,28],                            // sea floor, rock, coral
  plant:[0,5,8,9,10,12,13,19,24,26,28],
  kelp:[0,5,19,26],
  grass:[6],
  fern:[25],
  shells:[0,8],
  fish:[0,5,11,12,24],
  beast:[0,5,24],                                                     // crabs, whales, sharks
  octo:[0,21,24],                                                     // the octopus (shy.js)
  hide:[0,5,21,24,30,31],                                             // sea lions and manatees: 30 wet fur, 31 thick wrinkled skin
  shelled:[0,5,22,23,24],                                             // turtles and slow swimmers with a shell
  stone:[0,5],                                                        // Atlantis, drawn in game/atlantis.js
  paint:[0,5,21]                                                      // people, whose suits and faces are drawn in folk.js
};
const BUMPY=[7,8,9,10,13,14,15,16,17,18,20,22,24,27,28],ROOMY=[15,16,17,18];
function kindsOf(m,o){
  if(o.kinds)return o.kinds;
  if(o.carpet)return o.fern?'fern':o.inv?'shells':'grass';
  if(o.swim)return'fish';
  if(o.octo)return'octo';
  if(o.crab||o.whale||o.eel||o.wave||o.flap)return'beast';
  if(o.fade)return'kelp';
  if(o.sway||m.side==T.DoubleSide)return'plant';
  return o.wild?'land':'build';
}
// nothing grows or lies in the crack in the Lantern Cave's floor (js/deepcave.js)
const WAYDOWN=(([x,z],s)=>`vec2(${(x+s[0]).toFixed(2)},${(z+s[2]).toFixed(2)})`)(PLACES.list.cave.at,DEEPKIT.SHAFT[0]);
// Kelp leaves lift and curl on their own, on top of the whole plant swaying: a slow wave from the stem to the tip.
// Only within uLeaf metres of you (set by picture quality, 0 is off). It moves corners that are there already, so it adds nothing to draw
const LEAVES=`
        if(abs(mk.y-26.)<.5){
          vec3 lp=(modelMatrix*vec4(position,1.)).xyz;
          #ifdef USE_INSTANCING
          lp=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;
          #endif
          float lf=(1.-smoothstep(uLeaf*.55,uLeaf+.01,distance(lp,cameraPosition)))*uv.y*uv.y;
          float lw=ph*2.3+position.y*1.7-uv.y*2.4;
          transformed.y+=lf*(sin(uT*1.35+lw)*.14+sin(uT*2.6+lw*1.7)*.05);
          transformed+=objectNormal*lf*sin(uT*1.9+lw*1.3+(uv.x-.5)*1.6)*.07;
        }`;
/* The plates of a turtle's shell, painted for every dot, so they are sharp from any distance: golden flames that fan out from the back
   of each plate, faint growth rings, and a pale seam between two plates. The plates lie where turtle() in creatures.js shapes them.
   Only the effect for animals with a shell gets this */
// The skin of the octopus: blotches over a net of small cells, warts, freckles, and pale suckers. vO is where a dot is on the
// animal lying flat (the corners' ro), vU.x how much it is the underside (past 1: inside a sucker), vU.y how warty it is
const OCTO=[`
vec2 skinCells(vec3 p){vec3 b=floor(p-.5);vec2 f=vec2(9.);
  for(int n=0;n<8;n++){vec3 i=b+vec3(float(n&1),float((n>>1)&1),float(n>>2)),q=fract(i*vec3(.1031,.103,.0973));q+=dot(q,q.yxz+33.33);q=fract((q.xxy+q.yxx)*q.zyx);
    float d=length(i+.5+(q-.5)*.75-p);f=d<f.x?vec2(d,f.x):vec2(f.x,min(f.y,d));}
  return f;}
`,`{
  float px=max(dotO.x,max(dotO.y,dotO.z)),up=1.-min(vU.x,1.),n1=1.-smoothstep(.006,.022,px),n2=1.-smoothstep(.0015,.005,px);
  float m=.66*v3(vO*6.5+3.)+.34*v3(vO*17.)+.05*sin(uT*.55+vO.z*7.+vO.x*5.),dk=smoothstep(.47,.6,m),lt=smoothstep(.42,.3,m);
  vec2 w=skinCells(vO*30.+.5*v3(vO*25.)),s=skinCells(vO*95.);
  vec3 b=c;
  c*=mix(vec3(.98,.95,.92),vec3(.44,.29,.25),dk*.9);
  c=mix(c,b*1.3+.005,lt*.7);
  c*=mix(1.,mix(.6,1.06,smoothstep(.0,.26,w.y-w.x)),n1*(.8-.4*lt));
  c=mix(c,b*1.6+.01,smoothstep(.34,.16,w.x)*step(.62,v3(floor(vO*30.)*.7))*n1*.6);
  c*=1.-.4*smoothstep(.34,.2,s.x)*n2;
  vec3 pale=(b*.5+vec3(.72,.5,.37))*(.88+.2*v3(vO*30.));
  if(vU.x>1.01)pale*=mix(vec3(1.),vec3(.5,.3,.28),min(1.,(vU.x-1.)/1.5));
  c=mix(pale,c,up);}
`,`{float a=vU.y*(1.-smoothstep(.004,.014,max(dotO.x,max(dotO.y,dotO.z))));if(a<.01)return .0012*v3(o*60.);
  float d=skinCells(o*30.+.5*v3(o*25.)).x;return .0012*v3(o*60.)+a*(.008*smoothstep(.55,.0,d)+.011*v3(o*13.));}`,
// the eye: gold with fine rays, and a slit that always lies level
`if(!kd(24.))diffuseColor.rgb=vColor;
 if(kd(21.)){vec2 e=vU*2.-1.;float r=length(e),q=atan(e.y,e.x),w=fwidth(e.x)+.004;
  vec2 k=abs(e)-vec2(.36,.02);float sl=length(max(k,0.))+min(max(k.x,k.y),0.)-.1;
  vec3 g=mix(vec3(.9,.5,.08),vec3(.4,.15,.02),smoothstep(.25,.78,r))*(.72+.5*v3(vec3(cos(q)*9.,sin(q)*9.,r*2.5)))+vec3(.45,.27,.04)*smoothstep(.12,.02,sl);
  g=mix(g,vec3(.05,.03,.025),smoothstep(.7,.84,r));
  diffuseColor.rgb=mix(vec3(.006,.006,.01),g,smoothstep(-w,w,sl))+vec3(.9)*smoothstep(.1,.05,length(e-vec2(.24,.34)));}
`];
const CARAPACE=`{
    float r=pow(vU.y,.85),b=9.,b2=9.,id=0.,e;vec2 s=vec2(0.),k;
    for(int i=0;i<13;i++){
      float n=float(i);
      vec2 q=i<5?vec2(0.,.74-.366*n):i<9?vec2(-.45,.52-.357*(n-5.)):vec2(.45,.52-.357*(n-9.));
      float d=length((vO.xz-q)*vec2(i<5?1.12:1.,.92));
      if(d<b){b2=b;b=d;s=q;id=n;}else b2=min(b2,d);
    }
    if(r>.865){float q=vU.x*26.,f=fract(q);e=min(min(f,1.-f)*.24,(r-.865)*.9);k=vec2((f-.5)*.25,r-.86);id=40.+floor(q);}
    else{e=min((b2-b)*.5,(.865-r)*.8);k=vO.xz-s+vec2(0.,.27);}
    float px=dotO.x+dotO.z,soft=.05+px*9.,an=atan(k.x,k.y),d=length(k);
    float fl=vn(vec2(an*5.5+id*7.3,d*2.6+id*3.1))+.22*(vn(vec2(an*19.+id,d*9.))-.5),st=vn(vec2(an*26.+id*5.,d*4.));
    c=mix(vec3(.045,.018,.006),vec3(.2,.082,.018),vn(vec2(an*9.+id*2.,d*5.)));
    c=mix(c,vec3(.62,.3,.055),smoothstep(.53-soft,.53+soft,fl));
    c=mix(c,vec3(.03,.012,.005),smoothstep(.66-soft,.66+soft,st)*.75);
    c*=1.-.16*smoothstep(.35,.9,sin(e*210.))*(1.-smoothstep(.006,.02,px))*smoothstep(.16,.05,e);
    c*=1.-.5*smoothstep(.03,.008,e);
    c=mix(c,vec3(.72,.55,.25),(1.-smoothstep(.0075-px*.5,.0075+px*.5+.0008,e))*.9);
    c=mix(c,vec3(.7,.5,.2),smoothstep(.965,.985,r)*.8);
  }`;
/* Wet fur (kind 30) and a manatee's hide (31), painted for every dot, only in the effect for the list `hide`. Fur runs backward
   (along z) in strands that stick together in wet locks, and stops where the color is as dark as bare skin: flippers, nose, lids */
const HIDE=[`if(kd(30.)){
    float px=max(dotO.x,max(dotO.y,dotO.z)),n1=1.-smoothstep(.0025,.009,px),n2=1.-smoothstep(.008,.03,px),bare=smoothstep(.075,.02,dot(c,vec3(.34)));gBare=bare;
    float a=v3(vO*vec3(170.,170.,24.)),q=v3(vO*vec3(46.,46.,8.)+v3(vO*7.)*1.6+v3(vO*21.)*.9),k=1.-abs(2.*q-1.);
    c*=1.+(1.-bare)*((a-.5)*.75*n1+(k-.6)*.6*n2);
    c*=.9+.2*v3(vO*vec3(9.,9.,4.))+bare*.35*(v3(vO*60.)-.5)*n1;}
  if(kd(31.)){
    float px=max(dotO.x,max(dotO.y,dotO.z)),n1=1.-smoothstep(.003,.012,px),n2=1.-smoothstep(.001,.005,px);
    vec2 w=skinCells(vO*vec3(44.,44.,80.)+1.5*v3(vO*11.)),t=skinCells(vO*130.);float fold=abs(v3(vO*vec3(7.,7.,36.)+2.2*v3(vO*5.))-.5);
    float m=v3(vO*5.+2.),up=smoothstep(.15,.85,vNo.y),al=up*smoothstep(.42,.66,.72*v3(vO*4.2+7.)+.28*v3(vO*33.));
    c*=.9+.34*m;
    c*=mix(1.,.86+.14*smoothstep(.0,.13,fold),n1);
    c=mix(c,vec3(.13,.17,.05)*(.7+.7*v3(vO*50.)),al*.78);
    c*=mix(1.,mix(.8,1.03,smoothstep(.0,.22,w.y-w.x)),n1*.9);
    c*=1.+(smoothstep(.1,.5,t.x)-.6)*.22*n2;}
`,`if(kd(30.)){float b=gBare,q=v3(o*vec3(46.,46.,8.)+v3(o*7.)*1.6+v3(o*21.)*.9);
    return mix(.0045*(1.-abs(2.*q-1.))+.0014*v3(o*vec3(170.,170.,24.)),.0016*v3(o*40.),b);}
  if(kd(31.)){vec2 w=skinCells(o*vec3(44.,44.,80.)+1.5*v3(o*11.));
    float fd=1.-smoothstep(.004,.013,max(dotO.x,max(dotO.y,dotO.z)));
    return .01*v3(o*11.)+fd*(.0013*smoothstep(.0,.35,w.y-w.x)+.0055*smoothstep(.0,.2,abs(v3(o*vec3(7.,7.,36.)+2.2*v3(o*5.))-.5))+.001*v3(o*90.));}
  `];
const furred=f=>f.replace('float relief(','float gBare=0.;'+OCTO[0]+'float relief(').replace('if(kd(24.))c*=',HIDE[0]+'  if(kd(24.))c*=')
  .replace('if(kd(24.))return',HIDE[1]+'if(kd(24.))return').replace('if(vMk.y>6.5&&vMk.y<28.5)','if(vMk.y>6.5)').replace('if(vMk.y<26.5)st=1.;','st=1.;')
  .replace('roughnessFactor=','roughnessFactor=kd(30.)?.34:kd(31.)?.5:')
  .replace('float rm=1.-abs(dot(normal,normalize(vViewPosition)));','float rm=1.-abs(dot(normal,normalize(vViewPosition)));if(kd(30.))outgoingLight+=(diffuseColor.rgb*1.2+.012)*rm*rm*.55*mix(.2,1.,uDay);');

function wet(m,o={}){
  const kinds=kindsOf(m,o),list=KINDS[kinds];
  m.userData.kinds=kinds;
  // how far a plant sways is a number handed to the effect, so all plants can share one effect. Baked in, every plant needed its own and loading took far longer
  const uSway={value:o.sway||0},uSwim={value:new T.Vector2(o.whale||1,o.side||0)};
  // wild: plants, rocks and resources, whose glow follows uWild. Lamps and windows follow uGlow, which rises at night
  const {sway,far,wild,...rest}=o;
  rest.kinds=kinds;
  // the same goes for how big a swimmer is and which way it beats
  if(o.whale){
    rest.whale=1;
    delete rest.side
  }
  const leafy=!!o.sway&&list.includes(26);
  const key='wet'+JSON.stringify(sway?{...rest,sway:1}:rest);
  m.onBeforeCompile=s=>{
    Object.assign(s.uniforms,{uClear:U.uClear,uMurk:U.uMurk,uBeam,uTop:U.uTop,uDeep:U.uDeep,uSurge:U.uSurge,uSway,uSwim,uLeaf:U.uLeaf,uH:o.far?U.uFarH:U.uH,uG:o.far?U.uFarG:U.uG,uWide:U.uWide,uThin:U.uThin,uFine:U.uFine,uTri:U.uTri,uC:U.uC,uT:U.uT,uSun:U.uSun,uGlow:wild?U.uWild:U.uGlow,uCab:U.uCab,uRoom:U.uRoom,uHome:U.uHome,uMoods:U.uMoods,uMoodA:U.uMoodA,uMoodB:U.uMoodB,uMoodH:U.uMoodH,uSubM:U.uSubM,uSubR:U.uSubR,uDay:U.uDay,uFade:U.uFade});
    s.vertexShader=(o.sway||o.carpet?'uniform vec2 uSurge;\n':'')+(o.sway?'uniform float uSway;\n':'')+(leafy?'uniform float uLeaf;\n':'')+(o.swim?'attribute vec3 fi;\n':'')+(o.octo?'attribute vec3 ro;\n':'')+(o.crab?CRAB[0]:'')+(o.whale?'attribute vec3 wv;uniform vec2 uSwim;\n':'')+(o.eel?'uniform vec3 uC;\n':'')+(o.carpet?'attribute vec4 ia;uniform sampler2D uH;uniform vec4 uG;uniform vec3 uC,uThin;uniform float uWide;\nfloat gh(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}float gn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(gh(i),gh(i+vec2(1,0)),f.x),mix(gh(i+vec2(0,1)),gh(i+vec2(1,1)),f.x),f.y);}\n':'')+VSH+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
        vMk=vec3(mk.x,mk.y,floor(mk.z*50.+.5)/50.);vU=uv;vO=${o.octo?'ro':'position'};vNo=objectNormal;vec3 nq=objectNormal;float ph=position.x*.4;
        #ifdef USE_INSTANCING
        ph=instanceMatrix[3][0]*.3+instanceMatrix[3][2]*.2;nq=mat3(instanceMatrix)*nq;${o.swim||o.crab||o.whale?'':'vO+=vec3(ph*9.);'}
        #endif
        vUp=normalize(mat3(modelMatrix)*nq).y;`+(o.sway?`float k=position.y*position.y*uSway;transformed.x+=sin(uT*1.1+ph+position.y*.35)*k;transformed.z+=cos(uT*.8+ph)*k*.6;
        // a storm pushes everything one way at once, whichever way the plant was turned (weather.js)
        vec3 sg=vec3(uSurge.x,0.,uSurge.y);
        #ifdef USE_INSTANCING
        sg=sg*mat3(instanceMatrix)/max(.01,length(instanceMatrix[1].xyz));
        #endif
        transformed.xz+=sg.xz*k;`:'')
        +(leafy?LEAVES:'')
        +(o.swim?`{float u=clamp((.62-position.z)/1.77,0.,1.),w=max(0.,abs(position.x)-.17);transformed.x+=fi.y*(.02+.32*u*u)*sin(fi.x-u*3.9)-fi.y*.03*(1.-u)*sin(fi.x)+fi.z*u*u*.5;transformed.y+=w*sin(fi.x*.5+position.z*3.)*.9;}`:'')+(o.wave?`float wz=position.z;transformed.y+=sin(uT*5.2+modelMatrix[3][0]*.7+wz*1.25)*(.03+.075*(1.2-wz)*(1.2-wz)*.36);`:'')+(o.eel?`{vec2 eb=instanceMatrix[3].xz;float dd=length(eb-uC.xz)+max(0.,uC.y-instanceMatrix[3].y-3.)*.5,ou=smoothstep(1.8,5.2,dd+sin(eb.x*3.)*.5)*smoothstep(.02,.25,1.),yy=position.y;transformed.y=yy-(1.-ou)*.66;float bn=yy*yy*2.2;transformed.x+=(sin(uT*1.3+ph+yy*4.)*.1+.16)*bn;transformed.z+=cos(uT*.9+ph*1.7+yy*3.)*.09*bn+smoothstep(.45,.62,yy)*.05;}`:'')+(o.crab?CRAB[1]:'')+(o.whale?WHALEBEND:'')+(o.carpet?CARPET(o):'')+(o.flap?FLAP(o.flap):''))
      .replace('#include <project_vertex>',`#include <project_vertex>
        vec4 wq=vec4(transformed,1.);
        #ifdef USE_INSTANCING
        wq=instanceMatrix*wq;
        #endif
        vW=(modelMatrix*wq).xyz;`);
    s.fragmentShader=(o.sway||o.carpet?'uniform mat4 uSubM;uniform vec3 uSubR;\n':'')+FSH+s.fragmentShader.replace('#include <color_fragment>',(o.sway||o.carpet?'{vec3 q=(uSubM*vec4(vW,1.)).xyz/uSubR;if(abs(q.z)<1.&&dot(q.xy,q.xy)<1.||distance(vW.xz,'+WAYDOWN+')<2.5)discard;}\n':'')+(o.fade?'float cd=distance(vW,cameraPosition);if(cd<uFade.y&&h1(floor(gl_FragCoord.xy*.5))>smoothstep(uFade.x,uFade.y,cd))discard;\n':'')+'#include <color_fragment>\n dotO=fwidth(vO);dotW=fwidth(vW);dotU=fwidth(vU);diffuseColor.rgb=clamp(diffuseColor.rgb,0.,9.);surf(diffuseColor.rgb);diffuseColor.rgb=clamp(diffuseColor.rgb,0.,9.);')
     .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n roughnessFactor=kd(1.)?.34:kd(2.)?.38:kd(3.)?.08:kd(0.)?.5:kd(15.)?.4:kd(16.)?(abs(vMk.y-16.)<.15?.34:.2)+.12*vn(vO.xz*3.):kd(17.)?.95:kd(29.)?.46:kd(18.)?.75:kd(19.)?.42:kd(20.)?1.:kd(21.)?.2+.16*v3(vO*4.):kd(22.)?.36:kd(23.)?.55:kd(24.)?.4:kd(25.)?.7:kd(13.)?.36:kd(14.)?.22:kd(11.)?.32:kd(10.)||kd(9.)?.6:kd(7.)?.86:.95;')
     .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
      // how things change from dot to dot must be asked for out here. Inside an 'if' that a neighbouring dot skips, some cards
      // answer 0, the normal comes out broken, and far ridges get short black dashes where sand turns to rock
      vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition);
      // grass further off is lit like the ground it stands on, or every second blade shows a dark back
      if(kd(6.))normal=normalize(mix(normal,(viewMatrix*vec4(0.,1.,0.,0.)).xyz,(.5+.42*smoothstep(1.,14.,distance(vW,cameraPosition)))));
      if(vMk.y>6.5&&vMk.y<28.5){vec3 wx=dFdx(vW),wy=dFdy(vW),ox=dFdx(vO),oy=dFdy(vO);float fz=1.-smoothstep(.04,.45,(length(wx)+length(wy))*(kd(27.)?mix(.4,1.,gRk):1.));if(fz>.01){float st=max(1.,.012/max(1e-6,min(length(wx),length(wy))));if(vMk.y<26.5)st=1.;
        // the height here and a little to two sides. uTri is always 3: as a plain 3 Windows writes the whole of relief out three times
        vec3 bh=vec3(0.);
        for(int i=0;i<uTri;i++){float ax=i==1?st:0.,ay=i==2?st:0.;bh[i]=relief(vW+wx*ax+wy*ay,vO+ox*ax+oy*ay);}
        float bx=(bh.y-bh.x)/st,by=(bh.z-bh.x)/st;
        vec3 r1=cross(sy,normal),r2=cross(normal,sx);float dt=dot(sx,r1);if(abs(dt)>1e-12)normal=normalize(abs(dt)*normal-sign(dt)*fz*(bx*r1+by*r2));}}`)
     .replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\n metalnessFactor=kd(2.)?.78:kd(21.)?.12:kd(13.)?.45:kd(1.)?.05:0.;')
     .replace('#include <opaque_fragment>',`
      float dep=mix(.42,1.,smoothstep(-42.,2.,vW.y));if(kd(15.)&&abs(vMk.y-15.)>.02)outgoingLight-=reflectedLight.directSpecular;outgoingLight*=dep;
      if(kd(3.)){outgoingLight+=room()*uGlow*.95;}
      else{outgoingLight+=diffuseColor.rgb*ca(vW.xz*.2+vW.y*.06,uT*.8)*(.5+2.4*beam(vW,uT))*uSun*dep*(vMk.z<0.&&!kd(1.)?0.:1.)*(.22+.78*clamp(vUp,0.,1.))*(1.-min(vMk.x,1.));outgoingLight+=diffuseColor.rgb*vMk.x*(vMk.z<0.?.62*uCab+uRoom*1.6:uGlow)*(kd(5.)?1.7:1.);
        // light from the ceiling lamps, everywhere in your base at once. Costs nothing, and is 0 unless you are inside
        // a room can have a light of its own (js/game/paints.js)
        vec3 tone=vec3(1.);
        if(vMk.z<0.&&!kd(1.)){for(int i=0;i<uMoods;i++){vec4 a=uMoodA[i],b=uMoodB[i];vec2 d=max(a.xy-vW.xz,vW.xz-a.zw);
            if(vW.y>b.w&&vW.y<uMoodH[i])tone=mix(tone,b.rgb,smoothstep(.3,0.,max(d.x,d.y)));}
          if(uMoods>0&&vMk.x<.5)outgoingLight*=mix(vec3(1.),tone,.7);}
        if(vMk.z<0.&&!kd(1.))outgoingLight+=diffuseColor.rgb*vec3(1.15,.74,.4)*tone*uHome*(.65+.35*vUp);
        // It comes from the middle of each square, so walls and furniture have a bright and a dark side
        if(vMk.z<0.&&!kd(1.)&&uRoom>0.){vec3 wn=normalize((vec4(normal,0.)*viewMatrix).xyz);vec2 q=fract(vW.xz/5.+.5)*5.-2.5;q*=1.-smoothstep(1.2,2.5,max(abs(q.x),abs(q.y)));
          float nl=.5+.5*dot(wn,normalize(vec3(-q.x,1.5,-q.y)));outgoingLight*=mix(.8,.3,clamp(-wn.y,0.,1.));outgoingLight+=diffuseColor.rgb*tone*(vec3(1.,.93,.82)*uRoom*1.4*(.2+nl*nl/(1.+.09*dot(q,q)))+vec3(.95,.8,.62)*uRoom*.45*max(0.,-wn.y));
          if(shell()&&vNo.y>.6&&!kd(17.)){vec3 vd=normalize(vW-cameraPosition),r=reflect(vd,normalize(mix(vec3(0.,1.,0.),wn,.14)));float f=pow(1.-max(0.,-vd.y),4.);outgoingLight+=mirror(r)*tone*(.035+(ringy()?.34:.5)*f)*(kd(18.)?.35:1.)*(.8+.4*uRoom);}
          // close to a lamp pale things would turn into white glare
          float top=max(outgoingLight.r,max(outgoingLight.g,outgoingLight.b));if(vMk.x<.3&&top>.55)outgoingLight*=(.55+.42*(1.-exp((.55-top)/.42)))/top;
          // shine on metal, ceramic, paint and varnish
          bool mt=kd(2.),gz=kd(21.);if((mt||gz||kd(0.)||kd(29.))&&vMk.x<.3){vec3 vd=normalize(vW-cameraPosition),r=reflect(vd,wn);float f=pow(1.-max(0.,dot(-vd,wn)),4.),on=.45+1.3*uRoom;
            // the blue windows would turn brass and gold green
            if(mt){vec3 c=around(r,.1);c=mix(c,vec3(dot(c,vec3(.3,.5,.2))),clamp((diffuseColor.r-diffuseColor.b)*2.,0.,.85));outgoingLight=outgoingLight*.3+diffuseColor.rgb*c*tone*1.5*on;}
            else outgoingLight+=around(r,gz?.03:.16)*tone*(gz?.07+.55*f:kd(29.)?.025+.22*f:.03+.25*f)*on;}}
        if(kd(21.)){float f=pow(max(0.,1.-abs(dot(normal,normalize(vViewPosition)))),4.);outgoingLight+=vec3(.35,.8,.85)*f*.35*uDay*(vMk.z<0.?.3:1.);}
        float rm=1.-abs(dot(normal,normalize(vViewPosition)));
        if(kd(6.)||kd(25.)||kd(26.)){float bk=pow(max(0.,dot(normalize(vW-cameraPosition),normalize(vec3(.355,.5,.215)))),3.);outgoingLight+=diffuseColor.rgb*vec3(.85,1.,.4)*uDay*(.2+1.5*bk)*smoothstep(.05,1.,vU.y);if(!kd(26.))outgoingLight*=mix(mix(.42,.95,(.45+.55*smoothstep(2.,20.,distance(vW,cameraPosition)))),1.,smoothstep(0.,.42,vU.y));}
        else if(kd(24.)||kd(22.))outgoingLight+=vec3(.5,.85,.9)*rm*rm*rm*.3*mix(.2,1.,uDay);
        else if(kd(19.))outgoingLight+=diffuseColor.rgb*vec3(.75,1.,.4)*(.16+.3*rm)*mix(.45,1.,uDay);
        else if(kd(17.))outgoingLight+=diffuseColor.rgb*rm*rm*.22;
        else if(kd(9.)||kd(10.)||kd(12.))outgoingLight+=diffuseColor.rgb*(.1+.5*rm*rm)*mix(.35,1.,uDay);
        else if(kd(11.))outgoingLight+=(.5+.5*cos(6.283*(rm*1.2+vec3(0.,.33,.67))))*rm*rm*(vMk.z>100.?.1:.35)*mix(.25,1.,uDay);
        else if(kd(14.)){float g=h3(floor(vO*34.));outgoingLight+=vec3(1.,.97,.88)*step(.965,g)*(.25+uSun*2.)*(1.-smoothstep(.01,.05,dotO.x+dotO.y));}
        else if(kd(27.)&&gRk>.3&&vU.x+vU.y>.3){float n=1.-smoothstep(.1,.6,dotW.x+dotW.y);
          float ck=crack(vW+1.1*v3(vW*1.15)+.6*v3(vW*2.9)),hot=(smoothstep(.015,.003,ck)+.14*smoothstep(.1,.0,ck))*smoothstep(.22,.42,v3(vW*.45))*smoothstep(.56,.68,v3(vW*.13+3.))*smoothstep(.45,.8,vU.x)*smoothstep(.93,.7,vUp)*(.7+.3*sin(uT*.9+vW.x*.4));outgoingLight+=vec3(2.6,.62,.12)*hot*gRk*uGlow;
          if(vU.y>.3&&n>.01){vec3 q=vW*3.1,i=floor(q);float s=h3(i);if(s>.93)outgoingLight+=mix(vec3(.1,1.,.85),vec3(.45,.4,1.),fract(s*171.))*smoothstep(.3,.05,length(fract(q)-.5))*smoothstep(.45,.7,v3(vW*.2+9.))*vU.y*n*uGlow*1.5*(.6+.4*sin(uT*1.3+s*400.));}}
        else if(kd(7.)||kd(27.)){vec2 gq=vW.xz*46.;float g=h1(floor(gq));outgoingLight+=vec3(1.,.95,.8)*step(.9965,g)*smoothstep(.34,.06,length(fract(gq)-.5))*uSun*2.6*(1.-smoothstep(.004,.02,dotW.x));}}
      if(broken(outgoingLight))outgoingLight=broken(diffuseColor.rgb)?vec3(0.):diffuseColor.rgb*.3;
      // On the thin edge of a far shape the card guesses past its end, and a color can fall below zero: a black dot.
      // Some cards skip the check above, so this clamp is needed too
      outgoingLight=clamp(outgoingLight,0.,60.);
      #include <opaque_fragment>`)
     // water takes the red out of far things first, and what it hides them with is the color of the sea in that direction.
     // Out in the air (uSun is almost 0 there) it is plain haze
     .replace('#include <fog_fragment>',`
      #ifdef USE_FOG
      {vec3 v=vW-cameraPosition;float d=length(v),g=fogDensity*d*murk(vW),f=1.-exp(-g*g),wet=step(.02,uSun);
      gl_FragColor.rgb*=exp(-max(d-12.,0.)*wet*vec3(.009,.0015,.0005));
      gl_FragColor.rgb=mix(gl_FragColor.rgb,mix(fogColor,haze(fogColor,v/max(d,.01)),wet),f);}
      #endif`)
     .replace('#include <dithering_fragment>',`#include <dithering_fragment>
      // the last word on this dot: if anything above broke it, it takes the color of the water
      #ifdef USE_FOG
      if(broken(gl_FragColor.rgb))gl_FragColor=vec4(fogColor,1.);
      #endif`);
    // leave out what this thing never shows
    let f=s.fragmentShader.replace(/\bkd\((\d+)\.\)/g,(t,k)=>list.includes(+k)?t:'false');
    if(kinds=='shelled')f=f.replace('c*=.78+.4*g;',CARAPACE+'c*=.86+.26*g;');
    if(kinds=='hide')f=furred(f);
    if(o.octo){
      f=f.replace('float relief(',OCTO[0]+'float relief(').replace('c*=.88+.2*v3(vO*2.3)+.06*v3(vO*21.);',OCTO[1])
        .replace('return .0035*v3(o*18.);',OCTO[2]).replace('dotU=fwidth(vU);','dotU=fwidth(vU);'+OCTO[3])
        .replace('vec3(.5,.85,.9)*rm*rm*rm*.3*','(diffuseColor.rgb*1.1+.008)*rm*rm*.45*');
    }
    if(!list.some(k=>ROOMY.includes(k)))f=f.replaceAll('shell()&&','false&&');
    if(!list.some(k=>BUMPY.includes(k)))f=f.replace('if(vMk.y>6.5&&vMk.y<28.5)','if(false)');
    s.fragmentShader=f
  };
  m.customProgramCacheKey=()=>key;return m;
}
// the same for glass, signs and screens, which have the plain haze of three.js
function murky(m){
  const was=m.onBeforeCompile;
  m.onBeforeCompile=(s,g)=>{
    was.call(m,s,g);
    Object.assign(s.uniforms,{uClear:U.uClear,uMurk:U.uMurk});
    s.vertexShader=MURK+s.vertexShader.replace('#include <fog_vertex>',`#include <fog_vertex>
      vFogDepth*=murk(cameraPosition+mvPosition.xyz*mat3(viewMatrix));`)
  };
  m.customProgramCacheKey=()=>'murky';
  return m
}
const std=o=>new T.MeshStandardMaterial({vertexColors:true,...o});
// one field of grass, drawn from two pictures of the ground: a fine one close by, a coarse one beyond
const PASTURE_W=coarse?120:220;
const [mPasture,mPastureFar]=[0,1].map(far=>wet(std({side:T.DoubleSide,envMapIntensity:.18}),{carpet:PASTURE_W,thin:1,far}));
const mHide=wet(std({envMapIntensity:.6}),{whale:4.7,kinds:'hide'}),mHull=wet(std()),mRock=wet(std({envMapIntensity:.4}),{wild:1}),mFern=wet(std({side:T.DoubleSide,envMapIntensity:.25}),{carpet:coarse?24:38,fern:1,wild:1}),mBeast=wet(std({envMapIntensity:.6}),{kinds:'shelled'}),mWave=wet(std({envMapIntensity:.6}),{wave:1}),mCrab=wet(std({envMapIntensity:.6}),{crab:1}),mWhale=wet(std({envMapIntensity:.6}),{whale:1}),mDolphin=wet(std({envMapIntensity:.6}),{whale:4.7}),mShark=wet(std({envMapIntensity:.6}),{whale:4.3,side:1}),mEel=wet(std({envMapIntensity:.4}),{eel:1}),mShell=wet(std({envMapIntensity:.3}),{carpet:coarse?20:30,inv:1,wild:1}),mAnem=wet(std({envMapIntensity:.3}),{sway:.16,wild:1}),mKelp=wet(std({side:T.DoubleSide,envMapIntensity:.3}),{sway:.012,fade:1,wild:1}),mFarm=wet(std({side:T.DoubleSide,envMapIntensity:.3}),{sway:.004,wild:1}),mFan=wet(std({side:T.DoubleSide,envMapIntensity:.4}),{sway:.032,wild:1}),mFish=wet(std({envMapIntensity:.7}),{swim:1}),mFlap=wet(std({envMapIntensity:.5}),{flap:1.4});
const mGlass=murky(new T.MeshStandardMaterial({color:0x8fe3ee,transparent:true,opacity:.17,roughness:.04,metalness:.25,envMapIntensity:2.4,depthWrite:false,side:T.DoubleSide}));
// soft underwater reflections
{const s=new T.Scene,m=new T.Mesh(new T.SphereGeometry(50,32,20),new T.ShaderMaterial({side:T.BackSide,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 d;void main(){vec3 n=normalize(d);vec3 c=mix(vec3(.09,.42,.5),vec3(.75,1.25,1.25),smoothstep(0.,.9,n.y));c=mix(c,vec3(.42,.42,.3),smoothstep(-.05,-.5,n.y));c+=vec3(3.,2.9,2.4)*smoothstep(.93,1.,dot(n,normalize(vec3(.4,.85,.3))));gl_FragColor=vec4(c,1.);}'}));s.add(m);const g=new T.PMREMGenerator(gl);scene.environment=g.fromScene(s,.03).texture;g.dispose()}

/* ---------- Glow and final image ---------- */
const fx=(()=>{const cam2=new T.OrthographicCamera(-1,1,1,-1,0,1),q=new T.Mesh(new T.PlaneGeometry(2,2)),sc=new T.Scene;sc.add(q);q.frustumCulled=false;
  const M=(f,u)=>new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:u,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 v;'+BROKEN+'vec3 ok(vec3 c,float m){return broken(c)?vec3(0.):clamp(c,0.,m);}'+f});
  const RT=(o)=>new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,...o}),main=RT({samples:4,...(coarse?{}:{depthTexture:(()=>{const d=new T.DepthTexture(4,4);d.type=T.UnsignedIntType;return d})()})}),o1=RT({depthBuffer:false,type:T.UnsignedByteType}),o2=RT({depthBuffer:false,type:T.UnsignedByteType}),a=RT({depthBuffer:false}),b=RT({depthBuffer:false}),c=RT({depthBuffer:false}),d=RT({depthBuffer:false});
  const br=M('uniform sampler2D t;uniform vec2 px;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(float(i%2)*2.-1.,float(i/2)*2.-1.)*px;vec3 q=ok(texture2D(t,v+o).rgb,6.);c+=q*smoothstep(1.15,2.1,max(q.r,max(q.g,q.b)));}gl_FragColor=vec4(c*.25,1.);}',{t:{value:null},px:{value:new T.Vector2}});
  const bl=M('uniform sampler2D t;uniform vec2 px;void main(){vec3 c=texture2D(t,v).rgb*.227;c+=(texture2D(t,v+px*1.385).rgb+texture2D(t,v-px*1.385).rgb)*.316;c+=(texture2D(t,v+px*3.231).rgb+texture2D(t,v-px*3.231).rgb)*.0703;gl_FragColor=vec4(c,1.);}',{t:{value:null},px:{value:new T.Vector2}});
  const co=M(`uniform float look;bool fine(vec3 c){return !broken(c)&&min(c.r,min(c.g,c.b))>-.0005;}
   uniform sampler2D t,g1,g2,g3,oc;uniform vec2 sx;uniform float a,uT,ri,oa;vec3 sh(vec3 x){const float k=.62;return mix(x,k+(1.-k)*(1.-exp(-(x-k)/(1.-k))),step(k,x));}
   void main(){vec2 p=v-.5;vec2 w=vec2(sin(v.y*18.+uT*1.1),cos(v.x*16.+uT*.9))*.0009*smoothstep(.25,.7,length(p));vec3 c=texture2D(t,v+w).rgb;
    vec3 nb=ok(texture2D(t,v+w+vec2(sx.x,0.)).rgb,8.)+ok(texture2D(t,v+w-vec2(sx.x,0.)).rgb,8.)+ok(texture2D(t,v+w+vec2(0.,sx.y)).rgb,8.)+ok(texture2D(t,v+w-vec2(0.,sx.y)).rgb,8.);
    // a broken dot takes the color of the healthy dots around it, so it never shows as black
    bool bad=!fine(c);
    if(bad){
      vec4 k=vec4(0.);
      for(int i=0;i<8;i++){
        float an=float(i)*.7854;
        vec3 q=textureLod(t,v+w+vec2(cos(an),sin(an))*sx*2.,0.).rgb;
        if(fine(q))k+=vec4(min(q,vec3(8.)),1.);
      }
      c=k.rgb/max(k.a,1.);
      nb=c*4.;
    }
    c=clamp(c,0.,60.);
    if(look!=3.)c=max(c+clamp((c-nb*.25)*.42,-.09,.09),0.);if(oa>0.){float q=texture2D(oc,v+w).r;float hi=smoothstep(.9,1.6,max(c.r,max(c.g,c.b)));c*=mix(vec3(1.),mix(vec3(.05,.13,.2),vec3(1.),q),oa*(1.-hi));}c+=texture2D(g1,v).rgb*.55+texture2D(g2,v).rgb*.75;c+=texture2D(g3,v).rgb*ri;c*=1.-.34*smoothstep(.35,.85,length(p*vec2(1.,.9)));float l=dot(c,vec3(.2126,.7152,.0722));c=max(mix(vec3(l),c,1.14),0.)*vec3(.9,1.04,1.1);c=sh(c);c=mix(c*12.92,1.055*pow(max(c,1e-5),vec3(.41667))-.055,step(.0031308,c));c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/200.;if(look==4.&&bad)c=vec3(1.,0.,.8);gl_FragColor=vec4(c,1.);}`,{look:{value:0},t:{value:main.texture},g1:{value:a.texture},g2:{value:c.texture},g3:{value:d.texture},ri:{value:0},uT:U.uT,oc:{value:o1.texture},oa:{value:coarse?0:.85},sx:{value:new T.Vector2}});
  // read the depth picture in the middle of a dot (px*.25), not on the border of four, or smooth sand gets faint stripes
  const AOH='uniform sampler2D dp;uniform vec2 px,nf;uniform vec4 pr;float lz(vec2 p){float d=texture2D(dp,p+px*.25).x*2.-1.;return 2.*nf.x*nf.y/(nf.y+nf.x-d*(nf.y-nf.x));}vec3 vp(vec2 p){float z=lz(p);return vec3((p*2.-1.)*pr.xy*z,-z);}';
  const ao=M(AOH+`uniform float uT;
   // a 4 by 4 pattern: the next step averages exactly 4 by 4 dots, so nothing of it is left
   float hs(vec2 p){vec2 o=mod(floor(p),4.);return(mod(4.*o.x+8.*mod(o.y,2.)+o.y,16.)+.5)/16.;}
   void main(){vec3 P=vp(v);float z=-P.z;if(z>140.){gl_FragColor=vec4(1.);return;}vec3 a=vp(v+vec2(px.x,0.))-P,b=P-vp(v-vec2(px.x,0.)),c=vp(v+vec2(0.,px.y))-P,d=P-vp(v-vec2(0.,px.y));vec3 n=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(d.z)?c:d));
   float R=clamp(z*.09,.45,2.2),rs=R/z/pr.y*.5,o=0.,rn=hs(gl_FragCoord.xy)*6.283;rs=min(rs,.22);for(int i=0;i<14;i++){float f=(float(i)+.5)/14.,an=rn+float(i)*2.39996;vec2 q=v+vec2(cos(an)*pr.y/pr.x,sin(an))*rs*f;vec3 D=vp(q)-P;float l=length(D)+1e-4;o+=max(0.,dot(n,D)/l-.12)*smoothstep(R*1.6,R*.3,l);}
   gl_FragColor=vec4(vec3(clamp(1.-o/14.*2.7,0.,1.)),1.);}`,{dp:{value:null},px:{value:new T.Vector2},nf:{value:new T.Vector2},pr:{value:new T.Vector4},uT:U.uT}),
  ab=M(AOH+'uniform sampler2D t;void main(){float z=lz(v),w=0.,s=0.;for(int x=-2;x<2;x++)for(int y=-2;y<2;y++){vec2 p=v+(vec2(x,y)+.5)*px;float k=exp(-abs(lz(p)-z)/(.04*z+.02));s+=texture2D(t,p).r*k;w+=k;}gl_FragColor=vec4(vec3(s/max(w,1e-3)),1.);}',{t:{value:null},dp:{value:null},px:{value:new T.Vector2},nf:{value:new T.Vector2},pr:{value:new T.Vector4}});
  // beams of light: walk from the eye to whatever is there, and add up the light met on the way. A few steps with a
  // little grain are enough, because the result is blurred. Light right in front of your eyes is left out, or it whitens everything. The phone has no depth picture, so it goes 55 m through everything, but fainter
  const ry2=M(SEA+`uniform float uT,far,from;uniform vec2 nf;uniform vec4 pr;uniform mat4 cw;uniform vec3 sunC;${coarse?'':'uniform sampler2D dp;'}
   void main(){float z=far;${coarse?'':'float d=texture2D(dp,v).x*2.-1.;z=min(z,2.*nf.x*nf.y/(nf.y+nf.x-d*(nf.y-nf.x)));'}
   vec3 e=cw[3].xyz,r=mat3(cw)*vec3((v*2.-1.)*pr.xy,-1.);float k=length(r);r/=k;z=min(z*k,far);
   if(r.y>.001)z=min(z,(61.-e.y)/r.y);
   // a 4 by 4 pattern of starts, which the blur afterwards evens out completely
   vec2 o=mod(floor(gl_FragCoord.xy),4.);float g=(mod(4.*o.x+8.*mod(o.y,2.)+o.y,16.)+.5)/16.,s=0.,l=max(z-from,0.);
   for(int i=0;i<14;i++){float f=(float(i)+g)/14.,x=from+l*f*f;vec3 p=e+r*x;s+=beam(p,uT)*smoothstep(1.,16.,x)*2.*f*exp(-x*.018-(62.-p.y)*.011);}
   float a=max(dot(r,${SUND}),0.);// however many beams line up, they never add up to white
   vec3 b=sunC*max(s*l/14.-.5,0.)*(.2+.2*a*a);gl_FragColor=vec4(b*.42/(.42+dot(b,vec3(.2126,.7152,.0722))),1.);}`,{t:{value:null},dp:{value:null},uBeam,uTop:U.uTop,uDeep:U.uDeep,uT:U.uT,far:{value:coarse?55:95},from:{value:.6},nf:{value:new T.Vector2},pr:{value:new T.Vector4},cw:{value:new T.Matrix4},sunC:{value:new T.Color}}),e=RT({depthBuffer:false}),a2=RT({depthBuffer:false});co.uniforms.g3.value=e.texture;
  const pass=(m,to,src,x,y)=>{q.material=m;if(src)m.uniforms.t.value=src.texture;if(m.uniforms.px)m.uniforms.px.value.set(x,y);gl.setRenderTarget(to);gl.render(sc,cam2)};
  return{of:null/* another scene to draw instead of the sea */,ao(v){co.uniforms.oa.value=v},look(v){co.uniforms.look.value=v},get aoOn(){return co.uniforms.oa.value},size(w,h){main.setSize(w,h);const s=(r,k)=>r.setSize(Math.max(4,w/k|0),Math.max(4,h/k|0));s(a,4);s(b,4);s(c,12);s(d,12);s(e,4);s(a2,4);if(!coarse){s(o1,2);s(o2,2)}co.uniforms.sx.value.set(1/w,1/h)},samples(n){main.samples=n;main.dispose()},
   // start preparing effects without drawing: the look of one thing in the sea, then the final image steps
   warm(o){gl.setRenderTarget(main);gl.compile(o,cam,scene);gl.setRenderTarget(null)},
   // draw a few things on their own into a tiny corner. Some graphics drivers only finish preparing an effect once it is used
   touch(L,c,px){
     const up=[];
     for(const o of L){
       for(let p=o;p;p=p.parent){up.push([p,p.visible,p.frustumCulled]);p.visible=true}
       o.frustumCulled=false;
       o.layers.enable(9)
     }
     main.scissorTest=true;
     main.scissor.set(0,0,4,4);
     gl.setRenderTarget(main);
     gl.render(scene,c);
     main.scissorTest=false;
     gl.setRenderTarget(null);
     for(const o of L)o.layers.disable(9);
     for(const[p,v,f]of up.reverse()){p.visible=v;p.frustumCulled=f}
     const G=gl.getContext();
     G.readPixels(0,0,1,1,G.RGBA,G.UNSIGNED_BYTE,px) // wait for it, so the work can't pile up into one long freeze
   },
   warmEnd(){gl.setRenderTarget(main);for(const m of[br,bl,ry2,...(coarse?[]:[ao,ab])]){q.material=m;gl.compile(sc,cam2)}gl.setRenderTarget(null);q.material=co;gl.compile(sc,cam2)},
   draw(){gl.setRenderTarget(main);
     if(!this.of){THRIFT.aside();THRIFT.before()}
     gl.render(this.of||scene,cam);
     THRIFT.back();
     THRIFT.after();
     if(co.uniforms.oa.value>0){const ty=Math.tan(cam.fov*PI/360);for(const q of[ao,ab]){q.uniforms.dp.value=main.depthTexture;q.uniforms.nf.value.set(cam.near,cam.far);q.uniforms.pr.value.set(ty*cam.aspect,ty,0,0)}pass(ao,o2,null,1/o2.width,1/o2.height);pass(ab,o1,o2,1/o1.width,1/o1.height)}pass(br,a,main,1/main.width,1/main.height);for(let i=0;i<2;i++){pass(bl,b,a,(1+i)/a.width,0);pass(bl,a,b,0,(1+i)/a.height)}pass(bl,c,a,1/c.width,0);for(let i=0;i<2;i++){pass(bl,d,c,(1+i)/c.width,0);pass(bl,c,d,0,(1+i)/c.height)}
     let ri=0;
     if(!SURFACE.air&&!UNDER.deep&&!BELOW.deep&&cam.position.y<61){
       const u=ry2.uniforms,ty=Math.tan(cam.fov*PI/360);
       u.dp.value=main.depthTexture;
       u.nf.value.set(cam.near,cam.far);
       u.pr.value.set(ty*cam.aspect,ty,0,0);
       u.cw.value.copy(cam.matrixWorld);
       u.from.value=D.dry||D.in?5:.6;
       sunbeams(u.sunC.value);
       pass(ry2,b);
       pass(bl,a2,b,1/b.width,0);
       pass(bl,e,a2,0,1/b.height);
       ri=(coarse?.6:1)*(D.on||ride?1:.5)*Math.min(1,(61-cam.position.y)/4) // they come in softly as you dive
     }
     co.uniforms.ri.value=ri;pass(co,null)}}})();

const REACH=36,JOY=26,col=c=>new T.Color(c);
const dot=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.25,'rgba(255,255,255,.45)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return new T.CanvasTexture(c)})();
const mHalo=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{uT:U.uT,map:{value:dot},g:U.uGlow,px:{value:1},uRoom:U.uRoom},
  vertexShader:'attribute vec3 color;attribute float size;varying vec3 vC;varying float vF;uniform float px,uRoom,uT;void main(){vC=color;/* below 0: a light that breathes */if(size<0.)vC*=.4+.6*pow(.5+.5*sin(uT*1.5+position.x*.4+position.z*.3),2.);vec4 p=modelViewMatrix*vec4(position,1.);vF=exp(-p.z*p.z*.00006);/* small indoors, or the walls cut the glow into hard wedges */gl_PointSize=min(abs(size)*px/-p.z,260.)*(uRoom>0.?.4:1.);gl_Position=projectionMatrix*p;/* judged from a hand closer, so what the light sits on doesn\'t cut it */vec4 q=projectionMatrix*vec4(p.xyz*(1.-min(.3,min(abs(size)*.4,.3)/length(p.xyz))),1.);gl_Position.z=q.z/q.w*gl_Position.w;}',
  fragmentShader:'uniform sampler2D map;uniform float g;varying vec3 vC;varying float vF;void main(){float a=texture2D(map,gl_PointCoord).a;/* fades out, or a ring shows in dark water */a*=smoothstep(0.,.35,a);gl_FragColor=vec4(vC*a*vF*min(g*.8,1.1),1.);}'});
// the same soft light, for things that grow or lie on the sea floor
const mHaloWild=mHalo.clone();
mHaloWild.uniforms={uT:U.uT,map:mHalo.uniforms.map,g:U.uWild,px:mHalo.uniforms.px,uRoom:U.uRoom};
function haloGeo(l){const g=new T.BufferGeometry(),c=[];l.forEach(a=>{const k=col(a[3]);c.push(k.r,k.g,k.b)});g.setAttribute('position',new T.Float32BufferAttribute(l.flatMap(a=>a.slice(0,3)),3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setAttribute('size',new T.Float32BufferAttribute(l.map(a=>a[4]),1));return g}
const signTex={};
// a sign with `paint(x,W,H)` is a picture of its own, W by H points
function paintedSign(s){
  let e=signTex[s.paint.name];
  if(!e){
    const c=document.createElement('canvas'),p=()=>s.paint(c.getContext('2d'),s.W,s.H);
    c.width=s.W;
    c.height=s.H;
    p();
    const t=new T.CanvasTexture(c);
    t.colorSpace=T.SRGBColorSpace;
    t.anisotropy=4;
    e=signTex[s.paint.name]=murky(new T.MeshBasicMaterial({map:t,transparent:true}));
    if(document.fonts)document.fonts.load('700 46px Saira').then(()=>{p();t.needsUpdate=true}).catch(()=>{})
  }
  const m=new T.Mesh(new T.PlaneGeometry(s.w,s.w*s.H/s.W),e);
  m.applyMatrix4(s.m);
  return m
}
function signMesh(s){if(s.paint)return paintedSign(s);const key=s.t+s.c+s.bg;let e=signTex[key];if(!e){const c=document.createElement('canvas');c.height=96;const x=c.getContext('2d'),f='700 62px Saira,"Arial Narrow",Arial,sans-serif';x.font=f;c.width=Math.ceil(x.measureText(s.t).width+56);const p=()=>{x.fillStyle=s.bg;x.beginPath();x.roundRect?x.roundRect(0,0,c.width,96,18):x.rect(0,0,c.width,96);x.fill();x.fillStyle=s.c;x.font=f;x.textBaseline='middle';x.textAlign='center';x.fillText(s.t,c.width/2,51)};p();const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;e=signTex[key]={m:murky(new T.MeshBasicMaterial({map:t,transparent:true})),a:96/c.width};if(document.fonts)document.fonts.load(f).then(()=>{p();t.needsUpdate=true}).catch(()=>{})}
  const m=new T.Mesh(new T.PlaneGeometry(s.w,s.w*e.a),e.m);m.applyMatrix4(s.m);return m}
const bakeKit=k=>({a:k.geo(),b:k.B.p.length?k.geo(k.B):null,g:k.glass(),h:k.lamps.length?haloGeo(k.lamps):null,s:k.signs});
const far=[];
function build(B,shadow=true){const g=new T.Group(),a=new T.Mesh(B.a,mHull);a.castShadow=a.receiveShadow=shadow;g.add(a);if(B.b){const f=new T.Mesh(B.b,mHull);f.castShadow=f.receiveShadow=shadow;f.userData.fine=1;g.add(f)}if(B.h)g.add(new T.Points(B.h,mHalo));B.s.forEach(s=>g.add(signMesh(s)));if(B.g){const m=new T.Mesh(B.g,mGlass);m.renderOrder=2;g.add(m)}return g}
const BK={},VK={};
for(const id in TYPES){const t=TYPES[id];let k=new Kit;t.mk(k);const B=BK[id]=bakeKit(k);if(t.kelp){k=new Kit;t.kelp(k);B.k=k.geo()}B.d=(t.dyn||[]).map(d=>{const k=new Kit;d.mk(k);return{B:bakeKit(k),d}})}
for(const id in VEH){const k=new Kit;VEH[id](k);VK[id]=bakeKit(k)}
function model(id){const g=build(BK[id]),an=[];if(BK[id].k){const m=new T.Mesh(BK[id].k,mFarm);m.receiveShadow=true;g.add(m)}BK[id].d.forEach(({B,d})=>{const m=build(B);m.position.set(...d.at);d.an(m,0);g.add(m);an.push([m,d.an])});g.userData.an=an;g.userData.ph=R()*50;return g}
const vehicle=id=>build(VK[id]);
