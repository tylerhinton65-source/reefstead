/* ---------- The opening: your last day at the office ----------
   A new game starts here (`of:1` in the save) and ends on the boat. js/office.js has the shapes, OFFICETALK in js/lines.js the words.
   The office is a scene of its own. While INTRO.on, frame() in main.js runs this instead of the sea, so the game waits underneath,
   ready on the boat, and nothing out there costs anything.
   play() is the whole story from top to bottom, one step after the other: `yield` means "until the next frame". To add a step, add a line there.
   Everybody plays it once. After quitting (SEEN, kept per device) it can be skipped, and dev mode has a button to play it again.
   After the elevator come the bank and the boat dealer (shapes in js/errands.js), black in between, and then you drive your boat out with the radio on.
   Only one place exists on screen at a time: stage('bank') builds it the first time and hides the others.
   The whole opening should take about two minutes. */
const INTRO=(()=>{
const O=OFFICE,P=O.parts,UP=100,SEEN='reefstead-office',J=OFFICETALK.jerry; // UP: above sea level, where nothing grows algae
const SETS={bank:ERRANDS.bank,pier:MARINA};
let on=false,due=false,back=null,sc=null,root=null,sun2=null,hemi2=null,it=null,m={},pic={},boss=null,ready=false,legs=null,lampM=null;
let clock=0,shake=0,punch=0,flick=0,rage=0,red=0,hush=0,steps=0;
const me={x:0,z:0,y:1.2,eye:1.2,yaw:0,pit:0,v:new T.Vector3,sit:true,jx:0,jy:0};
const K={},fly=[],blocks=new Set;
let hits=0,focus=null,spots=[],here='office';
const places={},folk={},blobs={}; // blobs: the soft shadow under whoever moves
const seen=()=>{try{return localStorage.getItem(SEEN)=='1'}catch(e){return false}};

/* ---- words on screen ---- */
const ui=document.createElement('div');
ui.id='office';
ui.hidden=true;
ui.innerHTML=`<div id="ofRed"></div><div id="ofDot"></div><div id="ofUse"></div><div id="ofBig" aria-hidden="true"></div>
<div id="ofBar" hidden><b>Keeping it together</b><i><u></u></i><span></span></div>
<ul id="ofList" class="metal small" hidden></ul><div id="ofGoal" class="metal small" hidden></div>
<div id="ofWay" class="metal small" hidden><i></i><b>Go here</b><span></span></div>
<div id="ofSay" role="status" hidden><b></b><span></span></div><div id="ofFade"></div><div id="ofCard"></div>
<button id="ofSkip" class="steel" hidden></button>`;
document.body.append(ui);
const goal=t=>{$('ofGoal').textContent=t||'';$('ofGoal').hidden=!t};
const show=(who,t)=>{const e=$('ofSay');e.hidden=!t;if(t){e.firstChild.textContent=who;e.firstChild.hidden=!who;e.lastChild.textContent=t;e.className=who?'':'mind'}};
const big=(t,low='')=>{const e=$('ofBig');e.textContent=t;e.className=low;void e.offsetWidth;e.classList.add('go')}; // low: under Jerry's face, not over it
const click=()=>coarse?'Tap':'Click';

/* ---- building it, the first time ---- */
const mPic=new T.MeshBasicMaterial({color:0xd8d8d8});
function picture(q){
  const c=document.createElement('canvas'),k=coarse?.6:1;
  c.width=q.px[0]*k;
  c.height=q.px[1]*k;
  const x=c.getContext('2d');
  x.scale(k,k);
  x.W=q.px[0];
  if(q.draw)q.draw(x,...q.px);
  const t=new T.CanvasTexture(c),a=mPic.clone();
  t.colorSpace=T.SRGBColorSpace;
  t.anisotropy=4;
  a.map=t;
  const o=new T.Mesh(new T.PlaneGeometry(q.w,q.h),a);
  o.position.set(...q.at);
  o.rotation.set(q.rx||0,q.ry||0,q.rz||0,'YXZ');
  o.visible=!q.hide;
  root.add(o);
  return{o,x,t,q}
}
const solid=(k,cast=true)=>{const o=new T.Mesh(k.geo(),mHull);o.castShadow=cast;o.receiveShadow=true;return o};
function make(){
  sc=new T.Scene;
  sc.environment=scene.environment;
  sc.background=new T.Color('#9fc3d3');
  sc.fog=new T.FogExp2(0,0);
  root=places.office=new T.Group;
  root.position.y=UP;
  sc.add(root);
  // the same number and kind of lights as the sea, so every effect that is already prepared works here too
  scene.traverse(l=>{
    if(!l.isLight)return;
    const q=l.clone(false);
    q.intensity=0;
    sc.add(q);
    if(q.target)sc.add(q.target);
    if(l==hemi)hemi2=q;
    if(l==sun)sun2=q
  });
  Object.assign(sun2.shadow.camera,{left:-10,right:10,top:10,bottom:-10,near:2,far:24});
  sun2.shadow.normalBias=.015;
  sun2.shadow.camera.updateProjectionMatrix();
  const k=new Kit;
  O.rooms(k);
  root.add(solid(k));
  if(k.B.p.length){const f=new T.Mesh(k.geo(k.B),mHull);f.castShadow=f.receiveShadow=true;root.add(f)}
  const g=k.glass();
  if(g)root.add(new T.Mesh(g,mGlass));
  const c=new Kit;
  O.ceiling(c);
  root.add(solid(c)); // it does throw a shadow here, so the sun only comes in through the windows
  const l=new Kit;
  for(const[x,z]of O.lampAt)l.at(x,O.TOP-.03,z,0,()=>O.lamp(l));
  lampM=solid(l,false);
  root.add(lampM);
  for(const n in P){
    if(n=='cap'||n=='sheet')continue;
    const q=new Kit;
    P[n].mk(q);
    m[n]=solid(q);
    root.add(m[n])
  }
  const q=new Kit;
  P.cap.mk(q);
  m.caps=new T.InstancedMesh(q.geo(),mHull,40);
  m.caps.frustumCulled=false;
  root.add(m.caps);
  const w=new Kit;
  P.sheet.mk(w);
  m.sheets=new T.InstancedMesh(w.geo(),mHull,SHEETS);
  m.sheets.frustumCulled=false;
  root.add(m.sheets);
  for(const n in O.pictures)pic[n]=[].concat(O.pictures[n]).map(picture);
  m.printer.add(pic.jam[0].o); // it goes where the printer goes
  m.screen.add(pic.desk[0].o,pic.broken[0].o);
  m.keyL.add(CUBICLE.legends(-1));
  m.keyR.add(CUBICLE.legends(1));
  root.add(CUBICLE.shade(O,O.WINDOWS,O.lampAt));
  for(const n of['jerry','nora','chair']){
    blobs[n]=CUBICLE.blob(n=='chair'?.42:.36);
    blobs[n].visible=false;
    root.add(blobs[n])
  }
  legs=LIMBS.body(solid);
  legs.g.position.y=UP;
  legs.lunge=(x,z)=>{if(free(me.x+x,me.z+z)){me.x+=x;me.z+=z}};
  sc.add(legs.g);
  spots=[
    {id:'screen',n:()=>['Kick the computer','Again','One more time'][did.screen]||'',at:()=>[-2.5,1,-1.1],f:boot},
    {id:'printer',n:()=>did.printer?'Kick it again':'Kick the printer',at:()=>[P.printer.at[0],.5,P.printer.at[2]],r:2,f:jam},
    {id:'chair',n:()=>'Kick the chair',at:()=>[m.chair.position.x,.6,m.chair.position.z],r:2,f:topple},
    {id:'door',n:()=>'Kick Jerry\'s door open',at:()=>[0,1.3,O.GLASS],r:1.9,f:kick}
  ]
}

/* ---- the other places ---- */
const LIGHT={sun:[[10,8.6,-7.4],[-1.4,0,-3.6],9,'#ffe2b4'],sky:['#fff4e4','#e0c09a',1.25],room:.62};
let shore=[],glow=.42,air=null,sea=null,bill=null;
function stage(n){
  here=n;
  const q=SETS[n]||LIGHT,[a,b,k,c]=q.sun;
  if(!places[n])build2(n);
  for(const i in places)places[i].visible=i==n;
  sun2.position.set(a[0],UP+a[1],a[2]);
  sun2.target.position.set(b[0],UP+b[1],b[2]);
  sun2.intensity=k;
  sun2.color.set(c);
  hemi2.color.set(q.sky[0]);
  hemi2.groundColor.set(q.sky[1]);
  hemi2.intensity=q.sky[2];
  glow=q.room;
  blocks.clear();
  fly.length=0;
  focus=null;
  for(const i in folk)Object.assign(folk[i],{pose:'stand',speed:0,way:[],you:null,mood:null,talk:0,says:0,wave:0}),folk[i].p.set(1,UP-9,-8);
  cooler();
  if(!SETS[n])return;
  const[x,z]=q.START;
  Object.assign(me,{x,z,yaw:0,pit:-.03,sit:false,jx:0,jy:0});
  me.v.set(0,0,0);
  if(!q.parts.cash)return;
  m.cash=m[n+'cash'];
  m.cash.position.set(...q.parts.cash.at);
  m.cash.rotation.set(0,0,0);
  m.cash.visible=false
}
function build2(n){
  const q=SETS[n],k=new Kit;
  root=places[n]=new T.Group;
  root.position.y=UP;
  sc.add(root);
  q.rooms(k);
  root.add(solid(k));
  if(k.B.p.length){const f=new T.Mesh(k.geo(k.B),mHull);f.castShadow=f.receiveShadow=true;root.add(f)}
  const g=k.glass();
  if(g)root.add(new T.Mesh(g,mGlass));
  if(q.ceiling){const c=new Kit;q.ceiling(c);root.add(solid(c,false))}
  for(const i in q.parts){const c=new Kit;q.parts[i].mk(c);root.add(m[n+i]=solid(c))}
  for(const i in q.pictures)pic[i]=[picture(q.pictures[i])];
  for(const i in q.pictures)if(q.pictures[i].on)m[n+q.pictures[i].on].add(pic[i][0].o); // it lies on something that moves
  if(n!='pier')return;
  root.add(...q.flags(mPic),...COAST.woods(mHull),...COAST.gulls(mHull));
  // the real sea and sky from the game, with smaller waves because this is a dock, and your own boat
  sea=SURFACE.twin(UP+q.SEA,.22);
  sea.un.uShore.value=1;
  sea.un.uSD.value.set(...q.sun[0]).normalize();
  shore=root.children.slice();
  root.add(sea.sea,sea.sky);
  sea.sea.position.y=sea.sky.position.y=-UP;
  air=FARAWAY.copy(SHIP.model);
  air.position.set(...q.BOATAT);
  air.rotation.set(0,q.BOATRY,0);
  air.traverse(o=>{if(o.isSprite||o.isPoints)o.visible=false}); // lamps don't glow by day
  air.visible=true;
  root.add(air);
  bill=TOUCAN.make(solid);
  root.add(bill.g)
}

/* ---- people ---- Colonists' bodies, but never on the list of colonists. To give someone another face, change their line here.
   real: a ready-made person from js/game/cast.js. If those can't be loaded, the one from people.js steps in, or nobody (only) */
const ROLES={
  jerry:{real:1,who:()=>PEOPLE.JERRY},
  nora:{real:1,only:1,who:()=>PEOPLE.NORA},
  teller:{real:1,who:()=>({...PEOPLE.NORA,id:'teller',suit:'#33506b',hair:'#6b4a2c'})},
  dealer:{real:1,who:()=>({...PEOPLE.MORE.find(w=>w.id=='bo'),id:'dealer',suit:'#d9a427',trim:'#8d4a38',hair:'#b9b2a6'})}
};
const COOLER=[-.95,3.1]; // where Nora stands at first, by the water
const cooler=()=>{if(here=='office'&&folk.nora){folk.nora.p.set(COOLER[0],UP,COOLER[1]);folk.nora.yaw=2.6}};
function arrive(){ // one after the other, a little each frame, Jerry first
  let slow=false; // the next one still being modelled
  for(const n in ROLES){
    if(folk[n])continue;
    const q=ROLES[n],w=q.w=q.w||q.who(),got=q.real?CAST.get(n):-1,i=99-Object.keys(ROLES).indexOf(n);
    if(got>0)folk[n]=person(w,i,CAST.rig(n));
    else if(got<0&&!q.only&&!slow){
      if(FOLK.ready(w))folk[n]=person(w,i,FOLK.rig(w));else slow=true
    }
    if(n=='jerry')boss=folk[n]||null;
    if(n=='nora')cooler()
  }
  if(boss&&boss.r.cast&&!legs.real){ // a real leg, cut from Jerry's model
    legs.wear(SLEEVES.leg(CAST.rig('jerry')))
  }
}
function person(w,i,r){
  sc.add(r.g);
  if(!r.cast)FOLK.wear(r,false);
  r.g.visible=true;
  return{i,w,r,p:new T.Vector3(1,UP-9,-8),yaw:0,pose:'stand',speed:0,stride:0,legs:[],spot:null,out:false,hello:1e9,wave:0,talk:0,says:0,you:null,mood:null,task:{up:.5},way:[]}
}
function bossStep(c,dt){
  c.r.g.visible=c.p.y>UP-5&&!(DRIVE.on&&DRIVE.at.z<-95); // Hank stays behind with the coast
  if(!c.r.g.visible)return;
  let turn=null;
  if(c.way.length){
    const[x,z]=c.way[0],dx=x-c.p.x,dz=z-c.p.z,d=Math.hypot(dx,dz);
    c.speed=mix(c.speed,1.35,Math.min(1,dt*5));
    c.pose='walk';
    if(d<.08)c.way.shift();
    else{
      const s=Math.min(d,c.speed*dt);
      c.p.x+=dx/d*s;
      c.p.z+=dz/d*s;
      c.stride+=s;
      turn=Math.atan2(dx,dz)
    }
    if(!c.way.length){c.pose='stand';c.speed=0}
  }else if(c.you&&c.pose=='stand')turn=c.you==YOU?Math.atan2(me.x-c.p.x,me.z-c.p.z):Math.atan2(c.you.p.x-c.p.x,c.you.p.z-c.p.z);
  if(turn!=null){const d=Math.atan2(Math.sin(turn-c.yaw),Math.cos(turn-c.yaw));c.yaw+=d*Math.min(1,dt*6)}
  if(c.you==YOU)YOU.p.set(me.x,UP,me.z);
  c.says=mix(c.says,c.talk>clock?1:0,Math.min(1,dt*6));
  (c.r.cast?CAST:FOLK).pose(c,dt,clock);
  if(c==boss)JERRY.arms(c,dt,m.bossMug)
}
const YOU={i:0,p:new T.Vector3};

/* ---- things that fly about ---- */
const inCube=(x,z)=>x<-1.1&&z<1.5&&z>-1.5;
const under=(x,z)=>inCube(x,z)&&(z<-.72||x<-3.5&&z<1.4)?O.DESKY:x<-.55&&x>-2.65&&z<-10.6&&z>-11.58?.78:0;
// r: how high its middle is while it bounces. top: how thick it is, for when it ends up on its back
function toss(o,v,w,r=.02,end,top=r){fly.push({o,v,w,r,end,top,n:0})}
const qE=new T.Quaternion,eE=new T.Euler;
function flyStep(dt){
  for(let i=fly.length-1;i>=0;i--){
    const q=fly[i],p=q.o.position,x=p.x,z=p.z;
    if(q.flat){ // it has landed: the last wobble, until it lies flat and clear of the carpet
      q.flat+=dt*7;
      p.y=mix(p.y,q.low,Math.min(1,dt*14));
      q.o.quaternion.slerp(q.to,Math.min(1,dt*14));
      if(q.flat>4){p.y=q.low;q.o.quaternion.copy(q.to);fly.splice(i,1)}
      continue
    }
    q.v.y-=9.8*dt;
    p.addScaledVector(q.v,dt);
    q.o.rotation.x+=q.w.x*dt;
    q.o.rotation.y+=q.w.y*dt;
    q.o.rotation.z+=q.w.z*dt;
    // the padded walls, and the walls of the building
    const low=p.y<1.42;
    for(const[a,l]of[['x',[O.L+.05,O.RT-.05,...(low?[-1.1]:[])]],['z',[O.BACK+.05,O.END-.05,O.GLASS,...(low?[-1.5,1.5,-4.5]:[])]]]){
      const was=a=='x'?x:z;
      for(const w of l)if((was-w)*(p[a]-w)<=0&&was!=p[a]&&(a=='x'?w!=-1.1||z<0&&z>-1.5:w<=-9||w==O.END-.05||x<-1.1)){p[a]=was;q.v[a]*=-.35;q.w.multiplyScalar(-.6);hit(q)}
    }
    const g=under(p.x,p.z)||.014,f=g+q.r; // the carpet lies a little higher than the floor
    if(p.y<f&&p.y>f-.3){
      p.y=f;
      if(q.v.y<-1)hit(q);
      q.v.y*=-.32;
      q.v.x*=.6;
      q.v.z*=.6;
      q.w.multiplyScalar(.5);
      if(Math.abs(q.v.y)<.35){
        eE.copy(q.o.rotation).reorder('YXZ');
        const a=Math.round(eE.x/PI),b=Math.round(eE.z/PI);
        q.to=qE.setFromEuler(eE.set(a*PI,eE.y,b*PI,'YXZ')).clone();
        q.low=g+.002+((a+b)%2?q.top:0);
        q.flat=.01
      }
    }
  }
}
function hit(q){if(q.end&&q.n++<4)SOUND.play('clatter')}
function crack(){pic.broken[0].o.visible=true;pic.desk[0].o.visible=false;SOUND.play('smash');shake=.5}
const capO=new T.Object3D,caps=[];
function pop(n){
  for(let i=0;i<n&&caps.length<40;i++){
    const o=new T.Object3D;
    o.position.set(-2.5+(R()-.5)*.38,O.DESKY+.045,-.93+(R()-.5)*.12);
    caps.push(o);
    toss(o,new T.Vector3((R()-.5)*2.4,1.6+R()*2.2,(R()-.2)*2),new T.Vector3(R()*20-10,R()*20-10,R()*20-10),.008)
  }
}
function capStep(){
  for(let i=0;i<40;i++){
    const o=caps[i]||capO;
    if(!caps[i])o.position.y=-9;
    o.updateMatrix();
    m.caps.setMatrixAt(i,o.matrix)
  }
  m.caps.instanceMatrix.needsUpdate=true
}

/* ---- paper ---- it slides through the air on its way down, one way and then the other */
const SHEETS=36,sheets=[];
function paper(n,x,y,z,v=1){
  for(let i=0;i<n;i++){
    const o=new T.Object3D;
    o.position.set(x+(R()-.5)*.2,y,z);
    sheets.push({o,v:new T.Vector3((R()-.5)*2.6*v,(1+R()*1.6)*v,-(.2+R()*1.6)*v),a:R()*PI*2,s:R()*PI*2,w:R()*4-2,y:0});
    if(sheets.length>SHEETS)sheets.shift()
  }
}
function paperStep(dt){
  for(let i=0;i<SHEETS;i++){
    const q=sheets[i],o=q?q.o:capO;
    if(!q)o.position.y=-9;
    else if(!q.down){
      const p=o.position,k=Math.exp(-dt*2.2);
      q.v.multiplyScalar(k);
      q.v.y-=dt*2.4;
      q.s+=dt*4;
      q.a+=q.w*dt;
      const s=Math.sin(q.s);
      p.x=clamp(p.x+(q.v.x+Math.cos(q.a)*s*.55)*dt,O.L+.2,p.z>0?.9:-1.3);
      p.z=clamp(p.z+(q.v.z-Math.sin(q.a)*s*.55)*dt,-1.4,1.34);
      p.y+=(q.v.y+Math.abs(s)*.25)*dt;
      // never in front of your eyes: whatever comes too close slides past, below and to the side
      const dx=p.x-me.x,dy=p.y-me.y+.35,dz=p.z-me.z,far=Math.hypot(dx,dy,dz);
      if(far<1.05){const e=Math.min(1,dt*9)*(1.05/Math.max(far,.1)-1);p.x+=dx*e;p.y+=(dy-.3)*e;p.z+=dz*e}
      o.rotation.set(s*.5,q.a,Math.cos(q.s)*.35+(q.v.y>0?q.v.y*.5:0));
      const f=(under(p.x,p.z)||.014)+.004+i*.0011;
      if(p.y<f){p.y=f;q.down=1;o.rotation.set(0,q.a,0)}
    }
    o.updateMatrix();
    m.sheets.setMatrixAt(i,o.matrix)
  }
  m.sheets.instanceMatrix.needsUpdate=true
}

/* ---- the rage ---- */
let did={},go={},tip=null;
const RAGE=[['screen','Kick the computer',3],['printer','Kick the printer',2],['chair','Kick over the chair',1]];
function list(){
  $('ofList').replaceChildren(...RAGE.map(([k,t,n])=>{
    const e=document.createElement('li');
    e.className=did[k]>=n?'done':'';
    e.textContent=n>1?`${t}  ${Math.min(did[k],n)} of ${n}`:t;
    return e
  }))
}
const face3=()=>new T.Vector3(-Math.sin(me.yaw)*Math.cos(me.pit),Math.sin(me.pit),-Math.cos(me.yaw)*Math.cos(me.pit));
// you kick the computer three times: the keyboard goes, the screen cracks, and then all of it leaves over the wall of the cubicle.
// No hands anywhere in here (Tyler, Dec 31 2026: "we've gone in circles on that ... he can kick the computer too")
let jolt=0,gone=0;
const SPIN=new T.Vector3(-1.9,.5,.7);
function boot(){
  if(!legs.kick([-2.5,1,-1.2],()=>{
    const n=++did.screen;
    shake=.35+n*.15;
    jolt=1;
    pop(4+n*4);
    SOUND.play('clatter');
    if(n==1){
      for(const[i,s]of[['keyL',-1],['keyR',1]])toss(m[i],new T.Vector3(s*(.8+R()),2,.7),new T.Vector3(R()*4-2,s*3,s*5),.02,1,.038);
      SOUND.play('smash')
    }else if(n==2){
      crack();
      toss(m.stapler,new T.Vector3(1.5,2.6,.6),new T.Vector3(14,6,3),.02,1,.075)
    }else{
      gone=.001;
      SOUND.play('smash');
      SOUND.play('whoosh')
    }
    list()
  }))return;
  SOUND.play('whoosh')
}
function screenStep(dt){
  const o=m.screen,[x,y,z]=P.screen.at;
  jolt=Math.max(0,jolt-dt*1.6);
  if(!gone){ // it rocks on its foot, and leans a bit further back every time
    o.rotation.set(-.07*(did.screen||0)-.3*jolt*Math.sin(jolt*13),.05*(did.screen||0)*Math.sin(3),.1*jolt*Math.sin(jolt*21));
    o.position.set(x,y+.05*Math.abs(Math.sin(jolt*9))*jolt,z);
    return
  }
  if(gone>=1)return;
  const was=gone,t=gone=Math.min(1,gone+dt*.85);
  o.position.set(x-.25*t,y*(1-t)+4.6*t*(1-t)+.03,z-1.55*t**1.5);
  if(t<.5)me.pit+=(.12-me.pit)*Math.min(1,dt*5); // your eyes follow it
  o.rotation.set(SPIN.x*t*2,SPIN.y*t,SPIN.z*t);
  if(was<1&&t>=1){SOUND.play('crash');shake=.6}
}
function topple(){
  const p=m.chair.position;
  if(!legs.kick([p.x,.66,p.z],()=>{
    tip={t:0,a:Math.atan2(p.x-me.x,p.z-me.z),x:p.x,z:p.z,y:m.chair.rotation.y};
    did.chair=1;
    SOUND.play('clatter');
    shake=.35;
    list()
  }))return;
  SOUND.play('whoosh')
}
// the first kick only makes it angry. The second one sends it off its cabinet
let fall=0,rock=0;
function jam(){
  const[x,y,z]=P.printer.at;
  if(!legs.kick([x,y+.12,z-.2],()=>{
    did.printer++;
    screen(did.printer);
    shake=.45;
    SOUND.play('clatter');
    SOUND.play('smash');
    rock=1;
    paper(did.printer>1?18:9,x+.04,y+.2,z-.26);
    if(did.printer>1){fall=.001;go.last=clock+1.9}
    list()
  }))return;
  SOUND.play('whoosh')
}
function printerStep(dt){
  const o=m.printer,[x,y,z]=P.printer.at;
  rock=Math.max(0,rock-dt*1.5);
  if(!fall){o.rotation.set(-.2*rock*Math.sin(rock*14),0,.09*rock*Math.sin(rock*22));o.position.y=y+.05*Math.abs(Math.sin(rock*9))*rock;return}
  const was=fall;
  fall=Math.min(1,fall+dt*1.5);
  const t=fall,k=Math.min(1,t/.6),b=t>.6?Math.sin((t-.6)/.4*PI)*.05:0;
  o.position.set(x+.2*ss(0,.7,k)+.16*k,mix(y,.262,k*k)+.16*Math.sin(k*PI)*(1-k)+b,z-.05*k);
  o.rotation.set(0,.25*k,-PI/2*ss(.15,1,k)-b*1.5);
  if(was<.6&&t>=.6){SOUND.play('crash');shake=.7;paper(7,x+.5,.35,z-.1,.7)}
  // and now, of course, it works
  if(go.last&&clock>go.last){go.last=0;leaf=.001;SOUND.play('switch');SOUND.play('whoosh')}
}
// the one page it had in it: it sails out over the printer and lands on the floor, face up. Never in front of your eyes (Tyler)
let leaf=0;
const screen=n=>{const p=pic.jam[0];p.q.say(p.x,...p.q.px,n);p.t.needsUpdate=true};
function leafStep(dt){
  const o=pic.page[0].o;
  if(!leaf){o.position.y=-9;return}
  const was=leaf;
  leaf+=dt;
  const k=Math.min(1,leaf/1.9),[x,,z]=P.printer.at,sway=Math.sin(k*PI*3)*(1-k);
  o.position.set(mix(x+.35,x-.12,k)+.12*sway,mix(.45,.06,k*k)+.4*Math.sin(k*PI),mix(z-.25,z-.8,k));
  o.rotation.set(-PI/2+.5*sway,mix(1.6,PI-.25,k),.3*sway);
  if(was<1.9&&leaf>=1.9)go.read=1
}
const qT=new T.Quaternion,qY=new T.Quaternion,ax=new T.Vector3,YY=new T.Vector3(0,1,0);
function chairStep(dt){
  if(!tip||tip.t>=1)return;
  const was=tip.t;
  tip.t=Math.min(1,tip.t+dt*1.7);
  const t=tip.t,f=t<.6?(t/.6)**2:1-.12*Math.sin((t-.6)/.4*PI);
  ax.set(Math.cos(tip.a),0,-Math.sin(tip.a));
  m.chair.quaternion.copy(qT.setFromAxisAngle(ax,f*1.5)).multiply(qY.setFromAxisAngle(YY,tip.y));
  m.chair.position.set(clamp(tip.x+Math.sin(tip.a)*.35*t,-3.2,-1.7),.27*f,clamp(tip.z+Math.cos(tip.a)*.35*t,-.4,.85));
  if(was<.6&&t>=.6){SOUND.play('crash');shake=.6}
}
let doorA=0,doorTo=0,lift=0,liftTo=0;
function kick(){legs.kick([.1,1.02,O.GLASS+.03],()=>{doorTo=-1.75;go.door=1;SOUND.play('crash');shake=.7})}

/* ---- the story ---- */
const wait=function*(s){for(let t=0;t<s;t+=go.dt)yield};
const close=n=>{cam.near=n;cam.updateProjectionMatrix()}; // how close to your eyes the picture begins
const until=function*(f){while(!f())yield};
let voice=null;
function sound(t,vol=1){ // a recorded line. Gives a function that says whether it is over
  voice=null;
  const guess=.8+t.length*.05,t0=clock;
  if(!SOUND.on||VOICE.mode!='on')return()=>clock-t0>guess;
  const a=voice=new Audio(VOICE.clip(t));
  let over=false,bad=false;
  a.volume=vol;
  a.onended=()=>over=true;
  a.onerror=()=>bad=true;
  const p=a.play();
  if(p)p.catch(()=>bad=true);
  return()=>over||bad&&clock-t0>guess||clock-t0>guess*2+3
}
function*says(t,vol,c=boss,name='Jerry'){
  show(name,t);
  const over=sound(t,vol);
  if(c){
    const v=voice,t0=clock,f=VOICE.clip(t);
    c.talk=clock+99;
    // the lips follow the recording, a hair early because the face takes a moment. Without sound they go by the clock
    c.lips=()=>LIPS.at(f,(v&&v==voice&&v.currentTime>0?v.currentTime:clock-t0)+.05)
  }
  yield*until(over);
  if(c)c.talk=0,c.lips=null;
  yield*wait(.35);
  show()
}
const aboard=()=>me.z>O.END+.62;
function*unless(f,g){ // g, dropped as soon as f is true
  while(!f()&&!g.next().done)yield
}
function*thinks(t,s=2.2){show('',t);yield*wait(s);show()}
function*face(x,z,y=1.5,s=1){ // your head turns, then it is yours again
  const y0=me.yaw,p0=me.pit;
  for(let t=0;t<s;t+=go.dt){
    const a=Math.atan2(me.x-x,me.z-z),d=Math.atan2(Math.sin(a-y0),Math.cos(a-y0)),k=ss(0,1,t/s);
    me.yaw=y0+d*k;
    me.pit=mix(p0,Math.atan2(y-me.y,Math.hypot(x-me.x,z-me.z)),k);
    yield
  }
}
const CALM=['Breathe.','It\'s fine. This is fine.','Think of the dental plan.','There is no dental plan.','Count to ten. One. Two. Two weeks.','Train my own replacement?','Two. Weeks.','He checked with HIMSELF.','Happy place. Happy place. It\'s the sea.','I made that slide at 3 a.m.'];
function*temper(){
  const bar=$('ofBar'),u=bar.querySelector('u'),n=bar.querySelector('span');
  let v=1,t=0,k=0,next=0;
  bar.hidden=false;
  n.textContent=coarse?'Tap, tap, tap!':'Click as fast as you can!';
  hits=0;
  while(v>0){
    t+=go.dt;
    v=Math.min(1,v-(.1+.045*t)*go.dt+hits*.05*Math.max(.15,1-t/8));
    k+=hits;
    // the faster you click, the more you get to think
    if(t>next+2.6||k>=5&&t>next+1.1){k=0;next=t;show('',CALM[temper.i++%CALM.length])}
    hits=0;
    rage=1-v;
    shake=Math.max(shake,rage*rage*.12);
    u.style.width=Math.max(0,v*100)+'%';
    bar.style.transform=`translateX(-50%) translate(${(R()-.5)*rage*9}px,${(R()-.5)*rage*9}px)`;
    yield
  }
  bar.classList.add('gone');
  show()
}
// from black into the next place, once whoever is in it has arrived
function*enter(n,who,title){
  $('ofCard').innerHTML='<p>'+title+'</p>';
  const t=clock;
  stage(n);
  go.look=go.line=go.who=null;
  go.up=1;
  goal('');
  yield*until(()=>folk[who]||clock-t>12);
  yield*wait(Math.max(0,1.3-clock+t));
  $('ofCard').textContent='';
  $('ofFade').className='';
  go.look=1;
  return folk[who]
}
function*black(){
  $('ofFade').className='on';
  goal('');
  yield*wait(1.25)
}
function*aloud(t,low='low'){ // your own voice. The words stay up for as long as you say them
  const e=$('ofBig'),over=sound(t),t0=clock;
  big(t,low+' stay');
  yield*until(()=>clock-t0>.6&&over());
  e.className='';
  yield*wait(.3)
}
function*tell(t,k=0){ // something you say, when you are ready to. k: how angry
  go.line=t;
  yield*until(()=>!go.line);
  goal('');
  shake=k;
  red=k*1.2;
  punch=.35+k*.5;
  yield*aloud(t)
}
function*bank(){
  const B=SETS.bank,W=OFFICETALK.teller,c=yield*enter('bank','teller','The bank'),ask=(t,q)=>says(t,q,c,'Teller');
  if(c){c.p.set(B.TELLER[0],UP,B.TELLER[1]);c.yaw=0;c.you=YOU;c.mood=[.7,.2,0,.1]}
  go.who={x:0,z:-1.2};
  goal('Take out your savings');
  yield*tell(OFFICETALK.you.all);
  if(c)c.mood=[.3,.9,0,0];
  yield*ask(W.all);
  yield*tell(OFFICETALK.you.boat);
  if(c)c.mood=[.95,.4,0,.1];
  yield*ask(W.boat);
  // all of it: four bundles
  m.cash.visible=true;
  SOUND.play('till');
  for(let t=0;t<.6;t+=go.dt){m.cash.position.z=mix(B.TILL-.45,B.TILL+.2,ss(0,.6,t));yield}
  go.take={at:()=>m.cash.position,n:'Take your money'};
  goal('Take your money');
  yield*ask(W.fee);
  yield*until(()=>!go.take);
  yield*wait(.35);
  yield*black()
}
function*pier(){
  const B=SETS.pier,W=OFFICETALK.dealer,Y=OFFICETALK.you,c=yield*enter('pier','dealer','The boat dealer'),ask=(t,q)=>says(t,q,c,'Hank');
  pic.price[0].q.sold(pic.price[0],false);
  if(c){c.p.set(B.DEALER[0],UP,B.DEALER[1]);c.yaw=B.DEALER[2];c.you=YOU;c.mood=[.9,.4,0,0]}
  go.who={x:B.DEALER[0],z:B.DEALER[1]};
  SOUND.play('gull');
  goal('Talk to the man about a boat');
  const close=n=>()=>Math.hypot(me.x-B.DEALER[0],me.z-B.DEALER[1])<n;
  yield*until(close(7));
  if(c)c.wave=clock+2;
  yield*ask(W.hey);
  // no speeches: he asks, you pay, it's yours (Tyler, Dec 28 2026)
  yield*until(close(3.4));
  if(c)c.mood=[1,.6,0,0];
  yield*ask(W.much);
  yield*tell(Y.savings);
  SOUND.play('till');
  pic.price[0].q.sold(pic.price[0],true);
  if(c)c.mood=[1,.7,0,0];
  yield*ask(W.sold);
  if(c)c.wave=clock+4;
  goal('Get on your boat');
  yield*until(()=>me.z<B.END+.62&&Math.abs(me.x-B.ON)<.75);
  yield*black()
}
// you drive your own boat out to sea while the radio talks (js/game/drive.js)
function*drive(){
  if(here!='pier')stage('pier');
  close(.12); // nothing at the wheel is closer, and houses far off stay calm
  m.pierropes.visible=false;
  $('ofCard').textContent='';
  DRIVE.start(air,places.pier,sea);
  Object.assign(me,{yaw:DRIVE.at.h+PI,pit:-.17,jx:0,jy:0});
  go.motor=1;
  go.there=0;
  if(folk.dealer)Object.assign(folk.dealer,{wave:clock+12,mood:[1,.7,0,0]});
  yield*wait(.7);
  $('ofFade').className='';
  goal(coarse?'Drive to the gold light. Slide left or right to steer':'Drive to the gold light. A and D to steer, W to go faster');
  yield*wait(3.2);
  SOUND.play('tune');
  show('Radio','Kssshhh...');
  yield*wait(1.1);
  for(const i in OFFICETALK.radio){
    yield*says(OFFICETALK.radio[i],1,null,'Radio');
    yield*wait(.7)
  }
  yield*until(()=>DRIVE.at.there||DRIVE.at.t>75);
  yield*aloud(OFFICETALK.you.hum);
  yield*wait(.6);
  yield*black();
  go.motor=0;
  $('ofWay').hidden=true;
  goal('');
  DRIVE.stop();
  m.pierropes.visible=true;
  close(.03)
}
const broken=()=>RAGE.every(([k,,n])=>did[k]>=n);
function*play(){
  // 4:52 on a Tuesday
  goal('');
  $('ofCard').innerHTML='<p>Tuesday, 4:52 p.m.</p>';
  yield*wait(1.4);
  $('ofCard').textContent='';
  $('ofFade').className='';
  go.look=1;
  yield*wait(.6);
  yield*thinks('Fourteen versions. Jerry has to like this one.',2.2);
  yield*until(()=>boss||clock>60);
  // Jerry
  const c=boss;
  if(c){c.p.set(.45,UP,-4);c.yaw=0;c.way=[[.4,.2],[-1.02,.62]]}
  yield*wait(1.3);
  SOUND.play('knock');
  show('Jerry',J.hey);
  yield*face(-1.0,.62,1.5,1);
  if(c){c.you=YOU;c.mood=[.8,.35,0,.05]}
  yield*says(J.hey);
  if(c)c.mood=[.15,.5,.25,.1];
  yield*says(J.deck);
  if(c)c.mood=[.45,.1,0,.15];
  yield*says(J.cut);
  yield*says(J.pay);
  if(c)c.mood=[.9,.6,0,0];
  yield*says(J.train);
  if(c){c.you=null;c.wave=clock+1.6;c.mood=[.9,.4,0,0]}
  yield*says(J.bye);
  if(c)c.way=[[.3,.4],[.35,-8.6],[.1,-10.1],[.25,-12.2],[-1.6,-12.2]];
  // the bar
  yield*wait(.7);
  yield*face(-2.4,-1.1,.95,.9);
  yield*temper();
  $('ofBar').hidden=true;
  yield*aloud(OFFICETALK.you.what);
  shake=1;
  red=1;
  SOUND.play('crash');
  yield*aloud(OFFICETALK.you.no,'');
  // up from the chair, and nothing on this desk is safe
  me.sit=false;
  go.up=1;
  const ch=m.chair.position.clone(),x0=me.x,z0=me.z;
  for(let t=0;t<.6;t+=go.dt){const k=ss(0,.6,t);m.chair.position.set(mix(ch.x,-2.9,k),0,mix(ch.z,.78,k));m.chair.rotation.y=PI+k*.7;me.x=mix(x0,-2.35,k);me.z=mix(z0,-.2,k);yield}
  did={screen:0,printer:0,chair:0};
  list();
  $('ofList').hidden=false;
  blocks.add('cube');
  // Nora comes over to see who is shouting
  if(folk.nora)Object.assign(folk.nora,{way:[[.5,2.3]],you:YOU,mood:[.1,.8,0,0]});
  yield*until(broken);
  blocks.delete('cube'); // at once: nothing is left to break, so nothing holds you here
  yield*until(()=>go.read);
  yield*wait(1);
  $('ofList').hidden=true;
  if(c){c.way=[];c.p.set(-1.6,UP,-12.0);c.yaw=0;c.pose='sit'}
  goal('Now find Jerry');
  yield*until(()=>me.x>-.75);
  goal('');
  go.yell=1;
  yield*until(()=>go.yell==2);
  sound(OFFICETALK.yell.jerry);
  big('JERRY!');
  shake=1.2;
  red=.45;
  punch=1;
  flick=1.5;
  yield*wait(1.7);
  show('Jerry',J.shut);
  yield*says(J.shut,.5);
  goal('Walk into Jerry\'s office');
  yield*until(()=>go.door);
  goal('');
  yield*wait(.6);
  if(c){c.you=YOU;c.mood=[-.2,.6,.4,.05];c.pose='stand';c.p.z=-11.95;m.bossChair.position.z=-12.45}
  yield*says(J.oh);
  goal('Tell Jerry');
  const Y=OFFICETALK.you;
  yield*tell(Y.quit,.5);
  if(c)c.mood=[-.4,.9,.1,0];
  yield*says(J.who);
  yield*tell(Y.sea,.5);
  if(c)c.mood=[-.4,.6,.4,.1];
  for(const t of[Y.jerry,Y.fire]){shake=.6;punch=.7;red=.7;yield*aloud(t)}
  yield*says(J.sea);
  // your badge, on his desk
  m.badge.visible=true;
  m.badge.position.set(me.x,me.y-.25,me.z).addScaledVector(face3(),.3);
  {const to=new T.Vector3(-1.5,.9,-11),v=to.sub(m.badge.position).multiplyScalar(2);v.y+=2.2;toss(m.badge,v,new T.Vector3(0,9,0),.004,1)}
  try{localStorage.setItem(SEEN,'1')}catch(e){}
  skipSign();
  red=0;
  goal('Leave. Take the elevator');
  yield*until(()=>me.z>-8.3);
  if(c)c.mood=[-.2,.8,.2,0];
  yield*says(J.last,.6);
  const n=folk.nora;
  // Nora has called it for you: nothing to press, and it opens while you walk up (Tyler: it "took a while")
  yield*until(()=>me.z>-4.6);
  go.press=clock+.6;
  if(n){
    n.mood=[.7,.45,0,0];
    yield*until(()=>me.z>-2.6);
    yield*unless(aboard,says(OFFICETALK.nora.quit,1,n,'Nora'));
    if(!aboard()){
      n.mood=[1,.3,0,.05];
      n.wave=clock+3;
      yield*unless(aboard,says(OFFICETALK.nora.bye,1,n,'Nora'))
    }
    n.talk=0;
    show()
  }
  yield*until(aboard);
  goal('');
  yield*wait(.3);
  blocks.add('lift');
  liftTo=0;
  yield*wait(.9);
  // black as the doors close: the bank and the boat dealer come in here
  SOUND.play('ding');
  $('ofFade').className='on';
  yield*wait(1.3);
  yield*bank();
  yield*pier();
  yield*drive();
  end()
}
function floor(n){
  const{x,t,q}=pic.floor[0],[W,Q]=q.px;
  x.fillStyle='#160c08';
  x.fillRect(0,0,W,Q);
  x.fillStyle='#ff8a4a';
  x.font='700 74px Saira,Arial,sans-serif';
  x.textAlign='center';
  x.fillText((n==14?'':'▼ ')+n,W/2,Q*.78);
  t.needsUpdate=true
}

/* ---- starting and stopping ---- */
let was=null;
// b: what to do afterwards, when it is played from the main menu. No game is touched then, and it can always be left
function begin(b){
  if(on&&!b)return;
  if(on)halt();
  if(!sc)make();
  back=b||null;
  if(!back)due=true; // until it is over: a save made in here starts here again
  on=true;
  fx.of=sc;
  // close up, nothing may be cut open by the edge of the picture, and nothing may dissolve
  was=[U.uRoom.value,U.uHome.value,cam.near,U.uFade.value.clone()];
  U.uFade.value.set(.01,.02);
  close(.03);
  clock=shake=punch=flick=rage=red=hits=doorA=doorTo=lift=liftTo=steps=0;
  temper.i=0;
  fly.length=caps.length=sheets.length=0;
  fall=rock=leaf=jolt=gone=0;
  screen(0);
  blocks.clear();
  did={};
  go={dt:0,n:0};
  tip=focus=null;
  legs.reset();
  for(const n in P)if(P[n].mk&&m[n]){m[n].position.set(...(P[n].at||[0,-9,0]));m[n].rotation.set(0,0,0);m[n].visible=true}
  m.stapler.rotation.y=.5;
  m.mug.rotation.y=.7;
  m.chair.rotation.y=PI;
  m.badge.visible=false;
  pic.broken[0].o.visible=false;
  pic.desk[0].o.visible=true;
  floor(14);
  Object.assign(me,{x:-2.5,z:-.16,y:1.2,eye:1.2,yaw:0,pit:-.1,sit:true,jx:0,jy:0});
  me.v.set(0,0,0);
  for(const k in K)K[k]=0;
  stage('office');
  keysOff();
  VOICE.hush();
  $('msg').hidden=true;
  ui.hidden=false;
  document.body.classList.add('office');
  $('ofFade').className='on now';
  $('ofCard').textContent='';
  $('ofBar').className='';
  for(const n of['ofBar','ofList','ofSay'])$(n).hidden=true;
  goal('');
  skipSign();
  SOUND.quiet();
  lock();
  it=play()
}
const may=()=>!!back||seen()||G.dev;
const skipSign=()=>{
  $('ofSkip').hidden=!may();
  $('ofSkip').textContent=(coarse?'':'X: ')+(back?coarse?'Main menu':'main menu':coarse?'Skip':'skip the office')
};
function end(){
  const b=back;
  if(!b)due=false;
  halt();
  if(b)b();else save()
}
// off the screen, without saving: also when another game is opened halfway
function halt(){
  on=false;
  if(DRIVE.on)DRIVE.stop();
  $('ofWay').hidden=true;
  back=null;
  it=null;
  fx.of=null;
  if(voice)voice.pause();
  voice=null;
  CAST.away();
  [U.uRoom.value,U.uHome.value,cam.near]=was;
  U.uFade.value.copy(was[3]);
  document.body.classList.remove('office');
  ui.classList.add('out'); // the boat comes up out of the dark
  setTimeout(()=>{ui.classList.remove('out');ui.hidden=!on},1500);
  size();
  shR=0;
  dirtyShadow=true;
  keysOff()
}
$('ofSkip').onclick=()=>on&&may()&&end();
const again=document.createElement('button');
again.id='mOffice';
again.textContent='Play the office again';
again.onclick=()=>{$('menu').hidden=true;begin()};
$('mShow').after(again);
const hideS=SOUND.hide;
SOUND.hide=h=>{hideS(h);if(on&&voice&&!voice.ended)h?voice.pause():voice.play().catch(()=>{})};

/* ---- hands and feet ---- they are heard before the rest of the game, and only here */
function use(){
  hits++;
  if(go.yell==1){go.yell=2;return}
  if(go.line){if(near())go.line=null;return}
  if(go.take){if(focus==go.take){go.fly={t:0,p:m.cash.position.clone()};go.take=null;SOUND.play('grab')}return}
  if(focus)focus.f()
}
const near=()=>go.who?Math.hypot(me.x-go.who.x,me.z-go.who.z)<2.4:boss?Math.hypot(me.x-boss.p.x,me.z-boss.p.z)<2.5:me.z<-9.6;
function turn(dx,dy,k){
  if(!go.look)return;
  me.yaw-=dx*k;
  me.pit=clamp(me.pit-dy*k,-1.3,1.2)
}
const busy=()=>on&&!SAVES.paused();
const take=(n,f)=>addEventListener(n,e=>{if(busy())f(e)},true);
take('keydown',e=>{
  if(/^F\d+$/.test(e.code))return;
  e.stopImmediatePropagation();
  if(e.code=='Space'||e.code=='Tab'||e.code.startsWith('Arrow'))e.preventDefault();
  if(!K[e.code]&&!e.repeat){
    if(['KeyE','Space','Enter'].includes(e.code))use();
    if(e.code=='KeyX'&&may())return end()
  }
  K[e.code]=1
});
addEventListener('keyup',e=>{K[e.code]=0;if(busy())e.stopImmediatePropagation()},true);
addEventListener('blur',()=>{for(const k in K)K[k]=0});
const fingers=new Map;
take('mousemove',e=>{if(!locked())return;e.stopImmediatePropagation();turn(clamp(e.movementX,-150,150),clamp(e.movementY,-150,150),.0022)});
take('pointerdown',e=>{
  if(e.target!=cv)return;
  e.stopImmediatePropagation();
  lastPtr=e.pointerType;
  const mouse=e.pointerType=='mouse';
  if(mouse&&locked())return use();
  if(mouse)lock();
  const stick=!mouse&&!me.sit&&e.clientX<innerWidth*.45;
  fingers.set(e.pointerId,{x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY,t:performance.now(),stick});
  if(!stick&&!$('ofBar').hidden)use()
});
take('pointermove',e=>{
  const p=fingers.get(e.pointerId);
  if(!p||locked())return;
  e.stopImmediatePropagation();
  const dx=e.clientX-p.x,dy=e.clientY-p.y;
  p.x=e.clientX;
  p.y=e.clientY;
  if(Math.hypot(p.x-p.sx,p.y-p.sy)>9)p.moved=true;
  if(!p.moved)return;
  if(!p.stick)return turn(dx,dy,e.pointerType=='mouse'?.004:.0062);
  let x=p.x-p.sx,y=p.y-p.sy;
  const l=Math.hypot(x,y);
  if(l>52){x*=52/l;y*=52/l}
  me.jx=x/52;
  me.jy=-y/52;
  joyAt(p.sx,p.sy,x,y)
});
for(const n of['pointerup','pointercancel'])addEventListener(n,e=>{
  const p=fingers.get(e.pointerId);
  if(!p)return;
  fingers.delete(e.pointerId);
  if(p.stick){me.jx=me.jy=0;$('joy').hidden=true}
  if(!busy())return;
  e.stopImmediatePropagation();
  if(n=='pointerup'&&!p.moved&&performance.now()-p.t<450&&$('ofBar').hidden)use()
},true);

/* ---- every frame ---- */
function free(x,z){
  const r=.26;
  for(const[a,b,c,d]of(SETS[here]||O).walls)if(x>a-r&&x<b+r&&z>c-r&&z<d+r)return false;
  if(here!='office')return true;
  if(blocks.has('cube')&&x>-1.3&&z>-.1&&z<1.5)return go.shut=1,false;
  if((lift<.8||blocks.has('lift'))&&Math.abs(x)<.7&&z>O.END-r&&z<O.END+.1+r)return false;
  if(doorA>-.9&&Math.abs(x)<.6&&z>O.GLASS-r&&z<O.GLASS+r)return false;
  return!(!me.sit&&go.up&&m.chair&&Math.hypot(x-m.chair.position.x,z-m.chair.position.z)<.42&&inCube(x,z)&&!did.chair)
}
// at the wheel: the same keys, or the thumb stick. Your head turns with the boat
function helm(dt){
  const f=clamp((K.KeyW||K.ArrowUp?1:0)-(K.KeyS||K.ArrowDown?1:0)+me.jy,-1,1),r=clamp((K.KeyD||K.ArrowRight?1:0)-(K.KeyA||K.ArrowLeft?1:0)+me.jx,-1,1);
  me.yaw+=DRIVE.step(dt,clock,Math.abs(r)>.15?-r:0,Math.abs(f)>.4?Math.sign(f):0);
  air.updateWorldMatrix(true,false);
  DRIVE.eye(va);
  me.x=va.x;
  me.y=va.y-UP;
  me.z=va.z;
  focus=null
}
// the sign over the gold light: how far, and an arrow at the edge of the screen when you look somewhere else
function waySign(){
  const e=$('ofWay'),a=DRIVE.at;
  if(a.there&&!go.there){go.there=1;goal('You made it');SOUND.play('ding')}
  if(e.hidden=a.t<1.5||!!a.there)return;
  va.set(DRIVE.SPOT[0],UP+4+a.d*.035,DRIVE.SPOT[1]).applyMatrix4(cam.matrixWorldInverse);
  const back=va.z>-1,s=innerHeight/2/Math.tan(cam.fov*PI/360)/Math.max(1,-va.z),W=innerWidth/2-Math.min(90,innerWidth*.17);
  const x=back?Math.sign(va.x||1)*W:clamp(va.x*s,-W,W),y=back?0:clamp(-va.y*s,-innerHeight*.2,innerHeight*.12);
  const side=back||Math.abs(va.x*s)>W?Math.sign(x):0;
  e.style.transform=`translate(-50%,-100%) translate(${(innerWidth/2+x).toFixed(1)}px,${(innerHeight/2+y).toFixed(1)}px)`;
  const t=side<0?'left':side>0?'right':'';
  if(e.dataset.to!=t)e.dataset.to=t;
  const d=toFeet(Math.max(5,a.d),20);
  if(e.lastChild.textContent!=d)e.lastChild.textContent=d
}
function walk(dt){
  const f=clamp((K.KeyW||K.ArrowUp?1:0)-(K.KeyS||K.ArrowDown?1:0)+me.jy,-1,1),r=clamp((K.KeyD||K.ArrowRight?1:0)-(K.KeyA||K.ArrowLeft?1:0)+me.jx,-1,1),s=Math.sin(me.yaw),c=Math.cos(me.yaw);
  wish.set(c*r-s*f,0,-s*r-c*f);
  if(wish.lengthSq()>1)wish.normalize();
  wish.multiplyScalar(me.sit||!go.up?0:K.ShiftLeft||K.ShiftRight?3.6:2.5);
  me.v.lerp(wish,footing(me.v,wish.x,wish.z,dt));
  go.shut=0;
  const stuck=!free(me.x,me.z),n=Math.max(1,Math.ceil(me.v.length()*dt/.05));
  for(let i=0;i<n;i++)for(const a of['x','z']){
    const o=me[a];
    me[a]+=me.v[a]*dt/n;
    if(!stuck&&!free(me.x,me.z)){me[a]=o;me.v[a]*=.2}
  }
  if(go.shut&&wish.x>.5&&!(hush>clock)){hush=clock+4;show('','Not yet. Something here still needs breaking.');go.note=clock+2.2}
  if(go.note&&clock>go.note){go.note=0;show()}
  const sp=me.v.length();
  steps+=sp*dt;
  me.eye=mix(me.eye,me.sit?1.2:1.62,Math.min(1,dt*5));
  me.y=me.eye+Math.abs(Math.sin(steps*4.2))*.022*Math.min(1,sp/2)
}
function aim(){
  let best=null,most=.86;
  for(const q of here!='office'?go.take?[go.take]:[]:go.up?spots:[]){
    if(q==go.take);
    else if(q.id=='door'?go.door||!go.yell||go.yell<2:!(did[q.id]<RAGE.find(w=>w[0]==q.id)?.[2])||!blocks.has('cube'))continue;
    const a=q.at(),p=a.isVector3?va.copy(a):va.set(...a);
    p.x-=me.x;p.y-=me.y;p.z-=me.z;
    const d=p.length(),k=p.dot(face3())/d;
    if(d<(q.r||2.4)&&k>most){most=k;best=q}
  }
  focus=best;
  const t=go.yell==1?'Yell for Jerry':go.line?near()?`"${go.line}"`:'':best==go.take&&best?best.n:best?best.n():'';
  $('ofUse').textContent=t?`${click()}: ${t}`:'';
  $('ofDot').className=t?'on':''
}
function step(dt){
  go.dt=dt;
  clock+=dt;
  U.uT.value+=dt;
  arrive();
  const r=it&&it.next();
  if(!on||r&&r.done)return;
  if(DRIVE.on)helm(dt);else{walk(dt);aim()}
  for(const n in folk)bossStep(folk[n],dt);
  if(here=='office')for(const n in blobs){
    const p=n=='chair'?m.chair.position:folk[n]&&folk[n].p,o=blobs[n];
    o.visible=n=='chair'?!did.chair:!!p&&p.y>UP-1;
    if(p)o.position.set(p.x,0,p.z)
  }
  flyStep(dt);
  capStep();
  chairStep(dt);
  paperStep(dt);
  printerStep(dt);
  leafStep(dt);
  if(go.press&&clock>go.press){go.press=0;go.button=1;liftTo=1;SOUND.play('ding')}
  if(go.fly){ // the money comes to you
    const c=go.fly,k=c.t+=dt/.45;
    m.cash.position.copy(c.p).lerp(va.set(me.x,me.y-.55,me.z),k*k);
    m.cash.position.y+=.12*Math.sin(PI*Math.min(1,k));
    if(k>=1){m.cash.visible=false;m.cash.position.copy(c.p);go.fly=null}
  }
  const d0=doorA;
  doorA+=(doorTo-doorA)*Math.min(1,dt*9);
  m.door.rotation.y=-doorA;
  lift=clamp(lift+Math.sign(liftTo-lift)*dt*.9,0,1);
  const e=ss(0,1,lift)*.62;
  m.liftL.position.x=-.33-e;
  m.liftR.position.x=.33+e;
  shake=Math.max(0,shake-dt*1.6);
  punch=Math.max(0,punch-dt*1.4);
  flick=Math.max(0,flick-dt);
  $('ofRed').style.opacity=Math.min(1,rage*.75*(go.up?0:1)+red*.35);
  screenStep(dt);
  legs.step(dt,me);
  // where you look from
  const s=shake*.035;
  cam.position.set(me.x+(R()-.5)*s,UP+me.y+(R()-.5)*s,me.z+(R()-.5)*s);
  cam.rotation.set(me.pit+legs.nod+(R()-.5)*s*.5,me.yaw+(R()-.5)*s*.5,(R()-.5)*s*.8,'YXZ');
  const fov=(innerWidth<innerHeight?80:68)-punch*punch*16;
  if(Math.abs(cam.fov-fov)>.01){cam.fov=fov;cam.updateProjectionMatrix()}
  cam.updateMatrixWorld();
  if(DRIVE.on)waySign();
  // light: fluorescent, and it flickers when you shout
  const f=flick>0&&Math.sin(clock*47)*Math.sin(clock*31)>.1?.35:1;
  U.uSun.value=0;
  U.uDay.value=1;
  U.uCab.value=1;
  U.uGlow.value=.85*f;
  U.uRoom.value=glow*f;
  U.uHome.value=.05;
  mHull.envMapIntensity=here=='pier'?.45:.12;
  mGlass.envMapIntensity=here=='bank'?.25:.5;
  // the news doesn't stop, and neither does the sea
  if(here=='bank'&&(go.tv=(go.tv||0)-dt)<0){go.tv=coarse||level>2?.2:.1;const q=pic.tv[0];SETS.bank.news(q.x,...q.q.px,clock);q.t.needsUpdate=true}
  if(here=='pier'){
    COAST.thin(level);
    sea.un.uLie.value.y=DRIVE.on?mix(.22,.4,ss(-20,-90,DRIVE.at.z)):.22; // small waves in the harbour
    sea.un.uT.value=clock+40;
    // the coast behind you fades into the haze, so the drive ends where the game begins: on the open sea (Tyler, Dec 31 2026)
    sc.fog.density=DRIVE.on?.0085*ss(-50,-215,DRIVE.at.z):0;
    sc.fog.color.setRGB(.36,.66,.82);
    // and sinks below the horizon, as land does
    const sunk=DRIVE.on?ss(-95,-222,DRIVE.at.z):0;
    for(const o of shore)o.position.y=(o.userData.up??=o.position.y)-76*sunk;
    bill.g.visible=!sunk;
    // the dock is longer than the light's reach, so the light walks along with you
    const sz=Math.round(me.z/2)*2-3,sx=DRIVE.on?Math.round(me.x/2)*2:0,[a,b]=SETS.pier.sun;
    sun2.position.set(a[0]+sx,UP+a[1],a[2]+sz);
    sun2.target.position.set(b[0]+sx,UP,sz);
    sea.sea.position.set(cam.position.x,-UP,cam.position.z);
    sea.sky.position.set(cam.position.x,cam.position.y-UP,cam.position.z);
    SETS.pier.step(clock);
    if(!DRIVE.on){
      air.position.y=SETS.pier.SEA+Math.sin(clock*.9)*.05;
      air.rotation.z=Math.sin(clock*.7)*.012
    }
    air.updateWorldMatrix(true,false);
    sea.un.uBoat.value.copy(air.matrixWorld).invert();
    BOAT.fly(air,clock);
    perch(dt)
  }
  if(go.motor&&(go.putt=(go.putt||0)-dt)<0){go.putt=.16;SOUND.play('putt')}
  if(level<2||++go.n%(level>2?5:3)==0)gl.shadowMap.needsUpdate=true;
  SOUND.update(dt,{on:true,dry:true,depth:0,speed:0,day:1,region:'home',mute:true});
  SOUND.near({})
}
// Bill the toucan rides on Hank's left shoulder. If Hank couldn't be loaded, he runs the place alone from the price board
function perch(dt){
  const c=folk.dealer,j=c&&c.r.cast&&c.r.j.L_UpperArm,g=bill.g;
  if(j&&c.r.g.visible){
    j.updateWorldMatrix(true,false);
    va.setFromMatrixPosition(j.matrixWorld);
    g.position.set(va.x-Math.cos(c.yaw)*.035,va.y-UP+.062,va.z+Math.sin(c.yaw)*.035);
    g.rotation.set(0,c.yaw+.25,0)
  }else{
    g.position.set(1.05,1.37,-1.66);
    g.rotation.set(0,-.18,0)
  }
  bill.step(clock,dt,cam.position)
}
const from=n=>{it=function*(){yield*{bank,pier,drive}[n]()}()}; // for tests: straight to a later part
const test=()=>blocks.add('cube'); // for tests: let the smashing start
return{begin,from,test,end,step,folk,make,me,get bill(){return bill},get legs(){return legs},get on(){return on},get due(){return due},set due(v){if(on)halt();due=v},get scene(){return sc},get boss(){return boss},get go(){return go},get did(){return did},use,K,get parts(){return m},seen}
})();
