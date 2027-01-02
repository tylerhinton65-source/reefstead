/* ---------- the village behind Farewell Harbor, and the earthquake that broke it ----------
   Two hills stand over the town, with lanes of small houses between them. The ground tore open from the hills down to the high street.
   js/harbor.js asks VILLAGE.land for the shape of the ground; the houses join HARBOR.more, like the ships and the lighthouse.
   Load after js/oldships.js. One global: VILLAGE. Places are in the harbor's own space: the land side is -z. */
const VILLAGE=(()=>{
const ON=true; // false brings back Farewell Harbor as it was before the earthquake
if(!ON)return{};
const RED=true; // Tyler, Dec 29 2026: no house over 3 floors, and red roofs on the taller ones. false: up to 6 floors, and flat roofs outside Rhodes
const K=ATLANTIS.kit,H=HARBOR,{T,PI,TAU,S,C,mix,cl,ss,hash,n3,frame,within,note,post,block,geom,hewn,sweep,put,tone,blk,column,fallen,rubble,lamp,light,shard,lantern,grow,lend,feel,DARK,GOLD,AQUA,EMBER}=K,M=MASONRY,{NAVY,WINE,TEAL}=M,{STONE,PALE,SAND,PLASTER,CLAY,SKY,ROSE,OCHRE,WET}=H.kit;
const WOOD='#6d4d2d',COLORS={c:['#fff6e6','#fbeedb','#f4e6d2','#fff3df'],r:['#fff3df','#f2dfc0','#e9d2b4',PLASTER],a:['#f0b483','#f1d49a','#e9b27e','#dd9170']},PUNIC='#a8452f';
let k=null,small=false;

/* ---------- the lie of the land ---------- */
const HILLS=[[-100,-184,27,80],[102,-184,25,78],[6,-208,8,56]]; // where, how high, how wide
/* what stands on them: the temple of Eshmun over the quarter of Carthage, the temple of Helios over the quarter of Rhodes, and the
   Serapeum of Alexandria between them. [x, z, how wide the ground is level, how high it lies]. js/quarters.js builds them */
const TOPS={eshmun:[-100,-184,15,48],helios:[102,-184,17,46],serapis:[6,-208,32,33]};
const out=([x,z])=>Math.atan2(-x,-z); // which way it looks at the sea
// sixty steps up to Eshmun, as the old books say, and the theater under Helios
const STAIR={x:TOPS.eshmun[0]+S(out(TOPS.eshmun))*14.5,z:TOPS.eshmun[1]+C(out(TOPS.eshmun))*14.5,y:48.6,ry:out(TOPS.eshmun),n:60,w:9,run:.46,rise:.3};
const THEATER={x:80,z:-146,y:28.6,ry:out([80,-146]),r0:6.5,r1:19,rake:.62};
const STABLE=[-112,-104];
const AVENUE=[7,-150,-179]; // x, and from where to where: the way of the sphinxes
// the big crack, from the hills down to the high street: where it runs and half its width there
const RIFT=[[-62,-284,1],[-42,-240,7],[-46,-205,9],[-44,-190,9],[-16,-166,8],[-5,-143,6.4],[13,-127,4.6],[20,-113,2.8],[27,-101,1.1]];
// the lanes, and which quarter's houses stand on them: Carthage, Rhodes or Alexandria
const LANES=[
  [[-25,-100],[-28,-117],[-44,-131],[-62,-138],[-79,-143]],
  [[25,-100],[37,-116],[46,-132],[60,-136],[70,-130]],
  [[-44,-131],[-22,-140],[-5,-143],[7,-146],[28,-141],[46,-132]],
  [[-62,-138],[-92,-130],[-120,-118],[-142,-98]],
  [[-28,-117],[-58,-106],[-90,-88],[-112,-64]],
  [[-79,-143],[-108,-150],[-131,-168],[-136,-196],[-120,-222]],
  [[-62,-138],[-63,-162],[-70,-190],[-80,-214]],
  [[-120,-118],[-148,-136],[-164,-162]],
  [[70,-130],[96,-124],[122,-112],[142,-94]],
  [[37,-116],[62,-104],[92,-84],[112,-62]],
  [[96,-124],[112,-146],[132,-168],[136,-196],[120,-222]],
  [[46,-132],[52,-158],[58,-188],[74,-214]],
  [[122,-112],[150,-134],[164,-160]]];
const SQUARE=[29,-159,10];
// where the wave left a ship: middle, which way it points
const SHIP=[-52,-121,.9];
// how far a point is from a line of points: [distance, side, how wide it is there, how far along]
function off(P,a,b){
  let best=1e9,side=0,w=0,run=0,at=0,X=0,Z=0;
  for(let i=1;i<P.length;i++){
    const A=P[i-1],B=P[i],x=B[0]-A[0],z=B[1]-A[1],l=x*x+z*z,t=cl(((a-A[0])*x+(b-A[1])*z)/l,0,1),dx=a-A[0]-x*t,dz=b-A[1]-z*t,q=dx*dx+dz*dz,L=Math.sqrt(l);
    if(q<best){best=q;side=x*dz-z*dx;w=mix(A[2]||0,B[2]||0,t);at=run+t*L;X=a-dx;Z=b-dz}
    run+=L
  }
  return[Math.sqrt(best),Math.sign(side),w,at,X,Z]
}
// is this on the land side, where the village can be?
const here=(a,b,d=Math.hypot(a,b))=>b<-40&&d>101&&d<330;
// the hills without the crack
function hills(a,b,d){
  let y=7*ss(108,168,d);
  for(const[x,z,h,r]of HILLS)y+=h*ss(r,0,Math.hypot(a-x,b-z));
  return y
}
// where that lies in the stair's own space
const onStair=(a,b)=>{const c=C(STAIR.ry),q=S(STAIR.ry),x=a-STAIR.x,z=b-STAIR.z;return[x*c-z*q,x*q+z*c]};
const dry=(a,b,q,w,d,y)=>{const x=a-q.x,z=b-q.z,c=C(q.ry),s=S(q.ry);return y-.3+1.6*Math.max(0,Math.abs(x*c-z*s)-w,Math.abs(x*s+z*c)-d)};
const YARD={x:STABLE[0],z:STABLE[1],ry:Math.atan2(STABLE[0],STABLE[1])+PI};
const LIBRARY={x:TOPS.serapis[0]+1,z:TOPS.serapis[1],ry:0}; // the cellar of the Serapeum: 44 by 42 m, its floor at 32.25 (crypt in js/quarters.js)
const pads=new Map,HOUSES=[],cell=(a,b)=>Math.round(a/10)*4096+Math.round(b/10);
function land(a,b,t,d){
  if(!here(a,b,d))return t;
  const k=ss(101,112,d);
  const own=hills(a,b,d);
  t+=own*k;
  // a lane is level from side to side, cut into the slope
  let q=null,level=0;
  if(d<250){
    for(const P of LANES){const o=off(P,a,b);if(o[0]<6.5&&(!q||o[0]<q[0]))q=o}
    if(q){
      level=t+(hills(q[4],q[5],Math.hypot(q[4],q[5]))-own)*k;
      t=mix(t,level,ss(6.5,2.9,q[0]))
    }
  }
  for(const e in TOPS){const[x,z,r,y]=TOPS[e];t=mix(t,y,ss(r+11,r,Math.hypot(a-x,b-z)))}
  {
    // under the sixty steps
    const[u,v]=onStair(a,b),L=STAIR.n*STAIR.run;
    if(v>-3&&v<L+8)t=mix(t,STAIR.y-1.5-cl(v,0,L)/STAIR.run*STAIR.rise+(v>L?1.2:0),ss(STAIR.w/2+5,STAIR.w/2+.6,Math.abs(u))*ss(L+8,L+1,v)*ss(-3,0,v))
  }
  {
    // the bowl of the theater
    const x=a-THEATER.x,z=b-THEATER.z,q=Math.hypot(x,z),f=(x*S(THEATER.ry)+z*C(THEATER.ry))/(q||1);
    t=mix(t,THEATER.y-.9+cl(q-THEATER.r0-1,0,99)*THEATER.rake*ss(.3,-.05,f),ss(THEATER.r1+7,THEATER.r1+1,q))
  }
  const near=pads.get(cell(a,b));
  if(near)for(const p of near)t=mix(t,p.y,ss(8.6,5.6,Math.hypot(a-p.x,b-p.z)));
  if(q&&near)t=mix(t,level,ss(4.7,2.9,q[0]));
  if(Math.abs(a)<100){
    const[r,s,w]=off(RIFT,a,b),n=(n3(a*.16,3,b*.16)-.5)*4.4*Math.min(1,w/5)+(n3(a*.5,8,b*.5)-.5)*1.2;
    if(r<34){
      // one side dropped when it tore, and the lip is heaved up
      t+=(s>0?-1.7:.5)*ss(34,6,r)*k;
      if(r<w+4){const deep=5+31*ss(2.2,7,w);t-=deep*ss(w+.7,w*.42,r+n*.55)*k}
    }
  }
  // no sand through a floor: under a house the ground stays below it, and rises again outside its walls
  if(near)for(const p of near)t=Math.min(t,dry(a,b,p,p.w/2+.6,p.d/2+.6,p.y));
  t=Math.min(t,dry(a,b,YARD,12.9,5.6,26.5));
  t=Math.min(t,dry(a,b,LIBRARY,21.8,20.8,32.25));
  return t
}
// not to be grown over
const clear=(a,b)=>here(a,b)&&Math.hypot(a,b)<252;
const lane=(a,b)=>LANES.some(P=>off(P,a,b)[0]<3.2);
function lush(a,b){
  const d=Math.hypot(a,b);
  if(d<104||off(RIFT,a,b)[0]<11||lane(a,b)||Math.hypot(a-SQUARE[0],b-SQUARE[1])<SQUARE[2]+1)return 0;
  for(const e in TOPS)if(Math.hypot(a-TOPS[e][0],b-TOPS[e][1])<TOPS[e][2]+1)return 0;
  if(Math.hypot(a-THEATER.x,b-THEATER.z)<THEATER.r1+1||Math.hypot(a-STABLE[0],b-STABLE[1])<14||Math.abs(a-AVENUE[0])<7&&b<AVENUE[1]+2&&b>AVENUE[2]-8)return 0;
  {const[u,v]=onStair(a,b);if(Math.abs(u)<STAIR.w/2+2&&v>-2&&v<STAIR.n*STAIR.run+4)return 0}
  const l=pads.get(cell(a,b));
  if(l&&l.some(q=>Math.hypot(a-q.x,b-q.z)<6.6))return 0;
  return .62*ss(.4,.72,n3(a*.06,9,b*.06))
}

/* ---------- where the houses stand: on both sides of the lanes, facing them ---------- */
{
  const flat=(a,b)=>land(a,b,19.6,Math.hypot(a,b));
  // whatever the grand buildings need
  const free=(X,Z)=>Object.values(TOPS).every(q=>q==TOPS.serapis?Math.abs(X-q[0]-1)>28.5||Math.abs(Z-q[1])>28:Math.hypot(X-q[0],Z-q[1])>q[2]+6.5)&&Math.hypot(X-THEATER.x,Z-THEATER.z)>THEATER.r1+6
    &&!(Math.abs(X-AVENUE[0])<12.5&&Z<AVENUE[1]+8&&Z>AVENUE[2]-10)&&(([u,v])=>Math.abs(u)>STAIR.w/2+6||v<-4||v>STAIR.n*STAIR.run+7)(onStair(X,Z))&&Math.hypot(X-STABLE[0],Z-STABLE[1])>17&&(([u,v])=>Math.hypot(u,v-STAIR.n*STAIR.run-2)>17)(onStair(X,Z));
  LANES.forEach((P,i)=>{
    let left=6;
    for(let j=1;j<P.length;j++){
      const[A,B]=[P[j-1],P[j]],L=Math.hypot(B[0]-A[0],B[1]-A[1]),x=(B[0]-A[0])/L,z=(B[1]-A[1])/L;
      for(;left<L;left+=5.4)for(const s of[-1,1]){
        const id=HOUSES.length,X=A[0]+x*left-z*s*7.4,Z=A[1]+z*left+x*s*7.4,d=Math.hypot(X,Z);
        if(d<110||d>246||!free(X,Z))continue;
        const k=X<-20||off(RIFT,X,Z)[1]>0&&X<10&&Z>-140?'c':X>66?'r':'a',tall=k=='c'?1+Math.floor(hash(id,3)**1.3*3.6)+(hash(id,5)>.92?2:0):hash(id,3)<(k=='a'?.5:.3)?2:1;
        const[r,,w]=off(RIFT,X,Z);
        if(r<w+6.6||Math.hypot(X-SHIP[0],Z-SHIP[1])<11.5||Math.hypot(X-SQUARE[0],Z-SQUARE[1])<SQUARE[2]+5.2)continue;
        if(HOUSES.some(q=>Math.hypot(q.x-X,q.z-Z)<(k=='c'?10:10.6))||LANES.some(Q=>off(Q,X,Z)[0]<6.4))continue;
        // not next to one that stands much higher or lower
        const near=LANES.map(Q=>off(Q,X,Z)).filter(o=>o[0]<9).map(o=>19.6+hills(o[4],o[5],Math.hypot(o[4],o[5]))),lane=Math.max(...near),y=cl(flat(X,Z),lane+.4,lane+1.9);
        if(HOUSES.some(q=>Math.hypot(q.x-X,q.z-Z)<14&&Math.abs(q.y-y)>4.6))continue;
        HOUSES.push({i:id,x:X,z:Z,y,ry:Math.atan2(z*s,-x*s),rift:r-w,w:6.8+hash(id,1)*1.3,d:6.2+hash(id,2)*.8,k,n:RED?Math.min(3,tall):tall,lane:i})
      }
      left-=L
    }
  });
  // one broke in two and hangs over the edge
  HOUSES.push({i:HOUSES.length,x:-20,z:-153.5,y:flat(-27,-153)-.4,ry:PI/2,rift:0,w:7.6,d:6.6,k:'c',n:2,lane:2,over:1});
  for(const q of HOUSES){
    // how badly it was hit: 0 whole, 1 lost its roof, 2 half down
    const v=hash(q.i,7)+ss(30,4,q.rift)*.4-(RED?q.n>2?.4:q.n>1?.25:0:q.n>3?.3:0);
    if(Math.hypot(q.x-SHIP[0],q.z-SHIP[1])<17)q.hurt=2;
    else q.hurt=q.over?1:v>.98?2:v>.55?1:0;
    if(q.over)continue;
    for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){const c=cell(q.x+i*10,q.z+j*10);if(!pads.has(c))pads.set(c,[]);if(!pads.get(c).includes(q))pads.get(c).push(q)}
  }
}
const box=(w,h,d,x,y,z,c,e=.05,kd=47,ry=0)=>blk(k,w,h,d,x,y,z,c,0,ry,0,e,kd);
const ground=(a,b)=>H.kit.bed0(a,b);

/* ---------- things that lean: everything f makes is tilted with the house, what you bump into as well ---------- */
function leaning(m,R,f){
  const g={solids:new Map,lamps:[],plants:[],paved:[],domes:[]},o=k.o,I=m.clone().invert(),v=new T.Vector3,ry=Math.atan2(m.elements[8],m.elements[10]);
  k.o=m.clone();
  lend(g,small,f);
  k.o=o;
  const x=m.elements[12],z=m.elements[14];
  note((X,Y,Z)=>{v.set(X,Y,Z).applyMatrix4(I);return feel(g.solids,v.x,v.y,v.z)},x-R,x+R,z-R,z+R);
  for(const l of g.lamps){v.set(l.x,l.y,l.z).applyMatrix4(m);lamp(v.x,v.y,v.z,l.s,l.reach,l.c,l.k)}
  for(const p of g.plants){v.set(p.x,p.y,p.z).applyMatrix4(m);grow(p.kd,v.x,v.y,v.z,p.s,p.c,p.n,p.ry==null?p.ry:p.ry+ry)}
}
/* a plain wall with square openings from one point to another. ops: [how far along, width, height, sill]. top(u): how high it still
   stands at u metres along, in steps, as if whole courses fell out */
let trims=false; // true: only the timbers over the doors and windows, which are drawn when you are close
function wall([x0,z0],[x1,z1],y,h,ops,c,top){
  const L=Math.hypot(x1-x0,z1-z0),t=.5,ry=Math.atan2(z0-z1,x1-x0),s=new T.Shape,n=top?Math.round(L/.8):1,hs=[];
  for(let i=0;i<n;i++)hs.push(top?Math.max(.4,Math.round(Math.min(h,top((i+.5)*L/n))/.4)*.4):h);
  const over=(a,w,q)=>hs.every((v,i)=>(i+1)*L/n<a-w/2-.1||i*L/n>a+w/2+.1||v>q+.2);
  ops=ops.filter(([a,w,o,b=0])=>over(a,w,b+o)||!b).map(q=>[...q]).sort((a,b)=>a[0]-b[0]);
  s.moveTo(0,0);
  for(const[a,w,o,b]of ops){
    if(b){const p=new T.Path;p.moveTo(a-w/2,b);p.lineTo(a-w/2,b+o);p.lineTo(a+w/2,b+o);p.lineTo(a+w/2,b);p.closePath();s.holes.push(p);continue}
    if(over(a,w,o)){s.lineTo(a-w/2,0);s.lineTo(a-w/2,o);s.lineTo(a+w/2,o);s.lineTo(a+w/2,0)}
    else hs.forEach((v,i)=>{if((i+.5)*L/n>a-w/2&&(i+.5)*L/n<a+w/2)hs[i]=.01})
  }
  s.lineTo(L,0);
  for(let i=n-1;i>=0;i--){s.lineTo((i+1)*L/n,hs[i]);s.lineTo(i*L/n,hs[i])}
  s.closePath();
  if(trims){k.at(x0,y,z0,ry,()=>{for(const[a,w,o,b=0]of ops)if(over(a,w,b+o))box(w+.5,.24,t+.16,a,b+o+.1,0,WOOD,.03,50)});return}
  const g=new T.ExtrudeGeometry(s,{depth:t,bevelEnabled:false,curveSegments:1});
  g.translate(0,0,-t/2);
  put(k,g,tone(c,x0+z1+y,.05),40,x0,y,z0,0,ry,0);
  const cs=C(ry),sn=S(ry);
  note((X,Y,Z)=>{
    X-=x0;Z-=z0;Y-=y;
    const u=X*cs-Z*sn,v=X*sn+Z*cs;
    if(u<-.1||u>L+.1||Math.abs(v)>t/2+.1||Y<0||Y>hs[cl(Math.floor(u/L*n),0,n-1)])return false;
    return!ops.some(([a,w,o,b=0])=>Math.abs(u-a)<w/2-.1&&Y>b&&Y<b+o)
  },Math.min(x0,x1)-1,Math.max(x0,x1)+1,Math.min(z0,z1)-1,Math.max(z0,z1)+1)
}
// part 0: walls and roofs, seen from everywhere. 1: the rooms. 2: timbers, floors and trimmings, for when you are close
function house(q,part=0){
  const{w:W,d:D,i:id,hurt}=q,w=W/2,d=D/2,c=COLORS[q.k][id%4],h=3.5,n=hurt==2?1:q.n,flat=q.k!='r'&&!(RED&&n>1&&hash(id,17)<.85);
  // it leans toward the crack
  const lean=q.over?.3:hurt==2?.09:.012+.07*ss(20,3,q.rift),e=off(RIFT,q.x,q.z),to=sg=e[1]>0?1:-1;
  const m=new T.Matrix4().makeRotationZ(-sg*lean*-1).setPosition(q.x,q.y,q.z).multiply(new T.Matrix4().makeRotationY(q.ry));
  leaning(m,8,()=>{
    if(part==1){M.size(true);inside(q,w,d,h,n);M.size(small);return}
    const near=trims=part==2;
    if(near&&q.k=='c')for(const s of[-1,1]){
      if(s<0)box(W+.56,.7,.06,0,.55,-d-.26,PUNIC,.01);else for(const[a,b]of[[-w-.28,-1.68],[-.12,w+.28]])box(b-a,.7,.06,(a+b)/2,.55,d+.26,PUNIC,.01);
      box(.06,.7,D+.5,s*(w+.26),.55,0,PUNIC,.01)
    }
    if(!near){
      // the stone under it goes down as far as the ground does
      const F=frame(q.x,q.z,q.y,q.ry);let low=0;
      for(const a of[-1,1])for(const b of[-1,1])low=Math.min(low,ground(...F.to(a*(w+.45),b*(d+.45)))-q.y);
      const h=q.deep=Math.max(3.2,.8-low);
      blk(k,W+.9,h+.2,D+.9,0,.05-h/2,0,SAND,0,0,0,.08);block(0,0,W+.9,D+.9,-h,.15)
    }
    if(near&&!q.over){ // front steps, from the door down to the street
      const F=frame(q.x,q.z,q.y,q.ry),z0=d+(q.k=='r'&&!hurt&&n<2&&id%2?2.25:.45);
      for(let i=1;i<9;i++){
        const z=z0+i*.36-.18,y=.15-i*.27,g=ground(...F.to(-.9,z))-q.y;
        if(y<g+.04)break;
        const b=Math.min(g,y-.3)-.5;
        blk(k,2.1,y-b,.4,-.9,(y+b)/2,z,PALE,0,0,0,.04);block(-.9,z,2.1,.4,b,y)
      }
    }
    const jag=s=>hurt?u=>{const v=n3(u*.5+s*9,id*3.1,s);return hurt==2?.4+v*4.2*(s==2||s==3?1:.5):h*(.62+v*.75)}:null;
    for(let f=0;f<n;f++){
      const y=.15+f*(h+.3),last=f==n-1,t=s=>last?jag(s):null,C2=f&&q.k!='c'?PLASTER:c;
      // Carthage turned a blank wall to the street, with narrow windows high up
      const slim=q.k=='c',win=slim?.7:1;
      wall([-w,d],[w,d],y,h,f?[[w-1.6,win,1.2,1.1],[w+1.6,win,1.2,1.1]]:slim?[[w-.9,1.5,2.5]]:[[w-.9,1.5,2.5],[W-1.5,1,1.1,1.2]],C2,t(0));
      wall([w,d-.25],[w,-d+.25],y,h,[[d,1,1.1,1.3]],C2,t(1));
      wall([w,-d],[-w,-d],y,h,[[W*.3,1,1.1,1.3]],C2,t(2));
      wall([-w,-d+.25],[-w,d-.25],y,h,[[d,1,1.1,1.3]],C2,t(3));
      if(last){if(!hurt&&!near){box(W+.6,.3,D+.6,0,y+h+.15,0,C2);block(0,0,W+.6,D+.6,y+h,y+h+.3)}}
      else if(near){
        // a floor with a way up in the corner
        const X=-w+2.1,Z=-d+2.1;
        for(const[a,b,e,g]of[[X,w+.3,-d-.3,Z],[-w-.3,w+.3,Z,d+.3],[-w-.3,-w+.25,-d-.3,Z],[-w+.25,X,-d-.3,-d+.25]]){
          box(b-a,.3,g-e,(a+b)/2,y+h+.15,(e+g)/2,WOOD,.02,50);
          block((a+b)/2,(e+g)/2,b-a,g-e,y+h,y+h+.3)
        }
        for(const e of[0,.6])k.st([-w+.6+e,y,-d+1.5],[-w+.6+e,y+h+1,-d+.7],.05,WOOD,5);
        for(let i=1;i<8;i++)k.st([-w+.6,y+i*.5,-d+1.5-i*.088],[-w+1.2,y+i*.5,-d+1.5-i*.088],.035,WOOD,4)
      }
    }
    const y=.15+n*(h+.3);
    if(!near&&q.k=='a'&&!hurt&&flat)for(const[a,b,e,g]of[[0,d+.42,W+1.1,.5],[0,-d-.42,W+1.1,.5],[w+.42,0,.5,D+.4],[-w-.42,0,.5,D+.4]])box(e,.34,g,a,y+.02,b,PALE,.12); // the hollow cornice of Egypt, simplified
    if(!near&&q.k=='a'&&!hurt&&flat&&id%2){
      box(1.5,1.5,1.5,w-1.3,y+.7,-d+1.3,c,.06);
      box(1.9,.2,1.9,w-1.3,y+1.6,-d+1.1,PALE);
      box(1.1,.8,.1,w-1.3,y+.9,-d+2.06,DARK,.02);
      block(w-1.3,-d+1.3,1.5,1.5,y,y+1.6)
    } // it catches the wind for the rooms below
    if(near&&q.k=='c'&&!hurt&&flat&&id%3==0){ // shade on the roof, where they slept in summer
      const c=[WINE,OCHRE,TEAL][id%9/3|0];
      for(const a of[-1,1])for(const b of[-1,1])k.st([a*(w-.7),y,b*(d-.8)],[a*(w-.7),y+2.3,b*(d-.8)],.07,WOOD,5);
      for(let i=0;i<5;i++)box((W-1)/5-.02,.07,D-1.2,(i-2)*(W-1)/5,y+2.34+(i%2)*.03,0,i%2?PLASTER:c,.02,47)
    }
    if(near&&q.k=='r'&&!hurt&&n<2&&id%2){
      for(const s of[-1,1])column(k,-.9+s*1.15,.1,d+1.3,.17,2.9);
      box(3.1,.3,1.9,-.9,3.1,d+1.05,PALE);
      block(-.9,d+1.05,3.1,1.9,2.95,3.25);
      box(3.4,.3,2,-.9,.02,d+1.25,PALE)
    }
    trims=false;
    if(!hurt&&!near){
      if(flat)for(const s of[-1,1]){box(W+.62,.6,.3,0,y+.28,s*(d+.17),c);box(.3,.56,D+.1,s*(w+.17),y+.26,0,c)}
      else H.kit.roof(k,W+1.1,D+.6,y-.02,1.9,{wall:c})
    }
  })
}

/* what they left behind. No words anywhere: a table half laid, a packed chest by the door, a toy ship */
const loaf=(x,y,z,i)=>k.sp(.17,x,y+.08,z,tone('#b9793f',i),0,1.5,.7,1,small?6:10);
const toy=(x,y,z,ry,c)=>k.at(x,y,z,ry,()=>{
  k.sp(.3,0,.12,0,WOOD,0,.5,.45,1.4,8);
  k.st([0,.15,0],[0,.8,0],.02,WOOD,5);
  const g=new T.PlaneGeometry(.42,.42,1,1);
  for(const f of[0,PI])put(k,g.clone(),c,47,0,.5,f?-.03:.03,0,f,0)
});
const sandals=(x,y,z,ry)=>k.at(x,y,z,ry,()=>{for(const e of[-1,1]){box(.13,.05,.34,e*.12,.03,e*.05,'#8a5a34',.02);box(.15,.04,.05,e*.12,.09,.08+e*.05,WINE,.01)}});
const jars=(x,y,z,a,b,id)=>H.kit.amphorae(k,x,y,z,a,b,id,.85);
const LEFT=[
  (w,d,y)=>{ // supper for four, one stool knocked over
    M.table(k,.6,y,-.4,1.6,2.2,.85,WOOD);
    for(const e of[-1,1]){M.stool(k,.6,y,-.4+e*1.6,WINE);M.plate(k,.6,y+.85,-.4+e*.8)}
    M.stool(k,-.8,y,-.4,TEAL);M.cup(k,.9,y+.85,-.1);loaf(.5,y+.85,-.4,1);
    k.at(1.95,y+.3,.4,.7,()=>{const o=k.o;k.o=o.clone().multiply(k.m(0,0,0,0,0,PI/2));M.stool(k,0,-.3,0,TEAL);k.o=o})
  },
  (w,d,y)=>{ // packed, and standing by the door
    k.at(-w+2.3,y,d-1.3,.3,()=>{box(1.3,.7,.8,0,.35,0,'#8a6a4a',.05,50);for(const e of[-1,1])box(.1,.74,.84,e*.4,.36,0,'#7f8a6a',.02,52)});
    block(-w+2.3,d-1.3,1.3,.8,y,y+.75,.3);
    H.kit.sack(k,-w+3.6,y,d-1.1,1,4);H.kit.sack(k,-w+3.2,y,d-1.9,.8,7);
    sandals(-w+1.1,y,d-1.2,.2);sandals(-w+1.6,y,d-1.9,-.2);
    M.bed(k,w-1.3,y,-d+1.7,0,1.5,2.3,OCHRE,false)
  },
  (w,d,y)=>{ // the loom, with the cloth half done
    const x=.9,z=-d+1.1;
    for(const e of[-1,1])k.st([x+e*1.1,y,z],[x+e*1.1,y+2.5,z-.3],.07,WOOD,6);
    k.st([x-1.25,y+2.4,z-.28],[x+1.25,y+2.4,z-.28],.08,WOOD,6);k.st([x-1.2,y+.5,z-.05],[x+1.2,y+.5,z-.05],.05,WOOD,6);
    for(let i=0;i<(small?8:18);i++){const u=x-.9+i*1.8/(small?7:17);k.st([u,y+.35,z+.02],[u,y+2.35,z-.2],.012,'#d9c79c',3);k.sp(.05,u,y+.33,z+.02,CLAY,0,1,1.3,1,5)}
    for(let i=0;i<4;i++)put(k,hewn(1.9,.26,.05,.01),[ROSE,OCHRE,SKY,PLASTER][i],47,x,y+2.2-i*.25,z-.22+i*.025,-.11);
    M.stool(k,x,y,z+1,ROSE);
    for(let i=0;i<5;i++)k.sp(.16,x+1.6+(i%2)*.3,y+.14+(i>3?.24:0),z+.2+i*.16,[ROSE,SKY,OCHRE,TEAL,WINE][i],0,1,1,1,7);
    block(x,z,2.4,.5,y,y+2.5)
  },
  (w,d,y)=>{ // a child's room: a toy fleet on its way across the floor
    M.bed(k,w-1.1,y,-d+1.4,0,1.1,1.7,SKY,false);M.bed(k,w-2.8,y,-d+1.4,0,1.1,1.7,ROSE,false);
    toy(-.6,y,.4,.5,WINE);toy(.1,y,1,.7,OCHRE);toy(-1.3,y,-.3,.4,SKY);
    k.sp(.17,1.4,y+.17,1.3,ROSE,0,1,1,1,10);sandals(-w+1.1,y,d-1.2,.1)
  },
  (w,d,y)=>{ // the baker: the last bread never came out of the oven
    const x=w-1.5,z=-d+1.4;
    put(k,sweep([[1.25,0],[1.25,.7],[1.1,1.3],[.6,1.8],[0,1.95]],0,TAU,small?10:18,{round:1}),CLAY,47,x,y,z);
    box(.9,.75,.5,x,y+.98,z+1.03,DARK,.05);box(1.2,.16,.7,x,y+.55,z+1.15,SAND,.03);
    for(let i=0;i<3;i++)loaf(x-.28+i*.28,y+.63,z+1.3,i);
    post(x,z,1.25,y,y+1.7);lamp(x,y+1,z+1.5,1.2,5,EMBER,1.2);
    M.table(k,-.9,y,-d+1.2,2.4,1.1,.9,WOOD);for(let i=0;i<7;i++)loaf(-1.8+i%4*.6,y+.9,-d+1+(i>>2)*.4,i+3);
    H.kit.sack(k,-w+1,y,-d+1,1.1,2)
  },
  (w,d,y)=>{ // the potter: rows of jars, half of them on the floor
    M.table(k,-.2,y,-d+1,3.4,.9,.8,WOOD);for(let i=0;i<4;i++)H.kit.amphora(k,-1.5+i*.75,y+.8,-d+1,.5,i,0);
    put(k,sweep([[.55,0],[.55,.12],[.12,.14],[.12,.6],[.5,.62],[.5,.72],[0,.72]],0,TAU,small?8:16),STONE,47,1.6,y,.5);k.sp(.2,1.6,y+.8,.5,CLAY,0,1,.8,1,8);
    M.stool(k,1.6,y,1.5,OCHRE);
    for(let i=0;i<9;i++){const a=hash(i,3)*TAU,r=hash(i,4)*1.3;blk(k,.22,.05,.18,-1+S(a)*r,y+.05,.3+C(a)*r,CLAY,hash(i,5)*.4,a,.2,.02,47)}
  },
  (w,d,y)=>{ // the fisher: a net over the wall, the catch still in the basket
    for(let i=0;i<9;i++)k.st([-1.6+i*.4,y+2.5,-d+.32],[-1.7+i*.42,y+.6,-d+.7],.018,'#b99a64',3);
    for(let i=0;i<6;i++)k.st([-1.7,y+.7+i*.34,-d+.68-i*.06],[1.8,y+.6+i*.36,-d+.7-i*.06],.018,'#b99a64',3);
    put(k,sweep([[.3,0],[.5,.45],[.44,.45],[.28,.08],[0,.08]],0,TAU,12),'#b99a64',47,1.7,y,.4);
    for(let i=0;i<4;i++)H.kit.fishy(k,1.6+i*.08,y+.36,.25+i*.1,.8,['#9fb8c4','#c4a878'][i%2],i);
    H.kit.coil(k,-w+1.1,y,-d+1.1,.5,3);k.st([w-.5,y,-d+.6],[w-.6,y+2.8,-d+.4],.04,WOOD,5);M.stool(k,.7,y,.9,SKY);sandals(-w+1.2,y,d-1.3,.3)
  }];
// the floors of Carthage: red mortar with white chips in it, and the sign of Tanit by the door
function punic(x,y,z){
  const c='#f6efe0',t=(X,Z)=>{const g=new T.PlaneGeometry(.07,.07);g.rotateX(-PI/2);put(k,g,c,47,X,y+.012,Z,0,.4)};
  if(!small)for(let i=-6;i<7;i++)for(let j=-5;j<3;j++)if(Math.abs(i)>1||j<-1)t(x+i*.42+(j&1)*.2,z+j*.5);
  const f=(w,l,X,Z,r=0)=>{const g=new T.PlaneGeometry(w,l);g.rotateX(-PI/2);put(k,g,c,47,X,y+.014,Z,0,r)};
  f(.07,.72,x-.2,z+.25,.42);f(.07,.72,x+.2,z+.25,-.42);f(.76,.07,x,z+.56);f(.9,.07,x,z-.1);
  const g=new T.RingGeometry(.12,.19,14);g.rotateX(-PI/2);put(k,g,c,47,x,y+.014,z-.32)
}
function inside(q,w,d,h,n){
  const id=q.i,y=.16,f=()=>{
    const g=new T.PlaneGeometry(w*2-.5,d*2-.5);
    g.rotateX(-PI/2);
    put(k,g,q.k=='c'?PUNIC:q.hurt?SAND:'#c9a57a',q.k=='c'?47:44,0,y,0);
    if(q.k=='c')punic(-.9,y,d-1.6);
    LEFT[id%LEFT.length](w,d,y);
    if(id%3)jars(-w+.9,y,.2,1,2,id);
    if(!q.hurt)lantern(k,.9,y+h-.04,-.6,.12,EMBER,9,.3);
    for(let e=1;e<n;e++){
      const Y=y+e*(h+.3);
      if(e%2==0){LEFT[(id+e*2)%LEFT.length](w-.2,d,Y);continue}
      M.bed(k,w-1.4,Y,-d+1.7,0,1.5,2.3,[NAVY,WINE,TEAL][id%3],false);M.cupboard(k,-w+1.5,Y,d-.4,PI,1.4,1.9);M.stool(k,0,Y,.6,ROSE);toy(-1,Y,1.2,1,OCHRE)
    }
  };
  if(q.hurt){
    f();
    if(q.over)return;
    rubble(k,w*.4,d*.45,small?3:6,1.4,.45,y);
    for(let i=0;i<3;i++)k.st([-w+hash(i,id)*2*w,y+.1,-d+.6+hash(id,i)*2],[-w+1+hash(i,id+5)*(2*w-2),y+.2+i*.7,d-.6],.1,WOOD,6);
    for(let i=0;i<4;i++)grow(['fern','anem','tubes','fanc'][(i+id)%4],(hash(i,id+2)-.5)*(2*w-1.6),y,(hash(i,id+3)-.5)*(2*d-1.6),.8+hash(i,id)*.5,['#7fa84a','#ff7fa6','#b98cff','#ffc04d'][(i+id)%4])
  }else M.inside(k,f,.3)
}

/* ---------- the lanes: slabs on the ground, torn up near the crack ---------- */
function paving(P,id){
  const V=P.map(q=>new T.Vector3(q[0],0,q[1])),cu=new T.CatmullRomCurve3(V),N=Math.round(cu.getLength()/2.3),Q=cu.getSpacedPoints(N);
  for(let i=1;i<=N;i++)for(const s of[-1,1]){
    const a=Q[i-1],b=Q[i],l=a.distanceTo(b),ry=Math.atan2(b.x-a.x,b.z-a.z),x=(a.x+b.x)/2+C(ry)*s*1.15,z=(a.z+b.z)/2-S(ry)*s*1.15;
    if(Math.hypot(x,z)<101.5)continue;
    const[r,,w]=off(RIFT,x,z),v=ss(15,2,r-w),q=hash(i+id*50,s+3);
    if(r<w+1||q<.06+v*.35)continue;
    const y=ground(x,z),px=ground(x+S(ry),z+C(ry))-ground(x-S(ry),z-C(ry)),pz=ground(x+C(ry),z-S(ry))-ground(x-C(ry),z+S(ry)),j=(e,m)=>(hash(i+e,id*9+s)-.5)*m;
    if(Math.hypot(px,pz)>1.9)continue;
    blk(k,2.15,.5,l*.97,x,y-.06+v*Math.abs(j(1,1.1)),z,q>.5?PALE:SAND,-Math.atan(px/2)+j(2,.05+v*.6),ry+j(3,.05+v*.4),Math.atan(pz/2)+j(4,.05+v*.6),.06)
  }
}

/* ---------- what people dropped when they ran, and what has grown since ---------- */
function cart(x,z,ry,tip){
  leaning(new T.Matrix4().makeRotationY(ry).setPosition(x,ground(x,z)+(tip?.75:.72),z).multiply(new T.Matrix4().makeRotationZ(tip)),3,()=>{
    box(1.5,.12,2.6,0,.1,0,WOOD,.03,50);
    for(const s of[-1,1]){
      box(.1,.5,2.6,s*.72,.38,0,WOOD,.03,50);
      k.add(new T.TorusGeometry(.62,.07,6,small?12:20),WOOD,0,k.m(s*.95,0,-.2,0,PI/2),50);
      for(let i=0;i<4;i++)k.st([s*.95,S(i*PI/4)*.6,-.2+C(i*PI/4)*.6],[s*.95,-S(i*PI/4)*.6,-.2-C(i*PI/4)*.6],.035,WOOD,4)
    }
    k.st([-.95,0,-.2],[.95,0,-.2],.07,WOOD,6);for(const s of[-1,1])k.st([s*.45,.1,1.2],[s*.4,.05,3.1],.06,WOOD,5);
    block(0,0,1.7,2.7,-.3,.65)
  });
  for(let i=0;i<4;i++){const a=x+C(ry)*(1.4+hash(i,x)*1.6)*Math.sign(-tip||1),b=z+(hash(i,z)-.5)*3;H.kit.amphora(k,a,ground(a,b)+.05,b,.8+hash(i,3)*.3,i,1)}
}
function dropped(){
  for(const[x,z,ry,tip]of[[-33,-122,.7,1.2],[-74,-140.5,1.9,-.15],[-104,-126,1.8,1.35],[40,-122,-.5,-1.25],[84,-127,1.5,.1],[54,-166,.3,1.5],[-66,-172,.2,-1.3],[131,-104,-.9,1.2]])cart(x,z,ry,tip);
  for(const q of HOUSES){
    if(q.over)continue;
    const F=frame(q.x,q.z,q.y,q.ry);
    if(q.i%3==0){const[x,z]=F.to(q.w/2-.8,q.d/2+1);H.kit.amphorae(k,x,ground(x,z)-.02,z,2,1,q.i,.9)}
    if(q.i%5==1){const[x,z]=F.to(1.6+hash(q.i,8),q.d/2+2);sandals(x,ground(x,z)+.03,z,hash(q.i,9)*6)}
  }
}
// how low the ground gets right around a spot, so nothing that grows on a slope floats
const foot=(x,z)=>Math.min(ground(x+.6,z),ground(x-.6,z),ground(x,z+.6),ground(x,z-.6),ground(x,z))-.06;
function growth(){
  for(const q of HOUSES){
    const F=frame(q.x,q.z,q.y,q.ry);
    for(let i=0;i<(small?1:4);i++){
      const e=hash(q.i,i+20),s=i%2?1:-1,[x,z]=i<2?F.to(s*(q.w/2+1+e*.8),(hash(i,q.i)-.6)*q.d):F.to((hash(i,q.i)-.2)*q.w*.6,-(q.d/2+1+e*.7)*(i%3?1:1));
      if(off(RIFT,x,z)[0]<off(RIFT,x,z)[2]+3)continue;
      H.kit.sprig(x,foot(x,z),z,hash(q.i,i+30),hash(i,q.i+40),1.1)
    }
  }
  // the lip and the walls of the crack are full of it
  for(let i=0;i<(small?30:110);i++){
    const t=hash(i,51)*(RIFT.length-2),j=Math.floor(t),A=RIFT[j],B=RIFT[j+1],u=t-j,s=i%2?1:-1,w=mix(A[2],B[2],u)+1.5+hash(i,52)*3,d=Math.hypot(B[0]-A[0],B[1]-A[1]),x=mix(A[0],B[0],u)-(B[1]-A[1])/d*s*w,z=mix(A[1],B[1],u)+(B[0]-A[0])/d*s*w;
    if(Math.hypot(x,z)<104||HOUSES.some(q=>Math.hypot(q.x-x,q.z-z)<5.5))continue;
    H.kit.sprig(x,foot(x,z),z,hash(i,53),hash(i,54),1.3)
  }
}

/* ---------- the bridge over the crack. Its middle fell in ---------- */
function bridge(){
  const A=[-14.5,-142],B=[3.5,-145],y=Math.max(ground(-18,-141.5),ground(7,-146))+.4;
  for(const[e,[x,z]]of[[1,A],[-1,B]]){
    // stones that step out over the drop, each row a little further
    for(let j=0;j<4;j++)for(let i=0;i<3;i++){
      const L=5.6-j*1.15-hash(i,j+e)*.9;
      blk(k,L,.78,1.62,x-e*3+e*L/2,y-.36-j*.76,z+(i-1)*1.66,j?STONE:PALE,0,0,-e*(.02+hash(i,j)*.03),.07)
    }
    block(x-e*1,z,5,5,y-3.4,y+.05);
    for(const s of[-1,1])for(let i=0;i<4;i++){if(i==3&&s*e>0)continue;blk(k,1.15,1,.5,x-e*2.5+e*i*1.25,y+.5,z+s*2.3,PALE,0,hash(i,s)*.12,0,.06)}
    for(const s of[-1,1]){blk(k,1.1,2,1.1,x-e*3.6,y+.7,z+s*2.4,PALE);block(x-e*3.6,z+s*2.4,1.1,1.1,y-1,y+1.7)}
  }
  // the span, wedged between the walls further down, and what fell to the bottom
  const X=-4.5,Z=-144,Y=y-11;
  leaning(new T.Matrix4().makeRotationZ(.36).setPosition(X,Y,Z),9,()=>{
    for(let i=0;i<5;i++)for(let j=0;j<3;j++)if((i*3+j)%7!=3)blk(k,1.75,.8,1.6,(i-2)*1.8,hash(i,j)*.16,(j-1)*1.66,j%2?PALE:STONE,0,hash(j,i)*.05);
    for(let i=1;i<4;i++)blk(k,1.2,1,.5,(i-2)*1.8,.9,2.2,PALE);
    block(0,0,9,5,-.4,.45)
  });
  for(let i=0;i<9;i++){const x=X+(hash(i,3)-.5)*5,z=Z+(hash(i,4)-.5)*13;blk(k,1.7,.9,1.5,x,ground(x,z)+.2,z,STONE,hash(i,5)*1.4,hash(i,6)*6,hash(i,7)*.8,.08)}
}
/* ---------- deep in the crack: a vein of the same light that runs through Atlantis ---------- */
function vein(){
  const P=RIFT.slice(1,-1).map(q=>new T.Vector3(q[0],0,q[1])),Q=new T.CatmullRomCurve3(P).getSpacedPoints(46);
  const L=Q.map((p,i)=>[p.x+S(i*1.3)*1,0,p.z+C(i*1.7)*1]).map(p=>[p[0],ground(p[0],p[2])+.22,p[2]]);
  // broken in three, as the rock slid over it
  for(const[a,b]of[[0,15],[18,31],[33,46]])light(k,L.slice(a,b),.3,{fade0:5,fade1:5});
  for(let i=2;i<45;i+=small?7:4){
    const[x,y,z]=L[i],e=i%8<4?1:-1;
    for(let j=0;j<3;j++)shard(k,x+e*(1+j*.5),y+.5+(j==1?.5:0),z+(j-1)*.7,.24+(j==1?.16:0),1.3+hash(i,j)*1.7,hash(j,i)*.7-.35,-e*.35);
    lamp(x+e,y+1.6,z,7,15,AQUA,3)
  }
  for(let i=0;i<(small?10:26);i++){
    const[x,y,z]=L[Math.floor(hash(i,1)*46)],a=hash(i,2)*TAU;
    blk(k,1+hash(i,3)*1.6,.9+hash(i,4),1+hash(i,5)*1.4,x+S(a)*2.6,ground(x+S(a)*2.6,z+C(a)*2.6)+.2,z+C(a)*2.6,WET,a,a*2,a*.7,.2,47)
  }
}
/* ---------- the square with the well, by the bridge ---------- */
function square(){
  const[X,Z,R]=SQUARE,g=(x,z)=>ground(X+x,Z+z);
  for(let i=-5;i<5;i++)for(let j=-5;j<5;j++){
    const x=i*2+1,z=j*2+1,q=hash(i+9,j+9);
    if(Math.hypot(x,z)>R-.4||X+x<AVENUE[0]+5.5||q<.07||lane(X+x,Z+z))continue;
    const v=q>.8?.35:.05;
    blk(k,1.96,.5,1.96,X+x,g(x,z)-.05+v*.3,Z+z,q>.5?PALE:SAND,Math.atan((g(x,z+1)-g(x,z-1))/2)+(hash(i,j)-.5)*v,0,-Math.atan((g(x+1,z)-g(x-1,z))/2)+(hash(j,i)-.5)*v,.06)
  }
  const y=g(0,0)+.2;
  // the well, its bucket still on the rope
  put(k,sweep([[1.5,-.8],[1.5,.95],[1.62,.95],[1.62,1.15],[1.05,1.15],[1.05,-.7],[0,-.7]],0,TAU,small?12:24),PALE,40,X,y,Z);
  post(X,Z,1.6,y-1,y+1.1);
  for(const s of[-1,1])k.st([X+s*1.3,y+1,Z],[X+s*1.15,y+3.3,Z],.11,WOOD,7);
  k.st([X-1.4,y+3.1,Z],[X+1.4,y+3.1,Z],.09,WOOD,7);k.st([X+.1,y+3.1,Z],[X+.1,y+1.6,Z],.025,'#b99a64',4);
  put(k,sweep([[.2,0],[.28,.42],[.24,.42],[.18,.04],[0,.04]],0,TAU,10),WOOD,50,X+.1,y+1.2,Z);
  // a little shrine. Two of its four columns let go
  const sx=X+2,sz=Z-7.2,sy=g(2,-7.2);
  blk(k,5,1.6,4.2,sx,sy-.3,sz,PALE);block(sx,sz,5,4.2,sy-1,sy+.5);
  for(const[a,b,c]of[[-1.8,-1.4,1],[1.8,-1.4,1],[-1.8,1.4,1],[1.8,1.4,.35]])column(k,sx+a,sy+.5,sz+b,.26,3.4,{cut:c});
  leaning(new T.Matrix4().makeRotationFromEuler(new T.Euler(.1,0,-.09)).setPosition(sx-.1,sy+4,sz),5,()=>{
    blk(k,4.9,.45,4.1,0,.2,0,PALE);
    H.kit.roof(k,4.7,3.8,.4,1.1,{wall:PLASTER});
    block(0,0,4.9,4.1,0,.5)
  });
  put(k,sweep([[.5,0],[.42,.2],[.2,.5],[.26,1],[.55,1.2],[.5,1.25],[0,1.05]],0,TAU,small?10:18,{round:1}),GOLD,43,sx,sy+.5,sz-.4);lamp(sx,sy+2.1,sz-.4,2.5,9,EMBER,1.6);
  // stalls and baskets, knocked over on market day
  for(const[a,r,c,l]of[[2.4,6.5,ROSE,0],[3.9,6.6,SKY,1.35],[5.2,6.4,OCHRE,.25]]){
    const x=S(a)*r,z=C(a)*r;
    leaning(new T.Matrix4().makeRotationY(a).setPosition(X+x,g(x,z)+(l>1?.9:.2),Z+z).multiply(new T.Matrix4().makeRotationX(l)),3,()=>{
      M.table(k,0,0,0,2.4,1.1,.9,WOOD);
      for(const s of[-1,1])k.st([s*1.2,0,.5],[s*1.2,2.3,.5],.06,WOOD,5),k.st([s*1.2,0,-.5],[s*1.2,2.6,-.5],.06,WOOD,5);
      for(let i=0;i<5;i++)put(k,hewn(.52,.06,1.6,.02),i%2?PLASTER:c,47,-1.04+i*.52,2.46,0,.28)
    });
    for(let i=0;i<5;i++){const u=x*.8+hash(i,a)*2-1,v=z*.8+hash(a,i)*2-1;k.sp(.14,X+u,g(u,v)+.3,Z+v,[CLAY,OCHRE,'#7fa84a'][i%3],0,1,1,1,7)}
  }
  jars(X-6.4,g(-6.4,-3)+.15,Z-3,2,3,5)
}
/* ---------- the crack runs on through the three streets of the town: a dark tear, with the paving heaved up along it ---------- */
function streets(){
  const P=H.PLAN;
  for(const[r0,r1,y,a0,id]of[[101,84.5,P.high,.262,1],[82,67.6,P.street,.24,2],[65.2,47.6,P.quay,.215,3]]){
    const n=9,p=[],u=[],nn=[],ix=[],L=[];
    for(let i=0;i<=n;i++){const r=mix(r0,r1,i/n),a=PI-a0+(hash(i,id)-.5)*.034,w=(id==1?.75:.5)*(1-.45*i/n)*(.6+hash(id,i)*.8)*(id==3&&i==n?.1:1);L.push([a,r,w])}
    L.forEach(([a,r,w],i)=>{for(const e of[-1,1]){const x=S(a)*r+C(a)*e*w,z=C(a)*r-S(a)*e*w;p.push(x,y+.035,z);nn.push(0,1,0);u.push(x,z)}if(i){const q=i*2;ix.push(q-2,q-1,q,q,q-1,q+1)}});
    // both ways round: it is seen from above only, but the turn differs
    const g=geom(p,nn,u,ix);
    {const[A,B,D]=[ix[0],ix[1],ix[2]].map(i=>[p[i*3],p[i*3+2]]);if((B[0]-A[0])*(D[1]-A[1])-(B[1]-A[1])*(D[0]-A[0])>0)g.setIndex(ix.flatMap((v,i)=>i%3?[]:[ix[i],ix[i+2],ix[i+1]]))}
    put(k,g,'#0d1a1c',47);
    L.forEach(([a,r,w],i)=>{
      if(!i||i==n)return;
      for(const e of[-1,1]){
        const q=hash(i*2+e,id+4);
        if(q<.2)continue;
        const s=1.1+q*.9,o=w+s*.46;
        blk(k,s,.3,1.5+q*.5,S(a)*r+C(a)*e*o,y+.1+q*.16,C(a)*r-S(a)*e*o,q>.6?PALE:SAND,(q-.5)*.2,a+q*.4,-e*(.16+q*.2),.05)
      }
    })
  }
}

HARBOR.more.push(function*(o){
  small=o.small;
  const run=function*(n,p,r,f,see){k=o.open(n,p,r,see);f();yield o.part()};
  // a few houses at a time, so there are few things to draw
  const G=new Map;
  for(const q of HOUSES){const c=q.lane+':'+Math.round(q.x/40);if(!G.has(c))G.set(c,[]);G.get(c).push(q)}
  for(const L of G.values()){
    const x=L.reduce((t,q)=>t+q.x,0)/L.length,z=L.reduce((t,q)=>t+q.z,0)/L.length;
    yield*run('village',[x,30,z],Math.max(...L.map(q=>Math.hypot(q.x-x,q.z-z)))+12,()=>{for(const q of L)house(q)});
    yield*run('village trimmings',[x,30,z],Math.max(...L.map(q=>Math.hypot(q.x-x,q.z-z)))+8,()=>{for(const q of L)house(q,2)},75)
  }
  for(const q of HOUSES)if(q.hurt<2)yield*run('village rooms',[q.x,q.y+3,q.z],8,()=>house(q,1),34);
  for(const[i,P]of LANES.entries()){const[x,z]=[0,1].map(e=>P.reduce((t,q)=>t+q[e],0)/P.length);yield*run('lanes',[x,28,z],Math.max(...P.map(q=>Math.hypot(q[0]-x,q[1]-z)))+3,()=>paving(P,i),130)}
  yield*run('dropped things',[0,28,-140],130,dropped,150);
  growth();
  yield*run('broken bridge',[-4,22,-144],16,bridge,200);
  yield*run('vein',[-18,0,-165],62,vein,170);
  yield*run('village square',[SQUARE[0],26,SQUARE[1]],14,square,170);
  yield*run('cracked streets',[18,14,-75],30,streets,170)
});
return H.land={land,lush,clear,HILLS,RIFT,LANES,SQUARE,SHIP,HOUSES,TOPS,STAIR,THEATER,AVENUE,STABLE,ground,off,leaning:(o,m,R,f)=>{k=o.kit();small=o.small;leaning(m,R,f)}}
})();
