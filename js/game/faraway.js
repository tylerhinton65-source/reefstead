/* ---------- Furniture seen from far off ----------
   A furnished tower holds hundreds of things, far too many to draw one by one when you look at the whole city. So every room and floor
   also has one single shape with all its furniture in it, made of far fewer triangles, which takes over once you are a little way off.
   `thin` makes the light version of a piece by itself: corners that lie close together become one. New furniture needs nothing extra.
   FARAWAY.stale() after anything indoors came, went or moved. baseStep asks FARAWAY.away(item). */
const FARAWAY=(()=>{
const CELL=.115,       // corners closer together than this become one
  NEAR=30,             // the real things are drawn up to here, measured from the edge of the room
  ELSE=13,HOME=8,      // sooner on a floor you are not on, and soonest where walls hide most of it: inner walls, or solid outer ones while you swim
  SEEN=coarse?90:230;  // and the light version up to here
const GROWN=.055;       // leaves are small, so plants keep more
const light={};
let old=true,wait=0,L=[],queue=[];
/* cell: how close corners must be to become one. tall: the same for up and down, less where a floor and the ceiling under it must stay apart. It stops now and then, so that a big shape can be made a little at a time */
function* thinning(g,cell,tall=cell){
  const P=g.attributes.position.array,N=g.attributes.normal.array,C=g.attributes.color.array,M=g.attributes.mk.array,U=g.attributes.uv.array,
    I=g.index?g.index.array:null,n=I?I.length:P.length/3,spot=new Map,at=new Int32Array(P.length/3),sum=[];
  for(let v=0;v<at.length;v++){
    if(v%3000==2999)yield;
    const k=Math.round(P[v*3]/cell)+','+Math.round(P[v*3+1]/tall)+','+Math.round(P[v*3+2]/cell);
    let s=spot.get(k);
    if(s==null){spot.set(k,s=sum.length);sum.push([0,0,0,0])}
    const q=sum[s];
    q[0]+=P[v*3];
    q[1]+=P[v*3+1];
    q[2]+=P[v*3+2];
    q[3]++;
    at[v]=s
  }
  const o={p:[],n:[],c:[],m:[],u:[],i:[]},have=new Set,made=new Map;
  const corner=v=>{
    // one corner for each color and rough direction, so edges stay crisp
    const k=at[v]+'|'+Math.round(C[v*3]*9)+','+Math.round(C[v*3+1]*9)+','+Math.round(C[v*3+2]*9)+'|'+Math.round(N[v*3])+Math.round(N[v*3+1])+Math.round(N[v*3+2]);
    let i=made.get(k);
    if(i!=null)return i;
    made.set(k,i=o.p.length/3);
    const q=sum[at[v]];
    o.p.push(q[0]/q[3],q[1]/q[3],q[2]/q[3]);
    o.n.push(N[v*3],N[v*3+1],N[v*3+2]);
    o.c.push(C[v*3],C[v*3+1],C[v*3+2]);
    o.m.push(M[v*3],M[v*3+1],M[v*3+2]);
    o.u.push(U[v*2],U[v*2+1]);
    return i
  };
  for(let t=0;t<n;t+=3){
    if(t%9000==8997)yield;
    const a=I?I[t]:t,b=I?I[t+1]:t+1,c=I?I[t+2]:t+2,A=at[a],B=at[b],D=at[c];
    if(A==B||B==D||A==D)continue;
    // where a floor and a ceiling do end up in one place, both stay: each is only seen from its own side
    const k=tall==cell?[A,B,D].sort((x,y)=>x-y).join():A<B&&A<D?A+','+B+','+D:B<D?B+','+D+','+A:D+','+A+','+B;
    if(have.has(k))continue;
    have.add(k);
    o.i.push(corner(a),corner(b),corner(c))
  }
  return o
}
function thin(g,cell=CELL){
  const w=thinning(g,cell);
  let s=w.next();
  while(!s.done)s=w.next();
  return s.value
}
function shape(o){
  const g=new T.BufferGeometry;
  for(const[n,a,k]of[['position',o.p,3],['normal',o.n,3],['color',o.c,3],['mk',o.m,3],['uv',o.u,2]])g.setAttribute(n,new T.Float32BufferAttribute(a,k));
  g.setIndex(o.i);
  return g
}
const lightOf=t=>{
  if(light[t])return light[t];
  const B=itemB(t);
  return light[t]=[thin(B.a),...(B.pl?[thin(B.pl,CELL*1.3)]:[])]
};
// what grows in a plot shows through the glass as well. Each shape once, then moved to where the plant stands
const leaves=new WeakMap;
const thinB=B=>{
  if(!leaves.has(B))leaves.set(B,[B.a,B.b].filter(Boolean).map(g=>thin(g,GROWN)));
  return leaves.get(B)
};
const grownOf=q=>FARMING.parts(q).flatMap(p=>thinB(p.B).map(k=>p.x||p.y||p.z?{...k,p:k.p.map((v,i)=>v+(i%3?i%3>1?p.z:p.y:p.x))}:k));
// all the furniture of one room as one shape
function join(e){
  const o={p:[],n:[],c:[],m:[],u:[],i:[]};
  for(const q of e.items){
    const s=Math.sin(q.r),c=Math.cos(q.r);
    for(const k of q.crop?[...lightOf(q.t),...grownOf(q)]:lightOf(q.t)){
      const v0=o.p.length/3;
      for(let i=0;i<k.p.length;i+=3){
        const x=k.p[i],z=k.p[i+2],a=k.n[i],b=k.n[i+2];
        o.p.push(q.x+x*c+z*s-e.x,q.y+k.p[i+1]-e.y,q.z-x*s+z*c-e.z);
        o.n.push(a*c+b*s,k.n[i+1],-a*s+b*c)
      }
      for(const v of k.c)o.c.push(v);
      for(const v of k.m)o.m.push(v);
      for(const v of k.u)o.u.push(v);
      for(const v of k.i)o.i.push(v0+v)
    }
  }
  const m=new T.Mesh(shape(o),mHull);
  m.position.set(e.x,e.y,e.z);
  m.visible=false;
  scene.add(m);
  return m
}
// a shape nobody uses any more, and its plainer version
function drop(g){
  if(job&&job.full==g)job=null;
  g.dispose()
}
function sort(){
  const by=new Map;
  for(const q of base.it){
    q.room=null;
    if(q.out||q.link||ITEMS[q.t].seen||ITEMS[q.t].wall||ITEMS[q.t].small)continue;
    const c=cellAt(q.x,q.y+.5,q.z),m=c&&c.m;
    if(!m||HALL(m.t))continue;
    let e=by.get(m);
    if(!e){
      const[w,d]=dims(m.t,m.r);
      by.set(m,e={m,items:[],x:(m.i+(w-1)/2)*CE,y:m.y0+m.l*LV,z:(m.k+(d-1)/2)*CE,r:Math.max(w,d)*CE/2,sig:'',far:false})
    }
    e.items.push(q);
    e.sig+=q.t+q.x.toFixed(2)+q.z.toFixed(2)+q.y.toFixed(2)+q.r.toFixed(2)+(q.crop?FARMING.sign(q):'');
    q.room=e
  }
  // rooms where nothing changed keep their shape
  const was=new Map(L.map(e=>[e.m,e]));
  L=[...by.values()];
  for(const e of L){
    const o=was.get(e.m);
    if(o&&o.sig==e.sig&&o.mesh){e.mesh=o.mesh;e.full=o.full;e.far=o.far;o.mesh=null}
  }
  for(const o of was.values())if(o.mesh){scene.remove(o.mesh);drop(o.full)}
  old=false
}
/* ---- the light versions of whole buildings, in two steps: `t` from AFAR on and the even plainer `u` far off. Also for mines and other
   things in city.b, the boat, and the joined furniture above. Everything is looked up by its shape, so a shape shared by many
   pieces is only made once. ---- */
const RICH=9000,SHELL=.1,AFAR=34, // triangles that make it worth it, how close corners join, and from how far it shows
  RICH2=1800,BLUR=.24,HAZE=88;    // the same for the plainest version, seen through a lot of water
const LITE=new WeakMap;           // full shape: {t,u}, false where it is not worth it
const PARTS=['position','normal','color','mk','uv'];
let job=null;
const count=g=>(g.index?g.index.count:g.attributes.position.count)/3;
function lite(m,full,far,less,rich){
  const n=count(full);
  if(n<RICH2)return;
  let q=LITE.get(full);
  // a shape without all five kinds of numbers (a plain three.js one) stays as it is
  if(!q){
    LITE.set(full,q=PARTS.every(a=>full.attributes[a])?{}:{t:false,u:false});
    // its light versions go with it, or they would stay in the card's memory each time a building changes
    const own=q;
    full.addEventListener('dispose',()=>{for(const k of['t','u'])if(own[k])own[k].dispose()})
  }
  // a slower card changes over sooner
  const u=far>HAZE*Math.max(less,level>2?.6:.85),t=n>=rich*(level>2?.2:level>1?.6:1)&&far>AFAR*less;
  if(!job){
    if(u&&q.u===undefined)job={q,k:'u',full,w:thinning(full,BLUR,.09)};
    else if(t&&q.t===undefined)job={q,k:'t',full,w:thinning(full,SHELL)}
  }
  const g=u&&q.u||t&&q.t||full;
  if(m.geometry!=g)m.geometry=g
}
function shells(p,less){
  for(const m of base.m){
    const a=m.g&&m.g.children[0];
    if(!m.B||!a)continue;
    const[w,d]=dims(m.t,m.r);
    lite(a,m.B.a,p.distanceTo(m.g.position)-Math.max(w,d)*CE/2,less,RICH)
  }
  const more=(g,far)=>{
    for(const a of g.children)if(a.isMesh&&(a.userData.full||a.material==mHull&&!a.userData.fine))lite(a,a.userData.full||=a.geometry,far,less,RICH)
  };
  for(const b of city.b)more(b.g,p.distanceTo(b.g.position)-TYPES[b.t].r);
  for(const q of base.it)if(ITEMS[q.t].big)more(q.g,p.distanceTo(q.g.position)-ITEMS[q.t].w/2);
  // the boat stands alone in the open, where thin rails show for longer
  if(SHIP.b)more(SHIP.model,(p.distanceTo(SHIP.model.position)-12)/(level>1?1:1.7));
  if(VISIT.b)more(VISIT.b.g,(p.distanceTo(VISIT.b.g.position)-14)/(level>1?1:1.7))
}
function work(){
  const t0=performance.now();
  while(performance.now()-t0<budget(2)){
    // done with it either way, or one bad shape would stop the game in every frame from then on
    const now=job;
    job=null;
    let s;
    try{s=now.w.next()}catch(e){
      now.q[now.k]=false;
      console.error(e);
      return
    }
    if(!s.done){
      job=now;
      continue
    }
    now.q[now.k]=s.value.i.length<count(now.full)*2.4&&shape(s.value); // only when it saves a fifth or more
    wait=0; // and straight on with the next one
    return
  }
}
function step(dt){
  if(job)work();
  if((wait-=dt)>0)return;
  wait=.15;
  const p=cam.position,less=closer();
  let made=0;
  shells(p,less);
  // with a piece in hand the list stays as it was: plain rooms still turn real as you come closer, but none turns plain or is made
  const held=!!bp;
  if(old&&!held)sort();
  for(const e of L){
    const d=Math.hypot(p.x-e.x,p.y-e.y,p.z-e.z)-e.r,here=Math.abs(p.y-e.y-1.5)<2.6,
      shut=/tall|port/.test(e.m.glass)&&!D.dry,near=shut||e.m.plan&&!here?HOME:here&&!e.m.plan?NEAR:ELSE,far=d>(coarse?Math.min(16,near):near)*less&&(!held||e.far);
    // one new shape at a time, and the real furniture stays until it is there
    if(far&&!held&&!e.mesh&&d<SEEN*less&&!made++){e.mesh=join(e);e.full=e.mesh.geometry}
    e.far=far&&(!!e.mesh||d>(coarse?28:48)*less);
    if(e.mesh){
      e.mesh.visible=e.far&&d<SEEN*less;
      if(e.mesh.visible)lite(e.mesh,e.full,d,less,1e9);
      e.mesh.material=POWER.on(e.m)?mHull:POWER.dark
    }
  }
}
// a copy of something that may be showing its light version just now, to be looked at from close by: the copy always gets the real shapes
function copy(g){
  const now=[];
  g.traverse(o=>{
    const f=o.userData.full;
    if(!f)return;
    now.push([o,f,o.geometry]);
    o.geometry=f;
    delete o.userData.full
  });
  const c=g.clone(true);
  c.traverse(o=>{if(o.userData.fine)o.visible=true}); // small parts may be switched off just now: the wheel was missing at sea (Tyler, Dec 31 2026)
  for(const[o,f,was]of now){
    o.geometry=was;
    o.userData.full=f
  }
  return c
}
return{step,copy,stale:()=>{old=true},away:q=>!!q.room&&q.room.far,thin,thinning,shape,lite,drop,get busy(){return !!job},get L(){return L}}
})();
