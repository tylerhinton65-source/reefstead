/* The workshop that makes goods for the shops. One global: WORKKIT.
   It is a long room that comes furnished (`kit`, like the rooms in venues.js). The rules are in js/game/goods.js (GOODS), which also moves
   the parts in `maker.dyn`: the arm on its rail, and the goods on the belt. Goods are clothes, books, toys and plants: what the shops sell. */
const WORKKIT=(()=>{
const T=THREE,PI=Math.PI,TAU=PI*2,S=Math.sin,C=Math.cos,{GRY,STL,DRK,COR,TEA,AMB}=MODELS.C,{PIECES,ITEMS}=ROOMS;
const PEARL='#e3e8e6',INK='#1d3a48',AQUA='#7feee2',WARM='#ffdfa8',PINK='#d9789a',OCHRE='#e0a63c',NAVY='#2f4d6b',CREAM='#f1e8d4',SAGE='#7fa07a',GLOSS=21,RUBBER=18,CLOTH=17;
const BELT=.93,RAIL=2.12,FROM=.05,TO=1.5; // heights of the belt and the rail, and where on the belt goods appear and leave
const hash=MODELS.hash;

/* ---- one of each thing, standing on y=0 ---- */
const WARES=[
  k=>{ // folded clothes
    for(let i=0;i<3;i++)k.rb(.24-i*.01,.045,.18,.02,0,.024+i*.047,0,[NAVY,OCHRE,PINK][i],i*.06,0,CLOTH);
  },
  k=>{ // books
    for(let i=0;i<3;i++){k.rb(.19,.04,.14,.006,0,.022+i*.043,0,[COR,SAGE,NAVY][i],i*.16-.1);k.bx(.175,.028,.146,.008,.022+i*.043,0,CREAM,0,i*.16-.1)}
  },
  k=>{ // a toy submarine
    k.sp(.085,0,.09,0,'#ffb52e',0,1.4,.9,.9,20,GLOSS);
    k.cy(.03,.036,.06,0,.18,0,'#ffb52e',0,16);
    k.sp(.034,.1,.1,0,'#bdf3ee',.25,.7,1,1,12);
    k.to(.045,.01,-.13,.09,0,COR,0,0,PI/2,TAU,16)
  },
  k=>{ // a small plant in a pot
    k.la([[0,0],[.045,0],[.062,.08],[.068,.085],[.05,.08],[0,.07]],0,0,0,COR,0,20,GLOSS);
    for(let i=0;i<9;i++){const a=i*2.4,q=.02+hash(i,1)*.03;k.st([0,.08,0],[S(a)*q*1.6,.17+hash(i,2)*.06,C(a)*q*1.6],.004,'#4a7a35',4);k.sp(.026,S(a)*q*1.7,.18+hash(i,2)*.06,C(a)*q*1.7,i%4?SAGE:'#f3b4c6',0,1,.6,1,8)}
  }
];
// what is in one bin of the shelves
function wares(){
  const k=new MODELS.Kit;
  k.indoor=true;
  for(let i=0;i<4;i++)k.at((i%2-.5)*.3,.05,((i>>1)-.5)*.32,.2*(i%2-.5),()=>WARES[i](k));
  k.bx(.6,.03,.64,0,.035,0,CREAM);
  return k
}

/* ---- the machine: ore in on the left, a press with a window in the middle, a belt to the right, and an arm over it ---- */
function maker(k){
  const D=1.1;
  k.rb(3.2,.1,D+.1,.05,0,.05,0,INK);
  k.rb(3.1,.62,D-.06,.08,0,.42,0,PEARL,0,0,GLOSS);
  k.bx(3.02,.02,.012,0,.66,D/2-.028,AQUA,.95);
  k.rb(3.2,.07,D,.03,0,.77,0,GRY,0,0,GLOSS);
  k.fine(()=>{
    for(let i=0;i<4;i++){
      const x=-1.14+i*.76;
      k.rb(.68,.4,.014,.02,x,.38,D/2-.03,'#d5dcda',0,0,GLOSS);
      k.st([x-.12,.52,D/2-.01],[x+.12,.52,D/2-.01],.012,STL,8)
    }
  });
  // the hopper: a glass bowl with ore of all three kinds
  k.la([[.3,.8],[.32,.86],[.2,.98],[.18,1.0]],-1.18,0,0,DRK,0,32);
  k.gl(new T.CylinderGeometry(.42,.2,.62,32,1,true),k.m(-1.18,1.32,0));
  k.to(.42,.026,-1.18,1.63,0,STL,0,PI/2,0,TAU,40);
  k.to(.205,.02,-1.18,1.02,0,AMB,.9,PI/2,0,TAU,30);
  for(let i=0;i<46;i++){
    const u=i/46,h=1.03+u*.42,r=(.17+(h-1.01)*.33)*Math.sqrt(hash(i,3)),a=i*2.4;
    k.add(new T.IcosahedronGeometry(.05+hash(i,7)*.025,1),['#c2552f','#e3c67c','#2a9f83'][i%3],.08,k.m(-1.18+S(a)*r,h,C(a)*r,hash(i,4)*6,hash(i,5)*6),13)
  }
  // the pipe from the hopper into the press
  k.pipe([[-1.18,.86,-.2],[-1.18,.98,-.42],[-.8,1.5,-.42],[-.62,1.62,-.2]],.07,COR);
  // the press
  k.rb(.84,1.0,.92,.12,-.42,1.29,0,PEARL,0,0,GLOSS);
  k.rb(.9,.12,.98,.05,-.42,1.84,0,COR,0,0,GLOSS);
  k.rb(.5,.42,.03,.08,-.42,1.4,.462,INK);
  k.bx(.4,.32,.012,-.42,1.4,.482,WARM,.95);
  k.fine(()=>{
    for(let i=0;i<4;i++)k.bx(.4,.012,.016,-.42,1.28+i*.08,.49,INK);
    for(let i=0;i<3;i++)k.cy(.024,.024,.02,-.56+i*.14,1.03,.465,[TEA,AMB,COR][i],.8,14,PI/2);
    k.cy(.07,.09,.2,-.6,1.98,-.15,STL,0,20);
    k.cy(.05,.05,.3,-.3,2.02,-.15,DRK,0,18)
  });
  k.rb(.05,.34,.5,.02,.015,1.1,0,INK);
  // the belt
  k.rb(1.58,.1,.52,.05,.8,.87,0,DRK,0,0,RUBBER);
  for(const s of[-1,1]){k.rb(1.6,.05,.04,.015,.8,.93,s*.28,STL);k.bx(1.5,.012,.008,.8,.915,s*.303,TEA,.8)}
  k.fine(()=>{for(let i=0;i<10;i++)k.cy(.018,.018,.5,.12+i*.15,.922,0,'#5d6b70',0,8,PI/2)});
  // the rail for the arm
  for(const x of[.1,1.5]){k.st([x,.8,-.44],[x,RAIL,-.44],.035,STL,12);k.cy(.07,.07,.03,x,.815,-.44,DRK,0,18)}
  k.rb(1.56,.09,.1,.03,.8,RAIL,-.44,COR,0,0,GLOSS);
  k.sp(.035,1.5,RAIL+.07,-.44,TEA,.9,1,1,1,14);
  // a small screen for whoever works here
  k.st([.62,.8,.46],[.62,1.12,.5],.018,STL,8);
  k.rb(.4,.27,.03,.03,.62,1.24,.5,INK,0,-.3);
  k.bx(.34,.21,.008,.62,1.245,.518,'#0f5a62',.7,0,-.3);
  k.fine(()=>{for(let i=0;i<4;i++)k.bx(.045,.03+i*.035,.006,.52+i*.065,1.18+i*.018,.545-i*.004,i==3?AMB:AQUA,.95,0,-.3)})
}
// the arm hangs from the rail and reaches down over the belt
function arm(k){
  k.rb(.2,.16,.16,.04,0,RAIL,-.36,PEARL,0,0,GLOSS);
  k.st([0,RAIL,-.36],[0,RAIL-.06,-.02],.035,STL,12);
  k.sp(.055,0,RAIL-.06,0,COR,0,1,1,1,16);
  k.cy(.028,.028,.5,0,RAIL-.32,0,STL,0,14);
  k.cy(.06,.045,.09,0,RAIL-.58,0,DRK,0,18);
  k.to(.056,.01,0,RAIL-.54,0,TEA,1,PI/2,0,TAU,20);
  for(const s of[-1,1])k.pipe([[s*.05,RAIL-.6,0],[s*.13,RAIL-.68,0],[s*.1,RAIL-.8,0]],.014,STL)
}

/* ---- the pieces ---- */
Object.assign(ITEMS,{
  maker:{n:'Goods machine',w:3.2,d:1.2,h:2.3,power:1,mk:maker,
    dyn:[{mk:arm,an(){}},...WARES.map(f=>({mk:f,an(){}}))],
    fit(g){
      // as it looks in the build list
      const A=g.userData.an;
      A[0][0].position.x=.9;
      WARES.forEach((_,i)=>A[i+1][0].position.set(FROM+.2+i*.38,BELT,0))
    }}
});
PIECES.workshop={n:'Workshop',w:2,d:1,shell:'roomM',kit:[['maker',0,-1.72,0],['rackgoods',0,1.98,PI],['cratest',-4.1,-1.75,0],['cart',4.15,1.55,PI],['cratest',-4.1,1.75,PI],['snake',4.2,-1.75,0]]};
VENUES.FLOOR.workshop=['#b9c0bd',RUBBER];
Object.assign(VENUES.COST,{maker:[28,16,8]});
VENUES.TABS.town.splice(VENUES.TABS.town.indexOf('shops')+1,0,'workshop');
VENUES.TABS.store.push('maker');
return{BELT,FROM,TO,WARES,wares}
})();
