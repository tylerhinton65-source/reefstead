/* ---------- What lies and lives on Ember Ridge ----------
   Tyler, Dec 27 2026: "fill in some of the more sparse biomes". Every 40 m square of the ridge is one kind of small place (PATCH):
   a pool of lava, a causeway of basalt steps, a meadow of tube worms, a grove of dark coral, standing stones, or nothing, so it
   stays calm. In every WIDE by WIDE squares one lava pool can be big, with a stone arch over it. Only looks: nothing here can be
   taken. Nothing goes on level ground kept for bases, in gardens, or near vents and landmarks. No new effects: the lava is that of
   the hot vents, and the rest are models that were there already. */
const EMBERLIFE=(()=>{
const K=WILDS.kit,{CELL}=K,{spotOf,plant}=OASES,S=Math.sin,C=Math.cos,TAU=Math.PI*2,WIDE=3;
const hs=(i,j,k)=>K.hs(i+1300,j+1300,k+11000);
const STONE=['#7a5f5c','#5f4a4e','#87685c'],RED=['#ff5436','#ff7a45','#e8463c'],GOLD=['#ffc24d','#ff9d4d','#ffe08a'],DARK=['#6a3050','#8a3f70','#b0404a','#53304a'],WARM=['#e0683c','#e8a03c','#c23a5c','#ff7a3c'];
// how likely, then [kind, how many, from, to (metres from its middle), size from, to, colours]
const PATCH=[
  {p:.24,lava:[3.2,5.4],L:[['basalt',4,5,9,.7,1.5,STONE],['tubes',12,4.5,9,1.2,2.4,RED],['glowg',9,4.5,10,1,1.7,GOLD],['c_fan',4,6,11,1,1.9,WARM]]},
  {p:.2,steps:1,L:[['frill',7,3,10,1,1.6,WARM],['tubes',8,4,11,1.2,2,RED],['barn',8,3,10,1,1.8,['#b0a49c']]]},
  {p:.18,L:[['tubes',30,0,11,1.2,2.8,RED],['glowg',14,0,12,1,1.8,GOLD],['c_brain',4,3,11,.5,1,DARK],['rock',2,2,9,.8,1.5,STONE]]},
  {p:.18,L:[['c_tree',7,0,10,1.1,2.4,DARK],['c_fan',9,1,11,1.1,2.2,DARK],['c_thicket',6,2,12,.8,1.4,WARM],['glowg',8,1,12,1,1.6,GOLD],['anem',5,2,12,1.1,1.7,['#ffb04d','#ff8a5c']]]},
  {p:.12,L:[['c_spire',5,0,9,1,2.3,STONE],['c_pillars',6,2,10,.8,1.6,WARM],['c_table',4,3,11,.9,1.6,WARM],['tubes',8,2,11,1.2,2,RED]]}
];
const SOLID={basalt:[1,1.7],c_spire:[.8,2.6],rock:[.92,.85]},SMALL={tubes:1,glowg:1,frill:1,barn:1,anem:1};
const slope=(x,z)=>[(H(x+1,z)-H(x-1,z))/2,(H(x,z+1)-H(x,z-1))/2];
const clear=(x,z,r)=>!FLATS.near(x,z)&&WILDS.flatAt(x,z)<.2&&!WILDS.pads.some(p=>Math.hypot(p.x-x,p.z-z)<p.R+r)
  &&!PLACES.sites.some(b=>Math.hypot(b.x-x,b.z-z)<PLACES.list[b.t].r+r+14)&&!VENTS.some(v=>Math.hypot(v.x-x,v.z-z)<r+8)&&!NOOKKIT.near(x,z,r);
// the ground here from lowest to highest, r metres round
const rough=(x,z,r)=>{
  let lo=1e9,hi=-1e9;
  for(let i=0;i<9;i++){
    const w=i?r:0,y=H(x+S(i*TAU/8)*w,z+C(i*TAU/8)*w);
    lo=Math.min(lo,y);
    hi=Math.max(hi,y)
  }
  return hi-lo
};
// the most level of a few spots in a square
function level(i,j,r,room){
  let b=null;
  for(let t=0;t<7;t++){
    const x=(i+.5)*CELL+(hs(i,j,40+t)-.5)*(CELL-2*room),z=(j+.5)*CELL+(hs(i,j,50+t)-.5)*(CELL-2*room);
    if(!clear(x,z,r))continue;
    const q=rough(x,z,r);
    if(!b||q<b.q)b={x,z,q}
  }
  return b
}
const ember=(i,j)=>WILDS.regionAt((i+.5)*CELL,(j+.5)*CELL)?.id=='ember';
const garden=(i,j)=>{const g=spotOf(Math.floor(i/4),Math.floor(j/4));return g&&g.i==i&&g.j==j};
// the big pool of block a,b, or null
const memo=new Map;
function bigOf(a,b){
  const key=a*1000+b;
  let v=memo.get(key);
  if(v!==undefined)return v;
  v=null;
  for(let t=0;t<9;t++){
    const i=a*WIDE+t%3,j=b*WIDE+Math.floor(t/3);
    if(Math.hypot(i+.5,j+.5)*CELL<170||!ember(i,j)||garden(i,j))continue;
    const s=level(i,j,8,12);
    if(s&&s.q<4.5&&(!v||s.q<v.q))v={...s,i,j,r:7.5+hs(a,b,2)*1.5,turn:hs(a,b,3)*TAU}
  }
  memo.set(key,v);
  return v
}
const pools=new Set; // the ones that are there right now: {x,z,r}, to warm you (warm.js)
/* a pool of lava on the ground. It goes in the square's own list, so it leaves with the square */
function pool(c,x,z,r){
  const N=coarse?5:8,M=coarse?22:36,y0=H(x,z),P=[0,.08,0],A=[0,.25],Q=[x,z],I=[],e=.35;
  for(let j=1;j<=N;j++)for(let i=0;i<M;i++){
    const a=i/M*TAU,w=r*j/N*(1+.13*S(a*2+x)+.09*S(a*5+z)),X=x+S(a)*w,Z=z+C(a)*w;
    P.push(X-x,Math.max(H(X,Z),H(X+e,Z),H(X-e,Z),H(X,Z+e),H(X,Z-e))+.08-y0,Z-z);
    A.push(j/N,.25);
    Q.push(X,Z)
  }
  for(let i=0;i<M;i++){
    I.push(0,1+i,1+(i+1)%M);
    for(let j=0;j<N-1;j++){
      const q=1+j*M+i,s=1+j*M+(i+1)%M;
      I.push(q,q+M,s,s,q+M,s+M)
    }
  }
  const m=new T.Mesh(SMOKERS.geo(P,A,Q,I),SMOKERS.mLava);
  const glow=new T.Points(haloGeo([[0,.9,0,'#ff4a14',r*1.5]]),mHalo);
  m.add(glow);
  m.position.set(x,y0,z);
  m.renderOrder=1;
  // what wilds.js asks of the plants in a square
  m.instanceMatrix={};
  m.computeBoundingSphere=()=>m.geometry.computeBoundingSphere();
  const own={x,z,r};
  pools.add(own);
  m.dispose=()=>{pools.delete(own);m.geometry.dispose();glow.geometry.dispose()};
  c.big.push({im:m,a:[],kd:'rock',far:120,pool:{x,z,r}});
  scene.add(m)
}
/* Plants for one square: add puts down one thing where there is room and the ground is not too steep, grow a whole list
   [kind, how many, from, to (metres from the middle), size from, to, colours]. All of it ends up in G, for plant(). */
function planter(c,rn){
  const G={},all=c.ore.map(o=>[o.x,o.z,o.room||1.3]),few=coarse?.55:1,pick=L=>L[Math.floor(rn()*L.length)];
  const add=(kd,x,z,s,col,room,max=.75,o={})=>{
    if(all.some(p=>Math.hypot(p[0]-x,p[1]-z)<p[2]+room)||WILDS.flatAt(x,z)>.3||FLATS.near(x,z))return null;
    const[gx,gz]=slope(x,z);
    if(Math.hypot(gx,gz)>max)return null;
    const q=SOLID[kd],f=SMALL[kd]?.9:q||o.up?0:.35;
    const e={x,y:H(x,z)-(q?.14:.05)*s,z,s,r:o.r??(SMALL[kd]?0:rn()*TAU),b:room,c:col,rx:gz*f,rz:-gx*f};
    (G[kd]||=[]).push(e);
    all.push([x,z,room]);
    if(q&&s*q[0]>.8)c.rocks.push({o:e,q:s*q[0],h:q[1]});
    return e
  };
  const grow=(x0,z0,L,out)=>{
    for(const[kd,n0,a,b,s0,s1,cs]of L){
      const want=Math.round(n0*few);
      for(let i=0,n=0;i<want*5&&n<want;i++){
        const w=out+mix(a,b,Math.sqrt(rn())),q=rn()*TAU,s=mix(s0,s1,rn()*rn());
        if(add(kd,x0+S(q)*w,z0+C(q)*w,s,pick(cs),s*(SMALL[kd]?.28:kd=='c_table'?1:.6)))n++
      }
    }
  };
  return{G,all,add,grow,pick}
}
function dress(c){
  if(Math.hypot(c.x,c.z)<150||!ember(c.i,c.j)||garden(c.i,c.j))return;
  let sd=0,t=hs(c.i,c.j,30),P=null;
  const rn=()=>hs(c.i*7+sd++,c.j*5+3,60),{G,all,add,grow,pick}=planter(c,rn);
  const big=bigOf(Math.floor(c.i/WIDE),Math.floor(c.j/WIDE));
  if(big&&big.i==c.i&&big.j==c.j){
    const{x,z,r,turn}=big,s=2;
    pool(c,x,z,r);
    all.push([x,z,r*.95]);
    // the arch stands with a foot on each bank
    const y=Math.min(H(x+C(turn)*8.4,z-S(turn)*8.4),H(x-C(turn)*8.4,z+S(turn)*8.4))-.3;
    const arch={x,y,z,s,r:turn,b:3,c:null};
    // nothing to bump into once a room has taken its place
    const ball=(x,y,z,q)=>c.rocks.push({o:{x,y,z,get off(){return arch.off}},q,h:1});
    G.c_arch=[arch];
    for(const e of[-1,1])for(let h=0;h<2;h++){
      const w=(4.1-h*.4)*s*e,X=x+C(turn)*w,Z=z-S(turn)*w;
      ball(X,y+h*2*s,Z,1.35*s);
      if(!h)all.push([X,Z,3.2])
    }
    ball(x,y+4.5*s,z,1.2*s);
    grow(x,z,PATCH[0].L,r-4);
    return plant(c,G,rn)
  }
  for(const p of PATCH){
    if(!P&&t<p.p)P=p;
    t-=p.p
  }
  if(!P)return;
  const s=level(c.i,c.j,P.lava?4.5:7,P.lava?9:7);
  if(!s||s.q>(P.lava?3.4:9))return;
  let out=0;
  if(P.lava){
    const r=mix(...P.lava,hs(c.i,c.j,31));
    pool(c,s.x,s.z,r);
    all.push([s.x,s.z,r*.95]);
    out=r-4.5
  }
  // steps of basalt that climb to one end
  if(P.steps){
    const a=rn()*TAU;
    for(let i=0;i<(coarse?12:20);i++){
      const u=i/20,w=(u-.5)*17,o=(rn()-.5)*7*(1.2-u),z0=.55+u*u*2.3+rn()*.3;
      add('basalt',s.x+S(a)*w+C(a)*o,s.z+C(a)*w-S(a)*o,z0,pick(STONE),z0*.62,1)
    }
  }
  grow(s.x,s.z,P.L,out);
  plant(c,G,rn)
}
const was=WILDS.dress;
WILDS.dress=c=>{
  was(c);
  dress(c)
};
// the region's own scattered plants keep out of the lava
const plot=WILDS.plot;
WILDS.plot=(x,z,reach)=>{
  if(x*x+z*z>28e3){
    const i=Math.floor(x/CELL),j=Math.floor(z/CELL),b=bigOf(Math.floor(i/WIDE),Math.floor(j/WIDE));
    if(b&&Math.hypot(b.x-x,b.z-z)<b.r+.5)return b
  }
  return plot(x,z,reach)
};
return{pools,clear,rough,garden,planter,bigOf,big:n=>OASES.nearest(WIDE,bigOf,()=>1,n)}
})();
