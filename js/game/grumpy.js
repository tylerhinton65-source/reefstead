/* ---------- Grumpy sharks ----------
   Tyler, Dec 30 2026: "I dont want violence in this game, but running into a shark straight on or something can draw down health, maybe we
   have some sharks roaming around landmarks to make it a little more intersting." So a bull shark or two keeps watch at a few landmarks, only
   in games with the new survival rules (G.craft). The hammerheads and the reef sharks stay friendly.
   A grumpy one never surprises you. It swims its rounds. When you come close it turns to you, grunts and circles you (with one
   warning on the screen for each landmark). Look it in the eye, or back away, and it calms down: that is what real divers do. Turn your back on it for long and it comes
   at you: one bite, a fifth of your health (WARM.hurt), and it swims off, pleased with itself. No blood, and you can swim out of the way.
   It opens its mouth before it bites, with a chomp and a short red flash (Tyler, Jan 2 2027: "Should it have an animation where it comes at you
   with its mouth open? Maybe a noise when you get bit or some red flashing").
   Swim right up to one and it snaps at you, whatever its mood (Tyler, Jan 1 2027: "i also swam right up to it and it didnt bit me, i think it
   should bite me for like 20% of my health haha").
   It leaves you alone in a sub, indoors, on your boat, and while a film or a still picture is being taken.
   GRUMPY.step(dt,t) every frame. near() sets one in front of you, L is the list, away(s) keeps them away. Model: CREATURES.shark('bull'). */
