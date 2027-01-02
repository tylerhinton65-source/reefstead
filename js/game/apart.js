/* ---------- Corals don't grow into each other ----------
   Tyler, Jan 1 2027: "can you make sure these plants dont grow together funky?" Corals come from many files that don't know of each
   other, and each used to check only its foot, or nothing. Here every model is turned into a cloud of points on its own surface, and
   the sea into boxes of 40 cm. The biggest take their boxes first. One that reaches into the boxes of another is made smaller, and is
   left out (`hid`) if it still doesn't fit.
   APART.sift(L) does that for a list of {g: model, m: matrix, s: size, cut(f)}. cut(f) makes it f times as big, cut(0) leaves it out.
   It runs once for the home reef, once for each square of the far sea when it is made, and once for each landmark. */
const APART=(()=>{
const BOX=.4,MAX=.045; // how much of one may stand in another's boxes
const clouds=new Map,v=new T.Vector3,A=new T.Vector3,B=new T.Vector3,C=new T.Vector3,M=new T.Matrix4,O=new T.Object3D,TRY=[1,.74];
// points spread over the surface, one for each little box of `w`
function cloud(g,s){
  // a big one needs more of them
  const lv=s<.55?0:s<1.1?1:s<1.9?2:3;
  let q=clouds.get(g);
  if(!q)clouds.set(g,q=[]);
  if(q[lv])return q[lv];
  const P=g.attributes.position,I=g.index,n=I?I.count:P.count,w=[.62,.34,.2,.13][lv],seen=new Set,out=[];
  let far=0;
  const put=p=>{
    const k=Math.round(p.x/w)+','+Math.round(p.y/w)+','+Math.round(p.z/w);
    if(seen.has(k))return;
    seen.add(k);
    out.push(p.x,p.y,p.z);
    far=Math.max(far,Math.hypot(p.x,p.z),p.y)
  };
  for(let i=0;i<n;i+=3){
    A.fromBufferAttribute(P,I?I.getX(i):i);
    B.fromBufferAttribute(P,I?I.getX(i+1):i+1).sub(A);
    C.fromBufferAttribute(P,I?I.getX(i+2):i+2).sub(A);
    const k=Math.min(12,Math.max(1,Math.ceil(Math.max(B.length(),C.length())/w)));
    for(let a=0;a<k;a++)for(let b=0;b<k-a;b++)put(v.copy(A).addScaledVector(B,(a+.33)/k).addScaledVector(C,(b+.33)/k))
  }
  return q[lv]={p:new Float32Array(out),far}
}
const reach=(g,s)=>cloud(g,s).far*s;
const keys=[],key=(x,y,z)=>((Math.floor(x/BOX)+8192)*16384+Math.floor(z/BOX)+8192)*1024+Math.floor(y/BOX)+900;
// a tall kelp comes up through nothing: its stem is always there first
const stem=(to,o)=>{
  for(let y=.3;y<6*o.s;y+=BOX*.9)to.add(key(o.x,o.y+y,o.z))
};
function sift(L,taken=new Set,first,stems){ // first: boxes that were taken before, stems: those with kelp in them
  const n={all:L.length,small:0,out:0};
  for(const o of L)o.far=reach(o.g,o.s);
  L.sort((a,b)=>b.far-a.far);
  for(const o of L){
    let done=false;
    for(const f of TRY){
      const{p}=cloud(o.g,o.s*f);
      M.copy(o.m);
      const e=M.elements;
      for(const i of[0,1,2,4,5,6,8,9,10])e[i]*=f;
      let hit=0;
      keys.length=0;
      for(let i=0;i<p.length;i+=3){
        v.set(p[i],p[i+1],p[i+2]).applyMatrix4(M);
        const k=key(v.x,v.y,v.z);
        keys.push(k);
        if(taken.has(k)||first&&first.has(k))hit++;
        if(stems&&stems.has(k))hit+=1e6
      }
      if(hit>1&&hit>keys.length*MAX)continue;
      for(const k of keys)taken.add(k);
      if(f<1){o.cut(f);n.small++}
      done=true;
      break
    }
    if(!done){o.cut(0);n.out++}
  }
  return n
}
const mat=o=>{
  O.position.set(o.x,o.y,o.z);
  if(o.q)O.quaternion.copy(o.q);
  else O.rotation.set(o.rx||0,o.r||0,o.rz||0);
  O.scale.setScalar(o.s);
  O.updateMatrix();
  O.rotation.set(0,0,0);
  return O.matrix.clone()
};
const cutter=o=>f=>{
  if(!f){o.hid=2;return} // 1 is a coral that a stone stood in (stones.js)
  if(o.m)o.m.scale(v.setScalar(f));
  else o.s*=f
};
/* ---- the home reef ---- */
const home={},reef=new Set,weeds=new Set;
{
  // grass, weed, kelp, urchins and starfish may stand close
  const t=performance.now(),L=[],rose=CORALKIT.rose.g;
  for(const d of decor){
    const g=d.im.geometry,m=d.im.material;
    if(m==mKelp)for(const o of d.L)if(!o.hid&&!o.m)stem(weeds,o);
    if(d.rock||d.ore||m==mKelp||m==mFarm&&g!=rose)continue;
    for(const o of d.L){
      if(o.hid)continue;
      const s=o.m?Math.hypot(o.m.elements[0],o.m.elements[1],o.m.elements[2]):o.s;
      if(reach(g,s)>.42)L.push({g,s,m:o.m||mat(o),cut:cutter(o)})
    }
  }
  Object.assign(home,sift(L,reef,null,weeds));
  // no grass comes up through the corals on the big rocks (Tyler, Jan 2 2027)
  const beds=new Map,size=o=>Math.hypot(o.m.elements[0],o.m.elements[1],o.m.elements[2]),at=(x,z)=>Math.floor(x/3)+','+Math.floor(z/3);
  for(const{im,L}of decor)if(im.material!=mFarm||im.geometry==rose)for(const o of L){
    if(!o.host||o.hid)continue;
    const r=CRAG.spread(im.geometry)*size(o);
    for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){
      const k=at(o.x+i*3,o.z+j*3);
      (beds.get(k)||beds.set(k,[]).get(k)).push([o.x,o.y,o.z,r])
    }
  }
  for(const{im,L}of decor)if(im.geometry==CRAG.tuft)for(const o of L){
    if(!o.hid&&beds.get(at(o.x,o.z))?.some(q=>Math.hypot(q[0]-o.x,q[1]-o.y,q[2]-o.z)<q[3]+.12))o.hid=3
  }
  home.ms=performance.now()-t
}
/* ---- the far sea ---- */
const KIND=/^(c_(?!spire|arch)\w+|table|stag|fanc|anem|frill|glowg|tubes|barrel|whip|cups|shelf|crag_g[0-2]|crag_moss[12])$/;
const was=WILDS.dress,last={};
WILDS.dress=c=>{
  was(c);
  const t=performance.now(),L=[],done=new Set,near=Math.hypot(c.x,c.z)<220,stems=new Set(near?weeds:[]);
  for(const{im,a,kd}of[...c.big,...c.small]){
    if(kd=='gkelp')for(const o of a)stem(stems,o);
    if(!KIND.test(kd)||done.has(a))continue;
    done.add(a);
    for(const o of a)if(!o.hid)L.push({g:im.geometry,s:o.s,m:mat(o),cut:cutter(o),a})
  }
  if(!L.length)return;
  const n=sift(L,new Set,near?reef:null,stems);
  if(n.small+n.out)for(const q of[...c.big,...c.small])if(done.has(q.a))WILDS.kit.place(q);
  n.ms=performance.now()-t;
  last[c.i+','+c.j]=n
};
return{sift,cloud,home,last}
})();
