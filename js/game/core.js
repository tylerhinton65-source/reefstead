const $=i=>document.getElementById(i), T=window.THREE, PI=Math.PI;
const {Kit,TYPES,VEH,blade,coral,fishShape,ORE}=MODELS,DRKC=MODELS.C.DRK,RED2=MODELS.C.RED,{WHT,GRY,PET,COR,TEA,AMB,PNK,YEL}=MODELS.C;
const rnd=(s=>()=>((s=Math.imul(s^s>>>15,s|1),s^=s+Math.imul(s^s>>>7,s|61),(s^s>>>14)>>>0)/4294967296))(90210);
const clamp=(v,a,b)=>v<a?a:v>b?b:v, mix=(a,b,t)=>a+(b-a)*t, ss=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const R=()=>Math.random();
// how many milliseconds a frame may spend on making something big. A film shot has all the time in the world: everything is made at once
const budget=ms=>SHOTS.rush?1e9:ms;

/* ---------- Seafloor shape ---------- */
const hash=(x,z)=>{const s=Math.sin(x*127.1+z*311.7)*43758.5453;return s-Math.floor(s)};
const noise=(x,z)=>{const i=Math.floor(x),j=Math.floor(z),u=ss(0,1,x-i),v=ss(0,1,z-j);return mix(mix(hash(i,j),hash(i+1,j),u),mix(hash(i,j+1),hash(i+1,j+1),u),v)};
const fbm=(x,z)=>noise(x,z)*.55+noise(x*2.1+9,z*2.1)*.3+noise(x*4.3,z*4.3+5)*.15;
// Sunny reef in the middle, a ledge to the east, then the deep.
const off=(x,z)=>x*.88+z*.34+(fbm(x*.03+4,z*.03)-.5)*26;
function H(x,z){return WILDS.H(x,z,Math.abs(x)<150&&Math.abs(z)<150?H0(x,z):0)}
// the ground before the hills round the home reef were lowered: only for bringing older saves along
const groundBefore=(x,z)=>WILDS.heightBefore(x,z,Math.abs(x)<150&&Math.abs(z)<150?H0(x,z):0);
const undug=(x,z)=>WILDS.undug(x,z,Math.abs(x)<150&&Math.abs(z)<150?H0(x,z):0);
const groundFlat=(x,z)=>WILDS.heightFlat(x,z,Math.abs(x)<150&&Math.abs(z)<150?H0(x,z):0);
const groundSmooth=(x,z)=>WILDS.heightSmooth(x,z,Math.abs(x)<150&&Math.abs(z)<150?H0(x,z):0);
const groundDunes=(x,z)=>WILDS.heightDunes(x,z,Math.abs(x)<150&&Math.abs(z)<150?H0(x,z):0);
function H0(x,z){
  const r=Math.hypot(x,z),u=off(x,z);
  let h=(fbm(x*.022+3,z*.022+7)-.5)*7;
  h-=ss(44,60,u)*15+ss(90,108,u)*24;
  h+=ss(82,130,r)*(1-ss(20,60,u))*(8+30*fbm(x*.035,z*.035+20));
  return h;
}
const VENTS=[[62,40],[74,-6],[66,-44]].map(([x,z])=>({x,z})).concat(WILDS.vents,FLATS.vents); // new ones go last: the others keep their looks
WILDS.hot=VENTS;
/* The game measures in metres, the player reads feet (Tyler, Dec 29 2026). Every distance or depth on the screen goes through these.
   toFeet(12) is '40 ft': to the foot when it is close, then to 5 and 10, so the number stays calm. toFeet(12,1) is always to the foot */
const footage=(m,step)=>{
  const n=m*3.28084,by=step||(n<50?1:n<1000?5:10);
  return(Math.round(n/by)*by).toLocaleString('en-US')
};
const toFeet=(m,step)=>footage(m,step)+' ft';
/* The depth you read, for a height in the world. It is made to feel right to a diver and is not the real one (Tyler, Jan 2 2027: "when i was a
   diver max we would go is like 60 feet, i think 120 or 160 is the most you can go right?"). The sand round the carrier reads 130 at its
   deepest, the home reef about 110, Atlantis 165, and the very bottom of the sea just under 200. 30 ft under the surface reads 12, because
   there the surface looks so close (Jan 1). Only words: every rule uses 62-y */
const depthFeet=m=>Math.round(210*(1-Math.exp(-((Math.max(0,m)/72.9)**1.35))));
const depthText=y=>depthFeet(62-y)+' ft';
