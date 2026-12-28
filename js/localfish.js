/* Fish that each live in one region of the sea (models only, js/game/localfish.js moves them): an emperor angelfish, a Moorish
   idol, a pufferfish (calm and blown up), a seahorse, a leafy sea dragon, a deep sea angler, the clownfish and
   parrotfish of the home reef, and a mandarinfish.
   All face +z and are about 1.6 long. The fish effect waves whatever is wider than .17, so the round ones (puffer, angler) are
   modelled thin and the game makes them wider: FAT says how much. */
const FISHKIT=(()=>{
const T=THREE,PI=Math.PI,TAU=PI*2,S=Math.sin,C=Math.cos,{Kit,hash}=MODELS,{sheet,torso,nz}=CREATURES,{sail,edgeOf,eye,oval}=SEAKIT;
const K=c=>new T.Color(c),mix=(a,b,t)=>a+(b-a)*t,sst=(a,b,x)=>{
  x=Math.max(0,Math.min(1,(x-a)/(b-a)));
  return x*x*(3-2*x)
};
const FAT={mandarin:1.45,puffer:1.9,ball:3,angler:2.3};
const hump=u=>Math.pow(S(PI*Math.min(1,u*.86+.1)),.65);
/* ---------- emperor angelfish ---------- blue and yellow lines from head to tail, a dark mask with bright blue edges */
function emperor(hi){
  const k=new Kit,NAVY=K('#14207a'),YEL=K('#ffd42a'),MASK=K('#0a1030'),SKY=K('#49b4ff'),PALE=K('#cfe4ff'),GOLD=K('#ffb01c');
  const B=torso([[-.74,.01,.002,.03],[-.72,.01,.02,.085],[-.62,.01,.036,.1],[-.5,.01,.06,.19],[-.3,.01,.09,.33],[-.05,.01,.115,.42],[.2,.0,.122,.425],[.42,-.015,.112,.34],[.56,-.04,.09,.24],[.66,-.07,.064,.15],[.73,-.09,.044,.085],[.77,-.097,.026,.04],[.785,-.1,.001,.001]],oval);
  sheet(k,hi?48:18,hi?70:26,(u,v)=>B.skin(u*TAU,v),(u,v,x,y,z)=>{
    // the lines run along the body and draw together toward the tail
    const f=Math.abs((Math.min(u,1-u)*2*(hi?11:7)+.25)%1-.5)*2,c=NAVY.clone().lerp(YEL,sst(.42,.62,f));
    const shoulder=z-.2-.35*Math.pow(y+.02,2);
    c.lerp(MASK,sst(-.02,.02,shoulder)*sst(.42,.36,Math.abs(y+.02))*.97);
    c.lerp(SKY,.95*sst(.022,.006,Math.abs(shoulder+.012)));
    // the face: pale blue below, the mask runs through the eye
    const m=y-.075-.25*(z-.55),face=sst(.38,.42,z-.3*Math.abs(y+.05));
    c.lerp(PALE.clone().lerp(SKY,.35),face*sst(.05,.075,Math.abs(m)));
    c.lerp(SKY,face*.9*sst(.02,.005,Math.abs(Math.abs(m)-.068)));
    c.lerp(NAVY,.5*face*sst(.05,.2,m));
    return c.lerp(YEL,sst(-.56,-.66,z))
  },24);
  const back=edgeOf(B,1),under=edgeOf(B,-1),n=hi?22:10,m=hi?6:3;
  const lined=(u,v)=>{const f=Math.abs((v*3.2+u*.6)%1-.5)*2;return NAVY.clone().lerp(YEL,sst(.45,.7,f)*sst(1.05,.8,v)).lerp(SKY,.8*sst(.9,.97,v))};
  sail(k,n,m,u=>{const z=mix(.3,-.6,u);return[[0,back(z)-.02,z],[0,.7,-.7]]},u=>.05+.17*hump(u)+.14*sst(.6,.95,u)*sst(1.02,.93,u),lined);
  sail(k,n,m,u=>{const z=mix(.0,-.6,u);return[[0,under(z)+.02,z],[0,-.75,-.66]]},u=>.05+.17*hump(u),lined);
  sail(k,hi?14:8,m,u=>{const f=mix(-1,1,u);return[[0,.01+.085*f,-.7],[0,S(f*.5),-C(f*.5)]]},u=>.31-.03*Math.pow(2*u-1,2),(u,v)=>GOLD.clone().lerp(YEL,.5*v));
  for(const s of[-1,1]){
    const[x,y,z]=B.on(B.aOf(-.09,.3,s),.3);
    sail(k,hi?9:5,m,u=>{const f=mix(-.7,.6,u);return[[x-s*.01,y+.05*f,z],[s*.5,S(f)*.8,-C(f)*.8],[.7,0,s*.5]]},u=>.22,(u,v)=>MASK.clone().lerp(SKY,.5*v));
    sail(k,4,3,u=>[[s*.04,-.4,.16-.07*u],[s*.2,-.75,-.62]],u=>.24*(1-u)+.03,(u,v)=>YEL.clone().lerp(GOLD,v));
    eye(k,B,.07,.54,s,.042,'#d9a23a',hi)
  }
  return k
}
/* ---------- Moorish idol ---------- a tall disc in black, white and yellow, a long snout, and a streamer from the top fin */
function idol(hi){
  const k=new Kit,INK=K('#0d0d14'),WHITE=K('#fbf7ea'),YEL=K('#ffd62e'),ORANGE=K('#ff9a1f'),BLUE=K('#7fc4ff');
  const B=torso([[-.62,.0,.002,.03],[-.6,.0,.02,.07],[-.52,.0,.034,.082],[-.42,.0,.054,.21],[-.24,.0,.08,.39],[-.02,.0,.1,.48],[.18,-.005,.104,.44],[.34,-.02,.094,.31],[.46,-.045,.074,.19],[.56,-.07,.054,.115],[.66,-.095,.038,.07],[.76,-.115,.028,.044],[.8,-.12,.016,.024],[.805,-.12,.001,.001]],oval);
  sheet(k,hi?44:18,hi?72:28,(u,v)=>B.skin(u*TAU,v),(u,v,x,y,z)=>{
    const q=z+.1*y,c=WHITE.clone().lerp(YEL,.55*sst(.14,-.3,q)+.15*sst(0,.3,y));
    c.lerp(INK,sst(.13,.155,q)*sst(.47,.445,q));       // the wide band through the eye
    c.lerp(INK,sst(-.4,-.375,q)*sst(-.17,-.195,q));    // the second, before the tail
    c.lerp(BLUE,.8*sst(.012,.003,Math.abs(q+.158)));   // a thin blue line beside it
    c.lerp(BLUE,.5*sst(.01,.003,Math.abs(q-.3))*sst(.1,-.1,y));
    c.lerp(WHITE,sst(-.42,-.45,z)*.9);
    // the yellow saddle on the snout, with a dark edge
    const w=Math.hypot((z-.6)/.085,(y+.035)/.05);
    c.lerp(INK,sst(1.35,1.2,w));
    c.lerp(ORANGE,sst(1.05,.9,w));
    return c.lerp(INK,sst(.725,.745,z))
  },24);
  const back=edgeOf(B,1),under=edgeOf(B,-1),n=hi?26:12,m=hi?9:5,band=z=>z>.13?INK:z>-.17?WHITE:z>-.36?INK:YEL;
  // the top fin runs out into one long white streamer
  sail(k,n,hi?16:8,u=>{const z=mix(.26,-.5,u);return[[0,back(z)-.02,z],[0,1-.55*sst(0,.4,u),-.45-.7*u]]},u=>1.05*Math.exp(-Math.pow((u-.08)/.034,2))+.09+.2*Math.exp(-Math.pow((u-.22)/.2,2)),(u,v)=>{
    const z=mix(.26,-.5,u);
    return WHITE.clone().lerp(YEL,.5*sst(.35,.8,u)).lerp(INK,z<-.2&&z>-.4?.95*sst(1,.8,v):0)
  });
  sail(k,n,m,u=>{const z=mix(.02,-.5,u);return[[0,under(z)+.02,z],[0,-.72,-.7-.2*u]]},u=>.1+.22*Math.exp(-Math.pow((u-.25)/.25,2)),(u,v)=>{
    const z=mix(.02,-.5,u);
    return band(z).clone().lerp(WHITE,.85*sst(.88,.96,v))
  });
  sail(k,hi?14:8,m,u=>{const f=mix(-1,1,u);return[[0,.07*f,-.58],[0,S(f*.62),-C(f*.62)]]},u=>.23+.07*Math.pow(Math.abs(2*u-1),2),(u,v)=>INK.clone().lerp(WHITE,sst(.86,.93,v)));
  for(const s of[-1,1]){
    const[x,y,z]=B.on(B.aOf(-.09,.24,s),.24);
    sail(k,hi?8:4,4,u=>{const f=mix(-.7,.6,u);return[[x-s*.01,y+.04*f,z],[s*.5,S(f)*.8,-C(f)*.8],[.7,0,s*.5]]},u=>.17,(u,v)=>INK.clone().lerp(WHITE,.5*v));
    sail(k,4,4,u=>[[s*.03,-.43,.13-.06*u],[s*.15,-.8,-.55]],u=>.3*(1-u)+.03,()=>INK);
    eye(k,B,.075,.4,s,.033,'#6d4a1c',hi)
  }
  return k
}
/* ---------- clownfish ---------- */
function clown(hi){
  const k=new Kit,ORANGE=K('#ff7414'),DEEP=K('#f0510a'),WHITE=K('#fffaf0'),INK=K('#17100e');
  const B=torso([[-.74,.0,.002,.03],[-.72,.0,.026,.085],[-.6,.0,.05,.11],[-.4,.0,.09,.19],[-.12,.0,.132,.275],[.16,.0,.15,.3],[.4,-.005,.142,.265],[.58,-.015,.115,.19],[.7,-.03,.08,.12],[.765,-.04,.045,.065],[.785,-.043,.001,.002]],oval);
  // three white bands with thin black edges. The middle one bulges forward
  const bands=[[z=>z-.39+.12*y0*y0,.06],[z=>z+.02-.09*sst(.24,0,Math.abs(y0)),.075],[z=>z+.56,.05]];
  let y0=0;
  const paint=(y,z)=>{
    y0=y;
    const c=ORANGE.clone().lerp(DEEP,sst(.02,.25,y)*.7);
    for(const[at,w]of bands){
      const d=Math.abs(at(z));
      c.lerp(INK,sst(w+.034,w+.016,d));
      c.lerp(WHITE,sst(w+.008,w-.008,d))
    }
    return c
  };
  sheet(k,hi?36:16,hi?72:26,(u,v)=>B.skin(u*TAU,v),(u,v,x,y,z)=>{
    const c=paint(y,z),d=y+.055-.1*(z-.76);
    return c.lerp(INK,sst(.66,.7,z)*Math.exp(-d*d*26000)*.8)
  },24);
  const back=edgeOf(B,1),under=edgeOf(B,-1),n=hi?22:10,m=hi?6:3;
  const rim=(u,v)=>ORANGE.clone().lerp(DEEP,.4*Math.pow(S(u*50),2)).lerp(INK,sst(.74,.84,v));
  sail(k,n,m,u=>{const z=mix(.3,-.55,u);return[[0,back(z)-.02,z],[0,.8,-.6]]},u=>.05+.1*hump(u)*(1-.5*Math.exp(-Math.pow((u-.5)/.08,2)))+.05*sst(.55,.8,u)*sst(1,.9,u),rim);
  sail(k,hi?14:7,m,u=>{const z=mix(-.2,-.56,u);return[[0,under(z)+.02,z],[0,-.75,-.65]]},u=>.05+.13*hump(u),rim);
  sail(k,hi?14:8,m,u=>{const f=mix(-1,1,u);return[[0,.075*f,-.7],[0,S(f*.6),-C(f*.6)]]},u=>.33-.07*Math.pow(2*u-1,2),rim);
  for(const s of[-1,1]){
    const[x,y,z]=B.on(B.aOf(-.06,.26,s),.26);
    sail(k,hi?10:5,m,u=>{const f=mix(-1,.9,u);return[[x-s*.01,y+.06*f,z],[s*.6,S(f)*.8,-C(f)*.75],[.7,0,s*.5]]},u=>.24,rim);
    sail(k,5,4,u=>[[s*.05,-.26,.2-.08*u],[s*.3,-.7,-.65]],u=>.2*hump(u)+.04,rim);
    eye(k,B,.05,.57,s,.042,'#c8641a',hi)
  }
  return k
}
/* ---------- pufferfish ---------- big eyes and a small smile. ball: blown up round, with every spine standing out */
function puffer(hi,ball=false){
  const k=new Kit,SAND=K('#c9a267'),BACK=K('#8a6438'),BELLY=K('#fff6e2'),SPOT=K('#3a2618'),FIN=K('#e8c987');
  const B=ball
    ?torso([[-.72,.0,.002,.03],[-.7,.0,.014,.07],[-.6,.0,.026,.09],[-.5,.0,.07,.22],[-.36,-.01,.116,.37],[-.1,-.02,.15,.475],[.16,-.02,.15,.475],[.38,-.01,.118,.37],[.52,.0,.08,.235],[.6,.0,.055,.14],[.65,.0,.032,.075],[.665,.0,.001,.002]],oval)
    :torso([[-.76,.02,.002,.03],[-.74,.02,.02,.07],[-.6,.02,.034,.085],[-.4,.015,.066,.155],[-.14,.0,.112,.25],[.12,-.01,.145,.295],[.36,.0,.155,.29],[.52,.01,.142,.24],[.64,.0,.11,.17],[.72,-.01,.066,.098],[.76,-.014,.034,.05],[.77,-.015,.001,.002]],oval);
  const big=ball?1.9:1;
  sheet(k,hi?40:18,hi?56:26,(u,v)=>B.skin(u*TAU,v),(u,v,x,y,z)=>{
    const h=y/big+.03*(nz(z*8,y*8)-.5),c=SAND.clone().lerp(BACK,sst(.04,.2,h)*.8);
    c.lerp(BELLY,sst(-.02,-.1,h));
    // round brown spots over the back
    const a=u*TAU,gx=z*13/big+.5*(Math.floor(a*3.2)%2),gy=a*3.2,ix=Math.floor(gx),iy=Math.floor(gy);
    const r=.24+.18*hash(ix+31,iy+7);
    c.lerp(SPOT,.8*sst(r+.12,r-.08,Math.hypot(gx-ix-.5,gy-iy-.5))*sst(-.05,.04,h)*(hash(ix+5,iy+50)>.25?1:0));
    c.lerp(SPOT,.55*sst(.05,.02,Math.abs(z-(ball?.44:.49)))*sst(.0,.06,h)); // a dark bar over the eyes
    const lip=y-(ball?.0:-.02);
    return c.lerp(SPOT,.8*sst(ball?.59:.7,ball?.62:.725,z)*Math.exp(-lip*lip*9000))
  },24);
  // spines: flat against the skin when it is calm, straight out when it is not
  const L=ball?.13:.075;
  for(let i=0,n=hi?ball?170:90:ball?60:0;i<n;i++){
    const a=i*2.39996,v=mix(.22,.84,(i+.5)/n),p=B.skin(a,v),z=p[2],w=B.at(v),nx=S(a)/Math.max(.03,w[2])*.05,ny=C(a)/Math.max(.05,w[3])*.12,nzz=ball?(z-.03)*.9:-1.1,l=Math.hypot(nx,ny,nzz)||1;
    const d=ball?[nx/l*.36,ny/l,nzz/l]:[nx/l*.4,ny/l,nzz/l],o=[-d[1],d[0],0],r=.0085*(ball?1.5:1),c=(ny>0?SAND:BELLY).clone().lerp(WHITE,.45);
    sheet(k,3,1,(u,t)=>{
      const b=u*TAU,q=r*(1-t);
      return[p[0]+d[0]*L*t+S(b)*q*.4,p[1]+d[1]*L*t+C(b)*q*Math.abs(o[1]||1)+C(b)*q*.6,p[2]+d[2]*L*t+S(b)*q]
    },(u,t)=>c,24)
  }
  const ray=(u,v)=>FIN.clone().lerp(BACK,.35*Math.pow(S(u*26),2)*v),m=hi?5:3,back=edgeOf(B,1),under=edgeOf(B,-1);
  sail(k,hi?9:5,m,u=>{const f=mix(-1,1,u);return[[0,.02+.06*f,-.71],[0,S(f*.5),-C(f*.5)]]},u=>.24-.03*Math.pow(2*u-1,2),ray);
  sail(k,hi?8:4,m,u=>{const z=mix(-.42,-.58,u);return[[0,back(z)-.02,z],[0,.75,-.7+.3*u]]},u=>.19-.05*u,ray);
  sail(k,hi?8:4,m,u=>{const z=mix(-.42,-.58,u);return[[0,under(z)+.02,z],[0,-.75,-.7+.3*u]]},u=>.17-.05*u,ray);
  for(const s of[-1,1]){
    const q=ball?.3:.24,[x,y,z]=B.on(B.aOf(-.02,q,s),q);
    sail(k,hi?9:5,m,u=>{const f=mix(-1,1,u);return[[x-s*.006,y+.07*f,z],[s*.3,S(f)*.8,-C(f)*.6],[.5,0,s*.8]]},u=>.2,ray);
    // eyes like marbles
    const ez=ball?.44:.5,[X,Y,Z]=B.on(B.aOf(ball?.17:.12,ez,s),ez),e=.075;
    k.sp(e,X-s*.012,Y,Z,'#e9dcae',0,.42,1,1,hi?18:10);
    k.sp(e*.68,X+s*.006,Y,Z+.012,'#0a1512',0,.42,1,1,hi?16:9);
    k.sp(e*.2,X+s*.026,Y+.03,Z+.036,'#ffffff',.7,.5,1,1,8);
    k.sp(e*.1,X+s*.028,Y-.02,Z+.03,'#7fffe0',.5,.5,1,1,6)
  }
  return k
}
const WHITE=K('#fff8ea');
/* A body along a bent line. P: [height, z, half width, half thickness], from the tail to the snout. col(v, a, ring) paints it.
   Bony rings and ridges as on a seahorse; at(v) gives [y, z, width, thickness, dy, dz] with the direction it runs in */
function bony(k,P,nu,nv,rings,col){
  const L=torso(P,oval),at=v=>{
    const p=L.at(v),a=L.at(Math.max(0,v-.004)),b=L.at(Math.min(1,v+.004)),dy=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dy,dz)||1;
    return[p[0],p[1],Math.max(0,p[2]),Math.max(0,p[3]),dy/l,dz/l]
  };
  sheet(k,nu,nv,(u,v)=>{
    const[y,z,w,h,dy,dz]=at(v),a=u*TAU,ring=Math.abs(((v*rings)%1)-.5)*2,edge=1+.09*Math.pow(Math.abs(C(a*3.5)),6)*sst(.95,.8,v),r=edge*(1+.09*sst(.55,1,ring)*sst(.86,.78,v));
    // across the line: x to the side, and (dz, -dy) toward its back
    return[S(a)*w*r,y+C(a)*h*r*dz,z-C(a)*h*r*dy]
  },(u,v)=>col(v,u*TAU,Math.abs(((v*rings)%1)-.5)*2),24);
  return at
}
/* ---------- seahorse ---------- upright, about 1.3 tall */
function seahorse(hi,tone=0){
  const k=new Kit,[BASE,DARK,LIGHT]=[['#f2b233','#a8601c','#fff0b0'],['#ef7f4a','#9c3a22','#ffdcb8'],['#d9c1e8','#7d5a9c','#ffffff']][tone].map(K);
  const at=bony(k,[[-.56,.12,.002,.002],[-.52,.15,.009,.009],[-.54,.215,.013,.013],[-.61,.235,.018,.018],[-.695,.195,.024,.024],[-.72,.1,.03,.03],[-.66,.01,.036,.037],[-.53,-.045,.044,.046],[-.37,-.045,.056,.06],[-.21,-.0,.078,.088],[-.04,.04,.1,.128],[.14,.03,.098,.12],[.3,-.03,.074,.08],[.44,-.065,.056,.058],[.56,-.03,.062,.066],[.61,.055,.068,.078],[.595,.15,.05,.062],[.555,.25,.027,.032],[.52,.35,.024,.027],[.49,.435,.03,.034],[.482,.46,.02,.022],[.48,.466,.001,.001]],hi?24:12,hi?170:60,34,(v,a,ring)=>{
    const c=BASE.clone().lerp(DARK,.5*sst(.5,0,ring)*sst(.88,.8,v)+.25*(nz(v*50,a*2)-.3));
    c.lerp(LIGHT,.6*sst(-.3,-.95,C(a))*sst(.35,.5,v)*sst(.8,.7,v)); // a pale belly
    c.lerp(LIGHT,.75*sst(.78,.86,nz(v*60+9,a*2.4+4)));
    return c.lerp(DARK,.35*sst(.9,.98,v))
  });
  // a small crown, and spines along the back
  for(let i=0;i<5;i++){
    const f=mix(-1.1,.7,i/4);
    sail(k,3,4,u=>[[.0,.655+.012*C(f),.03+.03*S(f)+(u-.5)*.03],[0,C(f),S(f)]],u=>.075*S(PI*(.15+.7*u)),(u,v)=>BASE.clone().lerp(LIGHT,v))
  }
  if(hi)for(let i=0;i<15;i++){
    const[y,z,,h,dy,dz]=at(.3+i*.031);
    k.st([0,y+dz*h*.9,z-dy*h*.9],[0,y+dz*(h+.035),z-dy*(h+.035)],.008,'#'+LIGHT.getHexString(),4)
  }
  // the fin on its back is all that drives it
  sail(k,hi?16:7,hi?5:3,u=>{const[y,z,,h,dy,dz]=at(mix(.44,.55,u));return[[0,y+dz*h*.8,z-dy*h*.8],[0,.25,-1]]},u=>.05+.12*Math.pow(S(PI*(.1+.8*u)),.6),(u,v)=>LIGHT.clone().lerp(BASE,.3+.5*Math.pow(S(u*40),2)).lerp(DARK,.5*sst(.8,1,v)));
  for(const s of[-1,1]){
    sail(k,5,3,u=>[[s*.055,.55-.06*u,-.015],[s*.7,0,-.7],[.7,0,s*.7]],u=>.07,(u,v)=>LIGHT.clone().lerp(BASE,.4));
    k.sp(.03,s*.05,.607,.1,'#'+LIGHT.getHexString(),0,.6,1,1,hi?14:8);
    k.sp(.019,s*.06,.607,.104,'#0c0a08',0,.6,1,1,hi?12:7);
    k.sp(.006,s*.07,.617,.112,'#ffffff',.6,1,1,1,6)
  }
  return k
}
/* ---------- leafy sea dragon ---------- looks like a bit of drifting kelp */
function dragon(hi){
  const k=new Kit,GOLD=K('#d8b13c'),OLIVE=K('#7d8a2e'),DARK=K('#4d4a1c'),PALE=K('#fff3b8'),VIO=K('#8a5fd0'),PINK=K('#e98a6a');
  const at=bony(k,[[-.3,-.98,.002,.002],[-.34,-.88,.012,.012],[-.32,-.74,.017,.017],[-.25,-.6,.022,.023],[-.16,-.47,.03,.032],[-.07,-.34,.044,.05],[.01,-.18,.066,.082],[.05,.0,.08,.104],[.02,.17,.07,.086],[-.02,.3,.048,.054],[.03,.41,.038,.04],[.13,.48,.038,.04],[.21,.56,.046,.05],[.205,.65,.036,.042],[.16,.76,.02,.022],[.11,.88,.018,.019],[.075,.97,.024,.026],[.07,.99,.001,.001]],hi?22:10,hi?130:50,30,(v,a,ring)=>{
    const c=GOLD.clone().lerp(OLIVE,sst(.2,.9,C(a))*.7);
    c.lerp(DARK,.4*sst(.5,0,ring)*sst(.8,.7,v)+.2*(nz(v*40,a*2)-.4));
    c.lerp(PINK,.5*sst(-.2,-.9,C(a))*sst(.35,.55,v));
    // violet stripes down the neck and chest
    c.lerp(VIO,.8*sst(.5,.8,S(v*230))*sst(.45,.5,v)*sst(.72,.66,v)*sst(.5,-.1,C(a)));
    c.lerp(PALE,.8*sst(.78,.86,nz(v*50+9,a*2.4+4)));
    return c
  });
  // one ragged leaf from P along d, wide toward w
  const leaf=(P,d,w,L,W,seed)=>{
    const l=Math.hypot(...d),D=d.map(q=>q/l),X=[D[1]*w[2]-D[2]*w[1],D[2]*w[0]-D[0]*w[2],D[0]*w[1]-D[1]*w[0]];
    for(const s of[1,-1])sheet(k,hi?6:3,hi?12:5,(u,v)=>{
      const e=2*u-1,q=W*(.12+.88*Math.pow(S(PI*Math.pow(v,.75)),.8))*(1+.35*S(v*17+seed+e*2)),t=L*v,sag=-.22*L*v*v;
      const wave=.03*S(v*7+seed)*v;
      return[P[0]+D[0]*t+w[0]*e*q+X[0]*(wave+s*.002),P[1]+D[1]*t+w[1]*e*q+X[1]*(wave+s*.002)+sag,P[2]+D[2]*t+w[2]*e*q+X[2]*(wave+s*.002)]
    },(u,v)=>OLIVE.clone().lerp(GOLD,.35+.5*sst(.2,1,v)).lerp(DARK,.55*sst(.22,.05,Math.abs(2*u-1))*(1-v*.6)).lerp(PALE,.35*sst(.7,1,Math.abs(2*u-1))),24,0,s<0)
  };
  // a stalk that forks into three leaves
  const spray=(v,up,s,L,seed)=>{
    L*=1.2;
    const[y,z,,h,dy,dz]=at(v),P=[0,y+dz*h*up*.8,z-dy*h*up*.8],d=[s*.4,up*.95*Math.max(.4,dz),-.45-.3*hash(seed,2)],Q=P.map((p,i)=>p+d[i]*L*.42);
    k.pipe([P,P.map((p,i)=>p+d[i]*L*.2+(i==1?.01:0)),Q],.009,'#8a7a30');
    for(let i=0;i<3;i++){
      const f=(i-1)*.62;
      leaf(Q,[d[0]+s*.15*i,d[1]*C(f)-d[2]*S(f)*up*.5,d[2]*C(f)+S(f)*.8*up],[s*.25,.35,.9].map((q,j)=>j==0?q:q),L*(.62-.1*Math.abs(i-1)),.045+.025*hash(seed,i),seed*3+i*2)
    }
    leaf(P.map((p,i)=>mix(p,Q[i],.55)),[d[0]*.4,d[1]*.5,-.9],[0,.9,.3],L*.36,.026,seed)
  };
  spray(.2,1,.4,.3,1);
  spray(.23,-1,-.3,.26,2);
  spray(.33,1,-.3,.4,3);
  spray(.35,-1,.3,.32,4);
  spray(.46,1,.35,.46,5);
  spray(.5,-1,-.35,.42,6);
  spray(.55,-1,.4,.36,7);
  spray(.755,1,0,.26,8);
  leaf([0,.17,.6],[.1,-.8,-.3],[0,.3,.9],.14,.022,3);
  // clear little fins on its back and neck do the swimming
  sail(k,hi?14:6,4,u=>{const[y,z,,h]=at(mix(.36,.44,u));return[[0,y+h*.7,z],[0,.9,-.4]]},u=>.09*Math.pow(S(PI*(.1+.8*u)),.6),(u,v)=>PALE.clone().lerp(GOLD,.4));
  for(const s of[-1,1]){
    sail(k,5,3,u=>[[s*.035,.1-.05*u,.45],[s*.75,0,-.65],[.65,0,s*.75]],u=>.08,()=>PALE);
    k.sp(.028,s*.036,.225,.585,'#ffe9a0',0,.6,1,1,hi?14:8);
    k.sp(.017,s*.047,.225,.588,'#0c0a08',0,.6,1,1,hi?12:7);
    k.sp(.005,s*.055,.234,.595,'#ffffff',.6,1,1,1,6)
  }
  return k
}
/* ---------- deep sea angler ---------- all mouth, with a little lamp of its own */
function angler(hi){
  const k=new Kit,SKIN=K('#4a3444'),DARK=K('#1d141f'),WARM=K('#7a5560'),MAW=K('#0a0508'),GUM=K('#8c3b48');
  const B=torso([[-.78,.02,.002,.03],[-.76,.02,.016,.075],[-.64,.02,.026,.09],[-.46,.02,.056,.17],[-.22,.01,.1,.3],[.04,.0,.138,.4],[.28,-.01,.15,.42],[.46,-.03,.14,.36],[.58,-.06,.112,.27],[.655,-.09,.074,.17],[.685,-.1,.036,.08],[.692,-.1,.001,.002]],(s,c,z,y,w,h,a)=>{
    // lumpy, wrinkled skin
    const q=1+(.05*(nz(z*9+30,a*3)-.5)+.03*(nz(z*24+3,a*8)-.5))*sst(.7,.5,z);
    return[s*w*q,y+c*h*q]
  });
  sheet(k,hi?48:20,hi?64:28,(u,v)=>B.skin(u*TAU,v),(u,v,x,y,z)=>{
    const m=nz(z*8+3,y*8+u*9),c=SKIN.clone().lerp(DARK,sst(.35,.75,m)*.7).lerp(WARM,.5*sst(.62,.85,nz(z*17,y*17+40)));
    return c.lerp(DARK,.45*sst(.05,.35,y))
  },24);
  // the mouth: t runs from one corner to the other, up from the lower lip (0) to the upper one (1)
  const on=(t,q,out)=>{
    const s=t<0?-1:1,w=1-t*t,z=mix(.33,.665,Math.pow(w,.55)),y=-.02+.1*Math.abs(t)-.0*w+mix(-.225,.085,q)*Math.pow(w,.6),p=B.on(B.aOf(Math.max(-.5,y),z,s),z),f=Math.sqrt(Math.min(1,Math.abs(t)*1.7));
    return[p[0]*f*(1+out),p[1],p[2]+out*.5+.01]
  };
  sheet(k,hi?28:14,hi?8:4,(u,v)=>on(2*u-1,v,.05),(u,v)=>MAW.clone().lerp(GUM,.55*sst(.22,0,Math.min(v,1-v))),24);
  for(const q of[0,1]){
    // lips, and long thin teeth like needles of glass
    const P=[];
    for(let i=0;i<=(hi?16:8);i++)P.push(on(mix(-.985,.985,i/(hi?16:8)),q,.06));
    k.pipe(P,.017,'#6b4a54');
    for(let i=0,n=hi?15:7;i<n;i++){
      const t=mix(-.84,.84,(i+.5)/n),p=on(t,q,.075),l=(.075+.075*hash(i,q*9+3))*(q?.8:1.15)*(1-.5*t*t),dir=q?-1:1;
      sheet(k,5,2,(u,v)=>{const a=u*TAU,r=.0125*(1-v)+.0008;return[p[0]+S(a)*r*.5,p[1]+dir*l*v,p[2]+C(a)*r+.03*S(v*PI*.7)]},()=>K('#f4f0dc'),24,0,!q)
    }
  }
  const m=hi?5:3,ray=(u,v)=>WARM.clone().lerp(DARK,.5+.4*Math.pow(S(u*24),2)),back=edgeOf(B,1),under=edgeOf(B,-1);
  sail(k,hi?12:6,m,u=>{const f=mix(-1,1,u);return[[0,.02+.065*f,-.73],[0,S(f*.6),-C(f*.6)]]},u=>.27+.05*Math.abs(S(u*18)),ray);
  sail(k,8,m,u=>{const z=mix(-.36,-.62,u);return[[0,back(z)-.02,z],[0,.8,-.6]]},u=>.16+.03*Math.abs(S(u*13)),ray);
  sail(k,8,m,u=>{const z=mix(-.4,-.62,u);return[[0,under(z)+.02,z],[0,-.8,-.6]]},u=>.14+.03*Math.abs(S(u*13)),ray);
  for(const s of[-1,1]){
    const[x,y,z]=B.on(B.aOf(-.1,.0,s),.0);
    sail(k,hi?9:5,m,u=>{const f=mix(-.9,.9,u);return[[x-s*.006,y+.06*f,z],[s*.35,S(f)*.8,-C(f)*.7],[.6,0,s*.7]]},u=>.17+.03*Math.abs(S(u*15)),ray);
    // small, cloudy, slightly worried eyes
    const[X,Y,Z]=B.on(B.aOf(.2,.42,s),.42);
    k.sp(.05,X-s*.006,Y,Z,'#5c404c',0,.45,1,1,hi?14:8);
    k.sp(.036,X+s*.004,Y,Z+.008,'#a9e6da',.12,.45,1,1,hi?14:8);
    k.sp(.018,X+s*.012,Y-.002,Z+.018,'#050608',0,.45,1,1,10)
  }
  // the rod and its lamp
  k.pipe([[0,.37,.3],[0,.55,.36],[0,.66,.52],[0,.62,.7],[0,.53,.78]],.012,'#6b4a54');
  k.sp(.05,0,.49,.79,'#8dfff0',2.2,.5,1.1,1,hi?16:10);
  for(let i=0;i<3;i++)k.st([0,.46,.79],[(i-1)*.02,.38-.02*(i%2),.8+.02*(i-1)],.004,'#c8fff4',4);
  return k
}
/* ---------- stoplight parrotfish ---------- every color at once: green scales with rose edges, a sunset face, and a beak */
function parrot(hi){
  const k=new Kit,TEAL=K('#12b3a0'),GREEN=K('#3fd07a'),ROSE=K('#ff5d8f'),SUN=K('#ffc93a'),VIOLET=K('#7a4be0'),SKY=K('#2f9dff'),BEAK=K('#f4f1df'),INK=K('#123a44');
  const B=torso([[-.76,.0,.002,.03],[-.74,.0,.03,.095],[-.62,.0,.046,.115],[-.46,.0,.075,.165],[-.2,.0,.118,.25],[.06,.0,.142,.285],[.3,.0,.145,.27],[.48,-.005,.132,.225],[.62,-.02,.104,.165],[.71,-.035,.075,.11],[.765,-.045,.05,.068],[.79,-.048,.03,.04],[.8,-.05,.001,.002]],oval);
  sheet(k,hi?64:18,hi?96:28,(u,v)=>B.skin(u*TAU,v),(u,v,x,y,z)=>{
    // big scales in rows, each with a rose edge toward the tail
    const row=y*17,r=Math.floor(row),gz=z*14+(r&1)*.5,s=gz-Math.floor(gz),edge=Math.max(sst(.3,.08,s),sst(.36,.5,Math.abs(row-r-.5))*.7);
    const c=TEAL.clone().lerp(GREEN,sst(.18,-.12,y)).lerp(SKY,.5*sst(.1,.26,y));
    if(hi)c.lerp(ROSE,.72*edge*sst(.42,.3,z)*sst(-.66,-.55,z));
    else c.lerp(ROSE,.2);
    c.lerp(SUN,.95*sst(1.1,.7,Math.hypot((z+.58)/.13,y/.07)));       // the yellow light before its tail
    // the face: rose with teal ribbons that run back from the mouth past the eye
    const face=sst(.36,.44,z+.12*Math.abs(y)),wave=y+.05-.42*(z-.72)*sst(.9,.4,z)*S(z*5);
    const m=mix(0,1,face);
    if(m>0){
      const f=ROSE.clone().lerp(SUN,.65*sst(.02,-.12,y)).lerp(VIOLET,.6*sst(.06,.2,y));
      f.lerp(TEAL,.95*Math.max(sst(.02,.008,Math.abs(wave)),sst(.02,.008,Math.abs(y-.1-.12*(z-.55))),sst(.016,.006,Math.abs(y-.035-.05*(z-.55)))));
      c.lerp(f,m)
    }
    c.lerp(SUN,.9*sst(.03,.014,Math.hypot(z-.36,y-.075)));           // and one on its shoulder
    c.lerp(BEAK,sst(.742,.756,z));
    const d=y+.05;
    return c.lerp(INK,sst(.735,.75,z)*Math.exp(-d*d*30000)*.9)
  },24);
  const back=edgeOf(B,1),under=edgeOf(B,-1),n=hi?30:10,m=hi?7:3;
  const lined=(u,v)=>ROSE.clone().lerp(SUN,.55*sst(.3,.6,v)*sst(.85,.6,v)).lerp(TEAL,.95*sst(.2,.05,v)).lerp(SKY,.95*sst(.86,.93,v));
  sail(k,n,m,u=>{const z=mix(.36,-.56,u);return[[0,back(z)-.02,z],[0,.86,-.5]]},u=>.06+.075*hump(u)*(1+.1*S(u*90)),lined);
  sail(k,n,m,u=>{const z=mix(-.06,-.56,u);return[[0,under(z)+.02,z],[0,-.86,-.5]]},u=>.05+.075*hump(u),lined);
  // the tail: a crescent with long corners and a yellow moon in it
  sail(k,hi?26:9,m+2,u=>{const f=mix(-1,1,u);return[[0,.09*f,-.72],[0,S(f*.62),-C(f*.62)]]},u=>.24+.17*Math.pow(Math.abs(2*u-1),3),(u,v)=>{
    const f=Math.abs(2*u-1),c=TEAL.clone().lerp(ROSE,.8*sst(.62,.8,f));
    c.lerp(SUN,.95*sst(.16,.05,Math.abs(v-.6-.1*f))*sst(.75,.6,f));
    return c.lerp(SKY,.9*sst(.88,.95,v))
  });
  for(const s of[-1,1]){
    const[x,y,z]=B.on(B.aOf(-.03,.3,s),.3);
    sail(k,hi?11:5,m,u=>{const f=mix(-.7,.8,u);return[[x-s*.01,y+.06*f,z],[s*.6,S(f)*.8,-C(f)*.75],[.7,0,s*.5]]},u=>.2+.08*u,(u,v)=>ROSE.clone().lerp(SKY,sst(.5,.95,v)));
    sail(k,5,4,u=>[[s*.05,-.25,.2-.07*u],[s*.25,-.75,-.6]],u=>.19*(1-u)+.04,(u,v)=>SKY.clone().lerp(ROSE,.7*v));
    eye(k,B,.075,.53,s,.034,'#ffd24a',hi)
  }
  return k
}
/* ---------- mandarinfish ---------- the most colorful fish there is: blue with orange rivers over it, big green eyes and round fans.
   Modelled thin, see FAT */
function mandarin(hi){
  const k=new Kit,BLUE=K('#1534e0'),SKY=K('#22b8f2'),ORANGE=K('#ff6a12'),GREEN=K('#1fd08a'),YEL=K('#ffe04a'),INK=K('#0a1240');
  const B=torso([[-.72,.0,.002,.02],[-.7,.0,.03,.06],[-.56,.0,.05,.082],[-.34,.0,.082,.125],[-.06,.0,.112,.17],[.2,.0,.13,.195],[.42,.004,.135,.2],[.56,.0,.128,.18],[.67,-.015,.1,.135],[.74,-.03,.066,.085],[.775,-.04,.036,.045],[.785,-.042,.001,.002]],oval);
  // rivers: where a slow, folded noise crosses the middle
  const river=(a,b)=>{
    const p=nz(a*3.1+9,b*3.1+4)*2.2,q=nz(a*3.1+40,b*3.1+70)*2.2;
    return Math.abs(S((a+.35*p)*9+(b+.35*q)*13+p*2.4))
  };
  const paint=(a,b,calm=0)=>{
    const f=river(a,b),c=BLUE.clone().lerp(SKY,.45*sst(.8,1,f));
    c.lerp(INK,.7*sst(.5,.42,f)*sst(.3,.4,f));
    return c.lerp(ORANGE,.97*sst(.4,.31,f)*(1-calm))
  };
  sheet(k,hi?80:18,hi?120:28,(u,v)=>B.skin(u*TAU,v),(u,v,x,y,z)=>{
    const c=paint(z*1.25+Math.abs(x)*.6,y*1.5+(x>0?0:.6)),d=y+.045;
    // a green face with blue lines, a yellow chin
    const face=sst(.42,.56,z+.35*(.05-y));
    if(face>0)c.lerp(GREEN.clone().lerp(YEL,.7*sst(-.02,-.12,y)).lerp(BLUE,.95*sst(.36,.24,river(z*1.7+3,y*2+8))),face*.9);
    return c.lerp(INK,sst(.72,.745,z)*Math.exp(-d*d*26000)*.75)
  },24);
  const back=edgeOf(B,1),under=edgeOf(B,-1),n=hi?34:10,m=hi?12:4;
  const fan=(u,v)=>paint(u*.9+2,v*.7+1,.25*v).lerp(SKY,.95*sst(.86,.93,v)).lerp(ORANGE,.35*Math.pow(Math.abs(S(u*28)),8));
  // a first fin like a flag with a long ray in front, then the second one
  sail(k,hi?18:7,m,u=>{const z=mix(.3,.06,u);return[[0,back(z)-.02,z],[0,.95,-.3-.35*u]]},u=>.13+.17*Math.pow(1-u,3)+.07*S(u*PI),fan);
  sail(k,n,m,u=>{const z=mix(-.02,-.54,u);return[[0,back(z)-.02,z],[0,.86,-.5]]},u=>.06+.17*hump(u),fan);
  sail(k,n,m,u=>{const z=mix(-.02,-.54,u);return[[0,under(z)+.02,z],[0,-.86,-.5]]},u=>.05+.13*hump(u),fan);
  // a round fan of a tail
  sail(k,n,m,u=>{const f=mix(-1,1,u);return[[0,.055*f,-.68],[0,S(f*.85),-C(f*.85)]]},u=>.36-.05*Math.pow(2*u-1,2),fan);
  for(const s of[-1,1]){
    const[x,y,z]=B.on(B.aOf(-.05,.26,s),.26);
    sail(k,n,m,u=>{const f=mix(-1.1,1,u);return[[x-s*.01,y+.05*f,z],[s*.75,S(f)*.75,-C(f)*.6],[.6,0,s*.6]]},u=>.24,fan);
    // it stands on two broad fins under its chest
    sail(k,hi?16:6,m,u=>{const f=mix(-.7,.8,u);return[[s*.05,-.17,.36-.03*u],[s*.62,-.62,.35*S(f)-.12],[.5,.4,s*.6]]},u=>.24+.03*S(u*PI),fan);
    // eyes on top of its head, like a frog's
    k.sp(.052,s*.07,.165,.53,'#17a56e',0,.75,1,1,hi?18:9);
    k.sp(.041,s*.086,.172,.538,'#ff8a2a',0,.62,1,1,hi?18:9);
    k.sp(.026,s*.1,.176,.545,'#07080f',0,.6,1,1,hi?16:8);
    k.sp(.008,s*.113,.186,.555,'#ffffff',.6,.7,1,1,6)
  }
  return k
}
return{parrot,mandarin,emperor,idol,clown,puffer,seahorse,dragon,angler,FAT}})();
