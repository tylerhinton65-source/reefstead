/* ---------- Work left out that nobody can see ----------
   One global: THRIFT. The picture stays the same to the last dot.
   1. Lamps that are switched off. The number of lights must stay the same while playing, so most of them are at 0 most of the time, and
      the library still worked out how each would shine on every dot. Now it skips those (`if(directLight.visible)`).
   2. Sending the graphics card each shape's layout only once.
   The 3D library remembers how the numbers of a shape are laid out once per shape. But meshes that draw many of a thing at a time (`InstancedMesh`)
   have places of their own, so whenever two of them share a shape, the library sent the whole layout again for each of them, every frame. In the
   finished city that was more than half of everything sent. Here each of them gets a memory of its own: `own` hands the library a stand-in
   that is the shape in everything but its number, and the number is what the library remembers it by.
   THRIFT.on=false switches the second one off, to compare. It leans on three.js r160: check it again if `lib/` ever changes.
   3. Finding out where everything is. The library works out the place of every part in the scene each frame, two thirds of them hidden.
      `walk` leaves out what is hidden: a part that is hidden has no place of its own until it shows again, so before you use its
      `matrixWorld`, call `updateWorldMatrix(true,false)`.
   4. Rooms and furniture out of view. `aside` takes them out as a whole just before a picture and `back` returns them, so nobody has to ask
      each of their parts whether it can be seen.
   THRIFT.all=true switches the last two off, to compare. */
