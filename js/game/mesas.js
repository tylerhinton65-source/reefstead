/* ---------- What stands and lives on the Table Reefs ----------
   Red rock country, but under the sea: striped stone pillars with caps, stone arches and boulders balanced on a neck, with coral
   on top of them. Every 40 m square is one kind of small place (PATCH), or nothing. In every WIDE by WIDE squares there can be one
   big stone (BIGS), on the highest level ground there, so you see it against the light. Only looks: nothing here can be taken.
   Keeping off building ground, gardens, vents and landmarks, and the planting itself, are shared with embers.js. */
const MESALIFE=(()=>{
const{CELL,hs:h0}=WILDS.kit,{learn,stone,plant}=OASES,{rough,clear,garden,planter}=EMBERLIFE,S=Math.sin,C=Math.cos,TAU=Math.PI*2,WIDE=3;
const hs=(i,j,k)=>h0(i+1700,j+1700,k+13000),RK=CLIFFS.ROCK;

/* ---- the stones: layers of cream, rose and rust, narrower where the rock is soft ---- */
const LAYER=['#fff1dc','#f2b795','#ffe2c4','#d98d70','#fbd0b0','#c8755c'].map(c=>new T.Color(c)),tone=new T.Color;
const layer=(y,s)=>LAYER[Math.floor(hash(Math.floor(y*1.9+s+.18*S(y*7)),s)*LAYER.length)];
const worn=(y,s)=>.09*S(y*3.7+s)+.07*S(y*8.3+s*2)+.05*S(y*15+s);
// a round pillar. wide(y) is half its width, lean how far the top is to one side
function pillar(k,tall,wide,s,fine,lean=0){
  const n=fine?Math.round(tall*7):Math.round(tall*2.2),m=fine?26:11;
  const g=new T.LatheGeometry(Array.from({length:n+1},(_,i)=>new T.Vector2(1,i/n*tall-.8)),m),p=g.attributes.position;
  for(let i=0;i<p.count;i++){
    const y=p.getY(i),a=Math.atan2(p.getX(i),p.getZ(i)),u=Math.max(0,(y+.8)/tall);
    // the last ring closes the top
    const r=u>.999?.01:wide(y)*(1+worn(y,s)+.12*S(a*2+s+y*.4)+.07*S(a*5+y*1.1+s));
    p.setXYZ(i,S(a)*r+lean*u*u,y,C(a)*r)
  }
  g.computeVertexNormals();
  k.add(g,(x,y)=>tone.copy(layer(y,s)),0,null,RK)
}
// pillar with a cap: 6.6 tall, about 2.4 wide at the foot
const HOOD=6.6,hood=s=>y=>.62+.75*ss(1.6,-.6,y)+.5*ss(4.5,5,y)-.32*ss(3.2,4.3,y)*ss(5,4.5,y)-.45*ss(5.3,5.8,y);
for(const s of[1,2])learn('m_hood'+s,stone(k=>pillar(k,HOOD,hood(s),s*3.3,false,s*.25)),mRock,coarse?null:stone(k=>pillar(k,HOOD,hood(s),s*3.3,true,s*.25)),{});
// a boulder on a thin neck, 9.5 tall
const neck=y=>1+1.5*ss(2.6,-.7,y)-.25*ss(2,4,y);
const balance=fine=>stone(k=>{
  pillar(k,5.4,neck,7,fine,.2);
  const g=CLIFFS.hew(fine?5:3,23,[3.2,2.5,2.8],17);
  k.add(g,(x,y)=>tone.copy(layer(y+6.6,11)),0,k.m(.35,6.4,.1,.08,.4,.1),RK)
});
learn('m_balance',balance(false),mRock,coarse?null:balance(true),{});
// a tall stone arch, 10 wide and 9.5 high, with thick feet
const PATH=[[-4.6,-1.4,.2],[-4.4,1.6,0],[-4,4.6,-.1],[-2.6,7.4,0],[0,8.5,.2],[2.6,7.6,.1],[4.1,4.9,0],[4.7,1.8,-.2],[5.2,-1.4,0]];
const arch=fine=>stone(k=>{
  const n=fine?70:24,m=fine?18:9,g=new T.TubeGeometry(new T.CatmullRomCurve3(PATH.map(q=>new T.Vector3(...q))),n,1,m),p=g.attributes.position,N=g.attributes.normal;
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i),r=.95+.8*ss(3.4,-.8,y)+.18*S(x*1.1)+worn(y,5)*1.4+.12*S(z*3+y*1.3)-1;
    p.setXYZ(i,x+N.getX(i)*r,y+N.getY(i)*r*.75,z+N.getZ(i)*r)
  }
  g.computeVertexNormals();
  k.add(g,(x,y)=>tone.copy(layer(y,5)),0,null,RK)
});
learn('m_arch',arch(false),mRock,coarse?null:arch(true),{});
/* solid: balls you bump into, [x, y, z, r]. top: where coral sits, [x, y, z, how far round] */
const SHAPE={
  m_hood1:{solid:[[0,.4,0,1.25],[0,2,0,.85],[.1,3.6,0,.75],[.2,5.1,0,1.1]],top:[[.25,5.75,0,.45]]},
  m_hood2:{solid:[[0,.4,0,1.25],[.05,2,0,.85],[.2,3.6,0,.75],[.4,5.1,0,1.1]],top:[[.48,5.75,0,.45]]},
  m_balance:{solid:[[0,.3,0,2.2],[0,2.2,0,1.3],[.1,3.8,0,1],[.35,6.4,.1,2.7]],top:[[.3,8.5,.1,1.3]]},
  m_arch:{solid:[[-4.5,.6,0,1.6],[-4.2,3.4,0,1.2],[-3.3,6.2,0,1.1],[-1.4,8.1,0,1.1],[1.4,8.2,0,1.1],[3.5,6.3,0,1.1],[4.4,3.6,0,1.2],[4.9,.6,0,1.6]],top:[[0,9.2,.2,.7]]}
};
const PINK=['#ff8fa0','#ff6f8f','#ffb3c0'],PALE=['#c79be8','#7fd0c0','#ffd98a','#8f9bf5'],SUN=['#ffb85c','#ff9d5c','#ffd06b'],SHELL=['#ffe6cc','#f2c8d8','#d8c8f2'];
// sets down a stone with everything that belongs to it
function set(c,P,rn,kd,x,z,s,turn,y){
  const st=S(turn),ct=C(turn),out=(a,b)=>[x+(a*ct+b*st)*s,z+(b*ct-a*st)*s],Q=SHAPE[kd];
  const e={x,y,z,s,r:turn,b:2*s,c:'#dc9c7c'};
  (P.G[kd]||=[]).push(e);
  for(const[a,h,b,r]of Q.solid){
    const[X,Z]=out(a,b);
    // nothing to bump into once a room has taken its place
    c.rocks.push({o:{x:X,y:y+h*s,z:Z,get off(){return e.off}},q:r*s,h:1});
    if(h<1)P.all.push([X,Z,r*s])
  }
  // coral on top, out of reach of the sand
  for(const[a,h,b,w]of Q.top)for(let i=0,n=kd[2]=='h'?3:6;i<n;i++){
    const q=i*2.4+turn,d=i?w*(.5+.5*rn()):0,[X,Z]=out(a+S(q)*d,b+C(q)*d),big=!i&&rn()<.6;
    const t=big?'c_table':P.pick(['c_rose','c_fan','anem','frill','c_stag']);
    (P.G[t]||=[]).push({x:X,y:y+h*s-.12-d*.1,z:Z,s:(big?.75:.5+.4*rn())*Math.sqrt(s),r:rn()*TAU,b:1,c:P.pick(rn()<.6?PINK:rn()<.5?PALE:SUN)})
  }
}

