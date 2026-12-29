/* What brings far materials home by itself (Tyler, Dec 29 2026: "like a drone that goes back and forth"). One global: CARGOKIT.
   harvester: the silk harvester, a building (TYPES.silker) that stands beside a giant kelp. The kelp is on its +z side, KELP metres away. It runs on the current.
   mule: the cargo drone of a sub dock, y=0 is its middle. rotor: one of its four fans, FANS says where they sit.
   bobbins: what it carries of kelp silk, y=0 is the underside. plate: where it lands on the pier.
   The rules are in js/game/cargo.js. */
const CARGOKIT=(()=>{
const T=THREE,PI=Math.PI,TAU=PI*2,S=Math.sin,C=Math.cos;
const {Kit,TYPES,C:{STL,DRK,PET,COR,TEA,AMB}}=MODELS;
const PEARL='#e3e8e6',SILK='#ffcf5a',DEEP='#e39a2b',GLOSS=21,KELP=7;
const FANS=[[-1.02,.06,.8],[1.02,.06,.8],[-1.02,.06,-.8],[1.02,.06,-.8]],HANG=1.5;
const DECK=[0,.52,-2.35];   // where the full bobbins lie
const AXLE=2.35;

// a full bobbin, lying along x
function bobbin(k,x,y,z,s=1,seg=20){
  k.cy(.2*s,.2*s,.44*s,x,y,z,SILK,.22,seg,0,0,PI/2);
  for(const q of[-1,1])k.cy(.25*s,.25*s,.05*s,x+q*.24*s,y,z,PEARL,0,seg,0,0,PI/2);
  k.fine(()=>{for(let i=0;i<4;i++)k.to(.203*s,.012*s,x+(i-1.5)*.1*s,y,z,DEEP,.1,0,PI/2,TAU,seg)})
}

function harvester(k){
  // a smooth round foot on three legs that reach down on a slope
  k.la([[0,.12],[1.35,.12],[1.62,.2],[1.7,.32],[1.62,.44],[1.3,.5],[0,.52]],0,0,0,PEARL,0,56,GLOSS);
  k.to(1.69,.03,0,.32,0,TEA,1,PI/2,0,TAU,64);
  for(let i=0;i<3;i++){
    const a=PI+i*TAU/3;
    k.pipe([[S(a)*1.2,.3,C(a)*1.2],[S(a)*1.75,.24,C(a)*1.75],[S(a)*2,-.3,C(a)*2],[S(a)*2.05,-2.2,C(a)*2.05]],.12,PET);
    k.cy(.3,.36,.12,S(a)*2.05,.02,C(a)*2.05,DRK,0,20)
  }
  // two curved arms that hold the big spool
  for(const s of[-1,1]){
    k.pipe([[s*1.15,.45,-.5],[s*1.2,1.3,-.34],[s*1.12,AXLE,0]],.13,PEARL);
    k.pipe([[s*1.15,.45,.5],[s*1.2,1.3,.34],[s*1.12,AXLE,0]],.13,PEARL);
    k.cy(.24,.24,.26,s*1.13,AXLE,0,COR,0,28,0,0,PI/2);
    k.cy(.1,.1,.32,s*1.15,AXLE,0,STL,0,18,0,0,PI/2)
  }
  // the long neck that guides the thread off the kelp
  k.pipe([[0,.45,1.15],[0,1.3,1.75],[0,2.7,1.9],[0,3.75,1.55],[0,4.25,2.05]],.09,PEARL);
  k.la([[.26,0],[.26,.1],[.17,.2],[.1,.26]],0,.42,1.12,PET,0,28);
  k.to(.2,.045,0,4.36,2.22,COR,0,.5,0,TAU,30);
  k.lamp(0,4.62,2.16,AMB,1.6);
  // the thread: from the kelp through the ring onto the spool
  k.pipe([[0,4.75,KELP-4.3],[0,4.36,2.22],[0,3.85,1.2],[0,AXLE+.72,.12]],.022,SILK,.6);
  // a little rotor on a mast: the current turns it, so it needs no cable
  k.pipe([[-1.3,.4,-.75],[-1.78,1,-.55],[-1.85,3,-.4]],.075,PET);
  k.cy(.13,.13,.2,-1.85,3.05,-.4,COR,0,22);
  // the deck for full bobbins, where the drone takes them
  k.rb(1.9,.12,1.25,.06,DECK[0],DECK[1]-.06,DECK[2],PEARL,0,0,GLOSS);
  for(const s of[-1,1]){
    k.st([s*.6,.32,-1.3],[s*.7,.42,-2.6],.07,PET,12);
    k.cy(.07,.09,2.6,s*.7,-.9,-2.65,PET,0,14);
    k.rb(.05,.14,1.2,.02,s*.92,DECK[1]+.06,DECK[2],COR)
  }
  k.bx(1.7,.02,.03,0,DECK[1]-.05,DECK[2]-.64,AMB,1);
  k.fine(()=>{
    k.rb(.5,.32,.12,.04,.75,.72,1.2,PET);
    k.bx(.4,.22,.01,.75,.72,1.265,'#0f4f59',.5);
    for(let i=0;i<3;i++)k.bx(.3-i*.08,.018,.008,.71-i*.03,.79-i*.07,1.275,[TEA,SILK,AMB][i],1);
    for(let i=0;i<9;i++){const a=(i+.5)/9*TAU;k.sp(.035,S(a)*1.48,.475,C(a)*1.48,STL,0,1,.6,1,8)}
    for(const y of[1.6,2.5])k.to(.1,.02,-1.83,y,-.46,STL,0,PI/2,0,TAU,18)
  })
}
// the big spool, turning on x
function spool(k){
  k.cy(.68,.68,1.5,0,0,0,SILK,.2,44,0,0,PI/2);
  for(const s of[-1,1]){
    k.cy(.95,.95,.07,s*.8,0,0,PEARL,0,48,0,0,PI/2);
    k.to(.95,.045,s*.8,0,0,COR,0,0,PI/2,TAU,48);
    k.fine(()=>{for(let i=0;i<6;i++)k.at(s*.845,0,0,0,()=>k.st([0,S(i/6*TAU)*.25,C(i/6*TAU)*.25],[0,S(i/6*TAU)*.85,C(i/6*TAU)*.85],.03,PET,8))})
  }
  // turns of thread, so you see it wind
  for(let i=0;i<9;i++)k.to(.685,.03,-.64+i*.16,0,0,i%2?DEEP:'#ffe08a',.2,0,PI/2+.05,TAU,40)
}
function windmill(k){
  k.cy(.05,.05,1.15,0,.6,0,STL,0,14);
  for(let i=0;i<3;i++){
    const a=i/3*TAU,P=Array.from({length:7},(_,j)=>{const u=j/6,b=a+u*1.3,r=.42*Math.pow(S(PI*(.12+u*.76)),.5);return[S(b)*r,.1+u*1,C(b)*r]});
    k.pipe(P,.05,i?PEARL:COR);
    k.st([0,.32,0],P[2],.02,STL,6);
    k.st([0,.85,0],P[4],.02,STL,6)
  }
}
TYPES.silker={name:'Silk harvester',r:2.9,h:4.7,node:2,txt:'Winds silk off a giant kelp, all by itself.',mk:harvester,dyn:[
  {at:[0,AXLE,0],mk:spool,an(){}},
  {at:[-1.85,3.1,-.4],mk:windmill,an:(o,t)=>o.rotation.y=t*2.2}
]};

function mule(k){
  k.dk=0;
  // a smooth pearl body, slimmer at the back
  const g=new T.SphereGeometry(1,44,28),p=g.attributes.position;
  for(let i=0;i<p.count;i++){const z=p.getZ(i),f=1-.42*Math.max(0,-z);p.setXYZ(i,p.getX(i)*.56*f,p.getY(i)*.44*f+(z<0?z*z*.1:0),z*(z<0?1.35:1.05))}
  g.computeVertexNormals();
  k.add(g,PEARL,0,null,GLOSS);
  k.sp(.3,0,.06,.82,'#0c2a34',0,1.15,.75,.8,26);
  k.to(.33,.03,0,.05,.9,TEA,1,-.15,0,TAU,36);
  k.lamp(0,.08,1.12,TEA,2.2);
  k.pipe([[0,.45,.25],[0,.45,-.3],[0,.36,-.8]],.045,COR);
  k.rb(.05,.42,.44,.02,0,.36,-1.22,COR,.3);
  // four round fans on short arms
  for(const[x,y,z]of FANS){
    const s=Math.sign(x);
    k.pipe([[s*.36,0,z*.62],[s*.6,.05,z*.9],[s*.62,.05,z]],.07,PET);
    k.to(.45,.075,x,y,z,PEARL,0,PI/2,0,TAU,40);
    k.to(.45,.018,x,y+.075,z,z>0?TEA:AMB,1,PI/2,0,TAU,40);
    for(const q of[0,PI/2])k.at(x,y-.05,z,q,()=>k.st([-.43,0,0],[.43,0,0],.02,STL,6))
  }
  // the frame its load hangs in
  for(const s of[-1,1])for(const z of[-.35,.35])k.pipe([[s*.3,-.26,z],[s*.42,-.42,z],[s*.12,-.6,z*.4]],.035,STL);
  k.cy(.13,.13,.1,0,-.6,0,COR,0,22)
}
function rotor(k){
  k.sp(.08,0,0,0,COR,0,1,1,1,14);
  for(let i=0;i<3;i++)k.at(0,0,0,i/3*TAU,()=>k.rb(.34,.02,.11,.01,.2,0,0,DRK,.35))
}
function bobbins(k){
  for(const[x,y,z]of[[-.32,.28,-.3],[.32,.28,-.3],[-.32,.28,.3],[.32,.28,.3],[0,.66,0]])bobbin(k,x,y,z,1.12,16);
  for(const s of[-1,1])k.pipe([[s*.5,.02,-.5],[s*.56,.3,-.62],[0,1.05,0],[-s*.56,.3,.62],[-s*.5,.02,.5]],.018,'#f3e7c8');
  k.rb(1.35,.05,1.2,.02,0,.025,0,PET);
  k.to(.08,.022,0,1.06,0,'#cdd5d3',0,0,0,TAU,18)
}
function plate(k){
  k.la([[0,.05],[.92,.05],[1.02,.03],[1.06,0]],0,0,0,'#4d646c',0,48);
  k.to(.98,.03,0,.05,0,AMB,1,PI/2,0,TAU,56);
  k.fine(()=>{for(let i=0;i<4;i++)k.at(0,0,0,i*PI/2,()=>k.bx(.08,.01,.34,0,.055,.66,'#f4f1e6'))})
}
return{KELP,FANS,HANG,DECK,mule,rotor,bobbin,bobbins,plate}
})();
