/* ---------- The ruins of Atlantis: how they look, and when they are made ----------
   js/atlantis.js has the shapes. Here: the old stone and gold (one effect), the crystals' light, the great light in the
   temple, the ring of fish round it, and everything that grows on the ruins.
   Nothing is made until you come within MAKE metres; then it is made a few milliseconds a frame.
   RUINS.step(dt,t) every frame. RUINS.go() takes you there (TRAVEL has the button on the map in dev mode). */
const RUINS=(()=>{
const A=ATLANTIS,P=A.PLAN,MAKE=460,SEEN=310;
const g=new T.Group,moving=new T.Group;
g.position.set(P.at[0],P.y,P.at[1]);
g.rotation.y=P.ry;
g.visible=false;
g.add(moving);
scene.add(g);

/* ---------- old stone, old gold, mosaics and crystals ---------- */
const NL=coarse?3:6;
const uL={value:Array.from({length:NL},()=>new T.Vector4(0,-900,0,1))},uLc={value:Array.from({length:NL},()=>new T.Vector3)},uPulse={value:1},uFoot={value:-P.y};
const mRuin=wet(std({envMapIntensity:.4}),{kinds:'stone'});
{
const first=mRuin.onBeforeCompile;
mRuin.onBeforeCompile=s=>{
  first(s);
  Object.assign(s.uniforms,{uL,uLc,uPulse,uFoot});
  // how dim it is indoors is blended from corner to corner. One value for each triangle showed as rows of dark spikes
  s.vertexShader=s.vertexShader.replace('void main() {','varying float vDk;\nvoid main() {').replace('vMk=vec3(','vDk=mk.x;vMk=vec3(');
  s.fragmentShader='varying float vDk;float gDk;\n'+s.fragmentShader.replaceAll('vMk.x','gDk').replace('void main() {','void main() {\n gDk=vMk.x>.001?vMk.x:min(vDk,0.);');
  const LOOK=`
uniform vec4 uL[${NL}];uniform vec3 uLc[${NL}];uniform float uPulse,uFoot;
float gA,gB,gG,gZ; // how deep in a groove this dot is, how overgrown, how golden
float seg2(vec2 p,vec2 a,vec2 b){vec2 q=p-a,d=b-a;return length(q-d*clamp(dot(q,d)/dot(d,d),0.,1.));}
// the carved key pattern: how far from its line
float keyed(vec2 u){u.x=fract(u.x/1.15)*1.15;u.y=(u.y-.17)/.66;
  float d=min(seg2(u,vec2(.0,.0),vec2(1.15,.0)),seg2(u,vec2(.12,.0),vec2(.12,1.)));
  d=min(d,seg2(u,vec2(.12,1.),vec2(.96,1.)));d=min(d,seg2(u,vec2(.96,1.),vec2(.96,.32)));
  d=min(d,seg2(u,vec2(.96,.32),vec2(.42,.32)));return min(d,seg2(u,vec2(.42,.32),vec2(.42,.68)));}
// lines between the blocks: 1 in a joint
float joints(vec2 u,vec2 size,float w){vec2 g=u/size;g.x+=.5*mod(floor(g.y),2.)+.13*h1(vec2(floor(g.y),3.));vec2 e=(.5-abs(fract(g)-.5))*size;return 1.-smoothstep(w*.35,w,min(e.x,e.y));}
// old planks, for the galleon: 1 in the gap between two of them
vec2 board(vec2 u){float r=floor(u.y/.46);return vec2(u.x/12.+h1(vec2(r,5.))*7.,r);}
float gaps(vec2 u,float w){vec2 b=board(u);float e=(.5-abs(fract(u.y/.46)-.5))*.46,x=(.5-abs(fract(b.x)-.5))*12.*2.2;return 1.-smoothstep(w*.3,w,min(e,x));}
// a heap of coins: which one is on top here (how high it lies, its number, how far from its middle)
// barnacles: rings of all sizes that never line up
float barn(vec2 u){vec2 i=floor(u),f=u-i;float b=0.;
  for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(float(x),float(y));float a=h1(i+g+3.),e=h1(i+g+29.),r=.14+.34*a*a;float l=length(g+vec2(a,e)-f)/r;b=max(b,step(.35,h1(i+g+51.))*(1.-smoothstep(.75,1.,l))*(.35+.65*smoothstep(.1,.45,l)));}
  return b;}
vec3 coin(vec2 u){vec2 i=floor(u),f=u-i;vec3 b=vec3(-1.,0.,1.);
  for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(float(x),float(y));float a=h1(i+g),e=h1(i+g+17.);float l=length(g+.5+.6*(vec2(a,e)-.5)-f);if(l<.6&&e>b.x)b=vec3(e,a,l);}
  return b;}
// steel plates, for the carrier: how far this spot is from the side and the top of its plate, and the plate's number
vec3 plateAt(vec2 u,vec2 size){vec2 g=u/size;g.x+=.5*mod(floor(g.y),2.);vec2 e=(.5-abs(fract(g)-.5))*size;return vec3(e,h1(floor(g)+3.));}
vec2 plateOf(){return kd(57.)?vec2(5.2,1.2):vec2(2.4,1.25);}
float stoneH(vec3 w,vec2 u,float px){
  float n=v3(w*1.25),h=.11*n+.035*v3(w*4.7),nr=1.-smoothstep(.015,.07,px);
  if(nr>.01)h+=nr*(.014*v3(w*17.)-.012*smoothstep(.55,.95,v3(w*vec3(7.,13.,7.)+3.)));
  if(kd(40.))h-=.08*joints(u,vec2(3.4,1.55),.09)*(1.-smoothstep(.05,.3,px));
  if(kd(44.))h-=.05*joints(u,vec2(1.5,1.5),.06)*(1.-smoothstep(.05,.25,px));
  if(kd(41.)){float x=fract(u.x*20.)*2.-1.,f=1.-smoothstep(.12,.4,dotU.x*20.);h-=.085*(1.-x*x)*f+.05*(1.-smoothstep(.02,.05,abs(fract(u.y/2.6)-.02)*2.6));}
  if(kd(42.))h+=.13*smoothstep(.13,.07,keyed(u)*.66)+.1*smoothstep(.07,.03,min(u.y,1.-u.y));
  if(kd(43.)){vec2 q=u*vec2(1.,1.15);q.x+=.5*mod(floor(q.y),2.);vec2 f=fract(q);float e=clamp(px*5.,.1,.6);h=.055*f.y*(1.-smoothstep(1.-e,1.,f.y))-.09*smoothstep(.42,.5,abs(f.x-.5))*(1.-smoothstep(.05,.25,px))+.03*n+.02*v3(w*6.);}
  if(kd(47.))h-=.035*smoothstep(.022,.0,abs(v3(w*vec3(.6,.35,.6)+7.)+.12*v3(w*2.3)-.56))*smoothstep(.5,.66,v3(w*.23+2.));
  if(kd(50.)){vec2 b=board(u);h=.03*n-.045*gaps(u,.05)*(1.-smoothstep(.03,.2,px))-.03*pow(abs(fract(u.y/.46)-.5)*2.,5.)*nr+nr*.005*v3(vec3(u.x*5.,u.y*75.,b.y))+.02*h1(floor(b)+3.)+nr*.012*v3(vec3(u.x*1.1,u.y*26.,b.y*3.));}
  if(kd(51.)){vec3 q=coin(u*5.2);h=.05*max(q.x,0.)+.012*smoothstep(.6,.5,q.z)-.008*smoothstep(.48,.42,q.z)+.06*n;}
  if(kd(52.))h=.02*v3(w*4.)+nr*.008*v3(w*19.);
  if(kd(54.)||kd(57.)){vec3 q=plateAt(u,plateOf());float e=min(q.x,q.y);
    h=.012*n+.006*q.z-.018*(1.-smoothstep(.006,.02,e))*(1.-smoothstep(.02,.12,px));
    if(kd(57.))h+=.02*cos(u.x*5.236)*smoothstep(0.,.3,q.y);                                      // the plates sag between the ribs
    if(px<.03){vec2 r=vec2(abs(q.x-.07),(fract(u.y/.15)-.5)*.15),s=vec2(abs(q.y-.07),(fract(u.x/.15)-.5)*.15);h+=.011*smoothstep(.026,.012,min(length(r),length(s)))*(1.-smoothstep(.012,.03,px));}
    h+=nr*.004*v3(w*21.);}
  if(kd(60.)){float x=abs(fract(u.x/.38)-.5)*2.,y=fract(u.y/.62);h=.02*n+(.075*sqrt(max(0.,1.-x*x))+.035*y)*(1.-smoothstep(.06,.3,px));} // clay tiles, round ones in rows
  if(kd(61.)){float l=u.y/2.3;h=.05*n-.035*joints(u,vec2(.78,.29),.045)*(1.-smoothstep(.02,.12,px))-.05*smoothstep(.06,.0,abs(fract(l)-.5)*2.3)*(1.-smoothstep(.04,.3,px));} // brick, with a layer of reed mats every eighth row
  if(kd(62.)||kd(63.))h=.012*n-.016*joints(u*(kd(63.)?vec2(.8,.8):vec2(1.)),vec2(.72,.31),.03)*(1.-smoothstep(.015,.08,px));
  if(kd(55.))h=.035*n+nr*(.012*v3(w*9.)+.008*v3(w*26.));
  return h;}
void ruin(inout vec3 c){
  float px=max(dotW.x,max(dotW.y,dotW.z));
  float big=v3(vW*.17+3.),mid=v3(vW*.8),fine=v3(vW*4.1),near=1.-smoothstep(.02,.1,px);
  gA=0.;gB=0.;gG=0.;gZ=0.;
  if(kd(46.)||kd(45.)||kd(56.))return;
  bool steel=vMk.y>53.5&&vMk.y<57.5;
  if(kd(48.)){vec2 f=vU;c=mix(vec3(.012,.035,.045),vec3(.03,.16,.17),h1(floor(vO.xz*.7)));return;}
  if(kd(49.)){
    // pictures in small stones: a sun, fish, a trident and a ship, each with a border
    float id=floor((vU.x+2.)/4.);vec2 q=vec2(vU.x-id*4.,vU.y),f=fract(q*26.),p=(floor(q*26.)+.5)/26.;
    float r=length(p),a=atan(p.x,p.y),t=h1(floor(q*26.)+id*9.);
    vec3 gold=vec3(.85,.55,.14),deep=vec3(.03,.15,.30),sea=vec3(.07,.36,.42),pale=vec3(.80,.76,.64);
    c=mix(deep,sea,step(.5,fract(r*3.4)));
    if(id<.5){c=mix(c,gold,step(r,.30+.36*abs(fract(a*1.9099)-.5)*2.));c=mix(c,vec3(.72,.25,.10),step(r,.27));c=mix(c,gold,step(r,.18));}
    else if(id<1.5)for(int i=0;i<3;i++){vec2 e=p-vec2(i==1?-.12:.16,.42-.42*float(i));if(i==1)e.x=-e.x;
      float b=abs(e.y)-.15*(1.-e.x*e.x/.1),tl=max(abs(e.x+.38)-.09,abs(e.y)-.02-.9*max(0.,-.29-e.x));
      c=mix(c,i==1?vec3(.75,.30,.12):gold,step(min(max(b,abs(e.x)-.31),tl),0.));c=mix(c,deep,step(length(e-vec2(.19,.03)),.035));}
    else if(id<2.5){float x=abs(p.x),m=min(max(x-.045,abs(p.y)-.72),max(abs(x-.3)-.04,abs(p.y-.42)-.27));m=min(m,max(abs(p.y-.16)-.04,x-.33));m=min(m,max(abs(p.y-.66)-.11,abs(x-.3)-.1*(.77-p.y)*9.*.11*8.));c=mix(c,gold,step(m,0.));}
    else{float w=p.y+.38+.06*sin(p.x*13.);c=mix(vec3(.62,.44,.24),c,step(w,0.));
      c=mix(c,vec3(.36,.16,.08),step(max(abs(p.y+.22)-.12,abs(p.x)-.34-.9*(p.y+.22)),0.)*step(0.,w));c=mix(c,pale,step(max(abs(p.x)-.3+.1*p.y,abs(p.y-.26)-.24),0.));c=mix(c,vec3(.62,.14,.10),step(max(abs(p.x)-.3+.1*p.y,abs(p.y-.26)-.07),0.));}
    c=mix(c,mix(pale,deep,step(.5,fract(a*3.8197))),step(.84,r));
    c*=(.62+.55*t);
    vec2 g=min(f,1.-f);
    gA=(1.-smoothstep(.05,.14,min(g.x,g.y)))*.8*(1.-smoothstep(.3,.9,fwidth(q.x*26.)));
  }
  if(kd(53.)){ // leaded glass: lit from behind, each little pane its own shade
    vec2 q=vec2(vU.x+vU.y*.8,vU.x-vU.y*.8)/.46,f=abs(fract(q)-.5);float w=px/.46;
    gA=smoothstep(.43-w,.45+w,max(f.x,f.y))*(1.-smoothstep(.15,.6,w)*.6);
    c*=(.62+.6*h1(floor(q)))*mix(vec3(1.,.72,.4),vec3(1.),.6+.4*mid);return;}
  if(kd(58.)){ // shelves full of books, and here and there a stack of scrolls
    float r=floor(vU.y),y=fract(vU.y),q=floor(vU.x/1.02),k=h1(vec2(q,r+7.)),w=px/.1;vec3 leaf=vec3(.78,.68,.48);
    float e=vU.x/.102,i=floor(e),x=fract(e)-.5,n=h1(vec2(i,r)),top=.62+.26*h1(vec2(i,r+31.)),lie=step(.93,h1(vec2(floor(i/3.),r+3.)));
    vec3 b=n<.2?vec3(.42,.10,.09):n<.4?vec3(.06,.24,.27):n<.55?vec3(.52,.34,.11):n<.7?leaf*.8:n<.85?vec3(.10,.15,.32):vec3(.17,.24,.10);
    b=mix(b,vec3(.85,.55,.16),(step(abs(y-.2),.018)+step(abs(y-top+.1),.018))*step(.35,h1(vec2(i,r+11.)))*(1.-smoothstep(.3,1.,w)));
    b*=(.45+.75*sqrt(max(0.,1.-x*x*3.6)))*(.8+.3*fine);
    float on=step(y,top)*(1.-lie);
    if(k<.3){ // scrolls, seen from the end
      vec2 u=vec2(vU.x/.2,y*4.3);float row=floor(u.y);u.x+=.5*mod(row,2.);vec2 f=fract(u)-.5;float d=length(f),a=h1(floor(u)+r*3.);
      b=leaf*(.6+.5*a)*(.55+.45*sin(d*40.)*(1.-smoothstep(.2,.7,w)));b=mix(b,vec3(.7,.45,.13),step(d,.13));on=step(d,.47)*step(row,2.5)*step(.12,a);
    }
    c=mix(vec3(.035,.03,.028),b,on);gA=1.-on;return;}
  if(kd(59.)){ // books and scrolls you can take hold of: gold bands and a label on the back, rings on the end of a scroll
    float w=px/.05,x=vU.x-.5,y=vU.y,n=h1(floor(c.rg*97.)+floor(c.b*61.));
    if(vU.x<1.5){float s=1.-smoothstep(.25,.9,w);c=mix(c,vec3(.85,.55,.16),max(step(abs(y-.13),.02)+step(abs(y-.86),.02),step(abs(y-.62),.09)*step(abs(x),.3)*step(.5,n))*s);
      c*=.55+.6*sqrt(max(0.,1.-x*x*3.4));}
    else if(vU.x>3.5){float d=vU.x-4.;c*=.62+.4*sin(d*26.)*(1.-smoothstep(.2,.8,w));c=mix(c,vec3(.55,.33,.09),step(d,.2));}
    c*=.82+.3*fine;return;}
  float ins=mix(1.,.3,smoothstep(.0,.2,-gDk));
  vec3 base=c;
  c*=.72+.34*mid+.22*(fine-.5);
  if(!steel)c=mix(c,c*vec3(1.1,.95,.78),smoothstep(.45,.8,v3(vW*.33+20.))*.7);          // warmer veins
  if(kd(40.)){vec2 q=vU/vec2(3.4,1.55);float r=floor(q.y);q.x+=.5*mod(r,2.)+.13*h1(vec2(r,3.));c*=.9+.2*h1(vec2(floor(q.x),r)+floor(vMk.z*50.));gA=.62*joints(vU,vec2(3.4,1.55),.11)*(1.-smoothstep(.06,.4,px));}
  if(kd(41.)){float x=fract(vU.x*20.)*2.-1.;gA=.7*(1.-x*x)*(1.-smoothstep(.12,.5,dotU.x*20.));}
  if(kd(42.)){float d=keyed(vU)*.66,k=1.-smoothstep(.09,.12,d);gA=(1.-k)*.6;gG=k*smoothstep(.42,.55,v3(vW*1.1+5.))*.9;c=mix(c,vec3(.10,.27,.33)*(.6+.8*mid),(1.-k)*.55*smoothstep(.6,.35,big));}
  if(kd(44.)){
    // mosaics: rings and rays of blue, sea green and gold round the temple, half lost under the sand
    vec2 q=vU;float r=length(q),a=atan(q.x,q.y),tile=h1(floor(q*3.4));
    float w1=step(.5,fract(r*.24)),wave=smoothstep(.12,.0,abs(fract(r*.36+.09*sin(a*24.))-.5)-.14);
    float star=smoothstep(.0,.08,cos(a*16.)*.5+.5-fract(r*.12));
    if(r<56.&&!(r>24.&&r<29.||r>36.&&r<46.)){vec3 m=mix(vec3(.08,.24,.38),vec3(.12,.42,.42),star);m=mix(m,base*.95,wave);float gold=smoothstep(.035,.02,abs(fract(r*.12)-.5));m=mix(m,vec3(.75,.48,.13),gold);
      c=mix(c,m*(.65+.6*tile)*(.8+.3*mid),smoothstep(.3,.5,big+.2*mid)*.85*(r<24.?1.:smoothstep(.0,.6,min(r-29.,36.-r))+smoothstep(.0,.6,min(r-46.,54.-r))));
      gA=(1.-smoothstep(.04,.12,min(min(fract(q.x*3.4),1.-fract(q.x*3.4)),min(fract(q.y*3.4),1.-fract(q.y*3.4)))))*.5*near;}
    gA=max(gA,joints(vU,vec2(1.5,1.5),.07)*(1.-smoothstep(.06,.4,px)));}
  if(kd(61.)){vec2 q=vU/vec2(.78,.29);float r=floor(q.y);q.x+=.5*mod(r,2.)+.13*h1(vec2(r,3.));float f=1.-smoothstep(.04,.3,px);
    c*=mix(1.,.8+.42*h1(vec2(floor(q.x),r)),f);c*=.9+.2*h1(vec2(floor(vU.y/2.3+.5),7.));gA=max(.5*joints(vU,vec2(.78,.29),.05)*(1.-smoothstep(.03,.16,px)),.42*smoothstep(.09,.02,abs(fract(vU.y/2.3)-.5)*2.3)*(1.-smoothstep(.1,.6,px)));}
  if(kd(62.)||kd(63.)){
    // glazed brick, and a band of daisies between two rows of teeth. Here and there the glaze has come off
    vec2 b=kd(63.)?vU*.8:vU;vec2 q=b/vec2(.72,.31);float r=floor(q.y);q.x+=.5*mod(r,2.)+.13*h1(vec2(r,3.));
    if(kd(63.)){float w=max(dotU.x,dotU.y)*1.2+.012;vec2 p=vec2(fract(vU.x)-.5,vU.y-.5);float d=length(p),a=atan(p.x,p.y),e=abs(p.y);
      float pet=.235+.05*cos(a*10.);c=mix(c,vec3(1.,.93,.78),smoothstep(w,-w,d-pet));c=mix(c,vec3(.98,.62,.10),smoothstep(w,-w,d-.095));
      float t=abs(fract(vU.x*4.)-.5)*.16;c=mix(c,mix(vec3(1.,.93,.78),vec3(.98,.62,.10),step(.0,p.y)),smoothstep(-w,w,e-.40+t));c=mix(c,vec3(.05,.07,.10),smoothstep(w,0.,abs(e-.345)-.012)*.8);}
    c*=mix(1.,.74+.5*h1(vec2(floor(q.x),r)+3.),1.-smoothstep(.05,.4,px));
    float off=smoothstep(.60,.66,v3(vW*.55+80.)*.62+mid*.25+(fine-.5)*.3+.12*h1(vec2(floor(q.x),r)+9.));
    c=mix(c,vec3(.50,.33,.18)*(.7+.5*fine),off*.85);gZ=1.-off;gA=.45*joints(b,vec2(.72,.31),.035)*(1.-smoothstep(.02,.12,px));}
  if(kd(60.)){vec2 q=floor(vU/vec2(.38,.62));float x=abs(fract(vU.x/.38)-.5)*2.,f=1.-smoothstep(.1,.45,px);c*=.8+.42*h1(q+5.);gA=f*max(.85*smoothstep(.62,1.,x),.6*smoothstep(.12,.0,fract(vU.y/.62)));}
  if(kd(50.)){vec2 b=floor(board(vU));float g=1.-smoothstep(.02,.14,px),gr=v3(vec3(vU.x*.7,vU.y*17.,b.y*3.));c*=(.66+.6*h1(b+9.))*mix(1.,.68+.6*gr,g);
    gA=.85*gaps(vU,.055)*(1.-smoothstep(.04,.3,px));}
  if(kd(51.)){vec3 q=coin(vU*5.2);float g=1.-smoothstep(.05,.2,px);c=mix(vec3(.9,.55,.15),q.y>.86?vec3(.75,.76,.74):mix(vec3(.95,.55,.13),vec3(1.,.76,.32),q.y),g)*(.55+.55*max(q.x,.1))*(1.-.45*g*smoothstep(.5,.6,q.z));gG=1.;}
  if(kd(52.)){float old=smoothstep(.5,.72,v3(vW*.7+11.)*.5+mid*.3+fine*.25-.1*vUp);c=mix(base*mix(vec3(1.05,.92,.75),vec3(1.12,1.1,1.05),fine)*(.8+.35*mid),mix(vec3(.10,.40,.36),vec3(.24,.56,.47),fine)*(.55+.6*mid),old*.8*ins);gG=1.-old*.8*ins;}
  if(kd(43.)){
    float old=smoothstep(.38,.62,v3(vW*.55+11.)*.6+big*.25+fine*.2-.12*vUp);
    vec2 q=vU*vec2(1.,1.15);q.x+=.5*mod(floor(q.y),2.);float ed=smoothstep(.36,.5,abs(fract(q.x)-.5))*.7+smoothstep(.14,.0,fract(q.y))*.7;ed*=1.-smoothstep(.15,.6,dotU.x+dotU.y*1.15);
    vec3 au=mix(vec3(.95,.58,.16),vec3(1.,.74,.32),fine)*(.75+.4*h1(floor(q)));
    c=mix(au,mix(vec3(.10,.42,.38),vec3(.26,.62,.52),fine)*(.55+.6*mid),old);gG=1.-old;gA=ed*.7;}
  float streak=v3(vec3(vW.x*1.7,vW.y*.13,vW.z*1.7)+9.);
  if(kd(57.)){ // dazzle paint: great slabs of light and dark, so that nobody could tell which way she was going
    float w=px*.7+.02,a=fract((vU.x+vU.y*1.9)/31.),b=fract((vU.x-vU.y*2.6)/23.+.3);
    float s1=smoothstep(0.,w/31.,a)*(1.-smoothstep(.40,.40+w/31.,a)),s2=smoothstep(0.,w/23.,b)*(1.-smoothstep(.34,.34+w/23.,b));
    c*=mix(mix(vec3(1.),vec3(.27,.33,.42),s1),mix(vec3(1.75,1.72,1.66),vec3(.62,.72,.84),s1),s2);}
  if(steel){
    vec3 q=plateAt(vU,plateOf());float e=min(q.x,q.y),far1=1.-smoothstep(.06,.5,px),raw=kd(55.)?1.:0.;
    c*=(raw>.5?1.:.93+.14*q.z);
    float r=v3(vW*.47+31.)*.5+mid*.3+fine*.2+(1.-raw)*far1*.07*(1.-smoothstep(.0,.16,e))+.05*max(0.,vUp);
    float rust=smoothstep(mix(.60,.50,raw),mix(.70,.66,raw),r)*mix(.95,.6,smoothstep(.0,.2,-gDk));
    float run=(1.-abs(vUp))*smoothstep(.55,.8,v3(vec3(vW.x*2.6,vW.y*.22,vW.z*2.6)+60.))*mix(.6,.35,smoothstep(.0,.2,-gDk));
    c=mix(c,c*vec3(.86,.58,.40),run);
    c=mix(c,mix(vec3(.13,.055,.03),vec3(.36,.17,.075),fine)*(.7+.6*mid),rust*.88);
    if(raw<.5)gA=.5*(1.-smoothstep(.006,.024,e))*(1.-smoothstep(.02,.16,px));}
  if(!kd(43.)&&!kd(51.)&&!kd(52.)){
    c*=mix(1.,.42,gA);
    c=mix(c,c*vec3(.50,.60,.50),smoothstep(.5,.78,streak)*(1.-abs(vUp))*(steel?.4:gZ>.5?.3:.75));                 // dark runs down the walls
    float foot=smoothstep(3.5,.0,vW.y+uFoot);
    // green on whatever faces up, and thick at the foot of the walls
    gB=smoothstep(.52,.74,mid*.5+big*.5+.2*vUp+.16*foot-.06*gA)*smoothstep(-.45,.35,vUp+foot*.5)*(kd(44.)||kd(60.)?.55:kd(61.)?.6:kd(62.)||kd(63.)?.32:kd(42.)?.3:kd(50.)?.62*ins:steel?.38*ins:ins);
    c=mix(c,mix(vec3(.055,.13,.07),vec3(.20,.30,.09),fine)*(.8+.5*v3(vW*9.)),gB*.82);
    // crusts of living colour: rose, orange and violet
    float cr=v3(vW*.42+41.),hue=v3(vW*.21+70.)+(mid-.5)*.12+(fine-.5)*.05,sp=smoothstep(.665,.70,cr*.72+mid*.3+(fine-.5)*.22)*(kd(44.)||kd(49.)||kd(61.)||gZ>.5?.25:kd(47.)?.45:1.)*ins*(kd(50.)?.8:steel?.4:1.);
    vec3 liv=mix(mix(vec3(.62,.15,.22),vec3(.74,.34,.1),smoothstep(.425,.455,hue)),vec3(.34,.17,.46),smoothstep(.605,.635,hue));
    c=mix(c,liv*(.55+.9*fine),sp*.7);
    if(near>.02&&!kd(49.)&&ins>.5){bool ba=kd(50.)||steel||kd(61.)||kd(62.)||kd(63.);float b=ba?barn(vU*7.):polyp(vW*.38);c=mix(c,vec3(.72,.68,.58)*(.45+.7*b),near*(ba?smoothstep(.62,.78,v3(vW*.9+15.))*(1.-smoothstep(.012,.04,px)):smoothstep(.55,.75,v3(vW*1.1+15.))*(1.-smoothstep(.01,.04,px)))*smoothstep(.25,.6,b)*.75);}
    // sand that settled on the floors
    float sd=smoothstep(.75,.95,vUp)*smoothstep(.5,.72,v3(vW*vec3(.23,.4,.23)+50.)+.15*foot);c=mix(c,vec3(.72,.62,.44)*(.8+.25*fine),sd*.85*(kd(60.)?.25:kd(50.)?.6*ins:kd(47.)&&ins<.5?.22:1.));}
  if(gG>0.&&!kd(43.)&&!kd(51.)&&!kd(52.))c=mix(c,vec3(.92,.58,.17)*(.7+.5*fine),gG);
}
`;
  s.fragmentShader=s.fragmentShader
    .replace('void main() {',LOOK+'void main() {')
    .replace('surf(diffuseColor.rgb);','ruin(diffuseColor.rgb);')
    .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n')
    .replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\n if(gG>.01){roughnessFactor=mix(roughnessFactor,.34,gG);}else roughnessFactor=gZ>.01?mix(.8,.22,gZ):kd(46.)||kd(56.)?.12:vMk.y>53.5?.6:.88;')
    .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n metalnessFactor=gG*.72;')
    .replace('#include <lights_physical_fragment>',`{
      vec3 wx=dFdx(vW),wy=dFdy(vW);vec2 ux=dFdx(vU),uy=dFdy(vU);float px=max(length(wx),length(wy)),fz=1.-smoothstep(.08,.6,px);
      if(fz>.01&&vMk.y>39.&&(vMk.y<44.5||vMk.y>49.5&&vMk.y<52.5||vMk.y>53.5&&vMk.y<57.5&&!kd(56.))||(kd(47.)||vMk.y>59.5&&vMk.y<63.5)&&fz>.01){
        if(length(ux)+length(uy)>2.){ux=vec2(0.);uy=vec2(0.);} // the seam where a round thing closes
        float st=max(1.,.012/max(1e-6,min(length(wx),length(wy))));
        // one copy of stoneH, run three times (see uTri in graphics.js)
        vec3 bh=vec3(0.);
        for(int i=0;i<uTri;i++){float ax=i==1?st:0.,ay=i==2?st:0.;bh[i]=stoneH(vW+wx*ax+wy*ay,vU+ux*ax+uy*ay,px);}
        float bx=(bh.y-bh.x)/st,by=(bh.z-bh.x)/st;
        vec3 r1=cross(sy,normal),r2=cross(normal,sx);float dt=dot(sx,r1);
        normal=normalize(abs(dt)*normal-sign(dt)*fz*(bx*r1+by*r2));}}
      #include <lights_physical_fragment>`)
    .replace('if(broken(outgoingLight))',`
      vec3 wn=normalize((vec4(normal,0.)*viewMatrix).xyz),vd=normalize(cameraPosition-vW);
      // it is dim in the hall under the temple, so its own lamps show
      float hall=(1.-smoothstep(22.,23.3,length(vW.xz-vec2(${P.at[0].toFixed(1)},${P.at[1].toFixed(1)}))))*step(${(P.y+P.t1[1]-.1).toFixed(2)},vW.y)*step(vW.y,${(P.y+P.t2[1]-.6).toFixed(2)});
      if(vMk.y<44.5||kd(47.)||kd(49.))outgoingLight*=1.-.55*hall;
      if(gDk<0.)outgoingLight=max(vec3(0.),outgoingLight-diffuseColor.rgb*gDk*uGlow)*(1.+gDk); // indoors in the galleon
      if(kd(53.))outgoingLight=mix(diffuseColor.rgb*mix(2.1,1.35,uDay)*(.9+.1*sin(uT*1.3+floor(vMk.z*50.))),vec3(.03,.025,.02),gA);
      else if(kd(46.)){float f=pow(1.-abs(dot(wn,vd)),2.),q=v3(vO*1.7+vec3(0.,-uT*.25,0.));outgoingLight=outgoingLight*.25+vColor.rgb*(.28+.7*q+1.5*f)*uPulse*mix(1.35,.95,uDay);}
      else if(kd(56.))outgoingLight+=vec3(.10,.26,.32)*pow(1.-abs(dot(wn,vd)),2.5)*(gDk<-.01?.5:1.)*mix(.35,1.,uDay);
      else if(kd(45.)){float w=.5+.5*sin(vU.x*.55-uT*1.6);outgoingLight=mix(outgoingLight*vec3(.9,.45,.4),vColor.rgb*(.62+.95*w*w)*uPulse,vU.y);}
      else if(kd(48.)){float a=h1(vec2(floor(vMk.z*50.),7.));float g=vU.y;outgoingLight+=mix(vec3(.02,.22,.22),vec3(.5,.26,.07),step(.6,a))*(.25+.9*(1.-g))*step(.3,a)*(.8+.2*sin(uT*.7+a*40.))*uPulse;}
      else for(int i=0;i<${NL};i++){vec3 L=uL[i].xyz-vW;float d=length(L),r=uL[i].w,q=max(0.,1.-d/r);if(i==0)q*=1.-.5*hall;
        outgoingLight+=diffuseColor.rgb*mix(uLc[i],vec3(1.,.84,.6)*dot(uLc[i],vec3(.27)),gG*.8)*q*q/(1.+d*d*.012)*(.12+.88*max(0.,dot(wn,L/max(d,.01))))*(1.-.5*gA);}
      if(!kd(45.)&&!kd(46.)&&!kd(48.)&&!kd(53.))outgoingLight*=mix(1.75,1.12,smoothstep(-40.,5.,vW.y)); // the sun reaches the old stone
      if(broken(outgoingLight))`)
};
mRuin.customProgramCacheKey=()=>'ruin'+NL;
}
// the pillar of light over the temple, and the soft glow inside it
const mBeam=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,uniforms:{uT:U.uT,uDay:U.uDay,fd:{value:.005},k:{value:1}},
  vertexShader:'varying vec2 v;varying vec3 n,p;void main(){v=uv;vec4 q=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;p=q.xyz;gl_Position=projectionMatrix*q;}',
  fragmentShader:`uniform float uT,uDay,fd,k;varying vec2 v;varying vec3 n,p;
  void main(){float e=pow(abs(dot(normalize(n),normalize(p))),3.2),d=length(p);
    float s=.62+.38*sin(v.x*50.3+sin(uT*.3+v.x*12.57)*1.5+v.y*2.)*sin(v.x*18.85-uT*.5);
    float up=.75+.25*sin(v.y*26.-uT*1.9);
    float f=exp(-fd*fd*d*d*.55)*smoothstep(2.,9.,d);
    gl_FragColor=vec4(mix(vec3(.25,.95,.85),vec3(1.,.86,.55),smoothstep(.35,.0,v.y)*.35)*e*s*up*f*k*smoothstep(0.,.05,v.y)*pow(1.-v.y,1.9)*mix(1.1,.62,uDay),1.);}`});

