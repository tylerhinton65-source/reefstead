/* ---------- A killer whale ----------
   Models only, js/game/orcas.js moves them. Built 3 long with the nose toward +z, for the dolphins' effect (mDolphin), so it is
   drawn about 2.4 times as big. ORCAKIT.body(hi) is everything they share, bull(hi) and cow(hi) the fin on the back and the
   flippers: a bull's fin is as tall as you are, a cow's is short and curved. Both are built in the place where they sit, so
   they bend along with the body. Surface kind: 24. */
const ORCAKIT=(()=>{
const T=THREE,PI=Math.PI,TAU=PI*2,S=Math.sin,C=Math.cos,{Kit}=MODELS,{sheet,cut,fin,torso,nz}=CREATURES;
const K=c=>new T.Color(c),mix=(a,b,t)=>a+(b-a)*t,sst=(a,b,x)=>{
  x=Math.max(0,Math.min(1,(x-a)/(b-a)));
  return x*x*(3-2*x)
};
const BLACK=K('#0d1216'),SOOT=K('#1c252c'),WHITE=K('#ffffff'),CREAM=K('#e9e6dc'),GRAY=K('#8d989d'),INK=K('#05080a');
// a line through points [z, y]
const curve=P=>z=>{
  if(z<=P[0][0])return P[0][1];
  for(let i=1;i<P.length;i++)if(z<=P[i][0])return mix(P[i-1][1],P[i][1],sst(P[i-1][0],P[i][0],z));
  return P[P.length-1][1]
};
const lip=curve([[1,-.125],[1.12,-.1],[1.3,-.082],[1.5,-.07]]);
// below this line it is white: the whole lower jaw, a narrow waist between the flippers, the belly
const belly=curve([[-.95,-.4],[-.72,-.25],[-.45,-.235],[-.1,-.27],[.25,-.318],[.5,-.29],[.75,-.2],[.95,-.135],[1.05,-.115],[1.2,-.092],[1.5,-.07]]);
/* The white and the gray have crisp edges (Tyler, Dec 30 2026: "how hard is it to make the spots on the whale less blurry?"): each patch
   is a shape that says how far inside it a point is, below 0 outside, and `cut` slices the skin along its edge. */
// an egg round (y, z), turned by a
const egg=(y,z,y0,z0,h,l,a)=>{
  const c=C(a),s=S(a),dz=z-z0,dy=y-y0,p=(dz*c+dy*s)/l,q=(dy*c-dz*s)/h;
  return(1-Math.hypot(p,q*(1+.25*p)))*h
};
// a brush stroke that bends from a by b to c, points [y, z], w wide at the start, halfway and at the end, with round ends
const stroke=(a,b,c,w)=>{
  const P=Array.from({length:17},(_,i)=>{
    const t=i/16,q=1-t,at=n=>q*q*a[n]+2*q*t*b[n]+t*t*c[n];
    return[at(0),at(1),q*q*w[0]+2*q*t*w[1]+t*t*w[2]]
  }),most=Math.max(...w)+.1,z0=Math.min(a[1],c[1])-most,z1=Math.max(a[1],c[1])+most;
  return(y,z)=>{
    if(z<z0||z>z1)return-.1; // far from it
    let d=-.1;
    for(let i=1;i<P.length;i++){
      const[A,B]=[P[i-1],P[i]],dy=B[0]-A[0],dz=B[1]-A[1],t=Math.max(0,Math.min(1,((y-A[0])*dy+(z-A[1])*dz)/(dy*dy+dz*dz)));
      d=Math.max(d,mix(A[2],B[2],t)-Math.hypot(y-A[0]-dy*t,z-A[1]-dz*t))
    }
    return d
  }
};
// two shapes in one, with the corner between them r wide filled in
const melt=(a,b,r)=>{
  const h=Math.max(0,r-Math.abs(a-b))/r;
  return Math.max(a,b)+h*h*r/4
};
// at the mouth it stays just under the dark line of the lips
const jaw=z=>mix(belly(z),lip(z)-.009,sst(.96,1.06,z));
const flank=stroke([-.27,-.02],[-.19,-.42],[-.035,-.74],[.05,.12,.035]);
const white=(x,y,z)=>Math.max(melt(Math.min(jaw(z)-y,z+.89),flank(y,z),.09),egg(y,z,.075,.845,.062,.165,-.2));
// the gray saddle behind the fin
const saddle=stroke([.37,-.2],[.27,-.36],[.11,-.43],[.09,.1,.02]),gray=(x,y,z)=>y>0?saddle(y,z):-1;
const B=torso([[-1.5,.02,.002,.002],[-1.42,.02,.036,.062],[-1.2,.02,.07,.14],[-.85,.015,.165,.24],[-.4,.005,.285,.33],[.1,0,.345,.372],[.55,-.005,.335,.355],[.88,-.012,.283,.305],[1.12,-.03,.218,.242],[1.31,-.048,.15,.172],[1.44,-.062,.083,.1],[1.49,-.068,.034,.042],[1.502,-.07,.002,.002]],(s,c,z,y,w,h)=>{
  const Y=y+c*h,d=Y-lip(z),j=sst(.98,1.06,z)*sst(1.5,1.47,z);
  // a groove for the mouth, a ridge along the tail, and a hint of a beak
  const r=1-.05*j*Math.exp(-d*d*7000),thin=1-.3*sst(-.75,-1.2,z)*Math.pow(Math.abs(c),3),brow=1-.035*Math.exp(-Math.pow((z-1.36)/.045,2))*sst(0,.6,c);
  return[s*w*r*thin*brow,y+c*h*r*brow]
});
function body(hi){
  const k=new Kit;
  sheet(k,hi?120:44,hi?210:72,(u,v)=>B.skin(u*TAU,v),(u,v,x,y,z)=>{
    const f=nz(z*13+5,y*15+x*8+30),m=nz(z*3+40,y*6+x*3+9),c=BLACK.clone().lerp(SOOT,.45*m+.25*f);
    if(gray(x,y,z)>0)c.lerp(GRAY,.62+.2*f);
    // the belly, the arm of white that sweeps up along its flank, and the patch behind and over the eye
    if(white(x,y,z)>0)c.copy(WHITE).lerp(CREAM,.35*m+.1*f);
    const d=y-lip(z);
    return c.lerp(INK,sst(.98,1.03,z)*Math.exp(-d*d*15000)*.85)
  },24);
  cut(k,0,white);
  cut(k,0,gray);
  for(const s of[-1,1]){
    const[ex,ey,ez]=B.on(B.aOf(-.042,1.075,s),1.075);
    k.sp(.032,ex-s*.016,ey,ez,'#36434c',0,.7,.75,1.2,hi?16:8);
    k.sp(.019,ex+s*.001,ey-.001,ez+.002,'#4a2c18',0,.75,.92,1.1,hi?16:8);
    k.sp(.0105,ex+s*.0075,ey-.001,ez+.003,'#030405',0,.75,.95,1.1,hi?14:8);
    k.sp(.005,ex+s*.0155,ey+.007,ez+.009,'#ffffff',.8,1,1,1,8);
    // flukes, white below with a dark rim
    const o=k.o;
    k.o=o.clone().multiply(k.m(0,.02,-1.36));
    fin(k,.5,t=>.2-.36*Math.pow(t,1.2),t=>-.13-.15*S(Math.min(1,t*1.6)*PI/2)-.19*t*t,.042,(u,v)=>{
      const up=S(u*TAU),rim=Math.abs(C(u*TAU));
      return BLACK.clone().lerp(SOOT,.4*nz(v*9,u*6)).lerp(WHITE,sst(-.12,-.3,up)*sst(.93,.8,rim)*sst(.93,.8,v)*sst(.02,.12,v)*.95)
    },24,hi?22:9,hi?10:5,s,.12);
    k.o=o
  }
  // the blowhole
  const[bx,by,bz]=B.on(0,.95);
  k.sp(.03,bx,by-.006,bz,'#05080a',0,1.2,.3,.6,12);
  k.sp(.026,bx,by-.003,bz+.015,'#232d34',0,1.25,.38,.5,10);
  return k
}
function fins(hi,bull){
  const k=new Kit,o=k.o,dark=(u,v)=>BLACK.clone().lerp(SOOT,.5*nz(v*9+3,u*6)+.1),q=t=>Math.pow(1-t,.8);
  k.o=o.clone().multiply(k.m(0,.33,.1,0,0,PI/2));
  // straight up like a sail, or a hook
  if(bull)fin(k,.68,t=>.23*q(t)-.2*t*t-.02,t=>-.235*q(t)-.16*t-.02*t*t-.02*S(t*PI),.046,dark,24,hi?26:10,hi?9:5,1,.12);
  else fin(k,.33,t=>.23*q(t)-.3*t*t,t=>-.22*q(t)-.29*t*t+.03*S(t*PI),.042,dark,24,hi?20:9,hi?8:5,1,.2);
  k.o=o;
  const L=bull?.66:.5,w=bull?1.25:1;
  for(const s of[-1,1]){
    k.o=o.clone().multiply(k.m(s*.24,-.21,.66,0,s*.42,s*-.5));
    // a broad round paddle
    fin(k,L,t=>w*(.1+.06*S(Math.min(1,t*1.15)*PI*.85))-.06*t-.05*t*t,t=>-w*(.1+.09*S(Math.min(1,t)*PI*.72))-.03*t,.042,(u,v)=>{
      const up=S(u*TAU);
      return dark(u,v).lerp(CREAM,sst(-.35,-.7,up)*sst(.5,.2,v)*.5)
    },24,hi?22:9,hi?9:5,s,.22);
    k.o=o
  }
  return k
}
return{body,bull:hi=>fins(hi,true),cow:hi=>fins(hi,false)}})();
