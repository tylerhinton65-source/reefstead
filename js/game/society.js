/* ---------- The boat of the Lost Cities Society: far out at sea, with Ada aboard, who trades blueprints for artifacts, and Barnaby, who cleans them ----------
   Tyler, Jan 1 2027: "I vote we add another boat not too far from us that has someone from that society and talk to them about this, and
   have them give us the blueprints". It took the place of a letter at the workshop. A few hours later: "put the boat with the scientist
   person further away, like really far away it should be a trip to get there". So it lies 1,020 m out in the Ember Ridge, over warm water
   and 520 m from the carrier, where Ada sends you next. Ada has a guest bunk, so nobody has to swim home in the cold of the night.
   It is there in every story game (model js/society.js). You climb aboard over the swim step, walk about on deck and in the cabin, and talk to Ada.
   Every pack that is complete opens there (TECH.give in js/game/tech.js), and what you brought stays on the shelves.
   Aboard, D.in is true as on your own boat and VISIT.on says where you are. D.camp is 'visit' then: like in the camp, this is not home.
   The sea is kept out of one boat at a time, the one nearest to you (`mine`: this one).
   What they say: OFFICETALK.ada and OFFICETALK.barnaby in js/lines.js. Saved as `so`: 1 once you have met. */
const VISIT=(()=>{
const K=SOCIETYKIT,W=OFFICETALK.ada,AT={x:346,z:-960,r:2.795},UP=new T.Vector3(0,1,0),TILT=.4;
const SEEN=170,AFAR=420,CLOSE=42,HEAR=14;    // from how far it is drawn, and from above the water, Ada is there, and how far off you can still hear them
const STEP=[1.35,-10.3],LINE=[-2.1,.05,-10.05],BOW=[0,sheerAt(10.5),10.75];
function sheerAt(z){return 1.66+1.15*(z/10.7)**2}
let b=null,g=null,an=[],shelf=null,held='',tie=null,ropes=[],go=null,look=null,steps=0,yaw0=0,mine=false,met=false,on=false;
const me={x:0,z:0,y:0,f:0},m4=new T.Matrix4,inv=new T.Matrix4,small=new T.Matrix4().makeScale(1/K.BIG,1,1/K.BIG);
const qa=new T.Quaternion,qb=new T.Quaternion,eu=new T.Euler(0,0,0,'YXZ'),v1=new T.Vector3,v2=new T.Vector3,sway={y:0,p:0,r:0,w:0};

/* ---- building it: once, the first time a game needs it ---- */
function make(){
  const k=new Kit;
  K.mk(k);
  g=build(bakeKit(k));
  g.rotation.order='YXZ';
  const r=new Kit;
  K.rooms(r);
  const room=build(bakeKit(r));
  room.traverse(o=>{if(o.userData.fine)o.userData.near=1});
  g.add(room);
  for(const d of K.dyn){
    const q=new Kit;
    d.mk(q);
    const m=build(bakeKit(q));
    m.position.set(...d.at);
    g.add(m);
    an.push([m,d.an])
  }
  // a line with lamps hangs down beside the ladder, so you find the way up in the dark
  const q=new Kit,deep=13;
  q.pipe([[0,0,0],[.06,-deep*.4,.03],[-.05,-deep*.7,0],[0,-deep,0]],.03,'#d8c79a');
  for(let i=1;i<=4;i++){
    const y=-i*3;
    q.sp(.16,0,y,0,i%2?'#3aa48f':'#f4f1e8',0,1,.8,1,18);
    q.sp(.075,0,y+.25,0,'#ffcf86',1,1,1.2,1,10);
    q.lamps.push([0,y+.25,0,'#ffcf86',2.2])
  }
  q.la([[0,0],[.16,.02],[.2,.14],[.12,.3],[0,.32]],0,-deep-.1,0,'#8d979a',0,20,8);
  const line=build(bakeKit(q));
  line.position.set(...LINE);
  g.add(line);
  shelf=new T.Group;
  shelf.userData.fine=1;
  g.add(shelf);
  // the anchor chain slants away from the bow
  const s=Math.sin(AT.r),c=Math.cos(AT.r),fx=AT.x+s*12.3,fz=AT.z+c*12.3,ex=fx+s*24,ez=fz+c*24,ey=H(ex,ez),n=new Kit,S=SURFACE.SEA;
  const slant=Array.from({length:9},(_,i)=>{const t=i/8,a=t*t*.35+t*.65;return[mix(fx,ex,a),mix(S-2.5,ey+.2,t),mix(fz,ez,a)]});
  n.pipe(slant,.04,'#5b6568');
  n.at(ex,ey,ez,AT.r,()=>{
    n.st([0,.15,-.3],[0,.3,1],.08,'#3c484c',10);
    for(const a of[-1,1])n.pipe([[0,.25,.95],[a*.35,.3,.8],[a*.55,.55,.45]],.08,'#3c484c')
  });
  tie=new T.Group;
  tie.add(build(bakeKit(n)));
  const e=new Kit;
  e.cy(.03,.03,1,0,.5,0,'#5b6568',0,8);
  const up=build(bakeKit(e));
  up.position.set(fx,S-2.5,fz);
  tie.add(up);
  tie.userData.up=up;
  ropes=[{L:slant.slice().reverse(),r:.1}];
  for(const d of[-7,-2,3,8])ropes.push({L:[[AT.x+s*d,S-1.5,AT.z+c*d],[AT.x+s*d,S+2,AT.z+c*d]],r:4.2})
}
function set(v,s){
  hush();
  quit();
  met=!!(s&&s.so);
  waved=false;
  if(v&&!g)make();
  if(!!b!=!!v&&g){
    scene[v?'add':'remove'](g,tie);
    dirtyShadow=true
  }
  if(!v)for(const id in CREW)if(CREW[id].c)CREW[id].c.r.g.visible=false;
  b=v?{t:'visit',x:AT.x,z:AT.z,r:AT.r,y:SURFACE.SEA,g}:null;
  mine=false;
  if(v){
    float(9,U.uT.value);
    fill()
  }
}
const dump=()=>met?{so:1}:{};

/* ---- what you brought, on the shelves ---- */
const gone=l=>TECH.tree()?TECH.opened(l):met&&TECH.all(l);
function fill(){
  const L=Object.keys(TECH.PACKS).filter(gone),key=L.join();
  if(key==held)return;
  held=key;
  for(const m of shelf.children)m.geometry.dispose();
  shelf.clear();
  let n=0;
  for(const l of Object.keys(TECH.PACKS)){
    const D=PARTS[l].L,k=new Kit;
    if(L.includes(l)){
      D.forEach((d,i)=>{
        k.o=k.m(...K.place(n+i),0,PI*1.5+(i%3-1)*.25,0,.36,.36,.36);
        d.mk(k)
      });
      const m=new T.Mesh(k.geo(),RUINS.m);
      m.userData.fine=1;
      shelf.add(m)
    }
    n+=D.length
  }
}

/* ---- afloat ---- */
const out=(x,y,z,v)=>v.set(x,y,z).applyMatrix4(m4);
const inn=(p,v)=>v.copy(p).applyMatrix4(inv);
function float(dt,t){
  const c=Math.cos(b.r),s=Math.sin(b.r),h=(x,z)=>SURFACE.level(b.x+x*c+z*s,b.z-x*s+z*c,t)-SURFACE.SEA;
  const f=h(0,7.5),a=h(0,-7.5),l=h(2.7,0),r=h(-2.7,0),k=Math.min(1,dt*1.8);
  sway.y=mix(sway.y,(f+a+l+r)/4*.8,k);
  sway.p=mix(sway.p,-(f-a)/15*TILT,k);
  sway.r=mix(sway.r,(l-r)/5.4*TILT*.7+Math.sin(t*.71+2)*.005,k);
  sway.w=Math.sin(t*.083+1)*.05+Math.sin(t*.039)*.04;
  b.y=SURFACE.SEA+sway.y;
  g.position.set(b.x,b.y,b.z);
  g.rotation.set(sway.p,b.r+sway.w,sway.r);
  g.updateMatrixWorld(true);
  m4.copy(g.matrixWorld);
  inv.copy(m4).invert();
  const o=tie.userData.up;
  out(...BOW,v1).sub(o.position);
  o.scale.y=v1.length();
  o.quaternion.setFromUnitVectors(UP,v1.normalize())
}
let wait=0;
function step(dt,t){
  if(!b)return;
  const d=cam.position.distanceTo(g.position);
  const seen=d<(cam.position.y>SURFACE.SEA?AFAR:SEEN);
  g.visible=tie.visible=seen;
  const near=seen&&(!SHIP.b||d<cam.position.distanceTo(SHIP.b.g.position));
  if(near!=mine){
    mine=near;
    SURFACE.uni.uShip.value=mine||SHIP.b?1:0
  }
  if(seen){
    float(dt,t);
    for(const[m,f]of an)f(m,t);
    g.traverse(o=>{if(o.userData.fine)o.visible=d<(o.userData.near?[34,30,26,18,16][level]:FINE)});
    shelf.visible=d<26
  }
  if(mine)SURFACE.uni.uBoat.value.copy(small).multiply(inv);
  if((wait-=dt)<0){
    wait=.5;
    // the pictures of new pieces are taken one at a time
    for(const i of box.querySelectorAll('img:not([src])'))if(thumb[i.dataset.t])i.src=thumb[i.dataset.t];
    fill()
  }
  person(dt,d);
  chatStep()
}

/* ---- Ada and Barnaby ---- Ada takes what you bring. Barnaby washes what came up this morning
   (Tyler, Jan 2 2027: "I kind of think there should be a second person on this boat too") */
const CREW={
  ada:{spot:K.spots.ada,face:PI,rest:.15,far:6},
  barnaby:{spot:K.spots.barnaby,face:PI/2,rest:0,far:2.6}
};
let clock=0,waved=false;
const EYES={i:0,p:new T.Vector3};
function hire(id){
  if(CAST.get(id)<1)return null;
  const r=CAST.rig(id);
  scene.add(r.g);
  // the life jacket hangs on the chest: back from where that stands in the file (js/lifevest.js). Barnaby's is yellow
  // (Tyler, Jan 2 2027: "have barnaby put on a life vest and something more boat approriate too")
  const q=new Kit,chest=r.j.Spine1;
  LIFEVEST.make(r.body.geometry,r.body.skeleton.bones.map(b=>b.name),q,id=='ada'?{}:{color:'#e3a51f',low:.965});
  const vest=build(bakeKit(q)),back=r.body.skeleton.boneInverses[r.body.skeleton.bones.indexOf(chest)];
  back.decompose(vest.position,vest.quaternion,vest.scale);
  chest.add(vest);
  return{i:id=='ada'?97:98,w:r.w,r,p:new T.Vector3,yaw:0,pose:'stand',speed:0,stride:0,legs:[],spot:null,out:false,hello:1e9,wave:0,talk:0,says:0,you:null,mood:null,task:{up:.5},way:[]}
}
function person(dt,d){
  clock+=dt;
  for(const id in CREW)mate(id,CREW[id],dt,d)
}
function mate(id,q,dt,d){
  if(d>CLOSE||!D.on){
    if(q.c)q.c.r.g.visible=false;
    return
  }
  const c=q.c||(q.c=hire(id));
  if(!c)return;
  const far=D.p.distanceTo(c.p),base=b.r+sway.w+q.face,mine=chat&&chat.who==id,ada=id=='ada';
  c.r.g.visible=true;
  out(...q.spot,c.p);
  // they turn to you when you are aboard. Ada waves once when you come swimming, Barnaby only looks up from work to talk
  const you=(ada?far<(on?q.far:13):mine||on&&far<q.far&&look&&look.at==id)&&!SURFACE.uni.uUnder.value;
  c.you=you?EYES:null;
  EYES.p.copy(D.p);
  const a=Math.atan2(D.p.x-c.p.x,D.p.z-c.p.z)-base,to=you?clamp(Math.atan2(Math.sin(a),Math.cos(a)),-1.7,1.7):q.rest;
  q.turn=mix(q.turn||0,to,Math.min(1,dt*3));
  c.yaw=base+q.turn;
  if(ada&&you&&!waved){waved=true;c.wave=clock+2.4}
  if(ada&&!you&&far>40)waved=false;
  c.talk=mine&&VOICE.talking?clock+1:0;
  if(ada){
    // delighted: big gestures when you come with a find (Tyler, Jan 2 2027: "have her be excited")
    c.mood=c.talk?[1,glad?.6:.45,0,0]:you?[.8,.35,0,0]:null;
    c.grin=you?c.talk?.8:.95:0
  }else{
    c.scrub=mix(c.scrub??1,you?0:1,Math.min(1,dt*2.5));
    c.grin=you&&!c.talk?.35:0
  }
  c.says=mix(c.says,c.talk>clock?1:0,Math.min(1,dt*6));
  CAST.pose(c,dt,clock)
}

/* ---- talking ---- chat: the lines that are left, and since when the first of them is being said */
let chat=null,turnN=0,glad=false;
function words(){
  const L=[],got=TECH.give(),T1=TECH.tree(),say=(k,f)=>L.push({t:W[k],f});
  glad=!met||!!got.length;
  if(!met)say('meet');
  if(got.length){
    say(got[got.length-1],()=>plans(got));
    if(got.some(l=>!TECH.PACKS[l].side)){
      const n=TECH.target();
      if(n)say('next'+(n=='atlantis'&&ATLANTIS.hid?'ring':n));
      else if(TECH.done())say('nextend')
    }
    if(SECRETS.ada())say('oldplaces')
  }else if(!met){
    if(T1)say('deal')
  }else{
    const open=Object.keys(TECH.PACKS).some(TECH.opened),some=Object.keys(TECH.PACKS).some(l=>!TECH.opened(l)&&TECH.count(l));
    say(T1&&some?'some':TECH.done()||open&&turnN++%2==0?'more':'none')
  }
  // it is late and home is far
  if(G.craft&&WARM.bedtime())say('late');
  met=true;
  return L
}
function talk(){
  if(chat&&chat.who=='ada')return next();
  hush();
  chat={who:'ada',L:words(),i:-1};
  save();
  next()
}
// Barnaby has one thing to say each time
let told=0;
function gossip(){
  if(chat&&chat.who=='barnaby')return next();
  hush();
  const L=Object.values(OFFICETALK.barnaby);
  chat={who:'barnaby',L:[{t:L[told++%L.length]}],i:-1};
  next()
}
function next(){
  const q=chat.L[++chat.i];
  if(!q){hush();return}
  if(q.f){q.f();q.f=null}
  const c=CREW[chat.who].c;
  VOICE.aloud(chat.who=='ada'?'Ada':'Barnaby',q.t);
  if(c)c.lips=()=>LIPS.at(VOICE.clip(q.t),VOICE.at+.05)
}
function chatStep(){
  if(!chat)return;
  if(D.p.distanceTo(out(...CREW[chat.who].spot,v1))>HEAR||!D.on)hush();
  else if(VOICE.over)next()
}
function hush(){
  if(!chat)return;
  for(const q of chat.L)if(q.f)q.f();
  const c=CREW[chat.who].c;
  chat=null;
  if(c)c.lips=null;
  VOICE.hush()
}

/* ---- the new blueprints ---- a small panel with pictures that goes away by itself. No letter, no button (Tyler: "its too wordy") */
// the best of each pack go first, whatever else js/game/tech.js puts in it
const BEST={galleon:['depot','lift','pylon','tank','tv','juke','round','solarbig'],wreck:['pad','minnow','turbine','round','solarbig','batbig','tadpole','stop'],atlantis:['grand','bridge','oval','pool','cinema','everout','hottub'],
  harbor:['manatee','stop','shops','fishfarm','workshop','bill','tvt'],babylon:['twist','spire','pyr','mpos','upool','edentree'],cave:['capout','gemout','capin','axotank']};
const css=document.createElement('style');
css.textContent=`#plans{position:fixed;right:max(14px,env(safe-area-inset-right));top:50%;transform:translateY(-50%);z-index:3;width:min(350px,calc(100vw - 28px));box-sizing:border-box;padding:12px 14px 13px;pointer-events:none;transition:opacity .6s}
#plans[hidden],body.menu #plans{display:none}#plans.off{opacity:0}#plans h3{margin:0 0 8px;font-size:18px}
#plans div{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}#plans span{display:flex;flex-direction:column;align-items:center;text-align:center;font-size:13px;line-height:1.2;font-weight:600}
#plans img{width:84px;height:62px;object-fit:contain;transform:scale(1.25)}#plans img:not([src]){visibility:hidden}#plans p{margin:9px 0 0;font-size:15px;color:var(--soft)}`;
document.head.append(css);
const box=document.createElement('div');
box.id='plans';
box.className='metal small';
box.hidden=true;
box.setAttribute('role','status');
document.body.append(box);
let shut=0;
// a sub has no picture in the build list, so it gets its photo taken here
function subPic(i){
  const k='sub'+i,e=new Image;
  e.alt='';
  if(!thumb[k]){
    const g=PLAYERSUB.assemble(SUBS[i].d,q=>build(bakeKit(q)),{small:coarse}).g,c=new T.PerspectiveCamera(22,1.26,.1,300),l=SUBS[i].d.body.l;
    g.rotation.y=.9;
    c.position.set(0,l*1.5,l*6.6);
    c.lookAt(0,0,0);
    g.traverse(o=>{if(o.material&&o.material.blending==T.AdditiveBlending)o.visible=false}); // its beams of light
    thumb[k]=snap(g,c,{ground:0xb8b0a0,hemi:1.5,sun:0xfff4e0,bright:2.2,from:[5,8,7]})
  }
  e.src=thumb[k];
  return e
}
function plans(L){
  const mk=(t,x='')=>{const e=document.createElement(t);e.textContent=x;return e};
  const l=L[L.length-1],all=[...new Set(L.flatMap(TECH.brings))],top=[...BEST[l].filter(k=>all.includes(k)),...all.filter(k=>!BEST[l].includes(k))].slice(0,6),grid=mk('div');
  for(const k of top){
    const s=mk('span');
    const sub=SUBS.findIndex(q=>q.k==k);
    s.append(sub<0?CATALOG.face(k):subPic(sub),sub<0?PN(k):SUBS[sub].d.name);
    grid.append(s)
  }
  box.replaceChildren(mk('h3','New blueprints'),grid);
  if(all.length>top.length)box.append(mk('p',`And ${all.length-top.length} more in your builder.`));
  if(L.includes('wreck'))box.append(mk('p',`At your workbench: a mining head for the Commuter${G.craft?' and a thick wetsuit':''}.`));
  box.hidden=false;
  box.classList.remove('off');
  clearTimeout(shut);
  shut=setTimeout(()=>{box.classList.add('off');shut=setTimeout(()=>{box.hidden=true},700)},14000)
}

/* ---- things to use ---- */
const USE=[
  {at:'ada',up:1.45,far:3.4,get n(){return chat&&chat.who=='ada'?'Go on':'Talk to Ada'},f:talk},
  {at:'barnaby',up:1.45,far:2.6,get n(){return chat&&chat.who=='barnaby'?'Go on':'Talk to Barnaby'},f:gossip},
  {at:'wheel',up:0,far:2.2,n:'Sound the horn',f:()=>{SOUND.play('horn')}},
  {at:'bunk',up:0,far:2.9,get n(){return WARM.bed()},f:()=>{hush();sleepNow()}},
  {at:'dive',up:0,far:2.4,n:'Dive in',f:()=>dive()}
];
function aim(){
  let best=null,most=.84;
  for(const q of USE){
    const p=K.spots[q.at];
    out(p[0],p[1]+q.up,p[2],v1).sub(D.p);
    const d=v1.length(),k=v1.dot(fw)/d;
    if(d<q.far&&k>most){most=k;best=q}
  }
  if(!best&&me.z<-9)best=USE.find(q=>q.at=='dive'); // on the step at the back, where you climb on
  look=best;
  const n=look?look.n:'',a=$('act');
  $('aimT').textContent=n&&!coarse?'E: '+n:n;
  if(n&&a.textContent!=n)a.textContent=n;
  a.hidden=!n
}
function act(){
  if(go||!on||!look)return false;
  look.f();
  return true
}

/* ---- on foot ---- the same as on your own boat (js/game/boat.js) */
const indoors=()=>on&&me.z>-2.5&&me.z<4.2&&Math.abs(me.x)<2.2;
function view(dt){
  D.yaw+=sway.w-yaw0;
  yaw0=sway.w;
  view.k=mix(view.k??.3,indoors()?1:.3,Math.min(1,dt*3));
  cam.position.copy(D.p);
  qa.setFromAxisAngle(UP,b.r+sway.w).invert().premultiply(g.quaternion);
  qb.identity().slerp(qa,view.k);
  cam.quaternion.copy(qb).multiply(qa.setFromEuler(eu.set(D.pit,D.yaw,0,'YXZ')));
  cam.updateMatrixWorld();
  cam.getWorldDirection(fw);
  V.now=22;
  V.x=V.gx=D.p.x;
  V.z=V.gz=D.p.z;
  V.yaw=V.gy=D.yaw;
  torch.intensity=0
}
function walk(dt){
  const kk=(...c)=>c.some(q=>keys[q])?1:0,
    f=clamp(kk('KeyW','ArrowUp')-kk('KeyS','ArrowDown')+D.jy,-1,1),r=clamp(kk('KeyD','ArrowRight')-kk('KeyA','ArrowLeft')+D.jx,-1,1),
    a=D.yaw-b.r-sway.w,s=Math.sin(a),c=Math.cos(a);
  if(bp||hold)cancel();
  wish.set(c*r-s*f,0,-s*r-c*f);
  if(wish.lengthSq()>1)wish.normalize();
  wish.multiplyScalar(kk('ShiftLeft','ShiftRight')?3.8:2.5);
  D.v.y=0;
  D.v.lerp(wish,footing(D.v,wish.x,wish.z,dt));
  if(K.floor(me.x,me.z)==null)stand();
  const n=Math.max(1,Math.ceil(D.v.length()*dt/.04));
  for(let i=0;i<n;i++)for(const q of['x','z']){
    const o=me[q];
    me[q]+=D.v[q]*dt/n;
    const y=K.floor(me.x,me.z);
    if(y==null||Math.abs(y-me.f)>.3){me[q]=o;D.v[q]*=.2}else me.f=y
  }
  if(me.z<-10.2&&wish.z<-1.5)return dive();
  const up=hopStep(dt,true),sp=D.v.length();
  me.y=mix(me.y,me.f,1-Math.exp(-dt*11));
  if(!up)steps+=sp*dt;
  out(me.x,me.y+EYE+up*.6+Math.abs(Math.sin(steps*2.1))*.03*Math.min(1,sp/2),me.z,D.p);
  view(dt);
  D.deck=!indoors();
  $('sDep').textContent='0 ft';
  aim()
}
function stand(){ // at the top of the stairs
  me.x=STEP[0];
  me.z=-7.6;
  me.f=me.y=K.DECK;
  D.v.set(0,0,0)
}

/* ---- out of the water and back into it ---- */
function still(){
  look=null;
  D.v.set(0,0,0);
  D.cruise=false;
  G.grab=false;
  G.tgt=null;
  beam.m.visible=beam.b.visible=false;
  $('act').hidden=true;
  $('aimT').textContent=''
}
const turnTo=(a,o)=>Math.atan2(Math.sin(a-o),Math.cos(a-o));
function climb(){
  if(!b||go||on||D.sub||ride)return;
  if(bp||hold)cancel();
  if(!coarse)lock();
  still();
  const X=STEP[0],p=[inn(D.p,new T.Vector3)];
  if(p[0].z>-10.9||Math.abs(p[0].x-X)>2.5)p.push(new T.Vector3(mix(p[0].x,X,.6),Math.min(p[0].y,-.3),Math.min(p[0].z,-11.4)));
  p.push(new T.Vector3(X,0,-11),new T.Vector3(X,1.15,-10.7),new T.Vector3(X,.13+EYE,-9.8));
  go={out:false,t:0,T:1.9+Math.min(1.2,p[0].distanceTo(p[p.length-3])*.18),c:new T.CatmullRomCurve3(p,false,'centripetal'),y0:D.yaw,turn:turnTo(b.r+sway.w+PI,D.yaw),p0:D.pit}
}
function dive(){
  if(!b||go||!on)return;
  still();
  const x=clamp(me.x,-2,2),p=[inn(D.p,new T.Vector3)];
  if(me.z>-9)p.push(new T.Vector3(STEP[0],.13+EYE,-9.6));
  p.push(new T.Vector3(x,2.3,-10.7),new T.Vector3(x,.3,-12),new T.Vector3(x,-2.2,-13.2));
  go={out:true,t:0,T:.35+.36*p.length,c:new T.CatmullRomCurve3(p,false,'centripetal'),y0:D.yaw,turn:turnTo(b.r+sway.w,D.yaw),p0:D.pit}
}
function glide(dt){
  const o=go;
  o.t+=dt;
  const u=Math.min(1,o.t/o.T),e=o.out?u*u*(1.6-.6*u):ss(0,1,u);
  o.c.getPoint(e,v2);
  D.p.copy(v2.applyMatrix4(m4));
  D.yaw=o.y0+o.turn*ss(0,.55,u);
  D.pit=mix(o.p0,o.out?mix(-.15,-.95,ss(.5,.85,u)):mix(.25,-.06,ss(.5,1,u)),ss(0,.35,u));
  yaw0=sway.w;
  view(dt);
  const now=!o.out&&u>.72;
  if(now!=on){
    inside(now);
    if(now)SOUND.play('drain')
  }
  if(u<1)return;
  go=null;
  if(o.out){
    D.v.copy(fw).multiplyScalar(4.5);
    if(lastPtr!='touch')lock()
  }else{
    me.x=STEP[0];
    me.z=-9.8;
    me.f=me.y=.13;
    D.v.set(0,0,0)
  }
  save()
}
function inside(v){
  on=D.in=D.deck=v;
  D.camp=v?'visit':false;
  D.menu=D.cruise=false;
  yaw0=sway.w;
  diveUI();
  $('goal').hidden=false
}
// in or out in one go: for tests, and when something else takes you away
function board(){
  if(!b)return;
  go=null;
  still();
  stand();
  D.yaw=b.r+sway.w+PI;
  D.pit=-.04;
  D.boat=false;
  inside(true);
  out(me.x,me.y+EYE,me.z,D.p);
  view(1)
}
function away(){
  go=null;
  hush();
  still();
  out(STEP[0],-1.6,-13,D.p);
  D.yaw=b.r;
  D.pit=-.3;
  inside(false);
  if(lastPtr!='touch')lock()
}
function quit(){
  go=look=null;
  hush();
  if(!on)return;
  on=D.deck=D.camp=false
}
// a save made aboard puts you in the water beside the ladder
function spot(){
  if(!on)return null;
  out(STEP[0],-1.6,-13,v1);
  return[...v1.toArray(),b.r]
}
NEAR.L.push(()=>{
  if(!b||go||on||D.dry||D.in||D.sub||G.tgt||D.p.y<54||Math.hypot(b.x-D.p.x,b.z-D.p.z)>20)return null;
  inn(D.p,v2);
  if(v2.z>-9.2)return null;
  out(STEP[0],-.1,-10.8,v1);
  const d=v1.distanceTo(D.p),k=v1.sub(D.p).dot(fw)/d;
  return d<5.5&&(d<1.7||k>.6)?{v:.9,n:'Climb aboard',f:climb}:null
});
const solid=(x,y,z)=>{
  if(!b||y<59||Math.abs(x-b.x)>12||Math.abs(z-b.z)>12)return null;
  inn(v2.set(x,y,z),v2);
  return K.solid(v2.x,v2.y,v2.z)?HULL:null
};
const HULL={t:'visit',name:'The Lost and Found'};
return{set,step,walk,glide,act,climb,dive,board,away,quit,solid,talk,dump,spot,at:out,me,plans,
  get b(){return b},get mine(){return mine},get on(){return on},get go(){return go},get look(){return look},get met(){return met},get chat(){return chat},get ropes(){return b?ropes:[]},get ada(){return CREW.ada.c},get barnaby(){return CREW.barnaby.c}}
})();
