'use strict';
/* ---------- Noodle, and everyone related ----------
   An axolotl in one skin: body, legs and toes are one soft shape (distances to round parts, melted together), so nothing looks stuck on.
   Then the fins, six feathery gills, the eyes and the smile, each laid on that skin.
   AXOLOTL.build(k,hi) puts one in a Kit, about 2.4 long, nose toward +z, feet at y -.3. js/game/deeplife.js moves it.
   Kinds: 24 skin, 19 fins and gills (they sway), 23 the eyes. */
const AXOLOTL=(()=>{
const T=THREE,TAU=Math.PI*2,S=Math.sin,C=Math.cos,mix=(a,b,t)=>a+(b-a)*t,cl=(x,a,b)=>Math.max(a,Math.min(b,x));
const ss=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const smin=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25};
const col=c=>new T.Color(c),ROSE=col('#ffb9cc'),PALE=col('#fff1ec'),DEEP=col('#f7799f'),GILL=col('#f04a78'),TIP=col('#ffa8c8'),ink=new T.Color;
// how round, wide and high the body is along its length: [z, middle, half width, half height]
const SPINE=[[.62,.01,.2,.17],[.44,.01,.19,.165],[.2,0,.215,.185],[-.05,-.005,.225,.19],[-.3,0,.19,.175],[-.55,.012,.125,.15],[-.85,.022,.07,.115],[-1.15,.03,.036,.075],[-1.4,.035,.012,.03]];
const ball=(x,y,z,a,b,c,A,B,D)=>{const p=(x-a)/A,q=(y-b)/B,r=(z-c)/D,l=Math.sqrt(p*p+q*q+r*r);return(l-1)*Math.min(A,B,D)*(l<1?1:mix(1,1.25,cl(l-1,0,1)))};
const cap=(x,y,z,a,b,r0,r1)=>{
  const X=b[0]-a[0],Y=b[1]-a[1],Z=b[2]-a[2],t=cl(((x-a[0])*X+(y-a[1])*Y+(z-a[2])*Z)/(X*X+Y*Y+Z*Z),0,1);
  return Math.hypot(x-a[0]-X*t,y-a[1]-Y*t,z-a[2]-Z*t)-mix(r0,r1,t)
};
// legs: shoulder, elbow, hand, and which way the toes spread
const LEGS=[
  [[.13,-.07,.3],[.31,-.15,.25],[.4,-.255,.335],.058,.042,4,.25],
  [[.12,-.07,-.33],[.3,-.14,-.41],[.385,-.255,-.31],.066,.044,5,.3]
].map(([a,b,c,r0,r1,n,turn])=>({a,b,c,r0,r1,toes:Array.from({length:n},(_,i)=>{
  const w=(i-(n-1)/2)*.42+turn,l=.1-.016*Math.abs(i-(n-1)/2);
  return[c[0]+S(w+.5)*l,c[1]-.022,c[2]+C(w+.5)*l]
})}));
function skin(X,y,z){
  const x=Math.abs(X);
  let i=0;
  while(i<SPINE.length-2&&z<SPINE[i+1][0])i++;
  const a=SPINE[i],b=SPINE[i+1],t=cl((a[0]-z)/(a[0]-b[0]),0,1),u=t*t*(3-2*t)*.5+t*.5,w=mix(a[2],b[2],u),h=mix(a[3],b[3],u),m=mix(a[1],b[1],u);
  const l=Math.hypot(x/w,(y-m)/h),e=Math.max(z-SPINE[0][0],-1.4-z,0);
  let d=Math.hypot(Math.max((l-1)*Math.min(w,h),0),e)+Math.min((l-1)*Math.min(w,h),0);
  // a broad flat head with full cheeks and a round snout
  d=smin(d,ball(x,y,z,0,.012,.7,.31,.155,.27),.12);
  d=smin(d,ball(x,y,z,.17,-.012,.63,.16,.125,.17),.1);
  d=smin(d,ball(x,y,z,0,-.02,.86,.215,.105,.15),.1);
  d=smin(d,ball(x,y,z,.2,.075,.78,.065,.055,.075),.06);
  if(y<.06&&z<.6&&z>-.65)for(const q of LEGS){
    if(Math.abs(z-q.b[2])>.36)continue;
    let g=smin(cap(x,y,z,q.a,q.b,q.r0*1.25,q.r0*.85),cap(x,y,z,q.b,q.c,q.r0*.85,q.r1*.75),.04);
    if(y<-.17&&x>.28)for(const o of q.toes)g=smin(g,cap(x,y,z,q.c,o,.024,.013),.018);
    d=smin(d,g,.09)
  }
  return d
}
const N=new T.Vector3,grad=(x,y,z,e=.012)=>N.set(skin(x+e,y,z)-skin(x-e,y,z),skin(x,y+e,z)-skin(x,y-e,z),skin(x,y,z+e)-skin(x,y,z-e)).normalize();
// from a spot inside, straight out to the skin
const out=(o,d,more=0)=>{
  const l=Math.hypot(...d);
  let t=0;
  for(let i=0;i<60;i++){
    const q=-skin(o[0]+d[0]/l*t,o[1]+d[1]/l*t,o[2]+d[2]/l*t);
    if(q<.0008)break;
    t+=q*.8
  }
  return o.map((v,i)=>v+d[i]/l*(t+more))
};
const kept={};
// the skin as triangles. Only half is worked out, the other half is its mirror
function mesh(hi){
  if(kept[hi])return kept[hi];
  const st=hi?.021:.042,n=[Math.ceil(.52/st)+2,Math.ceil(.6/st)+2,Math.ceil(2.6/st)+2],o=[-st*.5,-.33,-1.5],id=(i,j,k)=>i+n[0]*(j+n[1]*k);
  const D=new Float32Array(n[0]*n[1]*n[2]),vi=new Int32Array(D.length).fill(-1),P=[],Q=[];
  for(let k=0;k<n[2];k++)for(let j=0;j<n[1];j++)for(let i=0;i<n[0];i++)D[id(i,j,k)]=skin(o[0]+i*st,o[1]+j*st,o[2]+k*st);
  for(let k=0;k<n[2]-1;k++)for(let j=0;j<n[1]-1;j++)for(let i=0;i<n[0]-1;i++){
    let X=0,Y=0,Z=0,h=0;
    for(let c=0;c<8;c++)for(const b of[1,2,4]){
      if(c&b)continue;
      const e=c|b,p=D[id(i+(c&1),j+(c>>1&1),k+(c>>2))],q=D[id(i+(e&1),j+(e>>1&1),k+(e>>2))];
      if(p<0==q<0)continue;
      const t=p/(p-q);
      X+=(c&1)+((e&1)-(c&1))*t;
      Y+=(c>>1&1)+((e>>1&1)-(c>>1&1))*t;
      Z+=(c>>2)+((e>>2)-(c>>2))*t;
      h++
    }
    if(!h)continue;
    const v=[i?o[0]+(i+X/h)*st:0,o[1]+(j+Y/h)*st,o[2]+(k+Z/h)*st];
    // slide it onto the skin itself, so that there are no steps
    for(let r=0;r<2;r++){
      const e=skin(...v);
      grad(...v);
      if(i)v[0]-=N.x*e;
      v[1]-=N.y*e;
      v[2]-=N.z*e
    }
    vi[id(i,j,k)]=P.length/3;
    P.push(...v)
  }
  const face=(a,b,c,d,f)=>{if(a<0||b<0||c<0||d<0)return;f?Q.push(a,b,c,a,c,d):Q.push(a,c,b,a,d,c)};
  for(let k=1;k<n[2]-1;k++)for(let j=1;j<n[1]-1;j++)for(let i=0;i<n[0]-1;i++){
    const s=D[id(i,j,k)]<0;
    if(s!=D[id(i+1,j,k)]<0)face(vi[id(i,j-1,k-1)],vi[id(i,j,k-1)],vi[id(i,j,k)],vi[id(i,j-1,k)],s);
    if(i&&s!=D[id(i,j+1,k)]<0)face(vi[id(i-1,j,k-1)],vi[id(i-1,j,k)],vi[id(i,j,k)],vi[id(i,j,k-1)],s);
    if(i&&s!=D[id(i,j,k+1)]<0)face(vi[id(i-1,j-1,k)],vi[id(i,j-1,k)],vi[id(i,j,k)],vi[id(i-1,j,k)],s)
  }
  const m=P.length/3,p=new Float32Array(m*6),q=new Float32Array(m*6),ix=[...Q];
  for(let i=0;i<m;i++){
    const x=P[i*3],y=P[i*3+1],z=P[i*3+2];
    grad(x,y,z,.008);
    p.set([x,y,z],i*3);
    q.set([x?N.x:0,N.y,N.z],i*3);
    p.set([-x,y,z],(m+i)*3);
    q.set([x?-N.x:0,N.y,N.z],(m+i)*3)
  }
  for(let i=0;i<Q.length;i+=3)ix.push(Q[i]+m,Q[i+2]+m,Q[i+1]+m);
  const g=new T.BufferGeometry;
  g.setAttribute('position',new T.BufferAttribute(p,3));
  g.setAttribute('normal',new T.BufferAttribute(q,3));
  g.setIndex(ix);
  return kept[hi]=g
}
/* a ribbon along a line, w(t) wide to the side s: gills, and what hangs from them */
function ribbon(k,L,w,s,c0,c1,glow){
  const p=[],n=[],ix=[],m=L.length-1;
  for(let i=0;i<=m;i++){
    const b=w*(1-i/m*.85);
    for(const e of[-1,1]){p.push(L[i][0]+s[0]*b*e,L[i][1]+s[1]*b*e,L[i][2]+s[2]*b*e);n.push(-s[1]*.5+.2,s[0]*.5+.6,.6)}
    if(i<m)ix.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2)
  }
  const g=new T.BufferGeometry;
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('normal',new T.Float32BufferAttribute(n,3));
  g.setIndex(ix);
  let e=0;
  k.add(g,()=>ink.copy(c0).lerp(c1,(e++>>1)/m),glow,null,19)
}
const at=(L,t)=>{const s=cl(t,0,1)*(L.length-1),i=Math.min(L.length-2,s|0),f=s-i;return[0,1,2].map(e=>mix(L[i][e],L[i+1][e],f))};
const sheet=(...a)=>CREATURES.sheet(...a);
function build(k,hi=true){
  const nz=(x,z)=>CREATURES.nz(x,z);
  k.add(mesh(hi).clone(),(x,y,z)=>{
    const belly=ss(.03,-.13,y),f=nz(x*13+30,z*13+y*11);
    ink.copy(ROSE).lerp(PALE,belly*.75);
    ink.lerp(DEEP,.4*ss(.12,.3,Math.abs(x))*ss(.45,.6,z)*ss(.9,.72,z)+.28*ss(-.17,-.27,y)*ss(.25,.38,Math.abs(x))+.2*ss(-.7,-1.35,z));
    return ink.lerp(DEEP,(.3*ss(.6,.8,f)+.35*ss(.72,.86,nz(x*34+5,z*34-y*30)))*(1-belly*.8))
  },.05,null,24);
  // one fin runs from the shoulders round the tail to the belly
  const fin=(z0,h,up,z1=-1.52)=>sheet(k,hi?56:16,hi?6:2,(u,v)=>{
    const z=mix(z0,z1,u),q=Math.max(z,-1.39);
    let i=0;
    while(i<SPINE.length-2&&q<SPINE[i+1][0])i++;
    const a=SPINE[i],b=SPINE[i+1],t=(a[0]-q)/(a[0]-b[0]),y0=mix(a[1],b[1],t)+up*mix(a[3],b[3],t)*.8*(1-ss(-1.34,-1.5,z)),e=Math.pow(S(Math.min(1,u*1.02+.002)*Math.PI*.985),.8)*h*(1+.05*S(u*46)*v);
    return[.012*S(u*40)*v*v,y0+up*e*v,z-.07*v*S(u*Math.PI)]
  },(u,v)=>ink.copy(ROSE).lerp(TIP,v*.6).lerp(DEEP,.35*Math.pow(.5+.5*S(u*150),4)*v+.45*ss(.8,1,v)),19,.22);
  fin(.32,.2,1);
  fin(-.42,.15,-1);
  // the feathers: three stalks on each side of the neck, each with two rows of soft threads
  for(const s of[-1,1])for(let i=0;i<3;i++){
    const a=[1.12,.6,.1][i],l=[.4,.47,.38][i],o=out([s*.06,.02,.47-i*.02],[s*C(a),S(a)*.7,-.1],-.02),L=[];
    for(let j=0;j<=10;j++){const t=j/10;L.push([o[0]+s*C(a)*l*t*(1-.12*t),o[1]+S(a)*l*t+.1*t*t*(i==2?1.2:.3),o[2]-.1*t-.3*l*t*t])}
    sheet(k,hi?9:5,hi?14:6,(u,v)=>{
      const p=at(L,v),r=.03*Math.pow(1-v,.7)+.004,w=u*TAU;
      return[p[0]+C(w)*r*S(a)*s*-1,p[1]+C(w)*r*C(a),p[2]+S(w)*r]
    },(u,v)=>ink.copy(ROSE).lerp(GILL,ss(0,.35,v)*.8),19,.3);
    const n=hi?34:9;
    for(let j=1;j<=n;j++){
      const t=.1+.9*j/n,p=at(L,t),r=(hi?.15:.17)*Math.pow(S(Math.PI*Math.min(1,.2+t*.78)),.7)+.015;
      for(const e of[-1,1]){
        const w=e*(1.15+.25*S(j*2.4)),dx=s*(C(a)*C(w)-S(a)*S(w)),dy=S(a)*C(w)+C(a)*S(w),q=[],m=hi?4:2;
        for(let h=0;h<=m;h++){const f=h/m;q.push([p[0]+dx*r*f,p[1]+dy*r*f-.05*f*f*r*3,p[2]-r*(.25*f+.75*f*f)])}
        ribbon(k,q,hi?.0075:.018,[-dy*s*s,dx,0],GILL,TIP,.42)
      }
    }
  }
  // small bright eyes, far apart, with a gold ring
  for(const s of[-1,1]){
    const d=[s*.8,.5,.42],e=out([s*.1,.05,.76],d,-.017),l=Math.hypot(...d),v=d.map(q=>q/l);
    k.sp(.043,...e,'#e9a9a0',0,1,1,1,hi?18:8);
    k.sp(.036,...e.map((q,i)=>q+v[i]*.01),'#e8b45a',.2,1,1,1,hi?32:8);
    k.sp(.032,...e.map((q,i)=>q+v[i]*.0185),'#170c1c',0,1,1,1,hi?32:8);
    k.sp(.009,e[0]+v[0]*.047+.0,e[1]+v[1]*.047+.012,e[2]+v[2]*.047+.012,'#ffffff',1.3,1,1,1,8);
    // a nostril
    if(hi){const q=out([s*.05,-.01,.85],[s*.25,.12,1],-.004);k.sp(.0075,...q,'#c4607c',0,1,1,1,8)}
  }
  // the smile: a line that lies on the skin, up at both ends
  const M=hi?26:10,L=Array.from({length:M+1},(_,i)=>{const a=(i/M-.5)*2;return out([0,-.055+.075*Math.pow(Math.abs(a),2.6),.72],[S(a*1.18),-.03,C(a*1.18)],.0012)});
  k.pipe(L,.0065,'#b84a6e');
  for(const s of[0,M])k.sp(.011,...L[s],'#b84a6e',0,1,1,1,8);
  return k
}
return{build,skin,out}
})();
