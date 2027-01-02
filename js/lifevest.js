/* ---------- a life jacket, made to measure ----------
   LIFEVEST.make(geometry, bones, k) feels how far a body from people/ reaches, and puts a foam life jacket on it in the kit k, in the same place as
   the body stands in its file: y up from the soles, front to +z. bones: the names, in the order of skinIndex. Ada wears it (js/game/society.js).
   Tyler, Jan 2 2027: "maybe instead she gets swimwear and a life jacket". */
const LIFEVEST=(()=>{
const T=THREE,PI=Math.PI,S=Math.sin,C=Math.cos,mix=(a,b,t)=>a+(b-a)*t,cl=(v,a,b)=>v<a?a:v>b?b:v,ss=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const ORANGE='#e8602c',DARK='#20272b',SILVER='#dfe6e6';
const LOW=.995,ARM=1.225,NECK=1.33; // the hem, where the armholes begin, where it opens for the neck
// the farthest this body goes from a point in a direction, arms and head left out
function feel(g,bones){
  const p=g.attributes.position,si=g.attributes.skinIndex,sw=g.attributes.skinWeight,I=g.index.array,body=new Set(bones.map((n,i)=>/Spine|Pelvis|Clavicle|Thigh$/.test(n)?i:-1)),L=[];
  const mine=v=>{let b=0;for(let e=1;e<4;e++)if(sw.array[v*4+e]>sw.array[v*4+b])b=e;return body.has(si.array[v*4+b])};
  const at=v=>[p.getX(v),p.getY(v),p.getZ(v)];
  const own=g.groups[1];
  for(let i=own.start;i<own.start+own.count;i+=3){
    const t=[I[i],I[i+1],I[i+2]];
    if(t.every(mine))L.push(t.map(at))
  }
  const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],x3=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  return(o,d)=>{
    let far=0;
    for(const[a,b,c]of L){
      const e=sub(b,a),f=sub(c,a),h=x3(d,f),q=dot(e,h);
      if(Math.abs(q)<1e-9)continue;
      const s=sub(o,a),u=dot(s,h)/q,r=x3(s,e),v=dot(d,r)/q;
      if(u<0||v<0||u+v>1)continue;
      const t=dot(f,r)/q;
      if(t>far)far=t
    }
    return far
  }
}
// a padded panel: ray(u,v) gives [from, direction] and the cloth lies over what the ray finds. fat: how thick, rim: how round its edges are
function panel(k,hit,ray,nu,nv,fat,color,{base=.008,rim=.16,soft=3,kd=17,flip=1}={}){
  const P=[],N=nu+1,far=[];
  for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){
    const[o,d]=ray(i/nu,j/nv);
    P.push([o,d]);
    far.push(hit(o,d))
  }
  // no dents: a gap in the body takes after what is beside it, and foam lies flat
  for(let i=0;i<far.length;i++)if(!far[i])far[i]=far[i-1]||far[i+1]||.1;
  for(let n=0;n<soft;n++){
    const w=far.slice(),at=(i,j)=>w[cl(j,0,nv)*N+cl(i,0,nu)];
    for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++)far[j*N+i]=Math.max(w[j*N+i]*.35+(at(i-1,j)+at(i+1,j)+at(i,j-1)+at(i,j+1))*.1625,w[j*N+i]-.004)
  }
  const pos=[],ix=[],edge=t=>{const q=cl(Math.min(t,1-t)/rim,0,1);return Math.sqrt(1-(1-q)**2)};
  for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){
    const[o,d]=P[j*N+i],r=far[j*N+i]+base+fat*edge(i/nu)*edge(j/nv);
    pos.push(o[0]+d[0]*r,o[1]+d[1]*r,o[2]+d[2]*r)
  }
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*N+i,b=a+N;flip>0?ix.push(a,a+1,b,a+1,b+1,b):ix.push(a,b,a+1,a+1,b,b+1)}
  const g=new T.BufferGeometry;
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(pos.flatMap((_,i)=>i%3?[]:[pos[i]*3,pos[i+1]*3]),2));
  g.setIndex(ix);
  g.computeVertexNormals();
  k.add(g,color,0,null,kd)
}
function make(g,bones,k){
  const hit=feel(g,bones),z0=-.01,wide=y=>hit([0,y,z0],[1,0,0]);
  for(const s of[1,-1]){
    // front and back: straight out from the middle. Above the armholes they get narrow and lead over the shoulder
    for(const f of[1,-1]){
      const top=1.37,y=v=>mix(LOW,top,v),inner=v=>f>0?mix(.006,.052,ss(1.25,top,y(v))):mix(.002,.045,ss(1.33,top,y(v))),outer=v=>mix(Math.min(.142,.95*wide(y(v))),.126,ss(ARM-.03,ARM+.06,y(v)));
      panel(k,hit,(u,v)=>[[s*mix(inner(v),outer(v),u),y(v),z0],[0,0,f]],12,20,f>0?.06:.05,ORANGE,{flip:s*f,rim:.24,base:.012,soft:5})
    }
    // over the shoulder: the same strip goes on, round a point inside the chest
    panel(k,hit,(u,v)=>{const a=mix(-.35,PI+.35,v);return[[s*mix(.05,.124,u),1.335,z0],[0,S(a),C(a)]]},6,18,.03,ORANGE,{flip:s,base:.014,rim:.3});
    // the side, thin, so that an arm can hang beside it
    panel(k,hit,(u,v)=>{const a=mix(.72,PI-.72,u);return[[0,mix(LOW+.02,ARM-.035,v),z0],[s*S(a),0,C(a)]]},12,8,.018,DARK,{flip:s,base:.02,rim:.22})
  }
  // two belts round all of it, with a buckle in front, and the zip
  const ring=y=>Array.from({length:40},(_,i)=>{const a=i/40*PI*2,d=[S(a),0,C(a)],side=Math.abs(d[0]),r=hit([0,y,z0],d)+mix(.077,.046,ss(.55,.85,side));return new T.Vector3(d[0]*r,y,z0+d[2]*r)});
  for(const y of[1.065,1.17]){
    const q=ring(y),c=new T.CatmullRomCurve3(q,true),n=72,V=[],ix=[];
    for(let i=0;i<=n;i++){const p=c.getPoint(i/n%1);V.push(p.x,y-.013,p.z,p.x,y+.013,p.z)}
    for(let i=0;i<n;i++){const a=i*2;ix.push(a,a+2,a+1,a+1,a+2,a+3)}
    const b=new T.BufferGeometry;
    b.setAttribute('position',new T.Float32BufferAttribute(V,3));
    b.setAttribute('uv',new T.Float32BufferAttribute(new Array(V.length/3*2).fill(0).map((_,i)=>i*.01),2));
    b.setIndex(ix);
    b.computeVertexNormals();
    k.add(b,DARK,0,null,17);
    k.rb?k.rb(.05,.034,.014,.005,0,y,q[0].z+.004,DARK):k.bx(.05,.034,.014,0,y,q[0].z+.004,DARK)
  }
  const zip=[];
  for(let i=0;i<=8;i++){const y=mix(LOW+.01,1.27,i/8);zip.push([0,y,z0+hit([0,y,z0],[0,0,1])+.03])}
  k.pipe(zip,.006,DARK);
  // a bright strip on each side of the chest
  for(const s of[1,-1]){
    const y=1.275,x=s*.072,z=z0+hit([x,y,z0],[0,0,1])+.073;
    k.bx(.05,.024,.006,x,y,z,SILVER)
  }
}
return{make}})();
