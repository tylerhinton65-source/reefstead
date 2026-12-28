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
const {flight,aimed,local,town,plain:sea,settle,person,middle,floorOf,hold}=SHOTS;
const V3=(...a)=>new T.Vector3(...a);
const BATCHES=[],LIST=[];
let busy=false,open=false;
const batch=name=>BATCHES.push({name,no:BATCHES.length+1,L:[]});

function add(id,name,o){
  const b=BATCHES.at(-1),S={
    sec:12,loose:1,...o,id,name,no:0,
    async set(){
      if(INTRO.on)INTRO.due=false;
      await o.set.call(this)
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
  const S=Object.assign(Object.create(F),{id,name,sec:F.sec},o);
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
  const L=OASES.finds?gardens(region):[],g=L[n%L.length];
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
function gardens(region){
  if(known[region])return known[region];
  const R=WILDS.R.find(r=>r.id==region),l=Math.hypot(...R.dir),L=[];
  // walk out into the region and note every garden on the way
  for(let m=170;m<900&&L.length<14;m+=9)for(let s=-140;s<=140;s+=14){
    const x=(R.dir[0]*m-R.dir[1]*s)/l,z=(R.dir[1]*m+R.dir[0]*s)/l;
    if(WILDS.regionAt(x,z)?.id!=region)continue;
    const g=OASES.at(x,z);
    if(g&&!L.some(q=>Math.hypot(q.x-g.x,q.z-g.z)<20))L.push(g)
  }
  return known[region]=L
}
// open water over level ground, far from everything: [x, z]
const OPEN=[-520,300];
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
  follow(this,()=>({p:WHALE.p}),{r:[17,11],a:[.35,1.25],u:[-1.5,.5],lead:2});
  for(let i=0;i<3;i++)await settle(.5,this.here)
}});
add('whale-below','Under a whale and her calf',{whale:1,time:.42,sec:13,fov:80,async set(){
  await openWater(12);
  WHALE.come(60,16);
  await settle(5);
  follow(this,()=>({p:WHALE.p}),{r:[9,12],a:[.2,2.6],u:[-9,-10],lead:1});
  for(let i=0;i<3;i++)await settle(.5,this.here)
}});
film('dolphin','A dolphin shows off','Wildlife at the Painted Arch',{sec:9});
add('sealion','A sea lion says hello',{time:.42,sec:13,fov:66,async set(){
  sea(.42);
  const p=await garden('meadow',1,9,2.6);
  drift(this,{f:.6})
},each(t){
  if(t>.3&&!this.n){this.n=1;SEALIFE.hello()}
}});
add('grouper','The grumpiest fish in the sea',{time:.42,sec:12,fov:56,async set(){
  sea(.42);
  await garden('mesa',0,8,1.5);
  const g=GROUPERS.near(4.4),p=D.p.clone();
  g.yaw=Math.atan2(p.x-g.p.x,p.z-g.p.z)+1.3;
  g.calm=6;
  watch(this,()=>g.p,p,{move:.5});
  await settle(1,stay(p,g.p))
}});
add('octopus','Find the octopus',{time:.42,sec:13,fov:58,async set(){
  sea(.42);
  await garden('sands',1,9,1.7);
  const o=SHY.octo;
  o.near(5.5);
  const from=D.p.clone(),to=o.p.clone(),near=from.clone().lerp(to,.56);
  near.y=to.y+1.1;
  await settle(1,stay(from,to));
  const go=flight([from.toArray(),from.clone().lerp(near,.5).toArray(),near.toArray()],[to.toArray()],8.5,.8),look=to.clone();
  this.pose=t=>{
    const c=go(Math.min(t,8.5)).p.clone();
    look.lerp(t>7?o.p:to,.06);
    return aimed(c,look)
  }
}});
add('lionfish','A lionfish spreads its fans',{time:.42,sec:12,fov:50,async set(){
  sea(.42);
  await garden('mesa',2,6,1.4);
  SHY.lion.near(2.7);
  const p=D.p.clone();
  await settle(2,stay(p,SHY.lion.p));
  watch(this,()=>SHY.lion.p,p,{move:.9})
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
add('seahorse','Seahorses in the grass',{time:.42,sec:12,fov:42,set:local1('meadow',0,2.4)});
add('seadragon','That is not a plant',{time:.42,sec:12,fov:50,set:local1('kelp',0,2.6)});
add('angler','A little light in the dark',{time:.42,sec:12,fov:50,set:local1('deep',0,5.5,{one:0})});
add('manta','A manta ray turns a somersault',{time:.42,sec:14,fov:70,async set(){
  sea(.42);
  await settle(4);
  const m=this.m=rays[1];
  follow(this,()=>({p:m.position,yaw:m.rotation.y}),{r:[10,8],a:[.5,1.5],u:[-4,-1.5]});
  for(let i=0;i<4;i++)await settle(.5,this.here);
  m.userData.flip=0;
  m.rotation.x=0
},each(t){
  const q=this.m.userData;
  if(t>2.6&&!this.n&&!q.flip){this.n=1;q.flip=.001;q.off=V3()}
}});

/* ================= 2: more animals ================= */
batch('Animals, part two');
add('turtle','A turtle in no hurry',{time:.42,sec:13,fov:56,async set(){
  sea(.42);
  await settle(4);
  const m=turtles[0];
  follow(this,()=>({p:m.position,yaw:m.rotation.y}),{r:[4.6,3.4],a:[.3,1.5],u:[.4,-.5]});
  for(let i=0;i<4;i++)await settle(.5,this.here)
}});
add('hammerhead','A hammerhead comes over',{time:.42,sec:13,fov:62,async set(){
  const p=await openWater(9),q=SWIMMERS.hammers.L[0];
  send(q,V3(p.x,p.y,p.z+12),0);
  follow(this,()=>q,{r:[8,6],a:[.1,1.5],u:[-.6,.3]});
  await settle(1.5,this.here)
},each(){SWIMMERS.hammers.L[0].wait=99}});
add('reefsharks','Reef sharks, all friendly',{time:.42,sec:12,fov:60,async set(){
  sea(.42);
  const{eye,to}=await garden('mesa',1,8,2.2),L=SWIMMERS.tips.L,y=D.yaw;
  L.forEach((q,i)=>send(q,V3(to.x-Math.cos(y)*(9+i*3.4),eye.y+.4+i*.5,to.z+Math.sin(y)*(9+i*3.4)).addScaledVector(V3(-Math.sin(y),0,-Math.cos(y)),i%2*2.4-2.5),y+PI/2));
  watch(this,()=>L[1].p,eye,{move:1,quick:.04})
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
  const p=await openWater(12),q=SEALIFE.run(1);
  await settle(9,()=>D.p.copy(p));
  watch(this,()=>q.p,p,{quick:.07})
}});
add('angelfish','Emperor angelfish by the lava rock',{time:.42,sec:12,fov:42,set:local1('ember',0,2.6)});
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
  dolly(this,[[c.x+4.5,c.y-1.6,c.z+2],[c.x+3.6,c.y-1.2,c.z-1.5],[c.x+1.4,c.y-1,c.z-3.8]],[[c.x,c.y+.2,c.z],[c.x-.6,c.y+.6,c.z+.6]])
}});
add('oldgrouper','The old one in the shipwreck',{time:.42,sec:13,fov:64,async set(){
  sea(.42);
  MAGPIE.go();
  await settle(6);
  const g=GROUPERS.old;
  g.at=3;
  g.p.copy(GALLEON.toWorld(17,7.4,2));
  const from=GALLEON.toWorld(29,8.2,11);
  await settle(1,stay(from,g.p));
  g.calm=20;
  watch(this,()=>g.p,from,{move:1.5})
}});

