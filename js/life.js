/* Life support models: the farm dome (a 2 by 2 room with a glass roof), the round beds inside it, and the oxygen generator.
   The water filter and the small grow bed are in js/rooms.js. The rules live in js/game/life.js. */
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
  k.to(1.5,.09,0,4.25,0,HUL,0,PI/2,0,TAU,52);
  k.to(1.5,.05,0,4.16,0,GROW,.95,PI/2,0,TAU,52);
  for(let i=0;i<4;i++){const a=i*PI/2+PI/4;k.st([S(a)*1.5,4.3,C(a)*1.5],[S(a)*.3,hub-.1,C(a)*.3],.022,GRY,6)}
  if(big){
    // a second light over the outer beds, held by struts from the glass. Hanging baskets are part of the beds
    k.to(LAMP[0],.08,0,LAMP[1],0,HUL,0,PI/2,0,TAU,72);
    k.to(LAMP[0],.045,0,LAMP[1]-.08,0,GROW,.95,PI/2,0,TAU,72);
    for(let i=0;i<n;i++){const a=i/n*TAU+PI/n,[r,y]=top(.62);k.st([S(a)*LAMP[0],LAMP[1]+.05,C(a)*LAMP[0]],[S(a)*r,y-.05,C(a)*r],.022,GRY,6)}
    // garden paths: a cross and two rings of pale stone, a hair above the floor
    const stone='#dccfae',edge='#8f9c84';
    for(const[a,b]of[[OUT+.06,2.86],[4.62,5.5]])k.add(new T.RingGeometry(a,b,72).rotateX(-PI/2),stone,0,k.m(0,.012,0),7);
    for(let d=0;d<4;d++)k.at(0,0,0,d*PI/2,()=>{
      k.add(new T.PlaneGeometry(1.16,1.9).rotateX(-PI/2),stone,0,k.m(0,.01,3.75),7);
      for(let i=0;i<3;i++)k.add(new T.PlaneGeometry(1.3,2.1).rotateX(-PI/2),stone,0,k.m((i-1)*5,.008,6.35),7);
      k.fine(()=>{for(let i=0;i<22;i++)k.sp(.05+hash(i,d)*.05,(i%2?-1:1)*(.62+hash(i,4)*.04),.01,2.9+i*.075,edge,0,1.2,.5,1,7)})
    })
  }
  // water mast in the middle of the beds
  k.cy(.13,.17,2.1,0,1.05,0,HUL,0,20);
  k.to(.15,.03,0,1.5,0,COR,0,PI/2,0,TAU,24);
  k.sp(.17,0,2.18,0,ICE,.6,1,.8,1,20);
  for(let i=0;i<4;i++){
    const a=i*PI/2+PI/4;
    k.pipe([[0,1.95,0],[S(a)*.55,2.1,C(a)*.55],[S(a)*1.05,1.85,C(a)*1.05]],.025,GRY);
    k.la([[.02,.07],[.09,0],[0,.01]],S(a)*1.05,1.79,C(a)*1.05,TEA,0,16)
  }
  k.fine(()=>{
    for(let i=0;i<24;i++){const a=i/24*TAU;k.sp(.035,S(a)*(R+.25),3.76,C(a)*(R+.25),STL,0,1,.6,1,8)}
  })
}

/* ---- the beds are curved, so `arc` says whether a point of the floor (in the bed's own space) is within g of one ----
   one quarter of the round bed. The middle of the dome is at -BED, -BED from its own middle ---- */
const BED=.95,IN=.36,OUT=1.78;
function quarter(a,b,gap){ // outline of a quarter ring, with straight sides kept `gap` off the axes
  const s=new T.Shape,n=14,P=[],arc=(r,up)=>{
    const g=Math.asin(gap/r);
    for(let i=0;i<=n;i++){const t=g+(PI/2-2*g)*(up?i/n:1-i/n);P.push([C(t)*r-BED,-(S(t)*r-BED)])}
  };
  arc(b,true);
  arc(a,false);
  P.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));
  s.closePath();
  return s
}
/* ---- the big dome's outer beds: eight long curved ones in a ring, two in each quarter, with room to walk between ----
   The middle of the dome is at 0, -ARC from the bed's own middle, so outward is +z. Even beds are the mirror image of odd ones */
