/* ---------- The Greedy Magpie: how the galleon looks, when it is made, and the relic on the captain's desk ----------
   js/galleon.js has the shapes. The wood, gold and glass are kinds of the same effect as Atlantis (RUINS.m), so nothing new has to be prepared.
   Nothing is made until you come within MAKE metres; then it is made a few milliseconds a frame.
   MAGPIE.step(dt,t) every frame. MAGPIE.go() takes you there (TRAVEL has the button on the map in dev mode).
   The relic is a find like the others (LOOT, key galleon-relic), so it is saved with them. Bring it to a workbench and MAGPIE.bench()
   turns it into the reward: a choice in new games (js/game/tech.js), and the pieces in js/game/everlight.js in older ones.
   MAGPIE.known(piece) says if a piece may be in the build list yet. */
const MAGPIE=(()=>{
const A=GALLEON,P=A.PLAN,MAKE=330,SEEN=265,ID='everlight';
const g=new T.Group,relic=new T.Group;
A.worldM.decompose(g.position,g.quaternion,g.scale);
g.visible=false;
scene.add(g);

/* ---- the relic: a small sun of crystal in three golden rings ---- */
let rings=[],core=null;
function sun(into,q=1){
  const add=k=>{const m=new T.Mesh(k.geo(),RUINS.m);m.scale.setScalar(q);into.add(m);return m},c=new Kit,L=[];
  c.add(new T.IcosahedronGeometry(.24,0),'#ffd98a',.6,null,46);
  for(let i=0;i<12;i++){
    const y=1-(i+.5)/6,r=Math.sqrt(1-y*y),a=i*2.4,d=new T.Vector3(Math.sin(a)*r,y,Math.cos(a)*r);
    c.add(new T.ConeGeometry(.05,.2,5),'#7dfbe8',.6,new T.Matrix4().compose(d.clone().multiplyScalar(.3),new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d),new T.Vector3(1,1,1)),46)
  }
  L.push(add(c));
  for(const[R0,w]of[[.42,.022],[.52,.026],[.62,.03]]){
    const k=new Kit;
    k.add(new T.TorusGeometry(R0,w,8,coarse?28:48),'#e0ab45',0,null,52);
    for(let i=0;i<8;i++){const a=i/8*PI*2;k.add(new T.OctahedronGeometry(w*1.9),'#7dfbe8',.6,k.m(Math.cos(a)*R0,Math.sin(a)*R0,0),46)}
    L.push(add(k))
  }
  return L
}
function turn(L,t){L.forEach((m,i)=>i?m.rotation.set(.6*i+t*(.32-.09*i),t*(.42+.1*i)*(i%2?-1:1),i*.9):m.rotation.y=t*.5)}
const item=()=>LOOT.items.find(q=>q.d.t=='relic');
const got=()=>{const q=item();return!!q&&q.got};
const home=()=>LOOT.made.has(ID);
// in games with the packs, got means all ten of the ship's finds (js/parts.js), the relic among them
const done=()=>G.tree>1&&TECH.tree()?TECH.all('galleon'):got();
const carrying=()=>TECH.tree()?!!TECH.ready():G.story&&got()&&!home();

/* the Jolly Roger, by how far each spot is from the edge of the drawing. x and y in metres from the middle of the skull.
   Gives how much of the spot is bone, and how much is the one gold tooth */
const BONE=new T.Color('#fff5da'),TOOTH=new T.Color('#e0a030');
function roger(x,y){
  const X=Math.abs(x),oval=(cx,cy,a,b)=>(Math.hypot((X-cx)/a,(y-cy)/b)-1)*Math.min(a,b);
  const box=(cx,cy,a,b,r)=>{const u=Math.abs(X-cx)-a+r,v=Math.abs(y-cy)-b+r;return Math.hypot(Math.max(u,0),Math.max(v,0))+Math.min(Math.max(u,v),0)-r};
  const skull=Math.min(oval(0,.62,1.16,1.02),box(0,-.42,.62,.52,.2),oval(.78,.12,.3,.3));
  // eyes that slant, a nose, and gaps between the teeth
  const e=y-.38+(X-.46)*.35,eye=(Math.hypot((X-.46)/.35,e/.31)-1)*.31,nose=Math.max(-(y+.28),(X*1.7+(y+.02))*.55);
  const teeth=y<-.5?Math.min(Math.abs(X-.13),Math.abs(X-.38))-.035:1,line=Math.max(Math.abs(y+.52)-.035,X-.52);
  // two crossed bones behind it, with knuckles
  let bone=9;
  for(const s of[-1,1]){
    const c=Math.cos(.46),n=Math.sin(.46)*s,u=x*c+(y+.95)*n,v=(y+.95)*c-x*n,U=Math.abs(u);
    bone=Math.min(bone,Math.max(Math.abs(v)-.15,U-2.15),Math.hypot(U-2.2,Math.abs(v)-.17)-.23)
  }
  const cl=v=>Math.max(0,Math.min(1,.5-v/.05)),face=Math.max(skull,-eye,-nose,-teeth,-line);
  return[Math.max(cl(face),cl(Math.max(bone,.1-skull))),cl(Math.max(face,Math.abs(x-.255)-.12,y+.56))]
}
/* ---- cloth ---- sails with holes, seams and faded red stripes, and the flag. They sway a little from where they hang */
const mSail=wet(std({side:T.DoubleSide,envMapIntensity:.3}),{sway:.0032});
let flying=null;
/* the flag in the current: waves run from the mast to its free end, and the whole of it swings slowly. Worked out per corner,
   with which way each corner faces, so the light runs over it too */
function wave(t){
  const{o,uv,W,H,ry}=flying,P0=o.geometry.attributes.position,N0=o.geometry.attributes.normal,p=P0.array,N=N0.array;
  const gust=.8+.2*Math.sin(t*.37)+.12*Math.sin(t*.91);
  o.rotation.y=ry+.2*Math.sin(t*.31)+.07*Math.sin(t*.83);
  for(let i=0,j=0;j<uv.length;i+=3,j+=2){
    const s=uv[j],v=uv[j+1],a=s*7.5-t*1.9+v*1.3,b=s*13-t*2.9-v*2,A=.62*gust*s,B=.17*gust*s;
    const f=Math.sin(a),g=Math.sin(b);
    p[i]=s*W*(1-.05*gust*s);
    p[i+1]=-v*H-s*s*(.5-.3*Math.sin(t*.45))+.1*s*Math.sin(s*5-t*1.3);
    p[i+2]=A*f+B*g;
    // how steep it is along and down
    const x=(.62*gust*f+.17*gust*g+A*7.5*Math.cos(a)+B*13*Math.cos(b))/W,y=-(A*1.3*Math.cos(a)-B*2*Math.cos(b))/H,l=1/Math.sqrt(1+x*x+y*y);
    N[i]=-x*l;
    N[i+1]=-y*l;
    N[i+2]=l
  }
  P0.needsUpdate=true;
  N0.needsUpdate=true
}
function cloth(q){
  const n=q.flag?coarse?56:128:coarse?14:44,m=q.flag?coarse?36:80:coarse?12:30,p=[],c=[],mk=[],u=[],ix=[],a=new T.Color,W=q.w,Hh=q.h,flag=q.flag;
  const N=(x,y)=>PLACES.n3(x*.55+q.sd*3,y*.55,q.sd)*.65+PLACES.n3(x*1.7,y*1.7,q.sd+4)*.35;
  for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
    // the net is pulled out of shape, so that holes and torn edges aren't square
    const pull=flag?.25:.75,s=(i+(i%n?(R()-.5)*pull:0))/n,t=(j+(j%m?(R()-.5)*pull:0))/m;
    if(flag){ // hangs sideways from the mast, so its far end droops
      p.push(s*W,-t*Hh-s*s*.9,Math.sin(s*7+t*1.4)*.42*s)
    }else{
      const w=W*(1+.12*t),x=(s-.5)*w*(1-.06*Math.sin(t*PI));
      p.push(x,-t*Hh*(1-.1*Math.sin(s*PI)),Math.sin(t*PI*.8)*1.5*Math.sin(s*PI)**.6+.14*Math.sin(s*21))
    }
    if(flag){
      const b=roger((s-.45)*W,(.46-t)*Hh);
      a.set('#15181d').lerp(BONE,b[0]).lerp(TOOTH,b[1]).multiplyScalar(.75+.45*N(s*9,t*6))
    }
    else{
      a.set(Math.floor(s*9)%2?'#a34a3c':'#d8ccb0').lerp(new T.Color('#8f9a78'),.25+.3*N(s*8,t*5));
      a.multiplyScalar((.72+.5*N(s*12+4,t*7))*(Math.abs(s*18%1-.5)>.46?.7:1)*(t>.96||t<.03?.75:1))
    }
    c.push(a.r,a.g,a.b);
    mk.push(.02,0,.3);
    u.push(s,t)
  }
  const torn=(i,j)=>{
    const s=(i+.5)/n,t=(j+.5)/m;
    if(flag)return s>.86+.12*N(1,t*26)+.05*Math.sin(t*40)||Math.hypot((s-.45)*W/2.5,(t-.5)*Hh/2.1)>1&&N(s*20+30,t*13)<.24;
    return t>.72+.3*N(s*6,1)||N(s*W*.9,t*Hh*.9)<.2+q.bad*.38*t
  };
  for(let j=0;j<m;j++)for(let i=0;i<n;i++){
    const v=j*(n+1)+i,w=v+n+1;
    if(!torn(i-.17,j-.17))ix.push(v,w,v+1);
    if(!torn(i+.17,j+.17))ix.push(v+1,w,w+1)
  }
  const geo=new T.BufferGeometry,f=(k,L,s)=>geo.setAttribute(k,new T.Float32BufferAttribute(L,s));
  f('position',p,3);f('color',c,3);f('mk',mk,3);f('uv',u,2);
  geo.setIndex(ix);
  geo.computeVertexNormals();
  const o=new T.Mesh(geo,mSail);
  o.position.set(q.x,q.y,q.z);
  o.rotation.set(0,q.ry,q.rz||0);
  o.castShadow=!coarse;
  if(flag){flying={o,uv:u,n:n+1,W,H:Hh,ry:q.ry};o.frustumCulled=false}
  o.receiveShadow=true;
  return o
}

