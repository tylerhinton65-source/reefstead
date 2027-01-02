/* The Cold Comfort: a giant aircraft carrier from the war, on the sand below Ember Ridge, with her planes strewn round her
   and a small submarine alongside. Shapes, and where everything stands. She takes the place of the old small wreck, so
   her id among the places is still 'wreck': saves remember it.
   Load after warbirds.js, before wilds.js. One global: CARRIER. js/game/carrier.js draws and lights her.
   Everything is in the ship's own space: x is across (port, the side with the torn hole, is +x; the island tower is on -x),
   y up from the keel, z along (bow is +z). She leans over, so that space is tilted against the sea: use toShip and toWorld.
   CARRIER.parts(small)   a generator that makes the ship piece by piece, so nothing freezes: {n, kit, at, r, see}
   CARRIER.solid(x,y,z)   is this spot (in the world) inside steel? Noted down while she is made.
   CARRIER.ground         the hollow in the sand she lies in. Called by wilds.js, so it must stay the same for saved games.
   dark(x,y,z) says how dim each spot indoors is, so nothing has to be marked by hand. */
const CARRIER=(()=>{
const T=THREE,PI=Math.PI,TAU=PI*2,S=Math.sin,C=Math.cos,{hash,Kit}=MODELS,{n3}=PLACES,W=WARBIRDS;
const {tilt,by,put,box,lathe,ball,ring,disc,pole,pipe,wire,rail,loft,sheet,lines,col}=W;
const {GUN,GREY,PALE,RUST,DARK,BRASS,WHITE,YELLOW,RED,OLIVE,CANVAS}=col;
const mix=(a,b,t)=>a+(b-a)*t,cl=(v,a,b)=>v<a?a:v>b?b:v,ss=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const PLAN={
  at:[525,-470],y:-6,ry:-2.41,     // where, how high the sand lies, which way the bow points
  lean:.12,dip:.025,sunk:2.4,      // over to starboard, bow down, and how deep the keel is in the sand
  flat:104,reach:148,              // level sand out to here, and the hollow ends here
  low:1.6,crew:6.2,hang:10.4,roof:18.8,fly:20, // the decks. roof is the underside of the flight deck's beams
  isle:[23.4,26.8,30.2],           // the floors of the island tower above the flight deck
  sub:[57,-26,.62]                 // the submarine: across, along, and which way it points
};
const P=PLAN,SEA='#6f7e86',WALL='#93a39d',FLOOR='#5b686c',COLD='#d8e8ff',WARM='#ffd2a0',ALARM='#ff4a38';

/* ---------- where she lies ---------- */
const tiltM=new T.Matrix4().makeRotationFromEuler(new T.Euler(P.dip,0,P.lean)).multiply(new T.Matrix4().makeTranslation(0,-P.sunk,0));
const worldM=new T.Matrix4().makeTranslation(P.at[0],P.y,P.at[1]).multiply(new T.Matrix4().makeRotationY(P.ry)).multiply(tiltM),shipM=worldM.clone().invert(),levelM=tiltM.clone().invert();
const E=shipM.elements;
const toShip=(x,y,z)=>[E[0]*x+E[4]*y+E[8]*z+E[12],E[1]*x+E[5]*y+E[9]*z+E[13],E[2]*x+E[6]*y+E[10]*z+E[14]];
const toWorld=(x,y,z)=>new T.Vector3(x,y,z).applyMatrix4(worldM);
const co=C(P.ry),si=S(P.ry),local=(x,z)=>{x-=P.at[0];z-=P.at[1];return[x*co-z*si,x*si+z*co]};
const [SX,SZ,SR]=P.sub,sc=C(SR),sn=S(SR);
const bed=(a,b)=>{
  const u=(n3(a*.04,1.3,b*.04)-.5)*1.8+(n3(a*.16,4.1,b*.16)-.5)*.4;
  // sand swept up along the low side, round the bow, and against the submarine
  const p=(a-SX)*sc-(b-SZ)*sn,q=(a-SX)*sn+(b-SZ)*sc;
  return u+2.6*Math.exp(-((a+14)**2)/26-(b*b)/2400)+2.2*Math.exp(-(a*a)/90-((b-78)**2)/90)+1.4*Math.exp(-(a*a)/70-((b+74)**2)/90)
    -1.3*Math.exp(-((a-19)**2)/50-((b-8)**2)/200)+1.2*Math.exp(-((p+4)**2)/14-(q*q)/300)
};
function ground(x,z,h){
  const[a,b]=local(x,z),d=Math.hypot(a,b);
  if(d>P.reach)return h;
  return mix(P.y+floor(a,b),h,ss(P.flat,P.reach-2,d))
}
function floor(a,b){ // the sand near her, measured from P.y
  let y=bed(a,b);
  const k=indoors(a,b);
  if(k){
    // inside her the sand stays just under the steel floor, but it has blown in through the hole
    const low=(LOWY[0]*(a-LOWY[3])+LOWY[2]*(b-LOWY[5]))/-LOWY[1]+LOWY[4],drift=ss(12,1,Math.hypot(a-12,(b-7)*.8))*1.1;
    y=mix(y,Math.min(y,low-.65+Math.min(.35,drift)+drift+(drift?bed(a*3,b*3)*.12:0)),k)
  }
  // and under the floor of the submarine, or its shells would lie among the bunks
  const x=(a-SX)*sc-(b-SZ)*sn,z=(a-SX)*sn+(b-SZ)*sc,q=z>-24&&z<34?1-ss(2,3.3,Math.abs(x)):0;
  return q?mix(y,Math.min(y,(SUBY[0]*(a-SUBY[3])+SUBY[2]*(b-SUBY[5]))/-SUBY[1]+SUBY[4]-.45),q):y
}
// 1 inside the hull, 0 outside
const indoors=(a,b)=>Math.abs(b)>50||Math.abs(a)>15?0:(1-ss(-.5,2,Math.abs(a+.35)-half(b,P.low+1)))*(1-ss(44,48,b))*(1-ss(40,46,-b));
// the plane of the lowest floor, level with the sea: its tilt and a point on it
const SUBAT=()=>new Kit().m(SX,bed(SX,SZ)+1.75,SZ,.02,SR,-.16).clone();
const SUBY=(m=>[...new T.Vector3(0,1,0).transformDirection(m).toArray(),...new T.Vector3(0,-1.35,0).applyMatrix4(m).toArray()])(SUBAT());
const LOWY=[...new T.Vector3(0,1,0).transformDirection(tiltM).toArray(),...new T.Vector3(0,P.low,0).applyMatrix4(tiltM).toArray()];
// the sand near her is paler and colder, and dark indoors: how much of each
const tone=(x,z)=>{const d=Math.hypot(x-P.at[0],z-P.at[1]);if(d>170)return null;const[a,b]=local(x,z);return[1-ss(80,170,d),1-.6*indoors(a,b)]};
// colder, clearer water round her: she shows from far off, and it is nothing like the red ridge behind
const calm=(x,z)=>{const d=Math.hypot(x-P.at[0],z-P.at[1]);return d>290?0:1-ss(120,290,d)};
const toSub=(a,b)=>[(a-SX)*sc-(b-SZ)*sn,(a-SX)*sn+(b-SZ)*sc];
const near=(x,z,r=0)=>{const[a,b]=local(x,z);if(Math.abs(a)<20+r&&Math.abs(b)<84+r)return true;const[p,q]=toSub(a,b);return Math.abs(p)<4+r&&q>-27-r&&q<39+r};
// how much grass there is: none inside her or the submarine, pale sand round them, a few patches further out
const lawn=(x,z)=>{
  const d=Math.hypot(x-P.at[0],z-P.at[1]);
  if(d>170)return 1;
  if(near(x,z,2))return 0;
  const patch=ss(.5,.72,n3(x*.045,7.7,z*.045))*.9*ss(0,14,Math.min(d-20,near(x,z,8)?0:14));
  return mix(patch,1,ss(80,165,d))
};
// how high she reaches at a spot, for whatever swims over
const over=(x,z)=>{const[a,b]=local(x,z);return Math.abs(a)<22&&Math.abs(b)<84?P.y+(a<-8&&Math.abs(b-3)<20?44:21):near(x,z,3)?P.y+8:-999};

/* ---------- the hull ---------- */
const TOP=P.hang;
const B=z=>(z>14?11*Math.pow(Math.max(0,1-Math.pow((z-14)/62.6,2.5)),.72):z<-30?11*(1-.4*((-30-z)/46)**2):11)*(z<-67?Math.sqrt(Math.max(0,1-((-67-z)/9.3)**2)):1);
const lift=z=>z<-40?7.2*((-40-z)/36)**1.5:0,fwd=z=>ss(16,76,z);
const half=(z,y)=>{
  const l=lift(z),g=(y-l)/(TOP-l);
  if(g<=0)return 0;
  const p=g<.34?Math.pow(1-Math.pow(1-g/.34,2.4),.55):1;
  return B(z)*p*mix(1,.08+.92*Math.min(1.15,g)**1.3,fwd(z)*.96)
};
const shift=(z,y)=>fwd(z)**2*(y/TOP*7-2.5);
const hullAt=(z,y,s,off=0)=>[s*Math.max(.02,half(z,y)-off),y+off*(1-Math.min(1,Math.max(0,y-lift(z))/2)),z+shift(z,y)];
const unshift=(y,Z)=>{let z=Z;for(let i=0;i<4;i++)z=Z-shift(z,y);return z};
// raggedness of everything that was torn
const rag=(u,v)=>.34*(n3(u*.7,v*.7,3)-.5)+.3*(n3(u*2.1,v*2.1,9)-.5)+.1*S(u*4.3+v*2);
// the holes, each above 0 where the steel is gone. The raggedness fades out towards the middle of a hole,
// or scraps of steel would hang in it with nothing to hold them (Tyler, Jan 1 2027)
// L: the last few scraps the fading leaves, [u,v,radius], taken out by hand
const torn=(q,r,u,v,L)=>{q+=r*(1-ss(-.05,.15,q));if(L)for(const e of L)q=Math.max(q,.6*(1-Math.hypot(u-e[0],v-e[1])/e[2]));return q};
const gash=(z,y)=>torn(1-Math.hypot((z-7)/11.5,(Math.min(y,8.4)-6)/4.6),rag(z,y),z,y,[[-.4,2.5,.6],[18,4.3,.65],[17.8,4.8,.3]]);          // in the side of the hull, on +x. Straight up at the top, where wall and floor are gone too
const gash2=(z,y)=>torn(1-Math.hypot((z+50)/3.6,(y-7.6)/1.9),rag(z,y)*.7);     // a smaller one far aft on -x
const wound=(z,y)=>torn(1-Math.hypot((z-7)/9,(y-11)/4.6),rag(z,y),z,y,[[3.1,15.1,.6]]);            // the same blast, in the hangar's wall
const bite=(x,z)=>torn(1-Math.hypot((x-12)/6.4,(z-7)/8.5),rag(x,z));           // and in the hangar's floor
const crater=(x,z)=>torn(1-Math.hypot((x-3)/5,(z-7)/6.6),rag(x,z),x,z,[[-1.9,5.8,.5],[-.4,2.4,.3],[1.9,.9,.5]]);            // the hole in the flight deck
const sterngap=(z,y,s)=>z>-72?-9:torn(1-Math.hypot(half(z,y)/1.9,(y-11.6)/2.2),rag(half(z,y)*s,y)); // torn open at the very back, above the rudder
const hullGone=(z,y,s)=>Math.max(s>0?gash(z,y):gash2(z,y),sterngap(z,y,s));
// elevator wells in the flight deck, and hatches between the decks below: [x0,x1,z0,z1, the end where a stair comes up: 0 at z0, 1 at z1]
const WELL=[[-6,6,38,50],[-6,6,-50,-38]];
const HATCH={fly:WELL,hang:[[-8.6,-6.2,27,33,0],[-3,3,-30,-22],[-1.2,1.2,-54.3,-49.5,0]],crew:[[-1.2,1.2,24,29,1]],low:[]};
const inRect=(L,x,z)=>L.some(h=>x>h[0]&&x<h[1]&&z>h[2]&&z<h[3]);
// the flight deck is widest amidships, and rounds down over the stern
const edge=(z,s)=>s>0?z>60?mix(14.6,10,ss(60,82,z)):z<-66?mix(14.6,12.4,ss(-66,-82,z)):14.6:z>60?mix(13.6,10,ss(60,82,z)):z<-66?mix(13.6,12.4,ss(-66,-82,z)):13.6;
const flyY=z=>P.fly-2.2*ss(-72,-83,z)-.8*ss(74,82,z);
const ISL={x0:-19.4,x1:-12.6,z0:-9,z1:15};
// floors: id, from, to, and whether it follows the hull
const DECKS=[['low',-40,44],['crew',10,58],['crew',-56,-40],['hang',-75.8,75]];
const DOORSIDE=[[-34,-26],[-22,-14],[20,28],[31,37]]; // roller doors in the hangar's sides, open to the sea
const HX=10.7,HZ=56;

/* ---------- what you bump into ---------- */
const solids=new Map,GRID=6;
const note=(q,x0,x1,y0,y1,z0,z1)=>{
  for(let i=Math.floor(x0/GRID);i<=Math.floor(x1/GRID);i++)for(let h=Math.floor(y0/GRID);h<=Math.floor(y1/GRID);h++)for(let j=Math.floor(z0/GRID);j<=Math.floor(z1/GRID);j++){
    const key=(i+64)*65536+(h+16)*256+j+64;let l=solids.get(key);if(!l)solids.set(key,l=[]);l.push(q)
  }
};
const slab=(x0,x1,y0,y1,z0,z1)=>note((X,Y,Z)=>X>x0&&X<x1&&Y>y0&&Y<y1&&Z>z0&&Z<z1,x0,x1,y0,y1,z0,z1);
const block=(x,z,w,d,y0,y1,ry=0)=>{
  if(!ry)return slab(x-w/2,x+w/2,y0,y1,z-d/2,z+d/2);
  const c=C(ry),s=S(ry),R=Math.hypot(w,d)/2;
  note((X,Y,Z)=>{X-=x;Z-=z;return Y>y0&&Y<y1&&Math.abs(X*c-Z*s)<w/2&&Math.abs(X*s+Z*c)<d/2},x-R,x+R,y0,y1,z-R,z+R)
};
const bar=(a,b,r)=>{
  const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=u[0]*u[0]+u[1]*u[1]+u[2]*u[2]||1,lo=i=>Math.min(a[i],b[i])-r,hi=i=>Math.max(a[i],b[i])+r;
  note((X,Y,Z)=>{const t=cl(((X-a[0])*u[0]+(Y-a[1])*u[1]+(Z-a[2])*u[2])/l,0,1);return Math.hypot(X-a[0]-u[0]*t,Y-a[1]-u[1]*t,Z-a[2]-u[2]*t)<r},lo(0),hi(0),lo(1),hi(1),lo(2),hi(2))
};
// Floors and walls are at least .45 thick here: thinner, and a diver could end up inside one and be stuck.
// something with a shape of its own, standing at the kit's present place. q asks in its space, R is how far it reaches
const thing=(q,R)=>{
  const m=W.k.o.clone(),i=m.clone().invert().elements,x=m.elements[12],y=m.elements[13],z=m.elements[14];
  note((X,Y,Z)=>q(i[0]*X+i[4]*Y+i[8]*Z+i[12],i[1]*X+i[5]*Y+i[9]*Z+i[13],i[2]*X+i[6]*Y+i[10]*Z+i[14]),x-R,x+R,y-R,y+R,z-R,z+R)
};
function solid(x,y,z){
  if(!api.made||Math.abs(x-P.at[0])>115||Math.abs(z-P.at[1])>115)return null;
  const[a,b,c]=toShip(x,y,z);
  if(b<-6||b>50)return null;
  const s=a<0?-1:1,A=Math.abs(a);
  if(b>0&&b<TOP+1.2&&A<12&&c>-78&&c<84){
    const h=unshift(b,c);
    if(h>-76.2&&h<76.4&&(b<TOP||h>HZ-1||h<-HZ)){
      const w=half(h,b),w2=half(h,b+.3),d=(A-w+.15)/Math.sqrt(1+((w2-w)/.3)**2);
      if(Math.abs(d)<.34&&hullGone(h,b,s)<=0)return api.site;
      if(d<0)for(const[id,z0,z1]of DECKS){
        const e=P[id];
        if(b>e-.5&&b<e+.05&&h>z0&&h<z1&&!inRect(HATCH[id],a,h)&&bite(a,h)<=(id=='hang'?0:id=='crew'?.35:.6))return api.site
      }
    }
  }
  // the hangar's sides
  if(b>P.hang&&b<P.roof&&Math.abs(c)<HZ&&Math.abs(A-HX)<.28&&!(b<P.hang+5.6&&DOORSIDE.some(d=>c>d[0]&&c<d[1]))&&!(s>0&&wound(c,b)>0))return api.site;
  // the flight deck
  const f=flyY(c);
  if(b>f-1&&b<f+.06&&c>-83&&c<82&&A<edge(c,s)&&!inRect(WELL,a,c)&&crater(a,c)<=0)return api.site;
  const l=solids.get((Math.floor(a/GRID)+64)*65536+(Math.floor(b/GRID)+16)*256+Math.floor(c/GRID)+64);
  if(l)for(const q of l)if(q(a,b,c))return api.site;
  return null
}

/* ---------- how dim it is: below 0 indoors, that much daylight is taken away ---------- */
const spill=(d,r)=>Math.exp(-(d*d)/(r*r));
function dark(x,y,z){
  const A=Math.abs(x);
  if(y>P.fly-.05){
    // walls meet in the corners, so a corner counts as indoors when it belongs to an inner face
    const {x0,x1,z0,z1}=ISL,is=(v,...L)=>L.some(q=>Math.abs(v-q)<.02),X=x>x0+.12&&x<x1-.12||x>=x0&&x<=x1&&is(z,2.1,1.9,z0+.2,z1-.2),Z=z>z0+.12&&z<z1-.12||z>=z0&&z<=z1&&is(x,x0+.2,x1-.2);
    if(X&&Z&&z>=2.05&&y<P.isle[2]-.1)return y<P.isle[1]?-.52:-.3;
    if(X&&Z&&z<2.13&&y>P.isle[0]-1&&y<P.isle[1]+1)return-.5;
    return 0
  }
  if(y>=P.hang-.02&&y<flyY(z)-.1){ // under the flight deck, which bends down at both ends
    if(A>HX-.05||Math.abs(z)>HZ)return A<edge(z,Math.sign(x)||1)-.1&&Math.abs(z)>HZ?-.34:0;
    // daylight falls through the wells, the crater and the doors in the sides
    let l=spill(Math.hypot(x,z-44),11)+.75*spill(Math.hypot(x,z+44),9)+spill(Math.hypot(x-4,z-7),10);
    for(const d of DOORSIDE)l+=.5*spill(Math.hypot(HX-A,Math.max(0,d[0]-z,z-d[1])),4);
    return-.62*(1-.8*Math.min(1,l))
  }
  const h=unshift(y,z);
  // up to the very top of the hull's inside, and into the corners, or light triangles showed there. Not the hangar's own wall
  if(y>0&&y<P.hang&&A<half(h,y)-.06)return-.64*(1-.7*spill(Math.hypot(11-x,z-7),6.5));
  return 0
}

/* ---------- bigger pieces ---------- */
let k=null,small=false;
const lamps=[],signs=[];
const sign=(t,w,x,y,z,ry=0,c='#dfe6df',bg='#2a3a44')=>signs.push({t,w,x,y,z,ry,c,bg});
// a ship's lamp behind a small cage. It hangs at y, on a stem from the deck above
function lamp(x,y,z,c=COLD,q=1.7,reach=13,s=3){
  const over=y>3?[P.crew,P.hang,P.fly-.2,...P.isle].find(v=>v>y+.05):0;
  if(over)pole([x,y-.04,z],[x,over-.08,z],.045,.045,GUN,8);
  put(disc(.2,.08,14),GUN,55,x,y-.04,z);
  k.sp(.13,x,y-.22,z,c,1,1,1.35,1,10);
  for(let i=0;i<(small?0:4);i++){const a=i/4*TAU;pipe([[x+S(a)*.17,y-.07,z+C(a)*.17],[x+S(a)*.18,y-.3,z+C(a)*.18],[x,y-.44,z]],.014,GUN,55,4)}
  const p=new T.Vector3(x,y-.3,z).applyMatrix4(k.o);
  lamps.push({x:p.x,y:p.y,z:p.z,c,s,reach,k:q})
}
// a red alarm light on a wall. (nx,nz): the way the wall faces
function alarm(x,y,z,nx,nz,s=1.6,reach=7,q=1){
  tilt(x,y,z,0,Math.atan2(nx,nz),0,()=>{
    box(.4,.5,.1,0,0,.05,GUN);
    put(disc(.13,.16,14),GUN,55,0,0,.16,PI/2);
    k.sp(.12,0,0,.3,ALARM,1,1,1,1.2,10);
    if(!small)for(let i=0;i<2;i++)put(ring(.17,.016,16,PI),GUN,55,0,0,.24,0,PI/2,i*PI/2)
  });
  lamps.push({x:x+nx*.32,y,z:z+nz*.32,c:ALARM,s,reach,k:q})
}
function deck(id,z0,z1){ // the floor of one deck, following the hull
  const y=P[id],X=[...lines(-11.5,11.5,small?1.5:1)],f=id=='hang'?0:id=='crew'?.35:.6,near=z=>z>-8&&z<22;
  const xs=[...new Set([...X,...HATCH[id].flatMap(h=>[h[0],h[1]])])].sort((a,b)=>a-b);
  const zs=[...new Set([...lines(z0,z1,small?2.4:1.6).filter(z=>!near(z)),...(z0<22&&z1>-8?lines(Math.max(-8,z0),Math.min(22,z1),small?1:.55):[]),z0,z1,...HATCH[id].flatMap(h=>[h[2],h[3]]).filter(z=>z>z0&&z<z1)])].sort((a,b)=>a-b);
  sheet(zs,xs,(z,x,off)=>{
    const w=Math.max(.05,half(z,y)-.12);
    return[cl(x,-w,w),y-off,z+shift(z,y)]
  },{cut:(z,x)=>inRect(HATCH[id],x,z),f:(z,x)=>bite(x,z)-f,curl:-.8,t:.26,c:FLOOR,ci:SEA,uv:(z,x)=>[z,x]});
  // steel plates laid on it, no two quite level
  if(!small){
    const px=[...new Set([...lines(-11.4,11.4,1.9),...HATCH[id].flatMap(h=>[h[0]-.1,h[1]+.1])])].sort((a,b)=>a-b),pz=[...new Set([...lines(z0,z1,2.9),...HATCH[id].flatMap(h=>[h[2]-.1,h[3]+.1]).filter(z=>z>z0&&z<z1)])].sort((a,b)=>a-b);
    for(let j=0;j<pz.length-1;j++)for(let i=0;i<px.length-1;i++){
      const w=Math.min(half(pz[j],y),half(pz[j+1],y))-.3,a=Math.max(px[i],-w),b=Math.min(px[i+1],w),c=pz[j],d=pz[j+1],m=[(a+b)/2,(c+d)/2];
      if(b-a<.2||d-c<.2||inRect(HATCH[id],...m)||[a,b].some(x=>[c,d].some(z=>bite(x,z)>f-.3)))continue;
      const q=hash(i*3.7+j,j*1.9+y);
      box(b-a-.05,.08,d-c-.05,m[0],y-.015+q*.03,m[1]+shift(m[1],y),new T.Color(FLOOR).multiplyScalar(.88+q*.3))
    }
  }
  // beams underneath
  for(let z=Math.ceil(z0/2.4)*2.4;z<z1;z+=small?4.8:2.4){
    const w=half(z,y-.3)-.2;
    if(w<1)continue;
    const H=HATCH[id].find(h=>z>h[2]&&z<h[3]);let R=w;
    if(z>-6&&z<20)for(let x=0;x<w;x+=.5)if(bite(x,z)>f){R=x-.4*hash(z,1);break}
    for(const[a,b]of H?[[-w,H[0]],[H[1],R]]:[[-w,R]])if(b-a>.4){box(b-a,.3,.1,(a+b)/2,y-.38,z+shift(z,y),SEA);box(b-a,.06,.3,(a+b)/2,y-.54,z+shift(z,y),SEA)}
  }
  // a raised rim round each hatch, with a rail
  for(const h of HATCH[id]){
    if(h[2]<z0||h[2]>z1)continue;
    const cx=(h[0]+h[1])/2,cz=(h[2]+h[3])/2;
    for(const a of[0,1]){box(.12,.5,h[3]-h[2]+.24,h[a],y-.02,cz,GUN);box(h[1]-h[0]+.24,.5,.12,cx,y-.02,h[2+a],GUN)}
    if(id!='low'){ // open where the stair comes up
      const a=h[0]-.1,b=h[1]+.1,[c,d]=h[4]?[h[2]-.1,h[3]+.1]:[h[3]+.1,h[2]-.1];
      rail([[a,y+.2,d],[a,y+.2,c],[b,y+.2,c],[b,y+.2,d]],.95,PALE);
      if(h[4]==null)rail([[a,y+.2,d],[b,y+.2,d]],.95,PALE)
    }
  }
}
/* a watertight doorway: a rim to step over and a heavy door standing open. dir: which side the door swings to */
function doorway(w,h,dir=1,leaf=1){ // in the middle of the kit's place, the wall along x
  const r=.42,oct=e=>{const d=e*.414;return[[-w/2-e,r-d],[-w/2-e,h-r+d],[-w/2+r-d,h+e],[w/2-r+d,h+e],[w/2+e,h-r+d],[w/2+e,r-d],[w/2-r+d,-e],[-w/2+r-d,-e]].map(q=>new T.Vector2(...q))};
  // the frame is one piece: eight overlapping ones flickered where they met
  const f=new T.Shape(oct(.09));f.holes.push(new T.Path(oct(-.03)));
  put(new T.ExtrudeGeometry(f,{depth:.3,bevelEnabled:!small,bevelSize:.02,bevelThickness:.02,bevelSegments:1}),GUN,54,0,0,-.15);
  for(const x of[-1,1])for(const y of[0,1]){const s=new T.Shape;s.moveTo(0,0);s.lineTo(x*-r,0);s.lineTo(0,y?-r:r);put(new T.ExtrudeGeometry(s,{depth:.15,bevelEnabled:false}),WALL,54,x*w/2,y*h,-.075)}
  if(!leaf)return;
  tilt(-w/2,0,.1*dir,0,-dir*(2.45+hash(k.o.elements[12],k.o.elements[14])*.4),0,()=>{
    box(w,h-.06,.09,w/2,h/2,0,'#84948f');thing((X,Y,Z)=>X>.1&&X<w&&Y>0&&Y<h&&Math.abs(Z)<.2,w+h); // the open door itself is solid too
    box(w-.35,.06,.13,w/2,h*.2,0,GREY);box(w-.35,.06,.13,w/2,h*.8,0,GREY);
    for(const s of[-1,1])tilt(w/2,h*.5,s*.045,0,s<0?PI:0,0,()=>W.doorWheel(.3,w/2-.16,h*.27));
    for(const y of[.3,h-.3])for(const x of[.12,w-.12])pole([x,y,.04],[x+.16*(x<.5?1:-1),y+.12,.1],.025,.025,PALE,5)
  })
}
/* a wall right across the ship. doors: [middle x, how far it is above the floor] */
const DW=1.8,DH=2.75;
function across(z,y0,y1,doors=[],o={}){
  const xs=[...new Set([...lines(-11,11,1.4),...doors.flatMap(d=>[d-DW/2,d+DW/2]),...(o.xs||[])])].filter(x=>x>=(o.x0??-99)&&x<=(o.x1??99)).sort((a,b)=>a-b),ys=[...new Set([...lines(y0,y1,1.1),y0+.12,y0+.12+DH])].filter(y=>y<=y1).sort((a,b)=>a-b);
  const lean=(z,y)=>o.w?0:shift(z,y),w=y=>o.w?o.w:half(z,y)-.14,cut=(x,y)=>doors.some(d=>Math.abs(x-d)<DW/2&&y>y0+.12&&y<y0+.12+DH);
  sheet(xs,ys,(x,y,off)=>[cl(x,-w(y),w(y)),y,z+lean(z,y)+.1-off],{cut,f:o.f&&((x,y)=>o.f(x,y)),curl:.5,t:.2,c:o.c||WALL,ci:o.c||WALL});
  const sl=Math.atan2(lean(z,y0+3)-lean(z,y0),3); // near the bow the walls lean, and everything on them leans along
  for(const d of doors)tilt(d,y0+.12,z+lean(z,y0+.12),sl,0,0,()=>doorway(DW,DH,o.dir||1,o.leaf??1));
  // on both faces: upright beams, a band half way up, a thicker foot and head
  const fits=(x,y)=>x>(o.x0??-99)&&x<(o.x1??99)&&!doors.some(d=>Math.abs(x-d)<DW/2+.25)&&Math.abs(x)<w(y)-.3&&!(o.f&&o.f(x,y)>-.2),zz=z+lean(z,(y0+y1)/2),up=(y1-y0)/Math.cos(sl);
  for(let x=-10;x<11;x+=2)if(fits(x,y0+1)&&fits(x,(y0+y1)/2))for(const e of[-1,1]){box(.07,up,.12,x,(y0+y1)/2,zz+e*.15,WALL,{rx:sl});box(.2,up,.03,x,(y0+y1)/2,zz+e*.21,WALL,{rx:sl})}
  for(const[h,t,u]of[[.12,.24,.05],[1.45,.09,.06],[Math.min(y1-y0,4)-.2,.2,.05]])for(let x=-11;x<11;x+=1)if([x+.02,x+.98].every(X=>fits(X,y0+h)))for(const e of[-1,1])box(1,t,u,x+.5,y0+h,z+lean(z,y0+h)+e*(.1+u/2),WALL);
  const sh=lean(z,(y0+y1)/2);
  note((X,Y,Z)=>Math.abs(Z-z-sh)<.23&&Y>y0&&Y<y1&&Math.abs(X)<w(Y)&&X>=(o.x0??-99)&&X<=(o.x1??99)&&!cut(X,Y)&&!(o.f&&o.f(X,Y)>0),-11,11,y0,y1,z+sh-.4,z+sh+.4)
}
// a wall along the ship at x. doors: the z of each
function along(x,z0,z1,y0,y1,doors=[],c=WALL){
  const cuts=[z0,...doors.flatMap(d=>[d-DW/2,d+DW/2]),z1];
  for(let i=0;i<cuts.length;i+=2){const a=cuts[i],b=cuts[i+1];if(b-a<.05)continue;box(.16,y1-y0,b-a,x,(y0+y1)/2,(a+b)/2,c);slab(x-.23,x+.23,y0,y1,a,b);
    for(const e of[-1,1]){
      for(const[h,t]of[[.12,.24],[1.45,.09],[y1-y0-.2,.2]])box(.05,t,b-a,x+e*.105,y0+h,(a+b)/2,c);
      for(let z=a+.5;z<b-.3;z+=2){box(.1,y1-y0,.07,x+e*.12,(y0+y1)/2,z,c);box(.03,y1-y0,.2,x+e*.175,(y0+y1)/2,z,c)}
    }}
  for(const d of doors){const h=y0+.12+DH;box(.16,y1-h,DW,x,(h+y1)/2,d,c);slab(x-.23,x+.23,h,y1,d-DW/2,d+DW/2);tilt(x,y0+.12,d,0,PI/2,0,()=>doorway(DW,DH,x>0?1:-1))}
}
// a steep steel stair from y0 up to y1 whose foot is at z and which climbs along dir. Its top should meet the edge of a floor
function ladder(x,z,y0,y1,dir,w=1.2,run=.55){
  const h=y1-y0,n=Math.round(h/.34),D=h*run;
  for(let i=1;i<=n;i++){box(w,.05,.28,x,y0+i*h/n-.03,z+dir*D*i/n,GUN);box(w,.05,.03,x,y0+i*h/n+.01,z+dir*(D*i/n-.13),PALE)}
  note((X,Y,Z)=>{const t=(Z-z)*dir/D;if(Math.abs(X-x)>w/2+.06||t<0||t>1)return false;const u=Y-y0-h*t;return u>-.6&&u<.2},x-w/2-.1,x+w/2+.1,y0-.1,y1+.3,Math.min(z,z+dir*D),Math.max(z,z+dir*D));
  const id=['crew','hang'].find(i=>P[i]==y1),H=id&&HATCH[id].find(h=>x>h[0]&&x<h[1]&&Math.abs(z+dir*D-(dir>0?h[3]:h[2]))<.4);
  for(const s of[-1,1]){
    const X=x+s*w/2;
    if(H)pole([X,y1+.95,z+dir*D],[s>0?H[1]+.1:H[0]-.1,y1+1.15,dir>0?H[3]+.1:H[2]-.1],.03,.03,PALE,6);
    tilt(X,(y0+y1)/2,z+dir*D/2,dir*Math.atan2(run,1),0,0,()=>box(.06,Math.hypot(h,D),.24,0,0,0,GREY));
    pole([X,y0+.95,z+dir*.1],[X,y1+.95,z+dir*D],.03,.03,PALE,6);
    for(const t of[.05,.35,.65,.95])pole([X,y0+h*t,z+dir*D*t],[X,y0+h*t+.95,z+dir*D*t],.025,.025,PALE,5)
  }
}

/* ---------- hull, outside and in ---------- */
const ROWY=[0,.12,.45,1.1,2.1,3.3,4.5,5.7,6.9,8.1,9.3,10.4];
const AFT=[-76.295,-76.27,-76.2,-76.05,-75.8,-75.4,-74.8]; // closer together where the stern turns the corner
const NZ=s=>[...AFT,...lines(-74,-56,small?2.6:1.4),...(s<0?lines(-55.4,-45.4,small?.9:.5):lines(-54,-45,3)),...lines(-43.5,-7,small?3.6:2.2),...(s>0?lines(-6.5,20.5,small?.9:.5):lines(-5,20,2.5)),...lines(22,76,small?2.8:1.6)];
const paint=y=>y<4.9?'#6d3f38':y<5.25?'#20272b':SEA;
// how far round the hull, roughly, so nothing on her flat bottom is stretched
const girth=(z,y)=>y-half(z,y);
function hullOut(s){
  const Z=NZ(s);
  for(let r=0;r<ROWY.length-1;r++){
    const y0=ROWY[r],y1=ROWY[r+1],out=r>2&&r%2?.14:0,m=(y0+y1)/2,ys=r>2?lines(y0,y1,small?1.2:.6):[y0,y1];
    const Y=(z,y)=>Math.max(y,lift(z)+.0001+y*.01);
    const o={f:(z,y)=>hullGone(z,y,s),curl:-.9,t:.3+out,uv:(z,y)=>[z+(s>0?0:200),m<5.25?girth(z,Y(z,y)):y]};
    sheet(Z,ys,(z,y,off)=>hullAt(z,Y(z,y),s,off-out),{...o,c:(x,y)=>new T.Color(paint(y)),kd:m<5.25?54:57});
    if(out&&!small)for(const e of[y0,y1])sheet(Z,[0,1],(z,v,off)=>{const q=hullAt(z,Y(z,e),s,-out*v);q[1]+=(e==y0?-1:1)*-off;return q},{f:z=>hullGone(z,e,s)+.02,c:SEA,uv:(z,v)=>[z,v*.07]})
  }
  // low walls round the open bow and stern
  for(const[a,b]of[[HZ-.05,76],[-76,-HZ+.05]]){
    const L=a<0?[...AFT,...lines(-74,b,small?2.6:1.2)]:lines(a,b,small?2.6:1.2);
    sheet(L,lines(TOP,TOP+1.15,small?1.2:.29),(z,y,off)=>hullAt(z,y,s,off),{f:(z,y)=>sterngap(z,y,s),t:.1,c:SEA,ci:SEA,kd:57,kdi:54,uv:(z,y)=>[z+(s>0?0:200),y]});
    pipe(L.filter((z,i)=>(a<0?z>-74:i%2==0)&&sterngap(z,TOP+1.1,s)<0||i==L.length-1).map(z=>hullAt(z,TOP+1.17,s,.05)),.07,GREY,54,6)
  }
  // a thick rib along the hull, and a keel that kept her from rolling
  for(const[y,t]of[[7.5,.16],[10.1,.2]]){ // the upper one stays under the hangar's floor, which is wider than she is at both ends
    let q=[];
    const flush=()=>{if(q.length>1)pipe(q,t,SEA,54,6);q=[]};
    for(const z of Z){if(hullGone(z,y,s)>-.06)flush();else q.push(hullAt(z,y,s,-.04))}
    flush()
  }
  sheet(lines(-30,30,3),[0,1],(z,v,off)=>[s*(half(z,1.1)+v*.75),1.1-v*.75-off,z],{t:.12,c:'#6d3f38',ci:'#6d3f38'});
  // round windows of the crew's deck
  for(const z of[-54,-47,-43,24,27,30,33,36,40,43.5,47,50.5,54])for(const y of[8.6]){
    if(hullGone(z,y,s)>-.35)continue;
    const a=hullAt(z,y,s),b=hullAt(z+.4,y,s),ry=Math.atan2(s*1,-(b[0]-a[0])/.4*1);
    const v=hullAt(z,y+.4,s);
    tilt(a[0]+s*.03,y,a[2],0,Math.atan2(s*(b[2]-a[2]),-s*(b[0]-a[0])),0,()=>{
      k.o=k.o.clone().multiply(k.m(0,0,0,Math.atan2(s*(v[0]-a[0]),.4)));
      put(ring(.27,.05,20),GUN,55,0,0,.15);
      put(disc(.25,.05,18),hash(z,s)<.5?'#ffd9a0':'#16323c',hash(z,s)<.5?53:56,0,0,.15,PI/2)
    })
  }
}
function hullIn(s){
  const Z=NZ(s);
  sheet(Z,[...ROWY.slice(0,4),...lines(2,P.hang-.03,small?1.4:.7)],(z,y,off)=>hullAt(z,Math.max(y,lift(z)+.0001+y*.01),s,.2-off),{f:(z,y)=>hullGone(z,y,s)-.02,curl:.8,c:'#7d8c8b',uv:(z,y)=>[z,girth(z,Math.max(y,lift(z)+.0001+y*.01))]});
  // two long beams, and the frames
  for(const y of[3.9,8.3]){
    let q=[];
    const flush=()=>{if(q.length>1)pipe(q,.13,'#75847f',54,4);q=[]};
    for(const z of Z){if(z<-54||z>60||y<lift(z)+.6||hullGone(z,y,s)>-.1)flush();else q.push(hullAt(z,y,s,.28))}
    flush()
  }
  // frames, snapped off in the hole
  for(let z=-54;z<60;z+=2.4){
    let L=[];
    const flush=()=>{if(L.length>4)pipe(L,.17,'#6d7c7c',54,4);L=[]};
    for(let i=0;i<=(small?8:14);i++){const y=mix(lift(z)+.5,TOP-.2,i/(small?8:14)),q=hullGone(z,y,s);if(q>.1+.5*hash(z,5))flush();else L.push(hullAt(z,y,s,.3))}
    flush()
  }
}
function ends(){ // anchors, screws and the rudder
  for(const s of[-1,1]){
    const q=hullAt(62,8.4,s,-.1);
    const v=hullAt(62,8.8,s,-.1);
    tilt(...q,0,s*1.1,0,()=>put(ring(.55,.16,18),GUN,54,0,0,0,Math.atan2(s*(v[0]-q[0]),.4)));
    if(s>0){tilt(q[0]+.4,q[1]-1.4,q[2]+.1,.1,s*1.1,0,()=>anchor(.8));wireChain(q,[q[0]+.42,q[1]+.12,q[2]+.12],[q[0]+.44,q[1]-.12,q[2]+.1])}
    else{const g=[-19,bed(-19,66)+.3,66];wireChain(q,[-14,q[1]-6,64],g)}
    // a shaft in its bracket, and a screw as tall as a house
    const y=2.2,X=s*4.2;
    pole([X,y,-37.2],[X,y,-62],.34,.34,GUN,14);
    // its two legs reach up into the hull
    for(const e of[-1,1]){const x=X+e*1.6;let t=lift(-59.5);while(t<9&&half(-59.5,t)<Math.abs(x)+.25)t+=.2;pole([X,y,-59.5],[x,t,-59.5],.16,.2,GUN,8)}
    bar([X,y,-40],[X,y,-62],.5);
    tilt(X,y,-62.6,0,0,s*.5,()=>{
      put(lathe([[0,1.2],[.3,1],[.5,.3],[.55,-.5],[0,-.5]],16),BRASS,55,0,0,0,-PI/2);
      for(let i=0;i<4;i++)tilt(0,0,0,0,0,i*PI/2,()=>tilt(0,1.55,0,0,s*.65,0,()=>put(ball(1,16).scale(.72,1.45,.09),BRASS,55)))
    });
    note((x,Y,Z)=>Math.abs(Z+62.6)<.5&&Math.hypot(x-X,Y-y)<2.7,X-3,X+3,y-3,y+3,-63.4,-62)
  }
  box(.5,5.4,3.4,0,3.8,-67.4,'#6d3f38');box(.7,2,.7,0,6.4,-66.5,GUN);slab(-.4,.4,1,6.6,-69.2,-65.6);
  // draught marks up the bow
  for(const s of[-1,1])for(let i=0;i<7;i++){const q=hullAt(66,2.6+i*.9,s,-.05),e=hullAt(66.5,2.6+i*.9,s,-.05);tilt(...q,0,Math.atan2(s,-s*(e[0]-q[0])*2),0,()=>box(.32,.07,.02,0,0,0,WHITE,{kd:47}))}
}
const wireChain=(...L)=>{
  const cv=new T.CatmullRomCurve3(L.map(q=>new T.Vector3(...q))),n=Math.round(cv.getLength()/(small?.7:.34)),a=new T.Vector3,t=new T.Vector3,X=new T.Vector3(1,0,0);
  for(let i=0;i<n;i++){
    cv.getPointAt(i/n,a);
    cv.getTangentAt(i/n,t);
    by(new T.Matrix4().compose(a,new T.Quaternion().setFromUnitVectors(X,t),new T.Vector3(1,1,1)),()=>put(ring(.13,.045,8).scale(1.5,1,1),RUST,55,0,0,0,i%2?PI/2:0))
  }
};
function anchor(q=1){
  pole([0,-1.4*q,0],[0,1.4*q,0],.16*q,.13*q,RUST,8);put(ring(.28*q,.06*q,14),RUST,55,0,1.65*q,0);
  box(1.5*q,.42*q,.55*q,0,-1.4*q,0,RUST,{kd:55});
  for(const s of[-1,1])tilt(s*.75*q,-1.3*q,0,0,0,-s*.35,()=>put(new T.ConeGeometry(.3*q,1.7*q,4),RUST,55,0,.6*q,0))
}

/* ---------- the flight deck ---------- */
function flight(){
  const z1=82,near=z=>z>-2&&z<16;
  const zs=[...new Set([...lines(-83,-66,small?2:1.2),...lines(-66,-2,small?6:3),...lines(-2,16,small?.9:.5),...lines(16,60,small?6:3),...lines(60,z1,small?3:1.6),-50,-38,38,50,-HZ-.04,-HZ+.04,HZ-.04,HZ+.04])].sort((a,b)=>a-b);
  const xs=[-15,-12,-HX-.02,-HX+.08,HX-.08,HX+.02,-9,-6,...lines(-3,9,small?.9:.5),10.5,12,13.5,15,6].sort((a,b)=>a-b).filter((v,i,L)=>v!=L[i-1]);
  const o={cut:(z,x)=>inRect(WELL,x,z),f:(z,x)=>crater(x,z),curl:.9};
  sheet(zs,xs,(z,x,off)=>[cl(x,-edge(z,-1),edge(z,1)),flyY(z)-off,z],{...o,t:.36,c:(x,y,z)=>new T.Color('#4d606b').lerp(new T.Color('#6f7f84'),n3(x*.3,2,z*.12)*.8),kd:50,ci:SEA,uv:(z,x)=>[x,z]});
  // boards laid on it, some of them lifted a little
  if(!small)for(let z=-72;z<72;z+=6)for(let x=-14.4;x<14.4;x+=1.2){
    const q=hash(x*2.3+z,z*.7),X=x+.6,L=6-(q>.93?2.6*q:0),Z=z+L/2+(Math.round((x+14.4)/1.2)%2?2.4:0);
    if(X+.6>edge(Z,1)-.2||X-.6<-edge(Z,-1)+.2||q>.985)continue;
    if([[-.6,-L/2],[.6,-L/2],[-.6,L/2],[.6,L/2],[0,0]].some(e=>inRect(WELL,X+e[0],Z+e[1])||crater(X+e[0],Z+e[1])>-.35))continue;
    const g=new T.BoxGeometry(1.17,.05,L-.05),u=g.attributes.uv,p=g.attributes.position;
    for(let i=0;i<u.count;i++)u.setXY(i,p.getX(i)+X,p.getZ(i)+Z);
    put(g,new T.Color('#4d606b').lerp(new T.Color('#6f7f84'),n3(X*.3,2,Z*.12)*.8).multiplyScalar(.86+q*.28),50,X,P.fly-.005+q*.026,Z)
  }
  // its thick rim
  for(const s of[-1,1]){const L=zs.filter((z,i)=>i%2==0||i==zs.length-1);sheet(L,[0,1],(z,v,off)=>[s*(edge(z,s)-off+.02),flyY(z)-v*1.15+.03,z],{t:.1,c:SEA,ci:SEA,uv:(z,v)=>[z,v*1.1]})}
  for(const[z,y]of[[-83,flyY(-83)],[82,flyY(82)]]){box(edge(z,1)+edge(z,-1),1.1,.3,(edge(z,1)-edge(z,-1))/2,y-.52,z,SEA)}
  // deep beams across, and long ones under them. Cut where they pass through the hangar's walls: it is dim inside, not outside
  const beam=(a,b,z)=>{const L=Math.abs(z)<HZ?[a,-HX+.06,HX-.06,b].filter((v,i)=>i==0||i==3||v>a&&v<b):[a,b];for(let i=0;i<L.length-1;i++)box(L[i+1]-L[i],.95,.2,(L[i]+L[i+1])/2,flyY(z)-.72,z,SEA)};
  for(let z=-78;z<80;z+=small?8:4){
    if(inRect(WELL,0,z)){beam(-edge(z,-1),-6.2,z);beam(6.2,edge(z,1),z);continue}
    if(Math.abs(z-7)<6.6&&crater(3,z)>0){beam(-edge(z,-1)+.5-hash(z,2)/2,-1.75+hash(z,2)/2,z);continue}
    beam(-edge(z,-1)+.1,edge(z,1)-.1,z)
  }
  for(const x of[-9.5,-6.3,6.3,9.5])for(const[a,b]of[[-70,-4],[18,74]])box(.16,.7,b-a,x,P.fly-.6,(a+b)/2,SEA);
  // the rims of the two wells
  for(const h of WELL){const cz=(h[2]+h[3])/2;for(const a of[0,1]){box(.2,1.3,12.4,h[a]+(a?.07:-.07),P.fly-.58,cz,YELLOW);box(h[1]-h[0]-.06,1.3,.2,0,P.fly-.58,h[2+a]+(a?.07:-.07),YELLOW)}}
}
function marks(){ // what is painted and bolted on
  const y=P.fly+.085,m=(w,d,x,z,ry=0)=>{
    const g=new T.PlaneGeometry(w,d).rotateX(-PI/2),u=g.attributes.uv,q=g.attributes.position;
    for(let i=0;i<u.count;i++)u.setXY(i,q.getX(i)+x,q.getZ(i)+z);
    k.add(g,'#c3cbc7',0,k.m(x,y+flyY(z)-P.fly,z,0,ry),50)
  };
  for(let z=-68;z<76;z+=6)if(!(z>34&&z<53||z>-54&&z<-35||Math.abs(z-7)<9))m(.45,3.4,0,z);
  for(const x of[-8.8,8.8])for(let z=-68;z<72;z+=8)if(!(x>0&&Math.abs(z-7)<8))m(.22,5,x,z);
  // 12B, painted large at both ends: she was number thirteen, and nobody would say so
  const L=(x,z,q)=>{const b=(w,d,X,Z)=>m(w*q,d*q,x+X*q,z+Z*q);
    b(.7,5,-3.4,0);                                                          // 1
    b(2.4,.7,-1,2.15);b(.7,2,-.0+.15,1.2);b(2.4,.7,-1,0);b(.7,2,-1.85,-1.2);b(2.4,.7,-1,-2.15); // 2
    b(.7,5,1.5,0);b(1.8,.7,2.4,2.15);b(1.8,.7,2.4,0);b(1.8,.7,2.4,-2.15);b(.7,1.5,3.35,1.1);b(.7,1.5,3.35,-1.1)};
  L(0,63,1.15);L(0,-60,1.15);
  // the wires that caught the planes. One has been caught by something else
  for(const z of[-68,-63,-34,-30,-26]){for(const s of[-1,1]){put(lathe([[.3,0],[.3,.1],[.12,.2],[0,.2]],12),GUN,55,s*12.4,P.fly,z)}wire([-12.4,P.fly+.14,z],[12.4,P.fly+.14,z],.03,z==-30?-.25:0,DARK)}
  // strips with holes to tie planes to
  if(!small)for(let z=-70;z<78;z+=4){if(inRect(WELL,0,z)||Math.abs(z-7)<9)continue;const g=new T.PlaneGeometry(24,.12).rotateX(-PI/2);k.add(g,GUN,0,k.m(0,.066+flyY(z),z),55)}
  // a crash barrier, half down
  for(const s of[-1,1])pole([s*11.5,P.fly,22],[s*11.5,P.fly+(s>0?.4:2),22+(s>0?1.8:0)],.12,.1,YELLOW,8);
  for(const h of[.5,1.1,1.7])wire([-11.5,P.fly+h,22],[11.5,P.fly+.1+h*.18,23.4],.025,.4)
}
// a round wall in metres, or its barnacles and seams come out stretched
const tubUV=(g,r,h)=>{const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*TAU*r,u.getY(i)*h);return g};
const WALKS=[[1,-60,-36],[1,-30,-8],[1,22,50],[-1,-58,-30],[-1,22,54]],TUBS=[[16.6,16.5,18.3],[16.6,-64,17.6],[-15.8,60,18.2]];
function galleries(){ // the walkways hung along the edge of the flight deck, with their guns, and masts that fold
  const y=18.5;
  for(const[s,z0,z1]of WALKS){
    const x=s*(14.6-(s<0?1:0)+1.15),L=z1-z0,c=(z0+z1)/2;
    box(2.3,.14,L,x,y,c,GREY);slab(x-1.15,x+1.15,y-.4,y+.12,z0,z1);
    const X=x+s*1.1;
    box(.07,1.05,L,X,y+.55,c,SEA);slab(X-.12,X+.12,y,y+1.1,z0,z1);
    // the brackets end on the wall above the roller doors, never in an open doorway, and only where there is a wall
    for(let z=z0+1;z<z1;z+=small?6:3)if(Math.abs(z)<HZ)pole([x+s*.9,y-.1,z],[s*(HX-.05),P.hang+5.95,z],.08,.08,SEA,6);
    for(let z=z0+4;z<z1-2;z+=7)tilt(x+s*.1,y+.07,z,0,s*PI/2+(hash(z,s)-.5)*.9,0,()=>{W.single(0,.25+hash(z,3)*.7)});
    // life rafts, and round lockers for the shells
    for(let z=z0+7;z<z1-2;z+=7){
      tilt(X+s*.16,y+.3,z,0,0,0,()=>{put(ring(.75,.2,20).scale(1,1.25,1),CANVAS,47,0,0,0,0,PI/2);if(!small)for(let i=-2;i<3;i++)pole([0,i*.28,-.7],[0,i*.28,.7],.02,.02,CANVAS,4,47)});
      box(.5,.7,1.1,x-s*.75,y+.42,z,GUN)
    }
  }
  // four big gun tubs
  for(const[x,z,Y]of TUBS){
    const s=Math.sign(x);
    put(tubUV(new T.CylinderGeometry(2.6,2.3,.3,W.seg(28)),2.6,.3),SEA,54,x,Y-.15,z);
    const tub=tubUV(new T.CylinderGeometry(2.6,2.6,1.15,W.seg(28),1,true),2.6,1.15);
    put(tub,SEA,54,x,Y+.55,z);
    const inn=tub.clone();
    inn.copy(tubUV(new T.CylinderGeometry(2.42,2.42,1.15,W.seg(28),1,true),2.42,1.15));
    inn.index.array.reverse();
    const n=inn.attributes.normal.array;
    for(let i=0;i<n.length;i++)n[i]*=-1;
    put(inn,GREY,54,x,Y+.55,z);
    put(ring(2.51,.1,28),SEA,54,x,Y+1.12,z,PI/2);
    // held up by the hangar's wall, or beyond it by the posts at the end of the deck, and hung from the deck too
    if(Math.abs(z)<HZ)for(const e of[-1,1])pole([x-s*.3,Y-.3,z+e*1.4],[s*(HX-.3),Y-4.4,z+e*.8],.16,.16,SEA,8);
    else{
      for(const e of[57.4,66])pole([x-s*.3,Y-.3,z+(e*Math.sign(z)-z)*.3],[s*(e<60?beside(Math.sign(z))[0]:Math.min(half(e*Math.sign(z),TOP)-1,9)*1.025),Y-3.6,e*Math.sign(z)+(e>60&&z>0?shift(66,TOP)*.6*(1-(Y-3.6-TOP)/(flyY(66)-TOP)):0)],.16,.16,SEA,8);
      for(const e of[-1,1])pole([x-s*1.9,Y-.2,z+e*1.3],[s*(edge(z,s)-1.6),flyY(z)-.3,z+e*1.3],.12,.12,SEA,8)
    }
    tilt(x,Y,z,0,0,0,()=>W.quad(s*PI/2+.4*S(z),.5));
    note((X,Yy,Z)=>{const d=Math.hypot(X-x,Z-z);return d<2.65&&Yy>Y-.3&&Yy<Y+.05||Math.abs(d-2.56)<.15&&Yy>Y&&Yy<Y+1.15||d<1.1&&Yy<Y+2},x-3,x+3,Y-.4,Y+2,z-3,z+3)
  }
  // posts that hold up both ends of the deck
  for(const s of[-1,1])for(const z of[66,72,-66,-72]){
    const w=Math.min(half(z,TOP)-1,9)*s,a=[w,TOP,z+(z>0?shift(z,TOP)*.6:0)],b=[w*1.05,flyY(z)-.15,z];
    pole(a,b,.22,.22,SEA,10);
    bar(a,b,.35);
    wireX(a,b,s)
  }
  // the first pair stands beside the hangar's doors, not in front of them, with its braces along the ship
  for(const s of[-1,1])for(const e of[-1,1]){
    const[x,z]=beside(e),a=[s*x,TOP,z],b=[s*x,flyY(z)-.15,z];
    pole(a,b,.22,.22,SEA,10);
    bar(a,b,.35);
    pole([a[0],TOP+.2,z],[a[0]*.97,flyY(z+e*4.5)-.15,z+e*4.5],.09,.09,SEA,6)
  }
}
const beside=e=>[Math.min(half(unshift(TOP,e*57.4),TOP)-.45,9.4),e*57.4];
function wireX(a,b,s){pole([a[0],a[1]+.2,a[2]],[a[0]*.4,b[1],b[2]],.09,.09,SEA,6)}

/* ---------- the hangar ---------- */
function hangar(){
  const y0=P.hang,y1=P.roof+.3;
  for(const s of[-1,1]){
    const zs=[...new Set([...lines(-HZ,-4,small?4:2),...(s>0?lines(-4,18,small?.9:.5):lines(-4,18,3)),...lines(18,HZ,small?4:2),...DOORSIDE.flat()])].sort((a,b)=>a-b),ys=[...lines(y0,y0+5.6,small?1.4:.8),...lines(y0+5.6,y1,1.3).slice(1)];
    sheet(zs,ys,(z,y,off)=>[s*(HX+.08-off),y,z],{cut:(z,y)=>y<y0+5.6&&DOORSIDE.some(d=>z>d[0]&&z<d[1]),f:s>0?(z,y)=>wound(z,y):null,curl:-.8,t:.26,c:SEA,ci:'#8b9a98',uv:(z,y)=>[z,y]});
    for(const[a,b]of DOORSIDE){
      const c=(a+b)/2,h=5.6;
      box(.3,.3,b-a+.4,s*HX,y0+h,c,YELLOW);for(const z of[a,b])box(.34,h,.26,s*HX,y0+h/2,z,GUN);
      // the shutter, rolled up more or less
      const down=[1.1,2.2,.6,3][Math.floor(hash(a,s)*4)];
      sheet(lines(a+.1,b-.1,2),lines(0,down,small?.4:.2),(z,v,off)=>[s*(HX+.02+.03*(Math.round(v/.2)%2)-off),y0+h-v,z],{t:.05,c:GREY,ci:GREY});
      slab(s*HX-.2,s*HX+.2,y0+h-down,y0+h,a,b);
      tilt(s*HX,y0+h+.35,c,0,0,0,()=>put(disc(.34,b-a,14),GREY,54,0,0,0,PI/2))
    }
    for(let z=-54;z<=54;z+=4){
      if(DOORSIDE.some(d=>z>d[0]-.1&&z<d[1]+.1)||s>0&&wound(z,14)>-.25)continue;
      box(.34,y1-y0,.22,s*(HX-.24),(y0+y1)/2,z,'#7d8c8b');
      if((z+54)%8==0)box(.3,.7,.09,s*(HX-.5),y0+7.1,z,GUN)
    } // with clips for the pipes
    // pipes, cable trays, fire hoses
    for(const[h,r,c]of[[7.4,.11,RED],[7.1,.07,PALE],[6.8,.05,BRASS]])for(const[a,b]of s>0?[[-55,-3],[17,55]]:[[-55,55]])pole([s*(HX-.5),y0+h,a],[s*(HX-.5),y0+h,b],r,r,c,7);
    for(const z of s>0?[-52,29,53]:[-52,-10,17.5,53])HOSES.push([s,z])
  }
  across(HZ,y0,y1,[-6,6],{w:HX-.1});across(-HZ,y0,y1,[-7,7],{w:HX-.1,dir:-1});
  for(const s of[-1,1])for(const z of[-HZ,HZ])box(.28,y1-y0,.26,s*(HX-.02),(y0+y1)/2,z,SEA);
  // where the hull is narrower than the hangar, the floor goes on out to the walls
  for(const s of[-1,1])for(const[a,b]of[[-HZ,-26],[10,HZ]]){
    const in0=z=>Math.min(HX,half(unshift(y0-.1,z),y0)-.35),L=lines(a,b,small?3:1.5);
    if(!L.some(z=>in0(z)<HX-.05))continue;
    sheet(L,[0,1],(z,v,off)=>[s*mix(in0(z),HX-.1,v),y0+.012-off,z],{t:.3,c:FLOOR,ci:SEA,uv:(z,v)=>[z,v*2]});
    for(const z of L)if(in0(z)<HX-.3)box(HX+.1-in0(z),.3,.1,s*(HX+.1+in0(z))/2,y0-.4,z,SEA);
    note((X,Y,Z)=>X*s>in0(Z)-.1&&X*s<HX+.2&&Y>y0-.5&&Y<y0+.05&&Z>a&&Z<b,s>0?4:-11,s>0?11:-4,y0-.5,y0+.1,a,b)
  }
  // a curb between that floor and the walls: the side of the ship is not a slit to peep through
  for(const s of[-1,1])for(const[a,b]of[[-HZ,-26],[10,HZ]]){
    let c=a;
    for(const d of[...DOORSIDE.filter(d=>d[0]<b&&d[1]>a).sort((p,q)=>p[0]-q[0]),[b,b]]){if(d[0]>c+.1&&!(s>0&&wound((c+d[0])/2,y0)>-.3))box(.3,.75,d[0]-c,s*(HX-.04),y0+.12,(c+d[0])/2,SEA);c=d[1]}
    const z=a<0?a:b,x=half(unshift(y0-.1,z),y0)-.6;
    box(HX+.1-x,.75,.27,s*(HX+.1+x)/2,y0+.12,z,SEA)
  }
  // lamps in two rows under the beams
  for(const z of[-52,-34,-20,-6,20,31,53])for(const x of z==20||z==-6?[-5]:[-5,5])lamp(x,P.roof-.05,z,COLD,1.9,16,3.4);
  for(const e of[-1,1])for(const x of[-9.6,9.6])alarm(x,y0+6,e*(HZ-.1),0,-e,1.6,7,1);
  sign('NO SMOKING',2.6,-3,y0+5,HZ-.32,PI,'#e8e4d8','#8a2f28');
  sign('THINK FIRST. THEN PULL THE LEVER.',6,3.4,y0+5,-HZ+.32,0,'#e8e4d8','#2a3a44');
  sign('THIS WAY UP',1.7,-3.4,y0+3.8,-HZ+.32,0,'#e8e4d8','#2a3a44')
}
function lifts(){ // the two elevators. The front one is down, the back one stuck halfway with a plane still on it
  const pad=(y,rz,f)=>tilt(0,y,0,0,0,rz,()=>{
    const g=new T.BoxGeometry(11.6,.3,11.6),u=g.attributes.uv,q=g.attributes.position;for(let i=0;i<u.count;i++)u.setXY(i,q.getX(i),q.getZ(i));
    put(g,'#5a6b73',50,0,-.15,0);
    for(const s of[-1,1]){box(.3,.5,11.8,s*5.8,-.3,0,YELLOW);box(11.8,.5,.3,0,-.3,s*5.8,YELLOW);box(.3,.6,11,s*2.6,-.55,0,SEA)}
    thing((x,Y,z)=>Math.abs(x)<5.9&&Math.abs(z)<5.9&&Y<.06&&Y>-.5,8.4);
    f()
  });
  tilt(0,0,44,0,0,0,()=>pad(P.hang+.35,0,()=>{}));
  tilt(0,0,-44,0,0,0,()=>pad(P.hang+4.3,-.07,()=>bird(0,0,-.4,.25,{l:.01,r:.01,fold:1})));
  for(const cz of[44,-44])for(const s of[-1,1])for(const e of[-1,1]){
    const x=s*6.35,z=cz+e*4.6;
    box(.3,P.roof-P.hang,.3,x,(P.roof+P.hang)/2,z,GUN);slab(x-.22,x+.22,P.hang,P.roof,z-.22,z+.22);
    pole([x-s*.3,cz>0?P.hang+.5:P.hang+4.2,z],[x-s*.3,P.roof,z],.035,.035,DARK,5);
    put(disc(.45,.12,18),GUN,55,x-s*.1,P.roof-.3,z,PI/2)
  }
}
// a plane standing on a deck. o.y tips it up, o.roll over
const bird=(x,y,z,ry,o={},solid=1)=>tilt(x,y,z,o.tip||0,ry,o.roll||0,()=>{W.stands(o);if(solid){const[h,a]=W.stance(o);tilt(0,h,0,a,0,0,()=>thing((X,Y,Z)=>W.inPlane(o,X,Y,Z),o.fold?7:9.5))}});
// what still stands in the hangar, in three goes so no single frame has to make it all
const HOSES=[];
function parked(part){
  const y=P.hang;
  if(part==2)for(const[s,z]of HOSES)tilt(s*(HX-.2),y+1.6,z,0,-s*PI/2,0,WARKIT.fireHose); // here, because these are only drawn from close by
  if(part==0){bird(-6.4,y,18,PI-.12,{fold:1});bird(-1.4,y,24.5,PI+.1,{fold:1,prop:'bent'});bird(5.8,y,27,PI-.25,{fold:1});return}
  if(part==1){bird(5.4,y,-12,.2,{fold:1,big:1});bird(-5.6,y,-10,-.15,{fold:1});bird(5.6,y,-32,-.1,{fold:1,open:1});bird(-6,y,-33.5,.3,{fold:1,big:1});return}
  // one taken to pieces, its engine on a stand, and wings hung from the roof
  tilt(-5.4,y,3.2,0,2.4,0,()=>{
    tilt(0,1.7,0,0,0,0,()=>{W.plane({l:0,r:0,gear:0,prop:0,open:1,star:1});thing((X,Y,Z)=>W.inPlane({l:0,r:0},X,Y,Z)&&Math.abs(X)<1,6.5)});
    for(const z of[1,-3])for(const s of[-1,1]){pole([s*.9,0,z],[s*.3,1,z],.07,.07,YELLOW,6);box(1,.2,.3,0,.85,z,CANVAS,{kd:47})}
  });
  tilt(-2.4,y,-1,0,.6,0,()=>{W.motor()});block(-2.4,-1,1.8,1.8,y,y+2.4,.6);
  tilt(-6.4,y,-20.4,0,-.4,0,()=>W.motor());block(-6.4,-20.4,1.8,1.8,y,y+2.4);
  for(const[x,z,c]of[[-2,-14,col.NAVY],[2.4,-24,col.NAVY],[0,14.6,col.NAVY]])if(z<0)tilt(x,y+6.4,z,0,PI/2,0,()=>{
    W.foil([[-3,2.4,1.1,.14],[0,2,1,.12],[3,1.3,.7,.09]],c);
    for(const e of[-2.2,2.2])pole([e,0,.2],[e,P.fly-y-6.7,.2],.025,.025,DARK,4)
  });
  tilt(1.6,y,33.4,0,1.2,0,W.tractor);block(1.6,33.4,1.7,2.8,y,y+1.6,1.2);
  tilt(-2.8,y,-25.4+8,0,-.5,0,W.tractor);block(-2.8,-17.4,1.7,2.8,y,y+1.6,-.5);
  // bombs on their trolleys, a torpedo on its long cart
  for(const[x,z,r]of[[8.6,-24,.2],[8.8,-21,-.1],[-9,12,.1],[-8.8,34.6,.4]])tilt(x,y,z,0,r,0,()=>{
    box(.7,.1,1.5,0,.42,0,YELLOW);
    for(const s of[-1,1])for(const e of[-1,1])W.wheel(s*.42,.2,e*.55,.2,.1);
    W.by(k.m(0,.72,0),()=>W.bomb(1.7,.25))
  });
  tilt(0,y,-36.4,0,1.45,0,()=>{box(.6,.12,4,0,.55,0,YELLOW);for(const s of[-1,1])for(const e of[-1,1])W.wheel(s*.45,.28,e*1.5,.28,.14);tilt(0,.92,0,0,0,0,()=>W.torpedo())});
  // drums, tool chests, chocks and a bench along the wall
  for(const[x,z,n]of[[9.2,40,5],[-9.4,42,4],[-9.4,-40,5],[9.3,-45,4],[9.4,49.4,3]])for(let i=0;i<n;i++){
    const X=x+(i%2)*.75*Math.sign(-x),Z=z+Math.floor(i/2)*.75;
    drum(X,y,Z,[RED,OLIVE,GREY,YELLOW][Math.floor(hash(x+i,z)*4)])
  }
  for(const[x,z]of[[-9.6,8],[-9.6,48.4],[9.7,-6.5],[-9.6,-24.1]]){
    box(1,.08,2.6,x,y+1,z,'#7a6a52',{kd:47});
    box(.9,.9,2.4,x,y+.5,z,GUN);
    block(x,z,1,2.6,y,y+1.1);
    for(let i=0;i<4;i++)box(.1+hash(i,x)*.2,.08+hash(z,i)*.2,.2+hash(i,z)*.3,x+(hash(i,1)-.5)*.5,y+1.12,z-1+i*.6,[RED,PALE,BRASS,DARK][i],{kd:55,ry:i});
    box(.05,1.35,2.4,x+Math.sign(x)*.45,y+1.68,z,WALL);
    for(let i=0;i<8;i++)pole([x+Math.sign(x)*.38,y+2.2,z-1+i*.28],[x+Math.sign(x)*.38,y+1.75-hash(i,3)*.3,z-1+i*.28],.02+hash(i,z)*.02,.02,PALE,5)
  }
}
function drum(x,y,z,c=OLIVE,lie=0){
  tilt(x,y,z,lie?PI/2:0,lie,0,()=>{
    put(lathe([[0,0],[.34,0],[.35,.04],[.33,.06],[.33,.34],[.355,.37],[.33,.4],[.33,.62],[.355,.65],[.33,.68],[.33,1],[.35,1.03],[.34,1.06],[0,1.04]],18),c,54,0,lie?-.5:0,lie?-.35:0)
  });
  if(!lie)block(x,z,.68,.68,y,y+1.06)
}

/* ---------- bow and stern, under the ends of the flight deck ---------- */
function fore(){
  const y=TOP;
  for(const s of[-1,1]){
    // two windlasses, and chain along the deck to the hawse
    tilt(s*2.6,y,61,0,0,0,()=>{put(lathe([[1,0],[1,.2],[.55,.32],[.5,.9],[.75,1],[.75,1.2],[.5,1.32],[0,1.36]],22),GUN,55);box(1.4,.8,1.2,s*1.4,.4,-1.4,GREY)});
    block(s*2.6,61,2,2,y,y+1.4);
    wireChain([s*2.6,y+.75,62],[s*2.7,y+.14,63.5],[s*2.8,y+.1,65.6],[s*2.9,y+.12,67]);
    put(lathe([[.3,-.05],[.42,-.05],[.42,.06],[.36,.12],[.28,.06],[.28,-.04]],18),GUN,55,s*2.92,y,67.1);put(disc(.29,.03,16),DARK,47,s*2.92,y+.045,67.1);
    for(const z of[59,69])for(const e of[-.5,.5]){put(lathe([[.32,0],[.26,.1],[.24,.7],[.32,.78],[0,.84]],14),GUN,54,s*(half(z,TOP)-1.2),y,z+shift(z,TOP)+e)}
  }
  tilt(0,y,58.9,0,.6,0,()=>WARKIT.coil(.72,.085,6));block(0,58.9,1.5,1.5,y,y+.9);
  lamp(0,18.7,62,COLD,1.6,13);lamp(0,18.4,-63,COLD,1.6,13);
  // aft: two boats still in their cradles, and depth charges that never rolled
  for(const s of[-1,1])tilt(s*5,y+.5,-63.6,0,0,s*.05,()=>{boat();thing((X,Y,Z)=>Math.hypot(X/1.2,Z/3.5)<1&&Y<1.1&&Y>-.5,3.6)});
  for(let i=0;i<6;i++)tilt(-1.6+i*.64,y+.75,-72,0,0,PI/2,()=>put(disc(.3,.55,14),GUN,54,0,0,0,PI/2));
  box(4.2,.12,.12,0,y+.42,-71.8,GREY);box(4.2,.12,.12,0,y+.42,-72.2,GREY);for(const x of[-1.9,0,1.9])box(.12,.4,.56,x,y+.2,-72,GREY)
}
function boat(){ // a whaleboat, sharp at both ends, lashed down on two saddles. 0 is the lowest point of her keel
  const n=small?10:18,R=[],W0=t=>1.15*Math.sqrt(Math.max(0,1-Math.abs(t)**2.4))+.02,top=t=>1.05+.34*t*t,keel=t=>.62*Math.abs(t)**5;
  const side=(t,z,w,d)=>Array.from({length:11},(_,j)=>{const a=-PI/2+j/10*PI,y=top(t);return[S(a)*w,y-C(a)**.8*(y-keel(t)-d),z]});
  for(let i=0;i<=n;i++){const t=S((i/n*2-1)*PI/2);R.push([...side(t,t*3.5,W0(t),0),...side(t,t*3.36,Math.max(.005,W0(t)-.07),.08).reverse()])}
  loft(R,PALE,54);
  // the gunwale, the keel with a stem at each end, thwarts, and two oars
  for(const s of[-1,1])pipe(lines(-1,1,.2).map(t=>[s*W0(t),top(t),t*3.5]),.05,'#7a6a52',47,5);
  pipe([[0,1.44,-3.56],[0,.75,-3.5],[0,.2,-2.8],[0,0,-1.6],[0,-.02,0],[0,0,1.6],[0,.2,2.8],[0,.75,3.5],[0,1.44,3.56]],.06,'#7a6a52',47,6);
  for(const z of[-1.7,0,1.7])box(W0(z/3.5)*2-.1,.06,.35,0,.82,z,'#7a6a52',{kd:47});
  for(const s of[-1,1]){pole([s*.35,.9,-2.3],[s*.3,.9,1.9],.03,.03,'#8a7a5c',6,47);box(.16,.03,.6,s*.3,.9,2.1,'#8a7a5c',{kd:47})}
  for(const z of[-1.8,1.8]){
    const w=W0(z/3.5),h=top(z/3.5),sh=new T.Shape;
    sh.moveTo(-1.25,-.5);sh.lineTo(1.25,-.5);sh.lineTo(1.1,.5);
    for(let i=0;i<=12;i++){const a=(1-i/6)*.98;sh.lineTo(S(a)*w*.97,h-C(a)**.8*(h-keel(z/3.5))-.01)}
    sh.lineTo(-1.1,.5);sh.closePath();
    put(new T.ExtrudeGeometry(sh,{depth:.2,bevelEnabled:false}),GUN,54,0,0,z-.1);
    // a strap over her, down to a ring in the deck on each side
    pipe([[-1.3,-.45,z],[-w-.07,h+.02,z],[-w*.5,h+.07,z],[w*.5,h+.07,z],[w+.07,h+.02,z],[1.3,-.45,z]],.03,CANVAS,47,5);
    for(const s of[-1,1])put(ring(.09,.025,12),PALE,55,s*1.3,-.43,z,0,0)
  }
}

/* ---------- the island: a tower of rooms on the starboard side ---------- */
function isleShell(){
  const {x0,x1,z0,z1}=ISL,y0=P.fly,top=P.isle[2],cx=(x0+x1)/2,cz=(z0+z1)/2,L='#87959a';
  // the shelf it stands on, held up by brackets
  box(x1-x0+1.6,.9,z1-z0+4,cx-.4,y0-.5,cz,SEA);slab(x0-1.2,x1+.4,y0-1,y0+.04,z0-2,z1+2);
  for(let z=z0;z<=z1;z+=4)for(const y of[0])pole([x0-.4,y0-.9,z],[-HX,y0-6,z],.22,.22,SEA,8);
  // outer walls, one sheet a side. Windows and doors are clean holes
  const F=[y0,...P.isle],CAB=-6.4,SIDE=5.3,PORT=[-3.2,-.75],win=(z,y)=>{ // which openings the long sides have
    if(y>P.isle[1]+1.15&&y<P.isle[1]+2.35)return z>5.4&&Math.abs((z-5.4)%1.6-.8)<.62&&z<14.8;
    if(y>P.isle[0]+1.3&&y<P.isle[0]+2)return z>4?Math.abs((z-4)%2.6-1.3)<.35:PORT.some(c=>Math.abs(z-c)<.35);
    return false
  };
  const ys=[...new Set([y0,y0+.12,y0+.12+DH,...lines(y0,top,small?1.6:.85),P.isle[0]+.12,P.isle[0]+.12+DH,P.isle[0]+1.3,P.isle[0]+2,P.isle[1]+.12,P.isle[1]+1.15,P.isle[1]+2.35,P.isle[1]+.12+DH])].sort((a,b)=>a-b);
  const zz=[z0,...lines(z0,2,1.8),...PORT.flatMap(c=>[c-.35,c+.35]),CAB,CAB+DW,SIDE,SIDE+DW,3.4,3.4+DW,...lines(4,15,.1).filter(z=>{
    for(const[a,st,w]of[[5.4,1.6,.62],[4,2.6,.35]]){const q=(z-a)%st-st/2;if(z>=a&&Math.abs(Math.abs(q)-w)<.051)return true}
    return false
  }),z1];
  const zs=[...new Set(zz.map(z=>+z.toFixed(2)))].sort((a,b)=>a-b);
  const door=(s,z,y)=>s>0&&z>CAB&&z<CAB+DW&&y>P.isle[0]+.12&&y<P.isle[0]+.12+DH||s>0&&z>3.4&&z<3.4+DW&&(y>y0+.12&&y<y0+.12+DH)||s<0&&z>SIDE&&z<SIDE+DW&&y>P.isle[1]+.12&&y<P.isle[1]+.12+DH;
  for(const s of[-1,1]){
    const X=s>0?x1:x0;
    sheet(zs,ys,(z,y,off)=>[X-s*off,y,z],{cut:(z,y)=>win(z,y)||door(s,z,y),t:.2,c:L,ci:WALL});
    note((x,y,z)=>Math.abs(x-X+s*.05)<.23&&y>y0&&y<top&&z>z0&&z<z1&&!door(s,z,y)&&!(win(z,y)&&y>P.isle[1]+1),X-.3,X+.3,y0,top,z0,z1);
    tilt(X-s*.1,s>0?y0+.12:P.isle[1]+.12,(s>0?3.4:SIDE)+DW/2,0,PI/2,0,()=>doorway(DW,DH,s));
    // beams up the inside and rims round the small windows
    for(let z=2.3;z<z1;z+=1.3){
      if(s>0?z>3.2&&z<5.4:z>SIDE-.2&&z<SIDE+DW+.2)continue;
      for(let i=0;i<3;i++){const a=F[i],b=F[i+1],m=i==2?a+1:b;if(i==1&&win(z,a+1.6))continue;box(.12,m-a,.08,X-s*.25,(a+m)/2,z,WALL)}
    }
    for(const c of[...PORT,5.3,7.9,10.5,13.1]){
      const q=new T.Shape([[-.36,-.36],[.36,-.36],[.36,.36],[-.36,.36]].map(v=>new T.Vector2(...v))),h=new T.Path;
      h.absarc(0,0,.33,0,TAU,true);q.holes.push(h);
      put(new T.ExtrudeGeometry(q,{depth:.21,bevelEnabled:false,curveSegments:small?10:24}),WALL,54,X-s*.1-.105,P.isle[0]+1.65,c,0,PI/2); // a round hole in the square one
      for(const e of[.02,-.22])put(ring(.37,.055,28),GUN,55,X+s*e,P.isle[0]+1.65,c,0,PI/2);
      for(let i=0;i<8&&!small;i++)put(ball(.022,6),PALE,55,X-s*.28,P.isle[0]+1.65+C(i/8*TAU)*.37,c+S(i/8*TAU)*.37)
    }
  }
  tilt(x1-.1,P.isle[0]+.12,CAB+DW/2,0,PI/2,0,()=>doorway(DW,DH,1));
  // front and back
  const xs=[x0,...lines(x0+.7,x1-.7,1.36/2),x1].map(x=>+x.toFixed(3)),fwin=(x,y)=>y>P.isle[1]+1.15&&y<P.isle[1]+2.35&&x>x0+.7&&x<x1-.7;
  sheet(xs,ys,(x,y,off)=>[x,y,z1-off],{cut:fwin,t:.2,c:L,ci:WALL});slab(x0,x1,y0,top,z1-.2,z1+.12);
  for(let i=1;i<4;i++)box(.1,1.25,.16,mix(x0+.7,x1-.7,i/4),P.isle[1]+1.75,z1-.06,L);
  sheet(xs,ys,(x,y,off)=>[x,y,z0+off],{t:.2,c:L,ci:WALL});
  // behind the rooms: the way up for the smoke, with the captain's cabin fitted in between
  const c0=P.isle[0],c1=P.isle[1],mid=(x,y)=>Math.abs(x-cx)<DW/2&&y>c0+.12&&y<c0+.12+DH;
  sheet([...new Set([...xs,cx-DW/2,cx+DW/2])].sort((a,b)=>a-b),ys,(x,y,off)=>[x,y,2.1-off],{cut:mid,t:.2,c:WALL,ci:WALL});
  tilt(cx,c0+.12,2,0,0,0,()=>doorway(DW,DH,-1));
  slab(x0,x1,y0,c0+.05,z0-.12,2.2);slab(x0,x1,c1-.2,top,z0-.12,2.2);slab(x0,x1,y0,top,z0-.12,z0+.36);
  note((X,Y,Z)=>Math.abs(Z-2)<.23&&X>x0&&X<x1&&Y>y0&&Y<top&&!mid(X,Y),x0,x1,y0,top,1.7,2.3);
  // they end inside the walls: flush with the outside they flickered, and let the daylight in along the edges
  const cw=x1-x0-.3,cd=2-z0-.2,cm=(z0+2)/2+.05;
  box(cw,.14,cd,cx,c0-.07,cm,'#6b5238',{kd:50});box(cw,.14,cd,cx,c1-.13,cm,WALL);
  for(let z=z0+1.2;z<2;z+=1.8)box(cw,.18,.14,cx,c1-.28,z,WALL);
  box(x1-x0+.12,.2,2-z0+.12,cx,top+.05,(z0+2)/2,L);
  // floors with a stair hole in each, on alternate sides
  P.isle.forEach((y,i)=>{
    const hx=i%2?[x1-2.4,x1-.32]:[x0+.32,x0+2.4],X=[...new Set([x0+.05,x0+.15,...hx,...lines(x0+.15,x1-.15,1.7),x1-.15,x1-.05])].sort((a,b)=>a-b),Z=[...new Set([2.06,...HOLE,...lines(2.06,z1-.15,1.6),z1-.15,z1-.05])].sort((a,b)=>a-b);
    const cut=(x,z)=>x>hx[0]&&x<hx[1]&&z>HOLE[0]&&z<HOLE[1];
    sheet(Z,X,(z,x,off)=>[x,y-off,z],{cut:(z,x)=>cut(x,z),t:.22,c:i==2?'#5f6f77':FLOOR,ci:WALL});
    note((a,b,c)=>b>y-.45&&b<y+.05&&a>x0&&a<x1&&c>2&&c<z1&&!cut(a,c),x0,x1,y-.5,y+.1,2,z1);
    if(!small)for(let a=x0+.12;a<x1-1;a+=1.65)for(let c=5.2;c<z1-1;c+=1.63){const q=hash(a*3+i,c);box(1.6,.06,1.58,a+.82,y-.01+q*.025,c+.8,new T.Color(i==2?'#5f6f77':FLOOR).multiplyScalar(.88+q*.3))}
    if(i<2)for(let c=5.8;c<z1;c+=1.63)box(x1-x0-.3,.2,.12,cx,y-.31,c,WALL);
    const lo=F[i];
    ladder((hx[0]+hx[1])/2,HOLE[1]-(y-lo)*.62,lo,y,1,1.6,.62);
    rail([[hx[i%2?0:1],y,HOLE[1]],[hx[i%2?0:1],y,HOLE[0]],[hx[i%2?1:0],y,HOLE[0]]],.95,PALE);
    // a walk round the outside
    if(i<2){const w=1.1;box(w,.12,z1-z0,x1+w/2,y,cz,GREY);rail([[x1+w-.05,y,z0],[x1+w-.05,y,z1]],1,GREY);slab(x1,x1+w,y-.4,y+.1,z0,z1)}
    if(i==1){
      box(1.3,.12,4,x0-.65,y,6.2,GREY);
      rail([[x0,y,4.3],[x0-1.25,y,4.3],[x0-1.25,y,8.1],[x0,y,8.1]],1,GREY);
      slab(x0-1.3,x0,y-.4,y+.1,4.2,8.2);
      for(const z of[4.5,7.9])pole([x0-1.1,y-.05,z],[x0,y-1.3,z],.06,.06,GREY,6)
    }
  });
  // the bridge juts out at the front, with a sun shade over its windows
  tilt(0,P.isle[1]+2.55,0,0,0,0,()=>{box(x1-x0+.9,.09,.7,cx,0,z1+.3,L);for(const s of[-1,1])box(.6,.09,z1-5,s>0?x1+.25:x0-.25,0,(z1+5)/2,L)});
  // the open top: a wall to lean on
  box(.1,1.15,z1-2,x0,top+.6,(z1+2)/2,L);box(.1,1.15,z1-2,x1,top+.6,(z1+2)/2,L);box(x1-x0,1.15,.1,cx,top+.6,z1,L);
  slab(x0-.15,x0+.15,top,top+1.2,2,z1);slab(x1-.15,x1+.15,top,top+1.2,2,z1);slab(x0,x1,top,top+1.2,z1-.15,z1+.15);
  // the funnel, raked, with its cap and steam pipes
  tilt(cx,top,-3.4,-.09,0,0,()=>{
    const R=(y,e=0)=>Array.from({length:small?14:26},(_,i)=>{const a=i/(small?14:26)*TAU;return[S(a)*(2.2+e),y,C(a)*(3.7+e)]});
    loft([R(0),R(1.2),R(4.6),R(6.2)],(x,y)=>new T.Color(y>4.6?DARK:L),54);loft([R(6.2,-.02),R(6.2,.14),R(6.5,.14),R(6.5,-.12)],DARK,54);loft([R(6.4,-.12),R(5.2,-.2)],'#1c2124',54,{in:1});
    // not a hole down to nowhere: a plate a little way in, the ends of the smoke pipes, and bars over them
    {const s=new T.Shape(R(0,-.14).map(q=>new T.Vector2(q[0],-q[2])));put(new T.ExtrudeGeometry(s,{depth:.08,bevelEnabled:false}),'#22282b',54,0,5.24,0,-PI/2)}
    for(const q of[-2.15,0,2.15]){put(lathe([[.66,0],[.66,.62],[.72,.64],[.72,.7],[.6,.7],[.58,.3]],24),RUST,55,0,5.3,q);put(disc(.58,.04,22),'#0d0f10',47,0,5.6,q)}
    for(let i=-3;i<4;i++){const q=i*1.02,w=2.1*Math.sqrt(1-(q/3.6)**2);pole([-w,6.3,q],[w,6.3,q],.05,.05,GUN,7)}for(const q of[-.8,.8])pole([q,6.34,-3.3],[q,6.34,3.3],.05,.05,GUN,7);
    for(const s of[-1,1]){
      pipe([[s*1.2,0,3.2],[s*1.2,6.6,3.2],[s*1.2,7,3]],.16,GREY,54,8);
      pole([s*.25,.1,-3.9],[s*.25,6.4,-3.9],.025,.025,GUN,5);
      for(const y of[.6,3.2,5.8])pole([s*.25,y,-3.6],[s*.25,y,-3.9],.02,.02,GUN,4)
    }
    for(let y=.4;y<6.3;y+=.35)pole([-.25,y,-3.9],[.25,y,-3.9],.02,.02,GUN,4);
    thing((X,Y,Z)=>Math.hypot(X/2.3,Z/3.8)<1&&Y<6.5&&Y>-.5,8)
  });
  // a painted number on its side
  sign('12B',3.2,x1+.09,y0+8.7,-3.4,PI/2,'#dfe6df','#5a6a72');sign('12B',3.2,x0-.09,y0+8.7,-3.4,-PI/2,'#dfe6df','#5a6a72')
}
const HOLE=[2.4,5.5];
function mast(){
  const cx=(ISL.x0+ISL.x1)/2,y=P.isle[2],z=4.6;
  for(const[a,b]of[[-1.3,9.4],[1.3,9.4],[0,2.4]]){pole([cx+a,y,b],[cx+a*.12,y+9.4,z],.22,.17,GREY,10);bar([cx+a,y,b],[cx+a*.12,y+9.4,z],.3)}
  // the big radar went round and round up here until the day she sank, and stopped halfway through a turn
  put(lathe([[0,0],[.75,0],[.75,.14],[.42,.24],[.36,.8],[.62,.92],[.62,1.12],[0,1.12]],26),GREY,54,cx,y+9.2,z);bar([cx,y+9,z],[cx,y+12.4,z],.6);
  if(!small)for(let i=0;i<22;i++){const a=i/22*TAU;box(.05,.12,.07,cx+S(a)*.64,y+10.22,z+C(a)*.64,RUST,{kd:55,ry:a})}
  tilt(cx,y+10.3,z,0,.95,.05,()=>{
    const X=3.6,H=1.35,F=v=>.55*v*v,D=x=>.9*(x/X)**2,at=(x,v)=>[x,1.9+v*H*(1-.35*(x/X)**4),-.35+F(v)*.9+D(x)];
    put(lathe([[0,0],[.3,0],[.26,.7],[.16,1.9],[0,1.95]],14),GREY,54);box(.7,.55,.6,0,.35,-.5,GUN);
    // a curved net of steel, on ribs, and the arm that fed it
    const U=lines(-X,X,small?1.2:.6),V=lines(-1,1,small?.5:.25);
    for(const v of V)pipe(U.map(x=>at(x,v)),Math.abs(v)==1?.055:.024,PALE,54,small?4:5);
    for(const x of U)pipe(V.map(v=>at(x,v)),Math.abs(x)==X?.05:.03,PALE,54,small?4:5);
    for(const x of[-2.4,-1.2,0,1.2,2.4]){
      const a=at(x,.8),b=at(x,-.8);
      pole(a,[x*.8,1.9,-1],.028,.028,GREY,5,54);
      pole(b,[x*.8,1.9,-1],.028,.028,GREY,5,54);
      pole(at(x,0),[x*.8,1.9,-1],.028,.028,GREY,5,54)
    }
    pole([-1.95,1.9,-1],[1.95,1.9,-1],.05,.05,GREY,7,54);
    pipe([[0,.9,.1],[0,.75,1.1],[0,1.1,1.95],[0,1.75,2.1]],.055,GREY,54,7);put(new T.CylinderGeometry(.3,.12,.5,4),GUN,55,0,1.9,1.95,-PI/2+.15,0,PI/4);
    for(const s of[-1,1])pole([s*1.2,.95,.1],[0,1.6,2.05],.022,.022,GREY,5,54)
  });
  // and a small dish under it
  tilt(cx,y+6.4,z+2.2,-.2,-.4,0,()=>{
    const g=lathe([[0,0],[.5,.08],[.95,.32],[1.2,.62]],22);
    put(g,PALE,54,0,0,0,PI/2);
    const h=lathe([[0,.03],[.5,.11],[.95,.35],[1.2,.62]],22);
    h.index.array.reverse();
    const n=h.attributes.normal.array;
    for(let i=0;i<n.length;i++)n[i]*=-1;
    put(h,PALE,54,0,0,0,PI/2);
    pole([0,0,0],[0,0,1],.05,.05,GUN,6);
    box(.8,.8,.7,0,-.3,-.45,GUN)
  });
  // the yard with its flag lines
  pole([cx-4.6,y+8.2,z],[cx+4.6,y+8.2,z],.09,.09,GREY,8);
  for(const s of[-1,1])for(let i=0;i<3;i++)wire([cx+s*(2+i*1.1),y+8.2,z],[cx+s*3.3,y+1.15,z+4.6+i*.9],.018,s>0&&i==1?0:.15,CANVAS);
  // signal flags, each sewn along its edge to the line they were pulled up on. It runs straight, or they would float beside it
  {const a=[cx+3.1,y+8.2,z],b=[cx+3.3,y+1.15,z+5.5],on=t=>a.map((v,i)=>mix(v,b[i],t)),F=[['#99423a',null],['#c79a35','#34506b'],['#34506b','#d4d9d4'],['#d4d9d4','#99423a'],['#99423a','#c79a35']];
    F.forEach(([c1,c2],i)=>WARKIT.flag(on(.16+i*.145),on(.25+i*.145),1.05,c1,i,c2))}
  // on the open top: a searchlight that still burns, and glasses to look through
  tilt(ISL.x1-1.3,y,12.6,0,.9,0,()=>{
    pole([0,0,0],[0,1.2,0],.14,.1,GUN,10);
    tilt(0,1.6,0,-.1,0,0,()=>{
      put(lathe([[0,-.55],[.35,-.45],[.52,-.1],[.55,.4],[.5,.42]],22),GREY,54,0,0,0,PI/2);
      k.add(disc(.48,.03,22),'#eaf4ff',1,k.m(0,0,.38,PI/2));
      for(let i=-3;i<4;i++)box(.02,1,.02,i*.14,0,.43,GUN)
    })
  });
  {const p=new T.Vector3(ISL.x1-.8,y+1.7,13.3);lamps.unshift({x:p.x,y:p.y,z:p.z,c:'#e6f2ff',s:8,reach:22,k:2.6})}
  tilt(ISL.x0+1.4,y,12.4,0,-.5,0,()=>{pole([0,0,0],[0,1.4,0],.1,.07,GUN,8);box(.3,.08,.16,0,1.42,0,GUN);for(const s of[-1,1]){pole([s*.11,1.46,-.3],[s*.11,1.54,.35],.06,.1,DARK,10)}});
  tilt(cx,y,11.6,0,0,0,()=>{box(.7,1.1,.5,0,.55,0,GREY);put(disc(.3,.05,20),BRASS,55,0,1.13,0)})
}
/* the sea between Sicily and North Africa in 1943 and the land round it, as [east, north] in degrees. Drawn by eye: good enough for a wall */
const LAND=[
  [[0,30.6],[0,36],[3,36.9],[7,37],[9.8,37.3],[11,37],[10.5,36.3],[10.1,34.3],[11,33.6],[13,32.9],[15.2,32.3],[16,31.3],[18,30.8],[19.5,30.8],[20,31.2],[20,32.1],[21.7,32.9],[23,32.5],[25,31.7],[28,31.1],[28,30.6]],
  [[12.4,37.9],[13.4,38.2],[15.6,38.3],[15.1,37.4],[15.1,36.7],[14.3,37],[13,37.5]],[[14.2,36.05],[14.55,35.95],[14.5,35.8],[14.25,35.85]],
  [[12,41.9],[12.5,41.5],[14.2,40.8],[15.6,40],[15.9,39],[15.7,38],[16.1,37.9],[16.6,38.5],[17.1,39],[16.6,39.7],[17,40.5],[18.4,39.8],[18.5,40.2],[17,41.1],[16,41.6],[16,41.9]],
  [[8.2,41],[9.2,41.3],[9.8,40.5],[9.6,39.2],[8.9,38.9],[8.4,39.2]],[[8.6,41.9],[9.4,41.9],[9.3,41.45],[8.8,41.6]],[[2.4,39.6],[3.2,40],[3.4,39.5],[3,39.3]],
  [[19.3,41.9],[19.4,40.6],[20.2,39.5],[21.1,38.4],[21.2,37.4],[21.8,36.8],[22.5,36.5],[23.1,36.5],[22.8,37.5],[23.8,37.9],[24,38.3],[23,39.2],[22.8,40.3],[24,40.2],[26,40.8],[26,41.9]],
  [[23.6,35.5],[24.8,35.4],[26.3,35.2],[26.2,35],[24.8,34.95],[23.6,35.25]],[[28,41.9],[28,41],[26.3,40.2],[26.2,39],[27,38],[27.3,37],[28,36.7]]
];
// a chart in a wooden frame, facing +z. all: with routes, pins and a red ring somebody drew
function chart(w,h,all){
  const at=(a,b)=>[(a-14)/28*w,(b-36.25)/11.5*h],say=(t,q,a,b,c='#3a2c18',bg='#d9cfa8')=>signs.push({t,w:q,c,bg,m:k.o.clone().multiply(k.m(...at(a,b),.035))});
  if(all){for(const e of[-1,1]){box(w+.2,.1,.09,0,e*(h/2+.05),0,'#6b4a30',{kd:47});box(.1,h+.2,.09,e*(w/2+.05),0,0,'#6b4a30',{kd:47})}}
  box(w,h,.04,0,0,0,'#5f8fa0',{kd:47});
  for(let a=4;a<28;a+=4)box(.006,h,.004,at(a,0)[0],0,.022,'#8fb4be',{kd:47});for(let b=32;b<42;b+=2)box(w,.006,.004,0,at(0,b)[1],.022,'#8fb4be',{kd:47});
  for(const L of LAND){
    const q=L.map(e=>at(...e));
    put(new T.ExtrudeGeometry(new T.Shape(q.map(e=>new T.Vector2(...e))),{depth:.008,bevelEnabled:false}),'#d9c793',47,0,0,.02);
    if(!small)q.forEach((e,i)=>{const f=q[(i+1)%q.length];pole([...e,.028],[...f,.028],.007,.007,'#7a5f38',3,47)})
  }
  const dash=(L,c)=>{
    for(let i=0;i<L.length-1;i++){
      const a=at(...L[i]),b=at(...L[i+1]),n=Math.max(2,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/.09));
      for(let j=0;j<n;j++){const t=j/n,u=(j+.55)/n;pole([mix(a[0],b[0],t),mix(a[1],b[1],t),.03],[mix(a[0],b[0],u),mix(a[1],b[1],u),.03],.008,.008,c,3,47)}
    }
  };
  // the fleet from the west and from the east, meeting south of Sicily, and in red the way the submarines were thought to take
  dash([[.2,37.6],[7,38],[11.6,37.4],[12.8,36],[14.4,36.5]],'#34506b');dash([[27.8,32.6],[24.5,34],[18.5,35.4],[15.2,36.3]],'#34506b');dash([[21.9,34],[20,36],[18.4,38]],RED);
  if(!all)return;
  for(const[a,b,c]of[[7,38,WHITE],[12.8,36,WHITE],[14.4,36.5,YELLOW],[24.5,34,WHITE],[18.5,35.4,WHITE],[20,36,RED],[18.4,38,RED]]){
    const q=at(a,b);
    pole([...q,.02],[q[0],q[1],.1],.006,.006,PALE,4);
    put(ball(.03,8),c,47,q[0],q[1],.11)
  }
  const o=at(21.9,34);for(let i=0;i<2;i++)put(ring(.14+i*.03,.009,28),RED,47,o[0],o[1],.032);
  say('HIDDEN BASE?',.62,18.4,33.3,'#f4e9d0','#99423a');say('SICILY',.36,13.9,37.65);say('NORTH AFRICA',1,6,33.2);say('CRETE',.34,25,34.45,'#e8f0ee','#5f8fa0')
}
/* the rooms in the island */
const IX=(ISL.x0+ISL.x1)/2;
function chair(x,y,z,ry,c=OLIVE){
  tilt(x,y,z,0,ry,0,()=>{pole([0,0,0],[0,.55,0],.06,.06,GUN,8);put(disc(.28,.04,14),GUN,55,0,.03,0);box(.6,.1,.56,0,.62,0,c,{kd:47});box(.56,.62,.08,0,1.02,-.28,c,{kd:47,rx:-.1})})
}
function deskT(x,y,z,w,d,ry=0,c='#73827f'){
  tilt(x,y,z,0,ry,0,()=>{
    box(w,.07,d,0,.98,0,c);
    if(d>w*1.3){
      for(const s of[-1,1])box(w-.1,.92,.6,0,.47,s*(d/2-.36),GREY);
      box(.06,.7,d-1,-w/2+.12,.6,0,GREY);
      if(!small)for(const s of[-1,1])for(let i=0;i<3;i++)box(.03,.03,.2,w/2-.04,.24+i*.28,s*(d/2-.36),PALE,{kd:55})
    }else for(const s of[-1,1])box(.5,.92,d-.1,s*(w/2-.3),.47,0,GREY);
    if(!small&&d<=w*1.3)for(const s of[-1,1])for(let i=0;i<3;i++)box(.2,.03,.03,s*(w/2-.3),.24+i*.28,d/2-.03,PALE,{kd:55})
  });
  block(x,z,w,d,y,y+1,ry)
}
const papers=(x,y,z,n=3)=>{for(let i=0;i<n;i++)box(.3,.012,.4,x+(hash(i,x)-.5)*.6,y+.01+i*.006,z+(hash(z,i)-.5)*.3,i%3?WHITE:'#c9b98c',{kd:47,ry:hash(i,z)*2})};
const mug=(x,y,z,c=WHITE,fallen=0)=>tilt(x,y,z,fallen?PI/2:0,x*7,0,()=>{put(lathe([[0,.01],[.065,0],[.07,.15],[.06,.15],[.055,.02],[0,.02]],12),c,47);put(ring(.045,.012,10),c,47,.085,.08,0)});
const dial=(r=.2,rz=0)=>WARKIT.gauge(r,rz);
function rack(w,h,ry,x,y,z){ // a cabinet of meters, switches and small lights
  tilt(x,y,z,0,ry,0,()=>WARKIT.cabinet(w,h,x+z));
  block(x,z,w,.5,y,y+h,ry)
}
function isleRooms(){
  const {x0,x1,z1}=ISL,y=P.fly,y1=P.isle[0],y2=P.isle[1];
  // on the deck, the war room: a chart of the sea round Sicily on the wall, and another one on the table with small wooden ships to push about
  sheet(lines(2.1,z1-.16,1.6),lines(x0+.16,x1-.16,1.6),(z,x,off)=>[x,y+.05-off,z],{t:.04,c:FLOOR});
  tilt(IX,y+1.62,z1-.25,0,PI,0,()=>chart(4.9,2.5,1));
  tilt(IX,y,9.6,0,0,0,()=>{
    box(2.1,.14,4.7,0,1,0,'#6b4a30',{kd:50});
    box(1.98,.12,4.56,0,1.07,0,'#4a3322',{kd:50});
    for(const s of[-1,1])for(const e of[-1,1])put(lathe([[.1,0],[.1,.1],[.06,.16],[.06,.7],[.11,.8],[.11,.94],[0,.94]],14),'#6b4a30',47,s*.88,0,e*2.1);
    box(.1,.1,4,0,.3,0,'#6b4a30',{kd:47});for(const e of[-1,1])box(1.7,.1,.1,0,.3,e*2,'#6b4a30',{kd:47});
    tilt(0,1.15,0,-PI/2,0,PI/2,()=>chart(4.3,1.8,0));
    const ship=(X,Z,a,c,q=1)=>tilt(X,1.18,Z,0,a,0,()=>{
      W.shell([[-.2*q,.035*q,.05*q,0],[.06*q,.045*q,.05*q,0],[.22*q,.012*q,.06*q,0]],c,47,.6);
      box(.04*q,.05*q,.1*q,0,.07*q,-.02*q,c,{kd:47});
      pole([0,.08*q,0],[0,.16*q,0],.006,.005,DARK,4,47)
    });
    for(let i=0;i<9;i++)ship(-.5+(i%3)*.24+hash(i,2)*.08,-.5+Math.floor(i/3)*.4+hash(i,4)*.1,2.6+hash(i,6)*.5,i%4?'#c9a878':'#7f8d93',.8);
    ship(.15,.9,2.7,'#99423a',1.5);
    for(let i=0;i<5;i++)tilt(.5+(i%2)*.16,1.2,-1.2+i*.22,0,2.4,0,()=>{
      box(.035,.03,.2,0,0,0,'#b98d5a',{kd:47});
      box(.26,.012,.06,0,.01,.03,'#b98d5a',{kd:47});
      box(.1,.01,.04,0,.01,-.08,'#b98d5a',{kd:47})
    });
    for(const[X,Z,a]of[[-.75,1.3,.5],[.85,.4,-.9]])tilt(X,1.2,Z,0,a,0,()=>{pole([0,0,-.9],[0,.03,.75],.014,.014,'#a07c4c',6,47);box(.3,.035,.03,0,0,-.9,'#a07c4c',{kd:47})});
    mug(.95,1.07,1.9);mug(-.93,1.07,-1.95,'#7fa3a8')
  });
  block(IX,9.6,2.1,4.7,y,y+1.2);
  // the board of who is where, telephones (one of them red), and three clocks that agree about supper
  tilt(x1-.36,y+1.95,11.4,0,-PI/2,0,()=>{
    box(3.2,1.5,.06,0,0,0,DARK,{kd:47});
    for(const e of[-1,1])box(3.36,.08,.1,0,e*.77,0,'#7a6a52',{kd:47});
    for(let i=1;i<4;i++)box(.012,1.4,.01,-1.6+i*.8,0,.035,WHITE,{kd:47});
    for(let j=0;j<6;j++)for(let i=0;i<4;i++)if(hash(i+j*5,9)>.25)box(.3+hash(i,j)*.35,.035,.01,-1.2+i*.8,.5-j*.2,.038,i==3?YELLOW:WHITE,{kd:47})
  });
  deskT(x1-.65,y,12.6,.8,2.6);
  const phone=(x,Y,z,c,ry)=>tilt(x,Y,z,0,ry,0,()=>{
    W.shell([[-.11,.12,.13,0],[0,.12,.15,0],[.12,.13,.05,0]],c,47,.5);
    put(disc(.06,.02,14),WHITE,47,0,.115,.06,.65);
    pipe([[-.15,.2,-.03],[-.1,.23,-.03],[.1,.23,-.03],[.15,.2,-.03]],.022,c,47,6);
    for(const s of[-1,1])put(ball(.045,8),c,47,s*.15,.18,-.03)
  });
  phone(x1-.68,y+1.015,11.8,DARK,-1.4);phone(x1-.65,y+1.015,12.4,RED,-1.7);phone(x1-.68,y+1.015,13,DARK,-1.5);papers(x1-.65,y+1.02,13.5,4);
  chair(x1-1.7,y+.03,12.4,PI/2);
  ['LONDON','HOME','SUPPER'].forEach((t,i)=>{
    const z=8+i*1.3;
    tilt(x0+.36,y+2.35,z,0,PI/2,0,()=>{
      put(disc(.3,.22,26),BRASS,55,0,0,-.06,PI/2);
      box(.5,.1,.14,0,-.45,-.11,GUN);
      put(disc(.26,.12,26),WHITE,47,0,0,0,PI/2);
      for(let q=0;q<12;q++)box(.012,.05,.008,S(q/12*TAU)*.21,C(q/12*TAU)*.21,.064,DARK,{kd:47,rz:-q/12*TAU});
      const a=[1.6,-.9,3.1][i],b=a*12%TAU;
      box(.02,.15,.01,S(a)*.07,C(a)*.07,.066,DARK,{kd:47,rz:-a});
      box(.014,.2,.01,S(b)*.1,C(b)*.1,.07,DARK,{kd:47,rz:-b})
    });
    sign(t,.66,x0+.33,y+1.9,z,PI/2,'#2a2a24','#c9a050')
  });
  deskT(x0+.65,y,9.4,.8,3.2);papers(x0+.65,y+1.02,8.6,5);papers(x0+.65,y+1.02,10,4);mug(x0+.6,y+1.02,10.7);
  tilt(x0+.6,y+1.02,9.3,0,PI/2,0,()=>WARKIT.radio(.66,.44,.36,3));
  tilt(x0+.6,y,13.4,0,PI/2,0,()=>{
    box(1.9,1.35,.6,0,.68,0,OLIVE);
    for(let i=0;i<3;i++)for(let j=0;j<4;j++){box(.56,.27,.03,-.62+i*.62,.2+j*.32,.31,'#6c7356');box(.14,.03,.03,-.62+i*.62,.24+j*.32,.34,BRASS,{kd:55})}
  });
  block(x0+.6,13.4,.65,1.9,y,y+1.4);
  {
    const g=new T.SphereGeometry(.34,small?12:24,small?8:16);
    put(g,(X,Y,Z)=>new T.Color(n3(X*4+3,Y*4,Z*4+1)>.55?'#c9b98c':'#3f6d80'),47,x0+.65,y+1.86,13.4);
    put(ring(.38,.018,28),BRASS,55,x0+.65,y+1.86,13.4,0,.6,.4);
    put(lathe([[0,0],[.18,0],[.17,.04],[.03,.08],[.03,.14],[0,.14]],14),'#6b4a30',47,x0+.65,y+1.35,13.4)
  }
  chair(x0+2,y+.03,9.4,-PI/2+.3);chair(IX-.9,y+.03,13,PI-.3);chair(IX+1.1,y+.03,13.1,PI+.2);
  lamp(IX,y1-.2,9.2,'#ffe3b8',1.8,9,2.6);
  // radio and radar
  for(const z of[6.6,8.5,10.4,12.3])rack(1.7,2.3,PI/2,x0+.45,y1,z);
  deskT(x1-.75,y1,8.6,1.2,4.6);
  for(const z of[7.2,9.8])tilt(x1-.5,y1+1,z,0,-PI/2,0,()=>{
    W.shell([[-.34,.44,.84,.06],[.1,.5,.9,0],[.3,.5,.9,0]],'#46525a',54,.16,12);
    box(.94,.84,.02,0,.45,.3,'#3d484c');
    put(lathe([[.33,0],[.4,0],[.4,.05],[.36,.08],[.33,.06]],28),DARK,55,0,.5,.29,PI/2);
    for(const e of[-1,1])for(const f of[.12,.78])tilt(e*.4,f,.31,0,0,0,()=>WARKIT.knob(.034,e+f*5));
    put(disc(.32,.05,24),'#0f3a2c',56,0,.5,.3,PI/2);
    put(ring(.33,.035,24),PALE,55,0,.5,.32);
    k.add(new T.CircleGeometry(.29,20,0,1.1),'#4dffa0',1,k.m(0,.5,.335));
    k.sp(.025,.1,.6,.34,'#c8ffe0',1,1,1,.4,6);
    for(let i=0;i<3;i++)tilt(-.2+i*.2,.1,.31,0,0,0,()=>WARKIT.knob(.026,i*2))
  });
  chair(x1-1.9,y1,7.2,PI/2,DARK);chair(x1-1.9,y1,9.9,PI/2+.6,DARK);
  papers(x1-.8,y1+1.02,8.5,4);mug(x1-1,y1+1.02,8.1,'#7fa3a8');mug(x1-1.05,y1+1.02,10.6);
  // a gramophone, because radio is mostly waiting
  tilt(IX+.2,y1,13.9,0,PI+.3,0,WARKIT.gramophone);block(IX+.2,13.9,.95,.8,y1,y1+1.1);
  lamp(IX,y2-.2,9,'#ff7a5c',1.7,8,2.2);
  // the bridge: wheel, telegraphs, compass, chart table, and the captain's tall chair
  tilt(IX,y2,12.2,0,0,0,()=>{
    box(.7,1.1,.5,0,.55,0,GREY);
    box(.2,.3,.34,0,1.22,-.06,GREY);
    pole([0,1.25,-.1],[0,1.25,-.42],.06,.06,BRASS,8);
    put(ring(.55,.04,30),BRASS,55,0,1.25,-.42);
    for(let i=0;i<6;i++){const a=i/6*TAU;pole([0,1.25,-.42],[S(a)*.7,1.25+C(a)*.7,-.42],.022,.03,BRASS,6)}
    for(const s of[-1.5,1.5]){
      put(lathe([[.24,0],[.22,.1],[.09,.2],[.08,1],[.2,1.1],[0,1.12]],14),BRASS,55,s,0,.4);
      tilt(s,1.35,.4,0,PI,0,()=>{
        put(disc(.3,.24,24),BRASS,55,0,0,0,PI/2);
        put(disc(.25,.25,24),WHITE,47,0,0,.002,PI/2);
        for(let i=0;i<7;i++){const a=-1.8+i*.6;box(.015,.1,.01,S(a)*.18,C(a)*.18,.13,DARK,{kd:47,rz:-a})}
        pole([0,0,.15],[S(s)*.34,.3,.17],.02,.03,RED,6)
      })
    }
    put(lathe([[.3,0],[.26,.12],[.18,.3],[.18,.8],[.32,1],[.34,1.2],[0,1.2]],20),'#7a6a52',47,0,0,1.6);k.sp(.27,0,1.2,1.6,'#16323c',0,1,.6,1,16)
  });
  block(IX,12.2,.8,.7,y2,y2+1.3);
  for(const s of[-1,1])for(let i=s<0?3:0;i<4;i++)if(s<0||i<1||i>2)tilt(s>0?x1-.24:x0+.24,y2+.75,6.6+i*2,0,-s*PI/2,0,()=>dial(.19,i*2+s));
  tilt(x0+1.2,y2,12.4,0,.3,0,()=>{
    pole([0,0,0],[0,1,0],.09,.09,GUN,8);
    box(.8,.14,.75,0,1.05,0,'#6b4a30',{kd:47});
    box(.8,1,.12,0,1.55,-.36,'#6b4a30',{kd:47,rx:-.12});
    for(const s of[-1,1])box(.1,.3,.7,s*.42,1.25,0,'#6b4a30',{kd:47})
  });
  block(x0+1.2,12.4,.8,.8,y2,y2+2);
  // the chart table, with the way home on it
  deskT(x1-1.1,y2,8.8,1.7,3,0,'#7a6a52');tilt(x1-1.1,y2+1.03,8.8,-PI/2,0,PI/2,()=>chart(2.7,1.4,0));
  pole([x1-1.5,y2+1.08,9.6],[x1-.6,y2+1.08,9.1],.02,.02,BRASS,6);
  tilt(x1-1.4,y2+1.08,8.1,0,.7,0,()=>{for(const s of[-1,1])pole([0,.02,0],[s*.08,0,.26],.01,.005,BRASS,5);put(ball(.02,8),BRASS,55,0,.03,0)});
  mug(x1-.5,y2+1.02,10.1);
  pipe([[x1-.4,y2+1,7.5],[x1-.45,y2+1.5,7.55],[x1-.7,y2+1.62,7.8]],.018,BRASS,55,6);put(lathe([[0,.12],[.05,.11],[.13,0],[.12,0],[0,.08]],16),'#2f6b4c',47,x1-.74,y2+1.5,7.84);
  // radios against the back wall: a tall set, a desk to work them from, a key, headphones and a microphone
  rack(1.3,2.2,0,IX-.75,y2,2.55);
  tilt(IX+.6,y2,2.6,0,0,0,()=>{
    box(1.35,.07,.7,0,.98,.1,'#7a6a52',{kd:50});for(const s of[-1,1])box(.08,.95,.6,s*.6,.47,.1,GREY);
    [[-.32,1.02,.62],[.33,1.02,.6],[-.05,1.47,.8]].forEach(([X,Y,w],i)=>tilt(X,Y,-.06,0,0,0,()=>WARKIT.radio(w,.43,.42,i+1)));
    put(lathe([[0,0],[.07,0],[.07,.03],[.015,.05],[.015,.24],[.045,.27],[.045,.36],[0,.38]],14),PALE,55,.5,1.015,.32);
    tilt(-.36,1.03,.32,0,.4,0,()=>{box(.12,.03,.22,0,.015,0,DARK,{kd:47});pole([0,.05,-.07],[0,.06,.09],.01,.01,BRASS,5);put(disc(.03,.02,10),DARK,47,0,.07,.1)});
    pipe([[.02,1.05,.3],[.06,1.2,.36],[.16,1.24,.38],[.26,1.2,.36],[.28,1.05,.3]],.014,DARK,47,6);for(const X of[.02,.28])put(disc(.055,.04,14),DARK,47,X,1.05,.3,0,0,PI/2)
  });block(IX+.6,2.6,1.4,.8,y2,y2+1.9);chair(IX+.5,y2,3.7,PI-.3,DARK);
  sign('RADIO ROOM TWO: SOME LISTENING',1.9,IX,y2+2.62,2.24,0,'#dfe6df','#33596a');
  // brass pipes to shout down, one for every room that never answered
  ['ENGINES','GALLEY','CAT'].forEach((t,i)=>{
    const X=IX-2.45+i*.42;
    pipe([[X,y2,z1-.42],[X,y2+.9,z1-.42],[X,y2+1.05,z1-.52]],.035,BRASS,55,8);
    put(lathe([[.035,0],[.05,.05],[.1,.13],[.11,.14],[.09,.13],[.03,.01]],16),BRASS,55,X,y2+1.03,z1-.5,-.8);
    signs.push({t,w:.34,c:'#2a2a24',bg:'#c9a050',m:k.o.clone().multiply(k.m(X,y2+.62,z1-.47,0,PI))})
  });
  // a radar scope on its stand, still showing one very large something
  tilt(IX+1.75,y2,11.4,0,PI-.3,0,()=>{
    tilt(0,0,0,-PI/2,0,0,()=>W.shell([[0,.36,.34,-.34],[.95,.33,.31,-.31],[1.02,.42,.42,-.42],[1.18,.42,.42,-.42]],'#46525a',54,.35));
    for(let i=0;i<4;i++)put(disc(.03,.05,10),PALE,55,-.24+i*.16,1.1,.43,PI/2);
    put(disc(.29,.03,26),'#0f3a2c',56,0,1.195,0);
    put(ring(.3,.03,26),PALE,55,0,1.2,0,PI/2);
    for(const R of[.1,.19])put(ring(R,.004,22),'#4dffa0',47,0,1.215,0,PI/2,0,0,.7);
    k.add(new T.CircleGeometry(.27,20,.4,.7),'#4dffa0',1,k.m(0,1.216,0,-PI/2));
    k.sp(.035,-.1,1.215,.1,'#c8ffe0',1,1.4,.3,1,8)
  });
  block(IX+1.75,11.4,.75,.75,y2,y2+1.2);
  // flags rolled up in their pigeonholes, a rail to hold on to, a clock, glasses on the sill
  tilt(x0+.44,y2,9.6,0,PI/2,0,()=>{
    box(2.5,1.08,.06,0,.54,-.14,'#6b4a30',{kd:50});
    for(let i=0;i<=8;i++)box(.035,1.08,.36,-1.24+i*.31,.54,0,'#6b4a30',{kd:47});
    for(let j=0;j<=3;j++)box(2.5,.035,.36,0,.02+j*.35,0,'#6b4a30',{kd:47});
    for(let i=0;i<8;i++)for(let j=0;j<3;j++)if(hash(i,j+20)>.15)for(let e=0;e<(small?1:2);e++)put(disc(.065,.26,10),[RED,YELLOW,WHITE,'#34506b','#5d8a6a'][(i*3+j*2+e)%5],47,-1.16+i*.31+e*.14,.13+j*.35,.02,PI/2)
  });
  block(x0+.42,9.6,.42,2.5,y2,y2+1.1);
  pipe([[x0+.75,y2+1.02,z1-.34],[IX,y2+1.02,z1-.34],[x1-.75,y2+1.02,z1-.34]],.03,BRASS,55,8);
  for(let i=0;i<5;i++)pole([mix(x0+.8,x1-.8,i/4),y2+1.02,z1-.34],[mix(x0+.8,x1-.8,i/4),y2+1.02,z1-.15],.018,.018,BRASS,5);
  tilt(x0+.45,y2+1.12,10.4,0,1.1,0,()=>{
    for(const s of[-1,1]){put(lathe([[.03,0],[.035,.08],[.05,.12],[.06,.24],[0,.24]],14),DARK,47,s*.07,.06,-.1,PI/2);put(disc(.05,.01,14),'#8fb4be',56,s*.07,.06,.142,PI/2)}
    box(.08,.04,.08,0,.07,0,DARK,{kd:47})
  });
  tilt(IX,y2+2.72,z1-.3,0,PI,0,()=>{
    put(disc(.17,.08,24),BRASS,55,0,0,0,PI/2);
    put(disc(.145,.1,24),WHITE,47,0,0,0,PI/2);
    box(.012,.1,.01,.02,.04,.055,DARK,{kd:47,rz:-.5});
    box(.01,.12,.01,-.05,-.02,.058,DARK,{kd:47,rz:1.9})
  });
  lamp(IX,P.isle[2]-.2,10.4,WARM,1.5,8,2.6)
}

