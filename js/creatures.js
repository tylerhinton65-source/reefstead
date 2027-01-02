/* Fathom City sea life: modelled in code, nose toward +z. Surface kinds: 22 shell, 23 scaly skin, 24 smooth wet skin. */
const CREATURES=(()=>{
const T=THREE,PI=Math.PI,TAU=PI*2,S=Math.sin,C=Math.cos,{Kit,hash}=MODELS,mix=(a,b,t)=>a+(b-a)*t,sst=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
const nz=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),u=sst(0,1,x-i),v=sst(0,1,y-j);return mix(mix(hash(i,j),hash(i+1,j),u),mix(hash(i,j+1),hash(i+1,j+1),u),v)};
/* grid surface: f(u,v) -> [x,y,z]; col(u,v,x,y,z) -> Color */
function sheet(k,nu,nv,f,col,kind,glow=0,flip=false){const p=new Float32Array((nu+1)*(nv+1)*3),c=new Float32Array(p.length),u2=new Float32Array((nu+1)*(nv+1)*2),ix=[];
let q=0;
for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++,q++){const a=f(i/nu,j/nv);p.set(a,q*3);const K=col(i/nu,j/nv,...a);c.set([K.r,K.g,K.b],q*3);u2.set([i/nu,j/nv],q*2)}
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i,b=a+1,d=a+nu+1,e=d+1;flip?ix.push(a,b,d,b,e,d):ix.push(a,d,b,b,d,e)}
  const g=new T.BufferGeometry;
  g.setAttribute('position',new T.BufferAttribute(p,3));
  g.setAttribute('color',new T.BufferAttribute(c,3));
  g.setAttribute('uv',new T.BufferAttribute(u2,2));
  g.setIndex(ix);
  g.computeVertexNormals();
  // weld the seam where the sheet closes on itself
  const n=g.attributes.normal;
  for(let j=0;j<=nv;j++){
    const a=j*(nu+1),b=a+nu;
    if(Math.hypot(p[a*3]-p[b*3],p[a*3+1]-p[b*3+1],p[a*3+2]-p[b*3+2])<1e-4){
      const v=new T.Vector3(n.getX(a)+n.getX(b),n.getY(a)+n.getY(b),n.getZ(a)+n.getZ(b)).normalize();
      n.setXYZ(a,v.x,v.y,v.z);
      n.setXYZ(b,v.x,v.y,v.z)
    }
  }
  const m=g,B=k.cur,P=m.attributes.position.array,N=m.attributes.normal.array,U=m.attributes.uv.array,K=m.attributes.color.array,o=k.o,nm=new T.Matrix3().getNormalMatrix(o),v=new T.Vector3,sd=k.sd=(k.sd*1.37+.71)%97;
  const v0=B.p.length/3;for(const i of ix)B.i.push(v0+i);
  for(let i=0;i<P.length/3;i++){
    v.set(P[i*3],P[i*3+1],P[i*3+2]).applyMatrix4(o);
    B.p.push(v.x,v.y,v.z);
    v.set(N[i*3],N[i*3+1],N[i*3+2]).applyMatrix3(nm).normalize();
    B.n.push(v.x,v.y,v.z);
    B.c.push(K[i*3],K[i*3+1],K[i*3+2]);
    B.m.push(glow,kind,sd);
    B.u.push(U[i*2],U[i*2+1])
  }}
/* A crisp edge in a pattern. Colors belong to the corners, so an edge painted across a triangle is a blur as wide as that triangle.
   cut() slices every triangle the edge runs through, right along it, and gives each side its own color. f(x,y,z,u,v) is above 0 on one
   side and below 0 on the other: paint with the same f. from: k.cur.i.length before the sheet was added */
function cut(k,from,f){
  const B=k.cur,ix=B.i.splice(from),side=new Map,made=new Map;
  const of=i=>{
    if(!side.has(i))side.set(i,f(B.p[i*3],B.p[i*3+1],B.p[i*3+2],B.u[i*2],B.u[i*2+1])>0);
    return side.get(i)
  };
  const put=(a,b,t,from)=>{
    const l=(A,n,i)=>mix(A[a*n+i],A[b*n+i],t),N=[0,1,2].map(i=>l(B.n,3,i)),L=Math.hypot(...N)||1;
    for(let i=0;i<3;i++){
      B.p.push(l(B.p,3,i));
      B.n.push(N[i]/L);
      B.c.push(B.c[from*3+i]);
      B.m.push(B.m[a*3+i])
    }
    B.u.push(l(B.u,2,0),l(B.u,2,1));
    return B.p.length/3-1
  };
  // two new corners at the spot where the edge crosses the line from a to b: [colored like a, colored like b]
  const cross=(a,b)=>{
    if(a>b)return cross(b,a).slice().reverse();
    const key=a+','+b;
    if(!made.has(key)){
      let lo=0,hi=1;
      const at=t=>f(...[0,1,2].map(i=>mix(B.p[a*3+i],B.p[b*3+i],t)),...[0,1].map(i=>mix(B.u[a*2+i],B.u[b*2+i],t)))>0;
      for(let n=0;n<9;n++){
        const t=(lo+hi)/2;
        at(t)==of(a)?lo=t:hi=t
      }
      made.set(key,[put(a,b,lo,a),put(a,b,lo,b)])
    }
    return made.get(key)
  };
  for(let n=0;n<ix.length;n+=3){
    let[a,b,c]=[ix[n],ix[n+1],ix[n+2]];
    const A=of(a),E=of(b),G=of(c);
    if(A==E&&E==G){
      B.i.push(a,b,c);
      continue
    }
    // turn it so that a is the one that is alone
    if(A==G)[a,b,c]=[b,c,a];
    else if(A==E)[a,b,c]=[c,a,b];
    const[p,q]=cross(a,b),[r,s]=cross(a,c);
    B.i.push(a,p,r,q,b,c,q,c,s)
  }
}
/* body from cross sections: [z, y, halfWidth, halfHeight, belly] smoothed along the length */
function loft(k,A,nu,nv,col,kind){const cr=(a,b,c,d,t)=>.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t),at=v=>{
  const s=v*(A.length-1),i=Math.min(A.length-2,Math.floor(s)),t=s-i,g=q=>A[Math.max(0,Math.min(A.length-1,q))];
  return[0,1,2,3].map(j=>cr(g(i-1)[j],g(i)[j],g(i+1)[j],g(i+2)[j],t))
};
  sheet(k,nu,nv,(u,v)=>{const[z,y,w,h]=at(v),a=u*TAU;return[S(a)*Math.max(0,w),y+C(a)*Math.max(0,h),z]},col,kind)}
/* flat fin with a rounded section. L length along x, lead and trail edges as functions of t.
   side: -1 mirrors it for the left. root: how far (as a part of L) it reaches back inside the body, closed and rounded, so it never shows a gap */
function fin(k,L,lead,trail,th,col,kind,n=22,m=10,side=1,root=0){
  sheet(k,m*2,n+(root?4:0),(u,v)=>{
    const a=u*TAU,q=v*(1+root)-root,t=Math.max(0,q),z0=lead(t),z1=trail(t),c=(z0+z1)/2,h=(z0-z1)/2;
    const e=Math.sqrt(Math.max(0,q<0?1-q*q/root/root:1-Math.pow(t,9)));
    return[side*L*q,S(a)*(th.call?th(t):th*(1-t*.8))*e,c+C(a)*h*e]
  },col,kind,0,side<0)
}
const K=c=>new T.Color(c),mixc=(a,b,t)=>K(a).lerp(K(b),t);

/* ---------- sea turtle, shell 2 long ---------- */
// The plates are shaped here. Their pattern is painted dot by dot, so it stays sharp up close (CARAPACE in game/graphics.js)
function turtle(hi){const parts={},N=hi?120:64,M=hi?44:24;
  const W=z=>.8*(1-.34*Math.pow((1-z)/2,2.1))*(1-.05*Math.pow(Math.max(0,z),4)),V=[];
  for(let i=0;i<5;i++)V.push([0,.74-.366*i,1]);
  for(const s of[-1,1])for(let i=0;i<4;i++)V.push([s*.45,.52-.357*i,1]); // CARAPACE in graphics.js paints the same plates
 
  const near=(x,z,r,a)=>{
    if(r>.865){const q=a/TAU*26,i=Math.floor(q),f=q-i,e=Math.min(f,1-f)*.24;return{id:40+i,edge:Math.min(e,(r-.865)*.9),dx:f-.5,dz:r-.93,m:1}}
    let b=9,c=9,I=0;
    V.forEach((v,i)=>{const d=Math.hypot((x-v[0])*(v[0]?1:1.12),(z-v[1])*.92);if(d<b){c=b;b=d;I=i}else if(d<c)c=d});
    return{id:I,edge:Math.min((c-b)*.5,(.865-r)*.8),dx:x-V[I][0],dz:z-V[I][1]+.1,m:0}
  };
  const dome=(r)=>.44*Math.pow(Math.max(0,1-Math.pow(r,2.3)),.72);
  {const k=parts.body=new Kit,info=(u,v)=>{const a=u*TAU,r=Math.pow(v,.85),z0=C(a),x=S(a)*W(z0)*r,z=z0*r;return{a,r,x,z,q:near(x,z,r,a)}};
   sheet(k,N,M,(u,v)=>{
     const{a,r,x,z,q}=info(u,v),g=sst(0,.022,q.edge),bump=q.m?0:.016*(1-Math.min(1,Math.hypot(q.dx,q.dz)*3)),keel=.02*Math.exp(-x*x*90)*(1-r);
     return[x,dome(r)*(1+.05*z)-.014*(1-g)+bump+keel+(q.m?.02*S((r-.865)/.135*PI):0),z]
   },
    (u,v)=>{
      const{r,x,z,q}=info(u,v),an=Math.atan2(q.dx,q.dz+.16),d=Math.hypot(q.dx,q.dz),st=nz(an*9+q.id*7,d*3+q.id),st2=nz(an*22+q.id*3,d*5),c=mixc('#3a2714','#7a5222',st);
      c.lerp(K('#c9963f'),sst(.55,.85,st)*.75);
      c.lerp(K('#22170d'),sst(.62,.9,st2)*.55);
      if(q.m)c.lerp(K('#d8bd78'),sst(.02,.0,q.edge)*.5+sst(.96,1,r)*.6);
      return c.lerp(K('#e6d29a'),(1-sst(0,.017,q.edge))*.62).multiplyScalar(.85+.3*nz(x*7+9,z*7))
    },22);
   sheet(k,N,hi?18:10,(u,v)=>{
     const a=u*TAU,r=.99*(1-v*.999),z0=C(a),x=S(a)*W(z0)*r,z=z0*r;
     return[x,.02-.21*(1-Math.pow(r/.99,3.8)),z]
   },(u,v,x,y,z)=>{
     const e=Math.min(Math.abs(x),Math.abs(((z*3.1+9.5)%1)-.5)*.3);
     return mixc('#efdfae','#b99a5a',(1-sst(0,.02,e))*.5+.25*nz(x*5+3,z*5))
   },24);
   // shoulders, hips and tail under the shell
   loft(k,[[.42,-.04,.02,.02],[.56,-.045,.4,.09],[.74,-.04,.5,.125],[.92,-.025,.38,.145],[1.07,.0,.23,.14],[1.2,.03,.15,.12]],hi?30:18,hi?16:8,()=>K('#d9c98d'),23);
   loft(k,[[-.5,-.05,.02,.02],[-.64,-.055,.34,.08],[-.8,-.055,.38,.09],[-.98,-.05,.19,.065],[-1.14,-.06,.05,.03],[-1.24,-.07,.004,.004]],18,10,()=>K('#d2c388'),23);}
  {const k=parts.head=new Kit;
  loft(k,[[-.16,-.02,.12,.1],[0,0,.135,.115],[.14,.03,.165,.145],[.27,.045,.172,.15],[.39,.03,.135,.118],[.48,.004,.075,.074],[.53,-.022,.022,.03],[.54,-.03,.001,.001]],hi?36:20,hi?30:14,(u,v,x,y,z)=>{
    const top=sst(-.02,.09,y-.02),c=mixc('#e5d8a6','#6b5a33',top);
    return c.lerp(K('#d9c48a'),sst(.46,.52,z)*.7)
  },23);
   for(const s of[-1,1]){
     k.sp(.044,s*.136,.075,.315,'#0d1512',0,.75,1,1,16);
     k.sp(.012,s*.166,.09,.325,'#ffffff',.6,1,1,1,8);
     k.add(new T.TorusGeometry(.044,.013,8,20),'#cdbb82',0,k.m(s*.142,.075,.315,0,s*(PI/2-.25)),23);
     k.sp(.008,s*.03,.028,.507,'#2a2016',0,1,1,1,6)
   }
   k.pipe([[-.1,-.042,.35],[-.06,-.04,.45],[0,-.036,.515],[.06,-.04,.45],[.1,-.042,.35]],.007,'#5a4426')}
  const skin=(u,v)=>{const c=mixc('#5b4a28','#6d5b34',nz(v*9,u*7));return c.lerp(K('#dccb94'),sst(.86,1,Math.abs(C(u*TAU)))*.55+(S(u*TAU)<-.1?.55:0))};
  // each flipper grows out of its own shoulder: thick and pale where it leaves the shell, thinning into the blade
  const arm=(root,to)=>(u,v)=>skin(u,v).lerp(K('#d9c98d'),sst(to,0,v*(1+root)-root+.05*(nz(u*8,v*14)-.5))*.9),swell=(t,w)=>Math.exp(-t*t/w/w);
  {
    const k=parts.fl=new Kit;
    fin(k,1.12,t=>.17+.05*S(t*PI*.9)-.62*Math.pow(t,1.7),t=>-.17-.13*S(Math.min(1,t*1.7)*PI)-.66*Math.pow(t,1.35),t=>.055*(1-t*.8)+.055*swell(t,.2),arm(.09,.3),23,hi?38:20,hi?14:8,1,.09)
  }
  {const k=parts.rl=new Kit;fin(k,.5,t=>.1+.03*S(t*PI)-.24*t*t+.03*swell(t,.25),t=>-.11-.13*S(t*PI*.8)-.3*t*t,t=>.038*(1-t*.8)+.042*swell(t,.3),arm(.24,.5),23,hi?22:12,hi?10:8,1,.24)}
  return parts}
