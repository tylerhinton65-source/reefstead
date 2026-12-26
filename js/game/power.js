/* ---------- Power: what makes it, what uses it, and which things share it ----------
   Anything within RANGE of something else shares power through a seafloor cable, and monorail tracks carry
   power any distance. Each group that shares is a "grid". A grid with too little goes dark, never breaks:
   rooms stay dry and give half a tank of air, trains wait at the platform, plants grow slowly.
   Only survival uses power. Rooms from saves made before power existed bring their own supply (q.old). */
const POWER=(()=>{
const RANGE=REACH,STORE=1200; // STORE: power times seconds in one battery, about one night for a small base
const USE={hall:1,roomS:2,roomM:3,roomL:5,bedgrow:1,filter:2,farmdome:2,oxygen:2,kitchen:1,desk:1,tank:1,station:6,dock:4,mine:2,seamdrill:4};
const ABOUT={
  station:'Link two stations and trains run between them. Tracks carry power too.',
  dock:'Build submarines here and park them.',
  turbine:'Turns in the current, day and night.',
  solar:'Floats in the sun. Makes nothing at night, so pair it with a battery.',
  mine:'Digs this ore by itself. Swim by to collect it.',
  seamdrill:'Digs far more than a mine, and starstone too. It needs a station inside the white ring to take the ore home.',
  starcore:'Starstone, humming quietly. Steady power, day and night.'
};
let grids=[],sig='',feetWas=null,wait=0,cables=null,told=null,day0=1;

/* ---- how much ---- */
const flow=(x,z)=>ss(.32,.68,fbm(x*.021+50,z*.021+9));   // 0 calm water, 1 strong current
const makes=(t,x,z,d=day)=>t=='turbine'?Math.round(8+8*flow(x,z)):t=='solar'?Math.round(14*d):t=='starcore'?40:0;
const isGen=t=>t=='turbine'||t=='solar'||t=='starcore';
const uses=t=>USE[t]||0;
const on=o=>!G.story||!o.pg||o.pg.on;

/* ---- who shares with whom ---- */
function nodes(){
  const N=[],of=new Map;
  for(const m of base.m){
    if(of.has(m))continue;
    const n={pts:[],own:[],low:m.y0-.5},Q=[m];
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
    if(n)n.own.push(q);else if(uses(q.t)||q.t=='battery')N.push({pts:[[q.x,q.z]],own:[q]})
  }
  for(const b of city.b)if(uses(b.t)||isGen(b.t))N.push({pts:[[b.x,b.z]],own:[b],r:TYPES[b.t].r*.55,b});
  return N
}
function wire(){
  const N=nodes(),up=N.map((_,i)=>i),find=i=>up[i]==i?i:up[i]=find(up[i]),E=[],lines=[];
  for(const l of city.l){
    const a=N.findIndex(n=>n.b==l.a),b=N.findIndex(n=>n.b==l.b);
    if(a>=0&&b>=0)up[find(a)]=find(b)
  }
  for(let i=0;i<N.length;i++)for(let j=0;j<i;j++){
    let d=1e9,e=null;
    for(const p of N[i].pts)for(const q of N[j].pts){const v=Math.hypot(p[0]-q[0],p[1]-q[1]);if(v<d){d=v;e=[p,q]}}
    if(d<=RANGE)E.push([d,i,j,e])
  }
  E.sort((a,b)=>a[0]-b[0]);
  for(const[,i,j,e]of E)if(find(i)!=find(j)){up[find(i)]=find(j);lines.push([e,N[i],N[j]])}
  const by=new Map;
  N.forEach((n,i)=>{
    const r=find(i);
    if(!by.has(r))by.set(r,{gen:[],bat:[],own:[],use:0,old:0,rooms:0,make:0,on:true});
    const g=by.get(r);
    for(const q of n.own){
      if(q.pg)g.on=g.on&&q.pg.on; // keep the lights as they were while the wiring changes
      q.pg=g;
      g.own.push(q);
      g.use+=uses(q.t);
      g.old+=q.old||0;
      if(PIECES[q.t])g.rooms++;
      if(isGen(q.t))g.gen.push(q);
      if(q.t=='battery')g.bat.push(q)
    }
  });
  grids=[...by.values()];
  draw(lines)
}
function draw(lines){
  if(cables){scene.remove(cables);cables.geometry.dispose();cables=null}
  if(!lines.length)return;
  const k=new Kit;
  for(const[[a,b],A,B]of lines){
    const d=Math.hypot(b[0]-a[0],b[1]-a[1]);
    if(d<1)continue;
    const dx=(b[0]-a[0])/d,dz=(b[1]-a[1])/d,s=A.r||0,e=d-(B.r||0),n=Math.max(2,Math.round((e-s)/2)),P=[];
    if(e<=s)continue;
    for(let i=0;i<=n;i++){
      const u=mix(s,e,i/n),w=Math.sin(i/n*PI)*Math.sin(a[0]+b[1])*1.2,x=a[0]+dx*u-dz*w,z=a[1]+dz*u+dx*w;
      P.push([x,H(x,z)+.12,z])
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
mDark.onBeforeCompile=s=>{lit(s);s.uniforms.uGlow={value:.03};s.uniforms.uCab={value:.1}};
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
  if(!G.story){if(cables)draw([]);grids=[];sig='';pill.hidden=true;return}
  mDark.envMapIntensity=mHull.envMapIntensity*.45;
  if((wait-=dt)<0){
    wait=.4;
    const s=city.b.map(b=>b.id).join()+'|'+city.l.map(l=>l.a.id+'-'+l.b.id).join();
    if(s!=sig||feetL!=feetWas){sig=s;feetWas=feetL;wire();for(const g of grids)flowOf(g,0)}
    show()
  }
  for(const g of grids){flowOf(g,dt);for(const q of g.own)if(q.g)dress(q.g,g.on)}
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

/* ---- what the player reads ---- */
const pill=document.createElement('div');
pill.id='pwr';
pill.hidden=true;
const line=document.createElement('div'),life=document.createElement('div');
life.id='lifeS';
pill.append(line,life);
$('dive').append(pill);
function here(){
  const p=D.p,c=D.dry&&cellAt(p.x,p.y-.6,p.z);
  if(c)return c.m.pg;
  let d=18,g=null;
  for(const q of grids)for(const o of q.own){
    const m=PIECES[o.t],x=m?o.i*CE:o.x,z=m?o.k*CE:o.z,v=Math.hypot(x-p.x,z-p.z);
    if(v<d){d=v;g=q}
  }
  return g
}
function show(){
  const g=D.on&&!D.in&&!D.sub&&!ride?here():null;
  pill.hidden=!g;
  if(!g){told=null;return}
  const s=(g.on?`Power: using ${g.use} of ${g.make}`:g.make?`No power: needs ${g.use}, has ${g.make}`:`No power: needs ${g.use}`)+(g.full==null?'':`, battery ${Math.round(g.full*100)}%`);
  if(line.textContent!=s)line.textContent=s;
  const l=SUPPORT.status(g);
  if(life.textContent!=l)life.textContent=l;
  pill.className=g.on?'':'off';
  if(!g.on&&told!=g&&!bp&&!hold){
    if(!told)say(g.gen.length?'The power is out here. Add a turbine, a solar raft or a battery.':'No power here yet. Build a turbine or a solar raft nearby.');
    told=g
  }
  if(g.on)told=null
}
const note=t=>!G.story?'':uses(t)?` Uses ${uses(t)} power.`:t=='battery'?' Stores spare power for the night.':'';
function holdText(h){
  if(h.t=='turbine'){const c=flow(h.x,h.z);return`${c>.7?'Strong':c>.3?'Good':'Gentle'} current here. Makes ${makes(h.t,h.x,h.z)} power for everything inside the white ring.`}
  if(h.t=='starcore')return'Makes 40 power, day and night, for everything inside the white ring.';
  if(h.t=='solar')return`Makes ${makes(h.t,0,0,1)} power by day for everything inside the white ring.`;
  return(ABOUT[h.t]||TYPES[h.t].txt)+note(h.t)
}
function cardText(b){
  if(!ABOUT[b.t])return'';
  if(b.t=='mine')return MINES.text(b);
  if(b.t=='seamdrill')return SEAMS.text(b);
  if(isGen(b.t))return`${ABOUT[b.t]} Making ${makes(b.t,b.x,b.z)} power now.`;
  return on(b)?ABOUT[b.t]+note(b.t):`No power, so it's switched off. It needs ${uses(b.t)} power from a turbine or solar raft nearby.`
}
const itemText=q=>q.t=='battery'?`${Math.round((q.age||0)/STORE*100)}% full. Fills from spare power and keeps the lights on at night.`:'';
const roomNear=p=>{let d=1e9,r=null;for(const m of base.m){const v=Math.hypot(m.i*CE-p.x,m.k*CE-p.z);if(v<d){d=v;r=m}}return r};
const gridAt=p=>{const c=cellAt(p.x,p.y-.6,p.z),m=c?c.m:roomNear(p);return m?m.pg:null};
const roomOn=p=>{const c=cellAt(p.x,p.y-.6,p.z),m=c?c.m:roomNear(p);return!m||on(m)};

/* ---- the next thing to aim for, shown above the build list ---- */
function goal(cost){
  const has=t=>city.b.filter(b=>b.t==t).length;
  if(!base.m.length)return cost('roomS');
  if(!has('turbine')&&!has('solar')&&!base.m.some(m=>m.old))return cost('turbine');
  if(grids.some(g=>g.rooms&&!g.on))return['A base has no power. Add a turbine, solar raft or battery nearby.',50];
  if(!base.it.some(q=>ITEMS[q.t].grow))return cost('farmdome');
  if(!has('dock'))return cost('dock');
  return SEAMS.goal(cost)||['Explore, or build whatever you like',100]
}

/* ---- saves ---- */
const dumpP=()=>({v:1,m:base.m.map(q=>q.old||0),i:base.it.map(q=>q.old||0),b:city.b.map(q=>q.old||0)});
function loadP(s,B){
  sig='';feetWas=null;wait=0;grids=[];told=null;
  if(!G.story)return;
  const set=(L,a)=>L.forEach((q,i)=>{if(q)q.old=s?a&&a[i]||0:uses(q.t)});
  set(base.m,s&&s.m);
  set(base.it,s&&s.i);
  set(B,s&&s.b)
}
document.body.classList.toggle('solo',SOLO);
return{step,on,uses,makes,isGen,flow,note,holdText,cardText,itemText,roomOn,gridAt,goal,dump:dumpP,load:loadP,RANGE,get grids(){return grids},wire}
})();
