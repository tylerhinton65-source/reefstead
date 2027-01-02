/* ---------- A family of killer whales ----------
   Tyler: "can we have a killer whale?" A mother leads, the bull with the tall fin keeps to one side, and the calf stays close to
   her. They come out of the blue, go round you for a minute or so, one or the other comes near for a look, and they swim on.
   They are friendly and keep an arm's length and more. When you are at the surface or on your boat they come up too: they
   breathe with a cloud of mist, leap in long arcs, throw themselves on their side, or put their head out to see who you are.
   ORCAS.step(dt,t) every frame. ORCAS.run(from) calls them now, act(name) makes the best placed one do 'jump', 'breach' or
   'spy', away(s) keeps them away. When they come: js/game/bigfish.js, and here after a while at the surface. Model: js/orca.js. */
const ORCAS=(()=>{
const NEAR=30,STAY=80,DROP=8.6; // metres with all the detail, seconds they stay, and how fast they fall
const v=new T.Vector3,w=new T.Vector3,m=new T.Matrix4,q4=new T.Quaternion,e=new T.Euler(0,0,0,'YXZ'),size=new T.Vector3;
// where each one swims: to the side of the mother, ahead of her, above her
const FAMILY=[
  {part:'cow',s:2.3,at:[0,0,0]},
  {part:'bull',s:2.7,at:[6.2,-4.5,.4]},
  {part:'cow',s:1.05,at:[-2.7,-.8,.7],calf:true},
  {part:'cow',s:2.15,at:[-6.5,-6,-.6]},
  {part:'cow',s:1.65,at:[1.5,-10,.9]}
].slice(0,coarse?3:5);
const ROLL=6; // seconds for the calf's barrel roll
const L=FAMILY.map((o,i)=>({...o,i,p:new T.Vector3,goal:new T.Vector3,at3:new T.Vector3,yaw:0,pitch:0,turn:0,v:4,ph:i*2,beat:.55,r:.42,l:1.4,look:0,dodge:0,
  y:0,vy:0,nose:0,roll:0,act:'',time:0,rest:3+i*2,breath:i*1.7,spin:0,peek:0,wet:true}));
const lead=L[0],mates=L.slice(1);
const PARTS=['body','bull','cow'];
const sets=[0,1].map(hi=>{
  if(hi&&coarse)return null;
  const o={};
  for(const n of PARTS){
    const im=o[n]=new T.InstancedMesh(ORCAKIT[n](!!hi).geo(),mDolphin,L.length);
    im.geometry.setAttribute('wv',new T.InstancedBufferAttribute(new Float32Array(L.length*3),3).setUsage(T.DynamicDrawUsage));
    im.frustumCulled=false;
    im.count=0;
    im.visible=false;
    LEAN.keep(im);
    scene.add(im)
  }
  return o
});
/* ---- mist from their breath, and the white water of a big splash ---- */
const DROPS=coarse?90:220,mist=(()=>{
  const g=new T.BufferGeometry;
  g.setAttribute('position',new T.BufferAttribute(new Float32Array(DROPS*3).fill(-999),3));
  const o=new T.Points(g,new T.PointsMaterial({color:0xf2fbff,size:.42,transparent:true,opacity:.42,depthWrite:false,map:dot}));
  o.frustumCulled=false;
  o.visible=false;
  scene.add(o);
  return{o,a:g.attributes.position,v:new Float32Array(DROPS*3),life:new Float32Array(DROPS),i:0,left:0}
})();
function spray(x,y,z,n,up,wide,life){
  for(;n-->0;){
    const i=mist.i=(mist.i+1)%DROPS,a=R()*2*PI,r=Math.sqrt(R());
    mist.a.setXYZ(i,x+Math.sin(a)*r*wide*.35,y,z+Math.cos(a)*r*wide*.35);
    mist.v.set([Math.sin(a)*r*wide,up*(.35+.65*R()),Math.cos(a)*r*wide],i*3);
    mist.life[i]=life*(.6+.4*R())
  }
  mist.left=life
}
function drift(dt){
  mist.o.visible=mist.left>0;
  if(!mist.o.visible)return;
  mist.left-=dt;
  for(let i=0;i<DROPS;i++){
    if(mist.life[i]<=0)continue;
    if((mist.life[i]-=dt)<=0||mist.left<=0){
      mist.life[i]=0;
      mist.a.setXYZ(i,0,-999,0);
      continue
    }
    mist.v[i*3+1]-=6*dt;
    mist.a.setXYZ(i,mist.a.getX(i)+mist.v[i*3]*dt,mist.a.getY(i)+mist.v[i*3+1]*dt,mist.a.getZ(i)+mist.v[i*3+2]*dt)
  }
  mist.a.needsUpdate=true
}
/* ---- when they are here ---- */
const api={on:false,top:0,L,sets};
let mode='in',left=0,quiet=0,up=0,cool=150,high=false,way=1,song=9,turnAt=0,most=L.length;
const aboard=()=>D.in&&D.boat;
const free=()=>(D.on||!!ride)&&!INTRO.on&&!SWIMMERS.inside;
const sea=(x,z,t)=>SURFACE.level(x,z,t);
function call(k=1){
  const c=cam.position,a=Math.atan2(lead.p.x-c.x,lead.p.z-c.z)-cam.rotation.y-PI,d=lead.p.distanceTo(c);
  SOUND.orca(k*ss(110,15,d)*(D.in||D.dry?.5:1),clamp(-Math.sin(a),-1,1)*.8)
}
function start(from=80){
  const c=cam.position;
  SWIMMERS.bringIn(lead,from);
  const fx=Math.sin(lead.yaw),fz=Math.cos(lead.yaw);
  for(const q of L){
    const[x,z,y]=q.at;
    q.p.set(lead.p.x+fz*x+fx*z,lead.p.y+y,lead.p.z-fx*x+fz*z);
    Object.assign(q,{yaw:lead.yaw,pitch:0,nose:0,roll:0,turn:0,v:6,y:q.p.y,vy:0,act:'',look:0,spin:0,peek:0,wet:true,rest:2+q.i*2.5})
  }
  api.on=true;
  mode='in';
  left=STAY;
  way=R()<.5?-1:1;
  song=1.5;
  turnAt=8;
  cool=420;
  return lead
}
// from a point on the water: is there room for a leap, and is it nobody's boat?
function room(q,x,z){
  const c=cam.position,b=SHIP.b?.g.position,o=SURFACE.buoy.position;
  return H(x,z)<48&&Math.hypot(x-c.x,z-c.z)>8+q.s&&(!b||Math.hypot(x-b.x,z-b.z)>13)&&(!VISIT.b||Math.hypot(x-VISIT.b.x,z-VISIT.b.z)>17)&&Math.hypot(x-o.x,z-o.z)>5&&!AROUND.tight(v.set(x,57,z),3)
}
const clearFor=q=>{
  const s=Math.sin(q.yaw),k=Math.cos(q.yaw);
  return q.p.y>54&&[0,7,14,20].every(d=>room(q,q.p.x+s*d,q.p.z+k*d))
};
function perform(q,name){
  q.act=name;
  q.time=0;
  q.wet=true;
  q.gone=false;
  return q
}
// how each one moves up and down. Below, it goes where go() takes it; at the surface it has a height of its own
function lift(q,dt,t){
  const y0=sea(q.p.x,q.p.z,t),k=q.s/2.3,a=q.act;
  let want=0,sharp=3;
  q.time+=dt;
  if(a=='jump'||a=='breach'){
    const wide=a=='breach',V=(wide?9.2:7.4)*(.72+.28*k);
    if(!q.gone){
      // down first, then up as hard as it can
      if(q.time<1.2)q.vy=mix(q.vy,clamp((y0-5.2*k-q.y)*1.6,-4.5,2),Math.min(1,dt*4));
      else q.vy=Math.min(V,q.vy+dt*17);
      if(q.time>1.2&&q.y>y0-.2){
        q.gone=true;
        SURFACE.splash(q.p.x,q.p.z,14,2.4,t);
        spray(q.p.x,y0,q.p.z,coarse?8:22,3.4*k,1.7,1)
      }
    }else if(q.y>y0-.3*k||q.vy>0){
      q.vy-=DROP*dt;
      if(wide)sharp=1.6
    }else{
      if(q.wet){
        q.wet=false;
        SURFACE.splash(q.p.x,q.p.z,wide?34:18,wide?4:2.6,t);
        spray(q.p.x+Math.sin(q.yaw)*q.s*.6,y0,q.p.z+Math.cos(q.yaw)*q.s*.6,(coarse?14:wide?85:38)*k,(wide?6.4:4.2)*k,wide?3.6:2.3,1.5);
        const d=q.p.distanceTo(cam.position);
        if(d<70)SOUND.crash(ss(75,8,d)*(wide?1:.6)*k*(D.in&&!D.deck||cam.position.y<y0?.45:1))
      }
      q.vy*=Math.exp(-dt*2.6);
      if(q.vy>-.9||q.time>7)rest1(q)
    }
    q.y+=q.vy*dt;
    want=-Math.atan2(q.vy,q.v*(wide?.55:1));
    if(q.gone&&wide)want=Math.max(want,-1.25);
    q.roll=mix(q.roll,wide&&q.gone?1.5*(q.i%2?1:-1):0,Math.min(1,dt*(wide&&q.gone?1.9:3)));
    sharp*=2
  }else if(a=='spy'){
    // straight up, the head out of the water, a slow look round, and down again
    const out=ss(0,1.8,q.time)*ss(7.2,5.8,q.time);
    q.vy=mix(q.vy,clamp((y0-mix(2.4,.62,out)*q.s*.86-q.y)*1.8,-2.5,2.5),Math.min(1,dt*4));
    q.y+=q.vy*dt;
    want=-1.42*out;
    sharp=1.7;
    q.roll=mix(q.roll,0,Math.min(1,dt*3));
    if(q.time>7.4)rest1(q)
  }else{
    // up for air: the back comes over in a slow roll, the fin last
    q.breath+=dt;
    const u=q.breath%8.5/8.5,arc=Math.sin(u*2*PI),aim=api.top>.5?y0-(.52-.23*arc)*q.s*.86:q.p.y;
    if(api.top>.5&&arc>.86&&!q.blew&&q.y>y0-.45*q.s){
      q.blew=true;
      const f=q.s*.92;
      spray(q.p.x+Math.sin(q.yaw)*f,q.y+.36*q.s,q.p.z+Math.cos(q.yaw)*f,coarse?6:15,4.2*k,.75,1.1);
      const d=q.p.distanceTo(cam.position);
      if(d<45)SOUND.blow(ss(48,6,d)*k)
    }
    if(arc<0)q.blew=false;
    const speed=api.top>.5?3.2:7;
    q.vy=mix(q.vy,clamp((aim-q.y)*1.5,-speed,speed),Math.min(1,dt*3));
    q.y+=q.vy*dt;
    if(api.top<=.5&&Math.abs(q.y-q.p.y)<.4)q.y=mix(q.y,q.p.y,Math.min(1,dt*4));
    want=api.top>.5||Math.abs(q.y-q.p.y)>.6?-Math.atan2(q.vy,Math.max(3,q.v)):q.pitch;
    q.roll=mix(q.roll,clamp(-q.turn*.4,-.5,.5),Math.min(1,dt*2.5))
  }
  q.nose=mix(q.nose,clamp(want,-1.45,1.25),Math.min(1,dt*sharp))
}
function rest1(q){
  q.act='';
  q.rest=9+R()*14;
  q.breath=8.5*.7
}
function swim(dt,t){
  const c=cam.position,boat=aboard(),d=lead.p.distanceTo(c);
  // are you up there too?
  if(high?c.y<50:c.y>55.5)high=!high;
  api.top=mix(api.top,high&&mode!='off'?1:0,Math.min(1,dt*1.5));
  const top=api.top>.5;
  left-=dt;
  if(mode=='in'&&d<34){
    mode='with';
    lead.a=Math.atan2(lead.p.x-c.x,lead.p.z-c.z)
  }
  if(mode!='off'&&(left<0||!free()))mode='off';
  const close=D.dry&&!D.boat?24:D.sub||ride?17:top?boat?25:18:11.5;
  if(mode=='in')lead.goal.set(c.x+Math.cos(lead.yaw)*way*12,c.y+2,c.z-Math.sin(lead.yaw)*way*12);
  else if(mode=='with'){
    // rounds about you
    lead.a=Math.atan2(lead.p.x-c.x,lead.p.z-c.z)+way*.7;
    const wide=close+3*Math.sin(t*.13);
    lead.goal.set(c.x+Math.sin(lead.a)*wide,c.y+1.5+1.8*Math.sin(t*.2),c.z+Math.cos(lead.a)*wide)
  }else{
    v.copy(lead.p).sub(c).setY(0).normalize();
    lead.goal.copy(lead.p).addScaledVector(v,45);
    lead.goal.y=Math.min(lead.p.y,44)
  }
  if(top)lead.goal.y=57;
  push(lead.goal,4);
  // one of them swims up for a closer look
  if((turnAt-=dt)<0&&mode=='with'){
    turnAt=11+R()*8;
    const q=mates[Math.floor(R()*Math.min(most-1,mates.length))];
    if(!top&&!D.dry)q.peek=8;
    else if(q.calf)q.spin=q.spin||.001 // only the calf plays like that (Tyler, Jan 2 2027)
  }
  const fx=Math.sin(lead.yaw),fz=Math.cos(lead.yaw);
  for(const q of L){
    if(q.i>=most)continue;
    let pace=mode=='with'?top?4.2:3.6:mode=='in'?6.5:6;
    if(q!=lead){
      const[x,z,y]=q.at,s=1+.12*Math.sin(t*.2+q.i*2);
      if((q.peek-=dt)>0&&mode=='with'&&!top){
        // past your face, five metres off
        cam.getWorldDirection(w);
        q.goal.set(c.x+w.x*6.2-w.z*way*7,c.y+.4,c.z+w.z*6.2+w.x*way*7);
        pace=3.8
      }else{
        q.goal.set(lead.p.x+fz*x*s+fx*z*s,lead.p.y+y,lead.p.z-fx*x*s+fz*z*s);
        const lag=(q.goal.x-q.p.x)*fx+(q.goal.z-q.p.z)*fz;
        q.goal.x+=fx*9;
        q.goal.z+=fz*9;
        pace=clamp(lead.v+lag*.55,1.6,9)
      }
      if(top)q.goal.y=57
    }
    if(q.act=='jump')pace=7.5;
    if(q.act=='breach')pace=q.gone?3:5;
    if(q.act=='spy')pace=.25;
    SWIMMERS.go(q,pace,q.act?.25:q.calf?1.3:.75,2.5,dt);
    if(top){
      // up here it keeps clear of you and of the boat by itself
      for(const[o,r]of[[c,5.5+q.s],[SHIP.b?.g.position,10],[VISIT.b?.g.position,13],[SURFACE.buoy.position,3]]){
        if(!o)continue;
        const dx=q.p.x-o.x,dz=q.p.z-o.z,l=Math.hypot(dx,dz)||.01;
        if(l<r){
          q.p.x+=dx/l*Math.min(r-l,dt*3);
          q.p.z+=dz/l*Math.min(r-l,dt*3)
        }
      }
    }
    else{
      // and down here never closer than its own length beside you
      const r=2.8+q.s;
      v.copy(q.p).sub(c);
      const l=v.length()||.01;
      if(l<r)q.p.addScaledVector(v,Math.min(r-l,dt*9)/l)
    }
    if(q.spin&&(q.spin+=dt/ROLL)>=1)q.spin=0;
    lift(q,dt,t);
    // the show: one at a time, and only where there is room
    if(top&&mode=='with'&&!q.act&&(q.rest-=dt)<0&&L.filter(o=>o.act).length<2){
      if(clearFor(q)&&SWIMMERS.seen(q,6))perform(q,R()<.18?'spy':R()<.3&&!q.calf?'breach':'jump');
      else q.rest=.8
    }
    q.at3.set(q.p.x,q.y,q.p.z)
  }
  if((song-=dt)<0){
    song=9+R()*12;
    call(mode=='off'?.6:1)
  }
  if(mode=='off'&&(d>150||d>65&&!L.some(q=>SWIMMERS.seen(q,5)))||d>260)api.on=false
}
function draw(){
  const n=[{},{}];
  for(const s of n)for(const k of PARTS)s[k]=0;
  if(api.on)for(const q of L){
    if(q.i>=most)continue;
    const d=q.at3.distanceTo(cam.position);
    ball.center.copy(q.at3);
    ball.radius=q.s*2;
    if(d>210||!viewF.intersectsSphere(ball))continue;
    const hi=!coarse&&level<3&&d<NEAR*(level?.55:1)?1:0,k=q.spin;
    e.set(q.nose,q.yaw,q.roll+k*k*(3-2*k)*2*PI);
    m.compose(q.at3,q4.setFromEuler(e),size.setScalar(q.s));
    const hard=q.act=='spy'?.2:clamp(.35+q.v*.06+(q.act&&!q.gone?.5:0),.3,1.1);
    for(const part of['body',q.part]){
      const im=sets[hi][part],i=n[hi][part]++;
      im.setMatrixAt(i,m);
      im.geometry.attributes.wv.setXYZ(i,q.ph,hard,clamp(-q.turn*.55,-.5,.5))
    }
  }
  sets.forEach((o,i)=>{
    if(o)for(const k of PARTS){
      const im=o[k];
      im.count=n[i][k];
      im.visible=im.count>0;
      if(im.count)im.instanceMatrix.needsUpdate=im.geometry.attributes.wv.needsUpdate=true
    }
  })
}
api.step=(dt,t)=>{
  most=Math.min(L.length,[5,4,4,3,3][level]);
  quiet-=dt;
  cool-=dt;
  // half a minute at the surface, and they may come to see who is there
  if(!api.on&&free()&&(aboard()||cam.position.y>58)&&!WHALE.im.visible&&!BIGFISH.any()){
    if((up+=dt)>30&&cool<0&&quiet<0)start()
  }else up=0;
  if(api.on)D.on||ride?swim(dt,t):api.on=false;
  if(!api.on)api.top=mix(api.top,0,Math.min(1,dt));
  SURFACE.low=api.top;
  draw();
  drift(dt)
};
// for filming, the console and the tests
api.run=(from=45)=>start(from);
api.act=(name='jump')=>{
  const c=cam.position,ok=L.filter(q=>q.i<most&&!q.act&&!(q.calf&&name=='breach')&&clearFor(q)).sort((a,b)=>SWIMMERS.seen(b,2)-SWIMMERS.seen(a,2)||a.p.distanceTo(c)-b.p.distanceTo(c));
  return ok[0]?perform(ok[0],name):null
};
api.away=s=>{
  quiet=s;
  api.on=false
};
return api})();
