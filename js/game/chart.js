/* ---------- The big map (M), its fog, and what stands on both maps ----------
   What you have not explored lies under fog. It lifts for good, square by square, as you swim or drive (WILDS.seen, kept in the save).
   CHART.marks()        everything with a dot on the maps: {x, z, s: size, c: colour, n: name, k: kind}. Kinds: next home place far ore sub room
   CHART.next()         where the game wants you to go now: {x, z, n}, or null. The only thing that ever shows through the fog by itself
   CHART.fog(g,X0,Z0)   draws the fog, for a map where X0(x) and Z0(z) turn metres into dots
   CHART.fogged         dev mode shows everything. With this on, it shows what a player would see
   CHART.repaint()      the sea floor has changed: paint it again */
const CHART=(()=>{
const EDGE=WILDS.EDGE,CELL=40,MR=EDGE+30,NEAR=330,MC=Math.ceil(MR/CELL),SPAN=MC*CELL;
const PURPLE='#d9a6ff',ORANGE='#ff8a5c',GOLD='#ffd15c',DARK='#04212c';
const FONT='Saira,"Segoe UI",sans-serif';
const api={fogged:false};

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
  if(SHIP.b)L.push({x:SHIP.b.x,z:SHIP.b.z,s:3.4,c:ORANGE,n:'Boat',k:'home'});
  if(city.b.length)L.push({x:0,z:0,n:'Home reef',s:0});
  for(const b of city.b)L.push(b.t=='pod'?{x:b.x,z:b.z,s:3,c:ORANGE,n:'Pod',k:'home'}:{x:b.x,z:b.z,s:3,n:'',k:'room'});
  for(const b of feetL)L.push({x:b.x,z:b.z,s:2.4,c:'#ffc877',k:'room'});
  for(const m of HOLLOW.marks(chart))L.push({...m,k:m.n=='?'?'far':'place'});
  if(G.story){
    for(const d of DEPOSITS.L){
      if(Math.hypot(d.x,d.z)<150||d.k=='glass'&&GLASS.on()||WILDS.knows(d.x,d.z))L.push({x:d.x,z:d.z,s:4.6,c:d.c,n:d.n,k:'ore'})
    }
    for(const m of HAUL.chart())L.push({...m,k:'ore'})
  }
  L.push(...NOOKS.marks(all)); // the small places
  for(const b of PLACES.sites){
    const d=TYPES[b.t];
    if(b.t=='atlantis'&&ATLANTIS.hid)continue;
    if(b.seen||all)L.push({x:b.x,z:b.z,s:5,c:GOLD,n:d.name,k:'place'});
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
let floor=null,dot0=0;
function bake(ms){
  if(floor&&floor.done)return;
  if(!floor){
    floor=sheet(coarse?220:420);
    floor.g=floor.getContext('2d');
    floor.im=floor.g.createImageData(floor.width,floor.width)
  }
  const n=floor.width,st=2*MR/n,d=floor.im.data,t0=performance.now();
  for(;dot0<n*n;dot0++){
    if(dot0%16==0&&performance.now()-t0>ms)break;
    WILDS.shade((dot0%n+.5)*st-MR,((dot0/n|0)+.5)*st-MR,st,d,dot0*4)
  }
  floor.done=dot0>=n*n;
  if(floor.done||WILDS.open)floor.g.putImageData(floor.im,0,0)
}
function repaint(){
  if(floor)floor.done=false;
  dot0=0;
  kinds=null;
  namesK='';
  MINI.repaint()
}

/* ---- a name for each patch of a region you have seen, at the square nearest its middle ---- */
let kinds=null,names=[],namesK='';
function nameOf(){
  const key=WILDS.saw+'|'+WILDS.seen().size+'|'+WILDS.all();
  if(namesK==key)return;
  namesK=key;
  names=[];
  const N=MC*2,done=new Uint8Array(N*N);
  if(!kinds){
    kinds=new Int8Array(N*N).fill(-1);
    for(let i=0;i<N;i++)for(let j=0;j<N;j++){
      const x=(i-MC+.5)*CELL,z=(j-MC+.5)*CELL,q=Math.hypot(x,z);
      if(q>150&&q<EDGE)kinds[i*N+j]=WILDS.kindAt(x,z)
    }
  }
  const ok=(i,j)=>kinds[i*N+j]>=0&&!done[i*N+j]&&WILDS.knows((i-MC+.5)*CELL,(j-MC+.5)*CELL);
  for(let i=0;i<N;i++)for(let j=0;j<N;j++){
    if(!ok(i,j))continue;
    const k=kinds[i*N+j],L=[[i,j]];
    done[i*N+j]=1;
    for(let q=0;q<L.length;q++)for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){
      const u=L[q][0]+a,v=L[q][1]+b;
      if(u>=0&&v>=0&&u<N&&v<N&&ok(u,v)&&kinds[u*N+v]==k){done[u*N+v]=1;L.push([u,v])}
    }
    if(L.length<4)continue;
    const mx=L.reduce((s,c)=>s+c[0],0)/L.length,mz=L.reduce((s,c)=>s+c[1],0)/L.length;
    const m=L.reduce((a,b)=>Math.hypot(a[0]-mx,a[1]-mz)<=Math.hypot(b[0]-mx,b[1]-mz)?a:b);
    names.push({x:(m[0]-MC+.5)*CELL,z:(m[1]-MC+.5)*CELL,n:L.length,name:WILDS.R[k].name})
  }
  names.sort((a,b)=>b.n-a.n)
}

/* ---- drawing ---- */
// the same shapes as on the heading strip: a house is home, a purple diamond is where to go
function shape(g,k,x,y,s,c){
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
const SIZES={next:6.5,home:6,place:6,far:7.5,ore:4.6,sub:4.6,room:2.6};
const RANK=['next','home','place','sub','ore','spot']; // whose name goes first when there isn't room for all
let el=null,cv=null,cx=null,VR=NEAR,want=NEAR,clock=0;
function draw(p,yaw){
  bake(14);
  nameOf();
  const dpr=Math.min(devicePixelRatio||1,2),w=Math.round(cv.clientWidth*dpr),g=cx;
  if(!w)return;
  if(cv.width!=w||cv.height!=w)cv.width=cv.height=w;
  // zooming out slides from the player to the middle of the sea
  VR=Math.abs(want-VR)<2?want:VR+(want-VR)*.2;
  const u=1-clamp((VR-NEAR)/(MR-NEAR),0,1),mx=p.x*u,mz=p.z*u,f=w/(VR*2),h=w/2;
  const X0=x=>(x-mx+VR)*f,Z0=z=>(z-mz+VR)*f;
  WILDS.spot=(x,z)=>[X0(x)/w,Z0(z)/w]; // where a place is on the map, 0 to 1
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

  const L=marks(),px=X0(p.x),py=Z0(p.z);
  for(const e of fleet)if(e!=D.sub)L.push({x:e.s.p.x,z:e.s.p.z,c:'#6ff5e2',n:e.d.name||'',k:'sub'});
  if(base.m.length){
    const b=homeAt();
    if(b)L.push({x:b.x,z:b.z,c:ORANGE,n:'Your base',k:'home'})
  }
  if(!wide)for(const b of WILDS.breath)if(WILDS.knows(b.x,b.z))L.push({x:b.x,z:b.z,c:'#5ff5e6',s:2.6,k:'air'});
  for(const m of L){
    m.X=X0(m.x);
    m.Y=Z0(m.z);
    m.r=(SIZES[m.k]||m.s||0)*dpr*(wide&&(m.k=='ore'||m.k=='room')?.62:1);
    m.off=Math.hypot(m.X-h,m.Y-h)>h-m.r-6*dpr
  }
  // the way to the next place
  const go=L.find(m=>m.k=='next');
  if(go){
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
      g.strokeStyle='#1c1230b0';
      g.lineWidth=5*dpr;
      g.stroke();
      g.strokeStyle=PURPLE;
      g.lineWidth=3*dpr;
      g.stroke();
      g.setLineDash([])
    }
    // a slow ring, like sonar
    g.strokeStyle=PURPLE;
    g.lineWidth=2*dpr;
    const k=clock*.45%1;
    g.globalAlpha=(1-k)*.9;
    g.beginPath();
    g.arc(go.X,go.Y,go.r*(1.3+k*2),0,PI*2);
    g.stroke();
    if(go.off){
      g.globalAlpha=1;
      g.fillStyle=PURPLE;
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
  }
  const on=L.filter(m=>m.r&&!m.off).reverse(),order=k=>RANK.indexOf(k);
  on.sort((a,b)=>(order(b.k)<0?9:order(b.k))-(order(a.k)<0?9:order(a.k)));
  for(const m of on){
    shape(g,m.k,m.X,m.Y,m.r,m.c);
    if(m.k!='room')taken.push([m.X,m.Y,m.r,m.r])
  }
  you(g,px,py,10*dpr,yaw);
  taken.push([px,py,9*dpr,9*dpr]);
  for(const k of RANK){
    if(k=='ore'&&VR>NEAR*1.4)continue;
    for(const m of on){
      if(m.k!=k||!m.n)continue;
      g.font=`600 ${fs}px ${FONT}`;
      const a=g.measureText(m.n).width/2+fs*.2,b=fs*.55,o=m.r+b+fs*.1,s=m.r+a+fs*.1;
      const at=[[0,-o],[0,o],[s,0],[-s,0],[s*.8,-o],[-s*.8,-o],[s*.8,o],[-s*.8,o]].find(q=>fits(m.X+q[0],m.Y+q[1],a,b));
      if(!at)continue;
      taken.push([m.X+at[0],m.Y+at[1],a,b]);
      write(m.n,m.X+at[0],m.Y+at[1],k=='next'?'#f0dcff':'#fff')
    }
  }
  // region names last: larger, quieter, and only where nothing else is
  for(const q of names){
    if(q.n*(CELL*f)**2<fs*fs*20)continue;
    const size=fs*(wide?1:1.15);
    g.font=`600 ${size}px ${FONT}`;
    const x=X0(q.x),y=Z0(q.z),a=g.measureText(q.name).width/2+fs*.2,b=size*.55;
    const o=[0,-1.6,1.6,-3,3].find(v=>fits(x,y+v*fs,a,b));
    if(o==null)continue;
    taken.push([x,y+o*fs,a,b]);
    write(q.name,x,y+o*fs,'#d8f4ee',600,size)
  }
}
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
side.innerHTML='<b></b><p></p><small></small><ul></ul>';
const KEYS=[['you','You'],['next','Where to go next','#d9a6ff'],['home','Home',ORANGE],['place','A place you found',GOLD],['far','Not visited yet','#d9c89a'],
  ['ore','Ore deposit','#ff8f5a'],['air','Air plant','#5ff5e6'],['sub','Your subs','#6ff5e2']];
function keys(){
  const ul=side.lastChild;
  for(const[k,n,c]of KEYS){
    const li=document.createElement('li'),q=sheet(40),g=q.getContext('2d');
    if(k=='you')you(g,20,20,15,0);
    else shape(g,k,20,20,{air:6,sub:9,far:13}[k]||11,c);
    li.append(q,n);
    ul.append(li)
  }
}
let sideT=0;
function tell(p){
  const[b,t,s]=side.children,q=next();
  const n=WILDS.seen().size/(PI*(EDGE/CELL)**2)*100,found=PLACES.sites.filter(b=>b.seen).length;
  if(q){
    const dx=q.x-p.x,dz=q.z-p.z,a=Math.round(Math.atan2(dx,-dz)/PI*4+8)%8;
    b.textContent=q.n;
    t.textContent=`${Math.round(Math.hypot(dx,dz)/10)*10} m to the ${DIR[a]}. Follow the purple mark.`
  }else{
    const goal=G.story&&storyGoal();
    b.textContent='What next';
    t.textContent=goal&&goal[0]||'Go wherever you like. The map fills in as you explore.'
  }
  s.textContent=`Explored: ${n<1?'less than 1':Math.min(100,Math.floor(n))}% of the sea. Places found: ${found}`
}

/* ---- opening, closing, zooming ---- */
function zoom(v){
  want=clamp(v,NEAR,MR);
  el.children[1].textContent=want>NEAR*2?'Around me':'Whole sea'
}
function toggle(v){
  const was=WILDS.open;
  WILDS.open=v??!was;
  SOUND.play('map');
  el.hidden=!WILDS.open;
  if(WILDS.open&&document.pointerLockElement)document.exitPointerLock();
  if(WILDS.open&&!was){
    sideT=0;
    lift();
    fade=old&&wiped>oldN?1.5:0
  }
  if(was&&!WILDS.open)remember()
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
  $('wmapX').onclick=()=>WILDS.toggle(false);
  $('wmapZ').onclick=()=>zoom(want>NEAR*2?NEAR:MR);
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
  if((sideT-=dt)<=0){sideT=.5;tell(p)}
  draw(p,yaw)
}
return Object.assign(api,{install,step,marks,next,fog,repaint})
})();
