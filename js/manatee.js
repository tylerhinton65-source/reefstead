/* ---------- A manatee ----------
   Models only, js/game/manatees.js moves them. Built 3 long with the nose toward +z, for the dolphins' effect (mDolphin).
   MANATEEKIT.build(hi) gives {body, arm}: the arm is a left flipper (+x) that turns on SHOULDER; the right one is the same
   shape turned over. Round as a potato, wrinkled like an elephant, with a paddle for a tail. Surface kind: 0. */
const MANATEEKIT=(()=>{
const T=THREE,PI=Math.PI,TAU=PI*2,S=Math.sin,C=Math.cos,{Kit,hash}=MODELS,{sheet,fin,torso,nz}=CREATURES;
const K=c=>new T.Color(c),mix=(a,b,t)=>a+(b-a)*t,sst=(a,b,x)=>{
  x=Math.max(0,Math.min(1,(x-a)/(b-a)));
  return x*x*(3-2*x)
};
const BACK=K('#6f6d66'),SIDE=K('#8d8980'),PALE=K('#b3aca0'),MOSS=K('#66704a'),DARK=K('#3f3d39'),PINK=K('#c4a698');
const SHOULDER=[.3,-.2,.6];
const B=torso([[-1.02,.0,.06,.05],[-.95,0,.15,.105],[-.75,0,.25,.19],[-.4,-.01,.41,.35],[0,-.02,.52,.47],[.35,-.02,.5,.46],[.65,-.02,.41,.385],[.85,-.02,.315,.3],[1.02,-.015,.25,.25],[1.18,-.03,.215,.22],[1.32,-.06,.2,.195],[1.42,-.085,.175,.165],[1.485,-.1,.12,.12],[1.5,-.105,.002,.002]],(s,c,z,y,w,h)=>{
  // folds of skin round the neck, the shoulders and the tail
  const f=.011*S(z*46+c*2)*sst(.62,.8,z)*sst(1.2,1.05,z)+.007*S(z*38+c*3)*sst(-.45,-.7,z);
  // the big soft upper lip hangs over on both sides, with a dent in the middle
  const lip=sst(1.22,1.36,z)*(.13*sst(.2,.75,Math.abs(s))*sst(.35,-.5,c)-.16*Math.exp(-s*s*40)*sst(.45,-.2,c));
  return[s*w*(1+f+lip),y+c*h*(1+f+lip*.8)]
});
function skin(x,y,z){
  const m=nz(z*3+20,y*4+x*3+7),f=nz(z*15+x*7,y*17+31),g=nz(z*34+y*9+3,x*30+y*26+50),c=BACK.clone().lerp(SIDE,sst(.3,-.15,y+.12*(m-.5)));
  c.lerp(PALE,sst(-.2,-.5,y)*.45+.25*sst(.62,.85,f));
  // algae grows on their backs, because they are never in a hurry
  c.lerp(MOSS,sst(.12,.42,y+.3*(m-.5))*sst(1.1,.7,z)*(.3+.5*sst(.35,.7,f)));
  c.multiplyScalar(.86+.24*g);
  // cracks and wrinkles
  return c.lerp(DARK,.22*sst(.6,1,S(z*46+(y>0?1:-1)*2))*sst(.6,.8,z)*sst(1.22,1.05,z)+.16*sst(.78,.92,nz(z*26+5,y*7+x*5)))
}
function body(hi){
  const k=new Kit;
  sheet(k,hi?72:26,hi?120:40,(u,v)=>B.skin(u*TAU,v),(u,v,x,y,z)=>{
    const c=skin(x,y,z);
    c.lerp(PALE,.5*sst(1.24,1.42,z)*sst(.12,-.15,y));
    // the mouth, low under the lip
    return c.lerp(DARK,.75*Math.exp(-Math.pow((y+.215)/.012,2))*sst(1.26,1.34,z)*sst(.17,.12,Math.abs(x)))
  },0);
  // the paddle
  sheet(k,hi?30:12,hi?40:14,(u,v)=>{
    const a=u*TAU,q=v*1.02,w=mix(.13,.36,sst(.05,.55,q))*Math.sqrt(Math.max(0,1-Math.pow(Math.max(0,(q-.45)/.56),2.4))),th=mix(.075,.018,sst(0,.55,v));
    return[S(a)*w,C(a)*th*Math.pow(Math.max(.02,1-Math.abs(S(a))*.8),.5),mix(-.9,-1.52,v)]
  },(u,v,x,y,z)=>skin(x,y>0?.3:-.1,z).lerp(PALE,.4*sst(.75,1,v)*nz(x*30,z*20)),0,0,true);
  for(const s of[-1,1]){
    // small kind eyes in a ring of wrinkles, nostrils, whiskers
    const[ex,ey,ez]=B.on(B.aOf(.035,1.13,s),1.13);
    k.sp(.034,ex-s*.021,ey,ez,'#5d5952',0,.7,.9,1,hi?14:8);
    k.sp(.0165,ex+s*.0005,ey,ez+.001,'#0c0a09',0,.8,1,1,hi?14:8);
    k.sp(.0045,ex+s*.0125,ey+.0065,ez+.006,'#ffffff',.8,1,1,1,7);
    const[nx,ny,n2]=B.on(s*.27+(s<0?TAU:0),1.43);
    k.sp(.02,nx,ny-.004,n2,'#2b2826',0,1.1,.5,.9,hi?10:6);
    if(hi)for(let i=0;i<13;i++){
      const z=1.33+.12*hash(i,s+3),[x,y,q]=B.on(B.aOf(-.09-.12*hash(i,s+9),z,s),z);
      k.st([x*.98,y,q],[x*1.03+s*.004,y-.016,q+.02],.0016,'#a79f90',4)
    }
  }
  return k
}
// a flipper with three or four nails, along +x
function arm(hi){
  const k=new Kit;
  fin(k,.46,t=>.1+.035*S(t*PI)-.02*t,t=>-.085-.05*S(Math.min(1,t*1.1)*PI*.8),.05,(u,v)=>{
    const c=skin(v*.3,S(u*TAU)*.2,v*.8+.2);
    return c.lerp(PALE,.35*sst(.7,1,v))
  },0,hi?20:9,hi?9:5,1,.25);
  for(let i=0;i<4;i++)k.sp(.017,.41+.022*S(i*1.05),.014,.055-i*.042,'#d8cdb8',0,1.3,.6,.9,hi?9:5);
  return k
}
return{build:hi=>({body:body(hi),arm:arm(hi)}),SHOULDER}})();
