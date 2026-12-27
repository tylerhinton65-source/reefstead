/* The supply warehouse, the hatch on a roof, and the little drone that takes finds home. One global: DEPOTKIT.
   The warehouse is a large room that comes furnished (`kit`, like the rooms in venues.js) with its own roof: a landing pad for the
   sea drones, so nothing stands beside a door. What fills the shelves is in js/game/depot.js (DEPOT). */
const DEPOTKIT=(()=>{
const T=THREE,PI=Math.PI,TAU=PI*2,S=Math.sin,C=Math.cos,{WHT,GRY,STL,DRK,COR,TEA,AMB}=MODELS.C;
const{PIECES,ITEMS}=ROOMS,HUL='#dbe3e2',PET='#8399a0',PEARL='#e3e8e6',INK='#1d3a48',AQUA='#7feee2',WARM='#ffdfa8',GLOSS=21,RUBBER=18;
const PAD=5.02,HIGH=5.3;             // how high the pad is above the floor, and the whole building
const BAY=.75,ROWS=[.16,.94,1.72];   // a rack: how wide one bin is, and where the three shelves are
const GOODS={iron:['Iron','#c2552f'],sand:['Sand','#e3c67c'],copper:['Copper','#2a9f83'],food:['Food','#7fb04a']};

/* ---------- the roof: a pad on a smooth stem, with four ribs that run down to the corners ---------- */
function outside(k){
  const R=3.6;
  // a soft edge all the way round the roof
  const e=4.98,q=.5,edge=[[0,e],[e-q,e],[e,e-q],[e,q-e],[e-q,-e],[q-e,-e],[-e,q-e],[-e,e-q],[q-e,e],[0,e]].map(([x,z])=>[x,R+.1,z]);
  k.pipe(edge,.15,HUL);
  k.pipe(edge.map(([x,y,z])=>[x*1.012,R-.12,z*1.012]),.03,TEA,1);
  k.la([[1.25,R-.02],[1.2,R+.1],[.86,R+.3],[.74,R+.62],[.86,R+.92],[1.3,R+1.16],[1.86,R+1.27],[2,R+1.33],[2.02,R+1.4],[1.96,R+1.45],[1.8,R+1.45],[1.76,PAD-.02],[0,PAD-.02]],0,0,0,HUL,0,56);
  k.cy(1.76,1.76,.02,0,PAD-.01,0,'#4d646c',0,48);
  k.to(1.9,.045,0,PAD+.05,0,AMB,1,PI/2,0,TAU,64);
  k.to(.79,.03,0,R+.62,0,TEA,1,PI/2,0,TAU,48);
  for(let i=0;i<4;i++)k.at(0,0,0,PI/4+i*PI/2,()=>{
    k.pipe([[0,R-.05,5.7],[0,R+.5,5],[0,R+.98,3.6],[0,R+1.24,1.95]],.13,HUL);
    k.pipe([[0,R+.09,5.7],[0,R+.64,4.95],[0,R+1.12,3.58]],.025,COR);
    k.la([[.3,0],[.3,.06],[.2,.12],[.14,.2]],0,R,5.62,PET,0,24);
    k.lamp(0,PAD+.12,1.92,AMB,1.3)
  });
  k.fine(()=>{
    // the round door in the middle, in six leaves, and marks to land by
    k.to(.95,.04,0,PAD+.005,0,STL,0,PI/2,0,TAU,48);
    k.cy(.93,.93,.02,0,PAD+.005,0,PET,0,40);
    for(let i=0;i<6;i++){const a=i/6*TAU;k.st([S(a)*.93,PAD+.017,C(a)*.93],[S(a+1.9)*.3,PAD+.017,C(a+1.9)*.3],.012,DRK,4)}
    for(let i=0;i<4;i++)k.at(0,0,0,i*PI/2,()=>k.bx(.12,.012,.5,0,PAD+.006,1.36,WHT));
    for(let i=0;i<12;i++){const a=(i+.5)/12*TAU;k.sp(.03,S(a)*1.99,PAD+.02,C(a)*1.99,STL,0,1,.6,1,8)}
  })
}

/* ---------- a small hatch on a roof, for a base without a warehouse ---------- */
function hatch(){
  const k=new MODELS.Kit;
  k.la([[.62,0],[.62,.05],[.52,.12],[.5,.17],[.44,.17],[.43,.1],[0,.1]],0,0,0,HUL,0,40);
  k.to(.47,.025,0,.17,0,AMB,1,PI/2,0,TAU,44);
  k.fine(()=>{
    k.cy(.42,.42,.02,0,.105,0,'#4d646c',0,32);
    for(let i=0;i<6;i++){const a=i/6*TAU;k.st([S(a)*.42,.12,C(a)*.42],[S(a+1.9)*.13,.12,C(a+1.9)*.13],.009,DRK,4)}
  });
  return k
}

/* ---------- shelves with twelve bins ---------- */
const spots=[];
for(const y of ROWS)for(let i=0;i<4;i++)spots.push([(i-1.5)*BAY,y+.05,.02]);
function rack(k,c){
  const W=BAY*4+.1;
  for(const s of[-1,1]){
    k.rb(.07,2.42,.86,.03,s*W/2,1.21,0,PEARL,0,0,GLOSS);
    k.bx(.012,2.2,.03,s*(W/2+.038),1.2,.3,AQUA,.95)
  }
  k.bx(W-.06,2.3,.02,0,1.2,-.42,'#c4cbcb',0,0,0,0,0);
  for(const y of[...ROWS,2.42]){
    k.rb(W,.05,.86,.02,0,y,0,PEARL,0,0,GLOSS);
    k.bx(W-.1,.02,.012,0,y,.434,y>2?WARM:c,y>2?.95:0)
  }
  k.bx(W,.12,.8,0,.07,0,INK);
  // the plate over the top, where js/game/depot.js writes what is in it
  k.rb(1.5,.34,.05,.05,0,2.64,.36,INK);
  for(const s of[-1,1])k.st([s*.5,2.44,.34],[s*.5,2.5,.34],.02,STL,8);
  // the bins: open boxes, a little lower in front
  for(const[x,y,z]of spots){
    k.bx(.66,.03,.7,x,y,z,GRY,0,0,0,0,GLOSS);
    k.bx(.66,.3,.025,x,y+.15,z-.35,GRY,0,0,0,0,GLOSS);
    for(const s of[-1,1])k.bx(.025,.3,.7,x+s*.33,y+.15,z,GRY,0,0,0,0,GLOSS);
    k.bx(.66,.22,.03,x,y+.11,z+.35,c,0,0,0,0,GLOSS);
    k.fine(()=>{
      k.rb(.24,.1,.012,.02,x,y+.12,z+.37,'#f4f1e6');
      k.bx(.68,.02,.045,x,y+.225,z+.35,PEARL)
    })
  }
}
// what is in a bin of food
function produce(){
  const k=new MODELS.Kit;
  k.indoor=true;
  for(let i=0;i<20;i++){
    const h=MODELS.hash,x=((i%5)-2)*.115+(h(i,1)-.5)*.04,z=((i/5|0)-1.5)*.15+(h(i,2)-.5)*.05,c=['#d8453a','#f08a2c','#6fa83f','#f2c230'][(i*7+(i/5|0))%4];
    k.sp(.075+h(i,3)*.018,x,.17+h(i,4)*.05,z,c,0,1,.92,1,10);
    if(i%3==0)k.st([x,.24,z],[x+.01,.29,z],.008,'#4a7a35',4)
  }
  k.bx(.6,.12,.62,0,.08,0,'#5f8f3a');
  return k
}

/* ---------- crates ---------- */
function crate(k,x,y,z,w,h,d,c,ry=0){
  k.at(x,y,z,ry,()=>{
    k.rb(w,h,d,.06,0,h/2,0,c,0,0,GLOSS);
    for(const s of[-1,1])k.rb(.07,h+.025,d+.025,.03,s*w*.32,h/2,0,DRK,0,0,2);
    k.fine(()=>{
      k.bx(w*.34,h*.34,.008,0,h*.55,d/2+.004,'#f4f1e6');
      k.bx(w*.24,.02,.01,0,h*.62,d/2+.006,COR);
      k.bx(w*.18,.014,.01,-w*.03,h*.5,d/2+.006,STL)
    })
  })
}

/* ---------- the round station in the middle, under the pad: crates come down through the glass ---------- */
function bay(k){
  k.la([[1.12,0],[1.12,.05],[1.02,.12],[.96,.34],[.99,.4],[.95,.44],[.84,.44],[.83,.4],[0,.4]],0,0,0,PEARL,0,48,GLOSS);
  k.to(1.0,.018,0,.3,0,AQUA,.95,PI/2,0,TAU,56);
  k.la([[.8,2.98],[1.02,2.98],[1.05,2.9],[.98,2.72],[.9,2.66],[.8,2.68]],0,0,0,PEARL,0,48,GLOSS);
  k.to(.95,.016,0,2.7,0,WARM,.95,PI/2,0,TAU,56);
  k.cy(.82,.82,.02,0,2.96,0,'#4d646c',0,40);
  k.gl(new T.CylinderGeometry(.87,.87,2.24,40,1,true),k.m(0,1.55,0));
  // slim guides inside the glass
  for(let i=0;i<4;i++){const a=PI/4+i*PI/2;k.st([S(a)*.8,.42,C(a)*.8],[S(a)*.8,2.75,C(a)*.8],.022,STL,8)}
  k.fine(()=>{
    k.cy(.8,.8,.02,0,.405,0,'#4d646c',0,40);
    for(let i=0;i<16;i++){const a=i/16*TAU;k.sp(.016,S(a)*1.08,.075,C(a)*1.08,STL,0,1,.7,1,6)}
    // a small panel to read
    k.at(0,0,0,PI/4,()=>{k.rb(.42,.3,.05,.03,0,.72,1.02,INK);k.bx(.34,.2,.01,0,.73,1.048,TEA,.7);k.st([0,.3,1],[0,.6,1.01],.03,STL,8)})
  })
}

/* ---------- the little drone: a smooth body, two fans, and a case in its grip ---------- */
function courier(){
  const k=new MODELS.Kit;
  k.dk=0;
  const g=new T.SphereGeometry(.3,30,20),p=g.attributes.position;
  for(let i=0;i<p.count;i++){const z=p.getZ(i)/.3,f=1-.38*Math.max(0,-z);p.setXYZ(i,p.getX(i)*f,p.getY(i)*.72*f,z*(z<0?.62:.42))}
  g.computeVertexNormals();
  k.add(g,WHT,0,null,GLOSS);
  // a coral band round the back
  k.add(new T.CylinderGeometry(.203,.222,.07,36,1,true).rotateX(-PI/2).scale(1,.72,1),COR,0,k.m(0,0,-.27),GLOSS);
  // one round eye, with a ring of light
  k.sp(.15,0,.02,.31,'#0c2a34',0,1,.9,.7,20);
  k.to(.15,.018,0,.02,.335,TEA,1,0,0,TAU,30);
  k.lamp(0,.03,.42,TEA,1.5);
  for(const s of[-1,1]){
    k.st([s*.2,.03,-.05],[s*.46,.06,-.08],.035,STL,10);
    k.to(.17,.035,s*.52,.06,-.08,WHT,0,0,0,TAU,30);
    k.sp(.05,s*.52,.06,-.08,COR,0,1,1,1.6,12);
    for(let i=0;i<5;i++)k.at(s*.52,.06,-.08,0,()=>k.st([0,0,0],[S(i/5*TAU)*.15,C(i/5*TAU)*.15,.02],.014,DRK,4));
    // the grip
    k.pipe([[s*.12,-.16,0],[s*.3,-.27,0],[s*.29,-.44,0]],.024,STL)
  }
  k.rb(.02,.2,.2,.02,0,.24,-.36,COR);
  crate(k,0,-.62,0,.54,.36,.42,'#d9622f');
  return k
}

/* ---------- the pieces ---------- */
const H=PI/2;
for(const t in GOODS)ITEMS['rack'+t]={n:GOODS[t][0]+' shelves',w:3.2,d:.92,h:2.82,mk:k=>rack(k,GOODS[t][1]),fit:g=>DEPOT.fill(t,g)};
Object.assign(ITEMS,{
  dbay:{n:'Drone delivery station',w:2.3,d:2.3,h:2.98,round:1,mk:bay,dyn:[{mk:k=>crate(k,0,0,0,.78,.5,.6,'#d9622f'),an(){}}],fit:g=>{g.userData.an[0][0].position.y=.42}},
  cratest:{n:'Stack of crates',w:1.1,d:.9,h:1.42,mk(k){crate(k,0,0,0,1.06,.56,.82,'#d9622f');crate(k,-.04,.57,0,.86,.46,.68,PEARL,.1);crate(k,.08,1.04,.02,.54,.34,.46,'#2a9f83',-.3)}},
  cart:{n:'Trolley',w:.8,d:1.2,h:1.1,mk(k){
    k.rb(.72,.06,1.06,.08,0,.24,0,PEARL,0,0,GLOSS);
    k.bx(.62,.02,.94,0,.275,0,'#4d646c',0,0,0,0,RUBBER);
    for(const x of[-1,1])for(const z of[-1,1]){k.cy(.09,.09,.05,x*.28,.1,z*.4,DRK,0,20,0,0,PI/2);k.st([x*.28,.12,z*.4],[x*.28,.22,z*.4],.02,STL,6)}
    k.pipe([[-.3,.26,-.5],[-.3,.9,-.56],[-.2,1.04,-.57],[.2,1.04,-.57],[.3,.9,-.56],[.3,.26,-.5]],.025,COR);
    crate(k,0,.29,.08,.6,.4,.5,'#d9622f',.06)
  }}
});
PIECES.depot={n:'Supply warehouse',w:2,d:2,shell:'roomL',high:HIGH,open:1,kit:[['rackiron',0,-4.2,0],['rackcopper',-4.2,0,H],['racksand',4.2,0,-H],['rackfood',0,4.2,PI],['dbay',0,0,0],
  ['cratest',-4.05,-4.1,.0],['cart',4.1,-3.95,0],['cratest',4.05,4.1,PI],['snake',-4.15,4.15,0]]};
VENUES.FLOOR.depot=['#aeb9ba',RUBBER];
Object.assign(VENUES.COST,{rackiron:[2,0,0],racksand:[2,0,0],rackcopper:[2,0,0],rackfood:[2,0,0],dbay:[2,2,2],cratest:[1,0,0],cart:[1,0,0]});
VENUES.TABS.fun.push('rackiron','racksand','rackcopper','rackfood','dbay','cratest','cart');
return{PAD,HIGH,GOODS,spots,outside,hatch,produce,courier}
})();
