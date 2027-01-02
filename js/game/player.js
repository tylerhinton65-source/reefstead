/* ---------- Camera ---------- */
const V={x:4,z:4,d:78,yaw:.62,pit:.55,gx:4,gz:4,gd:78,gy:.62,gp:.55};let ride=null,rx=0,ry=0;const cp=new T.Vector3,cl=new T.Vector3;
function startRide(o,kind){
  unlock();
  ride={o,kind,first:true};
  HANDS.step(0,U.uT.value,0,innerWidth<innerHeight); // puts your hands away
  rx=ry=0;
  select(null);
  cancel();
  $('tray').hidden=$('goal').hidden=$('side').hidden=$('hand').hidden=true;
  $('dive').hidden=true;
  card(kind=='train'?'Riding the monorail':'Riding along in a sub','Drag to look around.',[['Stop riding',stopRide,'go']])
}
function stopRide(){
  TRAIN.end();
  ride=null;
  $('tray').hidden=$('goal').hidden=$('side').hidden=false;
  $('card').hidden=true;
  V.y=null;
  if(D.on){
    D.dry=false;
    D.p.copy(cam.position);
    D.v.set(0,0,0);
    const e=new T.Euler().setFromQuaternion(cam.quaternion,'YXZ');
    D.yaw=e.y;
    D.pit=clamp(e.x,-1.4,1.4);
    D.cruise=false;
    diveUI()
  }
}
/* ---------- Dive mode: first person swimming ---------- */
const D={on:false,p:new T.Vector3,v:new T.Vector3,yaw:0,pit:0,jx:0,jy:0,cruise:false,lx:0,ly:0,breath:3,hint:0,menu:false,fy:0,fp:0};
// Coarse solid map of each building, so you can swim under decks and through open halls.
const VX={},CS=.5;
// like: the kind of building it is, when id is a changed version of one, such as an upgraded mine
function solidMap(id,like=id){
  if(VX[id])return VX[id];
  const h=Math.ceil(TYPES[like].h)+4,W=Math.ceil((TYPES[like].r+5)/CS)*2,Hh=Math.ceil((h+2)/CS),a=new Uint8Array(W*W*Hh),B=BK[id];
  for(const g of[B.a,B.g,...B.more||[],TYPES[like].plug&&TYPES[like].plug()]){
    if(!g)continue;
    const p=g.attributes.position.array,ix=g.index&&g.index.array;
    for(let i=0,L=ix?ix.length:p.length/3;i<L;i+=3){
      const[A,E,F]=ix?[ix[i]*3,ix[i+1]*3,ix[i+2]*3]:[i*3,i*3+3,i*3+6];
      const ax=p[A],ay=p[A+1],az=p[A+2],ux=p[E]-ax,uy=p[E+1]-ay,uz=p[E+2]-az,wx=p[F]-ax,wy=p[F+1]-ay,wz=p[F+2]-az,n=Math.max(1,Math.ceil(Math.max(Math.hypot(ux,uy,uz),Math.hypot(wx,wy,wz),Math.hypot(ux-wx,uy-wy,uz-wz))/.4));
      for(let q=0;q<=n;q++)for(let r=0;r<=n-q;r++){
        const u=q/n,v=r/n,X=Math.floor((ax+ux*u+wx*v)/CS)+W/2,Y=Math.floor((ay+uy*u+wy*v+2)/CS),Z=Math.floor((az+uz*u+wz*v)/CS)+W/2;
        if(X>=0&&Z>=0&&Y>=0&&X<W&&Z<W&&Y<Hh)a[X+W*(Z+W*Y)]=1
      }
    }
  }
  return VX[id]={a,W,Hh}
}
function solidAt(x,y,z){if(BELOW.deep)return BELOW.solid(x,y,z);return SHIP.solid(x,y,z)&&SHIP.b||VISIT.solid(x,y,z)||CRAG.solid(x,y,z)||CAMP.solid(x,y,z)||solidIn(PLACES.sites,x,y,z)||solidIn(city.b,x,y,z)||ATLANTIS.solid(x,y,z)||GALLEON.solid(x,y,z)||CARRIER.solid(x,y,z)||PAINTED.solid(x,y,z)||CHIMES.solid(x,y,z)||NOOKS.solid(x,y,z)||BONES.solid(x,y,z)||HARBOR.solid(x,y,z)||BABYLON.solid(x,y,z)||UNDER.solid(x,y,z)}
function solidIn(L,x,y,z){
  for(const b of L){
    if(b.m||TYPES[b.t].own)continue; // a base piece: baseSolid knows it. Atlantis, the galleon, the carrier and the harbor: their own solid
    const dx=x-b.x,dz=z-b.z,R=TYPES[b.t].r+5;
    if(dx*dx+dz*dz>R*R)continue;
    const m=solidMap(b.shape||b.t,b.t),c=Math.cos(b.r),s=Math.sin(b.r),X=Math.floor((dx*c-dz*s)/CS)+m.W/2,Z=Math.floor((dx*s+dz*c)/CS)+m.W/2,Y=Math.floor((y-b.y+2)/CS);
    if(X>=0&&Z>=0&&Y>=0&&X<m.W&&Z<m.W&&Y<m.Hh&&m.a[X+m.W*(Z+m.W*Y)])return b
  }
  return null
}
const BODY=[[0,0,0],[.42,0,0],[-.42,0,0],[0,0,.42],[0,0,-.42],[0,.42,0],[0,-.5,0]];
const blocked=(x,y,z)=>BODY.some(o=>solidAt(x+o[0],y+o[1],z+o[2])||SMOKERS.solid(x+o[0],y+o[1],z+o[2])||baseSolid(x+o[0],y+o[1],z+o[2]))||city.l.some(l=>l.pts.some(q=>Math.abs(q.y-y-.1)<1&&Math.hypot(q.x-x,q.z-z)<1.35));
function scootBody(k){
  k.add(new T.LatheGeometry([[0,-.24],[.09,-.23],[.135,-.15],[.15,0],[.145,.14],[.1,.26],[.055,.31],[0,.315]].map(p=>new T.Vector2(...p)),40).rotateX(PI/2),YEL,0,null,1);
  for(const z of[-.12,.12])k.to(.15,.008,0,0,z,DRKC,0,0,0,PI*2,40);
  k.add(new T.LatheGeometry([[.152,-.05],[.156,-.045],[.156,.045],[.152,.05]].map(p=>new T.Vector2(...p)),40).rotateX(PI/2),WHT,0,null,1);
  k.cy(.062,.062,.03,0,0,.312,DRKC,0,28,PI/2);
  k.cy(.048,.048,.012,0,0,.33,'#fff3c4',.45,28,PI/2);
  k.to(.235,.014,0,0,-.3,PET,0,0,0,PI*2,56);
  k.to(.235,.014,0,0,-.22,PET,0,0,0,PI*2,56);
  k.add(new T.CylinderGeometry(.237,.237,.075,56,1,true).rotateX(PI/2),WHT,0,k.m(0,0,-.26),1);
  for(let i=0;i<3;i++){const a=i*PI*2/3+PI/6;k.st([Math.sin(a)*.1,Math.cos(a)*.1,-.16],[Math.sin(a)*.235,Math.cos(a)*.235,-.26],.011,GRY,10)}
  k.rb(.15,.045,.24,.04,0,.158,.0,DRKC);
  k.rb(.11,.012,.1,.015,0,.186,-.05,'#04262c');
  k.bx(.09,.004,.012,0,.194,-.075,TEA,1);
  k.bx(.06,.004,.012,-.015,.194,-.05,COR,1);
  k.bx(.075,.004,.012,-.007,.194,-.025,TEA,1);
  k.cy(.012,.012,.02,.035,.19,.06,RED2,.95,12);
  for(let i=0;i<4;i++)k.bx(.07,.006,.012,0,.183,.05+i*.018,GRY);
  for(const s of[-1,1]){k.pipe([[s*.1,.05,.0],[s*.2,.075,-.02],[s*.215,.082,-.09],[s*.222,.078,-.155]],.013,DRKC);}
}
const scoot=(()=>{
  const k=new Kit;
  scootBody(k);
  const own=new Kit; // your arms, apart: js/game/hands.js has better ones a moment later
  ARMS.mk(own);
  const g=new T.Group,m=new T.Mesh(k.geo(),mHull),arms=new T.Mesh(own.geo(),mHull);
  arms.frustumCulled=false;
  m.add(arms);
  g.userData.m=m;
  g.userData.arms=arms;
  m.rotation.y=PI;
  g.add(m);
  const f=new Kit;
  for(let i=0;i<5;i++)f.add(new T.BoxGeometry(.18,.05,.006),'#5b727a',0,new T.Matrix4().makeRotationZ(i*PI*2/5).multiply(f.m(.115,0,0,.6)),2);
  f.sp(.035,0,0,0,COR,0,1,1,1,16);
  const pr=new T.Mesh(f.geo(),mHull);
  pr.position.set(0,0,.26);
  g.add(pr);
  g.userData.pr=pr;
  g.visible=false;
  m.frustumCulled=pr.frustumCulled=false;
  cam.add(g);
  return g
})();
scene.add(cam);
const torch=new T.SpotLight(0xfff0cf,0,60,.52,.7,1);
torch.position.set(0,-.35,-1.800);
torch.target.position.set(0,-.3,-10);
cam.add(torch,torch.target);
// the flashlight comes on by itself where it is dark. L turns it off or on: null leaves it to the dark, true and false are your choice
let torchOn=null;
const torchNeed=()=>Math.max(1-day*1.6,ss(-8,-20,D.p.y),0);
const torchGoal=()=>(torchOn==null?torchNeed():+torchOn)*22*LOOT.n.lamp*GEAR.lamp();
function torchKey(){
  const dark=torchNeed()>.1,on=!(torchOn??dark);
  torchOn=on==dark?null:on;
  torch.intensity=torchGoal(); // at once, like a switch
  SOUND.play('switch')
}
const quiet=()=>{
  document.body.classList.toggle('quiet',D.on&&!ride&&!D.menu&&!INV.open);
  document.body.classList.toggle('building',D.on&&!ride&&!!D.menu)
};
document.addEventListener('pointerlockchange',()=>{
  // the browser takes a moment to give the mouse away. If a menu or the aquarium came up meanwhile, let go of it again
  if(document.pointerLockElement==cv&&(AQUA.on||SAVES.paused()))return document.exitPointerLock();
  // taking the mouse back shuts the build list
  if(D.menu&&document.pointerLockElement==cv){D.menu=false;diveUI()}else quiet()
});
// the old view from above, with its mask button and V: only in dev mode and the old sandbox (Tyler, Dec 31 2026: "remove the divers mask")
const aerial=()=>!G.story||G.dev;
function diveUI(){
  const o=D.on&&!ride;
  document.body.classList.toggle('diving',D.on);
  $('dive').hidden=!o;
  $('dDep').hidden=!D.on;
  $('hand').hidden=!o||!coarse;
  $('pick').textContent=D.menu?'Close':'Build';
  quiet();
  $('swim').textContent=D.dry||D.in||D.sm=='walk'?'Jump':D.cruise?'Stop':D.sub?'Drive':'Swim';
  $('swim').className=D.cruise?'on':'';
  $('swim').setAttribute('aria-pressed',D.cruise);
  $('bDive').hidden=$('bNight').hidden=!aerial(); // the moon changes the time of day
  $('bDive').setAttribute('aria-label',D.on?'Go back to the city view':'Dive in and swim');
  HANDS.step(0,U.uT.value,0,innerWidth<innerHeight);
  document.body.classList.toggle('insub',!!D.sub&&o);
  $('subL').hidden=!D.sub;
  $('subV').hidden=!D.sub||D.sm=='walk';
  $('subV').textContent=D.sm=='out'?'Inside':'Outside';
  $('pick').hidden=!!D.sub;
  document.body.classList.toggle('dry',!!D.dry&&D.on);
  document.body.classList.toggle('inside',!!D.in&&D.on);
  $('joy').hidden=true;
  D.jx=D.jy=0;
  drawTray()
}
// Browsers refuse the mouse for about a second after Escape. Without a second try you could only turn by dragging, up to the edge of the screen
const lock=again=>{
  if(coarse||!D.on||ride||AQUA.on||PAINTS.open||document.pointerLockElement==cv)return;
  const no=()=>{if(again!=='again')setTimeout(()=>SAVES.retake(),1400)};
  try{const q=cv.requestPointerLock();q&&q.catch&&q.catch(no)}catch(e){no()}
};
const unlock=()=>{if(document.pointerLockElement)document.exitPointerLock()};
function diveIn(){
  if(G.story){
    if(ride)stopRide();
    cancel();
    select(null);
    D.on=true;
    U.uFade.value.set(.4,1.6);
    cam.near=.06;
    size();
    D.dry=!!cellAt(D.p.x,D.p.y-.6,D.p.z);
    if(D.dry)D.feet=D.p.y-EYE;
    if(D.camp)return CAMP.board();
    if(D.in||!D.p.lengthSq())return podIn();
    diveUI();
    if(lastPtr=='mouse')lock();
    return
  }
  if(ride)stopRide();
  cancel();
  select(null);
  D.on=true;
  D.menu=D.cruise=false;
  D.yaw=V.yaw;
  D.pit=.02;
  let d=24;
  D.p.set(V.x+Math.sin(V.yaw)*d,0,V.z+Math.cos(V.yaw)*d);
  D.p.y=H(D.p.x,D.p.z)+7;
  for(let i=0;i<30&&[0,3,6,9,12].some(q=>blocked(D.p.x-Math.sin(V.yaw)*q,D.p.y,D.p.z-Math.cos(V.yaw)*q));i++)D.p.y+=1;
  D.v.set(0,0,0);
  U.uFade.value.set(.4,1.6);
  cam.near=.1;
  size();
  diveUI();
  if(lastPtr=='mouse')lock();
  $('goal').hidden=false;
  say(coarse?'Left thumb swims, right thumb looks. For one thumb, tap Swim and just steer.':'WASD to swim, Space and C for up and down, Shift to go fast.')
}
function diveOut(){
  if(D.sub){const p=D.sub.s.p;D.p.copy(p);leaveSub()}
  if(D.dry){
    const m=base.m.flatMap(LID.hatches)[0];
    D.dry=false;
    D.sit=D.climb=null;
    if(m&&m.d==LID.UP)LID.outside(m.m,D.p);
    else if(m){D.p.set(m.i*CE+DX[m.d]*4.2,sideY(m.m,m.d)+1.5,m.k*CE+DZ[m.d]*4.2)}
  }
  unlock();
  G.grab=false;
  G.fire=0;
  G.tgt=null;
  beam.m.visible=beam.b.visible=false;
  D.on=D.menu=false;
  cancel();
  V.gx=V.x=D.p.x;
  V.gz=V.z=D.p.z;
  V.yaw=V.gy=D.yaw;
  V.y=null;
  V.gd=Math.max(V.gd,55);
  U.uFade.value.set(9,26);
  cam.near=.5;
  torch.intensity=0;
  size();
  diveUI()
}
// In a sub the mouse steers. Holding the right button looks around instead (D.fy, D.fp); on a phone, so does dragging while you drift
const free={on:false};
addEventListener('mousedown',e=>{if(e.button==2)free.on=true});
addEventListener('mouseup',e=>{if(e.button==2)free.on=false});
addEventListener('blur',()=>free.on=false);
const look=(dx,dy,k)=>{
  if(D.sub&&D.sm!='walk'&&(free.on||lastPtr=='touch'&&!D.go)){
    D.fy-=dx*k;
    D.fp=clamp(D.fp-dy*k,-1.2,1.2);
    return
  }
  D.yaw-=dx*k;D.pit=clamp(D.pit-dy*k,-1.45,1.45);D.lx=clamp(D.lx+dx*k,-.3,.3);D.ly=clamp(D.ly+dy*k,-.3,.3)};
