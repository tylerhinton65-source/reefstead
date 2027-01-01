/* ---------- The way from home to the Greedy Magpie ----------
   Tyler, Dec 28 2026: "the sandy area between the start zone and the magpie are a little bare ... coral, a little more grass, or rock
   formations, keep it pretty sparse though". The low plants of bloom.js were there, but nothing stood taller than your knee. So now
   there is a rock formation about every 45 metres on either side of the way, each another shape than the last, with coral on it and
   round it, and patches of the home reef's grass. Open sand stays between them.
     fins    slabs of layered rock that lean one after another      stack   flat rocks piled up, with coral on top
     arch    a stone arch to swim through                           spires  a few tall leaning stones
   Everything stands on fixed spots (SPOTS), never on level ground kept for bases, in gardens, or near vents and landmarks.
   No new effects. Built over, a formation hides and lets you through. */
const PASSAGE=(()=>{
const{CELL,hs:h0}=WILDS.kit,{learn,stone,plant,spotOf,findOf}=OASES,{clear,rough,planter}=EMBERLIFE,S=Math.sin,C=Math.cos,TAU=Math.PI*2;
const hs=(i,k)=>h0(i+3100,k+3100,23000),RK=CLIFFS.ROCK;
const n0=coarse?2:3;
// a slab on edge, its foot deep in the sand
learn('p_fin',stone(k=>{
  k.add(CLIFFS.hew(n0,31,[1.75,1.35,.46],15),'#ffffff',0,k.m(0,.55,0,.34,0,.12),RK);
  k.add(CLIFFS.hew(2,12,[.8,.5,.5],9),'#ffffff',0,k.m(1.35,.05,.35,.1,.5,.1),RK)
}),mRock,null,{});
// flat rocks on top of each other, each a little off the one below. The top is at about 2.35
learn('p_stack',stone(k=>{
  k.add(CLIFFS.hew(n0,41,[1.35,.62,1.15],12),'#ffffff',0,k.m(0,.2,0,.04,0,.05),RK);
  k.add(CLIFFS.hew(n0,17,[.9,.5,.8],12),'#ffffff',0,k.m(.12,.85,-.06,-.05,.8,.06),RK);
  k.add(CLIFFS.hew(n0,23,[1.3,.4,1.12],12),'#ffffff',0,k.m(-.08,1.42,.05,.05,1.7,-.07),RK);
  k.add(CLIFFS.hew(2,29,[.74,.42,.66],10),'#ffffff',0,k.m(.16,2,.05,.03,2.6,.1),RK)
}),mRock,null,{});
// where each one is solid: [x, height, z, radius]
const SOLID={
  p_fin:[[0,.5,0,.75],[-.95,.4,-.1,.62],[.95,.45,-.1,.62],[0,1.2,.25,.6]],
  p_stack:[[0,.4,0,1.1],[0,1.4,0,1.15],[.16,2,.05,.62]],
  c_spire:[[0,.5,0,.75],[0,1.7,0,.6]],
  rock:[[0,.1,0,.9]],
  c_arch:[[-4.1,0,0,1.35],[-3.7,2,0,1.35],[4.1,0,0,1.35],[3.7,2,0,1.35],[0,4.5,0,1.2]]
};
const SUN=['#ff9f6a','#ffc86a','#ff8f8a','#f2b0c8'],SEA=['#c79af0','#7fc8e0','#ff9fc0','#ffd98a'];
const ROUND=[
  [['c_fan',4,1,6,1,1.9],['c_rose',5,1,7,.6,1.1],['c_stag',3,2,7,.6,1],['anem',6,1,7,1,1.7]],
  [['c_tubes',4,1,6,.7,1.3],['c_brain',3,1,6,.5,1],['c_fan',3,1,6,1,1.7],['anem',6,1,7,1,1.7]],
  [['c_thicket',4,1,6,.7,1.2],['c_table',2,2,6,.9,1.5],['c_rose',4,1,7,.6,1.1],['s_urchin',4,1,6,.9,1.4]]
];

/* ---- where they stand ---- along the straight way from home, now left, now right of it */
const SHIP=PLACES.list.galleon.at,FAR=Math.hypot(...SHIP),ux=SHIP[0]/FAR,uz=SHIP[1]/FAR,ORDER=['stack','fins','arch','spires','fins','stack','spires'];
const WIDTH=100; // nothing of this is further than that from the way
const at=(u,v)=>[ux*u-uz*v,uz*u+ux*v];
const SPOTS=[],LAWNS=[];
// the dunes (js/dunes.js) stay clean sand: everything that grows keeps to the valleys between them
const bareDune=(x,z)=>WILDS.dune(x,z)>.36+.14*noise(x*.13,z*.13+40),BARE={dune:1};
{
  const wide={arch:7,fins:6,stack:4,spires:4.5};
  let kind=0;
  for(let i=0,u=178;u<FAR-85;i++,u+=23){
    const side=i%2?1:-1;
    let b=null;
    // the most level of a few spots, so it does not hang off a dune
    for(let t=0;t<14;t++){
      const w=ORDER[kind%ORDER.length],r=wide[w],[x,z]=at(u+(hs(i,t)-.5)*20,side*(9+(i%4>1?42:20)*hs(i,t+50))),I=Math.floor(x/CELL),J=Math.floor(z/CELL);
      if(!clear(x,z,r)||WILDS.plot(x,z,1.35)||DEPOSITS.at(x,z,r)||SPOTS.some(p=>Math.hypot(p.x-x,p.z-z)<30))continue;
      const f=findOf(Math.floor(I/3),Math.floor(J/3)),q=rough(x,z,r);
      if(f&&Math.hypot(f.x-x,f.z-z)<f.r+r+9||q>3)continue;
      if(!b||q<b.q)b={x,z,q,r,w,i:I,j:J,n:i,turn:hs(i,90)*TAU}
    }
    if(!b)continue;
    SPOTS.push(b);
    kind++;
    // grass to one side of it
    const a=hs(i,91)*TAU,R=8+5*hs(i,92);
    LAWNS.push({x:b.x+S(a)*R*.75,z:b.z+C(a)*R*.75,R})
  }
  // and some grass by itself
  for(let i=0,u=170;u<FAR-70;i++,u+=34){
    const[x,z]=at(u+hs(i,60)*16,(i%2?-1:1)*(6+50*hs(i,61)));
    if(LAWNS.every(p=>Math.hypot(p.x-x,p.z-z)>p.R+12))LAWNS.push({x,z,R:6+6*hs(i,62)})
  }
}
// how much of this grass there is here. wilds.js adds it to its own
WILDS.lawn=(x,z)=>{
  const u=x*ux+z*uz;
  if(u<150||u>FAR-45||Math.abs(x*uz-z*ux)>WIDTH)return 0;
  let g=0;
  for(const p of LAWNS){
    const dx=x-p.x,dz=z-p.z,d=dx*dx+dz*dz;
    if(d<p.R*p.R*1.7)g=Math.max(g,1-Math.sqrt(d)/p.R+(noise(x*.22+9,z*.22)-.5)*.8)
  }
  return g>0?ss(.05,.5,g)*.75*(1-ss(.25,.42,WILDS.dune(x,z))):0
};

/* ---- making one ---- when its square is made */
function build(c,o){
  let sd=0;
  const rn=()=>h0(o.n*7+sd++,o.n+5,24000),P=planter(c,rn),{G,all}=P,{x,z,w,turn}=o,st=S(turn),ct=C(turn);
  const spot=(a,b)=>[x+a*ct+b*st,z+b*ct-a*st];
  const put=(kd,a,b,s,r=turn,deep=.12)=>{
    const[X,Z]=spot(a,b),k=S(r),l=C(r);
    // on the lowest ground under it, so no edge hangs in the water
    let y=1e9;
    for(const[e,h,f]of SOLID[kd])if(h<1)y=Math.min(y,H(X+(e*l+f*k)*s,Z+(f*l-e*k)*s));
    const q={x:X,y:y-deep*s,z:Z,s,r,b:1.5*s,c:null};
    (G[kd]||=[]).push(q);
    for(const[e,h,f,R]of SOLID[kd]){
      const bx=X+(e*l+f*k)*s,bz=Z+(f*l-e*k)*s;
      // nothing to bump into once a room has taken its place
      c.rocks.push({o:{x:bx,y:q.y+h*s,z:bz,get off(){return q.off}},q:R*s,h:1});
      if(h<1)all.push([bx,bz,R*s])
    }
    return q
  };
  // a coral on the rock itself, h up from its foot
  const top=(q,kd,a,h,b,s,col)=>{
    const k=S(q.r),l=C(q.r);
    (G[kd]||=[]).push({x:q.x+(a*l+b*k)*q.s,y:q.y+h*q.s,z:q.z+(b*l-a*k)*q.s,s,r:rn()*TAU,b:1,c:col})
  };
  const cs=o.n%2?SUN:SEA;
  if(w=='fins')for(let i=0,n=3+Math.floor(rn()*2);i<n;i++){
    const s=(2.5-.42*i)*(.9+.2*rn()),q=put('p_fin',(rn()-.5)*2.5,-4.2+i*2.9,s,turn+(rn()-.5)*.3);
    if(i<2)top(q,'c_rose',.45,1.62,.38,.55,P.pick(cs))
  }
  else if(w=='stack'){
    const q=put('p_stack',0,0,2+.5*rn());
    top(q,'c_table',.1,2.28,0,.75+.3*rn(),P.pick(cs));
    top(q,'c_fan',-.95,1.62,.35,.8,P.pick(cs));
    top(q,'c_rose',.75,1.66,-.5,.55,P.pick(cs));
    put('p_stack',4.2,1.6,.95+.3*rn(),rn()*TAU);
    put('rock',-3.4,2.2,1+.4*rn(),rn()*TAU)
  }
  else if(w=='arch'){
    const q=put('c_arch',0,0,1.35,turn,.05);
    top(q,'c_fan',.6,5.05,0,.9,P.pick(cs));
    top(q,'c_rose',-.8,5,.1,.6,P.pick(cs));
    put('rock',7.4,2.2,1.5,rn()*TAU)
  }
  else{
    put('c_spire',0,0,2);
    put('c_spire',2.5,1.7,1.3,rn()*TAU);
    put('c_spire',-1.9,2.2,.95,rn()*TAU);
    put('rock',-2.2,-2.1,1.3,rn()*TAU)
  }
  P.grow(x,z,ROUND[o.n%3].map(([k,n,a,b,s0,s1])=>[k,n,a+1,b+(w=='arch'?3:1),s0,s1,k=='s_urchin'?['#8f7bb8','#5f5a78']:cs]),0);
  plant(c,G,rn)
}
const was=WILDS.dress;
WILDS.dress=c=>{
  was(c);
  for(const o of SPOTS)if(o.i==c.i&&o.j==c.j)build(c,o)
};
// the plants of the region keep off the stones
const plot=WILDS.plot;
WILDS.plot=(x,z,reach)=>{
  const u=x*ux+z*uz;
  if(u>150&&u<FAR&&Math.abs(x*uz-z*ux)<WIDTH)for(const o of SPOTS)if(Math.hypot(o.x-x,o.z-z)<o.r*.75)return o;
  return plot(x,z,reach)||(bareDune(x,z)?BARE:null)
};
return{SPOTS,LAWNS}
})();
