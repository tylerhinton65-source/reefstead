/* More for the movie theater and the pool rooms. One global: LEISURE.
   Built in, from floor to ceiling, with the tools of js/shops.js: the big screen between its curtains, the snack bar and the wet bar.
   Standing free: the ticket booth, velvet ropes, an old projector and a red carpet; a hot tub, a cabana, a parasol, a lifeguard's chair
   and a rack of things that float. js/game/skyline.js and PIECES.cinema and swim (js/venues.js) say where they go.
   `screen` on an item is where the film is shown and `tub` where the water is: js/game/shows.js puts both in. */
const LEISURE=(()=>{
const T=THREE,PI=Math.PI,TAU=PI*2,S=Math.sin,C=Math.cos,{hash}=MODELS,{ITEMS}=ROOMS,{tube,slabOf,soft,board,canopy,kernel,tub}=FURNITURE;
const{bent,put,strip,run,line,slats,side,crown,outside,pad,ends}=SHOPS.kit;
const OAK='#c0925f',WALNUT='#6d4a35',CREAM='#efe7d8',CLAY='#c65f3f',OCHRE='#dba441',SAGE='#7d9a83',NAVY='#2d485c',BLUSH='#dda491',BRASS='#d0a556',STEEL='#a9b6ba',WHITE='#f1f0ea',
  GLOW='#ffdfa8',AQUA='#8fc7c4',TEAL='#3f8d9c',VELVET='#a63a42',WINE='#6e2530',{INK}=SHELL;
const WOOD=29,CLOTH=17,SATIN=0,METAL=2,GLOSS=21,WALL=15;

/* ---- the big screen: a wall of curtains, a stage, and gold round it ---- */
const BIG={W:7,D:.95,w:4.0,h:2.25,y:1.5};
function screen(k,o){
  const{W,D}=o,z0=-D/2,a=BIG.w/2+.12;
  run(k,o,-W/2,W/2,0,2.962,z0,z0+.1,WINE,WALL,0);
  for(let i=0;i<8;i++)run(k,o,-W/2+i*W/8+.06,-W/2+(i+1)*W/8-.06,.46,2.44,z0-.014,z0,'#ffe3b4',WALL,0,.42);
  run(k,o,-a,a,.34,2.68,z0+.1,z0+.16,INK,SATIN,.01);
  // the stage
  run(k,o,-W/2,W/2,0,.24,z0+.1,D/2-.12,WALNUT,WOOD,.012);
  run(k,o,-W/2,W/2,.24,.28,z0+.1,D/2-.08,OAK,WOOD,.012);
  run(k,o,-W/2+.05,W/2-.05,.1,.125,D/2-.12,D/2-.108,BRASS,METAL,0);
  // the band over it
  run(k,o,-W/2,W/2,2.66,2.962,z0+.1,z0+.62,WINE,CLOTH,.03);
  run(k,o,-W/2,W/2,2.64,2.665,z0+.1,z0+.64,BRASS,METAL,.006);
  // curtains, gathered at both sides
  for(const s of[-1,1]){
    const n=9,x0=a-.02,q=(W/2-x0)/n;
    for(let i=0;i<n;i++){
      const x=s*(x0+q*(i+.5)),z=z0+.27+(i%2)*.05,w=1+Math.abs(i-4)*.02;
      k.la([[q*.62,0],[q*.72*w,.4],[q*.5,1.05],[q*.6,1.4],[q*.66,2.38],[0,2.38]],x,.28,z,i%2?VELVET:'#93313a',0,10,CLOTH)
    }
    run(k,o,s>0?x0-.02:-W/2+.02,s>0?W/2-.02:-x0+.02,1.31,1.36,z0+.37,z0+.395,BRASS,METAL,.01)
  }
  k.fine(()=>{
    // gold round the picture, scallops with tassels, lamps along the stage
    for(const s of[-1,1])k.bx(.03,2.32,.02,s*(a-.03),1.5,z0+.17,BRASS,0,0,0,0,METAL);
    for(const y of[.365,2.635])k.bx(a*2-.04,.03,.02,0,y,z0+.17,BRASS,0,0,0,0,METAL);
    for(let i=0;i<14;i++){
      const x=-W/2+(i+.5)*W/14;
      k.sp(.24,x,2.67,z0+.5,i%2?VELVET:'#93313a',0,1,.55,.35,14);
      k.cy(.012,.02,.07,x+W/28,2.6,z0+.6,BRASS,0,8)
    }
    for(let i=0;i<17;i++)k.la([[0,0],[.05,0],[.055,.03],[.03,.05],[0,.05]],-W/2+.3+i*(W-.6)/16,.28,D/2-.2,i%2?GLOW:'#ffc98a',.9,12);
    // a gold anglerfish over the middle
    k.sp(.13,0,2.81,z0+.64,BRASS,0,1.35,.85,.3,18);
    slabOf(k,[[-.16,2.81],[-.29,2.9],[-.27,2.81],[-.29,2.72]],.03,0,0,z0+.63,BRASS,METAL);
    tube(k,[[.02,2.9,z0+.66],[.1,2.95,z0+.66],[.2,2.93,z0+.66],[.23,2.87,z0+.66]],.009,BRASS,{n:6});
    k.sp(.026,.23,2.85,z0+.66,'#ffe9a8',1,1,1,1,10)
  })
}

/* ---- the snack bar ---- */
const popcorn=(k,w,d,n)=>{
  // a drift, with loose ones on top
  const hill=(x,z)=>.12+.13*Math.cos(x/w*2.6)*Math.cos(z/d*2.2)+.02*S(x*17)*C(z*21);
  VENUES.drift(k,w,d,hill);
  k.fine(()=>{for(let i=0;i<n;i++){const x=(hash(i,1)-.5)*(w-.06),z=(hash(i,3)-.5)*(d-.05);kernel(k,x,hill(x,z)+.01,z,.024+hash(i,5)*.006,i)}})
};
const sweets=(k,w,sd)=>{
  // boxes and rolls of sweets on a step
  for(let i=0;i<Math.floor(w/.085);i++){
    const x=-w/2+.05+i*.085,c=[CLAY,OCHRE,TEAL,CREAM,VELVET,SAGE,BLUSH][(i*3+sd)%7];
    if((i+sd)%3)pad(k,.066,.11+hash(i,sd)*.03,.03,x,0,0,c,.004,SATIN);
    else k.cy(.024,.024,.1,x,.05,0,c,0,10)
  }
};
function snacks(k,o){
  const{W,D}=o,z0=-D/2,y=z0+(o.back||0),f=o.counter,a=W/2,c0=-a+(o.gap||.13),c1=a-.13,RED='#8f2f38';
  bent(k,o,()=>{
    crown(k,o,-a,a,z0,D/2,'',RED,'#d8c4a8');
    run(k,o,-a+.03,a-.03,0,2.954,z0+.004,y+.05,WINE,WALL,0);
    if(o.R)outside(k,o,-a+.05,a-.05,z0,WALNUT);
    // the counter at the back
    run(k,o,-a+.12,a-.12,0,.1,y+.05,y+.42,INK,WALL,0);
    run(k,o,-a+.12,a-.12,.1,.88,y+.05,y+.47,RED,SATIN,.01);
    run(k,o,-a+.12,a-.12,.88,.925,y+.05,y+.5,CREAM,GLOSS,.012);
    // the menu: three lit boards
    run(k,o,-a+.2,a-.2,1.86,2.42,y+.05,y+.12,INK,SATIN,.01);
    line(k,o,-a+.24,a-.24,1.845,y+.1);
    // the front: round slats, a glass case for the sweets, a cream top
    run(k,o,c0-.006,c1+.006,0,.12,f-.5,f-.09,INK,WALL,0);
    run(k,o,c0,c1,.06,.42,f-.52,f-.06,WINE,SATIN,.01);
    slats(k,o,c0,c1,.13,.42,f-.06,VELVET);
    run(k,o,c0,c1,.42,.45,f-.54,f-.03,BRASS,METAL,.006);
    run(k,o,c0,c1,.45,.98,f-.54,f-.5,WINE,SATIN,0);
    run(k,o,c0,c1,.68,.695,f-.5,f-.12,CREAM,SATIN,0);
    line(k,o,c0+.02,c1-.02,.972,f-.08);
    line(k,o,c0+.02,c1-.02,.676,f-.1);
    const g=new T.PlaneGeometry(c1-c0,.52,o.R?8:1,1);
    k.gl(g,k.m((c0+c1)/2,.715,f-.045));
    strip(k,o,c0-.03,c1+.02,[[f+.03,.985],[f+.04,1.0],[f+.03,1.02],[f-.56,1.025],[f-.57,1.01],[f-.56,.98]],CREAM,GLOSS);
    for(const x of[c0,c1-.03])run(k,o,x,x+.03,.45,.98,f-.5,f-.04,BRASS,METAL,.006);
    for(const s of[-1,1])side(k,o,s,s*W/2,z0,D/2-.02,WALNUT,'#e4cfae')
  });
  const name='BUTTERED BUOYS',wide=name.length*.15;
  put(k,o,0,0,D/2,()=>k.sign(name,wide,0,2.713,.022+(o.R?wide*wide/8/(o.R-D):0),0,'#ffe2a6',RED));
  // the popcorn machine, on the back counter
  put(k,o,o.machine,.925,y+.29,()=>{
    const w=.92,h=.86,d=.4;
    board(k,w,.07,d,0,.035,0,VELVET,GLOSS,.015);
    board(k,w,.15,d,0,h-.02,0,VELVET,GLOSS,.03);
    for(const x of[-1,1])for(const z of[-1,1])k.cy(.013,.013,h-.12,x*(w/2-.03),h/2,z*(d/2-.03),BRASS,0,10);
    k.gl(new T.BoxGeometry(w-.05,h-.17,d-.05),k.m(0,h/2-.01,0));
    k.bx(w-.1,.012,.03,0,h-.102,.1,'#fff0c8',1);
    k.at(0,.06,0,0,()=>popcorn(k,w-.08,d-.08,90));
    // the kettle
    k.la([[0,-.07],[.06,-.07],[.1,-.03],[.105,.05],[.09,.06],[0,.075]],0,.56,0,STEEL,0,22,METAL);
    k.st([0,.62,0],[0,h-.1,0],.008,BRASS,6);
    k.fine(()=>{
      for(let i=0;i<7;i++)kernel(k,.1+hash(i,7)*.12,.36+i*.03,(hash(i,8)-.5)*.16,.02,i+3);
      k.sign('POPCORN',.6,0,h-.02,d/2+.008,0,'#ffe2a6','#a63a42')
    })
  });
  k.fine(()=>{
    // what it costs. Nothing
    const n=o.R?4:3,q=(W-.5)/n,M=[['POPCORN','SALTY OR SALTIER'],['FIZZY SEA WATER','WITH OR WITHOUT SEA'],['GUMMY SHARKS','THEY BITE BACK'],['HOT DOG','NO DOGS, NO FISH']];
    for(let i=0;i<n;i++)put(k,o,(i-(n-1)/2)*q,0,y+.125,()=>{
      k.sign(M[i][0],q*.8,0,2.25,.004,0,'#ffe2a6','#22343c');
      k.sign(M[i][1],q*.66,0,2.02,.004,0,'#8fc7c4','#22343c')
    });
    // the drinks tap, with cups
    for(const u of o.taps)put(k,o,u,.925,y+.27,()=>{
      board(k,.56,.52,.26,0,.26,-.04,STEEL,METAL,.02);
      board(k,.5,.12,.02,0,.42,.1,'#22343c',SATIN,.01);
      for(let i=0;i<4;i++){
        const x=(i-1.5)*.12,c=[CLAY,OCHRE,TEAL,SAGE][i];
        k.bx(.09,.08,.006,x,.42,.113,c,.25);
        k.cy(.014,.018,.05,x,.32,.09,INK,0,10)
      }
      board(k,.54,.03,.16,0,.015,.09,INK,18,.008);
      for(let i=0;i<3;i++)k.la([[0,0],[.026,0],[.038,.1],[.034,.1],[0,.02]],(i-1)*.14,.03,.09,[CLAY,CREAM,TEAL][i],0,12,SATIN)
    });
    // stacks of tubs and cups
    for(const u of o.cups)put(k,o,u,.925,y+.27,()=>{for(let i=0;i<3;i++)for(let j=0;j<5;j++)k.la([[.036,0],[.058,.13],[.054,.13],[.034,.004]],(i-1)*.14,j*.026,0,(i+j)%2?VELVET:CREAM,0,12,SATIN)});
    // sweets in the glass case
    const m=Math.round((c1-c0)/.62),e=(c1-c0-.1)/m;
    for(let i=0;i<m;i++)for(const[h,z]of[[.45,-.2],[.45,-.36],[.695,-.24],[.695,-.4]])put(k,o,c0+.05+e*(i+.5),h,f+z,()=>sweets(k,e-.06,i*2+(h>.5?3:0)+(z<-.3?1:0)));
    // on top: tubs ready to go, a till, a jar
    for(const[x,c]of[[o.top,CLAY],[o.top+.22,NAVY],[o.top+.44,VELVET]])put(k,o,x,1.022,f-.24,()=>tub(k,0,0,0,1.25,c));
    put(k,o,o.top+1.1,1.02,f-.3,()=>{
      soft(k,.28,.14,.24,0,.07,0,BRASS,{r:.03,puff:0,n:2,kind:METAL});
      slabOf(k,[[-.11,0],[.11,0],[.11,.13],[-.11,.13]],.02,0,.15,-.02,'#1d2c33',SATIN,{rx:-.3})
    });
    for(const x of o.lamps)put(k,o,x,0,f-.25,()=>{
      k.st([0,2.62,0],[0,2.24,0],.006,BRASS,6);
      k.sp(.1,0,2.15,0,'#ffeac0',.95,1,1,1,16);
      k.la([[.05,.06],[.045,.08],[.03,.09]],0,2.17,0,BRASS,0,14,METAL)
    })
  })
}
const AT=(L,z)=>L.map(x=>[x,0,z,PI,'shop']);
// the bar of js/shops.js, in the colors of a pool
const WET={pine:TEAL,deep:'#1f5a66',walnut:'#d9c3a0',seat:OCHRE,name:'THE WET BAR'};
SHOPS.enlist({
  cbig:{n:'Big movie screen',mk:screen,o:{W:BIG.W,D:BIG.D},solid:o=>[[-3.5,3.5,-.48,.42]]},
  snack1:{n:'Snack bar',mk:snacks,does:'shop',uses:()=>AT([-.9,0,.9],1.22),o:{W:3.36,D:2.1,back:.16,counter:.78,machine:-.72,taps:[.3],cups:[1.1],top:-.3,lamps:[-.8,0,.8]},solid:o=>[[-1.68,1.68,-1.05,.82]]},
  snack7:{n:'Curved snack bar',mk:snacks,does:'shop',uses:()=>AT([-1.2,0,1.2,2.4],1.3),o:{R:6.95,W:7.1,D:2.7,counter:.75,gap:.9,machine:0,taps:[1.4,-1.4],cups:[.8,-2.2,2.2],top:-.4,lamps:[-2.1,-1.05,0,1.05,2.1]},
    solid:o=>[[-3.55,3.55,-1.35,-.8],[-2.65,3.55,.2,.79],...ends(7.1,-1.35,1.35)]},
  wet1:{n:'Pool bar',mk:SHOPS.bar,does:'bar',act:'Sit',o:{W:3.36,D:2.3,back:.16,counter:.42,gap:.5,seats:[-.62,.1,.82].map(x=>x-.12),lamps:[-.7,.35],look:WET},
    solid:o=>[[-1.68,1.68,-1.15,-.56],[-1.1,1.6,-.14,.54],...ends(3.36,-1.15,1.15)]},
  wet7:{n:'Curved pool bar',mk:SHOPS.bar,does:'bar',act:'Sit',o:{R:6.95,W:7.1,D:2.7,counter:.5,gap:.9,seats:[-2.2,-1.1,0,1.1,2.2,3.0].map(x=>x-.1),lamps:[-2.1,-.7,.7,2.1],look:WET},
    solid:o=>[[-3.55,3.55,-1.35,-.92],[-2.55,3.55,-.06,.62],...ends(7.1,-1.35,1.35)]}
},{cbig:[8,6,6],snack1:[6,5,2],snack7:[8,7,3],wet1:[5,4,1],wet7:[9,7,2]});
ITEMS.cbig.screen={w:BIG.w,h:BIG.h,y:BIG.y,z:-BIG.D/2+.168};

/* ---- around the theater ---- */
const post=(k,x,z)=>{
  k.la([[0,0],[.15,0],[.155,.012],[.14,.026],[.03,.045],[.02,.07],[.018,.86],[.028,.875],[.03,.9],[.02,.915],[0,.915]],x,0,z,BRASS,0,24,METAL);
  k.sp(.036,x,.945,z,BRASS,0,1,1,1,14)
};
const rope=(k,x0,x1)=>{
  const w=x1-x0;
  tube(k,Array.from({length:9},(_,i)=>{const t=i/8*2-1;return[x0+w*i/8,.86-.2*(1-t*t),0]}),.026,VELVET,{n:9,seg:22,kind:CLOTH});
  for(const x of[x0+.03,x1-.03])k.cy(.032,.032,.06,x,.85,0,BRASS,0,12,0,0,PI/2)
};
ITEMS.ropes={n:'Velvet ropes',w:2.7,d:.32,h:1,mk(k){
  for(const x of[-1.2,0,1.2])post(k,x,0);
  rope(k,-1.2,0);
  rope(k,0,1.2)
}};
ITEMS.carpet={n:'Red carpet',w:1.1,d:4.4,h:.02,flat:1,mk(k){
  k.rb(1.1,.014,4.4,.006,0,.008,0,VELVET,0,0,CLOTH);
  for(const s of[-1,1])k.bx(.03,.002,4.36,s*.5,.0165,0,BRASS,0,0,0,0,METAL);
  // small lights down both edges
  for(let i=0;i<8;i++)for(const s of[-1,1])k.bx(.05,.012,.05,s*.535,.012,-1.95+i*.557,GLOW,.95)
}};
ITEMS.ticket={n:'Ticket booth',w:1.3,d:1.3,h:2.6,round:1,mk(k){
  // a round booth with a striped roof and lamps all round
  k.la([[.58,0],[.6,.02],[.6,.12],[.57,.14],[.57,.94],[.64,.97],[.64,1.01],[0,1.01]],0,0,0,VELVET,0,40,GLOSS);
  k.la([[.602,.02],[.606,.03],[.606,.11],[.602,.12]],0,0,0,INK,0,40);
  for(let i=0;i<20;i++){const a=i/20*TAU;k.st([S(a)*.575,.17,C(a)*.575],[S(a)*.575,.91,C(a)*.575],.014,i%2?'#c24a52':BRASS,6)}
  k.la([[.642,.965],[.652,.975],[.652,1.005],[.642,1.015]],0,0,0,BRASS,0,40,METAL);
  for(let i=0;i<6;i++){const a=(i+.5)/6*TAU;k.cy(.017,.017,.98,S(a)*.55,1.5,C(a)*.55,BRASS,0,10)}
  k.gl(new T.CylinderGeometry(.55,.55,.96,30,1,true,PI/6,TAU-PI/3),k.m(0,1.5,0));
  // the roof
  for(let i=0;i<16;i++)k.add(new T.LatheGeometry([[.74,2.06],[.72,2.1],[.4,2.36],[.09,2.5],[.0,2.52]].map(p=>new T.Vector2(...p)),3,i*TAU/16,TAU/16),i%2?CREAM:VELVET,0,k.m(0,0,0),CLOTH);
  k.la([[.55,1.98],[.7,1.98],[.72,2.0],[.72,2.09],[.68,2.1],[.55,2.0]],0,0,0,WINE,0,40);
  k.la([[0,1.985],[.6,1.985]],0,0,0,CREAM,0,30);
  k.sp(.05,0,2.55,0,BRASS,0,1,1,1,14);
  k.cy(.16,.16,.012,0,1.975,0,'#ffeac0',.95,20);
  k.fine(()=>{
    for(let i=0;i<30;i++){const a=i/30*TAU;k.sp(.017,S(a)*.725,2.045,C(a)*.725,i%2?GLOW:'#ffc98a',.95,1,1,1,8)}
    k.sign('ADMIT ONE',.86,0,1.86,.6,0,'#ffe2a6','#6e2530');
    k.sign('TICKETS: FREE. SEATS: DAMP',.8,0,.58,.597,0,CREAM,'#6e2530');
    // a roll of tickets, a bell and a small lamp
    k.cy(.06,.06,.05,-.2,1.07,.38,OCHRE,0,20,0,0,PI/2);
    k.bx(.045,.003,.16,-.2,1.014,.47,OCHRE);
    k.la([[.05,0],[.05,.01],[.044,.03],[.02,.045],[0,.047]],.22,1.012,.42,BRASS,0,18,METAL);
    k.sp(.01,.22,1.067,.42,BRASS,0,1,1,1,8);
    // a stool inside
    k.cy(.16,.16,.05,0,1.05,-.15,WALNUT,0,20)
  })
}};
ITEMS.reels={n:'Old film projector',w:.85,d:.95,h:1.85,mk(k){
  for(let i=0;i<3;i++){const a=i*TAU/3+PI/6;k.st([S(a)*.07,1.0,C(a)*.07],[S(a)*.38,.02,C(a)*.38],.022,OAK,10);k.sp(.03,S(a)*.38,.025,C(a)*.38,INK,0,1,.7,1,10)}
  k.to(.2,.01,0,.5,0,BRASS,0,PI/2,0,TAU,26);
  board(k,.24,.06,.3,0,1.03,0,BRASS,METAL,.02);
  soft(k,.24,.34,.5,0,1.24,-.02,'#39474d',{r:.04,puff:0,n:2,kind:GLOSS});
  k.cy(.07,.08,.12,0,1.26,.28,BRASS,0,22,PI/2);
  k.cy(.052,.06,.12,0,1.26,.38,INK,0,20,PI/2);
  k.cy(.048,.048,.01,0,1.26,.441,'#fff0c8',1,20,PI/2);
  // two reels
  for(const[y,z,r]of[[1.62,.16,.2],[1.6,-.24,.2]])k.at(-.14,y,z,PI/2,()=>{
    for(const s of[-.03,.03])k.to(r,.012,0,0,s,STEEL,0,0,0,TAU,30);
    k.cy(r*.8,r*.8,.045,0,0,0,'#4a3430',0,26,PI/2);
    k.cy(.035,.035,.08,0,0,0,BRASS,0,14,PI/2);
    k.fine(()=>{for(let i=0;i<5;i++){const a=i*TAU/5;for(const s of[-.03,.03])k.st([S(a)*.03,C(a)*.03,s],[S(a)*r,C(a)*r,s],.01,STEEL,6)}})
  });
  k.st([-.1,1.4,.1],[-.1,1.62,.16],.014,STEEL,8);
  k.st([-.1,1.4,-.18],[-.1,1.6,-.24],.014,STEEL,8);
  k.fine(()=>{
    k.cy(.05,.05,.015,.13,1.24,-.05,BRASS,0,18,0,0,PI/2);
    k.st([.14,1.24,-.05],[.2,1.16,-.05],.008,BRASS,6);
    k.sp(.018,.2,1.15,-.05,WALNUT,0,1,1,1,8);
    for(let i=0;i<5;i++)k.bx(.004,.016,.2,.122,1.32+i*.022,-.1,INK)
  })
}};

/* ---- around the pool ---- */
const TUB={r:.86,y:.78};
ITEMS.hottub={n:'Hot tub',w:2.3,d:2.3,h:1,round:1,does:'pool',act:'Sit',seat:[0,.42,-.6,0],tub:TUB,
  uses:[0,1,2,3].map(i=>{const a=i*PI/2+PI/4;return[S(a)*.62,0,C(a)*.62,a+PI,'soak',.42]}),mk(k){
  // staves held by brass bands, a stone rim, steps up to it
  for(let i=0;i<34;i++){const a=i/34*TAU;k.bx(.196,.83,.05,S(a)*1.05,.415,C(a)*1.05,[OAK,'#b3844f','#cc9f6b'][i%3],0,a,0,0,WOOD)}
  for(const y of[.16,.68])k.to(1.085,.016,0,y,0,BRASS,0,PI/2,0,TAU,48);
  // from the outside over the rim and down the inside: a shape turned the other way round shows only its back
  k.la([[1.02,.835],[1.115,.835],[1.13,.86],[1.125,.885],[1.1,.9],[.89,.9],[.868,.89],[TUB.r,.865],[TUB.r,.02]],0,0,0,'#d9d2c0',0,44,WALL);
  k.cy(TUB.r,TUB.r,.04,0,.03,0,'#7cc5c8',0,40);
  k.la([[TUB.r,.34],[.52,.34],[.5,.32],[.5,.05]],0,0,0,'#a9dad6',0,40,WALL);
  k.to(TUB.r-.012,.012,0,.68,0,GLOW,.95,PI/2,0,TAU,40);
  k.fine(()=>{
    // foam, a rubber duck, two glasses and a towel
    for(let i=0;i<46;i++){const a=i*2.4,q=.46*Math.sqrt(i/46);k.sp(.03+hash(i,2)*.03,S(a)*q,TUB.y,C(a)*q,'#f4fbfa',.12,1,.45,1,8)}
    k.at(.3,TUB.y+.03,.42,.7,()=>{
      k.sp(.075,0,.02,0,'#f2c53d',0,1,.75,1.25,14);
      k.sp(.045,0,.1,.055,'#f2c53d',0,1,1,1,12);
      k.sp(.018,0,.095,.105,CLAY,0,1.2,.5,1.2,8);
      for(const s of[-1,1])k.sp(.007,s*.02,.115,.092,INK,0,1,1,1,6)
    });
    for(const a of[2.2,2.45])k.la([[0,0],[.026,0],[.004,.012],[.004,.07],[.03,.1],[.034,.15],[.031,.15],[0,.1]],S(a)*.99,.9,C(a)*.99,a>2.3?'#e6b0a0':'#ecd9a0',.1,14,GLOSS);
    // three rolled towels lying along the rim
    k.at(S(-.9)*1.0,.9,C(-.9)*1.0,-.9,()=>{for(let i=0;i<3;i++)k.cy(.052,.052,.3,0,.052+(i==2?.088:0),i<2?(i-.5)*.106:0,[BLUSH,CREAM,TEAL][i],0,14,PI/2,0,PI/2)})
  });
  for(const[h,z]of[[.22,1.45],[.5,1.24]])k.at(0,0,0,0,()=>k.rb(.8,.05,.26,.015,0,h,z-.12,OAK,0,0,WOOD));
  for(const s of[-.36,.36])k.rb(.05,.5,.3,.015,s,.25,1.2,WALNUT,0,0,WOOD)
}};
ITEMS.cabana={n:'Cabana',w:2.3,d:1.7,h:2.5,act:'Sit',seat:[0,.42,.1,0],mk(k){
  // a wide daybed under a striped roof, with curtains tied back
  for(const x of[-1.1,1.1])for(const[z,h]of[[-.78,2.36],[.78,2.16]])board(k,.06,h,.06,x,h/2,z,WHITE,WOOD,.012);
  for(const x of[-1.1,1.1])k.st([x,2.33,-.78],[x,2.13,.78],.024,WHITE,8);
  canopy(k,2.36,2.42,-.86,2.2,.92,.16,TEAL,CREAM,10);
  board(k,2.0,.2,1.36,0,.2,-.02,WHITE,WOOD,.02);
  board(k,1.9,.09,1.24,0,.05,-.02,INK,SATIN,.01);
  for(const s of[-1,1])soft(k,.96,.16,1.28,s*.485,.38,-.02,CREAM,{r:.06,puff:.025});
  soft(k,1.94,.42,.18,0,.66,-.58,CREAM,{r:.07,puff:.025});
  for(const[x,z]of[[-1.1,-.78],[1.1,-.78],[-1.1,.78],[1.1,.78]]){
    const s=Math.sign(x);
    for(let i=0;i<3;i++)k.la([[.045,0],[.055,.5],[.028,1.0],[.05,1.5],[.05,1.98],[0,1.98]],x-s*(.02+i*.06),.1,z+(i%2)*.03,WHITE,0,10,CLOTH);
    k.to(.075,.012,x-s*.07,1.1,z,TEAL,0,PI/2,0,TAU,16)
  }
  k.fine(()=>{
    for(const[x,c,r]of[[-.7,TEAL,.2],[-.36,CLAY,-.15],[.6,OCHRE,.12]])soft(k,.38,.34,.12,x,.66,-.42,c,{r:.05,puff:.03,n:3,ry:r,rx:-.2});
    board(k,.5,.025,.34,.45,.48,.2,OAK,WOOD,.03);
    k.la([[0,0],[.09,0],[.14,.05],[.134,.055],[.08,.012],[0,.012]],.52,.493,.2,WHITE,0,22,SATIN);
    for(let i=0;i<6;i++)k.sp(.034,.52+S(i*2.1)*.055,.545+(i>4?.03:0),.2+C(i*2.1)*.055,['#e08a35','#cf4a35','#a9bf55'][i%3],0,1,.92,1,10);
    k.la([[0,0],[.03,0],[.036,.12],[.032,.12],[0,.02]],.3,.493,.22,'#f0b46a',.1,14,GLOSS);
    // a lantern
    k.st([0,2.24,.0],[0,2.02,0],.005,BRASS,5);
    k.la([[.05,0],[.075,.05],[.075,.14],[.03,.19],[0,.2]],0,1.83,0,BRASS,0,14,METAL);
    k.sp(.055,0,1.89,0,'#ffeac0',.95,1,1,1,12)
  })
}};
// the scalloped edge of one panel of a parasol: three round flaps in one strip of cloth, seen from both sides.
// It follows the two straight pieces the panel is made of
function frill(k,r,y,a0,w,c){
  const n=24,p=[],N=[],u=[],at=t=>{
    const q=Math.min(1,Math.floor(t*2)),f=t*2-q,A=a0+w*q/2,B=a0+w*(q+1)/2;
    return[(S(A)*(1-f)+S(B)*f)*r,(C(A)*(1-f)+C(B)*f)*r]
  },low=t=>y-.045-.075*Math.sqrt(Math.max(0,1-Math.pow(((t*3)%1)*2-1,2)));
  for(let i=0;i<n;i++){
    const s=i/n,e=(i+1)/n,[x,z]=at(s),[X,Z]=at(e-1e-6),h=low(s),H=low(e-1e-6),m=a0+w*(s+e)/2;
    for(const d of[1,-1]){
      const o=d>0?.004:-.004,ox=S(m)*o,oz=C(m)*o,L=[[x,h,z,s],[X,H,Z,e],[X,y,Z,e],[x,h,z,s],[X,y,Z,e],[x,y,z,s]];
      if(d<0)L.reverse();
      for(const v of L){p.push(v[0]+ox,v[1],v[2]+oz);N.push(S(m)*d,0,C(m)*d);u.push(v[3]*w*r,v[1])}
    }
  }
  const g=new T.BufferGeometry;
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('normal',new T.Float32BufferAttribute(N,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(u,2));
  k.add(g,c,0,null,CLOTH)
}
// `brim`: the top is this much wider than the foot, so it keeps that far from a wall
ITEMS.parasol={n:'Parasol table',w:.8,d:.8,h:2.5,round:1,brim:1.27,mk(k){
  k.la([[0,0],[.26,0],[.27,.02],[.25,.06],[.06,.08],[0,.08]],0,0,0,'#d9d2c0',0,28,WALL);
  k.cy(.024,.024,2.41,0,1.205,0,OAK,0,12);
  k.la([[0,.66],[.38,.66],[.4,.675],[.4,.695],[.385,.705],[0,.705]],0,0,0,WHITE,0,36,WOOD);
  // eight panels in two colors, and a scalloped edge that hangs from them in one piece
  const n=8,P=[[1.22,2.06],[1.2,2.1],[.85,2.24],[.45,2.35],[0,2.42]].map(p=>new T.Vector2(...p));
  for(let i=0;i<n;i++){
    const a=i*TAU/n;
    k.add(new T.LatheGeometry(P,2,a,TAU/n),i%2?CREAM:CLAY,0,k.m(0,0,0),CLOTH);
    k.add(new T.LatheGeometry(P.map(p=>new T.Vector2(p.x,p.y-.012)).reverse(),2,a,TAU/n),i%2?CREAM:CLAY,0,k.m(0,0,0),CLOTH);
    k.st([0,2.02,0],[S(a)*.8,2.244,C(a)*.8],.009,OAK,6);
    frill(k,1.22,2.065,a,TAU/n,i%2?CREAM:CLAY)
  }
  k.fine(()=>{
    k.sp(.04,0,2.45,0,BRASS,0,1,1,1,12);
    for(const[x,z,c]of[[.2,.1,'#f0a24a'],[-.18,.16,'#e2577f']]){
      k.la([[0,0],[.03,0],[.004,.01],[.004,.05],[.045,.09],[.04,.16],[.036,.16],[0,.08]],x,.705,z,c,.1,14,GLOSS);
      k.st([x,.8,z],[x+.04,.95,z+.01],.004,WHITE,5)
    }
    board(k,.17,.03,.12,-.02,.72,-.2,NAVY,SATIN,.006)
  })
}};
ITEMS.guard={n:"Lifeguard's chair",w:1.15,d:1.3,h:2.6,act:'Sit',seat:[0,1.3,-.1,0],mk(k){
  // tall, white, and rarely needed: nobody here can sink any deeper
  for(const x of[-1,1]){
    k.st([x*.5,0,.55],[x*.36,1.5,.16],.032,WHITE,10);
    k.st([x*.5,0,-.55],[x*.36,2.1,-.36],.032,WHITE,10);
    k.st([x*.44,.62,.4],[x*.45,.62,-.49],.02,WHITE,8);
    board(k,.07,.04,.62,x*.37,1.52,-.08,OAK,WOOD,.015)
  }
  for(let i=0;i<5;i++)board(k,.94-i*.055,.035,.09,0,.2+i*.23,.5-i*.06,OAK,WOOD,.01);
  board(k,.74,.05,.56,0,1.22,-.08,OAK,WOOD,.015);
  soft(k,.66,.09,.48,0,1.29,-.07,CLAY,{r:.04,puff:.02,n:3});
  for(let i=0;i<4;i++)board(k,.7,.1,.025,0,1.5+i*.15,-.27-i*.028,i%2?CLAY:WHITE,WOOD,.012);
  k.fine(()=>{
    // a ring on a peg, a whistle and a pair of binoculars
    k.st([-.424,1.02,-.462],[.424,1.02,-.462],.02,WHITE,8);
    k.st([0,1.0,-.46],[0,1.0,-.6],.012,OAK,8);
    for(let i=0;i<12;i++)k.add(new T.TorusGeometry(.2,.055,9,5,TAU/12),i%3?WHITE:CLAY,0,k.m(0,.82,-.53,0,0,i/12*TAU),GLOSS);
    k.st([.4,1.5,.15],[.42,1.28,.2],.004,CLAY,5);
    k.sp(.022,.42,1.26,.2,BRASS,0,1.3,1,1,8);
    for(const s of[-1,1])k.cy(.028,.034,.12,-.37+s*.03,1.58,.0,INK,0,12,PI/2);
    k.sign('NO RUNNING. NO SHARKS',.62,0,1.06,.255,0,CREAM,'#c65f3f')
  })
}};
ITEMS.floats={n:'Floats and rings',w:1.7,d:.75,h:1.9,mk(k){
  for(const x of[-.8,.8]){board(k,.05,1.8,.05,x,.9,-.24,OAK,WOOD,.012);board(k,.06,.05,.62,x,.03,0,OAK,WOOD,.012);k.st([x,.06,.26],[x,.6,-.22],.016,OAK,8)}
  for(const y of[.34,1.74])board(k,1.62,.05,.05,0,y,-.24,OAK,WOOD,.012);
  // rings hung on pegs
  const ring=(x,y,r,a,b,z=-.12)=>{for(let i=0;i<10;i++)k.add(new T.TorusGeometry(r,r*.32,9,5,TAU/10),i%2?a:b,0,k.m(x,y,z,0,0,i/10*TAU),GLOSS)};
  ring(-.5,1.38,.21,CLAY,CREAM);
  ring(.06,1.38,.21,TEAL,CREAM);
  ring(.58,1.4,.17,OCHRE,OCHRE);
  k.fine(()=>{
    // the yellow one is a doughnut
    ring(.58,1.415,.17,BLUSH,BLUSH,-.098);
    for(let i=0;i<18;i++){const a=i*2.4,q=.17+(hash(i,1)-.5)*.05;k.bx(.02,.007,.007,.58+S(a)*q,1.415+C(a)*q,-.04,[CREAM,TEAL,CLAY,OCHRE][i%4],0,0,0,a)}
    // balls in the bin
    for(const[x,z,r,c]of[[-.55,.1,.17,CLAY],[.58,.12,.15,NAVY]])for(let i=0;i<6;i++)k.add(new T.SphereGeometry(r,5,12,i/6*TAU,TAU/6),i%2?WHITE:c,0,k.m(x,r,z,.5,0,.4),GLOSS)
  });
  // a flamingo to float on
  const PINK='#ee8fa3';
  k.to(.26,.1,.02,.42,.08,PINK,0,PI/2,0,TAU,30);
  tube(k,[[.02,.44,.32],[.02,.66,.42],[.02,.88,.36],[.02,.98,.26],[.02,.93,.38],[.02,.84,.44]],.055,PINK,{n:10,seg:26,kind:GLOSS});
  k.sp(.05,.02,.81,.455,INK,0,.7,1.3,.8,10);
  for(const s of[-1,1])k.sp(.014,.02+s*.05,.94,.36,INK,0,1,1,1,8);
  k.sp(.13,.02,.5,-.2,PINK,0,1,.8,.7,12)
}};
/* ---- a pool shaped like a U, round an elevator. `s` goes along the middle of the water from one end to the other, `o` to the side,
   and is more towards the outside. The two ends point to -z, and that is also the way in to the elevator ---- */
const U={R:4.85,w:1.85,t:.3,leg:3.2,y:.78},BEND=U.R*PI/2,LONG=BEND+U.leg;
const along=(s,o=0)=>{
  const q=Math.abs(s),e=Math.sign(s)||1;
  if(q>BEND)return[e*(U.R+o),BEND-q,e*PI/2];
  return[S(s/U.R)*(U.R+o),C(s/U.R)*(U.R+o),s/U.R]
};
// a band that follows it, with this outline: [o, y], going round
function sweep(k,P,c,kd=SATIN,g=0,ends=1){
  const n=44,p=[],N=[],u=[],m=P.length,L=Array.from({length:n+1},(_,i)=>-LONG+LONG*2*i/n);
  // corners exactly where the legs begin
  for(const e of[-1,1])L[L.reduce((b,v,i)=>Math.abs(v-e*BEND)<Math.abs(L[b]-e*BEND)?i:b,0)]=e*BEND;
  const put=(s,[o,y],a,b)=>{const[x,z,r]=along(s,o);p.push(x,y,z);N.push(S(r)*a,b,C(r)*a);u.push(s,o+y)};
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){
    const A=P[j],B=P[(j+1)%m],l=Math.hypot(B[0]-A[0],B[1]-A[1]),a=(B[1]-A[1])/l,b=-(B[0]-A[0])/l;
    for(const[s,q]of[[0,A],[1,A],[1,B],[0,A],[1,B],[0,B]])put(L[i+s],q,a,b)
  }
  const G=new T.BufferGeometry;
  G.setAttribute('position',new T.Float32BufferAttribute(p,3));
  G.setAttribute('normal',new T.Float32BufferAttribute(N,3));
  G.setAttribute('uv',new T.Float32BufferAttribute(u,2));
  k.add(G,c,g,null,kd)
}
const block=(a,b,y0,y1)=>[[b,y0],[b,y1],[a,y1],[a,y0]];
// what swimmers follow: a long loop in one half of the U, at an even pace
const LAPS=[-1,1].map(e=>{
  const at=w=>along(e*4.9+4.1*S(w),.25+.6*C(w)),L=[[0,0]];
  for(let i=1,d=0;i<=160;i++){const a=at((i-1)/160*TAU),b=at(i/160*TAU);d+=Math.hypot(a[0]-b[0],a[1]-b[1]);L.push([d,i/160*TAU])}
  return{at,L,all:L[160][0]}
});
const lap=(i,d)=>{
  const q=LAPS[i%2],v=((d+(i>>1)*q.all/2)%q.all+q.all)%q.all,j=Math.max(1,q.L.findIndex(a=>a[0]>=v)),[a,b]=[q.L[j-1],q.L[j]],
    w=a[1]+(b[1]-a[1])*(v-a[0])/(b[0]-a[0]),p=q.at(w),n=q.at(w+.03);
  return[p[0],p[1],Math.atan2(n[0]-p[0],n[1]-p[1])]
};
ITEMS.upool={n:'U-shaped pool',w:13.4,d:13.4,h:1.05,big:1,built:1,does:'pool',act:'Sit',seat:[S(.5)*3.55,.42,C(.5)*3.55,.5],
  lap,water:y=>{
    const q=new T.BufferGeometry,p=[],u=[],n=60,i=U.w-U.t+.02,put=(s,o)=>{const[x,z]=along(s,o);p.push(x,y,z);u.push(x/5,-z/3.4)};
    for(let j=0;j<n;j++){
      const a=(-1+2*j/n)*(LONG-U.t+.02),b=(-1+2*(j+1)/n)*(LONG-U.t+.02);
      for(const[s,o]of[[a,i],[b,i],[b,-i],[a,i],[b,-i],[a,-i]])put(s,o)
    }
    q.setAttribute('position',new T.Float32BufferAttribute(p,3));
    q.setAttribute('uv',new T.Float32BufferAttribute(u,2));
    return q
  },
  uses:[0,1,2,3].map(i=>{const[x,z,r]=lap(i,0);return[x,0,z,r,'crawl',.7,i]}).concat([-9.4,-6.6,-3.4,-1.2,1.2,3.4,6.6,9.4].map(s=>{const[x,z,r]=along(s,-1.3);return[x,0,z,r,'soak',.42]})),
  pts:Array.from({length:31},(_,i)=>i/15-1).flatMap(v=>[-U.w,0,U.w].map(o=>along(v*LONG,o).slice(0,2))),
  arc(x,z,g=0){
    if(z<-U.leg-g)return false;
    return Math.abs((z>0?Math.hypot(x,z):Math.abs(x))-U.R)<U.w+g
  },
  mk(k){
    const{w,t}=U,STONE='#d9d2c0',TILE='#8fc7c4',IN='#a9dad6';
    // walls, floor and rim
    for(const e of[-1,1]){
      const a=e>0?w-t:-w,b=e>0?w:-w+t;
      sweep(k,block(a,b,0,.85),TILE,WALL);
      sweep(k,[[b+.03-(e<0?.0:0),.84],[b+.035,.88],[b+.02,.92],[a-.02,.92],[a-.035,.88],[a-.03,.84]],STONE,WALL);
      sweep(k,block(e>0?w-t-.016:-w+t-.004,e>0?w-t+.004:-w+t+.016,.69,.72),GLOW,SATIN,.9)
    }
    sweep(k,block(-w+t,w-t,.02,.05),'#7cc5c8',WALL);
    sweep(k,block(-w+t,-w+t+.5,.04,.34),IN,WALL);
    for(const e of[-1,1]){
      const x=e*U.R,z=-U.leg+t/2;
      k.bx(w*2-t*2+.06,.836,t,x,.42,z,TILE,0,0,0,0,WALL);
      k.rb(w*2+.06,.08,t+.07,.03,x,.88,z-.01,STONE,0,0,WALL);
      k.bx(w*2-t*2,.03,.016,x,.705,z+t/2+.004,GLOW,.9)
    }
    // wood all the way round, one board at a time
    const plank=(x,z,r,i)=>k.bx(.225,.8,.03,x,.42,z,i%3?OAK:'#b3844f',0,r,0,0,WOOD);
    for(const o of[w,-w]){
      const len=(U.R+o)*PI/2+U.leg,n=Math.round(len*2/.255);
      for(let i=0;i<n;i++){
        // even steps along this side, not along the middle
        const v=-len+(i+.5)*len*2/n,q=Math.abs(v),b=(U.R+o)*PI/2,s=Math.sign(v)*(q<b?q/(U.R+o)*U.R:q-b+BEND),[x,z,r]=along(s,o+Math.sign(o)*.005);
        plank(x,z,r,i)
      }
    }
    for(const e of[-1,1])for(let i=0;i<15;i++)plank(e*U.R-w+.13+i*.247,-U.leg-.005,0,i);
    // ladders over the outer rim, and one at each end
    const ladder=(x,z,r)=>k.at(x,0,z,r,()=>{
      for(const a of[-.24,.24])k.pipe([[a,.1,.35],[a,.98,.35],[a,1.12,.23],[a,1.12,-.3],[a,.98,-.42],[a,.2,-.42]],.02,STEEL);
      for(const y of[.32,.62]){k.rb(.46,.03,.09,.01,0,y,.34,OAK,0,0,WOOD);k.rb(.46,.03,.09,.01,0,y,-.42,WHITE)}
    });
    for(const s of[-7,-2.4,2.4,7]){const[x,z,r]=along(s,w-.15);ladder(x,z,r)}
    for(const e of[-1,1])ladder(e*U.R,-U.leg+.15,PI);
    const[bx,bz,br]=along(0,w-.1);
    k.at(bx,.9,bz,br+PI,()=>VENUES.springboard(k));
    k.fine(()=>{
      // lines on the floor, things that float, towels on the rim
      for(const o of[-.35,.55])sweep(k,block(o,o+.07,.05,.056),'#3f8d9c');
      const ring=(s,o,c)=>{const[x,z]=along(s,o);for(let i=0;i<12;i++)k.add(new T.TorusGeometry(.27,.085,9,5,TAU/12),i%3?CREAM:c,0,k.m(x,U.y+.03,z,PI/2,0,i/12*TAU),GLOSS)};
      ring(-1.6,1.1,CLAY);
      ring(8.6,1.05,TEAL);
      const ball=(s,o,r,c)=>{const[x,z]=along(s,o);for(let i=0;i<6;i++)k.add(new T.SphereGeometry(r,5,12,i/6*TAU,TAU/6),i%2?WHITE:c,0,k.m(x,U.y+.08,z,.4,0,.3),GLOSS)};
      ball(-8.9,1,.16,NAVY);
      ball(5.2,-.95,.13,OCHRE)
    })
  }
};
VENUES.COST.upool=[14,14,2];
VENUES.TABS.fun.push('upool');

/* ---- the lobby of the theater: a giant rug, a round velvet seat to wait on, and walls of posters ---- */
ITEMS.rugstar={n:'Giant round rug',w:6.6,d:6.6,h:.03,flat:1,round:1,mk(k){
  const ring=(r0,r1,c,y,n=72)=>k.add(new T.RingGeometry(r0,r1,n).rotateX(-PI/2),c,0,k.m(0,y,0),CLOTH);
  k.cy(3.3,3.3,.012,0,.006,0,WINE,0,72);
  ring(3.12,3.2,BRASS,.0145);
  ring(2.42,3.02,INK,.0145);
  ring(2.3,2.36,BRASS,.0145);
  ring(0,2.24,'#7d2c36',.0145);
  k.cy(3.29,3.29,.013,0,.0065,0,WINE,0,72);
  // holes along the edge, like a strip of film
  for(let i=0;i<36;i++){const a=i/36*TAU;k.add(new T.PlaneGeometry(.2,.28).rotateX(-PI/2),CREAM,0,k.m(S(a)*2.72,.017,C(a)*2.72,0,a),CLOTH)}
  // a star with sixteen points, light on one side and dark on the other
  for(let i=0;i<16;i++)for(const s of[-1,1]){
    const a=i*TAU/16,r=i%2?1.35:2.12,b=a+s*TAU/32,P=[[0,0],[S(a)*r,C(a)*r],[S(b)*.62,C(b)*.62]],g=new T.BufferGeometry;
    if(s>0)P.reverse();
    g.setAttribute('position',new T.Float32BufferAttribute(P.reverse().flatMap(([x,z])=>[x,.0175+(i%2?0:.0015),z]),3));
    g.setAttribute('normal',new T.Float32BufferAttribute([0,1,0,0,1,0,0,1,0],3));
    g.setAttribute('uv',new T.Float32BufferAttribute(P.flat(),2));
    k.add(g,s>0?(i%2?'#c98a4a':OCHRE):i%2?'#8a5a32':'#a87a2e',0,null,CLOTH)
  }
}};
ITEMS.borne={n:'Round velvet seat',w:2.5,d:2.5,h:2.1,round:1,act:'Sit',seat:[0,.47,.9,0],mk(k){
  k.la([[0,0],[1.1,0],[1.1,.1],[0,.1]],0,0,0,INK,0,44);
  k.la([[1.08,.1],[1.2,.13],[1.2,.3],[0,.3]],0,0,0,WINE,0,44,CLOTH);
  k.la([[1.205,.27],[1.22,.285],[1.205,.3]],0,0,0,BRASS,0,44,METAL);
  k.la([[1.14,.3],[1.24,.36],[1.24,.43],[1.16,.49],[.6,.5],[0,.5]],0,0,0,VELVET,0,48,CLOTH);
  // the back leans out, buttoned
  k.la([[.62,.48],[.56,.6],[.44,1.05],[.42,1.12],[.36,1.17],[0,1.17]],0,0,0,VELVET,0,44,CLOTH);
  k.la([[0,1.16],[.4,1.16],[.41,1.18],[.4,1.2],[0,1.2]],0,0,0,WALNUT,0,40,WOOD);
  // on top a gold lantern fish on a stand
  k.la([[0,1.2],[.16,1.2],[.17,1.22],[.05,1.27],[.028,1.34],[.022,1.55],[0,1.55]],0,0,0,BRASS,0,24,METAL);
  k.sp(.24,0,1.72,0,BRASS,0,1.2,.95,.62,24);
  slabOf(k,[[-.24,1.72],[-.46,1.88],[-.4,1.72],[-.46,1.56]],.035,0,0,0,BRASS,METAL);
  tube(k,[[.06,1.92,0],[.16,2.06,0],[.34,2.06,0],[.42,1.93,0]],.013,BRASS,{n:7});
  k.sp(.055,.42,1.89,0,'#ffe9a8',1,1,1,1,14);
  k.fine(()=>{
    for(const s of[-1,1]){k.sp(.045,.13,1.78,s*.125,CREAM,0,1,1,.6,12);k.sp(.02,.145,1.785,s*.148,INK,0,1,1,.6,8)}
    for(const[y,r]of[[.72,.535],[.92,.48]])for(let i=0;i<14;i++){const a=(i+(y>.8?.5:0))/14*TAU;k.sp(.016,S(a)*r,y,C(a)*r,WINE,0,1,1,1,6)}
    for(let i=0;i<8;i++){const a=i/8*TAU;k.st([S(a)*.62,.5,C(a)*.62],[S(a)*1.17,.497,C(a)*1.17],.007,WINE,5)}
    tub(k,S(2.2)*.86,.5,C(2.2)*.86,.9,VELVET)
  })
}};
// a frame with a poster in it. The picture itself comes from js/reels.js, through js/game/shows.js
const POST={w:1.0,h:1.5};
const framed=(k,x,y,z,s)=>k.at(x,y,z,s>0?0:PI,()=>{
  board(k,POST.w+.16,POST.h+.16,.03,0,0,.012,INK,SATIN,.02);
  for(const q of[-1,1])k.bx(.035,POST.h+.1,.03,q*(POST.w/2+.03),0,.026,BRASS,0,0,0,0,METAL);
  for(const q of[-1,1])k.bx(POST.w+.095,.035,.03,0,q*(POST.h/2+.03),.026,BRASS,0,0,0,0,METAL);
  // a picture light
  k.st([0,POST.h/2+.05,.02],[0,POST.h/2+.14,.14],.009,BRASS,6);
  k.cy(.022,.022,.52,0,POST.h/2+.14,.15,BRASS,0,10,0,0,PI/2);
  k.bx(.46,.01,.02,0,POST.h/2+.12,.15,'#fff0c8',1)
});
const three=(y,z,a)=>[0,1,2].map(i=>[(i-1)*1.24,y,z,z>0?0:PI,(a+i)%4]);
ITEMS.pwall={n:'Wall of posters',w:4,d:.36,h:2.96,built:1,posters:[...three(1.5,.14,0),...three(1.5,-.14,1)],mk(k){
  // it reaches the ceiling, with a dark foot and a lit band at the top
  board(k,3.9,2.7,.2,0,1.5,0,WINE,CLOTH,.01);
  board(k,4,.2,.32,0,.1,0,INK,SATIN,.015);
  board(k,4,.16,.32,0,2.88,0,WALNUT,WOOD,.015);
  for(const s of[-1,1]){
    k.bx(3.94,.014,.014,0,.21,s*.15,BRASS,0,0,0,0,METAL);
    k.bx(3.9,.012,.016,0,2.795,s*.14,GLOW,.95);
    k.cy(.07,.07,2.6,s*1.95,1.5,0,WALNUT,0,16);
    for(let i=0;i<3;i++)framed(k,(i-1)*1.24,1.5,s*.1,s)
  }
}};
ITEMS.pframe={n:'Movie posters',w:2.5,d:.3,h:2.1,posters:[[-.62,1.12,.09,0,1],[.62,1.12,.09,0,2]],mk(k){
  board(k,2.44,1.86,.09,0,1.12,0,WINE,CLOTH,.02);
  board(k,2.5,.06,.13,0,2.07,0,WALNUT,WOOD,.015);
  board(k,2.5,.16,.13,0,.14,0,WALNUT,WOOD,.015);
  for(const s of[-1,1]){board(k,.07,.06,.3,s*1.1,.03,0,INK,SATIN,.012);framed(k,s*.62,1.12,.045,1)}
}};
const COST={rugstar:[3,2,0],borne:[3,3,1],pwall:[5,4,1],pframe:[2,2,1],ropes:[1,1,1],carpet:[1,1,0],ticket:[3,3,1],reels:[2,1,2],hottub:[4,5,2],cabana:[3,4,0],parasol:[1,2,0],guard:[3,1,0],floats:[1,2,0]};
Object.assign(VENUES.COST,COST);
VENUES.TABS.fun.push(...Object.keys(COST));
return{COST}
})();
