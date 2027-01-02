/* ---------- Fish that belong to one place ----------
   Tyler: "part of what makes this game unique is the variety of sea life". Every region has a kind of fish you see nowhere
   else, near you wherever you go there. They take turns by region, so the sea is never fuller than it was on the home reef:
     home reef: blue tangs    Long Sands: pufferfish         Tall Kelp: leafy sea dragons   Turtle Meadows: seahorses
     Ember Ridge: emperor angelfish    Quiet Deep: anglerfish    Table Reefs: Moorish idols
   A pair of parrotfish shares the home reef with the tangs, and three tiny mandarinfish the Table Reefs with the idols.
   A pair of clown triggerfish lives on the home reef too, harlequin tuskfish on Ember Ridge, and royal grammas in the meadows.
   LOCALS.step(dt,t) every frame. LOCALS.near(id) puts one kind in front of you, without an id the ones that live here.
   Models: js/localfish.js, js/brightfish.js, the tang in js/sealife.js. */
const LOCALS=(()=>{
const v=new T.Vector3,w=new T.Vector3,q3=new T.Vector3,m=new T.Matrix4,q4=new T.Quaternion,e=new T.Euler(0,0,0,'YXZ'),size=new T.Vector3;
/* at: the region (null is the home reef), groups and each: how many, size: [smallest, how much more], coral: it hovers over a coral,
   otherwise it keeps lift above the ground and beside things. reach: how far it strays, pace, quick: how fast it turns, rest: longest wait,
   beat: [tail strokes at rest, more with speed], bend: how much of its body moves */
const KINDS=[
  {id:'tang',at:null,make:hi=>SEAKIT.tang(hi),groups:2,each:6,size:[.17,.07],coral:1,reach:2.2,pace:1.1,quick:3,rest:3,beat:[3,7],bend:.22},
  {id:'idol',at:'mesa',make:hi=>FISHKIT.idol(hi),groups:2,each:3,size:[.27,.06],coral:1,reach:2.6,pace:.8,quick:2.2,rest:3,beat:[3,6],bend:.2},
  {id:'emperor',at:'ember',make:hi=>FISHKIT.emperor(hi),groups:2,each:2,size:[.3,.07],coral:1,reach:2.4,pace:.7,quick:1.8,rest:4,beat:[2.6,6],bend:.2},
  {id:'puffer',at:'sands',make:hi=>FISHKIT.puffer(hi),ball:hi=>FISHKIT.puffer(hi,true),fat:FISHKIT.FAT.puffer,plain:1,groups:2,each:2,size:[.32,.08],lift:[.6,.9],reach:3.5,pace:.45,quick:1.5,rest:4,beat:[4,9],bend:.16},
  {id:'seahorse',at:'meadow',make:hi=>FISHKIT.seahorse(hi),groups:2,each:3,size:[.38,.1],lift:[1.15,.6],reach:1.9,pace:.14,quick:.7,rest:7,beat:[2,4],bend:.12,sway:.1},
  {id:'dragon',at:'kelp',make:hi=>FISHKIT.dragon(hi),groups:2,each:2,size:[.58,.14],lift:[1.7,1.1],reach:3,pace:.22,quick:.6,rest:5,beat:[1.6,3],bend:.14,sway:.16},
  {id:'angler',at:'deep',make:hi=>FISHKIT.angler(hi),fat:FISHKIT.FAT.angler,groups:2,each:1,size:[.5,.15],lift:[1.1,.7],reach:5,pace:.35,quick:.8,rest:6,beat:[2,6],bend:.3,stare:7},
  // two that share a region with others. The parrotfish nibble at the coral, the tiny mandarinfish stay down beside it
  {id:'parrot',at:null,make:hi=>FISHKIT.parrot(hi),groups:1,each:2,size:[.36,.08],coral:1,reach:2,pace:.75,quick:2,rest:5,beat:[2.6,6],bend:.2,nibble:1},
  {id:'mandarin',at:'mesa',make:hi=>FISHKIT.mandarin(hi),fat:FISHKIT.FAT.mandarin,groups:1,each:3,size:[.15,.03],lift:[.3,.3],reach:1.5,pace:.3,quick:2,rest:6,beat:[3,8],bend:.16},
  // a clown triggerfish at home, tuskfish between the warm rocks, and tiny royal grammas in the meadows
  {id:'trigger',at:null,make:hi=>BRIGHTKIT.trigger(hi),groups:1,each:2,size:[.33,.07],coral:1,reach:2.4,pace:.6,quick:1.9,rest:4,beat:[2.4,6],bend:.14,nibble:1},
  {id:'tusk',at:'ember',make:hi=>BRIGHTKIT.tusk(hi),groups:1,each:2,size:[.3,.08],coral:1,reach:2.6,pace:.8,quick:2.2,rest:4,beat:[2.8,6],bend:.2},
  {id:'gramma',at:'meadow',make:hi=>BRIGHTKIT.gramma(hi),groups:2,each:3,size:[.13,.04],coral:1,reach:1.2,pace:.5,quick:3.2,rest:3,beat:[4,9],bend:.2}
];
// plain: a simpler model for when they are further away
const CLOSER=[9,9,5,2.8,0];
const instanced=(k,n,plain)=>{
  const im=new T.InstancedMesh(k.geo(),mFish,n);
  im.frustumCulled=false;
  im.visible=false;
  scene.add(im);
  const beat=strokes(im,n);
  return{im,beat,n:0,best:im.geometry,plain:plain&&nearer(im,plain,beat),d:99}
};
KINDS.forEach((k,i)=>{
  if(coarse)k.groups=1;
  k.fat||=1;
  const n=k.groups*k.each;
  k.calm=instanced(k.make(!coarse),n,k.plain&&!coarse?k.make(false):null);
  if(k.ball)k.round=instanced(k.ball(!coarse),n,k.plain&&!coarse?k.ball(false):null);
  k.G=Array.from({length:k.groups},(_,g)=>({
    home:new T.Vector3,on:false,bare:false,wait:1+g*3,tries:0,
    f:Array.from({length:k.each},(_,j)=>({
      p:new T.Vector3,goal:new T.Vector3,yaw:R()*6,v:0,turn:0,rest:R()*2,nod:0,ph:R()*9,s:k.size[0]+hash(j,g+3+i)*k.size[1],blow:0,scare:0
    }))
  }))
});
// who lives where you are. The home reef's tangs come to the Painted Arch as well
let region=null,look=0;
const lives=k=>region==k.at||k.id=='tang'&&GATHER.on;
// beside a coral if there is one, or else any quiet bit of ground, grass or not
const DEEP=24; // never at the foot of a cliff far below you, where nobody sees them
function settleSpot(k,g){
  const c=cam.position;
  g.tries++;
  if(g.tries<(k.coral?9:5)&&SHY.spot(9,30,true,g.home)&&Math.abs(g.home.y-c.y)<DEEP){
    g.bare=false;
    return true
  }
  if(g.tries<3)return false;
  for(let n=0;n<14;n++){
    const a=R()*2*PI,d=10+R()*18,x=c.x+Math.sin(a)*d,z=c.z+Math.cos(a)*d,y=H(x,z);
    if(Math.hypot(H(x+1,z)-y,H(x,z+1)-y)>.8||y>SURFACE.SEA-12||Math.abs(y-c.y)>DEEP)continue;
    w.set(x,y+1.2,z);
    if(solidAt(x,y+1.2,z)||AROUND.tight(w,1.5)||AROUND.top(x,z,1)>y+1||domes.some(b=>Math.hypot(b.x-x,b.z-z)<b.r+2)||n<9&&SHY.seen(w,2))continue;
    g.home.copy(w);
    g.bare=true;
    return true
  }
  return false
}
// where one of them goes next. Those over a coral keep above its branches in the middle, and lower only out at the side
function nook(k,g,out){
  if(g.tour){
    // a stroll through a still picture: they keep together
    const a=R()*2*PI,r=.2+R()*Math.min(1.25,k.reach*.6);
    out.set(g.home.x+Math.sin(a)*r,g.home.y+(R()-.5)*1.1,g.home.z+Math.cos(a)*r);
    out.y=Math.max(out.y,H(out.x,out.z)+.35);
    if(solidAt(out.x,out.y,out.z))out.copy(g.home);
    return out
  }
  const a=R()*2*PI,over=k.coral&&!g.bare,r=over?.3+R()*(k.reach-.3):.9+R()*(k.reach-.9);
  out.set(g.home.x+Math.sin(a)*r,0,g.home.z+Math.cos(a)*r);
  const y=H(out.x,out.z);
  out.y=over?g.home.y+(r<1.1?R()*.5:R()*1.1-.8):y+(k.lift?k.lift[0]+R()*k.lift[1]:.7+R()*.9);
  out.y=Math.max(out.y,y+.35);
  if(solidAt(out.x,out.y,out.z))out.copy(g.home);
  return out
}
function settle(k,g){
  g.on=true;
  g.tries=0;
  for(const f of g.f){
    nook(k,g,f.p);
    nook(k,g,f.goal);
    f.v=f.blow=f.scare=0
  }
}
function swimOne(k,g,f,dt,t,swimmer){
  const c=cam.position,near=f.p.distanceTo(c);
  v.copy(f.goal).sub(f.p);
  let left=v.length(),want,face=null;
  if((f.rest-=dt)<0&&left<.35||f.rest<-6/k.pace){
    nook(k,g,f.goal);
    f.rest=.3+R()*k.rest
  }
  // short darts, then it hangs still and fusses about
  want=clamp(left*1.5-.1,0,1)*k.pace;
  if(swimmer&&k.stare&&near<k.stare){
    // the angler comes over with its lamp to see if you are food. You are not
    face=Math.atan2(c.x-f.p.x,c.z-f.p.z);
    v.copy(c).sub(f.p);
    left=1;
    want=near>2.6?k.pace*.8:0
  }
  if(swimmer&&near<1.5){
    f.p.addScaledVector(w.copy(f.p).sub(c).normalize(),(1.5-near)*Math.min(1,dt*(k.pace<.4?1.6:5)));
    want=k.pace*1.45
  }
  if(k.round){
    // too close: it gulps water and is a ball of spines for a while
    if(swimmer&&near<2.3){
      if(f.scare<=0)bubble(f.p.x,f.p.y+.1,f.p.z,4,.12);
      f.scare=3.5
    }
    f.scare-=dt;
    f.blow=clamp(f.blow+dt*(f.scare>0?2.6:-.5),0,1);
    want*=1-.75*f.blow
  }
  f.v=mix(f.v,want,Math.min(1,dt*3));
  // head down at the coral, pecking
  const peck=k.nibble&&!g.bare&&f.v<.12&&left<.4&&near>1.5;
  if(peck)face=Math.atan2(g.home.x-f.p.x,g.home.z-f.p.z);
  const off=face!=null?angle(face-f.yaw):left>.15?angle(Math.atan2(v.x,v.z)-f.yaw):.3*Math.sin(t*.8+f.ph);
  f.nod=mix(f.nod,peck?.55+.3*Math.max(0,Math.sin(t*5.5+f.ph))**3:0,Math.min(1,dt*(peck?9:3)));
  f.turn=mix(f.turn,clamp(off*2.5,-k.quick,k.quick),Math.min(1,dt*5));
  f.yaw+=f.turn*dt;
  const go=f.v*Math.max(.1,Math.cos(clamp(off,-1.5,1.5)))*dt;
  f.p.x+=Math.sin(f.yaw)*go;
  f.p.z+=Math.cos(f.yaw)*go;
  const rise=Math.min(.5,k.pace*.7);
  f.p.y=Math.max(f.p.y+clamp(v.y,-rise,rise)*dt+Math.sin(t*1.3+f.ph)*.03*dt,H(f.p.x,f.p.z)+Math.max(.3,k.lift?k.lift[0]*.7:0));
  f.ph+=dt*(k.beat[0]+f.v*k.beat[1])
}
function put(k,f,t,big){
  const ball=k.round&&f.blow>.5,o=ball?k.round:k.calm,b=f.blow*f.blow*(3-2*f.blow),sway=k.sway||0;
  const s=f.s*big*(ball?.5+.5*b:1+.5*b),wide=ball?FISHKIT.FAT.ball:k.fat;
  o.beat.setXYZ(o.n,f.ph%(4*PI),k.bend+Math.min(.5,f.v*.4),clamp(-f.turn*.18,-.5,.5)*(ball?.2:1));
  // the slow ones rock with the water, like the plants they look like
  e.set(f.nod+clamp(-v.y*.35,-.35,.35)*(sway?.3:1)+sway*Math.sin(t*.9+f.s*60),f.yaw,-f.turn*.08+sway*Math.sin(t*.7+f.s*90)+(ball?.18*Math.sin(t*2+f.s*50):0));
  o.d=Math.min(o.d,f.p.distanceTo(cam.position));
  o.im.setMatrixAt(o.n++,m.compose(f.p,q4.setFromEuler(e),size.set(s*wide,s,s)))
}
function step(dt,t){
  const c=cam.position,water=D.on||!!ride,swimmer=D.on&&!D.dry&&!D.in;
  if((look-=dt)<0){
    look=.7;
    region=WILDS.regionAt(c.x,c.z)?.id||null
  }
  for(const k of KINDS){
    const here=water&&lives(k),all=[k.calm,k.round];
    for(const o of all)if(o){
      o.n=0;
      o.d=99
    }
    if(water)for(const g of k.G){
      if(g.tour){
        w.copy(g.home);
        g.tour(g,dt);
        // the slowest ones are carried along by the water
        if(k.pace<.5)for(const f of g.f){
          f.p.add(q3.copy(g.home).sub(w));
          f.goal.add(q3)
        }
      }
      const d=g.home.distanceTo(c);
      if(g.on&&!g.tour&&(d>50||!here&&d>12)&&!SHY.seen(g.home,k.reach+1))g.on=false;
      if(!g.on){
        if(!here||PARADE.on||(g.wait-=dt)>0)continue; // in a still picture they come when they are sent
        g.wait=1.5;
        if(!settleSpot(k,g)||k.G.some(q=>q!=g&&q.on&&q.home.distanceTo(g.home)<14))continue;
        // not at the foot of a cliff you are on top of, where you would never see them
        if(g.tries<9&&Math.abs(H(g.home.x,g.home.z)-H(c.x,c.z))>6){
          g.wait=.4;
          continue
        }
        settle(k,g)
      }
      if(d>60||!SHY.seen(g.home,k.reach+1.5))continue;
      const most=Math.ceil(k.each*LIFE[level]);
      for(let j=0;j<most;j++){
        swimOne(k,g,g.f[j],dt,t,swimmer);
        put(k,g.f[j],t,g.tour?1.35:1)
      }
    }
    for(const o of all)if(o){
      o.im.count=o.n;
      if(o.plain)o.im.geometry=o.d<CLOSER[level]?o.best:o.plain;
      o.im.visible=o.n>0;
      if(o.n)o.im.instanceMatrix.needsUpdate=o.beat.needsUpdate=true
    }
  }
}
// for filming, the console and the tests
// a group strolls through a still picture (parade.js): tour(g,dt) moves its middle, g.home. Null if they are all in sight
function send(id,tour,home){
  const k=KINDS.find(k=>k.id==id),g=k.G.find(g=>!g.tour&&(!g.on||!SHY.seen(g.home,k.reach+1.5)));
  if(!g)return null;
  g.tour=tour;
  g.bare=false;
  g.home.copy(home);
  settle(k,g);
  return g
}
function near(id,far=3.2){
  const k=KINDS.find(k=>id?k.id==id:lives(k)),g=k.G[0],c=cam.position;
  cam.getWorldDirection(v);
  const l=Math.hypot(v.x,v.z)||1;
  g.home.set(c.x+v.x/l*far,0,c.z+v.z/l*far);
  g.home.y=Math.max(c.y-.2,H(g.home.x,g.home.z)+1);
  g.bare=false;
  settle(k,g);
  g.f.forEach((f,j)=>{
    f.p.set(g.home.x-v.z/l*(j-(g.f.length-1)/2)*.8,Math.max(c.y-.15+.2*(j%2),H(g.home.x,g.home.z)+.5),g.home.z+v.x/l*(j-(g.f.length-1)/2)*.8);
    f.goal.copy(f.p);
    f.rest=3+R()*2;
    f.yaw=Math.atan2(v.z,-v.x)+(j%2?.4:-.3)
  });
  return g
}
return{step,near,send,KINDS,lives}})();
