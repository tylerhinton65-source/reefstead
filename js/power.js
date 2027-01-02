/* Power gear models: the solar raft and the bigger solar array (they float, tied to an anchor on the seabed), the geothermal plant, the batteries and the pylon.
   The rules for power live in js/game/power.js. */
const POWERKIT=(()=>{
const T=THREE,PI=Math.PI,TAU=PI*2,S=Math.sin,C=Math.cos;
const {Kit,TYPES,C:{HUL,GRY,STL,DRK,PET,COR,TEA,AMB,YEL,LIM,RED}}=MODELS;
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
  k.la([[2.5,-1],[2.4,.2],[2,.7],[1.5,1.05],[0,1.1]],0,0,0,GRY,0,34);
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

/* ---- the solar array: rows of panels on a turntable, on a round raft you can swim around ---- */
const ROWS=[-3.15,-1.58,0,1.58,3.15],RIM=4.55;
function arrayRaft(k){
  // the ring that floats, with a deck to stand on for whoever wipes the panels
  k.to(5,.44,0,0,0,HUL,0,PI/2,0,TAU,72);
  k.la([[4.5,.42],[4.52,.5],[5.42,.5],[5.44,.42]],0,0,0,PET,0,72);
  k.to(5.45,.05,0,.47,0,COR,0,PI/2,0,TAU,72);
  k.to(4.5,.05,0,.47,0,STL,0,PI/2,0,TAU,72);
  k.to(5.42,.03,0,.24,0,TEA,.9,PI/2,0,TAU,72);
  for(let i=0;i<8;i++){
    const a=(i+.5)/8*TAU;
    k.st([S(a)*.7,.12,C(a)*.7],[S(a)*4.7,.12,C(a)*4.7],.1,STL,12);
    k.at(S(a)*5,0,C(a)*5,a+PI/2,()=>k.to(.47,.07,0,0,0,COR,0,0,PI/2,TAU,28));
  }
  // the bearing in the middle, and the cable drum hanging under it
  k.la([[0,.55],[.75,.55],[.9,.42],[.9,.05],[.62,-.3],[.4,-1.1],[.16,-1.35],[0,-1.35]],0,0,0,HUL,0,40);
  k.to(.9,.05,0,.3,0,COR,0,PI/2,0,TAU,40);
  k.to(.41,.05,0,-1.08,0,YEL,0,PI/2,0,TAU,30);
  // a control box and a mast on the deck
  k.at(0,.5,-4.97,PI,()=>{
    k.rb(.8,.75,.5,.1,0,.38,0,HUL);
    k.bx(.5,.26,.02,0,.5,.255,'#0a4450',.6);
    k.cy(.04,.055,2.2,.55,1.1,0,HUL,0,14);
    k.beacon(.55,2.18,0,AMB,2.4,.9);
    k.fine(()=>{
      for(let i=0;i<5;i++)k.bx(.06,.05+i*.035,.02,-.17+i*.085,.42+i*.017,.268,i==4?LIM:TEA,1);
      k.rb(.86,.07,.56,.03,0,.77,0,COR)
    })
  });
  k.fine(()=>{
    for(let i=0;i<72;i++){const a=i/72*TAU;k.bx(.05,.02,.8,S(a)*4.97,.51,C(a)*4.97,GRY,0,a)}
    const P=[];
    for(let i=0;i<=30;i++){const a=PI+.35+i/30*(TAU-.7);P.push([S(a)*5.34,1.15,C(a)*5.34]);if(i%3==0)k.cy(.025,.025,.66,S(a)*5.34,.83,C(a)*5.34,GRY,0,8)}
    k.pipe(P,.03,HUL)
  })
}
// the part that turns to the sun
function arrayTop(k){
  k.cy(.55,.62,.25,0,.66,0,DRK,0,32);
  k.to(4.1,.07,0,.78,0,STL,0,PI/2,0,TAU,64);
  for(const x of[-1.9,1.9])k.rb(.16,.16,7.4,.04,x,.86,0,STL);
  k.rb(3.9,.14,.2,.04,0,.8,0,STL);
  for(const z of ROWS){
    const half=Math.sqrt(RIM*RIM-(Math.abs(z)+.55)**2),n=Math.floor(half*2/1.42),w=half*2/n;
    for(let i=0;i<n;i++)panel(k,(i-(n-1)/2)*w,1.34,z,w-.05,1.5,.38);
    k.st([-half+.1,1.24,z],[half-.1,1.24,z],.06,GRY,12);
    for(const x of[-1.9,1.9])k.st([x,.9,z],[x,1.26,z],.06,STL,12);
    k.fine(()=>{for(const x of[-1.9,1.9])for(const s of[-1,1])k.st([x,.95,z],[x+s*.5,1.22,z],.03,STL,8)})
  }
}
function big(k,s,f){const o=k.o;k.o=o.clone().multiply(k.m(0,0,0,0,0,0,s,s,s));f();k.o=o}
TYPES.solarbig={name:'Solar array',r:6.2,h:9,txt:'Rows of panels on a round raft that turns to the sun. It makes nothing at night.',mk(k){
  big(k,1.35,()=>TYPES.solar.mk(k))
},dyn:[
  {at:[0,3.6,0],mk(k){k.cy(.08,.08,1,0,.5,0,DRK,0,12)},an(){}},
  {at:[0,5.4,0],mk:arrayRaft,an(){}},
  {at:[0,5.4,0],mk:arrayTop,an(){}}
]};

/* ---- the geothermal plant: a ring on legs round a hot vent. Four arms hold a crown over the chimneys that catches the heat, and copper
   pipes bring it down to four turbine halls. Everything in the middle is open, so the vent itself stays in view ---- */
const HOT='#ff8a3c',COP='#c8773a',GR=6.1;
TYPES.geo={name:'Geothermal plant',r:7.4,h:14,vent:1,txt:'Stands over a hot vent and turns its heat into power, day and night.',mk(k){
  // the ring, with a glowing seam and a deck
  k.la([[5.1,1.62],[5.02,1.4],[5.1,1.15],[5.4,.95],[6.7,.95],[7.05,1.15],[7.15,1.4],[7.05,1.62]],0,0,0,HUL,0,96);
  k.la([[5.1,1.62],[5.14,1.7],[7.01,1.7],[7.05,1.62]],0,0,0,PET,0,96);
  k.to(7.12,.045,0,1.4,0,HOT,1,PI/2,0,TAU,96);
  k.to(5.04,.045,0,1.4,0,HOT,1,PI/2,0,TAU,80);
  k.to(7.04,.05,0,1.68,0,COR,0,PI/2,0,TAU,96);
  // legs long enough for a slope
  for(let i=0;i<8;i++){
    const a=(i+.5)/8*TAU,x=S(a)*GR,z=C(a)*GR;
    k.cy(.2,.24,8.4,x,-3.1,z,STL,0,20);
    k.cy(.34,.42,.3,x,.86,z,HUL,0,24);
    k.to(.24,.05,x,.35,z,COR,0,PI/2,0,TAU,24)
  }
  for(let i=0;i<4;i++){
    // an arm, with a copper pipe along its inside
    k.at(0,0,0,(i+.5)/4*TAU,()=>{
      k.la([[.56,1.66],[.52,2],[.42,2.25],[0,2.3]],0,0,GR,HUL,0,28);
      k.pipe([[0,1.9,6.1],[0,4,6.25],[0,6.4,5.6],[0,8.3,4.1],[0,9.3,2.45]],.26,HUL);
      k.pipe([[0,1.9,5.7],[0,4,5.82],[0,6.2,5.2],[0,7.95,3.8],[0,8.8,2.5]],.09,COP);
      for(const[y,z]of[[3.2,6.24],[5.4,6]])k.to(.29,.05,0,y,z,COR,0,PI/2+(y>5?-.32:.02),0,TAU,26);
      k.fine(()=>{for(const[y,z,Y,Z]of[[4,5.82,4,6.2],[6.2,5.2,6.4,5.6],[7.95,3.8,8.3,4.1]])k.st([0,y,z],[0,Y,Z],.05,STL,10)})
    });
    // a turbine hall on the ring, with the heat glowing behind its windows
    k.at(0,0,0,i/4*TAU,()=>{
      k.la([[1.26,3.02],[1.2,3.36],[.95,3.76],[.5,3.98],[0,4.02]],0,0,GR,HUL,0,44);
      k.la([[1.2,2.5],[1.2,3.02]],0,0,GR,HOT,.55,44);
      k.la([[1.34,1.66],[1.32,2.2],[1.26,2.5]],0,0,GR,HUL,0,44);
      for(const y of[3.02,2.5])k.to(1.25,.05,0,y,GR,STL,0,PI/2,0,TAU,44);
      k.to(1.35,.06,0,1.76,GR,COR,0,PI/2,0,TAU,44);
      for(let j=0;j<12;j++){const a=j/12*TAU;k.bx(.09,.52,.07,S(a)*1.22,2.76,GR+C(a)*1.22,STL,0,a)}
      // the hot pipe from the crown
      k.pipe([[0,9.15,2.1],[0,8.9,3.2],[0,7.6,4.5],[0,5.6,5.6],[0,4.3,6],[0,3.9,GR]],.17,COP);
      k.cy(.3,.36,.3,0,4.05,GR,STL,0,26);
      for(const[y,z,t]of[[8.3,3.95,.75],[6.5,5.17,.45]])k.to(.2,.05,0,y,z,HOT,.9,PI/2-t,0,TAU,22);
      k.fine(()=>{
        for(let j=0;j<8;j++){const a=(j+.5)/8*TAU;k.cy(.04,.04,.04,S(a)*1.12,3.6,GR+C(a)*1.12,DRK,0,6)}
        k.to(.2,.028,.42,5,5.86,RED,0,0,PI/2,TAU,20);
        k.st([.05,5,5.86],[.42,5,5.86],.03,STL,8);
        for(let j=0;j<2;j++)k.st([.42,4.8,5.86],[.42,5.2,5.86],.018,RED,6,0)
      })
    })
  }
  // the crown: a bell over the chimneys that narrows to a throat, open at the top
  k.la([[2.62,8.25],[2.95,8.4],[2.95,8.75],[2.6,9.5],[1.95,10.3],[1.62,11.1],[1.6,12],[1.85,12.75],[1.8,12.9],[1.62,12.85],[1.4,12],[1.42,11.1],[1.75,10.2],[2.4,9.4],[2.7,8.7],[2.62,8.25]],0,0,0,HUL,0,72);
  k.to(2.97,.06,0,8.58,0,COR,0,PI/2,0,TAU,72);
  k.to(1.72,.05,0,10.85,0,COR,0,PI/2,0,TAU,56);
  k.to(1.86,.05,0,12.82,0,HOT,1,PI/2,0,TAU,56);
  k.to(2.9,.05,0,8.34,0,HOT,1,PI/2,0,TAU,72);
  for(let i=0;i<4;i++)k.to(2.3-i*.27,.09,0,8.8+i*.34,0,HOT,.8,PI/2,0,TAU,48);
  for(const s of[-1,1])k.beacon(s*1.72,12.85,0,s>0?RED:LIM,2.6,.8);
  // the control cabin, a walkway and a ladder down
  k.at(0,0,0,PI/4+.36,()=>{
    k.rb(1.5,1.15,1.1,.22,0,2.28,GR,HUL);
    k.bx(1.1,.46,.03,0,2.45,GR+.555,'#ffd9a0',.75);
    k.rb(1.6,.1,1.2,.2,0,2.9,GR,COR);
    k.fine(()=>{
      for(const x of[-.18,.18])k.bx(.05,.5,.05,x,2.45,GR+.57,STL);
      k.cy(.02,.03,1.1,.5,3.45,GR-.3,STL,0,8);
      k.ladder(0,GR+1.14,-1.2,1.75)
    })
  });
  k.fine(()=>{
    for(let i=0;i<8;i++){
      const P=[];
      for(let j=0;j<=5;j++){const a=(i+(i%2?.17:.36)+j/5*.47)/8*TAU; // clear of the halls
        P.push([S(a)*6.98,2.4,C(a)*6.98]);if(j%2)k.cy(.025,.025,.72,S(a)*6.98,2.05,C(a)*6.98,GRY,0,8)}
      k.pipe(P,.03,YEL)
    }
    for(let i=0;i<64;i++){const a=i/64*TAU;k.cy(.035,.035,.03,S(a)*5.2,1.72,C(a)*5.2,DRK,0,6)}
    for(let i=0;i<16;i++){const a=i/16*TAU;k.bx(.12,.9,.05,S(a)*1.68,11.6,C(a)*1.68,GRY,0,a)}
  })
},dyn:[{at:[0,11.75,0],mk(k){
  // the fan the hot water drives on its way out
  k.la([[0,.42],[.16,.36],[.3,.1],[.3,-.2],[0,-.3]],0,0,0,HUL,0,28);
  k.to(.3,.03,0,.02,0,COR,0,PI/2,0,TAU,28);
  for(let i=0;i<9;i++)k.at(0,0,0,i/9*TAU,()=>k.bx(.36,.035,1.02,0,0,.8,STL,0,0,0,.6))
},an:(o,t)=>o.rotation.y=t*2.2}]};

/* ---- batteries ----
   The glowing columns in the glass are how full it is: gauge is [height of the bottom], and js/game/power.js stretches them */
const CELL='#0b2f3a';
// one glass cell from y to y+h: end caps, a dark core and marks to read the level by
function tube(k,x,y,z,r,h){
  k.cy(r*.3,r*.3,h,x,y+h/2,z,CELL,0,16);
  k.gl(new T.CylinderGeometry(r,r,h,32,1,true),k.m(x,y+h/2,z));
  for(const[a,s]of[[y,-1],[y+h,1]]){
    k.cy(r*1.16,r*1.16,r*.34,x,a+s*r*.1,z,STL,0,32);
    k.to(r*1.1,r*.1,x,a-s*r*.12,z,COR,0,PI/2,0,TAU,32)
  }
  k.fine(()=>{
    for(let i=1;i<5;i++)k.to(r*1.01,r*.035,x,y+h*i/5,z,DRK,0,PI/2,0,TAU,30);
    for(let i=0;i<3;i++){const a=i/3*TAU+.5;k.st([x+S(a)*r*1.06,y,z+C(a)*r*1.06],[x+S(a)*r*1.06,y+h,z+C(a)*r*1.06],r*.05,STL,8)}
  })
}
const fill=(k,L,z,r,h)=>{
  k.indoor=false;
  for(const x of L){
    k.cy(r*.8,r*.8,h,x,h/2,z,TEA,.8,28);
    k.cy(r*.81,r*.81,h*.025,x,h*.99,z,'#d8fff4',1,28)
  }
};
ROOMS.ITEMS.battery={n:'Battery',w:1.2,d:.7,h:1.6,out:1,gauge:1,mk(k){
  k.rb(1.2,.12,.7,.12,0,.06,0,DRK);
  k.rb(1.14,.14,.64,.12,0,.18,0,HUL);
  // the cabinet at the back, and a hood that reaches over the cells
  k.rb(1.1,1.2,.26,.1,0,.8,-.17,HUL,0,0,0);
  k.rb(1.16,.17,.66,.14,0,1.44,0,HUL,0,0,0);
  k.rb(1.17,.035,.67,.14,0,1.345,0,COR);
  for(const s of[-1,1])k.rb(.09,1.1,.5,.04,s*.525,.8,.02,HUL,0,0,0);
  for(const x of[-.29,.29])tube(k,x,.32,.13,.165,.93);
  // the panel between the cells
  k.rb(.17,.86,.1,.03,0,.8,.05,PET);
  k.bx(.1,.16,.012,0,1.04,.106,'#0a4450',.7);
  k.fine(()=>{
    for(let i=0;i<4;i++)k.cy(.016,.016,.012,0,.5+i*.08,.106,[LIM,LIM,TEA,AMB][i],1,12,PI/2);
    for(let i=0;i<3;i++)k.bx(.07,.012,.014,0,1+i*.04,.108,TEA,1);
    for(let i=0;i<9;i++)k.bx(.03,.86,.05,-.4+i*.1,.82,-.32,GRY);
    // a handle, the two poles and their cables
    k.pipe([[-.2,1.52,0],[-.19,1.585,0],[.19,1.585,0],[.2,1.52,0]],.022,DRK);
    for(const s of[-1,1]){
      const c=s>0?COR:DRK;
      k.cy(.045,.055,.06,s*.4,1.55,-.1,STL,0,18);
      k.cy(.03,.03,.05,s*.4,1.59,-.1,c,0,14);
      k.pipe([[s*.4,1.6,-.1],[s*.5,1.61,-.2],[s*.55,1.5,-.34],[s*.55,.9,-.34],[s*.5,.12,-.33]],.026,c)
    }
    for(const x of[-.5,.5])for(const z of[-.26,.26])k.cy(.03,.03,.02,x,.255,z,DRK,0,6);
    k.bx(.12,.12,.01,.43,1.44,.332,YEL)
  });
  k.lamps.push([0,1.04,.14,LIM,.8])
},dyn:[{gauge:.34,mk(k){fill(k,[-.29,.29],.13,.165,.89)},an(){}}]};

const CELLX=[-1.5,-.75,0,.75,1.5];
ROOMS.ITEMS.batbig={n:'Battery bank',w:4.6,d:2,h:3,out:1,sea:1,stop:1,gauge:1,steep:1.2,mk(k){
  // a wide foot that reaches into the sand where the ground is uneven
  k.rb(4.6,1,2,.5,0,-.34,0,PET);
  k.rb(4.62,.06,2.02,.5,0,.13,0,COR);
  k.rb(4.4,.22,1.84,.46,0,.27,0,HUL,0,0,0);
  // back wall, round ends and the roof
  k.rb(4,1.9,.62,.2,0,1.3,-.5,HUL,0,0,0);
  for(const s of[-1,1]){
    k.cap(.3,1.5,s*2,1.3,.18,HUL);
    k.rb(.5,1.95,.9,.22,s*1.98,1.3,-.3,HUL,0,0,0);
    k.to(.305,.03,s*2,.75,.18,COR,0,PI/2,0,TAU,32);
    k.to(.305,.03,s*2,1.85,.18,TEA,.9,PI/2,0,TAU,32)
  }
  k.rb(4.5,.26,1.9,.5,0,2.42,0,HUL,0,0,0);
  k.rb(4.52,.05,1.92,.5,0,2.3,0,TEA,0,.85);
  k.rb(3.9,.14,1.4,.4,0,2.6,0,PET);
  for(const x of CELLX)tube(k,x,.5,.32,.26,1.68);
  // a cooling fan in the roof over each half
  for(const x of[-1.1,1.1]){
    k.la([[.66,2.6],[.62,2.82],[.56,2.86],[.5,2.82],[.5,2.6]],x,0,0,HUL,0,44);
    k.cy(.5,.5,.03,x,2.69,0,DRK,0,36)
  }
  k.rb(.62,.13,.8,.06,0,2.72,0,HUL);
  k.bx(.36,.02,.1,0,2.79,.16,LIM,1);
  k.fine(()=>{
    for(const x of[-1.1,1.1]){
      for(const r of[.18,.34])k.to(r,.014,x,2.85,0,STL,0,PI/2,0,TAU,30);
      for(let i=0;i<3;i++)k.bx(1.04,.022,.022,x,2.85,0,STL,0,i/3*PI)
    }
    // ribs behind, bus bars along the cells, bolts and cables
    for(let i=0;i<19;i++)k.rb(.07,1.5,.14,.02,-1.8+i*.2,1.3,-.85,GRY);
    for(const y of[.46,2.22])k.rb(3.6,.05,.08,.02,0,y,.64,'#c8773a');
    for(const x of[-1.125,-.375,.375,1.125]){
      k.rb(.12,1.5,.06,.02,x,1.34,-.16,PET);
      for(let i=0;i<5;i++)k.bx(.05,.05,.012,x,.86+i*.24,-.126,i<4?TEA:LIM,.9)
    }
    for(let i=0;i<9;i++)k.cy(.04,.04,.03,-2+i*.5,.385,.8,DRK,0,6);
    for(const s of[-1,1])for(let i=0;i<2;i++)k.pipe([[s*2.1,2.1-i*.16,-.6],[s*2.36,1.95-i*.16,-.66],[s*2.38,1,-.68-i*.12],[s*2.34,.1,-.7-i*.12],[s*2.42,-.3,-.7-i*.12]],.05,i?DRK:COR);
    k.bx(.3,.3,.012,2,1.3,.486,YEL);
    k.bx(.05,.16,.014,2,1.32,.49,DRK);
    k.bx(.05,.04,.014,2,1.2,.49,DRK)
  });
  for(const s of[-1,1])k.beacon(s*1.92,2.55,.45,TEA,1.8,.7)
},dyn:[
  {gauge:.53,mk(k){fill(k,CELLX,.32,.26,1.62)},an(){}},
  ...[-1.1,1.1].map(x=>({mk(k){
    for(let i=0;i<7;i++)k.at(0,0,0,i/7*TAU,()=>k.bx(.16,.015,.4,0,0,.26,GRY,0,0,0,.45));
    k.cy(.1,.12,.08,0,.01,0,COR,0,24)
  },an(m,t){m.position.set(x,2.77,0);m.rotation.y=t*2.6*Math.sign(x)}}))
]};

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
