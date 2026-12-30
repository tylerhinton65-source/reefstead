/* ---------- Small things to do for your people when no job needs them ----------
   Survival only (Tyler, Dec 27 2026: "i got colonists sitting on the floor"). One global: PASTIME.
   colony.js asks PASTIME.find(c) last, after hunger, washing, fun and every job, so nothing here ever holds up real work.
   None of it earns or costs anything: it is there so a small base looks lived in. It is not in COLONY.JOBS, which are the rows with plus and minus.
   Each kind in KINDS gives a task like the ones in colony.js, or null. `most` is how many may do it at the same time. */
const PASTIME=(()=>{
const TUNE={
  far:60,   // how far from home they go for it outside
  near:24,  // and indoors, how far from where they are, on the same floor
  gap:14    // seconds of standing about in between, up to twice that
};
const MACHINES=['oxygen','filter','battery'],OUTSIDE=['turbine','pad','tidefilter'];
const key=(k,x,z)=>'idle'+k+Math.round(x*4)+','+Math.round(z*4);
const any=L=>L[Math.random()*L.length|0];
const close=(c,x,y,z)=>Math.abs(y-c.p.y)<1.5&&Math.hypot(x-c.p.x,z-c.p.z)<TUNE.near;
const taken=k=>COLONY.L.some(c=>c.task&&c.task.key==k);
const timed=secs=>c=>c.t>secs;

// a look at the machines indoors: do they still hum?
function check(c){
  const L=base.it.filter(q=>!q.out&&MACHINES.includes(q.t)&&close(c,q.x,q.y,q.z)&&!taken(key('m',q.x,q.z))),q=any(L);
  if(!q)return null;
  const d=ITEMS[q.t],p=COLONY.standBy(q.x,q.z,q.y,d.d/2+.35,q.r);
  if(!p)return null;
  return{key:key('m',q.x,q.z),x:p.x,y:p.y,z:p.z,yaw:Math.atan2(q.x-p.x,q.z-p.z),pose:'desk',text:`Checking the ${PN(q.t).toLowerCase()}`,step:timed(9+Math.random()*6)}
}
// growth comes off with the cutter. Only by day, like all work outside
function scrape(c){
  const h=podB()||{x:0,z:0},
    L=[...city.b,...base.it].filter(b=>OUTSIDE.includes(b.t)&&Math.hypot(b.x-h.x,b.z-h.z)<TUNE.far&&!taken(key('o',b.x,b.z))),b=any(L);
  if(!b)return null;
  const a=Math.random()*6.28,r=(TYPES[b.t]?TYPES[b.t].r:ITEMS[b.t].w/2)+.7,x=b.x+Math.sin(a)*r,z=b.z+Math.cos(a)*r,y=Math.max(b.y,H(x,z))+1.5;
  if(solidAt(x,y,z))return null;
  return{key:key('o',b.x,b.z),x,y,z,yaw:a+PI,out:true,pose:'cut',text:`Cleaning the ${PN(b.t).toLowerCase()}`,step:timed(14+Math.random()*8)}
}
// the best seat in the house: at a window, watching the fish
function watch(c){
  const L=[];
  for(const m of base.m)if(Math.abs(m.y0+m.l*LV-c.p.y)<LV)for(const[i,k]of cellsOf(m))if(close(c,i*CE,c.p.y,k*CE))for(let d=0;d<4;d++)if(/win|pano/.test(edge(m,i,k,d)||''))L.push([m,i,k,d]);
  const w=any(L);
  if(!w)return null;
  const[m,i,k,d]=w,s=hatchOff(m,i,k)[0],x=i*CE+DX[d]*s,z=k*CE+DZ[d]*s,id=key('w',x,z);
  if(taken(id))return null;
  const p=COLONY.standBy(x,z,sideY(m,d),0);
  return p&&{key:id,x:p.x,y:p.y,z:p.z,yaw:Math.atan2(DX[d],DZ[d]),pose:'stand',text:'Watching the fish',step:timed(12+Math.random()*10)}
}
const coffee=c=>TOWN.seat(c,{text:'Having a coffee',mug:true},22,()=>{});
const KINDS=[
  {id:'outing',find:c=>OUTINGS.find(c),most:99,w:9,again:true}, // the gym, the pool, a sofa, a garden: see outings.js
  {id:'coffee',find:coffee,most:4,w:3},
  {id:'watch',find:watch,most:3,w:2},
  {id:'check',find:check,most:2,w:2},
  {id:'scrape',find:scrape,most:2,w:2}
];
function find(c){
  if(!G.story||c.idle>clock())return null;
  c.idle=clock()+TUNE.gap*(1+Math.random());
  const doing=k=>COLONY.L.filter(o=>o.task&&o.task.idle==k).length;
  // in a mixed order, the likely ones first, never the same thing twice in a row (an outing sees to that itself)
  const L=KINDS.filter(k=>(k.again||k.id!=c.did)&&doing(k.id)<k.most).map(k=>[Math.random()**(1/k.w),k]).sort((a,b)=>b[0]-a[0]);
  for(const[,k]of L){
    const q=k.find(c);
    if(!q)continue;
    q.idle=c.did=k.id;
    q.job='idle';
    return q
  }
  return null
}
const clock=()=>COLONY.clock;
return{find,KINDS,TUNE}
})();
