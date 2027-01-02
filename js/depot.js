/* The two supply warehouses, the ore that lies in them, and the little drone that takes finds home. One global: DEPOTKIT.
   A warehouse is a room that comes furnished (`kit`, like the rooms in venues.js) with its own roof: a landing pad for the sea drones,
   so nothing stands beside a door. `depotS` is the small one, `depot` the big one. What fills the shelves is in js/game/depot.js (DEPOT). */
const DEPOTKIT=(()=>{
const T=THREE,PI=Math.PI,TAU=PI*2,S=Math.sin,C=Math.cos,{WHT,GRY,STL,DRK,COR,TEA,AMB}=MODELS.C;
const{PIECES,ITEMS}=ROOMS,HUL='#dbe3e2',PET='#8399a0',PEARL='#e3e8e6',INK='#1d3a48',AQUA='#7feee2',WARM='#ffdfa8',GLOSS=21,RUBBER=18;
const PAD=5.02,HIGH=5.3;             // how high the pad is above the floor, and the whole building
const CREWS={depotS:3,depot:6};      // how many mine drones each warehouse has room for (Tyler, Dec 28 2026)
const BAY=.75,ROWS=[.16,.94,1.72];   // a rack: how wide one bin is, and where the three shelves are
const GOODS={iron:['Iron','#c2552f'],sand:['Sand','#e3c67c'],copper:['Copper','#2a9f83'],food:['Seeds','#7fb04a'],goods:['Goods','#d9789a']};

/* ---------- the roof: a pad on a smooth stem, with four ribs that run down to the corners ---------- */
// e: how far the walls are from the middle
const BEND=.95; // how round the corners are in a new game. More would show the square inside
/* the outside of a square room with round corners: everything near a corner is cut finer and moved in onto a curve, more so the
   further out it is. The inside stays square, so shelves still stand in the corners. E: from the middle to the outside of the wall */
function bend(k,E){
  const c=E-BEND,IN=BEND-.3,near=(a,b)=>{
    const x=Math.max(Math.abs(a[0]),Math.abs(b[0]))-c,z=Math.max(Math.abs(a[2]),Math.abs(b[2]))-c;
    return x>.02&&z>.02&&Math.max(x,z)>IN+.02 // what is further in stays as it is
  };
  const to=(x,z)=>{
    const u=Math.abs(x)-c,v=Math.abs(z)-c;
    if(u<=0||v<=0)return[x,z];
    const q=Math.max(u,v),f=Math.max(0,Math.min(1,(q-IN)/.2)),m=1-f+f*q/Math.hypot(u,v);
    return[Math.sign(x)*(c+u*m),Math.sign(z)*(c+v*m)]
  };
  for(const b of[k.A,k.B]){
    const at=v=>b.p.slice(v*3,v*3+3),mid=new Map,WIDE={p:3,n:3,c:3,m:3,u:2};
    const half=(v,w)=>{
      const j=v<w?v+','+w:w+','+v;
      if(!mid.has(j)){
        mid.set(j,b.p.length/3);
        for(const n in WIDE)for(let i=0,s=WIDE[n];i<s;i++)b[n].push(n=='m'?b[n][v*s+i]:(b[n][v*s+i]+b[n][w*s+i])/2)
      }
      return mid.get(j)
    };
    // an edge is halved whenever it is long and near a corner, whichever triangle asks, so no gaps open
    const long=(v,w)=>{const p=at(v),q=at(w);return near(p,q)&&Math.hypot(p[0]-q[0],p[2]-q[2])>.38};
    const todo=[],done=[];
    // the two faces between the inside and the outside of a wall are never seen
    const lost=t=>[0,2].some(a=>t.every(v=>Math.abs(Math.abs(b.p[v*3+a])-E+.14)<.004&&Math.abs(b.n[v*3+a])>.99));
    for(let i=0;i<b.i.length;i+=3){
      const t=[b.i[i],b.i[i+1],b.i[i+2]];
      if(!lost(t))todo.push(t)
    }
    while(todo.length){
      const t=todo.pop(),L=[0,1,2].map(i=>long(t[i],t[(i+1)%3])),n=L.filter(Boolean).length;
      if(!n){done.push(...t);continue}
      const s=n==1?L.indexOf(true):n==2?(L.indexOf(false)+1)%3:0,[x,y,z]=[t[s],t[(s+1)%3],t[(s+2)%3]],xy=half(x,y);
      if(n==1)todo.push([x,xy,z],[xy,y,z]);
      else{
        const yz=half(y,z);
        if(n==2)todo.push([xy,y,yz],[x,xy,yz],[x,yz,z]);
        else{const zx=half(z,x);todo.push([x,xy,zx],[xy,y,yz],[zx,yz,z],[xy,yz,zx])}
      }
    }
    b.i=done;
    for(let v=0;v<b.p.length;v+=3){
      const x=b.p[v],z=b.p[v+2];
      if(Math.abs(x)<=c||Math.abs(z)<=c)continue;
      const e=.002,[X,Z]=to(x,z),[a1,a2]=to(x+e,z),[b1,b2]=to(x,z+e),xx=(a1-X)/e,xz=(a2-Z)/e,zx=(b1-X)/e,zz=(b2-Z)/e,n=b.n,
        nx=zz*n[v]-xz*n[v+2],nz=xx*n[v+2]-zx*n[v],ny=n[v+1]*(xx*zz-xz*zx),l=Math.hypot(nx,ny,nz)||1;
      b.p[v]=X;
      b.p[v+2]=Z;
      n[v]=nx/l;
      n[v+1]=ny/l;
      n[v+2]=nz/l
    }
  }
}
function outside(k,e){
  const R=3.6,far=e*1.145;
  // a soft edge all the way round the roof
  const q=.5,arc=[0,1,2,3].flatMap(n=>[0,1,2,3,4].map(i=>{const a=(n+i/4)*PI/2,c=e-BEND,s=[[1,1],[1,-1],[-1,-1],[-1,1]][n];return[s[0]*c+S(a)*BEND,s[1]*c+C(a)*BEND]})),
    edge=(ROOMS.soft?[[0,e],...arc,[0,e]]:[[0,e],[e-q,e],[e,e-q],[e,q-e],[e-q,-e],[q-e,-e],[-e,q-e],[-e,e-q],[q-e,e],[0,e]]).map(([x,z])=>[x,R+.1,z]);
  k.pipe(edge,.15,HUL);
  k.pipe(edge.map(([x,y,z])=>[x*1.012,R-.12,z*1.012]),.03,TEA,1);
  k.la([[1.25,R-.02],[1.2,R+.1],[.86,R+.3],[.74,R+.62],[.86,R+.92],[1.3,R+1.16],[1.86,R+1.27],[2,R+1.33],[2.02,R+1.4],[1.96,R+1.45],[1.8,R+1.45],[1.76,PAD-.02],[0,PAD-.02]],0,0,0,HUL,0,56);
  k.cy(1.76,1.76,.02,0,PAD-.01,0,'#4d646c',0,48);
  k.to(1.9,.045,0,PAD+.05,0,AMB,1,PI/2,0,TAU,64);
  k.to(.79,.03,0,R+.62,0,TEA,1,PI/2,0,TAU,48);
  for(let i=0;i<4;i++)k.at(0,0,0,PI/4+i*PI/2,()=>{
    const z=u=>1.95+(far-1.95)*u;
    k.pipe([[0,R-.05,far],[0,R+.5,z(.81)],[0,R+.98,z(.44)],[0,R+1.24,1.95]],.13,HUL);
    k.pipe([[0,R+.09,far],[0,R+.64,z(.8)],[0,R+1.12,z(.435)]],.025,COR);
    k.la([[.3,0],[.3,.06],[.2,.12],[.14,.2]],0,R,far-.08,PET,0,24);
    k.lamp(0,PAD+.12,1.92,AMB,1.3)
  });
  k.fine(()=>{
    // the round door in the middle, in six leaves, and marks to land by
    k.to(.95,.04,0,PAD+.005,0,STL,0,PI/2,0,TAU,48);
    k.cy(.93,.93,.02,0,PAD+.005,0,PET,0,40);
    for(let i=0;i<6;i++){const a=i/6*TAU;k.st([S(a)*.93,PAD+.017,C(a)*.93],[S(a+1.9)*.3,PAD+.017,C(a+1.9)*.3],.012,DRK,4)}
    for(let i=0;i<4;i++)k.at(0,0,0,i*PI/2,()=>k.bx(.12,.012,.5,0,PAD+.006,1.36,WHT));
    for(let i=0;i<12;i++){const a=(i+.5)/12*TAU;k.sp(.03,S(a)*1.99,PAD+.02,C(a)*1.99,STL,0,1,.6,1,8)}
  })
}

/* ---------- loose ore ----------
   heap: a pile for a bin, 1.08 by 1.26 wide and .86 high, all stones, open underneath.
   bundle: what a drone carries, stones in a net that hangs from a ring. y=0 is its underside */
const hash=MODELS.hash,tint=(c,v)=>new T.Color(c).offsetHSL(0,0,v).getStyle();
function stone(k,s,x,y,z,c,i,glow,fine){
  k.add(new T.IcosahedronGeometry(s,fine?1:0),tint(c,(hash(i,9)-.55)*.16),glow,k.m(x,y,z,hash(i,4)*6,hash(i,5)*6,hash(i,6)*6,1+hash(i,7)*.35,.8+hash(i,8)*.25,1),13)
}
function heap(k,c,glow=.12,soft=false){
  const W=1.08,D=1.26,nx=8,nz=10,top=(x,z)=>.84-Math.pow(Math.hypot(x*1.02,z*.92),1.7)*.95;
  const p=[],ix=[];
  for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){
    const x=(i/nx-.5)*W,z=(j/nz-.5)*D;
    p.push(x,top(x,z)-(soft?0:.07)+(hash(i,j)-.5)*(soft?.03:.07),z)
  }
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i,b=a+nx+1;ix.push(a,b,a+1,a+1,b,b+1)}
  const g=new T.BufferGeometry;
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setIndex(ix);
  g.computeVertexNormals();
  k.add(g,tint(c,soft?0:-.09),glow,k.m(0,0,0),13);
  // stones of every size, the big ones on top. Sand is a soft pile with a few lumps in it
  for(let i=0;i<(soft?12:54);i++){
    const u=(i+.5)/(soft?12:54),r=Math.sqrt(u),a=i*2.4,x=S(a)*r*.6*W/1.08,z=C(a)*r*.7,s=soft?.04+hash(i,3)*.05:.085+hash(i,3)*.085*(1.25-u*.5);
    if(Math.abs(x)>W/2-.05||Math.abs(z)>D/2-.05)continue;
    stone(k,s,x,top(x,z)-s*.15,z,c,i,glow,i%3==0)
  }
}
function bundle(k,c,glow=.12){
  const mid=.44,R=.41;
  k.sp(R*.93,0,mid,0,tint(c,-.1),glow,1,.92,1,12);
  for(let i=0;i<46;i++){
    const y=1-(i+.5)/46*2,r=Math.sqrt(1-y*y),a=i*2.4,s=.085+hash(i,3)*.06;
    stone(k,s,S(a)*r*R*.95,mid+y*R*.88,C(a)*r*R*.95,c,i,glow,i%2)
  }
  // the net: ropes that wind both ways round the stones and come together in a ring
  const P=[[.05,-.03],[.33,.06],[.52,.3],[.54,.54],[.4,.8],[.17,.98],[.05,1.08]];
  for(let i=0;i<9;i++)for(const w of[-1,1])k.pipe(P.map(([r,y],j)=>{const a=i/9*TAU+w*j*.22;return[S(a)*r,y,C(a)*r]}),.013,'#f3e7c8');
  k.to(.075,.02,0,1.12,0,'#cdd5d3',0,0,0,TAU,18);
  k.cy(.06,.06,.05,0,1.04,0,COR,0,12)
}

