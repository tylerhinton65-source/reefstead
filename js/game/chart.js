/* ---------- The big map (M), its fog, and what stands on both maps ----------
   What you have not explored lies under fog. It lifts for good, square by square, as you swim or drive (WILDS.seen, kept in the save).
   CHART.marks()        everything with a dot on the maps: {x, z, s: size, c: colour, n: name, k: kind, t: which landmark}. Kinds: next home place far ore sub room
   CHART.next()         where the game wants you to go now: {x, z, n}, or null. The only thing that ever shows through the fog by itself
   CHART.fog(g,X0,Z0)   draws the fog, for a map where X0(x) and Z0(z) turn metres into dots
   CHART.fogged         dev mode shows everything. With this on, it shows what a player would see
   CHART.repaint()      the sea floor has changed: paint it again */
const CHART=(()=>{
const EDGE=WILDS.EDGE,CELL=40,MR=EDGE+30,NEAR=330,MC=Math.ceil(MR/CELL),SPAN=MC*CELL;
const PURPLE='#d9a6ff',ORANGE='#ff8a5c',GOLD='#ffd15c',DARK='#04212c';
const FONT='Saira,"Segoe UI",sans-serif';
const api={fogged:false,where:{},hits:[],names:{}}; // as last drawn. where: the badges of the landmarks, 0 to 1. hits: everything with a name, for a click. names: how much of each area's name lies on its own colour

/* ---- what is on the map ---- */
function next(){
  let q=GUIDE.signal();
  if(q)return{x:q.x,z:q.z,n:GUIDE.sign()};
  q=TECH.signal();
  return q?{x:q.x,z:q.z,n:TECH.sign()}:null
}
// a landmark whose turn has not come. The neighbors' chart says nothing about those, the game points to each one in time
const later=t=>{
  const L=Object.keys(TECH.PACKS).filter(l=>!TECH.PACKS[l].side);
  return TECH.tree()&&L.indexOf(t)>0
};
function marks(){
  const L=[],sig=next(),all=WILDS.all(),chart=charted();
  if(sig)L.push({...sig,s:4.4,c:PURPLE,k:'next'});
  for(const b of WARM.marks())L.push({x:b.x,z:b.z,s:4,c:'#ffb14d',n:'Your things',k:'sub'});
  if(SHIP.b)L.push({x:SHIP.b.x,z:SHIP.b.z,s:3.4,c:ORANGE,n:'Boat',k:'home'});
  if(VISIT.b&&(VISIT.met||TECH.ready()))L.push({x:VISIT.b.x,z:VISIT.b.z,s:3.2,c:GOLD,n:'Lost Cities Society',k:'home'});
  if(CAMP.b)L.push({x:CAMP.b.x,z:CAMP.b.z,s:3,c:ORANGE,n:'Camp',k:'home'});
  if(city.b.length)L.push({x:0,z:0,n:'Home reef',s:0});
  for(const b of city.b)L.push(b.t=='pod'?{x:b.x,z:b.z,s:3,c:ORANGE,n:'Pod',k:'home'}:{x:b.x,z:b.z,s:3,n:'',k:'room'});
  for(const b of feetL)L.push({x:b.x,z:b.z,s:2.4,c:'#ffc877',k:'room'});
  for(const m of HOLLOW.marks(chart))L.push({...m,k:m.n=='?'?'far':'place',t:FLATS.L.find(p=>p.x==m.x&&p.z==m.z)?.id});
  if(G.story){
    for(const d of DEPOSITS.L){
      if(Math.hypot(d.x,d.z)<150||d.k=='glass'&&GLASS.on()||WILDS.knows(d.x,d.z))L.push({x:d.x,z:d.z,s:4.6,c:d.c,n:d.n,k:'ore',rare:d.k=='glass'})
    }
    for(const m of HAUL.chart())L.push({...m,k:'ore',rare:true})
  }
  const old=SECRETS.lead();
  if(old&&!NOOKS.state.s.includes(NOOKS.L.find(b=>b.x==old.x&&b.z==old.z).id))L.push({x:old.x,z:old.z,s:3.8,c:'#ffe3a1',n:old.n,k:'way'});
  for(const m of NOOKS.marks(all))L.push({...m,late:true}); // the small places
  for(const b of PLACES.sites){
    const d=TYPES[b.t];
    if(b.t=='atlantis'&&ATLANTIS.hid)continue;
    if(b.seen||all)L.push({x:b.x,z:b.z,s:5,c:GOLD,n:d.name,k:'place',t:b.t});
    else if(chart&&!d.secret&&!later(b.t)&&!(sig&&Math.hypot(sig.x-b.x,sig.z-b.z)<20))L.push({x:b.x,z:b.z,s:5,c:'#d9c89a',n:'?',k:'far'})
  }
  return L
}

/* ---- the fog: two sheets over the whole sea. Every square you explore wipes a soft round hole in both, a smaller one in the thin
   mist on top, so the edge of what you know looks like water clearing up ---- */
const PX=coarse?6:10,SIZE=MC*2*PX;
const sheet=n=>{
  const c=document.createElement('canvas');
  c.width=c.height=n;
  return c
};
let murk=null,mist=null,wiped=0,game=-1;
const wipeOf=(solid,end)=>{
  const c=sheet(64),g=c.getContext('2d'),f=g.createRadialGradient(32,32,32*solid/end,32,32,32);
  f.addColorStop(0,'#000');
  f.addColorStop(.5,'#0008');
  f.addColorStop(1,'#0000');
  g.fillStyle=f;
  g.fillRect(0,0,64,64);
  return{c,end}
};
const DEEP=wipeOf(40,66),THIN=wipeOf(31,48),HOME1=wipeOf(118,152),HOME2=wipeOf(104,134);
function wipe(c,w,x,z,k=1){
  const g=c.getContext('2d'),f=SIZE/(2*SPAN),r=w.end*k*f;
  g.globalCompositeOperation='destination-out';
  g.drawImage(w.c,(x+SPAN)*f-r,(z+SPAN)*f-r,r*2,r*2);
  g.globalCompositeOperation='source-over'
}
// slow clouds of dark water
function clouds(){
  const n=MC*2,c=sheet(n),g=c.getContext('2d'),im=g.createImageData(n,n),d=im.data;
  const at=(x,z,s)=>{
    const i=Math.floor(x),j=Math.floor(z),u=x-i,v=z-j,a=u*u*(3-2*u),b=v*v*(3-2*v);
    const h=(p,q)=>{const e=Math.sin(p*127.1+q*311.7+s*74.7)*43758.5453;return e-Math.floor(e)};
    return(h(i,j)*(1-a)+h(i+1,j)*a)*(1-b)+(h(i,j+1)*(1-a)+h(i+1,j+1)*a)*b
  };
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const v=at(i*.11,j*.15,1)*.55+at(i*.27,j*.33,2)*.3+at(i*.6,j*.6,3)*.15,q=clamp((v-.25)*1.9,0,1),o=(j*n+i)*4;
    d[o]=5+q*11;
    d[o+1]=26+q*32;
    d[o+2]=39+q*36;
    d[o+3]=255
  }
  g.putImageData(im,0,0);
  return c
}
let cloud=null;
function sheets(){
  cloud=cloud||clouds();
  murk=murk||sheet(SIZE);
  mist=mist||sheet(SIZE);
  let g=murk.getContext('2d');
  g.imageSmoothingEnabled=true;
  g.drawImage(cloud,0,0,SIZE,SIZE);
  g=mist.getContext('2d');
  g.clearRect(0,0,SIZE,SIZE);
  g.fillStyle='#a8ecea20';
  g.fillRect(0,0,SIZE,SIZE);
  wipe(murk,HOME1,0,0);
  wipe(mist,HOME2,0,0);
  wiped=0
}
function lift(){
  if(game!=WILDS.saw){
    game=WILDS.saw;
    sheets();
    old=null
  }
  const S=WILDS.seen();
  if(S.size==wiped)return;
  let n=0;
  for(const k of S){
    if(n++<wiped)continue;
    const c=k.indexOf(','),i=+k.slice(0,c),j=+k.slice(c+1),x=(i+.5)*CELL,z=(j+.5)*CELL;
    const r=1+.16*Math.abs(Math.sin(i*12.9+j*78.2)); // no two holes the same size, or the edge looks like a row of coins
    wipe(murk,DEEP,x,z,r);
    wipe(mist,THIN,x,z,r)
  }
  wiped=S.size
}
function fog(g,X0,Z0){
  if(WILDS.all())return;
  lift();
  const x=X0(-SPAN),z=Z0(-SPAN),w=X0(SPAN)-x;
  g.drawImage(murk,x,z,w,w);
  g.drawImage(mist,x,z,w,w);
  if(!old||fade<=0||!WILDS.open)return;
  // what you explored since you last looked clears up in front of you
  g.globalAlpha=Math.min(1,fade);
  g.drawImage(old,x,z,w,w);
  g.globalAlpha=1
}
let old=null,oldN=0,fade=0;
function remember(){
  if(WILDS.all()||!murk)return;
  lift();
  old=old||sheet(SIZE);
  const g=old.getContext('2d');
  g.clearRect(0,0,SIZE,SIZE);
  g.drawImage(murk,0,0);
  g.drawImage(mist,0,0);
  oldN=wiped
}

/* ---- the picture of the sea floor, painted a little each frame, for at most ms milliseconds ---- */
let floor=null,dot0=0,row=null;
function bake(ms){
  if(floor&&floor.done)return;
  if(!floor){
    floor=sheet(coarse?220:420);
    floor.g=floor.getContext('2d');
    floor.im=floor.g.createImageData(floor.width,floor.width);
    row=new Int8Array(floor.width).fill(-1)
  }
  const n=floor.width,st=2*MR/n,d=floor.im.data,t0=performance.now();
  for(;dot0<n*n;dot0++){
    if(dot0%16==0&&performance.now()-t0>ms)break;
    const i=dot0%n,x=(i+.5)*st-MR,z=((dot0/n|0)+.5)*st-MR,o=dot0*4;
    WILDS.shade(x,z,st,d,o);
    // a thin dark line where one area ends and the next begins
    const k=x*x+z*z<150*150||!d[o+3]?-1:WILDS.kindHere(),l=i?row[i-1]:k,u=row[i];
    row[i]=k;
    if(k>=0&&(l>=0&&l!=k||u>=0&&u!=k))for(let q=0;q<3;q++)d[o+q]*=.66
  }
  floor.done=dot0>=n*n;
  if(floor.done||WILDS.open)floor.g.putImageData(floor.im,0,0)
}
function repaint(){
  if(floor)floor.done=false;
  dot0=0;
  if(row)row.fill(-1);
  kinds=null;
  namesK='';
  MINI.repaint()
}

/* ---- one name for each area: at the best open spot of its own colour that is in the picture ---- */
const N=MC*2;
let kinds=null,known=null,deep=null,namesK='',spots={},seenKinds=new Set,spotVR=0;
function nameOf(){
  const key=WILDS.saw+'|'+WILDS.seen().size+'|'+WILDS.all();
  if(namesK==key)return;
  namesK=key;
  spots={};
  if(!kinds){
    kinds=new Int8Array(N*N).fill(-1);
    for(let i=0;i<N;i++)for(let j=0;j<N;j++){
      const x=(i-MC+.5)*CELL,z=(j-MC+.5)*CELL,q=Math.hypot(x,z);
      if(q>150&&q<EDGE)kinds[i*N+j]=WILDS.kindAt(x,z)
    }
  }
  // what you know of it, and how many squares it is to the edge of the area
  seenKinds=new Set;
  known=kinds.map((k,q)=>k>=0&&WILDS.knows(((q/N|0)-MC+.5)*CELL,(q%N-MC+.5)*CELL)?k:-1);
  known.forEach(k=>k>=0&&seenKinds.add(k));
  deep=new Uint8Array(N*N);
  const same=(q,o)=>known[q]>=0&&known[q+o]==known[q]?deep[q+o]:0;
  for(let q=N+1;q<N*N-N-1;q++)if(known[q]>=0)deep[q]=1+Math.min(same(q,-1),same(q,-N),same(q,-N-1),same(q,1-N));
  for(let q=N*N-N-2;q>N;q--)if(known[q]>=0)deep[q]=Math.min(deep[q],1+Math.min(same(q,1),same(q,N),same(q,N+1),same(q,N-1)))
}
const kindIn=(x,z)=>known[(Math.floor(x/CELL)+MC)*N+Math.floor(z/CELL)+MC];
// how much of a label lies on area k. a, b: half its width and height, in metres
function own(k,x,z,a,b){
  let n=0;
  for(let i=-4;i<5;i++)for(let j=-1;j<2;j++)if(kindIn(x+a*i/4,z+b*j)==k)n++;
  return n/27
}
// fits(x,z): the label is inside the picture and on top of nothing else there
function spotOf(k,a,b,fits){
  const was=spots[k];
  if(was&&own(k,was.x,was.z,a,b)>.8&&fits(was.x,was.z))return was;
  let best=null,most=.78;
  for(let q=0;q<N*N;q++){
    if(known[q]!=k)continue;
    const x=((q/N|0)-MC+.5)*CELL,z=(q%N-MC+.5)*CELL,s=own(k,x,z,a,b);
    if(s<.78)continue;
    const v=s+Math.min(deep[q],6)*.05;
    if(v>most&&fits(x,z)){most=v;best={x,z}}
  }
  return spots[k]=best
}

/* ---- drawing ---- */
// the same shapes as on the heading strip: a house is home, a purple diamond is where to go
function shape(g,k,x,y,s,c,t){
  if(k=='place')return MAPPICS.draw(g,t,x,y,s);
  g.fillStyle=c||'#f3faf8';
  g.strokeStyle=DARK;
  g.lineWidth=s*.26;
  g.lineJoin='round';
  g.beginPath();
  if(k=='home'){
    for(const[a,b]of[[0,-1.25],[1.25,-.1],[.85,-.1],[.85,1.05],[-.85,1.05],[-.85,-.1],[-1.25,-.1]])g.lineTo(x+a*s,y+b*s);
    g.closePath()
  }else if(k=='next'||k=='ore'){
    const w=k=='ore'?.95:1.25,h=k=='ore'?1.1:1.5;
    for(const[a,b]of[[0,-h],[w,0],[0,h],[-w,0]])g.lineTo(x+a*s,y+b*s);
    g.closePath()
  }else g.arc(x,y,s,0,PI*2);
  g.stroke();
  g.fill();
  if(k=='far'){
    g.fillStyle='#22343a';
    g.font=`700 ${s*1.7}px ${FONT}`;
    g.textAlign='center';
    g.fillText('?',x,y+s*.6)
  }
}
// your own waypoint: a pin that stands on its spot, with its number
function flag(g,x,y,s,i,lit){
  const h=s*1.75;
  g.lineJoin='round';
  g.beginPath();
  g.moveTo(x,y);
  g.arc(x,y-h,s,PI*.82,PI*2.18);
  g.closePath();
  g.strokeStyle=DARK;
  g.lineWidth=s*.5;
  g.stroke();
  g.fillStyle=lit?WAYPOINTS.COL:'#0a2935';
  g.fill();
  g.strokeStyle=WAYPOINTS.COL;
  g.lineWidth=s*.18;
  g.stroke();
  g.fillStyle=lit?'#10280a':WAYPOINTS.COL;
  g.font=`700 ${s*1.35}px ${FONT}`;
  g.textAlign='center';
  g.fillText(i,x,y-h+s*.48)
}
function you(g,x,y,s,yaw){
  g.save();
  g.translate(x,y);
  g.rotate(-yaw);
  g.fillStyle='#ff5a36';
  g.strokeStyle='#fff';
  g.lineWidth=s*.22;
  g.lineJoin='round';
  g.beginPath();
  g.moveTo(0,-s);
  g.lineTo(s*.75,s*.8);
  g.lineTo(0,s*.35);
  g.lineTo(-s*.75,s*.8);
  g.closePath();
  g.fill();
  g.stroke();
  g.restore()
}
const SIZES={next:6.5,home:6.5,place:12.5,far:7.5,ore:4.6,sub:4.6,room:2.6,way:3};
const RANK=['next','way','home','place','sub','ore','spot']; // whose name goes first when there isn't room for all
let el=null,cv=null,cx=null,VR=NEAR,want=NEAR,clock=0;
let at=null,pull=null,mid=[0,0]; // the middle you dragged the map to, while you drag it, and where the middle is now
function draw(p,yaw){
  bake(14);
  nameOf();
  const dpr=Math.min(devicePixelRatio||1,2),w=Math.round(cv.clientWidth*dpr),g=cx;
  if(!w)return;
  if(cv.width!=w||cv.height!=w)cv.width=cv.height=w;
  // zooming out slides from the player to the middle of the sea
  VR=Math.abs(want-VR)<2?want:VR+(want-VR)*.2;
  const u=1-clamp((VR-NEAR)/(MR-NEAR),0,1),f=w/(VR*2),h=w/2;
  const c=at?held(at,u):[p.x*u,p.z*u];
  // back to you, or after a zoom: it slides there
  mid=pull?c:mid.map((v,i)=>Math.abs(c[i]-v)<1?c[i]:v+(c[i]-v)*(at?.5:sliding?.2:1));
  if(mid[0]==c[0]&&mid[1]==c[1])sliding=false;
  const[mx,mz]=mid;
  const X0=x=>(x-mx+VR)*f,Z0=z=>(z-mz+VR)*f;
  WILDS.spot=(x,z)=>[X0(x)/w,Z0(z)/w]; // where a place is on the map, 0 to 1
  WILDS.place=(u,v)=>[u*w/f-VR+mx,v*w/f-VR+mz]; // and back
  g.clearRect(0,0,w,w);
  g.save();
  g.beginPath();
  g.arc(h,h,h-2*dpr,0,PI*2);
  g.clip();
  g.fillStyle='#062733';
  g.fillRect(0,0,w,w);
  g.beginPath();
  g.arc(X0(0),Z0(0),EDGE*f,0,PI*2);
  g.clip();
  g.fillStyle='#0b3646';
  g.fillRect(0,0,w,w);
  g.imageSmoothingEnabled=true;
  g.drawImage(floor,X0(-MR),Z0(-MR),2*MR*f,2*MR*f);
  fog(g,X0,Z0);
  // a square is 200 m
  g.strokeStyle='#dffaf6';
  g.globalAlpha=.09;
  g.lineWidth=dpr;
  g.beginPath();
  for(let q=-1400;q<=1400;q+=200){
    g.moveTo(X0(q),0);
    g.lineTo(X0(q),w);
    g.moveTo(0,Z0(q));
    g.lineTo(w,Z0(q))
  }
  g.stroke();
  g.globalAlpha=1;
  g.restore();
  g.lineWidth=2.5*dpr;
  g.strokeStyle='#8fd8d4';
  g.beginPath();
  g.arc(h,h,h-2*dpr,0,PI*2);
  g.stroke();

  const fs=Math.max(12*dpr,w*.021),wide=VR>NEAR*2,taken=[];
  const free=(x,y,a,b)=>!taken.some(t=>Math.abs(t[0]-x)<t[2]+a&&Math.abs(t[1]-y)<t[3]+b);
  // a label fits when it is inside the ring and on top of nothing else
  const fits=(x,y,a,b)=>Math.hypot(Math.abs(x-h)+a,Math.abs(y-h)+b)<h-5*dpr&&free(x,y,a,b);
  const write=(s,x,y,c='#fff',b=600,size=fs)=>{
    g.font=`${b} ${size}px ${FONT}`;
    g.textAlign='center';
    g.lineWidth=size*.28;
    g.strokeStyle='#04212ccc';
    g.lineJoin='round';
    g.strokeText(s,x,y+size*.35);
    g.fillStyle=c;
    g.fillText(s,x,y+size*.35)
  };
  write('N',h,fs*1.1,'#bfeeea',700);
  taken.push([h,fs*1.1,fs*.6,fs*.6]);

  // seen from far off, rooms and common ore are only clutter
  const L=marks().filter(m=>!wide||m.k!='room'&&(m.k!='ore'||m.rare)),px=X0(p.x),py=Z0(p.z);
  for(const e of fleet)if(e!=D.sub)L.push({x:e.s.p.x,z:e.s.p.z,c:'#6ff5e2',n:e.d.name||'',k:'sub'});
  if(base.m.length){
    const b=homeAt();
    // the boat and the pod are often right beside it. From far off one house is enough
    if(b&&wide)for(let i=L.length;i--;)if(L[i].k=='home'&&Math.hypot(L[i].x-b.x,L[i].z-b.z)<90)L.splice(i,1);
    if(b)L.push({x:b.x,z:b.z,c:ORANGE,n:'Your base',k:'home'})
  }
  if(!wide)for(const b of WILDS.breath)if(WILDS.knows(b.x,b.z))L.push({x:b.x,z:b.z,c:'#5ff5e6',s:2.6,k:'air'});
  for(const q of WAYPOINTS.L)L.push({x:q.x,z:q.z,n:q.n,k:'way',q});
  for(const m of L){
    m.X=X0(m.x);
    m.Y=Z0(m.z);
    m.r=(SIZES[m.k]||m.s||0)*dpr*(m.k=='place'?Math.min(1.35,Math.max(.8,w/dpr/800)):1);
    m.off=Math.hypot(m.X-h,m.Y-h)>h-m.r-6*dpr
  }
  // a badge that would cover a house moves aside
  for(const m of L)if(m.k=='place')for(const o of L)if(o.k=='home'){
    const dx=m.X-o.X,dy=m.Y-o.Y,d=Math.hypot(dx,dy)||1,r=m.r+o.r*1.35;
    if(d>=r)continue;
    m.X=o.X+dx/d*r;
    m.Y=o.Y+dy/d*r
  }
  api.where={};
  for(const m of L)if(m.t)api.where[m.t]=[m.X/w,m.Y/w];
  api.hits=L.filter(m=>m.n&&m.k&&m.k!='way'&&m.k!='room'&&!m.off).map(m=>({u:m.X/w,v:m.Y/w,x:m.x,z:m.z,n:m.n}));
  onMap=new Set(L.map(m=>m.k));
  // a waypoint on something with a name stands on top of it and needs no name of its own
  for(const m of L)if(m.k=='way'){
    const o=L.find(o=>o.k!='way'&&o.k!='room'&&o.n&&Math.hypot(o.x-m.x,o.z-m.z)<3);
    if(!o)continue;
    m.X=o.X;
    m.Y=o.Y-o.r*.8;
    m.n=''
  }
  // the way to the next place, and to the waypoint that guides you
  const trail=(go,col,dark)=>{
    if(!go)return;
    const a=Math.atan2(go.Y-py,go.X-px);
    if(go.off){
      // out of sight: it waits on the rim, on the line from you to it
      const dx=Math.cos(a),dy=Math.sin(a),ox=px-h,oy=py-h,R=h-22*dpr,q=ox*dx+oy*dy,t=-q+Math.sqrt(Math.max(0,q*q-ox*ox-oy*oy+R*R));
      go.X=px+dx*t;
      go.Y=py+dy*t
    }
    const far=Math.hypot(go.X-px,go.Y-py),s=go.r*2.4;
    g.save();
    g.lineCap='round';
    if(far>s+16*dpr){
      g.setLineDash([.1,9*dpr]);
      g.lineDashOffset=-clock*9*dpr;
      g.beginPath();
      g.moveTo(px+Math.cos(a)*14*dpr,py+Math.sin(a)*14*dpr);
      g.lineTo(go.X-Math.cos(a)*s,go.Y-Math.sin(a)*s);
      g.strokeStyle=dark;
      g.lineWidth=5*dpr;
      g.stroke();
      g.strokeStyle=col;
      g.lineWidth=3*dpr;
      g.stroke();
      g.setLineDash([])
    }
    // a slow ring, like sonar
    g.strokeStyle=col;
    g.lineWidth=2*dpr;
    const k=clock*.45%1;
    g.globalAlpha=(1-k)*.9;
    g.beginPath();
    g.arc(go.X,go.Y,go.r*(1.3+k*2),0,PI*2);
    g.stroke();
    if(go.off){
      g.globalAlpha=1;
      g.fillStyle=col;
      g.translate(go.X,go.Y);
      g.rotate(a);
      g.beginPath();
      g.moveTo(go.r*2.7,0);
      g.lineTo(go.r*1.7,-go.r*.75);
      g.lineTo(go.r*1.7,go.r*.75);
      g.fill()
    }
    g.restore();
    go.off=false
  };
  const lead=WAYPOINTS.lead();
  trail(L.find(m=>m.k=='next'),PURPLE,'#1c1230b0');
  trail(L.find(m=>m.q&&m.q==lead),WAYPOINTS.COL,'#12240ab0');
  for(const q of WAYPOINTS.L)q.at=null;
  const on=L.filter(m=>m.r&&!m.off).reverse(),order=k=>RANK.indexOf(k);
  on.sort((a,b)=>(order(b.k)<0?9:order(b.k))-(order(a.k)<0?9:order(a.k)));
  for(const m of on){
    if(m.k=='way'){
      const s=9.5*dpr;
      flag(g,m.X,m.Y,s,m.q.i,m.q==lead);
      m.q.at=[m.X/w,(m.Y-s*1.75)/w];
      taken.push([m.X,m.Y-s*1.4,s*1.1,s*1.5]);
      continue
    }
    shape(g,m.k,m.X,m.Y,m.r,m.c,m.t);
    if(m.k!='room')taken.push([m.X,m.Y,m.r,m.r])
  }
  you(g,px,py,10*dpr,yaw);
  taken.push([px,py,9*dpr,9*dpr]);
  // the ancient places (late) get their names after the areas, where there is still room
  const label=late=>{for(const k of RANK){
    if(k=='ore'&&VR>NEAR*1.4)continue;
    for(const m of on){
      if(m.k!=k||!m.n||!m.late!=!late)continue;
      g.font=`600 ${fs}px ${FONT}`;
      const a=g.measureText(m.n).width/2+fs*.2,b=fs*.55,o=m.r+b+fs*.1,s=m.r+a+fs*.1;
      const at=[[0,-o],[0,o],[s,0],[-s,0],[s*.8,-o],[-s*.8,-o],[s*.8,o],[-s*.8,o]].find(q=>fits(m.X+q[0],m.Y+q[1],a,b));
      if(!at)continue;
      taken.push([m.X+at[0],m.Y+at[1],a,b]);
      write(m.n,m.X+at[0],m.Y+at[1],k=='next'?'#f0dcff':'#fff')
    }
  }};
  label(false);
  // the areas: one name each, on their own colour, where nothing else is
  if(Math.abs(VR-spotVR)>spotVR*.2){spotVR=VR;spots={}}
  const size=fs*(wide?1:1.15);
  api.names={};
  for(const k of seenKinds){
    const n=WILDS.R[k].name;
    g.font=`600 ${size}px ${FONT}`;
    const a=g.measureText(n).width/2+fs*.2,b=size*.6,q=spotOf(k,a/f,b/f,(x,z)=>fits(X0(x),Z0(z),a,b));
    if(!q)continue;
    taken.push([X0(q.x),Z0(q.z),a,b]);
    api.names[WILDS.R[k].id]=own(k,q.x,q.z,a/f,b/f);
    write(n,X0(q.x),Z0(q.z),pale(k),600,size)
  }
  label(true);
  WAYPOINTS.onMap()
}
let onMap=new Set;
// the colour of an area, light enough to read
const pales=[];
const pale=k=>pales[k]=pales[k]||'#'+new T.Color(WILDS.R[k].map).lerp(new T.Color('#fff'),.72).getHexString();
// the middle of the biggest base. It only changes when you build, so once a second is plenty
let baseAt=null,baseT=-9;
const homeAt=()=>{
  if(clock-baseT>1){baseT=clock;baseAt=TRAVEL.home()}
  return baseAt
};

/* ---- beside the map: where to go next, how much you have seen, and what the shapes mean ---- */
const DIR=['north','north-east','east','south-east','south','south-west','west','north-west'];
const side=document.createElement('div');
side.id='wside';
side.className='metal small';
side.innerHTML='<b></b><p></p><small></small><small class="tip"></small><h4>Areas</h4><ul class="areas"></ul><h4>On the map</h4><ul></ul>';
const KEYS=[['you','You'],['next','Where to go next','#d9a6ff'],['way','Your waypoint'],['home','Home',ORANGE],['place','A landmark you found',GOLD],['far','Not visited yet','#d9c89a'],
  ['ore','Ore deposit','#ff8f5a'],['air','Air plant','#5ff5e6'],['sub','Your subs','#6ff5e2']];
function keys(){
  const ul=side.lastChild;
  for(const[k,n,c]of KEYS){
    const li=document.createElement('li'),q=sheet(40),g=q.getContext('2d');
    if(k=='you')you(g,20,20,15,0);
    else if(k=='way')flag(g,20,37,12,'',true);
    else shape(g,k,20,20,{air:6,sub:9,far:13,place:16}[k]||11,c,'star');
    li.dataset.k=k;
    li.append(q,n);
    ul.append(li)
  }
}
// the areas you have been to: their colour, and what is worth fetching there. The ones you have not seen are only counted
let areasK='';
function areas(){
  const all=WILDS.all()||!G.story,L=[...seenKinds].sort((a,b)=>a-b).map(k=>{
    const r=WILDS.R[k],O=WILDS.ores[r.id],most=O.find(o=>O.filter(q=>q==o).length*2>O.length||O.length>3&&O.filter(q=>q==o).length>1);
    const rare=HAULKIT.MATS.filter(m=>m.at==r.id).map(m=>all||G.said[m.k+'got']||G.said[m.k+'want']?m.n.toLowerCase():'something rare');
    return[k,r.name,[most?'Mostly '+most:'A little of every ore',...rare].join(', ')]
  });
  const key=JSON.stringify(L);
  if(key==areasK)return;
  areasK=key;
  const ul=side.querySelector('.areas'),left=WILDS.R.length-L.length;
  ul.textContent='';
  const add=(c,n,t)=>{
    const li=document.createElement('li'),i=document.createElement('i'),d=document.createElement('span'),s=document.createElement('small');
    i.style.background=c;
    d.textContent=n;
    s.textContent=t;
    d.append(s);
    li.append(i,d);
    ul.append(li)
  };
  for(const[k,n,t]of L)add(WILDS.R[k].map,n,t);
  if(left)add('#1c4351',left==1?'One more area':left+' more areas','Still under the fog')
}
// which way that is, in words
api.dir=(dx,dz)=>DIR[Math.round(Math.atan2(dx,-dz)/PI*4+8)%8];
let sideT=0;
function tell(p){
  const[b,t,s]=side.children,q=next();
  areas();
  for(const li of side.lastChild.children)li.hidden=li.dataset.k!='you'&&!onMap.has(li.dataset.k);
  const n=WILDS.seen().size/(PI*(EDGE/CELL)**2)*100,found=PLACES.sites.filter(b=>b.seen).length;
  if(q){
    const dx=q.x-p.x,dz=q.z-p.z;
    b.textContent=q.n;
    t.textContent=`${toFeet(Math.hypot(dx,dz),50)} to the ${api.dir(dx,dz)}. Follow the purple mark.`
  }else{
    const goal=G.story&&storyGoal();
    b.textContent='What next';
    t.textContent=goal&&goal[0]||'Go wherever you like. The map fills in as you explore.'
  }
  side.children[3].textContent=(coarse?'Tap':'Click')+' the map to set a waypoint.'+(coarse?'':want<MR?' Hold the right button and drag to look around.':' Scroll to zoom in.');
  s.textContent=`Explored: ${n<1?'less than 1':Math.min(100,Math.floor(n))}% of the sea. Places found: ${found}`
}

/* ---- opening, closing, zooming, and moving the map with the right mouse button (Tyler, Jan 2 2027) ---- */
// the further out you are, the closer the middle stays to the middle of the sea
let sliding=false;
function held([x,z],u){
  const d=Math.hypot(x,z),most=EDGE*Math.min(1,u*1.15);
  return d>most?[x*most/d,z*most/d]:[x,z]
}
function home(){
  if(!at)return;
  at=null;
  sliding=true;
  label()
}
const label=()=>el.children[1].textContent=at||want>NEAR*2?'Around me':'Whole sea';
function dragging(){
  const end=()=>{
    if(!pull)return;
    pull=null;
    cv.classList.remove('pull')
  };
  cv.addEventListener('contextmenu',e=>e.preventDefault());
  cv.addEventListener('pointerdown',e=>{
    if(e.button!=2&&e.button!=1)return;
    e.preventDefault();
    pull=[e.clientX,e.clientY];
    cv.classList.add('pull');
    try{cv.setPointerCapture(e.pointerId)}catch(_){}
  });
  cv.addEventListener('pointermove',e=>{
    if(!pull)return;
    const k=VR*2/cv.clientWidth,u=1-clamp((VR-NEAR)/(MR-NEAR),0,1);
    at=held([mid[0]-(e.clientX-pull[0])*k,mid[1]-(e.clientY-pull[1])*k],u);
    mid=at;
    pull=[e.clientX,e.clientY];
    label()
  });
  cv.addEventListener('pointerup',end);
  cv.addEventListener('pointercancel',end);
  cv.addEventListener('lostpointercapture',end)
}
function zoom(v){
  want=clamp(v,NEAR,MR);
  if(want==MR)home();
  label()
}
function toggle(v){
  const was=WILDS.open;
  WILDS.open=v??!was;
  SOUND.play('map');
  el.hidden=!WILDS.open;
  if(WILDS.open&&document.pointerLockElement)document.exitPointerLock();
  if(WILDS.open&&!was){
    at=pull=null;
    sliding=false;
    label();
    sideT=0;
    lift();
    fade=old&&wiped>oldN?1.5:0
  }
  WAYPOINTS.shut();
  if(WILDS.open&&!was)INV.host('map'); // it lies under the tabs of the inventory
  if(was&&!WILDS.open){
    remember();
    INV.left('map')
  }
}
function install(){
  el=document.createElement('div');
  el.id='wmap';
  el.hidden=true;
  el.innerHTML='<canvas aria-label="Map of the sea"></canvas><button id="wmapZ" class="steel"></button><button id="wmapX" class="steel">Close</button>';
  el.append(side);
  document.body.append(el);
  keys();
  cv=el.firstChild;
  cx=cv.getContext('2d');
  WAYPOINTS.install(cv);
  dragging();
  $('wmapX').onclick=()=>WILDS.toggle(false);
  $('wmapZ').onclick=()=>{
    const back=at||want>NEAR*2;
    home();
    zoom(back?NEAR:MR)
  };
  el.addEventListener('wheel',e=>{
    if(e.target!=cv)return;
    e.preventDefault();
    zoom(want*Math.exp(e.deltaY*.0015))
  },{passive:false});
  WILDS.toggle=toggle;
  WILDS.zoom=zoom;
  WILDS.repaint=repaint;
  zoom(NEAR);
  const b=document.createElement('button');
  b.className='ico';
  b.id='bMap';
  b.setAttribute('aria-label','Open the map');
  b.innerHTML='<svg viewBox="0 0 24 24"><path d="M3 6.500l6-2.500 6 2.500 6-2.500v13.500l-6 2.500-6-2.500-6 2.500zM9 4v13.500M15 6.500V20"/></svg>';
  b.onclick=()=>{WILDS.toggle();b.blur()};
  $('side').append(b);
  addEventListener('keydown',e=>{
    if(e.code=='KeyM'&&!e.repeat&&!document.body.classList.contains('menu'))WILDS.toggle();
    if(e.code=='Escape'&&WILDS.open)WILDS.toggle(false)
  })
}
// WILDS calls this every frame
let last=0;
function step(p,yaw){
  if(!WILDS.open)return bake(1);
  const now=performance.now(),dt=Math.min(.1,(now-last)/1000);
  last=now;
  clock+=dt;
  fade-=dt;
  draw(p,yaw);
  if((sideT-=dt)<=0){sideT=.5;tell(p)}
}
return Object.assign(api,{install,step,marks,next,fog,repaint})
})();
