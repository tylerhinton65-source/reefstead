/* ---------- The night check ----------
   Tyler, Dec 29 2026: "Lets start thinking about some testing you can do overnight". Nothing we test has a real graphics card, so the
   game checks itself on a computer that has one, while its owner sleeps. F10, then Enter.
   It goes to the finished city and its rooms, the lava city, every landmark, the far places and the shots for the clips, by day and at
   night, on High, then Medium, then Low. In each place it turns round twice. It writes down how smooth that was, every freeze and every
   error, takes a picture, and looks for surfaces that flicker.
   - It never touches a save: SHOTS.stage() stops all saving, and the main menu puts its own scene back at the end.
   - Each place is written down as soon as it is done (a small database in the browser). If the game or the graphics stop halfway, the
     game opens again and goes on with the next place. Only within ten minutes, so it never starts by itself while you want to play.
   - At the end, or on Escape, all of it goes into one page: "Oceanova night check.html" in your downloads.
   A new place is one more line in plan(). NIGHT.start({only,quick}) runs a part of it, for tests. */
const NIGHT=(()=>{
const KEY='reefstead-night',SOON=6e5,LONG=24e4; // how soon after a crash it goes on by itself, and how long one place may take
const NAMES={0:'High',2:'Medium',3:'Low'},DAY=.42,DARK=.93,TURN=5; // seconds for one turn on the spot
const FREEZE=100; // a frame that takes longer than this, in milliseconds, is one you notice
const api={on:false,start,stop,key,wake,plan,report,rows,flicker,last:null,get at(){return state}};
let state=null,halt=false,done=null,world='',view=null,errors=[];

/* ---- what is remembered ---- */
const keep=()=>{
  try{
    if(state)localStorage.setItem(KEY,JSON.stringify({...state,beat:Date.now()}));
    else localStorage.removeItem(KEY)
  }catch(e){}
};
const recall=()=>{try{return JSON.parse(localStorage.getItem(KEY))}catch(e){return null}};
let db=null;
const ask=q=>new Promise((ok,no)=>{q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error)});
async function store(mode='readonly'){
  if(!db){
    const q=indexedDB.open(KEY,1);
    q.onupgradeneeded=()=>q.result.createObjectStore('rows',{keyPath:'key'});
    db=await ask(q)
  }
  return db.transaction('rows',mode).objectStore('rows')
}
async function rows(){return(await ask((await store()).getAll())).sort((a,b)=>a.no-b.no)}
const put=async r=>ask((await store('readwrite')).put(r));

/* ---- time ---- */
// the next frame. When the screen is off the browser stops giving them, so then it goes on by itself
const frame=()=>document.hidden?SHOTS.breath():new Promise(r=>{
  const t=setTimeout(r,500);
  requestAnimationFrame(()=>{clearTimeout(t);r()})
});
let lit=DAY;
const still=()=>{
  city.time=lit;
  jump=null;
  D.v.set(0,0,0);
  G.air=99
};
const hour=n=>({[DAY]:'day',[DARK]:'night'})[n]||'evening';

/* ---- the places ---- */
const look=(p,to)=>{
  D.p.set(...p);
  D.yaw=Math.atan2(p[0]-to[0],p[2]-to[2]);
  D.pit=clamp(Math.atan2(to[1]-p[1],Math.hypot(p[0]-to[0],p[2]-to[2])),-1.2,1.2)
};
const START={v:1,story:1,boat:1,best:0,b:[],l:[],told:1,told3:1,hello:1,kit:1};
const WORLDS={
  city(t){SHOWCASE.stage(t);SHOTS.swim()},
  lava(t){EMBERCITY.stage(t);SHOTS.swim()},
  sea(t){load({...START,time:t});SHOTS.swim()},
  boat(t){load({...START,time:t})},
  shot(){}
};
// one floor of every kind there is in the finished city, by what it is called
const kind=m=>m.use||m.plan||m.t;
function floors(){
  const seen=new Set;
  return base.m.filter(m=>{
    if(m.of||seen.has(kind(m)))return false;
    seen.add(kind(m));
    return true
  })
}
const indoors=k=>()=>{
  const m=floors().find(m=>kind(m)==k);
  if(!m)throw Error('no such room: '+k);
  const[x,y,z]=SHOTS.middle(m);
  // an open spot near the middle
  let best=[x,z];
  for(let i=0;i<40;i++){
    const r=i*.09,a=i*2.4,q=[x+Math.sin(a)*r,z+Math.cos(a)*r];
    if(canStand(q[0],y,q[1])){best=q;break}
  }
  D.dry=true;
  D.feet=y;
  look([best[0],y+1.62,best[1]],[x+Math.sin(1)*3,y+1.3,z+Math.cos(1)*3])
};
const travel=(id,n)=>()=>{
  if(n!=null)TRAVEL.turn[id]=n;
  TRAVEL.go(id)
};
const INSIDE=['Inside the Magpie, the treasure','Inside the carrier, the hangar','Inside the library','Under the crystal'];
/* Everything there is to do, in order: [{key,q,t,world,name,go,shot}]. The rooms come from the city itself, so it has to be on the screen.
   Medium and Low skip what only matters for films, and the rooms where High had no trouble */
function plan(R=[]){
  const L=[],add=(q,t,w,id,name,go,shot)=>L.push({key:[q,t,w,id].join(' '),no:L.length,q,t,world:w,name,go,shot});
  const slow=new Set(R.filter(r=>r.q==0&&r.ms).sort((a,b)=>b.ms-a.ms).slice(0,16).map(r=>r.name));
  const rooms=floors().map(kind);
  for(const q of[0,2,3]){
    for(const t of[DAY,DARK]){
      const C=(id,name,go)=>add(q,t,'city',id,name,go);
      C('start','Finished city, where you start',()=>SHOWCASE.view());
      C('plaza','Finished city, between the towers',()=>look([20,8,20],[12,8,26]));
      C('above','Finished city, from above',()=>look([38,32,30],[-10,14,-8]));
      C('west','Finished city, west side',()=>look([-20,20,60],[-25,12,0]));
      for(const k of rooms){
        const name='Finished city, room: '+k;
        if(q==0||slow.has(name))C('in-'+k,name,indoors(k))
      }
    }
    for(const t of[DAY,DARK])add(q,t,'lava','start','Lava city',()=>SHOWCASE.view(EMBERCITY.PLAN));
    add(q,DAY,'boat','cabin','Boat, in the cabin',()=>{});
    for(const t of[DAY,DARK]){
      const S=(id,name,go=travel(id))=>add(q,t,'sea',id,name,go);
      S('boat','Boat, from the water');
      S('reef','Home reef',()=>look([0,H(0,30)+5,30],[0,H(0,0)+3,0]));
      for(const b of PLACES.sites)S(b.t,TYPES[b.t].name);
      S('deep','The Lantern Deep');
      for(const p of FLATS.L)S(p.id,p.name);
      S('otters','The sea otters');
      for(const k of['garden','sand','lava','stone','vent'])for(const n of q?[2]:[0,3,7])
        S(k+n,({garden:'Coral garden',sand:'Find in the sands',lava:'Lava pool',stone:'Big stone',vent:'Hot vent'})[k]+' '+(n+1),travel(k,n))
    }
    const shot=(S,id)=>add(q,typeof S.time=='number'?S.time:DAY,'shot',id,'Shot: '+S.name,null,S);
    for(const S of SHOTS.LIST)if(INSIDE.includes(S.name))shot(S,S.name);
    if(!q)for(const S of CLIPS.LIST)if(!S.own&&!S.hands)shot(S,S.id)
  }
  return L
}

/* ---- surfaces that flicker ----
   Two surfaces in the same place take turns in front when the eye moves by a hair. So the world stands still, the eye moves a few
   millimetres, and whole patches that change are marked. Edges and fine grain change a little too, but never a whole patch. */
const TILE=16,CHANGED=100,PATCH=.4;
const cv1=document.createElement('canvas'),cx=cv1.getContext('2d',{willReadFrequently:true});
function shoot(){
  fx.draw();
  const c=gl.domElement;
  if(cv1.width!=c.width||cv1.height!=c.height){cv1.width=c.width;cv1.height=c.height}
  cx.drawImage(c,0,0);
  return cx.getImageData(0,0,cv1.width,cv1.height)
}
function flicker(){
  const p=cam.position.clone(),r=cam.rotation.clone();
  const move=(a,b)=>{
    cam.position.copy(p);
    cam.position.x+=a*.004;
    cam.position.y+=b*.003;
    cam.position.z-=a*.003;
    cam.rotation.set(r.x+b*.00012,r.y+a*.00012,r.z,r.order);
    cam.updateMatrixWorld()
  };
  const A=shoot(),pics=[];
  for(const[a,b]of[[1,1],[-1,.5],[.4,-1]]){move(a,b);pics.push(shoot())}
  move(0,0);
  const w=A.width,h=A.height,nx=Math.floor(w/TILE),ny=Math.floor(h/TILE),bad=new Uint8Array(nx*ny);
  let worst=null,most=0,n=0,light=0;
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
    let hit=0;
    for(let y=j*TILE;y<(j+1)*TILE;y+=2)for(let x=i*TILE;x<(i+1)*TILE;x+=2){
      const o=(y*w+x)*4;
      light+=A.data[o+1];
      for(const B of pics)if(Math.abs(A.data[o]-B.data[o])+Math.abs(A.data[o+1]-B.data[o+1])+Math.abs(A.data[o+2]-B.data[o+2])>CHANGED){hit++;break}
    }
    if(hit>PATCH*TILE*TILE/4){bad[j*nx+i]=1;n++}
  }
  // where most of them are together
  const R=5;
  if(n)for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)if(bad[j*nx+i]){
    let k=0;
    for(let b=Math.max(0,j-R);b<=Math.min(ny-1,j+R);b++)for(let a=Math.max(0,i-R);a<=Math.min(nx-1,i+R);a++)k+=bad[b*nx+a];
    if(k>most){most=k;worst=[(i+.5)*TILE,(j+.5)*TILE]}
  }
  return{n,most,light:light/(nx*ny*TILE*TILE/4),worst,A,pics}
}
const blob=(c,q=.72)=>new Promise(r=>c.toBlob(r,'image/jpeg',q));
// the marked patch, as it was and a hair further, side by side
async function pair(f){
  const s=300,c=document.createElement('canvas'),x=c.getContext('2d'),X=clamp(f.worst[0]-s/2,0,f.A.width-s)|0,Y=clamp(f.worst[1]-s/2,0,f.A.height-s)|0;
  c.width=s*3+16;
  c.height=s;
  [f.A,f.pics[0],f.pics[1]].forEach((d,i)=>x.putImageData(d,i*(s+8)-X,-Y,X,Y,s,s));
  return blob(c,.85)
}
async function photo(q){
  fx.draw();
  const c=document.createElement('canvas'),g=gl.domElement,k=Math.min(1,(q?720:1280)/g.width);
  c.width=g.width*k;
  c.height=g.height*k;
  const x=c.getContext('2d');
  x.imageSmoothingQuality='high';
  x.drawImage(g,0,0,c.width,c.height);
  return blob(c)
}