/* ---------- shelves with twelve bins ---------- */
// n: bins side by side, 4 on the long shelves and 2 on the short ones
const spotsOf=n=>ROWS.flatMap(y=>Array.from({length:n},(_,i)=>[(i-(n-1)/2)*BAY,y+.05,.02]));
const spots=spotsOf(4),few=spotsOf(2);
function rack(k,c,n=4){
  const W=BAY*n+.1;
  for(const s of[-1,1]){
    k.rb(.07,2.42,.86,.03,s*W/2,1.21,0,PEARL,0,0,GLOSS);
    k.bx(.012,2.2,.03,s*(W/2+.038),1.2,.3,AQUA,.95)
  }
  k.bx(W-.06,2.3,.02,0,1.2,-.412,'#8ea2a8',0,0,0,0,0);
  // a soft light under every shelf falls on what is below it
  for(const y of[ROWS[1],ROWS[2],2.42])k.bx(W-.16,.014,.05,0,y-.032,.3,WARM,.95);
  for(const y of[...ROWS,2.42]){
    k.rb(W,.05,.86,.02,0,y,0,PEARL,0,0,GLOSS);
    k.bx(W-.1,.02,.012,0,y,.434,y>2?WARM:c,y>2?.95:0)
  }
  k.bx(W,.12,.8,0,.07,0,INK);
  // the plate over the top, where js/game/depot.js writes what is in it
  k.rb(1.5,.34,.05,.05,0,2.64,.36,INK);
  k.bx(1.4,.014,.012,0,2.455,.386,c,.8);
  for(const s of[-1,1])k.st([s*.5,2.44,.34],[s*.5,2.5,.34],.02,STL,8);
  // the bins: open boxes, a little lower in front
  for(const[x,y,z]of n==4?spots:few){
    k.bx(.66,.03,.7,x,y,z,GRY,0,0,0,0,GLOSS);
    k.bx(.66,.3,.025,x,y+.15,z-.35,GRY,0,0,0,0,GLOSS);
    for(const s of[-1,1])k.bx(.025,.3,.7,x+s*.33,y+.15,z,GRY,0,0,0,0,GLOSS);
    k.bx(.66,.22,.03,x,y+.11,z+.35,c,0,0,0,0,GLOSS);
    k.fine(()=>{
      k.rb(.24,.1,.012,.02,x,y+.12,z+.37,'#f4f1e6');
      k.bx(.68,.02,.045,x,y+.225,z+.35,PEARL)
    })
  }
}
// what is in a bin of seeds
function produce(){
  const k=new MODELS.Kit,P=[[0,0],[.1,0],[.125,.03],[.128,.11],[.1,.165],[.078,.19],[.095,.215]];
  k.indoor=true;
  // six little sacks, open at the top, each with other seeds in it
  for(let i=0;i<6;i++){
    const h=MODELS.hash,x=(i%3-1)*.205+(h(i,1)-.5)*.02,z=((i/3|0)-.5)*.29+(h(i,2)-.5)*.03,c=Object.values(PLOTS.GRAIN)[[0,2,6,4,7,1][i]];
    k.la(P,x,.03,z,i%2?'#d8b987':'#c9a673',0,16,17);
    k.to(.082,.006,x,.216,z,i%3?'#e2603f':'#2a9f83',0,PI/2,0,TAU,14);
    k.sp(.084,x,.225,z,c,0,1,.42,1,10);
    k.fine(()=>{for(let j=0;j<9;j++){const a=j*2.4,r=.066*Math.sqrt(j/9);k.sp(.012,x+S(a)*r,.258-r*.16,z+C(a)*r,c,0,1,.7,1.2,5)}})
  }
  return k
}

