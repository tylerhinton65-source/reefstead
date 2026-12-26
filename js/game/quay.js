/* ---------- The sub dock as part of your base ----------
   Survival only. A dock is one base piece, `quay`: a control room that corridors and rooms join, with a harbour in front. `link` keeps
   the matching building in city.b (b.m is the piece, and its middle is the middle of the harbour), because the sub yard, power and
   saves work with buildings. The harbour is kept clear with stubs in `cm`, like the upper half of a station. Model: js/quay.js. */
const QUAY=(()=>{
const {THINGS,BLOCKS}=QUAYKIT,OUT=7.5, // from the middle of the room to the middle of the harbour
  HIGH_=3;                              // levels over the harbour that stay free, for the crane
let wait=0,told=false,fixed=0;
const all=()=>base.m.filter(m=>m.t=='quay');
const docks=()=>city.b.filter(b=>b.t=='dock');
const mid=m=>{const[w,d]=dims('quay',m.r);return[(m.i+(w-1)/2)*CE,(m.k+(d-1)/2)*CE]};
const turn=(r,x,z)=>[[x,z],[z,-x],[-x,-z],[-z,x]][r%4];   // from the dock to the world
const local=(m,x,z)=>{const[X,Z]=mid(m);return turn((4-m.r%4)%4,x-X,z-Z)};
const middle=m=>{const[x,z]=mid(m);return[x+DX[m.r%4]*OUT,z+DZ[m.r%4]*OUT]};
// the squares of the harbour
const slip=m=>cellsOf(m).flatMap(([i,k])=>[1,2].map(n=>[i+DX[m.r%4]*n,k+DZ[m.r%4]*n]));

function fill(map){
  for(const m of[...base.m,...SITES.M])if(m.t=='quay'){
    const put=(i,k,l)=>map.has(key(i,k,l))||map.set(key(i,k,l),{t:'quay',i:m.i,k:m.k,l,r:m.r,y0:m.y0,w:{},todo:1,of:m});
    for(const[i,k]of cellsOf(m))put(i,k,m.l+1);
    for(const[i,k]of slip(m))for(let l=0;l<HIGH_;l++)put(i,k,m.l+l)
  }
}
const own=(q,m)=>!!m&&!!q&&(q==m||q.of==m||m.up==q);        // a piece, or something that belongs to it
// why a dock can't go here
function clash(t,l,y0,r,i,k,skip){
  if(t!='quay')return'';
  if(l)return'A dock stands on the seafloor';
  for(const[a,b]of slip({t,i,k,r})){
    const x=a*CE,z=b*CE;
    for(let q=0;q<HIGH_;q++){const o=cm.get(key(a,b,q));if(o&&!own(o,skip))return'The harbour in front needs open water'}
    if(fm.has(a+','+b))return'The harbour in front needs open water';
    if([...city.b,...PLACES.sites].some(c=>!c.m&&offCell(x,z,c.x,c.z)<TYPES[c.t].r+.3))return'The harbour in front needs open water';
    if(VENTS.some(v=>Math.hypot(v.x-x,v.z-z)<6))return'Leave the hot vent clear';
    if(base.it.some(q=>q.out&&offCell(x,z,q.x,q.z)<Math.min(ITEMS[q.t].w,ITEMS[q.t].d)/2))return'Something stands where the harbour would go';
    if(city.l.some(c=>c.pts.some(q=>Math.abs(q.x-x)<3.6&&Math.abs(q.z-z)<3.6&&q.y<y0+10)))return'A monorail track runs through here';
    if(Math.hypot(x,z)>WILDS.EDGE-20)return'Too close to the edge of the sea'
  }
  return''
}
// a new dock looks away from you, out to sea
function facing(){
  let r=0;
  for(let d=1;d<4;d++)if(DX[d]*fw.x+DZ[d]*fw.z>DX[r]*fw.x+DZ[r]*fw.z)r=d;
  return r
}
// big windows on the harbour with the airlock between them, windows elsewhere
function doors(m){
  const w={},C=cellsOf({t:'quay',...m});
  C.forEach(([i,k],n)=>{for(let d=0;d<4;d++)w[i+','+k+','+d]=d==m.r%4?n==1?'hatch':'pano':'win'});
  return w
}

/* ---- the building that goes with it ---- */
{
  const k=new Kit,q=new Kit;
  k.sp(.01,0,4,0,GRY,0,1,1,1,4);
  QUAYKIT.hook(q);
  BK.quay={...bakeKit(k),d:[{B:bakeKit(q),d:{at:[0,0,QUAYKIT.CRANE-OUT],an(m,t){m.position.x=Math.sin(t*.09)*2.6}}}]}
}
function seatIt(b){
  const m=b.m,[x,z]=middle(m);
  Object.assign(b,{x,z,y:m.y0+m.l*LV,r:m.r%4*PI/2,age:9});
  b.at=[x,b.y,z,b.r].join();
  b.g.scale.set(1,1,1);
  b.g.position.set(x,b.y,z);
  b.g.rotation.y=b.r
}
// one errand sub waits high under the crane, so the harbour is free for yours
function dress(b,m){
  scene.remove(b.g);
  b.g=model('quay');
  b.g.traverse(o=>o.userData.b=b);
  scene.add(b.g);
  b.m=m;
  m.b=b;
  for(const s of(b.subs||[]).splice(1))scene.remove(s.m);
  for(const s of b.subs||[])s.f={...s.f,x:0,y:5.6,z:-1.6};
  seatIt(b);
  berths(b)
}
function berths(b){for(const s of b.subs||[])if(!s.cv&&s.home){berth(s,s.m.position);s.m.rotation.y=b.r}}
function link(){
  for(const m of all()){
    const b=m.b,[x,z]=middle(m);
    if(!b||!city.b.includes(b)){
      dress(addB('dock',x,z,m.r%4*PI/2,0,false),m);
      if(told)say('Your sub dock is ready. Join it with a corridor, or swim in through its airlock');
      tick()
    }
    else if(b.at!=[x,m.y0+m.l*LV,z,m.r%4*PI/2].join()){seatIt(b);berths(b)}
  }
  for(const b of docks())if(b.m&&!base.m.includes(b.m)){dropB(b);tick()}
  told=true
}

/* ---- docks from before they had a room. Where no room fits, the old one stays as it was ---- */
function adopt(L){
  if(!G.story)return;
  for(const b of L){
    if(!b||b.t!='dock'||b.m)continue;
    const m0=all().find(m=>!m.b&&Math.hypot(middle(m)[0]-b.x,middle(m)[1]-b.z)<1);
    if(m0){dress(b,m0);continue}
    let best=null,bv=1e9;
    const at=city.b.indexOf(b),want=b.r/(PI/2);
    city.b.splice(at,1);
    for(let r=0;r<4;r++){
      const[w,d]=dims('quay',r),off=Math.abs(((want-r+2)%4+4)%4-2),
        I=Math.round((b.x-DX[r]*OUT)/CE-(w-1)/2),K=Math.round((b.z-DZ[r]*OUT)/CE-(d-1)/2);
      for(let i=-2;i<3;i++)for(let k=-2;k<3;k++){
        const f=fitStruct('quay',I+i,K+k,0,r),v=Math.hypot(i,k)+off*1.5+(f.lift&&f.lift.length?9:0);
        if((!f.bad||/^Back up/.test(f.bad))&&f.y0!=null&&v<bv){bv=v;best={i:I+i,k:K+k,r,y0:f.y0}}
      }
    }
    city.b.splice(at,0,b);
    if(!best)continue;
    const m={t:'quay',...best,l:0,w:doors(best),old:b.old||0};
    base.m.push(m);
    refreshBase();
    dress(b,m);
    fixed++
  }
}
// your subs that ended up inside the new room or a pier
function free(){
  for(const b of docks())if(b.m)
    for(const e of fleet)
      if(e!=D.sub&&Math.hypot(e.s.p.x-b.x,e.s.p.z-b.z)<20&&subHit(e,e.s.p.x,e.s.p.y,e.s.p.z,e.s.yaw))launch(e.i,b)
}

/* ---- parking ---- */
// a place in the harbour for this submarine, nose out. Small ones share it side by side
function park(d,b,hit){
  const m=b.m,B=d.body,[X,Z]=mid(m);
  for(let out=0;out<30;out+=2)for(const s of B.w<1.6?[-2.1,2.1]:[0]){
    const l=4.4+B.l+out,[x,z]=turn(m.r,s,l),[u,v]=turn(m.r,s,l+B.l),x1=X+x,z1=Z+z,
      y=Math.max(H(x1,z1)+d.near+.3,H(X+u,Z+v)+d.near+.3,b.y+.35+B.h*.5);
    if(62-y<d.handling.limit-3&&Math.hypot(x1,z1)<WILDS.EDGE-20&&!hit(x1,y,z1,m.r%4*PI/2))return[x1,y,z1,m.r%4*PI/2]
  }
  return null
}
// the dock whose harbour this submarine is in, slow enough to step ashore
function at(e){
  if(!G.story||e.s.v.length()>2.2)return null;
  return docks().find(b=>{
    if(!b.m)return false;
    const[x,z]=local(b.m,e.s.p.x,e.s.p.z);
    return Math.abs(x)<6&&z>2&&z<14+e.d.body.l&&Math.abs(e.s.p.y-b.y-1)<5
  })
}
function ashore(e,b){
  const[X,Z]=mid(b.m),[x,z]=turn(b.m.r,0,.6),[u,v]=turn(b.m.r,0,-1);
  leaveSub();
  D.dry=true;
  D.sit=D.climb=null;
  D.v.set(0,0,0);
  D.feet=b.y;
  D.p.set(X+x,b.y+EYE,Z+z);
  D.yaw=Math.atan2(-u,-v);
  D.pit=0;
  SOUND.door();
  diveUI();
  save()
}

/* ---- walking and bumping ---- */
// the console and the other things that stand on its floor
function stand(m,x,z,g=.24){
  if(m.t!='quay')return true;
  const[a,l]=local(m,x,z);
  return!THINGS.some(([u,v,w,d])=>Math.abs(a-u)<w+g&&Math.abs(l-v)<d+g)
}
function solid(x,y,z){
  for(const b of docks()){
    if(!b.m||Math.hypot(b.x-x,b.z-z)>15)continue;
    const[a,l]=local(b.m,x,z),h=y-b.y;
    if(BLOCKS.some(q=>a>q[0]&&a<q[1]&&h>q[2]&&h<q[3]&&l>q[4]&&l<q[5]))return true
  }
  return false
}
NEAR.L.push(()=>{
  if(!D.dry||D.card)return null;
  const c=cellAt(D.p.x,D.feet+.6,D.p.z);
  if(!c||c.m.t!='quay'||!c.m.b)return null;
  const[X,Z]=mid(c.m),[x,z]=turn(c.m.r,-5,1.9),v=NEAR.score(X+x,D.feet+1.1,Z+z,3);
  return v>0?{v,n:'Sub yard',f:()=>subYard(c.m.b)}:null
});
// ground the harbour covers, for plants and for what is built nearby
const feet=()=>all().flatMap(m=>slip(m).map(([i,k])=>({x:i*CE,z:k*CE,r:3.4,sq:1,y:m.y0+m.l*LV-.6,h:3})));

function step(dt){
  if(!G.story||(wait-=dt)>0)return;
  wait=.25;
  link();
  if(fixed){fixed=0;free();if(D.on&&!menuUp)say('Your sub dock has a room now. Walk in, and join it to your base with a corridor')}
}
function load(){
  told=false;
  wait=0;
  if(G.story)link()
}
return{slip,fill,own,clash,facing,doors,link,adopt,park,at,ashore,stand,solid,feet,step,load,mid,turn}
})();
