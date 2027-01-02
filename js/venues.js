/* Rooms made for the people who live with you, and the furniture only they come with. One global: VENUES.
   PIECES.dorm, bath, canteen, bar, gym, cinema, swim and shops are ordinary rooms (`shell` says which size) that come furnished: `kit` lists what stands where, as
   [item, x, z, turn] from the middle of the room. The places where a door can go stay free: |offset| under 0.8 from the middle of each wall square.
   `uses` on an item are the places people use it: [x, height, z, turn, pose, hips]. hips is how high they sit. Backs are at -z, fronts at +z.
   What people do with them is in js/game/town.js. */
const VENUES=(()=>{
const T=THREE,PI=Math.PI,TAU=PI*2,S=Math.sin,C=Math.cos,{hash}=MODELS,{ITEMS,PIECES,leaf}=ROOMS,{soft,cloth,board,tube,facet,slabOf,kernel,tub,canopy,trim}=FURNITURE;
const OAK='#c0925f',WALNUT='#75503a',BIRCH='#dcc39c',CREAM='#efe7d8',OAT='#d6c6ab',CLAY='#c65f3f',OCHRE='#dba441',SAGE='#7d9a83',PINE='#446b5c',NAVY='#2d485c',BLUSH='#dda491',INK='#2a363c',BRASS='#d0a556',STEEL='#a9b6ba',WHITE='#f1f0ea',GLOW='#ffdfa8',AQUA='#8fc7c4',GLASS='#cfe8ea',VELVET='#a63a42',STONE='#c4bba8';
const WOOD=29,CLOTH=17,SATIN=0,METAL=2,GLOSS=21,RUBBER=18,TILE=15;
const mug=(k,x,y,z,c)=>{k.la([[0,.003],[.03,.003],[.036,.02],[.037,.088],[.032,.088],[.031,.07],[0,.07]],x,y,z,c,0,16,SATIN);k.to(.024,.006,x+.045,y+.046,z,c,0,0,0,TAU,10)};
const plate=(k,x,y,z,c)=>k.la([[0,0],[.09,.002],[.125,.018],[.12,.021],[.085,.009],[0,.008]],x,y,z,c,0,26,SATIN);
const greens=(k,x,y,z,sd)=>{for(let i=0;i<7;i++)k.sp(.02,x+S(i*2.4)*.045*(i%3)/2,y+.014,z+C(i*2.4)*.045*(i%3)/2,[SAGE,'#8fc24c','#d9402f'][(i+sd)%3],0,1.2,.7,1,9)};
const towel=(k,x,y,z,c)=>{k.cy(.055,.055,.34,x,y,z,c,0,16,PI/2,0,0);k.fine(()=>k.cy(.056,.056,.03,x,y,z+.1,CREAM,0,16,PI/2))};
const bottle=(k,x,y,z,c,h=.27)=>{
  k.la([[0,0],[.034,0],[.037,.01],[.037,h*.55],[.013,h*.75],[.013,h*.95],[.016,h*.96],[.016,h],[0,h]],x,y,z,c,.05,14,GLOSS);
  k.cy(.0392,.0392,h*.22,x,y+h*.28,z,CREAM,0,14)
};
// a filled glass: a wine glass, or a tumbler. Clear glass alone nearly vanishes when you look straight at it,
// so the base, the stem and the rim are solid, and the drink reaches the wall
const drink=(k,x,y,z,c,wine)=>{
  const wall=wine?[[.004,.082],[.026,.092],[.04,.115],[.043,.14],[.038,.172],[.033,.192]]:[[.029,.012],[.036,.13]],
    fill=wine?[[0,.084],[.025,.0935],[.0385,.1155],[.0412,.138],[0,.138]]:[[0,.013],[.0282,.013],[.0326,.092],[0,.092]],
    [rim,top]=wall[wall.length-1];
  if(wine)k.la([[0,0],[.034,0],[.035,.003],[.012,.008],[.005,.018],[.004,.07],[.009,.086],[0,.086]],x,y,z,GLASS,.12,18,GLOSS);
  else k.la([[0,0],[.028,0],[.03,.003],[.03,.012],[0,.012]],x,y,z,GLASS,.12,18,GLOSS);
  k.la(fill,x,y,z,c,.06,18,GLOSS);
  k.gl(new T.LatheGeometry(wall.map(q=>new T.Vector2(q[0],q[1])),24),k.m(x,y,z));
  k.to(rim,.0014,x,y+top,z,GLASS,.25,PI/2,0,TAU,24)
};
const stool=(k,x,z,h,c)=>{
  k.la([[0,0],[.19,0],[.19,.015],[.05,.04],[.028,.07],[.028,h-.09],[.06,h-.06],[0,h-.06]],x,0,z,STEEL,0,24,METAL);
  k.to(.14,.012,x,h*.36,z,STEEL,0,PI/2,0,TAU,24);
  // three arms hold the ring to the post
  k.fine(()=>{for(let i=0;i<3;i++){const a=i*TAU/3+.5;k.st([x,h*.36,z],[x+S(a)*.138,h*.36,z+C(a)*.138],.008,STEEL,6)}});
  soft(k,.36,.08,.36,x,h-.04,z,c,{r:.036,puff:.02,n:3})
};
// a thin frame laid on a panel
const trimmed=(k,x,y,z,w,h,c,t=.012,kind=SATIN)=>trim(k,x,y,z,w,h,t,.008,c,kind);
// a weight plate on its side
const disc=(k,x,y,z,r,w,c)=>{k.cy(r,r,w,x,y,z,c,0,26,0,0,PI/2);k.cy(r*.3,r*.3,w+.008,x,y,z,STEEL,0,16,0,0,PI/2)};

/* ---------- bathroom ---------- */
ITEMS.shower={n:'Shower',w:1.05,d:1.05,h:2.25,uses:[[0,.09,.06,0,'wash']],does:'wash',mk(k){
  soft(k,1.05,.1,1.05,0,.05,0,WHITE,{r:.045,puff:0,n:2,kind:GLOSS});
  k.rb(.9,.01,.9,.05,0,.101,0,'#cfd8d6');
  // tiles, each a shade of its own, set in pale grout
  k.bx(1.03,2.1,.04,0,1.15,-.505,WHITE);
  k.bx(.04,2.1,1.01,-.505,1.15,0,WHITE);
  const shade=(i,j,s)=>['#7fbdb9','#8fc7c4','#a3d3cd','#86c2c4'][hash(i*3+s,j*5)*4|0];
  for(let j=0;j<9;j++)for(let i=0;i<5;i++){
    k.bx(.19,.221,.014,-.39+i*.2,.23+j*.23,-.483,shade(i,j,1),0,0,0,0,GLOSS);
    k.bx(.014,.221,.19,-.483,.23+j*.23,-.38+i*.2,shade(i,j,7),0,0,0,0,GLOSS)
  }
  // a teak mat to stand on
  k.fine(()=>{for(let i=0;i<8;i++)board(k,.66,.016,.06,.03,.12,-.27+i*.082,OAK,WOOD,.008);for(const x of[-.22,.28])k.bx(.04,.012,.62,x,.108,.02,WALNUT)});
  // glass on slim fittings
  k.gl(new T.BoxGeometry(.012,1.95,.98),k.m(.5,1.08,0));
  tube(k,[[.5,2.07,-.48],[.5,2.07,.5]],.012,STEEL);
  tube(k,[[.5,.1,.495],[.5,2.07,.495]],.014,STEEL);
  tube(k,[[.5,.9,.36],[.545,.92,.36],[.545,1.3,.36],[.5,1.32,.36]],.011,BRASS);
  // a rain head, and a hand shower on a hose
  tube(k,[[0,1.05,-.44],[0,2.08,-.44],[0,2.17,-.4],[0,2.19,-.3],[0,2.19,-.1]],.013,STEEL,{seg:26});
  k.la([[0,.05],[.018,.05],[.024,.02],[.14,.012],[.146,.006],[.14,0],[0,0]],0,2.12,-.08,STEEL,0,30,METAL);
  soft(k,.24,.06,.06,0,1.05,-.44,STEEL,{r:.028,puff:0,kind:METAL});
  k.fine(()=>{
    for(const s of[-1,1])k.la([[0,0],[.024,0],[.028,.012],[.026,.03],[0,.034]],s*.135,1.035,-.44,BRASS,0,14);
    tube(k,[[.05,1.03,-.42],[.12,.8,-.36],[.2,.72,-.36],[.24,.95,-.4],[.2,1.38,-.42]],.008,STEEL,{seg:34,n:7});
    k.st([.2,1.36,-.42],[.2,1.52,-.38],.013,STEEL,10);
    k.cy(.042,.03,.03,.2,1.54,-.36,STEEL,0,18,1.2);
    k.cy(.05,.05,.004,.2,.108,.36,STEEL,0,20);
    for(let i=0;i<20;i++){const a=i*2.4,q=.125*Math.sqrt(i/20);k.sp(.004,S(a)*q,2.119,-.08+C(a)*q,INK,0,1,.4,1,5)}
    // soap, bottles and a towel
    board(k,.34,.018,.11,-.27,1.25,-.42,WHITE,GLOSS,.02);
    for(const[x,h,c]of[[-.38,.15,CLAY],[-.3,.12,SAGE],[-.22,.16,OCHRE]]){
      k.la([[0,0],[.024,0],[.027,.006],[.027,h*.8],[.01,h*.92],[.01,h],[0,h]],x,1.26,-.42,c,0,14,GLOSS);
      k.cy(.013,.013,.02,x,1.27+h,-.42,INK,0,10);
      k.bx(.03,.006,.01,x+.01,1.283+h,-.42,INK)
    }
    soft(k,.07,.03,.05,-.14,1.275,-.41,BLUSH,{r:.014,puff:.004,n:2,kind:SATIN})
  })
}};
ITEMS.wc={n:'Toilet',w:1,d:1.25,h:2.05,uses:[[0,0,-.02,0,'stand']],does:'wc',mk(k){
  // a cubicle with its door shut: what happens inside is private
  for(const s of[-1,1]){
    board(k,.036,1.8,1.18,s*.478,1.06,-.01,SAGE,SATIN,.015);
    board(k,.15,1.8,.036,s*.405,1.06,.585,SAGE,SATIN,.015);
    k.fine(()=>{for(let i=0;i<5;i++)k.bx(.005,1.72,.012,s*.497,1.06,-.44+i*.22,'#64806c')})
  }
  // a back wall too, for one that stands free
  board(k,.93,1.8,.03,0,1.06,-.597,SAGE,SATIN,.012);
  board(k,.62,1.7,.036,0,1.05,.588,CREAM,SATIN,.02);
  // two sunk panels in the door, and slats at its foot
  for(const[y,h]of[[1.42,.74],[.74,.38]])trimmed(k,0,y,.606,.44,h,OAT);
  board(k,1,.055,.06,0,1.995,.585,OAK,WOOD,.015);
  for(const s of[-1,1])board(k,.05,.055,1.19,s*.478,1.995,-.01,OAK,WOOD,.015);
  for(const x of[-.45,.45])for(const z of[-.55,.57]){k.cy(.016,.016,.17,x,.085,z,STEEL,0,12);k.cy(.03,.034,.014,x,.007,z,STEEL,0,14)}
  k.fine(()=>{
    for(let i=0;i<5;i++)k.bx(.4,.022,.012,0,.31+i*.034,.608,OAT,0,0,.6);
    k.cy(.034,.034,.008,.24,1.0,.61,BRASS,0,18,PI/2);
    k.cy(.01,.01,.04,.24,1.0,.63,BRASS,0,10,PI/2);
    k.sp(.026,.24,1.0,.655,BRASS,0,1,1,.8,16);
    k.cy(.042,.042,.01,.24,1.12,.61,BRASS,0,22,PI/2);
    k.cy(.033,.033,.004,.24,1.12,.617,'#6fc46a',.2,20,PI/2);
    // a small brass fish on the door
    slabOf(k,[[-.11,0],[-.15,.045],[-.145,0],[-.15,-.045]],.012,.03,1.5,.616,BRASS,METAL);
    k.sp(.075,0,1.5,.612,BRASS,0,1.45,.72,.14,20);
    k.sp(.008,.065,1.512,.624,INK,0,1,1,.6,6);
    for(const y of[.45,1.05,1.65])k.cy(.01,.01,.08,-.318,y,.607,BRASS,0,10)
  });
  k.la([[0,0],[.13,0],[.14,.05],[.11,.2],[.18,.36],[.2,.4],[.13,.4],[.1,.3],[0,.24]],0,0,-.2,WHITE,0,26,GLOSS);
  k.to(.16,.025,0,.41,-.2,CREAM,0,PI/2,0,TAU,26);
  k.rb(.2,.36,.22,.03,0,.24,-.42,WHITE,0,0,GLOSS);
  soft(k,.42,.36,.17,0,.6,-.5,WHITE,{r:.04,puff:0,n:2,kind:GLOSS})
}};
function glass(k,w,h,r,x,y,z){
  const n=16,wide=v=>{const e=Math.max(0,r-Math.min(v,h-v));return w/2-.004-(r-Math.sqrt(Math.max(0,r*r-e*e)))},lo=new T.Color('#9cc3c9'),hi=new T.Color('#e2f4f3'),
    put=(p,c,d)=>{
      const g=new T.BufferGeometry;
      g.setAttribute('position',new T.Float32BufferAttribute(p,3));
      g.setIndex([0,1,2,0,2,3]);
      g.computeVertexNormals();
      k.add(g,'#'+c.getHexString(),.1,k.m(x,y-h/2,z+d),0)
    };
  for(let i=0;i<n;i++){
    const a=.004+(h-.008)*i/n,b=.004+(h-.008)*(i+1)/n,A=wide(a),B=wide(b),t=i/(n-1);
    put([-A,a,0,A,a,0,B,b,0,-B,b,0],lo.clone().lerp(hi,t*t*(3-2*t)),0)
  }
  for(const[a,q]of[[-.2,.13],[.02,.045]])put([a-.16,.1,0,a-.16+q,.1,0,a+.16+q,h-.1,0,a+.16,h-.1,0],new T.Color('#f4fffd'),.001)
}
ITEMS.basin={n:'Washstand',w:1.2,d:.5,h:2,uses:[[0,0,.52,PI,'desk']],does:'wash2',mk(k){
  for(const x of[-.52,.52])for(const z of[-.17,.15]){k.cy(.018,.013,.16,x,.08,z,BRASS,0,12)}
  board(k,1.14,.6,.42,0,.46,-.02,OAK,WOOD,.02);
  for(const s of[-1,1])board(k,.54,.55,.018,s*.277,.46,.194,BIRCH,WOOD,.012);
  board(k,1.2,.045,.5,0,.785,0,'#eceae2',GLOSS,.02);
  k.la([[0,.02],[.1,.02],[.165,.06],[.192,.128],[.2,.133],[.205,.126],[.19,.05],[.11,0],[0,0]],0,.808,.02,WHITE,0,40,GLOSS);
  tube(k,[[0,.81,-.19],[0,1.06,-.19],[0,1.11,-.16],[0,1.11,-.09],[0,1.07,-.06]],.014,BRASS,{n:10,seg:22});
  board(k,1.0,.88,.03,0,1.52,-.225,BRASS,METAL,.13);
  // the mirror: a soft run of light from the floor to the ceiling, and two slanting gleams
  board(k,.95,.83,.014,0,1.52,-.208,'#a9ccd2',GLOSS,.11);
  glass(k,.95,.83,.11,0,1.52,-.2005);
  tube(k,[[-.32,1.99,-.17],[.32,1.99,-.17]],.018,GLOW,{glow:.95,n:10});
  k.fine(()=>{
    for(const s of[-1,1]){
      trimmed(k,s*.277,.46,.203,.42,.42,OAK);
      k.la([[0,0],[.022,0],[.026,.012],[.022,.03],[0,.034]],s*.12,.812,-.19,BRASS,0,14);
      k.st([s*.12,.838,-.19],[s*.16,.842,-.18],.006,BRASS,8);
      k.cy(.022,.022,.03,s*.34,1.99,-.17,BRASS,0,12,0,0,PI/2);
      k.st([s*.34,1.99,-.17],[s*.34,1.93,-.215],.008,BRASS,8);
      k.sp(.014,s*.06,.52,.216,BRASS,0,1,1,1,12)
    }
    k.cy(.022,.022,.006,0,.833,.02,STEEL,0,16);
    mug(k,.42,.808,-.1,BLUSH);
    for(const[x,c]of[[.43,CLAY],[.41,NAVY]]){k.st([.42,.84,-.1],[x+(x-.42)*2,1.0,-.1],.005,c,6);k.bx(.012,.03,.014,x+(x-.42)*2.2,1.0,-.092,WHITE)}
    k.la([[0,0],[.03,0],[.034,.008],[.034,.1],[.012,.125],[.012,.145],[0,.145]],-.42,.808,-.1,PINE,0,18,GLOSS);
    k.bx(.04,.008,.012,-.41,.957,-.1,BRASS);
    k.la([[0,.004],[.05,.004],[.066,.018],[.062,.02],[.045,.01],[0,.01]],-.29,.806,.09,CREAM,0,22,GLOSS);
    soft(k,.075,.028,.05,-.29,.832,.09,OCHRE,{r:.013,puff:.004,n:2,kind:SATIN,ry:.3})
  })
}};
ITEMS.towels={n:'Towel shelf',w:.9,d:.4,h:1.75,mk(k){
  for(const x of[-.42,.42])for(const z of[-.17,.17])k.cy(.016,.016,1.7,x,.85,z,STEEL,0,10);
  for(const y of[.25,.75,1.25,1.68])k.rb(.9,.03,.4,.015,0,y,0,OAK,0,0,WOOD);
  for(let i=0;i<5;i++)towel(k,-.32+i*.16,.82,0,[CREAM,AQUA,BLUSH,CREAM,SAGE][i]);
  for(let i=0;i<4;i++)towel(k,-.24+i*.16,1.32,0,[OCHRE,CREAM,AQUA,CLAY][i]);
  k.rb(.36,.22,.3,.04,-.2,.38,0,OAT,0,0,CLOTH);
  k.fine(()=>{for(let i=0;i<3;i++)k.rb(.34,.05,.28,.02,.22,.29+i*.055,0,[CLAY,CREAM,NAVY][i],0,0,CLOTH);for(let i=0;i<9;i++)leaf(k,.25,1.8,0,.24+hash(i,2)*.1,.05,i*2.4,.7,.3,i%2?SAGE:PINE,4);
    k.la([[0,0],[.055,0],[.062,.008],[.078,.105],[.086,.108],[.086,.125],[.072,.125],[.068,.105],[0,.105]],.25,1.694,0,CLAY,0,20,SATIN)})
}};

/* ---------- canteen ---------- */
ITEMS.ltable={n:'Long table',w:2.4,d:1.75,h:.95,act:'Sit',seat:[0,.5,.64,PI],eat:1,
  uses:[-.78,0,.78].flatMap(x=>[[x,0,.62,PI,'sit',.54],[x,0,-.62,0,'sit',.54]]),mk(k){
  k.rb(2.36,.06,.78,.04,0,.74,0,OAK,0,0,WOOD);
  for(const s of[-1,1]){
    k.st([s*1.07,.72,-.24],[s*1.07,.02,.3],.04,WALNUT,10);
    k.st([s*1.07,.72,.24],[s*1.07,.02,-.3],.04,WALNUT,10);
    k.rb(2.3,.05,.3,.03,0,.47,s*.64,OAK,0,0,WOOD);
    for(const x of[-.95,.95])k.rb(.05,.45,.26,.02,x,.225,s*.64,WALNUT,0,0,WOOD)
  }
  k.bx(2.14,.04,.05,0,.37,0,WALNUT,0,0,0,0,WOOD);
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
  [['#8e2f45',1],['#e6c76a',1],[OCHRE,0],['#7fbf6a',0]].forEach(([c,wine],i)=>drink(k,-1.27+i*.12,1.08,.03+(i%2)*.05,c,wine));
  k.fine(()=>{
    for(let i=0;i<7;i++)k.rb(.34,.72,.02,.02,-1.2+i*.4,.52,.335,SAGE);
    for(const s of[-1,1])k.cy(.012,.012,.1,s*1.3,.2,.37,BRASS,0,10,PI/2);
    // taps, glasses and a shell of snacks
    k.rb(.34,.05,.14,.02,.95,1.1,.05,BRASS,0,0,METAL);
    for(let i=0;i<3;i++){k.cy(.014,.014,.26,.84+i*.11,1.24,.05,BRASS,0,12);k.rb(.03,.13,.03,.01,.84+i*.11,1.42,.05,[CLAY,PINE,OCHRE][i])}
    k.la([[0,0],[.06,0],[.12,.045],[.115,.05],[.05,.012],[0,.012]],.25,1.08,.2,BLUSH,0,24,GLOSS);
    greens(k,.25,1.1,.2,1)
  });
  for(const x of[-.95,0,.95])stool(k,x,.64,.77,CLAY)
}};
ITEMS.juke={n:'Jukebox',w:.85,d:.6,h:1.55,mk(k){
  const arch=(w,h)=>{const s=new T.Shape;s.moveTo(-w,0);s.lineTo(w,0);s.lineTo(w,h);s.absarc(0,h,w,0,PI);s.closePath();return s};
  const bow=(r,x0,y,z)=>[[-r,x0,z],[-r,y*.5,z],[-r,y,z],...[1,2,3,4,5].map(i=>[-C(i*PI/6)*r,y+S(i*PI/6)*r,z]),[r,y,z],[r,y*.5,z],[r,x0,z]];
  board(k,.84,.07,.58,0,.055,0,INK,GLOSS,.03);
  slabOf(k,arch(.4,1.04),.46,0,.08,-.05,WALNUT,WOOD,{n:26,e:.025});
  // chrome round the front, and three tubes of colored light bent over the top
  slabOf(k,arch(.385,1.03),.05,0,.09,.2,STEEL,METAL,{n:26,e:.015});
  [[.352,.026,'#ff9a3c'],[.3,.022,'#ff5a4a'],[.256,.018,'#3fd6c4']].forEach(([r,q,c],i)=>{
    k.add(new T.TubeGeometry(new T.CatmullRomCurve3(bow(r,.15+i*.0,1.12,.232+i*.004).map(a=>new T.Vector3(...a)),false,'centripetal'),54,q,10),c,.62,k.m(0,0,0),GLOSS)
  });
  // behind the glass: dark velvet, a row of records on edge, and one that is playing
  slabOf(k,arch(.235,.17),.02,0,.95,.232,'#3a1f22',CLOTH,{n:20,e:.004});
  k.fine(()=>{
    for(let i=0;i<11;i++){k.cy(.085,.085,.005,-.15+i*.03,1.17,.262,i%4==1?'#3d2a20':INK,0,24,0,0,PI/2-.25);k.cy(.028,.028,.007,-.15+i*.03,1.17,.262,cs2[i%6],0,12,0,0,PI/2-.25)}
    k.cy(.1,.1,.012,0,1.035,.27,INK,0,30);
    for(const r of[.09,.075,.06])k.to(r,.0016,0,1.042,.27,'#59666c',0,PI/2,0,TAU,28);
    k.cy(.03,.03,.014,0,1.036,.27,OCHRE,0,16);
    tube(k,[[.16,1.03,.25],[.16,1.075,.25],[.12,1.08,.27],[.05,1.05,.285]],.005,STEEL,{n:6});
    k.sp(.03,0,1.3,.25,GLOW,1,2.6,.5,.5,14);
    // song titles and their buttons
    board(k,.46,.1,.016,0,.885,.24,CREAM,SATIN,.01);
    for(let i=0;i<4;i++)for(let j=0;j<3;j++){k.bx(.09,.02,.004,-.165+i*.11,.915-j*.03,.249,j%2?'#f6ead0':'#ffffff');k.bx(.055,.004,.003,-.17+i*.11,.915-j*.03,.252,i%2?CLAY:NAVY)}
    for(let i=0;i<10;i++)board(k,.032,.03,.024,-.18+i*.04,.8,.244,i%5==2?CLAY:CREAM,GLOSS,.008);
    k.cy(.02,.02,.012,.2,.735,.24,BRASS,0,16,PI/2);
    k.bx(.004,.022,.004,.2,.735,.248,INK)
  });
  board(k,.5,.03,.05,0,.755,.24,STEEL,METAL,.012);
  // the speaker: red cloth behind a brass lattice
  board(k,.46,.5,.012,0,.46,.226,'#8f2f38',CLOTH,.03);
  k.fine(()=>{
    for(let i=-3;i<4;i++)for(const s of[-1,1]){
      const x=i*.115,q=Math.min(.23,.23);
      const a=[],lo=.225,hi=.695;
      for(const y of[lo,hi]){const X=x+s*(y-.46)*.62;a.push([Math.max(-q,Math.min(q,X)),y+(Math.max(-q,Math.min(q,X))-X)*s/.62,.238])}
      if(a[0][1]<a[1][1]&&a[0][1]>=lo-.01&&a[1][1]<=hi+.01)k.st(a[0],a[1],.0055,BRASS,6)
    }
    k.sp(.05,0,.46,.243,BRASS,0,1,1,.35,18);
    k.sp(.022,0,.46,.26,CLAY,0,1,1,.5,12)
  });
  trimmed(k,0,.46,.23,.46,.48,BRASS,.018,METAL);
  k.fine(()=>{for(let i=0;i<5;i++)k.bx(.5,.007,.02,0,.12+i*.018,.215,BRASS)})
}};
const cs2=[CLAY,OCHRE,SAGE,AQUA,BLUSH,CREAM];

/* ---------- gym ---------- */
ITEMS.tread={n:'Treadmill',w:.85,d:1.75,h:1.45,uses:[[0,.19,.12,PI,'run']],does:'gym',mk(k){
  board(k,.76,.09,1.62,0,.1,.05,INK,SATIN,.05);
  k.rb(.56,.02,1.4,.01,0,.172,.14,'#333f45',0,0,RUBBER);
  for(const z of[-.55,.84])k.cy(.026,.026,.56,0,.155,z,INK,0,14,0,0,PI/2);
  // foot rails with grip strips, and the motor under its cover
  for(const s of[-1,1]){
    board(k,.105,.05,1.5,s*.345,.168,.1,STEEL,METAL,.02);
    k.rb(.07,.006,1.3,.003,s*.345,.197,.14,INK,0,0,RUBBER);
    k.cy(.035,.035,.03,s*.36,.036,-.7,INK,0,16,0,0,PI/2);
    k.cy(.03,.035,.05,s*.33,.026,.75,INK,0,14)
  }
  soft(k,.82,.17,.36,0,.17,-.64,'#dfe3df',{r:.07,puff:.02,n:4,kind:GLOSS});
  board(k,.5,.012,.05,0,.262,-.6,CLAY,GLOSS,.02);
  for(const s of[-1,1]){
    tube(k,[[s*.37,.17,-.6],[s*.37,.6,-.66],[s*.37,1.1,-.72],[s*.34,1.22,-.74]],.028,STEEL,{n:12});
    tube(k,[[s*.37,1.0,-.71],[s*.37,1.03,-.62],[s*.37,1.03,-.3],[s*.37,.99,-.22]],.017,STEEL,{n:10});
    tube(k,[[s*.37,1.031,-.56],[s*.37,1.031,-.32]],.026,INK,{n:12,kind:RUBBER})
  }
  soft(k,.8,.34,.09,0,1.27,-.74,INK,{r:.04,puff:0,n:3,kind:SATIN,rx:-.25});
  k.at(0,1.29,-.7,0,()=>{
    const o=k.o;
    k.o=o.clone().multiply(k.m(0,0,0,-.25));
    board(k,.5,.2,.01,0,.03,.004,'#0e3038',GLOSS,.015);
    k.fine(()=>{
      // hills to run over, the way ahead, and buttons
      for(let i=0;i<18;i++){const h=.02+.07*(.5+.5*S(i*.55))+.02*hash(i,6);k.bx(.02,h,.003,-.215+i*.0253,-.05+h/2,.011,i<9?'#5ff0dc':'#2c8f8d',.8)}
      k.bx(.1,.02,.003,-.17,.1,.011,'#ffd27a',.9);
      k.bx(.06,.02,.003,.18,.1,.011,'#5ff0dc',.9);
      for(let i=0;i<5;i++)k.cy(.014,.016,.012,-.16+i*.08,-.115,.006,[CREAM,CREAM,CLAY,CREAM,CREAM][i],0,14,PI/2);
      for(const s of[-1,1]){k.cy(.045,.045,.01,s*.325,.02,.004,STEEL,0,20,PI/2);for(let i=0;i<3;i++)k.bx(.06,.006,.004,s*.325,i*.018+.002,.011,INK)}
      tube(k,[[0,-.13,.01],[.03,-.2,.05],[.01,-.26,.06]],.003,CLAY,{n:5});
      k.sp(.014,.01,-.265,.06,CLAY,0,1,1,1,10)
    });
    k.o=o
  });
  k.fine(()=>{
    k.la([[0,0],[.032,0],[.035,.01],[.035,.12],[.028,.15],[.018,.16],[.018,.18],[0,.18]],-.27,1.1,-.62,AQUA,0,18,GLOSS);
    k.cy(.021,.021,.03,-.27,1.285,-.62,INK,0,14);
    k.la([[0,0],[.05,0],[.05,.05],[.044,.05],[.044,.006],[0,.006]],-.27,1.085,-.62,INK,0,18);
    // a towel over the right arm
    cloth(k,.045,1.065,-.5,-.34,.17,0,CREAM,{x:.37,nx:16,nz:5,puff:.004,wave:.002});
    for(let i=0;i<6;i++)k.bx(.5,.002,.012,0,.183,-.3+i*.2,'#4b5a61')
  })
}};
ITEMS.dumb={n:'Dumbbell rack',w:1.3,d:.5,h:1,uses:[[0,0,.7,PI,'curl']],does:'gym',mk(k){
  for(const s of[-1,1]){
    k.at(s*.61,0,0,0,()=>{
      board(k,.05,.05,.48,0,.045,0,INK,SATIN,.012);
      for(const z of[-.21,.21])k.cy(.03,.034,.02,0,.01,z,'#50606a',0,14);
      slabOf(k,[[-.2,.05],[-.14,.05],[.12,.98],[.06,.98]],.05,0,0,0,INK,SATIN,{ry:PI/2,e:.008});
      slabOf(k,[[.2,.05],[.14,.05],[.02,.52],[.07,.56]],.044,0,0,0,INK,SATIN,{ry:PI/2,e:.008});
    });
    k.fine(()=>{for(const[y,z]of[[.29,.07],[.69,-.05]])k.la([[0,0],[.018,0],[.018,.008],[.01,.014],[0,.014]],s*.636,y,z,STEEL,0,6)})
  }
  tube(k,[[-.6,.95,-.09],[.6,.95,-.09]],.016,STEEL);
  // two tilted trays, each weight in its own saddle
  [[.32,.09],[.72,-.04]].forEach(([y,z],r)=>k.at(0,y,z,0,()=>{
    const o=k.o;
    k.o=o.clone().multiply(k.m(0,0,0,.2));
    for(const q of[-1,1])board(k,1.2,.05,.03,0,-.005,q*.085,STEEL,METAL,.01);
    for(let i=0;i<4;i++){
      const x=-.44+i*.293,q=.052+i*.009+r*.004,c=[CLAY,OCHRE,PINE,NAVY][i];
      for(const s of[-1,1]){
        const g=facet(new T.LatheGeometry([[0,-.04],[q*.8,-.04],[q,-.026],[q,.026],[q*.8,.04],[0,.04]].map(p=>new T.Vector2(...p)),6));
        k.add(g,c,0,k.m(x,.022+q*.87,s*.092,PI/2,0,0),SATIN);
        k.fine(()=>{k.cy(q*.5,q*.5,.004,x,.022+q*.87,s*.133,STEEL,0,18,PI/2);for(let j=0;j<=i;j++)k.bx(.006,q*.4,.003,x-.005*i+j*.01,.022+q*.87,s*.136,INK)})
      }
      k.add(new T.LatheGeometry([[.012,-.055],[.016,-.03],[.0175,0],[.016,.03],[.012,.055]].map(p=>new T.Vector2(...p)),14),STEEL,0,k.m(x,.022+q*.87,0,PI/2,0,0),METAL)
    }
    k.o=o
  }));
  k.fine(()=>{
    // a kettlebell on the floor and a rolled mat
    k.sp(.085,-.3,.1,-.02,CLAY,0,1,.95,1,20);
    k.la([[0,0],[.06,0],[.065,.012],[0,.02]],-.3,.004,-.02,INK,0,18);
    tube(k,[[-.355,.15,-.02],[-.365,.23,-.02],[-.33,.265,-.02],[-.27,.265,-.02],[-.235,.23,-.02],[-.245,.15,-.02]],.014,INK,{n:10});
    k.cy(.055,.055,.56,.2,.06,-.02,SAGE,0,20,0,0,PI/2,0);
    for(const s of[-1,1]){k.cy(.057,.057,.02,.2+s*.17,.06,-.02,INK,0,20,0,0,PI/2);for(const r of[.04,.025])k.to(r,.002,.2+s*.281,.06,-.02,INK,0,0,PI/2,TAU,16)}
  })
}};
ITEMS.pbag={n:'Punching bag',w:1,d:1,h:2.35,uses:[[0,0,.62,PI,'punch']],does:'gym',mk(k){
  board(k,.98,.05,.5,0,.03,-.24,INK,SATIN,.05);
  k.rb(.8,.008,.34,.004,0,.058,-.22,'#3b484e',0,0,RUBBER);
  // a square post on a gusset, bent over the top
  board(k,.075,2.1,.075,0,1.1,-.44,'#38474e',SATIN,.014);
  slabOf(k,[[0,0],[.18,0],[0,.24]],.03,0,.055,-.405,'#38474e',SATIN,{ry:-PI/2,e:.006});
  tube(k,[[0,2.08,-.44],[0,2.2,-.43],[0,2.27,-.36],[0,2.29,-.24],[0,2.29,.02]],.036,'#38474e',{n:12,seg:24});
  k.sp(.037,0,2.29,.02,'#38474e',0,1,1,1,14);
  // weights on their pins hold the foot down
  for(const s of[-1,1]){
    for(let i=0;i<3;i++){k.la([[.02,0],[.1,0],[.112,.008],[.112,.03],[.1,.038],[.02,.038]],s*.33,.056+i*.04,-.3,[INK,CLAY,INK][i],0,26,SATIN)}
    k.cy(.016,.016,.2,s*.33,.15,-.3,STEEL,0,12)
  }
  // leather in four panels, laced at the back
  k.la([[0,0],[.1,.004],[.15,.02],[.17,.06],[.178,.3],[.18,.6],[.177,.95],[.172,1.1],[.155,1.15],[.1,1.17],[0,1.175]],0,.85,-.02,CLAY,0,36,SATIN);
  for(const y of[.93,1.92])k.la([[.176,-.035],[.183,-.03],[.183,.03],[.176,.035]],0,y,-.02,INK,0,36,SATIN);
  k.la([[.179,-.07],[.185,-.065],[.185,.065],[.179,.07]],0,1.44,-.02,CREAM,0,36,SATIN);
  k.fine(()=>{
    for(let i=0;i<4;i++){
      const a=i*PI/2+.6;
      k.pipe([[S(a)*.17,.92,-.02+C(a)*.17],[S(a)*.181,1.4,-.02+C(a)*.181],[S(a)*.171,1.95,-.02+C(a)*.171]],.0035,'#8a3c26');
      for(let j=0;j<26;j++)k.sp(.0035,S(a+.03)*.181,.98+j*.035,-.02+C(a+.03)*.181,'#f0c9a0',0,1,1.8,1,4)
    }
    slabOf(k,Array.from({length:10},(_,i)=>{const r=i%2?.022:.052,a=i*PI/5;return[S(a)*r,C(a)*r]}),.008,0,1.44,.167,CLAY,SATIN,{e:.002});
    // chains: links that turn a quarter each time
    for(let i=0;i<4;i++){
      const a=i*PI/2+PI/4,A=[S(a)*.13,2.0,-.02+C(a)*.13],B=[0,2.2,0];
      k.to(.018,.005,A[0],1.995,A[2],STEEL,0,0,a+PI/2,TAU,12);
      for(let j=1;j<8;j++){
        const t=j/8;
        k.add(new T.TorusGeometry(.0135,.0034,5,10).scale(1,1.45,1),STEEL,0,new T.Matrix4().compose(new T.Vector3(...A.map((v,n)=>v+(B[n]-v)*t)),new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(...B.map((v,n)=>v-A[n])).normalize()).multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),j%2*PI/2)),new T.Vector3(1,1,1)))
      }
    }
    k.la([[0,0],[.03,0],[.034,.01],[.03,.04],[.012,.05],[.012,.07],[0,.07]],0,2.19,0,STEEL,0,16);
    // a pair of gloves over a peg
    k.st([0,1.62,-.4],[0,1.65,-.33],.01,STEEL,8);
    for(const s of[-1,1])k.at(s*.075,1.48,-.35,0,()=>{
      soft(k,.12,.17,.12,0,-.03,0,NAVY,{r:.055,puff:.012,n:3,kind:SATIN});
      soft(k,.045,.1,.06,-s*.06,-.01,.02,NAVY,{r:.022,puff:.004,n:2,kind:SATIN});
      soft(k,.1,.08,.1,0,.085,0,CREAM,{r:.03,puff:.004,n:2,kind:SATIN});
      k.st([0,.12,0],[-s*.07,.18,.02],.004,CREAM,5)
    })
  })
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
    for(const[x,c]of[[-.64,CLAY],[.64,NAVY]])tub(k,x,.63,.18,1.05,c);
    for(let i=0;i<4;i++)k.cy(.026,.026,.008,-.96+i*.64,.98,-.415,BRASS,0,14,PI/2)
  })
}};
// a heap of popcorn w by d behind glass, hill(x,z) high: a top, four sides down to the floor, and popped kernels pressed against the glass
function drift(k,w,d,hill){
  const W=w-.02,D=d-.02,cols=Math.ceil(W/.05),rows=Math.ceil(D/.05),tone=(x,y,z)=>new T.Color('#d9ad62').lerp(new T.Color('#fbe8b8'),.5+.5*S(x*61+y*40)*C(z*57-y*33));
  const sheet=(n,m,at)=>{
    const g=new T.PlaneGeometry(1,1,n,m),p=g.attributes.position;
    for(let i=0;i<p.count;i++)p.setXYZ(i,...at(p.getX(i),p.getY(i)+.5));
    g.computeVertexNormals();
    k.add(g,tone,0,k.m(0,0,0),SATIN)
  };
  sheet(cols,rows,(u,v)=>[u*W,hill(u*W,(.5-v)*D),(.5-v)*D]);
  for(const s of[-1,1]){
    sheet(cols,2,(u,v)=>[s*u*W,v*hill(s*u*W,s*D/2),s*D/2]);
    sheet(rows,2,(u,v)=>[s*W/2,v*hill(s*W/2,-s*u*D),-s*u*D])
  }
  k.fine(()=>{
    const near=(x,z,q,i)=>{
      for(let y=.016;y<hill(x,z)-.004;y+=.036){const e=(hash(i,y*99)-.5)*.02,c=Math.round(y*50)+i;k.sp(.018+hash(c,i)*.004,x+(q?0:e),y,z+(q?e:0),c%4?c%2?'#fff6dc':'#fdebbd':'#f3c766',0,1,.88,1,5)}
    };
    for(let i=0,n=Math.floor(W/.043);i<n;i++)for(const s of[-1,1])near((i+.5-n/2)*.043,s*(D/2-.004),0,i);
    for(let i=0,n=Math.floor(D/.043);i<n;i++)for(const s of[-1,1])near(s*(W/2-.004),(i+.5-n/2)*.043,1,i+40)
  })
}
ITEMS.popc={n:'Popcorn cart',w:1.05,d:.65,h:2,mk(k){
  // a red lacquered tub on spoked wheels
  soft(k,.88,.46,.5,0,.61,0,VELVET,{r:.07,puff:0,n:3,kind:GLOSS});
  board(k,.98,.045,.6,0,.875,0,OAK,WOOD,.03);
  board(k,.8,.03,.44,0,.365,0,WALNUT,WOOD,.02);
  for(const y of[.445,.775])for(const z of[-1,1])tube(k,[[-.4,y,z*.252],[.4,y,z*.252]],.007,BRASS,{n:7});
  for(const s of[-1,1])k.at(.2,.25,s*.31,0,()=>{
    k.to(.235,.013,0,0,0,INK,0,0,0,TAU,40);
    k.to(.217,.011,0,0,0,BRASS,0,0,0,TAU,40);
    k.cy(.034,.04,.05,0,0,0,BRASS,0,18,PI/2);
    k.sp(.024,0,0,s*.03,VELVET,0,1,1,.6,12);
    k.fine(()=>{for(let i=0;i<12;i++)k.st([S(i*PI/6)*.03,C(i*PI/6)*.03,0],[S(i*PI/6)*.215,C(i*PI/6)*.215,0],.006,BRASS,7)})
  });
  tube(k,[[.2,.25,-.31],[.2,.25,.31]],.014,INK);
  for(const z of[-.19,.19]){k.la([[0,0],[.022,0],[.026,.02],[.014,.05],[.018,.2],[.026,.3],[.026,.34],[0,.34]],-.33,.02,z,WALNUT,0,14,WOOD)}
  tube(k,[[-.42,.7,-.2],[-.5,.78,-.2],[-.52,.93,-.2],[-.52,.95,0],[-.52,.93,.2],[-.5,.78,.2],[-.42,.7,.2]],.014,BRASS,{n:9,seg:40});
  // the glass case, framed in brass
  const X=.37,Z=.22,B=.9,H=1.52;
  for(const x of[-X,X])for(const z of[-Z,Z]){k.cy(.012,.012,H-B,x,(B+H)/2,z,BRASS,0,12);k.fine(()=>k.sp(.02,x,H+.015,z,BRASS,0,1,1,1,10))}
  for(const y of[B+.004,H]){for(const z of[-Z,Z])tube(k,[[-X,y,z],[X,y,z]],.011,BRASS,{n:8,seg:2});for(const x of[-X,X])tube(k,[[x,y,-Z],[x,y,Z]],.011,BRASS,{n:8,seg:2})}
  k.gl(new T.BoxGeometry(X*2-.02,H-B-.02,Z*2-.02),k.m(0,(B+H)/2,0));
  // a drift of popcorn, deepest under the kettle
  const hill=(x,z)=>.07+.17*Math.exp(-((x-.06)**2*9+z*z*14))+.02*S(x*17)*C(z*21);
  k.at(0,B,0,0,()=>drift(k,X*2-.03,Z*2-.03,hill));
  k.fine(()=>{
    for(let i=0;i<104;i++){const x=(hash(i,1)-.5)*(X*2-.08),z=(hash(i,3)-.5)*(Z*2-.08);kernel(k,x,B+hill(x,z)+.008,z,.022+hash(i,5)*.005,i)}
    for(let i=0;i<5;i++)kernel(k,.05+hash(i,7)*.12,1.2+i*.03,.02+hash(i,8)*.08,.017,i+3)
  });
  // the kettle, tipped a little, on its bracket
  k.at(.08,1.36,0,0,()=>{
    const o=k.o;
    k.o=o.clone().multiply(k.m(0,0,0,0,0,-.28));
    k.la([[0,-.075],[.06,-.075],[.095,-.05],[.105,0],[.105,.05],[.112,.056],[.098,.056],[.096,0],[0,-.05]],0,0,0,STEEL,0,30,METAL);
    k.la([[.11,.056],[.09,.07],[.03,.085],[0,.087]],0,0,0,STEEL,0,30,METAL);
    k.sp(.013,0,.098,0,VELVET,0,1,1,1,10);
    k.o=o;
    for(const s of[-1,1]){k.cy(.016,.016,.03,0,0,s*.115,BRASS,0,12,PI/2);tube(k,[[0,0,s*.13],[0,.1,s*.13],[0,.16,s*.21]],.007,BRASS,{n:7})}
  });
  for(const z of[-.15,.15])tube(k,[[-.3,H-.035,z],[.3,H-.035,z]],.009,GLOW,{glow:1,n:8,seg:2});
  // posts carry the cloth roof
  for(const x of[-X,X])for(const[z,y]of[[-Z,1.86],[Z,1.74]])k.cy(.008,.008,y-H,x,(y+H)/2,z,BRASS,0,8);
  canopy(k,.98,1.9,-.31,1.73,.3,.13,VELVET,CREAM,8);
  k.fine(()=>{
    // a cream board with a gold edge, a scoop, and tubs ready to go
    board(k,.68,.2,.014,0,.61,.258,BRASS,METAL,.05);
    board(k,.65,.17,.014,0,.61,.263,CREAM,SATIN,.04);
    k.sign('POPCORN',.52,0,.61,.272,0,'#a63a42','#efe7d8');
    tub(k,.43,.898,.2,.8,CLAY);
    for(let i=0;i<4;i++)k.la([[.03,0],[.048,.1],[.045,.1],[.028,.003]],-.44,.898+i*.02,.2,i%2?VELVET:CREAM,0,18,SATIN)
  })
}};
ITEMS.cposter={n:'Film poster',w:.95,d:.36,h:1.95,posters:[[0,1.255,.041,0,0,.65]],mk(k){
  board(k,.92,.05,.34,0,.03,0,INK,SATIN,.04);
  board(k,.78,.02,.24,0,.064,0,BRASS,METAL,.03);
  for(const s of[-1,1]){k.la([[0,0],[.04,0],[.04,.02],[.024,.04],[.02,.1],[.02,1.75],[.028,1.77],[.028,1.79],[0,1.83]],s*.42,.06,0,BRASS,0,16);k.sp(.03,s*.42,1.9,0,BRASS,0,1,1,1,14)}
  board(k,.8,1.56,.06,0,1.1,0,WALNUT,WOOD,.03);
  board(k,.7,1.4,.02,0,1.08,.026,'#123247',GLOSS,.015);
  trimmed(k,0,1.08,.03,.7,1.4,BRASS,.012,METAL);
  // the poster itself comes from js/reels.js
  k.fine(()=>{
    k.sign('NOW SHOWING',.56,0,.56,.042,0,'#ffd76a','#123247');
    // lamps all the way round, like outside a theater
    for(let i=0;i<9;i++)for(const y of[1.835,.355])if(y>1||i%2==0)k.sp(.014,-.34+i*.085,y,.036,GLOW,1,1,1,.8,8);
    for(let i=1;i<14;i++)for(const s of[-1,1])k.sp(.011,s*.375,.4+i*.1,.036,GLOW,1,1,1,.8,7)
  })
}};

