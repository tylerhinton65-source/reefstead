/* ---------- Grow plots you place yourself, and a pouch of seeds: what they look like ----------
   Tyler, Dec 29 2026: farming "where you place the plots and put the seeds in". The rules are in js/game/farming.js (what grows in a plot)
   and js/game/seeds.js (the seeds, and putting them in the soil). One global: PLOTS. Load after life.js and furniture.js.
   In ITEMS a plot is anything with `grow`: the places [x,z] where one plant each can stand, on soil that lies gy high.
   zoom: how big its plants are. nest(m,x,z): a place it clicks into in a farm dome (js/game/life.js).
   mk(k): the seed pouch, open side up, about .2 high. */
const PLOTS=(()=>{
const T=THREE,PI=Math.PI,TAU=PI*2,S=Math.sin,C=Math.cos,{hash}=MODELS,{ITEMS}=ROOMS;
const PEARL='#e3e9e6',TEAL='#7feee2',CORAL='#f8653c',BRASS='#c9a04e',INK='#26343a',SOIL='#4a3022',CLOTH=17,GLOSS=21;
// soft, dug-over soil: bumps with a few crumbs and pale little stones on it
const crumbs=(k,n,y,at)=>k.fine(()=>{
  for(let i=0;i<n;i++){
    const[x,z]=at(hash(i,3),hash(i,8));
    k.sp(.016+hash(i,1)*.022,x,y,z,i%5==4?'#b9a98c':i%3?'#5a3b2a':'#3c261a',0,1.3,.6,1,7)
  }
});
const wavy=(g,h)=>{
  const p=g.attributes.position;
  for(let i=0;i<p.count;i++)p.setY(i,p.getY(i)+h*S(p.getX(i)*19)*C(p.getZ(i)*17)+h*hash(p.getX(i)*9,p.getZ(i)*7));
  g.computeVertexNormals();
  return g
};

/* ---- a pot for one plant ---- */
ITEMS.potgrow={n:'Planter pot',w:.56,d:.56,h:.6,round:1,pot:1,grow:[[0,0]],gy:.4,mk(k){
  k.la([[0,.03],[.17,.03],[.19,.05],[.245,.33],[.275,.35],[.28,.42],[.262,.435],[.24,.42],[.232,.38],[0,.38]],0,0,0,CORAL,0,40,GLOSS);
  k.to(.249,.009,0,.31,0,TEAL,.9,PI/2,0,TAU,40);
  k.add(wavy(new T.CircleGeometry(.236,24).rotateX(-PI/2),.008),SOIL,0,k.m(0,.396,0),20);
  k.cy(.21,.19,.03,0,.015,0,INK,0,32);
  crumbs(k,14,.4,(u,v)=>[S(u*TAU)*.2*Math.sqrt(v),C(u*TAU)*.2*Math.sqrt(v)])
}};

/* ---- a square one for nine plants ---- */
const SIDE=1.5,ROW=[-.46,0,.46];
ITEMS.plotsq={n:'Square plot',w:SIDE,d:SIDE,h:.75,grow:ROW.flatMap(z=>ROW.map(x=>[x,z])),gy:.44,mk(k){
  const rim=(w,r)=>{
    const s=new T.Shape,h=w/2;
    s.moveTo(-h+r,-h);
    for(const[x,y,a]of[[h-r,-h+r,-PI/2],[h-r,h-r,0],[-h+r,h-r,PI/2],[-h+r,-h+r,PI]])s.absarc(x,y,r,a,a+PI/2);
    return s
  };
  const s=rim(SIDE-.05,.2);
  s.holes.push(new T.Path(rim(SIDE-.23,.13).getPoints(6)));
  k.add(new T.ExtrudeGeometry(s,{depth:.37,bevelEnabled:true,bevelSize:.022,bevelThickness:.022,bevelSegments:3,curveSegments:8}).rotateX(-PI/2),PEARL,0,k.m(0,.08,0),GLOSS);
  k.add(wavy(new T.PlaneGeometry(SIDE-.24,SIDE-.24,26,26).rotateX(-PI/2),.012),SOIL,0,k.m(0,.43,0),20);
  // a glowing line round it, a coral corner on each side, and brass feet
  for(let i=0;i<4;i++)k.at(0,0,0,i*PI/2,()=>{
    k.bx(SIDE-.44,.018,.012,0,.3,SIDE/2-.002,TEAL,1);
    k.rb(.3,.075,.02,.03,0,.2,SIDE/2-.003,CORAL,0,0,GLOSS);
    k.cy(.05,.035,.08,SIDE/2-.16,.04,SIDE/2-.16,BRASS,0,18,0,0,0,2)
  });
  // the drip line: a thin hose between the rows, with a drop hanging at every plant
  for(const x of[-.23,.23])k.pipe([[x,.35,-SIDE/2+.09],[x,.465,-SIDE/2+.14],[x,.462,0],[x,.465,SIDE/2-.14],[x,.42,SIDE/2-.12]],.011,INK);
  k.fine(()=>{for(const x of[-.23,.23])for(const z of ROW)k.sp(.013,x,.47,z,TEAL,.7,1,1,1,8)});
  crumbs(k,44,.44,(u,v)=>[(u-.5)*1.2,(v-.5)*1.2])
}};

/* ---- a quarter of a ring. Four of them click round the water mast of a farm dome; one by itself fits a corner ---- */
const Q=ITEMS.domebedbig,INNER=1.05,OUTER=3,GAP=.45,FROM=1.725; // the same shape as the beds of older domes (quarterBed in js/life.js)
const pts=[];
for(let i=0;i<4;i++)for(let j=0;j<7;j++){
  const r=INNER+.02+(OUTER-INNER-.04)*i/3,e=Math.asin((GAP+.01)/r),t=e+(PI/2-2*e)*j/6;
  pts.push([C(t)*r-FROM,S(t)*r-FROM])
}
ITEMS.plotq={...Q,n:'Quarter plot',fixed:0,quarter:1,pts,arc(x,z,g){
  x+=FROM;
  z+=FROM;
  const r=Math.hypot(x,z);
  return r>INNER-g&&r<OUTER+g&&Math.min(x,z)>GAP-g
}};

/* ---- for the sea floor: a round plot under a glass bell, so land plants can grow down here ---- */
const BELL=1.16,TALL=1.5;
ITEMS.seaplot={n:'Glass garden',w:2.7,d:2.7,h:2.3,out:1,round:1,legs:1,zoom:.95,
  grow:[[0,0],...Array.from({length:6},(_,i)=>[S(i*TAU/6)*.7,C(i*TAU/6)*.7])],gy:.5,mk(k){
    const up=.46;
    k.la([[0,.14],[1.02,.14],[1.16,.2],[1.27,.34],[1.28,.43],[1.24,.48],[1.19,.485],[1.17,.46],[0,.46]],0,0,0,PEARL,0,64,GLOSS);
    k.to(1.283,.014,0,.36,0,TEAL,1,PI/2,0,TAU,72);
    k.add(wavy(new T.RingGeometry(0,1.13,48,8).rotateX(-PI/2),.014),SOIL,0,k.m(0,.485,0),20);
    crumbs(k,46,.5,(u,v)=>[S(u*TAU)*1.05*Math.sqrt(v),C(u*TAU)*1.05*Math.sqrt(v)]);
    // stubby feet that reach into the sand
    for(let i=0;i<5;i++){const a=i/5*TAU+.3;k.cy(.1,.13,.9,S(a)*.88,-.25,C(a)*.88,'#8399a0',0,18);k.cy(.17,.19,.07,S(a)*.88,.02,C(a)*.88,BRASS,0,20,0,0,0,2)}
    // the bell: clear glass, brass ribs, and a lamp at the top that shines on the plants
    k.gl(new T.SphereGeometry(BELL,48,20,0,TAU,0,PI/2),k.m(0,up,0,0,0,0,1,TALL/BELL,1));
    k.to(BELL,.03,0,up+.03,0,BRASS,0,PI/2,0,TAU,64,2);
    for(let i=0;i<3;i++){
      const P=[],a=i*PI/3;
      for(let j=0;j<=16;j++){const t=-PI/2+PI*j/16;P.push([S(t)*S(a)*(BELL+.012),up+C(t)*(TALL+.012),S(t)*C(a)*(BELL+.012)])}
      k.pipe(P,.015,BRASS)
    }
    k.cy(.2,.24,.07,0,up+TALL+.01,0,PEARL,0,30);
    k.cy(.15,.15,.03,0,up+TALL-.05,0,'#ffe9c4',1,28);
    k.to(.07,.016,0,up+TALL+.1,0,BRASS,0,0,0,TAU,24,2);
    k.lamp(0,up+TALL-.14,0,'#ffdcae',1.3);
    // a small brass gauge at the front
    k.at(0,.3,1.285,0,()=>{k.cy(.085,.085,.03,0,0,0,BRASS,0,24,PI/2,0,0,2);k.cy(.068,.068,.006,0,0,.017,'#f1f5ee',.2,24,PI/2);k.bx(.008,.05,.004,.012,.012,.022,CORAL,.2,0,0,-.6)})
  }};

/* ---- the seed pouch: soft cloth, open at the top, a cord with a wooden bead, and seeds in it ---- */
const GRAIN={corn:'#f2c53a',wheat:'#d9aa52',tomato:'#efd9a8',orange:'#f3e9cf',apple:'#7a4a2a',lemon:'#f0e6bd',carrot:'#b98a55',berry:'#d8a24a',lettuce:'#e9e2cf',gold:'#f7c948'};
function pouch(k,c='corn'){
  const n=36,m=14,P=[[.045,0],[.072,.012],[.086,.05],[.084,.09],[.064,.125],[.056,.14],[.066,.158],[.077,.172]];
  const at=v=>{const u=v*(P.length-1),i=Math.min(P.length-2,Math.floor(u)),t=u-i;return[P[i][0]+(P[i+1][0]-P[i][0])*t,P[i][1]+(P[i+1][1]-P[i][1])*t]};
  for(const inside of[0,1]){
    const g=new T.CylinderGeometry(1,1,1,n,m,true),p=g.attributes.position,q=g.index.array;
    for(let i=0;i<p.count;i++){
      const v=p.getY(i)+.5,a=Math.atan2(p.getX(i),p.getZ(i)),[r,y]=at(v),fold=1+.07*S(a*9)*Math.max(0,(v-.45)/.55)+.02*S(a*4+v*5),R=(r-inside*.003)*fold;
      p.setXYZ(i,S(a)*R,y,C(a)*R)
    }
    if(inside)for(let i=0;i<q.length;i+=3)[q[i],q[i+1]]=[q[i+1],q[i]];
    g.computeVertexNormals();
    k.add(g,inside?'#a98455':'#d8b987',0,null,CLOTH)
  }
  k.cy(.05,.04,.012,0,.004,0,'#c4a26c',0,28,0,0,0,CLOTH);
  k.to(.0585,.0042,0,.139,0,CORAL,0,PI/2,0,TAU,40);
  k.pipe([[.055,.138,.018],[.078,.128,.03],[.09,.1,.035],[.093,.075,.034]],.003,CORAL);
  k.sp(.0095,.093,.068,.034,'#8a5a34',0,1,1.15,1,14);
  // a leaf stitched on the front
  k.add(new T.SphereGeometry(.022,16,8),'#5fa850',0,k.m(0,.062,.0845,0,0,.5,.62,1.15,.12),CLOTH);
  k.cy(.056,.05,.02,0,.142,0,GRAIN[c],0,24);
  for(let i=0;i<34;i++){const a=i*2.4,r=.052*Math.sqrt(i/34);k.sp(.0088,S(a)*r,.155+.006*hash(i,2)-r*.06,C(a)*r,GRAIN[c],0,1,.62,1.25,8,a,0)}
}
ITEMS.pouch={n:'Seed pouch',w:.7,d:.7,h:.8,mk(k){const o=k.o;k.o=o.clone().multiply(k.m(0,.05,0,.28,.4,0,3.4,3.4,3.4));pouch(k);k.o=o}};

Object.assign(FURNITURE.COST,{potgrow:[0,2,0],plotsq:[1,3,0],plotq:[2,4,0],seaplot:[4,6,1]});
// a find at a landmark: a small sack with those seeds in it, big enough to see (js/loot.js)
const sack=(k,c)=>{const o=k.o;k.o=o.clone().multiply(k.m(0,-.16,0,0,0,0,2.1,2.1,2.1));pouch(k,c);k.o=o};
return{pouch,sack,GRAIN,NEW:['plotq','plotsq','potgrow','seaplot']}
})();