/* ---------- crates ---------- */
function crate(k,x,y,z,w,h,d,c,ry=0){
  k.at(x,y,z,ry,()=>{
    const e=Math.min(.05,h*.12),lid=h*.24;
    // a tub that narrows a little at the seam, a lid, and rubber corners
    k.rb(w,h-lid-.02,d,.07,0,(h-lid-.02)/2,0,c,0,0,GLOSS);
    k.rb(w-.05,.05,d-.05,.05,0,h-lid-.01,0,INK);
    k.rb(w,lid,d,.07,0,h-lid/2,0,c,0,0,GLOSS);
    for(const s of[-1,1])for(const q of[-1,1])k.rb(e*2.2,h+.012,e*2.2,e*.8,s*(w/2-e*.95),h/2,q*(d/2-e*.95),DRK);
    k.fine(()=>{
      for(const s of[-1,1]){
        // latches in front, a handle on each side
        k.rb(w*.09,h*.2,.022,.008,s*w*.24,h-lid-.01,d/2+.006,STL,0,0,2);
        k.pipe([[s*(w/2),h*.42,-d*.16],[s*(w/2+.03),h*.42,-d*.13],[s*(w/2+.03),h*.42,d*.13],[s*(w/2),h*.42,d*.16]],.012,DRK)
      }
      k.rb(w*.3,h*.26,.01,.012,0,h*.36,d/2+.004,'#f4f1e6');
      k.bx(w*.22,.016,.006,0,h*.41,d/2+.011,COR);
      k.bx(w*.16,.011,.006,-w*.03,h*.33,d/2+.011,STL);
      k.bx(w*.07,.018,.006,0,h-lid*.5,d/2+.004,TEA,.9)
    })
  })
}

