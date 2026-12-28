/* What is on: THE LONELY LANTERN at the movies, 56 seconds, four posters, and nine seconds of reef on television. One global: REELS.
   Put together in 2D from photographs of the game's own animals, sub and corals, which js/game/studio.js takes the first time they are
   needed. js/game/shows.js and home.js put it on the screens and frames. The slow parts (sea floor, light) are painted once and only moved. */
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
/* The animals, the sub and the corals are photographs of the ones in the game (js/game/studio.js). Until they are ready there is only sea.
   cut(id,look) gives them in the light of a scene: c is laid over them, add brightens them first, haze is the water in between */
const cut=(id,look,o)=>{
  const k='cut '+id+' '+look;
  if(kept[k])return kept[k];
  const L=STUDIO.get(id);
  return L&&(kept[k]=L.map(p=>sheet(p.width,p.height,(x,w,h)=>{
    x.drawImage(p,0,0);
    if(o.add){x.globalCompositeOperation='lighter';x.globalAlpha=o.add;x.drawImage(p,0,0);x.globalAlpha=1}
    x.globalCompositeOperation='multiply';
    x.fillStyle=down(x,h,...o.c);
    x.fillRect(0,0,w,h);
    if(o.haze){x.globalCompositeOperation='source-over';x.fillStyle=o.haze;x.fillRect(0,0,w,h)}
    x.globalCompositeOperation='destination-in';
    x.drawImage(p,0,0)
  })))
};
const NIGHT={c:['#cfe6ff','#7fa6d8','#4a6ea8'],add:.85},DAY={c:['#ffffff','#cfeaf0','#7fb4c8'],add:.25};
// one picture out of a set, u rounds into its movement
const still=(L,u)=>L[Math.floor(((u%1)+1)%1*L.length)];
/* A strip of sea floor twice as wide as the picture, its ends meeting: rocks, corals and kelp on a slope of sand.
   n: far (0), middle (1), near (2). c: the colour of its light. haze and much: the water in front of it */
