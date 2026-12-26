/* Rooms made for the people who live with you, and the furniture only they come with. One global: VENUES.
   PIECES.dorm, bath, canteen, bar, gym, cinema, swim and shops are ordinary rooms (`shell` says which size) that come furnished: `kit` lists what stands where, as
   [item, x, z, turn] from the middle of the room. The places where a door can go stay free: |offset| under 0.8 from the middle of each wall square.
   `uses` on an item are the places people use it: [x, height, z, turn, pose, hips]. hips is how high they sit. Backs are at -z, fronts at +z.
   What people do with them is in js/game/town.js. */
const VENUES=(()=>{
const T=THREE,PI=Math.PI,TAU=PI*2,S=Math.sin,C=Math.cos,{hash}=MODELS,{ITEMS,PIECES,leaf}=ROOMS,{soft}=FURNITURE;
const OAK='#c0925f',WALNUT='#75503a',BIRCH='#dcc39c',CREAM='#efe7d8',OAT='#d6c6ab',CLAY='#c65f3f',OCHRE='#dba441',SAGE='#7d9a83',PINE='#446b5c',NAVY='#2d485c',BLUSH='#dda491',INK='#2a363c',BRASS='#d0a556',STEEL='#a9b6ba',WHITE='#f1f0ea',GLOW='#ffdfa8',AQUA='#8fc7c4',GLASS='#cfe8ea',VELVET='#a63a42',STONE='#c4bba8';
const WOOD=29,CLOTH=17,SATIN=0,METAL=2,GLOSS=21,RUBBER=18,TILE=15;
const mug=(k,x,y,z,c)=>{k.la([[0,.003],[.03,.003],[.036,.02],[.037,.088],[.032,.088],[.031,.07],[0,.07]],x,y,z,c,0,16,SATIN);k.to(.024,.006,x+.045,y+.046,z,c,0,0,0,TAU,10)};
const plate=(k,x,y,z,c)=>k.la([[0,0],[.09,.002],[.125,.018],[.12,.021],[.085,.009],[0,.008]],x,y,z,c,0,26,SATIN);
const greens=(k,x,y,z,sd)=>{for(let i=0;i<7;i++)k.sp(.02,x+S(i*2.4)*.045*(i%3)/2,y+.014,z+C(i*2.4)*.045*(i%3)/2,[SAGE,'#8fc24c','#d9402f'][(i+sd)%3],0,1.2,.7,1,9)};
const towel=(k,x,y,z,c)=>{k.cy(.055,.055,.34,x,y,z,c,0,16,PI/2,0,0);k.fine(()=>k.cy(.056,.056,.03,x,y,z+.1,CREAM,0,16,PI/2))};
const bottle=(k,x,y,z,c,h=.27)=>{k.la([[0,0],[.034,0],[.037,.01],[.037,h*.55],[.013,h*.75],[.013,h*.95],[.016,h*.96],[.016,h],[0,h]],x,y,z,c,.05,14,GLOSS);k.cy(.0375,.0375,h*.22,x,y+h*.28,z,CREAM,0,14)};
const stool=(k,x,z,h,c)=>{
  k.la([[0,0],[.19,0],[.19,.015],[.05,.04],[.028,.07],[.028,h-.09],[.06,h-.06],[0,h-.06]],x,0,z,STEEL,0,24,METAL);
  k.to(.14,.012,x,h*.36,z,STEEL,0,PI/2,0,TAU,24);
  soft(k,.36,.08,.36,x,h-.04,z,c,{r:.036,puff:.02,n:3})
};
// a weight plate on its side
const disc=(k,x,y,z,r,w,c)=>{k.cy(r,r,w,x,y,z,c,0,26,0,0,PI/2);k.cy(r*.3,r*.3,w+.008,x,y,z,STEEL,0,16,0,0,PI/2)};

/* ---------- bathroom ---------- */
ITEMS.shower={n:'Shower',w:1.05,d:1.05,h:2.25,uses:[[0,.09,.06,0,'wash']],does:'wash',mk(k){
  k.rb(1.05,.1,1.05,.08,0,.05,0,WHITE);
  k.rb(.9,.02,.9,.05,0,.1,0,'#dfe6e4');
  k.bx(1.03,2.1,.05,0,1.15,-.5,AQUA,0,0,0,0,TILE);
  k.bx(.05,2.1,1,-.5,1.15,0,AQUA,0,0,0,0,TILE);
  k.fine(()=>{
    for(let i=1;i<9;i++){k.bx(1.0,.006,.004,0,.1+i*.23,-.473,WHITE);k.bx(.004,.006,.97,-.473,.1+i*.23,0,WHITE)}
    for(let i=1;i<5;i++){k.bx(.006,2.05,.004,-.5+i*.2,1.15,-.473,WHITE);k.bx(.004,2.05,.006,-.473,1.15,-.5+i*.2,WHITE)}
    k.cy(.05,.05,.006,.15,.113,.1,STEEL,0,20)
  });
  k.gl(new T.BoxGeometry(.012,1.95,.98),k.m(.5,1.08,0));
  k.bx(.02,.03,1,.5,2.07,0,STEEL,0,0,0,0,METAL);
  k.bx(.03,2,.03,.5,1.08,.49,STEEL,0,0,0,0,METAL);
  k.pipe([[0,1.05,-.46],[0,2.12,-.46],[0,2.18,-.4],[0,2.18,-.12]],.014,STEEL);
  k.la([[0,.04],[.02,.04],[.03,.015],[.13,.008],[.13,0],[0,0]],0,2.13,-.1,STEEL,0,26,METAL);
  k.cy(.05,.05,.03,0,1.05,-.455,STEEL,0,20,PI/2);
  k.fine(()=>{
    k.rb(.3,.02,.1,.01,-.25,1.25,-.42,WHITE);
    k.rb(.05,.15,.05,.015,-.34,1.335,-.42,CLAY);
    k.rb(.05,.12,.05,.015,-.26,1.32,-.42,SAGE);
    k.rb(.08,.03,.05,.01,-.17,1.275,-.42,BLUSH)
  })
}};
ITEMS.wc={n:'Toilet',w:1,d:1.25,h:2.05,uses:[[0,0,-.02,0,'stand']],does:'wc',mk(k){
  // a cubicle with its door shut: what happens inside is private
  for(const s of[-1,1])k.rb(.05,1.85,1.2,.02,s*.475,1.05,0,SAGE);
  for(const s of[-1,1])k.rb(.17,1.85,.05,.02,s*.4,1.05,.59,SAGE);
  k.rb(.6,1.72,.04,.02,0,1.06,.59,CREAM);
  k.bx(1,.05,.05,0,2,.59,OAK,0,0,0,0,WOOD);
  for(const s of[-1,1])k.bx(.05,.05,1.2,s*.475,2,0,OAK,0,0,0,0,WOOD);
  for(const x of[-.45,.45])for(const z of[-.55,.57])k.cy(.018,.018,.14,x,.07,z,STEEL,0,10);
  k.fine(()=>{
    k.cy(.03,.03,.02,.22,1.05,.62,BRASS,0,16,PI/2);
    k.cy(.012,.012,.05,.22,1.05,.64,BRASS,0,10,PI/2);
    k.cy(.055,.055,.012,.22,1.22,.612,'#8fdc7a',.25,20,PI/2);
    // a small fish cut into the door
    k.sp(.07,-.02,1.62,.612,NAVY,0,1.3,.7,.06,16);
    k.bx(.07,.07,.006,-.12,1.62,.613,NAVY,0,0,0,PI/4)
  });
  k.la([[0,0],[.13,0],[.14,.05],[.11,.2],[.18,.36],[.2,.4],[.13,.4],[.1,.3],[0,.24]],0,0,-.2,WHITE,0,26,GLOSS);
  k.to(.16,.025,0,.41,-.2,CREAM,0,PI/2,0,TAU,26);
  k.rb(.42,.36,.17,.04,0,.6,-.5,WHITE)
}};
ITEMS.basin={n:'Washstand',w:1.2,d:.5,h:2,uses:[[0,0,.52,PI,'desk']],does:'wash2',mk(k){
  k.rb(1.16,.62,.44,.03,0,.45,-.02,OAK,0,0,WOOD);
  k.rb(1.2,.05,.5,.02,0,.79,0,WHITE,0,0,GLOSS);
  k.la([[0,.02],[.1,.02],[.17,.07],[.19,.13],[.2,.13],[.19,.05],[.1,0],[0,0]],0,.8,.02,WHITE,0,32,GLOSS);
  k.pipe([[0,.81,-.19],[0,1.05,-.19],[0,1.08,-.14],[0,1.06,-.06]],.014,BRASS);
  k.rb(1.0,.86,.03,.12,0,1.52,-.225,BRASS);
  k.rb(.94,.8,.01,.1,0,1.52,-.205,'#bfdfe2',0,0,METAL);
  k.bx(.7,.03,.05,0,1.98,-.2,GLOW,1);
  k.fine(()=>{
    for(const s of[-1,1]){k.bx(.52,.5,.01,s*.28,.45,.205,BIRCH,0,0,0,0,WOOD);k.sp(.014,s*.06,.52,.22,BRASS,0,1,1,1,10)}
    mug(k,.42,.815,-.1,BLUSH);
    k.st([.42,.86,-.1],[.45,1.0,-.1],.005,CLAY,6);
    k.st([.41,.86,-.1],[.39,1.0,-.08],.005,NAVY,6);
    k.rb(.06,.14,.06,.015,-.42,.885,-.1,PINE);
    k.rb(.1,.03,.07,.01,-.28,.83,.08,OCHRE)
  })
}};
ITEMS.towels={n:'Towel shelf',w:.9,d:.4,h:1.75,mk(k){
  for(const x of[-.42,.42])for(const z of[-.17,.17])k.cy(.016,.016,1.7,x,.85,z,STEEL,0,10);
  for(const y of[.25,.75,1.25,1.68])k.rb(.9,.03,.4,.015,0,y,0,OAK,0,0,WOOD);
  for(let i=0;i<5;i++)towel(k,-.32+i*.16,.82,0,[CREAM,AQUA,BLUSH,CREAM,SAGE][i]);
  for(let i=0;i<4;i++)towel(k,-.24+i*.16,1.32,0,[OCHRE,CREAM,AQUA,CLAY][i]);
  k.rb(.36,.22,.3,.04,-.2,.38,0,OAT,0,0,CLOTH);
  k.fine(()=>{for(let i=0;i<3;i++)k.rb(.34,.05,.28,.02,.22,.29+i*.055,0,[CLAY,CREAM,NAVY][i],0,0,CLOTH);for(let i=0;i<9;i++)leaf(k,.25,1.72,0,.24+hash(i,2)*.1,.05,i*2.4,.7,.3,i%2?SAGE:PINE,4)})
}};

/* ---------- canteen ---------- */
ITEMS.ltable={n:'Long table',w:2.4,d:1.75,h:.95,act:'Sit',seat:[0,.5,.64,PI],eat:1,
  uses:[-.78,0,.78].flatMap(x=>[[x,0,.62,PI,'sit',.54],[x,0,-.62,0,'sit',.54]]),mk(k){
  k.rb(2.36,.06,.78,.04,0,.74,0,OAK,0,0,WOOD);
  for(const s of[-1,1]){
    k.st([s*.9,.72,-.24],[s*.9,.02,.3],.04,WALNUT,10);
    k.st([s*.9,.72,.24],[s*.9,.02,-.3],.04,WALNUT,10);
    k.rb(2.3,.05,.3,.03,0,.47,s*.64,OAK,0,0,WOOD);
    for(const x of[-.95,.95])k.rb(.05,.45,.26,.02,x,.225,s*.64,WALNUT,0,0,WOOD)
  }
  k.bx(1.8,.04,.05,0,.36,0,WALNUT,0,0,0,0,WOOD);
  k.rb(2.2,.008,.24,.004,0,.774,0,CLAY,0,0,CLOTH);
  k.fine(()=>{
    for(const x of[-.78,0,.78])for(const s of[-1,1]){plate(k,x,.772,s*.23,s>0?CREAM:AQUA);mug(k,x+.2,.772,s*.2,[NAVY,CLAY,PINE][(x+1.6|0)%3]);k.bx(.012,.006,.16,x-.17,.775,s*.23,STEEL,0,0,0,0,METAL)}
    k.la([[0,0],[.08,0],[.09,.01],[.17,.08],[.165,.085],[.08,.02],[0,.02]],.36,.775,0,WHITE,0,28,GLOSS);
    for(let i=0;i<6;i++)k.sp(.042,.36+S(i*2.4)*.07,.835+(i>4?.05:0),C(i*2.4)*.07,[CLAY,OCHRE,'#8fc24c'][i%3],0,1,1,1,14);
    k.la([[0,0],[.05,0],[.06,.06],[.04,.15],[.05,.18],[0,.18]],-.38,.775,0,AQUA,0,20,GLOSS);
    for(let i=0;i<5;i++)k.pipe([[-.38,.93,0],[-.38+S(i*1.3)*.05,1.02,C(i*1.3)*.05],[-.38+S(i*1.3)*.1,1.08+hash(i,1)*.05,C(i*1.3)*.1]],.004,PINE)
  })
}};

/* ---------- bar ---------- */
ITEMS.barc={n:'Bar',w:3,d:1.75,h:2.2,act:'Sit',seat:[0,.75,.64,PI],
  uses:[-.95,0,.95].map(x=>[x,0,.62,PI,'sit',.82]),does:'bar',mk(k){
  // the shelf at the back, lit from below, with a round window in the middle
  k.rb(3,.9,.34,.03,0,.45,-.69,WALNUT,0,0,WOOD);
  k.rb(3,.05,.38,.02,0,.92,-.68,OAK,0,0,WOOD);
  k.bx(2.96,1.24,.04,0,1.56,-.84,NAVY);
  for(const y of[1.24,1.6,1.96]){k.rb(2.9,.035,.22,.015,0,y,-.73,OAK,0,0,WOOD);k.bx(2.8,.012,.02,0,y-.026,-.63,GLOW,1)}
  const cs=['#7fbf6a',CLAY,OCHRE,'#5aa7b5',BLUSH,PINE,'#a76a9b'];
  k.fine(()=>{for(let r=0;r<3;r++)for(let i=0;i<17;i++){if(hash(i,r)>.86)continue;bottle(k,-1.35+i*.168,[.945,1.26,1.62][r],-.73,cs[(i*3+r)%7],.2+hash(i,r+4)*.09)}});
  k.rb(3.04,.2,.06,.03,0,2.12,-.8,OAK,0,0,WOOD);
  // the counter, with a brass rail for your feet
  k.rb(2.9,1,.42,.04,0,.5,.12,PINE);
  k.rb(3,.06,.56,.05,0,1.05,.14,WALNUT,0,0,GLOSS);
  k.pipe([[-1.4,.2,.42],[1.4,.2,.42]],.02,BRASS);
  k.fine(()=>{
    for(let i=0;i<7;i++)k.rb(.34,.72,.02,.02,-1.2+i*.4,.52,.335,SAGE);
    for(const s of[-1,1])k.cy(.012,.012,.1,s*1.3,.2,.37,BRASS,0,10,PI/2);
    // taps, glasses and a shell of snacks
    k.rb(.34,.05,.14,.02,.95,1.1,.05,BRASS,0,0,METAL);
    for(let i=0;i<3;i++){k.cy(.014,.014,.26,.84+i*.11,1.24,.05,BRASS,0,12);k.rb(.03,.13,.03,.01,.84+i*.11,1.42,.05,[CLAY,PINE,OCHRE][i])}
    for(let i=0;i<4;i++){k.gl(new T.CylinderGeometry(.036,.03,.13,16,1,true),k.m(-1.25+i*.1,1.15,.02));k.cy(.029,.027,.07,-1.25+i*.1,1.12,.02,cs[i*2],.1,16)}
    k.la([[0,0],[.06,0],[.12,.045],[.115,.05],[.05,.012],[0,.012]],.25,1.08,.2,BLUSH,0,24,GLOSS);
    greens(k,.25,1.1,.2,1)
  });
  for(const x of[-.95,0,.95])stool(k,x,.64,.77,CLAY)
}};
ITEMS.juke={n:'Jukebox',w:.85,d:.6,h:1.55,mk(k){
  k.rb(.82,.95,.55,.05,0,.5,0,WALNUT,0,0,WOOD);
  const arch=(w,h,d)=>{const s=new T.Shape;s.moveTo(-w,0);s.lineTo(w,0);s.lineTo(w,h);s.absarc(0,h,w,0,PI);s.closePath();return new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false,curveSegments:22})};
  k.add(arch(.4,.17,.46),WALNUT,0,k.m(0,.95,-.24),WOOD);
  k.add(arch(.31,.15,.02),'#fff0cf',.55,k.m(0,.97,.222));
  for(const[r,c]of[[.385,CLAY],[.35,OCHRE]]){k.to(r,.017,0,1.12,.25,c,1,0,0,PI,30);for(const s of[-1,1])k.st([s*r,.18,.27],[s*r,1.12,.25],.017,c,8,1)}
  k.fine(()=>{
    for(let i=0;i<6;i++)k.cy(.09,.09,.008,-.17+i*.07,1.14,.246,INK,0,22,PI/2,0,0);
    for(let i=0;i<6;i++)k.cy(.03,.03,.01,-.17+i*.07,1.14,.248,cs2[i],0,14,PI/2);
    for(let i=0;i<9;i++)k.bx(.5-i%2*.05,.012,.01,0,.25+i*.05,.28,BRASS,0,0,0,0,METAL);
    for(let i=0;i<8;i++)k.rb(.05,.03,.02,.008,-.21+i*.06,.86,.285,i%2?CREAM:CLAY,0,.1)
  })
}};
const cs2=[CLAY,OCHRE,SAGE,AQUA,BLUSH,CREAM];

