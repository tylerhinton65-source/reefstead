/* The two stops between the office and your boat: the bank and the boat dealer's pier. One small set each, seen from one end.
   Each has rooms(k), what never moves; ceiling(k), if it has one, drawn without a shadow; parts, the things that do: at (where), mk(k);
   pictures, flat pictures: at, w, h, ry, draw(x,W,H); walls, boxes you can't walk through: [x from, x to, z from, z to].
   You come in at +z and look towards -z. js/game/intro.js plays them. Load after office.js. One global: ERRANDS.
   The jokes are on banks, debt and politicians in general: made-up names, no party, nobody real. */
const ERRANDS=(()=>{
const T=THREE,PI=Math.PI,TAU=PI*2,S=Math.sin,C=Math.cos,{rb,sky,frame,plantPot,both,screen}=OFFICE.bits;
// a line that is too long for its poster is set a little smaller
const text=(x,t,cx,y,s,c,w=700,a='center')=>{OFFICE.bits.text(x,'',0,0,s,c,w,a);const l=x.measureText(t).width;OFFICE.bits.text(x,t,cx,y,x.wide&&l>x.wide?s*x.wide/l:s,c,w,a)};
const STEEL='#aeb8bb',DARK='#23282c',WOOD='#7b5233',BRASS='#c9a24b',CREAM='#efe6d3',GREEN='#2f5a4c',MARBLE='#d9d5ca',PAPER='#f2efe6';
// the look of a real print: a soft shadow round the edge, a thin line, and light across the glass
const gloss=(x,W,H)=>{
  let g=x.createRadialGradient(W/2,H*.45,W*.3,W/2,H/2,Math.max(W,H)*.75);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(20,10,0,.3)');x.fillStyle=g;x.fillRect(0,0,W,H);
  g=x.createLinearGradient(0,0,W,H*.8);g.addColorStop(.1,'rgba(255,255,255,.16)');g.addColorStop(.33,'rgba(255,255,255,.04)');g.addColorStop(.335,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,W,H);
  x.strokeStyle='rgba(255,255,255,.35)';x.lineWidth=W*.006;x.strokeRect(W*.025,W*.025,W*.95,H-W*.05)
};
const ad=(at,w,h,ry,draw,px=720)=>({at,w,h,ry,px:[px,Math.round(px*h/w)],draw:(x,W,H)=>{x.save();x.wide=W*(w>1.5?.92:.87);draw(x,W,H);x.wide=0;x.restore();gloss(x,W,H)}});
const rr=(x,X,Y,w,h,r)=>{x.beginPath();x.moveTo(X+r,Y);x.arcTo(X+w,Y,X+w,Y+h,r);x.arcTo(X+w,Y+h,X,Y+h,r);x.arcTo(X,Y+h,X,Y,r);x.arcTo(X,Y,X+w,Y,r);x.fill()};
const lit=(x,a,b,X0,Y0,X1,Y1)=>{const g=x.createLinearGradient(X0,Y0,X1,Y1);g.addColorStop(0,a);g.addColorStop(1,b);return g};
const ball=(x,X,Y,r,a,b)=>{const g=x.createRadialGradient(X-r*.35,Y-r*.4,r*.1,X,Y,r*1.05);g.addColorStop(0,a);g.addColorStop(1,b);x.fillStyle=g;x.beginPath();x.arc(X,Y,r,0,TAU);x.fill()};
const blob=(x,c,X,Y,a,b,r=0)=>{x.fillStyle=c;x.beginPath();x.ellipse(X,Y,a,b,r,0,TAU);x.fill()};
const poly=(x,c,...p)=>{x.fillStyle=c;x.beginPath();p.forEach(([a,b])=>x.lineTo(a,b));x.closePath();x.fill()};
const burst=(x,X,Y,r,n,a,b)=>{for(let i=0;i<n;i++){x.fillStyle=i%2?a:b;x.beginPath();x.moveTo(X,Y);x.arc(X,Y,r,i*TAU/n,(i+1)*TAU/n);x.fill()}};
const cloud=(x,X,Y,s)=>{for(const[a,b,r]of[[-.9,.1,.5],[-.3,-.25,.7],[.4,-.1,.6],[1,.12,.42],[0,.2,.6]])blob(x,'rgba(255,255,255,.85)',X+a*s,Y+b*s,r*s,r*s*.72)};
const coin=(x,X,Y,r)=>{blob(x,'#8a6418',X,Y+r*.12,r,r*.95);ball(x,X,Y,r,'#ffe9a6','#d79a22');x.strokeStyle='#a87818';x.lineWidth=r*.09;x.beginPath();x.arc(X,Y,r*.76,0,TAU);x.stroke();text(x,'$',X,Y+r*.38,r*1.15,'#9a6c14',800)};
function house(x,X,Y,s,wall='#f3e6cd',roof='#b8492f'){ // X, Y: the middle of the ground it stands on
  blob(x,'rgba(20,30,10,.25)',X+s*.1,Y+s*.02,s*.75,s*.09);
  x.fillStyle=lit(x,wall,'#cbb48e',X-s*.5,0,X+s*.5,0);x.fillRect(X-s*.5,Y-s*.55,s,s*.56);
  x.fillStyle='#8d4a38';x.fillRect(X+s*.22,Y-s*1.02,s*.13,s*.3);
  poly(x,roof,[X-s*.62,Y-s*.53],[X,Y-s*1.05],[X+s*.62,Y-s*.53]);poly(x,'rgba(0,0,0,.18)',[X,Y-s*1.05],[X+s*.62,Y-s*.53],[X+s*.1,Y-s*.53]);
  x.fillStyle='#5a3f26';x.fillRect(X-s*.1,Y-s*.36,s*.2,s*.37);blob(x,'#e0b13c',X+s*.06,Y-s*.16,s*.018,s*.018);
  for(const q of[-1,1]){x.fillStyle='#fff';x.fillRect(X+q*s*.32-s*.115,Y-s*.42,s*.23,s*.22);x.fillStyle=lit(x,'#8fc7dc','#d8f0f5',0,Y-s*.4,0,Y-s*.2);x.fillRect(X+q*s*.32-s*.095,Y-s*.4,s*.19,s*.18);x.fillStyle='#fff';x.fillRect(X+q*s*.32-s*.008,Y-s*.4,s*.016,s*.18)}
}
function face(x,X,Y,s,o={}){ // somebody who has been told to smile
  poly(x,o.suit||'#38424c',[X-s*1.25,Y+s*2.4],[X-s*1.05,Y+s*1.35],[X-s*.35,Y+s*1.05],[X+s*.35,Y+s*1.05],[X+s*1.05,Y+s*1.35],[X+s*1.25,Y+s*2.4]);
  poly(x,'#fff',[X-s*.32,Y+s*1.02],[X+s*.32,Y+s*1.02],[X,Y+s*2]);poly(x,o.tie||'#b3261e',[X-s*.1,Y+s*1.12],[X+s*.1,Y+s*1.12],[X+s*.13,Y+s*1.95],[X,Y+s*2.1],[X-s*.13,Y+s*1.95]);
  x.fillStyle='#c78f70';x.fillRect(X-s*.26,Y+s*.7,s*.52,s*.42);
  const g=x.createRadialGradient(X-s*.25,Y-s*.2,s*.1,X,Y,s*1.15);g.addColorStop(0,'#f0c3a3');g.addColorStop(1,'#c98d6b');x.fillStyle=g;x.beginPath();x.ellipse(X,Y,s*.72,s*.95,0,0,TAU);x.fill();
  both(q=>{blob(x,'#cf9676',X+q*s*.72,Y+s*.02,s*.12,s*.2);blob(x,'#fff',X+q*s*.28,Y-s*.1,s*.15,s*.095);blob(x,'#33506b',X+q*s*.28+s*.02,Y-s*.1,s*.062,s*.075);blob(x,'#111',X+q*s*.28+s*.02,Y-s*.1,s*.03,s*.036);x.strokeStyle=o.hair||'#e9e6df';x.lineWidth=s*.075;x.lineCap='round';x.beginPath();x.moveTo(X+q*s*.14,Y-s*.3);x.lineTo(X+q*s*.42,Y-s*.33);x.stroke()});
  x.strokeStyle='#b57857';x.lineWidth=s*.05;x.beginPath();x.moveTo(X,Y-s*.02);x.lineTo(X-s*.08,Y+s*.22);x.lineTo(X+s*.05,Y+s*.24);x.stroke();
  x.fillStyle='#fff';x.beginPath();x.moveTo(X-s*.34,Y+s*.42);x.quadraticCurveTo(X,Y+s*.5,X+s*.34,Y+s*.42);x.quadraticCurveTo(X,Y+s*.86,X-s*.34,Y+s*.42);x.fill();x.strokeStyle='#a4513f';x.lineWidth=s*.03;x.stroke();
  x.fillStyle=o.hair||'#e9e6df';x.beginPath();x.moveTo(X-s*.76,Y-s*.05);x.bezierCurveTo(X-s*.95,Y-s*1.25,X+s*.95,Y-s*1.35,X+s*.76,Y-s*.05);x.bezierCurveTo(X+s*.62,Y-s*.75,X-s*.1,Y-s*.5,X-s*.76,Y-s*.05);x.fill()
}
const hills=(x,W,H,y)=>{blob(x,'#8db96a',W*.2,H*(y+.2),W*.6,H*.22);blob(x,'#79a858',W*.85,H*(y+.2),W*.6,H*.19);x.fillStyle='#79a858';x.fillRect(0,H*(y+.12),W,H)};
// your savings: bundles of notes with a paper band. The top ones have a picture on them (bills)
const NOTE=[.17,.073];
const LIE=[[-.079,0,.05],[0,0,-.03],[.079,0,.02],[-.079,1,-.06],[0,1,.07],[.079,1,-.02]]; // x, layer, turned
const cash=k=>{
  k.indoor=true;
  for(const[x,j,a]of LIE)k.at(x,j*.026,0,a,()=>{
    // it is a stack of paper, so the edges are never quite even
    for(let i=0;i<8;i++)k.bx(NOTE[1]-.001*(i*5%3),.0029,NOTE[0]-.0012*(i*7%4),.0009*S(i*2.3+x*50),.0016+i*.0031,.0012*S(i*3.1+j),i%3==1?'#d8dcc4':i%2?'#a9b894':'#bcc8a6');
    k.bx(NOTE[1]+.0016,.0256,.03,0,.0128,0,'#d9b45a')
  })
};
const note=(x,W,H)=>{ // nobody's real money
  x.fillStyle=lit(x,'#dfe3c8','#b9c8a2',0,0,W,H);x.fillRect(0,0,W,H);
  x.strokeStyle='#4f6f52';x.lineWidth=W*.008;x.strokeRect(W*.025,H*.055,W*.95,H*.89);x.lineWidth=W*.003;x.strokeRect(W*.04,H*.09,W*.92,H*.82);
  x.strokeStyle='rgba(79,111,82,.35)';for(let i=0;i<26;i++){x.beginPath();for(let j=0;j<=30;j++){const u=j/30;x.lineTo(W*(.05+u*.9),H*(.12+i*.03+.03*S(u*19+i*.6)))}x.stroke()}
  blob(x,'#e9ead6',W*.5,H*.5,W*.135,H*.37);x.strokeStyle='#4f6f52';x.lineWidth=W*.006;x.beginPath();x.ellipse(W*.5,H*.5,W*.135,H*.37,0,0,TAU);x.stroke();
  x.save();x.beginPath();x.ellipse(W*.5,H*.5,W*.13,H*.355,0,0,TAU);x.clip();x.filter='grayscale(1) sepia(.5) hue-rotate(50deg)';face(x,W*.5,H*.45,W*.062);x.restore();
  for(const[X1,Y]of[[.12,.29],[.88,.29],[.12,.86],[.88,.86]])text(x,'100',W*X1,H*Y,H*.19,'#2f4f38',800);
  text(x,'IN DEBT WE TRUST',W*.24,H*.52,H*.075,'#3d5c44',700);text(x,'ONE HUNDRED',W*.76,H*.52,H*.085,'#3d5c44',700);text(x,'(was worth more)',W*.76,H*.63,H*.065,'#3d5c44',500);
  blob(x,'#3f7a55',W*.24,H*.67,H*.09,H*.09);
  x.fillStyle=lit(x,'#e7c56b','#c99b3a',0,0,0,H);x.fillRect(W*.41,0,W*.18,H);text(x,'$10,000',W*.5,H*.56,H*.13,'#5a3f12',800)
};
const bills=n=>Object.fromEntries(LIE.slice(3).map(([x,j,a],i)=>[n+i,{on:'cash',at:[x,.0525,0],w:NOTE[0],h:NOTE[1],rx:-PI/2,rz:PI/2+a,px:[512,220],draw:note}]));

/* ---- the bank ---- */
const bank=(()=>{
const X=5,BACK=-3.3,FRONT=7.2,TOP=4.6,TILL=-.95,H=1.06; // TILL: the middle of the counter
const RED='#7d2a35',LEATHER='#3b4f49',MOLD='#fbf5e6';
const COLS=[1.35,4.6]; // the columns stand in two rows, at x = -2.6 and 2.6
function column(k,x,z){
  k.at(x,0,z,0,()=>{
    rb(k,.62,.16,.62,.02,0,0,0,MARBLE,0,0,21);
    k.la([[0,.16],[.29,.16],[.3,.2],[.27,.25],[.23,.28],[.215,.34],[.21,1.6],[.19,TOP-.5],[.2,TOP-.46],[.2,TOP-.42],[.23,TOP-.4],[.3,TOP-.26],[0,TOP-.26]],0,0,0,'#e9e2d2',0,36,21);
    k.to(.225,.016,0,.3,0,BRASS,0,PI/2);k.to(.205,.014,0,TOP-.44,0,BRASS,0,PI/2);
    rb(k,.66,.1,.66,.02,0,TOP-.26,0,MOLD);rb(k,.74,.17,.74,.02,0,TOP-.17,0,MOLD);
    k.fine(()=>{for(let i=0;i<16;i++){const a=i*TAU/16;k.st([S(a)*.214,.4,C(a)*.214],[S(a)*.194,TOP-.54,C(a)*.194],.011,'#f5efe1',6)}})
  })
}
function armchair(k,x,z,ry,s=1,c=LEATHER){ // buttoned leather. s: how much of a chair you are worth
  k.at(x,0,z,ry,()=>{
    rb(k,.7*s,.3*s,.68*s,.07*s,0,.1*s,0,c,0,0,21);
    rb(k,.5*s,.13*s,.52*s,.055*s,0,.36*s,.05*s,c,0,0,21);
    rb(k,.72*s,.62*s,.17*s,.075*s,0,.34*s,-.28*s,c,0,-.12,21);
    both(q=>{rb(k,.15*s,.32*s,.62*s,.07*s,q*.32*s,.3*s,.02*s,c,0,0,21);k.cap(.075*s,.44*s,q*.32*s,.6*s,.02*s,c,0,PI/2);for(const e of[-1,1])k.cy(.022*s,.015*s,.1*s,q*.27*s,.05*s,e*.26*s,WOOD,0,12)});
    k.fine(()=>{for(let i=0;i<6;i++)k.sp(.012*s,(i%3-1)*.17*s,(.6+(i>2?.18:0))*s,(-.183-(i>2?.022:0))*s,BRASS,0,1,1,.6,8)})
  })
}
function rooms(k){
  k.indoor=true;
  const len=FRONT-BACK,mz=(FRONT+BACK)/2;
  // a marble floor in two shades, a dark border, and a round star in the middle of it all
  k.bx(X*2,.1,len,0,-.05,mz,MARBLE,0,0,0,0,21);
  for(let i=0;i<10;i++)for(let j=0;j<8;j++)if((i+j)%2)k.bx(.985,.002,.985,-X+.5+i,.001,TILL+.55+j,'#bdb49f',0,0,0,0,21);
  both(s=>{k.bx(.05,.004,len,s*(X-.32),.003,mz,BRASS,0,0,0,0,2);k.bx(.24,.003,len,s*(X-.12),.003,mz,'#4b5a55',0,0,0,0,21)});
  both(s=>{
    k.bx(.1,TOP,len,s*(X+.05),TOP/2,mz,CREAM);
    k.bx(.03,1,len,s*(X-.015),.5,mz,WOOD,0,0,0,0,29);
    k.bx(.05,.05,len,s*(X-.025),1.02,mz,'#5d3c25',0,0,0,0,29);
    k.bx(.04,.14,len,s*(X-.03),.07,mz,'#5d3c25',0,0,0,0,29);
    for(let z=TILL+.75;z<FRONT-.3;z+=1)rb(k,.02,.66,.8,.01,s*(X-.036),.22,z+.1,'#8c6140',0,0,29);
    // two moldings under the ceiling, and a half pillar where the counter meets the wall
    k.bx(.16,.14,len,s*(X-.08),TOP-.07,mz,MOLD);k.bx(.07,.09,len,s*(X-.035),TOP-.2,mz,MOLD);k.bx(.03,.03,len,s*(X-.015),TOP-.42,mz,BRASS,0,0,0,0,2);
    for(const z of COLS)rb(k,.12,TOP,.42,.02,s*(X-.05),0,z,MOLD)
  });
  k.bx(X*2,TOP,.1,0,TOP/2,BACK-.05,CREAM);
  k.bx(X*2,TOP,.1,0,TOP/2,FRONT+.05,CREAM);
  for(const[z,s]of[[BACK,1],[FRONT,-1]]){k.bx(X*2,.14,.16,0,TOP-.07,z+s*.08,MOLD);k.bx(X*2,.09,.07,0,TOP-.2,z+s*.035,MOLD)}
  both(s=>{rb(k,.36,TOP,.16,.03,s*1.5,0,BACK+.08,'#f6efdf');rb(k,.46,.16,.22,.02,s*1.5,0,BACK+.1,MARBLE);rb(k,.46,.16,.22,.02,s*1.5,TOP-.32,BACK+.1,MOLD)});
  for(const x of[-2.6,2.6])for(const z of COLS)column(k,x,z);
  // a runner to walk up on, dark green with a brass edge
  k.bx(1.9,.012,6.6,0,.009,3.1,GREEN,0,0,0,0,17);both(s=>k.bx(.04,.014,6.6,s*.89,.01,3.1,BRASS,0,0,0,0,17));
  // the doors you came through, under a round window
  k.bx(2.3,2.7,.05,0,1.35,FRONT-.02,WOOD,0,0,0,0,29);k.bx(.05,2.5,.02,0,1.27,FRONT-.055,'#5d3c25',0,0,0,0,29);
  both(s=>{
    rb(k,.92,2.2,.03,.02,s*.54,.2,FRONT-.05,'#8c6140',0,0,29);k.bx(.74,1.5,.03,s*.54,1.45,FRONT-.06,'#cfe3ea',.35,0,0,0,21);
    for(const y of[1.1,1.75])k.bx(.74,.03,.02,s*.54,y,FRONT-.08,WOOD,0,0,0,0,29);
    k.bx(.03,1.5,.02,s*.54,1.45,FRONT-.08,WOOD,0,0,0,0,29);
    k.st([s*.11,.9,FRONT-.13],[s*.11,1.5,FRONT-.13],.02,BRASS,12);rb(k,.2,2.95,.12,.02,s*1.26,0,FRONT-.05,MOLD)
  });
  rb(k,3,.2,.2,.03,0,2.8,FRONT-.08,MOLD);
  k.cy(.62,.62,.04,0,3.62,FRONT-.02,'#d9edf2',.4,40,PI/2);k.to(.64,.06,0,3.62,FRONT-.04,WOOD,0,0);for(let i=0;i<4;i++)k.st([S(i*PI/4)*.6,3.62+C(i*PI/4)*.6,FRONT-.05],[-S(i*PI/4)*.6,3.62-C(i*PI/4)*.6,FRONT-.05],.015,WOOD,8);
  // the counter: wood below, a thick marble top, and glass with a gap to push money through
  rb(k,X*2-.02,H-.06,.62,.02,0,0,TILL,WOOD,0,0,29);
  for(let i=0;i<9;i++)rb(k,.94,.68,.03,.02,-4.4+i*1.1,.2,TILL+.31,'#8c6140',0,0,29);
  for(let i=0;i<8;i++)rb(k,.06,.86,.04,.012,-3.85+i*1.1,.1,TILL+.315,'#5d3c25',0,0,29);
  rb(k,X*2,.06,.8,.03,0,H-.06,TILL,'#3f5a50',0,0,21);k.bx(X*2,.012,.012,0,H-.07,TILL+.395,BRASS,0,0,0,0,2);
  k.st([-X+.1,.14,TILL+.42],[X-.1,.14,TILL+.42],.02,BRASS,12);
  for(const x of[-3.5,-2,-.5,.5,2,3.5]){k.bx(.05,1.05,.05,x,H+.52,TILL-.12,BRASS,.06,0,0,0,0);k.sp(.045,x,H+1.13,TILL-.12,BRASS,0,1,1,1,14)}
  k.bx(X*2,.07,.07,0,H+1.06,TILL-.12,BRASS,.06,0,0,0,0);
  for(const[a,b]of[[-X,-3.52],[-3.48,-2.02],[-1.98,-.52],[.52,1.98],[2.02,3.48],[3.52,X]])k.gl(new T.PlaneGeometry(b-a,1),k.m((a+b)/2,H+.53,TILL-.12));
  // window by window: closed, closed, an app, closed
  for(const x of[-2.75,2.75,4.25]){k.bx(1.42,.95,.01,x,H+.53,TILL-.17,'#d8c9a4',.05,0,0,0,17);for(let i=0;i<9;i++)k.bx(1.42,.006,.014,x,H+.1+i*.105,TILL-.168,'#b9a77c',0,0,0,0,17);k.cy(.03,.03,1.42,x,H+.99,TILL-.18,WOOD,0,12,0,0,PI/2)}
  k.at(1.45,H,TILL+.12,.1,()=>{rb(k,.44,.02,.14,.01,0,0,0,DARK);k.bx(.42,.16,.02,0,.1,0,DARK)});
  k.at(1.02,H,TILL-.3,PI+.5,()=>screen(k,0,0,0,0,.42,.27));
  // behind the counter: a machine that counts, drawers that lock, and a calculator as big as a face
  k.at(-1.05,H,TILL-.24,.2,()=>{rb(k,.3,.24,.26,.03,0,0,0,'#d2d6d3');rb(k,.24,.03,.16,.01,0,.24,-.02,DARK,0,-.3);k.bx(.12,.045,.01,.05,.16,.132,'#142a1c');k.bx(.09,.02,.004,.05,.16,.139,'#7dff9a',1);both(s=>k.bx(.02,.09,.12,s*.1,.05,.14,STEEL))});
  for(let i=0;i<9;i++)k.at(-4.4+i*1.1,0,BACK+.28,0,()=>{if(Math.abs(-4.4+i*1.1)<1.4)return;rb(k,1.04,1.15,.5,.015,0,0,0,'#5f7a70');for(let j=0;j<4;j++){rb(k,.94,.24,.02,.008,0,.05+j*.27,.25,'#6d8a80');k.bx(.16,.02,.03,0,.17+j*.27,.275,BRASS,0,0,0,0,2)}});
  // the vault: a round steel door, open a hand's width
  k.at(0,1.5,BACK+.04,0,()=>{
    k.cy(1.12,1.18,.1,0,0,0,'#7f898c',0,56,PI/2);
    k.cy(.98,.98,.16,0,0,.06,STEEL,0,56,PI/2);
    k.to(.86,.03,0,0,.15,'#8d989b',0,0);k.to(1.02,.035,0,0,.13,BRASS,0,0);
    k.cy(.3,.34,.1,0,0,.18,'#8d989b',0,32,PI/2);
    k.to(.36,.022,0,0,.32,BRASS,0,0);
    for(let i=0;i<5;i++){const a=i*TAU/5+.3;k.st([0,0,.3],[S(a)*.42,C(a)*.42,.33],.016,BRASS,10);k.sp(.03,S(a)*.44,C(a)*.44,.33,BRASS,0,1,1,1,12)}
    for(let i=0;i<12;i++){const a=i*TAU/12;k.cy(.045,.045,.06,S(a)*.72,C(a)*.72,.16,'#d3dadb',0,16,PI/2)}
  });
  // where the queue would be, if anyone still came in: brass posts and a rope
  for(const s of[-1,1]){
    for(const z of[.95,2.5,4.05])k.la([[0,0],[.15,0],[.15,.02],[.03,.05],[.022,.1],[.022,.9],[.035,.92],[.035,.95],[0,.98]],s*1.25,0,z,BRASS,0,24,2);
    for(const z of[.95,2.5])k.pipe([[s*1.25,.86,z],[s*1.25,.68,z+.35],[s*1.25,.63,z+.78],[s*1.25,.68,z+1.2],[s*1.25,.86,z+1.55]],.022,RED)
  }
  // on the left you wait
  k.at(-3.95,0,3,PI/2,()=>ROOMS.ITEMS.rug.mk(k));
  k.at(-4.42,0,3,PI/2,()=>{ // a long leather bench of a sofa
    rb(k,2.1,.3,.76,.07,0,.1,0,LEATHER,0,0,21);for(let i=0;i<3;i++)rb(k,.62,.14,.6,.055,(i-1)*.63,.36,.07,LEATHER,0,0,21);
    rb(k,2.14,.6,.18,.08,0,.34,-.3,LEATHER,0,-.1,21);both(s=>rb(k,.17,.36,.72,.075,s*1.05,.28,.02,LEATHER,0,0,21));
    k.fine(()=>{for(let i=0;i<16;i++)k.sp(.013,((i%8)-3.5)*.24,.62+(i>7?.17:0),-.197-(i>7?.018:0),BRASS,0,1,1,.6,8)});
    both(s=>{for(const e of[-1,1])k.cy(.025,.018,.1,s*.95,.05,e*.3,WOOD,0,12)})
  });
  armchair(k,-3.55,1.98,-.25+PI*.08,.95,RED);
  k.at(-3.3,0,3.05,PI/2,()=>{ // a table with magazines from another decade
    rb(k,1.05,.04,.5,.02,0,.38,0,'#8c6140',0,0,29);both(s=>{for(const e of[-1,1])k.cy(.022,.016,.38,s*.45,.19,e*.18,WOOD,0,12)});rb(k,.9,.02,.38,.01,0,.13,0,WOOD,0,0,29);
    for(let i=0;i<4;i++)k.bx(.21,.008,.28,-.28+i*.018,.426+i*.0085,.02*(i%2),['#b85a4a','#4d7d8f','#d9b45a','#e8e4da'][i],0,.25*i-.3,0,0,21);
    k.la([[0,0],[.05,0],[.09,.07],[.085,.07],[.045,.01],[0,.01]],.3,.42,.03,'#e8e4da',0,24)
  });
  k.at(-4.6,0,4.72,0,()=>{k.cy(.15,.17,.03,0,.015,0,BRASS,0,28);k.st([0,.03,0],[0,1.5,0],.014,BRASS,12);k.la([[.1,1.78],[.2,1.45],[.19,1.45],[.09,1.77]],0,0,0,'#ffe9bd',.9,32);k.sp(.045,0,1.52,0,'#fff3d0',1,1,1.2,1,14)});
  // on the right they lend: a big chair for the bank, two very small ones for you
  k.at(3.9,0,3,-PI/2,()=>{
    rb(k,1.7,.05,.8,.02,0,.74,0,'#5d3c25',0,0,29);k.bx(1.56,.006,.64,0,.794,0,GREEN,0,0,0,0,17);both(s=>rb(k,.42,.72,.72,.015,s*.6,.02,0,WOOD,0,0,29));k.bx(.8,.5,.03,0,.48,.32,'#8c6140',0,0,0,0,29);
    k.at(.45,.795,-.05,PI-.35,()=>screen(k,0,0,0,0,.46,.29));
    rb(k,.3,.04,.22,.006,-.5,.797,-.05,PAPER);rb(k,.3,.05,.22,.006,-.49,.838,-.04,'#c0463a',.1);rb(k,.3,.03,.22,.006,-.5,.889,-.05,PAPER,-.08);
    k.cy(.07,.09,.02,-.1,.807,.12,BRASS,0,24);k.st([-.1,.82,.12],[-.1,1.08,.05],.009,BRASS,10);k.cap(.045,.2,-.1,1.1,.09,'#2f6b55',.08,0,PI/2);k.bx(.24,.01,.05,-.1,1.075,.09,'#fff1c9',1)
  });
  armchair(k,4.55,3,-PI/2,1.12,LEATHER);
  armchair(k,3.12,2.68,PI/2+.15,.5,RED);armchair(k,3.1,3.32,PI/2-.1,.5,RED);
  // the cash machine
  k.at(X-.3,0,5.65,-PI/2,()=>{
    rb(k,.86,1.95,.6,.05,0,0,0,'#40665b',0,0,21);rb(k,.8,.34,.06,.02,0,1.56,.3,BRASS);
    rb(k,.68,.52,.05,.02,0,.98,.3,DARK);
    k.at(0,.84,.36,0,()=>{rb(k,.7,.05,.2,.02,0,0,0,STEEL,0,.12,2);for(let i=0;i<12;i++)k.bx(.034,.014,.028,-.18+(i%3)*.045,.062-(i/3|0)*.0045,-.055+(i/3|0)*.036,i==11?'#3b8a5a':i==9?'#c0463a':PAPER,0,0,.12);k.bx(.14,.03,.012,.16,.09,-.03,DARK);k.bx(.11,.008,.016,.16,.092,-.025,'#7dff9a',1)});
    k.bx(.34,.05,.03,0,.6,.3,DARK);rb(k,.4,.02,.1,.01,0,.56,.33,STEEL,0,0,2)
  });
  // everybody's savings, in one place: a pig, gold, on a plinth
  k.at(-3.5,0,6,.75,()=>{
    rb(k,1.15,.1,.95,.02,0,0,0,'#c9c2b1',0,0,21);rb(k,.95,.62,.75,.02,0,.1,0,MARBLE,0,0,21);rb(k,1.05,.07,.85,.02,0,.7,0,'#c9c2b1',0,0,21);rb(k,.52,.2,.02,.01,0,.34,.375,BRASS);
    k.at(0,1.33,0,PI/2,()=>{
      const G='#e0ae3e';
      k.sp(.4,0,0,0,G,.08,.92,.9,1.12,36);
      k.cy(.13,.15,.16,0,.02,.46,G,.08,28,PI/2);k.cy(.13,.13,.012,0,.02,.545,'#f0c763',.08,28,PI/2);both(s=>k.sp(.024,s*.05,.02,.552,'#7d5a18',0,.8,1.3,.5,12));
      both(s=>{for(const z of[-.24,.22])k.cy(.085,.075,.24,s*.2,-.4,z,G,.08,20);k.sp(.028,s*.16,.14,.37,'#2a1d0a',0,1,1,1,14);k.at(s*.2,.31,.2,s*.4,()=>k.la([[0,0],[.09,0],[.07,.09],[0,.16]],0,0,0,G,.08,18))});
      k.bx(.05,.012,.2,0,.358,-.02,'#3a2708');k.pipe([[0,.05,-.44],[.05,.12,-.5],[0,.18,-.52],[-.05,.12,-.52],[.01,.08,-.55]],.02,G)
    });
    // a coin that never quite goes in
    k.cy(.1,.1,.014,0,1.76,0,'#f0c763',.12,32,0,0,PI/2)
  });
  // take a number
  k.at(1.72,0,5.05,-.5,()=>{k.cy(.17,.19,.03,0,.015,0,DARK,0,28);k.st([0,.03,0],[0,1,0],.025,STEEL,14);rb(k,.3,.42,.16,.04,0,.95,0,'#b3261e',0,0,21);k.bx(.1,.012,.02,0,1.02,.08,DARK);k.bx(.075,.11,.003,.0,.965,.095,PAPER,0,0,.25)});
  // what you leave with: a plant that is not real, and a bin of dreams
  plantPot(k,-4.45,.3,1.35);plantPot(k,4.45,.3,1.35);plantPot(k,1.95,6.65,1.2);plantPot(k,-1.95,6.65,1.2);
  k.fine(()=>{
    // the pen, on its chain
    k.st([-.42,H+.02,TILL+.24],[-.52,H+.16,TILL+.19],.007,'#1c2b3a',8);
    rb(k,.07,.015,.07,.02,-.4,H,TILL+.25,BRASS);
    k.pipe([[-.52,H+.16,TILL+.19],[-.6,H+.05,TILL+.22],[-.66,H+.006,TILL+.16],[-.56,H+.006,TILL+.1],[-.44,H+.006,TILL+.16],[-.4,H+.01,TILL+.22]],.004,'#d5dadb');
    // a bowl of the cheapest candy there is
    k.la([[0,0],[.05,0],[.1,.05],[.095,.05],[.045,.01],[0,.01]],.42,H,TILL+.22,'#e8e4da',0,24);
    for(let i=0;i<8;i++)k.sp(.018,.42+S(i*2.4)*.045,H+.035+i%3*.01,TILL+.22+C(i*2.4)*.045,['#c0463a','#e0b13c','#3b8a5a'][i%3],0,1.3,.8,1,8)
  });
  // every ad has a brass frame and its own little lamp
  for(const n of ADS){
    const p=pictures[n],a=p.ry||0,w=p.w,h=p.h;
    k.at(p.at[0]-S(a)*.012,p.at[1],p.at[2]-C(a)*.012,a,()=>{
      for(const[d,t,c]of[[.075,.05,'#8a6a2c'],[.03,.065,BRASS]]){both(s=>{k.bx(w+d*2,.045,t,0,s*(h/2+d-.022),t/2-.02,c);k.bx(.045,h+d*2,t,s*(w/2+d-.022),0,t/2-.02,c)})}
      k.pipe([[0,h/2+.08,0],[0,h/2+.2,.05],[0,h/2+.2,.17]],.011,BRASS);k.cy(.028,.028,w*.5,0,h/2+.19,.19,BRASS,0,14,0,0,PI/2);k.bx(w*.46,.008,.03,0,h/2+.163,.19,'#fff1c9',1)
    })
  }
  k.at(-1.34,H,TILL+.12,.12,()=>{rb(k,.46,.02,.16,.01,0,0,0,DARK);k.bx(.45,.39,.012,0,.21,0,DARK)});
  // the TV hangs over the counter, where nobody can reach the off button
  k.at(0,3.32,TILL+.1,0,()=>{rb(k,2.36,1.4,.09,.03,0,-.7,-.055,DARK,0,.07);both(s=>k.st([s*.7,.6,-.1],[s*.7,TOP-3.32,-.1],.025,DARK,12))});
  k.bx(2.1,.3,.08,0,2.36,TILL-.1,DARK)
}
function ceiling(k){
  k.indoor=true;
  k.bx(X*2,.08,FRONT-BACK,0,TOP+.04,(FRONT+BACK)/2,'#f6efdf',.5);
  // deep squares between the beams, gold in the middle of each
  for(const x of[-2.6,2.6])rb(k,.5,.16,FRONT-BACK,.02,x,TOP-.15,(FRONT+BACK)/2,MOLD,0,0,0);
  for(const z of[-1.9,1.35,4.6])rb(k,X*2,.15,.5,.02,0,TOP-.145,z,MOLD,0,0,0);
  for(const x of[-3.8,3.8])for(const z of[-.3,3,5.9]){k.cy(.24,.24,.03,x,TOP-.02,z,'#fff4dc',1,30);k.to(.26,.022,x,TOP-.02,z,BRASS,0,PI/2)}
  for(const x of[-1.4,1.4])k.cy(.2,.2,.03,x,TOP-.02,-2.6,'#fff4dc',1,28);
  // the chandelier. Your fees at work
  k.at(0,0,3,0,()=>{
    k.st([0,TOP,0],[0,3.5,0],.014,BRASS,10);k.la([[0,0],[.05,.02],[.09,.1],[.04,.2],[.06,.3],[.02,.42],[0,.42]],0,3.12,0,BRASS,0,24,2);
    for(const[r,y,n]of[[.78,3.3,12],[.45,3.62,8]]){
      k.to(r,.018,0,y,0,BRASS,0,PI/2);
      for(let i=0;i<n;i++){
        const a=i*TAU/n,x=S(a),z=C(a);
        if(i%2==0)k.pipe([[x*.04,y+.08,z*.04],[x*r*.55,y-.06,z*r*.55],[x*r,y,z*r]],.01,BRASS);
        k.cy(.022,.03,.03,x*r,y+.025,z*r,BRASS,0,14);k.cy(.013,.013,.08,x*r,y+.075,z*r,'#fbf5e6',.2,10);k.sp(.024,x*r,y+.14,z*r,'#fff0c4',1,1,1.6,1,12);
        k.sp(.02,x*r*.97,y-.06,z*r*.97,'#e9f4f8',.35,.7,1.6,.7,8)
      }
    }
  })
}
const parts={cash:{at:[0,H,TILL-.45],mk:cash}};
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
  tv:{at:[0,3.32,TILL+.156],w:2.24,h:1.28,rx:.07,px:[896,512],draw:news,live:1},
  ad:ad([-3.25,2.55,BACK+.03],2.5,1.75,0,(x,W,H2)=>{
    sky(x,W,H2,'#7cc4e0','#fbe3b0');burst(x,W*.5,H2*.52,W,36,'rgba(255,255,255,.16)','rgba(255,255,255,0)');
    cloud(x,W*.14,H2*.2,W*.06);cloud(x,W*.88,H2*.3,W*.05);hills(x,W,H2,.55);
    // the dream, and what it is chained to
    house(x,W*.74,H2*.75,W*.27);
    x.strokeStyle='#4c5458';x.lineWidth=W*.012;for(let i=0;i<6;i++){x.beginPath();x.ellipse(W*(.515-i*.03),H2*(.735+.012*S(i*2)),W*.02,W*.0105,i%2?.7:-.3,0,TAU);x.stroke()}
    ball(x,W*.29,H2*.7,W*.085,'#8d989b','#23282c');text(x,'30 YRS',W*.29,H2*.715,W*.032,'#fff',800);
    x.save();x.translate(W*.31,H2*.28);x.rotate(-.05);
    x.fillStyle='#b3261e';x.beginPath();for(let i=0;i<40;i++){const a=i*TAU/40,r=W*(i%2?.235:.265);x.lineTo(C(a)*r,S(a)*r*.72)}x.fill();
    text(x,'SPECIAL!',0,-H2*.085,H2*.075,'#ffe9b8',800);text(x,'8.23%',0,H2*.075,H2*.19,'#fff',800);text(x,'home financing',0,H2*.15,H2*.055,'#ffe9b8',600);x.restore();
    x.fillStyle=lit(x,'#23404f','#16303d',0,H2*.82,0,H2);x.fillRect(0,H2*.82,W,H2*.18);
    text(x,'Pull yourself up by the bootstraps',W/2,H2*.888,H2*.058,'#fff',600);text(x,'and skip those lattes!',W/2,H2*.955,H2*.058,'#ffd27a',700)
  },1000),
  loan:ad([3.25,2.55,BACK+.03],2.5,1.75,0,(x,W,H2)=>{
    sky(x,W,H2,'#9fd3e0','#e9f3ec');cloud(x,W*.62,H2*.14,W*.055);hills(x,W,H2,.52);
    // the starter home
    const X0=W*.7,Y=H2*.72,s=W*.36;
    blob(x,'rgba(20,30,10,.3)',X0,Y+s*.01,s*.62,s*.07);
    x.fillStyle=lit(x,'#d9b382','#b98d58',X0-s*.5,0,X0+s*.5,0);x.fillRect(X0-s*.5,Y-s*.55,s,s*.56);
    x.strokeStyle='rgba(90,63,38,.12)';x.lineWidth=2;for(let i=1;i<30;i++){x.beginPath();x.moveTo(X0-s*.5+i*s/30,Y-s*.55);x.lineTo(X0-s*.5+i*s/30,Y);x.stroke()}
    poly(x,'#a88455',[X0-s*.5,Y-s*.55],[X0-s*.64,Y-s*.76],[X0-s*.1,Y-s*.7],[X0,Y-s*.55]);poly(x,'#96744a',[X0+s*.5,Y-s*.55],[X0+s*.66,Y-s*.72],[X0+s*.12,Y-s*.72],[X0,Y-s*.55]);
    x.fillStyle='rgba(235,220,180,.75)';x.fillRect(X0-s*.04,Y-s*.55,s*.08,s*.2);
    x.fillStyle='#4a2f1a';x.fillRect(X0+s*.12,Y-s*.32,s*.17,s*.33);x.fillStyle='#fff6d8';x.fillRect(X0-s*.36,Y-s*.32,s*.2,s*.16);x.strokeStyle='#4a2f1a';x.lineWidth=s*.012;x.strokeRect(X0-s*.36,Y-s*.32,s*.2,s*.16);
    text(x,'THIS SIDE UP  ↑',X0-s*.2,Y-s*.06,s*.075,'#5a3f26',800);text(x,'FRAGILE',X0-s*.24,Y-s*.4,s*.075,'#b3261e',800);
    text(x,'STARTER HOMES',W*.05,H2*.19,H2*.12,'#23404f',800,'left');text(x,'from $900,000',W*.05,H2*.32,H2*.092,'#b3261e',800,'left');
    ['Cozy.','Airy.','Recyclable.'].forEach((q,i)=>text(x,q,W*.05,H2*(.45+i*.085),H2*.062,'#23404f',600,'left'));
    x.fillStyle=lit(x,'#23404f','#16303d',0,H2*.78,0,H2);x.fillRect(0,H2*.78,W,H2*.22);
    text(x,'Pay it off by age 104!',W/2,H2*.88,H2*.085,'#ffd27a',700);text(x,'Roof sold separately.',W/2,H2*.955,H2*.048,'#dfe9ec',500)
  },1000),
  vote:ad([-X+.03,2.3,.3],1.1,1.5,PI/2,(x,W,H2)=>{
    x.fillStyle='#ece7da';x.fillRect(0,0,W,H2);
    x.save();x.beginPath();x.rect(0,H2*.13,W,H2*.45);x.clip();sky(x,W,H2*.6,'#9fbccb','#e9e2f4');burst(x,W/2,H2*.36,W,24,'rgba(91,74,125,.16)','rgba(255,255,255,.1)');face(x,W/2,H2*.32,W*.165,{tie:'#5b4a7d'});
    // a thumb, up
    x.restore();
    x.fillStyle=lit(x,'#6b5a91','#4a3b69',0,0,W,0);x.fillRect(0,0,W,H2*.13);x.fillRect(0,H2*.87,W,H2*.13);
    text(x,'RE-ELECT SOMEBODY',W/2,H2*.09,W*.085,'#fff',700);
    text(x,'PROTECT YOUR ASSETS.',W/2,H2*.67,W*.08,'#23303a',700);text(x,'TAX THE YOUTH!',W/2,H2*.78,W*.118,'#b3261e',800);
    text(x,'Paid for by people with assets',W/2,H2*.945,W*.05,'#e9e2f4',500)
  }),
  coffee:ad([-X+.03,2.3,3],1.1,1.5,PI/2,(x,W,H2)=>{
    sky(x,W,H2,'#f8ecd9','#d9b48a');burst(x,W/2,H2*.4,W,28,'rgba(255,255,255,.25)','rgba(255,255,255,0)');
    text(x,'THE LATTE',W/2,H2*.13,W*.135,'#4a2a1a',800);text(x,'CALCULATOR',W/2,H2*.215,W*.115,'#4a2a1a',800);
    blob(x,'rgba(74,42,26,.25)',W*.5,H2*.51,W*.2,H2*.016);
    poly(x,lit(x,'#ffffff','#d5cbbd',W*.36,0,W*.64,0),[W*.37,H2*.28],[W*.63,H2*.28],[W*.59,H2*.51],[W*.41,H2*.51]);
    poly(x,lit(x,'#c79a6b','#94653a',W*.36,0,W*.64,0),[W*.38,H2*.34],[W*.62,H2*.34],[W*.603,H2*.44],[W*.397,H2*.44]);text(x,'$9',W/2,H2*.41,W*.1,'#fff3dc',800);
    x.fillStyle=lit(x,'#6d4227','#3a2012',W*.35,0,W*.65,0);x.fillRect(W*.35,H2*.262,W*.3,H2*.024);x.fillRect(W*.38,H2*.246,W*.24,H2*.018);
    text(x,'Skip one a day',W/2,H2*.6,W*.085,'#4a2a1a',600);text(x,'and buy a house in',W/2,H2*.665,W*.075,'#4a2a1a',500);
    text(x,'274 YEARS',W/2,H2*.79,W*.165,'#b3261e',800);text(x,'(275 with a garage)',W/2,H2*.86,W*.06,'#4a2a1a',500);text(x,'We are here to help.',W/2,H2*.935,W*.055,'#7b5233',500)
  }),
  grad:ad([-X+.03,2.3,5.9],1.1,1.5,PI/2,(x,W,H2)=>{
    sky(x,W,H2,'#3f6fb0','#a9d0ea');burst(x,W/2,H2*.42,W,30,'rgba(255,255,255,.1)','rgba(255,255,255,0)');
    text(x,'STUDENT LOANS',W/2,H2*.13,W*.115,'#fff',800);text(x,'now a FAMILY plan!',W/2,H2*.21,W*.08,'#ffe39a',700);
    // three hats: you, your children, their children
    [[.5,.36,.2],[.25,.52,.14],[.74,.545,.1]].forEach(([a,b,r])=>{const s=W*r,X0=W*a,Y=H2*b;poly(x,'#141b26',[X0-s*.5,Y],[X0+s*.5,Y],[X0+s*.42,Y+s*.5],[X0-s*.42,Y+s*.5]);poly(x,'#26313f',[X0,Y-s*.42],[X0+s*1.05,Y],[X0,Y+s*.42],[X0-s*1.05,Y]);x.strokeStyle='#e0b13c';x.lineWidth=s*.06;x.beginPath();x.moveTo(X0,Y);x.lineTo(X0+s*.8,Y+s*.1);x.lineTo(X0+s*.8,Y+s*.65);x.stroke();blob(x,'#e0b13c',X0+s*.8,Y+s*.72,s*.07,s*.14)});
    x.fillStyle='#f4efe2';x.fillRect(0,H2*.68,W,H2*.32);
    text(x,'Learn today.',W/2,H2*.76,W*.09,'#23404f',700);text(x,'Your grandchildren',W/2,H2*.84,W*.085,'#23404f',600);text(x,'finish paying in 2091.',W/2,H2*.905,W*.085,'#b3261e',700)
  }),
  safe:ad([X-.03,2.3,.3],1.1,1.5,-PI/2,(x,W,H2)=>{
    sky(x,W,H2,'#3f7563','#17332b');
    text(x,'YOUR MONEY',W/2,H2*.14,W*.13,'#f4efe2',800);text(x,'IS SAFE HERE',W/2,H2*.23,W*.13,'#f4efe2',800);
    // the pen, big as life, behind its chain
    x.save();x.translate(W*.5,H2*.5);x.rotate(-.7);x.fillStyle=lit(x,'#ffd982','#a87818',0,-W*.05,0,W*.05);x.fillRect(-W*.3,-W*.045,W*.52,W*.09);x.fillStyle=lit(x,'#3a4a5c','#0f1720',0,-W*.05,0,W*.05);x.fillRect(-W*.3,-W*.048,W*.2,W*.096);poly(x,'#d5dadb',[W*.22,-W*.04],[W*.34,0],[W*.22,W*.04]);x.restore();
    x.lineWidth=W*.026;for(let i=0;i<13;i++){x.strokeStyle=i%2?'#e4eaeb':'#98a4a7';x.beginPath();x.ellipse(W*(.06+i*.073),H2*(.42+.09*S(i*.5)+.012*i),W*.05,W*.028,i%2?.3:1.2,0,TAU);x.stroke()}
    x.fillStyle='#e0b13c';rr(x,W*.4,H2*.5,W*.2,H2*.12,W*.03);x.strokeStyle='#d5dadb';x.lineWidth=W*.03;x.beginPath();x.arc(W*.5,H2*.5,W*.062,PI,TAU);x.stroke();blob(x,'#5a3f12',W*.5,H2*.55,W*.018,W*.018);x.fillStyle='#5a3f12';x.fillRect(W*.492,H2*.55,W*.016,H2*.035);
    text(x,'(The pen is on a chain.)',W/2,H2*.78,W*.072,'#ffd27a',600);text(x,'Savings now earn 0.01%',W/2,H2*.87,W*.07,'#dff0e8',600);text(x,'before fees',W/2,H2*.93,W*.05,'#9fc0b2',500)
  }),
  retire:ad([X-.03,2.3,3],1.1,1.5,-PI/2,(x,W,H2)=>{
    sky(x,W,H2,'#f9b85f','#f07f5a');ball(x,W/2,H2*.47,W*.21,'#fff6cf','#ffd274');
    x.fillStyle=lit(x,'#3fa0a6','#1f6b78',0,H2*.48,0,H2*.64);x.fillRect(0,H2*.48,W,H2*.18);x.fillStyle='rgba(255,240,190,.55)';for(let i=0;i<7;i++)x.fillRect(W*(.5-.15+i*.012),H2*(.495+i*.018),W*(.3-i*.024),H2*.005);
    x.fillStyle=lit(x,'#f3e0b2','#d8bb80',0,H2*.6,0,H2*.72);x.beginPath();x.ellipse(W/2,H2*.73,W*.8,H2*.13,0,0,TAU);x.fill();
    // a desk on the beach, and you, still at it
    x.fillStyle='#4a2a1a';x.fillRect(W*.27,H2*.56,W*.46,H2*.018);x.fillRect(W*.3,H2*.57,W*.025,H2*.1);x.fillRect(W*.675,H2*.57,W*.025,H2*.1);
    x.fillStyle='#23282c';x.fillRect(W*.53,H2*.475,W*.16,H2*.07);x.fillRect(W*.6,H2*.54,W*.02,H2*.02);blob(x,'#d9a688',W*.4,H2*.46,W*.05,W*.055);blob(x,'#f4f1e8',W*.4,H2*.442,W*.055,W*.03);poly(x,'#5f8fb0',[W*.33,H2*.56],[W*.36,H2*.495],[W*.44,H2*.495],[W*.49,H2*.56]);
    x.strokeStyle='#6b4a2c';x.lineWidth=W*.025;x.beginPath();x.moveTo(W*.88,H2*.66);x.quadraticCurveTo(W*.9,H2*.5,W*.83,H2*.38);x.stroke();for(let i=0;i<6;i++){const a=-2.9+i*.62;x.strokeStyle='#3f7a4a';x.lineWidth=W*.03;x.beginPath();x.moveTo(W*.83,H2*.38);x.quadraticCurveTo(W*.83+C(a)*W*.12,H2*.36+S(a)*W*.1,W*.83+C(a)*W*.2,H2*.41+S(a)*W*.07);x.stroke()}
    text(x,'RETIRE EARLY!',W/2,H2*.13,W*.128,'#fff',800);text(x,'at 87',W/2,H2*.225,W*.12,'#fff3d0',800);
    x.fillStyle=lit(x,'#23404f','#16303d',0,H2*.74,0,H2);x.fillRect(0,H2*.74,W,H2*.26);
    text(x,'Ask about our plan:',W/2,H2*.81,W*.07,'#dfe9ec',500);text(x,'DON\'T.',W/2,H2*.925,W*.17,'#ffd27a',800)
  }),
  avo:ad([X-.03,2.75,5.65],1,.95,-PI/2,(x,W,H2)=>{
    sky(x,W,H2,'#f4efe2','#cfe0b4');
    // half an avocado, with a door where the stone was
    blob(x,'#2f4a22',W*.27,H2*.5,W*.2,H2*.33);blob(x,'#a9c763',W*.27,H2*.5,W*.178,H2*.305);blob(x,'#e6ecab',W*.27,H2*.52,W*.145,H2*.255);
    x.fillStyle='#6b4326';rr(x,W*.2,H2*.44,W*.14,H2*.29,W*.06);blob(x,'#e0b13c',W*.315,H2*.6,W*.012,W*.012);
    text(x,'SKIP 40,000',W*.72,H2*.24,W*.085,'#2f4a22',800);text(x,'AVOCADO TOASTS,',W*.72,H2*.35,W*.055,'#2f4a22',700);text(x,'get a door.',W*.72,H2*.52,W*.1,'#b3261e',800);
    text(x,'Just the door.',W*.72,H2*.65,W*.062,'#2f4a22',600);text(x,'House not included.',W*.72,H2*.86,W*.045,'#5f7a4a',500)
  }),
  rent:ad([-3.35,2.55,FRONT-.03],1.9,1.35,PI,(x,W,H2)=>{
    sky(x,W,H2,'#f7d9e0','#f0a9a0');for(let i=0;i<5;i++)house(x,W*(.12+i*.19),H2*.7,W*.13,['#f3e6cd','#dfe9ec','#f2efe6','#e9d8c0','#e6efd8'][i],['#b8492f','#2d7f86','#5b4a7d','#c9a24b','#3b8a5a'][i]);
    x.fillStyle='#79a858';x.fillRect(0,H2*.7,W,H2*.1);
    text(x,'NEW! RENT-TO-RENT',W/2,H2*.17,H2*.14,'#7d2a35',800);text(x,'Pay every month. Then keep paying.',W/2,H2*.29,H2*.07,'#4a2a1a',600);
    x.fillStyle='#7d2a35';x.fillRect(0,H2*.78,W,H2*.22);text(x,'After 30 years, it is still ours!',W/2,H2*.915,H2*.095,'#ffe39a',700)
  },900),
  cloudy:ad([3.35,2.55,FRONT-.03],1.9,1.35,PI,(x,W,H2)=>{
    sky(x,W,H2,'#5a6f86','#a9b8c4');cloud(x,W*.3,H2*.22,W*.1);cloud(x,W*.7,H2*.26,W*.09);
    // an umbrella with nothing between the ribs
    x.strokeStyle='#f4efe2';x.lineWidth=W*.012;x.beginPath();x.arc(W*.24,H2*.62,W*.15,PI,TAU);x.stroke();for(let i=0;i<5;i++){x.beginPath();x.moveTo(W*.24,H2*.62-W*.15);x.quadraticCurveTo(W*(.24+(i-2)*.05),H2*.62-W*.1,W*(.09+i*.075),H2*.62);x.stroke()}x.beginPath();x.moveTo(W*.24,H2*.62-W*.15);x.lineTo(W*.24,H2*.86);x.stroke();
    for(let i=0;i<9;i++)coin(x,W*(.08+i*.045+.02*S(i*3)),H2*(.3+.09*(i%4)),W*.018);
    text(x,'OVERDRAFT',W*.7,H2*.45,H2*.13,'#fff',800);text(x,'PROTECTION',W*.7,H2*.58,H2*.12,'#fff',800);
    text(x,'It protects our right',W*.7,H2*.72,H2*.07,'#ffe39a',600);text(x,'to charge you $35.',W*.7,H2*.81,H2*.07,'#ffe39a',600);text(x,'It is not that kind of umbrella.',W*.7,H2*.93,H2*.045,'#e1e8ec',500)
  },900),
  serve:{at:[0,2.36,TILL-.056],w:2.04,h:.25,px:[1020,125],draw:(x,W,H2)=>{x.fillStyle='#14080a';x.fillRect(0,0,W,H2);text(x,'NOW SERVING',W*.03,H2*.66,H2*.4,'#ff5a48',600,'left');text(x,'0012',W*.47,H2*.76,H2*.72,'#ffb03a',800);text(x,'WAIT: 6 TO 8 YEARS',W*.97,H2*.63,H2*.28,'#ff5a48',600,'right')}},
  number:{at:[1.72-S(.5)*.084,1.245,5.05+C(.5)*.084],w:.26,h:.2,ry:-.5,px:[390,300],draw:(x,W,H2)=>{x.fillStyle='#f6f3ea';x.fillRect(0,0,W,H2);text(x,'YOU ARE NUMBER',W/2,H2*.24,H2*.14,'#23303a',700);text(x,'8,412',W/2,H2*.66,H2*.42,'#b3261e',800);text(x,'Your time matters to someone',W/2,H2*.88,H2*.095,'#6a7378',500)}},
  app:{at:[-2.75,H+.53,TILL-.158],w:.95,h:.6,px:[760,480],draw:(x,W,H2)=>{sky(x,W,H2,'#ffffff','#dcebf0');text(x,'THIS WINDOW',W*.62,H2*.27,H2*.13,'#23404f',800);text(x,'IS NOW AN APP!',W*.62,H2*.43,H2*.12,'#2d7f86',800);text(x,'The app is down.',W*.62,H2*.62,H2*.09,'#b3261e',600);text(x,'Please visit a window.',W*.62,H2*.75,H2*.08,'#23404f',500);x.fillStyle='#1c2226';rr(x,W*.07,H2*.14,W*.2,H2*.72,W*.03);x.fillStyle='#9fd3e0';x.fillRect(W*.085,H2*.21,W*.17,H2*.56);text(x,':(',W*.17,H2*.55,H2*.2,'#23404f',800)}},
  vip:{at:[2.75,H+.53,TILL-.158],w:.95,h:.6,px:[760,480],draw:(x,W,H2)=>{sky(x,W,H2,'#2a2320','#120d0b');x.strokeStyle='#d8b04e';x.lineWidth=W*.012;x.strokeRect(W*.04,H2*.07,W*.92,H2*.86);text(x,'EXPRESS LANE',W/2,H2*.36,H2*.17,'#ffd98a',800);text(x,'Balances over',W/2,H2*.56,H2*.1,'#e8dcc0',500);text(x,'$10,000,000 only',W/2,H2*.72,H2*.12,'#ffd98a',700)}},
  lunch:{at:[4.25,H+.53,TILL-.158],w:.8,h:.5,rz:-.03,px:[640,400],draw:(x,W,H2)=>{x.fillStyle='#f3dc6b';x.fillRect(0,0,W,H2);text(x,'Back in 5 min',W/2,H2*.42,H2*.2,'#23303a',700);text(x,'(since March)',W/2,H2*.68,H2*.14,'#6a5a20',500)}},
  small:{at:[3.485,1.0,3],w:.62,h:.2,ry:-PI/2,px:[620,200],draw:(x,W,H2)=>{x.fillStyle='#2f5a4c';x.fillRect(0,0,W,H2);text(x,'LOANS',W/2,H2*.5,H2*.42,'#ffd27a',800);text(x,'Please have a (small) seat',W/2,H2*.83,H2*.2,'#f4efe2',500)}},
  atm:{at:[X-.632,1.24,5.65],w:.62,h:.46,ry:-PI/2,px:[620,460],draw:(x,W,H2)=>{sky(x,W,H2,'#1b4a7a','#0c2440');text(x,'Take out YOUR money?',W/2,H2*.18,H2*.11,'#fff',700);[['Withdrawal fee','$7.50'],['Fee for being a fee','$3.00'],['Fee for reading this','$1.25']].forEach(([a,b],i)=>{text(x,a,W*.07,H2*(.36+i*.13),H2*.085,'#cfe3f4',500,'left');text(x,b,W*.93,H2*(.36+i*.13),H2*.09,'#ffd27a',700,'right')});x.fillStyle='#3b8a5a';rr(x,W*.06,H2*.74,W*.4,H2*.17,12);x.fillStyle='#3b8a5a';rr(x,W*.54,H2*.74,W*.4,H2*.17,12);text(x,'YES',W*.26,H2*.86,H2*.1,'#fff',800);text(x,'ALSO YES',W*.74,H2*.86,H2*.1,'#fff',800)}},
  atmtop:{at:[X-.632,1.73,5.65],w:.74,h:.27,ry:-PI/2,px:[740,270],draw:(x,W,H2)=>{x.fillStyle='#23404f';x.fillRect(0,0,W,H2);text(x,'CASH-ISH',W/2,H2*.66,H2*.52,'#ffd27a',800)}},
  pig:{at:[-3.5+S(.75)*.389,.44,6+C(.75)*.389],w:.48,h:.17,ry:.75,px:[480,170],draw:(x,W,H2)=>{x.fillStyle=lit(x,'#e3c06a','#b98a2c',0,0,W,H2);x.fillRect(0,0,W,H2);text(x,'Please do not feed the pig.',W/2,H2*.43,H2*.2,'#3a2708',700);text(x,'The pig is fees.',W/2,H2*.78,H2*.24,'#3a2708',800)}},
  fees:{at:[-1.34,H+.215,TILL+.128],w:.42,h:.36,ry:.12,px:[504,432],draw:(x,W,H2)=>{
    x.fillStyle='#f6f3ea';x.fillRect(0,0,W,H2);x.fillStyle='#2f5a4c';x.fillRect(0,0,W,H2*.2);
    text(x,'OUR SIMPLE FEES',W/2,H2*.145,H2*.11,'#fff',700);
    [['Having money','$4'],['Not having money','$35'],['Asking about fees','$12'],['This sign','$2']].forEach(([a,b],i)=>{const y=H2*(.35+i*.165);text(x,a,W*.06,y,H2*.098,'#23303a',500,'left');text(x,b,W*.94,y,H2*.108,'#b3261e',700,'right')})
  }},
  sticker:{at:[-4.25,H+.55,TILL-.108],w:.9,h:.54,rz:.05,px:[500,300],draw:(x,W,H2)=>{
    x.fillStyle='#e0b13c';x.fillRect(0,0,W,H2);x.fillStyle='#23303a';x.fillRect(W*.03,H2*.05,W*.94,H2*.9);
    text(x,'TOO BIG',W/2,H2*.4,H2*.29,'#ffd27a',800);text(x,'TO WAIT IN LINE',W/2,H2*.66,H2*.17,'#fff',700);text(x,'VIP counter coming soon',W/2,H2*.85,H2*.1,'#b8c4c8',500)
  }},
  shut:{at:[1.45,H+.1,TILL+.133],w:.4,h:.14,ry:.1,px:[400,140],draw:(x,W,H2)=>{x.fillStyle='#f2efe6';x.fillRect(0,0,W,H2);text(x,'NEXT WINDOW',W/2,H2*.45,H2*.32,'#23303a',700);text(x,'(closed since 2008)',W/2,H2*.8,H2*.24,'#6a7378',500)}},
  ...bills('bill')
};
const ADS=['ad','loan','vote','coffee','grad','safe','retire','avo','rent','cloudy']; // the big ones, in a frame
const walls=[[-X-1,-X,-9,9],[X,X+1,-9,9],[-X,X,FRONT-.05,FRONT+2],[-X,X,-9,TILL+.42],[-1.3,-1.2,.9,4.1],[1.2,1.3,.9,4.1],
  ...COLS.flatMap(z=>[-2.6,2.6].map(x=>[x-.3,x+.3,z-.3,z+.3])),
  [-X,-3,1.6,4.2],[2.85,X,2.05,3.95],[X-.62,X,5.2,6.1],[-4.15,-2.85,5.4,6.6],[1.55,1.9,4.9,5.25],[-X,-4.1,0,.65],[4.1,X,0,.65],[-X,-4.35,4.5,4.95],[1.65,X,6.4,FRONT],[-X,-1.65,6.4,FRONT]];
return{rooms,ceiling,parts,pictures,walls,news,TILL,H,START:[0,5.7],TELLER:[0,-1.85],
  sun:[[2.2,13,5.2],[0,0,1.6],1.05,'#fff0d2'],sky:['#fff4e0','#d9bb8c',1.3],room:.6}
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
const parts={cash:{at:[0,-9,0],mk:cash}};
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
    text(x,'ALL YOUR SAVINGS',W/2,H*.6,H*.118,'#ffd27a',700);text(x,'No mortgage. No lawn. No boss.',W/2,H*.8,H*.085,'#f4efe2',500)}},
  ...bills('sold')
};
const walls=[[-9,-5.2,-9,9],[5.9,9,-9,9],[-9,9,4.9,9],[-9,9,-9,END+.12],[-1.02,-.22,-.05,.75],[-4.5,-3,-2,-1],[.5,1.6,-2,-1.3],[2.3,2.9,1.6,2.2]];
return{rooms,parts,pictures,walls,harbor,waves,SEA,END,BOATAT,BOATRY,ON,START:[.35,3.1],DEALER:[-.95,-.75],BARREL:[-.62,.84,.35],
  sun:[[6,12,7],[0,0,-1.5],2.5,'#ffe9c4'],sky:['#eef5f5','#b5ab92',1.5],room:0}
})();
return{bank,pier}
})();
