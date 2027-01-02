/* ---------- How schools of fish swim ---------- */
// A school leaves a trail, and every fish follows it some way behind the first, so the school bends round corners like a
// ribbon. Each fish beats its tail, then glides, leans and curls into turns, and bolts when something big comes close.
const angle=a=>((a+PI)%(2*PI)+2*PI)%(2*PI)-PI;
const STEP=.12,TRAIL=72; // seconds between marks on the trail (at least), and how many are kept
const BEND=5,REACH9=.25; // metres: how wide a school turns, and how far apart the marks of its trail are
const ball=new T.Sphere;
// where the trail was, lag seconds ago: [x, y, z, heading, how fast it was turning, when]
const mark=[0,0,0,0,0];
function back(s,lag){
  const L=s.way,when=s.now-lag;
  let i=0;
  while(i<L.length-2&&L[i+1][5]>when)i++;
  const a=L[i],b=L[i+1],f=clamp((a[5]-when)/(a[5]-b[5]),0,1);
  for(let k=0;k<3;k++)mark[k]=a[k]+(b[k]-a[k])*f;
  mark[3]=a[3]+angle(b[3]-a[3])*f;
  mark[4]=a[4]+(b[4]-a[4])*f;
  return mark
}
// the same for a school, but so many metres behind the first: with seconds they shot along the trail whenever the school slowed down
function behind(s,m){
  const L=s.way,at=s.run-m;
  let i=0;
  while(i<L.length-2&&L[i+1][6]>at)i++;
  const a=L[i],b=L[i+1],f=clamp((a[6]-at)/(a[6]-b[6]),0,1);
  for(let k=0;k<3;k++)mark[k]=a[k]+(b[k]-a[k])*f;
  mark[3]=a[3]+angle(b[3]-a[3])*f;
  mark[4]=a[4]+(b[4]-a[4])*f;
  return mark
}
/* ---------- Keeping sea life out of the pod, rooms and parked subs ---------- */
// Everything solid is treated as a dome with its middle low down. Whatever would pass through is parted round and over it,
// like water round a stone, so nothing has to vanish or jump. bulks() lists the domes once a frame.
// The floors of a tower stand on each other, so each square of it is one tall column. One dome a floor made fish jump sideways
// from floor to floor. air: it hangs in the open, like a skybridge
let domes=[],colL=[],colWas=null;
function fishColumns(){
  if(colWas==feetL)return colL;
  colWas=feetL;
  colL=[];
  for(const b of [...feetL].sort((p,q)=>p.x-q.x||p.z-q.z||p.y-q.y)){
    const a=colL[colL.length-1];
    if(a&&b.sq&&a.sq&&a.x==b.x&&a.z==b.z&&b.y<a.y+a.h+3)a.h=Math.max(a.h,b.y+b.h-a.y);
    else colL.push({x:b.x,z:b.z,r:b.r,y:b.y,h:b.h,sq:b.sq,air:b.y>H(b.x,b.z)+4})
  }
  // the pyramid is so wide that fish got caught between its squares: one more column for all of it
  for(const m of base.m)if(m.t=='pyr'){const[x,z]=SKY.mid(m);colL.push({x,z,r:14,y:m.y0,h:PIECES.pyr.high})}
  return colL
}
function bulks(){
  AROUND.step(U.uT.value);
  domes=[];
  const add=(x,z,r,y,h,air)=>domes.push({x,z,r,y:y-(air?0:1.5),h:h+(air?0:1.5),air,low:Math.max(0,h-5.5)});
  for(const b of city.b)add(b.x,b.z,TYPES[b.t].r,b.y,TYPES[b.t].h);
  for(const b of fishColumns())add(b.x,b.z,b.r,b.y,b.h,b.air);
  for(const b of PAINTED.columns())add(b.x,b.z,b.r,b.y,b.h);
  for(const b of CHIMES.columns())add(b.x,b.z,b.r,b.y,b.h);
  for(const b of BONES.columns())add(b.x,b.z,b.r,b.y,b.h);
  for(const b of NOOKS.columns())add(b.x,b.z,b.r,b.y,b.h);
  for(const b of CAMP.columns())add(b.x,b.z,b.r,b.y,b.h);
  // no fish through the sides of the galleon (Tyler, Jan 1 2027). Those that live in her hold are her own (js/game/galleon.js)
  if(GALLEON.near(cam.position.x,cam.position.z,70))for(const b of GALLEON.columns())add(b.x,b.z,b.r,b.y,b.h);
  if(CARRIER.near(cam.position.x,cam.position.z,70))for(const b of CARRIER.columns())add(b.x,b.z,b.r,b.y,b.h);
  for(const l of city.l)for(const c of l.cars){
    const q=c.position;
    if(Math.hypot(q.x-cam.position.x,q.z-cam.position.z)<90)add(q.x,q.z,3.4,q.y-1,4.5)
  }
  for(const e of fleet)if(e!=D.sub){const b=e.d.body,q=e.s.p;add(q.x,q.z,b.l,q.y-b.h,b.h*2)}
}
const domesBy=(x,y,z,R)=>domes.filter(b=>Math.hypot(b.x-x,b.z-z)<b.r*2+R&&y-R<b.y+b.h*2);
// A tall one is a column with a dome on top: beside it the middle is at your own height, so fish go round and not up. domeMid gives that height
const domeMid=(b,y)=>b.y+clamp(y-b.y,0,b.low);
// how far out a point is: 1 is right on the dome, less is inside. gap widens it.
// A skybridge hangs in the open (air), so it is rounded underneath too: a fish that comes up from below is parted slowly, not in one jump
const depth=(b,x,y,z,gap)=>{
  const X=x-b.x,Z=z-b.z,h=Math.sqrt(X*X+Z*Z)/(b.r+gap);
  if(h>2)return h; // well clear of it, whatever the height
  const v=(y-domeMid(b,y))/((y<b.y?1.6:b.h-b.low)+gap);
  return v<-1e-6&&!b.air?9:Math.sqrt(Math.sqrt(h*h*h*h+v*v*v*v))
};
// parts small fish: p moves smoothly outward, most near the middle and not at all at SPAN times the size
const SPAN=1.7;
function partWays(L,p,gap){
  let hit=false;
  for(const b of L){
    const u=Math.max(.05,depth(b,p.x,p.y,p.z,gap));
    if(u>=SPAN)continue;
    const k=1/u+(SPAN-1)/SPAN;
    p.x=b.x+(p.x-b.x)*k;
    const y=domeMid(b,p.y);
    p.y=y+(p.y-y)*k;
    p.z=b.z+(p.z-b.z)*k;
    hit=true
  }
  return hit
}
// 0 to 1: shrinks a fish that is still squeezed against a big base, where there is no way round
function squeeze(L,p){
  let k=1;
  for(const b of L)k=Math.min(k,ss(.8,1.02,depth(b,p.x,p.y,p.z,0)));
  return k
}
// holds one big animal outside: it slides along the dome instead of cutting through
function hold1(p,gap){
  for(let n=0;n<2;n++)for(const b of domes){
    const u=depth(b,p.x,p.y,p.z,gap);
    if(u>=1)continue;
    const k=1/Math.max(.05,u);
    p.x=b.x+(p.x-b.x)*k;
    const y=domeMid(b,p.y);
    p.y=y+(p.y-y)*k;
    p.z=b.z+(p.z-b.z)*k
  }
}
/* ---------- Steering round thin and tall things ----------
   AROUND knows what the domes above leave out: ropes and cables, the boat's hull, towers, corals, rocks, tracks and the
   ruins of Atlantis. Big animals look well ahead and bend their course early, so nothing has to jump.
   AROUND.lines       ropes and hulls: {L: points from the bottom up, r: how thick}
   AROUND.top(x,z,w)  how high corals, rocks, tracks and ruins reach within w metres of here (-999: nothing there)
   AROUND.old(x,z)    are these the ruins of Atlantis?
   AROUND.course(...) the nearest free heading to the one wanted
   AROUND.slip(...)   the last resort: a slow slide away from a rope or a tower */
