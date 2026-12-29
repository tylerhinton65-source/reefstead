/* ---------- No coral grows through a big stone ----------
   Tyler, Dec 29 2026: "One of the big stones has coral growing thru it". Stones, arches and corals come from many files that don't know
   of each other, so this looks at the finished squares: a coral whose stem stands in a stone, or whose wide crown reaches into one,
   is left out (`hid`, see place() in wilds.js). Corals that sit up on a stone stay. Runs once when a square is made, and once for the
   home reef. */
const STONES=(()=>{
const S=Math.sin,C=Math.cos;
// the crowns of each kind at size 1: [height, half its width, x, z]
const TABLE=[[1.15,1.7,0,0],[1.75,1.12,.85,.35],[.7,.95,-.75,.6]];
const CROWN={
  c_table:TABLE,
  table:[[1.5,1.85,0,0],[2.3,1.25,1,.4],[.95,1.1,-.8,.6]],
  c_stair:[[.6,.85,0,0]],c_toadstool:[[.84,1,0,0]],c_thicket:[[.9,.8,0,0]],c_tree:[[1.3,.7,0,0]],c_stag:[[.9,.6,0,0]],c_trumpet:[[.95,.75,0,0]],
  c_elkhorn:[[.4,.85,0,0]],c_rose:[[.4,.7,0,0]],c_pillars:[[.9,.55,0,0]],c_tubes:[[.9,.7,0,0]],c_fan:[[.9,.4,0,0]],c_coil:[[.9,.35,0,0]],
  whip:[[1.2,.3,0,0]],pen:[[1,.3,0,0]],lumen:[[2,.25,0,0]],gkelp:[[3,.3,0,0]]
};
// how far a stone {x,y,z,q: radius,h: how tall for its width} reaches out at height y
const wide=(r,y)=>{
  const d=(y-r.y)/(r.q*r.h);
  return d*d>=1?0:r.q*Math.sqrt(1-d*d)
};
const through=(kd,e,rocks)=>{
  const L=CROWN[kd],s=e.s,k=S(e.r),l=C(e.r);
  for(const r of rocks){
    const dx=e.x-r.x,dz=e.z-r.z,far=r.q+2.4*s;
    if(dx*dx+dz*dz>far*far)continue;
    // the stem
    if(Math.hypot(dx,dz)<wide(r,e.y+.25*s)*.8)return true;
    for(const[y,w,a,b]of L){
      const o=wide(r,e.y+y*s);
      if(o&&Math.hypot(dx+(a*l+b*k)*s,dz+(b*l-a*k)*s)<o*.92+w*s*.94)return true
    }
  }
  return false
};
const solids=c=>c.rocks.map(({o,q,h})=>({x:o.x,y:o.y,z:o.z,q,h})).filter(r=>r.q>.75);
const live=new Set;
function check(c,rocks){
  if(!rocks.length)return;
  const done=new Set;
  for(const{a,kd}of c.big){
    if(!CROWN[kd.replace(/\+$|fine$/,'')]||done.has(a))continue;
    done.add(a);
    let n=0;
    for(const e of a)if(!e.hid&&e.y-H(e.x,e.z)<1&&through(kd.replace(/\+$|fine$/,''),e,rocks)){e.hid=1;n++}
    if(n)c.big.forEach(q=>q.a==a&&WILDS.kit.place(q))
  }
}
const was=WILDS.dress;
WILDS.dress=c=>{
  was(c);
  const R=solids(c),near=[];
  for(const o of live){
    // squares that are gone, or made again, drop out by themselves
    if(!o.on&&o!=c){live.delete(o);continue}
    if(o==c||Math.abs(o.x-c.x)>45||Math.abs(o.z-c.z)>45)continue;
    near.push(...solids(o));
    check(o,R)
  }
  live.add(c);
  check(c,R.concat(near))
};
// the home reef: the same for its scattered corals and gardens
{
  const rocks=decor.filter(d=>d.rock).flatMap(d=>d.L.filter(o=>o.s>1).map(o=>({x:o.x,y:o.y,z:o.z,q:o.s,h:.85}))),K=new Map;
  for(const k in CORALKIT)K.set(CORALKIT[k].g,'c_'+k);
  for(const d of decor){
    const kd=K.get(d.im.geometry)||d.im.geometry.userData.crown;
    if(kd&&kd!='c_brain')for(const o of d.L)if(!o.host&&o.y-H(o.x,o.z)<1&&through(kd,o,rocks))o.hid=1
  }
}
return{CROWN,through,solids,live}
})();
