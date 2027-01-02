/* The cavern round the city under Atlantis: walls of dark rock, a still lake, waterfalls, veins of glowing crystal that all run to the
   heart, and a few lit homes in the rock. Load before undercity.js, which calls it. One global: CAVERN.
   Tyler, Dec 30 2026: the houses that stood here were "overwhelming on the eye"; the middle is enough. So this is huge, dark and quiet.
   at(a,t)   a spot on the rock: a is the way from the heart, t runs from 0 at its foot to 1 over the middle. {p, n}
   over(r)   how high the rock hangs at this distance from the middle. LAKE: how high the water stands
   build(tools)   the pieces, one by one. veins, worms: lists js/game/undercity.js lights and lets glow */
const CAVERN=(()=>{
const T=THREE,PI=Math.PI,TAU=PI*2,S=Math.sin,C=Math.cos,{hash}=MODELS,{n3}=PLACES;
const mix=(a,b,t)=>a+(b-a)*t,cl=(v,a,b)=>v<a?a:v>b?b:v;
const LAKE=18,WIDE=182,FOOT=2,HIGH=216,NA=288,NT=84,GLOW='#7dfbe8',ROCK='#76848a';
// the plain shape, then what the water carved out of it: buttresses, shelves and hollows
let deep=0; // how far back this spot lies, for how dark it is
function rock(a,t){
  const q=t*PI/2,r0=WIDE*Math.pow(Math.max(0,C(q)),.5),y0=FOOT+HIGH*Math.pow(S(q),.86),x=S(a),z=C(a),side=1-t*t;
  const big=n3(x*3.1+7,y0*.011,z*3.1+3)-.5,mid=Math.abs(n3(x*7+1,y0*.016,z*7)-.5)*2-.45,fine=Math.abs(n3(x*19,y0*.05,z*19)-.5)*2-.45,shelf=n3(x*5,y0*.075+9,z*5)-.5;
  const d=(big*52-mid*24-fine*9+shelf*17)*side,r=Math.max(0,r0+d*C(q*.8)),hang=(n3(r0*x*.045+50,2,r0*z*.045)-.5)*34+(n3(r0*x*.14,8,r0*z*.14)-.5)*11;
  deep=(mid*.9+fine*.8-shelf*.5)*side*side+hang*.018*(1-side);
  return[x*r,y0+hang*Math.pow(t,1.5)*Math.min(1,r0/30+.4),z*r]
}
let grid=null,dark=null;
const spot=(i,j)=>{const q=(j*NA+(i%NA+NA)%NA)*3;return[grid[q],grid[q+1],grid[q+2]]};
function lay(){
  if(grid)return;
  grid=new Float32Array(NA*(NT+1)*3);
  dark=new Float32Array(NA*(NT+1));
  for(let j=0;j<=NT;j++)for(let i=0;i<NA;i++){grid.set(rock(i/NA*TAU,Math.min(.999,j/NT)),(j*NA+i)*3);dark[j*NA+i]=deep}
}
function at(a,t){
  lay();
  const u=((a/TAU%1+1)%1)*NA,v=cl(t,0,.999)*NT,i=Math.floor(u),j=Math.floor(v),f=u-i,g=v-j,A=spot(i,j),B=spot(i+1,j),D=spot(i,j+1),E=spot(i+1,j+1);
  const p=[0,1,2].map(q=>mix(mix(A[q],B[q],f),mix(D[q],E[q],f),g));
  const U=[0,1,2].map(q=>mix(B[q]-A[q],E[q]-D[q],g)),V=[0,1,2].map(q=>mix(D[q]-A[q],E[q]-B[q],f));
  const n=[U[2]*V[1]-U[1]*V[2],U[0]*V[2]-U[2]*V[0],U[1]*V[0]-U[0]*V[1]],l=Math.hypot(...n)||1,s=n[0]*-p[0]+n[1]*(60-p[1])+n[2]*-p[2]<0?-1/l:1/l;
  return{p,n:n.map(q=>q*s)}
}
const over=r=>{lay();let y=1e9;for(let i=0;i<NA;i+=8)for(let j=NT;j>=0;j--){const p=spot(i,j);if(Math.hypot(p[0],p[2])>=r){y=Math.min(y,p[1]);break}}return y};
// the way up the rock at this height
const tAt=(a,y)=>{let t=0;while(t<.95&&at(a,t).p[1]<y)t+=.008;return t};

const FALLS=[[.42,118,9],[1.5,84,7],[2.55,150,11],[-.62,138,12],[-1.72,96,8],[-2.62,70,6]]; // which way, from how high, how wide
const HOMES=[[.08,31,4],[.95,52,3],[1.95,29,3],[-1.15,36,4],[-2.15,60,3],[-.18,64,2]]; // clear of the veins. Which way, how high, how many
const UP=new T.Vector3(0,1,0),VEINS=11,veins=[],worms=[];

// a band of light along these spots. It runs on toward the end of the list, and is brightest in the middle
function ribbon(k,P,w,tools){
  const p=[],n=[],u=[],ix=[];
  let run=0;
  P.forEach((q,i)=>{
    const a=P[Math.max(0,i-1)].p,b=P[Math.min(P.length-1,i+1)].p,d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],N=q.n,s=[d[1]*N[2]-d[2]*N[1],d[2]*N[0]-d[0]*N[2],d[0]*N[1]-d[1]*N[0]],l=Math.hypot(...s)||1,W=w*(q.w??1);
    if(i)run+=Math.hypot(q.p[0]-P[i-1].p[0],q.p[1]-P[i-1].p[1],q.p[2]-P[i-1].p[2]);
    for(const e of[-1,0,1]){p.push(...[0,1,2].map(j=>q.p[j]+s[j]/l*W*e+N[j]*(e?-.1:1.25*(q.h??1))));n.push(...N);u.push(run,e?0:1)}
    if(i){const c=i*3;for(const o of[0,1])ix.push(c+o-3,c+o,c+o-2,c+o-2,c+o,c+o+1)}
  });
  tools.put(k,tools.geom(p,n,u,ix),GLOW,45,0,0,0,0,0,0,.8)
}
function*build({open,all,put,geom,shard,win,blk,lampAt,rim,small}){
  lay();
  veins.length=worms.length=0;
  let k=open('cavern',[0,90,0],280);
  all(()=>{
    // every second spot on a phone. The top closes over the middle
    const s=small?2:1,p=[],u=[],ix=[],m=NA/s+1;
    for(let j=0;j<=NT;j+=s)for(let i=0;i<=NA;i+=s){p.push(...spot(i,j));u.push(i/NA*TAU*WIDE,j/NT*300)}
    for(let j=1;j<=NT/s;j++)for(let i=1;i<m;i++){const c=j*m+i;ix.push(c,c-1,c-m,c-m,c-1,c-m-1)}
    const g=geom(p,new Array(p.length).fill(0),u,ix);
    g.computeVertexNormals();
    // where the ends meet
    const N=g.attributes.normal;
    for(let j=0;j<=NT/s;j++){const a=j*m,b=a+m-1,x=N.getX(a)+N.getX(b),y=N.getY(a)+N.getY(b),z=N.getZ(a)+N.getZ(b),l=Math.hypot(x,y,z)||1;N.setXYZ(a,x/l,y/l,z/l);N.setXYZ(b,x/l,y/l,z/l)}
    const c0=k.A.c.length;
    put(k,g,ROCK,70);
    // buttresses catch the light, and what lies between them stays dark
    let v=0;
    for(let j=0;j<=NT;j+=s)for(let i=0;i<=NA;i+=s,v++){const f=cl(.62+dark[j*NA+i%NA]*1.15,.16,1.5);for(let q=0;q<3;q++)k.A.c[c0+v*3+q]*=f}
    // stone that grew down from the roof, and up out of the lake
    const spike=(x,y,z,r,h,id)=>{
      const g=new T.ConeGeometry(r,h,small?6:12,small?4:10).rotateX(PI).translate(0,-h/2+r*.6,0),q=g.attributes.position;
      for(let i=0;i<q.count;i++){const Y=q.getY(i),f=1+.45*(n3(q.getX(i)*.5+id,Y*.16,q.getZ(i)*.5)-.5)+.1*S(Y*.4+id);q.setX(i,q.getX(i)*f+S(Y*.13+id)*r*.12);q.setZ(i,q.getZ(i)*f)}
      g.computeVertexNormals();
      return[g,x,y,z]
    };
    for(let i=0;i<(small?34:78);i++){
      const a=hash(i,3)*TAU,t=.5+.42*Math.sqrt(hash(i,4)),q=at(a,t).p,h=7+30*hash(i,5)**2.4;
      const[g,x,y,z]=spike(q[0],q[1]+1.5,q[2],1.1+h*.1,h,i);
      put(k,g,ROCK,70,x,y,z)
    }
    for(let i=0;i<(small?14:34);i++){
      const a=hash(i,13)*TAU,r=mix(126,158,hash(i,14)),h=5+22*hash(i,15)**2;
      if(FALLS.some(f=>Math.abs(S((a-f[0])/2))<.08)||HOMES.some(f=>Math.abs(S((a-f[0])/2))<.09))continue;
      const[g]=spike(0,0,0,2.6+h*.22,h,i+90);
      g.rotateX(PI);
      put(k,g,ROCK,70,S(a)*r,LAKE-1.5,C(a)*r)
    }
  });
  k=open('veins',[0,90,0],280);
  all(()=>{
    const tools={put,geom},glow=(q,r)=>veins.push([...q.p.map((v,i)=>v+q.n[i]*2.5),r]);
    // big crystals hang over the heart, and the veins come out from between them
    const top=at(0,.985).p[1];
    for(let i=0;i<13;i++){const a=i*2.4,r=i?4+i*1.15:0,h=i?26-i*1.2:46;shard(k,S(a)*r,top-h*.36,C(a)*r,i?2.6-i*.09:4.6,h,PI-C(a)*.02*r,S(a)*.02*r)}
    veins.push([0,top-20,0,46]);
    for(let i=0;i<VEINS;i++){
      const a0=(i+.5+.5*(hash(i,1)-.5))/VEINS*TAU,sd=i*7.3,n=small?40:90,P=[];
      const way=t=>a0+(n3(sd,t*2.6,1)-.5)*.75+(n3(sd,t*9,4)-.5)*.2;
      for(let j=0;j<=n;j++){const t=mix(.99,.03,j/n);P.push({...at(way(t),t),w:.25+1.1*n3(sd,j*.45,3)**2});if(j%5==2)glow(P[j],26)}
      ribbon(k,P,.8,tools);
      // where the rock has cracked open the crystal shows
      for(let j=small?5:9;j<n-3;j+=small?9:13){
        if(hash(i,j)<.25)continue;
        const q=P[j],o=q.n;
        for(let e=0;e<(small?3:7);e++){
          const u=[hash(j,e+i)-.5,hash(j,e+i+20)-.5,hash(j,e+i+40)-.5],d=new T.Vector3(...o).addScaledVector(new T.Vector3(...u),.75).normalize(),h=3+7*hash(j+i,e+60)**2,
            g=new T.ConeGeometry(h*.17,h,6,1).translate(0,h*.3,0).applyQuaternion(new T.Quaternion().setFromUnitVectors(UP,d));
          put(k,g,'#5fe6da',46,q.p[0]+u[0]*3.2,q.p[1]+u[1]*3.2,q.p[2]+u[2]*3.2,0,0,0,.6)
        }
      }
      // smaller ones join it on its way down
      for(let b=0;b<(small?1:3);b++){
        const t1=mix(.12,.72,(b+hash(i,b+5))/4),side=b%2?1:-1,L=.16+.16*hash(i,b+9),Q=[],m=small?12:26;
        for(let j=0;j<=m;j++){const f=1-j/m,t=t1+f*L*.8;Q.push({...at(way(t1)+side*(f*L*1.5+(n3(sd+b,f*5,6)-.5)*.13*f),t),w:.25+.75*(j/m)});if(j%7==3)glow(Q[j],16)}
        ribbon(k,Q,.5,tools)
      }
      // under the lake it runs on, to the foot of the terraces, and up the wall until it fades
      const a=way(.03),e=at(a,.05).p,r0=Math.hypot(e[0],e[2]),R=[];
      for(let j=0;j<=36;j++){const f=j/36,r=mix(r0-1,rim+1.2,f),b=a+(S(f*7+sd)*.035+S(f*15+sd*2)*.012)*S(f*PI);R.push({p:[S(b)*r,LAKE-.2,C(b)*r],n:[0,1,0],w:1})}
      ribbon(k,R,.45,tools);
      ribbon(k,[-.5,1,2.4,3.8,5.2,6.6].map((y,i)=>({p:[S(a)*(rim+.95),LAKE+y,C(a)*(rim+.95)],n:[S(a),0,C(a)],w:1-.19*i,h:1-.19*i})),.45,tools)
    }
  });
  k=open('cavern falls',[0,60,0],220);
  all(()=>{
    for(const[q,[a,h,w]]of FALLS.entries()){
      const t=tAt(a,h),top=at(a,t).p,r=Math.hypot(top[0],top[2]);
      // it leaps out over the edge, clear of every shelf below it
      let foot=1e9;
      for(let s=0;s<=t;s+=.02)for(const d of[-.03,0,.03]){const p=at(a+d,s).p;foot=Math.min(foot,Math.hypot(p[0],p[2]))}
      foot=Math.min(foot,r)-4;
      const strip=(x,W,z0,z1,y0,y1,id)=>{
        // uv: from -1 to 1 across, and the metres it has fallen. The shader tears its edges
        const n=small?18:40,m=small?4:8,p=[],nn=[],u=[],ix=[];
        for(let j=0;j<=n;j++){
          const f=j/n,z=mix(z0,z1,Math.min(1,Math.pow(f,.36))),y=mix(y0,y1,f<.04?f*.35:mix(.014,1,(f-.04)/.96));
          for(let e=0;e<=m;e++){
            const s=e/m-.5,wide=W*(1.1+.75*f);
            p.push(x+s*wide,y,z-.8*C(s*PI)-(n3(s*4+id,f*9,2)-.5)*2*f);
            nn.push(s,0,-1);
            u.push(s*2,f*(y0-y1));
            if(j&&e){const v=j*(m+1)+e;ix.push(v,v-1,v-m-1,v-m-1,v-1,v-m-2)}
          }
        }
        put(k,geom(p,nn,u,ix),'#c8fff8',71)
      };
      k.at(0,0,0,a,()=>{
        strip(0,w,r+9,foot,h,LAKE-1,q*5);
        strip(-w*.36,w*.55,r+9,foot+2.4,h-1,LAKE-1,q*5+2);
        strip(w*.42,w*.45,r+9,foot+3,h-3,LAKE-1,q*5+3);
        // the lip it runs over
        for(let i=0;i<5;i++){
          const g=new T.SphereGeometry(1,small?8:16,small?6:11),o=g.attributes.position;
          for(let j=0;j<o.count;j++){const f=.8+.5*n3(o.getX(j)*1.3+i*9,o.getY(j)*1.3+q,o.getZ(j)*1.3);o.setXYZ(j,o.getX(j)*f,o.getY(j)*f,o.getZ(j)*f)}
          g.computeVertexNormals();
          g.scale(w*(.34+.2*hash(i,q)),3+3*hash(i,q+4),6);
          put(k,g,ROCK,70,(i-2)*w*.42,h-(i%4?-.6:3.2)-3.4,r+5+hash(i,q+7)*3)
        }
        // spray where it meets the lake
        for(let i=0;i<7;i++)k.sp(1,(i-3)*w*.2,LAKE,foot-.6-hash(i,q)*1.6,'#dffffa',0,1.7+hash(i,3),.7+hash(i,q+2)*.8,1.5,small?6:12)
      });
      worms.push([S(a)*(foot-3),LAKE+4,C(a)*(foot-3),'#4a8f98',w*2.6],[S(a)*(foot-2),LAKE+11,C(a)*(foot-2),'#28555e',w*2.4]);
      veins.push([S(a)*(foot-8),LAKE+8,C(a)*(foot-8),24])
    }
  });
  k=open('homes in the rock',[0,45,0],190);
  all(()=>{
    for(const[q,[a,h,n]]of HOMES.entries()){
      // as far back as the rock allows, all on one ledge
      let r=1e9;
      for(let d=-.09;d<=.09;d+=.015)for(const y of[h-1,h+4,h+9]){const p=at(a+d,tAt(a+d,y)).p;r=Math.min(r,Math.hypot(p[0],p[2]))}
      r+=2.5;
      k.at(S(a)*r,h,C(a)*r,a+PI,()=>{
        const W=n*7.4;
        // the rock it is cut into: a shoulder under the ledge that runs back into the wall, and a brow over the roofs
        const lump=(x,y,z,a,b,c,id)=>{
          const g=new T.SphereGeometry(1,small?14:34,small?9:22),o=g.attributes.position;
          for(let j=0;j<o.count;j++){const X=o.getX(j),Y=o.getY(j),Z=o.getZ(j),f=.72+.6*n3(X*1.6+id*7,Y*2.4+3,Z*1.6+id)+.16*n3(X*6+id,Y*7,Z*6);o.setXYZ(j,X*f,Y*f,Z*f)}
          g.scale(a,b,c);
          g.computeVertexNormals();
          put(k,g,ROCK,70,x,y,z)
        };
        blk(k,W+5,2.4,20,0,-1.2,-3.5,ROCK,0,0,0,.5,70);
        lump(0,-9.6,-9,W*.62+6,9.5,15,q);lump(W*.12,-21,-15,W*.4+5,12,14,q+20);
        lump(0,20.5,-10,W*.6+8,7,13,q+40);
        for(const e of[-1,1])lump(e*(W/2+7.5),4,-7,7,14,12,q+60+e)
        blk(k,W+3.4,.35,6.4,0,.1,3.6,'#e9e2cf',0,0,0,.08,47);
        for(let i=0;i<n*3;i++)blk(k,.3,1,.3,((i+.5)/(n*3)-.5)*(W+3),.7,6.5,'#e9e2cf',0,0,0,.04,47);
        blk(k,W+3.4,.2,.45,0,1.25,6.5,'#e9e2cf',0,0,0,.04,47);
        for(let i=0;i<n;i++){
          const id=q*9+i,x=(i-(n-1)/2)*7.3,H=5.6+2.9*Math.floor(hash(id,2)*2.4),w=5.6+hash(id,3)*1.1,z=hash(id,4)*1.6;
          blk(k,w,H,16,x,H/2,z-8,['#cfc3aa','#bfb6a2','#c9b594'][id%3],0,0,0,.12,40);
          blk(k,w+.8,.5,2.2,x,H+.1,z-.7,'#e9e2cf',0,0,0,.1,47);
          win(k,x-(id%2?1.3:-1.3),.3,z+.06,0,1.35,2.7,id*3.7,0);
          for(let y=0;y<H-3.4;y+=2.9)for(const e of[-1,1]){if(y<1&&(id%2?e<0:e>0)||hash(id+y,e+5)<.3)continue;win(k,x+e*1.35,y+1.2,z+.06,0,1,1.7,id*5.1+y+e,0)}
          if(id%3==1)k.sp(w*.36,x,H+.3,z-3.2,'#d8a13c',0,1,1,1,small?8:18)
        }
        k.sp(.32,-W/2-.6,2.5,5.4,'#ffcf8a',1);k.st([-W/2-.6,.2,5.4],[-W/2-.6,2.3,5.4],.09,'#d8a13c',6);
        k.sp(.32,W/2+.6,2.5,5.4,'#ffcf8a',1);k.st([W/2+.6,.2,5.4],[W/2+.6,2.3,5.4],.09,'#d8a13c',6)
      });
      for(const e of[-1,1]){const d=(n*3.7+.6)*e,R=r-5.4,x=S(a)*R-C(a)*d,z=C(a)*R+S(a)*d;lampAt(x,h+2.5,z,'#ffb765',15,1.3)}
      lampAt(S(a)*(r-7),h+4,C(a)*(r-7),'#ffb765',10.9,1)
    }
  });
  k=open('lake',[0,LAKE,0],200);
  // glow worms on the roof, in drifts, like a sky with few stars
  for(let i=0;i<(small?150:420);i++){
    const a=hash(i,41)*TAU,t=.42+.55*hash(i,42);
    if(n3(S(a)*4*(1-t)+5,t*5,C(a)*4*(1-t))<.52)continue;
    const q=at(a,t),b=hash(i,43);
    worms.push([...q.p.map((v,j)=>v+q.n[j]*.8),b>.86?'#8fd8d0':'#3f8f96',b>.86?1.9:.9+b*.5])
  }
}
return{LAKE,at,over,build,veins,worms}
})();
