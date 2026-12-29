/* Sub dock models. A dock is one base piece, `quay`: a control room 3 by 1 squares that rooms and corridors join, with a harbour
   in front of it, 3 by 2 squares, where submarines park between two piers. The front is +z here, and r turns it a quarter at a
   time (0 +z, 1 +x, 2 -z, 3 -x). js/game/quay.js holds the rules. */
const QUAYKIT=(()=>{
const T=THREE,PI=Math.PI,TAU=PI*2,S=Math.sin,C=Math.cos;
const {Kit,C:{CRM,GRY,STL,DRK,COR,TEA,AMB,YEL,LIM,RED}}=MODELS;
// the outside of every building: pearl white, with soft gray for frames and legs
const HUL='#dbe3e2',PET='#8399a0';
const {PIECES,wall,bits:{plate,legs}}=ROOMS;
const WARM='#ffdfa8',FLOOR='#5d6f77',GLOW='#fff1d2',NAVY='#0d3a44',WOOD='#b98552';
const PIER=6.2,       // the middle of a pier, to the side
  WIDE=2.3,           // how wide a pier is
  Z0=2.6,Z1=12.4,     // where the harbour starts and ends
  CRANE=9,TOP=8.3;    // the crane: how far out, and how high its beam is
// what you walk round indoors: x, z, half its width and half its depth
const THINGS=[[-5,1.72,1.7,.5],[-5.75,.9,.3,.34],[-4.25,.9,.3,.34],[5,1.72,1.55,.48],[-2.5,-1.86,.84,.34],[2.5,-1.86,.84,.34],[2.42,1.86,.5,.3],[-2.42,1.86,.5,.3]];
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
const PEARL='#e3e8e6',INK='#1d3a48',OAK='#c0925f',WALNUT='#75503a',BRASS='#d0a556',MINT='#7feee2',CREAM='#f1e8d4',CLOTH=17,TIMBER=29,GLOSS=21,SATIN=0;
const slats=(k,w,h,y,z)=>{for(let n=Math.round(w/.12),i=0;i<n;i++)k.rb(w/n-.018,h,.03,.012,(i-(n-1)/2)*w/n,y,z,i%2?OAK:'#b98552',0,0,TIMBER)};
// a swivel chair, its back at -z
function chair(k,c){
  const F=FURNITURE;
  for(let i=0;i<5;i++){const a=i/5*TAU;k.st([0,.1,0],[S(a)*.27,.05,C(a)*.27],.02,PEARL,8);k.sp(.035,S(a)*.27,.035,C(a)*.27,INK,0,1,1,1,10)}
  k.cy(.035,.045,.34,0,.27,0,STL,0,14);
  F.soft(k,.5,.12,.48,0,.49,.02,c,{r:.055,puff:.025});
  F.soft(k,.46,.5,.1,0,.84,-.24,c,{r:.048,rx:-.12,puff:.01,belly:.12});
  k.pipe([[0,.44,-.1],[0,.46,-.27],[0,.7,-.31]],.022,STL);
  for(const s of[-1,1]){k.pipe([[s*.2,.45,0],[s*.29,.5,0],[s*.29,.68,0]],.014,STL);k.rb(.06,.04,.26,.018,s*.29,.7,.02,WALNUT,0,0,TIMBER)}
}
/* the harbour desk: a slatted front, a sloping panel with instruments, and a curved glass chart of the reef over it.
   +z is the side you sit on */
function console_(k){
  k.at(-5,0,1.72,PI,()=>{
    const F=FURNITURE,R=2.5;
    k.rb(3.1,.74,.5,.1,0,.43,-.16,PEARL,0,0,SATIN);
    k.rb(3,.09,.56,.03,0,.045,-.14,INK);
    k.bx(2.9,.014,.012,0,.105,.13,MINT,.95);
    slats(k,2.86,.56,.46,.1);
    k.rb(3.36,.06,.86,.028,0,.83,.02,WALNUT,0,0,TIMBER);
    // the sloping panel, with three lit screens in it
    F.slabOf(k,[[-1.55,-.17],[1.55,-.17],[1.47,.17],[-1.47,.17]],.05,0,.95,-.17,PEARL,SATIN,{rx:-.95,e:.014});
    for(const x of[-1,0,1]){
      F.slabOf(k,[[-.38,-.11],[.38,-.11],[.38,.11],[-.38,.11]],.014,x,.977,-.148,'#0f4f59',SATIN,{rx:-.95,glow:.5});
      k.fine(()=>{for(let i=0;i<3;i++)F.slabOf(k,[[-.3,-.008],[-.02+.1*((i*2+x+1)%3),-.008],[-.02+.1*((i*2+x+1)%3),.008],[-.3,.008]],.004,x,.985+(i-1)*.034,-.139-(i-1)*.048,[MINT,CREAM,AMB][i],SATIN,{rx:-.95,glow:1})})
    }
    // the chart: glass bent round the people at the desk, with the reef drawn on it in light
    const at=(u,v,o=0)=>[S(u/R)*(R-o),1.13+v,-.42+(1-C(u/R))*R*.9+o],
      line=(P,r,c,n)=>k.add(new T.TubeGeometry(new T.CatmullRomCurve3(P.map(p=>new T.Vector3(...at(p[0],p[1],-.012)))),n||P.length*3,r,5),c,1,k.m(0,0,0));
    {
      const g=new T.PlaneGeometry(2.7,.86,18,1),p=g.attributes.position;
      for(let i=0;i<p.count;i++)p.setXYZ(i,...at(p.getX(i),p.getY(i)+.47));
      k.gl(g);
      const rim=v=>Array.from({length:13},(_,i)=>at((i/6-1)*1.35,v));
      for(const v of[.03,.91])k.add(new T.TubeGeometry(new T.CatmullRomCurve3(rim(v).map(q=>new T.Vector3(...q))),26,v<.1?.026:.016,8),v<.1?BRASS:STL,0,k.m(0,0,0),2);
      for(const s of[-1,1])k.pipe([at(s*1.35,-.28),at(s*1.35,.03),at(s*1.35,.91)],.016,STL)
    }
    k.fine(()=>{
      // depth lines round two hills, the way out to sea, and where every sub is
      for(const[x,y,r,q]of[[-.62,.5,.3,3],[.58,.44,.34,4]])for(let j=1;j<=q;j++)
        line(Array.from({length:19},(_,i)=>{const a=i/18*TAU,w=r*j/q*(1+.16*S(a*3+x*4)+.08*C(a*2+j));return[x+S(a)*w*1.5,y+C(a)*w]}),.0036,j==q?'#4fc9cf':MINT,54);
      line([[-1.2,.14],[-.6,.12],[0,.3],[.1,.62],[.7,.84],[1.25,.8]],.006,AMB,40);
      for(const[x,y,c]of[[-.62,.5,CREAM],[.04,.46,COR],[.7,.84,COR],[-1.05,.13,LIM]])k.sp(.022,...at(x,y,-.014),c,1,1,1,.5,14);
      for(let i=0;i<5;i++)line([[-1.3,.1+i*.18],[-1.26,.1+i*.18]],.004,CREAM,1);
      // a throttle, a microphone, a mug and a logbook
      k.rb(.2,.05,.2,.02,1.42,.885,.2,INK);
      k.st([1.42,.9,.2],[1.42,1.05,.15],.012,STL,10);
      k.sp(.034,1.42,1.07,.145,COR,0,1,1,1,18);
      k.cy(.05,.06,.02,-1.42,.87,.12,INK,0,20);
      k.pipe([[-1.42,.87,.12],[-1.42,1.02,.08],[-1.36,1.1,.2]],.009,STL);
      k.cap(.022,.03,-1.35,1.11,.22,INK,0,1.1);
      k.la([[0,.003],[.03,.003],[.036,.02],[.037,.088],[.032,.088],[.031,.07],[0,.07]],.52,.86,.3,CREAM,0,18,GLOSS);
      k.to(.024,.006,.565,.906,.3,CREAM,0,0,0,TAU,12);
      k.rb(.3,.025,.22,.008,-.55,.873,.29,'#2f4d6b',.12,0,CLOTH);
      k.bx(.28,.006,.2,-.55,.889,.29,CREAM,0,.12)
    });
    k.fine(()=>{for(const x of[-.75,.75])k.at(x,0,.8,PI+x*.3,()=>chair(k,x<0?'#d06a48':'#4f8f93'))})
  })
}
// the workbench, with a brass propeller on it that is being mended
function bench(k){
  k.at(5,0,1.72,PI,()=>{
    const F=FURNITURE;
    k.rb(3,.08,.9,.03,0,.88,0,OAK,0,0,TIMBER);
    k.rb(2.86,.07,.7,.03,0,.035,-.02,INK);
    for(const x of[-.95,.95]){
      k.rb(.9,.78,.76,.05,x,.45,-.02,PEARL,0,0,SATIN);
      for(let i=0;i<3;i++){k.rb(.8,.21,.025,.02,x,.2+i*.245,.37,i%2?'#d3dbd9':'#dde3e1',0,0,SATIN);k.rb(.3,.022,.03,.01,x,.27+i*.245,.39,BRASS,0,0,2)}
    }
    k.rb(.98,.03,.66,.012,0,.3,-.02,OAK,0,0,TIMBER);
    k.bx(2.8,.012,.012,0,.83,.42,MINT,.95);
    // the propeller lies on a felt mat
    k.rb(.92,.012,.7,.006,-.62,.926,0,INK,0,0,CLOTH);
    k.at(-.62,.95,0,.4,()=>{
      k.la([[0,.17],[.03,.165],[.075,.12],[.095,.05],[.1,0],[0,0]],0,0,0,BRASS,0,30,GLOSS);
      for(let i=0;i<5;i++){
        const a=i/5*TAU,s=new T.Shape;
        s.moveTo(-.03,.07);
        s.bezierCurveTo(-.12,.16,-.13,.3,-.03,.34);
        s.bezierCurveTo(.06,.35,.12,.24,.03,.07);
        k.at(0,.055,0,a,()=>F.slabOf(k,s,.018,0,0,0,i==2?'#e6c57e':'#c08a3c',GLOSS,{rx:PI/2-.05,ry:.0,rz:.0,e:.006,n:8}))
      }
    });
    k.fine(()=>{
      // a bent lamp, a vise, an open toolbox and a row of jars
      k.cy(.09,.1,.025,-1.28,.932,-.24,INK,0,24);
      k.pipe([[-1.28,.94,-.24],[-1.3,1.28,-.26],[-1.02,1.5,-.12]],.014,BRASS);
      k.at(-1,1.48,-.1,0,()=>{k.la([[.02,.06],[.045,.05],[.11,-.05],[.105,-.055]],0,0,0,'#d06a48',0,26,GLOSS);k.sp(.04,0,-.035,0,WARM,1,1,.7,1,14)});
      k.rb(.16,.1,.2,.03,.2,.97,.26,'#3d5a68');
      for(const z of[.2,.33])k.rb(.22,.11,.05,.015,.2,1.06,z,STL,0,0,2);
      k.st([.2,1.0,.34],[.2,1.0,.47],.014,STL,10);
      k.st([.12,1.0,.46],[.28,1.0,.46],.008,STL,8);
      k.rb(.5,.17,.26,.03,.98,1.01,.06,'#d06a48',.1,0,GLOSS);
      k.rb(.46,.02,.22,.008,.98,1.1,.06,INK,.1);
      k.pipe([[.78,1.09,.04],[.8,1.2,.04],[1.16,1.2,.08],[1.18,1.09,.08]],.013,WALNUT);
      for(let i=0;i<4;i++){const x=.5+i*.17;k.cy(.045,.045,.11,x,.975,-.32,['#7fa07a','#e0a63c','#4f8f93',CREAM][i],0,18);k.cy(.048,.048,.025,x,1.04,-.32,STL,0,18)}
      for(const[i,x]of[[0,.42],[1,.5],[2,.58]]){k.cap(.014,.1,x,.935,.3,['#d06a48',INK,'#e0a63c'][i],0,PI/2);k.st([x,.935,.23],[x,.935,.1],.006,STL,6)}
      // a coil of rope and a box on the shelf below
      for(let i=0;i<4;i++)k.to(.17-i*.008,.024,-.2,.34+i*.043,0,'#d9c08a',0,PI/2,0,TAU,26);
      k.rb(.34,.24,.34,.03,.24,.44,-.02,'#7fa07a')
    })
  })
}
/* a diving suit on a hanger, with its boots below and its helmet on the shelf above. y: the shoulders */
function suit(k,x,c){
  const F=FURNITURE,DARK='#2b3f49';
  k.at(x,0,.02,0,()=>{
    k.pipe([[0,1.76,0],[0,1.66,0],[0,1.6,0]],.01,STL);
    // the body tapers at the waist and is flatter than it is wide
    k.add(new T.LatheGeometry([[0,.78],[.13,.78],[.165,.84],[.155,1],[.15,1.1],[.175,1.25],[.19,1.38],[.17,1.48],[.1,1.55],[.075,1.58],[0,1.58]].map(q=>new T.Vector2(...q)),28),c,0,k.m(0,0,0,0,0,0,1,1,.62),CLOTH);
    k.add(new T.TorusGeometry(.08,.018,8,28),BRASS,0,k.m(0,1.59,0,PI/2,0,0,1,.8,1),2);
    for(const s of[-1,1]){
      F.tube(k,[[s*.14,1.47,0],[s*.215,1.36,.0],[s*.235,1.14,.015],[s*.225,.92,.05]],.052,c,{n:12,seg:14,kind:CLOTH});
      k.sp(.062,s*.15,1.455,0,c,0,1.1,.9,1,16,0,0);
      k.cy(.057,.055,.05,s*.225,.92,.05,DARK,0,16);
      k.cap(.043,.07,s*.224,.84,.06,DARK,0,.1);
      F.tube(k,[[s*.075,.85,0],[s*.085,.6,.01],[s*.09,.36,0]],.07,c,{n:12,seg:10,kind:CLOTH});
      k.cy(.075,.075,.05,s*.09,.36,0,DARK,0,18);
      // boots
      k.rb(.12,.15,.15,.05,s*.09,.2,-.03,DARK,0,0,CLOTH);
      k.rb(.125,.08,.27,.045,s*.09,.16,.045,DARK,0,0,CLOTH);
      k.rb(.13,.025,.28,.012,s*.09,.118,.045,CREAM);
      k.fine(()=>{k.rb(.09,.13,.02,.02,s*.085,.6,.072,DARK,0,0,CLOTH);k.bx(.012,.36,.004,s*.236,1.13,.066,CREAM,.3)})
    }
    k.fine(()=>{
      // zip, belt with its buckle, and the lit panel on the chest
      k.bx(.012,.42,.01,0,1.2,.108,STL);
      k.add(new T.TorusGeometry(.163,.02,8,32),DARK,0,k.m(0,.98,0,PI/2,0,0,1,.64,1),CLOTH);
      k.rb(.07,.05,.02,.01,0,.98,.112,BRASS,0,0,2);
      k.rb(.1,.07,.03,.012,.085,1.34,.108,INK);
      k.bx(.07,.012,.006,.085,1.355,.125,MINT,1);
      k.bx(.045,.012,.006,.075,1.33,.125,AMB,1)
    });
    // the helmet
    k.sp(.15,0,1.99,0,PEARL,0,1,1.02,1,30);
    k.sp(.135,0,1.99,.034,'#0f3340',.05,1,.86,1,28);
    k.add(new T.TorusGeometry(.122,.012,8,36),BRASS,0,k.m(0,1.99,.075,0,0,0,1,.9,1),2);
    k.cy(.115,.125,.05,0,1.855,0,c,0,30);
    k.fine(()=>{for(const s of[-1,1]){k.cy(.035,.035,.03,s*.15,1.98,-.01,c,0,18,0,0,PI/2);k.cy(.018,.018,.04,s*.155,1.98,-.01,STL,0,12,0,0,PI/2)}})
  })
}
// an open wardrobe with two suits, beside the doors at the back
function suits(k,x){
  k.at(x,0,-1.86,0,()=>{
    k.rb(1.64,2.3,.05,.03,0,1.15,-.29,WALNUT,0,0,TIMBER);
    k.at(0,0,-.28,0,()=>slats(k,1.5,2.1,1.14,.02));
    for(const s of[-1,1]){k.rb(.06,2.3,.64,.025,s*.8,1.15,0,PEARL);k.rb(.02,1.9,.44,.008,s*.835,1.16,0,OAK,0,0,TIMBER)}
    k.rb(.035,1.7,.5,.015,0,.93,-.04,PEARL,0,0,SATIN);
    k.rb(1.67,.1,.66,.03,0,.05,0,INK);
    k.rb(1.67,.07,.66,.03,0,2.27,0,PEARL,0,0,SATIN);
    k.rb(1.54,.03,.52,.012,0,1.8,-.03,OAK,0,0,TIMBER);
    k.bx(1.5,.012,.02,0,2.225,.26,WARM,1);
    k.bx(1.5,.012,.012,0,1.778,.215,WARM,1);
    k.bx(1.5,.012,.012,0,.106,.3,MINT,.95);
    suit(k,-.4,x<0?'#d9603c':'#3f8f97');
    suit(k,.4,x<0?'#e0a63c':'#d9603c')
  })
}
// a small Minnow under glass, on a pearl stand
function model(k){
  k.at(2.42,0,1.86,PI,()=>{
    k.rb(.92,.86,.5,.07,0,.45,0,PEARL,0,0,SATIN);
    k.rb(.84,.08,.44,.03,0,.04,0,INK);
    k.rb(.98,.05,.56,.02,0,.9,0,WALNUT,0,0,TIMBER);
    k.gl(new T.BoxGeometry(.86,.44,.44),k.m(0,1.145,0));
    for(const u of[-1,1])for(const v of[-1,1])k.cy(.008,.008,.44,u*.43,1.145,v*.22,BRASS,0,8);
    k.pipe([[-.43,1.365,-.22],[.43,1.365,-.22]],.008,BRASS);
    k.pipe([[-.43,1.365,.22],[.43,1.365,.22]],.008,BRASS);
    k.fine(()=>{
      k.rb(.34,.1,.012,.02,0,.68,.252,BRASS,0,0,2);
      k.st([0,.92,0],[0,1.06,0],.01,BRASS,10);
      k.cy(.09,.1,.02,0,.935,0,INK,0,26);
      k.at(0,1.15,0,PI/2-.25,()=>{
        const Y='#ffb52e';
        k.add(new T.LatheGeometry([[0,-.31],[.035,-.3],[.07,-.22],[.1,-.08],[.108,.06],[.1,.14],[0,.14]].map(q=>new T.Vector2(...q)),32),Y,0,k.m(0,0,0,PI/2),GLOSS);
        k.sp(.099,0,0,.14,'#9fe6ea',.22,1,1,1,26);
        k.to(.102,.012,0,0,.135,CREAM,0,0,0,TAU,32);
        k.rb(.07,.05,.13,.02,0,.115,.0,Y,0,0,GLOSS);
        for(const s of[-1,1]){
          k.cap(.026,.1,s*.125,-.02,-.12,CREAM,0,PI/2);
          k.to(.03,.006,s*.125,-.02,-.19,'#d9603c',0,0,0,TAU,18);
          k.pipe([[s*.06,-.08,.1],[s*.09,-.13,.08],[s*.09,-.13,-.12]],.009,INK);
          k.sp(.017,s*.06,.075,.17,WARM,1,1,1,1,10)
        }
        k.rb(.012,.12,.08,.005,0,.06,-.27,'#d9603c');
        k.rb(.2,.012,.07,.005,0,0,-.27,'#d9603c')
      })
    })
  })
}
// green beside the airlock
function planter(k){
  const put=(t,x,y,ry)=>k.at(x,y,0,ry,()=>{const q=ROOMS.ITEMS[t];q.mk(k);if(q.pl)ROOMS.both(k,()=>q.pl(k))});
  k.at(-2.42,0,1.86,PI,()=>{
    k.rb(.98,.5,.5,.09,0,.27,0,PEARL,0,0,SATIN);
    k.rb(.9,.06,.44,.03,0,.03,0,INK);
    k.bx(.86,.012,.012,0,.075,.235,MINT,.95);
    k.bx(.86,.02,.38,0,.515,0,'#4a3a2c',0,0,0,0,20);
    put('snake',-.28,.12,0);
    put('snake',.02,.06,2);
    put('monst',.28,.1,1)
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
    k.beacon(o*.55,2.08,l/2-.4,s>0?'#3cf08c':RED,3.4,1.2)
  })
}
/* a slim pearl arch over the harbour, like the ones on the monorail stations. The trolley with the hook runs along its middle */
function crane(k){
  const L=[[-PIER,0],[-PIER,3],[-PIER,5.6],[-5.7,7.3],[-4.3,8.15],[-2.6,TOP],[0,TOP],[2.6,TOP],[4.3,8.15],[5.7,7.3],[PIER,5.6],[PIER,3],[PIER,0]];
  for(const z of[-.32,.32])RAILKIT.rod(k,L.map(([x,y])=>[x,y,CRANE+z]),.17,HUL,56,0,10);
  RAILKIT.rod(k,L.slice(1,-1).map(([x,y])=>[x*.985,y-.13,CRANE]),.05,TEA,48,1,6);
  // rungs between the two pipes
  for(const[x,y]of[[-PIER,1.6],[-PIER,3.2],[-PIER,4.8],[-5.72,7.25],[-4.1,8.2],[4.1,8.2],[5.72,7.25],[PIER,4.8],[PIER,3.2],[PIER,1.6]])k.cy(.08,.08,.6,x,y,CRANE,PET,0,12,PI/2);
  k.rb(6.6,.16,.34,.06,0,TOP-.24,CRANE,PET);
  for(const s of[-1,1]){
    k.rb(.9,.4,1.3,.14,s*PIER,.2,CRANE,PET);
    for(const z of[-.32,.32])k.cy(.23,.23,.16,s*PIER,.9,CRANE+z,COR,0,22);
    k.lamp(s*5.75,7.75,CRANE,AMB,2.6)
  }
  // work lights that shine down on the water
  for(const x of[-4.1,4.1]){k.la([[.05,.24],[.14,.2],[.34,-.04],[.3,-.06]],x,TOP-.62,CRANE,PEARL,0,30,GLOSS);k.sp(.17,x,TOP-.65,CRANE,GLOW,1,1,.6,1,18)}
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

// glass in the roof with a frame round it, and lines of light under its edge
function skylight(k){
  k.gl(new T.BoxGeometry(2.24,.03,2.24),k.m(0,3.4,0));
  for(const s of[-1,1]){
    k.rb(2.6,.24,.2,.05,0,3.4,s*1.2,PET);
    k.rb(.2,.24,2.2,.05,s*1.2,3.4,0,PET);
    k.bx(2.5,.04,.09,0,2.95,s*1.32,WARM,.95);
    k.bx(.09,.04,2.5,s*1.32,2.95,0,WARM,.95)
  }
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
        plate(k,5,5,.236,0,-.296,0,[],HUL,1);
        // oak floors and paneled ceilings like every other room, with a skylight in the middle
        const sky=!x,hole=sky?[{x:0,z:0,w:2.2,d:2.2}]:[];
        SHELL.slab(k,.06,-.06,[],SHELL.OAK,16,c.e,sky?2:1,c);
        SHELL.slab(k,.05,2.98,hole,'#d9dbd6',15,c.e,0,c);
        SHELL.ceiling(k,e,sky,false);
        plate(k,5,5,.3,0,3.03,0,hole,HUL,1);
        if(sky)skylight(k);
        else{k.to(.62,.05,0,2.92,0,STL,0,PI/2,0,TAU,40);k.cy(.58,.58,.03,0,2.95,0,WARM,.95,36)}
        e.forEach((q,d)=>{if(q!='open')k.at(0,0,0,d*PI/2,()=>wall(k,q,5,0,x*3+d+5))});
        if(c.legs)legs(k,2.1,-.3,c.legs)
      })
    }
    for(const x of[-1,1])for(const z of[-1,1]){k.cy(.3,.3,3.7,x*7.36,1.45,z*2.36,HUL,0,24);for(const y of[-.115,3.1])k.cy(.34,.34,.12,x*7.36,y,z*2.36,COR,0,24);SHELL.column(k,x*7.36,z*2.36)}
    // a round drain where you come in from the water, in a ring of light
    k.cy(.86,.86,.012,0,.004,1.08,INK,0,48);
    k.to(.88,.022,0,.008,1.08,BRASS,0,PI/2,0,TAU,56);
    k.to(.8,.008,0,.012,1.08,MINT,.95,PI/2,0,TAU,56);
    k.fine(()=>{for(let i=-5;i<6;i++)k.rb(2*Math.sqrt(.56-i*i*.0182),.012,.05,.006,0,.012,1.08+i*.135,'#8b9da2',0,0,2)});
    console_(k);
    bench(k);
    // not drawn from far away
    k.fine(()=>{
      suits(k,-2.5);
      suits(k,2.5);
      model(k);
      planter(k)
    });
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
  k.rb(1.1,.34,.8,.1,0,TOP-.48,0,PEARL,0,0,SATIN);
  k.bx(1.12,.05,.82,0,TOP-.52,0,TEA,1);
  for(const s of[-1,1])k.cy(.025,.025,1.7,s*.12,TOP-1.4,0,STL,0,8);
  k.rb(.44,.3,.26,.08,0,TOP-2.3,0,COR,0,0,GLOSS);
  k.pipe([[0,TOP-2.4,0],[0,TOP-2.7,0],[.16,TOP-2.86,0],[.1,TOP-3.02,0],[-.1,TOP-2.98,0]],.045,STL)
};
return{PIER,Z0,Z1,CRANE,THINGS,BLOCKS,hook}
})();
