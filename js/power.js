/* Power gear models: the solar raft (floats on the surface, tied to an anchor on the seabed) and the battery.
   The rules for power live in js/game/power.js. */
const POWERKIT=(()=>{
const T=THREE,PI=Math.PI,TAU=PI*2,S=Math.sin,C=Math.cos;
const {Kit,TYPES,C:{HUL,GRY,STL,DRK,PET,COR,TEA,AMB,YEL,LIM}}=MODELS;
const CELLS='#12305e',CELLS2='#1b4480';

/* one framed panel, lying flat, w by d */
function panel(k,x,y,z,w,d,tilt){
  const o=k.o;
  k.o=o.clone().multiply(k.m(x,y,z,tilt));
  k.rb(w,.09,d,.05,0,0,0,HUL);
  k.bx(w-.14,.03,d-.14,0,.05,0,CELLS,0,0,0,0,21);
  k.fine(()=>{
    const nx=6,nz=4,cw=(w-.2)/nx,cd=(d-.2)/nz;
    for(let i=0;i<nx;i++)for(let j=0;j<nz;j++)
      k.bx(cw-.035,.012,cd-.035,(i-(nx-1)/2)*cw,.07,(j-(nz-1)/2)*cd,(i+j)%2?CELLS:CELLS2,0,0,0,0,21);
    for(let i=1;i<nx;i++)k.bx(.012,.006,d-.2,(i-nx/2)*cw,.078,0,'#c9dbe6');
    for(const s of[-1,1])for(const q of[-1,1])k.cy(.03,.03,.03,s*(w/2-.05),.055,q*(d/2-.05),STL,0,8)
  });
  k.o=o
}

/* the part that floats; y=0 is the waterline */
function raft(k){
  for(const s of[-1,1]){
    k.cap(.36,4.6,s*1.9,.02,0,COR,0,PI/2);
    k.fine(()=>{for(const z of[-1.7,0,1.7])k.to(.375,.035,s*1.9,.02,z,HUL,0,0)})
  }
  for(const z of[-2,-.66,.66,2])k.rb(4.5,.12,.2,.05,0,.42,z,STL);
  k.rb(.7,.07,5,.04,0,.52,0,DRK);
  k.fine(()=>{for(let i=0;i<12;i++)k.bx(.62,.02,.05,0,.57,-2.2+i*.4,GRY)});
  for(const s of[-1,1])for(const z of[-1.32,1.32]){
    panel(k,s*1.5,.86,z,2,2.4,.16);
    k.fine(()=>{for(const q of[-.7,.7]){k.st([s*1.5+q,.45,z-.9],[s*1.5+q,1,z-.9],.035,STL);k.st([s*1.5+q,.45,z+.9],[s*1.5+q,.7,z+.9],.035,STL)}})
  }
  /* junction box, mast with a light, and the cable drum below */
  k.rb(.5,.5,.4,.06,0,.8,0,YEL);
  k.bx(.3,.06,.02,0,.88,.21,LIM,1);
  k.cy(.035,.05,1.7,0,1.85,0,HUL,0,12);
  k.lamp(0,2.75,0,AMB,3);
  k.cy(.3,.3,.5,0,-.25,0,PET,0,20);
  k.to(.3,.05,0,-.4,0,COR)
}

TYPES.solar={name:'Solar raft',r:3.2,h:7,txt:'Panels float in the sun and send power down a cable. They make nothing at night.',mk(k){
  k.la([[0,1.1],[1.5,1.05],[2,.7],[2.4,.2],[2.5,-1]],0,0,0,GRY,0,34);
  k.to(1.95,.09,0,.75,0,COR);
  k.cy(.75,.95,.9,0,1.4,0,HUL,0,28);
  k.to(.82,.05,0,1.5,0,TEA,1);
  /* cable winch */
  for(const s of[-1,1])k.rb(.14,1.1,.7,.06,s*.55,2.2,0,PET);
  k.cy(.36,.36,.95,0,2.35,0,DRK,0,24,0,0,PI/2);
  k.fine(()=>{for(let i=0;i<9;i++)k.to(.37,.035,-.4+i*.1,2.35,0,YEL,0,0,PI/2)});
  for(const s of[-1,1])k.cy(.5,.5,.06,s*.46,2.35,0,STL,0,28,0,0,PI/2);
  /* battery cabinet and gauge */
  k.at(0,0,0,PI/5,()=>{
    k.rb(.9,1.1,.6,.08,0,1.55,1.4,HUL);
    k.bx(.6,.36,.02,0,1.75,1.71,'#0a4450',.6);
    k.fine(()=>{for(let i=0;i<5;i++)k.bx(.07,.06+i*.05,.02,-.2+i*.1,1.64+i*.025,1.722,i==4?LIM:TEA,1)});
    k.lamp(.6,2.2,1.4,TEA,2.4)
  });
  k.fine(()=>{for(let i=0;i<8;i++){const a=i/8*TAU;k.cy(.09,.09,.14,S(a)*1.75,.98,C(a)*1.75,DRK,0,6)}});
  for(let i=0;i<3;i++){const a=i/3*TAU+.4;k.pipe([[S(a)*.8,1.2,C(a)*.8],[S(a)*1.6,1.25,C(a)*1.6],[S(a)*2.5,.5,C(a)*2.5],[S(a)*3,.05,C(a)*3]],.1,i?DRK:COR)}
},dyn:[
  /* 0: the cable, one unit tall, stretched to the surface. 1: the raft */
  {at:[0,2.7,0],mk(k){k.cy(.05,.05,1,0,.5,0,DRK,0,8)},an(){}},
  {at:[0,3.9,0],mk:raft,an(){}}
]};

ROOMS.ITEMS.battery={n:'Battery',w:1.2,d:.7,h:1.6,out:1,mk(k){
  k.rb(1.2,.14,.7,.08,0,.07,0,PET);
  k.rb(1.1,1.36,.58,.1,0,.82,0,HUL,0,0,15);
  for(const s of[-1,1]){
    k.cy(.17,.17,.92,s*.28,.78,.24,'#0d3a44',0,24);
    for(let i=0;i<4;i++)k.cy(.176,.176,.13,s*.28,.45+i*.21,.24,i<3?TEA:LIM,.95,24);
    k.cy(.19,.19,.07,s*.28,.3,.24,STL,0,24);
    k.cy(.19,.19,.07,s*.28,1.25,.24,STL,0,24)
  }
  k.rb(.9,.1,.5,.05,0,1.52,0,COR);
  k.fine(()=>{
    for(const s of[-1,1]){k.cy(.05,.05,.1,s*.28,1.6,0,s>0?COR:DRK,0,14);k.pipe([[s*.28,1.62,0],[s*.5,1.66,-.1],[s*.58,1.4,-.2],[s*.58,.3,-.2]],.025,s>0?COR:DRK)}
    for(let i=0;i<6;i++)k.bx(.02,.6,.03,-.3+i*.12,.8,-.3,GRY);
    k.bx(.14,.14,.01,0,1.36,.295,YEL)
  });
  k.lamp(0,1.42,.3,LIM,1.4)
}};

/* the pylon: a slim mast on three feet. Power cables hang from its arm, at POLE metres up */
const POLE=5.2;
ROOMS.ITEMS.pylon={n:'Power pylon',w:1.3,d:1.3,h:5.6,out:1,mk(k){
  for(let i=0;i<3;i++){
    const a=i/3*TAU;
    k.st([S(a)*.12,1.15,C(a)*.12],[S(a)*.6,.08,C(a)*.6],.07,HUL,14);
    k.cy(.17,.2,.1,S(a)*.6,.06,C(a)*.6,DRK,0,20)
  }
  k.la([[0,.75],[.16,.78],[.2,.9],[.2,1.25],[.12,1.4],[.075,1.6],[.055,POLE],[0,POLE+.02]],0,0,0,HUL,0,24);
  k.to(.2,.028,0,1.07,0,COR);
  k.la([[.079,1.9],[.079,2.25]],0,0,0,YEL,0,20);
  // the arm, with a glass insulator on each side
  k.rb(1.05,.09,.12,.04,0,POLE-.32,0,STL);
  for(const s of[-1,1]){
    k.st([0,POLE-.75,0],[s*.36,POLE-.35,0],.03,STL);
    for(let i=0;i<3;i++)k.cy(.1-.012*i,.115-.012*i,.055,s*.45,POLE-.23+i*.075,0,TEA,.25,20);
    k.cy(.035,.035,.08,s*.45,POLE-.02,0,DRK,0,12)
  }
  k.fine(()=>{
    k.rb(.2,.34,.14,.04,0,2.6,.1,PET);
    k.bx(.1,.05,.01,0,2.68,.175,LIM,1);
    for(let i=0;i<6;i++)k.to(.062,.01,0,2.95+i*.09,0,DRK,0,PI/2)
  });
  k.lamp(0,POLE+.13,0,AMB,1.6)
}};
return{raft,POLE}
})();