/* ---- the big stones ---- */
const BIGS=[['m_arch',5.6],['m_balance',3.2],['m_arch',5.6],['hoods',5]];
const mesa=(i,j)=>WILDS.regionAt((i+.5)*CELL,(j+.5)*CELL)?.id=='mesa';
const memo=new Map;
function bigOf(a,b){
  const key=a*1000+b;
  let v=memo.get(key);
  if(v!==undefined)return v;
  v=null;
  const[kd,r]=BIGS[Math.floor(hs(a,b,1)*BIGS.length)],s=1+hs(a,b,2)*.5;
  for(let t=0;t<36;t++){
    const i=a*WIDE+t%3,j=b*WIDE+Math.floor(t/3)%3;
    if(Math.hypot(i+.5,j+.5)*CELL<170||!mesa(i,j)||garden(i,j))continue;
    const x=(i+.2+.6*hs(i,j,40+t))*CELL,z=(j+.2+.6*hs(i,j,80+t))*CELL,y=H(x,z);
    if(v&&y<v.y||!clear(x,z,r*s)||rough(x,z,r*s)>2)continue;
    v={x,z,y,i,j,kd,s,r:r*s,turn:hs(a,b,3)*TAU}
  }
  memo.set(key,v);
  return v
}

/* ---- the small places ---- */
const PATCH=[
  {p:.19,hoods:5,L:[['whip',5,3,11,.8,1.5,SUN],['frill',7,2,11,1,1.7,PINK],['c_rose',5,3,11,.6,1.1,PALE]]},
  {p:.18,L:[['c_table',9,0,11,1.2,2.9,[...PALE,...PINK]],['c_stag',7,1,12,.6,1.1,SUN],['anem',7,1,12,1,1.7,PINK],['frill',5,1,12,1,1.6,PALE]]},
  {p:.15,L:[['clam',8,0,10,1.5,3.2,SHELL],['anem',11,1,11,1.1,2,PALE],['c_brain',4,2,11,.5,1.1,SUN],['sea5',6,1,12,1,1.6,SUN]]},
  {p:.16,L:[['c_fan',11,0,11,1.1,2.4,PINK],['whip',6,1,12,.9,1.6,SUN],['c_rose',7,1,12,.6,1.2,PALE]]},
  {p:.13,L:[['c_pillars',8,0,10,.9,2,PALE],['c_rose',8,1,11,.6,1.2,PINK],['c_tubes',4,2,11,.7,1.3,SUN],['anem',6,1,12,1,1.6,PINK]]}
];
// pillars that stand together, the tallest in the middle
function hoods(c,P,rn,x,z,n,s0){
  for(let i=0,k=0;i<n*6&&k<n;i++){
    const a=rn()*TAU,d=k?2.4+rn()*6:0,X=x+S(a)*d,Z=z+C(a)*d,s=s0*(k?.45+.45*rn():1);
    if(P.all.some(q=>Math.hypot(q[0]-X,q[1]-Z)<q[2]+1.3*s)||rough(X,Z,1.4*s)>1.8*s||WILDS.flatAt(X,Z)>.2||FLATS.near(X,Z))continue;
    set(c,P,rn,rn()<.5?'m_hood1':'m_hood2',X,Z,s,rn()*TAU,H(X,Z)-.25*s);
    k++
  }
}
function dress(c){
  if(Math.hypot(c.x,c.z)<150||!mesa(c.i,c.j)||garden(c.i,c.j))return;
  let sd=0,t=hs(c.i,c.j,30),K=null;
  const rn=()=>hs(c.i*7+sd++,c.j*5+3,60),P=planter(c,rn),big=bigOf(Math.floor(c.i/WIDE),Math.floor(c.j/WIDE));
  if(big&&big.i==c.i&&big.j==c.j){
    const{x,z,s,kd,turn,r}=big;
    if(kd=='hoods')hoods(c,P,rn,x,z,coarse?4:7,s*1.35);
    else{
      // on the lowest ground under its feet
      const w=kd=='m_arch'?4.8*s:0,y=Math.min(H(x+C(turn)*w,z-S(turn)*w),H(x-C(turn)*w,z+S(turn)*w));
      set(c,P,rn,kd,x,z,s,turn,y-.2)
    }
    P.grow(x,z,PATCH[Math.floor(hs(c.i,c.j,31)*3)+1].L,r*.35);
    return plant(c,P.G,rn)
  }
  for(const p of PATCH){
    if(!K&&t<p.p)K=p;
    t-=p.p
  }
  if(!K)return;
  // the most level of a few spots
  let b=null;
  for(let i=0;i<7;i++){
    const x=c.x+(hs(c.i,c.j,40+i)-.5)*26,z=c.z+(hs(c.i,c.j,50+i)-.5)*26;
    if(!clear(x,z,7))continue;
    const q=rough(x,z,7);
    if(!b||q<b.q)b={x,z,q}
  }
  if(!b||b.q>8)return;
  if(K.hoods)hoods(c,P,rn,b.x,b.z,coarse?3:K.hoods,.7+rn()*.4);
  P.grow(b.x,b.z,K.L,0);
  plant(c,P.G,rn)
}
const was=WILDS.dress;
WILDS.dress=c=>{
  was(c);
  dress(c)
};
return{WIDE,bigOf,big:n=>OASES.nearest(WIDE,bigOf,o=>o.kd,n)}
})();
