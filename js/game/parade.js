/* ---------- The big animals pass through a still picture ----------
   Tyler, Dec 29 2026: "Can you make it so i can film a still shot and the sworddfish and all are in there?" Most animals swim round
   whoever looks at them, so a camera that stands still misses them. While the aquarium holds still (aquarium.js), one after the other
   crosses the picture: ORDER says who, the swordfish most often, with a rest in between so it stays calm. Each gets a way of its own
   through the open water, found by looking which one has no stone in front of it, and afterwards it does what it always does.
   PARADE.start() and stop(), step(dt) before every frame, send(name) one now. PARADE.now: who is on the way, PARADE.log: who came when.
   An animal on such a way has a `cue` (swimmers.js asks it where to go and how fast; main.js for the turtles and mantas). */
const PARADE=(()=>{
const ORDER=['sword','manta','dolphin','sword','whale','hammer','sail','turtle','sword','orcas','sun','sword','mahi','manta','lion','sword','tuna','tip','sail','turtle'];
// near and far: how many metres in front of the camera it crosses. pace: outside the picture, and in the middle of it. long: half its length
const HOW={
  sword:{near:7,far:11,pace:[6,2.3],long:2.6,times:2},
  sail:{near:7,far:11,pace:[6,2.3],long:2.4,times:2},
  sun:{near:7,far:11,pace:[2.2,1.3],long:1.6},
  hammer:{near:7.5,far:13,pace:[3.4,2],long:2.2},
  tip:{near:6.5,far:11,pace:[3.4,2],long:1.4},
  mahi:{near:8,far:12,pace:[5,2.8],long:5},
  tuna:{near:11,far:17,pace:[7,5],long:9},
  orcas:{near:15,far:20,pace:[5,3.4],long:9},
  dolphin:{near:7.5,far:12,pace:[5,2.8],long:1.5},
  manta:{near:9,far:15,pace:[3,1.5],long:3},
  turtle:{near:5.5,far:9,pace:[1.8,.8],long:1.2}
};
const api={on:false,now:null,log:[],start,stop,step,send,ORDER};
const c=new T.Vector3,F=new T.Vector3,A=new T.Vector3,U=new T.Vector3,p=new T.Vector3,z=new T.Vector3,ndc=new T.Vector3;
let i=0,rest=0,clock=0,time=0,wx=1,wy=1;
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
  for(let n=0;n<60;n++){
    const d=mix(o.near,o.far,R()),half=d*wx,w={d,dir:n%2?dir:-dir,half,end:half+o.long+2,h:mix(-.4,.45,R())*d*wy,rise:(R()-.5)*.24*d*wy,bow:(R()-.5)*2,good:0};
    if(n<30&&w.dir!=dir)w.dir=dir;
    for(let k=-5;k<=5;k++){
      at(w,k/5*(k%5?half:w.end),p);
      const low=p.y<H(p.x,p.z)+1.6||p.y>56;
      if(low||stone(p))w.good-=k%5?1.5:.7;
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
const over=()=>{api.now=null;rest=7+R()*6};
// for those with a way of their own: they are on the way for so many seconds
const wait=s=>{clock=s};
function big(id){
  if(BIGFISH.L.some(q=>q.on&&inPicture(q.p)))return false;
  const q=BIGFISH.L.find(q=>q.id==id);
  cue(q,HOW[id],over);
  BIGFISH.run(id);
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
  const m=L.find(m=>!m.userData.cue&&!inPicture(m.position,3));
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
  manta:()=>beast([...rays].reverse(),'manta'),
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
  lion:()=>SEALIFE.hello()&&(wait(16),true),
  whale(){
    if(ORCAS.on||WHALE.im.visible)return false;
    WHALE.come(75,22);
    wait(26);
    return true
  },
  orcas(){
    if(ORCAS.on||WHALE.im.visible)return false;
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
function start(){
  api.on=true;
  api.now=null;
  api.log=[];
  i=time=0;
  rest=2.5
}
// whoever is crossing goes on by itself: nobody turns round or vanishes
function stop(){
  api.on=false;
  api.now=null;
  for(const q of[...BIGFISH.L,...SWIMMERS.sharks,...SWIMMERS.pod.L,SEALIFE.tunas.lead,SEALIFE.mahis.lead,ORCAS.L[0]])q.cue=null;
  for(const m of[...rays,...turtles])m.userData.cue=null
}
function step(dt){
  if(!api.on)return;
  look();
  time+=dt;
  // the visitors that come by themselves wait, so the picture never gets crowded
  if(api.now!='sword'&&api.now!='sail'&&api.now!='sun'&&!BIGFISH.L.some(q=>q.on))BIGFISH.away(30);
  if(clock>0&&(clock-=dt)<=0)over();
  if(api.now||(rest-=dt)>0)return;
  // who can't come right now is skipped
  for(let n=0;n<ORDER.length&&!send(ORDER[i++%ORDER.length]);n++);
  if(!api.now)rest=5
}
return api})();