/* ---------- pool ---------- */
// a diving board on the rim. +z is out over the water and y=0 the top of the rim, .9 above the floor.
// The ladder stands on the floor; its rails go over the top and come down on the bar that carries the board
const springboard=k=>{
  const X=.25,B=.35;
  for(const s of[-1,1]){
    k.pipe([[s*X,-.88,-.34],[s*X,.94,-.34],[s*X,1.1,-.2],[s*X,1.1,.44],[s*X,.95,.6],[s*X,B,.6]],.02,STEEL);
    k.cy(.045,.05,.03,s*X,-.885,-.34,STEEL,0,14);
    k.st([s*.19,.05,0],[s*.19,B,0],.02,STEEL,8);
    k.st([s*.19,.05,.04],[s*.19,B,.6],.018,STEEL,8)
  }
  k.rb(.5,.05,.2,.02,0,.045,0,STONE);
  for(const z of[-.34,0,.6])k.st([-X,B,z],[X,B,z],.02,STEEL,10);
  k.rb(.42,.05,2.06,.02,0,B+.044,.66,'#3f8d9c',0,0,GLOSS);
  k.rb(.38,.012,1.86,.005,0,B+.074,.7,'#dfeeea',0,0,RUBBER);
  // the rungs reach into both rails
  for(let i=0;i<4;i++)k.rb(X*2,.03,.1,.01,0,-.64+i*.25,-.34,OAK,0,0,WOOD);
  k.fine(()=>{
    k.bx(.43,.052,.09,0,B+.044,1.6,CLAY,0,0,0,0,GLOSS);
    k.rb(.56,.17,.02,.01,.9,-.32,-.135,CLAY);
    k.sign('DEPTH: KNEES',.5,.9,-.32,-.148,PI,'#efe7d8','#c65f3f')
  })
};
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
  k.at(w/2-.1,.9,0,-H,()=>springboard(k));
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
  for(const s of[-1,1]){
    board(k,.045,.075,1.2,s*.335,.27,.25,OAK,WOOD,.015);
    for(const z of[-.26,.78])board(k,.05,.26,.06,s*.335,.13,z,OAK,WOOD,.015);
    k.st([s*.335,.29,-.32],[s*.335,.87,-.78],.024,OAK,10);
    k.st([s*.335,.02,-.74],[s*.335,.6,-.57],.018,OAK,10);
    // an armrest on two posts
    board(k,.06,.028,.5,s*.345,.53,-.02,OAK,WOOD,.014);
    for(const z of[-.2,.16])board(k,.035,.22,.035,s*.345,.415,z,OAK,WOOD,.01);
    k.cy(.075,.075,.03,s*.365,.075,-.5,WALNUT,0,22,0,0,PI/2);
    k.cy(.02,.02,.036,s*.365,.075,-.5,BRASS,0,12,0,0,PI/2)
  }
  k.cy(.012,.012,.74,0,.075,-.5,STEEL,0,8,0,0,PI/2);
  for(let i=0;i<9;i++)board(k,.63,.02,.085,0,.3,-.28+i*.135,'#b98a58',WOOD,.008);
  // a thick cushion in stitched segments, piped along its edges
  for(let i=0;i<4;i++){soft(k,.6,.09,.29,0,.36,-.18+i*.287,i%2?AQUA:CREAM,{r:.04,puff:.018,n:4})}
  for(let i=0;i<3;i++){const t=(i+.45)/3;soft(k,.6,.09,.27,0,.375+t*.56,-.37-t*.45,i%2?CREAM:AQUA,{r:.04,puff:.018,n:4,rx:.9})}
  soft(k,.42,.11,.2,0,.9,-.72,CLAY,{r:.05,puff:.02,n:4,rx:.9});
  k.fine(()=>{
    for(const s of[-1,1])k.st([s*.16,.95,-.77],[s*.16,.86,-.83],.006,WALNUT,6);
    towel(k,0,.46,.7,CLAY);
    // sunglasses and a drink on the armrest
    for(const s of[-1,1])k.sp(.024,.12+s*.028,.423,.42,INK,0,1,.35,.8,12);
    k.st([.1,.424,.42],[.14,.424,.42],.004,OCHRE,5);
    k.la([[0,0],[.024,0],[.03,.085],[.027,.085],[.022,.008],[0,.008]],.345,.545,.13,'#ffb06a',0,18,GLOSS);
    k.st([.34,.56,.13],[.36,.68,.14],.004,CREAM,6);
    k.sp(.02,.37,.63,.13,'#f0cf3f',0,1,1,.3,12)
  })
}};

