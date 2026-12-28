/* ---------- Sea otter ----------
   Models only, js/game/otters.js floats and swims them. OTTERKIT.build(hi) gives five parts, about 3 long in all, nose to +z and back
   up (+y), each with its joint at 0: body (with the tail), head, arm (points to +z, so it can be aimed), feet (both), and drape
   (a strand of kelp round the belly, so it does not drift off while it sleeps). NECK, SHOULDER and HIP say where they go on the body.
   Kinds: 0 fur (24, wet skin, gives dark fur a blue veil), 24 the bare feet, 26 kelp. */
const OTTERKIT=(()=>{
const T=THREE,PI=Math.PI,TAU=PI*2,S=Math.sin,C=Math.cos,{Kit,hash}=MODELS,{sheet,torso,nz}=CREATURES;
const K=c=>new T.Color(c),mix=(a,b,t)=>a+(b-a)*t,cl=(x,a,b)=>Math.max(a,Math.min(b,x));
const ss=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const NECK=[0,.015,.86],SHOULDER=[.17,-.07,.62],HIP=[0,-.02,-.6];
const DARK=K('#2a1910'),BROWN=K('#4a2d1c'),WARM=K('#744a2d'),CREAM=K('#b9986f'),PALE=K('#e2cfae'),SKIN=K('#1c1513'),ink=new T.Color;

/* one smooth skin round parts that melt into each other. f(x,y,z) is below 0 inside, box [x0,y0,z0,x1,y1,z1], st the step */
const smin=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25};
const ball=(x,y,z,a,b,c,A,B,D)=>{const p=(x-a)/A,q=(y-b)/B,r=(z-c)/D;return(Math.sqrt(p*p+q*q+r*r)-1)*Math.min(A,B,D)};
const cap=(x,y,z,a,b,r0,r1)=>{
  const X=b[0]-a[0],Y=b[1]-a[1],Z=b[2]-a[2],t=cl(((x-a[0])*X+(y-a[1])*Y+(z-a[2])*Z)/(X*X+Y*Y+Z*Z),0,1);
  return Math.hypot(x-a[0]-X*t,y-a[1]-Y*t,z-a[2]-Z*t)-mix(r0,r1,t)
};
function melt(f,[x0,y0,z0,x1,y1,z1],st){
  const n=[x1-x0,y1-y0,z1-z0].map(l=>Math.ceil(l/st)+1),id=(i,j,k)=>i+n[0]*(j+n[1]*k);
  const D=new Float32Array(n[0]*n[1]*n[2]),vi=new Int32Array(D.length).fill(-1),P=[],Q=[],N=[],g=new T.Vector3;
  const grad=(x,y,z)=>g.set(f(x+.006,y,z)-f(x-.006,y,z),f(x,y+.006,z)-f(x,y-.006,z),f(x,y,z+.006)-f(x,y,z-.006)).normalize();
  for(let k=0;k<n[2];k++)for(let j=0;j<n[1];j++)for(let i=0;i<n[0];i++)D[id(i,j,k)]=f(x0+i*st,y0+j*st,z0+k*st);
  for(let k=0;k<n[2]-1;k++)for(let j=0;j<n[1]-1;j++)for(let i=0;i<n[0]-1;i++){
    const s=[0,0,0];
    let h=0;
    for(let c=0;c<8;c++)for(const b of[1,2,4]){
      if(c&b)continue;
      const e=c|b,p=D[id(i+(c&1),j+(c>>1&1),k+(c>>2))],q=D[id(i+(e&1),j+(e>>1&1),k+(e>>2))];
      if(p<0==q<0)continue;
      const t=p/(p-q);
      for(let a=0;a<3;a++)s[a]+=mix(c>>a&1,e>>a&1,t);
      h++
    }
    if(!h)continue;
    const v=[x0+(i+s[0]/h)*st,y0+(j+s[1]/h)*st,z0+(k+s[2]/h)*st];
    // slide it onto the skin itself, so that there are no steps
    for(let r=0;r<2;r++){
      const e=f(...v);
      grad(...v);
      v[0]-=g.x*e;
      v[1]-=g.y*e;
      v[2]-=g.z*e
    }
    grad(...v);
    vi[id(i,j,k)]=P.length/3;
    P.push(...v);
    N.push(g.x,g.y,g.z)
  }
  const face=(a,b,c,d,s)=>{if(a<0||b<0||c<0||d<0)return;s?Q.push(a,b,c,a,c,d):Q.push(a,c,b,a,d,c)};
  for(let k=1;k<n[2]-1;k++)for(let j=1;j<n[1]-1;j++)for(let i=1;i<n[0]-1;i++){
    const s=D[id(i,j,k)]<0;
    if(s!=D[id(i+1,j,k)]<0)face(vi[id(i,j-1,k-1)],vi[id(i,j,k-1)],vi[id(i,j,k)],vi[id(i,j-1,k)],s);
    if(s!=D[id(i,j+1,k)]<0)face(vi[id(i-1,j,k-1)],vi[id(i-1,j,k)],vi[id(i,j,k)],vi[id(i,j,k-1)],s);
    if(s!=D[id(i,j,k+1)]<0)face(vi[id(i-1,j-1,k)],vi[id(i,j-1,k)],vi[id(i,j,k)],vi[id(i-1,j,k)],s)
  }
  const o=new T.BufferGeometry;
  o.setAttribute('position',new T.Float32BufferAttribute(P,3));
  o.setAttribute('normal',new T.Float32BufferAttribute(N,3));
  o.setIndex(Q);
  return o
}
/* small wedges of wet fur that lie back over the skin, so its outline is soft. at(i) gives [point, way out, way the fur lies, length] */
function tufts(k,n,at,col){
  const P=[],N=[],c=[],a=new T.Vector3,o=new T.Vector3,d=new T.Vector3,w=new T.Vector3;
  for(let i=0;i<n;i++){
    const q=at(i);
    if(!q)continue;
    a.set(...q[0]);
    o.set(...q[1]).normalize();
    d.set(...q[2]);
    d.addScaledVector(o,-d.dot(o)).normalize();
    w.crossVectors(o,d);
    const l=q[3],b=l*.24,col1=col(...q[0],i).clone(),tip=a.clone().addScaledVector(d,l).addScaledVector(o,l*.26);
    a.addScaledVector(o,-.004);
    const L=a.clone().addScaledVector(w,b),R=a.clone().addScaledVector(w,-b),M=a.clone().addScaledVector(o,l*.16).addScaledVector(d,l*.25);
    for(const[e,f,g,h]of[[L,M,tip,1],[M,R,tip,-1]]){
      P.push(...e,...f,...g);
      for(let j=0;j<3;j++){
        N.push(o.x+w.x*h*.35,o.y+w.y*h*.35,o.z+w.z*h*.35);
        c.push(col1.clone().multiplyScalar(j==2?1.3:.92))
      }
    }
  }
  // both windings, so a wedge shows from either side
  const g=new T.BufferGeometry;
  g.setAttribute('position',new T.Float32BufferAttribute(P,3));
  g.setAttribute('normal',new T.Float32BufferAttribute(N,3));
  let e=0;
  k.add(g,()=>c[e++],0,null,0)
}
const streak=(x,y,z)=>nz(x*34+y*30+9,z*9+4)-.5;
function body(hi){
  const k=new Kit;
  const B=torso([[-1.5,-.02,.002,.002],[-1.47,-.02,.045,.022],[-1.3,-.015,.072,.034],[-1.05,-.01,.085,.048],[-.85,-.005,.11,.085],[-.68,0,.19,.165],[-.45,0,.262,.228],[-.1,0,.292,.262],[.2,0,.282,.258],[.45,.005,.25,.235],[.65,.01,.215,.205],[.8,.015,.185,.178],[.92,.015,.155,.15],[1,.015,.09,.09],[1.02,.015,.002,.002]],(s,c,z,y,w,h)=>[s*w,y+c*h]);
  const col=(x,y,z)=>{
    const f=streak(x,y,z),m=nz(z*3+11,x*5+y*4)-.5;
    ink.copy(BROWN).lerp(DARK,ss(-.05,.2,y)*.6+ss(-.6,-1,z)*.5);
    ink.lerp(WARM,ss(-.06,-.24,y)*.55*ss(-.8,-.4,z));
    ink.lerp(CREAM,ss(.6,.86,z+.05*f)*.75);
    return ink.multiplyScalar(1+.55*f+.25*m)
  };
  sheet(k,hi?64:22,hi?110:30,(u,v)=>{
    const p=B.skin(u*TAU,v),r=1+(hi?.05:0)*streak(p[0],p[1],p[2]);
    return[p[0]*r,p[1]*r,p[2]]
  },col,0);
  if(hi)tufts(k,1500,i=>{
    const z=-.75+1.65*((i*.618034)%1),a=hash(i,3)*TAU,p=B.on(a,z);
    return[p,[p[0],p[1]*1.15,.02],[0,0,-1],.05+.05*hash(i,8)]
  },col);
  return k
}
const EAR=[.158,.105,.15];
const skull=(X,y,z)=>{
  const x=Math.abs(X);
  let d=smin(ball(x,y,z,0,.03,.2,.2,.172,.21),cap(x,y,z,[0,0,-.1],[0,.015,.12],.158,.168),.09);
  d=smin(d,ball(x,y,z,.098,-.04,.285,.098,.088,.092),.07);           // full cheeks
  d=smin(d,ball(x,y,z,0,-.012,.385,.075,.056,.07),.07);
  d=smin(d,ball(x,y,z,.04,-.03,.418,.05,.042,.042),.02);             // the pads the whiskers grow from
  d=smin(d,ball(x,y,z,0,-.09,.375,.05,.03,.045),.03);
  d=smin(d,ball(x,y,z,.075,.105,.31,.045,.025,.035),.05);            // the brow
  return smin(d,ball(x,y,z,...EAR,.03,.036,.019),.02)
};
function head(hi){
  const k=new Kit;
  const col=(x,y,z)=>{
    const f=nz(x*40+y*34+20,z*26+7)-.5,ax=Math.abs(x);
    ink.copy(CREAM).lerp(PALE,ss(.24,.36,z)*.7*ss(.06,-.02,y));
    ink.lerp(WARM,.6*ss(.08,.18,y)*ss(.4,.26,z)+.35*ss(.1,-.03,z));
    ink.lerp(WARM,.4*ss(.05,.01,ax)*ss(.02,.07,y)*ss(.3,.38,z));                    // the bridge of the nose
    ink.lerp(BROWN,.6*Math.exp(-((ax-.09)**2+(y-.06)**2)*380)*ss(.25,.3,z));     // shade round the eyes
    ink.multiplyScalar(1+.34*f);
    const mouth=-.066+.03*ss(.03,.1,ax),e=y-mouth;
    ink.lerp(SKIN,ss(.36,.4,z)*Math.exp(-e*e*30000)*.8*ss(.12,.08,ax));            // the smile
    if(z>.36)ink.lerp(SKIN,.5*Math.exp(-x*x*60000)*ss(-.005,-.02,y)*ss(-.07,-.055,y)); // from the nose to the mouth
    const w=Math.hypot(ax-EAR[0],y-EAR[1]);
    return ink.lerp(BROWN,.6*ss(.032,.012,w)*ss(.14,.165,z)*ss(.19,.17,z))
  };
  k.add(melt(skull,[-.26,-.2,-.24,.26,.26,.5],hi?.0125:.034),col,0,null,0);
  for(const s of[-1,1]){
    // round dark eyes with a wet shine
    const o=[s*.088,.058,.362];
    k.sp(.041,o[0]*.96,o[1],o[2]-.013,'#3a2417',0,1,1,.8,hi?20:8);
    k.sp(.036,...o,'#080504',0,1,1,.95,hi?24:8);
    k.sp(.0085,o[0]+.011,o[1]+.015,o[2]+.029,'#ffffff',.8,1,1,.7,8);
    k.sp(.004,o[0]-.012,o[1]-.011,o[2]+.03,'#8fb4c8',.3,1,1,.7,6);
    if(hi)for(let i=0;i<13;i++){
      const r=i%4,q=i>>2,a=.35-q*.3+hash(i,2)*.12,l=.13+.09*hash(i,5),p=[s*(.052+r*.008),-.02-q*.013,.452-r*.011];
      const m=[p[0]+s*l*.6,p[1]+l*.6*(a-.35),p[2]+.03],e=[p[0]+s*l,p[1]+l*(a-.62),p[2]+.005];
      k.st(p,m,.0017,'#f6eedd',4);
      k.st(m,e,.0011,'#f6eedd',4)
    }
  }
  // a broad black nose
  k.sp(.041,0,.016,.449,'#17100f',0,1.18,.72,.62,hi?22:9);
  k.sp(.02,0,-.004,.456,'#17100f',0,1,.8,.6,hi?14:8);
  for(const s of[-1,1])if(hi)k.sp(.007,s*.017,.006,.47,'#000000',0,1.2,.8,.5,8);
  if(hi)tufts(k,1300,i=>{
    const y=1-2*(i+.5)/1300,a=i*2.39996,r=Math.sqrt(1-y*y),d=[S(a)*r,y,C(a)*r],o=[0,.02,.17];
    if(d[2]>.62)return null;
    let t=0;
    for(let j=0;j<40;j++){
      const e=-skull(o[0]+d[0]*t,o[1]+d[1]*t,o[2]+d[2]*t);
      if(e<.001)break;
      t+=e*.9
    }
    const p=o.map((v,j)=>v+d[j]*t);
    return p[2]<-.02||Math.hypot(Math.abs(p[0])-EAR[0],p[1]-EAR[1])<.05?null:[p,d,[d[0]*.25,-.35*Math.abs(d[0]),-1],.034+.03*hash(i,4)]
  },col);
  return k
}
const paw=(x,y,z)=>{
  let d=cap(x,y,z,[0,0,-.03],[0,-.01,.2],.082,.056);
  d=smin(d,ball(x,y,z,0,-.008,.265,.068,.044,.07),.04);
  for(let i=0;i<4;i++)d=smin(d,ball(x,y,z,(i-1.5)*.034,-.012,.325-.01*Math.abs(i-1.5),.0185,.027,.034),.008);
  return d
};
function arm(hi){
  const k=new Kit;
  k.add(melt(paw,[-.12,-.12,-.15,.12,.11,.39],hi?.0105:.032),(x,y,z)=>{
    ink.copy(BROWN).lerp(WARM,.4*ss(0,.15,z)).multiplyScalar(1+.5*streak(x,y,z));
    return ink.lerp(CREAM,.45*ss(.16,.27,z)*ss(-.04,.01,y)).lerp(SKIN,.7*ss(.345,.36,z)+ss(.22,.28,z)*.6*ss(-.02,-.045,y))
  },0,null,0);
  return k
}
// the back feet are wide paddles: five long toes with skin between them
function feet(hi){
  const k=new Kit;
  for(const s of[-1,1]){
    const o=k.o.clone();
    k.o=o.clone().multiply(k.m(s*.12,-.01,0,0,0,0));
    k.add(melt((x,y,z)=>cap(x,y,z,[0,0,.1],[s*.05,0,-.13],.105,.05),[-.18,-.13,-.22,.18,.13,.24],hi?.02:.045),(x,y,z)=>ink.copy(BROWN).lerp(DARK,ss(0,-.15,z)*.7).multiplyScalar(1+.5*streak(x,y,z)),0,null,0);
    for(const side of[1,-1])sheet(k,hi?40:12,hi?12:4,(u,v)=>{
      const t=(u-.5)*2,l=(.36+.07*t*s)*(1-.05*(1-Math.abs(C(u*PI*4)))),a=t*.52+s*.3,r=v*l,ridge=Math.pow(Math.abs(C(u*PI*4)),3);
      const th=side*(.007+.017*(1-v*.65)*ridge+.02*Math.pow(1-v,2))*Math.sqrt(Math.max(0,1-Math.pow(t,8)))*Math.sqrt(Math.max(0,1-Math.pow(v,10)));
      return[s*.045+S(a)*r+t*.035*(1-v),th-.05*v*v,-.1-C(a)*r]
    },(u,v)=>ink.copy(DARK).lerp(SKIN,.55*v).lerp(WARM,.35*Math.pow(Math.abs(C(u*PI*4)),4)*v),24,0,side<0);
    k.o=o
  }
  return k
}
// a strand of kelp across the belly, for an otter on its back (so it lies under -y of the model)
function drape(hi){
  const k=new Kit,G=K('#555f20'),Y=K('#85782f'),at=t=>{const a=(t-.5)*3.5;return[S(a)*.31,-C(a)*.285,.02+.1*S(t*5)+.12*t]};
  const n=hi?22:9;
  for(let i=0;i<n;i++)k.st(at(i/n),at((i+1)/n),.013,'#7a6c30',hi?7:4);
  for(let i=0;i<(hi?11:6);i++){
    const t=(i+.6)/(hi?11:6),p=at(t),a=(t-.5)*3.5,s=i%2?1:-1,l=.3+.12*hash(i,3);
    k.sp(.024,p[0]+S(a)*.012,p[1]-C(a)*.012,p[2]+s*.03,'#8c7a34',0,1,1,1.4,hi?10:6);
    for(const f of[0,1])sheet(k,hi?5:2,hi?10:4,(u,v)=>{
      const w=.05*Math.pow(S(Math.min(1,v*.93+.07)*PI),.7)*(u-.5)*2,b=a+.25*v*v*(hash(i,6)-.5)*2,r=1.03+.03*S(v*9+i)+.02*hash(i,1);
      const X=S(b),Z=-C(b);
      return[X*.31*r+C(b)*w,Z*.285*r+S(b)*w,p[2]+s*(.05+l*v)]
    },(u,v)=>ink.copy(G).lerp(Y,.6*Math.abs(u-.5)+.25*v*hash(i,9)),26,0,!!f)
  }
  return k
}
return{build:hi=>({body:body(hi),head:head(hi),arm:arm(hi),feet:feet(hi),drape:drape(hi)}),melt,smin,ball,cap,NECK,SHOULDER,HIP}
})();
