/* The two stops between the office and your boat: the bank and the boat dealer's pier. One small set each, seen from one end.
   Each has rooms(k), what never moves; ceiling(k), if it has one, drawn without a shadow; parts, the things that do: at (where), mk(k);
   pictures, flat pictures: at, w, h, ry, draw(x,W,H); walls, boxes you can't walk through: [x from, x to, z from, z to].
   You come in at +z and look towards -z. js/game/intro.js plays them. Load after office.js. One global: ERRANDS.
   The jokes are on banks, debt and politicians in general: made-up names, no party, nobody real. */
const ERRANDS=(()=>{
const T=THREE,PI=Math.PI,TAU=PI*2,S=Math.sin,C=Math.cos,{rb,text,sky,frame,plantPot,both,screen}=OFFICE.bits;
const STEEL='#aeb8bb',DARK='#23282c',WOOD='#7b5233',BRASS='#c9a24b',CREAM='#efe6d3',GREEN='#2f5a4c',MARBLE='#d9d5ca',PAPER='#f2efe6';
const stack=(k,x,y,z,n=4,ry=0)=>k.at(x,y,z,ry,()=>{ // bundles of notes with a paper band
  for(let i=0;i<n;i++)k.at((i%2-.5)*.095,(i>>1)*.026,0,(i*7%5-2)*.03,()=>{rb(k,.085,.024,.18,.004,0,0,0,'#a9bf9c');k.bx(.087,.025,.035,0,.0125,0,'#e8d9a8')})
});

/* ---- the bank ---- */
const bank=(()=>{
const X=3.4,BACK=-3.3,FRONT=3.4,TOP=3.1,TILL=-.95,H=1.06; // TILL: the middle of the counter
function rooms(k){
  k.indoor=true;
  const len=FRONT-BACK,mz=(FRONT+BACK)/2;
  k.bx(X*2,.1,len,0,-.05,mz,MARBLE,0,0,0,0,21);
  for(let i=1;i<7;i++)k.bx(.012,.002,len,-X+i*X*2/7,.001,mz,'#b9b3a4');
  for(let i=1;i<7;i++)k.bx(X*2,.002,.012,0,.001,BACK+i*len/7,'#b9b3a4');
  both(s=>{
    k.bx(.1,TOP,len,s*(X+.05),TOP/2,mz,CREAM);
    k.bx(.03,1,len,s*(X-.015),.5,mz,WOOD,0,0,0,0,29);
    k.bx(.05,.05,len,s*(X-.025),1.02,mz,'#5d3c25',0,0,0,0,29)
  });
  k.bx(X*2,TOP,.1,0,TOP/2,BACK-.05,CREAM);
  k.bx(X*2,TOP,.1,0,TOP/2,FRONT+.05,CREAM);
  // plaster panels, a molding under the ceiling, and pillars on both sides of the vault
  both(s=>{k.bx(.09,.1,len,s*(X-.045),TOP-.05,mz,'#fbf5e6');rb(k,.3,TOP,.16,.03,s*1.36,0,BACK+.08,'#f6efdf');rb(k,.38,.14,.2,.02,s*1.36,0,BACK+.1,MARBLE);rb(k,.38,.12,.2,.02,s*1.36,TOP-.16,BACK+.1,'#fbf5e6')});
  k.bx(X*2,.1,.09,0,TOP-.05,BACK+.045,'#fbf5e6');
  // a runner to walk up on, dark green with a brass edge
  k.bx(1.7,.012,3.5,0,.007,1.35,GREEN,0,0,0,0,17);both(s=>k.bx(.04,.014,3.5,s*.8,.008,1.35,BRASS,0,0,0,0,17));
  // the doors you came through
  k.bx(1.9,2.3,.04,0,1.15,FRONT-.01,WOOD,0,0,0,0,29);k.bx(.05,2.2,.02,0,1.12,FRONT-.045,'#5d3c25',0,0,0,0,29);
  both(s=>{k.bx(.8,1.9,.03,s*.44,1.15,FRONT-.04,'#a9c3cc',.15,0,0,0,21);k.st([s*.1,.9,FRONT-.1],[s*.1,1.4,FRONT-.1],.018,BRASS,12)});
  // the counter: wood below, a thick marble top, and glass with a gap to push money through
  rb(k,X*2-.02,H-.06,.62,.02,0,0,TILL,WOOD,0,0,29);
  for(let i=0;i<6;i++)rb(k,.92,.68,.03,.02,-2.65+i*1.06,.2,TILL+.31,'#8c6140',0,0,29);
  rb(k,X*2,.06,.8,.03,0,H-.06,TILL,MARBLE,0,0,21);
  k.st([-X+.1,.14,TILL+.42],[X-.1,.14,TILL+.42],.02,BRASS,12);
  for(const x of[-2,-.5,.5,2])k.bx(.05,1.05,.05,x,H+.52,TILL-.12,BRASS,.06,0,0,0,0);
  k.bx(X*2,.06,.06,0,H+1.06,TILL-.12,BRASS,.06,0,0,0,0);
  for(const[a,b]of[[-X,-2.02],[-1.98,-.52],[.52,1.98],[2.02,X]])k.gl(new T.PlaneGeometry(b-a,1),k.m((a+b)/2,H+.53,TILL-.12));
  // the next window is closed. It has always been closed
  k.at(1.45,H,TILL+.12,.1,()=>{rb(k,.44,.02,.14,.01,0,0,0,DARK);k.bx(.42,.16,.02,0,.1,0,DARK)});
  k.at(1.02,H,TILL-.3,PI+.5,()=>screen(k,0,0,0,0,.42,.27));
  // the vault: a round steel door, open a hand's width
  k.at(0,1.5,BACK+.04,0,()=>{
    k.cy(1.12,1.18,.1,0,0,0,'#7f898c',0,48,PI/2);
    k.cy(.98,.98,.16,0,0,.06,STEEL,0,48,PI/2);
    k.to(.86,.03,0,0,.15,'#8d989b',0);
    k.cy(.3,.34,.1,0,0,.18,'#8d989b',0,32,PI/2);
    k.to(.36,.022,0,0,.32,BRASS,0);
    for(let i=0;i<5;i++){const a=i*TAU/5+.3;k.st([0,0,.3],[S(a)*.42,C(a)*.42,.33],.016,BRASS,10);k.sp(.03,S(a)*.44,C(a)*.44,.33,BRASS,0,1,1,1,12)}
    for(let i=0;i<12;i++){const a=i*TAU/12;k.cy(.045,.045,.06,S(a)*.72,C(a)*.72,.16,'#d3dadb',0,16,PI/2)}
  });
  // where the queue would be, if anyone still came in: brass posts and a rope
  for(const s of[-1,1]){
    for(const z of[.75,2.1]){k.la([[0,0],[.15,0],[.15,.02],[.03,.05],[.022,.1],[.022,.9],[.035,.92],[.035,.95],[0,.98]],s*1.15,0,z,BRASS,0,24,2)}
    k.pipe([[s*1.15,.86,.75],[s*1.15,.68,1.1],[s*1.15,.64,1.42],[s*1.15,.68,1.75],[s*1.15,.86,2.1]],.022,'#7d2a35')
  }
  plantPot(k,-2.85,2.75,1.25);
  plantPot(k,2.85,2.75,1.25);
  // a chair for bad news
  k.at(2.75,0,.9,-PI/2,()=>{rb(k,.6,.4,.6,.06,0,.06,0,GREEN,0,0,17);rb(k,.6,.5,.14,.05,0,.44,-.24,GREEN,0,0,17);both(s=>rb(k,.1,.24,.56,.04,s*.3,.42,0,GREEN,0,0,17))});
  k.fine(()=>{
    // the pen, on its chain
    k.st([-.42,H+.02,TILL+.24],[-.52,H+.16,TILL+.19],.007,'#1c2b3a',8);
    rb(k,.07,.015,.07,.02,-.4,H,TILL+.25,BRASS);
    k.pipe([[-.52,H+.16,TILL+.19],[-.6,H+.05,TILL+.22],[-.66,H+.006,TILL+.16],[-.56,H+.006,TILL+.1],[-.44,H+.006,TILL+.16],[-.4,H+.01,TILL+.22]],.004,'#d5dadb');
    // a bowl of the cheapest candy there is
    k.la([[0,0],[.05,0],[.1,.05],[.095,.05],[.045,.01],[0,.01]],.42,H,TILL+.22,'#e8e4da',0,24);
    for(let i=0;i<8;i++)k.sp(.018,.42+S(i*2.4)*.045,H+.035+i%3*.01,TILL+.22+C(i*2.4)*.045,['#c0463a','#e0b13c','#3b8a5a'][i%3],0,1.3,.8,1,8)
  });
  frame(k,-2.42,1.95,BACK+.03,0,1.5,1.05,BRASS);
  frame(k,2.35,1.95,BACK+.03,0,1.3,1.05,BRASS);
  frame(k,-X+.03,1.85,1.65,PI/2,.8,1.1,BRASS);
  frame(k,X-.03,1.85,1.75,-PI/2,.8,1.1,BRASS);
  k.at(-1.34,H,TILL+.12,.12,()=>{rb(k,.46,.02,.16,.01,0,0,0,DARK);k.bx(.45,.39,.012,0,.21,0,DARK)});
  frame(k,-X+.03,1.85,.3,PI/2,.95,1.25,DARK);
  frame(k,X-.03,1.85,-.1,-PI/2,.85,1.1,DARK);
  // the TV hangs from the ceiling on an arm
  k.at(1.3,2.56,TILL+.2,-.3,()=>{rb(k,1.36,.8,.06,.02,0,-.4,-.035,DARK);k.st([0,.2,-.08],[0,.56,-.08],.025,DARK,12)})
}
function ceiling(k){
  k.indoor=true;
  k.bx(X*2,.08,FRONT-BACK,0,TOP+.04,(FRONT+BACK)/2,'#f6efdf',.5);
  for(const[x,z]of[[-1.7,1.6],[1.7,1.6],[-1.7,-2],[0,.2]]){k.cy(.2,.2,.03,x,TOP-.02,z,'#fff4dc',1,28);k.to(.21,.018,x,TOP-.02,z,BRASS,0,PI/2)}
}
const parts={cash:{at:[0,H,TILL-.45],mk:k=>{k.indoor=true;stack(k,0,0,0,4)}}};
const DEBT=38947216500000;
// the news. It is drawn again a few times a second, because the number doesn't stop
function news(x,W,H2,t=0){
  sky(x,W,H2,'#16324e','#0a1826');
  x.fillStyle='#b3261e';x.fillRect(0,0,W,H2*.15);
  text(x,'BREAKING, AGAIN',W*.03,H2*.107,H2*.085,'#fff',700,'left');
  text(x,'CHANNEL 9',W*.97,H2*.107,H2*.07,'#ffd9d4',600,'right');
  text(x,'NATIONAL DEBT',W/2,H2*.29,H2*.1,'#cfe0ea',600);
  const n=DEBT+Math.floor(t*83197.3)*7;
  text(x,'$'+n.toLocaleString('en-US'),W/2,H2*.475,H2*.15,'#ff6a55',700);
  // and it goes up
  x.strokeStyle='#ff6a55';x.lineWidth=H2*.018;x.lineJoin='round';x.beginPath();
  for(let i=0;i<=30;i++){const u=i/30,X1=W*(.06+.88*u),Y=H2*(.8-.24*Math.pow(u,3.2)-.008*S(i*2.1+t*2));i?x.lineTo(X1,Y):x.moveTo(X1,Y)}
  x.stroke();
  x.fillStyle='#f3efe2';x.fillRect(0,H2*.85,W,H2*.15);
  const line='EXPERTS: "THAT IS A LOT"   ·   BOTH SIDES AGREE IT WAS THE OTHER SIDE   ·   PLAN: ASK THE KIDS TO PAY   ·   STRANGE HUM HEARD AT SEA   ·   ';
  x.font=`600 ${H2*.09}px Saira,Arial,sans-serif`;
  const w=x.measureText(line).width,o=(t*W*.13)%w;
  x.textAlign='left';x.fillStyle='#1a2530';x.fillText(line,-o,H2*.957);x.fillText(line,w-o,H2*.957)
}
const pictures={
  tv:{at:[1.29,2.56,TILL+.237],w:1.3,h:.745,ry:-.3,px:[768,440],draw:news,live:1},
  ad:{at:[-2.42,1.95,BACK+.02],w:1.5,h:1.05,px:[900,630],draw:(x,W,H2)=>{
    sky(x,W,H2,'#ffe3a0','#f7b24d');
    x.fillStyle='#b3261e';x.beginPath();for(let i=0;i<32;i++){const a=i*TAU/32,r=W*(i%2?.3:.35);x.lineTo(W*.5+C(a)*r*1.25,H2*.45+S(a)*r*.82)}x.fill();
    text(x,'SPECIAL!',W/2,H2*.27,H2*.12,'#ffe9b8',700);
    text(x,'8.23%',W/2,H2*.565,H2*.3,'#fff',700);
    text(x,'home financing',W/2,H2*.67,H2*.075,'#ffe9b8',600);
    x.fillStyle='#23404f';x.fillRect(0,H2*.8,W,H2*.2);
    text(x,'Pull yourself up by the bootstraps',W/2,H2*.878,H2*.066,'#fff',600);
    text(x,'and skip those lattes!',W/2,H2*.955,H2*.066,'#ffd27a',700)
  }},
  vote:{at:[-X+.02,1.85,.3],w:.95,h:1.25,ry:PI/2,px:[570,750],draw:(x,W,H2)=>{
    x.fillStyle='#ece7da';x.fillRect(0,0,W,H2);x.fillStyle='#5b4a7d';x.fillRect(0,0,W,H2*.13);x.fillRect(0,H2*.87,W,H2*.13);
    text(x,'RE-ELECT SOMEBODY',W/2,H2*.09,W*.085,'#fff',700);
    x.save();x.beginPath();x.rect(0,H2*.13,W,H2*.42);x.clip();
    sky(x,W,H2*.6,'#a9c3cc','#dfe9ea');
    x.fillStyle='#38424c';x.beginPath();x.ellipse(W/2,H2*.62,W*.34,H2*.18,0,0,TAU);x.fill();
    x.fillStyle='#fff';x.beginPath();x.moveTo(W*.43,H2*.44);x.lineTo(W*.57,H2*.44);x.lineTo(W/2,H2*.56);x.fill();
    x.fillStyle='#d9a688';x.beginPath();x.ellipse(W/2,H2*.33,W*.14,H2*.115,0,0,TAU);x.fill();
    x.fillStyle='#e9e6df';x.beginPath();x.ellipse(W/2,H2*.25,W*.155,H2*.055,0,PI,TAU);x.fill();
    x.fillStyle='#fff';x.fillRect(W*.44,H2*.365,W*.12,H2*.026);
    x.fillStyle='#2a2320';both(s=>{x.beginPath();x.arc(W/2+s*W*.05,H2*.315,W*.012,0,TAU);x.fill()});
    x.restore();
    text(x,'PROTECT YOUR ASSETS.',W/2,H2*.65,W*.08,'#23303a',700);
    text(x,'TAX THE YOUTH!',W/2,H2*.75,W*.115,'#b3261e',700);
    text(x,'Paid for by people with assets',W/2,H2*.945,W*.05,'#e9e2f4',500)
  }},
  safe:{at:[X-.02,1.85,-.1],w:.85,h:1.1,ry:-PI/2,px:[510,660],draw:(x,W,H2)=>{
    sky(x,W,H2,'#2f5a4c','#1d3b32');
    text(x,'YOUR MONEY',W/2,H2*.2,W*.13,'#f4efe2',700);text(x,'IS SAFE HERE',W/2,H2*.31,W*.13,'#f4efe2',700);
    x.strokeStyle='#d5dadb';x.lineWidth=W*.02;for(let i=0;i<7;i++){x.beginPath();x.ellipse(W*(.17+i*.085),H2*(.62-i*.012),W*.05,W*.028,.2,0,TAU);x.stroke()}
    x.strokeStyle='#e0b13c';x.lineWidth=W*.035;x.lineCap='round';x.beginPath();x.moveTo(W*.76,H2*.54);x.lineTo(W*.88,H2*.42);x.stroke();
    text(x,'The pen is on a chain.',W/2,H2*.82,W*.075,'#ffd27a',600);
    text(x,'Savings now earn 0.01%',W/2,H2*.92,W*.055,'#b8cfc4',500)
  }},
  // more reasons to leave. Each is a sheet of paper or a stand somewhere you look anyway
  loan:{at:[2.35,1.95,BACK+.02],w:1.3,h:1.05,px:[780,630],draw:(x,W,H2)=>{
    sky(x,W,H2,'#9fd3e0','#e9f3ec');
    x.fillStyle='#6e9a58';x.fillRect(0,H2*.62,W,H2*.14);
    // the starter home
    x.fillStyle='#c79f6d';x.fillRect(W*.6,H2*.42,W*.26,H2*.24);x.fillStyle='#a88455';x.beginPath();x.moveTo(W*.6,H2*.42);x.lineTo(W*.55,H2*.36);x.lineTo(W*.68,H2*.38);x.lineTo(W*.73,H2*.42);x.fill();x.beginPath();x.moveTo(W*.86,H2*.42);x.lineTo(W*.92,H2*.36);x.lineTo(W*.78,H2*.38);x.lineTo(W*.73,H2*.42);x.fill();
    x.fillStyle='#5a3f26';x.fillRect(W*.69,H2*.52,W*.07,H2*.14);text(x,'THIS SIDE UP',W*.73,H2*.485,H2*.034,'#5a3f26',700);
    text(x,'STARTER HOMES',W*.05,H2*.17,H2*.115,'#23404f',800,'left');
    text(x,'from $900,000',W*.05,H2*.3,H2*.09,'#b3261e',700,'left');
    text(x,'Cozy. Airy. Recyclable.',W*.05,H2*.42,H2*.058,'#23404f',600,'left');
    x.fillStyle='#23404f';x.fillRect(0,H2*.76,W,H2*.24);
    text(x,'Pay it off by age 104!',W/2,H2*.87,H2*.085,'#ffd27a',700);
    text(x,'Roof sold separately.',W/2,H2*.955,H2*.05,'#dfe9ec',500)
  }},
  coffee:{at:[-X+.02,1.85,1.65],w:.8,h:1.1,ry:PI/2,px:[520,715],draw:(x,W,H2)=>{
    sky(x,W,H2,'#f3e4cf','#d9b48a');
    text(x,'THE LATTE',W/2,H2*.13,W*.135,'#4a2a1a',800);text(x,'CALCULATOR',W/2,H2*.215,W*.115,'#4a2a1a',800);
    x.fillStyle='#fff';x.beginPath();x.moveTo(W*.38,H2*.28);x.lineTo(W*.62,H2*.28);x.lineTo(W*.585,H2*.5);x.lineTo(W*.415,H2*.5);x.fill();
    x.fillStyle='#b98a5c';x.beginPath();x.moveTo(W*.392,H2*.35);x.lineTo(W*.608,H2*.35);x.lineTo(W*.592,H2*.45);x.lineTo(W*.408,H2*.45);x.fill();x.fillStyle='#4a2a1a';x.fillRect(W*.365,H2*.265,W*.27,H2*.022);
    text(x,'Skip one a day',W/2,H2*.6,W*.085,'#4a2a1a',600);
    text(x,'and buy a house in',W/2,H2*.665,W*.075,'#4a2a1a',500);
    text(x,'274 YEARS',W/2,H2*.79,W*.16,'#b3261e',800);
    text(x,'(275 with a garage)',W/2,H2*.86,W*.06,'#4a2a1a',500);
    text(x,'We are here to help.',W/2,H2*.945,W*.055,'#7b5233',500)
  }},
  retire:{at:[X-.02,1.85,1.75],w:.8,h:1.1,ry:-PI/2,px:[520,715],draw:(x,W,H2)=>{
    sky(x,W,H2,'#f7c27a','#e2714d');
    x.fillStyle='#ffe9b8';x.beginPath();x.arc(W/2,H2*.5,W*.19,PI,TAU);x.fill();x.fillStyle='#2d7f86';x.fillRect(0,H2*.5,W,H2*.14);
    // a desk on the beach
    x.fillStyle='#e8d3a4';x.fillRect(0,H2*.6,W,H2*.12);x.fillStyle='#4a2a1a';x.fillRect(W*.3,H2*.53,W*.4,H2*.016);x.fillRect(W*.32,H2*.54,W*.02,H2*.09);x.fillRect(W*.66,H2*.54,W*.02,H2*.09);x.fillRect(W*.44,H2*.455,W*.14,H2*.06);x.fillRect(W*.5,H2*.51,W*.02,H2*.02);
    text(x,'RETIRE EARLY!',W/2,H2*.14,W*.125,'#fff',800);text(x,'at 87',W/2,H2*.24,W*.12,'#fff3d0',700);
    x.fillStyle='#23404f';x.fillRect(0,H2*.72,W,H2*.28);
    text(x,'Ask about our plan:',W/2,H2*.8,W*.07,'#dfe9ec',500);text(x,'DON\'T.',W/2,H2*.92,W*.17,'#ffd27a',800)
  }},
  fees:{at:[-1.34,H+.215,TILL+.128],w:.42,h:.36,ry:.12,px:[504,432],draw:(x,W,H2)=>{
    x.fillStyle='#f6f3ea';x.fillRect(0,0,W,H2);x.fillStyle='#2f5a4c';x.fillRect(0,0,W,H2*.2);
    text(x,'OUR SIMPLE FEES',W/2,H2*.145,H2*.11,'#fff',700);
    [['Having money','$4'],['Not having money','$35'],['Asking about fees','$12'],['This sign','$2']].forEach(([a,b],i)=>{const y=H2*(.35+i*.165);text(x,a,W*.06,y,H2*.098,'#23303a',500,'left');text(x,b,W*.94,y,H2*.108,'#b3261e',700,'right')})
  }},
  sticker:{at:[-2.6,H+.4,TILL-.112],w:.5,h:.3,rz:.05,px:[500,300],draw:(x,W,H2)=>{
    x.fillStyle='#e0b13c';x.fillRect(0,0,W,H2);x.fillStyle='#23303a';x.fillRect(W*.03,H2*.05,W*.94,H2*.9);
    text(x,'TOO BIG',W/2,H2*.4,H2*.29,'#ffd27a',800);text(x,'TO WAIT IN LINE',W/2,H2*.66,H2*.17,'#fff',700);text(x,'VIP counter coming soon',W/2,H2*.85,H2*.1,'#b8c4c8',500)
  }},
  shut:{at:[1.45,H+.1,TILL+.133],w:.4,h:.14,ry:.1,px:[400,140],draw:(x,W,H2)=>{x.fillStyle='#f2efe6';x.fillRect(0,0,W,H2);text(x,'NEXT WINDOW',W/2,H2*.45,H2*.32,'#23303a',700);text(x,'(closed since 2008)',W/2,H2*.8,H2*.24,'#6a7378',500)}}
};
const walls=[[-X-1,-X,-9,9],[X,X+1,-9,9],[-X,X,FRONT-.05,9],[-X,X,-9,TILL+.42],[-1.2,-1.1,.7,2.15],[1.1,1.2,.7,2.15],[2.4,X,.55,1.25],[-X,-2.55,2.45,FRONT],[2.55,X,2.45,FRONT]];
return{rooms,ceiling,parts,pictures,walls,news,TILL,H,START:[0,2.15],TELLER:[0,-1.85],
  sun:[[1.4,12,2.4],[0,0,-.6],1.05,'#fff0d2'],sky:['#fff4e0','#d9bb8c',1.3],room:.6}
})();

/* ---- the boat dealer ---- your boat lies along the end of the pier. It is the real one, borrowed from the game */
const pier=(()=>{
const SEA=-.72,END=-2.7,BOATAT=[1.1,SEA,-5.05],BOATRY=-PI/2,ON=4.8; // ON: where the open deck of the boat is, along the pier
const PLANK=['#a98a63','#9d7e58','#b39470'];
function rooms(k){
  const z0=END,z1=5.2,w=.19;
  for(let i=0;z0+i*w<z1;i++){const z=z0+i*w+w/2;k.bx(13,.05,w-.012,-.4,-.025,z,PLANK[i*7%3],0,0,0,0,16)}
  k.bx(13,.16,.1,-.4,-.13,END-.03,'#7c6344',0,0,0,0,16);
  for(let x=-6.5;x<=6;x+=2.5){
    k.cy(.14,.15,1.9,x,-.35,END-.16,'#6d563b',0,18);k.cy(.15,.13,.04,x,.62,END-.16,'#e8e2d2',0,18);
    k.to(.16,.03,x,.3,END-.16,'#d8c79a',0,PI/2);k.to(.16,.03,x,.24,END-.16,'#d8c79a',0,PI/2)
  }
  // the shop behind you: a shed with a very big sign
  k.bx(9,3,.12,-.4,1.5,5.2,'#6f97a0',0,0,0,0,15);
  for(let i=0;i<16;i++)k.bx(.03,3,.03,-4.7+i*.58,1.5,5.13,'#628992');
  k.bx(9.5,.12,1.2,-.4,3.02,4.7,'#8d4a38',0,0,.12);
  k.bx(1.1,2.1,.05,-2.4,1.05,5.12,'#f0ead9',0,0,0,0,15);k.sp(.035,-1.98,1.02,5.07,BRASS,0,1,1,1,14);
  k.bx(1.7,1.1,.05,.9,1.45,5.12,'#f0ead9');k.bx(1.55,.95,.06,.9,1.45,5.11,'#26424e',.05,0,0,0,21);
  // a barrel to do business on
  k.at(-.62,0,.35,0,()=>{
    k.la([[0,0],[.25,0],[.31,.22],[.33,.42],[.31,.62],[.25,.84],[0,.84]],0,0,0,'#8a5f3a',0,28,29);
    for(const[y,r]of[[.13,.294],[.3,.325],[.55,.324],[.72,.29]])k.to(r,.014,0,y,0,'#4c5458',0,PI/2)
  });
  // crab pots, rope, a ring, floats
  k.at(-3.9,0,-1.5,.3,()=>{
    for(let j=0;j<2;j++){
      const y=j*.42;
      for(const a of[-1,1])for(const b of[-1,1])k.st([a*.38,y+.02,b*.28],[a*.38,y+.4,b*.28],.014,'#48605a',8);
      for(const h of[.02,.4]){both(s=>{k.st([-.38,y+h,s*.28],[.38,y+h,s*.28],.014,'#48605a',8);k.st([s*.38,y+h,-.28],[s*.38,y+h,.28],.014,'#48605a',8)})}
      k.fine(()=>{for(let i=1;i<6;i++)both(s=>{k.st([-.38+i*.127,y+.02,s*.28],[-.38+i*.127,y+.4,s*.28],.005,'#7f9a8c',5);k.st([-.38+i*.127,y+.4,-.28],[-.38+i*.127,y+.4,.28],.005,'#7f9a8c',5)})})
    }
    for(let i=0;i<4;i++)k.sp(.1,.62+S(i*2)*.12,.1+(i>2?.16:0),C(i*2)*.13,['#e2714d','#f4f1e8','#e0b13c','#3f8f92'][i],0,1,1,1,18)
  });
  k.at(2.6,0,1.9,0,()=>{for(let i=0;i<5;i++)k.to(.24-.012*i,.028,0,.03+i*.045,0,'#cdb98a',0,PI/2)});
  // the price, on a board in front of your boat
  k.at(1.05,0,-1.6,-.18,()=>{both(s=>{k.st([s*.36,0,.12],[s*.36,1.35,-.05],.025,WOOD,10);k.st([s*.36,0,-.3],[s*.36,1.3,-.07],.02,WOOD,10)});k.bx(.9,.72,.03,0,1,-.005,DARK,0,0,-.13)});
  // a step up onto the boat
  rb(k,.95,.2,.42,.02,ON,0,END+.3,'#b98a5a',0,0,16);rb(k,.95,.2,.24,.02,ON,.2,END+.2,'#b98a5a',0,0,16);
  k.pipe([[-3,.32,END-.16],[-3.4,.1,-3.1],[-3.9,.25,-3.6]],.02,'#d8c79a');k.pipe([[5.9,.32,END-.16],[6,.15,-3.1],[6.1,.1,-3.6]],.02,'#d8c79a')
}
const parts={cash:{at:[0,-9,0],mk:k=>stack(k,0,0,0,4)}};
// all the way round: a bright harbor morning that you should have seen years ago
function harbor(x,W,H){
  sky(x,W,H*.62,'#5fa8d3','#e4f0ef');
  x.fillStyle='#ffffffb0';
  for(let i=0;i<22;i++){const X=(i*197)%W,Y=H*(.1+.3*((i*41)%17)/17),w=W*(.014+.016*((i*13)%7)/7);for(let j=0;j<5;j++){x.beginPath();x.ellipse(X+(j-2)*w*.6,Y-S(j*1.6)*w*.12,w*.55,w*.2,0,0,TAU);x.fill()}}
  for(const[y,a,c]of[[.545,.05,'#9dbcc6'],[.565,.035,'#7fa3a6'],[.585,.02,'#6b9183']]){
    x.fillStyle=c;x.beginPath();x.moveTo(0,H*.62);
    for(let i=0;i<=120;i++){const u=i/120*TAU;x.lineTo(W*i/120,H*(y-a*(.5+.3*S(u*3+y*40)+.2*S(u*7+y*90))))}
    x.lineTo(W,H*.62);x.fill()
  }
  // the marina: masts, and a yacht that is not for you
  for(let i=0;i<46;i++){const X=(i*W/46+S(i*9)*40+W)%W;x.fillStyle='#f4f1e8';x.fillRect(X-9,H*.6,18+i%3*6,H*.014);x.strokeStyle='#e9eef0';x.lineWidth=1.6;x.beginPath();x.moveTo(X,H*.6);x.lineTo(X,H*(.555-.02*(i%4)));x.stroke()}
  x.fillStyle='#fff';x.beginPath();x.moveTo(W*.61,H*.585);x.lineTo(W*.7,H*.575);x.lineTo(W*.69,H*.615);x.lineTo(W*.62,H*.615);x.fill();x.fillRect(W*.63,H*.562,W*.04,H*.02);x.fillRect(W*.638,H*.546,W*.022,H*.02);
  x.fillStyle='#23404f';x.fillRect(W*.633,H*.568,W*.034,H*.007);
  x.fillStyle='#3d8fa3';x.fillRect(0,H*.614,W,H)
}
function waves(x,W,H){
  x.fillStyle='#2f8496';x.fillRect(0,0,W,H);
  for(let i=0;i<170;i++){const X=(i*89)%W,Y=(i*53)%H,l=18+i%6*9;x.strokeStyle=i%3?'#5fb3bd66':'#d8f1ee55';x.lineWidth=1.5+i%3;for(const o of[0,-W]){x.beginPath();x.moveTo(X+o,Y);x.quadraticCurveTo(X+o+l/2,Y-5,X+o+l,Y);x.stroke()}}
}
const pictures={
  shop:{at:[-.4,2.5,5.1],w:5.6,h:.75,ry:PI,px:[1120,150],draw:(x,W,H)=>{x.fillStyle='#f0ead9';x.fillRect(0,0,W,H);text(x,'HONEST HANK\'S BOATS',W/2,H*.62,H*.56,'#8d4a38',700);text(x,'They float when they leave',W/2,H*.9,H*.2,'#4c6a72',600)}},
  price:{at:[1.047,1.003,-1.584],w:.84,h:.66,ry:-.18,rx:-.13,px:[504,396],draw:(x,W,H)=>{x.fillStyle='#22312f';x.fillRect(0,0,W,H);
    text(x,'STARTER HOME',W/2,H*.2,H*.13,'#f4efe2',700);text(x,'Sea view. All sides.',W/2,H*.35,H*.09,'#bcd3cc',500);
    text(x,'ALL YOUR SAVINGS',W/2,H*.6,H*.118,'#ffd27a',700);text(x,'No mortgage. No lawn. No boss.',W/2,H*.8,H*.085,'#f4efe2',500)}}
};
const walls=[[-9,-5.2,-9,9],[5.9,9,-9,9],[-9,9,4.9,9],[-9,9,-9,END+.12],[-1.02,-.22,-.05,.75],[-4.5,-3,-2,-1],[.5,1.6,-2,-1.3],[2.3,2.9,1.6,2.2]];
return{rooms,parts,pictures,walls,harbor,waves,SEA,END,BOATAT,BOATRY,ON,START:[.35,3.1],DEALER:[-.95,-.75],BARREL:[-.62,.84,.35],
  sun:[[6,12,7],[0,0,-1.5],2.5,'#ffe9c4'],sky:['#eef5f5','#b5ab92',1.5],room:0}
})();
return{bank,pier}
})();
