/* ---------- A stingray ----------
   Flat and gray, with its eyes on top and a whip of a tail, the kind that lies on the sand in every aquarium (Tyler, Dec 28 2026).
   Model only, js/game/stingrays.js moves it. It faces +z, its disc is 1.2 long and 1.6 wide. The fish effect waves whatever is
   wider than .17, so it is modelled WIDE times too narrow: made wide again by the game, a wave runs along the edge of its disc. */
const STINGRAY=(()=>{
const T=THREE,PI=Math.PI,TAU=PI*2,S=Math.sin,C=Math.cos,{Kit,hash}=MODELS,{sheet,nz}=CREATURES,WIDE=2.7;
const K=c=>new T.Color(c),mix=(a,b,t)=>a+(b-a)*t,sst=(a,b,x)=>{
  x=Math.max(0,Math.min(1,(x-a)/(b-a)));
  return x*x*(3-2*x)
};
// soft round blotches: two noises at an angle, so no squares show
const blot=(a,b)=>.5+.72*(nz(a,b)+nz(a*.77+b*.64+31,b*.77-a*.64+17)-1);
function build(hi){
  const k=new Kit,GRAY=K('#7d8483'),DARK=K('#4e5556'),PALE=K('#b4b8b0'),BELLY=K('#f1efe6'),INK=K('#15181a');
  // half the width of the disc at t: 0 the back edge, 1 the blunt tip of the nose
  const zOf=t=>mix(-.6,.6,t),half=t=>.82*Math.pow(Math.max(0,S(PI*Math.pow(t,.88))),.72)*(1-.13*sst(.62,1,t))*(1+.06*S(t*TAU));
  const rise=(x,z)=>.03+.115*Math.exp(-(x*x)/.034)*sst(-.75,-.1,z)*sst(.62,.25,z)+.05*Math.exp(-(x*x)/.16)*sst(-.6,0,z)*sst(.62,.3,z);
  const skin=(x,z)=>{
    const c=GRAY.clone().lerp(DARK,.75*sst(.42,.72,blot(x*5+9,z*5+3))+.2*sst(.3,0,Math.abs(x)));
    c.lerp(PALE,.6*sst(.6,.76,blot(x*14+40,z*14+8)));
    return c.lerp(PALE,.35*sst(.1,.02,half((z+.6)/1.2)-Math.abs(x)))
  };
  sheet(k,hi?96:28,hi?72:22,(u,v)=>{
    // closer together toward the nose and the back, where it is round
    const t=.5-.5*C(PI*v),a=u*TAU,w=half(t),x=S(a)*w,z=zOf(t)-.06*Math.pow(Math.abs(S(a)),2)*sst(.2,.6,t);
    const e=Math.sqrt(Math.max(0,1-S(a)*S(a))),y=(C(a)>0?1:-.3)*rise(x,z)*Math.pow(e,.8)*Math.min(1,w*6);
    return[x/WIDE,y,z]
  },(u,v,x,y,z)=>C(u*TAU)<-.02?BELLY.clone().lerp(PALE,.4*sst(.12,.02,half((z+.6)/1.2)-Math.abs(x*WIDE))):skin(x*WIDE,z),0);
  // two rounded fins beside the root of its tail
  for(const s of[-1,1])for(const f of[1,-1])sheet(k,hi?14:6,hi?8:4,(u,v)=>{
    const a=mix(-.5,1.25,u),r=.26*v*(1-.12*Math.pow(2*u-1,2));
    return[s*(.05+S(a)*r)/WIDE,f*.012*(1-v)+.012,-.5-C(a)*r]
  },(u,v)=>f>0?GRAY.clone().lerp(DARK,.45*v):BELLY,0,0,(s<0)!=(f>0));
  // the whip
  const n=hi?26:10,at=i=>{const t=i/n;return[0,.035-.03*t+.03*S(t*3),-.5-1.35*t]};
  for(let i=0;i<n;i++)k.st(at(i),at(i+1),.034*Math.pow(1-i/n,1.1)+.005,'#474d4e',hi?9:5);
  for(const s of[-1,1]){
    // eyes on little hills, and behind each the hole it breathes through while it lies in the sand
    const x=s*.115,y=rise(x,.3)-.012;
    k.sp(.05,x/WIDE,y,.3,'#6a7170',0,1/WIDE,.8,1.15,hi?18:8);
    k.sp(.03,(x+s*.02)/WIDE,y+.016,.313,'#c9b27a',0,1/WIDE,.8,1,hi?16:8);
    k.sp(.0195,(x+s*.0315)/WIDE,y+.02,.318,'#0a0c0e',0,1/WIDE,.7,1.2,hi?14:7);
    if(hi)k.sp(.005,(x+s*.044)/WIDE,y+.031,.325,'#ffffff',.7,1/WIDE,1,1,6);
    k.sp(.034,(x+s*.012)/WIDE,y-.012,.225,'#121516',0,.8/WIDE,.7,1.25,hi?14:7)
  }
  // mouth, nose flap and gills on the pale side
  for(let i=0;i<(hi?5:0);i++)for(const s of[-1,1])k.sp(.018,s*(.13-.008*i)/WIDE,-.026,.16-.055*i,'#b9a79c',0,1.4/WIDE,.4,.3,7);
  k.sp(.05,0,-.024,.34,'#a48f86',0,1.3/WIDE,.3,.3,hi?12:6);
  return k
}
return{build,WIDE}})();
