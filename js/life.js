/* Life support models: the farm dome (a 2 by 2 room with a glass roof), the round beds inside it, and the oxygen generator.
   The water filter and the small grow bed are in js/rooms.js. The rules live in js/game/life.js. */
const LIFEKIT=(()=>{
const T=THREE,PI=Math.PI,TAU=PI*2,S=Math.sin,C=Math.cos;
const {Kit,hash,C:{WHT,CRM,GRY,STL,DRK,PET,COR,TEA,AMB,LIM}}=MODELS;
const {ITEMS,PIECES,wall,leaf,bits:{plate,legs,holeOf}}=ROOMS;
const GROW='#ffd6ec',ICE='#8cf5ff';
const R=4.35,RIM=3.7,TALL=.8; // the glass: how wide, how high it starts, and how much it is flattened

PIECES.farmdome={n:'Farm dome',w:2,d:2};

/* ---- the dome: ordinary walls and floor, so it joins any other room, under one round glass roof ---- */
const top=(a,r=R)=>[r*S(a),RIM+r*TALL*C(a)];
function dome(k,sp){
  for(const c of sp.cells)k.at(c.x*5,0,c.z*5,0,()=>{
    const dn=holeOf(c.hd);
    plate(k,5,5,.24,0,-.3,0,dn,WHT,1);
    plate(k,5,5,.06,0,-.06,0,dn,'#b9c4b4',18);
    c.e.forEach((e,d)=>k.at(0,0,0,d*PI/2,()=>{if(e!='open')wall(k,e,5,0,sp.i*3+sp.k*5+d+c.x*7+c.z*11)}));
    // the four outside corners
    for(const[d,x,z]of[[0,1,1],[1,1,-1],[2,-1,-1],[3,-1,1]]){
      if(c.e[d]=='open'||c.e[[1,2,3,0][d]]=='open')continue;
      k.cy(.33,.33,3.9,x*2.36,1.65,z*2.36,WHT,0,24);
      k.cy(.36,.36,.12,x*2.36,3.3,z*2.36,COR,0,24);
      k.cy(.06,.06,2.9,x*2.62,1.6,z*2.62,TEA,1,10);
      k.cy(.37,.4,.2,x*2.36,-.2,z*2.36,PET,0,24);
      k.lamp(x*2.2,3.72,z*2.2,x*z>0?AMB:TEA,2.6)
    }
    if(c.legs)legs(k,2.1,-.3)
  });
  // flat roof with a round hole, and the ring the glass sits in
  const hole=[{x:0,z:0,r:R}];
  plate(k,10,10,.05,0,2.98,0,hole,CRM,15);
  plate(k,10.1,10.1,.44,0,3.03,0,hole,WHT,1);
  k.la([[R+.34,3.4],[R+.34,3.68],[R+.16,3.8],[R-.04,3.74],[R-.04,2.94],[R+.16,2.94]],0,0,0,PET,0,64);
  k.to(R+.35,.05,0,3.56,0,TEA,1,PI/2,0,TAU,64);
  k.to(R-.06,.035,0,3.05,0,GROW,.95,PI/2,0,TAU,64);
  k.gl(new T.SphereGeometry(R,48,16,0,TAU,0,PI/2),k.m(0,RIM,0,0,0,0,1,TALL,1));
  // ribs and two hoops
  for(let i=0;i<8;i++){
    const a=i/8*TAU+PI/8,P=[];
    for(let j=0;j<=5;j++){const[r,y]=top(PI/2*(1-j/5*.94));P.push([S(a)*r,y,C(a)*r])}
    k.pipe(P,.075,i%2?WHT:COR)
  }
  for(const q of[.98,.55]){const[r,y]=top(q);k.to(r,.055,0,y,0,WHT,0,PI/2,0,TAU,56)}
  const hub=RIM+R*TALL;
  k.la([[0,-.16],[.42,-.1],[.5,.02],[.36,.16],[.14,.24],[0,.25]],0,hub,0,PET,0,28);
  k.lamp(0,hub+.36,0,LIM,3.4);
  // the grow light hangs over the beds
  k.to(1.5,.09,0,4.25,0,WHT,0,PI/2,0,TAU,52);
  k.to(1.5,.05,0,4.16,0,GROW,.95,PI/2,0,TAU,52);
  for(let i=0;i<4;i++){const a=i*PI/2+PI/4;k.st([S(a)*1.5,4.3,C(a)*1.5],[S(a)*.3,hub-.1,C(a)*.3],.022,GRY,6)}
  // water mast in the middle of the beds
  k.cy(.13,.17,2.1,0,1.05,0,WHT,0,20);
  k.to(.15,.03,0,1.5,0,COR,0,PI/2,0,TAU,24);
  k.sp(.17,0,2.18,0,ICE,.6,1,.8,1,20);
  for(let i=0;i<4;i++){
    const a=i*PI/2+PI/4;
    k.pipe([[0,1.95,0],[S(a)*.55,2.1,C(a)*.55],[S(a)*1.05,1.85,C(a)*1.05]],.025,GRY);
    k.la([[.02,.07],[.09,0],[0,.01]],S(a)*1.05,1.79,C(a)*1.05,TEA,0,16)
  }
  // leaves trailing from the ring
  k.fine(()=>{
    for(let i=0;i<16;i++){
      const a=(i+hash(i,5)*.6)/16*TAU,n=3+(hash(i,2)*4|0),r=R-.16;
      k.pipe([[S(a)*r,3.1,C(a)*r],[S(a)*(r-.06),3.1-n*.08,C(a)*(r-.06)],[S(a)*(r-.03),3.1-n*.16,C(a)*(r-.03)]],.012,'#5b8a3c');
      for(let j=0;j<n*2;j++)leaf(k,S(a)*(r-.04),3.08-j*.075,C(a)*(r-.04),.12+hash(j,i)*.06,.05,a+PI+(j%2?1.1:-1.1),-.25,.4,j%3?'#5c9c4a':'#86b85a',3)
    }
    for(let i=0;i<24;i++){const a=i/24*TAU;k.sp(.035,S(a)*(R+.25),3.76,C(a)*(R+.25),STL,0,1,.6,1,8)}
  })
}

/* ---- one quarter of the round bed. The middle of the dome is at -BED, -BED from its own middle ---- */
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
const spots=[[.72,.5],[1.12,.28],[1.12,.72],[1.5,.17],[1.5,.5],[1.5,.83]].map(([r,t])=>[C(t*PI/2)*r-BED,S(t*PI/2)*r-BED]);
ITEMS.domebed={n:'Dome bed',w:1.6,d:1.6,h:1.5,fixed:1,yield:2,grow:spots,gy:.5,mk(k){
  const s=quarter(IN,OUT,.12);
  s.holes.push(quarter(IN+.08,OUT-.08,.2));
  k.add(new T.ExtrudeGeometry(s,{depth:.48,bevelEnabled:true,bevelSize:.02,bevelThickness:.02,bevelSegments:2}).rotateX(-PI/2),WHT,0,k.m(0,.04,0),15);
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

/* ---- the oxygen generator: splits seawater, glows while it runs ---- */
ITEMS.oxygen={n:'Oxygen generator',w:1.8,d:1.15,h:2.3,out:1,mk(k){
  k.rb(1.8,.16,1.15,.1,0,.08,0,PET);
  k.bx(1.7,.03,.02,0,.1,.58,TEA,1);
  for(const s of[-1,1]){
    k.cy(.27,.27,1.4,s*.6,.88,-.1,WHT,0,34);
    k.sp(.27,s*.6,1.58,-.1,WHT,0,1,.6,1,28);
    for(const y of[.32,.8,1.35])k.to(.275,.024,s*.6,y,-.1,y==.8?COR:STL,0,PI/2,0,TAU,34);
    k.pipe([[s*.6,1.72,-.1],[s*.58,1.98,-.1],[s*.3,2.05,-.1],[s*.12,1.92,-.1]],.05,s>0?TEA:COR);
    k.pipe([[s*.6,.36,.16],[s*.5,.34,.3],[s*.2,.34,.24]],.04,GRY);
    k.sign('O2',.34,s*.6,1.08,.185,0,'#ffffff','#0b6f86')
  }
  // the glowing water between them, full of bubbles
  k.cy(.2,.2,1.35,0,.98,-.1,ICE,.6,28);
  k.gl(new T.CylinderGeometry(.27,.27,1.4,30,1,true),k.m(0,.98,-.1));
  for(const y of[.27,1.72])k.cy(.32,.32,.13,0,y,-.1,STL,0,30);
  k.la([[.3,1.78],[.26,1.9],[.12,2],[0,2.02]],0,0,-.1,WHT,0,28);
  k.fine(()=>{
    for(let i=0;i<14;i++)k.sp(.018+hash(i,2)*.022,S(i*2.4)*.21,.36+i*.095,-.1+C(i*2.4)*.21,'#f2ffff',.8,1,1,1,8);
    for(const x of[-.78,.78])for(const z of[-.45,.45])k.cy(.035,.035,.05,x,.18,z,STL,0,6)
  });
  // the round vent in front that the fan sits in
  k.cy(.3,.3,.2,0,.62,.36,DRK,0,34,PI/2);
  k.to(.3,.045,0,.62,.47,WHT,0,0,0,TAU,36);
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

return{dome,BED,R,RIM,TALL}
})();
