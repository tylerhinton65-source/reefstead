/* ---------- Your submarines: built at a sub dock, parked wherever you leave them ---------- */
const WARNDEEP=14; // metres above the limit where PAM speaks up: a few seconds at full speed down
const SUBS=[['tadpole',{iron:6,sand:4,copper:3},'A little sub with a dry cabin under a clear dome, so your air stays full. You pedal, so it never runs out of power. Goes down to '+depthText(-6)+'.'],['minnow',{iron:14,sand:8,copper:9},'A bigger cabin with sonar. The fastest one. No depth limit, deep enough for the wreck and the cave.'],['manatee',{iron:30,sand:18,copper:20},'A home that moves, with rooms to walk around, a bunk and a pool to swim out of. Goes down to '+Math.round(depthFeet(130)/5)*5+' ft.']].map(([k,cost,txt],i)=>({k,cost,txt,i,d:MORESUBS.all[i]}));
const fleet=[],made=[];let lampOn=null,lampK=0,deepT=0,subF=0;
const shade={p:new T.Vector3,w:0,t:0}; // where your sub was when the shadows were last drawn
const cabL=coarse?[]:[0,1,2].map(()=>{const p=new T.PointLight(0xffffff,0,3,1.6);p.userData.i=0;scene.add(p);return p}),headL=coarse?null:new T.SpotLight(0xfff0cf,0,70,.5,.75,1);
if(headL)scene.add(headL,headL.target);
const dryS=()=>D.sub&&D.sm!='out',inS=()=>D.sub;
const mI=new T.Matrix4,q1=new T.Vector3,q2=new T.Vector3,sE=new T.Euler(0,0,0,'YXZ'),sQ=new T.Quaternion,wrapA=a=>((a+PI)%(2*PI)+2*PI)%(2*PI)-PI;
function addSub(i,x,y,z,yaw,...kit){
  const S=SUBS[i];
  let m=made[i];
  if(!m){
    m=made[i]=PLAYERSUB.assemble(S.d,k=>build(bakeKit(k)),{small:coarse});
    m.g.traverse(o=>{if(o.isMesh&&(o.userData.fine||o.parent==m.cabin||o.parent==m.pilot))o.castShadow=false});
    scene.add(m.g)
  }
  m.g.visible=true;
  m.redraw();
  const e={i,k:S.k,d:S.d,sub:m,s:PLAYERSUB.fresh(x,y,z,yaw),st:{batt:.93,air:.98,lights:false,speed:0,thr:0,turn:0,rise:0,ground:H,marks:[]}};
  m.place(e.s);
  m.g.updateMatrixWorld(true);
  ABOARD.load(e,kit);
  fleet.push(e);
  return e
}
// the lights go back to the sea first: hiding one with its sub changes how many there are, and then every effect is made again
function clearFleet(){
  SLIPWAY.clear();
  leaveSub();
  if(headL)scene.add(...cabL,headL,headL.target);for(const e of fleet)e.sub.g.visible=false;fleet.length=0}
function subHit(e,x,y,z,yaw){
  const b=e.d.body,S=Math.sin(yaw),C=Math.cos(yaw);
  for(const[l,w,h]of[[0,0,0],[1,0,0],[-1,0,0],[.55,.85,0],[.55,-.85,0],[-.55,.85,0],[-.55,-.85,0],[0,0,.95],[0,0,-.95],[1.25,0,0],[.6,0,.8],[-.6,0,.8]]){
    const X=x+S*b.l*l+C*b.w*w,Z=z+C*b.l*l-S*b.w*w,Y=y+b.h*h;
    if(solidAt(X,Y,Z)||baseSolid(X,Y,Z))return true
  }
  for(const o of fleet)if(o!=e&&Math.hypot(o.s.p.x-x,o.s.p.z-z)<(o.d.body.l+b.l)*.8&&Math.abs(o.s.p.y-y)<o.d.body.h+b.h)return true;
  return false
}
const canPay=q=>!G.story||G.dev||RK.every(k=>G.res[k]>=q.cost[k])&&!HAUL.lack(q.k).length,
  costT=q=>[...RK.map(k=>`${q.cost[k]} ${k}`),HAUL.words(q.k)].filter(Boolean).join(', ')+HAUL.lack(q.k).map(([n,w])=>`. You need ${n} more ${w}`).join('');