/* ---------- gym ---------- */
ITEMS.tread={n:'Treadmill',w:.85,d:1.75,h:1.45,uses:[[0,.19,.12,PI,'run']],does:'gym',mk(k){
  k.rb(.84,.16,1.7,.06,0,.09,.02,INK);
  k.rb(.56,.02,1.5,.01,0,.18,.08,'#3a474d',0,0,RUBBER);
  for(const s of[-1,1]){k.rb(.1,.03,1.55,.015,s*.34,.185,.06,STEEL,0,0,METAL);k.st([s*.36,.17,-.62],[s*.36,1.2,-.74],.028,STEEL,12);k.pipe([[s*.36,1.02,-.72],[s*.36,1.04,-.4],[s*.36,1.0,-.2]],.02,INK)}
  k.rb(.8,.3,.07,.04,0,1.26,-.76,INK);
  k.bx(.5,.18,.01,0,1.28,-.722,'#103a44',.1);
  k.fine(()=>{
    for(let i=0;i<14;i++)k.bx(.022,.02+.1*hash(i,6),.006,-.21+i*.032,1.225+.05*hash(i,6),-.716,'#5ff0dc',1);
    k.rb(.1,.04,.02,.01,.33,1.24,-.72,CLAY);
    k.cy(.035,.035,.18,-.32,1.26,-.68,AQUA,.02,16);
    k.bx(.02,.02,1.4,0,.193,.08,'#55646b')
  })
}};
ITEMS.dumb={n:'Dumbbell rack',w:1.3,d:.5,h:1,uses:[[0,0,.7,PI,'curl']],does:'gym',mk(k){
  for(const s of[-1,1]){k.st([s*.6,0,.2],[s*.6,.95,-.18],.03,INK,10);k.st([s*.6,0,-.2],[s*.6,.95,-.18],.03,INK,10)}
  [[.34,.1],[.74,-.06]].forEach(([y,z],r)=>{
    k.rb(1.2,.03,.26,.01,0,y,z,STEEL,0,0,METAL);
    for(let i=0;i<4;i++){const x=-.44+i*.29,q=.05+i*.008+r*.004;for(const s of[-1,1])k.cy(q,q,.07,x,y+.02+q,z+s*.075,[CLAY,OCHRE,PINE,NAVY][i],0,8,PI/2);k.cy(.014,.014,.16,x,y+.02+q,z,STEEL,0,10,PI/2)}
  })
}};
ITEMS.pbag={n:'Punching bag',w:1,d:1,h:2.35,uses:[[0,0,.62,PI,'punch']],does:'gym',mk(k){
  k.rb(1,.05,.5,.03,0,.03,-.24,INK);
  k.pipe([[0,.05,-.44],[0,2.2,-.44],[0,2.3,-.36],[0,2.3,-.02]],.035,INK);
  k.st([0,2.28,-.02],[0,2.02,-.02],.012,STEEL,8);
  k.la([[0,0],[.13,.01],[.17,.06],[.175,.5],[.175,1.1],[.16,1.16],[0,1.18]],0,.85,-.02,CLAY,0,28,CLOTH);
  k.fine(()=>{for(const y of[1.02,1.86])k.to(.176,.012,0,y,-.02,CREAM,0,PI/2,0,TAU,26);for(let i=0;i<4;i++)k.st([S(i*PI/2)*.12,2.02,-.02+C(i*PI/2)*.12],[0,2.16,-.02],.006,STEEL,6)})
}};

