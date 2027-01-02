/* Things for the outside of the base: radar dish, lamps, garden beds, TV tower and billboards. Only shapes and prices are here.
   How they light up, turn and change is in js/game/outside.js, what is on the screens in js/ads.js. They are items (ROOMS.ITEMS) with extra marks:
   sea: only goes outside. It may stand on the sea floor, a foundation or a flat roof
   free: needs no power and gets no cable    steep: how uneven the sea floor under it may be
   scr: screens, [x, y, z, width, height, turn, 0 for an ad or 1 for the news line, which ad it starts with]
   glow: its light, {at: where the lamp is, r: size of the bright patch on the sand, beam: [direction, length, width at the end]}
   gap: how far in from its floor size it is solid at a height, so you can swim under a billboard */
const YARD=(()=>{
const T=THREE,PI=Math.PI,TAU=PI*2,S=Math.sin,C=Math.cos;
const{Kit,hash,C:{HUL,WHT,GRY,STL,DRK,PET,COR,TEA,AMB,YEL,RED,LIM,PNK,VIO}}=MODELS,I=ROOMS.ITEMS;
const INK='#10222b',SOIL='#4a3022';

/* one plant or coral from the reef's own kinds (PLACES.species), painted and put in a bed */
function grow(k,id,x,y,z,s,c,ry=0){
  const q=new Kit,A=q.A,b=k.cur,v=b.p.length/3,t=new T.Color(c);
  q.o=k.o.clone().multiply(k.m(x,y,z,0,ry,0,s,s,s));
  PLACES.species[id].mk(q);
  for(let i=0;i<A.n.length;i+=3){
    const l=Math.hypot(A.n[i],A.n[i+1],A.n[i+2])||1;
    b.n.push(A.n[i]/l,A.n[i+1]/l,A.n[i+2]/l);
    b.c.push(A.c[i]*t.r,A.c[i+1]*t.g,A.c[i+2]*t.b)
  }
  for(const[n,L]of[['p',A.p],['m',A.m],['u',A.u]])for(const a of L)b[n].push(a);
  for(const a of A.i)b.i.push(a+v)
}
// everything in f, tilted as well as turned
const tilt=(k,x,y,z,rx,ry,f)=>{const o=k.o;k.o=o.clone().multiply(k.m(x,y,z,rx,ry));f();k.o=o};
const bolts=(k,n,r,y,s=.04)=>k.fine(()=>{for(let i=0;i<n;i++){const a=i/n*TAU;k.cy(s,s,s,S(a)*r,y,C(a)*r,DRK,0,6)}});

/* ---- radar dish ---- */
I.radar={n:'Radar dish',w:2.6,d:2.6,h:4.4,out:1,sea:1,stop:1,mk(k){
  k.la([[1.2,-.7],[1.2,.1],[1.12,.26],[.95,.34],[0,.34]],0,0,0,PET,0,40);
  k.to(1.13,.045,0,.27,0,COR,0,PI/2,0,TAU,48);
  k.la([[.72,.34],[.6,.5],[.42,.9],[.34,1.55],[.46,1.66],[.46,1.8],[0,1.8]],0,0,0,HUL,0,36);
  k.la([[.375,1.2],[.36,1.42]],0,0,0,YEL,0,36);
  bolts(k,10,.86,.36);
  k.fine(()=>{
    k.rb(.5,.62,.26,.05,0,.75,.55,GRY);
    k.bx(.3,.16,.02,0,.86,.69,'#0a4450',.6);
    for(let i=0;i<3;i++)k.bx(.05,.05,.02,-.1+i*.1,.62,.69,[LIM,AMB,TEA][i],1);
    for(const s of[-1,1])k.pipe([[s*.4,1,.1],[s*.66,.7,.1],[s*.8,.32,.12]],.04,s>0?COR:DRK)
  })
},dyn:[{mk(k){
  k.cy(.44,.44,.1,0,1.86,0,DRK,0,32);
  k.la([[.38,1.9],[.38,2.1],[.3,2.22],[0,2.24]],0,0,0,HUL,0,32);
  for(const s of[-1,1])k.st([s*.2,2.05,-.1],[s*.36,2.95,-.32],.075,STL,14);
  k.cy(.09,.09,.95,0,2.95,-.32,COR,0,20,0,0,PI/2);
  k.rb(.5,.5,.42,.06,0,2.92,-.66,PET);
  tilt(k,0,2.95,-.2,PI/2-.42,0,()=>{
    // a thin bowl with a rolled edge, ribs behind it and the horn out in front
    const R=1.5,h=r=>r*r*.24,P=[],B=[];
    for(let i=0;i<=12;i++){const r=i/12*R;P.push([r,h(r)]);B.unshift([r,h(r)-.045])}
    k.la([...P,...B],0,0,0,WHT,0,56,0);
    k.to(R,.04,0,h(R)-.02,0,COR,0,PI/2,0,TAU,56);
    for(const r of[.55,1.05])k.to(r,.012,0,h(r)+.004,0,GRY,0,PI/2,0,TAU,48);
    for(let i=0;i<10;i++){
      const a=i/10*TAU,L=[];
      for(let j=1;j<6;j++){const r=j/5*R*.97;L.push([S(a)*r,h(r)-.07,C(a)*r])}
      k.pipe(L,.03,STL)
    }
    k.cy(.32,.22,.2,0,-.1,0,STL,0,24);
    for(let i=0;i<3;i++){const a=i/3*TAU+.5;k.st([S(a)*1.12,h(1.12),C(a)*1.12],[S(a)*.07,1.08,C(a)*.07],.022,GRY,10)}
    k.la([[0,.9],[.13,.9],[.1,1.02],[.07,1.18],[0,1.2]],0,0,0,COR,0,24);
    k.lamp(0,1.26,0,RED,2.2)
  })
},an(m,t){m.rotation.y=t*.55}}]};

/* ---- lamps ---- */
I.lampo={n:'Sea lamp',w:.7,d:.7,h:3.4,out:1,sea:1,free:1,glow:{at:[0,2.62,.62],r:5,c:0},mk(k){
  k.la([[.34,-.5],[.34,.02],[.3,.12],[.2,.2],[0,.2]],0,0,0,PET,0,28);
  k.la([[.13,.2],[.09,.42],[.065,.7]],0,0,0,HUL,0,24);
  k.to(.1,.025,0,.42,0,COR,0,PI/2,0,TAU,28);
  k.pipe([[0,.6,0],[0,1.6,0],[0,2.7,0],[0,3.16,.12],[0,3.3,.38],[0,3.14,.6],[0,3,.62]],.055,HUL);
  k.la([[0,.16],[.05,.15],[.08,.06],[.26,-.02],[.3,-.09],[.27,-.1],[0,-.06]],0,2.93,.62,PET,0,32);
  k.la([[0,-.5],[.13,-.46],[.2,-.32],[.19,-.16],[.15,-.07]],0,2.93,.62,'#fff1d6',1,28);
  for(let i=0;i<4;i++){const a=i/4*TAU+PI/4,q=[];for(const[r,y]of[[.17,-.08],[.225,-.2],[.23,-.34],[.14,-.5],[.02,-.55]])q.push([S(a)*r,2.93+y,.62+C(a)*r]);k.pipe(q,.014,STL)}
  k.sp(.035,0,2.36,.62,COR);
  bolts(k,6,.26,.17,.03)
}};
I.lampp={n:'Path light',w:.4,d:.4,h:.8,out:1,sea:1,free:1,glow:{at:[0,.62,0],r:2.6,c:0},mk(k){
  k.la([[.19,-.4],[.19,.02],[.15,.08],[0,.08]],0,0,0,PET,0,24);
  k.la([[.07,.06],[.06,.52]],0,0,0,HUL,0,20);
  k.la([[.06,.5],[.1,.52],[.1,.66],[.05,.68]],0,0,0,'#fff1d6',1,24);
  k.la([[.08,.67],[.22,.66],[.2,.72],[.09,.82],[0,.84]],0,0,0,HUL,0,28);
  k.to(.215,.014,0,.67,0,COR,0,PI/2,0,TAU,28)
}};
// it shines away from whoever puts it down, so aim it at a wall
I.flood={n:'Floodlight',w:.9,d:.8,h:1.2,out:1,sea:1,free:1,glow:{at:[0,.72,-.32],r:1.9,c:0,beam:[[0,.6,-.8],8,1.9]},mk(k){
  k.rb(.84,.16,.6,.08,0,.06,0,PET);
  k.rb(.5,.4,.34,.05,0,-.15,0,PET);
  for(const s of[-1,1]){k.st([s*.36,.1,0],[s*.36,.72,0],.045,STL,14);k.cy(.08,.08,.08,s*.38,.7,0,COR,0,20,0,0,PI/2)}
  tilt(k,0,.7,0,-(PI/2-.62),0,()=>{ // the drum points along the beam
    k.la([[0,-.32],[.16,-.31],[.25,-.2],[.27,.2],[.34,.34],[.34,.42],[.3,.42],[.28,.36]],0,0,0,HUL,0,36);
    k.la([[.29,.35],[0,.35]],0,0,0,'#fff6e2',1,36);
    k.to(.33,.026,0,.42,0,COR,0,PI/2,0,TAU,40);
    k.fine(()=>{for(let i=0;i<5;i++)k.to(.275,.014,0,-.12+i*.06,0,DRK,0,PI/2,0,TAU,32);for(const s of[-.12,0,.12])k.cy(.01,.01,.6,s,.43,0,STL,0,8,PI/2)})
  })
}};

/* ---- garden beds ---- */
const GB=[ // kind, x, z, size, colour
  ['anem',-1.15,.12,.95,PNK],['fern',-.72,-.2,.85,'#5fae3e'],['star',-.42,.22,.75,'#ff9a3c'],['tubes',0,-.14,1.05,'#ffd34d'],['anem',.42,.16,.85,'#9be0ff'],
  ['fern',.78,-.18,.95,'#3f9b6a'],['star',1.14,.14,.8,'#ff5f7d'],['frill',-.95,-.26,.5,'#c98bf5'],['frill',.36,-.28,.45,'#ff8a5c'],['glowg',.74,.24,.7,'#5fffe0'],['glowg',-.08,.28,.6,'#b48bff']
];
I.gbed={n:'Garden bed',w:3,d:1.1,h:1.3,out:1,sea:1,free:1,steep:1,mk(k){
  const s=new T.Shape,a=1.5,b=.55,r=.2,box=(p,a,b,r)=>{p.moveTo(-a+r,-b);p.lineTo(a-r,-b);p.absarc(a-r,-b+r,r,-PI/2,0);p.lineTo(a,b-r);p.absarc(a-r,b-r,r,0,PI/2);p.lineTo(-a+r,b);p.absarc(-a+r,b-r,r,PI/2,PI);p.lineTo(-a,-b+r);p.absarc(-a+r,-b+r,r,PI,PI*1.5);return p};
  box(s,a-.04,b-.04,r);
  s.holes.push(box(new T.Path,a-.15,b-.15,.1));
  k.add(new T.ExtrudeGeometry(s,{depth:1.3,bevelEnabled:true,bevelSize:.03,bevelThickness:.03,bevelSegments:2,curveSegments:8}).rotateX(-PI/2),HUL,0,k.m(0,-.88,0),0);
  const g=new T.PlaneGeometry(2.74,.84,30,10).rotateX(-PI/2),p=g.attributes.position;
  for(let i=0;i<p.count;i++)p.setY(i,.05*C(p.getX(i)*2.1)*C(p.getZ(i)*3.2)+.03*hash(p.getX(i)*9,p.getZ(i)*7));
  g.computeVertexNormals();
  k.add(g,SOIL,0,k.m(0,.36,0),20);
  for(const z of[-1,1])k.bx(2.4,.04,.02,0,.2,z*.545,TEA,1);
  k.fine(()=>{for(let i=0;i<14;i++)k.sp(.04+hash(i,2)*.05,(hash(i,3)-.5)*2.5,.4,(hash(i,4)-.5)*.7,i%3?'#cbb98f':'#8d9aa0',0,1.2,.7,1,9)})
},pl(k){for(const[t,x,z,s,c]of GB)grow(k,t,x,.4,z,s,c,x*7)}};
I.gpot={n:'Round planter',w:1.7,d:1.7,h:3.2,out:1,sea:1,free:1,steep:1,mk(k){
  k.la([[.6,-.9],[.62,0],[.84,.42],[.88,.5],[.84,.56],[.74,.54],[.72,.44]],0,0,0,HUL,0,44,0);
  k.to(.735,.03,0,.24,0,TEA,1,PI/2,0,TAU,44);
  k.to(.87,.028,0,.5,0,COR,0,PI/2,0,TAU,44);
  k.la([[.76,.44],[.6,.5],[.3,.55],[0,.56]],0,0,0,SOIL,0,28,20);
  k.fine(()=>{for(let i=0;i<9;i++){const a=i*2.4,r=.25+hash(i,2)*.4;k.sp(.05+hash(i,3)*.05,S(a)*r,.55,C(a)*r,i%3?'#cbb98f':'#8d9aa0',0,1.2,.7,1,9)}})
},pl(k){
  for(let i=0;i<3;i++){const a=i/3*TAU;grow(k,'kelp',S(a)*.16,.5,C(a)*.16,.34+i*.05,['#8fbf4a','#6fae55','#a7b84a'][i],a)}
  for(let i=0;i<7;i++){const a=i/7*TAU+.3;grow(k,['anem','star','fern','anem','frill','fern','star'][i],S(a)*.52,.5,C(a)*.52,[.75,.6,.6,.7,.42,.55,.65][i],['#ff8fb4','#ffb03c','#4fa35a','#8fe3ff','#c98bf5','#7bbf45','#ff6f5c'][i],a)}
}};

/* ---- TV tower: four legs that lean in, a deck half way, dishes and a mast ---- */
const TH=13,leg=y=>1.62-1.2*Math.min(1,y/TH);
I.tvt={n:'TV tower',w:3.6,d:3.6,h:19,out:1,sea:1,stop:1,steep:1.6,gap:y=>Math.max(0,Math.min(1.55,y/TH*1.2)),mk(k){
  const Y=[0,2.6,5,7.2,9.2,11.1,TH],P=(i,y)=>{const a=i*PI/2+PI/4,r=leg(y)*1.414;return[S(a)*r*.99,y,C(a)*r*.99]};
  for(let i=0;i<4;i++){
    k.st(P(i,-1.6),P(i,TH),.1,HUL,16);
    const[x,,z]=P(i,0);
    k.cy(.24,.34,.4,x,.08,z,PET,0,24);
    k.cy(.3,.3,1.6,x,-.9,z,PET,0,18);
    k.to(.25,.03,x,.26,z,COR,0,PI/2,0,TAU,24)
  }
  for(let j=0;j<Y.length;j++)for(let i=0;i<4;i++){
    if(j)k.st(P(i,Y[j]),P(i+1,Y[j]),.055,j%2?COR:HUL,12);
    if(j<Y.length-1){k.st(P(i,Y[j]+.1),P(i+1,Y[j+1]),.034,STL,8);k.st(P(i+1,Y[j]+.1),P(i,Y[j+1]),.034,STL,8)}
  }
  k.la([[.4,7.2],[1.32,7.32],[1.38,7.4],[1.38,7.48],[.4,7.48]],0,0,0,PET,0,36);
  k.to(1.37,.022,0,7.4,0,TEA,1,PI/2,0,TAU,44);
  k.ring(1.3,7.48,16,0,0,GRY,.5);
  for(const[a,y,r]of[[.3,8.3,.62],[2.5,8.7,.5],[4.4,8.1,.56]])k.at(S(a)*.98,y-.95,C(a)*.98,a,()=>k.dish(0,0,0,r));
  k.la([[0,14.1],[.34,14.05],[.46,13.9],[.5,13.1],[.42,13],[0,12.95]],0,0,0,HUL,0,32);
  k.la([[.51,13.42],[.505,13.66]],0,0,0,TEA,1,32);
  k.la([[.16,14],[.1,15.6],[.05,18.5],[0,18.52]],0,0,0,HUL,0,20);
  for(let i=0;i<4;i++)k.cy(.155-.022*i,.16-.022*i,.42,0,14.6+i*.9,0,COR,0,20);
  k.fine(()=>{
    for(let i=0;i<5;i++){const a=i*1.3;k.st([0,15+i*.62,0],[S(a)*.5,15+i*.62,C(a)*.5],.018,STL,6);k.bx(.03,.5,.03,S(a)*.5,15+i*.62,C(a)*.5,GRY,0,a)}
    k.ladder(0,0,.2,7.2)
  });
  k.rb(1.1,1.1,.7,.08,0,.5,0,PET);
  k.bx(.7,.3,.02,0,.72,.36,'#0a4450',.6)
},dyn:[
  {mk(k){k.lamp(0,18.62,0,RED,6);for(let i=0;i<4;i++){const a=i*PI/2+PI/4;k.lamp(S(a)*1.42,7.62,C(a)*1.42,RED,1.8)}},an(m,t){m.visible=t%2<1.1}},
  {mk(k){for(let i=0;i<4;i++){const a=i*PI/2+PI/4,r=leg(TH)*1.45;k.lamp(S(a)*r,TH,C(a)*r,AMB,2)}},an(m,t){m.visible=t%2>.9}}
]};

/* ---- billboards ---- */
I.bill={n:'Billboard',w:6.8,d:1.3,h:6.6,out:1,sea:1,stop:1,steep:1.8,gap:y=>y<2.3?9:0,scr:[[0,4.5,.25,6.3,3.15,0,0,0]],mk(k){
  for(const s of[-1,1]){
    k.la([[.44,-2],[.42,.1],[.3,.22],[0,.22]],s*2,0,-.1,PET,0,28);
    k.cy(.15,.17,5.4,s*2,2.8,-.1,HUL,0,24);
    k.to(.19,.03,s*2,.55,-.1,COR,0,PI/2,0,TAU,28);
    k.st([s*2,.5,-.1],[s*2,2.6,-.55],.06,STL,12)
  }
  k.rb(6.76,3.58,.34,.08,0,4.5,.02,PET);
  // a frame round the screen, and a dark face for when the power is out
  k.bx(6.36,3.2,.04,0,4.5,.2,INK,0,0,0,0,21);
  for(const s of[-1,1]){k.rb(6.8,.2,.5,.06,0,4.5+s*1.71,.08,HUL);k.rb(.2,3.3,.5,.06,s*3.3,4.5,.08,HUL)}
  k.rb(6.4,.08,.7,.03,0,2.52,.62,STL);
  for(const x of[-2.6,0,2.6])k.bx(.07,.26,.34,x,2.62,.18,STL);
  k.rail([[-3.1,2.56,.94],[3.1,2.56,.94]],.4);
  for(let i=0;i<4;i++){const x=-2.4+i*1.6;k.pipe([[x,6.28,.05],[x,6.55,.3],[x,6.55,.75]],.028,STL);k.la([[0,.06],[.065,.035],[.115,-.06],[.13,-.06],[.08,.05],[0,.08]],x,6.5,.78,COR,0,20);k.lamp(x,6.42,.78,AMB,1.7)}
  k.fine(()=>{
    for(let i=0;i<5;i++)k.bx(.07,3.2,.1,-2.6+i*1.3,4.5,-.2,STL);
    for(const y of[3.5,5.5])k.bx(6.2,.07,.12,0,y,-.24,STL);
    k.ladder(2.6,-.5,.1,6);
    for(const y of[3.1,4.5,5.7])for(const s of[-1,1])k.bx(.04,.04,.36,2.6+s*.2,y,-.36,STL);
    for(let i=0;i<9;i++)for(const s of[-1,1])k.cy(.03,.03,.03,-3+i*.75,4.5+s*1.71,.34,DRK,0,8,PI/2)
  })
}};
I.billt={n:'Screen tower',w:5.2,d:2,h:12.4,out:1,sea:1,stop:1,steep:1.6,
  scr:[0,1].flatMap(s=>[[0,3.55,1,4.5,2.25,0,0,0],[0,6.65,1,4.5,2.25,0,0,3],[0,9.55,1,4.5,2.25,0,0,6],[0,5.1,1.04,4.5,.42,0,1,0]].map(q=>s?[-q[0],q[1],-q[2],q[3],q[4],PI,q[6],q[7]+1]:q)),mk(k){
  k.rb(5.2,.5,2,.2,0,.1,0,PET);
  k.rb(4.9,1.8,1.7,.2,0,-.9,0,PET);
  k.rb(4.6,2,1.5,.12,0,1.3,0,HUL);
  k.rb(4.7,8.6,1.84,.1,0,6.55,0,INK,0,0,21);
  for(const s of[-1,1]){
    // glowing fins up both sides
    k.rb(.34,10,2.08,.1,s*2.47,6.1,0,HUL);
    for(const[z,c]of[[-.5,PNK],[0,TEA],[.5,AMB]])k.bx(.04,9.2,.07,s*2.65,6.1,z,c,1);
    for(const y of[2.32,4.82,5.38,8.1,10.8])k.rb(4.7,.1,.1,.03,0,y,s*.97,STL);
    k.sign('REEF SQUARE',4,0,11.55,s*.62,s>0?0:PI,AMB,'#14323d');
    k.rb(1.1,1.7,.06,.02,0,1.3,s*.77,PET);
    k.fine(()=>{k.bx(.1,.1,.04,.36,1.3,s*.81,LIM,1);for(let i=0;i<6;i++)for(const q of[-1,1])k.cy(.045,.045,.05,q*(.95+i*.24),1.95,s*.77,i%2?AMB:COR,1,12,PI/2)})
  }
  k.rb(4.9,.22,2,.08,0,11,0,HUL);
  k.rb(4.3,1.1,1.1,.12,0,11.6,0,PET);
  for(const x of[-1.9,0,1.9])k.lamp(x,12.32,0,[COR,TEA,PNK][(x+1.9)/1.9],2.6)
}};

/* what shows where in the build list, and what each costs in iron, sand and copper */
const TABS={out:['Lights and gardens','lampp','lampo','flood','gbed','gpot'],show:['Signs and masts','bill','billt','tvt','radar']};
const COST={lampp:[1,1,0],lampo:[1,1,1],flood:[1,1,1],gbed:[1,3,0],gpot:[1,2,0],radar:[4,1,3],bill:[5,3,3],billt:[9,6,6],tvt:[12,2,4]};
return{TABS,COST}
})();
