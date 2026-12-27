/* ---------- The film in the movie theater, and the water in the pool ----------
   One global: SHOWS. base.js calls fit when a piece is put together, and step every frame.
   Every screen shares one small picture, drawn 12 times a second and only while you are near enough to see it. The water is one drawn
   pattern on two flat sheets that slide. Both use the same simple look as signs and televisions, so there is no new effect to prepare. */
const SHOWS=(()=>{
const W=480,H=270,LOOP=48,NEAR=20,{SCREEN,POOL}=VENUES;
let x=null,tex=null,mat=null,last=-1,wet=null;
const flat=(c,o)=>{
  const t=new T.CanvasTexture(c);
  t.colorSpace=T.SRGBColorSpace;
  t.generateMipmaps=false;
  t.minFilter=T.LinearFilter;
  return new T.MeshBasicMaterial({map:t,transparent:true,...o})
};
const board=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const oval=(a,b,r,s,turn=0)=>{x.beginPath();x.ellipse(a,b,r,s,turn,0,7);x.fill()};
const ease=(a,b,t)=>{const u=clamp((t-a)/(b-a),0,1);return u*u*(3-2*u)};

/* ---- the film: THE LONELY LANTERN ---- */
function glow(a,b,r,c){
  const g=x.createRadialGradient(a,b,0,a,b,r);
  g.addColorStop(0,c);
  g.addColorStop(1,'rgba(0,0,0,0)');
  x.fillStyle=g;
  x.fillRect(a-r,b-r,r*2,r*2)
}
// an anglerfish with a lantern. look: where the eye points. joy: 0 sad, 1 happy
function angler(a,b,s,t,look,joy,dir=1){
  const lx=62+Math.sin(t*2)*4,ly=-50+Math.sin(t*2.6)*4,p=1+.12*Math.sin(t*5);
  x.save();
  x.translate(a,b+Math.sin(t*1.7)*5);
  x.scale(s*dir,s);
  glow(lx,ly,120*p,`rgba(255,214,110,${.34+.2*joy})`);
  x.fillStyle='#3c6076';
  x.beginPath();
  x.moveTo(-46,0);
  x.lineTo(-84,-26+Math.sin(t*6)*8);
  x.quadraticCurveTo(-70,0,-84,26+Math.sin(t*6)*8);
  x.fill();
  x.beginPath();
  x.moveTo(-20,-34);
  x.quadraticCurveTo(-14,-62,14,-38);
  x.fill();
  x.fillStyle='#5b8296';
  oval(0,0,54,42);
  x.fillStyle='#86a9b6';
  oval(6,16,40,24);
  // the mouth, up or down with its mood
  x.strokeStyle='#22404f';
  x.lineWidth=4;
  x.lineCap='round';
  x.beginPath();
  x.moveTo(20,16);
  x.quadraticCurveTo(36,16+(joy-.4)*26,50,8+joy*2);
  x.stroke();
  x.fillStyle='#f4f1e4';
  for(const q of[27,36]){x.beginPath();x.moveTo(q-3,18+joy*5);x.lineTo(q,10+joy*5);x.lineTo(q+3,18+joy*5);x.fill()}
  oval(24,-12,13,t%5>4.8?1.5:14);
  x.fillStyle='#16303c';
  if(t%5<4.8)oval(24+look*6,-12,6,7);
  x.fillStyle='#ffffff';
  if(t%5<4.8)oval(26+look*6,-15,2.2,2.2);
  x.strokeStyle='#3c6076';
  x.lineWidth=4;
  x.beginPath();
  x.moveTo(10,-40);
  x.quadraticCurveTo(28,-84,lx,ly-6);
  x.stroke();
  x.fillStyle='#ffe08a';
  oval(lx,ly,9*p,9*p);
  x.fillStyle='#fffbe0';
  oval(lx,ly,5,5);
  x.fillStyle='#4b7186';
  oval(-6,14,17,8,.5+Math.sin(t*4)*.35);
  x.restore()
}
function sub(a,b,s,t){
  x.save();
  x.translate(a,b+Math.sin(t*1.3)*4);
  x.scale(-s,s);
  const g=x.createLinearGradient(34,0,170,0);
  g.addColorStop(0,'rgba(255,240,180,.5)');
  g.addColorStop(1,'rgba(255,240,180,0)');
  x.fillStyle=g;
  x.beginPath();
  x.moveTo(36,-3);
  x.lineTo(170,-44);
  x.lineTo(170,50);
  x.lineTo(36,7);
  x.fill();
  x.fillStyle='#c98a1e';
  x.fillRect(-9,-38,18,18);
  x.fillStyle='#d9613c';
  x.fillRect(-13,-42,26,6);
  x.fillStyle='#f0b532';
  oval(0,0,42,24);
  x.fillStyle='#d9613c';
  x.fillRect(-50,-4,10,8);
  oval(-52,0,3,3+14*Math.abs(Math.sin(t*14)));
  for(const q of[-18,4,24]){
    x.fillStyle='#8a5a1c';
    oval(q,-1,9,9);
    x.fillStyle='#c6f2f0';
    oval(q,-1,6.5,6.5)
  }
  x.fillStyle='#fff3c0';
  oval(39,1,6,8);
  x.restore()
}
function words(s,y,size,a=1,c='255,240,205'){
  if(a<=0)return;
  x.font=`600 ${size}px Georgia,serif`;
  x.textAlign='center';
  x.fillStyle=`rgba(${c},${a})`;
  x.fillText(s,W/2,y)
}
const line=(s,a,b,t)=>words(s,H-22,19,ease(a,a+.8,t)*(1-ease(b-.8,b,t)));
function heart(a,b,s,o){
  x.fillStyle=`rgba(240,120,120,${o})`;
  x.beginPath();
  x.moveTo(a,b+s);
  x.bezierCurveTo(a-s*1.6,b-s*.2,a-s*.7,b-s*1.3,a,b-s*.4);
  x.bezierCurveTo(a+s*.7,b-s*1.3,a+s*1.6,b-s*.2,a,b+s);
  x.fill()
}
function film(t){
  // the sea gets a little lighter once they have found each other
  const warm=ease(30,37,t)*(1-ease(46,48,t)),g=x.createLinearGradient(0,0,0,H);
  g.addColorStop(0,warm>.5?'#1f5c78':'#143c55');
  g.addColorStop(1,'#071a28');
  x.fillStyle=g;
  x.fillRect(0,0,W,H);
  glow(W/2,H*.4,300,`rgba(70,150,170,${.12+.3*warm})`);
  const run=t<30?t*26:780+(t-30)*9;
  for(const[y,h,k,c]of[[196,20,.4,'#0f3145'],[222,14,.8,'#0b2536'],[246,9,1.4,'#07192a']]){
    x.fillStyle=c;
    x.beginPath();
    x.moveTo(0,H);
    for(let i=0;i<=W;i+=12)x.lineTo(i,y+Math.sin((i+run*k)*.021)*h+Math.sin((i+run*k)*.047)*h*.35);
    x.lineTo(W,H);
    x.fill()
  }
  x.fillStyle='rgba(200,235,235,.4)';
  for(let i=0;i<34;i++){
    const u=(i*.618)%1,a=(((u*W*1.7-run*(.3+.5*u))%W)+W)%W,b=(i*53.7+t*(3+i%4))%H;
    oval(a,b,1+i%3*.5,1+i%3*.5)
  }
  if(t<6){
    const o=ease(.4,1.8,t)*(1-ease(5,6,t));
    glow(W/2,H/2-10,150,`rgba(255,214,110,${.22*o})`);
    words('THE LONELY LANTERN',H/2,33,o,'255,224,138');
    words('a very short film',H/2+32,17,o*ease(2,3,t))
  }else{
    const near=ease(24,31,t),away=ease(42,47,t),spin=ease(33,41,t)*Math.PI*2,joy=ease(29,32,t);
    const ax=-90+ease(6,11,t)*(W*.42+90)-near*50+away*W*.95+Math.sin(spin)*20,ay=138-(1-Math.cos(spin))*17-away*24;
    const sx=W+110-near*(W*.34+110)+away*W*.95-Math.sin(spin)*20,sy=124+(1-Math.cos(spin))*17-away*24;
    if(t>17&&t<31)glow(W+30-near*140,128,60+near*90,`rgba(255,240,190,${.5*ease(17,21,t)})`);
    if(t>23)sub(sx,sy,.95,t);
    angler(ax,ay,1.02,t,t<13?.2+Math.sin(t*1.4)*.9:1,joy);
    for(let i=0;i<5;i++){const u=(t-34)/6-i*.16;if(u>0&&u<1)heart(W/2+Math.sin(i*2.1+u*5)*42,112-u*86,8+i%3*3,Math.sin(u*Math.PI))}
    line('Down where it is always night, there was a little light.',7,14,t);
    line('It had nobody to shine for.',14.5,20,t);
    line('Hello?',22,26,t);
    line('Oh! You glow too.',30,36,t);
    if(t>43)words('THE END',H/2-6,38,ease(43.5,45,t)*(1-ease(47,48,t)),'255,224,138')
  }
  // curtains of dark at the edges, like an old projector
  const v=x.createRadialGradient(W/2,H/2,H*.55,W/2,H/2,W*.62);
  v.addColorStop(0,'rgba(0,0,0,0)');
  v.addColorStop(1,'rgba(0,0,0,.55)');
  x.fillStyle=v;
  x.fillRect(0,0,W,H)
}
function start(){
  const c=board(W,H);
  x=c.getContext('2d');
  mat=flat(c,{});
  tex=mat.map;
  film(12)
}

/* ---- the pool: the net of light that moving water makes. Its edges meet, so it can slide for ever ---- */
function water(){
  const N=256,P=[],pic=o=>{
    const c=board(N,N),q=c.getContext('2d'),d=q.createImageData(N,N);
    for(let j=0;j<N;j++)for(let i=0;i<N;i++){
      let a=9,b=9;
      for(const[X,Y]of P){
        const u=Math.abs(i/N-X),v=Math.abs(j/N-Y),e=Math.hypot(Math.min(u,1-u),Math.min(v,1-v));
        if(e<a){b=a;a=e}else if(e<b)b=e
      }
      const l=Math.pow(1-Math.min(1,(b-a)*9),2.6),k=(j*N+i)*4;
      d.data[k]=o.c[0]+(255-o.c[0])*l;
      d.data[k+1]=o.c[1]+(255-o.c[1])*l;
      d.data[k+2]=o.c[2]+(255-o.c[2])*l;
      d.data[k+3]=255*(o.a+(o.top-o.a)*l)
    }
    q.putImageData(d,0,0);
    const m=flat(c,{depthWrite:false});
    m.map.wrapS=m.map.wrapT=T.RepeatWrapping;
    m.map.repeat.set(2.4,1.7);
    return m
  };
  for(let i=0;i<26;i++)P.push([hash(i,31),hash(i,77)]);
  return[pic({c:[70,190,205],a:.46,top:.56}),pic({c:[150,235,235],a:0,top:.3})]
}
return{
  fit(t,g){
    const s=t=='cscreen'?SCREEN:ITEMS[t].screen,tub=ITEMS[t].tub;
    if(s){
      if(!x)start();
      const m=new T.Mesh(new T.PlaneGeometry(s.w,s.h),mat);
      m.position.set(0,s.y,s.z);
      g.add(m);
      g.userData.film=m
    }
    if(tub){
      // a round hot tub: the same water, a round piece of it
      if(!wet)wet=water();
      g.userData.water=[tub.y,.07].map((y,i)=>{
        const m=new T.Mesh(new T.CircleGeometry(tub.r,36).rotateX(-PI/2),wet[i]);
        m.position.y=y;
        m.renderOrder=i?1:3;
        g.add(m);
        return m
      })
    }
    if(t=='pool'){
      if(!wet)wet=water();
      const L=[POOL.y,.075].map((y,i)=>{
        const m=new T.Mesh(new T.PlaneGeometry(POOL.w-POOL.t*2,POOL.d-POOL.t*2).rotateX(-PI/2),wet[i]);
        m.position.y=y;
        m.renderOrder=i?1:3;
        g.add(m);
        return m
      });
      g.userData.water=L
    }
  },
  step(t){
    let show=false,swim=false;
    for(const q of base.it){
      const m=q.g.userData.film,w=q.g.userData.water;
      if(!m&&!w)continue;
      const d=cam.position.distanceTo(q.g.position);
      if(m){m.visible=POWER.on(q)&&d<(coarse?28:48);show=show||m.visible&&d<NEAR}
      if(w){w[1].visible=d<30;swim=swim||d<30}
    }
    if(swim){
      wet[0].map.offset.set(t*.013,t*.009+Math.sin(t*.5)*.008);
      wet[1].map.offset.set(-t*.016,t*.012)
    }
    const f=Math.floor(t*12);
    if(!show||f==last)return;
    last=f;
    film(f/12%LOOP);
    tex.needsUpdate=true
  }
}
})();