/* ---------- movie theater ---------- */
const SCREEN={w:2.86,h:1.609,y:1.52,z:.03};
ITEMS.cscreen={n:'Movie screen',w:3.4,d:.6,h:2.8,mk(k){
  // a little stage with footlights, the screen, and velvet curtains tied back at the sides
  k.rb(3.36,.3,.58,.04,0,.15,0,WALNUT,0,0,WOOD);
  k.rb(3.4,.04,.6,.015,0,.32,0,OAK,0,0,WOOD);
  k.rb(3.1,1.95,.06,.02,0,1.52,-.03,INK);
  k.rb(3.4,.3,.44,.05,0,2.62,-.04,VELVET,0,0,CLOTH);
  k.bx(3.36,.035,.03,0,2.46,.2,BRASS,0,0,0,0,METAL);
  for(const s of[-1,1]){
    for(let i=0;i<4;i++)k.la([[.05,0],[.062,.3],[.036,.95],[.05,1.3],[.066,2.1],[0,2.1]],s*(1.65-i*.055),.34,.1+(i%2)*.07,i%2?VELVET:'#8f2f38',0,14,CLOTH);
    k.to(.13,.018,s*1.57,1.3,.13,BRASS,0,PI/2,0,TAU,20)
  }
  k.fine(()=>{
    for(let i=0;i<11;i++)k.la([[0,0],[.05,0],[.055,.03],[.03,.05],[0,.05]],-1.45+i*.29,.34,.24,i%2?GLOW:'#ffc98a',.9,12);
    for(let i=0;i<24;i++)k.cy(.011,.011,.05,-1.61+i*.14,2.44,.2,BRASS,0,6);
    k.sp(.09,0,2.64,.19,BRASS,0,1.5,.8,.3,16);
    k.bx(2.9,.05,.02,0,.17,.29,BRASS,0,0,0,0,METAL)
  })
}};
ITEMS.cseats={n:'Theater seats',w:2.64,d:.95,h:1.1,act:'Sit',seat:[.32,.44,.06,0],
  uses:[-.96,-.32,.32,.96].map(x=>[x,0,.08,0,'sit',.54]),does:'film',mk(k){
  k.rb(2.6,.05,.8,.02,0,.03,-.04,INK);
  for(let i=0;i<4;i++){
    const x=-.96+i*.64;
    soft(k,.52,.15,.52,x,.41,.06,VELVET,{r:.06,puff:.025});
    soft(k,.53,.62,.15,x,.78,-.27,VELVET,{r:.065,puff:.02,rx:-.14,belly:.2});
    k.rb(.5,.1,.44,.03,x,.3,.04,WALNUT,0,0,WOOD);
    k.rb(.5,.66,.05,.02,x,.74,-.37,WALNUT,0,0,WOOD)
  }
  for(let i=0;i<5;i++){
    const x=-1.28+i*.64;
    k.rb(.07,.56,.5,.025,x,.31,-.02,INK);
    k.rb(.095,.045,.54,.02,x,.61,.02,OAK,0,0,WOOD)
  }
  k.fine(()=>{
    for(const[x,c]of[[-.64,CLAY],[.64,NAVY]]){
      // popcorn on the armrest
      k.la([[0,0],[.042,0],[.058,.13],[.052,.13],[0,.11]],x,.63,.18,CREAM,0,16);
      for(let j=0;j<6;j++)k.bx(.012,.11,.004,x+S(j)*.05,.695,.18+C(j)*.05,c,0,j);
      for(let j=0;j<11;j++)k.sp(.017,x+S(j*2.4)*.034*(j%3)/2,.765+hash(j,1)*.015,.18+C(j*2.4)*.034*(j%3)/2,j%3?'#fff2c4':'#ffdf8a',0,1,1,1,7)
    }
    for(let i=0;i<4;i++)k.cy(.026,.026,.008,-.96+i*.64,.98,-.415,BRASS,0,14,PI/2)
  })
}};
ITEMS.popc={n:'Popcorn cart',w:1.05,d:.65,h:2,mk(k){
  k.rb(.9,.52,.52,.04,0,.6,0,VELVET);
  k.rb(.96,.05,.58,.02,0,.88,0,OAK,0,0,WOOD);
  for(const s of[-1,1])k.at(0,0,s*.29,0,()=>{
    k.to(.24,.02,.2,.25,0,BRASS,0,0,0,TAU,28);
    k.cy(.035,.035,.05,.2,.25,0,INK,0,14,PI/2);
    k.fine(()=>{for(let i=0;i<4;i++)k.st([.2+S(i*PI/4)*.23,.25+C(i*PI/4)*.23,0],[.2-S(i*PI/4)*.23,.25-C(i*PI/4)*.23,0],.009,BRASS,6)})
  });
  for(const z of[-.2,.2])k.cy(.025,.03,.36,-.34,.18,z,INK,0,10);
  k.pipe([[-.45,.74,-.18],[-.5,.92,-.18],[-.5,.92,.18],[-.45,.74,.18]],.016,BRASS);
  // the glass box, full to the middle
  for(const x of[-.38,.38])for(const z of[-.21,.21])k.cy(.014,.014,.62,x,1.21,z,BRASS,0,8);
  k.gl(new T.BoxGeometry(.76,.6,.42),k.m(0,1.21,0));
  k.rb(.72,.22,.38,.06,0,1.01,0,'#ffe9a8');
  k.cy(.11,.09,.13,.08,1.42,0,STEEL,0,20);
  k.bx(.6,.02,.05,0,1.5,-.12,GLOW,1);
  k.fine(()=>{for(let i=0;i<70;i++)k.sp(.024,(hash(i,1)-.5)*.64,1.11+hash(i,2)*.05,(hash(i,3)-.5)*.32,i%3?'#fff4cf':'#ffdf8a',0,1,.9,1,6)});
  k.cy(.012,.012,.12,.08,1.52,0,STEEL,0,8);
  awning(k,.96,.62,1.72,.16,VELVET,CREAM,8);
  k.fine(()=>k.sign('POPCORN',.7,0,.62,.275,0,'#fff0cf','#8f2f38'))
}};
ITEMS.cposter={n:'Film poster',w:.95,d:.36,h:1.95,mk(k){
  k.rb(.9,.06,.34,.02,0,.03,0,INK);
  for(const s of[-1,1])k.cy(.022,.022,1.86,s*.42,.95,0,BRASS,0,12);
  k.rb(.8,1.5,.07,.02,0,1.1,0,INK);
  k.rb(.7,1.38,.02,.01,0,1.1,.035,'#123247',0,.1);
  // the lonely lantern himself
  k.fine(()=>{
    k.sp(.2,-.04,.95,.05,'#5d7f93',.1,1.15,.9,.12,22);
    k.sp(.055,.06,1.02,.07,CREAM,.3,1,1,.3,14);
    k.sp(.025,.075,1.02,.085,INK,0,1,1,.3,10);
    for(let i=0;i<5;i++)k.sp(.018,.0+i*.036,.87+S(i)*.008,.072,WHITE,.25,.6,1.5,.4,6);
    k.sp(.09,-.29,.96,.05,'#3f6175',.1,.8,1.1,.12,12);
    k.pipe([[-.02,1.12,.05],[.04,1.34,.05],[.16,1.4,.05],[.2,1.32,.05]],.009,'#5d7f93');
    k.sp(.05,.2,1.28,.055,'#ffd76a',1,1,1,.4,14);
    k.sp(.1,.2,1.28,.048,'#5b6a55',.35,1,1,.08,18);
    k.sign('THE LONELY LANTERN',.62,0,1.64,.052,0,'#ffd76a','#123247');
    k.sign('NOW SHOWING',.4,0,.53,.052,0,CREAM,'#123247')
  });
  for(let i=0;i<5;i++)k.sp(.022,-.34+i*.17,1.89,.04,GLOW,1,1,1,1,10)
}};