/* ---------- manta ray, 6.8 across ----------
   Pointed wings swept back, a thick body with a wide mouth, two paddles beside it, pale shoulders on a near black back,
   and a white belly with spots. Two remoras ride along underneath. */
function manta(hi){
  const k=new Kit,n=hi?128:48,m=hi?40:18,W=3.4;
  // a smooth curve through heights given at places along the wing, 0 the middle and 1 the tip
  const curve=(X,Y)=>a=>{
    let i=0;
    while(i<X.length-2&&X[i+1]<a)i++;
    const g=q=>Y[Math.max(0,Math.min(Y.length-1,q))],h=X[i+1]-X[i],t=(a-X[i])/h,sl=q=>{const l=Math.max(0,q-1),r=Math.min(Y.length-1,q+1);return(g(r)-g(l))/(X[r]-X[l])*h};
    const t2=t*t,t3=t2*t;
    return(2*t3-3*t2+1)*g(i)+(t3-2*t2+t)*sl(i)+(3*t2-2*t3)*g(i+1)+(t3-t2)*sl(i+1)
  };
  const lead=curve([0,.1,.19,.3,.48,.7,.88,1],[1.5,1.5,1.4,1.12,.72,.18,-.42,-1.02]);
  const trail=curve([0,.06,.16,.32,.52,.72,.9,1],[-1.72,-1.6,-1.32,-.98,-.72,-.66,-.84,-1.06]);
  const thick=a=>.4*Math.exp(-a*a/.045)+.17*Math.pow(1-a,1.3)+.012,lift=a=>.5*Math.pow(a,2.2);
  const top=(a,q)=>thick(a)*Math.pow(Math.max(0,1-Math.pow(Math.abs(q),2.6)),.62)*(1-.18*q*(q<0?1:.4));
  // height of the belly at a point, so the mouth and gills lie on the skin
  const under=(x,z)=>{const a=Math.abs(x)/W,L=lead(a),R=trail(a);return lift(a)-.6*top(a,Math.max(-1,Math.min(1,(z-R)/(L-R)*2-1)))};
  const BACK=K('#10191f'),SLATE=K('#2b3b46'),PALE=K('#cdd6d6'),BELLY=K('#f3f4ef'),EDGE=K('#55636a'),SPOT=K('#20292e');
  const spots=Array.from({length:22},(_,i)=>[(hash(i,2)-.5)*(i<12?1.25:3.4),-.25-hash(i,5)*(i<12?.95:.6),.035+hash(i,8)*(i<12?.075:.04),hash(i,9)*3]);
  const reach=(a,wob)=>1.06-1.5*Math.pow(Math.max(0,a-.1),1.15)+.09*wob;
  // above 0 behind the front edge of the shoulder patch, a rounded corner beside the spine
  const front=(x,z)=>{
    const a=Math.abs(x)/W,wob=nz(x*2.1+30,z*2.3+7)-.5;
    const d=reach(a,wob)-z,e=(a-.125+.03*wob)*W,r=.16;
    return d<r&&e<r?r-Math.hypot(r-d,r-e):Math.min(d,e)
  };
  const back=(x,z)=>{
    const a=Math.abs(x)/W,wob=nz(x*2.1+30,z*2.3+7)-.5,fine=nz(x*9+4,z*9+61)-.5,c=BACK.clone().lerp(SLATE,.22+.5*nz(x*.9+9,z*1.1+3)*(.5+a)+.12*fine);
    // the shoulder patch: a crisp front edge that hooks in behind the head, fading out toward the tail
    const d=reach(a,wob)-z,long=.62-.5*a+.3*wob;
    const patch=front(x,z)>0?sst(long,long*.12,d)*sst(.66,.36,a+.06*wob):0;
    c.lerp(PALE,.9*patch);
    // paler wing tips along the back edge
    return c.lerp(PALE,.5*sst(.86,.97,a)*sst(.1,.02,z-trail(a)))
  };
  const belly=(x,z)=>{
    const a=Math.abs(x)/W,wob=nz(x*3+3,z*3+40)-.5,c=BELLY.clone().lerp(EDGE,.8*sst(.34,.02,z-trail(a)+.14*wob)*sst(.2,.5,a)+.6*sst(.82,1,a));
    return c.lerp(EDGE,.12*(wob+.5))
  };
  for(const s of[1,-1]){const from=k.cur.i.length;sheet(k,n,m,(u,v)=>{
    // more points where the body is thick
    const e=u*2-1,x=Math.sign(e)*(.55*Math.abs(e)+.45*e*e),a=Math.abs(x),L=lead(a),R=trail(a),q=-C(v*PI);
    return[x*W,lift(a)+s*top(a,q)*(s>0?1:.6),mix(R,L,(q+1)/2)]
  },(u,v,x,y,z)=>s>0?back(x,z):belly(x,z),24,0,s<0);
    if(s>0)cut(k,from,(x,y,z)=>front(x,z))
  }
  // the spots on its belly, no two the same shape: they lie on the skin, so they are crisp
  for(const[sx,sz,r,w]of spots)if(sz-r*1.5>trail(Math.abs(sx)/W))sheet(k,hi?18:9,1,(u,v)=>{
    const a=u*TAU,q=v*r*(1+.22*S(a*2+w)+.13*S(a*3+w*4)),x=sx+S(a)*q*(1-.25*S(w)),z=sz+C(a)*q*(1-.25*C(w));
    return[x,under(x,z)-.005,z]
  },()=>SPOT,24,0,true);
  for(const s of[-1,1]){
    // five long curved gill slits
    for(let i=0;i<5;i++){
      const z=.62-i*.2,w=.34-i*.03;
      k.pipe(Array.from({length:hi?7:4},(_,j)=>{const t=j/(hi?6:3),x=s*(.27+i*.012+w*t),Z=z-.1*t*t+.05*S(t*PI);return[x,under(x,Z)+.004,Z]}),.02,'#4c5960')
    }
    // the paddles beside the mouth: broad, curling inward, dark outside and pale inside. They start deep in the head
    const o=k.o;
    k.o=o.clone().multiply(k.m(s*.6,-.02,1.08,.1,s*-.06));
    sheet(k,hi?16:10,hi?26:12,(u,v)=>{
      const a=u*TAU,t=Math.max(0,v*1.25-.25),r=(.15+.1*S(Math.min(1,t*1.25)*PI))*Math.sqrt(Math.max(0,1-Math.pow(1-Math.min(1,v*5),2)))*Math.sqrt(Math.max(0,1-Math.pow(v,9)));
      return[S(a)*r*.2-s*.34*t*t,C(a)*r-.2*t*t-.02,v*1.16-.1*t*t]
    },(u,v)=>mixc('#121c23','#dfe5e2',s*S(u*TAU)<-.15?.82*sst(.1,.35,v):0),24);
    k.o=o;
    // eyes, out on the sides of the head
    k.sp(.085,s*.7,.02,1.3,'#1a262d',0,1,.85,1.15,hi?18:10);
    k.sp(.05,s*.752,.025,1.325,'#05090b',0,1,.95,1.1,14);
    k.sp(.013,s*.795,.045,1.345,'#ffffff',.6,1,1,1,8)
  }
  // the mouth: a wide dark slot with a pale lip
  sheet(k,hi?30:14,4,(u,v)=>{const e=u*2-1,x=e*.55,z=1.475-.05*e*e-.13*v*(1-e*e);return[x,under(x,z)-.007,z]},()=>K('#0b1318'),24);
  k.pipe(Array.from({length:hi?15:7},(_,i)=>{const e=i/(hi?14:6)*2-1,x=e*.54,z=1.335+.08*e*e;return[x,under(x,z)+.002,z]}),.022,'#c3cbc9');
  // a long thin whip of a tail
  sheet(k,8,hi?30:14,(u,v)=>{const a=u*TAU,r=.055*Math.pow(1-v,.7)+.004;return[S(a)*r+.16*S(v*3.4)*v,.04+C(a)*r-.12*v*v,-1.5-v*3.5]},(u,v)=>mixc('#141e25','#2c3942',v),24);
  fin2(k,0,.19,-1.32,.3,.36,'#141e25');
  // two remoras holding on under the body
  k.fine(()=>{
    for(const[x,z,l]of[[.36,-.55,.62],[-.2,-.95,.45]]){
      const o=k.o;
      k.o=o.clone().multiply(k.m(x,under(x,z)-.055*l-.02,z,-.05,x*.2,0,l,l,l));
      loft(k,[[-.5,0,.003,.012],[-.36,0,.03,.045],[0,0,.075,.08],[.32,.005,.07,.06],[.5,.01,.012,.01]],10,14,(u,v)=>mixc('#46545b','#a9b4b5',sst(.3,-.4,C(u*TAU))),24);
      for(const s of[-1,1])fin(k,.17,t=>.05-.1*t,t=>-.05-.13*t,.01,()=>K('#5a686e'),24,5,4,s,.3);
      k.o=o.clone().multiply(k.m(x,under(x,z)-.055*l-.02,z-.5*l,0,x*.2,PI/2,l,l,l));
      for(const s of[-1,1])fin(k,.15,t=>.03-.1*t,t=>-.06-.1*t,.008,()=>K('#5a686e'),24,5,3,s,.2);
      k.o=o
    }
  });
  return k
}
const fin2=(k,x,y,z,h,l,c='#22384a')=>sheet(k,10,10,(u,v)=>{const a=u*TAU,q=1-v*.93;return[x+S(a)*.035*q,y+h*v,z+C(a)*l*.5*q-l*.75*v*v]},()=>K(c),24);
/* A body to build on. A: cross sections [z, y, halfWidth, halfHeight] from tail to nose, shape(s, c, z, y, w, h, a) returns [x, y] on the skin.
   at(v) the section, skin(a, v) a point (a = 0 is the top), on(a, z) the same by length, aOf(y, z, side) the angle at a height. */
function torso(A,shape){
  const cr=(a,b,c,d,t)=>.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t),n=A.length-1;
  const at=v=>{const s=v*n,i=Math.min(n-1,Math.floor(s)),q=e=>A[Math.max(0,Math.min(n,e))];return[0,1,2,3].map(j=>cr(q(i-1)[j],q(i)[j],q(i+1)[j],q(i+2)[j],s-i))};
  const skin=(a,v)=>{const[z,y,w,h]=at(v),q=shape(S(a),C(a),z,y,Math.max(0,w),Math.max(0,h),a);return[q[0],q[1],z]};
  const vOf=z=>{let a=0,b=1;for(let i=0;i<22;i++){const m=(a+b)/2;at(m)[0]<z?a=m:b=m}return(a+b)/2};
  const on=(a,z)=>skin(a,vOf(z));
  const aOf=(y,z,s)=>{let a=.03,b=PI-.03;const v=vOf(z);for(let i=0;i<20;i++){const m=(a+b)/2;skin(m,v)[1]>y?a=m:b=m}return s>0?a:TAU-a};
  return{at,skin,vOf,on,aOf}
}
// how near (y, z) is to the line from a to b: 1 on it, 0 beyond w. Points are [y, z]
const streak=(y,z,a,b,w)=>{const dy=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((y-a[0])*dy+(z-a[1])*dz)/(dy*dy+dz*dz)));return sst(w,w*.25,Math.hypot(y-a[0]-dy*t,z-a[1]-dz*t))};
// a line through points [z, y]
const curve=P=>z=>{
  if(z<=P[0][0])return P[0][1];
  for(let i=1;i<P.length;i++)if(z<=P[i][0])return mix(P[i-1][1],P[i][1],sst(P[i-1][0],P[i][0],z));
  return P[P.length-1][1]
};
// an egg round (y, z), turned by a
const egg=(y,z,y0,z0,h,l,a)=>{
  const c=C(a),s=S(a),dz=z-z0,dy=y-y0,p=(dz*c+dy*s)/l,q=(dy*c-dz*s)/h;
  return(1-Math.hypot(p,q*(1+.25*p)))*h
};
// a brush stroke that bends from a by b to c, points [y, z], w wide at the start, halfway and at the end, with round ends
const stroke=(a,b,c,w)=>{
  const P=Array.from({length:17},(_,i)=>{
    const t=i/16,q=1-t,at=n=>q*q*a[n]+2*q*t*b[n]+t*t*c[n];
    return[at(0),at(1),q*q*w[0]+2*q*t*w[1]+t*t*w[2]]
  }),most=Math.max(...w)+.1,z0=Math.min(a[1],c[1])-most,z1=Math.max(a[1],c[1])+most;
  return(y,z)=>{
    if(z<z0||z>z1)return-.1; // far from it
    let d=-.1;
    for(let i=1;i<P.length;i++){
      const[A,B]=[P[i-1],P[i]],dy=B[0]-A[0],dz=B[1]-A[1],t=Math.max(0,Math.min(1,((y-A[0])*dy+(z-A[1])*dz)/(dy*dy+dz*dz)));
      d=Math.max(d,mix(A[2],B[2],t)-Math.hypot(y-A[0]-dy*t,z-A[1]-dz*t))
    }
    return d
  }
};
// two shapes in one, with the corner between them r wide filled in
const melt=(a,b,r)=>{
  const h=Math.max(0,r-Math.abs(a-b))/r;
  return Math.max(a,b)+h*h*r/4
};
/* ---------- bottlenose dolphin, 3 long ----------
   A dark cape over the back that dips under the fin, with a faint pale sweep drawn into it from behind the eye, gray sides, a pale belly,
   and a dark stripe from the eye to the flipper. The shades lie close together and melt into each other, as on a real one: with crisp
   edges they looked painted on (Tyler, Jan 1 2027). Only the killer whales are crisp. */
