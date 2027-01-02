/* ---------- The sunken pyramid, on the Table Reefs ----------
   Tyler's own idea, Dec 29 2026. A ray of sun falls into the room in its middle. Turn three bronze mirrors, one after the other, and it
   reaches the golden sun on the wall: the pyramid wakes, and a box opens (js/game/wonders.js). One global: PYRAMID.
   Own space: the way in is at +z, y 0 the sea floor. The room is R wide each way from the middle, its floor at FLOOR. */
const PYRAMID=(()=>{
const K=ATLANTIS.kit,{T,PI,TAU,S,C,mix,hash,GOLD,EMBER,sweep,put,tone,lamp,hewn,blk,note,column,brazier,rubble}=K,{box,turn,inside}=MASONRY,{sprig}=HARBOR.kit,{tip}=NOOKKIT;
const BLOCK=40,SMOOTH=47,GILT=43,BRONZE=52,LINE=45,GLASS=46,SAND='#e6cf9c',PALE='#f0e2bd',BLUE='#1f5f8c',RED='#a8432f',INK='#1d2a30',GREEN='#2f7f6a';
const W=16,H=22,N=16,R=5,TALL=6.2,FLOOR=.45,WAY=1.25,HIGH=3.4; // half as wide, height, steps, the room, the passage
const at=i=>W*(1-i/(N+1)),stepH=H/(N+1);
let k,small=false;
const ball=(r,x,y,z,c,sx=1,sy=1,sz=1,kd=SMOOTH,n=20)=>put(k,new T.SphereGeometry(r,small?10:n,small?7:n*.7|0).scale(sx,sy,sz),c,kd,x,y,z);
/* pictures, cut from flat shapes: each a list of [colour, outline], one unit high, standing on 0 */
const cat=(c,t)=>[[c,[[-.3,0],[.22,0],[.24,.12],[.17,.3],[.16,.5],[.2,.62],[.32,.66],[.3,.76],[.22,.82],[.2,.98],[.12,.86],[.04,.86],[-.03,.98],[-.04,.8],[-.06,.6],[-.2,.42],[-.3,.2]]],[c,[[-.28,.02],[-.5,.04],[-.58,.2],[-.52,.36],[-.47,.34],[-.51,.2],[-.45,.1],[-.28,.1]]],[t,[[-.05,.56],[.17,.6],[.17,.66],[-.05,.62]]]];
const oval=(x,y,a,b,n=14)=>Array.from({length:n},(_,i)=>[x+S(i/n*TAU)*a,y+C(i/n*TAU)*b]);
const GLYPHS=[
  [[INK,[[-.45,.5],[-.2,.72],[.2,.72],[.48,.5],[.2,.36],[-.2,.36]]],[PALE,[[-.36,.51],[-.16,.65],[.16,.65],[.36,.51],[.16,.42],[-.16,.42]]],[BLUE,oval(0,.53,.12,.12)],[INK,[[-.06,.36],[.04,.36],[-.02,.05],[-.12,.05]]]],
  [[GOLD,[[-.06,0],[.06,0],[.06,.5],[-.06,.5]]],[GOLD,[[-.3,.42],[.3,.42],[.3,.54],[-.3,.54]]],[GOLD,oval(0,.76,.2,.24)],[PALE,oval(0,.76,.09,.14)]],
  [[BLUE,[[-.5,.55],[-.3,.75],[-.1,.55],[.1,.75],[.3,.55],[.5,.75],[.5,.62],[.3,.42],[.1,.62],[-.1,.42],[-.3,.62],[-.5,.42]]],[BLUE,[[-.5,.2],[-.3,.4],[-.1,.2],[.1,.4],[.3,.2],[.5,.4],[.5,.27],[.3,.07],[.1,.27],[-.1,.07],[-.3,.27],[-.5,.07]]]],
  [[RED,oval(0,.5,.34,.34,18)],[GOLD,oval(0,.5,.22,.22,16)]],
  cat(INK,GOLD),
  [[GREEN,[[-.4,.5],[-.1,.72],[.2,.6],[.45,.78],[.42,.5],[.45,.24],[.2,.42],[-.1,.3]]],[PALE,oval(-.2,.54,.035,.035,8)]],
  [[RED,[[-.05,0],[.05,0],[.05,.6],[-.05,.6]]],[GREEN,[[0,.45],[.3,.95],[.12,1],[0,.62],[-.12,1],[-.3,.95]]]],
  [[INK,[[-.4,.1],[.4,.1],[.4,.24],[-.4,.24]]],[RED,[[-.32,.24],[.32,.24],[.18,.8],[-.18,.8]]],[GOLD,[[-.2,.5],[.2,.5],[.18,.58],[-.18,.58]]]]
];
// draws one on a wall that faces +z of the space you are in. s: how high. flip: it looks the other way
function draw(G,x,y,z,s,flip=1){
  G.forEach(([c,P],i)=>{
    const q=new T.Shape,L=flip<0?P.map(p=>[-p[0],p[1]]).reverse():P;
    // a cat has no corners
    if(P.length==17){q.moveTo(L[0][0]*s,L[0][1]*s);q.splineThru([...L.slice(1),L[0]].map(p=>new T.Vector2(p[0]*s,p[1]*s)))}
    else L.forEach((p,j)=>q[j?'lineTo':'moveTo'](p[0]*s,p[1]*s));
    const g=new T.ShapeGeometry(q,small?2:5),v=g.index.array,n=g.attributes.position;
    // whichever way the outline was drawn, it faces the room
    for(let j=0;j<v.length;j+=3){const a=v[j],b=v[j+1],d=v[j+2];if((n.getX(b)-n.getX(a))*(n.getY(d)-n.getY(a))-(n.getY(b)-n.getY(a))*(n.getX(d)-n.getX(a))<0)[v[j+1],v[j+2]]=[d,b]}
    for(let j=0;j<n.count;j++)g.attributes.normal.setXYZ(j,0,0,1);
    k.add(g,c,0,k.m(x,y,z+.012*(i+1)),SMOOTH)
  })
}
function column1(x,y,z,s,n,id){for(let i=0;i<n;i++)draw(GLYPHS[Math.floor(hash(i,id)*GLYPHS.length)],x,y-i*s*1.18,z,s,hash(id,i)<.5?-1:1)}

// gold that never lay in the open has stayed gold: old bronze indoors hardly turns green, so it is that, in the color of gold
const shiny=(q,from=0)=>{const m=q.cur.m;for(let i=from;i<m.length;i+=3)if(m[i+1]==GILT){m[i+1]=BRONZE;if(m[i]>=0)m[i]=-.2}};

/* ---------- the outside ---------- */
function stones(){
  for(let i=0;i<N;i++){
    const r=at(i),y=i*stepH-.4,h=stepH+(i?0:.4),c=i>=N-4?PALE:SAND,Y=i?y+.4:y,top=i*stepH;
    const slab=(w,d,x,z)=>put(k,hewn(w,h,d,.09),tone(c,i*3+x,.07),BLOCK,x,Y+h/2,z);
    if(top<TALL+.6){
      // hollow: four walls round the room, the front one with the way in
      const t=r-R-.1,m=(r+R+.1)/2;
      slab(r*2,t,0,-m);
      for(const s of[-1,1])slab(t,(R+.1)*2,s*m,0);
      if(top<HIGH)for(const s of[-1,1])slab(r-WAY-.1,t,s*(r+WAY+.1)/2,m);
      else slab(r*2,t,0,m)
    }else slab(r*2,r*2,0,0)
  }
  // single blocks that slid down or are missing their neighbors
  for(let i=0;i<(small?16:44);i++){
    const j=Math.floor(hash(i,1)*(N-3)),r=at(j),e=Math.floor(hash(i,2)*4),u=(hash(i,3)*2-1)*(r-1.2),o=k.o;
    if(e==0&&Math.abs(u)<4&&j<5)continue;
    k.o=o.clone().multiply(k.m(0,0,0,0,e*PI/2,0));
    const s=.7+hash(i,4)*.5;
    blk(k,s*1.7,s,s*1.1,u,(j+1)*stepH+s*.42,r-.62-hash(i,6)*.2,SAND,(hash(i,7)-.5)*.2,(hash(i,5)-.5)*.6,(hash(i,8)-.5)*.2,.08,BLOCK);
    k.o=o
  }
  // the golden top
  const y=N*stepH,r=at(N);
  put(k,hewn(r*2+.5,.35,r*2+.5,.08),GOLD,GILT,0,y+.1,0);
  put(k,new T.CylinderGeometry(.02,r*1.36,stepH*1.7,4,1).rotateY(PI/4).toNonIndexed(),GOLD,GILT,0,y+.25+stepH*.85,0);
  // the way in: two leaning pillars, a beam with a winged sun, and picture writing
  const z=at(0);
  for(const s of[-1,1]){blk(k,1.5,5.6,2.2,s*2.35,2.4,z+.5,PALE,0,0,s*.035,.12,SMOOTH);K.block(s*2.35,z+.5,1.6,2.3,-1,5.4)}
  blk(k,7.4,1.3,2.5,0,5.75,z+.5,PALE,0,0,0,.14,SMOOTH);blk(k,8,.4,2.9,0,6.6,z+.5,SAND,0,0,0,.12,SMOOTH);
  note((X,Y,Z)=>Y>5.1&&Y<6.8&&Math.abs(X)<4&&Math.abs(Z-z-.5)<1.4,-4,4,z-1,z+2);
  tip(k,0,5.75,z+1.78,PI/2,0,0,()=>turn(k,[[.62,0],[.55,.12],[.3,.2],[0,.22]],0,0,0,GOLD,GILT,24));
  for(const s of[-1,1])for(let j=0;j<3;j++)for(let i=0;i<(small?4:7);i++)tip(k,s*(.72+i*.36),5.98-j*.24-i*.02,z+1.77,0,0,-s*(1.25+.06*j),()=>box(k,.16,.42-.03*i,.05,0,0,0,[BLUE,RED,GOLD][j],.02));
  for(const s of[-1,1]){column1(s*2.37,3.95,z+1.63,.62,6,s+7)}
  // steps up to it
  for(let i=0;i<3;i++)blk(k,4-.4*i,.3,1.1,0,-.05+i*.16,z+3.3-i*.75,PALE,0,0,0,.05,SMOOTH);
  note((X,Y,Z)=>Y<FLOOR-.1&&Y>-2&&Math.abs(X)<2&&Z>z-1&&Z<z+3.6,-2,2,z-1,z+4);
  // the solid: each step a square, less the room and the passage
  note((X,Y,Z)=>{
    if(Y<-3||Y>H+1)return false;
    const r=Y<0?W:at(Math.min(N,Math.floor(Y/stepH))),x=Math.abs(X),q=Math.abs(Z);
    if(x>r||q>r)return false;
    if(Y>FLOOR&&(x<R&&q<R&&Y<TALL||x<WAY&&Z>0&&Y<HIGH+FLOOR))return false;
    return!(Math.hypot(X-MIRRORS[0][0],Z-MIRRORS[0][2])<.6&&Y>TALL&&0)
  },-W,W,-W,W)
}
function guard(x,z,ry,g){ // a cat of stone, five metres high, who has seen better days
  const y=g(x,z)-.25,s=1;
  k.at(x,y,z,ry,()=>{
    blk(k,3,1.1,4.6,0,.55,0,SAND,0,0,0,.12,BLOCK);
    for(const e of[-1,1])tip(k,e*1.51,.24,0,0,e*PI/2,0,()=>{for(let i=0;i<5;i++)draw(GLYPHS[(i*3+(x>0?1:4))%8],(i-2)*.8,0,0,.62)});
    put(k,sweep([[0,0],[1.15,0],[1.22,.5],[1.1,1.5],[.86,2.5],[.62,3.2],[.5,3.6],[0,3.8]],0,TAU,small?14:28,{round:1}).scale(.95,1,1.05),PALE,SMOOTH,0,1.1,-.55);
    ball(1,0,2.1,-1,PALE,1.2,.98,1.15);
    for(const e of[-1,1]){
      put(k,sweep([[0,0],[.34,0],[.3,.4],[.27,1.6],[.34,2.4],[0,2.6]],0,TAU,small?8:16,{round:1}),PALE,SMOOTH,e*.48,1.1,.72);
      ball(.4,e*.48,1.32,1.12,PALE,1,.62,1.5);
      ball(.62,e*.92,1.62,-.35,PALE,.7,.9,1.4)
    }
    // head, ears, a face that waits
    ball(.8,0,5.15,-.1,PALE,1.04,.94,1);ball(.4,0,4.9,.58,PALE,1.2,.78,.85);ball(.1,0,5.06,.93,RED,1.3,.8,.6);
    for(const e of[-1,1]){if(!(x>0&&e>0))tip(k,e*.52,5.7,-.2,-.08,e*.25,-e*.2,()=>{
      put(k,new T.ConeGeometry(.36,1,small?8:14).scale(1,1,.5),PALE,SMOOTH,0,.34,0);
      put(k,new T.ConeGeometry(.2,.66,8).scale(1,1,.3),RED,SMOOTH,0,.27,.13)
    });
      ball(.17,e*.34,5.3,.6,GOLD,1.25,.8,.45,GILT);ball(.075,e*.35,5.3,.68,INK,.6,1.3,.5);k.pipe([[e*.12,5.32,.68],[e*.35,5.46,.62],[e*.62,5.36,.42],[e*.74,5.26,.28]],.04,INK)}
    tip(k,0,4.25,-.25,.12,0,0,()=>{
      for(let i=0;i<3;i++)put(k,sweep([[.62+i*.13,-.09-i*.14],[.72+i*.13,-.08-i*.14],[.74+i*.13,.04-i*.14],[.6+i*.13,.05-i*.14]],0,TAU,small?14:26,{round:1}),i%2?GOLD:BLUE,i%2?GILT:SMOOTH)
    });
    k.pipe([[1,1.35,-1.5],[1.42,1.35,-.6],[1.3,1.35,.6],[.95,1.35,1.3]],.17,PALE)
  });
  K.block(x,z,3,4.6,y,y+3.4,ry);K.post(x+S(ry)*-.3,z+C(ry)*-.3,1,y+3,y+6)
}
function obelisk(x,z,h,cut,g,id){
  const y=g(x,z)-.4,w=.62;
  k.at(x,y,z,id*.1-.1,()=>{
    blk(k,1.9,.7,1.9,0,.35,0,SAND,0,0,0,.1,BLOCK);
    const t=cut||1,q=new T.CylinderGeometry(w*(1-.32*t)*1.414,w*1.414,h*t,4,1).rotateY(PI/4).toNonIndexed();
    q.computeVertexNormals();q.setIndex([...Array(q.attributes.position.count).keys()]);
    put(k,q,PALE,SMOOTH,0,.7+h*t/2,0);
    if(!cut)put(k,new T.CylinderGeometry(.01,w*.68*1.414,.95,4,1).rotateY(PI/4).toNonIndexed(),GOLD,GILT,0,.7+h+.47,0);
    for(let f=0;f<(small?2:4);f++)tip(k,0,0,0,0,f*PI/2,0,()=>{
      for(let i=0;i<Math.floor(h*t/.95);i++){const Y=.95+i*.92,r=w*(1-.32*(Y-.2)/h);draw(GLYPHS[Math.floor(hash(i+f*9,id)*8)],0,Y,r+.045,.62*(r/w))}
    })
  });
  K.block(x,z,1.5,1.5,y,y+h*(cut||1)+.6)
}
function grounds(g){
  for(const s of[-1,1]){guard(s*5.6,W+4.2,-s*.16,g);obelisk(s*4.6,W+10.5,8,0,g,s+2);obelisk(s*4.8,W+15.6,8,s>0?.42:0,g,s+5)}
  // the top of the broken one lies beside it
  tip(k,8.6,g(8.6,W+14)+.3,W+14,PI/2-.06,.9,0,()=>{
    const q=new T.CylinderGeometry(.46*1.414,.6*1.414,3.6,4,1).rotateY(PI/4).toNonIndexed();
    put(k,q,PALE,SMOOTH);
    put(k,new T.CylinderGeometry(.01,.46*1.414,.95,4,1).rotateY(PI/4).toNonIndexed(),GOLD,GILT,0,2.27,0)
  });
  // slabs of the old road, half under the sand
  for(let i=0;i<(small?10:26);i++){
    const x=(i%3-1)*1.75+(hash(i,1)-.5)*.2,z=W+4.4+Math.floor(i/3)*1.55;
    if(hash(i,5)<.18)continue;
    blk(k,1.65,.3,1.45,x,g(x,z)-.06+hash(i,2)*.05,z,SAND,(hash(i,3)-.5)*.08,(hash(i,4)-.5)*.08,0,.05,SMOOTH)
  }
  for(const s of[-1,1])brazier(k,s*3,g(s*3,W+7.4)-.1,W+7.4,.9,15,EMBER);
  rubble(k,-13,W+1.5,8,2,1.2,g(-13,W+1.5));rubble(k,W+1.4,-6,9,2.4,1.3,g(W+1.4,-6));rubble(k,-W-1.2,6,7,2,1.1,g(-W-1.2,6));
  for(let i=0;i<(small?16:54);i++){
    const a=i*2.399,r=W*1.12+hash(i,31)*5,m=1/Math.max(Math.abs(S(a)),Math.abs(C(a))),x=S(a)*Math.min(r*m,r+5),z=C(a)*Math.min(r*m,r+5);
    if(Math.abs(x)<8&&z>0)continue;
    sprig(x,g(x,z)-.06,z,hash(i,33),hash(i,34),1.1)
  }
  for(let i=0;i<(small?5:22);i++){
    const j=1+Math.floor(hash(i,41)*8),r=at(j)+.45,e=Math.floor(hash(i,42)*4),u=(hash(i,43)*2-1)*r,[x,z]=e%2?[(e-2)*r,u]:[u,(e-1)*r];
    if(z>r-1&&Math.abs(x)<4)continue;
    sprig(x,j*stepH,z,hash(i,44)*.8,hash(i,45),.8)
  }
}

/* ---------- the room ---------- */
// where the ray goes: from the ceiling to three mirrors and then to the sun on the wall
const MIRRORS=[[-3.2,FLOOR+1.55,2.9],[3.3,FLOOR+1.55,1.2],[-3.2,FLOOR+1.55,-1.1]],SUN=[0,FLOOR+3.75,-R+.3],SKY=[-3.2,TALL,2.9],BOX=[0,FLOOR,-3.35];
function room(){
  inside(k,()=>{
    // floor, walls and ceiling, each plastered and painted
    put(k,hewn(R*2+.1,.3,R*2+.1,.02),SAND,44,0,FLOOR-.15,0);
    put(k,hewn(WAY*2+.2,.3,W-R+.6,.02),SAND,BLOCK,0,FLOOR-.155,(W+R)/2+.2);
    const wall=(x,z,ry,gap)=>k.at(x,FLOOR,z,ry,()=>{
      const h=TALL-FLOOR,w=R*2;
      if(gap){for(const s of[-1,1])put(k,hewn(R-WAY,h,.2,.01),PALE,SMOOTH,s*(R+WAY)/2,h/2,0);put(k,hewn(WAY*2,h-HIGH,.2,.01),PALE,SMOOTH,0,HIGH+(h-HIGH)/2,0)}
      else put(k,hewn(w,h,.2,.01),PALE,SMOOTH,0,h/2,0);
      // a dark foot, a band of gold and blue under the ceiling
      for(const s of gap?[-1,1]:[0]){const b=gap?R-WAY:w,X=gap?s*(R+WAY)/2:0;put(k,hewn(b,.55,.06,.01),INK,SMOOTH,X,.27,.12);put(k,hewn(b,.08,.07,.01),GOLD,GILT,X,.58,.13)}
      put(k,hewn(w,.08,.07,.01),GOLD,GILT,0,h-.95,.13);put(k,hewn(w,.5,.05,.01),BLUE,SMOOTH,0,h-.6,.12);
      for(let i=0;i<(small?8:16);i++)draw(GLYPHS[3],(i+.5)/(small?8:16)*w-R,h-.76,.15,.32)
    });
    wall(0,-R,0);wall(-R,0,PI/2);wall(R,0,-PI/2);wall(0,R,PI,1);
    // cats, one behind the other, all on the way to the fish
    for(const s of[-1,1])k.at(s*(R-.12),FLOOR,0,-s*PI/2,()=>{
      for(let i=0;i<4;i++)draw(cat(i%2?INK:'#5a3a24',i%2?GOLD:BLUE),s*(-3+i*1.9)*-1,.85,0,2.5-.0*i,s);
      for(let i=0;i<3;i++)draw(GLYPHS[5],s*(-2.1+i*1.9)*-1,3.45,0,.75,-s)
    });
    for(const s of[-1,1]){
      k.at(0,FLOOR,-R+.12,0,()=>{column1(s*4.45,4.15,0,.62,5,s*3+8);column1(s*3.7,4.15,0,.62,5,s*5+9)});
      k.at(0,FLOOR,R-.12,PI,()=>{column1(s*2,4.1,0,.62,5,s+15);column1(s*2.8,4.1,0,.62,5,s+19)})
    }
    for(const s of[-1,1])k.at(s*(WAY+.02),FLOOR,(W+R)/2,-s*PI/2,()=>{
      for(let j=0;j<3;j++)for(let i=0;i<(small?6:11);i++)draw(GLYPHS[Math.floor(hash(i+j*20,s+30)*8)],(i-5)*.95,.8+j*.85,0,.64,hash(i,j)<.5?1:-1)
    });
    // the ceiling: deep blue, with a hole for the sun
    for(const[w,d,x,z]of[[R*2,R-SKY[2]-.6,0,(R+SKY[2]+.6)/2],[R*2,R+SKY[2]-.6,0,(SKY[2]-.6-R)/2],[R+SKY[0]-.6,1.2,(SKY[0]-.6-R)/2,SKY[2]],[R-SKY[0]-.6,1.2,(R+SKY[0]+.6)/2,SKY[2]]])put(k,hewn(w,.2,d,.01),'#173f66',SMOOTH,x,TALL+.1,z);
    for(let i=0;i<4;i++){const o=k.o;k.o=o.clone().multiply(k.m(SKY[0],TALL+1.205,SKY[2],0,i*PI/2,0));put(k,hewn(1.5,2.4,.2,.01),SAND,BLOCK,0,0,-.705);k.o=o}
    put(k,hewn(1.5,.1,1.5,.01),'#ffffff',45,SKY[0],TALL+2.3,SKY[2]);
    for(const a of[-1,1])for(const b of[-1,1])column(k,a*4.15,FLOOR,b*4.15,.42,TALL-FLOOR,{});
    // the sun on the wall, with hands at the ends of its rays
    tip(k,SUN[0],SUN[1],SUN[2]-.14,PI/2,0,0,()=>turn(k,[[.95,0],[.98,.06],[.86,.1],[.8,.2],[.45,.3],[0,.33]],0,0,0,GOLD,GILT,36));
    for(let i=0;i<16;i++){
      const a=i/16*TAU,l=i%2?.75:1.05;
      tip(k,SUN[0]+S(a)*(1.1+l/2),SUN[1]+C(a)*(1.1+l/2),SUN[2]-.1,0,0,-a,()=>{box(k,.1,l,.06,0,0,0,GOLD,.02,GILT);ball(.1,0,l/2,.02,GOLD,1,1,.5,GILT,8)})
    }
    // the box. It is a rather small one
    const[x,y,z]=BOX;
    blk(k,3.4,.35,2.1,x,y+.17,z,SAND,0,0,0,.06,BLOCK);
    for(const s of[-1,1]){box(k,.16,.8,1,x+s*.8,y+.75,z,GOLD,.03,GILT);box(k,1.76,.8,.14,x,y+.75,z+s*.5,GOLD,.03,GILT)}box(k,1.6,.12,1,x,y+.41,z,BLUE,.02);
    k.at(x,y+.36,z+.575,0,()=>{for(let i=0;i<4;i++)draw([4,1,5,0].map(q=>GLYPHS[q])[i],(i-1.5)*.42,.12,0,.5)});
    for(const m of MIRRORS){turn(k,[[.55,0],[.5,.12],[.2,.2],[.1,.4],[.09,.62],[.16,.7],[0,.72]],m[0],FLOOR,m[2],GOLD,GILT,16);K.post(m[0],m[2],.42,FLOOR,FLOOR+2)}
    for(const s of[-1,1])for(let i=0;i<3;i++)turn(k,[[0,0],[.16,0],[.26,.2],[.24,.42],[.13,.55],[.16,.62],[0,.62]],s*(2.3+i*.55),FLOOR,-4.3+.25*(i%2),[BLUE,'#e8d8b0',RED][i],SMOOTH,12)
  },.62);
  shiny(k);
  K.block(BOX[0],BOX[2],1.9,1.2,0,FLOOR+1.15);
  // first the ray, then the sun, then the passage
  lamp(SKY[0],TALL-2.2,SKY[2],0,8,'#ffe6b0',2.6);
  lamp(SUN[0],SUN[1],SUN[2]+1.2,0,14,'#ffc45a',2.5);
  lamp(0,2.8,W-3.4,0,9,EMBER,2)
}
/* what moves or wakes */
const mirror=q=>{ // its face looks along +z
  k=q;
  tip(k,0,0,0,PI/2,0,0,()=>turn(k,[[.66,-.05],[.74,-.05],[.77,0],[.74,.05],[.66,.05],[.66,-.05]],0,0,0,GOLD,GILT,30));
  put(k,new T.CircleGeometry(.68,small?18:32),'#ffe9b0',GLASS,0,0,.02,0,0,0,.25);
  put(k,new T.CircleGeometry(.68,small?18:32),'#b9793f',BRONZE,0,0,-.02,0,PI,0);
  tip(k,0,0,-.03,-PI/2,0,0,()=>turn(k,[[.42,0],[.36,.05],[.16,.07],[.1,.12],[0,.13]],0,0,0,GOLD,GILT,20));
  shiny(k)
};
const lid=q=>{
  k=q;
  box(k,1.9,.16,1.24,0,.08,0,GOLD,.05,GILT);
  box(k,1.5,.1,.86,0,.2,0,BLUE,.04);
  ball(.2,0,.38,.1,GOLD,1.1,.8,1,GILT);
  for(const s of[-1,1])put(k,new T.ConeGeometry(.08,.24,8),GOLD,GILT,s*.12,.56,.04);
  shiny(k)
};
const glow=q=>{ // lines of light up the four edges, and a flame on the golden top
  k=q;
  const y0=N*stepH,line=(a,b,r)=>{
    const g=new T.CylinderGeometry(r,r,1,6),A=new T.Vector3(...a),B=new T.Vector3(...b),d=B.clone().sub(A),l=d.length(),u=g.attributes.uv;
    for(let i=0;i<u.count;i++)u.setXY(i,u.getY(i)*l,1);
    k.add(g,'#ffc45a',1,new T.Matrix4().compose(A.add(B).multiplyScalar(.5),new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize()),new T.Vector3(1,l,1)),LINE)
  };
  for(const a of[-1,1])for(const b of[-1,1])for(let i=0;i<N;i++){
    const r=at(i)+.03,r1=at(i+1)+.03;
    line([a*r,i*stepH,b*r],[a*r,(i+1)*stepH,b*r],.13);
    line([a*r,(i+1)*stepH,b*r],[a*r1,(i+1)*stepH,b*r1],.13)
  }
  K.shard(k,0,y0+3,0,.55,2,0,0,'#ffd27a');
  // stars on the ceiling
  for(let i=0;i<60;i++){
    const x=(hash(i,71)-.5)*9.2,z=(hash(i,72)-.5)*9.2;
    if(Math.hypot(x-SKY[0],z-SKY[2])<1.1)continue;
    put(k,new T.SphereGeometry(.035+.035*hash(i,73),6,4),'#ffe9a8',GLASS,x,TALL-.02,z,0,0,0,1)
  }
  put(k,sweep([[.98,0],[1.04,.02],[1.04,.06],[.98,.08]],0,TAU,36),'#ffd27a',GLASS,SUN[0],SUN[1],SUN[2]-.1,PI/2,0,0,1)
};
const site=NOOKKIT.add({id:'pyramid',name:'The Sunken Pyramid',sub:'Something inside is waiting for the sun.',
  hint:'It has a point, somewhere on the Table Reefs.',region:'mesa',x:-140,z:-820,ry:1.57,r:25,
  bare:[[0,0,21],[0,19,9],[0,29,8]],stand:[9,4,42],look:[-1,8.5,0],
  plan:()=>[BOX[0],BOX[1]+1.35,BOX[2]],
  cols:[[0,0,17,22]],
  signs:[['HERE RESTS MEOWHOTEP, FOR THE NINTH TIME',3.2,0,FLOOR+.18,BOX[2]+1.09,0,'#1d2a30','#e6cf9c']],
  *build(o){
    small=o.small;
    const step=function*(n,at,r,f,see){k=o.open(n,at,r,see);f();yield o.part()};
    yield*step('stones',[0,9,0],24,stones);
    yield*step('grounds',[0,3,20],18,()=>grounds(o.g));
    yield*step('room',[0,3,3],12,room,70)
  }});
return{MIRRORS,SUN,SKY,BOX,H,TOP:N*stepH,site,mirror,lid,glow}
})();