function cabin(){ // the captain's: a real bed, a table for two, and a cat who outranked everybody
  const {x0,x1,z0}=ISL,y=P.isle[0],OAK='#6b4a30';
  // panelling, waist high, and a rug
  for(const s of[-1,1])for(let z=z0+.8;z<1.7;z+=1.2){if(s>0&&z>-7.3&&z<-3.8)continue;const X=s>0?x1-.27:x0+.27;box(.08,1.05,1.1,X,y+.55,z,OAK,{kd:47});box(.14,.07,1.2,X,y+1.1,z,'#8a6440',{kd:47})}
  box(3,.02,4.6,IX,y+.02,-3.4,'#7f3b36',{kd:47});box(2.7,.022,4.3,IX,y+.024,-3.4,'#c9b98c',{kd:47});box(2.5,.024,4.1,IX,y+.028,-3.4,'#7f3b36',{kd:47});
  // the bed, in its wooden box, with drawers under it
  tilt(x0+1.15,y,-7.6,0,0,0,()=>{
    box(1.5,.6,2.3,0,.3,0,OAK,{kd:47});for(const z of[-.6,.6]){box(.04,.36,1,.76,.3,z,'#8a6440',{kd:47});put(ball(.04,8),BRASS,55,.8,.3,z)}
    W.bedding(1.36,2.12,.59,'#34506b',{h:.27});box(1.5,1.3,.1,0,.65,-1.15,OAK,{kd:47})
  });block(x0+1.15,-7.6,1.6,2.4,y,y+.95);
  // his desk under the small windows, and a shelf of books with a bar so they stay put
  deskT(x0+.95,y,-1.9,1.2,2.3,0,OAK);papers(x0+.9,y+1.02,-1.7,5);mug(x0+.8,y+1.02,-2.6);chair(x0+2,y,-1.9,-PI/2,'#6b4632');
  tilt(x0+.7,y+1.02,-1.1,0,.8,0,()=>{put(lathe([[0,0],[.13,0],[.13,.03],[.02,.05],[.02,.4],[0,.4]],14),BRASS,55);put(lathe([[.2,.32],[.1,.48],[0,.5]],16),'#2f6b4c',56)});
  tilt(x1-.42,y,.87,0,-PI/2,0,()=>{
    box(2,2.4,.06,0,1.2,-.2,OAK,{kd:47});for(const X of[-1,1])box(.07,2.4,.42,X,1.2,0,OAK,{kd:47});
    for(let j=0;j<5;j++){
      box(2,.05,.42,0,.06+j*.56,0,OAK,{kd:47});
      if(j>3)continue;
      pole([-1,.2+j*.56,.2],[1,.2+j*.56,.2],.012,.012,BRASS,5);
      let X=-.9;
      for(let i=0;X<.86;i++){
        const w=.05+hash(i,j)*.06,q=hash(j+7,i);
        if(q>.12)box(w,.26+q*.14,.26,X+w/2,.09+j*.56+.13+q*.07,0,['#7a3a34','#34506b','#5d6349','#b08a45','#4a3a50'][Math.floor(q*37)%5],{kd:47,rz:q>.9?.2:0});
        X+=w+.008
      }
    }
  });block(x1-.42,.87,.5,2.1,y,y+2.4);
  // supper for two: one of them had fish
  tilt(IX+.5,y,-3.4,0,0,0,()=>{
    put(disc(.72,.06,26),OAK,47,0,.98,0);pole([0,0,0],[0,.96,0],.09,.07,OAK,10,47);put(disc(.36,.06,18),OAK,47,0,.04,0);
    for(const s of[-1,1]){put(lathe([[0,0],[.13,0],[.22,.04],[.21,.05],[.12,.02],[0,.02]],20),WHITE,47,0,1.01,s*.4);for(const e of[-1,1])box(.02,.012,.22,e*.28,1.02,s*.4,PALE,{kd:55})}
    put(ball(.1,12).scale(.45,.3,1.1),'#8fa9b5',47,0,1.05,.4,0,1);
    for(const a of[0,2.1,4.2]){pole([S(a)*.09,1.01,C(a)*.09],[S(a)*.09,1.24,C(a)*.09],.02,.02,WHITE,6,47)}put(disc(.15,.03,14),BRASS,55,0,1.015,0)
  });block(IX+.5,-3.4,1.1,1.1,y,y+1.05);
  chair(IX+.5,y,-4.7,0,'#6b4632');
  tilt(IX+.5,y,-2.1,0,PI,0,()=>{chair(0,0,0,0,'#6b4632');box(.5,.22,.46,0,.78,.02,'#7f3b36',{kd:47})}); // hers has a cushion, to reach
  // and her portrait, in the best frame on board
  tilt(IX,y+2.25,z0+.24,0,0,0,()=>{
    box(1.5,1.7,.08,0,0,0,BRASS,{kd:55});box(1.26,1.46,.1,0,0,0,'#2c4a46',{kd:47});
    put(new T.SphereGeometry(.34,20,14).scale(1,.9,.12),'#8a6a48',47,0,.12,.06);
    {
      const u=new T.Shape;
      u.moveTo(-.53,-.71);
      u.bezierCurveTo(-.53,-.36,-.38,-.24,-.2,-.2);
      u.lineTo(.2,-.2);
      u.bezierCurveTo(.38,-.24,.53,-.36,.53,-.71);
      u.closePath();
      put(new T.ExtrudeGeometry(u,{depth:.02,bevelEnabled:false}),'#34506b',47,0,0,.05)
    }
    for(const s of[-1,1])box(.2,.05,.03,s*.35,-.32,.07,YELLOW,{kd:47,rz:-s*.45});for(let i=0;i<3;i++)put(disc(.026,.02,10),YELLOW,47,0,-.36-i*.13,.075,PI/2);
    for(const s of[-1,1]){
      put(new T.ConeGeometry(.12,.24,4).scale(1,1,.3),'#8a6a48',47,s*.2,.43,.06,0,0,-s*.25);
      put(disc(.055,.03,14),YELLOW,47,s*.12,.15,.1,PI/2);
      box(.018,.08,.03,s*.12,.15,.105,DARK,{kd:47});
      for(let i=-1;i<2;i++)box(.26,.008,.01,s*.27,.02+i*.03,.1,WHITE,{kd:47,rz:s*i*.16})
    }
    put(ball(.03,8),'#e8b7b0',47,0,.06,.1);
    // a captain's cap, slightly too big
    put(disc(.3,.1,20).scale(1,1,.25),WHITE,47,0,.44,.07);box(.5,.06,.05,0,.38,.1,DARK,{kd:47});put(disc(.05,.02,10),BRASS,55,0,.45,.15,PI/2)
  });
  box(1.3,.12,.1,IX,y+1.13,z0+.25,BRASS,{kd:55});sign('ADMIRAL BISCUIT',1.5,IX,y+1.13,z0+.31,0,'#3a2c18','#c9a050');
  // her basket, and a washstand
  put(lathe([[0,.04],[.42,.04],[.5,.26],[.46,.28],[.36,.1],[0,.1]],20),'#a07c4c',47,IX+1.2,y,-8);put(ball(.34,14).scale(1,.25,1),'#b05a5a',47,IX+1.2,y+.14,-8);
  tilt(x1-.53,y,-8.1,0,-PI/2,0,()=>{
    box(.9,.85,.6,0,.43,0,OAK,{kd:47});
    put(lathe([[0,.02],[.2,.03],[.27,.16],[.3,.18],[.3,.13],[.2,0],[0,0]],20),WHITE,47,0,.86,0);
    box(.6,.8,.04,0,1.7,-.3,'#9fc0c8',{kd:56});
    for(const X of[-.33,.33])box(.05,.9,.07,X,1.7,-.3,BRASS,{kd:55})
  });
  block(x1-.53,-8.1,.7,1,y,y+1);
  lamp(IX,P.isle[1]-.3,-3.4,WARM,1.7,9,2.6)
}

