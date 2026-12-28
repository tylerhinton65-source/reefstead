// plain swimwear for the two bare bodies: loose shorts, and a tank top for the women, cut out of a copy of the body, a little further out.
// Summer clothes for women (tankf, shortsf) are made the same way: shorter shorts, and the sneakers of somebody else (o.shoe).
// What they cover is taken away, so nothing is under the clothes. Their pictures sit in an empty part of the body's own picture (BOX)
const BOX={m:[.425,.82,.575,.995],f:[.33,.845,.67,.99]};
module.exports=(o,sex,id)=>{
  const P=i=>o.pos.slice(i*3,i*3+3),f=sex=='f',I=o.I[1],sum=!/^swim/.test(id),tee=/^(shorts|easy|logo)/.test(id),gym=/^(gym|easy|logo)/.test(id),dress=/^dress/.test(id),hem=gym?.2:dress?.63:sum?.748:f?.60:.56;
  // the bikini's own ties are a piece of the picture at the bottom
  const base=[];for(let i=0;i<I.length;i+=3){const t=[I[i],I[i+1],I[i+2]];if(f&&t.every(v=>o.uv[v*2+1]<.235&&o.uv[v*2]>.26&&o.uv[v*2]<.74))continue;base.push(t)}
  const near=(x,a)=>a-Math.abs(x);
  const crotch=f?.80:.82;
  const shorts=p=>Math.min(p[1]-hem,(tee||gym?1.0:f?1.05:1.0)-p[1],near(p[0],.27));
  const D=o.uv.length/2;let N=D;
  const out=[],[bx,by,bX,bY]=tee?[.33,.885,.67,.995]:BOX[sex],W=[];
  const add=(p,q)=>{o.pos.push(...p);o.nor.push(...q.n);o.uv.push(...q.uv);o.si.push(...q.si);o.sw.push(...q.sw);return N++};
  const get=i=>({p:P(i),n:o.nor.slice(i*3,i*3+3),si:o.si.slice(i*4,i*4+4),sw:o.sw.slice(i*4,i*4+4)});
  const lerp=(a,b,t)=>{const w={};for(const[q,k]of[[a,1-t],[b,t]])q.si.forEach((s,i)=>w[s]=(w[s]||0)+q.sw[i]*k);
    const e=Object.entries(w).sort((x,y)=>y[1]-x[1]).slice(0,4);while(e.length<4)e.push([0,0]);const s=e.reduce((x,y)=>x+y[1],0),sw=e.map(x=>Math.round(x[1]/s*255));sw[0]+=255-sw.reduce((x,y)=>x+y,0);
    return{p:a.p.map((v,i)=>v+(b.p[i]-v)*t),n:a.n.map((v,i)=>v+(b.n[i]-v)*t),si:e.map(x=>+x[0]),sw}};
  const shell=(F,off,box,iter)=>{
    const key=new Map,V=[],T=[],vid=q=>{const k=q.p.map(x=>x.toFixed(4)).join();let n=key.get(k);if(n==null){n=V.length;key.set(k,n);V.push(q)}return n};
    for(const t of base){let q=t.map(get),d=q.map(x=>F(x.p));if(d.every(x=>x<0))continue;const c=[];
      for(let i=0;i<3;i++){const j=(i+1)%3;if(d[i]>=0)c.push(q[i]);if(d[i]>=0!=d[j]>=0)c.push(lerp(q[i],q[j],d[i]/(d[i]-d[j])))}
      const n=c.map(vid);for(let i=2;i<n.length;i++)if(n[0]!=n[i-1]&&n[i-1]!=n[i]&&n[0]!=n[i])T.push([n[0],n[i-1],n[i]])}
    const nb=V.map(()=>new Set),edge=new Map;for(const t of T)for(let i=0;i<3;i++){const a=t[i],b=t[(i+1)%3];nb[a].add(b);nb[b].add(a);const k=Math.min(a,b)+'_'+Math.max(a,b);edge.set(k,(edge.get(k)||0)+1)}
    const rim=new Set;for(const[k,c]of edge)if(c==1)k.split('_').forEach(x=>rim.add(+x));
    const norm=()=>{const n=V.map(()=>[0,0,0]);for(const[a,b,c]of T){const A=V[a].p,B=V[b].p,C=V[c].p,u=B.map((x,i)=>x-A[i]),v=C.map((x,i)=>x-A[i]),w=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];for(const k of[a,b,c])w.forEach((x,i)=>n[k][i]+=x)}return n.map(x=>{const l=Math.hypot(...x)||1;return x.map(y=>y/l)})};
    let n=norm();const base0=V.map(q=>q.p.slice());
    V.forEach((q,i)=>{const k=off(q.p);q.p=q.p.map((x,j)=>x+n[i][j]*k*(j==1?.3:1))});
    for(let r=0;r<iter;r++){const s=V.map((q,i)=>rim.has(i)?q.p:q.p.map((x,j)=>{let a=0;for(const b of nb[i])a+=V[b].p[j];return x*.5+a/nb[i].size*.5}));V.forEach((q,i)=>q.p=s[i])}
    // cloth never sinks into the body
    n=norm();V.forEach((q,i)=>{const d=q.p.reduce((a,x,j)=>a+(x-base0[i][j])*n[i][j],0),m=.004;if(d<m)q.p=q.p.map((x,j)=>x+n[i][j]*(m-d))});n=norm();
    // the picture: round the body from left to right, and from top to bottom
    const ys=V.map(q=>q.p[1]),y0=Math.min(...ys),y1=Math.max(...ys),[a,b,A,B]=box,xs=Math.max(...V.map(q=>Math.abs(q.p[0])));
    const ids=[0,1].map(s=>V.map((q,i)=>null));
    for(const t of T){const z=t.reduce((s,v)=>s+n[v][2],0)<0?1:0,e=t.map(v=>{if(ids[z][v]==null)ids[z][v]=add(V[v].p,{n:n[v],si:V[v].si,sw:V[v].sw,uv:[a+(A-a)*((V[v].p[0]/xs*.48+.5)/2+z/2),1-(b+(B-b)*(1-(ys[v]-y0)/(y1-y0||1)))]});return ids[z][v]});out.push(...e)}
    return T.length};
  const drop=p=>Math.max(0,Math.min(1,((f?1:.97)-p[1])/.3));
  const A=shell(dress?p=>Math.min(shorts(p),p[1]-hem-.025):shorts,gym||dress?p=>.004+.007*Math.max(0,Math.min(1,(p[1]-.6)/.2))*Math.max(0,Math.min(1,(.97-p[1])/.06)):p=>(f&&p[1]>.98?0:.007)+.013*drop(p),gym||!dress?[bx,by,bX,bY]:[bx,by+(bY-by)*.3,bX,by+(bY-by)*.8],gym||dress?8:2);
  const hide=p=>f?shorts(p)>.035:p[1]>.595&&p[1]<1.02&&Math.abs(p[0])<.235;
  let keep=base.filter(t=>!(t.every(v=>hide(P(v)))&&(f||t.some(v=>P(v)[1]<.975))));
  if(gym){const S=new Set(base.flat());for(const v of S)if(o.pos[v*3+1]>hem)for(let e=0;e<3;e++)o.pos[v*3+e]-=o.nor[v*3+e]*.012*Math.min(1,(o.pos[v*3+1]-hem)/.02)} // the ankle slips into the leggings
  if(sum&&f&&!gym&&!dress){const S=new Set(base.flat());for(const v of S)if(o.pos[v*3+1]>hem)for(let e=0;e<3;e++)o.pos[v*3+e]-=o.nor[v*3+e]*.013*Math.min(1,(o.pos[v*3+1]-hem)/.015)} // and the leg stays inside the shorts when they sit
  if(f){ // legs from here, everything above the waist from somebody in a tank top. Both pictures are laid out the same way
    keep=keep.filter(t=>t.every(v=>P(v)[1]<hem+(dress?.075:.10)&&Math.abs(P(v)[0])<.3)&&t.some(v=>P(v)[1]>(sum?.105:-1))); // down into the shoes
    const b=o.top,n=o.pos.length/3;
    for(let v=0;v<b.pos.length/3;v++){const x=b.uv[v*2],y=b.pos[v*3+1];if(Math.abs(x-.5)<.175){const k=(tee?.022:.014)*Math.max(0,Math.min(1,(1.12-y)/.08));b.pos[v*3]+=b.nor[v*3]*k;b.pos[v*3+2]+=b.nor[v*3+2]*k}}
    const to=b.bones.map(q=>o.bones.findIndex(z=>z[0]==q[0]));b.si=b.si.map((v,i)=>b.sw[i]?to[v]:0);
    for(const k of['pos','nor','uv','si','sw'])for(const x of b[k])o[k].push(x);
    const ok=v=>{const x=b.uv[v*2],y=1-b.uv[v*2+1],m=Math.abs(x-.5);return m<.175?y<(tee?.87:.83):y<.53&&!(y<.30&&m<.295)};
    for(let i=0;i<b.I[1].length;i+=3){const t=b.I[1].slice(i,i+3);if(t.every(ok)&&b.pos[t[0]*3+1]>.6)keep.push(t.map(v=>v+n))}
    if(o.shoe){ // up to the ankle
      const b=o.shoe,n=o.pos.length/3,to=b.bones.map(q=>o.bones.findIndex(z=>z[0]==q[0]));
      b.si=b.si.map((v,i)=>b.sw[i]?to[v]:0);
      for(const k of['pos','nor','uv','si','sw'])for(const x of b[k])o[k].push(x);
      for(let i=0;i<b.I[1].length;i+=3){const t=b.I[1].slice(i,i+3);if(t.every(v=>1-b.uv[v*2+1]<.243&&b.pos[v*3+1]<.3))keep.push(t.map(v=>v+n))}
    }
  }
  if(dress){ // somebody's straight skirt, shorter and a little wider at the bottom, in the same cloth all round
    N=o.pos.length/3;
    const b=o.skirt,T=[],U=.98,L0=.53,cloth=v=>{const m=Math.abs(b.uv[v*2]-.5),y=1-b.uv[v*2+1];return m>.17&&y>.515&&y<.757};
    for(let i=0;i<b.I[1].length;i+=3){const t=b.I[1].slice(i,i+3);if(t.every(cloth))T.push(t)}
    const seen=new Map,ys=T.flat().map(v=>b.pos[v*3+1]),lo=Math.min(...ys),hi=Math.max(...ys);
    // it hangs from the legs under it: from one of them at the sides, from both in the middle
    const legs=[-1,1].map(s=>base.flat().filter(i=>{const p=P(i);return p[0]*s>.02&&p[1]>.45&&p[1]<1.02&&Math.abs(p[0])<.27}));
    const hang=p=>{const w={},k=Math.max(0,Math.min(1,p[0]/.16+.5)),kk=k*k*(3-2*k);[1-kk,kk].forEach((f,e)=>{if(f<.01)return;let n=0,d=9;const X=(e?1:-1)*Math.max(.07,p[0]*(e?1:-1));for(const i of legs[e]){const q=P(i),D=Math.hypot(q[0]-X,q[1]-p[1],q[2]-p[2]);if(D<d){d=D;n=i}}for(let j=0;j<4;j++)w[o.si[n*4+j]]=(w[o.si[n*4+j]]||0)+o.sw[n*4+j]*f});
      const E=Object.entries(w).sort((a,b)=>b[1]-a[1]).slice(0,4);while(E.length<4)E.push([0,0]);const S=E.reduce((a,x)=>a+x[1],0),sw=E.map(x=>Math.round(x[1]/S*255));sw[0]+=255-sw.reduce((a,x)=>a+x,0);return{si:E.map(x=>+x[0]),sw}};
    const at=(v,z)=>{const k=v+'_'+z;if(!seen.has(k)){const[x,y,Z]=b.pos.slice(v*3,v*3+3),t=Math.max(0,(U-y)/(U-lo)),Y=y<U?U-(U-hem)*t:y,w=1.02+.12*t*t,d=1-.1*t;
      seen.set(k,add([x*w,Y,(Z+.01)*d-.01],{n:b.nor.slice(v*3,v*3+3),...hang([x*w,Y,(Z+.01)*d-.01]),uv:[bx+(bX-bx)*((x/.24*.48+.5)/2+z/2),1-(by+(bY-by)*(1-(y-lo)/(hi-lo)))]}))}return seen.get(k)};
    for(const t of T){const z=t.reduce((a,v)=>a+b.nor[v*3+2],0)<0?1:0;out.push(...t.map(v=>at(v,z)))}
  }
  keep=keep.flat();
  // throw away corners nobody uses any more
  const all=[...keep,...out],use=new Map,z=[];for(const v of all)if(!use.has(v)){use.set(v,z.length);z.push(v)}
  for(const[k,s]of[['pos',3],['nor',3],['uv',2],['si',4],['sw',4]]){const q=o[k];o[k]=z.flatMap(v=>q.slice(v*s,v*s+s))}
  o.n=z.length;o.I[1]=all.map(v=>use.get(v));o.mo=o.mo.map(()=>[]);console.log(id,'shorts',A,'left of the body',keep.length/3)
};
