/* The diving bell models: the arrivals dock, the bell itself, the boat that lowers it, and the suitcases. One global: BELLKIT.
   Everything faces +z. The bell stands at y = 0, the boat floats at y = 0 with its bow at +z and the bell hanging at z = HOOK.
   The rules are in js/game/bell.js. */
const BELLKIT=(()=>{
const T=THREE,PI=Math.PI,TAU=PI*2,S=Math.sin,C=Math.cos;
const {C:{GRY,STL,DRK,COR,TEA,AMB,LIM,HUL}}=MODELS;
const PET='#8399a0',WARM='#ffdfa8',CREAM='#efe7d8',NAVY='#0d3a44',RED='#b8402e',DECK='#5d6f77',WOOD='#b98552';
const TOP=.55,     // the deck of the pad above the ground
  RAD=4,           // and how wide it reaches
  FLOOR=.36,       // the floor inside the bell
  EYE=4.25,        // where the cable holds it
  DOOR=.4,         // half the doorway, as an angle
  HEAD=2.42,       // how high the doorway is
  HOOK=-8.4;       // where the cable hangs, behind the boat
const lathe=(p,n,a=0,l=TAU)=>new T.LatheGeometry(p.map(q=>new T.Vector2(q[0],q[1])),n,a,l);

/* ---------- the arrivals dock ---------- */
function pad(k){
  // a round deck with a soft edge, on short legs
  k.la([[2.6,-.12],[3.5,-.08],[3.86,.1],[RAD,.3],[RAD,.42],[3.93,.52],[3.8,TOP]],0,0,0,HUL,0,72);
  k.add(new T.CircleGeometry(3.82,72),DECK,0,k.m(0,TOP,0,-PI/2),18);
  k.to(RAD-.01,.045,0,.36,0,COR,0,PI/2,0,TAU,84);
  for(let i=0;i<8;i++){
    const a=(i+.5)/8*TAU;
    k.cy(.16,.22,1.9,S(a)*3.1,-.95,C(a)*3.1,PET,0,16);
    k.cy(.3,.34,.1,S(a)*3.1,.0,C(a)*3.1,GRY,0,20)
  }
  // where to land: two painted rings, and arrows to the way out
  k.to(2.35,.03,0,TOP,0,CREAM,.25,PI/2,0,TAU,72);
  k.to(1.1,.022,0,TOP,0,COR,.2,PI/2,0,TAU,54);
  for(let i=0;i<3;i++)for(const s of[-1,1])k.bx(.42,.012,.09,s*.15,TOP+.004,2.62+i*.24,CREAM,.25,s*.7);
  // lights in the deck, all the way round
  for(let i=0;i<20;i++){
    const a=(i+.5)/20*TAU;
    k.cy(.1,.12,.05,S(a)*3.62,TOP+.015,C(a)*3.62,GRY,0,18);
    k.sp(.07,S(a)*3.62,TOP+.04,C(a)*3.62,i%5?TEA:AMB,1,1,.5,1,14)
  }
  // the arch everybody walks under
  k.at(0,TOP,3.3,0,()=>{
    k.pipe([[-1.35,0,0],[-1.35,1.6,0],[-1.2,2.35,0],[-.7,2.78,0],[0,2.88,0],[.7,2.78,0],[1.2,2.35,0],[1.35,1.6,0],[1.35,0,0]],.085,HUL);
    k.pipe([[-1.22,.2,.03],[-1.22,1.6,.03],[-1.08,2.28,.03],[-.64,2.66,.03],[0,2.75,.03],[.64,2.66,.03],[1.08,2.28,.03],[1.22,1.6,.03],[1.22,.2,.03]],.022,WARM,1);
    for(const s of[-1,1]){k.cy(.19,.23,.12,s*1.35,.06,0,PET,0,24);k.to(.1,.03,s*1.35,.8,0,COR,0,PI/2,0,TAU,24)}
    k.rb(1.9,.42,.12,.08,0,3.2,0,NAVY);
    k.bx(1.7,.03,.03,0,2.985,.05,TEA,1);
    for(const s of[-1,1])k.cy(.045,.045,.4,s*.45,2.88,0,STL,0,12);
    for(const f of[1,-1])k.sign('ARRIVALS',1.6,0,3.2,f*.075,f>0?0:PI,'#ffffff','#0d3a44')
  });
  // the radio to the boat above
  k.at(2.75,TOP,2.05,PI/4+.35,()=>{
    k.cy(.2,.26,.1,0,.05,0,PET,0,24);
    k.cy(.06,.08,1.05,0,.55,0,HUL,0,18);
    k.rb(.62,.4,.14,.05,0,1.2,.02,HUL);
    k.bx(.46,.25,.02,0,1.23,.095,NAVY,.3);
    k.cy(.022,.022,1.5,-.24,2.1,-.02,STL,0,10);
    k.sp(.075,-.24,2.88,-.02,LIM,1,1,1.2,1,16);
    k.lamps.push([...new T.Vector3(-.24,2.88,-.02).applyMatrix4(k.o).toArray(),LIM,1.6]);
    k.fine(()=>{
      // a small bell on the screen, a button and a handset
      k.add(lathe([[.075,0],[.06,.03],[.05,.09],[.025,.125],[0,.13]],18),AMB,.9,k.m(-.08,1.17,.1,0,0,0,1,1,.15));
      k.bx(.012,.05,.01,-.08,1.325,.108,AMB,.9);
      for(let i=0;i<3;i++)k.bx(.1-.02*i,.014,.01,.1,1.29-i*.055,.108,TEA,.9);
      k.cy(.035,.035,.03,.17,1.055,.1,COR,.5,18,PI/2);
      k.cap(.03,.17,.38,1.2,.03,DRK);
      k.pipe([[.38,1.09,.03],[.42,.85,.06],[.25,.7,.04],[.05,.8,.03]],.012,DRK)
    })
  });
  // a bench for whoever comes to meet them
  k.at(-2.65,TOP,1.95,-PI/4-.5,()=>{
    k.rb(1.25,.07,.4,.03,0,.46,0,WOOD,0,0,29);
    for(const s of[-1,1])k.rb(.08,.44,.32,.03,s*.45,.22,0,PET)
  })
}

/* ---------- the bell ---------- */
// its outline from the bottom up to the top of the doorway, and from there to the crown
const LOW=[[1.86,.2],[1.99,.24],[2.02,.36],[1.95,.52],[1.8,.78],[1.69,1.15],[1.63,1.6],[1.59,2.05],[1.54,HEAD]],
  HIGH=[[1.54,HEAD],[1.44,2.78],[1.24,3.14],[.95,3.42],[.6,3.6],[.3,3.67],[0,3.69]];
const wide=y=>{for(let i=1;i<LOW.length;i++)if(y<=LOW[i][1]){const[a,b]=[LOW[i-1],LOW[i]];return a[0]+(b[0]-a[0])*(y-a[1])/(b[1]-a[1])}return 1.54};
function bell(k){
  k.add(lathe(LOW,60,DOOR,TAU-DOOR*2),HUL);
  k.la(HIGH,0,0,0,HUL,0,72);
  // coral bands, and a ring of light under the lip
  k.add(lathe([[1.655,1.42],[1.672,1.44],[1.668,1.62],[1.645,1.64]],60,DOOR,TAU-DOOR*2),COR);
  k.la([[1.55,2.5],[1.56,2.52],[1.53,2.62],[1.505,2.63]],0,0,0,COR,0,72);
  k.to(1.8,.045,0,.2,0,WARM,1,PI/2,0,TAU,72);
  // its underside, with a lamp that lights the pad
  k.add(new T.CircleGeometry(1.88,48),PET,0,k.m(0,.24,0,PI/2));
  k.cy(.45,.5,.06,0,.22,0,GRY,0,30);
  k.cy(.38,.38,.03,0,.18,0,WARM,1,30);
  // feet
  for(let i=0;i<6;i++){const a=(i+.5)/6*TAU;k.cy(.1,.1,.26,S(a)*1.72,.13,C(a)*1.72,STL,0,16);k.cy(.2,.24,.06,S(a)*1.72,.03,C(a)*1.72,DRK,0,20)}
  // round windows with somebody's lamp behind them
  for(const a of[1.12,-1.12,2.13,-2.13,PI])k.round(.29,S(a)*1.67,1.98,C(a)*1.67,a,-.07);
  // air bottles between the windows
  for(const a of[1.62,-1.62,2.64,-2.64])k.at(S(a)*1.98,0,C(a)*1.98,a,()=>{
    k.cap(.15,.95,0,1.12,0,AMB);
    k.cy(.05,.06,.14,0,1.82,0,STL,0,14);
    for(const y of[.86,1.38])k.to(.16,.022,0,y,0,DRK,0,PI/2,0,TAU,24);
    k.st([0,.86,-.1],[0,.86,-.34],.035,STL,8);
    k.st([0,1.38,-.1],[0,1.38,-.36],.035,STL,8);
    k.fine(()=>k.pipe([[0,1.88,0],[0,2.02,-.08],[0,2.14,-.28],[0,2.2,-.42]],.02,STL))
  });
  // the crown: a collar, three arms and the ring the cable holds
  k.la([[.62,3.56],[.66,3.62],[.6,3.74],[.36,3.8],[0,3.8]],0,0,0,PET,0,40);
  for(let i=0;i<3;i++){const a=i/3*TAU+PI/3;k.pipe([[S(a)*1.3,3.02,C(a)*1.3],[S(a)*1.1,3.55,C(a)*1.1],[S(a)*.45,3.98,C(a)*.45],[0,4.06,0]],.055,STL)}
  k.to(.17,.05,0,EYE-.06,0,STL,0,0,0,TAU,30);
  for(const s of[-1,1])k.lamp(s*.95,3.52,0,s>0?LIM:AMB,2.4);
  // the doorway
  const at=(a,y,o=.02)=>[S(a)*(wide(y)+o),y,C(a)*(wide(y)+o)],Y=[.34,.52,.8,1.2,1.6,2.05,HEAD];
  k.pipe([...Y.map(y=>at(-DOOR,y)),...[-.2,0,.2].map(a=>at(a,HEAD+.02)),...Y.slice().reverse().map(y=>at(DOOR,y))],.06,COR);
  k.pipe([-.38,-.2,0,.2,.38].map(a=>at(a,.34)),.05,AMB);
  k.sp(.075,0,2.72,1.5,WARM,1,2,.7,.7,16);
  k.fine(()=>{
    // rivets, a grab rail and a plate with the name
    for(let i=0;i<44;i++){const a=i/44*TAU;k.sp(.02,S(a)*1.485,2.7,C(a)*1.485,GRY,0,1,1,1,7);if(Math.abs(S(a/2))>.25)k.sp(.022,S(a)*1.78,.86,C(a)*1.78,GRY,0,1,1,1,7)}
    for(const s of[-1,1])k.pipe([at(s*.52,1.05,0),at(s*.53,1.1,.1),at(s*.53,1.75,.1),at(s*.52,1.8,0)],.018,STL)
  });
  // inside: warm walls, a rubber floor, a bench round the back and a lamp overhead
  k.indoor=true;
  k.add(lathe(LOW.slice(2).map(([r,y])=>[r-.09,y]).reverse(),44,DOOR,TAU-DOOR*2),CREAM);
  k.la(HIGH.map(([r,y])=>[Math.max(0,r-.09),y-.05]).reverse(),0,0,0,CREAM,0,44);
  k.add(new T.CircleGeometry(1.92,48),DECK,0,k.m(0,FLOOR,0,-PI/2),18);
  k.add(lathe([[1.62,FLOOR],[1.24,.74],[1.22,.8],[1.24,.84],[1.66,.84]].slice(1),40,PI*.5,PI),COR,0,null,17);
  k.add(lathe([[1.27,FLOOR],[1.27,.76]].reverse(),40,PI*.5,PI),PET);
  k.la([[0,3.3],[.3,3.32],[.36,3.4],[.34,3.46]],0,0,0,WARM,1,30);
  k.cy(.03,.03,.35,0,3.475,0,STL,0,12);
  k.fine(()=>{for(const a of[2.1,PI,-2.1])k.to(.31,.03,S(a)*1.5,1.98,C(a)*1.5,WOOD,0,0,a,TAU,28)});
  k.indoor=false
}
// the door slides round the outside
function door(k){
  const Y=LOW.filter(q=>q[1]>.4&&q[1]<=HEAD),p=[[wide(.44),.44],...Y],o=DOOR+.03;
  k.add(lathe(p.map(([r,y])=>[r+.09,y]),18,-o,o*2),HUL);
  k.add(lathe(p.map(([r,y])=>[r+.045,y]).reverse(),18,-o,o*2),PET);
  for(const s of[-1,1])k.pipe(p.map(([r,y])=>[S(s*o)*(r+.067),y,C(s*o)*(r+.067)]),.035,GRY);
  for(const[r,y]of[p[0],p[p.length-1]])k.pipe([-1,-.5,0,.5,1].map(s=>[S(s*o)*(r+.067),y,C(s*o)*(r+.067)]),.035,GRY);
  k.round(.25,0,1.85,1.715,0,-.08);
  k.to(.13,.022,0,1.18,1.83,COR,0,.1,0,TAU,26);
  for(let i=0;i<3;i++){const a=i/3*TAU;k.st([0,1.18,1.83],[S(a)*.13,1.18+C(a)*.13,1.83],.014,COR,7)}
}
// one metre of cable, stretched to length, with the air hose beside it
const cable=k=>{k.cy(.045,.045,1,0,.5,0,DRK,0,10);k.cy(.028,.028,1,.12,.5,0,AMB,0,8)};

/* ---------- the boat overhead ---------- */
const BACK=-6.4,NOSE=7.4,KEEL=-1.35,RAIL=1.35;
// half its width at a place along the boat, and how deep it goes there
const beam=z=>{const u=(z-BACK)/(NOSE-BACK);return 2.55*(1-Math.pow(Math.max(0,(u-.42)/.58),2.4))*(.9+.1*Math.min(1,u*4))};
const deep=z=>{const u=(z-BACK)/(NOSE-BACK);return KEEL+(RAIL-KEEL)*.72*Math.pow(Math.max(0,(u-.62)/.38),2.2)};
const rail=z=>RAIL+.55*Math.pow(Math.max(0,(z-BACK)/(NOSE-BACK)-.35),1.6);
// a sheet bent into shape by f(u,v), both from 0 to 1
function sheet(k,f,n,m,c,kind,flip){
  const g=new T.PlaneGeometry(1,1,n,m),p=g.attributes.position;
  for(let j=0,i=0;j<=m;j++)for(let q=0;q<=n;q++,i++)p.setXYZ(i,...f(q/n,j/m));
  if(flip){const x=g.index.array;for(let i=0;i<x.length;i+=3){const t=x[i];x[i]=x[i+1];x[i+1]=t}}
  g.computeVertexNormals();
  k.add(g,c,0,null,kind)
}
function boat(k){
  // the hull, round from rail to rail under the keel
  const side=(u,z)=>{const a=(u-.5)*PI,x=Math.sign(a)*Math.pow(Math.abs(S(a)),.62),d=deep(z),y=Math.pow(Math.abs(C(a)),.75);return[x*beam(z)*(1-.12*y),rail(z)+(d-rail(z))*y,z]};
  const along=v=>BACK+(NOSE-.02-BACK)*v;
  sheet(k,(u,v)=>side(u,along(v)),40,44,(x,y)=>y<.02?RED:y<.16?CREAM:NAVY,21,true);
  // its flat back, the deck and a rubber edge
  sheet(k,(u,v)=>{const[x,y]=side(u,BACK);return[x*v,rail(BACK)+(y-rail(BACK))*v,BACK]},40,4,NAVY,21);
  k.indoor=true; // above the water: no algae on it
  sheet(k,(u,v)=>{const z=along(v);return[(u-.5)*2*(beam(z)-.05),rail(z)-.28,z]},4,40,WOOD,16);
  for(const s of[-1,1]){
    k.pipe(Array.from({length:16},(_,i)=>{const z=along(i/15);return[s*beam(z),rail(z),z]}),.085,DRK);
    k.pipe(Array.from({length:12},(_,i)=>{const z=-1.5+8.5*i/11;return[s*Math.max(.05,beam(z)-.1),rail(z)+.85,z]}),.03,STL);
    for(let i=0;i<7;i++){const z=-1.5+8.3*i/6;k.st([s*Math.max(.05,beam(z)-.1),rail(z),z],[s*Math.max(.05,beam(z)-.1),rail(z)+.85,z],.025,STL,8)}
  }
  // wheelhouse
  k.rb(3.3,1.9,3.6,.4,0,2.15,2,CREAM);
  k.rb(2.7,1.25,2.3,.35,0,3.7,2.2,CREAM);
  k.rb(3,.14,2.8,.35,0,4.4,2.15,NAVY);
  k.bx(2.3,.62,.04,0,3.85,3.37,NAVY,.1);
  for(const s of[-1,1]){k.bx(.04,.62,1.7,s*1.36,3.85,2.2,NAVY,.1);for(const z of[1.1,2.1,3])k.round(.24,s*1.67,2.35,z,s*PI/2)}
  k.cy(.42,.5,1.3,0,5,1.3,COR,0,30);
  k.cy(.44,.44,.2,0,5.35,1.3,CREAM,0,30);
  k.cy(.05,.07,2.2,0,5.5,2.7,STL,0,12);
  k.lamp(0,6.65,2.7,CREAM,3);
  // the crane at the back: two legs that lean out over the water, a beam and a wheel for the cable
  for(const s of[-1,1]){k.st([s*1.7,1.05,-5.6],[s*1.15,4.9,HOOK+.1],.15,AMB,14);k.st([s*1.7,1.05,-3.4],[s*1.25,4.1,HOOK+.75],.08,AMB,10)}
  k.cy(.16,.16,2.7,0,4.9,HOOK+.1,AMB,0,18,0,0,PI/2);
  k.cy(.42,.42,.16,0,4.6,HOOK+.3,STL,0,30,0,0,PI/2);
  k.cy(.55,.55,1.2,0,1.75,-3.3,DRK,0,30,0,0,PI/2);
  for(const s of[-1,1])k.cy(.8,.8,.1,s*.65,1.75,-3.3,COR,0,32,0,0,PI/2);
  k.st([0,2.3,-3.3],[0,4.95,HOOK+.45],.045,DRK,8);
  k.indoor=false;
  // underneath: a keel, two propellers and two rudders, and lights that shine down for the bell
  k.rb(.24,.5,8,.08,0,KEEL-.12,-1.4,RED);
  for(const s of[-1,1]){
    k.st([s*1.1,-.95,-3.6],[s*1.1,-1.35,-6],.07,STL,10);
    k.sp(.14,s*1.1,-1.36,-6.1,AMB,0,1,1,1.4,16);
    for(let i=0;i<4;i++){const a=i*PI/2+.4;k.add(new T.SphereGeometry(.2,12,8),AMB,0,k.m(s*1.1+S(a)*.24,-1.36+C(a)*.24,-6.1,0,.5,-a,.65,1.2,.16))}
    k.rb(.1,.95,.5,.04,s*1.1,-1.15,-6.62,RED);
    k.lamp(s*.9,-.75,-6.45,WARM,4.5)
  }
}

/* ---------- a suitcase, held by its handle at 0, 0, 0 ---------- */
const CASES=[['#b5683f','#75503a',CREAM],['#3f7f83','#0d3a44',AMB],['#dba441','#75503a',COR]];
function suitcase(k,i){
  const[c,d,e]=CASES[i%3];
  k.indoor=true;
  k.rb(.15,.36,.5,.04,0,-.27,0,c);
  for(const z of[-.15,.15])k.rb(.158,.37,.035,.01,0,-.27,z,d);
  for(const y of[-.1,-.44])for(const z of[-.235,.235])k.sp(.035,0,y,z,d,0,2.1,1,1,8);
  k.pipe([[0,-.09,-.08],[0,-.01,-.06],[0,0,0],[0,-.01,.06],[0,-.09,.08]],.013,d);
  // stickers from everywhere they have been
  for(const s of[-1,1]){k.cy(.05,.05,.004,s*.077,-.22,.06,e,0,16,0,0,PI/2);k.bx(.004,.06,.09,s*.077,-.34,-.05,TEA,0,0,.2*s)}
}
return{TOP,RAD,FLOOR,EYE,DOOR,HOOK,pad,bell,door,cable,boat,suitcase}
})();
