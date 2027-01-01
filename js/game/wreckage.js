/* ---------- The trail of wreckage to the Greedy Magpie ----------
   Tyler, Jan 1 2027: "more wreckage by the ship is the right idea tho do that!" She broke up in the storm on her way down, so what fell off
   her lies between home and the ship: a lone cask at first, then cannons, chests, her broken mast and two pieces of her side.
   The closer to the ship, the more of it. js/flotsam.js has what lies right beside her; this starts where that ends.
   Only looks: nothing here can be taken. The shapes are made with the ship's own tools (GALLEON.craft) and look (RUINS.m), so there is
   nothing new to prepare. Each piece is made with its square of sea, leans with the sand, is solid, and is gone where somebody builds.
     WRECKAGE.L     what lies where {id, x, z, y, r, off, o: the model once it is made}
     WRECKAGE.step  every frame */
const WRECKAGE=(()=>{
const S=Math.sin,C=Math.cos,TAU=Math.PI*2,{OAK,TAR,PALE,RED,BLUE,GOLD,BRASS,IRON}=GALLEON.C;
const SHIP=PLACES.list.galleon.at,FAR=Math.hypot(...SHIP),ux=SHIP[0]/FAR,uz=SHIP[1]/FAR;
// along the way from home, and to the left of it
const at=(u,v)=>[ux*u-uz*v,uz*u+ux*v];
const DRY={in:0}; // lit by the sea, not by the lamps of a room

// A piece leans with the sand in its middle, but the sand bends away from it. So everything that lies loose goes down (or up) to the sand
// under it. dip(x,z,w): how much, for something w wide
let sand=()=>0;
const dip=(x,z,w=0)=>w?Math.min(sand(x,z),sand(x+w,z),sand(x-w,z),sand(x,z+w),sand(x,z-w)):sand(x,z);

/* ---- the pieces ---- K: the ship's tools. bar(a,b,r): a solid line. grow: where coral sits [x,y,z,size] */
const cannon=(K,rich,q=1.3)=>{
  const g=K.lathe([[0,-1.75],[.12,-1.7],[.16,-1.6],[.1,-1.5],[.3,-1.42],[.44,-1.35],[.44,-1.2],[.4,-1.15],[.37,-.3],[.4,-.25],[.4,-.15],[.34,-.1],
    [.27,1.5],[.36,1.62],[.38,1.74],[.3,1.8],[.17,1.8],[.16,1.2],[0,1.2]],20).rotateX(PI/2).scale(q,q,q);
  K.k.add(g,rich?BRASS:IRON,0,null,rich?52:47);
  K.k.add(new T.CylinderGeometry(.1*q,.1*q,1.15*q,10),rich?BRASS:IRON,0,K.k.m(0,0,-.1*q,0,0,PI/2),rich?52:47)
};
const shot=(K,n,R)=>{for(let i=0;i<n;i++){const a=i*2.4,r=R*(.35+.65*hash(i,3));K.k.add(K.ball(.22,10),IRON,0,K.k.m(S(a)*r,.08+dip(S(a)*r,C(a)*r),C(a)*r),47)}};
const coins=(K,n,x,z,R)=>{
  for(let i=0;i<n;i++){
    const a=i*2.4,r=R*Math.sqrt(hash(i,x));
    K.k.add(new T.CylinderGeometry(.13,.13,.035,9),GOLD,0,K.k.m(x+S(a)*r,.01+dip(x+S(a)*r,z+C(a)*r),z+C(a)*r,(hash(i,7)-.5)*.6,0,(hash(i,8)-.5)*.6),52)
  }
};
const planks=(K,n,R,sd=1)=>{
  for(let i=0;i<n;i++){
    const a=i*2.4+sd,r=R*(.4+.6*hash(i,sd)),up=i%4==3,l=1.8+hash(i,sd+2)*2.8;
    K.wood(.42+.25*hash(i,5),.13,l,S(a)*r,(up?l*.22:-.01)+dip(S(a)*r,C(a)*r,.5),C(a)*r,[OAK,PALE,TAR,OAK,RED,BLUE][i%6],{...DRY,rx:up?-.75:(hash(i,9)-.5)*.14,ry:a*1.7,rz:(hash(i,6)-.5)*.3})
  }
};
/* a piece of her side, half sunk: curved ribs with planks on them, open toward +z. w: how long, R: how far it curls over */
const side=(K,bar,w,R,gone)=>{
  const n=Math.round(w/1.9),top=i=>1.5+.55*S(i*2.1+w)-.35*Math.abs(i/n-.45),on=(x,t,o=0)=>[x,(R+o)*S(t)-.6,-(R+o)*C(t)+R*.5];
  for(let i=0;i<=n;i++){
    const x=(i/n-.5)*w,T0=top(i)+.25,L=[];
    for(let j=0;j<=12;j++)L.push(on(x,T0*j/12));
    K.belt(L,j=>[0,S(T0*j/12),-C(T0*j/12)],.42,.4,TAR,{taper:t=>1-.4*t});
    for(let j=0;j<4;j++)bar(on(x,T0*j/4),on(x,T0*(j+1)/4),.5)
  }
  for(let j=0,t=.1;t<2;j++,t+=.84/R)for(let i=0;i<n;i++){
    if(t>Math.min(top(i),top(i+1))-.05||hash(i*3+j,gone)<.2)continue;
    const x=((i+.5)/n-.5)*w,[,y,z]=on(x,t,.3);
    K.wood(w/n-.04,.8,.12,x,y,z,t>1.25?BLUE:t>.7?RED:TAR,{...DRY,rx:t,rz:(hash(i,j)-.5)*.03})
  }
  // her gold line
  const g=[];
  for(let i=0;i<=n;i++)if(top(i)>1.15)g.push(on((i/n-.5)*w,1.1,.42));
  if(g.length>2)K.belt(g,()=>[0,S(1.1),-C(1.1)],.28,.1,GOLD,{kd:52})
};
const MAKERS={
  cask(K,bar){
    K.barrel(0,.55+dip(0,-.4,.7),-.4,1.5,{...DRY,rx:1.35});
    planks(K,3,2.6);
    bar([0,.5,0],[0,.5,1],.75);
    return[[1.1,0,.9,.6]]
  },
  casks(K,bar){
    K.barrel(0,.5+dip(0,-.4,.7),-.4,1.6,{...DRY,rx:1.4});
    K.barrel(2.3,-.5+dip(2.3,.7,.7),.7,1.7,{...DRY,rx:.3});
    K.barrel(-1.9,.4+dip(-1.9,1.5,.7),1.5,1.4,{...DRY,rx:1.25});
    K.crate(.9,-.35+dip(.9,3,.7),3,1.5,.6,{...DRY,rx:.25});
    K.crate(-2.6,-.5+dip(-2.6,-1.5,.7),-1.5,1.7,1.1,{...DRY,rz:.3});
    planks(K,6,4.6,2);
    for(const[x,z]of[[0,.3],[2.4,1],[-1.9,2],[.9,3],[-2.6,-1.5]])bar([x,.2,z],[x,.9,z],.95);
    return[[2.4,1.5,.9,.6],[-2.6,1.1,-1.5,.7],[3.6,0,2.6,.8]]
  },
  cannon(K,bar){
    K.tilt(0,.45,0,-.2,0,.2,()=>cannon(K,0));
    shot(K,7,3.2);
    planks(K,3,3,3);
    bar([0,.3,-1.8],[0,.9,2],.6);
    return[[.5,.8,-.6,.5],[-1.4,0,1,.7]]
  },
  cannons(K,bar){
    K.tilt(0,.5,0,-.12,.3,0,()=>cannon(K,1,1.35));
    K.tilt(2.1,.75+dip(2.1,1.4),1.4,-.95,2.1,.1,()=>cannon(K,0,1.35)); // this one went in muzzle up
    // a gun carriage on its side
    K.tilt(-3,.55+dip(-3,1.2,.5),1.2,0,.9,1.35,()=>{
      for(const s of[-1,1]){
        K.wood(.2,.75,2.5,s*.46,.68,-.2,RED,DRY);
        for(const e of[-1,1])K.k.add(new T.CylinderGeometry(.32,.32,.2,14),TAR,0,K.k.m(s*.68,.32,e*.8-.2,0,0,PI/2),50)
      }
      K.wood(.9,.2,2.2,0,.5,-.2,OAK,DRY)
    });
    shot(K,12,4.4);
    bar([-.6,.4,-1.9],[.6,.7,2],.6);
    bar([.9,.1,2.2],[3.2,2.4,.7],.6);
    bar([-3.4,.5,.7],[-2.6,.5,1.9],.8);
    return[[3.2,2.35,.7,.5],[-.2,.8,-.6,.5],[-4.1,0,-.4,.8]]
  },
  chest(K,bar){
    // sunk in up to the lock on one side, with some of the gold still in it
    K.tilt(0,-.45+dip(0,0,1.5),0,.2,0,.16,()=>K.chest(0,0,0,0,1.9,1,DRY));
    coins(K,16,.4,2,1.7);
    planks(K,3,3.4,5);
    bar([-1.1,.4,0],[1.1,.4,0],1);
    return[[-2,0,.9,.7]]
  },
  anchor(K,bar){
    K.tilt(0,1.3,0,-.5,0,.55,()=>K.tilt(0,-1.9,0,0,0,0,K.anchor));
    // what is left of its chain
    for(let i=0;i<17;i++)K.k.add(new T.TorusGeometry(.3,.095,6,12).scale(1,1.5,1),'#5a4a3e',0,K.k.m(-3+S(i*.4)*.9,.1+dip(-3+S(i*.4)*.9,-3.2-i*.78),-3.2-i*.78,0,-C(i*.4)*.42,0).multiply(K.k.m(0,0,0,PI/2,i%2?.3:1.5)),47);
    bar([0,0,.4],[-2.9,4.7,-3],.45);
    bar([-1.9,1,.7],[1.9,.6,.4],.6);
    return[[-1,1.6,-1,.6],[1.6,0,1.4,.9]]
  },
  /* the top of her second mast: it came down like a spear and still stands, with a yard and a rag of sail on it */
  mast(K,bar){
    const A=[0,-1,0],B=[2.6,14.5,-1.4],on=t=>A.map((v,i)=>v+(B[i]-v)*t),Y=[[-3.9,10.4,4.1],[6.9,11.8,-5.6]];
    K.pole(A,B,.5,.3,OAK,14);
    for(const t of[.2,.42,.64,.86])K.k.add(new T.TorusGeometry(.55-.22*t,.07,5,16),IRON,0,K.k.m(...on(t),PI/2+.09,0,.17),47);
    for(let i=0;i<7;i++){const a=i/7*TAU;K.k.add(new T.ConeGeometry(.12,.9+hash(i,4),4),PALE,0,K.k.m(B[0]+S(a)*.2,B[1]+.4,B[2]+C(a)*.2,0,0,-.17),50)}
    const m=on(.77);
    K.pole(m,Y[0],.26,.12,OAK,10);
    K.pole(m,Y[1],.26,.12,OAK,10);
    K.rope(on(.97),Y[0],.05,.5);
    K.rope(on(.97),Y[1],.05,.5);
    K.rope(Y[0],[-7,.1+dip(-7,1.5),1.5],.05,.7);
    K.rope(on(.94),[6.5,.1+dip(6.5,5.5),5.5],.055,1);
    for(let i=1;i<4;i++){const v=Y[0].map((a,j)=>a+(Y[1][j]-a)*i/4);K.rope(v,[v[0]+.3,v[1]-2-i*.8,v[2]+.3],.04)}
    planks(K,7,5.5,4);
    bar(A,B,.55);
    bar(Y[0],Y[1],.3);
    // the crow's nest beside it
    K.tilt(-3.6,1.1+dip(-3.6,-3.4,1),-3.4,PI/2-.3,.7,0,()=>K.basket(0,0,1.8,1));
    bar([-3.6,1+dip(-3.6,-3.4,1),-3.4],[-3.6,1.5+dip(-3.6,-3.4,1),-3.4],1.5);
    const o=MAGPIE.cloth({x:(Y[0][0]+Y[1][0])/2-.05,y:10.8,z:(Y[0][2]+Y[1][2])/2,w:10.5,h:6.8,ry:.73,rz:.1,sd:57,bad:.7});
    return Object.assign([[.9,0,1.2,1],[.25,1,.4,.55],[-4.9,0,-1.6,.9],[2,0,-1,.8]],{extra:o})
  },
  ribs(K,bar){
    side(K,bar,13,5.6,3);
    planks(K,9,8,6);
    K.barrel(-3.4,.4+dip(-3.4,2.4,.7),2.4,1.6,{...DRY,rx:1.3});
    K.crate(2.8,-.5+dip(2.8,1.8,.7),1.8,1.6,.4,{...DRY,rx:-.3});
    bar([-3.4,.4,2.6],[-3.4,.4,3.6],.9);
    bar([2.8,.2,1.8],[2.8,.8,1.8],.95);
    return[[-5,0,3.6,1],[4.6,0,3.2,.9],[2.8,1,1.8,.6],[-6.9,0,-.6,1.1],[6.9,0,0,1]]
  },
  ribs2(K,bar){
    side(K,bar,8.5,4.4,7);
    planks(K,7,6,8);
    K.tilt(3.9,.45+dip(3.9,3.4,.8),3.4,-.15,1.9,.1,()=>cannon(K,1));
    bar([2.1,.4,2.8],[5.7,.6,4],.6);
    return[[-3.6,0,2.6,1],[4.9,0,-.4,.9]]
  },
  wheel(K,bar){
    // her spare wheel, on edge in the sand
    K.tilt(0,.75,0,-.3,0,.3,()=>{
      K.k.add(new T.TorusGeometry(1.25,.11,8,30),OAK,0,null,50);
      K.gold(new T.TorusGeometry(1.25,.05,6,30),0,0,.09);
      K.gold(new T.CylinderGeometry(.26,.26,.32,14),0,0,0,PI/2);
      for(let i=0;i<8;i++){const a=i/8*TAU;K.pole([S(a)*.2,C(a)*.2,0],[S(a)*1.75,C(a)*1.75,0],.06,.05,OAK,7)}
    });
    planks(K,4,3.2,9);
    coins(K,7,1.6,1.2,1.3);
    bar([-1.1,.8,0],[1.1,.8,0],.5);
    return[[-1.6,0,.8,.7]]
  }
};
/* ---- where they lie ---- metres from home along the way, metres to the side, which way it is turned */
const L=[];
for(const[i,[id,u,v,ry]]of[
  ['cask',184,-3,.6],['cannon',236,7,2.2],['cask',258,-27,2.9],
  ['casks',349,7,.4],['mast',372,-11,2.4],['chest',384,7,.35],['cannons',398,-15,1.2],
  ['ribs',414,11,.4],['wheel',424,-7,2.6],['casks',437,-17,2],['anchor',449,15,2.3],['cannon',457,-4,.9],['chest',466,9,-.5],
  ['ribs2',478,-14,3.5],['cannons',490,12,4],['casks',500,-3,5.2],['cask',509,16,1],['cannon',514,-15,3.9]
].entries()){
  const wide={mast:6,ribs:8,ribs2:6.5,casks:4.5,cannons:4.5,anchor:5}[id]||3;
  // the quietest sand close to there: in the valleys, not across a crest, off clearings, gardens and the rocks
  let b=null;
  for(let t=0;t<60;t++){
    const[x,z]=at(u+(t?hash(i,t)-.5:0)*20,v+(t?hash(t,i+50)-.5:0)*20);
    if(WILDS.flatAt(x,z)>.15||L.some(p=>Math.hypot(p.x-x,p.z-z)<p.r+wide+1)||PASSAGE.SPOTS.some(p=>Math.hypot(p.x-x,p.z-z)<p.r+wide+1)||DEPOSITS.at(x,z,wide))continue;
    const w=OASES.plotAt(x,z),f=OASES.findOf(Math.floor(x/120),Math.floor(z/120));
    if(w&&Math.hypot(w.x-x,w.z-z)<w.r+wide||f&&Math.hypot(f.x-x,f.z-z)<f.r+wide+2)continue;
    const q=EMBERLIFE.rough(x,z,wide*.9)+(t?.3:0)+(id=='mast'?0:5*WILDS.dune(x,z)+3*Math.hypot(H(x+1.5,z)-H(x-1.5,z),H(x,z+1.5)-H(x,z-1.5))/3);
    if(!b||q<b.q)b={x,z,q}
  }
  if(!b)continue;
  const{x,z}=b,e=wide*.6,ry2=Math.atan2(-ux,-uz)+ry;
  L.push({id,n:i,x,z,r:wide,off:false,ry:ry2,gx:(H(x+e,z)-H(x-e,z))/2/e,gz:(H(x,z+e)-H(x,z-e))/2/e,y:H(x,z),lines:[],grow:[]})
}

/* ---- what is solid and what grows on it, known before the model is made ---- */
const tools=f=>GALLEON.craft(f,coarse);
function shape(p){
  const o=new T.Object3D;
  o.position.set(p.x,p.y-.05,p.z);
  // lean with the sand first, then turn
  const up=new T.Vector3(0,1,0),f=p.id=='mast'?.4:1;
  o.quaternion.setFromUnitVectors(up,new T.Vector3(-p.gx*f,1,-p.gz*f).normalize()).multiply(new T.Quaternion().setFromAxisAngle(up,p.ry));
  o.updateMatrix();
  p.m=o.matrix.clone();
  const back=p.m.clone().invert(),e=new T.Vector3;
  sand=(x,z)=>{
    e.set(x,0,z).applyMatrix4(p.m);
    e.y=H(e.x,e.z);
    return e.applyMatrix4(back).y
  };
  let extra=null;
  const kit=tools(K=>{
    const L=MAKERS[p.id](K,(a,b,r)=>p.lines.push([a,b,r]));
    p.grow=L;
    extra=L.extra
  });
  p.o=new T.Group;
  const m=new T.Mesh(kit.geo(),RUINS.m);
  m.castShadow=m.receiveShadow=true;
  p.o.add(m);
  if(extra)p.o.add(extra);
  p.o.position.copy(o.position);
  p.o.quaternion.copy(o.quaternion);
  p.o.userData.wreck=p.id;
  p.o.visible=false;
  scene.add(p.o);
  const v=new T.Vector3,w=new T.Vector3;
  p.balls=p.lines.flatMap(([a,b,r])=>{
    v.set(...a).applyMatrix4(p.m);
    w.set(...b).applyMatrix4(p.m);
    const n=Math.max(1,Math.ceil(v.distanceTo(w)/r));
    return Array.from({length:n+1},(_,i)=>({o:{x:v.x+(w.x-v.x)*i/n,y:v.y+(w.y-v.y)*i/n,z:v.z+(w.z-v.z)*i/n,get off(){return p.off}},q:r,h:1}))
  })
}
let wait=0;
const{CELL}=WILDS.kit,was=WILDS.dress,HUES=['#ff8a5c','#ff9fb0','#c58bff','#ffc86a','#7fc8e0'];
WILDS.dress=c=>{
  was(c);
  for(const p of L){
    if(Math.abs(p.x-c.x)>CELL/2+16||Math.abs(p.z-c.z)>CELL/2+16)continue;
    if(!p.o){
      shape(p);
      wait=0
    }
    const mine=(x,z)=>Math.floor(x/CELL)==c.i&&Math.floor(z/CELL)==c.j;
    for(const b of p.balls)if(mine(b.o.x,b.o.z))c.rocks.push(b);
    if(!mine(p.x,p.z))continue;
    // coral took the bigger things first
    const G={},v=new T.Vector3;
    p.grow.forEach(([x,y,z,s],i)=>{
      v.set(x,y,z).applyMatrix4(p.m);
      if(y<.01)v.y=H(v.x,v.z)-.05*s;
      const kd=['c_rose','anem','c_stag','c_fan','anem'][(i+p.n*2)%5];
      (G[kd]||=[]).push({x:v.x,y:v.y,z:v.z,s:kd=='anem'?s*1.7:s*.85,r:i*2.4,b:1,c:HUES[(i+p.n)%5]})
    });
    OASES.plant(c,G,()=>.5)
  }
};
// the plants of the region keep off it
const plot=WILDS.plot;
WILDS.plot=(x,z,reach)=>{
  const u=x*ux+z*uz;
  if(u>170&&u<FAR-50&&Math.abs(x*uz-z*ux)<45)for(const p of L)if(Math.hypot(p.x-x,p.z-z)<p.r*.75)return p;
  return plot(x,z,reach)
};
function step(dt){
  if((wait-=dt)>0)return;
  wait=.4;
  const c=cam.position,see=level>2?110:level>1?140:185;
  for(const p of L){
    if(!p.o)continue;
    p.off=WILDS.taken(p.x,p.z,p.r*.6);
    p.o.visible=!p.off&&Math.hypot(p.x-c.x,p.z-c.z)<(p.id=='mast'?see*1.25:see)
  }
}
return{L,step,at}
})();
