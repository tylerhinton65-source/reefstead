/* ---------- A sailfish, a swordfish and an ocean sunfish ----------
   Models only, js/game/bigfish.js moves them. All face +z and are about 1.7 long before the game makes them bigger.
   sailfish: {body, sail}. The sail is a part of its own, so it can be raised and folded: it stands on the height SAIL.
   swordfish: {body}, Tyler's favorite (Dec 29 2026).
   sunfish: {body, top, under}. Its two tall fins row from side to side. Each has its joint at 0 and goes to TOP and UNDER.
   The fish effect waves whatever is wider than .17, so the sunfish is modelled thin and the game makes it FAT times wider. */
const BIGFISHKIT=(()=>{
const T=THREE,PI=Math.PI,TAU=PI*2,S=Math.sin,C=Math.cos,{Kit,hash}=MODELS,{sheet,fin,torso,nz}=CREATURES,{sail,edgeOf,eye,oval}=SEAKIT;
const K=c=>new T.Color(c),mix=(a,b,t)=>a+(b-a)*t,sst=(a,b,x)=>{
  x=Math.max(0,Math.min(1,(x-a)/(b-a)));
  return x*x*(3-2*x)
};
// soft round blotches: two noises at an angle, so no squares show
const blot=(a,b)=>.5+.72*(nz(a,b)+nz(a*.77+b*.64+31,b*.77-a*.64+17)-1);
const SAIL=.075,TOP=[0,.42,-.42],UNDER=[0,-.42,-.42],FAT=1.5;
/* ---------- what the two with a spear share ---------- */
// a thick fin with a rounded edge, in the place (x,y,z): ry sweeps it back, rz turns it up or down
const putter=(k,hi)=>(x,y,z,ry,rz,L,lead,trail,th,col,side=1,root=.2)=>{
  const o=k.o;
  k.o=o.clone().multiply(k.m(x,y,z,0,ry,rz));
  fin(k,L,lead,trail,t=>th*(1-.72*t),col,24,hi?26:8,hi?11:4,side,root);
  k.o=o
};
// dark at the front edge, thin rays, and paler where the light shines through at the back
const finTone=(dark,mid,pale)=>(u,v)=>{
  const c=C(u*TAU),ray=Math.pow(Math.abs(C(c*13)),6),q=dark.clone().lerp(mid,.75*sst(.5,-.6,c)+.2*(nz(u*9+2,v*7)-.5));
  q.lerp(pale,.5*sst(-.45,-1,c)*sst(0,.2,v));
  q.lerp(pale,.16*sst(.75,1,c));
  return q.lerp(dark,.45*ray*sst(.05,.2,v)*sst(1,.8,v))
};
// a deep eye: dark rim, a ring of color that is darker outside, a wide pupil, one big and one small light
const gaze=(k,B,y,z,s,r,iris,hi)=>{
  const[ex,ey,ez]=B.on(B.aOf(y,z,s),z),n=hi?22:10,g=K(iris);
  k.sp(r*1.24,ex-s*r*.62,ey,ez,'#0f1424',0,.72,1,1.06,n);
  k.sp(r,ex-s*r*.34,ey,ez,'#'+g.clone().multiplyScalar(.42).getHexString(),0,.72,1,1.03,n);
  k.sp(r*.88,ex-s*r*.19,ey,ez,iris,0,.7,1,1.03,n);
  k.sp(r*.65,ex+s*r*.05,ey,ez+r*.03,'#04060b',0,.68,1,1.02,n);
  k.sp(r*.15,ex+s*r*.4,ey+r*.27,ez+r*.25,'#ffffff',.7,.6,1,1,8);
  k.sp(r*.07,ex+s*r*.4,ey-r*.2,ez-r*.2,'#bfe2ff',.4,.6,1,1,6)
};
/* ---------- sailfish ---------- long and slim, a spear for a nose, bronze bars that light up blue, and the great blue sail */
function sailfish(hi){
  const body=new Kit,wing=new Kit;
  const NAVY=K('#0c2166'),COBALT=K('#1c55c8'),SILVER=K('#cfdde8'),PEARL=K('#f7f5ec'),BRONZE=K('#a87c48'),ICE=K('#7fd0ff'),INK=K('#0a1028'),HORN=K('#8290a8');
  const gill=(y,z)=>z-.335+3.4*(y+.005)*(y+.005);
  const B=torso([[-.96,0,.002,.002],[-.945,0,.012,.022],[-.88,0,.016,.028],[-.8,0,.023,.036],[-.68,0,.036,.055],[-.48,0,.056,.09],[-.28,0,.069,.113],[-.08,.001,.077,.126],[.1,.002,.081,.133],[.22,.002,.081,.131],
    [.3,.001,.079,.126],[.36,-.001,.076,.118],[.42,-.004,.069,.104],[.47,-.007,.06,.085],[.52,-.01,.049,.063],[.57,-.011,.038,.044],[.62,-.0105,.029,.029],[.68,-.008,.0225,.02],[.78,-.004,.0175,.0145],
    [.9,.001,.0125,.0105],[1.0,.005,.0075,.0068],[1.05,.007,.001,.001]],(s,c,z,y,w,h)=>{
    let W=w,H=h;
    // two small keels on each side before the tail
    W*=1+1.1*sst(-.74,-.84,z)*sst(-.97,-.91,z)*Math.exp(-Math.pow((Math.abs(c)-.38)/.13,2));
    const Y=y+c*H,g=gill(Y,z),near=sst(.095,.05,Math.abs(Y+.005)),lid=sst(-.004,.005,g)*sst(.15,.04,g)*near;
    W*=1+.06*lid-.03*Math.exp(-g*g*12000)*near;
    W*=1-.06*Math.exp(-Math.pow((Y+.04)/.014,2))*sst(.42,.5,z)*sst(.66,.6,z);
    W*=1+.05*Math.exp(-Math.pow((Y-.032)/.015,2)-Math.pow((z-.468)/.045,2));
    if(c<0)H*=1-.2*sst(.5,.57,z)*sst(.7,.63,z);
    return[s*W*(1-.08*Math.pow(Math.abs(c),4)),y+c*H]
  });
  sheet(body,hi?72:22,hi?180:44,(u,v)=>B.skin(u*TAU,v),(u,v,x,y,z)=>{
    const m=nz(z*6+4,y*11+2)-.5,f=nz(z*18+5,y*26+x*9+30)-.5,h=y+.02*m+.01*f,c=SILVER.clone().lerp(PEARL,sst(-.02,-.09,h));
    c.lerp(BRONZE,.38*sst(.03,.0,Math.abs(h-.01))*sst(.5,.35,z));
    c.lerp(COBALT,sst(.002,.05,h));
    c.lerp(NAVY,sst(.045,.098,h)*.92);
    // rows of pale blue spots make up its bars
    const q=z*13+.5*m,bar=sst(.36,.12,Math.abs(q-Math.floor(q)-.5)),dot=sst(.5,.2,Math.abs(((y*44)%1+1)%1-.5));
    c.lerp(ICE,.72*bar*(.35+.65*dot)*sst(-.075,-.03,y)*sst(-.8,-.68,z)*sst(.3,.2,z)*(.7+.6*nz(z*9,y*30+4)));
    c.multiplyScalar(1+.05*S((z+Math.abs(y)*.8)*66)*sst(-.86,-.7,z)*sst(.26,.15,z)*sst(-.1,-.04,y));
    c.lerp(PEARL,.4*sst(.7,.95,nz(z*80+3,y*44+11))*sst(.04,-.02,h)*sst(.55,.4,z));
    // the gill cover: its shine, its dark edge and the shadow behind it
    const g=gill(y,z),side=sst(.095,.04,Math.abs(y+.005));
    c.lerp(ICE,.3*sst(.01,.04,g)*sst(.12,.06,g)*sst(.05,.0,Math.abs(y)));
    c.lerp(NAVY,side*(.5*sst(.013,.002,Math.abs(g))+.3*sst(-.03,-.002,g)*sst(.004,-.001,g)));
    c.lerp(NAVY,.6*sst(.055,.025,Math.hypot((z-.47)*.85,y-.006)));
    c.lerp(y>-.012?INK:HORN,.85*sst(.56,.68,z));
    c.lerp(HORN,.45*sst(.92,1.03,z)+.25*sst(.65,1,z)*nz(z*60,x*120+y*90));
    return c.lerp(INK,.9*sst(.455,.475,z)*sst(.7,.65,z)*sst(-.028,-.037,y-.12*Math.min(0,z-.58))*sst(-.06,-.044,y))
  },24);
  // the lower jaw, half as long as the spear
  const J=torso([[.4,-.062,.002,.002],[.42,-.061,.024,.019],[.485,-.057,.038,.0235],[.54,-.05,.036,.019],[.6,-.042,.026,.0125],[.67,-.034,.0165,.008],[.73,-.028,.0085,.005],[.76,-.026,.001,.001]],(s,c,z,y,w,h)=>[s*w,y+c*h*(c>0?.55:1)]);
  sheet(body,hi?30:12,hi?32:10,(u,v)=>J.skin(u*TAU,v),(u,v,x,y,z)=>{
    const up=C(u*TAU);
    return SILVER.clone().lerp(PEARL,sst(.1,-.7,up)*sst(.62,.45,z)).lerp(HORN,.7*sst(.54,.7,z)).lerp(INK,.85*sst(.25,.55,up))
  },24);
  const back=edgeOf(B,1),top=z=>B.on(0,z)[1],low=z=>B.on(PI,z)[1];
  const tone=finTone(NAVY,COBALT,ICE),put=putter(body,hi);
  // the sail: tall in the middle, notched between its rays, dark with rows of darker spots
  const n=hi?160:30,rays=20;
  sail(wing,n,hi?46:7,u=>{const z=mix(.36,-.5,u);return[[0,back(z)-SAIL-.02,z],[0,1,-.26-.22*u]]},u=>(.1+.34*Math.pow(S(PI*Math.min(1,u*.86+.13)),.75))*sst(1.02,.86,u)*sst(-.02,.08,u)*(1-.045*Math.abs(S(u*rays*PI))),(u,v)=>{
    const ray=Math.pow(Math.abs(C(u*rays*PI)),12),gx=u*rays,gy=v*9,ix=Math.floor(gx),iy=Math.floor(gy),c=NAVY.clone().lerp(COBALT,.75+.4*(nz(u*7,v*4+3)-.5));
    c.lerp(ICE,.38*(1-v)*sst(0,.4,v)+.14*sst(.2,.5,Math.abs(gx-ix-.5)));
    // round spots, wide enough apart that each is its own
    if(hash(ix+5,iy+9)>.3)c.lerp(INK,.8*sst(.4,.24,Math.hypot((gx-ix-.5)*1.05,(gy-iy-.5-.25*(hash(ix+2,iy+31)-.5))*1.1)));
    return c.lerp(INK,.45*ray).lerp(ICE,.55*sst(.95,1,v))
  });
  // small second fins above and below, and the anal fin
  put(0,top(-.68)-.004,-.65,0,PI/2,.07,t=>.045-.08*t,t=>-.05-.07*t,.005,tone,1,.5);
  put(0,low(-.68)+.004,-.65,0,-PI/2,.062,t=>.04-.075*t,t=>-.045-.065*t,.005,tone,1,.5);
  put(0,low(-.42)+.006,-.4,0,-PI/2,.15,t=>.08-.15*t-.07*t*t,t=>-.1+.05*S(t*PI*.8)-.13*t*t,.009,tone,1,.25);
  // the tail: a tall, narrow crescent
  for(const t of[-1,1])put(0,t*.004,-.9,0,t*PI/2,.4,q=>.05-.36*q-.05*q*q,q=>-.055-.07*q-.31*q*q-.03*S(q*PI),.014,tone,1,.06);
  for(const s of[-1,1]){
    const[x,y,z]=B.on(B.aOf(-.06,.27,s),.27);
    put(x-s*.005,y+.003,z,s*.98,s*-.5,.3,t=>.034-.03*t-.07*t*t,t=>-.036+.022*S(t*PI)-.043*t*t,.007,tone,s,.14);
    // two long threads under its chest
    body.pipe([[s*.018,-.112,.26],[s*.03,-.165,.12],[s*.041,-.19,-.03],[s*.045,-.195,-.2]],.0048,'#122a66');
    gaze(body,B,.006,.47,s,.0225,'#a8c4dc',hi);
    body.sp(.0038,...B.on(B.aOf(.012,.535,s),.535),'#070910',0,.6,.8,1.5,hi?8:5)
  }
  return{body,sail:wing}
}
/* ---------- ocean sunfish ---------- a huge round head with fins: silver gray and blotched, a tiny round mouth, a frill for a tail */
function sunfish(hi){
  const body=new Kit,top=new Kit,low=new Kit;
  const GRAY=K('#9aa6ac'),DARK=K('#5a6872'),PALE=K('#e6ebe9'),ROSE=K('#b9a6a0'),INK=K('#23292f');
  const B=torso([[-.66,0,.002,.4],[-.65,0,.018,.44],[-.58,0,.04,.475],[-.42,0,.075,.51],[-.16,0,.11,.525],[.1,0,.13,.5],[.32,-.002,.13,.425],[.5,-.006,.112,.32],[.62,-.01,.088,.225],[.71,-.014,.064,.14],[.765,-.016,.044,.08],[.79,-.017,.03,.045],[.797,-.017,.002,.004]],oval);
  const skin=(x,y,z)=>{
    const a=blot(z*5+7,y*5+3),b=blot(z*12+30,y*12+9),c=GRAY.clone().lerp(PALE,.75*sst(.1,-.35,y+.15*(a-.5)));
    c.lerp(DARK,.6*sst(.5,.72,a)*sst(-.3,.1,y));
    c.lerp(PALE,.7*sst(.62,.78,b)*sst(-.35,.05,y));
    return c.lerp(ROSE,.3*sst(.55,.8,blot(z*3+60,y*3+20)))
  };
  sheet(body,hi?96:30,hi?90:30,(u,v)=>{
    const p=B.skin(u*TAU,v);
    // brows and soft folds of thick skin
    p[0]*=1+.05*S(p[2]*22+p[1]*9)*sst(.1,.5,p[2])+.08*Math.exp(-((p[1]-.1)**2)*90-((p[2]-.46)**2)*60);
    return p
  },(u,v,x,y,z)=>{
    const c=skin(x,y,z);
    c.lerp(DARK,.35*Math.pow(Math.max(0,S(z*44+y*18)),6)*sst(.0,.4,z));
    // the gill, a small dark oval before the fin, and the round mouth
    c.lerp(INK,.85*sst(1.1,.7,Math.hypot((z-.235)/.022,(y+.02)/.045)));
    return c.lerp(INK,.95*sst(.03,.018,Math.hypot(y+.017,x*1.3))*sst(.775,.79,z))
  },24);
  // lips
  const L=hi?18:9,ring=i=>[.03*S(i/L*TAU),-.017+.034*C(i/L*TAU),.79];
  for(let i=0;i<L;i++)body.st(ring(i),ring(i+1),.0095,'#c3c7c4',hi?8:5);
  body.sp(.03,0,-.017,.775,'#15191c',0,1,1.1,.6,hi?14:8);
  // the frill where other fish have a tail
  sail(body,hi?70:20,hi?7:3,u=>{const f=mix(-1,1,u);return[[0,.46*f,-.62+.05*(1-f*f)],[0,.32*f,-1]]},u=>(.13+.05*C((u-.5)*PI))*(1-.16*Math.pow(Math.abs(S(u*8*PI)),1.5)),(u,v)=>GRAY.clone().lerp(DARK,.35+.35*v).lerp(PALE,.45*sst(.86,1,v)));
  // the two tall fins, pointed and swept back a little
  const blade=(k,t)=>sail(k,hi?22:9,hi?22:8,u=>{const f=mix(.17,-.17,u);return[[0,-t*.05,f],[0,t*(1-.02*u),-.3-.2*(.5-u)]]},u=>.82*Math.pow(S(PI*(.12+.76*u)),.55)*mix(1,.72,u),(u,v)=>GRAY.clone().lerp(DARK,.3+.5*v).lerp(PALE,.2*nz(u*6+3,v*9+5)));
  blade(top,1);
  blade(low,-1);
  for(const s of[-1,1]){
    const[x,y,z]=B.on(B.aOf(-.02,.17,s),.17);
    sail(body,hi?12:6,hi?6:3,u=>{const f=mix(-.9,.9,u);return[[x-s*.01,y+.05*f,z],[s*.45,S(f)*.8,-C(f)*.8],[.7,0,s*.5]]},u=>.16+.02*C((u-.5)*PI),(u,v)=>GRAY.clone().lerp(DARK,.4+.4*v));
    eye(body,B,.075,.5,s,.036,'#c9b489',hi)
  }
  return{body,top,under:low}
}
/* ---------- swordfish ---------- Tyler, Dec 30 2026: it "looks a little behind the other characters", so it is made the way the
   dolphins are: heavy shoulders and a brow that runs out into the flat sword, a gill cover that stands out, a mouth that is a real gap,
   thick fins with rays, one sharp keel before the tail, and skin in many soft layers. */
function swordfish(hi){
  const body=new Kit;
  const DUSK=K('#10173a'),PLUM=K('#3a3478'),BRONZE=K('#a0705c'),STEEL=K('#7a97cc'),SILVER=K('#ccd8e2'),PEARL=K('#f6f1e8'),BLUE=K('#4b9bff'),INK=K('#0b0d18'),HORN=K('#8d8294');
  const gill=(y,z)=>z-.285+2.7*(y+.01)*(y+.01);
  const B=torso([[-.96,0,.002,.002],[-.945,0,.013,.026],[-.88,0,.019,.032],[-.8,0,.028,.043],[-.68,0,.047,.072],[-.5,0,.074,.116],[-.3,.001,.097,.155],[-.1,.003,.112,.18],[.08,.005,.12,.193],[.2,.005,.12,.19],
    [.27,.004,.118,.185],[.33,.002,.115,.177],[.4,-.001,.106,.158],[.46,-.005,.094,.134],[.52,-.009,.079,.106],[.57,-.012,.064,.08],[.62,-.0135,.051,.057],[.67,-.013,.042,.038],[.73,-.011,.036,.024],[.82,-.009,.033,.0165],
    [.98,-.007,.029,.0125],[1.16,-.005,.0235,.0095],[1.33,-.004,.016,.0068],[1.43,-.003,.009,.0048],[1.465,-.003,.001,.001]],(s,c,z,y,w,h)=>{
    let W=w,H=h;
    // the keel, a ridge along its back, and flatter cheeks
    W*=1+1.5*sst(-.66,-.8,z)*sst(-.97,-.9,z)*Math.pow(Math.abs(s),14);
    H*=1+.035*Math.pow(Math.max(0,c),10)*sst(.5,.2,z)*sst(-.6,-.3,z);
    const Y=y+c*H,g=gill(Y,z),lid=sst(-.004,.006,g)*sst(.2,.05,g)*sst(.135,.07,Math.abs(Y+.01));
    W*=1+.05*lid-.03*Math.exp(-g*g*9000)*sst(.135,.07,Math.abs(Y+.01));
    // a hollow over the mouth, and the brow above the eye
    W*=1-.06*Math.exp(-Math.pow((Y+.05)/.02,2))*sst(.4,.5,z)*sst(.7,.62,z);
    W*=1+.05*Math.exp(-Math.pow((Y-.052)/.022,2)-Math.pow((z-.475)/.06,2));
    // the underside of the head is cut away for the lower jaw
    if(c<0)H*=1-.2*sst(.5,.6,z)*sst(.74,.66,z);
    return[s*W*(1-.1*Math.pow(Math.abs(c),4)*sst(.6,.3,z)),y+c*H]
  });
  sheet(body,hi?72:22,hi?190:46,(u,v)=>B.skin(u*TAU,v),(u,v,x,y,z)=>{
    const m=blot(z*5+4,y*9+2)-.5,f=nz(z*16+5,y*20+x*9+30)-.5,h=y+.035*m+.014*f,c=SILVER.clone().lerp(PEARL,sst(-.05,-.13,h));
    c.lerp(STEEL,.85*sst(-.055,.025,h));
    c.lerp(BRONZE,.4*sst(-.02,.03,h)*sst(.09,.04,h)*(.6+.8*nz(z*7+2,y*5)));
    c.lerp(PLUM,.92*sst(.015,.075,h+.022*sst(.3,.45,z)));
    c.lerp(DUSK,.95*sst(.06,.13,h+.03*sst(.3,.5,z)));
    // a glow of blue along its side, as they have when they are alive, and bands of muscle that only just show
    c.lerp(BLUE,.62*sst(.036,0,Math.abs(h-.018-.012*S(z*4)))*sst(-.9,-.6,z)*sst(.36,.2,z));
    c.multiplyScalar(1+.055*S((z+Math.abs(y-.01)*.75)*52)*sst(-.86,-.7,z)*sst(.22,.1,z)*sst(-.15,-.06,y));
    // the pale line that follows its side, silver flecks and thin old scratches
    const l=y-.03-.02*S(z*7+1);
    c.lerp(SILVER,.35*sst(.0055,.001,Math.abs(l))*sst(-.85,-.75,z)*sst(.27,.24,z));
    c.lerp(PEARL,.35*sst(.7,.95,nz(z*70+3,y*34+11))*sst(.05,-.02,h)*sst(.6,.45,z));
    c.lerp(SILVER,.3*sst(.86,.93,nz(z*3.1+9,y*60+x*22+3))*sst(-.04,.05,h)*sst(.55,.4,z));
    // the cheek: a shine on the gill cover, its dark edge and a soft shadow behind it
    const g=gill(y,z),side=sst(.135,.06,Math.abs(y+.01));
    c.lerp(SILVER,.28*sst(.01,.05,g)*sst(.15,.08,g)*sst(.07,.0,Math.abs(y+.02)));
    c.lerp(INK,side*(.45*sst(.016,.002,Math.abs(g))+.3*sst(-.035,-.002,g)*sst(.004,-.001,g)));
    // dark round the eye and on the way to the sword
    c.lerp(DUSK,.6*sst(.075,.035,Math.hypot((z-.478)*.85,y-.014)));
    c.lerp(y>-.012?DUSK:HORN,.9*sst(.58,.7,z));
    // the sword: a light edge, a groove along its middle and a worn tip
    const e=Math.abs(x)/Math.max(.004,B.at(v)[2]);
    c.lerp(HORN,.75*sst(.8,.97,e)*sst(.68,.76,z));
    c.lerp(INK,.45*sst(.2,.05,e)*sst(.72,.8,z)*sst(1.4,1.25,z));
    c.lerp(HORN,.5*sst(1.3,1.45,z)+.22*sst(.7,1.5,z)*nz(z*60,x*90));
    return c.lerp(INK,.9*sst(.45,.475,z)*sst(.74,.7,z)*sst(-.036,-.046,y-.12*Math.min(0,z-.6))*sst(-.075,-.055,y))
  },24);
  // the lower jaw, short and pointed, a little open
  const J=torso([[.38,-.082,.002,.002],[.41,-.08,.036,.026],[.48,-.077,.058,.032],[.55,-.069,.054,.027],[.62,-.059,.039,.018],[.69,-.05,.025,.0115],[.75,-.0435,.0125,.007],[.785,-.0405,.001,.001]],(s,c,z,y,w,h)=>[s*w,y+c*h*(c>0?.55:1)]);
  sheet(body,hi?30:12,hi?36:10,(u,v)=>J.skin(u*TAU,v),(u,v,x,y,z)=>{
    const up=C(u*TAU);
    return SILVER.clone().lerp(PEARL,sst(.1,-.7,up)*sst(.62,.45,z)).lerp(HORN,.7*sst(.55,.74,z)).lerp(INK,.85*sst(.25,.55,up))
  },24);
  const top=z=>B.on(0,z)[1],low=z=>B.on(PI,z)[1];
  const tone=finTone(DUSK,PLUM,STEEL),put=putter(body,hi);
  // the tall fin right behind its head, stiff and curved like a sickle
  put(0,top(.17)-.012,.17,0,PI/2,.43,t=>.135-.2*t-.27*t*t,t=>-.15+.02*t+.13*S(Math.min(1,t*1.15)*PI*.62)-.42*t*t,.017,tone,1,.16);
  put(0,top(-.72)-.004,-.7,0,PI/2,.068,t=>.035-.07*t,t=>-.045-.06*t,.006,tone,1,.5);
  put(0,low(-.72)+.004,-.7,0,-PI/2,.062,t=>.035-.07*t,t=>-.045-.06*t,.006,tone,1,.5);
  put(0,low(-.42)+.008,-.4,0,-PI/2,.2,t=>.09-.17*t-.09*t*t,t=>-.12+.07*S(t*PI*.8)-.16*t*t,.012,tone,1,.25);
  // a tall crescent of a tail
  for(const t of[-1,1])put(0,t*.004,-.9,0,t*PI/2,.47,q=>.055-.36*q-.06*q*q,q=>-.06-.05*q-.36*q*q-.03*S(q*PI),.017,tone,1,.06);
  for(const s of[-1,1]){
    // long, narrow fins low on its chest
    const[x,y,z]=B.on(B.aOf(-.105,.2,s),.2);
    put(x-s*.006,y+.004,z,s*.95,s*-.6,.4,t=>.05-.045*t-.1*t*t,t=>-.052+.03*S(t*PI)-.063*t*t,.0095,tone,s,.14);
    gaze(body,B,.014,.478,s,.035,'#4a78a6',hi);
    body.sp(.0055,...B.on(B.aOf(.024,.565,s),.565),'#070910',0,.6,.8,1.5,hi?8:5);
    body.sp(.0045,...B.on(B.aOf(.02,.583,s),.583),'#070910',0,.6,.8,1.3,hi?8:5)
  }
  return{body}
}
return{sailfish,swordfish,sunfish,SAIL,TOP,UNDER,FAT}})();