/* ---------- the parts that turn ---------- */
let heart=null,beam=null,rings=[],globe=[],fish=null,gliders=[];
const [HX,HY,HZ]=A.heart;
function heartOf(){
  const add=(k,o={})=>{const m=new T.Mesh(k.geo(),mRuin);m.position.set(HX,HY,HZ);m.castShadow=!!o.shadow;moving.add(m);return m};
  const shardK=(k,r,h,x,y,z,rx,rz)=>{const q=new T.CylinderGeometry(r*.62,r,h*.5,6,1).toNonIndexed(),a=new T.ConeGeometry(r*.62,h*.42,6,1).toNonIndexed(),b=new T.CylinderGeometry(r,r*.1,h*.4,6,1).toNonIndexed();
    for(const[e,Y]of[[q,0],[a,h*.46],[b,-h*.45]]){e.computeVertexNormals();e.translate(0,Y,0);k.add(e,'#5ff5e2',.6,k.m(x,y,z,rx,0,rz),46)}};
  const c=new Kit;
  shardK(c,1.15,6.4,0,0,0,0,0);
  for(let i=0;i<6;i++){const a=i/6*PI*2;shardK(c,.42,2.5+(i%2)*.9,Math.sin(a)*1.15,-.4+(i%3)*.35,Math.cos(a)*1.15,Math.cos(a)*.35,-Math.sin(a)*.35)}
  heart=add(c);
  const hoop=(R,w,n,list)=>{
    const k=new Kit;
    k.add(new T.TorusGeometry(R,w*.55,6,coarse?48:96),'#d8a13c',0,null,43);
    const band=new T.CylinderGeometry(R,R,w*3,coarse?48:96,1,true);
    band.rotateX(PI/2);
    const u=band.attributes.uv;for(let i=0;i<u.count;i++)u.setX(i,u.getX(i)*n);
    k.add(band.clone(),'#d8a13c',0,null,42);
    const inn=band;inn.index.array.reverse();const q=inn.attributes.normal.array;for(let i=0;i<q.length;i++)q[i]*=-1;
    k.add(inn,'#d8a13c',0,k.m(0,0,0,0,0,0,.985,.985,1),42);
    for(let i=0;i<8;i++){const a=i/8*PI*2;k.sp(w*.62,Math.sin(a)*R,Math.cos(a)*R,w*1.6,'#7dfbe8',.6,1,1,.5,8)}
    k.A.m.forEach((v,i)=>{if(i%3==1&&v==5)k.A.m[i]=46});
    list.push(add(k))
  };
  for(const q of[[4.1,.2,24],[5.1,.24,30],[6.2,.28,36]])hoop(...q,rings);
  // the golden globe on the observatory: five hoops, one inside the other, round a small sun
  const[gx,gy,gz,gr]=A.globe;
  for(const[i,n]of[44,40,34,28].entries())hoop(gr*(1-i*.17),.62-i*.08,n,globe);
  const sun=new Kit;
  sun.add(new T.SphereGeometry(1.5,coarse?16:32,coarse?10:20),'#d8a13c',0,null,43);
  for(let i=0;i<14;i++){const y=1-(i+.5)/7,q=Math.sqrt(1-y*y),a=i*2.4;sun.sp(.26,Math.sin(a)*q*1.5,y*1.5,Math.cos(a)*q*1.5,'#7dfbe8',.6,1,1,1,8)}
  sun.A.m.forEach((v,i)=>{if(i%3==1&&v==5)sun.A.m[i]=46});
  globe.push(add(sun));
  for(const m of globe)m.position.set(gx,gy,gz);
  const b=new T.CylinderGeometry(7.5,3,66,48,1,true);
  b.translate(0,33,0);
  beam=new T.Mesh(b,mBeam);
  beam.position.set(HX,HY-2,HZ);
  beam.renderOrder=3;
  moving.add(beam);
  const b2=new T.Mesh(new T.CylinderGeometry(2.4,1.3,66,24,1,true).translate(0,33,0),mBeam);
  b2.position.copy(beam.position);b2.renderOrder=3;
  moving.add(b2);
  // its light falls through the round opening into the hall below
  const down=new T.CylinderGeometry(3.4,4.6,18,48,1,true),u=down.attributes.uv;
  for(let i=0;i<u.count;i++)u.setY(i,.06+(1-u.getY(i))*.72);
  const b3=new T.Mesh(down,mBeam);
  b3.position.set(HX,HY-12.4,HZ);
  b3.renderOrder=3;
  moving.add(b3)
}
/* a great ring of fish that turns slowly round the light */
function fishOf(){
  const n=coarse?110:460,from=schools[3].full,geo=new T.BufferGeometry;
  for(const k in from.attributes)if(k!='fi')geo.setAttribute(k,from.attributes[k]);
  geo.setIndex(from.index);
  const im=new T.InstancedMesh(geo,mFish,n);
  im.frustumCulled=false;
  moving.add(im);
  fish={im,fi:strokes(im,n),n,
    // the first few swim round the hall under the temple instead
    low:coarse?10:34,
    f:Array.from({length:n},(_,i)=>{const h=(i+R())/n;return{a:R()*PI*2,h,r:R(),w:R()*PI*2,s:.62+R()*.5,p:R()*20}})};
  const from2=rays[0];
  for(let i=0;i<3;i++){const m=new T.Mesh(from2.geometry,mFlap);const f=new T.Mesh(from2.children[0].geometry,mFlap);m.add(f);m.scale.setScalar(1.15+i*.3);moving.add(m);gliders.push(m)}
}
const fo=new T.Object3D;
fo.rotation.order='YXZ';
function fishStep(dt,t){
  for(const[i,f]of fish.f.entries()){
    // a loose ribbon round the columns, that climbs and thins toward the light
    if(i<fish.low){
      const q=9.4+f.r*4.6;
      f.a-=dt*1.5/q;
      fo.position.set(HX+Math.sin(f.a)*q,P.t1[1]+3+f.h*fish.n/fish.low*3+Math.sin(t*.4+f.w)*.5,HZ+Math.cos(f.a)*q);
      fo.rotation.set(0,f.a-PI/2,.12);
      fo.scale.setScalar(f.s*.5);
      fo.updateMatrix();
      fish.im.setMatrixAt(i,fo.matrix);
      f.p+=dt*6;
      fish.fi.setXYZ(i,f.p%(4*PI),.62,.3);
      continue
    }
    const up=f.h,wide=mix(31,11,ss(.55,1,up))+(f.r-.5)*5+Math.sin(t*.23+up*5)*1.6,pace=mix(3.6,2.8,f.r);
    f.a+=dt*pace/wide;
    const y=HY-2+ss(.4,1,up)*25+Math.sin(f.a*2+up*2)*2.6+(Math.sin(f.w)+Math.sin(t*.5+f.w))*1.5,x=Math.sin(f.a)*wide,z=Math.cos(f.a)*wide;
    fo.position.set(HX+x,y,HZ+z);
    fo.rotation.set(Math.sin(t*.5+f.w)*.08,f.a+PI/2,-.28);
    fo.scale.setScalar(f.s);
    fo.updateMatrix();
    fish.im.setMatrixAt(i,fo.matrix);
    f.p+=dt*(6+pace*1.6);
    fish.fi.setXYZ(i,f.p%(4*PI),.62,.3)
  }
  fish.im.instanceMatrix.needsUpdate=true;
  fish.fi.needsUpdate=true;
  for(const[i,m]of gliders.entries()){
    const a=-t*(.075-.012*i)+i*2.2,r=34+i*11;
    m.rotation.order='YXZ';
    m.position.set(Math.sin(a)*r,48+i*9+Math.sin(t*.2+i*2)*3,Math.cos(a)*r-8);
    m.rotation.set(0,a-PI/2,.24)
  }
}

