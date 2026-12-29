/* ---------- Giant clams, and their pearls ----------
   They sit round the big stones of Table Reefs (mesas.js), further than OUT from home. Each opens and closes in its own time. One that is
   open can be taken from (E), but it snaps shut when you rush at it, and opens again once you keep still. A clam you took from has new
   pearls after BACK seconds. Drawn all together, only near you, with a detailed one close by. Nothing of it is saved.
   CLAMS.first() the nearest place, CLAMS.L the clams there are now. */
const CLAMS=(()=>{
const OUT=330,EACH=coarse?4:5,GIVE=3,BACK=600,SEE=105,REACH=3.8,MAX=coarse?12:24;
const OPEN=9,SHUT=3.5,SCARE=2.7,RUSH=2.6; // seconds open and shut; metres and metres a second that scare one
const{kit}=WILDS,TAU=PI*2,S=Math.sin,C=Math.cos;
const L=[],far=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const bigAt=(a,b)=>{const o=MESALIFE.bigOf(a,b);return o&&Math.hypot(o.x,o.z)>OUT?o:null};
let nearest;
const first=()=>nearest===undefined?nearest=(q=>q?{x:q.x,z:q.z,r:22}:null)(OASES.nearest(MESALIFE.WIDE,bigAt,()=>1,1)[0]):nearest;

/* ---- where they sit: they belong to the squares of wilds.js, and corals leave them room ---- */
function settle(c,b){
  const all=c.big.flatMap(q=>q.a.map(o=>[o.x,o.z,o.b||1])),out=[];
  for(let i=0;i<60&&out.length<EACH;i++){
    const h=n=>kit.hs(b.i+i*3,b.j+n,21000),a=h(1)*TAU,r=b.r*(.95+h(2)*.75),x=b.x+S(a)*r,z=b.z+C(a)*r,s=1.35+h(3)*.85;
    const gx=(H(x+1,z)-H(x-1,z))/2,gz=(H(x,z+1)-H(x,z-1))/2;
    if(Math.hypot(gx,gz)>.45||WILDS.flatAt(x,z)>.2||all.some(q=>Math.hypot(q[0]-x,q[1]-z)<q[2]*1.4+s+.5)||out.some(q=>far(q,{x,z})<4.2))continue;
    // k: 'clam' keeps planter() away, and drawOre and the multitool leave it alone
    out.push({k:'clam',hp:3,room:1.3+s,on:false,x,z,y:H(x,z)-.12*s,s:s*1.05,r:h(4)*TAU,gx,gz,o:.5,at:h(5)*OPEN,open:true,back:0,shy:0})
  }
  return out
}
const dress=WILDS.dress;
WILDS.dress=c=>{
  const W=MESALIFE.WIDE,b=bigAt(Math.floor(c.i/W),Math.floor(c.j/W)),mine=b&&b.i==c.i&&b.j==c.j;
  if(mine&&!c.clams){
    c.clams=settle(c,b);
    c.ore.push(...c.clams);
    L.push(...c.clams)
  }
  dress(c);
  if(mine)for(const o of c.clams)c.rocks.push({o,q:.62*o.s,h:.5})
};

/* ---- drawing ---- */
const make=hi=>['shell','pearls','cushion'].map((id,i)=>{
  const k=new Kit;
  HAULKIT[id](k,hi);
  const n=(hi?6:MAX)*(i?1:2),im=new T.InstancedMesh(k.geo(),mRock,n);
  im.count=0;
  im.visible=im.frustumCulled=false;
  im.receiveShadow=true;
  im.castShadow=!i&&!coarse;
  scene.add(im);
  return im
});
const plain=make(false),fine=coarse?null:make(true);
const O=new T.Object3D,half=new T.Object3D;
O.add(half);
function put(M,n,o){
  O.position.set(o.x,o.y,o.z);
  O.rotation.set(o.gz*.6,o.r,-o.gx*.6);
  O.scale.setScalar(o.off?0:o.s);
  for(let e=0;e<2;e++){
    half.rotation.set(0,e*PI,0);
    half.rotateX(.045+o.o*.52);
    O.updateMatrixWorld(true);
    M[0].setMatrixAt(n*2+e,half.matrixWorld)
  }
  // the soft inside draws together when it shuts
  const s=O.scale.x,u=Math.min(1,o.o);
  O.scale.set(s*(.5+.5*u),s*(.7+.3*u),s*(.25+.75*u));
  O.updateMatrixWorld(true);
  M[2].setMatrixAt(n,O.matrixWorld);
  O.scale.setScalar(s);
  if(o.back>0)O.scale.setScalar(0);
  O.updateMatrixWorld(true);
  M[1].setMatrixAt(n,O.matrixWorld)
}
const show=(M,n)=>M.forEach((im,i)=>{
  im.count=n*(i?1:2);
  im.visible=n>0;
  im.instanceMatrix.needsUpdate=true
});

/* ---- every frame ---- */
let nudge=0;
function step(dt){
  const c=cam.position,p=D.p,v=D.on&&!D.in&&!D.sub?D.v.length():0;
  let a=0,b=0;
  nudge-=dt;
  for(const o of L){
    if(o.back>0&&(o.back-=dt)<=0){o.at=0;o.hp=3}
    const d=Math.hypot(o.x-c.x,o.z-c.z);
    if(d>SEE){o.on=false;continue}
    if((o.look=(o.look||0)-dt)<=0){o.look=1;o.off=WILDS.taken(o.x,o.z,o.s)}
    if(o.shy>0)o.shy-=dt;
    if((o.at-=dt)<=0){o.open=!o.open;o.at=(o.open?OPEN:SHUT)*(.8+.4*R())}
    if(D.on&&!o.off&&v>RUSH&&d<5&&o.o>.35&&Math.hypot(o.x-p.x,o.y+.6*o.s-p.y,o.z-p.z)<SCARE+.4*o.s){
      o.open=false;
      o.at=2.4;
      o.shy=1;
      SOUND.bubble(4,.05);
      bubble(o.x,o.y+o.s*.7,o.z,7,.4);
      if(nudge<=0&&!o.back){nudge=40;got('It snapped shut. Keep still a moment')}
    }
    // it shuts at once and opens slowly
    const want=o.open?1:0,w=o.shy>0?14:o.open?1.1:1.7;
    o.o+=(want*(.93+.07*S(U.uT.value*.9+o.r))-o.o)*Math.min(1,dt*w);
    if(fine&&d<20*closer()&&b<6)put(fine,b++,o);
    else if(a<MAX)put(plain,a++,o)
  }
  show(plain,a);
  if(fine)show(fine,b)
}
const ready=o=>!o.off&&!(o.back>0)&&o.o>.55;
function take(o){
  const n=CARRY.take('pearl',GIVE);
  if(!n)return CARRY.tell();
  o.back=BACK;
  o.hp=0; // so wilds.js keeps this square until it has pearls again
  o.open=false;
  o.at=1e9;
  bubble(o.x,o.y+o.s*.7,o.z,6,.35);
  got(`+${n} pearls`);
  SOUND.pick();
  save()
}
NEAR.L.push(()=>{
  if(D.dry||D.in)return null;
  let q=null;
  for(const o of L)if(ready(o)&&far(o,D.p)<REACH+1){
    const v=NEAR.score(o.x,o.y+.55*o.s,o.z,REACH+.4*o.s);
    if(v>0&&(!q||v>q.v))q={v,n:'Take the pearls',f:()=>take(o)}
  }
  return q
});
// squares far behind you are forgotten by wilds.js, and their clams with them
const tidy=gone=>{for(let i=L.length;i--;)if(gone.has(L[i]))L.splice(i,1)};
const bare=(x,z)=>L.some(o=>Math.abs(o.x-x)<4&&Math.hypot(o.x-x,o.z-z)<1.25*o.s); // no grass over them
const close=r=>L.some(o=>!o.off&&!(o.back>0)&&far(o,D.p)<r);
const clear=()=>{for(const o of L){o.back=0;o.at=1;o.hp=3}};
return{L,first,close,bare,step,take,ready,tidy,clear,OUT,BACK,GIVE}
})();