/* ---- one place ---- */
function tidy(){
  SHOTS.pose=null;
  if(FILM.on)FILM.stop();
  FILM.clear(false);
  FLYBY.end();
  RUINS.wake=RUINS.star=null;
  RUINS.beam=1;
  for(const d of SWIMMERS.pod.L)d.star=null;
  G.grab=false;
  jump=null;
  SURFACE.moor(true);
  STORM.off()
}
async function place(o,fast){
  lit=o.t;
  SHOTS.rush=true;
  let S=null;
  const sec=fast?.5:TURN;
  tidy();
  if(o.shot){
    world='';
    S=Object.create(o.shot);
    await S.set();
    INTRO.due=false;
    SEALIFE.away(99);
    BIGFISH.away(99);
    if(!S.whale)WHALE.away(99);
    FILM.go();
    SHOTS.pose=()=>S.pose(S.now||0)
  }else{
    if(world!=o.world){
      world='';
      WORLDS[o.world](o.t);
      INTRO.due=false;
      still();
      await SHOTS.settle(fast?.5:3,still);
      world=o.world
    }
    D.dry=false;
    FILM.clear(true);
    o.go();
    const p=D.p.clone(),dry=D.dry,feet=D.feet;
    o.hold=()=>{
      still();
      D.p.copy(p);
      if(dry){D.dry=true;D.feet=feet}
    };
    await SHOTS.settle(fast?.3:5,o.hold)
  }
  SHOTS.rush=false;
  const yaw=D.yaw,pit=D.pit;
  // t: seconds into the turn, or into the shot
  const moment=async(t,dt)=>{
    if(S){
      S.now=t*S.sec/sec;
      if(S.each)await S.each(S.now)
    }else{
      o.hold();
      D.yaw=yaw+t/sec*2*PI;
      D.pit=pit
    }
    step(dt);
    if(S&&S.after)S.after()
  };
  // twice round. The first time shows what gets stuck when a place is new, the second how smoothly it runs
  async function round(){
    const T0=[];
    let was=performance.now(),t=0,off=false;
    const late=was+sec*4000;
    METER.take();
    for(let n=0;t<sec&&!halt&&was<late;n++){
      await frame();
      const now=performance.now(),raw=now-was;
      was=now;
      if(n)T0.push([raw,t]);
      const dt=Math.min(raw/1000,.05);
      t+=fast?.1:raw>200?dt:raw/1000;
      off=off||document.hidden;
      METER.start();
      await moment(Math.min(t,sec),dt);
      METER.drawing();
      fx.draw();
      METER.end()
    }
    return{T:T0,off,m:METER.take()}
  }
  const one=await round();
  if(halt)return null;
  const two=await round();
  if(halt)return null;
  const T0=two.T.map(q=>q[0]).sort((a,b)=>a-b),sum=T0.reduce((a,b)=>a+b,0)||1,m=two.m,worst=L=>Math.round(Math.max(0,...L.map(q=>q[0])));
  // which way it is slowest: the average of each eighth of the turn
  const part=Array.from({length:8},()=>[0,0]);
  for(const[raw,t]of two.T){const e=part[Math.min(7,t/sec*8|0)];e[0]+=raw;e[1]++}
  const slow=part.map(([a,n],i)=>[n?a/n:0,i]).sort((a,b)=>b[0]-a[0])[0];
  const r={
    fps:+(1000*T0.length/sum).toFixed(1),low:+(1000/(T0[Math.floor(T0.length*.99)]||16)).toFixed(1),
    ms:+Math.max(m.game+m.send,m.card||0).toFixed(1),
    game:+m.game.toFixed(1),send:+m.send.toFixed(1),card:m.card==null?null:+m.card.toFixed(1),
    draws:m.draws,tris:+(m.tris/1e6).toFixed(2),
    first:worst(one.T),jerks:one.T.filter(q=>q[0]>FREEZE).length,worst:worst(two.T),freezes:two.T.filter(q=>q[0]>FREEZE).length,
    side:slow[1]*45,off:one.off||two.off,at:[D.p.x,D.p.y,D.p.z].map(v=>Math.round(v)),
    heap:performance.memory?Math.round(performance.memory.usedJSHeapSize/1048576):null,
    geo:gl.info.memory.geometries,tex:gl.info.memory.textures,fx:gl.info.programs.length,flick:0
  };
  // three ways: where it begins, and a third of the turn either way
  let best=null;
  for(const u of S?[.15,.5,.85]:[0,1/3,2/3]){
    await moment(u*sec,1/60);
    if(u==(S?.5:0))r.pic=await photo(o.q);
    await moment(u*sec,1e-6);
    const f=flicker();
    r.light=Math.min(r.light??999,Math.round(f.light));
    if(f.most>r.flick){r.flick=f.most;r.way=Math.round(u*360);best=await pair(f)}
    await SHOTS.breath()
  }
  if(best)r.pair=best;
  return r
}

