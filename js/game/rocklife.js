/* ---------- What grows on the big rocks of the home reef ---------- */
// Corals, barnacles, weed and loose stones, each fixed to a real spot on a rock's surface, so the boulders near the pod
// look lived on. Only looks: nothing here is solid. A base built over the rock hides them along with it (tidyDecor).
{
  const W='#ffffff',X=new T.Matrix4,X2=new T.Matrix4,UP=new T.Vector3(0,1,0),turn=new T.Quaternion,spin=new T.Quaternion;
  const make=f=>{const k=new Kit;f(k);return weld(k.geo())};
  // a crust of little cones with open tops
  const barnacles=make(k=>{
    for(let i=0;i<(coarse?8:20);i++){
      const a=i*2.4,r=Math.sqrt(i/20)*.3,s=.026+hash(i,4)*.034;
      const g=new T.CylinderGeometry(s*.5,s,s*1.5,7,1,true);
      k.add(g,i%3?'#efe8d8':'#d2c8b8',.12,k.m(Math.sin(a)*r,s*.6,Math.cos(a)*r,(hash(i,1)-.5)*.5,0,(hash(i,2)-.5)*.5),8);
      k.cy(s*.46,s*.3,.01,Math.sin(a)*r,s*1.1,Math.cos(a)*r,'#5a4f4c',0,6)
    }
  });
  // a cluster of soft little fingers
  const fingers=make(k=>{
    for(let i=0;i<(coarse?6:12);i++){
      const a=i*2.4,r=Math.sqrt(i/12)*.3,h=.16+hash(i,6)*.2,t=r*1.4;
      k.add(new T.CylinderGeometry(.03,.05,h,6,1,true).translate(0,h/2,0),W,.1,k.m(Math.sin(a)*r,-.02,Math.cos(a)*r,t*Math.cos(a),0,-t*Math.sin(a)),10);
      k.sp(.031,Math.sin(a)*(r+h*Math.sin(t)),h*Math.cos(t)-.02,Math.cos(a)*(r+h*Math.sin(t)),W,.2,1,1.2,1,6)
    }
  });
  // short weed that moves with the water
  const weed=make(k=>{for(let i=0;i<(coarse?6:13);i++)blade(k,(hash(i,1)-.5)*.36,-.03,(hash(i,2)-.5)*.36,.03,.16+hash(i,4)*.34,i*1.3,W)});
  // stones fallen from the rock, lying around its foot
  const stones=make(k=>{
    for(const[x,z,s,q]of[[0,0,.3,3],[.42,.2,.17,8],[-.3,.36,.13,12],[.1,-.4,.1,15]])
      k.add(CLIFFS.hew(1,q,[s*1.2,s*.75,s]),W,0,k.m(x,s*.25,z,0,q),CLIFFS.ROCK)
  });
  const{geoOf}=WILDS.kit,near=id=>coarse?null:geoOf(id+'+'),STARRY=['#ff9552','#f2675e','#ffb23c','#dc74bd','#9d90f2','#f5bd96']; // starfish and urchins are modelled in sands.js
  const KINDS=[
    // model, near model, material, how many on a rock of size 1, smallest rock, size from, to, how flat the spot must be, stands up, colours, seen from
    ...CORALS.map(([g,hi,c])=>({g,hi,mat:mRock,n:.42,min:2,a:.22,b:.62,flat:.35,up:.6,c,see:120})),
    {g:barnacles,mat:mRock,n:4,min:1.2,a:.45,b:1,flat:-.35,up:0,c:[W,'#e9ddc8','#cfd6d4'],see:42},
    {g:fingers,mat:mRock,n:1.6,min:1.2,a:.8,b:1.9,flat:.1,up:.3,c:['#ff8a5c','#f7c948','#e06a9a','#9a86f0','#66d0b0'],see:60},
    {g:weed,mat:mFarm,n:3,min:1.2,a:.8,b:1.7,flat:.35,up:.7,c:['#7da04a','#5c8a45','#a08a3c','#8a4f58'],see:48},
    // starfish hold on to the rock at any angle
    {g:geoOf('sea5'),hi:near('sea5'),mat:mRock,n:.75,min:1,a:.7,b:1.35,flat:-.1,up:0,c:STARRY,see:60},
    {g:geoOf('s_pad'),hi:near('s_pad'),mat:mRock,n:.2,min:1.4,a:.8,b:1.3,flat:.3,up:0,c:STARRY,see:60}
  ];
  const URCHIN={g:geoOf('s_urchin'),hi:near('s_urchin'),mat:mRock,see:60,c:['#8f7bb8','#5f5a78','#c0506a','#4a4560']};
  const LYING=['sea5','sea5','sea5','s_pad','s_sun'].map(id=>({id,g:geoOf(id),hi:near(id),mat:mRock,see:60}));
  const cells=new Map,rocks=decor.filter(d=>d.rock).flatMap(d=>d.L.map(o=>({o,g:d.im.geometry})));
  const at=new T.Vector3,no=new T.Vector3;
  const add=(q,host,m,colour,id)=>{
    const key=id+','+Math.floor(host.x/38)+','+Math.floor(host.z/38);
    let c=cells.get(key);
    if(!c)cells.set(key,c={q,L:[]});
    c.L.push({host,m,x:m.elements[12],y:m.elements[13],z:m.elements[14],s:1,c:col(colour)})
  };
  rocks.forEach(({o,g},r)=>{
    if(o.s<.8||r>400)return;
    const P=g.attributes.position,N=g.attributes.normal,size=Math.pow(o.s,1.35),cr=Math.cos(o.r),sr=Math.sin(o.r);
    const sx=o.x*.37+o.z*.11;
    KINDS.forEach((q,id)=>{
      if(o.s<q.min)return;
      const want=q.n*size*(coarse?.4:1);
      let left=Math.floor(want+hash(sx,id));
      for(let i=0;i<left*5&&left;i++){
        const v=Math.floor(hash(sx+i*1.3,id*3.1+i)*P.count);
        no.fromBufferAttribute(N,v);
        if(no.y<q.flat)continue;
        at.fromBufferAttribute(P,v).multiplyScalar(o.s);
        at.set(o.x+at.x*cr+at.z*sr,o.y-.15+at.y,o.z-at.x*sr+at.z*cr);
        if(at.y<H(at.x,at.z)+.12)continue;
        no.set(no.x*cr+no.z*sr,no.y,-no.x*sr+no.z*cr).lerp(UP,q.up).normalize();
        turn.setFromUnitVectors(UP,no).multiply(spin.setFromAxisAngle(UP,hash(i,sx)*6.28));
        const t=hash(sx+i,id+9),s=q.a+(q.b-q.a)*t*t;
        X.compose(at,turn,va0.set(s,s,s));
        add(q,o,X.clone(),q.c[Math.floor(hash(i+id,sx*2)*q.c.length)],id);
        left--
      }
    });
    // stones around the foot, half in the sand
    const n=coarse?2:Math.min(7,Math.round(2+o.s));
    for(let i=0;i<n;i++){
      const a=hash(sx,i+40)*6.28,d=o.s*(1.02+hash(i,sx)*.4),x=o.x+Math.sin(a)*d,z=o.z+Math.cos(a)*d,s=.5+hash(sx+i,7)*.9;
      X.compose(at.set(x,H(x,z)-.03,z),spin.setFromAxisAngle(UP,a*3),va0.set(s,s,s));
      add({g:stones,mat:mRock,see:70},o,X.clone(),'#'+o.c.getHexString(),'s')
    }
    // and starfish on the sand around it
    for(let i=0;i<(coarse?1:3);i++){
      const h=hash(sx+i*.7,70);
      if(h<.3)continue;
      const a=hash(sx+i,71)*6.28,d=o.s*(1.15+hash(i,sx+5)*.7)+.3,x=o.x+Math.sin(a)*d,z=o.z+Math.cos(a)*d,s=.8+hash(sx+i,72)*.7,y=sandAt(x,z),q=LYING[Math.floor(hash(sx+i*.9,73)*5)];
      no.set(sandAt(x-.3,z)-sandAt(x+.3,z),.6,sandAt(x,z-.3)-sandAt(x,z+.3)).normalize();
      turn.setFromUnitVectors(UP,no).multiply(spin.setFromAxisAngle(UP,a*7));
      X.compose(at.set(x,y,z),turn,va0.set(s,s,s));
      add(q,o,X.clone(),STARRY[Math.floor(hash(sx+i*.3,74)*STARRY.length)],q.id)
    }
    // most rocks have a little family of sea urchins at their foot
    if(hash(sx,60)<.3)return;
    const many=coarse?2:2+Math.floor(hash(sx,61)*3.9),side=hash(sx,62)*6.28;
    for(let i=0;i<many;i++){
      const a=side+(i-many/2)*(.75/Math.max(1,o.s*.8))+hash(i,sx+3)*.25,d=o.s*(1.08+hash(sx+i,63)*.3)+.15,x=o.x+Math.sin(a)*d,z=o.z+Math.cos(a)*d,s=.75+hash(sx+i,64)*.7;
      X.compose(at.set(x,sandAt(x,z)-.02,z),spin.setFromAxisAngle(UP,a*5),va0.set(s,s,s));
      add(URCHIN,o,X.clone(),URCHIN.c[Math.floor(hash(sx+i*.3,65)*4)],'u')
    }
  });
  for(const{q,L}of cells.values()){
    const ims=[q.g,q.hi].filter(Boolean).map(g=>{
      const im=new T.InstancedMesh(g,q.mat,L.length);
      L.forEach((o,i)=>{im.setMatrixAt(i,o.m);im.setColorAt(i,o.c)});
      im.computeBoundingSphere();
      im.receiveShadow=true;
      scene.add(im);
      return im
    });
    if(ims[1]){
      ims[1].instanceMatrix=ims[0].instanceMatrix;
      ims[1].instanceColor=ims[0].instanceColor;
      ims[1].visible=false
    }
    decor.push({im:ims[0],L,see:q.see,hi:ims[1]||null})
  }
}
