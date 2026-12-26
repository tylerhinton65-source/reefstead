/* ---------- The dive pack: a real tank that empties, with a mark for the swim home ---------- */
const sizeC=(c,x)=>{
  const r=Math.min(devicePixelRatio||1,2),w=c.clientWidth*r|0,h=c.clientHeight*r|0;
  if(c.width!=w||c.height!=h){c.width=w;c.height=h}
  x.setTransform(r,0,0,r,0,0);
  x.clearRect(0,0,w,h);
  return[c.clientWidth,c.clientHeight]
};
const tx=$('tankC').getContext('2d'),wx=$('wayC').getContext('2d'),fiz=Array.from({length:9},(_,i)=>({x:hash(i,1),y:hash(i,2),s:.5+hash(i,3)}));
let hudT=0,airS=1,packKey='';
function homeOf(p){
  let d=1e9,b=null;
  for(const q of city.b){if(!POWER.on(q))continue;const l=Math.max(0,Math.hypot(q.x-p.x,q.z-p.z)-TYPES[q.t].r-3);if(l<d){d=l;b=q}}
  for(const e of fleet)if(!e.d.wet&&e!=D.sub){const l=Math.max(0,p.distanceTo(e.s.p)-e.d.body.l);if(l<d){d=l;b={x:e.s.p.x,z:e.s.p.z}}}
  {const l=62-p.y;if(l<d-4){d=l;b=b&&{...b,top:1}}}
  for(const q of feetL){const l=Math.max(0,Math.hypot(q.x-p.x,q.z-p.z)-q.r-3);if(l<d){d=l;b=q}}
  return[d,b]
}
function hudDraw(dt,t){
  if(!D.on||ride)return;
  hudT-=dt;
  if(hudT>0)return;
  hudT=.045;
  const p=D.p,inn=D.in||D.dry||inS()||SURFACE.air||ABOARD.airing();
  if(G.story){
    const mx=airMax()+(G.snack||0),[d]=homeOf(p),nd=inn?0:(d/(swimPace()[0]*LOOT.n.swim*NEEDS.slow())*1.15+(d>1?2:0))*LOOT.n.use,a=Math.max(0,G.air),lo=!inn&&!G.dev&&(a<nd+6||a<20),bad=!inn&&!G.dev&&(a<nd||a<10);
    airS=mix(airS,a/mx,.25);
    $('pAir').textContent=Math.ceil(a);
    $('pack').className=bad?'bad':lo?'low':'';
    const nt=inn?(SURFACE.air&&!D.sub?'Fresh air':ABOARD.airing()?'Breathing spare air':'Breathing cabin air'):d<1?'Refilling':bad?'Head for air now':lo?'Time to turn back':`Air is ${Math.ceil(nd)} s away`;
    if($('pNote').textContent!=nt)$('pNote').textContent=nt;
    const[w,h]=sizeC($('tankC'),tx),x=tx,m=w*.13,T0=h*.13,B0=h-3,rr=(w-m*2)/2,
      body=()=>{
        x.beginPath();
        x.moveTo(m,T0+rr);
        x.arc(m+rr,T0+rr,rr,PI,0);
        x.lineTo(w-m,B0-9);
        x.quadraticCurveTo(w-m,B0,w-m-9,B0);
        x.lineTo(m+9,B0);
        x.quadraticCurveTo(m,B0,m,B0-9);
        x.closePath()
      },
      Y=v=>mix(B0-4,T0+5,v);
    x.fillStyle='#8fb3b6';
    x.fillRect(w/2-4,3,8,T0-1);
    x.fillStyle='#ff7a4d';
    x.beginPath();
    x.arc(w/2,5,5,0,7);
    x.fill();
    x.strokeStyle='#8fb3b6';
    x.lineWidth=2.5;
    x.beginPath();
    x.moveTo(w/2+3,T0*.55);
    x.quadraticCurveTo(w-2,T0*.5,w-3,T0+rr*1.3);
    x.stroke();
    body();
    x.fillStyle='#02151d';
    x.fill();
    x.save();
    body();
    x.clip();
    const c=bad?['#ff8a5c','#c73a1e']:lo?['#ffd27a','#d98516']:['#7ff7e6','#128f97'],yy=Y(airS),g=x.createLinearGradient(0,yy,0,B0);
    g.addColorStop(0,c[0]);
    g.addColorStop(1,c[1]);
    x.fillStyle=g;
    x.beginPath();
    x.moveTo(0,h);
    for(let i=0;i<=w;i+=3)x.lineTo(i,yy+Math.sin(i*.16+t*2.4)*1.7+Math.sin(i*.09-t*1.5)*1.3);
    x.lineTo(w,h);
    x.fill();
    x.fillStyle='#ffffff90';
    for(const f of fiz){
      f.y-=dt*0+.006*f.s;
      if(f.y<0){f.y=1;f.x=R()}
      const by=mix(yy+4,B0,f.y);
      if(by>yy+3&&airS>.04){x.beginPath();x.arc(m+4+f.x*(w-m*2-8)+Math.sin(t*3+f.s*9)*1.5,by,.9+f.s*1.1,0,7);x.fill()}
    }
    x.fillStyle='#ffffff2c';
    x.fillRect(m+rr*.32,T0+rr*.7,rr*.26,B0-T0-rr*1.1);
    x.restore();
    x.strokeStyle='#b9dcdb';
    x.lineWidth=2;
    body();
    x.stroke();
    x.fillStyle='#b9dcdb';
    for(let i=1;i<4;i++)x.fillRect(m,Y(i/4),i==2?9:6,1.5);
    if(nd>1&&!inn){
      const q=Y(Math.min(1,nd/mx));
      x.strokeStyle='#fff';
      x.lineWidth=2;
      x.setLineDash([4,3]);
      x.beginPath();
      x.moveTo(m-3,q);
      x.lineTo(w-m+3,q);
      x.stroke();
      x.setLineDash([]);
      x.fillStyle='#fff';
      x.beginPath();
      x.moveTo(m-6,q-6);
      x.lineTo(m+2,q);
      x.lineTo(m-6,q+6);
      x.fill()
    }
    const k=RK.map(k=>G.res[k]+'+'+G.bag[k]).join()+base.food+G.dev;
    if(k!=packKey||!$('slots').firstChild){
      packKey=k;
      const L=[...RK.map(k=>[RN[k],G.dev?'∞':G.res[k],G.bag[k],RCOL[k]]),...(base.food?[['Food',base.food,0,'#8fd14f']]:[])];
      $('pRes').replaceChildren(...L.map(([n,v,b,c])=>{
        const l=document.createElement('li'),i=document.createElement('i'),u=document.createElement('u');
        i.style.background=c;
        u.textContent=v;
        l.append(i,n,u);
        return l
      }));
      $('pBag').textContent=bagN()>=BAG?'Bag full':`Bag ${bagN()} of ${BAG}`;
      const S=RK.flatMap(k=>Array(G.bag[k]).fill(RCOL[k]));
      $('slots').replaceChildren(...Array.from({length:BAG},(_,i)=>{const e=document.createElement('i');if(S[i])e.style.background=S[i];return e}))
    }
  }
  // heading strip: where north, home and the places you have found are
  const[w,h]=sizeC($('wayC'),wx),x=wx,hd=((-D.yaw*180/PI)%360+360)%360,span=w>340?150:110,X=a=>{let q=((a-hd+540)%360)-180;return[w/2+q/span*w,Math.abs(q)/span*2]},fade=q=>clamp((1-q)*2.2,0,1);
  x.textAlign='center';
  x.lineCap='round';
  x.shadowColor='#04212c';
  x.shadowBlur=5;
  for(let a=0;a<360;a+=15){
    const[q,f]=X(a);
    if(f>1)continue;
    x.globalAlpha=fade(f);
    x.fillStyle='#fff';
    const big=a%45==0;
    if(big){x.font=`700 ${a%90?13:17}px Saira,sans-serif`;x.fillText(['N','NE','E','SE','S','SW','W','NW'][a/45],q,21)}else x.fillRect(q-.75,12,1.5,6)
  }
  const marks=[];
  if(G.story||feetL.length||city.b.length){const[d,b]=homeOf(p);if(b&&!b.top&&!inn&&d>4)marks.push([b.x,b.z,'#ff8a5c',Math.round(d)+' m',1])}
  for(const e of fleet)if(e!=D.sub){const q=e.s.p,d=p.distanceTo(q);if(d>e.d.body.l+3)marks.push([q.x,q.z,'#6ff5e2',Math.round(d)+' m',0])}
  for(const q of PLACES.sites)if(q.seen||G.dev){const d=Math.hypot(q.x-p.x,q.z-p.z);if(d>12)marks.push([q.x,q.z,'#ffe08a',Math.round(d)+' m',0])}
  marks.push(...LOOT.marks(p));
  const used=[];
  for(const[a,b,c,l,hm]of marks){
    const[q,f]=X(Math.atan2(a-p.x,-(b-p.z))*180/PI),qx=clamp(q,8,w-8);
    if(!hm&&f>1)continue;
    x.globalAlpha=hm?1:fade(f);
    x.fillStyle=c;
    x.beginPath();
    if(hm){x.moveTo(qx,25);x.lineTo(qx+7,31);x.lineTo(qx+5,31);x.lineTo(qx+5,38);x.lineTo(qx-5,38);x.lineTo(qx-5,31);x.lineTo(qx-7,31)}else{x.moveTo(qx,25);x.lineTo(qx+5.5,31.5);x.lineTo(qx,38);x.lineTo(qx-5.5,31.5)}
    x.fill();
    if(l&&Math.abs(qx-w/2)>(w<260?74:66)&&!used.some(u=>Math.abs(u-qx)<44)){used.push(qx);x.font='600 13px Saira,sans-serif';x.fillStyle='#fff';x.fillText(l,clamp(qx,18,w-18),52)}
  }
  x.globalAlpha=1;
  x.fillStyle='#fff';
  x.beginPath();
  x.moveTo(w/2-5,0);
  x.lineTo(w/2+5,0);
  x.lineTo(w/2,5);
  x.fill();
  x.font='700 17px Saira,sans-serif';
  x.fillText(Math.max(1,Math.round(62-p.y))+' m deep',w/2,h-4);
  x.shadowBlur=0;
  const c=$('cut'),bz=beam.m.visible&&G.tgt;
  c.style.opacity=bz?1:0;
  if(bz)c.firstElementChild.style.strokeDashoffset=126*(1-(3-G.tgt.hp+clamp(1-G.cool/.42,0,1))/3)
}