/* ---------- the round station in the middle, under the pad: crates come down through the glass ---------- */
function bay(k){
  k.la([[1.12,0],[1.12,.05],[1.02,.12],[.96,.34],[.99,.4],[.95,.44],[.84,.44],[.83,.4],[0,.4]],0,0,0,PEARL,0,48,GLOSS);
  k.to(1.0,.018,0,.3,0,AQUA,.95,PI/2,0,TAU,56);
  k.la([[.8,2.68],[.9,2.66],[.98,2.72],[1.05,2.9],[1.02,2.98],[.8,2.98]],0,0,0,PEARL,0,48,GLOSS);
  k.to(.95,.016,0,2.7,0,WARM,.95,PI/2,0,TAU,56);
  k.cy(.82,.82,.02,0,2.96,0,'#4d646c',0,40);
  k.gl(new T.CylinderGeometry(.87,.87,2.24,40,1,true),k.m(0,1.55,0));
  // slim guides inside the glass
  for(let i=0;i<4;i++){const a=PI/4+i*PI/2;k.st([S(a)*.8,.42,C(a)*.8],[S(a)*.8,2.75,C(a)*.8],.022,STL,8)}
  k.fine(()=>{
    k.cy(.8,.8,.02,0,.405,0,'#4d646c',0,40);
    for(let i=0;i<16;i++){const a=i/16*TAU;k.sp(.016,S(a)*1.08,.075,C(a)*1.08,STL,0,1,.7,1,6)}
  });
  // a desk with a screen: a map of the mines, and how full the stores are
  k.at(0,0,0,PI/4,()=>{
    k.la([[.17,0],[.17,.03],[.07,.08],[.055,.62],[.1,.74],[0,.74]],0,.0,1.24,PEARL,0,28,GLOSS);
    const o=k.o;
    k.o=o.clone().multiply(k.m(0,.86,1.22,.62));
    k.rb(.66,.045,.44,.05,0,0,0,PEARL,0,0,GLOSS);
    k.rb(.6,.012,.38,.03,0,.026,0,'#0c2a34',0,.25);
    k.fine(()=>{
      for(const[r,g]of[[.15,.75],[.1,.6],[.05,.9]])k.to(r,.0035,-.1,.035,0,AQUA,g,PI/2,0,TAU,40);
      for(const[x,z,c]of[[-.18,.07,AMB],[-.04,-.1,AMB],[-.1,0,WARM]])k.sp(.011,x,.036,z,c,1,1,.4,1,10);
      for(let i=0;i<4;i++)k.bx(.022,.004,.05+hash(i,7)*.16,.12+i*.045,.035,.13-(.05+hash(i,7)*.16)/2,['#e0784f','#e3c67c','#3fbf9f','#8fd14f'][i],.8);
      for(let i=0;i<3;i++)k.cy(.018,.018,.014,.24,.034,-.13+i*.05,[COR,TEA,AMB][i],.4,14)
    });
    k.o=o
  })
}
/* the small one, for a corner: a slimmer tube with its screen on the collar */
function bayS(k){
  k.la([[.62,0],[.62,.05],[.57,.1],[.54,.36],[.56,.41],[.53,.45],[.46,.45],[.45,.41],[0,.41]],0,0,0,PEARL,0,40,GLOSS);
  k.to(.565,.014,0,.3,0,AQUA,.95,PI/2,0,TAU,48);
  k.la([[.44,2.64],[.5,2.62],[.55,2.68],[.59,2.9],[.57,2.98],[.44,2.98]],0,0,0,PEARL,0,40,GLOSS);
  k.to(.53,.013,0,2.67,0,WARM,.95,PI/2,0,TAU,48);
  k.cy(.45,.45,.02,0,2.96,0,'#4d646c',0,32);
  k.gl(new T.CylinderGeometry(.48,.48,2.2,36,1,true),k.m(0,1.54,0));
  for(let i=0;i<4;i++){const a=i*PI/2;k.st([S(a)*.45,.42,C(a)*.45],[S(a)*.45,2.72,C(a)*.45],.016,STL,8)}
  k.fine(()=>k.at(0,0,0,PI/4,()=>{
    k.rb(.34,.24,.04,.04,0,1.18,.54,INK);
    k.bx(.28,.17,.006,0,1.18,.563,'#0c2a34',.25);
    for(let i=0;i<3;i++)k.bx(.05,.04+i*.035,.006,-.08+i*.08,1.12+(.04+i*.035)/2,.568,['#e0784f','#e3c67c','#3fbf9f'][i],.85);
    for(const s of[-1,1])k.st([s*.09,.42,.51],[s*.09,1.1,.535],.013,STL,8)
  }))
}