/* ---------- everything that grows there ---------- */
const beds=[],leafG=(L,w,cu)=>{
  const q=new T.PlaneGeometry(w,L,2,5),p=q.attributes.position;
  for(let i=0;i<p.count;i++){const y=p.getY(i)/L+.5,x=p.getX(i);p.setXYZ(i,x*Math.sin(Math.min(1,y*.9+.1)*PI),y*L,y*y*L*cu)}
  q.computeVertexNormals();
  return q
};
const KINDS={
  // weed that hangs over an edge
  vine:{sway:.012,see:80,mk(k){
    for(let i=0;i<5;i++){
      const L=1.5+hash(i,2)*2.4,q=i*1.3,m=coarse?4:6,n=coarse?6:13;
      const at=t=>[(i-2)*.34+Math.sin(t*4.4+q)*.13*t,-L*t,.03+.11*Math.min(1,t*4)+.05*Math.sin(t*5+q*2)*t];
      // over the edge, then down, thinner and thinner
      const P=[[(i-2)*.3,-.16,-.6],[(i-2)*.32,.05,-.24],at(0),...[...Array(m)].map((_,j)=>at((j+1)/m))];
      for(let j=1;j<P.length;j++)k.st(P[j-1],P[j],.026-.017*j/P.length,'#b4c48c',coarse?3:4);
      for(let j=0;j<n;j++){
        const t=(j+.3)/n,p=at(t);
        k.add(leafG(.44-.2*t,.24-.1*t,.5),'#ffffff',.02,k.m(p[0],p[1],p[2]+.02,1.9+Math.sin(j*1.7)*.4,j*2.4+q),19)
      }
      k.add(leafG(.26,.12,.3),'#ffffff',.02,k.m(...at(.99),2.9,q),19)
    }
  }},
  stag:{see:78,mk(k){CORALFORMS.stag(k,!coarse,2.4)}},
  fanc:{sway:.03,see:78,mk(k){
    const f=(x,y,a,l,d)=>{
      const X=x+Math.sin(a)*l,Y=y+Math.cos(a)*l;
      k.st([x,y,Math.sin(x*3)*.05],[X,Y,Math.sin(X*3)*.05],.011+.012*d,'#ffffff',d>1?5:3,.1);
      if(d)for(const e of[-.5,0,.5])f(X,Y,a+e*(.85+hash(d,e)*.3),l*.72,d-1)
    };
    for(const a of[-.4,0,.4])f(0,0,a,.55,3)
  }},
  gkelp:{sway:.0011,see:105,kind:'kelp',mk(k){
    for(let q=0;q<2;q++){
      const h=15+q*5,pt=y=>[q*.6+Math.sin(y*.35+q)*.5,y,Math.cos(y*.29+q*2)*.5];
      for(let i=0;i<6;i++)k.st(pt(i*h/6-.4),pt((i+1)*h/6),.055,'#8d8a45',5);
      const n=coarse?12:24;
      for(let i=0;i<n;i++){const y=1.4+(h-1.6)*i/n,b=i*2.4+q,p=pt(y);k.add(leafG(2.4-i/n,.5,.55),'#ffffff',.04,k.m(p[0]+Math.sin(b)*.12,y,p[2]+Math.cos(b)*.12,.8,b),26)}
    }
  }}
};
const plantM={},UP=new T.Vector3(0,1,0),leanTo=new T.Vector3,turned=new T.Quaternion;
// where a plant stands and how it leans; i only varies the lean
function pose(q,kd,i){
  O.position.set(q.x,q.y,q.z);
  O.rotation.set((hash(q.x,i)-.5)*.2,kd=='vine'?(q.ry??Math.atan2(q.x,q.z))+(hash(q.z,i)-.5)*.6:hash(q.x,q.z)*6.3,(hash(i,q.z)-.5)*.2);
  if(q.dir)O.quaternion.setFromUnitVectors(UP,leanTo.set(...q.dir).normalize()).multiply(turned.setFromAxisAngle(UP,hash(q.x,q.z)*6.3)); // out of a wall
  O.scale.setScalar(q.s);
  O.updateMatrix();
}
// corals with room between them (apart.js). The same list can be planted again, so the plants in it stay as they are
const SOFT={},CORAL=/^(stag|fanc|tubes|anem|frill|barrel|glowg|whip)$/;
function roomy(all){
  const L=[],to=new Map;
  for(const q of all){
    if(!CORAL.test(q.kd))continue;
    if(!SOFT[q.kd]){
      const k=new Kit;
      (KINDS[q.kd]||PLACES.species[q.kd]).mk(k);
      SOFT[q.kd]=weld(k.geo())
    }
    pose(q,q.kd,0);
    L.push({g:SOFT[q.kd],m:O.matrix.clone(),s:q.s,cut:f=>to.set(q,f)})
  }
  O.rotation.set(0,0,0);
  APART.sift(L);
  return all.flatMap(q=>!to.has(q)?[q]:to.get(q)?[{...q,s:q.s*to.get(q)}]:[])
}
function*plantAll(all=A.plants,into=g,out=beds,cell=45){
  const L={};
  all=roomy(all);
  for(const q of all)(L[q.kd+','+Math.floor(q.x/cell)+','+Math.floor(q.z/cell)]||=[]).push(q);
  const G={},c=new T.Color;
  for(const id in L){
    const kd=id.split(',')[0],K=KINDS[kd]||PLACES.species[kd],sw=K.sway||0;
    if(!G[kd]){const k=new Kit;K.mk(k);G[kd]=SOFT[kd]||weld(k.geo())}
    const m=plantM[sw]||=wet(std({side:T.DoubleSide,envMapIntensity:.35}),sw?{sway:sw,wild:1}:{wild:1});
    const l=L[id],im=new T.InstancedMesh(G[kd],m,l.length);
    l.forEach((q,i)=>{
      pose(q,kd,i);
      im.setMatrixAt(i,O.matrix);
      im.setColorAt(i,c.set(q.c).offsetHSL((hash(q.z,q.x)-.5)*.05,0,(hash(q.x+1,q.z)-.5)*.12))
    });
    O.rotation.set(0,0,0);
    im.computeBoundingSphere();
    im.receiveShadow=true;
    im.castShadow=!coarse&&kd!='vine'&&kd!='gkelp';
    into.add(im);
    out.push({im,see:K.see||62,at:im.boundingSphere,keep:l.filter(q=>!q.wild).length});
    yield
  }
}

