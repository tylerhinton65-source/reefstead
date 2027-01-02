/* The rolling hills of Turtle Meadows, and round tops for Ember Ridge. Load before wilds.js. One global: MEADOW.
   Tyler, Jan 2 2027: "turtle meadows is also very flat ... Add some elevation? Some more rocks and stuff too? I dont want it all to be
   coral gardens and spires tho". Like the dunes (js/dunes.js) the hills are cut out of the old ground, never piled on top: the knolls
   are as high as the grass was and the dales between them up to DEEP lower, so nothing anybody built is buried.
     cut(x,z)    how much lower the ground is here, before wilds.js fades it out at clearings, landmarks and the edge of the region
     blunt(u)    how much lower a crest of Ember Ridge is, u: how far from its edge (0 on it). It was as sharp as paper */
const MEADOW=(()=>{
const DEEP=13;
const ss=(a,b,v)=>{v=(v-a)/(b-a);v=v<0?0:v>1?1:v;return v*v*(3-2*v)};
const hs=(i,j)=>{let n=Math.imul(i|0,374761393)+Math.imul(j|0,668265263)+91009;n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296};
const no=(x,z)=>{
  const i=Math.floor(x),j=Math.floor(z);
  let u=x-i,v=z-j;
  u=u*u*(3-2*u);
  v=v*v*(3-2*v);
  const a=hs(i,j),b=hs(i+1,j),c=hs(i,j+1),d=hs(i+1,j+1);
  return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v
};
// 1 on a knoll, 0 down in a dale: wide swells, and smaller ones turned against them
const knoll=(x,z)=>ss(.2,.78,.7*no(x/43+5,z/43)+.3*no((x+z)/29,(z-x)/29+8));
// here and there a shallow round dip in the grass
const dip=(x,z)=>ss(.66,.9,no(x/21+40,z/21));
const cut=(x,z)=>DEEP*(1-knoll(x,z))+2.2*dip(x,z);
const SOFT=.026;
const blunt=u=>{
  const a=1-u,b=1-Math.sqrt(u*u+SOFT*SOFT);
  return 46*(a**4-Math.max(0,b)**4)
};
return{DEEP,cut,knoll,blunt}
})();
