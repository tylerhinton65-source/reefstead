/* Solar panels that stand on the sea floor and turn to the sun (Tyler, Jan 1 2027: "draw up underwater versions that follow the sun as the
   day goes by"). The small one has two wings, the large one is a flower of twelve petals.
   The floating raft and array they replace are still in js/power.js. SOLARKIT.LOOK is the switch: 'seabed', or 'float' for the old ones,
   names and words included. Saves don't know the difference, so panels already built change too.
   Each head is one moving part that lies flat in the model. js/game/solar.js turns it, with its middle at `pivot`. */
const SOLARKIT=(()=>{
const LOOK='seabed';
const T=THREE,PI=Math.PI,TAU=PI*2,S=Math.sin,C=Math.cos;
const {TYPES,C:{HUL,GRY,STL,DRK,PET,COR,TEA,LIM}}=MODELS;
const GLOSS=21;
const floats=LOOK=='float';
const SHAPE={solar:{pivot:3.55,foot:2.4},solarbig:{pivot:5.9,foot:3.3}}; // foot: how wide it stands on the sand

const flat=g=>g.rotateX(-PI/2); // drawn on paper, laid on its back
const sheet=(s,h,b)=>flat(new T.ExtrudeGeometry(s,{depth:h,bevelEnabled:true,bevelSize:b,bevelThickness:b,bevelSegments:2,curveSegments:14}));
function inside(k,m,f){const o=k.o;k.o=o.clone().multiply(m);f();k.o=o}
/* The face of a real panel: dark cells with their corners cut off, thin silver lines between them and a small bright diamond where four
   corners meet. y: how high, xs and zs: where the lines run, wide(x): half the width there, so the grid stops at the edge of a petal */
const CELL='#0b1833',SEAM='#a9bac6',BAR='#33466a',FRAME='#b4c0c6',SILVER=2;
function grid(k,y,xs,zs,wide){
  const[x0,x1]=[xs[0],xs.at(-1)],step=.06,quad=(w,d,x,z,c,h=0,turn=0)=>k.add(flat(new T.PlaneGeometry(w,d)),c,0,k.m(x,y+h,z,0,turn),0);
  for(const x of xs.slice(1,-1))quad(.016,wide(x)*2,x,0,SEAM);
  // along: as far as the panel is wide enough
  const along=(z,w,c,h)=>{
    let a=x0,e=x1;
    while(a<e&&wide(a)<Math.abs(z))a+=step;
    while(e>a&&wide(e)<Math.abs(z))e-=step;
    if(e-a>.1)quad(e-a,w,(a+e)/2,z,c,h)
  };
  for(const z of zs)along(z,.016,SEAM,.001);
  // the hair-thin wires over each cell
  for(let i=0;i<zs.length-1;i++)for(const f of[1/3,2/3])along(zs[i]+(zs[i+1]-zs[i])*f,.006,BAR,-.001);
  for(const x of xs.slice(1,-1))for(const z of zs)if(wide(x)-Math.abs(z)>.03)quad(.05,.05,x,z,SEAM,.002,PI/4)
}
const steps=(a,b,n)=>Array.from({length:n+1},(_,i)=>a+(b-a)*i/n);

/* the foot: a low drum the cables plug into, a collar with a thin line of light, and a mast. s: how large, top: where the joint sits */
function foot(k,s,top){
  inside(k,k.m(0,0,0,0,0,0,s,s,s),()=>{
    k.la([[2.1,0],[2.3,.02],[2.37,.1],[2.34,.24],[2,.66],[1.5,.9],[.95,1],[0,1.02]],0,0,0,HUL,0,48);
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
/* what shows of the foot on a slope: it goes on down into the sand, so no side of it hangs in the water. Its own part, because its
   picture in the build menu shows it short */
const DEEP=-6; // the steepest place you can build on falls 5.5
const plinth=s=>k=>k.cy(2.16*s,2.16*s,.1-DEEP,0,(DEEP+.1)/2,0,DRK,0,48);
// the joint under a head, which lets it lean any way
function joint(k,s){
  k.sp(.3*s,0,-.02,0,DRK,0,1,1,1,24);
  k.la([[.3*s,.02],[.62*s,.16*s],[.66*s,.24*s],[0,.24*s]],0,0,0,STL,0,32)
}

/* ---- the small one: two wings of two framed panels each, on a spine. Flat (Tyler, Jan 1 2027: "can you make em flat tho?") ---- */
const WING=[2.34,3.1]; // wide across the sun's path, long along it
function framed(k,w,d){
  k.bx(w-.04,.03,d-.04,0,.06,0,CELL,0,0,0,0,GLOSS);
  k.bx(w-.06,.02,d-.06,0,.02,0,'#dfe6e8',0,0,0,0,0); // the white back
  for(const s of[-1,1]){
    k.bx(w,.085,.05,0,.05,s*(d/2-.025),FRAME,0,0,0,0,SILVER);
    k.bx(.05,.085,d-.1,s*(w/2-.025),.05,0,FRAME,0,0,0,0,SILVER)
  }
  k.fine(()=>{
    const x=w/2-.08,z=d/2-.08;
    grid(k,.0775,steps(-x,x,9),steps(-z,z,6),()=>z);
    k.rb(.3,.05,.2,.03,-w/2+.35,-.01,0,DRK) // the box the cable leaves from
  })
}
function wing(k){
  const[L,W]=WING,d=W/2-.02;
  for(const s of[-1,1])inside(k,k.m(L/2+.02,.03,s*W/4),()=>framed(k,L-.04,d));
  for(const x of[.55,1.8])k.bx(.07,.07,W-.1,x,-.02,0,STL); // two rails carry them
  k.fine(()=>{for(const z of[-.9,.9])k.st([.05,-.14,z],[1.8,-.04,z],.03,STL,8)})
}
function wings(k){
  joint(k,1);
  k.rb(.3,.16,3.3,.07,0,.23,0,HUL);
  for(const z of[-1.67,1.67])k.sp(.1,0,.23,z,COR,0,1.3,.8,1,16);
  for(const s of[0,1])inside(k,k.m(0,.2,0,0,s*PI,0).multiply(k.m(.13,0,0)),()=>wing(k));
  for(const s of[-1,1])k.st([0,-.05,s*.9],[0,.1,s*1.3],.05,STL,10)
}

/* ---- the large one: a flower that opens to the sun ---- */
const N=12,R0=1.34,R1=5.5; // petals, where they start and end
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
const LEAF=outline(.14),EDGE=LEAF.getPoints(16).filter(q=>q.y>=0).sort((p,q)=>p.x-q.x);
// half the width of the dark part of a petal, x from the middle of the flower
function wide(x){
  for(let i=1;i<EDGE.length;i++){
    const p=EDGE[i-1],q=EDGE[i];
    if(x<=q.x)return q.x-p.x<1e-6?q.y:p.y+(q.y-p.y)*Math.max(0,(x-p.x)/(q.x-p.x))
  }
  return 0
}
function petal(k){
  k.add(sheet(outline(.05),.06,.05),FRAME,0,null,SILVER);
  k.add(flat(new T.ShapeGeometry(LEAF,10)),CELL,0,k.m(0,.115,0),GLOSS);
  k.fine(()=>{
    grid(k,.12,steps(R0+.14,R1-.14,14),steps(-1.12,1.12,8),wide);
    k.st([R0,-.03,0],[R1-.5,-.02,0],.05,STL,8)
  })
}
function flower(k){
  joint(k,2);
  // the heart
  k.la([[.9,.02],[1.2,.06],[1.26,.16],[1.22,.3],[.95,.5],[.5,.6],[0,.62]],0,0,0,HUL,0,48);
  k.la([[.62,.58],[.42,.63],[0,.655]],0,0,0,CELL,0,36,GLOSS);
  k.to(.68,.035,0,.575,0,TEA,1,PI/2,0,TAU,40);
  k.to(1.25,.05,0,.2,0,COR,0,PI/2,0,TAU,48);
  // a ring that carries the petals from below
  k.to(3.1,.08,0,-.1,0,STL,0,PI/2,0,TAU,60);
  for(let i=0;i<4;i++){const a=(i+.5)/4*TAU;k.st([S(a)*.6,0,C(a)*.6],[S(a)*3.1,-.1,C(a)*3.1],.08,STL,10)}
  for(let i=0;i<N;i++)inside(k,k.m(0,0,0,0,i/N*TAU),()=>petal(k))
}

if(!floats){
  Object.assign(TYPES.solar,{name:'Solar panel',h:6,txt:'Stands on the sea floor and turns to the sun all day. It makes nothing at night.',
    mk:k=>foot(k,1,SHAPE.solar.pivot),dyn:[{at:[0,SHAPE.solar.pivot,0],mk:wings,an(){}},{at:[0,0,0],mk:plinth(1),an(){}}]});
  Object.assign(TYPES.solarbig,{name:'Solar array',h:9.5,txt:'A large flower of panels that turns to the sun all day. It makes nothing at night.',
    mk:k=>foot(k,1.35,SHAPE.solarbig.pivot),dyn:[{at:[0,SHAPE.solarbig.pivot,0],mk:flower,an(){}},{at:[0,0,0],mk:plinth(1.35),an(){}}]})
}
return{LOOK,floats,SHAPE,
  // what the small one is called in the middle of a sentence
  word:floats?'solar raft':'solar panel',
  // how big a head is, half its width and half its length, for bumping into it
  SIZE:{solar:[2.5,1.6],solarbig:[5.5,5.5]},
  // where the sun stands as you see it from under water (js/game/solar.js), and how bright that spot is. At night it is the moon
  sun:{value:new T.Vector3(.3552,.9104,.2151)},bright:{value:1}}
})();
