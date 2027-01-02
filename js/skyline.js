/* The big buildings of a base: round and long towers you stack floor by floor, the elevator, and the grand dome.
   Only shapes and sizes are here. Where they go, who can walk where and how the elevator runs is in js/game/skyline.js.
   A floor is one base piece (PIECES with `sky`) on the usual 5 by 5 squares, one storey high, so rooms and corridors join it.
   Its outline is a circle of radius R pulled apart by `a` to both sides along x: a circle for a: 0, a long round shape otherwise.
   The grand dome is three pieces one above the other: `grand`, and the balconies `grand1` and `grand2`, which come with it. */
const SKYKIT=(()=>{
const T=THREE,PI=Math.PI,TAU=PI*2,S=Math.sin,C=Math.cos;
const{Kit,hash,C:{GRY,STL,DRK,PET,COR,TEA,AMB,RED}}=MODELS,{ITEMS,PIECES,wall,leaf}=ROOMS;
const PEARL='#dfe6e5',SILVER='#b4c0c3',WARM='#ffd9a0',GLOW='#fff0d4',ICE='#a8f4ff',OAK='#b98350',STONE='#d3cec0',PLAZA='#b9b4a6',CEIL='#eceae3';
const{INK,AQUA,PEARL:TRIM}=SHELL;
const LV=3.6,DOOR=1.2,       // a storey, and half the width of the flat bit of wall round a door
  LIFT=1.15,                 // how wide the glass tube of an elevator is
  VOID=8.1,                  // the open middle of the grand dome, seen from its balconies
  CAP=9.1;                   // how tall the glass is above the second balcony's floor

/* sky: {R, a: the outline, lift: [x,z] where the elevator stands and which way its door looks, in: the open middle, top: how much water it needs above} */
PIECES.round={n:'Round tower',w:3,d:3,sky:{R:7.35,a:0,lift:[0,0,0]}};
PIECES.long={n:'Long tower',w:4,d:3,sky:{R:7.35,a:2.5,lift:[-2.5,0,1]}};
PIECES.grand={n:'Grand dome',w:5,d:5,sky:{R:12.35,a:0,cut:1,grand:0,lift:[0,-5,2]}};
PIECES.grand1={n:'Grand dome',w:5,d:5,part:1,sky:{R:12.35,a:0,cut:1,grand:1,in:VOID,lift:[0,-5,2]}};
PIECES.grand2={n:'Grand dome',w:5,d:5,part:1,sky:{R:12.35,a:0,cut:1,grand:2,in:VOID,lift:[0,-5,2],shut:1}};

/* A tower that is not simply round (js/spires.js) has `rad`: how far out its glass is, by angle and by floor (and `X`, how far out the
   doors at its long ends are, when that is not R). `rho` bends that out to
   the full radius wherever there is a door, so every doorway still meets the next piece. `at` are the angles of the doors */
const rho=(s,n,at)=>s.solo?t=>s.rad(t,n):t=>{
  let r=s.rad(t,n);
  for(const d of at){const q=Math.abs(((t-d)%TAU+TAU+PI)%TAU-PI),k=Math.min(1,Math.max(0,(.62-q)/.42));r+=((s.X&&Math.abs(S(d))>.5?s.X:s.R)-r)*k*k*(3-2*k)}
  return r
};
function bent(s,cuts,n){
  const f=s.rho,T=Array.from({length:n+1},(_,i)=>i/n*TAU),L=[];
  for(const c of cuts)for(const q of[-1,1])T.push((c.d*PI/2+q*Math.asin(DOOR/(c.d%2&&s.X||s.R))+TAU)%TAU);
  T.sort((a,b)=>a-b);
  let l=0,o=null;
  for(const t of T.filter((t,i)=>!i||t-T[i-1]>1e-4)){
    const e=.01,p=t=>[S(t)*f(t),C(t)*f(t)],[x,z]=p(t),[a,b]=p(t-e),[c,d]=p(t+e),w=Math.hypot(c-a,d-b);
    if(o)l+=Math.hypot(x-o[0],z-o[1]);
    L.push([x,z,-(d-b)/w,(c-a)/w,l]);
    o=[x,z]
  }
  return L
}
/* ---- outlines. Points run round the shape: x, z, the way they face, and how far along they are ---- */
function outline(s,cuts=[],n=64){
  if(s.rho)return bent(s,cuts,n);
  const L=[],per=TAU*s.R+4*s.a,arc=(x0,t0,l0)=>{for(let i=0;i<=n/2;i++){const t=t0+i/(n/2)*PI;L.push([x0+S(t)*s.R,C(t)*s.R,S(t),C(t),l0+(t-t0)*s.R])}};
  arc(s.a,0,0);
  if(s.a)arc(-s.a,PI,PI*s.R+2*s.a);else{L.pop();arc(0,PI,PI*s.R)}
  if(s.a)L.push([s.a,s.R,0,1,per]);
  // a corner exactly where each doorway begins and ends
  for(const c of cuts)for(const q of[-DOOR,DOOR]){
    const v=c.at+q,A=Math.abs(v)-s.a;
    let x,z,nx,nz,l;
    if(c.d%2==0){ // the long sides, z
      const e=c.d?-1:1;
      if(A<=0||!s.a&&false){x=v;z=e*s.R;nx=0;nz=e}
      else{x=v;z=e*Math.sqrt(s.R*s.R-A*A);nx=Math.sign(v)*A/s.R;nz=z/s.R}
    }else{const e=c.d==1?1:-1;z=v;nz=v/s.R;nx=e*Math.sqrt(1-nz*nz);x=e*s.a+nx*s.R}
    const t=(Math.atan2(nx,nz)+TAU)%TAU;
    l=nx>0||nx==0&&nz>0&&x>=s.a?t*s.R:nx==0&&nz<0?PI*s.R+(s.a-x):nx==0?per-(s.a-x):PI*s.R+2*s.a+(t-PI)*s.R;
    if(l<0)l+=per;
    L.push([x,z,nx,nz,l])
  }
  L.sort((a,b)=>a[4]-b[4]);
  return L.filter((p,i)=>!i||p[4]-L[i-1][4]>1e-4)
}
// is this bit of the outline a doorway? w: half as wide as that is. BESIDE it a fin would stand inside the corridor
const BESIDE=1.5,inCut=(cuts,x,z,w=DOOR)=>cuts.some(c=>(c.d==0?z>0:c.d==2?z<0:c.d==1?x>0:x<0)&&Math.abs((c.d%2?z:x)-c.at)<w-.001&&(c.d%2?Math.abs(x)>Math.abs(z)||true:true)&&far(c,x,z));
const far=(c,x,z)=>(c.d%2?Math.abs(x):Math.abs(z))>Math.abs(c.d%2?z:x)*.8;
/* a profile pushed round an outline. P: [how far out from the outline, height] from bottom to top on the outside. Gentle bends are shaded round */
function band(L,P,cuts=[],o={}){
  const p=[],n=[],u=[],ix=[],m=P.length-1,N=[];
  for(let j=0;j<m;j++){const a=P[j+1][0]-P[j][0],b=P[j+1][1]-P[j][1],l=Math.hypot(a,b)||1;N.push([b/l,-a/l])}
  const at=(j,e)=>{const q=N[j],r=N[j+(e?1:-1)];if(!r||q[0]*r[0]+q[1]*r[1]<(o.round??.75))return q;const a=q[0]+r[0],b=q[1]+r[1],l=Math.hypot(a,b);return[a/l,b/l]};
  for(let i=0;i<L.length-1;i++){
    const A=L[i],B=L[i+1];
    if(cuts.length&&inCut(cuts,(A[0]+B[0])/2,(A[1]+B[1])/2))continue;
    for(let j=0;j<m;j++){
      const v=p.length/3;
      for(const[Q,e]of[[A,0],[B,0],[B,1],[A,1]]){
        const f=P[j+e],q=at(j,e);
        p.push(Q[0]+Q[2]*f[0],f[1],Q[1]+Q[3]*f[0]);
        n.push(Q[2]*q[0],q[1],Q[3]*q[0]);
        u.push(Q[4]/2,f[1])
      }
      ix.push(v,v+1,v+2,v,v+2,v+3)
    }
  }
  const g=new T.BufferGeometry;
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('normal',new T.Float32BufferAttribute(n,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(u,2));
  g.setIndex(ix);
  return g
}
// a flat plate in the shape of the outline, `out` wider, with round holes and an open middle
function sheet(s,out,h,holes=[],mid=0){
  const R=s.R+out,q=new T.Shape;
  if(s.rho)q.setFromPoints(bent(s,[],72).slice(0,-1).map(([x,z,a,b])=>new T.Vector2(x+a*out,-z-b*out)));
  else{
  q.absarc(s.a,0,R,-PI/2,PI/2,false);
  if(s.a)q.absarc(-s.a,0,R,PI/2,PI*1.5,false);else q.absarc(0,0,R,PI/2,PI*1.5,false)
  }
  for(const[x,z,r]of holes){const o=new T.Path;o.absarc(x,-z,r,0,TAU,true);q.holes.push(o)}
  if(mid){const o=new T.Path;o.absarc(0,0,mid,0,TAU,true);q.holes.push(o)}
  return new T.ExtrudeGeometry(q,{depth:h,bevelEnabled:false,curveSegments:s.R>9?22:14}).rotateX(-PI/2)
}
// a point on the outline, t from 0 to 1 all the way round
function round(s,t,out=0){
  if(s.rho){const a=t*TAU,r=s.rho((a%TAU+TAU)%TAU)+out;return[S(a)*r,C(a)*r,a]}
  const per=TAU*s.R+4*s.a;
  let l=((t%1+1)%1)*per;
  const H=PI*s.R;
  if(l<H){const a=l/s.R;return[s.a+S(a)*(s.R+out),C(a)*(s.R+out),a]}
  l-=H;
  if(l<2*s.a)return[s.a-l,-(s.R+out),PI];
  l-=2*s.a;
  if(l<H){const a=PI+l/s.R;return[-s.a+S(a)*(s.R+out),C(a)*(s.R+out),a]}
  l-=H;
  return[-s.a+l,s.R+out,0]
}

// a bent rod with no more triangles than it needs: these buildings have hundreds
const rod=(k,P,r,c,seg=10,n=6,g=0)=>k.add(new T.TubeGeometry(new T.CatmullRomCurve3(P.map(p=>new T.Vector3(...p)),false,'centripetal'),seg,r,n),c,g);

/* ---- the elevator: a glass tube through every floor, with a doorway on each. The cab is an item (ITEMS.lift) ---- */
function shaft(k,x,z,d,top){
  k.at(x,0,z,d*PI/2,()=>{
    const a=.72,R=LIFT,D=2.25,h=top?3.02:LV;
    k.gl(new T.CylinderGeometry(R,R,D,30,1,true,a,TAU-a*2),k.m(0,D/2,0));
    k.gl(new T.CylinderGeometry(R,R,h-D,36,1,true),k.m(0,(D+h)/2,0));
    k.to(R,.06,0,D,0,PEARL,0,PI/2,0,TAU,28);
    k.to(R+.02,.03,0,D+.09,0,GLOW,.95,PI/2,0,TAU,28);
    k.to(R+.02,.05,0,.03,0,SILVER,0,PI/2,0,TAU,28);
    for(const s of[-1,1]){
      k.cy(.06,.06,D,S(s*a)*R,D/2,C(a)*R,PEARL,0,14);
      k.bx(.025,D-.3,.025,S(s*a)*(R+.07),D/2,C(a)*(R+.07),TEA,1)
    }
    for(let i=0;i<3;i++){const b=PI*.6+i*PI*.4;k.cy(.035,.035,h,S(b)*R,h/2,C(b)*R,SILVER,0,10)}
    if(top){k.la([[R+.14,2.94],[R+.14,3.02],[R-.2,3.12],[0,3.14]],0,0,0,PEARL,0,40,0);k.to(R+.1,.03,0,2.95,0,TEA,1,PI/2,0,TAU,28)}
    // which floor this is, by the door
    // a steel frame round dark glass, clamped to the post, like the menus
    k.at(S(a)*R,0,C(a)*R,a*.6,()=>{
      for(const y of[1.12,1.44])k.rb(.17,.06,.2,.02,0,y,.05,SILVER,0,0,2);
      k.rb(.27,.5,.05,.035,0,1.28,.15,SILVER,0,0,2);
      k.rb(.22,.45,.03,.025,0,1.28,.168,'#0f3644',0,0,21);
      k.bx(.15,.075,.008,0,1.43,.184,TEA,.9);
      k.bx(.17,.008,.008,0,1.365,.184,AMB,.8);
      // up and down
      for(const q of[1,-1]){
        k.cy(.05,.05,.014,0,1.225+q*.068,.184,SILVER,0,20,PI/2);
        k.cy(.041,.041,.018,0,1.225+q*.068,.185,'#17505f',.25,20,PI/2);
        k.add(new T.CircleGeometry(.024,3),AMB,1,k.m(0,1.225+q*.068-.002*q,.1955,0,0,q*PI/2))
      }
    })
  })
}
const cab=k=>{
  const R=LIFT-.1;
  k.cy(R,R,.05,0,.03,0,'#46606a',0,40);
  k.to(R-.02,.03,0,.07,0,TEA,1,PI/2,0,TAU,40);
  k.cy(R-.22,R-.22,.012,0,.062,0,OAK,0,36);
  k.la([[0,2.16],[R-.05,2.16],[R,2.2],[R,2.26],[.5,2.32],[0,2.32]],0,0,0,PEARL,0,40);
  k.cy(.6,.6,.02,0,2.15,0,GLOW,.95,30);
  for(let i=0;i<2;i++){const b=PI*.75+i*PI*.5;k.cy(.025,.025,2.1,S(b)*(R-.04),1.1,C(b)*(R-.04),SILVER,0,10)}
  const P=[];
  // the hand rail runs from one side of the door all the way round to the other
  for(let i=0;i<=24;i++){const b=.86+i/24*(TAU-1.72);P.push([S(b)*(R-.09),1,C(b)*(R-.09)])}
  rod(k,P,.028,SILVER,60,8);
  for(const q of[P[0],P[24]])k.sp(.04,...q,SILVER,0,1,1,1,10);
  for(let i=1;i<24;i+=5.5){const b=.86+i/24*(TAU-1.72);k.cy(.016,.016,1,S(b)*(R-.09),.5,C(b)*(R-.09),SILVER,0,8)}
};
// `lift` is one you build yourself. `lift0` comes with a tower or the dome and stays with it
ITEMS.lift={n:'Elevator',w:2.4,d:2.4,h:2.4,snap:1,lift:1,mk:cab};
ITEMS.lift0={n:'Elevator',w:2.4,d:2.4,h:2.4,snap:1,lift:1,fixed:1,mk:cab};

/* ---- a building in its own space: x is the long way. Gives the doorways and elevator of a piece in that space ---- */
function plan(sp){
  const s=PIECES[sp.t].sky,odd=sp.r%2,L=[];
  for(const c of sp.cells)c.e.forEach((e,d)=>{
    if(e=='open'||e=='tube')return;
    const w=[c.x*5,c.z*5],q=odd?[-w[1],w[0]]:w,D=odd?(d+3)%4:d; // back into its own space
    L.push({d:D,at:D%2?q[1]:q[0],x:q[0],z:q[1],e})
  });
  const c=sp.cells.find(c=>c.hu.t=='lift'||c.hd.t=='lift');
  let lift=null;
  if(c){const h=c.hu.t=='lift'?c.hu:c.hd,w=[c.x*5,c.z*5],q=odd?[-w[1],w[0]]:w;lift={x:q[0],z:q[1],d:h.d-(odd?1:0),up:c.hu.t=='lift',dn:c.hd.t=='lift'}}
  const st=sp.cells.flatMap(c=>[c.hu,c.hd].map((h,n)=>h&&h.t!='lift'&&{n,h,x:odd?-c.z*5:c.x*5,z:odd?c.x*5:c.z*5,odd})).filter(Boolean);
  return{s,L,lift,st,cuts:L.filter(q=>/door|hatch|solid/.test(q.e)),top:!sp.cells.every(c=>c.top),legs:Math.max(0,...sp.cells.map(c=>c.legs===true?8:c.legs||0))}
}
const hole=(q,n)=>q.h.t=='stairs'?[q.x,q.z,1.36]:null;
// doors, hatches and solid walls stand in a short flat frame that comes out to meet the next piece
function doors(k,p,seed){
  for(const q of p.cuts)k.at(q.x,0,q.z,q.d*PI/2,()=>{
    k.indoor=true;
    wall(k,q.e,DOOR*2+.02,0,seed+q.d);
    k.indoor=false;
    // the two cheeks and the lintel that join the flat frame to the round wall
    // at an open doorway they stay behind the wall's face, and the lines of light begin above the corridor: they would come out inside it
    const way=q.e=='door',d=way?.5:.62,h=way?.8:2.9;
    for(const s of[-1,1])k.rb(.16,3.86,d,.06,s*(DOOR+.02),1.65,1.91+d/2,PEARL,0,0,0);
    k.rb(DOOR*2+.2,.2,.66,.06,0,3.42,2.24,PEARL,0,0,0);
    k.bx(DOOR*2-.1,.05,.03,0,3.3,2.58,GLOW,.95);
    for(const s of[-1,1])k.bx(.03,h,.03,s*(DOOR+.02),3.05-h/2,2.55,TEA,1)
  })
}

/* ---- the inside every round building shares: a floor and ceiling that know how far the wall is, a dark skirting and light lines ----
   s: the outline's sizes, L: its points, cuts: the doorways. up, dn: round holes in the ceiling and floor. o: {c, kd: the floor's
   color and kind, mid: how wide the open middle is, sky: 1 where you see water above, ceil: false for none, trim: false for no ring} */
const near=(g,d,sky=0)=>{
  // the surface effect reads this: 600 and up means a round room, plus the distance to the skirting (graphics.js, SHELLFX)
  const u=g.attributes.uv;
  for(let i=0;i<u.count;i++)u.setXY(i,600+Math.max(0,typeof d=='function'?d(i):d),sky);
  return g
};
function dry(k,s,L,cuts,up=[],dn=[],o={}){
  const IN=.22,sky=o.sky||0;
  // the outer ring stops short of stairs and elevators
  const wide=H=>H.reduce((w,[x,z,r])=>Math.min(w,s.R-Math.hypot(Math.max(0,Math.abs(x)-s.a),z)-r-.06),1.7);
  // corners come four at a time: two on the near side of a strip, two on the far side
  const flat=(P,y,H,h,c,g,kd,at)=>{
    // the ring has a small lip that goes on under the sheet: the two have different corners, and thin cracks showed between them
    const w=wide(H),e=P>0?[[-.12,y],[-w,y],[-w-.07,y-.004]]:[[-w-.07,y+.004],[-w,y],[-.12,y]];
    k.add(near(sheet(s,-w,h,H,o.mid),w-IN,sky),c,g,k.m(0,at,0),kd);
    k.add(near(band(L,e),i=>-e[Math.floor(i%8/4)+(i%4<2?0:1)][0]-IN,sky),c,g,null,kd)
  };
  flat(1,0,dn,.06,o.c||OAK,0,o.kd||16,-.06);
  // a pearl sill under the glass, the dark skirting, and a hair of light between them
  k.add(band(L,o.sill||[[-.12,.4],[-.21,.38],[-.22,.35],[-.22,.2]],cuts),TRIM,0,null,15);
  k.add(band(L,[[-.22,.2],[-.245,.17],[-.245,0]],cuts),INK,0,null,15);
  k.add(band(L,[[-.232,.216],[-.232,.198]],cuts),AQUA,.95,null,5);
  if(o.ceil===false)return;
  flat(-1,2.98,up,.04,CEIL,.12,15,2.98);
  k.add(band(L,[[-.95,2.98],[-.95,2.93],[-.8,2.93],[-.8,2.98]]),GLOW,.95,null,5);
  // a raised ring round the ceiling, only drawn from close by
  if(o.trim!==false&&wide(up)>=1.7)k.fine(()=>{
    k.add(band(L,[[-2.9,2.98],[-2.88,2.93],[-1.92,2.93],[-1.9,2.98]],[],{round:1}),TRIM,0,null,15);
    k.add(band(L,[[-2.96,2.975],[-2.9,2.975]]),WARM,.95,null,5)
  })
}
// a slim column with a dark foot and a ring of light. The ring is flat: a round one costs four times as much
function post(k,x,z){
  (k.posts=k.posts||[]).push([x,z]); // nobody walks through them (SKY.stand)
  k.cy(.1,.1,2.98,x,1.49,z,TRIM,0,14,0,0,0);
  k.cy(.15,.16,.16,x,.08,z,INK,0,16);
  k.cy(.152,.152,.014,x,.172,z,AQUA,.95,16);
  k.cy(.112,.112,.03,x,2.4,z,GLOW,.95,14)
}

/* ---- one floor of a tower ---- */
function tower(k,sp){
  const p=plan(sp),{cuts,top,lift}=p,X=STYLE[sp.t]||{},own=sp.t=='long'||X.pale,
    s=p.s.rad?{...p.s,rho:rho(p.s,sp.n||0,cuts.map(c=>c.d*PI/2))}:p.s,L=outline(s,cuts,X.sides||(s.a?56:64));
  const up=[],dn=[];
  if(lift){if(lift.up)up.push([lift.x,lift.z,LIFT+.05]);if(lift.dn)dn.push([lift.x,lift.z,LIFT+.05])}
  for(const q of p.st){const o=hole(q);if(o)(q.n?dn:up).push(o)}
  k.at(0,0,0,sp.r%2*PI/2,()=>{
    // floor and ceiling
    k.indoor=true;
    dry(k,s,L,cuts,up,dn);
    if(lift){
      shaft(k,lift.x,lift.z,lift.d,!lift.up);
      // a round of paler wood and a light where you step out
      k.add(new T.RingGeometry(LIFT+.08,LIFT+.75,48).rotateX(-PI/2),'#e2cda6',0,k.m(lift.x,.006,lift.z),16);
      k.add(new T.RingGeometry(LIFT+.75,LIFT+.79,48).rotateX(-PI/2),TEA,.9,k.m(lift.x,.008,lift.z),5)
    }
    // slim columns just inside the glass carry the floor above
    const n=X.posts||(own?10:8);
    // but never in the way of a door
    const way=(x,z)=>cuts.some(c=>Math.abs((c.d%2?z:x)-c.at)<1.45&&(c.d%2?x:z)*(c.d==0||c.d==1?1:-1)>0);
    if(sp.plan)HOMEKIT.walls(k,sp.plan,s,sp.glass);
    if(sp.glass=='frost')HOMEKIT.frost(k,L,cuts);
    const solid=sp.glass=='port'||sp.glass=='tall';
    const N=own?18:12,tall=sp.glass=='tall',seams=[];
    if(solid){
      // where the bars outside are, for the windows to keep clear of. A round tower's diagonals leave room for a porthole at every half step
      const bars=X.bars?X.bars(sp):X.frame?[]:Array.from({length:own?N:N*2},(_,i)=>(i+.5)/(own?N:N*2));
      seams.push(...HOMEKIT.portholes(k,L,cuts,tall,bars.map(t=>round(s,t,.2)),X.one))
    }
    // on a floor with solid walls the columns stand behind the wall between two windows
    const used=new Set;
    for(let i=0;i<n;i++){
      let[x,z]=round(s,(i+.5)/n,-.75);
      if(solid){
        const far=([a,b])=>Math.hypot(a-x,b-z),q=seams.filter(q=>!used.has(q)).sort((a,b)=>far(a)-far(b))[0];
        if(!q)break;
        used.add(q);
        const p=L.reduce((a,b)=>Math.hypot(b[0]-q[0],b[1]-q[1])<Math.hypot(a[0]-q[0],a[1]-q[1])?b:a);
        x=q[0]-p[2]*.75;
        z=q[1]-p[3]*.75
      }
      if(!way(x,z))post(k,x,z)
    }
    k.indoor=false;
    // the hull: a soft white rim you can see from afar, then glass all the way round
    k.add(band(L,[[-.6,-.08],[-.6,-.5],[-.25,-.5],[.1,-.44],[.32,-.26],[.38,-.04],[.32,.18],[.12,.36],[-.12,.42]],cuts),PEARL,0,null,0);
    k.add(band(L,[[-.12,2.94],[.02,2.96],[.12,3.02],[.12,3.12]],cuts),SILVER,0,null,0);
    k.add(band(L,[[.1,3.04],[.17,3.04],[.17,3.1],[.1,3.1]],cuts),X.line||(own?AMB:ICE),1,null,5);
    k.gl(band(L,[[-.02,.4],[-.02,2.95]],cuts));
    // the frame outside: crossing diagonals on a round tower, tall fins on a long one
    if(X.frame)X.frame(k,s,cuts,sp);
    else for(let i=0;i<N;i++){
      if(own){
        const[x,z,a]=round(s,(i+.5)/N,.2);
        if(!inCut(cuts,x,z,BESIDE))k.bx(.1,3.62,.42,x,1.5,z,PEARL,0,a,0,0,0)
      }else if(tall)for(const h of[.25,.75]){ // tall windows need straight bars
        const[x,z]=round(s,(i+h)/N,.16);
        if(!inCut(cuts,x,z))k.cy(.085,.085,3.1,x,1.67,z,PEARL,0,8)
      }else for(const e of[-1,1]){
        const P=[];
        for(let j=0;j<=5;j++){const t=((i+sp.l%2*.5)/N+e*(j/5)*.5/N),y=.3+j/5*2.75,[x,z]=round(s,t,.16);P.push([x,y,z])}
        if(!P.some(q=>inCut(cuts.map(c=>c),q[0],q[2])))rod(k,P,.085,PEARL,6,6)
      }
    }
    if(!solid)k.fine(()=>{
      const M=X.sides?Math.round(X.sides/2):own?36:32;
      for(let i=0;i<M;i++){const[x,z,a]=round(s,(i+.5)/M,-.02);if(!inCut(cuts,x,z))k.bx(.025,2.55,.05,x,1.68,z,SILVER,0,a)}
    });
    if(top&&!sp.over)(X.roof||(own?roofLong:roofRound))(k,s,L,sp);
    // a lid closes the crack under the next floor. If that has another shape it is a white ledge, or a garden terrace where there is room for one
    else if(sp.over)sp.over.flush||sp.over.ledge?k.add(sheet(s,.05,.06,up),PEARL,0,k.m(0,3.1,0)):terrace(k,s,L,sp.over,up,X.line||(own?AMB:ICE));
    // closed underneath, also where a slimmer foot carries it: you could look up into the room
    if(sp.under||p.legs&&s.rho)k.add(sheet(s,-.3,.05,dn),PEARL,0,k.m(0,-.47,0));
    if(p.legs)foot(k,s.rho?{R:X.foot||5,a:0}:s,s.rho?outline({R:X.foot||5,a:0}):L,p.legs);
    doors(k,p,sp.i*3+sp.k*5+sp.l)
  })
}
/* a garden on a roof that has another tower standing on part of it. `o` is that tower's outline, seen from here: {x, z, R, a, turn} */
const beyond=(o,x,z)=>{const u=x-o.x,v=z-o.z,[a,b]=o.turn?[Math.abs(v),u]:[Math.abs(u),v];return Math.hypot(Math.max(0,a-o.a),b)-o.R};
function terrace(k,s,L,o,up,line){
  const free=(x,z,m)=>!o||beyond(o,x,z)>m,per=TAU*s.R+4*s.a,n=Math.round(per/.72);
  k.add(band(L,[[.12,3.1],[.42,3.2],[.5,3.38],[.42,3.62],[.3,3.8],[.12,3.83],[.05,3.4]]),PEARL,0,null,0);
  k.add(band(L,[[.45,3.22],[.53,3.35]]),line,1,null,5);
  k.add(sheet(s,.1,.1,up),'#9a8468',0,k.m(0,3.3,0),16);
  // beds all round the edge, a bench here and there, and low lights in the floor
  for(let i=0;i<n;i++){
    const t=(i+.5)/n,[x,z,a]=round(s,t,-.72);
    if(!free(x,z,.9))continue;
    const sit=i%9==4;
    if(sit)k.bx(.72,.07,.44,x,3.78,z,OAK,0,a,0,0,29);
    if(sit)k.bx(.74,.34,.36,x,3.58,z,SILVER,0,a);
    else{
      trough(k,s,i/n,(i+1)/n,-1.17,-.27);
      PLANTING.bed(k,i,(u,v)=>round(s,t+u*.9/n,-1.03+v*.66),3.8,.86)
    }
    if(i%3==1){const[X,Z]=round(s,t,-1.55);if(free(X,Z,.5))k.cy(.07,.07,.02,X,3.41,Z,GLOW,1,12)}
  }
}
// one stretch of a planted bed, cut to the curve so that it runs on into the next. From t to e round the outline, between two distances from it
function trough(k,s,t,e,r0,r1){
  const p=[],ix=[],q=[],iq=[],at=(u,r,y,L)=>{const[x,z]=round(s,u,r);L.push(x,y,z)};
  for(const u of[t,e]){
    for(const[r,y]of[[r1,3.4],[r1,3.84],[r1-.06,3.84],[r1-.06,3.78],[r0+.06,3.78],[r0+.06,3.84],[r0,3.84],[r0,3.4]])at(u,r,y,p);
    at(u,r1-.05,3.8,q);
    at(u,(r0+r1)/2,3.86,q);
    at(u,r0+.05,3.8,q)
  }
  for(let i=0;i<7;i++)if(i!=3)ix.push(i,i+8,i+1,i+1,i+8,i+9);
  ix.push(0,1,7,1,6,7,8,15,9,9,15,14); // the two ends
  for(let i=0;i<2;i++)iq.push(i,i+3,i+1,i+1,i+3,i+4);
  for(const[P,I,c,d]of[[p,ix,'#a9b4b6',0],[q,iq,'#4a3428',20]]){
    const g=new T.BufferGeometry;
    g.setAttribute('position',new T.Float32BufferAttribute(P,3));
    g.setIndex(I);
    const f=g.toNonIndexed();
    f.computeVertexNormals();
    k.add(f,c,0,null,d)
  }
}
/* the underside: a smooth bowl that settles into the sand, on legs where the ground falls away */
function foot(k,s,L,len){
  k.add(band(L,[[-s.R+1,-1.7],[-3.4,-1.62],[-2,-1.35],[-1,-.95],[-.35,-.5]]),PET,0,null,0);
  k.add(band(L,[[-1.02,-1],[-.94,-.93]]),TEA,1,null,5);
  const n=s.R>9?10:6;
  for(let i=0;i<n;i++){
    const[x,z]=round(s,i/n+.04,-2.4),[X,Z]=round(s,i/n+.04,-1.5);
    k.st([x,-1.2,z],[X,-len,Z],.24,PEARL,16);
    k.cy(.36,.44,.3,x,-1.45,z,SILVER,0,18)
  }
}
/* the roof of a round tower: a low shell that sweeps up to a glass eye and a mast */
function roofRound(k,s,L,sp){
  k.add(band(L,[[.12,3.1],[.42,3.22],[.5,3.42],[.4,3.62],[0,3.8],[-1.2,4.1],[-2.6,4.42],[-3.7,4.78],[-4.4,5.2],[-4.55,5.3]]),PEARL,0,null,0);
  k.add(band(L,[[.44,3.24],[.53,3.38]]),ICE,1,null,5);
  const R=s.R-4.5;
  k.to(R,.13,0,5.3,0,SILVER,0,PI/2,0,TAU,56);
  k.to(R-.12,.05,0,5.36,0,GLOW,1,PI/2,0,TAU,56);
  k.cy(R,R,.05,0,5.22,0,WARM,.55,48);
  k.gl(new T.SphereGeometry(R,36,10,0,TAU,0,PI/2),k.m(0,5.3,0,0,0,0,1,.62,1));
  // fins that run up the shell and meet at the mast
  for(let i=0;i<6;i++){
    const a=(i+.5)/6*TAU,P=[[s.R+.35,3.5],[s.R-1.2,4.22],[s.R-3.2,4.85],[R,5.5],[R*.62,6.75],[.16,7.9]];
    rod(k,P.map(([r,y])=>[S(a)*r,y,C(a)*r]),.11,PEARL,18,8)
  }
  const h=1.6+Math.min(5,sp.l)*.7;
  k.la([[0,7.6],[.24,7.7],[.3,7.95],[.16,8.3],[.06,8.4+h],[0,8.42+h]],0,0,0,PEARL,0,20,0);
  k.to(.2,.03,0,8.35,0,TEA,1,PI/2,0,TAU,20);
  k.beacon(0,8.4+h,0,RED,3.6,.9)
}
/* the roof of a long tower: a garden terrace under a raised ring */
function roofLong(k,s,L,sp){
  k.add(band(L,[[.12,3.1],[.42,3.2],[.5,3.4],[.42,3.72],[.3,3.95],[.12,3.98],[.05,3.62]]),PEARL,0,null,0);
  k.add(band(L,[[.45,3.22],[.53,3.36]]),AMB,1,null,5);
  k.add(sheet(s,.1,.1),STONE,0,k.m(0,3.54,0),18);
  const q={R:s.R-3.4,a:s.a};
  k.add(band(outline(q),[[0,3.6],[.05,3.9],[-.1,4.35],[-.5,4.62],[-1.5,4.85],[-q.R+.2,5]]),PEARL,0,null,0);
  k.add(band(outline(q),[[.03,3.72],[.08,3.8]]),AMB,1,null,5);
  // beds of soft coral round the edge
  const B=outline({R:s.R-.75,a:s.a});
  k.add(band(B,[[.55,3.62],[.55,3.86],[-.55,3.86],[-.55,3.62]]),SILVER,0,null,0);
  const n=Math.round((TAU*s.R+4*s.a)/.74);
  for(let i=0;i<n;i++)if(i%8!=5)PLANTING.bed(k,i,(u,v)=>round(s,(i+.5+u*.9)/n,-1.1+v*.7),3.86,.8);
  // two arches hold a ring of light over the terrace
  for(const e of[-1,1]){
    const P=[];
    for(let i=0;i<=14;i++){const t=i/14*PI;P.push([e*s.a*1.25,3.6+S(t)*3.1,-C(t)*(s.R-.4)])}
    rod(k,P,.14,PEARL,26,8);
    k.lamp(e*s.a*1.25,6.9,0,AMB,2.6)
  }
  k.st([-s.a*1.25,6.7,0],[s.a*1.25,6.7,0],.09,PEARL,14);
  k.vent(q.a+.4,4.95,0,.8,.4)
}

/* ---- the grand dome ---- */
const curve=t=>[S(t),C(t)]; // from the top (0) to the side (a quarter turn)
function grand(k,sp){
  const p=plan(sp),{s,cuts,lift}=p,n=s.grand,L=outline(s,cuts,96),R=s.R,RIBS=16;
  k.indoor=true;
  if(!n){
    // oak where the market stands, pale stone round the garden
    dry(k,s,L,cuts,[],[],{ceil:false,mid:8.5,sky:1});
    k.add(near(sheet({R:8.5,a:0},0,.06),9,1),PLAZA,0,k.m(0,-.0585,0),15);
    // inlaid rings and rays, and the garden in the middle
    for(const[a,b,c,g,kd]of[[11.2,11.26,TEA,.9,5],[8.3,8.5,'#8a6a48',0,2],[8.24,8.3,WARM,.9,5],[5.15,5.2,WARM,.9,5]])k.add(new T.RingGeometry(a,b,96).rotateX(-PI/2),c,g,k.m(0,.006,0),kd);
    // thin brass rays run out from the garden
    for(let i=0;i<20;i++){const a=(i+.5)/20*TAU;k.bx(.035,.012,2.7,S(a)*6.75,.001,C(a)*6.75,'#8a6a48',0,a,0,0,2)}
    garden(k)
  }else{
    // a balcony all the way round, with a bridge to the elevator
    dry(k,s,L,cuts,[],[],{ceil:false,mid:VOID,sky:n==2?1:0});
    k.add(sheet(s,-.12,.2,[],VOID),PEARL,0,k.m(0,-.27,0),0);
    const E=outline({R:VOID,a:0},[],80),gate=[{d:2,at:0}];
    k.add(band(E,[[.02,.02],[-.22,-.02],[-.3,-.14],[-.22,-.3],[.02,-.36]],gate),PEARL,0,null,0);
    k.add(band(E,[[-.22,-.33],[-.1,-.37]],[]),WARM,.95,null,5);
    k.add(sheet({R:R-1.4,a:0},0,.03,[],VOID+1.2),CEIL,.12,k.m(0,-.3,0),15);
    k.add(band(outline({R:10.1,a:0},[],80),[[-.12,-.33],[.12,-.33]]),GLOW,.95,null,5);
    // glass railing
    k.gl(band(E,[[.12,.06],[.12,.98]],gate));
    k.add(band(E,[[.17,1],[.17,1.06],[.07,1.06],[.07,1],[.17,1]],gate),SILVER,0,null,0);
    k.at(0,0,0,0,()=>{
      const z0=-VOID-.1,z1=-5-LIFT+.12,l=z1-z0;
      k.bx(1.9,.2,l,0,-.12,(z0+z1)/2,PEARL,0,0,0,0,0);
      k.bx(1.86,.03,l,0,.0,(z0+z1)/2,OAK,0,0,0,0,16);
      for(const e of[-1,1]){
        k.gl(new T.BoxGeometry(.02,.92,l),k.m(e*.93,.52,(z0+z1)/2));
        k.bx(.07,.06,l+.2,e*.93,1.02,(z0+z1)/2,SILVER);
        k.bx(.03,.03,l,e*.95,-.02,(z0+z1)/2,TEA,1)
      }
    });
  }
  if(lift)shaft(k,lift.x,lift.z,lift.d,!lift.up);
  k.indoor=false;
  // the white rim at every floor
  const big=n?1:1.25;
  k.add(band(L,[[-.6,-.08],[-.6,-.5],[-.2,-.52],[.2*big,-.46],[.46*big,-.28],[.54*big,-.04],[.46*big,.2],[.2,.38],[-.12,.44]],cuts),PEARL,0,null,0);
  k.add(band(L,[[.44*big,.24],[.5*big,.15]].reverse(),cuts),ICE,1,null,5);
  const rib=(P,r)=>{
    for(let i=0;i<RIBS;i++){
      const a=(i+.5)/RIBS*TAU;
      rod(k,P.map(([q,y])=>[S(a)*q,y,C(a)*q]),r,PEARL,P.length>5?22:6,8)
    }
  };
  if(n<2){
    k.gl(band(L,[[-.02,.42],[-.02,LV-.45]],cuts));
    rib([[R+.3,-.3],[R+.22,1.2],[R+.22,2.4],[R+.3,3.5]],.16);
    k.fine(()=>{
      for(let i=0;i<RIBS*3;i++)if(i%3){const a=(i/3+.5)/RIBS*TAU,x=S(a)*(R-.01),z=C(a)*(R-.01);if(!inCut(cuts,x,z))k.bx(.04,3,.07,x,1.75,z,SILVER,0,a)}
    })
  }else{
    // the great glass bowl
    const at=(t,o=0)=>{const[a,b]=curve(t);return[a*(R+o),.3+b*(CAP+o)]};
    k.gl(new T.SphereGeometry(R-.02,96,24,0,TAU,.16,PI/2-.16),k.m(0,.3,0,0,0,0,1,CAP/R,1));
    rib(Array.from({length:10},(_,i)=>at(.16+(PI/2-.16)*(1-i/9),.16)),.15);
    for(const t of[1.18,.8,.46]){const[r,y]=at(t,.12);k.to(r,.09,0,y,0,PEARL,0,PI/2,0,TAU,96)}
    k.fine(()=>{
      for(let i=0;i<RIBS*2;i++)if(i%2){const a=(i/2+.5)/RIBS*TAU;rod(k,[1.55,1.2,.8,.46].map(t=>{const[r,y]=at(t);return[S(a)*r,y,C(a)*r]}),.03,SILVER,14,5)}
      for(const t of[1.38,1,.62]){const[r,y]=at(t);k.to(r,.028,0,y,0,SILVER,0,PI/2,0,TAU,72)}
    });
    // the crown: a white ring with a light in it, and petals that open upwards
    const[r,y]=at(.17);
    k.la([[r+.5,y-.25],[r+.62,y+.05],[r+.42,y+.36],[r,y+.45],[r-.4,y+.36],[r-.45,y]],0,0,0,PEARL,0,64,0);
    k.to(r+.6,.05,0,y+.08,0,ICE,1,PI/2,0,TAU,64);
    k.cy(r-.35,r-.35,.06,0,y+.2,0,GLOW,.95,48);
    // six fins sweep up to a tall mast with a ring of light round it
    for(let i=0;i<6;i++){
      const a=i/6*TAU,P=[[r+.5,y+.1],[r+.2,y+.9],[r*.55,y+2],[.22,y+3.6]];
      rod(k,P.map(([q,h])=>[S(a)*q,h,C(a)*q]),.1,PEARL,14,8)
    }
    k.la([[0,y+3.1],[.26,y+3.2],[.34,y+3.6],[.2,y+4.2],[.05,y+8.2],[0,y+8.3]],0,0,0,PEARL,0,20,0);
    k.to(1.15,.07,0,y+4.5,0,ICE,1,PI/2,0,TAU,48);
    for(let i=0;i<3;i++){const a=i/3*TAU;k.st([S(a)*.12,y+4.5,C(a)*.12],[S(a)*1.15,y+4.5,C(a)*1.15],.03,PEARL,6)}
    k.lamp(0,y+8.4,0,AMB,4)
  }
  if(p.legs)foot(k,s,L,p.legs);
  doors(k,p,sp.i*3+sp.k*5+sp.l)
}
/* the garden on the ground floor: a round bed with a pool on one side. The great tree is an item (ITEMS.bigtree) */
const GARDEN=[0,1.6,3.3],POND=[-6.1,3.4,1.5];
function garden(k){
  const[x,z,r]=GARDEN;
  k.la([[r+.12,0],[r+.16,.1],[r+.1,.42],[r-.05,.5],[r-.25,.46],[r-.28,.3]],x,0,z,PEARL,0,72,15);
  k.to(r+.15,.03,x,.16,z,TEA,1,PI/2,0,TAU,72);
  k.sp(r-.2,x,.3,z,'#4a3022',0,1,.16,1,40);
  // a wooden bench wraps half of it
  k.la([[r+.18,.36],[r+.18,.42],[r+.72,.42],[r+.72,.36]].reverse(),x,0,z,OAK,0,72,16);
  for(let i=0;i<14;i++){const a=i/14*TAU;k.bx(.06,.36,.4,x+S(a)*(r+.45),.18,z+C(a)*(r+.45),SILVER,0,a)}
}
/* green hanging over the edge of the balconies. Leaves, so the piece's own mesh keeps them simple */
ITEMS.vines={n:'Hanging plants',w:.1,d:.1,h:.1,flat:1,fixed:1,seen:1,mk(k){k.bx(.01,.01,.01,0,-.2,0,PEARL)},pl(k){
  const n=1;
    for(let i=0;i<26;i++){
      const a=(i+hash(i,n)*.6)/26*TAU;
      if(Math.abs(((a-PI+PI*3)%TAU)-PI)<.22)continue;
      const l=.8+hash(i,n+4)*1.7,x=S(a)*(VOID-.34),z=C(a)*(VOID-.34);
      k.pipe([[S(a)*(VOID-.1),.02,C(a)*(VOID-.1)],[x,-.15,z],[x+.05,-l*.6,z],[x,-l,z+.04]],.011,'#4f7f3c');
      for(let j=0;j<l*11;j++){const y=-.08-j/11;leaf(k,x,y,z,.1+hash(i,j)*.07,.042,a+PI+(j%3-1)*1.25+hash(j,i),.15,.55,['#5fa04a','#79b85a','#3f8a45'][(i+j)%3],4)}
    }
}};
/* the great tree. Its model is in js/greattree.js */
ITEMS.bigtree={n:'Great tree',w:6.6,d:6.6,h:9,round:1,fixed:1,seen:1,mk:k=>GREATTREE.mk(k),pl:k=>GREATTREE.pl(k),fit:g=>GREATTREE.fit(g)};

// what makes the towers in js/spires.js look like themselves: {frame, roof, line, pale, sides, posts, foot}
const STYLE={};
ROOMS.MORE={...ROOMS.MORE,round:tower,long:tower,grand,grand1:grand,grand2:grand};
return{LIFT,VOID,CAP,GARDEN,DOOR,STYLE,plan,doors,rho,outline,band,sheet,round,rod,inCut,BESIDE,terrace,tower,shaft,cab,dry,post}
})();
