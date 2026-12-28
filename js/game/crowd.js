/* ---------- A crowd: sixty people without slowing the game down ----------
   One global: CROWD. colony.js asks it every frame, before it moves anybody.
   CROWD.plan(L)    for each of L: how far off they are (c.away), whether they are near enough to be drawn (c.near) and in the picture (c.show)
   CROWD.time(c,dt) how much time they get to live through now, 0 if it is not their turn. Whoever is far off takes fewer, bigger steps
   CROWD.pose(c,dt) the same for how they move their body. Close by it is every frame
   CROWD.fresh(r)   after a pose: the bones of r are worked out now, and not again until the next one
   Only the nearest `most` are drawn. Past `thin` metres a fifth of the triangles does (thin in cast.js). */
const CROWD=(()=>{
const TUNE={
  see:[75,45],               // metres, PC and phone
  most:[60,60,44,30,12],     // people drawn at once, for each picture quality (level)
  phone:14,
  thin:[13,13,9,7,6],        // from here on the light version
  live:[[26,0],[1e9,.045]],  // [up to this far, seconds at least between two steps]
  body:[[14,0],[26,.03],[45,.06],[1e9,.09]]
};
const near=[],to=new T.Vector3,front=new T.Vector3;
const every=(A,d)=>A.find(q=>d<q[0])[1];
function plan(L){
  const see=TUNE.see[coarse?1:0],most=coarse?TUNE.phone:TUNE.most[level],h=Math.tan(cam.fov*PI/360),wide=Math.atan(h*Math.hypot(1,cam.aspect))+.2;
  cam.getWorldDirection(front);
  near.length=0;
  for(const c of L){
    if(!c.p){c.away=1e9;c.near=c.show=false;continue}
    c.away=c.p.distanceTo(cam.position);
    c.near=!c.hide&&c.away<see;
    if(c.near)near.push(c)
  }
  near.sort((a,b)=>a.away-b.away);
  near.forEach((c,i)=>{
    if(i>=most){c.near=c.show=false;return}
    // outside the picture there is nothing to draw. The wide edge is for somebody big and close, and for a quick turn
    to.copy(c.p).sub(cam.position);
    c.show=c.away<4||to.angleTo(front)<wide+Math.asin(Math.min(1,1.6/c.away))
  });
  return near
}
function due(c,k,dt,gap){
  c[k]=(c[k]??gap*(c.i%5)/5)+dt;
  if(c[k]<gap)return 0;
  const t=c[k];
  c[k]=0;
  return Math.min(t,.12)
}
const time=(c,dt)=>due(c,'owed',dt,every(TUNE.live,c.away));
// somebody who comes into the picture moves at once
const pose=(c,dt)=>{
  const new1=c.r.idle;
  c.r.idle=false;
  return due(c,'still',dt,new1?0:every(TUNE.body,c.away))
};
const thin=c=>c.away>TUNE.thin[coarse?4:level]+(c.r.skin&&c.r.skin.body.far?-.7:.7);
const update=T.Skeleton.prototype.update;
function fresh(r){
  if(!r.bones){
    r.bones=new Set;
    r.g.traverse(o=>{if(o.isSkinnedMesh)r.bones.add(o.skeleton)});
    for(const s of r.bones)s.update=function(){
      if(!this.moved)return;
      this.moved=false;
      update.call(this)
    };
    r.g.matrixWorldAutoUpdate=false
  }
  for(const s of r.bones)s.moved=true;
  r.g.updateMatrixWorld(true)
}
return{TUNE,plan,time,pose,thin,fresh}
})();
