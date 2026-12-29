/* ---------- Trouble: a blown fuse, a clogged oxygen generator, a strong current ----------
   The other dangers for the base, next to leaks (leaks.js). They share one clock with the leaks (LEAKS.TUNE), so there is only
   ever one thing going on, and long quiet spells in between. Survival only, never in dev mode.
   Each one works the same way: a warning, when E puts it right before anything happens. Then trouble, which E still puts right in
   two seconds, or a colonist does it. Nobody gets hurt and no building is lost.
   fuse: a fuse box on a wall sparks and the lights there flicker. If it blows, everything on that power goes dark.
   clog: an oxygen generator rattles. If it stops, the base's oxygen sinks slowly (life.js), but your own tank always gets half of the small one.
   current: a strong current is coming. Tie the building down and it holds. If not, it stops working, and mending costs a little. */
const TROUBLE=(()=>{
const TUNE={
  warn:{fuse:75,clog:75,current:100}, // seconds of warning
  help:45,                            // seconds before a colonist goes
  work:2,                             // seconds to put it right
  gust:26,                            // how long the current blows
  mend:{turbine:[2,0,0],solar:[2,1,0],solarbig:[4,2,1],mine:[2,0,0]}, // iron, sand, copper to mend it, or whatever you have left of that
  low:75                              // warn this many seconds before batteries run empty
};
let now=null,last='',gust=0,creak=0,shut=false;
const NAME={turbine:'turbine',solar:'solar raft',solarbig:'solar array',mine:'mine'};
const hurt=()=>now&&now.state=='on';

/* ---- what the rest of the game asks ---- */
const broken=b=>!!now&&now.state=='on'&&now.kind=='current'&&now.o==b;
// a thing that does not work just now. In the room with the sparking fuse box the lights flicker
const off=o=>!!now&&(now.o==o&&now.state=='on'&&now.kind!='fuse'||now.o==o&&now.kind=='fuse'&&shut);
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
  },
  clog(){
    if(G.easy)return null;
    const L=base.it.filter(q=>q.t=='oxygen'&&POWER.on(q)&&near(q.x,q.z));
    return L.length?at(L[R()*L.length|0]):null
  },
  current(){
    const L=city.b.filter(b=>NAME[b.t]&&near(b.x,b.z));
    return L.length?at(L[R()*L.length|0]):null
  }
};
const at=o=>({o,x:o.x,y:o.y,z:o.z});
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
  const L=['leak','fuse','clog','current'].filter(k=>k!=last).map(k=>[R(),k]).sort((a,b)=>a[0]-b[0]);
  for(const[,k]of L)if(k=='leak'?leak():start(k)){last=k;return true}
  return false
}

/* ---- words ---- */
const room=q=>PIECES[q.m.t].n.toLowerCase();
const WARN={
  fuse:q=>`A fuse box in the ${room(q)} is sparking. Reset it before the lights go out`,
  clog:()=>'The oxygen generator is rattling. Clean its filter before it stops',
  current:q=>`A strong current is on its way. Tie down the ${NAME[q.o.t]} before it gets here`
};
const HIT={
  fuse:q=>`The fuse blew and the power is out. Reset the fuse box in the ${room(q)}`,
  clog:()=>'The oxygen generator has stopped. There is plenty of air for now. Clean its filter to start it again',
  current:q=>`The current damaged the ${NAME[q.o.t]}. It needs mending before it works again`
};
const LABEL={
  fuse:()=>'Reset the fuse box',
  clog:()=>'Clean the filter',
  current:q=>hurt()?`Mend the ${NAME[q.o.t]}${bill(q.o.t)}`:`Tie down the ${NAME[q.o.t]}`
};
const price=t=>TUNE.mend[t].map((n,i)=>Math.min(n,G.res[RK[i]]|0));
const bill=t=>{const s=price(t).map((n,i)=>n?`${n} ${RK[i]}`:'').filter(Boolean).join(', ');return s?` (${s})`:''};
function goal(){
  if(!now||now.held)return null;
  const s=(now.kind=='fuse'?`${LABEL.fuse()} in the ${room(now)}`:now.kind=='clog'?'Clean the oxygen generator\'s filter':LABEL.current(now))+LEAKS.way(now.x,now.z);
  return[s,hurt()?30:Math.max(0,100-now.t/TUNE.warn[now.kind]*100)]
}