const TILT=.4866,BASKET=3.05,ARC=3.64,A0=2.92,A1=4.42,LAMP=[3.64,4.75];
function arc(g){ // g: how far in from its edge
  const s=new T.Shape,n=12,mid=TILT,P=[],side=(r,up)=>{
    const a=Math.asin((.62+g)/r),b=PI/4-Math.asin((.05+g)/r);
    for(let i=0;i<=n;i++){const t=a+(b-a)*(up?i/n:1-i/n)-mid;P.push([S(t)*r,ARC-C(t)*r])}
  };
  side(A1-g,true);
  side(A0+g,false);
  P.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));
  s.closePath();
  return s
}
const rows=[[3.28,3],[3.68,4],[4.08,4]].flatMap(([r,n])=>Array.from({length:n},(_,i)=>{const t=(i+.5-n/2)*1.86/n/r;return[S(t)*r,C(t)*r-ARC]}));
const spots=[[.72,.5],[1.12,.28],[1.12,.72],[1.5,.17],[1.5,.5],[1.5,.83]].map(([r,t])=>[C(t*PI/2)*r-BED,S(t*PI/2)*r-BED]);
ITEMS.domebed={n:'Dome bed',w:1.6,d:1.6,h:1.5,fixed:1,yield:2,grow:spots,gy:.5,arc:(x,z,g)=>Math.hypot(x+BED,z+BED)<OUT+g&&Math.min(x,z)>-BED-g,mk(k){
  const s=quarter(IN,OUT,.12);
  s.holes.push(quarter(IN+.08,OUT-.08,.2));
  k.add(new T.ExtrudeGeometry(s,{depth:.48,bevelEnabled:true,bevelSize:.02,bevelThickness:.02,bevelSegments:2}).rotateX(-PI/2),HUL,0,k.m(0,.04,0),15);
  k.add(new T.ShapeGeometry(quarter(IN+.06,OUT-.06,.18)).rotateX(-PI/2),'#4a3022',0,k.m(0,.47,0),20);
  k.fine(()=>{for(let i=0;i<26;i++){
    const r=IN+.16+hash(i,3)*(OUT-IN-.32),t=.2+hash(i,8)*(PI/2-.4);
    k.sp(.03+hash(i,1)*.03,C(t)*r-BED,.47,S(t)*r-BED,i%3?'#5a3b2a':'#3c261a',0,1.3,.5,1,7)
  }});
  // a glowing line around the outside, and a small gauge
  const L=[];
  for(let i=0;i<=10;i++){const t=.1+(PI/2-.2)*i/10;L.push([C(t)*(OUT+.025)-BED,.3,S(t)*(OUT+.025)-BED])}
  k.pipe(L,.02,TEA,1)
}};

for(const flip of[1,-1])ITEMS[flip>0?'archbed':'archbed2']={n:'Long dome bed',w:2.15,d:1.44,h:1.6,fixed:1,yield:2,grow:rows,gy:.5,arc(x,z,g){
  const r=Math.hypot(x,z+ARC),t=Math.atan2(x*flip,z+ARC)+TILT;
  return r>A0-g&&r<A1+g&&r*S(t)>.62-g&&r*S(PI/4-t)>.05-g
},mk(k){
  const shape=g=>flip>0?arc(g):new T.Shape(arc(g).getPoints(1).map(p=>new T.Vector2(-p.x,p.y)).reverse()),s=shape(0);
  s.holes.push(new T.Path(shape(.09).getPoints(1)));
  k.add(new T.ExtrudeGeometry(s,{depth:.46,bevelEnabled:true,bevelSize:.02,bevelThickness:.02,bevelSegments:2}).rotateX(-PI/2),HUL,0,k.m(0,.04,0),15);
  k.add(new T.ShapeGeometry(shape(.07)).rotateX(-PI/2),'#4a3022',0,k.m(0,.47,0),20);
  k.fine(()=>{for(let i=0;i<34;i++){const r=A0+.2+hash(i,3)*1.05,t=(hash(i,8)-.5)*1.9/r;k.sp(.03+hash(i,1)*.03,S(t)*r,.475,C(t)*r-ARC,i%3?'#5a3b2a':'#3c261a',0,1.3,.5,1,7)}});
  // a glowing line along the outside
  const L=[];
  for(let i=0;i<=10;i++){const t=(i/10-.5)*.48-.02*flip;L.push([S(t)*(A1+.025),.3,C(t)*(A1+.025)-ARC])}
  k.pipe(L,.02,TEA,1);
  // the basket that hangs from the light above
  k.la([[0,-.2],[.13,-.17],[.23,-.05],[.25,.05],[.22,.05],[.2,-.02],[0,-.02]],0,BASKET,0,COR,0,24);
  k.fine(()=>{for(let i=0;i<3;i++){const a=i*TAU/3;k.st([S(a)*.23,BASKET+.04,C(a)*.23],[0,LAMP[1]-.55,0],.008,GRY,5)}});
  k.st([0,LAMP[1]-.56,0],[0,LAMP[1]-.1,0],.01,GRY,5)
},pl(k){
  // trailing ivy and a few flowers in the basket
  for(let i=0;i<34;i++){const a=i*2.4;leaf(k,S(a)*.06,BASKET+.02,C(a)*.06,.2+hash(i,1)*.12,.05,a,.9-hash(i,2)*.7,.5,i%3?'#5aa04a':'#86c25c',3)}
  for(let i=0;i<9;i++){
    const a=i/9*TAU+.3,l=.35+hash(i,6)*.55;
    for(let j=0;j<l*14;j++){const y=BASKET-j*.07,r=.25+.03*S(j+i);leaf(k,S(a)*r,y,C(a)*r,.1,.035,a+(j%2?1:-1)*.9,.1,.5,j%3?'#4c9247':'#79b558',2)}
  }
  for(let i=0;i<10;i++){const a=i*2.4+1,r=.08+hash(i,9)*.14;for(let j=0;j<5;j++)leaf(k,S(a)*r,BASKET+.15+hash(i,4)*.06,C(a)*r,.055,.022,j*TAU/5,.35,.1,flip>0?'#ff9db8':'#ffd166',2)}
}};

