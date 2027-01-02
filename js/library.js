/* The great library of Atlantis: a round hall of books three galleries high under one great dome, with four wings. Load after masonry.js.
   One global: LIBRARY. Everything is in the library's own space: 0,0 is the middle, the floor is 0, the front looks along +z at the temple.
   Floors of the round hall: 0, UP, 2*UP, and the walk under the windows at 3*UP. The archive is below, at LOW: go down the well of light.
   Each wing has two floors and a terrace on its roof. A wing is made in a space of its own: it runs along +z, from the round hall outward.
   Five of the twenty fragments (js/parts.js) are in here. */
const LIBRARY=(()=>{
const{T,PI,TAU,S,C,hash,STONE,PALE,DARK,GOLD,AQUA,EMBER,frame,within,note,post,block,sweep,archWall,put,tone,blk,column,rubble,lamp,grow,shard,brazier,light,glowRing,cornice,bandRing,mural,
  stand,jar,chest,scrolls,lantern,planet,telescope,tilt,angle}=ATLANTIS.kit,K=ATLANTIS.kit,M=MASONRY;
const{NAVY,WINE,TEAL,WOOD,inside,wall,floor,ring,dome,spike,rail,roundRail,pillar,band,shelf,sconce,chandelier,box,turn,turnAt,table,bench,stool,cup,carpet,banner,bed,chair,cupboard,disc,trim,causeway,glowRingAt}=M;
const R=19.6,UP=7.5,TOP=29,LOW=-7.6,IN=12.6,WELL=3.2,END=38,PAPER='#e6d9b0';
let small=false,hold=[];

/* ---------- the round hall ---------- */
// how far this direction is from the nearest of the four wings, and from the nearest window under the dome, in metres along the wall
const toWing=a=>Math.abs(((a/PI*2)%1+1.5)%1-.5)*PI/2*R;
const toWindow=a=>Math.abs(((a/TAU*24)%1+1.5)%1-.5)*TAU/24*R;
function drum(k){
  const seg=96,D=[0,5.5,UP,UP+5.3,2*UP,2*UP+5.3,3*UP,3*UP+1,3*UP+5,TOP],P=D.map(y=>[R,y]);
  const mid=(a0,j)=>j==0||j==2||j==4?toWing(a0)<2.5:j==7?toWindow(a0)<1.2:false,skip=(a,t,i,j)=>mid((i+.5)/seg*TAU,j);
  put(k,sweep(P,0,TAU,seg,{skip}),STONE,40);
  // the same wall seen from inside. The rows run the other way there
  inside(k,()=>put(k,sweep(P.map(p=>[R-.8,p[1]]).reverse(),0,TAU,seg,{skip:(a,t,i,j)=>mid((i+.5)/seg*TAU,D.length-2-j)}),STONE,40));
  const hole=(a,y,w,h,ow,oh)=>k.at(S(a)*(R-.4),y,C(a)*(R-.4),a,()=>put(k,archWall(w,h,1.3,ow,oh,small?6:10),PALE,47));
  for(let i=0;i<4;i++)for(let j=0;j<3;j++)hole(i*PI/2,j*UP,5.9,j?5.5:5.7,4.2,j?4.8:5);
  for(let i=0;i<24;i++)hole(i/24*TAU,3*UP+.9,3.2,4.3,2.3,3.8);
  // tall flat piers outside, a golden point over each
  for(let i=0;i<24;i++){const a=(i+.5)/24*TAU;k.at(S(a)*(R+.4),0,C(a)*(R+.4),a,()=>{blk(k,1,TOP,.9,0,TOP/2,0,PALE,0,0,0,.1,47);spike(k,0,TOP+1.24,.15,.42)})}
  // blind arches between them where the books stand
  for(let i=0;i<12;i++)if(i%3)for(let j=0;j<3;j++)for(const s of[-1,1]){
    const a=i/12*TAU+s*TAU/48;
    k.at(S(a)*(R+.2),j*UP+1,C(a)*(R+.2),a,()=>{put(k,archWall(3.4,5.4,.5,2.4,4.6,small?5:8),PALE,47);put(k,new T.PlaneGeometry(2.6,4.8),tone('#5f7f86',i+j,.15),47,0,2.4,-.1)})
  }
  // the ledges stop at the wings, and at the doors to their terraces
  for(let i=0;i<4;i++)for(const[y,e]of[[UP,.42],[2*UP,.17]])cornice(k,R,y-.35,.7,i*PI/2+e,(i+1)*PI/2-e,seg/4,true);
  cornice(k,R,3*UP-.35,.7,0,TAU,seg);
  bandRing(k,R+.07,TOP-1.5,1.2,0,TAU,seg);cornice(k,R,TOP-.3,1.5,0,TAU,seg);
  inside(k,()=>{put(k,sweep([[R-.8,TOP-.02],[R-.8,TOP+1.3]].reverse(),0,TAU,seg),NAVY,47);k.add(new T.TorusGeometry(R-.85,.16,6,seg),GOLD,0,k.m(0,TOP,0,PI/2),43)});
  dome(k,R+.1,16,TOP+.9,{eye:3.3});
  // a little temple of gold on top, with a light in it that never went out
  const y=TOP+16.4;
  for(let i=0;i<8;i++){const a=(i+.5)/8*TAU;pillar(k,S(a)*3.1,y,C(a)*3.1,.26,4)}
  put(k,sweep([[3.7,y+4],[3.7,y+4.7],[3.2,y+4.7]],0,TAU,32),PALE,47);
  const Q=[];for(let i=0;i<=8;i++){const a=i/8*PI/2;Q.push([C(a)*3.3*(1+.06*S(a*2)),y+4.7+S(a)*3.2])}
  put(k,sweep(Q,0,TAU,small?20:36,{round:1}),GOLD,43);spike(k,0,y+7.8,0,.6);
  // its underside: blue, with stars, like the great dome
  put(k,sweep([[3.05,y+4],[3.75,y+4]],0,TAU,32),PALE,47);put(k,sweep([[3.05,y+4],[3.05,y+4.75]].reverse(),0,TAU,32),PALE,47);
  put(k,sweep(Q.map(q=>[q[0]*.93,q[1]-.12]).reverse(),0,TAU,small?20:36,{round:1}),NAVY,47);
  for(let i=0;i<14;i++){const a=hash(i,61)*TAU,q=.15+hash(i,62)*1.1;k.sp(.05+.05*hash(i,63),S(a)*C(q)*3,y+4.6+S(q)*2.95,C(a)*C(q)*3,'#ffd27a',.6,1,1,1,5)}
  note((X,Y,Z)=>{const q=Math.hypot(X,Z);return Y>y+4&&Y<y+4.7&&q>3&&q<3.8||Y>=y+4.7&&Math.abs(Math.hypot(q/3.4,(Y-y-4.7)/3.3)-1)<.1},-4,4,-4,4);
  shard(k,0,y+2.1,0,.6,3.2);post(0,0,.6,y+.4,y+3.8);lamp(0,y+2.4,0,7,26,AQUA,1.1);
  note((X,Y,Z)=>{
    const q=Math.hypot(X,Z);if(Y<0||Y>TOP+1||q<R-.95||q>R+.5)return false;
    const a=Math.atan2(X,Z),f=Math.floor(Y/UP),h=Y-f*UP;
    if(f<3)return!(toWing(a)<2.1&&h<4.9-Math.max(0,toWing(a)-1)*.8);
    return!(toWindow(a)<1.15&&h>.9&&h<4.5)
  },-R-1,R+1,-R-1,R+1)
}
function foot(k){
  // what it stands on, with the archive inside
  const b=-9.8;
  put(k,sweep([[R+4.4,b-5],[R+3.4,b],[R+2.6,-1.4],[R+2.6,-.9],[R+3,-.9],[R+3,0],[R,0]],0,TAU,small?40:80),DARK,40);
  bandRing(k,R+2.68,-2.7,1.2,0,TAU,small?40:80);
  inside(k,()=>put(k,sweep([[17,-.6],[17,LOW]],0,TAU,small?32:64),STONE,40),.6);
  note((X,Y,Z)=>{const q=X*X+Z*Z;return Y>b&&Y<.02&&q<(R+3)**2&&q>17*17},-R-3,R+3,-R-3,R+3);
  ring(k,0,17.3,LOW,{t:1});
  ring(k,WELL,R-.1,0,{t:.6});
  for(let j=1;j<4;j++){ring(k,IN,R-.7,j*UP,{t:.5});inside(k,()=>put(k,sweep([[IN-.02,j*UP-.02],[IN-.02,j*UP-.5]],0,TAU,small?40:80,{band:1}),PALE,42))}
}
function galleries(k){
  // columns and railings all the way up. The railing is open in front of each wing
  for(let j=0;j<3;j++)for(let i=0;i<12;i++){const a=(i+.5)/12*TAU;pillar(k,S(a)*(IN+.75),j*UP,C(a)*(IN+.75),j?.34:.46,UP-.5)}
  for(let j=1;j<4;j++)roundRail(k,IN+.3,j*UP,small?18:30);
  roundRail(k,WELL+.35,0,small?8:12);
  for(let j=0;j<3;j++)for(let i=0;i<4;i++){const a=(i+.5)/4*TAU+(j%2?.26:-.26);lantern(k,S(a)*15.4,(j+1)*UP-.5,C(a)*15.4,1.5,EMBER,13)}
}
function stacks(k,j){
  for(let i=0;i<12;i++)if(i%3)for(const s of[-1,1]){
    const a=i/12*TAU+s*.122,r=18.35;shelf(k,S(a)*r,j*UP,C(a)*r,a+PI,4.1,7,1);
    // busts, globes and jars along the galleries
    if(s>0&&hash(i,j)>.45){const q=(i+.5)/12*TAU;if((i+j)%2)K.face(k,S(q)*17.4,j*UP,C(q)*17.4,q+PI,.8,i%4==1);else planet(k,S(q)*17.4,j*UP,C(q)*17.4,.5,['#3f8fb0','#c8643c','#7a9a5c'][i%3],i)}
  }
}
function books(k){
  note((X,Y,Z)=>{const q=Math.hypot(X,Z);if(Y<0||Y>3*UP||q<17.7||q>18.9)return false;return toWing(Math.atan2(X,Z))>4.4&&Y%UP<6.5},-19,19,-19,19);
  // ladders on golden rails
  for(let j=0;j<3;j++)for(const i of j%2?[2,7]:[4,10]){
    const a=i/12*TAU+.07;
    k.at(S(a)*18,j*UP,C(a)*18,a+PI,()=>{for(const s of[-1,1])k.st([s*.35,0,1.5],[s*.35,5.7,.35],.05,WOOD,5);for(let q=1;q<13;q++)k.st([-.35,q*.43,1.5-q*.088],[.35,q*.43,1.5-q*.088],.03,GOLD,4)})
  }
  // reading tables in a ring on the ground floor, some of them still laid out with work
  for(let i=0;i<12;i++)if(i%3){
    const a=i/12*TAU,x=S(a)*9.3,z=C(a)*9.3;
    table(k,x,0,z,3.4,1.3,.95,WOOD,a);
    k.at(x,0,z,a,()=>{
      openBook(k,-.6,.96,.1,.1);
      if(i%2)openBook(k,.9,.96,-.1,-.3);else pile(k,1,.96,0,3,i);
      turn(k,[[.16,0],[.05,.06],[.05,.4],[.12,.46],[0,.46]],.1,.95,-.3);
      shard(k,.1,1.66,-.3,.09,.42,0,0,EMBER)
    });
    const c=S(a)*7.9,d=C(a)*7.9;stool(k,c,0,d,i%2?WINE:TEAL)
  }
  for(let i=0;i<14;i++){const a=hash(i,3)*TAU,r=5+hash(i,4)*6;k.at(S(a)*r,.05,C(a)*r,a*3,()=>i%3?openBook(k,0,0,0,0):pile(k,0,0,0,2,i))}
}
// a book lying open
function openBook(k,x,y,z,ry){
  k.at(x,y,z,ry,()=>{box(k,.78,.04,.54,0,.02,0,WINE,.01);for(const s of[-1,1])box(k,.35,.07,.48,s*.18,.07,0,PAPER,.02,47)})
}
// a few books lying on each other
const pile=(k,x,y,z,n,q)=>{for(let i=0;i<n;i++)k.at(x,y+.07+i*.14,z,hash(i,q)*.9,()=>{box(k,.62,.13,.44,0,0,0,[WINE,NAVY,TEAL,'#b98a3a'][(i+q)%4],.02);box(k,.58,.09,.42,.03,0,.02,PAPER,.01)})};
/* the sky machine that hangs in the hall: a sun of crystal, and the worlds on golden rings. It turns. Made round its own middle */
function orrery(k){
  const o=(r,x,z,w=.1)=>k.add(new T.TorusGeometry(r,w,6,small?40:80),GOLD,0,k.m(0,0,0,PI/2+x,0,z),43);
  // the sun: a cut stone with rays all round it, because you see it from below, from the galleries and from above
  const flat=g=>{g=g.index?g.toNonIndexed():g;g.computeVertexNormals();g.setIndex([...Array(g.attributes.position.count).keys()]);return g},up=new T.Vector3(0,1,0),seen=new Set;
  const ray=(v,r,L)=>{const id=v.toArray().map(q=>Math.round(q*20)+0).join();if(seen.has(id))return;seen.add(id);
    put(k,flat(new T.ConeGeometry(r,L,small?4:6,1,true).translate(0,.8+L/2,0).applyQuaternion(new T.Quaternion().setFromUnitVectors(up,v))),EMBER,46,0,0,0,0,0,0,.6)};
  put(k,flat(new T.IcosahedronGeometry(1.12,1).rotateX(-1.0172)),'#ffd27a',46,0,0,0,0,0,0,.6);
  const big=new T.IcosahedronGeometry(1).rotateX(-1.0172).attributes.position,at=i=>new T.Vector3().fromBufferAttribute(big,i);
  for(let i=0;i<big.count;i++)ray(at(i).normalize(),.36,1.55);
  for(let i=0;i<big.count;i+=3)ray(at(i).add(at(i+1)).add(at(i+2)).normalize(),.24,.85);
  const W=[[3.1,.5,'#c8643c',.12,.05,1],[4.5,.75,'#3f8fb0',-.1,.1,3.3],[6.1,.62,'#7a9a5c',.08,-.14,5.1],[7.9,1.15,'#d9b36a',-.05,.1,2.2],[9.9,.85,'#5a4a8c',.1,.05,4.2]];
  // it is solid, and turns: where you touch it is worked out in its own space
  hold=W.map(([r,s,c,x,z,a])=>{const e=new T.Euler(PI/2+x,0,z),v=(q,w,t)=>new T.Vector3(q,w,t).applyEuler(e);return[r,s,v(0,0,1),v(C(a)*r,S(a)*r,0)]});
  for(const[r,s,c,x,z,a]of W){
    o(r,x,z);const p=new T.Vector3(C(a)*r,S(a)*r,0).applyEuler(new T.Euler(PI/2+x,0,z));
    k.add(new T.SphereGeometry(s,small?14:28,small?9:18),c,0,k.m(p.x,p.y,p.z),47);
    if(r>7&&r<9)for(const q of[1.55,1.95])k.add(new T.TorusGeometry(s*q,.09,5,small?24:48),PALE,0,k.m(p.x,p.y,p.z,PI/2+.35,.2,0).multiply(k.m(0,0,0,0,0,0,1,1,.4)),47);
    else if(r>4&&r<9){k.sp(s*.28,p.x+s*1.5,p.y+s*.5,p.z,PALE,0,1,1,1,8);k.st([p.x,p.y,p.z],[p.x+s*1.5,p.y+s*.5,p.z],.03,GOLD,4)}
  }
  // every ring has a rod through the sun, along the line where the ring is level
  for(const[j,[r,,n]]of hold.entries()){const l=Math.hypot(n.x,n.z)||1,a=n.z/l*r,b=-n.x/l*r;k.st([a,0,b],[-a,0,-b],.03+j*.008,GOLD,4)}
  k.st([0,2,0],[0,25,0],.07,GOLD,6);k.add(new T.TorusGeometry(.17,.11,6,20),GOLD,0,k.m(0,3,0,PI/2),43)
}
function touch(X,Y,Z){
  Y-=16.4;if(Y<-3||Y>9)return false;
  const q=X*X+Z*Z;if(q+Y*Y<3||q<.09&&Y>-2.4&&Y<2.4||q<.03)return true;
  const a=(ATLANTIS.turned||0)-ATLANTIS.PLAN.library[3],c=C(a),s=S(a),x=X*c-Z*s,z=X*s+Z*c;
  for(const[r,p,n,m]of hold){
    const u=x*n.x+Y*n.y+z*n.z,l=Math.sqrt(Math.max(0,x*x+Y*Y+z*z-u*u));
    if(Math.hypot(u,l-r)<.2||(x-m.x)**2+(Y-m.y)**2+(z-m.z)**2<p*p*1.1)return true
  }
  return false
}
function archive(k){
  // the oldest writing of all: tablets of light, in a ring under the well
  const y=LOW;
  for(let i=0;i<12;i++){
    const a=(i+.5)/12*TAU,x=S(a)*8.6,z=C(a)*8.6;pillar(k,S(a)*13.2,y,C(a)*13.2,.55,7);
    k.at(x,y,z,a+PI,()=>{blk(k,2,.6,1.1,0,.3,0,PALE,0,0,0,.08,47);blk(k,1.5,3.1,.36,0,2.1,0,DARK,-.06,0,0,.1,47);
      for(let r=0;r<7;r++)for(let c=0;c<4;c++)if(hash(r*4+c,i)>.22)box(k,.14+.12*hash(c,r+i),.1,.04,-.48+c*.32,3.2-r*.33,.25+(3.2-r*.33-2)*-.06,AQUA,.01,46)});
    block(x,z,2,1.1,y,y+3.8,a+PI)
  }
  glowRingAt(k,0,y+.05,0,3.4);glowRingAt(k,0,y+.05,0,6.6);
  for(let i=0;i<8;i++){const a=i/8*TAU;light(k,[[S(a)*3.4,y+.065,C(a)*3.4],[S(a)*6.6,y+.065,C(a)*6.6]],.1)}
  stand(k,0,y,0,1.5,1.2);post(0,0,1,y,y+1.3);
  // more shelves along the wall, and the round bronze door that nobody has opened
  for(let i=1;i<12;i++)if(i!=6)for(const s of[-1,1]){const a=i/12*TAU+s*.115;shelf(k,S(a)*16.2,y,C(a)*16.2,a+PI,3.4,6,1)}
  note((X,Y,Z)=>{const q=Math.hypot(X,Z);return Y<y+5.6&&Y>y&&q>15.6&&q<17&&Math.abs(Z)<q*.96},-17,17,-17,17);
  k.at(0,y+3.3,-16.7,0,()=>{
    k.add(new T.CylinderGeometry(3,3,.5,small?28:56),'#b08a4a',0,k.m(0,0,.1,PI/2),43);
    for(const r of[3.05,2.2,.9])k.add(new T.TorusGeometry(r,.16,6,small?28:56),GOLD,0,k.m(0,0,.4,0),43);
    for(let i=0;i<12;i++){const a=i/12*TAU;k.sp(.17,S(a)*2.62,C(a)*2.62,.4,GOLD,0,1,1,.7,8);if(i%2)k.st([S(a)*.9,C(a)*.9,.42],[S(a)*2.2,C(a)*2.2,.42],.1,GOLD,5)}
    put(k,new T.CircleGeometry(.75,24),AQUA,46,0,0,.42)
  });
  lamp(0,y+2.6,0,12,24,AQUA,3.6);lamp(0,y+3.3,-14.6,4,11,AQUA,2.2);
  K.face(k,-4.6,y,-14.2,.3,1.1,1);K.face(k,4.6,y,-14.2,-.3,1.1,1)
}

/* ---------- the wings ---------- */
const V=[1.9,3.9,1.3]; // a window: how wide, how high, where it starts
function wing(k,i){
  const L=END-17.6,h=2*UP-.6,side=[5,10,15].flatMap(x=>[[x,...V],[x,1.9,3.9,UP+1.1]]);
  const front=i?[[4,...V],[8,...V],[12,...V],[8,5,5,UP+1]]:[[8,4.4,6],[3,...V],[13,...V],[8,5,5,UP+1]];
  wall(k,[-8,END],[8,END],0,h,front,{out:1});
  wall(k,[8,END],[8,17.6],0,h,side,{out:1});
  wall(k,[-8,17.6],[-8,END],0,h,side.map(q=>[L-q[0],...q.slice(1)]),{out:1});
  // the inner end: a flat wall over the curve of the round hall, with one door on each floor
  wall(k,[-7.6,20.6],[7.6,20.6],0,h,[[7.6,4.2,5],[7.6,4.2,4.8,UP]],{t:.6});
  floor(k,-8,17,8,END,-.03,[],{at:[0,28]});
  if(i!=2)floor(k,-8,18.9,8,END,UP-.03,[],{at:[0,28],t:.5});
  floor(k,-8.4,18.9,8.4,END+.4,2*UP-.03,[],{open:1,at:[0,28],t:.6});
  // its foot, its ledges and piers
  blk(k,18,15,L+1.6,0,-8,17.6+L/2+.4,DARK,0,0,0,.2);block(0,17.6+L/2+.4,18,L+1.6,-15.5,-.05);
  for(const[j,[a,c]]of[[[-8,END],[8,END]],[[8,END],[8,20]],[[-8,20],[-8,END]]].entries()){
    const x=(a[0]+c[0])/2,z=(a[1]+c[1])/2,l=Math.abs(a[0]-c[0])+Math.abs(a[1]-c[1]),r=Math.atan2(a[1]-c[1],c[0]-a[0]),X=x+S(r)*.3,Z=z+C(r)*.3;
    for(const[y,q,d]of[[UP-.1,.5,1.3],[.15,.6,1.3],[2*UP-.2,.6,1.9]]){
      // the lowest ledge leaves the front door open
      if(!i&&!j&&y<1){const w=(l+d-.4)/2-2.65;for(const s of[-1,1])blk(k,w,q,d,X+s*(2.65+w/2),y,Z,PALE,0,r,0,.12,47)}
      else blk(k,l+d-.4,q,d,X,y-(j?.015:0),Z,PALE,0,r,0,.12,47)
    }
    band(k,a,c,UP-.85,.8,.46);band(k,a,c,2*UP-1.05,.9,.46)
  }
  for(const s of[-1,1]){
    for(const z of[20.5,25.5,30.5,END-.2])blk(k,.8,2*UP-.4,1,s*8.4,UP-.2,z,PALE,0,0,0,.1,47);
    blk(k,1,2*UP-.4,.8,s*7.9,UP-.2,END+.4,PALE,0,0,0,.1,47);
    rail(k,[s*8,20.6],[s*8,END-1.6],2*UP)
  }
  // a stone gable over the end, with an open book of gold in it
  const g=new T.ExtrudeGeometry(new T.Shape([[-9.6,0],[9.6,0],[0,4.6]].map(p=>new T.Vector2(...p))),{depth:1.6,bevelEnabled:false});put(k,g,STONE,40,0,2*UP-.1,END-1);
  for(const s of[-1,1]){k.at(s*4.75,2*UP+2.5,END-.2,0,()=>blk(k,10.9,.5,2.3,0,0,0,PALE,0,0,-s*.447,.1,47))}
  spike(k,0,2*UP+5,END-.2,.7);
  k.at(0,2*UP+1.75,END+.75,0,()=>{for(const s of[-1,1])k.at(s*1.05,0,0,-s*.28,()=>{box(k,2.1,1.7,.18,0,0,0,GOLD,.03,43);for(let j=0;j<4;j++)box(k,1.4,.09,.06,0,.5-j*.3,.13,DARK,.01)})});
  note((X,Y,Z)=>Z>END-1.2&&Z<END+.8&&Y>2*UP&&Y<2*UP+.1+4.6*(1-Math.abs(X)/9.6),-10,10,END-2,END+1);
  // something green on the terrace, and somewhere to sit
  for(const s of[-1,1]){
    blk(k,1.6,.8,6,s*6.4,2*UP+.4,30,PALE,0,0,0,.08,47);
    block(s*6.4,30,1.6,6,2*UP,2*UP+.8);
    for(let q=0;q<6;q++)grow(['fern','frill','anem'][(q+i)%3],s*(6.4+.3*(q%2?1:-1)),2*UP+.75,27.6+q,1+hash(q,i)*.8,['#7fa84a','#ffc04d','#ff7fa6'][(q+i)%3])
  }
  bench(k,0,2*UP,33.6,3,PI);shard(k,0,2*UP+.95,36,.35,2);
}
function porch(k){
  for(const x of[-8,-5,5,8])column(k,x,0,END+6,.8,2*UP-1,{ry:0});
  blk(k,20.4,1.4,8.4,0,2*UP-.3,END+4,STONE,0,0,0,.12);blk(k,21.4,.6,9.2,0,2*UP+.6,END+4,PALE,0,0,0,.12,47);block(0,END+4,20.4,8.4,2*UP-1,2*UP+.9);
  band(k,[-10.2,END+8.2],[10.2,END+8.2],2*UP-.8,1.1,.05);
  blk(k,24,3,10,0,-1.5,END+5,STONE,0,0,0,.2);blk(k,25,.5,10.6,0,-.27,END+5,PALE,0,0,0,.12,47);block(0,END+5,24,10,-3,.02);
  for(const s of[-1,1]){
    blk(k,3,8,3,s*9,-6,END+7,DARK,0,0,0,.2);
    rail(k,[s*12,END+.6],[s*12,END+9.8],0);
    rail(k,[s*4.8,END+9.8],[s*12,END+9.8],0);
    brazier(k,s*10.2,0,END+8,1.1,16);
    banner(k,s*6.2,13,END+.46,0,1.8,5.6,NAVY)
  }
}
function vestibule(k){
  trim(k,-8,20.5,8,END,UP-.5,1.1,NAVY);carpet(k,0,0,28,3,17,NAVY);
  // the keeper's desk, where you left your sandals and your name
  table(k,-4.6,0,30,1.5,4.6,1.1,WOOD);
  chair(k,-6.4,0,30,PI/2,1.1);
  openBook(k,-4.6,1.12,30.6,PI/2);
  pile(k,-4.6,1.1,28.6,4,2);
  turn(k,[[.2,0],[.06,.08],[.06,.5],[.16,.56],[0,.56]],-4.7,1.1,31.6);
  shard(k,-4.7,1.95,31.6,.1,.5,0,0,EMBER);
  // pigeonholes for keys and letters
  for(const s of[-1,1]){K.face(k,s*4.7,0,21.8,0,1,s<0);K.face(k,s*6.3,0,25.5,-s*PI/2,1,s>0)}K.face(k,6.3,0,30.5,-PI/2,1,0);
  bench(k,6.4,0,33.6,3.2,PI/2);bench(k,-3,0,36.6,2.4);for(let i=0;i<4;i++)jar(k,6.8-(i%2)*.8,0,36.6-i*.5,.7+.2*hash(i,1),i+3);
  chandelier(k,0,UP-.5,27,1.8,1.5,EMBER,17);sconce(k,-7.6,4.3,25.5,PI/2);sconce(k,7.6,4.3,30.5,-PI/2)
}
function readingRoom(k){
  // soft seats at a great window, over the door
  const y=UP;trim(k,-8,20.5,8,END,2*UP-.6,1.1,WINE);carpet(k,0,y,29,10,11,WINE);
  for(const[x,z,r]of[[-4.6,33.6,2.4],[4.6,33.6,-2.4],[-5,26,.9],[5,26,-.9]]){
    chair(k,x,y,z,r,1.35,TEAL);
    turn(k,[[.4,0],[.1,.1],[.1,.7],[.6,.8],[.6,.88],[0,.88]],x*.62,y,z,GOLD,43,14);
    if(z<30)openBook(k,x*.62,y+.88,z,r);else{cup(k,x*.62,y+.88,z)}
    post(x*.62,z,.5,y,y+.9)
  }
  k.at(0,y,35.6,0,()=>{box(k,6,.62,1.6,0,.3,0,PALE,.1);box(k,5.8,.22,1.5,0,.7,0,NAVY,.09);for(let i=0;i<5;i++)box(k,.8,.5,.3,-2.2+i*1.1,1,.55,[WINE,TEAL,'#c9a23c'][i%3],.12)});
  block(0,35.6,6,1.6,y,y+.8);
  for(const z of[25.5,30.5])for(const s of[-1,1])shelf(k,s*7.3,y,z,-s*PI/2,1.9,6);
  chandelier(k,0,2*UP-.6,28,1.7,1.4,EMBER,16)
}
function mapRoom(k){
  trim(k,-8,20.5,8,END,UP-.5,1.1,TEAL);
  // the whole world as they knew it, on one table you could walk round
  const z=28;turn(k,[[3.6,0],[3.6,.3],[2.8,.4],[2.7,.8],[3.9,.95],[3.9,1.15],[0,1.15]],0,0,z,PALE,47,48);post(0,z,3.8,0,1.2);k.add(new T.TorusGeometry(3.9,.1,5,48),GOLD,0,k.m(0,1.12,z,PI/2),43);
  put(k,new T.CircleGeometry(3.6,small?24:48).rotateX(-PI/2),'#2f7f9c',47,0,1.17,z);
  for(let i=0;i<60;i++){
    const c=Math.floor(i/10),a=c*1.13+hash(i,1)*.75,r=1.1+(c%3)*.85+hash(i,2)*.8,h=hash(i,3);
    k.sp(.16+.3*h,S(a)*r,1.16,z+C(a)*r,tone(h>.7?'#9a8a6a':'#a8a860',i,.25),0,1.2,.35+h*.7,1,7)
  }
  shard(k,.3,1.6,z+.2,.09,.7);for(const[a,r]of[[1,2.6],[2.4,3],[4.4,2.2]])k.at(S(a)*r,1.24,z+C(a)*r,a,()=>{k.sp(.15,0,0,0,WOOD,0,1.8,.6,.7,7);put(k,new T.ConeGeometry(.15,.34,3),PAPER,47,0,.24,0)});
  // charts on the walls, and more of them rolled up
  for(const[x,q,r]of[[-7.55,25.5,PI/2],[-7.55,30.5,PI/2],[7.55,25.5,-PI/2],[7.55,30.5,-PI/2]])k.at(x,3.6,q,r,()=>{
    box(k,2,3,.1,0,0,.05,PAPER,.02);
    box(k,2.3,.16,.22,0,1.55,.08,GOLD,.04,43);
    box(k,2.3,.16,.22,0,-1.55,.08,GOLD,.04,43);
    for(let i=0;i<9;i++)k.sp(.18+.3*hash(i,q),(hash(i,x+q)-.5)*1.3,(hash(q,i)-.5)*2.2,.09,['#a08a5a','#7f8f5a'][i%2],0,1.2,1,.12,7);
    k.add(new T.TorusGeometry(.3,.025,4,16),WINE,0,k.m(.8,-1,.12),47)
  });
  scrolls(k,-5.4,0,21.5,0,5);scrolls(k,5.4,0,21.5,0,8);planet(k,-5.6,0,35.4,1,'#3f8fb0',1);planet(k,5.6,0,35.4,.8,'#c8643c',2);
  chandelier(k,0,UP-.5,z,1.6,1.9,EMBER,17)
}
function starRoom(k){
  // the ceiling is a map of the night sky
  const y=UP,c=2*UP-.66;put(k,new T.PlaneGeometry(15,18.4).rotateX(PI/2),'#1a2c56',47,0,c,28.4);trim(k,-8,20.5,8,END,2*UP-.6,1.1,'#2a3f7a');
  const P=[...Array(small?26:46)].map((_,i)=>[(hash(i,11)-.5)*14,20+hash(i,12)*17]);P.forEach(([x,z],i)=>k.sp(.05+.07*hash(i,13),x,c-.05,z,'#ffe2a0',.6,1,.5,1,5));
  for(let i=0;i<P.length-1;i++){
    const j=P.slice(i+1).map((p,q)=>[Math.hypot(p[0]-P[i][0],p[1]-P[i][1]),q+i+1]).sort((a,b)=>a[0]-b[0])[0];
    if(j[0]<3)k.st([P[i][0],c-.04,P[i][1]],[P[j[1]][0],c-.04,P[j[1]][1]],.018,GOLD,3)
  }
  carpet(k,0,y,28,7,7,NAVY);telescope(k,0,y,33.4,0);
  planet(k,-5.7,y,25.5,.8,'#c8643c',2);planet(k,5.7,y,25.5,.9,'#d9b36a',1);planet(k,-5.7,y,30.5,.7,'#7a9a5c',3);
  // a globe of golden rings on the carpet
  stand(k,0,y,28,1.3,1);
  for(const[r,a,b]of[[1.5,0,0],[1.4,1.2,.3],[1.3,.5,1],[1.2,1.8,.7]])k.add(new T.TorusGeometry(r,.06,6,small?24:48),GOLD,0,k.m(0,y+2.6,28,a,b),43);
  k.sp(.4,0,y+2.6,28,AQUA,.6,1,1,1,14);
  lamp(0,y+2.6,28,6,15,AQUA,2.6);
  table(k,5.4,y,31.4,1.5,3.4,.95,WOOD);openBook(k,5.4,y+.96,30.8,PI/2);pile(k,5.4,y+.95,32.2,3,5);stool(k,4,y,31.4,NAVY)
}
function inventions(k){
  // two floors high. What the clever people of Atlantis were still working on. A balcony looks down into it
  trim(k,-8,20.5,8,END,2*UP-.6,1.3,'#8a5a34');
  floor(k,-7.6,18.9,7.6,22.4,UP-.03,[],{t:.5,at:[0,28]});rail(k,[-7.4,22.2],[7.4,22.2],UP);for(const s of[-1,1])pillar(k,s*5,0,22,.34,UP-.5);
  // a flying machine hangs from the ceiling: wings of cloth on ribs of wood
  tilt(k,[0,10.6,30],[.12,.5,.16],1,()=>{
    put(k,sweep([[.05,-2.6],[.6,-1.4],[.72,0],[.5,1.6],[.05,2.8]],0,TAU,small?8:14,{round:1}),WOOD,47,0,0,0,PI/2);
    for(const s of[-1,1]){const p=[],n=[],u=[],x=[];
    for(let i=0;i<=6;i++){
      const t=i/6;
      for(const e of[0,1]){p.push(s*(.5+t*5),.5*S(t*PI),1.4-t*1.1-e*(2.6-t*1.4+.25*(i%2)));n.push(0,1,0);u.push(0,0)}
      if(i){const c=i*2;x.push(c-2,c-1,c,c,c-1,c+1,c-2,c,c-1,c,c+1,c-1)}
      k.st([s*(.5+t*5),.5*S(t*PI)+.03,1.4-t*1.1],[s*(.5+t*5),.5*S(t*PI)+.03,-1.2+t*.3],.04,GOLD,4)
    }
      put(k,K.geom(p,n,u,x),PAPER,47)}
    box(k,2.4,.05,1.2,0,.05,-2.75,PAPER,.01);for(let i=0;i<4;i++){const a=i/4*TAU;blk(k,.24,1.4,.05,S(a)*.7,C(a)*.7,2.8,GOLD,0,0,-a,.02,43)}
  });
  // two cables, from the ribs of the wings straight up to the ceiling
  for(const s of[-1,1]){const p=new T.Vector3(s*2.17,.45,0).applyMatrix4(k.m(0,10.6,30,.12,.5,.16));k.st([p.x,p.y,p.z],[p.x,2*UP-.55,p.z],.03,GOLD,4)}
  // a little submarine, half finished
  k.at(-3.8,0,29.6,.25,()=>{for(const q of[-1.2,1.2]){box(k,2.4,.4,.4,0,.2,q,WOOD,.05);for(const s of[-1,1])box(k,.3,1,.4,s*1,.7,q,WOOD,.05)}
    k.at(0,1.74,0,0,()=>{
      put(k,sweep([[.05,-2.5],[.8,-1.9],[1.15,-.6],[1.15,.8],[.8,1.9],[.05,2.5]],0,TAU,small?12:24,{round:1,skip:(a,t,i,j)=>j==2&&a>4.2&&a<5.4}),GOLD,43,0,0,0,PI/2);
      for(const q of[-1.6,-.5,.7,1.7])k.add(new T.TorusGeometry([.98,1.18,1.18,.92][Math.round((q+1.6)/1.1)]||1,.07,5,small?16:32),PALE,0,k.m(0,0,q),47);
      for(const s of[-1,1]){k.add(new T.SphereGeometry(.42,14,9),AQUA,.4,k.m(s*.85,.25,1.2),46);k.add(new T.TorusGeometry(.45,.08,5,18),GOLD,0,k.m(s*.9,.25,1.25,0,s*1),43)}
      for(let i=0;i<4;i++){const a=i*PI/2+.5;blk(k,.3,.95,.06,S(a)*.44,C(a)*.44,-2.46,GOLD,0,0,-a,.02,43)}
    })});
    block(-3.8,29.6,2.6,5,0,3.2,.25);
  // wheels that turn wheels, on the wall
  for(const[z,y,r]of[[25,3.6,1.5],[27.5,5,1.05],[28.4,2.8,.95],[31.4,3.9,1.7]])k.at(7.5,y,z,-PI/2,()=>{
    box(k,.24,y+.3,.2,0,.15-y/2,.12,WOOD,.03);
    k.add(new T.TorusGeometry(r,.14,6,small?18:36),GOLD,0,k.m(0,0,.3),43);
    const n=Math.round(r*11);
    for(let i=0;i<n;i++){const a=i/n*TAU;k.at(S(a)*(r+.17),C(a)*(r+.17),.3,0,()=>blk(k,.2,.22,.24,0,0,0,GOLD,0,0,-a,.03,43))}
    for(let i=0;i<5;i++){const a=i/5*TAU;k.st([0,0,.3],[S(a)*r,C(a)*r,.3],.07,GOLD,5)}
    k.sp(.22,0,0,.35,AQUA,.5,1,1,.7,8)
  });
  // a heart of crystal in a cage, a workbench, and an empty stand under a light: the best one is missing
  k.at(3.4,0,33.6,0,()=>{
    put(k,sweep([[1.3,0],[1.3,.4],[1,.6],[1,.8],[0,.8]],0,TAU,small?14:28),PALE,47);
    for(let i=0;i<8;i++){const a=i/8*TAU;k.pipe([[S(a)*.95,.8,C(a)*.95],[S(a)*1.2,2.1,C(a)*1.2],[S(a)*.8,3.4,C(a)*.8],[0,3.8,0]],.06,GOLD)}
    shard(k,0,2.2,0,.45,2.1)
  });
  post(3.4,33.6,1.3,0,3.6);
  lamp(3.4,2.4,33.6,7,16,AQUA,3);
  table(k,3.6,0,26,3.4,1.5,1,WOOD);
  box(k,1.4,.03,.9,3.2,1.02,26,'#7fa8c0',.01);
  for(let i=0;i<5;i++)box(k,.5,.1,.1,4.4,1.05,25.6+i*.18,i%2?GOLD:DARK,.02,43);
  k.add(new T.TorusGeometry(.26,.06,5,14),GOLD,0,k.m(2.4,1.08,26.3,PI/2),43);
  stand(k,-5.8,0,35.6,1.2,1.2);glowRingAt(k,-5.8,.05,35.6,1.4);sconce(k,-7.6,4,35.6,PI/2,AQUA,9);
  chandelier(k,0,2*UP-.6,25.4,3.4,1.6,EMBER,19);sconce(k,-7.6,4.2,25.5,PI/2);
  for(let i=0;i<4;i++)box(k,1.1,.9,.9,6.6,.45+(i==3?.9:0),21.6+(i%3)*1.1,WOOD,.05,47,.1*i)
}
function writingRoom(k){
  // where books were copied by hand, all day long
  trim(k,-8,20.5,8,END,UP-.5,1.1,'#a86a3a');
  for(let j=0;j<4;j++)for(const s of[-1,1]){
    const z=23.4+j*3.6,x=s*3.4;if(j==3&&s<0){tilt(k,[x,.75,z],[0,.4,1.25],1,()=>desk(k));continue}
    k.at(x,0,z,0,()=>desk(k));stool(k,x,0,z+1.5,j%2?WINE:TEAL);block(x,z,2.2,1.1,0,1.5);
    if(hash(j,s)>.2)k.at(x-.2,1.305,z+.05,0,()=>blk(k,.8,.03,.62,0,0,0,PAPER,.36,0,0,.005,47));
    turn(k,[[.14,0],[.04,.07],[.04,.3],[.11,.36],[0,.36]],x+.85,1.34,z-.3);shard(k,x+.85,1.87,z-.3,.08,.38,0,0,EMBER)
  }
  for(let i=0;i<6;i++){k.at((hash(i,1)-.5)*9,.03,21+hash(i,2)*15,i,()=>box(k,.6,.02,.8,0,0,0,PAPER,.004))}
  for(const z of[25.5,30.5])for(const s of[-1,1])shelf(k,s*7.3,0,z,-s*PI/2,1.9,6);
  // ink from squids, in jars
  for(let i=0;i<8;i++)jar(k,-2.6+i*.75,0,37,.4+.25*hash(i,7),i*3+1);
  carpet(k,0,0,28.6,2.2,15,'#a86a3a');lantern(k,0,UP-.5,24,1.6,EMBER,13);lantern(k,0,UP-.5,32,1.6,EMBER,13)
}
const desk=k=>{blk(k,2.2,.1,1.2,0,1.25,0,WOOD,.36,0,0,.02,47);box(k,2.2,.08,.3,0,1.5,-.62,GOLD,.02,43);
  // the legs are cut to the slope of the top
  const g=new T.ExtrudeGeometry(new T.Shape([[-.4,0],[.5,0],[.5,1.38],[-.4,1.04]].map(p=>new T.Vector2(...p))),{depth:.14,bevelEnabled:false});g.translate(0,0,-.07);g.rotateY(PI/2);
  for(const s of[-1,1])put(k,g.clone(),WOOD,47,s*.95,0,0)};
function keeper(k){
  // the keeper of the books lived up here, with the ones nobody else could read behind a bronze gate
  const y=UP;trim(k,-8,20.5,8,END,2*UP-.6,1.1,TEAL);carpet(k,0,y,30.4,9,8,TEAL);
  bed(k,5.6,y,35,-PI/2,1.9,3.2,WINE,false);
  table(k,-3.6,y,34.6,3,1.4,.95,WOOD);
  chair(k,-3.6,y,36.2,PI,1.2);
  openBook(k,-3.8,y+.96,34.6,PI);
  pile(k,-2.6,y+.95,34.6,5,3);
  pile(k,-4.8,y+.95,34.4,3,7);
  cup(k,-3.2,y+.95,35);
  for(let i=0;i<9;i++)pile(k,-6.9+hash(i,1)*1.4,y,28+i*.65,2+i%5,i);
  wall(k,[-8,25.4],[8,25.4],y,2*UP-.6-y,[[8,3.2,5],[3.4,2.2,4,.9],[12.6,2.2,4,.9]],{t:.6});
  for(const s of[-1,1])for(let i=0;i<5;i++)k.st([s*4.6-.8+i*.4,y+.9,25.4],[s*4.6-.8+i*.4,y+4.7,25.4],.05,GOLD,5);
  for(let i=0;i<4;i++)k.at(1.5,y,25.5,-1.1,()=>k.st([.1+i*.42,0,0],[.1+i*.42,4.2,0],.05,GOLD,5));
  // the rarest books
  for(const s of[-1,1])shelf(k,s*5.2,y,21.05,0,3.4,6);stand(k,-4.8,y,23.3,1.1,1.1);openBook(k,-4.8,y+1.1,23.3,.4);stand(k,4.8,y,23.3,1.1,1.1);glowRingAt(k,4.8,y+.05,23.3,1.1);
  chandelier(k,0,2*UP-.6,30.4,1.6,1.3,EMBER,15);lantern(k,0,2*UP-.6,23,1.4,AQUA,10);cupboard(k,7.4,y,30.5,-PI/2,2.1,3.2);K.face(k,-6.8,y,26.4,.75,.8,1)
}

/* ---------- piece by piece ---------- */
function*build({open,small:low,F:mk}){
  small=!!low;M.size(small);
  const[x,z,y,ry]=ATLANTIS.PLAN.library,F=mk(x,z,y,ry),W=[0,1,2,3].map(i=>mk(0,0,0,i*PI/2,F));
  const at=(q,[a,b,c])=>{const[X,Z]=q.to(a,c);return[X,y+b,Z]};
  const outer=(n,q,p,r,f,see)=>{const[k,part]=open(n,at(q,p),r,see);within(k,q,()=>f(k));return part};
  const inner=(q,p,r,...f)=>{const[k,part]=open('library rooms',at(q,p),r,48);within(k,q,()=>inside(k,()=>f.forEach(e=>e(k))));part.dark=1;return part};
  yield outer('library',F,[0,16,0],24,drum);
  yield outer('library',F,[0,0,0],24,foot);
  yield inner(F,[0,10,0],20,galleries);
  yield inner(F,[0,10,0],20,books);
  for(let j=0;j<3;j++)yield inner(F,[0,j*UP+3,0],20,k=>stacks(k,j));
  for(let i=0;i<4;i++)yield outer('library',W[i],[0,8,28],16,k=>wing(k,i));
  yield outer('library',F,[0,8,END+4],14,porch);
  {const[k,part]=open('causeway',at(F,[0,-3,78]),42);let q;within(k,F,()=>{q=causeway(k,F,END+10);
      light(k,[[0,q.y1+.04,Math.hypot(x,z)-53.4],[0,q.y1+.06,q.z1],[0,.06,q.z0],[0,.06,END+1],[0,.12,END-.5],[0,.12,20],[0,.06,18.4],[0,.06,5.2]].reverse(),.15);glowRingAt(k,0,.1,0,5)});yield part}
  yield inner(F,[0,-4,0],17,archive);
  {const[k,part]=open('library rooms',at(F,[0,16.4,0]),11,60);inside(k,()=>orrery(k));part.dark=1;part.turn=.035;yield part;
    within(k,F,()=>{note(touch,-11,11,-11,11);lamp(0,16.4,0,16,34,'#ffd27a',4.6);lamp(0,25.6,0,9,26,AQUA,2.2)})}
  yield inner(W[0],[0,4,28],12,vestibule);yield inner(W[0],[0,11,28],12,readingRoom);
  yield inner(W[1],[0,4,28],12,mapRoom);yield inner(W[1],[0,11,28],12,starRoom);
  yield inner(W[2],[0,7,28],13,inventions);
  yield inner(W[3],[0,4,28],12,writingRoom);yield inner(W[3],[0,11,28],12,keeper)
}
ATLANTIS.more.push(build);
return{R,UP,TOP,LOW,END}
})();