/* ---- how it goes ---- */
function hit(){
  now.t=0;
  if(now.kind=='current')gust=TUNE.gust;
  if(now.held){
    now=null;
    LEAKS.rest();
    SOUND.play('plunge');
    say('Here comes the current. Everything is tied down, so just watch');
    return
  }
  now.state='on';
  VOICE.say(now.kind);
  SOUND.play(now.kind=='fuse'?'powerdown':now.kind=='current'?'plunge':'alarm');
  say(HIT[now.kind](now))
}
function done(who){
  const q=now,on=hurt(),n=q.o.t;
  SOUND.play('stored');
  if(q.kind=='current'&&!on){
    // tied down: it still blows, and you can watch
    q.held=true;
    q.fix=null;
    say(`${who||'You'} tied down the ${NAME[n]}. It will hold`);
    save();
    return
  }
  if(q.kind=='current'){
    price(n).forEach((v,i)=>G.res[RK[i]]-=v);
    resHud()
  }
  now=null;
  LEAKS.rest();
  if(on)VOICE.say('mended');
  const W=who||'You';
  say(q.kind=='fuse'?on?`${W} reset the fuse box. The lights are back`:`${W} reset the fuse box in time`
    :q.kind=='clog'?on?`${W} cleaned the filter. The oxygen generator is running again`:`${W} cleaned the filter in time`
    :`${W} mended the ${NAME[n]}. It works again`);
  save()
}
// where a colonist stands for it
function place(){
  if(now.kind=='fuse')return{x:now.sx,y:now.y,z:now.sz,out:false};
  const o=now.o;
  if(now.kind=='clog'&&!o.out){
    const p=COLONY.standBy(o.x,o.z,o.y,1.3,o.r||0);
    return p&&{x:p.x,y:p.y,z:p.z,out:false}
  }
  const r=now.kind=='clog'?2:3.2,b=base.m[0],a=b?Math.atan2(b.i*CE-o.x,b.k*CE-o.z):0,x=o.x+Math.sin(a)*r,z=o.z+Math.cos(a)*r;
  return{x,y:Math.max(o.y,H(x,z))+1.2,z,out:true}
}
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
  COLONY.start(b,{job:'care',key:'trouble',...p,yaw:Math.atan2(me.x-p.x,me.z-p.z),pose:'cut',score:9,text:me.kind=='fuse'?'Resetting the fuse box':me.kind=='clog'?'Cleaning the oxygen generator':'Mending the '+NAME[me.o.t],step(c,dt){
    if(now!=me||me.held)return true;
    if((t+=dt)<4)return false;
    done(c.w.n);
    return true
  }})
}
const gone=()=>now.kind=='fuse'?!base.m.includes(now.o)||!/^(solid|win|pano)$/.test(edge(now.o,now.i,now.k,now.d))
  :now.kind=='clog'?!base.it.includes(now.o):!city.b.includes(now.o);
// how far you are from it, and whether you are on the right side of the wall
const reach=()=>{
  if(now.kind=='fuse')return D.dry&&Math.abs(D.feet-now.y)<1?[now.x,now.y+1.4,now.z,2.8]:null;
  if(now.kind=='clog')return D.dry==!now.o.out?[now.x,now.y+1,now.z,4]:null;
  return D.dry?null:[now.x,now.y+2,now.z,8]
};
const handy=more=>{const r=now&&reach();return!!r&&Math.hypot(r[0]-D.p.x,r[1]-D.p.y,r[2]-D.p.z)<r[3]+more};
NEAR.L.push(()=>{
  if(!now||now.held)return null;
  const r=reach(),v=r&&NEAR.score(...r);
  if(!v)return null;
  if(now.fix!=null)return{v:v+1,n:'Hold on, nearly there',f(){}};
  return{v:v+1,n:LABEL[now.kind](now),f(){now.fix=0;SOUND.play('weld')}}
});