/* ---- making it ---- */
const pieces=[],beds=[],lamps=[];
let work=null,made=false,fish=null,glow=null,shaft=null;
function*make(){
  for(const q of A.parts(coarse)){
    if(!q.kit.A.i.length)continue;
    const m=new T.Mesh(q.kit.geo(),RUINS.m);
    m.name=q.n;
    m.castShadow=m.receiveShadow=true;
    g.add(m);
    pieces.push({m,at:q.at,r:q.r,see:q.see||1e9});
    q.kit.A=q.kit.B=null;
    yield
  }
  for(const q of A.sails){g.add(cloth(q));yield}
  yield*RUINS.plantAll(A.plants,g,beds);
  const board=new Kit;
  board.sign('GREEDY MAGPIE',8.4,0,0,0,PI,'#f3d089','#173f50');
  const name=build(bakeKit(board));
  name.position.set(...A.board);
  name.rotation.x=A.rake;
  g.add(name);
  rings=sun(relic,1.15);
  TECH.dress('galleon'); // the other finds
  yield;
  // the first lamp always shines: the relic
  lamps.push({x:A.relic[0],y:A.relic[1],z:A.relic[2],reach:17,k:3.4,c:new T.Color('#ffd27a')});
  for(const l of A.lamps)if(l.reach)lamps.push({...l,c:new T.Color(l.c)});
  for(const l of lamps)l.w=A.toWorld(l.x,l.y,l.z);
  glow=new T.Points(haloGeo(A.lamps.filter(l=>l.s).map(l=>[l.x,l.y,l.z,l.c,l.s])),mHalo);
  glow.frustumCulled=false;
  g.add(glow);
  shaft=new T.Points(haloGeo([[...A.relic,'#ffd98a',9],[...A.relic,'#5ff5e2',4]]),mHalo);
  shaft.frustumCulled=false;
  g.add(shaft);
  yield;
  shoal()
}
/* the new crew: a slow ring of fish round the masts, and a few that live in the hold */
function shoal(){
  const n=coarse?50:190,from=schools[3].full,geo=new T.BufferGeometry;
  for(const k in from.attributes)if(k!='fi')geo.setAttribute(k,from.attributes[k]);
  geo.setIndex(from.index);
  const im=new T.InstancedMesh(geo,mFish,n);
  im.frustumCulled=false;
  g.add(im);
  fish={im,fi:strokes(im,n),low:coarse?8:26,f:Array.from({length:n},()=>({a:R()*PI*2,r:R(),h:R(),w:R()*6,s:.5+R()*.45,p:R()*20}))}
}
const fo=new T.Object3D;
fo.rotation.order='YXZ';
function fishStep(dt,t){
  fish.f.forEach((f,i)=>{
    const low=i<fish.low,wide=low?3.6+f.r*1.6:12+f.r*5+Math.sin(t*.2+f.h*6)*2,pace=low?1.2:2.6;
    f.a+=dt*pace/wide*(low?-1:1);
    fo.position.set(Math.sin(f.a)*wide*(low?.9:1),low?P.hold+3.4+f.h*1.4:29+f.h*16+Math.sin(f.a*2+f.w)*1.5,(low?-4:8)+Math.cos(f.a)*wide*(low?1:1.25));
    fo.rotation.set(0,f.a+(low?-1:1)*PI/2,low?.1:-.2);
    fo.scale.setScalar(f.s*(low?.5:1));
    fo.updateMatrix();
    fish.im.setMatrixAt(i,fo.matrix);
    f.p+=dt*(5+pace);
    fish.fi.setXYZ(i,f.p%(4*PI),.6,.25)
  });
  fish.im.instanceMatrix.needsUpdate=true;
  fish.fi.needsUpdate=true
}