const fw=new T.Vector3,wish=new T.Vector3;
function aimSpot(){
  const h=hold,r=TYPES[h.t].r,d=fw,L=Math.hypot(d.x,d.z)||.01;
  let far=r+16;
  for(let t=1;t<70;t+=.7)if(D.p.y+d.y*t<H(D.p.x+d.x*t,D.p.z+d.z*t)){far=t*L;break}
  far=clamp(far,r+5,r+42);
  const at=f=>({x:D.p.x+d.x/L*f,z:D.p.z+d.z/L*f}),
    ok=f=>{
      const a=at(f);
      if(why(h.t,Math.round(a.x),Math.round(a.z),h.from))return false;
      const y=H(a.x,a.z)+5;
      for(let i=2;i<56;i++)for(const w of[-.6,0,.6])if(i>(D.in?20:0)&&solidAt(mix(D.p.x,a.x-d.z/L*r*w,i/56),mix(D.p.y,y,i/56),mix(D.p.z,a.z+d.x/L*r*w,i/56)))return false;
      return true
    };
  if(TYPES[h.t].node)return MINES.snapTo(at(far).x,at(far).z,h.from)||{...at(far),no:false};
  if(!TYPES[h.t].vent)for(let o=0;o<40;o+=1.5){if(ok(far+o))return at(far+o);if(far-o>r+5&&ok(far-o))return at(far-o)}
  return{...at(far),no:!TYPES[h.t].vent}
}
function dive(dt){
  if(podGo)return podGlide(dt);
  if(SHIP.go)return SHIP.glide(dt);
  if(VISIT.go)return VISIT.glide(dt);
  if(VISIT.on)return VISIT.walk(dt);
  if(CAMP.go)return CAMP.sliding(dt);
  if(D.camp)return CAMP.walk(dt);
  if(D.boat)return SHIP.walk(dt);
  if(D.in){inPod(dt);if(bp){aimPart()}return}
  if(D.dry)return walk(dt);
  const k=(...c)=>c.some(q=>keys[q])?1:0,f=clamp(k('KeyW','ArrowUp')-k('KeyS','ArrowDown')+D.jy+(D.cruise?1:0),-1,1),r=clamp(k('KeyD','ArrowRight')-k('KeyA','ArrowLeft')+D.jx,-1,1),u=k('Space')-k('KeyC','ControlLeft'),fast=k('ShiftLeft','ShiftRight')||D.cruise&&D.jy>.5;
  fw.set(-Math.sin(D.yaw)*Math.cos(D.pit),Math.sin(D.pit),-Math.cos(D.yaw)*Math.cos(D.pit));
  wish.set(Math.cos(D.yaw)*r,u,-Math.sin(D.yaw)*r).addScaledVector(fw,f);
  D.paddle=f||r||u>0?1:0; // your arms swim (hands.js)
  if(wish.lengthSq()>1)wish.normalize();
  wish.multiplyScalar(swimPace()[fast?1:0]*LOOT.n.swim*NEEDS.slow());
  D.v.lerp(wish,1-Math.exp(-dt*(wish.lengthSq()>.1?3.2:1.8)));
  const p=D.p,n=Math.max(1,Math.ceil(D.v.length()*dt/.22));
  if(blocked(p.x,p.y,p.z)){p.y+=dt*7;p.x+=D.v.x*dt;p.z+=D.v.z*dt}else for(let i=0;i<n;i++)for(const a of['x','y','z']){const o=p[a];p[a]+=D.v[a]*dt/n;if(blocked(p.x,p.y,p.z)){p[a]=o;D.v[a]=0}}
  for(const d of decor)
    if(d.rock)
      for(const o of d.L)
        if(o.s>2.2){
          const dx=p.x-o.x,dy=(p.y-o.y)*1.3,dz=p.z-o.z,q=Math.hypot(dx,dy,dz),R=o.s*.95+.5;
          if(q<R&&![...city.b,...PLACES.sites].some(b=>Math.hypot(b.x-o.x,b.z-o.z)<TYPES[b.t].r+o.s*.9)&&!feetL.some(b=>Math.hypot(b.x-o.x,b.z-o.z)<b.r+o.s*.9)){p.x+=dx/q*(R-q);p.y+=Math.max(0,dy/q*(R-q));p.z+=dz/q*(R-q)}
        }
  const q=Math.hypot(p.x,p.z);
  if(q>WILDS.EDGE){p.x*=WILDS.EDGE/q;p.z*=WILDS.EDGE/q}
  WILDS.push(p);
  CRAG.push(p);
  DEPOT.push(p);
  const g=H(p.x,p.z)+.9;
  if(p.y<g&&!UNDER.open(p)&&!BELOW.open(p)){p.y=g;D.v.y=Math.max(0,D.v.y)}
  hullPush(p,D.v,dt);
  UNDER.flow(p,dt,blocked);
  WEATHER.flow(p,dt,blocked);
  CURRENTS.flow(p,dt,blocked);
  UNDER.float(p,D.v,dt,wish.y/swimPace()[0]);
  BELOW.float(p,D.v,dt,wish,u);
  SURFACE.float(p,D.v,dt,U.uT.value,wish.y/swimPace()[0]);
  const t=U.uT.value,sp=D.v.length();
  cam.position.copy(p);
  cam.position.y+=Math.sin(t*1.1)*.05;
  cam.rotation.set(D.pit,D.yaw,WEATHER.tip+CURRENTS.tip+Math.sin(t*.7)*.008-clamp((Math.cos(D.yaw)*D.v.x-Math.sin(D.yaw)*D.v.z)*.006,-.06,.06),'YXZ');
  cam.updateMatrixWorld();
  V.now=22;
  V.x=V.gx=p.x;
  V.z=V.gz=p.z;
  V.yaw=V.gy=D.yaw;
  D.lx*=1-Math.min(1,dt*7);
  D.ly*=1-Math.min(1,dt*7);
  const narrow=innerWidth<innerHeight;
  HANDS.step(dt,t,sp,narrow);
  scoot.userData.pr.rotation.z+=dt*(2+sp*3.5);
  torch.intensity=mix(torch.intensity,torchGoal(),Math.min(1,dt*2));
  if(sp>3&&R()<dt*sp*1.1)bubble(p.x-fw.x*1.1,p.y-.7,p.z-fw.z*1.1,1,.25);
  D.breath-=dt;
  if(D.breath<0){D.breath=4+R()*2;SOUND.breath();bubble(p.x+fw.x*.7,p.y-.15,p.z+fw.z*.7,5,.18)}
  $('sDep').textContent=depthText(p.y);
  baseAim(dt);
  if(G.story)gather(dt);
  homeMark();
  {
    const a=$('act'),pb=G.story&&!G.tgt&&!hold&&!sel&&podB(),nr=pb&&(SHIP.b?SHIP.near():atHatch(pb)),inT=SHIP.b?'Climb aboard':'Open the hatch';
    D.nearPod=nr;
    const vb2=!G.tgt&&!bp&&verb(D.look),l=G.tgt?'Grab':bp?'':!vb2&&nr?inT:vb2?vb2.replace('Go inside','Go in'):'';
    if(a.textContent!=l&&l)a.textContent=l;
    if(a.hidden!=!l)a.hidden=!l
  }
  if(hold){const a=aimSpot();if(Math.round(a.x)!=hold.x||Math.round(a.z)!=hold.z||a.no!=hold.no)moveHold(a.x,a.z,a.no)}
  {const l=!G.tgt&&!verb(D.look)&&!D.nearPod?subLabel():'';D.subL=l;if(l){const a=$('act');if(a.textContent!=l)a.textContent=l;a.hidden=false}}
  D.hint-=dt;
  if(D.hint<0){
    D.hint=.2;
    let b=null;
    let far=1;
    if(!hold&&!sel&&!bp)for(;far<30&&!b;far+=.45)b=solidAt(p.x+fw.x*far,p.y+fw.y*far,p.z+fw.z*far);
    // the parts of the Hanging Gardens have names of their own
    const part=b&&b.t=='babylon'&&BABYLON.nameAt(p.x+fw.x*(far-1.2),p.y+fw.y*(far-1.2),p.z+fw.z*(far-1.2));
    if(!verb(D.look)||hold||G.tgt)
      $('aimT').textContent=bp?bp.bad||(coarse?'':placeHint()):D.look&&D.look.it?ITEMS[D.look.it.t].n:hold?(hold.bad||(coarse?'':'Click to build, wheel or R to turn, right click or B to go back')):G.tgt?(coarse?RN[G.tgt.k]:`Hold to gather ${RN[G.tgt.k].toLowerCase()}`):G.shut?TOOLBAR.swap(RN[G.shut.k]):D.nearPod?(coarse?'':SHIP.b?'E: Climb aboard':'E: Open the hatch'):b&&b.t!='boat'?(b.t=='pod'?'Life pod. The hatch is round the back':part||(far<24&&PLACES.list[b.t]?'':TYPES[b.t]?.name||b.name)||''):'';
    if(D.subL&&!coarse)$('aimT').textContent='E: '+D.subL;
  }
}