/* ---------- making it ---------- */
const pieces=[],turning=[],local=new T.Vector3;
let glow=null;
function*make(){
  for(const q of A.parts(coarse)){
    if(!q){yield;continue}
    const m=new T.Mesh(q.kit.geo(),mRuin);
    if(!q.kit.A.i.length)continue;
    m.name=q.n;
    m.castShadow=!q.dark; // what stands in a closed room
    m.receiveShadow=true;
    if(q.turn){ // it is made round its own middle, and turns slowly
      m.position.set(...q.at);
      turning.push([m,q.turn])
    }
    g.add(m);
    pieces.push({m,at:q.at,r:q.r,see:q.see||1e9});
    q.kit.A=q.kit.B=null;
    yield
  }
  TECH.dress('atlantis'); // its twenty finds
  yield;
  yield*plantAll();
  heartOf();
  yield;
  fishOf();
  glow=new T.Points(haloGeo([[HX,HY,HZ,'#5ff5e2',26],[HX,HY+3,HZ,'#ffe0a0',12],...A.lamps.map(l=>[l.x,l.y,l.z,l.c,l.s])].sort((a,b)=>b[2]-a[2])),mHalo);
  glow.frustumCulled=false;
  g.add(glow)
}
let work=null,made=false;
const toCity=(p,o)=>{const[a,b]=A.toLocal(p.x,p.z);return o.set(a,p.y-P.y,b)};