/* ---------- what is built into the big one: painted lanes, a crane under the ceiling, lights over the shelves ---------- */
function inside(k){
  const y=.006,LINE='#eaa93a';
  // a dark mat round the station inside a striped ring, and corner marks where the crates stand
  k.la([[1.6,y-.004],[1.6,y],[1.14,y],[1.14,y-.004]],0,0,0,'#4f656d',0,72,RUBBER);
  k.la([[1.86,y-.004],[1.86,y],[1.62,y],[1.62,y-.004]],0,0,0,'#2c4049',0,72);
  k.fine(()=>{
    for(let i=0;i<28;i++)k.at(0,0,0,i/28*TAU,()=>k.at(0,y+.003,1.74,.62,()=>k.bx(.13,.004,.25,0,0,0,LINE)));
    for(const[x,z]of[[-4.02,-4.02],[4.05,-3.95],[4.02,4.02]])for(const s of[-1,1])for(const q of[-1,1]){
      if(Math.abs(x+s*.72)>4.7||Math.abs(z+q*.72)>4.7)continue;
      k.bx(.3,.004,.05,x+s*.59,y,z+q*.72,LINE);
      k.bx(.05,.004,.3,x+s*.72,y,z+q*.59,LINE)
    }
  });
  // the crane: two rails, a bridge between them, and a grab that holds a crate
  for(const s of[-1,1]){
    k.bx(9.2,.12,.07,0,2.8,s*3.08,PET);
    k.bx(9.2,.03,.16,0,2.735,s*3.08,STL,0,0,0,0,2);
    k.fine(()=>{for(let i=0;i<5;i++)k.cy(.03,.03,.14,-4.2+i*2.1,2.92,s*3.08,STL,0,10)})
  }
  k.at(2.55,0,0,0,()=>{
    k.rb(.3,.16,6.3,.05,0,2.62,0,COR,0,0,GLOSS);
    for(const s of[-1,1]){k.rb(.44,.14,.24,.04,0,2.69,s*3.08,DRK);k.bx(.31,.03,.5,0,2.62,s*2.6,'#f4f1e6')}
    k.rb(.46,.2,.5,.05,0,2.5,1.0,PEARL,0,0,GLOSS);
    k.lamp(0,2.38,1.0,AMB,.5)
  });
}