const AROUND=(()=>{
const api={lines:[]},HI=1.2,CELL=4; // how far above and below itself an animal looks for ropes
const plants=new Map,rails=new Map,ruins=new Map;
let planted=false,when=-9,ringed='';
const key=(i,j)=>i*4096+j;
const raise=(M,x,z,r,y)=>{
  for(let i=Math.floor((x-r)/CELL);i<=Math.floor((x+r)/CELL);i++)for(let j=Math.floor((z-r)/CELL);j<=Math.floor((z+r)/CELL);j++){
    const k=key(i,j);
    if(!(M.get(k)>y))M.set(k,y)
  }
};
// how wide and how tall a model is, so a list of copies says how high each one stands
const size=g=>{
  if(!g.boundingBox)g.computeBoundingBox();
  const b=g.boundingBox;
  return{r:Math.max(b.max.x,-b.min.x,b.max.z,-b.min.z),h:b.max.y}
};
// the home reef never changes. Soft things (kelp, grass) are left out: animals brush through those
function plant(){
  planted=true;
  for(const d of decor){
    if(d.im.material==mKelp||d.im.material==mFarm)continue;
    const{r,h}=size(d.im.geometry);
    for(const o of d.L)if(o.s>0&&h*o.s>.8)raise(plants,o.x,o.z,r*o.s,o.y+h*o.s)
  }
}
// the ruins are only known as "is there stone at this spot", so feel down from above, once for each square
function ruin(i,j){
  const k=key(i,j);
  let y=ruins.get(k);
  if(y!=null)return y;
  const x=(i+.5)*CELL,z=(j+.5)*CELL,low=H(x,z)+.6;
  y=-999;
  for(let h=low+(BABYLON.near(x,z)?94:66);h>low&&y<-900;h-=.45)for(const[a,b]of[[0,0],[1.3,1.3],[-1.3,1.3],[1.3,-1.3],[-1.3,-1.3]])if(ATLANTIS.solid(x+a,h,z+b)||HARBOR.solid(x+a,h,z+b)||BABYLON.solid(x+a,h,z+b)){y=h+.9;break}
  ruins.set(k,y);
  return y
}
// the palace and the library stand outside the ring of the city itself, up to 220 m from its middle
const inHarbor=(x,z)=>PORT.made&&HARBOR.near(x,z,6)||EDEN.made&&BABYLON.near(x,z,6);
api.old=(x,z)=>RUINS.made&&Math.hypot(x-ATLANTIS.PLAN.at[0],z-ATLANTIS.PLAN.at[1])<235||inHarbor(x,z);
// a landmark came or went
api.forget=()=>ruins.clear();
// is there stone or a deck over this spot, close enough to be a roof? Then nothing big should try to come here
api.indoors=p=>{
  for(let h=2;h<34;h+=.45)if(solidAt(p.x,p.y+h,p.z))return true;
  return false
};
// quick: of the ruins only what is known, and a few new squares each frame, because they take long to feel out the first time.
// Without them schools swam through the walls of the Hanging Gardens and the harbor (found by tests/live.js, Jan 2 2027)
let spare=0,frame9=-1;
api.top=(x,z,w,quick)=>{
  if(!planted)plant();
  const old=api.old(x,z);
  if(quick&&old&&frame9!=U.uT.value){frame9=U.uT.value;spare=2}
  let y=Math.max(WILDS.tallest(x,z,w),PAINTED.top(x,z),CHIMES.top(x,z),BONES.top(x,z),NOOKS.top(x,z),CRAG.top(x,z,w));
  if(quick&&old&&EDEN.made&&BABYLON.near(x,z,0))for(const a of[-w,0,w])for(const b of[-w,0,w])y=Math.max(y,BABYLON.mount(x+a,z+b));
  for(let i=Math.floor((x-w)/CELL);i<=Math.floor((x+w)/CELL);i++)for(let j=Math.floor((z-w)/CELL);j<=Math.floor((z+w)/CELL);j++){
    const k=key(i,j);
    y=Math.max(y,plants.get(k)??-999,rails.get(k)??-999,old&&(!quick||ruins.has(k)||spare-->0)?ruin(i,j):-999)
  }
  return y
};
// how high a building or landmark reaches here. Atlantis and the harbor are whole towns, so there it is asked spot by spot
api.over=(b,x,z)=>b.t=='wreck'?CARRIER.over(x,z):b.t=='galleon'?(GALLEON.near(x,z,3)?b.y+29:-999):b.t=='atlantis'&&ATLANTIS.hid?-999:TYPES[b.t].own&&(b.t=='harbor'?PORT:b.t=='babylon'?EDEN:RUINS).made?-999:b.y+TYPES[b.t].h;
// list the ropes again now and then: buildings come and go
api.step=t=>{
  if(Math.abs(t-when)<1)return;
  when=t;
  const S=SURFACE.SEA,L=api.lines=[];
  if(SOLARKIT.floats)for(const b of city.b)if(/^solar/.test(b.t))L.push({L:[[b.x,b.y,b.z],[b.x,S,b.z]],r:.4});
  for(const r of[...SHIP.ropes,...VISIT.ropes])L.push(r);
  const u=SURFACE.buoy&&SURFACE.buoy.position;
  if(u)L.push({L:[[u.x,H(u.x,u.z),u.z],[u.x,S,u.z]],r:.9});
  const now=city.l.map(l=>l.pts.length+':'+l.pts[0].x+','+l.pts[0].z).join();
  if(now==ringed)return;
  ringed=now;
  rails.clear();
  for(const l of city.l)for(const q of l.pts)raise(rails,q.x,q.z,1.6,q.y+3) // a train fits under this
};
// where a rope is at one height, or null when it does not reach there
const at=[0,0];
function cross(o,y){
  const L=o.L,n=L.length-1;
  if(y<L[0][1]-HI||y>L[n][1]+HI)return null;
  let i=0;
  while(i<n-1&&L[i+1][1]<y)i++;
  const a=L[i],b=L[i+1],f=clamp((y-a[1])/(b[1]-a[1]||1),0,1);
  at[0]=mix(a[0],b[0],f);
  at[1]=mix(a[2],b[2],f);
  return at
}
// everything upright within reach, as circles at this height
const near=[];
function rings(p,reach){
  near.length=0;
  const add=(x,z,r)=>{if(Math.hypot(x-p.x,z-p.z)<reach+r)near.push(x-p.x,z-p.z,r)};
  for(const o of api.lines){
    const q=cross(o,p.y);
    if(q)add(q[0],q[1],o.r)
  }
  // buildings that stand too high to pass over in a hurry
  for(const b of city.b)if(TYPES[b.t].h>9&&p.y<b.y+TYPES[b.t].h+HI&&p.y>b.y-HI)add(b.x,b.z,TYPES[b.t].r);
  for(const b of feetL)if(p.y<b.y+b.h+HI&&p.y>b.y-HI)add(b.x,b.z,b.r);
  for(const b of PAINTED.columns())if(p.y<b.y+b.h+HI)add(b.x,b.z,b.r);
  for(const b of CHIMES.columns())if(p.y<b.y+b.h+HI)add(b.x,b.z,b.r);
  for(const b of BONES.columns())if(p.y<b.y+b.h+HI)add(b.x,b.z,b.r);
  for(const b of NOOKS.columns())if(p.y<b.y+b.h+HI)add(b.x,b.z,b.r);
  for(const b of CAMP.columns())if(p.y<b.y+b.h+HI)add(b.x,b.z,b.r);
  // the galleon with its masts and sails: big animals go round all of it
  if(GALLEON.near(p.x,p.z,reach)&&p.y<GALLEON.PLAN.y+62)for(let i=-3;i<4;i++){
    const g=GALLEON.PLAN;
    add(g.at[0]+i*14*Math.sin(g.ry),g.at[1]+i*14*Math.cos(g.ry),13)
  }
  // the carrier with her tower, and the submarine beside her
  if(CARRIER.near(p.x,p.z,reach)&&p.y<CARRIER.PLAN.y+(CARRIER.near(p.x,p.z,-6)?46:28)){
    for(let i=-4;i<5;i++){
      const q=CARRIER.toWorld(0,8,i*18.5);
      add(q.x,q.z,15)
    }
    if(p.y<CARRIER.PLAN.y+12)for(const i of[-18,-6,6,18,30]){
      const q=CARRIER.fromSub(0,0,i);
      add(q.x,q.z,6)
    }
  }
  if(!api.old(p.x,p.z))return;
  // stone that stands as high as this. Only a few new squares are felt out at a time
  const w=Math.min(reach,22);
  for(let i=Math.floor((p.x-w)/CELL),n=0;i<=Math.floor((p.x+w)/CELL);i++)for(let j=Math.floor((p.z-w)/CELL);j<=Math.floor((p.z+w)/CELL);j++){
    if(!ruins.has(key(i,j))&&n++>12)continue;
    if(ruin(i,j)>p.y-HI)add((i+.5)*CELL,(j+.5)*CELL,2.3)
  }
}
// p: where, want: the heading it would like, reach: how far to look, l and r: room it needs to its two sides (r is where
// (cos,-sin) of the heading points), span: how far it may turn away, was: the bend chosen last time, so it does not dither
api.course=(p,want,reach,l,r,span,was=0)=>{
  rings(p,reach);
  if(!near.length)return 0;
  let best=0,least=1e9;
  for(let n=0;n<=12;n++)for(const e of n?[-1,1]:[1]){
    const d=e*n/12*span,fx=Math.sin(want+d),fz=Math.cos(want+d);
    let free=reach;
    for(let i=0;i<near.length;i+=3){
      const x=near[i],z=near[i+1],R=near[i+2]+(l+r)/2,along=x*fx+z*fz,side=x*fz-z*fx-(r-l)/2;
      if(along<=0||Math.abs(side)>=R)continue;
      free=Math.min(free,Math.max(0,along-Math.sqrt(R*R-side*side)))
    }
    const cost=Math.abs(d)/span+(reach-free)/reach*4+(d*was<0?.15:0);
    if(cost<least){least=cost;best=d}
  }
  return best
};
// is something upright closer than gap?
api.tight=(p,gap)=>{
  rings(p,gap);
  return near.length>0
};
// slides p away from ropes closer than gap (and from tall buildings with all), at most `most` metres
api.slip=(p,gap,most,all)=>{
  if(all){
    rings(p,gap);
    let x=0,z=0,deep=0;
    for(let i=0;i<near.length;i+=3){
      const d=Math.hypot(near[i],near[i+1])||.01,m=gap+near[i+2]-d;
      x-=near[i]/d*m;
      z-=near[i+1]/d*m;
      deep=Math.max(deep,m)
    }
    const l=Math.hypot(x,z);
    if(l>.01){
      p.x+=x/l*Math.min(most,deep);
      p.z+=z/l*Math.min(most,deep)
    }
    return
  }
  for(const o of api.lines){
    const q=cross(o,p.y);
    if(!q)continue;
    const dx=p.x-q[0],dz=p.z-q[1],d=Math.hypot(dx,dz)||.01,R=gap+o.r;
    if(d>=R)continue;
    const m=Math.min(most,R-d);
    p.x+=dx/d*m;
    p.z+=dz/d*m
  }
};
// for animals on a fixed round: bends the round itself aside where it would run through a rope. (nx,nz) points outward
api.detour=(p,nx,nz,gap)=>{
  for(let n=0;n<2;n++)for(const o of api.lines){
    const q=cross(o,p.y);
    if(!q)continue;
    const dx=p.x-q[0],dz=p.z-q[1],side=dx*nx+dz*nz,along=Math.abs(dx*nz-dz*nx),R=gap+o.r;
    if(Math.abs(side)>=R||along>R*4)continue;
    const m=(R-Math.abs(side))*(side<0?-1:1)*ss(R*4,R*1.5,along);
    p.x+=nx*m;
    p.z+=nz*m
  }
};
return api})();
// big animals, listed again each frame: where, how far across, half how long, which way
const BIG=[];
const big=(p,r,l,yaw)=>BIG.push({x:p.x,y:p.y,z:p.z,r,l,s:Math.sin(yaw),c:Math.cos(yaw)});
// a jellyfish drifts aside for them, then slowly back. j.off is how far it has been moved
function giveWay(j,p,dt){
  const o=j.off||=new T.Vector3;
  o.multiplyScalar(Math.max(0,1-dt*.25));
  p.add(o);
  for(const b of BIG){
    const dx=p.x-b.x,dy=p.y-j.s*.9-b.y,dz=p.z-b.z,R=b.r+j.s*1.7+.4;
    if(Math.abs(dx)>R+b.l||Math.abs(dz)>R+b.l||Math.abs(dy)>R)continue;
    const a=clamp(dx*b.s+dz*b.c,-b.l,b.l),ex=dx-b.s*a,ez=dz-b.c*a,d=Math.hypot(ex,dy,ez)||.01;
    if(d>R)continue;
    const k=(R-d)*Math.min(1,dt*7);
    // mostly sideways and up, out of the way of whatever is coming
    const side=ex*b.c-ez*b.s<0?-1:1,m=k/Math.hypot(1,.6);
    o.x+=side*b.c*m;
    o.z-=side*b.s*m;
    o.y+=(dy<-.3?-.6:.6)*m
  }
}
/* Schools keep out of hills and rocks (Tyler, Jan 2 2027: "yellow fish with black stripes swim through the mountain in ember
   ridge"). Twice a second the first fish feels how high the ground and the stone stand on its way and climbs in time. What
   reaches almost to the surface it swims round */