/* ---- every frame ---- */
const local=new T.Vector3,at=new T.Vector3(...A.relic).applyMatrix4(A.worldM);
let away=1e9,drawn=-1;
const api={cloth,g,pieces,beds,known:k=>!ROUND.gone(k)&&(TECH.tree()||!ITEMS[k]||!ITEMS[k].relic||!G.story||G.dev||LOOT.made.has(ITEMS[k].relic)),
  spare:[mSail],now:false,got:done,carrying,
  get made(){return made}};
/* ---- her story, told by PAM (js/lore.js): swimming in, the captain's log, the humming ---- */
let swell=0;
const mine=()=>TECH.tree()?!TECH.opened('galleon'):carrying();
const has=n=>()=>TECH.tree()&&TECH.count('galleon')>=n;
LORE.add('galleon',[
  {say:'magpie',when:()=>GALLEON.indoors(local.x,local.y,local.z)},
  {say:'magpiefound',log:1,after:'magpie',title:'PAM',skip:()=>LORE.said('magpielog1')},
  {say:'magpielog1',log:1,after:'magpiefound',title:'PAM reads the captain\'s log'},
  // no word about the storm before half of the artifacts are found (Tyler, Dec 31 2026). The captain's log may have told it by then
  {say:'magpiestorm',after:'magpie',when:has(5),skip:()=>LORE.said('magpielog2')},
  {say:'magpielog2',log:2,after:'magpielog1',title:'PAM reads the captain\'s log'},
  // the humming thing went home long ago (older games): then there is nothing to hear
  {say:'magpiehum',after:'magpielog2',skip:()=>got()&&!mine(),then(){swell=60}},
  {say:'magpiesouls',after:'magpiestorm',when:has(8)}
]);
api.follow=()=>swell>0&&!got();
api.step=(dt,t)=>{
  const p=cam.position,d=Math.hypot(p.x-P.at[0],p.z-P.at[1]);
  away=d;
  swell=Math.max(0,swell-dt);
  if(!made){
    if(d>MAKE||menuUp)return;
    if(!work)work=make();
    const t0=performance.now(),ms=api.now?1e9:budget(d<150?9:4);
    while(performance.now()-t0<ms)if(work.next().done){made=true;work=null;dirtyShadow=true;break}
    if(d<SEEN)g.visible=true;
    if(!made)return
  }
  g.visible=d<SEEN;
  if(!g.visible)return;
  g.worldToLocal(local.copy(p));
  const less=[1,1,.75,.55,.4][level];
  for(const q of pieces)if(q.see<1e9)q.m.visible=Math.hypot(q.at[0]-local.x,q.at[1]-local.y,q.at[2]-local.z)-q.r<q.see*less;
  if(drawn!=level){
    // a slower card gets fewer corals and fish, and only the big ones throw a shadow
    drawn=level;
    for(const q of beds){
      const all=q.im.instanceMatrix.count;
      q.im.count=Math.ceil(all*[1,.9,.6,.45,.4][level]);
      q.im.castShadow=!coarse&&level<2
    }
    fish.im.count=Math.ceil(fish.f.length*[1,.9,.6,.4,.3][level])
  }
  for(const q of beds)q.im.visible=q.at.center.distanceTo(local)-q.at.radius<q.see*less*(coarse?.6:1);
  if(RUINS.g.visible)return; // both at once never happens in play: they are 1500 apart
  RUINS.uFoot.value=-P.y;
  RUINS.uPulse.value=.93+.07*Math.sin(t*.9);
  const q=item(),here=q&&!q.got;
  shaft.visible=here;
  lamps[0].k=here?3.4+.5*Math.sin(t*1.3):0;
  if(q&&relic.parent!=q.g)q.g.add(relic);
  if(here)turn(rings,t);
  if(d<170&&flying)wave(t);
  fish.im.visible=d<150;
  if(d<150)fishStep(dt,t);
  RUINS.shine(lamps,t)
};
// how far off the humming is, for SOUND: the relic sings until somebody takes it
// after her story it swells for a while, and if you have it with you already, it hums in your bag
api.hum=()=>{
  if(away>90)return 1e9;
  if(got())return swell>0&&mine()?22-10*Math.min(1,swell/8):1e9;
  return at.distanceTo(cam.position)*(swell>0?.9-.45*Math.min(1,swell/8):.9)
};
api.creak=()=>away<70?away*.35:1e9;