/* ---------- the little drone: a smooth body, two fans, and a case in its grip ---------- */
function courier(){
  const k=new MODELS.Kit;
  k.dk=0;
  const g=new T.SphereGeometry(.3,30,20),p=g.attributes.position;
  for(let i=0;i<p.count;i++){const z=p.getZ(i)/.3,f=1-.38*Math.max(0,-z);p.setXYZ(i,p.getX(i)*f,p.getY(i)*.72*f,z*(z<0?.62:.42))}
  g.computeVertexNormals();
  k.add(g,WHT,0,null,GLOSS);
  // one round eye, with a ring of light
  k.sp(.15,0,.02,.31,'#0c2a34',0,1,.9,.7,20);
  k.to(.15,.018,0,.02,.335,TEA,1,0,0,TAU,30);
  k.lamp(0,.03,.42,TEA,1.5);
  for(const s of[-1,1]){
    k.st([s*.2,.03,-.05],[s*.46,.06,-.08],.035,STL,10);
    k.to(.17,.035,s*.52,.06,-.08,WHT,0,0,0,TAU,30);
    k.sp(.05,s*.52,.06,-.08,COR,0,1,1,1.6,12);
    for(let i=0;i<5;i++)k.at(s*.52,.06,-.08,0,()=>k.st([0,0,0],[S(i/5*TAU)*.15,C(i/5*TAU)*.15,.02],.014,DRK,4));
    // the grip
    k.pipe([[s*.12,-.16,0],[s*.3,-.27,0],[s*.29,-.44,0]],.024,STL)
  }
  k.rb(.02,.2,.2,.02,0,.24,-.36,COR);
  crate(k,0,-.62,0,.54,.36,.42,'#d9622f');
  return k
}

