/* ---------- Colonists: people who move in once a base has power, oxygen, water, food and an arrivals dock, and help where they are needed ----------
   Survival only. By day each takes a task from JOBS and does it. What they get goes straight into your stores.
   At night they sleep, in a bed if there is a free one. They eat, drink and get air by themselves (care.js) and can't be hurt.
   A job is {id,n,t,room,find(c)}. n and t are its name and what it does, room() is how many people it has work for. find returns the best task for that person right now, or null:
     {key,x,y,z,yaw,out,pose,text,score,step(c,dt)}   key: one person per key. out: in the sea or in a room.
     step runs while they are there and returns true when the task is done. text is what they say they are doing.
   Another building can offer work with COLONY.JOBS.push({...}). Saved as `co`. */
const COLONY=(()=>{
const TUNE={
  swim:3.3,     // metres a second
  walk:1.35,
  trip:6,       // pieces they dig by hand before heading home
  dig:12,       // seconds for one piece by hand
  help:20,      // without being asked, they dig by hand only while you have this much or less of a kind
  plenty:60,    // and with the Gather job, until you have this much
  full:150,     // nobody goes to a mine unasked past this much
  shift:75,     // longest stay at one task before heading home
  rest:7,       // seconds at home between trips
  far:170,      // how far from home they will work
  tend:1,       // extra growing speed while someone looks after a bed
  store:[10,6], // they leave food on the plants once you have this much, and this much more for each person
  stock:[20,15] // and with the Farm job
};
const WHO=[...PEOPLE.WHO,...PEOPLE.MORE||[]],FIRST=PEOPLE.WHO.length,{HIP}=PEOPLE;
let L=[],want={},share={},here=false,clock=0;
const v0=new T.Vector3,v1=new T.Vector3;
const night=()=>city.time<.2||city.time>.78;

// how they look and move: js/game/folk.js
const {made,rig,wear,pose}=FOLK;

/* ---- where home is: the hatches, and spots to stand on indoors ---- */
const hatches=()=>base.m.flatMap(LID.hatches);
const cell=h=>[h.i*CE,sideY(h.m,h.d),h.k*CE];
function doorIn(h,v){if(h.d==LID.UP)return LID.inside(h.m,v);const[x,y,z]=cell(h),s=hatchOff(h.m,h.i,h.k)[0];return v.set(x+DX[h.d]*s,y,z+DZ[h.d]*s)}
function doorOut(h,v){
  if(h.d==LID.UP)return LID.outside(h.m,v);
  const[x,y,z]=cell(h),o=hatchOff(h.m,h.i,h.k)[1],X=x+DX[h.d]*o,Z=z+DZ[h.d]*o;
  return v.set(X,Math.max(y+1.3,H(X,Z)+1.1),Z)
}
function nearHatch(x,z){
  let b=null,d=1e9;
  for(const h of hatches()){const[a,,c]=cell(h),v=Math.hypot(a-x,c-z);if(v<d){d=v;b=h}}
  return b
}
// without a hatch, home is the water beside the pod
const camp=(c,v)=>{const b=podB()||{x:0,z:0},a=c.i*.5+2.6,x=b.x+Math.sin(a)*8.5,z=b.z+Math.cos(a)*8.5;return v.set(x,H(x,z)+1.8,z)};
let asking=null; // who is looking for a place to stand
// a spot people can walk to comes first, then a free one
function standBy(x,z,y,r=.3,face){
  let full=null,shut=null;
  for(;r<2.6;r+=.2)for(let i=0;i<12;i++){
    const a=i*PI/6+(face||0),X=x+Math.sin(a)*r,Z=z+Math.cos(a)*r;
    if(!cellAt(X,y+.3,Z)||!canStand(X,Z,y)||HOMES.between(x,z,X,Z,y))continue;
    const v=new T.Vector3(X,y,Z);
    if(!AFOOT.ok(v)){shut=shut||v;continue}
    if(MANNERS.free(asking,X,Z,y))return v;
    full=full||v
  }
  return full||shut
}

/* ---- walking indoors: look for a way a few steps at a time, so it never holds up a frame ---- */
const clear=(a,b,y)=>{
  const d=Math.hypot(b.x-a.x,b.z-a.z),n=Math.ceil(d/.16);
  for(let i=1;i<=n;i++)if(looks++,!canStand(mix(a.x,b.x,i/n),mix(a.z,b.z,i/n),y))return false;
  return!railing(a.x,a.z,b.x,b.z,y)
};
// each frame has a set amount of looking around to share between everyone. What is left over waits for the next frame
let looks=0;
const LOOKS=420;
const asks=[]; // who wants to know the way, first come first served
const FAR=9000; // the most spots a search looks at: enough to cross a big city
const PULL=1.15; // a little over 1: rather a good way soon than the very shortest one much later
// a spot squeezed between furniture can have no way out on the grid of a search. Is there room to walk away from here?
function roomy(p){
  const ST=.4,seen=new Set(['0,0']),Q=[[0,0,p.y]];
  for(let n=0;n<Q.length;n++){
    if(Q.length>30)return true;
    const[i,k,y]=Q[n];
    for(const[a,b]of DIR){
      const u=i+a,w=k+b,X=p.x+u*ST,Z=p.z+w*ST;
      if(seen.has(u+','+w))continue;
      seen.add(u+','+w);
      looks++;
      if(canStand(X,Z,y)&&!railing(p.x+i*ST,p.z+k*ST,X,Z,y))Q.push([u,w,floorAt(X,Z,y)])
    }
  }
  return false
}
// is something as tall as a locker between two spots? Past a chair or a plant they can squeeze, through that they can't
function tall(a,b){
  const n=Math.ceil(a.distanceTo(b)/.12);
  for(let i=1;i<n;i++){
    const x=mix(a.x,b.x,i/n),z=mix(a.z,b.z,i/n);
    for(const q of SPOTS.near(x,z)){
      const d=ITEMS[q.t],c=Math.cos(q.r),s=Math.sin(q.r),X=x-q.x,Z=z-q.z;
      if(d.flat||d.wall||!(d.h>1.3)||Math.abs(q.y-a.y)>1)continue;
      if(Math.abs(X*c-Z*s)<d.w/2&&Math.abs(X*s+Z*c)<d.d/2)return true
    }
  }
  return false
}
// the nearest spot with room round it, in the same room: one straight step from a tight one, or from a walled in one
function step1(p){
  const m=cellAt(p.x,p.y+.3,p.z)?.m,v=new T.Vector3;
  for(let r=.3;r<3.2;r+=.3)for(let i=0;i<12;i++){
    v.set(p.x+Math.sin(i*PI/6)*r,p.y,p.z+Math.cos(i*PI/6)*r);
    if(cellAt(v.x,v.y+.3,v.z)?.m!=m||HOMES.between(p.x,p.z,v.x,v.z,p.y)||railing(p.x,p.z,v.x,v.z,p.y))continue;
    looks++;
    if(canStand(v.x,v.z,p.y)&&AFOOT.ok(v)&&!tall(p,v)&&roomy(v))return v
  }
  return null
}
// would the player see somebody vanish or appear here?
const seenAt=p=>p.distanceTo(cam.position)<40;
const inView=p=>{
  const d=p.distanceTo(cam.position);
  return d<3||d<40&&viewF.intersectsSphere(body.set(va0.set(p.x,p.y+.9,p.z),1.2))
};
const body=new T.Sphere;
const BEDWALK=45,LONGWALK=90; // seconds on the way, to bed and to anywhere else. On the way to bed, from the second on just out of view is enough
const STUCK=4; // times in a row they found no way, about half a minute
let crampedAt=-1e9;
function crammed(c){
  if(!D.on||clock-crampedAt<300)return;
  crampedAt=clock;
  say(`${c.w.n} can't get past the furniture. Move a piece to make room to walk`)
}
// a coarse grid first. Through the narrow doors of an apartment it sometimes takes a finer one
function* seek(a,b){
  for(const ST of[.4,.27]){
    const W=yield*search(a,b,ST);
    if(W.length||W.shut)return W
  }
  return[]
}
function* search(a,b,ST){
  const heap=[],seen=new Set,floor=new Map,lifts=SKY.lifts().filter(q=>q.hi>q.lo);
  let n=0;
  // how far it still is from here, at least: through the doors, or as the fish swims
  const left=WAYS.to(b)||((x,y,z)=>Math.hypot(x-b.x,z-b.z)+Math.abs(y-b.y));
  // the open ends, the most promising one always at the front
  const put=q=>{
    let i=heap.push(q)-1;
    while(i>0){
      const u=i-1>>1;
      if(heap[u].f<=q.f)break;
      heap[i]=heap[u];
      i=u
    }
    heap[i]=q
  };
  const take=()=>{
    const q=heap[0],e=heap.pop(),l=heap.length;
    if(!l)return q;
    let i=0;
    for(;;){
      let c=i*2+1;
      if(c>=l)break;
      if(c+1<l&&heap[c+1].f<heap[c].f)c++;
      if(heap[c].f>=e.f)break;
      heap[i]=heap[c];
      i=c
    }
    heap[i]=e;
    return q
  };
  // the floor at a spot, or null if nobody can stand there. Asked from up to eight sides, worked out once
  const at=(i,k,y)=>{
    const j=i+','+k+','+Math.round(y*8);
    let f=floor.get(j);
    if(f===undefined){
      const X=a.x+i*ST,Z=a.z+k*ST;
      looks++;
      f=canStand(X,Z,y)?floorAt(X,Z,y):null;
      floor.set(j,f)
    }
    return f
  };
  const name=(i,k,y)=>i+','+k+','+Math.round(y/1.1);
  if(left(a.x,a.y,a.z)==Infinity)return Object.assign([],{shut:true}); // no door leads there
  put({x:a.x,y:a.y,z:a.z,i:0,k:0,g:0,f:0,up:null});
  while(heap.length&&n<FAR){
    const q=take(),id=name(q.i,q.k,q.y);
    if(seen.has(id))continue;
    seen.add(id);
    n++;
    if(looks>LOOKS)yield null;
    if(Math.hypot(q.x-b.x,q.z-b.z)<.5&&Math.abs(q.y-b.y)<.9){
      const P=[b.clone()];
      for(let o=q;o;o=o.up){const v=new T.Vector3(o.x,o.y,o.z);v.lift=o.lift;P.unshift(v)}
      // cut the corners where the floor is flat and free
      const W=[P[0]];
      for(let i=0;i<P.length-1;){
        let j=i+1;
        for(let e=Math.min(P.length-1,i+16);e>j;e--){
          if(looks>LOOKS)yield null;
          if(!P[e].lift&&Math.abs(P[e].y-P[i].y)<.03&&clear(P[i],P[e],P[i].y)){j=e;break}
        }
        W.push(P[j]);
        i=j
      }
      return W
    }
    // out of an elevator on every other floor
    for(const e of lifts){
      const[X,Z]=SKY.doorOf(e);
      if(Math.hypot(X-q.x,Z-q.z)>.45||q.y<e.y-.5||q.y>e.y0+e.hi*LV+.5)continue;
      for(let l=e.lo;l<=e.hi;l++){
        const Y=e.y0+l*LV;
        if(Math.abs(Y-q.y)<1||at(q.i,q.k,Y)==null||seen.has(name(q.i,q.k,Y)))continue;
        const g=q.g+5+Math.abs(Y-q.y);
        put({x:q.x,y:Y,z:q.z,i:q.i,k:q.k,g,f:g+left(q.x,Y,q.z)*PULL,up:q,lift:e})
      }
    }
    for(let d=0;d<8;d++){
      const i=q.i+DIR[d][0],k=q.k+DIR[d][1],Y=at(i,k,q.y);
      if(Y==null||seen.has(name(i,k,Y)))continue;
      if(d%2&&ST>.3&&at(q.i+DIR[d][0]/2,q.k+DIR[d][1]/2,q.y)==null)continue; // a long slanted step can jump right over a thin column
      const X=a.x+i*ST,Z=a.z+k*ST;
      if(railing(q.x,q.z,X,Z,q.y))continue;
      const g=q.g+(d%2?ST*1.4142:ST);
      const to=left(X,Y,Z)*PULL;
      if(to<Infinity)put({x:X,y:Y,z:Z,i,k,g,f:g+to,up:q})
    }
  }
  return[]
}
// the whole way at once, for tests
const route=(a,b)=>{
  const g=seek(a,b);
  for(;;){
    looks=0;
    const q=g.next();
    if(q.done)return q.value
  }
};
const DIR=[[0,1],[1,1],[1,0],[1,-1],[0,-1],[-1,-1],[-1,0],[-1,1]];
const turnTo=(c,yaw,dt,s=5)=>{c.yaw+=angle(yaw-c.yaw)*Math.min(1,dt*s)};
const walkLeg=(c,g,dt)=>MANNERS.walk(c,()=>walkOn(c,g,dt));
function walkOn(c,g,dt){
  g.on=(g.on||0)+dt;
  if(!g.path){
    c.speed=0;
    if(c.pose!='stand')c.pose='stand';
    if(!asks.includes(c))asks.push(c);
    if(looks>LOOKS||asks[0]!=c&&asks[1]!=c)return false;
    if(!g.find){
      g.a=AFOOT.ok(c.p)&&roomy(c.p)?null:step1(c.p);
      g.b=AFOOT.ok(g.to)&&roomy(g.to)?null:step1(g.to);
      g.find=seek(g.a||c.p,g.b||g.to)
    }
    const q=g.find.next();
    if(!q.done)return false;
    asks.splice(asks.indexOf(c),1);
    // no way to walk there (a ladder, or a room of its own): they are simply there, but never while you could see it
    if(!q.value.length){
      if(!seenAt(c.p)&&!seenAt(g.to)){c.p.copy(g.to);c.stuck=0;return true}
      c.stuck=(c.stuck||0)+1;
      if(c.stuck>=STUCK){
        // walled in by furniture, with you at home all the time: say so, and let them out as soon as you look away
        if(!q.value.shut)crammed(c);
        if(!inView(c.p)&&!inView(g.to)){c.p.copy(g.to);c.stuck=0;return true}
      }
      c.legs=[];
      c.task=null;
      c.spot={pose:night()?'floor':'stand'};
      c.t=0;
      c.rest=6;
      return false
    }
    c.stuck=0;
    g.path=q.value;
    if(g.a)g.path.unshift(c.p.clone());
    if(g.b)g.path.push(g.to.clone());
    g.i=1
  }
  // a long way through a big city: once they have walked for a while and you can't see them, they are there. Otherwise some walk half the night
  if(!c.ride){
    const bed=!!c.spot&&c.spot.pose=='sleep',seen=bed&&g.on>LONGWALK?inView:seenAt;
    if(g.on>(bed?BEDWALK:LONGWALK)&&!seen(c.p)&&!seen(g.to)){c.p.copy(g.to);return true}
  }
  c.pose='walk';
  const to=g.path[g.i];
  if(!to)return true;
  if(to.lift){
    if(!base.it.includes(to.lift)){c.ride=null;return true} // it was taken out
    if(!c.ride||!c.ride.in)MANNERS.pass(c,Math.sin(c.yaw),Math.cos(c.yaw),dt);
    if(SKY.ride(c,to,dt))g.i++;
    return g.i>=g.path.length
  }
  const dx=to.x-c.p.x,dz=to.z-c.p.z,d=Math.hypot(dx,dz);
  const v=TUNE.walk*(d>.01?MANNERS.pass(c,dx/d,dz/d,dt):1),s=Math.min(d,v*dt);
  c.speed=v;
  if(d>.01){c.p.x+=dx/d*s;c.p.z+=dz/d*s;turnTo(c,Math.atan2(dx,dz),dt,8)}
  const f=floorAt(c.p.x,c.p.z,c.p.y);
  if(f!=null)c.p.y=mix(c.p.y,f,Math.min(1,dt*12));
  if(d-s<.06)g.i++;
  return g.i>=g.path.length
}

/* ---- swimming: over the rooms and round the buildings ---- */
let big=null;
function rocks(p){
  big=big||decor.filter(d=>d.rock).flatMap(d=>d.L.filter(o=>o.s>2.2));
  for(const o of big){
    const dx=p.x-o.x,dy=(p.y-o.y)*1.3,dz=p.z-o.z,q=Math.hypot(dx,dy,dz)||.01,r=o.s*.95+.4;
    if(q<r){p.x+=dx/q*(r-q);p.y+=Math.max(0,dy/q*(r-q));p.z+=dz/q*(r-q)}
  }
}
function swimLeg(c,g,dt){
  const p=c.p,to=g.to,dx=to.x-p.x,dz=to.z-p.z,h=Math.hypot(dx,dz)||.01,ux=dx/h,uz=dz/h,all=Math.hypot(dx,to.y-p.y,dz);
  c.pose='swim';
  if(all<.3){c.speed=0;return true}
  // not getting closer: go higher, and after three tries just be there
  if(g.best==null||all<g.best-.5){g.best=all;g.stall=0}else if((g.stall=(g.stall||0)+dt)>(h<9?3:7)){
    g.stall=0;
    g.best=all;
    g.lift=(g.lift||0)+7;
    if(g.lift>21){
      g.lift=0;
      if(!seenAt(p)&&!seenAt(to)){p.copy(to);return true}
    }
  }
  let y=to.y;
  if(h>4.5||g.lift&&h>.8){
    y=Math.max(H(p.x,p.z),H(p.x+ux*3,p.z+uz*3),H(p.x+ux*6,p.z+uz*6))+2.4+(g.lift||0);
    for(const s of[0,4]){
      const X=p.x+ux*s,Z=p.z+uz*s;
      for(const b of feetL)if(Math.hypot(b.x-X,b.z-Z)<b.r+1.6)y=Math.max(y,b.y+b.h+1.4);
      for(const b of city.b)if(TYPES[b.t].h<9&&Math.hypot(b.x-X,b.z-Z)<TYPES[b.t].r+1.2)y=Math.max(y,b.y+(b.high||TYPES[b.t].h)+1)
    }
    // a door can be in a narrow gap, beside the sub dock for one. Then they stay up until they are right above it
    y=mix(Math.max(y,to.y),to.y,g.lift?ss(2.4,.8,h):ss(9,4.5,h))
  }
  const v=TUNE.swim*clamp(all/2.2,.22,1),e=clamp((y-p.y)*1.1,-2.6,2.6),k=Math.min(1,dt*2.6);
  c.v.x=mix(c.v.x,ux*v,k);
  c.v.z=mix(c.v.z,uz*v,k);
  c.v.y=mix(c.v.y,h<1?clamp((to.y-p.y)*2,-2,2):e,k);
  p.addScaledVector(c.v,dt);
  if(h>4.5){
    // out of the way of rooms and rocks, but gliding, never in one jump
    v0.copy(p);
    push(p,.45);
    rocks(p);
    WILDS.push(p,.35);
    const d=p.distanceTo(v0);
    if(d>5*dt)p.lerpVectors(v0,p,5*dt/d)
  }
  p.y=Math.max(p.y,H(p.x,p.z)+.6);
  // a little room for each other, and for you
  if(h>3){
    for(const o of[...L,D.on&&!D.dry&&!D.in?D:null])if(o&&o!=c&&o.p&&(o==D||o.out)){
      const X=p.x-o.p.x,Y=p.y-o.p.y,Z=p.z-o.p.z,l=Math.hypot(X,Y,Z)||.01,r=o==D?1.8:1.1;
      if(l<r){p.x+=X/l*(r-l)*dt*3;p.z+=Z/l*(r-l)*dt*3}
    }
  }
  c.speed=c.v.length();
  if(Math.hypot(c.v.x,c.v.z)>.25)turnTo(c,Math.atan2(c.v.x,c.v.z),dt,3.5);
  if(R()<dt*1.6&&c.r&&c.r.g.visible)bubble(p.x,p.y+.4,p.z,1,.12);
  return false
}
// through the hatch
const PASS=1.7; // seconds
function hatchLeg(c,g,dt){
  if(!g.t){
    if(D.on&&c.p.distanceTo(D.p)<16)SOUND.door();
    if(c.out)bubble(c.p.x,c.p.y,c.p.z,8,.4)
  }
  // someone is still standing inside the door
  if(!g.out&&!g.t&&(g.w=(g.w||0)+dt)<5&&L.some(o=>o!=c&&o.p&&!o.out&&!o.hide&&o.p.distanceTo(doorIn(g.h,v1))<.6)){
    c.speed=0;
    return false
  }
  if(!g.from)g.from=c.p.clone();
  g.t=(g.t||0)+dt;
  // you see them go in on one side and come out on the other. Only inside the door itself they are out of sight
  const k=Math.min(1,g.t/PASS),half=k>=.5,a=doorIn(g.h,v0),b=doorOut(g.h,v1),y=(half==g.out?b:a).y;
  c.hide=k>.36&&k<.64;
  c.out=half==g.out;
  c.v.set(0,0,0);
  c.pose=c.out?'swim':'walk';
  c.speed=TUNE.walk;
  turnTo(c,Math.atan2(DX[g.h.d],DZ[g.h.d])+(g.out?0:PI),dt,8);
  if(k<1){
    const e=g.out?b:a;
    c.p.set(mix(g.from.x,e.x,k),half?y:mix(g.from.y,y,Math.min(1,k*4)),mix(g.from.z,e.z,k));
    return false
  }
  if(g.out)doorOut(g.h,c.p);else doorIn(g.h,c.p);
  c.yaw=Math.atan2(DX[g.h.d],DZ[g.h.d])+(g.out?0:PI);
  c.pose=g.out?'swim':'walk';
  if(!g.out)c.n=0;
  return true
}
// out of bed or off a chair, to the free spot beside it
function offLeg(c,g,dt){
  const dx=g.to.x-c.p.x,dz=g.to.z-c.p.z,d=Math.hypot(dx,dz),s=Math.min(d,TUNE.walk*dt);
  c.pose='walk';
  if(d>.01){
    c.p.x+=dx/d*s;
    c.p.z+=dz/d*s;
    turnTo(c,Math.atan2(dx,dz),dt,8)
  }
  c.p.y=mix(c.p.y,g.to.y,Math.min(1,dt*9));
  if(d-s>.02)return false;
  c.p.copy(g.to);
  return true
}
const LEG={walk:walkLeg,swim:swimLeg,hatch:hatchLeg,off:offLeg};
/* The legs follow the floor: however somebody was moved, they take steps for exactly as far as they came, and for turning on the spot.
   So nobody can glide. x, z and yaw are from before */
function steps(c,x,z,yaw,dt){
  if(c.out||c.pose!='walk'&&c.pose!='stand')return;
  const d=Math.max(Math.hypot(c.p.x-x,c.p.z-z),Math.abs(angle(c.yaw-yaw))*.16);
  if(d>1)return; // put somewhere else out of sight
  if(c.pose=='stand'){
    if(d<.12*dt)return;
    c.pose='walk'
  }
  c.stride=(c.stride||0)+d;
  c.speed=d/dt
}
function travel(c,to,out){
  c.hide=false; // they may have been halfway through a door
  c.ride=null;
  const G1=[];
  // called away from a bed, a chair or a treadmill: off it first
  if(c.back){
    if(c.p.distanceTo(c.back)<4)G1.push({k:'off',to:c.back.clone()});else c.p.copy(c.back);
    c.back=null
  }
  if(!c.out&&!out)G1.push({k:'walk',to});
  else if(c.out&&out)G1.push({k:'swim',to});
  else{
    const s=c.out?to:c.p,h=nearHatch(s.x,s.z);
    if(!h){c.out=true;camp(c,c.p);G1.push({k:'swim',to:out?to:camp(c,new T.Vector3)})}
    else if(out)G1.push({k:'walk',to:doorIn(h,new T.Vector3)},{k:'hatch',h,out:true},{k:'swim',to});
    else G1.push({k:'swim',to:doorOut(h,new T.Vector3)},{k:'hatch',h,out:false},{k:'walk',to})
  }
  c.legs=G1
}

const short3=k=>1/(G.res[k]+8); // the less you have of something, the sooner they fetch it
const taken=(c,key)=>L.some(o=>o!=c&&o.task&&o.task.key==key);
const homeAt=()=>{const h=hatches()[0];return h?doorOut(h,v1):camp({i:0},v1)};

/* ---- the jobs ---- */
// enough food put by for everyone, so what is ripe can stay on the plant
const stocked=c=>{const[a,b]=c.role=='farm'?TUNE.stock:TUNE.store;return base.food>=a+b*L.length};
const JOBS=[
  {id:'farm',n:'Farming',get now(){const[p,a]=JOBS[0].plots();return`${p} of ${a} plots planted`},plots(){const A=base.it.filter(q=>ITEMS[q.t].grow||FISHFARM.isFarm(q));return[A.filter(q=>q.crop||FISHFARM.isFarm(q)).length,A.length]},t:'Put seeds from your base in every empty place, pick what is ripe and make it grow twice as fast. With enough food in store, ripe plants wait.',none:'Nothing to grow in yet. Place a plot, or build a fish farm.',room:()=>base.it.filter(q=>ITEMS[q.t].grow||FISHFARM.isFarm(q)).length,find(c){
    let b=null,bs=0;
    for(const q of base.it){
      const d=ITEMS[q.t];
      const fish=FISHFARM.ready(q);
      if(!d.grow&&!fish)continue;
      const key='farm'+Math.round(q.x*4)+','+Math.round(q.z*4)+','+Math.round(q.y);
      if(taken(c,key))continue;
      if(!fish&&FARMING.free(q,c))continue;
      const seed=!fish&&FARMING.holes(q,c),ripe=fish||seed||!q.crop||stage(q)>2;
      if(ripe&&!seed&&(fish||q.crop)&&stocked(c))continue;
      const s=(ripe?10:c.role=='farm'?2-q.age/CROPS[q.crop].time:0);
      if(s<=bs)continue;
      const w=Math.max(d.w,d.d)/2,p=q.out?new T.Vector3(q.x+Math.sin(q.r)*(d.d/2+.7),q.y+HIP+.2,q.z+Math.cos(q.r)*(d.d/2+.7)):standBy(q.x,q.z,q.y,w*.7+.3,q.r);
      if(!p)continue;
      bs=s;
      b={key,x:p.x,y:p.y,z:p.z,yaw:Math.atan2(q.x-p.x,q.z-p.z),out:!!q.out,pose:'bed',score:ripe?3:.4,text:fish?'Bringing in the fish':seed||!q.crop?'Planting':ripe?'Picking what\'s ready':'Looking after the plants',step(c,dt){
        if(!base.it.includes(q))return true;
        if(fish){
          if(c.t<2.5)return false;
          FISHFARM.collect(q,c);
          return true
        }
        if(!q.crop||seed&&FARMING.bare(q)){if(c.t<2)return false;SEEDS.hand(q);return true}
        if(stage(q)>2){
          if(c.t<2.5)return false;
          FARMING.pick(q);
          resHud();
          return true
        }
        if(POWER.on(q))FARMING.tend(q,dt*TUNE.tend);
        return c.t>20
      }}
    }
    return b
  }},
  {id:'mine',n:'Mining',quiet:1,now:'Mines dig twice as fast',t:'One person at each mine. It digs twice as fast.',none:'No mine yet. Build one from Mining.',room:()=>city.b.filter(b=>b.t=='mine').length,find(c){
    let b=null,bs=0;
    const h=homeAt();
    for(const m of city.b){
      if(m.t!='mine'||MINES.full(m)||taken(c,'mine'+m.id)||Math.hypot(m.x-h.x,m.z-h.z)>TUNE.far)continue;
      const k=MINES.kind(m);
      if(c.role!='mine'&&G.res[k]>TUNE.full)continue;
      const s=short3(k);
      if(s<=bs)continue;
      bs=s;
      const[x,y,z]=MINEKIT.STAND,co=Math.cos(m.r),si=Math.sin(m.r);
      b={key:'mine'+m.id,x:m.x+x*co+z*si,y:m.y+y+HIP,z:m.z-x*si+z*co,yaw:m.r+PI,out:true,pose:'desk',score:2,text:`Working the ${k} mine`,step(c,dt){
        if(!city.b.includes(m))return true;
        m.busy=.5;
        return c.t>TUNE.shift
      }}
    }
    return b
  }},
  {id:'dig',n:'Gathering',get now(){const k=['iron','sand','copper'].reduce((a,b)=>G.res[b]<G.res[a]?b:a);return G.res[k]>TUNE.plenty?'You have plenty of ore':`Least in store: ${G.res[k]} ${k}`},t:'Gather ore by hand, whatever you have least of, up to 60 of each.',room:()=>99,find(c){
    let b=null,bs=0;
    const h=homeAt(),pd=podB();
    for(const o of ores.L){
      if(!o.on||o.hp<=0||o.k=='glass'||G.res[o.k]>(c.role=='dig'?TUNE.plenty:TUNE.help))continue;
      const d=Math.hypot(o.x-h.x,o.z-h.z);
      // the lumps beside the pod, and any you are busy with, are yours
      if(d>80||pd&&Math.hypot(o.x-pd.x,o.z-pd.z)<13||D.on&&Math.hypot(o.x-D.p.x,o.z-D.p.z)<7||taken(c,'ore'+o.x+','+o.z))continue;
      const s=short3(o.k)/(16+(c.n?Math.hypot(o.x-c.p.x,o.z-c.p.z):d));
      if(s<=bs)continue;
      bs=s;
      b=o
    }
    if(!b)return null;
    const o=b,a=Math.atan2(h.x-o.x,h.z-o.z)+(hash(o.x,o.z)-.5),r=1.05+o.s*.4,x=o.x+Math.sin(a)*r,z=o.z+Math.cos(a)*r;
    return{key:'ore'+o.x+','+o.z,x,y:Math.max(o.y+1.15,H(x,z)+1.1),z,yaw:a+PI,out:true,pose:'cut',score:1,ore:o,text:`Digging ${o.k}`,step(c,dt){
      if(o.hp<=0||!o.on)return true;
      c.pick=(c.pick||0)+dt;
      if(c.pick<TUNE.dig)return false;
      c.pick=0;
      c.n++;
      c.total++;
      G.res[o.k]++;
      resHud();
      o.hp--;
      if(o.hp<=0){o.back=REGROW.time(o);ores.draw()}
      return o.hp<=0||c.n>=TUNE.trip
    }}
  }}
];
/* The jobs are shares of everybody, like 30% on the farm (Tyler, Jan 2 2027: "have like x% of colonists go to farming"), so new people fall in
   by themselves. share is that part, 0 to 1, and want how many people it comes to now */
function spread(){
  const n=L.length,V=JOBS.map(j=>({k:j.id,v:(share[j.id]||0)*n}));
  let left=Math.min(n,Math.round(V.reduce((a,q)=>a+q.v,0)+1e-6));
  for(const q of V)left-=want[q.k]=Math.floor(q.v+1e-6);
  for(const q of V.sort((a,b)=>b.v%1-a.v%1))if(left>0&&q.v-want[q.k]>1e-4){want[q.k]++;left--}
}
// one step more or less of a job: a tenth of everybody, or one person while there are fewer than ten
const part=id=>L.length<10?(want[id]||0)/Math.max(1,L.length):share[id]||0;
const spare=()=>Math.max(0,1-JOBS.reduce((a,j)=>a+part(j.id),0));
function shift(id,way){
  if(L.length<10)return assign(id,way);
  const v=part(id)*10,to=Math.min((way>0?Math.floor(v+1e-4)+1:Math.ceil(v-1e-4)-1)/10,part(id)+spare());
  if(to<-1e-4||Math.abs(to-part(id))<1e-4)return false;
  share[id]=Math.max(0,to);
  roles();
  return true
}
// hand out the jobs you asked for. Whoever already has one keeps it; everyone else helps where they are needed most
function roles(){
  spread();
  const left={...want};
  for(const c of L)if(left[c.role]>0)left[c.role]--;else c.role='';
  for(const j of JOBS)for(const c of L)if(!c.role&&left[j.id]>0){
    c.role=j.id;
    left[j.id]--;
    if(c.task&&c.task.job!=j.id&&c.task.job!='care'){c.task=null;c.legs=[];c.hide=false;c.t=99}
    c.think=0
  }
}
const free=()=>L.length-JOBS.reduce((n,j)=>n+(want[j.id]||0),0);
function assign(id,n){
  const v=(want[id]||0)+n;
  if(v<0||n>0&&free()<n)return false;
  want[id]=v;
  for(const j of JOBS)share[j.id]=(want[j.id]||0)/L.length;
  roles();
  return true
}
// someone whose own job has no work right now helps out elsewhere
function choose(c){
  const pick=J=>{
    let b=null;
    for(const j of J){
      const q=j.find(c);
      if(q&&(!b||q.score>b.score)){b=q;q.job=j.id}
    }
    return b
  };
  return c.role&&pick(JOBS.filter(j=>j.id==c.role))||pick(JOBS)||PASTIME.find(c) // with nothing to do: small things (pastime.js)
}

/* ---- what they do next ---- */
// the nearest first; another floor counts as further. of(q) is the piece of furniture, if q is something else
const nearest=(c,A,of=q=>q)=>{
  const d=q=>{const o=of(q);return Math.hypot(o.x-c.p.x,o.z-c.p.z)+Math.abs(o.y-c.p.y)*3};
  return A.map(q=>[d(q),q]).sort((a,b)=>a[0]-b[0]).map(a=>a[1])
};
function goHome(c,sleep){
  asking=c;
  c.task=null;
  c.t=0;
  c.home=true;
  const h=nearHatch(c.p.x,c.p.z);
  if(!h){c.spot=null;return travel(c,camp(c,new T.Vector3),true)}
  if(sleep){
    // a free place in any bed; a bunk bed has two (`beds` in furniture.js)
    for(const q of nearest(c,base.it.filter(q=>!q.out&&ITEMS[q.t].beds))){
      const b=ITEMS[q.t].beds.findIndex((_,i)=>!L.some(o=>o!=c&&o.spot&&o.spot.q==q&&o.spot.b==i)),p=b>=0&&standBy(q.x,q.z,q.y,.9,q.r);
      if(p){c.spot={q,b,pose:'sleep'};return travel(c,p,false)}
    }
  }
  // often beside someone who is standing about too, for a chat
  const pal=!sleep&&R()<.55&&STORIES.pal(c,L.filter(o=>o!=c&&o.p&&!o.out&&!o.mate&&!o.legs.length&&o.spot&&o.spot.pose=='stand')),by=pal&&standBy(pal.p.x,pal.p.z,pal.p.y,1.1,R()*6);
  if(by&&by.distanceTo(pal.p)<2){
    c.spot={pose:'stand',yaw:Math.atan2(pal.p.x-by.x,pal.p.z-by.z)};
    return travel(c,by,false)
  }
  // somewhere to be: beside a piece of furniture, or in the middle of the room
  const F=base.it.filter(q=>!q.out&&!q.link&&!ITEMS[q.t].flat&&!ITEMS[q.t].wall&&Math.abs(q.y-(h.m.y0+h.m.l*LV))<.3),q=F.length?F[R()*F.length|0]:null,[x,y,z]=cell(h);
  const w=q?Math.max(ITEMS[q.t].w,ITEMS[q.t].d)/2:0,p=(q&&standBy(q.x,q.z,q.y,w*.8+.3,R()*6))||standBy(x,z,y,.3+c.i*.5,c.i*2.1)||doorIn(h,new T.Vector3);
  c.spot={pose:sleep?'floor':'stand',yaw:q&&!sleep?Math.atan2(q.x-p.x,q.z-p.z):null};
  travel(c,p,false)
}
function settle(c,dt){
  const s=c.spot;
  c.speed=0;
  if(!s){c.pose=c.out?'swim':'stand';c.n=0;return}
  c.pose=s.pose;
  if(!c.out&&MANNERS.apart(c,dt)){
    c.pose='walk';
    c.speed=.6
  }
  if(s.q&&base.it.includes(s.q)){
    const q=s.q,l=.93,[x,y,z,ry=0]=ITEMS[q.t].beds[s.b],co=Math.cos(q.r),si=Math.sin(q.r);
    // where they get up again, whatever calls them
    if(!c.back)c.back=c.p.clone();
    v0.set(q.x+x*co+z*si,q.y+y,q.z-x*si+z*co);
    if(c.p.distanceTo(v0)>3)c.p.copy(v0);
    c.p.lerp(v0,Math.min(1,dt*6));
    turnTo(c,q.r+ry,dt,8); // ry: in a bed along the wall they lie across the piece
    c.lying=l
  }else if(s.q){
    c.spot={pose:'floor'};
    if(c.back)c.p.copy(c.back);
    c.back=null
  }else if(!c.out&&(c.sure=(c.sure||0)-dt)<0){
    // something was put where they stand, or they ended up on a chair: they step off it
    c.sure=1+R();
    // straight to the nearest spot with room round it. Looking for a way from the seat itself often finds none, and they stood there for good
    const p=!canStand(c.p.x,c.p.z,c.p.y)&&(step1(c.p)||standBy(c.p.x,c.p.z,c.p.y,.2,c.yaw));
    if(p)c.legs=[{k:c.p.distanceTo(p)<1.5?'off':'walk',to:p}]
  }
  else if(c.mate&&s.pose=='stand')turnTo(c,Math.atan2(c.mate.p.x-c.p.x,c.mate.p.z-c.p.z),dt,2.5);
  else if(s.yaw!=null)turnTo(c,s.yaw,dt,4)
}
function live(c,dt){
  asking=c;
  c.t+=dt;
  CARE.tick(c,dt);
  TOWN.tick(c,dt);
  // the tank comes first, whatever they are doing
  if(CARE.low(c)&&!c.home&&!(c.task&&c.task.job=='care')&&!(c.legs[0]&&c.legs[0].k=='hatch')){
    if(lit()&&hatches().length)return goHome(c,night());
    return start(c,CARE.find(c))
  }
  if(c.legs.length){
    const g=c.legs[0];
    if(LEG[g.k](c,g,dt)){c.legs.shift();c.t=0;c.pick=0}
    return
  }
  // their room was taken away: back to the water
  if(!c.out&&!(c.spot&&c.spot.q)&&!cellAt(c.p.x,c.p.y+.3,c.p.z)){c.task=null;c.out=true;c.p.y+=2;return goHome(c)}
  if(c.task){
    const k=c.task;
    c.speed=0;
    c.pose=k.pose;
    turnTo(c,k.yaw,dt);
    if(!k.out&&!c.out)MANNERS.apart(c,dt);
    if(k.out)c.p.lerp(v0.set(k.x,k.y,k.z),Math.min(1,dt*3));
    if(!k.step(c,dt))return;
    c.task=null;
    c.t=0;
    if(c.n&&c.n<TUNE.trip&&!night()){const q=choose(c);if(q&&q.out)return start(c,q)}
    return c.out||night()?goHome(c,night()):void(c.rest=2)
  }
  settle(c,dt);
  if(night()){if(!c.spot||c.spot.pose=='stand')goHome(c,true);return}
  if(c.t<(c.rest||0)||c.think>clock)return;
  c.think=clock+1.5+R();
  const up=c.spot&&c.spot.pose!='stand',q=CARE.find(c)||TOWN.find(c)||choose(c);
  if(q)return start(c,q);
  if(up||c.t>25)goHome(c)
}
function start(c,q){
  // out of bed first
  if(c.spot&&c.spot.q&&!c.back){const b=c.spot.q,p=standBy(b.x,b.z,b.y,.9,b.r);if(p)c.p.copy(p)}
  c.spot=null;
  c.home=false;
  c.task=q;
  c.t=0;
  c.rest=TUNE.rest+R()*4;
  travel(c,new T.Vector3(q.x,q.y,q.z),q.out)
}
const doing=c=>c.legs.some(g=>g.k!='walk')&&c.home?'Heading home':c.task?c.task.text:night()?'Getting some sleep':'Having a break';

/* ---- arriving, and every frame ---- */
const newOne=i=>({w:WHO[i],i,p:null,near:false,show:false,away:1e9,v:new T.Vector3,yaw:0,out:true,pose:'swim',legs:[],task:null,spot:null,n:0,t:0,rest:1+i%12*2,total:0,think:0,role:''});
const lit=()=>POWER.grids.some(g=>g.rooms&&g.on);
// a base with a way in, power, oxygen and water is ready for people
const runs=(g,t)=>g.own.some(t=='filter'?WATER.is:q=>q.t==t);
const works=()=>hatches().length>0&&POWER.grids.some(g=>g.rooms&&g.on&&runs(g,'filter')&&(G.easy||runs(g,'oxygen')));
// the first machine people need that is missing or has no power, or ''
const machine=()=>G.easy||works()?'':['oxygen',WATER.kind()].find(t=>!POWER.grids.some(g=>g.rooms&&g.on&&runs(g,t=='oxygen'?t:'filter')))||'';
// and before anybody asks to live there: food put by, and a free bed (guests.js)
const ready=()=>works()&&!GUESTS.lack();
// without the bell: they swim down. For tests
function arrive(){
  const h=hatches()[0];
  if(!h)return;
  here=true;
  L=WHO.slice(0,FIRST).map((_,i)=>newOne(i));
  roles();
  for(const c of L){
    doorOut(h,c.p=new T.Vector3);
    const a=Math.atan2(DX[h.d],DZ[h.d])+(c.i-1)*.35;
    c.p.x+=Math.sin(a)*(13+c.i*2);
    c.p.z+=Math.cos(a)*(13+c.i*2);
    c.p.y=Math.min(60,c.p.y+15+c.i*2);
    goHome(c)
  }
  SOUND.found();
  say(`Wren, Juno and Otto swam down to join you. They\'ll help where they\'re needed. ${coarse?'Tap the people button':'Press T'} to give them jobs.`);
  save()
}
// n people step out of the diving bell (bell.js). put(i) says where each of them stands and how they walk out
// who: their names in PEOPLE. Without it, the next ones in line
function land(n,first,put,who){
  if(first&&here)return;
  const from=L.length,ids=who||GUESTS.line(n);
  here=true;
  for(let i=0;i<ids.length;i++){
    const k=WHO.findIndex(w=>w.id==ids[i]);
    if(k<0||L.some(c=>c.i==k))continue;
    const c=newOne(k),q=put(i);
    L.push(c);
    q.place(c.p=new T.Vector3);
    c.yaw=q.yaw;
    c.pose='stand';
    c.task=q.task;
    c.case=8 // they put the suitcase down a little while after they are inside
  }
  roles();
  const N=L.slice(from).map(c=>c.w.n),names=N.length>1?N.slice(0,-1).join(', ')+' and '+N[N.length-1]:N[0];
  if(!N.length)return;
  SOUND.found();
  say(first?`${names} ${N.length>1?'have':'has'} come to live with you. They\'ll help where they\'re needed. ${coarse?'Tap the people button':'Press T'} to give them jobs.`:
    `${names} ${N.length>1?'have':'has'} come to live with you.`);
  save()
}
function place(c){ // after loading a game
  asking=c;
  const h=hatches()[0],p=h&&(standBy(h.i*CE,h.k*CE,sideY(h.m,h.d),.4+c.i*.45,c.i*2.1)||doorIn(h,new T.Vector3));
  c.p=new T.Vector3;
  c.out=!p;
  // a crowd starts all over town, not in one doorway
  if(p&&c.i>=FIRST){
    const F=base.it.filter(q=>!q.out&&!q.link&&!ITEMS[q.t].flat&&!ITEMS[q.t].wall),y0=h.m.y0;
    for(let n=0;n<6&&F.length;n++){
      const q=F[(c.i*37+n*101)%F.length],s=cellAt(q.x,q.y+.5,q.z)?.m.y0==y0&&standBy(q.x,q.z,q.y,Math.max(ITEMS[q.t].w,ITEMS[q.t].d)*.4+.3,c.i);
      if(!s)continue;
      p.copy(s);
      break
    }
  }
  if(p){c.p.copy(p);c.spot={pose:'stand'};c.pose='stand'}else camp(c,c.p)
}
function step(dt,t){
  if(!G.story){if(L.length)clearAll();return}
  clock+=dt;
  looks=0;
  for(let i=asks.length;i--;){const c=asks[i];if(!L.includes(c)||!c.legs[0]||c.legs[0].k!='walk'||c.legs[0].path)asks.splice(i,1)}
  if(!here){
    return
  }
  TOWN.step(dt);
  SPOTS.start(); // nobody builds while they take their turns
  for(const c of L)if(!c.p)place(c);
  // one new person's looks each frame, the closest first
  const next=CROWD.plan(L).find(c=>c.near&&!c.r);
  if(next&&made(next.w)){next.r=rig(next.w);next.r.fresh=next.r.idle=true}
  for(const c of L){
    const own=CROWD.time(c,dt);
    if(own){
      const{x,z}=c.p,yaw=c.yaw,t=Math.min(own,.1);
      live(c,t);
      steps(c,x,z,yaw,t)
    }
    if(!c.r)continue;
    const show=c.show&&!c.hide;
    c.r.g.visible=show;
    if(c.near&&!c.hide){
      wear(c.r,c.out);
      WARDROBE.step(c,clock)
    }
    if(!show){c.r.idle=true;FEEL.mate(c,clock);continue}
    const move=CROWD.pose(c,dt);
    if(!move)continue;
    if(c.r.skin)c.r.skin.body.far=CROWD.thin(c);
    pose(c,move,clock);
    // the cutting beam while they dig by hand
    const cut=c.pose=='cut'&&c.task&&c.task.ore&&!c.legs.length;
    c.r.tool.visible=c.pose=='cut';
    c.r.bowl.visible=c.pose=='eat'&&!c.task?.mug||c.pose=='sit'&&!!c.task?.bowl;
    c.r.mug.visible=(c.pose=='eat'||c.pose=='sit')&&!!c.task?.mug;
    c.r.lift(c.pose=='curl');
    if(c.case>0&&!c.out)c.case-=move;
    c.r.pack(c.case>0&&(c.out||c.pose=='walk'||c.pose=='stand'),c.i);
    CROWD.fresh(c.r);
    if(cut&&!c.beam){c.beam=new T.Mesh(beam.m.geometry,beam.m.material);c.beam.frustumCulled=false;scene.add(c.beam)}
    if(c.beam)c.beam.visible=!!cut;
    if(cut){
      c.r.tool.localToWorld(v0.set(0,0,.23));
      const o=c.task.ore;
      v1.set(o.x+Math.sin(clock*31)*.1,o.y+.4*o.s,o.z+Math.cos(clock*27)*.1);
      c.beam.position.copy(v0);
      c.beam.lookAt(v1);
      c.beam.scale.set(1,1,v0.distanceTo(v1));
      if(R()<dt*9)bubble(v1.x,v1.y,v1.z,1,.15)
    }
  }
  SPOTS.stop();
  for(const c of L)if(c.beam&&(c.pose!='cut'||!c.r.g.visible))c.beam.visible=false
}
function clearAll(){
  for(const c of L){
    if(c.r){
      scene.remove(c.r.g);
      // their joints and clothes would stay in the card's memory for good
      c.r.g.traverse(o=>{if(o.isSkinnedMesh)o.skeleton.dispose()});
      if(c.r.skin)CAST.gone(c.r.skin)
    }
    if(c.beam)scene.remove(c.beam)
  }
  L=[];
  here=false
}
NEAR.L.push(()=>{
  if(!STORIES.TUNE.talk)return null;
  let q=null;
  for(const c of L){
    if(!c.p||c.hide||!c.r||c.out==D.dry)continue;
    const v=NEAR.score(c.p.x,c.p.y+(c.out?.4:c.pose=='sleep'?.1:1.35),c.p.z,3.2);
    if(v>.88&&(!q||v>q.v))q={v,n:c.spot&&c.spot.pose=='sleep'?'':STORIES.label(c),f:()=>{GUIDE.note('met');turnTo(c,Math.atan2(D.p.x-c.p.x,D.p.z-c.p.z),1,9);c.talk=clock+STORIES.talk(c)}}
  }
  return q&&q.n?q:null
});

/* ---- the next thing to aim for: a mine, once air, water and food are there ---- */
function goal(w){
  if(G.dev||!here||city.b.some(b=>b.t=='mine')||Math.min(NEEDS.S.food,NEEDS.S.water)<NEEDS.TUNE.low)return null;
  return short('mine')?w('mine'):[`${coarse?'Tap Builder':`Press ${TOOLBAR.builderKey()} for your builder`}, then Mining: put a mine on the big sand deposit`,100]
}

// before they come: what the base still needs. Goes ahead of the other goals
// always: also in dev mode, for the first goals (guide.js)
function soon(w,always){
  // with the survival rules people are up to you: nothing asks for them, and a dock has its own goals (GUIDE, company)
  // somebody who asks is announced once and then waits on the people page for as long as it takes (Tyler, Jan 2 2027: "it keeps saying Mara wants to live here")
  if(GUESTS.ask.length)return null;
  if(G.craft&&!always)return GUESTS.busy||BELL.trip&&BELL.trip.n?[GUESTS.word(),110]:null;
  if(G.dev&&!always||here||!base.m.length||Math.min(NEEDS.S.food,NEEDS.S.water)<NEEDS.TUNE.low)return null;
  if(!POWER.grids.some(g=>g.rooms)||POWER.grids.some(g=>g.rooms&&!g.on))return null; // power comes first, SUPPORT and TOOLBAR say so
  const press=coarse?'Tap Builder':`Press ${TOOLBAR.builderKey()}`;
  if(!hatches().length)return[`${press}, then add a hatch to a room, so there is a way in`,100];
  if(GUESTS.busy||BELL.trip&&BELL.trip.n)return[GUESTS.word(),110];
  if(works()){
    if(TECH.no('pad'))return null;
    const no=GUESTS.lack();
    if(no)return[no,90];
    if(BELL.pads().length)return['Your base is ready for people. Somebody will ask to come soon',90];
    return short('pad')&&w?w('pad'):[`${press}, then For your people, Arrivals: put an arrivals dock on the seafloor near your base, so people can come`,100]
  }
  for(const[t,n]of[['oxygen','an oxygen generator'],[WATER.kind(),'a water filter']]){
    if(t=='oxygen'&&G.easy)continue;
    if(!base.it.some(t=='oxygen'?q=>q.t==t:WATER.is))return short(t)&&w?w(t):[`${press}, then Power and air, Life support: add ${n}, so people can live here`,100];
    if(!POWER.grids.some(g=>g.rooms&&runs(g,t=='oxygen'?t:'filter')))return[`Your ${PN(t).toLowerCase()} is too far from your rooms to share their power. Look at it with your builder and press R to move it closer`,80]
  }
  return null
}

/* ---- saves ---- */
const dumpC=()=>here?{co:{v:2,who:L.map(c=>c.w.id),tot:L.map(c=>c.total),nd:L.map(CARE.dump),want:{...want},sh:Object.fromEntries(Object.entries(share).map(([k,v])=>[k,+v.toFixed(3)]).filter(q=>q[1]))}}:{};
function loadC(s){
  clearAll();
  CARE.fresh();
  TOWN.load();
  want={};
  share={};
  const o=s.co;
  if(!o||!G.story)return;
  here=true;
  // saves go by place in the list. The eleventh of the first twelve is gone (Tyler), so whoever came after moves up
  const mine=k=>(o[k]||[]).filter((_,i)=>o.v>1||i!=10),tot=mine('tot'),nd=mine('nd');
  // a game from before you could choose has the first ones in the list
  const ids=o.who?o.who.map(id=>WHO.findIndex(w=>w.id==id)):null;
  L=ids?ids.map(k=>k<0?null:newOne(k)):WHO.slice(0,Math.max(FIRST,tot.length)).map((_,i)=>newOne(i));
  L.forEach((c,i)=>{
    if(!c)return;
    c.total=tot[i]||0;
    c.nd=CARE.load(nd[i])
  });
  L=L.filter(Boolean);
  for(const j of JOBS)want[j.id]=clamp(o.want&&o.want[j.id]|0,0,L.length);
  // a save from before the shares has only the numbers
  for(const j of JOBS)share[j.id]=o.sh?clamp(+o.sh[j.id]||0,0,1):want[j.id]/Math.max(1,L.length);
  roles()
}
// the rooms these people stand in moved: find their feet again
function settleIn(who){
  for(const c of who){
    c.legs=[];
    c.hide=false;
    if(!hatches().length||!cellAt(c.p.x,c.p.y+.6,c.p.z))place(c);
    goHome(c)
  }
}
return{start,nearest,night,land,MOST:WHO.length,settle:settleIn,standBy,route,TUNE,JOBS,step,goal,soon,ready,machine,runs:t=>POWER.grids.some(g=>g.rooms&&runs(g,t)),doing,roles,free,assign,shift,part,spare,arrive,dump:dumpC,load:loadC,get L(){return L},get want(){return want},get here(){return here},get clock(){return clock}}
})();
