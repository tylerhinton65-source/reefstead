/* ---------- Picking and placing ---------- */
const ray=new T.Raycaster,nd=new T.Vector2;
const aim=(x,y)=>{nd.set(x/innerWidth*2-1,1-y/innerHeight*2);ray.setFromCamera(nd,cam)};
function ground(x,y){
  aim(x,y);
  const o=ray.ray.origin,d=ray.ray.direction;
  let p=0;
  for(let t=2;t<420;t+=1.2){
    if(o.y+d.y*t<H(o.x+d.x*t,o.z+d.z*t)){let a=p,b=t;for(let i=0;i<8;i++){const m=(a+b)/2;o.y+d.y*m<H(o.x+d.x*m,o.z+d.z*m)?b=m:a=m}return{x:o.x+d.x*b,z:o.z+d.z*b}}
    p=t
  }
  return null
}
const ringG=new T.Group(),mRing=new T.MeshBasicMaterial({color:0x3df0dc,transparent:true,opacity:.85,depthTest:false,fog:false});
let ringM=null,reachM=null;
ringG.visible=false;
scene.add(ringG);
function rings(r,reach){
  ringG.clear();
  ringM=new T.Mesh(new T.RingGeometry(r,r+.55,48).rotateX(-PI/2),mRing);
  ringG.add(ringM);
  if(reach){
    const n=96,g=new T.RingGeometry(reach,reach+.45,n).rotateX(-PI/2);
    reachM=new T.Mesh(g,new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.6,depthTest:false,fog:false}));
    ringG.add(reachM)
  }else reachM=null;
  ringG.children.forEach(m=>m.renderOrder=5)
}
function dropRings(x,z){
  for(const m of ringG.children){const p=m.geometry.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,H(p.getX(i)+x,p.getZ(i)+z)+.5);p.needsUpdate=true}
  ringG.position.set(x,0,z)
}
let sel=null,mode=null; // mode: null | 'link'
function begin(t,from){
  if(!from&&TECH.no(t))return say(TECH.no(t));
  select(null);
  cancel();
  const d=TYPES[t];
  hold={t,r:from?from.r:Math.round(V.yaw/(PI/4))*PI/4,from,g:model(t),x:0,z:0,bad:''};
  if(from)from.g.visible=false;
  scene.add(hold.g);
  ringG.visible=true;
  rings(d.r,d.link&&!G.story?REACH:d.joy?d.joyR||JOY:0);
  if(D.on){
    D.menu=false;
    diveUI();
    const a=aimSpot();
    moveHold(a.x,a.z,a.no);
    drawTray();
    document.activeElement&&document.activeElement.blur();
    if(lastPtr!='touch')lock();
    return
  }
  if(from)moveHold(from.x,from.z);else if(d.vent){const v=VENTS.find(v=>!city.b.some(b=>b.t=='vent'&&Math.hypot(b.x-v.x,b.z-v.z)<4))||VENTS[0];V.gx=v.x;V.gz=v.z;moveHold(v.x,v.z)}
  else{
    let bx=V.gx,bz=V.gz;
    out:for(let r=0;r<60;r+=3)for(let a=0;a<6.28;a+=.5){const x=V.gx+Math.sin(a+V.yaw)*r,z=V.gz+Math.cos(a+V.yaw)*r;if(!why(t,x,z)){bx=x;bz=z;break out}}
    moveHold(bx,bz)
  }
  drawTray()
}
function moveHold(x,z,no){
  const h=hold;
  h.no=no;
  const d=TYPES[h.t];
  if(d.vent){const v=VENTS.find(v=>Math.hypot(v.x-x,v.z-z)<9);if(v){x=v.x;z=v.z}}
  if(d.node){const v=MINES.snapTo(x,z,h.from);if(v){x=v.x;z=v.z;h.r=v.r??h.r}}
  h.x=Math.round(x);
  h.z=Math.round(z);
  h.bad=why(h.t,h.x,h.z,h.from)||(no?'Aim at some open sand':'')||(h.from?'':short(h.t));
  h.g.position.set(h.x,seat(h.t,h.x,h.z).y,h.z);
  if(h.t=='turbine')h.r=POWER.HEAD;
  h.g.rotation.y=h.r;
  mRing.color.set(h.bad?0xff5a36:0x3df0dc);
  dropRings(h.x,h.z);
  holdCard()
}
function holdCard(){
  const h=hold,d=TYPES[h.t];
  let p=h.bad;
  if(!p){
    if(solo())p=POWER.holdText(h);
    else if(d.home)
      p=linked(h.x,h.z)?(cheer(h.x,h.z)?'Near transit and something fun. Extra people will move in.':'Near transit. This will fill up.'):'Out of reach of transit, so only half will move in.';else if(d.link)p='Homes inside the white ring count as connected.';else if(d.joy)p='Homes inside the white ring attract more people.';else p=stat(d)||d.txt
  }
  card(d.name,p,[[D.on&&!h.from?'Back':'Cancel',()=>D.on?TOOLBAR.back():cancel()],['Rotate',()=>{h.r+=PI/4;moveHold(h.x,h.z)}],[h.from?'Move here':'Place',place,'go',!!h.bad]])
}
const stat=d=>[d.pow?`${d.pow>0?'Makes':'Uses'} ${Math.abs(d.pow)} power`:'',d.air?`${d.air>0?'makes':'uses'} ${Math.abs(d.air)} air`:''].filter(Boolean).join(', ');
function place(){
  const h=hold;
  if(!h||h.bad)return h&&say(h.bad);
  const from=h.from;
  let b;
  if(!from)pay(h.t,1);
  SOUND.place();
  if(from){
    const mates=city.l.filter(l=>l.a==from||l.b==from).map(l=>l.a==from?l.b:l.a),p=from.p;
    dropB(from);
    b=addB(h.t,h.x,h.z,h.r,p);
    b.old=from.old;
    b.lv=from.lv;
    b.bin=from.bin;
    let lost=0;
    mates.forEach(m=>{if(!addL(b,m))lost++});
    if(lost)say('One track had no way through and was removed')
  }
  else{
    b=raise(h.t,h.x,h.z,h.r)
  }
  if(from){
    if(b.t=='dock')b.subs.forEach(s=>s.wait+=3);
    bubble(b.x,b.y+2,b.z,40,TYPES[b.t].r*.7);
    MINES.placed(b)
  }
  tidyDecor();
  TOOLBAR.made(h.x,seat(h.t,h.x,h.z).y+TYPES[h.t].h*.4,h.z);
  const again=!from&&lastPtr=='mouse'&&!short(h.t)&&!TYPES[h.t].one;
  if(G.story)ores.draw();
  hold.from=null;
  cancel();
  tick();
  save();
  if(again)begin(h.t)
}
// a new building, ready to use
function raise(t,x,z,r){
  const b=addB(t,x,z,r);
  if(t=='station'&&G.story)MONO.adopt([b]);
  else if(t=='dock'&&G.story)QUAY.adopt([b]);
  else if(t=='station'){
    const o=city.b.filter(q=>q!=b&&q.t=='station').sort((p,q)=>Math.hypot(p.x-b.x,p.z-b.z)-Math.hypot(q.x-b.x,q.z-b.z))[0];
    if(o)addL(b,o)?say(`Track laid to ${MONO.name(o)}`):say('No clear way for a track from here. Try moving the station')
  }
  if(t=='dock')b.subs.forEach(s=>s.wait+=3);
  bubble(b.x,b.y+2,b.z,40,TYPES[t].r*.7);
  MINES.placed(b);
  return b
}
// new pieces used to wait as outlines until somebody built them. A save from then gets the real thing: they are paid for
function oldOutlines(q){
  if(!q||!G.story)return;
  for(const[t,i,k,l,y0,r,w]of(q.m||[]).sort((a,b)=>a[3]-b[3]))if(PIECES[t])newRoom({t,i,k,l,y0,r,w:w||{}});
  for(const[t,x,z,r]of q.b||[])if(TYPES[t])raise(t,x,z,r)
}
function cancel(){
  endPart();
  D.card=null;
  if(hold){scene.remove(hold.g);if(hold.from)hold.from.g.visible=true;hold=null}
  ringG.visible=false;
  mode=null;
  if(!ride)$('card').hidden=true;
  if(!ride&&D.on)$('goal').hidden=false;
  $('tray').hidden=!!ride;
  drawTray()
}
function select(b){
  if(!bp)D.card=null;
  if(b)unlock();
  sel=b;
  mode=null;
  ringG.visible=false;
  if(!b){if(!ride)$('card').hidden=true;return}
  const d=TYPES[b.t];
  rings(d.r,d.link&&!G.story?REACH:d.joy?d.joyR||JOY:0);
  ringG.visible=true;
  mRing.color.set(0x3df0dc);
  dropRings(b.x,b.z);
  selCard()
}
function dropCity(b){
  const{t,x,z,r,p,lv}=b,d=TYPES[t],mates=city.l.filter(q=>q.a==b||q.b==b).map(q=>q.a==b?q.b:q.a);
  GLASS.lose(b);
  dropB(b);
  pay(t,-1);
  MINES.price(lv,1);
  select(null);
  tidyDecor();
  ores.draw();
  tick();
  save();
  say(d.name+' taken apart',()=>{
    if(why(t,x,z))return say('Something else is there now');
    pay(t,1);
    MINES.price(lv,-1);
    const n=addB(t,x,z,r,p);
    n.old=b.old;
    n.lv=lv;
    mates.forEach(m=>city.b.includes(m)&&addL(n,m));
    tidyDecor();
    tick();
    save()
  });
  if(D.on)lock()
}
function selCard(){
  const b=sel,d=TYPES[b.t],A=[];
  let p=d.txt;
  if(d.home){
    p=`${b.p} of ${room(b)} living here. `;
    p+=!linked(b.x,b.z)?'Add a station or dock nearby to fill it up.':cheer(b.x,b.z)?'Happy spot.':'A garden or aquarium nearby would bring more.'
  }else if(stat(d))p+=' '+stat(d)+'.';
  if(solo())p=POWER.cardText(b)||p;
  if(b.t=='station')A.push(...MONO.buttons(b));
  if(b.subs&&b.subs.length)
    A.push([b.t=='aqua'?'Take the tour':b.t=='yard'?'Ride the hauler':'Ride a sub',()=>{const s=b.subs.find(s=>s.cv)||b.subs[0];if(!s.cv)sendSub(s);startRide(s,'sub')},'go']);
  if(b.t=='dock')A.push(['Sub yard',()=>subYard(b),'go']);
  if(b.t=='mine'&&G.story)A.push(...MINES.buttons(b));
  if(b.t=='pod')A.push(['Go inside',podIn,'go']);
  A.push(['Move',()=>begin(b.t,b)]);
  if(!d.one)A.push(['Take apart',()=>dropCity(b),'bad']);
  if(b.t=='mine'&&D.on)A.push(['Close',()=>{select(null);lock()}]);
  card(d.name,p,A)
}
function card(t,p,btns){
  const c=$('card'),old=[...c.querySelectorAll('button')];
  if(!c.hidden&&c.firstChild&&c.firstChild.textContent==t&&old.length==btns.length&&btns.every((b,i)=>old[i].textContent==b[0])){
    c.children[1].textContent=p;
    btns.forEach((b,i)=>{old[i].onclick=b[1];old[i].disabled=!!b[3]});
    return
  }
  c.replaceChildren();
  c.classList.remove('elevator','styler');
  const h=document.createElement('h2'),q=document.createElement('p'),r=document.createElement('div');
  h.textContent=t;
  q.textContent=p;
  r.className='row';
  for(const[n,f,k,dis]of btns){const b=document.createElement('button');b.textContent=n;b.className=k||'';b.disabled=!!dis;b.onclick=f;r.append(b)}
  c.append(h,q,r);
  c.hidden=false;
  if(hold||sel||mode||ride||bp||D.card)$('goal').hidden=true;
  $('tray').hidden=!!ride||innerHeight<560&&!!(hold||sel||bp)||!!(D.on&&!D.in&&(bp||D.card)&&coarse)
}
let msgT,msgHold=0,msgNext=null;
const MSG=3200;
// a warning keeps its place for as long as a message shows. Whatever comes meanwhile waits behind it, or it could hide the warning at once
function urgent(t){
  msgHold=0;
  msgNext=null;
  say(t);
  msgHold=performance.now()+MSG
}
const holdSay=urgent; // the same, for files with an urgent() of their own
function say(t,undo,word='Undo'){
  if(performance.now()<msgHold){msgNext=[t,undo,word];return}
  $('msgB').textContent=word;
  $('msgT').textContent=t;
  $('msgB').hidden=!undo;
  $('msgB').onclick=()=>{$('msg').hidden=true;undo()};
  $('msg').hidden=false;
  clearTimeout(msgT);
  msgT=setTimeout(()=>{
    const n=msgNext;
    $('msg').hidden=true;
    msgHold=0;
    msgNext=null;
    if(n)say(...n)
  },undo?7000:MSG)
}
function tap(x,y,click){
  if(D.sub)return;
  if(FIX.mode)return FIX.go();
  if(D.on&&!hold&&!bp&&!G.tgt&&NEAR.act())return;
  if(D.on&&!D.in&&!D.dry&&!hold&&!bp&&!G.tgt&&(LOOT.label()||CHIMES.label()||NOOKS.label()||BONES.label()||SEAL.label()||NEEDS.label())){
    LOOT.label()?LOOT.open():CHIMES.act()||NOOKS.act()||BONES.act()||SEAL.act()||NEEDS.cut();
    return
  }
  if(bp){if(lastPtr=='mouse')placePart();return}
  if(D.on&&!hold&&!G.tgt&&!D.in){
    const q=D.look;
    if(q&&q.wall&&q.e=='hatch'){hatchGo(q);return}
    if(q&&q.it)return itemCard(q.it);
    if(q&&(q.f||q.m&&(q.wall||!D.dry)))return modCard(q);
    if(D.card)closeCard();
    if(D.dry)return void(click&&TOOLBAR.click())
  }
  if(D.on&&!hold&&G.tgt){G.pulse=true;return}
  if(D.in&&!hold)return void(click&&podAct());
  if(D.on&&!hold&&D.nearPod)return hatchIn();
  if(click&&FIX.at&&FIX.at.b)return select(FIX.at.b);
  if(click&&TOOLBAR.click())return;
  if(hold&&D.on){if(lastPtr=='mouse')place();return}
  if(hold){const g=ground(x,y);if(g)moveHold(g.x,g.z);if(lastPtr=='mouse')place();return}
  aim(x,y);
  const L=[];
  city.b.forEach(b=>{L.push(b.g.children[0]);b.subs&&b.subs.forEach(s=>L.push(s.m.children[0]))});
  city.l.forEach(l=>L.push(...l.cars));
  const h=ray.intersectObjects(L,false)[0];
  if(h){
    const u=h.object.userData;
    if(mode=='link'&&sel){
      if(u.b&&u.b.t=='station'&&u.b!=sel){
        const old=city.l.find(l=>l.a==sel&&l.b==u.b||l.b==sel&&l.a==u.b);
        if(old){dropL(old);say('Track removed')}else say(addL(sel,u.b)?'Track added':'No clear way through');
        tick();
        save()
      }
      return
    }
    if(u.train)return MONO.hop(u.train);
    if(u.sub)return startRide(u.sub,'sub');
    if(u.b)return select(u.b)
  }
  if(mode!='link'){select(null);$('goal').hidden=false;$('tray').hidden=false}
}

