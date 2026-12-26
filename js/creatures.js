/* Fathom City sea life: modelled in code, nose toward +z. Surface kinds: 22 shell, 23 scaly skin, 24 smooth wet skin. */
const CREATURES=(()=>{
const T=THREE,PI=Math.PI,TAU=PI*2,S=Math.sin,C=Math.cos,{Kit,hash}=MODELS,mix=(a,b,t)=>a+(b-a)*t,sst=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
const nz=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),u=sst(0,1,x-i),v=sst(0,1,y-j);return mix(mix(hash(i,j),hash(i+1,j),u),mix(hash(i,j+1),hash(i+1,j+1),u),v)};
/* grid surface: f(u,v) -> [x,y,z]; col(u,v,x,y,z) -> Color */
function sheet(k,nu,nv,f,col,kind,glow=0,flip=false){const p=new Float32Array((nu+1)*(nv+1)*3),c=new Float32Array(p.length),u2=new Float32Array((nu+1)*(nv+1)*2),ix=[];let q=0;for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++,q++){const a=f(i/nu,j/nv);p.set(a,q*3);const K=col(i/nu,j/nv,...a);c.set([K.r,K.g,K.b],q*3);u2.set([i/nu,j/nv],q*2)}
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i,b=a+1,d=a+nu+1,e=d+1;flip?ix.push(a,b,d,b,e,d):ix.push(a,d,b,b,d,e)}
  const g=new T.BufferGeometry;g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('color',new T.BufferAttribute(c,3));g.setAttribute('uv',new T.BufferAttribute(u2,2));g.setIndex(ix);g.computeVertexNormals();
  // weld the seam where the sheet closes on itself
  const n=g.attributes.normal;for(let j=0;j<=nv;j++){const a=j*(nu+1),b=a+nu;if(Math.hypot(p[a*3]-p[b*3],p[a*3+1]-p[b*3+1],p[a*3+2]-p[b*3+2])<1e-4){const v=new T.Vector3(n.getX(a)+n.getX(b),n.getY(a)+n.getY(b),n.getZ(a)+n.getZ(b)).normalize();n.setXYZ(a,v.x,v.y,v.z);n.setXYZ(b,v.x,v.y,v.z)}}
  const m=g,B=k.cur,P=m.attributes.position.array,N=m.attributes.normal.array,U=m.attributes.uv.array,K=m.attributes.color.array,o=k.o,nm=new T.Matrix3().getNormalMatrix(o),v=new T.Vector3,sd=k.sd=(k.sd*1.37+.71)%97;
  const v0=B.p.length/3;for(const i of ix)B.i.push(v0+i);
  for(let i=0;i<P.length/3;i++){v.set(P[i*3],P[i*3+1],P[i*3+2]).applyMatrix4(o);B.p.push(v.x,v.y,v.z);v.set(N[i*3],N[i*3+1],N[i*3+2]).applyMatrix3(nm).normalize();B.n.push(v.x,v.y,v.z);B.c.push(K[i*3],K[i*3+1],K[i*3+2]);B.m.push(glow,kind,sd);B.u.push(U[i*2],U[i*2+1])}}
