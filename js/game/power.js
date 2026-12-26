/* ---------- Power: what makes it, what uses it, and which things share it ----------
   Everything you build passes power on to whatever is within RANGE of it, so the grid grows with the base.
   Cables appear by themselves, and monorail tracks carry power any distance. Things that share are a "grid" (q.pg).
   Things joined without a track are a "base" (q.hb): Base 1, Base 2, in the order you built them. A grid with too little goes dark, never breaks:
   rooms stay dry and give half a tank of air, trains wait at the platform, plants grow slowly.
   Only survival uses power. Rooms from saves made before power existed bring their own supply (q.old). */
const POWER=(()=>{
const RANGE=REACH,HOUR=420/24,STORE=70*HOUR; // one power is 1 kW. HOUR: seconds in an hour of the game's day (main.js, light). STORE: one battery, 70 kWh
const kwh=v=>Math.round(v/HOUR);
const USE={hall:1,turn:1,roomS:2,roomM:3,roomL:5,bedgrow:1,filter:2,farmdome:2,oxygen:2,kitchen:1,kstove:1,desk:1,tank:1,tv:1,station:6,dock:4,mine:2};
const ABOUT={
  station:'Link two stations and trains run between them. Tracks carry power too.',
  dock:'Build submarines here and park them.',
  turbine:'Turns in the current, day and night.',
  solar:'Floats in the sun. Makes nothing at night, so pair it with a battery.',
  mine:'Digs this deposit by itself, straight into your stores.'
};
const NIGHT=190; // seconds without enough sun for a solar raft
let grids=[],bases=[],sig='',feetWas=null,wait=0,cables=null,told=null;

/* ---- how much ---- */
const flow=(x,z)=>ss(.32,.68,fbm(x*.021+50,z*.021+9));   // 0 calm water, 1 strong current
const makes=(t,x,z,d=day)=>t=='turbine'?Math.round(8+8*flow(x,z)):t=='solar'?Math.round(14*d):0;
const isGen=t=>t=='turbine'||t=='solar';
const uses=t=>USE[t]||0;
const on=o=>!G.story||!o.pg||o.pg.on||!!o.out&&!uses(o.t)&&o.t!='battery';

/* ---- who shares with whom ---- */
function nodes(){
  const N=[],of=new Map;
  for(const m of base.m){
    if(of.has(m))continue;
    const n={pts:[],own:[],low:m.y0-.5,cell:1},Q=[m];
    of.set(m,n);
    while(Q.length){
      const q=Q.pop();
      n.own.push(q);
      for(const[i,k]of cellsOf(q)){
        n.pts.push([i*CE,k*CE]);
        for(const[a,b,l]of[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]]){
          const o=at3(i+a,k+b,q.l+l,q.y0);
          if(o&&!of.has(o)){of.set(o,n);Q.push(o)}
        }
      }
    }
    N.push(n)
  }
  for(const q of base.it){
    const c=!q.out&&cellAt(q.x,q.y+.5,q.z),n=c&&of.get(c.m);
    q.pg=null;
    if(n)n.own.push(q);else N.push({pts:[[q.x,q.z]],own:[q],q:q.out&&q})
  }
  for(const f of base.f)N.push({pts:[[f.i*CE,f.k*CE]],own:[],low:f.y0-1,cell:1});
  for(const b of city.b)if(uses(b.t)||isGen(b.t))N.push({pts:[[b.x,b.z]],own:[b],b});
  return N
}
function wire(){
  const N=nodes(),E=[],lines=[],
    sets=()=>{const up=N.map((_,i)=>i),find=i=>up[i]==i?i:up[i]=find(up[i]);return[find,(i,j)=>{i=find(i);j=find(j);if(i==j)return false;up[i]=j;return true}]},
    [find,join]=sets(),[findB,joinB]=sets();
  for(const l of city.l){
    const a=N.findIndex(n=>n.b==l.a),b=N.findIndex(n=>n.b==l.b);
    if(a>=0&&b>=0)join(a,b)
  }
  for(let i=0;i<N.length;i++)for(let j=0;j<i;j++){
    let d=1e9,e=null;
    for(const p of N[i].pts)for(const q of N[j].pts){const v=Math.hypot(p[0]-q[0],p[1]-q[1]);if(v<d){d=v;e=[p,q]}}
    if(d<=RANGE)E.push([d,i,j,e])
  }
  E.sort((a,b)=>a[0]-b[0]);
  for(const[d,i,j,e]of E){
    joinB(i,j);
    if(join(i,j)&&!(N[i].cell&&N[j].cell&&d<CE*1.5))lines.push([e,N[i],N[j]]) // pieces that touch need no cable
  }
  const by=new Map,local=new Map;
  N.forEach((n,i)=>{
    const r=find(i);
    if(!by.has(r))by.set(r,{gen:[],bat:[],own:[],use:0,old:0,rooms:0,make:0,on:true});
    const g=by.get(r),l=findB(i);
    if(!local.has(l))local.set(l,{own:[],pts:[],rooms:0,use:0,g});
    const h=local.get(l);
    h.pts.push(...n.pts);
    for(const q of n.own){
      if(q.pg)g.on=g.on&&q.pg.on; // keep the lights as they were while the wiring changes
      q.pg=g;
      q.hb=h;
      h.own.push(q);
      h.use+=uses(q.t);
      if(PIECES[q.t])h.rooms++;
      g.own.push(q);
      g.use+=uses(q.t);
      g.old+=q.old||0;
      if(PIECES[q.t])g.rooms++;
      if(isGen(q.t))g.gen.push(q);
      if(q.t=='battery')g.bat.push(q)
    }
  });
  grids=[...by.values()].filter(g=>g.own.length);
  bases=[...local.values()].filter(h=>h.own.length);
  let c=0;
  for(const m of base.m)if(!m.hb.name)m.hb.name=`Base ${++c}`;
  bases.sort((a,b)=>(a.name||'z').localeCompare(b.name||'z',undefined,{numeric:true}));
  draw(lines)
}
// where cables plug in: [how far out, how high] all the way round, or a list of places [x, y, z] on the building
const PORT={turbine:[2,1.95],solar:[2.2,.45],station:[2.35,1.1],
  dock:[[-6.4,1.4,5.6],[6.4,1.4,5.6],[-6.4,1.4,-.5],[6.4,1.4,-.5],[-5,1.4,-6],[5,1.4,-6]],
  mine:[[1.6,.42,1.6],[-1.6,.42,1.6],[1.6,.42,-1.6],[-1.6,.42,-1.6]]};
// the plug on n that faces the point `to`: i inside the building, o outside it, g where the cable meets the sand
function socket(n,to){
  const o=n.b||n.q,t=o&&(PORT[o.t]||[1,.4]);
  if(!o)return null;
  let x=o.x,z=o.z,far=t[0],y=t[1],co=Math.cos(o.r||0),si=Math.sin(o.r||0);
  if(Array.isArray(far)){
    const at=t.map(([a,h,b])=>[o.x+a*co+b*si,h,o.z-a*si+b*co]),D=v=>Math.hypot(v[0]-to[0],v[2]-to[1]);
    at.sort((a,b)=>D(a)-D(b));
    [x,y,z]=at[0];
    far=.3
  }
  let dx=to[0]-x,dz=to[1]-z;
  const l=Math.hypot(dx,dz)||1;
  dx/=l;
  dz/=l;
  if(n.q){
    // the edge of the item's own box
    const d=ITEMS[o.t],a=Math.abs(dx*co-dz*si),b=Math.abs(dx*si+dz*co);
    far=Math.min(d.w/2/Math.max(a,1e-3),d.d/2/Math.max(b,1e-3))
  }
  y+=o.y;
  const p=(r,h)=>[x+dx*r,h,z+dz*r];
  return{i:p(far-.25,y),p:p(far-.1,y),o:p(far+.2,y),g:[x+dx*(far+1.1),z+dz*(far+1.1)]}
}
function draw(lines){
  if(cables){scene.remove(cables);cables.geometry.dispose();cables=null}
  if(!lines.length)return;
  const k=new Kit;
  for(const[[a,b],A,B]of lines){
    const d=Math.hypot(b[0]-a[0],b[1]-a[1]);
    if(d<2)continue;
    const pa=socket(A,b),pb=socket(B,a),s=pa?pa.g:a,e=pb?pb.g:b,L=Math.hypot(e[0]-s[0],e[1]-s[1]),P=[];
    const n=Math.max(2,Math.round(L/1.5)),dx=(b[0]-a[0])/d,dz=(b[1]-a[1])/d,bend=Math.min(1.2,L*.12)*Math.sin(a[0]+b[1]);
    // side by side: straight from plug to plug
    const close=(e[0]-s[0])*dx+(e[1]-s[1])*dz<.5;
    if(close){const x=(s[0]+e[0])/2,z=(s[1]+e[1])/2;P.push([x,H(x,z)+.12,z])}
    else for(let i=0;i<=n;i++){
      const w=Math.sin(i/n*PI)*bend,x=mix(s[0],e[0],i/n)-dz*w,z=mix(s[1],e[1],i/n)+dx*w;
      P.push([x,H(x,z)+.12,z])
    }
    // up off the sand and into a plug on each building
    if(pa)P.unshift(pa.p,pa.o);
    if(pb)P.push(pb.o,pb.p);
    for(const t of[pa,pb])if(t){
      k.st(t.i,t.o,.2,GRY,16);
      k.st(t.o,t.o.map((v,i)=>v+(t.o[i]-t.i[i])*.35),.15,YEL,16)
    }
    if(A.low!=null)P.unshift([P[0][0],A.low,P[0][2]]);
    if(B.low!=null)P.push([P[P.length-1][0],B.low,P[P.length-1][2]]);
    k.pipe(P,.1,DRKC);
    k.pipe(P.map(([x,y,z])=>[x-dz*.17,y-.03,z+dx*.17]),.045,YEL);
    P.forEach(([x,y,z],i)=>{if(i%3==1&&y<H(x,z)+.5)k.bx(.6,.12,.2,x,H(x,z)+.08,z,GRY,0,Math.atan2(dx,dz))})
  }
  cables=new T.Mesh(k.geo(),mHull);
  cables.receiveShadow=true;
  scene.add(cables)
}

/* ---- lights on, lights off ---- */
const mDark=wet(std({color:0x9aa6ad})),lit=mDark.onBeforeCompile,mLineOff=new T.MeshBasicMaterial({color:0x24464a});
mDark.onBeforeCompile=s=>{lit(s);s.uniforms.uGlow={value:.03};s.uniforms.uCab={value:.1};s.uniforms.uRoom={value:0}};
function dress(g,v){
  if((g.userData.lit??true)==v)return;
  g.userData.lit=v;
  g.traverse(o=>{
    if(o.isPoints)o.visible=v;
    else if(o.material==(v?mDark:mHull))o.material=v?mHull:mDark;
    else if(o.material==(v?mLineOff:mLine))o.material=v?mLine:mLineOff
  })
}

/* ---- every frame ---- */
function flowOf(g,dt){
  g.make=g.old+g.gen.reduce((a,b)=>a+makes(b.t,b.x,b.z),0);
  const cap=g.bat.length*STORE,had=g.bat.reduce((a,q)=>a+(q.age||0),0);
  let have=clamp(had+(g.make-(g.on?g.use:0))*dt,0,cap);
  g.on=g.make>0&&g.make>=g.use||(g.on?have>0:have>cap*.15);
  g.full=cap?have/cap:null;
  for(const q of g.bat)q.age=have/g.bat.length;          // a battery keeps its charge in the save slot plants use for age
}
function step(dt,t){
  for(const b of city.b)if(b.t=='solar')float(b.g,b.x,b.y,b.z,t);
  if(hold&&hold.t=='solar')float(hold.g,hold.g.position.x,hold.g.position.y,hold.g.position.z,t);
  if(!G.story){if(cables)draw([]);grids=[];bases=[];sig='';panel.hidden=true;edge.visible=false;return}
  mDark.envMapIntensity=mHull.envMapIntensity*.45;
  if((wait-=dt)<0){
    wait=.4;
    const s=city.b.map(b=>b.id).join()+'|'+city.l.map(l=>l.a.id+'-'+l.b.id).join();
    if(s!=sig||feetL!=feetWas){sig=s;feetWas=feetL;wire();for(const g of grids)flowOf(g,0)}
    show()
  }
  reach(dt);
  for(const g of grids){flowOf(g,dt);for(const q of g.own)if(q.g)dress(q.g,on(q))}
  for(const l of city.l)dress(l.g,on(l.a))
}
function float(g,x,y,z,t){
  const[[c],[r]]=g.userData.an,h=SURFACE.level(x,z,t);
  r.position.y=h-y-.05;
  r.rotation.set(Math.sin(t*.9+x)*.045,0,Math.sin(t*.7+z)*.045);
  c.scale.y=Math.max(.1,h-y-.4-c.position.y);
  const p=cam.position,d=Math.hypot(p.x-x,p.y-h,p.z-z);
  r.traverse(o=>{if(o.userData.fine)o.visible=d<45});
  if(D.on&&!ride&&!D.dry&&!D.sub&&Math.abs(D.p.y-h)<1.3){  // you can't swim through the raft
    const dx=D.p.x-x,dz=D.p.z-z,l=Math.hypot(dx,dz)||.01;
    if(l<3.2){D.p.x=x+dx/l*3.2;D.p.z=z+dz/l*3.2}
  }
}

/* ---- adding something: what it joins, and what that leaves ---- */
const aimed=()=>hold?{t:hold.t,x:hold.x,z:hold.z,from:hold.from}
  :bp&&bp.g.visible&&!WALLS[bp.t]&&!ITEMS[bp.t]?.wall?{t:bp.t,from:bp.from,...(PIECES[bp.t]?{x:bp.i*CE,z:bp.k*CE}:{x:bp.x,z:bp.z})}:null;
function plan(a=aimed()){
  if(!G.story||!a||a.x==null)return null;
  const near=bases.map(h=>[h,Math.min(...h.pts.map(p=>Math.hypot(p[0]-a.x,p[1]-a.z)))]).filter(q=>q[1]<=RANGE).sort((p,q)=>p[1]-q[1]).map(q=>q[0]),
    named=near.filter(h=>h.name),g=[...new Set(near.map(h=>h.g))],sum=k=>g.reduce((n,q)=>n+q[k],0),add=a.from?0:1;
  return{a,near,h:named[0]||near[0]||null,named,
    use:sum('use')+add*uses(a.t),make:sum('make')+add*makes(a.t,a.x,a.z),had:sum('make'),
    moreUse:add*uses(a.t),moreAir:add*SUPPORT.airUse(a.t),moreMake:add*SUPPORT.airMake(a.t)}
}
function planText(t){
  const p=plan();
  if(!p||p.a.t!=t||p.a.from)return uses(t)?` Uses ${uses(t)} kW.`:t=='battery'?' Stores 70 kWh of spare power for the night.':'';
  const n=p.h&&(p.h.name||'This grid'),both=p.named.length>1?` Joins ${p.named[0].name} and ${p.named[1].name}.`:'';
  if(isGen(t))return(n?` ${n} goes from ${p.had} to ${p.make} kW.`:base.m.length?' Too far from your base to join it.':' Everything you build near it grows its reach.')+both;
  if(t=='battery')return(n?` Joins ${n} and stores 70 kWh of spare power for the night.`:' Too far from your base to join it.')+both;
  if(!uses(t))return both;
  if(!p.near.length)return base.m.length?` Uses ${uses(t)} kW. Too far from your base to join it.`:` Uses ${uses(t)} kW.`;
  return(p.use>p.make?` ${n} will need ${p.use-p.make} kW more.`:` ${n} will use ${p.use} of ${p.make} kW.`)+both
}

/* ---- the glowing line on the sand: how far power reaches, growing as you aim something new ---- */
const edge=new T.Mesh(new T.BufferGeometry,new T.MeshBasicMaterial({color:0x3df0dc,transparent:true,opacity:.9,depthWrite:false,fog:false,side:T.DoubleSide}));
edge.visible=false;
edge.frustumCulled=false;
scene.add(edge);
let edgeT=0,edgeKey='',aimText='';
function reach(dt){
  const v=!D.dry&&!ride&&(!!hold||!!bp&&!WALLS[bp.t]||!!sel&&!!sel.hb);
  edge.visible=v;
  if((edgeT-=dt)>0)return;
  edgeT=.12;
  aimText=bp?planText(bp.t):'';
  if(!v)return;
  const a=aimed(),j=(a?Math.round(a.x)+','+Math.round(a.z):'')+'|'+bases.map(h=>h.pts.length+':'+h.pts[0]).join();
  if(j==edgeKey)return;
  edgeKey=j;
  const C=bases.flatMap(h=>h.pts),P=[];
  if(a&&a.x!=null)C.push([a.x,a.z]);
  C.forEach(([x,z],i)=>{
    if(Math.hypot(x-cam.position.x,z-cam.position.z)>RANGE*4)return;
    for(let n=0;n<150;n++){
      const q=n/150*PI*2,X=x+Math.sin(q)*RANGE,Z=z+Math.cos(q)*RANGE;
      if(!C.some((c,k)=>k!=i&&(c[0]!=x||c[1]!=z||k<i)&&Math.hypot(c[0]-X,c[1]-Z)<RANGE-.01)){
        // one dash, bent to the sand
        const v=(s,r)=>{const u=q+s*.013,a=x+Math.sin(u)*r,b=z+Math.cos(u)*r;return[a,H(a,b)+.5,b]},A=v(-1,RANGE-.25),B=v(1,RANGE-.25),E=v(1,RANGE+.25),F=v(-1,RANGE+.25);
        P.push(...A,...B,...E,...A,...E,...F)
      }
    }
  });
  edge.geometry.dispose();
  edge.geometry=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(P,3))
}