function dolphin(hi){
  const k=new Kit;
  // the mouth: nearly straight along the beak, and turned up at its corner in the smile
  const lip=curve([[1,-.03],[1.1,-.046],[1.2,-.078],[1.28,-.09],[1.42,-.092],[1.56,-.086]]);
  const B=torso([[-1.5,.02,.002,.002],[-1.43,.02,.03,.05],[-1.24,.02,.05,.115],[-1,.02,.088,.155],[-.7,.015,.15,.215],[-.3,.002,.252,.29],[.1,0,.315,.332],[.45,-.002,.318,.326],[.72,-.002,.285,.298],[.9,0,.25,.268],[1.03,.005,.215,.24],[1.13,.008,.177,.208],[1.2,-.002,.143,.17],[1.25,-.026,.113,.128],[1.29,-.056,.096,.097],[1.36,-.077,.084,.075],[1.44,-.085,.074,.064],[1.505,-.09,.06,.051],[1.55,-.09,.035,.031],[1.565,-.09,.002,.002]],(s,c,z,y,w,h)=>{
    const Y=y+c*h,d=Y-lip(z),j=sst(1.17,1.26,z)*sst(1.562,1.54,z),r=1-.07*j*Math.exp(-d*d*14000);
    // a ridge along the tail, above and below, a crease where the beak meets the forehead, and cheeks behind the smile
    const thin=1-.35*sst(-.7,-1.2,z)*Math.pow(Math.abs(c),3),crease=1-.1*Math.exp(-Math.pow((z-1.283)/.02,2))*sst(-.35,.4,c);
    const cheek=1+.05*Math.exp(-Math.pow((z-1.02)/.09,2)-Math.pow((Y+.05)/.06,2));
    return[s*w*r*thin*crease*cheek,y+c*h*r*crease]
  });
  const CAPE=K('#33485a'),SLATE=K('#456070'),SIDE=K('#778f9c'),MIST=K('#8fa5af'),BELLY=K('#eef0eb'),PINK=K('#efd3ca'),INK=K('#22303b');
  const wob=(y,z)=>.014*(nz(z*4+40,y*5+9)-.5)+.006*(nz(z*13+5,y*13+30)-.5);
  const low=curve([[-1.5,.02],[-1.2,.05],[-.85,.14],[-.45,.15],[-.1,.075],[.2,.125],[.6,.16],[.95,.13],[1.1,.105],[1.24,.05],[1.29,-.005],[1.4,-.045],[1.56,-.06]]);
  const belly=curve([[-1.5,-.3],[-1.05,-.13],[-.7,-.13],[-.3,-.15],[.1,-.165],[.5,-.14],[.8,-.115],[1,-.097],[1.1,-.085],[1.2,-.088],[1.56,-.095]]);
  const sweep=stroke([.03,.95],[.07,.45],[.25,-.04],[.001,.075,hi?.014:.04]);
  const toFin=stroke([-.02,1.05],[-.05,.9],[-.15,.68],[.012,.017,.03]);
  const mask=(x,y,z)=>Math.abs(x)<.02?-.1:toFin(y,z);
  sheet(k,hi?92:40,hi?160:62,(u,v)=>B.skin(u*TAU,v),(u,v,x,y,z)=>{
    const m=nz(z*3+40,y*7+x*3+9),f=nz(z*16+5,y*18+x*8+30),Y=y+wob(y,z)*1.6,blaze=sst(-.075,.05,sweep(y,z));
    // from the sides up into the back, and down into the belly. By the beak there is less room, so it goes quicker
    const up=sst(-.075,.085,Y-low(z)),near=mix(1,.35,sst(.95,1.25,z)),line=Math.min(belly(z),lip(z)+.02),down=sst(-.1*near,.05*near,line-Y);
    const c=SIDE.clone().lerp(MIST,sst(.1,-.13,y+.03*(m-.5))*.7+.12*(f-.5));
    c.lerp(SLATE.clone().lerp(CAPE,sst(.08,.27,y)+.16*(f-.5)),up*(1-.5*blaze));
    c.lerp(BELLY.clone().lerp(PINK,sst(-.17,-.3,y)*sst(-.9,0,z)*(.25+.4*m)),down);
    return c.lerp(INK,.74*sst(-.016,.012,mask(x,y,z)))
  },24);
  const edge=(u,v)=>SLATE.clone().lerp(CAPE,.35+.5*sst(.1,.9,v)+.3*(nz(v*9+3,u*7)-.5));
  for(const s of[-1,1]){
    // the line of the mouth
    k.pipe([1.1,1.14,1.18,1.22,1.26,1.3,1.38,1.46,1.52,1.55,1.566].map(z=>{
      if(z>1.56)return[0,-.088,z];
      const q=B.on(B.aOf(lip(z),z,s),z);
      return[q[0]+s*.0015,q[1],z]
    }),.0046,'#15202a');
    // the eye sits at the end of the stripe, with lids over and under it
    const[ex,ey,ez]=B.on(B.aOf(-.004,1.07,s),1.07);
    k.sp(.04,ex-s*.0225,ey,ez+.006,'#2c3b47',0,.7,.8,1.2,hi?20:10);
    k.sp(.0245,ex-s*.0035,ey-.001,ez+.006,'#3b2618',0,.48,.95,1.12,hi?18:8);
    k.sp(.0175,ex+s*.0015,ey-.001,ez+.0065,'#05080a',0,.5,.95,1.1,hi?16:8);
    k.sp(.0052,ex+s*.008,ey+.008,ez+.012,'#ffffff',.8,1,1,1,8);
    const o=k.o;
    // flippers: bent back, pointed, pale underneath
    k.o=o.clone().multiply(k.m(s*.215,-.165,.6,0,s*.45,s*-.55));
    fin(k,.55,t=>.145+.035*S(t*PI*.8)-.4*Math.pow(t,1.9),t=>-.135+.05*S(t*PI)-.175*t*t,.042,(u,v)=>edge(u,v).lerp(MIST,sst(.05,-.5,S(u*TAU))*.5),24,hi?28:9,hi?10:5,s,.3);
    // flukes: swept back to points, with a notch in the middle
    k.o=o.clone().multiply(k.m(0,.02,-1.36));
    fin(k,.5,t=>.19-.06*t-.5*Math.pow(t,1.8),t=>-.1-.15*S(Math.min(1,t*2.6)*PI/2)+.035*S(t*PI)-.16*t*t,.042,(u,v)=>edge(u,v).lerp(MIST,sst(0,-.6,S(u*TAU))*.35),24,hi?28:9,hi?10:5,s,.12);
    k.o=o
  }
  const o=k.o,q=t=>Math.pow(1-t,.75);
  k.o=o.clone().multiply(k.m(0,.295,-.02,0,0,PI/2));
  fin(k,.36,t=>.26*q(t)-.38*t*t,t=>-.23*q(t)-.4*t*t+.03*S(t*PI),.042,(u,v)=>edge(u,v*.8),24,hi?26:9,hi?10:5,1,.2);
  k.o=o;
  const[bx,by,bz]=B.on(0,.93);
  k.sp(.026,bx,by-.006,bz,'#10181f',0,1.15,.35,.7,12);
  k.sp(.022,bx,by-.002,bz+.013,'#4b6372',0,1.2,.4,.55,10);
  return k
}
/* ---------- sharks, built 3.4 long ---------- kind: 'hammer' a scalloped hammerhead, 'reef' a blacktip reef shark, 'bull' a stocky, grumpy one
   with a heavy brow, a mouth that turns down and an old scratch or two (js/game/grumpy.js). bite: its mouth can open. Then k.bite says for every
   corner how far it turns with the jaws (ang, on MAW [height, z]) and how far its tooth comes out (off); `gape` moves them */
