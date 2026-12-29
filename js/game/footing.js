/* ---------- What carries the machines outside ----------
   A machine stands level on the highest sand under it, so on a slope there was air under its lower side. FOOTING.fit gives it a block or
   posts down to the sand, just as deep as this spot needs. On flat sand it adds nothing.
   On a roof it is the other way round: some things reach deep into the sand, and there they would hang from the ceiling of the room
   below. So on a roof everything is cut off inside the roof.
   The pictures in the build menu leave out what is under the sand (`bare`), or a statue looks tiny on a tall blue post. */
const FOOTING=(()=>{
  const ROOFED=-.45, // how far into a roof something may reach
    // what stands on what: [x, z, width, depth] is a block, [x, z, radius] a post
    UNDER={
      oxygen:[[0,0,1.66,1.01]],
      filter:[[0,0,1.36,.81]],
      battery:[[0,0,1.08,.58]],
      plot:[[0,0,3.5,3.5]],
      flood:[[0,0,.2]],
      pylon:[0,1,2].map(i=>[Math.sin(i*Math.PI*2/3)*.6,Math.cos(i*Math.PI*2/3)*.6,.15])
    },
    blocks={},
    cut=new Map;
  // one block, a metre deep, made longer or shorter for each spot
  function block(t,n){
    const j=t+n;
    if(!blocks[j]){
      const k=new Kit,[,,w,d]=UNDER[t][n];
      if(d)k.rb(w,1,d,.08,0,-.5,0,'#3d4c53');
      else k.cy(w,w*1.15,1,0,-.5,0,'#3d4c53',0,18);
      blocks[j]=kitB(k)
    }
    return build(blocks[j])
  }
  // how far the sand is below the thing at one of its blocks
  function deep(q,[x,z,w,d]){
    const c=Math.cos(q.r),s=Math.sin(q.r);
    return q.y-groundUnder(q.x+x*c+z*s,q.z-x*s+z*c,w,d||w,q.r,2)[0]
  }
  // the same shape with nothing below y
  function shorter(g,y){
    const p=g.attributes.position;
    let low=0;
    for(let i=0;i<p.count;i++)low=Math.min(low,p.getY(i));
    if(low>y-.02)return g;
    const o=g.clone(),P=o.attributes.position;
    for(let i=0;i<P.count;i++)if(P.getY(i)<y)P.setY(i,y);
    return o
  }
  // the parts that stand still on the ground. A figure on a plinth is moved up, and its feet are its own
  const still=(o,g)=>o.isMesh&&o.parent==g&&!o.position.y&&o.scale.y==1;
  function short(g){
    if(!cut.has(g))cut.set(g,shorter(g,ROOFED));
    return cut.get(g)
  }
  // for a picture in the menus: without what is under the sand. Call what comes back when the picture is taken
  function bare(g){
    const L=[];
    g.traverse(o=>{
      if(!still(o,g))return;
      const n=shorter(o.geometry,0);
      if(n!=o.geometry)L.push(o.geometry=n)
    });
    return()=>L.forEach(n=>n.dispose())
  }
  function fit(q){
    if(q.out==2)q.g.traverse(o=>{if(still(o,q.g))o.geometry=short(o.geometry)});
    else if(q.out&&UNDER[q.t])UNDER[q.t].forEach((b,n)=>{
      const h=deep(q,b);
      if(h<.04||h>1.5)return; // level sand, or a foundation high above it
      const g=block(q.t,n);
      g.position.set(b[0],.05,b[1]);
      g.scale.y=h+.2;
      q.g.add(g)
    })
  }
  return{fit,bare,UNDER}
})();