const HUES=['#ff6fa0','#ff8a4d','#e8c94a','#a57bf0','#4fc4b4','#ff9db8','#6fa8ff'];
const ridge=(name,n,h0,{c,haze,much,sand=['#c9b98e','#6d7a68']})=>{
  const k='r'+name+n;
  if(kept[k])return kept[k];
  const P=['rock','stag','tubes','fans','brains','kelp'].map(q=>STUDIO.get(q));
  if(P.some(q=>!q))return null;
  const[rock,stag,tubes,fans,brains,kelp]=P.map(q=>q[0]);
  return kept[k]=sheet(W*2,H,(x,w,h)=>{
    const at=a=>h-h0-S(a/w*TAU*2+n)*h0*.28-S(a/w*TAU*5+n*2)*h0*.13-S(a/w*TAU*11)*h0*.05;
    const tint=(p,q)=>once('t'+q+p.width+p.height+P.findIndex(l=>l[0]==p),()=>sheet(p.width/2,p.height/2,(y,a,b)=>{
      y.drawImage(p,0,0,a,b);
      y.globalCompositeOperation='multiply';
      y.fillStyle=q;
      y.fillRect(0,0,a,b);
      y.globalCompositeOperation='destination-in';
      y.drawImage(p,0,0,a,b)
    }));
    // what stands at a, z high, its foot a little in the ground
    const put=(p,q,a,z,sink,flip)=>{
      const i=tint(p,q),b=z*p.width/p.height;
      for(const s of a<240?[0,w]:a>w-240?[0,-w]:[0]){
        x.save();
        x.translate(a+s,at(a)+sink);
        x.scale(flip?-1:1,1);
        x.drawImage(i,-b/2,-z,b,z);
        x.restore()
      }
    };
    const size=.75+n*.45,m=[26,22,16][n];
    for(let i=0;i<m;i++)if(hash(i,n+4)<.55)put(kelp,['#6d8f2e','#8a9a34','#4f8038'][i%3],hash(i,n)*w,(190+hash(i,n+7)*150)*size*.8,10,i%2);
    // the slope, with ripples and grains
    x.beginPath();
    x.moveTo(0,h);
    for(let a=0;a<=w;a+=8)x.lineTo(a,at(a));
    x.lineTo(w,h);
    x.save();
    x.clip();
    const g=x.createLinearGradient(0,h-h0*1.45,0,h);
    g.addColorStop(0,sand[0]);
    g.addColorStop(1,sand[1]);
    x.fillStyle=g;
    x.fillRect(0,0,w,h);
    x.lineCap='round';
    for(let j=1;j<16;j++){
      const d=j*j*1.5+j*5;
      x.lineWidth=1.5+j*.5;
      for(const[o,q]of[[0,'rgba(60,56,40,.1)'],[-2-j*.3,'rgba(255,246,214,.1)']]){
        x.strokeStyle=q;
        x.beginPath();
        for(let a=0;a<=w;a+=10){const y=at(a)+d+o+S(a/w*TAU*(23+j)+j*2)*(2+j*.5);a?x.lineTo(a,y):x.moveTo(a,y)}
        x.stroke()
      }
    }
    for(let i=0;i<700;i++){x.fillStyle=i%2?'rgba(70,60,40,.25)':'rgba(255,250,225,.25)';x.fillRect(hash(i,41)*w,h-hash(i,42)*h0*1.4,2,2)}
    x.restore();
    for(let i=0;i<m*.7;i++)put(rock,['#7f9296','#8c9590','#6d7f86'][i%3],hash(i,n+20)*w,(34+hash(i,n+21)*62)*size,20*size,i%2);
    for(let i=0;i<m*2.2;i++){
      const q=[stag,tubes,fans,brains,stag,fans][i%6];
      put(q,HUES[Math.floor(hash(i,n+30)*7)],hash(i,n+31)*w,(38+hash(i,n+32)*58)*size*(q==brains?.6:1),(6+hash(i,n+33)*22)*size,i%2)
    }
    // the light and the water
    const own=x.globalCompositeOperation='source-atop';
    x.globalCompositeOperation='multiply';
    const mask=sheet(w,h,y=>y.drawImage(x.canvas,0,0));
    x.fillStyle=c;
    x.fillRect(0,0,w,h);
    x.globalCompositeOperation='destination-in';
    x.drawImage(mask,0,0);
    x.globalCompositeOperation=own;
    x.globalAlpha=much;
    x.fillStyle=haze;
    x.fillRect(0,0,w,h);
    x.globalAlpha=1;
    // darker toward the bottom, where no light reaches
    const e=x.createLinearGradient(0,h-h0,0,h);
    e.addColorStop(0,'rgba(2,12,20,0)');
    e.addColorStop(1,'rgba(2,12,20,.6)');
    x.fillStyle=e;
    x.fillRect(0,0,w,h);
    x.globalCompositeOperation='source-over'
  })
};
const slide=(x,pic,by,y=0)=>{if(!pic)return;const a=-(((by%(W*2))+W*2)%(W*2));x.drawImage(pic,a,y);if(a<-W)x.drawImage(pic,a+W*2,y)};