/* ---- what you see: a fuse box, sparks, bubbles, and the current itself ---- */
const mSpark=mGhost.clone(),mStreak=mGhost.clone();
mSpark.color.set(0xffd873);
mSpark.opacity=.95;
mStreak.color.set(0xd8fbff);
mStreak.opacity=.0;
const show=new T.Group,sparks=[];
let box=null,streaks=null;
const LINES_N=coarse?90:220,v1=new T.Matrix4,q1=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),POWER.HEAD),s1=new T.Vector3(1,1,1),p1=new T.Vector3;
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
  streaks=new T.InstancedMesh(new T.BoxGeometry(.03,.03,4.5),mStreak,LINES_N);
  streaks.frustumCulled=false;
  streaks.visible=false;
  scene.add(show,streaks)
}
function draw(t,dt){
  show.visible=!!now&&!now.held&&(now.kind=='fuse'||hurt()&&now.kind=='current');
  if(show.visible){
    const f=now.kind=='fuse',s=f?1:2.2;
    show.position.set(now.x,now.y+(f?1.4:2.4),now.z);
    show.rotation.y=f?(now.a??now.d*PI/2)+PI:0;
    box.visible=f;
    sparks.forEach((o,i)=>{
      // short showers with pauses
      const n=hash(i,3),m=hash(i,7),a=(t*(1.3+n*.5)+n*5)%1;
      o.visible=Math.sin(t*2.1)+Math.sin(t*3.7)>.1&&a<.6;
      const x=(n-.5)*1.7*a*s,y=(.7*a*m-1.6*a*a)*s+.1,z=f?.2+a*(.3+m*.6):(m-.5)*1.7*a*s;
      o.position.set(x,y,z);
      o.lookAt(show.position.x,show.position.y+2,show.position.z)
    })
  }
  if(now&&now.kind=='clog'&&now.o.out&&R()<dt*(hurt()?1.5:5))bubble(now.x,now.y+1.6,now.z,2,.5);
  if(gust>0)gust=Math.max(0,gust-dt);
  const e=Math.min(1,gust/4,(TUNE.gust-gust)/3),v=gust>0&&!D.dry&&!D.in;
  streaks.visible=v;
  if(!v)return;
  mStreak.opacity=.55*Math.max(0,e);
  // thin lines of water rushing past, always around you, the way the turbines face
  const dx=-Math.sin(POWER.HEAD),dz=-Math.cos(POWER.HEAD),c=cam.position,wrap=(a,b)=>((a-b)%44+66)%44-22+b;
  for(let i=0;i<LINES_N;i++){
    const w=t*(13+hash(i,5)*9);
    p1.set(wrap(hash(i,1)*44+dx*w,c.x),wrap(hash(i,2)*44+Math.sin(t*.8+i)*.4,c.y),wrap(hash(i,3)*44+dz*w,c.z));
    if(p1.distanceToSquared(c)<30||p1.y>SURFACE.level(p1.x,p1.z,t)-.5)p1.y=-99; // not through your mask, not in the sky
    streaks.setMatrixAt(i,v1.compose(p1,q1,s1))
  }
  streaks.instanceMatrix.needsUpdate=true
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
  if(!G.story){if(now||gust)clear();return}
  const t=U.uT.value;
  if((tick-=dt)<0){
    tick=1;
    if(!G.dev&&D.on)batteries()
  }
  if(now&&(gone()||G.dev)){now=null;LEAKS.rest()}
  if(now){
    now.t+=dt;
    shut=now.kind=='fuse'&&now.state=='warn'&&Math.sin(t*1.9)>.6&&Math.sin(t*31)>.1;
    if((creak-=dt)<0&&!now.held){
      creak=now.kind=='fuse'?6:11;
      if(near(now.x,now.z)&&!(hurt()&&now.kind=='clog'))SOUND.play(now.kind=='fuse'?'switch':'rung')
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
  draw(t,dt)
}

/* ---- saves ---- */
function clear(){now=null;gust=0;shut=false;show.visible=streaks.visible=false}
const dump=()=>{
  if(!now)return{};
  const q=now,i=q.kind=='fuse'?[base.m.indexOf(q.o),q.i,q.k,q.d]:[(q.kind=='clog'?base.it:city.b).indexOf(q.o)];
  return{tr:{k:q.kind,s:q.state=='on'?1:0,h:q.held?1:0,t:Math.round(q.t),i}}
};
function load(s,B){
  clear();
  last='';
  const r=s.tr;
  if(!r||!r.i)return;
  const[n,i,k,d]=r.i,o=(r.k=='fuse'?base.m:r.k=='clog'?base.it:B)[n];
  if(!o||r.k=='clog'&&o.t!='oxygen'||r.k=='current'&&!NAME[o.t]||!PICK[r.k])return;
  now={...(r.k=='fuse'?{...LEAKS.spot(o,i,k,d),o,y:o.y0+o.l*LV}:at(o)),kind:r.k,state:r.s?'on':'warn',held:!!r.h,t:r.t,fix:null};
  last=r.k
}
return{TUNE,step,start,turn,off,cut,broken,goal,dump,load,busy:()=>!!now,mats:[mSpark,mStreak],get now(){return now},get gust(){return gust}}
})();
