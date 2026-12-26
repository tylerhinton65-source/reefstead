/* ---------- Colonists: three people who move in once a base has power, oxygen and water, and help where they are needed ----------
   Survival only. By day each takes a task from JOBS and does it. What they get goes straight into your stores.
   At night they sleep, in a bed if there is a free one. They eat, drink and get air by themselves (care.js) and can't be hurt.
   A job is {id,n,t,room,find(c)}. n and t are its name and what it does, room() is how many people it has work for. find returns the best task for that person right now, or null:
     {key,x,y,z,yaw,out,pose,text,score,step(c,dt)}   key: one person per key. out: in the sea or in a room.
     step runs while they are there and returns true when the task is done. text is what they say they are doing.
   Another building can offer work with COLONY.JOBS.push({...}). Saved as `co`. */
const COLONY=(()=>{
const TUNE={
  wait:12,      // seconds from when the base is ready until they arrive
  swim:3.3,     // metres a second
  walk:1.35,
  trip:10,      // pieces they dig by hand before heading home
  dig:4,        // seconds for one piece by hand
  shift:75,     // longest stay at one task before heading home
  rest:7,       // seconds at home between trips
  far:170,      // how far from home they will work
  tend:1        // extra growing speed while someone looks after a bed
};
const {WHO,HIP,AT}=PEOPLE;
let L=[],want={},here=false,timer=0,clock=0;
const v0=new T.Vector3,v1=new T.Vector3;
const night=()=>city.time<.2||city.time>.78;

/* ---- the model: joints that ease from one pose to the next ---- */
const geos={},inside={};
// the same shape marked as indoors, so sunlight ripples stay outside
function dry(g){
  if(!inside[g.uuid]){
    const q=new T.BufferGeometry,m=g.attributes.mk.array.slice();
    for(let i=2;i<m.length;i+=3)m[i]=-1-Math.abs(m[i]);
    for(const n in g.attributes)q.setAttribute(n,n=='mk'?new T.BufferAttribute(m,3):g.attributes[n]);
    q.setIndex(g.index);
    q.boundingSphere=g.boundingSphere;
    inside[g.uuid]=q
  }
  return inside[g.uuid]
}
// one part a frame, so meeting them never holds up the game. True when this person is ready to show
function made(w){
  const Q=geos[w.id]=geos[w.id]||{};
  for(const n in PEOPLE.make){
    if(n in Q)continue;
    const k=PEOPLE.make[n](w);
    Q[n]=k?k.geo():null;
    if(n=='gear')Q.glass=k.glass();
    return false
  }
  return true
}
function rig(w){
  const Q=geos[w.id],g=new T.Group,j={},all=[];
  const mesh=(geo,p)=>{const m=new T.Mesh(geo,mHull);m.userData.wet=geo;m.receiveShadow=true;all.push(m);p.add(m);return m};
  const joint=(n,p,x,y,z)=>{const o=j[n]=new T.Group;o.position.set(x,y,z);o.rotation.order='YXZ';p.add(o);return o};
  g.rotation.order='YXZ';
  mesh(Q.body,g);
  const gear=new T.Group;
  mesh(Q.gear,gear);
  const gl=new T.Mesh(Q.glass,mGlass);
  gl.renderOrder=2;
  gear.add(gl);
  g.add(gear);
  const fins=[];
  for(const s of[-1,1]){
    const e=s<0?'R':'L',a=joint('arm'+e,g,AT.shoulder[0]*s,AT.shoulder[1],AT.shoulder[2]);
    mesh(Q.arm,a);
    mesh(Q['fore'+e],joint('elbow'+e,a,0,AT.elbow,0));
    const h=joint('leg'+e,g,AT.hip[0]*s,AT.hip[1],0);
    mesh(Q.thigh,h);
    const k=joint('knee'+e,h,0,AT.knee,0);
    mesh(Q.shin,k);
    const f=joint('foot'+e,k,0,AT.ankle,0);
    mesh(Q.boot,f);
    fins.push(mesh(Q.fin,f))
  }
  const tool=NEEDS.model();
  tool.scale.setScalar(.75);
  tool.position.set(0,-.3,.09);
  tool.rotation.x=PI/2;
  tool.visible=false;
  tool.traverse(o=>{o.castShadow=false});
  j.elbowR.add(tool);
  const[bowl,mug]=dishes();
  bowl.visible=mug.visible=false;
  j.elbowL.add(bowl);
  j.elbowR.add(mug);
  g.visible=false;
  scene.add(g);
  return{g,j,all,gear,fins,tool,bowl,mug,wet:true,a:{}}
}
// a bowl of greens for meals and a mug for a drink
let dishGeo=null;
function dishes(){
  if(!dishGeo){
    const k=new Kit,m=new Kit;
    k.indoor=m.indoor=true;
    k.la([[0,0],[.04,0],[.044,.01],[.072,.042],[.078,.064],[.072,.064],[.063,.042],[0,.026]],0,0,0,'#e9efe9',0,28);
    for(let i=0;i<9;i++)k.sp(.019,Math.sin(i*2.4)*.042*(i%3)/2,.053,Math.cos(i*2.4)*.042*(i%3)/2,i%3?'#8fc24c':'#d9402f',0,1.2,.7,1,10);
    m.la([[0,0],[.032,0],[.036,.008],[.036,.09],[.031,.09],[.031,.012],[0,.012]],0,0,0,'#ff9b7d',0,24);
    m.to(.024,.006,.045,.045,0,'#ff9b7d',0,0);
    dishGeo=[k.geo(),m.geo()]
  }
  const[a,b]=dishGeo.map(g=>new T.Mesh(g,mHull));
  a.position.set(-.02,-.31,.03);
  a.rotation.x=1.8;
  b.position.set(.03,-.32,.02);
  b.rotation.x=1.9;
  return[a,b]
}
function wear(r,wet){
  if(r.wet==wet)return;
  r.wet=wet;
  r.gear.visible=wet;
  for(const f of r.fins)f.visible=wet;
  for(const m of r.all)m.geometry=wet?m.userData.wet:dry(m.userData.wet)
}
// angles for each pose: arm, elbow, leg, knee, foot for L and R, then how far the body leans and how high the hips are
function pose(c,dt){
  const t=clock+c.i*1.7,r=c.r,q={aL:.06,aR:.06,oL:.12,oR:.12,eL:-.2,eR:-.2,lL:0,lR:0,kL:.03,kR:.03,fL:0,fR:0,lean:0,up:HIP},w=c.stride||0,go=clamp((c.speed||0)/(c.out?2:1),0,1);
  let p=c.pose;
  if(p=='swim'){
    const f=Math.sin(t*(3+go*3.5)),k=.12+.2*go,up=.5+.5*Math.sin(t*1.7);
    q.lean=mix(.25,1.28,go);
    q.lL=f*k;q.lR=-f*k;
    q.kL=.2+k*Math.max(0,-Math.sin(t*(3+go*3.5)-.9));q.kR=.2+k*Math.max(0,Math.sin(t*(3+go*3.5)-.9));
    q.fL=q.fR=1.15;
    q.aL=q.aR=mix(-.5-.25*up,.25+.1*up,go);
    q.oL=q.oR=mix(.55+.25*up,.22,go);
    q.eL=q.eR=mix(-.55,-.25,go)
  }else if(p=='walk'&&go>.05){
    const f=Math.sin(w*3.9);
    q.lL=-f*.52*go;q.lR=f*.52*go;
    q.kL=.08+Math.max(0,Math.sin(w*3.9-1.9))*.75*go;q.kR=.08+Math.max(0,-Math.sin(w*3.9-1.9))*.75*go;
    q.aL=f*.4*go;q.aR=-f*.4*go;
    q.eL=q.eR=-.35;
    q.lean=.04;
    q.up-=.02*Math.abs(f)
  }else if(p=='desk'){
    q.aL=-.85+.1*Math.sin(t*2.1);q.aR=-.95+.16*Math.sin(t*2.7+1);
    q.eL=-.6;q.eR=-.55-.15*Math.sin(t*2.7);
    q.oL=q.oR=.1;q.lean=.08
  }else if(p=='eat'){ // a bowl in the left hand, the right one going up to the mouth and back
    const u=ss(-.2,.8,Math.sin(t*2.3));
    q.aL=-.55;q.eL=-1.25;q.oL=-.05;
    q.aR=mix(-.55,-.95,u);q.eR=mix(-1.3,-2.05,u);q.oR=mix(-.25,-.62,u);q.lean=.03
  }else if(p=='bed'){ // tending plants, bent a little forward
    q.aL=-.75+.15*Math.sin(t*1.6);q.aR=-.85+.2*Math.sin(t*2.2+2);
    q.eL=-.7;q.eR=-.6;q.lean=.28;q.lL=q.lR=-.26
  }else if(p=='cut'){
    q.lean=.35;q.aR=-1.45+.05*Math.sin(t*6);q.eR=-.15;q.oR=0;q.aL=-.5;q.oL=.5;q.eL=-.6;
    q.lL=.1+.1*Math.sin(t*2.4);q.lR=.1-.1*Math.sin(t*2.4);q.kL=q.kR=.45;q.fL=q.fR=.9
  }else if(p=='floor'){
    // knees up, feet flat on the floor, arms resting on the knees
    q.up=.13;q.lL=q.lR=-2.06;q.kL=q.kR=1.29;q.fL=q.fR=.89;q.oL=q.oR=.08;q.aL=q.aR=-.92;q.eL=q.eR=-.45;q.lean=-.12+.012*Math.sin(t)
  }else if(p=='sleep'){
    q.lean=-PI/2;q.up=.13;q.aL=q.aR=0;q.oL=q.oR=.14;q.eL=q.eR=-.15;q.lL=q.lR=0
  }else{
    q.aL+=.03*Math.sin(t*1.1);q.aR-=.03*Math.sin(t*1.1);q.up-=.004*Math.sin(t*1.6)
  }
  const a=r.a,k=a.up==null||p=='sleep'?1:Math.min(1,dt*(p=='walk'?14:6));
  for(const n in q)a[n]=mix(a[n]??q[n],q[n],k);
  for(const e of['L','R']){
    const s=e=='L'?1:-1,J=r.j;
    J['arm'+e].rotation.set(a['a'+e],0,a['o'+e]*s);
    J['elbow'+e].rotation.x=a['e'+e];
    J['leg'+e].rotation.set(a['l'+e],0,.03*s);
    J['knee'+e].rotation.x=a['k'+e];
    J['foot'+e].rotation.x=a['f'+e]
  }
  r.g.position.copy(c.p);
  if(!c.out){
    // the lower foot never goes under the floor, not even halfway into sitting down
    const foot=e=>.05-AT.hip[1]*Math.cos(a.lean)-AT.knee*Math.cos(a.lean+a['l'+e])-AT.ankle*Math.cos(a.lean+a['l'+e]+a['k'+e]);
    r.g.position.y+=Math.max(a.up,p=='sleep'?0:foot('L'),p=='sleep'?0:foot('R'))
  }
  else if(p=='desk')r.g.position.y+=0;
  r.g.rotation.set(a.lean,c.yaw,0)
}

/* ---- where home is: the hatches, and spots to stand on indoors ---- */
const hatches=()=>base.m.flatMap(m=>cellsOf(m).flatMap(([i,k])=>[0,1,2,3].filter(d=>edge(m,i,k,d)=='hatch'&&!MONO.door({m,i,k,d})).map(d=>({m,i,k,d}))));
const cell=h=>[h.i*CE,sideY(h.m,h.d),h.k*CE];
function doorIn(h,v){const[x,y,z]=cell(h),s=hatchOff(h.m,h.i,h.k)[0];return v.set(x+DX[h.d]*s,y,z+DZ[h.d]*s)}
function doorOut(h,v){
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
function standBy(x,z,y,r=.3,face){
  for(;r<2.6;r+=.2)for(let i=0;i<12;i++){
    const a=i*PI/6+(face||0),X=x+Math.sin(a)*r,Z=z+Math.cos(a)*r;
    if(cellAt(X,y+.3,Z)&&canStand(X,Z,y))return new T.Vector3(X,y,Z)
  }
  return null
}

/* ---- walking indoors: look for a way a few steps at a time, so it never holds up a frame ---- */
const clear=(a,b,y)=>{
  const d=Math.hypot(b.x-a.x,b.z-a.z),n=Math.ceil(d/.16);
  for(let i=1;i<=n;i++)if(!canStand(mix(a.x,b.x,i/n),mix(a.z,b.z,i/n),y))return false;
  return!railing(a.x,a.z,b.x,b.z,y)
};
function* seek(a,b){
  const ST=.4,open=[{x:a.x,y:a.y,z:a.z,g:0,f:0,up:null}],seen=new Set;
  let n=0;
  while(open.length&&n<5000){
    let m=0;
    for(let i=1;i<open.length;i++)if(open[i].f<open[m].f)m=i;
    const q=open.splice(m,1)[0],id=Math.round((q.x-a.x)/ST)+','+Math.round((q.z-a.z)/ST)+','+Math.round(q.y/1.1);
    if(seen.has(id))continue;
    seen.add(id);
    if(++n%50==0)yield null;
    if(Math.hypot(q.x-b.x,q.z-b.z)<.5&&Math.abs(q.y-b.y)<.9){
      const P=[b.clone()];
      for(let o=q;o;o=o.up)P.unshift(new T.Vector3(o.x,o.y,o.z));
      // cut the corners where the floor is flat and free
      const W=[P[0]];
      for(let i=0;i<P.length-1;){
        let j=i+1;
        for(let e=Math.min(P.length-1,i+16);e>j;e--)if(Math.abs(P[e].y-P[i].y)<.03&&clear(P[i],P[e],P[i].y)){j=e;break}
        W.push(P[j]);
        i=j
      }
      return W
    }
    for(let i=0;i<8;i++){
      const s=i%2?ST*1.4142:ST,X=q.x+DIR[i][0]*ST,Z=q.z+DIR[i][1]*ST;
      if(!canStand(X,Z,q.y)||railing(q.x,q.z,X,Z,q.y))continue;
      const Y=floorAt(X,Z,q.y);
      if(Y==null)continue;
      const g=q.g+s;
      open.push({x:X,y:Y,z:Z,g,f:g+Math.hypot(X-b.x,Z-b.z)+Math.abs(Y-b.y),up:q})
    }
  }
  return[]
}
const DIR=[[0,1],[1,1],[1,0],[1,-1],[0,-1],[-1,-1],[-1,0],[-1,1]];
const turnTo=(c,yaw,dt,s=5)=>{c.yaw+=angle(yaw-c.yaw)*Math.min(1,dt*s)};
function walkLeg(c,g,dt){
  if(!g.path){
    if(!g.find)g.find=seek(c.p,g.to);
    const q=g.find.next();
    c.speed=0;
    if(!q.done)return false;
    // no way to walk there (a ladder, or a room of its own): they are simply there
    if(!q.value.length){c.p.copy(g.to);return true}
    g.path=q.value;
    g.i=1
  }
  c.pose='walk';
  const to=g.path[g.i];
  if(!to)return true;
  const dx=to.x-c.p.x,dz=to.z-c.p.z,d=Math.hypot(dx,dz);
  // wait a moment if you are in the way
  if(D.on&&D.dry&&d>.01&&(c.held||0)<2.5&&Math.abs(D.feet-c.p.y)<1){
    const X=D.p.x-c.p.x,Z=D.p.z-c.p.z,l=Math.hypot(X,Z);
    if(l<.95&&(X*dx+Z*dz)/(l*d)>.3){c.held=(c.held||0)+dt;c.speed=0;return false}
  }
  c.held=Math.max(0,(c.held||0)-dt*.3);
  c.speed=TUNE.walk;
  const s=Math.min(d,TUNE.walk*dt);
  if(d>.01){c.p.x+=dx/d*s;c.p.z+=dz/d*s;turnTo(c,Math.atan2(dx,dz),dt,8)}
  c.stride=(c.stride||0)+s;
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
  if(g.best==null||all<g.best-.5){g.best=all;g.stall=0}else if((g.stall=(g.stall||0)+dt)>7){
    g.stall=0;
    g.best=all;
    g.lift=(g.lift||0)+7;
    if(g.lift>21){p.copy(to);return true}
  }
  let y=to.y;
  if(h>4.5||g.lift&&h>2.5){
    y=Math.max(H(p.x,p.z),H(p.x+ux*3,p.z+uz*3),H(p.x+ux*6,p.z+uz*6))+2.4+(g.lift||0);
    for(const s of[0,4]){
      const X=p.x+ux*s,Z=p.z+uz*s;
      for(const b of feetL)if(Math.hypot(b.x-X,b.z-Z)<b.r+1.6)y=Math.max(y,b.y+b.h+1.4);
      for(const b of city.b)if(TYPES[b.t].h<9&&Math.hypot(b.x-X,b.z-Z)<TYPES[b.t].r+1.2)y=Math.max(y,b.y+TYPES[b.t].h+1)
    }
    y=mix(Math.max(y,to.y),to.y,ss(9,4.5,h))
  }
  const v=TUNE.swim*clamp(all/2.2,.22,1),e=clamp((y-p.y)*1.1,-2.6,2.6),k=Math.min(1,dt*2.6);
  c.v.x=mix(c.v.x,ux*v,k);
  c.v.z=mix(c.v.z,uz*v,k);
  c.v.y=mix(c.v.y,h<1?clamp((to.y-p.y)*2,-2,2):e,k);
  p.addScaledVector(c.v,dt);
  if(h>4.5){push(p,.45);rocks(p);WILDS.push(p,.35)}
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
// through the hatch: out of sight for a moment, as it is for you
function hatchLeg(c,g,dt){
  if(!g.t){
    if(D.on&&c.p.distanceTo(D.p)<16)SOUND.door();
    if(c.out)bubble(c.p.x,c.p.y,c.p.z,8,.4)
  }
  g.t=(g.t||0)+dt;
  c.hide=true;
  if(g.t<.9)return false;
  c.hide=false;
  c.out=g.out;
  c.v.set(0,0,0);
  if(g.out)doorOut(g.h,c.p);else doorIn(g.h,c.p);
  c.yaw=Math.atan2(DX[g.h.d],DZ[g.h.d])+(g.out?0:PI);
  c.pose=g.out?'swim':'walk';
  if(!g.out)c.n=0;
  return true
}
const LEG={walk:walkLeg,swim:swimLeg,hatch:hatchLeg};
function travel(c,to,out){
  const G1=[];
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
const JOBS=[
  {id:'build',n:'Build',t:'Swim to the outlines you place and build them.',none:'Nothing to build right now.',room:()=>SITES.all().length*2,find(c){
    let b=null,bd=TUNE.far;
    for(const s of SITES.all()){
      const q=SITES.box(s),d=Math.hypot(q.x-c.p.x,q.z-c.p.z);
      if(d<bd&&SITES.ready(s)&&!taken(c,'site'+q.x+','+q.z+','+q.y)){bd=d;b=s}
    }
    if(!b)return null;
    // in the open water beside it, on the side they come from
    const q=SITES.box(b),n=Math.atan2(c.p.x-q.x,c.p.z-q.z);
    let x,z;
    for(const t of[0,.7,-.7,1.4,-1.4,2.1,-2.1,3.1]){
      const a=n+t,r=Math.hypot(q.w,q.d)+1.6;
      x=q.x+Math.sin(a)*r;
      z=q.z+Math.cos(a)*r;
      if(!feetL.some(f=>Math.hypot(f.x-x,f.z-z)<f.r+.4)&&!city.b.some(f=>Math.hypot(f.x-x,f.z-z)<TYPES[f.t].r+.4))break
    }
    const y=Math.max(H(x,z)+1.2,Math.min(q.y+1.6,H(x,z)+6)),ore={x:q.x+(x-q.x)*.35,y:q.y+1,z:q.z+(z-q.z)*.35,s:1};
    return{key:'site'+q.x+','+q.z+','+q.y,x,y,z,yaw:Math.atan2(q.x-x,q.z-z),out:true,pose:'cut',score:6,ore,text:`Building the ${SITES.name(b).toLowerCase()}`,step:(c,dt)=>SITES.work(b,dt)}
  }},
  {id:'farm',n:'Farm',t:'Pick, plant again and look after the plants, so they grow twice as fast.',none:'Nothing to grow in yet. Build a farm dome or a grow bed.',room:()=>base.it.filter(q=>ITEMS[q.t].grow).length,find(c){
    let b=null,bs=0;
    for(const q of base.it){
      const d=ITEMS[q.t];
      if(!d.grow)continue;
      const key='farm'+Math.round(q.x*4)+','+Math.round(q.z*4)+','+Math.round(q.y);
      if(taken(c,key))continue;
      const ripe=!q.crop||stage(q)>2,s=(ripe?10:c.role=='farm'?2-q.age/CROPS[q.crop].time:0);
      if(s<=bs)continue;
      const w=Math.max(d.w,d.d)/2,p=q.out?new T.Vector3(q.x+Math.sin(q.r)*(d.d/2+.7),q.y+HIP+.2,q.z+Math.cos(q.r)*(d.d/2+.7)):standBy(q.x,q.z,q.y,w*.7+.3,q.r);
      if(!p)continue;
      bs=s;
      b={key,x:p.x,y:p.y,z:p.z,yaw:Math.atan2(q.x-p.x,q.z-p.z),out:!!q.out,pose:'bed',score:ripe?3:.4,text:ripe?'Picking what\'s ready':'Looking after the plants',step(c,dt){
        if(!base.it.includes(q))return true;
        if(!q.crop){if(c.t<2)return false;q.crop=ITEMS[q.t].tree?'orange':'lettuce';q.age=0;showCrop(q);return true}
        if(stage(q)>2){
          if(c.t<2.5)return false;
          const n=yieldOf(q);
          base.food+=n;
          q.age=CROPS[q.crop].back||0;
          showCrop(q);
          if(D.on&&c.p.distanceTo(D.p)<12){got(`${c.w.n} picked ${n} food`);SOUND.pick()}
          resHud();
          return true
        }
        if(POWER.on(q))q.age=Math.min(CROPS[q.crop].time,q.age+dt*TUNE.tend);
        return c.t>20
      }}
    }
    return b
  }},
  {id:'mine',n:'Mine',t:'One person at each mine. It digs twice as fast.',none:'No mine yet. Build one from Mining.',room:()=>city.b.filter(b=>b.t=='mine').length,find(c){
    let b=null,bs=0;
    const h=homeAt();
    for(const m of city.b){
      if(m.t!='mine'||taken(c,'mine'+m.id)||Math.hypot(m.x-h.x,m.z-h.z)>TUNE.far)continue;
      const k=MINES.kind(m);
      if(c.role!='mine'&&G.res[k]>300)continue;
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
  {id:'dig',n:'Gather',t:'Cut ore by hand, whatever you have least of.',room:()=>99,find(c){
    let b=null,bs=0;
    const h=homeAt(),pd=podB();
    for(const o of ores.L){
      if(!o.on||o.hp<=0||c.role!='dig'&&G.res[o.k]>30)continue;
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
      if(o.hp<=0){o.back=240;ores.draw()}
      return o.hp<=0||c.n>=TUNE.trip
    }}
  }}
];
// hand out the jobs you asked for. Whoever already has one keeps it; everyone else helps where they are needed most
function roles(){
  const left={...want};
  for(const c of L)if(left[c.role]>0)left[c.role]--;else c.role='';
  for(const j of JOBS)for(const c of L)if(!c.role&&left[j.id]>0){
    c.role=j.id;
    left[j.id]--;
    if(c.task&&c.task.job!=j.id&&c.task.job!='care'){c.task=null;c.legs=[];c.hide=false;c.t=99}
    c.think=0
  }
}
// something new to build: whoever is free drops what they are doing
function call(){
  if(night())return;
  for(const c of L)if(!c.role||c.role=='build'){
    if(c.task&&(c.task.job=='build'||c.task.job=='care'))continue;
    if(c.task){c.task=null;c.legs=[];c.hide=false}
    c.t=99;
    c.think=0
  }
}
const free=()=>L.length-JOBS.reduce((n,j)=>n+(want[j.id]||0),0);
function assign(id,n){
  const v=(want[id]||0)+n;
  if(v<0||n>0&&free()<n)return false;
  want[id]=v;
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
  return c.role&&pick(JOBS.filter(j=>j.id==c.role))||pick(JOBS)
}

/* ---- what they do next ---- */
function goHome(c,sleep){
  c.task=null;
  c.t=0;
  c.home=true;
  const h=nearHatch(c.p.x,c.p.z);
  if(!h){c.spot=null;return travel(c,camp(c,new T.Vector3),true)}
  if(sleep){
    // a free place in any bed; a bunk bed has two (`beds` in furniture.js)
    for(const q of base.it){
      if(q.out||!ITEMS[q.t].beds)continue;
      const b=ITEMS[q.t].beds.findIndex((_,i)=>!L.some(o=>o!=c&&o.spot&&o.spot.q==q&&o.spot.b==i)),p=b>=0&&standBy(q.x,q.z,q.y,.9,q.r);
      if(p){c.spot={q,b,pose:'sleep'};return travel(c,p,false)}
    }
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
  if(!s){c.pose='swim';c.n=0;return}
  c.pose=s.pose;
  if(s.q&&base.it.includes(s.q)){
    const q=s.q,l=.93,[x,y,z]=ITEMS[q.t].beds[s.b],co=Math.cos(q.r),si=Math.sin(q.r);
    c.p.set(q.x+x*co+z*si,q.y+y,q.z-x*si+z*co);
    c.yaw=q.r;
    c.lying=l
  }else if(s.q)c.spot={pose:'floor'};
  else if(s.yaw!=null)turnTo(c,s.yaw,dt,4)
}
function live(c,dt){
  c.t+=dt;
  CARE.tick(c,dt);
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
  const up=c.spot&&c.spot.pose!='stand',q=CARE.find(c)||choose(c);
  if(q)return start(c,q);
  if(up||c.t>25)goHome(c)
}
function start(c,q){
  // out of bed first
  if(c.spot&&c.spot.q){const b=c.spot.q,p=standBy(b.x,b.z,b.y,.9,b.r);if(p)c.p.copy(p)}
  c.spot=null;
  c.home=false;
  c.task=q;
  c.t=0;
  c.rest=TUNE.rest+R()*4;
  travel(c,new T.Vector3(q.x,q.y,q.z),q.out)
}
const doing=c=>c.legs.some(g=>g.k!='walk')&&c.home?'Heading home':c.task?c.task.text:night()?'Getting some sleep':'Having a break';

/* ---- arriving, and every frame ---- */
const newOne=i=>({w:WHO[i],i,p:null,v:new T.Vector3,yaw:0,out:true,pose:'swim',legs:[],task:null,spot:null,n:0,t:0,rest:1+i*2,total:0,think:0,role:''});
const lit=()=>POWER.grids.some(g=>g.rooms&&g.on);
// a base with a way in, power, oxygen and water is ready for people
const runs=(g,t)=>g.own.some(q=>q.t==t);
const ready=()=>hatches().length>0&&POWER.grids.some(g=>g.rooms&&g.on&&runs(g,'filter')&&(G.easy||runs(g,'oxygen')));
function arrive(){
  const h=hatches()[0];
  if(!h)return;
  here=true;
  L=WHO.map((_,i)=>newOne(i));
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
function place(c){ // after loading a game
  const h=hatches()[0],p=h&&(standBy(h.i*CE,h.k*CE,sideY(h.m,h.d),.4+c.i*.45,c.i*2.1)||doorIn(h,new T.Vector3));
  c.p=new T.Vector3;
  c.out=!p;
  if(p){c.p.copy(p);c.spot={pose:'stand'};c.pose='stand'}else camp(c,c.p)
}
function step(dt,t){
  if(!G.story){if(L.length)clearAll();return}
  clock+=dt;
  if(!here){
    if(menuUp||!D.on||night()||!ready()){timer=0;return}
    WHO.every(made);
    if((timer+=dt)>TUNE.wait)arrive();
    return
  }
  const see=coarse?45:75;
  let room=true; // for one new part this frame
  for(const c of L){
    if(!c.p)place(c);
    live(c,Math.min(dt,.1));
    const d=c.p.distanceTo(cam.position),show=!c.hide&&d<see;
    if(show&&!c.r&&room&&(room=made(c.w)))c.r=rig(c.w);
    if(!c.r)continue;
    c.r.g.visible=show;
    if(!show)continue;
    wear(c.r,c.out);
    pose(c,dt);
    // the cutting beam while they dig by hand
    const cut=c.pose=='cut'&&c.task&&c.task.ore&&!c.legs.length;
    c.r.tool.visible=c.pose=='cut';
    c.r.bowl.visible=c.pose=='eat'&&!c.task?.mug;
    c.r.mug.visible=c.pose=='eat'&&!!c.task?.mug;
    if(cut&&!c.beam){c.beam=new T.Mesh(beam.m.geometry,beam.m.material);c.beam.frustumCulled=false;scene.add(c.beam)}
    if(c.beam)c.beam.visible=!!cut;
    if(cut){
      c.r.g.updateMatrixWorld(true);
      c.r.tool.localToWorld(v0.set(0,0,.23));
      const o=c.task.ore;
      v1.set(o.x+Math.sin(clock*31)*.1,o.y+.4*o.s,o.z+Math.cos(clock*27)*.1);
      c.beam.position.copy(v0);
      c.beam.lookAt(v1);
      c.beam.scale.set(1,1,v0.distanceTo(v1));
      if(R()<dt*9)bubble(v1.x,v1.y,v1.z,1,.15)
    }
  }
  for(const c of L)if(c.beam&&(c.pose!='cut'||!c.r.g.visible))c.beam.visible=false
}
function clearAll(){
  for(const c of L){if(c.r)scene.remove(c.r.g);if(c.beam)scene.remove(c.beam)}
  L=[];
  here=false;
  timer=0
}
NEAR.L.push(()=>{
  let q=null;
  for(const c of L){
    if(!c.p||c.hide||!c.r||c.out==D.dry)continue;
    const v=NEAR.score(c.p.x,c.p.y+(c.out?.4:c.pose=='sleep'?.1:1.35),c.p.z,3.2);
    if(v>.88&&(!q||v>q.v))q={v,n:c.spot&&c.spot.pose=='sleep'?'':`Talk to ${c.w.n}`,f:()=>{turnTo(c,Math.atan2(D.p.x-c.p.x,D.p.z-c.p.z),1,9);say(`${c.w.n}: ${doing(c)}.${CARE.mood(c)}`)}}
  }
  return q&&q.n?q:null
});

/* ---- the next thing to aim for: a mine, once air, water and food are there ---- */
function goal(w){
  if(G.dev||!here||city.b.some(b=>b.t=='mine')||Math.min(NEEDS.S.food,NEEDS.S.water)<NEEDS.TUNE.low)return null;
  return short('mine')?w('mine'):[`${coarse?'Tap Builder':`Press ${TOOLBAR.builderKey()} for your builder`}, then Mining: put a mine on the big sand deposit`,100]
}

// before they come: what the base still needs. Goes ahead of the other goals
function soon(w){
  if(G.dev||here||!base.m.length||Math.min(NEEDS.S.food,NEEDS.S.water)<NEEDS.TUNE.low)return null;
  if(!POWER.grids.some(g=>g.rooms)||POWER.grids.some(g=>g.rooms&&!g.on))return null; // power comes first, SUPPORT and TOOLBAR say so
  const press=coarse?'Tap Builder':`Press ${TOOLBAR.builderKey()}`;
  if(!hatches().length)return[`${press}, then add a hatch to a room, so there is a way in`,100];
  if(ready())return[night()?'Your base is ready for people. They\'ll swim down in the morning':'Your base is ready. People are on their way down',100];
  for(const[t,n]of[['oxygen','an oxygen generator'],['filter','a water filter']]){
    if(t=='oxygen'&&G.easy)continue;
    if(!base.it.some(q=>q.t==t))return short(t)?w(t):[`${press}, then Life support: add ${n}, so people can live here`,100];
    if(!POWER.grids.some(g=>g.rooms&&runs(g,t)))return[`Your ${PN(t).toLowerCase()} is too far from your rooms to share their power. Look at it with your builder and press R to move it closer`,80]
  }
  return null
}

/* ---- saves ---- */
const dumpC=()=>here?{co:{v:1,tot:L.map(c=>c.total),nd:L.map(CARE.dump),want:{...want}}}:{};
function loadC(s){
  clearAll();
  CARE.fresh();
  want={};
  const o=s.co;
  if(!o||!G.story)return;
  here=true;
  L=WHO.map((_,i)=>newOne(i));
  L.forEach((c,i)=>{
    c.total=o.tot&&o.tot[i]||0;
    c.nd=CARE.load(o.nd&&o.nd[i])
  });
  for(const j of JOBS)want[j.id]=clamp(o.want&&o.want[j.id]|0,0,L.length);
  roles()
}
// the rooms these people stand in moved: find their feet again
function settleIn(who){
  for(const c of who){
    c.legs=[];
    if(!hatches().length||!cellAt(c.p.x,c.p.y+.6,c.p.z))place(c);
    goHome(c)
  }
}
return{settle:settleIn,standBy,TUNE,JOBS,step,goal,soon,ready,doing,roles,call,free,assign,arrive,dump:dumpC,load:loadC,get L(){return L},get want(){return want},get here(){return here}}
})();
