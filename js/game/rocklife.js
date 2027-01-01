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
  const PEBBLES=[[.42,.2],[-.3,.36],[.1,-.4]];
  const stones=make(k=>{
    for(const[x,z,s,q]of[[0,0,.3,3],[.42,.2,.17,8],[-.3,.36,.13,12],[.1,-.4,.1,15]])
      k.add(CLIFFS.hew(1,q,[s*1.2,s*.75,s]),W,0,k.m(x,s*.25,z,0,q),CLIFFS.ROCK)
  });
  const{geoOf}=WILDS.kit,near=id=>coarse?null:geoOf(id+'+'),STARRY=['#ff9552','#f2675e','#ffb23c','#dc74bd','#9d90f2','#f5bd96']; // starfish and urchins are modelled in sands.js
  const KINDS=[
    // model, near model, material, how many on a rock of size 1, smallest rock, size from, to, how flat the spot must be, stands up, colours, seen from,
    // foot: how wide it stands, deep: how far it may sit in the rock (both for size 1)
    ...CORALS.map(([g,hi,c],i)=>({g,hi,mat:i==2?mFan:mRock,n:.42,min:2,a:.22,b:.62,flat:.35,up:.5,c,see:120,foot:.3,
      deep:i==3?.5:.28,wide:i==3&&1})), // the brain coral is a wide mound, so its rim has to be down on the rock too, not only its middle
    {g:barnacles,mat:mRock,n:4,min:1.2,a:.45,b:1,flat:-.35,up:0,foot:.3,deep:.05,c:[W,'#e9ddc8','#cfd6d4'],see:42},
    {g:fingers,mat:mRock,n:1.6,min:1.2,a:.8,b:1.9,flat:.1,up:.2,foot:.3,deep:.13,c:['#ff8a5c','#f7c948','#e06a9a','#9a86f0','#66d0b0'],see:60},
    {g:weed,mat:mFarm,n:3,min:1.2,a:.8,b:1.7,flat:.35,up:.4,foot:.2,deep:.15,c:['#7da04a','#5c8a45','#a08a3c','#8a4f58'],see:48}
  ];
  // starfish hold on to the rock, where it is flat enough for all their arms (SEABED.cling)
  const CLING=[{id:'sea5',n:1,min:1,a:.7,b:1.35},{id:'s_pad',n:.25,min:1.4,a:.8,b:1.3}];
  const URCHIN={g:geoOf('s_urchin'),hi:near('s_urchin'),mat:mRock,see:60,c:['#8f7bb8','#5f5a78','#c0506a','#4a4560']};
  const LYING=Object.fromEntries(['sea5','s_pad'].map(id=>[id,{id,g:geoOf(id),hi:near(id),mat:mRock,see:60}]));
  // from reef.js: spiny is its urchin, crude its old blob of a starfish, which is swapped for the good one here
  const{spiny,crude}=OLDLOW;
  const cells=new Map,rocks=decor.filter(d=>d.rock).flatMap(d=>d.L.map(o=>({o,g:d.im.geometry})));
  const at=new T.Vector3,no=new T.Vector3,on=new T.Vector3;
  const add=(q,host,m,colour,id)=>{
    const key=id+','+Math.floor(host.x/38)+','+Math.floor(host.z/38);
    let c=cells.get(key);
    if(!c)cells.set(key,c={q,L:[]});
    if(!q.id&&q!=URCHIN)SEABED.reef.add(m.elements[12],m.elements[13],m.elements[14],SEABED.foot(q.g)*.8*Math.hypot(m.elements[0],m.elements[1],m.elements[2]));
    c.L.push({host,m,x:m.elements[12],y:m.elements[13],z:m.elements[14],s:1,c:col(colour)})
  };
  // How far the rock bends away under something that is `f` wide and sits on corner v (both for a rock of size 1).
  // Corals are stiff: on an edge their rim would hang in the open water beside the rock.
  const FEEL=new Map;
  const bend=(g,v,f)=>{
    let q=FEEL.get(g);
    if(!q){
      const P=g.attributes.position,I=g.index,L=[],a=new T.Vector3;
      for(let i=0;i<P.count;i++)L.push([P.getX(i),P.getY(i),P.getZ(i)]);
      for(let i=0;i<(I?I.count:0);i+=3){
        a.set(0,0,0);
        for(let j=0;j<3;j++){
          const e=I.getX(i+j),n=I.getX(i+(j+1)%3);
          a.x+=P.getX(e)/3;a.y+=P.getY(e)/3;a.z+=P.getZ(e)/3;
          if(e<n)L.push([(P.getX(e)+P.getX(n))/2,(P.getY(e)+P.getY(n))/2,(P.getZ(e)+P.getZ(n))/2])
        }
        L.push([a.x,a.y,a.z])
      }
      FEEL.set(g,q={L,at:new Map})
    }
    let near=q.at.get(v);
    if(!near){
      const P=g.attributes.position,N=g.attributes.normal,x=P.getX(v),y=P.getY(v),z=P.getZ(v),a=N.getX(v),b=N.getY(v),c=N.getZ(v);
      near=[];
      for(const p of q.L){
        const X=p[0]-x,Y=p[1]-y,Z=p[2]-z,d=X*X+Y*Y+Z*Z;
        if(d<.5)near.push([Math.sqrt(d),-(X*a+Y*b+Z*c)])
      }
      near.sort((s,t)=>s[0]-t[0]);
      q.at.set(v,near)
    }
    let drop=0;
    for(const[d,h]of near){
      // the first point past the rim counts for as much of its way as the thing reaches
      drop=Math.max(drop,d>f?h*f/d:h);
      if(d>f)break
    }
    return drop
  };
  rocks.forEach(({o,g},r)=>{
    if(o.s<.8||r>400)return;
    const P=g.attributes.position,N=g.attributes.normal,size=Math.pow(o.s,1.35),cr=Math.cos(o.r),sr=Math.sin(o.r);
    const sx=o.x*.37+o.z*.11;
    KINDS.forEach((q,id)=>{
      if(o.s<q.min)return;
      const want=q.n*size*(coarse?.4:1);
      let left=Math.floor(want+hash(sx,id));
      for(let i=0;i<left*9&&left;i++){
        const v=Math.floor(hash(sx+i*1.3,id*3.1+i)*P.count);
        no.fromBufferAttribute(N,v);
        if(no.y<q.flat)continue;
        at.fromBufferAttribute(P,v).multiplyScalar(o.s);
        at.set(o.x+at.x*cr+at.z*sr,o.y-.15+at.y,o.z-at.x*sr+at.z*cr);
        if(at.y<H(at.x,at.z)+.12)continue;
        no.set(no.x*cr+no.z*sr,no.y,-no.x*sr+no.z*cr);
        on.copy(no);
        no.lerp(UP,q.up).normalize();
        turn.setFromUnitVectors(UP,no).multiply(spin.setFromAxisAngle(UP,hash(i,sx)*6.28));
        const t=hash(sx+i,id+9),s=q.a+(q.b-q.a)*t*t;
        // what the rock drops away under it, and what its own lean lifts off, is how deep it has to sit. Too deep: another spot
        const f=q.foot*s;
        let sink=bend(g,v,f/o.s)*o.s+f*Math.sqrt(Math.max(0,1-Math.pow(no.dot(on),2)));
        if(q.wide)sink=Math.max(sink,bend(g,v,q.wide*s/o.s)*o.s+q.wide*s*Math.sqrt(Math.max(0,1-Math.pow(no.dot(on),2)))-.05*s);
        if(sink>q.deep*s)continue;
        at.addScaledVector(on,-sink*.85);
        X.compose(at,turn,va0.set(s,s,s));
        add(q,o,X.clone(),q.c[Math.floor(hash(i+id,sx*2)*q.c.length)],id);
        left--
      }
    });
    // stones around the foot, half in the sand
    const n=coarse?2:Math.min(7,Math.round(2+o.s));
    for(let i=0;i<n;i++){
      const a=hash(sx,i+40)*6.28,d=o.s*(1.02+hash(i,sx)*.4),x=o.x+Math.sin(a)*d,z=o.z+Math.cos(a)*d,s=.5+hash(sx+i,7)*.9;
      const lie=CLIFFS.rest(H,x,z,a*3,s,PEBBLES);
      X.compose(at.set(x,lie.y-.03,z),lie.q,va0.set(s,s,s));
      add({g:stones,mat:mRock,see:70},o,X.clone(),'#'+o.c.getHexString(),'s')
    }
  });
  // starfish and sea urchins come last, so they know what is in their way
  for(const d of decor){
    const g=d.im.geometry,r=SEABED.foot(g);
    if(g==crude||g==spiny||d.L[0]?.host)continue;
    for(const o of d.L)SEABED.reef.add(o.x,o.y,o.z,o.s*(d.rock?1.3:r*.85),d.rock&&{o,g})
  }
  // the ones that lie about by themselves (scattered in reef.js) move to a free spot too
  const lost=(d,id,k)=>{
    d.L=d.L.filter((o,i)=>{
      o.m=SEABED.home({x:o.x,z:o.z,s:o.s*k,id,turn:o.r});
      return o.m
    });
    d.im.count=d.L.length;
    d.L.forEach((o,i)=>{
      d.im.setMatrixAt(i,o.m);
      d.im.setColorAt(i,o.c)
    })
  };
  for(const d of decor){
    const g=d.im.geometry;
    if(g==spiny)lost(d,'s_urchin',2.2);
  }
  const blobs=decor.findIndex(d=>d.im.geometry==crude);
  if(blobs>=0){
    const[d]=decor.splice(blobs,1);
    scene.remove(d.im);
    d.im.dispose();
    for(const o of d.L){
      const m=SEABED.home({x:o.x,z:o.z,s:o.s*.85,id:'sea5',turn:o.r});
      if(m)add(LYING.sea5,o,m,'#'+o.c.getHexString(),'sea5')
    }
  }
  rocks.forEach(({o,g},r)=>{
    if(o.s<.8||r>400)return;
    const size=Math.pow(o.s,1.35),sx=o.x*.37+o.z*.11;
    CLING.forEach((q,k)=>{
      if(o.s<q.min)return;
      const left=Math.floor(q.n*size*(coarse?.4:1)+hash(sx,k+6));
      for(let i=0;i<left;i++){
        const t=hash(sx+i,k+15),s=q.a+(q.b-q.a)*t*t;
        const m=SEABED.cling({o,g,s,id:q.id,turn:hash(i,sx)*6.28,f:n=>hash(sx+i*1.3+n*.71,k*3.1+n*1.7)});
        if(m)add(LYING[q.id],o,m,STARRY[Math.floor(hash(i+k,sx*2)*STARRY.length)],q.id)
      }
    });
    // and starfish on the sand around it
    for(let i=0;i<(coarse?1:3);i++){
      if(hash(sx+i*.7,70)<.3)continue;
      const a=hash(sx+i,71)*6.28,d=o.s*(1.15+hash(i,sx+5)*.7)+.3,s=.8+hash(sx+i,72)*.7,id=hash(sx+i*.9,73)<.75?'sea5':'s_pad';
      const m=SEABED.home({x:o.x+Math.sin(a)*d,z:o.z+Math.cos(a)*d,s,id,turn:a*7});
      if(m)add(LYING[id],o,m,STARRY[Math.floor(hash(sx+i*.3,74)*STARRY.length)],id)
    }
    // most rocks have a little family of sea urchins at their foot
    if(hash(sx,60)<.1)return;
    const many=coarse?2:3+Math.floor(hash(sx,61)*3.9),side=hash(sx,62)*6.28;
    for(let i=0;i<many;i++){
      const a=side+(i-many/2)*(.75/Math.max(1,o.s*.8))+hash(i,sx+3)*.25,d=o.s*(1.08+hash(sx+i,63)*.3)+.15,s=.75+hash(sx+i,64)*.7;
      const m=SEABED.home({x:o.x+Math.sin(a)*d,z:o.z+Math.cos(a)*d,s,id:'s_urchin',turn:a*5});
      if(m)add(URCHIN,o,m,URCHIN.c[Math.floor(hash(sx+i*.3,65)*4)],'u')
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