/* ---------- Mouse, touch, keys ---------- */
const cv=$('view'),pt=new Map;let lastPtr='touch',down=null,grab=false,two=null;const keys={};
addEventListener('pointerdown',e=>{lastPtr=e.pointerType},true); // buttons count too, so leaving the pod can take the mouse
cv.addEventListener('contextmenu',e=>e.preventDefault());
const joyAt=(x,y,dx,dy)=>{const j=$('joy');j.hidden=false;j.style.left=x+'px';j.style.top=y+'px';j.firstChild.style.transform=`translate(${dx}px,${dy}px)`};
const locked=()=>document.pointerLockElement==cv;
document.addEventListener('mousemove',e=>{if(D.on&&!ride&&locked())look(clamp(e.movementX,-150,150),clamp(e.movementY,-150,150),.0022)});
function diveDown(e){
  const m=e.pointerType=='mouse';
  lastPtr=e.pointerType;
  $('menu').hidden=true;
  try{if(!locked())cv.setPointerCapture(e.pointerId)}catch(_){}
  const left=!m&&!D.cruise&&e.clientX<innerWidth*.45&&![...pt.values()].some(p=>p.joy);
  pt.set(e.pointerId,{
    x:e.clientX,
    y:e.clientY,
    sx:e.clientX,
    sy:e.clientY,
    t:performance.now(),
    joy:left,
    was:locked(),
    b:e.button,
    grab:m&&!hold&&!bp&&e.button==0&&!!G.tgt
  });
  if(m&&!hold&&!bp&&e.button==0){
    if(G.tgt)G.grab=true;
    else if(SEEDS.press())pt.get(e.pointerId).sown=true;
    else if(locked()&&G.story&&!D.in&&!D.dry&&!D.sub&&TOOLBAR.held!='build'&&TOOLBAR.held!='none'&&TOOLBAR.held!='seeds')G.fire=.001
  }
  if(m&&e.button==0&&!locked())lock()
}
function diveMove(e){
  const p=pt.get(e.pointerId);
  if(!p||locked())return;
  const dx=e.clientX-p.x,dy=e.clientY-p.y;
  p.x=e.clientX;
  p.y=e.clientY;
  if(Math.hypot(p.x-p.sx,p.y-p.sy)>9)p.moved=true;
  if(!p.moved)return;
  if(p.joy){let x=p.x-p.sx,y=p.y-p.sy;const l=Math.hypot(x,y);if(l>52){x*=52/l;y*=52/l}D.jx=x/52;D.jy=-y/52;joyAt(p.sx,p.sy,x,y)}else look(dx,dy,e.pointerType=='mouse'?.004:.0062)
}
function diveUp(e){
  const p=pt.get(e.pointerId);
  G.fire=0;
  if(!p)return;
  pt.delete(e.pointerId);
  if(p.grab){G.grab=false;return}
  if(p.sown)return SEEDS.release();
  if(p.joy){D.jx=D.jy=0;$('joy').hidden=true}
  if(e.type!='pointerup'||p.moved||performance.now()-p.t>450)return;
  if(p.b==2)return TOOLBAR.back()||TOOLBAR.click()||select(null);
  if(e.pointerType=='mouse'){if(p.was||hold||bp)tap(innerWidth/2,innerHeight/2,true)}else tap(p.x,p.y)
}
addEventListener('keydown',e=>{
  if(menuUp||e.target.closest&&e.target.closest('#menu'))return;
  if(D.sub&&!e.repeat&&!ride){if(e.code=='KeyV')return subView();if(e.code=='KeyF'||e.code=='KeyL')return subLamp();if(e.code=='KeyE')return void subAct()}
  if(D.sub){if(e.code=='Space'||e.code.startsWith('Arrow'))e.preventDefault();return}
  if(!D.on&&!ride&&!e.repeat&&TOOLBAR.key(e.code))return;
  if(ride&&TRAIN.c){if(e.code=='Space'||e.code.startsWith('Arrow'))e.preventDefault();return}
  // only the mask button goes up in a story game: V was too easy to hit by accident (Tyler, Jan 1 2027). V still brings you back
  if(e.code=='KeyV'&&!e.repeat&&(!G.story||!D.on)){D.on?diveOut():diveIn();return}
  if(!D.on||ride)return;
  if(e.code=='Space'||e.code.startsWith('Arrow'))e.preventDefault();
  if(e.repeat)return;
  if(e.code=='KeyL')return D.dry||D.in||/INPUT|TEXTAREA/.test(e.target.tagName)?void 0:torchKey();
  if(e.code=='KeyE'&&D.in)return void podAct();
  if(e.code=='KeyE'&&!bp){if(D.subL&&!G.tgt&&subAct())return;if(G.tgt||!act())if(!D.dry&&!(D.look&&(D.look.it||D.look.m)))tap(innerWidth/2,innerHeight/2)}
  if(TOOLBAR.key(e.code))return;
});
cv.addEventListener('pointerdown',e=>{
  if(D.on&&!ride)return diveDown(e);
  lastPtr=e.pointerType;
  try{cv.setPointerCapture(e.pointerId)}catch(_){}
  $('menu').hidden=true;
  pt.set(e.pointerId,{x:e.clientX,y:e.clientY});
  down={x:e.clientX,y:e.clientY,t:performance.now(),b:e.button,moved:pt.size>1};
  grab=false;
  if(hold&&e.pointerType!='mouse'&&pt.size==1){va.copy(hold.g.position);va.y+=4;va.project(cam);grab=Math.hypot((va.x+1)/2*innerWidth-e.clientX,(1-va.y)/2*innerHeight-e.clientY)<75}
  two=null
});
cv.addEventListener('pointermove',e=>{
  if(D.on&&!ride)return diveMove(e);
  const p=pt.get(e.pointerId);
  if(!p){if(hold&&e.pointerType=='mouse'){const g=ground(e.clientX,e.clientY);if(g)moveHold(g.x,g.z)}return}
  const dx=e.clientX-p.x,dy=e.clientY-p.y;
  p.x=e.clientX;
  p.y=e.clientY;
  if(down&&Math.hypot(e.clientX-down.x,e.clientY-down.y)>8)down.moved=true;
  if(!down||!down.moved)return;
  if(pt.size==2){
    const[a,b]=[...pt.values()],n={d:Math.hypot(a.x-b.x,a.y-b.y),a:Math.atan2(b.y-a.y,b.x-a.x),y:(a.y+b.y)/2};
    if(two&&!ride){zoom(two.d/n.d);let r=n.a-two.a;if(r>PI)r-=2*PI;if(r<-PI)r+=2*PI;turn(r,(n.y-two.y)*.005)}
    two=n;
    return
  }
  if(ride){
    rx-=dx*.006;
    ry=clamp(ry+dy*.006,-.8,2.2)
  }else if(grab&&hold){
    const g=ground(e.clientX,e.clientY-30);
    if(g)moveHold(g.x,g.z)
  }else if(down.b==2||down.b==1||e.shiftKey)turn(-dx*.006,dy*.005);else pan(dx,dy)
});
const up=e=>{
  if(D.on&&!ride)return diveUp(e);
  if(!pt.delete(e.pointerId))return;
  if(e.type=='pointerup'&&down&&!down.moved&&!pt.size&&!ride&&performance.now()-down.t<450){if(down.b==2)hold?cancel():select(null);else tap(e.clientX,e.clientY)}
  if(pt.size)down&&(down.moved=true);
  two=null
};
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
// Turn the piece in your hand one step, forward (1) or back (-1)
function spin(n){
  if(bp){if(turns(bp)){bp.r+=n>0?1:7;aimPart()}} // 7 forward is 1 back, and r never goes below 0
  else if(hold){hold.r+=n*PI/4;moveHold(hold.x,hold.z)}
}
// One notch of a mouse wheel is one step. A touch pad sends many small moves, so they are added up first.
let wheelSum=0,wheelT=0;
function wheelTurn(e){
  if(!bp&&!hold||menuUp)return;
  const now=performance.now();
  if(now-wheelT>250)wheelSum=0;
  wheelT=now;
  wheelSum+=e.deltaY*(e.deltaMode==1?33:e.deltaMode==2?100:1);
  if(Math.abs(wheelSum)<80)return;
  spin(Math.sign(wheelSum));
  wheelSum=0
}
cv.addEventListener('wheel',e=>{e.preventDefault();if(!D.on)zoom(Math.exp(clamp(e.deltaY,-120,120)*.0014));else wheelTurn(e)},{passive:false});
addEventListener('keydown',e=>{
  keyDown(e);
  if(e.repeat)return;
  if(e.code=='Escape'){
    FIX.stop();
    document.body.classList.remove('photo');
    showUI(true);
    ride?TRAIN.c||stopRide():hold||bp?cancel():D.on&&D.menu?TOOLBAR.list(false):D.card?closeCard():select(null);
    $('goal').hidden=false
  }
  if(e.code=='KeyR'&&!bp&&!hold&&FIX.at&&!menuUp){FIX.move();return}
  if(e.code=='KeyR'&&!bp&&!hold&&!menuUp&&D.on&&!D.card&&D.look&&D.look.it&&SEEDS.more(D.look.it))return PLANTER.open(D.look.it);
  if((e.code=='KeyQ'||e.code=='KeyE')&&bp&&!menuUp)hoist(e.code=='KeyE'?1:-1);
  if(e.code=='KeyR')spin(1);
  if(e.code=='Enter'&&bp&&document.activeElement.tagName!='BUTTON')placePart();
  if(e.code=='Enter'&&hold&&document.activeElement.tagName!='BUTTON')place()
});
addEventListener('keyup',keyUp);addEventListener('blur',keysOff);
function keyMove(dt){
  if(menuUp){V.gy+=dt*.035;return}
  if(D.on)return;
  const k=c=>keys[c]?1:0,s=dt*620,x=k('KeyD')+k('ArrowRight')-k('KeyA')-k('ArrowLeft'),y=k('KeyS')+k('ArrowDown')-k('KeyW')-k('ArrowUp');
  if(x||y)pan(-x*s,-y*s);
  const q=k('KeyQ')-k('KeyE');
  if(q)turn(q*dt*1.6,0)
}

