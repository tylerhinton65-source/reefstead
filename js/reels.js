/* What is on at the movies: THE LONELY LANTERN, 56 seconds, and four posters. All of it is painted here, in 2D. One global: REELS.
   js/game/shows.js puts it on the screens and frames. The slow parts (hills, bodies, the city) are painted once and then only moved. */
const REELS=(()=>{
const W=960,H=540,LOOP=56,PI=Math.PI,TAU=PI*2,S=Math.sin,C=Math.cos,{hash}=MODELS;
const sheet=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return c};
const ease=(a,b,t)=>{const u=Math.max(0,Math.min(1,(t-a)/(b-a)));return u*u*(3-2*u)};
const oval=(x,a,b,r,s,turn=0)=>{x.beginPath();x.ellipse(a,b,Math.max(0,r),Math.max(0,s),turn,0,TAU);x.fill()};
const down=(x,h,...c)=>{const g=x.createLinearGradient(0,0,0,h);c.forEach((q,i)=>g.addColorStop(i/(c.length-1),q));return g};
function glow(x,a,b,r,c,o=1){
  if(o<=0||r<=0)return;
  const g=x.createRadialGradient(a,b,0,a,b,r),q=u=>`rgba(${c},${o*u})`;
  g.addColorStop(0,q(1));
  g.addColorStop(.25,q(.42));
  g.addColorStop(.6,q(.1));
  g.addColorStop(1,q(0));
  x.fillStyle=g;
  x.fillRect(a-r,b-r,r*2,r*2)
}
// light is added to what is there, never painted over it
const lit=(x,f)=>{x.globalCompositeOperation='lighter';f();x.globalCompositeOperation='source-over'};

/* ---- things painted once ---- */
let kept={};
const once=(k,f)=>kept[k]||(kept[k]=f());
// a strip of sea floor twice as wide as the picture, its ends meeting: hills, kelp, fans and tubes in one dark tint with a lit edge
const ridge=(n,h0,c,edge,tall)=>once('r'+n,()=>sheet(W*2,H,(x,w,h)=>{
  const at=a=>h-h0-S(a/w*TAU*2+n)*h0*.28-S(a/w*TAU*5+n*2)*h0*.13-S(a/w*TAU*11)*h0*.05;
  const both=(a,f)=>{for(const s of a<220?[0,w]:a>w-220?[0,-w]:[0]){x.save();x.translate(a+s,at(a)+6);f();x.restore()}};
  x.lineCap='round';
  for(let i=0;i<tall;i++){
    const a=hash(i,n)*w,k=hash(i,n+4),z=.6+hash(i,n+8)*.7;
    both(a,()=>{
      x.scale(z*(1+n*.25),z*(1+n*.25));
      x.fillStyle=x.strokeStyle=k<.3?edge:c;
      if(k<.5)for(let j=0;j<4;j++){
        // kelp
        const u=(j-1.5)*13,v=110+hash(i,j)*120;
        x.lineWidth=3;
        x.beginPath();
        x.moveTo(u,0);
        x.bezierCurveTo(u+22,-v*.3,u-22,-v*.6,u+8,-v);
        x.stroke();
        for(let l=1;l<9;l++)oval(x,u+S(l*.8)*9+(l%2?9:-9),-v*l/9,10,3.4,l%2?-.5:.5)
      }else if(k<.75)for(let j=0;j<11;j++){
        // a fan
        const q=(j-5)*.17;
        x.lineWidth=4;
        x.beginPath();
        x.moveTo(0,0);
        x.quadraticCurveTo(S(q)*34,-46,S(q)*74+S(j)*6,-C(q)*84);
        x.stroke();
        oval(x,S(q)*74+S(j)*6,-C(q)*84,5,5)
      }else for(let j=0;j<5;j++){const u=(j-2)*15,v=34+hash(i,j+3)*50;x.fillRect(u-6,-v,12,v);oval(x,u,-v,8,4)}
    })
  }
  x.beginPath();
  x.moveTo(0,h);
  for(let a=0;a<=w;a+=8)x.lineTo(a,at(a));
  x.lineTo(w,h);
  x.fillStyle=down(x,h,edge,edge,c,c);
  x.fill();
  x.strokeStyle=edge;
  x.lineWidth=3;
  x.stroke()
}));
const slide=(x,pic,by,y=0)=>{const a=-(((by%(W*2))+W*2)%(W*2));x.drawImage(pic,a,y);if(a<-W)x.drawImage(pic,a+W*2,y)};
// the lantern fish itself, without tail, eye, mouth and lantern: those move
const body=()=>once('body',()=>sheet(420,330,x=>{
  x.translate(200,175);
  const skin=x.createRadialGradient(70,-60,10,0,0,170);
  skin.addColorStop(0,'#b9d3cf');
  skin.addColorStop(.35,'#6f97a3');
  skin.addColorStop(.75,'#3b6074');
  skin.addColorStop(1,'#1d3a4c');
  // the fin on the back, with rays
  x.fillStyle='#2f5266';
  x.beginPath();
  x.moveTo(-86,-60);
  x.bezierCurveTo(-90,-130,-50,-142,-18,-126);
  x.bezierCurveTo(4,-116,20,-108,30,-92);
  x.fill();
  x.strokeStyle='rgba(150,190,196,.5)';
  x.lineWidth=2.5;
  for(let i=0;i<8;i++){x.beginPath();x.moveTo(-72+i*12,-78);x.lineTo(-76+i*13,-122+Math.abs(i-3)*4);x.stroke()}
  x.fillStyle=skin;
  x.beginPath();
  x.moveTo(-128,-4);
  x.bezierCurveTo(-110,-82,-30,-112,46,-98);
  x.bezierCurveTo(116,-84,142,-34,138,8);
  x.bezierCurveTo(134,62,78,104,8,104);
  x.bezierCurveTo(-62,104,-116,58,-128,-4);
  x.fill();
  x.save();
  x.clip();
  // a paler belly, freckles, a cheek
  const g=x.createRadialGradient(40,96,10,30,80,130);
  g.addColorStop(0,'rgba(226,232,210,.75)');
  g.addColorStop(1,'rgba(226,232,210,0)');
  x.fillStyle=g;
  x.fillRect(-150,-20,320,150);
  for(let i=0;i<46;i++){x.fillStyle=`rgba(20,50,66,${.12+hash(i,3)*.2})`;oval(x,-110+hash(i,1)*150,-84+hash(i,2)*110,2+hash(i,4)*6,2+hash(i,5)*4)}
  glow(x,86,40,46,'240,150,130',.4);
  glow(x,96,-90,120,'255,236,190',.5);
  x.restore()
}));
const whale=()=>once('whale',()=>sheet(1100,420,x=>{
  x.fillStyle=down(x,420,'#4f93a8','#2a657d','#174357');
  x.beginPath();
  x.moveTo(1060,190);
  x.bezierCurveTo(1010,90,820,70,620,96);
  x.bezierCurveTo(420,120,260,170,150,176);
  x.bezierCurveTo(110,150,60,110,14,112);
  x.bezierCurveTo(50,140,70,170,84,190);
  x.bezierCurveTo(60,214,40,240,20,276);
  x.bezierCurveTo(70,262,120,232,160,210);
  x.bezierCurveTo(320,250,520,320,760,318);
  x.bezierCurveTo(920,314,1070,280,1060,190);
  x.fill();
  x.save();
  x.clip();
  x.fillStyle='rgba(190,214,214,.32)';
  oval(x,860,330,300,86,-.05);
  x.strokeStyle='rgba(12,40,56,.55)';
  x.lineWidth=4;
  for(let i=0;i<9;i++){x.beginPath();x.moveTo(1050-i*8,236+i*9);x.quadraticCurveTo(860,262+i*9,640+i*14,276+i*4);x.stroke()}
  x.restore();
  x.fillStyle='#123a4e';
  x.beginPath();
  x.moveTo(790,262);
  x.bezierCurveTo(740,330,640,392,560,398);
  x.bezierCurveTo(600,340,650,290,700,262);
  x.fill();
  x.fillStyle='#e8efe6';
  oval(x,934,206,9,7);
  x.fillStyle='#071b26';
  oval(x,937,207,5,5)
}));
// a city of domes and towers on the sea floor, the windows lit
const city=()=>once('city',()=>sheet(W+200,H,(x,w,h)=>{
  const base=h-70,win=(a,b,k)=>{x.fillStyle=['#ffd98a','#ffc26a','#9ff0e4','#ffeec0'][k%4];x.fillRect(a,b,5,7)};
  const tower=(a,wd,tall,z,k)=>{
    const g=x.createLinearGradient(a-wd/2,0,a+wd/2,0);
    g.addColorStop(0,z?'#1c4b5f':'#153a4c');
    g.addColorStop(.35,z?'#5d9aa8':'#2f6275');
    g.addColorStop(1,z?'#123646':'#0f2c3a');
    x.fillStyle=g;
    x.beginPath();
    x.moveTo(a-wd*.62,base+30);
    x.quadraticCurveTo(a-wd*.42,base-tall*.5,a-wd*.4,base-tall);
    x.quadraticCurveTo(a,base-tall-wd*.55,a+wd*.4,base-tall);
    x.quadraticCurveTo(a+wd*.42,base-tall*.5,a+wd*.62,base+30);
    x.fill();
    for(let j=0;j<tall/17;j++){
      const y=base-tall+8+j*17;
      x.fillStyle='rgba(8,30,42,.55)';
      x.fillRect(a-wd*.42,y+9,wd*.84,3);
      for(let i=0;i<wd*.8/9;i++)if(hash(i+k*7,j+k)>.36)win(a-wd*.38+i*9,y,i+j+k)
    }
    x.strokeStyle='#8fd8d4';
    x.lineWidth=2;
    x.beginPath();
    x.moveTo(a,base-tall-wd*.24);
    x.lineTo(a,base-tall-wd*.24-34);
    x.stroke();
    x.fillStyle='#ff9a6a';
    oval(x,a,base-tall-wd*.24-36,4,4)
  };
  lit(x,()=>{glow(x,w/2,base,430,'255,200,120',.42);glow(x,w*.3,base,260,'90,220,220',.3);glow(x,w*.75,base,260,'90,220,220',.25)});
  [[150,44,120],[330,52,210],[700,46,190],[880,56,250],[1040,40,130]].forEach(([a,b,c],i)=>tower(a,b,c,0,i));
  [[240,60,170],[455,70,300],[790,64,170],[960,60,150]].forEach(([a,b,c],i)=>tower(a,b,c,1,i+5));
  // skybridges, a train on its rail, and the great dome in the middle
  x.strokeStyle='#8fc7c4';
  x.lineWidth=7;
  for(const[a,b,y]of[[240,455,120],[455,700,150],[790,880,110]]){x.beginPath();x.moveTo(a,base-y);x.quadraticCurveTo((a+b)/2,base-y-14,b,base-y);x.stroke()}
  const g=x.createRadialGradient(590,base-60,10,610,base,150);
  g.addColorStop(0,'#fff2c4');
  g.addColorStop(.45,'#6fc0ac');
  g.addColorStop(1,'#1f5c6c');
  x.fillStyle=g;
  x.beginPath();
  x.arc(610,base+20,130,PI,TAU);
  x.fill();
  x.strokeStyle='rgba(210,244,238,.7)';
  x.lineWidth=2.5;
  for(const q of[1,.66,.3]){x.beginPath();x.ellipse(610,base+20,130*q,130,0,PI,TAU);x.stroke()}
  for(const q of[.4,.75]){x.beginPath();x.moveTo(610-130*C(q),base+20-130*S(q));x.lineTo(610+130*C(q),base+20-130*S(q));x.stroke()}
  x.fillStyle='#234c3c';
  for(let i=0;i<9;i++)oval(x,530+i*20,base+4-S(i)*8,16,20+hash(i,2)*18);
  x.fillStyle=down(x,h,'#0c2937','#0c2937','#06151e');
  x.beginPath();
  x.moveTo(0,h);
  for(let a=0;a<=w;a+=10)x.lineTo(a,base+16+S(a*.012)*12+S(a*.05)*4);
  x.lineTo(w,h);
  x.fill()
}));

/* ---- things that move ---- */
function fish(x,a,b,s,t,{look=1,joy=.2,dir=1,on=1}={}){
  const sw=S(t*5),lx=172+S(t*2)*8,ly=-150+S(t*2.6)*9,p=1+.08*S(t*5);
  x.save();
  x.translate(a,b+S(t*1.7)*8*s);
  x.scale(s*dir,s);
  x.rotate(S(t*1.1)*.03);
  // the tail, bending as it swims
  x.fillStyle='#34586c';
  x.beginPath();
  x.moveTo(-112,-14);
  x.bezierCurveTo(-150,-20,-176,-58+sw*14,-206,-70+sw*22);
  x.bezierCurveTo(-188,-20+sw*14,-188,24+sw*14,-206,66+sw*22);
  x.bezierCurveTo(-170,50+sw*10,-150,26,-112,18);
  x.fill();
  x.strokeStyle='rgba(150,190,196,.45)';
  x.lineWidth=2.5;
  for(let i=-3;i<4;i++){x.beginPath();x.moveTo(-134,i*4);x.quadraticCurveTo(-168,i*10+sw*8,-196,i*19+sw*20);x.stroke()}
  x.drawImage(body(),-200,-175);
  // the fin at its side
  x.save();
  x.translate(-24,34);
  x.rotate(.35+S(t*4)*.3);
  x.fillStyle='#4a7587';
  oval(x,-34,8,44,21,.1);
  x.strokeStyle='rgba(190,220,220,.5)';
  for(let i=-2;i<3;i++){x.beginPath();x.moveTo(-6,2);x.lineTo(-72,8+i*8);x.stroke()}
  x.restore();
  // the mouth, up or down with its mood, and teeth nobody needs to be afraid of
  const my=joy*22;
  x.fillStyle='#1b2f3b';
  x.beginPath();
  x.moveTo(44,42);
  x.quadraticCurveTo(92,52+my,136,18+(1-joy)*14);
  x.quadraticCurveTo(96,64+my*1.5,44,42);
  x.fill();
  x.strokeStyle='#16303c';
  x.lineWidth=5;
  x.lineCap='round';
  x.beginPath();
  x.moveTo(42,42-joy*5);
  x.quadraticCurveTo(92,52+my,138,18+(1-joy)*14);
  x.stroke();
  x.fillStyle='#f6f1de';
  for(let i=0;i<5;i++){
    const u=.2+i*.15,X=(1-u)*(1-u)*44+2*u*(1-u)*92+u*u*136,Y=(1-u)*(1-u)*42+2*u*(1-u)*(52+my)+u*u*(18+(1-joy)*14);
    x.beginPath();
    x.moveTo(X-6,Y);
    x.lineTo(X+(i%2?1:-1),Y+(i%2?12:-13));
    x.lineTo(X+6,Y);
    x.fill()
  }
  // the eye
  const shut=t%4.7>4.54;
  x.fillStyle='#1b3a4a';
  oval(x,74,-28,33,34);
  if(shut){x.strokeStyle='#9fc0c4';x.lineWidth=4;x.beginPath();x.moveTo(48,-26);x.quadraticCurveTo(74,-16,100,-26);x.stroke()}
  else{
    x.fillStyle='#f5f3e6';
    oval(x,74,-28,28,29);
    const q=x.createRadialGradient(78+look*8,-28,2,78+look*8,-28,18);
    q.addColorStop(0,'#0b1a22');
    q.addColorStop(.55,'#0b1a22');
    q.addColorStop(.6,'#c98a2b');
    q.addColorStop(1,'#7a4a16');
    x.fillStyle=q;
    oval(x,78+look*8,-28,17,18);
    x.fillStyle='#fff';
    oval(x,85+look*8,-37,6,6);
    oval(x,72+look*8,-20,2.6,2.6);
    // a sad brow, or a happy one
    x.strokeStyle='#2b4c5c';
    x.lineWidth=6;
    x.beginPath();
    x.moveTo(44,-66-joy*6+(1-joy)*4);
    x.quadraticCurveTo(72,-84-joy*6,102,-70-(1-joy)*12+joy*4);
    x.stroke()
  }
  // the lantern
  x.strokeStyle='#3c6478';
  x.lineWidth=7;
  x.beginPath();
  x.moveTo(34,-96);
  x.bezierCurveTo(60,-190,140,-210,lx,ly-10);
  x.stroke();
  lit(x,()=>{glow(x,lx,ly,250*p,'255,206,110',.75*on);glow(x,lx,ly,60*p,'255,244,200',.9*on)});
  x.fillStyle='#fff6d0';
  oval(x,lx,ly,15*p,17*p);
  x.restore();
  return[a+lx*s*dir,b+ly*s]
}
function jelly(x,a,b,s,t,c){
  const p=S(t*2.2),w=46*(1+p*.12),h=40*(1-p*.14);
  x.save();
  x.translate(a+S(t*.6)*10,b);
  x.scale(s,s);
  lit(x,()=>glow(x,0,0,130,c,.4));
  x.lineCap='round';
  for(let i=0;i<9;i++){
    const u=(i-4)*w/5;
    x.strokeStyle=`rgba(${c},${.55-Math.abs(i-4)*.05})`;
    x.lineWidth=i%2?2:4.5;
    x.beginPath();
    x.moveTo(u,4);
    x.bezierCurveTo(u+S(t*2+i)*12,44,u-S(t*1.7+i)*16,84,u+S(t*1.4+i)*18,120+i%3*26);
    x.stroke()
  }
  const g=x.createRadialGradient(-10,-h*.6,4,0,-6,w*1.1);
  g.addColorStop(0,'rgba(255,255,255,.95)');
  g.addColorStop(.35,`rgba(${c},.75)`);
  g.addColorStop(1,`rgba(${c},.28)`);
  x.fillStyle=g;
  x.beginPath();
  x.moveTo(-w,4);
  x.bezierCurveTo(-w,-h*1.35,w,-h*1.35,w,4);
  for(let i=5;i>=0;i--)x.quadraticCurveTo(-w+(i+.5)*w/3,14,-w+i*w/3,4);
  x.fill();
  x.fillStyle='rgba(255,255,255,.4)';
  for(const q of[-1,1])for(const v of[0,1])oval(x,q*12,-18+v*12-6,8,5,q*.5);
  x.restore()
}
function sub(x,a,b,s,t,dir=-1,beam=1){
  x.save();
  x.translate(a,b+S(t*1.3)*6);
  x.scale(s*dir,s);
  if(beam>0)lit(x,()=>{
    const g=x.createLinearGradient(74,0,480,0);
    g.addColorStop(0,`rgba(255,240,190,${.5*beam})`);
    g.addColorStop(1,'rgba(255,240,190,0)');
    x.fillStyle=g;
    x.beginPath();
    x.moveTo(74,-6);
    x.lineTo(480,-120);
    x.lineTo(480,140);
    x.lineTo(74,16);
    x.fill()
  });
  x.fillStyle='#b9762a';
  x.beginPath();
  x.moveTo(-20,-44);
  x.lineTo(-14,-80);
  x.lineTo(22,-80);
  x.lineTo(30,-44);
  x.fill();
  x.strokeStyle='#8d9aa0';
  x.lineWidth=5;
  x.beginPath();
  x.moveTo(8,-80);
  x.lineTo(8,-104);
  x.lineTo(26,-104);
  x.stroke();
  x.fillStyle='#c65f3f';
  x.fillRect(-106,-9,24,18);
  for(const q of[-1,1]){x.beginPath();x.moveTo(-60,q*22);x.lineTo(-104,q*50);x.lineTo(-92,q*12);x.fill()}
  x.fillStyle='#8d9aa0';
  oval(x,-110,0,5,6+30*Math.abs(S(t*13)));
  const g=x.createRadialGradient(22,-34,6,0,0,96);
  g.addColorStop(0,'#ffe9a4');
  g.addColorStop(.45,'#eaae35');
  g.addColorStop(1,'#a0661c');
  x.fillStyle=g;
  oval(x,-4,0,86,50);
  x.strokeStyle='rgba(110,66,16,.5)';
  x.lineWidth=3;
  for(const q of[-44,4]){x.beginPath();x.ellipse(q,0,11,Math.sqrt(1-(q+4)*(q+4)/7396)*49,0,-PI/2,PI/2);x.stroke()}
  for(const q of[-46,-6,36]){
    x.fillStyle='#7d5220';
    oval(x,q,-4,18,18);
    const w=x.createRadialGradient(q-4,-9,2,q,-4,14);
    w.addColorStop(0,'#ffffff');
    w.addColorStop(1,'#ffd98a');
    x.fillStyle=w;
    oval(x,q,-4,13,13)
  }
  x.fillStyle='#fff6d0';
  oval(x,78,3,8,13);
  x.restore()
}
function snow(x,run,t,n=60){
  for(let i=0;i<n;i++){
    const u=hash(i,6),a=(((hash(i,1)*W*1.4-run*(.3+u))%(W*1.1))+W*1.1)%(W*1.1),b=(hash(i,2)*H+t*(4+u*9))%H,r=1+u*u*5;
    x.fillStyle=`rgba(205,235,235,${u>.85?.12:.4*(1-u*.5)})`;
    oval(x,a,b,r,r)
  }
}
function rays(x,t,o){
  lit(x,()=>{for(let i=0;i<6;i++){
    const a=i*190-60+S(t*.2+i)*40,g=x.createLinearGradient(0,0,0,H*.9);
    g.addColorStop(0,`rgba(130,215,215,${o*(.5+.5*S(t*.5+i*2))})`);
    g.addColorStop(1,'rgba(130,215,215,0)');
    x.fillStyle=g;
    x.beginPath();
    x.moveTo(a,0);
    x.lineTo(a+60,0);
    x.lineTo(a-60,H);
    x.lineTo(a-210,H);
    x.fill()
  }})
}
function words(x,s,y,size,o=1,c='255,240,205',font='600'){
  if(o<=0)return;
  x.font=`${font} ${size}px Georgia,serif`;
  x.textAlign='center';
  x.fillStyle=`rgba(0,0,0,${o*.55})`;
  x.fillText(s,W/2+2,y+3);
  x.fillStyle=`rgba(${c},${o})`;
  x.fillText(s,W/2,y)
}
const between=(a,b,t)=>ease(a,a+.7,t)*(1-ease(b-.7,b,t));
const line=(x,s,a,b,t)=>words(x,s,H-34,32,between(a,b,t));
const sea=(x,...c)=>{x.fillStyle=down(x,H,...c);x.fillRect(0,0,W,H)};
const hills=(x,run,y=0)=>{slide(x,ridge(1,150,'#0d3040','#1b5064',16),run*.35,y*.4);slide(x,ridge(2,92,'#092430','#13404f',16),run*.8,y)};

/* ---- the scenes: from, to, and what is in them ---- */
const SCENES=[
  [0,6.5,(x,t)=>{
    sea(x,'#0a2c40','#051722','#020b12');
    const o=ease(.5,2.5,t),a=W/2+S(t*.5)*60;
    lit(x,()=>glow(x,a,H*.38,420,'255,196,100',.4*o));
    hills(x,t*14,30);
    snow(x,t*20,t);
    words(x,'THE LONELY LANTERN',H*.5,76,ease(1.2,2.8,t),'255,224,140','700');
    words(x,'a very short film',H*.5+56,32,ease(2.6,3.8,t))
  }],
  [6.5,16,(x,t)=>{
    const u=t-6.5,run=u*110;
    sea(x,'#11506a','#0a3044','#051824');
    rays(x,t,.1);
    slide(x,ridge(0,220,'#124258','#1d5d74',12),run*.15);
    slide(x,ridge(1,150,'#0d3040','#1b5064',16),run*.35);
    const a=-150+ease(0,4,u)*W*.62+u*8,b=H*.5+S(u*.9)*22;
    const[lx]=[a+80];
    lit(x,()=>glow(x,lx,H*.78,260,'255,190,95',.35));
    fish(x,a,b,.78,t,{look:S(t*1.3)*.9,joy:.1});
    slide(x,ridge(2,92,'#092430','#13404f',16),run*.8);
    snow(x,run,t);
    line(x,'Down where it is always night, there was a little light.',7.6,15.4,t)
  }],
  [16,24,(x,t)=>{
    const u=t-16;
    sea(x,'#155a76','#0c3a50','#061d2b');
    rays(x,t,.16);
    // somebody big goes by, far away, and does not see it
    x.globalAlpha=.95;
    x.drawImage(whale(),-1000+u*245,8+S(u*.8)*12,1000,382);
    x.globalAlpha=1;
    snow(x,u*30,t,40);
    fish(x,W*.33-u*4,H*.68,1.65+u*.02,t,{look:u<2?.2:u<6?.2+(u-2)*.2:-.6,joy:u<4.5?.3:.02,on:u>5?1-ease(5,7,u)*.45:1});
    line(x,'It had nobody to shine for.',18.6,23.6,t)
  }],
  [24,32,(x,t)=>{
    const u=t-24;
    sea(x,'#1b2c5c','#151f45','#0a1026');
    hills(x,u*12,40);
    const c=['150,220,255','255,160,214','180,170,255','140,245,220'];
    for(let i=0;i<11;i++){const s=.45+hash(i,9)*.75;if(s<.85)jelly(x,hash(i,3)*W,H*1.15-((u*(20+s*26)+hash(i,5)*640)%(H*1.5)),s,t+i,c[i%4])}
    fish(x,W*.42,H*.56,.62,t,{look:S(u*1.6),joy:.25});
    for(let i=0;i<11;i++){const s=.45+hash(i,9)*.75;if(s>=.85)jelly(x,hash(i,3)*W,H*1.25-((u*(20+s*26)+hash(i,5)*640)%(H*1.6)),s*1.25,t+i,c[i%4])}
    snow(x,u*10,t,30);
    line(x,'The jellyfish were pretty. They were not talkers.',25,31.4,t)
  }],
  [32,41,(x,t)=>{
    const u=t-32,near=ease(0,5,u),joy=ease(4,5.4,u);
    sea(x,'#0f4a62','#0a3145','#051824');
    hills(x,40+u*10,10);
    lit(x,()=>glow(x,W*.98-near*180,H*.45,300+near*120,'255,236,180',.35*near));
    sub(x,W+230-near*430,H*.47,1.15,t,-1,.6+.4*near-joy*.6);
    fish(x,W*.27,H*.53,.95,t,{look:1,joy:.15+joy*.85});
    if(u>5)lit(x,()=>glow(x,W*.52,H*.42,330*ease(5,6.5,u),'255,214,130',.45));
    snow(x,u*20,t);
    line(x,'Hello?',33,36,t);
    line(x,'Oh! You glow too.',37,40.6,t)
  }],
  [41,56,(x,t)=>{
    const u=t-41,z=1.5-.5*ease(0,8,u);
    sea(x,'#1b6d84','#0e4256','#072030');
    rays(x,t,.14);
    x.save();
    x.translate(W/2,H*.8);
    x.scale(z,z);
    x.translate(-W/2,-H*.8);
    x.drawImage(city(),-100,0);
    // windows that blink on, and a train
    lit(x,()=>{for(let i=0;i<16;i++)glow(x,60+hash(i,1)*840,H-120-hash(i,2)*210,16,'255,220,150',.5+.5*S(t*1.4+i*3));glow(x,((u*70)%(W+100))-50,H-66,34,'255,240,200',.9)});
    x.restore();
    snow(x,u*8,t,50);
    const f=ease(1,10,u);
    sub(x,W*.2+f*W*.2,H*.36+f*44,.62-f*.26,t,1,.7);
    fish(x,-60+f*W*.34,H*.52+f*20,.62-f*.3,t,{look:1,joy:1});
    line(x,'And over the hill, there was a whole city of them.',43,49.6,t);
    words(x,'THE END',H*.42,84,between(50.2,55.6,t),'255,224,140','700')
  }]
];
function draw(x,t){
  const s=SCENES.find(q=>t<q[1])||SCENES[5];
  s[2](x,t);
  // it goes dark for a moment between scenes, and at the edges
  const k=Math.min(ease(s[0],s[0]+.45,t),1-ease(s[1]-.45,s[1],t));
  if(k<1){x.fillStyle=`rgba(0,0,0,${1-k})`;x.fillRect(0,0,W,H)}
  x.drawImage(once('edge',()=>sheet(W,H,q=>{
    const v=q.createRadialGradient(W/2,H/2,H*.55,W/2,H/2,W*.64);
    v.addColorStop(0,'rgba(0,0,0,0)');
    v.addColorStop(1,'rgba(0,0,0,.6)');
    q.fillStyle=v;
    q.fillRect(0,0,W,H)
  })),0,0)
}

/* ---- four posters side by side, each 512 by 768 ---- */
const PW=512,PH=768;
function title(x,L,y,size,c,font='Impact,"Arial Black",sans-serif'){
  x.textAlign='center';
  L.forEach((s,i)=>{
    let z=size;
    do x.font=`700 ${z}px ${font}`;while(x.measureText(s).width>PW-60&&(z-=3)>10);
    x.fillStyle='rgba(0,0,0,.45)';
    x.fillText(s,PW/2+3,y+i*size*1.02+4);
    x.fillStyle=c;
    x.fillText(s,PW/2,y+i*size*1.02)
  })
}
const small=(x,s,y,c,z=21)=>{x.font=`600 ${z}px Georgia,serif`;x.textAlign='center';x.fillStyle=c;x.fillText(s,PW/2,y)};
const POSTERS=[
  x=>{
    x.fillStyle=down(x,PH,'#14586f','#0b3346','#041019');
    x.fillRect(0,0,PW,PH);
    x.save();
    x.translate(-150,228);
    x.globalAlpha=.8;
    slide(x,ridge(1,150,'#0d3040','#1b5064',16),500);
    x.restore();
    fish(x,214,430,1.12,2.2,{look:1,joy:.05});
    title(x,['THE LONELY','LANTERN'],100,82,'#ffe08a','Georgia,serif');
    small(x,'It only wanted somebody to shine for.',640,'#f3e6c4',25);
    small(x,'56 SECONDS. BRING TISSUES.',715,'#8fc7c4',20)
  },
  x=>{
    // a pipe, a man with a bucket, and a lot of water
    x.fillStyle=down(x,PH,'#e8a23c','#d9643a','#7a2430');
    x.fillRect(0,0,PW,PH);
    x.strokeStyle='rgba(255,226,150,.28)';
    x.lineWidth=26;
    for(let i=0;i<18;i++){x.beginPath();x.moveTo(256,330);x.lineTo(256+C(i*PI/9)*700,330+S(i*PI/9)*700);x.stroke()}
    x.strokeStyle='#33424b';
    x.lineWidth=54;
    x.beginPath();
    x.moveTo(-20,240);
    x.lineTo(190,240);
    x.quadraticCurveTo(256,240,256,300);
    x.stroke();
    x.strokeStyle='#5f7580';
    x.lineWidth=14;
    x.beginPath();
    x.moveTo(-20,228);
    x.lineTo(190,228);
    x.stroke();
    x.fillStyle='#26343c';
    x.fillRect(218,290,76,24);
    x.fillStyle='#7fd6e0';
    for(let i=0;i<20;i++){const a=(i-9.5)*.07;x.beginPath();x.moveTo(256+(i-9.5)*3,314);x.quadraticCurveTo(256+a*230,360,256+a*420,500+hash(i,3)*60);x.lineTo(256+a*420+12,500);x.quadraticCurveTo(256+a*250,360,262+(i-9.5)*3,314);x.fill()}
    x.fillStyle='#1c6d80';
    x.beginPath();
    x.moveTo(0,PH);
    for(let a=0;a<=PW;a+=8)x.lineTo(a,560+S(a*.05)*10);
    x.lineTo(PW,PH);
    x.fill();
    x.fillStyle='#1d2329';
    oval(x,256,470,25,29);
    x.fillStyle='#ffd23f';
    x.beginPath();
    x.arc(256,462,29,PI,TAU);
    x.fill();
    x.fillRect(220,459,72,7);
    x.fillStyle='#1d2329';
    x.beginPath();
    x.moveTo(204,600);
    x.quadraticCurveTo(206,500,256,498);
    x.quadraticCurveTo(306,500,308,600);
    x.fill();
    x.strokeStyle='#1d2329';
    x.lineWidth=20;
    x.lineCap='round';
    for(const s of[-1,1]){x.beginPath();x.moveTo(256+s*38,524);x.quadraticCurveTo(256+s*88,500,256+s*70,436);x.stroke()}
    x.fillStyle='#b8c4c8';
    x.beginPath();
    x.moveTo(172,390);
    x.lineTo(340,390);
    x.lineTo(320,444);
    x.lineTo(192,444);
    x.fill();
    title(x,['20,000 LEAKS','UNDER THE SEA'],92,72,'#fff3d2');
    small(x,'One wrench. No spare parts.',650,'#fff3d2',26);
    small(x,'BASED ON A TRUE BASE',716,'#ffd23f',20)
  },
  x=>{
    // eight arms, eight microphones
    x.fillStyle=down(x,PH,'#4a2a78','#8c2f7a','#e0607a');
    x.fillRect(0,0,PW,PH);
    x.fillStyle='rgba(255,240,200,.16)';
    for(const s of[-1,1]){x.beginPath();x.moveTo(256+s*250,0);x.lineTo(256-s*70,640);x.lineTo(256+s*150,640);x.fill()}
    x.fillStyle='rgba(255,226,160,.85)';
    oval(x,256,628,226,42);
    x.lineCap='round';
    for(let i=0;i<8;i++){
      const s=i%2?1:-1,j=i>>1,X=256+s*(120+j*28),Y=[300,410,520,612][j]-(j==0?40:0);
      x.strokeStyle='#e8743c';
      for(let k=0;k<14;k++){
        const u=k/14,v=(k+1)/14,P=q=>[(1-q)*(1-q)*(256+s*34)+2*q*(1-q)*(256+s*(150+j*16))+q*q*X,(1-q)*(1-q)*450+2*q*(1-q)*(590-j*8)+q*q*Y];
        x.lineWidth=34*(1-u*.7);
        x.beginPath();
        x.moveTo(...P(u));
        x.lineTo(...P(v));
        x.stroke()
      }
      x.strokeStyle='#22222c';
      x.lineWidth=9;
      x.beginPath();
      x.moveTo(X,Y+16);
      x.lineTo(X+s*4,Y-30);
      x.stroke();
      x.fillStyle='#c9d2d6';
      oval(x,X+s*4,Y-38,14,16)
    }
    const g=x.createRadialGradient(220,300,10,256,360,130);
    g.addColorStop(0,'#ffc08a');
    g.addColorStop(.5,'#ee7f43');
    g.addColorStop(1,'#b4482a');
    x.fillStyle=g;
    x.beginPath();
    x.moveTo(176,470);
    x.bezierCurveTo(110,330,150,226,256,222);
    x.bezierCurveTo(362,226,402,330,336,470);
    x.quadraticCurveTo(256,520,176,470);
    x.fill();
    for(const s of[-1,1]){
      x.fillStyle='#fff8e6';
      oval(x,256+s*38,392,27,30);
      x.fillStyle='#1c1420';
      x.fillRect(256+s*38-18,390,36,9)
    }
    x.fillStyle='#6e1f28';
    x.beginPath();
    x.arc(256,436,32,0,PI);
    x.fill();
    x.fillStyle='#fff8e6';
    x.fillRect(230,436,52,8);
    title(x,['KRAKEN UP'],122,104,'#ffe08a');
    small(x,'He has eight arms and one good joke.',700,'#fff3d2',24);
    small(x,'LIVE AT THE DEEP END',738,'#ffe08a',19)
  },
  x=>{
    // a cod in a suit, half in the dark
    x.fillStyle='#0a0a0c';
    x.fillRect(0,0,PW,PH);
    glow(x,190,330,330,'190,130,70',.6);
    x.fillStyle='#17171b';
    x.beginPath();
    x.moveTo(20,650);
    x.quadraticCurveTo(50,500,190,478);
    x.lineTo(330,478);
    x.quadraticCurveTo(470,500,494,650);
    x.fill();
    x.fillStyle='#ece5d3';
    x.beginPath();
    x.moveTo(196,480);
    x.lineTo(324,480);
    x.lineTo(258,600);
    x.fill();
    x.fillStyle='#101014';
    for(const s of[-1,1]){x.beginPath();x.moveTo(258,506);x.lineTo(258+s*44,486);x.lineTo(258+s*44,528);x.fill()}
    x.fillStyle='#b9232f';
    for(let i=0;i<6;i++)oval(x,372+S(i)*12,552+C(i)*12,12,12);
    x.fillStyle='#e25560';
    oval(x,372,552,9,9);
    const g=x.createLinearGradient(110,0,400,0);
    g.addColorStop(0,'#d8c49a');
    g.addColorStop(.45,'#8d7b58');
    g.addColorStop(1,'#2a2620');
    x.fillStyle=g;
    x.beginPath();
    x.moveTo(256,196);
    x.bezierCurveTo(160,204,128,300,150,390);
    x.bezierCurveTo(166,462,210,496,256,498);
    x.bezierCurveTo(302,496,346,462,362,390);
    x.bezierCurveTo(384,300,352,204,256,196);
    x.fill();
    x.fillStyle='rgba(60,46,26,.5)';
    for(let i=0;i<34;i++)oval(x,170+hash(i,1)*170,214+hash(i,2)*110,3+hash(i,3)*6,3+hash(i,4)*4);
    for(const s of[-1,1]){
      x.fillStyle=s<0?'#f2ead2':'#8f8a78';
      oval(x,256+s*62,318,25,20);
      x.fillStyle='#14100c';
      oval(x,256+s*62,322,11,12);
      x.fillStyle=s<0?'#a8946a':'#4a4334';
      x.fillRect(256+s*62-28,294,56,18)
    }
    x.strokeStyle='#2a1d12';
    x.lineWidth=8;
    x.lineCap='round';
    x.beginPath();
    x.moveTo(190,430);
    x.quadraticCurveTo(256,396,322,430);
    x.stroke();
    x.strokeStyle='#8d7b58';
    x.lineWidth=7;
    x.beginPath();
    x.moveTo(256,470);
    x.lineTo(254,506);
    x.stroke();
    title(x,['THE CODFATHER'],122,80,'#f2ead2','Georgia,serif');
    small(x,'An offer you can’t re-fish.',692,'#f2ead2',28);
    small(x,'PART ONE OF ONE',734,'#a8946a',18)
  }
];
const posters=()=>sheet(PW*4,PH,x=>POSTERS.forEach((f,i)=>{x.save();x.translate(i*PW,0);x.beginPath();x.rect(0,0,PW,PH);x.clip();f(x);x.restore()}));
return{W,H,LOOP,draw,posters}
})();