const MAW=[-.03,1];
function shark(kind,hi,bite){
  const k=new Kit,H=kind=='hammer',G=kind=='bull',nose=H?1.42:1.68;
  const P=[[-1.32,.075,.004,.004],[-1.24,.07,.034,.05],[-1.05,.055,.062,.08],[-.75,.035,.112,.14],[-.35,.01,.178,.215],[.1,0,.23,.272],[.5,-.004,.24,.272],[.85,0,.212,.228]];
  if(G)for(const p of P){const f=sst(-1.1,-.2,p[0]);p[2]*=1+.24*f;p[3]*=1+.24*f}
  const B=torso(P.concat(G?[[1.1,.006,.25,.235],[1.3,.006,.208,.18],[1.46,.006,.15,.115],[1.56,.004,.085,.058],[1.6,.004,.004,.004]]:H?[[1.08,.004,.165,.165],[1.24,.004,.13,.112],[1.36,.004,.1,.07],[1.42,.004,.01,.01]]:[[1.12,.006,.172,.17],[1.34,.012,.128,.118],[1.53,.016,.08,.066],[1.64,.016,.036,.03],[1.68,.016,.002,.002]]),(s,c,z,y,w,h)=>{
    const keel=1+.25*sst(-.95,-1.15,z)*Math.pow(Math.abs(s),6);
    return[s*w*keel,y+c*h*(c<0?1-.16*sst(.3,1.1,z):1)]
  });
  const TOP=K(G?'#343b42':H?'#49525a':'#66604f'),SIDE=K(G?'#66707a':H?'#8f999e':'#a89c80'),BELLY=K('#f5f3ec'),INK=K('#15181b');
  const SCAR=K('#c3c8c6'),SCARS=[[[.16,.5],[.02,.28],.012],[[.13,.42],[-.01,.2],.01],[[.1,1.06],[.04,1.2],.009]]; // from another argument, long healed
  // the reef shark's white flash: the white of the belly climbs in a crisp line toward the tail and drops again in a round end
  const flash=H||G?null:(x,y,z)=>{
    const t=(.55-z)/1.36;
    return t<0||t>1?-.05:-.13+.225*Math.pow(t,.9)*Math.sqrt(Math.max(0,1-Math.pow(t,9)))-y
  };
  // dark above and white below meet in a crisp, slightly wavy line, higher on the head and the tail
  const line=curve(G?[[-1.3,.03],[-.9,-.02],[-.3,-.07],[.4,-.085],[.9,-.075],[1.6,-.045]]:[[-1.3,.05],[-.9,.02],[-.35,-.025],[.3,-.045],[.9,-.035],[1.35,0]]);
  const shade=flash?(x,y,z)=>Math.max(flash(x,y,z),curve([[-1.3,.02],[-.8,-.06],[0,-.13],[.6,-.085],[1.1,-.04],[1.68,.004]])(z)-y)
    :(x,y,z)=>line(z)+.03*(nz(z*3+60,y*3+x*2+12)-.5)+.012*(nz(z*11+8,y*9+44)-.5)-y;
  const skin=(u,v,x,y,z)=>{
    const m=nz(z*3.4+60,y*6+x*4+12),f=nz(z*18+8,y*20+x*14+44),h=y+.05*(m-.5)+.016*(f-.5),c=TOP.clone().lerp(SIDE,sst(.22,-.02,h));
    c.multiplyScalar(.92+.16*f);
    return shade(x,y,z)>0?BELLY.clone().lerp(SIDE,.07*f+.06*sst(-.1,0,y)):c
  };
  sheet(k,hi?72:28,hi?104:36,(u,v)=>B.skin(u*TAU,v),skin,24);
  cut(k,0,shade);
  // a mouth that opens: the skin is slit along the line of the mouth, and what lies behind it belongs to the lower jaw
  const WIDE=1.02,slit=q=>1.235+.145*(1-q*q),drop=(q,z)=>.74*sst(0,.5,1-Math.abs(q))*sst(.84,1.24,z),J=new Map;
  if(bite){
    const A=k.cur,of=u=>(u*TAU-PI)/WIDE;
    const f=(x,y,z,u)=>{const q=of(u);return Math.min(slit(q)-z,z-.8,(1-Math.abs(q))*.4)};
    cut(k,0,f);
    for(let n=0;n<A.i.length;n+=3){
      const t=[0,1,2].map(i=>A.i[n+i]),m=(a,w,o)=>t.reduce((e,i)=>e+a[i*w+o],0)/3;
      if(f(0,0,m(A.p,3,2),m(A.u,2,0))>0)for(const i of t)J.set(i,drop(of(A.u[i*2]),A.p[i*3+2]))
    }
  }
  if(G)for(const[a,b,w]of SCARS)limb(k,[0,1,2,3,4,5,6].map(n=>{
    const t=n/6,z=mix(a[1],b[1],t),[x,y]=B.on(B.aOf(mix(a[0],b[0],t),z,1),z);
    return[x-w*.45,y,z,w*.62*Math.sqrt(Math.max(.02,S(t*PI)))]
  }),6,3,()=>SCAR.clone().lerp(SIDE,.35));
  // the black tips of a reef shark end in a clean line that bows a little.
  const edge=t0=>(x,y,z,u,v)=>v-t0-.035-.03*C(u*TAU);
  const tip=(t0,ink)=>{
    const f=(u,v,x,y,z)=>{
      const up=S(u*TAU),c=TOP.clone().lerp(SIDE,.5*nz(v*9+3,u*7));
      if(ink=='under')c.lerp(BELLY,sst(.1,-.35,up)*.9);
      if(f.edge)return f.edge(x,y,z,u,v)>0?c.lerp(INK,.95):c;
      return c.lerp(INK,sst(t0,t0+.07,v+.03*(nz(u*9,v*12)-.5))*(G?.35:.55))
    };
    f.edge=H||G?null:edge(t0);
    return f
  };
  const put=(x,y,z,ry,rz,L,lead,trail,th,col,side=1,root=.2)=>{
    const o=k.o;
    k.o=o.clone().multiply(k.m(x,y,z,0,ry,rz));
    const from=k.cur.i.length;
    fin(k,L,lead,trail,th,col,24,hi?16:8,hi?7:5,side,root);
    if(col.edge)cut(k,from,col.edge);
    k.o=o
  };
  // the tall fin on the back, a small one behind it, one below, and the tail with its long upper half
  const D0=H?.56:G?.47:.4,Q=G?1.14:1;
  put(0,G?.29:.235,.36,0,PI/2,D0,t=>.24-.32*t-.2*t*t,t=>-.2-.05*t+.09*S(t*PI)-.33*t*t,.036,tip(H?.93:.62));
  put(0,.1,-.8,0,PI/2,H?.13:.15,t=>.1-.16*t,t=>-.09-.16*t,.018,tip(.7),1,.35);
  put(0,-.02,-.78,0,-PI/2,.17,t=>.1-.16*t,t=>-.08-.15*t,.018,tip(.7),1,.4);
  put(0,.06,-1.2,0,PI/2,.74,t=>.13-.86*t,t=>-.07-.62*t-.24*S(Math.min(1,t*1.25)*PI)*(1-t)-.17*t*t,.034,tip(.9),1,.12);
  put(0,.08,-1.2,0,-PI/2,.36,t=>.12-.5*t,t=>-.1-.16*t-.24*t*t-.08*S(t*PI),.032,tip(.72),1,.2);
  for(const s of[-1,1]){
    put(s*(G?.21:.17),-.1,.62,s*.38,s*(G?-.46:-.36),H?.52:.6*Q,t=>.17-.18*t-.27*t*t,t=>-.15+.1*S(t*PI)-.3*t*t,.034,tip(H?.95:.82,'under'),s,.25);
    put(s*.08,-.14,-.42,s*.4,s*-.5,.2,t=>.1-.14*t,t=>-.1-.13*t,.02,tip(H?.98:.8,'under'),s,.35);
    // five gill slits
    for(let i=0;i<5;i++){
      // a slit that is widest in the middle, with a pale lip behind it
      const z=.98-i*.062,p=[0,1,2,3,4,5,6].map(n=>{
        const t=n/6,q=z+.02*(t-.5)*(t-.5)*4-.012;
        return[...B.on(B.aOf(mix(i==0||i==4?.075:.09,-.07,t),q,s),q),Math.sqrt(Math.max(.02,S(t*PI)))]
      });
      limb(k,p.map(([x,y,q,w])=>[x-s*.0045,y,q,.0085*w]),hi?8:5,hi?3:1,()=>K('#16191b'));
      if(hi)limb(k,p.map(([x,y,q,w])=>[x-s*.0045,y,q-.0085,.0075*w]),6,3,()=>SIDE.clone())
    }
    if(!H){
      const E0=G?1.33:1.36,[ex,ey,ez]=B.on(B.aOf(.036,E0,s),E0);
      k.sp(.03,ex-s*.011,ey,ez,'#d9d3b8',0,.6,.85,1.1,hi?16:10);
      k.sp(.021,ex-s*.001,ey,ez+.001,'#0b0e10',0,.6,.9,1.02,hi?16:10);
      k.sp(.006,ex+s*.013,ey+.008,ez+.009,'#ffffff',.7,1,1,1,8);
      k.sp(.009,...B.on(B.aOf(-.03,1.57,s),1.57),'#2b2c2a',0,.7,.6,1.3,8)
    }
  }
  if(H){
    // the hammer: a wing across the front, scalloped along its edge, an eye at each end
    const lead=t=>1.6-.2*t*t+.02*C(t*PI*4)*(1-Math.pow(Math.abs(t),6))-.022*Math.exp(-t*t*260),back=t=>1.2+.06*Math.abs(t)-.05*Math.exp(-t*t*9);
    const from=k.cur.i.length,low=(x,y)=>-.018+.02*(nz(x*9+3,7)-.5)-y;
    sheet(k,hi?36:12,hi?72:26,(u,v)=>{
      const a=u*TAU,t=v*2-1,e=Math.pow(Math.max(0,1-Math.pow(Math.abs(t),10)),.5),l=lead(t),b=back(t),c=C(a);
      return[t*.56,.006+S(a)*(.056-.012*Math.abs(t))*e*(1-.25*c),(l+b)/2+c*(l-b)/2*e]
    },(u,v,x,y,z)=>{
      const f=nz(z*18+8,x*16+44);
      return low(x,y)>0?BELLY.clone().lerp(SIDE,.08*f):TOP.clone().lerp(SIDE,.25+.35*nz(x*5+9,z*6)).multiplyScalar(.92+.16*f)
    },24);
    cut(k,from,low);
    for(const s of[-1,1]){
      k.sp(.045,s*.545,.004,1.365,SIDE.getStyle(),0,.75,.85,1.2,hi?16:10);
      k.sp(.03,s*.566,.006,1.37,'#e2dcc0',0,.6,.9,1.05,hi?16:10);
      k.sp(.021,s*.575,.006,1.372,'#0b0e10',0,.6,.95,1,hi?16:10);
      k.sp(.006,s*.587,.014,1.381,'#ffffff',.7,1,1,1,8);
      k.sp(.01,s*.4,-.004,1.468,'#2b2c2a',0,1.5,.5,.6,8)
    }
  }
  if(G)for(const s of[-1,1]){
    // the brow: a heavy fold that comes down toward the nose and covers the top of the eye
    const b=[[.106,1.15,.002],[.098,1.21,.017],[.084,1.27,.026],[.068,1.33,.027],[.05,1.385,.02],[.036,1.43,.002]].map(([y,z,r])=>{const[a,h,e]=B.on(B.aOf(y,z,s),z);return[a-s*.004,h,e,r]});
    limb(k,b,hi?12:6,hi?5:2,(u,v,x,y,z)=>{const m=nz(z*18+8,y*20+x*14+44);return TOP.clone().multiplyScalar(.8+.2*m)},24,.8)
  }
  // a mouth that turns up at the corners, or down, for the grumpy one
  const mz=H?1.12:G?1.26:1.36,mw=H?.1:.1,pts=[];
  for(let i=0;i<=8;i++){const t=i/4-1,z=mz+(1-t*t)*.1,a=PI-(G?1.5*t-.95*t*t*t:t*(H?.75:.95));pts.push(B.on(a,z).map((q,j)=>j==1?q-.001:q))}
  if(!bite){
    k.pipe(pts,G?.0085:.0065,'#3a2f2d');
    return k
  }
  const A=k.cur,out=new Map,count=()=>A.p.length/3,onLip=q=>B.on(PI+q*WIDE,slit(q)),GUM=K('#a8666a'),THROAT=K('#1c0f12'),TOOTH=K('#fffdf4');
  // the lips
  for(const low of[0,1]){
    const from=count(),L=[];
    for(let i=-8;i<=8;i++)L.push([...onLip(i/8),.0095]);
    limb(k,L,hi?8:5,hi?3:2,()=>K('#4a4344'));
    if(low)for(let i=from;i<count();i++)J.set(i,drop(A.u[i*2+1]*2-1,A.p[i*3+2]))
  }
  k.sp(.007,0,.004,1.594,TOP.getStyle(),0,1,1,1,8); // the tip of the nose, which now shows from below
  // inside: from the upper lip back along the roof to the throat, and out again over the floor to the lower lip
  const from=count();
  for(const back of[false,true])sheet(k,hi?30:14,hi?20:12,(u,v)=>{
    const q=u*2-1,[x,y,z]=onLip(q),d=S(v*PI),low=v>.5;
    return[x*(1-.45*d*d),y+(low?.045*d*d:.062*S(Math.min(1,d*1.6)*PI/2))*(1-q*q*.6)+.02*d,mix(z,Math.min(z,1.03),d)]
  },(u,v)=>GUM.clone().lerp(THROAT,sst(.25,.85,S(v*PI))),24,0,back);
  for(let i=from;i<count();i++)if(A.u[i*2+1]>.5)J.set(i,(1-.06*S(A.u[i*2+1]*PI))*drop(A.u[i*2]*2-1,A.p[i*3+2])*sst(.5,.6,A.u[i*2+1]));
  // the teeth stay in the gums until the mouth opens
  for(const low of[0,1])for(const row of hi?[0,1]:[0]){
    const n=low?17:19;
    for(let i=0;i<n;i++){
      const q=((i+.5+row*.5)/n*2-1)*.86,[x,y,z]=onLip(q),from=count(),l=(low?.046:.056)*(1-.45*q*q)*(1-.25*row),w=(low?.0095:.0155)*(1-.3*q*q),a=q*1.15;
      if(Math.abs(q)>.88)continue;
      sheet(k,5,3,(u,v)=>{
        const e=u*TAU,c=w*(1-v)+.0004,X=C(e)*c,Z=S(e)*c*.5;
        return[x*(.95-.07*row)+X*C(a)+Z*S(a),y+.008,z-.012-.02*row-X*S(a)+Z*C(a)]
      },()=>TOOTH,24,0,!low);
      for(let j=from;j<count();j++){
        const v=A.u[j*2+1],e=A.u[j*2]*TAU,X=C(e)*.5,Z=S(e);
        A.n.splice(j*3,3,...new T.Vector3(X*C(a)+Z*S(a),(low?1:-1)*.25,-X*S(a)+Z*C(a)).normalize().toArray()); // it is still flat here
        out.set(j,[0,(low?1:-1)*l*v,-.012*v]);
        if(low)J.set(j,drop(q,z))
      }
    }
  }
  const ang=new Float32Array(count()),off=new Float32Array(count()*3);
  for(let i=0;i<ang.length;i++){
    const j=J.get(i)||0;
    ang[i]=j-.26*sst(1,1.3,A.p[i*3+2])*(1-Math.min(1,j/.74));
    if(out.has(i))off.set(out.get(i),i*3)
  }
  k.bite={ang,off};
  return k
}
// opens the mouth of a shark that was made with bite: g from 0, shut, to 1
function gape(geo,b,g){
  const P=geo.attributes.position,N=geo.attributes.normal;
  b.p||=P.array.slice();
  b.n||=N.array.slice();
  b.L||=[...b.ang.keys()].filter(i=>b.ang[i]||b.off[i*3+1]);
  const t=sst(0,.35,g),p=P.array,n=N.array;
  for(const i of b.L){
    const a=b.ang[i]*g,c=C(a),s=S(a),j=i*3,y=b.p[j+1]+b.off[j+1]*t-MAW[0],z=b.p[j+2]+b.off[j+2]*t-MAW[1],u=b.n[j+1],w=b.n[j+2];
    p[j+1]=MAW[0]+y*c-z*s;
    p[j+2]=MAW[1]+y*s+z*c;
    n[j+1]=u*c-w*s;
    n[j+2]=u*s+w*c
  }
  P.needsUpdate=N.needsUpdate=true
}
/* ---------- crab, shell .37 wide ----------
   A rock crab with a grooved shell, jointed legs and one claw bigger than the other. geo.lg tells the graphics card what
   each point belongs to: (1 leg, how far down the leg, its turn in the walk), (2 claw), (3 moving finger, hinge y, hinge z). */