/* ---------- shops: three little market stalls ---------- */
const BUY=[-.6,.6].map(x=>[x,0,.98,PI,'shop']);
function stall(k,a,b,name){
  board(k,2.5,.74,.58,0,.43,.2,OAK,WOOD,.02);
  board(k,2.44,.06,.52,0,.04,.2,WALNUT,WOOD,.01);
  board(k,2.62,.045,.74,0,.83,.2,BIRCH,WOOD,.03);
  for(const x of[-1.24,1.24]){
    for(const[z,h]of[[-.56,2.2],[.5,1.99]]){board(k,.058,h,.058,x,h/2,z,WALNUT,WOOD,.014);k.fine(()=>k.sp(.03,x,h+.02,z,BRASS,0,1,1,1,12))}
    for(const s of[-1,1])k.st([x,1.72,s<0?-.56:.5],[x,1.95,s<0?-.3:.24],.016,WALNUT,8)
  }
  canopy(k,2.66,2.29,-.6,2.03,.6,.17,a,b,11);
  k.fine(()=>{
    // painted boards along the front, with the name on a plate
    for(let i=0;i<8;i++)board(k,.292,.62,.016,-1.05+i*.3,.44,.496,i%2?a:b,SATIN,.012);
    board(k,1.36,.3,.016,0,.6,.51,BRASS,METAL,.06);
    board(k,1.32,.26,.016,0,.6,.514,'#2d485c',SATIN,.05);
    k.sign(name,1.2,0,.6,.5235,0,'#fff0cf','#2d485c');
    // a string of small lamps under the cloth
    k.pipe(Array.from({length:9},(_,i)=>[-1.2+i*.3,1.93-(i%2?.05:0),.42]),.004,INK);
    for(let i=0;i<9;i++){k.cy(.01,.012,.022,-1.2+i*.3,1.92-(i%2?.05:0),.42,BRASS,0,8);k.sp(.02,-1.2+i*.3,1.893-(i%2?.05:0),.42,GLOW,1,1,1.25,1,9)}
  })
}
// a shirt on a hanger, cut in one piece
const shirt=(k,x,y,z,c,ry=0)=>k.at(x,y,z,ry,()=>{
  tube(k,[[-.17,-.055,0],[0,.03,0],[.17,-.055,0]],.006,WALNUT,{n:6});
  tube(k,[[0,.03,0],[0,.08,0],[.025,.1,0],[.03,.125,0],[0,.14,0]],.004,STEEL,{n:6});
  slabOf(k,[[-.06,0],[-.17,-.045],[-.27,-.24],[-.185,-.285],[-.15,-.2],[-.155,-.55],[.155,-.55],[.15,-.2],[.185,-.285],[.27,-.24],[.17,-.045],[.06,0],[.035,-.03],[-.035,-.03]],.05,0,0,0,c,CLOTH,{e:.016});
  k.fine(()=>{
    for(let i=0;i<4;i++)k.cy(.007,.007,.004,0,-.12-i*.1,.026,CREAM,0,8,PI/2);
    k.bx(.07,.075,.004,.075,-.19,.026,CREAM,0,0,0,0,CLOTH);
    k.bx(.29,.012,.052,0,-.53,0,CREAM,0,0,0,0,CLOTH)
  })
});
ITEMS.shclo={n:'Clothes stall',w:2.6,d:1.35,h:2.35,uses:BUY,does:'shop',mk(k){
  stall(k,CLAY,CREAM,'CLOTHES');
  k.st([-1.24,1.78,-.4],[1.24,1.78,-.4],.018,BRASS,10);
  for(let i=0;i<9;i++)shirt(k,-1.0+i*.25,1.68,-.4,[NAVY,OCHRE,SAGE,CLAY,CREAM,PINE,BLUSH,AQUA,OCHRE][i],PI/2-.35+hash(i,4)*.3);
  k.fine(()=>{
    for(let j=0;j<3;j++)for(let i=0;i<4-j%2;i++)soft(k,.3,.05,.24,-.95+j*.38,.878+i*.047,.16,[OCHRE,NAVY,CREAM,SAGE,CLAY,BLUSH][(i+j*2)%6],{r:.022,puff:.005,n:2,ry:hash(i,j)*.12-.06});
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
    for(let i=0;i<3;i++){
      const x=.35+i*.3,c=['#ffb52e',CLAY,AQUA][i];
      k.sp(.085,x,1.491,-.42,c,.02,1.45,.9,.9,18,);
      k.cy(.03,.035,.06,x,1.591,-.42,c,0,12);
      k.sp(.032,x+.09,1.501,-.36,GLASS,.3,1,1,.5,10)
    }
    for(let i=0;i<4;i++){
      k.sp(.07,-1+i*.34,1.836,-.42,[NAVY,BLUSH,SAGE,OCHRE][i],0,1.3,.9,.9,16);
      k.sp(.05,-1.1+i*.34,1.876,-.42,[NAVY,BLUSH,SAGE,OCHRE][i],0,.5,1.2,1.2,10);
      k.sp(.012,-.93+i*.34,1.856,-.36,INK,0,1,1,1,6)
    }
    k.sp(.15,.8,1.98,-.42,'#4c9db3',0,1,1,1,24);k.to(.17,.009,.8,1.98,-.42,BRASS,0,0,.3,TAU,26);k.sp(.1,.84,2.01,-.34,SAGE,0,1,.8,.7,12);
    for(let i=0;i<4;i++)k.rb(.24,.035,.32,.006,-.95+i*.32,.875,.2,cs[i],.1*i);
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
    for(let i=0;i<5;i++){
      for(let j=0;j<7;j++)flower(-.96+i*.48,1.0,.18,.2+hash(j,i)*.12,cs[(i*2+(j%3?0:1))%6],j);
      for(let j=0;j<6;j++)leaf(k,-.96+i*.48,1.02,.18,.17,.045,j*1.05+i,.75,.3,j%2?SAGE:PINE,3)
    }
    for(let i=0;i<4;i++)for(let j=0;j<10;j++)leaf(k,-.9+i*.6,1.43,-.42,.2+hash(j,i)*.14,.05,j*2.4+i,.9,.45,j%3?'#5c9c4a':SAGE,4)
  })
}};

