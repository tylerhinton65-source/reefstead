/* ---------- A manatee ----------
   Models only, js/game/manatees.js moves them. Built 3 long with the nose toward +z, for the dolphins' effect (mDolphin).
   MANATEEKIT.build(hi) gives {body, arm}: the arm is a left flipper (+x) that turns on SHOULDER; the right one is the same
   shape turned over. Round as a potato, wrinkled like an elephant, with a paddle for a tail. Surface kind: 0. */
const MANATEEKIT=(()=>{
const T=THREE,PI=Math.PI,TAU=PI*2,S=Math.sin,C=Math.cos,{Kit,hash}=MODELS,{sheet,fin,torso,nz,curve}=CREATURES;
const K=c=>new T.Color(c),mix=(a,b,t)=>a+(b-a)*t,sst=(a,b,x)=>{
  x=Math.max(0,Math.min(1,(x-a)/(b-a)));
  return x*x*(3-2*x)
};
const BACK=K('#77736b'),SIDE=K('#989287'),PALE=K('#b0a79a'),DARK=K('#2f2d2a'),PINK=K('#b98f80');
const SHOULDER=[.3,-.2,.6];
const lip=curve([[1.18,-.17],[1.27,-.185],[1.36,-.2],[1.5,-.205]]);
const B=torso([[-1.02,.0,.06,.05],[-.95,0,.15,.105],[-.75,0,.25,.19],[-.4,-.01,.41,.35],[0,-.02,.52,.47],[.35,-.02,.5,.46],[.65,-.02,.41,.385],[.85,-.02,.315,.3],[1.02,-.015,.25,.25],[1.16,-.03,.215,.222],[1.29,-.062,.197,.198],[1.4,-.09,.182,.172],[1.475,-.105,.15,.145],[1.515,-.112,.085,.088],[1.527,-.114,.002,.002]],(s,c,z,y,w,h)=>{
  const q=Math.abs(s),Y=y+c*h,d=Y-lip(z),m=sst(1.18,1.27,z);
  // folds of skin round the neck, the shoulders, the belly and the tail
  const f=.014*S(z*40+c*2+nz(z*4,c*3)*3)*sst(.6,.8,z)*sst(1.24,1.08,z)+.008*S(z*34+c*3)*sst(-.4,-.7,z)+.006*S(z*23+c*4)*sst(-.2,-.8,c)*sst(.75,.4,z);
  // the big soft upper lip hangs over on both sides, with a dent in the middle, and the small chin hides under it
  const flap=m*(.2*sst(.2,.7,q)*Math.exp(-Math.pow((c+.32)/.36,2))-.17*Math.exp(-s*s*34)*Math.exp(-Math.pow((c+.35)/.45,2))*sst(1.34,1.46,z));
  const chin=.22*m*sst(-.58,-.9,c),crease=.1*m*Math.exp(-d*d*5200),step=.05*Math.exp(-Math.pow((z-1.3)/.05,2))*sst(.3,.9,c);
  const ring=.03*Math.exp(-Math.pow((z-1.13)/.05,2)-Math.pow((Y-.035)/.05,2));
  const r=1+f+flap-crease-step-ring;
  return[s*w*r*(1-chin*.4),y+c*h*r*(1-chin)]
});
// the broad colors. The cracks, the wrinkles and the algae on its back are painted dot by dot (kind 31, HIDE in game/graphics.js)
function skin(x,y,z){
  const m=nz(z*3+20,y*4+x*3+7),f=nz(z*11+x*7,y*12+31),c=BACK.clone().lerp(SIDE,sst(.3,-.15,y+.12*(m-.5)));
  c.lerp(PALE,sst(-.2,-.5,y)*.45+.22*sst(.62,.85,f));
  return c.multiplyScalar(.86+.24*f)
}
function body(hi){
  const k=new Kit;
  sheet(k,hi?100:26,hi?190:40,(u,v)=>B.skin(u*TAU,v),(u,v,x,y,z)=>{
    const c=skin(x,y,z),d=y-lip(z),q=Math.abs(x);
    c.lerp(PALE,.45*sst(1.24,1.42,z)*sst(.12,-.15,y));
    c.lerp(PINK,.5*sst(1.38,1.5,z)*sst(-.1,-.17,y)*sst(-.25,-.2,y));
    // the mouth, low under the lip
    return c.lerp(DARK,.9*Math.exp(-d*d*9000)*sst(1.2,1.28,z))
  },31);
  // the paddle, with shallow ribs that fan out to its edge
  sheet(k,hi?60:12,hi?56:14,(u,v)=>{
    const a=u*TAU,q=v*1.02,w=mix(.13,.37,sst(.05,.55,q))*Math.sqrt(Math.max(0,1-Math.pow(Math.max(0,(q-.45)/.56),2.4))),th=mix(.078,.018,sst(0,.55,v)),e=S(a);
    return[e*w*(1-.02*sst(.6,1,v)*Math.abs(S(e*9))),C(a)*th*Math.pow(Math.max(.02,1-Math.abs(e)*.8),.5)*(1+.16*S(e*22)*sst(.25,.6,v)),mix(-.9,-1.54,v)]
  },(u,v,x,y,z)=>skin(x,y>0?.3:-.1,z).lerp(PALE,.4*sst(.75,1,v)*nz(x*30,z*20)),31,0,true);
  for(const s of[-1,1]){
    const o=k.o;
    // small kind eyes, deep in a ring of wrinkles
    const[ex,ey,ez]=B.on(B.aOf(.035,1.13,s),1.13);
    k.o=o.clone().multiply(k.m(ex-s*.014,ey,ez,0,s*1.22,0));
    k.dk=21; // glossy
    k.sp(.027,0,0,0,'#120c09',0,1,1,1,hi?20:8);
    k.dk=undefined;
    SEAKIT.lids(k,.027,[.86,.62,.66],.0095,v=>DARK.clone().lerp(SIDE,sst(.15,.6,v)),31,hi);
    k.sp(.0042,-.007,.0095,.0252,'#ffffff',.7,1,1,.5,8);
    k.o=o;
    // the nostrils: two lids on top of the snout, each with a dark half moon
    const[nx,ny,n2]=B.on(s*.62+(s<0?TAU:0),1.497);
    k.dk=31;
    k.sp(.034,nx,ny-.009,n2-.014,'#8d877c',0,1.05,.8,.9,hi?16:6);
    k.dk=undefined;
    k.sp(.0165,nx,ny-.002,n2+.008,'#0d0b0a',0,1.15,.62,.7,hi?14:6);
    // short stiff bristles on the lips
    if(hi)for(let i=0;i<46;i++){
      const z=1.3+.19*hash(i,s+3),y0=-.075-.1*hash(i,s+9),[x,y,q]=B.on(B.aOf(y0,z,s),z);
      if(y<lip(z)+.01)continue;
      k.st([x*.985,y,q-.002],[x*1.04+s*.004,y-.014,q+.018],.0012,'#cabfa8',4)
    }
  }
  return k
}
// a flipper with three or four nails, along +x
function arm(hi){
  const k=new Kit;
  fin(k,.48,t=>.1+.035*S(t*PI)-.02*t,t=>-.085-.05*S(Math.min(1,t*1.1)*PI*.8),t=>.052*(1-t*.6)*(1+.07*S(t*40)*sst(.5,.1,t)),(u,v)=>{
    const c=skin(v*.3,S(u*TAU)*.2,v*.8+.2);
    return c.lerp(PALE,.35*sst(.7,1,v))
  },31,hi?34:9,hi?14:5,1,.25);
  for(let i=0;i<4;i++)k.sp(.016,.432+.022*S(i*1.05),.012,.055-i*.042,'#cdbfa6',0,1.35,.55,.95,hi?12:5);
  return k
}
return{build:hi=>({body:body(hi),arm:arm(hi)}),SHOULDER}})();
