/* ---------- Grass: one even field, from your feet out to where the water hides it ---------- */
// Clumps thin out little by little with distance and the ones left get wider, so no part of the field looks special.
// The ground is read from the fine height picture close by. Further out it comes from a coarse one made here, which
// follows the player and is redrawn a few rows at a time.
const PASTURE=(()=>{
  const n=95,step=3.2,F=T.DataUtils.toHalfFloat;
  const picture=()=>{
    const d=new Uint16Array(n*n*2),t=new T.DataTexture(d,n,n,T.RGFormat,T.HalfFloatType);
    t.minFilter=t.magFilter=T.LinearFilter;
    return{d,t,x:1e9,z:1e9}
  };
  let now=picture(),next=picture(),job=null,redo=true;
  /* The field is split into squares tied to the sea floor. In each square the clumps are sorted, so a square far away
     draws only the first few. Close squares use rounder blades in the very same places, so nothing changes as you move. */
  const side=16,W=PASTURE_W,w=W/side,per=Math.round((coarse?3:5.6)*w*w),FULL=14,NEARBY=18,FINE=38;
  const low=weld(blades(5,2,.0095)),round=coarse?low:weld(blades(5,5,.0095));
  const g=new T.Group,tiles=[],rank=v=>v*61%1;
  for(let i=0;i<side;i++)for(let j=0;j<side;j++){
    const L=Array.from({length:per},()=>[(i+rnd())/side,(j+rnd())/side,rnd(),rnd()]).sort((p,q)=>rank(p[2])-rank(q[2]));
    const ia=new T.InstancedBufferAttribute(new Float32Array(L.flat()),4);
    const make=geo=>{
      const q=new T.InstancedBufferGeometry;
      q.setIndex(geo.index);
      for(const k in geo.attributes)q.setAttribute(k,geo.attributes[k]);
      q.setAttribute('ia',ia);
      return q
    };
    const lo=make(low),hi=coarse?lo:make(round),m=new T.Mesh(lo,mPasture);
    m.frustumCulled=false;
    m.receiveShadow=true;
    m.visible=false;
    g.add(m);
    tiles.push({m,lo,hi,id:'',p:null})
  }
  g.visible=false;
  scene.add(g);
  const fine={h:U.uH,g:U.uG},wide={h:U.uFarH,g:U.uFarG};
  // same sum as in the effect (CARPET in graphics.js)
  const kept=d=>Math.min(1.3,1.3*Math.pow(FULL/Math.max(1,d),1.15))*U.uThin.value.y;
  function draw(){
    if(!g.visible)return;
    const X=U.uC.value.x,Z=U.uC.value.z,up=D.on?clamp(cam.position.y-H(X,Z),0,60):25,R=W*.49;
    U.uThin.value.x=FULL;
    U.uThin.value.z=up;
    const F=fine.g.value,edge=F.z/2-2;
    for(const t of tiles)t.m.visible=false;
    for(let i=Math.floor((X-R)/w);i<=Math.floor((X+R)/w);i++)for(let j=Math.floor((Z-R)/w);j<=Math.floor((Z+R)/w);j++){
      const x=i*w,z=j*w,dx=Math.max(x-X,0,X-x-w),dz=Math.max(z-Z,0,Z-z-w),d=Math.hypot(dx,dz);
      if(d>R)continue;
      const t=tiles[((i%side+side)%side)*side+(j%side+side)%side];
      const near=d<FINE&&Math.abs(x+w/2-F.x)<edge-w/2&&Math.abs(z+w/2-F.y)<edge-w/2,G=near?fine:wide;
      const id=i+','+j+G.h.value.uuid+G.h.value.version;
      if(t.id!=id){
        t.id=id;
        t.p=patch(x,z,w,false,G)
      }
      if(!t.p)continue;
      viewB.min.set(x-2,t.p[0],z-2);
      viewB.max.set(x+w+2,t.p[1],z+w+2);
      if(!viewF.intersectsBox(viewB))continue;
      const away=Math.hypot(d,up);
      t.m.visible=true;
      t.m.material=near?mPasture:mPastureFar;
      t.m.geometry=away<NEARBY&&level<3?t.hi:t.lo;
      t.m.geometry.instanceCount=Math.min(per,Math.ceil(per*kept(away)))
    }
  }
  function rows(count){
    const near=[...city.b.map(b=>({x:b.x,z:b.z,r:TYPES[b.t].r})),...feetL];
    for(let r=0;r<count&&job.j<n;r++,job.j++)for(let i=0;i<n;i++){
      const x=next.x+(i-(n-1)/2)*step,z=next.z+(job.j-(n-1)/2)*step,y=H(x,z),q=(job.j*n+i)*2;
      let v=WILDS.grass(x,z,y,WILDS.homeGrass(x,z,y))*PLACES.bare(x,z);
      if(v&&near.some(b=>(b.sq?Math.max(Math.abs(b.x-x),Math.abs(b.z-z)):Math.hypot(b.x-x,b.z-z))<b.r+step*.7))v=0;
      next.d[q]=F(y);
      next.d[q+1]=F(v)
    }
    if(job.j<n)return;
    [now,next]=[next,now];
    now.t.needsUpdate=true;
    U.uFarH.value=now.t;
    U.uFarG.value.set(now.x,now.z,(n-1)*step,n);
    job=null
  }
  return{
    g,
    draw,
    share(s){U.uThin.value.y=s},
    redo(){redo=true},
    step(x,z){
      if(!g.visible)return;
      const off=Math.hypot(x-now.x,z-now.z);
      if(!job&&(redo||off>20)){
        redo=false;
        job={j:0};
        next.x=Math.round(x/step)*step;
        next.z=Math.round(z/step)*step
      }
      if(job)rows(off>90?n:2) // all at once after a jump across the map
    }
  }
})();
farGrass=PASTURE;