/* ---------- pool ---------- */
const POOL={w:5.6,d:4,y:.78,t:.3}; // the water's height, and how thick the rim is
ITEMS.pool={n:'Swimming pool',w:5.6,d:4,h:1.05,act:'Sit',seat:[-2.12,.42,0,PI/2],big:1,
  uses:[...[0,1,2].map(i=>[S(i*TAU/3)*1.15,0,C(i*TAU/3)*.8,PI/2+i*TAU/3,'crawl',.7]),...[-1,1].flatMap(s=>[-.85,.85].map(z=>[s*2.2,0,z,-s*PI/2,'soak',.42]))],does:'pool',mk(k){
  const{w,d,t}=POOL;
  // wooden slats outside, a pale stone rim, and tiles inside
  for(const s of[-1,1]){
    k.bx(w,.84,t,0,.42,s*(d/2-t/2),AQUA,0,0,0,0,TILE);
    k.bx(t,.84,d-t*2,s*(w/2-t/2),.42,0,AQUA,0,0,0,0,TILE);
    k.rb(w,.08,t+.06,.035,0,.88,s*(d/2-t/2-.02),STONE);
    k.rb(t+.06,.08,d-t*2+.02,.035,s*(w/2-t/2-.02),.88,0,STONE);
    // the benches under the water
    k.rb(.5,.34,d-t*2,.03,s*(w/2-t-.25),.17,0,'#a9dad6')
  }
  k.bx(w-t*2,.05,d-t*2,0,.03,0,'#7cc5c8',0,0,0,0,TILE);
  for(const s of[-1,1])k.bx(w-t*2,.03,.02,0,.7,s*(d/2-t-.008),GLOW,.9);
  for(let i=0;i<Math.round(w/.2);i++)for(const s of[-1,1])k.bx(.17,.8,.03,-w/2+.1+i*.2,.42,s*(d/2+.005),i%3?OAK:BIRCH,0,0,0,0,WOOD);
  for(let i=0;i<Math.round(d/.2);i++)for(const s of[-1,1])k.bx(.03,.8,.17,s*(w/2+.005),.42,-d/2+.1+i*.2,i%3?OAK:BIRCH,0,0,0,0,WOOD);
  // two ladders over the rim
  for(const s of[-1,1])k.at(s*1.25,0,s*(d/2-.12),s>0?0:PI,()=>{
    for(const x of[-.24,.24])k.pipe([[x,.1,.2],[x,.98,.2],[x,1.12,.08],[x,1.12,-.16],[x,.98,-.28],[x,.2,-.28]],.02,STEEL);
    for(const y of[.32,.62]){k.rb(.46,.03,.09,.01,0,y,.2,OAK,0,0,WOOD);k.rb(.46,.03,.09,.01,0,y,-.28,WHITE)}
  });
  k.fine(()=>{
    // lane lines on the floor, a ring to float in, a ball
    for(const z of[-.8,0,.8])k.bx(2.8,.006,.07,0,.06,z,'#3f8d9c');
    for(let i=0;i<12;i++){const a=i/12*TAU;k.add(new T.TorusGeometry(.27,.085,10,6,TAU/12),i%3?CREAM:CLAY,0,k.m(.1,POOL.y+.03,1.42,PI/2,0,a),GLOSS)}
    for(let i=0;i<6;i++)k.add(new T.SphereGeometry(.15,6,14,i/6*TAU,TAU/6),i%2?WHITE:[CLAY,OCHRE,NAVY][i/2|0],0,k.m(-1.3,POOL.y+.08,-1.4,.4,0,.3),GLOSS);
    towel(k,1.7,.975,d/2-.17,BLUSH);
    towel(k,1.98,.975,d/2-.17,OCHRE)
  })
}};
ITEMS.lounge={n:'Pool lounger',w:.75,d:1.75,h:.95,act:'Sit',seat:[0,.32,-.1,0],mk(k){
  for(const s of[-1,1]){k.rb(.05,.05,1.2,.015,s*.33,.28,.25,OAK,0,0,WOOD);for(const z of[-.28,.78])k.rb(.05,.28,.05,.012,s*.33,.14,z,OAK,0,0,WOOD);k.st([s*.33,.28,-.32],[s*.33,.86,-.78],.024,OAK,8);k.st([s*.33,.02,-.72],[s*.33,.6,-.58],.02,OAK,8)}
  soft(k,.62,.09,1.16,0,.34,.24,CREAM,{r:.04,puff:.015});
  soft(k,.62,.09,.76,0,.6,-.56,CREAM,{r:.04,puff:.015,rx:.9});
  soft(k,.4,.1,.2,0,.84,-.66,CLAY,{r:.045,rx:.9});
  k.fine(()=>{for(let i=0;i<4;i++)k.bx(.625,.004,.08,0,.394,-.14+i*.26,AQUA,0,0,0,0,CLOTH);towel(k,0,.45,.72,AQUA)})
}};