/* ---- bringing it home ---- */
api.taken=()=>{
  if(!TECH.all('galleon')||!TECH.tree())VOICE.say('relic');
  if(!TECH.tree()&&(!G.story||G.dev)){LOOT.made.add(ID);say('New in the build list, under Outside and Furniture: the everlight')}
};
// the workbench asks this first. True: something was made
api.bench=()=>{
  if(TECH.tree()||!carrying())return false; // those go to the Lost Cities Society (js/game/society.js)
  LOOT.made.add(ID);
  SOUND.play('place');
  LOOT.toast('The everlight','You know how it works now. Everlights shine for good and never need power. Find them in the build list, under Outside and Furniture.');
  VOICE.say('relichome');
  save();
  return true
};
api.goal=()=>{
  if(!carrying())return TECH.goal();
  const l=TECH.ready();
  if(l)return[`Take the ${TECH.many(l)} ${PARTS[l].more} to ${TECH.HANDIN}`,60];
  return[`Take the relic to ${GEAR.benchAt()}`,60]
};

/* Dev mode: straight to the ship, looking at the hole in its side. */
api.go=()=>{
  const v=new T.Vector3(66,30,58).applyMatrix4(A.worldM),to=A.toWorld(0,17,-2);
  if(ride)stopRide();
  if(D.sub)leaveSub();
  if(D.in)podOut();
  D.dry=false;
  if(!D.on)diveIn();
  D.p.copy(v);
  D.v.set(0,0,0);
  D.yaw=Math.atan2(v.x-to.x,v.z-to.z);
  D.pit=Math.atan2(to.y-v.y,Math.hypot(v.x-to.x,v.z-to.z));
  D.cruise=false;
  api.now=true;
  for(let i=0;i<40;i++)WILDS.update(1/60,0,D.p,{on:true,yaw:D.yaw,fast:true});
  say('The Greedy Magpie')
};
return api
})();
