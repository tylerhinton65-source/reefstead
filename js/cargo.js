/* What brings fire glass home by itself (Tyler, Dec 29 2026: "like a drone that goes back and forth"). One global: CARGOKIT.
   mule: the cargo drone of a sub dock, y=0 is its middle. rotor: one of its four fans, FANS says where they sit.
   HANG: how far its load hangs below it. plate: where it lands on the pier.
   The rules are in js/game/cargo.js. */
const CARGOKIT=(()=>{
const T=THREE,PI=Math.PI,TAU=PI*2,S=Math.sin,C=Math.cos;
const {C:{STL,DRK,PET,COR,TEA,AMB}}=MODELS;
const PEARL='#e3e8e6',GLOSS=21;
const FANS=[[-1.02,.06,.8],[1.02,.06,.8],[-1.02,.06,-.8],[1.02,.06,-.8]],HANG=1.5;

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
function plate(k){
  k.la([[0,.05],[.92,.05],[1.02,.03],[1.06,0]],0,0,0,'#4d646c',0,48);
  k.to(.98,.03,0,.05,0,AMB,1,PI/2,0,TAU,56);
  k.fine(()=>{for(let i=0;i<4;i++)k.at(0,0,0,i*PI/2,()=>k.bx(.08,.01,.34,0,.055,.66,'#f4f1e6'))})
}
return{FANS,HANG,mule,rotor,plate}
})();