/* ---------- below: engines, boilers, bombs and stores ---------- */
// a hand wheel on a pipe that comes up out of the floor at y0
function valve(x,y,z,ry,c=RED,r=.26,y0=P.low){
  const a=x-S(ry)*.3,b=z-C(ry)*.3;
  pole([a,y0,b],[a,y+.16,b],.075,.075,GUN,9);put(disc(.17,.06,14),GUN,55,a,y0+.06,b);put(disc(.11,.14,12),GUN,55,a,y,b);block(a,b,.3,.3,y0,y+.2);
  tilt(x,y,z,0,ry,0,()=>{pole([0,0,-.3],[0,0,0],.03,.03,GUN,6);put(ring(r,.03,18),c,55);for(let i=0;i<3;i++)tilt(0,0,0,0,0,i*PI/3,()=>pole([0,-r,0],[0,r,0],.018,.018,c,5))})}
function engines(){
  const y=P.low,H=P.hang-.6;
  across(-40,y,P.crew-.15);
  for(const s of[-1,1]){
    // a turbine: a long round casing in steps, with a bolted flange along its middle
    tilt(s*5,y,-28,0,0,0,()=>{
      tilt(0,2.1,0,PI/2,0,0,()=>put(lathe([[0,-6],[.5,-6],[.6,-5.4],[1.1,-5.2],[1.2,-3.4],[1.65,-3],[1.75,-.4],[1.25,0],[1.2,.6],[1.9,1.1],[2,4],[1.5,4.6],[.6,4.8],[.5,6.2],[0,6.2]],small?16:30),'#7f9391',54));
      box(4.3,.16,3.2,0,2.1,2.5,'#7f9391');box(3.6,.14,2.8,0,2.1,-1.8,'#7f9391');
      if(!small)for(const e of[-1,1])for(let i=0;i<9;i++)put(disc(.07,.26,6),PALE,55,e*2.05,2.1,1.1+i*.34);
      for(const z of[-3.4,-.2,3.6]){box(3,1.2,.5,0,.6,z,GUN)}
      box(3.6,3.3,2.6,0,1.65,8.2,'#6f8482');put(disc(1.5,2.4,28),'#7f9391',54,0,2.8,8.2,PI/2);put(ring(1.5,.1,28),GUN,54,0,2.8,9.45);
      pipe([[s*.4,3.9,2.6],[s*.6,5.4,2.4],[s*2.4,6.2,1],[s*3.4,6.4,-3],[s*3.4,6.4,-7],[s*3.4,6.4,-12.05]],.42,PALE,54,12);
      put(ring(.47,.07,20),GUN,55,s*3.4,6.4,-11.86);
      put(ring(.44,.06,20),GUN,55,s*.4,3.98,2.6,PI/2);
      pipe([[-s*.5,3.6,-1.6],[-s*.7,4.8,-1.8],[-s*.7,5.6,-3.5],[-s*.7,5.6,-7],[-s*.7,5.6,-12.05]],.28,RUST,55,10);
      put(ring(.33,.06,18),GUN,55,-s*.7,5.6,-11.86);
      put(ring(.31,.05,18),GUN,55,-s*.5,3.72,-1.6,PI/2);
      // the gear box: the turbine's shaft goes in at the top, the one to the screw comes out below and leaves through the wall
      pole([0,2.1,-6],[0,2.1,-7.6],.3,.3,PALE,12);put(ring(.34,.08,18),GUN,55,0,2.1,-7.55);
      W.shell([[-9.9,1.15,2.75,0],[-7.6,1.25,2.95,0]],'#7f9391',54,.2,16);box(2.7,.2,2.6,0,.1,-8.75,GUN);box(2.56,.1,2.44,0,1.5,-8.75,GUN);
      if(!small)for(const e of[-1,1])for(let i=0;i<6;i++)put(disc(.05,.18,6),PALE,55,e*1.22,1.5,-9.75+i*.4);
      for(const q of[.55,-.55])tilt(q,2.45,-7.58,0,0,0,()=>dial(.16,q*3+s));
      put(ring(.42,.09,20),GUN,55,-s*.8,.6,-9.95);put(ring(.42,.09,20),GUN,55,-s*.8,.6,-11.84);
    });
    slab(s*5-2.1,s*5+2.1,y,y+4.1,-32,-22.4);slab(s*5-1.8,s*5+1.8,y,y+4.3,-21.4,-18.4);slab(s*5-1.35,s*5+1.35,y,y+3,-38,-35.5);
    for(let i=0;i<4;i++)valve(s*2.4,y+1.3+(i%2)*.8,-31+i*3.6,s>0?-PI/2:PI/2,[RED,YELLOW,RED,BRASS][i],.3);
    // the switchboard along the side
    for(let i=0;i<3;i++)rack(2,2.6,s*-PI/2,s*(half(-36,3)-1.1),y,-38+i*2.2)
  }
  // the desk where it was all watched
  tilt(0,y,-15.6,0,PI,0,()=>{
    box(3.4,1.1,.8,0,.55,0,GREY);
    tilt(0,1.7,-.1,-.25,0,0,()=>{box(3.4,1.3,.14,0,0,0,GUN);for(let i=0;i<10;i++)tilt(-1.3+i%5*.65,.3-Math.floor(i/5)*.6,.08,0,0,0,()=>dial(.24,i*1.7))})
  });
  block(0,-15.6,3.4,.9,y,y+2.3);
  chair(0,y,-17.2,0);mug(1.2,y+1.12,-15.7,'#7fa3a8');
  // a catwalk over it all, from door to door
  walk(-40,-12);
  lamp(0,H,-35,WARM,2,14,3);lamp(-3.7,H,-26,WARM,2,14,3);lamp(3.7,H,-26,WARM,1.4,10,2);lamp(0,H,-17,WARM,2,14,3);
  alarm(-3,P.crew+2.4,-12.12,0,-1,1.6,8,1.1)
}
function walk(z0,z1){
  const y=P.crew,L=z1-z0,c=(z0+z1)/2;
  box(2.4,.1,L,0,y-.05,c,GUN);slab(-1.2,1.2,y-.45,y+.05,z0,z1);
  for(const s of[-1,1])rail([[s*1.15,y,z0],[s*1.15,y,z1]],1,PALE,2.4);
  for(let z=z0+2;z<z1;z+=4)if(z<-30||z>-22)for(const s of[-1,1])pole([s*1.1,y-.1,z],[s*1.1,P.hang-.3,z],.04,.04,GUN,5)
}
function boilers(){
  const y=P.low;
  across(-12,y,P.crew,[0],{dir:-1});across(-12,P.crew,P.hang-.2,[0]);
  across(10,y,P.crew,[0],{f:(x,Y)=>bite(x,10)-.25});
  walk(-12,10);
  for(const s of[-1,1])for(const z of s>0?[-7]:[-7,3]){
    // a boiler: a great box with a round drum on top, burners in its face, one of them still warm
    tilt(s*6,y,z,0,-s*PI/2,0,()=>{
      box(6,4,3.4,0,2.05,-.6,'#6d5a50',{kd:55});
      tilt(0,4.6,-.6,0,0,PI/2,()=>put(lathe([[0,-3.2],[.7,-3],[.95,-2.6],[.95,2.6],[.7,3],[0,3.2]],small?14:24),'#7d8b89',54));
      for(const X of[-2.6,-.9,.9,2.6])box(.18,4.2,.2,X,2.1,1.16,GUN);
      for(let i=0;i<6;i++){const X=-1.75+i%3*1.75,Y=1.1+Math.floor(i/3)*1.5,hot=i==1&&z<0;
        put(lathe([[0,.18],[.2,.16],[.42,.08],[.5,0],[.5,-.1]],20),GUN,54,X,Y,1.15,PI/2);put(ring(.5,.05,20),PALE,55,X,Y,1.18);
        if(hot)k.sp(.2,X,Y,1.28,'#ff8a3a',1,1,1,.4,12);else put(disc(.14,.1,12),BRASS,55,X,Y,1.33,PI/2);
        pipe([[X+.3,Y+.1,1.3],[X+.6,Y+.5,1.4],[X+.6,Y+1.1,1.25]],.04,BRASS,55,5)}
      for(let i=0;i<3;i++)tilt(-1.5+i*1.5,3.85,1.14,0,0,0,()=>dial(.24,i*2+z));
      pipe([[1.4,5.4,-.6],[1.4,6.6,-.62],[1.4,7.6,-.66],[1.4,8.7,-.7]],.4,PALE,54,12);put(ring(.45,.07,20),GUN,55,1.4,5.62,-.6,PI/2);put(ring(.47,.08,20),GUN,55,1.4,8.34,-.69,PI/2)
    });
    slab(s>0?4.1:-8.6,s>0?8.6:-4.1,y,y+5.6,z-3.1,z+3.1);
    if(z<0)lamps.push({x:s*4.5,y:y+1.1,z,c:'#ff8a3a',s:2.6,reach:8,k:1.6})
  }
  for(let i=0;i<5;i++)valve(-3.5,y+1.4,-10+i*2.4,PI/2,[RED,BRASS][i%2],.28);
  lamp(-1,P.hang-.6,-5,COLD,1.9,13,3);
  // torn plates and pipes round the hole
  for(let i=0;i<(small?8:18);i++){const z=-2+hash(i,1)*18;let q=6+hash(i,2)*4;while(q>0&&bite(q,z)>-.35)q-=.3;
    if(q<=0||q>5&&q<6&&z<2)continue;
    // they hang down two decks only where the lower deck is gone too. Over a whole floor, or by a wall, they are snapped off short
    const x2=q+1.6*hash(i,6),z2=z+1.2*(hash(i,7)-.5),free=[[q+.5,z+.4],[q+.55,z+.3],[x2,z2]].every(p=>bite(...p)>.4)&&Math.max(z+.5,z2)<9.4;
    pipe(free?[[q,P.hang-.25,z],[q+.6,P.crew+1-hash(i,4)*2,z+.5],[x2,P.crew-1.4-hash(i,5)*2,z2]]:[[q,P.hang-.25,z],[q+.12,P.hang-.8,z+.05],[q+.4,P.hang-1.2-hash(i,4)*.7,z+.15]],.05+hash(i,8)*.09,[RUST,PALE,GUN][i%3],55,6)}
  for(let i=0;i<(small?6:14);i++)box(.8+hash(i,11)*1.6,.06,.6+hash(i,12)*1.4,5+hash(i,13)*4.4,y+.06+Math.abs(hash(i,16)-.5)*.25+Math.abs(hash(i,17)-.5)*.35,-3+hash(i,15)*11.6,i%2?RUST:SEA,{rx:(hash(i,16)-.5)*.4,rz:(hash(i,17)-.5)*.4,ry:i})
}
function magazine(){ // bombs in rows, each in its cradle
  const y=P.low,H=P.crew-.35;
  across(24,y,H+.2,[0]);
  for(const s of[-1,1])for(const x of[2.4,4.6])for(let j=0;j<2;j++){
    if(s>0&&x>4)continue;
    const X=s*x,Y=y+.45+j*1.25;
    for(const z of[13.4,16.8,20.2]){
      if(s>0&&z<14)continue;
      box(1.7,.08,2.9,X,Y-.3,z,GUN);
      for(const e of[-1,1])pole([X+e*.8,y,z+1.3],[X+e*.8,H,z+1.3],.05,.05,GUN,5);
      for(const e of[-.4,.4])if(hash(X+e,z+j)>.12)tilt(X+e,Y,z,0,0,0,()=>W.bomb(2.3,.29,j?OLIVE:'#59656a'))
    }
    slab(X-.85,X+.85,y,y+2.6,s>0?15.2:11.8,21.8)
  }
  lamp(0,H,17,ALARM,1.6,9,2.4);
  // the big one: never armed, never loaded, and emptied long ago.
  tilt(3.6,y,12.6,0,.12,0,()=>{
    for(const z of[-.8,.75]){box(1.7,.16,.3,0,.1,z,GUN);for(const s of[-1,1])box(.16,.62,.3,s*.66,.4,z,GUN,{rz:-s*.45})}
    tilt(0,1.12,0,0,0,0,()=>{
      put(lathe([[0,1.72],[.3,1.68],[.58,1.5],[.76,1.15],[.82,.6],[.82,-.2],[.72,-.8],[.5,-1.3],[.36,-1.6],[0,-1.6]],34),'#c79a35',54,0,0,0,PI/2);
      for(const z of[1.05,.2,-.75])put(ring(z>1?.79:z>0?.83:.745,.035,34),'#8f7230',55,0,0,z);
      if(!small)for(let i=0;i<16;i++){const a=i/16*TAU;put(ball(.035,6),PALE,55,S(a)*.845,C(a)*.845,.2)}
      // a boxed tail
      for(let i=0;i<4;i++)tilt(0,0,-1.75,0,0,i*PI/2,()=>{box(1.24,.04,.8,0,.62,0,'#8f7230');box(.04,.62,.7,0,.31,0,'#8f7230',{rz:0})});
      // a round cover on each side, bolted shut
      for(const s of[-1,1])tilt(s*.8,.1,.35,0,s*PI/2,0,()=>{
        put(disc(.3,.06,24),'#8f7230',55,0,0,0,PI/2);
        put(ring(.3,.025,24),GUN,55,0,0,.03);
        if(!small)for(let i=0;i<8;i++)put(ball(.026,6),PALE,55,S(i/8*TAU)*.23,C(i/8*TAU)*.23,.035)
      });
      // somebody gave it a face
      for(const s of[-1,1])tilt(s*.27,.25,1.56,-.35,s*.4,0,()=>{put(disc(.1,.03,16),WHITE,47,0,0,.03,PI/2);put(disc(.045,.04,12),DARK,47,0,-.02,.035,PI/2)});
      pipe(Array.from({length:9},(_,i)=>{const a=-1+i*.25;return[S(a)*.34,-.04-C(a)*.2,1.68-Math.abs(a)*.1]}),.018,DARK,47,5)
    });
    // a rope on brass posts, as in a museum
    const q=[[-1.3,1.6],[-1.3,-1.1]];
    for(const[x,z]of[...q,[-.2,2.15]])put(lathe([[0,0],[.2,0],[.2,.03],[.03,.07],[.03,.9],[.06,.95],[0,1]],14),BRASS,55,x,0,z);
    wire([-1.3,.9,1.6],[-1.3,.9,-1.1],.03,.22,RED);wire([-1.3,.9,1.6],[-.2,.9,2.15],.03,.14,RED)
  });
  block(3.6,12.6,1.75,4,y,y+2);
}
function crate(x,y,z,q,ry=0,c='#7d6a4c'){
  tilt(x,y,z,0,ry,0,()=>{box(q*1.3,q,q,0,q/2,0,c,{kd:50});for(const a of[-1,1]){box(q*1.34,.1,q*1.04,0,q*(.5+a*.42),0,'#5f5038',{kd:50});box(.1,q*.98,q*1.04,a*q*.6,q/2,0,'#5f5038',{kd:50})}});
  block(x,z,q*1.3,q,y,y+q,ry)
}
// a barrel with its hoops, and a sack tied at the neck. full: how tall it still stands
function cask(x,y,z,h=1,c='#7a5a3a'){
  const R=h*.34,f=t=>R*(1+.2*S(t*PI));
  put(lathe([[0,.02],[f(0),0],...[.15,.35,.5,.65,.85].map(t=>[f(t),t*h]),[f(1),h],[f(1)-.04*h,h],[f(1)-.05*h,h*.95],[0,h*.95]],18),c,50,x,y,z,0,x*3+z);
  for(const t of[.06,.28,.72,.94])put(new T.CylinderGeometry(f(t+.03)+.008,f(t-.03)+.008,h*.07,small?9:18,1,true),GUN,55,x,y+t*h,z)
}
function sack(x,y,z,q=1,c='#a18a5e',lie=0){
  const n=small?9:16,u=hash(x*3,z*5)*9,L=[[.01,.002],[.0,.1],[.0,.27],[.05,.34],[.2,.37],[.4,.35],[.55,.26],[.63,.13],[.67,.075],[.71,.12],[.79,.17],[.76,.05],[.74,.002]];
  tilt(x,y+(lie?.3*q:0),z,lie?PI/2-.12:0,u,0,()=>loft(L.map(([h,r],j)=>Array.from({length:n},(_,i)=>{
    const a=i/n*TAU,w=j<7?1+.07*C(a*3+u+h*3)+.05*C(a*5-u):1+.16*C(a*6);
    return[S(a)*r*w*q*1.05,(h+(j>2&&j<7?.03*C(a*2+u):0))*q,C(a)*r*w*q*.85]
  })),c,47))
}
function stores(){ // potatoes, barrels, tins, and the cold room
  const y=P.low,H=P.crew-.35;
  across(44,y,H+.2);across(34,y,H+.2,[0]);
  ladder(.5,25.8,y,P.crew,1,1.3,.7); // to one side, so there is room to pass
  for(const s of[-1,1]){
    const w=half(29,y+1)-.8;
    for(let i=0;i<4;i++){const z=25.4+i*2.2;tilt(s*(w-.3),y,z,0,-s*PI/2,0,()=>{for(let j=0;j<4;j++){
      const Y=.325+j*.95;box(2,.05,.6,0,.3+j*.95,0,GREY);
      for(let X=-.92,t=0;X<.7;t++){
        const q=hash(t*3+i*9,j*5+s+3),K=q<.08?0:q<.3?1:q<.5?2:q<.72?3:4;
        if(K==0)X+=.4;
        else if(K==1){sack(X+.27,Y,0,.72,['#a18a5e','#b5a67e','#8d8a70'][Math.floor(q*91)%3]);X+=.56}
        else if(K==2){cask(X+.24,Y,0,.6);X+=.52}
        else if(K==3){box(.46,.36,.44,X+.25,Y+.18,0,'#7d6a4c',{kd:50,ry:(q-.6)*.5});box(.4,.2,.36,X+.26,Y+.46,.02,'#8a7a5c',{kd:50,ry:(q-.6)*2});X+=.55}
        else{
          for(let a=0;a<2;a++)for(let b=0;b<(small?1:2);b++)for(let e=0;e<2;e++)if(hash(a+X*9,b+e*3+j)>.15)put(disc(.095,.24,small?7:12),[RED,PALE,OLIVE,BRASS,'#5f7f86'][Math.floor(q*47)%5],54,X+.12+a*.21,Y+.12+e*.25,-.12+b*.23);
          X+=.46
        }
      }
    }for(const e of[-1,1])box(.06,3.6,.6,e,1.8,0,GUN)})}
    slab(s>0?w-.7:-w-.1,s>0?w+.1:-w+.7,y,y+3.6,24.4,33)
  }
  for(const[x,z,q,a,h]of[[-2.6,26.4,1.1,.2,0],[-2.7,27.8,.95,-.1,0],[-2.6,26.9,.8,.5,1.1],[2.7,31,1.1,.1,0],[2.6,26,.9,.7,0]])crate(x,y+h,z,q,a);
  // potatoes, and more barrels than one cook can roll
  for(const[x,z,h,q,l]of[[2.5,28,0,1.05,0],[3.1,28.5,0,1.1,0],[2.45,28.9,0,1,0],[3.15,29.3,0,1.05,0],[2.8,28.6,.72,.95,0],[1.9,29.4,0,1,1]])sack(x,y+h,z,q,'#a18a5e',l);
  block(2.8,28.7,1.3,1.8,y,y+.9);
  for(let i=0;i<(small?4:11);i++)put(ball(.075,8).scale(1.2,.85,1),'#a87c48',47,1.75+hash(i,3)*.6,y+.06,30.1+hash(i,8)*.55,0,i,0);
  for(const[x,z]of[[-2.7,29.7],[-2.75,30.65],[-3.4,30.2],[-2.8,31.7]]){cask(x,y,z,1.05);block(x,z,.8,.8,y,y+1.05)}cask(-2.95,y+1.05,30.2,.9);
  tilt(-1.6,y+.4,32.6,0,.5,PI/2,()=>cask(0,-.5,0,1));block(-1.6,32.6,1,.9,y,y+.8);
  sign('POTATOES',1.05,2.65,y+.55,30.36,PI+.1,'#e8e4d8','#6b5238');
  // the cold room: hooks, blocks of ice that never quite melted, and tubs
  for(let i=0;i<7;i++){const x=-2.4+i*.8;pole([x,H+.3,38],[x,H-.7,38],.02,.02,PALE,5);put(ring(.12,.02,10,4.4),PALE,55,x,H-.8,38)}
  // the ice is long gone: milk cans, and cases of tins, still on their slats (Tyler, Jan 2 2027)
  for(const[x,z]of[[-3.1,36.7],[2.8,41.6]])for(let i=0;i<7;i++)box(1.9,.06,.26,x,y+.07,z-1.2+i*.4,'#7a6a52',{kd:50});
  for(const[x,z,a]of[[-3.55,35.95,0],[-2.95,36.15,1],[-3.5,36.65,2],[-2.85,36.85,3]])milkCan(x,y+.1,z,a);
  for(const[x,z,q,a,h]of[[-3.25,37.5,.72,.12,0],[3.2,41,.8,.1,0],[2.35,41.15,.7,-.2,0],[3.15,42.1,.78,-.08,0],[3.1,41.45,.66,.35,.8],[2.4,42.3,.6,.5,0]])crate(x,y+.1+h,z,q,a,'#8a7350');
  for(let i=0;i<8;i++)tub(2.3+(i%4)*.62,y+Math.floor(i/4)*.62,36.2,['#f0d9c8','#e8b7b0','#cfa983','#dfe6d0'][i%4]);
  lamp(0,H,29,COLD,1.6,10,2.4);lamp(0,H,39.4,'#a8dcff',1.8,10,3);
  sign('COLD ROOM',2,0,y+3.35,33.7,PI,'#dfe6df','#33596a')
}
// a tall can with a lid and two handles
function milkCan(x,y,z,a=0){
  tilt(x,y,z,0,a*1.3,0,()=>{
    put(lathe([[0,0],[.23,0],[.25,.02],[.25,.06],[.235,.08],[.235,.5],[.225,.56],[.13,.7],[.125,.76],[.16,.79],[.16,.82],[0,.84]],22),'#a9b4b4',54);
    put(ring(.238,.012,22),PALE,55,0,.3,0,PI/2);put(lathe([[0,.84],[.05,.84],[.05,.87],[.07,.89],[0,.9]],12),PALE,55);
    for(const s of[-1,1])pipe([[s*.19,.6,0],[s*.28,.63,0],[s*.29,.54,0],[s*.235,.47,0]],.014,PALE,55,6)
  });
  block(x,z,.48,.48,y,y+.85)
}
const tub=(x,y,z,c)=>{put(lathe([[0,0],[.24,0],[.27,.5],[.29,.52],[.29,.58],[0,.6]],14),c,54,x,y,z)};