const THRIFT=(()=>{
const C=T.ShaderChunk;
C.lights_fragment_begin=C.lights_fragment_begin.replace(/RE_Direct\( directLight/g,'if(directLight.visible)RE_Direct( directLight');
// shadows of the sun fade out with the distance, over the last part of their reach (shadeBox in main.js). In the plain kind the radius is not used
C.lights_fragment_begin=C.lights_fragment_begin.replace(/getShadow\( directionalShadowMap[^;]*?vDirectionalShadowCoord\[ i \] \)/,
  'mix($&,1.,directionalLightShadow.shadowRadius>1.5?smoothstep(directionalLightShadow.shadowRadius*.6,directionalLightShadow.shadowRadius,length(vViewPosition)):0.)');
// for chips built into the processor (loading.js): shadows with 4 looks at the shadow map for each dot, not 24. Their edges are a little harder
function plainShadows(){
  const a=C.shadowmap_pars_fragment,i=a.indexOf('shadow = (',a.indexOf('SHADOWMAP_TYPE_PCF_SOFT')),j=a.indexOf('#elif',i),
    at=(x,y)=>`texture2DCompare(shadowMap,uv+vec2(${x},${y}),shadowCoord.z)`;
  if(i<0||j<0)return;
  C.shadowmap_pars_fragment=a.slice(0,i)+`shadow=mix(mix(${at('0.','0.')},${at('dx','0.')},f.x),mix(${at('0.','dy')},${at('dx','dy')},f.x),f.y);\n`+a.slice(j)
}
const mine=new WeakMap,shapes=new WeakMap,api={on:true,plainShadows,before(){},after(){}};
let next=-1;
// the library's own way to let go of a shape, asked to forget only the layouts of this stand-in
function forget(q){
  const f=q.s.clean;
  if(q.gone)return;
  q.gone=true;
  q.s.L.delete(q);
  if(!f)return;
  f({target:{id:q.p.id,index:null,attributes:{},morphAttributes:{},removeEventListener(){}}});
  gl.info.memory.geometries++
}
const lost=new FinalizationRegistry(L=>L.forEach(forget));
function shapeOf(g){
  let s=shapes.get(g);
  if(s)return s;
  const l=g._listeners&&g._listeners.dispose;
  shapes.set(g,s={clean:l&&l.find(f=>f.name=='onGeometryDispose'||/geometries--/.test(f)),L:new Set});
  // when the shape leaves the card, so do the layouts made for it
  g.addEventListener('dispose',function gone(){
    g.removeEventListener('dispose',gone);
    for(const q of s.L)forget(q);
    shapes.delete(g)
  });
  return s
}
function own(o,g){
  const s=shapeOf(g);
  // nothing to clean up with: do it the library's way
  if(!s.clean)return g;
  let L=mine.get(o);
  if(!L){
    mine.set(o,L=[]);
    lost.register(o,L);
    o.addEventListener('dispose',()=>{
      L.forEach(forget);
      L.length=0
    })
  }
  for(const q of L)if(q.g==g&&!q.gone)return q.p;
  for(let i=L.length;i--;)if(L[i].gone)L.splice(i,1);
  // near and far versions of a shape, but never a growing pile
  if(L.length>3)forget(L.shift());
  const p=Object.create(g),q={g,p,s,gone:false};
  Object.defineProperty(p,'id',{value:next--});
  L.push(q);
  s.L.add(q);
  return p
}
const draw=gl.renderBufferDirect;
/* One material on single things, on crowds and on crowds with colors needs three effects. The engine looks up the right one again at every
   change, which was 50 times a frame for the rock. So each sort gets a twin of the material with a name of its own. A twin keeps nothing
   itself: every color and setting is still read from the material it belongs to. */
const sorts=new WeakMap;
let twinId=1e7;
function twin(m,o){
  const k=(o.isInstancedMesh?1:0)|(o.instanceColor?2:0)|(o.receiveShadow?4:0);
  let s=sorts.get(m);
  if(!s){
    sorts.set(m,{k});
    return m
  }
  if(s.k==k)return m;
  if(s[k])return s[k];
  const q=Object.create(m);
  Object.defineProperty(q,'id',{value:twinId++});
  q._listeners={};
  m.addEventListener('dispose',()=>q.dispose());
  return s[k]=q
}
gl.renderBufferDirect=(c,s,g,m,o,r)=>
  draw(c,s,api.on&&o.isInstancedMesh?own(o,g):g,api.on&&m.isMeshStandardMaterial&&!o.isSkinnedMesh?twin(m,o):m,o,r);
/* ---- places ---- */
const plainWay=T.Object3D.prototype.updateMatrixWorld;
function walk(o,force){
  if(o.matrixAutoUpdate)o.updateMatrix();
  if(o.matrixWorldNeedsUpdate||force){
    if(o.parent)o.matrixWorld.multiplyMatrices(o.parent.matrixWorld,o.matrix);
    else o.matrixWorld.copy(o.matrix);
    o.matrixWorldNeedsUpdate=false;
    force=true
  }
  const L=o.children;
  for(let i=0,n=L.length;i<n;i++){
    const c=L[i];
    if(!c.visible){
      // one that doesn't look after itself has to hear later that its parent moved
      if(force&&!c.matrixAutoUpdate)c.matrixWorldNeedsUpdate=true;
      continue
    }
    if(c.matrixWorldAutoUpdate===false&&!force)continue;
    // cameras and bodies with joints have more to do
    if(c.updateMatrixWorld===plainWay)walk(c,force);
    else c.updateMatrixWorld(force)
  }
}
scene.matrixAutoUpdate=false; // the sea itself never moves
scene.updateMatrixWorld=function(force){
  if(api.all)return plainWay.call(this,force);
  walk(this,force)
};
/* ---- out of view ---- */
const gone=[],reach=new WeakMap,view=new T.Frustum,both=new T.Matrix4,box=new T.Box3,ball=new T.Sphere;
// how far a room or a piece of furniture reaches, with room to spare for what moves or grows on it
function round(g){
  const p=g.position,r=g.rotation.y,n=g.children.length;
  let e=reach.get(g);
  if(!e||e.n!=n||e.x!=p.x||e.y!=p.y||e.z!=p.z||e.r!=r){
    box.setFromObject(g).getBoundingSphere(ball);
    e={n,x:p.x,y:p.y,z:p.z,r,s:ball.clone()};
    e.s.radius=box.isEmpty()?1e9:ball.radius*1.1+1.5;
    reach.set(g,e)
  }
  return e.s
}
api.aside=()=>{
  if(api.all||gl.shadowMap.needsUpdate)return; // what is behind you can still throw a shadow
  cam.updateMatrixWorld();
  view.setFromProjectionMatrix(both.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
  for(const q of base.it){
    const g=q.g;
    if(!g.visible||!q.far&&view.intersectsSphere(round(g)))continue;
    if(q.far&&g.children.some(c=>c.visible))continue;
    g.visible=false;
    gone.push(g)
  }
  for(const m of base.m)if(m.g.visible&&!view.intersectsSphere(round(m.g))){
    m.g.visible=false;
    gone.push(m.g)
  }
};
api.back=()=>{
  for(const g of gone)g.visible=true;
  gone.length=0
};
return api
})();
