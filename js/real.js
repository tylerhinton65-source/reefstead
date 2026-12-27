/* ---------- People who look like real people: head, bare hands and everyday clothes in true proportions ----------
   Used by js/people.js for anyone with `real` in their entry. REAL.shapes(tools) gives the shapes, REAL.PAINT is the paint that goes with them (js/game/folk.js).
   Everything is in metres, y=0 at the hips. A face is laid out by `eye` [out, up, forward, size of the eyeball] and `mouth` [height, half its width, height of the nostrils, thickness of the lips]. */
const REAL=(()=>{
const EYE=[.0318,.7725,.0585,.0148],MOUTH=[-.0605,.0255,-.0372,.8];
// the crown is bare: how much higher the hair begins, in degrees, at the angle f round the head. The paint has the same
const thin=(f,t=1)=>{const q=Math.max(0,Math.min(1,(76-Math.abs(f))/28));return 38*t*q*q*(3-2*q)};
const shapes=({smin,smax,cone,egg,ss,LID,lids,SH,sA,cA,REST})=>{
const S=Math.sin,C=Math.cos,g=(v,a)=>Math.exp(-v*v/(a*a)),cl=(v,a,b)=>Math.min(b,Math.max(a,v));
function head(w,x,Y,z){
  const e=Math.abs(x),y=Y-.76,j=w.jaw,o=w.nose||1,A=w.age||0,F=w.fem||0,[EX,EY,EZ,ER]=w.eye||EYE,[lu,ld]=lids(w);
  const m=Math.sqrt(x*x+.00007);                                                               // the same without a crease down the middle
  let d=egg(e,y,z,0,.038,-.025,.0755-.002*F,.0935,.0985);
  d=smin(d,egg(m,y,z,.016,.064,-.024+.004*F,.0545,.0575,.0885),.03);                                // a skull is squarer than an egg
  d=smin(d,egg(e,y,z,0,-.02,.009,.0535-.002*F,.083,.068),.034);
  d=smin(d,cone(e,y,z,.0385*j,-.044,-.022,.0145*j-.002*F,-.0935+.006*F,.046,.0155,.0155-.002*F),.028);               // jaw
  d=smin(d,egg(e,y,z,0,-.0945+.006*F,.0585-.001*F,.019*j-.003*F,.0145,.0145),.018);                                // chin
  d=smin(d,egg(e,y,z,.0465-.003*F,-.007-.002*F,.038,.0205,.0135+.002*F,.0235),.024+.003*F);                                // cheekbones
  d=smin(d,egg(e,y,z,.0335-.0005*F,-.043+.006*F,.0415,.0225,.027,.023),.026+.006*F);                                 // cheeks
  if(A>.3){
    d=smin(d,egg(e,y,z,.033*j,-.081,.022,.0155,.014,.028),.022);                               // heavier along the jaw
    d=smin(d,egg(e,y,z,0,-.107,.016,.038,.015*A+.003,.04),.024)                              // and under the chin
  }
  d=smin(d,cone(m,y,z,.006,.0315,.0745,.0465,.0335,.0505,.0088-.0022*F,.0085-.002*F),.02);                    // brow
  if(z>.02){
    d=smax(d,-egg(e,y,z,.0165,.0125,.0905,.0085,.012,.0125),.013);                            // hollow beside the nose
    const X=(e-EX)/ER,Q=(Y-EY)/ER,in1=ss(1.5,.9,Math.abs(X));
    d=smin(d,Math.sqrt((e-EX)*(e-EX)+(Y-EY)*(Y-EY)+(z-EZ)*(z-EZ))-ER*1.12,.011);
    const up=Q-LID[0](X*.85)+lu*(1-X*X*.7),lo=LID[1](X*.8)-Q;
    d+=.0013*g(up-.34-.1*A,.13)*in1;                                                          // the fold over the eye
    d-=.0011*A*g(up-.62,.24)*in1*ss(-.6,.6,X);
    d-=.0015*A*g(lo-.52,.26)*in1;d+=.0011*A*g(lo-1.02-.12*X,.16)*in1;                         // bags under it
    const q=Math.max(Math.max(Q-LID[0](X)+lu*(1-X*X),LID[1](X)+ld*(1-X*X)-Q)*.78,.2-(z-EZ)/ER)*ER;
    d=smax(d,-q,.0019)
  }
  d=smin(d,cone(e,y,z,0,.021,.0765-.0015*F,0,-.02+.0055*F,.0955-.0035*F,.0066-.0014*F,.0088-.0016*F),.0155);                          // nose
  d=smin(d,egg(e,y,z,0,-.0258+.004*F,.0975-.0015*F,.0122*o,.0112-.0014*F,.0118-.001*F),.0085);
  d=smin(d,egg(e,y,z,.0132*o,-.0302+.0028*F,.0865,.0067*o,.0078,.0112),.0065);
  d=smin(d,egg(e,y,z,0,-.0585,.0635,.034,.0235,.0205),.02);                                   // round the teeth
  if(z>.05&&y<-.012){
    d=smax(d,-egg(e,y,z,.0067*o,-.0385+.003*F,.0935,.0037*o,.0042,.0062),.0028);                      // nostrils
    const sm=w.smile*REST,[MY,MW,,th]=w.mouth||MOUTH,W=MW+.0047*sm,c=cl(1-e*e/(W*W),0,1),f=Math.sqrt(c),my=MY+sm*8.5*e*e,t=y-my;
    const u=t-.0031*f-.0003,l=t+.0043*f+.0003;
    d-=(.0018*g(u,.0033)*(1-.4*g(e,.0035))+.0031*g(l,.0043))*th*ss(0,.8,c);
    d+=.0021*g(t-.0002,.0015)*ss(W+.003,W-.005,e);
    d+=.0014*g(e-W-.0012,.0045)*g(y-my,.0055);
    d+=.0011*g(e,.0033)*g(y-MY-.0135,.006);
    d+=.0026*g(y-MY+.0185-.12*e,.0062)*ss(.03,.006,e);                                        // over the chin
    // from the nose to the corners of the mouth. It fades out there: lines that go on down make a puppet
    const n=e-.0195*o-.44*(-.031-y)-.0015*S((y+.03)*90),in2=ss(-.067,-.046,y)*ss(-.022,-.032,y);
    d+=(.0003+.0004*A)*g(n,.0052)*in2;d-=(.0003+.0009*A)*g(n-.0105,.0095)*in2
  }
  const E=e+.33*(z+.012)+.0055;                                                                    // ears
  if(E>.06&&Math.abs(y)<.06){
    let q=egg(E,y,z,.0835,-.003,-.016,.0085,.0305,.0175);
    q=smax(q,-egg(E,y,z,.092,.003,-.0135,.0072,.0205,.0112),.0035);
    q=smin(q,egg(E,y,z,.0855,.001,-.018,.0035,.0145,.0035),.004);
    q=smin(q,egg(E,y,z,.0835,-.004,-.0025,.004,.0065,.0045),.004);
    q=smin(q,egg(E,y,z,.0805,-.029,-.0085,.0052,.0085,.007),.006);
    d=smin(d,q,.007)
  }
  d=smin(d,cone(e,y,z,0,-.25,-.02,0,-.075,-.036,.0565*w.neck,.0475*w.neck),.022-.008*F);
  return F?d:smin(d,egg(e,y,z,0,-.155,.031,.0085,.0125,.0085),.018)
}
// a bare hand, relaxed. The same axes as hand() in people.js: u down from the wrist, v away from the body, thumb towards +z
const FING=[[.0268,.0375,.00755,.22],[.0089,.042,.0079,.34],[-.0089,.0395,.0075,.45],[-.0255,.0305,.0066,.55]];
// where the tip of each finger is and which way it points, for the nails: [v,u,z,dv,du,r]
const TIPS=[];
for(const[a,l,r,c]of FING){
  let V=.0015,U=.072,b=.1;
  for(let i=0;i<3;i++){const L=l*[.82,.52,.4][i];V-=S(b)*L;U+=C(b)*L;if(i<2)b+=c*.8}
  TIPS.push([V,U,a*1.05,-S(b),C(b),r*.84])
}
function hand(v,u,z){
  let d=egg(v,u,z,.0005,.045,0,.0128,.044,.0375);
  d=smin(d,cone(v,u,z,.002,.07,-.0225,.002,.0735,.0215,.0092,.0102),.013);
  d=smin(d,cone(v,u,z,0,-.05,.001,0,.014,0,.0262,.021),.022);
  d=smin(d,egg(v,u,z,-.0095,.034,.0215,.0115,.027,.0135),.013);
  d=smin(d,egg(v,u,z,-.0085,.04,-.0215,.0095,.026,.0105),.012);
  for(const t of[-.0165,0,.0165])d-=.0007*g(z-t*1.05*(u+.02)/.09,.0022)*ss(.02,.05,u)*ss(.075,.06,u)*ss(0,.006,v);  // tendons
  let q=1;
  for(const[a,l,r,c]of FING){
    let V0=.0015,U0=.072,A=a*.93,b=.1;
    for(let i=0;i<3;i++){
      const L=l*[.82,.52,.4][i],V1=V0-S(b)*L,U1=U0+C(b)*L,A1=a*(1+.0165*i);
      q=smin(q,cone(v,u,z,V0,U0,A,V1,U1,A1,r*(1.06-.07*i),r*(.95-.07*i)),.003);
      if(i<2)q=smin(q,egg(v,u,z,V1+.0012,U1,A1,r*.98,r*.9,r*1.02),.004);                     // knuckles
      V0=V1;U0=U1;A=A1;b+=c*.8
    }
  }
  d=smin(d,q,.0065);
  d=smin(d,cone(v,u,z,-.004,.012,.024,-.0125,.048,.0465,.0118,.0098),.013);
  d=smin(d,cone(v,u,z,-.0125,.048,.0465,-.0165,.0735,.0515,.0094,.0085),.004);
  return smin(d,cone(v,u,z,-.0165,.0735,.0515,-.0225,.0935,.0505,.0086,.0066),.003)
}
// neck, legs, shoes and sleeves, joined to the trunk d
function neckAnd(w,e,y,z,d){
  const l=w.limb;
  if(y>.44&&w.fem)d=smin(d,smax(cone(e,y,z,0,.46,-.02,0,.59,-.034,.06*w.neck,.05*w.neck),y-.58,.004),.045);
  else if(y>.44)d=smin(d,smax(cone(e,y,z,0,.48,-.018,0,.56,-.016,.066*w.neck,.0625*w.neck),y-.553,.004),.016);
  if(y<.12){
    let q=cone(e,y,z,.086,-.05,-.004,.09,-.46,.004,.09*l,.0685*l);
    q=smin(q,cone(e,y,z,.09,-.46,.004,.09,-.868,-.004,.0685*l,.0585*l),.04);
    q=smax(q,-.872-y+.12*(z+.004),.008);
    let b=cone(e,y,z,.09,-.8,-.014,.09,-.875,-.016,.036,.037);
    b=smin(b,cone(e,y,z,.09,-.888,-.036,.0955,-.9,.095,.0375,.0385),.03);
    b=smin(b,egg(e,y,z,.0965,-.905,.125,.0405,.026,.062),.018);
    b=smin(b,smax(egg(e,y,z,.0935,-.916,.047,.0485,.05,.142),Math.abs(y+.918)-.0085,.006),.004);
    q=Math.min(q,smax(b,-.929-y,.005));
    d=smin(d,q,.028)
  }
  if(e>.1&&y>-.08){
    const u=(e-SH[0])*sA+(SH[1]-y)*cA,v=(e-SH[0])*cA+(y-SH[1])*sA,Z=z-SH[2];
    let q=egg(v,u,Z,-.004,.03,0,.056*l,.075,.06*l);
    q=smin(q,cone(v,u,Z,0,.02,0,0,.25,-.003,.0535*l,.0475*l),.03);
    q=smin(q,cone(v,u,Z,0,.25,-.003,0,.445,.001,.0475*l,.0415*l),.02);
    q=smax(q,u-.452,.012);
    q=smin(q,smax(cone(v,u,Z,0,.42,.002,0,.5,.002,.0355,.0345),Math.max(.43-u,u-.494),.005),.008);  // cuff
    d=smin(d,q,.045)
  }
  return d
}
// shirt or sweater, slacks and shoes
function body(w,x,y,z){
  const e=Math.abs(x);
  let d=1;
  if(y>-.24){
    d=egg(e,y,z,0,-.015,-.006,.15*w.hip,.12,.112);
    d=smin(d,egg(e,y,z,.066,-.055,-.052,.08*w.hip,.085,.066),.05);
    d=smin(d,egg(e,y,z,0,.16,0,.136*w.waist,.16,.104*w.waist),.09);
    if(w.belly)d=smin(d,egg(e,y,z,0,.135,.02+.032*w.belly,.128,.125,.108),.07);
    d=smin(d,egg(e,y,z,0,.335,-.006,.157*w.chest,.17,.112*w.chest),.08);
    d=smin(d,egg(e,y,z,.064,.35,.046,.07,.066,.052),.06);
    d=smin(d,egg(e,y,z,.075,.37,-.07,.07,.1,.047),.05);
    d=smin(d,cone(e,y,z,0,.452,-.014,.13*w.chest,.45,-.012,.068,.056),.06);
    d=smin(d,cone(e,y,z,.03,.53,-.02,.145,.468,-.014,.04,.032),.05);
    if(w.fem){                                                                                // a soft sweater over the slacks
      d=smin(d,egg(e,y,z,.062,.338,.056,.062,.058,.046+.013*w.bust),.05);
      return neckAnd(w,e,y,z,d-.0035*ss(-.034,-.026,y)-.002*g(y+.012,.016))
    }
    d+=.007*g(y-.045,.018);                                                                   // the belt pulls in, the shirt hangs over it
    d-=.008*g(y-.088,.026)
  }
  return neckAnd(w,e,y,z,d)
}
// the folded collar: a thin sheet round the neck, open in front, with two points
function collar(w){
  return(x,y,z)=>{
    const Z=z+.016,r=Math.hypot(x,Z),a=Math.abs(Math.atan2(x,Z)),n=w.neck,f=ss(1.35,.35,a);
    const top=.5665-.0165*f,low=mix2(.526,.488,f*ss(.1,.35,a)),k=cl((top-y)/.05,0,1.3),R=(.0685+.0265*k)*n+.021*f*k*k+.006*ss(1.,2.2,a)*k;
    let d=smax(r-R-.0021,R-.0125-r,.002);
    d=smax(d,y-top,.004);d=smax(d,low-y,.0045);
    return smax(d,(.05+1.02*Math.max(0,top-y)/.065*.42-a)*R,.0035)
  }
}
const mix2=(a,b,t)=>a+(b-a)*t;
return{head,hand,body,collar,TIPS}
};

/* ---- the paint. gH is the height of small things in metres, gW the size of a dot on the screen ----
   49 bare hands (red in the colour: nails, green: knuckles), 50 tie and lanyard */
const PAINT=`
uniform float uReal,uFem;
// eyebrows as single hairs, lines of age, pores, and the few hairs left on top
void lived(inout vec3 c,vec2 q,float front,vec3 ao){
  vec3 p=vO;float e=q.x,y=q.y,ey=uEye.y-.76,near=1.-smoothstep(.0004,.0016,gW);
  c*=.94+.12*v3(p*61.);c=mix(c,c*vec3(1.12,.8,.76),.34*smoothstep(.45,.85,v3(p*88.+3.))*front*smoothstep(-.06,-.02,y)*smoothstep(.02,0.,y));
  c=mix(c,c*vec3(1.03,1.0,.88),.5*smoothstep(.03,.06,y)*front);
  // tired round the eyes
  c=mix(c,c*vec3(.8,.68,.74),.5*uReal*uReal*front*blob(q,vec2(uEye.x-.002,ey-.0145),vec2(.0135,.006))+.35*front*blob(q,vec2(uEye.x-.0135,ey+.001),vec2(.006,.009)));
  float bx=(e-.0125)/.041,by=y-(ey+.0225+.0015*uFem+.0062*sin(clamp(bx,0.,1.)*2.35)-.002*bx),th=max(.0005,(.0052-.0022*uFem)*(1.-.55*bx)*smoothstep(-.1,.14,bx));
  if(front>.2&&bx>-.1&&bx<1.1&&abs(by)<.012){
    float lean=mix(1.5,.22,smoothstep(0.,.45,bx)),l=e-by/max(lean,.2)*.55,s1=vn(vec2(l*1500.,by*130.+7.)),s2=vn(vec2(l*2700.+4.,by*170.));
    float m=smoothstep(th*1.25,th*.2,abs(by)+.0016*(vn(vec2(e*900.,3.))-.5))*smoothstep(1.04,.85,bx)*smoothstep(-.07,.06,bx),k=m*mix(.7,.7+.3*smoothstep(.2,.65,s1*.55+s2*.45),near);
    c=mix(c,uHair*.7,k*.86);gH+=.00022*m*(.4+s1)*near;gSkin*=1.-.8*k;}
  // lines: across the forehead, beside the eyes, and pores
  float L=0.;if(y>.03&&front>.2){float w=y+.0035*cos(e*62.)+.0015*sin(p.x*140.);for(int i=0;i<3;i++){float t=(w-.0625-float(i)*.0125)/.0011;L+=exp(-t*t)*(i==1?1.:.7);}L*=smoothstep(.052,.03,e)*(.6+.6*vn(vec2(p.x*60.,float(int(w*80.)))));}
  vec2 cr=vec2(e-uEye.x-.0165,y-ey+.001);float ra=length(cr),an=atan(cr.y,cr.x);if(cr.x>0.&&ra<.02)L+=.8*exp(-pow(sin(an*4.6+.5)/.22,2.))*smoothstep(.001,.005,ra)*smoothstep(.018,.009,ra)*smoothstep(1.,.6,abs(an));
  gH-=.00055*uReal*L;c*=1.-.13*uReal*min(L,1.);
  gH+=(.00016*v3(p*760.)+.0003*v3(p*300.))*near;
  // light hardly gets into the folds, and what does comes out red. Sharp edges catch some
  c*=mix(vec3(.45,.27,.23),vec3(1.),smoothstep(.05,.88,ao.r))*mix(vec3(.6,.47,.44),vec3(1.),smoothstep(.15,.95,ao.g));
  gGloss=max(gGloss,front*(.75*blob(q,vec2(0.,-.02),vec2(.013,.02))+.5*smoothstep(.035,.06,y)+.3*blob(q,vec2(.046,.0),vec2(.016,.01))));
  // a scalp that shines, with thin hair combed across it
  vec3 h=normalize(p-vec3(0.,.765,-.01));float f=atan(h.x,h.z),el=asin(clamp(h.y,-1.,1.))*57.29578,b0=hairline0(f),in1=smoothstep(b0+1.,b0+9.,el)*uBare;
  if(in1>0.){float r=el*.95+3.*sin(p.x*26.+.6)+p.x*60.,s=vn(vec2(r,p.x*13.)),s2=vn(vec2(r*2.7+9.,p.x*19.+5.)),k=in1*smoothstep(.42,.72,s*.55+s2*.45)*smoothstep(b0+4.,b0+22.,el);c=mix(c,uHair*.85,k*.75);gH+=.0004*k;gSkin*=1.-.7*k;}
}
// bare hands
void bare(inout vec3 c){
  vec3 m=c,p=vO;vec2 a=armUV(p);float n=smoothstep(.45,.62,m.r),k=m.g;
  c=uSkin*(.93+.14*v3(p*70.));c=mix(c,c*vec3(1.13,.78,.73),clamp(k*.42+.25*smoothstep(.5,.8,v3(p*110.)),0.,1.));
  float back=step(0.,a.y),u=a.x-.5;c=mix(c,c*vec3(1.08,.88,.84),(1.-back)*.5);
  float near=1.-smoothstep(.0004,.0014,gW);
  gH+=near*(.0002*v3(p*620.)-.0003*k*v3(vec3(u*900.,p.z*120.,2.))*back);
  c=mix(c,vec3(.80,.53,.46)*mix(.55,1.,uSkin.r),n);c=mix(c,vec3(.83,.72,.64),n*smoothstep(.93,.99,m.r));c*=1.-.35*smoothstep(.12,.4,m.r)*(1.-n);gH+=.0005*n;gSkin=1.;gGloss=.75*n;
}
// silk with slanting stripes. What is blue in the colour is the lanyard
void silk(inout vec3 c){
  vec3 m=c,p=vO;float w=fwidth(p.y+p.x)+1e-5,t=abs(fract((p.y+p.x*.85)*21.)-.5);c=uTrim;c=mix(c,mix(uTrim,vec3(.75,.7,.55),.75),smoothstep(.1+w*21.,.1-w*21.,t));c=mix(c,uTrim*.45,smoothstep(.03,.0,abs(t-.13))*.8);
  if(m.b>m.r+.1)c=vec3(.03,.10,.24);else gGloss=.55;
  c*=.94+.1*sin((p.y-p.x)*2600.)*(1.-smoothstep(.0003,.0008,gW));
}
// a fine knit with ribbed edges and an open neck, for cut 5. False where the slacks begin
bool sweater(inout vec3 c){
  vec3 p=vO;float e=abs(p.x),y=p.y,z=p.z;vec2 a=armUV(p);float u=a.x;bool arm=u>-.03&&a.y>-.085&&y>-.1;
  if(!arm&&y<-.027)return false;
  float nk=mix(length(vec2(e,(.565-y)*1.5))-.07,e-.56*(y-.425),smoothstep(-.045,.01,z)),fine=1.-smoothstep(.0005,.0016,gW),l=arm?u:y,s=arm?z:p.x+z*.6;
  if(!arm&&y>.4&&nk<0.){c=uSkin*vec3(.86,.74,.7)*(.95+.09*v3(p*60.));c*=1.-.35*smoothstep(-.012,0.,nk);gSkin=1.;gCloth=0.;return true;}
  c=uSuit;
  float rib=max(max(arm?ed(.445-u):ed(y-.022),(arm||y<.4)?0.:ed(nk-.0105)),0.);
  float k=mix(sin(s*1500.)*.5+.35*sin(l*1900.+3.*sin(s*750.)),sin((y>.4&&!arm?atan(p.x,z)*.06:s)*1050.),rib);
  gH+=.00035*k*fine+.0011*rib;c*=1.+.13*k*fine;c*=.93+.13*vn(p.xy*21.+p.z*13.);
  float edge=arm?u-.445:y<.4?y-.022:nk-.0105;c*=1.-.3*exp(-edge*edge/.0000016);
  if(!arm&&y>.41)c*=1.-.25*exp(-pow(lineTo(vec2(e,y),vec2(.137,.49),vec2(.15,.35))/.0016,2.));
  gCloth=1.;return true;
}
// shirt, belt, slacks and shoes: kind 40 for whoever has cut 4
void office(inout vec3 c){
  gSew=.42;
  if(uCut>4.5&&vO.y>-.03&&sweater(c))return;
  vec3 p=vO;float e=abs(p.x),y=p.y,z=p.z;vec2 a=armUV(p);float u=a.x,v=a.y,fine=1.-smoothstep(.0004,.0013,gW),g=0.;bool arm=u>-.03&&v>-.085&&y>-.1;
  if(arm||y>.0625){
    c=uSuit;float s=arm?z:p.x;c*=mix(.985,.93+.11*smoothstep(-.3,.3,sin(s*1150.)),fine);                     // a faint stripe
    if(arm){float q=u-.4365;sew(c,q,z);if(u>.43)c*=1.02;
      vec2 b=vec2(u-.468,z-.012);if(v<0.){float r=length(b)-.0048;c=mix(c,vec3(.8,.8,.77),ed(r));gH+=.0011*smoothstep(.0008,-.0008,r);}}
    else{
      if(z>0.){sew(c,e-.0165,y);float r=length(vec2(p.x,fract((y-.02)/.085)*.085-.0425))-.0052;c=mix(c,vec3(.82,.82,.79),ed(r));gH+=.0012*smoothstep(.0008,-.0008,r);
        vec2 k=abs(vec2(p.x-.083,y-.318))-vec2(.03,.036);float pk=max(max(k.x,k.y),k.x+k.y-.008-.03*step(.318,y));gH+=.0011*smoothstep(.0008,-.0008,pk);sew(c,pk+.002,p.x+y);if(pk<0.)c*=1.-.25*exp(-pow((y-.3535)/.0012,2.));sew(c,y-.343+max(0.,k.x+.001)*9.,p.x);}
      sew(c,y-.452-.35*max(0.,z)+.1*max(0.,-z)-.02*step(z,0.),p.x);
      if(y>.41)sew(c,lineTo(vec2(e,y),vec2(.137,.49),vec2(.15,.35)),y);
    }
    if(y>.52)c*=.86;
  }else if(y>.028&&uCut<4.5){c=vec3(.052,.026,.014);g=.55;gH+=.002*smoothstep(.0175,.0155,abs(y-.0453));sew(c,abs(y-.0453)-.0125,p.x+z);
  }else if(y>-.856+.12*z){
    vec3 cl=vec3(.043,.049,.062);c=cl*(.9+.2*v3(p*46.));c*=mix(1.,.88+.24*vn(vec2(p.x*900.+p.z*700.,y*160.)),fine);
    float lx=e-.09;if(y<-.1&&abs(lx)<.02){gH+=.0024*exp(-lx*lx/.000012);c*=1.+.25*exp(-lx*lx/.000006);}                         // the crease
    if(z>0.&&y>-.13){float q=e-.112+.33*(y-.03);sew(c,q,y);if(e<.03)sew(c,p.x-.012-smoothstep(-.08,-.11,y)*-.012,y);}
    if(abs(z+.004)<.02&&lx>0.)sew(c,z+.004,y);
    for(int i=0;i<2;i++){float q=(e-(i==0?.055:.125))/.007;if(y>.012)c=mix(c,cl*.7,smoothstep(1.1,.9,abs(q)));}
  }else{c=vec3(.05,.024,.013);g=.75;float so=y+.909;c=mix(c,vec3(.016),ed(so));gH+=.0011*smoothstep(.001,-.001,so);
    float toe=.128-z;if(so>0.){sew(c,toe-.6*pow(abs(e-.0955),1.5)*4.,p.x);float lc=abs(fract((z-.03)/.0125)-.5)*.0125;if(z>.03&&z<.085&&abs(e-.094)<.016){c*=1.-.5*exp(-pow(lc/.002,2.));gH+=.0012*exp(-pow(lc/.002,2.));}}}
  float q=1.-smoothstep(.00025,.0007,gW),n=vn(p.xy*21.+p.z*13.);c*=.95+.09*n;c*=1.+q*(1.-g)*.07*sin(p.y*3300.)*sin((p.x+p.z)*3300.);gCloth=1.-g;gGloss=g;
}
`;
return{EYE,MOUTH,thin,shapes,PAINT}
})();
