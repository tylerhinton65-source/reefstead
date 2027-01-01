/* ---------- Sea drones: they carry what the mines dig to a warehouse ----------
   Survival only. No warehouse, no drones: the ore then waits at the mine (mines.js). A small warehouse has room for 3 drones, a big one for 6
   (Tyler, Dec 28 2026). Every mine needs one of them, and gets a second when there are drones to spare. serves(mine) says whether it has one.
   They land on the warehouse's roof (js/depot.js).
   PAD is any place where only one drone fits: a roof, or the bin of a mine. The others line up beside it (pad.q). */
const DRONES=(()=>{
const TUNE={
  speed:5.5,
  body:1.75, // half as wide as a drone, rotors included
  gap:3.8,   // how far apart their middles stay
  tall:2.2,  // and how far one has to be above another to pass over it: the ore hangs below
  over:2.6,  // how far above rooms and buildings they fly
  line:3,    // how many may be on their way to one roof; the rest wait at their mine
  lane:2.4,  // empty ones fly this much higher than full ones, so they never meet head on
  rest:2.2,  // seconds on a pad
  sink:4,    // seconds until the ore on a roof is gone
  most:14    // never more in the picture than this
};
const LAND=1.22,  // how high over a pad a loaded drone stops
  HANG=1.2,       // and how far below it the underside of its load is
  CORNER=1.72;    // the small hatch sits this far from the middle of its square, clear of the skylight
const boxes=[]; // where drones land now: {x,y,z,m,g,heap,left,pad}, m is the warehouse

/* ---- where it can go ---- */
// is there open water above this spot on a roof, for a drone?
function free(x,y,z){
  if(H(x,z)>y-.5)return false;
  for(const f of feetL){
    if(f.y+f.h<y+.6)continue;
    // a mast needs more room than that, or the drones never stop flying round it
    if(f.sq?offCell(f.x,f.z,x,z)<1.8:Math.hypot(f.x-x,f.z-z)<f.r+TUNE.body+(f.h>5?2:0))return false
  }
  for(const b of city.b)if(b.y+TYPES[b.t].h>y&&Math.hypot(b.x-x,b.z-z)<TYPES[b.t].r+TUNE.body)return false;
  for(const l of city.l)for(const p of l.pts)if(p.y>y-1&&Math.hypot(p.x-x,p.z-z)<3.2)return false;
  return!solidAt(x,y+.6,z)&&!baseSolid(x,y+.6,z)
}
// one spot for each square of roof that is free: the first corner with nothing in the way
let roofL=[],roofWas=null;
function spots(){
  if(roofWas==feetL)return roofL;
  roofWas=feetL;
  roofL=[];
  for(const m of base.m)for(const[i,k]of cellsOf(m)){
    const y=m.y0+m.l*LV+ROOF;
    if(roofAt(i*CE,k*CE,y)?.m!=m)continue;
    for(const[a,b]of[[-1,-1],[1,-1],[-1,1],[1,1]]){
      const x=i*CE+a*CORNER,z=k*CE+b*CORNER;
      if(free(x,y,z)){roofL.push({x,y,z});break}
    }
  }
  return roofL
}
const nearest=(L,p)=>{
  let o=null,d=1e9;
  for(const q of L){const l=Math.hypot(q.x-p.x,q.z-p.z);if(l<d){d=l;o=q}}
  return o
};
// where things from the sea go: a warehouse, else a roof, else your boat or pod
function home(p){
  const o=nearest(DEPOT.all(),p)||nearest(spots(),p);
  if(o)return o;
  const b=podB();
  return b?{x:b.x,y:b.t=='boat'?H(b.x,b.z)+7:b.y+TYPES.pod.h,z:b.z}:{x:0,y:30,z:0}
}
function put(q){
  const g=new T.Group,heap=new T.Mesh(undefined,mRock);
  heap.visible=false;
  g.add(heap);
  g.position.set(q.x,q.y,q.z);
  scene.add(g);
  return{...q,g,heap,left:0,pad:{x:q.x,y:q.y+LAND,z:q.z,q:[]}}
}
// every mine gets the nearest warehouse with a drone to spare, the oldest mine first. Only looked at again after something was built, moved or taken away
let sig='',feetWas=null,jobs=[]; // jobs: the mine each drone works for
function plan(M){
  const s=M.map(m=>m.id+':'+m.x+','+m.z).join()+'|'+city.b.length+'|'+city.l.length;
  if(s==sig&&feetWas==feetL)return;
  sig=s;
  feetWas=feetL;
  const L=M.length?DEPOT.all().map(o=>({...o,left:DEPOT.crew(o.m),at:0})):[];
  for(const m of M){
    const o=nearest(L.filter(q=>q.at<q.left),m);
    if(o)o.at++;
    m.box=o
  }
  // what is left goes round once more
  jobs=M.filter(m=>m.box);
  for(const m of[...jobs])if(m.box.at<m.box.left){m.box.at++;jobs.push(m)}
  jobs.length=Math.min(jobs.length,TUNE.most);
  const want=L.filter(o=>o.at),same=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y)+Math.abs(a.z-b.z)<.05&&a.m==b.m;
  for(let i=boxes.length;i--;)if(!want.some(q=>same(q,boxes[i]))){scene.remove(boxes[i].g);boxes.splice(i,1)}
  for(const q of want)if(!boxes.some(b=>same(q,b)))boxes.push(put(q));
  for(const m of M)m.box=m.box&&boxes.find(b=>same(m.box,b));
  // whoever still has a job keeps it, the others leave
  const open=[...jobs];
  for(let i=crews.length;i--;){
    const c=crews[i],j=open.indexOf(c.m);
    if(j>=0)open.splice(j,1);
    else{leave(c);scene.remove(c.load);crews.splice(i,1)}
  }
  for(const m of open)crews.push(hire(m,crews.some(c=>c.m==m)))
}
const serves=m=>!!m.box;
const bin=m=>{
  const c=Math.cos(m.r),s=Math.sin(m.r),[x,y]=MINEKIT.BIN;
  m.pad??={q:[]};
  m.pad.x=m.x+x*c;
  m.pad.y=m.y+y+2.1;
  m.pad.z=m.z-x*s;
  return m.pad
};

/* ---- finding the way: over rooms and buildings, round thin tall things like a mast, a turbine or the cable of a solar raft ---- */
const thin=[];
let thinT=0;
function lookout(){
  thin.length=0;
  for(const f of feetL)if(!f.sq&&f.h>5)thin.push({x:f.x,z:f.z,r:f.r+TUNE.body,top:f.y+f.h});
  for(const b of city.b){
    const q=TYPES[b.t];
    if(SOLARKIT.floats&&b.t=='solar')thin.push({x:b.x,z:b.z,r:1+TUNE.body,top:99});
    else if(q.h>15)thin.push({x:b.x,z:b.z,r:q.r+TUNE.body,top:b.y+q.h})
  }
}
function height(x,z,ux,uz){
  let y=-99;
  for(const s of[0,4,9])y=Math.max(y,H(x+ux*s,z+uz*s)+4.5);
  const near=(o,r)=>{
    const dx=o.x-x,dz=o.z-z,f=dx*ux+dz*uz;
    return Math.hypot(dx,dz)<r+3||f>0&&f<r+9&&Math.abs(dx*uz-dz*ux)<r+2.5
  };
  for(const f of feetL)if((f.sq||f.h<=5)&&near(f,f.r))y=Math.max(y,f.y+f.h+TUNE.over);
  for(const b of city.b){const q=TYPES[b.t];if(!(SOLARKIT.floats&&b.t=='solar')&&q.h<=15&&near(b,q.r))y=Math.max(y,b.y+(b.high||q.h)+TUNE.over)}
  for(const l of city.l)for(const p of l.pts)if(p.y<y+9&&near(p,1.5))y=Math.max(y,p.y+4);
  return Math.min(y,57)
}
// bend the way round what is in it, always on the side that is shorter
function round(c,w){
  for(const o of thin){
    if(c.p.y>o.top+2)continue;
    const dx=c.p.x-o.x,dz=c.p.z-o.z,d=Math.hypot(dx,dz)||.01,nx=dx/d,nz=dz/d,into=-(w.x*nx+w.z*nz);
    if(d>o.r+3||into<=0)continue;
    const s=w.x*-nz+w.z*nx>=0?1:-1,v=Math.hypot(w.x,w.z),k=1-ss(o.r,o.r+3,d);
    w.x=mix(w.x,-nz*s*v,k);
    w.z=mix(w.z,nx*s*v,k)
  }
}

/* ---- the drones ---- */
const crews=[],w={x:0,z:0};
// c.pad is where it is going, c.from the pad it is still leaving. It stands in line for both
const quit=(c,p)=>{const i=p?p.q.indexOf(c):-1;if(i>=0)p.q.splice(i,1)};
const leave=c=>{quit(c,c.pad);quit(c,c.from);c.pad=c.from=null};
const away=(c,p)=>Math.hypot(c.p.x-p.x,c.p.z-p.z);
// is this its turn, and is it there?
const holds=c=>!!c.from&&c.from.q[0]==c||!!c.pad&&c.pad.q[0]==c&&away(c,c.pad)<TUNE.gap*1.5;
// a new drone for this mine. The second one starts halfway, on its way back with a load
function hire(m,second){
  const load=new T.Mesh(undefined,mRock),mine=bin(m),home=m.box.pad,c={p:new T.Vector3(mine.x,mine.y,mine.z),v:new T.Vector3,y:0,load,k:'',full:second,wait:TUNE.rest,m,pad:null,from:null,look:0,high:0};
  load.visible=false;
  scene.add(load);
  if(second){
    c.p.x=mix(mine.x,home.x,.5);
    c.p.z=mix(mine.z,home.z,.5);
    c.p.y=height(c.p.x,c.p.z,0,0)
  }
  return c
}
function fly(dt,t){
  plan(MINES.list().filter(b=>b.p!=4));
  const n=crews.length;
  if((thinT-=dt)<0){thinT=1;lookout()}
  bots.count=n;
  crews.forEach(c=>{
    const m=c.m,home=m.box.pad,mine=bin(m);
    const to=c.full?home:mine;
    if(c.pad!=to){leave(c);c.pad=to;to.q.push(c)}
    // the pad it leaves stays taken until it is well clear
    if(c.from&&away(c,c.from)>TUNE.gap){quit(c,c.from);c.from=null}
    let dx=to.x-c.p.x,dz=to.z-c.p.z,h=Math.hypot(dx,dz);
    // first there, first served
    const first=to.q[0];
    if(first!=c&&h<12&&first.from!=to&&away(first,to)>12){quit(c,to);to.q.unshift(c)}
    const turn=to.q.indexOf(c),go=turn==0;
    if(turn>0){
      // not its turn yet: hold still beside the pad, on alternating sides
      const o=home,ax=m.x-o.x,az=m.z-o.z,l=Math.hypot(ax,az)||1,ux=ax/l,uz=az/l,s=(turn%2?1:-1)*TUNE.gap*1.5*Math.ceil(turn/2);
      dx+=-uz*s;
      dz+=ux*s;
      h=Math.hypot(dx,dz)
    }
    const ux=dx/(h||1),uz=dz/(h||1);
    if((c.look-=dt)<0){
      c.look=.2;
      c.high=height(c.p.x,c.p.z,ux,uz)
    }
    // up, across, then straight down onto the pad
    const down=go&&h<.9,cruise=Math.max(c.high,to.y+3)+(c.full?0:TUNE.lane);
    let y=down?to.y:cruise;
    // a diver right underneath: wait
    if(down&&D.on&&!D.dry&&!D.in&&D.p.y<c.p.y&&Math.hypot(D.p.x-to.x,D.p.z-to.z)<2.2)y=Math.max(to.y,D.p.y+3);
    // never down onto another drone, or up into one
    for(const o of crews){
      if(o==c||!o.m||Math.hypot(o.p.x-c.p.x,o.p.z-c.p.z)>TUNE.gap+.3)continue;
      const e=c.p.y-o.p.y,g=TUNE.tall+.5;
      if(Math.abs(e)>g+2)continue;
      // one that waits right beside the pad doesn't keep it from landing: `apart` holds the two clear of each other
      if(down&&Math.abs(e)<1)continue;
      if(e>0)y=Math.max(y,Math.min(c.p.y,o.p.y+g));else y=Math.min(y,Math.max(c.p.y,o.p.y-g))
    }
    // it does not set off across before it is high enough
    const v=Math.min(TUNE.speed,h*.9)*(h<.9?1:clamp(1-(c.high-c.p.y-.4)/1.6,0,1)),k=Math.min(1,dt*1.8);
    w.x=ux*v;
    w.z=uz*v;
    round(c,w);
    c.v.x=mix(c.v.x,w.x,k);
    c.v.z=mix(c.v.z,w.z,k);
    c.v.y=mix(c.v.y,clamp((y-c.p.y)*1.3,-2.5,3),k);
    c.p.addScaledVector(c.v,dt);
    if(!down&&D.on&&!ride){
      vb.copy(c.p).sub(D.p);
      const l=vb.length()||.01;
      if(l<3)c.p.addScaledVector(vb,(3-l)/l*Math.min(1,dt*4))
    }
    if(down&&Math.abs(c.p.y-to.y)<.5&&(c.wait-=dt)<=0&&(c.full||home.q.length<TUNE.line&&!STORES.full(MINES.kind(m)))){
      if(c.full){
        m.box.left=1;
        m.box.k=MINES.kind(m);
        DEPOT.landed(m.box.m)
      }
      c.full=!c.full;
      c.from=to;
      c.pad=c.full?home:mine;
      c.pad.q.push(c);
      c.wait=TUNE.rest;
      c.look=0;
      if(cam.position.distanceTo(c.p)<40)bubble(c.p.x,c.p.y-1.4,c.p.z,6,.3)
    }
  });
  apart(n,dt);
  for(let i=0;i<n;i++)draw(crews[i],i,dt,t);
  bots.instanceMatrix.needsUpdate=true;
  for(const b of boxes){
    b.left=Math.max(0,b.left-dt/TUNE.sink);
    b.heap.visible=b.left>0;
    if(!b.left)continue;
    b.heap.geometry=MINES.bundle(b.k);
    b.heap.position.y=(b.left-1)*1.25 // it sinks through the round door
  }
}
// two drones never share a place. The one that has the pad keeps its way, the other gives room, a little every frame
function apart(n,dt){
  const most=dt*4;
  for(let q=0;q<4;q++){
    for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){
      const a=crews[i],b=crews[j];
      let dx=b.p.x-a.p.x,dz=b.p.z-a.p.z,d=Math.hypot(dx,dz);
      const A=holds(a),B=holds(b);
      // whoever has the pad also gets a free way up and down
      if(d>=TUNE.gap||Math.abs(a.p.y-b.p.y)>=TUNE.tall+(A==B?0:4))continue;
      if(d<.05){dx=1;dz=0;d=1}
      const l=Math.min(TUNE.gap-d,most)/d,s=A==B?.5:A?0:1;
      a.p.x-=dx*l*s;
      a.p.z-=dz*l*s;
      b.p.x+=dx*l*(1-s);
      b.p.z+=dz*l*(1-s)
    }
    // and nobody gets pushed into a mast
    for(let i=0;i<n;i++){
      const p=crews[i].p;
      for(const o of thin){
        const dx=p.x-o.x,dz=p.z-o.z,d=Math.hypot(dx,dz)||.01;
        if(d<o.r&&p.y<o.top+2){const r=Math.min(o.r,d+most);p.x=o.x+dx/d*r;p.z=o.z+dz/d*r}
      }
    }
  }
}
function draw(c,i,dt,t){
  const s=Math.hypot(c.v.x,c.v.z);
  if(s>.5)c.y+=wrapA(Math.atan2(c.v.x,c.v.z)-c.y)*Math.min(1,dt*2.5);
  O.position.copy(c.p);
  O.position.y+=Math.sin(t*2+i)*.1;
  O.rotation.set(Math.min(.3,s*.05),c.y,0);
  O.scale.setScalar(1.35);
  O.updateMatrix();
  bots.setMatrixAt(i,O.matrix);
  c.load.visible=c.full&&cam.position.distanceTo(c.p)<110;
  if(!c.load.visible)return;
  const k=MINES.kind(c.m);
  if(c.k!=k){c.k=k;c.load.geometry=MINES.bundle(k)}
  c.load.position.set(c.p.x,O.position.y-HANG,c.p.z);
  c.load.rotation.y=c.y
}
// no mines to work for outside survival
function ground(){
  plan([])
}
return{TUNE,crews,boxes,home,serves,fly,ground,height,round}
})();
