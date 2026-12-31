/* ---------- Things that keep you well: the heater, the first aid station, bandages, two wetsuits and the bag you leave behind ----------
   Only shapes are here. The rules live in js/game/warm.js. `craft:1` on a piece means: only in games with the new survival rules
   (G.craft), and 0 would mean only in older ones (GEAR.lists in js/game/gear.js). One global: WARMKIT. */
const WARMKIT=(()=>{
const T=THREE,PI=Math.PI,S=Math.sin,C=Math.cos,TAU2=PI*2;
const {ITEMS}=ROOMS;
const PEARL='#dfe6e3',INK='#17303b',STEEL='#aebcc0',BRASS='#dd9c48',HOT='#ff9a45',CORAL='#ff7a4d',WHITE='#f6f4ec',LEAF='#4e9a4a',AQUA='#7feee2';

/* ---- the heater: a low, round-shouldered stove with a warm window ---- */
ITEMS.heater={n:'Heater',w:1,d:.5,h:1.05,craft:1,mk(k){
  for(const x of[-.36,.36])for(const z of[-.13,.13])k.cy(.028,.035,.1,x,.05,z,INK,0,14);
  k.rb(.96,.8,.4,.11,0,.5,0,PEARL,0,0,15);
  k.rb(1,.07,.46,.03,0,.92,0,BRASS,0,0,2);
  // a deep window with three glowing bars in it
  k.rb(.74,.46,.05,.06,0,.53,.19,INK,0,0,21);
  k.bx(.64,.36,.012,0,.53,.212,'#7a2410',.55,0,0,0,5);
  for(let i=0;i<3;i++){
    const y=.41+i*.12;
    k.cy(.021,.021,.6,0,y,.225,HOT,1,18,0,0,PI/2);
    for(const s of[-1,1])k.cy(.03,.03,.04,s*.31,y,.225,STEEL,0,16,0,0,PI/2)
  }
  // a guard in front, so nobody burns a hand
  k.fine(()=>{
    for(let i=0;i<9;i++)k.st([-.3+i*.075,.33,.262],[-.3+i*.075,.73,.262],.006,STEEL,6);
    for(const y of[.33,.73])k.st([-.33,y,.262],[.33,y,.262],.009,STEEL,8);
    // a dial with a pointer, and slots on top where the warm air comes out
    k.cy(.04,.04,.03,.38,.8,.205,BRASS,0,20,PI/2);
    k.st([.38,.8,.224],[.4,.825,.224],.006,INK,6);
    k.sp(.012,-.38,.8,.205,'#ffd27a',1,1,1,.6,10);
    for(let i=0;i<7;i++)k.bx(.075,.008,.2,-.33+i*.11,.957,0,INK)
  });
  k.lamps.push([...new T.Vector3(0,.55,.3).applyMatrix4(k.o),HOT,1.9])
}};

/* ---- the large heater: a tall round furnace, for a base that has grown big. Rings of glowing coil behind a curved guard, a brass collar,
   and two fat pipes that carry the warmth into the floor ---- */
ITEMS.heatbig={n:'Large heater',w:1.7,d:1,h:2.15,craft:1,mk(k){
  k.rb(1.66,.1,.96,.04,0,.05,0,INK);
  k.la([[.44,.1],[.46,.16],[.42,.22],[.42,.5],[.38,.54]],0,0,0,PEARL,0,40,15);
  k.la([[.38,1.5],[.43,1.54],[.43,1.72],[.37,1.86],[.24,1.96],[.12,2],[0,2]],0,0,0,PEARL,0,40,15);
  k.la([[.4,.5],[.455,.52],[.455,.575],[.4,.59]],0,0,0,BRASS,0,40,2);
  k.la([[.4,1.46],[.455,1.475],[.455,1.53],[.4,1.55]],0,0,0,BRASS,0,40,2);
  // the fire inside: a dark core and seven rings of coil round it
  k.cy(.2,.2,.92,0,1.02,0,'#7a2410',.55,28);
  for(let i=0;i<7;i++)k.to(.27,.024,0,.66+i*.12,0,HOT,1,PI/2,0,TAU2,36);
  for(let i=0;i<4;i++){const a=PI/4+i*PI/2;k.st([S(a)*.27,.56,C(a)*.27],[S(a)*.27,1.48,C(a)*.27],.018,STEEL,8)}
  // a chimney hat, and the pipes on both sides
  k.cy(.1,.12,.1,0,2.03,0,BRASS,0,24);
  k.sp(.05,0,2.1,0,BRASS,1,.7,1,0,14);
  for(const s of[-1,1]){
    k.pipe([[s*.36,1.66,0],[s*.52,1.7,0],[s*.66,1.6,0],[s*.68,1.35,0],[s*.68,.12,0]],.085,STEEL);
    for(const y of[.2,.78,1.36])k.cy(.105,.105,.05,s*.68,y,0,BRASS,0,20)
  }
  k.fine(()=>{
    for(let i=0;i<24;i++){const a=i*PI/12;k.st([S(a)*.415,.58,C(a)*.415],[S(a)*.415,1.47,C(a)*.415],.007,STEEL,5)}
    k.to(.415,.009,0,1.02,0,STEEL,0,PI/2,0,TAU2,40);
    // a round gauge on the belly, and a wheel to turn it up
    k.cy(.085,.085,.03,0,.34,.43,BRASS,0,26,PI/2);
    k.cy(.07,.07,.01,0,.34,.448,WHITE,0,26,PI/2);
    k.st([0,.34,.456],[.035,.38,.456],.006,CORAL,6);
    k.to(.07,.012,.68,.55,.13,CORAL,0,0,0,TAU2,22);
    for(let i=0;i<3;i++){const a=i*PI*2/3;k.st([.68,.55,.13],[.68+S(a)*.07,.55+C(a)*.07,.13],.008,CORAL,6)}
    k.st([.68,.55,.06],[.68,.55,.13],.014,STEEL,8);
    for(let i=0;i<10;i++){const a=i*PI/5;k.bx(.05,.012,.1,S(a)*.3,1.915,C(a)*.3,INK,0,a)}
  });
  k.lamps.push([...new T.Vector3(0,1,.55).applyMatrix4(k.o),HOT,2.8])
}};

/* ---- the first aid station: a white cabinet with a green leaf, a basin and rolls of bandage ---- */
// a leaf of kelp, facing you
function leaf(k,x,y,z,r,c){
  const s=new T.Shape;
  s.moveTo(0,-r);
  s.bezierCurveTo(r*.95,-r*.35,r*.7,r*.6,0,r);
  s.bezierCurveTo(-r*.7,r*.6,-r*.95,-r*.35,0,-r);
  k.add(new T.ExtrudeGeometry(s,{depth:.012,bevelEnabled:false,curveSegments:14}),c,0,k.m(x,y,z,0,0,-.5),0);
  k.st([x-S(.5)*r*.8,y-C(.5)*r*.8,z+.014],[x+S(.5)*r*.8,y+C(.5)*r*.8,z+.014],r*.05,WHITE,6)
}
// a roll of bandage, lying on its side. The band is woven, with a green stripe
function roll(k,x,y,z,r,w,turn=0){
  k.at(x,y,z,turn,()=>{
    k.add(new T.CylinderGeometry(r,r,w,26),WHITE,0,k.m(0,0,0,0,0,PI/2),17);
    k.cy(r*1.012,r*1.012,w*.16,0,0,0,LEAF,0,26,0,0,PI/2);
    k.fine(()=>{for(const s of[-1,1])for(const q of[.35,.62,.86])k.to(r*q,.0035,s*w/2,0,0,'#cfcabb',0,0,PI/2,PI*2,22)})
  })
}
ITEMS.aid={n:'First aid station',w:1.1,d:.55,h:1.95,craft:1,act:'First aid',mk(k){
  k.rb(1.08,.09,.5,.03,0,.045,0,INK);
  k.rb(1.1,.76,.52,.06,0,.47,0,PEARL,0,0,15);
  k.rb(1.14,.05,.56,.02,0,.875,0,WHITE,0,0,21);
  // two drawers, and a cupboard door with the leaf on it
  for(const y of[.3,.6]){
    k.rb(.42,.24,.02,.015,-.29,y,.265,WHITE,0,0,21);
    k.pipe([[-.37,y+.03,.275],[-.37,y+.03,.305],[-.21,y+.03,.305],[-.21,y+.03,.275]],.009,STEEL)
  }
  k.rb(.5,.6,.02,.02,.25,.46,.265,WHITE,0,0,21);
  leaf(k,.25,.47,.277,.15,LEAF);
  // the wall behind it: a shelf of rolls, a lit strip, bottles
  k.rb(1.1,1.02,.08,.04,0,1.42,-.22,PEARL,0,0,15);
  k.rb(1.04,.03,.24,.01,0,1.4,-.08,STEEL);
  k.bx(.9,.016,.03,0,1.885,-.165,AQUA,.95,0,0,0,5);
  for(let i=0;i<4;i++)roll(k,-.38+i*.19,1.478,-.07,.062,.13,.06*(i%2?1:-1));
  roll(k,-.285,1.578,-.07,.055,.12);
  // a round basin with a tap, and a little stool lamp
  k.la([[.02,.012],[.14,.03],[.17,.075],[.185,.075],[.16,.012],[.02,0]],-.26,.9,.02,STEEL,0,30,2);
  k.pipe([[-.26,.9,-.17],[-.26,1.13,-.17],[-.26,1.16,-.12],[-.26,1.13,-.05]],.014,STEEL);
  leaf(k,.36,1.62,-.176,.12,LEAF);
  k.fine(()=>{
    [['#7fbf9a',.13],['#e8a24a',.24],['#6fb6d8',.35]].forEach(([c,x])=>{
      k.cy(.035,.035,.12,x,.96,-.06,c,0,20);
      k.cy(.015,.015,.035,x,1.035,-.06,WHITE,0,14)
    });
    k.rb(.2,.05,.13,.012,.34,.925,.14,CORAL,0,.2,21)
  })
}};
// what you carry: one roll of kelp bandage
ITEMS.bandage={n:'Kelp bandage',w:.5,d:.4,h:.5,mk(k){
  roll(k,0,.2,0,.2,.26,.5);
  k.at(0,0,0,.5,()=>k.pipe([[0,.012,.02],[0,.012,.2],[0,.02,.34],[0,.012,.42]],.012,WHITE));
  leaf(k,.02,.2,.215,.1,LEAF)
}};

// a pony tank: small and round-shouldered, with a clip, a gauge and its own mouthpiece on a short hose
ITEMS.gpony={n:'Pony tank',w:.6,d:.5,h:.7,mk(k){
  const Y='#ffc24d';
  k.cap(.125,.3,0,.33,0,Y);
  k.cy(.127,.127,.075,0,.33,0,WHITE,0,32);
  k.cy(.1,.108,.05,0,.095,0,INK,0,28,0,0,0,18);
  for(const y of[.225,.44])k.to(.127,.012,0,y,0,INK);
  k.cy(.036,.046,.07,0,.625,0,STEEL,0,20);
  k.cy(.026,.026,.12,.05,.665,0,STEEL,0,18,0,0,PI/2);
  k.cy(.045,.045,.03,.125,.665,0,CORAL,0,20,0,0,PI/2);
  // the gauge
  k.cy(.04,.04,.022,0,.665,.05,INK,0,22,PI/2);
  k.cy(.032,.032,.006,0,.665,.063,WHITE,0,22,PI/2);
  k.st([0,.665,.068],[.016,.683,.068],.004,CORAL,6);
  k.pipe([[-.03,.665,0],[-.13,.66,.03],[-.215,.54,.08],[-.2,.38,.13],[-.14,.3,.17]],.016,INK);
  k.cy(.05,.05,.05,-.125,.29,.185,INK,0,22,PI/2);
  k.cy(.03,.03,.014,-.125,.29,.216,Y,0,20,PI/2);
  k.rb(.05,.022,.04,.009,-.125,.245,.19,STEEL)
}};

/* ---- the wetsuits, on a hanger. SUITS says how each one looks, also on you in the inventory (js/game/wear.js) ---- */
const SUITS={
  suit1:{c:'#1f5f73',line:CORAL,arm:'#173f4d'},
  suit2:{c:'#1d2b36',line:'#ffc24d',arm:'#384a57'}
};
function suit(k,q,thick){
  const w=thick?1.14:1;
  // arms and legs a little apart, the way it hangs
  k.cap(.125*w,.34,0,.72,0,q.c);
  k.rb(.4*w,.42,.2*w,.09,0,.8,0,q.c);
  k.rb(.33*w,.24,.19*w,.08,0,.52,0,q.c);
  for(const s of[-1,1]){
    k.st([s*.17*w,.95,0],[s*.33,.55,.03],.062*w,q.arm,18);
    k.st([s*.085*w,.46,0],[s*.12,.06,.02],.082*w,q.c,18);
    k.to(.066*w,.012,s*.33,.55,.03,q.line,0,PI/2,0,PI*2,20);
    k.to(.082*w,.012,s*.12,.07,.02,q.line,0,PI/2,0,PI*2,20);
    // a stripe down each side, and pads on the knees
    k.pipe([[s*.19*w,.98,.07],[s*.2*w,.78,.09],[s*.15*w,.55,.09],[s*.14*w,.3,.08]],.011,q.line);
    k.rb(.085,.11,.04,.018,s*.1,.29,.07*w,q.arm)
  }
  k.to(.082*w,.03,0,1.02,0,q.arm,0,PI/2,0,PI*2,26);
  k.fine(()=>{
    k.st([0,1,.075*w+.028],[0,.62,.1*w+.006],.007,STEEL,8);
    if(thick){
      // quilted chest, a hood, and a warm glow on the heart
      for(let i=0;i<4;i++)k.bx(.36,.008,.01,0,.68+i*.085,.115,q.arm);
      k.to(.028,.008,.1,.9,.118,'#ffd27a',1,0,0,PI*2,18)
    }
  });
  if(thick)k.la([[.08,1.03],[.13,1.09],[.135,1.19],[.09,1.27],[0,1.3]],0,0,0,q.c,0,28);
  k.pipe([[0,thick?1.3:1.04,0],[0,1.4,0],[.045,1.45,0],[.03,1.5,0],[-.02,1.49,0]],.011,STEEL)
}
for(const id in SUITS)ITEMS['g'+id]={n:id=='suit1'?'Wetsuit':'Thick wetsuit',w:.8,d:.4,h:1.5,mk:k=>suit(k,SUITS[id],id=='suit2')};

/* ---- the bag that waits where you fell: a dry bag on a line, under a little lit float ---- */
function bag(k){
  k.la([[0,-.42],[.2,-.41],[.27,-.32],[.28,.12],[.22,.24],[.11,.3],[.09,.36],[0,.37]],0,0,0,'#f08a2e',0,30,17);
  for(const y of[-.22,.06])k.to(.284,.018,0,y,0,INK,0,PI/2,0,PI*2,32);
  k.to(.1,.026,0,.33,0,INK,0,PI/2,0,PI*2,20);
  for(const s of[-1,1])k.pipe([[s*.2,.2,.1],[s*.34,.08,.14],[s*.34,-.2,.14],[s*.22,-.34,.1]],.024,INK);
  k.bx(.2,.12,.01,0,-.08,.283,WHITE);
  k.pipe([[0,.36,0],[.03,.8,.02],[-.02,1.2,0],[0,1.62,0]],.012,WHITE);
  k.sp(.13,0,1.72,0,CORAL,0,1,1.15,1,26);
  k.to(.132,.02,0,1.72,0,WHITE,0,PI/2,0,PI*2,28);
  k.cy(.03,.045,.07,0,1.9,0,INK,0,16);
  k.lamp(0,1.98,0,'#ffb14d',2.6)
}
return{SUITS,bag}
})();