/* ---- the base's part of the top bar: the base you are at, or else the nearest one ---- */
const panel=document.createElement('div'),PE={};
panel.id='pwr';
panel.hidden=true;
panel.innerHTML='<h3><span></span><small></small></h3>'+[['p','Power'],['b','Battery'],['o','Oxygen']].map(([c,n])=>
  `<section class="${c}"><b>${n}</b><span></span><i><u></u><s></s></i><small></small></section>`).join('');
for(const c of['p','b','o']){const s=panel.querySelector('.'+c);PE[c]={s,v:s.querySelector('span'),u:s.querySelector('u'),x:s.querySelector('s'),t:s.querySelector('small')}}
const PH=panel.querySelector('h3 span'),PL=panel.querySelector('h3 small'),PT=document.createElement('p');
$('pack').append(panel);
$('under').prepend(PT);
const txt=(e,s)=>{if(e.textContent!=s)e.textContent=s};
// used and more are what is there and what the piece in your hand would add
function cell(e,v,used,more,top,bad,note){
  txt(e.v,v);
  e.u.style.width=clamp(used/top,0,1)*100+'%';
  e.x.style.width=clamp(more/top,0,1-used/top)*100+'%';
  txt(e.t,note);
  e.s.className=e.s.className[0]+(bad?' low':'')
}
const rooms=n=>n?`Room for ${n} more`:'Just enough';
function here(){
  const p=D.p,c=D.dry&&cellAt(p.x,p.y-.6,p.z);
  if(c)return c.m.hb;
  let d=18,b=null;
  for(const h of bases)for(const q of h.pts){const v=Math.hypot(q[0]-p.x,q[1]-p.z);if(v<d){d=v;b=h}}
  return b
}
// what will go wrong tonight, if anything
function tonight(g){
  if(!g.gen.some(b=>b.t=='solar'))return'';
  const lack=g.use-g.old-g.gen.reduce((a,b)=>a+(b.t=='solar'?0:makes(b.t,b.x,b.z)),0),miss=lack*NIGHT-g.bat.length*STORE;
  if(lack<=0||miss<=0)return'';
  const n=Math.ceil(miss/STORE);
  return`Tonight you'll be ${lack} kW short. ${n==1?'One more battery':n+' more batteries'} would cover it.`
}
function nearest(){
  let d=1e9,b=null;
  for(const h of bases)if(h.name)for(const q of h.pts){const v=Math.hypot(q[0]-D.p.x,q[1]-D.p.z);if(v<d){d=v;b=h}}
  return b
}
function show(){
  const on1=D.on&&!D.in&&!D.sub&&!ride,pl=on1&&(bp||hold)?plan():null,at=on1?pl&&pl.h||here():null,h=at||(D.on&&!D.sub&&!ride?nearest():null);
  panel.hidden=!h;
  if(!h){told=null;txt(PT,'');return}
  const g=h.g,a=SUPPORT.air(h),mine=pl&&pl.h==h,make=mine?pl.make:g.make,more=mine?pl.use-g.use:0,use=g.use+more;
  panel.className=g.on?'':'off';
  txt(PH,h.name||'Outpost');
  txt(PL,g.on?SUPPORT.status(h):'No power');
  cell(PE.p,make?`${use}/${make} kW`:`Needs ${use} kW`,g.use,more,Math.max(use,make,1),use>make,
    !make?'Add a turbine or solar raft':use>make?`Needs ${use-make} kW more`:`${make-use} kW to spare`);
  PE.b.s.hidden=g.full==null;
  if(g.full!=null){
    const d=g.make-g.use,cap=g.bat.length*STORE,left=g.full*cap;
    cell(PE.b,Math.round(g.full*100)+'%',g.full,0,1,g.full<.15&&d<0,
      `${kwh(left)}/${kwh(cap)} kWh`+(d<0&&g.on?`, ${Math.max(1,Math.round(left/-d/HOUR))} h left`:g.full<.995&&(d>0||!g.on&&g.make)?', filling':''))
  }
  PE.o.s.hidden=!h.rooms;
  if(h.rooms){
    // how much of what the rooms need is being made
    const need=a.use+(mine?pl.moreAir:0),gives=a.make+(mine?pl.moreMake*(g.on||make>=use):0),k=a.free||!need?1:Math.min(1,gives/need);
    cell(PE.o,Math.round(k*100)+'%',k,0,1,k<1,
      a.free?'Full tank in every room':!g.on&&h.own.some(q=>q.t=='oxygen')?'Off without power':k<1?'Add a generator':rooms(gives-need))
  }
  // trouble elsewhere, and trouble tonight
  const dark=bases.filter(q=>q!=h&&q.rooms&&!q.g.on).map(q=>q.name+' has no power.');
  txt(PT,[at?tonight(g):'',...dark.slice(0,2)].filter(Boolean).join('\n'));
  if(!at){told=null;return}
  if(!g.on&&told!=g&&!bp&&!hold){
    if(!told)say(g.gen.length?'The power is out here. Add a turbine, a solar raft or a battery.':'No power here yet. Build a turbine or a solar raft nearby.');
    told=g
  }
  if(g.on)told=null
}
const note=t=>!G.story?'':planText(t);
function holdText(h){
  if(h.t=='turbine'){const c=flow(h.x,h.z);return`${c>.7?'Strong':c>.3?'Good':'Gentle'} current here. Makes ${makes(h.t,h.x,h.z)} kW.`+planText(h.t)}
  if(h.t=='solar')return`Makes up to ${makes(h.t,0,0,1)} kW by day.`+planText(h.t);
  if(h.t=='station')return ABOUT.station+MONO.holdText(h)+note(h.t);
  return(ABOUT[h.t]||TYPES[h.t].txt)+note(h.t)
}
function cardText(b){
  if(!ABOUT[b.t])return'';
  if(b.t=='mine')return MINES.text(b);
  if(isGen(b.t))return`${ABOUT[b.t]} Making ${makes(b.t,b.x,b.z)} kW now.`;
  return on(b)?`${ABOUT[b.t]} Uses ${uses(b.t)} kW.`:`No power, so it's switched off. It needs ${uses(b.t)} kW from a turbine or solar raft nearby.`
}
const itemText=q=>q.t=='battery'?`${Math.round((q.age||0)/STORE*100)}% full, ${kwh(q.age||0)} of ${kwh(STORE)} kWh. Fills from spare power and keeps the lights on at night.`:'';
const roomNear=p=>{let d=1e9,r=null;for(const m of base.m){const v=Math.hypot(m.i*CE-p.x,m.k*CE-p.z);if(v<d){d=v;r=m}}return r};
const gridAt=p=>{const c=cellAt(p.x,p.y-.6,p.z),m=c?c.m:roomNear(p);return m?m.pg:null};
const baseAt=p=>{const c=cellAt(p.x,p.y-.6,p.z),m=c?c.m:roomNear(p);return m?m.hb:null};
const roomOn=p=>{const c=cellAt(p.x,p.y-.6,p.z),m=c?c.m:roomNear(p);return!m||on(m)};