const GRUMPY=(()=>{
const WHERE=['carrier','harbor','galleon','wreck','trireme','longship','pyramid'];
const COME=150,GONE=190,CLOSE=26;   // metres from a landmark: when they are there, when they are gone, and all the detail
const SEE=15,LOSE=24,ROUND=7.5;     // metres: it notices you, it forgets you, and how far off it circles
const HOT=11,CALM=4.5;              // seconds until it has had enough, and until it gives up when you look at it
const HURT=.2,TOUCH=2.7,FULL=14;   // of your health, how close is too close (metres), and seconds between two bites
const REST=70;              // seconds it leaves you alone afterwards
const {sin:S,cos:C,hypot:Y}=Math,to=new T.Vector3,look=new T.Vector3,o=new T.Matrix4,e=new T.Euler(0,0,0,'YXZ'),r=new T.Quaternion,size=new T.Vector3;
let maw=null,open=0; // that model, and how far its mouth is open now
let h=null,site=null,scan=0,warned=0;
const told=new Set; // the landmarks where you have been warned since the game was opened
const make=()=>{
  h=SWIMMERS.herd(hi=>CREATURES.shark('bull',hi),mShark,Array.from({length:coarse?1:2},(_,i)=>
    ({i,s:.86-.1*i,pace:1.9,beat:1.5,bend:.6,r:.55,l:1.75,mood:'round',temper:0,rest:0,way:i?-1:1,low:4.5+2.5*i})));
  // the one that bites gets a mouth that opens
  const k=CREATURES.shark('bull',!coarse,true);
  maw=new T.InstancedMesh(k.geo(),mShark,1);
  maw.geometry.setAttribute('wv',new T.InstancedBufferAttribute(new Float32Array(3),3).setUsage(T.DynamicDrawUsage));
  maw.bite=k.bite;
  maw.frustumCulled=maw.visible=false;
  scene.add(maw);
  for(const im of new Set([h.far,h.near,maw]))LEAN.keep(im)
};
// somebody to be grumpy at: a diver in open water
const diver=()=>D.on&&!D.in&&!D.dry&&!D.sub&&!ride&&!D.deck&&!D.camp&&!G.out&&!SWIMMERS.inside&&!PARADE.on&&!FILM.on&&!(D.air<=0);
const wide=b=>Math.min(58,(TYPES[b.t].r||14)*.8+7);
// the next point on its round
function onward(q){
  const a=Math.atan2(q.p.x-site.x,q.p.z-site.z)+q.way*.5,R0=wide(site)+q.i*4;
  q.goal.set(site.x+S(a)*R0,0,site.z+C(a)*R0);
  q.goal.y=Math.min(54,Math.max(H(q.goal.x,q.goal.z)+q.low+1.5*S(U.uT.value*.15+q.i*3),AROUND.top(q.goal.x,q.goal.z,4)+1.5))
}
function arrive(b){
  site=b;
  for(const q of h.L){
    // on the side of the landmark away from you
    const a=Math.atan2(b.x-cam.position.x,b.z-cam.position.z)+(q.i?.9:-.4),d=wide(b)+q.i*4,x=b.x+S(a)*d,z=b.z+C(a)*d;
    q.p.set(x,Math.min(54,Math.max(H(x,z)+q.low,AROUND.top(x,z,2)+2)),z);
    Object.assign(q,{on:true,yaw:a+PI/2*q.way,pitch:0,turn:0,v:q.pace,look:0,mood:'round',temper:0,rest:0,act:null});
    onward(q)
  }
}
const growl=(q,k=1)=>{
  const c=cam.position,a=Math.atan2(q.p.x-c.x,q.p.z-c.z)-D.yaw-PI;
  SOUND.grunt(k,clamp(-S(a),-1,1)*.5)
};
function off(q){
  q.mood='off';
  q.time=0;
  q.temper=0;
  q.act=null;
  to.copy(q.p).sub(cam.position).setY(0);
  // on past you, the way it is going
  q.goal.set(q.p.x+S(q.yaw)*32,q.p.y+2,q.p.z+C(q.yaw)*32)
}
function bump(q){
  D.v.addScaledVector(look.set(S(q.yaw),.22,C(q.yaw)),6.5);
  growl(q,1.3);
  SOUND.play('chomp');
  q.shut=1.1;
  VOICE.say('sharkbump');
  bubble(D.p.x,D.p.y-.4,D.p.z,16,.5);
  if(typeof WARM!='undefined')WARM.hurt(HURT,'That shark bite was too much for you.');
  q.full=FULL;
  q.near=false;
  q.rest=REST;
  api.bumps++;
  // the other one has seen enough, too
  for(const w of h.L)w.rest=Math.max(w.rest,25);
  off(q)
}
function swim(q,dt,t){
  const c=cam.position,p=q.p,d=p.distanceTo(c),ok=diver()&&q.rest<=0;
  q.rest-=dt;
  q.maw=0;
  q.shut=Math.max(0,(q.shut||0)-dt);
  q.time=(q.time||0)+dt;
  q.full=(q.full||0)-dt;
  // you came right up to it: it swings round and snaps
  const on=d<TOUCH&&diver()&&q.full<=0;
  q.close=on?(q.close||0)+dt:0;
  // swimming at it, or staying there. One that only passes you doesn't
  if(on&&!/snap|turn|rush/.test(q.mood)&&(q.close>1.2||D.v.dot(to.copy(p).sub(c).normalize())>.8)){
    q.was=q.mood;
    q.mood='snap';
    q.time=0;
    growl(q,1.2);
    SOUND.play('grump')
  }
  let pace=q.pace,agile=.7,gap=2;
  if(q.mood=='round'){
    if(Y(q.goal.x-p.x,q.goal.z-p.z)<6)onward(q);
    if(ok&&d<SEE&&!h.L.some(w=>w!=q&&w.mood!='round'&&w.mood!='off')){
      q.mood='watch';
      q.time=0;
      q.temper=.1;
      growl(q,.7);
      SOUND.play('grump');
      // one warning is enough (Tyler, Jan 2 2027: "No need to give me multiple warnings about angry sharks"). After that it speaks for itself
      if(!told.has(site)){
        told.add(site);
        VOICE.say('shark');
        say('A grumpy shark has seen you. Keep your distance, it bites')
      }
    }
  }else if(q.mood=='watch'){
    // round you, close enough to be clear about it. Eyes on it, or some distance, and it calms down
    cam.getWorldDirection(look);
    const eyes=to.copy(p).sub(c).normalize().dot(look)>.84,far=ss(ROUND+3,LOSE,d);
    q.eyes=eyes;
    q.temper=clamp(q.temper+dt*(eyes?-1/CALM:far>.35?-far/3:1/HOT),0,1);
    const a=Math.atan2(p.x-c.x,p.z-c.z)+q.way*.75,w=ROUND-2*q.temper;
    q.goal.set(c.x+S(a)*w,c.y+.3,c.z+C(a)*w);
    pace=2.4+1.2*q.temper;
    agile=1.25;
    q.act=q; // low and straight, not over the roofs (SWIMMERS.go)
    if(q.temper>.6&&!q.told){
      q.told=true;
      growl(q)
    }
    if(q.temper<.3)q.told=false;
    if(!ok||d>LOSE||q.temper<=0&&q.time>2.5){
      q.rest=ok&&eyes?REST*.6:12;
      off(q)
    }else if(q.temper>=1){
      q.mood='turn';
      q.time=0;
      growl(q,1.2);
      SOUND.play('grump')
    }
  }else if(q.mood=='snap'){
    q.goal.copy(c);
    q.act=q;
    // it swings round with its mouth open first, so you see it coming, then it lunges
    const lunge=q.time>.55;
    pace=lunge?5:.6;
    agile=4;
    gap=1;
    q.maw=ss(.05,.5,q.time);
    const nose=to.set(p.x+S(q.yaw)*q.l*q.s,p.y,p.z+C(q.yaw)*q.l*q.s).distanceTo(D.p);
    if(!diver()||d>TOUCH+2)q.mood=q.was=='watch'?'watch':'off';
    else if(lunge&&(nose<.95||q.time>1.2&&d<TOUCH+.6)){
      q.near=true;
      bump(q)
    }
  }else if(q.mood=='turn'||q.mood=='rush'){
    q.goal.copy(c);
    q.act=q;
    if(q.mood=='turn'){
      // it stops and swings its nose round to you: the last moment to get out of the way
      pace=.9;
      agile=2.4;
      q.maw=.3*ss(.5,1.1,q.time);
      const aim=Math.abs(angle(Math.atan2(c.x-p.x,c.z-p.z)-q.yaw));
      if(q.time>1.1&&aim<.25||q.time>3){
        q.mood='rush';
        q.time=0
      }
    }else{
      pace=8;
      agile=.55; // it can't turn well at that speed, so a step aside is enough
      gap=1;
      q.maw=Math.max(.3,ss(9,3.5,d));
      const nose=to.set(p.x+S(q.yaw)*q.l*q.s,p.y,p.z+C(q.yaw)*q.l*q.s).distanceTo(D.p);
      const past=(c.x-p.x)*S(q.yaw)+(c.z-p.z)*C(q.yaw)<-.5;
      if(ok&&(nose<.9||d<1.5))bump(q);
      else if(past||q.time>4.5||!ok){
        q.rest=30;
        off(q)
      }
    }
  }else{
    // off: a little faster, straight away, then back to its round
    pace=q.time<6?4.2:q.pace;
    if(q.time>9||Y(q.goal.x-p.x,q.goal.z-p.z)<5){
      q.mood='round';
      onward(q)
    }
  }
  SWIMMERS.go(q,pace,agile,gap,dt);
  if(q.mood=='rush')q.v=Math.max(q.v,mix(q.v,pace,Math.min(1,dt*2.5)));
  q.roll=mix(q.roll,clamp(-q.turn*.3,-.3,.3),Math.min(1,dt*2))
}
// the jaws open in a moment and clap shut at the bite. Afterwards it chews once, as if it had been a snack
function chew(q,dt){
  const want=q.shut>0?.28*S(clamp((.75-q.shut)/.55,0,1)*PI):q.maw||0;
  return open=Math.abs(want-open)<.004?want:mix(open,want,1-Math.exp(-dt*(want<open?26:9)))
}
function draw(t,dt){
  let a=0,b=0,c=0;
  // whoever is about to bite, or has just done it
  const who=site&&h.L.find(q=>q.maw>0||q.shut>0);
  if(!who)open=0;
  if(site)for(const q of h.L){
    const d=q.p.distanceTo(cam.position);
    if(q.i>=most()||d>160||!SWIMMERS.seen(q,3))continue;
    const im=q==who?maw:h.near!=h.far&&d<CLOSE*(level?.6:1)&&level<3?h.near:h.far,n=im==maw?c++:im==h.far?a++:b++;
    if(im==maw)CREATURES.gape(maw.geometry,maw.bite,chew(q,dt));
    // cross: it lowers its nose and shakes its head
    const x=q.mood=='watch'?ss(.4,.9,q.temper):q.mood=='turn'?1:0;
    e.set(q.pitch+.16*x,q.yaw+.13*x*S(t*7),q.roll+.1*x*S(t*3.5));
    im.setMatrixAt(n,o.compose(q.p,r.setFromEuler(e),size.setScalar(q.s)));
    im.geometry.attributes.wv.setXYZ(n,q.ph,clamp(.6+q.v*.08+Math.abs(q.turn)*.2,.5,1.3),clamp(-q.turn*q.bend,-.6,.6))
  }
  h.far.count=a;
  if(h.near!=h.far)h.near.count=b;
  maw.count=c;
  for(const im of[h.far,h.near,maw]){
    im.visible=im.count>0;
    if(im.visible)im.instanceMatrix.needsUpdate=im.geometry.attributes.wv.needsUpdate=true
  }
}
const most=()=>Math.min(h.L.length,level>2?1:2);
function step(dt,t){
  if((scan-=dt)<0){
    scan=.7;
    const c=cam.position,far=b=>Y(b.x-c.x,b.z-c.z)-wide(b);
    if(site&&(!G.craft||far(site)>GONE-60||warned>0||FILM.on||PARADE.on))site=null;
    if(!site&&G.craft&&!(warned>0)&&!FILM.on&&!PARADE.on&&(D.on||ride)){
      const b=PLACES.sites.filter(b=>WHERE.includes(b.t)&&far(b)<COME-60).sort((a,b)=>far(a)-far(b))[0];
      if(b){
        if(!h)make();
        arrive(b)
      }
    }
  }
  warned-=dt;
  if(!h)return;
  if(site&&(D.on||ride))for(const q of h.L)if(q.i<most())swim(q,dt,t);
  draw(t,dt)
}
const api={step,WHERE,bumps:0,get L(){return h?h.L:[]},get site(){return site},get h(){return h},get open(){return open},get maw(){return maw},
  away(s){
    warned=s;
    scan=0
  },
  // for the console, pictures and tests: one of them, d metres in front of you
  near(d=9){
    if(!h)make();
    const c=cam.position,b=PLACES.sites.filter(b=>WHERE.includes(b.t)).sort((a,b)=>Y(a.x-c.x,a.z-c.z)-Y(b.x-c.x,b.z-c.z))[0];
    warned=0;
    arrive(b);
    const q=h.L[0];
    cam.getWorldDirection(look);
    q.p.copy(c).addScaledVector(look,d);
    q.p.y=Math.max(q.p.y,H(q.p.x,q.p.z)+1.2);
    q.yaw=Math.atan2(look.x,look.z)+PI/2;
    return q
  }};
return api})();
