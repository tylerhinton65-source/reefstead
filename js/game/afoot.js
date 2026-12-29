/* ---------- Which spots of a floor can be walked to ----------
   One global: AFOOT. Tables, plants and glass can wall in a corner of a room. In the finished city 110 of the 720 seats were like that, and
   whoever picked one looked for a way all over the city, found none, and stood about.
   AFOOT.ok(p) is false where no door, stairs or elevator of that floor can be reached on foot. Corridors, slopes and stations always count as fine,
   and so does a floor nobody has looked at yet: at most one floor is worked out in a frame (about 6 ms), and kept until something is built or moved.
   Only while the colonists take their turns (SPOTS), because asking about furniture is slow otherwise. */
const AFOOT=(()=>{
const STEP=.35,FINE=.27; // the grid, and the one for apartments with their narrow doors
const DIRS=[[0,1],[1,0],[0,-1],[-1,0]];
let floors=new Map,made=-1,turn=-1;
const plain=m=>!HALL(m.t)&&!RAMP(m.t)&&!BRIDGE.is(m)&&m.t!='stop';
const name=(i,k)=>i*4096+k;
function flood(m){
  const S=m.plan?FINE:STEP,y=m.y0+m.l*LV,seen=new Set,Q=[];
  const on=(i,k)=>{
    const x=i*S,z=k*S;
    if(cellAt(x,y+.3,z)?.m!=m||!canStand(x,z,y))return false;
    const f=floorAt(x,z,y);
    return f!=null&&Math.abs(f-y)<.6
  };
  const add=(i,k)=>{
    const n=name(i,k);
    if(seen.has(n)||!on(i,k))return;
    seen.add(n);
    Q.push([i,k])
  };
  for(const[x,z]of WAYS.doors(m)){
    const i=Math.round(x/S),k=Math.round(z/S);
    for(let a=-4;a<=4;a++)for(let b=-4;b<=4;b++)if(Math.hypot(a,b)*S<1)add(i+a,k+b)
  }
  for(let n=0;n<Q.length;n++)for(const[a,b]of DIRS)add(Q[n][0]+a,Q[n][1]+b);
  return{S,seen}
}
function ok(p){
  if(!SPOTS.on)return true;
  const m=cellAt(p.x,p.y+.3,p.z)?.m;
  if(!m||!plain(m))return true;
  if(made!=SPOTS.version+WAYS.version*1e6){
    made=SPOTS.version+WAYS.version*1e6;
    floors=new Map
  }
  let f=floors.get(m);
  if(!f){
    if(turn==SPOTS.turn)return true;
    turn=SPOTS.turn;
    floors.set(m,f=flood(m))
  }
  if(!f.seen.size)return true; // no door at all, or a room you leave by a ladder
  const i=Math.round(p.x/f.S),k=Math.round(p.z/f.S);
  for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)
    if(f.seen.has(name(i+a,k+b))&&!(m.plan&&HOMES.between(p.x,p.z,(i+a)*f.S,(k+b)*f.S,p.y)))return true;
  return false
}
return{ok}
})();
