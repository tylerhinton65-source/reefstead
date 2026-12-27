/* What is on the billboards: eight made-up brands and a line of news, drawn once onto one picture.
   Never use a real brand. Each ad is painted on a space of 512 x 256, at twice that size on a PC, and has two versions side by side, which take turns, so it moves like an old neon sign.
   To add one: a line in L, with paint(x, f) where f is 0 or 1 for the version. NEWS is one long line in two halves. */
const ADS=(()=>{
const W=512,H=256,TK=48,PI=Math.PI,FONT='"Arial Black",Impact,"Inter Black",Inter,system-ui,sans-serif';
let x=null;
let K=1; // how many real dots one of ours is
// every shape is shaded like something round: light from the top left, dark at the bottom right. b: how wide the shading is, 0 for flat
function fill(c,f,b=9){
  x.fillStyle=c;
  x.beginPath();
  f();
  x.fill();
  if(!b)return;
  x.save();
  x.clip();
  x.strokeStyle=c;
  x.lineWidth=1.5;
  x.shadowBlur=b*1.3*K;
  for(const[t,s]of[['rgba(20,6,40,.62)',-.75],['rgba(255,255,255,.7)',.55]]){
    x.shadowColor=t;
    x.shadowOffsetX=b*s*.6*K;
    x.shadowOffsetY=b*s*K;
    x.stroke()
  }
  x.restore()
}
const line=(c,w,f)=>{x.strokeStyle=c;x.lineWidth=w;x.lineCap=x.lineJoin='round';x.beginPath();f();x.stroke()};
const oval=(c,a,b,r,s=r,t=0)=>fill(c,()=>x.ellipse(a,b,r,s,t,0,7),Math.min(r,s)<9?0:Math.min(r,s)*.3);
const box=(c,a,b,w,h,r=0)=>fill(c,()=>x.roundRect?x.roundRect(a,b,w,h,r):x.rect(a,b,w,h),Math.min(w,h)<14||w>400||h>200?0:Math.min(7,Math.min(w,h)*.14));
const poly=(c,P)=>fill(c,()=>P.forEach((p,i)=>i?x.lineTo(...p):x.moveTo(...p)),0);
// words that always fit in w
function text(s,a,b,size,c,w=480,o={}){
  x.save();
  x.translate(a,b);
  x.rotate(o.turn||0);
  x.textAlign=o.align||'center';
  x.textBaseline='middle';
  x.font=`900 ${size}px ${FONT}`;
  const m=x.measureText(s).width;
  if(m>w)x.font=`900 ${size*w/m}px ${FONT}`;
  const h=Math.min(size,m>w?size*w/m:size);
  // a soft shadow behind, letters that go from light to full color, and a bright upper edge on the big ones
  x.shadowColor='rgba(0,0,0,.45)';
  x.shadowBlur=h*.12*K;
  x.shadowOffsetY=h*.07*K;
  if(o.line){x.strokeStyle=o.line;x.lineWidth=o.lw||10;x.lineJoin='round';x.strokeText(s,0,0)}
  x.fillStyle=c;
  x.fillText(s,0,0);
  x.shadowColor='transparent';
  if(h>26){
    const g=x.createLinearGradient(0,-h*.42,0,h*.42);
    g.addColorStop(0,'rgba(255,255,255,.55)');
    g.addColorStop(.48,'rgba(255,255,255,0)');
    g.addColorStop(.52,'rgba(40,0,60,.12)');
    g.addColorStop(1,'rgba(40,0,60,.02)');
    x.fillStyle=g;
    x.fillText(s,0,0)
  }
  x.restore()
}
function sky(a,b){
  const g=x.createLinearGradient(0,0,0,H);
  g.addColorStop(0,a);
  g.addColorStop(1,b);
  x.fillStyle=g;
  x.fillRect(0,0,W,H)
}
// the finish on every ad: darker corners, a faint sheen and a thin bright edge
function finish(){
  let g=x.createRadialGradient(W/2,H*.45,H*.5,W/2,H/2,W*.62);
  g.addColorStop(0,'rgba(0,0,20,0)');
  g.addColorStop(1,'rgba(0,0,20,.42)');
  x.fillStyle=g;
  x.fillRect(0,0,W,H);
  g=x.createLinearGradient(0,0,W*.5,H);
  g.addColorStop(0,'rgba(255,255,255,.16)');
  g.addColorStop(.42,'rgba(255,255,255,.03)');
  g.addColorStop(.43,'rgba(255,255,255,0)');
  x.fillStyle=g;
  x.fillRect(0,0,W,H);
  x.strokeStyle='rgba(255,255,255,.3)';
  x.lineWidth=2;
  x.strokeRect(3,3,W-6,H-6)
}
function rays(c,a,b,n,off){
  for(let i=0;i<n;i++){
    const q=(i+off)/n*PI*2,s=PI/n*.5;
    poly(c,[[a,b],[a+Math.cos(q-s)*700,b+Math.sin(q-s)*700],[a+Math.cos(q+s)*700,b+Math.sin(q+s)*700]])
  }
}
const eye=(a,b,r,dx=0,dy=0,lid)=>{oval('#fff',a,b,r);oval('#16202a',a+dx*r*.4,b+dy*r*.4,r*.52);oval('#fff',a+dx*r*.4+r*.16,b+dy*r*.4-r*.2,r*.16);if(lid)fill(lid,()=>x.ellipse(a,b,r*1.1,r*1.1,0,PI,0))};

const L=[
{name:'Snailed It',paint(f){
  sky('#ffd23f','#ff9a1f');
  rays('#ffe27a',150,150,14,f*.5);
  for(let i=0;i<3;i++)box('#ffffff',-20+f*14+i*8,120+i*28,60-i*12,7,3);
  // a snail in a great hurry, with a parcel
  fill('#8fd16a',()=>{x.moveTo(56,206);x.quadraticCurveTo(120,186,196,190);x.quadraticCurveTo(208,150,214,122);x.quadraticCurveTo(232,102,246,122);x.quadraticCurveTo(250,176,236,206);x.closePath()});
  oval('#c65a2e',132,146,56);
  for(const[r,c]of[[44,'#ef8d4b'],[31,'#c65a2e'],[18,'#ef8d4b'],[7,'#c65a2e']])oval(c,132+(56-r)*.15,146+(56-r)*.12,r);
  for(const s of[0,1]){line('#8fd16a',8,()=>{x.moveTo(222+s*14,120);x.lineTo(206+s*26,86-f*5)});eye(206+s*26,82-f*5,11,1,0)}
  line('#3d6b2a',5,()=>{x.arc(236,142,12,.2,PI-.6)});
  box('#c99a5b',86,54-f*7,86,48,4);
  box('#e8c98d',122,54-f*7,14,48);
  text('SNAILED IT',378,78,52,'#fff',250,{line:'#a3270f',lw:12});
  text('SAME DAY DELIVERY*',378,138,24,'#4a1a08',242);
  box('#a3270f',262,166,234,40,20);
  text('*SOME DAY',378,187,24,'#ffe27a',210)
}},
{name:'Soggy Puffs',paint(f){
  sky('#ff5f8f','#b8327a');
  for(let i=0;i<9;i++)for(let j=0;j<5;j++)oval('#ff7fa6',i*64+(j%2)*32,j*64+f*6,13);
  text('SOGGY PUFFS',256,46,60,'#fff',470,{line:'#5b1049',lw:14});
  fill('#eafcff',()=>x.ellipse(150,150,112,30,0,0,7));
  fill('#7fd6ea',()=>x.ellipse(150,152,98,22,0,0,7));
  for(let i=0;i<13;i++){const a=i*2.4,r=Math.sqrt(i/13)*78;oval('#d98a2b',150+Math.cos(a)*r,150+Math.sin(a)*r*.2+(i%2?f*3:-f*3),15,11);oval('#7fd6ea',150+Math.cos(a)*r,150+Math.sin(a)*r*.2+(i%2?f*3:-f*3),5,3)}
  fill('#eafcff',()=>{x.moveTo(38,152);x.quadraticCurveTo(46,238,112,240);x.lineTo(188,240);x.quadraticCurveTo(254,238,262,152);x.ellipse(150,152,112,30,0,0,PI)});
  eye(118,204,12,f?1:-1,0);
  eye(182,204,12,f?1:-1,0);
  line('#5b1049',5,()=>{x.moveTo(134,222);x.quadraticCurveTo(150,f?232:216,166,222)});
  text('ALREADY',384,122,40,'#ffe27a',220,{line:'#5b1049',lw:8});
  text('SOGGY.',384,164,40,'#ffe27a',220,{line:'#5b1049',lw:8});
  text("YOU'RE WELCOME",384,214,22,'#fff',210)
}},
{name:'Barnacle & Sons',paint(f){
  sky('#12355b','#0b2038');
  for(let i=0;i<26;i++)oval(i%3==f?'#ffe9a8':'#7fa3c4',(i*97)%512,(i*53)%130,1.6+i%2);
  poly('#2a5a86',[[0,256],[0,196],[90,180],[200,200],[300,186],[420,204],[512,184],[512,256]]);
  const B=(a,b,s,lit)=>{
    poly('#d8cdb8',[[a-62*s,b],[a-26*s,b-84*s],[a+26*s,b-84*s],[a+62*s,b]]);
    for(let i=-2;i<3;i++)line('#a99a80',4*s,()=>{x.moveTo(a+i*11*s,b-82*s);x.lineTo(a+i*25*s,b)});
    fill('#4b3b4f',()=>x.ellipse(a,b-84*s,26*s,9*s,0,0,7));
    box(lit?'#ffd66b':'#3b4a63',a-15*s,b-54*s,30*s,54*s,15*s);
    for(let i=-1;i<2;i++)line('#ff9ab0',5*s,()=>{x.moveTo(a+i*9*s,b-86*s);x.quadraticCurveTo(a+i*20*s,b-112*s,a+i*26*s+(f?6:-6)*s,b-122*s)})
  };
  B(66,226,.72,!f);
  B(196,226,.62,f);
  B(130,238,1,true);
  text('BARNACLE',376,52,48,'#ffe9a8',250);
  text('& SONS REAL ESTATE',376,92,22,'#bcd6ee',246);
  line('#ffe9a8',3,()=>{x.moveTo(262,116);x.lineTo(490,116)});
  text('MOVE IN.',376,152,38,'#fff',240);
  text('NEVER LEAVE.',376,196,38,f?'#ff9ab0':'#fff',240)
}},
{name:'Octo Knits',paint(f){
  sky('#38c6b4','#16808a');
  for(let i=0;i<8;i++)box(i%2?'#2fb3a5':'#38c6b4',i*64,0,64,256);
  // eight sleeves, at last
  for(let i=0;i<8;i++){
    const s=i<4?-1:1,q=i%4,a=136+s*(26+q*9),e=136+s*(58+q*24),b=196+(q==3?-62:q==2?-10:26)+(i%2?f*8:-f*8);
    line('#e8503a',22,()=>{x.moveTo(a,158);x.quadraticCurveTo(e-s*8,166,e,b)});
    line('#fff3d6',22,()=>{x.moveTo(e-s*2,b-6);x.lineTo(e,b)});
    line('#c45fd0',15,()=>{x.moveTo(e,b+8);x.quadraticCurveTo(e+s*6,b+20,e+s*16,b+(q==3?2:18))})
  }
  box('#e8503a',92,118,88,74,24);
  for(const y of[136,156,176])for(let i=0;i<6;i++)poly('#fff3d6',[[98+i*13,y],[104+i*13,y-7],[110+i*13,y],[104+i*13,y+7]]);
  oval('#c45fd0',136,78,56,58);
  box('#fff3d6',98,112,76,16,8);
  eye(116,78,15,f?.8:-.8,.2);
  eye(156,78,15,f?.8:-.8,.2);
  line('#6d2478',5,()=>x.arc(136,96,12,.2,PI-.2));
  text('OCTO KNITS',378,64,54,'#fff',250,{line:'#0c4d57',lw:12});
  text('FINALLY,',378,128,34,'#ffe27a',230);
  text('ENOUGH',378,164,34,'#ffe27a',230);
  text('SLEEVES',378,200,34,'#ffe27a',230)
}},
{name:'Damp',paint(f){
  sky('#e9fbff','#8fdcf2');
  for(let i=0;i<14;i++)oval('#ffffff',(i*83)%512,230-((i*61+f*16)%240),4+i%4*3);
  // a bottle, sweating
  box('#1f7fc0',104,22,40,26,6);
  fill('#4fb8ea',()=>{x.moveTo(108,48);x.lineTo(140,48);x.quadraticCurveTo(142,76,168,92);x.lineTo(168,226);x.quadraticCurveTo(168,240,154,240);x.lineTo(94,240);x.quadraticCurveTo(80,240,80,226);x.lineTo(80,92);x.quadraticCurveTo(106,76,108,48)});
  box('#ffffff',80,120,88,64);
  text('DAMP.',124,152,28,'#1262a3',78);
  box('#a5e2fb',90,98,10,20,5);
  box('#a5e2fb',90,190,10,36,5);
  for(const[a,b]of[[62,120],[186,150],[58,190],[190,206]])fill('#4fb8ea',()=>{const y=b+f*8;x.moveTo(a,y-13);x.quadraticCurveTo(a+10,y+3,a,y+7);x.quadraticCurveTo(a-10,y+3,a,y-13)});
  text('DAMP.',352,70,86,'#1262a3',290);
  text('BOTTLED WATER',352,136,30,'#0d3d66',290);
  text('FOR PEOPLE',352,172,30,'#0d3d66',290);
  text('SURROUNDED BY IT',352,208,30,'#0d3d66',290)
}},
{name:'Radio Blubber',paint(f){
  sky('#5b2ea6','#25104f');
  for(let i=0;i<2;i++)line(`rgba(255,127,190,${(i+f)%2?.75:.3})`,7,()=>x.arc(196,132,56+i*24,-.6,.6));
  fill('#7fc4ff',()=>{x.moveTo(26,150);x.quadraticCurveTo(24,70,120,68);x.quadraticCurveTo(206,70,212,150);x.quadraticCurveTo(200,214,112,212);x.quadraticCurveTo(34,210,26,150)});
  fill('#e6f5ff',()=>{x.moveTo(212,156);x.quadraticCurveTo(200,214,112,212);x.quadraticCurveTo(70,212,50,192);x.quadraticCurveTo(140,196,212,156)});
  fill('#5fa6ea',()=>{x.moveTo(30,130);x.quadraticCurveTo(4,104,-6,70+f*10);x.quadraticCurveTo(26,74,44,104)});
  eye(162,132,13,1,-.2,f&&'#7fc4ff');
  line('#ffd23f',12,()=>x.arc(112,128,74,PI*1.06,PI*1.9));
  box('#ffd23f',88,112,34,54,14);
  box('#ffb01f',94,120,22,38,10);
  if(f)text('♪',238,70,44,'#ffd23f');else text('♫',250,54,44,'#ffd23f');
  text('RADIO BLUBBER',384,82,56,'#fff',236,{line:'#e0348a',lw:12});
  text('ONE SONG.',384,146,34,'#ffd23f',220);
  text('SIX HOURS.',384,186,34,'#ffd23f',220);
  text('NOW ON HOUR '+(f?'FOUR':'THREE'),384,224,16,'#d8c4ff',210)
}},
{name:'Clam Up Bank',paint(f){
  sky('#114b3c','#08251f');
  line('#d9b45a',5,()=>x.rect(10,10,W-20,H-20));
  // a vault with a smile
  fill('#e9a7b8',()=>{x.moveTo(34,164);x.quadraticCurveTo(134,250,234,164)});
  fill('#c97a92',()=>{x.moveTo(34,164);x.quadraticCurveTo(134,204,234,164);x.quadraticCurveTo(134,184,34,164)});
  const u=f?0:12;
  if(!f){fill('#5b1f35',()=>x.ellipse(134,160,92,16,0,0,7));oval('#fff8ee',134,154,15);oval('#ffffff',129,149,5)}
  fill('#f3bccb',()=>{x.moveTo(34,160-u);x.quadraticCurveTo(44,54-u,134,50-u);x.quadraticCurveTo(224,54-u,234,160-u);x.quadraticCurveTo(134,136-u,34,160-u)});
  for(let i=-3;i<4;i++)line('#dc94aa',5,()=>{x.moveTo(134+i*8,58-u);x.quadraticCurveTo(134+i*22,100-u,134+i*29,146-u)});
  eye(104,104-u,13,.6,.2,f&&'#dc94aa');
  eye(164,104-u,13,.6,.2,f&&'#dc94aa');
  text('CLAM UP',374,70,52,'#ffe08a',236);
  text('PRIVATE BANKING',374,110,20,'#d9b45a',226);
  text('YOUR PEARLS.',374,160,30,'#fff',232);
  text('OUR LIPS ARE SEALED.',374,196,30,'#fff',232)
}},
{name:'Sidle Taxis',paint(f){
  sky('#23262e','#0f1116');
  for(let i=0;i<17;i++){box((i+f)%2?'#ffc21f':'#0f1116',i*32,0,32,16);box((i+f)%2?'#0f1116':'#ffc21f',i*32,240,32,16)}
  const a=132+(f?8:-8);
  for(const s of[-1,1])for(let i=0;i<3;i++)line('#c9341f',11,()=>{x.moveTo(a+s*54,166+i*8);x.lineTo(a+s*(86+i*4),150+i*20+(i%2^f?6:0));x.lineTo(a+s*(98+i*3),196+i*12)});
  for(const s of[-1,1]){line('#ff5a3a',14,()=>{x.moveTo(a+s*62,150);x.lineTo(a+s*92,116)});oval('#ff5a3a',a+s*96,98,24,20);poly('#16191f',[[a+s*96,100],[a+s*(f?108:102),68],[a+s*(f?90:94),68]])}
  oval('#ff5a3a',a,162,74,46);
  oval('#ff8464',a-18,146,34,14,-.2);
  for(const s of[-1,1]){line('#ff5a3a',8,()=>{x.moveTo(a+s*20,124);x.lineTo(a+s*22,100)});eye(a+s*22,94,13,f?1:-1,0)}
  line('#6b150a',5,()=>x.arc(a,166,20,.2,PI-.2));
  box('#ffc21f',a-34,52,68,26,6);
  text('TAXI',a,66,20,'#16191f',60);
  text('SIDLE TAXIS',382,86,54,'#ffc21f',236);
  text('WE ONLY GO',382,142,32,'#fff',230);
  text(f?'SIDEWAYS →':'← SIDEWAYS',382,182,32,'#ff8464',230)
}}
];
const NEWS=[
  'KELP UP 3 POINTS   •   LOCAL CRAB WALKS SIDEWAYS AGAIN   •   WEATHER: WET   •',
  'TRAFFIC: ONE TURTLE, BOTH LANES   •   LOST: ONE DRY SOCK, REWARD   •   TUNA DECLINES COMMENT   •'
];
// everything on one picture. s is how sharp: 1 is 512 dots for each ad
function draw(s=1){
  const c=document.createElement('canvas'),rows=L.length;
  c.width=W*2*s;
  c.height=(H*rows+TK*2)*s;
  x=c.getContext('2d');
  x.scale(s,s);
  K=s;
  L.forEach((a,i)=>{for(const f of[0,1]){
    x.save();
    x.translate(f*W,i*H);
    x.beginPath();
    x.rect(0,0,W,H);
    x.clip();
    a.paint(f);
    finish();
    x.restore()
  }});
  x.fillStyle='#0a0d12';
  x.fillRect(0,H*rows,W*2,TK*2);
  NEWS.forEach((t,i)=>text(t,W,H*rows+TK*(i+.54),34,i?'#38ecd8':'#ffb545',W*2-16));
  x=null;
  return c
}
return{L,W,H,TK,rows:L.length,draw}
})();