/* ---------- the crystals light what is near them ---------- */
const lamps=[];
function lampsStep(t){
  if(!lamps.length){
    lamps.push({x:HX,y:HY,z:HZ,reach:58,k:5.4,c:new T.Color('#48f0dc')});
    for(const l of A.lamps)if(l.reach)lamps.push({x:l.x,y:l.y,z:l.z,reach:l.reach,k:l.k,c:new T.Color(l.c)});
    for(const l of lamps){const[x,z]=A.toWorld(l.x,l.z);l.w=new T.Vector3(x,l.y+P.y,z)}
  }
  for(const l of lamps)l.w.y=l.y+P.y-api.sink;
  shine(lamps,t,api.wake==null?undefined:l=>woken(l))
}
/* For filming (shots.js): api.wake from 0 to 1 lights the city from the avenue to the temple. null is as it always is */
const woken=z=>ss(0,.12,api.wake*1.12-clamp((150-z)/170,0,1));
// the first in the list always shines, and the nearest of the others. Only one place at a time: Atlantis or the galleon
function shine(lamps,t,lit=()=>1){
  const big=api.star&&lamps==api.lamps?api.star:lamps[0],L=lamps.slice(1);
  for(const l of L)l.d=l.w.distanceTo(cam.position)/(l.reach+30);
  L.sort((a,b)=>a.d-b.d);
  // the first one left out sets where the others fade, so none of them ever pops on or off
  const last=Math.max(.01,L[NL-1].d),night=mix(1.7,1,U.uDay.value);
  [big,...L.slice(0,NL-1)].forEach((l,i)=>{
    const k=(i?1-ss(.72,1,l.d/last):1)*l.k*night*(.92+.08*Math.sin(t*1.1+l.x))*lit(l.z);
    uL.value[i].set(l.w.x,l.w.y,l.w.z,l.reach);
    uLc.value[i].set(l.c.r*k,l.c.g*k,l.c.b*k)
  })
}

