/* ---------- Upright clips for TikTok, Shorts and Reels ----------
   In the film camera (F8) R opens the list of batches, and R again (or Enter) films the next batch that isn't filmed yet: one place after
   the other, each only once everything there has loaded. A number films that batch. It runs on the film shots (SHOTS in shots.js), so
   your own game is set aside, comes back at the end, and nothing is written to a save.
   The picture is 1080 x 1920 at 60 a second, drawn at twice that size first. A batch is one file, or a few when it gets large (MOST).
   Every clip is a chapter in the file, named by its id, so the cutting tool knows what is where. No sound and no words: those come later.
   A new clip is one more add(id, name, {...}):
     set()    builds the place. sea(time) is the empty sea, town(time) the finished city; settle(s) lets it fill up
     pose(t)  where the camera is. follow() swims along with an animal, watch() stays put and turns with it, drift() glides, dolly() goes in
     sec      how long. time: the time of day (.42 noon, 'sunset', .93 night). fov: how tall the view is, in degrees. px: 1.5 for the city
     dark:1   without the diver's lamp. each(t), after(), whale:1, hands:true   as in shots.js
   film(id, name, shot, {...}) uses a shot for the promo video, upright.
   Not in here on purpose (Tyler): the lake under the Lantern Cave, its waterfall and camp, and Noodle. Players find those themselves. */
