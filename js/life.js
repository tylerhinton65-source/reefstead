/* Life support models: the farm dome (a 2 by 2 room with a glass roof), and the round beds inside it.
   The oxygen generator and the water filter are in js/machines.js, the small grow bed in js/rooms.js. The rules live in js/game/life.js. */
const LIFEKIT=(()=>{
const T=THREE,PI=Math.PI,TAU=PI*2,S=Math.sin,C=Math.cos;
const {Kit,hash,C:{CRM,GRY,STL,DRK,COR,TEA,AMB,LIM,RED}}=MODELS;
// the outside of every building: pearl white, with soft gray for frames and legs
const HUL='#dbe3e2',PET='#8399a0';
const {ITEMS,PIECES,wall,leaf,bits:{plate,legs,holeOf}}=ROOMS;
const GROW='#ffd6ec',ICE='#8cf5ff';
const R=4.35,RIM=3.7,TALL=.8; // the glass: how wide, how high it starts, and how much it is flattened

// dome: how wide the glass is (r) and how much water it needs above its floor (high)
PIECES.farmdome={n:'Farm dome',w:2,d:2,dome:{r:R,high:8}};
PIECES.bigdome={n:'Big farm dome',w:3,d:3,dome:{r:6.8,high:10.5}};

/* ---- the dome: ordinary walls and floor, so it joins any other room, under one round glass roof ---- */
function dome(k,sp){
  const big=sp.t=='bigdome',R=PIECES[sp.t].dome.r,W=PIECES[sp.t].w*5,n=big?12:8,top=(a,r=R)=>[r*S(a),RIM+r*TALL*C(a)];
  for(const c of sp.cells)k.at(c.x*5,0,c.z*5,0,()=>{
    const dn=holeOf(c.hd);
    plate(k,5,5,.24,0,-.3,0,dn,HUL,1);
    plate(k,5,5,.06,0,-.06,0,dn,'#b9c4b4',18);
    c.e.forEach((e,d)=>k.at(0,0,0,d*PI/2,()=>{if(e!='open')wall(k,e,5,0,sp.i*3+sp.k*5+d+c.x*7+c.z*11)}));
    // the four outside corners
    for(const[d,x,z]of[[0,1,1],[1,1,-1],[2,-1,-1],[3,-1,1]]){
      if(c.e[d]=='open'||c.e[[1,2,3,0][d]]=='open')continue;
      k.cy(.33,.33,3.9,x*2.36,1.65,z*2.36,HUL,0,24);
      k.cy(.36,.36,.12,x*2.36,3.3,z*2.36,COR,0,24);
      k.cy(.06,.06,2.9,x*2.62,1.6,z*2.62,TEA,1,10);
      k.cy(.37,.4,.21,x*2.36,-.205,z*2.36,PET,0,24);
      if(x==z)k.beacon(x*2.24,3.62,z*2.24,x>0?'#3cf08c':RED)
    }
    if(c.legs)legs(k,2.1,-.3,c.legs)
  });
  // flat roof with a round hole, and the ring the glass sits in
  const hole=[{x:0,z:0,r:R}];
  plate(k,W,W,.05,0,2.98,0,hole,CRM,15);
  plate(k,W+.1,W+.1,.44,0,3.03,0,hole,HUL,1);
  k.la([[R+.34,3.4],[R+.34,3.68],[R+.16,3.8],[R-.04,3.74],[R-.04,2.94],[R+.16,2.94]],0,0,0,PET,0,64);
  k.to(R+.35,.05,0,3.56,0,TEA,1,PI/2,0,TAU,64);
  k.to(R-.06,.035,0,3.05,0,GROW,.95,PI/2,0,TAU,64);
  k.gl(new T.SphereGeometry(R,48,16,0,TAU,0,PI/2),k.m(0,RIM,0,0,0,0,1,TALL,1));
  // ribs and two hoops
  for(let i=0;i<n;i++){
    const a=i/n*TAU+PI/n,P=[];
    for(let j=0;j<=7;j++){const[r,y]=top(PI/2*(1-j/7*.94));P.push([S(a)*r,y,C(a)*r])}
    k.pipe(P,.075,i%2?HUL:COR)
  }
  for(const q of big?[1.12,.78,.4]:[.98,.55]){const[r,y]=top(q);k.to(r,.055,0,y,0,HUL,0,PI/2,0,TAU,56)}
  const hub=RIM+R*TALL;
  k.la([[0,-.16],[.42,-.1],[.5,.02],[.36,.16],[.14,.24],[0,.25]],0,hub,0,PET,0,28);
  k.beacon(0,hub+.2,0,'#3cf08c',3.4,.9);
  // the grow light hangs over the beds
  k.to(2.05,.09,0,4.25,0,HUL,0,PI/2,0,TAU,60);
  k.to(2.05,.05,0,4.16,0,GROW,.95,PI/2,0,TAU,60);
  for(let i=0;i<4;i++){const a=i*PI/2+PI/4;k.st([S(a)*2.05,4.3,C(a)*2.05],[S(a)*.3,hub-.1,C(a)*.3],.022,GRY,6)}
  if(big){
    // a second light over the outer beds, held by struts from the glass. Hanging baskets are part of the beds
    k.to(LAMP[0],.08,0,LAMP[1],0,HUL,0,PI/2,0,TAU,72);
    k.to(LAMP[0],.045,0,LAMP[1]-.08,0,GROW,.95,PI/2,0,TAU,72);
    for(let i=0;i<n;i++){const a=i/n*TAU+PI/n,[r,y]=top(.8);k.st([S(a)*LAMP[0],LAMP[1]+.05,C(a)*LAMP[0]],[S(a)*r,y-.05,C(a)*r],.022,GRY,6)}
  }
  // garden paths of pale stone, a hair above the floor: around the mast, out between the beds, and around them
  const stone='#dccfae',edge='#8f9c84',flat=(g,x,y,z)=>k.add(g.rotateX(-PI/2),stone,0,k.m(x,y,z),7);
  flat(new T.CircleGeometry(1.02,48),0,.012,0);
  flat(new T.RingGeometry(OUT+.06,big?3.98:3.72,72),0,.012,0);
  for(let d=0;d<4;d++)k.at(0,0,0,d*PI/2,()=>{
    flat(new T.PlaneGeometry(.84,OUT-.8),0,.01,(OUT+.92)/2);
    if(big)flat(new T.PlaneGeometry(1.16,2.3),0,.01,5.05);
    k.fine(()=>{for(let i=0;i<(big?22:14);i++)k.sp(.04+hash(i,d)*.045,(i%2?-1:1)*(i>13?.55:.4),.01,i>13?4.1+(i-14)*.24:1.1+i*.14,edge,0,1.2,.5,1,7)})
  });
  for(const c of sp.cells)c.e.forEach((e,d)=>{if(e=='door'||e=='hatch')k.at(c.x*5,0,c.z*5,d*PI/2,()=>flat(new T.PlaneGeometry(1.3,2),0,.008,1.2))});
  // water mast in the middle of the beds
  k.cy(.13,.17,2.1,0,1.05,0,HUL,0,20);
  k.to(.15,.03,0,1.5,0,COR,0,PI/2,0,TAU,24);
  k.sp(.17,0,2.18,0,ICE,.6,1,.8,1,20);
  for(let i=0;i<4;i++){
    const a=i*PI/2+PI/4;
    k.pipe([[0,1.95,0],[S(a)*1,2.22,C(a)*1],[S(a)*1.95,1.95,C(a)*1.95]],.025,GRY);
    k.la([[.02,.07],[.09,0],[0,.01]],S(a)*1.95,1.89,C(a)*1.95,TEA,0,16)
  }
  k.fine(()=>{
    for(let i=0;i<24;i++){const a=i/24*TAU;k.sp(.035,S(a)*(R+.25),3.76,C(a)*(R+.25),STL,0,1,.6,1,8)}
  })
}

/* ---- the beds are curved, so `arc` says whether a point of the floor (in the bed's own space) is within g of one ----
   Each shape comes in two sizes. The small ones are from before Dec 27 2026: they stay in the game for saved domes where furniture
   stands in the way of the big ones (SUPPORT.upgrade in js/game/life.js) ---- */
const MAST=.24; // you can walk up to the water mast, but not through it
const soilBits=(k,n,at)=>k.fine(()=>{for(let i=0;i<n;i++){const[x,z]=at(hash(i,3),hash(i,8));k.sp(.03+hash(i,1)*.035,x,.47,z,i%3?'#5a3b2a':'#3c261a',0,1.3,.5,1,7)}});
/* The edge of a bed in one smooth piece, all the way round: a dark foot, a white wall that swells a little and a rounded lip.
   The corners of its outline are rounded here */
function trough(k,shape){
  const Q=shape(0).getPoints(1),P=[],c0=.09,d=(a,b)=>{const x=b.x-a.x,y=b.y-a.y,l=Math.hypot(x,y)||1;return[x/l,y/l,l]};
  if(d(Q[0],Q.at(-1))[2]<1e-4)Q.pop();
  const at=i=>Q[(i+Q.length)%Q.length],sharp=Q.filter((q,i)=>{const a=d(at(i-1),q),b=d(q,at(i+1));return a[0]*b[0]+a[1]*b[1]<.85});
  Q.forEach((q,i)=>{
    if(!sharp.includes(q)){if(sharp.every(e=>d(e,q)[2]>c0*1.15))P.push([q.x,q.y]);return}
    // along the two edges that meet here, past the points that were left out
    const walk=s=>{let j=i;do j+=s;while(d(at(j),q)[2]<c0&&!sharp.includes(at(j)));return d(q,at(j))},a=walk(-1),b=walk(1);
    for(let j=0;j<5;j++){const t=j/4,u=(1-t)*(1-t)*c0,v=t*t*c0;P.push([q.x+a[0]*u+b[0]*v,q.y+a[1]*u+b[1]*v])}
  });
  const N=P.map((_,i)=>{const[x0,y0]=P[(i+P.length-1)%P.length],[x1,y1]=P[(i+1)%P.length],l=Math.hypot(x1-x0,y1-y0);return[(y1-y0)/l,(x0-x1)/l]}),
    turn=T.ShapeUtils.area(P.map(([x,y])=>({x,y})))<0;
  if(turn)for(const n of N){n[0]*=-1;n[1]*=-1}
  const ring=(M,c,kind)=>{
    const p=[],I=[],m=M.length;
    P.forEach(([x,y],i)=>{for(const[o,h]of M)p.push(x+N[i][0]*o,h,-(y+N[i][1]*o))});
    for(let i=0;i<P.length;i++)for(let j=0;j<m-1;j++){const a=i*m+j,b=(i+1)%P.length*m+j;turn?I.push(a,a+1,b,a+1,b+1,b):I.push(a,b,a+1,a+1,b,b+1)}
    const g=new T.BufferGeometry;
    g.setAttribute('position',new T.Float32BufferAttribute(p,3));
    g.setIndex(I);
    g.computeVertexNormals();
    k.add(g,c,0,null,kind)
  };
  ring([[-.045,0],[-.03,.08]],'#2a4450',0);
  ring([[-.03,.075],[-.004,.095],[.006,.2],[.012,.42],[.014,.48],[-.006,.508],[-.05,.51],[-.072,.495],[-.076,.46]],'#eef1ec',21);
  k.add(new T.ShapeGeometry(shape(.07)).rotateX(-PI/2),'#4a3022',0,k.m(0,.47,0),20)
}
/* a quarter of the round bed in the middle. o: how far its own middle is from the dome's on both axes, a and b: from where to where,
   gap: half of the path between two quarters */
function quarterBed({o,a,b,gap,big,w,spots}){
  const shape=g=>{ // g: how far in from its edge
    const s=new T.Shape,n=18,P=[],side=(r,up)=>{
      const e=Math.asin((gap+g)/r);
      for(let i=0;i<=n;i++){const t=e+(PI/2-2*e)*(up?i/n:1-i/n);P.push([C(t)*r-o,-(S(t)*r-o)])}
    };
    side(b-g,true);
    side(a+g,false);
    P.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));
    s.closePath();
    return s
  };
  return{n:'Dome bed',w,d:w,h:1.5,fixed:1,big,yield:big?3:2,gy:.5,
    grow:spots.map(([r,t])=>[C(t*PI/2)*r-o,S(t*PI/2)*r-o]),
    arc(x,z,g){
      x+=o;
      z+=o;
      const r=Math.hypot(x,z);
      return r<MAST+g||r>a-g&&r<b+g&&Math.min(x,z)>gap-g
    },
    mk(k){
      trough(k,shape);
      soilBits(k,big?46:26,(u,v)=>{const r=a+.16+u*(b-a-.32),e=Math.asin((gap+.15)/r),t=e+v*(PI/2-2*e);return[C(t)*r-o,S(t)*r-o]});
      // a glowing line around the outside
      const L=[],e=Math.asin(gap/b);
      for(let i=0;i<=12;i++){const t=e+(PI/2-2*e)*i/12;L.push([C(t)*(b+.025)-o,.3,S(t)*(b+.025)-o])}
      k.pipe(L,.011,TEA,1);
      // a brass pipe that waters the bed, with a small spout every now and then
      const mid=(a+b)/2,f=Math.asin((gap+.16)/mid),W=[];
      for(let i=0;i<=10;i++){const t=f+(PI/2-2*f)*i/10;W.push([C(t)*mid-o,.497,S(t)*mid-o])}
      k.fine(()=>{k.pipe(W,.012,'#c99a4e',0);for(let i=1;i<10;i+=2)k.cy(.011,.017,.05,W[i][0],.52,W[i][2],'#c99a4e',0,10)})
    }
  }
}
const row=(r,n,lo,hi)=>Array.from({length:n},(_,i)=>[r,n>1?lo+(hi-lo)*i/(n-1):.5]);
const BED=.95,BED2=1.725,OUT=3;
ITEMS.domebed=quarterBed({o:BED,a:.36,b:1.78,gap:.1,w:1.6,spots:[[.72,.5],[1.12,.28],[1.12,.72],[1.5,.17],[1.5,.5],[1.5,.83]]});
ITEMS.domebedbig=quarterBed({o:BED2,a:1.05,b:OUT,gap:.45,big:1,w:2.55,spots:[...row(1.36,2,.38,.62),...row(1.84,3,.26,.74),...row(2.3,4,.2,.8),...row(2.74,5,.16,.84)]});