/* ---------- the pieces ---------- */
const H=PI/2;
for(const t in GOODS)ITEMS['rack'+t]={n:t=='food'?'Seed shelves':GOODS[t][0]+' shelves',w:3.2,d:.92,h:2.82,mk:k=>rack(k,GOODS[t][1]),fit:g=>DEPOT.fill(t,g)};
for(const t of['iron','sand','copper'])ITEMS['bins'+t]={n:'Small '+GOODS[t][0].toLowerCase()+' shelves',w:1.6,d:.92,h:2.82,mk:k=>rack(k,GOODS[t][1],2),fit:g=>DEPOT.fill(t,g,few)};
Object.assign(ITEMS,{
  sbay:{n:'Small delivery station',w:1.24,d:1.24,h:2.98,round:1,mk:bayS,dyn:[{mk:k=>crate(k,0,0,0,.5,.36,.4,'#d9622f'),an(){}}],fit:g=>{g.userData.an[0][0].position.y=.42}},
  dbay:{n:'Drone delivery station',w:2.3,d:2.3,h:2.98,round:1,mk:bay,dyn:[{mk:k=>crate(k,0,0,0,.78,.5,.6,'#d9622f'),an(){}}],fit:g=>{g.userData.an[0][0].position.y=.42}},
  cratest:{n:'Stack of crates',w:1.1,d:.9,h:1.42,mk(k){crate(k,0,0,0,1.06,.56,.82,'#d9622f');crate(k,-.04,.57,0,.86,.46,.68,PEARL,.1);crate(k,.08,1.04,.02,.54,.34,.46,'#2a9f83',-.3)}},
  cart:{n:'Trolley',w:.8,d:1.2,h:1.1,mk(k){
    k.rb(.72,.06,1.06,.08,0,.24,0,PEARL,0,0,GLOSS);
    k.bx(.62,.02,.94,0,.275,0,'#4d646c',0,0,0,0,RUBBER);
    for(const x of[-1,1])for(const z of[-1,1]){k.cy(.09,.09,.05,x*.28,.1,z*.4,DRK,0,20,0,0,PI/2);k.st([x*.28,.12,z*.4],[x*.28,.22,z*.4],.02,STL,6)}
    k.pipe([[-.3,.26,-.5],[-.3,.9,-.56],[-.2,1.04,-.57],[.2,1.04,-.57],[.3,.9,-.56],[.3,.26,-.5]],.025,COR);
    crate(k,0,.29,.08,.6,.4,.5,'#d9622f',.06)
  }}
});
PIECES.depotS={n:'Small warehouse',w:1,d:1,shell:'roomS',high:HIGH,open:1,add:k=>outside(k,2.48),bend:k=>bend(k,2.5),kit:[['binsiron',1.42,-1.76,0],['binscopper',-1.42,1.76,PI],['binssand',1.42,1.76,PI],
  ['sbay',-1.5,-1.5,0]]};
PIECES.depot={n:'Big warehouse',w:2,d:2,shell:'roomL',high:HIGH,open:1,add:k=>outside(k,4.98),bend:k=>bend(k,5),in:inside,kit:[['rackiron',0,-4.2,0],['rackcopper',-4.2,0,H],['racksand',4.2,0,-H],['rackfood',0,4.2,PI],['dbay',0,0,0],
  ['cratest',-4.05,-4.1,.0],['cart',4.1,-3.95,0],['cratest',4.05,4.1,PI],['snake',-4.15,4.15,0]]};
VENUES.FLOOR.depot=VENUES.FLOOR.depotS=['#8d9ea3',RUBBER];
Object.assign(VENUES.COST,{rackiron:[2,0,0],racksand:[2,0,0],rackcopper:[2,0,0],rackfood:[2,0,0],binsiron:[1,0,0],binssand:[1,0,0],binscopper:[1,0,0],sbay:[0,0,1],rackgoods:[2,0,0],dbay:[2,2,2],cratest:[1,0,0],cart:[1,0,0]});
VENUES.TABS.store=['Warehouse','rackiron','racksand','rackcopper','rackfood','rackgoods','dbay','binsiron','binssand','binscopper','sbay','cratest','cart'];
return{PAD,HIGH,CREWS,GOODS,spots,heap,bundle,produce,courier}
})();
