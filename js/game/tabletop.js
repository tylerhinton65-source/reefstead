/* ---------- Small things on tables, shelves and window sills ----------
   One global: TABLETOP. The things themselves are in js/trinkets.js (ITEMS with `small`).
   While you hold one, aim() follows your eye to the first flat top it meets: furniture, a wall shelf, a sill, or the floor. It stands exactly there.
   A thing on a table is an ordinary item in the save, only with a height of its own. Which furniture it stands on is worked out when it matters:
   riders(q) are the things on or in q. They come along when q moves, and come back to you when it is taken apart.
   They are `flat` as well, so nobody walks around them and no furniture is refused because of them. */
const TABLETOP=(()=>{
const REACH=3.6,SHOWN=16;                          // how far you can put something down, and from how far it is drawn
const ray=new T.Raycaster,o=new T.Vector3,n=new T.Vector3,DOWN=new T.Vector3(0,-1,0),UP=new T.Vector3(0,1,0),nm=new T.Matrix3;
const small=q=>!!ITEMS[q.t].small;
// the solid shapes of a piece: no glass, no glow, no leaves
const solid=g=>g.children.filter(m=>m.isMesh&&m.geometry.attributes.mk&&m.geometry.index);
const holds=q=>{const d=ITEMS[q.t];return!q.link&&!d.lift&&!d.flat&&!d.small&&!q.out&&!d.grow};
// what this ray meets first on these pieces
function meet(L,from,dir,far){
  ray.set(from,dir);
  ray.near=0;
  ray.far=far;
  const H=ray.intersectObjects(L.flatMap(q=>solid(q.g)),false);
  return H[0]||null
}
const upOf=h=>{nm.getNormalMatrix(h.object.matrixWorld);return n.copy(h.face.normal).applyMatrix3(nm).normalize().y};

/* ---- the sills of a room ---- a room is big, so its flat tops are picked out once: [ax,ay,az, bx,.. , cx,..] in the room's own space */
const TOPS=new WeakMap;
function tops(m){
  let L=TOPS.get(m.B);
  if(L)return L;
  L=[];
  for(const g of[m.B.a,m.B.b])if(g){
    const p=g.attributes.position.array,k=g.attributes.mk.array,N=g.attributes.normal.array,x=g.index.array;
    for(let i=0;i<x.length;i+=3){
      const a=x[i]*3,b=x[i+1]*3,c=x[i+2]*3,y=p[a+1];
      if(k[a+2]>=0||k[a]>=.5||y<.25||y>1.9||N[a+1]<.95||N[b+1]<.95||N[c+1]<.95)continue;
      // slivers are the rounded edges of things
      if(Math.abs((p[b]-p[a])*(p[c+2]-p[a+2])-(p[c]-p[a])*(p[b+2]-p[a+2]))<.004)continue;
      L.push([p[a],y,p[a+2],p[b],p[b+1],p[b+2],p[c],p[c+1],p[c+2]])
    }
  }
  TOPS.set(m.B,L);
  return L
}
const inside=(t,x,z)=>{
  const s=(ax,az,bx,bz)=>(bx-ax)*(z-az)-(bz-az)*(x-ax),a=s(t[0],t[2],t[3],t[5]),b=s(t[3],t[5],t[6],t[8]),c=s(t[6],t[8],t[0],t[2]);
  return a>=0&&b>=0&&c>=0||a<=0&&b<=0&&c<=0
};
function sill(m,p,far){
  if(fw.y>-.03)return null;
  const g=m.g.position;
  let best=null,at=far;
  for(const t of tops(m)){
    const d=(p.y-g.y-t[1])/-fw.y;
    if(d<.2||d>at||!inside(t,p.x+fw.x*d-g.x,p.z+fw.z*d-g.z))continue;
    at=d;
    best={x:p.x+fw.x*d,y:g.y+t[1],z:p.z+fw.z*d,d}
  }
  return best
}

/* ---- where it goes ---- */
function aim(b,I){
  const p=cam.position,no=m=>{b.g.visible=false;return m};
  if(!D.dry)return no('This goes inside a room');
  const c=cellAt(p.x,D.feet+.3,p.z);
  if(!c)return no('This goes inside a room');
  const near=base.it.filter(q=>q!=b.from&&holds(q)&&Math.hypot(q.x-p.x,q.z-p.z)<REACH+Math.hypot(ITEMS[q.t].w||1,ITEMS[q.t].d||1)/2&&Math.abs(q.y-p.y)<3);
  const hit=meet(near,p,fw,REACH),m=MONO.whole(c.m);
  let at=null,on=null;
  if(hit&&upOf(hit)>.8){at={x:hit.point.x,y:hit.point.y,z:hit.point.z,d:hit.distance};on=hit.object}
  else if(hit){
    // you look at the front of a shelf, or up at one above your eye: it goes on top of that shelf
    const k=.1/(Math.hypot(fw.x,fw.z)||1),h=meet(near,o.set(hit.point.x+fw.x*k,hit.point.y+.13,hit.point.z+fw.z*k),DOWN,.2);
    if(h&&upOf(h)>.8){at={x:h.point.x,y:h.point.y,z:h.point.z,d:hit.distance};on=h.object}
  }
  const s=!ROUND.soft(m)||m.B?sill(c.m,p,hit?hit.distance:REACH):null;
  if(s&&(!at||s.d<at.d)){at=s;on=null}
  if(!at){
    const d=fw.y<-.05?(p.y-D.feet)/-fw.y:99;
    if(hit&&hit.distance<d||d>REACH)return no('Aim at a table, a shelf, a sill or the floor, from close by');
    at={x:p.x+fw.x*d,y:D.feet,z:p.z+fw.z*d,d,floor:1};
    const w=cellAt(at.x,D.feet+.3,at.z);
    if(!w||RAMP(w.m.t))return no('The floor slopes here');
    at.y=w.m.y0+w.m.l*LV
  }
  b.a=Math.atan2(p.x-at.x,p.z-at.z)+b.r*PI/4;
  Object.assign(b,{x:at.x,y:at.y,z:at.z});
  b.g.position.set(b.x,b.y,b.z);
  b.g.rotation.y=b.a;
  if(at.floor&&!canStand(b.x,b.z,b.y))return'Something is in the way';
  const r=Math.min(I.w,I.d)/2;
  if(on){
    // most of it has to stand on something, and it has to fit under the next shelf
    let k=0;
    for(let i=0;i<4;i++){const a=b.a+i*PI/2,q=(i%2?I.w:I.d)*.36;if(meet(near,o.set(b.x+Math.sin(a)*q,b.y+.04,b.z+Math.cos(a)*q),DOWN,.07))k++}
    if(k<3)return'Too close to the edge';
    const top=meet(near,o.set(b.x,b.y+.01,b.z),UP,I.h*.92);
    if(top)return top.distance<.14?'Something stands there':'It is too tall for this spot'
  }
  for(const q of base.it){
    if(q==b.from||!small(q)||Math.abs(q.y-b.y)>.25)continue;
    if(Math.hypot(q.x-b.x,q.z-b.z)<(r+Math.min(ITEMS[q.t].w,ITEMS[q.t].d)/2)*.86)return'Something stands there'
  }
  return''
}

/* ---- what stands on a piece ---- */
function riders(q){
  if(!q||!holds(q))return[];
  const d=ITEMS[q.t],c=Math.cos(q.r),s=Math.sin(q.r),X=(d.brim||(d.w||1)/2)+.06,Z=(d.brim||(d.d||1)/2)+.06,lo=d.wall?-(d.h||.6)/2-.1:.03,hi=d.wall?(d.h||.6)/2+.5:(d.h||1)+.3;
  return base.it.filter(o=>{
    if(!small(o)||o.y-q.y<lo||o.y-q.y>hi)return false;
    const x=o.x-q.x,z=o.z-q.z,u=x*c-z*s,v=x*s+z*c;
    if(d.wall)return Math.abs(u)<X&&v>-.1&&v<Z*2;
    return d.arc?d.arc(u,v,.06):Math.abs(u)<X&&Math.abs(v)<Z
  }).filter(o=>!base.it.some(p=>p!=q&&holds(p)&&!ITEMS[p.t].wall&&p.y>q.y+.3&&p.y<o.y&&inRect(p,o.x,o.z)))
}
// q stood where `was` says, and stands somewhere else now
function follow(L,was,q){
  const a=q.r-was.r,c=Math.cos(a),s=Math.sin(a);
  for(const o of L){
    const x=o.x-was.x,z=o.z-was.z;
    o.x=q.x+x*c+z*s;
    o.z=q.z-x*s+z*c;
    o.y+=q.y-was.y;
    o.r+=a;
    o.g.position.set(o.x,o.y,o.z);
    o.g.rotation.y=o.r
  }
  if(L.length)FARAWAY.stale()
}
// you look at a table, but mean what stands on it: {it,t}, or nothing
function over(q,t){
  let best=null,k=.02;
  const p=cam.position;
  for(const e of base.it){
    if(!small(e)||q&&(Math.abs(e.x-q.x)>4||Math.abs(e.z-q.z)>4))continue;
    const I=ITEMS[e.t],h=I.h/2,x=e.x-p.x,y=e.y+h-p.y,z=e.z-p.z,d=x*fw.x+y*fw.y+z*fw.z;
    if(d<.1||d>t+.5)continue;
    const away=Math.hypot(x-fw.x*d,y-fw.y*d,z-fw.z*d)-Math.max(h,Math.min(I.w,I.d)/2);
    if(away<k){k=away;best={it:e,t:d}}
  }
  return best
}
return{aim,riders,follow,over,small,SHOWN}
})();