/* ---------- the crew's deck ---------- */
function sickbay(){
  const y=P.crew,H=P.hang-.4;
  across(10,y,H+.2,[0],{f:(x,Y)=>bite(x,10)-.1});across(22,y,H+.2,[0]);
  along(-1.4,10,22,y,H+.1,[16]);along(1.4,14,22,y,H+.1,[18.5]);
  // starboard: the barber, who was also the dentist
  const barber=(x,z,ry)=>{tilt(x,y,z,0,ry,0,()=>{
    put(lathe([[.5,0],[.48,.08],[.16,.16],[.14,.6],[0,.6]],22),PALE,55);W.shell([[-.42,.4,.8,.62],[.42,.4,.78,.62]],RED,47,.4);
    tilt(0,1.25,-.44,PI/2-.25,0,0,()=>W.shell([[-.5,.36,.09,-.09],[0,.38,.1,-.08],[.5,.34,.09,-.09]],RED,47,.4));
    tilt(0,1.92,-.63,PI/2-.25,0,0,()=>W.shell([[-.14,.2,.08,-.08],[.14,.2,.08,-.08]],RED,47,.5));
    for(const s of[-1,1]){pipe([[s*.44,.72,-.3],[s*.46,1,-.3],[s*.46,1.02,.3],[s*.44,.72,.34]],.03,PALE,55,6);tilt(s*.46,1.05,0,0,0,0,()=>W.shell([[-.3,.06,.04,-.03],[.3,.06,.04,-.03]],WHITE,47,.5))}
    pole([0,.6,.4],[0,.24,.78],.04,.04,PALE,6);box(.5,.05,.3,0,.24,.82,PALE,{kd:55})
  });block(x,z,1,1.2,y,y+1.9,ry)};
  barber(-7.4,13.6,-PI/2-.5);barber(-7.4,16.6,-PI/2+.15);
  // a long counter along the hull, two round-topped mirrors, bottles, combs and a basin
  box(.6,.9,6.4,-9.9,y+.45,15.1,'#7a5a3a',{kd:50});box(.72,.07,6.6,-9.86,y+.93,15.1,WHITE,{kd:47});slab(-10.3,-9.5,y,y+1,11.8,18.4);
  for(let i=0;i<6;i++){
    box(.02,.3,.84,-9.59,y+.66,12.4+i*1.06,'#8a6844',{kd:47});
    box(.02,.36,.84,-9.59,y+.27,12.4+i*1.06,'#8a6844',{kd:47});
    for(const h of[.66,.27])put(ball(.032,8),BRASS,55,-9.56,y+h,12.4+i*1.06)
  }
  for(const z of[13.6,16.6])tilt(-10.18,y+1.95,z,0,PI/2,0,()=>{
    const q=(e)=>{const s=new T.Shape;s.moveTo(-.62-e,-.85-e);s.lineTo(.62+e,-.85-e);s.lineTo(.62+e,.3);s.absarc(0,.3,.62+e,0,PI,false);return s};
    put(new T.ExtrudeGeometry(q(.08),{depth:.07,bevelEnabled:false}),BRASS,55,0,0,-.05);put(new T.ShapeGeometry(q(0)),'#a9c6cc',56,0,0,.03);
    for(const s of[-1,1]){pole([s*.86,.1,0],[s*.86,.1,.12],.025,.025,BRASS,6);put(ball(.09,12),'#f3e6c4',47,s*.86,.2,.14,0,0,0,.35)}
  });
  for(let i=0;i<(small?5:13);i++){
    const z=12.3+i*.45,q=hash(i,77);
    put(lathe([[0,0],[.05,0],[.055,.03],[.055,.15+q*.08],[.02,.2+q*.08],[.02,.26+q*.08],[0,.26+q*.08]],10),['#6f9aa0','#b05a5a','#c9a050','#7a8f5a','#8a6fa0'][i%5],56,-10+q*.12,y+.965,z)
  }
  for(const z of[14.3,17.3]){
    put(lathe([[0,0],[.07,0],[.07,.16],[.06,.16],[.06,.02],[0,.02]],14),'#9fc0c8',56,-9.68,y+.965,z);
    for(let i=0;i<3;i++)pole([-9.68,y+1,z],[-9.68+.05*S(i*2),y+1.24,z+.05*C(i*2)],.008,.012,DARK,4,47);
    box(.05,.02,.2,-9.66,y+.98,z-.35,BRASS,{kd:55,ry:.5})
  }
  put(lathe([[0,.02],[.2,.03],[.27,.16],[.31,.18],[.3,.13],[.2,0],[0,0]],22),WHITE,47,-9.86,y+.96,15.1);
  pipe([[-10.1,y+.96,15.1],[-10.1,y+1.3,15.1],[-9.98,y+1.34,15.1],[-9.93,y+1.24,15.1]],.02,BRASS,55,6);
  // a bench to wait on, old papers, a row of caps nobody came back for, and the menu
  box(3.4,.08,.55,-6.1,y+.55,10.62,'#7a5a3a',{kd:50});
  box(3.4,.5,.06,-6.1,y+.95,10.4,'#7a5a3a',{kd:50});
  for(const x of[-7.6,-6.1,-4.6])box(.07,1.1,.06,x,y+.56,10.34,GUN);
  for(const x of[-7.6,-6.1,-4.6])box(.07,.52,.5,x,y+.27,10.62,GUN);
  block(-6.1,10.62,3.4,.6,y,y+.62);
  papers(-5.2,y+.6,10.65,4);
  box(3,.12,.16,-6.1,y+2.3,10.275,'#6b4a30',{kd:47});
  for(let i=0;i<5;i++){
    const x=-7.4+i*.65;
    pole([x,y+2.3,10.33],[x,y+2.36,10.52],.02,.02,BRASS,5);
    if(i==3)continue;
    tilt(x,y+2.3,10.55,PI/2-.35,0,0,()=>{put(lathe([[0,.1],[.16,.09],[.17,.03],[.13,0],[0,0]],16),i%2?WHITE:'#34506b',47);box(.2,.02,.1,0,.0,-.15,DARK,{kd:47})})
  }
  // a cabinet of towels, a broom, and a lamp on an arm for the days he was the dentist
  tilt(-5,y,21.5,0,PI,0,()=>{
    box(1.8,2.1,.5,0,1.05,0,'#7a5a3a',{kd:50});
    for(let j=0;j<4;j++){box(1.64,.4,.04,0,.36+j*.48,.24,DARK,{kd:47});for(let i=0;i<5;i++)if(hash(i,j+4)>.2)put(disc(.13,.34,14),[WHITE,'#9fc0c8','#d9b0a0'][(i+j)%3],47,-.62+i*.31,.3+j*.48,.2,PI/2)}
  });
  block(-5,21.5,1.8,.6,y,y+2.1);
  pole([-2.2,y,21.4],[-1.9,y+1.6,21.65],.02,.02,'#a07c4c',6,47);box(.4,.22,.1,-2.24,y+.11,21.36,'#c9a86a',{kd:47,ry:.3});
  tilt(-8.6,y,18.2,0,2.6,0,()=>{
    put(lathe([[0,0],[.26,0],[.26,.05],[.04,.09],[.035,1.5],[0,1.5]],16),PALE,55);
    pipe([[0,1.45,0],[0,2.1,.1],[.1,2.25,.5],[.1,2.1,.8]],.025,PALE,55,6);
    put(lathe([[0,.18],[.1,.16],[.24,0],[.22,0],[0,.12]],18),PALE,55,.1,1.95,.84)
  });
  sign('HAIRCUTS: SHORT, OR SHORTER',2.5,-6.1,y+2.9,10.36,0,'#3a2c18','#c9a050');sign('TEETH: ASK NICELY',1.7,-5,y+2.55,21.7,PI,'#e8e4d8','#8a2f28');
  tilt(-2,y+2,10.4,0,0,0,()=>{
    for(let i=0;i<7;i++)tilt(0,-.6+i*.2,0,0,i*.5,.5,()=>put(ring(.13,.035,14),i%2?RED:WHITE,47,0,0,0,PI/2));
    pole([0,-.75,0],[0,.8,0],.12,.12,WHITE,10,47);
    put(ball(.16,10),BRASS,55,0,.9,0)
  });
  deskT(-8.8,y,19.6,1.4,2);mug(-8.6,y+1.02,19);mug(-8.9,y+1.02,20,'#d9b0a0');
  lamp(-5.5,H,16,COLD,1.7,9,2.6);
  // port, by the hole: beds with curtains
  for(const z of[17,20.4]){
    tilt(7.2,y,z,0,PI/2,0,()=>{box(1,.1,2.1,0,.7,0,PALE);W.bedding(.9,2,.75,'#6f9aa0',{mess:z>18?.25:0});for(const e of[-1,1])for(const x of[-.45,.45])pole([x,0,e],[x,1.2,e],.03,.03,PALE,5)});
    block(7.2,z,2.1,1,y,y+1)
  }
  tilt(4.4,y,21.4,0,PI,0,()=>{
    box(1.8,2.2,.5,0,1.1,0,WHITE);
    for(const s of[-1,1]){box(.75,1.9,.04,s*.42,1.15,.27,'#9fc0c8',{kd:56});}
    box(.5,.14,.02,0,2,.3,RED,{kd:47});
    box(.14,.5,.02,0,2,.31,RED,{kd:47})
  });
  block(4.4,21.4,1.8,.6,y,y+2.2);
  lamp(4.6,H,19.4,COLD,1.6,9,2.4);
  lamp(0,H,13,COLD,1.2,7,2)
}
function mess(){ // long tables, trays, and the ice cream machine
  const y=P.crew,H=P.hang-.4;
  across(38,y,H+.2,[0]);
  for(const s of[-1,1])for(const x of[3.2,6.3])for(const z of[25.4,29.2]){
    const X=s*x;if(s<0&&x>5&&z>26)continue;
    box(1.1,.07,3.1,X,y+1,z,'#7f8d88');for(const e of[-1.2,1.2])pole([X,y,z+e],[X,y+1,z+e],.07,.07,GUN,7);
    for(const e of[-1,1]){box(.36,.07,3,X+e*.95,y+.58,z,'#7a6a52',{kd:47});for(const q of[-1.1,1.1])pole([X+e*.95,y,z+q],[X+e*.95,y+.58,z+q],.04,.04,GUN,5)}
    block(X,z,1.1,3.1,y,y+1.05);
    for(let i=0;i<(small?2:5);i++){
      const Z=z-1.2+i*.6,e=i%2?.26:-.26;
      if(hash(X+i,z)<.25)continue;
      box(.42,.03,.32,X+e,y+1.05,Z,PALE,{kd:55,ry:(hash(i,X)-.5)*.6});
      if(i%2)mug(X-e*.6,y+1.04,Z);else put(ball(.09,8).scale(1,.4,1),'#c9a070',47,X+e,y+1.08,Z)
    }
  }
  ladder(-7.4,29.9,y,P.hang,-1,1.3,.68);
  // the counter, with pots, and behind it the stove
  // it stops short of the middle, so the way from the stairs to the bunks is clear
  box(5.6,1.05,.9,-4.5,y+.52,33.2,PALE);box(5.75,.06,1.05,-4.5,y+1.06,33.2,GREY,{kd:55});slab(-7.4,-1.6,y,y+1.1,32.7,33.7);
  sign('BUNKS',1.3,0,y+3.35,37.68,PI,'#dfe6df','#33596a');
  for(let i=0;i<4;i++){const x=-6.6+i*1.4;put(lathe([[0,0],[.34,0],[.36,.4],[.38,.42],[.3,.46],[.06,.52],[.07,.6],[0,.6]],18),i%2?BRASS:PALE,55,x,y+1.09,33.2)}
  tilt(-4,y,36.9,0,PI,0,()=>{
    box(5,1.1,1.1,0,.55,0,DARK,{kd:55});
    for(let i=0;i<4;i++){box(1,.7,.05,-1.8+i*1.2,.55,.57,GUN,{kd:55});pole([-2.15+i*1.2,.82,.63],[-1.45+i*1.2,.82,.63],.025,.025,PALE,5)}
    box(5,.8,1.4,0,3,-.3,PALE);
    for(const x of[-1.5,1.5])box(.7,.7,.7,x,3.65,-.5,GREY);
    put(lathe([[0,0],[.5,0],[.52,.6],[.48,.62],[0,.55]],20),PALE,55,-1.2,1.1,0);
    put(lathe([[0,0],[.34,0],[.36,.3],[.34,.32],[0,.3]],18),RUST,55,.8,1.1,0)
  });
  block(-4,36.9,5,1.2,y,y+1.2);
  tilt(4.6,y,36.6,0,PI,0,()=>{ // the pride of the ship
    box(3,1.9,1.1,0,.95,0,WHITE);box(3.1,.1,1.2,0,1.93,0,PALE,{kd:55});box(2.4,.05,.5,0,.95,.7,PALE,{kd:55});
    for(const s of[-1,0,1]){
      put(disc(.16,.5,14),PALE,55,s*.8,1.45,.68);
      put(new T.ConeGeometry(.07,.2,10),PALE,55,s*.8,1.12,.68,PI);
      pole([s*.8,1.6,.8],[s*.8+.1,1.85,1],.03,.04,[RED,BRASS,'#5f7f86'][s+1],6);
      put(new T.ConeGeometry(.1,.26,10),'#c9995a',47,s*.8,1.02+.05,1.06-.36,PI);
      put(ball(.11,10),['#e8b7b0','#f0e4c8','#8a5f45'][s+1],47,s*.8,1.22-.02,.7)
    }
    put(lathe([[0,0],[.3,.02],[.5,.2],[.55,.6],[.5,.9],[.3,1.02],[0,1.05]],20),'#a9c4cc',55,0,1.95,0)
  });block(4.6,36.6,3,1.2,y,y+2);
  sign('ICE CREAM',2.6,4.6,y+3.35,36.6-.35,PI,'#fff2e6','#b05a5a');
  lamp(-4.4,H,28,COLD,1.7,11,2.8);lamp(4.4,H,28,COLD,1.7,11,2.8);lamp(3.6,H,34.6,WARM,1.7,8,2.4);lamp(-4,H,35,WARM,1.4,8,2)
}
function bunks(){ // three high, for everyone who ever wanted a window and did not get one
  const y=P.crew,H=P.hang-.4,C5=['#6f7f6a','#7d8a92','#8a7a62','#5f7486'];
  across(57.4,y,H+.2);
  for(const s of[-1,1])for(const x of[1.9,4.4,6.9])for(let z=40.4;z<56;z+=2.7){
    const w=half(z+1.2,y+1)-.7;
    if(x>w-.2||hash(x*s,z)<.08)continue;
    const X=s*x;
    for(let j=0;j<3;j++){
      const Y=y+.45+j*1.05,q=hash(X+j,z);
      pipe([[X-.45,Y,z-1.05],[X-.45,Y,z+1.05],[X+.45,Y,z+1.05],[X+.45,Y,z-1.05]],.03,PALE,55,5);
      tilt(X,Y,z,0,0,0,()=>W.bedding(.8,2,-.01,C5[Math.floor(q*31)%4],{h:.13,sheet:'#cfcab8',mess:q>.7?(q-.7)*1.6:0,n:small?6:12,cover:q>.2,pillow:q>.1}))
    }
    for(const a of[-1,1])pole([X+a*.47,y,z-1.08],[X+a*.47,H,z-1.08],.035,.035,GUN,5);
    slab(X-.5,X+.5,y,y+2.9,z-1.1,z+1.1)
  }
  // lockers by the door, one with a dance card inside, and a football
  for(const s of[-1,1])for(let i=0;i<5;i++){
    const X=s*(2.2+i*.72);
    if(Math.abs(X)>half(38.4,y+1)-.8)continue;
    box(.68,2.2,.5,X,y+1.1,38.45,OLIVE);
    if(!small){box(.3,.02,.02,X,y+1.8,38.72,DARK,{kd:47});box(.3,.02,.02,X,y+1.72,38.72,DARK,{kd:47});pole([X+.22,y+1.1,38.7],[X+.22,y+1.25,38.74],.02,.02,PALE,4)}
  }
  put(ball(.17,12),'#8a5a38',47,.7,y+.2,43);
  box(.8,.8,.8,0,y+.4,47,OLIVE);for(let i=0;i<5;i++)box(.16,.008,.24,(i-2)*.14,y+.81+i*.004,47+(i%2)*.1,i%2?WHITE:RED,{kd:47,ry:i});block(0,47,.8,.8,y,y+.8);
  lamp(0,H,42,COLD,1.5,10,2.4);lamp(0,H,50,ALARM,1.4,10,2.4)
}
// a silk parachute hung up by its top to dry: soft folds, a wavy hem, cords and an empty harness
function parachute(x,y,z){
  const q=hash(x,z),n=small?24:72,F=[[0,.03],[.16,.07],[.45,.2],[.9,.34],[1.35,.43],[1.75,.47],[1.95,.45]],R=e=>F.map(([d,r],j)=>Array.from({length:n},(_,i)=>{
    const a=i/n*TAU,f=j/(F.length-1),w=(r-e)*(1+.24*f*C(a*8+q*6)+.1*f*S(a*3+q*9));
    return[x+S(a)*w,y-d+(j==F.length-1?.07*C(a*8+q*6):0),z+C(a)*w]
  })),c=(X,Y,Z)=>new T.Color(Math.floor((Math.atan2(X-x,Z-z)+PI)/TAU*8)%4==0&&q>.35?'#c9763c':'#e4dfcf');
  loft(R(0),c,47);loft(R(.02),'#b9b4a4',47,{in:1});
  put(ring(.05,.012,10),BRASS,55,x,y+.02,z);
  for(let i=0;i<(small?4:8);i++){const a=i/8*TAU;pole([x+S(a)*.44,y-1.92,z+C(a)*.44],[x+S(a)*.05,y-2.85,z+C(a)*.05],.006,.006,CANVAS,3,47)}
  put(ring(.13,.022,14),OLIVE,47,x,y-2.97,z);for(const e of[-1,1])box(.035,.34,.02,x+e*.09,y-3.2,z,OLIVE,{kd:47,rz:e*.12})
}
function ready(){ // aft: the pilots' room on one side of the passage, sewing and parachutes on the other
  const y=P.crew+.0,H=P.hang-.4;
  across(-40,P.crew,H+.2,[0],{leaf:0});
  along(1.5,-56,-40,y,H+.1,[-44]);along(-1.5,-56,-40,y,H+.1,[-47]);
  across(-HZ,y,H+.2);
  ladder(0,-51.15,y,P.hang,-1,1.3,.75); // its foot points down the passage: the other way round nobody could get past it (Tyler, Jan 2 2027)
  for(let r=0;r<4;r++)for(let c=0;c<3;c++)tilt(3.2+c*1.35,y,-53.6+r*1.9,0,0,0,()=>{ // leather seats, facing the board
    pole([0,0,0],[0,.5,0],.07,.07,GUN,6);W.shell([[-.42,.38,.7,.5],[-.1,.41,.68,.5],[.3,.42,.73,.5],[.42,.4,.69,.54]],'#6b4632',47,.4,small?8:16);
    tilt(0,.62,-.36,-PI/2-.18,0,0,()=>{
      W.shell([[-.05,.38,.12,-.06],[.3,.41,.14,-.08],[.75,.41,.13,-.07],[1.02,.37,.09,-.04]],'#6b4632',47,.4,small?8:16);
      W.shell([[.82,.31,.07,-.15],[.94,.33,.09,-.17],[1.06,.31,.06,-.13]],WHITE,47,.4,small?8:16)
    });
    for(const s of[-1,1]){W.shell([[-.4,.05,.98,.88],[.3,.07,.99,.87],[.4,.05,.97,.89]],'#5a3a29',47,.5,small?6:10)}
  });
  for(let r=0;r<4;r++)slab(2.8,6.4,y,y+1.4,-54.2+r*1.9,-53.3+r*1.9);
  tilt(4.8,y+2,-40.3,0,PI,0,()=>{box(4,2,.08,0,0,0,'#22302c',{kd:47});box(4.2,.1,.14,0,1.03,0,'#7a6a52',{kd:47});box(4.2,.1,.24,0,-1.03,.06,'#7a6a52',{kd:47});
    // weather, courses, and a drawing of the cat
    for(let i=0;i<6;i++)box(.9+hash(i,2)*.7,.04,.01,-1.2,.7-i*.24,.05,WHITE,{kd:47});
    put(ring(.5,.015,26),WHITE,47,.9,.1,.05);
    box(1.1,.012,.01,.9,.1,.05,WHITE,{kd:47});
    box(.012,1.1,.01,.9,.1,.05,WHITE,{kd:47});
    box(.5,.03,.01,1.05,.3,.055,YELLOW,{kd:47,rz:.7})});
  for(let i=0;i<5;i++){
    const z=-54.6+i*.9;
    tilt(1.7,y+1.9,z,0,PI/2,0,()=>{
      pole([0,.2,-.25],[0,.2,.16],.03,.03,BRASS,5);
      put(ball(.2,12).scale(.9,.6,1),'#7a5238',47,0,.1,.22);
      put(ring(.1,.03,12),BRASS,55,.09,.12,.4);
      put(ring(.1,.03,12),BRASS,55,-.09,.12,.4);
      box(.46,.9,.16,0,-.55,.14,'#6b4632',{kd:47})
    })
  }
  lamp(4.6,H,-48,WARM,1.8,10,2.8);
  // white silk hung up to dry, a long table, sewing machines
  for(const x of[-3.6,-5.4]){pole([x,H-.2,-55],[x,H-.2,-41],.03,.03,PALE,5);for(let z=-53.6;z<-42;z+=small?3.6:1.8)parachute(x,H-.2,z)}
  deskT(-7.1,y,-46,1.2,5);
  for(const z of[-47.4,-44.8])tilt(-7,y+1,z,0,-PI/2,0,()=>{
    box(.7,.08,.3,0,.06,0,DARK,{kd:47});
    box(.1,.4,.14,.26,.28,0,DARK,{kd:47});
    box(.6,.12,.14,0,.46,0,DARK,{kd:47});
    put(disc(.13,.05,14),PALE,55,.34,.4,0,0,0,PI/2)
  });
  sign('PARACHUTES, DRYING',2.2,-4.5,y+3.4,-40.32,PI,'#2a2a24','#c9a050');
  lamp(-4.5,H,-48,COLD,1.7,10,2.8);lamp(0,H,-43,COLD,1.2,7,2)
}

