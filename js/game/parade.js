/* ---------- The big animals pass through a still picture ----------
   Tyler, Dec 29 2026: "Can you make it so i can film a still shot and the sworddfish and all are in there?" Most animals swim round
   whoever looks at them, so a camera that stands still misses them. While the aquarium holds still (aquarium.js), one after the other
   crosses the picture: OFTEN says who, the swordfish most often, with a rest in between so it stays calm. Each gets a way of its own
   through the open water, found by looking which one has no stone in front of it, and afterwards it does what it always does.
   All the while small bright fish stroll about right in front of the camera, a colorful school passes close by, and now and then a crab or
   a lobster walks along the bottom (Tyler, Dec 29 2026: "plenty of colorful fish make it into the foreground"). Sea lions only come when
   it is their turn, and nobody swims faster than CALM.
   PARADE.left: seconds until a film ends, so nobody big is halfway across when it goes back to its beginning.
   PARADE.start() and stop(), step(dt) before every frame, send(name) one now. PARADE.now: who is on the way, PARADE.log: who came when.
   An animal on such a way has a `cue` (swimmers.js asks it where to go and how fast; main.js for the turtles and mantas). */
const PARADE=(()=>{
// how often each comes in one round. Every round has another order, so an hour of film never repeats itself
// The favorites take turns with all the others, each of those once a round (Tyler: "make sure theyre all getting some attention")
const OFTEN={sword:5,dolphin:3,whale:2,manta:1,sail:1,turtle:1};
const OTHERS=['hammer','sun','orcas','mahi','tuna','tip','lion','grouper','manatee','stingray','octopus','otter','moray'];
const SHARED=['turtle','manta','dolphin','octopus']; // when one of these can't be sent, they are all in the picture already
const FIRST=['sword','dolphin','grouper','whale','stingray','sword','manatee','turtle']; // a film starts with the favorites
const CALM=3.6; // metres a second
const COLORS=[0,5,1,2,4,9,7,6,8,3,10]; // the schools that pass close by, the brightest first
const SMALL=['tang','trigger','emperor','idol','parrot','tusk','gramma','puffer','lionfish','mandarin'],TOURS=4; // who strolls in front, and how many groups at once; no seahorses or leafy sea dragons (Tyler: "humongous green sea horses")
// near and far: how many metres in front of the camera it crosses. pace: outside the picture, and in the middle of it. long: half its length
const HOW={
  sword:{near:7,far:11,pace:[6,2.3],long:2.6,times:2},
  sail:{near:7,far:11,pace:[6,2.3],long:2.4,times:2},
  sun:{near:7,far:11,pace:[2.2,1.3],long:1.6},
  hammer:{near:7.5,far:13,pace:[3.4,2],long:2.2},
  tip:{near:6.5,far:11,pace:[3.4,2],long:1.4},
  mahi:{near:8,far:12,pace:[5,2.8],long:5},
  tuna:{near:11,far:17,pace:[5,3.8],long:9},
  orcas:{near:15,far:20,pace:[5,3.4],long:9},
  dolphin:{near:7.5,far:12,pace:[5,2.8],long:1.5},
  manta:{near:9,far:15,pace:[3,1.5],long:3},
  turtle:{near:5.5,far:9,pace:[1.8,.8],long:1.2},
  lion:{near:7,far:10,pace:[4,2.6],long:1.2},
  whale:{near:19,far:27,pace:[3,3],long:9,deep:3.5,high:[-.1,.45]},
  // the little ones: loose groups, and whole schools
  grouper:{near:5,far:7.5,pace:[1.2,.75],long:1.6,high:[-.5,.1],low:1.1},
  manatee:{near:6.5,far:9.5,pace:[2,1.2],long:2,high:[-.45,.2]},
  otter:{near:4.5,far:7,pace:[2.6,1.7],long:1,times:2},
  small:{near:3,far:4.3,pace:[.34,.2],long:1.6,high:[-.62,.3],low:.7},
  school:{near:6.2,far:9,pace:[1.7,1.05],long:2,deep:2.5,high:[-.45,.2],low:1.2}
};
const api={on:false,left:1e9,now:null,log:[],start,stop,step,send,walk,FIRST,CALM,GUESTS:[...Object.keys(OFTEN),...OTHERS]};
const c=new T.Vector3,F=new T.Vector3,A=new T.Vector3,U=new T.Vector3,p=new T.Vector3,z=new T.Vector3,ndc=new T.Vector3;
const late=new Set; // who gets a second chance only once a round
let next=[],kinds=[],jar=null,rest=0,clock=0,time=0,wx=1,wy=1,tours=[],soon=0,flock=null,nextFlock=0,color=0,feet=null,nextFeet=0,feetTurn=0,odd=0;
function look(){
  c.copy(cam.position);
  cam.getWorldDirection(F);
  A.set(-F.z,0,F.x).normalize();
  U.crossVectors(A,F);
  wy=Math.tan(cam.fov*PI/360);
  wx=wy*cam.aspect
}
const inPicture=(q,m=2)=>{
  p.copy(q).sub(cam.position);
  const d=p.dot(F);
  return d>-m&&Math.abs(p.dot(A))<Math.max(0,d)*wx+m*1.4&&Math.abs(p.dot(U))<Math.max(0,d)*wy+m*1.4
};
const stone=v=>solidAt(v.x,v.y,v.z)||v.y<H(v.x,v.z)+.4;
// nothing between the camera and this place?
function open(v){
  const d=v.distanceTo(c),n=Math.ceil(d/1.2);
  for(let k=1;k<=n;k++)if(stone(z.lerpVectors(c,v,k/n)))return false;
  return true
}
const at=(w,s,to)=>to.copy(c).addScaledVector(F,w.d+w.bow*Math.sin(s/w.half*1.6)).addScaledVector(A,s*w.dir).addScaledVector(U,w.h+w.rise*s/w.half);
// a way across the picture: of many, one where the animal is seen all along
function way(o,dir=R()<.5?-1:1){
  let best=null;
  const[h0,h1]=o.high||[-.4,.45],D9=o.deep?[0,-o.deep,o.deep]:[0];
  for(let n=0;n<60;n++){
    const d=mix(o.near,o.far,R()),half=d*wx,w={d,dir:n%2?dir:-dir,half,end:half+o.long+2,h:mix(h0,h1,R())*d*wy,rise:(R()-.5)*.24*d*wy,bow:(R()-.5)*2,good:0};
    if(n<30&&w.dir!=dir)w.dir=dir;
    for(let k=-5;k<=5;k++){
      let wall=false;
      for(const e of D9){
        at(w,k/5*(k%5?half:w.end),p).addScaledVector(F,e);
        wall=wall||p.y<H(p.x,p.z)+(o.low||1.6)||p.y>56||stone(p)
      }
      if(D9.length>1)at(w,k/5*(k%5?half:w.end),p);
      if(wall)w.good-=k%5?1.5:.7;
      else if(k%5&&open(p))w.good+=Math.abs(k)<3?1.3:.8
    }
    if(!best||w.good>best.good+.3)best=w
  }
  return best
}
const pace=(w,s,o)=>mix(o.pace[1],o.pace[0],ss(.55,1.25,Math.abs(s)/w.half));
// for whatever swims by SWIMMERS.go: it is asked every frame where to, and gives its pace
// lag: how many metres behind the first one it sets out
function cue(q,o,done,w=way(o),lag=0){
  let left=o.times||1,t=0;
  const f=(q,dt)=>{
    t+=dt;
    p.copy(q.p).sub(c);
    const s=p.dot(A)*w.dir;
    if(o==HOW.dolphin&&!lag&&s>-1&&!q.spin&&left){
      left=0;
      q.spin=.001 // it rolls over in the middle
    }
    at(w,Math.min(s+6,w.end+12),q.goal);
    if(s>w.end||t>50){
      if(--left>0&&t<50){
        w=way(o,-w.dir);
        t=0
      }else{
        q.cue=null;
        if(done)done()
      }
    }
    return pace(w,s,o)
  };
  f.place=q=>{
    at(w,-w.end-lag,q.p);
    q.p.y=Math.max(q.p.y,H(q.p.x,q.p.z)+1.5);
    q.yaw=Math.atan2(A.x*w.dir,A.z*w.dir);
    q.pitch=q.turn=0;
    q.wait=q.look=0;
    q.base=null;
    q.v=o.pace[0]
  };
  q.cue=f
}
// mantas and turtles are moved along their round by main.js: the cue gives the place itself, and which way it heads
function drift(m,o,done){
  const q=m.userData,w=way(o);
  let s=-w.end;
  at(w,s,m.position);
  q.cue=(to,dt)=>{
    s+=pace(w,s,o)*dt;
    at(w,s,to);
    to.y=Math.max(to.y,H(to.x,to.z)+1.3);
    if(s>w.end){
      q.cue=null;
      // back to its round, at a spot nobody sees
      for(let k=0;k<40;k++){
        q.a=R()*2*PI;
        to.set(GATHER.x+Math.sin(q.a)*q.R*GATHER.wide,q.y,GATHER.z+Math.cos(q.a)*q.R*.85*GATHER.wide);
        to.y=Math.max(to.y,H(to.x,to.z)+5);
        if(!inPicture(to,5))break
      }
      m.position.copy(to);
      done()
    }
    return Math.atan2(A.x*w.dir,A.z*w.dir)
  }
}
const free=(L,m)=>L.find(q=>!q.cue&&!inPicture(q.p||q.position,m));
const share=L=>L.slice(0,Math.ceil(L.length*LIFE[level]));
const over=()=>{api.now=null;rest=2+R()*4};
// for those with a way of their own: they are on the way for so many seconds
const wait=s=>{clock=s};
// gone while nobody sees it, instead of racing off through the picture
const gone=q=>()=>{
  if(!inPicture(q.p,2))q.on=false;
  over()
};
function big(id){
  if(BIGFISH.L.some(q=>q.on&&inPicture(q.p)))return false;
  const q=BIGFISH.L.find(q=>q.id==id);
  cue(q,HOW[id],gone(q));
  BIGFISH.run(id);
  q.v=HOW[id].pace[0];
  return true
}
function shark(h,id){
  const q=free(share(h.L),3);
  if(!q)return false;
  cue(q,HOW[id],over);
  q.on=true;
  q.pass=null;
  q.cue.place(q);
  return true
}
function team(n,k,id){
  if(k.lead.on&&inPicture(k.lead.p,9))return false;
  cue(k.lead,HOW[id],over);
  k.lead.on=false; // comes in again, from where its way begins
  SEALIFE.run(n);
  return true
}
function beast(L,id){
  const m=L.find(m=>!m.userData.cue&&(m.position.distanceTo(c)>60||!inPicture(m.position,3))); // past 60 m the water hides it
  if(!m)return false;
  drift(m,HOW[id],over);
  return true
}
const CALL={
  sword:()=>big('sword'),
  sail:()=>big('sail'),
  sun:()=>big('sun'),
  hammer:()=>shark(SWIMMERS.hammers,'hammer'),
  tip:()=>shark(SWIMMERS.tips,'tip'),
  mahi:()=>team(1,SEALIFE.mahis,'mahi'),
  tuna:()=>team(0,SEALIFE.tunas,'tuna'),
  manta:()=>beast(mixed(rays),'manta'),
  turtle:()=>beast([...turtles].reverse(),'turtle'),
  dolphin(){
    const L=share(SWIMMERS.pod.L).filter(q=>q.on&&!q.cue&&!inPicture(q.p,2)).slice(0,3);
    if(!L.length)return false;
    const w=way(HOW.dolphin);
    L.forEach((q,n)=>{
      cue(q,HOW.dolphin,n==L.length-1&&over,{...w,d:w.d+[0,1.8,-.8][n],h:w.h+[0,.9,-.8][n]},n*2.4);
      q.act=null;
      q.cue.place(q)
    });
    return true
  },
  grouper(){
    const q=GROUPERS.L.find(q=>!q.old&&!(q.on&&inPicture(q.p)));
    if(!q)return false;
    cue(q,HOW.grouper,gone(q));
    q.on=true;
    q.bolt=q.cross=0;
    q.cue.place(q);
    return true
  },
  // mother, calf and the old bull, one behind the other
  manatee(){
    if(MANATEES.on)return false;
    const w=way(HOW.manatee);
    MANATEES.pass(q=>{
      cue(q,HOW.manatee,q.i==2&&(()=>{
        MANATEES.free();
        over()
      }),{...w,d:w.d+[0,.9,-.6][q.i],h:w.h+[0,.45,-.2][q.i]},[0,1.3,5][q.i]);
      q.cue.place(q)
    });
    return true
  },
  otter(){
    if(OTTERS.on)return false;
    const q=OTTERS.L.at(-1);
    cue(q,HOW.otter,over);
    q.cue.place(q);
    q.flip=0;
    return true
  },
  // it takes off out of the picture, glides low over the ground and is through
  stingray(){
    const q=STINGRAYS.L.find(q=>!(q.on&&inPicture(q.p))),d=bottom();
    if(!q||!d)return false;
    const e=R()<.5?-1:1,half=d*wx+3;
    q.p.copy(c).addScaledVector(A,-e*half).add(z.set(F.x,0,F.z).normalize().multiplyScalar(d));
    q.p.y=sandAt(q.p.x,q.p.z)+.85;
    q.goal.copy(q.p).addScaledVector(A,2*e*half);
    q.yaw=Math.atan2(A.x*e,A.z*e);
    Object.assign(q,{on:true,go:true,up:1,v:1.6,rest:0,low:0,turn:0,pitch:0});
    wait(2*half/1.6+2);
    return true
  },
  // it jets in, sits down where you can see it, and lives there from then on
  octopus(){
    const o=SHY.octo,L=ground(10)||ground(); // close by, if there is room, so its arms can be seen
    if(!L||o.on&&o.p.distanceTo(c)<26&&inPicture(o.p))return false; // further off it is too small to see
    const[x,b]=L[Math.floor(L.length*(.3+.4*R()))],e=R()<.5?-1:1,d=z.set(x,H(x,b),b).sub(c).dot(F);
    p.copy(c).addScaledVector(F,d).addScaledVector(A,e*(d*wx+2.5));
    o.near(5);
    o.p.set(p.x,H(p.x,p.z)+2.5,p.z);
    o.to.set(x,H(x,b),b);
    o.v.copy(A).multiplyScalar(-e*2);
    Object.assign(o,{state:'jet',time:0,calm:true,stroll:22,wait:5});
    wait(17);
    return true
  },
  moray(){
    if(!jar)return false;
    MORAYS.peek(15);
    wait(16);
    return true
  },
  lion(){
    const q=SEALIFE.lions.L[0];
    if(q.on&&inPicture(q.p))return false;
    cue(q,HOW.lion,gone(q));
    q.on=true;
    q.mode='leave';
    q.cue.place(q);
    return true
  },
  whale(){
    if(ORCAS.on||WHALE.on&&WHALE.im.visible)return false;
    const w=way(HOW.whale);
    at(w,-w.end-6,p);
    z.copy(at(w,w.end,z)).sub(at(w,-w.end,ndc)).normalize();
    WHALE.along(p,z,w.end*2+22,over);
    return true
  },
  orcas(){
    if(ORCAS.on||WHALE.on&&WHALE.im.visible)return false;
    cue(ORCAS.L[0],HOW.orcas,over);
    ORCAS.run();
    return true
  }
};
function send(id){
  look();
  clock=0;
  if(!CALL[id]())return false;
  api.now=id;
  api.log.push([Math.round(time),id]);
  return true
}
const mixed=L=>[...L].map(q=>[R(),q]).sort((a,b)=>a[0]-b[0]).map(q=>q[1]);
// a new round: a favorite, one of the others, a favorite again
function round(was){
  // those that were not here for the longest time come first
  const last=id=>api.log.findLastIndex(l=>l[1]==id),rest=mixed(OTHERS).sort((a,b)=>last(a)-last(b));
  return favorites(was).flatMap((id,n)=>rest[n]?[id,rest[n]]:[id])
}
// as often as OFTEN says, well mixed, and never the same one twice in a row
function favorites(was){
  const left={...OFTEN},L=[];
  for(;;){
    const ids=Object.keys(left).filter(k=>left[k]>0),all=ids.filter(k=>k!=was),from=all.length?all:ids;
    if(!ids.length)return L;
    let n=R()*from.reduce((s,k)=>s+left[k],0);
    was=from.find(k=>(n-=left[k])<0)||from[0];
    left[was]--;
    L.push(was)
  }
}
/* ---- right in front ---- */
// small bright fish: loose groups that wander across, close to the camera. One leaves the picture and another kind comes in
function stroll(first){
  if(!kinds.length)kinds=mixed(SMALL.filter(k=>!tours.some(q=>q.id==k)));
  const id=kinds.shift(),w=way(HOW.small,odd++%2?1:-1);
  let s=first?w.half*(R()*1.2-.7):-w.end;
  const me={id};
  const tour=(g,dt)=>{
    s+=pace(w,s,HOW.small)*dt;
    at(w,s,g.home);
    g.home.y=Math.max(g.home.y,H(g.home.x,g.home.z)+.8);
    // through, or left behind when the camera was turned
    const lost=g.f[0].p.distanceTo(g.home)>7;
    if(s>w.end+1||lost){
      g.tour=null;
      g.on=lost;
      g.wait=20;
      tours=tours.filter(q=>q!=me);
      soon=Math.min(soon,1+R()*5)
    }
  };
  let g=null;
  if(id=='lionfish'){
    // it has fins like sails and is in no hurry
    g=SHY.lions.find(q=>!q.tour&&!(q.on&&inPicture(q.p)));
    if(g){
      at(w,s,p);
      g.home.copy(p);
      g.p.copy(p);
      g.on=true;
      g.yaw=g.want=Math.atan2(A.x*w.dir,A.z*w.dir);
      g.f=[g];
      g.tour=tour
    }
  }else g=LOCALS.send(id,tour,at(w,s,p));
  if(!g)return;
  tours.push(me)
}
// the ones in the distance that are on their way out
function thin(dt){
  for(const s of schools)if(s.off){
    s.R+=dt*1.2;
    if(s.R>95||!s.im.visible){
      s.off=false;
      s.back=0;
      s.R=s.R1
    }
  }
}
let passed=0;
const FAR=4; // schools in the distance
// a whole school comes by, one color after the other
function pass(){
  const L=schools.filter(s=>!s.cue&&!s.back);
  if(!L.length)return nextFlock=3;
  let q=null;
  for(let n=0;n<COLORS.length&&!q;n++)q=L.find(s=>s==schools[COLORS[color%COLORS.length]])||(color++,null);
  color++;
  if(!q)return;
  const o=HOW.school,w=way(o),end=w.half+4;
  let s=-end;
  flock=q;
  q.x=null; // starts anew, out of the picture
  q.head=Math.atan2(A.x*w.dir,A.z*w.dir);
  q.cue=(to,dt)=>{
    const v=pace(w,s,o);
    s+=v*dt;
    at(w,s,to);
    to.y=Math.max(to.y,H(to.x,to.z)+1.4);
    // until the last one is through
    if(s>w.half+15){
      q.cue=flock=null;
      nextFlock=9+R()*14;
      // it stays in the distance, and the one that was there the longest swims off into the blue
      q.back=++passed;
      const B=schools.filter(s=>s.back&&!s.off);
      if(B.length>FAR)B.sort((a,b)=>a.back-b.back)[0].off=true
    }
    return v
  }
}
/* ---- on the bottom ---- */
// how many metres off something low crosses the picture best
function bottom(){
  let best=0,most=2;
  for(let d=4;d<17;d+=.8){
    let n=0;
    for(let s=-.8;s<.9;s+=.2){
      z.set(F.x,0,F.z).normalize();
      p.copy(c).addScaledVector(z,d).addScaledVector(A,s*d*wx);
      p.y=H(p.x,p.z)+.9;
      z.copy(p).sub(c);
      if(Math.abs(z.dot(U))<z.dot(F)*wy*.92&&open(p))n++
    }
    n-=d*.12;
    if(n>most){
      most=n;
      best=d
    }
  }
  return best
}
// a stretch of open ground in the picture, the longer and nearer the better: [x,z] from one end to the other
function ground(far=16){
  let best=null,most=1.6;
  for(let d=3.5;d<far;d+=.75){
    let run=[];
    const end=()=>{
      const good=(run.length-1)*.4/(d+3);
      if(run.length>1&&good*(.85+R()*.3)>most/4){
        most=good*4;
        best=run
      }
      run=[]
    };
    const flat=Math.hypot(F.x,F.z)||1,half=d*wx*1.15+1;
    for(let s=-half;s<=half;s+=.4){
      const x=c.x+F.x/flat*d+A.x*s,b=c.z+F.z/flat*d+A.z*s,y=H(x,b);
      p.set(x,y+.65,b);
      const ok=!(jar&&Math.hypot(x-jar.p.x,b-jar.p.z)<1.5)&&AROUND.top(x,b,.35)-y<.3&&!solidAt(x,y+.4,b)&&Math.abs(H(x+.4,b)-y)+Math.abs(H(x,b+.4)-y)<.45&&SHY.sandy(x,b);
      const deep=z.copy(p).sub(c).dot(F),high=z.dot(U)/(deep*wy);
      if(ok&&deep>1&&Math.abs(high)<.94&&(Math.abs(s)>d*wx||open(p)))run.push([x,b]);
      else end()
    }
    end()
  }
  return best
}
// a crab or a lobster walks along it. It grows out of nothing at the far end only if that end is in sight
function walk(lobster=feetTurn++%3==2){
  look();
  const L=ground();
  if(!L)return null;
  if(R()<.5)L.reverse();
  const q=lobster?LOBSTERS.L[0]:crabs.userData.L[0],at0=lobster?q.p:q,[x0,z0]=L[0],[x1,z1]=L[L.length-1],long=Math.hypot(x1-x0,z1-z0);
  const head=Math.atan2(x1-x0,z1-z0),bigger=lobster?1.35:1.6;
  let s=0,stand=0,go=4+R()*4,t=0;
  q.big=.01;
  q.cue=(q,dt)=>{
    t+=dt;
    if((go-=dt)<0){
      // now and then it stops for a moment
      if(stand>0){
        stand=0;
        go=5+R()*6
      }else stand=go=1.5+R()*2.5
    }
    const v=stand>0||t<1?0:lobster?.32:.42;
    s+=v*dt;
    q.big=bigger*ss(0,1.2,t)*ss(long,long-.5,s);
    if(lobster){
      q.on=true;
      q.dash=0;
      q.go=v;
      q.to=head
    }else{
      // sideways, its face to the camera
      const side=Math.cos(head)*(c.x-x0)-Math.sin(head)*(c.z-z0)>0?1:-1;
      q.r=head+side*PI/2;
      q.v=mix(q.v,-side*v,Math.min(1,dt*6));
      q.up=mix(q.up,stand>0?.35:0,Math.min(1,dt*3));
      q.x=x0+(x1-x0)*s/long;
      q.z=z0+(z1-z0)*s/long
    }
    if(s>=long-.05||t>90){
      q.cue=feet=null;
      q.big=1;
      nextFeet=45+R()*50;
      if(lobster){
        q.on=false;
        q.wait=40
      }else q.x+=21 // on the other side of its patch, behind the camera or far off
    }
    return false
  };
  if(lobster){
    q.den.set(x0,0,z0);
    q.p.set(x0,H(x0,z0),z0);
    q.yaw=q.to=head;
    q.on=true;
    q.blue=R()<.4;
    q.curl=q.up=q.lift=q.dash=0
  }else{
    q.x=x0;
    q.z=z0;
    q.g=0
  }
  return feet=q
}
// fresh: another picture, so nobody has to stay because it is in sight
function start(fresh=false){
  api.on=true;
  api.now=null;
  api.log=[];
  time=0;
  next=[...FIRST];
  late.clear();
  rest=2.5;
  // the sea lions swim off, and the small ones are there from the first moment
  SEALIFE.leave(1e9);
  WHALE.free();
  look();
  schools.forEach((s,i)=>{
    s.R1=s.R;
    s.back=i<6?i+1:0
  });
  schools[COLORS[0]].back=schools[COLORS[1]].back=0;
  passed=6;
  color=0;
  for(const g of[...LOCALS.KINDS.flatMap(k=>k.G),...SHY.lions])if(fresh||!SHY.seen(g.home,2))g.on=false;
  for(let n=0;n<TOURS-1;n++)stroll(true);
  // the eel gets a jar near the edge of the picture, its mouth half toward the camera
  MORAYS.visit(null);
  jar=null;
  const L=ground();
  if(L){
    const[x,b]=L[Math.floor((L.length-1)*(R()<.5?.15:.85))];
    p.set(x,0,b).sub(c);
    jar=MORAYS.visit(x,b,Math.atan2(-p.x,-p.z)+(p.dot(A)>0?.55:-.55)*(R()<.5?1:-1))
  }
  soon=3;
  nextFlock=6;
  nextFeet=18
}
// whoever is crossing goes on by itself: nobody turns round or vanishes
function stop(){
  api.on=false;
  api.now=null;
  for(const q of[...BIGFISH.L,...SWIMMERS.sharks,...SWIMMERS.pod.L,SEALIFE.tunas.lead,SEALIFE.mahis.lead,SEALIFE.lions.L[0],ORCAS.L[0],...schools,...GROUPERS.L,...OTTERS.L,...crabs.userData.L,...LOBSTERS.L])q.cue=null;
  for(const m of[...rays,...turtles])m.userData.cue=null;
  for(const q of[...crabs.userData.L,...LOBSTERS.L])q.big=1;
  for(const k of LOCALS.KINDS)for(const g of k.G)g.tour=null;
  for(const q of SHY.lions)q.tour=null;
  for(const s of schools){
    s.R=s.R1||s.R;
    s.off=false
  }
  tours=[];
  MANATEES.free();
  MORAYS.visit(null);
  jar=null;
  flock=feet=null;
  WHALE.free();
  SEALIFE.leave(20)
}
function step(dt){
  if(!api.on)return;
  look();
  time+=dt;
  // the visitors that come by themselves wait, so the picture never gets crowded
  if(api.now!='sword'&&api.now!='sail'&&api.now!='sun'&&!BIGFISH.L.some(q=>q.on))BIGFISH.away(30);
  if(clock>0&&(clock-=dt)<=0)over();
  if(tours.length<TOURS&&(soon-=dt)<0){
    soon=5+R()*5;
    stroll()
  }
  thin(dt);
  if(!flock&&(nextFlock-=dt)<0&&api.left>38)pass();
  if(!feet&&api.left>70&&(nextFeet-=dt)<0&&!walk())nextFeet=60;
  if(api.now||(rest-=dt)>0||api.left<36)return;
  // who can't come right now is skipped
  for(let n=0;n<6&&!api.now;n++){
    if(!next.length){
      next=round(api.log.at(-1)?.[1]);
      late.clear()
    }
    const id=next.shift();
    // no room for it right now: once more a little later
    if(!send(id)&&!late.has(id)&&!SHARED.includes(id)){
      late.add(id);
      next.splice(2,0,id)
    }
  }
  if(!api.now)rest=5
}
return api})();
