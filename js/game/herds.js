/* ---------- Far plants of the home reef, drawn together ----------
   One global: HERDS. The reef is split into squares of 38 m (`scatter` in reef.js), one drawing for each kind of plant in each square. That is
   good up close, where every square looks different, but far off it was a quarter of all the drawings in the finished city. So from FAR on, the
   squares of one kind are joined four by four. The squares stay the only truth: a herd copies their places, and again when one of them changes.
   main.js calls take() for each square right after CLOSEBY.show, then step(). */
const HERDS=(()=>{
const FAR=52,WIDE=76;
const all=new Map;
let known=0;
// which herd each square belongs to
function sort(){
  for(;known<decor.length;known++){
    const d=decor[known],c=d.im.boundingSphere.center,g=d.full||d.im.geometry,m=d.im.material;
    const k=[g.id,m.id,!!d.im.instanceColor,d.im.castShadow,Math.floor(c.x/WIDE),Math.floor(c.z/WIDE)].join();
    let h=all.get(k);
    if(!h)all.set(k,h={most:0,now:[],had:[],mesh:null});
    h.most+=d.L.length;
    d.herd=h
  }
}
function take(d,q,seen){
  if(!seen||q<FAR||!d.im.visible)return;
  if(!d.herd)sort();
  d.herd?.now.push(d)
}
const same=h=>h.mesh&&h.now.length==h.had.length&&h.now.every((d,i)=>h.had[i].d==d&&h.had[i].v==d.im.instanceMatrix.version);
function fill(h){
  const im=h.now[0].im;
  let m=h.mesh,n=0;
  if(!m||m.instanceMatrix.count<h.most){
    if(m){scene.remove(m);m.dispose()}
    m=h.mesh=new T.InstancedMesh(im.geometry,im.material,h.most);
    if(im.instanceColor)m.instanceColor=new T.InstancedBufferAttribute(new Float32Array(h.most*3),3);
    m.boundingSphere=new T.Sphere;
    m.receiveShadow=im.receiveShadow;
    m.castShadow=im.castShadow;
    m.matrixAutoUpdate=false;
    scene.add(m)
  }
  m.boundingSphere.makeEmpty();
  for(const{im}of h.now){
    const A=im.instanceMatrix.array,C=im.instanceColor&&im.instanceColor.array;
    for(let i=0;i<im.count;i++){
      const j=i*16;
      if(!A[j+4]&&!A[j+5]&&!A[j+6])continue; // built over
      m.instanceMatrix.array.set(A.subarray(j,j+16),n*16);
      if(C)m.instanceColor.array.set(C.subarray(i*3,i*3+3),n*3);
      n++
    }
    m.boundingSphere.union(im.boundingSphere)
  }
  m.count=n;
  m.instanceMatrix.needsUpdate=true;
  if(m.instanceColor)m.instanceColor.needsUpdate=true;
  h.had=h.now.map(d=>({d,v:d.im.instanceMatrix.version}))
}
function step(){
  for(const h of all.values()){
    const g=h.now.length>1&&h.now[0].im.geometry;
    if(g&&h.now.every(d=>d.im.geometry==g)){
      if(!same(h))fill(h);
      h.mesh.geometry=g;
      h.mesh.visible=h.mesh.count>0;
      for(const d of h.now)d.im.visible=false
    }else if(h.mesh)h.mesh.visible=false;
    h.now.length=0
  }
}
return{take,step,all}
})();