/* body from cross sections: [z, y, halfWidth, halfHeight, belly] smoothed along the length */
function loft(k,A,nu,nv,col,kind){const cr=(a,b,c,d,t)=>.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t),at=v=>{const s=v*(A.length-1),i=Math.min(A.length-2,Math.floor(s)),t=s-i,g=q=>A[Math.max(0,Math.min(A.length-1,q))];return[0,1,2,3].map(j=>cr(g(i-1)[j],g(i)[j],g(i+1)[j],g(i+2)[j],t))};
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
function turtle(hi){const parts={},N=hi?120:64,M=hi?44:24;
  const W=z=>.8*(1-.34*Math.pow((1-z)/2,2.1))*(1-.05*Math.pow(Math.max(0,z),4)),V=[];for(const z of[.74,.38,0,-.38,-.72])V.push([0,z,1]);for(const s of[-1,1])for(const z of[.52,.17,-.2,-.55])V.push([s*.45,z,1]);
  const near=(x,z,r,a)=>{if(r>.865){const q=a/TAU*26,i=Math.floor(q),f=q-i,e=Math.min(f,1-f)*.24;return{id:40+i,edge:Math.min(e,(r-.865)*.9),dx:f-.5,dz:r-.93,m:1}}let b=9,c=9,I=0;V.forEach((v,i)=>{const d=Math.hypot((x-v[0])*(v[0]?1:1.12),(z-v[1])*.92);if(d<b){c=b;b=d;I=i}else if(d<c)c=d});return{id:I,edge:Math.min((c-b)*.5,(.865-r)*.8),dx:x-V[I][0],dz:z-V[I][1]+.1,m:0}};
  const dome=(r)=>.44*Math.pow(Math.max(0,1-Math.pow(r,2.3)),.72);
  {const k=parts.body=new Kit,info=(u,v)=>{const a=u*TAU,r=Math.pow(v,.85),z0=C(a),x=S(a)*W(z0)*r,z=z0*r;return{a,r,x,z,q:near(x,z,r,a)}};
   sheet(k,N,M,(u,v)=>{const{a,r,x,z,q}=info(u,v),g=sst(0,.022,q.edge),bump=q.m?0:.016*(1-Math.min(1,Math.hypot(q.dx,q.dz)*3)),keel=.02*Math.exp(-x*x*90)*(1-r);return[x,dome(r)*(1+.05*z)-.014*(1-g)+bump+keel+(q.m?.02*S((r-.865)/.135*PI):0),z]},
    (u,v)=>{const{r,x,z,q}=info(u,v),an=Math.atan2(q.dx,q.dz+.16),d=Math.hypot(q.dx,q.dz),st=nz(an*9+q.id*7,d*3+q.id),st2=nz(an*22+q.id*3,d*5),c=mixc('#3a2714','#7a5222',st);c.lerp(K('#c9963f'),sst(.55,.85,st)*.75);c.lerp(K('#22170d'),sst(.62,.9,st2)*.55);if(q.m)c.lerp(K('#d8bd78'),sst(.02,.0,q.edge)*.5+sst(.96,1,r)*.6);return c.lerp(K('#e6d29a'),(1-sst(0,.017,q.edge))*.62).multiplyScalar(.85+.3*nz(x*7+9,z*7))},22);
   sheet(k,N,hi?18:10,(u,v)=>{const a=u*TAU,r=.99*(1-v*.999),z0=C(a),x=S(a)*W(z0)*r,z=z0*r;return[x,.02-.21*(1-Math.pow(r/.99,3.8)),z]},(u,v,x,y,z)=>{const e=Math.min(Math.abs(x),Math.abs(((z*3.1+9.5)%1)-.5)*.3);return mixc('#efdfae','#b99a5a',(1-sst(0,.02,e))*.5+.25*nz(x*5+3,z*5))},24);
   // shoulders, hips and tail under the shell
   loft(k,[[.42,-.04,.02,.02],[.56,-.045,.4,.09],[.74,-.04,.5,.125],[.92,-.025,.38,.145],[1.07,.0,.23,.14],[1.2,.03,.15,.12]],hi?30:18,hi?16:8,()=>K('#d9c98d'),23);loft(k,[[-.5,-.05,.02,.02],[-.64,-.055,.34,.08],[-.8,-.055,.38,.09],[-.98,-.05,.19,.065],[-1.14,-.06,.05,.03],[-1.24,-.07,.004,.004]],18,10,()=>K('#d2c388'),23);}
  {const k=parts.head=new Kit;loft(k,[[-.16,-.02,.12,.1],[0,0,.135,.115],[.14,.03,.165,.145],[.27,.045,.172,.15],[.39,.03,.135,.118],[.48,.004,.075,.074],[.53,-.022,.022,.03],[.54,-.03,.001,.001]],hi?36:20,hi?30:14,(u,v,x,y,z)=>{const top=sst(-.02,.09,y-.02),c=mixc('#e5d8a6','#6b5a33',top);return c.lerp(K('#d9c48a'),sst(.46,.52,z)*.7)},23);
   for(const s of[-1,1]){k.sp(.044,s*.136,.075,.315,'#0d1512',0,.75,1,1,16);k.sp(.012,s*.166,.09,.325,'#ffffff',.6,1,1,1,8);k.add(new T.TorusGeometry(.044,.013,8,20),'#cdbb82',0,k.m(s*.142,.075,.315,0,s*(PI/2-.25)),23);k.sp(.008,s*.03,.028,.507,'#2a2016',0,1,1,1,6)}k.pipe([[-.1,-.042,.35],[-.06,-.04,.45],[0,-.036,.515],[.06,-.04,.45],[.1,-.042,.35]],.007,'#5a4426')}
  const skin=(u,v)=>{const c=mixc('#5b4a28','#6d5b34',nz(v*9,u*7));return c.lerp(K('#dccb94'),sst(.86,1,Math.abs(C(u*TAU)))*.55+(S(u*TAU)<-.1?.55:0))};
  // each flipper grows out of its own shoulder: thick and pale where it leaves the shell, thinning into the blade
  const arm=(root,to)=>(u,v)=>skin(u,v).lerp(K('#d9c98d'),sst(to,0,v*(1+root)-root+.05*(nz(u*8,v*14)-.5))*.9),swell=(t,w)=>Math.exp(-t*t/w/w);
  {const k=parts.fl=new Kit;fin(k,1.12,t=>.17+.05*S(t*PI*.9)-.62*Math.pow(t,1.7),t=>-.17-.13*S(Math.min(1,t*1.7)*PI)-.66*Math.pow(t,1.35),t=>.055*(1-t*.8)+.055*swell(t,.2),arm(.09,.3),23,hi?38:20,hi?14:8,1,.09)}
  {const k=parts.rl=new Kit;fin(k,.5,t=>.1+.03*S(t*PI)-.24*t*t+.03*swell(t,.25),t=>-.11-.13*S(t*PI*.8)-.3*t*t,t=>.038*(1-t*.8)+.042*swell(t,.3),arm(.24,.5),23,hi?22:12,hi?10:8,1,.24)}
  return parts}
