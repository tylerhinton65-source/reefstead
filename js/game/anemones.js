/* ---------- Anemones with clownfish ----------
   Tyler, Dec 30 2026: "Maybe an anenomie for clown fish". Clownfish live nowhere else now: a family of up to five to each big
   anemone. They snuggle down between the arms, dart out for a bite and dash back. Come close and all of them hide; then the
   biggest one comes out in front, looks you in the eye and lunges at you, as they really do.
   The sea is a grid of squares of CELL metres, and most warm ones have one anemone, always at the same place (find). Never in the Tall
   Kelp or the Quiet Deep. They stay away from buildings, and give way when you build on them.
   Arms, bodies and fish all share the fish effect. A family only moves, and its arms only wave, within sight.
   ANEMONES.step(dt,t) every frame. nearest() is the closest one, L are those around you. Model: js/anemone.js */
const ANEMONES=(()=>{
const CELL=36,CLOSE=17,TAU=PI*2,{sin:S,cos:C,hypot:Y}=Math,{ROOT,LONG,SMALL,LOOKS}=ANEMONEKIT;
const SEE=[58,58,46,36,30],ARMS=coarse?[0,56]:[190,64],FAT=1.35,FAMILY=5,ROOM=[3,7]; // arms near and far, fish, how many of each color at once
const COLD=['kelp','deep'];
const v=new T.Vector3,x3=new T.Vector3,y3=new T.Vector3,z3=new T.Vector3,m=new T.Matrix4,q4=new T.Quaternion,e=new T.Euler(0,0,0,'YXZ'),size=new T.Vector3;
const UP=new T.Vector3(0,1,0);
const mesh=(kit,n)=>{
  const im=new T.InstancedMesh(kit.geo(),mFish,n);
  im.frustumCulled=false;
  im.visible=false;
  scene.add(im);
  LEAN.keep(im);
  return{im,beat:strokes(im,n),n:0,most:n}
};
// [near, far] of everything. The near ones are not there on a phone
const twice=f=>[coarse?null:f(true,0),f(false,1)];
const arms=LOOKS.map((_,i)=>twice((hi,far)=>mesh(ANEMONEKIT.arm(i,hi),ARMS[far]*ROOM[far])));
const bodies=LOOKS.map((_,i)=>twice((hi,far)=>mesh(ANEMONEKIT.body(i,hi),ROOM[far])));
// the flat stone it holds on to, clear of the grass
const stone=(()=>{
  const k=new Kit;
  k.add(CLIFFS.hew(coarse?1:2,21,[1,.62,.9]),'#a79c8c',0,null,CLIFFS.ROCK);
  const im=new T.InstancedMesh(k.geo(),mRock,12);
  im.frustumCulled=false;
  im.visible=false;
  scene.add(im);
  LEAN.keep(im);
  return im
})();
const clowns=twice(hi=>mesh(FISHKIT.clown(hi),FAMILY*8));
const all=[...arms.flat(),...bodies.flat(),...clowns].filter(Boolean);

/* ---- where they are ---- */
const cells=new Map;
let L=[],scan=0;
const built=(x,z,r)=>domes.some(b=>Y(b.x-x,b.z-z)<b.r+r)||feetL.some(b=>Y(b.x-x,b.z-z)<b.r+r)||[...city.b,...PLACES.sites].some(b=>Y(b.x-x,b.z-z)<TYPES[b.t].r*(b.t=='arch'?.8:1)+r)
  ||VENTS.some(b=>Y(b.x-x,b.z-z)<7)||DEPOSITS.at(x,z,-1)||ores.L.some(o=>Y(o.x-x,o.z-z)<2)||CAMP.taken(x,z,r);
// high grass would hide it
const green=(x,z,y)=>WILDS.grass(x,z,y,WILDS.homeGrass(x,z,y))*PLACES.bare(x,z)>.12;
function find(i,j){
  const id=i+','+j;
  if(cells.has(id))return cells.get(id);
  let found=null;
  for(let n=0;n<40&&!found;n++){
    const x=(i+.14+.72*hash(i*7.3+n,j*3.1+5))*CELL,z=(j+.14+.72*hash(i*2.9+31,j*5.7+n))*CELL,y=H(x,z),where=WILDS.regionAt(x,z)?.id||'home';
    if(COLD.includes(where))continue;
    // one in three squares of the wide sea stays without
    if(!n&&where!='home'&&hash(i+3,j+11)<.34)break;
    if(y>SURFACE.SEA-14||Y(H(x+.8,z)-y,H(x,z+.8)-y)>.42)continue;
    if(green(x,z,y)||green(x+1.3,z,y)||green(x-1.3,z,y)||green(x,z+1.3,y)||green(x,z-1.3,y))continue;
    if(built(x,z,2.2)||solidAt(x,y+.6,z)||AROUND.top(x,z,1.1)>y+.35||AROUND.tight(v.set(x,y+1.4,z),1.2))continue;
    found=plant(x,y,z,i,j)
  }
  cells.set(id,found);
  if(found)weed(found);
  return found
}
// no coral or grass grows up through it: a plant of size b at x,z is in the way. A square has one anemone, never near its edge
const near=(x,z,b)=>{
  const a=cells.get(Math.floor(x/CELL)+','+Math.floor(z/CELL));
  return!!a&&Y(a.x-x,a.z-z)<a.s*.75+Math.min(b*.5,1.4)
};
function weed(a){
  WILDS.room(a.x,a.z);
  for(const d of decor)d.L.forEach((q,i)=>{
    const o=q.host||q;
    if(q.gone||!near(o.x,o.z,o.s))return;
    q.gone=true;
    d.im.setMatrixAt(i,m.makeScale(0,0,0));
    d.im.instanceMatrix.needsUpdate=true
  })
}
function plant(x,y,z,i,j){
  const s=1.15+.5*hash(i+9,j+4),a={x,y,z,s,look:Math.floor(hash(i+1,j+2)*LOOKS.length)%LOOKS.length,arms:[],top:.47*s,shy:0,calm:0,ph:hash(i,j)*20,hid:false,f:[]};
  a.rock=new T.Matrix4().compose(v.set(x,y-.02,z),q4.setFromAxisAngle(UP,a.ph*3),size.set(s*.78,s*.5,s*.78));
  a.y=y+=.13*s;
  {
    const n=ARMS[0]||ARMS[1],M=new Float32Array(n*16),W=new Float32Array(n*5);
    for(let k=0;k<n;k++){
      const w=Math.sqrt((k+.5)/n),g=k*2.39996+hash(k,i+7)*.6,b=.42*w*s,tilt=.05+1.15*Math.pow(w,1.7)+(hash(k,j+3)-.5)*.55;
      const long=s*(.34+.1*w+.14*hash(k,i+j+1)),h=long/LONG;
      z3.set(-S(g)*S(tilt),-C(tilt),-C(g)*S(tilt));
      x3.crossVectors(UP,z3).normalize();
      // some lean out to one side
      x3.applyAxisAngle(z3,(hash(k,i+13)-.5)*(2.6-1.6*w));
      y3.crossVectors(z3,x3);
      m.makeBasis(x3,y3,z3).scale(size.set(h*1.12,h*1.12,h));
      const px=x+S(g)*b,pz=z+C(g)*b,py=y+(.455-.02*w)*s;
      m.setPosition(px-z3.x*ROOT*h,py-z3.y*ROOT*h,pz-z3.z*ROOT*h);
      m.toArray(M,k*16);
      // its own moment in the wave, how much the swell bends it, and where its middle is
      W.set([hash(k,5)*2.2+g*.5,x3.x*.8+x3.z*.6,px-z3.x*long*.55,py-z3.y*long*.55,pz-z3.z*long*.55],k*5)
    }
    a.arms[0]={M,W,n};
    // from further off every third arm of the same ones. So they stay where they are, and the others grow in between as you come close
    // (Tyler, Dec 31 2026: "annenome kinda changed shape as i approached it")
    const few={M:new Float32Array(ARMS[1]*16),W:new Float32Array(ARMS[1]*5),n:ARMS[1]},each=n/ARMS[1]>1?3:1;
    for(let k=0;k<few.n;k++){
      few.M.set(M.subarray(k*each*16,k*each*16+16),k*16);
      few.W.set(W.subarray(k*each*5,k*each*5+5),k*5)
    }
    a.arms[1]=few
  }
  a.body=new T.Matrix4().compose(v.set(x,y,z),q4.setFromAxisAngle(UP,a.ph),size.setScalar(s*SMALL));
  // the biggest one is in charge, the small ones are its young
  for(let k=0;k<FAMILY-(hash(i+5,j)<.5);k++)a.f.push({k,s:[.27,.215,.15,.135,.12][k]*(.93+.14*hash(k,i+j)),p:new T.Vector3(x+(k-2)*.08,y+a.top+.2,z),goal:new T.Vector3(x,y+a.top+.2,z),
    yaw:hash(k,i)*6,turn:0,v:0,ph:hash(k,j)*9,rest:hash(k,3)*3,out:false,nose:0});
  return a
}
function around(){
  const c=cam.position,see=SEE[level]??30,i0=Math.floor(c.x/CELL),j0=Math.floor(c.z/CELL),q=Math.ceil(see/CELL);
  L=[];
  if(!(D.on||ride))return;
  let made=0;
  for(let i=i0-q;i<=i0+q;i++)for(let j=j0-q;j<=j0+q;j++){
    // one new square at a time: looking for a free place takes a moment
    if(!cells.has(i+','+j)){
      if(made++>1){
        scan=.05;
        continue
      }
    }
    const a=find(i,j);
    if(!a||Y(a.x-c.x,a.z-c.z)>see)continue;
    a.hid=built(a.x,a.z,a.s*.7)||solidAt(a.x,a.y+.6,a.z);
    if(!a.hid)L.push(a)
  }
  L.sort((a,b)=>Y(a.x-c.x,a.z-c.z)-Y(b.x-c.x,b.z-c.z))
}

/* ---- the family ---- */
// down between the arms, or out for a bite
function nook(a,f){
  const g=R()*TAU;
  if(f.out){
    const r=a.s*(.45+R()*(f.k<2?1:.6));
    f.goal.set(a.x+S(g)*r,a.y+a.top+a.s*(.55+R()*.75),a.z+C(g)*r)
  }else{
    const r=a.s*(.1+R()*.36);
    f.goal.set(a.x+S(g)*r,a.y+a.top+a.s*(.24+R()*.22),a.z+C(g)*r)
  }
  f.goal.y=Math.max(f.goal.y,H(f.goal.x,f.goal.z)+.25)
}
function live(a,f,dt,t,swimmer){
  const c=cam.position,near=v.set(a.x,a.y+a.top,a.z).distanceTo(c),scared=a.shy>0,boss=f.k==0&&scared&&a.calm>1.1;
  let pace=f.out?.85:.5,quick=5,face=null;
  if(scared){
    pace=3;
    quick=11;
    if(f.out){
      f.out=false;
      nook(a,f)
    }
  }
  if(boss){
    // between you and its home, nose to nose with you, and now and then a lunge
    const dx=c.x-a.x,dz=c.z-a.z,l=Y(dx,dz)||1,jab=Math.pow(Math.max(0,S(t*2.1+a.ph)),14),r=Math.min(l-.75,a.s*(.72+.5*jab));
    f.goal.set(a.x+dx/l*r+.1*S(t*1.7),clamp(c.y-.15,a.y+a.top+.3*a.s,a.y+a.top+1.05*a.s),a.z+dz/l*r+.1*C(t*1.4));
    face=Math.atan2(c.x-f.p.x,c.z-f.p.z);
    pace=1.2+2*jab
  }else if(scared&&a.calm>.8&&f.p.distanceTo(f.goal)<.15)face=Math.atan2(c.x-f.p.x,c.z-f.p.z); // the rest peek out
  else if((f.rest-=dt)<0){
    f.out=!scared&&!f.out&&R()<(f.k<2?.75:.5)||f.out&&R()<.45;
    nook(a,f);
    f.rest=f.out?1+R()*1.8:1.6+R()*3.4
  }
  v.copy(f.goal).sub(f.p);
  const left=v.length(),want=clamp(left*3.2-.08,0,1)*pace*(left>.5?1.25:1);
  f.v=mix(f.v,want,Math.min(1,dt*quick));
  if(left>.004)f.p.addScaledVector(v,Math.min(1,f.v*dt/left));
  // never into your mask
  const d=f.p.distanceTo(c);
  if(swimmer&&d<.7)f.p.addScaledVector(x3.copy(f.p).sub(c),(.7-d)/(d||1)*Math.min(1,dt*9));
  // at rest it wriggles in its bed
  const wig=!f.out&&!boss?.5*S(t*2.3+f.ph*3)*S(t*.7+f.k*2):.2*S(t*1.1+f.k);
  const aim=face!=null?angle(face-f.yaw):left>.12?angle(Math.atan2(v.x,v.z)-f.yaw):wig;
  f.turn=mix(f.turn,clamp(aim*4.5,-6,6),Math.min(1,dt*9));
  f.yaw=angle(f.yaw+f.turn*dt);
  f.nose=mix(f.nose,left>.12?clamp(-v.y/Math.max(.25,Y(v.x,v.z)),-.6,.6):0,Math.min(1,dt*5));
  f.ph+=dt*(5+f.v*9+(f.out?0:2.5));
  return near
}

/* ---- all of it on the screen ---- */
const room=(M,n)=>M.n+n<=M.most;
function add(M,matrix,a,b,c){
  M.im.setMatrixAt(M.n,matrix);
  M.beat.setXYZ(M.n++,a,b,c)
}
function draw(a,dt,t,swimmer){
  const c=cam.position,d=v.set(a.x,a.y+.5,a.z).distanceTo(c);
  // a diver close by, in the water
  const shy=swimmer&&d<2.6+a.s*.5;
  a.shy=shy?1.2:a.shy-dt;
  a.calm=a.shy>0?a.calm+dt:0;
  if(!SHY.seen(v,a.s*2.4))return;
  const near1=level?.6:1,far=coarse||level>2||d>CLOSE*near1||!room(bodies[a.look][0],1)?1:0,B=bodies[a.look][far],A=arms[a.look][far],P=a.arms[far];
  if(!room(B,1)||!room(A,P.n))return;
  add(B,a.body,0,0,0);
  if(stone.count<12)stone.setMatrixAt(stone.count++,a.rock);
  const most=Math.ceil(a.f.length*LIFE[level]),fs=a.f.slice(0,most);
  for(const f of fs)live(a,f,dt,t,swimmer);
  const T0=A.im.instanceMatrix.array,grown=far?1:ss(CLOSE*near1,CLOSE*near1*.6,d);
  T0.set(P.M,A.n*16);
  if(grown<1)for(let k=0;k<P.n;k++){
    // the thick arms of the far one slim down while the new ones come out from their roots
    const o=(A.n+k)*16,first=k%3==0,wide=first?mix(FAT,1,grown):Math.max(.001,grown),long=first?1:wide;
    for(let i=0;i<8;i++)T0[o+i]*=wide;
    if(!first)for(let i=0;i<3;i++){
      T0[o+12+i]+=T0[o+8+i]*ROOT*(1-long);
      T0[o+8+i]*=long
    }
  }
  const b=A.beat.array,W=P.W,swell=.55*S(t*.62+a.x*.13+a.z*.1)+.2*S(t*1.13+a.ph);
  for(let k=0;k<P.n;k++){
    const q=k*5;
    let stir=0;
    // a fish between them pushes them about
    if(!far)for(const f of fs){
      const dx=W[q+2]-f.p.x,dy=W[q+3]-f.p.y,dz=W[q+4]-f.p.z,l=dx*dx+dy*dy+dz*dz;
      if(l<.06)stir=Math.max(stir,(1-l/.06)*(.35+f.v*.3))
    }
    const n=(A.n+k)*3;
    b[n]=t*1.15+W[q]+(stir?stir*.5*S(t*6+k):0);
    b[n+1]=.62+.16*S(t*.4+k)+stir*.5;
    b[n+2]=swell*W[q+1]
  }
  A.n+=P.n;
  const F=clowns[coarse||level>2||d>8*(level?.6:1)?1:0];
  for(const f of fs){
    if(!room(F,1)||d>34)break;
    e.set(f.nose,f.yaw,-f.turn*.06);
    add(F,m.compose(f.p,q4.setFromEuler(e),size.setScalar(f.s)),f.ph%(4*PI),clamp(.3+f.v*.28,.3,1),clamp(-f.turn*.1,-.4,.4))
  }
}
function step(dt,t){
  if((scan-=dt)<0){
    scan=.6;
    around()
  }
  for(const M of all)M.n=0;
  stone.count=0;
  const swimmer=D.on&&!D.in&&!D.dry&&!PARADE.on&&!FILM.on;
  if(D.on||ride)for(const a of L)draw(a,dt,t,swimmer);
  stone.visible=stone.count>0;
  if(stone.visible)stone.instanceMatrix.needsUpdate=true;
  for(const M of all){
    M.im.count=M.n;
    M.im.visible=M.n>0;
    if(M.n)M.im.instanceMatrix.needsUpdate=M.beat.needsUpdate=true
  }
}
// the closest one to a place, for trips in dev mode, film shots and tests
function nearest(x=cam.position.x,z=cam.position.z){
  const i=Math.floor(x/CELL),j=Math.floor(z/CELL);
  let best=null;
  for(let q=0;q<4&&!best;q++)for(let a=i-q;a<=i+q;a++)for(let b=j-q;b<=j+q;b++){
    const o=find(a,b);
    if(o&&!built(o.x,o.z,o.s*.7)&&(!best||Y(o.x-x,o.z-z)<Y(best.x-x,best.z-z)))best=o
  }
  return best
}
return{step,near,nearest,all,arms,bodies,clowns,CELL,find,get L(){return L}}})();
