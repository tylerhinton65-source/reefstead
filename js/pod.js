/* The survival pod: a secondhand home on legs. You sit in the middle of it, so the inside is modelled in full.
   The front window faces +z and the hatch is at the back. Angles go round from the front: + is on your left when you sit inside.
   Everything small goes in k.fine, so from far away only the shell is drawn. */
const POD=(()=>{
const T=THREE,PI=Math.PI,TAU=PI*2,S=Math.sin,C=Math.cos,V=(x,y,z)=>new T.Vector3(x,y,z);
const{Kit,TYPES,hash,blade,fishShape,C:{WHT,CRM,GRY,STL,DRK,PET,COR,TEA,GRN,LIM,YEL}}=MODELS;
const{ring,pill,cush,mug,bookRow,sprig}=ROOMS.bits,leaf=ROOMS.leaf;
const P={open:0,want:0}; // how far the hatch is open, and where it is heading
const Ro=3,Ri=2.78,REF=2.9,FLOOR=1.66;
const SEA='#3b8f92',ENAMEL='#f3efe2',FLOAT='#e5673f',RUST='#a4532c',BRASS='#d9a441',COPPER='#c9764a',OAK='#b98350',WAL='#7d5236',PALE='#d9b98c',MOSS='#5d7f6c',NAVY='#27465a',LINEN='#e4dccb',BRICK='#c4623f',WARM='#ffdfa8';

/* ---------- round-the-wall shapes ---------- */
const polar=(a,r,y)=>[S(a)*r,y,C(a)*r];
// a box bent round the pod, from angle a0 to a1 and radius r0 to r1
function arc(k,a0,a1,r0,r1,y0,y1,c,kind,glow=0){
  const n=Math.max(2,Math.ceil((a1-a0)*9)),g=new T.BoxGeometry(1,1,1,n,1,1),p=g.attributes.position,q=g.attributes.normal;
  for(let i=0;i<p.count;i++){
    const a=a0+(p.getX(i)+.5)*(a1-a0),r=r0+(p.getZ(i)+.5)*(r1-r0),x=q.getX(i),z=q.getZ(i);
    p.setXYZ(i,S(a)*r,y0+(p.getY(i)+.5)*(y1-y0),C(a)*r);
    q.setXYZ(i,x*C(a)+z*S(a),q.getY(i),-x*S(a)+z*C(a))
  }
  return k.add(g,c,glow,null,kind)
}
const arcPipe=(k,a0,a1,r,y,w,c,glow=0)=>{
  const n=Math.max(3,Math.ceil((a1-a0)*4)),L=Array.from({length:n+1},(_,i)=>V(...polar(a0+(a1-a0)*i/n,r,y)));
  return k.add(new T.TubeGeometry(new T.CatmullRomCurve3(L),n*2,w,6),c,glow)
};
// lighter versions of the kit's rounded box and capsule: there are hundreds of small things in here
function rb(k,w,h,d,r,x,y,z,c,ry=0,glow=0,kind){
  const e=Math.min(.03,h*.2,d*.2,w*.2),W=w-2*e,D=d-2*e,q=Math.max(.004,Math.min(r,W/2-.002,D/2-.002)),s=new T.Shape,a=W/2-q,b=D/2-q;
  s.absarc(a,-b,q,-PI/2,0);
  s.absarc(a,b,q,0,PI/2);
  s.absarc(-a,b,q,PI/2,PI);
  s.absarc(-a,-b,q,PI,PI*1.5);
  const big=Math.max(w,d)>.8;
  const g=new T.ExtrudeGeometry(s,{depth:h-e*2,bevelEnabled:true,bevelSize:e,bevelThickness:e,bevelSegments:big?2:1,curveSegments:big?4:2});
  g.rotateX(PI/2).translate(0,h/2-e,0);
  return k.add(g,c,glow,k.m(x,y,z,0,ry),kind)
}
const cap=(k,r,l,x,y,z,c,glow=0,rx=0,ry=0,rz=0)=>k.add(new T.CapsuleGeometry(r,l,r>.1?5:3,r>.1?16:10),c,glow,k.m(x,y,z,rx,ry,rz));
// how far a window's edge is from its middle, in a given direction
function reach(h,a){
  let lo=0,hi=h.w+h.h;
  const W=h.w/2-h.r,H=h.h/2-h.r;
  for(let i=0;i<22;i++){
    const m=(lo+hi)/2,x=Math.max(0,Math.abs(C(a)*m)-W),y=Math.max(0,Math.abs(S(a)*m)-H);
    if(Math.hypot(x,y)<h.r&&Math.abs(C(a)*m)<=h.w/2&&Math.abs(S(a)*m)<=h.h/2)lo=m;else hi=m
  }
  return lo
}
// the directions that trace a window's outline, corners rounded
function outline(h){
  const W=h.w/2-h.r,H=h.h/2-h.r,L=[];
  for(const[x,y,s]of[[W,H,0],[-W,H,1],[-W,-H,2],[W,-H,3]])for(let i=0;i<8;i++){
    const a=(s+i/7)*PI/2;
    L.push(Math.atan2(y+S(a)*h.r,x+C(a)*h.r))
  }
  const n=Math.ceil(W*4);
  for(let i=1;i<n;i++)for(const y of[-1,1])L.push(Math.atan2(y*h.h/2,-W+2*W*i/n));
  return[...new Set(L.map(a=>+a.toFixed(4)))].sort((a,b)=>a-b)
}
// one bay of curved wall with a window cut in it. Widths are measured along the wall
function bay(k,mid,w,y0,y1,h,R,side,c,kind){
  const at=(x,y)=>[mid+x/REF,y],E=(a)=>{
    const u=C(a),v=S(a),t=Math.min(Math.abs(u)>1e-6?w/2/Math.abs(u):1e9,Math.abs(v)>1e-6?(v>0?y1-h.y:h.y-y0)/Math.abs(v):1e9);
    return[u*t,v*t]
  };
  // enough points along the outer edge to follow the curve
  const rim=[],N=Math.ceil(w*4);
  for(let i=0;i<=N;i++)rim.push([(i/N-.5)*w,y1],[(i/N-.5)*w,y0]);
  const D=[...outline(h),...rim.map(([x,y])=>Math.atan2(y-h.y,x))].sort((a,b)=>a-b);
  const p=[],q=[],u=[],ix=[],M=3,n=D.length;
  for(const a of D){
    const r=reach(h,a),I=[C(a)*r,S(a)*r],O=E(a);
    for(let j=0;j<=M;j++){
      const x=I[0]+(O[0]-I[0])*j/M,y=h.y+I[1]+(O[1]-I[1])*j/M,[b]=at(x,y);
      p.push(...polar(b,R,y));
      q.push(S(b)*side,0,C(b)*side);
      u.push(x,y)
    }
  }
  for(let i=0;i<n;i++)for(let j=0;j<M;j++){
    const a=i*(M+1)+j,b=(i+1)%n*(M+1)+j;
    side>0?ix.push(a,a+1,b,b,a+1,b+1):ix.push(a,b,a+1,b,b+1,a+1)
  }
  const g=new T.BufferGeometry;
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('normal',new T.Float32BufferAttribute(q,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(u,2));
  g.setIndex(ix);
  k.add(g,c,0,null,kind)
}
// a trim that follows a window's outline
function hoop(k,mid,h,R,r,c,grow=0,sides=8){
  const H={...h,w:h.w+grow*2,h:h.h+grow*2,r:h.r+grow},P=outline(H).map(a=>{const t=reach(H,a);return V(...polar(mid+C(a)*t/REF,R,h.y+S(a)*t))});
  k.add(new T.TubeGeometry(new T.CatmullRomCurve3(P,true,'centripetal'),P.length*2,r,sides,true),c)
}
function studs(k,mid,h,R,n,grow,c=STL){
  const H={...h,w:h.w+grow*2,h:h.h+grow*2,r:h.r+grow},L=outline(H);
  for(let i=0;i<n;i++){
    const a=L[i*L.length/n|0],t=reach(H,a),b=mid+C(a)*t/REF;
    k.sp(.032,...polar(b,R,h.y+S(a)*t),c,0,1,1,1,6)
  }
}
const pane=(k,mid,h)=>k.gl(new T.CylinderGeometry(REF,REF,h.h+.1,Math.ceil(h.w*5),1,true,mid-(h.w/2+.05)/REF,(h.w+.1)/REF),k.m(0,h.y,0));
// the inside of a turned shape
function hollow(pts,n){
  const g=new T.LatheGeometry(pts.map(p=>new T.Vector2(...p)),n),q=g.attributes.normal,ix=g.index.array;
  for(let i=0;i<q.array.length;i++)q.array[i]*=-1;
  for(let i=0;i<ix.length;i+=3){const t=ix[i];ix[i]=ix[i+1];ix[i+1]=t}
  return g
}
// turn and tip a group
function tip(k,x,y,z,rx,ry,f){
  const o=k.o;
  k.o=o.clone().multiply(k.m(x,y,z,rx,ry));
  f();
  k.o=o
}
const facing=(k,a,r,y,f)=>k.at(...polar(a,r,y),a+PI,f); // a group on the wall that faces the seat
const knob=(k,x,y,z,r=.018,c=BRASS)=>k.sp(r,x,y,z,c,0,1,1,1,8);

/* ---------- lamplight, painted into the colours so it costs nothing to draw ---------- */
const LAMPS=[ // place, strength, colour
  [[0,4.75,0],1.05,'#ffe0ae'],
  [polar(1.12,2.4,3.5),.75,'#ffbf73'],
  [polar(-1.62,2.2,3.95),.7,'#ffcf8e'],
  [polar(-.86,2.15,2.95),.6,'#ffbf73'],
  [polar(2.41,1.9,3.1),.55,'#6fe9dc'],
  [polar(0,2.2,2.9),.25,'#7feee0'],
  [polar(PI,2.3,4.2),.35,'#ffd9a0']
].map(([p,s,c])=>[V(...p),s,new T.Color(c)]);
// L and floor: another place's lamps and floor height, for the boat (js/boat.js)
function lamplight(b,from,dx=0,dy=0,dz=0,L=LAMPS,floor=FLOOR){
  const p=V(),n=V(),l=V();
  for(let i=from;i<b.p.length;i+=3){
    if(b.m[i]>.35)continue; // already a light
    p.set(b.p[i]+dx,b.p[i+1]+dy,b.p[i+2]+dz);
    n.set(b.n[i],b.n[i+1],b.n[i+2]);
    // corners by the floor and under the ceiling are darker
    const low=Math.min(1,(p.y-floor)/.9),K=.32+.16*Math.max(0,low);
    let r=K*.97,g=K*.93,u=K*.93;
    for(const[q,s,c]of L){
      l.copy(q).sub(p);
      const d=l.length(),f=s*Math.max(0,n.dot(l)/(d+.01)*.62+.38)/(.55+d*d*.32);
      r+=c.r*f*1.14;g+=c.g*f*1.06;u+=c.b*f*1.06
    }
    b.c[i]*=r;b.c[i+1]*=g;b.c[i+2]*=u;
    b.m[i]=.5
  }
}
function inside(k,f,x,y,z){
  const a=k.A.p.length,b=k.B.p.length;
  k.indoor=true;
  f();
  k.indoor=false;
  lamplight(k.A,a,x,y,z);
  lamplight(k.B,b,x,y,z)
}

/* ---------- the shell ---------- */
const DOOR={w:1.06,h:1.94,r:.46,y:2.98},DW=.24; // the hatch, and half its angle
const WAY={w:1.16,h:2.04,r:.51,y:2.98}; // the hole in the wall, tucked behind the hatch frame
const FRONT={w:5.35,h:1.76,r:.5,y:3.41},SIDE={w:1.16,h:1.16,r:.58,y:3.36},SA=1.625,FW=6.67,SW=2.755,BACK=2.1;
function shell(k){
  // belly, drum and roof
  k.la([[0,.72],[1.3,.76],[2.2,.96],[2.72,1.28],[2.94,1.6],[Ro,1.74]],0,0,0,SEA,0,48,21);
  arc(k,-PI+DW,PI-DW,Ro-.03,Ro+.004,1.72,2.42,SEA,21);
  for(const s of[1,-1]){
    bay(k,s*SA,SW,2.4,4.56,SIDE,Ro,1,ENAMEL,21);
    hoop(k,s*SA,SIDE,3.03,.085,STL,.07);
    pane(k,s*SA,SIDE)
  }
  bay(k,0,FW,2.4,4.56,FRONT,Ro,1,ENAMEL,21);
  hoop(k,0,FRONT,3.03,.1,STL,.08);
  pane(k,0,FRONT);
  bay(k,PI,(PI-BACK)*2*REF,1.72,4.56,WAY,Ro,1,ENAMEL,21);
  k.la([[Ro,4.5],[3.13,4.56],[3.15,4.68],[3.02,4.82],[2.72,5.1],[2.2,5.4],[1.6,5.6],[1.06,5.69],[1.06,5.86],[.92,5.86]],0,0,0,ENAMEL,0,56,21);
  arcPipe(k,-PI+DW,PI-DW,3.02,2.42,.055,GRY);
  k.to(3.15,.05,0,4.62,0,SEA,0,PI/2,0,TAU,56);
  k.gl(new T.SphereGeometry(.95,24,8,0,TAU,0,PI/2),k.m(0,5.84,0,0,0,0,1,.55,1));
  k.to(.97,.07,0,5.86,0,STL,0,PI/2,0,TAU,36);
  // float collar, faded, with a grab rope
  k.add(new T.TorusGeometry(3.2,.33,12,64),(x,y,z)=>new T.Color(FLOAT).lerp(new T.Color('#f0a07c'),.5*hash(Math.round(x*3),Math.round(y*3))*Math.max(0,.4+z*2)),0,k.m(0,1.78,0,-PI/2),21);
  for(let i=0;i<8;i++){
    const a=(i+.5)*PI/4;
    k.to(.35,.055,...polar(a,3.2,1.78),ENAMEL,0,0,a+PI/2,TAU,16);
    k.fine(()=>{
      k.pipe([0,.25,.5,.75,1].map(t=>polar(a+t*PI/4,3.55,1.86-.22*S(t*PI))),.026,'#e9ddbd');
      k.sp(.055,...polar(a,3.55,1.86),STL,0,1,1,1,8)
    })
  }
  legs(k);
  k.fine(()=>wear(k));
  rooftop(k);
  k.at(0,0,0,PI,()=>porch(k));
  visor(k);
  // air tanks strapped to the back
  for(const s of[1,-1])k.at(0,0,0,s*2.42,()=>{
    cap(k,.27,1.15,-.32,3.35,3.24,s>0?YEL:SEA,0);
    cap(k,.27,1.15,.32,3.35,3.24,s>0?YEL:ENAMEL,0);
    k.fine(()=>{
      for(const y of[2.95,3.75]){
        rb(k,1.3,.07,.12,.03,0,y,3.08,DRK);
        for(const x of[-.32,.32])k.to(.285,.022,x,y,3.24,STL,0,PI/2,0,TAU,18)
      }
      for(const x of[-.32,.32]){k.cy(.06,.08,.14,x,4.24,3.24,BRASS,0,10);k.to(.07,.016,x,4.33,3.24,COR,0,PI/2,0,TAU,12)}
      k.pipe([[-.32,4.3,3.24],[-.2,4.44,3.2],[.2,4.44,3.2],[.32,4.3,3.24]],.028,COPPER);
      k.pipe([[0,4.44,3.2],[0,4.5,3.12],[0,4.6,3]],.028,COPPER)
    })
  });
}
function legs(k){
  for(let i=0;i<4;i++){
    const a=(i+.5)*PI/2;
    k.at(0,0,0,a,()=>{
      k.pipe([[0,1.35,2.2],[0,1.32,3.3],[0,.95,3.75],[0,.3,3.98]],.17,PET);
      k.cy(.46,.72,.22,0,.14,4,GRY,0,18);
      k.cy(.24,.42,.2,0,.32,4,PET,0,16);
      k.st([0,0,4],[0,-5,4],.28,PET,8);
      k.fine(()=>{
        for(const s of[-1,1]){
          k.st([s*.13,1.02,2.3],[s*.13,.62,3.72],.045,STL,8);
          k.st([s*.13,.8,3.05],[s*.13,.62,3.72],.07,BRASS,8)
        }
        k.to(.2,.05,0,.75,3.86,YEL,0,PI/2.4,0,TAU,16);
        for(let j=0;j<6;j++)k.cy(.045,.045,.07,S(j*PI/3)*.56,.24,4+C(j*PI/3)*.56,STL,0,6);
        // it has stood here a while: barnacles and weed
        for(let j=0;j<11;j++){
          const y=.42+hash(i,j)*.75,z=3.98-Math.max(0,y-.3)*.32,b=hash(j,i)*TAU;
          k.cy(.018,.05,.05,S(b)*.16,y,z+C(b)*.16,hash(j,3)>.5?'#cfc7b4':'#a99f90',0,6,C(b)*1.3,0,-S(b)*1.3)
        }
        for(let j=0;j<4;j++)blade(k,S(j*2+i)*.5,.2,4+C(j*2+i)*.5,.12,.6+hash(i,j)*.5,j*2,j%2?'#5a8f3c':'#7d8f35')
      })
    })
  }
  // tanks and pipes under the floor
  k.cy(.62,.5,.4,0,.62,0,PET,0,20);
  k.fine(()=>{
    for(const s of[-1,1])cap(k,.22,1.1,s*1.05,.72,0,s>0?STL:COPPER,0,PI/2);
    k.pipe([[1,.6,.9],[1.4,.5,1.4],[2.1,.9,1.7],[2.5,1.1,1.6]],.07,COPPER)
  })
}
// years of use: rivets, drips, odd patches
function wear(k){
  studs(k,0,FRONT,3.06,34,.23);
  for(const s of[1,-1])studs(k,s*SA,SIDE,3.05,14,.22);
  for(let i=0;i<12;i++){
    const a=1.18+i*(TAU-2.36)/11;
    if(Math.abs(a-PI)<.4||Math.abs(Math.abs(a-PI)-1.52)<.36)continue;
    k.st(polar(a,3.005,2.5),polar(a,3.005,4.45),.014,'#cfcab9',5)
  }
  // rust drips, thin and pointed
  for(let i=0;i<20;i++){
    const a=hash(i,4)*TAU,l=.12+hash(i,9)*.3,top=i%2?2.36:4.5;
    if(top>4&&Math.abs(Math.atan2(S(a),C(a)))<1.1)continue;
    k.add(new T.CylinderGeometry(.03,.003,l,5,1),hash(i,2)>.4?'#b8794f':'#8f7f62',0,k.m(...polar(a,2.998,top-l/2),0,a,0,1,1,.3),0)
  }
  // a mended patch in somebody else's yellow, and a small one in copper
  const patch=(a,y,w,h,c)=>{
    arc(k,a-w/2,a+w/2,2.99,3.035,y-h/2,y+h/2,c,21);
    for(let i=0;i<6;i++)for(const s of[-1,1])k.sp(.024,...polar(a+(i/5-.5)*w*.88,3.04,y+s*h*.41),STL,0,1,1,1,6)
  };
  patch(-1.03,2.62,.2,.26,COPPER);
  patch(PI-.62,2.85,.24,.52,'#e3b23c');
  patch(.62,2.13,.3,.3,'#e3b23c');
  // weed caught on the collar
  for(let i=0;i<9;i++){
    const a=hash(i,21)*TAU;
    for(let j=0;j<2;j++)blade(k,...polar(a+j*.05,3.3,2.02),.1,.3+hash(i,j)*.3,a+j,i%2?'#5a8f3c':'#86913a')
  }
}
function rooftop(k){
  k.fine(()=>{
    // luggage rack with everything that didn't fit inside
    for(const s of[-1,1])k.pipe([polar(PI+s*.7,2.65,5.12),polar(PI+s*.62,2.55,5.62),polar(PI+s*.45,1.5,5.95),polar(PI+s*.62,1.3,5.66)],.035,STL);
    arcPipe(k,PI-.62,PI+.62,2.55,5.62,.035,STL);
    k.at(0,0,0,PI,()=>{
      rb(k,.95,.42,.62,.05,-.55,5.68,1.95,OAK,.12,0,16);
      for(const x of[-.82,-.28])rb(k,.06,.46,.66,.02,x,5.68,1.95+(x+.55)*-.12,DRK,.12);
      cap(k,.17,.85,.5,5.68,1.85,BRICK,0,0,0,PI/2);
      cap(k,.13,.8,.5,5.62,2.2,MOSS,0,0,0,PI/2);
      for(const x of[.25,.78])k.to(.19,.02,x,5.68,1.85,LINEN,0,0,PI/2,TAU,14)
    });
    // fairy lights round the eaves
    for(let i=0;i<10;i++){
      const a=i*TAU/10;
      k.pipe([0,.5,1].map(t=>polar(a+t*TAU/10,3.2,4.5-.12*S(t*PI))),.01,DRK);
      for(const t of[0,.33,.67])k.sp(.042,...polar(a+t*TAU/10,3.2,4.45-.12*S(t*PI)),'#ffc56b',1,1,1.2,1,6)
    }
    for(let i=0;i<14;i++)k.sp(.028,...polar(i*TAU/14,1.02,5.87),DRK,0,1,1,1,6);
    k.pipe([[1.5,5.62,.9],[1.7,5.7,.6],[1.75,5.5,.1]],.03,DRK)
  });
  k.vent(1.75,5.4,.95,.55,1);
  k.dish(-1.75,5.35,.35,.55,-.9);
  k.at(1.95,-.5,-.35,0,()=>k.ant(0,6,0,1.7,COR));
  k.sign('LIFE POD 12',1.55,0,4.98,3.02,0,'#fff4dc','#2f7d80')
}
// a metal brow over the big window, with work lights
function visor(k){
  arc(k,-1.02,1.02,3,3.42,4.47,4.53,SEA,21);
  arcPipe(k,-1.02,1.02,3.42,4.5,.045,GRY);
  k.fine(()=>{for(let i=0;i<6;i++){const a=(i-2.5)*.38;k.st(polar(a,3.02,4.75),polar(a,3.36,4.52),.022,STL,6)}});
  for(const s of[1,-1])k.at(0,0,0,s*.78,()=>{
    k.cy(.13,.09,.2,0,4.72,3.4,DRK,0,14,PI/2.3);
    k.cy(.11,.11,.02,0,4.7,3.51,'#fff1cf',1,14,PI/2.3);
    k.lamps.push([S(s*.78)*3.56,4.69,C(s*.78)*3.56,'#fff0c8',2.6])
  })
}
function porch(k){
  // hatch
  ring(k,0,DOOR.y,2.8,DOOR.w,DOOR.h,DOOR.r,.17,.36,SEA,21);
  // a grating to stand on, held up by the collar
  rb(k,1.9,.09,1.05,.08,0,1.98,3.85,STL,0,0,18);
  k.lamp(.98,3.72,3.24,WARM,2);
  k.fine(()=>{
    for(let i=0;i<18;i++){const a=i/18*TAU;k.sp(.027,C(a)*.61,DOOR.y+S(a)*1.05,3.17,GRY,0,1,1,1,6)}
    for(const y of[2.45,3.5])cap(k,.05,.2,.6,y,3.2,STL);
    k.bx(1.9,.09,.05,0,1.98,4.38,YEL,0,0,0,0,4);
    for(const s of[-1,1]){
      k.pipe([[s*.92,2,4.3],[s*.92,2.85,4.3],[s*.92,2.95,4.18],[s*.92,2.95,3.1]],.032,YEL);
      k.st([s*.92,2.5,4.3],[s*.92,2.5,3.1],.02,YEL,6);
      k.st([s*.8,1.95,4.2],[s*.6,1.35,3.1],.045,PET,8)
    }
    for(const s of[-1,1])k.pipe([[s*.26,2,4.42],[s*.26,1.7,4.5],[s*.26,.1,4.62]],.03,GRY);
    for(let i=0;i<5;i++)rb(k,.5,.04,.1,.02,0,.35+i*.33,4.6-i*.024,STL);
    // striped awning
    for(let i=0;i<8;i++){
      const x=-.875+i*.25;
      k.bx(.25,.03,1.05,x,4.18,3.5,i%2?ENAMEL:BRICK,0,0,.38,0,17);
      k.cy(.125,.125,.03,x,3.98,3.985,i%2?ENAMEL:BRICK,0,12,PI/2)
    }
    for(const s of[-1,1])k.st([s*.96,3.98,3.96],[s*.96,3.5,3.02],.022,BRASS,6);
    // lantern, a pot of weed and boots left outside
    k.pipe([[.98,3.95,3.05],[.98,4.02,3.2],[.98,3.92,3.24]],.018,DRK);
    k.cy(.09,.09,.03,.98,3.87,3.24,DRK,0,10);
    k.cy(.1,.1,.03,.98,3.58,3.24,DRK,0,10);
    k.la([[0,.02],[.1,.02],[.15,.24],[.17,.26],[.13,.26],[0,.22]],-.7,2.02,3.75,BRICK,0,16,15);
    for(let i=0;i<7;i++)blade(k,-.7+S(i*2.4)*.07,2.22,3.75+C(i*2.4)*.07,.07,.35+hash(i,6)*.3,i*2.4,i%2?GRN:LIM);
    for(const x of[-.78,-.62]){k.cy(.06,.055,.2,x,2.13,4.1,NAVY,0,10);rb(k,.11,.07,.2,.04,x,2.06,4.16,NAVY)}
    // the mat says it all
    rb(k,.95,.025,.5,.04,0,2.035,3.72,'#8d6a45',0,0,17);
    tip(k,0,2.052,3.72,-PI/2,0,()=>k.sign('GO AWAY',.74,0,0,0,0,'#3a2a1c','#a07c52'));
    // letterbox, not that anyone writes
    k.st([-1.75,-.6,4.5],[-1.7,1.35,4.5],.05,OAK,8);
    k.at(-1.7,1.5,4.5,.3,()=>{
      rb(k,.3,.2,.5,.03,0,0,0,COR);
      k.cy(.15,.15,.5,0,.09,0,COR,0,16,PI/2);
      k.cy(.12,.12,.01,0,.06,.255,ENAMEL,0,16,PI/2);
      knob(k,0,.12,.27);
      k.st([.17,0,.05],[.17,-.02,-.2],.014,YEL,6);
      k.bx(.012,.09,.12,.17,-.02,-.2,YEL)
    })
  });
}
// the seller's board is still in the sand
function forSale(k){
  k.fine(()=>tip(k,-3.1,0,4.35,0,-.3,()=>tip(k,0,0,0,.05,0,()=>{
    k.st([0,-.8,0],[.06,2,0],.05,OAK,8);
    k.st([.04,1.9,0],[.95,1.88,0],.04,OAK,8);
    for(const x of[.25,.8])k.st([x,1.9,0],[x,1.72,0],.012,DRK,5);
    rb(k,.86,.62,.04,.02,.52,1.42,0,ENAMEL,0,0,0);
    k.sign('USED POD',.72,.52,1.58,.03,0,'#2f5d66','#f3efe2');
    tip(k,.52,1.33,.035,0,0,()=>{
      const o=k.o;
      k.o=o.clone().multiply(k.m(0,0,0,0,0,.14));
      k.sign('SOLD AS IS',.8,0,0,0,0,'#fff4dc','#c8412c');
      k.o=o
    })
  })))
}

/* ---------- the room ---------- */
function room(k){
  // floor, walls, ceiling
  const fl=new T.RingGeometry(.001,Ri,48,6).rotateX(-PI/2);
  k.add(fl,OAK,0,k.m(0,FLOOR,0),16);
  bay(k,0,FW,2.4,4.56,FRONT,Ri,-1,CRM,15);
  hoop(k,0,FRONT,2.77,.055,WAL,.05);
  for(const s of[1,-1]){
    bay(k,s*SA,SW,2.4,4.56,SIDE,Ri,-1,CRM,15);
    hoop(k,s*SA,SIDE,2.77,.05,BRASS,.05)
  }
  bay(k,PI,(PI-BACK)*2*REF,1.72,4.56,WAY,Ri,-1,CRM,15);
  arc(k,-PI+DW,PI-DW,Ri-.03,Ri,FLOOR,2.44,MOSS,15);
  arc(k,PI-DW,PI+DW,Ri-.03,Ri,FLOOR,1.9,MOSS,15);
  for(const a of[PI-DW,PI+.17])arc(k,a,a+DW-.17,Ri-.03,Ri,1.88,2.2,MOSS,15);
  k.add(hollow([[Ri,4.5],[2.66,4.66],[2.35,4.88],[1.9,5.08],[1.4,5.22],[.95,5.27],[.95,5.86]],40),'#f2ead8',0,null,15);
  // window depth, top and bottom
  const e=(FRONT.w/2-FRONT.r)/REF;
  arc(k,-e,e,Ri-.02,Ro,FRONT.y-FRONT.h/2-.03,FRONT.y-FRONT.h/2+.01,PALE,16);
  arc(k,-e,e,Ri,Ro,FRONT.y+FRONT.h/2-.01,FRONT.y+FRONT.h/2+.03,CRM,15);
  k.fine(()=>{
    for(const s of[1,-1])k.at(0,0,0,s*SA,()=>k.add(hollowTube(.58,.24),CRM,0,k.m(0,SIDE.y,2.89,PI/2),15));
    arcPipe(k,-PI+DW,PI-DW,Ri-.03,2.45,.028,WAL);
    arc(k,-PI,PI,Ri-.05,Ri-.02,FLOOR,1.76,WAL,16);
    for(let i=0;i<40;i++){const a=i*TAU/40;if(Math.abs(a-PI)<DW)continue;k.st(polar(a,Ri-.03,1.76),polar(a,Ri-.03,2.42),.008,'#4a6a58',4)}
    // ceiling ribs, cove light and bulbs
    for(let i=0;i<8;i++){
      const a=(i+.5)*PI/4;
      k.pipe([polar(a,2.72,4.42),polar(a,2.6,4.68),polar(a,2.3,4.88),polar(a,1.85,5.07),polar(a,1.38,5.19),polar(a,.98,5.24)],.052,WAL);
      rb(k,.12,.16,.08,.02,...polar(a,2.73,4.4),BRASS,a)
    }
    k.to(1,.055,0,5.24,0,WAL,0,PI/2,0,TAU,40);
    k.to(1.1,.022,0,5.2,0,'#fff0cc',1,PI/2,0,TAU,40);
    for(let i=0;i<8;i++){
      const a=(i+.5)*PI/4,w=PI/4;
      k.pipe([0,.25,.5,.75,1].map(t=>polar(a+t*w,2.62,4.52-.13*S(t*PI))),.008,DRK);
      for(const t of[.2,.5,.8]){const y=4.47-.13*S(t*PI);k.cy(.014,.014,.03,...polar(a+t*w,2.62,y+.03),DRK,0,6);k.sp(.03,...polar(a+t*w,2.62,y-.01),'#ffcf86',1,1,1.25,1,8)}
    }
  });
  rug(k);
  helm(k);
  k.at(0,0,0,SA,()=>bunk(k));
  k.at(0,0,0,-SA,()=>galley(k));
  k.at(0,0,0,2.42,()=>maker(k));
  gear(k,-2.42);
  k.at(0,0,0,PI,()=>door(k))
}
function hollowTube(r,h){
  const g=new T.CylinderGeometry(r,r,h,32,1,true),q=g.attributes.normal,ix=g.index.array;
  for(let i=0;i<q.array.length;i++)q.array[i]*=-1;
  for(let i=0;i<ix.length;i+=3){const t=ix[i];ix[i]=ix[i+1];ix[i+1]=t}
  return g
}
function rug(k){
  const y=FLOOR;
  [[1.28,BRICK],[1.16,LINEN],[1.08,NAVY],[.82,LINEN],[.76,'#d9954f'],[.42,LINEN],[.36,BRICK]].forEach(([r,c],i)=>{
    const g=new T.CylinderGeometry(r,r+.01,.012+i*.003,40);
    k.add(g,c,0,k.m(0,y+.008+i*.002,0),17)
  });
  k.fine(()=>{for(let i=0;i<12;i++){const a=i*TAU/12;k.add(new T.CylinderGeometry(.075,.075,.004,4),i%2?'#d9954f':LINEN,0,k.m(...polar(a,.95,y+.03),0,a),17)}})
}
// the desk under the big window
function helm(k){
  const Y=2.42;
  arc(k,-1.06,1.06,1.98,Ri,Y-.07,Y,OAK,16);
  for(const[a0,a1]of[[-1.04,-.36],[.36,1.04]])arc(k,a0,a1,2.12,Ri-.05,FLOOR+.1,Y-.07,MOSS,15);
  k.fine(()=>{
    arcPipe(k,-1.06,1.06,1.98,Y-.035,.036,WAL);
    for(const s of[-1,1])for(const j of[0,1]){
      const a0=s>0?.38+j*.33:-1.02+j*.33;
      arc(k,a0,a0+.31,2.1,2.13,FLOOR+.15,Y-.12,'#6d907c',15);
      k.at(0,0,0,a0+(j?.06:.25),()=>k.st([0,2,2.08],[0,2.16,2.08],.013,BRASS,6))
    }
    // dash: sonar in the middle, brass dials either side
    facing(k,0,2.42,Y,()=>tip(k,0,.17,0,-.5,0,()=>{
      pill(k,1.72,.4,.09,.07,0,0,-.07,WAL,16);
      pill(k,1.64,.33,.07,.012,0,0,0,'#23424c',21);
      k.cy(.148,.148,.02,0,.005,.012,'#07333a',0,32,PI/2);
      k.to(.15,.02,0,.005,.018,BRASS,0,0,0,TAU,32);
      for(const r of[.05,.1])k.to(r,.0025,0,.005,.026,TEA,.9,0,0,TAU,26);
      for(const[x,y]of[[.05,.07],[-.08,.03],[.03,-.06]])k.sp(.007,x,y,.026,'#bffff0',1,1,1,1,6);
      const dial=(x,y,r,t,c=ENAMEL)=>{
        k.cy(r,r,.02,x,y,.012,c,.3,24,PI/2);
        k.to(r,r*.16,x,y,.02,BRASS,0,0,0,TAU,24);
        for(let i=0;i<7;i++){const b=-2.1+i*.7;k.bx(r*.05,r*.2,.003,x+S(b)*r*.7,y+C(b)*r*.7,.024,DRK,0,0,0,-b)}
        k.bx(r*.07,r*.75,.004,x+S(t)*r*.3,y+C(t)*r*.3,.027,'#d23b25',0,0,0,-t);
        k.sp(r*.12,x,y,.027,DRK,0,1,1,.5,8)
      };
      dial(-.29,.04,.085,-.9);
      dial(.29,.04,.085,.6);
      dial(-.48,.06,.06,1.2);
      dial(.48,.06,.06,-.3);
      for(let i=0;i<5;i++)for(const s of[-1,1]){
        const x=s*(.22+i*.07);
        k.cy(.013,.013,.012,x,-.09,.016,STL,0,8,PI/2);
        k.st([x,-.09,.02],[x,-.09+(hash(i,s)>.4?.022:-.022),.05],.006,GRY,5)
      }
      for(let i=0;i<4;i++)k.cy(.017,.017,.014,.6+i*.05,-.09,.018,[COR,'#ffbf4a',LIM,TEA][i],i==1?.2:.95,10,PI/2);
      for(let i=0;i<4;i++)k.bx(.1,.012,.01,-.68,.09-i*.045,.015,DRK);
      pill(k,.2,.13,.02,.012,.68,.055,.01,'#0b3b41',0,0,.3);
      for(let i=0;i<4;i++)k.bx(.05+hash(i,5)*.09,.009,.004,.65,.1-i*.027,.026,i==2?'#ffb347':TEA,1);
      // the last owner's advice, on tape
      k.sign("DRIPS A BIT. IT'S FINE",.3,-.62,-.105,.02,0,'#4a3826','#ecd9a2')
    }));
    // throttle
    facing(k,.44,2.2,Y,()=>{
      rb(k,.16,.06,.24,.03,0,.03,0,DRK);
      k.st([0,.05,0],[0,.24,.07],.014,GRY,8);
      k.sp(.036,0,.25,.075,COR,0,1,1,1,12)
    });
    // wooden radio
    facing(k,.7,2.42,Y,()=>{
      rb(k,.5,.29,.2,.05,0,.15,0,WAL,0,0,16);
      pill(k,.24,.2,.03,.01,-.09,.155,.098,'#d8c49a',17);
      for(let i=0;i<6;i++)k.bx(.22,.006,.006,-.09,.09+i*.026,.112,'#a08358');
      k.cy(.055,.055,.012,.14,.19,.102,'#ffd38a',.95,20,PI/2);
      k.to(.057,.009,.14,.19,.108,BRASS,0,0,0,TAU,20);
      k.bx(.004,.045,.004,.15,.2,.112,'#a02c1c',0,0,0,-.5);
      for(const x of[.1,.18])k.cy(.019,.022,.025,x,.085,.112,LINEN,0,10,PI/2);
      k.st([.2,.29,-.05],[.34,.72,-.1],.005,STL,5)
    });
    // mug, notebook and pencil
    k.at(...polar(.24,2.13,Y),.4,()=>{
      rb(k,.17,.018,.23,.012,.06,.01,0,NAVY,.3,0,17);
      rb(k,.155,.012,.215,.008,.06,.024,0,'#f4ecd8',.3);
      k.st([.02,.036,-.08],[.1,.036,.08],.005,YEL,6)
    });
    mug(k,...polar(-.3,2.12,Y),COR);
    mug(k,...polar(-.62,2.5,Y),TEA);
    // desk lamp
    facing(k,-.86,2.45,Y,()=>{
      k.cy(.09,.1,.025,0,.012,0,BRASS,0,20);
      k.pipe([[0,.02,0],[0,.32,-.05],[.02,.46,.02],[.03,.47,.13]],.012,BRASS);
      k.add(new T.ConeGeometry(.115,.13,20,1,true),MOSS,0,k.m(.03,.44,.16,.3),21);
      k.add(hollow([[.11,-.065],[.004,.06]],20),'#ffe3a6',.95,k.m(.03,.436,.161,.3),5);
      k.sp(.035,.03,.41,.17,'#fff1cf',1,1,1,1,10)
    });
    // chart, weighed down by a shell
    k.at(...polar(-.52,2.18,Y),-.4,()=>{
      rb(k,.42,.008,.3,.01,0,.005,0,'#e8dab4',0,0,17);
      for(let i=0;i<4;i++)k.to(.03+i*.026,.0016,.03,.0105,0,'#3a8f9c',0,PI/2,0,TAU,18);
      k.st([-.15,.011,.1],[.03,.011,0],.002,'#c8412c',4);
      k.cy(.016,.016,.25,-.21,.018,0,'#dccb9e',0,8,PI/2);
      k.sp(.035,.15,.02,.1,'#f0c9b4',0,1,.6,1.2,10)
    });
    // trailing plant at the end of the desk
    pot(k,...polar(.98,2.42,Y),.1,BRICK,5)
  })
}
function pot(k,x,y,z,r,c,seed,n=13){
  k.la([[0,0],[r*.7,0],[r,r*1.5],[r*1.1,r*1.6],[r*.9,r*1.6],[0,r*1.4]],x,y,z,c,0,16,15);
  greens(k,x,y+r*1.4,z,r*3,seed,n)
}
// leaves seen from both sides
function greens(k,x,y,z,s,seed,n=13,droop=.6){
  for(const b of[k.cur]){
    const i0=b.i.length,p0=b.p.length;
    for(let i=0;i<n;i++)leaf(k,x+S(i*2.4)*.02,y,z+C(i*2.4)*.02,s*(.6+hash(i,seed)*.6),s*.17,i*2.4,.35+hash(seed,i)*.95,droop,i%3?'#5c9c4a':'#8dbb58',3);
    const v=(b.p.length-p0)/3,o=p0/3,L=b.i.slice(i0);
    for(const q of['p','n','c','m'])for(let i=p0;i<p0+v*3;i++)b[q].push(q=='n'?-b[q][i]:b[q][i]);
    for(let i=o*2;i<(o+v)*2;i++)b.u.push(b.u[i]);
    for(let i=0;i<L.length;i+=3)b.i.push(L[i]+v,L[i+2]+v,L[i+1]+v)
  }
}
function curtain(k,x,w,c){
  const g=new T.PlaneGeometry(w,1.32,18,3),p=g.attributes.position;
  for(let i=0;i<p.count;i++){
    const t=.5-p.getY(i)/1.32,X=p.getX(i)*(.8+.25*t);
    p.setXYZ(i,X,p.getY(i),.03*S(X/w*30)*(.6+.5*t))
  }
  g.computeVertexNormals();
  k.add(g,c,0,k.m(x,3.38,2.56,0,PI),17)
}
function bunk(k){
  // drawers, mattress, patchwork quilt
  rb(k,2.02,.36,.98,.05,0,1.88,2.03,WAL,0,0,16);
  cush(k,1.96,.2,.96,0,2.13,2.03,LINEN);
  k.fine(()=>{
    for(const x of[-.5,.5]){
      rb(k,.92,.25,.03,.03,x,1.87,1.535,OAK,0,0,16);
      k.pipe([[x-.1,1.9,1.51],[x-.07,1.9,1.48],[x+.07,1.9,1.48],[x+.1,1.9,1.51]],.01,BRASS)
    }
    const Q=[BRICK,LINEN,'#d9954f',NAVY,SEA,'#e9c7a0',MOSS];
    for(let i=0;i<7;i++)for(let j=0;j<6;j++){
      const x=.94-i*.2,c=Q[(i*3+j*5+(hash(i,j)*2|0))%7];
      if(j<5)rb(k,.198,.05,.198,.02,x,2.245+.025*S(i*1.1+j)+.02*S(j*.63),1.66+j*.196,c,0,0,17);
      else rb(k,.198,.2,.04,.012,x,2.15,1.545,c,0,0,17)
    }
    cush(k,.46,.16,.62,-.72,2.3,2.03,'#f6f1e4',.06);
    cush(k,.34,.14,.4,-.62,2.4,2.1,'#d9954f',.35);
    // someone left their fish behind
    tip(k,-.3,2.36,1.82,0,.7,()=>fishShape(k,'#3aa6a0',.13,{tall:1.3,hi:1}));
    // wall lamp
    k.at(0,0,0,-.5,()=>{
      k.cy(.06,.06,.03,0,3.42,2.72,BRASS,0,14,PI/2);
      k.pipe([[0,3.42,2.7],[0,3.4,2.56],[0,3.5,2.5]],.013,BRASS);
      k.la([[.13,-.1],[.07,.08],[.06,.08]],0,3.56,2.5,'#ffd896',.9,18,5)
    });
    // curtains and a shelf of books over the porthole
    k.st([-.95,4.05,2.56],[.95,4.05,2.56],.014,BRASS,8);
    for(const s of[-1,1]){curtain(k,s*.76,.36,BRICK);k.sp(.03,s*.95,4.05,2.56,BRASS,0,1,1,1,8)}
  });
}
function galley(k){
  // cupboards and counter
  rb(k,1.96,.72,.62,.04,0,FLOOR+.4,2.2,SEA,0,0,15);
  rb(k,2.04,.06,.7,.04,0,2.45,2.18,PALE,0,0,16);
  k.fine(()=>{
    k.at(0,0,2.2,PI,()=>{ // now +z faces the seat
      for(let i=0;i<3;i++){
        const x=-.64+i*.64;
        rb(k,.6,.56,.03,.03,x,2.06,.315,'#56a3a4',0,0,15);
        k.pipe([[x-.09,2.27,.33],[x-.07,2.27,.36],[x+.07,2.27,.36],[x+.09,2.27,.33]],.009,BRASS)
      }
      // tea towel over a handle
      rb(k,.17,.3,.012,.004,.62,2.12,.368,LINEN,0,0,17);
      for(const y of[2.04,2.08])k.bx(.172,.014,.014,.62,y,.369,BRICK,0,0,0,0,17);
      // sink and tap
      rb(k,.5,.016,.36,.05,-.62,2.488,.02,STL);
      rb(k,.42,.012,.28,.05,-.62,2.494,.02,'#5a6d74',0,0,2);
      k.pipe([[-.62,2.48,-.2],[-.62,2.72,-.2],[-.62,2.79,-.12],[-.62,2.74,-.02]],.017,BRASS);
      for(const s of[-1,1]){k.cy(.014,.014,.06,-.62+s*.09,2.51,-.2,BRASS,0,8);k.sp(.024,-.62+s*.09,2.55,-.2,s>0?'#3a8fd0':'#d2502e',0,1,.7,1,8)}
      // two rings and the kettle
      rb(k,.5,.03,.4,.04,.14,2.495,.02,DRK);
      for(const x of[.02,.27]){k.to(.075,.01,x,2.515,.03,x>.1?'#ff7a3c':STL,x>.1?.95:0,PI/2,0,TAU,20)}
      k.la([[0,0],[.12,0],[.135,.04],[.12,.11],[.06,.155],[0,.16]],.27,2.52,.03,COR,0,22,21);
      k.sp(.018,.27,2.69,.03,DRK,0,1,1,1,8);
      k.pipe([[.17,2.65,.03],[.19,2.77,.03],[.35,2.77,.03],[.37,2.65,.03]],.011,DRK);
      k.pipe([[.38,2.58,.03],[.44,2.62,.03],[.47,2.67,.03]],.017,COR);
      // chopping board
      rb(k,.32,.022,.22,.03,.72,2.49,.12,WAL,.15,0,16);
      for(const[x,z,c]of[[.67,.1,'#d9402f'],[.76,.08,'#d9402f'],[.72,.17,'#e8862e']])k.sp(.042,x,2.535,z,c,0,1,.92,1,10);
      // jars along the back
      [['#c98a3a',.15],['#7a3f28',.19],['#dcd2b4',.13],['#7f9a45',.17]].forEach(([c,h],i)=>{
        const x=.56+i*.115;
        k.cy(.045,.045,h,x,2.48+h/2,-.2,c,0,14);
        k.cy(.047,.047,.02,x,2.49+h,-.2,BRASS,0,14)
      })
    });
    pot(k,-.08,2.48,2.44,.065,LINEN,8,9);
    // water tank with a sight glass, high on the wall
    k.at(0,0,0,.52,()=>{
      cap(k,.17,.44,0,3.35,2.52,COPPER);
      for(const y of[3.13,3.57])k.to(.175,.014,0,y,2.52,BRASS,0,PI/2,0,TAU,20);
      k.bx(.034,.36,.02,0,3.35,2.345,'#d8f4f6',.3);
      k.bx(.024,.22,.022,0,3.28,2.342,'#3fb7dd',.95);
      k.pipe([[0,3,2.52],[0,2.8,2.56],[.12,2.7,2.6],[.2,2.48,2.55]],.022,COPPER)
    });
    // shelf with mugs on hooks and tins
    rb(k,1.5,.035,.24,.02,0,4.1,2.5,WAL,0,0,16);
    for(const s of[-1,1])k.pipe([[s*.66,4.08,2.4],[s*.66,3.98,2.58]],.012,BRASS);
    for(let i=0;i<6;i++){
      const x=-.6+i*.22,h=.12+hash(i,3)*.08;
      k.cy(.055,.055,h,x,4.12+h/2,2.5,[BRICK,'#e3b23c',SEA,LINEN,NAVY,MOSS][i],0,14);
      k.cy(.057,.057,.05,x,4.12+h/2,2.5,'#f2e8cf',0,14)
    }
    for(const x of[-.72,.72]){k.pipe([[x,4.08,2.46],[x,4.03,2.46],[x,4.01,2.43]],.007,BRASS);mug(k,x,3.92,2.44,x>0?YEL:SEA)}
  })
}
// the workbench that turns ore into rooms
function maker(k){
  k.at(0,0,2.42,PI,()=>{
    const w=1.42;
    rb(k,w,.78,.7,.05,0,FLOOR+.41,.02,'#4d6a72',0,0,15);
    rb(k,w+.08,.07,.8,.04,0,2.5,.04,STL,0,0,2);
    ring(k,0,3.22,-.1,1.12,1.16,.14,.13,.42,ENAMEL,21);
    pill(k,1.2,1.24,.14,.02,0,3.22,-.12,'#0c3a42',0,0,.25);
    k.fine(()=>{
      ring(k,0,3.22,.3,1.1,1.14,.13,.035,.04,BRASS);
      for(let i=-3;i<4;i++){k.bx(.005,1.12,.004,i*.15,3.22,-.095,TEA,.6);k.bx(1.08,.005,.004,0,3.22+i*.16,-.095,TEA,.6)}
      k.bx(.98,.02,.02,0,3.76,.22,'#d6fff6',1);
      // plate, and a tiny room on it, half made
      k.cy(.3,.32,.04,0,2.67,.08,DRK,0,28);
      k.to(.29,.01,0,2.695,.08,TEA,1,PI/2,0,TAU,30);
      rb(k,.3,.05,.24,.04,0,2.73,.08,ENAMEL);
      for(const s of[-1,1])k.bx(.02,.12,.22,s*.13,2.8,.08,ENAMEL);
      k.bx(.26,.09,.02,0,2.79,-.02,ENAMEL);
      k.bx(.27,.006,.23,0,2.87,.08,TEA,1);
      k.st([-.48,3.62,.08],[.48,3.62,.08],.018,GRY,8);
      // drawers of ore: iron, sand, copper
      [['#7a4a3c','#e0763a'],['#e9d9ac','#f6e9c6'],['#2fbf9c','#c9764a']].forEach(([a,b],i)=>{
        const x=-.45+i*.45;
        rb(k,.42,.3,.06,.03,x,2.24,.37,'#5d7d86',0,0,15);
        k.bx(.24,.08,.012,x,2.3,.403,'#f2e8cf');
        k.sp(.026,x-.05,2.3,.41,a,0,1,1,.5,7);
        k.sp(.022,x+.03,2.295,.41,b,0,1,1,.5,7);
        k.pipe([[x-.08,2.18,.4],[x-.06,2.18,.43],[x+.06,2.18,.43],[x+.08,2.18,.4]],.01,BRASS)
      });
      k.bx(1.36,.06,.02,0,2,.375,YEL,0,0,0,0,4);
      for(let i=0;i<4;i++)k.bx(.9,.018,.012,0,1.79+i*.04,.373,DRK);
      // screen, buttons, tools left on the bench
      tip(k,.5,2.6,.36,-.5,0,()=>{
        pill(k,.3,.16,.03,.03,0,0,0,DRK,0);
        pill(k,.26,.12,.02,.004,0,0,.03,'#0f5a5c',0,0,.4);
        for(let i=0;i<3;i++)k.bx(.1+hash(i,8)*.1,.01,.003,-.02,.03-i*.03,.036,i==1?'#ffb347':TEA,1)
      });
      for(let i=0;i<3;i++)k.cy(.022,.022,.02,.24+i*.055,2.545,.4,[LIM,'#ffbf4a',COR][i],i==0?.95:.1,12);
      k.st([-.55,2.55,.3],[-.32,2.55,.38],.013,COR,7);
      k.st([-.32,2.55,.38],[-.22,2.55,.415],.007,STL,6);
      k.sp(.045,-.5,2.56,.4,'#58474a',0,1.2,.8,1,7);
      k.sp(.03,-.42,2.55,.42,'#e0763a',0,1,.8,1,7);
      // cables up to the ceiling
      for(const s of[-1,1])k.pipe([[s*.4,3.92,.05],[s*.44,4.1,.02],[s*.3,4.3,-.05],[s*.34,4.55,-.05]],.03,s>0?DRK:COPPER)
    })
  })
}
// hooks, suit, old brass helmet
function gear(k,m){
  arc(k,m-.31,m+.31,2.66,Ri,1.76,3.86,OAK,16);
  k.at(0,0,0,m,()=>{
    rb(k,1.5,.05,.42,.03,0,3.9,2.5,WAL,0,0,16);
    rb(k,1.42,.4,.5,.04,0,1.9,2.36,WAL,0,0,16);
    k.fine(()=>{
      k.at(0,0,2.5,PI,()=>{
        cush(k,1.36,.1,.46,0,2.14,.14,BRICK);
        for(const x of[-.35,.35]){rb(k,.64,.28,.02,.03,x,1.89,.395,OAK,0,0,16);knob(k,x,1.93,.41)}
        rb(k,1.36,.09,.03,.02,0,3.66,-.1,WAL,0,0,16);
        for(const x of[-.55,-.1,.3,.58])k.pipe([[x,3.66,-.08],[x,3.62,.0],[x,3.66,.04]],.012,BRASS);
        // wetsuit
        k.at(-.24,0,.04,0,()=>{
          k.pipe([[-.2,3.42,0],[-.05,3.52,0],[0,3.6,0],[.05,3.52,0],[.2,3.42,0]],.012,OAK);
          cush(k,.4,.62,.15,0,3.18,0,'#e07a3f');
          cush(k,.41,.17,.16,0,3.2,0,NAVY);
          for(const s of[-1,1]){
            k.pipe([[s*.17,3.42,0],[s*.27,3.25,.01],[s*.27,2.86,.03]],.058,NAVY);
            k.pipe([[s*.1,2.92,0],[s*.11,2.6,.01],[s*.1,2.32,.05]],.078,'#e07a3f');
            k.cy(.09,.09,.06,s*.108,2.55,.014,NAVY,0,12)
          }
          k.st([0,3.44,.085],[0,3.05,.09],.008,BRASS,5)
        });
        // towel, net bag and fins
        rb(k,.24,.62,.05,.02,.32,3.32,.02,LINEN,0,0,17);
        for(let i=0;i<3;i++)rb(k,.245,.03,.055,.01,.32,3.08+i*.06,.02,SEA,0,0,17);
        for(const s of[0,1])tip(k,.56+s*.05,2.62,.0+s*.06,-.12,0,()=>{
          k.add(new T.CylinderGeometry(.1,.055,.5,4,1),YEL,0,k.m(0,.02,0,0,PI/4,0,1,1,.16),18);
          cap(k,.05,.12,0,-.3,.03,DRK)
        });
        helmet(k,-.38,4.02,.02);
        // folded jumpers and a rolled chart
        for(let i=0;i<3;i++)cush(k,.34,.075,.26,.12,3.96+i*.07,.02,[NAVY,'#d9954f',MOSS][i],i*.05);
        for(let i=0;i<3;i++)k.cy(.03,.03,.34,.5+i*.065-(i==2?.1:0),3.955+(i==2?.052:0),.02,['#e8dab4','#dccb9e','#efe4c4'][i],0,10,PI/2)
      })
    })
  })
}
function helmet(k,x,y,z){
  k.at(x,y,z,.35,()=>{
    k.la([[.2,-.09],[.2,-.05],[.15,-.03],[.15,.02]],0,0,0,BRASS,0,24,2);
    k.sp(.185,0,.15,0,COPPER,0,1,1,1,24);
    for(const[a,r]of[[0,.09],[1.4,.065],[-1.4,.065]])k.at(0,.16,0,a,()=>{
      k.cy(r,r,.03,0,0,.175,'#123b45',.1,18,PI/2);
      k.to(r,.017,0,0,.19,BRASS,0,0,0,TAU,20);
      if(!a)for(const s of[-1,0,1])k.st([s*.04,-.085,.2],[s*.04,.085,.2],.006,BRASS,5)
    });
    k.sp(.03,0,.345,0,BRASS,0,1,1,1,8)
  })
}
function door(k){
  k.at(0,0,2.7,PI,()=>{
    ring(k,0,DOOR.y,-.12,DOOR.w,DOOR.h,DOOR.r,.13,.22,WAL,16);
    rb(k,1.1,.18,.36,.04,0,FLOOR+.09,.12,WAL,0,0,16);
    k.fine(()=>{
      for(let i=0;i<20;i++){const a=i/20*TAU;k.sp(.018,C(a)*.595,DOOR.y+S(a)*1.035,.105,BRASS,0,1,1,1,6)}
      k.bx(.5,.04,.04,0,4.16,.03,WARM,.95);
      // eleven hooks for eleven keys. Only yours is left
      rb(k,1.04,.09,.03,.02,0,4.29,-.02,WAL,0,0,16);
      for(let i=0;i<12;i++)k.pipe([[-.46+i*.084,4.29,0],[-.46+i*.084,4.265,.03],[-.46+i*.084,4.285,.045]],.006,BRASS);
      k.to(.02,.004,.464,4.235,.035,BRASS,0,0,0,TAU,12);
      k.bx(.008,.06,.006,.464,4.185,.035,BRASS);
      rb(k,.8,.02,.42,.04,0,FLOOR+.012,.56,'#7a6248',0,0,17)
    })
  })
}

/* ---------- parts that move ---------- */
const moving=(at,f,an)=>({at,mk(k){inside(k,()=>k.fine(()=>f(k)),...at)},an});
const dash=V(0,.005,.026).applyEuler(new T.Euler(-.5,0,0)); // middle of the sonar, before it is turned to face the seat
const SONAR=[-dash.x,2.42+.17+dash.y,2.42-dash.z];
const BENCH=V(0,3.62,.08).applyEuler(new T.Euler(0,PI,0)).add(V(0,0,2.42)).applyEuler(new T.Euler(0,2.42,0)).toArray();
const HANG=polar(-1.02,1.95,4.86);
const HINGE=[.54,3.02],wheel=(k,y,z)=>{
  k.to(.19,.024,0,y,z+.1,BRASS,0,0,0,TAU,24);
  k.cy(.035,.05,.1,0,y,z+.05,DRK,0,10,PI/2);
  for(let i=0;i<3;i++)k.st([0,y,z+.1],[S(i*2.094)*.18,y+C(i*2.094)*.18,z+.1],.013,BRASS,6)
};
// the supply crate on the bench by the hatch: box, lid and what is inside. P.lid is 0 shut to 1 open
const CR=[-2.42,-.2,2.19,2.32],crateAt=(y,z)=>[CR[1]*C(CR[0])+z*S(CR[0]),y,-CR[1]*S(CR[0])+z*C(CR[0])],still=o=>{o.rotation.y=CR[0]+PI};
P.lid=0;
const dyn=[
  moving(crateAt(CR[2],CR[3]),k=>{
    rb(k,.52,.03,.34,.012,0,.02,0,'#d9622f');
    for(const s of[-1,1]){rb(k,.52,.26,.025,.01,0,.14,s*.16,'#d9622f');rb(k,.025,.26,.34,.01,s*.25,.14,0,'#d9622f')}
    for(const s of[-1,1])rb(k,.05,.28,.35,.012,s*.15,.14,0,'#e9efe9');
    rb(k,.09,.07,.02,.01,0,.2,.175,DRK);
    k.bx(.05,.012,.006,0,.21,.187,'#8ff5e4',1)
  },still),
  moving(crateAt(CR[2]+.28,CR[3]+.17),k=>{
    rb(k,.54,.05,.36,.02,0,.025,.17,'#c4532a');
    for(const s of[-1,1])rb(k,.05,.056,.365,.012,s*.15,.025,.17,'#e9efe9')
  },o=>{still(o);o.rotation.order='YXZ';o.rotation.x=-1.75*P.lid*P.lid*(3-2*P.lid)}),
  moving(crateAt(CR[2],CR[3]),k=>{
    for(let i=0;i<14;i++)k.sp(.05,-.19+(i%7)*.063,.13+.05*(i%3),i<7?-.07:.07,['#c2552f','#e3c67c','#2a9f83'][i%3],0,1.1,.9,1,6)
  },o=>{still(o);o.visible=P.lid<.8}),
  // sonar sweep
  moving(SONAR,k=>{
    const g=new T.CircleGeometry(.132,8,0,.7);
    k.add(g,'#1f9a8e',.6,null,5);
    k.bx(.132,.005,.003,.066,0,.002,'#a8fff0',1)
  },(o,t)=>{o.rotation.order='YXZ';o.rotation.set(-.5,PI,-t*1.3)}),
  // the workbench arm, gliding over the plate
  moving(BENCH,k=>{
    rb(k,.14,.09,.1,.02,0,0,0,COR);
    k.st([0,0,0],[0,-.42,0],.022,STL,8);
    k.cy(.035,.012,.1,0,-.46,0,BRASS,0,10);
    k.sp(.018,0,-.52,0,'#d6fff6',1,1,1,1,8)
  },(o,t)=>{
    const x=.13*S(t*.9)+.05*S(t*2.3);
    o.rotation.y=2.42+PI;
    o.position.set(BENCH[0]+C(o.rotation.y)*x,BENCH[1],BENCH[2]-S(o.rotation.y)*x)
  }),
  // the hatch, in the porch's directions: hinged on its +x side and swinging out over the porch
  {at:[-HINGE[0],0,-HINGE[1]],mk(k){
    const X=-HINGE[0],Z=-HINGE[1];
    k.at(X,0,Z,0,()=>{
      pill(k,1.03,1.91,.45,.14,0,DOOR.y,2.9,COR,21);
      pill(k,.8,1.66,.36,.03,0,DOOR.y,3.03,'#f07f58',21);
      k.cy(.24,.24,.03,0,3.42,3.06,'#ffcf8a',.8,24,PI/2);
      k.to(.25,.045,0,3.42,3.08,BRASS,0,0,0,TAU,26);
      k.fine(()=>wheel(k,2.7,3.06))
    });
    const w=k.o;
    k.o=w.clone().multiply(k.m(X,0,Z,0,PI)).multiply(k.m(0,0,-5.8));
    const a=k.A.p.length,b=k.B.p.length;
    k.indoor=true;
    pill(k,.8,1.66,.36,.03,0,DOOR.y,2.9,'#f07f58',21);
    k.cy(.24,.24,.03,0,3.42,2.94,'#43b9cf',.55,24,PI/2);
    k.to(.25,.035,0,3.42,2.96,BRASS,0,0,0,TAU,26);
    k.fine(()=>wheel(k,2.7,2.94));
    k.indoor=false;
    k.o=w;
    for(const[q,i0]of[[k.A,a],[k.B,b]])for(let i=i0;i<q.p.length;i+=3)if(q.m[i]<.35)q.m[i]=.5
  },an(o){o.rotation.y=PI+1.52*(1-(1-P.open)*(1-P.open))}},
  // hanging plant
  moving(HANG,k=>{
    for(let i=0;i<3;i++)k.st([0,.02,0],[S(i*2.094)*.13,-.34,C(i*2.094)*.13],.006,LINEN,4);
    k.la([[0,-.52],[.07,-.51],[.13,-.42],[.14,-.34],[.115,-.34],[0,-.38]],0,0,0,'#e9dfc8',0,18,15);
    k.to(.138,.008,0,-.4,0,SEA,0,PI/2,0,TAU,18);
    greens(k,0,-.38,0,.36,3,20,1.1)
  },(o,t)=>{o.rotation.x=.035*S(t*.8);o.rotation.z=.03*S(t*.63+1)})
];

TYPES.pod={
  name:'Life pod',r:4.6,h:8.5,pow:14,air:14,one:1,
  txt:'Home. Fresh air, storage and a fabricator that turns what you find into buildings.',
  mk(k){shell(k);forSale(k);inside(k,()=>room(k))},
  dyn,
  // keeps swimmers from drifting through the hatch, which is a moving part
  plug:()=>new T.PlaneGeometry(1.1,2,1,1).applyMatrix4(new T.Matrix4().makeTranslation(0,DOOR.y,-3))
};

/* ---------- walking about: where you can stand, and what is in reach ---------- */
const BLOCKS=[[SA,1.02,1.5],[-SA,1.02,1.82],[2.42,.74,1.98],[-2.42,.75,2.05]],BODY=.2; // middle angle, half width, front edge
function free(x,z){
  const r=Math.hypot(x,z),a=Math.atan2(x,z);
  if(r>2.5-BODY||Math.abs(a)<1.1&&r>1.98-BODY)return false;
  return!BLOCKS.some(([m,w,d])=>Math.abs(x*C(m)-z*S(m))<w+BODY*.6&&x*S(m)+z*C(m)>d-BODY)
}
const spot=(m,x,y,z)=>[x*C(m)+z*S(m),y,-x*S(m)+z*C(m)];
// shapes the boat borrows
P.bits={rb,cap,tip,pot,greens,hollow,knob,maker,helmet,lamplight};
Object.assign(P,{FLOOR,free,spots:{
  bed:spot(SA,0,2.25,1.9),
  sink:spot(-SA,.62,2.6,2.2),
  food:spot(-SA,-.72,2.6,2.1),
  bench:spot(2.42,0,2.95,2.2),
  plate:spot(2.42,0,2.695,2.34), // of the workbench (js/game/making.js)
  hatch:[0,2.95,-2.8],
  crate:spot(-2.42,-.2,2.4,2.25)
}});
return P
})();