/* ================= 3: reefs ================= */
batch('Reefs and places');
const reef=(region,n,o={})=>async function(){
  sea(o.time||.42);
  const{eye,to}=await garden(region,n,o.far||13,o.high||2);
  const s=V3(-(to.z-eye.z),0,to.x-eye.x).normalize(),a=eye.clone(),b=eye.clone().lerp(to,.55).addScaledVector(s,o.side??3);
  above(b,1.7);
  dolly(this,[a.toArray(),a.clone().lerp(b,.5).setY((a.y+b.y)/2+.3).toArray(),b.toArray()],[to.toArray(),[to.x,to.y+(o.up??1),to.z]])
};
add('home','The home reef',{time:.42,sec:14,fov:76,async set(){
  sea(.42);
  const g=GARDENS[1],y=H(g.x,g.z);
  D.p.set(g.x+14,y+4,g.z+9);
  await settle(5,stay(D.p.clone(),V3(g.x,y+1.5,g.z)));
  dolly(this,[[g.x+16,y+5,g.z+9],[g.x+9,y+3,g.z+8],[g.x+4,y+2.6,g.z+8]],[[g.x,y+1.5,g.z],[g.x-3,y+2.2,g.z-3]])
}});
add('sands','The Long Sands',{time:.42,sec:12,fov:76,set:reef('sands',3)});
add('kelp','The Tall Kelp',{time:.42,sec:13,fov:80,set:reef('kelp',1,{up:7,far:15})});
add('meadow','Turtle Meadows',{time:.42,sec:12,fov:76,set:reef('meadow',3)});
add('ember','Ember Ridge',{time:.42,sec:13,fov:74,async set(){
  sea(.42);
  TRAVEL.go('lava');
  await settle(6);
  drift(this,{f:6,s:2.5,u:.4})
}});
add('hollow','Hearth Hollow, lava on the doorstep',{time:.42,sec:13,fov:74,async set(){
  sea(.42);
  TRAVEL.go('hollow');
  const f=FLATS.L[0],y=f.y;
  await settle(6);
  dolly(this,[[f.x-28,y+7,f.z-10],[f.x-36,y+5,f.z],[f.x-41,y+3.6,f.z+6]],[[f.x-58,y+1,f.z+17],[f.x-56,y+1.5,f.z+24]])
}});
add('deep','The Quiet Deep',{time:.42,sec:13,fov:76,set:reef('deep',1,{far:12})});
add('mesa','Table Reefs',{time:.42,sec:13,fov:78,async set(){
  sea(.42);
  TRAVEL.go('stone');
  await settle(6);
  drift(this,{f:7,s:-3,u:1})
}});
add('painted','The Painted Arch',{time:.42,sec:13,fov:78,async set(){
  sea(.42);
  TRAVEL.go('arch');
  await settle(7);
  drift(this,{f:22,u:1})
}});
add('nightreef','The reef after dark',{time:.93,sec:13,fov:76,async set(){
  sea(.93);
  const g=GARDENS[2],y=H(g.x,g.z);
  D.p.set(g.x-10,y+3,g.z+8);
  await settle(5,stay(D.p.clone(),V3(g.x,y+1.5,g.z)));
  dolly(this,[[g.x-12,y+4,g.z+9],[g.x-8,y+2.6,g.z+7],[g.x-3,y+2.2,g.z+7]],[[g.x,y+1.4,g.z],[g.x+2,y+1.6,g.z-2]])
}});

