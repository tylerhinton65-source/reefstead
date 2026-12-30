/* ---------- A barracuda ----------
   Tyler, Dec 30 2026: "Also we need barracudas lol". Model only, js/game/barracudas.js moves them.
   One body, 1.9 long, facing +z: a silver spear with dark bars on its back, two small fins far apart, a forked tail, a big eye, and a
   lower jaw that sticks out, with the teeth showing. */
const BARRAKIT=(()=>{
const T=THREE,PI=Math.PI,TAU=PI*2,S=Math.sin,C=Math.cos,{Kit,hash}=MODELS,{sheet,fin,torso,nz}=CREATURES;
const K=c=>new T.Color(c),sst=(a,b,x)=>{
  x=Math.max(0,Math.min(1,(x-a)/(b-a)));
  return x*x*(3-2*x)
};
function build(hi){
  const k=new Kit;
  const BACK=K('#2d4450'),STEEL=K('#6f93a6'),SILVER=K('#dce8ee'),PEARL=K('#f8f8f3'),BAR=K('#1b2b36'),GREEN=K('#7fa79a'),INK=K('#0c1216'),FIN=K('#33434b'),TIP=K('#c9d3d2');
  const gill=(y,z)=>z-.375+3.2*(y+.01)*(y+.01);
  // the upper half with the upper jaw
  const B=torso([[-.79,0,.002,.002],[-.78,0,.012,.034],[-.7,0,.024,.044],[-.58,0,.044,.057],[-.4,0,.064,.077],[-.18,.001,.078,.093],[.06,.002,.084,.101],[.24,.002,.083,.1],[.36,.001,.08,.096],[.44,0,.074,.088],
    [.52,-.001,.066,.077],[.6,-.001,.057,.064],[.68,-.002,.048,.051],[.76,-.004,.039,.038],[.84,-.007,.029,.025],[.9,-.01,.019,.015],[.935,-.012,.009,.007],[.945,-.012,.001,.001]],(s,c,z,y,w,h)=>{
    let W=w,H=h;
    const Y=y+c*H,g=gill(Y,z),near=sst(.08,.045,Math.abs(Y+.01));
    W*=1+.07*sst(-.004,.006,g)*sst(.14,.04,g)*near-.04*Math.exp(-g*g*9000)*near;
    // a brow over the eye, a flat top, and room for the lower jaw
    W*=1+.07*Math.exp(-Math.pow((Y-.042)/.014,2)-Math.pow((z-.6)/.07,2));
    H*=1-.09*Math.pow(Math.max(0,c),6)*sst(.4,.55,z);
    if(c<0)H*=1-.5*sst(.55,.68,z);
    return[s*W,y+c*H]
  });
  sheet(k,hi?40:14,hi?104:26,(u,v)=>B.skin(u*TAU,v),(u,v,x,y,z)=>{
    const m=nz(z*7+4,y*12+2)-.5,f=nz(z*24+5,y*30+x*9+30)-.5,h=y+.014*m+.008*f,c=SILVER.clone().lerp(PEARL,sst(-.02,-.07,h));
    c.lerp(STEEL,.75*sst(.0,.045,h));
    c.lerp(BACK,.92*sst(.042,.078,h));
    c.lerp(GREEN,.35*sst(.022,0,Math.abs(h-.036)));
    // about twenty dark bars from its back down to the middle, each a little bent and none like the next
    const q=(z+.55*Math.abs(y-.02))*15.5,i=Math.floor(q),bar=sst(.36,.17,Math.abs(q-i-.5+.05*m));
    c.lerp(BAR,.62*bar*sst(-.024-.022*hash(i+9,4),.018,y)*sst(-.76,-.7,z)*sst(.36,.28,z));
    // a few black blots low on its side, most of them near the tail
    if(hi){
      const gx=z*13+3,gy=y*22+9,ix=Math.floor(gx),iy=Math.floor(gy);
      if(hash(ix+3,iy+17)>.62+.3*sst(-.4,.2,z))c.lerp(INK,.8*sst(.42,.26,Math.hypot(gx-ix-.5,(gy-iy-.5)*.8))*sst(-.075,-.05,y)*sst(.01,-.01,y)*sst(.25,.1,z))
    }
    // small scales that glint, and the line along its side
    c.multiplyScalar(1+.06*S(z*170)*S(y*210+x*60)*sst(.34,.28,z));
    c.lerp(BACK,.4*sst(.0045,.001,Math.abs(y-.012-.012*sst(.1,.35,z)))*sst(.36,.32,z)*sst(-.76,-.7,z));
    const g=gill(y,z),side=sst(.08,.04,Math.abs(y+.01));
    c.lerp(PEARL,.35*sst(.02,.05,g)*sst(.16,.09,g)*sst(.05,.0,Math.abs(y)));
    c.lerp(BAR,side*(.5*sst(.013,.002,Math.abs(g))+.25*sst(-.03,-.002,g)*sst(.004,-.001,g)));
    c.lerp(BACK,.5*sst(.05,.025,Math.hypot((z-.6)*.9,y-.02)));
    // the long mouth
    return c.lerp(INK,.85*sst(.6,.64,z)*sst(-.012,-.022,y-.05*(.9-z))*sst(.95,.9,z))
  },24);
  // the lower jaw is longer than the upper one, with a blunt chin
  const J=torso([[.5,-.045,.002,.002],[.53,-.047,.036,.028],[.62,-.047,.045,.027],[.7,-.043,.041,.022],[.78,-.038,.035,.0185],[.86,-.033,.028,.0165],[.93,-.028,.021,.015],[.965,-.026,.013,.0105],[.978,-.025,.001,.001]],
    (s,c,z,y,w,h)=>[s*w,y+c*h*(c>0?.5:1)]);
  sheet(k,hi?24:9,hi?26:8,(u,v)=>J.skin(u*TAU,v),(u,v,x,y,z)=>{
    const up=C(u*TAU);
    return SILVER.clone().lerp(PEARL,sst(.1,-.7,up)).lerp(STEEL,.6*sst(.84,.95,z)).lerp(INK,.85*sst(.3,.6,up))
  },24);
  // teeth: long ones in front, small ones behind, no two the same
  if(hi)for(const s of[-1,1])for(let i=0;i<8;i++){
    const z=.68+i*.034,big=i%3==1?1.7:.85+.5*hash(i+2,s+5),t=(z-.62)/.36;
    k.add(new T.ConeGeometry(.0042,.012*big,5),'#f6f3e6',0,k.m(s*(.036-.02*t),-.0285+.012*t+.004*big,z,0,0,s*.12),0);
    if(i<7)k.add(new T.ConeGeometry(.0038,.01*big,5),'#f6f3e6',0,k.m(s*(.04-.024*t),-.021+.002*t-.003*big,z+.012,PI,0,s*.12),0)
  }
  const top=z=>B.on(0,z)[1],low=z=>B.on(PI,z)[1];
  const put=(x,y,z,ry,rz,L,lead,trail,th,col,side=1,root=.2)=>{
    const o=k.o;
    k.o=o.clone().multiply(k.m(x,y,z,0,ry,rz));
    fin(k,L,lead,trail,t=>th*(1-.72*t),col,24,hi?14:4,hi?6:3,side,root);
    k.o=o
  };
  // dark fins with thin rays, pale at the tips
  const tone=(u,v)=>{
    const c=C(u*TAU),ray=Math.pow(Math.abs(C(c*11)),6);
    return FIN.clone().lerp(STEEL,.5*sst(.5,-.7,c)+.12*nz(u*9,v*7)).lerp(TIP,.8*sst(.8,.97,v)+.25*sst(-.6,-1,c)).lerp(INK,.4*ray*sst(.05,.2,v)*sst(1,.8,v))
  };
  put(0,top(.1)-.008,.1,0,PI/2,.115,t=>.055-.1*t-.03*t*t,t=>-.06-.03*t,.007,tone,1,.2);
  put(0,top(-.4)-.007,-.4,0,PI/2,.12,t=>.07-.13*t-.03*t*t,t=>-.07+.03*S(t*PI*.8)-.1*t*t,.007,tone,1,.2);
  put(0,low(-.41)+.007,-.41,0,-PI/2,.11,t=>.065-.125*t-.03*t*t,t=>-.065+.03*S(t*PI*.8)-.1*t*t,.007,tone,1,.2);
  for(const t of[-1,1])put(0,t*.012,-.74,0,t*PI/2,.2,q=>.045-.2*q-.05*q*q,q=>-.09-.02*q-.17*q*q,.011,tone,1,.1);
  for(const s of[-1,1]){
    const[x,y,z]=B.on(B.aOf(-.03,.33,s),.33);
    put(x-s*.004,y,z,s*.95,s*-.55,.12,t=>.022-.02*t-.03*t*t,t=>-.026-.03*t*t,.005,tone,s,.2);
    const[a,b,c]=B.on(B.aOf(-.082,.18,s),.18);
    put(a,b+.004,c,s*.9,s*-1.1,.085,t=>.02-.03*t,t=>-.024-.045*t,.005,tone,s,.2);
    // the eye: big, yellow-gray, with a wide pupil that seems to follow you
    const[ex,ey,ez]=B.on(B.aOf(.022,.6,s),.6),r=.0235,n=hi?16:7;
    k.sp(r*1.2,ex-s*r*.62,ey,ez,'#1a262d',0,.7,1,1.06,n);
    k.sp(r,ex-s*r*.3,ey,ez,'#b9b48a',0,.7,1,1.04,n);
    k.sp(r*.66,ex+s*r*.02,ey,ez+r*.03,'#05070a',0,.68,1,1.04,n);
    k.sp(r*.17,ex+s*r*.42,ey+r*.27,ez+r*.22,'#ffffff',.7,.6,1,1,6)
  }
  return k
}
return{build}})();
