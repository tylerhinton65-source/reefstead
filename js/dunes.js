/* The giant dunes of the Long Sands. Load before wilds.js. One global: DUNES.
   Tyler, Jan 1 2027: the sands need "something more interesting, especially on the way to the pirate ship"; big dunes, no spires.
   They are cut out of the old ground and never piled on top: the crests are as high as the sand was before and the valleys between
   them are up to DEEP lower. So nothing anybody built is buried, its legs just get longer. Level clearings keep their height.
   They come at you like waves on the way from home to the galleon: first the tall steep side, then the crest and a long gentle back.
     cut(x,z)   how much lower the ground is here, before wilds.js fades it out at clearings and at the edge of the region
     lip(x,z)   1 on a crest, 0 in a valley */
const DUNES=(()=>{
const DEEP=14,LONG=70,STEEP=.43; // metres from crest to crest, and how much of that is the steep side
const WAY=[-.4991,.8665];        // from home to the galleon
const cl=v=>v<0?0:v>1?1:v,ss=(a,b,v)=>{v=cl((v-a)/(b-a));return v*v*(3-2*v)};
const hs=(i,j)=>{let n=Math.imul(i|0,374761393)+Math.imul(j|0,668265263)+77003;n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296};
const no=(x,z)=>{
  const i=Math.floor(x),j=Math.floor(z);
  let u=x-i,v=z-j;
  u=u*u*(3-2*u);
  v=v*v*(3-2*v);
  const a=hs(i,j),b=hs(i+1,j),c=hs(i,j+1),d=hs(i+1,j+1);
  return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v
};
// one wave. A round foot, then straight up to the crest; behind it a long slope that flattens out
const EDGE=.03;
function side(s){
  const p=s-Math.floor(s);
  if(p<STEEP){const t=p/STEEP;return t<.3?t*t/.51:(t-.15)/.85}
  const t=(p-STEEP)/(1-STEEP);
  return 1-t*(1.35-.35*t)
}
// height on the dune from 0 (valley) to 1 (crest), and where between two crests this is
function lip(x,z){
  const u=x*WAY[0]+z*WAY[1],v=x*WAY[1]-z*WAY[0];
  // the crests wind, and no two are the same distance apart
  const s=u/LONG+(no(v*.017,u*.006+3)-.5)*1.15+(no(v*.045+9,u*.02)-.5)*.22+.36,n=Math.floor(s),p=s-n;
  const h=(side(n+p-EDGE)+side(n+p)+side(n+p+EDGE))/3; // the crest a little round, or it draws like saw teeth
  // along its length a crest swells and sinks, so there are passes between the high ones
  return cl(h)*(.55+.45*ss(.22,.62,no(v*.021+n*7.3,n*3.1)))
}
return{DEEP,lip,cut:(x,z)=>DEEP*(1-lip(x,z))}
})();
