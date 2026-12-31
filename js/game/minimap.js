/* ---------- The small map under the dive pack: north is up, the arrow is you. M or a tap opens the big one ---------- */
const MINI=(()=>{
  const R=115,N=84,STEP=4; // how far it shows, and the picture of the sea floor behind it: N dots a side, STEP metres each
  const HALF=N*STEP/2;
  const el=document.createElement('button');
  el.id='mini';
  el.setAttribute('aria-label','Small map. Opens the big map');
  el.innerHTML='<canvas></canvas>';
  el.onclick=()=>{
    WILDS.toggle(true);
    el.blur()
  };
  el.hidden=true;
  $('pack').append(el);
  const c=el.firstChild,x=c.getContext('2d');
  const sheet=()=>{
    const k=document.createElement('canvas');
    k.width=k.height=N;
    const g=k.getContext('2d');
    return{k,g,im:g.createImageData(N,N),x:1e9,z:1e9}
  };
  let now=sheet(),next=sheet(),at=-1,wait=0,shown=false,stale=false;
  const far=(s,p)=>Math.hypot(s.x-p.x,s.z-p.z);
  // paint the next picture a few dots at a time, and swap it in when it is whole
  function paint(p,ms){
    if(at<0){
      if(far(now,p)<30&&!stale)return;
      stale=false;
      next.x=Math.round(p.x/STEP)*STEP;
      next.z=Math.round(p.z/STEP)*STEP;
      at=0
    }
    const t0=performance.now(),d=next.im.data;
    for(;at<N*N;at++){
      if(at%8==0&&performance.now()-t0>ms)return;
      const i=at%N,j=at/N|0;
      WILDS.shade(next.x-HALF+(i+.5)*STEP,next.z-HALF+(j+.5)*STEP,STEP,d,at*4)
    }
    next.g.putImageData(next.im,0,0);
    [now,next]=[next,now];
    at=-1
  }
  function draw(p,yaw){
    const[w]=sizeC(c,x);
    if(!w)return;
    const h=w/2,f=(h-5)/R;
    x.save();
    x.beginPath();
    x.arc(h,h,h-4,0,PI*2);
    x.clip();
    x.fillStyle='#0b3646';
    x.fillRect(0,0,w,w);
    x.imageSmoothingEnabled=true;
    x.drawImage(now.k,h+(now.x-HALF-p.x)*f,h+(now.z-HALF-p.z)*f,HALF*2*f,HALF*2*f);
    // what you have not explored is under the same fog as on the big map
    CHART.fog(x,a=>h+(a-p.x)*f,a=>h+(a-p.z)*f);
    const dot=(q,s,col,edge)=>{
      let a=(q.x-p.x)*f,b=(q.z-p.z)*f;
      const d=Math.hypot(a,b),most=h-9;
      if(d>most){
        if(!edge)return;
        a*=most/d;
        b*=most/d
      }
      x.fillStyle=col;
      x.strokeStyle='#04212c';
      x.lineWidth=1.2;
      x.beginPath();
      x.arc(h+a,h+b,s,0,PI*2);
      x.fill();
      x.stroke()
    };
    for(const m of WILDS.marks())if(m.s&&m.k!='next')dot(m,Math.max(2.6,m.s*.8),m.c||'#f3faf8');
    for(const e of fleet)if(e!=D.sub)dot(e.s.p,3.6,'#6ff5e2',true);
    for(const b of WARM.marks())dot(b,4,'#ffb14d',true);
    const way=WAYPOINTS.lead();
    for(const q of WAYPOINTS.L)dot(q,4,WAYPOINTS.COL,q==way);
    const sig=CHART.next();
    if(sig)dot(sig,4.4,'#d9a6ff',true);
    // home stays on the rim when it is out of sight
    const b=G.story&&homeOf(p)[1];
    if(b&&!b.top)dot(b,4,'#ff8a5c',true);
    x.restore();
    x.save();
    x.translate(h,h);
    x.rotate(-yaw);
    x.fillStyle='#ff5a36';
    x.strokeStyle='#fff';
    x.lineWidth=1.5;
    x.beginPath();
    x.moveTo(0,-8);
    x.lineTo(6,6.5);
    x.lineTo(0,3);
    x.lineTo(-6,6.5);
    x.closePath();
    x.fill();
    x.stroke();
    x.restore();
    x.font='700 12px Saira,"Segoe UI",sans-serif';
    x.textAlign='center';
    x.lineWidth=3;
    x.strokeStyle='#04212ccc';
    x.strokeText('N',h,16);
    x.fillStyle='#fff';
    x.fillText('N',h,16)
  }
  return{
    el,
    repaint(){stale=true;at=-1},
    get ready(){return now.x<1e8},
    tick(dt){
      const on=D.on&&!ride&&!D.in&&!WILDS.open;
      if(on!=shown){shown=on;el.hidden=!on}
      if(!on)return;
      paint(D.p,now.x>1e8?6:.5);
      if((wait-=dt)>0)return;
      wait=.09;
      draw(D.p,D.yaw)
    }
  }
})();
