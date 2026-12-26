/* Sub dock models. A dock is one base piece, `quay`: a control room 3 by 1 squares that rooms and corridors join, with a harbour
   in front of it, 3 by 2 squares, where submarines park between two piers. The front is +z here, and r turns it a quarter at a
   time (0 +z, 1 +x, 2 -z, 3 -x). js/game/quay.js holds the rules. */
const QUAYKIT=(()=>{
const T=THREE,PI=Math.PI,TAU=PI*2,S=Math.sin,C=Math.cos;
const {Kit,C:{CRM,GRY,STL,DRK,COR,TEA,AMB,YEL,LIM}}=MODELS;
// the outside of every building: pearl white, with soft gray for frames and legs
const HUL='#dbe3e2',PET='#8399a0';
const {PIECES,wall,bits:{plate,legs}}=ROOMS;
const WARM='#ffdfa8',FLOOR='#5d6f77',GLOW='#fff1d2',NAVY='#0d3a44',WOOD='#b98552';
const PIER=6.2,       // the middle of a pier, to the side
  WIDE=2.3,           // how wide a pier is
  Z0=2.6,Z1=12.4,     // where the harbour starts and ends
  CRANE=9,TOP=8.3;    // the crane: how far out, and how high its beam is
// what you walk round indoors: x, z, half its width and half its depth
const THINGS=[[-5,1.72,1.7,.5],[5,1.72,1.55,.48],[-2.5,-1.86,.82,.34],[2.5,-1.86,.82,.34]];
// what you bump into outside: x0, x1, y0, y1, z0, z1
const BLOCKS=[
  ...[-1,1].map(s=>[s*PIER-WIDE/2,s*PIER+WIDE/2,-.6,.05,Z0,Z1]),
  [-PIER,PIER,-.6,.05,Z0,3.9],
  ...[-1,1].map(s=>[s*PIER-.4,s*PIER+.4,0,TOP,CRANE-.4,CRANE+.4]),
  [-PIER,PIER,TOP-.5,TOP+.5,CRANE-.45,CRANE+.45],
  [-7,-3,3.3,6.6,-2,2]
];

PIECES.quay={n:'Sub dock',w:3,d:1};

/* ---- things in the control room ---- */
function console_(k){
  k.at(-5,0,1.72,PI,()=>{
    k.rb(3.3,.82,.72,.08,0,.41,-.1,PET);
    k.rb(3.4,.08,.95,.04,0,.86,0,GRY);
    k.bx(3.2,.04,.03,0,.8,.47,TEA,1);
    for(const[x,a]of[[-1.12,.3],[0,0],[1.12,-.3]])k.at(x,1.16,-.18+Math.abs(x)*.1,a,()=>{
      k.rb(1,.6,.07,.05,0,.05,0,DRK);
      k.bx(.9,.5,.02,0,.05,.045,NAVY);
      for(let i=0;i<4;i++)k.bx(.3+.12*((i*7)%4),.03,.01,-.2+.05*i,.21-i*.1,.06,[TEA,AMB,LIM,TEA][i],1);
      k.to(.13,.012,.27,.02,.06,x?LIM:COR,1,0,0,TAU,26);
      k.cy(.03,.05,.3,0,-.3,-.02,STL,0,12)
    });
    k.fine(()=>{
      for(let i=0;i<12;i++)k.cy(.03,.03,.03,-1.3+i*.13+(i>5?1.1:0),.915,.3,[COR,TEA,AMB,LIM][i%4],i%3?0:1,12);
      k.cy(.02,.03,.22,.1,1,.28,STL,0,10);
      k.sp(.05,.1,1.13,.28,COR,0);
      k.cy(.055,.045,.12,1.5,.96,.25,CRM,0,16)
    });
    // two round stools
    for(const x of[-.7,.7]){
      k.cy(.2,.2,.07,x,.52,.86,COR,0,24);
      k.cy(.04,.04,.48,x,.26,.86,STL,0,12);
      k.cy(.17,.2,.04,x,.02,.86,DRK,0,24)
    }
  })
}
function bench(k){
  k.at(5,0,1.72,PI,()=>{
    k.rb(3,.09,.92,.03,0,.86,0,WOOD,0,0,29);
    for(const x of[-1.35,1.35])k.rb(.12,.84,.8,.03,x,.42,0,GRY);
    k.rb(1.1,.66,.7,.05,.7,.44,0,PET);
    for(let i=0;i<3;i++)k.bx(1,.02,.02,.7,.25+i*.2,.36,TEA,.5);
    // a spare propeller being mended
    k.at(-.6,.98,.02,.5,()=>{
      k.cy(.11,.13,.18,0,.05,0,AMB,0,24);
      for(let i=0;i<4;i++){const a=i*PI/2;k.at(S(a)*.24,.06,C(a)*.24,a,()=>k.rb(.2,.035,.36,.017,0,0,0,'#c98f3f',0,.35))}
    });
    k.fine(()=>{
      k.rb(.4,.18,.24,.04,.95,1,-.1,COR);
      k.pipe([[.82,1.1,-.1],[.82,1.17,-.1],[1.08,1.17,-.1],[1.08,1.1,-.1]],.014,STL);
      k.bx(.34,.03,.05,.3,.925,.2,STL,0,0,.5);
      k.cy(.05,.05,.14,-1.2,.98,-.2,LIM,0,16);
      k.to(.1,.03,.4,.94,-.22,DRK,0,PI/2,0,TAU,24)
    })
  })
}
// diving suits on their racks, beside the doors at the back
function suits(k,x){
  k.at(x,0,-1.86,0,()=>{
    k.rb(1.6,2.1,.1,.04,0,1.08,-.24,GRY);
    k.rb(1.6,.1,.6,.04,0,.06,0,PET);
    k.rb(1.6,.1,.6,.04,0,2.14,0,PET);
    k.bx(1.4,.03,.03,0,2.07,.24,WARM,1);
    for(const s of[-1,1]){
      const c=s<0?COR:'#e8b04a';
      k.cap(.17,.42,s*.4,1.15,.02,c);
      for(const q of[-1,1]){k.cap(.065,.5,s*.4+q*.24,1.12,.02,c,0,0,0,q*.1);k.cap(.08,.5,s*.4+q*.1,.5,.02,PET)}
      k.sp(.17,s*.4,1.68,.02,GRY,0,1,1,1,24);
      k.sp(.135,s*.4,1.68,.08,NAVY,0,1,.85,1,22);
      k.fine(()=>{k.to(.17,.02,s*.4,1.53,.02,STL,0,PI/2,0,TAU,26);k.rb(.2,.34,.12,.05,s*.4,1.2,-.14,AMB)})
    }
  })
}

/* ---- the harbour ---- */
function pier(k,s,deep){
  k.at(s*PIER,0,(Z0+Z1)/2,0,()=>{
    const l=Z1-Z0,e=-s;               // e: the side the submarines are on
    k.rb(WIDE,.46,l,.16,0,-.25,0,HUL,0,0,1);
    k.bx(WIDE-.5,.03,l-.5,0,-.01,0,FLOOR,0,0,0,0,18);
    k.bx(.26,.035,l-.4,e*(WIDE/2-.2),0,0,YEL,0,0,0,0,4);
    k.bx(.06,.09,l-.3,e*(WIDE/2+.01),-.2,0,TEA,1);
    for(const z of[-l/2+1.2,-.2,l/2-.9])for(const x of[-.7,.7]){
      k.cy(.15,.2,deep,x,-.45-deep/2,z,PET,0,16);
      k.cy(.26,.26,.14,x,-.55,z,GRY,0,18)
    }
    // rail on the outside
    const o=s*(WIDE/2-.1);
    for(const y of[.55,1.02])k.pipe([[o,y,-l/2+.1],[o,y,l/2-.14],[-o*.5,y,l/2-.14]],.03,y>1?COR:STL);
    for(let i=0;i<7;i++)k.cy(.028,.034,1.02,o,.51,-l/2+.1+i*(l-.24)/6,STL,0,10);
    k.fine(()=>{
      // bollards, fenders and a coil of rope
      for(const z of[-3,.6,3.9]){
        k.cy(.11,.14,.3,e*.62,.15,z,DRK,0,18);
        k.rb(.42,.1,.12,.05,e*.62,.31,z,DRK);
        k.at(e*(WIDE/2+.12),-.18,z+.9,0,()=>{k.cap(.16,.42,0,0,0,DRK,0,PI/2);k.to(.17,.02,0,0,.16,STL,0,0,0,TAU,20)})
      }
      for(let i=0;i<4;i++)k.to(.26-i*.012,.035,-e*.35,.03+i*.055,2.4,'#d9c08a',0,PI/2,0,TAU,30);
      k.pipe([[-e*.1,.03,2.5],[e*.3,.03,2.9],[e*.55,.12,3.7],[e*.62,.24,3.9]],.03,'#d9c08a')
    });
    // light at the far end
    k.cy(.06,.09,2.1,o*.55,1.05,l/2-.4,GRY,0,14);
    k.sp(.17,o*.55,2.2,l/2-.4,s>0?LIM:COR,1,1,1,1,20);
    k.to(.19,.03,o*.55,2.08,l/2-.4,STL,0,PI/2,0,TAU,24);
    k.lamp(o*.55,2.2,l/2-.4,s>0?LIM:COR,3.4)
  })
}
function crane(k){
  for(const s of[-1,1]){
    k.at(s*PIER,0,CRANE,0,()=>{
      k.rb(.86,.36,.86,.08,0,.18,0,PET);
      k.rb(.44,TOP,.5,.08,0,TOP/2,0,COR);
      k.bx(.46,.5,.52,0,1.3,0,YEL,0,0,0,0,4);
      k.st([0,TOP-2,0],[-s*1.9,TOP-.1,0],.12,COR,12);
      k.fine(()=>{for(let i=0;i<11;i++)k.bx(.34,.035,.05,0,1.9+i*.5,-.33,STL);for(const x of[-.17,.17])k.cy(.022,.022,5.4,x,4.4,-.33,STL,0,8)})
    })
  }
  k.rb(PIER*2+1.2,.62,.66,.12,0,TOP,CRANE,COR);
  k.bx(PIER*2-.8,.12,.12,0,TOP-.36,CRANE,STL);
  for(const s of[-1,1]){k.bx(PIER*2-1,.08,.02,0,TOP,CRANE+s*.34,YEL,0,0,0,0,4);k.lamp(s*(PIER+.45),TOP+.4,CRANE,AMB,2.6);k.sp(.11,s*(PIER+.45),TOP+.4,CRANE,AMB,1)}
  // work lights that shine down on the water
  for(const x of[-3.6,3.6]){k.la([[.05,.2],[.14,.18],[.34,-.04],[.3,-.06]],x,TOP-.52,CRANE,GRY,0,26);k.sp(.17,x,TOP-.55,CRANE,GLOW,1,1,.6,1,18)}
}

/* ---- on the roof: the harbour master's lookout, an aerial and the name ---- */
function roof(k){
  k.at(-5,3.32,0,0,()=>{
    k.rb(4,.34,3.7,.12,0,.12,0,PET);
    k.la([[1.55,.2],[1.62,.6],[1.62,1.05]],0,.05,0,HUL,0,44);
    k.gl(new T.CylinderGeometry(1.62,1.5,1.05,44,1,true),k.m(0,1.62,0));
    for(let i=0;i<8;i++){const a=i*PI/4+.2;k.st([S(a)*1.5,1.1,C(a)*1.5],[S(a)*1.62,2.15,C(a)*1.62],.045,PET,10)}
    k.to(1.6,.06,0,1.1,0,COR,0,PI/2,0,TAU,54);
    k.la([[.02,2.75],[.7,2.7],[1.5,2.42],[1.86,2.16],[1.8,2.1],[0,2.12]],0,0,0,HUL,0,48);
    k.to(1.84,.05,0,2.14,0,TEA,1,PI/2,0,TAU,56);
    k.cy(1.4,1.4,.04,0,2.08,0,WARM,.9,40);
    k.rb(1.6,.5,.5,.06,0,.95,.7,GRY);
    k.bx(1.3,.03,.3,0,1.22,.7,TEA,1);
    k.cy(.05,.07,1.7,.5,3.4,-.3,STL,0,12);
    k.sp(.12,.5,4.3,-.3,COR,1);
    k.lamp(.5,4.3,-.3,COR,3);
    k.fine(()=>{k.st([-.5,2.7,.2],[-.5,3.5,.2],.02,STL,6);k.st([-.75,2.7,-.2],[-.75,3.9,-.2],.02,STL,6);k.to(.2,.02,.5,3.8,-.3,STL,0,PI/2,0,TAU,24)})
  });
  // the name, over the airlock
  k.at(1.6,3.3,2.1,0,()=>{
    for(const x of[-2.3,2.3])k.bx(.1,1.1,.1,x,.55,0,STL);
    k.rb(5,.86,.16,.06,0,.86,.02,NAVY);
    k.bx(5,.05,.05,0,1.33,.02,TEA,1);
    k.sign('SUB DOCK',4.4,0,.86,.12,0,'#ffffff','#0d3a44');
    k.st([-1.6,.9,-.05],[-1.6,0,-.9],.05,STL,8);
    k.st([1.6,.9,-.05],[1.6,0,-.9],.05,STL,8)
  });
  k.fine(()=>{k.vent(4.9,3.5,-1,1.1,1);k.rb(1.6,.5,1,.1,2.4,3.6,-1,GRY);for(let i=0;i<5;i++)k.bx(1.3,.03,.02,2.4,3.44+i*.08,-.49,DRK);k.pipe([[3.2,3.6,-1],[3.7,3.55,-1],[4.3,3.5,-1]],.09,COR)})
}

function room(k,sp){
  const r=(sp.r||0)%4,a=r*PI/2;
  k.at(0,0,0,a,()=>{
    let deep=2;
    for(const c of sp.cells){
      // the square's place along the room, and its walls as seen from the front
      const x=Math.round(c.x*C(a)-c.z*S(a)),e=[0,1,2,3].map(d=>c.e[(d+r)%4]);
      if(c.legs)deep=Math.max(deep,(c.legs===true?8:c.legs)+3);
      k.at(x*5,0,0,0,()=>{
        plate(k,5,5,.24,0,-.3,0,[],HUL,1);
        plate(k,5,5,.06,0,-.06,0,[],FLOOR,18);
        plate(k,5,5,.05,0,2.98,0,[],'#d9dbd6',15);
        plate(k,5,5,.3,0,3.03,0,[],HUL,1);
        e.forEach((q,d)=>{if(q!='open')k.at(0,0,0,d*PI/2,()=>wall(k,q,5,0,x*3+d+5))});
        // ribs across the ceiling with a light between them
        for(const s of[-1,1])k.bx(.16,.14,4.6,s*2.42,2.9,0,PET);
        k.rb(2.9,.06,.5,.03,0,2.93,-.2,GLOW,1);
        k.bx(4.4,.012,.06,0,.004,-.75,TEA,.9);
        if(c.legs)legs(k,2.1,-.3,c.legs)
      })
    }
    for(const x of[-1,1])for(const z of[-1,1]){k.cy(.3,.3,3.7,x*7.36,1.45,z*2.36,HUL,0,24);for(const y of[-.1,3.1])k.cy(.34,.34,.12,x*7.36,y,z*2.36,COR,0,24)}
    // a painted ring where you come in from the water
    k.to(1,.03,0,.006,1.1,YEL,.2,PI/2,0,TAU,48);
    k.fine(()=>{for(let i=0;i<3;i++)k.bx(.5-i*.12,.01,.08,0,.004,.75+i*.2,YEL,.2)});
    console_(k);
    bench(k);
    suits(k,-2.5);
    suits(k,2.5);
    // outside
    k.indoor=false;
    k.rb(PIER*2-WIDE+.2,.4,1.4,.12,0,-.26,3.25,HUL,0,0,1);
    k.bx(PIER*2-WIDE,.03,1.1,0,-.05,3.25,FLOOR,0,0,0,0,18);
    k.bx(PIER*2-WIDE,.05,.1,0,-.12,3.93,TEA,1);
    pier(k,-1,deep);
    pier(k,1,deep);
    crane(k);
    roof(k);
    k.indoor=true
  })
}
ROOMS.MORE={...ROOMS.MORE,quay:room};

/* the part that moves: the crane's trolley with its hook, drawn at the middle of the beam */
const hook=k=>{
  k.rb(1.1,.36,.9,.08,0,TOP-.52,0,DRK);
  k.bx(1.12,.1,.92,0,TOP-.5,0,YEL,0,0,0,0,4);
  for(const s of[-1,1])k.cy(.025,.025,1.7,s*.12,TOP-1.4,0,STL,0,8);
  k.rb(.44,.3,.26,.08,0,TOP-2.3,0,COR);
  k.pipe([[0,TOP-2.4,0],[0,TOP-2.7,0],[.16,TOP-2.86,0],[.1,TOP-3.02,0],[-.1,TOP-2.98,0]],.045,STL)
};
return{PIER,Z0,Z1,CRANE,THINGS,BLOCKS,hook}
})();