/* ---------- shops: three little market stalls ---------- */
function awning(k,w,d,y,drop,a,b,n){
  for(let i=0;i<n;i++){
    const x=-w/2+(i+.5)*w/n,c=i%2?b:a;
    k.bx(w/n+.002,.025,d*1.04,x,y+drop/2,0,c,0,0,Math.atan2(drop,d),0,CLOTH);
    k.cy(w/n/2,w/n/2,.02,x,y-.03,d/2,c,0,14,PI/2);
    k.bx(w/n+.002,.06,.02,x,y,d/2,c,0,0,0,0,CLOTH)
  }
}
const BUY=[-.6,.6].map(x=>[x,0,.98,PI,'shop']);
function stall(k,a,b,name){
  k.rb(2.5,.78,.6,.03,0,.41,.2,OAK,0,0,WOOD);
  k.rb(2.6,.05,.72,.02,0,.83,.2,BIRCH,0,0,WOOD);
  for(const x of[-1.24,1.24]){k.rb(.06,2.12,.06,.015,x,1.06,-.56,WALNUT,0,0,WOOD);k.rb(.06,1.95,.06,.015,x,.98,.5,WALNUT,0,0,WOOD)}
  awning(k,2.6,1.2,2.03,.26,a,b,10);
  k.bx(2.4,.02,.03,0,1.98,.4,GLOW,1);
  k.fine(()=>{for(let i=0;i<6;i++)k.bx(.36,.62,.012,-1.0+i*.4,.42,.503,i%2?a:b);k.sign(name,1.3,0,.6,.515,0,'#fff0cf','#2d485c')})
}
const shirt=(k,x,y,z,c,ry=0)=>k.at(x,y,z,ry,()=>{
  k.pipe([[-.16,-.03,0],[0,.03,0],[0,.09,0],[.03,.12,0]],.006,STEEL);
  k.pipe([[.16,-.03,0],[0,.03,0]],.006,STEEL);
  soft(k,.36,.5,.07,0,-.3,0,c,{r:.03,puff:.004,n:2});
  for(const s of[-1,1])k.rb(.12,.26,.06,.025,s*.215,-.16,0,c,0,0,CLOTH);
  k.fine(()=>{k.bx(.1,.012,.074,0,-.055,0,CREAM);k.sp(.035,.07,-.2,.038,CREAM,0,1,1,.2,10)})
});
ITEMS.shclo={n:'Clothes stall',w:2.6,d:1.35,h:2.35,uses:BUY,does:'shop',mk(k){
  stall(k,CLAY,CREAM,'CLOTHES');
  k.st([-1.24,1.78,-.4],[1.24,1.78,-.4],.018,BRASS,10);
  for(let i=0;i<9;i++)shirt(k,-1.0+i*.25,1.68,-.4,[NAVY,OCHRE,SAGE,CLAY,CREAM,PINE,BLUSH,AQUA,OCHRE][i],PI/2-.35+hash(i,4)*.3);
  k.fine(()=>{
    for(let j=0;j<3;j++)for(let i=0;i<4-j%2;i++)k.rb(.3,.045,.24,.018,-.95+j*.38,.88+i*.048,.16,[OCHRE,NAVY,CREAM,SAGE,CLAY,BLUSH][(i+j*2)%6],0,0,CLOTH);
    // hats, and a pair of flippers nobody asked for
    for(const[x,c]of[[.3,OAT],[.66,NAVY],[1.0,CLAY]]){k.la([[0,.13],[.07,.125],[.095,.08],[.1,.02],[.17,.008],[.165,0],[0,0]],x,.86,.2,c,0,24,CLOTH);k.to(.1,.009,x,.89,.2,CREAM,0,PI/2,0,TAU,20)}
    for(const s of[-1,1])k.rb(.12,.02,.34,.02,.48+s*.08,.87,.42,'#ffb52e',.1,0,RUBBER)
  })
}};
ITEMS.shgift={n:'Book and toy stall',w:2.6,d:1.35,h:2.35,uses:BUY,does:'shop',mk(k){
  stall(k,PINE,CREAM,'BOOKS AND TOYS');
  for(const y of[1.02,1.4,1.76])k.rb(2.4,.03,.24,.012,0,y,-.44,OAK,0,0,WOOD);
  k.bx(2.4,1.1,.02,0,1.35,-.56,NAVY);
  k.fine(()=>{
    const cs=[CLAY,OCHRE,SAGE,CREAM,PINE,BLUSH,OAT];
    for(let r=0;r<2;r++){let x=-1.15;for(let i=0;x<(r?.1:1.1);i++){const w=.025+hash(i,r)*.03,h=.2+hash(r+3,i)*.1;k.bx(w*.92,h,.16,x+w/2,[1.035,1.415][r]+h/2,-.44,cs[(i*5+r)%7]);x+=w}}
    // little submarines, a globe and a whale
    for(let i=0;i<3;i++){const x=.35+i*.3,c=['#ffb52e',CLAY,AQUA][i];k.sp(.085,x,1.52,-.42,c,.02,1.45,.9,.9,18,);k.cy(.03,.035,.06,x,1.62,-.42,c,0,12);k.sp(.032,x+.09,1.53,-.36,GLASS,.3,1,1,.5,10)}
    for(let i=0;i<4;i++){k.sp(.07,-1+i*.34,1.86,-.42,[NAVY,BLUSH,SAGE,OCHRE][i],0,1.3,.9,.9,16);k.sp(.05,-1.1+i*.34,1.9,-.42,[NAVY,BLUSH,SAGE,OCHRE][i],0,.5,1.2,1.2,10);k.sp(.012,-.93+i*.34,1.88,-.36,INK,0,1,1,1,6)}
    k.sp(.15,.8,1.98,-.42,'#4c9db3',0,1,1,1,24);k.to(.17,.009,.8,1.98,-.42,BRASS,0,0,.3,TAU,26);k.sp(.1,.84,2.01,-.34,SAGE,0,1,.8,.7,12);
    for(let i=0;i<4;i++)k.rb(.24,.035,.32,.006,-.95+i*.32,.875+(i%2)*.037,.2,cs[i],.1*i);
    for(let i=0;i<9;i++){const a=i%3,b=i/3|0;k.rb(.075,.075,.075,.012,.5+a*.09+b*.03,.895+b*.077,.2,[CLAY,OCHRE,AQUA,SAGE][i%4],.1*i)}
    k.la([[0,0],[.06,0],[.07,.03],[.03,.09],[0,.16]],1.0,.86,.2,VELVET,0,20,GLOSS)
  })
}};
ITEMS.shflo={n:'Flower stall',w:2.6,d:1.35,h:2.35,uses:BUY,does:'shop',mk(k){
  stall(k,OCHRE,CREAM,'FLOWERS');
  const flower=(x,y,z,h,c,i)=>{
    const a=i*2.4,q=.05+hash(i,2)*.06,X=x+S(a)*q,Z=z+C(a)*q;
    k.st([x,y,z],[X,y+h,Z],.005,PINE,5);
    for(let j=0;j<5;j++)k.sp(.026,X+S(j*TAU/5)*.03,y+h,Z+C(j*TAU/5)*.03,c,.04,1,.45,1,7);
    k.sp(.018,X,y+h+.01,Z,j2(c),.08,1,.7,1,7)
  },j2=c=>c==OCHRE?WALNUT:'#ffd76a',cs=[CLAY,BLUSH,'#e8c64a','#a76a9b',WHITE,'#e2667a'];
  k.rb(2.4,.03,.3,.012,0,1.28,-.42,OAK,0,0,WOOD);
  for(let i=0;i<5;i++)k.la([[0,0],[.075,0],[.1,.2],[.105,.21],[.09,.2],[0,.17]],-.96+i*.48,.86,.18,[STEEL,AQUA,STEEL,BLUSH,STEEL][i],0,20,METAL);
  for(let i=0;i<4;i++)k.la([[0,0],[.08,0],[.11,.16],[.12,.17],[.1,.16],[0,.14]],-.9+i*.6,1.295,-.42,CLAY,0,20,SATIN);
  k.fine(()=>{
    for(let i=0;i<5;i++){for(let j=0;j<7;j++)flower(-.96+i*.48,1.0,.18,.2+hash(j,i)*.12,cs[(i*2+(j%3?0:1))%6],j);for(let j=0;j<6;j++)leaf(k,-.96+i*.48,1.02,.18,.17,.045,j*1.05+i,.75,.3,j%2?SAGE:PINE,3)}
    for(let i=0;i<4;i++)for(let j=0;j<10;j++)leaf(k,-.9+i*.6,1.43,-.42,.2+hash(j,i)*.14,.05,j*2.4+i,.9,.45,j%3?'#5c9c4a':SAGE,4)
  })
}};