const nearDock=()=>D.on&&!D.in&&!D.dry&&!D.sub&&city.b.find(b=>b.t=='dock'&&Math.hypot(b.x-D.p.x,b.z-D.p.z)<TYPES.dock.r+7);
// out: beside the hall of the dock, also when its berth is free
function launch(i,b,out){
  const o=fleet.find(e=>e.i==i),d=SUBS[i].d,t={i,d};
  if(b.m&&b.slip&&!out&&SLIPWAY.small(i))return SLIPWAY.moor(o||addSub(i,b.x,b.y+2,b.z,b.r),b);
  if(o)SLIPWAY.unmoor(o);
  let at=b.m?QUAY.park(d,b,(x,y,z,a)=>subHit(o||t,x,y,z,a)):null;
  for(let r=TYPES.dock.r+d.body.l+2;r<70&&!at;r+=3)for(let j=0;j<12&&!at;j++){
    const a=b.r+j*2.4,x=b.x+Math.sin(a)*r,z=b.z+Math.cos(a)*r,y=H(x,z)+d.near+2.2;
    if(62-y<d.handling.limit-3&&Math.hypot(x,z)<WILDS.EDGE-20&&BERTHS.free(o||t,x,y,z,a+PI/2))at=[x,y,z,a+PI/2]
  }
  if(!at){say('There is no room to launch it here');return null}
  if(o){o.s=PLAYERSUB.fresh(...at);o.sub.place(o.s);o.sub.g.updateMatrixWorld(true);return o}
  return addSub(i,...at)
}
// Tyler, Jan 2 2027: "Instead of the tadpole, lets go straight to the second submarine". Who has one keeps it.
// It is still there in old games that reach the first dock before the Minnow. Empty NOT_BUILT (and TECH.LATER) and it can be built again
const NOT_BUILT=['tadpole'],notNow=S=>NOT_BUILT.includes(S.k)&&(G.craft||!TECH.no('minnow'));
function subYard(b){
  unlock();
  sel=null;
  ringG.visible=false;
  const rest=SUBS.filter(S=>!fleet.some(e=>e.i==S.i)&&!notNow(S)),nx=rest.find(S=>!TECH.no(S.k))||rest[0],A=[],shut=nx?TECH.no(nx.k):'';
  for(const S of SUBS)
    if(fleet.some(e=>e.i==S.i))
      {
      const inn=b.slip&&SLIPWAY.small(S.i),here=inn&&SLIPWAY.held(b)?.i==S.i,N=S.d.name;
      A.push([here?`Climb into the ${N}`:inn?`Bring the ${N} in`:D.on?`Get in the ${N}`:`Swim to the ${N}`,()=>{
        if(SLIPWAY.act)return;
        quick(()=>{
          closeCard();
          const e=launch(S.i,b);
          if(!e)return;
          if(!D.on)diveIn();
          if(D.in)podOut();
          if(inn&&!here)return QUAY.stepOut(b);
          D.dry=false;
          enterSub(e);
          if(here)SLIPWAY.leave(e)
        })
      }])
    }
  if(nx)
    A.push([`Build the ${nx.d.name}`,()=>{
      if(shut||!canPay(nx)||SLIPWAY.act)return;
      if(!POWER.on(b))return say('The dock needs power to build a sub');
      quick(()=>{
        const e=launch(nx.i,b);
        if(!e)return;
        if(G.story&&!G.dev){for(const k of RK)G.res[k]-=nx.cost[k];HAUL.pay(nx.k,1);resHud()}
        closeCard();
        if(!D.on)diveIn();
        if(D.in)podOut();
        if(b.slip){
          // you watch it being built: from beside the pool, or from the water when it is too long for the hall
          if(e.dock)QUAY.stepOut(b,true);else SLIPWAY.watch(e);
          SLIPWAY.born(e,b);
          if(lastPtr!='touch')lock()
        }else{
          bubble(e.s.p.x,e.s.p.y,e.s.p.z,50,e.d.body.l);
          SOUND.play('lower');
          D.dry=false;
          enterSub(e)
        }
        save()
      })
    },'go',!!shut||!canPay(nx)]);
  A.push(['Close',()=>{closeCard();lock()}]);
  if(nx&&!shut)HAUL.want(nx.k);
  D.card={yard:1};
  card('Sub yard',shut?`${nx.d.name}: ${shut}.`:nx?`${nx.d.name}: ${nx.txt}${G.story?` Costs ${costT(nx)}.`:''}`:'Every sub is yours. Pick one and it will be waiting here.',A)
}
function enterSub(e,walkIn){
  SOUND.door();
  cancel();
  select(null);
  D.look=null;
  G.tgt=null;
  G.grab=false;
  beam.m.visible=beam.b.visible=false;
  D.cruise=D.menu=false;
  D.sub=e;
  e.s.v.set(0,0,0);
  e.sub.redraw();
  cabL.forEach((p,j)=>{const l=(e.d.lights||[])[j];e.sub.g.add(p);p.userData.i=l?l.i:0;if(l){p.position.set(...l.at);p.color.set(l.c);p.distance=l.d}});
  if(headL){headL.position.set(0,.3,e.d.bow);headL.target.position.set(0,-1.8,e.d.bow+10);e.sub.g.add(headL,headL.target)}
  U.uSubR.value.set(...e.d.cut);
  cam.near=.06;
  U.uFade.value.set(.4,1.6);
  if(walkIn)subFoot(0,e.d.walk.pool[1]+1.12,0);else{D.sm='seat';D.yaw=e.s.yaw-PI;D.pit=0}
  D.fy=D.fp=0;
  size();
  diveUI();
  if(lastPtr!='touch')lock();
  if(!G.toldS||G.toldS<e.i+1){
    G.toldS=e.i+1;
    say(walkIn?'Walk to the glass nose and take the helm.':coarse?'Left thumb drives, right thumb looks, and the nose follows where you look.':'W and S to drive, the nose follows your mouse. Hold right click to look around. Space and C for up and down.')
  }
}
const foot={x:0,z:0,bob:0};function subFoot(x,z,yaw){D.sm='walk';foot.x=x;foot.z=z;D.yaw=D.sub.s.yaw+yaw-PI;D.pit=-.04}
function leaveSub(){
  if(!D.sub)return;
  const e=D.sub;
  D.sub=null;
  D.sm='';
  e.s.v.set(0,0,0);
  e.s.thr=0;
  mGlass.opacity=.17;
  U.uSubR.value.set(.001,.001,.001);
  cabL.forEach(p=>p.userData.i=p.intensity=0);
  // back to the scene: a parked sub is hidden far away, and losing its lights would freeze the game for a while
  if(headL){headL.intensity=0;scene.add(...cabL,headL,headL.target)}
  e.sub.beam.value=0;
  lampK=0;
  document.body.classList.remove('insub');
  size()
}
const poolAt=e=>q2.set(...e.d.walk.out).applyMatrix4(e.sub.g.matrixWorld);
function nearSub(){
  let b=null,bd=1.55;
  if(D.on&&!D.in&&!D.dry&&!D.sub)
    for(const e of fleet){
      mI.copy(e.sub.g.matrixWorld).invert();
      q1.copy(D.p).applyMatrix4(mI);
      const B=e.d.body,f=Math.hypot(q1.x/(B.w+.8),q1.y/(B.h+.8),q1.z/(B.l+1));
      if(f<bd){bd=f;b=e}
    }
  return b
}
function subLabel(){
  const e=D.sub;
  if(e){
    if(SLIPWAY.rides(e))return'Skip';
    const ashore=QUAY.at(e);
    if(ashore&&SLIPWAY.small(e.i)&&ashore.slip)return SLIPWAY.act?'':'Dock';
    if(D.sm=='walk'){const n=e.d.walk.near(foot.x,foot.z);return n=='helm'?'Take the helm':n=='pool'?ashore?'Go into the dock':'Swim out':n=='bunk'&&G.story?WARM.bed():''}
    return e.d.walk?'Stand up':ashore?'Go into the dock':'Swim out'
  }
  if(D.in||D.dry||hold||bp||sel)return'';
  if(LOOT.label())return LOOT.label();
  if(CHIMES.label())return CHIMES.label();
  if(NOOKS.label())return NOOKS.label();
  if(BONES.label())return BONES.label();
  if(SEAL.label())return SEAL.label();
  if(NEEDS.label())return NEEDS.label();
  const n=nearSub();
  return n?'Climb in':nearDock()&&!D.card?'Sub yard':''
}
function subAct(){
  const a=subLabel(),e=D.sub;
  if(!a)return false;
  if(a=='Skip'){SLIPWAY.skip();return true}
  if(a=='Dock'){SLIPWAY.enter(e,QUAY.at(e));return true}
  if(!e&&LOOT.label()==a)return LOOT.open();
  if(!e&&CHIMES.label()==a)return CHIMES.act();
  if(!e&&NOOKS.label()==a)return NOOKS.act();
  if(!e&&BONES.label()==a)return BONES.act();
  if(!e&&SEAL.label()==a)return SEAL.act();
  if(!e&&NEEDS.label()==a)return NEEDS.cut();
  if(a=='Sub yard'){subYard(nearDock());return true}
  if(a==WARM.bed()){ABOARD.sleep();return true}
  if(a=='Climb in'){const n=nearSub();quick(()=>enterSub(n,!!n.d.walk));return true}
  // during the short fade you may have left the sub or opened another game
  quick(()=>{
    if(D.sub!=e)return;
    if(a=='Stand up'){
      subFoot(...e.d.walk.spawn,PI);
      size();
      diveUI()
    }else if(a=='Take the helm'){
      D.sm='seat';
      D.yaw=e.s.yaw-PI;
      D.pit=0;
      size();
      diveUI()
    }else if(QUAY.at(e))QUAY.ashore(e,QUAY.at(e));else swimOut(e)
  });
  return true
}
function swimOut(e){
  const s=e.s,b=e.d.body;
  let p=null;
  if(e.d.walk){poolAt(e);p=[q2.x,Math.max(q2.y,H(q2.x,q2.z)+1),q2.z]}else
    for(const[l,w,h]of[[0,1,0],[0,-1,0],[0,0,1],[-1,0,0],[1,0,0]]){
      const S=Math.sin(s.yaw),C=Math.cos(s.yaw),L=l*(b.l+1.6),W=w*(b.w+1.5),x=s.p.x+S*L+C*W,z=s.p.z+C*L-S*W,y=Math.max(s.p.y+h*(b.h+1.4),H(x,z)+1.1);
      if(!blocked(x,y,z)){p=[x,y,z];break}
    }
  p=p||[s.p.x,s.p.y+b.h+2,s.p.z];
  leaveSub();
  D.p.set(...p);
  D.v.set(0,0,0);
  D.yaw=s.yaw-PI+.5;
  D.pit=0;
  SOUND.door();
  bubble(...p,14,.6);
  diveUI();
  save()
}
function subView(){const e=D.sub;if(!e||D.sm=='walk'||SLIPWAY.rides(e))return;quick(()=>{if(D.sub!=e)return;D.sm=D.sm=='seat'?'out':'seat';D.yaw=e.s.yaw-PI;D.pit=0;size();diveUI()})}
const subLamp=()=>{lampOn=!(lampOn??day<.45);$('subL').setAttribute('aria-pressed',lampOn)};
function pilot(dt){
  const e=D.sub,d=e.d,s=e.s,b=d.body,t=U.uT.value,K=(...c)=>c.some(q=>keys[q])?1:0,wk=D.sm=='walk',go=clamp(K('KeyW','ArrowUp')-K('KeyS','ArrowDown')+D.jy+(D.cruise?1:0),-1,1),lr=clamp(K('KeyD','ArrowRight')-K('KeyA','ArrowLeft')+D.jx,-1,1),up=K('Space')-K('KeyC','ControlLeft'),fast=!!K('ShiftLeft','ShiftRight')||D.cruise&&D.jy>.5;
  const y0=s.yaw,p0=s.pitch;
  q1.copy(s.p);
  const bad0=subHit(e,s.p.x,s.p.y,s.p.z,s.yaw),auto=SLIPWAY.rides(e),aimed=!auto&&!wk&&go>0&&Math.abs(lr)<.25;
  const hd=ABOARD.handling(e);
  if(auto)SLIPWAY.steer(e,dt);
  else{
    // After a turn the view swings on together with the sub (e.co copies its leftover turn), so the sub never has to come back
    if(!aimed)e.co=null;
    else{
      const c=e.co??={turn:s.turn,wy:s.wy};
      c.turn-=c.turn*Math.min(1,dt*2.2);
      c.wy+=(c.turn*hd.turn-c.wy)*Math.min(1,dt*hd.quick);
      D.yaw+=c.wy*dt
    }
    const aim=aimed?[D.yaw+PI+PLAYERSUB.coast(e.co,hd),D.pit]:null;
    PLAYERSUB.drive(s,wk?{go:0,turn:0,rise:0}:ABOARD.drive(e,{go,turn:aimed?0:-lr,rise:up,fast,aim}),dt,hd);
    if(bad0){
      s.p.y+=dt*2.4
    }else if(subHit(e,s.p.x,s.p.y,s.p.z,s.yaw)){
      const hit=s.v.length();
      s.p.copy(q1);
      s.yaw=y0;
      s.wy*=-.3;
      s.v.multiplyScalar(-.22);
      s.thr*=.4;
      ABOARD.bump(e,hit);
      if(hit>1.6)SOUND.tone(70,.12,.005,.3,{to:42,wet:.5})
    }
    let lift=0;
    for(const[a,w]of[[0,0],[b.l*.92,0],[-b.l*.92,0],[0,b.w],[0,-b.w],[b.l*1.55,0]]){
      const x=s.p.x+Math.sin(s.yaw)*a+Math.cos(s.yaw)*w,z=s.p.z+Math.cos(s.yaw)*a-Math.sin(s.yaw)*w;
      lift=Math.max(lift,H(x,z)+d.near*(a>b.l?.75:1)-Math.sin(s.pitch)*a-s.p.y)
    }
    if(lift>0){s.p.y+=lift*Math.min(1,dt*7);s.v.y=Math.max(s.v.y,Math.min(1.6,lift*2.2));s.v.multiplyScalar(1-Math.min(.9,dt*lift*1.5))}
    for(const c of decor)
      if(c.rock)
        for(const o of c.L)
          if(o.s>2.2){
            const dx=s.p.x-o.x,dy=(s.p.y-o.y)*1.3,dz=s.p.z-o.z,q=Math.hypot(dx,dy,dz),R=o.s*.95+b.l*.55;
            if(q<R&&q>.01&&!PLACES.sites.some(p=>Math.hypot(p.x-o.x,p.z-o.z)<TYPES[p.t].r+o.s*.9)){const k=(R-q)*Math.min(1,dt*5)/q;s.p.x+=dx*k;s.p.y+=Math.max(0,dy*k);s.p.z+=dz*k}
          }
    const top=SURFACE.level(s.p.x,s.p.z,t)-b.h*.25;
    if(s.p.y>top){s.p.y=mix(s.p.y,top,Math.min(1,dt*3));s.v.y=Math.min(s.v.y,.2)}
    WILDS.push(s.p,b.l*.5);
    const ed=Math.hypot(s.p.x,s.p.z);
    if(ed>WILDS.EDGE-6){const k=(ed-WILDS.EDGE+6)*dt*1.6/ed;s.p.x-=s.p.x*k;s.p.z-=s.p.z*k;s.v.multiplyScalar(.985)}
    // a word before the first time each kind of sub reaches its limit (Tyler, Jan 2 2027)
    const left=s.p.y-62+hd.limit;
    if(left<WARNDEEP&&left>1&&s.v.y<-.3&&!G.said['deep'+e.k]){
      G.said['deep'+e.k]=1;
      VOICE.say('subdeep');
      say(`The ${d.name} can go down to ${depthText(62-hd.limit)}`)
    }
  }
  if((s.deep||0)>.7&&deepT<t){deepT=t+14;SOUND.tone(88,.1,.2,1.6,{to:61,wet:1});say(`This is as deep as the ${d.name} goes. It floats back up by itself.`)}
  subPose(e,t);
  U.uSubM.value.copy(e.sub.g.matrixWorld).invert();
  if(!aimed){D.yaw+=s.yaw-y0;D.pit=clamp(D.pit+s.pitch-p0,-1.35,1.35)}
  // The view stays right behind the nose, leaning a little toward where you steer. Looking around ends when you let go
  D.go=go||lr||up;
  if(!wk){
    const back=1-Math.exp(-dt*5);
    if(!aimed){D.yaw+=wrapA(s.yaw-PI-D.yaw)*back;D.pit+=(s.pitch-D.pit)*back}
    else D.yaw=s.yaw-PI+clamp(wrapA(D.yaw+PI-s.yaw),-1.2,1.2);
    if(!free.on&&(lastPtr!='touch'||D.go)){D.fy=wrapA(D.fy)*(1-back);D.fp*=1-back}
  }
  const vy=s.yaw-PI+wrapA(D.yaw+PI-s.yaw)*.3+D.fy,vp=s.pitch+(D.pit-s.pitch)*.3+D.fp;
  if(wk){
    const v=(fast?3.1:1.9)*dt,a=D.yaw+PI-s.yaw,f=go*v,r=lr*v,c=Math.cos(a),q=Math.sin(a),dx=q*f-c*r,dz=c*f+q*r;
    let m=0;
    if(dx&&d.walk.ok(foot.x+dx,foot.z)){foot.x+=dx;m=1}
    if(dz&&d.walk.ok(foot.x,foot.z+dz)){foot.z+=dz;m=1}
    const up=hopStep(dt,true);
    if(m&&!up)foot.bob+=Math.hypot(dx,dz)*3.6;
    cam.position.set(foot.x,d.walk.floor+d.walk.eye+Math.abs(Math.sin(foot.bob))*.028+up,foot.z).applyMatrix4(e.sub.g.matrixWorld);
    sE.set(D.pit-s.pitch,a+PI,0);
    cam.quaternion.copy(e.sub.g.quaternion).multiply(sQ.setFromEuler(sE))
  }
  else if(D.sm=='seat'){
    const ly=clamp(wrapA(vy+PI-s.yaw),-2.75,2.75),lp=clamp(vp-s.pitch,-1.25,1.25),n=Math.sin(ly);
    q1.set(d.seat[0]+n*(.08+.2*ss(1.2,2.2,Math.abs(ly))),d.seat[1]+Math.sin(t*1.1)*.0035,d.seat[2]+.015-(1-Math.cos(ly))*.03-s.thr*.012);
    cam.position.copy(q1).applyMatrix4(e.sub.g.matrixWorld);
    sE.set(lp-.115,ly+PI,0);
    cam.quaternion.copy(e.sub.g.quaternion).multiply(sQ.setFromEuler(sE))
  }
  else{
    const a=vy+PI,pt=clamp(vp-.2,-1.45,1.3),r=d.cam*(cam.aspect<1?1.37:1)*(1+clamp(s.speed,0,9)*.012);
    cam.position.set(s.p.x-Math.sin(a)*Math.cos(pt)*r,s.p.y-Math.sin(pt)*r+d.cam*.065,s.p.z-Math.cos(a)*Math.cos(pt)*r);
    cam.position.y=Math.max(cam.position.y,H(cam.position.x,cam.position.z)+.7);
    cam.up.set(0,1,0);
    cam.lookAt(q1.set(s.p.x,s.p.y+.3,s.p.z))
  }
  cam.updateMatrixWorld();
  cam.getWorldDirection(fw);
  D.p.copy(D.sm=='out'?s.p:cam.position);
  D.v.copy(s.v);
  V.now=22;
  V.x=V.gx=s.p.x;
  V.z=V.gz=s.p.z;
  V.yaw=V.gy=D.yaw;
  // light
  const on=lampOn??(day<.45||s.p.y<-16),ins=D.sm!='out';
  lampK=mix(lampK,on?1:0,Math.min(1,dt*5));
  e.st.lights=on;
  if(headL){torch.intensity=0;headL.intensity=lampK*mix(46,16,day)*(e.i==2?1.8:e.i?1:.6);for(const p of cabL)p.intensity=p.userData.i*mix(e.i==2?1.15:.5,1,day)}else torch.intensity=lampK*22;
  e.sub.beam.value=lampK*mix(.2,.1,day)*(D.sm=='out'?1:.55);
  U.uCab.value=mix(1,.8,day);
  if(ins){mGlass.envMapIntensity*=.45;mGlass.opacity=.07}else mGlass.opacity=.17;
  for(const o of d.prop)if(R()<dt*(1+Math.abs(s.thr)*4)){q1.set(...o).applyMatrix4(e.sub.g.matrixWorld);bubble(q1.x,q1.y,q1.z,1,e.i==2?.4:.12)}
  if(s.v.lengthSq()>.3)WAKE.pass(e.sub.g,e.wake??={prop:d.prop,size:b.l},s.speed,true);
  // every shadow is drawn again for this, buildings and all, so only once the sub has moved enough to see it
  if(++subF%[2,2,3,4,6][coarse?Math.max(3,level):level]==0){
    const turn=Math.abs(s.yaw-shade.w)+Math.abs(s.pitch-shade.t);
    if(shade.p.distanceTo(s.p)>.12||turn*b.l>.12){
      shade.p.copy(s.p);
      shade.w=s.yaw;
      shade.t=s.pitch;
      dirtyShadow=true
    }
  }
  $('sDep').textContent=depthText(s.p.y);
  subHint();
}
function subPose(e,t){
  const w=e.i==2?.35:e.i?1:1.9,s=e.s;
  e.sub.place(s);
  e.sub.g.position.y+=Math.sin(t*.8+e.i)*.035*w;
  e.sub.g.rotation.z+=Math.sin(t*.55)*.008*w+Math.sin(t*23)*.01*Math.max(0,(s.deep||0)-.6);
  e.sub.g.rotation.x+=Math.sin(t*.43)*.006*w;
  e.sub.g.updateMatrixWorld()
}
function subHint(){
  const l=subLabel(),a=$('act');
  if(coarse){if(a.textContent!=l&&l)a.textContent=l;a.hidden=!l;if(D.sub)$('aimT').textContent=''}else if(D.sub)$('aimT').textContent=l&&D.sm=='walk'?'E: '+l:''
}
function fleetStep(dt,t){
  BERTHS.step(dt);
  SLIPWAY.step(dt);
  for(const e of fleet){
    const me=D.sub==e,s=e.s,dc=s.p.distanceTo(cam.position)-e.d.body.l;
    e.sub.g.visible=dc<170&&!e.birth?.hide;
    if(!e.sub.g.visible)continue;
    if(!me)subPose(e,t);
    const f=me||dc<30*closer(),c=me||dc<45*closer();
    e.sub.g.traverse(o=>{if(o.userData.fine)o.visible=f});
    e.sub.cabin.visible=c;
    // nobody sits in a parked sub (Tyler, Dec 28 2026)
    e.sub.pilot.visible=me&&D.sm=='out';
    if(!me&&dc>70)continue;
    Object.assign(e.st,{
      speed:me?s.speed:0,
      thr:me?s.thr:e.birth?e.birth.spin:0,
      turn:me?s.turn:0,
      rise:me?s.rise:0,
      depth:62-s.p.y,
      floor:s.p.y-H(s.p.x,s.p.z)-e.d.near*.8,
      heading:s.yaw,
      pitch:s.pitch,
      roll:s.roll,
      x:s.p.x,
      y:s.p.y,
      z:s.p.z,
      ...ABOARD.state(e),
      lights:me&&e.st.lights,
      empty:!me,
      still:!me&&dc>14 // too far off to read its screens, so they are not redrawn
    });
    if(me&&subF%60==1)
      e.st.marks=[...(SHIP.b?[{x:SHIP.b.x,z:SHIP.b.z,name:'Boat'}]:[]),...city.b.filter(b=>b.t=='pod'||b.t=='dock'||b.t=='spire').map(b=>({x:b.x,z:b.z,name:TYPES[b.t].name})),...PLACES.sites.filter(b=>b.seen).map(b=>({x:b.x,z:b.z,name:TYPES[b.t].name}))];
    e.sub.update(t,dt,e.st,me&&D.sm!='out');
    e.sub.sheen.value=mix(.3,1,day)
  }
}
// a swimmer can't pass through a hull
function hullPush(p,v,dt){
  for(const e of fleet){
    const b=e.d.body;
    if(p.distanceTo(e.s.p)>b.l+3)continue;
    mI.copy(e.sub.g.matrixWorld).invert();
    q1.copy(p).applyMatrix4(mI);
    const f=Math.hypot(q1.x/(b.w+.45),q1.y/(b.h+.45),q1.z/(b.l+1));
    if(f<1){q1.multiplyScalar(1/Math.max(f,.05)).applyMatrix4(e.sub.g.matrixWorld);p.lerp(q1,Math.min(1,dt*9));v.multiplyScalar(1-Math.min(1,dt*3))}
  }
}
$('subV').onclick=subView;$('subL').onclick=subLamp;
function camera(dt){
  if(FILM.camera(dt)||NAP.camera(dt))return;
  if(D.on&&!ride){D.sub?pilot(dt):dive(dt);return}
  if(ride){
    if(TRAIN.camera(dt))return;
    const m=ride.kind=='train'?ride.o.cars[ride.o.d>0?0:ride.o.cars.length-1]:ride.o.m;
    va.set(0,0,1).applyQuaternion(m.quaternion);
    const a=Math.atan2(va.x,va.z)+rx,big=ride.o.f&&/cargo|manta/.test(ride.o.f.v),D=ride.kind=='train'?14:big?19:ride.o.f?10:8;
    vb.copy(m.position).add(vc.set(-Math.sin(a)*D,(ride.kind=='train'?6:ride.o.f?4.300:3)+ry*7,-Math.cos(a)*D));
    vb.y=Math.max(vb.y,H(vb.x,vb.z)+1.5);
    const k=ride.first?1:1-Math.exp(-dt*3.2);
    cp.lerp(vb,k);
    cl.lerp(vc.copy(m.position).add(va.multiplyScalar(6)).setY(m.position.y+1.6),k);
    ride.first=false;
    cam.position.copy(cp);
    cam.lookAt(cl);
    V.now=16;
    return
  }
  const k=1-Math.exp(-dt*9);
  V.x=mix(V.x,V.gx,k);
  V.z=mix(V.z,V.gz,k);
  V.d=mix(V.d,V.gd,k);
  V.yaw=mix(V.yaw,V.gy,k);
  V.pit=mix(V.pit,V.gp,k);
  const g=H(V.x,V.z)+5;
  V.y=V.y==null?g:mix(V.y,g,k*.5);
  const c=Math.cos(V.pit);
  cam.position.set(V.x+Math.sin(V.yaw)*c*V.d,V.y+Math.sin(V.pit)*V.d,V.z+Math.cos(V.yaw)*c*V.d);
  cam.position.y=Math.max(cam.position.y,H(cam.position.x,cam.position.z)+2.5);
  cam.lookAt(V.x,V.y,V.z);
  V.now=V.d
}
const zoom=f=>{V.gd=clamp(V.gd*f,16,150)};
function pan(dx,dy){
  const s=V.d*.0017*(900/Math.max(500,innerHeight)),a=V.yaw;
  V.gx-=(Math.cos(a)*dx+Math.sin(a)*dy)*s;
  V.gz-=(-Math.sin(a)*dx+Math.cos(a)*dy)*s;
  const r=Math.hypot(V.gx,V.gz);
  const E=WILDS.EDGE-22;
  if(r>E){V.gx*=E/r;V.gz*=E/r}
}
const turn=(a,p)=>{V.gy+=a;V.gp=clamp(V.gp+p,.12,1.45)};
