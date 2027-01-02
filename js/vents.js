/* The shapes of a hot vent: craggy chimneys, each with a glowing throat, and the life that crowds round them.
   Only shapes are here. Where they stand, the lava on the ground and the bubbles are in js/game/vents.js.
   VENTKIT.make(n) gives look n: {k: the Kit, hot: a skin of glowing cracks {p,n,u,h,i}, tubes: [{x,z,lx,lz,h,r}]}. y=0 is the sea floor. */
const VENTKIT=(()=>{
const T=THREE,PI=Math.PI,TAU=PI*2,S=Math.sin,C=Math.cos;
const{Kit,hash}=MODELS,{leaf}=ROOMS;
const mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
const ROCK=new T.Color('#3d3438'),RUST=new T.Color('#9a4f2c'),SULFUR=new T.Color('#d9b45c'),SOOT=new T.Color('#1d191c'),SLAG=new T.Color('#6b5d5a');
const LOOKS=3,FOOT=-1.4,SEG=18;
// smooth bumps that run round and up a chimney
const lumps=(a,y,s)=>S(a*3+y*1.7+s)*.5+S(a*5-y*2.3+s*2.1)*.3+S(a*9+y*5.1+s*3.7)*.2;

// how wide a chimney is at height y: a broad foot, a waist, swollen rings where the stone built up
const wide=(q,y)=>{
  const u=Math.max(0,y/q.h);
  return q.r*(1+1.25*Math.pow(1-Math.min(1,u),2.6)+(y<0?-y*.45:0)-.28*u+.1*S(y*3.1+q.s)*S(y*1.3+q.s*2))
};
function chimney(k,hot,q){
  const p=[],ix=[],n=Math.round(8+q.h*3),heat=[],dirs=[];
  for(let j=0;j<=n;j++){
    const y=mix(FOOT,q.h,Math.pow(j/n,.92)),R=wide(q,y),u=Math.max(0,y/q.h),lip=ss(.9,1,u);
    for(let i=0;i<SEG;i++){
      const a=i/SEG*TAU,b=lumps(a,y,q.s),r=R*(1+.17*b+.06*(hash(i+q.s,j)-.5))*(1+.1*lip);
      p.push(q.x+q.lx*u*q.h+S(a)*r,y+lip*.16*b*q.r*2,q.z+q.lz*u*q.h+C(a)*r);
      heat.push(Math.max(ss(.74,1,u),.7*ss(.16,0,u))*(.55+.45*b));
      dirs.push(a*q.r*1.6,y)
    }
  }
  const rows=n+1;
  for(let j=0;j<rows-1;j++)for(let i=0;i<SEG;i++){
    const a=j*SEG+i,b=j*SEG+(i+1)%SEG;
    ix.push(a,b,a+SEG,b,b+SEG,a+SEG)
  }
  const outer=ix.length,at=p.length/3;
  // over the lip and down the throat
  for(const[f,d]of[[.66,.02],[.55,q.r*.9]])for(let i=0;i<SEG;i++){
    const o=(rows-1)*SEG+i,cx=q.x+q.lx*q.h,cz=q.z+q.lz*q.h;
    p.push(cx+(p[o*3]-cx)*f,p[o*3+1]-d,cz+(p[o*3+2]-cz)*f)
  }
  for(let j=0;j<2;j++)for(let i=0;i<SEG;i++){
    const o=j?at:(rows-1)*SEG,a=o+i,b=o+(i+1)%SEG,c=at+j*SEG+i,d=at+j*SEG+(i+1)%SEG;
    ix.push(a,b,c,b,d,c)
  }
  const g=new T.BufferGeometry,col=new T.Color;
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setIndex(ix);
  g.computeVertexNormals();
  // the skin of cracks: the same outside, a finger's width further out
  const N=g.attributes.normal.array,o=hot.p.length/3;
  for(let v=0;v<rows*SEG;v++){
    hot.p.push(p[v*3]+N[v*3]*.02,p[v*3+1]+N[v*3+1]*.02,p[v*3+2]+N[v*3+2]*.02);
    hot.u.push(dirs[v*2]+q.s,dirs[v*2+1]);
    hot.h.push(heat[v])
  }
  for(let i=0;i<outer;i+=3){
    // cracks must not run back across the seam where the shape closes
    if(Math.max(ix[i]%SEG,ix[i+1]%SEG,ix[i+2]%SEG)-Math.min(ix[i]%SEG,ix[i+1]%SEG,ix[i+2]%SEG)>2)continue;
    hot.i.push(o+ix[i],o+ix[i+1],o+ix[i+2])
  }
  k.add(g,(x,y,z)=>{
    const u=y/q.h,m=.5+.5*S(x*4.1+y*2.7+q.s)*S(z*3.7-y*1.9);
    col.copy(ROCK).lerp(RUST,ss(.15,.6,u)*m*.6).lerp(SULFUR,ss(.5,.85,u)*(1-m)*.55);
    return col.lerp(SOOT,ss(.93,1,u)*.85).clone()
  },0,null,8);
  const cx=q.x+q.lx*q.h,cz=q.z+q.lz*q.h;
  k.cy(q.r*.5,q.r*.5,.05,cx,q.h-q.r*.55,cz,'#ff8a34',1,14)
}
// a ledge of mineral crust that hot water built out sideways
function ledge(k,q,u,w,s){
  const y=q.h*u,x=q.x+q.lx*y,z=q.z+q.lz*y,R=wide(q,y)+w,g=new T.LatheGeometry([[0,-.05],[R*.55,-.2],[R*.92,-.06],[R,.02],[R*.93,.07],[0,.12]].map(p=>new T.Vector2(...p)),26),P=g.attributes.position;
  for(let i=0;i<P.count;i++){
    const a=Math.atan2(P.getX(i),P.getZ(i)),f=1+.2*S(a*2+s)+.12*S(a*5+s*3);
    P.setXYZ(i,P.getX(i)*f,P.getY(i)+.07*S(a*3+s),P.getZ(i)*f)
  }
  g.computeVertexNormals();
  k.add(g,(px,py)=>py>.03?SULFUR:RUST,0,k.m(x,y,z),8);
  // drips under the edge
  k.fine(()=>{for(let i=0;i<9;i++){const a=i/9*TAU+s,r=R*(.7+.2*hash(i,s)),l=.16+.3*hash(s,i);k.cy(.045,.008,l,x+S(a)*r,y-.08-l/2,z+C(a)*r,'#a8794a',0,6)}})
}
// giant tube worms: a clump of pale parchment tubes, ringed where they grew, each with a red plume
const tint=new T.Color,earth=new T.Color;
function worms(k,x,z,n,s){
  for(let i=0;i<n;i++){
    const a=hash(i,s)*TAU,r=.3*Math.sqrt(hash(s,i+3)),h=.45+.75*hash(i+7,s),w=.036+.012*hash(i,s+9),X=x+S(a)*r,Z=z+C(a)*r;
    // it grows outwards, straightens up and sways a little on its way
    const b=a+hash(i,s+2)*1.6-.8,out=.24*h,P=[[0,-.25],[.25,h*.25],[.7,h*.6],[1,h]].map(([u,y],j)=>
      new T.Vector3(X+S(b)*out*u+.03*S(j*2.3+i),y,Z+C(b)*out*u+.03*C(j*1.9+i)));
    const curve=new T.CatmullRomCurve3(P),N=20,M=8,g=new T.TubeGeometry(curve,N,w,M),p=g.attributes.position,lit=[];
    for(let j=0;j<=N;j++){
      const t=j/N,o=curve.getPointAt(t),f=(.85+.4*t*t)*(j%2?1.13:.9)*(j==N?1.14:1);
      for(let m=0;m<=M;m++){
        const q=j*(M+1)+m;
        p.setXYZ(q,o.x+(p.getX(q)-o.x)*f,o.y+(p.getY(q)-o.y)*f,o.z+(p.getZ(q)-o.z)*f);
        lit.push([t,j%2])
      }
    }
    g.computeVertexNormals();
    let v=0;
    const old=i%3?'#e6d6b4':'#d3bd94';
    // dark and crusted where it stands, clean and pale at the top
    k.add(g,()=>{const[t,d]=lit[v++%lit.length];return earth.set('#54443a').lerp(tint.set(old),ss(.24,.8,t)).multiplyScalar(d?1.06:.66).clone()},0,null,0);
    // the plume: soft red feathers round a darker heart
    const[tx,,tz]=P[3].toArray(),L=.24+.14*hash(i,s+4),F=10;
    k.sp(w*1.05,tx,h-.005,tz,'#6d0f18',0,1,.6,1,8);
    for(let j=0;j<F;j++)leaf(k,tx,h-.03,tz,L*(j%2?1:.82),.038,a+j*TAU/F,j%2?1.1:1.36,j%2?.8:.35,j%2?'#c3141f':'#f0393a',3)
  }
}
// a lump of cooled lava: flat underneath, uneven on top
function stone(k,x,z,r,flat,turn,c,n){
  const g=new T.IcosahedronGeometry(r,n),P=g.attributes.position;
  for(let j=0;j<P.count;j++){
    const X=P.getX(j)/r,Y=P.getY(j)/r,Z=P.getZ(j)/r,f=.86+.2*lumps(Math.atan2(X,Z),Y*2,turn*3)+.1*S(X*7+Z*5+turn);
    P.setXYZ(j,P.getX(j)*f,P.getY(j)*f*flat,P.getZ(j)*f)
  }
  g.computeVertexNormals();
  k.add(g,(px,py,pz)=>py<r*flat*.05?SOOT:c,0,k.m(x,r*flat*.4,z,0,turn),8)
}
function make(v){
  // what only lies on the ground, as [fine part?, first corner, last corner, x, z, how wide]. Each vent lets these down onto its own slope
  const loose=[],lay=(x,z,r,f)=>{const b=k.cur,a=b.p.length/3;f();loose.push([b==k.B,a,b.p.length/3,x,z,r])};
  const k=new Kit,hot={p:[],u:[],h:[],i:[]},tubes=[],s=v*7.3+1,n=[6,5,7][v%3],tall=[5.4,4.4,6.2][v%3];
  for(let i=0;i<n;i++){
    const a=i*2.4+s,r=i?1.15+.32*i*(.7+.5*hash(i,s)):0,h=i?tall*(.25+.42*hash(s,i)):tall,out=i?.1+.12*hash(i,s+2):.03;
    tubes.push({x:S(a)*r,z:C(a)*r,lx:S(a)*out,lz:C(a)*out,h,r:i?.24+.14*hash(i+1,s):.5,s:s+i*1.9})
  }
  tubes.forEach(q=>chimney(k,hot,q));
  ledge(k,tubes[0],.5,.42,s);
  ledge(k,tubes[0],.72,.26,s+2);
  ledge(k,tubes[1],.6,.24,s+4);
  // the worms sit out on the cold rim, and the stones leave room for them and for the chimneys
  const nest=[...Array(7).keys()].map(i=>{const a=i/7*TAU+s+hash(i,s)*.5,r=3.7+.8*hash(s,i*3);return[S(a)*r,C(a)*r]}),took=[];
  for(let i=0;i<90&&took.length<17;i++){
    const a=hash(i,s+21)*TAU,d=1.3+3.7*Math.sqrt(hash(s+21,i)),r=.34+.5*hash(i+5,s+2),x=S(a)*d,z=C(a)*d,near=(X,Z,w)=>Math.hypot(X-x,Z-z)<w+r;
    if(nest.some(q=>near(q[0],q[1],.45))||took.some(q=>near(q[0],q[1],q[2]*.55))||tubes.some(q=>near(q.x,q.z,wide(q,0)*.6)))continue;
    took.push([x,z,r]);
    lay(x,z,r*.7,()=>stone(k,x,z,r,.5+.35*hash(s,i+9),a*3,i%3?SLAG:ROCK,2))
  }
  k.fine(()=>{
    nest.forEach(([x,z],i)=>lay(x,z,.3,()=>worms(k,x,z,6+(hash(i,s+5)*7|0),s+i)));
    // broken chimney pieces and beds of mussels
    for(let i=0;i<16;i++){
      const a=hash(i,s+9)*TAU,r=2.3+2.4*hash(s+9,i),z=.12+.22*hash(i+2,s);
      const g=new T.IcosahedronGeometry(z,1),P=g.attributes.position;
      for(let j=0;j<P.count;j++){const f=.75+.5*hash(Math.round(P.getX(j)*90)+i,Math.round(P.getY(j)*90+P.getZ(j)*70));P.setXYZ(j,P.getX(j)*f,P.getY(j)*f,P.getZ(j)*f)}
      g.computeVertexNormals();
      lay(S(a)*r,C(a)*r,z*.6,()=>k.add(g,i%4?ROCK:RUST,0,k.m(S(a)*r,z*.3,C(a)*r,0,a),8))
    }
    for(let i=0;i<34;i++){
      const c=i%4,a=c*1.63+s+(hash(i,s)-.5)*.5,r=3.4+c*.3+(hash(s,i)-.5)*.8;
      lay(S(a)*r,C(a)*r,.1,()=>k.sp(.1,S(a)*r,.06,C(a)*r,i%3?'#8a6a2e':'#c79a45',0,.55,.6,1.25,8,.5*hash(i,2),i*1.7))
    }
  });
  return{k,hot,tubes,loose}
}
return{make,LOOKS,wide}
})();
