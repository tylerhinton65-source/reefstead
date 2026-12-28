/* The coast behind the boat dealer's dock (js/marina.js): a real beach with dunes, green hills with woods on them, a rocky point,
   a few houses among the trees, and shallow water in front (Tyler, Dec 28 2026: "too distinct from the rest of the game").
   +z is inland, the water lies at SEA. edge(x) is where the beach meets the water; js/surface.js works out the same line for the
   pale shallows and the foam, so change both. ground(x,z) is how high the land is. land(k) is the land and what stands still on it.
   woods(material) gives everything there is a lot of, and thin(level) draws less of it on Medium and Low. Load after cliffs.js. One global: COAST. */
const COAST=(()=>{
const T=THREE,PI=Math.PI,TAU=PI*2,S=Math.sin,C=Math.cos,{hash}=MODELS,SEA=-.72;
const cl=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const POINT=28; // the rocky point with the lighthouse
const edge=x=>21.3+26*(1-Math.exp(-x*x/9000))+1.1*S(x*.17+.4)*(1-Math.exp(-x*x/60))-8.5*Math.exp(-((x-POINT)**2)/110);
// smooth bumps: 0 to 1
const vn=(x,z)=>{const i=Math.floor(x),j=Math.floor(z),a=ss(0,1,x-i),b=ss(0,1,z-j);return mix(mix(hash(i,j),hash(i+1,j),a),mix(hash(i,j+1),hash(i+1,j+1),a),b)};
const hills=(x,z)=>vn(x*.017+3,z*.017)*.62+vn(x*.041,z*.041+7)*.27+vn(x*.1+5,z*.1)*.11;
const END=250; // how far the land goes to each side
function ground(x,z){
  const d=z-edge(x);
  if(d<0)return Math.max(SEA-3,SEA+d*.13);
  const dune=ss(9,17,d)*(.25+1.1*vn(x*.13+9,z*.16))*(1-.75*Math.exp(-(x*x)/70)); // low behind the shop
  return SEA+.95*(1-Math.exp(-d*.11))+dune+ss(16,75,d)*(2+23*Math.max(0,hills(x,z)-.22))*(1-ss(150,END,Math.abs(x)))
}
// how much of the ground is green at a spot
const green=(x,z)=>ss(10,17,z-edge(x)+(vn(x*.5,z*.5)-.5)*7);
const slope=(x,z)=>Math.hypot(ground(x+.7,z)-ground(x-.7,z),ground(x,z+.7)-ground(x,z-.7))/1.4;
// is this spot taken? By the shop, by the dock, or by one of the houses
const HOUSES=[[-25,41,.25,'#e8b9a0'],[-39,48,.5,'#9cc6c9'],[-56,52,.3,'#f0dca8'],[44,49,-.45,'#a9cfae'],[60,55,-.3,'#efc3b4'],[-78,60,.5,'#dfe6e2'],[84,64,-.6,'#a8c4dc'],[-15,55,.1,'#f3e6c4']];
const taken=(x,z,r=0)=>Math.abs(x)<6+r&&z<30+r||Math.hypot(x-23,z-32)<2.6+r||HOUSES.some(h=>Math.hypot(x-h[0],z-h[1])<6+r);

/* ---- the land ---- a net that is fine at the water and wide in the hills */
function net(d0,d1,rows,cols,colour){
  const p=[],ix=[],g=new T.BufferGeometry;
  for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
    const u=i/cols*2-1,x=END*(.32*u+.68*u*u*u),z=edge(x)+mix(d0,d1,Math.pow(j/rows,1.5));
    p.push(x,ground(x,z),z)
  }
  const w=cols+1;
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const a=j*w+i;ix.push(a,a+w,a+1,a+1,a+w,a+w+1)}
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setIndex(ix);
  g.computeVertexNormals();
  return[g,colour]
}
const cs=n=>new T.Color(n),SAND=cs('#e6d2a4'),WET=cs('#bfa985'),DRY=cs('#a9a865'),GRASS=cs('#6f8f45'),DEEP=cs('#3f6233'),EARTH=cs('#8b7a55'),HAZE=cs('#8fb3bd'),out=new T.Color;
function paint(x,y,z){
  const d=z-edge(x),n=vn(x*.35+2,z*.35),far=ss(70,240,Math.hypot(x,z));
  out.copy(WET).lerp(SAND,ss(.4,3.2,d+(n-.5)*1.2));
  out.lerp(DRY,ss(8,13,d+(n-.5)*8)*.8);
  out.lerp(GRASS,green(x,z));
  out.lerp(DEEP,ss(22,45,d)*(.35+.6*vn(x*.06,z*.06+4)));
  out.lerp(EARTH,ss(.55,.95,slope(x,z))*.6);
  return out.lerp(HAZE,far*.5)
}
function house(k,x,z,ry,c){
  const y=ground(x,z)-.5,W=7.5,D=6,H=3.2,g=(q,o=0)=>{const s=new T.Shape;s.moveTo(-D/2-o,0);s.lineTo(D/2+o,0);s.lineTo(0,2);return new T.ExtrudeGeometry(s,{depth:q,bevelEnabled:false}).translate(0,0,-q/2).rotateY(PI/2)};
  k.at(x,y,z,ry+PI,()=>{
    k.bx(W+.5,1.2,D+.5,0,.3,0,'#b9b2a2');
    k.bx(W,H,D,0,.9+H/2,0,c);
    k.add(g(W),c,0,k.m(0,.9+H,0));
    for(const s of[1,-1]){
      const l=Math.hypot(D/2+.6,2.4);
      k.bx(W+.9,.12,l,0,.9+H+.92,s*(D/4+.12),'#7d6a5c',0,0,s*Math.atan2(2,D/2));
      k.bx(1.15,1.35,.1,s*2.1,2.75,D/2+.01,'#f7f4ea');
      k.bx(.95,1.15,.1,s*2.1,2.75,D/2+.04,'#34505c',0,0,0,0,21)
    }
    k.bx(1.1,2.2,.1,0,2,D/2+.02,'#f7f4ea');
    k.bx(W,.14,1.9,0,.86,D/2+1,'#a58a66',0,0,0,0,16);
    k.bx(W+.4,.1,2.2,0,3.75,D/2+1.05,'#f3efe4',0,0,.1);
    for(const q of[-3.5,-1.2,1.2,3.5])k.bx(.12,2.9,.12,q,2.3,D/2+1.85,'#f7f4ea')
  })
}
function land(k){
  k.add(...net(-9,15,30,150,paint),0,null,7);
  k.add(...net(15,125,26,120,paint),0,null,20);
  for(const h of HOUSES)house(k,...h);
  // the point: broken rock, higher towards the middle, wet and dark at the bottom
  for(let i=0;i<34;i++){
    const a=i*2.4,r=1.5+7.2*Math.sqrt(hash(i,2)),x=23.5+S(a)*r*1.1,z=edge(23.5)+1.2+C(a)*r*.55,b=.35+1.05*hash(i,6)*(1-r/13);
    k.add(CLIFFS.hew(2,i%7,[b*1.3,b*.85,b*1.1],13),['#8d8471','#9a917d','#7b7466'][i%3],.004,k.m(x,Math.max(SEA-.1,ground(x,z))+b*.12,z,.3*S(i),i*1.7,.3*C(i)),8)
  }
}

