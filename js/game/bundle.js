/* ---------- Many small crowds drawn as one ----------
   One global: BUNDLE. The picture stays the same to the last dot.
   Plants, corals and stones are split into tiles, so what is off the screen costs nothing (`scatter`). But every tile was sent to the
   graphics card by itself: in the finished city about 400 of the 980 drawings were tiles of some 90 shapes (Jan 2 2027). Sending is what the
   processor spends most of its time on there. Tyler, Jan 2 2027: "Can we combine shapes so it doesnt have to render as many".
   So just before a picture the tiles you can see are put together, one crowd for each shape (`fill`), and that is drawn instead. The tiles
   are only out for that one picture: everything else in the game still finds them where they were.
   A crowd is filled again only when a tile comes into view or changes, or when too much of it is off the screen.
   Left alone: crowds that move (fish), see-through ones, and ones that do something of their own when drawn.
   BUNDLE.on=false switches it off, to compare or to go back. */
const BUNDLE=(()=>{
const SPARE=1.3,LOOK=30,HOT=6; // how much more than needed a crowd may hold, pictures between looks for new tiles, changes before a tile counts as moving
const api={on:true,n:0,fills:0},view=new T.Frustum,both=new T.Matrix4,plain=T.Object3D.prototype.onBeforeRender;
const ids=new WeakMap,tiles=new WeakMap,sets=new Map,gone=[],faint=[];
let last=0,list=[],count=-1,wait=0,frame=0,sunny=null;
const id=o=>ids.get(o)||(ids.set(o,++last),last);
const still=o=>{
  const p=o.position,s=o.scale,q=o.quaternion;
  return!p.x&&!p.y&&!p.z&&s.x==1&&s.y==1&&s.z==1&&!q.x&&!q.y&&!q.z
};
function fits(o){
  const m=o.material,g=o.geometry;
  if(!o.isInstancedMesh||!o.frustumCulled||!o.layers.test(cam.layers)||Array.isArray(m)||m.transparent||o.onBeforeRender!=plain||o.userData.bundle||!still(o))return false;
  // numbers that belong to each fish or leaf can't be put together
  for(const k in g.attributes)if(g.attributes[k].isInstancedBufferAttribute)return false;
  return true
}
const keyOf=o=>[id(o.geometry),id(o.material),!!o.instanceColor,o.castShadow,o.receiveShadow,o.renderOrder,o.layers.mask].join();
function enlist(){
  for(const s of sets.values())s.all=s.most=0;
  list=[];
  for(const o of scene.children){
    let t=tiles.get(o);
    if(t&&t.hot>HOT)continue;
    if(!o.isInstancedMesh||!fits(o))continue;
    const k=keyOf(o);
    if(!t||t.k!=k){
      t={o,k,l:o.layers.mask,hot:t?t.hot:0,g:o.geometry,m:o.material,v:-1,at:0,s:null};
      tiles.set(o,t)
    }
    let s=sets.get(k);
    if(!s)sets.set(k,s={k,all:0,most:0,first:null,im:null,room:0,held:new Map,total:0,now:[],need:0});
    if(!s.all++)s.first=t;
    s.most+=o.instanceMatrix.count;
    t.s=s;
    list.push(t)
  }
  /* Where two stones cut through each other at the same distance, the one drawn last wins. So the order has to stay what it was without this:
     tiles in the order they were made, and the crowds made in that order too, right away and with room for all. Else those dots flicker. */
  for(const s of sets.values()){
    if(s.all<2)drop(s);
    else if(s.room<s.most)make(s,s.first,s.most)
  }
  list=list.filter(t=>t.s.all>1)
}
function drop(s){
  if(s.im){
    scene.remove(s.im);
    s.im.dispose()
  }
  s.im=null;
  s.room=0;
  s.held.clear();
  if(!s.all)sets.delete(s.k)
}
function make(s,t,room){
  drop(s);
  const im=s.im=new T.InstancedMesh(t.g,t.m,room);
  im.instanceMatrix.setUsage(T.DynamicDrawUsage);
  if(t.o.instanceColor){
    im.instanceColor=new T.InstancedBufferAttribute(new Float32Array(room*3),3);
    im.instanceColor.setUsage(T.DynamicDrawUsage)
  }
  im.castShadow=t.o.castShadow;
  im.receiveShadow=t.o.receiveShadow;
  im.renderOrder=t.o.renderOrder;
  im.layers.mask=t.o.layers.mask;
  im.frustumCulled=false;
  im.matrixAutoUpdate=false;
  im.visible=false;
  im.userData.bundle=true;
  im.raycast=()=>{};
  s.room=room;
  LEAN.keep(im);
  scene.add(im);
  count=scene.children.length
}
// left out of this picture, but not what hangs on it
function out(o){
  if(o.children.length){
    faint.push(o,o.layers.mask);
    o.layers.mask=0
  }else{
    o.visible=false;
    gone.push(o)
  }
}
function fill(s){
  const L=s.now;
  if(s.room<s.need)make(s,L[0],Math.ceil(s.need*1.5)+8); // tiles grew since the last look
  const A=s.im.instanceMatrix,C=s.im.instanceColor;
  let n=0;
  s.held.clear();
  for(const t of L){
    const o=t.o,c=o.count;
    A.array.set(c==o.instanceMatrix.count?o.instanceMatrix.array:o.instanceMatrix.array.subarray(0,c*16),n*16);
    if(C)C.array.set(c==o.instanceColor.count?o.instanceColor.array:o.instanceColor.array.subarray(0,c*3),n*3);
    n+=c;
    s.held.set(t,c)
  }
  s.im.count=s.total=n;
  A.clearUpdateRanges();
  A.addUpdateRange(0,n*16);
  A.needsUpdate=true;
  if(C){
    C.clearUpdateRanges();
    C.addUpdateRange(0,n*3);
    C.needsUpdate=true
  }
  api.fills++
}
/* ---- grass, ferns and shells: patches whose copies find their own place (`carpet`, pasture.js) ---- */
const rugs=new Map,MORE=1.15;
// everything of one sort, in one shape with room for all patches there are. It is never thrown away: that would take the blades from the others
function rug(m){
  const g=m.geometry,k=id(g.attributes.position)+','+id(m.material)+','+id(m.parent);
  let s=rugs.get(k);
  if(s)return s;
  let room=0;
  for(const c of m.parent.children)room+=c.geometry.attributes.ia.count;
  const q=new T.InstancedBufferGeometry;
  q.setIndex(g.index);
  for(const n in g.attributes)q.setAttribute(n,g.attributes[n]);
  const ia=new T.InstancedBufferAttribute(new Float32Array(room*4),4);
  ia.setUsage(T.DynamicDrawUsage);
  q.setAttribute('ia',ia);
  const im=new T.Mesh(q,m.material);
  im.frustumCulled=false;
  im.matrixAutoUpdate=false;
  im.receiveShadow=m.receiveShadow;
  im.castShadow=m.castShadow;
  im.renderOrder=m.renderOrder;
  im.visible=false;
  LEAN.keep(im);
  scene.add(im);
  count=scene.children.length;
  rugs.set(k,s={im,ia,now:[],need:0,held:new Map,total:0});
  return s
}
function roll(g,loose){
  if(!g.visible)return;
  for(const m of g.children){
    if(!m.visible||!m.geometry.instanceCount)continue;
    const s=rug(m);
    s.now.push(m);
    m.userData.rug=s;
    m.userData.at=frame;
    s.need+=m.geometry.instanceCount;
    s.loose=loose
  }
}
function lay(s){
  const L=s.now;
  if(L.length>1){
    // in the wide field the effect itself leaves out the clumps that are too many, so a few more of them change nothing
    let ok=s.total<=s.need*(s.loose?1.6:1.3);
    for(let i=0;ok&&i<L.length;i++){
      const h=s.held.get(L[i])||0,n=L[i].geometry.instanceCount;
      ok=s.loose?h>=n:h==n
    }
    // a patch that is now drawn in another way (rounder blades close by) may not be in here as well
    if(ok)for(const m of s.held.keys())if(m.userData.at==frame&&m.userData.rug!=s)ok=false;
    if(!ok){
      let n=0;
      s.held.clear();
      for(const m of L){
        const A=m.geometry.attributes.ia,c=Math.min(A.count,s.loose?Math.ceil(m.geometry.instanceCount*MORE):m.geometry.instanceCount);
        s.ia.array.set(c==A.count?A.array:A.array.subarray(0,c*4),n*4);
        n+=c;
        s.held.set(m,c)
      }
      s.im.geometry.instanceCount=s.total=n;
      s.ia.clearUpdateRanges();
      s.ia.addUpdateRange(0,n*4);
      s.ia.needsUpdate=true;
      api.fills++
    }
    for(const m of L)out(m);
    s.im.visible=true;
    api.n+=L.length-1
  }
  L.length=0;
  s.need=0
}
const aside=THRIFT.aside,back=THRIFT.back;
THRIFT.aside=()=>{
  aside();
  api.n=0;
  if(!api.on)return;
  frame++;
  if(--wait<0||scene.children.length!=count){
    wait=LOOK;
    enlist();
    count=scene.children.length
  }
  cam.updateMatrixWorld();
  view.setFromProjectionMatrix(both.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
  // tiles off the screen can still throw a shadow, so when the shadows are drawn again those in the sun's view join in
  const shade=gl.shadowMap.enabled&&gl.shadowMap.needsUpdate;
  if(shade){
    sun.updateMatrixWorld();
    sun.target.updateMatrixWorld();
    sun.shadow.updateMatrices(sun);
    sunny=sun.shadow.getFrustum()
  }
  for(const t of list){
    const o=t.o;
    if(!o.visible||o.parent!=scene)continue;
    // it got another shape or was switched off (LEAN, lean.js): it draws itself until the next look
    if(o.material!=t.m||o.geometry!=t.g||o.layers.mask!=t.l){
      wait=0;
      continue
    }
    t.at=frame;
    if(!o.boundingSphere)o.computeBoundingSphere();
    if(!o.count||!view.intersectsSphere(o.boundingSphere)&&!(shade&&o.castShadow&&sunny.intersectsSphere(o.boundingSphere))){
      // off the screen: the library need not look at it at all
      if(!o.children.length)out(o);
      continue
    }
    const v=o.instanceMatrix.version+(o.instanceColor?o.instanceColor.version*1e6:0);
    if(t.v!=v){
      if(t.v>=0&&++t.hot>HOT)wait=0;
      t.v=v;
      t.s.held.delete(t)
    }
    t.s.now.push(t);
    t.s.need+=o.count
  }
  for(const s of sets.values()){
    const L=s.now;
    if(L.length){
      let ok=s.im&&s.total<=s.need*SPARE;
      for(let i=0;ok&&i<L.length;i++)ok=s.held.get(L[i])===L[i].o.count;
      // one that was put away since, like the far version of something you came close to, may not stay in
      if(ok)for(const t of s.held.keys())if(t.at!=frame)ok=false;
      if(!ok)fill(s);
      for(const t of L)out(t.o);
      s.im.visible=true;
      api.n+=L.length-1
    }
    L.length=0;
    s.need=0
  }
  if(!coarse)roll(PASTURE.g,true);
  for(const c of carpets)roll(c.g,false);
  for(const s of rugs.values())lay(s)
};
THRIFT.back=()=>{
  if(gone.length||faint.length){
    for(const o of gone)o.visible=true;
    for(let i=0;i<faint.length;i+=2)faint[i].layers.mask=faint[i+1];
    gone.length=faint.length=0;
    for(const s of sets.values())if(s.im)s.im.visible=false;
    for(const s of rugs.values())s.im.visible=false
  }
  back()
};
Object.assign(api,{sets,tiles,fits,rugs});
return api
})();
