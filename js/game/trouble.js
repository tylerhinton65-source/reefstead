/* ---------- Trouble: a blown fuse, and a word before the batteries run empty ----------
   It shares one clock with the leaks (LEAKS.TUNE), so there is only ever one thing going on. Survival only, never in dev mode.
   fuse: NO LONGER HAPPENS (Tyler, Jan 1 2027: "Can you remove the fuse box issue?"). TUNE.fuses brings it back; a save with one just runs.
     A fuse box on a wall sparks and the lights there flicker. If it blows, everything on that power goes dark. E puts it right, or a colonist.
   There used to be strong currents here that broke a turbine or a mine unless you tied it down. Tyler had that taken out (Jan 2 2027:
   "All the tasks for currents like tying doing the mine lets remove"). Currents push you around now: currents.js. */
const TROUBLE=(()=>{
const TUNE={
  fuses:false,
  warn:{fuse:75},                     // seconds of warning
  help:45,                            // seconds before a colonist goes
  work:2,                             // seconds to put it right
  low:75                              // warn this many seconds before batteries run empty
};
let now=null,last='',creak=0,shut=false;
const hurt=()=>now&&now.state=='on';

/* ---- what the rest of the game asks ---- */
// in the room with the sparking fuse box the lights flicker
const off=o=>!!now&&now.o==o&&shut;
const cut=g=>!!now&&now.kind=='fuse'&&now.state=='on'&&now.o.pg==g;

/* ---- what can go wrong here ---- */
const near=(x,z)=>Math.hypot(x-D.p.x,z-D.p.z)<90;
const PICK={
  fuse(){
    for(let i=0;i<12;i++){
      const q=LEAKS.find(D.p,/^solid$/);
      if(!q)return null;
      const g=q.m.pg;
      if(g&&g.on&&g.use>0&&!q.m.old)return{...q,o:q.m,y:q.m.y0+q.m.l*LV}
    }
    return null
  }
};
function start(kind,on){
  const q=PICK[kind]();
  if(!q)return false;
  now={...q,kind,state:'warn',t:0,fix:null};
  last=kind;
  creak=0;
  if(on)hit();else{
    VOICE.say(kind+'warn');
    SOUND.play('low');
    say(WARN[kind](now))
  }
  return true
}
// the clock has run out: a leak or one of these, but not the same as last time
function turn(leak){
  const may={leak:LEAKS.TUNE.leaks,fuse:TUNE.fuses},L=Object.keys(may).filter(k=>k!=last&&may[k]).map(k=>[R(),k]).sort((a,b)=>a[0]-b[0]);
  for(const[,k]of L)if(k=='leak'?leak():start(k)){last=k;return true}
  // nothing can go wrong just now: a quiet spell
  last='';
  LEAKS.rest();
  return true
}

/* ---- words ---- */
const room=q=>PIECES[q.m.t].n.toLowerCase();
const WARN={
  fuse:q=>`A fuse box in the ${room(q)} is sparking. Reset it before the lights go out`
};
const HIT={
  fuse:q=>`The fuse blew and the power is out. Reset the fuse box in the ${room(q)}`
};
const LABEL='Reset the fuse box';
function goal(){
  if(!now)return null;
  const s=`${LABEL} in the ${room(now)}`+LEAKS.way(now.x,now.z);
  return[s,hurt()?30:Math.max(0,100-now.t/TUNE.warn[now.kind]*100)]
}

/* ---- how it goes ---- */
function hit(){
  now.t=0;
  now.state='on';
  VOICE.say(now.kind);
  SOUND.play('powerdown');
  say(HIT[now.kind](now))
}
function done(who){
  const on=hurt(),W=who||'You';
  SOUND.play('stored');
  now=null;
  LEAKS.rest();
  if(on)VOICE.say('mended');
  say(on?`${W} reset the fuse box. The lights are back`:`${W} reset the fuse box in time`);
  save()
}
// where a colonist stands for it
const place=()=>({x:now.sx,y:now.y,z:now.sz,out:false});
function send(){
  const p=place(),me=now;
  if(!p)return;
  let b=null,d=1e9,t=0;
  for(const c of COLONY.L){
    if(!c.p||c.hide)continue;
    const v=Math.hypot(c.p.x-p.x,c.p.y-p.y,c.p.z-p.z);
    if(v<d){d=v;b=c}
  }
  if(!b)return;
  me.who=b;
  COLONY.start(b,{job:'care',key:'trouble',...p,yaw:Math.atan2(me.x-p.x,me.z-p.z),pose:'cut',score:9,text:'Resetting the fuse box',step(c,dt){
    if(now!=me)return true;
    if((t+=dt)<4)return false;
    done(c.w.n);
    return true
  }})
}
const gone=()=>!base.m.includes(now.o)||!/^(solid|win|pano)$/.test(edge(now.o,now.i,now.k,now.d));
// how far you are from it, and whether you are on the right side of the wall
const reach=()=>D.dry&&Math.abs(D.feet-now.y)<1?[now.x,now.y+1.4,now.z,2.8]:null;
const handy=more=>{const r=now&&reach();return!!r&&Math.hypot(r[0]-D.p.x,r[1]-D.p.y,r[2]-D.p.z)<r[3]+more};
NEAR.L.push(()=>{
  if(!now)return null;
  const r=reach(),v=r&&NEAR.score(...r);
  if(!v)return null;
  if(now.fix!=null)return{v:v+1,n:'Hold on, nearly there',f(){}};
  return{v:v+1,n:LABEL,f(){now.fix=0;SOUND.play('weld')}}
});

/* ---- what you see: a fuse box and its sparks ---- */
const mSpark=mGhost.clone();
mSpark.color.set(0xffd873);
mSpark.opacity=.95;
const show=new T.Group,sparks=[];
let box=null;
{
  const k=new Kit;
  k.indoor=true;
  k.rb(.5,.66,.14,.04,0,0,.07,'#8fa3ab',0,0,0,2);
  k.rb(.42,.58,.03,.02,0,0,.15,'#1d3a48');
  for(let i=0;i<3;i++){
    k.bx(.08,.16,.05,-.12+i*.12,.1,.18,i==1?'#ff7a4d':'#dfe6e6');
    k.bx(.05,.05,.02,-.12+i*.12,-.06,.172,'#ffc23d',1)
  }
  k.bx(.34,.05,.02,0,-.2,.17,'#ffc23d',0,0,0,0,4);
  k.cy(.035,.035,1.1,0,.85,.06,'#8fa3ab',0,10);
  box=new T.Mesh(k.geo(),mHull);
  const g=new T.BoxGeometry(.02,.02,.1);
  for(let i=0;i<12;i++){const o=new T.Mesh(g,mSpark);sparks.push(o);show.add(o)}
  show.add(box);
  show.visible=false;
  scene.add(show)
}
function draw(t){
  show.visible=!!now;
  if(show.visible){
    show.position.set(now.x,now.y+1.4,now.z);
    show.rotation.y=(now.a??now.d*PI/2)+PI;
    sparks.forEach((o,i)=>{
      // short showers with pauses
      const n=hash(i,3),m=hash(i,7),a=(t*(1.3+n*.5)+n*5)%1;
      o.visible=Math.sin(t*2.1)+Math.sin(t*3.7)>.1&&a<.6;
      const x=(n-.5)*1.7*a,y=.7*a*m-1.6*a*a+.1,z=.2+a*(.3+m*.6);
      o.position.set(x,y,z);
      o.lookAt(show.position.x,show.position.y+2,show.position.z)
    })
  }
}

/* ---- batteries that are about to run out are worth a warning too ---- */
function batteries(){
  for(const g of POWER.grids){
    if(!g.rooms||!g.bat.length||!g.on||g.make>=g.use){if(g.make>=g.use)g.warned=0;continue}
    const left=g.bat.reduce((a,q)=>a+(q.age||0),0)/(g.use-g.make);
    if(left>TUNE.low||g.warned)continue;
    g.warned=1;
    const m=g.own.find(q=>PIECES[q.t]);
    VOICE.say('battery');
    say(`${m&&m.hb&&m.hb.name||'Your base'} is nearly out of battery. The lights go out in about a minute, until more power comes in`)
  }
}

/* ---- every frame ---- */
let tick=0;
function step(dt){
  if(!G.story){if(now)clear();return}
  const t=U.uT.value;
  if((tick-=dt)<0){
    tick=1;
    if(!G.dev&&D.on)batteries()
  }
  if(now&&(gone()||G.dev)){now=null;LEAKS.rest()}
  if(now){
    now.t+=dt;
    shut=now.state=='warn'&&Math.sin(t*1.9)>.6&&Math.sin(t*31)>.1;
    if((creak-=dt)<0){
      creak=6;
      if(near(now.x,now.z))SOUND.play('switch')
    }
    if(now.fix!=null){
      if(!handy(1.5))now.fix=null;
      else if((now.fix+=dt)>=TUNE.work)done()
    }
  }else shut=false;
  if(now&&now.fix==null){
    if(now.state=='warn'){if(now.t>TUNE.warn[now.kind])hit()}
    else if(now.t>TUNE.help&&!(now.who&&now.who.task&&now.who.task.key=='trouble')&&(now.ask=(now.ask||0)-dt)<=0){
      now.ask=8;
      if(!handy(6))send()
    }
  }
  draw(t)
}

/* ---- saves ---- */
function clear(){now=null;shut=show.visible=false}
const dump=()=>{
  if(!now)return{};
  const q=now;
  return{tr:{k:q.kind,s:q.state=='on'?1:0,t:Math.round(q.t),i:[base.m.indexOf(q.o),q.i,q.k,q.d]}}
};
function load(s){
  clear();
  last='';
  const r=s.tr; // an older save can hold a clogged oxygen generator (`clog`) or something a current broke. Both are gone, so it just runs again
  if(!r||!r.i||r.k!='fuse'||!TUNE.fuses)return;
  const[n,i,k,d]=r.i,o=base.m[n];
  if(!o)return;
  now={...LEAKS.spot(o,i,k,d),o,y:o.y0+o.l*LV,kind:r.k,state:r.s?'on':'warn',t:r.t,fix:null};
  last=r.k
}
return{TUNE,step,start,turn,off,cut,goal,dump,load,busy:()=>!!now,mats:[mSpark],get now(){return now}}
})();