/* a rounded limb through points [x,y,z,radius], tall: how much higher than wide its section is */
function limb(k,P,nu,step,col,kind=24,tall=1){
  const cr=(a,b,c,d,t)=>.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t),n=P.length-1;
  const at=v=>{const s=v*n,i=Math.min(n-1,Math.floor(s)),q=e=>P[Math.max(0,Math.min(n,e))];return[0,1,2,3].map(j=>cr(q(i-1)[j],q(i)[j],q(i+1)[j],q(i+2)[j],s-i))};
  const w=new T.Vector3,d=new T.Vector3,e=new T.Vector3,up=new T.Vector3;
  sheet(k,nu,n*step,(u,v)=>{
    const c=at(v),a=u*TAU,r=Math.max(0,c[3]);
    d.fromArray(at(Math.min(1,v+.01))).sub(w.fromArray(at(Math.max(0,v-.01)))).normalize();
    e.set(d.z,0,-d.x).normalize();
    up.crossVectors(d,e);
    return[0,1,2].map(j=>c[j]+(e.getComponent(j)*S(a)+up.getComponent(j)*C(a)*tall)*r)
  },col,kind)
}
// o.kit: put it in this kit instead, as food (food.js). Then it has no steps of its own
function crab(hi=true,o={}){
  const k=o.kit||new Kit,L=[],tag=(f,build)=>{build();while(L.length<k.A.p.length)L.push(...f)},g2=(x,m,w)=>Math.exp(-(x-m)*(x-m)/w/w);
  const RED=K('#a8321b'),DEEP=K('#6b1c16'),SUN=K('#e8703a'),PALE=K('#f0d3a4'),TIP=K('#2b1614');
  // the outline: broad in front with a row of teeth, narrow behind
  const rim=a=>{
    const c=C(a),f=Math.abs(a>PI?a-TAU:a),t=sst(.5,.7,f)*sst(1.65,1.45,f),w=1+.055*t*Math.abs(((f-.5)/.2%1+1)%1*2-1);
    return[S(a)*.186*(1-.3*sst(.1,-1,c))*w,(c>0?.118:.112)*Math.sign(c)*Math.pow(Math.abs(c),.8)*w+.012]
  };
  // swellings and grooves of the back, x and z from -1 to 1
  const lumps=(x,z)=>{
    const a=Math.abs(x);
    return .012*g2(a,.42,.2)*g2(z,.28,.3)+.013*g2(a,0,.2)*g2(z,.1,.32)+.01*g2(a,.45,.22)*g2(z,-.42,.26)-.012*g2(a,.21+.12*z*z,.045)*sst(-.75,-.3,z)*sst(.8,.4,z)-.008*g2(z,-.14+.25*a,.05)*sst(.9,.5,a)
  };
  tag([0,0,0],()=>{
    sheet(k,hi?72:36,hi?26:13,(u,v)=>{const a=u*TAU,r=Math.pow(v,.8),[X,Z]=rim(a);return[X*r,.1+.068*Math.pow(Math.max(0,1-Math.pow(r,2.6)),.8)+lumps(S(a)*r,C(a)*r)*sst(1,.85,r),Z*r]},
      (u,v,x,y,z)=>{
        const a=u*TAU,r=Math.pow(v,.8),l=lumps(S(a)*r,C(a)*r),c=RED.clone().lerp(DEEP,.75*nz(x*30+9,z*30+4));
        c.lerp(SUN,sst(.0,.012,l)*.55+sst(.8,1,r)*.5);
        c.lerp(DEEP,sst(0,-.007,l)*.8);
        c.lerp(PALE,sst(.76,.8,nz(x*75+3,z*75+20))*.6+sst(.965,1,r)*.55);
        return c
      },24);
    sheet(k,hi?72:36,hi?8:5,(u,v)=>{const a=u*TAU,r=1-v*.999,[X,Z]=rim(a);return[X*r,.1-.05*(1-Math.pow(r,3)),Z*r]},(u,v)=>PALE.clone().lerp(SUN,sst(.35,.0,v)*.8).lerp(RED,.15*S(v*60)),24);
    for(const s of[-1,1]){
      // mouth plates, feelers and stalked eyes
      k.sp(.017,s*.015,.079,.113,'#d98a58',0,.85,1.25,.5,10);
      k.sp(.012,s*.035,.082,.111,'#c56a3e',0,.8,1.2,.5,8);
      k.pipe([[s*.018,.103,.122],[s*.03,.13,.17],[s*.06,.145,.215]],.0022,'#e79a62');
      k.pipe([[s*.012,.1,.124],[s*.014,.112,.146],[s*.02,.106,.16]],.003,'#c56a3e');
      limb(k,[[s*.042,.105,.1,.012],[s*.045,.128,.118,.0085],[s*.05,.15,.128,.009],[s*.051,.158,.13,.001]],8,3,()=>SUN,24);
      k.sp(.0145,s*.051,.16,.131,'#0c0f12',0,1,1.1,1,12);
      k.sp(.0042,s*.056,.167,.142,'#ffffff',.7,1,1,1,6)
    }
  });
  for(const s of[-1,1])for(let i=0;i<4;i++){
    // hip, thigh, knee, shin, a pinch at each joint, and a dark pointed toe
    const t=[.42,.1,-.24,-.62][i],l=[.94,1.06,1.02,.84][i],c=C(t),q=S(t),x0=.128-(i==3?.03:0),z0=.062-i*.043;
    const P=[[-.035,.09,.006],[.035,.106,.0185],[.088,.146,.021],[.128,.168,.015],[.138,.169,.0115],[.158,.163,.0165],[.182,.144,.013],[.19,.136,.0105],[.212,.103,.0135],[.236,.064,.0095],[.242,.054,.0075],[.254,.03,.0068],[.262,-.004,.0008]].map(([d,y,r])=>[s*(x0+d*l*c),y,z0+d*l*q,r*(i==3?.88:1)]);
    const v0=L.length/3;
    tag([1,0,0],()=>limb(k,P,hi?8:6,hi?2:1,(u,v)=>{
      const j=Math.min(...[4,7,10].map(e=>Math.abs(v*12-e))),c=RED.clone().lerp(DEEP,.55*nz(v*30+i*5,u*6)*(.6+.4*C(u*TAU)));
      c.lerp(SUN,.3+.35*S(v*40));
      c.lerp(PALE,sst(.6,.1,j)*.65);
      return c.lerp(TIP,sst(.86,.93,v))
    },24,1.3));
    // bend from the hip: nothing moves where the leg meets the body
    for(let n=v0;n<L.length/3;n++)L[n*3+1]=sst(.02,.22,Math.hypot(k.A.p[n*3]-s*x0,k.A.p[n*3+2]-z0)),L[n*3+2]=((i+(s>0?0:1))%2)*PI+i*.35
  }
  for(const s of[-1,1]){
    const m=s>0?1.16:.92,W=[s*.196,.106,.176],p=(x,y,z,r)=>[W[0]+s*x*m,W[1]+y*m,W[2]+z*m,r*m];
    const skin=(u,v)=>{const c=RED.clone().lerp(SUN,.35+.45*nz(v*16+s*4,u*9));c.lerp(PALE,sst(.2,-.9,C(u*TAU))*.6);return c.lerp(PALE,sst(.79,.82,nz(v*46,u*22))*.6)};
    const horn=(u,v)=>PALE.clone().lerp(TIP,sst(.45,.8,v));
    tag([2,0,0],()=>{
      limb(k,[[s*.085,.092,.045,.008],[s*.15,.108,.095,.026],[s*.192,.122,.122,.024],[s*.202,.12,.136,.016],[s*.204,.115,.15,.022],[...W.slice(0,2),.172,.014]],hi?12:7,hi?4:2,skin,24,1.05);
      limb(k,[p(0,0,-.008,.011),p(.004,.002,.014,.028),p(.004,.004,.05,.038),p(-.002,.002,.084,.034),p(-.008,-.008,.106,.022),p(-.012,-.012,.114,.0165)],hi?16:8,hi?5:2,skin,24,1.28);
      limb(k,[p(-.01,-.011,.104,.018),p(-.016,-.014,.128,.0145),p(-.028,-.01,.158,.0095),p(-.042,.002,.18,.001)],hi?10:6,hi?4:2,horn,24,1.1);
      for(let i=0;i<4;i++)k.sp(.0042*m,...p(-.0145-i*.0045,-.0005,.122+i*.011,0).slice(0,3),'#f0d3a4',0,1,1,1,6)
    });
    const h=p(-.006,.024,.092,0);
    tag([3,h[1],h[2]],()=>{
      limb(k,[p(-.004,.018,.084,.01),p(-.008,.028,.1,.0175),p(-.016,.034,.128,.0135),p(-.03,.028,.16,.009),p(-.044,.012,.184,.001)],hi?10:6,hi?4:2,horn,24,1.05);
      for(let i=0;i<3;i++)k.sp(.004*m,...p(-.0155-i*.005,.0205-i*.0005,.126+i*.012,0).slice(0,3),'#f0d3a4',0,1,1,1,6)
    })
  }
  if(o.kit)return;
  const g=k.geo();
  g.setAttribute('lg',new T.Float32BufferAttribute(L,3));
  return g
}
/* ---------- humpback whale, 14.6 long ----------
   Long white-edged flippers, grooves under the throat, knobs on the head. The graphics card bends it (`whale` in graphics.js). */
function whale(hi=true){
  const k=new Kit,TAIL=-6.9,A=[[-6.9,.25,.02,.02],[-6.7,.25,.11,.3],[-6,.22,.18,.42],[-5,.15,.34,.58],[-3.6,.05,.68,.86],[-2,-.02,1.1,1.18],[0,-.05,1.46,1.48],[1.8,-.08,1.62,1.6],[3.4,-.14,1.55,1.48],[4.8,-.2,1.32,1.2],[6,-.22,1,.88],[6.9,-.2,.6,.5],[7.3,-.18,.26,.21],[7.42,-.18,.01,.01]];
  const cr=(a,b,c,d,t)=>.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t),n=A.length-1;
  const at=v=>{const s=v*n,i=Math.min(n-1,Math.floor(s)),q=e=>A[Math.max(0,Math.min(n,e))];return[0,1,2,3].map(j=>cr(q(i-1)[j],q(i)[j],q(i+1)[j],q(i+2)[j],s-i))};
  const lip=z=>-.28-.34*sst(6.4,3.9,z)-.25*sst(4.6,3.7,z); // height of the mouth line
  const groove=(a,z)=>{const f=Math.abs(a>PI?a-TAU:a);return sst(1.95,2.15,f)*sst(-.9,.4,z)*sst(7,6.2,z)*(.5-.5*C(f*30))}; // 0 on a ridge, 1 deep in a pleat
  const skinAt=(a,v)=>{
    let[z,y,w,h]=at(v),c=C(a),s=S(a),X=s*Math.max(0,w),Y=c*Math.max(0,h);
    if(c>0)Y*=1-.3*sst(3.6,5.6,z);                                  // a flat top to the head
    else Y*=1+.1*sst(1,3.5,z)*sst(7,5.4,z);                         // and a full throat
    Y+=.05*Math.max(0,c)*sst(-2.7,-3.2,z)*sst(-6.3,-5.7,z)*Math.abs(S(z*4.6)); // knuckles along the tail
    const d=y+Y-lip(z),j=sst(3.6,4.3,z);
    X*=1+.07*j*sst(.04,-.12,d);                                     // the lower jaw is the wider one
    const r=1-.032*groove(a,z)-.03*j*Math.exp(-d*d*260);
    return[X*r,y+Y*r,z]
  };
  const DARK=K('#1a2832'),SIDE=K('#38505f'),PALE=K('#eef1ec'),LINE=K('#587080');
  // the white of the throat and the old scratches have crisp edges, like a killer whale's patches
  const white=(x,y,z)=>{
    const m=nz(x*1.7+z*.9+20,y*1.7+z*.6+9),f=nz(z*4.1+30,y*5+x*2+11);
    return-.56-.5*(m-.5)-.2*(f-.5)+.25*sst(1,-3,z)-.12*sst(3,6,z)-y
  };
  const nick=(x,y,z)=>y>-.4?nz(z*3.6+7,x*4+y*4+70)-.925:-1;
  const hide=(u,v,x,y,z)=>{
    const a=u*TAU,m=nz(x*1.7+z*.9+20,y*1.7+z*.6+9),f=nz(z*4.1+30,y*5+x*2+11),c=DARK.clone().lerp(SIDE,sst(1.2,-.7,y)*.8+.3*(m-.5));
    const w=white(x,y,z)>0?1:0;
    c.lerp(PALE,w*(.9+.08*f));
    c.lerp(LINE,groove(a,z)*(.35+.45*w));
    if(!w&&nick(x,y,z)>0)c.lerp(PALE,.38);
    const d=y-lip(z);
    return c.lerp(K('#0f1a21'),sst(3.7,4.2,z)*Math.exp(-d*d*700)*.8)
  };
  sheet(k,hi?168:64,hi?136:44,(u,v)=>skinAt(u*TAU,v),hide,24);
  cut(k,0,white);
  if(hi)cut(k,0,nick);
  // a point on the skin at length z, for things that sit on it
  const vOf=z=>{let a=0,b=1;for(let i=0;i<22;i++){const m=(a+b)/2;at(m)[0]<z?a=m:b=m}return a},on=(a,z)=>skinAt(a,vOf(z));
  const aOf=(y,z,s)=>{let a=.05,b=PI-.05;const v=vOf(z);for(let i=0;i<20;i++){const m=(a+b)/2;skinAt(m,v)[1]>y?a=m:b=m}return s>0?a:TAU-a};
  // old scratches: [height, length] where each starts and ends, and its side
  if(hi)for(const[a,b,s]of[[[.55,2.6],[.95,.9],1],[[.38,2.5],[.72,1.2],1],[[.2,-.6],[.5,-1.9],1],[[.1,-3.2],[.34,-4.2],1],[[.6,5.4],[.45,4.5],1],[[.8,2.1],[.35,.7],-1],[[.5,-.9],[.15,-2.2],-1],[[.66,-1],[.34,-2.1],-1],[[.1,4.9],[.42,3.7],-1]])
    limb(k,[0,1,2,3,4,5,6,7,8].map(n=>{
      const t=n/8,z=mix(a[1],b[1],t),[x,y]=on(aOf(mix(a[0],b[0],t),z,s),z);
      return[x-s*.02,y-.012,z,.034*Math.sqrt(Math.max(.02,S(t*PI)))]
    }),6,3,()=>K('#8b9ca2'));
  // knobs: a row down the middle of the head, one each side, and some along the jaw
  const knob=(a,z,r)=>{const[x,y,q]=on(a,z);k.sp(r,x,y,q,'#34495a',0,1,.8,1.1,hi?9:6)};
  for(let i=0;i<8;i++)knob(0,4.7+i*.31,.055+.02*hash(i,1));
  for(const s of[-1,1]){
    for(let i=0;i<8;i++)knob(s>0?.72+.05*hash(i,4):TAU-.72-.05*hash(i,5),4.6+i*.29,.05+.025*hash(i,2));
    for(let i=0;i<9;i++)knob(aOf(lip(4.7+i*.27)-.17-.12*hash(i,s+7),4.7+i*.27,s),4.7+i*.27,.045+.025*hash(i,3));
    // the eye, low on the side just behind the mouth
    const ea=aOf(-.62,3.95,s),[ex,ey,ez]=on(ea,3.95);
    k.sp(.15,ex-s*.075,ey,ez,'#2c404d',0,1,.72,1.25,14);
    k.sp(.08,ex+s*.022,ey-.005,ez+.01,'#0a1013',0,.8,.9,1.15,14);
    k.sp(.017,ex+s*.082,ey+.03,ez+.035,'#ffffff',.6,1,1,1,8);
    k.sp(.13,...on(s>0?.09:TAU-.09,4.05).map((q,i)=>i==1?q-.012:q),'#0f1a21',0,.38,.22,1.3,10);
    // barnacles
    if(hi)for(let i=0;i<11;i++){const z=6.1+.85*hash(i,s+20)-(i>6?1.6:0),a=aOf(lip(z)-.22-.4*hash(i,s+30),z,s),[x,y,q]=on(a,z);k.sp(.035+.03*hash(i,9),x,y,q,'#d8d4c4',0,1,1,1,6)}
    // flippers a third as long as the whale, knobbly in front and white below
    const o=k.o;
    k.o=o.clone().multiply(k.m(s*1.22,-.78,2.75,0,s*.5,s*-.3));
    let from=k.cur.i.length;
    // white below, with dark spots, and white patches on top that grow toward the tip
    const spot=(x,y,z,u,v)=>{
      const e=nz(v*11+s*4+40,C(u*TAU)*1.6+12);
      return mix(e-.74+.3*v,.86-e,sst(.2,-.1,S(u*TAU)))
    };
    fin(k,4.7,t=>.6-.12*t-1.05*Math.pow(t,2.6)+.075*Math.abs(S(t*19))*sst(.06,.2,t)*sst(1,.9,t),t=>-.55+.16*S(t*PI)-.75*Math.pow(t,2.4),.17,(u,v,x,y,z)=>{
      return spot(x,y,z,u,v)>0?PALE.clone().lerp(LINE,.25*nz(x*4,z*5+30)):DARK.clone().lerp(SIDE,.35*nz(x*3,z*4+30))},24,hi?56:20,hi?12:6,s,.16);
    cut(k,from,spot);
    k.o=o.clone().multiply(k.m(0,.25,-6.35,0,0,s*.04));
    from=k.cur.i.length;
    const under=(x,y,z,u,v)=>Math.min(-.08-S(u*TAU),(nz(v*6+4,C(u*TAU)*2+60)-.36)*.8,.9-Math.abs(C(u*TAU)),v<.02?-.1:.94-v);
    fin(k,2.55,t=>.85-1.75*Math.pow(t,1.25),t=>-.4-.5*S(Math.min(1,t*1.7)*PI/2)-.62*t*t+.035*S(t*40)*sst(.1,.3,t),.13,(u,v,x,y,z)=>{
      return under(x,y,z,u,v)>0?PALE.clone():DARK.clone().lerp(SIDE,.5*nz(x*2+4,z*2.4+60))},24,hi?40:16,hi?12:6,s,.1);
    cut(k,from,under);
    k.o=o
  }
  // the small hooked fin on its hump
  const o=k.o;
  k.o=o.clone().multiply(k.m(0,.92,-2.35));
  sheet(k,16,14,(u,v)=>{const a=u*TAU,q=Math.pow(1-v,.7);return[S(a)*.17*(1-v*.85),v*.62-.12,C(a)*.75*q-.62*v*v-.1]},(u,v)=>DARK.clone().lerp(SIDE,.3*v),24);
  k.o=o;
  return k.geo()
}
/* ---------- garden eel: a wiggly tube the shader lifts out of the sand ---------- */
function eel(hi){
  const k=new Kit;
  sheet(k,hi?9:6,hi?18:9,(u,v)=>{
    const a=u*TAU,r=.021*(v>.93?Math.sqrt(Math.max(0,1-Math.pow((v-.93)/.07,2)))*1.15+.0001:1+.18*sst(.8,.93,v));
    return[S(a)*r,v*.62,C(a)*r]
  },(u,v)=>{
    const d=hash(Math.floor(v*26),Math.floor(u*6));
    return d>.8&&v<.88?K('#4a3b34'):mixc('#f3efe2','#e9c56a',S(v*40)>.3?.55:0)
  },24);
  for(const s of[-1,1])k.sp(.008,s*.019,.595,.012,'#101010',0,1,1,1,6);
  return k
}
/* ---------- jellyfish: bell, frilly arms and tentacles; part id sits in uv2 (x) ---------- */
function jelly(hi){const P=[],U=[],Q=[],I=[];
let b=0;
const add=(nu,nv,f,id)=>{
  for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){P.push(...f(i/nu,j/nv));U.push(i/nu,j/nv);Q.push(id)}
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=b+j*(nu+1)+i;I.push(a,a+1,a+nu+1,a+1,a+nu+2,a+nu+1)}
  b+=(nu+1)*(nv+1)
};
  const n=hi?48:24;
  add(n,hi?18:9,(u,v)=>{const a=u*TAU,q=v*PI*.56,r=S(q)*(1+.035*Math.cos(a*16)*v*v);return[S(a)*r,C(q)*.82,C(a)*r]},0);
  add(n,6,(u,v)=>{const a=u*TAU,q=PI*.5*(1-v)*1.02,r=S(q)*.82;return[S(a)*r,C(q)*.42,C(a)*r]},.5);
  for(let i=0;i<5;i++){
    const a0=i/5*TAU;
    add(6,hi?26:12,(u,v)=>{const w=(.16+.1*S(v*PI))*(1-v*.55),e=(u-.5)*2,a=a0+v*.9,r=.16+.1*v;return[S(a)*r+C(a)*e*w,.3-v*2.5,C(a)*r-S(a)*e*w+.06*S(v*34+u*5)*Math.abs(e)]},1)
  }
  const m=hi?22:10;for(let i=0;i<m;i++){const a=i/m*TAU,L=1.7+hash(i,3)*2.1;add(1,hi?18:8,(u,v)=>[S(a)*.94+(u-.5)*.022*C(a),-.08-v*L,C(a)*.94-(u-.5)*.022*S(a)],2)}
  const g=new T.BufferGeometry;
  g.setAttribute('position',new T.Float32BufferAttribute(P,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(U,2));
  g.setAttribute('part',new T.Float32BufferAttribute(Q,1));
  g.setIndex(I);
  g.computeVertexNormals();
  return g}
