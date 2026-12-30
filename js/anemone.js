/* The big sea anemone the clownfish live in (js/game/anemones.js puts it in the sea and moves it). One global: ANEMONEKIT.
   Two parts, both drawn with the fish's own effect (mFish), so they cost no loading time:
   arm(i,hi)  one soft arm with a bulb at its tip. It lies along z like a fish, root at ROOT and tip at the tail, so the stroke of
              a fish's tail becomes the slow wave of an arm.
   body(i,hi) the column with its folded rim. Built SMALL times smaller than life: the effect only leaves alone what is slim.
   LOOKS      the three colorings, i above */
const ANEMONEKIT=(()=>{
const {sheet}=CREATURES,{Kit}=MODELS,PI=Math.PI,TAU=PI*2,S=Math.sin,C=Math.cos,K=c=>new THREE.Color(c);
const ROOT=.62,LONG=1.77,SMALL=3.2;
const sst=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};
// column, its folds, the root of an arm, its middle, its tip
const LOOKS=[
  ['#8a3f9c','#c274cc','#c0668c','#ecb494','#f23a8e'],
  ['#b8472f','#e8805a','#4f9a62','#a2dc8e','#9650f0'],
  ['#d8c7a8','#fff0d4','#d0783a','#eaac5c','#ece0cb']
].map(L=>L.map(K));
// where the rings of an arm sit: most of them on the round bulb
const RINGS=[[0,.3,.62,.88,.925,.965,.99,1],[0,.16,.32,.48,.63,.77,.875,.9,.92,.945,.968,.986,.997,1]],TIP=.948,BULB=.092;
function arm(i,hi){
  const k=new Kit,[,,A,B,E]=LOOKS[i],T=RINGS[+hi],n=T.length-1,fat=hi?1:1.35;
  const wide=t=>{
    const b=BULB*BULB-Math.pow(LONG*(t-TIP),2),slim=(.082-.034*sst(0,.75,t))*sst(1,.96,t);
    return Math.max(slim,b>0?Math.sqrt(b):0)*fat
  };
  sheet(k,hi?8:5,n,(u,v)=>{
    const t=T[Math.round(v*n)],a=-u*TAU,r=v>=1?0:wide(t);
    // a soft double bend, no two sides alike once they are turned
    return[S(a)*r+.13*S(t*4.2)*t,C(a)*r-.5*t*t+.16*S(t*PI),ROOT-LONG*t]
  },(u,v)=>{
    const t=T[Math.round(v*n)],c=A.clone().multiplyScalar(.7).lerp(B,sst(.0,.6,t)); // darker deep down, so a dive lamp does not turn it white
    return c.lerp(E,sst(.84,.91,t))
  },24);
  return k
}
function body(i,hi){
  const k=new Kit,[A,B,D]=LOOKS[i],q=1/SMALL;
  // from the foot up the outside, over the wavy rim, and in to the mouth
  const P=[[.38,-.1],[.33,.0],[.245,.13],[.24,.24],[.33,.34],[.44,.41],[.485,.45],[.44,.475],[.3,.47],[.12,.455],[.03,.42],[0,.4]];
  sheet(k,hi?64:26,hi?33:12,(u,v)=>{
    const a=-u*TAU,f=v*(P.length-1),n=Math.min(P.length-2,Math.floor(f)),w=f-n;
    const r=P[n][0]+(P[n+1][0]-P[n][0])*w,y=P[n][1]+(P[n+1][1]-P[n][1])*w,rim=sst(.32,.48,r)*sst(.3,.42,y);
    const R=r*(1+.1*rim*S(a*7+.6)+.035*S(a*19)*sst(.42,.2,y)*sst(0,.1,r));
    return[S(a)*R*q,(y+rim*.05*S(a*7+2)+rim*.02*S(a*12))*q,C(a)*R*q]
  },(u,v,x,y,z)=>{
    const top=sst(.58,.66,v),c=A.clone().lerp(B,sst(.0,.42,y/q)*(.45+.55*Math.pow(.5+.5*S(u*TAU*19),2)));
    c.lerp(D,top*.8);
    return c.multiplyScalar(1-.45*sst(.86,1,v))
  },24);
  return k
}
return{arm,body,ROOT,LONG,SMALL,LOOKS}})();
