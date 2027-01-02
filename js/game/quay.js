/* ---------- The sub dock as part of your base ----------
   Survival only. A dock is one base piece, `quay`: a control room that corridors and rooms join, with a closed hall in front where
   subs float beside a dock (Tyler, Jan 2 2027). Coming in, going out and building a sub are in js/game/slipway.js. `link` keeps
   the matching building in city.b (b.m is the piece, and its middle is the middle of the harbour), because the sub yard, power and
   saves work with buildings. The harbour is kept clear with stubs in `cm`, like the upper half of a station. Model: js/quay.js. */
const QUAY=(()=>{
const {THINGS,BLOCKS,HALF,POOL,DOOR,Z0,Z1}=QUAYKIT,OUT=7.5, // from the middle of the room to the middle of the harbour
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
  for(const m of base.m)if(m.t=='quay'){
    const put=(i,k,l)=>map.has(key(i,k,l))||map.set(key(i,k,l),{t:'quay',i:m.i,k:m.k,l,r:m.r,y0:m.y0,w:{},todo:1,of:m});
    for(const[i,k]of cellsOf(m))put(i,k,m.l+1);
    for(const[i,k]of slip(m))for(let l=0;l<HIGH_;l++)put(i,k,m.l+l)
  }
}
const own=(q,m)=>!!m&&!!q&&(q==m||q.of==m||m.up==q);        // a piece, or something that belongs to it
/* the squares of the hall are only marked as taken, but you walk there as well. Which hall is this, or null */
const hallAt=(i,k,l,y0)=>{const q=cm.get(key(i,k,l)),m=q&&q.t=='quay'&&q.of;return m&&m.l==l&&Math.abs(m.y0-y0)<.05?m:null};
// what is on side d of a square: the front of the room opens into the hall, and the way out is the small door beside the gate
const front=m=>{const[i,k]=cellsOf(m)[1];return{m,i,k,d:m.r%4}};
function side(m,i,k,d){
  const C=cellsOf(m),n=C.findIndex(c=>c[0]==i&&c[1]==k);
  return n<0?'tube':d!=m.r%4?'':n==1?'hatch':'tube'
}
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
  const k=new Kit;
  k.sp(.01,0,4,0,GRY,0,1,1,1,4);
  BK.quay={...bakeKit(k),d:[]}
}
function seatIt(b){
  const m=b.m,[x,z]=middle(m);
  Object.assign(b,{x,z,y:m.y0+m.l*LV,r:m.r%4*PI/2,age:9});
  b.at=[x,b.y,z,b.r].join();
  b.g.scale.set(1,1,1);
  b.g.position.set(x,b.y,z);
  b.g.rotation.y=b.r;
  for(const e of fleet)if(e.dock==b)SLIPWAY.seat(e)
}
function dress(b,m){
  scene.remove(b.g);
  b.g=model('quay');
  b.g.traverse(o=>o.userData.b=b);
  scene.add(b.g);
  b.m=m;
  m.b=b;
  for(const s of(b.subs||[]).splice(0))scene.remove(s.m);
  SLIPWAY.fit(b);
  seatIt(b)
}
function link(){
  for(const m of all()){
    const b=m.b,[x,z]=middle(m);
    if(!b||!city.b.includes(b)){
      dress(addB('dock',x,z,m.r%4*PI/2,0,false),m);
      if(told)say('Your sub dock is ready. Join it with a corridor, or swim in through the small door beside the gate');
      tick()
    }
    else if(b.at!=[x,m.y0+m.l*LV,z,m.r%4*PI/2].join())seatIt(b)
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
// your subs that are where the hall stands now: the first small one gets the berth, the others go outside
function free(){
  for(const b of docks())if(b.m)
    for(const e of fleet)
      if(e!=D.sub&&!e.dock&&Math.hypot(e.s.p.x-b.x,e.s.p.z-b.z)<24&&(inHallBox(b,e.s.p)||subHit(e,e.s.p.x,e.s.p.y,e.s.p.z,e.s.yaw)))
        SLIPWAY.small(e.i)&&!SLIPWAY.held(b)?SLIPWAY.moor(e,b):launch(e.i,b)
}
const inHallBox=(b,p)=>{const[x,z]=local(b.m,p.x,p.z);return Math.abs(x)<HALF&&z>Z0&&z<Z1&&Math.abs(p.y-b.y-2)<5};

/* ---- parking ---- */
// a place outside the gate for this submarine, nose out. The way in stays free for small ones
function park(d,b,hit){
  const m=b.m,B=d.body,[X,Z]=mid(m);
  for(let out=0;out<30;out+=2)for(const s of B.w<1.6?[-5.6,5.6]:[6.4,-6.4,0]){
    const l=Z1+2+B.l+out,[x,z]=turn(m.r,s,l),[u,v]=turn(m.r,s,l+B.l),x1=X+x,z1=Z+z,
      y=Math.max(H(x1,z1)+d.near+.3,H(X+u,Z+v)+d.near+.3,b.y+.35+B.h*.5);
    if(62-y<d.handling.limit-3&&Math.hypot(x1,z1)<WILDS.EDGE-20&&!hit(x1,y,z1,m.r%4*PI/2))return[x1,y,z1,m.r%4*PI/2]
  }
  return null
}
// the dock this submarine is in front of, slow enough to go in
function at(e){
  if(!G.story||e.s.v.length()>4.5||SLIPWAY.rides(e))return null;
  return docks().find(b=>{
    if(!b.m)return false;
    const[x,z]=local(b.m,e.s.p.x,e.s.p.z);
    return Math.abs(x)<8&&z>Z1&&z<Z1+12+e.d.body.l&&Math.abs(e.s.p.y-b.y-2)<7
  })
}
// stand on the dock beside the pool, looking at what floats there
// show: from the near end, where you see all of a sub that is being built
function stepOut(b,show){
  const[X,Z]=mid(b.m),[x,z]=turn(b.m.r,...show?[-4.1,3.7]:[-4.9,5.7]),[u,v]=turn(b.m.r,...show?[4.1,5]:[1,.62]);
  D.in=false;
  D.dry=true;
  D.sit=D.climb=null;
  D.v.set(0,0,0);
  D.feet=b.y;
  D.p.set(X+x,b.y+EYE,Z+z);
  D.yaw=Math.atan2(-u,-v);
  D.pit=show?.1:-.08;
  diveUI()
}
function ashore(e,b){
  leaveSub();
  stepOut(b);
  SOUND.door();
  save()
}
// through the small door for swimmers: q is that door, out tells which way
function pass(m,out){
  const[X,Z]=mid(m),[x,z]=turn(m.r,DOOR[0],out?Z1+1.7:Z1-1.1),[u,v]=turn(m.r,0,out?1:-1),y=m.y0+m.l*LV;
  D.p.set(X+x,out?Math.max(y+1.4,H(X+x,Z+z)+1.1):y+EYE,Z+z);
  D.yaw=Math.atan2(-u,-v)
}
const doorOut=m=>{const[X,Z]=mid(m),[x,z]=turn(m.r,DOOR[0],Z1+1.7);return[X+x,Z+z]};

/* ---- walking and bumping ---- */
// the console and the other things that stand on its floor
function stand(m,x,z,g=.24){
  if(m.t!='quay')return true;
  const[a,l]=local(m,x,z);
  if(l>1.86){
    // through the wide opening, and on the docks round the pool
    if(l<Z0+.3)return Math.abs(a)<2.1-g*.5;
    if(Math.abs(a)>HALF-.1-g||l>Z1-.3-g||Math.abs(a)<POOL.x+.1+g*.5&&l>POOL.z0-.3-g*.5)return false
  }
  return!THINGS.some(([u,v,w,d])=>Math.abs(a-u)<w+g&&Math.abs(l-v)<d+g)
}
// standing in the hall, or on your way through the opening? null anywhere else
function floor(c,x,z){
  if(c.m.t!='quay')return null;
  const[,l]=local(c.m,x,z);
  return l>1.86?stand(c.m,x,z):null
}
/* what you point at in there. null: nothing, so look further */
function look(c,x,y,z){
  const[a,l]=local(c.m,x,z),h=c.y;
  if(l<1.9)return 0; // the room itself
  if(l<Z0+.1)return Math.abs(a)>2.2||h>2.75?{m:c.m,i:c.i,k:c.k,d:c.m.r%4,e:'tube',wall:1}:null;
  if(l>Z1-.5&&Math.abs(a-DOOR[0])<.95&&h<2.4)return{...front(c.m),e:bp?'tube':'hatch',wall:1};
  return Math.abs(a)>HALF-.2||l>Z1-.3?{m:c.m,i:c.i,k:c.k,d:0,e:'tube',wall:1}:null
}
// and from the water: only the small door is something to use
function face(c,x,y,z){
  const[a,l]=local(c.m,x,z);
  if(l<Z0)return 0;
  return l>Z1-.4&&Math.abs(a-DOOR[0])<1.1?{...front(c.m),e:bp?'tube':'hatch',wall:1}:{m:c.m,i:c.i,k:c.k,d:0,e:'tube',wall:0}
}
function solid(x,y,z){
  for(const b of docks()){
    if(!b.m||Math.hypot(b.x-x,b.z-z)>17)continue;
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
const feet=()=>all().flatMap(m=>{
  const y=m.y0+m.l*LV-.6,[X,Z]=mid(m);
  return[...slip(m).map(([i,k])=>({x:i*CE,z:k*CE,r:3.4,sq:1,y,h:9})),
    // no kelp in front of the gate
    ...[15,19,23].map(l=>{const[x,z]=turn(m.r,0,l);return{x:X+x,z:Z+z,r:2.6,y:y-3,h:9}})]
});

function step(dt){
  if(!G.story||(wait-=dt)>0)return;
  wait=.25;
  link();
  free();
  if(fixed){fixed=0;if(D.on&&!menuUp)say('Your sub dock has a room now. Walk in, and join it to your base with a corridor')}
}
function load(){
  told=false;
  wait=0;
  if(G.story)link()
}
return{OUT,free,hallAt,side,front,floor,look,face,pass,doorOut,stepOut,local,slip,fill,own,clash,facing,doors,link,adopt,park,at,ashore,stand,solid,feet,step,load,mid,turn}
})();
