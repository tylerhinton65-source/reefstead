/* ---------- The ancient places out in the wide sea, and what lies hidden between them ----------
   Tyler, Dec 29 2026: people need "a reason to explore elsewhere", small landmarks must be ancient, "insanely cool" and never modern, and
   there has to be something to do at each. Every place is in a file of its own (js/trireme.js and so on), which adds itself to L. Here are
   the list, the hidden furniture plans and the coins. js/game/nooks.js makes it all work. Nothing here may ever be needed to get on.
   Load after oldships.js: the places are built with ATLANTIS.kit, MASONRY and OLDSHIPS, so no new effect has to be prepared. Global: NOOKKIT.
   add(b)    a place: {id,name,sub,hint,region,x,z,ry, r: how far it reaches, bare: [[x,z,r]] where nothing else may grow (own space),
             stand: [x,up,z] and look: [x,up,z] for a visitor from the travel list, cols: [[x,z,r,h]] that fish swim round,
             build(o): a generator that makes it, y 0 is the sea floor in its middle. o.open(name,at,r,see) gives a Kit, yield o.part()
             when it is full. o.g(x,z) is the sea floor, o.small a phone}. Solids and lamps go through ATLANTIS.kit (note, lamp)
   PLANS     hidden furniture plans: the piece they open (ITEMS in js/game/nookitems.js), and at: the place they lie at, in: a landmark, or w: the region
   COINS     the old coins, two in each region. coin(k,i) is the shape, about .4 across, its picture towards +z
   finds(H)  all plans and coins as LOOT keeps them. A key never changes: saves remember finds by it */