/* ---- all of them ---- */
const note=document.createElement('div');
note.style.cssText='position:fixed;left:50%;bottom:22px;transform:translateX(-50%);z-index:72;padding:10px 20px;font-size:16px;text-align:center;max-width:90vw';
note.className='metal small';
note.hidden=true;
document.body.append(note);
const tell=t=>{note.textContent=t;note.hidden=!t};
const wrong=e=>{
  const t=String(e&&e.stack||e&&e.message||e).slice(0,500);
  if(errors.length<6&&!errors.includes(t))errors.push(t)
};
const heard=e=>wrong(e.error||e.message||e.reason);
const shout=console.error;
const play=HTMLMediaElement.prototype.play;
// nobody hears anything meanwhile, and nothing waits for a voice
function hush(on){
  HTMLMediaElement.prototype.play=on?function(){if(this.onerror)this.onerror();return Promise.reject(Error('quiet'))}:play;
  SOUND.hide(on||SAVES.paused());
  console.error=on?(...a)=>{wrong(a[0]);shout.apply(console,a)}:shout;
  for(const n of['error','unhandledrejection'])window[on?'addEventListener':'removeEventListener'](n,heard)
}
// a voice that was refused is no mistake of the game
const real=t=>!/quiet|NotAllowedError/.test(t);
const within=(p,ms)=>new Promise((ok,no)=>{
  const t=setTimeout(()=>no(Object.assign(Error('It took longer than '+ms/6e4+' minutes'),{late:1})),ms);
  p.then(v=>{clearTimeout(t);ok(v)},e=>{clearTimeout(t);no(e)})
});
// only: the keys to do, as a pattern. quick: hardly any waiting, for tests
async function start(to={}){
  if(api.on||SHOTS.on||INTRO.on)return;
  if(FILM.on)FILM.stop();
  if(!menuUp)SAVES.goHome();
  if(!menuUp)return; // the game could not be saved, and said so
  if(!to.again){
    await ask((await store('readwrite')).clear());
    state={began:Date.now(),was:localStorage.getItem(QK),now:'',only:to.only||'',quick:!!to.quick,crashes:0};
    keep()
  }
  SAVES.borrow(f=>{done=f;run()})
}
// loading.js opens the game again after this
let dead=false;
gl.domElement.addEventListener('webglcontextlost',()=>{
  if(!api.on)return;
  state.why='The graphics card stopped here';
  keep();
  dead=true;
  stop()
});
async function run(){
  api.on=true;
  halt=dead=false;
  try{sessionStorage.removeItem('again')}catch(e){}
  world='';
  view={...V};
  SHOTS.stage(true);
  hush(true);
  const fast=state.quick;
  let good=false,again=false;
  try{
    tell('The night check is getting ready');
    WORLDS.city(DAY);
    INTRO.due=false;
    let R=await rows();
    let L=plan(R),have=new Set(R.map(r=>r.key));
    if(state.now&&!have.has(state.now)){
      // it stopped in the middle of this one
      const o=L.find(o=>o.key==state.now);
      state.crashes++;
      if(o)await put(row(o,{crash:true,errors:[state.why||'The game stopped here and had to start again']}));
      state.now=state.why='';
      keep();
      R=await rows();
      have=new Set(R.map(r=>r.key))
    }
    const only=state.only&&new RegExp(state.only);
    for(let i=0;i<L.length&&!halt;i++){
      const o=L[i];
      if(have.has(o.key)||only&&!only.test(o.key))continue;
      if(level!=o.q)setQuality(o.q);
      if(state.q!=null&&state.q!=o.q&&!fast){
        // a fresh start for each setting, so a long night doesn't slow the last one down
        state.q=o.q;
        state.now='';
        keep();
        again=true;
        return location.reload()
      }
      state.q=o.q;
      state.now=o.key;
      keep();
      errors=[];
      const all=only?L.filter(o=>only.test(o.key)):L,n=all.filter(o=>have.has(o.key)).length+1;
      tell(`Night check: ${n} of ${all.length}. ${o.name}, ${hour(o.t)}, ${NAMES[o.q]}. Escape stops it.`);
      let r=null;
      try{r=await within(place(o,fast),LONG)}catch(e){
        world='';
        wrong(e);
        if(e.late){
          // whatever still hangs there would get in the way of the next one
          state.why='It hung here for '+LONG/6e4+' minutes';
          keep();
          again=true;
          return location.reload()
        }
        r={}
      }
      if(!r||dead)break;
      await put(row(o,{...r,errors:errors.filter(real)}));
      have.add(o.key);
      // what was slow on High is looked at again on the others
      if(!o.q&&L[i+1]&&L[i+1].q){L=plan(await rows());i=-1}
    }
    state.now='';
    good=true
  }catch(e){shout.call(console,e)}
  finally{
    if(!again&&!dead)await end(good)
  }
}
const row=(o,r)=>({key:o.key,no:o.no,q:o.q,t:o.t,name:o.name,when:Date.now(),...r});
async function end(good){
  tidy();
  const was=state&&state.was;
  try{
    tell('Writing the report');
    api.last=await report();
    SHOTS.save(api.last,'Oceanova night check.html')
  }catch(e){shout.call(console,e);good=false}
  if(good){state=null;keep()}
  back(was);
  hush(false);
  SHOTS.rush=false;
  SHOTS.stage(false);
  Object.assign(V,view);
  tell('');
  api.on=false;
  const f=done;
  done=null;
  if(f)f();
  over=true;
  line=good?(halt?'Stopped.':'Done.')+' The report is "Oceanova night check.html" in your downloads.':'It stopped early. What it found so far is kept.';
  show(true)
}
// the picture quality the player had
function back(was){
  let q=null;
  try{
    if(was)localStorage.setItem(QK,was);
    else if(was===null)localStorage.removeItem(QK);
    q=JSON.parse(was)
  }catch(e){}
  if(q&&QN[q.c])choice=q.c;
  level=q&&q.l||(basicChip?3:0);
  setQuality(choice!='auto'?QL[choice]:level);
  restTune(8)
}
function stop(){
  halt=true;
  SHOTS.cancel()
}
// called once the main menu is up: go on after a crash, or say that something is left from last time
function wake(){
  state=recall();
  if(!state)return;
  if(Date.now()-state.beat<SOON&&state.crashes<12){
    return void start({again:1})
  }
  back(state.was);
  line='The last check stopped halfway. What it found so far is kept.';
  show(true)
}

