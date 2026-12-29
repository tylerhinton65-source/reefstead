/* The city under Atlantis, behind the sealed door: the shapes, where you can stand and what you bump into. Load after oldships.js.
   One global: UNDERCITY. js/game/undercity.js draws it and lets you walk in it.
   Tyler, Dec 29 2026: "make it fucking huge and grand", and from three looks: dry, with the lights on, and you walk.
   Rings of land and water round a crystal heart, as Plato tells it. Space of its own: 0,0 is the heart, y 0 the water of the canals,
   and -z is where you come in, high on a column. What you can walk ends at LAND.rim. Past it the city climbs on as simple houses
   (js/game/undercity.js draws thousands of them from one shape).
   parts(low)   a generator: {n, kit, at, r, lod}. lod 'near' and 'far' are the same thing twice, with and without its small detail.
   floor(x,z,y) the highest place to stand that is not above y. solid(x,y,z): stone. wet(x,z): over a canal
   Kinds only used here: 64 orichalcum, 65 leaves, 66 the dome, 67 the standing water in the door, 68 falling water, 69 far houses */
const UNDERCITY=(()=>{
const K=ATLANTIS.kit,M=MASONRY,{T,PI,TAU,S,C,mix,cl,ss,hash,n3,STONE,PALE,GOLD,AQUA,EMBER,GRID,geom,hewn,sweep,archWall,ringTop,put,tone,blk,column,cornice,shard,tower,light,glowRing,brazier,note,feel}=K;
const ORI='#c65a30',WARM='#ffb765',LEAF=['#6f9a3e','#86ad4a','#4f7f3c'];
// how far out, and how high. `up`: the column with the balcony: how far from the middle, how thick, and how high the balcony is
const LAND={isle:15.5,in0:28,in1:42,quay:54.5,t1:61.2,t2:67.8,rim:86,y0:2.4,y1:15.72,y2:28.42,up:{z:-100,r:9,y:48,out:9}};
const FAR={r0:92,n:13,run:13,y0:22,rise:6,R:264,y:102,H:150,col:[112,8]}; // the far city: rings that climb, the dome over all, and its columns
const domeAt=r=>FAR.y+FAR.H*Math.sqrt(Math.max(0,1-(r/FAR.R)**2));
const guest={solids:new Map,lamps:[],plants:[],paved:[],domes:[]},spare={solids:new Map,lamps:[],plants:[],paved:[],domes:[]};
const lamps=[],floors=[];
let lo=false; // the plain version: seen from afar, or on a phone
const lampAt=(x,y,z,c,r,p=1)=>{if(!lo)lamps.push({x,y,z,c:new T.Color(c),r,p})};
const angle=a=>((a+PI)%TAU+TAU)%TAU-PI;
// is the angle a between a0 and a1?
const within=(a,a0,a1)=>{const m=(a0+a1)/2;return Math.abs(angle(a-m))<=(a1-a0)/2};
const box=(k,w,h,d,x,y,z,c,rx=0,ry=0,rz=0,kd=47)=>lo?k.add(new T.BoxGeometry(w,h,d),c,0,k.m(x,y,z,rx,ry,rz),kd):blk(k,w,h,d,x,y,z,c,rx,ry,rz,.05,kd);

/* ---- where you can stand, and what is solid. Only noted once, while the detailed version is made ---- */
const stand=f=>{if(!lo)floors.push(f)};
const ringFloor=(r0,r1,y,a0=0,a1=TAU,but)=>stand((x,z)=>{const r=Math.hypot(x,z);if(r<r0||r>r1)return null;const a=Math.atan2(x,z);return a1-a0<TAU-.001&&!within(a,a0,a1)||but&&but(a,r)?null:y});
const wallRing=(R,d,y0,y1,a0=0,a1=TAU,but)=>{if(lo)return;
  const n=Math.max(1,Math.ceil((a1-a0)*R/12));
  for(let i=0;i<n;i++){
    const b0=mix(a0,a1,i/n),b1=mix(a0,a1,(i+1)/n),P=[b0,(b0+b1)/2,b1],X=P.map(a=>S(a)*R),Z=P.map(a=>C(a)*R);
    note((x,y,z)=>{if(y<y0||y>y1)return false;const r=Math.hypot(x,z);if(Math.abs(r-R)>d/2)return false;const a=Math.atan2(x,z);return within(a,b0,b1)&&!(but&&but(a,y-y0,r))},Math.min(...X)-d,Math.max(...X)+d,Math.min(...Z)-d,Math.max(...Z)+d)
  }};

/* ---- pieces ---- */
// a lit window: a glowing pane. glow holds a number of its own for each, so that no two rooms are lit alike
const win=(k,x,y,z,ry,w,h,id,deep=.3)=>{const s=new T.Shape,r=w/2;s.moveTo(-r,0);s.lineTo(r,0);s.lineTo(r,h-r);s.absarc(0,h-r,r,0,PI,false);s.closePath();const g=new T.ShapeGeometry(s,lo?3:8);k.at(x,y,z,ry,()=>put(k,g,WARM,48,0,0,-deep+hash(id,3)*.001,0,0,0,hash(id,7)))};
// one storey of a ring of arches. inn: it looks to the middle. open: arches without a window, to walk through
function storey(k,R,y,H,a0,a1,inn,o={}){
  const s=inn?-1:1,n=Math.max(1,Math.round((a1-a0)*R/4.6))|(o.open?1:0),da=(a1-a0)/n,W=2*R*Math.tan(da/2),ow=Math.min(W*.62,2.9),oh=H*.74,d=.9,way=i=>o.open&&o.open(i,n);
  for(let i=0;i<n;i++){
    const a=a0+(i+.5)*da,ry=inn?a+PI:a;
    k.at(S(a)*R,y,C(a)*R,ry,()=>{
      put(k,archWall(W+.05,H,d,ow,oh,lo?3:8),tone(STONE,i+y,.07),40);
      if(!lo)put(k,archWall(ow+.7,oh+.36,.22,ow-.03,oh-.015,8),PALE,47,0,0,d/2);
      if(way(i))return;
      win(k,0,.12,-d/2-.02,0,ow+.05,oh,i*3.1+y*7+R,.05);
      if(!lo&&y>4)blk(k,ow+.5,.9,.16,0,.5,d/2-.1,PALE,0,0,0,.04,47)
    });
    const b=a0+i*da,q=R+s*(d/2+.1);
    if(lo)k.at(S(b)*q,y,C(b)*q,b,()=>put(k,new T.BoxGeometry(.62,H,.5),PALE,47,0,H/2,0));
    else k.at(S(b)*q,y,C(b)*q,b,()=>column(k,0,0,0,.34,H-.15,{ry:0}));
    if(i%2==0)lampAt(S(a)*(R+s*2.4),y+H*.55,C(a)*(R+s*2.4),WARM,8,1.1)
  }
  wallRing(R,1.25,y-.3,y+H,a0,a1,o.open&&((a,h)=>{const t=(angle(a-(a0+a1)/2)+(a1-a0)/2)/da,i=Math.floor(t);return way(i)&&Math.abs(t-i-.5)*W<ow/2&&h<oh-.4}));
  const e=.55,sg=Math.ceil((a1-a0)*(lo?14:30));
  put(k,sweep(inn?[[R+1.2,y+H+.7],[R-e-.75,y+H+.7],[R-e-.7,y+H+.35],[R-e-.2,y+H+.15],[R-e-.1,y+H-.12],[R+.4,y+H-.12]]:[[R-.4,y+H-.12],[R+e+.1,y+H-.12],[R+e+.2,y+H+.15],[R+e+.7,y+H+.35],[R+e+.75,y+H+.7],[R-1.2,y+H+.7]],a0,a1,sg,{ends:1}),PALE,47)
}
const band=(k,R,y,h,a0,a1,inn,kd=42)=>put(k,sweep(inn?[[R,y+h],[R,y]]:[[R,y],[R,y+h]],a0,a1,Math.ceil((a1-a0)*(lo?14:32)),{band:1}),PALE,kd);
function railing(k,R,y,a0,a1,skip,bare){ // bare: somebody else says what is solid
  const n=Math.max(1,Math.round((a1-a0)*R/(lo?4.4:2.2))),da=(a1-a0)/n;
  for(let i=0;i<n;i++){
    const a=a0+(i+.5)*da,W=R*da;if(skip&&skip(a))continue;
    k.at(S(a)*R,y,C(a)*R,a,()=>{
      box(k,W+.04,.18,.44,0,1.02,0,PALE);box(k,.4,1,.4,-W/2,.5,0,PALE);
      if(!lo)for(let j=0;j<3;j++)put(k,sweep([[.08,0],[.16,.3],[.07,.65],[.13,.95]],0,TAU,6,{round:1}),PALE,47,-W/2+.62+j*(W-1.24)/2,0,0)
    })
  }
  if(!bare)wallRing(R,.5,y-.2,y+1.5,a0,a1,skip&&(a=>skip(a0+(Math.floor((angle(a-(a0+a1)/2)+(a1-a0)/2)/da)+.5)*da)))
}
function tree(k,x,y,z,s,id){
  k.st([x,y,z],[x+.2*s,y+3.2*s,z],.16*s,'#7a5a3c',lo?4:7);
  const n=lo?6:18;
  for(let i=0;i<n;i++){
    const a=i*2.4,h=(i+.5)/n,r=S(h*PI)*1.45*s,g=new T.IcosahedronGeometry((lo?1:.66+hash(i,id)*.35)*s,lo?0:2),p=g.attributes.position;
    for(let j=0;j<p.count;j++){const f=.74+.5*n3(p.getX(j)*1.6/s+i,p.getY(j)*1.6/s,p.getZ(j)*1.6/s+id);p.setXYZ(j,p.getX(j)*f,p.getY(j)*f*.8,p.getZ(j)*f)}
    g.computeVertexNormals();put(k,g,tone(LEAF[(i+id)%3],i+id,.2),65,x+.2*s+S(a)*r,y+(3.1+h*2)*s,z+C(a)*r)
  }
  if(!lo)K.post(x,z,.3*s,y,y+2.4*s)
}
function cypress(k,x,y,z,h,id){
  const g=sweep([[0,.2],[.34*h/4,.7],[.42*h/4,h*.35],[.26*h/4,h*.7],[0,h]],0,TAU,lo?6:14,{round:1}),p=g.attributes.position;
  for(let j=0;j<p.count;j++){const f=.8+.5*n3(p.getX(j)*3+id,p.getY(j)*2,p.getZ(j)*3);p.setX(j,p.getX(j)*f);p.setZ(j,p.getZ(j)*f)}
  g.computeVertexNormals();put(k,g,LEAF[2],65,x,y,z);
  if(!lo)K.post(x,z,.35,y,y+h*.7)
}
// ivy over an edge: three strands of small leaves
function hang(k,R,y,a,len,inn){
  for(let st=0;st<(lo?1:3);st++){
    const l=len*(1-.28*st),a1=a+(st-1)*.55/R+(hash(st,a)-.5)*.3/R,n=l*(lo?1.6:7);
    for(let j=0;j<n;j++){
      const t=j/n,r=R+(inn?-1:1)*(.05+.16*hash(j,a*9+st)),w=(lo?.42:.13)+.1*hash(j,a+st),b=a1+(hash(j,a+2)-.5)*.36/R;
      const g=lo?new T.IcosahedronGeometry(w,0):new T.CircleGeometry(w,5);
      if(!lo)g.scale(.8,1.35,1);
      put(k,g,tone(LEAF[(j+st)%3],j,.3),65,S(b)*r,y-t*l,C(b)*r,lo?0:(hash(j,1)-.5)*.9,lo?0:b+(inn?PI:0)+(hash(j,3)-.5)*1.4,(hash(j,5)-.5)*.8)
    }
  }
}
const lampPost=(k,x,y,z,h=3.2,far=12)=>{k.st([x,y,z],[x,y+h,z],.08,GOLD,lo?4:7);k.sp(.32,x,y+h+.3,z,WARM,1,1,1.3,1,lo?6:12);lampAt(x,y+h+.2,z,WARM,far,1);if(!lo)K.post(x,z,.25,y,y+h)};
/* a stair that bends round a middle (x,z): from the angle a0 at y0 to a1 at y1, between r0 and r1. mass: solid stone below it down to
   this height, or null: it hangs on brackets */
function helix(k,x,z,r0,r1,a0,a1,y0,y1,mass){
  const R=(r0+r1)/2,L=Math.abs(a1-a0)*R,n=Math.round(Math.abs(y1-y0)/(lo?.42:.21)),q=(a0+a1)/2,w=Math.abs(a1-a0)/2,W=r1-r0,nb=Math.max(1,Math.round(L/3.3)),under=j=>Math.max(y0,mix(y0,y1,j/nb)-.7);
  for(let i=0;i<n;i++){
    const a=mix(a0,a1,(i+.5)/n),y=mix(y0,y1,(i+.5)/n)+Math.abs(y1-y0)/n/2,h=mass==null?.5:y-under(Math.floor((i+.5)/n*nb));
    k.at(x+S(a)*R,0,z+C(a)*R,a,()=>{
      put(k,new T.BoxGeometry(Math.abs(a1-a0)/n*r1+.02,h,W),tone(PALE,i%5,.04),47,0,y-h/2,0);
      for(const e of mass==null?[1]:x?[1]:[-1]){if(i%(lo?4:6)==0)box(k,.3,1.05,.3,0,y+.5,e*(W/2-.2),PALE);put(k,new T.BoxGeometry(Math.abs(a1-a0)/n*r1+.05,.2,.34),PALE,47,0,y+1.08,e*(W/2-.2))}
      if(mass==null&&i%18==9)for(let j=0;j<4;j++)put(k,lo?new T.BoxGeometry(.8,.9,W*(.9-.2*j)):hewn(.8,.9,W*(.9-.2*j),.08),STONE,40,0,y-.9-j*.85,-W*.1*j);
    });
    if(i%30==15)lampPost(k,x+S(a)*(r1-.2),y+1.1,z+C(a)*(r1-.2),1.5,13)
  }
  // under a stair of stone: a row of tall lit arches that grow with it
  if(mass!=null)for(let j=1;j<nb;j++){
    const a=mix(a0,a1,(j+.5)/nb),H=under(j)-y0,n=H>7.6?2:1,bw=Math.abs(a1-a0)/nb*(r0+.3)+.06;
    k.at(x+S(a)*(r0+.3),y0,z+C(a)*(r0+.3),a+PI,()=>{for(let e=0;e<n;e++)k.at(0,e*H/n,0,0,()=>{
      const h=H/n,oh=h*.8,ow=Math.min(1.9,oh*.8);
      put(k,archWall(bw,h,.6,ow,oh,lo?3:8),tone(STONE,j,.06),40);
      if(!lo)put(k,archWall(ow+.5,oh+.25,.16,ow-.03,oh-.015,8),PALE,47,0,0,.33);
      win(k,0,.06,-.2,0,ow+.05,oh,j*2.7+e+a0*9,.05);
      if(e)box(k,bw,.22,.8,0,0,.05,PALE)
    })})
  }
  if(lo)return;
  const at=(X,Z)=>{const r=Math.hypot(X-x,Z-z);if(r<r0-.1||r>r1)return null;const t=angle(Math.atan2(X-x,Z-z)-q)/w*Math.sign(a1-a0);return Math.abs(t)>1?null:mix(y0,y1,(t+1)/2)};
  stand(at);
  const e=mass==null||x?r1-.2:r0+.2;
  note((X,Y,Z)=>{const y=at(X,Z);if(y==null)return false;const r=Math.hypot(X-x,Z-z);return Math.abs(r-e)<.25&&Y>y-.4&&Y<y+1.4||Y<y-.25&&Y>(mass==null?y-.7:mass)},x-r1,x+r1,z-r1,z+r1)
}

/* ---- the four long halls on the ring of land: a feast, baths, a market and a room of stars ---- */
const HALLS=[
  (k,t)=>{ // the feast: one table after the other, laid for everybody
    for(const i of[-4,-3,-2,-1,1,2,3,4])t(i*.125,35,()=>{
      M.table(k,0,0,0,3.6,1.3);for(const s of[-1,1])M.bench(k,0,0,s*1.15,3.3);K.block(0,0,3.8,2.9,-.1,1);
      for(const s of[-1,1])for(let j=0;j<4;j++){const x=-1.35+j*.9;M.plate(k,x,.96,s*.4);M.cup(k,x+.28,.96,s*.42)}
      K.jar(k,0,.95,0,.36,i+9);for(const s of[-1,1])k.sp(.2,s*.8,1.02,0,s>0?'#b8472f':'#c99a3a',0,1.3,.5,1,12);
      M.chandelier(k,0,6.1,0,1.7,.9)
    });
    for(const i of[-3.5,-1.5,1.5,3.5])for(const s of[-1,1])t(i*.125,35+s*3.05,()=>M.banner(k,0,5.6,0,s>0?PI:0,1.1,3,M.WINE))
  },
  (k,t,a)=>{ // the baths: two long pools you walk round
    for(const s of[-1,1]){
      const a0=a+(s>0?.1:-.5),a1=a+(s>0?.5:-.1);
      K.put(k,K.sweep([[33.5,2.4],[33.5,2.85],[33.9,2.85],[33.9,2.5]].reverse(),a0,a1,24,{ends:1}),PALE,47);K.put(k,K.sweep([[36.1,2.5],[36.1,2.85],[36.5,2.85],[36.5,2.4]].reverse(),a0,a1,24,{ends:1}),PALE,47);
      K.put(k,K.ringTop(33.8,36.2,2.72,24,a0,a1),'#58e8dc',67);
      for(const e of[a0,a1])k.at(S(e)*35,2.4,C(e)*35,e,()=>box(k,.4,.46,3,0,.23,0,PALE));
      note((X,Y,Z)=>{const r=Math.hypot(X,Z);return r>33.5&&r<36.5&&Y<3.1&&Y>2&&K0(Math.atan2(X,Z),a0,a1)},-40,40,-40,40);
      for(let i=0;i<4;i++){const b=(s*(.13+i*.115));t(b,32.4,()=>{if(i%2)M.bench(k,0,0,0,1.8);else{K.jar(k,0,0,0,.8,i);tree(k,0,.9,0,.45,i+s)}});t(b+.05*s,35,()=>M.chandelier(k,0,6.1,0,1.5,.7,AQUA))}
    }
  },
  (k,t)=>{ // the market: stalls under cloth on both sides
    const CL=['#b8472f','#c99a3a','#2f7f86','#7a3f7c'];
    for(let i=0;i<8;i++){const b=(i<4?-.52+i*.125:.145+(i-4)*.125);for(const s of[-1,1])t(b+(s>0?.03:0),35+s*2.35,()=>{
      M.table(k,0,0,0,2.6,1);K.block(0,0,2.8,1.2,-.1,1.05);
      for(const e of[-1,1])k.st([e*1.35,0,-s*.6],[e*1.35,2.7,-s*.6],.05,GOLD,8);
      for(let j=0;j<6;j++)put(k,new T.BoxGeometry(.5,.05,1.9),j%2?'#eee2c8':CL[(i+(s>0?2:0))%4],47,-1.25+j*.5,2.85-.1*Math.abs(j-2.5)*.4,s*.1,s*.28);
      const q=(i+(s>0?1:0))%4;
      if(q==0)for(let j=0;j<5;j++)K.jar(k,-1+j*.5,.95,0,.34+.05*(j%2),j+i);
      else if(q==1)for(let j=0;j<14;j++)k.sp(.13,-1+(j%7)*.33,1.05+(j>6?.0:.0),(j>6?.2:-.2),['#c8452e','#d99a33','#7f9f48'][j%3],0,1,.95,1,10);
      else if(q==2)for(let j=0;j<6;j++)k.at(-1+j*.4,1.02,0,0,()=>box(k,.32,.12+.1*(j%3),.7,0,.05,0,CL[(j+i)%4],.03));
      else for(let j=0;j<5;j++)K.shard(k,-.9+j*.45,1.2,0,.1,.5+.1*(j%3))
    })}
    for(const i of[-3,-1,1,3])t(i*.14,35,()=>M.chandelier(k,0,6.1,0,1.2,.8))
  },
  (k,t)=>{ // the room of stars: planets on their stands, and two great spyglasses
    const C1=['#c8693a','#d9b36a','#3f8fa0','#a9563c','#cdb48a','#4a6fa8','#7fb0a0','#8a5a8c'];
    for(let i=0;i<8;i++){const b=(i<4?-.5+i*.125:.125+(i-4)*.125);t(b,35+(i%2?1.7:-1.7),()=>{K.planet(k,0,0,0,.42+.28*hash(i,4),C1[i],i);K.block(0,0,1,1,-.1,2.4)});t(b,35+(i%2?-2.4:2.4),()=>M.bench(k,0,0,0,1.6))}
    for(const s of[-1,1])t(s*.44,32.9,()=>{K.telescope(k,0,0,0,s*PI/2);K.block(0,0,1.4,1.4,-.1,2)});
    for(const i of[-3,-1,1,3])t(i*.14,35,()=>M.chandelier(k,0,6.1,0,1.1,1,AQUA))
  }
];
const K0=within;

/* ---- all of it ---- */
// where the four bridges are: half as wide as the gap in the rails
const bridge=(a,w)=>Math.abs(S(a*2))<w;
// curved stairs from the quay up to the first and the second terrace: [middle angle, half as long, up which way]
const STAIRS=[[PI-.62,.24,1],[PI+.62,.24,-1],[.62,.24,1],[-.62,.24,-1]];
const G0=.17; // half of the gap between two blocks of the inner ring
function*parts(low){
  lamps.length=floors.length=0;guest.solids.clear();spare.solids.clear();
  const out=[];let k;
  const open=(n,at,r,lod)=>{k=new MODELS.Kit;out.push({n,kit:k,at,r,lod});return k};
  // f twice: with its detail for nearby, and plain for afar. A phone only gets the plain one
  function*both(n,at,r,f){
    for(const plain of low?[true]:[false,true]){
      lo=plain;M.size(plain);const g=lo&&!low?spare:guest,was=lo&&!low;
      open(n,at,r,low?null:plain?'far':'near');
      if(low)lo=false; // its floors, walls and lamps are still needed
      yield*steps(f,g,plain,low)
    }
    lo=false
  }
  function*steps(f,g,plain,low){
    if(low){ // once for what is solid, into a kit nobody sees, and once for the eye
      const real=k;k=new MODELS.Kit;lo=false;K.lend(guest,false,()=>f(k));k=real;lo=true;K.lend(spare,true,()=>f(k));lo=false
    }else{lo=plain;K.lend(g,plain,()=>f(k))}
    yield
  }
  const all=f=>{lo=false;K.lend(guest,!!low,()=>f(k))};
  const flush=function*(){yield*out.splice(0)};

  // the island in the middle, and the heart over it
  open('isle',[0,10,0],20);
  all(k=>{
    const P=[[15.4,.7]];for(let i=0;i<9;i++)P.push([15.5-(i+1)*.62,.7+i*.42],[15.5-(i+1)*.62,.7+(i+1)*.42]);P.push([0,.7+9*.42]);
    put(k,sweep([[16.6,-6],[16.6,1],[15.4,1]],0,TAU,low?48:96),PALE,40);put(k,sweep(P,0,TAU,low?48:96),PALE,47);band(k,16.63,.1,.8,0,TAU,0);
    const top=.7+9*.42;glowRing(k,8.6,top+.03,low?48:96);
    for(let i=0;i<8;i++){const a=(i+.5)/8*TAU;k.at(S(a)*8.2,top,C(a)*8.2,a+PI,()=>{ // golden claws that hold the light
      k.add(new T.TubeGeometry(new T.CatmullRomCurve3([[0,-.3,-1.6],[0,1.8,-2.6],[0,5,-1.9],[0,8,.6],[0,9.2,3]].map(p=>new T.Vector3(...p))),low?12:24,.42,low?6:10),GOLD,0,null,43);k.sp(.55,0,9.3,3.1,GOLD,0,1,1,1,14)});
      K.post(S(a)*10,C(a)*10,.8,top,top+6)}
    stand((x,z)=>{const r=Math.hypot(x,z);return r>16.6?null:r>15.5?1:Math.min(top,.7+Math.max(0,Math.ceil((15.5-r)/.62))*.42)});
    note((X,Y,Z)=>X*X+Z*Z<9&&Y>7&&Y<50,-3,3,-3,3)
  });
  open('heart',[0,28,0],22);out[out.length-1].heart=1;
  all(k=>{
    const cry=(r,h,x,y,z,rx,rz)=>{const g=sweep([[0,-h*.5],[r*.55,-h*.38],[r,-h*.08],[r*.9,h*.2],[r*.45,h*.4],[0,h*.52]],0,TAU,7).toNonIndexed();g.computeVertexNormals();put(k,g,AQUA,46,x,y,z,rx,0,rz)};
    cry(4,36,0,29,0,0,0);
    for(let i=0;i<7;i++){const a=i/7*TAU+.3,q=.8+.4*hash(i,2);cry(1.35*q,17*q,S(a)*4.2,24+3*hash(i,5),C(a)*4.2,C(a)*.2,-S(a)*.2)}
    for(let i=0;i<9;i++){const a=i/9*TAU,q=.6+.5*hash(i,9);cry(.7*q,8*q,S(a)*6,17+4*hash(i,8),C(a)*6,C(a)*.42,-S(a)*.42)}
  });
  // its three golden rings, each made flat round 0, to be turned
  for(const[R,w,tilt]of[[9.5,.5,[.25,.1]],[11.5,.6,[-.3,.35]],[13.8,.7,[.12,-.42]]]){
    open('ring',[0,30,0],16);out[out.length-1].spin=tilt;
    all(k=>{const n=low?64:128;
      put(k,sweep([[R-.18,-w],[R+.18,-w],[R+.18,w],[R-.18,w],[R-.18,-w]],0,TAU,n),GOLD,43);put(k,sweep([[R+.2,-w*.8],[R+.2,w*.8]],0,TAU,n,{band:1}),GOLD,42);put(k,sweep([[R-.2,w*.8],[R-.2,-w*.8]],0,TAU,n,{band:1}),GOLD,42);
      for(let i=0;i<12;i++){const a=i/12*TAU;put(k,new T.OctahedronGeometry(w*.8),AQUA,46,S(a)*R,0,C(a)*R)}})
  }
  yield*flush();

  // the ring of land between the waters: four blocks of houses with roof gardens, domes and towers. Their long halls are open
  for(let q=0;q<4;q++){
    const a0=q*PI/2+G0,a1=(q+1)*PI/2-G0,mid=(a0+a1)/2,at=[S(mid)*35,10,C(mid)*35];
    yield*both('block '+q,at,25,k=>{
      const mids=(i,n)=>i==Math.floor(n/2);
      storey(k,38.6,2.4,6.2,a0,a1,0,{open:mids});storey(k,37.4,9.3,5.2,a0+.05,a1-.05,0);storey(k,31.4,2.4,6.2,a0,a1,1,{open:mids});storey(k,32.4,9.3,5.2,a0+.05,a1-.05,1);
      const sg=lo?12:24;
      put(k,ringTop(31,39.3,9.32,sg,a0,a1),PALE,44);put(k,ringTop(31.8,38,15.2,sg,a0+.05,a1-.05),PALE,44);
      put(k,sweep([[31.4,8.55],[38.6,8.55]],a0,a1,sg),PALE,47); // the ceiling of the long hall
      ringFloor(30.2,39.7,9.32,a0,a1);ringFloor(31.5,38.4,15.2,a0+.05,a1-.05);
      note((X,Y,Z)=>Y>8.5&&Y<9.3&&Math.abs(Math.hypot(X,Z)-35)<4.6&&within(Math.atan2(X,Z),a0,a1),...span(a0,a1,30,40));
      note((X,Y,Z)=>Y>9.3&&Y<15.15&&Math.abs(Math.hypot(X,Z)-34.9)<3&&within(Math.atan2(X,Z),a0+.05,a1-.05),...span(a0,a1,31,39));
      for(const[a,ry]of[[a0,-PI/2],[a1,PI/2]]){
        k.at(S(a)*35,2.4,C(a)*35,a+ry,()=>{put(k,archWall(7.6,6.2,.9,3,5,lo?4:10),STONE,40);if(!lo){put(k,archWall(4,5.6,.3,2.97,4.98,10),PALE,47,0,0,.5);for(const e of[-1,1])column(k,e*2.9,0,1.1,.42,6,{})}});
        // solid, but for the doorway
        note((X,Y,Z)=>{const u=X*C(a)-Z*S(a),r=X*S(a)+Z*C(a);return Math.abs(u)<.5&&r>31&&r<39&&Y>2.2&&Y<8.6&&!(Math.abs(r-35)<1.5&&Y<7)},...span(a-.03,a+.03,30,40))
      }
      for(const e of[a0+.05,a1-.05])k.at(S(e)*34.9,9.3,C(e)*34.9,e+(e==a0+.05?-PI/2:PI/2),()=>{put(k,archWall(5.8,5.9,.7,2.2,3.9,lo?4:10),STONE,40);win(k,0,.1,-.4,0,2.2,3.9,q+9)});
      railing(k,38.8,10,a0+.02,a1-.02);railing(k,31.2,10,a0+.02,a1-.02);railing(k,37.9,15.85,a0+.07,a1-.07);railing(k,32,15.85,a0+.07,a1-.07)
    });
    // what stands in the long hall, and the ribs of its ceiling
    open('hall '+q,[at[0],4,at[2]],20,'near');M.size(!!low);
    all(k=>{
      HALLS[q](k,(b,r,f)=>K.within(k,K.frame(S(mid+b)*r,C(mid+b)*r,2.4,mid+b),f),mid);
      for(let i=0;i<=12;i++){const a=mix(a0+.02,a1-.02,i/12);k.at(S(a)*35,8.3,C(a)*35,a,()=>box(k,.4,.5,7,0,0,0,PALE))}
      for(let i=0;i<5;i++){const a=mix(a0,a1,(i+.5)/5);lampAt(S(a)*35,6.4,C(a)*35,q%2?'#8fe8e0':WARM,9,1)}
    });
    yield*flush();
    yield*both('roofs '+q,[at[0],24,at[2]],26,k=>{
      for(const[a,h,r,i]of[[a0+.2,30+q*2,2.3,q],[a1-.2,26+((q*5)%7),2.1,q+4]])K.within(k,K.frame(S(a)*35,C(a)*35,13),()=>tower(k,0,0,h-10,r,i*3+1));
      k.at(S(mid)*35,15.2,C(mid)*35,mid,()=>{const R=3.1+.4*(q%2),n=lo?14:48;
        for(let i=0;i<10;i++){const a=i/10*TAU;lo?put(k,new T.CylinderGeometry(.28,.3,4.4,5),PALE,47,S(a)*R,2.2,C(a)*R):column(k,S(a)*R,0,C(a)*R,.3,4.4,{ry:a});win(k,S(a+.314)*(R-1),0,C(a+.314)*(R-1),a+.314,1.25,3.4,i+q*20)}
        put(k,sweep([[R-1.05,0],[R-1.05,4.4]],0,TAU,n),STONE,40);cornice(k,R+.3,4.35,.8,0,TAU,n);
        const D=[],m=lo?5:10;for(let i=0;i<=m;i++){const a=i/m*PI/2;D.push([C(a)*(R+.4),4.9+S(a)*3.6])}
        const g=sweep(D,0,TAU,n,{round:1}),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setX(i,(i>>1)%(n+1)/n*14);put(k,g,GOLD,43);
        k.sp(.4,0,8.9,0,GOLD,0,1,1,1,lo?6:12);k.st([0,8.9,0],[0,10.8,0],.1,GOLD,5)});
      for(let i=0;i<9;i++){const a=mix(a0+.12,a1-.12,(i+.5)/9);if(Math.abs(a-mid)<.14)continue;(i%2?tree:cypress)(k,S(a)*(i%3?36.6:33.2),15.2,C(a)*(i%3?36.6:33.2),i%2?.75:4,i+q*9)}
      for(let i=0;i<34;i++){const a=mix(a0+.04,a1-.04,hash(i,q));hang(k,i%2?39.7:30.3,i%4<2?9.2:15.4,a,1+hash(i,q+3)*2.6,!(i%2))}
      K.post(S(mid)*35,C(mid)*35,3.4,15,21)
    });
    yield*flush()
  }
  yield*both('inner quay',[0,3,0],43,k=>{
    const n=lo?48:120;
    put(k,sweep([[28,2.4],[28,-6]],0,TAU,n),PALE,40);put(k,sweep([[42,-6],[42,2.4]],0,TAU,n),PALE,40);put(k,ringTop(28,42,2.4,n),PALE,44);
    band(k,42.03,1.2,.9,0,TAU,0);band(k,27.97,1.2,.9,0,TAU,1);ringFloor(28,42,2.4);
    for(const R of[28.5,41.5])railing(k,R,2.4,0,TAU,a=>bridge(a,.18));
    for(const[r0,r1]of[[-1,16.6],[28,42]])note((X,Y,Z)=>{const r=Math.hypot(X,Z);return r>r0&&r<r1&&Y<(r0<0?.5:2.2)},-43,43,-43,43)
  });
  // the bridges
  for(let q=0;q<4;q++)yield*both('bridges '+q,[S(q*PI/2)*35,4,C(q*PI/2)*35],22,k=>{
    const F=K.frame(0,0,0,q*PI/2);
    K.within(k,F,()=>{for(const[z0,z1]of[[14.8,29],[41,56]]){
      const L=z1-z0,n=lo?10:28,h=2.6,y=t=>2.45+S(t*PI)*h+(z0<20?(1-t)*-1.4:0),w=5.4;
      for(let i=0;i<n;i++){
        const t=(i+.5)/n,z=z0+t*L,sl=Math.atan2(y((i+1)/n)-y(i/n),L/n);box(k,w,.5,L/n+.1,0,y(t)-.25,z,PALE,-sl,0,0,44);
        for(const e of[-1,1]){
          box(k,.4,.3,L/n+.1,e*w/2,y(t)+1,z,PALE,-sl);if(i%2)box(k,.3,1,.3,e*w/2,y(t)+.5,z,PALE);
          const ya=Math.max(-3,.2+S(cl((t-.12)/.76,0,1)*PI)*3.2),b=t>.12&&t<.88?ya:-3;box(k,.5,Math.max(.2,y(t)-.4-b),L/n+.02,e*(w/2-.3),(y(t)-.4+b)/2,z,STONE,0,0,0,40)
        }
      }
      light(k,[...Array(15)].map((_,i)=>[0,y(i/14)+.09,z0+L*i/14]),.1);
      const on=(X,Z)=>{const u=X*C(q*PI/2)-Z*S(q*PI/2),v=X*S(q*PI/2)+Z*C(q*PI/2);return Math.abs(u)<w/2&&v>z0&&v<z1?y((v-z0)/L):null};stand(on);
      note((u,Y,v)=>{if(v<z0||v>z1||Math.abs(u)>w/2+.2)return false;const b=y((v-z0)/L);return Math.abs(Math.abs(u)-w/2)<.25&&Y<b+1.4&&Y>b-.6||Y<b-.3&&Y>b-.8},-3,3,z0,z1);
      for(const e of[-1,1])for(const z of[z0+.6,z1-.6]){box(k,1,3,1,e*3.3,3.2,z,PALE);k.sp(.42,e*3.3,5.1,z,WARM,1,1,1.3,1,lo?6:12);const p=F.to(e*3.3,z);lampAt(p[0],5.3,p[1],WARM,13,.85);K.block(e*3.3,z,1,1,1,4.8)}
    }})
  });
  yield*flush();

  // the outer land: a quay and two terraces of houses, all looking to the middle, and a wide walk on top
  const onStair=(a,r,m)=>STAIRS.some(([b,w])=>Math.abs(angle(a-b))<w+(m||0));
  // where the walls and the railing give way at the top of a stair
  const gap=(a)=>STAIRS.some(([b,w,d])=>Math.abs(angle(a-b-d*(w+.028)))<.03);
  yield*both('quay',[0,3,0],63,k=>{
    const n=lo?60:150;
    put(k,sweep([[54.5,2.4],[54.5,-6]],0,TAU,n),PALE,40);put(k,ringTop(54.5,63,2.4,n),PALE,44);band(k,54.47,1.2,.9,0,TAU,1);railing(k,55,2.4,0,TAU,a=>bridge(a,.12));
    ringFloor(54.5,62,2.4);
    note((X,Y,Z)=>{const r=Math.hypot(X,Z);return r>54.5&&r<64&&Y<2.2},-64,64,-64,64);
    for(let i=0;i<24;i++){const a=(i+.5)/24*TAU;lampPost(k,S(a)*55.9,2.4,C(a)*55.9)}
  });
  for(let q=0;q<8;q++){
    const a0=q*PI/4,a1=a0+PI/4,mid=(a0+a1)/2,at=r=>[S(mid)*r,15,C(mid)*r];
    yield*both('terrace '+q,at(65),30,k=>{
      const sg=lo?10:24;
      storey(k,62,2.4,6.6,a0,a1,1);storey(k,62.4,9.8,5.2,a0,a1,1);put(k,ringTop(61.5,70,15.7,sg,a0,a1),PALE,44);railing(k,61.2,15.75,a0,a1,gap);
      ringFloor(60.9,68.8,15.7,a0,a1);
      note((X,Y,Z)=>Y>2&&Y<15.6&&Math.abs(Math.hypot(X,Z)-65.6)<4.2&&within(Math.atan2(X,Z),a0,a1),...span(a0,a1,61,70));
      note((X,Y,Z)=>Y>15&&Y<28.3&&Math.abs(Math.hypot(X,Z)-77)<8.6&&within(Math.atan2(X,Z),a0,a1),...span(a0,a1,68,87))
    });
    yield*flush();
    yield*both('high houses '+q,at(72),30,k=>{
      const sg=lo?10:24;
      storey(k,68.6,15.7,6.2,a0,a1,1);storey(k,69,22.7,5,a0,a1,1);put(k,ringTop(68,LAND.rim+1,28.4,sg,a0,a1),PALE,44);railing(k,67.8,28.45,a0,a1,gap);
      ringFloor(67.5,LAND.rim+.6,28.4,a0,a1);
      const cut=a=>Math.abs(angle(a-PI))<.075; // here the great stair comes down
      railing(k,LAND.rim,28.4,a0,a1,a=>Math.abs(angle(a-PI))<.034);
      put(k,sweep([[LAND.rim+.9,10],[LAND.rim+.9,28.4]],a0,a1,sg),STONE,40);
      for(let i=0;i<3;i++){const a=mix(a0,a1,(i+.5)/3);if(cut(a))continue;lampPost(k,S(a)*77,28.4,C(a)*77,3.6,14);
        k.at(S(a+.05)*79,28.4,C(a+.05)*79,a,()=>{box(k,2.4,.16,.7,0,.55,0,PALE);for(const e of[-1,1])box(k,.3,.5,.6,e*.9,.25,0,STONE)})}
      for(let i=0;i<8;i++){
        const a=mix(a0,a1,(i+.5)/8),busy=onStair(a,0,.09);
        if(!busy)(i%3==1?cypress:tree)(k,S(a)*66.6,15.7,C(a)*66.6,i%3==1?5.2:.9+.25*hash(i,q),i+q*8);
        if(i%2&&!onStair(a+.03,0,.09))(i%4==1?cypress:tree)(k,S(a+.03)*70.3,28.4,C(a+.03)*70.3,i%4==1?6:1.1,i+q*8+99);
        if(i%2==0&&!cut(a))(i%4?tree:cypress)(k,S(a)*83.6,28.4,C(a)*83.6,i%4?1.3:6.5,i+q*8+50);
        if(i%2&&!onStair(a,0,.09))tree(k,S(a)*58.2,2.4,C(a)*58.2,.95,i+q)
      }
      for(let i=0;i<40;i++){const a=mix(a0,a1,hash(i,q+20));if(onStair(a,0,.04))continue;hang(k,i%2?60.2:66.9,i%2?15.5:28.2,a,1.2+hash(i,q+33)*4,1)}
    });
    yield*flush()
  }
  // stairs along the houses, from the quay to the walk on top
  for(const[i,[b,w,d]]of STAIRS.entries())yield*both('stairs '+i,[S(b)*62,14,C(b)*62],20,k=>{
    helix(k,0,0,58.6,60.9,b-d*w,b+d*w,2.4,15.7,1);helix(k,0,0,65,67.5,b-d*w,b+d*w,15.7,28.4,15);
    // a landing at the top of each, level with the terrace
    for(const[r0,r1,y,m]of[[58.6,61.2,15.7,2],[65,67.9,28.4,15.6]]){
      const e0=b+d*w,e1=e0+d*.056,a0=Math.min(e0,e1),a1=Math.max(e0,e1);
      put(k,sweep([[r0,m],[r0,y],[r1,y]].reverse(),a0,a1,3,{ends:1}),PALE,40);ringFloor(r0,r1,y,a0,a1);
      note((X,Y,Z)=>{const r=Math.hypot(X,Z);return r>r0&&r<r1&&within(Math.atan2(X,Z),a0,a1)&&(Y<y-.3&&Y>m||Y<y+1.4&&(r<r0+.4||Math.abs(angle(Math.atan2(X,Z)-e1))*r<.35))},...span(a0,a1,r0,r1));
      railing(k,r0+.2,y,a0,a1);
      k.at(S(e1)*(r0+r1)/2,y,C(e1)*(r0+r1)/2,e1,()=>{box(k,.4,.2,r1-r0,0,1.02,0,PALE);for(const e of[-1,0,1])box(k,.3,1,.3,0,.5,e*(r1-r0-.4)/2,PALE)})
    }
  });
  yield*flush();

  // the column you come in at: a balcony, and one great stair that winds down round it
  const U=LAND.up;
  yield*both('gate column',[0,50,U.z],42,k=>{
    const n=lo?30:72,H=domeAt(100);
    k.at(0,0,U.z,0,()=>{
      great(k,U.r,18,H,n);
      k.at(0,U.y,0,0,()=>{
        const g=sweep([[U.r-1,0],[U.r+U.out,0],[U.r+U.out,-1.2],[U.r+U.out-1,-1.8],[U.r+U.out-4,-3.6],[U.r+3.5,-6],[U.r-.5,-9]].reverse(),-1.25,1.25,lo?16:40,{ends:1});put(k,g,PALE,47);put(k,ringTop(U.r-.5,U.r+U.out,.02,lo?16:40,-1.25,1.25),PALE,44);
        railing(k,U.r+U.out-.5,0,-1.25,1.25,null,1);band(k,U.r+U.out+.02,-1.1,.9,-1.25,1.25,0);
        // the way in: a tall arch, and the water that stands in it
        k.at(0,0,U.r+.1,0,()=>{
          put(k,archWall(13,13,2.2,7,10.6,lo?6:20),STONE,40,0,0,-.2);put(k,archWall(8.8,11.7,.5,6.96,10.58,lo?6:20),GOLD,42,0,0,1);
          const s=new T.Shape;s.moveTo(-3.5,0);s.lineTo(3.5,0);s.lineTo(3.5,7.1);s.absarc(0,7.1,3.5,0,PI,false);put(k,new T.ShapeGeometry(s,20),'#58e8dc',67,0,0,.45,0,0,0,.7);
          for(const e of[-1,1]){lo?0:column(k,e*5.4,0,1.9,.7,11,{});brazier(k,e*8.2,0,3.4,1,16,EMBER)}
        })
      })
    });
    const z1=U.z+U.r;
    lampAt(0,U.y+6,z1+4,'#6ff0e4',14,.8);for(const s of[-1,1])lampAt(s*8.2,U.y+3.4,z1+3.6,EMBER,15,1.2);
    const onB=(X,Z)=>{const r=Math.hypot(X,Z-U.z);return r>U.r&&r<U.r+U.out&&Math.abs(Math.atan2(X,Z-U.z))<1.25};
    stand((X,Z)=>onB(X,Z)?U.y:null);
    note((X,Y,Z)=>{const r=Math.hypot(X,Z-U.z);if(r<U.r&&Y>18)return !(Math.abs(X)<3.4&&Z>z1-1.6&&Y>U.y-.2&&Y<U.y+9);if(!onB(X,Z))return false;return Y<U.y-.3&&Y>U.y-3||r>U.r+U.out-.8&&Y>U.y-.3&&Y<U.y+1.5||Y>U.y-.3&&Y<U.y+1.5&&Math.abs(Math.abs(Math.atan2(X,Z-U.z))-1.25)*r<.4&&r>U.r+5.2},-24,24,U.z-10,U.z+23);
    helix(k,0,U.z,U.r+.2,U.r+4.6,1.25,TAU-.16,U.y,28.6,null);
    // where it sets you down
    k.at(0,28.4,U.z,0,()=>put(k,sweep([[U.r,.25],[U.r+4.7,.25],[U.r+4.7,-1]].reverse(),-.17,.55,8,{ends:1}),PALE,44));
    stand((X,Z)=>{const r=Math.hypot(X,Z-U.z),a=Math.atan2(X,Z-U.z);return r>U.r&&r<U.r+4.8&&a>-.18&&a<.55?28.65:null})
  });
  yield*flush();

  // falling water, from the top walk to the terrace, and from the terrace into the outer canal
  open('falls',[0,14,0],70);
  all(k=>{for(let i=0;i<4;i++)k.at(0,0,0,(i+.5)*PI/2+.36,()=>{
    const fall=(z0,y0,z1,y1,w)=>{const n=12,p=[],nn=[],u=[],ix=[];for(let j=0;j<=n;j++){const t=j/n,z=mix(z0,z1,Math.sqrt(t)),y=mix(y0,y1,t);for(let e=0;e<=6;e++){p.push((e/6-.5)*w*(1+.15*t),y,z-.25*C((e/6-.5)*PI));nn.push((e/6-.5)*.5,0,-1);u.push(e/6*w,t*(y0-y1));if(j&&e){const v=j*7+e;ix.push(v,v-1,v-7,v-7,v-1,v-8)}}}put(k,geom(p,nn,u,ix),'#c8fff8',68)};
    fall(66.8,28.6,65,15.8,4.4);box(k,6,1,4.6,0,15.8,64,PALE);fall(60.4,16,53.4,0,4.6);k.sp(1,0,0,53,'#dffffa',0,3,.35,1.4,14)
  })});
  // the harbor: ships at the quay of the outer canal, afloat
  open('ships',[0,4,0],56);
  all(k=>{
    const sh=(L,B,D,c,a,mast)=>{const m=new MODELS.Kit().m(S(a)*48.6,-1.3,C(a)*48.6,0,a+PI/2);OLDSHIPS.make(k,{L,B,D,c,mast,sail:1,id:NaN},m)};
    sh(22,3.6,3.7,'#b8452e',.42,13);sh(17,2.9,3.1,'#2f7f86',-1.05,11);sh(17,2.9,3.1,'#c9952f',2.35,11);sh(19,3.1,3.3,'#7a3f7c',-2.3,12)
  });
  yield*flush();

  // the far rings: only their shape. The houses on them come from places()
  open('far rings',[0,60,0],270);
  all(k=>{
    const n=low?64:128;
    for(let j=0;j<FAR.n;j++){
      const r=FAR.r0+j*FAR.run,y=FAR.y0+j*FAR.rise,b=j?y-FAR.rise:y-14;
      put(k,sweep([[r,y],[r,b]],0,TAU,n),STONE,40);put(k,ringTop(r,r+FAR.run+.1,y,n),STONE,44);
      put(k,sweep([[r+.5,y+.9],[r-.3,y+.9],[r-.3,y-.6],[r,y-.6]],0,TAU,n),PALE,47)
    }
    const r=FAR.r0+FAR.n*FAR.run,y=FAR.y0+(FAR.n-1)*FAR.rise;put(k,sweep([[r,FAR.y+4],[r,y]],0,TAU,n),ORI,64)
  });
  open('dome',[0,170,0],280);
  all(k=>{
    const m=low?16:30,n=low?48:96,D=[];for(let i=0;i<=m;i++){const t=i/m*1.5;D.push([C(t)*FAR.R,FAR.y+S(t)*FAR.H])}
    const g=sweep(D.reverse(),0,TAU,n,{round:1}),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setX(i,(i>>1)%(n+1)/n*24);put(k,g,'#1d3f78',66);
    for(let i=0;i<24;i++){const a=i/24*TAU,P=[],Q=[];for(let j=0;j<=m;j++){const t=j/m*1.5,r=C(t)*FAR.R-1.4;P.push(new T.Vector3(S(a)*r,FAR.y+S(t)*(FAR.H-1),C(a)*r));Q.push([S(a)*(r-1.7),FAR.y+S(t)*(FAR.H-1)-.6,C(a)*(r-1.7)])}
      k.add(new T.TubeGeometry(new T.CatmullRomCurve3(P),m*2,1.5,low?5:8),GOLD,0,null,43);for(let j=0;j<m;j++)k.st(Q[j],Q[j+1],.22,'#8ffff0',4,1)}
    for(const t of[.02,.3,.62,.95,1.22]){const R=C(t)*FAR.R-1.2;k.add(new T.TorusGeometry(R,1.1,low?5:8,n),GOLD,0,k.m(0,FAR.y+S(t)*FAR.H,0,PI/2),43)}
    const R=C(1.5)*FAR.R;put(k,new T.CircleGeometry(R+1,48),'#bffff4',5,0,FAR.y-.5+S(1.5)*FAR.H,0,PI/2,0,0,1);k.add(new T.TorusGeometry(R+1.4,2.2,8,64),GOLD,0,k.m(0,FAR.y-.5+S(1.5)*FAR.H,0,PI/2),43)
  });
  open('great columns',[0,110,0],130);
  all(k=>{for(let i=1;i<8;i++){const a=PI+i/8*TAU;k.at(S(a)*FAR.col[0],0,C(a)*FAR.col[0],a,()=>great(k,FAR.col[1],20,domeAt(FAR.col[0]),low?20:44))}});
  yield*flush()
}
// one of the columns that hold up the dome: fluted, with rings of gold and a head like an open shell
function great(k,r,y0,y1,n){
  const h=y1-y0,g=sweep([[r,y0+4],[r*.98,y0+h*.3],[r*.9,y0+h*.7],[r*.84,y1-r*2.6]],0,TAU,n,{round:1}),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,(i>>1)%(n+1)/n*2,u.getY(i)*.2);
  put(k,g,STONE,41);
  put(k,sweep([[r*1.3,y0-6],[r*1.3,y0+1.6],[r*1.16,y0+2.4],[r*1.16,y0+3.4],[r,y0+4.4]],0,TAU,n),PALE,47);
  for(const t of[.2,.42,.64,.86])put(k,sweep([[r*.9,y0+h*t-1],[r*1.04,y0+h*t-.8],[r*1.04,y0+h*t+.8],[r*.86,y0+h*t+1]],0,TAU,n,{band:1}),GOLD,42);
  put(k,sweep([[r*.84,y1-r*2.6],[r*.95,y1-r*2.2],[r*1.25,y1-r*1.2],[r*2,y1-r*.3],[r*2.3,y1+4]],0,TAU,n,{round:1}),GOLD,43)
}
const span=(a0,a1,r0,r1)=>{const X=[],Z=[];for(let i=0;i<=8;i++)for(const r of[r0,r1]){const a=mix(a0,a1,i/8);X.push(S(a)*r);Z.push(C(a)*r)}return[Math.min(...X)-.5,Math.max(...X)+.5,Math.min(...Z)-.5,Math.max(...Z)+.5]};

/* the far city, as a list of places for a handful of simple shapes: {house:[x,y,z,turn,wide,high,deep,number],tower,tree,lamp} */
function places(low){
  const o={house:[],roof:[],tower:[],tree:[],lamp:[]};
  for(let j=0;j<FAR.n;j++){
    const r0=FAR.r0+j*FAR.run,y=FAR.y0+j*FAR.rise,n=Math.floor(TAU*r0/(low?11:7.6));
    for(let i=0;i<n;i++){
      const a=(i+.5*(j%2)+(hash(i,j)-.5)*.25)/n*TAU,s=i*7+j*131,road=Math.abs(angle(a*16))<16*2.2/r0;
      if(Math.abs(angle(a-PI))<14/r0&&j<2)continue; // the gate column
      if([1,2,3,4,5,6,7].some(q=>Math.hypot(S(a)*(r0+6)-S(PI+q/8*TAU)*FAR.col[0],C(a)*(r0+6)-C(PI+q/8*TAU)*FAR.col[0])<13))continue;
      if(road){if(i%2)o.lamp.push([S(a)*(r0+1.4),y+2.6,C(a)*(r0+1.4)]);continue}
      const k=hash(s,1),w=4.4+hash(s,2)*2.4,h=k<.12?11+hash(s,3)*7:4+Math.floor(hash(s,3)*3)*2.9,d=4.6+hash(s,4)*1.6;
      if(k>.93){for(let e=0;e<3;e++)o.tree.push([S(a+(e-1)*2/r0)*(r0+3+e*2),y,C(a+(e-1)*2/r0)*(r0+3+e*2),3+hash(s,e)*3]);continue}
      if(k<.05&&j){o.tower.push([S(a)*(r0+6),y,C(a)*(r0+6),a,2+hash(s,5),17+hash(s,6)*17,s]);continue}
      o.house.push([S(a)*(r0+4.4),y,C(a)*(r0+4.4),a,w,h,d,s]);
      if(!low&&hash(s,8)>.35){const h2=h+2+hash(s,9)*4;o.house.push([S(a+.6/r0)*(r0+9.6),y,C(a+.6/r0)*(r0+9.6),a,w*.9,h2,d*.8,s+3])}
      if(hash(s,11)>.72)o.tree.push([S(a+4/r0)*(r0+2),y,C(a+4/r0)*(r0+2),2.4+hash(s,12)*2.6]);
      if(i%5==2)o.lamp.push([S(a+3.6/r0)*(r0+1.2),y+2.6,C(a+3.6/r0)*(r0+1.2)])
    }
  }
  return o
}
const floor=(x,z,y)=>{let b=null;for(const f of floors){const v=f(x,z);if(v!=null&&v<=y&&(b==null||v>b))b=v}return b};
const wet=(x,z)=>{const r=Math.hypot(x,z);return r>16.6&&r<28||r>42&&r<54.5};
return{LAND,FAR,hash,parts,places,floor,wet,lamps,domeAt,solid:(x,y,z)=>feel(guest.solids,x,y,z)}
})();