/* ---------- on the flight deck, and all round her on the sand ---------- */
function topside(part){
  const y=P.fly;
  if(part==0){bird(-7.4,y,30,.5,{});bird(7.4,y,33.4,-.35,{fold:1});bird(7.6,y,-20,.25,{big:1,l:.05,prop:'bent'});bird(-7,y,-27,-.3,{fold:1,open:1});bird(-8,y,57,.15,{fold:1});return}
  // one that nearly went over the edge
  tilt(12.4,y+2.6,58,.16,1.2,0,()=>{W.plane({prop:'bent',r:.02});thing((X,Y,Z)=>W.inPlane({},X,Y,Z),9)});
  tilt(4.4,y,-9,0,.9,0,W.tractor);block(4.4,-9,1.7,2.8,y,y+1.6,.9);
  // a crane that lifted whole planes out of the water
  tilt(-9.4,y,19.6,0,.6,0,W.crane);block(-9.4,19.6,2.4,3.8,y,y+2.6,.6);
  for(const[x,z]of[[10.6,-34],[11.2,-33.4],[10.9,-32.6]])drum(x,y,z,RED);
  tilt(-10.6,y,-15.5,0,0,0,()=>W.quad(-2.2,.6));block(-10.6,-15.5,2,2,y,y+2);
  tilt(-15.8,y+.45,19.4,0,0,0,()=>{
    put(tubUV(new T.CylinderGeometry(2.3,2.3,.4,W.seg(24)),2.3,.4),SEA,54,0,-.4,0);
    put(ring(2.3,.08,26),SEA,54,0,.7,0,PI/2);
    for(let i=0;i<10;i++){const a=i/10*TAU;pole([S(a)*2.24,-.3,C(a)*2.24],[S(a)*2.3,.7,C(a)*2.3],.04,.04,SEA,6)}
    for(const e of[-1,1])pole([-.6,-.5,e*1.3],[15.9-HX,-3.6,e*1.3],.14,.14,SEA,8);
    tilt(0,-.2,0,0,0,0,()=>W.quad(.3,.5))
  });
  block(-15.8,19.4,2.4,2.4,y,y+2.4);
  note((X,Y,Z)=>Math.hypot(X+15.8,Z-19.4)<2.3&&Y<y+.3&&Y>y-.3,-18.2,-13.4,y-.4,y+.4,17,22)
}
const onSand=(x,z,rx,ry,rz,f,up=0)=>by(levelM.clone().multiply(k.m(x,bed(x,z)+up,z,rx,ry,rz)),f);
// a plane on the sand. up: how far the middle of its body is above it
const wreck=(x,z,up,rx,ry,rz,o)=>onSand(x,z,rx,ry,rz,()=>{W.plane(o);thing((X,Y,Z)=>W.inPlane(o,X,Y,Z),9.6)},up);
const PLANES=[
  [31,34,1.15,.06,2.5,.1,{gear:0,prop:'bent',open:1}],              // belly down, as if it had just landed
  [27,-14,2.6,.95,-.7,.25,{big:1,gear:0,prop:'bent',r:0}],          // nose in the sand, tail up
  [46,12,1.2,-.05,.9,PI-.2,{gear:1,prop:'bent'}],                   // on its back, wheels in the air
  [38,62,1,.03,-.4,-.32,{l:0,gear:0,prop:0,big:1}],                 // one wing gone
  [-36,28,1.2,.1,-2.2,-.18,{gear:0,prop:'bent'}],
  [-33,-38,2.2,.7,1.6,-.3,{gear:0,prop:'bent',l:0}],
  [22,84,1.1,.05,3.6,.2,{gear:0,open:1,c:'#4f6572'}],
  [-50,-2,1.55,.02,.9,.05,{boat:1}],                                 // the flying boat, one wing snapped
  [66,40,1.5,.12,2.2,.34,{scout:1,prop:'bent',r:0}],                // a little scout, leaning on its float
  [-41,72,1.3,.62,-2.7,-.2,{scout:1,prop:'bent'}]                   // and another, nose down
];
function flock(i){
  const[x,z,up,rx,ry,rz,o]=PLANES[i];
  if(o.boat)onSand(x,z,rx,ry,rz,()=>{W.flyingBoat();boatI.copy(k.o).invert();thing(W.inBoat,15)},up);
  else if(o.scout)onSand(x,z,rx,ry,rz,()=>{W.scout(o);thing((X,Y,Z)=>W.inScout(o,X,Y,Z),6)},up);
  else wreck(x,z,up,rx,ry,rz,o)
}
const boatI=new T.Matrix4,boatV=new T.Vector3;
// would something that grows here come up through the floor of the flying boat?
const inBoatAt=(x,z)=>{const q=PLANES.find(p=>p[6].boat),c=C(q[4]),s=S(q[4]),a=x-q[0],b=z-q[1];return Math.abs(a*c-b*s)<3.3&&Math.abs(a*s+b*c)<12};
// dim inside the flying boat, brighter by the hole in her side
const inBoatDark=(x,y,z)=>{const v=boatV.set(x,y,z).applyMatrix4(boatI);return W.boatIn(v.x,v.y,v.z)<.92?-.42*(1-.7*spill(v.z+3.9,2.6)):0};
function strewn(){
  // the lost wings, wheels, plates blown out of her side, bombs, drums and crates
  for(const[x,z,ry,rx]of[[33,56,.8,0],[20,-22,2.2,0],[-27,-33,.3,0]])onSand(x,z,rx,ry,.06,()=>{
    W.foil([[0,3,1.3,.14],[2,2.5,1.1,.12],[4.4,1.8,.9,.1],[5.4,1.2,.6,.08]],col.NAVY);
    W.badge(3.2,.2,-.1,-PI/2,0,0,.7)
  },.15);
  for(let i=0;i<(small?14:34);i++){
    const a=16+hash(i,1)*16,b=7+(hash(i,2)-.5)*40;
    onSand(a,b,(hash(i,3)-.5)*.7,hash(i,4)*6,(hash(i,5)-.5)*.7,()=>sheet(lines(-1,1,.4),lines(-.8,.8,.4),(u,v,off)=>[u*(.7+hash(i,6)*1.3),.12*S(u*2+i)+.18*v*v*hash(i,9)-off,v*(.7+hash(i,7)*1.4)],{f:(u,v)=>Math.hypot(u,v*1.2)-1.02+rag(u*3+i,v*3)*.7,t:.05,c:i%3?SEA:'#6d3f38',ci:RUST}),.1+hash(i,8)*.3)
  }
  for(let i=0;i<(small?5:12);i++){
    const a=15+hash(i,21)*22,b=(hash(i,22)-.5)*70+8;
    onSand(a,b,PI/2+(hash(i,23)-.5)*.3,hash(i,24)*6,0,()=>put(lathe([[0,-.5],[.34,-.5],[.35,-.46],[.33,-.44],[.33,-.16],[.355,-.13],[.33,-.1],[.33,.1],[.355,.13],[.33,.16],[.33,.44],[.35,.47],[0,.5]],16),[RED,OLIVE,YELLOW][i%3],54),.18)
  }
  for(const[a,b,r]of[[18,16,1],[21,-4,2.2],[24,20,.4],[16.5,-9,3]])onSand(a,b,.1,r,0,()=>W.bomb(1.8,.27),.12);
  for(const[a,b,r,q]of[[20,3,.4,1],[22.4,5,1.3,.8],[19,11,2,1.1]])onSand(a,b,.12,r,.2,()=>{
    const o=k.o;
    box(q*1.3,q,q,0,q*.35,0,'#7d6a4c',{kd:50});
    for(const e of[-1,1])box(q*1.34,.1,q*1.04,0,q*(.35+e*.42),0,'#5f5038',{kd:50});
    k.o=o
  });
  for(const[a,b,r]of[[25,30,.4],[-24,12,1.2],[29,-20,0]])onSand(a,b,0,r,1.45,()=>W.wheel(0,0,0,.42,.24),.12);
  onSand(28,2,0,.7,.3,W.tractor,-.15);onSand(-21,62,0,.4,1.35,()=>anchor(1),.35)
}
function sub(part){
  onSand(SX,SZ,.02,SR,-.16,()=>{
    if(!part){
      W.subShell();
      thing(W.inSub,41);
      const m=k.o.clone();
      for(const q of W.signs.splice(0)){const v=new T.Vector3(q.x,q.y,q.z).applyMatrix4(m);signs.push({...q,x:v.x,y:v.y,z:v.z,c:'#dfe6df',bg:'#46555d',m:m.clone().multiply(k.m(q.x,q.y,q.z,0,q.ry))})}
    }
    else W.subRooms(lamp)
  },1.75)
}
const subM=levelM.clone().multiply(SUBAT()),subI=subM.clone().invert(),sv=new T.Vector3;
const inSubDark=(x,y,z)=>{sv.set(x,y,z).applyMatrix4(subI);return-.6*(1-.75*spill(sv.z+4.5,4.5))};