const api={
  g,pieces,beds,lamps,spare:[mRuin,mBeam],
  // js/game/galleon.js is made of the same stuff
  m:mRuin,shine,uFoot,uPulse,plantAll,
  // how bright the pillar of light is. A film shot turns it down, because Poseidon stands behind it
  beam:1,
  // and a lamp to shine on him, in place of the one in the temple: {x,y,z,w,reach,k,c} like those in `lamps`
  star:null,
  get made(){return made&&!A.hid},
  // js/game/veil.js: due: hidden, but make it now. ready: it is made and on the graphics card. rising: show it while it comes up.
  // sink: how far below its place it is
  due:false,rising:false,sink:0,
  get ready(){return made&&fed>=g.children.length},
  // how much of the city's own light and water there is here, 0 to 1
  now:false
};
/* A city that suddenly stands there would freeze the game for a moment, because the graphics card gets all of its shapes at once.
   So while it is hidden they are drawn a few at a time, far out of sight. */
let fed=0,odd=[],shade=0;
const FED=-5000;
function feed(n){
  for(const o of odd)o.frustumCulled=true;
  odd=[];
  g.position.y=FED;
  g.visible=fed<g.children.length;
  g.children.forEach((o,i)=>{
    o.visible=i>=fed&&i<fed+n;
    if(o.visible&&o.frustumCulled){o.frustumCulled=false;odd.push(o)}
  });
  fed+=n
}
function whole(){ // back in one piece
  for(const o of odd)o.frustumCulled=true;
  odd=[];
  fed=1e9;
  g.children.forEach(o=>{o.visible=true});
  g.position.y=P.y
}
api.step=(dt,t)=>{
  const p=cam.position,d=Math.hypot(p.x-P.at[0],p.z-P.at[1]);
  const off=A.hid&&!api.rising; // not there yet
  if(off&&!api.due){g.visible=false;return}
  if(!made){
    if(d>MAKE||menuUp)return;
    if(!work)work=make();
    const t0=performance.now(),ms=api.now?1e9:budget(d<200?9:4);
    while(performance.now()-t0<ms)if(work.next().done){made=true;work=null;dirtyShadow=true;break}
    if(d<SEEN)g.visible=!A.hid;
    if(!made)return
  }
  if(off)return feed(3);
  if(g.position.y==FED||odd.length)whole();
  fed=1e9;
  g.visible=d<SEEN+P.r;
  if(!g.visible)return;
  g.position.y=P.y-api.sink;
  if(api.rising&&(shade-=dt)<0){shade=.5;dirtyShadow=true}
  toCity(p,local);
  const less=[1,1,.75,.55,.4][level];
  for(const q of pieces)if(q.see<1e9)q.m.visible=Math.hypot(q.at[0]-local.x,q.at[2]-local.z)-q.r<q.see*less;
  for(const q of beds)q.im.visible=q.at.center.distanceTo(local)-q.at.radius<q.see*less*(coarse?.6:1);
  uFoot.value=api.sink-P.y;
  uPulse.value=.93+.07*Math.sin(t*.9);
  heart.rotation.y=t*.12;
  heart.position.y=HY+Math.sin(t*.45)*.35;
  for(const[m,v]of turning)m.rotation.y=A.turned=t*v;
  rings.forEach((r,i)=>{r.rotation.set(.5+t*(.11-.05*i),t*(.16+.04*i)*(i%2?-1:1),i*.9)});
  globe.forEach((r,i)=>r.rotation.set(.35+i*.5+t*(i%2?-.05:.04)*(i+1),t*.07*(i%2?-1:1)*(1+i*.3),i*.7));
  mBeam.uniforms.fd.value=scene.fog.density;
  if(glow){
    const w=api.wake,all=glow.geometry.attributes.position.count;
    if(w!=null)uPulse.value*=w*w;
    mBeam.uniforms.k.value=(w==null?1:ss(.8,1,w))*api.beam;
    glow.geometry.setDrawRange(0,w==null?all:Math.round(all*w))
  }
  fish.im.visible=d<230;
  if(d<230)fishStep(dt,t);
  lampsStep(t)
};
/* Dev mode: straight to the start of the avenue, looking at the temple. */
api.go=()=>{
  const[x,z]=A.toWorld(2,168);
  if(ride)stopRide();
  if(D.sub)leaveSub();
  if(D.in)podOut();
  D.dry=false;
  if(!D.on)diveIn();
  D.p.set(x,P.y+9,z);
  D.v.set(0,0,0);
  D.yaw=P.ry;
  D.pit=.09;
  D.cruise=false;
  api.now=true;
  // the ground round you at once, not a square at a time
  for(let i=0;i<40;i++)WILDS.update(1/60,0,D.p,{on:true,yaw:D.yaw,fast:true});
  say('Welcome to Atlantis')
};
return api
})();