/* ---------- lobster ----------
   About 1.1 long from claws to tail, standing on y=0. It wears the crab effect: `lg` says 1.3 legs that step forward,
   2 claws, 3 the finger that opens, 4 the tail, 5 feelers. blue: the rare coat. */
function lobster(hi,blue){
  const k=new Kit,L=[],tag=(f,build)=>{build();while(L.length<k.A.p.length)L.push(...f)};
  const [MAIN,DEEP,SUN,PALE,TIP]=(blue?['#1c52a8','#0b1c46','#4fa3ea','#f6dcb4','#e8733a']:['#96311b','#3b1510','#e06a30','#f2d0a0','#2a1311']).map(K),FEEL=blue?K('#e8733a'):K('#d9542c');
  const mottle=(c,x,y,z)=>{
    c.lerp(DEEP,.8*sst(.4,.75,nz(x*32+20,z*30+y*20+9)));
    c.lerp(SUN,.55*sst(.55,.8,nz(x*50+3,z*44+y*30+40)));
    return c.lerp(PALE,.5*sst(.62,.86,nz(x*62+30,z*62+y*40+3)))
  };
  tag([0,0,0],()=>{
    // the back shield: a groove down the middle, one across like a collar, and a spike between the eyes
    loft(k,[[-.108,.088,.04,.036],[-.1,.09,.055,.05],[-.05,.094,.064,.057],[.02,.097,.067,.061],[.08,.099,.061,.056],[.125,.102,.047,.043],[.15,.106,.031,.027],[.175,.114,.012,.011],[.215,.126,.002,.002]],hi?36:16,hi?60:24,(u,v,x,y,z)=>{
      const top=C(u*TAU),c=mottle(MAIN.clone(),x,y,z),collar=.035+.9*Math.abs(x)-.4*(y-.1);
      c.lerp(DEEP,.85*sst(.006,.001,Math.abs(z-collar))*sst(-.2,.2,top)+.7*sst(.0035,.0005,Math.abs(x))*sst(.5,.9,top)*sst(.1,.06,z));
      return c.lerp(PALE,.8*sst(-.35,-.8,top)).lerp(SUN,.7*sst(-.094,-.102,z))
    },24);
    for(const s of[-1,1]){
      // small spines beside the spike, stalked eyes, mouth parts and the short inner feelers
      for(let i=0;i<3;i++)limb(k,[[s*(.012+i*.012),.13-i*.004,.135-i*.02,.005],[s*(.013+i*.013),.139-i*.003,.152-i*.018,.0005]],6,2,()=>SUN,24);
      limb(k,[[s*.018,.112,.138,.008],[s*.03,.122,.158,.0085],[s*.036,.126,.166,.004]],8,3,()=>SUN,24);
      k.sp(.0135,s*.039,.128,.17,'#0c0f12',0,1,1,1,12);
      k.sp(.004,s*.043,.135,.179,'#ffffff',.7,1,1,1,6);
      limb(k,[[s*.016,.07,.12,.011],[s*.02,.062,.16,.009],[s*.012,.05,.185,.003]],8,3,()=>SUN.clone().lerp(PALE,.3),24)
    }
  });
  // six rings of armour, each tucked under the one before, with a pointed skirt at the sides
  tag([4,0,0],()=>{
    const N=6,z0=-.09,z1=-.425;
    sheet(k,hi?36:16,hi?96:36,(u,v)=>{
      const a=u*TAU,c=C(a),q=v*N,i=Math.min(N-1,Math.floor(q)),f=q-i,w=mix(.06,.038,Math.pow(v,1.3)),step=1+.085*S(Math.pow(f,.6)*PI*.72)-.07*sst(.9,1,f),low=c<0;
      const skirt=low?sst(0,.45,-c)*sst(1,.6,-c)*.016*S(f*PI):0,end=sst(1,.985,v)*sst(0,.015,v);
      return[S(a)*w*step*(1+skirt*4)*end,.086-.016*v+(low?c*w*.55-skirt*1.6:c*w*.9*step)*end,mix(z0,z1,v)-skirt*.8]
    },(u,v,x,y,z)=>{
      const q=v*N,f=q-Math.floor(q),c=C(u*TAU),o=mottle(MAIN.clone(),x,y,z);
      o.lerp(DEEP,.75*sst(.16,.0,f));
      o.lerp(SUN,.85*sst(.74,.86,f)*sst(-.6,0,c));
      return o.lerp(PALE,.8*sst(-.4,-.85,c)+.7*sst(.03,.0,Math.abs(f-.93))*sst(-.5,0,c))
    },24,0,true);
    // the fan: one plate in the middle and two on each side
    for(const[a,len,w,y]of[[0,.13,.03,.084],[.42,.135,.034,.071],[-.42,.135,.034,.071],[.85,.125,.034,.058],[-.85,.125,.034,.058]])for(const d of[1,-1])sheet(k,hi?14:8,hi?14:7,(u,v)=>{
      const x=(u-.5)*2,r=.012+(len-.012)*v,h=w*Math.pow(S(PI*(.12+.62*v)),.8)*Math.sqrt(1-Math.pow(v,7)*.8)*x,s=S(a),c=C(a);
      return[s*r+c*h,y+d*.003*(1-x*x)*(1-v*.6)-.012*v+.007*x*x,-.418-c*r+s*h]
    },(u,v)=>{
      const x=Math.abs(u-.5)*2;
      return MAIN.clone().lerp(DEEP,.6*sst(.3,.7,nz(u*7+a*9,v*8))).lerp(SUN,.7*sst(.12,.02,x)).lerp(SUN,.8*sst(.74,.82,v)).lerp(PALE,.9*sst(.9,.95,v)).multiplyScalar(1-.12*(S(u*50)*.5+.5))
    },24,0,d<0);
    for(const s of[-1,1])for(let i=0;i<4;i++)limb(k,[[s*.028,.058,-.13-i*.055,.006],[s*.036,.04,-.145-i*.055,.0095],[s*.034,.022,-.165-i*.055,.002]],6,2,()=>SUN.clone().lerp(PALE,.4),24)
  });
  for(const s of[-1,1])for(let i=0;i<4;i++){
    const t=[.62,.2,-.22,-.62][i],l=[.94,1,1,.95][i],c=C(t),q=S(t),x0=.045,z0=.07-i*.043,P=[[-.012,.078,.008],[.03,.09,.0105],[.075,.122,.009],[.1,.13,.0075],[.108,.13,.0085],[.135,.1,.0065],[.158,.062,.0052],[.164,.054,.0055],[.18,.02,.0035],[.188,-.004,.0008]].map(([d,y,r])=>[s*(x0+d*l*c),y,z0+d*l*q,r]);
    const v0=L.length/3;
    tag([1.3,0,0],()=>limb(k,P,hi?8:6,hi?2:1,(u,v)=>{
      const j=Math.min(...[3.4,6.6].map(e=>Math.abs(v*9-e)));
      return MAIN.clone().lerp(DEEP,.5*nz(v*24+i*5,u*6)).lerp(SUN,.35).lerp(PALE,sst(.7,.1,j)*.75).lerp(TIP,sst(.86,.94,v))
    },24,1.2));
    for(let n=v0;n<L.length/3;n++)L[n*3+1]=sst(.02,.17,Math.hypot(k.A.p[n*3]-s*x0,k.A.p[n*3+2]-z0)),L[n*3+2]=((i+(s>0?0:1))%2)*PI+i*.4
  }
  // one heavy claw for crushing and a slimmer one for cutting
  for(const s of[-1,1]){
    const fat=s>0?1.18:.92,W=[s*.125,.1,.285],p=(x,y,z,r)=>[W[0]+s*x,W[1]+y*fat,W[2]+z,r*fat];
    const skin=(u,v)=>{const a=u*TAU,c=mottle(MAIN.clone(),v*.3+s,S(a)*.05,C(a)*.05);return c.lerp(SUN,.35*sst(.3,-.2,C(a))).lerp(PALE,.7*sst(-.45,-.95,C(a)))};
    const horn=(u,v)=>MAIN.clone().lerp(SUN,.5+.3*nz(v*20,u*6)).lerp(blue?TIP:PALE,sst(.62,.95,v));
    tag([2,0,0],()=>{
      limb(k,[[s*.035,.088,.095,.013],[s*.075,.092,.135,.017],[s*.11,.098,.175,.021],[s*.122,.1,.192,.015],[s*.127,.101,.205,.02],[s*.135,.102,.24,.027],[s*.13,.101,.268,.021],[s*.127,.1,.28,.014]],hi?14:7,hi?4:2,skin,24,1);
      for(const[x,y,z]of[[.122,.12,.17],[.147,.122,.235],[.12,.127,.245]])limb(k,[[s*x,y-.006,z,.006],[s*x*1.02,y+.012,z+.01,.0005]],6,2,()=>PALE,24);
      limb(k,[p(0,0,-.01,.012),p(.006,.002,.012,.03),p(.014,.002,.055,.047),p(.012,.002,.1,.05),p(.004,-.006,.14,.038),p(-.004,-.014,.165,.026),p(-.012,-.016,.2,.0185),p(-.022,-.012,.235,.0115),p(-.032,-.002,.26,.0015)],hi?20:9,hi?6:3,(u,v)=>v>.62?horn(u,(v-.62)/.38).lerp(skin(u,v),sst(.72,.62,v)):skin(u,v),24,1.18);
      for(let i=0;i<5;i++)k.sp(.0055*fat,...p(-.008-i*.004,.004-i*.0005,.165+i*.016,0).slice(0,3),'#f6e2c0',0,1,.8,1,6)
    });
    const h=p(0,.03,.118,0);
    tag([3,h[1],h[2]],()=>{
      limb(k,[p(.002,.024,.108,.012),p(-.002,.034,.128,.0215),p(-.008,.037,.165,.0175),p(-.018,.031,.205,.0125),p(-.027,.017,.238,.0075),p(-.033,.004,.258,.001)],hi?14:7,hi?5:2,horn,24,1.05);
      for(let i=0;i<4;i++)k.sp(.005*fat,...p(-.01-i*.004,.021-i*.002,.16+i*.017,0).slice(0,3),'#f6e2c0',0,1,.8,1,6)
    });
    // feelers: two long whips that sweep out and back, and two short pairs in front
    const whip=(Q,r,n,ph)=>{
      const v0=L.length/3;
      tag([5,0,ph+s],()=>limb(k,Q.map((q,i)=>[s*q[0],q[1],q[2],mix(r,.0009,i/(Q.length-1))]),hi?6:4,n,(u,v)=>FEEL.clone().lerp(DEEP,.55*sst(.4,.8,S(v*150)*.5+.5)),24));
      const a=Q[0],b=Q[Q.length-1],D=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]);
      for(let n1=v0;n1<L.length/3;n1++)L[n1*3+1]=Math.min(1,Math.hypot(Math.abs(k.A.p[n1*3])-a[0],k.A.p[n1*3+1]-a[1],k.A.p[n1*3+2]-a[2])/D)
    };
    limb(k,[[s*.018,.096,.15,.011],[s*.034,.102,.18,.011],[s*.046,.112,.2,.007]],8,3,()=>FEEL,24);
    while(L.length<k.A.p.length)L.push(0,0,0);
    whip([[.044,.11,.196],[.075,.15,.262],[.15,.2,.29],[.255,.235,.22],[.35,.245,.08],[.42,.225,-.1],[.46,.19,-.28]],.0058,hi?7:3,0);
    whip([[.01,.112,.18],[.022,.135,.235],[.05,.165,.285]],.0028,hi?4:2,2);
    whip([[.01,.11,.18],[.034,.12,.235],[.08,.13,.28]],.0025,hi?4:2,4)
  }
  const g=k.geo();
  g.setAttribute('lg',new T.Float32BufferAttribute(L,3));
  return g
}
/* ---------- lionfish, about as long as a reef fish but twice as wide and tall ----------
   Striped like a sweet, with a crest of thirteen spines and two great feathered fans. It wears the fish effect, so what
   reaches out sideways waves slowly. */