/* ---------- the rooms ---------- */
const H=PI/2;
Object.assign(PIECES,{
  dorm:{n:'Dorm',w:2,d:1,shell:'roomM',kit:[['bunks',0,-1.56,-H],['bunks',0,1.56,H],['nights',1.36,-1.86,0],['nights',-1.36,1.86,PI],['rug',0,0,0],
    ['armch',-4.0,-1.55,PI/4],['plantp',4.15,-1.7,0],['lampf',-4.3,1.8,0],['nights',4.3,1.86,PI]]},
  bath:{n:'Bathroom',w:1,d:1,shell:'roomS',kit:[['shower',-1.56,-1.56,0],['wc',1.6,-1.47,0],['basin',-1.5,1.84,PI],['towels',1.6,1.88,PI]]},
  canteen:{n:'Canteen',w:2,d:1,shell:'roomM',kit:[['food1',0,-1.145,0],['ltable',0,1.35,0],['palm',-4.15,-1.7,0],['plantp',4.15,-1.7,0],['monst',-4.1,1.6,0],['snake',4.2,1.7,0]]},
  bar:{n:'Bar',w:2,d:1,shell:'roomM',kit:[['bar1',0,-1.045,0],['sofa',0,1.6,PI],['juke',-4.1,1.72,PI],['palm',4.1,1.6,0]]},
  gym:{n:'Gym',w:2,d:1,shell:'roomM',kit:[['tread',-.75,-1.22,0],['tread',.75,-1.22,0],['dumb',-.8,1.85,PI],['pbag',.95,1.6,PI],['towels',-4.1,-1.88,0],['snake',4.2,-1.7,0],['fern',-4.2,1.7,0]]},
  cinema:{n:'Movie theater',w:2,d:2,shell:'roomL',dark:1,kit:[['cscreen',0,-4.12,0],['carpet',0,-.55,0],...[-1.65,-.4,.85].flatMap(z=>[['cseats',-1.9,z,PI],['cseats',1.9,z,PI]]),['snack1',0,3.65,PI],
    ['pframe',-4.5,0,H],['pframe',4.5,0,-H],['ticket',4.0,4.0,PI+PI/4],['reels',-4.05,4.05,PI-PI/4],['palm',-4.1,-4.1,0],['snake',4.15,-4.15,0]]},
  swim:{n:'Swimming pool room',w:2,d:2,shell:'roomL',kit:[['pool',.32,0,0],['lounge',-.95,3.55,PI],['parasol',0,3.25,0],['lounge',.95,3.55,PI],['hottub',0,-3.55,0],
    ['guard',-3.95,0,H],['floats',4.3,0,-H],['palm',-4.1,4.1,0],['towels',4.05,-4.3,0],['fern',-4.1,-4.1,0],['snake',4.15,4.15,0]]},
  shops:{n:'Shops',w:2,d:2,shell:'roomL',kit:[['clothes1',0,-3.4,0],['books1',-3.4,.5,H],['flowers1',3.4,.5,-H],['sofa',0,3.95,PI],['rug2',0,0,0],['palm',0,0,0],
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
return{COST,TABS,FLOOR,SCREEN,POOL,springboard,drift,bits:{drink,stool,shirt}}
})();