/* ---- the oxygen generator: splits seawater, glows while it runs ---- */
ITEMS.oxygen={n:'Oxygen generator',w:1.8,d:1.15,h:2.3,out:1,mk(k){
  k.rb(1.8,.16,1.15,.1,0,.08,0,PET);
  k.bx(1.7,.03,.02,0,.1,.58,TEA,1);
  for(const s of[-1,1]){
    k.cy(.27,.27,1.4,s*.6,.88,-.1,HUL,0,34);
    k.sp(.27,s*.6,1.58,-.1,HUL,0,1,.6,1,28);
    for(const y of[.32,.8,1.35])k.to(.275,.024,s*.6,y,-.1,y==.8?COR:STL,0,PI/2,0,TAU,34);
    k.pipe([[s*.6,1.72,-.1],[s*.58,1.98,-.1],[s*.3,2.05,-.1],[s*.12,1.92,-.1]],.05,s>0?TEA:COR);
    k.pipe([[s*.6,.36,.16],[s*.5,.34,.3],[s*.2,.34,.24]],.04,GRY);
    k.sign('O2',.34,s*.6,1.08,.185,0,'#ffffff','#0b6f86')
  }
  // the glowing water between them, full of bubbles
  k.cy(.2,.2,1.35,0,.98,-.1,ICE,.6,28);
  k.gl(new T.CylinderGeometry(.27,.27,1.4,30,1,true),k.m(0,.98,-.1));
  for(const y of[.27,1.72])k.cy(.32,.32,.13,0,y,-.1,STL,0,30);
  k.la([[.3,1.78],[.26,1.9],[.12,2],[0,2.02]],0,0,-.1,HUL,0,28);
  k.fine(()=>{
    for(let i=0;i<14;i++)k.sp(.018+hash(i,2)*.022,S(i*2.4)*.21,.36+i*.095,-.1+C(i*2.4)*.21,'#f2ffff',.8,1,1,1,8);
    for(const x of[-.78,.78])for(const z of[-.45,.45])k.cy(.035,.035,.05,x,.18,z,STL,0,6)
  });
  // the round vent in front that the fan sits in
  k.cy(.3,.3,.2,0,.62,.36,DRK,0,34,PI/2);
  k.to(.3,.045,0,.62,.47,HUL,0,0,0,TAU,36);
  k.rb(.36,.2,.1,.04,0,1.12,.3,DRK);
  k.bx(.28,.12,.02,0,1.12,.355,'#073a40',.4);
  k.fine(()=>{for(let i=0;i<5;i++)k.bx(.03,.03+i*.014,.01,-.1+i*.05,1.08+i*.007,.37,i==4?LIM:TEA,1)});
  k.lamp(0,2.12,-.1,ICE,2.6)
},dyn:[{mk(k){
  for(let i=0;i<5;i++){const a=i/5*TAU;k.add(new T.BoxGeometry(.1,.22,.015),GRY,0,k.m(S(a)*.14,.62+C(a)*.14,.45,0,0,-a).multiply(k.m(0,0,0,0,.5)))}
  k.sp(.055,0,.62,.47,COR,0,1,1,.7,16)
},an(o,t){
  // turns about the middle of the vent
  const a=t*5;
  o.rotation.z=a;
  o.position.set(S(a)*.62,.62-C(a)*.62,0)
}}]};

return{dome,BED,ARC,TILT,RIM,TALL}
})();
