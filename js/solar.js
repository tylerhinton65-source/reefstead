/* Solar panels that stand on the sea floor and turn to the sun (Tyler, Jan 1 2027: "draw up underwater versions that follow the sun as the
   day goes by"). The small one has two wings, the large one is a flower of twelve petals.
   The floating raft and array they replace are still in js/power.js. SOLARKIT.LOOK is the switch: 'seabed', or 'float' for the old ones,
   names and words included. Saves don't know the difference, so panels already built change too.
   Each head is one moving part that lies flat in the model. js/game/solar.js turns it, with its middle at `pivot`. */
const SOLARKIT=(()=>{
const LOOK='seabed';
const T=THREE,PI=Math.PI,TAU=PI*2,S=Math.sin,C=Math.cos;
const {TYPES,C:{HUL,GRY,STL,DRK,PET,COR,TEA,LIM}}=MODELS;
const CELLS='#12305e',CELLS2='#173a70',LINE='#8fa6b8',GLOSS=21;
const floats=LOOK=='float';
const SHAPE={solar:{pivot:3.55,foot:2.4},solarbig:{pivot:5.9,foot:3.3}}; // foot: how wide it stands on the sand

const flat=g=>g.rotateX(-PI/2); // drawn on paper, laid on its back
const sheet=(s,h,b)=>flat(new T.ExtrudeGeometry(s,{depth:h,bevelEnabled:true,bevelSize:b,bevelThickness:b,bevelSegments:2,curveSegments:14}));
function inside(k,m,f){const o=k.o;k.o=o.clone().multiply(m);f();k.o=o}
// one cell, a flat tile facing up. turn: round the middle
const tile=(k,w,d,x,y,z,c,turn=0)=>k.add(flat(new T.PlaneGeometry(w,d)),c,0,k.m(x,y,z,0,turn),GLOSS);

// a line of light along the edge of a sheet, from x outwards
function rim(k,s,x,r,b){
  const P=s.getPoints(10).filter(q=>q.x>=x);
  k.pipe(P.filter((q,i)=>!i||q.distanceTo(P[i-1])>.02).map(q=>{
    const out=Math.hypot(q.x-x,q.y)||1;
    return[q.x+(q.x-x)/out*b,.085,-q.y-q.y/out*b]
  }),r,TEA,1)
}

/* the foot: a low drum the cables plug into, a collar with a thin line of light, and a mast. s: how large, top: where the joint sits */
function foot(k,s,top){
  inside(k,k.m(0,0,0,0,0,0,s,s,s),()=>{
    k.la([[0,1.02],[.95,1],[1.5,.9],[2,.66],[2.34,.2],[2.42,-1],[0,-1]],0,0,0,HUL,0,48);
    k.to(1.99,.05,0,.69,0,COR,0,PI/2,0,TAU,48);
    k.to(1.2,.03,0,.985,0,TEA,1,PI/2,0,TAU,40);
    k.fine(()=>{
      for(let i=0;i<10;i++){const a=i/10*TAU;k.cy(.07,.07,.1,S(a)*1.7,.86,C(a)*1.7,DRK,0,6)}
      // a small meter that shows it works
      k.at(0,0,0,PI/5,()=>{
        k.rb(.62,.5,.3,.06,0,1.05,1.2,PET);
        k.bx(.44,.26,.02,0,1.1,1.36,'#0a4450',.6);
        for(let i=0;i<5;i++)k.bx(.05,.05+i*.035,.02,-.15+i*.075,1.02+i*.0175,1.372,i==4?LIM:TEA,1)
      })
    })
  });
  const y=1*s,L=top-y-.3*s;
  k.la([[.62*s,y-.05],[.5*s,y+.12],[.3*s,y+.3*L],[.2*s,y+.72*L],[.24*s,y+L],[.34*s,y+L+.06*s],[.34*s,y+L+.14*s],[.26*s,y+L+.2*s],[0,y+L+.2*s]],0,0,0,HUL,0,36);
  k.to(.345*s,.035*s,0,y+L+.1*s,0,COR,0,PI/2,0,TAU,32)
}
// the joint under a head, which lets it lean any way
function joint(k,s){
  k.sp(.3*s,0,-.02,0,DRK,0,1,1,1,24);
  k.la([[.3*s,.02],[.62*s,.16*s],[.66*s,.24*s],[0,.24*s]],0,0,0,STL,0,32)
}

/* ---- the small one: two wings on a spine, their tips bent up a little ---- */
const WING=[2.34,3.1],BEND=.13; // wide across the sun's path, long along it
function wing(k){
  const[L,W]=WING,s=new T.Shape,w=W/2,e=1.02; // round and narrower at the tip
  s.moveTo(0,-w);
  s.lineTo(L-.9,-w);
  s.bezierCurveTo(L-.2,-w,L,-e,L,-.4);
  s.lineTo(L,.4);
  s.bezierCurveTo(L,e,L-.2,w,L-.9,w);
  s.lineTo(0,w);
  k.add(sheet(s,.05,.045),HUL,0,null,1);
  const q=new T.Shape,g=.11;
  q.moveTo(g,-w+g);
  q.lineTo(L-.92,-w+g);
  q.bezierCurveTo(L-.3,-w+g,L-g,-e+.06,L-g,-.36);
  q.lineTo(L-g,.36);
  q.bezierCurveTo(L-g,e-.06,L-.3,w-g,L-.92,w-g);
  q.lineTo(g,w-g);
  k.add(flat(new T.ShapeGeometry(q,14)),CELLS,0,k.m(0,.1,0),GLOSS);
  // a line of light round the tip: at night it marks where the panel stands
  rim(k,s,L-.75,.022,.045);
  k.fine(()=>{
    const nx=6,nz=9,cw=(L-.3)/nx,cd=(W-.3)/nz;
    for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
      const x=.15+cw*(i+.5),z=-W/2+.15+cd*(j+.5);
      // leave out what would stick out past the round corner
      if(Math.hypot(Math.max(0,x+cw/2-(L-1)),Math.max(0,Math.abs(z)+cd/2-(w-1)))>.94)continue;
      tile(k,cw-.035,cd-.035,x,.112,z,(i+j)%2?CELLS:CELLS2)
    }
    for(const z of[-.52,.52])k.bx(L-.34,.008,.016,L/2-.02,.114,z*W/3*2,LINE);
    // ribs underneath
    for(const z of[-1,0,1])k.st([.1,-.1,z],[L-.35,-.06,z],.035,STL,8)
  })
}
function wings(k){
  joint(k,1);
  k.rb(.3,.16,3.3,.07,0,.12,0,HUL);
  for(const z of[-1.67,1.67])k.sp(.1,0,.12,z,COR,0,1.3,.8,1,16);
  for(const s of[0,1])inside(k,k.m(0,.14,0,0,s*PI,0).multiply(k.m(.13,0,0,0,0,BEND)),()=>wing(k));
  for(const s of[-1,1])k.st([0,-.05,s*.9],[0,.1,s*1.3],.05,STL,10)
}

/* ---- the large one: a flower that opens to the sun ---- */
const N=12,R0=1.34,R1=5.5,CUP=.14; // petals, where they start and end, how far they lift
const half=r=>S(PI/N)*r-.055; // half the width of a petal at r, with a gap to the next one
function outline(g){
  const s=new T.Shape,a=R0+g,w0=half(a)-g,far=R1-g,sh=R1-.95,w1=half(sh)-g*.8;
  s.moveTo(a,-w0);
  s.lineTo(sh,-w1);
  s.bezierCurveTo(far-.25,-w1-.05,far,-w1*.55,far,0);
  s.bezierCurveTo(far,w1*.55,far-.25,w1+.05,sh,w1);
  s.lineTo(a,w0);
  s.closePath();
  return s
}
function petal(k,i){
  k.add(sheet(outline(.05),.06,.05),HUL,0,null,1);
  k.add(flat(new T.ShapeGeometry(outline(.13),10)),CELLS,0,k.m(0,.115,0),GLOSS);
  rim(k,outline(.05),R1-.8,.03,.05);
  k.fine(()=>{
    const n=8,d=(R1-R0-.55)/n;
    for(let j=0;j<n;j++){
      const r=R0+.2+d*(j+.5),w=(half(r-d/2)-.15)*2*(j==n-1?.94:1),m=w>1.6?4:w>.9?3:2;
      for(let q=0;q<m;q++)tile(k,d-.04,w/m-.035,r,.128,(q-(m-1)/2)*w/m,(j+q+i)%2?CELLS:CELLS2)
    }
    k.st([R0,-.03,0],[R1-.5,-.02,0],.05,STL,8)
  })
}
function flower(k){
  joint(k,2);
  // the heart
  k.la([[0,.62],[.5,.6],[.95,.5],[1.22,.3],[1.26,.16],[1.2,.06],[.9,.02]],0,0,0,HUL,0,48);
  k.la([[0,.655],[.42,.63],[.62,.58]],0,0,0,CELLS,0,36,GLOSS);
  k.to(.68,.035,0,.575,0,TEA,1,PI/2,0,TAU,40);
  k.to(1.25,.05,0,.2,0,COR,0,PI/2,0,TAU,48);
  // a ring that carries the petals from below
  k.to(3.1,.08,0,.13,0,STL,0,PI/2,0,TAU,60);
  for(let i=0;i<4;i++){const a=(i+.5)/4*TAU;k.st([S(a)*.6,.1,C(a)*.6],[S(a)*3.1,.13,C(a)*3.1],.08,STL,10)}
  for(let i=0;i<N;i++)inside(k,k.m(0,0,0,0,i/N*TAU).multiply(k.m(0,0,0,0,0,CUP)),()=>petal(k,i))
}

if(!floats){
  Object.assign(TYPES.solar,{name:'Solar panel',h:6,txt:'Stands on the sea floor and turns to the sun all day. It makes nothing at night.',
    mk:k=>foot(k,1,SHAPE.solar.pivot),dyn:[{at:[0,SHAPE.solar.pivot,0],mk:wings,an(){}}]});
  Object.assign(TYPES.solarbig,{name:'Solar array',h:9.5,txt:'A large flower of panels that turns to the sun all day. It makes nothing at night.',
    mk:k=>foot(k,1.35,SHAPE.solarbig.pivot),dyn:[{at:[0,SHAPE.solarbig.pivot,0],mk:flower,an(){}}]})
}
return{LOOK,floats,SHAPE,
  // what the small one is called in the middle of a sentence
  word:floats?'solar raft':'solar panel',
  // how big a head is, half its width and half its length, for bumping into it
  SIZE:{solar:[2.5,1.6],solarbig:[5.5,5.5]},
  // where the sun stands as you see it from under water (js/game/solar.js), and how bright that spot is. At night it is the moon
  sun:{value:new T.Vector3(.3552,.9104,.2151)},bright:{value:1}}
})();