/* ---------- the rooms ---------- */
const H=PI/2;
Object.assign(PIECES,{
  dorm:{n:'Dorm',w:2,d:1,shell:'roomM',kit:[['bunks',0,-1.56,-H],['bunks',0,1.56,H],['nights',1.36,-1.86,0],['nights',-1.36,1.86,PI],['rug',0,0,0],
    ['armch',-4.0,-1.55,PI/4],['plantp',4.15,-1.7,0],['lampf',-4.3,1.8,0],['nights',4.3,1.86,PI]]},
  bath:{n:'Bathroom',w:1,d:1,shell:'roomS',kit:[['shower',-1.56,-1.56,0],['wc',1.6,-1.47,0],['basin',-1.5,1.84,PI],['towels',1.6,1.88,PI]]},
  canteen:{n:'Canteen',w:2,d:1,shell:'roomM',kit:[['kitchen',0,-1.7,0],['ltable',0,1.2,0],['kfrid',-4.15,-1.75,0],['plantp',4.15,-1.7,0],['monst',-4.1,1.6,0],['snake',4.2,1.7,0]]},
  bar:{n:'Bar',w:2,d:1,shell:'roomM',kit:[['barc',0,-1.22,0],['sofa',0,1.6,PI],['juke',-4.05,-1.78,0],['armch',4.0,-1.55,-PI/4],['lampf',-4.3,1.8,0],['palm',4.1,1.6,0]]},
  gym:{n:'Gym',w:2,d:1,shell:'roomM',kit:[['tread',-.75,-1.22,0],['tread',.75,-1.22,0],['dumb',-.8,1.85,PI],['pbag',.95,1.6,PI],['towels',-4.1,-1.88,0],['snake',4.2,-1.7,0],['fern',-4.2,1.7,0]]},
  cinema:{n:'Movie theater',w:2,d:2,shell:'roomL',dark:1,kit:[['cscreen',0,-4.12,0],['cseats',0,-1.35,PI],['cseats',0,.2,PI],['cseats',0,1.75,PI],['sofa',0,3.95,PI],
    ['popc',4.05,0,-H],['cposter',-4.2,0,H],['palm',-4.1,-4.1,0],['snake',4.15,-4.15,0],['lampf',4.2,4.2,0],['lampf',-4.2,4.2,0]]},
  swim:{n:'Swimming pool room',w:2,d:2,shell:'roomL',kit:[['pool',0,0,0],['lounge',-.75,3.5,PI],['lounge',.75,3.5,PI],['towels',-.85,-4.2,0],['monst',.8,-4,0],
    ['palm',-4.1,4.1,0],['palm',4.1,-4.1,0],['fern',-4.1,-4.1,0],['snake',4.15,4.15,0]]},
  shops:{n:'Shops',w:2,d:2,shell:'roomL',kit:[['shclo',0,-3.75,0],['shgift',-3.75,0,H],['shflo',3.75,0,-H],['sofa',0,3.95,PI],['rug2',0,0,0],['palm',0,0,0],
    ['palm',-4.1,4.1,0],['monst',4.05,4.05,0],['lampf',-4.2,-4.2,0],['lampf',4.2,-4.2,0]]}
});
const COST={shower:[2,2,2],wc:[1,2,1],basin:[1,2,1],towels:[1,1,0],ltable:[3,1,0],barc:[4,3,1],juke:[2,1,3],tread:[4,1,2],dumb:[3,0,0],pbag:[2,1,0],cscreen:[4,3,4],cseats:[3,2,0],popc:[2,1,1],cposter:[1,1,0],pool:[8,10,3],lounge:[1,1,0],shclo:[4,2,0],shgift:[4,2,1],shflo:[3,3,0]};
const TABS={
  town:['Whole rooms','dorm','bath','canteen','bar','gym','cinema','swim','shops'],
  wash:['Bathroom','shower','wc','basin','towels'],
  fun:['Food, fun and shops',...Object.keys(COST).filter(k=>!['shower','wc','basin','towels'].includes(k))]
};
// what the floor is made of: [colour, surface]
const FLOOR={bath:['#b9cfcd',TILE],gym:['#5d6b70',RUBBER],canteen:['#d8c9ae',WOOD],bar:['#8a5f42',WOOD],cinema:['#5a3238',CLOTH],swim:['#d9d2c0',TILE],shops:['#c9a87c',WOOD]};
return{COST,TABS,FLOOR,SCREEN,POOL}
})();
