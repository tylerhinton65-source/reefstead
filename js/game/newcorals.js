/* ---------- One coral of its own for each region ----------
   Tyler, Dec 28 2026: "I think its worth adding more coral types". Six shapes that were not there yet, one for each region of the wide
   sea, so you can tell by the coral where you are:
     sands   bubble coral: a heap of pearly globes            ember  elkhorn: broad flat antlers in fire colours
     kelp    staircase coral: one plate that winds upward     deep   spring coral: soft wires that wind up, with beads of light
     meadow  toadstool: a thick stem and a folded cap         mesa   trumpet coral: a bouquet of striped trumpets
   They stand in small groups, now and then with one big one in the middle. The sea did not get fuller: as many repeated plants went
   from POOL in wilds.js, and in the coral gardens (PLOTS in oases.js) they took the places of older kinds. No new effects. */
const NEWCORALS=(()=>{
const{CELL,hs:h0}=WILDS.kit,{learn,stone,plant,spotOf}=OASES,S=Math.sin,C=Math.cos,PI=Math.PI,TAU=PI*2;
const hs=(i,j,k)=>h0(i+4100,j+4100,k+27000),W=new T.Color('#ffffff'),q=new T.Color;
// dark and cool at the foot, pale where it grows. The colour of each coral is put over it
const shade=t=>q.setRGB(.42,.4,.48).lerp(W,Math.min(1,Math.max(0,t)));
// a heap of pearly globes. The other shapes are in js/corals.js. hi: the model for close by
function bubble(k,hi){
  k.add(new T.SphereGeometry(.5,hi?14:8,hi?6:4,0,TAU,0,PI/2),()=>shade(.12),0,k.m(0,-.08,0,0,0,0,1,.75,1),10);
  for(let i=0,n=hi?38:15;i<n;i++){
    const a=i*2.4,p=Math.sqrt((i+.3)/n)*1.5,r=(hi?.115:.17)*(.75+.6*hash(i,2)),R=.5;
    k.add(new T.SphereGeometry(r,hi?9:6,hi?7:4),(x,y)=>shade(.5+.42*y/r+.12*S(i)),.1,k.m(S(a)*S(p)*R,C(p)*R*.75+.02,C(a)*S(p)*R,0,0,0,1,1.12,1),12)
  }
}
const F=CORALFORMS,MODELS={bubble,stair:F.stair,toadstool:F.toadstool,elkhorn:F.elkhorn,coil:F.springs,trumpet:F.trumpets};
for(const id in MODELS)learn('c_'+id,stone(k=>MODELS[id](k,false)),mRock,coarse?null:stone(k=>MODELS[id](k,true)),{});

/* ---- where they grow ---- [kind, size from, to, how often a square has some, sets of colours: one group is of one set] */
const HOME={
  sands:['bubble',.9,1.7,.55,[['#ffd9c2','#ffc7d6','#ffe9c9'],['#bfe6e0','#d8f0dc','#c4dcf5']]],
  kelp:['stair',.8,1.5,.5,[['#f0b04a','#e0913f','#f2c86a'],['#6fc7a8','#8fd89a','#58b8b0']]],
  meadow:['toadstool',1.1,2,.55,[['#ffc2a0','#ffd9a8','#f7a892'],['#e3b5ff','#ffb8e0','#cfc0ff']]],
  ember:['elkhorn',1,1.9,.6,[['#ff6a2a','#ff8a3a','#f2502e'],['#ff4a48','#ff7a3a','#ffa040']]],
  deep:['coil',1,2,.6,[['#7ff0ff','#8fd0ff','#a0fff0'],['#ff9ff0','#c79aff','#ffb0d8']]],
  mesa:['trumpet',1,1.9,.55,[['#ff7a6a','#ff9a5c','#ffb86a'],['#7fdccb','#f7e08a','#a8e0a0']]]
};
const near=EMBERLIFE.rough;
function dress(c){
  const Q=Math.hypot(c.x,c.z);
  if(Q<150||Q>WILDS.EDGE-20)return;
  const L=HOME[WILDS.regionAt(c.x,c.z)?.id],g=spotOf(Math.floor(c.i/4),Math.floor(c.j/4));
  if(!L||hs(c.i,c.j,1)>L[3]||g&&g.i==c.i&&g.j==c.j)return;
  const here=BLOOM.sites.filter(p=>Math.hypot(p.x-c.x,p.z-c.z)<p.r+34),[kd,s0,s1,,sets]=L;
  // the most level of a few spots
  let b=null;
  for(let t=0;t<6;t++){
    const x=c.x+(hs(c.i,c.j,10+t)-.5)*30,z=c.z+(hs(c.i,c.j,20+t)-.5)*30,r=near(x,z,3);
    if(WILDS.flatAt(x,z)>.2||r>4||b&&r>b.r)continue;
    b={x,z,r}
  }
  if(!b)return;
  let sd=0;
  const rn=()=>hs(c.i*7+sd++,c.j*5+3,60),P=EMBERLIFE.planter(c,rn),cs=sets[Math.floor(rn()*sets.length)];
  P.all.push(...c.rocks.map(r=>[r.o.x,r.o.z,r.q]));
  const n=coarse?3:3+Math.floor(rn()*4),big=rn()<.3;
  for(let i=0,k=0;i<n*4&&k<n;i++){
    const a=rn()*TAU,d=k?1.6+rn()*4.2:0,x=b.x+S(a)*d,z=b.z+C(a)*d,s=k?mix(s0,s1,rn()*rn()):s1*(big?1.55:1);
    if(near(x,z,2.5)>2||here.some(p=>Math.hypot(p.x-x,p.z-z)<p.r)||WILDS.plot(x,z,1)||WILDS.hot.some(v=>Math.hypot(v.x-x,v.z-z)<7)||c.big.some(q=>q.pool&&Math.hypot(q.pool.x-x,q.pool.z-z)<q.pool.r*1.25+.8))continue;
    if(P.add('c_'+kd,x,z,s,P.pick(cs),s*(kd=='elkhorn'||kd=='toadstool'?.95:.7)))k++
  }
  plant(c,P.G,rn)
}
const was=WILDS.dress;
WILDS.dress=c=>{
  was(c);
  dress(c)
};
return{HOME,MODELS}
})();