/* the big dome's outer beds: eight long curved ones in a ring, two in each quarter, with room to walk between.
   m: how far the middle of the bed is from the dome's, straight out along +z. Even beds are the mirror image of odd ones */
const ARC=3.64,ARC2=5.05,LANE=.62,SLIT=.05;
const tilt=m=>(Math.asin(LANE/m)+PI/4-Math.asin(SLIT/m))/2;
const LAMP=[ARC2,5.1],BASKET=3.05,BASKET2=3.5;
function longBed({m,a,b,flip,big,w,d,rows,basket,wire}){
  const mid=tilt(m),ends=(r,g)=>[Math.asin((LANE+g)/r)-mid,PI/4-Math.asin((SLIT+g)/r)-mid];
  const shape=g=>{
    const s=new T.Shape,n=14,P=[],side=(r,up)=>{
      const[p,q]=ends(r,g);
      for(let i=0;i<=n;i++){const t=p+(q-p)*(up?i/n:1-i/n);P.push([S(t)*r*flip,m-C(t)*r])}
    };
    side(b-g,true);
    side(a+g,false);
    if(flip<0)P.reverse();
    P.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));
    s.closePath();
    return s
  };
  return{n:'Long dome bed',w,d,h:1.6,fixed:1,big,yield:big?3:2,gy:.5,
    grow:rows.flatMap(([r,n])=>{const[p,q]=ends(r,.26);return Array.from({length:n},(_,i)=>{const t=p+(q-p)*i/(n-1);return[S(t)*r*flip,C(t)*r-m]})}),
    arc(x,z,g){
      const r=Math.hypot(x,z+m),t=Math.atan2(x*flip,z+m)+mid;
      return r>a-g&&r<b+g&&r*S(t)>LANE-g&&r*S(PI/4-t)>SLIT-g
    },
    mk(k){
      trough(k,shape);
      soilBits(k,big?60:34,(u,v)=>{const r=a+.18+u*(b-a-.36),[p,q]=ends(r,.15),t=(p+(q-p)*v)*flip;return[S(t)*r,C(t)*r-m]});
      // a glowing line along the outside
      const L=[],[p,q]=ends(b,0);
      for(let i=0;i<=12;i++){const t=(p+(q-p)*i/12)*flip;L.push([S(t)*(b+.025),.3,C(t)*(b+.025)-m])}
      k.pipe(L,.02,TEA,1);
      // the basket that hangs over it
      k.la([[0,-.2],[.13,-.17],[.23,-.05],[.25,.05],[.22,.05],[.2,-.02],[0,-.02]],0,basket,0,COR,0,24);
      k.fine(()=>{for(let i=0;i<3;i++){const a=i*TAU/3;k.st([S(a)*.23,basket+.04,C(a)*.23],[0,basket+1.15,0],.008,GRY,5)}});
      k.st([0,basket+1.14,0],[0,wire,0],.01,GRY,5)
    },
    pl(k){
      // trailing ivy and a few flowers in the basket
      for(let i=0;i<34;i++){const a=i*2.4;leaf(k,S(a)*.06,basket+.02,C(a)*.06,.2+hash(i,1)*.12,.05,a,.9-hash(i,2)*.7,.5,i%3?'#5aa04a':'#86c25c',3)}
      for(let i=0;i<9;i++){
        const a=i/9*TAU+.3,l=.35+hash(i,6)*.55;
        for(let j=0;j<l*14;j++){const y=basket-j*.07,r=.25+.03*S(j+i);leaf(k,S(a)*r,y,C(a)*r,.1,.035,a+(j%2?1:-1)*.9,.1,.5,j%3?'#4c9247':'#79b558',2)}
      }
      for(let i=0;i<10;i++){const a=i*2.4+1,r=.08+hash(i,9)*.14;for(let j=0;j<5;j++)leaf(k,S(a)*r,basket+.15+hash(i,4)*.06,C(a)*r,.055,.022,j*TAU/5,.35,.1,flip>0?'#ff9db8':'#ffd166',2)}
    }
  }
}
for(const flip of[1,-1]){
  const x=flip>0?'':'2';
  ITEMS['archbed'+x]=longBed({m:ARC,a:2.92,b:4.42,flip,w:2.15,d:1.44,rows:[[3.28,3],[3.68,4],[4.08,4]],basket:BASKET,wire:8.2}); // hangs from the glass
  ITEMS['archbedbig'+x]=longBed({m:ARC2,a:4.05,b:6.05,flip,big:1,w:3.5,d:2.3,rows:[[4.4,3],[4.87,4],[5.33,5],[5.72,5]],basket:BASKET2,wire:LAMP[1]-.1})
}

// where the beds stand, for js/game/life.js: the size there is now, and the small one from before
const BIG={bed:BED2,arc:ARC2,tilt:tilt(ARC2),x:'big'},SMALL={bed:BED,arc:ARC,tilt:tilt(ARC),x:''};
return{dome,BIG,SMALL,RIM,TALL}
})();