/* ---------- what grows on her: less than on the galleon, and paler. Steel is slow to become a garden ---------- */
const plants=[];
const grow=(kd,x,y,z,s,c,ry)=>plants.push({kd,x,y,z,s,c,ry});
function garden(){
  const pale=['#d8e6ea','#b9d4e0','#e8c9d4','#c9c2e8','#f0e2c0','#9fc8d8'],hot=['#ff8a6a','#ff9fb8','#ffd070'],n=small?.35:1;
  const tint=q=>q>.82?hot[Math.floor(q*300)%3]:pale[Math.floor(q*97)%6];
  const sprig=(x,y,z,r,q,s=1)=>{
    const K=[['anem',1.4],['fanc',.8],['frill',1.1],['tubes',1.2],['star',1.1],['stag',.5],['anem',1.1]][Math.floor(q*13%1*7)];
    grow(K[0],x,y,z,(K[1]+r*K[1])*s,tint((q*7.3+r)%1))
  };
  for(let i=0;i<150*n;i++){
    const c=Math.floor(hash(i,1)*22),z=-78+c*7.2+hash(i,2)*3,s=hash(i,3)<.5?1:-1;
    if(s<0&&z>-12&&z<18)continue;
    sprig(s*(edge(z,s)-.1-hash(i,4)*.5),flyY(z)+.05,z,hash(i,5)*.8,hash(i,6),.75)
  }
  for(let i=0;i<130*n;i++){const z=-72+hash(i,11)*140,s=i%3?1:-1,low=i%2==0,y=low?7.7:TOP;if(hullGone(z,y,s)>-.2)continue;
    if(low){ // on the side of the hull, but never where it would grow through into a room
      if(z>8&&z<60||z<-38&&z>-58)continue;
      const q=hullAt(z,y,s,-.15);sprig(q[0],y,q[2],hash(i,13)*.5,hash(i,14),.6);continue
    }
    // on the open deck at bow and stern, just inside its edge. Along the hangar there is no ledge to stand on
    if(Math.abs(z+shift(z,y))<HZ+1)continue;
    const q=hullAt(z,y,s,.4);sprig(q[0],TOP+.03,q[2],hash(i,13)*.5,hash(i,14),.6)}
  for(let i=0;i<60*n;i++){const z=(i%2?1:-1)*(4+hash(i,21)*50),x=(hash(i,22)-.5)*24;if(inRect(WELL,x,z)||crater(x,z)>-.35||PLNEAR(x,z))continue;sprig(x,P.fly,z,hash(i,24)*.5,hash(i,25),.7)}
  for(let i=0;i<44*n;i++){const a=hash(i,31)*TAU,r=1+.12*hash(i,32);if(crater(3+S(a)*5.2*r,7+C(a)*6.9*r)>-.35)continue;sprig(3+S(a)*5.2*r,P.fly,7+C(a)*6.9*r,hash(i,33),hash(i,34),.8)}
  // vines hang from the edge of the flight deck. The walkways and gun tubs under it stay clear: a vine would come through their floors
  for(let i=0;i<24*n;i++){
    const e=i%2?1:-1,z=-70+i*6.1;
    if(e<0&&z>-12&&z<18)continue; // the tower stands there
    if(WALKS.some(w=>w[0]==e&&z>w[1]-.8&&z<w[2]+.8)||TUBS.some(t=>Math.sign(t[0])==e&&Math.abs(z-t[1])<3.6))continue;
    grow('vine',e*(edge(z,e)+.2),flyY(z)-.35,z,.8+hash(i,3)*.9,'#7d9a86',e>0?PI/2:-PI/2)
  }
  // and from the torn lip of the hole, under the bent planks, wherever those ended up
  for(let i=0;i<8*n;i++){
    const a=i*2.4;let r=1.3,x,z;
    do{r-=.02;x=3+S(a)*5*r;z=7+C(a)*6.6*r}while(r>.5&&crater(x,z)<-.02);
    grow('vine',x,P.fly-.33-.9*(n3(z*.8,x*.8,7)*2.4-.7),z,.7+hash(i,8)*.6,'#7d9a86',a)
  }
  const v=new T.Vector3,sand=(kd,a,b,s,c)=>{if(inBoatAt(a,b))return;v.set(a,bed(a,b)-.12,b).applyMatrix4(levelM);grow(kd,v.x,v.y,v.z,s,c)};
  for(let i=0;i<150*n;i++){
    const c=Math.floor(hash(i,41)*30),g=c/30*TAU+(hash(i,42)-.5)*.12,r=1.1+hash(c,43)*.5+hash(i,44)*.1,a=S(g)*18*r,b=C(g)*82*r;
    if(a>12&&Math.abs(b-7)<16)continue;
    const q=hash(i,45),r2=hash(i,46),K=[['stag',.8],['frill',1.4],['fanc',1.2],['barrel',1],['tubes',1.4],['anem',1.6]][Math.floor(q*6)];
    sand(K[0],a,b,K[1]*(.7+r2*.9),tint(r2))
  }
  for(const[x,z]of PLANES)for(let i=0;i<7*n;i++){const a=hash(i,x)*TAU,r=2+hash(z,i)*4;sand(['stag','frill','anem','tubes','fanc'][i%5],x+S(a)*r,z+C(a)*r,.8+hash(i,z),tint(hash(i,x+z)))}
  for(let i=0;i<26*n;i++){const q=-24+hash(i,51)*48,s=i%2?1:-1,p=s*(4+hash(i,52)*2.4);sand(['stag','frill','anem','tubes'][i%4],SX+p*sc+q*sn,SZ-p*sn+q*sc,.8+hash(i,53),tint(hash(i,54)))}
}
const PLNEAR=(x,z)=>[[-7.4,30],[7.4,33.4],[7.6,-20],[-7,-27],[-8,57]].some(q=>Math.hypot(x-q[0],z-q[1])<4);

