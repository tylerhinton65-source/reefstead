/* ---------- Golden kelp, and the silk you pick from it ----------
   In the Tall Kelp some of the kelp is plain gold from foot to top, in patches of four to seven plants with a soft shine on them (Tyler,
   Jan 2 2027: "like golden leaves or something thats more common and easier to identify"). Picked like other kelp, each plant gives GIVE
   kelp silk, and has grown again after BACK seconds. There is no machine for it: it is a rare thing you go out for.
   Before that one giant in every 160 metres had a thread wound round it, and it could stand half inside a rock (Tyler, the same day).
   A patch only stands where the ground is level and no rock comes near a plant at any height (free).
   The plants are in the list of the square they stand in (wilds.js), so they cost no more than other kelp.
   SILK.first()  the nearest patch to you that has something left, {x,z,y,r,a: its plants}, or null
   SILK.spotOf(i,j)  the patch of a square, or null. SILK.L  the patches there are now. Nothing of it is saved. */
const SILK=(()=>{
const OUT=240,MANY=.85,GIVE=2,BACK=600,SEE=120,R=5.2; // R: how wide a patch is
const GOLD=['#ffa70f','#ffb41c','#ff9c0a'],UPS=[.22,.45,.7],MAX=coarse?90:240; // where on a plant it shines
const{CELL,hs}=WILDS.kit,TAU=PI*2,L=[],far=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const memo=new Map;
// no stone within reach of a plant, from the sand to its top
function free(x,z,tall){
  if(WILDS.plot(x,z,1.2))return false;
  const y=H(x,z);
  if(Math.hypot(H(x+.8,z)-y,H(x,z+.8)-y)>.9)return false;
  const near=CRAG.all(x,z,3);
  for(let h=.5;near.length&&h<tall;h+=2)if(near.some(q=>CRAG.far(q,x,y+h,z)<1.4))return false;
  return true
}
function spotOf(i,j){
  const key=i*1000+j;
  let v=memo.get(key);
  if(v!==undefined)return v;
  memo.set(key,v=null);
  const mx=(i+.5)*CELL,mz=(j+.5)*CELL,d=Math.hypot(mx,mz);
  if(d<OUT||d>WILDS.EDGE-60||hs(i,j,22001)>MANY||WILDS.regionAt(mx,mz)?.id!='kelp')return null;
  const g=OASES.spotOf(Math.floor(i/4),Math.floor(j/4));
  for(let t=0;t<8&&!v;t++){
    const x=mx+(hs(i,j,22010+t)-.5)*(CELL-2*R-2),z=mz+(hs(i,j,22030+t)-.5)*(CELL-2*R-2);
    if(!EMBERLIFE.clear(x,z,R)||EMBERLIFE.rough(x,z,R+3)>3.5||H(x,z)>14||g&&far(g,{x,z})<16+R)continue;
    const a=[],want=4+Math.floor(hs(i,j,22050)*4);
    for(let n=0;n<30&&a.length<want;n++){
      const w=hs(i,j,22100+t*200+n*4)*TAU,q=R*Math.sqrt(hs(i,j,22101+t*200+n*4)),X=x+Math.sin(w)*q,Z=z+Math.cos(w)*q,s=1+.35*hs(i,j,22102+t*200+n*4);
      if(a.some(o=>Math.hypot(o.x-X,o.z-Z)<1.9)||!free(X,Z,23*s))continue;
      a.push({x:X,y:H(X,Z)-.05,z:Z,s,r:w*3,c:GOLD[n%3],b:s*.4,rx:0,rz:0,gold:1})
    }
    if(a.length>3)v={k:'silk',x,z,y:H(x,z),r:R,a,hp:3,on:false}
  }
  memo.set(key,v);
  return v
}
const whole=v=>v.a.filter(o=>!o.cut&&!o.off).length;
// the nearest to you. Near home that is the edge of the forest. Squares further off are only looked at when nothing is closer
let best=null,when=-9,from=null;
function first(){
  const p=D.p,now=U.uT.value;
  if(from&&Math.abs(now-when)<1.5&&far(p,from)<12&&(!best||whole(best)))return best;
  when=now;
  from={x:p.x,z:p.z};
  best=null;
  const A=Math.floor(p.x/CELL),B=Math.floor(p.z/CELL),N=Math.ceil(2*WILDS.EDGE/CELL);
  let d=1e9;
  for(let n=0;n<N&&(n-1)*CELL<d;n++)for(let a=-n;a<=n;a++)for(let b=-n;b<=n;b+=Math.abs(a)==n?1:2*n||1){
    const v=spotOf(A+a,B+b);
    if(!v||!whole(v)||far(v,p)>=d)continue;
    d=far(v,p);
    best=v
  }
  return best
}
// into the list of big plants of its square, before they are made. Kelp and loose stones make room
const settled=WILDS.settle;
WILDS.settle=(c,G,small)=>{
  settled(c,G,small);
  if(small!==false)return;
  const v=spotOf(c.i,c.j);
  if(!v)return;
  for(const[k,w]of[['gkelp',1.5],['rock',1.4]])if(G[k])G[k]=G[k].filter(o=>!v.a.some(q=>Math.hypot(q.x-o.x,q.z-o.z)<w*(k=='rock'?o.s+.6:1)));
  if(G.rock&&!G.rock.length)delete G.rock;
  (G.gkelp||=[]).push(...v.a);
  // in c.ore, wilds.js keeps the square while something is still growing back (hp)
  if(!c.ore.includes(v))c.ore.push(v);
  if(!L.includes(v))L.push(v)
};
// the shine, so you see them from afar
const shine=new T.Points(haloGeo(Array.from({length:MAX},()=>[0,-900,0,'#ffc040',3.4])),mHalo);
shine.frustumCulled=false;
shine.visible=false;
scene.add(shine);
function draw(){
  let n=0;
  const at=shine.geometry.attributes.position;
  for(const v of L){
    if(far(v,cam.position)>SEE)continue;
    for(const o of v.a)if(!o.cut&&!o.off)UPS.forEach((u,i)=>{
      const a=o.r+i*2.1;
      if(n<MAX)at.setXYZ(n++,o.x+Math.sin(a)*.9,o.y+u*19*o.s,o.z+Math.cos(a)*.9)
    })
  }
  for(let i=n;i<MAX;i++)at.setY(i,-900);
  at.needsUpdate=true;
  shine.visible=n>0
}
// draw a plant again after it was cut or has grown
const again=o=>WILDS.kelp(o.x,o.z,.1,(q,tall,f)=>{if(q==o)f()});
let wait=0,run=0,last=0;
function step(dt){
  last+=dt;
  for(const v of L){
    if(!(v.back>0)||(v.back-=dt)>0)continue;
    v.hp=3;
    for(const o of v.a)if(o.cut){o.cut=0;again(o)}
    wait=0
  }
  if((wait-=dt)<=0){wait=.4;draw()}
}
function pick(v,o,tall){
  const n=CARRY.take('silk',GIVE);
  if(!n)return CARRY.tell();
  o.cut=.22;
  v.back=BACK;
  v.hp=0;
  again(o);
  run=last<12?run+1:0;
  last=0;
  const left=whole(v);
  got(`+${n} kelp silk`+(left?`, ${left} golden kelp left here`:''));
  for(let i=0;i<4;i++)bubble(o.x,clamp(D.p.y,o.y+.6,o.y+tall*o.s)+(i-2)*.3,o.z,4,.35);
  // up a gentle scale, one step for each in a row
  const f=294*Math.pow(2,[0,2,4,7,9,12,14,16,19,21,24][Math.min(run,10)]/12);
  SOUND.pick();
  SOUND.tone(f,.05,.02,1.6);
  SOUND.tone(f*1.5,.02,.04,1.8);
  draw();
  save();
  return true
}
NEAR.L.push(()=>{
  if(D.dry||D.in)return null;
  let q=null;
  for(const v of L){
    if(far(v,D.p)>R+4)continue;
    for(const o of v.a){
      if(o.cut||o.off)continue;
      const s=NEAR.score(o.x,clamp(D.p.y,o.y+.6,o.y+19*o.s),o.z,3.4);
      if(s>0&&(!q||s>q.v))q={v:s,n:'Pick golden kelp',f:()=>pick(v,o,19)}
    }
  }
  return q
});
const tidy=gone=>{for(let i=L.length;i--;)if(gone.has(L[i])){L[i].hp=3;L.splice(i,1)}};
const close=r=>L.some(v=>whole(v)&&far(v,D.p)<r);
function clear(){
  from=null;
  for(const v of L){
    v.back=0;
    v.hp=3;
    for(const o of v.a)if(o.cut){o.cut=0;again(o)}
  }
  wait=0
}
return{L,first,spotOf,close,step,tidy,clear,whole,OUT,BACK,GIVE}
})();
WILDS.gone=gone=>{
  CLAMS.tidy(gone);
  SILK.tidy(gone)
};
