/* ---------- Colonists: how their bodies are painted, put together and moved ----------
   The shapes come from js/people.js. FOLK.made(w) builds one step a frame, FOLK.rig(w) gives a body, FOLK.wear puts the diving gear on or off,
   FOLK.pose(c,dt,clock) moves it. A new pose is one more branch in pose(). Each body has a detailed and a far version. */
const FOLK=(()=>{
const {HIP,AT,ARM,SH,HEAD,EYE,LINE,POLE,lids,BONES}=PEOPLE,f3=v=>v.toFixed(4);

/* ---- paint: sharp lines worked out from the place on the body as it was modelled (vO) ----
   Surface kinds only used here: 40 suit, 41 face, 42 a lock of hair, 43 eye, 44 rubber, 45 fin, 46 a head of hair, 47 beard */
const PAINT=`
uniform vec3 uSuit,uTrim,uSkin,uHair,uIris,uLip;uniform vec4 uFace;uniform vec4 uMood;uniform float uDry;uniform vec4 uPole;uniform vec3 uLid;uniform float uCut;uniform vec4 uEye,uMouth;varying float vMo;
float gCloth,gSkin,gGloss,gW,gH,gSew,gTeeth;varying vec3 vHT;
float aa(float d){float w=fwidth(d)+1e-5;return smoothstep(w,-w,d);}           // 1 inside, with a clean edge
float seam(float d,float t){float w=fwidth(d)+1e-5;return smoothstep(t+w,t-w,abs(d))*min(1.,t*2.5/w);}
vec2 armUV(vec3 p){vec2 d=vec2(abs(p.x)-${f3(SH[0])},${f3(SH[1])}-p.y);return vec2(d.x*${f3(Math.sin(ARM))}+d.y*${f3(Math.cos(ARM))},d.x*${f3(Math.cos(ARM))}-d.y*${f3(Math.sin(ARM))});}
float hairline0(float f){f=abs(f)*57.29578;float r=${f3(LINE[0][1])};${LINE.slice(1).map((q,i)=>`r=f>${f3(LINE[i][0])}?mix(${f3(LINE[i][1])},${f3(q[1])},clamp((f-${f3(LINE[i][0])})/${f3(q[0]-LINE[i][0])},0.,1.)):r;`).join('')}return r;}
uniform float uBare;float hairline(float f){float q=clamp((76.-abs(f)*57.29578)/28.,0.,1.);return hairline0(f)+38.*uBare*q*q*(3.-2.*q);}
// the same with a distance in metres. gW is the size of a dot on the screen, so it also holds where two parts meet
float ed(float d){return smoothstep(gW,-gW,d);}
float lineTo(vec2 p,vec2 a,vec2 b){vec2 n=normalize(vec2(b.y-a.y,a.x-b.x));return dot(p-a,n);}
// two pieces sewn together along d=0: a groove, a soft roll beside it, and a row of stitches on each side. l runs along the seam
void sew(inout vec3 c,float d,float l){
  float q=1.-smoothstep(.0007,.0028,gW),g=exp(-d*d/.0000011),x=abs(d)-.0042;
  gH+=.0006*exp(-x*x/.000009)-.0011*g;
  c*=1.-.6*gSew*smoothstep(.0011+gW,.0004,abs(d))*min(1.,.002/max(gW,.0006));
  float st=smoothstep(.0008,.0003,abs(x))*smoothstep(.16,.26,abs(fract(l*170.)-.5))*q;c=mix(c,c*(1.+.5*gSew)+.03*gSew,st*.7);gH+=.0004*st;
}
// a cord along the edge
void cord(inout vec3 c,vec3 k,float d,float r){float x=clamp(1.-d*d/(r*r),0.,1.);c=mix(c,k*(.72+.36*x),ed(abs(d)-r));gH+=r*.75*sqrt(x);c*=1.-.35*exp(-pow((abs(d)-r-.0012)/.0014,2.));}
void ribs(inout vec3 c,float a,float l,float n){float w=.5+.5*cos(l*n),q=1.-smoothstep(.1,.45,gW*n*.32);c*=mix(1.,.55+.6*w,a*q);gH+=a*q*w*.0011;}
void suit(inout vec3 c){
  vec3 p=vO;float e=abs(p.x),y=p.y,z=p.z;vec2 a=armUV(p);float u=a.x,v=a.y;bool arm=u>-.03&&v>-.075&&y>-.1;
  vec3 dk=vec3(.024,.039,.049),pale=vec3(.7,.75,.72),trim=uTrim*.8,main=uSuit;float g=0.;c=main;
  bool bib=uCut<.5,band=abs(uCut-1.)<.5,caps=abs(uCut-2.)<.5,vest=uCut>2.5;
  if(arm){
    if(caps){float q1=u-.15-.6*max(0.,-v);c=mix(c,trim,ed(q1));if(abs(q1)<.02)cord(c,dk,q1,.0022);}
    if(band){float q1=abs(abs(u-.135)-.013)-.0075;c=mix(c,trim,ed(q1));if(abs(q1)<.01)sew(c,q1,z+v);}
    if(vest)c=mix(c,trim,ed(u-.012));
    float in1=v+.012+.012*sin(u*9.)+.8*max(0.,.07-u);                                       // a dark strip runs inside the arm
    c=mix(c,dk*1.15,ed(in1));if(u>.03)sew(c,in1,u);
    // a rubber pad over the shoulder, and one on the elbow
    float pd=(length(vec2((u-.026)/.062,z/.034))-1.)*.036;
    if(v>-.02){c=mix(c,dk*1.5,ed(pd));float i=ed(pd+.0055);ribs(c,i,u,560.);gH+=.0022*smoothstep(.002,-.004,pd);g=.35*i;cord(c,trim,pd,.0021);}
    float el=(length(vec2((u-.262)/.056,(z+.052)/.04))-1.)*.042;c=mix(c,dk*1.6,ed(el));ribs(c,ed(el+.005),u,480.);gH+=.0016*smoothstep(.002,-.004,el);g=max(g,.35*ed(el));if(z<.01)sew(c,el,u+z);
    float b1=abs(u-.392)-.007;c=mix(c,trim,ed(b1));c=mix(c,trim,ed(abs(u-.41)-.003));sew(c,b1,z);
    if(u>.434){c=dk*1.25;g=.4;ribs(c,1.,u,700.);}
  }else if(y>-.695){
    float side=e-.098-.03*cos((y-.13)*9.)-.35*abs(z);                      // dark ribbed panels at the sides, following the waist
    float yk=.4-.24*max(0.,.075-e)-y;if(z<0.)yk=.405-y;                   // the bib: its point sits in the middle
    float ra=z>0.?lineTo(vec2(e,y),vec2(.06,.53),vec2(.106,.39)):lineTo(vec2(e,y),vec2(.06,.53),vec2(.103,.4)); // sleeves run up to the collar
    if(y>-.08){float d=max(-side,max(y-.43,-.05-y+.5*max(0.,.1-e)));c=mix(c,dk*1.2,ed(d));ribs(c,ed(d+.004),y,620.);sew(c,d,y);}
    if(y>.05){
      if(bib)c=mix(c,trim,ed(max(yk,-ra)));
      if(caps){c=mix(c,trim,ed(ra));if(ra<0.&&ra>-.3)cord(c,dk,abs(ra)+max(0.,.4-y)*4.,.0022);}
      if(band){float q1=abs(abs(y-.355)-.013)-.0075;c=mix(c,trim,ed(q1));if(abs(q1)<.01)sew(c,q1,e);}
      if(y>.405-.24*max(0.,.075-e)&&y<.525)sew(c,ra,y);
      if(bib&&ra>0.)cord(c,dk,yk,.0024);
      if(z>0.&&y<.4){float pr=e-.062-.03*(y-.05)-.02*sin((y-.05)*9.);sew(c,pr,y);}                              // a seam down each side of the chest
    }
    if(y<.0){ // legs
      float lx=e-.088,t=smoothstep(.0,-.12,y),inn=lx+.026+.02*t;
      c=mix(c,dk*1.2,ed(inn)*step(y,-.03));if(y<-.03)sew(c,inn,y);
      float st=max(abs(z+.004)-.0065,-lx);if(y<-.05){c=mix(c,trim,ed(st));if(lx>0.)sew(c,abs(z+.004)-.0065,y);}
      float kn=(length(vec2(lx/.05,(y+.457)/.068))-1.)*.055;
      if(z>0.){c=mix(c,dk*1.5,ed(kn));float i=ed(kn+.009);ribs(c,i,y,276.);g=max(g,.35*ed(kn));gH+=.0016*smoothstep(.002,-.005,kn);sew(c,kn,y+lx);}
      if(z>.01){vec2 k=abs(vec2(lx-.014,y+.215))-vec2(.03,.041);float pk=length(max(k,0.))+min(max(k.x,k.y),0.)-.005;                 // a pocket with a flap
        gH+=.0014*smoothstep(.0015,-.0015,pk);sew(c,pk+.003,lx+y);float f=max(pk,-(y+.196+.006*cos(lx*70.)));gH+=.0014*smoothstep(.001,-.001,f);c*=1.-.3*exp(-pow((y+.1985+.006*cos(lx*70.))/.0016,2.))*ed(pk);
        c=mix(c,trim,ed(length(vec2(lx-.014,y+.187))-.0042));}
    }
    if(vest&&y>.058){ // a padded vest: rows of soft tubes, with a seam between them
      float vb=max(e-.165,y-.527),l=abs(fract((y-.06)/.056)-.5)*.056;if(vb<0.){c=mix(trim,trim*.8,smoothstep(.02,.028,l));sew(c,.028-l,p.x+z);g=max(g,.22);}
      cord(c,dk,y-.0625,.004);
    }
    // zip with a covering strip on each side
    if(z>0.&&y>.055&&y<.527){c=mix(c,dk,ed(e-.0125));sew(c,e-.0125,y);float t=step(.5,fract(y*190.+step(0.,p.x)*.5));c=mix(c,vec3(.42,.46,.47)*(.5+.65*t),ed(e-.0034));gH+=ed(e-.0034)*(.0008+.0006*t);g=max(g,.6*ed(e-.0034));}
    // a badge on the chest: a wave under a rising sun
    if(z>0.&&p.x>.02){vec2 b=vec2(p.x-.078,y-.345)/.0195;float r=length(b)-1.;if(r<.4){vec3 q=mix(vec3(.02,.12,.17),trim,aa(max(length(b-vec2(0.,.1))-.42,-b.y+.0)));
        q=mix(q,vec3(.1,.55,.6),aa(b.y+.12-.12*sin(b.x*7.)));q=mix(q,vec3(.02,.12,.17),aa(abs(b.y+.45-.1*sin(b.x*7.+1.))-.07));c=mix(c,trim,aa(r-.2));c=mix(c,q,aa(r));gH+=.0011*smoothstep(.24,.14,r);}}
    // the same badge big on the back, just its ring and wave
    if(z<0.){vec2 b=vec2(p.x,y-.27)/.05;float r=length(b)-1.;if(r<.2)c=mix(c,trim,max(aa(abs(r+.08)-.08),aa(max(abs(b.y+.1-.16*sin(b.x*6.))-.1,r+.1))));if(y>.06&&y<.2)sew(c,p.x,y);}
    float bl=abs(y-.036)-.0135;c=mix(c,dk*.9,ed(bl));g=max(g,.4*ed(bl));gH+=.0016*smoothstep(.001,-.001,bl);
    if(y>.5){float k=.527-y;c=mix(c,dk*1.2,ed(k));sew(c,k,p.x+z);ribs(c,ed(max(k+.004,abs(y-.54)-.01)),y,900.);cord(c,trim,y-.556,.0026);}
  }else{ // boots
    c=dk*1.35;g=.5;float so=y+.903;c=mix(c,pale,ed(so));gH+=.0012*smoothstep(.001,-.001,so);cord(c,trim,y+.7285,.0045);
    float sp=abs(y+.79+.35*z)-.012;c=mix(c,dk*.8,ed(sp));gH+=.0016*smoothstep(.001,-.001,sp);
    float toe=.105-z+.25*max(0.,y+.89);if(y>-.9){c=mix(c,dk*2.,ed(toe));sew(c,toe,p.x);}
    if(y<-.915)ribs(c,1.,z,300.);
  }
  float q=1.-smoothstep(.00035,.0009,gW),n=vn(p.xy*21.+p.z*13.);
  c*=.92+.14*n;c*=1.+q*(1.-g)*.09*sin(p.y*2300.)*sin((p.x+p.z)*2300.);
  gCloth=1.-g;gGloss=g;
}
// height of the cloth: folds where it bends, and soft creases
float folds(vec3 p){
  vec2 a=armUV(p);float w=p.y>-.1?smoothstep(-.02,.07,a.x)*smoothstep(-.085,-.05,a.y):0.,m=.25+exp(-pow((a.x-.262)/.055,2.))+.9*exp(-pow((a.x-.06)/.05,2.))+.5*exp(-pow((a.x-.42)/.03,2.)),n=0.;
  float m2=.16+.9*exp(-pow((p.y+.455)/.07,2.))*smoothstep(.03,.01,p.z)+.9*exp(-pow((p.y+.03)/.06,2.))+.8*exp(-pow((p.y-.12)/.07,2.))+.8*exp(-pow((p.y+.67)/.035,2.));
  if(w>0.)n=w*v3(vec3(a.x*62.+p.z*26.,a.y*17.,p.z*15.));
  if(w<1.)n+=(1.-w)*v3(vec3(p.x*17.,p.y*58.+abs(p.x)*22.,p.z*15.));
  m=mix(m2,m,w);
  if(p.y<-.695||p.y>.52)m=0.;
  n=1.-abs(2.*n-1.);return n*n*.0036*min(m,1.)+.0012*v3(p*31.)*step(-.695,p.y);
}
// the edges of the eyelids, as in LID in people.js
float lidT(float a){return .52-.6*a*a+.11*a-uLid.x*(1.-min(1.,a*a));}
float lidB(float a){return -.44+.5*a*a+.05*a+uLid.y*(1.-min(1.,a*a));}
float blob(vec2 p,vec2 c,vec2 r){p=(p-c)/r;return exp(-dot(p,p));}
${REAL.PAINT}
void face(inout vec3 c){
  vec3 ao=c,p=vO;float e=abs(p.x),y=p.y-.76,z=p.z,front=smoothstep(.0,.05,z);vec2 q=vec2(e,y);c=uSkin;gSkin=1.;
  // blood under the skin: cheeks, nose, ears and chin are warmer, the brow and jaw are not
  float ck=blob(q,vec2(.046,-.018),vec2(.021,.018))*front,ns=blob(q,vec2(0.,-.024),vec2(.014,.012))*step(.082,z);
  vec3 warm=c*vec3(1.2,.72,.66);
  c=mix(c,warm,clamp(ck*(uReal>0.?.26:.62)+ns*(uReal>0.?.34:.5)+.25*blob(q,vec2(0.,-.09),vec2(.018,.012))*front+smoothstep(.08,.088,e)*.65*step(z,.02),0.,1.));
  c=mix(c,c*vec3(.93,.97,.95),smoothstep(-.045,-.1,y)*.6);
  c*=.965+.07*v3(p*34.);
  // round the eye: a deeper tone in the crease, a pink edge, and lashes
  float a=(e-uEye.x)/uEye.w,b=(p.y-uEye.y)/uEye.w,t=b-lidT(a),u=lidB(a)-b,in1=smoothstep(1.12,.9,abs(a));
  if(z>.03&&abs(a)<1.7&&abs(b)<1.9){
    c=mix(c,c*vec3(.78,.62,.58),in1*smoothstep(.62,.25,t)*step(0.,t)*.5);
    c=mix(c,c*vec3(.6,.45,.42),in1*smoothstep(.09,.0,abs(t-.36))*.55);
    c=mix(c,c*vec3(.86,.7,.68),in1*smoothstep(.5,.0,u)*step(0.,u)*.5);
    c=mix(c,vec3(.62,.27,.22)*(.35+.65*uSkin.r),in1*smoothstep(.07,.0,u)*step(-.1,u)*.6);
    c=mix(c,vec3(.02,.012,.01),smoothstep(.115+.05*a,.03+.05*a,t)*smoothstep(-.09,-.05,t)*smoothstep(1.12,.95,a)*smoothstep(-.85,-.55,a)*uLid.z);
    c=mix(c,vec3(.5,.2,.17)*(.3+.7*uSkin.r),smoothstep(-.03,-.09,t)*smoothstep(-.03,-.09,u));   // inside the lids
  }
  if(uFace.x>.5){vec2 g=p.xy*330.,i=floor(g);float r1=h1(i),r2=h1(i+31.);c=mix(c,c*vec3(.74,.53,.43),step(.72,r1)*smoothstep(.12+.2*r2,.06,length(fract(g)-.5-.5*(vec2(r2,h1(i+77.))-.5)))*.7*max(ck,ns*.8+.6*blob(q,vec2(0.,-.012),vec2(.05,.014))*step(.05,z)));}
  if(z>.045&&y<-.02){ // the mouth, on the lips modelled in people.js
    float w=(uMouth.y+.0047*uFace.z),my=uMouth.x+uFace.z*8.5*e*e,f=sqrt(clamp(1.-e*e/(w*w),0.,1.)),op=0.,d=y-my,up=.0074*uMouth.w*f*(1.-.2*exp(-e*e/.000014)),lo=.0092*uMouth.w*f;
    float lp=smoothstep(uReal>0.?.0018:.0011,uReal>0.?-.0014:-.0004,d>0.?d-up:-d-lo-op)*step(e,w);
    vec3 l=uLip*(d>0.?.84:1.06);l*=.93+.14*vn(vec2(p.x*1100.,y*90.));
    c=mix(c,l,lp*(uFace.y>.5?.75:uFace.w<0.?.55:.86));gGloss=lp*.6;
    float ln=smoothstep(.0011,.0002,abs(d))*smoothstep(w+.0015,w-.001,e);c=mix(c,vec3(.13,.035,.03),ln*.8);
    // inside the mouth, when it is open: dark, with the upper teeth
    float in2=smoothstep(.0011,.0006,d)*smoothstep(-.0015,-.0009,d)*step(e,w-.001)*smoothstep(.06,.2,uMood.w);
    c=mix(c,mix(vec3(.10,.02,.02),vec3(.8,.77,.7)*(1.-.25*smoothstep(.006,.016,e)),smoothstep(my-.0068,my-.0056,vMo-.76)*smoothstep(.2,.45,uMood.w)*smoothstep(.0165,.0075,e)),in2);gSkin*=1.-in2;gGloss*=1.-in2;gTeeth=in2;
    c*=1.-.16*blob(q,vec2(0.,uMouth.x-.018),vec2(.013,.0045));
    float nl=e-.0195-.4*(-.022-y);c*=1.-.1*exp(-nl*nl/.000009)*smoothstep(-.05,-.04,y)*step(y,-.024)*uFace.z;
    c=mix(c,vec3(.1,.035,.03),.7*smoothstep(1.25,.75,length(vec2((e-.0062)/.0036,(y-uMouth.z-.12*(e-.006))/.0021))));
  }
  ao=mix(ao,vec3(.45),gTeeth);
  if(uReal>0.)lived(c,q,front,ao);
  vec3 h=normalize(p-vec3(${HEAD.map(f3)}));float f=atan(h.x,h.z),el=asin(clamp(h.y,-1.,1.))*57.29578;
  // short hairs where the hair begins
  if(e<.0845||y>.03){float t=el-hairline(f)+(vn(vec2(f*95.,el*.35))-.5)*5.;float k=smoothstep(-1.,5.,t)*abs(uFace.w)*step(0.,uFace.w);c=mix(c,uHair*.5,k);gSkin*=1.-k;}
  if(uFace.y>.3){ // stubble under the beard
    float b=(uReal>0.?.6*smoothstep(-17.,-30.,el+7.*abs(f)):smoothstep(-6.,-15.,el))*smoothstep(1.45,1.2,abs(f))*smoothstep(-66.,-52.,el);b*=smoothstep(.75,1.2,length(vec2(e/.03,(y+.0545)/.0125)));
    b*=uFace.y<.5?.55+.45*step(.45,h1(floor(p.xy*vec2(1300.,900.)))):1.;
    c=mix(c,mix(c,uHair,.5)*.62,b*(uFace.y<.5?.42:.75));gSkin*=1.-.5*b;}
  c*=1.-(uReal>0.?.16:.3)*smoothstep(.672,.64,p.y)*smoothstep(.06,.03,z)*smoothstep(-.075,.0,z);
  if(p.y<.625&&uReal<=0.)c*=mix(.62,1.,smoothstep(.585,.625,p.y));
}
void eye(inout vec3 c){
  float sd=vO.x<0.?-1.:1.;vec3 n=normalize(vO-vec3(sd*uEye.x,uEye.yz));
  vec3 g=normalize(vec3(uMood.y+sd*.045,uMood.z,1.));float a=acos(clamp(dot(n,g),-1.,1.)),w=fwidth(a)+1e-4;
  vec3 t=normalize(cross(g,vec3(0.,1.,0.)));float an=atan(dot(n-g,cross(t,g)),dot(n-g,t));
  vec3 wh=vec3(.86,.84,.81);wh=mix(wh,vec3(.78,.5,.44),.45*smoothstep(.55,1.,abs(n.x)));
  float st=vn(vec2(an*9.,a*4.))*.6+vn(vec2(an*23.,2.))*.4;vec3 ir=uIris*(.55+1.1*st)*(1.+1.3*smoothstep(.0,-.4,n.y-g.y));
  ir=mix(ir,uIris*.1,smoothstep(.38,.52,a));c=mix(wh,ir,smoothstep(.53+w,.51-w,a));c=mix(c,vec3(.006),smoothstep(.235+w,.225-w,a));
  // the lids are modelled. The painted one behind them only comes down to blink
  float x=n.x*sd,bl=uMood.x,top=mix(1.2,lidB(x)+.02,smoothstep(.55,1.,bl)),dt=top-n.y;
  c*=mix(.34,1.,smoothstep(-.04,.36,min(lidT(x),top)-n.y));c*=mix(.72,1.,smoothstep(-.02,.14,n.y-lidB(x)));    // the lid's shade
  gGloss=1.;float lid=aa(dt);
  c=mix(c,vec3(.02,.012,.01),smoothstep(.12,.03,dt)*(1.-lid));
  vec3 sk=uSkin*vec3(.9,.72,.67);
  c=mix(c,sk,lid);if(lid>.5){gGloss=0.;gSkin=1.;}
}
// height of the strands. On a head of hair they fan out from uPole; a beard falls straight down; a lock has its own way (vU)
float strands(vec3 p,vec2 u){
  if(kd(42.))return .5*vn(vec2(u.x*26.+vMk.z*31.,u.y*3.))+.5*vn(vec2(u.x*70.+vMk.z*7.,u.y*5.));
  if(uPole.w>.5&&kd(46.))return .62*v3(p*210.)+.38*v3(p*420.+3.);
  vec3 d=p-vec3(${HEAD.map(f3)});
  if(kd(47.)){float a=atan(d.x,d.z+.05)+.04*sin(p.y*60.+d.x*40.);return .5*v3(vec3(a*42.,p.y*9.,1.))+.5*v3(vec3(a*110.,p.y*13.,5.));}
  d=normalize(d);vec3 X=normalize(vec3(1.,0.,0.)-uPole.xyz*uPole.x);float c1=dot(d,uPole.xyz);d-=uPole.xyz*c1;
  vec2 q=vec2(dot(d,X),dot(d,cross(uPole.xyz,X)));q/=max(length(q),.02);
  return .5*v3(vec3(q*30.,c1*2.2))+.5*v3(vec3(q*82.,c1*3.));
}
void hair(inout vec3 c){
  float s=strands(vO,vU),fz=1.-smoothstep(.0012,.006,length(fwidth(vO)));
  float root=kd(42.)?mix(.62,1.1,smoothstep(0.,.5,vU.y)):1.,v=v3(vO*31.);
  c=uHair*mix(1.,.4+1.2*s,fz)*(.82+.36*v)*root;
  if(uReal>.6&&!kd(47.)){vec3 d=vO-vec3(0.,.765,-.01);float t=vn(vec2(s*13.,2.5+d.y*9.));c=mix(c,vec3(.36,.35,.33)*(.6+.8*s),uReal*smoothstep(.42,.7,t)*mix(.25,.8,smoothstep(.055,-.03,d.y)*smoothstep(-.09,.0,d.z)));}
  c=mix(c,uHair*1.35+.012,.35*smoothstep(.55,.9,v3(vO*17.+4.)));   // some of it lighter, from the sun
}
// knitted and woven things: beanie, kerchief, scarf
void knit(inout vec3 c){float a=sin(atan(vO.x,vO.z)*150.),b=sin(vO.y*1700.+a);gH+=.0002*a*b;c*=(.93+.07*a*b)*(.9+.2*v3(vO*34.));}
void rubber(inout vec3 c){
  vec3 p=vO;if(dot(c,vec3(1.))>2.9){ // gloves
    vec2 a=armUV(p);float u=a.x-.5,z=p.z+.008,back=step(0.,a.y+.002);c=vec3(.03,.046,.056);
    // a padded back in the suit's colour, ribs over the knuckles, and grippy palms
    vec2 k=abs(vec2(u-.041,z))-vec2(.019,.017);float pd=length(max(k,0.))+min(max(k.x,k.y),0.)-.009;
    if(a.y>.004){c=mix(c,uSuit*.85,ed(pd));gH+=.0018*smoothstep(.0015,-.0015,pd);c*=1.-.5*exp(-pow(pd/.0011,2.));ribs(c,ed(pd+.005),z,900.);}
    float kn=min(abs(u-.0815),min(abs(u-.103),abs(u-.121)));c*=1.-.4*back*exp(-pow(kn/.0011,2.));gH-=back*.0007*exp(-pow(kn/.0013,2.));
    c=mix(c,vec3(.075,.1,.11),(1.-back)*.8);gH+=(1.-back)*.0004*sin(p.y*1100.)*sin(p.z*1100.);c*=.88+.24*v3(p*90.);
    if(u<.012){ribs(c,1.,u,800.);}
  }else c*=.86+.26*v3(p*70.);
  gGloss=.45;
}
void fin(inout vec3 c){float u=(vO.z-.11)/.44,x=abs(vO.x)-.093-.02*u;c=mix(uSuit,uTrim,aa(.72+.9*abs(x)-u));c=mix(c,vec3(.03,.05,.06),aa(u-.2-.6*abs(x)));
  c*=1.-.4*smoothstep(.3,.12,abs(fract(x*46.+.5)-.5))*step(.2,u);c*=.9+.15*v3(vO*40.);gGloss=.6;}
`;
/* ---- the face moves: smile, brows, lids and jaw push the corners of the shape about before the joints do. The paint goes along by itself ----
   Places are as they were modelled. Numbers for the mouth match head() in people.js */
const BEND=`
uniform vec4 uFeel,uFace,uMood,uEye,uMouth;uniform vec3 uLid;
float bl2(vec2 p,vec2 c,vec2 r){p=(p-c)/r;return exp(-dot(p,p));}
vec3 feel(vec3 p){
  if(p.y<.58||p.z<-.03||p.y>.88)return p;
  float e=abs(p.x),s=p.x<0.?-1.:1.,y=p.y-.76,front=smoothstep(-.02,.045,p.z);vec2 q=vec2(e,y);vec3 d=vec3(0.);
  float k=uFeel.x,co=bl2(q,vec2(uMouth.y+.0035,uMouth.x+.005),vec2(.013,.0115)),ch=bl2(q,vec2(.044,-.019),vec2(.019,.015));
  d+=vec3(s*.0036,.0052,-.0022)*co*k+vec3(s*.0012,.0034,.0026)*ch*k;
  d.y-=.0012*k*bl2(q,vec2(0.,uMouth.x-.0005),vec2(.012,.01));
  // brows
  float ey=uEye.y-.775,up=smoothstep(.02,.045,y-ey)*smoothstep(.115,.06,y),inn=bl2(q,vec2(.016,.044+ey),vec2(.016,.014));
  d.y+=.0062*uFeel.y*up*(.8+.2*s*sin(uFeel.y*3.));d+=vec3(-s*.0024,-.0042,.0008)*uFeel.z*inn;
  // lids follow the eye, close to blink, and narrow with a smile
  float a=(e-uEye.x)/uEye.w,b=(p.y-uEye.y)/uEye.w,lt=.52-.6*a*a+.11*a-uLid.x*(1.-min(1.,a*a)),lb=-.44+.5*a*a+.05*a+uLid.y*(1.-min(1.,a*a)),gap=max(0.,lt-lb),wide=smoothstep(1.12,.85,abs(a));
  if(p.z>.05){
    float w1=smoothstep(.62,.05,b-lt)*smoothstep(-.4,-.12,b-lt)*wide,w2=smoothstep(.5,.05,lb-b)*smoothstep(-.3,-.1,lb-b)*wide;
    float down=clamp(uMood.x*.92+uFeel.w*.45+max(0.,-uMood.z)*.9-max(0.,uFeel.y)*.1,-.12,.95)*gap,rise=clamp(max(0.,k)*.13+uMood.x*.06,0.,.2)*gap;
    float b2=b-down*w1+rise*w2;d.y+=(b2-b)*uEye.w;d.z+=(sqrt(max(.05,1.22-min(1.,a*a)-b2*b2))-sqrt(max(.05,1.22-min(1.,a*a)-b*b)))*uEye.w*(w1+w2)*.9;
  }
  // the jaw: the lips part along the line of the mouth, everything below goes down with it
  float W=(uMouth.y+.0047*uFace.z),t=y-(uMouth.x+uFace.z*8.5*e*e),o=uMood.w;
  float cut=smoothstep(.0008,-.0012,t),soft=smoothstep(.012,-.03,t),j=mix(cut*sqrt(clamp(1.-e*e/(W*W),0.,1.))*.75+soft*.25,soft*.25,smoothstep(W-.003,W+.001,e))*smoothstep(.085,.04,e)*smoothstep(-.2,-.115,y);
  d.y-=o*.0165*j;d.z-=o*.004*j;d.y+=o*.0016*smoothstep(-.0005,.0015,t)*bl2(q,vec2(0.,uMouth.x+.0045),vec2(.02,.008));d.x-=s*o*.0025*co;
  return p+d*front;
}`;
const VIEW=`vec3 vV=normalize(vViewPosition);float fr=1.-clamp(dot(normal,vV),0.,1.);vec3 Lk=normalize((viewMatrix*vec4(.3,.9,.35,0.)).xyz);float wr=dot(normal,Lk);`;
// where the strands meet, and whether it curls
const pole=w=>{const[f,l]=POLE[w.style].map(v=>v*PI/180);return new T.Vector4(Math.sin(f)*Math.cos(l),Math.sin(l),Math.cos(f)*Math.cos(l),/afro|curls/.test(w.style)?1:0)};
const look=w=>{
  const c=n=>new T.Color(n),m=wet(std(),{kinds:'paint'}),base=m.onBeforeCompile;
  const u={uSuit:{value:c(w.suit)},uTrim:{value:c(w.trim)},uSkin:{value:c(w.skin)},uHair:{value:c(w.hair)},uIris:{value:c(w.iris)},uLip:{value:c(w.lip)},
    uEye:{value:new T.Vector4(...PEOPLE.eyeOf(w))},uMouth:{value:new T.Vector4(...PEOPLE.mouthOf(w))},uReal:{value:w.real?.35+.65*(w.age||0):0},uBare:{value:w.thin||0},uFem:{value:w.fem||0},
    uFace:{value:new T.Vector4(w.freckles||0,w.beard||w.shadow||0,w.smile*PEOPLE.REST,/bald|scarf/.test(w.style)?0:1)},uMood:{value:new T.Vector4(0,0,0,0)},uFeel:{value:new T.Vector4(0,0,0,0)},uDry:{value:0},uPole:{value:pole(w)},uCut:{value:w.cut||0},uLid:{value:new T.Vector3(...lids(w),w.bust?1:.6)}}; // uMood: blink, look x, look y, mouth open
  m.onBeforeCompile=s=>{
    base(s);
    Object.assign(s.uniforms,u);
    // indoors is a switch here, not a second copy of the shape
    s.vertexShader='uniform float uDry;varying vec3 vHT;varying float vMo;\n'+BEND+'\n'+s.vertexShader.replace('#include <skinning_vertex>','if(abs(mk.y-2.)>.5&&abs(mk.y-48.)>.5)transformed=feel(transformed);\nvMo=transformed.y;\n#include <skinning_vertex>').replace('vU=uv;vO=position;','if(uDry>.5)vMk.z=-1.-abs(vMk.z);vHT=normalMatrix*(color*2.-1.);vU=uv;vO=position;');
    s.fragmentShader=s.fragmentShader.replace('void main() {',PAINT+'\nvoid main() {\n gCloth=0.;gSkin=0.;gGloss=0.;gH=0.;gSew=1.;gTeeth=0.;gW=.62*length(fwidth(vO));')
      .replace('surf(diffuseColor.rgb);','surf(diffuseColor.rgb);\n if(kd(40.)){if(uCut>3.5)office(diffuseColor.rgb);else suit(diffuseColor.rgb);}else if(kd(49.))bare(diffuseColor.rgb);else if(kd(50.))silk(diffuseColor.rgb);else if(kd(41.))face(diffuseColor.rgb);else if(kd(42.)||kd(46.)||kd(47.))hair(diffuseColor.rgb);else if(kd(43.))eye(diffuseColor.rgb);else if(kd(48.))knit(diffuseColor.rgb);else if(kd(44.))rubber(diffuseColor.rgb);else if(kd(45.))fin(diffuseColor.rgb);')
      .replace('#include <metalnessmap_fragment>',`#include <metalnessmap_fragment>
        if(vMk.y>39.)roughnessFactor=kd(43.)?mix(.5,.06,gGloss):kd(41.)||kd(49.)?mix(.8,.47+.1*v3(vO*60.)-.2*gGloss,gSkin):kd(42.)||kd(46.)||kd(47.)?.5:mix(.82,.42,gGloss);`)
      .replace('// grass further off',`if(gTeeth>0.)normal=normalize(mix(normal,normalize(vViewPosition),gTeeth));   // the skin is stretched there, so its own direction jumps
      if(kd(40.)||kd(44.)||kd(48.)||kd(49.)||kd(50.)||kd(41.)&&uReal>0.){float fz=1.-smoothstep(.0014,.0055,gW);if(fz>.01){float bx=dFdx(gH),by=dFdy(gH),m=.8*gW;bx=clamp(bx,-m,m);by=clamp(by,-m,m);
          vec3 r1=cross(sy,normal),r2=cross(normal,sx);float dt=dot(sx,r1);normal=normalize(abs(dt)*normal-sign(dt)*fz*(bx*r1+by*r2));}}
      if(kd(40.)&&gCloth>.5){float fz=1.-smoothstep(.002,.014,length(dFdx(vO))+length(dFdy(vO)));if(fz>.01){vec3 ox=dFdx(vO),oy=dFdy(vO);float st=max(1.,.0016/max(1e-6,min(length(ox),length(oy))));
          vec3 bh=vec3(0.);for(int i=0;i<uTri;i++)bh[i]=folds(vO+(i==1?ox*st:i==2?oy*st:vec3(0.)));float bx=(bh.y-bh.x)/st,by=(bh.z-bh.x)/st;
          vec3 r1=cross(sy,normal),r2=cross(normal,sx);float dt=dot(sx,r1);normal=normalize(abs(dt)*normal-sign(dt)*fz*(bx*r1+by*r2));}}
      if(kd(42.)||kd(46.)||kd(47.)){float fz=1.-smoothstep(.0012,.006,length(fwidth(vO)));if(fz>.01){vec3 ox=dFdx(vO),oy=dFdy(vO);vec2 ux=dFdx(vU),uy=dFdy(vU);
          vec3 bh=vec3(0.);for(int i=0;i<uTri;i++){float ax=i==1?1.:0.,ay=i==2?1.:0.;bh[i]=strands(vO+ox*ax+oy*ay,vU+ux*ax+uy*ay);}
          float A=uPole.w>.5?.0011:.0007,bx=(bh.y-bh.x)*A,by=(bh.z-bh.x)*A;
          vec3 r1=cross(sy,normal),r2=cross(normal,sx);float dt=dot(sx,r1);normal=normalize(abs(dt)*normal-sign(dt)*fz*(bx*r1+by*r2));}}
      // grass further off`)
      .replace('float rm=1.-abs(dot(normal,normalize(vViewPosition)));',`float rm=1.-abs(dot(normal,normalize(vViewPosition)));
        if(vMk.y>39.){${VIEW}float day=mix(.35,1.,uDay),amb=uDry>.5?.55:day;
          if(gSkin>.0){ // light that goes into the skin and comes out red, and a soft edge
            outgoingLight+=diffuseColor.rgb*vec3(1.,.36,.24)*gSkin*(.2*smoothstep(-.55,.25,wr)*smoothstep(.75,.1,wr)+.16*fr*fr)*amb;
            if(uDry<.5)outgoingLight+=diffuseColor.rgb*vec3(1.,.82,.62)*gSkin*.5*clamp(.55+.45*normal.z,0.,1.);} // the lamp inside the helmet
          if(kd(43.)&&gGloss>.5){vec3 h=normalize(vV+normalize((viewMatrix*vec4(.35,.75,.3,0.)).xyz+vec3(0.,0.,.9)));outgoingLight+=vec3(1.)*smoothstep(uReal>0.?.985:.972,uReal>0.?.992:.985,dot(normal,h))*.95*amb+vec3(.5,.8,.85)*smoothstep(.975,.99,dot(normal,normalize(vV+vec3(-.45,-.35,.4))))*.22*amb;}
          if(kd(42.)||kd(46.)||kd(47.)){vec3 tg=normalize(vHT),h=normalize(vV+Lk);float sh=(strands(vO,vU)-.5)*.5,th=dot(normalize(tg+normal*sh),h);
            float sp=pow(sqrt(max(0.,1.-th*th)),55.)*smoothstep(-.2,.4,wr);outgoingLight+=(uHair*1.6+.05)*sp*.75*amb+diffuseColor.rgb*fr*fr*.5*amb;}
          if(gCloth>.5&&kd(40.))outgoingLight+=diffuseColor.rgb*fr*fr*fr*.4*amb;
          else if(uDry<.5)outgoingLight+=vec3(.4,.85,.9)*fr*fr*fr*.12*day;}`)
  };
  m.customProgramCacheKey=()=>'folk';
  m.userData.u=u;
  return m
};
const looks={};
const mVisor=new T.MeshStandardMaterial({color:0xcff6fb,transparent:true,opacity:.1,roughness:.03,metalness:.1,envMapIntensity:2.2,depthWrite:false});
mVisor.onBeforeCompile=s=>{
  s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`float vf=1.-abs(dot(normalize(normal),normalize(vViewPosition)));diffuseColor.a=.03+.5*vf*vf*vf;\n#include <opaque_fragment>`)
};
// one of each look, for loading.js to prepare before the menu
function spare(g){
  const n=g.attributes.position.count,q=g.clone();
  q.setAttribute('skinIndex',new T.Uint16BufferAttribute(new Uint16Array(n*4),4));
  q.setAttribute('skinWeight',new T.Float32BufferAttribute(Float32Array.from({length:n*4},(_,i)=>i%4?0:1),4));
  const m=new T.SkinnedMesh(q,looks.wren=looks.wren||look(PEOPLE.WHO[0])),b=new T.Bone;
  m.receiveShadow=true;
  m.add(b);
  m.bind(new T.Skeleton([b]));
  return[m,new T.Mesh(g,mVisor)]
}

/* ---- building: one step at a time with a rest in between, so meeting them never holds up the game ----
   True when there is something to show. The far version comes first, the detailed one when it is needed. */
const geos={},FAR=()=>coarse?6:level>2?5:7.5;
let last=0;
function build(w,far){
  const n=far?1:0,Q=geos[w.id]=geos[w.id]||{};
  if(Q[n])return true;
  if(CAST.SUITED.has(w.id)&&Q.cast==null){ // ready-made, unless the files can't be had
    const got=CAST.get(w.id);
    if(!got)return false;
    Q.cast=got>0;
    if(Q.cast)Q.on={on:CAST.depth(w.id),dome:CAST.dome(w.id)}
  }
  const t=performance.now();
  if(t-last<12)return false;
  if(Q.cast){
    Q[n]=PEOPLE.gearOnly({...w,...Q.on},far);
    last=performance.now();
    return true
  }
  const L=Q.L&&Q.of==n?Q.L:(Q.of=n,Q.i=0,Q.go=null,Q.L=PEOPLE.parts(w,far));
  if(Q.go){if(Q.go.next().done)Q.go=null}
  else if(Q.i<L.length){
    const s=L[Q.i++]();
    if(s&&s.next&&!s.next().done)Q.go=s
  }
  else{Q[n]=PEOPLE.finish(w,far);Q.L=null}
  last=performance.now();
  return !!Q[n]
}
const made=w=>build(w,true);
const ready=w=>build(w,true)&&build(w,false); // both versions, for whoever is about to arrive
const BALL=new T.Sphere(new T.Vector3(0,0,0),1.35);
function rig(w){
  const Q=geos[w.id],g=new T.Group,mat=looks[w.id]=looks[w.id]||look(w),j={},rest={},L=[],own=Q.cast&&CAST.place(w.id),spot=i=>own&&own.P[BONES[i][0]]||BONES[i][2];
  g.rotation.order='YXZ';
  g.scale.setScalar(w.size);
  for(const[i,[n,up]]of BONES.entries()){
    const b=j[n]=new T.Bone,at=spot(i),o=up<0?[0,0,0]:spot(up),e=n[n.length-1]=='L'?1:-1;
    b.rotation.order='YXZ';
    b.position.set(at[0]-o[0],at[1]-o[1],at[2]-o[2]);
    // the arms were modelled held out: turn them down so that no turn at all means straight down
    if(/^(elbow|hand|grip)/.test(n))b.position.set(0,-Math.hypot(at[0]-o[0],at[1]-o[1]),0);
    if(/^arm/.test(n))b.rotation.z=ARM*e;
    rest[n]=b.position.clone();
    (up<0?g:L[up]).add(b);
    L.push(b)
  }
  g.updateMatrixWorld(true);
  const sk=new T.Skeleton(L),id=new T.Matrix4;
  const mesh=geo=>{const m=new T.SkinnedMesh(geo,mat);m.receiveShadow=true;m.boundingSphere=BALL;g.add(m);m.updateMatrixWorld(true);m.bind(sk,m.matrixWorld);return m};
  const skin=own&&CAST.dress(w);
  if(skin)g.add(skin.g);
  const body=skin?skin.body:mesh(Q[1].body),gear=mesh(Q[1].gear),visor=new T.Mesh(Q[1].glass,mVisor);
  // the gear is made for a body from js/people.js: each piece moves along with its joint
  if(own)gear.bind(new T.Skeleton(L,BONES.map(b=>new T.Matrix4().makeTranslation(-b[2][0],-b[2][1],-b[2][2]))),id);
  visor.renderOrder=2;
  visor.position.set(0,-.16,0);
  j.chest.add(visor);
  // a slightly bigger head, closer to the shoulders, reads better from across a room
  if(!own)j.head.position.y-=w.fem?.042:w.real?.073:.044;
  if(!own){j.head.position.z+=.004;j.head.scale.setScalar(w.real?1.03:1.13)}
  const tool=NEEDS.model();
  tool.scale.setScalar(.75);
  tool.position.set(-.012,-.062,.075);
  tool.rotation.x=PI/2;
  tool.visible=false;
  tool.traverse(o=>{o.castShadow=false});
  j.handR.add(tool);
  const[bowl,mug]=dishes();
  bowl.visible=mug.visible=false;
  j.handL.add(bowl);
  j.handR.add(mug);
  g.visible=false;
  scene.add(g);
  // dumbbells, made the first time they are needed
  let bells=null;
  const lift=on=>{
    if(on&&!bells)bells=['L','R'].map(e=>{
      const m=bell();
      j['hand'+e].add(m);
      return m
    });
    if(bells)for(const m of bells)m.visible=on
  };
  // the suitcase they came with
  let trunk=null;
  const pack=(on,i)=>{
    if(on&&!trunk)j.handL.add(trunk=suitcase(i));
    if(trunk)trunk.visible=on
  };
  return{lift,pack,g,j,rest,body,skin,at:own?own.at:AT,gear,visor,tool,bowl,mug,w,Q,u:mat.userData.u,wet:true,far:1,a:{},look:[0,0],blink:1+R()*4,mood:0}
}
const trunks=[];
function suitcase(i){
  i%=3;
  if(!trunks[i]){
    const k=new Kit;
    BELLKIT.suitcase(k,i);
    trunks[i]=k.geo()
  }
  return new T.Mesh(trunks[i],mHull)
}
// a bowl of greens for meals and a mug for a drink
let dishGeo=null;
let bellGeo=null;
function bell(){
  if(!bellGeo){
    const k=new Kit;
    k.indoor=true;
    k.cy(.014,.014,.16,0,0,0,'#a9b6ba',0,10,PI/2,0,0,2);
    for(const s of[-1,1])k.cy(.055,.055,.06,0,0,s*.085,'#c65f3f',0,8,PI/2);
    bellGeo=k.geo()
  }
  const m=new T.Mesh(bellGeo,mHull);
  m.position.set(-.012,-.075,.02);
  return m
}
function dishes(){
  if(!dishGeo){
    const k=new Kit,m=new Kit;
    k.indoor=m.indoor=true;
    k.la([[0,0],[.04,0],[.044,.01],[.072,.042],[.078,.064],[.072,.064],[.063,.042],[0,.026]],0,0,0,'#e9efe9',0,28);
    for(let i=0;i<9;i++)k.sp(.019,Math.sin(i*2.4)*.042*(i%3)/2,.053,Math.cos(i*2.4)*.042*(i%3)/2,i%3?'#8fc24c':'#d9402f',0,1.2,.7,1,10);
    m.la([[0,0],[.032,0],[.036,.008],[.036,.09],[.031,.09],[.031,.012],[0,.012]],0,-.045,0,'#ff9b7d',0,24);
    m.to(.024,.006,.045,0,0,'#ff9b7d',0,0);
    dishGeo=[k.geo(),m.geo()]
  }
  const[a,b]=dishGeo.map(g=>new T.Mesh(g,mHull));
  a.position.set(-.024,-.062,.004);
  b.position.set(.05,-.072,.026);
  return[a,b]
}
// whatever the hand does, the bowl stays level. The mug tips up at the mouth
const lev=new T.Quaternion,tip=new T.Quaternion,eul=new T.Euler(0,0,0,'YXZ');
function level3(o,yaw,x){
  o.parent.getWorldQuaternion(lev).invert();
  o.quaternion.copy(lev).multiply(tip.setFromEuler(eul.set(x,yaw,0)))
}
function wear(r,wet){
  if(r.wet==wet)return;
  r.wet=wet;
  r.gear.visible=r.visor.visible=wet;
  r.u.uDry.value=wet?0:1;
  if(r.skin)r.skin.dry.value=wet?0:1
}
// the detailed shape up close, the simple one further off
function detail(r,d){
  let f=d>FAR()+(r.far?-.5:.5)?1:0;
  if(!r.Q[0]&&(d>FAR()+7||!build(r.w,false)))f=1;
  if(f==r.far)return;
  r.far=f;
  if(!r.skin)r.body.geometry=r.Q[f].body;
  r.gear.geometry=r.Q[f].gear;
  r.visor.geometry=r.Q[f].glass
}

/* ---- moving ----
   Angles for each pose, L and R: a arm forward(-) and back, o arm out, w arm turned in, e elbow, p hand, r hand turned over, g grip, l leg, s leg out, k knee, f foot.
   lean and up are the whole body, bx by bz the chest, hx hy hz the head. */
const zero=()=>({aL:.05,aR:.05,oL:.13,oR:.13,wL:.25,wR:.25,eL:-.24,eR:-.24,pL:0,pR:0,rL:0,rR:0,gL:.1,gR:.1,lL:0,lR:0,sL:.035,sR:.035,kL:.03,kR:.03,fL:0,fR:0,lean:0,up:HIP,bx:0,by:0,bz:0,hx:0,hy:0,hz:0,tilt:0});
const wob=(t,a,b=0)=>Math.sin(t*a+b)*.6+Math.sin(t*a*1.73+b*2.1)*.4;
const face=new T.Vector3;
function pose(c,dt,clock){
  const r=c.r,t=clock+c.i*7.7,q=zero(),go=clamp((c.speed||0)/(c.out?2:1),0,1),p=c.pose,d=c.p.distanceTo(cam.position);
  const br=Math.sin(t*1.55);                                                     // breathing
  let quick=6;
  r.hip=r.side=r.hop=0;
  detail(r,d);
  if(p=='swim'){
    const w=r.kick=(r.kick||c.i)+dt*(2.6+go*4.4),f=Math.sin(w),k=mix(.16,.34,go),up=Math.sin(t*1.5);
    q.lean=mix(.22,1.3,go);
    // the kick starts at the hip and runs down: knee, foot and fin each follow a little later
    q.lL=f*k-.06;q.lR=-f*k-.06;
    q.kL=.16+k*(.5+.7*Math.sin(w-1.3));q.kR=.16+k*(.5-.7*Math.sin(w-1.3));
    q.fL=1.02+k*.6*Math.sin(w-2.1);q.fR=1.02-k*.6*Math.sin(w-2.1);
    // a slow wave runs down the whole body, as in a dolphin, and they roll with it
    const n=w*.5,m=Math.sin(n);
    q.bz=f*.05*go+.05*Math.sin(t*.8)*(1-go);q.by=f*.12*go+.12*Math.sin(t*.55)*(1-go);q.bx=mix(-.05+.05*up,-.3+.13*Math.sin(n+.9),go);
    q.lL+=.1*Math.sin(n-.6)*go;q.lR+=.1*Math.sin(n-.6)*go;
    // treading water the hands scull; under way the arms trail
    q.aL=mix(-.55+.16*up,.2,go);q.aR=mix(-.55-.16*up,.2,go);
    q.oL=mix(.62+.2*Math.sin(t*1.9),.16+.03*up,go);q.oR=mix(.62+.2*Math.sin(t*1.9+.5),.16-.03*up,go);
    q.wL=mix(.35+.3*Math.sin(t*1.9+1.2),.1,go);q.wR=mix(.35+.3*Math.sin(t*1.9+1.7),.1,go);
    q.eL=q.eR=mix(-.8,-.2,go);
    q.pL=q.pR=mix(.25*Math.sin(t*1.9+2),0,go);
    q.gL=q.gR=.05;
    q.lean+=.07*m*go+.05*Math.sin(t*.9)*(1-go);
    q.hx=-q.lean*.5-.1*Math.sin(n+1.6)*go;
    q.tilt=clamp(-(r.turn||0)*.42,-.6,.6)*go+.1*Math.sin(n*.5)*go+.05*Math.sin(t*.7)*(1-go);
    r.hop=.05*Math.sin(t*1.1)*(1-go)
  }else if(p=='walk'&&go>.05){
    // one leg swings through with a bent knee while the other carries: heel first, then off the toes
    const w=(c.stride||0)*3.9,f=Math.sin(w),g=Math.cos(w),leg=s=>{
      const a=w+(s>0?0:PI),x=Math.sin(a),v=Math.cos(a);
      return[-(.44*x+.06)*go,(.1+.74*Math.pow(Math.max(0,Math.cos(a+.45)),1.5)+.16*Math.max(0,-v)*Math.max(0,x))*go,(-.22*Math.max(0,x)*Math.max(0,x)+.3*Math.max(0,-Math.sin(a+.35))*Math.max(0,v+.55))*go]
    };
    [q.lL,q.kL,q.fL]=leg(1);[q.lR,q.kR,q.fR]=leg(-1);
    const m=FEEL.way(c);
    q.aL=(.38*m.swing*f+.05)*go;q.aR=(-.38*m.swing*f+.05)*go;
    q.eL=-.28-.3*m.swing*Math.max(0,-Math.sin(w-.35));q.eR=-.28-.3*m.swing*Math.max(0,Math.sin(w-.35));
    q.oL=.1+.03*g;q.oR=.1-.03*g;q.wL=q.wR=.3;q.pL=.12*Math.sin(w-.7);q.pR=-q.pL;
    // the hips turn with the leg and drop on the free side, the shoulders go the other way, and the head stays level
    r.hip=-f*.1*m.sway*go;q.tilt=-g*.045*m.sway*go;r.side=g*.02*m.sway*go;
    q.by=(f*.2)*go;q.bz=g*.055*m.sway*go;q.hz=-(q.tilt+q.bz)*.8;q.hy=-(q.by+r.hip)*.85;
    q.lean=.02+m.lean;q.bx=.02+m.slouch+.018*m.bounce*Math.cos(w*2+.6);q.hx=-q.lean-q.bx*.7+.022*m.bounce*Math.cos(w*2-.5);
    q.up=.7;r.hop=.011*m.bounce*Math.cos(w*2+PI)*go;
    quick=16
  }else if(p=='desk'){
    q.aL=-.8+.1*wob(t,2.1);q.aR=-.88+.14*wob(t,2.7,1);q.wL=q.wR=.35;
    q.eL=-.75-.1*wob(t,1.7);q.eR=-.7-.15*wob(t,2.7);q.pL=.2+.15*wob(t,3.1);q.pR=.2+.2*wob(t,3.7,2);q.gL=.35+.25*wob(t,4);q.gR=.35+.25*wob(t,4.4,1);
    q.lean=.05;q.hx=.24+.06*wob(t,.7);q.hy=.16*wob(t,.45);q.kL=.09
  }else if(p=='bed'){ // tending plants, bent a little forward
    q.aL=-.95+.15*wob(t,1.6);q.aR=-1.02+.2*wob(t,2.2,2);q.wL=q.wR=.3;
    q.eL=-.62+.1*wob(t,1.6,1);q.eR=-.55+.14*wob(t,2.2,3);q.pL=.35;q.pR=.35+.2*wob(t,2.2,3);q.gL=.5+.3*wob(t,1.9);q.gR=.5+.35*wob(t,2.4,1);
    q.lean=.1;q.bx=.34+.04*wob(t,.8);q.by=.1*wob(t,.6);q.hx=.3;q.hy=.14*wob(t,.5,1);q.lL=q.lR=-.16;q.kL=q.kR=.14;q.fL=q.fR=-.08
  }else if(p=='eat'){ // a bowl in the left hand and the right one going up to the mouth, or a mug
    const u=r.sip=ss(-.2,.8,Math.sin(t*(r.mug.visible?1.1:1.5)));
    if(!r.mug.visible){q.aL=-.38;q.oL=.12;q.wL=.62;q.eL=-1.3;q.rL=1.35;q.gL=.25}
    q.aR=mix(-.42,-1.22,u);q.oR=mix(.16,.3,u);q.wR=mix(.6,.72,u);q.eR=mix(-1.35,-2.12,u);q.gR=.75;q.pR=mix(.1,.45,u)*(r.mug.visible?.3:1);
    q.hx=r.mug.visible?mix(.08,-.14,u):.2-.1*u;q.kL=.1
  }else if(p=='sit'){ // on a chair or a stool, with a bowl, a drink or nothing in hand
    const up=c.task&&c.task.up||.54,hang=clamp((up-.6)*2.2,0,.55),u=r.sip=ss(-.2,.8,Math.sin(t*(r.mug.visible?1.1:1.5)));
    q.up=up;q.lL=-1.5+hang*.35;q.lR=-1.46+hang*.35;q.kL=1.5-hang*.1;q.kR=1.44;q.fL=hang*.3;q.fR=.02+hang*.3;q.sL=q.sR=.1;
    BODIES.sit(c,r,up,q); // on the seat, feet on the floor
    q.bx=.08+.02*br;q.hy=.3*wob(t,.33,c.i);q.hx=.08+.05*wob(t,.5);
    q.aL=-.55;q.wL=.5;q.eL=-.75;q.gL=.3;q.aR=-.55;q.wR=.5;q.eR=-.75;q.gR=.3;
    if(r.bowl.visible){q.aL=-.38;q.oL=.12;q.wL=.62;q.eL=-1.3;q.rL=1.35;q.gL=.25}
    if(r.bowl.visible||r.mug.visible){
      q.aR=mix(-.5,-1.22,u);q.oR=mix(.16,.3,u);q.wR=mix(.6,.72,u);q.eR=mix(-1.2,-2.12,u);q.gR=.75;q.pR=mix(.1,.45,u)*(r.mug.visible?.3:1);
      q.hx=r.mug.visible?mix(.08,-.14,u):.2-.1*u
    }
  }else if(p=='run'){
    const w=t*9.5,leg=a=>{const x=Math.sin(a),v=Math.cos(a);return[-.62*x-.12,.35+.95*Math.pow(Math.max(0,Math.cos(a+.5)),1.4),.1-.2*Math.max(0,x)+.45*Math.max(0,-x)*Math.max(0,v)]};
    [q.lL,q.kL,q.fL]=leg(w);[q.lR,q.kR,q.fR]=leg(w+PI);
    const f=Math.sin(w);
    q.aL=.62*f+.05;q.aR=-.62*f+.05;q.eL=q.eR=-1.5;q.oL=q.oR=.12;q.wL=q.wR=.35;q.gL=q.gR=.7;
    q.lean=.1;q.by=f*.14;q.hy=-f*.12;q.up=.72+.035*Math.abs(Math.cos(w));
    quick=26
  }else if(p=='curl'){ // one dumbbell, then the other
    const w=t*1.7,l=Math.pow(Math.max(0,Math.sin(w)),.8),m=Math.pow(Math.max(0,-Math.sin(w)),.8);
    q.aL=-.08-.22*l;q.aR=-.08-.22*m;q.oL=q.oR=.14;q.eL=-.22-1.95*l;q.eR=-.22-1.95*m;q.rL=1.2*l;q.rR=1.2*m;q.gL=q.gR=1;
    q.sL=q.sR=.12;q.kL=q.kR=.1;q.lL=q.lR=-.06;q.bz=.04*(m-l);q.hx=.05+.1*Math.max(l,m);q.hy=.2*(l-m)
  }else if(p=='punch'){
    const w=t*4.6,l=Math.pow(Math.max(0,Math.sin(w)),3),m=Math.pow(Math.max(0,Math.sin(w+PI)),3);
    q.aL=mix(-.75,-1.5,l);q.eL=mix(-2.0,-.18,l);q.aR=mix(-.75,-1.5,m);q.eR=mix(-2.0,-.18,m);q.oL=q.oR=.1;q.wL=q.wR=.35;q.gL=q.gR=1;
    q.by=.32*(m-l)+.1;q.lL=-.3;q.kL=.36;q.fL=-.06;q.lR=.22;q.kR=.3;q.fR=-.4;q.bx=.12;q.hx=.06;q.tilt=.02*Math.sin(w*.5);
    quick=22
  }else if(p=='wash'){ // both hands in the hair, face up to the water
    const u=wob(t,5.2);
    q.aL=-2.55+.1*u;q.aR=-2.55-.1*u;q.oL=q.oR=.5;q.wL=q.wR=.8;q.eL=-2.15+.12*wob(t,4.6,1);q.eR=-2.15-.12*wob(t,4.9);q.gL=q.gR=.4;q.pL=q.pR=.3;
    q.hx=-.24+.06*wob(t,1.1);q.hy=.12*wob(t,.6);q.bx=-.05;q.sL=q.sR=.07;q.kL=q.kR=.08
  }else if(p=='shop'){ // picking things up, and looking at them for a while
    const u=ss(-.3,.5,wob(t,.55)),v=ss(.1,.8,wob(t,.55,2.4));
    q.aR=mix(-.95,-.62,u);q.eR=mix(-.45,-1.5,u);q.oR=.14;q.wR=mix(.2,.55,u);q.gR=.2+.6*u;q.pR=.3;
    q.aL=mix(-.2,-.85,v);q.eL=mix(-.5,-.6,v);q.oL=.14;q.wL=.3;q.gL=.4;
    q.bx=.1+.08*(1-u);q.hx=mix(.3,.38,u);q.hy=mix(.3*wob(t,.3),-.12,u);q.by=.08*wob(t,.4);q.kL=.1;q.lL=-.05
  }else if(p=='soak'){ // sitting in the pool, arms along the rim
    q.up=c.task&&c.task.up||.42;q.lL=-1.42+.08*wob(t,.9);q.lR=-1.36+.08*wob(t,.9,2);q.kL=1.12;q.kR=1.2;q.fL=q.fR=.35;q.sL=q.sR=.16;
    q.aL=q.aR=.22;q.oL=q.oR=.92;q.wL=q.wR=.1;q.eL=q.eR=-.5;q.gL=q.gR=.3;
    q.bx=-.12+.02*br;q.hx=-.05+.05*wob(t,.4);q.hy=.35*wob(t,.27,c.i)
  }else if(p=='crawl'){ // laps: one arm over, then the other, legs fluttering behind
    const w=t*2.9,f=Math.sin(t*9),arm=a=>{const m=((a/(PI*2))%1+1)%1,e=m<.5?ss(0,.5,m)*.5:.5+ss(.5,1,m)*.5;return[-PI*1.02+e*PI*2,m<.5?-.25:-1.0*Math.sin((m-.5)*PI*2)]};
    const[l,m]=[arm(w),arm(w+PI)];
    q.up=c.task&&c.task.up||.7;q.lean=1.46;
    q.aL=l[0];q.aR=m[0];q.eL=l[1];q.eR=m[1];q.oL=q.oR=.12;q.gL=q.gR=.1;
    q.lL=.05+.2*f;q.lR=.05-.2*f;q.kL=.12+.16*Math.max(0,-f);q.kR=.12+.16*Math.max(0,f);q.fL=q.fR=1.1;
    q.tilt=.22*Math.sin(w);q.hx=-.55;q.hy=.75*Math.pow(Math.max(0,Math.sin(w*.5)),6);q.bx=-.06;
    quick=30
  }else if(p=='cut'){
    const w=t*2.4;
    q.lean=.3;q.bx=.08;q.aR=-1.2+.04*wob(t,6);q.eR=-.3;q.oR=.02;q.wR=.1;q.gR=.95;q.pR=0;q.aL=-.75;q.oL=.42+.08*wob(t,1.3);q.wL=.4;q.eL=-.7;q.gL=.1;
    q.lL=.12+.12*Math.sin(w);q.lR=.12-.12*Math.sin(w);q.kL=.42+.1*Math.sin(w-1.2);q.kR=.42-.1*Math.sin(w-1.2);q.fL=.9+.15*Math.sin(w-2);q.fR=.9-.15*Math.sin(w-2);q.hx=.02
  }else if(p=='floor'){
    // knees up, feet flat on the floor, arms resting on the knees
    q.up=.13;q.lL=q.lR=-2.06;q.kL=q.kR=1.29;q.fL=q.fR=.89;q.sL=q.sR=.09;q.oL=q.oR=.1;q.aL=q.aR=-1.02;q.wL=q.wR=.35;q.eL=q.eR=-.35;q.gL=q.gR=.35;q.pL=q.pR=.3;
    q.lean=-.14;q.bx=.26+.02*br;q.hx=.2+.05*wob(t,.23);q.hz=.05*wob(t,.17)
  }else if(p=='sleep'){
    q.lean=-PI/2;q.up=.15;q.aL=q.aR=.02;q.oL=q.oR=.2;q.eL=q.eR=-.18;q.wL=q.wR=.5;q.lL=.06;q.lR=0;q.kR=.12;q.sL=q.sR=.06;q.fL=q.fR=.45;
    q.bx=.13+.012*br;q.hy=.35*(c.i%2?1:-1);q.hx=.2;q.gL=q.gR=.4;
    // one hand on the belly, both, or neither
    const way=c.i%3;
    if(way<2){q.aR=-.2;q.oR=.3;q.wR=1.15;q.eR=-1.25}
    if(way==1){q.aL=-.12;q.oL=.32;q.wL=1.2;q.eL=-1.05}
    // halfway between sitting on the edge and lying down
    const l=c.laid??1;
    if(l<1){
      q.lean*=l;
      q.up=mix(c.up0||.6,q.up,l);
      for(const e of['L','R']){q['l'+e]=mix(-1.4,q['l'+e],l);q['k'+e]=mix(1.4,q['k'+e],l*l);q['f'+e]*=l}
    }
  }else if(p=='climb'){ // up the ladder of a bunk bed, hand over hand
    const w=(c.rung||0)*PI/.29,u=Math.sin(w);
    q.up=.93;q.lean=.04;
    for(const e of['L','R']){
      const s=e=='L'?u:-u;
      q['l'+e]=-.62-.42*s;q['k'+e]=1.02+.5*s;q['f'+e]=-.3;q['s'+e]=.05;
      q['a'+e]=-1.5+.38*s;q['e'+e]=-.95-.4*s;q['w'+e]=.1;q['o'+e]=.06;q['g'+e]=.9
    }
    q.hx=-.12
  }else{
    // weight on one leg, then the other, and now and then something to do with the hands
    const m=FEEL.way(c),mate=FEEL.mate(c,clock),n=t*.09+c.i*.37,k=Math.floor(n),u=n-k,s=ss(.0,.1,u),side=mix(k%2?-1:1,k%2?1:-1,s),act=[0,1,0,2,0,3][((k+c.i*2)%6+6)%6],h=ss(.15,.24,u)*ss(.95,.86,u);
    q.tilt=side*.05*m.sway;
    q.bz=-side*.085*m.sway;
    q.hz=side*.03;
    r.side=side*.022;
    q.bx+=m.slouch;
    q.hx-=m.slouch*.6;
    q.sL=.05+.03*side;
    q.sR=.05-.03*side;
    q.kL=.05+.13*Math.max(0,-side);
    q.kR=.05+.13*Math.max(0,side);
    q.lL=-q.kL*.55;
    q.lR=-q.kR*.55;
    q.fL=-q.kL*.45;
    q.fR=-q.kR*.45;
    q.by=.05*side+.03*wob(t,.31);q.hy=.32*ss(-.2,.2,wob(t,.21,c.i))-.16;q.hx=.03+.04*wob(t,.27);
    q.aL+=.025*br;q.aR+=.025*br;
    const to=(o)=>{for(const m in o)q[m]=mix(q[m],o[m],h)};
    if(mate){
      // one tells, with both hands. The other listens, nods, and tips the head
      const s=FEEL.talking(c,clock),a1=wob(t,2.6),a2=wob(t,2.1,1.7),y=clamp(angle(Math.atan2(mate.p.x-c.p.x,mate.p.z-c.p.z)-c.yaw),-1.1,1.1),z=s*m.busy;
      q.hy=y*.8-q.by;q.hx=.03+(1-s)*.07*Math.max(0,Math.sin(t*3.6))*(Math.sin(t*.7+c.i)>.2?1:0)+s*.05*a1;q.hz+=(1-s)*.09*Math.sin(t*.4+c.i)+s*.05*a2;
      q.by+=s*.07*a2;q.bx+=s*.04*a1;
      const mixTo=(o,h)=>{for(const n in o)q[n]=mix(q[n],o[n],h)};
      mixTo({aR:-.42+.22*a1,oR:.2+.12*a2,wR:.35-.4*a2,eR:-1.35+.3*a1,pR:-.25+.25*a2,gR:.18+.15*a1,rR:.5*a2},Math.min(1,z*1.1));
      mixTo({aL:-.36+.2*a2,oL:.2-.1*a1,wL:.4+.3*a1,eL:-1.25+.3*a2,pL:-.2-.25*a1,gL:.2-.15*a2,rL:-.4*a1},Math.min(1,z*.95)*ss(-.3,.3,Math.sin(t*.6+c.i)));
      if(s<.2&&act==3)to({aL:-.5,oL:.06,wL:1.12,eL:-1.5,gL:.6,pL:.1,aR:-.62,oR:.04,wR:1.2,eR:-1.42,gR:.6,pR:.1})
    }else if(act==1)to({aL:.42,oL:.74,wL:1.15,eL:-1.62,pL:.2,gL:.5,aR:.42,oR:.74,wR:1.15,eR:-1.62,pR:.2,gR:.5});            // hands on hips
    else if(act==2)to({aL:-.72,oL:.06,wL:.95,eL:-1.35,pL:.1,gL:.4,hx:.42,hy:.2,aR:-.4,oR:.1,wR:.95,eR:-1.4+.06*wob(t,5),gR:.35}); // a look at the watch
    else if(act==3)to({aL:-.5,oL:.06,wL:1.12,eL:-1.5,gL:.6,pL:.1,aR:-.62,oR:.04,wR:1.2,eR:-1.42,gR:.6,pR:.1})                    // arms folded
  }
  if(p!='sleep'){q.bx+=.012*br;q.oL+=.012*br;q.oR+=.012*br}
  // hello: a wave the first time you come close in a while
  const still=!c.out&&(p=='stand'||p=='walk'&&go<.05);
  face.set(cam.position.x-c.p.x,0,cam.position.z-c.p.z);
  const at=angle(Math.atan2(face.x,face.z)-c.yaw),near=D.on&&d<(c.out?6:4.5)&&Math.abs(at)<1.25&&p!='sleep'&&!(c.mate&&d>1.7&&!(c.wave>clock)&&!(c.talk>clock));
  if(still&&near&&d<3.6&&!(c.hello>clock)){c.hello=clock+90;c.wave=clock+2.3}
  if(near)c.hello=Math.max(c.hello||0,clock+40);
  // ready-made people have a wave of their own, in cast.js. Up and down again without a jump
  r.hi=c.wave>clock&&still?Math.min(1,(r.hi||0)+dt*2.6):Math.max(0,(r.hi||0)-dt*2.6);
  if(c.wave>clock&&still&&!r.skin){
    const h=ss(0,.35,c.wave-clock);
    q.aR=mix(q.aR,-.35,h);
    q.oR=mix(q.oR,1.15,h);
    q.wR=mix(q.wR,-1.3,h);
    q.eR=mix(q.eR,-1.95,h);
    q.pR=0;
    q.gR=0;
    q.wR+=Math.sin(clock*9)*.3*h;
    q.hz+=.07*h
  }
  const a=r.a,k=a.up==null?1:Math.min(1,dt*quick);
  // the head turns to you, the eyes get there first
  if(near&&!['desk','cut','eat','run','curl','punch','wash','shop','crawl'].includes(p)&&!(p=='sit'&&(r.bowl.visible||r.mug.visible))){
    const up=Math.atan2(cam.position.y-(c.p.y+(c.out?.6:p=='floor'?.75:p=='sit'?1.2:1.62)),Math.hypot(face.x,face.z));
    q.hy=clamp(at*.75,-.95,.95)-q.by;q.hx=clamp(-up*.7,-.5,.5)-q.bx-q.lean*(c.out?.62:.9)
  }
  // slow moves go like springs: a little late, a little past, and back. Quick ones follow at once
  const V=r.v=r.v||{},h=Math.min(dt,.05),o=quick*1.35;
  for(const n in q){
    if(a[n]==null||quick>12||k==1){a[n]=mix(a[n]??q[n],q[n],k);V[n]=0;continue}
    V[n]=(V[n]||0)+((q[n]-a[n])*o*o-(V[n]||0)*2*o*(n[0]=='l'||n[0]=='k'||n[0]=='f'||n=='up'?1:.66))*h;
    a[n]+=V[n]*h
  }
  if(p=='sleep')a.lean=q.lean,a.up=q.up;
  if(p=='crawl')a.aL=q.aL,a.aR=q.aR; // the arms go all the way round
  const J=r.j;
  for(const e of['L','R']){
    const s=e=='L'?1:-1;
    J['arm'+e].rotation.set(a['a'+e],0,a['o'+e]*s);
    J['elbow'+e].rotation.set(a['e'+e],-a['w'+e]*s,0);
    J['hand'+e].rotation.set(0,a['r'+e]*s,-a['p'+e]*s);
    J['grip'+e].rotation.z=-a['g'+e]*1.1*s;
    J['leg'+e].rotation.set(a['l'+e],0,a['s'+e]*s-a.tilt);
    J['knee'+e].rotation.x=a['k'+e];
    J['foot'+e].rotation.set(a['f'+e],0,-a['s'+e]*s)
  }
  J.chest.rotation.set(a.bx,a.by,a.bz);
  J.head.rotation.set(a.hx,a.hy,a.hz);
  // in the helmet the head turns about its own middle, or it would come out through the glass
  const hz=r.head0||(r.head0=J.head.position.clone());
  J.head.position.set(hz.x+(r.wet?.13*Math.sin(a.hz):0),hz.y+(r.wet?.13*(1-Math.cos(a.hx)):0),hz.z-(r.wet?.16*Math.sin(a.hx):0));
  // the fins and the ponytail drag behind
  const turn=angle(c.yaw-(r.yaw??c.yaw))/Math.max(dt,.001);
  r.yaw=c.yaw;
  r.turn=mix(r.turn||0,clamp(turn,-3,3),Math.min(1,dt*4));
  if(r.wet)for(const e of['L','R']){
    const v=(a['l'+e]+a['k'+e]-(r['o'+e]??0))/Math.max(dt,.001);
    r['o'+e]=a['l'+e]+a['k'+e];
    r['f'+e]=mix(r['f'+e]||0,clamp(v*.16,-.55,.55),Math.min(1,dt*9));
    J['fin'+e].rotation.x=-r['f'+e]+.08
  }
  J.tail.rotation.set(-a.hx*.5-(c.out?a.lean*.3:0)+.03*Math.sin(t*3.1)*(1+go),clamp(-r.turn*.12,-.3,.3)*.5,clamp(-r.turn*.1+a.by*.6,-.35,.35));
  blink(r,dt,c,at,near,clock);
  r.g.position.copy(c.p);
  if(!c.out){
    const off=['sleep','sit','soak','crawl','climb'].includes(p);
    // the lower foot never goes under the floor, not even halfway into sitting down
    const foot=e=>.05-r.at.hip[1]*Math.cos(a.lean)-r.at.knee*Math.cos(a.lean+a['l'+e])-r.at.ankle*Math.cos(a.lean+a['l'+e]+a['k'+e])+.13*Math.max(0,Math.sin(a.lean+a['l'+e]+a['k'+e]+a['f'+e]))*(p=='floor'?0:1);
    r.g.position.y+=Math.max(a.up,off?0:foot('L'),off?0:foot('R'))*r.w.size
  }
  r.g.position.y+=c.out?r.hop:Math.max(0,r.hop);
  if(r.side){r.g.position.x+=Math.cos(c.yaw)*r.side;r.g.position.z-=Math.sin(c.yaw)*r.side}
  r.g.rotation.set(a.lean,c.yaw+r.hip,a.tilt);
  if(p=='sit'||r.dine)DINE.arms(r,c,dt,r.sip||0); // at a table
  // a look at you or at whoever they talk to, or just a little of it
  if(r.skin&&r.g.visible)CAST.follow(r,c,dt,clock,go,near||c.mate?.8:.35,ss(0,1,r.hi));
  BODIES.fins(r,c);
  if(p=='eat'||p=='sit'&&(r.bowl.visible||r.mug.visible)){
    r.g.updateMatrixWorld(true);
    DINE.dishes(r,c,r.sip||0);
    level3(r.bowl,c.yaw,0);
    level3(r.mug,c.yaw+.6,-1.1*(r.sip||0))
  }else if(r.spoon)r.spoon.visible=false
}
// eyes: they blink, glance about, and meet yours. The mouth moves while they talk
function blink(r,dt,c,at,near,clock){
  const u=r.u.uMood.value;
  if(r.far)return;
  r.blink-=dt;
  if(r.blink<-.16)r.blink=1.6+R()*4.2;
  u.x=c.pose=='sleep'?1:r.blink<0?Math.sin(clamp(-r.blink/.16,0,1)*PI):0;
  if((r.dart=(r.dart||0)-dt)<0){r.dart=.5+R()*2.2;r.to=near||c.mate?[(R()-.5)*.09,(R()-.5)*.06]:[(R()-.5)*.55,(R()-.6)*.22]}
  const ex=near?clamp(at-r.a.hy-r.a.by,-.4,.4)+r.to[0]:r.to[0];
  r.look[0]=mix(r.look[0],ex,Math.min(1,dt*16));
  r.look[1]=mix(r.look[1],r.to[1],Math.min(1,dt*16));
  u.y=r.look[0];
  u.z=r.look[1];
  u.w=FEEL.face(c,dt,clock,near)
}
return{made,ready,rig,wear,pose,spare,look}
})();