/* ---- things that move ---- */
// the lantern fish. on: how bright its lamp is. It returns where the lamp is
function fish(x,a,b,s,t,{dir=1,on=1,tilt=0}={}){
  const L=cut('angler','night',NIGHT),p=1+.08*S(t*5);
  b+=S(t*1.7)*8*s;
  x.save();
  x.translate(a,b);
  x.scale(s*dir,s);
  x.rotate(S(t*1.1)*.05+tilt);
  if(L)x.drawImage(still(L,t*.85),-210,-170);
  // the lamp, and its light on its own face
  const lx=172,ly=-85;
  if(L)lit(x,()=>{
    glow(x,lx,ly,300*p,'255,190,95',.55*on);
    glow(x,lx,ly,95*p,'255,226,150',.9*on);
    glow(x,lx,ly,30,'255,255,240',on)
  });
  x.restore();
  return[a+lx*s*dir,b+ly*s]
}
// a whale beats its tail up and down, so its picture is bent in thin strips
function whale(x,a,b,s,t,look='night',o=NIGHT){
  const L=cut('whale',look,o);
  if(!L)return;
  const p=L[0],n=80,q=p.width/n;
  for(let i=0;i<n;i++){
    const u=1-i/n,y=(S(t*1.5-u*2.2)*u*u*58-S(t*1.5+.5)*(1-u)*(1-u)*9)*s;
    x.drawImage(p,i*q,0,q,p.height,a+i*q*s,b+y,q*s+.6,p.height*s)
  }
}
function jelly(x,a,b,s,t,c){
  const L=cut('jelly',c,{c:[`rgb(${c})`,`rgb(${c})`,'#5a6fb0'],add:.5});
  if(!L)return;
  x.save();
  x.translate(a+S(t*.6)*10,b);
  x.rotate(S(t*.5)*.1);
  x.scale(s,s);
  lit(x,()=>{glow(x,0,-70,170,c,.32);x.drawImage(still(L,t*.36),-100,-130)});
  x.globalAlpha=.7;
  x.drawImage(still(L,t*.36),-100,-130);
  x.restore()
}
function sub(x,a,b,s,t,dir=-1,beam=1,look='night',o={c:['#e8f4ff','#a9c8e8','#5f86b4'],add:.25},bt=t){
  const L=cut('minnow',look,o);
  if(!L)return;
  x.save();
  x.translate(a,b+S(t*1.3)*6);
  x.scale(s*dir,s);
  x.rotate(S(t*.9)*.025);
  x.drawImage(L[0],-160,-105,320,210);
  if(beam>0)lit(x,()=>{
    for(const[y,w]of[[-62,1],[18,.7]]){
      const g=x.createRadialGradient(100,y,0,100,y,440);
      g.addColorStop(0,`rgba(255,240,200,${.55*beam*w})`);
      g.addColorStop(.35,`rgba(255,236,190,${.2*beam*w})`);
      g.addColorStop(1,'rgba(255,240,190,0)');
      x.fillStyle=g;
      x.globalAlpha=.3;
      // four cones inside each other, so that the edge is soft
      for(const q of[1,.82,.62,.4]){
        x.beginPath();
        x.moveTo(100,y-7);
        x.lineTo(540,y+15-120*q);
        x.lineTo(540,y+15+120*q);
        x.lineTo(100,y+7);
        x.fill()
      }
      x.globalAlpha=1;
      glow(x,100,y,46,'255,246,214',.9*beam*w)
    }
    glow(x,74,-14,90,'255,214,140',.3)
  });
  x.restore();
  // bubbles from behind
  bubbles(x,a-dir*150*s,b,s,bt,dir)
}
function bubbles(x,a,b,s,t,dir=1){
  for(let i=0;i<14;i++){
    const u=(t*.45+i*.137)%1,r=(1.5+hash(i,3)*4.5)*s*(1+u*.5),X=a-dir*u*70*s+S(i*5+u*9)*7*s,Y=b-u*170*s+(i%3)*9*s;
    x.strokeStyle=`rgba(214,246,250,${.65*(1-u)})`;
    x.lineWidth=1.4;
    x.beginPath();
    x.arc(X,Y,r,0,TAU);
    x.stroke();
    x.fillStyle=`rgba(255,255,255,${.6*(1-u)})`;
    oval(x,X-r*.35,Y-r*.35,r*.25,r*.25)
  }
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
const FAR={c:'#5c93bd',haze:'#1b5d78',much:.62},MID={c:'#5580ad',haze:'#0f3d55',much:.34},NEAR={c:'#46688f',haze:'#06222f',much:.2};
const hills=(x,run,y=0)=>{slide(x,ridge('n',1,150,MID),run*.35,y*.4);slide(x,ridge('n',2,84,NEAR),run*.8,y)};

/* ---- the scenes: from, to, and what is in them ---- */
const SCENES=[
  [0,6.5,(x,t)=>{
    sea(x,'#0d3a54','#061d2b','#020b12');
    const o=ease(.5,2.5,t),a=W/2+S(t*.5)*60;
    lit(x,()=>glow(x,a,H*.38,460,'255,186,92',.5*o));
    hills(x,t*14,30);
    snow(x,t*20,t);
    words(x,'THE LONELY LANTERN',H*.5,76,ease(1.2,2.8,t),'255,224,140','700');
    words(x,'a very short film',H*.5+56,32,ease(2.6,3.8,t))
  }],
  [6.5,16,(x,t)=>{
    const u=t-6.5,run=u*110;
    sea(x,'#15607c','#0c3c53','#051a27');
    rays(x,t,.13);
    slide(x,ridge('n',0,215,FAR),run*.15);
    slide(x,ridge('n',1,140,MID),run*.35);
    const a=-190+ease(0,4,u)*W*.62+u*8,b=H*.47+S(u*.9)*22;
    const[lx,ly]=fish(x,a,b,.95,t);
    // its light on the ground as it passes
    x.save();
    x.translate(lx,H*.86);
    x.scale(1,.3);
    lit(x,()=>glow(x,0,0,330,'255,196,110',.5));
    x.restore();
    slide(x,ridge('n',2,78,NEAR),run*.8,8);
    lit(x,()=>glow(x,lx,ly,420,'255,190,95',.13));
    snow(x,run,t);
    line(x,'Down where it is always night, there was a little light.',7.6,15.4,t)
  }],
  [16,24,(x,t)=>{
    const u=t-16;
    sea(x,'#1a6a88','#0e4560','#062030');
    rays(x,t,.2);
    slide(x,ridge('n',0,190,FAR),u*14,40);
    // somebody big goes by, far away, and does not see it
    whale(x,-1000+u*235,-10+S(u*.8)*12,1.12,t,'far',{c:['#ffffff','#a9d2e4','#4d7f9c'],add:.35,haze:'rgba(20,86,112,.34)'});
    snow(x,u*30,t,40);
    fish(x,W*.3-u*4,H*.66,1.35+u*.02,t,{on:u>5?1-ease(5,7,u)*.55:1,tilt:-.1*ease(1,3,u)+.2*ease(5,7,u)});
    line(x,'It had nobody to shine for.',18.6,23.6,t)
  }],
  [24,32,(x,t)=>{
    const u=t-24;
    sea(x,'#22387a','#192556','#0b122c');
    rays(x,t,.08);
    slide(x,ridge('j',1,140,{c:'#6a72c0',haze:'#1d2c66',much:.42}),u*5,50);
    slide(x,ridge('j',2,80,{c:'#4d509a',haze:'#0c1433',much:.25}),u*12,40);
    const c=['150,220,255','255,160,214','190,170,255'],far=i=>.45+hash(i,9)*.75;
    for(let i=0;i<11;i++)if(far(i)<.85)jelly(x,hash(i,3)*W,H*1.3-((u*(20+far(i)*26)+hash(i,5)*640)%(H*1.7)),far(i)*.9,t+i,c[i%3]);
    fish(x,W*.42,H*.52,.8,t,{tilt:S(u*1.6)*.08});
    for(let i=0;i<11;i++)if(far(i)>=.85)jelly(x,hash(i,3)*W,H*1.4-((u*(20+far(i)*26)+hash(i,5)*640)%(H*1.8)),far(i)*1.2,t+i,c[i%3]);
    snow(x,u*10,t,30);
    line(x,'The jellyfish were pretty. They were not talkers.',25,31.4,t)
  }],
  [32,41,(x,t)=>{
    const u=t-32,near=ease(0,5,u),joy=ease(4,5.4,u);
    sea(x,'#135671','#0b384e','#051a27');
    slide(x,ridge('n',0,200,FAR),40+u*4,20);
    hills(x,40+u*10,10);
    lit(x,()=>glow(x,W*.98-near*180,H*.42,300+near*120,'255,236,180',.3*near));
    fish(x,W*.25,H*.5,1.05,t,{tilt:-.06*joy});
    sub(x,W+230-near*430,H*.44,1.3,t,-1,.45+.4*near-joy*.55);
    if(u>5)lit(x,()=>glow(x,W*.5,H*.42,380*ease(5,6.5,u),'255,214,130',.4));
    snow(x,u*20,t);
    line(x,'Hello?',33,36,t);
    line(x,'Oh! You glow too.',37,40.6,t)
  }],
  [41,56,(x,t)=>{
    const u=t-41,z=1.32-.32*ease(0,9,u),C0=STUDIO.get('city');
    sea(x,'#0e4a78','#0a2f55','#061c33');
    if(C0){
      x.save();
      x.translate(W*.5,H*.62);
      x.scale(z,z);
      x.drawImage(C0[0],-W*.5,-H*.62,W,H);
      // the lamps on the towers breathe
      lit(x,()=>{for(const[a,b,c,i]of[[.434,.113,'255,90,90',0],[.594,.158,'190,250,255',1],[.671,.32,'255,190,120',2],[.842,.245,'255,120,110',3]])glow(x,(a-.5)*W,(b-.62)*H,30,c,.5+.5*S(t*2+i*1.7))});
      x.restore()
    }
    rays(x,t,.12);
    snow(x,u*8,t,50);
    const f=ease(1,10,u);
    sub(x,-120+f*W*.52,H*.3+f*20,.8-f*.35,t,1,.55);
    fish(x,-260+f*W*.53,H*.44+f*8,.62-f*.27,t);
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
// light from above in a fan, for a stage or the sea
const shaft=(x,a,b,wide,h,c,o)=>lit(x,()=>{
  const g=x.createLinearGradient(0,0,0,h);
  g.addColorStop(0,`rgba(${c},${o})`);
  g.addColorStop(1,`rgba(${c},0)`);
  x.fillStyle=g;
  x.beginPath();
  x.moveTo(a-12,-10);
  x.lineTo(a+12,-10);
  x.lineTo(b+wide,h);
  x.lineTo(b-wide,h);
  x.fill()
});
const show=(x,L,a,b,w,flip)=>{
  if(!L)return;
  const h=w*L[0].height/L[0].width;
  x.save();
  x.translate(a,b);
  x.scale(flip?-1:1,1);
  x.drawImage(L[0],-w/2,-h/2,w,h);
  x.restore()
};
const POSTERS=[
  x=>{
    x.fillStyle=down(x,PH,'#17657f','#0b3a50','#04131e');
    x.fillRect(0,0,PW,PH);
    shaft(x,120,30,90,560,'150,225,230',.2);
    shaft(x,300,330,120,620,'150,225,230',.16);
    x.save();
    x.translate(-150,228);
    slide(x,ridge('n',0,215,FAR),300,-20);
    slide(x,ridge('n',1,140,MID),620,16);
    x.restore();
    for(const[a,b,s,c,q]of[[64,300,.46,'255,160,214',2],[210,272,.28,'150,220,255',5],[468,520,.32,'190,170,255',8]])jelly(x,a,b,s,q,c);
    lit(x,()=>glow(x,417,331,420,'255,180,84',.5));
    show(x,cut('star','night',{c:['#ffffff','#b9c6e6','#50689c'],add:.75}),246,420,520);
    lit(x,()=>{glow(x,417,331,250,'255,196,100',.75);glow(x,417,331,70,'255,240,190',1)});
    x.save();
    x.translate(-420,262);
    slide(x,ridge('n',2,84,NEAR),900,0);
    x.restore();
    snow(x,40,3,46);
    title(x,['THE LONELY','LANTERN'],100,82,'#ffe08a','Georgia,serif');
    small(x,'It only wanted somebody to shine for.',650,'#f3e6c4',25);
    small(x,'56 SECONDS. BRING TISSUES.',722,'#8fd6d2',20)
  },
  x=>{
    // a burst pipe, a lot of water, and what there is to fix it with
    x.fillStyle=down(x,PH,'#f0a63c','#d4583a','#54203a');
    x.fillRect(0,0,PW,PH);
    lit(x,()=>glow(x,256,300,420,'255,214,130',.55));
    x.strokeStyle='rgba(255,226,150,.16)';
    x.lineWidth=26;
    for(let i=0;i<18;i++){x.beginPath();x.moveTo(256,330);x.lineTo(256+C(i*PI/9)*700,330+S(i*PI/9)*700);x.stroke()}
    // the jet
    const jet=(n,wide,c,z)=>{for(let i=0;i<n;i++){
      const q=(hash(i,z)-.5)*2,l=.35+hash(i,z+1)*.65,g=x.createLinearGradient(0,360,0,600);
      g.addColorStop(0,`rgba(${c},.85)`);
      g.addColorStop(1,`rgba(${c},.12)`);
      x.strokeStyle=g;
      x.lineWidth=1+hash(i,z+2)*5;
      x.beginPath();
      x.moveTo(256+q*14,390);
      x.quadraticCurveTo(256+q*wide*.55,404+l*30,256+q*wide*l*1.2,410+l*180);
      x.stroke()
    }};
    jet(80,230,'150,226,240',60);
    jet(60,150,'235,252,255',70);
    show(x,STUDIO.get('pipes'),256,338,560);
    for(let i=0;i<130;i++){
      const q=(hash(i,80)-.5)*430,b=410+hash(i,81)*160;
      x.fillStyle=`rgba(236,252,255,${.35+hash(i,82)*.5})`;
      oval(x,256+q,b,1+hash(i,83)*3.4,1.4+hash(i,83)*4)
    }
    // the water in the room, seen from the side
    const top=a=>566+S(a*.021)*9+S(a*.06)*3;
    x.save();
    x.beginPath();
    x.moveTo(0,PH);
    for(let a=0;a<=PW;a+=4)x.lineTo(a,top(a));
    x.lineTo(PW,PH);
    x.clip();
    x.fillStyle=down(x,PH,'#2fa6b8','#2fa6b8','#2fa6b8','#1b7f98','#0a3650');
    x.fillRect(0,540,PW,PH);
    for(let i=0;i<5;i++)lit(x,()=>glow(x,40+i*110,590+i%2*30,90,'170,250,250',.24));
    for(const[id,a,b,z]of[['clown',70,628,.5],['clown',142,652,.4],['tang',452,630,-.46],['tang',396,654,-.36]]){
      const L=cut(id,'day',DAY);
      if(L)show(x,L,a,b,150*Math.abs(z),z<0)
    }
    x.restore();
    show(x,STUDIO.get('bucket'),256,538,190);
    const dip=x.createLinearGradient(0,560,0,606);
    dip.addColorStop(0,'rgba(47,166,184,.7)');
    dip.addColorStop(1,'rgba(47,166,184,0)');
    x.fillStyle=dip;
    x.beginPath();
    for(let a=130;a<=390;a+=4)x.lineTo(a,top(a));
    x.lineTo(390,612);
    x.lineTo(130,612);
    x.fill();
    x.strokeStyle='rgba(236,255,255,.9)';
    x.lineWidth=3;
    x.beginPath();
    for(let a=0;a<=PW;a+=4)x.lineTo(a,top(a));
    x.stroke();
    title(x,['20,000 LEAKS','UNDER THE SEA'],92,72,'#fff3d2');
    small(x,'One wrench. No spare parts.',690,'#fff3d2',26);
    small(x,'BASED ON A TRUE BASE',736,'#ffd23f',20)
  },
  x=>{
    // eight arms, eight microphones, one red curtain
    for(let a=0;a<PW;a+=2){
      const f=S(a*.085+S(a*.013)*2),l=.5+.5*f;
      x.fillStyle=`rgb(${60+l*110},${10+l*18},${34+l*30})`;
      x.fillRect(a,0,2,PH)
    }
    x.fillStyle=down(x,PH,'rgba(20,4,24,.75)','rgba(20,4,24,.05)','rgba(20,4,24,.1)','rgba(20,4,24,.55)');
    x.fillRect(0,0,PW,PH);
    // the stage
    const g=x.createLinearGradient(0,580,0,PH);
    g.addColorStop(0,'#a8683a');
    g.addColorStop(1,'#2b1420');
    x.fillStyle=g;
    x.fillRect(0,590,PW,PH-590);
    x.strokeStyle='rgba(30,10,12,.55)';
    x.lineWidth=2;
    for(let i=-9;i<10;i++){x.beginPath();x.moveTo(256+i*38,590);x.lineTo(256+i*86,PH);x.stroke()}
    x.save();
    x.translate(256,622);
    x.scale(1,.17);
    lit(x,()=>glow(x,0,0,330,'255,226,160',1));
    x.fillStyle='rgba(20,4,10,.5)';
    oval(x,0,0,190,150);
    x.restore();
    shaft(x,20,250,150,640,'255,236,190',.5);
    shaft(x,492,262,150,640,'255,210,220',.42);
    lit(x,()=>glow(x,256,380,330,'255,170,120',.4));
    show(x,cut('kraken','stage',{c:['#ffffff','#ffffff','#b08aa8'],add:.2}),256,406,500);
    // dust in the lights
    for(let i=0;i<60;i++){x.fillStyle=`rgba(255,240,205,${.1+hash(i,91)*.4})`;const r=.8+hash(i,92)*1.8;oval(x,hash(i,93)*PW,150+hash(i,94)*440,r,r)}
    title(x,['KRAKEN UP'],122,104,'#ffe08a');
    small(x,'He has eight arms and one good joke.',700,'#fff3d2',24);
    small(x,'LIVE AT THE DEEP END',738,'#ffe08a',19)
  },
  x=>{
    // somebody important, half in the dark
    x.fillStyle=down(x,PH,'#0c0a0c','#1a1210','#060506');
    x.fillRect(0,0,PW,PH);
    lit(x,()=>glow(x,120,300,430,'200,124,58',.55));
    // light through a blind
    x.save();
    x.translate(40,150);
    x.transform(1,.12,0,1,0,0);
    for(let i=0;i<11;i++){
      const s=x.createLinearGradient(0,0,420,0);
      s.addColorStop(0,'rgba(255,190,110,.3)');
      s.addColorStop(.85,'rgba(255,190,110,0)');
      x.fillStyle=s;
      x.fillRect(-60,i*34,420,16)
    }
    x.restore();
    show(x,cut('don','dark',{c:['#ffe9cc','#f2cfa4','#6a5240'],add:.3}),262,408,456);
    const g=x.createLinearGradient(150,0,PW,0);
    g.addColorStop(0,'rgba(6,5,6,0)');
    g.addColorStop(1,'rgba(6,5,6,.78)');
    x.fillStyle=g;
    x.fillRect(0,130,PW,PH);
    const f=x.createLinearGradient(0,560,0,650);
    f.addColorStop(0,'rgba(6,5,6,0)');
    f.addColorStop(1,'rgba(6,5,6,1)');
    x.fillStyle=f;
    x.fillRect(0,560,PW,PH-560);
    title(x,['THE CODFATHER'],122,80,'#f2ead2','Georgia,serif');
    small(x,'An offer you can’t re-fish.',692,'#f2ead2',28);
    small(x,'PART ONE OF ONE',734,'#b89c68',18)
  }
];
/* paints the posters on c, or on a new sheet. ready: every picture they need was there. If not, ask again a little later */
const NEED=['star','pipes','bucket','kraken','don','jelly','clown','tang','rock','stag','tubes','fans','brains','kelp'];
function posters(c){
  const ready=NEED.map(q=>STUDIO.get(q)).every(q=>q);
  if(c&&!ready)return{c,ready};
  c||=sheet(PW*4,PH,()=>{});
  const x=c.getContext('2d');
  POSTERS.forEach((f,i)=>{x.save();x.translate(i*PW,0);x.beginPath();x.rect(0,0,PW,PH);x.clip();f(x);x.restore()});
  // the big pictures were only for this
  if(ready)for(const q of NEED.slice(0,5)){STUDIO.drop(q);for(const k in kept)if(k.startsWith('cut '+q))delete kept[k]}
  return{c,ready}
}

/* ---- the television: nine seconds of a sunny reef, seamless. W by H of its own ---- */
const TV={W:640,H:360,LOOP:9};
function tele(x,t){
  const{W:w,H:h,LOOP:l}=TV,wave=(n,p=0)=>S((t/l*n+p)*TAU);
  x.save();
  x.scale(w/W,h/H);
  sea(x,'#8fe6e2','#38a9c0','#17617f');
  lit(x,()=>glow(x,W*.62,-40,520,'255,255,220',.6));
  lit(x,()=>{for(let i=0;i<6;i++){
    const a=i*190-40+wave(1,i*.3)*30,g=x.createLinearGradient(0,0,0,H*.9);
    g.addColorStop(0,`rgba(255,255,225,${.16+.08*wave(2,i*.21)})`);
    g.addColorStop(1,'rgba(255,255,225,0)');
    x.fillStyle=g;
    x.beginPath();
    x.moveTo(a,0);
    x.lineTo(a+70,0);
    x.lineTo(a-60,H);
    x.lineTo(a-220,H);
    x.fill()
  }});
  slide(x,ridge('d',0,200,{c:'#bfe9f2',haze:'#3fa6bd',much:.62}),500+wave(1)*60);
  // 3 beats of its tail in every loop
  whale(x,W*.2+wave(1)*70,20+wave(2,.2)*12,.78,t*TAU*3/l/1.5,'day',{c:['#ffffff','#bfe6ee','#6fb0c4'],add:.3,haze:'rgba(70,170,190,.22)'});
  slide(x,ridge('d',1,130,{c:'#e2f6f4',haze:'#2c8ea6',much:.24}),900+wave(1,.05)*150,14);
  const n=(q,u)=>Math.round(q*l)/l*t+u; // whole beats in every loop
  const school=(id,k,y,s,dir,laps)=>{
    const L=cut(id,'day',DAY);
    if(L)for(let i=0;i<k;i++){
      const z=s*(.75+hash(i,k)*.5),u=((t/l*laps+hash(i,k+1)*.32)%1+1)%1,X=-120+u*(W+240);
      x.save();
      x.translate(dir>0?X:W-X,y+(hash(i,k+2)-.5)*130+wave(3,i*.17)*8);
      x.scale(z*dir,z);
      x.drawImage(still(L,n(2,i*.31)),-75,-55);
      x.restore()
    }
  };
  school('tang',9,300,.5,-1,1);
  sub(x,W*.3+wave(1,.1)*90,H*.5+wave(2,.6)*14,.92,0,1,.18,'day',{c:['#ffffff','#e2f4f6','#9cc9d6'],add:.1},t/l*4/.45);
  school('clown',7,390,.72,1,1);
  slide(x,ridge('d',2,74,{c:'#fff6e4',haze:'#1c6d88',much:.1}),t/l*W*2,16);
  x.restore()
}
return{W,H,LOOP,TV,draw,tele,posters}
})();
