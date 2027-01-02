/* ---------- The supply warehouses and the little drones that take finds home ----------
   Survival only. Everything you own is one shared pool (G.res and base.food), with or without a warehouse. What a warehouse does is let the
   mine drones fly: they need a place to land (js/game/drones.js, mines.js). crew(m) says how many this one has room for.
   - fill: the shelves show how much you have. More bins fill up as the stores grow (FULL), and a plate says the number.
   - open(m): can drones land on this warehouse? The pad is in js/game/drones.js, which brings the ore of the mines here.
   - landed: a crate comes down through the glass in the middle, after every delivery.
   - send: a little drone unfolds from a crate you opened out in the sea, and flies the case home. Never saved. */
const DEPOT=(()=>{
const FULL=[1,4,8,14,22,32,45,60,80,110,150,200]; // how much you own before each of the twelve bins is full
const have=k=>k=='food'?SEEDS.total():k=='goods'?GOODS.have:G.res[k];

/* ---- the shelves ---- */
const plate={},O2=new T.Object3D;
const ownGeo={}; // seeds (still called food here, for older saves) and goods lie in the bins as they are, ore in a heap
function sign(k){
  if(plate[k])return plate[k];
  const c=document.createElement('canvas');
  c.width=384;
  c.height=80;
  const t=new T.CanvasTexture(c);
  t.colorSpace=T.SRGBColorSpace;
  t.anisotropy=4;
  return plate[k]={c,t,n:null,m:new T.MeshBasicMaterial({map:t,transparent:true})}
}
function write(k){
  const s=sign(k),n=Math.floor(have(k));
  if(s.n==n)return;
  s.n=n;
  const x=s.c.getContext('2d'),[name]=DEPOTKIT.GOODS[k];
  x.clearRect(0,0,384,80);
  x.textBaseline='middle';
  x.font='700 50px Saira,"Arial Narrow",Arial,sans-serif';
  x.fillStyle='#fff3d6';
  x.textAlign='left';
  x.fillText(name,20,43);
  x.textAlign='right';
  x.fillText(n,364,43);
  s.t.needsUpdate=true
}
const face=new T.PlaneGeometry(1.42,.296);
// called when a rack is made: all bins full, as in the build list. `step` sets the real number
function fill(k,g,L=DEPOTKIT.spots){
  const food=k=='food'||k=='goods',im=new T.InstancedMesh(food?ownGeo[k]??=(k=='food'?DEPOTKIT.produce():WORKKIT.wares()).geo():MINES.pile(k),food?mHull:mRock,L.length);
  L.forEach(([x,y,z],i)=>{
    O2.position.set(x,y,z);
    food?O2.scale.set(1,1,1):O2.scale.set(.57,.37,.52);
    O2.rotation.y=i%2?PI:0;
    O2.updateMatrix();
    im.setMatrixAt(i,O2.matrix)
  });
  im.receiveShadow=true;
  const p=new T.Mesh(face,sign(k).m);
  p.position.set(0,2.64,.388);
  write(k);
  g.add(im,p);
  g.userData.stock=im
}

/* ---- the pad and the station under it ---- */
const is=m=>m.t in DEPOTKIT.CREWS,crew=m=>DEPOTKIT.CREWS[m.t]||0;
const open=m=>is(m)&&!cellsOf(m).some(([i,k])=>cm.get(key(i,k,m.l+1)));
const mid=m=>{const[w,d]=dims(m.t,m.r);return[(m.i+(w-1)/2)*CE,m.y0+m.l*LV,(m.k+(d-1)/2)*CE]};
const all=()=>base.m.filter(open).map(m=>{const[x,y,z]=mid(m);return{x,y:y+DEPOTKIT.PAD,z,m}});
const REST=.42,TOP=2.45;
function landed(m){
  for(const q of base.it)if((q.t=='dbay'||q.t=='sbay')&&cellAt(q.x,q.y+.5,q.z)?.m==m)q.drop=0
}
function lower(q,dt){
  const c=q.g.userData.an[0][0];
  if(q.drop==null)return;
  q.drop+=dt;
  // the last one sinks into the floor of the station while the lid opens, then the new one comes down
  const a=q.drop;
  if(a<.8)c.scale.y=Math.max(.01,1-a/.8);
  else{
    c.scale.y=1;
    c.position.y=mix(TOP,REST,ss(0,1,(a-.8)/3.2));
    if(a>4)q.drop=null
  }
}
// you can't swim through the pad or its stem
function push(p){
  for(const m of base.m){
    if(!is(m))continue;
    const[x,y,z]=mid(m),h=p.y-y,dx=p.x-x,dz=p.z-z,d=Math.hypot(dx,dz)||.01;
    if(h<3.6||h>DEPOTKIT.PAD+.55||d>2.4)continue;
    const r=h<4.1?1.3:2.4;
    if(h>DEPOTKIT.PAD)p.y=y+DEPOTKIT.PAD+.55;
    else if(d<r){p.x=x+dx/d*r;p.z=z+dz/d*r}
  }
}

/* ---- the little drones ---- */
const L=[],spare=[],vw=new T.Vector3;
let shape=null;
const shut=(x,y,z)=>solidAt(x,y,z)||baseSolid(x,y,z)||y<H(x,z)+.5;
// room for the whole drone and its case
const clear=(x,y,z)=>!shut(x,y,z)&&!shut(x,y+.45,z)&&!shut(x,y-.65,z);
// to: where it goes instead of home, {pad:{x,y,z},done}. done is called once, also when it gives up or nobody is near
function send(x,y,z,to){
  // in a narrow room (the submarine beside the carrier) it would never find the way out, so there it starts in the open water above
  const wall=(a,b)=>[.8,1.6,2.4,3.2].some(d=>shut(x+a*d,y+.5,z+b*d)),narrow=[[1,0],[.7,.7],[0,1],[-.7,.7]].some(([a,b])=>wall(a,b)&&wall(-a,-b));
  for(let k=1,top=0;narrow&&k<32;k+=.6){
    if(shut(x,y+k,z))top=k;
    else if(top&&k>top+5&&y+top+2<58){y+=top+1.6;break}
  }
  const g=spare.pop()||build(shape??=bakeKit(DEPOTKIT.courier()));
  g.scale.setScalar(.05);
  g.position.set(x,y+.6,z);
  scene.add(g);
  L.push({g,p:g.position,v:new T.Vector3,to:new T.Vector3,t:0,look:0,stuck:0,yaw:Math.random()*6,out:0,pad:to&&to.pad,done:to&&to.done});
  bubble(x,y+.7,z,14,.4)
}
const gone=i=>{const c=L[i];scene.remove(c.g);spare.push(c.g);L.splice(i,1);if(c.done)c.done()};
const clearAll=()=>{while(L.length)gone(0)};
const TURNS=[0,.6,-.6,1.2,-1.2,1.9,-1.9,2.6,-2.6];
// where to next: straight home if there is water ahead, else the smallest turn that is free, else up
function steer(c,pad){
  const p=c.p,a=Math.atan2(pad.x-p.x,pad.z-p.z),d=Math.hypot(pad.x-p.x,pad.z-p.z),up=clear(p.x,p.y+1,p.z);
  const cruise=d<1.2?pad.y+.75:Math.min(56,Math.max(pad.y+3.5,H(p.x,p.z)+6,H(p.x+Math.sin(a)*8,p.z+Math.cos(a)*8)+6)),y=clamp(cruise-p.y,-2,2.6);
  c.look=.3;
  c.to.set(0,y>0&&!up?0:y,0);
  if(d<.25)return;
  for(const q of TURNS){
    const s=Math.sin(a+q),k=Math.cos(a+q);
    if(!clear(p.x+s,p.y,p.z+k)||!clear(p.x+s*2.3,p.y,p.z+k*2.3))continue;
    const v=Math.min(q?2.6:c.t<3?2.2:8,d*1.4);
    c.to.x=s*v;
    c.to.z=k*v;
    c.look=q?.9:.3;
    return
  }
}
function fly(dt,t){
  for(let i=L.length;i--;){
    const c=L[i],p=c.p;
    c.t+=dt;
    const pad=c.pad||DRONES.home(p),near=cam.position.distanceTo(p),flat=Math.hypot(pad.x-p.x,pad.z-p.z);
    if(near>85||c.t>70){gone(i);continue}
    if((c.look-=dt)<0)steer(c,pad);
    if(c.t<1)c.to.set(0,clear(p.x,p.y+1,p.z)?1.1:0,0);
    const s=c.v.length();
    c.v.lerp(c.to,Math.min(1,dt*2.2));
    vw.copy(p).addScaledVector(c.v,dt);
    if(clear(vw.x,vw.y,vw.z)||!clear(p.x,p.y,p.z))p.copy(vw);
    else{c.v.multiplyScalar(.2);c.look=0}
    // home, or nowhere to go: it lets go in a cloud of bubbles
    c.stuck=c.t>2&&s<.25&&flat>1.2?c.stuck+dt:0;
    if(!c.out&&(flat<.6&&Math.abs(p.y-pad.y-.75)<.4||c.stuck>4)){
      c.out=.01;
      if(c.stuck<4&&pad.m)landed(pad.m);
      bubble(p.x,p.y-.4,p.z,10,.4)
    }
    if(c.out&&(c.out+=dt)>.7){gone(i);continue}
    const h=Math.hypot(c.v.x,c.v.z);
    if(h>.3)c.yaw+=wrapA(Math.atan2(c.v.x,c.v.z)-c.yaw)*Math.min(1,dt*4);
    c.g.scale.setScalar(Math.max(.02,ss(0,1,c.t)*(1-c.out/.7)));
    c.g.rotation.set(Math.min(.3,h*.05),c.yaw,Math.sin(t*2.1+i)*.05,'YXZ');
    if(near<30&&Math.random()<dt*5)bubble(p.x,p.y,p.z,1,.2)
  }
}

let wait=0;
function step(dt,t){
  if(L.length)fly(dt,t);
  const look=(wait-=dt)<0;
  if(look)wait=.4;
  for(const q of base.it){
    if(q.t=='dbay'||q.t=='sbay')lower(q,dt);
    else if(look){
      const im=q.g.userData.stock;
      if(!im)continue;
      const k=q.t.slice(4),n=have(k);
      // there are never many goods
      im.count=Math.ceil((G.story?FULL.filter(f=>n*(k=='goods'?5:1)>=f).length:FULL.length)*im.instanceMatrix.count/FULL.length);
      write(k)
    }
  }
}
// a mine needs one, or its ore stays where it is
const goal=w=>!G.dev&&MINES.list().some(b=>b.p!=4)&&!base.m.some(is)?w('depotS'):null;
return{clearAt:clear,fill,open,all,is,crew,landed,push,send,clear:clearAll,step,goal,flying:L,get mats(){return Object.keys(DEPOTKIT.GOODS).slice(0,1).map(k=>sign(k).m)}}
})();