/* ================= 4: landmarks ================= */
batch('Landmarks');
film('atlantis-wakes','Atlantis wakes up','Atlantis wakes up',{sec:10});
film('atlantis','The road into Atlantis','Atlantis',{sec:13});
add('temple','Inside the temple',{time:.45,sec:12,fov:78,async set(){
  sea(.45);
  RUINS.go();
  const[a]=local(ATLANTIS,[[0,46,20]]);
  await settle(3);
  await settle(6,()=>D.p.set(...a));
  dolly(this,local(ATLANTIS,[[0,46,15],[0,34,17],[0,22,20]]),local(ATLANTIS,[[0,0,22],[0,0,26]]))
}});
film('galleon','The pirate ship','The Greedy Magpie',{sec:13});
add('treasure','The treasure in the hold',{time:.42,sec:12,fov:78,async set(){
  sea(.42);
  MAGPIE.go();
  await settle(5);
  const w=(...q)=>GALLEON.toWorld(...q).toArray();
  D.p.set(...w(17,8,2));
  await settle(3,()=>D.p.set(...w(15,8,2)));
  dolly(this,[w(25,9.6,3),w(15,8.4,2),w(6.5,7.4,1)],[w(0,6,0),w(-2,5.4,-1.5)])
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
add('giant','The fallen giant',{time:.42,sec:11,fov:66,async set(){
  sea(.42);
  PORT.go();
  await settle(8);
  const w=(...q)=>{const[a,b,c]=COLOSSUS.at(...q),[x,z]=HARBOR.toWorld(a,c);return[x,HARBOR.PLAN.y+b,z]};
  dolly(this,[w(1.8,8.2,5.4),w(1.1,7.8,3.4),w(.5,7.55,2)],[w(0,7.3,.2),w(0,7.5,.2)])
}});
film('gate','The lion gate','The lion gate',{sec:12});
film('gardens','The Hanging Gardens','The Hanging Gardens',{sec:12});
add('bones','The bone yard',{time:.42,sec:13,fov:78,async set(){
  sea(.42);
  TRAVEL.go('titan');
  await settle(7);
  drift(this,{f:14,s:3,u:1.5})
}});
add('ring','The Listening Ring',{time:.42,sec:13,fov:76,async set(){
  sea(.42);
  TRAVEL.go('ring');
  await settle(7);
  drift(this,{f:10,u:.6})
}});

/* ================= 5: the city ================= */
batch('City and trains');
film('rises','A city in ten seconds','The city goes up',{sec:11});
film('citysunset','Sunset over the city','Sunset over the city',{sec:11});
film('subrace','A sub races the monorail','A sub races the monorail',{sec:12});
film('nighttrain','The last train home','The train at night',{sec:12});
film('towers','Up the towers','Up the towers',{sec:9});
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
  dolly(this,[[x+2.6,y+2.3,z+6.6],[x+1.2,y+2.2,z+6.6],[x-.8,y+2,z+6.2]],[[x+.9,y+.7,z-1],[x+.2,y+.7,z-1]])
}});
add('cinema','Movie night, 40 meters down',{time:.42,px:1.5,sec:12,fov:70,async set(){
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
    for(let n=0;n<9000&&!(INTRO.folk.nora&&INTRO.hands.real);n++){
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
add('keyboard','Goodbye, keyboard',{hands:true,own:1,sec:8,async set(){
  await office(this,()=>INTRO.did.keys===0);
  this.eye=()=>{const k=INTRO.parts.keyL.position;this.look(k.x,.75,k.z,1);INTRO.me.pit=-.5};
  for(let n=0;n<30;n++){this.eye();INTRO.step(1/30)}
},each(t){
  this.eye();
  const n=Math.floor((t-.4)/1.9);
  if(n>=0&&n<3&&n!=this.hit){this.hit=n;INTRO.use()}
},after:runs});
add('drive','Leaving it all behind',{hands:true,own:1,sec:14,async set(){
  await office(this,n=>n>150,'drive')
},after:runs});
film('storm','A very small boat in a storm','The storm',{sec:9});
add('boat','Home is a small boat',{time:'sunset',sec:12,fov:62,async set(){
  load({v:1,story:1,boat:1,time:SUNSET,best:0,b:[],l:[],told:1,told3:1,hello:1,kit:1});
  SHOTS.swim();
  const b=SHIP.b,S=SURFACE.SEA;
  dolly(this,[[b.x+17,S+3.2,b.z+18],[b.x+15,S+3.6,b.z+11],[b.x+14,S+4,b.z+3]],[[b.x,S+2,b.z]]);
  await settle(5)
}});
film('firstdome','The first dome','The first dome',{sec:8});
film('mine','The first mine','The mine',{sec:9});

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
  const failed=[],good=[];
  let q=null,marks=[],files=0;
  // a file is saved as soon as it is full, so nothing is lost if something goes wrong later
  const close=async last=>{
    const c=q,m=marks;
    q=null;
    marks=[];
    if(!c)return;
    if(!m.length){c.enc.close();return}
    m.at(-1)[2]=c.n;
    const b=await c.done(m);
    SHOTS.save(b,`Gone to Atlantis - ${name}${files++||!last?' part '+files:''}.mkv`)
  };
  const cam9={
    wide:to.wide||W,
    tall:to.tall||H9,
    failed(S,e){
      console.error('clip '+S.id+': '+(e.stack||e));
      failed.push(S.name)
    },
    async take(first,S,n){
      if(to.take)return to.take(S,n);
      if(first){
        if(q&&q.size+S.sec*RATE/8>MOST)await close(false);
        if(!q&&!(q=await SHOTS.camera(RATE,W,H9)))throw Error('This computer has no way to make the video file.');
        if(marks.length)marks.at(-1)[2]=q.n;
        marks.push([S.id,q.n,0]);
        good.push(S.id)
      }
      await q.take(first)
    }
  };
  try{
    await SHOTS.film(L,false,cam9);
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
<div>${BATCHES.map(b=>`<button data-n="${b.no}"${b==n?' class="go"':''}><b>${b.no}</b><span>${b.name}<small>${b.L.length} clips, ${mins(b)} seconds of film${done[b.no]?', filmed':''}</small></span></button>`).join('')}</div>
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