function lionfish(hi){
  const k=new Kit,RED=K('#7d1d14'),DEEP=K('#4a120f'),WHITE=K('#f8ecd9'),ROSE=K('#d98d72'),V=(x,y,z)=>new T.Vector3(x,y,z);
  // broad dark stripes with a fine one between, a little ragged
  const bands=f=>{f-=Math.floor(f);return f<.56?RED.clone().lerp(DEEP,.5*sst(.28,.02,Math.abs(f-.28))):f>.7&&f<.82?RED.clone().lerp(ROSE,.25):WHITE.clone()};
  const A=[[-.74,.03,.012,.07],[-.6,.03,.042,.1],[-.32,.015,.1,.19],[0,0,.155,.275],[.3,0,.172,.275],[.5,-.01,.155,.235],[.66,-.035,.115,.17],[.765,-.055,.078,.105],[.815,-.065,.05,.056],[.835,-.068,.006,.01]];
  loft(k,A,hi?44:14,hi?100:44,(u,v,x,y,z)=>{
    const head=sst(.34,.5,z),c=bands(z*5.6+.16*(nz(y*4+30,z*3)-.5)*2+y*(.3+head*2.2)-.12);
    return c.lerp(WHITE,.45*sst(-.12,-.26,y)*(1-head*.6))
  },24);
  // the mouth, turned down at the corners
  k.pipe([[-.082,-.105,.735],[-.055,-.082,.79],[0,-.074,.828],[.055,-.082,.79],[.082,-.105,.735]],.008,'#3a0f0c');
  // one thin blade from P along d, flat toward w. wide(t): half its width
  const blade=(P,d,w,L,wide,col,bow=0,n=hi?10:6)=>{
    const D=d.clone().normalize(),W=w.clone().addScaledVector(D,-w.dot(D)).normalize(),N=D.clone().cross(W);
    sheet(k,hi?6:4,n,(u,v)=>{
      const a=u*TAU,h=wide(v)*Math.sqrt(Math.max(0,1-Math.pow(v,8))),q=C(a)*h,e=S(a)*Math.min(.009,h),t=L*v,b=bow*v*v*L;
      return[P.x+D.x*t+W.x*(q-b)+N.x*e,P.y+D.y*t+W.y*(q-b)+N.y*e,P.z+D.z*t+W.z*(q-b)+N.z*e]
    },(u,v)=>col(v,C(u*TAU)),24)
  };
  const ringed=(q,e=0)=>(v,c)=>bands(v*q+.15+e).lerp(WHITE,.12);
  // the crest: each spine stands free, with a flag of skin down its back
  for(let i=0;i<13;i++){
    const t=i/12,z=.4-t*.74,L=(.36+.24*S(Math.pow(t,.8)*PI))*(1-.25*t),P=V(0,.27-.32*Math.pow(z-.08,2)-.03,z),d=V((i%2?1:-1)*.05,1,-.2-t*.5),w=V(0,0,1);
    blade(P,d,w,L,v=>.013*(1-v*.75),ringed(3.2,i*.13),.1);
    blade(P.clone().add(V(0,0,-.02)),d,w,L*.8,v=>.032*(1-v)+.004,(v,c)=>bands(v*2.6+.15+i*.13).lerp(ROSE,.35),.16)
  }
  // a fan of rays from P. a and b span it, f0 to f1 is its sweep, web: how far out the skin between the rays goes
  const fan=(P,a,b,f0,f1,n,len,web,wide,col,skin)=>{
    const dir=f=>a.clone().multiplyScalar(C(f)).addScaledVector(b,S(f)),N=a.clone().cross(b).normalize();
    for(let i=0;i<n;i++){const t=n>1?i/(n-1):.5,f=mix(f0,f1,t),d=dir(f),w=dir(f+PI/2);blade(P,d,w,len(t),wide,col,.06*(t-.5))}
    for(const s of[1,-1])sheet(k,hi?n*2:n,hi?9:5,(u,v)=>{
      const d=dir(mix(f0,f1,u)),r=len(u)*web*v*(1-.14*S(u*(n-1)*PI)*S(u*(n-1)*PI));
      return[P.x+d.x*r+N.x*s*.004,P.y+d.y*r+N.y*s*.004,P.z+d.z*r+N.z*s*.004]
    },(u,v)=>skin(v,u),24,0,s<0)
  };
  const spotted=(q,c0)=>(v,u)=>c0.clone().lerp(DEEP,.85*sst(.55,.85,S(v*q)*(.6+.4*S(u*37))));
  for(const s of[-1,1]){
    // the great side fans, spread out and back
    fan(V(s*.13,-.03,.3),V(s*.9,.02,-.42),V(s*.1,1,.05),-1.15,1.2,hi?13:9,t=>.5+.26*S(t*PI*.9+.25),.56,v=>.012+.03*S(Math.pow(v,1.4)*PI),ringed(4.4,s*.1),spotted(24,K('#c9705a')));
    // belly fins, dark with pale dots
    fan(V(s*.06,-.22,.16),V(s*.28,-1,-.1),V(0,-.15,-1),-.25,.95,5,t=>.46-.1*t,.8,v=>.014*(1-v*.5),(v)=>DEEP.clone().lerp(WHITE,.8*sst(.6,.9,S(v*30))),(v,u)=>K('#5b1a16').lerp(WHITE,.85*sst(.72,.95,S(v*26)*S(u*22+v*3))));
    // eyes, a stripe right through them, and a little horn of skin above
    const ex=.135,ey=.075,ez=.52;
    k.sp(.05,s*(ex-.012),ey,ez,'#a8583c',0,.7,1,1,hi?18:10);
    k.sp(.036,s*(ex+.008),ey,ez+.004,'#160b0a',0,.7,1,1,14);
    k.sp(.008,s*(ex+.033),ey+.016,ez+.014,'#ffffff',.6,1,1,1,8);
    blade(V(s*.085,.13,.5),V(s*.35,1,.12),V(0,0,1),.21,v=>.012+.014*S(v*PI),ringed(3),.2);
    for(let i=0;i<2;i++)blade(V(s*(.035+i*.04),-.12-i*.02,.72-i*.1),V(s*.4,-.7,.5),V(0,0,1),.09,v=>.013*(1-v*.6),()=>ROSE.clone(),.2)
  }
  const clear=K('#e9cdb0');
  fan(V(0,.03,-.7),V(0,0,-1),V(0,1,0),-.62,.62,hi?9:6,t=>.4-.05*S(t*PI),.95,v=>.007,()=>K('#c98a6c'),spotted(38,clear));
  fan(V(0,.16,-.36),V(0,.35,-1),V(0,1,.3),-.1,.95,hi?8:5,t=>.34,.95,v=>.007,()=>K('#c98a6c'),spotted(34,clear));
  fan(V(0,-.12,-.34),V(0,-.35,-1),V(0,-1,.3),-.1,.95,hi?7:5,t=>.32,.95,v=>.007,()=>K('#c98a6c'),spotted(34,clear));
  return k
}
/* ---------- grouper: heavy, thick lipped and cross ----------
   About 1.9 long. The game makes it a third wider, because the fish effect waves anything that sticks out sideways.
   {body, jaw}: the lower jaw is a part of its own, so that the mouth can open. It turns on GAPE [height, z]. */
