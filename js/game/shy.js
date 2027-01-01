/* ---------- An octopus and lionfish ----------
   One octopus, and three lionfish near you wherever you are. The octopus sits on the sea floor near you in the
   colours of the ground, and now and then swims to a new place. Come close and it blushes red, leaves a cloud of ink and jets off, arms trailing. The lionfish hangs
   beside a coral and spreads its fans.
   SHY.step(dt,t) every frame. SHY.octo.near() and SHY.lion.near() bring one in front of you now. */
const SHY=(()=>{
const ARMS=8,NODES=14,LONG=1.75,SEG=LONG/NODES; // eight arms, each a chain of points
const RINGS=coarse?20:72,ROUND=coarse?7:16,WR=coarse?6:10,WC=coarse?5:13; // how finely arms, and the skin between them, are drawn
const KR=coarse?6:12,KC=coarse?4:10,RIM=.17; // the skirt from the head down over the arms: rows, corners from arm to arm, how far out it reaches
const CUP=coarse?2:4; // rings to a sucker
const cupAt=i=>Math.sqrt(Math.abs(Math.sin((i+.5*(CUP==2))*PI/CUP))); // 0 between two suckers, 1 on one
const BIGNESS=.74,SHOWN=45; // metres: further off the arms rest
const v=new T.Vector3,U=new T.Vector3,Z=new T.Vector3,X=new T.Vector3,qa=new T.Quaternion,qb=new T.Quaternion;
const seen=(p,r)=>{
  ball.center.copy(p);
  ball.radius=r;
  return viewF.intersectsSphere(ball)
};
// Open sand, with no grass to hide in for a good step around. The grass is taller than an octopus: the first ones were never seen
const grassy=(x,z)=>{
  const y=H(x,z);
  return WILDS.grass(x,z,y,WILDS.homeGrass(x,z,y))*PLACES.bare(x,z)>.1
};
const sandy=(x,z)=>!grassy(x,z)&&!grassy(x+1.3,z)&&!grassy(x-1.3,z)&&!grassy(x,z+1.3)&&!grassy(x,z-1.3)&&!ores.L.some(o=>o.hp>0&&Math.hypot(o.x-x,o.z-z)<1.7);
// a quiet place on the sea floor, near to far metres from the player. perch: beside a coral or a stone
function spot(near,far,perch,out){
  const c=cam.position;
  for(let n=0,most=perch?24:60;n<most;n++){
    const a=R()*2*PI,d=near+R()*(far-near),x=c.x+Math.sin(a)*d,z=c.z+Math.cos(a)*d,y=H(x,z);
    if(y>42||Math.hypot(H(x+.8,z)-y,H(x,z+.8)-y)>.5)continue;
    if(!perch&&!sandy(x,z))continue;
    out.set(x,y+.6,z);
    if(domes.some(b=>Math.hypot(b.x-x,b.z-z)<b.r+2)||solidAt(x,y+.5,z)||AROUND.tight(out,1.5)||n<most*.6&&seen(out,2))continue;
    const top=AROUND.top(x,z,.5)-y;
    if(perch?top<.9||top>4.5:top>.3)continue;
    out.y=perch?y+top+.7:y;
    return true
  }
  return false
}

/* ---- the octopus ---- */
const skin=wet(std({envMapIntensity:.5}),{octo:1}),body=new T.Mesh(CREATURES.octopus(!coarse).geo(),skin);
const geo=new T.BufferGeometry,skirt=ARMS*(RINGS+1)*ROUND+ARMS*WR*WC*2;
const thick=s=>.115*Math.pow(1-s,.95)+.007;
// The suckers: two rows under every arm, each a real cup. s: how far along the arm, r: its size, side: which row
const CUPS=[],CN=9,CP=[[.72,-.35],[.98,.05],[1,.3],[.78,.4],[.5,.2]],CV=CP.length*CN+1;
if(!coarse)for(let s=.1,n=0;s<.84;n++){
  const size=thick(s)*.41*ss(.9,.66,s)+.0015;
  CUPS.push({s,r:size,side:n%2?1:-1});
  s+=size*1.08/LONG
}
const first=skirt+ARMS*KC*(KR+1),count=first+ARMS*CUPS.length*CV;
let plain=0; // corners of triangles up to the suckers, which are left out further away
const P=new Float32Array(count*3),N=new Float32Array(count*3);
{
  // The pattern is painted dot by dot (OCTO in graphics.js). It is told here: how much of a corner is the pale underside, and how warty it is
  const col=new Float32Array(count*3).fill(1),mk=new Float32Array(count*3),uv=new Float32Array(count*2),ix=[];
  for(let n=0;n<count;n++)mk[n*3+1]=24;
  for(let j=0;j<ARMS;j++)for(let i=0;i<=RINGS;i++)for(let r=0;r<ROUND;r++){
    const n=(j*(RINGS+1)+i)*ROUND+r,under=Math.sin(r/ROUND*2*PI);
    uv[n*2]=ss(.35,.8,under);
    uv[n*2+1]=.6*ss(.2,-.5,under)*(1-.7*i/RINGS);
    if(i<RINGS){
      const a=n,b=(j*(RINGS+1)+i)*ROUND+(r+1)%ROUND;
      ix.push(a,a+ROUND,b,b,a+ROUND,b+ROUND)
    }
  }
  const w0=ARMS*(RINGS+1)*ROUND;
  for(let j=0;j<ARMS;j++)for(let s=0;s<2;s++)for(let i=0;i<WR;i++)for(let r=0;r<WC;r++){
    const n=w0+((j*2+s)*WR+i)*WC+r;
    uv[n*2]=s?.9:0;
    uv[n*2+1]=s?0:.25;
    if(i<WR-1&&r<WC-1)s?ix.push(n,n+1,n+WC,n+1,n+WC+1,n+WC):ix.push(n,n+WC,n+1,n+1,n+WC,n+WC+1)
  }
  for(let i=0;i<=KR;i++)for(let q=0;q<ARMS*KC;q++){
    const n=skirt+i*ARMS*KC+q,e=skirt+i*ARMS*KC+(q+1)%(ARMS*KC),d=ARMS*KC;
    uv[n*2+1]=.5;
    if(i<KR)ix.push(n,n+d,e,e,n+d,e+d)
  }
  plain=ix.length;
  for(let j=0,n=first;j<ARMS;j++)for(const _ of CUPS){
    for(let c=0;c<CP.length;c++)for(let q=0;q<CN;q++){
      const a=n+c*CN+q,b=n+c*CN+(q+1)%CN,last=n+CV-1;
      uv[a*2]=1+(c>2?.5*(c-2):0); // past 1 it is the inside of the cup
      c<CP.length-1?ix.push(a,a+CN,b,b,a+CN,b+CN):ix.push(a,last,b)
    }
    uv[(n+CV-1)*2]=2.5;
    n+=CV
  }
  const pos=new T.BufferAttribute(P,3),nor=new T.BufferAttribute(N,3);
  pos.setUsage(T.DynamicDrawUsage);
  nor.setUsage(T.DynamicDrawUsage);
  geo.setAttribute('position',pos);
  geo.setAttribute('normal',nor);
  geo.setAttribute('color',new T.BufferAttribute(col,3));
  geo.setAttribute('mk',new T.BufferAttribute(mk,3));
  geo.setAttribute('uv',new T.BufferAttribute(uv,2));
  geo.setIndex(ix)
}
const limbs=new T.Mesh(geo,skin);
for(const m of[body,limbs]){
  m.frustumCulled=false;
  m.visible=false;
  m.receiveShadow=true;
  scene.add(m)
}
body.scale.setScalar(BIGNESS);
const octo={p:new T.Vector3,to:new T.Vector3,v:new T.Vector3,on:false,wait:4,state:'sit',yaw:0,time:0,red:0,rest:0,stroll:15,calm:false,swim:0,q:new T.Quaternion,
  pts:Array.from({length:ARMS},()=>new Float32Array((NODES+1)*3)),low:Array.from({length:ARMS},()=>new Float32Array(NODES+1)),turn:0};
const REST=s=>thick(s)*1.16+.025; // how far the middle of an arm stays above the sand: the suckers reach furthest, and the sand is drawn in flat pieces
const CALM=new T.Color,RED=new T.Color('#d8360f'),PALER=new T.Color('#ff8a4a'),mix3=new T.Color;
// the colour of the ground it sits on, so it is hard to see
function blend(){
  const y=H(octo.p.x,octo.p.z),g=clamp(.5+fbm(octo.p.x*.09,octo.p.z*.09)*.6-.3,0,1);
  CALM.set('#b8a27a').lerp(mix3.set('#84927a'),g).lerp(mix3.set('#4f6f80'),ss(-14,-40,y)*.7)
}
const outward=(j,o)=>{ // the way arm j leaves the body
  const a=(j+.5)/ARMS*2*PI;
  return o.copy(Z).multiplyScalar(Math.cos(a)).addScaledVector(X,Math.sin(a))
};
const O=new T.Vector3,Tn=new T.Vector3,Sd=new T.Vector3,Un=new T.Vector3;
function frame(){
  U.set(0,1,0).applyQuaternion(octo.q);
  Z.set(0,0,1).applyQuaternion(octo.q);
  X.set(1,0,0).applyQuaternion(octo.q)
}
// bends the arms. On the ground they lie along it and hold on; swimming they trail behind and snap shut with every push
function bend(dt,t,fresh){
  const jet=octo.state=='jet',k=fresh?1:Math.min(1,dt*(jet?10:3.2)),push=jet?Math.pow(.5+.5*Math.cos(octo.time*3.4),2):0;
  octo.turn=(octo.turn+1)%ARMS;
  for(let j=0;j<ARMS;j++){
    const L=octo.pts[j],low=octo.low[j];
    outward(j,O);
    if(!jet)O.setY(O.y*.3).normalize();
    // neighbours bend nearly the same way, so they never cross. Only the tips curl up, each its own way
    const a0=Math.atan2(O.x,O.z),ring=(j+.5)/ARMS*2*PI,curl=.75*Math.sin(ring)+.55,tip=(j%2?1:-1)*(1.6+.5*Math.sin(j*2.3)),slow=t*.45+j*1.7;
    Sd.crossVectors(U,O).normalize();
    const wide0=mix(.1,.066,octo.swim),up0=mix(-.05,.03,octo.swim);
    L[0]=octo.p.x+O.x*wide0+U.x*up0;
    L[1]=octo.p.y+O.y*wide0+U.y*up0;
    L[2]=octo.p.z+O.z*wide0+U.z*up0;
    for(let i=1;i<=NODES;i++){
      const n=i*3,s=i/NODES;
      let tx,ty,tz;
      if(jet){
        // they swell out in the middle, close at the tips, and a slow wave runs down each one, a little later in the next
        const wide=(.2+1.05*push)*Math.cos(s*1.85)+.05+Math.cos(octo.time*2.6-i*.55+ring*2)*.2*s,w=Math.sin(octo.time*3.4-i*.62+ring)*.34*s;
        tx=O.x*wide-U.x+Sd.x*w;
        ty=O.y*wide-U.y+Sd.y*w;
        tz=O.z*wide-U.z+Sd.z*w
      }else{
        const a=a0+curl*Math.pow(s,1.6)+tip*Math.pow(s,6)+.16*s*Math.sin(slow-i*.32)+.22*Math.sin(t*.5-i*.5+ring)*s;
        tx=Math.sin(a);
        tz=Math.cos(a);
        // over the ground, and a few tips lift and feel about
        const up=j%3==0?Math.max(0,s-.62)*1.1*(1+Math.sin(slow*1.7)):0;
        ty=clamp((low[i]+REST(s)-L[n-2])/SEG,-1.3,1)+up
      }
      const l=SEG/(Math.hypot(tx,ty,tz)||1);
      L[n]+=(L[n-3]+tx*l-L[n])*k;
      L[n+1]+=(L[n-2]+ty*l-L[n+1])*k;
      L[n+2]+=(L[n-1]+tz*l-L[n+2])*k;
      // the ground under two arms is looked up each frame
      if(fresh||(j&3)==(octo.turn&3)||jet&&(i+octo.turn)%4==0)low[i]=sandAt(L[n],L[n+2]);
      L[n+1]=Math.max(L[n+1],low[i]+REST(s));
      const dx=L[n]-L[n-3],dy=L[n+1]-L[n-2],dz=L[n+2]-L[n-1],e=SEG/(Math.hypot(dx,dy,dz)||1);
      L[n]=L[n-3]+dx*e;
      L[n+1]=L[n-2]+dy*e;
      L[n+2]=L[n-1]+dz*e;
      L[n+1]=Math.max(L[n+1],low[i]+REST(s)) // last of all, so no arm is ever pulled into the sand
    }
  }
}
// a point s (0 to 1) along arm j, on a smooth line through its points
function along(j,s,o){
  const L=octo.pts[j],f=clamp(s,0,1)*NODES,i=Math.min(NODES-1,Math.floor(f)),t=f-i,a=Math.max(0,i-1)*3,b=i*3,c=b+3,d=Math.min(NODES,i+2)*3;
  const g=n=>.5*(2*L[b+n]+(L[c+n]-L[a+n])*t+(2*L[a+n]-5*L[b+n]+4*L[c+n]-L[d+n])*t*t+(3*L[b+n]-L[a+n]-3*L[c+n]+L[d+n])*t*t*t);
  return o.set(g(0),g(1),g(2))
}
const c0=new T.Vector3,c1=new T.Vector3,c2=new T.Vector3,top0=new T.Vector3,t0=new T.Vector3,t1=new T.Vector3;
const FACE=Array.from({length:ARMS*KC},()=>new T.Vector3);
const TOPS=Array.from({length:ARMS},()=>new T.Vector3),FR=new Float32Array((RINGS+1)*12);
// where the arms and the head meet: one skin that comes down from the head and runs out over the arms
function hem(){
  const p=octo.p,W=ARMS*KC,M=body.matrix.compose(body.position.copy(p),body.quaternion,body.scale);
  for(let q=0;q<W;q++){
    const j=Math.floor(q/KC),j1=(j+1)%ARMS,f=q%KC/KC,a=(j+.5+f)/ARMS*2*PI,y=.1+.2*(.5-.5*Math.cos(a)),h=thick(RIM)*(.42+.58*(.5+.5*Math.cos(f*2*PI)));
    // from a ring on the head, a little under its skin
    const A=CREATURES.octopus.skin(a,y),B=CREATURES.octopus.skin(a,y-.12);
    c0.set(A[0]*.985,A[1],A[2]*.985).applyMatrix4(M).sub(p);
    t0.set(B[0],B[1],B[2]).applyMatrix4(M).sub(p).sub(c0).normalize();
    // the way the head faces here, so the light runs on from one skin to the other
    const E=CREATURES.octopus.skin(a+.06,y);
    c2.set(E[0],E[1],E[2]).applyMatrix4(M).sub(p).sub(c0);
    FACE[q].crossVectors(t0,c2).normalize();
    // to the backs of the arms, and the skin between them
    along(j,RIM,c1).lerp(along(j1,RIM,c2),f).sub(p);
    t1.copy(along(j,RIM+.05,c2)).lerp(along(j1,RIM+.05,v),f).sub(p).sub(c1).normalize();
    top0.copy(TOPS[j]).lerp(TOPS[j1],f).normalize();
    const L=c0.distanceTo(c1)*1.05;
    for(let i=0;i<=KR;i++){
      const w=i/KR,w2=w*w,w3=w2*w,g=h*ss(0,.8,w)*mix(1.06,.66,Math.pow(w,5)),n=(skirt+i*W+q)*3;
      const a0=2*w3-3*w2+1,a1=(w3-2*w2+w)*L,b0=3*w2-2*w3,b1=(w3-w2)*L;
      P[n]=c0.x*a0+t0.x*a1+c1.x*b0+t1.x*b1+top0.x*g;
      P[n+1]=c0.y*a0+t0.y*a1+c1.y*b0+t1.y*b1+top0.y*g;
      P[n+2]=c0.z*a0+t0.z*a1+c1.z*b0+t1.z*b1+top0.z*g
    }
  }
  for(let i=0;i<=KR;i++)for(let q=0;q<W;q++){
    const at=(a,b)=>(skirt+clamp(a,0,KR)*W+(b+W)%W)*3,a=at(i-1,q),b=at(i+1,q),c=at(i,q-1),d=at(i,q+1),n=at(i,q);
    c0.set(P[b]-P[a],P[b+1]-P[a+1],P[b+2]-P[a+2]);
    c1.set(P[d]-P[c],P[d+1]-P[c+1],P[d+2]-P[c+2]);
    c0.cross(c1).normalize().lerp(FACE[q],1-ss(0,.35,i/KR)).normalize();
    N[n]=c0.x;N[n+1]=c0.y;N[n+2]=c0.z
  }
}
// the cups under arm j, set on the rings that were just worked out (FR: middle, along, side, under)
function cups(j){
  let n=(first+j*CUPS.length*CV)*3;
  for(const{s,r,side}of CUPS){
    const e=Math.pow(s,1/.9)*RINGS,i=Math.min(RINGS-1,Math.floor(e)),f=e-i,a=i*12,g=k=>FR[a+k]+(FR[a+12+k]-FR[a+k])*f;
    const cx=g(0),cy=g(1),cz=g(2),tx=g(3),ty=g(4),tz=g(5),sx=g(6)*side,sy=g(7)*side,sz=g(8)*side,ux=g(9),uy=g(10),uz=g(11);
    const dx=ux*.8+sx*.6,dy=uy*.8+sy*.6,dz=uz*.8+sz*.6,ex=sx*.8-ux*.6,ey=sy*.8-uy*.6,ez=sz*.8-uz*.6,b=thick(s)*.95;
    const bx=cx+dx*b,by=cy+dy*b,bz=cz+dz*b,turn=side;
    for(let k=0;k<CV;k++,n+=3){
      const o=k*6,x=CUP3[o]*r,y=CUP3[o+1]*r*turn,h=CUP3[o+2]*r,nx=CUP3[o+3],ny=CUP3[o+4]*turn,nh=CUP3[o+5];
      P[n]=bx+tx*x+ex*y+dx*h;
      P[n+1]=by+ty*x+ey*y+dy*h;
      P[n+2]=bz+tz*x+ez*y+dz*h;
      N[n]=tx*nx+ex*ny+dx*nh;
      N[n+1]=ty*nx+ey*ny+dy*nh;
      N[n+2]=tz*nx+ez*ny+dz*nh
    }
  }
}
// one cup of size 1, looking along its third axis: place and normal of every corner
const CUP3=new Float32Array(CV*6);
for(let c=0;c<CP.length;c++)for(let q=0;q<CN;q++){
  const a=q/CN*2*PI,A=CP[Math.max(0,c-1)],B=CP[c+1]||[0,.12],l=Math.hypot(B[0]-A[0],B[1]-A[1]),nr=(B[1]-A[1])/l,nh=-(B[0]-A[0])/l;
  CUP3.set([Math.cos(a)*CP[c][0],Math.sin(a)*CP[c][0],CP[c][1],Math.cos(a)*nr,Math.sin(a)*nr,nh],(c*CN+q)*6)
}
CUP3.set([0,0,.12,0,0,1],(CV-1)*6);
function flesh(close){
  const p=octo.p;
  close=close&&CUPS.length>0;
  geo.setDrawRange(0,close?Infinity:plain);
  let n=0;
  for(let j=0;j<ARMS;j++){
    outward(j,O);
    for(let i=0;i<=RINGS;i++){
      const s=Math.pow(i/RINGS,.9),cap=Math.max(0,1-s/.09),r=thick(s)*Math.sqrt(Math.max(.0001,1-cap*cap)); // the root is rounded off
      along(j,s,c0);
      Tn.copy(along(j,s+.03,c1)).sub(along(j,s-.03,c2)).normalize();
      // which side has the suckers: down on the ground, inward when the arms trail
      Un.copy(U).multiplyScalar(-1).addScaledVector(O,-.8);
      Un.addScaledVector(Tn,-Un.dot(Tn)).normalize();
      Sd.crossVectors(Tn,Un);
      FR.set([c0.x-p.x,c0.y-p.y,c0.z-p.z,Tn.x,Tn.y,Tn.z,Sd.x,Sd.y,Sd.z,Un.x,Un.y,Un.z],i*12);
      if(s<=RIM)TOPS[j].copy(Un).negate();
      const cup=close?0:cupAt(i);
      for(let q=0;q<ROUND;q++,n+=3){
        const a=q/ROUND*2*PI,x=Math.cos(a),y=Math.sin(a),R1=r*(y>.4?.86+.3*cup:1);
        N[n]=Sd.x*x+Un.x*y;
        N[n+1]=Sd.y*x+Un.y*y;
        N[n+2]=Sd.z*x+Un.z*y;
        P[n]=c0.x-p.x+N[n]*R1;
        P[n+1]=c0.y-p.y+N[n+1]*R1;
        P[n+2]=c0.z-p.z+N[n+2]*R1
      }
    }
    if(close)cups(j)
  }
  hem();
  // the skin between neighbouring arms, scooped out in the middle
  const w0=n;
  for(let j=0;j<ARMS;j++){
    for(let i=0;i<WR;i++)for(let q=0;q<WC;q++){
      const f=q/(WC-1),s=i/(WR-1)*.4*(1-.36*Math.pow(Math.sin(f*PI),.8)),r=thick(s)*(.04+.41*Math.sin(f*PI)); // it comes out of the arm's side, and never lies on top of it
      along(j,s,c0);
      along((j+1)%ARMS,s,c1);
      c0.lerp(c1,f).sub(p);
      for(const e of[0,1]){
        const m=w0+(((j*2+e)*WR+i)*WC+q)*3,h=r*(e?mix(.3,1,Math.pow(i/(WR-1),3)):1); // the two sides meet at the edge
        P[m]=c0.x+U.x*h;
        P[m+1]=c0.y+U.y*h;
        P[m+2]=c0.z+U.z*h
      }
    }
    for(let i=0;i<WR;i++)for(let q=0;q<WC;q++){
      const at=(a,b)=>w0+((j*2*WR+clamp(a,0,WR-1))*WC+clamp(b,0,WC-1))*3,a=at(i-1,q),b=at(i+1,q),c=at(i,q-1),d=at(i,q+1);
      c0.set(P[b]-P[a],P[b+1]-P[a+1],P[b+2]-P[a+2]);
      c1.set(P[d]-P[c],P[d+1]-P[c+1],P[d+2]-P[c+2]);
      c0.cross(c1).normalize();
      if(c0.dot(U)<0)c0.negate();
      const m=at(i,q),u=m+WR*WC*3;
      N[m]=c0.x;N[m+1]=c0.y;N[m+2]=c0.z;
      N[u]=-c0.x;N[u+1]=-c0.y;N[u+2]=-c0.z
    }
  }
  geo.attributes.position.needsUpdate=geo.attributes.normal.needsUpdate=true
}
/* ink: a dark cloud that grows and thins */
const INK=30,inkAt=new Float32Array(INK*3),inkV=new Float32Array(INK*3);
const ink=new T.Points(new T.BufferGeometry,new T.PointsMaterial({map:dot,size:1.1,transparent:true,opacity:0,depthWrite:false,color:0x0c0a12}));
ink.geometry.setAttribute('position',new T.BufferAttribute(inkAt,3).setUsage(T.DynamicDrawUsage));
ink.frustumCulled=false;
ink.visible=false;
scene.add(ink);
let cloud=9;
function puff(p,d){
  for(let i=0;i<INK*3;i+=3){
    const q=i/3/INK*.5;
    for(let a=0;a<3;a++){
      inkAt[i+a]=p.getComponent(a)+(R()-.5)*.25;
      inkV[i+a]=(R()-.5)*1.1+d.getComponent(a)*q
    }
  }
  cloud=0;
  ink.visible=true
}
function inkStep(dt){
  if(!ink.visible)return;
  cloud+=dt;
  const slow=Math.exp(-cloud*.9);
  for(let i=0;i<INK*3;i++)inkAt[i]+=inkV[i]*dt*slow;
  ink.geometry.attributes.position.needsUpdate=true;
  ink.material.size=1+cloud*.5;
  ink.material.opacity=.6*ss(0,.25,cloud)*ss(7,1.5,cloud);
  ink.visible=cloud<7
}
function settle(){
  blend();
  octo.state='sit';
  octo.rest=6+R()*10
}
function seat(x,z){
  octo.p.set(x,sandAt(x,z)+.2,z);
  octo.on=true;
  octo.red=0;
  octo.yaw=R()*6;
  settle();
  octo.swim=0;
  body.quaternion.copy(octo.q.setFromEuler(new T.Euler(-.62,octo.yaw,0,'YXZ')));
  frame();
  bend(0,0,true);
  bend(0,0,true)
}
function flee(from,calm){
  // away from the player, a little to one side, to clear ground if there is any
  const p=octo.p,a0=Math.atan2(p.x-from.x,p.z-from.z)+(calm?(R()<.5?-1.6:1.6):0);
  for(let n=0;n<34;n++){
    const a=a0+(R()-.5)*(.6+n*.14),d=9+R()*(calm?8:13),x=p.x+Math.sin(a)*d,z=p.z+Math.cos(a)*d;
    octo.to.set(x,H(x,z),z);
    if(octo.to.y<45&&(n>28||sandy(x,z))&&AROUND.top(x,z,.8)-octo.to.y<.4&&!domes.some(b=>Math.hypot(b.x-x,b.z-z)<b.r+1.5)&&!solidAt(x,octo.to.y+.5,z))break
  }
  octo.state='jet';
  octo.time=0;
  octo.v.set(Math.sin(a0),.9,Math.cos(a0)).multiplyScalar(1.5);
  octo.calm=!!calm;
  if(!calm)puff(p,octo.v)
}
/* Near you for a while, then gone for longer, so you see it half as often as before (Tyler, Dec 31 2026: "show up too often"). It slips away while
   you aren't looking, and if you never look away it swims off first. */
const turn=()=>50+R()*30,away=()=>110+R()*60;
octo.stay=turn();
function octoStep(dt,t){
  const p=octo.p,c=cam.position,d=p.distanceTo(c);
  if((octo.stay-=dt)<0&&!PARADE.on){
    if(octo.gone){
      octo.gone=false;
      octo.stay=turn()
    }else if(!octo.on||octo.state=='sit'&&(!seen(p,3)||d>30)){
      octo.on=false;
      octo.gone=true;
      octo.stay=away()
    }else if(octo.state=='sit'&&octo.stay<-6){
      octo.stay=0;
      flee(c,true)
    }
  }
  if(!octo.on||d>52&&!seen(p,2)){
    octo.on=false;
    body.visible=limbs.visible=false;
    if(!octo.gone&&(octo.wait-=dt)<0){
      octo.wait=2;
      if(spot(12,30,false,v)){
        seat(v.x,v.z);
        octo.wait=3+R()*6;
        octo.stroll=8+R()*14
      }
    }
    return
  }
  const diver=D.on&&!D.in&&!D.dry;
  if(octo.state=='jet'){
    octo.time+=dt;
    const far=Math.hypot(octo.to.x-p.x,octo.to.z-p.z),pulse=Math.pow(.5-.5*Math.cos(octo.time*3.4),2);
    // over whatever is in the way, then down to the new place
    if(!((octo.look=(octo.look||0)-dt)>0)){
      octo.look=.2;
      octo.over=Math.max(AROUND.top(p.x,p.z,1),AROUND.top(p.x+octo.v.x,p.z+octo.v.z,1),H(p.x,p.z))+1.4
    }
    const y=far<4?octo.to.y+.3+far*.4:Math.max(octo.over,octo.to.y+2.2);
    v.set(octo.to.x-p.x,(y-p.y)*2.2,octo.to.z-p.z).normalize().multiplyScalar((1.2+4.6*pulse)*ss(0,3.5,far+.5));
    octo.v.lerp(v,Math.min(1,dt*2.6));
    p.addScaledVector(octo.v,dt);
    AROUND.slip(p,.6,dt*3);
    hold1(p,.5);
    p.y=Math.max(p.y,H(p.x,p.z)+.2);
    if(octo.v.lengthSq()>.2)qa.setFromUnitVectors(v.set(0,1,0),U.copy(octo.v).normalize());
    if(far<.7&&p.y-octo.to.y<.6||octo.time>16)settle();
    octo.red=mix(octo.red,far<6?.35:octo.calm?.7:1,Math.min(1,dt*2))
  }else{
    // now and then it swims to a new place by itself, which gives it away: sitting still it is easy to pass by
    const q=SHOTS.on&&octo.cue; // a film shot says how it behaves: {yaw, red, quick}, and octo.sand its colour at rest (squidshot.js)
    if(!q&&diver&&d>7&&d<34&&(octo.stroll-=dt)<0){
      octo.stroll=(PARADE.on?45:18)+R()*22;
      flee(c,true);
      return
    }
    const wary=diver&&!q?ss(12,4,d):0;
    if(!q&&diver&&(d<2.7||d<4.5&&D.v.length()>4)){flee(c);return}
    // now and then it creeps a little way on, and it keeps an eye on you
    let want=octo.yaw;
    if(!q&&(octo.rest-=dt)<0){
      if(octo.rest<-5||wary>.2)octo.rest=9+R()*16;
      const x=p.x+Math.sin(octo.yaw)*dt*.22,z=p.z+Math.cos(octo.yaw)*dt*.22;
      if(AROUND.top(x,z,.3)-H(x,z)<.4&&!grassy(x+Math.sin(octo.yaw)*1.3,z+Math.cos(octo.yaw)*1.3)&&!domes.some(b=>Math.hypot(b.x-x,b.z-z)<b.r+1)){p.x=x;p.z=z}else want+=2
    }
    if(q)want=q.yaw;
    else if(d<9&&diver)want=Math.atan2(c.x-p.x,c.z-p.z);
    octo.yaw+=clamp(angle(want-octo.yaw),-1,1)*Math.min(1,dt*1.4);
    p.y=mix(p.y,sandAt(p.x,p.z)+.2+.03*Math.sin(t*1.1)+wary*.08,Math.min(1,dt*4));
    qa.setFromEuler(eu.set(-.62+.06*Math.sin(t*.7)+wary*.25,octo.yaw,.06*Math.sin(t*.43),'YXZ'));
    octo.red=mix(octo.red,q?q.red:.14+wary*.5,Math.min(1,dt*(q?q.quick:2.5)))
  }
  body.visible=limbs.visible=d<SHOWN*1.6&&seen(p,2.2);
  octo.q.slerp(qa,Math.min(1,dt*(octo.state=='jet'?6:3)));
  // sitting, the body slumps backward. Swimming, it straightens into a long smooth bag that leads the way
  octo.swim=mix(octo.swim,octo.state=='jet'?1:0,Math.min(1,dt*3.5));
  body.quaternion.copy(octo.q).multiply(qb.setFromAxisAngle(v.set(1,0,0),.55*octo.swim));
  if(d>SHOWN||!body.visible&&octo.state=='sit')return;
  frame();
  bend(Math.min(dt,.05),t,false);
  const breath=octo.state=='jet'?.1*Math.cos(octo.time*3.4):.025*Math.sin(t*1.9);
  const slim=1-.2*octo.swim;
  body.scale.set(BIGNESS*(1+breath)*slim,BIGNESS*(1-breath*.4)*(1+.42*octo.swim),BIGNESS*(1+breath)*slim);
  body.position.copy(p);
  limbs.position.copy(p);
  // blotches of colour run over it when it is upset
  skin.color.copy(SHOTS.on&&octo.sand||CALM).lerp(RED,octo.red).lerp(PALER,.25*octo.red*Math.max(0,Math.sin(t*7)));
  // sitting further off, every second frame is enough
  if(body.visible&&(d<14||octo.state=='jet'||octo.turn&1))flesh(level<3&&d<(level?7:13))
}
// Where every corner is when the animal lies spread out flat. The pattern follows that, so it stays on the skin however the arms bend
{
  octo.q.identity();
  frame();
  for(let j=0;j<ARMS;j++){
    outward(j,O);
    for(let i=0;i<=NODES;i++)octo.pts[j].set([O.x*(.1+i*SEG),-.05,O.z*(.1+i*SEG)],i*3)
  }
  octo.swim=1;
  flesh(true);
  octo.swim=0;
  geo.setAttribute('ro',new T.BufferAttribute(P.slice(),3));
  body.geometry.setAttribute('ro',new T.BufferAttribute(body.geometry.attributes.position.array.map(q=>q*BIGNESS),3))
}
const eu=new T.Euler;

/* ---- the lionfish ---- */
// Three of them, each by its own coral, so there is nearly always one to find (Tyler, Dec 26 2026: "i want to see it!")
const PRIDE=coarse?2:3,lionIm=new T.InstancedMesh(CREATURES.lionfish(!coarse).geo(),mFish,PRIDE),lionFi=strokes(lionIm,PRIDE);
lionIm.frustumCulled=false;
lionIm.visible=false;
scene.add(lionIm);
const lions=Array.from({length:PRIDE},(_,i)=>({p:new T.Vector3,home:new T.Vector3,yaw:0,want:0,on:false,wait:2+i*3,tries:0,ph:i*2,pitch:0,v:0,pause:i*2,going:false,s:.62+.07*i,im:lionIm})),lion=lions[0];
const m4=new T.Matrix4,size=new T.Vector3;
// picks the next place for a stroll: over another coral or stone if there is one close by, with a free way there, never far from you
const way=new T.Vector3;
function stroll(l){
  const p=l.p,c=cam.position,a=l.yaw+(R()-.5)*(l.tries>3?6.2:3.4),d=4+R()*9,x=p.x+Math.sin(a)*d,z=p.z+Math.cos(a)*d,y=H(x,z);
  if(y>42||Math.hypot(x-c.x,z-c.z)>32||lions.some(o=>o!=l&&o.on&&Math.hypot(o.home.x-x,o.home.z-z)<4))return false;
  const top=AROUND.top(x,z,.4)-y;
  if(top>4.5||top<.6&&l.tries<5)return false;
  way.set(x,y+(top>.6?top+.6:1.2)+R()*.5,z);
  if(way.y>58||solidAt(x,way.y,z)||AROUND.tight(way,1))return false;
  for(let i=1,n=Math.ceil(d/1.5);i<n;i++){
    const f=i/n,u=mix(p.x,x,f),w=mix(p.z,z,f),h=mix(p.y,way.y,f);
    if(H(u,w)>h+1.5||AROUND.top(u,w,.3)>h+2||solidAt(u,h,w)||domes.some(b=>Math.hypot(b.x-u,b.z-w)<b.r+1))return false
  }
  l.home.copy(way);
  return true
}
// swims one of them. True when it is in view
function lionSwim(l,dt,t){
  const p=l.p,c=cam.position,d=p.distanceTo(c);
  if(!l.on||d>65&&!seen(p,1)){
    l.on=false;
    if(!PARADE.on&&(l.wait-=dt)<0){
      l.wait=1.5;
      // where there is no coral or stone it makes do with open sand
      const bare=++l.tries>6;
      if(spot(9,34,!bare,l.home)&&!lions.some(o=>o!=l&&o.on&&o.p.distanceTo(l.home)<11)){
        if(bare)l.home.y+=1.3;
        p.copy(l.home);
        l.yaw=l.want=R()*6;
        l.on=true;
        l.tries=0;
        l.wait=3+R()*6;
        l.going=false;
        l.v=0;
        l.pause=1+R()*4
      }
    }
    return false
  }
  if(l.tour)l.tour(l,dt); // it strolls through a still picture (parade.js)
  const diver=D.on&&!D.in&&!D.dry&&!l.tour,shy=diver?ss(3.2,1.2,d):0;
  // It strolls from coral to coral (Tyler, Jan 1 2027: "make the lionfish move around more"), and hangs by each one for some
  // seconds, turning. Near you it shows its side while it hangs there, and backs off slowly if you crowd it
  if(l.tour)l.going=false;
  else if(!l.going&&(l.pause-=dt)<0){
    l.pause=.3;
    l.tries++;
    if(stroll(l)){
      l.going=true;
      l.tries=0;
      l.late=40
    }
  }
  const far=Math.hypot(l.home.x-p.x,l.home.z-p.z);
  if(l.going&&(far<.8||(l.late-=dt)<0)){
    l.going=false;
    l.pause=3+R()*6;
    l.home.copy(p)
  }
  l.v=mix(l.v,l.going?.62*ss(.2,2,far):0,Math.min(1,dt*.9));
  if(l.going)l.want=Math.atan2(l.home.x-p.x,l.home.z-p.z);
  else if(!l.tour&&R()<dt*.16)l.want=l.yaw+(R()-.5)*2.4;
  if(diver&&d<7&&!l.going){
    const a=Math.atan2(c.x-p.x,c.z-p.z);
    l.want=a+(angle(l.yaw-a)<0?-1.25:1.25)
  }
  const o=t+l.s*90;
  l.yaw+=clamp(angle(l.want-l.yaw),-.7,.7)*Math.min(1,dt*1.1);
  // on its way it goes where it looks, slower in a turn, and rises over what stands in between
  const go=l.v*ss(1.7,.5,Math.abs(angle(l.want-l.yaw)))*dt;
  p.x+=Math.sin(l.yaw)*go;
  p.z+=Math.cos(l.yaw)*go;
  let rise=0;
  if(l.going){
    const ax=p.x+Math.sin(l.yaw)*Math.min(far,1.6),az=p.z+Math.cos(l.yaw)*Math.min(far,1.6),y=Math.max(l.home.y,H(ax,az)+1,AROUND.top(ax,az,.3)+.5);
    rise=clamp((y-p.y)*.6,-.35,.5);
    p.y+=rise*dt
  }else{
    v.set(l.home.x+Math.sin(o*.13)*.7,l.home.y+Math.sin(o*.37)*.18,l.home.z+Math.cos(o*.11)*.7).sub(p);
    p.addScaledVector(v,Math.min(1,dt*.25)*(1-shy))
  }
  if(shy)p.addScaledVector(v.copy(p).sub(c).setY(.15).normalize(),dt*.9*shy);
  p.y=Math.max(p.y,H(p.x,p.z)+.6);
  if(!l.tour)hold1(p,.5);
  l.pitch=mix(l.pitch,.12*(1-l.v)+.22*shy-rise*.6,Math.min(1,dt));
  l.ph+=dt*(1.3+2*shy+3.4*l.v);
  return d<60&&seen(p,1)
}
function lionStep(dt,t){
  let n=0;
  for(const l of lions){
    if(!lionSwim(l,dt,t))continue;
    const o=t+l.s*90;
    qb.setFromEuler(eu.set(l.pitch+.04*Math.sin(o*.8),l.yaw,.05*Math.sin(o*.6),'YXZ'));
    lionIm.setMatrixAt(n,m4.compose(l.p,qb,size.setScalar(l.s)));
    lionFi.setXYZ(n++,.2+.85*Math.sin(l.ph),.45+.4*l.v,clamp(angle(l.want-l.yaw)*-.2,-.4,.4))
  }
  lionIm.count=n;
  lionIm.visible=n>0;
  if(n)lionIm.instanceMatrix.needsUpdate=lionFi.needsUpdate=true
}
// for the console and the tests: one right in front of you
const ahead=m=>{const c=cam.position;cam.getWorldDirection(v);const l=Math.hypot(v.x,v.z)||1;return[c.x+v.x/l*m,c.z+v.z/l*m]};
octo.near=(m=5)=>{
  octo.gone=false;
  octo.stay=turn();
  seat(...ahead(m))
};
octo.flee=flee;
octo.seat=(x,z)=>{
  octo.gone=false;
  octo.stay=turn();
  seat(x,z)
};
lion.near=(m=3)=>{
  const[x,z]=ahead(m);
  lion.home.set(x,Math.max(cam.position.y-.3,H(x,z)+1),z);
  lion.p.copy(lion.home);
  lion.on=true;
  lion.going=false;
  lion.v=0;
  lion.pause=7;
  lion.want=lion.yaw=Math.atan2(cam.position.x-x,cam.position.z-z)+1.25
};
function step(dt,t){
  if(!(D.on||ride)){
    body.visible=limbs.visible=lionIm.visible=ink.visible=false;
    return
  }
  octoStep(dt,t);
  lionStep(dt,t);
  inkStep(dt)
}
return{step,spot,seen,sandy,octo,lion,lions,ink,skin,body,limbs}})();
