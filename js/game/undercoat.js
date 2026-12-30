/* ---------- What is in front goes first ----------
   One global: UNDERCOAT. The picture stays the same.
   Inside a wreck or a ruin a wall hides the next room, the hull and the sea behind it. The graphics card draws a shape as it comes, so it
   painted many of those in full and then covered them. The old stone, wood and steel (RUINS.m) is the dearest paint in the game, and on
   Tyler's PC the inside of the carrier fell to 45 frames a second (the first night check, Dec 29 2026).
   So the large pieces close to you are drawn twice: first without any paint, only for how far away they are, and then for real. By then
   the card knows what is hidden and leaves it out. In tests 14 to 43 percent less work inside, and a little less outside too.
   The bare version lies a hair further away (`polygonOffset`), or the real one could lose against it.
   In the rooms of the base it helps less (4 to 18 percent) and only for the walls and other large pieces, so small ones are left alone.
   Leaving out whole rooms that are hidden was tried too (asking the card with occlusion queries): 5 percent, and things can turn up late.
   UNDERCOAT.on=false switches it off, to compare. */
const UNDERCOAT=(()=>{
const NEAR=8,OLD=1.5,NEW=3; // metres: how close a piece has to be, and how big, in a ruin and in a base
const bare=new T.MeshBasicMaterial({colorWrite:false,fog:false,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:4});
const g=new T.Group,pool=[],ball=new T.Sphere,api={on:true,g,spare:[bare],n:0};
g.visible=false;
scene.add(g);
let all=[],due=0;
// everything made of the two dear paints that is on the screen now. New pieces turn up while you swim, so look again now and then
function look(){
  all=[];
  scene.traverseVisible(o=>{
    if((o.material==RUINS.m||o.material==mHull)&&o.isMesh&&!o.isInstancedMesh&&!o.isSkinnedMesh)all.push(o)
  })
}
// on the screen, and still in the sea: something taken away since the last look would leave a black hole in its shape
const shown=o=>{
  for(;o!=scene;o=o.parent)if(!o||!o.visible)return false;
  return true
};
// just before the picture
THRIFT.before=()=>{
  api.n=0;
  if(!api.on)return;
  if(performance.now()>due){
    due=performance.now()+700;
    look()
  }
  for(const o of all){
    const s=o.geometry.boundingSphere;
    // a very big shape is switched off by its layers once it is cut into blocks (lean.js), and the blocks are in the list too
    if(!s||s.radius<(o.material==mHull?NEW:OLD)||!o.layers.test(cam.layers)||!shown(o))continue;
    o.updateWorldMatrix(true,false);
    ball.copy(s).applyMatrix4(o.matrixWorld);
    if(ball.center.distanceTo(cam.position)-ball.radius>NEAR)continue;
    let q=pool[api.n];
    if(!q){
      q=pool[api.n]=new T.Mesh(o.geometry,bare);
      q.renderOrder=-9;
      q.matrixAutoUpdate=false;
      g.add(q)
    }
    q.geometry=o.geometry;
    q.matrix.copy(o.matrixWorld);
    q.matrixWorldNeedsUpdate=true;
    q.visible=true;
    api.n++
  }
  for(let i=api.n;i<pool.length;i++)pool[i].visible=false;
  g.visible=api.n>0
};
// and just after it
THRIFT.after=()=>{g.visible=false};
return api
})();
