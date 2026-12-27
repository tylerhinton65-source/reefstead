/* Big level places far out in the sea, made for a second base: open ground, ore, hot vents and a view, like the start zone at home.
   Only the plan is here. wilds.js levels the ground, deposits.js puts the ore, core.js the vents, js/game/hollow.js the scenery.
   FLATS.L: where each one is, how high its floor lies (y), how far it is level (r) and where the sea floor is itself again (R).
     ore, vents, air and lava are measured from its middle, x east and z south. lava is [x, z, half as wide], from high to low.
   Keep every part of one more than 402 from the middle of the map (CORE in wilds.js), and out of reach of the landmarks. */
const FLATS=(()=>{
const S=Math.sin,ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
const L=[{
  id:'hollow',name:'Hearth Hollow',sub:'Level black sand, ore on the doorstep and lava for a view. Good ground for a base.',
  x:360,z:-346,y:-9,r:54,R:80,
  ore:[['iron',39,8],['copper',11,40],['sand',25,-34],['glass',-32,22]],
  vents:[[-32,-31],[-40,-6]],
  air:[[-8,-46],[31,31]],
  lava:[[-94,14,2],[-84,9,2.8],[-74,3,2.4],[-66,2,3.2],[-60,8,4.2],[-58,17,3.4],[-54,26,4.3],[-48,34,3.8],[-42,41,4.6],[-37,46,5]],
  pond:[-33,49,10]
}];
// a little out of round, so the rim doesn't look drawn with a compass
const off=(p,x,z)=>{
  const a=Math.atan2(x-p.x,z-p.z);
  return Math.hypot(x-p.x,z-p.z)*(1+.07*S(a*3+1)+.045*S(a*5+4))
};
const by=(x,z)=>L.find(p=>Math.abs(x-p.x)<p.R*1.2&&Math.abs(z-p.z)<p.R*1.2);
// how level it is here, 0 to 1, and which place it is
function near(x,z){
  const p=by(x,z),f=p?1-ss(p.r,p.R,off(p,x,z)):0;
  return f>0?[f,p]:null
}
// how far it is from here to the edge of the lava, less than 0 in it
function lava(x,z){
  const p=by(x,z);
  if(!p)return 99;
  const X=x-p.x,Z=z-p.z,[a,b,r]=p.pond;
  let d=Math.hypot(X-a,Z-b)-r;
  for(let i=1;i<p.lava.length;i++){
    const[u,v,w]=p.lava[i-1],[s,t,q]=p.lava[i],k=Math.min(1,Math.max(0,((X-u)*(s-u)+(Z-v)*(t-v))/((s-u)**2+(t-v)**2)));
    d=Math.min(d,Math.hypot(X-u-(s-u)*k,Z-v-(t-v)*k)-w-(q-w)*k)
  }
  return d
}
const all=k=>L.flatMap(p=>p[k].map(q=>({p,q})));
return{
  L,near,lava,
  // 1 in and round one, 0 from 40 m past its rim: its own light holds that far
  calm:(x,z)=>L.reduce((v,p)=>Math.max(v,1-ss(p.R,p.R+40,Math.hypot(x-p.x,z-p.z))),0),
  ore:all('ore').map(({p,q:[k,x,z]})=>[k,p.x+x,p.z+z]),
  vents:all('vents').map(({p,q:[x,z]})=>({x:p.x+x,z:p.z+z})),
  air:all('air').map(({p,q:[x,z]})=>({x:p.x+x,z:p.z+z}))
}
})();