/* ---------- manta ray, 6.8 across ---------- */
function manta(hi){const k=new Kit,n=hi?96:48,m=hi?34:18;const lead=a=>1.55-.35*a*a-1.55*Math.pow(a,2.2)+.18*S(a*PI),trail=a=>-1.5+1.05*Math.pow(a,.75)-.75*Math.pow(a,3)-.1*S(a*PI*2),top=(x,q)=>{const a=Math.abs(x);return(.5*Math.pow(1-a,1.7)+.035*(1-a*a))*Math.pow(Math.max(0,1-Math.pow(Math.abs(q),2.4)),.6)};
  // height of the belly at a point, so the mouth and gills lie on the skin
  const under=(x,z)=>{const a=Math.abs(x)/3.4,L=lead(a),R=trail(a);return a*a*.12-.62*top(a,(z-R)/(L-R)*2-1)};
  for(const s of[1,-1])sheet(k,n,m,(u,v)=>{const x=u*2-1,a=Math.abs(x),q=v*2-1,c=(lead(a)+trail(a))/2,h=(lead(a)-trail(a))/2*Math.sqrt(Math.max(0,1-Math.pow(a,14))),L=c+h,R=c-h,z=mix(R,L,v);return[x*3.4,s*top(x,q)*(s>0?1:.62)+a*a*.12,z]},(u,v,x,y,z)=>{const a=Math.abs(x);if(s>0){const p=sst(.5,.25,Math.hypot((a-.95)*.75,(z-.78)*1.1+.25*S(a*2)))*.95,c=mixc('#132230','#243a4b',nz(x*1.3+5,z*1.3));return c.lerp(K('#e3ebec'),p).lerp(K('#3b5566'),sst(2.6,3.4,a)*.5)}const c=mixc('#f2f5f3','#c9d3d4',sst(1.7,3.3,a));for(let i=0;i<14;i++)if(Math.hypot(x-(hash(i,2)-.5)*2.2,z-(hash(i,5)-.75)*1.6)<.06+hash(i,8)*.1)c.lerp(K('#33444e'),.85);return c.lerp(K('#4c5f69'),sst(-.1,-1.4,z)*.25)},24,0,s<0);
  for(const s of[-1,1]){k.fine(()=>{for(let i=0;i<5;i++)k.pipe([[s*(.28+i*.02),.55-i*.2],[s*.5,.5-i*.2],[s*(.68-i*.04),.42-i*.2]].map(([x,z])=>[x,under(x,z)-.004,z]),.016,'#7d8e95')});
   const o=k.o;k.o=o.clone().multiply(k.m(s*.66,-.01,1.12,0,s*-.12));
   // the two head fins start deep inside the body and are closed at both ends
   sheet(k,12,20,(u,v)=>{const a=u*TAU,w=Math.max(0,v*1.3-.3),r=.17*(1-w*.55)*Math.sqrt(Math.max(0,1-Math.pow(1-Math.min(1,v*5),2)))*Math.sqrt(Math.max(0,1-Math.pow(v,8)));return[S(a)*r*.42-s*.22*w*w,C(a)*r-.12*w*w,v*1.2]},(u,v)=>mixc('#172836','#e6edee',s*S(u*TAU)<0?.7:.05),24);k.o=o;k.sp(.07,s*.93,.02,1.5,'#0a141b',0,1,.8,1,16);k.sp(.016,s*.97,.045,1.555,'#ffffff',.6,1,1,1,8)}
  sheet(k,18,3,(u,v)=>{const x=(u-.5)*1.1,z=1.52-.06*Math.abs(x)-.1*v*(1-Math.pow(u*2-1,2));return[x,under(x,z)-.006,z]},()=>K('#0c1a24'),24);sheet(k,8,24,(u,v)=>{const a=u*TAU,r=.045*Math.pow(1-v,.8)+.004;return[S(a)*r+.22*S(v*3.4)*v,.03+C(a)*r+.1*v*v,-1.35-v*3.1]},()=>K('#1b2c3a'),24);fin2(k,0,.2,-1.15,.28,.34);return k}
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
/* ---------- bottlenose dolphin, 3 long ---------- */
function dolphin(hi){
  const k=new Kit,lip=z=>-.088+.05*sst(1.24,1.07,z);
  const B=torso([[-1.5,.02,.002,.002],[-1.42,.02,.03,.05],[-1.2,.02,.052,.12],[-.8,.015,.125,.2],[-.3,0,.245,.285],[.2,0,.312,.325],[.62,0,.288,.297],[.9,0,.237,.252],[1.07,.004,.195,.222],[1.18,-.008,.148,.17],[1.26,-.045,.095,.103],[1.36,-.075,.07,.059],[1.47,-.084,.056,.046],[1.54,-.087,.035,.031],[1.57,-.087,.002,.002]],(s,c,z,y,w,h)=>{
    const Y=y+c*h,d=Y-lip(z),j=sst(1.05,1.12,z)*sst(1.575,1.545,z),r=1-.075*j*Math.exp(-d*d*9000);
    // a ridge along the tail, above and below, and a crease where the beak meets the forehead
    const thin=1-.35*sst(-.7,-1.2,z)*Math.pow(Math.abs(c),3),crease=1-.07*Math.exp(-Math.pow((z-1.245)/.02,2))*sst(-.2,.5,c);
    return[s*w*r*thin*crease,y+c*h*r*crease]
  });
  const CAPE=K('#33495a'),SIDE=K('#718d9c'),LIGHT=K('#a9bfc8'),BELLY=K('#f4f1ec'),PINK=K('#f0d6cf'),INK=K('#1c2a34');
  sheet(k,hi?64:26,hi?84:34,(u,v)=>B.skin(u*TAU,v),(u,v,x,y,z)=>{
    const m=nz(z*3+40,y*7+x*3+9),f=nz(z*14+5,y*16+x*8+30),h=y+.035*(m-.5)+.012*(f-.5);
    const c=SIDE.clone().lerp(LIGHT,sst(.06,-.07,h)*.75);
    c.lerp(CAPE,sst(.09+.05*S(z*1.5+.5),.21+.03*S(z*2),h));                                    // the dark cape over the back
    c.lerp(LIGHT,streak(y,z,[.03,.95],[.2,.1],.075)*.55+streak(y,z,[.2,.1],[.13,-.5],.06)*.35); // a pale sweep up behind the eye
    c.lerp(BELLY,sst(-.085,-.165,h+.09*sst(-.4,-1.2,z)-.05*sst(1.05,1.25,z)));
    c.lerp(PINK,sst(-.2,-.32,y)*sst(-.8,0,z)*.55);
    c.lerp(CAPE,(streak(y,z,[-.02,1.05],[-.16,.68],.03)*.8+streak(y,z,[0,1.1],[-.03,1.25],.022)*.7)*sst(.02,.08,Math.abs(x))); // eye to flipper, eye to beak
    c.lerp(CAPE,sst(-.062,-.04,y)*sst(1.25,1.33,z)*.65);
    c.lerp(LIGHT,sst(.9,.94,nz(z*3.2+9,y*42+x*20+3))*.3*sst(-.1,.05,h));                        // thin old scratches
    const d=y-lip(z);
    return c.lerp(INK,sst(1.05,1.1,z)*Math.exp(-d*d*16000)*.9)
  },24);
  for(const s of[-1,1]){
    const[ex,ey,ez]=B.on(B.aOf(-.004,1.085,s),1.085);
    k.sp(.044,ex-s*.022,ey,ez,'#2c3f4d',0,.7,.72,1.15,hi?16:10);
    k.sp(.027,ex-s*.001,ey-.001,ez+.003,'#070b0e',0,.8,.92,1.1,hi?16:10);
    k.sp(.0075,ex+s*.019,ey+.01,ez+.013,'#ffffff',.7,1,1,1,8);
    const o=k.o,tone=(u,v)=>{const up=S(u*TAU);return CAPE.clone().lerp(SIDE,.55*sst(.45,0,v)+.25*nz(v*9,u*6)).lerp(LIGHT,sst(.1,-.5,up)*.35)};
    k.o=o.clone().multiply(k.m(s*.2,-.17,.57,0,s*.5,s*-.55));
    fin(k,.56,t=>.15-.06*t-.23*t*t,t=>-.13+.03*S(t*PI)-.18*t*t,.038,tone,24,hi?18:9,hi?8:5,s,.3);
    k.o=o.clone().multiply(k.m(0,.02,-1.36));
    fin(k,.5,t=>.2-.38*Math.pow(t,1.2),t=>-.13-.16*S(Math.min(1,t*1.6)*PI/2)-.2*t*t,.04,tone,24,hi?18:9,hi?8:5,s,.12);
    k.o=o
  }
  const o=k.o,q=t=>Math.pow(1-t,.75);
  k.o=o.clone().multiply(k.m(0,.29,-.02,0,0,PI/2));
  fin(k,.36,t=>.25*q(t)-.36*t*t,t=>-.23*q(t)-.36*t*t-.02*S(t*PI),.04,(u,v)=>CAPE.clone().lerp(SIDE,.3*nz(v*8,u*5)),24,hi?18:9,hi?8:5,1,.2);
  k.o=o;
  const[bx,by,bz]=B.on(0,.93);
  k.sp(.026,bx,by-.006,bz,'#16222b',0,1.15,.35,.7,12);
  k.sp(.022,bx,by-.002,bz+.013,'#4d6574',0,1.2,.4,.55,10);
  return k
}
/* ---------- sharks, built 3.4 long ---------- kind: 'hammer' a scalloped hammerhead, 'reef' a blacktip reef shark */
function shark(kind,hi){
  const k=new Kit,H=kind=='hammer',nose=H?1.42:1.68;
  const P=[[-1.32,.075,.004,.004],[-1.24,.07,.034,.05],[-1.05,.055,.062,.08],[-.75,.035,.112,.14],[-.35,.01,.178,.215],[.1,0,.23,.272],[.5,-.004,.24,.272],[.85,0,.212,.228]];
  const B=torso(P.concat(H?[[1.08,.004,.165,.165],[1.24,.004,.13,.112],[1.36,.004,.1,.07],[1.42,.004,.01,.01]]:[[1.12,.006,.172,.17],[1.34,.012,.128,.118],[1.53,.016,.08,.066],[1.64,.016,.036,.03],[1.68,.016,.002,.002]]),(s,c,z,y,w,h)=>{
    const keel=1+.25*sst(-.95,-1.15,z)*Math.pow(Math.abs(s),6);
    return[s*w*keel,y+c*h*(c<0?1-.16*sst(.3,1.1,z):1)]
  });
  const TOP=K(H?'#59626a':'#6f6a60'),SIDE=K(H?'#8d979c':'#a39a86'),BELLY=K('#f5f3ec'),INK=K('#15181b');
  const skin=(u,v,x,y,z)=>{
    const m=nz(z*3.4+60,y*6+x*4+12),f=nz(z*18+8,y*20+x*14+44),h=y+.05*(m-.5)+.016*(f-.5),c=TOP.clone().lerp(SIDE,sst(.22,-.02,h));
    c.multiplyScalar(.92+.16*f);
    c.lerp(BELLY,sst(-.03,-.085,h-.05*sst(.5,-.6,z)));
    if(!H)c.lerp(BELLY,streak(y,z,[-.03,.1],[.06,-.75],.05)*.75);      // the reef shark's white flash
    return c
  };
  sheet(k,hi?60:26,hi?78:32,(u,v)=>B.skin(u*TAU,v),skin,24);
  const tip=(t0,ink)=>(u,v,x,y,z)=>{const up=S(u*TAU),c=TOP.clone().lerp(SIDE,.5*nz(v*9+3,u*7));if(ink=='under')c.lerp(BELLY,sst(.1,-.35,up)*.9);return c.lerp(INK,sst(t0,t0+.07,v+.03*(nz(u*9,v*12)-.5))*(H?.55:.95))};
  const put=(x,y,z,ry,rz,L,lead,trail,th,col,side=1,root=.2)=>{const o=k.o;k.o=o.clone().multiply(k.m(x,y,z,0,ry,rz));fin(k,L,lead,trail,th,col,24,hi?16:8,hi?7:5,side,root);k.o=o};
  // the tall fin on the back, a small one behind it, one below, and the tail with its long upper half
  const D0=H?.56:.4;
  put(0,.235,.36,0,PI/2,D0,t=>.24-.32*t-.2*t*t,t=>-.2-.05*t+.09*S(t*PI)-.33*t*t,.036,tip(H?.93:.62));
  put(0,.1,-.8,0,PI/2,H?.13:.15,t=>.1-.16*t,t=>-.09-.16*t,.018,tip(.7),1,.35);
  put(0,-.02,-.78,0,-PI/2,.17,t=>.1-.16*t,t=>-.08-.15*t,.018,tip(.7),1,.4);
  put(0,.06,-1.2,0,PI/2,.74,t=>.13-.86*t,t=>-.07-.62*t-.24*S(Math.min(1,t*1.25)*PI)*(1-t)-.17*t*t,.034,tip(.9),1,.12);
  put(0,.08,-1.2,0,-PI/2,.36,t=>.12-.5*t,t=>-.1-.16*t-.24*t*t-.08*S(t*PI),.032,tip(.72),1,.2);
  for(const s of[-1,1]){
    put(s*.17,-.1,.62,s*.38,s*-.36,H?.52:.6,t=>.17-.18*t-.27*t*t,t=>-.15+.1*S(t*PI)-.3*t*t,.034,tip(H?.95:.82,'under'),s,.25);
    put(s*.08,-.14,-.42,s*.4,s*-.5,.2,t=>.1-.14*t,t=>-.1-.13*t,.02,tip(H?.98:.8,'under'),s,.35);
    // five gill slits
    for(let i=0;i<5;i++){
      const z=.98-i*.062,p=[.085,.035,-.02,-.07].map((y,q)=>B.on(B.aOf(y-(i==0||i==4?.008:0),z-Math.abs(q-1.5)*.007,s),z-Math.abs(q-1.5)*.007));
      k.pipe(p.map(([x,y,q])=>[x-s*.002,y,q]),.0055,'#2f3230')
    }
    if(!H){
      const[ex,ey,ez]=B.on(B.aOf(.036,1.36,s),1.36);
      k.sp(.03,ex-s*.011,ey,ez,'#d9d3b8',0,.6,.85,1.1,hi?16:10);
      k.sp(.021,ex-s*.001,ey,ez+.001,'#0b0e10',0,.6,.9,1.02,hi?16:10);
      k.sp(.006,ex+s*.013,ey+.008,ez+.009,'#ffffff',.7,1,1,1,8);
      k.sp(.009,...B.on(B.aOf(-.03,1.57,s),1.57),'#2b2c2a',0,.7,.6,1.3,8)
    }
  }
  if(H){
    // the hammer: a wing across the front, scalloped along its edge, an eye at each end
    const lead=t=>1.6-.2*t*t+.02*C(t*PI*4)*(1-Math.pow(Math.abs(t),6))-.022*Math.exp(-t*t*260),back=t=>1.2+.06*Math.abs(t)-.05*Math.exp(-t*t*9);
    sheet(k,hi?22:12,hi?56:26,(u,v)=>{const a=u*TAU,t=v*2-1,e=Math.pow(Math.max(0,1-Math.pow(Math.abs(t),10)),.5),l=lead(t),b=back(t),c=C(a);return[t*.56,.006+S(a)*(.056-.012*Math.abs(t))*e*(1-.25*c),(l+b)/2+c*(l-b)/2*e]},(u,v,x,y,z)=>{const c=skin(u,v,x,y>0?y+.06:y-.1,z);return c.multiplyScalar(1)},24);
    for(const s of[-1,1]){
      k.sp(.045,s*.545,.004,1.365,SIDE.getStyle(),0,.75,.85,1.2,hi?16:10);
      k.sp(.03,s*.566,.006,1.37,'#e2dcc0',0,.6,.9,1.05,hi?16:10);
      k.sp(.021,s*.575,.006,1.372,'#0b0e10',0,.6,.95,1,hi?16:10);
      k.sp(.006,s*.587,.014,1.381,'#ffffff',.7,1,1,1,8);
      k.sp(.01,s*.4,-.004,1.468,'#2b2c2a',0,1.5,.5,.6,8)
    }
  }
  // a mouth that turns up at the corners
  const mz=H?1.12:1.36,mw=H?.1:.1,pts=[];
  for(let i=0;i<=8;i++){const t=i/4-1,z=mz+(1-t*t)*.1,a=PI-t*(H?.75:.95);pts.push(B.on(a,z).map((q,j)=>j==1?q-.001:q))}
  k.pipe(pts,.0065,'#3a2f2d');
  return k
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
function crab(hi=true){
  const k=new Kit,L=[],tag=(f,build)=>{build();while(L.length<k.A.p.length)L.push(...f)},g2=(x,m,w)=>Math.exp(-(x-m)*(x-m)/w/w);
  const RED=K('#a8321b'),DEEP=K('#6b1c16'),SUN=K('#e8703a'),PALE=K('#f0d3a4'),TIP=K('#2b1614');
  // the outline: broad in front with a row of teeth, narrow behind
  const rim=a=>{const c=C(a),f=Math.abs(a>PI?a-TAU:a),t=sst(.5,.7,f)*sst(1.65,1.45,f),w=1+.055*t*Math.abs(((f-.5)/.2%1+1)%1*2-1);return[S(a)*.186*(1-.3*sst(.1,-1,c))*w,(c>0?.118:.112)*Math.sign(c)*Math.pow(Math.abs(c),.8)*w+.012]};
  // swellings and grooves of the back, x and z from -1 to 1
  const lumps=(x,z)=>{const a=Math.abs(x);return .012*g2(a,.42,.2)*g2(z,.28,.3)+.013*g2(a,0,.2)*g2(z,.1,.32)+.01*g2(a,.45,.22)*g2(z,-.42,.26)-.012*g2(a,.21+.12*z*z,.045)*sst(-.75,-.3,z)*sst(.8,.4,z)-.008*g2(z,-.14+.25*a,.05)*sst(.9,.5,a)};
  tag([0,0,0],()=>{
    sheet(k,hi?72:36,hi?26:13,(u,v)=>{const a=u*TAU,r=Math.pow(v,.8),[X,Z]=rim(a);return[X*r,.1+.068*Math.pow(Math.max(0,1-Math.pow(r,2.6)),.8)+lumps(S(a)*r,C(a)*r)*sst(1,.85,r),Z*r]},
      (u,v,x,y,z)=>{const a=u*TAU,r=Math.pow(v,.8),l=lumps(S(a)*r,C(a)*r),c=RED.clone().lerp(DEEP,.75*nz(x*30+9,z*30+4));c.lerp(SUN,sst(.0,.012,l)*.55+sst(.8,1,r)*.5);c.lerp(DEEP,sst(0,-.007,l)*.8);c.lerp(PALE,sst(.76,.8,nz(x*75+3,z*75+20))*.6+sst(.965,1,r)*.55);return c},24);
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
    tag([1,0,0],()=>limb(k,P,hi?8:6,hi?2:1,(u,v)=>{const j=Math.min(...[4,7,10].map(e=>Math.abs(v*12-e))),c=RED.clone().lerp(DEEP,.55*nz(v*30+i*5,u*6)*(.6+.4*C(u*TAU)));c.lerp(SUN,.3+.35*S(v*40));c.lerp(PALE,sst(.6,.1,j)*.65);return c.lerp(TIP,sst(.86,.93,v))},24,1.3));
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
  const DARK=K('#22333f'),SIDE=K('#41596a'),PALE=K('#e6ebe6'),LINE=K('#5f7780');
  const hide=(u,v,x,y,z)=>{
    const a=u*TAU,m=nz(x*1.7+z*.9+20,y*1.7+z*.6+9),f=nz(z*4.1+30,y*5+x*2+11),c=DARK.clone().lerp(SIDE,sst(1.2,-.7,y)*.8+.3*(m-.5));
    const w=sst(-.42,-.72,y+.5*(m-.5)+.18*(f-.5)-.25*sst(1,-3,z)+.12*sst(3,6,z));
    c.lerp(PALE,w*.94);
    c.lerp(LINE,groove(a,z)*(.35+.45*w));
    c.lerp(PALE,sst(.88,.93,nz(z*1.1+x*5+50,y*8+z*3))*.28*(1-w));      // old scratches
    c.lerp(PALE,sst(.9,.95,nz(z*4.5+7,x*5+y*5+70))*.3);
    const d=y-lip(z);
    return c.lerp(K('#0f1a21'),sst(3.7,4.2,z)*Math.exp(-d*d*700)*.8)
  };
  sheet(k,hi?168:64,hi?96:44,(u,v)=>skinAt(u*TAU,v),hide,24);
  // a point on the skin at length z, for things that sit on it
  const vOf=z=>{let a=0,b=1;for(let i=0;i<22;i++){const m=(a+b)/2;at(m)[0]<z?a=m:b=m}return a},on=(a,z)=>skinAt(a,vOf(z));
  const aOf=(y,z,s)=>{let a=.05,b=PI-.05;const v=vOf(z);for(let i=0;i<20;i++){const m=(a+b)/2;skinAt(m,v)[1]>y?a=m:b=m}return s>0?a:TAU-a};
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
    fin(k,4.7,t=>.6-.12*t-1.05*Math.pow(t,2.6)+.075*Math.abs(S(t*19))*sst(.06,.2,t)*sst(1,.9,t),t=>-.55+.16*S(t*PI)-.75*Math.pow(t,2.4),.17,(u,v,x,y,z)=>{
      const up=S(u*TAU),e=nz(x*2.4+40,z*3+12),c=PALE.clone().lerp(LINE,.3*nz(x*4,z*5+30));
      return up>.05?c.lerp(DARK,sst(.05,.25,up)*sst(.25,.45,e+.35-.12*v*3)):c},24,hi?46:20,hi?12:6,s,.16);
    k.o=o.clone().multiply(k.m(0,.25,-6.35,0,0,s*.04));
    fin(k,2.55,t=>.85-1.75*Math.pow(t,1.25),t=>-.4-.5*S(Math.min(1,t*1.7)*PI/2)-.62*t*t+.035*S(t*40)*sst(.1,.3,t),.13,(u,v,x,y,z)=>{
      const up=S(u*TAU),e=nz(x*2+4,z*2.4+60),c=DARK.clone().lerp(SIDE,.5*e);
      return up<-.05?c.lerp(PALE,sst(-.05,-.3,up)*sst(.28,.5,e+.12)*sst(.99,.85,Math.abs(C(u*TAU)))):c},24,hi?36:16,hi?10:6,s,.1);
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
function eel(hi){const k=new Kit;sheet(k,hi?9:6,hi?18:9,(u,v)=>{const a=u*TAU,r=.021*(v>.93?Math.sqrt(Math.max(0,1-Math.pow((v-.93)/.07,2)))*1.15+.0001:1+.18*sst(.8,.93,v));return[S(a)*r,v*.62,C(a)*r]},(u,v)=>{const d=hash(Math.floor(v*26),Math.floor(u*6));return d>.8&&v<.88?K('#4a3b34'):mixc('#f3efe2','#e9c56a',S(v*40)>.3?.55:0)},24);for(const s of[-1,1])k.sp(.008,s*.019,.595,.012,'#101010',0,1,1,1,6);return k}
/* ---------- jellyfish: bell, frilly arms and tentacles; part id sits in uv2 (x) ---------- */
function jelly(hi){const P=[],U=[],Q=[],I=[];let b=0;const add=(nu,nv,f,id)=>{for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){P.push(...f(i/nu,j/nv));U.push(i/nu,j/nv);Q.push(id)}for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=b+j*(nu+1)+i;I.push(a,a+1,a+nu+1,a+1,a+nu+2,a+nu+1)}b+=(nu+1)*(nv+1)};
  const n=hi?48:24;add(n,hi?18:9,(u,v)=>{const a=u*TAU,q=v*PI*.56,r=S(q)*(1+.035*Math.cos(a*16)*v*v);return[S(a)*r,C(q)*.82,C(a)*r]},0);add(n,6,(u,v)=>{const a=u*TAU,q=PI*.5*(1-v)*1.02,r=S(q)*.82;return[S(a)*r,C(q)*.42,C(a)*r]},.5);
  for(let i=0;i<5;i++){const a0=i/5*TAU;add(6,hi?26:12,(u,v)=>{const w=(.16+.1*S(v*PI))*(1-v*.55),e=(u-.5)*2,a=a0+v*.9,r=.16+.1*v;return[S(a)*r+C(a)*e*w,.3-v*2.5,C(a)*r-S(a)*e*w+.06*S(v*34+u*5)*Math.abs(e)]},1)}
  const m=hi?22:10;for(let i=0;i<m;i++){const a=i/m*TAU,L=1.7+hash(i,3)*2.1;add(1,hi?18:8,(u,v)=>[S(a)*.94+(u-.5)*.022*C(a),-.08-v*L,C(a)*.94-(u-.5)*.022*S(a)],2)}
  const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setAttribute('part',new T.Float32BufferAttribute(Q,1));g.setIndex(I);g.computeVertexNormals();return g}
return{turtle,manta,dolphin,shark,whale,crab,eel,jelly,sheet,loft,fin}})();
