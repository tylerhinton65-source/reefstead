/* Sub dock models. A dock is one base piece, `quay`: a control room 3 by 1 squares that rooms and corridors join, with a harbour
   in front of it, 3 by 2 squares: a closed hall with a pool, where a submarine comes in through a round gate. The front is +z here, and r turns it a quarter at a
   time (0 +z, 1 +x, 2 -z, 3 -x). js/game/quay.js holds the rules. */
const QUAYKIT=(()=>{
const T=THREE,PI=Math.PI,TAU=PI*2,S=Math.sin,C=Math.cos;
const {Kit,C:{CRM,GRY,STL,DRK,COR,TEA,AMB,YEL,LIM,RED}}=MODELS;
// the outside of every building: pearl white, with soft gray for frames and legs
const HUL='#dbe3e2',PET='#8399a0';
const {PIECES,wall,bits:{plate,legs}}=ROOMS;
const WARM='#ffdfa8',FLOOR='#5d6f77',GLOW='#fff1d2',NAVY='#0d3a44',WOOD='#b98552';
const Z0=2.5,Z1=12.5,   // where the hall starts and ends
  HALF=7.3,HIGH=8.3,    // half its width inside, and its height
  GATE={y:2.2,r:2.62},  // the round gate: its middle and how wide
  POOL={x:2.6,z0:5.1},  // the pool: half its width, and where it starts. It ends at the gate
  DOOR=[-5.5],          // the small door for swimmers in the front wall
  RAIL=[3.3,6.15];      // the crane's rails: to the side, and how high
// what you walk round indoors: x, z, half its width and half its depth
const THINGS=[[-5,1.72,1.7,.5],[-5.75,.9,.3,.34],[-4.25,.9,.3,.34],[5,1.72,1.55,.48],[-2.5,-1.86,.84,.34],[2.5,-1.86,.84,.34],[2.42,1.86,.5,.3],[-2.42,1.86,.5,.3]];
// what you bump into outside: x0, x1, y0, y1, z0, z1. The hall is round on top
const BLOCKS=[
  [-HALF-.4,HALF+.4,-.6,5,Z0,Z1+.3],
  [-6.4,6.4,5,7,Z0,Z1+.3],
  [-4.6,4.6,7,HIGH+.5,Z0,Z1+.3],
  [-7,-3,3.3,6.6,-2,2]
];
// what stands on the docks, measured like THINGS
THINGS.push([HALF-.62,Z0+3.3,.42,1.15],[HALF-1,Z1-1.4,.75,.5],[HALF-1.25,Z0+1.12,.7,.6],[-HALF+.66,Z0+3.1,.3,1.05]);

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

/* ---- the harbour: a closed hall with the sea inside ----
   Tyler, Jan 2 2027: "maybe it surfaces and you get out on a little dock somehow? [...] we gotta nail this room". A sub comes in through the
   round gate, the gate shuts, the water drops, and it floats beside the dock you walk on. The walls stand still and are part of the room's
   model. What moves (gate, water, jetway, crane) is made by `moving`, and js/game/slipway.js moves it.
   HALF: half its width, HIGH: the top of the roof inside, GATE: the round way out, POOL: the edges of the pool */
const arch=(()=>{
  // the outline of the roof, walked along at an even pace: u from 0 (left, on the floor) to 1 (right). Gives x, y and which way is out
  const P=[],N=400,pw=(v,e)=>Math.sign(v)*Math.pow(Math.abs(v),e);
  for(let i=0;i<=N;i++){const a=PI*(1-i/N);P.push([pw(C(a),.62)*HALF,Math.pow(Math.abs(S(a)),.74)*HIGH])}
  const L=[0];
  for(let i=1;i<=N;i++)L.push(L[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));
  return u=>{
    const s=Math.min(1,Math.max(0,u))*L[N];
    let i=1;
    while(i<N&&L[i]<s)i++;
    const f=(s-L[i-1])/(L[i]-L[i-1]||1),a=P[i-1],b=P[i],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;
    return[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,-(b[1]-a[1])/l,(b[0]-a[0])/l]
  }
})();
// a long curved panel of that roof from u0 to u1 and z0 to z1, pushed out by `off`. inn: you look at it from inside
function sheet(u0,u1,z0,z1,off,inn){
  const n=Math.max(2,Math.ceil((u1-u0)*44)),p=[],m=[],uv=[],ix=[];
  for(let i=0;i<=n;i++){
    const[x,y,a,b]=arch(u0+(u1-u0)*i/n),q=inn?-1:1;
    for(const z of[z0,z1]){p.push(x+a*off,y+b*off,z);m.push(a*q,b*q,0);uv.push(i/n,z==z0?0:1)}
    if(i<n){const v=i*2;inn?ix.push(v,v+2,v+1,v+1,v+2,v+3):ix.push(v,v+1,v+2,v+1,v+3,v+2)}
  }
  const g=new T.BufferGeometry;
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('normal',new T.Float32BufferAttribute(m,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setIndex(ix);
  return g
}
const rib=(k,z,off,r,c,g=0,u0=0,u1=1,n=8)=>RAILKIT.rod(k,Array.from({length:33},(_,i)=>{const[x,y,a,b]=arch(u0+(u1-u0)*i/32);return[x+a*off,y+b*off,z]}),r,c,64,g,n);
const BAYS=[Z0,Z0+2.5,Z0+5,Z0+7.5,Z1],
  GLASS=[[.055,.15],[.4,.6],[.85,.945]],                        // where the roof is glass: two long windows at the height of your eyes, and the top
  SHUT=[[0,.055],[.15,.4],[.6,.85],[.945,1]];
// the shape of an end wall, down to y0, as it is seen from +z
function gable(y0,hole){
  const s=new T.Shape,P=[];
  for(let i=0;i<=60;i++){const[x,y]=arch(i/60);if(y>=y0)P.push([x,y])}
  s.moveTo(P[0][0],y0);
  for(const[x,y]of P)s.lineTo(x,y);
  s.lineTo(P.at(-1)[0],y0);
  s.closePath();
  if(hole){const h=new T.Path;h.absarc(0,GATE.y,GATE.r,0,TAU,true);s.holes.push(h)}
  return s
}
const ext=(s,d,n=24)=>new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false,curveSegments:n});
const DEEP='#173a46',NIGHT='#0f2c37',LINE='#58e6d6';
function hall(k,deep){
  const L=Z1-Z0,mz=(Z0+Z1)/2,W=POOL.x,zb=POOL.z0;
  // ---- outside: pearl, in long calm curves ----
  k.indoor=false;
  for(const[a,b]of SHUT)k.add(sheet(a,b,Z0-.02,Z1+.06,.24),HUL,0,null,1);
  for(const[a,b]of GLASS)for(let i=0;i<4;i++)k.gl(sheet(a,b,BAYS[i],BAYS[i+1],.14));
  for(const z of BAYS)rib(k,z,.2,.17,HUL);
  for(const u of[.055,.15,.4,.6,.85,.945]){const[x,y,a,b]=arch(u);k.rb(.16,.16,L,.05,x+a*.2,y+b*.2,mz,PET)}
  for(const u of[.38,.62]){const[x,y,a,b]=arch(u);k.bx(.05,.05,L-.1,x+a*.3,y+b*.3,mz,TEA,1)}
  // the front, with the ring of the gate
  k.add(ext(gable(-.3,1),.16),HUL,0,k.m(0,0,Z1-.04),1);
  for(const[r,t,c,z,g]of[[GATE.r+.2,.2,HUL,.2,0],[GATE.r+.02,.07,BRASS,.3,0],[GATE.r+.44,.045,TEA,.16,1]])k.to(r,t,0,GATE.y,Z1+z,c,g,0,0,TAU,72);
  k.fine(()=>{for(let i=0;i<24;i++){const a=i/24*TAU;k.sp(.06,S(a)*(GATE.r+.2),GATE.y+C(a)*(GATE.r+.2),Z1+.4,BRASS,0,1,1,.6,10)}});
  // rails the two halves of the gate slide on
  for(const y of[GATE.y+GATE.r+.34,GATE.y-GATE.r+.1])k.rb(11.2,.12,.16,.04,0,y,Z1+.72,PET);
  for(const s of[-1,1]){for(const y of[GATE.y+GATE.r+.34,GATE.y-GATE.r+.1])k.rb(.3,.3,.7,.08,s*5.6,y,Z1+.45,HUL);k.beacon(s*6.2,6.05-.55,Z1+.1,s>0?'#3cf08c':RED,3.4,1.1)}
  // a light over the gate that finds you in the dark, and the name
  k.rb(4.9,.74,.16,.06,0,7.1-.62,Z1+.24,NAVY);
  k.sign('SUB DOCK',4.1,0,6.48,Z1+.34,0,'#ffffff','#0d3a44');
  // the little door for swimmers beside the gate
  k.at(DOOR[0],0,Z1+.02,0,()=>{
    const s=new T.Shape;
    s.absarc(0,1.35,.78,0,TAU);
    k.add(ext(s,.16),COR,0,k.m(0,0,.1),0);
    k.to(.84,.13,0,1.35,.18,PET,0,0,0,TAU,44);
    k.round(.34,0,1.5,.3,0,0,.5);
    k.to(.2,.03,0,.92,.34,YEL,0,0,0,TAU,26);
    k.lamp(0,2.5,.34,WARM,2.6)
  });
  // the ground it stands on
  for(const s of[-1,1])k.rb(.5,.62,L+.5,.1,s*(HALF+.1),-.16,mz,PET);
  k.rb(HALF*2+.6,.5,.5,.1,0,-.24,Z1+.16,PET);
  for(const x of[-6.6,-2.2,2.2,6.6])for(const z of[Z0+1.6,Z1-1]){k.cy(.24,.32,deep+.22,x,-.39-deep/2,z,PET,0,16);k.cy(.42,.42,.18,x,-.6,z,GRY,0,20)}
  // ---- inside: dark water colors between pale ribs, lit from below ----
  k.indoor=true;
  for(const[a,b]of SHUT)k.add(sheet(a,b,Z0+.02,Z1-.02,0,1),DEEP,0,null,15);
  for(const z of[Z0+.14,...BAYS.slice(1,4),Z1-.16]){
    rib(k,z,-.06,.15,PEARL);
    rib(k,z,-.22,.025,z>Z0+1&&z<Z1-1?WARM:LINE,1,.02,.98,5)
  }
  for(const[a,b]of GLASS)for(const u of[a,b]){const[x,y,p,q]=arch(u);k.rb(.14,.14,L-.1,.04,x-p*.02,y-q*.02,mz,PEARL)}
  for(const u of[.17,.83,.385,.615]){const[x,y,p,q]=arch(u);k.bx(.05,.05,L-.3,x-p*.09,y-q*.09,mz,u<.3||u>.7?WARM:LINE,1)}
  k.add(ext(gable(-.3,1),.12),DEEP,0,k.m(0,0,Z1-.2),15);
  k.to(GATE.r+.12,.16,0,GATE.y,Z1-.22,PEARL,0,0,0,TAU,72);
  k.to(GATE.r+.12,.03,0,GATE.y,Z1-.4,LINE,1,0,0,TAU,72);
  k.to(GATE.r+.36,.03,0,GATE.y,Z1-.24,BRASS,0,0,0,TAU,72);
  // over the control room
  {
    const s=gable(3.1);
    k.add(ext(s,.1),DEEP,0,k.m(0,0,Z0),15);
    k.indoor=false;
    k.add(ext(s,.1),HUL,0,k.m(0,0,Z0-.02,0,PI),1);
    k.indoor=true
  }
  // the deck round three sides of the pool
  const deck=(w,d,x,z)=>{k.bx(w,.3,d,x,-.15,z,FLOOR,0,0,0,0,18)},side=HALF-.05-W;
  deck(HALF*2-.1,zb-Z0+.004,0,(zb+Z0-.004)/2);
  for(const s of[-1,1])deck(side,Z1-zb-.1,s*(W+side/2),(Z1+zb)/2-.05);
  // the edge: pale stone, hazard stripes, and a line of light just over the water
  for(const s of[-1,1]){
    k.rb(.3,.1,Z1-zb-.1,.04,s*(W+.1),.01,(Z1+zb)/2-.05,PEARL);
    k.bx(.16,.012,Z1-zb-.5,s*(W+.36),.006,(Z1+zb)/2-.05,YEL,0,0,0,0,4);
    k.bx(.03,.04,Z1-zb-.3,s*(W-.05),-.03,(Z1+zb)/2,LINE,1)
  }
  k.rb(W*2+.5,.1,.3,.04,0,.01,zb-.1,PEARL);
  k.bx(W*2,.012,.16,0,.006,zb-.36,YEL,0,0,0,0,4);
  k.bx(W*2-.1,.04,.03,0,-.03,zb+.05,LINE,1);
  // the pool itself
  k.bx(W*2,.06,Z1-zb,0,-.72,(Z1+zb)/2,NIGHT);
  for(const s of[-1,1])k.bx(.06,.7,Z1-zb,s*(W+.02),-.4,(Z1+zb)/2,NIGHT);
  k.bx(W*2,.7,.06,0,-.4,zb-.02,NIGHT);
  // a brass rail at the end of the pool, where you stand to look
  for(const y of[.5,1])k.pipe([[-W+.1,y,zb-.22],[W-.1,y,zb-.22]],y>.9?.035:.02,BRASS);
  for(let i=0;i<5;i++)k.cy(.025,.035,1,(-.5+i/4)*(W*2-.2),.5,zb-.22,BRASS,0,12);
  // the wide way in from the control room
  for(const s of[-1,1]){k.rb(.34,3.1,.5,.08,s*2.3,1.55,Z0-.06,PEARL);k.bx(.03,2.7,.04,s*2.1,1.4,Z0+.2,LINE,1)}
  k.rb(4.9,.4,.5,.08,0,2.95,Z0-.06,PEARL);
  k.bx(3.9,.03,.04,0,2.73,Z0+.2,LINE,1);
  // over it a round brass plate with a sub on it
  k.at(0,4.9,Z0+.12,0,()=>{
    k.cy(1.05,1.05,.08,0,0,0,NAVY,0,56,PI/2);
    k.to(1.05,.09,0,0,.05,BRASS,0,0,0,TAU,60);
    k.to(.86,.02,0,0,.07,LINE,1,0,0,TAU,54);
    k.cap(.2,.62,-.04,-.04,.06,BRASS,0,0,0,PI/2);
    k.sp(.17,.34,0,.1,'#9fe6ea',.5,1,1,.6,18);
    k.rb(.3,.2,.1,.04,-.06,.22,.07,BRASS);
    k.cy(.025,.025,.24,-.1,.4,.07,BRASS,0,10);
    for(const s of[-1,1])k.rb(.09,.3,.06,.02,-.6,s*.14,.07,BRASS);
    k.fine(()=>{for(let i=0;i<3;i++)k.pipe(Array.from({length:7},(_,j)=>[-.6+j*.2,-.48-i*.13+S(j*1.6+i)*.03,.07]),.014,LINE,1)})
  });
  // rails of the crane under the roof
  for(const s of[-1,1]){
    k.rb(.2,.3,L-.1,.05,s*RAIL[0],RAIL[1],mz,PEARL);
    for(const z of[Z0+.16,Z1-.26])k.rb(.56,.7,.12,.05,s*RAIL[0],RAIL[1],z,BRASS);
    k.bx(.03,.05,L-.5,s*(RAIL[0]-.11),RAIL[1]-.06,mz,WARM,1);
    for(const z of BAYS.slice(1,4)){const y=RAIL[1]+.1;k.st([s*RAIL[0],y,z],[s*(RAIL[0]+.1),y+1.15,z],.07,PEARL,12)}
  }
  // soft lamps along both docks
  for(const s of[-1,1])for(const z of[BAYS[1],BAYS[2],BAYS[3]]){
    const[x,y]=arch(s<0?.19:.81);
    k.la([[.17,-.08],[.2,-.06],[.1,.1],[.03,.12]],x-s*.34,y,z,BRASS,0,26,GLOSS);
    k.sp(.1,x-s*.34,y-.06,z,GLOW,1,1,.6,1,14);
    k.lamps.push([...new T.Vector3(x-s*.34,y-.1,z).applyMatrix4(k.o).toArray(),WARM,1.6])
  }
  // the inside of the swimmers' door, with a grating to drip on
  k.at(DOOR[0],0,Z1-.22,PI,()=>{
    k.to(.84,.12,0,1.25,.06,PEARL,0,0,0,TAU,44);
    k.cy(.8,.8,.1,0,1.25,.02,COR,0,44,PI/2);
    k.round(.34,0,1.4,.1,0,0,.5);
    k.to(.2,.03,0,.82,.2,YEL,0,0,0,TAU,26);
    k.cy(.03,.03,.14,0,.82,.13,STL,0,10,PI/2);
    k.bx(1.5,.014,1,0,.007,.66,INK);
    k.bx(1.5,.02,.03,0,.012,1.16,LINE,1);
    k.fine(()=>{for(let i=0;i<9;i++)k.bx(1.44,.014,.03,0,.018,.24+i*.105,STL)})
  });
  k.fine(()=>{
    // the right side is for work: a tool wall, crates, drums, a spare propeller and a welding cart
    k.at(HALF-.62,0,Z0+3.3,-PI/2,()=>{
      k.rb(2.2,.06,.7,.02,0,.9,0,OAK,0,0,TIMBER);
      for(const x of[-.95,.95])k.rb(.14,.88,.6,.03,x,.44,0,PEARL);
      k.rb(1.8,.44,.5,.04,0,.24,0,'#d06a48',0,0,GLOSS);
      for(let i=0;i<3;i++)k.rb(.5,.03,.03,.01,-.58+i*.58,.34,.26,BRASS);
      k.rb(.5,.2,.28,.03,-.7,1.03,-.05,'#4f8f93',.15,0,GLOSS);
      k.rb(.16,.1,.2,.03,.3,.98,.1,'#3d5a68');
      for(const z of[.02,.16])k.rb(.22,.11,.05,.015,.3,1.07,z,STL);
      k.cap(.05,.2,.78,.99,.08,'#e0a63c',0,0,0,PI/2);
      k.st([.66,.99,.08],[.48,.96,.14],.012,STL,8)
    });
    k.at(HALF-.75,0,Z1-1.5,0,()=>{
      k.cy(.3,.3,.86,0,.43,0,'#3f8f97',0,30);
      k.cy(.3,.3,.86,-.66,.43,.22,'#d9603c',0,30);
      for(const[x,z]of[[0,0],[-.66,.22]])for(const y of[.03,.3,.57,.85])k.to(.3,.018,x,y,z,STL,0,PI/2,0,TAU,30)
    });
    k.at(HALF-.5,1.15,Z0+6.6,-PI/2,()=>{ // a spare propeller on the wall
      k.to(.62,.035,0,0,0,BRASS,0,0,0,TAU,44);
      k.st([0,0,0],[0,0,-.5],.05,STL,10);
      k.sp(.13,0,0,.05,BRASS,0,1,1,1.2,18);
      for(let i=0;i<5;i++){const a=i/5*TAU;k.at(0,0,0,0,()=>k.add(new T.SphereGeometry(.3,18,10),'#c08a3c',0,k.m(S(a)*.32,C(a)*.32,.02,0,.5,-a,.42,1,.08),GLOSS))}
    });
    k.crate(HALF-1.3,0,Z0+1.15,.62,'#c0925f',.2);
    k.crate(HALF-1.2,.62,Z0+1.1,.46,'#7fa07a',-.25);
    // the left side is where you step off: a bench, towels, life rings, a coil of rope
    k.at(-HALF+.66,0,Z0+3.1,PI/2,()=>{
      k.rb(2,.07,.46,.03,0,.46,0,OAK,0,0,TIMBER);
      for(const x of[-.8,.8])k.rb(.1,.43,.4,.03,x,.22,0,BRASS);
      for(let i=0;i<3;i++)k.rb(.42,.08,.3,.035,.62,.54+i*.085,0,[CREAM,'#4f8f93',CREAM][i],0,0,CLOTH)
    });
    for(const z of[Z0+5.1,Z0+5.95])k.at(-HALF+.42,1.35,z,PI/2,()=>{
      k.st([0,.27,.08],[0,.27,-.42],.03,BRASS,8);
      k.to(.3,.085,0,0,.05,'#e8653c',0,0,0,TAU,36);
      for(let i=0;i<4;i++){const a=i/4*TAU+PI/4;k.add(new T.TorusGeometry(.3,.09,10,8,.4),CREAM,0,k.m(0,0,.05,0,0,a-.2))}
    });
    for(let i=0;i<4;i++)k.to(.26-i*.012,.035,-HALF+1,.04+i*.055,Z1-2.6,'#d9c08a',0,PI/2,0,TAU,30);
    // bollards
    for(const s of[-1,1])for(const z of[zb+1,Z1-1.6]){
      k.la([[.1,0],[.13,0],[.12,.06],[.07,.1],[.07,.2],[.13,.25],[.12,.3],[0,.31]],s*(W+.66),0,z,BRASS,0,26,GLOSS);
    }
    for(const s of[-1,1])for(let i=0;i<4;i++)k.at(s*(W-.02),-.1,zb+1.2+i*1.75,0,()=>k.cap(.1,.3,0,0,0,DRK,0,PI/2))
  })
}

/* ---- what moves. Each is drawn in the hall's own place: 0 is its middle on the dock floor level, x to the side, z out to sea ---- */
const moving={
  // half of the gate, s is the side it stands on: panels like an iris, teeth where the halves meet, and a round window
  leaf(k,s){
    const R=GATE.r+.16,p=new T.Shape,N=7;
    p.absarc(0,0,R,-PI/2,PI/2,s<0);
    for(let i=0;i<N;i++){ // from the top down
      const y0=R*(1-2*i/N),y1=R*(1-2*(i+1)/N),x=(i%2?1:-1)*.16;
      if(Math.abs(y0)<R-.01)p.lineTo(x,y0);
      if(Math.abs(y1)<R-.01)p.lineTo(x,y1)
    }
    p.closePath();
    k.at(0,GATE.y,0,0,()=>{
      k.add(ext(p,.18,40),PEARL,0,k.m(0,0,-.09),1);
      for(const z of[-.11,.11]){
        for(const r of[1.25,2.1])k.add(new T.TorusGeometry(r,.05,8,34,PI-.5),r<2?BRASS:PET,0,k.m(0,0,z,0,0,s>0?-PI/2+.25:PI/2+.25));
        for(let i=0;i<5;i++){const a=(i+.5)/5*PI;k.st([s*S(a)*1.3,C(a)*1.3,z],[s*S(a)*2.55,C(a)*2.55,z],.045,PET,8)}
        for(let i=0;i<5;i++){const a=(i+1)/6*PI;k.sp(.07,s*S(a)*1.68,C(a)*1.68,z*1.3,TEA,1,1,1,.5,12)}
      }
    })
  },
  // the jetway: arches of brass with glass between them, one part sliding out of the other
  jet(k,out){
    const w=out?.72:.8,h=out?2.12:2.22,l=1.5;
    const bow=x=>Array.from({length:15},(_,i)=>{const a=PI*i/14;return[x,i<1||i>13?.02:.9+(h-.9)*S(a)**.8,C(a)*w*(i<1||i>13?1:1)]});
    const g=new T.BufferGeometry,p=[],n=[],I=bow(0),J=bow(l);
    for(let i=0;i<14;i++)for(const[a,b,c]of[[I[i],J[i],I[i+1]],[J[i],J[i+1],I[i+1]]]){
      p.push(...a,...b,...c);
      for(const q of[a,b,c]){const y=Math.max(0,q[1]-.9),m=Math.hypot(y,q[2])||1;n.push(0,y/m,q[2]/m)}
    }
    g.setAttribute('position',new T.Float32BufferAttribute(p,3));
    g.setAttribute('normal',new T.Float32BufferAttribute(n,3));
    k.gl(g);
    for(const x of out?[0,l-.03]:[.03,l/2,l])RAILKIT.rod(k,bow(x),out&&x?.075:.05,out&&x?PEARL:BRASS,40,0,8);
    k.bx(l,.07,w*2,l/2,out?.09:.035,0,'#3c5660',0,0,0,0,18);
    for(const s of[-1,1])k.bx(l,.03,.03,l/2,out?.135:.085,s*(w-.06),LINE,1);
    if(out){k.to(.01,.01,0,0,0,DRK);for(const s of[-1,1])k.rb(.14,.9,.1,.04,l+.02,.6,s*w,DRK)}
  },
  // the crane: its bridge between the two rails, and the hook that goes up and down
  bridge(k){
    k.rb(RAIL[0]*2+.5,.34,.44,.08,0,RAIL[1]+.28,0,PEARL);
    k.bx(RAIL[0]*2-.3,.05,.46,0,RAIL[1]+.16,0,TEA,1);
    for(const s of[-1,1]){k.rb(.5,.36,1,.08,s*RAIL[0],RAIL[1]+.26,0,COR,0,0,GLOSS);for(const z of[-.3,.3])k.cy(.13,.13,.1,s*RAIL[0],RAIL[1]+.2,z,INK,0,18,0,0,PI/2)}
    k.rb(1.1,.4,.8,.1,0,RAIL[1]+.02,0,COR,0,0,GLOSS);
    for(const s of[-1,1])k.sp(.1,s*.4,RAIL[1]-.2,0,GLOW,1,1,.6,1,14)
  },
  hook(k){
    k.rb(.5,.3,.34,.09,0,0,0,BRASS,0,0,GLOSS);
    k.rb(.16,.14,3,.04,0,-.24,0,PEARL);
    for(const z of[-1.4,1.4])for(const s of[-1,1]){k.pipe([[0,-.24,z],[s*.5,-.34,z],[s*.72,-.62,z]],.055,BRASS);k.sp(.1,s*.74,-.66,z,INK,0,1,1,1.3,12)}
  },
  cable(k){for(const s of[-1,1])k.cy(.022,.022,1,s*.14,-.5,0,STL,0,8)}
};

/* ---- on the roof: the harbour master's lookout, an aerial and the name ---- */
function roof(k){
  k.at(-5,3.32,0,0,()=>{
    k.rb(4,.34,3.7,.12,0,.12,0,PET);
    k.la([[1.55,.2],[1.62,.6],[1.62,1.05]],0,.05,0,HUL,0,44);
    k.gl(new T.CylinderGeometry(1.62,1.5,1.05,44,1,true),k.m(0,1.62,0));
    for(let i=0;i<8;i++){const a=i*PI/4+.2;k.st([S(a)*1.5,1.1,C(a)*1.5],[S(a)*1.62,2.15,C(a)*1.62],.045,PET,10)}
    k.to(1.6,.06,0,1.1,0,COR,0,PI/2,0,TAU,54);
    k.la([[0,2.12],[1.8,2.1],[1.86,2.16],[1.5,2.42],[.7,2.7],[.02,2.75]],0,0,0,HUL,0,48);
    k.to(1.84,.05,0,2.14,0,TEA,1,PI/2,0,TAU,56);
    k.cy(1.4,1.4,.04,0,2.08,0,WARM,.9,40);
    k.rb(1.6,.95,.5,.06,0,.725,.7,GRY);
    k.bx(1.3,.03,.3,0,1.22,.7,TEA,1);
    k.cy(.05,.07,1.7,.5,3.4,-.3,STL,0,12);
    k.sp(.12,.5,4.3,-.3,COR,1);
    k.lamp(.5,4.3,-.3,COR,3);
    k.fine(()=>{k.st([-.5,2.7,.2],[-.5,3.5,.2],.02,STL,6);k.st([-.75,2.7,-.2],[-.75,3.9,-.2],.02,STL,6);k.to(.2,.02,.5,3.8,-.3,STL,0,PI/2,0,TAU,24);k.bx(.4,.02,.02,.5,3.8,-.3,STL)})
  });
  // where a cargo drone sets its load down (PIER in js/game/cargo.js)
  k.cy(1.3,1.42,.34,5,3.4,0,PET,0,40);
  k.to(1.16,.035,5,3.58,0,TEA,1,PI/2,0,TAU,44);
  k.fine(()=>{k.vent(1.7,3.5,-1.5,1,1)})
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
        e.forEach((q,d)=>{if(!d){if(x)k.at(0,0,0,0,()=>wall(k,'pano',5,0,x*3+5));return}if(q!='open')k.at(0,0,0,d*PI/2,()=>wall(k,q,5,0,x*3+d+5))});
        if(c.legs)legs(k,2.1,-.3,c.legs)
      })
    }
    for(const x of[-1,1])for(const z of[-1,1]){k.cy(.3,.3,3.7,x*7.36,1.45,z*2.36,HUL,0,24);for(const y of[-.115,3.1])k.cy(.34,.34,.12,x*7.36,y,z*2.36,COR,0,24);SHELL.column(k,x*7.36,z*2.36)}
    console_(k);
    bench(k);
    // not drawn from far away
    k.fine(()=>{
      suits(k,-2.5);
      suits(k,2.5);
      model(k);
      planter(k)
    });
    hall(k,deep);
    // outside
    k.indoor=false;
    roof(k);
    k.indoor=true
  })
}
ROOMS.MORE={...ROOMS.MORE,quay:room};

return{arch,sheet,gable,HALF,HIGH,GATE,POOL,DOOR,RAIL,Z0,Z1,THINGS,BLOCKS,moving}
})();
