/* ---------- Sea lions, yellowfin tuna, mahi mahi and blue tangs ----------
   Tyler: "everyone has their favorite creatures and if they see a fucking sea lion that may be why they buy".
   The sea lions come by to play: they loop around you, shoot off and roll over, and now and then one hangs in front of
   your nose, often upside down, and barks. The tuna race past as one tight school, and in turn with
   them a few mahi mahi cruise round you. The tangs live beside a coral near you.
   SEALIFE.step(dt,t) every frame. SEALIFE.hello() sends a sea lion up to the camera now, SEALIFE.run() brings the tuna and
   SEALIFE.run(1) the mahi mahi,   SEALIFE.near() puts the tangs in front of you. Models: js/sealife.js. */
const SEALIFE=(()=>{
const v=new T.Vector3,w=new T.Vector3,face=new T.Vector3,m=new T.Matrix4,n4=new T.Matrix4,q4=new T.Quaternion,e=new T.Euler(0,0,0,'YXZ'),size=new T.Vector3;
const wander=t=>Math.sin(t)*.6+Math.sin(t*1.7+2)*.4;
const outside=()=>D.on&&!D.dry&&!D.in&&!SWIMMERS.inside;

/* ---- sea lions ---- */
const lions=SWIMMERS.herd(hi=>SEAKIT.sealion(hi).body,mDolphin,Array.from({length:coarse?2:3},(_,i)=>({
  i,s:[1,.84,.7][i],pace:4,beat:.8,bend:.6,r:.45,l:1.4,mode:'loop',left:4+i*5,arm:R(),flip:0,upside:0
})));
const arms=(()=>{
  const g=SEAKIT.sealion(!coarse);
  return[g.left,g.right].map(k=>{
    const im=new T.InstancedMesh(k.geo(),mDolphin,lions.L.length);
    im.geometry.setAttribute('wv',new T.InstancedBufferAttribute(new Float32Array(lions.L.length*3),3).setUsage(T.DynamicDrawUsage));
    im.frustumCulled=false;
    im.count=0;
    scene.add(im);
    return im
  })
})();
const STAY=55,AWAY=[100,170]; // seconds they play, and how long until they come again
let here=false,clock=35;
const mode=(q,name,left)=>{
  q.mode=name;
  q.left=left;
  q.said=false
};
function lion(q,dt,t){
  const c=cam.position,p=q.p,d=p.distanceTo(c),boat=D.sub||ride;
  if(!q.on){
    if(!here)return;
    SWIMMERS.bringIn(q,26+q.i*4);
    q.on=true;
    q.v=6;
    mode(q,'loop',3+q.i*4)
  }
  if(!here){
    // time to go: off into the blue, and gone once nobody sees it
    if(q.mode!='leave'){
      mode(q,'leave',99);
      v.copy(p).sub(c).setY(0).normalize();
      q.goal.copy(p).addScaledVector(v,160);
      q.goal.y+=8
    }
    if(d>70&&!SWIMMERS.seen(q,2)||d>110)return void(q.on=false)
  }else if(q.mode=='leave')mode(q,'loop',5);
  else if(d>75&&!SWIMMERS.seen(q,2))SWIMMERS.bringIn(q,30);
  q.left-=dt;
  let pace=4.5,agile=2.4,up=0;
  q.act=null;
  if(q.mode=='loop'){
    // round and round, close and then wide, high and then low
    const a=t*(.72+q.i*.05)*(q.i%2?-1:1)+q.i*2.1,wide=(boat?10:5.2)+1.8*wander(t*.4+q.i*3);
    q.goal.set(c.x+Math.sin(a)*wide,c.y+.4+2.1*wander(t*.6+q.i*5),c.z+Math.cos(a)*wide);
    pace=clamp(2+q.goal.distanceTo(p)*1.1,2.5,9);
    if(q.left<0){
      if(!boat&&!lions.L.some(o=>o!=q&&o.mode=='look')&&R()<.6)mode(q,'look',14);
      else mode(q,'dash',2.6)
    }
  }else if(q.mode=='look'){
    // up to your face, to see what you are
    cam.getWorldDirection(face);
    v.copy(c).addScaledVector(face,3.4);
    v.y-=.1;
    q.act={go:true};
    const far=v.distanceTo(p),there=far<1.1||q.there;
    if(!there){
      q.goal.copy(v);
      // from behind it comes round your side, not through you
      w.copy(p).sub(c);
      if(w.dot(face)<1.6){
        const side=w.x*-face.z+w.z*face.x<0?-4.5:4.5;
        q.goal.x-=face.z*side;
        q.goal.z+=face.x*side
      }
      pace=clamp(far*1.5,1.2,8)
    }else{
      if(!q.there){
        q.there=true;
        q.left=6.5;
        q.upside=R()<.6?1:0
      }
      // it keeps to the middle of the picture while it looks at you
      p.addScaledVector(w.copy(v).sub(p),Math.min(1,dt*1.3));
      q.goal.copy(c);
      pace=.15;
      agile=3;
      up=q.left<5.2&&q.left>1?q.upside:0;
      if(!q.said&&q.left<4.4){
        q.said=true;
        SOUND.bark(.8,clamp(w.copy(p).sub(c).dot(v.set(-face.z,0,face.x)),-1,1)*.4);
        q.puff=3
      }
    }
    if(q.left<0||far>14&&q.there)mode(q,'dash',2.4)
  }else if(q.mode=='dash'){
    if(!q.off){
      q.off=true;
      const a=q.yaw+(R()<.5?-1:1)*(.9+R()*.9);
      q.goal.set(p.x+Math.sin(a)*22,p.y+1+R()*4,p.z+Math.cos(a)*22);
      q.spin=q.spin||.001
    }
    pace=9;
    if(q.left<0)mode(q,'loop',5+R()*7)
  }else pace=7;
  if(q.mode!='look')q.there=false;
  if(q.mode!='dash')q.off=false;
  push(q.goal,1.2);
  const x=p.x,y=p.y,z=p.z;
  SWIMMERS.go(q,pace,agile,1,dt);
  // never closer than this, however fast it goes
  if(!boat){
    const gap=w.copy(p).sub(c).length()||.01;
    if(gap<2.3)p.addScaledVector(w,Math.min(2.3-gap,dt*7)/gap)
  }
  if(solidAt(p.x,p.y,p.z)&&!solidAt(x,y,z))p.set(x,y+dt,z);
  if(q.puff>0&&(q.puff-=dt*4)>0&&R()<dt*14)bubble(p.x+Math.sin(q.yaw)*1.6*q.s,p.y+.1,p.z+Math.cos(q.yaw)*1.6*q.s,1,.1);
  if(q.spin&&(q.spin+=dt/1.1)>=1)q.spin=0;
  q.flip=mix(q.flip,up,Math.min(1,dt*2.6));
  q.roll=mix(q.roll,clamp(-q.turn*.55,-1,1),Math.min(1,dt*3));
  // the front flippers row: a few strong strokes when it is in a hurry, long glides in between
  q.arm+=dt*(q.arm<1?1.05:q.there?.8:clamp(q.v*.16,.35,1.4));
  if(q.arm>2)q.arm=0
}
// where a front flipper is: [up, swept back, twisted] through one stroke, then trailing along the body
const POSE=[[-.42,.95,.1],[.62,.25,-.35],[-.15,.12,.55],[-1.05,.62,.5],[-.42,.95,.1]];
function pose(k,out){
  const s=clamp(k,0,1)*4,i=Math.min(3,Math.floor(s)),f=s-i,g=f*f*(3-2*f);
  for(let j=0;j<3;j++)out[j]=mix(POSE[i][j],POSE[i+1][j],g);
  return out
}
const row=[0,0,0];
function drawLions(t){
  let a=0,b=0,n=0;
  const most=Math.ceil(lions.L.length*LIFE[level]),two=lions.near!=lions.far;
  for(const q of lions.L){
    const d=q.p.distanceTo(cam.position);
    if(!q.on||q.i>=most||d>120||!SWIMMERS.seen(q,2.4))continue;
    const im=two&&d<22&&level<3?lions.near:lions.far,at=im==lions.far?a++:b++,k=q.spin||0;
    e.set(q.pitch,q.yaw,q.roll+k*k*(3-2*k)*2*PI+q.flip*PI);
    m.compose(q.p,q4.setFromEuler(e),size.setScalar(q.s));
    im.setMatrixAt(at,m);
    // it steers with its whole body and hardly beats its tail: the front flippers do the work
    im.geometry.attributes.wv.setXYZ(at,q.ph,clamp(.2+q.v*.03,.2,.5),clamp(-q.turn*q.bend,-.95,.95));
    pose(q.arm,row);
    const[X,Y,Z]=SEAKIT.SHOULDER,idle=q.there?.3*Math.sin(t*2.2+q.i):.05*Math.sin(t*1.1+q.i);
    for(let i=0;i<2;i++){
      const s=i?-1:1;
      e.set(row[2],s*(row[1]-(q.there?.45:0)),s*(row[0]+idle*(q.there?1:s)));
      n4.compose(v.set(s*X,Y,Z),q4.setFromEuler(e),size.setScalar(1)).premultiply(m);
      arms[i].setMatrixAt(n,n4);
      arms[i].geometry.attributes.wv.setXYZ(n,q.arm*PI*2,0,0)
    }
    n++
  }
  lions.far.count=a;
  if(two)lions.near.count=b;
  for(const im of arms)im.count=n;
  for(const im of[lions.far,lions.near,...arms]){
    im.visible=im.count>0;
    if(im.visible)im.instanceMatrix.needsUpdate=im.geometry.attributes.wv.needsUpdate=true
  }
}

/* ---- yellowfin tuna and mahi mahi ---- */
const instanced=(k,n)=>{
  const im=new T.InstancedMesh(k.geo(),mFish,n);
  im.frustumCulled=false;
  im.visible=false;
  scene.add(im);
  return im
};
/* Both swim as a team: one in front, the others beside, above and behind it on its trail. kinds: [model, how many], drawn in turn.
   wide: how far out they circle, pace: [slowest, fastest], room: how far apart they keep, stiff: how much the body bends */
function team(o){
  const f=[],ims=o.kinds.map(([k,n],i)=>{
    const im=instanced(k,n);
    for(let j=0;j<n;j++)f.push({i,j,off:new T.Vector3});
    return{im,beat:strokes(im,n),n}
  });
  f.forEach((q,j)=>{
    const a=j*2.4,r=j?(1.1+Math.sqrt(j)*.75)*o.room:0;
    Object.assign(q,{x:Math.sin(a)*r*1.25,y:Math.cos(a)*r*.55,z:j?(.8+j*.62+(j%3)*.5)*o.room:0,s:o.size*(.86+hash(j,7)*.24),ph:j*1.9})
  });
  const lead={p:new T.Vector3,goal:new T.Vector3,yaw:0,pitch:0,turn:0,v:o.pace[0],ph:0,beat:1,r:.35,l:.8,s:1,on:false,a:0,wait:0,look:0};
  const show=on=>{for(const k of ims)k.im.visible=on};
  return{...o,f,ims,lead,show,way:[],now:0,here:false}
}
const tunas=team({kinds:[[SEAKIT.tuna(!coarse),coarse?7:14]],size:1,wide:[15,6],pace:[5.5,9],room:1,stiff:.3});
// a bull and three smaller ones. They come nearer than the tuna and take their time, so you see their colors
const mahis=team({kinds:[[SEAKIT.mahi(!coarse,true),1],[SEAKIT.mahi(!coarse,false),coarse?1:3]],size:.8,wide:[7.5,2.5],pace:[2.6,6],room:1.25,stiff:.42});
const TEAMS=[tunas,mahis];
// they take turns, so there is never more in the water than before
let turn=0,out=false,teamClock=60;
function swimTeam(k,dt,t){
  const c=cam.position,q=k.lead,p=q.p,slow=k.pace[0];
  if(!q.on){
    if(!k.here)return;
    SWIMMERS.bringIn(q,k.wide[0]+40);
    q.on=true;
    q.v=slow;
    q.a=Math.atan2(p.x-c.x,p.z-c.z);
    k.now=0;
    k.way=Array.from({length:TRAIL},(_,i)=>[p.x-Math.sin(q.yaw)*slow*STEP*i,p.y,p.z-Math.cos(q.yaw)*slow*STEP*i,q.yaw,0,-STEP*i])
  }
  const d=p.distanceTo(c);
  if(k.here){
    // rounds about you, and every second one cuts in close
    q.a+=dt*slow*.055;
    const wide=k.wide[0]+k.wide[1]*Math.sin(q.a*.5+1)+(D.sub||ride?8:0);
    q.goal.set(c.x+Math.sin(q.a+.5)*wide,c.y+k.wide[0]*.13+2*Math.sin(q.a*.7),c.z+Math.cos(q.a+.5)*wide);
    if(d>110)q.on=false
  }else{
    v.copy(p).sub(c).setY(0).normalize();
    q.goal.copy(p).addScaledVector(v,50);
    if(d>95)q.on=false
  }
  if(!q.on)return k.show(false);
  push(q.goal,4);
  SWIMMERS.go(q,k.here?clamp(q.goal.distanceTo(p)*.8,...k.pace):k.pace[1],1.15,2.5,dt);
  k.now+=dt;
  const top=k.way[0],since=k.now-top[5];
  if(since>=STEP){
    const w=k.way.pop();
    w[0]=p.x;
    w[1]=p.y;
    w[2]=p.z;
    w[3]=q.yaw;
    w[4]=mix(top[4],clamp(angle(q.yaw-top[3])/since,-1.5,1.5),.4);
    w[5]=k.now;
    k.way.unshift(w)
  }
  ball.center.copy(p);
  ball.radius=14;
  const seen=d<130&&viewF.intersectsSphere(ball);
  k.show(seen);
  if(!seen)return;
  const L=domesBy(p.x,p.y,p.z,18),swimmer=outside();
  for(const f of k.f){
    const im=k.ims[f.i],[x,y,z,yaw,bend]=back(k,STEP*1.5+(f.z+.5*Math.sin(t*.5+f.ph))/q.v),s=Math.sin(yaw),n=Math.cos(yaw),X=f.x+.35*Math.sin(t*.7+f.ph);
    v.set(x+X*n,y+f.y+.25*Math.sin(t*.9+f.ph*2),z-X*s);
    v.y=clamp(v.y,H(v.x,v.z)+.9,SURFACE.SEA-1.5);
    // round buildings, and round you
    w.copy(v);
    if(L.length)partWays(L,w,.9);
    if(swimmer){
      const far=w.distanceTo(c),room=2.6;
      if(far<room*2)w.addScaledVector(face.copy(w).sub(c).normalize(),(room*2-far)*(room*2-far)/(room*4))
    }
    f.off.lerp(w.sub(v),Math.min(1,dt*3));
    v.add(f.off);
    f.beat=(f.beat??f.ph)+dt*(k.stiff*18+q.v*1.3);
    im.beat.setXYZ(f.j,f.beat%(4*PI),k.stiff,clamp(bend*.3,-.4,.4)); // stiff: mostly the tail end beats, and quickly
    e.set(q.pitch*.7,yaw+.04*Math.sin(t+f.ph),-bend*.5);
    im.im.setMatrixAt(f.j,m.compose(v,q4.setFromEuler(e),size.set(f.s*1.12,f.s,f.s)))
  }
  for(const im of k.ims){
    im.im.count=Math.ceil(im.n*LIFE[level]);
    im.im.instanceMatrix.needsUpdate=im.beat.needsUpdate=true
  }
}

/* ---- blue tangs ---- */
const EACH=coarse?5:6,groups=Array.from({length:coarse?1:2},(_,g)=>({
  home:new T.Vector3,on:false,wait:1+g*3,tries:0,
  f:Array.from({length:EACH},(_,j)=>({p:new T.Vector3,goal:new T.Vector3,yaw:R()*6,v:0,turn:0,rest:R()*2,ph:R()*9,s:.17+hash(j,g+3)*.07}))
}));
const tangIm=instanced(SEAKIT.tang(!coarse),EACH*groups.length),tangBeat=strokes(tangIm,EACH*groups.length);
// a place beside or just over their coral. Low ones keep out to the side of it, clear of its branches
function nook(g,out){
  const a=R()*2*PI,r=.3+R()*1.9;
  out.set(g.home.x+Math.sin(a)*r,g.home.y+(r<1.1?R()*.5:R()*1.1-.8),g.home.z+Math.cos(a)*r);
  out.y=Math.max(out.y,H(out.x,out.z)+.35);
  return out
}
function settle(g){
  g.on=true;
  g.tries=0;
  for(const f of g.f){
    nook(g,f.p);
    nook(g,f.goal);
    f.v=0
  }
}
function tangs(dt,t){
  const c=cam.position,swimmer=outside();
  let n=0;
  for(const g of groups){
    const d=g.home.distanceTo(c);
    if(g.on&&d>50&&!SHY.seen(g.home,3))g.on=false;
    if(!g.on){
      if((g.wait-=dt)>0)continue;
      g.wait=1.5;
      if(!SHY.spot(9,32,++g.tries<7,g.home)||groups.some(o=>o!=g&&o.on&&o.home.distanceTo(g.home)<14))continue;
      settle(g)
    }
    if(d>60||!SHY.seen(g.home,3.5))continue;
    for(const f of g.f){
      v.copy(f.goal).sub(f.p);
      const left=v.length();
      if((f.rest-=dt)<0&&left<.35||f.rest<-5){
        nook(g,f.goal);
        f.rest=.4+R()*2.6
      }
      // short quick darts, then it hangs still and fusses about
      let want=clamp(left*1.5-.1,0,1.1);
      if(swimmer){
        const near=f.p.distanceTo(c);
        if(near<1.5){
          f.p.addScaledVector(w.copy(f.p).sub(c).normalize(),(1.5-near)*Math.min(1,dt*5));
          want=1.6
        }
      }
      f.v=mix(f.v,want,Math.min(1,dt*3));
      const off=left>.15?angle(Math.atan2(v.x,v.z)-f.yaw):.3*Math.sin(t*.8+f.ph);
      f.turn=mix(f.turn,clamp(off*2.5,-3,3),Math.min(1,dt*5));
      f.yaw+=f.turn*dt;
      const go=f.v*Math.max(.1,Math.cos(clamp(off,-1.5,1.5)))*dt;
      f.p.x+=Math.sin(f.yaw)*go;
      f.p.z+=Math.cos(f.yaw)*go;
      f.p.y=Math.max(f.p.y+clamp(v.y,-.5,.5)*dt+Math.sin(t*1.3+f.ph)*.03*dt,H(f.p.x,f.p.z)+.3);
      f.ph+=dt*(3+f.v*7);
      tangBeat.setXYZ(n,f.ph%(4*PI),.22+f.v*.45,clamp(-f.turn*.18,-.5,.5));
      e.set(clamp(-v.y*.5,-.35,.35),f.yaw,-f.turn*.08);
      tangIm.setMatrixAt(n++,m.compose(f.p,q4.setFromEuler(e),size.setScalar(f.s)))
    }
  }
  tangIm.count=n;
  tangIm.visible=n>0;
  if(n)tangIm.instanceMatrix.needsUpdate=tangBeat.needsUpdate=true
}

function step(dt,t){
  const free=outside();
  if((clock-=dt)<0){
    here=!here;
    clock=here?STAY:AWAY[0]+R()*(AWAY[1]-AWAY[0])
  }
  if((teamClock-=dt)<0){
    out=!out;
    if(out)turn=1-turn;
    teamClock=out?45:80+R()*80
  }
  if(!free)here=out=false;
  else if(GATHER.on){
    // at the Painted Arch they stay, and come soon
    if(!here)clock=Math.min(clock,6);
    if(!out)teamClock=Math.min(teamClock,12)
  }
  TEAMS.forEach((k,i)=>k.here=out&&i==turn);
  if(D.on||ride){
    for(const q of lions.L)if(q.i<Math.ceil(lions.L.length*LIFE[level]))lion(q,dt,t);
    for(const k of TEAMS)swimTeam(k,dt,t);
    tangs(dt,t)
  }else{
    for(const q of lions.L)q.on=false;
    for(const k of TEAMS){
      k.lead.on=false;
      k.show(false)
    }
    tangIm.visible=false
  }
  drawLions(t)
}
// a sea lion up to the camera, for filming and the tests
function hello(){
  if(!outside())return null;
  const c=cam.position;
  if(!here){
    here=true;
    clock=STAY
  }
  clock=Math.max(clock,25);
  const q=lions.L.filter(q=>q.i<Math.ceil(lions.L.length*LIFE[level])).sort((a,b)=>(b.on-a.on)*1e4+a.p.distanceTo(c)-b.p.distanceTo(c))[0];
  if(!q.on||q.p.distanceTo(c)>30){
    SWIMMERS.bringIn(q,16);
    q.on=true
  }
  for(const o of lions.L)if(o!=q&&o.mode=='look')mode(o,'dash',2);
  q.there=false;
  mode(q,'look',14);
  return q
}
// 0 the tuna, 1 the mahi mahi
function run(i=0){
  out=outside();
  turn=i;
  teamClock=45;
  return TEAMS[i].lead
}
function near(far=3){
  const g=groups[0],c=cam.position;
  cam.getWorldDirection(v);
  const l=Math.hypot(v.x,v.z)||1;
  g.home.set(c.x+v.x/l*far,0,c.z+v.z/l*far);
  g.home.y=Math.max(c.y-.2,H(g.home.x,g.home.z)+1);
  settle(g);
  return g
}
return{step,hello,run,near,lions,arms,tunas,mahis,groups,tangIm,get here(){return here}}})();