const GAPE=[-.17,.36];
function grouper(hi){
  const body=new Kit,jaw=new Kit,V=(x,y,z)=>new T.Vector3(x,y,z),B=K('#8d7449'),DARK=K('#3d2c1c'),MID=K('#5f4a2c'),PALE=K('#d9c698'),BELLY=K('#e2d3b0'),GUM=K('#5a2320'),THROAT=K('#1a0a0a'),LIP=K('#a8875c');
  const lipAt=z=>-.125-(.74-z)*.2; // the line of the mouth, sloping down to its corners
  const paint=(x,y,z)=>{
    const a=Math.abs(x)*2.2,w=nz(z*4+30,y*4+a+7)-.5,f=nz(z*11+9,y*11+a*3+40),c=B.clone().lerp(MID,.75*sst(.35,.75,nz(z*7+3,y*7+a+70)));
    // five ragged bars, a pale marbling between them, and the black saddle before the tail
    const bar=Math.abs(((z*3.1+y*.55+w*1.05)%1+1)%1-.5)*2,face=sst(.3,.46,z);
    c.lerp(DARK,.82*sst(.42,.72,bar)*(1-face*.75)*sst(-.36,-.1,y));
    c.lerp(PALE,.75*sst(.56,.76,f)*(1-sst(.4,.7,bar)*.7));
    c.lerp(DARK,.9*sst(.1,.05,Math.hypot((z+.66)*.8,y-.1)));
    // dark rays run back from the eye
    const ey=y-.1,ez=z-.47,r=Math.hypot(ey,ez),ray=Math.pow(Math.max(0,C(Math.atan2(ey,-ez)*5+w*2)),4);
    c.lerp(DARK,.65*ray*sst(.05,.1,r)*sst(.36,.16,r)*(ez<.1?1:0));
    // freckles
    const gx=z*26+3*(nz(z*9,y*9)-.5),gy=y*26+a*4,ix=Math.floor(gx),iy=Math.floor(gy);
    if(hash(ix,iy+90)>.62)c.lerp(DARK,.7*sst(.4,.16,Math.hypot(gx-ix-.5,gy-iy-.5))*sst(-.3,-.1,y));
    return c.lerp(BELLY,.75*sst(-.13,-.33,y+w*.1))
  };
  const spline=(A,v)=>{
    const s=v*(A.length-1),i=Math.min(A.length-2,Math.floor(s)),t=s-i,g=q=>A[Math.max(0,Math.min(A.length-1,q))];
    return[0,1,2,3].map(j=>{const a=g(i-1)[j],b=g(i)[j],c=g(i+1)[j],d=g(i+2)[j];return .5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t)})
  };
  // z, height, half width, half height
  const A=[[-.82,.01,.012,.09],[-.72,.01,.034,.1],[-.58,.01,.062,.13],[-.36,.005,.118,.225],[-.08,-.01,.168,.325],[.14,-.02,.182,.34],[.34,-.035,.178,.295],[.5,-.05,.155,.225],[.62,-.065,.125,.155],[.7,-.075,.092,.098],[.733,-.09,.055,.046],[.738,-.108,.008,.008]];
  sheet(body,hi?60:18,hi?96:40,(u,v)=>{
    const[z,y,w,h]=spline(A,v),a=u*TAU;
    let X=S(a)*Math.max(0,w),Y=y+C(a)*Math.max(0,h);
    // the gill cover stands out a little and ends in a sharp edge, cheeks are full
    const edge=.13+.1*Math.pow((Y+.05)*3.2,2),d=z-edge;
    X*=1+.085*sst(-.012,.012,d)*sst(.34,.05,d)*sst(.98,.6,Math.abs(C(a)));
    // the mouth: everything under its line is lifted away, and the lower jaw takes the place
    const cut=sst(.36,.42,z),m=lipAt(z);
    if(Y<m)Y=mix(Y,m+.03*(1-Math.pow(X/Math.max(.01,w),2))*sst(.3,.5,z),cut);
    return[X,Y,z]
  },(u,v,x,y,z)=>{
    const a=u*TAU,[,yy,,h]=spline(A,v),c=paint(x,y,z),edge=.13+.1*Math.pow((y+.05)*3.2,2);
    c.lerp(DARK,.75*sst(.022,.004,Math.abs(z-edge+.012))*sst(.25,.1,Math.abs(y+.05)));
    if(yy+C(a)*h<lipAt(z)-.002)c.lerp(GUM.clone().lerp(THROAT,sst(.62,.42,z)),sst(.355,.4,z));
    return c
  },24);
  // the lower jaw sticks out past the upper one
  const J=[[.2,-.1,.1,.17],[.32,-.105,.158,.215],[.46,-.115,.164,.19],[.58,-.125,.147,.145],[.69,-.13,.12,.1],[.765,-.125,.083,.064],[.795,-.12,.045,.036],[.803,-.118,.006,.006]];
  sheet(jaw,hi?44:16,hi?44:18,(u,v)=>{
    const[z,y,w,h]=spline(J,v),a=u*TAU,X=S(a)*Math.max(0,w),m=lipAt(z)-.004;
    let Y=y+C(a)*Math.max(0,h);
    if(Y>m)Y=m-.045*(1-Math.pow(X/Math.max(.01,w),2))*sst(.8,.7,z);
    return[X,Y,z]
  },(u,v,x,y,z)=>{
    const[,yy,,h]=spline(J,v);
    if(yy+C(u*TAU)*h>lipAt(z)-.002)return GUM.clone().lerp(THROAT,sst(.65,.4,z));
    return paint(x,y,z).lerp(BELLY,.25)
  },24);
  // thick lips, turned down at the corners
  const lip=(k,Q,z0,z1,r,dy)=>{
    const n=hi?12:7,pt=t=>{
      const s=t<0?-1:1,q=Math.abs(t);
      let lo=0,hi2=1;
      const z=mix(z1,z0,1-Math.sqrt(Math.max(0,1-q*q)));
      for(let i=0;i<22;i++){const m=(lo+hi2)/2;spline(Q,m)[0]<z?lo=m:hi2=m}
      const[,y,w,h]=spline(Q,lo),e=(lipAt(z)-y)/Math.max(.01,h);
      return[s*Math.max(0,w)*Math.sqrt(Math.max(0,1-e*e)),lipAt(z)+dy,z]
    };
    const P=[];for(let i=-n;i<=n;i++)if(i)P.push(pt(i/n));
    const cv=new T.CatmullRomCurve3(P.map(p=>V(...p)));
    sheet(k,hi?12:7,hi?64:26,(u,v)=>{
      const p=cv.getPoint(v),d=cv.getTangent(v),o=V(0,1,0),s=V().crossVectors(d,o).normalize(),a=u*TAU,R=r*(.45+.55*Math.pow(S(v*PI),.5))*(1+.1*nz(v*30,u*4));
      return[p.x+s.x*C(a)*R,p.y+S(a)*R*1.15,p.z+s.z*C(a)*R]
    },(u,v)=>LIP.clone().lerp(MID,.7*sst(.4,.8,nz(v*26,u*3+5))).lerp(DARK,.3*(1-S(v*PI))),24)
  };
  lip(body,A,.4,.735,.026,.012);
  lip(jaw,J,.4,.797,.031,-.012);
  // a fin: rays spread from f0 to f1, with skin between them. b is where along the back it is rooted
  const web=(at,n,len,edge,col,m=hi?14:7)=>{
    for(const s of[1,-1])sheet(body,hi?n*4:n*2,m,(u,v)=>{
      const[p,d,w]=at(u),r=len(u)*v*(1-edge*Math.pow(S(u*n*PI),2)),t=s*(.004+.012*(1-v)+.004*C(u*n*TAU)*(1-v));
      return[p.x+d.x*r+w.x*t,p.y+d.y*r+w.y*t,p.z+d.z*r+w.z*t]
    },(u,v)=>{
      const c=B.clone().lerp(MID,.7).lerp(DARK,.35*Math.pow(S(u*n*PI),2));
      return col(c,u,v)
    },24,0,s<0)
  };
  const spots=(c,u,v)=>c.lerp(PALE,.7*sst(.62,.74,nz(u*13+3,v*7+20))*(1-v*.4)).lerp(DARK,.75*sst(.78,.93,v)).lerp(PALE,.8*sst(.965,.99,v));
  const back=z=>{
    for(let i=1,n=80;i<=n;i++){const q=spline(A,1-i/n);if(q[0]<=z)return q[1]+q[3]}
    return 0
  },under=z=>{
    for(let i=1,n=80;i<=n;i++){const q=spline(A,1-i/n);if(q[0]<=z)return q[1]-q[3]}
    return 0
  };
  const X1=V(1,0,0);
  // along the back: eleven stiff spines, then a soft round sail
  web(u=>{const z=mix(.27,-.2,u);return[V(0,back(z)-.03,z),V(0,1,-.55-.2*u).normalize(),X1]},11,u=>.05+.12*Math.pow(S(Math.min(1,u*1.5+.1)*PI/2),.8),.38,spots);
  web(u=>{const z=mix(-.17,-.58,u);return[V(0,back(z)-.03,z),V(0,1,-.45-1.1*u).normalize(),X1]},9,u=>.13+.13*S(Math.pow(u,.8)*PI),.05,spots);
  web(u=>{const z=mix(-.26,-.58,u);return[V(0,under(z)+.03,z),V(0,-1,-.5-1.1*u).normalize(),X1]},7,u=>.12+.14*S(Math.pow(u,.8)*PI),.05,spots);
  // the tail, round like a paddle
  web(u=>{const f=mix(-1.05,1.05,u);return[V(0,.01+.075*S(f),-.79),V(0,S(f)*.95,-C(f)).normalize(),X1]},13,u=>.36-.03*Math.pow(2*u-1,2),.05,spots);
  for(const s of[-1,1]){
    // broad side fins, and small ones under the belly
    web(u=>{const f=mix(-1.1,1,u),d=V(s*.62,S(f)*.9-.1,-C(f)*.85).normalize();return[V(s*.16,-.13+.06*S(f),.1),d,V(s*.8,0,.6)]},12,u=>.3+.05*S(u*PI),.05,spots);
    web(u=>{const f=mix(.1,1.15,u);return[V(s*.07,-.3,.12-.05*u),V(s*.25,-C(f),-S(f)).normalize(),V(s,.2,0)]},6,u=>.25-.07*u,.06,spots);
    // eyes set high, turned up and forward, each under a heavy slanting brow
    const ex=.133,ey=.095,ez=.485;
    body.sp(.056,s*(ex-.018),ey,ez,'#6d5233',0,.62,1,1,hi?20:10);
    body.sp(.041,s*(ex-.001),ey,ez+.006,'#d08a2c',0,.6,1,1,hi?18:10);
    body.sp(.026,s*(ex+.014),ey-.002,ez+.012,'#0d0907',0,.6,1,1.1,hi?16:8);
    body.sp(.007,s*(ex+.028),ey+.012,ez+.022,'#ffffff',.6,1,1,1,8);
    const on=(z,y)=>{let q=A[0];for(let i=0;i<=120;i++){q=spline(A,i/120);if(q[0]>=z)break}return V(s*q[2]*Math.sqrt(Math.max(0,1-Math.pow((y-q[1])/q[3],2))),y,z)};
    const brow=new T.CatmullRomCurve3([on(.36,.165),on(.42,.162),on(.48,.148),on(.535,.112),on(.58,.066)]);
    sheet(body,hi?12:7,hi?20:10,(u,v)=>{
      const p=brow.getPoint(v),a=u*TAU,r=.031*Math.pow(S(PI*(.03+.94*v)),.7);
      return[p.x+C(a)*r,p.y+S(a)*r*.8,p.z]
    },(u,v)=>B.clone().lerp(DARK,.45+.4*nz(v*9,u*4)),24);
    // a nostril
    body.sp(.009,s*.083,.035,.645,'#20140c',0,1,1,1,8)
  }
  return{body,jaw}
}
/* ---------- octopus: the head and body only. +y runs from the arms to the end of the body, +z is where it looks ----------
   The arms are bent afresh every frame by js/game/shy.js. Colours here are pale: the game tints the whole animal. */
const SAC=[[-.16,.2],[-.02,.222],[.12,.226],[.26,.224],[.36,.222],[.48,.285],[.66,.37],[.86,.392],[1.04,.33],[1.16,.2],[1.22,.09],[1.235,.001]]; // height, radius
const sac=y=>{
  let i=0;
  while(i<SAC.length-2&&SAC[i+1][0]<y)i++;
  const g=q=>SAC[Math.max(0,Math.min(SAC.length-1,q))],[y0,a]=g(i),[y1,b]=g(i+1),h=y1-y0,t=Math.max(0,Math.min(1,(y-y0)/h));
  const m0=(b-g(i-1)[1])/((y1-g(i-1)[0])||h)*h,m1=(g(i+2)[1]-a)/((g(i+2)[0]-y0)||h)*h;
  return Math.max(0,(2*t*t*t-3*t*t+1)*a+(t*t*t-2*t*t+t)*m0+(3*t*t-2*t*t*t)*b+(t*t*t-t*t)*m1)
};
const EYE=[.9,.235]; // the way each eye looks, and how high it sits
// a corner of its skin: a goes round, y up. The head, the neck, then the big soft bag, which slumps backward
octopus.skin=(a,y)=>{
  const q=Math.atan2(S(a),C(a)),b=sst(.34,.6,y)*sst(1.22,1,y),e=1-sst(.9,1.2,y);
  const fold=(nz(S(a)*2.6*e+y*3+20,C(a)*2.6*e+y*2.4+9)-.5)*.055+(nz(S(a)*6*e+y*7+50,C(a)*6*e+y*6+3)-.5)*.028;
  // the eyes sit on two hills that belong to the head, with a dip between them
  const hill=.07*Math.exp(-Math.pow((Math.abs(q)-EYE[0])/.46,2)-Math.pow((y-EYE[1])/.11,2))-.02*Math.exp(-q*q/.12-Math.pow((y-.27)/.13,2));
  // a soft crease down the back of the bag, and the edge of its opening over the neck
  const lip=.018*Math.exp(-Math.pow((y-.475)/.035,2))*sst(.3,1.1,Math.abs(q));
  const r=sac(y)*(1+b*fold*2.2)+hill+lip;
  const w=Math.max(0,y-.2)*.88,h=y<.2?y:.2+S(w)/.88;
  return[S(a)*r*(1+.07*b),h+C(a)*r*S(w),C(a)*r*C(w)-(1-C(w))/.88]
};
// slit: give the eyes their slit here, for a picture with a plain material. In the game the eye is painted dot by dot (OCTO in game/graphics.js)
function octopus(hi,slit){
  const k=new Kit,LIGHT=K('#fff4e6'),DARK=K('#c9b6a8'),WHITE=K('#ffffff'),top=SAC[SAC.length-1][0];
  // a patch of skin. wart(u,v): how rough it is there, dark(v): past 1 it is the inside of something
  const hide=(nu,nv,f,wart,flip,dark)=>{
    const from=k.cur.u.length/2;
    sheet(k,nu,nv,f,(u,v,x,y)=>slit?DARK.clone().lerp(LIGHT,nz(x*7+30,y*7+3)):WHITE,24,0,flip);
    for(let j=0,i=from;j<=nv;j++)for(let q=0;q<=nu;q++,i++){
      k.cur.u[i*2]=dark?dark(j/nv):0;
      k.cur.u[i*2+1]=wart(q/nu,j/nv)
    }
  };
  hide(hi?72:22,hi?88:26,(u,v)=>octopus.skin(u*TAU,-.16+(top+.16)*(v<.9?v/.9*.94:.94+.06*S((v-.9)/.1*PI/2))),(u,v)=>.45+.55*sst(.35,.6,v),true); // v runs upward, so the sheet is turned
  for(const s of[-1,1]){
    const o=k.o,a=s*EYE[0],[x,y,z]=octopus.skin(a,EYE[1]),d=.9;
    k.o=o.clone().multiply(k.m(x*d,y,z*d,-.12,a*.96,0));
    // the eyeball, with the place on the eye for the painter
    const from=k.cur.p.length/3,back=k.o.clone().invert(),q=new T.Vector3;
    k.add(new T.SphereGeometry(.066,hi?28:12,hi?20:8),'#ffd54a',0,k.m(0,0,0),21);
    for(let i=from;i<k.cur.p.length/3;i++){
      q.fromArray(k.cur.p,i*3).applyMatrix4(back);
      k.cur.u[i*2]=q.z>-.01?.5+q.x/.132:1;
      k.cur.u[i*2+1]=q.z>-.01?.5+q.y/.132:1
    }
    if(slit)k.sp(.05,0,0,.024,'#0d0a0a',0,1,.28,1,16);
    // one ring of skin round it: heavy above, lighter below, rolled at the edge
    hide(hi?40:14,hi?10:4,(u,v)=>{
      const g=u*TAU,c=C(g),n=S(g),open=1/Math.sqrt(c*c/1.02+n*n/(n>0?.33:.52)),t=open+v*(2.05-open),r=.0705+.011*S(Math.min(1,v*2.6)*PI/2)*(n>0?1.25:.9)-.004*v;
      return[c*S(t)*r,n*S(t)*r,C(t)*r]
    },(u,v)=>.5*v,false);
    // small horns of skin over the eye
    if(hi)for(const[u,l]of[[-.5,.035],[.05,.055],[.55,.03]])hide(8,5,(i,v)=>{
      const g=i*TAU,r=.017*(1-v)*(1-.35*S(v*PI))+.0006;
      return[S(u)*.07+C(g)*r-.012*v*v,C(u)*.07+v*l-.008,.012+S(g)*r-.02*v*v]
    },()=>.2,true);
    k.o=o
  }
  // the spout it swims with, under one eye: a soft tube, open at the end
  const tube=new T.CatmullRomCurve3([[.14,.1,.04],[.235,.055,.1],[.28,.03,.17]].map(q=>new T.Vector3(...q))),X=new T.Vector3,Y=new T.Vector3(0,1,0);
  hide(hi?18:8,hi?14:6,(u,v)=>{
    const w=Math.min(1,v/.72),p=tube.getPoint(w),t=tube.getTangent(w),inn=v>.72?(v-.72)/.28:0,r=(.042-.014*S(w*PI*.62)+.008*sst(.85,1,w))*(1-inn);
    X.crossVectors(Y,t).normalize();
    const up=t.clone().cross(X);
    p.addScaledVector(t,-.06*inn);
    return p.addScaledVector(X,C(u*TAU)*r).addScaledVector(up,S(u*TAU)*r).toArray()
  },()=>.1,false,v=>v>.72?1+1.5*sst(.72,.95,v):0);
  return k
}
return{turtle,manta,lobster,lionfish,grouper,GAPE,octopus,dolphin,shark,gape,whale,crab,eel,jelly,sheet,cut,loft,fin,torso,nz,curve,egg,stroke,melt,limb}})();