$('bDive').onclick=e=>{D.on?diveOut():diveIn();e.currentTarget.blur()};
$('act').addEventListener('pointerdown',e=>{e.preventDefault();lastPtr='touch';G.held=!!G.tgt;if(G.tgt)G.grab=true});
$('act').addEventListener('click',()=>{if(G.held){G.held=false;return}if((D.sub||D.subL&&!G.tgt)&&subAct())return;if(D.in)podAct();else if(D.dry||verb(D.look)||!D.nearPod)act();else hatchIn()});
for(const q of['pointerup','pointercancel','pointerleave'])$('act').addEventListener(q,()=>G.grab=false);
$('pick').onclick=()=>{if(hold)cancel();else if(sel)select(null);D.menu=!D.menu;diveUI()};$('swim').onclick=()=>{if(D.dry||D.in||D.sm=='walk')return hop();D.cruise=!D.cruise;diveUI()};
$('bIn').onclick=()=>zoom(.75);$('bOut').onclick=()=>zoom(1.33);$('bTurn').onclick=()=>turn(PI/4,0);
$('bNight').onclick=()=>{jump=city.time>.22&&city.time<.72?.86:.3};let jump=null;
// how to play, in the pause menu: a picture of each key on a computer, a few sentences elsewhere
const KEYS=[['WASD','Swim or walk'],['Mouse','Look around'],['Space','Up, or jump indoors'],['C','Down'],['Shift','Fast, with a dive scooter'],['E','Use what you aim at'],
  ['Click','Options for a building'],['B','Builder'],['F','Fill the room you are in'],['L','Lights on or off'],['1 to 8','Quick slots'],['I','Inventory'],['T','Your people'],['J','Journal'],['M','Map'],['Shift + click','Eat or drink, in the inventory'],['P','Pause'],['F2','Bug picture'],['F8','Film camera'],['F9','Clear the screen']];
