/* ---------- The detailed version of a plant, only for the ones close to you ----------
   Plants and corals of the home reef are drawn in squares of 38 m. They used to change to their detailed models a whole square at a
   time, so kelp 50 m away cost as much as kelp in your face. Now every plant in a square decides for itself.
   im: the whole square with plain models, `plain` and `hi`: the same square split in two. The places in `im` stay the only truth.
   Three picture settings: High shows detail far out, Medium less far, Low only right in front of you. */
const CLOSEBY=(()=>{
  const OUT=[1,.85,.6,.38,0],  // how far detail reaches at each `level` (see LEVELS in loading.js)
    MOVE=.8;                   // sort again after swimming this far
  const own=(g,d,n)=>{
    const m=new T.InstancedMesh(g,d.im.material,n);
    if(d.im.instanceColor)m.instanceColor=new T.InstancedBufferAttribute(new Float32Array(n*3),3);
    m.boundingSphere=d.im.boundingSphere;
    m.frustumCulled=d.im.frustumCulled;
    m.receiveShadow=true;
    m.visible=false;
    m.count=0;
    scene.add(m);
    return m
  };
  function sort(d){
    const from=d.im.instanceMatrix,A=from.array,c=cam.position,n=d.most,s=d.split;
    if(s&&s.v==from.version&&s.l==level&&Math.abs(c.x-s.x)+Math.abs(c.y-s.y)+Math.abs(c.z-s.z)<MOVE)return;
    const q=s||(d.split={now:new Uint8Array(n)}),fresh=!s||q.v!=from.version,out=OUT[level]*(coarse?.6:1);
    let same=!fresh;
    q.v=from.version;
    q.l=level;
    q.x=c.x;
    q.y=c.y;
    q.z=c.z;
    if(!d.tall){
      const g=d.hi.geometry;
      if(!g.boundingSphere)g.computeBoundingSphere();
      d.tall=g.boundingSphere.radius
    }
    for(let i=0;i<n;i++){
      const e=i*16,k=Math.hypot(A[e+4],A[e+5],A[e+6]);
      // 0: hidden, because something is built there. Big ones keep their detail from further off
      const v=!k?0:Math.hypot(A[e+12]-c.x,A[e+13]+(d.tall>3?clamp(c.y-A[e+13],0,d.tall*1.6*k):0)-c.y,A[e+14]-c.z)<(17+d.tall*k*2.2)*out?2:1;
      if(q.now[i]!=v){q.now[i]=v;same=false}
    }
    if(same)return;
    const C=d.im.instanceColor;
    let a=0,b=0;
    for(let i=0;i<n;i++){
      const v=q.now[i];
      if(!v)continue;
      const m=v>1?d.hi:d.plain,j=v>1?a++:b++;
      m.instanceMatrix.array.set(A.subarray(i*16,i*16+16),j*16);
      if(C)m.instanceColor.array.set(C.array.subarray(i*3,i*3+3),j*3)
    }
    d.hi.count=a;
    d.plain.count=b;
    for(const m of[d.hi,d.plain]){
      m.instanceMatrix.needsUpdate=true;
      if(C)m.instanceColor.needsUpdate=true
    }
  }
  // far off, where water hides most of it, a square of plants makes do with an even plainer model, made here the first time
  const PLAIN=new Map,AWAY=[46,40,28,16,10];
  const plainer=g=>{
    let v=PLAIN.get(g);
    if(v)return v;
    v=g;
    if(count(g)>260&&!g.userData.far){
      if(!g.boundingSphere)g.computeBoundingSphere();
      const o=FARAWAY.thin(g,g.boundingSphere.radius*.11);
      if(o.i.length<count(g)*2.2)v=FARAWAY.shape(o)
    }else if(g.userData.far)v=g.userData.far;
    PLAIN.set(g,v);
    return v
  };
  const count=g=>(g.index?g.index.count:g.attributes.position.count)/3;
  function look(d,q){
    const full=d.full||=d.im.geometry;
    if(!d.fade){
      if(!full.boundingSphere)full.computeBoundingSphere();
      d.fade=clamp(.3+full.boundingSphere.radius*.5,.4,1) // small things sooner
    }
    const g=level<3&&q>AWAY[level]*d.fade?plainer(full):full; // on Low, lean.js does this for each plant by itself
    if(d.im.geometry!=g)d.im.geometry=g
  }
  // called for every square, every frame. q: how far its edge is
  function show(d,q,seen){ // seen: draw it at all
    if(d.hi&&D.on&&seen&&q<26&&OUT[level]){
      if(!d.plain){
        d.most=d.L.length;
        d.plain=own(d.full||d.im.geometry,d,d.most);
        d.plain.castShadow=d.hi.castShadow;
        const h=own(d.hi.geometry,d,d.most);
        h.castShadow=d.hi.castShadow;
        d.hi.visible=false;
        scene.remove(d.hi);
        d.hi=h
      }
      sort(d);
      d.im.visible=false;
      d.hi.visible=d.hi.count>0;
      d.plain.visible=d.plain.count>0;
      return
    }
    d.im.visible=seen;
    if(seen)look(d,q);
    if(!d.hi)return;
    d.hi.visible=false;
    if(d.plain)d.plain.visible=false
  }
  return{show}
})();
