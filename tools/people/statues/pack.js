// 3. the numbers, as small as they go
(()=>{
// how light each corner is on the painted picture, so a tie, hair and eyes still show in one metal
const pic=(tex)=>{const c=document.createElement('canvas'),i=tex.image;c.width=i.width;c.height=i.height;const x=c.getContext('2d');x.drawImage(i,0,0);const d=x.getImageData(0,0,c.width,c.height).data;return(u,v)=>{const X=Math.min(c.width-1,Math.max(0,u*c.width|0)),Y=Math.min(c.height-1,Math.max(0,(tex.flipY?1-v:v)*c.height|0)),q=(Y*c.width+X)*4;return(d[q]*.3+d[q+1]*.59+d[q+2]*.11)/255}};
const r=JR.body,g=r.geometry,U=g.attributes.uv,sh=new Array(U.count).fill(.5);
for(const q of g.groups.slice(0,2)){const f=pic(r.material[q.materialIndex].map);for(let i=q.start;i<q.start+q.count;i++){const v=g.index.array[i];sh[v]=f(U.getX(v),U.getY(v))}}
BAKED.jerry.s=sh;
const pack=o=>{ // only the corners in use, then: 3 numbers of 16 bits for each place, 3 of 8 for each way it faces, 1 for its shade, and the triangles
  const m=new Map,I=o.i.map(v=>{let n=m.get(v);if(n==null)m.set(v,n=m.size);return n}),K=[...m.keys()],n=K.length,a=new Uint8Array(Math.ceil((n*10+I.length*2)/4)*4),d=new DataView(a.buffer);
  K.forEach((v,j)=>{for(let e=0;e<3;e++){d.setInt16(j*6+e*2,Math.round(o.p[v*3+e]*8192),true);d.setInt8(n*6+j*3+e,Math.round(o.n[v*3+e]*127))}d.setUint8(n*9+j,Math.round((o.s?o.s[v]:1)*255))});
  const at=n*10;I.forEach((v,j)=>d.setUint16(at+j*2,v,true));
  let s='';for(const b of a)s+=String.fromCharCode(b);return[n,I.length,btoa(s)]};
return{jerry:[...pack(BAKED.jerry),{mug:BAKED.jerry.mug,mug2:BAKED.jerry.mug2,pile:BAKED.jerry.pile}],diver:[...pack(BAKED.diver),{hand:BAKED.diver.hand}],visor:[...pack(BAKED.visor),{}]}
})()