/* ---------- Economy: gentle, nothing is ever lost ---------- */
let pop=0,pow=0,air=0,lights=1;
const linked=(x,z)=>city.b.some(b=>(b.t=='dock'||b.t=='station'&&city.l.some(l=>l.a==b||l.b==b))&&Math.hypot(b.x-x,b.z-z)<REACH);
const cheer=(x,z)=>city.b.some(b=>TYPES[b.t].joy&&Math.hypot(b.x-x,b.z-z)<(TYPES[b.t].joyR||JOY));
const room=b=>{const h=TYPES[b.t].home||0;return Math.round(h*(linked(b.x,b.z)?1:.5)*(cheer(b.x,b.z)?1.25:1))};
const open=t=>G.dev||city.all&&!G.story||!(need(t)>best);let best=0,lastOpen='';
function tick(){
  pow=air=0;
  for(const b of city.b){pow+=TYPES[b.t].pow||0;air+=TYPES[b.t].air||0}
  if(solo())pow=air=0;
  pop=0;
  for(const b of city.b){if(TYPES[b.t].home){const m=room(b);if(b.p<m&&pow>=0&&air>=0)b.p=Math.min(m,b.p+Math.max(1,Math.round(m/14)));else if(b.p>m)b.p=m;pop+=b.p}}
  const was=best;
  best=Math.max(best,pop);
  for(const t in TYPES)if(TYPES[t].need>was&&TYPES[t].need<=best&&!city.all&&!solo())say(TYPES[t].name+' unlocked');
  hud()
}
function hud(){
  $('sPop').textContent=pop;
  $('sPow').textContent=pow;
  $('sAir').textContent=air;
  $('dPow').className=pow<0?'cty low':'cty';
  $('dAir').className=air<0?'cty low':'cty';
  const nx=Object.values(TYPES).filter(t=>t.need>best).sort((a,b)=>a.need-b.need)[0];
  let t,w=100,sg;
  const free=city.b.some(b=>TYPES[b.t].home&&b.p<room(b));
  if(pow<0)t='Lights are dim. Add a turbine for more power.';else if(air<0)t=G.story?'Homes are short on air. Add a kelp farm.':'Air is short. Add a kelp farm.';
  else if(G.story&&(sg=storyGoal())){t=sg[0];w=sg[1]}
  else if((!city.all||G.story)&&nx){t=`${nx.name} at ${nx.need} residents${free?'':'. Add homes to grow.'}`;w=pop/nx.need*100}else{t='The whole catalog is yours. Build whatever you like.'}
  $('goalT').textContent=t;
  $('goalB').style.width=clamp(w,0,100)+'%';
  const key=Object.keys(TYPES).map(k=>+open(k)).join('');
  if(key!=lastOpen){lastOpen=key;drawTray()}
}
