/* ---------- Grass far away: big simple tufts, out to where the water hides them ---------- */
// The lawn (close) and the meadow (middle) read the ground from a fine height picture. This third ring reaches much
// further, so it has its own coarse picture that follows the player and is redrawn a few rows at a time.
const PASTURE=(()=>{
  const n=101,step=3.2,F=T.DataUtils.toHalfFloat,reach=coarse?120:220;
  const picture=()=>{
    const d=new Uint16Array(n*n*2),t=new T.DataTexture(d,n,n,T.RGFormat,T.HalfFloatType);
    t.minFilter=t.magFilter=T.LinearFilter;
    return{d,t,x:1e9,z:1e9}
  };
  let now=picture(),next=picture(),job=null,redo=true;
  const g=carpet(blades(9,1,.011),mPasture,coarse?6000:30000,reach,10,false,{h:U.uFarH,g:U.uFarG});
  g.userData.far=true;
  function rows(count){
    const near=[...city.b.map(b=>({x:b.x,z:b.z,r:TYPES[b.t].r})),...feetL];
    for(let r=0;r<count&&job.j<n;r++,job.j++)for(let i=0;i<n;i++){
      const x=next.x+(i-(n-1)/2)*step,z=next.z+(job.j-(n-1)/2)*step,y=H(x,z),q=(job.j*n+i)*2;
      let v=WILDS.grass(x,z,y,WILDS.homeGrass(x,z,y))*PLACES.bare(x,z);
      if(v&&near.some(b=>Math.hypot(b.x-x,b.z-z)<b.r+step*.7))v=0;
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
    redo(){redo=true},
    step(x,z){
      if(!g.visible)return;
      const off=Math.hypot(x-now.x,z-now.z);
      if(!job&&(redo||off>26)){
        redo=false;
        job={j:0};
        next.x=Math.round(x/step)*step;
        next.z=Math.round(z/step)*step
      }
      if(job)rows(off>90?n:3) // all at once after a jump across the map
    }
  }
})();
farGrass=PASTURE;