function helpText(){
  const h=$('help'),p=document.createElement('p');
  h.replaceChildren(p);
  if(D.on&&!coarse){
    p.textContent='Click the water to look around. At a sub dock, press E to build a submarine. Other keys, and a controller: see Controls.';
    h.append(...KEYS.map(([k,t])=>{
      const s=document.createElement('span'),b=document.createElement('kbd');
      b.textContent=k;
      s.append(b,t);
      return s
    }))
  }else if(D.on)p.textContent='Left thumb swims, right thumb looks. Tap Swim to keep moving and steer with one thumb. Tap Builder, pick something, aim, then tap Place. Tap food in your quick slots to eat it. In a room, tap a wall or a piece of furniture to change it.';
  else p.textContent=matchMedia('(pointer:coarse)').matches?'Drag to move, pinch to zoom, twist two fingers to turn. Tap a building for options, or tap a train or sub to ride it. The mask button dives in.':'Drag or WASD to move, right-drag or Q and E to turn, scroll to zoom. R rotates a building. Click a train or sub to ride it. V dives in.'
}
// The pause menu's pages are words in its column, like the rest: a page opens beside them, and the same word closes it.
// The game pauses with none open. "Options" on the main menu goes straight to the first.
{
  const S=[...$('menu').querySelectorAll('section[data-n]')],B=S.map(s=>{
    const b=document.createElement('button');
    b.textContent=s.dataset.n;
    b.onclick=()=>show(s.hidden?s:null);
    return b
  }),show=s=>{
    S.forEach((q,i)=>{
      q.hidden=q!=s;
      B[i].classList.toggle('on',q==s);
      B[i].setAttribute('aria-expanded',q==s)
    });
    $('menu').classList.toggle('page',!!s)
  };
  $('mTabs').append(...B);
  $('mBack').onclick=()=>menuUp?SAVES.resume():show(null); // on a phone, where a page covers the column
  $('menuBtn').onclick=()=>{
    $('menu').hidden=!$('menu').hidden;
    helpText();
    show(menuUp?S[0]:null)
  }
}
const showUI=v=>{for(const i of['top','side','dock'])$(i).style.visibility=v?'':'hidden'};
const sndT=()=>option('mSound','All sound',SOUND.on?'on':'off');
sndT();
$('mSound').onclick=()=>{SOUND.toggle();sndT()};
for(const e of['pointerup','keydown'])addEventListener(e,()=>SOUND.start(),{once:true,capture:true});
document.addEventListener('visibilitychange',()=>SOUND.hide(document.hidden||SAVES.paused()));
if(window.desktop){
  $('mFull').hidden=$('mQuit').hidden=false;
  $('mFull').onclick=()=>{$('menu').hidden=true;desktop.full()};
  $('mQuit').onclick=()=>{save();desktop.quit()}
}
let fpsE=null;
addEventListener('keydown',e=>{
  if(e.code!='F3')return;
  e.preventDefault();
  if(fpsE){fpsE.remove();fpsE=null}else{fpsE=document.createElement('div');fpsE.id='fps';document.body.append(fpsE)}
});
// Dev mode only: F4 turns the picture steps off one at a time, to find out which one causes something odd
const LOOKS=['everything on','soft shading off','smooth edges off','sharpening off','broken dots in pink'];
let looking=0;
addEventListener('keydown',e=>{
  if(e.code!='F4'||!G.dev||e.altKey)return;
  e.preventDefault();
  looking=(looking+1)%LOOKS.length;
  const q=LEVELS[level];
  fx.ao(coarse||looking==1?0:q.ao);
  fx.samples(looking==2?0:q.aa);
  fx.look(looking);
  say(`Picture test ${looking} of ${LOOKS.length-1}: ${LOOKS[looking]}. F4 for the next one.`)
});
let fpN=0,fpT=0;
const gpu=(()=>{
  try{
    const x=gl.getContext(),d=x.getExtension('WEBGL_debug_renderer_info');
    return String(x.getParameter(d?d.UNMASKED_RENDERER_WEBGL:x.RENDERER)).replace(/^ANGLE \(|\)$/g,'')
  }catch(e){return''}
})();
function fpsTick(raw){
  REPORT.pace(raw);
  if(!fpsE)return;
  fpT+=raw;
  if(++fpN<30)return;
  fpsE.textContent=`${Math.round(fpN/fpT)} frames a second
${innerWidth*dpr|0} x ${innerHeight*dpr|0}, picture ${QW[level]} (${QN[choice]})
${METER.text()}
${gpu}
${$('version')?.textContent||''}${looking?'\nPicture test: '+LOOKS[looking]:''}`;
  fpN=fpT=0
}
$('mUI').onclick=()=>{$('menu').hidden=true;showUI(false);setTimeout(()=>cv.addEventListener('pointerdown',()=>showUI(true),{once:true}),50)};
$('mAll').onclick=()=>{city.all=true;$('menu').hidden=true;tick();save();say('Every building is open')};
$('mMode').onclick=()=>{save();$('menu').hidden=true;go(!G.story)};$('mAgain').onclick=()=>SAVES.fresh(START_STORY);
$('mNew').onclick=()=>SAVES.fresh({v:1,b:[['spire',0,0,0,0]],l:[],time:.3,best:0});$('mDemo').onclick=()=>SAVES.fresh(START);

