/* ---------- The sealed door under the temple of Atlantis ----------
   The shapes are in js/sealed.js. Behind it something hums, louder the nearer you come. It stays shut in a normal game: the five
   artifacts and the last step at the Listening Ring come later. In dev mode it opens (Tyler, Dec 30 2026): the bolts slide back, the wheel
   turns and sinks into a wall of water, and you swim through that to the city below.
   SEAL.step(dt) every frame. SEAL.hum(): how far off the humming is, for SOUND, as MAGPIE.hum(). SEAL.go(): dev, stand in front of it.
   SEAL.label(), SEAL.act(): the action button. SEAL.back(): out of the water again, on the way home. */
const SEAL=(()=>{
const A=ATLANTIS,at=new T.Vector3(...SEALED.toWorld(...SEALED.AT)),up=new T.Vector3(...SEALED.toWorld(0,10.6,20));
let told=false,k=0,parts=null,water=null,lamp=null;
const OPENS=7.5,DOOR=new T.Vector3(0,SEALED.AT[1],-SEALED.AT[2]),AXIS=new T.Vector3(0,0,1);
const near=()=>D.on&&!A.hid&&RUINS.made&&!BELOW.deep&&D.p.distanceToSquared(at)<90;
function find(){
  const get=n=>RUINS.pieces.find(q=>q.m.name==n).m;
  parts={wheel:get('sealed door'),bolts:SEALED.BOLTS.map((_,i)=>get('sealed bolt '+i))};
  lamp=RUINS.lamps.find(l=>l.reach==17&&l.y==DOOR.y&&l.z<-30);
  // the wall of water is the same as the one at the other end
  const q=new Kit,g=new T.CircleGeometry(5.62,coarse?32:72),p=g.attributes.position,uv=g.attributes.uv;
  for(let i=0;i<p.count;i++)uv.setXY(i,p.getX(i),p.getY(i));
  q.add(g,'#58e8dc',0,null,67);
  const geo=q.geo();
  geo.setAttribute('lit',new T.BufferAttribute(new Float32Array(geo.attributes.position.count*3),3));
  water=new T.Mesh(geo,BELOW.spare[0]);
  water.position.copy(DOOR);
  water.position.z+=.03;
  RUINS.g.add(water)
}
// k is how many seconds it has been opening
function pose(){
  const out=ss(0,1.3,k)*1.5,turn=ss(1.2,4.4,k)*PI*.4,sink=ss(4.5,OPENS,k)*1.7,w=parts.wheel;
  w.quaternion.setFromAxisAngle(AXIS,turn);
  w.position.copy(DOOR).applyQuaternion(w.quaternion).negate().add(DOOR);
  w.position.z-=sink;
  parts.bolts.forEach((m,i)=>{
    const b=SEALED.BOLTS[i];
    m.position.set(-Math.sin(b)*out,Math.cos(b)*out,0).applyQuaternion(w.quaternion).add(w.position);
    m.quaternion.copy(w.quaternion)
  });
  for(const m of[w,...parts.bolts])m.visible=k<OPENS;
  water.visible=k>0;
  if(lamp)lamp.k=1.25+2.2*ss(4.5,OPENS,k);
  SEALED.open=k>=OPENS
}
function move(dt){
  const was=k;
  if(!G.dev&&!BELOW.deep)k=0;
  else k=Math.min(OPENS,k+dt);
  if(was<1.2&&k>=1.2)SOUND.play('groan');
  if(was<4.5&&k>=4.5)SOUND.play('drain');
  if(k!=was)pose()
}
// round the corner, in the hall, you hear it through the forecourt
const far=()=>{
  const p=cam.position,d=at.distanceTo(p);
  return Math.abs(p.y-at.y)>12?1e9:d<19?d:up.distanceTo(p)*1.6+18
};
const api={
  at,
  hum:()=>A.hid||!RUINS.made||cam.position.distanceToSquared(at)>4900?1e9:far(),
  label:()=>G.dev&&!k&&near()?'Open the door':'',
  act(){
    if(!api.label())return false;
    if(!parts)find();
    k=.01;
    pose();
    SOUND.play('land');
    BELOW.soon();
    return true
  },
  step(dt){
    if(k&&!menuUp)move(dt);
    // through the water
    if(SEALED.open&&near()&&!FILM.on&&!menuUp){
      const q=RUINS.g.worldToLocal(D.p.clone());
      if(q.z<DOOR.z+1.5&&Math.hypot(q.x,q.y-DOOR.y)<5.6){
        SOUND.play('drain');
        return BELOW.go()
      }
    }
    if(A.hid||!RUINS.made||!D.on||menuUp||FILM.on)return;
    const d=D.p.distanceTo(at);
    if(d>60)told=false;
    if(told||d>12)return;
    told=true;
    say('A sealed door, with five empty slots. Something behind it is humming')
  },
  go(){
    RUINS.go();
    D.p.set(...SEALED.toWorld(0,9.4,27));
    const q=at.clone().sub(D.p);
    D.yaw=Math.atan2(-q.x,-q.z);
    D.pit=0
  },
  back(){
    api.go();
    if(!SEALED.open)return;
    D.p.set(...SEALED.toWorld(0,8.2,33.6));
    D.yaw+=PI;
    D.pit=.12;
    SOUND.play('plunge')
  }
};
return api
})();