/* ---------- making her, piece by piece ---------- */
function shade(kit,f){const m=kit.A.m,p=kit.A.p;for(let i=0;i<m.length;i+=3)if(!m[i]||m[i+1]==46){const d=f(p[i],p[i+1],p[i+2]);if(d<0)m[i]=d}}
function*parts(s){
  small=!!s;
  const p=(n,at,r,see,f,d=dark)=>{k=new Kit;W.use(k,small);f();if(d)shade(k,d);return{n,kit:k,at,r,see}};
  for(const e of[-1,1]){yield p('hull '+e,[0,6,0],80,0,()=>hullOut(e),null);yield p('hull in '+e,[0,6,0],60,60,()=>hullIn(e))}
  yield p('ends',[0,6,0],80,0,ends,null);
  for(const[id,z0,z1]of DECKS)yield p('deck '+id+z0,[0,P[id],(z0+z1)/2],Math.max(12,(z1-z0)/2),id=='hang'?0:50,()=>deck(id,z0,z1));
  yield p('flight',[0,20,0],84,0,flight);
  yield p('marks',[0,20,0],80,60,marks,null);
  yield p('galleries',[0,18,0],60,150,galleries,null);
  yield p('hangar',[0,14,0],58,0,hangar);
  yield p('lifts',[0,14,0],52,90,lifts);
  yield p('parked fore',[0,12,23],14,70,()=>parked(0));
  yield p('parked aft',[0,12,-22],22,70,()=>parked(1));
  yield p('hangar things',[0,12,0],58,70,()=>parked(2));
  yield p('fore',[0,11,0],72,60,fore);
  yield p('island',[-16,26,3],16,0,isleShell);
  yield p('cabin',[-16,25,-3.5],7,40,cabin);
  yield p('mast',[-16,38,5],10,0,mast,null);
  yield p('island rooms',[-16,24,9],10,26,isleRooms);
  yield p('planes on deck',[0,21,10],52,0,()=>topside(0),null);
  yield p('topside',[0,21,10],52,0,()=>topside(1),null);
  for(const[n,z,r,f]of[['engines',-26,16,engines],['boilers',-1,13,boilers],['magazine',17,9,magazine],['stores',34,12,stores],['sickbay',16,11,sickbay],['mess',30,11,mess],['bunks',48,12,bunks],['ready',-48,11,ready]])yield p(n,[0,5,z],r,n=='boilers'?70:36,f);
  for(let i=0;i<PLANES.length;i++)yield p('plane '+i,[PLANES[i][0],2,PLANES[i][1]],PLANES[i][6].boat?16:9,0,()=>flock(i),PLANES[i][6].boat?inBoatDark:null);
  yield p('strewn',[20,2,5],40,110,strewn,null);
  yield p('submarine',[SX+6*sn,3,SZ+6*sc],34,0,()=>sub(0),null);
  yield p('submarine rooms',[SX+6*sn,3,SZ+6*sc],30,14,()=>sub(1),inSubDark);
  garden();
  api.made=true
}
const api={PLAN,ground,near,over,calm,lawn,tone,solid,parts,toShip,toWorld,worldM,lamps,signs,plants,subM,made:false,site:null};
const w3=(x,y,z)=>{const v=new T.Vector3(x,y,z).applyMatrix4(tiltM);return[v.x,v.y-floor(0,0),v.z]};
api.placed=w3; // a spot on the ship, measured from the sand under her middle, as finds and crates want it
const onSub=(x,y,z)=>{const v=new T.Vector3(x,y,z).applyMatrix4(subM);return w3(v.x,v.y,v.z)};
api.onSub=onSub;
api.fromBoat=(x,y,z)=>new T.Vector3(x,y,z).applyMatrix4(boatI.clone().invert()).applyMatrix4(worldM); // the flying boat, once she is made
api.fromSub=(x,y,z)=>new T.Vector3(x,y,z).applyMatrix4(subM).applyMatrix4(worldM);
// the ship, her tower and the submarine as upright columns: the small fish of the reef part round them (js/game/fish.js).
// Those that live aboard are her own (js/game/carrier.js)
const HULL=[];
for(let z=-72;z<=72;z+=9){const q=toWorld(0,8,z);HULL.push({x:q.x,z:q.z,r:Math.abs(z)>60?11:14.5,y:P.y-2,h:25})}
for(const z of[-5,3,11]){const q=toWorld(-16,24,z);HULL.push({x:q.x,z:q.z,r:6.5,y:P.y,h:44})}
for(const z of[-18,-9,0,9,18,27]){const q=api.fromSub(0,0,z);HULL.push({x:q.x,z:q.z,r:4,y:P.y-1,h:9})}
api.columns=()=>HULL;
PLACES.list.wreck={
  name:'The Cold Comfort',sub:'An aircraft carrier, lost in 1943',
  r:84,h:44,at:P.at,ry:P.ry,
  own:1,           // she shapes her own ground and is drawn by game/carrier.js
  ground,reach:P.reach,
  mk(){},
  finds:[
    // n: the number a find is saved under. 0 was the bridge's old logbook, which no longer fits the story, so it stays unused
    {n:1,at:w3(2.4,P.crew+1.5,34.8),name:'Notice by the ice cream machine',txt:'"One scoop each. This means you, Commander. The machine is the most important thing on this ship, and the enemy must never learn of it."'},
    {n:2,at:w3(4.8,P.crew+1.6,-42.4),name:'Ready room blackboard',txt:'"Today: clear skies, light wind. Tomorrow: clear skies, light wind. Whoever keeps drawing the cat in a flying helmet, please do not stop."'},
    {n:3,at:onSub(-.6,.6,8.6),name:'Submarine log',txt:'"We heard the humming from forty miles away. It never stops, so we can\'t lose them. The planes come at midnight, and so do we. Nobody is singing tonight."'},
    {n:4,at:w3(IX,P.isle[0]+1.5,12.2),name:'Radio slip',txt:'"Strange hum on all channels again, from the south, very deep. Reported it. The admiral says it is a hidden submarine base. It is not a base. A base does not keep time."'},
    // PAM reads this one: the same words are in js/lines.js (fleetlog)
    // 5 was a child's note by the ice cream machine. Tyler took it out, so the number stays unused
    {n:6,log:1,loose:1,still:1,lie:()=>worldM,mk:LORE.book,at:w3(IX+2.25,P.isle[1]+1.09,8.72),name:'The admiral\'s log',
      txt:'"Had the thing brought to me at last. The men can\'t sleep for the humming. I\'ve ordered it locked in the cold room, away from everyone. If we can hear it through four decks of steel, I\'d like to know who else can."'}
  ]
};
return api})();