/* ---------- Tray (its pictures are made in loading.js) ---------- */
function drawTray(){
  CATALOG.draw();
  if(tab!='city'&&D.on)return drawParts();
  const t=$('tray'),x=t.scrollLeft;
  t.replaceChildren(...Object.keys(TYPES).filter(k=>solo()?KEEP.includes(k):!TYPES[k].node&&!TYPES[k].one||k=='spire'&&G.story&&!city.b.some(b=>b.t=='spire')).map(k=>{
    const d={name:TYPES[k].name,need:need(k)},b=document.createElement('button'),i=new Image,s=document.createElement('span');
    i.dataset.t=k;
    if(thumb[k])i.src=thumb[k];
    i.alt='';
    s.textContent=open(k)?d.name:`${d.need} residents`;
    b.append(i,s);
    // this list is for the view from above, and it has to say what is locked as well (Tyler, Jan 1 2027)
    if(G.story&&TECH.no(k)){
      LOCKS.mark(b,k);
      b.setAttribute('aria-label',d.name+', locked');
      b.onclick=()=>say(TECH.no(k));
      return b
    }
    if(G.story&&open(k)&&COST[k]){
      const c=document.createElement('div');
      c.className='cost';
      RK.forEach((q,j)=>{
        const n=COST[k][j];
        if(!n)return;
        const e=document.createElement('span'),o=document.createElement('i');
        o.style.background=RCOL[q];
        e.append(o,''+n);
        if(!G.dev&&G.res[q]<n)e.className='no';
        c.append(e)
      });
      b.append(c)
    }
    b.className=open(k)?(hold&&hold.t==k?'on':''):'lock';
    b.setAttribute('aria-label',open(k)?d.name+(G.story&&COST[k]?', costs '+RK.map((q,j)=>COST[k][j]+' '+q).join(', '):''):`${d.name}, unlocks at ${d.need} residents`);
    b.onclick=()=>open(k)?(hold&&hold.t==k?cancel():begin(k)):say(`${d.name} unlocks at ${d.need} residents`);
    return b
  }));
  t.scrollLeft=x;
  if(!hold&&!sel&&!ride)$('goal').hidden=false
}
