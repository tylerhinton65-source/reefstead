/* ---------- Plainer shapes for what is far off, and on Low for everything that is not right in front of you ----------
   The number of triangles is the limit in a busy place, on a laptop without a real graphics card most of all. High and Medium only
   change what is so far off that a corner more or less is smaller than about a dot on the screen (`FINE`), and never cut or dim
   anything. It looks through the scene by itself, so new plants, wrecks and places need nothing extra. What FARAWAY and CLOSEBY
   already look after (buildings, the boat, the most detailed plants of the home reef) is left to them.
   - Plants, rocks and ore drawn many at a time: the ones close to you keep their real shape, the rest get a plain one (`split`).
     Both are children of the real mesh, which is only switched off, so its owner can go on hiding, moving and recoloring it.
   - Big single shapes, like the walls of a landmark: FARAWAY.lite, once they are further off.
   - Schools of fish: the whole school at once.
   LEAN.keep(mesh) leaves a mesh alone. */
const LEAN=(()=>{
const KIT=new Set(['position','normal','color','mk','uv']),
  EACH=120,           // triangles that make a plant worth it
  LOT=700,            // and all the plants of one mesh together
  BLOCK=24000,        // a single shape with more triangles than this is cut into blocks,
  SIDE=11,            // this many metres wide or more, so those behind you cost nothing
  FEW=1600,           // and wide enough to hold about this many triangles, or there would be too many blocks
  REAL=[45,45,30,9,6], // how far the real shape reaches on each level, plus a bit for tall things
  FINE=[.03,.042,.06], // how rough a plain shape may be on High and Medium, as a part of its size,
  LEAF=.1,            // but never rougher than this many metres
  ROUGH=[.06,.085,.12,.16], // and on Low
  FISH=[45,45,30,13,13], // from how far off a school of fish is plain
  BEST=[17,17,11,6,0], // and how close it gets its detailed look
  MOVE=1.2;           // sort again after swimming this far
const skip=new WeakSet,plains=[new WeakMap,new WeakMap],seen=new Map,ball=new T.Sphere,inv=new T.Matrix4,eye=new T.Vector3;
let on=false,low=0,plain=plains[0],wait=0,todo=[],cut=null;
let reach=9;
const WIDE=Math.tan(.6); // half of what you see while swimming, up and down
const size=g=>(g.index||g.attributes.position||{count:0}).count/3; // a shape can still be empty
const ONES=g=>Object.keys(g.attributes).filter(k=>!KIT.has(k)); // numbers each copy has for itself, like the light on a plant in the deep cave
const made=(g,many)=>{
  for(const k of ONES(g))if(!many||k=='fi'||!g.attributes[k].isInstancedBufferAttribute)return false;
  return !!g.attributes.mk&&!!g.attributes.uv&&!!g.attributes.color
};
const wide=g=>{
  if(size(g)<=BLOCK||g.isInstancedBufferGeometry||!g.attributes.normal)return false;
  if(!g.boundingSphere)g.computeBoundingSphere();
  return g.boundingSphere.radius>9
};
// the plain version of a shape: undefined while it still has to be made, false where it saves too little
function plainOf(g){
  const v=plain.get(g);
  if(v===undefined&&!todo.includes(g))todo.push(g);
  return v
}
function*make(g){
  if(low&&g.userData.far)return g.userData.far;
  if(!low&&g.userData.last)return false; // made for far off already
  if(!g.boundingSphere)g.computeBoundingSphere();
  const n=size(g);
  let o;
  // rougher and rougher, until less than half is left
  for(const k of low?ROUGH:FINE){
    const size=g.boundingSphere.radius*k;
    if(!low&&size>LEAF)break; // tall things keep their thin leaves
    o=yield*FARAWAY.thinning(g,size);
    if(o.i.length<n*1.35)break
  }
  return !!o&&o.i.length<n*(low?2.1:2)&&FARAWAY.shape(o)
}
let thinner=null; // the shape being made now, a moment each frame
function thinOut(){
  const t0=performance.now(),g=todo[0];
  thinner||=make(g);
  while(performance.now()-t0<budget(1.5)){
    const s=thinner.next();
    if(!s.done)continue;
    const v=s.value;
    const all=plain;
    all.set(g,v);
    if(v&&v!=g.userData.far)g.addEventListener('dispose',()=>{all.delete(g);v.dispose()});
    thinner=null;
    todo.shift();
    return
  }
}
/* ---- many at a time ---- */
function twin(e,g){
  const im=e.im;
  if(e.own.length){
    const G=new T.BufferGeometry;
    for(const k in g.attributes)if(KIT.has(k))G.setAttribute(k,g.attributes[k]);
    for(const k of e.own)G.setAttribute(k,new T.InstancedBufferAttribute(new Float32Array(e.n*e.full.attributes[k].itemSize),e.full.attributes[k].itemSize));
    G.setIndex(g.index);
    g=G
  }
  const m=new T.InstancedMesh(g,im.material,e.n);
  if(im.instanceColor)m.instanceColor=new T.InstancedBufferAttribute(new Float32Array(e.n*3),3);
  m.receiveShadow=im.receiveShadow;
  m.renderOrder=im.renderOrder;
  m.boundingSphere=new T.Sphere;
  m.count=0;
  m.visible=false;
  skip.add(m);
  im.add(m);
  return m
}
function off(e){
  if(!e.a)return;
  e.im.layers.mask=e.mask;
  e.a.visible=e.b.visible=false;
  e.v=-1
}
function forget(e){
  off(e);
  if(!e.a)return;
  for(const m of[e.a,e.b]){e.im.remove(m);m.dispose()}
  e.a=e.b=null
}
function split(e){
  const im=e.im,g=im.geometry;
  if(e.full!=g||e.n<im.count){
    forget(e);
    e.full=g;
    e.n=im.instanceMatrix.count
  }
  const p=plainOf(g);
  if(!p)return;
  if(!e.a){
    e.own=ONES(g);
    e.a=twin(e,g);
    e.b=twin(e,p);
    e.v=-1
  }
  if(e.v<0){e.mask=im.layers.mask;im.layers.mask=0}
  e.a.castShadow=e.b.castShadow=im.castShadow;
  e.a.material=e.b.material=im.material;
  eye.copy(cam.position).applyMatrix4(inv.copy(im.matrixWorld).invert());
  const c=im.instanceColor,sig=im.instanceMatrix.version*4096+im.count+(c?c.version*.001:0);
  if(e.v==sig&&e.l==level&&e.r==reach&&eye.distanceTo(e.eye)<Math.max(MOVE,e.free))return;
  e.v=sig;
  e.l=level;
  (e.eye||=new T.Vector3).copy(eye);
  const A=im.instanceMatrix.array,R=g.boundingSphere.radius,L=reach;
  e.r=L;
  e.free=1e9;
  const put=[[e.a,0],[e.b,0]];
  e.a.boundingSphere.makeEmpty();
  e.b.boundingSphere.makeEmpty();
  for(let i=0;i<im.count;i++){
    const j=i*16,k=Math.hypot(A[j+4],A[j+5],A[j+6]);
    if(!k)continue;
    const d=Math.hypot(A[j+12]-eye.x,A[j+13]-eye.y,A[j+14]-eye.z),edge=L+R*k*1.25,q=put[d<edge?0:1],m=q[0],n=q[1]++;
    e.free=Math.min(e.free,Math.abs(d-edge)); // nothing changes places before you have swum this far
    m.instanceMatrix.array.set(A.subarray(j,j+16),n*16);
    if(c)m.instanceColor.array.set(c.array.subarray(i*3,i*3+3),n*3);
    for(const k of e.own){
      const f=g.attributes[k],w=f.itemSize;
      m.geometry.attributes[k].array.set(f.array.subarray(i*w,i*w+w),n*w)
    }
    ball.center.copy(g.boundingSphere.center).applyMatrix4(inv.fromArray(A,j));
    ball.radius=R*k*1.1;
    m.boundingSphere.union(ball)
  }
  for(const[m,n]of put){
    m.count=n;
    m.visible=n>0;
    m.instanceMatrix.needsUpdate=true;
    if(c)m.instanceColor.needsUpdate=true;
    for(const k of e.own)m.geometry.attributes[k].needsUpdate=true
  }
}
/* ---- one big shape, cut into blocks. They are children too, each with its own light version ---- */
function*cutting(e){
  const g=e.full,I=g.index&&g.index.array,P=g.attributes.position.array,n=size(g)*3;
  let by;
  for(let w=SIDE;;w*=1.5){
    by=new Map;
    for(let t=0;t<n;t+=3){
      if(t%9000==8997)yield;
      const a=(I?I[t]:t)*3,k=(Math.floor(P[a]/w)+500)*1e6+(Math.floor(P[a+1]/w)+500)*1e3+Math.floor(P[a+2]/w)+500;
      let L=by.get(k);
      if(!L)by.set(k,L=[]);
      L.push(t)
    }
    if(by.size*FEW*3<=n)break
  }
  const out=[];
  for(const L of by.values()){
    // only the corners this block uses
    const now=new Map,from=[],ix=[];
    for(const t of L)for(let j=0;j<3;j++){
      const v=I?I[t+j]:t+j;
      let w=now.get(v);
      if(w===undefined){now.set(v,w=from.length);from.push(v)}
      ix.push(w)
    }
    const q=new T.BufferGeometry;
    for(const k in g.attributes){
      const a=g.attributes[k],s=a.itemSize,to=new a.array.constructor(from.length*s);
      for(let i=0;i<from.length;i++)for(let j=0;j<s;j++)to[i*s+j]=a.array[from[i]*s+j];
      q.setAttribute(k,new T.BufferAttribute(to,s,a.normalized))
    }
    q.setIndex(ix);
    q.computeBoundingSphere();
    out.push(q);
    yield
  }
  return out
}
// goes on for a moment each frame, also when you have looked away
function saw(){
  const{e,w}=cut,o=e.one,t0=performance.now();
  while(performance.now()-t0<budget(2)){
    const s=w.next();
    if(!s.done)continue;
    cut=null;
    e.L=s.value.map(g=>{
      const m=new T.Mesh(g,o.material);
      m.receiveShadow=o.receiveShadow;
      m.renderOrder=o.renderOrder;
      m.userData.g=g;
      skip.add(m);
      o.add(m);
      return m
    });
    e.mask=o.layers.mask;
    o.layers.mask=0;
    e.full.dispose(); // out of the card's memory: it comes back by itself when it is drawn again
    return
  }
}
function blocks(e){
  const o=e.one;
  if(!e.L){
    cut||={e,w:cutting(e)};
    return
  }
  const less=closer(),kit=made(e.full);
  for(const m of e.L){
    m.castShadow=o.castShadow;
    m.material=o.material;
    ball.copy(m.userData.g.boundingSphere).applyMatrix4(o.matrixWorld);
    if(kit)FARAWAY.lite(m,m.userData.g,cam.position.distanceTo(ball.center)-ball.radius,less,6000)
  }
}
function whole(e){
  if(!e.L)return;
  e.one.layers.mask=e.mask;
  for(const m of e.L){e.one.remove(m);FARAWAY.drop(m.userData.g)}
  e.L=null
}
/* ---- what there is ---- */
const there=o=>{
  while(o.parent)o=o.parent;
  return o==scene
};
// things inside a building throw no shadow on Low: hundreds of them, and the sun hardly gets there
const dim=new Set;
function dimmer(){
  for(const o of dim)if(!there(o))dim.delete(o);
  for(const q of base.it){
    if(q.out||ITEMS[q.t].big)continue;
    q.g.traverse(o=>{if(o.castShadow){o.castShadow=false;dim.add(o)}})
  }
}
function theirs(){
  const s=new Set([SHIP.model,...(VISIT.b?[VISIT.b.g]:[]),...base.m.map(m=>m.g),...city.b.map(b=>b.g),...base.it.map(i=>i.g),...FARAWAY.L.map(e=>e.mesh)]);
  for(const d of decor)if(d.hi)s.add(d.hi); // the detailed ones, only drawn close to you
  return s
}
// a shape that changes while you play, like the arms of the octopus: its plain copy would stand still. And something this small falls apart
// into blocks, because the corners of plain shapes are joined over a tenth of a metre or more
function alive(g){
  if(g.attributes.position.usage==T.DynamicDrawUsage)return true;
  if(!g.boundingSphere)g.computeBoundingSphere();
  return g.boundingSphere.radius<1.5
}
function look(o){
  if(!o.visible||skip.has(o))return;
  if(o.isMesh&&!o.isSkinnedMesh&&o.geometry&&!Array.isArray(o.material)){
    let e=seen.get(o);
    if(o.isInstancedMesh){
      if(!e&&size(o.geometry)>=EACH&&size(o.geometry)*o.instanceMatrix.count>=LOT&&made(o.geometry,1)){
        seen.set(o,e={im:o,n:0,v:-1});
        o.addEventListener('dispose',()=>{forget(e);seen.delete(o)})
      }
    }else if(!e&&size(o.geometry)>3200&&!alive(o.geometry)&&(wide(o.geometry)||made(o.geometry)))seen.set(o,e={one:o,full:o.geometry});
    if(e)e.live=true
  }
  for(const c of o.children)look(c)
}
function gone(e){
  if(e.im)return forget(e);
  whole(e);
  if(cut&&cut.e==e)cut=null;
  e.one.geometry=e.full
}
function restore(){
  for(const e of seen.values())gone(e);
  seen.clear();
  for(const o of dim)o.castShadow=true;
  dim.clear();
  for(const s of[...schools,...minnows])s.im.geometry=s.full;
  todo=[];
  thinner=null
}
function step(dt){
  if(on&&low!=(level>2?1:0))restore();
  low=level>2?1:0;
  plain=plains[low];
  on=true;
  reach=REAL[level]*(coarse?.7:1)*Math.max(1,Math.round(WIDE/Math.tan(cam.fov*PI/360))); // zoomed in you see more
  if(todo.length)thinOut();
  if(cut)saw();
  if((wait-=dt)<=0){
    wait=.5;
    for(const e of seen.values())e.live=false;
    if(low)dimmer();
    const no=theirs();
    for(const o of scene.children)if(!no.has(o))look(o);
    for(const[o,e]of seen)if(!e.live&&!there(o)){gone(e);seen.delete(o)}
  }
  for(const e of seen.values()){
    if(!e.live)continue;
    if(e.im)split(e);
    else if(low&&wide(e.full))blocks(e);
    else if(e.kit??=made(e.full)){ // trees and rock with their own effect have no plainer version
      const o=e.one,s=e.full.boundingSphere||(e.full.computeBoundingSphere(),e.full.boundingSphere);
      ball.copy(s).applyMatrix4(o.matrixWorld);
      FARAWAY.lite(o,e.full,cam.position.distanceTo(ball.center)-ball.radius,low?closer():closer()*1.5,9000)
    }
  }
  for(const s of schools)fish(s,FISH[level],BEST[level]);
  for(const s of minnows)fish(s,low?0:18,level<2?9:0)
}
/* ---- fish: how each one swims is stored with its shape, so the plain one borrows that ---- */
function fish(s,near,best){ // near: from how far off the plain one is good enough
  const g=s.full;
  if(s.lite===undefined||s.low!=low){
    s.lite=false;
    s.low=low;
    if(size(g)>150){
      g.computeBoundingSphere();
      const o=FARAWAY.thin(g,g.boundingSphere.radius*(low?.12:.07));
      s.lite=FARAWAY.shape(o);
      for(const k in g.attributes)if(!s.lite.attributes[k])s.lite.setAttribute(k,g.attributes[k])
    }
  }
  const wide=reach/REAL[level]/(coarse?.7:1);
  // the small ones have no place of their own: they are all around you
  const c=cam.position,m=!s.way?null:s.way.length?behind(s,5):[s.cx,s.y,s.cz];
  const d=m?Math.hypot(m[0]-c.x,m[1]-c.y,m[2]-c.z):1;
  const w=s.best&&d<best*wide?s.best:(!near||d>near*wide)&&s.lite||g;
  if(s.im.geometry!=w)s.im.geometry=w
}
return{step,restore,get busy(){return !!cut||todo.length>0},keep:m=>{skip.add(m)},seen,plainOf}
})();