/* ---- what there is a lot of ---- */
const pushed=(p,ix,n)=>{const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setIndex(ix);return g};
/* A crown of leaves: dark inside, and small leaves all over it that point outward. Each blob is [x, y, z, size, how flat] */
function crown(k,blobs,n,leaf,tones,seed){
  for(const[x,y,z,r,f]of blobs)k.add(new T.IcosahedronGeometry(r*.86,1),tones[0],0,k.m(x,y,z,0,seed,0,1,f,1),0);
  tones.forEach((c,t)=>{
    const p=[],ix=[],nn=[],v=new T.Vector3,a=new T.Vector3,b=new T.Vector3;
    for(let i=t;i<n;i+=tones.length){
      const[X,Y,Z,r,f]=blobs[i%blobs.length],y=1-1.75*hash(i,seed+1),g=i*2.4+hash(i,seed),q=Math.sqrt(1-Math.min(1,y*y)),low=y<-.1;
      if(low!=(t==0)&&tones.length>1&&hash(i,9)>.25)continue; // the dark ones hang below, the light ones on top
      v.set(S(g)*q,y,C(g)*q);
      a.set(C(g),.5*(hash(i,4)-.5),-S(g)).normalize();
      b.crossVectors(v,a).normalize();
      const o=v.clone().multiplyScalar(r*(.86+.24*hash(i,7))),s=leaf*(.7+.6*hash(i,3)),m=p.length/3;
      o.y*=f;
      for(const[e,h,w]of[[0,-.9,.05],[-.5,0,.12],[.5,0,.12],[0,1,-.1]])p.push(X+o.x+(a.x*e+b.x*h+v.x*w)*s,Y+o.y+(a.y*e+b.y*h+v.y*w)*s,Z+o.z+(a.z*e+b.z*h+v.z*w)*s);
      for(let j=0;j<4;j++)nn.push(v.x*.75,v.y*.6+.55,v.z*.75);
      ix.push(m,m+2,m+1,m+1,m+2,m+3,m,m+1,m+2,m+1,m+3,m+2)
    }
    k.add(pushed(p,ix,nn),c,.01,null,0)
  })
}
const SETS={
  tree:k=>{
    k.cy(.16,.3,3.2,0,1.6,0,'#6f5a43',0,8);
    k.st([0,2.4,0],[1.1,3.9,.3],.1,'#6f5a43',6);k.st([0,2.6,0],[-1,4,-.5],.1,'#6f5a43',6);
    crown(k,[[0,5.1,0,1.9,.8],[1.5,4.3,.5,1.35,.75],[-1.4,4.4,-.6,1.45,.75],[.1,4.2,-1.4,1.25,.75],[-.3,4.1,1.4,1.3,.75]],330,.42,['#2f4d2a','#47703a','#5f8b45'],3)
  },
  pine:k=>{
    k.cy(.1,.24,7.6,0,3.8,0,'#6a5140',0,8);
    crown(k,[[0,7.6,0,1,.7],[.9,6.6,.3,1,.5],[-.9,6.3,-.2,1.05,.5],[.2,5.7,-1,1,.5],[-.1,5.4,1,.95,.5],[.1,8.5,0,.6,.9]],250,.34,['#2b4a37','#3d6446','#557d50'],8)
  },
  bush:k=>crown(k,[[0,.42,0,.72,.75],[.62,.3,.2,.5,.8],[-.55,.32,-.25,.55,.75]],190,.2,['#33532c','#527a3c','#7a9b4c'],5),
  grass:k=>{
    for(const[c,o]of[['#8f9f56',0],['#b9b272',1]]){
      const p=[],ix=[],n=[];
      for(let i=o;i<16;i+=2){
        const a=i*2.4,l=.42+.3*hash(i,2),x=S(a)*.1,z=C(a)*.1,lean=.14+.22*hash(i,4),m=p.length/3,w=.013;
        for(const[t,q]of[[0,1],[.55,.8],[1,0]])for(const s of q?[1,-1]:[0])p.push(x+S(a)*lean*t*t+C(a)*w*q*s,l*t-.04,z+C(a)*lean*t*t-S(a)*w*q*s),n.push(S(a)*.3,.95,C(a)*.3);
        for(const[e,f,g]of[[0,1,2],[1,3,2],[2,3,4]])ix.push(m+e,m+f,m+g,m+e,m+g,m+f)
      }
      k.add(pushed(p,ix,n),c,.01,null,0)
    }
  }
};
// where they grow: [what, how many tries, from and to in metres from the water, how wide the strip is, sizes, how thick]
const GROW=[['grass',1500,6.5,24,75,[.8,1.5],(x,z)=>vn(x*.22,z*.22)>.42],['bush',300,11,40,110,[.8,1.9],(x,z)=>vn(x*.12+4,z*.12)>.4],
  ['tree',620,20,112,215,[.85,1.5],(x,z)=>vn(x*.05+1,z*.05)>.36],['pine',230,24,112,215,[.8,1.35],(x,z)=>vn(x*.05+1,z*.05)<.55]];
