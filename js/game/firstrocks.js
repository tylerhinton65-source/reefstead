/* ---------- The first rocks: one of each kind is marked while you gather your first pieces ----------
   Tyler, Dec 30 2026: "can it highlight one node of each resource? I wouldnt have necesarily known to click" on the sand piles.
   On while the tutorial is at `cut` (guide.js). The nearest rock of each kind that is still short gets a bubble with its name (pins.js) and
   rings of light around it. Once you have cut some of a kind its mark goes and stays away: then you know what to look for (Tyler, Dec 31 2026).
   While the fins and the wetsuit ask for kelp (GUIDE.kelping) the nearest plant is marked the same way, until you have enough.
   FIRSTROCKS.pins()   the marked ones, for pins.js.  FIRSTROCKS.step(dt)  each frame */
const FIRSTROCKS=(()=>{
const SEEK=.5;        // seconds between looks for the next rock
const RISE=1.9,UP=1.7; // seconds for a ring to float up, and how high it goes
const GLOW={iron:'#ff8a5c',sand:'#ffe08a',copper:'#5ff0c8',kelp:'#a6ff5c'}; // brighter than the colors of the top bar, or iron and copper are lost in the grass
const at={};          // kind: the rock that is marked
const ring=new T.TorusGeometry(1,.035,6,40).rotateX(PI/2);
const ALL=[...RK,'kelp'];
const rings=ALL.map(k=>[0,1].map(()=>{
  const m=new T.Mesh(ring,new T.MeshBasicMaterial({color:new T.Color(GLOW[k]).multiplyScalar(2),transparent:true,blending:T.AdditiveBlending,depthWrite:false}));
  m.visible=false;
  scene.add(m);
  return m
}));
let wait=0,t=0;
const on=()=>(GUIDE.at=='cut'||GUIDE.kelping)&&!D.in&&!D.dry&&!FILM.on;
function seek(){
  const L=on()?GUIDE.digging:[];
  at.kelp=null;
  const p=on()&&GUIDE.kelping&&GEAR.nearKelp();
  if(p)at.kelp={x:p.x,y:p.y,z:p.z,s:1,on:true};
  for(const k of RK){
    if(!L.includes(k)||GUIDE.has(k)){at[k]=null;continue}
    if(at[k]&&at[k].on)continue;
    let best=null,bd=1e9;
    for(const o of ores.L){
      if(o.k!=k||!o.on)continue;
      const d=Math.hypot(o.x-D.p.x,o.z-D.p.z);
      if(d<bd){bd=d;best=o}
    }
    at[k]=best
  }
}
function step(dt){
  if((wait-=dt)<=0){
    wait=SEEK;
    seek()
  }
  t+=dt;
  ALL.forEach((k,i)=>{
    const o=on()&&at[k];
    rings[i].forEach((m,n)=>{
      m.visible=!!(o&&o.on);
      if(!m.visible)return;
      const f=(t/RISE+n*.5+i*.3)%1,r=.95*o.s+.35;
      m.position.set(o.x,o.y+.3+f*UP,o.z);
      m.scale.set(r,1,r);
      m.material.opacity=Math.min(1,f*6)*(1-f)*.9
    })
  })
}
const pins=()=>on()?ALL.filter(k=>at[k]&&at[k].on).map(k=>({id:'ore:'+k,kind:'ore',n:k=='kelp'?'Kelp':RN[k],c:GLOW[k],x:at[k].x,y:at[k].y+2.1*at[k].s,z:at[k].z,near:2.6})):[];
return{step,pins,at}
})();