/* ---- the next thing to aim for, shown above the build list ---- */
function goal(cost){
  const has=t=>city.b.filter(b=>b.t==t).length;
  if(!base.m.length)return cost('roomS');
  if(!has('turbine')&&!has('solar')&&!base.m.some(m=>m.old))return cost('turbine');
  if(grids.some(g=>g.rooms&&!g.on))return['A base has no power. Add a turbine, solar raft or battery nearby.',50];
  if(!base.it.some(q=>ITEMS[q.t].grow))return cost('farmdome');
  if(!has('dock'))return cost('dock');
  if(!has('station'))return cost('station');
  if(has('station')<2)return['Build a second Monorail station somewhere far off. A track joins them',50];
  if(!MONO.rode)return[coarse?'Go to a monorail station and tap the button to ride':'Go to a monorail station and press E to ride',90];
  return['Explore, or build whatever you like',100]
}

/* ---- saves ---- */
const dumpP=()=>({v:1,m:base.m.map(q=>q.old||0),i:base.it.map(q=>q.old||0),b:city.b.map(q=>q.old||0)});
function loadP(s,B){
  sig='';feetWas=null;wait=0;grids=[];bases=[];told=null;edgeKey='';
  if(!G.story)return;
  const set=(L,a)=>L.forEach((q,i)=>{if(q)q.old=s?a&&a[i]||0:uses(q.t)});
  set(base.m,s&&s.m);
  set(base.it,s&&s.i);
  set(B,s&&s.b)
}
document.body.classList.toggle('solo',SOLO);
return{step,on,uses,makes,isGen,flow,note,holdText,cardText,itemText,roomOn,gridAt,baseAt,goal,plan,get aimText(){return aimText},get bases(){return bases},dump:dumpP,load:loadP,RANGE,get grids(){return grids},wire}
})();