const CLIPS=(()=>{
const W=1080,H9=1920,FPS=60,FOV=72,RATE=2e7,MOST=330e6; // bits a second, and bytes in one file
const {flight,aimed,local,town,settle,middle,hold}=SHOTS;
const V3=(...a)=>new T.Vector3(...a);
const BATCHES=[],LIST=[];
let busy=false,open=false;
// the empty sea of a new game: the boat at the surface, no old pod in the picture
const sea=time=>{
  load({v:1,story:1,boat:1,time,best:0,b:[],l:[],told:1,told3:1,hello:1,kit:1});
  SHOTS.swim()
};
const batch=name=>BATCHES.push({name,no:BATCHES.length+1,L:[]});

function add(id,name,o){
  const b=BATCHES.at(-1),S={
    sec:12,loose:1,...o,id,name,no:0,
    async set(){
      if(INTRO.on)INTRO.due=false;
      await o.set.call(this);
      if(!o.pod)podC.t=0 // no dolphins for a minute, or one of them hangs right in front of the lens
    },
    each(t){
      if(o.time)hold(o.time=='sunset'?SUNSET:o.time); // main.js comes later
      if(o.each)return o.each.call(this,t)
    },
    after(){
      if(o.after)o.after.call(this);
      if(o.dark)torch.intensity=0;
      if(!o.own&&cam.fov!=(o.fov||FOV)){
        cam.fov=o.fov||FOV;
        cam.updateProjectionMatrix()
      }
    }
  };
  b.L.push(S);
  LIST.push(S)
}
function film(id,name,shot,o={}){
  const F=SHOTS.LIST.find(S=>S.name==shot);
  if(!F)return console.error('clips: no film shot called '+shot);
  const S=Object.assign(Object.create(F),{id,name,sec:F.sec},o,{
    async set(){
      await F.set.call(this);
      podC.t=0
    },
    after(){
      if(F.after)F.after.call(this);
      if(o.fov&&cam.fov!=o.fov){
        cam.fov=o.fov;
        cam.updateProjectionMatrix()
      }
    }
  });
  BATCHES.at(-1).L.push(S);
  LIST.push(S)
}

/* ---- the camera ---- */
const ease=(t,sec)=>{const u=clamp(t/sec,0,1);return mix(u,u*u*(3-2*u),.6)};
const above=(p,m=1)=>{
  p.y=Math.max(p.y,H(p.x,p.z)+m);
  return p
};
/* swims along with something. get() gives {p, yaw}; without a yaw the way it moves counts. a: from which side, 0 is from the front and
   PI/2 from its left; r: how far; u: how much higher. Each is [at the start, at the end] */
function follow(S,get,{r=[8,6],a=[.6,1.2],u=[0,0],lead=0,quick=.12}){
  const c=V3(),look=V3(),last=V3(),to=V3();
  let yaw=null,now=-1;
  S.pose=t=>{
    const q=get(),k=ease(t,S.sec);
    let y=q.yaw;
    if(y==null){
      const dx=q.p.x-last.x,dz=q.p.z-last.z;
      y=now<0||Math.hypot(dx,dz)<.004||Math.hypot(dx,dz)>3?yaw??0:Math.atan2(dx,dz);
      last.copy(q.p)
    }
    yaw=yaw==null?y:yaw+angle(y-yaw)*.05;
    const b=yaw+mix(a[0],a[1],k),d=mix(r[0],r[1],k);
    to.set(q.p.x+Math.sin(b)*d,q.p.y+mix(u[0],u[1],k),q.p.z+Math.cos(b)*d);
    above(to,.7);
    now=t;
    const far=c.distanceTo(to)>d*2;
    c.lerp(to,far?1:quick);
    above(c,.6);
    to.set(q.p.x+Math.sin(yaw)*lead,q.p.y,q.p.z+Math.cos(yaw)*lead);
    look.lerp(to,far?1:.25);
    return aimed(c,look)
  };
  return S.here=()=>{
    const o=S.pose(0);
    D.p.copy(o.p);
    D.yaw=o.yaw;
    D.pit=o.pit
  }
}
// stays about where it is and turns with something. move: metres it drifts sideways meanwhile
function watch(S,get,from,{move=0,quick=.05,up=0}={}){
  const look=V3(),c=V3(),side=V3();
  let first=true;
  S.pose=t=>{
    const p=get();
    if(first){
      look.copy(p);
      side.set(p.z-from.z,0,from.x-p.x).normalize();
      first=false
    }
    look.lerp(p,quick);
    c.copy(from).addScaledVector(side,move*(ease(t,S.sec)-.5));
    c.y+=up*ease(t,S.sec);
    return aimed(above(c,.5),look)
  };
  S.again=()=>{first=true}
}
// glides on from where the diver is now: forward, to the side and up, in metres. turn: how far it looks round meanwhile
function drift(S,{f=8,s=0,u=0,turn=0,pit=null,up=0}={}){
  const p=D.p.clone(),y=D.yaw,q=D.pit,c=V3(),to=V3();
  S.pose=t=>{
    const k=ease(t,S.sec);
    c.set(p.x-Math.sin(y)*f*k+Math.cos(y)*s*k,p.y+u*k,p.z-Math.cos(y)*f*k-Math.sin(y)*s*k);
    above(c,1);
    const a=y+turn*k,b=pit==null?q+up*k:mix(q,pit,k);
    to.set(c.x-Math.sin(a)*Math.cos(b)*20,c.y+Math.sin(b)*20,c.z-Math.cos(a)*Math.cos(b)*20);
    return aimed(c,to)
  }
}
// from one point to another, always looking at a third
const dolly=(S,P,L)=>{S.pose=flight(P,L,S.sec,.6)};
const stay=(p,to)=>()=>{
  D.p.copy(p);
  D.yaw=Math.atan2(p.x-to.x,p.z-to.z);
  D.pit=Math.atan2(to.y-p.y,Math.hypot(p.x-to.x,p.z-to.z))
};

/* ---- places ---- */
// a coral garden of a region, the n-th nearest to home. The diver looks at its middle from `far` metres, from the side with the best view
async function garden(region,n=0,far=9,high=1.6,sec=5){
  const L=gardens(region),g=L[n%L.length];
  if(!g)throw Error('no garden in '+region);
  const to=V3(g.x,H(g.x,g.z)+1.4,g.z);
  D.p.copy(to).setY(to.y+3);
  await settle(1,()=>D.p.copy(to).setY(to.y+3));
  let best=null,most=-1e9;
  for(let a=0;a<6.28;a+=.35){
    const x=g.x+Math.sin(a)*far,z=g.z+Math.cos(a)*far,p=V3(x,Math.max(H(x,z)+high,to.y),z);
    let v=-Math.abs(H(x,z)-H(g.x,g.z))*1.5;
    // open water behind it, not a wall
    for(const m of[12,25,45])v-=Math.max(0,H(g.x-Math.sin(a)*m,g.z-Math.cos(a)*m)-to.y)*.25;
    if(solidAt(p.x,p.y,p.z))v-=50;
    v-=SHOTS.inView(p,to,1.2,2)*2;
    if(v>most){most=v;best=p}
  }
  const s=stay(best,to);
  await settle(sec,s);
  s();
  return{eye:best,to,g}
}
const known={};
const gardens=region=>known[region]||=OASES.samples(12).filter(g=>g.id==region);
// open water over level ground, far from everything: [x, z]
const OPEN=[-470,790];
async function openWater(up=14,sec=3){
  sea(.42);
  const p=V3(OPEN[0],H(...OPEN)+up,OPEN[1]);
  D.p.copy(p);
  D.yaw=0;
  D.pit=0;
  await settle(sec,()=>D.p.copy(p));
  return p
}
const ahead=(m,up=0)=>{
  const s=D.p.clone();
  s.x-=Math.sin(D.yaw)*m;
  s.z-=Math.cos(D.yaw)*m;
  s.y+=up;
  return s
};
// one of the big fish set down in front of the lens, on its way across, with a long straight way ahead
function send(q,p,yaw,far=90){
  q.on=true;
  q.pass=q.act=null;
  q.p.copy(p);
  q.yaw=yaw;
  q.turn=q.pitch=0;
  q.wait=99;
  q.goal.set(p.x+Math.sin(yaw)*far,p.y,p.z+Math.cos(yaw)*far)
}

/* ================= 1: animals ================= */
batch('Animals, part one');
add('whale','The whale swims right past',{whale:1,time:.42,sec:14,async set(){
  await openWater(16);
  WHALE.come(60,16);
  await settle(5);
  follow(this,()=>({p:WHALE.p}),{r:[17,14.5],a:[.35,1.25],u:[-1.5,.5],lead:2});
  for(let i=0;i<3;i++)await settle(.5,this.here)
}});
add('whale-below','Under a whale and her calf',{whale:1,time:.42,sec:13,fov:80,async set(){
  await openWater(12);
  WHALE.come(60,16);
  await settle(5);
  follow(this,()=>({p:WHALE.p}),{r:[9,12],a:[.2,2.6],u:[-9,-10],lead:1});
  for(let i=0;i<3;i++)await settle(.5,this.here)
}});
add('dolphin','A dolphin shows off',{time:.42,sec:10,fov:66,async set(){
  await openWater(11);
  const S=this,p=D.p.clone(),v=V3(),yaw=.4;
  await settle(3,()=>{D.p.copy(p);D.yaw=yaw;D.pit=.12});
  // up from below, right over in the middle, a turn overhead and back down past the lens
  const at=(r,f,u)=>V3(p.x+Math.cos(yaw)*r-Math.sin(yaw)*f,p.y+u,p.z-Math.sin(yaw)*r-Math.cos(yaw)*f);
  const cv=new T.CatmullRomCurve3([at(5,12,-3),at(2.4,7,-1.6),at(-.3,5,.1),at(-2,5.6,1.8),at(-1.6,7.8,3.4),at(1.6,8.4,3.4),at(2.4,6.4,1.6),at(.4,4.4,.3),at(-3.4,4.4,-.8),at(-12,8,-2)],false,'centripetal'),len=cv.getLength();
  SWIMMERS.pod.L[0].star=(d,dt)=>{
    const t=S.now||0,u=clamp((t+.3)*3.4/len,0,1),y=d.yaw;
    cv.getPointAt(u,d.p);
    cv.getTangentAt(u,v);
    d.on=true;
    d.act=null;
    d.v=3.6;
    d.ph+=dt*7;
    d.yaw=Math.atan2(v.x,v.z);
    d.pitch=-Math.asin(clamp(v.y,-1,1));
    d.turn=mix(d.turn,clamp(angle(d.yaw-y)/Math.max(dt,.001),-1,1),Math.min(1,dt*4));
    d.roll=mix(d.roll,-d.turn*.4,Math.min(1,dt*3));
    d.spin=t<6?clamp((t-1.7)/1.7,0,1)%1:clamp((t-7)/1.6,0,1)%1;
    if(u>=1)d.star=null
  };
  watch(this,()=>SWIMMERS.pod.L[0].p,p,{quick:.06});
  const w=this.pose,q=SWIMMERS.pod.L[0];
  q.star(q,.01);
  this.pose=t=>w(t)
}});
add('sealion','A sea lion says hello',{time:.42,sec:17,fov:62,async set(){
  await openWater(7);
  D.pit=-.04;
  drift(this,{f:.5})
},each(t){
  if(t>.05&&!this.n){this.n=1;SEALIFE.hello()} // called only now, because filming sends them away first
}});
add('grouper','The grumpiest fish in the sea',{time:.42,sec:12,fov:56,async set(){
  sea(.42);
  await garden('mesa',0,8,1.5);
  const g=GROUPERS.near(3.5),p=D.p.clone();
  g.yaw=Math.atan2(p.x-g.p.x,p.z-g.p.z)+1.3;
  g.calm=6;
  watch(this,()=>g.p,p,{move:.5});
  await settle(1,stay(p,g.p))
}});
add('octopus','The octopus leaves in a hurry',{time:.42,sec:10,fov:56,async set(){
  sea(.42);
  await garden('sands',4,11,1.7);
  const o=SHY.octo;
  o.near(5.5);
  const from=D.p.clone(),to=o.p.clone(),near=from.clone().lerp(to,.56);
  near.y=to.y+1.1;
  await settle(1,stay(from,to));
  const go=flight([from.toArray(),from.clone().lerp(near,.5).toArray(),near.toArray()],[to.toArray()],8.5,.8),look=to.clone();
  this.pose=t=>{
    const c=go(Math.min(t,8.5)).p.clone();
    look.lerp(t>6?o.p:to,.12);
    return aimed(c,look)
  }
}});
add('lionfish','A lionfish spreads its fans',{time:.42,sec:12,fov:50,dark:1,async set(){
  sea(.42);
  await garden('mesa',2,6,1.4);
  SHY.lion.near(2.7);
  const p=D.p.clone();
  await settle(2,stay(p,SHY.lion.p));
  watch(this,()=>SHY.lion.p,p,{move:.9})
}});
add('otters','Two otters hold hands',{time:.42,sec:14,fov:52,async set(){
  sea(.42);
  const{SITE,L}=OTTERS,p=V3(SITE.x+2,62.9,SITE.z+2),mid=V3(),get=()=>mid.copy(L[0].p).lerp(L[1].p,.5);
  OTTERS.hold();
  await settle(5,()=>D.p.copy(p));
  // from beyond their feet, a little to one side
  const a=OTTERS.RAFT.yaw+PI-.35;
  get();
  p.set(mid.x+Math.sin(a)*1.7,mid.y+1.2,mid.z+Math.cos(a)*1.7);
  await settle(1.5,stay(p,get()));
  // up and down with the waves, like they do
  this.pose=t=>{
    const q=get(),b=a+.35*ease(t,this.sec);
    return aimed(p.set(q.x+Math.sin(b)*1.7,q.y+1.2-.35*ease(t,this.sec),q.z+Math.cos(b)*1.7),V3(q.x,q.y+.05,q.z))
  }
}});
add('moray','A moray eel looks out of a cannon',{time:.42,sec:13,fov:44,async set(){
  sea(.42);
  const s=MORAYS.near('cannon',2.4),h=s.home,p=V3(s.x+Math.cos(s.yaw)*1.5,s.y+.1,s.z-Math.sin(s.yaw)*1.5),to=h.p.clone().addScaledVector(h.out,.55);
  await settle(5,stay(p,to));
  watch(this,()=>to,p,{move:.5})
}});
const local1=(region,n,far,o={})=>async function(){
  sea(.42);
  await garden(region,n,8,1.5);
  const k=LOCALS.KINDS.find(k=>k.at==region),g=LOCALS.near(k.id,far),p=D.p.clone(),mid=V3();
  this.g=g;
  const get=()=>{
    if(o.one!=null)return g.f[o.one].p;
    mid.set(0,0,0);
    for(const f of g.f)mid.addScaledVector(f.p,1/g.f.length);
    return mid
  };
  await settle(.4,stay(p,get()));
  if(o.in){
    const f0=p.clone();
    watch(this,get,f0,{quick:.08});
    const w=this.pose;
    this.pose=t=>{f0.copy(p).lerp(get(),o.in*ease(t,this.sec));return w(t)}
  }else watch(this,get,p,{move:o.move??.7})
};
add('puffer','The puffer has had enough',{time:.42,sec:12,fov:46,set:local1('sands',0,3.4,{one:0,in:.5})});
add('seahorse','Seahorses in the grass',{time:.42,sec:12,fov:42,set:local1('meadow',2,2.4)});
add('seadragon','That is not a plant',{time:.42,sec:12,fov:50,set:local1('kelp',0,2.6)});
add('angler','A little light in the dark',{time:.42,sec:12,fov:50,set:local1('deep',0,5.5,{one:0})});
add('manta','A manta ray glides past',{time:.42,sec:14,fov:70,async set(){
  sea(.42);
  TRAVEL.go('arch');
  await settle(4);
  const m=this.m=rays[1];
  follow(this,()=>({p:m.position,yaw:m.rotation.y}),{r:[10,8],a:[.5,1.5],u:[-4,-1.5]});
  for(let i=0;i<4;i++)await settle(.5,this.here)
}});
add('stingray','A stingray lies in the sand',{time:.42,sec:12,fov:46,async set(){
  sea(.42);
  await garden('sands',1,12,1.3);
  const at=V3();
  for(let i=0;i<40&&!SHY.spot(4,40,false,at);i++);
  const p=V3(at.x+2.2,H(at.x+2.2,at.z+1.6)+1.1,at.z+1.6);
  await settle(1,stay(p,at));
  const q=STINGRAYS.near(false,2.7);
  await settle(1,stay(p,q.p));
  watch(this,()=>q.p,p,{move:.7})
}});
add('parrot','Parrotfish nibble the coral',{time:.42,sec:12,fov:46,async set(){
  sea(.42);
  await garden('sands',0,7,1.5);
  const q=LOCALS.near('parrot',2.6).f[0],p=D.p.clone();
  await settle(1,stay(p,q.p));
  watch(this,()=>q.p,p,{move:.6})
}});
add('mandarin','The most colorful fish there is',{time:.42,sec:12,fov:26,async set(){
  sea(.42);
  // out over the open sand, or the coral hides them
  await garden('mesa',1,8,1.2);
  D.yaw+=PI;
  const q=LOCALS.near('mandarin',2).f[1],p=D.p.clone();
  await settle(.5,stay(p,q.p));
  watch(this,()=>q.p,p,{move:.3})
}});
for(const[id,name,region]of[['trigger','A clown triggerfish','sands'],['tusk','A fish with blue teeth','ember'],['gramma','Half purple, half gold','meadow']])
  add(id,name,{time:.42,sec:12,fov:id=='gramma'?26:42,async set(){
    sea(.42);
    await garden(region,1,6,1.2);
    const q=LOCALS.near(id,2.3).f[0],p=D.p.clone();
    await settle(.5,stay(p,q.p));
    watch(this,()=>q.p,p,{move:.4})
  }});
// the sailfish and the sunfish are called when the filming starts, because every shot sends the big ones away before that
const bigfish=(id,up,from,ahead,o)=>({async set(){
  this.p=await openWater(up);
  this.q=BIGFISH.L.find(q=>q.id==id);
  watch(this,()=>this.q.p,this.p,o)
},each(t){
  if(t)return;
  BIGFISH.run(id,from);
  for(let n=0;n<ahead*60;n++)step(1/60);
  this.again()
}});
add('sailfish','A sailfish raises its sail',{time:.42,sec:13,fov:64,...bigfish('sail',9,45,1.2,{quick:.12})});
add('swordfish','A swordfish comes to look',{time:.42,sec:13,fov:64,...bigfish('sword',9,45,1.2,{quick:.12})});
// the wheel is called when the filming starts too, and the camera hangs beside it while it turns
add('barracuda','A wheel of barracudas',{time:.42,sec:14,fov:62,async set(){
  this.p=await openWater(11);
  watch(this,()=>BARRACUDAS.p,this.p,{move:.35})
},each(t){
  if(t)return;
  BARRACUDAS.near(9);
  for(let n=0;n<40;n++)step(1/60);
  this.again()
}});
// the camera keeps its distance, so the family comes out
add('clownfish','Clownfish at home',{time:.42,sec:14,fov:40,async set(){
  const a=ANEMONES.nearest(0,0);
  this.p=V3(a.x+2.6,a.y+a.top+.75,a.z+3);
  watch(this,()=>V3(a.x,a.y+a.top+.3,a.z),this.p,{move:.25})
}});
add('sunfish','A sunfish bigger than you',{time:.42,sec:15,fov:66,...bigfish('sun',10,14,6,{move:.5})});
// the killer whales are called when the filming starts too. As soon as one has landed, the next is on its way up
add('orca','A killer whale leaps',{time:.42,sec:13,fov:46,async set(){
  await openWater(12);
  const p=V3(OPEN[0],SURFACE.SEA+1.3,OPEN[1]);
  await settle(1,()=>D.p.copy(p));
  this.here=false;
  this.q=ORCAS.L[0];
  watch(this,()=>this.q.at3,p,{quick:.09})
},each(){
  if(!this.here){
    this.here=true;
    ORCAS.run(34);
    for(let n=0;n<14*60;n++)step(1/60);
    this.q=ORCAS.act('jump')||this.q;
    this.again()
  }else if(!this.q.act)this.q=ORCAS.act('breach')||this.q
}});
add('manatee','A manatee wants a belly rub',{time:.42,sec:15,fov:60,async set(){
  sea(.42);
  const{x,z}=MANATEES.SITE,p=V3(x+4,H(x+4,z+7)+1.7,z+7),to=V3(x,H(x,z)+1,z);
  await settle(3,stay(p,to));
  const q=MANATEES.near(0,6);
  await settle(3,stay(p,q.p));
  watch(this,()=>q.p,p,{move:.6})
}});

/* ================= 2: more animals ================= */
batch('Animals, part two');
add('turtle','A turtle in no hurry',{time:.42,sec:13,fov:56,async set(){
  sea(.42);
  TRAVEL.go('arch');
  await settle(4);
  const m=turtles[0];
  follow(this,()=>({p:m.position,yaw:m.rotation.y}),{r:[4.6,3.4],a:[.3,1.5],u:[.4,-.5]});
  for(let i=0;i<4;i++)await settle(.5,this.here)
}});
add('hammerhead','A hammerhead comes over',{time:.42,sec:13,fov:62,async set(){
  const p=await openWater(15),q=SWIMMERS.hammers.L[0];
  send(q,V3(p.x,p.y,p.z+12),0);
  follow(this,()=>q,{r:[7,5.4],a:[.1,1.4],u:[-.6,.2]});
  await settle(1.5,this.here)
},each(){SWIMMERS.hammers.L[0].wait=99}});
add('reefsharks','Reef sharks, all friendly',{time:.42,sec:12,fov:56,async set(){
  const p=await openWater(12),L=SWIMMERS.tips.L;
  L.forEach((q,i)=>send(q,V3(p.x+(i%2?2.6:-1.2)*(i?1:0),p.y+i*.7,p.z+7-i*2.6),0));
  follow(this,()=>L[0],{r:[5,3.4],a:[.35,1.3],u:[-.5,.3],lead:.5,quick:.2});
  await settle(1,()=>{const q=L[0].p;D.p.set(q.x+1.7,q.y,q.z+4.6);D.yaw=PI+.35;D.pit=0});
  await settle(1,this.here)
},each(){for(const q of SWIMMERS.tips.L)q.wait=99}});
add('jellyfish','Jellyfish at night',{time:.9,sec:14,fov:62,dark:1,async set(){
  sea(.9);
  await settle(5);
  const L=jelly.userData.L.filter(j=>j.p.x<1e5).sort((a,b)=>b.p.y-H(b.p.x,b.p.z)-a.p.y+H(a.p.x,a.p.z)),j=L[0];
  follow(this,()=>({p:j.p,yaw:0}),{r:[9,5.5],a:[0,1.1],u:[-3.5,-1]});
  await settle(3,this.here)
}});
add('lobster','The blue lobster',{time:.42,sec:12,fov:40,async set(){
  sea(.42);
  await garden('sands',2,9,1);
  const l=LOBSTERS.near(true,3.6),p=D.p.clone(),near=V3();
  p.y=l.p.y+.7;
  await settle(1,stay(p,l.p));
  watch(this,()=>l.p,near.copy(p),{quick:.1});
  const w=this.pose,q=l.p.clone();
  this.pose=t=>{near.copy(p).lerp(q,.5*ease(t,8));near.y=Math.max(near.y,q.y+.45);return w(t)}
}});
add('mahi','Mahi mahi, the colorful ones',{time:.42,sec:12,fov:60,async set(){
  const p=await openWater(8),q=SEALIFE.run(1);
  await settle(9,()=>D.p.copy(p));
  watch(this,()=>q.p,p,{quick:.07})
}});
add('angelfish','Emperor angelfish by the lava rock',{time:.42,sec:12,fov:42,set:local1('ember',2,2.6,{one:0})});
add('idols','Moorish idols over the coral',{time:.42,sec:12,fov:46,set:local1('mesa',3,2.8)});
add('school','Inside a school of fish',{time:.42,sec:13,fov:74,async set(){
  sea(.42);
  await settle(5);
  const s=schools[5];
  follow(this,()=>({p:V3(s.x,s.y,s.z)}),{r:[13,7],a:[.4,1.4],u:[-3,0]});
  await settle(2,this.here)
}});
add('cavejellies','The Lantern Cave',{time:.42,sec:14,fov:76,async set(){
  sea(.42);
  TRAVEL.go('cave');
  await settle(7);
  const L=JELLIES.cave.filter(j=>j.p.lengthSq()>1),c=V3();
  for(const j of L)c.addScaledVector(j.p,1/L.length);
  this.c=c;
  dolly(this,[[c.x+4.5,c.y-1.6,c.z+2],[c.x+3.6,c.y-.8,c.z-1.5],[c.x+1.8,c.y+.1,c.z-3.4]],[[c.x,c.y+.2,c.z],[c.x-.6,c.y+.6,c.z+.6]])
}});
add('oldgrouper','The old one in the shipwreck',{time:.42,sec:13,fov:64,async set(){
  sea(.42);
  MAGPIE.go();
  await settle(6);
  const g=GROUPERS.old;
  g.at=3;
  g.p.copy(GALLEON.toWorld(17,7.4,2));
  const from=GALLEON.toWorld(24.5,8,9);
  await settle(1,stay(from,g.p));
  g.calm=20;
  watch(this,()=>g.p,from,{move:1.5})
}});

/* ================= 3: reefs ================= */
batch('Reefs and places');
// into a garden, along the way with the fewest leaves and branches in the lens
const reef=(region,n,o={})=>async function(){
  sea(o.time||.42);
  const{eye,to}=await garden(region,n,o.far||13,o.high||2.4);
  await clearWay(this,eye,to,o.up??1)
};
async function clearWay(S,eye,to,up=1){
  const s=V3(-(to.z-eye.z),0,to.x-eye.x).normalize(),p=V3(),q=V3();
  let best=null,least=1e9;
  for(const side of[-6,-4,-2,2,4,6])for(const near of[.3,.42])for(const lift of[0,1.4]){
    const b=eye.clone().lerp(to,near).addScaledVector(s,side);
    b.y=Math.max(b.y,H(b.x,b.z)+1.8+lift);
    let bad=lift*.4-near*3;
    for(const k of[.3,.6,.85,1]){
      p.lerpVectors(eye,b,k);
      above(p,1.5);
      q.copy(to).sub(p).setLength(4.5).add(p);
      bad+=SHOTS.inView(p,q,1.3,0)*2
    }
    if(bad<least){least=bad;best=b}
  }
  const m=eye.clone().lerp(best,.5);
  dolly(S,[eye.toArray(),above(m,1.6).toArray(),best.toArray()],[to.toArray(),[to.x,to.y+up,to.z]])
}
add('home','The home reef',{time:.42,sec:14,fov:76,async set(){
  sea(.42);
  const g=GARDENS[1],y=H(g.x,g.z);
  D.p.set(g.x+14,y+4,g.z+9);
  await settle(5,stay(D.p.clone(),V3(g.x,y+1.5,g.z)));
  dolly(this,[[g.x+16,y+5,g.z+9],[g.x+9,y+3,g.z+8],[g.x+4,y+2.6,g.z+8]],[[g.x,y+1.5,g.z],[g.x-3,y+2.2,g.z-3]])
}});
add('sands','The Long Sands',{time:.42,sec:12,fov:76,set:reef('sands',3)});
add('kelp','The Tall Kelp',{time:.42,sec:13,fov:80,set:reef('kelp',1,{up:7,far:15})});
add('meadow','Turtle Meadows',{time:.42,sec:12,fov:76,set:reef('meadow',1)});
add('ember','Ember Ridge',{time:.42,sec:13,fov:74,set:reef('ember',1)});
add('hollow','Hearth Hollow, lava on the doorstep',{time:.42,sec:13,fov:74,async set(){
  sea(.42);
  TRAVEL.go('hollow');
  const f=FLATS.L[0],y=f.y;
  await settle(6);
  dolly(this,[[f.x-32,y+9,f.z-4],[f.x-40,y+7,f.z+3],[f.x-46,y+5.4,f.z+7]],[[f.x-58,y+1,f.z+17],[f.x-56,y+1.5,f.z+24]])
}});
add('deep','The Quiet Deep',{time:.42,sec:13,fov:76,set:reef('deep',1,{far:12})});
add('mesa','Table Reefs',{time:.42,sec:13,fov:78,async set(){
  sea(.42);
  TRAVEL.go('stone');
  await settle(6);
  drift(this,{f:7,s:-3,u:1})
}});
add('painted','The Painted Arch',{time:.42,sec:13,fov:78,pod:1,async set(){
  sea(.42);
  TRAVEL.go('arch');
  // low through the middle of it and out at the other side
  for(const q of LOOT.items)if(q.d.t!='box')q.got=true; // a blueprint floats right in the way
  const b=PLACES.sites.find(b=>b.t=='arch'),p=D.p.clone(),d=V3(b.x-p.x,0,b.z-p.z).normalize(),at=(m,u)=>[b.x+d.x*m,Math.max(b.y+u,H(b.x+d.x*m,b.z+d.z*m)+2),b.z+d.z*m];
  await settle(7,()=>D.p.copy(p));
  dolly(this,[p.toArray(),at(-9,4),at(2,3.2),at(9,4)],[at(12,4),at(40,6)])
}});
add('nightreef','The reef after dark',{time:.93,sec:13,fov:76,async set(){
  sea(.93);
  const g=GARDENS[2],y=H(g.x,g.z);
  D.p.set(g.x-10,y+3,g.z+8);
  await settle(5,stay(D.p.clone(),V3(g.x,y+1.5,g.z)));
  await clearWay(this,V3(g.x-10,y+3,g.z+8),V3(g.x,y+1.5,g.z))
}});

/* ================= 4: landmarks ================= */
batch('Landmarks');
film('atlantis-wakes','Atlantis wakes up','Atlantis wakes up',{sec:13});
film('atlantis','The road into Atlantis','Atlantis',{sec:13});
add('temple','Inside the temple',{time:.45,sec:12,fov:78,async set(){
  sea(.45);
  RUINS.go();
  const[a]=local(ATLANTIS,[[0,30,18]]);
  await settle(3);
  await settle(6,()=>D.p.set(...a));
  dolly(this,local(ATLANTIS,[[0,31,18],[0,27,18.6],[0,20,20]]),local(ATLANTIS,[[0,0,22],[0,0,26]]))
}});
film('galleon','The pirate ship','The Greedy Magpie',{sec:13});
// the wreckage on the sand (js/flotsam.js): past the open chest, and under the mast that leans on the rail
const magpie=(P,L)=>async function(){
  sea(.42);
  MAGPIE.go();
  await settle(8);
  const w=q=>GALLEON.toWorld(...q).toArray();
  dolly(this,P.map(w),L.map(w))
};
add('chest','The open chest by the pirate ship',{time:.42,sec:13,fov:80,set:magpie([[64,-2.6,-5.6],[60.5,-2.6,-4],[52,-1,-2.5]],[[20,16,-2],[14,9,0]])});
add('mast','Under the leaning mast',{time:.42,sec:13,fov:80,set:magpie([[60,7.4,-48],[56,8.4,-43],[50,9,-35]],[[20,16,-14],[16,13,-8]])});
add('treasure','The treasure in the hold',{time:.42,sec:12,fov:78,async set(){
  sea(.42);
  MAGPIE.go();
  await settle(5);
  const w=(...q)=>GALLEON.toWorld(...q).toArray();
  D.p.set(...w(17,8,2));
  await settle(3,()=>D.p.set(...w(15,8,2)));
  // the old grouper lives in here and guards it
  const g=GROUPERS.old;
  g.at=0;
  g.rest=5;
  g.calm=30;
  g.p.copy(GALLEON.toWorld(2,7,1));
  dolly(this,[w(25,9.6,3),w(15,8.4,2),w(8.5,7.7,1)],[w(0,6,0),w(-2,5.4,-1.5)])
}});
add('carrier','The aircraft carrier',{time:.42,sec:13,fov:78,async set(){
  sea(.42);
  FLATTOP.go();
  await settle(8);
  const w=(...q)=>CARRIER.toWorld(...q).toArray(),f=CARRIER.PLAN.fly;
  dolly(this,[w(4,f+16,92),w(1,f+9,66),w(-2,f+5,42)],[w(-2,f+2,20),w(-5,f+2.5,10)])
}});
film('plane','A plane that never took off','A plane on the carrier',{sec:10});
film('harbor','The sunken harbor','The sunken harbor',{sec:12});
add('giant','The fallen giant',{time:.42,sec:13,fov:66,async set(){
  sea(.42);
  PORT.go();
  await settle(8);
  const w=(...q)=>{const[a,b,c]=COLOSSUS.at(...q),[x,z]=HARBOR.toWorld(a,c);return[x,HARBOR.PLAN.y+b,z]};
  dolly(this,[w(1.45,8.1,4.1),w(1,7.75,3.1),w(.5,7.55,2)],[w(0,7.3,.2),w(0,7.5,.2)])
}});
film('gate','The lion gate','The lion gate',{sec:12});
film('gardens','The Hanging Gardens','The Hanging Gardens',{sec:13});
add('bones','The bone yard',{time:.42,sec:13,fov:78,async set(){
  sea(.42);
  TRAVEL.go('bones');
  await settle(7);
  drift(this,{f:23,s:3,u:1})
}});
add('ring','The Listening Ring',{time:.42,sec:13,fov:76,async set(){
  sea(.42);
  TRAVEL.go('ring');
  await settle(7);
  drift(this,{f:10,u:.6})
}});

/* ================= 5: the city ================= */
batch('City and trains');
film('rises','A city in ten seconds','The city goes up',{sec:13});
film('citysunset','Sunset over the city','Sunset over the city',{sec:13});
film('subrace','A sub races the monorail','A sub races the monorail',{sec:12});
film('nighttrain','The last train home','The train at night',{sec:12});
film('towers','Up the towers','Up the towers',{sec:13});
film('twilight','The city at twilight','The city at twilight',{sec:12});
film('window','A whale at the window','Life inside, the whale at the window',{sec:10});
film('tree','Under the great tree','Life inside, the garden dome',{sec:11});
add('pool','A pool at the bottom of the sea',{time:.42,px:1.5,sec:12,fov:74,async set(){
  town(.42);
  await settle(3);
  const m=base.m.find(m=>m.use=='pool'&&m.t=='round'),[x,y,z]=middle(m);
  STILLS.fill(m,0,16);
  const at=V3(x+1.6,y+2.1,z+6.4);
  await settle(4,()=>D.p.copy(at));
  dolly(this,[[x+1.7,y+2.2,z+6.5],[x+1.3,y+2.15,z+6.1],[x+.9,y+2.1,z+5.6]],[[x+1.6,y+.6,z-1],[x+2,y+.6,z-1]])
}});
add('cinema','Movie night, 130 feet down',{time:.42,px:1.5,sec:12,fov:70,async set(){
  town(.42);
  await settle(3);
  const m=base.m.find(m=>m.use=='cinema'),[x,y,z]=middle(m);
  STILLS.fill(m,0,30,['cseats']);
  const at=V3(x+.9,y+2.2,z+3);
  await settle(4,()=>D.p.copy(at));
  U.uT.value+=(REELS.LOOP+5-U.uT.value%REELS.LOOP)%REELS.LOOP;
  dolly(this,[[x+.9,y+2.3,z+1.6],[x+.4,y+2.2,z+2.6],[x-.1,y+2.1,z+3.6]],[[x-.2,y+1.25,z+9]])
}});

/* ================= 6: the office, and what may still change ================= */
batch('Office, boat and first base');
// the office runs by itself up to the moment until() names. The camera is your own eyes
async function office(S,until,part){
  sea(.42);
  const P=HTMLMediaElement.prototype,play=P.play;
  // nobody talks meanwhile, and the words don't wait for a recording
  P.play=function(){this.onerror&&this.onerror();return Promise.reject()};
  try{
    INTRO.begin(()=>{});
    for(let n=0;n<9000&&!(INTRO.folk.nora&&INTRO.legs.real);n++){
      INTRO.step(.0005);
      if(n%4==0)await new Promise(r=>setTimeout(r,8))
    }
    if(part)INTRO.from(part);
    for(let n=0;n<5400&&!until(n);n++){
      INTRO.step(1/30);
      if(n%4==0&&!part)INTRO.use();
      if(n%60==0)await new Promise(r=>setTimeout(r))
    }
  }finally{P.play=play}
  S.look=(x,y,z,k=.08)=>{
    const m=INTRO.me,a=Math.atan2(m.x-x,m.z-z),b=Math.atan2(y-1.62,Math.hypot(m.x-x,m.z-z));
    m.yaw+=angle(a-m.yaw)*k;
    m.pit+=(b-m.pit)*k
  }
}
const runs=()=>INTRO.step(1/FPS);
add('keyboard','Goodbye, computer',{hands:true,own:1,sec:8,async set(){
  await office(this,()=>INTRO.did.screen===0);
  const k=INTRO.parts.screen.position.clone();
  this.eye=()=>{this.look(k.x,.98,k.z,1)};
  for(let n=0;n<30;n++){this.eye();INTRO.step(1/30)}
},each(t){
  this.eye();
  const n=Math.floor((t-.4)/1.9);
  if(n>=0&&n<3&&n!=this.hit){this.hit=n;INTRO.use()}
},after:runs});
add('drive','Leaving it all behind',{hands:true,own:1,sec:14,async set(){
  await office(this,n=>n>150,'drive')
},after:runs});
film('storm','A very small boat in a storm','The storm',{sec:6});
add('boat','Home is a small boat',{time:'sunset',sec:12,fov:62,async set(){
  load({v:1,story:1,boat:1,time:SUNSET,best:0,b:[],l:[],told:1,told3:1,hello:1,kit:1});
  SHOTS.swim();
  const b=SHIP.b,S=SURFACE.SEA;
  dolly(this,[[b.x+17,S+3.2,b.z+18],[b.x+15,S+3.6,b.z+11],[b.x+14,S+4,b.z+3]],[[b.x,S+2,b.z]]);
  await settle(5)
}});

/* ================= 7: more landmarks ================= */
// the best spots from checking every landmark for mistakes. Each one is a slow glide between a few points
batch('Landmarks, up close');
// the caves under the Lantern Cave, in their own metres (js/deepcave.js). Never the lake, its waterfall and camp, or Noodle
const deep=(id,name,fov,P,L)=>add(id,name,{time:.42,sec:13,fov,dark:1,async set(){
  sea(.42);
  UNDER.go('wood');
  await settle(5);
  const w=q=>UNDER.world(...q).toArray();
  await settle(6,()=>D.p.set(...w(P[0])));
  dolly(this,P.map(w),L.map(w))
}});
deep('lanternwood','The forest of lanterns',74,[[30,-28,0],[39,-31.4,1.4]],[[57,-32.5,3.5],[58,-31.5,8]]);
deep('vault','Into the crystal vault',74,[[101,-43,20],[110,-48,26],[119,-53,32]],[[130,-54,38],[140,-56,46]]);
deep('goldtunnel','The golden tunnel',74,[[55,-40,-27],[57,-43.2,-35.4]],[[60,-48,-48],[60,-48,-48]]);
// the aircraft carrier and the submarine beside her, each in its own metres (js/carrier.js)
const flat=(id,name,fov,P,L,sub)=>add(id,name,{time:.42,sec:13,fov,async set(){
  sea(.42);
  FLATTOP.go();
  await settle(5);
  const w=q=>CARRIER[sub?'fromSub':'toWorld'](...q).toArray();
  await settle(6,()=>D.p.set(...w(P[0])));
  dolly(this,P.map(w),L.map(w))
}});
flat('gunwalk','Up the side of the carrier',76,[[-14.6,20.2,55],[-14.6,20.3,51.5]],[[-15,22,34],[-15,24,30]]);
flat('bridge','The bridge of the carrier',76,[[-16.4,28.6,5.9],[-16.1,28.5,8]],[[-15,28,14],[-15,28,14]]);
flat('icecream','The ice cream machine',70,[[2.75,8.3,32.9],[3,8.2,33.7]],[[4.4,7.6,36],[4.4,7.6,36]]);
flat('subswim','Into the lost submarine',80,[[0,.6,-14],[0,.35,-7],[0,.3,1]],[[0,-.6,0],[0,-.2,12]],1);
// the Greedy Magpie, in the ship's own metres (magpie, above)
const ship=(id,name,P,L)=>add(id,name,{time:.42,sec:13,fov:80,set:magpie(P,L)});
ship('stern','Up the stern of the pirate ship',[[0,3,-60],[0,9,-62],[0,18,-64]],[[0,20,-40],[0,19,-42]]);
ship('desk','The desk of the captain',[[0,17.6,-29],[0,17.5,-35]],[[0,17.8,-40],[0,17.4,-40]]);
ship('wheel','The wheel of the pirate ship',[[0,29,-49],[0,29.3,-44.6]],[[0,30.5,-20],[0,32,-20]]);
ship('roger','Under the Jolly Roger',[[7,63,-17],[7,60,-17]],[[0,30,6],[0,32,6]]);
ship('magpie','The golden magpie on the bow',[[5,20,71],[0,21,74],[-7,22,71]],[[0,25,45],[0,25,45]]);
// the small landmarks, in the map's own metres: [x, height, z]. go: the name TRAVEL knows, or a way there
const spot=(id,name,fov,go,P,L,first)=>add(id,name,{time:.42,sec:13,fov,async set(){
  sea(.42);
  if(go.call)go();
  else TRAVEL.go(go);
  for(const q of LOOT.items)if(q.d.t!='box')q.got=true; // no blueprint in the way
  await settle(4);
  if(first)first();
  await settle(6,()=>D.p.set(...P[0]));
  dolly(this,P,L)
}});
spot('outpost','Inside Outpost 7',76,'outpost',[[-55.3,5.3,-57.9],[-53.5,5.4,-56.1]],[[-48,5.6,-50.6],[-48,6,-50.6]]);
spot('ringgate','Between the pillars of the Listening Ring',72,'ring',[[962.3,-47.7,226.5],[966.2,-47.4,224.3]],[[976,-45,218.6],[976,-45,218.6]]);
// they need a few seconds to come out of their bones
spot('ghosts','The ghosts of the bone yard',80,'bones',[[-108,7,-474],[-108,8.5,-484]],[[-112,15,-545],[-112,25,-545]],()=>BONES.rise());
spot('jawgate','Through the jawbone',74,'bones',[[-101,3.6,-440],[-101,3.8,-446],[-101,4.1,-452]],[[-101,8,-466],[-101,8,-490]]);
spot('cavemouth','Into the Lantern Cave',74,'cave',[[-691.3,-5.8,489.8],[-688.4,-5.3,490.8]],[[-676,-2.6,495],[-676,-2.6,495]]);
const port=()=>PORT.go();
spot('lighthouse','Up the sunken lighthouse',78,port,[[-624,-1,-254.6],[-624.6,8,-254.4]],[[-604.2,26,-262.3],[-604.2,32,-262.3]]);
spot('lamp','The lamp of the lighthouse',78,port,[[-606.4,29,-262.1],[-606.4,34,-262.1]],[[-606.9,41,-262.2],[-606.9,41.4,-262.2]]);
spot('warship','The ship with painted eyes',74,port,[[-667,-10.6,-260.7],[-662,-10.8,-264.1]],[[-648.7,-7.5,-273.1],[-648.7,-7.5,-273.1]]);
spot('trader','The sunken trader',76,port,[[-697,-10.2,-227.5],[-701.5,-9.6,-223.5]],[[-714.2,-8,-237],[-714.2,-7,-237]]);
spot('goldmap','The map in the harbor hall',74,port,[[-762.5,3.6,-272.4],[-774,4.2,-276.6]],[[-792.2,6.3,-283.1],[-792.2,6.3,-283.1]]);
// more of the Hanging Gardens, in the garden's own metres (js/babylon.js): [a, height, b]
const eden=(P,L)=>async function(){
  sea(.42);
  EDEN.go();
  await settle(9);
  const w=([a,y,b])=>{
    const[x,z]=BABYLON.toWorld(a,b);
    return[x,y+BABYLON.PLAN.y,z]
  };
  dolly(this,P.map(w),L.map(w))
};
add('edengate','Through the blue gate',{time:.42,sec:13,fov:72,set:eden([[0,-23,212],[0,-23,190],[0,-22.5,158]],[[0,-6,100],[0,-4,96]])});
add('edenhall','The great hall in the mountain',{time:.42,sec:13,fov:72,set:eden([[0,4,60],[0,5,48],[0,6,36]],[[0,12,20],[0,14,-5]])});
add('edencrown','Up the light shaft into the crown tree',{time:.42,sec:13,fov:72,set:eden([[0,14,-5],[0,23,-5],[0,33,-5]],[[.2,42,-5.2],[.2,46,-5.2]])});
add('edenside','The gardens from the side',{time:.42,sec:13,fov:72,set:eden([[95,-8,120],[80,-10,111],[60,-13,100]],[[10,8,0],[20,10,10]])});
// Atlantis, in the city's own metres: [x, z, height]
const lost=(P,L)=>async function(){
  sea(.42);
  RUINS.go();
  await settle(4);
  const at=local(ATLANTIS,P);
  await settle(6,()=>D.p.set(...at[0]));
  dolly(this,at,local(ATLANTIS,L))
};
const ruin=(id,name,fov,P,L)=>add(id,name,{time:.42,sec:13,fov,dark:1,set:lost(P,L)});
ruin('library','The sky machine in the library',78,[[138.4,-72,15.8],[142.9,-74.3,16.2]],[[155,-80.6,29],[154.4,-80.3,31.6]]);
ruin('planets','The planets go by',72,[[143.3,-63.8,31],[141.3,-64.4,31.1]],[[154.9,-84.9,29.3],[155.7,-84.4,29.6]]);
ruin('throne','The throne room',72,[[-131.4,-68.3,15.8],[-150,-78,16.2]],[[-158.9,-82.6,19.6],[-160.6,-83.5,20.1]]);
ruin('palace','The palace',72,[[-75.5,-39.2,16],[-107.4,-55.8,15.8]],[[-132.3,-68.8,27.6],[-132.3,-68.8,26.6]]);
ruin('undertemple','The hall under the temple',74,[[19,0,10.8],[9,3,11.2]],[[0,0,12.5],[-3,0,13]]);
ruin('brokengate','The broken gate',74,[[0,146,3],[0,126,4]],[[0,100,16],[0,40,22]]);
ruin('stars','The room of stars',72,[[159.6,-59.5,23],[162.9,-57.6,22.8]],[[165.7,-47.8,24.4],[163.9,-49.2,25]]);
ruin('seagod','The giant in Atlantis',70,[[26,-26,22],[16,-22,34]],[[0,-50,46],[0,-49,62]]);
film('firstdome','The first dome','The first dome',{sec:8,fov:90});
film('mine','The first mine','The mine',{sec:9});

/* ================= 8: the squid, for YouTube ================= */
batch('The squid');
film('squid','The squid in the sand','The squid in the sand',{fov:66}); // squidshot.js, where the same shot is filmed wide

/* ---- filming ---- */
const KEY='reefstead-clips'; // which batches this computer has filmed
let done={};
try{done=JSON.parse(localStorage.getItem(KEY))||{}}catch(e){}
const mark=b=>{
  done[b.no]=1;
  try{localStorage.setItem(KEY,JSON.stringify(done))}catch(e){}
};
/* films these. to: other ways out, for tests: wide, tall, and take(S,frame) instead of a file */
async function take(L,name='clips',to={}){
  if(busy||SHOTS.on||!L.length)return;
  if(!FILM.on)FILM.go();
  if(!FILM.on)return;
  busy=true;
  show(false);
  const good=[];
  let failed=[],broken=[],q=null,marks=[],files=0;
  // a file is saved as soon as it is full, so nothing is lost if something goes wrong later
  const close=async last=>{
    const c=q,m=marks;
    q=null;
    marks=[];
    if(!c)return;
    if(!m.length){c.enc.close();return}
    m.at(-1)[2]=c.n;
    const b=await c.done(m);
    SHOTS.save(b,`${GAMENAME} - ${name}${files++||!last?' part '+files:''}.mkv`)
  };
  const cam9={
    wide:to.wide||W,
    tall:to.tall||H9,
    failed(S,e){
      console.error('clip '+S.id+': '+(e.stack||e));
      broken.push(S);
      // half a clip is no use: back to the end of the one before it, with a new recorder
      if(marks.length&&marks.at(-1)[0]==S.id){
        marks.pop();
        good.pop()
      }
      if(q&&q.back)q.back()
    },
    keep:()=>q&&q.keep(),
    async take(first,S,n){
      if(to.take)return to.take(S,n);
      let pic;
      if(first){
        // the drawing is gone from the screen's canvas as soon as anything is waited for, and the first picture would be black
        pic=document.createElement('canvas');
        pic.width=gl.domElement.width;
        pic.height=gl.domElement.height;
        pic.getContext('2d').drawImage(gl.domElement,0,0);
        if(q&&q.size+S.sec*RATE/8>MOST)await close(false);
        if(!q&&!(q=await SHOTS.camera(RATE,W,H9)))throw Error('This computer has no way to make the video file.');
        if(marks.length)marks.at(-1)[2]=q.n;
        marks.push([S.id,q.n,0]);
        good.push(S.id)
      }
      await q.take(first,pic)
    }
  };
  try{
    await SHOTS.film(L,false,cam9);
    // whatever broke gets one more try, unless you stopped it
    if(broken.length&&!cam9.bad&&good.length+broken.length==L.length){
      const again=broken;
      broken=[];
      if(!FILM.on)FILM.go();
      await SHOTS.film(again,false,cam9)
    }
    failed=broken.map(S=>S.name);
    if(cam9.bad)failed.push('the rest');
    await close(true)
  }catch(e){
    console.error(e);
    failed.push('the file')
  }finally{
    if(INTRO.on)INTRO.due=false;
    busy=false
  }
  return{done:good,failed}
}
async function run(B){
  const all=B.length>1;
  let said='';
  for(const b of B){
    const r=await take(b.L,`clips ${b.no} ${b.name}`);
    if(!r)return;
    const whole=r.done.length+r.failed.length>=b.L.length;
    if(whole&&r.done.length)mark(b);
    said=r.failed.length?`Not filmed: ${r.failed.join(', ')}. The others are saved.`:whole?`Batch ${b.no} is saved in your downloads.`:'Stopped. What was filmed is saved.';
    if(!whole||!all)break
  }
  if(!FILM.on)FILM.go();
  line=said;
  show(true)
}

/* ---- the panel ---- */
let line='';
const el=document.createElement('div');
el.id='clips';
el.hidden=true;
document.body.append(el);
const next=()=>BATCHES.find(b=>!done[b.no])||BATCHES[0];
const mins=b=>b.L.reduce((a,S)=>a+S.sec,0);
function show(on){
  open=on&&!busy;
  el.hidden=!open;
  if(!open)return;
  unlock();
  const n=next();
  el.innerHTML=`<div class="metal"><div class="plate"><h2>Clips for your phone</h2></div><p>${line||'Pick a batch and leave the game open. It films every clip by itself and saves the file. Your own game is put aside and comes back.'}</p>
<div>${BATCHES.map(b=>`<button data-n="${b.no}"${b==n?' class="go"':''}><b>${b.no}</b><span>${b.name}<small>${b.L.length} clip${b.L.length>1?'s':''}, ${mins(b)} seconds of film${done[b.no]?', filmed':''}</small></span></button>`).join('')}</div>
<p>R or Enter films batch ${n.no}. Press a number for another one, 9 for all of them. Escape goes back.</p><button data-n="x">Close</button></div>`
}
function choose(n){
  if(n=='x'){line='';show(false);return lock()}
  const b=BATCHES.find(b=>b.no==n);
  if(n==9)run(BATCHES);
  else if(b)run([b])
}
el.addEventListener('click',e=>{const b=e.target.closest('[data-n]');if(b)choose(b.dataset.n)});
// keys, from the film camera (film.js). True if it was one of ours
function keys(e){
  if(open){
    const m=/^(?:Digit|Numpad)(\d)$/.exec(e.code);
    if(m)choose(+m[1]);
    else if(['KeyR','Enter','NumpadEnter'].includes(e.code))choose(next().no);
    else if(e.code=='Escape'||e.code=='F8')show(false);
    return true
  }
  if(e.code!='KeyR')return false;
  line='';
  show(true);
  return true
}
return{BATCHES,LIST,take,run,keys,show,gardens,get open(){return open},get busy(){return busy}}
})();