/* ---- the report ---- */
const esc=t=>String(t).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
const url=b=>new Promise((ok,no)=>{
  const f=new FileReader;
  f.onload=()=>ok(f.result);
  f.onerror=()=>no(f.error);
  f.readAsDataURL(b)
});
async function report(){
  const R=await rows(),T1=[],flat=R.map(({pic,pair,...r})=>r);
  const ok=R.filter(r=>r.fps),name=r=>`<a href="#p${r.no}">${esc(r.name)}</a>, ${hour(r.t)}`;
  const list=(title,L,f,none)=>`<h2>${title}</h2>`+(L.length?`<ol>${L.map(r=>`<li>${name(r)}, ${NAMES[r.q]}: ${f(r)}</li>`).join('')}</ol>`:`<p>${none}</p>`);
  const about={
    version:(document.getElementById('version')||{}).textContent||'',card:gpu,window:[innerWidth,innerHeight,devicePixelRatio],
    from:R.length?R[0].when:0,to:R.length?R.at(-1).when:0,app:!!window.desktop,processors:navigator.hardwareConcurrency,crashes:state?state.crashes:0
  };
  T1.push(`<!DOCTYPE html><meta charset="utf-8"><title>Oceanova night check</title><style>body{font:15px/1.5 system-ui;margin:24px;background:#0b2530;color:#e6f2f2}
a{color:#8fe6da}table{border-collapse:collapse}td,th{padding:3px 10px;border-bottom:1px solid #2b4c58;text-align:right}td:first-child,th:first-child{text-align:left}
img{max-width:100%;display:block;margin:6px 0}figure{margin:26px 0}</style><h1>Oceanova night check</h1>
<p>${esc(about.version)}<br>${esc(gpu)}<br>${new Date(about.from).toLocaleString()} to ${new Date(about.to).toLocaleString()}, ${R.length} places</p>`);
  for(const q of[0,2,3]){
    const L=ok.filter(r=>r.q==q),f=L.map(r=>r.fps).sort((a,b)=>a-b);
    if(L.length)T1.push(`<p><b>${NAMES[q]}</b>: middle place ${f[f.length>>1]} frames a second, slowest ${f[0]}. ${f.filter(v=>v<58).length} of ${f.length} places under 58.</p>`)
  }
  const by=(k,n=20)=>ok.filter(r=>r[k]>0).sort((a,b)=>b[k]-a[k]).slice(0,n);
  T1.push(list('Errors and crashes',R.filter(r=>r.crash||r.errors&&r.errors.length),r=>`<pre>${esc(r.errors.join('\n'))}</pre>`,'None.'));
  T1.push(list('Slowest places',by('ms'),r=>`${r.fps} frames a second. Game ${r.game}, sending ${r.send}, graphics card ${r.card??'not known'} ms`,'None.'));
  T1.push(list('Freezes while looking round',by('freezes'),r=>`${r.freezes} times, the longest ${r.worst} ms`,'None.'));
  T1.push(list('Freezes the first time you look',by('jerks'),r=>`${r.jerks} times, the longest ${r.first} ms`,'None.'));
  T1.push(list('Surfaces that may flicker',by('flick',30),r=>`${r.flick} patches`,'None.'));
  T1.push(`<h2>All places</h2><table><tr>${['Place','Setting','Frames a second','Slowest 1%','Game ms','Sending ms','Card ms','Drawings','Million triangles','Longest ms','First look ms','Memory MB','Light']
    .map(t=>`<th>${t}</th>`).join('')}</tr>`);
  for(const r of ok)T1.push(`<tr><td>${name(r)}${r.off?' (screen off)':''}</td><td>${[NAMES[r.q],r.fps,r.low,r.game,r.send,r.card??'',r.draws,r.tris,r.worst,r.first,r.heap??'',r.light].join('</td><td>')}</td></tr>`);
  T1.push('</table><h2>Pictures</h2>');
  for(const r of R){
    if(!r.pic&&!r.pair)continue;
    T1.push(`<figure id="p${r.no}"><b>${esc(r.name)}, ${hour(r.t)}, ${NAMES[r.q]}</b>`);
    if(r.pic)T1.push(`<img loading="lazy" src="${await url(r.pic)}">`);
    if(r.pair)T1.push(`${r.flick} patches changed when the eye moved by a hair, ${r.way} degrees round:<img loading="lazy" src="${await url(r.pair)}">`);
    T1.push('</figure>')
  }
  T1.push(`<script type="application/json" id="data">${JSON.stringify({about,rows:flat}).replace(/</g,'\\u003c')}</`+'script>');
  return new Blob(T1,{type:'text/html'})
}

