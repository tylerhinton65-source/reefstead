/* ---------- Mines: a rig on a lump of ore that digs by itself ----------
   Survival only. It goes on any lump of iron, sand or copper, and the lump never runs out. What it digs waits in
   its bin until you collect it or a colonist carries it home. Power makes it three times faster, a worker doubles that.
   b.p is what it digs (1 iron, 2 sand, 3 copper), saved with the building. The bin is b.stock, saved as `mn`. */

// Things out in the sea you can use with E, a click or the button: each has find(), returning {v,n,f} or null.
// v: how squarely you look at it, n: what the button says, f: what it does.
const NEAR=(()=>{
  const L=[];
  let now=null;
  // the same score ore uses, so what you look at most directly wins
  const score=(x,y,z,far)=>{
    const p=D.p,dx=x-p.x,dy=y-p.y,dz=z-p.z,d=Math.hypot(dx,dy,dz)||.01,c=(dx*fw.x+dy*fw.y+dz*fw.z)/d;
    return d>far||c<(d<2.5?.3:.8)?0:c-d*.03
  };
  function step(){
    now=null;
    if(!G.story||!D.on||D.in||D.sub||ride||hold||bp||sel||D.card||G.out||D.menu)return;
    for(const f of L){const q=f();if(q&&q.v>0&&(!now||q.v>now.v))now=q}
  }
  const act=()=>{const q=now;if(!q)return false;now=null;q.f();return true};
  return{L,step,score,act,label:()=>now?now.n:'',beats:v=>!!now&&now.v>v}
})();

const MINES=(()=>{
const TUNE={
  each:45,    // seconds for one piece with no power
  power:3,    // how much faster with power
  work:2,     // and with someone working there
  bin:24      // the bin is full at this many
};
const list=()=>city.b.filter(b=>b.t=='mine');
const kind=b=>RK[clamp((b.p||1)-1,0,2)];
const rate=b=>(b.stock||0)>=TUNE.bin?0:(POWER.on(b)?TUNE.power:1)*(b.busy>0?TUNE.work:1)/TUNE.each;

/* ---- where it can go ---- */
function node(x,z,far=1.3){
  let d=far,n=null;
  for(const o of ores.L){const v=Math.hypot(o.x-x,o.z-z);if(v<d){d=v;n=o}}
  return n
}
// the lump you most likely mean: the nearest one with room for a mine
function snapTo(x,z,skip){
  let d=14,n=null;
  for(const o of ores.L){
    const v=Math.hypot(o.x-x,o.z-z);
    if(v<d&&!why('mine',Math.round(o.x),Math.round(o.z),skip)){d=v;n=o}
  }
  return n
}
const bad=(x,z)=>node(x,z)?'':'Aim at a lump of ore. The mine stands on top of it.';
function placed(b,from){
  if(b.t!='mine')return;
  const n=node(b.x,b.z,2);
  b.p=n?RK.indexOf(n.k)+1:b.p||1;
  b.stock=from&&from.stock||0;
  b.look=0
}

/* ---- the bin ---- */
function take(b,n=1e9){
  const v=Math.min(n,Math.floor(b.stock||0));
  b.stock=(b.stock||0)-v;
  return v
}
// into your stores; also when the mine is taken away, so nothing is lost
function empty(b,quiet){
  const n=take(b),k=kind(b);
  if(!n)return;
  G.res[k]+=n;
  if(!quiet){got(`+${n} ${k}`);SOUND.store()}
  resHud();
  save()
}
NEAR.L.push(()=>{
  let q=null;
  if(D.dry)return q;
  for(const b of list()){
    const n=Math.floor(b.stock||0);
    if(!n||Math.hypot(b.x-D.p.x,b.z-D.p.z)>9)continue;
    const c=Math.cos(b.r),s=Math.sin(b.r),v=Math.max(NEAR.score(b.x,b.y+1.8,b.z,9),NEAR.score(b.x+MINEKIT.BIN[0]*c,b.y+1.4,b.z-MINEKIT.BIN[0]*s,8));
    if(v>0&&(!q||v>q.v))q={v,n:`Collect ${n} ${kind(b)}`,f:()=>empty(b)}
  }
  return q
});

/* ---- every frame ---- */
const oreG={},pileG={};
function dress(b){
  b.look=b.p||1;
  const k=kind(b),q=b.g.userData;
  if(!oreG[k]){
    let K=new Kit;
    ORE[k](K,!coarse);
    oreG[k]=K.geo();
    // a heap of loose pieces for the bin
    K=new Kit;
    for(let i=0;i<26;i++){
      const x=(hash(i,1)-.5)*.98,z=(hash(i,2)-.5)*1.16,s=.1+hash(i,3)*.09;
      K.add(new T.IcosahedronGeometry(s,1),RCOL[k],.12,K.m(x,.86-(x*x+z*z)*.5,z,hash(i,4)*6,hash(i,5)*6),13)
    }
    K.bx(1.08,.7,1.26,0,.38,0,RCOL[k]);
    pileG[k]=K.geo()
  }
  for(const m of[q.ore,q.pile])if(m)b.g.remove(m);
  q.ore=new T.Mesh(oreG[k],mRock);
  q.ore.position.y=-.1;
  q.ore.scale.setScalar(1.35);
  q.pile=new T.Mesh(pileG[k],mRock);
  q.pile.position.set(MINEKIT.BIN[0],MINEKIT.BIN[1]+.08,0);
  for(const m of[q.ore,q.pile]){m.receiveShadow=true;m.userData.b=b;b.g.add(m)}
  dirtyShadow=true
}
function step(dt){
  for(const b of city.b){
    if(b.t!='mine')continue;
    if(!b.p)placed(b);
    if(b.look!=b.p)dress(b);
    const v=G.story?rate(b):0;
    b.busy=Math.max(0,(b.busy||0)-dt);
    b.stock=Math.min(TUNE.bin,(b.stock||0)+v*dt);
    // the drill turns as fast as it digs, and rises and falls a little
    b.spin=mix(b.spin||0,v*TUNE.each*.55,Math.min(1,dt*2));
    b.turn=((b.turn||0)+b.spin*dt)%(PI*2);
    const d=b.g.userData.an[0][0],u=b.stock/TUNE.bin,p=b.g.userData.pile;
    d.rotation.y=b.turn;
    d.position.y=Math.sin(b.turn*.5)*.05*Math.min(1,b.spin);
    p.visible=b.stock>=1;
    p.scale.y=.12+.88*u;
    if(v&&R()<dt*2*b.spin&&cam.position.distanceTo(b.g.position)<60)bubble(b.x,b.y+.6,b.z,2,.5)
  }
}
// time that passes while you sleep
function skip(s){for(const b of list())b.stock=Math.min(TUNE.bin,(b.stock||0)+rate(b)*s)}

/* ---- what the player reads ---- */
const perMin=b=>Math.round(rate(b)*60*10)/10;
function text(b){
  const n=Math.floor(b.stock||0),k=kind(b);
  if(n>=TUNE.bin)return`The bin is full: ${n} ${k}. Collect it and the drill starts again.`;
  return`${n} of ${TUNE.bin} ${k} in the bin. Digs ${perMin(b)} a minute.`+(POWER.on(b)?'':' With power it digs three times faster.')
}
const dump=()=>list().map(b=>[city.b.indexOf(b),+(b.stock||0).toFixed(2)]);
function load(s,B){for(const[i,n]of s||[])if(B[i]&&B[i].t=='mine')B[i].stock=clamp(+n||0,0,TUNE.bin)}
return{TUNE,list,kind,rate,bad,snapTo,placed,take,empty,step,skip,text,dump,load}
})();
