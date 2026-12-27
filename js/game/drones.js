/* ---------- Sea drones: they carry what the mines dig to the supply warehouse ----------
   Survival only, and for show: what a mine digs is already in your stores. Two drones for each mine, eight at most.
   They land on the roof of the nearest warehouse (js/depot.js). Without one they use a small hatch on the nearest roof, which comes
   by itself, free, with the first mine. It is never saved, and moves when something you build gets in its way. Nothing stands by a door.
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
  sink:9     // seconds until the ore on a roof is gone
};
const LAND=1.22,  // how high over a pad a loaded drone stops
  CORNER=1.72;    // the small hatch sits this far from the middle of its square, clear of the skylight
let geo=null;
const boxes=[]; // where drones land now: {x,y,z,g,heap,left,pad}, and m if it is a warehouse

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
  if(!q.m){
    const a=new T.Mesh(geo??=DEPOTKIT.hatch().geo(),mHull);
    a.castShadow=a.receiveShadow=true;
    g.add(a)
  }
  heap.visible=false;
  g.add(heap);
  g.position.set(q.x,q.y,q.z);
  scene.add(g);
  return{...q,g,heap,left:0,pad:{x:q.x,y:q.y+LAND,z:q.z,q:[]}}
}
// every mine gets the nearest box. Only looked at again after something was built, moved or taken away
let sig='',feetWas=null;
const roofs=new Map; // no free roof: over the nearest building, or over the pod
function plan(M){
  const s=M.map(m=>m.id+':'+m.x+','+m.z).join()+'|'+city.b.length+'|'+city.l.length;
  if(s==sig&&feetWas==feetL)return;
  sig=s;
  feetWas=feetL;
  roofs.clear();
  const stores=DEPOT.all(),L=!M.length?[]:stores.length?stores:spots(),want=new Set;
  for(const m of M){
    let o=nearest(L,m);
    // one hatch for a whole base. Warehouses each keep their own
    for(const q of want)if(o&&Math.hypot(q.x-o.x,q.z-o.z)<(o.m?TUNE.gap:40))o=q;
    if(o)want.add(o);
    m.box=o
  }
  const same=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y)+Math.abs(a.z-b.z)<.05&&a.m==b.m;
  for(let i=boxes.length;i--;)if(![...want].some(q=>same(q,boxes[i]))){scene.remove(boxes[i].g);boxes.splice(i,1);dirtyShadow=true}
  for(const q of want)if(!boxes.some(b=>same(q,b))){boxes.push(put(q));dirtyShadow=true}
  for(const m of M)m.box=m.box&&boxes.find(b=>same(m.box,b))
}
function roof(m){
  if(roofs.has(m))return roofs.get(m);
  let o=null,d=1e9;
  for(const r of base.m){
    const x=r.i*CE,z=r.k*CE,q=Math.hypot(x-m.x,z-m.z);
    if(q<d){d=q;o={x,y:r.y0+(r.l+1)*LV+2.1,z,q:[]}}
  }
  const b=podB();
  if(!o&&b)o={x:b.x,y:b.t=='boat'?H(b.x,b.z)+9:b.y+TYPES.pod.h+1.6,z:b.z,q:[]};
  // above anything that stands on that roof
  if(o)for(const f of feetL)if(Math.hypot(f.x-o.x,f.z-o.z)<f.r+TUNE.body)o.y=Math.max(o.y,f.y+f.h+1.6);
  // mines that share a roof share the line for it
  for(const p of roofs.values())if(p&&o&&Math.hypot(p.x-o.x,p.z-o.z)<TUNE.gap)o=p;
  roofs.set(m,o);
  return o
}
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
    if(b.t=='solar')thin.push({x:b.x,z:b.z,r:1+TUNE.body,top:99});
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
  for(const b of city.b){const q=TYPES[b.t];if(b.t!='solar'&&q.h<=15&&near(b,q.r))y=Math.max(y,b.y+(b.high||q.h)+TUNE.over)}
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
function fly(dt,t){
  const M=MINES.list().filter(b=>b.p!=4).slice(0,4),n=M.length*2;
  plan(M);
  if((thinT-=dt)<0){thinT=1;lookout()}
  while(crews.length<n){
    const load=new T.Mesh(undefined,mRock);
    load.scale.setScalar(.62);
    load.visible=false;
    scene.add(load);
    crews.push({p:new T.Vector3(0,-90,0),v:new T.Vector3,y:0,load,k:'',full:false,wait:0,m:null,pad:null,from:null,look:0,high:0})
  }
  bots.count=n;
  crews.forEach((c,i)=>{
    const m=M[i>>1];
    if(!m){c.load.visible=false;c.m=null;leave(c);return}
    const home=m.box?m.box.pad:roof(m),mine=bin(m);
    if(c.m!=m){
      leave(c);
      c.m=m;
      c.full=i%2>0;
      c.wait=TUNE.rest;
      c.p.set(mine.x,mine.y,mine.z);
      c.v.set(0,0,0);
      c.look=0;
      if(i%2&&home){c.p.x=mix(mine.x,home.x,.5);c.p.z=mix(mine.z,home.z,.5)}
      if(i%2)c.p.y=height(c.p.x,c.p.z,0,0)
    }
    if(!home)c.full=false;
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
      const o=home||mine,ax=m.x-o.x,az=m.z-o.z,l=Math.hypot(ax,az)||1,ux=ax/l,uz=az/l,s=(turn%2?1:-1)*TUNE.gap*1.5*Math.ceil(turn/2);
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
    if(down&&Math.abs(c.p.y-to.y)<.5&&(c.wait-=dt)<=0&&home&&(c.full||home.q.length<TUNE.line)){
      if(c.full&&m.box){
        m.box.left=1;
        m.box.k=MINES.kind(m);
        if(m.box.m)DEPOT.landed(m.box.m)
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
    b.heap.geometry=MINES.pile(b.k);
    const w=b.m?1:.5; // it sinks through the hatch
    b.heap.scale.set(w*.9,w*(.55*b.left+.02),w*.8);
    b.heap.position.y=b.m?.01:.1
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
  if(c.k!=k){c.k=k;c.load.geometry=MINES.pile(k)}
  c.load.position.set(c.p.x,O.position.y-1.05,c.p.z);
  c.load.rotation.y=c.y
}
// no mines to work for outside survival
function ground(){
  for(const c of crews){c.load.visible=false;c.m=null;leave(c)}
  plan([])
}
return{TUNE,crews,boxes,home,fly,ground}
})();