/* ---- the panel ---- */
let line='',open=false,over=false; // over: it has just ended, so Enter only closes the panel
const el=document.createElement('div');
el.hidden=true;
el.style.cssText='position:fixed;inset:0;z-index:72;place-items:center;background:#02121ab0;padding:12px';
document.body.append(el);
async function show(on){
  open=on&&!api.on;
  el.hidden=!open;
  el.style.display=open?'grid':'none';
  if(!open)return;
  unlock();
  const left=await rows().then(L=>L.length,()=>0),half=!!recall();
  const b=(k,t,c='')=>`<button data-n="${k}" class="${c}" style="margin:0 0 14px 18px">${t}</button>`;
  el.innerHTML=`<div class="metal" style="width:min(560px,100%);box-sizing:border-box"><div class="plate"><h2>Night check</h2></div>
<p style="margin:12px 18px;font-size:16px;line-height:1.45">${line||`The game looks at every place by itself, on High, Medium and Low, and writes down what is slow or wrong. It takes one to two hours. Your saves stay as they are.
Plug the computer in, leave this window open, and press Enter. Escape stops it.`}</p>
${half?b('on','Go on with it','go')+b('new','Start again'):b('new',left?'Start again':'Start',over?'':'go')}${left?b('file','Save the report'):''}${b('x','Close',over?'go':'')}</div>`
}
async function choose(k){
  line='';
  over=false;
  show(false);
  if(k=='on'){state=recall();start({again:1})}
  if(k=='new')start();
  if(k=='file'){state=state||recall();SHOTS.save(api.last=await report(),'Oceanova night check.html')}
  if(k=='x'&&recall()){state=null;keep()}
}
// while it runs (film.js hears the keys first and passes them on)
function key(e){
  if(e.code=='F11'||e.code=='F5'||e.altKey||e.ctrlKey||e.metaKey)return;
  e.stopImmediatePropagation();
  e.preventDefault();
  if(e.code=='Escape')stop()
}
el.addEventListener('click',e=>{const b=e.target.closest('[data-n]');if(b)choose(b.dataset.n)});
addEventListener('keydown',e=>{
  if(e.code=='F11'||e.code=='F5'||e.altKey||e.ctrlKey||e.metaKey)return;
  if(open){
    e.stopImmediatePropagation();
    if(e.code=='Escape'||e.code=='F10')choose('x');
    else if(e.code=='Enter'||e.code=='NumpadEnter')choose(over?'x':recall()?'on':'new');
    if(e.code!='Tab')e.preventDefault();
    return
  }
  if(e.code!='F10'||e.repeat||coarse||!FATHOM.ready||SHOTS.on||INTRO.on||AQUA.on)return;
  e.stopImmediatePropagation();
  e.preventDefault();
  show(true)
},true);
return api
})();
