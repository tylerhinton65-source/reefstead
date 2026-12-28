/* ---------- A moray eel, the front of it ----------
   Only what comes out of its hole: from the nose at z = .62 back to z = -1.15, where it stays open, because that end never
   leaves the hole. MORAYKIT.build(hi) gives {body, jaw}; the jaw turns on GAPE [height, z]. It moves with the fish effect.
   MORAYKIT.homes(hi) gives the two homes made for it: {jar, pipe}, each with the opening at the origin, facing +z. */
const MORAYKIT=(()=>{
const T=THREE,{Kit}=MODELS,{sheet,nz}=CREATURES,PI=Math.PI,TAU=PI*2,K=c=>new T.Color(c),GAPE=[-.022,.385];
const GOLD=K('#c99a44'),PALE=K('#ecd294'),DARK=K('#2c1a0e'),GUM=K('#c98a78'),THROAT=K('#3a1412');
// z, height, half width, half height; closer together where the face is
const HEAD=[[-1.15,-.02,.02,.03],[-.8,0,.06,.09],[-.55,.012,.096,.138],[-.35,.015,.102,.148],[-.05,.02,.103,.152],[.14,.022,.1,.147],[.27,.018,.09,.127],[.36,.01,.079,.102],
  [.43,.004,.07,.081],[.49,0,.06,.066],[.54,-.004,.05,.053],[.58,-.008,.04,.041],[.605,-.01,.028,.029],[.617,-.011,.014,.015],[.62,-.011,.002,.002]];
const JAW=[[.26,-.03,.062,.066],[.35,-.032,.071,.066],[.43,-.03,.066,.054],[.5,-.026,.054,.042],[.555,-.022,.041,.031],[.588,-.019,.027,.02],[.602,-.018,.013,.01],[.606,-.018,.002,.002]];
function along(A,v){
  const s=v*(A.length-1),i=Math.min(A.length-2,Math.floor(s)),t=s-i,g=q=>A[clamp(q,0,A.length-1)],a=g(i-1),b=g(i),c=g(i+1),d=g(i+2);
  return[0,1,2,3].map(j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t))
}
// the cross section at a given z
function at(A,z){
  let lo=0,hi=1;
  for(let i=0;i<24;i++){
    const m=(lo+hi)/2;
    along(A,m)[0]<z?lo=m:hi=m
  }
  return along(A,lo)
}
// the line of the mouth: up at the corners, so it seems to smile
const lips=z=>-.021+.11*Math.pow(Math.max(0,.52-z),1.5);
// dark spots with a golden net between them, small on the face and big on the body
function paint(x,y,z){
  const q=mix(.03,.066,ss(.56,.1,z)),X=x/q+20,Y=y/q+30,Z=z/q*.8+40,i=Math.floor(X),j=Math.floor(Y),k=Math.floor(Z);
  let d1=9,d2=9;
  for(let p=-1;p<2;p++)for(let o=-1;o<2;o++)for(let l=-1;l<2;l++){
    const a=i+p,b=j+o,c=k+l,d=Math.hypot(a+.15+.7*hash(a+c*7,b)-X,b+.15+.7*hash(b+c*5,a+40)-Y,c+.15+.7*hash(c+a*3,b+80)-Z);
    if(d<d1){
      d2=d1;
      d1=d
    }else if(d<d2)d2=d
  }
  const c=GOLD.clone().lerp(PALE,.5*nz(z*9+3,y*9+7)+.35*ss(0,-.1,y));
  return c.lerp(DARK,.93*ss(.08,.2,d2-d1)*ss(.85,.55,d1)*(1-.45*ss(-.05,-.13,y)))
}
function build(hi){
  const body=new Kit,jaw=new Kit;
  sheet(body,hi?84:20,hi?210:50,(u,v)=>{
    const[z,y,w,h]=along(HEAD,v),a=u*TAU,c=Math.cos(a);
    // flat sides, a full brow over the eye, and strong cheeks
    let X=Math.sin(a)*Math.max(0,w)*(1+.1*Math.exp(-((z-.33)**2)*90)*ss(.6,.1,Math.abs(c))),Y=y+c*Math.max(0,h);
    Y+=.012*Math.exp(-((z-.44)**2)*500)*ss(.3,.9,c);
    const m=lips(z),cut=ss(.375,.42,z);
    if(Y<m)Y=mix(Y,m+.012*(1-(X/Math.max(.01,w))**2),cut);
    return[X,Y,z]
  },(u,v,x,y,z)=>{
    const[,yy,,h]=along(HEAD,v),c=paint(x,y,z);
    // the gill hole, and folds of skin round it
    const g=Math.hypot((z-.12)*1.2,y+.015);
    c.lerp(DARK,.95*ss(.03,.018,g));
    if(yy+Math.cos(u*TAU)*h<lips(z)-.002)c.lerp(GUM.clone().lerp(THROAT,ss(.54,.43,z)),ss(.385,.41,z));
    return c
  },0);
  sheet(jaw,hi?56:14,hi?70:16,(u,v)=>{
    const[z,y,w,h]=along(JAW,v),a=u*TAU,X=Math.sin(a)*Math.max(0,w),m=lips(z)-.003;
    let Y=y+Math.cos(a)*Math.max(0,h);
    if(Y>m)Y=m-.018*(1-(X/Math.max(.01,w))**2)*ss(.6,.55,z);
    return[X,Y,z]
  },(u,v,x,y,z)=>{
    const[,yy,,h]=along(JAW,v);
    if(yy+Math.cos(u*TAU)*h>lips(z)-.002)return GUM.clone().lerp(THROAT,ss(.52,.4,z));
    return paint(x,y,z).lerp(PALE,.35)
  },0);
  // the long fin down its back
  const n=hi?150:34;
  for(const s of[1,-1])sheet(body,n,hi?5:2,(u,r)=>{
    const z=mix(.2,-1.15,u),[,y,,h]=at(HEAD,z),t=(.075*Math.pow(ss(0,.3,u),.7)*ss(1,.6,u)+.003*Math.sin(u*40))*r;
    return[s*.008*(1-r)+.007*Math.sin(u*26)*r*r,y+h-.012+t,z-.5*t]
  },(u,r)=>GOLD.clone().lerp(DARK,.55+.3*Math.sin(u*150)*ss(.2,.9,r)).lerp(PALE,.75*ss(.75,1,r)),0,0,s<0);
  for(const s of[1,-1]){
    // round, friendly eyes
    const z=.487,y=.03,[,yc,w,h]=at(HEAD,z),x=s*(w*Math.sqrt(1-((y-yc)/h)**2)-.001),g=hi?22:9;
    body.sp(.0225,x-s*.004,y,z-.003,'#6e4f22',0,.62,1,1,g);
    body.sp(.021,x+s*.0015,y,z,'#f3e3b2',0,.62,1,1,g);
    body.sp(.0125,x+s*.0095,y,z+.001,'#0a0806',0,.5,1,1,g);
    if(hi)body.sp(.0036,x+s*.0145,y+.0055,z+.005,'#ffffff',.9,.6,1,1,8);
    // the two little tubes on its nose
    const N=at(HEAD,.6),q=[s*.017,N[1]+.017,.601];
    body.st(q,[s*.026,q[1]+.017,.624],.0052,'#e2b860',hi?9:5);
    // short, blunt teeth, too few and too small to look fierce
    if(hi)for(let i=0;i<5;i++){
      const tz=.578-i*.03,T1=at(HEAD,tz),J1=at(JAW,Math.min(.592,tz-.008)),r=.0026;
      body.sp(r,s*T1[2]*.8,lips(tz)-.004,tz,'#f6efdc',0,.9,1.5,.9,7);
      jaw.sp(r,s*J1[2]*.78,lips(tz)+.001,tz-.008,'#f6efdc',0,.9,1.5,.9,7)
    }
  }
  return{body,jaw}
}
function homes(hi){
  const jar=new Kit,pipe=new Kit,n=hi?44:16;
  const turned=(k,P,col,kind,m)=>sheet(k,n,m,(u,v)=>{
    const s=v*(P.length-1),i=Math.min(P.length-2,Math.floor(s)),t=s-i,a=u*TAU,r=mix(P[i][0],P[i+1][0],t),z=mix(P[i][1],P[i+1][1],t);
    const b=1+.012*(nz(Math.sin(a)*3+9,z*4+Math.cos(a)*3+9)-.5);
    return[Math.sin(a)*r*b,Math.cos(a)*r*b,z]
  },col,kind,0,true);
  // an old clay jar on its side: inside first, over the lip, then the outside
  const CLAY=K('#b8683d'),SAND=K('#d8b88a'),MOSS=K('#5f6b3c');
  const cr=[[.1,-1.7],[.42,-1.5],[.44,-1],[.3,-.5],[.19,-.25],[.18,-.06],[.2,-.005],[.235,.012],[.262,-.02],[.258,-.07],[.225,-.1],[.225,-.3],[.35,-.55],[.5,-.95],[.52,-1.25],[.46,-1.65],[.28,-2.05],[.1,-2.25],[.09,-2.4],[.001,-2.42]];
  turned(jar,cr,(u,v,x,y,z)=>{
    if(v<6/19)return K('#3a2015').lerp(CLAY,ss(-.3,-.02,z)*.7);
    const c=CLAY.clone().multiplyScalar(.8+.35*nz(z*5+3,u*9)),band=ss(.05,.02,Math.abs(z+.78))+ss(.05,.02,Math.abs(z+1.35));
    c.lerp(K('#5a2c1c'),.75*band);
    return c.lerp(MOSS,.55*ss(.5,.75,nz(x*4+20,z*4+4))*ss(-.1,.3,y)).lerp(SAND,.6*ss(-.12,-.4,y))
  },0,hi?95:38);
  for(const s of[1,-1]){
    const P=[];
    for(let i=0;i<=10;i++){
      const a=i/10*PI;
      P.push([s*(.22+.2*Math.sin(a)+.03*i/10),0,-.13-.42*i/10-.02*Math.sin(a)])
    }
    for(let i=0;i<10;i++)jar.st(P[i],P[i+1],.035,'#a85d36',hi?10:6)
  }
  // a broken length of the ship's pipe, with a flange and its bolts
  const RUST=K('#7a4426'),STEEL=K('#6d7674');
  turned(pipe,[[.2,-2.6],[.2,-.02],[.215,0],[.36,0],[.375,-.015],[.375,-.075],[.36,-.09],[.25,-.09],[.245,-.12],[.245,-2.5],[.22,-2.62]],(u,v,x,y,z)=>{
    if(v<.1)return K('#1d1815').lerp(RUST,.6*ss(-.4,0,z));
    return STEEL.clone().lerp(RUST,.35+.65*ss(.35,.65,nz(z*5+9,u*7+x*2))).lerp(MOSS,.5*ss(.55,.78,nz(x*4+31,z*3+4))*ss(-.05,.2,y))
  },0,hi?90:40);
  for(let i=0;i<8;i++){
    const a=(i+.5)/8*TAU;
    pipe.sp(.028,Math.sin(a)*.31,Math.cos(a)*.31,.008,'#5d3a24',0,1,1,.8,hi?8:5)
  }
  return{jar,pipe}
}
return{build,homes,GAPE}})();
