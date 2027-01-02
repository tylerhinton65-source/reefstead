/* ---------- Leaks and bulkhead doors: now and then the sea finds a way in ----------
   NO LONGER HAPPENS (Tyler, Jan 1 2027: "we should remove all the events like that", about chores the sea gives you).
   TUNE.leaks brings it back, with the door in the build menu. A save with a leak is dry again, and doors already built stay, open.
   Survival only, and never in dev mode. Rare and kind: nobody gets hurt and nothing is ever lost.
   1. Warning: a seam in a wall creaks and drips for TUNE.warn seconds. Tighten it in time and nothing happens at all.
   2. Leak: water comes in, up to your thighs and no higher. It runs on through open doorways and down stairs. A room with
      water in it (`wet`) has no lights, and the machines in it stop, so the base slowly runs low on oxygen.
   3. Patch it (free, two seconds) and the pumps dry every room by themselves. If you don't come, a colonist does it.
   A bulkhead door stands in a doorway between two pieces. It stays open until there is a leak, then shuts by itself. It still
   slides open for anyone who walks up to it, but never lets water through.
   The door is an ordinary item (ITEMS.bulkhead, in base.it), so it can be moved, taken apart and saved like furniture. */
const LEAKS=(()=>{
const TUNE={
  leaks:false,
  rooms:4,            // no leaks in a smaller base than this
  first:900,          // seconds of play before the first one
  every:[1500,2700],  // and between them
  warn:75,            // how long the warning lasts
  flow:.02,           // metres of water a second in a base of one square
  max:.7,             // as deep as it gets
  wet:.22,            // lights and machines stop here
  drain:.022,         // metres a second once it is patched
  help:45,            // seconds before a colonist goes
  work:2              // seconds to fix it
};
let next=TUNE.first,leak=null,tick=0,edges=[],shape='',soaked=new Set,creak=0;
const W=new Map; // how deep each piece is: {v, g (the water you see), j}
const depth=m=>{const w=W.get(m);return w?w.v:0};
const busy=()=>!!leak||W.size>0;

/* ---- the bulkhead door ---- */
const YELLOW='#ffc23d',DARK='#1d3a48',STEEL='#8fa3ab';
ITEMS.bulkhead={n:'Bulkhead door',w:2.4,d:.3,h:2.5,flat:1,gate:1,mk(k){
  // it fills a corridor's round end, and in a room it hides inside the wall
  const s=new T.Shape;
  s.moveTo(-1.1,-.12);
  s.lineTo(-1.1,.76);
  s.absarc(0,1.38,1.26,PI+.514,-.514,true);
  s.lineTo(1.1,-.12);
  s.closePath();
  const hole=new T.Path;
  ROOMS.bits.rr(hole,0,1.08,1.62,2.2,.4);
  s.holes.push(hole);
  k.add(new T.ExtrudeGeometry(s,{depth:.24,bevelEnabled:false,curveSegments:22}),STEEL,0,k.m(0,0,-.12),2);
  for(const z of[-1,1])k.at(0,0,0,z>0?0:PI,()=>{
    ROOMS.bits.ring(k,0,1.08,.12,1.62,2.2,.4,.09,.05,YELLOW,4);
    k.rb(.5,.16,.08,.04,0,2.34,.14,DARK);
    k.bx(.3,.05,.02,0,2.34,.19,'#54f0d8',1);
    k.fine(()=>{for(const x of[-1,1])for(const y of[.4,1.1,1.8])k.sp(.03,x*1,y,.13,STEEL,0,1,1,.6,8)})
  })
},dyn:[{at:[0,0,0],mk(k){
  // a shutter that rolls down from the top
  for(let i=0;i<8;i++)k.rb(1.6,.274,.07,.02,0,-.135-i*.27,0,i%2?'#d9dfe0':'#c3ccce',0,0,2);
  k.bx(1.6,.1,.09,0,-2.12,0,YELLOW,0,0,0,0,4);
  for(const z of[-1,1])k.cy(.17,.17,.02,0,-.75,z*.045,DARK,0,20,PI/2)
},an(o){
  const to=o.userData.shut??0;
  o.userData.y=mix(o.userData.y??0,to,.12);
  o.position.y=2.17;
  o.scale.y=.03+o.userData.y*.97
}}]};
COST.bulkhead=[5,0,1];
if(TUNE.leaks)TABS.join.push('bulkhead'); // last: next to the hatch it was taken for the way in (Tyler, Dec 28 2026)
const gates=()=>base.it.filter(q=>q.t=='bulkhead');
const spot=(x,y,z)=>Math.round(x*4)+','+Math.round(y*4)+','+Math.round(z*4);
// every open doorway: the piece, its square and side, and where it is
function* doorways(){
  for(const m of base.m)for(const[i,k]of cellsOf(m))for(let d=0;d<4;d++)
    if(edge(m,i,k,d)=='door')yield{m,i,k,d,x:(i+DX[d]/2)*CE,y:sideY(m,d),z:(k+DZ[d]/2)*CE}
}
/* placing one: whichever doorway you look at most directly */
function aim(b){
  let q=null,best=.86;
  const p=cam.position;
  if(D.dry)for(const o of doorways()){
    const dx=o.x-p.x,dy=o.y+1.2-p.y,dz=o.z-p.z,n=Math.hypot(dx,dy,dz),c=(dx*fw.x+dy*fw.y+dz*fw.z)/n-n*.012;
    if(n<11&&c>best){best=c;q=o}
  }
  if(!q){b.g.visible=false;return D.dry?'Look at a doorway between two rooms':'This door goes inside, between two rooms. The way in from the sea is the Hatch'}
  b.x=q.x;
  b.y=q.y;
  b.z=q.z;
  b.a=q.d%2*PI/2;
  b.g.position.set(b.x,b.y,b.z);
  b.g.rotation.y=b.a;
  return gates().some(o=>o!=b.from&&spot(o.x,o.y,o.z)==spot(q.x,q.y,q.z))?'There is a bulkhead door here already':''
}
// a doorway that is gone, because a room was moved or taken apart: you get the door's price back
function tidy(){
  if(bp||!gates().length)return;
  const S=new Set;
  for(const o of doorways())S.add(spot(o.x,o.y,o.z));
  for(const q of gates())if(!S.has(spot(q.x,q.y,q.z))){dropItem(q);refund(q.t);resHud()}
}
const itemText=()=>busy()?'Shut, to keep the water out. It slides open when you walk up to it.':TUNE.leaks?'Shuts by itself when there is a leak, so only one part of your base gets wet.':'A sturdy frame with a shutter rolled up in it. Just for looks.';

/* ---- the water you see ---- */
const mWater=new T.ShaderMaterial({
  transparent:true,
  depthWrite:false,
  uniforms:{uT:U.uT,uDay:U.uDay,uLit:{value:1}},
  vertexShader:'varying vec3 w,v;void main(){vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;v=cameraPosition-q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}',
  fragmentShader:`varying vec3 w,v;uniform float uT,uDay,uLit;
  void main(){
    vec2 p=w.xz;
    float a=sin(p.x*3.1+uT*1.3+sin(p.y*2.3-uT))+sin(p.y*3.7-uT*1.1+sin(p.x*1.9+uT*.7)),s=pow(max(0.,1.-abs(a)*.6),6.);
    float f=pow(1.-abs(normalize(v).y),3.);
    vec3 c=mix(vec3(.05,.3,.38),vec3(.13,.55,.62),.35+.65*uDay)+s*.28+f*.2;
    gl_FragColor=vec4(c*uLit,.62+f*.25);
  }`
});
// the same water in a room with its lights out
const mDim=mWater.clone();
mDim.uniforms={...mWater.uniforms,uLit:{value:.3}};
const rect=(x0,x1,z0,z1)=>new T.PlaneGeometry(x1-x0,z1-z0).rotateX(-PI/2).translate((x0+x1)/2,0,(z0+z1)/2);
function sheet(m){
  const g=new T.Group,add=(q,x,z,r=0)=>{const o=new T.Mesh(q,mWater);o.position.set(x,0,z);o.rotation.y=r;o.renderOrder=2;g.add(o)};
  for(const[i,k]of cellsOf(m)){
    const x=i*CE,z=k*CE,way=d=>/open|door/.test(edge(m,i,k,d));
    if(HALL(m.t)){
      const s=shapeAt(m,i,k);
      if(s.k=='line')add(rect(-1.1,1.1,-2.5,2.5),x,z,s.d*PI/2);
      else if(s.k=='bend'){
        // a quarter ring round the corner between the two ends
        const a=s.d,b=(s.d+1)%4,o=new T.RingGeometry(1.4,3.6,14,1,0,PI/2).rotateX(-PI/2);
        add(o,x+(DX[a]+DX[b])*2.5,z+(DZ[a]+DZ[b])*2.5,s.d*PI/2+PI/2)
      }else{
        add(rect(-1.5,1.5,-1.5,1.5),x,z);
        for(let d=0;d<4;d++)if(way(d))add(rect(-1.1,1.1,1.5,2.5),x,z,d*PI/2)
      }
    }else if(SKYP(m.t)){
      const[X,Z]=SKY.mid(m);
      if(!g.children.length)add(SKY.water(m),X,Z,m.r%2*PI/2)
    }else{
      const e=d=>edge(m,i,k,d)=='open'?2.5:2.2;
      add(rect(-e(3),e(1),-e(2),e(0)),x,z);
      for(let d=0;d<4;d++)if(edge(m,i,k,d)=='door')add(rect(-.85,.85,2.2,2.5),x,z,d*PI/2)
    }
  }
  scene.add(g);
  return g
}
function dry(m){
  const w=W.get(m);
  if(w&&w.g){scene.remove(w.g);w.g.traverse(o=>o.geometry&&o.geometry.dispose())}
  W.delete(m)
}

/* ---- the crack in the wall, the drips and the spray ---- */
const flat=(c,o)=>{const m=mGhost.clone();m.color.set(c);m.opacity=o;return m};
const mCrack=flat(0x0b2027,.85),mSpray=flat(0xcdf6ff,.13),mDrop=flat(0xd9f8ff,.75);
const spray=new T.Group,crack=new T.Group,jet=new T.Group,drops=[];
{
  const pts=[[0,0],[.12,.16],[.05,.31],[.2,.5],[-.1,-.14],[-.04,-.33],[-.22,-.46]],line=(a,b)=>{
    const o=new T.Mesh(new T.BoxGeometry(.017,Math.hypot(b[0]-a[0],b[1]-a[1])+.02,.012),mCrack);
    o.position.set((a[0]+b[0])/2,(a[1]+b[1])/2,0);
    o.rotation.z=-Math.atan2(b[0]-a[0],b[1]-a[1]);
    crack.add(o)
  };
  for(const[a,b]of[[0,1],[1,2],[2,3],[0,4],[4,5],[5,6]])line(pts[a],pts[b]);
  line([.12,.16],[.3,.2]);
  line([-.1,-.14],[-.29,-.1]);
  const G1=new T.SphereGeometry(.02,6,5);
  for(let i=0;i<22;i++){const o=new T.Mesh(G1,mDrop);drops.push(o);spray.add(o)}
  // three thin cones, one in the other, look like water breaking up
  for(const r of[.12,.26,.44])jet.add(new T.Mesh(new T.CylinderGeometry(.03,r,2.1-r,12,1,true).translate(0,r/2-1.05,0),mSpray));
  spray.add(crack,jet);
  spray.visible=false;
  scene.add(spray)
}
function show(t){
  spray.visible=!!leak;
  if(!leak)return;
  const q=leak,y=floorOf(q)+1.35,on=q.state=='leak';
  // z points into the room
  spray.position.set(q.x,y,q.z);
  spray.rotation.y=(q.a??q.d*PI/2)+PI;
  jet.visible=on;
  jet.rotation.x=-1.05+Math.sin(t*23)*.03;
  jet.scale.set(1+Math.sin(t*31)*.08,1,1+Math.sin(t*27)*.08);
  drops.forEach((o,i)=>{
    o.visible=on||i<4;
    const n=hash(i,3),m=hash(i,7);
    if(on){
      const a=(t*(1.1+n*.5)+n*7)%1,v=2.2+m*1.6;
      o.position.set((n-.5)*1.5*a,a*v*.35-a*a*2.6,a*v*.9)
    }else{
      const a=(t*.8+i*.31)%1.4;
      o.position.set((n-.5)*.2,-a*a*.9-.1,.04)
    }
  })
}
const floorOf=q=>q.m.y0+q.m.l*LV;

/* ---- where one starts ---- */
function find(near,wall=/^(solid|win)$/){
  const round=/^(solid|win|pano)$/; // between the windows of a dome there is always a bit of wall
  const L=[];
  for(const m of base.m){
    if(m.todo||!/^(room[SML]|dome[SM])$/.test(m.t))continue;
    for(const[i,k]of cellsOf(m))for(let d=0;d<4;d++){
      if(!(ROUND.soft(m)?round:wall).test(edge(m,i,k,d)))continue;
      const q=spotOn(m,i,k,d),{x,z,sx,sz}=q,y=m.y0+m.l*LV;
      if(Math.hypot(x-near.x,z-near.z)>70||!canStand(sx,sz,y))continue;
      if(base.it.some(o=>ITEMS[o.t].wall&&Math.hypot(o.x-x,o.z-z)<1.3&&Math.abs(o.y-y)<3))continue;
      L.push(q)
    }
  }
  return L.length?L[R()*L.length|0]:null
}
// one wall as a place for trouble: the wall itself, and where you stand for it
const spotOn=(m,i,k,d)=>ROUND.soft(m)?ROUND.crack(m,i,k,d):({m,i,k,d,x:i*CE+DX[d]*2.15,z:k*CE+DZ[d]*2.15,sx:i*CE+DX[d]*1.35,sz:k*CE+DZ[d]*1.35});
const rest=()=>{next=TUNE.every[0]+R()*(TUNE.every[1]-TUNE.every[0])};
const roomName=()=>PIECES[leak.m.t].n.toLowerCase();
function start(now){
  const q=find(D.p);
  if(!q)return false;
  leak={...q,state:now?'leak':'warn',t:0,fix:null};
  if(now)burst();else{
    VOICE.say('seam');
    SOUND.play('groan');
    say(`A seam in the ${roomName()} is creaking. Go in and tighten it before it leaks`)
  }
  return true
}
function burst(){
  leak.state='leak';
  leak.t=0;
  VOICE.say('leak');
  SOUND.play('burst');
  SOUND.play('alarm');
  say(`The ${roomName()} is leaking! Go in and patch the wall`+(gates().length?'. Your bulkhead doors are shut':''))
}
function mended(who){
  const was=leak.state;
  leak=null;
  rest();
  SOUND.play('stored');
  if(was=='warn')say(who?who+' tightened the seam in time':'Tight again. Not a drop came in');
  else{VOICE.say('patched');say((who?who+' patched the leak':'Patched')+'. The pumps are clearing the water')}
  save()
}

/* ---- where the water goes ---- */
function plumb(){
  edges=[];
  const shut=new Set(gates().map(q=>spot(q.x,q.y,q.z))),
    open=(m,i,k,d)=>edge(m,i,k,d)=='door'&&!shut.has(spot((i+DX[d]/2)*CE,sideY(m,d),(k+DZ[d]/2)*CE));
  for(const m of base.m){
    if(RAMP(m.t)){
      // straight through a slope, from the high end to the low one
      const[a,b]=rampEnds(m),r=(m.r+2)%4;
      if(open(m,a[0],a[1],r)&&open(m,b[0],b[1],m.r))edges.push([mateOf(m,b[0],b[1],m.r),mateOf(m,a[0],a[1],r),true]);
      continue
    }
    for(const[i,k]of cellsOf(m)){
      for(const d of[0,1])if(open(m,i,k,d)){const n=mateOf(m,i,k,d);if(!RAMP(n.t))edges.push([m,n,false])}
      const dn=linkAt(i,k,m.l-1,m.y0)&&at3(i,k,m.l-1,m.y0);
      if(dn)edges.push([m,dn,true])
    }
  }
}
function run(dt){
  const area=m=>cellsOf(m).length,put=(m,q)=>{
    let w=W.get(m);
    if(!w)W.set(m,w={v:0,g:null,j:''});
    w.v=clamp(w.v+q/area(m),0,TUNE.max)
  };
  if(leak&&leak.state=='leak'&&depth(leak.m)<TUNE.max)put(leak.m,TUNE.flow*dt);
  if(!leak)for(const w of W.values())w.v-=TUNE.drain*dt;
  // twice over, so that a long row of rooms keeps up
  for(let n=0;n<2;n++)for(const[a,b,down]of edges){
    const x=depth(a),y=depth(b);
    if(down){if(x>0&&y<TUNE.max){const q=Math.min(x*area(a),.05*dt);put(a,-q);put(b,q)}}
    else if(Math.abs(x-y)>.004){const A=area(a),B=area(b),q=(x-y)*A*B/(A+B)*Math.min(1,dt*.8);put(a,-q);put(b,q)}
  }
  for(const[m,w]of[...W])if(w.v<=0||!leak&&w.v<=.001||!base.m.includes(m))dry(m); // while it leaks, even a trickle counts
  soaked=new Set;
  for(const[m,w]of W)if(w.v>TUNE.wet)soaked.add(m);
  if(soaked.size)for(const q of base.it){
    if(q.out||!POWER.uses(q.t)&&q.t!='oxygen')continue;
    const c=cellAt(q.x,q.y+.5,q.z);
    if(c&&soaked.has(c.m))soaked.add(q)
  }
}
const wet=o=>soaked.has(o);
function draw(){
  for(const[m,w]of W){
    if(w.j!=m.j){
      if(w.g){scene.remove(w.g);w.g.traverse(o=>o.geometry&&o.geometry.dispose())}
      w.g=sheet(m);
      w.j=m.j
    }
    const u=POWER.on(m)?mWater:mDim;
    if(w.g.children[0].material!=u){for(const o of w.g.children)o.material=u}
    w.g.position.y=m.y0+m.l*LV+.015+w.v
  }
}

/* ---- the doors: shut while there is water about, open for whoever comes near ---- */
function doors(){
  const on=busy()&&(!leak||leak.state=='leak');
  for(const q of gates()){
    const o=q.g.userData.an[0]&&q.g.userData.an[0][0];
    if(!o)continue;
    const near=p=>Math.abs(p.y-q.y)<2.4&&Math.hypot(p.x-q.x,p.z-q.z)<1.9,
      shut=on&&!(D.dry&&near(D.p))&&!COLONY.L.some(c=>c.p&&!c.out&&near(c.p))?1:0;
    if((o.userData.shut||0)!=shut){
      o.userData.shut=shut;
      if(D.dry&&Math.hypot(D.p.x-q.x,D.p.z-q.z)<14)SOUND.play(shut?'gate':'gateup')
    }
  }
}

/* ---- somebody else can do it ---- */
function send(){
  let b=null,d=1e9;
  for(const c of COLONY.L){
    if(!c.p||c.hide)continue;
    const v=c.p.distanceTo(D.p.clone().set(leak.x,floorOf(leak),leak.z));
    if(v<d){d=v;b=c}
  }
  if(!b)return;
  const me=leak;
  let t=0;
  leak.who=b;
  COLONY.start(b,{job:'care',key:'leak',x:me.sx,y:floorOf(me),z:me.sz,yaw:Math.atan2(me.x-me.sx,me.z-me.sz),out:false,pose:'cut',score:9,text:'Patching the leak',step(c,dt){
    if(leak!=me)return true;
    if((t+=dt)<4)return false;
    mended(c.w&&c.w.n||'A colonist');
    return true
  }})
}

/* ---- every frame ---- */
function step(dt){
  if(!G.story){if(busy())clear();return}
  const t=U.uT.value;
  if((tick-=dt)<0){
    const d=.1-tick;
    tick=.1;
    const s=base.m.map(m=>m.j).join('')+gates().length+gates().map(q=>q.x+q.z).join();
    if(s!=shape){shape=s;tidy();plumb()}
    if(busy())run(Math.min(d,.3));
    else if(soaked.size)soaked=new Set;
    doors()
  }
  if(leak&&(!base.m.includes(leak.m)||!/^(solid|win|pano)$/.test(edge(leak.m,leak.i,leak.k,leak.d)))){leak=null;next=TUNE.every[0]} // that wall is gone
  if(!leak&&!G.dev&&D.on&&!menuUp&&!TROUBLE.busy()&&!WEATHER.busy&&base.m.length>=TUNE.rooms&&(next-=dt)<0&&!W.size){
    // only when you are close enough to do something about it
    if(D.in||D.sub||!base.m.some(m=>Math.hypot(m.i*CE-D.p.x,m.k*CE-D.p.z)<45)||!TROUBLE.turn(start))next=30
  }
  if(leak){
    leak.t+=dt;
    if((creak-=dt)<0){creak=leak.state=='warn'?9:14;if(Math.hypot(leak.x-D.p.x,leak.z-D.p.z)<40)SOUND.play(leak.state=='warn'?'groan':'drip')}
    if(leak.fix!=null){
      if(!D.dry||Math.hypot(leak.x-D.p.x,leak.z-D.p.z)>3.2)leak.fix=null;
      else if((leak.fix+=dt)>=TUNE.work)mended()
    }
  }
  if(leak){
    if(leak.state=='warn'&&leak.t>TUNE.warn&&leak.fix==null)burst();
    else if(leak.state=='leak'&&leak.t>TUNE.help&&leak.fix==null&&!(leak.who&&leak.who.task&&leak.who.task.key=='leak')&&(leak.ask=(leak.ask||0)-dt)<=0){
      leak.ask=8;
      if(!(D.dry&&Math.hypot(leak.x-D.p.x,leak.z-D.p.z)<9))send()
    }
  }
  show(t);
  if(W.size)draw()
}
NEAR.L.push(()=>{
  if(!leak||!D.dry||Math.abs(D.feet-floorOf(leak))>1)return null;
  const v=NEAR.score(leak.x,floorOf(leak)+1.35,leak.z,2.8);
  if(!v)return null;
  if(leak.fix!=null)return{v:v+1,n:'Hold on, nearly there',f(){}};
  return{v:v+1,n:leak.state=='warn'?'Tighten the seam':'Patch the leak',f(){leak.fix=0;SOUND.play('weld')}}
});
// wading is slower
const wade=()=>{
  if(!W.size)return 1;
  const c=cellAt(D.p.x,D.feet+.3,D.p.z);
  return c?1-.45*depth(c.m)/TUNE.max:1
};
/* the goal line: what, and which way */
function way(x,z){
  const dx=x-D.p.x,dz=z-D.p.z,n=Math.hypot(dx,dz),s=Math.sin(D.yaw),c=Math.cos(D.yaw),f=-dx*s-dz*c,r=dx*c-dz*s;
  return n<4?'':`, ${toFeet(n)} ${Math.abs(r)>Math.abs(f)?r>0?'to your right':'to your left':f>0?'ahead':'behind you'}`
}
function goal(){
  if(!leak)return null;
  return leak.state=='warn'?[`Tighten the creaking seam in the ${roomName()}${way(leak.x,leak.z)}`,Math.max(0,100-leak.t/TUNE.warn*100)]
    :[`Patch the leak in the ${roomName()}${way(leak.x,leak.z)}`,100-depth(leak.m)/TUNE.max*100]
}

/* ---- saves ---- */
function clear(){
  leak=null;
  next=TUNE.first;
  shape='';
  soaked=new Set;
  for(const m of[...W.keys()])dry(m);
  spray.visible=false
}
const dump=()=>({lk:{
  n:Math.round(next),
  ...(leak?{l:[base.m.indexOf(leak.m),leak.i,leak.k,leak.d,leak.state=='leak'?1:0,Math.round(leak.t)]}:{}),
  ...(W.size?{w:[...W].map(([m,w])=>[base.m.indexOf(m),+w.v.toFixed(3)])}:{})
}});
function load(s){
  clear();
  const q=s.lk;
  if(!q)return;
  next=q.n??TUNE.first;
  if(!TUNE.leaks)return;
  for(const[i,v]of q.w||[])if(base.m[i])W.set(base.m[i],{v,g:null,j:''});
  if(q.l&&base.m[q.l[0]]){
    const[a,i,k,d,on,t]=q.l,m=base.m[a];
    leak={...spotOn(m,i,k,d),state:on?'leak':'warn',t,fix:null}
  }
}
return{TUNE,step,start,find,rest,way,spot:spotOn,aim,wet,wade,goal,itemText,dump,load,depth,mats:[mWater,mDim],get leak(){return leak},get water(){return W}}
})();
