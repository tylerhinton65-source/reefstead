/* ---------- The people in the monorail trains ----------
   The same ready-made people as your colonists (js/game/cast.js), in clothes of their own. One global: RIDERS.
   Only a handful of them are ever made. Each has one skeleton that breathes, looks about and blinks, and sits in as many trains as needed:
   every seat is one more drawing of the same body, so a train full of people costs hardly anything but the drawing.
   RIDERS.show(cars,dt,clock,see,close) puts them in the nearest of `cars` and hides them everywhere else. The sea calls it with every train there is
   (step), the main menu with its own (js/game/lobby.js). A car is {g, kind, no}: its model, 'nose', 'mid' or 'coach', and
   which of the people takes its first seat. */
const RIDERS=(()=>{
const TUNE={
  see:[48,40,34,28,20],   // metres, for each picture quality (level)
  most:[26,20,14,10,6],   // people drawn at once, for each picture quality
  close:[8,8,5.5,4.5,4]   // up to here with every detail. Past it a fifth of the triangles does
};
// whoever moves in last, so you seldom know them yet: whose face, what they wear, its color, a second color
const WHO=[['clara','tee','#c8505a'],['owen','hood','#5b7ba3','#d8cbb0'],['lani','easy','#f0e6d2','#2f3f58'],['zeke','tee','#e9b44c'],
  ['greta','hood','#8a6f9c','#efe3cf'],['walt','easy','#6f8f7d','#3a3e46'],['tess','shorts','#8fc3d1','#e9e2d2']].slice(0,coarse?4:7);
// where they sit in a car: x, z, which way they face. The seats themselves are in js/monorail.js and js/traincab.js
const SEATS={
  nose:[[-.62,-1.9,0],[.62,-1.9,0],[.62,-1,0]],
  mid:[[-.62,-1.9,0],[.62,-1.05,PI],[.62,1.9,PI],[-.62,1.05,0]],
  coach:[[-.62,-.5,PI],[.62,.5,0]] // never right across from the seat you get first
};
const FLOOR=.95;
const L=[],one=new T.Matrix4,ball=new T.Sphere(new T.Vector3,3.4),cut=new T.Frustum,m4=new T.Matrix4,was=new T.Vector3;
const known=new Set; // cars with people in them
let turn=0;

/* ---- making them: one at a time, the first time a train is near ---- */
function make(){
  const i=L.length,[id,kind,a,b]=WHO[i],q=make.q=make.q||{};
  if(!q.w){
    const p=[...PEOPLE.WHO,...PEOPLE.MORE].find(w=>w.id==id);
    // somebody of their own with the same head, so their clothes don't change along with the colonist's
    q.w={...p,id:'rider'+i,face:id,home:[kind,a,b||p.trim],looks:[[kind,a,b||p.trim]]};
    CAST.twin(q.w)
  }
  if(!q.r){
    if(!FOLK.made(q.w))return;
    q.r=FOLK.rig(q.w);
    scene.remove(q.r.g);
    if(!q.r.skin){make.no=true;return} // the files can't be had: the seats stay empty
    FOLK.wear(q.r,false);
    q.r.bowl.visible=q.r.mug.visible=q.r.tool.visible=false
  }
  if(!CAST.wear(q.r.skin,q.w,kind)&&(q.n=(q.n||0)+1)<900)return;
  const c={w:q.w,i:70+i,r:q.r,p:new T.Vector3,v:new T.Vector3,yaw:0,pose:'sit',task:{up:.54},legs:[],speed:0,out:false,mood:[.45,.1,0,0]};
  L.push(c);
  make.q=null;
  for(let n=0;n<4;n++)move(c,.1,n*.1)
}
// they are moved at one spot of their own, as if you stood behind them. Where they are drawn is up to the seats
function move(c,dt,clock){
  was.copy(cam.position);
  cam.position.set(0,1.2,-2);
  c.r.g.visible=true;
  FOLK.pose(c,dt,clock);
  c.r.g.updateMatrixWorld(true);
  cam.position.copy(was)
}
function sit(c,car,seat){
  const b=c.r.skin.body,m=new T.SkinnedMesh(b.geometry,b.material),[x,z,ry]=seat;
  m.bindMode='detached'; // the bones say how they sit, the car where
  m.bind(b.skeleton,one);
  m.morphTargetInfluences=b.morphTargetInfluences;
  m.onBeforeRender=b.onBeforeRender;
  m.receiveShadow=true;
  m.frustumCulled=false;
  m.raycast=()=>{};
  m.matrixAutoUpdate=false;
  m.matrix.makeRotationY(ry).setPosition(x,FLOOR,z);
  m.userData.train=car.g.userData.train;
  car.g.add(m);
  return m
}

/* ---- every frame ---- */
function show(cars,dt,clock,see=TUNE.see[level],close=TUNE.close[level]){
  const now=[];
  cam.updateMatrixWorld();
  cut.setFromProjectionMatrix(m4.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
  for(const car of cars){
    if(!car.g.visible)continue;
    ball.center.copy(car.g.position);
    car.d=ball.center.distanceTo(cam.position);
    if(car.d<see&&cut.intersectsSphere(ball))now.push(car)
  }
  for(const g of known)for(const m of g.userData.riders)if(m)m.visible=false;
  if(!now.length)return;
  if(L.length<WHO.length&&!make.no)make();
  if(!L.length)return;
  now.sort((a,b)=>a.d-b.d);
  let left=TUNE.most[level];
  const near=new Set;
  for(const car of now){
    const S=SEATS[car.kind],R=car.g.userData.riders=car.g.userData.riders||[];
    if(left<S.length)break;
    known.add(car.g);
    S.forEach((s,i)=>{
      const n=(car.no+i)%WHO.length,c=L[n];
      if(!c)return;
      const m=R[i]=R[i]||sit(c,car,s);
      m.visible=true;
      m.far=car.d>close;
      left--;
      if(!m.far)near.add(c)
    })
  }
  // whoever is close moves every frame, the others take turns
  const next=L[turn=(turn+1)%L.length];
  for(const c of L){
    c.owed=Math.min(.1,(c.owed||0)+dt);
    if(c!=next&&!near.has(c))continue;
    move(c,c.owed,clock);
    c.owed=0
  }
}
// how many people sit in the cars before this one, so the same face is never in two cars next to each other
const before=i=>i?SEATS.nose.length+(i-1)*SEATS.mid.length:0;
const all=[];
function step(dt,clock){
  let n=0;
  const add=(g,kind,no)=>{const q=all[n]=all[n]||{};q.g=g;q.kind=kind;q.no=no;n++};
  city.l.forEach((l,j)=>l.cars.forEach((g,i)=>add(g,i&&i<l.cars.length-1?'mid':'nose',g.userData.no??=before(i)+j*3)));
  if(TRAIN.coach&&TRAIN.coach.visible)add(TRAIN.coach,'coach',before(1));
  all.length=n;
  for(const g of known)if(!all.some(q=>q.g==g)&&g!=TRAIN.coach)known.delete(g);
  show(all,dt,clock)
}
return{TUNE,WHO,L,before,show,step}
})();
