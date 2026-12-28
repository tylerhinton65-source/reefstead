/* What stands and hangs in a monorail station: benches, ticket machines, a coffee bar, plants, a shoal of brass fish, and the frames
   of the timetables. Same directions as js/station.js: along the station is z, the platform is UP higher.
   PARTS: `box` is [x, z, half width, half depth] on the floor, which people walk round. js/game/mono.js leaves a part out where you
   already have furniture of your own. js/game/boards.js writes on the timetables. */
const HALLKIT=(()=>{
const T=THREE,PI=Math.PI,TAU=PI*2,S=Math.sin,C=Math.cos;
const {STL,DRK,COR,AMB,CRM,LIM}=MODELS.C,{UP}=STATIONKIT,{ITEMS}=ROOMS;
const PEARL='#e6eceb',GRAY='#aab8bc',SLATE='#33454d',NAVY='#0d2a34',MINT='#7ff0d0',WARM='#ffdfa8',OAK='#c0925f',WALNUT='#75503a',BRASS='#d0a556';
const plant=(k,t,x,y,z,ry=0)=>k.at(x,y,z,ry,()=>{ITEMS[t].mk(k);if(ITEMS[t].pl)ROOMS.both(k,()=>ITEMS[t].pl(k))});

/* ---- benches: slats that curl up into a back, on pearl hoops. Its back is at -z ---- */
const CURL=[[.3,.4],[.21,.435],[.11,.44],[.01,.43],[-.09,.425],[-.19,.47],[-.245,.56],[-.28,.66],[-.31,.76],[-.335,.86]];
function bench(k,w){
  CURL.forEach(([z,y],i)=>{
    const a=CURL[Math.max(0,i-1)],b=CURL[Math.min(CURL.length-1,i+1)];
    k.add(new T.CapsuleGeometry(.018,w-.036,4,10),i%2?OAK:'#b98552',0,k.m(0,y,z,Math.atan2(b[1]-a[1],a[0]-b[0]),0,PI/2,.8,1,2.25),29)
  });
  for(const s of[-1,1])k.at(s*(w/2-.2),0,0,0,()=>{
    RAILKIT.rod(k,[[0,.02,.26],[0,.3,.25],[0,.4,.12],[0,.39,-.12],[0,.5,-.24],[0,.84,-.36]],.026,PEARL,18,0,8);
    RAILKIT.rod(k,[[0,.39,-.08],[0,.2,-.16],[0,.02,-.26]],.026,PEARL,8,0,8);
    for(const z of[.26,-.26])k.cy(.055,.06,.03,0,.015,z,GRAY,0,16)
  })
}
// two of them back to back on the platform, with a planter between
function island(k,L){
  k.rb(.34,.5,L,.07,0,.25,0,PEARL);
  k.bx(.35,.03,L-.16,0,.09,0,MINT,.9);
  k.bx(.24,.02,L-.12,0,.495,0,'#4a3a2c',0,0,0,0,20);
  for(let i=0;i<5;i++)plant(k,i%2?'fern':'snake',0,i%2?-.02:.1,(i-2)*L/5.6,i*2.1);
  for(const s of[-1,1])k.at(s*.5,0,0,s*PI/2,()=>bench(k,L))
}

/* ---- the hall ---- */
function ticket(k){
  for(const s of[-1,1])k.at(s*.45,0,0,0,()=>{
    k.rb(.72,1.72,.42,.09,0,.88,0,PEARL);
    k.rb(.76,.1,.46,.04,0,.05,0,SLATE);
    k.rb(.56,.42,.05,.04,0,1.36,.2,DRK);
    k.bx(.5,.36,.02,0,1.36,.22,'#0f6f78',.75);
    k.bx(.5,.07,.022,0,1.5,.221,MINT,1);
    k.rb(.56,.1,.12,.03,0,.72,.21,SLATE);
    k.bx(.74,.05,.02,0,1.69,.212,s>0?COR:AMB,1);
    k.fine(()=>{
      // a row of places to go, a card slot, buttons and the tray with a ticket in it
      for(let i=0;i<3;i++){k.bx(.3,.03,.022,-.07,1.4-i*.07,.222,CRM,.8);k.bx(.07,.03,.022,.17,1.4-i*.07,.222,i?MINT:AMB,1)}
      k.bx(.2,.025,.02,-.14,1.04,.215,DRK);
      k.bx(.2,.008,.03,-.14,1.04,.22,LIM,1);
      for(let i=0;i<9;i++)k.cy(.018,.018,.02,.1+(i%3)*.055,1.09-Math.floor(i/3)*.05,.215,SLATE,0,12,PI/2);
      if(s>0)k.bx(.12,.004,.1,.05,.776,.24,CRM,.2,0,.25)
    })
  });
  k.fine(()=>{
    // a bin between them and the wall
    k.cy(.15,.13,.62,-1.02,.31,.02,GRAY,0,24);
    k.to(.145,.022,-1.02,.63,.02,STL,0,PI/2,0,TAU,24);
    k.cy(.13,.13,.01,-1.02,.6,.02,DRK,0,20)
  })
}
/* what the board says, painted as one picture */
const BOARD='#1d2b2c',MENU=[['Flat white','2'],['Kelp latte','3'],['Deep roast','2'],['Sea foam','3'],['Mint tea','1'],['Hot cocoa','2']];
function menu(x,W,H){
  x.fillStyle=BOARD;
  x.fillRect(0,0,W,H);
  // a little wiped chalk
  for(let i=0;i<14;i++){
    x.save();
    x.translate(W*(i*.37%1),H*(i*.61%1));
    x.rotate(-.3+i%5*.06);
    x.scale(1,.22);
    const g=x.createRadialGradient(0,0,0,0,0,150);
    g.addColorStop(0,'rgba(220,235,230,.05)');
    g.addColorStop(1,'rgba(220,235,230,0)');
    x.fillStyle=g;
    x.fillRect(-150,-150,300,300);
    x.restore()
  }
  const say=(t,a,b,size,c,where)=>{
    x.font='700 '+size+'px Saira,"Arial Narrow",Arial,sans-serif';
    x.textAlign=where;
    x.fillStyle=c;
    x.fillText(t,a,b)
  };
  x.textBaseline='middle';
  say('TODAY AT THE BAR',W/2,54,50,'#ffcf7a','center');
  x.fillStyle='#d0a556';
  for(const s of[-1,1])x.fillRect(W/2+(s>0?250:-250-150),52,150,4);
  x.fillRect(W/2-1.5,110,3,H-150);
  MENU.forEach(([n,c],i)=>{
    // the name begins at the left of its column, the price ends at the right
    const a=i%2?W/2+44:52,b=i%2?W-52:W/2-44,y=138+Math.floor(i/2)*82;
    say(n,a,y,46,'#f3ead6','left');
    const from=a+x.measureText(n).width+16;
    say(c,b,y,48,MINT,'right');
    for(let q=b-46;q>from;q-=15)x.fillRect(q,y+12,4,4)
  })
}
function coffee(k){
  k.rb(1.9,.98,.56,.08,0,.49,.06,PEARL);
  for(let i=0;i<15;i++)k.rb(.1,.8,.03,.012,-.84+i*.12,.5,.345,i%2?OAK:'#b98552',0,0,29);
  k.rb(2,.06,.68,.025,0,1.0,.06,WALNUT,0,0,29);
  k.bx(1.8,.03,.02,0,.06,.35,MINT,1);
  // the machine, its chrome dome and two spouts
  k.rb(.62,.4,.4,.07,-.48,1.25,-.02,COR);
  k.rb(.64,.05,.42,.02,-.48,1.46,-.02,STL);
  k.sp(.13,-.48,1.47,-.02,BRASS,0,1,.9,1,24);
  k.bx(.44,.07,.02,-.48,1.36,.185,WARM,1);
  for(const s of[-1,1]){k.cy(.022,.03,.1,-.48+s*.13,1.17,.2,STL,0,14);k.cap(.014,.1,-.48+s*.13,1.23,.26,WALNUT,0,PI/2)}
  // glass over the pastries
  k.gl(new T.BoxGeometry(.72,.3,.38),k.m(.5,1.19,.04));
  k.rb(.76,.03,.42,.012,.5,1.35,.04,STL);
  k.fine(()=>{
    k.rb(.66,.02,.32,.008,.5,1.05,.04,CRM);
    for(let i=0;i<6;i++)k.to(.045,.026,.26+(i%3)*.22,1.09,-.04+Math.floor(i/3)*.16,['#c98a4a','#e2b26a','#8a5a3a'][i%3],0,PI/2,0,TAU,18);
    for(let i=0;i<7;i++)k.cy(.036,.027,.085,-.72+(i%4)*.09,1.535+(i>3?.06:0),-.1+(i%2)*.12,[CRM,MINT,AMB][i%3],0,16);
    for(let i=0;i<3;i++)k.cy(.036,.027,.085,.0+i*.09,1.075,.2,CRM,0,16)
  });
  // the menu on the wall, and three lamps that reach over the bar from the top of its frame
  k.rb(1.5,.62,.05,.05,0,2.08,-.3,WALNUT,0,0,29);
  k.bx(1.38,.5,.02,0,2.08,-.268,BOARD);
  k.signs.push({paint:menu,W:1024,H:370,w:1.36,m:k.o.clone().multiply(k.m(0,2.08,-.256))});
  for(const x of[-.5,0,.5]){
    k.cy(.03,.034,.02,x,2.398,-.3,BRASS,0,20);
    RAILKIT.rod(k,[[x,2.39,-.3],[x,2.62,-.29],[x,2.76,-.16],[x,2.75,.02],[x,2.66,.12],[x,2.6,.12]],.011,BRASS,24,0,8);
    k.la([[.13,-.01],[.135,.02],[.05,.12],[.02,.15],[0,.155]],x,2.47,.12,BRASS,0,26);
    k.la([[.018,.14],[.048,.115],[.13,.018],[.126,-.008]],x,2.47,.12,WARM,.5,26);
    k.sp(.05,x,2.47,.12,WARM,1,1,1,1,14)
  }
}
function lineMap(k){
  // the map of the line in a pearl frame, with a planter below it
  k.rb(1.62,1.02,.06,.09,0,1.72,-.31,PEARL);
  k.rb(1.48,.88,.03,.05,0,1.72,-.285,NAVY);
  const way=(P,c)=>RAILKIT.rod(k,P.map(([x,y])=>[x,1.72+y,-.262]),.014,c,30,1,6);
  way([[-.6,-.24],[-.3,-.24],[-.1,0],[.25,.05],[.6,.28]],MINT);
  way([[-.6,.22],[-.3,.2],[-.1,0],[.2,-.22],[.6,-.24]],COR);
  for(const[x,y]of[[-.6,-.24],[-.6,.22],[-.1,0],[.25,.05],[.6,.28],[.2,-.22],[.6,-.24]])k.cy(.034,.034,.02,x,1.72+y,-.258,x==-.1?AMB:CRM,1,20,PI/2);
  k.bx(1.2,.03,.05,0,2.3,-.2,WARM,1);
  k.rb(1.8,.46,.42,.07,0,.25,-.06,PEARL);
  k.bx(1.7,.03,.02,0,.08,.155,MINT,1);
  k.bx(1.68,.02,.32,0,.475,-.06,'#4a3a2c',0,0,0,0,20);
  plant(k,'monst',-.5,.06,-.06);
  plant(k,'fern',.08,-.02,-.02,1);
  plant(k,'snake',.6,.08,-.06,2)
}
function vending(k,c){
  k.rb(.86,1.86,.6,.07,0,.95,0,c);
  k.rb(.6,1.36,.04,.03,-.08,1.1,.3,NAVY);
  for(let i=0;i<5;i++){
    k.bx(.54,.016,.05,-.08,.56+i*.25,.33,STL);
    k.bx(.54,.012,.02,-.08,.545+i*.25,.35,WARM,1);
    k.fine(()=>{for(let j=0;j<5;j++)k.cy(.034,.034,.13,-.29+j*.105,.635+i*.25,.335,['#ff8a6a','#59d7c8','#ffd36a','#f1f0ea','#8fb7ff'][(i*2+j)%5],.35,14)})
  }
  k.rb(.5,.14,.04,.03,-.08,.28,.3,DRK);
  k.bx(.1,.3,.02,.33,1.3,.305,'#0f6f78',.8);
  for(let i=0;i<3;i++)k.cy(.02,.02,.02,.33,1.06-i*.07,.305,[LIM,AMB,CRM][i],.8,14,PI/2);
  k.bx(.76,.05,.02,0,1.8,.305,MINT,1)
}
function luggage(k){
  // a brass trolley with somebody's bags
  k.rb(.6,.06,.95,.03,0,.2,0,'#8d3b32');
  for(const x of[-.24,.24])for(const z of[-.36,.36])k.cy(.07,.07,.05,x,.08,z,DRK,0,20,0,PI/2);
  RAILKIT.rod(k,[[-.27,.22,-.44],[-.27,1.1,-.44],[-.18,1.42,-.44],[0,1.5,-.44],[.18,1.42,-.44],[.27,1.1,-.44],[.27,.22,-.44]],.02,BRASS,30,0,8);
  k.rb(.44,.3,.66,.06,0,.39,.06,'#3f6f78');
  k.rb(.4,.24,.52,.05,.01,.67,.02,WALNUT);
  k.rb(.3,.18,.3,.06,-.03,.89,-.06,AMB);
  k.fine(()=>{
    for(const z of[-.12,.2])k.bx(.41,.25,.04,.01,.67,z-.02,BRASS);
    k.bx(.45,.31,.03,0,.39,.2,CRM);
    k.to(.05,.012,.0,.8,.02,DRK,0,0,0,PI,14)
  })
}
/* a shoal of brass fish that hangs in the tall hall */
function shoal(k){
  for(let i=0;i<34;i++){
    const u=i/33,a=u*TAU*1.6+.5,r=.35+.75*S(u*PI),x=S(a)*r*1.25,z=mix(-.6,6.4,u)+C(a)*.35,y=4.95+.62*S(u*TAU*1.1+.6)+.28*C(a*1.3),s=.75+.5*S(u*PI);
    k.at(x,y,z,.35*C(a)+(i%3-1)*.12,()=>{
      const c=[BRASS,'#e0bd74','#c98f5a','#f0e2bd'][i%4];
      k.add(new T.SphereGeometry(.17*s,16,10),c,.12,k.m(0,0,0,0,0,0,.26,.5,1),2);
      k.add(new T.ConeGeometry(.085*s,.15*s,12),c,.12,k.m(0,0,-.2*s,PI/2,0,0,.22,1,1),2);
      k.fine(()=>{
        k.add(new T.ConeGeometry(.05*s,.1*s,8),c,.12,k.m(0,.08*s,-.02*s,-.7,0,0,.2,1,1),2);
        for(const q of[-1,1])k.sp(.014*s,q*.034*s,.02*s,.115*s,DRK,0,.6,1,1,8);
        k.cy(.0045,.0045,6.57-y,0,(6.57-y)/2,0,STL,0,5)
      })
    })
  }
}
const mix=(a,b,t)=>a+(b-a)*t;

/* the frames of the timetables. Middle of the picture, how wide it is, and how far in front of the middle of the frame */
const HANG=[{y:4.1,z:-2.5,w:3,top:6.58},{y:UP+2.63,z:1.95,w:2.05,top:UP+3.03}];
function frames(k){
  for(const{y,z,w,top}of HANG){
    const h=w*.375;
    k.rb(w+.14,h+.14,.1,.05,0,y,z,SLATE);
    k.rb(w+.2,.05,.14,.02,0,y+h/2+.08,z,PEARL);
    k.rb(w+.2,.05,.14,.02,0,y-h/2-.08,z,PEARL);
    if(top>y+h/2+.12)for(const s of[-1,1])k.cy(.02,.02,top-y-h/2-.08,s*w*.42,(top+y+h/2+.08)/2,z,STL,0,10)
  }
}
const side=(x,z,s,mk)=>k=>k.at(x,0,z,s*PI/2,()=>mk(k));
const PARTS=[
  {box:[-1.78,2.5,.4,1.02],mk:side(-1.76,2.5,1,k=>bench(k,1.9))},
  {box:[1.85,2.5,.28,1.2],mk:side(1.87,2.5,-1,ticket)},
  {box:[-1.72,-2.5,.4,1.02],mk:side(-1.78,-2.5,1,coffee)},
  {box:[1.84,-2.5,.28,.95],mk:side(1.78,-2.5,-1,lineMap)},
  {box:[1.6,6.55,.32,.32],mk:k=>plant(k,'palm',1.62,0,6.6)},
  {box:[-1.6,6.55,.32,.32],mk:k=>plant(k,'plantp',-1.62,0,6.6)},
  {box:[-1.5,-6.75,.46,.36],mk:k=>k.at(-1.5,0,-6.72,0,()=>vending(k,COR))},
  // on the platform, and what hangs from the ceilings
  {up:1,box:[-1.5,6.7,.46,.36],mk:k=>k.at(-1.5,UP,6.68,PI,()=>vending(k,'#3f8f95'))},
  {up:1,box:[1.45,6.45,.36,.52],mk:k=>k.at(1.45,UP,6.45,PI,()=>luggage(k))},
  {up:1,box:[-1.6,-6.6,.32,.32],mk:k=>plant(k,'palm',-1.62,UP,-6.6)},
  {mk:k=>{shoal(k);frames(k)}}
];
/* where you can sit: [upstairs, x, z, the way you look] */
const SIT=[[0,-1.76,2,1],[0,-1.76,3,1],...STATIONKIT.SEATS.flatMap(([x,z])=>[-1,1].flatMap(s=>[-.5,.5].map(q=>[1,x+s*.5,z+q,s])))];
return{PARTS,SIT,HANG,island}
})();