let sets=[];
function woods(mat){
  const o=new T.Object3D;
  sets=GROW.map(([n,tries,a,b,wide,[s0,s1],ok],t)=>{
    const L=[];
    for(let i=0;i<tries;i++){
      const u=hash(i,t*7+1)*2-1,x=wide*Math.sign(u)*Math.pow(Math.abs(u),1.25),z=edge(x)+mix(a,b,hash(i,t*7+2)**1.2);
      if(ok(x,z)&&!taken(x,z,n=='tree'?1.5:0)&&(n=='grass'||slope(x,z)<.8))L.push([x,z,mix(s0,s1,hash(i,t*7+3)),hash(i,t*7+4)*TAU])
    }
    const k=new MODELS.Kit;
    SETS[n](k);
    const m=new T.InstancedMesh(k.geo(),mat,L.length);
    // in no order, so leaving out the last ones thins them out evenly
    L.forEach(([x,z,s,r],i)=>{o.position.set(x,ground(x,z)-.06*s,z);o.rotation.set(.05*S(i),r,.05*C(i));o.scale.set(s,s*(.9+.2*hash(i,5)),s);o.updateMatrix();m.setMatrixAt(i,o.matrix)});
    m.computeBoundingSphere(); // nothing is drawn while you look out to sea
    m.receiveShadow=true;
    m.all=L.length;
    return m
  });
  return sets
}
let was=-1;
function thin(level){
  if(level==was)return;
  was=level;
  for(const m of sets)m.count=Math.round(m.all*(level<2?1:level<3?.6:.32))
}
return{edge,ground,land,woods,thin,POINT}
})();