const NOOKKIT=(()=>{
const T=THREE,PI=Math.PI,TAU=PI*2,S=Math.sin,C=Math.cos,{hash}=MODELS,{slabOf,tube}=FURNITURE;
const mix=(a,b,t)=>a+(b-a)*t;
const world=(b,x,z)=>[b.x+x*C(b.ry)+z*S(b.ry),b.z-x*S(b.ry)+z*C(b.ry)];
const local=(b,x,z)=>{const u=x-b.x,v=z-b.z;return[u*C(b.ry)-v*S(b.ry),u*S(b.ry)+v*C(b.ry)]};
const L=[];
let sea=null; // the height of the sea floor, once the game is up
const add=b=>{
  b.guest={solids:new Map,lamps:[],plants:[],paved:[],domes:[]};
  b.floor=(x,z)=>{const q=world(b,x,z);return sea(...q)-b.y};
  L.push(b);
  return b
};
// makes a place, piece by piece. Call it inside ATLANTIS.kit.lend(b.guest,small,...)
function*parts(b,small){
  let part;
  MASONRY.size(small);
  yield*b.build({
    small,g:b.floor,part:()=>part,
    open(n,at,r,see){const k=new MODELS.Kit;part={n,kit:k,at,r,see};OLDSHIPS.kit.use(k,small);return k}
  })
}
const tip=(k,x,y,z,rx,ry,rz,f,s=1)=>{const o=k.o;k.o=o.clone().multiply(k.m(x,y,z,rx,ry,rz,s,s,s));f();k.o=o};

/* ---------- hidden furniture plans ---------- */
const PLANS=[
  {id:'rockhorse',at:'trireme'},{id:'shieldwall',at:'longship'},{id:'goldcat',at:'pyramid'},
  {id:'eggswing',w:'kelp'},{id:'rockturtle',w:'meadow'},{id:'lavalamp',w:'ember'},{id:'armil',w:'deep'},{id:'dartjerry',w:'mesa'},
  // new ones go at the end, so the others stay where they are
  {id:'boltjar',at:'forge'},{id:'handchair',at:'hand'},{id:'runelamp',at:'runes'},
  {id:'turtletable',at:'turtles'},{id:'clamlamp',at:'clams'},{id:'starthrone',at:'stars'},
  // in: a landmark of js/places.js, and where in its own space. sand: counted from the sea floor. wait: what has to happen first. later: nothing to do there, it only comes later in the game
  {id:'easel',in:'arch',hint:'A painter lived near the Painted Arch.',pos:()=>PLACES.painted(356.4,-6.3,549.6)},
  {id:'stonechimes',in:'ring',hint:'The Listening Ring keeps it until you know its tune.',pos:()=>[-3.4,1.3,3],wait:()=>CHIMES.awake},
  {id:'ribbench',in:'bones',hint:'Ask Old Grandfather. Gently.',pos:()=>PLACES.boneyard(-109,1.2,-549.4),sand:1,wait:()=>BONES.woken},
  {id:'glowstool',in:'cave',hint:'Somewhere in the Lantern Cave, close to the ground.',pos:()=>[4.9,1.2,-5.2],sand:1},
  {id:'goodchair',in:'outpost',hint:'The people of Outpost 7 left the good chairs behind.',pos:()=>[8.6,4.4,1],wait:()=>G.dev||!G.craft||TECH.opened('galleon'),later:1}
];

/* ---------- the coins. All twelve pictures were really on the money of that city ---------- */
const GO='#e0b04c',SI='#c3cdd2',BR='#c98a55';
const flat=(k,P,c,z=0)=>slabOf(k,P,.012,0,0,z,c,2,{e:.002});
const dot=(k,x,y,r,c,sx=1,sy=1,g=.5)=>k.sp(r,x,y,.0,c,0,sx,sy,g,14);
const line=(k,P,r,c)=>tube(k,P.map(p=>[p[0],p[1],.002]),r,c,{n:6,kind:2});
const COINS=[
  {id:'owl',w:'sands',c:SI,name:'The Owl of Athens',txt:'Silver. He has seen how all of this ends, and he is not telling.',mk(k,c){
    dot(k,0,-.03,.075,c,.85,1.15);
    dot(k,0,.065,.055,c,1.15,.9);
    for(const s of[-1,1]){
      k.to(.02,.007,s*.026,.07,.03,c,0,0,0,TAU,16);
      dot(k,s*.026,.07,.008,'#4a5258',1,1,4);
      line(k,[[s*.02,-.11],[s*.03,-.135]],.007,c);
      line(k,[[s*.06,.03],[s*.075,-.04],[s*.04,-.1]],.007,c)
    }
    line(k,[[.09,.1],[.12,.06],[.125,.02]],.004,c);for(let i=0;i<3;i++)dot(k,.105+i*.012,.09-i*.03,.012,c,1.4,.6)}},
  {id:'dolphin',w:'sands',c:SI,name:'The Boy on the Dolphin',txt:'From Taras. Its founder rode here on a dolphin. Yours only want to play.',mk(k,c){
    line(k,[[-.13,-.02],[-.06,.03],[.03,.02],[.1,-.03]],.028,c);
    line(k,[[-.12,-.02],[-.155,.03]],.012,c);
    line(k,[[-.12,-.02],[-.16,-.045]],.012,c);
    line(k,[[.1,-.03],[.135,-.05]],.012,c);
    line(k,[[.0,.04],[-.03,.075]],.01,c);
    line(k,[[-.01,.05],[.0,.11]],.017,c);dot(k,.005,.14,.018,c);line(k,[[0,.1],[.06,.09]],.007,c)}},
  {id:'ship',w:'kelp',c:SI,name:'The Ship of Phaselis',txt:'A town so proud of its boats that it put one on its money.',mk(k,c){
    flat(k,[[-.12,-.02],[.09,-.02],[.13,.01],[.1,-.08],[-.08,-.08]],c);
    line(k,[[-.12,-.02],[-.15,.05],[-.11,.09]],.008,c);
    line(k,[[0,-.02],[0,.13]],.006,c);
    flat(k,[[-.06,.02],[.07,.02],[.06,.11],[-.05,.11]],c);
    for(let i=0;i<5;i++)line(k,[[-.06+i*.032,-.06],[-.085+i*.032,-.125]],.004,c)}},
  {id:'pegasus',w:'kelp',c:SI,name:'The Flying Horse of Corinth',txt:'Everybody called these coins foals. That is a true story.',mk(k,c){
    line(k,[[-.07,-.01],[0,0],[.05,.01]],.03,c);
    line(k,[[.05,.02],[.08,.07],[.085,.09]],.018,c);
    line(k,[[.08,.1],[.12,.075]],.014,c);
    for(const[a,b,d]of[[-.08,-.1,-.11],[-.06,-.05,-.12],[.05,.1,-.07],[.05,.06,-.11]])line(k,[[a,-.02],[b,-.07],[(a+b)/2+.02,d]],.008,c);
    for(let i=0;i<4;i++)line(k,[[.02,.03],[-.03-i*.022,.12-i*.022],[-.07-i*.02,.12-i*.032]],.009,c);line(k,[[-.09,0],[-.13,-.03],[-.13,-.07]],.009,c)}},
  {id:'turtle',w:'meadow',c:SI,name:'The Turtle of Aegina',txt:'One of the first coins ever made. It took the turtle this long to get here.',mk(k,c){
    dot(k,0,0,.08,c,.92,1.1,.45);
    dot(k,0,.105,.024,c);
    for(const s of[-1,1]){line(k,[[s*.06,.05],[s*.115,.08],[s*.13,.05]],.012,c);line(k,[[s*.05,-.06],[s*.09,-.1]],.011,c)}
    for(let i=-1;i<2;i++)dot(k,0,i*.045,.012,c,1,1,3.2)}},
  {id:'bee',w:'meadow',c:SI,name:'The Bee of Ephesus',txt:'Busy, even as a coin.',mk(k,c){
    dot(k,0,-.045,.04,c,.8,1.5);
    dot(k,0,.035,.034,c);
    dot(k,0,.085,.024,c);
    for(const s of[-1,1]){tip(k,s*.075,.0,0,0,0,s*.7,()=>dot(k,0,0,.034,c,.6,2.1,.25));line(k,[[s*.012,.1],[s*.035,.13]],.004,c)}
    for(let i=0;i<3;i++)line(k,[[-.03,-.03-i*.024],[.03,-.03-i*.024]],.005,'#7d878c')}},
  {id:'bull',w:'ember',c:SI,name:'The Bull of Sybaris',txt:'He is looking over his shoulder. The city is gone, so he was right to.',mk(k,c){
    line(k,[[-.09,.0],[0,.01],[.07,.02]],.042,c);
    for(const x of[-.1,-.07,.06,.085])line(k,[[x,-.03],[x-.005,-.11]],.011,c);
    dot(k,.045,.075,.03,c,1.3,.9);
    line(k,[[.02,.07],[-.005,.055]],.014,c);
    line(k,[[.04,.1],[.02,.135]],.006,c);
    line(k,[[.06,.1],[.075,.135]],.006,c);
    line(k,[[-.12,.02],[-.14,-.05]],.005,c)}},
  {id:'sun',w:'ember',c:GO,name:'The Sun of Rhodes',txt:'Gold. Their giant bronze sun god stood by the harbor, until he did not.',mk(k,c){
    dot(k,0,0,.065,c,.9,1.1);
    for(let i=0;i<14;i++){const a=i/14*TAU;line(k,[[S(a)*.08,C(a)*.085],[S(a)*(i%2?.125:.145),C(a)*(i%2?.125:.145)]],.007,c)}
    for(const s of[-1,1])dot(k,s*.024,.012,.008,'#6b4d1c',1.3,.7,5);
    line(k,[[-.022,-.028],[0,-.036],[.022,-.028]],.004,'#6b4d1c')}},
  {id:'octopus',w:'deep',c:SI,name:'The Octopus of Eretria',txt:'Eight arms, and still no pockets.',mk(k,c){
    dot(k,0,.055,.05,c,.9,1.25);
    for(let i=0;i<8;i++){const u=(i-3.5)/3.5,s=u<0?-1:1;line(k,[[u*.03,.0],[u*.08,-.05],[u*.12,-.085+Math.abs(u)*.05],[u*.12+s*.02,-.06+Math.abs(u)*.05]],.008,c)}
    for(const s of[-1,1])dot(k,s*.02,.03,.008,'#4a5258',1,1,4)}},
  {id:'maze',w:'deep',c:SI,name:'The Maze of Knossos',txt:'There is no monster in the middle. There is no middle either.',mk(k,c){
    const q=[.125,.093,.061,.029];
    q.forEach((r,i)=>{const s=i%2?-1:1;line(k,[[s*.014,-r],[-r,-r],[-r,-r*.99],[-r,r],[-r*.99,r],[r,r],[r,r*.99],[r,-r],[r*.99,-r],[s*.034,-r]].map(p=>s>0?p:[p[0],-p[1]]),.0055,c)});
    line(k,[[.024,-.125],[.024,-.093]],.005,c)}},
  {id:'grain',w:'mesa',c:SI,name:'The Barley of Metapontum',txt:'They got rich on bread. Nothing wrong with that.',mk(k,c){
    line(k,[[0,-.14],[0,.09]],.006,c);
    for(let i=0;i<6;i++)for(const s of[-1,1])tip(k,s*.022,-.05+i*.028,0,0,0,-s*.45,()=>{dot(k,0,0,.013,c,.8,1.7);line(k,[[0,.02],[s*.008,.06]],.0025,c)});
    dot(k,0,.115,.012,c,.8,1.8);
    line(k,[[0,-.1],[.05,-.07],[.09,-.075]],.007,c)}},
  {id:'crab',w:'mesa',c:BR,name:'The Crab of Akragas',txt:'Bronze. Small change, big attitude.',mk(k,c){
    dot(k,0,-.01,.07,c,1.25,.8);
    for(const s of[-1,1]){
      line(k,[[s*.07,.02],[s*.115,.06],[s*.09,.1]],.012,c);
      line(k,[[s*.09,.1],[s*.055,.12]],.012,c);
      line(k,[[s*.09,.1],[s*.075,.14]],.008,c);
      for(let i=0;i<3;i++)line(k,[[s*.07,-.02-i*.018],[s*.12,-.025-i*.03],[s*.13,-.055-i*.03]],.007,c);
      dot(k,s*.02,.04,.009,'#4a3222',1,1,4)
    }}}
];
const coin=(k,i)=>{
  const q=COINS[i],R=.19,P=[],n=40,dark=new T.Color(q.c).multiplyScalar(.72);
  // struck by hand, so never quite round
  for(let j=0;j<n;j++){const a=j/n*TAU,r=R*(1+.03*S(a*2+i)+.018*S(a*5+i*2));P.push([S(a)*r,C(a)*r])}
  slabOf(k,P,.03,0,0,-.02,q.c,2,{e:.007});
  k.cy(.158,.158,.004,0,0,.0135,dark,0,36,PI/2);
  k.fine(()=>{for(let j=0;j<30;j++){const a=j/30*TAU;k.sp(.006,S(a)*.163,C(a)*.163,.012,q.c,0,1,1,1,6)}});
  tip(k,0,0,.017,0,0,0,()=>q.mk(k,q.c))
};
COINS.forEach((q,i)=>q.shape=k=>coin(k,i));

/* the loose ones lie on quiet, level sand in their region: the first of each kind within reach of a swim, the second far out */
const hs=(i,j)=>hash(i*3.7+11.3,j*5.1+2.9);
let known=null;
function finds(H){
  if(known)return known;
  sea=H;
  for(const b of L)b.y=H(b.x,b.z);
  const all=[],used=L.map(b=>[b.x,b.z]);
  const free=(x,z,id,i)=>{
    const g=WILDS.regionAt(x,z),y=H(x,z);
    return g&&g.id==id&&Math.abs(H(x+1.2,z)-y)+Math.abs(H(x,z+1.2)-y)<(i<900?.5:1)&&!FLATS.near(x,z)&&
      !WILDS.clears.some(c=>Math.hypot(c.x-x,c.z-z)<c.r*.8)&&used.every(u=>Math.hypot(u[0]-x,u[1]-z)>45)&&
      !WILDS.vents.some(v=>Math.hypot(v.x-x,v.z-z)<9)&&!PLACES.sites.some(b=>Math.hypot(b.x-x,b.z-z)<PLACES.list[b.t].r+12)
  };
  const lie=(id,n,far)=>{
    for(let i=0;i<1800;i++){
      const a=hs(i,n)*TAU,r=far?Math.sqrt(mix(520**2,(WILDS.EDGE-110)**2,hs(n,i+7))):mix(190,560,hs(n,i+7)),x=S(a)*r,z=C(a)*r;
      if(free(x,z,id,i)){used.push([x,z]);return[x,H(x,z),z]}
    }
    return null
  };
  const put=(key,d,at,up)=>at&&all.push({key,d,x:at[0],y:at[1]+up,z:at[2],ry:hs(all.length,3)*TAU,where:d.w||d.at||d.in});
  PLANS.forEach((d,n)=>{
    const b=d.at&&L.find(b=>b.id==d.at);
    // at a place it lies behind the thing you do there, and shows once that is done
    if(b){const[x,y,z]=b.plan(b.floor),q=world(b,x,z);put('plan-'+d.id,{t:'plan',...d,wait:()=>NOOKS.gave(d.at)},[q[0],b.y+y,q[1]],0)}
    else if(d.in){
      const s=PLACES.sites.find(b=>b.t==d.in),[x,y,z]=d.pos(),c=C(s.r),e=S(s.r),X=s.x+x*c+z*e,Z=s.z-x*e+z*c;
      put('plan-'+d.id,{t:'plan',...d},[X,(d.sand?H(X,Z):s.y+(PLACES.list[d.in].Y||0))+y,Z],0)
    }else if(d.w)put('plan-'+d.id,{t:'plan',...d},lie(d.w,n+20,n%2),1.3)
  });
  COINS.forEach((d,n)=>put('coin-'+d.id,{t:'coin',id:d.id,w:d.w},lie(d.w,n+40,n%2),.5));
  return known=all
}
// no arch, pillar, pool or garden here: not on the place, nor between it and where you first see it from
const near=(x,z,r)=>L.some(b=>{
  if(Math.hypot(x-b.x,z-b.z)>b.r+r+50)return false;
  const[u,v]=local(b,x,z),[a,,c]=b.stand,t=Math.max(0,Math.min(1.15,(u*a+v*c)/(a*a+c*c)));
  return Math.hypot(u,v)<b.r+r||Math.hypot(u-a*t,v-c*t)<r+9
});
return{L,PLANS,COINS,add,parts,finds,world,local,coin,tip,near}
})();
