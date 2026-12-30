/* Looks for visual mistakes in the stone buildings, without a browser.
   node find-blinking.js REPO ATLANTIS|HARBOR [blink] [float] [cross] [holes] [only=name] [low]
   blink: flat faces that lie in the same plane, look the same way and overlap. float: things that touch nothing.
   cross: things that stick through or into a MASONRY wall or floor. holes: faces seen from behind (missing backs). */
const fs=require('fs'),vm=require('vm'),path=require('path'),[,,ROOT,WHO,...A]=process.argv,has=q=>A.includes(q),only=(A.find(a=>a.startsWith('only='))||'').slice(5);
const el=()=>new Proxy(function(){},{get:(t,k)=>k==Symbol.toPrimitive?()=>0:k=='style'?{}:k in t?t[k]:el(),set:(t,k,v)=>(t[k]=v,true),apply:()=>el(),construct:()=>el()});
Object.assign(globalThis,{window:globalThis,document:{createElement:el,getElementById:()=>null,querySelector:()=>null,addEventListener(){}},localStorage:{getItem:()=>null,setItem(){}},addEventListener(){}});
const list=[...fs.readFileSync(path.join(ROOT,'index.html'),'utf8').matchAll(/<script src="([^"?]+)/g)].map(m=>m[1]).filter(f=>!f.startsWith('js/game/'));
const PUT=new Set,WALLS=[],FLOORS=[];globalThis.__W=(...a)=>WALLS.push(a);globalThis.__F=(...a)=>FLOORS.push(a);
for(const f of list){let s=fs.readFileSync(path.join(ROOT,f),'utf8');
  if(f.endsWith('masonry.js')){s=s.replace(/(function wall\(k,\[x0,z0\],\[x1,z1\],y,h,ops=\[\],o=\{\}\)\{)/,'$1__W(k.o.clone(),x0,z0,x1,z1,y,h,ops,o.t||.8);').replace(/(function floor\(k,x0,z0,x1,z1,y,holes=\[\],o=\{\}\)\{)/,'$1__F(k.o.clone(),x0,z0,x1,z1,y,holes,o.t||.6);')}
  s.split('\n').forEach((l,i)=>{if(/^const (put|blk|shard)=|^function (blk|shard)\(/.test(l))PUT.add(path.basename(f,'.js')+':'+(i+1))});
  try{vm.runInThisContext(s,{filename:f})}catch(e){if(/atlantis|masonry|palace|library|harbor|pharos|models|creatures|colossus|oldships|undercity|cavern/.test(f))console.log('LOAD',f,e.message.slice(0,200))}}
const T=THREE,comps=[];let part='';
const Kit=vm.runInThisContext('MODELS').Kit,add=Kit.prototype.add;
Kit.prototype.add=function(...a){const b=this.cur,v0=b.p.length/3,i0=b.i.length,r=add.apply(this,a);
  const st=new Error().stack.split('\n').slice(2).map(l=>(l.match(/js\/([\w]+)\.js:(\d+):(\d+)/)||[]).slice(1)).filter(l=>l.length&&l[0]!='models');
  const seen=[];for(const l of st){if(PUT.has(l[0]+':'+l[1]))continue;const q=l[0]+':'+l[1]+':'+l[2];if(!seen.includes(q))seen.push(q);if(seen.length>4)break}
  comps.push({k:this,b,v0,v1:b.p.length/3,i0,i1:b.i.length,at:seen.join('<')});return r};
const mod=vm.runInThisContext(WHO),t0=Date.now();
const it=mod.parts(has('low')),AT=vm.runInThisContext('ATLANTIS');let c0=0;
for(;;){const q=mod.guest?AT.kit.lend(mod.guest,has('low'),()=>it.next()):it.next();if(q.done)break;const p=q.value;if(!p||!p.kit)continue;for(const c of comps)if(!c.n&&c.k==p.kit)c.n=p.n,c.p=p}
const use=comps.filter(c=>c.n&&(has('low')||c.p.lod!='far')&&(!only||new RegExp(only).test(c.n)));
let N=0;for(const c of use)N+=(c.i1-c.i0)/3;
const P=new Float64Array(N*9),NR=new Float64Array(N*3),AR=new Float64Array(N),OW=new Int32Array(N);let t=0;
use.forEach((c,ci)=>{const o=c.p.turn?c.p.at:[0,0,0];c.t0=t;for(let i=c.i0;i<c.i1;i+=3){for(let q=0;q<3;q++){const v=c.b.i[i+q]*3;for(let e=0;e<3;e++)P[t*9+q*3+e]=c.b.p[v+e]+o[e]}
  const p=t*9,ax=P[p+3]-P[p],ay=P[p+4]-P[p+1],az=P[p+5]-P[p+2],bx=P[p+6]-P[p],by=P[p+7]-P[p+1],bz=P[p+8]-P[p+2];let x=ay*bz-az*by,y=az*bx-ax*bz,z=ax*by-ay*bx,l=Math.hypot(x,y,z);AR[t]=l/2;if(l<1e-9)l=1;NR[t*3]=x/l;NR[t*3+1]=y/l;NR[t*3+2]=z/l;OW[t]=ci;t++}c.t1=t});
console.log(WHO,'parts',new Set(use.map(c=>c.n)).size,'pieces',use.length,'triangles',N,'walls',WALLS.length,'ms',Date.now()-t0);
// ---- box tree
const ID=new Int32Array(N).map((_,i)=>i),bx=[],nd=[];const cen=new Float64Array(N*3);for(let i=0;i<N;i++)for(let e=0;e<3;e++)cen[i*3+e]=(P[i*9+e]+P[i*9+3+e]+P[i*9+6+e])/3;
const LO=new Float64Array(N*3),HI=new Float64Array(N*3);for(let i=0;i<N;i++)for(let e=0;e<3;e++){LO[i*3+e]=Math.min(P[i*9+e],P[i*9+3+e],P[i*9+6+e]);HI[i*3+e]=Math.max(P[i*9+e],P[i*9+3+e],P[i*9+6+e])}
function build(a,b){const n=nd.length;nd.push(0);const B=[1e9,1e9,1e9,-1e9,-1e9,-1e9],Cn=[1e9,1e9,1e9,-1e9,-1e9,-1e9];for(let i=a;i<b;i++){const q=ID[i]*3;for(let e=0;e<3;e++){B[e]=Math.min(B[e],LO[q+e]);B[3+e]=Math.max(B[3+e],HI[q+e]);Cn[e]=Math.min(Cn[e],cen[q+e]);Cn[3+e]=Math.max(Cn[3+e],cen[q+e])}}
  bx.push(...B);if(b-a<=6){nd[n]=[a,b];return n}let ax=0;for(let e=1;e<3;e++)if(Cn[3+e]-Cn[e]>Cn[3+ax]-Cn[ax])ax=e;const m=(Cn[ax]+Cn[3+ax])/2;let i=a,j=b-1;while(i<=j){if(cen[ID[i]*3+ax]<m)i++;else{const s=ID[i];ID[i]=ID[j];ID[j]=s;j--}}if(i==a||i==b)i=(a+b)>>1;
  build(a,i);nd[n]=-build(i,b);return n}
build(0,N);const BX=new Float64Array(bx),stk=new Int32Array(256);
// nearest hit along a ray: [distance, triangle], skipping the piece `no`
function ray(ox,oy,oz,dx,dy,dz,max,no=-1){let s=0,best=max,hit=-1;const ix=1/dx,iy=1/dy,iz=1/dz;stk[s++]=0;while(s){const n=stk[--s],b=n*6;let a0=(BX[b]-ox)*ix,a1=(BX[b+3]-ox)*ix,b0=(BX[b+1]-oy)*iy,b1=(BX[b+4]-oy)*iy,c0=(BX[b+2]-oz)*iz,c1=(BX[b+5]-oz)*iz;const lo=Math.max(Math.min(a0,a1),Math.min(b0,b1),Math.min(c0,c1),0),hi=Math.min(Math.max(a0,a1),Math.max(b0,b1),Math.max(c0,c1),best);if(!(lo<=hi))continue;const q=nd[n];if(typeof q=='number'){stk[s++]=n+1;stk[s++]=-q;continue}
  for(let i=q[0];i<q[1];i++){const t=ID[i];if(OW[t]==no)continue;const p=t*9,e1x=P[p+3]-P[p],e1y=P[p+4]-P[p+1],e1z=P[p+5]-P[p+2],e2x=P[p+6]-P[p],e2y=P[p+7]-P[p+1],e2z=P[p+8]-P[p+2],hx=dy*e2z-dz*e2y,hy=dz*e2x-dx*e2z,hz=dx*e2y-dy*e2x,a=e1x*hx+e1y*hy+e1z*hz;if(Math.abs(a)<1e-12)continue;const f=1/a,sx=ox-P[p],sy=oy-P[p+1],sz=oz-P[p+2],u=f*(sx*hx+sy*hy+sz*hz);if(u<0||u>1)continue;const qx=sy*e1z-sz*e1y,qy=sz*e1x-sx*e1z,qz=sx*e1y-sy*e1x,v=f*(dx*qx+dy*qy+dz*qz);if(v<0||u+v>1)continue;const d=f*(e2x*qx+e2y*qy+e2z*qz);if(d>1e-5&&d<best){best=d;hit=t}}}return[best,hit]}
const DIR=[];for(let i=0;i<64;i++){const y=1-(i+.5)/32,r=Math.sqrt(1-y*y),a=i*2.39996;DIR.push([Math.cos(a)*r+1e-7,y+1e-7,Math.sin(a)*r+1e-7])}
// can this spot be seen, looking from the side n points to? 0 buried, else how many of the rays run free
function seen(x,y,z,nx,ny,nz){let ok=0,back=0,n=0;for(const[a,b,c]of DIR){if(a*nx+b*ny+c*nz<.15)continue;n++;const[d,h]=ray(x+nx*.02,y+ny*.02,z+nz*.02,a,b,c,3);if(h>=0&&NR[h*3]*a+NR[h*3+1]*b+NR[h*3+2]*c>0)back++;else if(d>.7)ok++}return back>n*.4?0:ok/n}
// where a spot is, in the space of the building it belongs to
const FR=mod.PLAN?Object.entries(mod.PLAN).filter(([,v])=>v.length>=4&&/palace|library/.test(v==mod.PLAN.palace?'palace':v==mod.PLAN.library?'library':'')).map(([n,[x,z,y,r]])=>[n,x,z,y,r]):[];
const where=(x,y,z)=>{for(const[n,X,Z,Y,r]of FR){const a=x-X,b=z-Z;if(Math.hypot(a,b)<58){const c=Math.cos(r),s=Math.sin(r);return n+'('+[a*c-b*s,y-Y,a*s+b*c].map(v=>v.toFixed(1))+')'}}return'('+[x,y,z].map(v=>v.toFixed(1))+')'};
const group=(rows,key,line)=>{const M=new Map;for(const r of rows){const k=key(r);M.has(k)||M.set(k,[]);M.get(k).push(r)}return[...M].map(([k,l])=>line(k,l))};
if(has('blink')){
  const B=new Map,K=(t,o=0)=>{const n=t*3,p=t*9,d=NR[n]*P[p]+NR[n+1]*P[p+1]+NR[n+2]*P[p+2];return[Math.round(NR[n]*60),Math.round(NR[n+1]*60),Math.round(NR[n+2]*60),Math.floor(d/.05)+o].join()};
  for(let t=0;t<N;t++)if(AR[t]>.004)for(const o of[0,1]){const q=K(t,o);B.has(q)||B.set(q,[]);B.get(q).push(t)}
  const res=new Map,done=new Set;
  const col=t=>{const c=use[OW[t]],v=c.b.i[c.i0+(t-c.t0)*3];return[c.b.c[v*3],c.b.c[v*3+1],c.b.c[v*3+2],c.b.m[v*3+1]]};
  for(const l of B.values()){if(l.length<2)continue;const n=l[0]*3,nx=NR[n],ny=NR[n+1],nz=NR[n+2];let ux,uy,uz;Math.abs(ny)<.9?[ux,uy,uz]=[nz,0,-nx]:[ux,uy,uz]=[1,0,0];{const d=ux*nx+uy*ny+uz*nz;ux-=d*nx;uy-=d*ny;uz-=d*nz;const h=Math.hypot(ux,uy,uz);ux/=h;uy/=h;uz/=h}const vx=ny*uz-nz*uy,vy=nz*ux-nx*uz,vz=nx*uy-ny*ux;
    const Q=l.map(t=>{const p=t*9,o=[];for(let q=0;q<3;q++){const x=P[p+q*3],y=P[p+q*3+1],z=P[p+q*3+2];o.push([x*ux+y*uy+z*uz,x*vx+y*vy+z*vz])}return{t,o,x0:Math.min(o[0][0],o[1][0],o[2][0]),x1:Math.max(o[0][0],o[1][0],o[2][0]),y0:Math.min(o[0][1],o[1][1],o[2][1]),y1:Math.max(o[0][1],o[1][1],o[2][1])}}).sort((a,b)=>a.x0-b.x0);
    for(let i=0;i<Q.length;i++)for(let j=i+1;j<Q.length&&Q[j].x0<Q[i].x1-.02;j++){const a=Q[i],b=Q[j];if(OW[a.t]==OW[b.t]||b.y0>a.y1-.02||b.y1<a.y0+.02)continue;
      if(NR[a.t*3]*NR[b.t*3]+NR[a.t*3+1]*NR[b.t*3+1]+NR[a.t*3+2]*NR[b.t*3+2]<.9997)continue;const id=a.t<b.t?a.t*N+b.t:b.t*N+a.t;if(done.has(id))continue;
      let poly=a.o;const w=(b.o[1][0]-b.o[0][0])*(b.o[2][1]-b.o[0][1])-(b.o[1][1]-b.o[0][1])*(b.o[2][0]-b.o[0][0])>0?1:-1;
      for(let e=0;e<3&&poly.length;e++){const A=b.o[e],C=b.o[(e+1)%3],f=p=>w*((C[0]-A[0])*(p[1]-A[1])-(C[1]-A[1])*(p[0]-A[0])),o=[];for(let q=0;q<poly.length;q++){const p=poly[q],r=poly[(q+1)%poly.length],fp=f(p),fr=f(r);if(fp>=0)o.push(p);if(fp*fr<0){const s=fp/(fp-fr);o.push([p[0]+(r[0]-p[0])*s,p[1]+(r[1]-p[1])*s])}}poly=o}
      if(poly.length<3)continue;let ar=0,cx=0,cy=0;for(let q=0;q<poly.length;q++){const p=poly[q],r=poly[(q+1)%poly.length];ar+=p[0]*r[1]-r[0]*p[1];cx+=p[0];cy+=p[1]}ar=Math.abs(ar)/2;if(ar<.004)continue;cx/=poly.length;cy/=poly.length;
      const on=t=>{const n=t*3,p=t*9;return[NR[n],NR[n+1],NR[n+2],NR[n]*P[p]+NR[n+1]*P[p+1]+NR[n+2]*P[p+2]]};const lift=t=>{const[a,b,c,d]=on(t),bx=cx*ux+cy*vx,by=cx*uy+cy*vy,bz=cx*uz+cy*vz,s=(d-a*bx-b*by-c*bz)/(a*nx+b*ny+c*nz);return[bx+nx*s,by+ny*s,bz+nz*s]};const pa=lift(a.t),pb=lift(b.t),gap=Math.hypot(pa[0]-pb[0],pa[1]-pb[1],pa[2]-pb[2]);if(gap>.006)continue;done.add(id);
      const k=Math.min(OW[a.t],OW[b.t])+'/'+Math.max(OW[a.t],OW[b.t])+'/'+K(a.t);let r=res.get(k);if(!r)res.set(k,r={a:OW[a.t],b:OW[b.t],ar:0,S:[],n:on(a.t),gap,same:0});r.ar+=ar;const ca=col(a.t),cb=col(b.t);if(ca.every((v,i)=>Math.abs(v-cb[i])<.03))r.same+=ar;r.S.push([ar,pa])}}
  const out=[];for(const r of res.values()){if(r.ar<.03)continue;r.S.sort((a,b)=>b[0]-a[0]);let v=0;for(const[,p]of r.S.slice(0,4))v=Math.max(v,seen(...p,r.n[0],r.n[1],r.n[2]));if(v<.04)continue;r.v=v;out.push(r)}
  const sig=c=>use[c].at.split('<').slice(0,3).join('<');
  console.log('\n== BLINK',out.length);group(out,r=>[sig(r.a),sig(r.b)].sort().join('  |  '),(k,l)=>{l.sort((a,b)=>b.ar-a.ar);return[l.reduce((s,r)=>s+r.ar,0),l.length+'x '+l.reduce((s,r)=>s+r.ar,0).toFixed(2)+'m2 same '+(100*l.reduce((s,r)=>s+r.same,0)/l.reduce((s,r)=>s+r.ar,0)).toFixed(0)+'% '+k+'  '+l.slice(0,3).map(r=>where(...r.S[0][1])+'n'+r.n.slice(0,3).map(v=>v.toFixed(1))).join(' ')]}).sort((a,b)=>b[0]-a[0]).forEach(r=>console.log(r[1]))}
if(has('float')){
  const up=use.map((_,i)=>i),find=i=>{while(up[i]!=i)i=up[i]=up[up[i]];return i};
  const near=(x,y,z,r,no,f)=>{let s=0;stk[s++]=0;while(s){const n=stk[--s],b=n*6;if(x<BX[b]-r||x>BX[b+3]+r||y<BX[b+1]-r||y>BX[b+4]+r||z<BX[b+2]-r||z>BX[b+5]+r)continue;const q=nd[n];if(typeof q=='number'){stk[s++]=n+1;stk[s++]=-q;continue}for(let i=q[0];i<q[1];i++){const t=ID[i];if(OW[t]!=no&&f(t))return true}}return false};
  const tri=new T.Triangle,cp=new T.Vector3,pt=new T.Vector3;const dist=(t,x,y,z)=>{const p=t*9;tri.a.set(P[p],P[p+1],P[p+2]);tri.b.set(P[p+3],P[p+4],P[p+5]);tri.c.set(P[p+6],P[p+7],P[p+8]);pt.set(x,y,z);tri.closestPointToPoint(pt,cp);return cp.distanceTo(pt)};
  use.forEach((c,ci)=>{const n=c.t1-c.t0,st=Math.max(1,Math.floor(n/260));for(let t=c.t0;t<c.t1;t+=st)for(let q=0;q<3;q++){const p=t*9+q*3,r=t*9+(q+1)%3*3,dx=P[r]-P[p]+1e-9,dy=P[r+1]-P[p+1]+1e-9,dz=P[r+2]-P[p+2]+1e-9,l=Math.hypot(dx,dy,dz);
      let at=0,g=0;while(g++<6&&l>1e-4){const[d,h]=ray(P[p]+dx/l*at,P[p+1]+dy/l*at,P[p+2]+dz/l*at,dx/l,dy/l,dz/l,l-at,ci);if(h<0)break;up[find(OW[h])]=find(ci);at+=d+1e-4}
      if(q==0||n<200)near(P[p],P[p+1],P[p+2],.02,ci,t=>{if(find(OW[t])!=find(ci)&&dist(t,P[p],P[p+1],P[p+2])<.02)up[find(OW[t])]=find(ci);return false})}});
  const S=new Map;use.forEach((c,i)=>{const r=find(i);S.has(r)||S.set(r,[]);S.get(r).push(i)});const L=[...S.values()].map(l=>({l,n:l.reduce((s,i)=>s+use[i].t1-use[i].t0,0)})).sort((a,b)=>b.n-a.n);
  console.log('\n== FLOAT groups',L.length,'biggest',L[0].n);const rows=L.slice(1).map(({l,n})=>{const B=[1e9,1e9,1e9,-1e9,-1e9,-1e9];for(const i of l)for(let t=use[i].t0;t<use[i].t1;t++)for(let e=0;e<3;e++){B[e]=Math.min(B[e],LO[t*3+e]);B[3+e]=Math.max(B[3+e],HI[t*3+e])}
    let gap='>2';const G=new Set(l);const V=[];for(const i of l)for(let t=use[i].t0;t<use[i].t1;t+=Math.max(1,(use[i].t1-use[i].t0)>>6))V.push(t*9);
    for(const r of[.05,.1,.2,.4,.8,2]){if(V.some(p=>near(P[p],P[p+1],P[p+2],r,-1,t=>!G.has(OW[t])&&dist(t,P[p],P[p+1],P[p+2])<r))){gap='<'+r;break}}
    return{k:use[l[0]].n+' '+use[l[0]].at.split('<').slice(0,3).join('<')+' ('+l.length+')',s:where((B[0]+B[3])/2,(B[1]+B[4])/2,(B[2]+B[5])/2)+' size '+[0,1,2].map(e=>(B[3+e]-B[e]).toFixed(1)).join('x')+' gap'+gap}});
  group(rows,r=>r.k,(k,l)=>console.log(l.length+'x',k,l.slice(0,4).map(r=>r.s).join(' ; ')))}
if(has('cross')){
  const v=new T.Vector3,rows=[];const inv=WALLS.map(([o,x0,z0,x1,z1,y,h,ops,t])=>{const L=Math.hypot(x1-x0,z1-z0),m=o.clone().multiply(new T.Matrix4().makeTranslation(x0,y,z0)).multiply(new T.Matrix4().makeRotationY(Math.atan2(z0-z1,x1-x0)));return{i:m.clone().invert(),m,L,h,t:t/2,open:(a,b)=>ops.some(([p,w,oh,y0=0])=>Math.abs(a-p)<w/2+.02&&b>y0-.05&&b<y0+oh+.02)}}).concat(FLOORS.map(([o,x0,z0,x1,z1,y,holes,t])=>{const m=o.clone().multiply(new T.Matrix4().makeTranslation(x0,y-t/2,z0)).multiply(new T.Matrix4().makeRotationX(Math.PI/2));return{i:m.clone().invert(),m,L:x1-x0,h:z1-z0,t:t/2,fl:1,open:(a,b)=>{const X=a+x0,Z=b+z0;return holes.some(q=>q.length==3?Math.hypot(X-q[0],Z-q[1])<q[2]+.02:X>q[0]-.02&&X<q[2]+.02&&Z>q[1]-.02&&Z<q[3]+.02)}}}));
  for(const w of inv){const e=w.i.elements,cn=new T.Vector3(w.L/2,w.h/2,0).applyMatrix4(w.m),R=Math.hypot(w.L,w.h)/2+1,X=[],qx=i=>X;use.forEach((c,ci)=>{if(/masonry:\d+:\d+<masonry|:wall/.test('')||c.t1-c.t0>60000)return;const p0=c.t0*9;if(Math.hypot(P[p0]-cn.x,P[p0+1]-cn.y,P[p0+2]-cn.z)>R+12)return;
      let mi=0,ma=0,cross=0,spot,into=0;for(let t=c.t0;t<c.t1;t++){const l=[];for(let q=0;q<3;q++){v.set(P[t*9+q*3],P[t*9+q*3+1],P[t*9+q*3+2]).applyMatrix4(w.i);l.push(v.x,v.y,v.z)}
        for(let q=0;q<3;q++){const a=q*3,b=(q+1)%3*3;if(l[a+2]*l[b+2]<0){const s=l[a+2]/(l[a+2]-l[b+2]),x=l[a]+(l[b]-l[a])*s,y=l[a+1]+(l[b+1]-l[a+1])*s;if(x>.45&&x<w.L-.45&&y>.35&&y<w.h-.35&&!w.open(x,y)){cross++;spot=[x,y]}}}
        for(let q=0;q<9;q+=3)if(l[q]>0&&l[q]<w.L&&l[q+1]>0&&l[q+1]<w.h){mi=Math.min(mi,l[q+2]);ma=Math.max(ma,l[q+2])}}
      if(cross&&mi<-w.t-.03&&ma>w.t+.03){v.set(spot[0],spot[1],0).applyMatrix4(w.m);rows.push({k:(w.fl?'FLOOR ':'WALL ')+c.at.split('<').slice(0,3).join('<'),d:Math.min(-mi,ma)-w.t,s:where(v.x,v.y,v.z)+' out '+(Math.min(-mi,ma)-w.t).toFixed(2)})}})}
  console.log('\n== CROSS',rows.length);group(rows,r=>r.k,(k,l)=>[k,l.sort((a,b)=>b.d-a.d)]).sort().forEach(([k,l])=>console.log(l.length+'x',k,l.slice(0,4).map(r=>r.s).join(' ; ')))}
if(has('holes')){
  // from many spots a diver can reach, look every way: the first thing hit should show its front
  const M=new Map;let n=0;const C=[],G=has('fine')?2.4:3.2;const lo=BX.slice(0,3),hi=BX.slice(3,6);for(let x=lo[0]+.7;x<hi[0]+4;x+=G)for(let y=Math.max(lo[1],-9)+.9;y<hi[1]+6;y+=G)for(let z=lo[2]+.7;z<hi[2]+4;z+=G)C.push([x+.3*Math.sin(z*7),y+.3*Math.sin(x*5),z]);
  const T1=Date.now();for(const[x,y,z]of C){if(Date.now()-T1>240000){console.log('time up at',n,'of',C.length);break}if(mod.solid&&mod.solid(x,y,z))continue;let b=0,h0=0;const H=[];for(let i=0;i<64;i++){const[a,B,c]=DIR[i],r=ray(x,y,z,a,B,c,14);if(r[1]<0)continue;h0++;const t=r[1];if(NR[t*3]*a+NR[t*3+1]*B+NR[t*3+2]*c>.02){b++;H.push([t,r[0],a,B,c])}}
    if(b>h0*.6&&h0>30)continue;n++;for(const[t,d,a,B,c]of H){const k=use[OW[t]].n+' '+use[OW[t]].at.split('<').slice(0,3).join('<');let m=M.get(k);if(!m)M.set(k,m=[]);m.push([d,x+a*d,y+B*d,z+c*d,x,y,z])}}
  console.log('\n== HOLES from',n,'spots');[...M].sort((a,b)=>b[1].length-a[1].length).slice(0,70).forEach(([k,l])=>console.log(l.length,k,l.sort((a,b)=>a[0]-b[0]).filter((_,i)=>i%Math.max(1,l.length>>1)==0).slice(0,2).map(q=>where(q[1],q[2],q[3])+' from '+where(q[4],q[5],q[6])).join(' ; ')))}
console.log('done',Date.now()-t0,'ms');