const WIDE9=5,OVER9=4.5,ROOF9=56,LOOK9=[0,6,13,21]; // metres: how wide a school is, how far it stays above stone, how high it may go, where it feels
const stand9=(x,z)=>{
  let y=AROUND.top(x,z,WIDE9,true);
  for(const[a,b]of[[0,0],[WIDE9,0],[-WIDE9,0],[0,WIDE9],[0,-WIDE9]])y=Math.max(y,H(x+a,z+b));
  return y
};
const along9=(s,yaw,d)=>stand9(s.x+Math.sin(yaw)*d,s.z+Math.cos(yaw)*d);
function feel(s){
  let yaw=s.head;
  const tall=ROOF9-OVER9+1,here=stand9(s.x,s.z);
  s.aside=0;
  if(here<tall&&Math.max(along9(s,yaw,7),along9(s,yaw,14))>tall){
    // the side it took last time first, so it does not dither
    const way=s.side||1;
    for(const e of[.6,-.6,1.2,-1.2,1.9,-1.9,2.7])if(Math.max(along9(s,yaw+e*way,7),along9(s,yaw+e*way,14))<=tall){
      s.aside=e*way;
      s.side=Math.sign(s.aside);
      break
    }
    yaw+=s.aside
  }
  s.floor=here+OVER9;
  s.lift=Math.max(...LOOK9.map(d=>(d?along9(s,yaw,d):here)+OVER9-Math.max(0,d-5)*.5));
  // somewhere to keep clear of: the single fish look out for themselves as well
  s.graze=s.h-s.floor<5
}
const ahead=new T.Vector3,fishFree=new T.Vector3,fishMove=new T.Vector3;
function moveSchool(s,on,dt,t){
  s.im.visible=on;
  if(!on)return;
  s.a+=dt*s.sp*s.d*(PARADE.on?.5:1);
  const far=s.R*WEATHER.wide(),x0=s.cx+Math.sin(s.a)*far,z0=s.cz+Math.cos(s.a*1.3)*far,vx=Math.cos(s.a)*s.d,vz=-Math.sin(s.a*1.3)*1.3*s.d;
  goal.set(x0,s.y,z0);
  push(goal,5);
  const pace=s.cue&&s.cue(goal,dt); // on its way through a still picture (parade.js)
  const fresh=s.x==null||!s.way.length,speed=pace||Math.max(.8,s.sp*s.R*Math.hypot(vx,vz)*(PARADE.on?.5:1));
  if(s.x==null){
    s.x=goal.x;
    s.z=goal.z
  }else if(pace){
    s.x=goal.x;
    s.z=goal.z
  }else{
    // after its place, never in a rush, and in wide bends: on a sharp corner the fish on the outside had to shoot round
    const ex=goal.x-s.x,ez=goal.z-s.z,go=clamp(Math.hypot(ex,ez)*.8,speed*.35,speed*1.4)*dt;
    const wait=clamp(1-(s.floor-1.5-s.h)*.4,.15,1); // still too low for what stands here: climb first
    s.head+=clamp(s.aside?s.aside*2:angle(Math.atan2(ex,ez)-s.head),-1,1)*go/BEND;
    s.x+=Math.sin(s.head)*go*wait;
    s.z+=Math.cos(s.head)*go*wait
  }
  // never up through the surface (62)
  let y=pace?goal.y:Math.min(54,Math.max(s.y,H(s.x,s.z)+6)+Math.sin(s.a*3)*2);
  if(fresh){
    s.floor=s.lift=-99;
    s.aside=s.feel=0;
    // moved somewhere new: lay a straight trail behind it
    const yaw=pace?s.head:s.head=Math.atan2(vx,vz);
    s.now=s.run=0;
    s.way=Array.from({length:TRAIL},(_,i)=>[s.x-Math.sin(yaw)*REACH9*i,y,s.z-Math.cos(yaw)*REACH9*i,yaw,0,-STEP*i,-REACH9*i]);
    s.h=y;
    if(!pace){
      // and the whole of it above the stone
      for(const d of[0,-4,-8,-12,-16])y=Math.max(y,Math.min(ROOF9,along9(s,yaw,d)+OVER9));
      for(const m of s.way)m[1]=y;
      s.h=y
    }
  }
  if(pace)s.graze=false;
  else{
    if((s.feel-=dt)<0){
      s.feel=.4+Math.random()*.2;
      feel(s)
    }
    y=Math.min(ROOF9,Math.max(y,s.lift))
  }
  s.h+=clamp((y-s.h)*Math.min(1,dt*1.2),-speed*.8*dt,speed*.8*dt);
  s.now+=dt;
  const top=s.way[0],dx=s.x-top[0],dz=s.z-top[2],since=s.now-top[5],gone=Math.hypot(dx,dz);
  s.run=top[6]+gone;
  if(since>=STEP&&gone>=REACH9){
    // steer smoothly even when the school is pushed aside
    const last=top[3],yaw=last+clamp(angle(Math.atan2(dx,dz)-last),-1.8*since,1.8*since);
    const m=s.way.pop();
    m[0]=s.x;m[1]=s.h;m[2]=s.z;m[3]=yaw;m[5]=s.now;m[6]=s.run;
    m[4]=mix(top[4],clamp(angle(yaw-last)/since,-1.5,1.5),.4);
    s.way.unshift(m)
  }
  // nothing more to work out when the whole school is out of sight
  ball.center.fromArray(behind(s,5));
  ball.radius=17;
  if(!viewF.intersectsSphere(ball)||ball.center.distanceTo(cam.position)>210){s.im.visible=false;return}
  // far off, every other picture is enough
  if(!fresh&&(s.rest=!s.rest)&&ball.center.distanceTo(cam.position)>45){s.owed=(s.owed||0)+dt;return}
  dt+=s.owed||0;
  s.owed=0;
  const swimmer=D.on&&!D.dry,A=D.sub?D.sub.s.p:cam.position,Q=D.sub?5+D.sub.d.body.l*1.1:PARADE.on?2.4:7,L=domesBy(...ball.center,ball.radius+6); // a few swim outside the ball
  O.rotation.order='YXZ';
  s.turn9=((s.turn9||0)+1)%4;
  for(let j=0;j<PERS;j++){
    const f=s.f[j],w=t*.6+f[3],lx=f[0]+Math.sin(w)*1.1,ly=f[1]+Math.cos(w*1.3)*.7,lz=5-f[2]-Math.sin(w*.7)*1.6;
    const[mx,my,mz,yaw,turn]=behind(s,.4+Math.max(0,lz)),c=Math.cos(yaw),q=Math.sin(yaw);
    O.position.set(mx+lx*c,my+ly,mz-lx*q);
    // over the slope under its own belly, looked up by a quarter of them at a time
    if(s.graze){
      if(fresh||(j+s.turn9)%4==0)f[6]=Math.max(0,H(O.position.x,O.position.z)+1-O.position.y);
      f[5]=fresh?f[6]:(f[5]||0)+((f[6]||0)-(f[5]||0))*Math.min(1,dt*5)
    }else if(f[5])f[5]*=Math.max(0,1-dt*2);
    if(f[5])O.position.y+=f[5];
    let fear=0;
    if(swimmer){
      const ex=O.position.x-A.x,ey=O.position.y-A.y,ez=O.position.z-A.z,e=Math.hypot(ex,ey,ez)||1;
      if(e<Q){const g=(Q-e)*(Q-e)*.075/e;fear=1-e/Q;O.position.x+=ex*g;O.position.y+=ey*g;O.position.z+=ez*g}
    }
    // round the pod and rooms, facing the way it really goes
    fishFree.copy(O.position);
    let face=yaw,tip=0,size=1;
    if(L.length){
      ahead.set(O.position.x+q*.3,O.position.y,O.position.z+c*.3);
      if(partWays(L,O.position,.6)){
        partWays(L,ahead,.6);
        ahead.sub(O.position);
        face=Math.atan2(ahead.x,ahead.z);
        tip=clamp(-Math.atan2(ahead.y,Math.hypot(ahead.x,ahead.z)),-1,1)
      }
    }
    // how far it was moved follows gently, so where two buildings push different ways nobody jumps. What still touches a wall shrinks away
    const o=f.off||=new T.Vector3;
    o.lerp(fishMove.copy(O.position).sub(fishFree),fresh?1:Math.min(1,dt*3.5));
    if(o.lengthSq()>1e-4){
      O.position.copy(fishFree).add(o);
      if(L.length)size=squeeze(L,O.position)
    }
    // a few strong strokes, then a glide
    const push=ss(-.5,.5,Math.sin(t*(.7+f[3]*.06)+f[3]*9)),hard=clamp(.22+push*.55+Math.abs(turn)*.3+fear*.7,0,1.25);
    f[4]=(f[4]??f[3]*7)+dt*(3+hard*7+speed*.6);
    s.fi.setXYZ(j,f[4]%(4*PI),hard,clamp(turn*.45+Math.cos(w)*.16,-.7,.7));
    O.rotation.set(tip+Math.sin(w*1.3)*.13,face+Math.cos(w)*.22,-turn*.35-Math.cos(w)*.06);
    O.scale.setScalar(size*s.s*(.75+f[3]*.07));
    O.updateMatrix();
    s.im.setMatrixAt(j,O.matrix)
  }
  O.rotation.order='XYZ';
  s.im.instanceMatrix.needsUpdate=true;
  s.fi.needsUpdate=true
}
