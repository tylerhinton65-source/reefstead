/* ---------- What the hidden furniture plans let you build, and the case for the coins ----------
   Extras for fun. NOOKKIT.PLANS (js/nooks.js) says where each plan lies, and NOOKS (js/game/nooks.js) keeps a piece out of the build list
   until its plan is found, so nothing here shows up as locked and nobody can be missing something they need. */
{
const PI=Math.PI,TAU=PI*2,S=Math.sin,C=Math.cos,{board,soft,tube,slabOf}=FURNITURE,{tip}=NOOKKIT;
const WOOD=29,CLOTH=17,GLOSS=21,METAL=2,INK='#22323a',CREAM='#f3ead6',BRASS='#d0a556',STEEL='#aab8bd',OAK='#b98a5a';
const has=id=>()=>NOOKS.known(id);
const once=(id,L)=>{let n=-1;return()=>say(L[n=(n+1)%L.length])};

ITEMS.eggswing={n:'Hanging egg chair',w:1.15,d:1.15,h:2.05,act:'Sit',seat:[0,.62,.05],early:has('eggswing'),mk(k){
  k.la([[0,0],[.52,0],[.53,.02],[.5,.04],[0,.045]],0,0,0,INK,0,40,METAL);
  tube(k,[[0,.03,-.46],[0,.9,-.56],[0,1.75,-.45],[0,1.98,-.2],[0,1.97,.02]],.028,INK,{kind:METAL,seg:30});
  k.cy(.008,.008,.16,0,1.89,.02,STEEL,0,8);
  // the egg, woven from thin ropes, open at the front
  const at=(a,t)=>{const y=t*1.38,r=.47*Math.pow(S(PI*Math.min(1,.08+t*.92)),.62)*(1-.14*t);return[S(a)*r,.43+y,C(a)*r*.93]};
  const open=(a,t)=>Math.abs(Math.atan2(S(a),C(a)))<1.02*S(PI*Math.min(1,Math.max(0,(t-.2)/.68)));
  for(let i=0;i<30;i++){
    const a=i/30*TAU;
    let P=[];
    for(let j=0;j<=20;j++){const t=j/20;if(open(a,t)){if(P.length>1)tube(k,P,.009,'#d7b98a',{n:5,kind:CLOTH});P=[]}else P.push(at(a,t))}
    if(P.length>1)tube(k,P,.009,'#d7b98a',{n:5,kind:CLOTH})
  }
  for(let j=1;j<16;j++){
    const t=j/16,e=t>.2&&t<.88?1.02*S(PI*(t-.2)/.68):0,P=[];
    for(let i=0;i<=24;i++)P.push(at(e+(TAU-2*e)*i/24,t));
    tube(k,P,.008,'#c7a673',{n:4,kind:CLOTH})
  }
  const R=[];
  for(let i=0;i<=32;i++){const u=i/32,t=.2+.68*(u<.5?u*2:2-u*2),e=1.02*S(PI*(t-.2)/.68);R.push(at((u<.5?1:-1)*e,t))}
  tube(k,R,.019,'#d7b98a',{kind:CLOTH,seg:70});
  soft(k,.66,.15,.62,0,.55,.02,'#3f8f7a',{r:.07,puff:.03});
  soft(k,.42,.36,.12,0,.84,-.24,'#f2c230',{r:.05,puff:.03,rx:-.25})
}};

ITEMS.rockturtle={n:'Rocking turtle',w:.75,d:1.3,h:.85,act:'Sit',seat:[0,.62,-.05],early:has('rockturtle'),mk(k){
  const SK='#6fae6a',SH='#8a5a34';
  for(const s of[-1,1]){
    tube(k,[[s*.27,.16,-.62],[s*.27,.05,-.32],[s*.27,.025,0],[s*.27,.05,.32],[s*.27,.16,.62]],.028,'#d9553f',{kind:GLOSS,seg:26});
    for(const z of[-.26,.26])k.st([s*.27,.05,z],[s*.17,.3,z*.8],.02,OAK,8)
  }
  for(const z of[-.42,.42])k.cy(.016,.016,.54,0,.08,z,OAK,0,10,0,0,PI/2);
  // a wooden sea turtle: belly, shell with its plates, head, flippers
  k.sp(.3,0,.39,0,'#e4cf9a',0,.86,.36,1.2,26);
  k.sp(.32,0,.42,-.01,SH,0,.9,.62,1.2,30);
  k.fine(()=>{
    for(let r=0;r<2;r++)for(let i=0;i<(r?9:5);i++){
      const a=i/(r?9:5)*TAU,q=r?.98:.52,X=S(a)*S(q)*.288,Z=C(a)*S(q)*.384,Y=C(q)*.198;
      k.sp(r?.075:.088,X*1.01,.42+Y*.99,Z*1.01-.01,r?'#a8743f':'#c08a4c',0,1,.28,1.1,10,C(a)*q*.8,0)
    }
  });
  k.sp(.13,0,.55,.5,SK,0,.9,.88,1.15,22);
  k.cap(.075,.16,0,.47,.38,SK,0,.9);
  for(const s of[-1,1]){k.sp(.022,s*.085,.59,.58,INK,0,1,1,1,12);k.sp(.17,s*.32,.33,.24,SK,0,1.15,.2,.55,16,0,s*.6);k.sp(.12,s*.25,.33,-.36,SK,0,1,.2,.7,14,0,-s*.7)}
  k.fine(()=>{const P=[];for(let i=0;i<=8;i++){const a=(i/8-.5)*1.5;P.push([S(a)*.075,.515-C(a)*.02,.5+C(a)*.148])}tube(k,P,.006,INK,{n:4})});
  k.cy(.018,.018,.46,0,.68,.4,'#d9553f',0,12,0,0,PI/2);
  k.st([0,.5,.36],[0,.68,.4],.018,OAK,8);
  soft(k,.32,.07,.36,0,.63,-.08,'#2f9aa8',{r:.034,puff:.02})
}};

const LAVA=['#ff5a2c','#ff7a35','#ff9a4a'];
ITEMS.lavalamp={n:'Giant lava lamp',w:.62,d:.62,h:1.75,glow:{at:[0,1,0],r:4,c:0},early:has('lavalamp'),mk(k){
  k.la([[0,0],[.28,0],[.29,.03],[.17,.24],[.15,.28],[.21,.46],[.215,.5],[0,.5]],0,0,0,BRASS,0,40,METAL);
  k.la([[0,1.52],[.125,1.52],[.13,1.5],[.085,1.7],[.07,1.72],[0,1.72]],0,0,0,BRASS,0,34,METAL);
  k.gl(new THREE.LatheGeometry([[.2,.5],[.225,.7],[.2,1],[.125,1.51]].map(p=>new THREE.Vector2(...p)),36),k.m(0,0,0));
  k.cy(.185,.195,.02,0,.52,0,LAVA[0],.8,30);
  k.lamps.push([0,1,0,'#ff8a4a',2])
},dyn:Array.from({length:6},(_,i)=>({
  mk(k){k.sp(.07+.018*(i%3),0,0,0,LAVA[i%3],.7,1,1.15,1,20)},
  an(m,t){
    const u=t*(.05+.013*i)+i*.37,y=.5-.5*C(u*TAU),r=.085*(1-y*.55);
    m.position.set(S(i*2.1+t*.11)*r,.62+y*.76,C(i*2.7+t*.09)*r);
    const s=1+.18*S(t*.5+i*2);
    m.scale.set((1-y*.35)/s,s*(1-y*.2),(1-y*.35)/s)
  }
}))};

// its picture in the build list has everything in place
const still=g=>g.userData.an.forEach(([m,f])=>f(m,21));
ITEMS.lavalamp.sample=still;

// rings within rings, as the old astronomers had it. It keeps turning by itself
const hoop=(k,r,w,c)=>k.la([[r-w,-w],[r+w,-w],[r+w,w],[r-w,w],[r-w,-w]],0,0,0,c,0,60,METAL);
ITEMS.armil={n:'Star globe',w:.9,d:.9,h:1.75,glow:{at:[0,1.1,0],r:3,c:0},early:has('armil'),mk(k){
  k.la([[0,0],[.3,0],[.32,.03],[.24,.07],[.07,.12],[.045,.2],[.06,.32],[.035,.42],[.035,.56],[0,.56]],0,0,0,'#6b4428',0,36,GLOSS);
  tube(k,[[-.43,1.12,0],[-.4,.86,0],[-.22,.62,0],[0,.55,0],[.22,.62,0],[.4,.86,0],[.43,1.12,0]],.022,BRASS,{kind:METAL,seg:40});
  for(const s of[-1,1])k.sp(.032,s*.43,1.13,0,BRASS,0,1,1,1,14)
},dyn:[
  {mk(k){hoop(k,.4,.014,BRASS);tip(k,0,0,0,PI/2,0,0,()=>hoop(k,.4,.014,BRASS));k.fine(()=>{for(let i=0;i<24;i++){const a=i/24*TAU;k.bx(.004,.03,.012,S(a)*.415,0,C(a)*.415,INK,0,a)}})},
    an(m,t){m.position.y=1.12;m.rotation.set(0,t*.12,.41)}},
  {mk(k){hoop(k,.32,.01,STEEL);k.sp(.035,.32,0,0,'#e07a4a',.15,1,1,1,16)},an(m,t){m.position.y=1.12;m.rotation.set(.3,t*.42,.2)}},
  {mk(k){hoop(k,.235,.009,BRASS);k.sp(.042,0,0,.235,'#3f8fb8',.15,1,1,1,16);k.sp(.012,.04,.02,.27,'#e8edf0',.2,1,1,1,10)},an(m,t){m.position.y=1.12;m.rotation.set(-.25,-t*.6,.1)}},
  {mk(k){
    k.sp(.085,0,0,0,'#ffcf5a',.85,1,1,1,24);
    for(let i=0;i<8;i++){const a=i/8*TAU;tip(k,S(a)*.1,0,C(a)*.1,PI/2,a,0,()=>k.cy(0,.016,.05,0,.01,0,BRASS,0,8))}
  },an(m,t){
    m.position.y=1.12;
    m.rotation.y=t*.3
  }}
]};
ITEMS.armil.sample=still;

// a board with somebody's face on it. Any likeness is Jerry's
const thrown=once('dart',['Right in the tie','Between the eyebrows. Very soothing','You miss. He would have written that down','Double top. That was his parking spot','The mug! Two weeks of severance']);
ITEMS.dartjerry={n:'Jerry dartboard',w:.8,d:.1,h:.8,wall:1,early:has('dartjerry'),
  verb:()=>D.dry?'Throw a dart':'',use(){SOUND.play('knock');thrown()},
  mk(k){
    const ring=(r,z,c,g=0)=>k.cy(r,r,.012,0,0,z,c,g,44,PI/2);
    k.cy(.39,.39,.05,0,0,.025,INK,0,48,PI/2);
    k.to(.385,.012,0,0,.05,BRASS,0,0,0,TAU,48);
    ring(.36,.05,'#e9dcc0');ring(.31,.053,'#c8402e');ring(.29,.056,'#e9dcc0');
    k.fine(()=>{
      for(let i=0;i<20;i++){const a=i/20*TAU;k.bx(.003,.36,.002,S(a)*.18,C(a)*.18,.063,'#8b9ca3',0,0,0,-a)}
      // Jerry: hair with a parting, a very calm smile, a tie
      const z=.066,flat=(P,c,h=z)=>slabOf(k,P,.008,0,0,h,c,0,{e:.001});
      flat([[-.16,-.24],[-.07,-.13],[.07,-.13],[.16,-.24],[.09,-.275],[-.09,-.275]],'#f4f6f6');
      flat([[-.022,-.14],[.022,-.14],[.03,-.24],[0,-.27],[-.03,-.24]],'#2f6fb0',z+.006);
      k.cy(.15,.15,.012,0,.02,z+.004,'#eab896',0,34,PI/2);
      flat([[-.155,.04],[-.15,.14],[-.08,.19],[.05,.195],[.13,.16],[.155,.05],[.125,.1],[-.02,.115],[-.06,.14],[-.12,.1]],'#5a3f2c',z+.012);
      for(const s of[-1,1]){
        k.sp(.019,s*.056,.035,z+.011,'#ffffff',0,1.2,.75,.3,12);
        k.sp(.009,s*.056+.004,.033,z+.017,INK,0,1,1,.4,8);
        k.bx(.05,.009,.006,s*.056,.068+(s>0?.012:0),z+.013,'#5a3f2c',0,0,0,-s*.12)
      }
      k.sp(.016,0,.0,z+.012,'#dfa27e',0,1,1.3,.5,10);
      const P=[];for(let i=0;i<=8;i++){const a=(i/8-.5)*1.5;P.push([S(a)*.065+.008,-.03-C(a)*.03+(i>5?.006:0),z+.012])}
      tube(k,P,.005,'#a34a3c',{n:5});
      // the darts so far
      for(const[x,y,c]of[[.13,.2,'#f2c230'],[-.045,-.19,'#5ff0dc'],[.21,-.1,'#f2c230']])tip(k,x,y,z,.12,.1,0,()=>{
        k.cy(.004,.002,.05,0,0,.02,STEEL,0,6,PI/2);
        k.cy(.009,.009,.05,0,0,.06,BRASS,0,8,PI/2);
        for(let i=0;i<3;i++)k.bx(.03,.002,.035,0,0,.1,c,0,0,0,i*PI/3)
      })
    })
  }};

/* from the trireme: the wooden horse again, for people who are a little smaller */
ITEMS.rockhorse={n:'Rocking Trojan horse',w:.62,d:1.35,h:1.25,act:'Sit',seat:[0,.74,-.08],early:has('rockhorse'),mk(k){
  const RED='#a5303a',BLUE='#2b74a4',PINE='#c99a5e';
  for(const s of[-1,1]){
    tube(k,[[s*.24,.2,-.66],[s*.24,.06,-.34],[s*.24,.03,0],[s*.24,.06,.34],[s*.24,.2,.66]],.03,RED,{kind:GLOSS,seg:28});
    for(const z of[-.3,.3]){k.st([s*.24,.06,z*1.1],[s*.15,.55,z*.85],.034,PINE,10)}
  }
  for(const z of[-.4,.4])k.cy(.018,.018,.48,0,.09,z,OAK,0,10,0,0,PI/2);
  k.cap(.19,.44,0,.66,0,PINE,0,PI/2);
  k.fine(()=>{for(const z of[-.27,-.16,.17,.28])k.to(.192,.009,0,.66,z,BRASS,0,0,0,TAU,30)});
  k.add(new THREE.CylinderGeometry(.2,.2,.26,30,1,true,PI*.5+.35,PI-.7).rotateX(PI/2).rotateZ(PI),BLUE,0,k.m(0,.66,-.03),CLOTH);
  // neck, head, ears, and a mane of little boards
  tip(k,0,.86,.34,.5,0,0,()=>k.cap(.105,.3,0,0,0,PINE));
  tip(k,0,1.05,.5,1.95,0,0,()=>{k.la([[0,-.13],[.075,-.11],[.095,0],[.07,.14],[.055,.2],[0,.22]],0,0,0,PINE,0,24,0)});
  for(const s of[-1,1]){tip(k,s*.05,1.16,.42,-.2,0,-s*.2,()=>k.cy(.004,.026,.1,0,.03,0,PINE,0,10));k.sp(.014,s*.083,1.07,.5,INK,0,.6,1,1,10);k.sp(.008,s*.035,.985,.685,INK,0,1,1,1,8)}
  for(let i=0;i<7;i++)tip(k,0,1.2-i*.066,.37-i*.032,-.55,0,0,()=>board(k,.035,.085,.06,0,.02,0,i%2?RED:'#c8453f',GLOSS,.01));
  tube(k,[[0,.74,-.4],[0,.8,-.5],[0,.7,-.58],[0,.5,-.57]],.03,RED,{seg:18});
  k.cy(.016,.016,.42,0,.98,.33,OAK,0,12,0,0,PI/2);
  // the hatch. It does not open. Probably
  k.fine(()=>{board(k,.14,.015,.18,0,.472,0,'#8a5a34',WOOD,.01);k.sp(.012,0,.46,.06,BRASS,0,1,1,1,8)})
}};

ITEMS.shieldwall={n:'Viking shields',w:1.7,d:.16,h:1.05,wall:1,early:has('shieldwall'),mk(k){
  const face=(x,y,z,r,a,b,n)=>tip(k,x,y,z,0,0,0,()=>{
    for(let i=0;i<n*2;i++){
      const s=new THREE.Shape;
      s.moveTo(0,0);
      for(let j=0;j<=6;j++){const q=(i+j/6)/(n*2)*TAU;s.lineTo(S(q)*r,C(q)*r)}
      s.closePath();
      k.add(new THREE.ExtrudeGeometry(s,{depth:.025,bevelEnabled:false}),i%2?a:b,0,k.m(0,0,0),WOOD)
    }
    k.to(r,.018,0,0,.014,STEEL,0,0,0,TAU,44);
    k.la([[.1,0],[.105,.01],[.075,.015],[.065,.05],[0,.075]],0,0,.022,STEEL,0,26,METAL);
    k.fine(()=>{for(let i=0;i<12;i++){const q=i/12*TAU;k.sp(.009,S(q)*(r-.035),C(q)*(r-.035),.03,BRASS,0,1,1,.6,8)}})
  });
  for(const s of[-1,1])tip(k,0,0,.02,0,0,s*.85,()=>{
    k.cy(.016,.016,1.55,0,0,0,OAK,0,10);
    tip(k,0,.62,.0,0,0,0,()=>slabOf(k,[[.01,-.1],[.2,-.17],[.23,0],[.2,.13],[.01,.06]],.018,0,0,0,STEEL,METAL,{e:.004}))
  });
  face(-.46,-.06,.05,.35,'#a5303a',CREAM,3);face(.46,-.06,.05,.35,'#2b74a4','#e0a03c',4);face(0,.08,.09,.4,'#e0a03c','#7c2a30',2)
}};

ITEMS.goldcat={n:'Golden cat',w:.5,d:.75,h:1.35,early:has('goldcat'),verb:()=>D.dry?'Pet the cat':'',use:once('cat',['It is solid gold. It still leans into your hand','You feel judged','Somewhere, very faintly, something purrs','She was worshipped once. She has not forgotten']),mk(k){
  const G='#d9a441',N='#1d4d6e';
  board(k,.5,.12,.72,0,.06,0,INK,GLOSS,.02);board(k,.44,.03,.66,0,.135,0,G,METAL,.01);
  // sitting up straight, as they did in the temples
  k.la([[0,0],[.17,0],[.185,.08],[.165,.3],[.125,.52],[.09,.66],[0,.7]],0,.15,-.08,G,0,34,METAL);
  k.sp(.15,0,.27,-.14,G,0,1.25,.9,1.25,24);
  for(const s of[-1,1]){k.cap(.045,.4,s*.075,.4,.11,G,0,.06);k.sp(.055,s*.08,.18,.17,G,0,1,.6,1.5,14);k.cy(.005,.05,.15,s*.07,1.06,-.0,G,0,4,-.05,0,-s*.12)}
  k.sp(.115,0,.92,.02,G,0,1,.95,1.05,26);k.sp(.055,0,.885,.12,G,0,1.15,.75,.9,16);k.sp(.014,0,.905,.172,INK,0,1.2,.8,.7,8);
  for(const s of[-1,1]){k.sp(.024,s*.05,.94,.105,'#5ff0dc',.35,1.2,.8,.5,12);tube(k,[[s*.03,.955,.125],[s*.055,.968,.11],[s*.09,.95,.075],[s*.1,.935,.05]],.005,INK,{n:5})}
  tube(k,[[.14,.17,-.2],[.21,.17,-.02],[.19,.17,.14],[.12,.17,.22]],.026,G,{kind:METAL,seg:20});
  // a collar of blue stones, and a ring in one ear
  for(let i=0;i<3;i++)k.to(.097+i*.016,.011,0,.79-i*.028,-.02+i*.004,i%2?G:N,0,PI/2,0,TAU,30);
  k.sp(.028,0,.7,.105,'#c8402e',.1,1,.7,.5,12);k.fine(()=>k.to(.022,.004,.1,1.03,.01,G,0,0,PI/2,TAU,16))
}};

/* the case: twelve hollows in blue velvet. The coins you found lie in them, NOOKS.step puts them there */
const spot=i=>[(i%6-2.5)*.27,i<6?.165:-.165,.062];
ITEMS.coincase={n:'Coin case',w:1.8,d:.14,h:.86,wall:1,early:()=>NOOKS.coins().some(q=>q.got),spot,
  verb:()=>D.dry?'See the coins':'',use:()=>LOOT.show('keep'),
  text:()=>{const L=NOOKS.coins();return`${L.filter(q=>q.got).length} of ${L.length} old coins found. New ones lie down in it by themselves.`},
  mk(k){
    board(k,1.76,.82,.05,0,0,.027,'#6b4428',WOOD,.02);
    k.bx(1.62,.68,.006,0,0,.053,'#1f3f63',0,0,0,0,CLOTH);
    for(const s of[-1,1]){board(k,1.76,.06,.05,0,s*.38,.07,'#7a4f30',WOOD,.015);board(k,.06,.82,.05,s*.85,0,.07,'#7a4f30',WOOD,.015)}
    for(let i=0;i<12;i++)k.to(.124,.005,...spot(i).slice(0,2),.057,BRASS,0,0,0,TAU,36);
    k.fine(()=>{for(const s of[-1,1])for(const y of[-.38,.38])k.sp(.012,s*.85,y,.096,BRASS,0,1,1,.6,10)})
  },
  sample:g=>NOOKS.fill(g,NOOKKIT.COINS.map(q=>q.id))};

/* a tall jar with a bit of Zeus's lightning. It jumps about: a few crooked lines, one of them showing at a time */
const arcs=Array.from({length:5},(_,j)=>Array.from({length:9},(_,i)=>{const h=MODELS.hash,e=S(i/8*PI)*.13;return[(h(i,j+3)-.5)*2*e,.36+i*.095,(h(j+9,i)-.5)*2*e]}));
ITEMS.boltjar={n:'Bottled lightning',w:.5,d:.5,h:1.4,glow:{at:[0,.8,0],r:4,c:1},early:has('boltjar'),mk(k){
  k.la([[0,0],[.23,0],[.24,.04],[.17,.1],[.13,.2],[.19,.28],[.2,.33],[0,.33]],0,0,0,BRASS,0,36,METAL);
  k.la([[0,1.16],[.13,1.16],[.15,1.19],[.13,1.25],[.05,1.28],[.04,1.33],[.06,1.37],[0,1.4]],0,0,0,BRASS,0,32,METAL);
  k.gl(new THREE.LatheGeometry([[.17,.33],[.205,.45],[.215,.7],[.2,.95],[.14,1.1],[.13,1.17]].map(p=>new THREE.Vector2(...p)),36),k.m(0,0,0));
  for(let i=0;i<3;i++){const a=i/3*TAU;tube(k,[[S(a)*.2,.3,C(a)*.2],[S(a)*.245,.7,C(a)*.245],[S(a)*.15,1.2,C(a)*.15]],.012,BRASS,{kind:METAL,seg:20})}
  k.lamps.push([0,.8,0,'#9fe4ff',2.4])
},dyn:arcs.map((P,j)=>({
  mk(k){for(let i=0;i<8;i++)k.st(P[i],P[i+1],.013,'#d8f6ff',6,1);k.sp(.024,...P[0],'#d8f6ff',1);k.sp(.024,...P[8],'#d8f6ff',1)},
  an(m,t){const q=Math.floor(t*7+Math.sin(t*2.3)*2);m.visible=q%5==j||(q*3+1)%5==j;m.rotation.y=q*1.7}
}))};
ITEMS.boltjar.sample=still;

// a chair in the shape of a hand: you sit in the palm and lean on the fingers
ITEMS.handchair={n:'Golden hand chair',w:1.15,d:1.1,h:1.55,act:'Sit',seat:[0,.5,.1],early:has('handchair'),mk(k){
  const GO='#e0ad4a';
  k.la([[0,0],[.36,0],[.37,.03],[.3,.06],[.2,.1],[.16,.2],[.17,.27],[0,.3]],0,0,0,GO,0,40,METAL);
  k.sp(.5,0,.36,.02,GO,0,1.02,.34,.98,36);
  k.sp(.2,-.36,.42,.16,GO,0,.8,.7,1.3,20);
  soft(k,.66,.09,.6,0,.48,.08,'#8f2f3a',{r:.04});
  for(const[x,h,r]of[[-.33,1.24,.088],[-.11,1.44,.096],[.115,1.38,.094],[.325,1.16,.084]]){
    tube(k,[[x*.8,.36,-.28],[x*.95,.62,-.45],[x*1.05,h*.72,-.5],[x*1.08,h-.05,-.42]],r,GO,{kind:METAL,seg:26,n:16});
    k.sp(r*1.04,x*1.08,h-.05,-.42,GO,0,1,1.15,1,18);
    k.fine(()=>{for(const t of[.5,.74])k.to(r*.98,.008,x*1.03,h*t+.06,-.485,'#a87c2c',PI/2,0,0,TAU,20)})
  }
  tube(k,[[-.4,.4,.05],[-.55,.52,.16],[-.57,.72,.24],[-.53,.84,.28]],.085,GO,{kind:METAL,seg:22,n:16});
  k.sp(.09,-.53,.85,.285,GO,0,1,1.15,1,18)
}};

// a rune stone as a lamp
ITEMS.runelamp={n:'Rune stone lamp',w:.6,d:.5,h:1.25,glow:{at:[0,.7,.2],r:3.5,c:1},early:has('runelamp'),mk(k){
  const G='#7dffc4';
  k.la([[0,0],[.28,0],[.29,.04],[.25,.09],[0,.1]],0,0,0,'#6b4428',0,36,GLOSS);
  slabOf(k,[[-.2,.08],[.2,.08],[.205,.7],[.16,1.1],[.03,1.22],[-.12,1.17],[-.19,.98],[-.215,.5]],.17,0,0,-.085,'#8d9590',8,{e:.02});
  const L=(x0,y0,x1,y1)=>k.st([x0,y0,.1],[x1,y1,.1],.0125,G,6,1);
  L(-.06,.86,-.06,1.06);L(-.06,1.05,.05,.98);L(-.06,.98,.05,.91);
  L(0,.58,0,.78);L(0,.78,-.07,.7);L(0,.78,.07,.7);
  L(-.06,.3,-.06,.5);L(.06,.3,.06,.5);L(-.06,.45,.06,.36);
  k.lamps.push([0,.7,.3,G,1.8])
}};

// a round table: a turtle of small stones under glass, on three flippers
ITEMS.turtletable={n:'Turtle mosaic table',w:1.3,d:1.3,h:.5,table:1,early:has('turtletable'),mk(k){
  const R=.62,s=.0215,q=s*.44,p=[],n=[],u=[],ix=[],M=Math.ceil(R/s),G='#e0ad4a',Z=THOLOS.ROOM/(R-.03);
  for(let i=-M;i<=M;i++)for(let j=-M;j<=M;j++){
    const x=i*s,y=j*s;
    if(Math.hypot(x,y)>R-.03)continue;
    const b=p.length/3;
    for(const[e,f]of[[-1,-1],[1,-1],[1,1],[-1,1]]){p.push(x+e*q,0,-y-f*q);n.push(0,1,0);u.push(x,y)}
    ix.push(b,b+1,b+2,b,b+2,b+3)
  }
  const g=new T.BufferGeometry;
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('normal',new T.Float32BufferAttribute(n,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(u,2));
  g.setIndex(ix);
  k.add(g,(x,y,z)=>new T.Color(THOLOS.pic(Math.round(x/s)*s*Z,-Math.round(z/s)*s*Z)),0,k.m(0,.482,0),GLOSS);
  k.la([[0,.42],[R-.03,.42],[R+.01,.44],[R+.015,.475],[R-.005,.49],[R-.03,.484],[R-.03,.478],[0,.478]],0,0,0,'#5a4a38',0,64,GLOSS);
  k.to(R+.012,.011,0,.462,0,G,0,PI/2,0,TAU,64);
  for(let i=0;i<3;i++){
    const a=i/3*TAU+.5;
    tube(k,[[S(a)*.2,.42,C(a)*.2],[S(a)*.3,.3,C(a)*.3],[S(a)*.34,.14,C(a)*.34],[S(a)*.47,.03,C(a)*.47]],.035,G,{kind:METAL,seg:22,n:12});
    k.sp(.07,S(a)*.49,.025,C(a)*.49,G,0,1,.36,1,16)
  }
}};

// a clam on a foot, open, with a pearl that glows
ITEMS.clamlamp={n:'Pearl lamp',w:.75,d:.6,h:.72,glow:{at:[0,.45,.1],r:4,c:0},early:has('clamlamp'),mk(k){
  k.la([[0,0],[.2,0],[.21,.03],[.15,.07],[.07,.1],[.06,.17],[.12,.21],[0,.23]],0,0,0,'#e0ad4a',0,40,METAL);
  const o=k.o;
  for(const e of[0,1]){k.o=o.clone().multiply(k.m(0,.2,0,0,0,0,.42,.42,.42)).multiply(k.m(0,0,0,0,e*PI,0)).multiply(k.m(0,0,0,e?.24:.95,0,0));HAULKIT.shell(k,false)}
  k.o=o;
  k.sp(.115,0,.375,.07,'#ffe6ef',.9,1,1,1,28);
  k.lamps.push([0,.42,.12,'#ffd3e4',2])
}};

// the empty throne, but in your size
ITEMS.starthrone={n:'Throne of stars',w:1.1,d:1,h:1.95,act:'Sit',seat:[0,.52,.08],early:has('starthrone'),mk(k){
  const N='#27324f',G='#e0ad4a',W='#dfe9ff';
  board(k,1.05,.12,.95,0,.06,0,'#c9cfe0',GLOSS,.02);
  board(k,.86,.32,.74,0,.28,0,N,GLOSS,.02);
  board(k,.92,.04,.8,0,.45,.01,G,METAL,.012);
  soft(k,.7,.09,.64,0,.5,.03,'#6d2f4a',{r:.04});
  for(const s of[-1,1]){
    board(k,.13,.26,.62,s*.42,.6,.03,N,GLOSS,.02);
    board(k,.16,.045,.7,s*.42,.75,.05,G,METAL,.015);
    k.sp(.085,s*.42,.75,.4,G,0,1,1,.8,20);
    k.cy(.03,.036,1.18,s*.43,1.04,-.34,G,0,18);
    k.sp(.05,s*.43,1.66,-.34,W,.25,1,1,1,16)
  }
  slabOf(k,[[-.38,.45],[.38,.45],[.38,1.4],[.3,1.62],[.16,1.74],[0,1.78],[-.16,1.74],[-.3,1.62],[-.38,1.4]],.07,0,0,-.38,N,GLOSS,{e:.02});
  for(let i=0;i<26;i++){const h=MODELS.hash,x=(h(i,1)-.5)*.64,y=.66+h(i,2)*.96;if(Math.abs(x)>.3&&y>1.4)continue;k.sp(.006+.011*h(i,3),x,y,-.297,i%4?W:G,i%4?.7:.1,1,1,.4,8)}
  k.sp(.085,0,1.86,-.345,G,0,1,1,.7,22);
  for(let i=0;i<12;i++){const a=i/12*TAU,l=i%2?.08:.13;k.st([S(a)*.08,1.86+C(a)*.08,-.345],[S(a)*(.08+l),1.86+C(a)*(.08+l),-.345],.009,G,6)}
}};

/* from the small landmarks that had nothing to find (Tyler, Jan 2 2027) */
// the painter's easel, with the arch on it, never quite finished
ITEMS.easel={n:'Painter\'s easel',w:.95,d:.9,h:1.85,early:has('easel'),mk(k){
  const WA='#8a5f3c';
  for(const s of[-1,1])k.st([s*.38,0,.22],[s*.07,1.78,-.1],.022,WA,10);
  k.st([0,0,-.42],[0,1.7,-.12],.022,WA,10);
  board(k,.66,.035,.09,0,.72,.15,WA,WOOD,.01);
  board(k,.5,.03,.03,0,1.5,-.04,WA,WOOD,.008);
  k.cy(.012,.012,.61,0,.42,.145,WA,0,8,0,0,PI/2);
  // the canvas leans back a little
  tip(k,0,1.12,.06,-.18,0,0,()=>{
    board(k,.84,.74,.025,0,0,0,'#efe6d2',CLOTH,.008);
    const flat=(P,c,z)=>slabOf(k,P,.004,0,0,z,c,0,{e:.001});
    flat([[-.39,-.34],[.39,-.34],[.39,.34],[-.39,.34]],'#2f8fb0',.013);
    flat([[-.39,.05],[.39,.12],[.39,.34],[-.39,.34]],'#7cc9d0',.016);
    flat([[-.39,-.34],[.39,-.34],[.39,-.17],[.1,-.13],[-.2,-.19],[-.39,-.14]],'#e5b987',.019);
    // the arch, in far too many pinks
    const A=(r,w,c,z)=>{
      const P=[];
      for(let i=0;i<=14;i++){const a=PI*i/14;P.push([-C(a)*(r+w),-.17+S(a)*(r+w)*1.15])}
      for(let i=14;i>=0;i--){const a=PI*i/14;P.push([-C(a)*r,-.17+S(a)*r*1.15])}
      flat(P,c,z)
    };
    A(.15,.045,'#c8553d',.022);A(.195,.04,'#e88aa2',.022);A(.235,.035,'#ff9fc0',.022);
    k.fine(()=>{
      for(let i=0;i<16;i++){const h=MODELS.hash,a=PI*(.06+.88*h(i,4)),r=.17+.1*h(i,7);k.sp(.012+.012*h(i,9),-C(a)*r,-.17+S(a)*r*1.15,.026,['#ffd166','#ff5f8f','#8f5fd0','#5fd0b0'][i%4],0,1,1,.35,8)}
      for(const[x,y]of[[-.02,-.02],[.06,.03],[-.27,.14]]){k.sp(.016,x,y,.02,'#ffc24a',0,1.5,.8,.3,8);k.sp(.009,x-.027,y,.02,'#ffc24a',0,.8,1.2,.3,6)}
      k.sp(.045,.28,.24,.017,'#fff0b8',0,1,1,.15,16)
    })
  });
  // palette and brushes on the shelf
  tip(k,.2,.755,.2,-1.1,.2,0,()=>{
    const P=[];for(let i=0;i<22;i++){const a=i/22*TAU;P.push([S(a)*.15*(1+.12*C(a*2)),C(a)*.11])}
    slabOf(k,P,.012,0,0,0,'#c99a5e',WOOD,{e:.003});
    ['#ff5f8f','#ffd166','#2f8fb0','#f6f1e6','#8f5fd0'].forEach((c,i)=>k.sp(.02,S(i*1.05-2)*.095,C(i*1.05-2)*.066,.013,c,0,1,1,.45,10))
  });
  for(const[x,r,c]of[[-.22,.25,'#ff4f9a'],[-.17,-.2,'#2f8fb0'],[-.27,-.05,'#ffd166']])tip(k,x,.86,.15,0,0,r,()=>{k.cy(.006,.005,.2,0,0,0,OAK,0,6);k.cy(.003,.01,.05,0,.12,0,c,0,8)});
  k.cy(.05,.045,.09,-.22,.785,.15,CREAM,0,18)
}};

// five stones from the same rock as the ring. They know the tune, too
const NOTES5=[0,2,4,3,1],STONE5=['#8d9aa3','#7d8b96','#96a3aa','#84929b','#8d9aa3'];
let ringing=0;
ITEMS.stonechimes={n:'Stone chimes',w:1.25,d:.5,h:1.6,early:has('stonechimes'),
  verb:()=>D.dry?'Play the tune':'',use(){
    if(performance.now()<ringing)return;
    ringing=performance.now()+3000;
    NOTES5.forEach((n,i)=>setTimeout(()=>SOUND.chime(n,.7),i*420))
  },mk(k){
    for(const s of[-1,1]){tube(k,[[s*.56,0,0],[s*.57,.6,0],[s*.55,1.2,0],[s*.5,1.5,0]],.03,'#7a5233',{kind:WOOD,seg:20});board(k,.07,.05,.46,s*.56,.025,0,'#7a5233',WOOD,.015)}
    tube(k,[[-.6,1.46,0],[-.3,1.53,0],[0,1.55,0],[.3,1.53,0],[.6,1.46,0]],.034,'#8a5f3c',{kind:WOOD,seg:26});
    for(let i=0;i<5;i++){
      const x=(i-2)*.2,h=.78-i*.09,y=1.5-.05*Math.abs(i-2)-.17-h/2;
      k.st([x,y+h/2-.02,0],[x,1.52-.02*Math.abs(i-2),0],.007,'#d7b98a',6);
      slabOf(k,[[-.06,-h/2],[.05,-h/2+.02],[.075,-h*.1],[.06,h/2-.04],[.01,h/2],[-.055,h/2-.03],[-.075,0]].map(p=>[p[0]+x,p[1]+y]),.05,0,0,-.025,STONE5[i],8,{e:.012});
      // its sign, a spiral with one more turn each time
      k.fine(()=>{const P=[];for(let j=0;j<=16+i*4;j++){const a=j*.5,r=.004+j*.0016;P.push([x+S(a)*r,y+.02+C(a)*r,.03])}tube(k,P,.0045,'#7dffe0',{n:5,kind:5})})
    }
}};

// he had plenty to spare
ITEMS.ribbench={n:'Whalebone bench',w:1.7,d:.8,h:1.3,act:'Sit',seat:[0,.52,.06],early:has('ribbench'),mk(k){
  const B='#e9dfc6',B2='#dccfae';
  for(let i=0;i<9;i++){
    const u=(i-4)/4,x=u*.74,h=1.24-.3*u*u;
    tube(k,[[x*.9,.06,.3],[x*.97,.16,.02],[x,.42,-.26],[x*1.04,.82,-.33],[x*1.02,h,-.2]],.032-.006*Math.abs(u),i%2?B:B2,{n:10,seg:22,kind:0});
    const e=.032-.006*Math.abs(u);
    k.sp(e*1.1,x*1.02,h,-.2,i%2?B:B2,0,1,1,1,12);
    k.sp(e*1.1,x*.9,.06,.3,i%2?B:B2,0,1,1,1,12)
  }
  // the backbone runs along the bottom
  for(let i=0;i<9;i++){const x=(i-4)*.155;k.sp(.07,x,.36,-.2,i%2?B2:B,0,.85,.8,.9,14);k.fine(()=>k.cap(.014,.07,x,.43,-.25,B,0,-.5))}
  for(const s of[-1,1])tube(k,[[s*.66,0,.3],[s*.68,.2,.3],[s*.72,.4,.26],[s*.7,.48,.1]],.045,B,{n:12,seg:16,kind:0});
  for(const s of[-1,1])k.sp(.05,s*.66,.03,.3,B,0,1.1,.7,1.1,14);
  board(k,1.5,.05,.56,0,.43,.06,'#8a5f3c',WOOD,.022);
  soft(k,1.4,.09,.52,0,.49,.06,'#2f6f86',{r:.04,puff:.02});
  for(const s of[-1,1])soft(k,.34,.3,.11,s*.46,.68,-.17,s>0?'#e0a03c':'#7fb6bd',{r:.05,puff:.03,rx:-.2})
}};

// a cap from the cave, on a foot. It lights up the floor round it
ITEMS.glowstool={n:'Glowcap stool',w:.7,d:.7,h:.56,act:'Sit',seat:[0,.56,0],glow:{at:[0,.3,0],r:3.5,c:1},early:has('glowstool'),mk(k){
  const G='#6ff0d8';
  k.la([[0,0],[.19,0],[.2,.02],[.13,.07],[.085,.16],[.08,.28],[.11,.36],[0,.37]],0,0,0,'#e6dcc4',0,30,0);
  k.la([[.1,.35],[.2,.335],[.315,.36],[.345,.4],[.33,.45],[.26,.51],[.14,.545],[0,.555]],0,0,0,'#7a4fa0',0,44,CLOTH);
  // what glows is underneath, like the real ones
  k.la([[.1,.345],[.2,.33],[.31,.352],[.2,.337],[.1,.352]],0,0,0,G,.9,44,0);
  k.fine(()=>{
    for(let i=0;i<30;i++){const a=i/30*TAU;k.st([S(a)*.1,.34,C(a)*.1],[S(a)*.3,.35,C(a)*.3],.006,'#b8fff0',5,.9)}
    for(let i=0;i<11;i++){const h=MODELS.hash,a=i*2.4,r=.08+.2*h(i,5);k.sp(.018+.016*h(i,2),S(a)*r,.55-r*r*.95,C(a)*r,'#d9b8f0',.15,1,.3,1,12)}
  });
  // two little ones came along
  for(const[x,z,s]of[[.2,.16,1],[-.17,.2,.7]]){k.cy(.014*s,.02*s,.13*s,x,.065*s,z,'#e6dcc4',0,10);k.sp(.05*s,x,.13*s,z,'#8f62b8',.1,1,.6,1,16);k.sp(.04*s,x,.118*s,z,G,.9,1,.3,1,12)}
  k.lamps.push([0,.28,0,G,1.8])
}};

// "Leaving the kettle, the garden and the good chairs for whoever comes next" (the radio log in Outpost 7)
ITEMS.goodchair={n:'The good chair',w:.8,d:1.15,h:1.2,act:'Sit',seat:[0,.55,.02],early:has('goodchair'),mk(k){
  const W='#a8703f';
  for(const s of[-1,1]){
    tube(k,[[s*.3,.16,-.56],[s*.3,.05,-.28],[s*.3,.025,.02],[s*.3,.05,.32],[s*.3,.13,.52]],.024,W,{kind:WOOD,seg:24});
    for(const[y,z]of[[.16,-.56],[.13,.52]])k.sp(.025,s*.3,y,z,W,0,1,1,1,12);
    k.sp(.032,s*.3,.66,.335,W,0,1,1,1.1,12);
    k.st([s*.3,.045,.26],[s*.28,.68,.26],.021,W,10);
    k.st([s*.3,.045,-.22],[s*.29,.45,-.24],.021,W,10);
    k.st([s*.29,.42,-.22],[s*.27,1.14,-.4],.021,W,10);
    k.sp(.03,s*.268,1.165,-.405,W,0,1,1.2,1,12);
    tube(k,[[s*.285,.72,-.3],[s*.3,.71,-.05],[s*.3,.69,.18],[s*.3,.66,.33]],.028,W,{kind:WOOD,seg:16})
  }
  board(k,.62,.04,.56,0,.43,.02,W,WOOD,.015);
  for(let i=0;i<5;i++)k.st([(i-2)*.1,.45,-.235],[(i-2)*.094,1.06,-.385],.011,'#c08a50',8);
  slabOf(k,[[-.27,.97],[.27,.97],[.26,1.1],[.12,1.16],[0,1.13],[-.12,1.16],[-.26,1.1]],.03,0,0,-.39,W,WOOD,{e:.008});
  // somebody mended the cushion a few times
  soft(k,.56,.09,.52,0,.5,.03,'#c8654a',{r:.04,puff:.03});
  k.fine(()=>{for(const[x,z,c,r]of[[-.14,.1,'#3f8f7a',.2],[.13,-.05,'#e0a03c',-.15],[.08,.17,'#7fb6bd',.4]])tip(k,x,.562,z,0,r,0,()=>board(k,.13,.006,.12,0,0,0,c,CLOTH,.003))});
  // and there is always a blanket
  tip(k,0,1.0,-.365,-.235,0,0,()=>soft(k,.5,.34,.05,0,-.03,.03,'#f0e4c8',{r:.022}));
  k.fine(()=>{for(const y of[.86,1.02])tip(k,0,y,-.3-(y-.86)*.24,-.235,0,0,()=>board(k,.502,.022,.006,0,0,.012,'#3f7f95',CLOTH,.002))})
}};

const PRICE={easel:[1,3,1],stonechimes:[1,4,2],ribbench:[2,4,1],glowstool:[1,3,2],goodchair:[1,3,1],turtletable:[2,4,2],clamlamp:[1,4,2],starthrone:[3,3,6],handchair:[2,2,5],runelamp:[1,3,1],boltjar:[2,3,4],rockhorse:[1,3,1],shieldwall:[4,2,1],goldcat:[2,2,6],eggswing:[3,3,1],rockturtle:[2,3,1],lavalamp:[4,5,3],armil:[2,3,5],dartjerry:[1,2,1],coincase:[1,3,2]};
Object.assign(COST,PRICE);
TABS.decor.push('coincase','easel','stonechimes','ribbench','glowstool','goodchair','shieldwall','goldcat','armil','rockhorse','dartjerry','lavalamp','boltjar','runelamp','clamlamp','turtletable','handchair','starthrone','rockturtle','eggswing')
}
