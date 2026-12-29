/* The island the Hanging Gardens stood on. It went down in one piece, so its harbor is still there: a stone quay, reed boats that are
   still tied up although they lie on the bottom, one empty mooring, a few houses you can swim through, and a stair up to the
   Processional Way and the Ishtar Gate. The shape of the ground (cliffs, the ledge the waves cut, the bay) is ISLE and shore() in js/babylon.js.
   Load after canalpark.js. No global: it adds its maker to BABYLON.more. Everything is in the gardens' own space, home and the sea are at +z. */
(()=>{
const K=ATLANTIS.kit,B=BABYLON,M=MASONRY,{T,PI,TAU,S,C,mix,ss,hash,GOLD,EMBER,blk,put,post,block,bar,lamp,sweep,brazier,jar}=K;
const{BRICK,PALE,DARK,BLUE,DEEP,YEL,GL,flat,plant,bed0}=B.kit,{WOOD,WINE,TEAL,turn,table,stool,carpet}=M;
const I=B.ISLE,Q=I.quay,REED='#d0b062',ROPE='#c2a06a',LINEN='#efe3c8',W=38;
let k,small=false;
const cushion=(x,y,z,c,s)=>k.add(new T.SphereGeometry(.5*s,small?8:14,small?5:8).scale(1,.36,1),c,0,k.m(x,y+.17*s,z),47);
const rope=(P,r=.05)=>k.pipe(P,r,ROPE);

/* ---------- the way up: a wide stair in the line of the street ---------- */
function wayUp(){
  const w=12,X=w/2+1.1,z0=I.foot,z1=I.top,y1=GL-.02;
  M.flight(k,0,z0,z1,w,Q,y1);
  // the street reaches the top of it
  blk(k,w,1.2,6,0,y1-.6,z1-3,PALE,0,0,0,.05,61);block(0,z1-3,w,6,y1-1.2,y1);
  const l=Math.hypot(z0-z1,y1-Q),t=Math.atan2(y1-Q,z0-z1);
  for(const[a,x,o,c]of[[3.4,0,.2,BLUE],[.32,1.8,.24,YEL],[.32,-1.8,.24,YEL]])blk(k,a,.3,l,x,(Q+y1)/2+o-.12,(z0+z1)/2,c,t,0,0,.04,62);
  const n=9,L=(z0+1.5-z1)/n;
  for(const s of[-1,1]){
    for(let i=0;i<n;i++){
      const z=z1+(i+.5)*L,h=mix(y1,Q,Math.min(1,i*L/(z0-z1)))+1.5,y0=Q-2,x=s*X;
      blk(k,2.2,h-y0,L+.02,x,(h+y0)/2,z,i%2?BRICK:PALE,0,0,0,.05,61);
      blk(k,2.5,.34,L+.04,x,h-.1,z,BLUE,0,0,0,.05,62);
      block(x,z,2.2,L,y0,h);
      for(let j=0;j<2;j++){const q=hash(i*2+j,s+4);plant(['stag','plate','tuft','brain','vase'][Math.floor(q*5)],x+(hash(i,j)-.5)*.8,h+.04,z+(j-.5)*L*.5,.5+q*.35,q>.4&&q<.6?B.GREENS[i%5]:B.HUES[(i+j)%5][i%5],'')}
      plant('drape',x+s*1.13,h+.05,z,.8+hash(i,s)*.9,B.GREENS[i%5],'',s*PI/2)
    }
    brazier(k,s*(X+3.2),Q,z0+1.2,1.15,17,EMBER,3)
  }
}

/* ---------- the quay ---------- */
const MOOR=[-29,-17,17,29],EMPTY=2;
function quay(){
  const z=I.edge,y0=I.pool-2.4;
  flat([[-W-3,I.back+4,W+3,z]],Q,{c:PALE,kd:61});block(0,(I.back+4+z)/2,W*2+6,z-I.back-4,Q-3,Q);
  // the wall down to the bottom, with stone piers, wooden posts the boats rubbed against, and a dark line where the water used to stand
  blk(k,W*2+4,Q-.2-y0,1.6,0,(Q-.2+y0)/2,z,DARK,0,0,0,.06,61);
  blk(k,W*2+4,.5,2.2,0,Q-.2,z+.05,PALE,0,0,0,.08,61);
  blk(k,W*2+3.9,.5,1.74,0,I.old,z,DEEP,0,0,0,.04,62);
  block(0,z,W*2+4,1.7,y0,Q+.06);
  for(let i=0;i<=12;i++){
    const x=(i-6)*6;
    if(Math.abs(x)<5)continue;
    blk(k,1.1,Q-.6-y0,.9,x,(Q-.6+y0)/2,z+1,PALE,0,0,0,.07,61);
    k.st([x+3,y0,z+1.15],[x+3,Q+.7,z+1.15],.2,WOOD,small?6:9)
  }
  // steps that went down into the water
  M.flight(k,0,z+9.6,z+.75,7,I.pool-.1,Q);
  for(const s of[-1,1]){blk(k,.8,Q-y0-1.5,5,s*3.9,(Q+y0)/2-1.2,z+3.2,PALE,0,0,0,.06,61);block(s*3.9,z+3.2,.8,5,y0,Q-1.9)}
  // the moorings: bronze posts with a line on each
  MOOR.forEach((x,i)=>{
    turn(k,[[.46,0],[.46,.12],[.3,.22],[.24,.75],[.42,.92],[.42,1.08],[0,1.16]],x,Q,z-1.1,GOLD,43,small?10:18);post(x,z-1.1,.4,Q,Q+1.1);
    k.add(new T.TorusGeometry(.32,.06,6,small?10:18),ROPE,0,k.m(x,Q+.5,z-1.1,PI/2),47);k.add(new T.TorusGeometry(.33,.06,6,small?10:18),ROPE,0,k.m(x,Q+.62,z-1.1,PI/2+.1),47);
    if(i==EMPTY){
      // this one was untied from the other end: it hangs down the wall and lies in a curl on the bottom
      const P=[[x+.3,Q+.55,z-1],[x+.4,Q+.12,z-.2],[x+.45,Q+.1,z+1.1],[x+.46,Q-1,z+1.35],[x+.5,I.pool+1,z+1.4],[x+.6,I.pool+.12,z+2.2]];
      for(let j=0;j<11;j++){const a=j*.75,r=1.5-j*.1;P.push([x+.4+S(a)*r,I.pool+.1+j*.012,z+3.6-C(a)*r])}
      rope(P)
    }
  })
}
// the two arms of the harbor. The left one turns in and had the light on its end
function arms(){
  const y0=I.pool-6,arm=(x,z,w,d,o=0)=>{blk(k,w,Q-y0,d,x,(Q+y0)/2,z,DARK,0,0,0,.1,61);blk(k,w+.5,.5,d+.5,x,Q-.22-o,z,PALE,0,0,0,.1,61);block(x,z,w+.4,d+.4,y0,Q+.05);blk(k,w+.16,.5,d+.16,x,I.old-.03-o,z,DEEP,0,0,0,.05,62)};
  arm(-W-.5,I.edge+15.4,6,33);arm(-W+8.4,I.edge+29.4,11.6,6,.02);arm(W+.5,I.edge+13.4,6,29);
  // a low wall on the side where the waves came from
  blk(k,1,1.1,33,-W-3,Q+.5,I.edge+15.4,BRICK,0,0,0,.07,61);block(-W-3,I.edge+15.4,1,33,Q,Q+1.05);blk(k,17,1.1,1,-W+5.4,Q+.48,I.edge+31.9,BRICK,0,0,0,.07,61);block(-W+5.4,I.edge+31.9,17,1,Q,Q+1.05);
  blk(k,1,1.1,29,W+3,Q+.5,I.edge+13.4,BRICK,0,0,0,.07,61);block(W+3,I.edge+13.4,1,29,Q,Q+1.05);
  // the light: a round tower in three steps, with a bowl of fire on top
  const x=-W+15.4,z=I.edge+29.4;
  turn(k,[[4.6,-13],[4.4,.3],[3.2,.35],[3,4.6],[3.3,4.7],[3.3,5.2],[2.2,5.25],[2,8.6],[2.4,8.8],[2.4,9.3],[0,9.3]],x,Q,z,PALE,47,small?16:30);
  k.add(new T.TorusGeometry(3.32,.16,6,small?18:36),BLUE,0,k.m(x,Q+4.95,z,PI/2),62);k.add(new T.TorusGeometry(2.42,.14,6,small?16:32),YEL,0,k.m(x,Q+9.05,z,PI/2),62);
  post(x,z,4.5,Q-13,Q+.3);post(x,z,3.2,Q,Q+5.2);post(x,z,2.3,Q+5,Q+9.3);
  brazier(k,x,Q+9.3,z,1.2,24,EMBER,4);
  brazier(k,W+.5,Q,I.edge+25.4,1,14,EMBER,2.6)
}

/* ---------- reed boats ---------- */
// a bundle of reeds that gets thin towards both ends, tied every metre
function bundle(P,r){
  const cv=new T.CatmullRomCurve3(P.map(p=>new T.Vector3(...p))),m=small?12:30,g=new T.TubeGeometry(cv,m,1,small?6:9),p=g.attributes.position,n=g.attributes.normal,w=small?7:10;
  for(let i=0;i<p.count;i++){
    const t=Math.floor(i/w)/m*2-1,tie=Math.abs(((t+1)*4.5)%1-.5)<.1?.9:1,q=r*(1-.72*Math.pow(Math.abs(t),3))*tie-1;
    p.setXYZ(i,p.getX(i)+n.getX(i)*q,p.getY(i)+n.getY(i)*q,p.getZ(i)+n.getZ(i)*q)
  }
  g.computeVertexNormals();
  const c=new T.Color;
  k.add(g,(x,y,z)=>c.set(Math.abs((z*1.05+9)%1-.5)<.1?'#7a5a34':REED).multiplyScalar(.86+.2*hash(Math.round(x*9),Math.round(y*9))),0,null,47)
}
// bow towards -z, about nine metres long
function boat(x,z,ry,rz,i){
  const line=(o,h)=>[-1,-.8,-.5,-.2,.2,.5,.8,1].map(u=>[o*Math.pow(Math.max(0,1-u*u),.55),.34+h*(1-u*u)+.35*u*u+2.1*Math.pow(Math.abs(u),4.5),u*4.4]);
  const y=I.pool-.12;
  k.at(x,y,z,ry,()=>k.at(0,0,0,0,()=>{
    const o=k.o;
    k.o=o.clone().multiply(k.m(0,.18,0,0,0,rz));
    for(const e of[-.45,0,.45])bundle(line(e,0),.4);
    for(const e of[-1.02,1.02])bundle(line(e,.42),.3);
    // a thwart, a paddle and what it carried
    blk(k,2,.12,.5,0,.92,1.3,WOOD,0,0,0,.03,47);
    k.st([.55,.95,-1.6],[.3,1.02,1.5],.05,WOOD,6);blk(k,.3,.06,.8,.58,.95,-1.95,WOOD,0,.08,0,.02,47);
    if(i!=1)jar(k,-.2,.62,-.4,.62,i*3+1),jar(k,.4,.62,-1,.5,i*3+4);
    else for(let j=0;j<3;j++)blk(k,.62,.46,.6,(j-1)*.55,.92,-.4-(j%2)*.7,j%2?'#a87444':WOOD,0,j*.2,0,.04,47);
    k.o=o
  }));
  const c=C(ry),s=S(ry),at=u=>[x+s*u*4.3,y+.7,z+c*u*4.3];
  bar(at(-.75),at(.75),1);
  return[x-s*4.35,y+2.7,z-c*4.35]
}
function boats(){
  const z=I.edge;
  MOOR.forEach((x,i)=>{
    if(i==EMPTY)return;
    const b=boat(x+[.6,-.9,0,1.2][i],z+7.6+(i%2)*.7,[.12,-.2,0,.3][i],[.2,-.16,0,.24][i],i);
    rope([[x+.3,Q+.55,z-1],[x+.35,Q+.14,z-.2],[x+.4,Q+.1,z+1.1],[mix(x,b[0],.5),(Q+b[1])/2-1,z+2],[b[0],b[1],b[2]]]);
    k.add(new T.TorusGeometry(.2,.05,5,12),ROPE,0,k.m(b[0],b[1],b[2],.4),47)
  });
  // an old one, turned over on the quay to be mended, and reeds for it
  const X=-24,Z=265.6;
  k.at(X,Q+1.75,Z,PI/2+.1,()=>{const o=k.o;k.o=o.clone().multiply(k.m(0,0,0,0,0,PI));const L=e=>[-1,-.6,-.2,.2,.6,1].map(u=>[e*Math.pow(Math.max(0,1-u*u),.55),.34+.3*u*u+.9*Math.pow(Math.abs(u),4.5),u*3.6]);for(const e of[-.8,-.4,0,.4,.8])bundle(L(e),.36);k.o=o});
  bar([X-2.6,Q+1.2,Z],[X+2.6,Q+1.2,Z],.9);
  for(const e of[-1.7,1.7])blk(k,.4,1.05,2.2,X+e,Q+.52,Z,WOOD,0,0,0,.05,47);
  for(let i=0;i<6;i++)k.st([X-6.4+(i%3)*.5,Q+.25+(i>2?.42:0),Z-1.6],[X-6.3+(i%3)*.5,Q+.25+(i>2?.42:0),Z+1.8],.24,REED,small?5:8)
}

/* ---------- houses. Thick walls with real openings: you can swim into every one of them ---------- */
const FH=3.7;
/* side: [ax, sign]. o: openings, each {u: where along the wall, w: half as wide, a, b: from which height to which} */
function wall(x,z,w,d,ax,s,y,o,c){
  const L=(ax=='z'?w:d)-(ax=='z'?0:1),at=(ax=='z'?d:w)/2-.25,part=(u0,u1,a,b)=>{
    if(u1-u0<.02||b-a<.02)return;
    const m=(u0+u1)/2,X=ax=='z'?x+m:x+s*at,Z=ax=='z'?z+s*at:z+m,D=ax=='z'?[u1-u0,.5]:[.5,u1-u0];
    blk(k,D[0],b-a,D[1],X,y+(a+b)/2,Z,c,0,0,0,.015,61);
    block(X,Z,D[0],D[1],y+a,y+b)
  };
  let u=-L/2;
  for(const q of o){part(u,q.u-q.w,0,FH);part(q.u-q.w,q.u+q.w,0,q.a);part(q.u-q.w,q.u+q.w,q.b,FH);u=q.u+q.w;
    // a wooden beam over it, and a glazed frame round a door
    const X=ax=='z'?x+q.u:x+s*(at+.06),Z=ax=='z'?z+s*(at+.06):z+q.u;
    blk(k,...(ax=='z'?[q.w*2+.9,.26,.56]:[.56,.26,q.w*2+.9]),X,y+q.b+.12,Z,q.a?WOOD:BLUE,0,0,0,.04,q.a?47:62)
  }
  part(u,L/2,0,FH)
}
function house([x,z,w,d,n,door,c,id]){
  const out=(ax,s)=>ax+s;
  for(let f=0;f<n;f++){
    const y=Q+f*FH;
    for(const ax of['z','x'])for(const s of[-1,1]){
      const L=ax=='z'?w:d,o=[];
      if(!f&&out(ax,s)==door){
        o.push({u:-L*.16,w:.95,a:0,b:2.7});
        if(L>6.5)o.push({u:L*.27,w:.6,a:1.2,b:2.3})
      }else if(f||hash(x+f,ax=='z'?s:s+4)<.62)for(const e of f?[-1,1]:[1])o.push({u:e*L*.22,w:f?.8:.55,a:f?.8:1.3,b:f?2.6:2.3});
      wall(x,z,w,d,ax,s,y,o,c)
    }
    // the floor of the storey above, with a hole for the ladder, or the roof
    const t=y+FH,roof=f==n-1,X=x+w/2-1.5,Z=z-d/2+1.5,h=.95;
    const P=roof?[[x-w/2-.15,z-d/2-.15,x+w/2+.15,z+d/2+.15]]:[[x-w/2+.06,z-d/2+.06,X-h,z+d/2-.06],[X-h,Z+h,x+w/2-.06,z+d/2-.06],[X-h,z-d/2+.06,x+w/2-.06,Z-h],[X+h,Z-h,x+w/2-.06,Z+h]];
    for(const[a,b,e,g]of P){blk(k,e-a,.24,g-b,(a+e)/2,t+.1,(b+g)/2,roof?PALE:WOOD,0,0,0,.02,roof?61:47);block((a+e)/2,(b+g)/2,e-a,g-b,t-.02,t+.22)}
    if(!roof){for(const e of[-.4,.4])k.st([X+e,y,Z+.75],[X+e,t+1,Z+.55],.06,WOOD,6);for(let i=1;i<11;i++)k.st([X-.4,y+i*.4,Z+.75-i*.018],[X+.4,y+i*.4,Z+.75-i*.018],.04,WOOD,5)}
    // the ends of the beams that carry it
    for(let i=0;i<Math.round(w/1.5);i++)for(const s of[-1,1])k.st([x-w/2+.8+i*1.5,t-.2,z+s*(d/2-.3)],[x-w/2+.8+i*1.5,t-.2,z+s*(d/2+.35)],.13,WOOD,small?5:7)
  }
  // a low wall round the roof, where people slept in summer
  const y=Q+n*FH+.2;
  for(const s of[-1,1]){blk(k,w+.3,.8,.35,x,y+.4,z+s*(d/2-.02),c,0,0,0,.05,61);block(x,z+s*d/2,w,.35,y,y+.8);blk(k,.35,.8,d-.4,x+s*(w/2-.02),y+.4,z,c,0,0,0,.05,61);block(x+s*w/2,z,.35,d,y,y+.8);blk(k,w+.4,.16,.45,x,y+.86,z+s*(d/2-.02),YEL,0,0,0,.03,62)}
  plant('drape',x-w*.2,y+.75,z+d/2+.18,.6,B.GREENS[id%5],'',0);
  plant(['stag','plate','vase'][id%3],x+w*.2,y,z-d*.15,.7,B.HUES[id%5][id%5],'');
  INSIDE[id%INSIDE.length](x,z,w,d,Q,id);
  lamp(x,Q+2.6,z,2.4,8,'#ffc078',1.4)
}
const jars=(x,z,n,s,dx,dz,id)=>{for(let i=0;i<n;i++)jar(k,x+dx*i,Q,z+dz*i,s*(.85+.25*hash(i,id)),i*3+id)};
const INSIDE=[
  // the harbor master: a table with tablets
  (x,z,w,d,y,id)=>{table(k,x-w/2+1.7,y,z-.6,1.3,2.6,.9,WOOD);stool(k,x-w/2+3,y,z-.6,WINE);for(let i=0;i<5;i++)blk(k,.4,.08,.55,x-w/2+1.5+(i%2)*.45,y+.95+(i>>2)*.09,z-1.5+i*.4,'#cf8658',0,i*.4,0,.02,47);jars(x+w/2-1,z+d/2-1,2,.7,-.9,0,id)},
  // a store of oil and grain
  (x,z,w,d,y,id)=>{jars(x-w/2+1,z-d/2+1.1,4,.9,1.05,0,id);jars(x-w/2+1,z-d/2+2.2,3,.8,1.05,0,id+2);for(let i=0;i<4;i++)blk(k,.95,.8,.95,x+w/2-1.2-(i==3?.5:0),y+.4+(i==3?.8:0),z+d/2-1.2-i%3*1.05,i%2?'#a87444':WOOD,0,i*.1,0,.05,47)},
  // a family: a mat to sleep on, a low table, a lamp
  (x,z,w,d,y,id)=>{carpet(k,x-.4,y,z+.2,2.6,3.2,'#a8325a');for(let i=0;i<3;i++)cushion(x-w/2+1.2,y,z-1+i*1.1,[TEAL,'#e0a03a',WINE][i],.9);jars(x+w/2-1,z+d/2-1,2,.6,-.8,0,id);blk(k,1.7,.34,2.4,x-w/2+1.5,y+.17,z+d/2-1.9,LINEN,0,0,0,.1,47)}
];
// x, z, half sizes no: width, depth, storeys, which side the door is on, colour of the brick, what is in it
const HOUSES=[[-17.5,254.5,8,7.5,1,'z1',BRICK,0],[-31,254,9.5,8.5,2,'z1',PALE,1],[-24.5,241.6,9,7,1,'x1',DARK,2],[17.5,254.5,8.5,7.5,1,'z1',PALE,2],[31,253.5,8.5,8,2,'z1',BRICK,1],[24,241.4,8.5,7,1,'x-1',BRICK,0]];

/* ---------- things of the harbor ---------- */
function gear(){
  const z=I.edge;
  // a crane of two poles, with a net of jars still in the air
  const X=9.4,Z=z-2.6,top=[X,Q+7.4,z+3.2];
  for(const e of[-1.5,1.5]){k.st([X+e,Q,Z],top,.17,WOOD,small?6:9);blk(k,.9,.3,.9,X+e,Q+.15,Z,PALE,0,0,0,.05,61);post(X+e,Z,.35,Q,Q+2.4)}
  k.st([X-.95,Q+2.7,Z+2.1],[X+.95,Q+2.7,Z+2.1],.11,WOOD,6);
  rope([top,[X,Q+5,Z-2],[X,Q+.5,Z-6]],.055);turn(k,[[.3,0],[.3,.5],[.2,.6],[0,.6]],X,Q,Z-6,GOLD,43,10);
  rope([top,[X,Q+4,z+3.2],[X,Q+1.9,z+3.2]],.055);
  for(const[a,b]of[[-.35,0],[.35,.1],[0,.45]])jar(k,X+a,Q+.7,z+3.05+b,.55,a*9+4);
  if(!small)for(let i=0;i<8;i++){const a=i*TAU/8;rope([[X,Q+1.95,z+3.2],[X+S(a)*.85,Q+1.2,z+3.2+C(a)*.85],[X+S(a)*.6,Q+.6,z+3.2+C(a)*.6],[X,Q+.5,z+3.2]],.022)}
  // crates, jars and nets along the quay
  for(let i=0;i<9;i++){const x=[-36,-35,-35.6,36,35,35.8,-11,-12,-11.4][i],b=[268,268.2,268.1,267,267.3,267,266,266.4,266.1][i],h=i%3==2?.9:0;blk(k,.95,.88,.95,x,Q+.44+h,b,i%2?'#a87444':WOOD,0,i*.35,0,.05,47);block(x,b,.95,.95,Q+h,Q+.88+h,i*.35)}
  for(let i=0;i<7;i++)jar(k,21+(i%4)*1.05,Q,266.4+(i>3?1:0),.7+.2*hash(i,3),i*3+2);
  for(let j=0;j<2;j++){
    const x=-9.5+j*30,b=247;
    for(const e of[-2,2])k.st([x+e,Q,b],[x+e,Q+2.6,b],.09,WOOD,6);k.st([x-2.2,Q+2.5,b],[x+2.2,Q+2.5,b],.07,WOOD,6);
    if(!j)for(let i=0;i<(small?6:13);i++)k.st([x-1.9+i*3.8/(small?5:12),Q+2.5,b],[x-1.9+i*3.8/(small?5:12),Q+.7+.3*S(i),b+.12],.014,ROPE,3)
  }
  // coral has moved in wherever nobody walks any more
  for(let i=0;i<(small?26:60);i++){
    const s=i%2?1:-1,q=hash(i,41),x=s*(9.5+hash(i,42)*31),b=q<.5?z-.6-hash(i,43)*1.6:I.back+5+hash(i,43)*3;
    if(q<.5&&MOOR.some(m=>Math.abs(m-x)<1.6)||q<.5&&Math.abs(x-9.4)<3)continue;
    plant(['stag','plate','brain','vase','tuft','fan'][i%6],x,Q-.04,b,.45+hash(i,44)*.55,i%6==4?B.GREENS[i%5]:B.HUES[i%7][(i>>1)%5],'')
  }
}

/* ---------- the shore: rocks on the ledge and at the foot of the cliff, with a little colour on them ---------- */
function coast(n0,n){
  const N=small?90:190,c=['#8d8471','#9a917d','#7b7466','#857a68'];
  for(let i=Math.floor(N*n0/n);i<Math.floor(N*(n0+1)/n);i++){
    const th=(i+hash(i,51))/N*TAU;
    // out along this line to the edge of the cliff
    let d=190;
    while(d<330&&B.shoreAt(S(th)*d,C(th)*d)<0)d+=2;
    const low=i%3==0,e=low?20+hash(i,52)*16:7+hash(i,52)*7,a=S(th)*(d+e),b=C(th)*(d+e);
    if(Math.abs(a)<I.x+11&&b>I.back-4)continue;
    const s=(low?2:1)*(.9+1.7*Math.pow(hash(i,53),2)),y=bed0(a,b);
    k.add(CLIFFS.hew(small?1:2,i%7,[s*1.3,s*.95,s*1.1],13),c[i%4],0,k.m(a,y+s*.22,b,.3*S(i),i*1.7,.3*C(i)),47);
    post(a,b,s*.8,y-1,y+s*.8);
    for(let j=0;j<3;j++){const q=hash(i*3+j,54),x=a+(hash(i,j+55)-.5)*7,z=b+(hash(j+55,i)-.5)*7;plant(['stag','plate','tree','fan','vase','tuft','brain'][Math.floor(q*7)],x,bed0(x,z)-.06,z,.7+q*.7,q>.72&&q<.86?B.GREENS[j]:B.HUES[(i+j)%7][i%5],'')}
  }
}
B.more.push(function*(o){
  small=o.small;
  const m=(I.back+I.edge)/2,st=(n,p,r,f,see)=>o.step(n,p,r,()=>{k=o.kit();f()},see);
  yield*st('harbor stair',[0,-33,244],26,wayUp);
  yield*st('quay',[0,-44,268],42,quay);
  yield*st('harbor arms',[0,-44,288],46,arms);
  yield*st('reed boats',[0,-44,276],34,boats,190);
  for(const h of HOUSES)yield*st('harbor house',[h[0],Q+3,h[1]],9,()=>house(h),220);
  yield*st('harbor things',[0,Q+2,262],40,gear,130);
  for(let i=0;i<8;i++){const a=(i+.5)/8*TAU;yield*st('shore',[S(a)*240,-42,C(a)*240],100,()=>coast(i,8),90)}
})
})();
