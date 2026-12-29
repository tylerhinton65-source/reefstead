/* ---------- The turtle nursery, in the Turtle Meadows ----------
   A small round temple. Turtles have laid their eggs round it for longer than there have been people, and sand has covered its floor.
   Sweep it away three times: a great turtle of small stones lies under it, and the eggs hatch (js/game/wonders.js). One global: THOLOS.
   Own space: the middle of the temple is 0, y 0 the sea floor, you come from +z. The floor is BASE high, ROOM is how wide it is inside. */
const THOLOS=(()=>{
const K=ATLANTIS.kit,{T,PI,TAU,S,C,mix,hash,GOLD,sweep,put,tone,lamp,hewn,blk,column,rubble,ringTop}=K,{box,turn}=MASONRY,{sprig}=HARBOR.kit,{tip}=NOOKKIT;
const BLOCK=40,SMOOTH=47,GILT=43,TILES=60,PALE='#efe6d2',STONE='#d8ccb4',SAND='#dcc798',INK='#22303a',SEA='#2f8f8a';
const BASE=1.05,ROOM=5.5,RING=6.9,HIGH=6.4,N=10;
const NESTS=[[-10.6,3.4],[-11.2,-3.2],[-6.6,-10],[4.2,-11.4],[10.4,-5.2],[11,2.6]];
let k,small=false;
const seg=n=>small?Math.ceil(n*.55):n;
const rod=(P,r,c,kd)=>put(k,new T.TubeGeometry(new T.CatmullRomCurve3(P.map(p=>new T.Vector3(...p)),false,'centripetal'),P.length<3?1:(P.length-1)*(small?4:8),r,small?5:8),c,kd);
function floor(){
  [[9.3,-3,.35],[8.7,.3,.7],[8.1,.65,BASE]].forEach(([r,y0,y1],i)=>{
    put(k,sweep([[r,y0],[r,y1-.06],[r-.06,y1]],0,TAU,seg(64)),tone(STONE,i,.08),BLOCK);
    put(k,ringTop(i<2?r-.9:ROOM,r-.06,y1,seg(64)),i<2?STONE:PALE,SMOOTH);
    K.post(0,0,r,y0-1,y1)
  });
  put(k,ringTop(0,ROOM,BASE-.01,seg(48)),'#6a5f50',SMOOTH);
  put(k,ringTop(ROOM,ROOM+.16,BASE+.012,seg(64)),GOLD,GILT)
}
function columns(){
  for(let i=0;i<N;i++){const a=(i+.5)/N*TAU;column(k,S(a)*RING,BASE,C(a)*RING,.46,HIGH)}
  const y=BASE+HIGH,ring=(r0,r1,y0,y1,c,kd)=>put(k,sweep([[r1,y0],[r1,y1],[r0,y1],[r0,y0],[r1,y0]],0,TAU,seg(64)),c,kd);
  ring(6.35,7.45,y,y+.6,PALE,BLOCK);
  // a frieze of blue, with turtles walking round it
  ring(6.4,7.36,y+.6,y+1.2,SEA,SMOOTH);
  ring(6.2,7.65,y+1.2,y+1.45,PALE,SMOOTH);
  ring(6.3,7.6,y+1.45,y+1.55,GOLD,GILT);
  for(let i=0;i<(small?14:28);i++){
    const a=i/(small?14:28)*TAU;
    tip(k,S(a)*7.37,y+.88,C(a)*7.37,0,a,0,()=>{
      put(k,new T.SphereGeometry(.24,seg(16),seg(10)).scale(1.15,.72,.4),GOLD,GILT);
      put(k,new T.SphereGeometry(.09,10,7).scale(1.2,.9,.6),GOLD,GILT,.36,.03,.02);
      for(const s of[-1,1])put(k,new T.SphereGeometry(.11,8,6).scale(.6,1.2,.4),GOLD,GILT,s*.17,-.17,.03,0,0,s*.5)
    })
  }
  // the roof: ribs that meet in a crown, open to the sky. Behind, some of its tiles are still there
  const top=[[7,y+1.5],[6.5,y+2.9],[5.2,y+4.2],[3.5,y+5.1],[1.9,y+5.5]];
  for(let i=0;i<N;i++){const a=(i+.5)/N*TAU;rod(top.map(p=>[S(a)*p[0],p[1],C(a)*p[0]]),.13,GOLD,GILT)}
  put(k,new T.TorusGeometry(1.9,.17,8,seg(44)).rotateX(PI/2),GOLD,GILT,0,y+5.5,0);
  put(k,new T.TorusGeometry(5.25,.08,6,seg(60)).rotateX(PI/2),GOLD,GILT,0,y+4.2,0);
  const a0=PI-1.57,a1=PI+.94;
  put(k,sweep(top.slice(0,4).map(p=>[p[0]+.12,p[1]+.1]),a0,a1,seg(40),{round:1}),'#c4684a',TILES);
  put(k,sweep(top.slice(0,4).map(p=>[p[0]-.02,p[1]]).reverse(),a0,a1,seg(40),{round:1}),PALE,SMOOTH);
  K.note((X,Y,Z)=>{const q=Math.hypot(X,Z);return Y>y&&Y<y+1.55&&q>6.2&&q<7.65},-7.7,7.7,-7.7,7.7);
  K.note((X,Y,Z)=>Z<1&&Y>y+1.5&&Y<y+5.4&&Math.abs(Math.hypot(X,Z)-(7-3.5*((Y-y-1.5)/3.6)**1.8))<.35,-7.4,7.4,-7.4,1)
}
/* the picture: real little stones. pic says the color at a point, +y the turtle's head */
const SEAS=['#1f5f8c','#2a7fa3','#2f9a98','#1b4f79'],col=new T.Color,oth=new T.Color;
const SEEDS=(()=>{const V=[];for(const y of[1.75,.85,-.1,-1.05,-1.9])V.push([0,y]);for(const s of[-1,1])for(const y of[1.3,.4,-.6,-1.5])V.push([s*1.12,y]);return V})();
const limb=(x,y,P)=>{let b=9;for(let i=0;i<P.length-1;i++){const[a,c,r]=P[i],[d,e,q]=P[i+1],u=d-a,v=e-c,t=Math.max(0,Math.min(1,((x-a)*u+(y-c)*v)/(u*u+v*v)));b=Math.min(b,Math.hypot(x-a-u*t,y-c-v*t)-mix(r,q,t))}return b};
function pic(x,y){
  const r=Math.hypot(x,y),a=Math.atan2(x,y),X=Math.abs(x),h=hash(Math.round(x*50),Math.round(y*50));
  if(r>ROOM-.35)return'#e0b04c';
  if(r>ROOM-1.05){const w=.5+.34*S(a*22);return(r-ROOM+1.05)/.7<w?'#f2ead6':'#1f5f8c'}
  if(r>ROOM-1.2)return'#e0b04c';
  const e=Math.hypot(x/1.95,(y+.1)/2.45);
  if(e<1){
    if(e>.95)return'#3a2714';
    if(e>.8)return Math.abs(S(a*13))<.24?'#3a2714':h<.5?'#d99a3c':'#c98430';
    let b=9,c=9;
    for(const[u,v]of SEEDS){const d=Math.hypot(x-u,(y-v)*1.05);if(d<b){c=b;b=d}else if(d<c)c=d}
    return c-b<.13?'#3a2714':b<.2?'#f0c869':h<.55?'#8f5a2a':h<.8?'#a86c30':'#b9863c'
  }
  if(e<1.05)return'#f2ead6';
  const H=Math.hypot(x/.62,(y-3)/.78);
  if(H<1)return Math.hypot(X-.34,y-3.2)<.13?'#12202a':H>.8?'#4f7a4a':h<.6?'#8fae5e':'#a9c06c';
  const f=Math.min(limb(X,y,[[1.35,1.5,.5],[2.5,1.75,.5],[3.35,.9,.36],[3.75,-.35,.12]]),limb(X,y,[[1.2,-1.9,.38],[1.8,-2.8,.36],[2,-3.4,.16]]),limb(X,y,[[0,-2.4,.2],[0,-3,.04]]));
  if(f<0)return f>-.09?'#4f7a4a':h<.6?'#8fae5e':h<.85?'#a9c06c':'#6f9450';
  if(f<.1||H<1.13)return'#f2ead6';
  // the sea round it runs in waves
  const w=y*1.6+.5*S(x*2.2);
  return Math.abs(w-Math.round(w))<.09?'#bfe4d8':SEAS[Math.floor(h*4)]
}
// drawn in clean paint, not with the effect of the ruins, which would grow moss and sand on it
function mosaic(kit){
  const s=small?.24:.15,q=s*.43,p=[],n=[],u=[],ix=[],at=[],M=Math.ceil(ROOM/s);
  let v=0;
  for(let i=-M;i<=M;i++)for(let j=-M;j<=M;j++){
    const x=i*s,y=j*s;
    if(Math.hypot(x,y)>ROOM-s*.4)continue;
    at.push([x,y]);
    const b=p.length/3,t=(hash(i,j)-.5)*.35,c=C(t)*q,d=S(t)*q;
    for(const[e,f]of[[-1,-1],[1,-1],[1,1],[-1,1]]){p.push(x+e*c-f*d,y+e*d+f*c,0);n.push(0,0,1);u.push(x,y)}
    ix.push(b,b+1,b+2,b,b+2,b+3)
  }
  tip(kit,0,BASE+.012,0,-PI/2,0,0,()=>put(kit,K.geom(p,n,u,ix),()=>{const[X,Y]=at[v++>>2];return col.set(pic(X,Y)).lerp(oth.set('#8a8472'),hash(Math.round(X/s),Math.round(Y/s)+7)*.16)},0))
}
// the sand on top of it, a mesh of its own that sinks a little with every sweep
const dune=(x,z)=>{const r=Math.min(1,Math.hypot(x,z)/ROOM),e=1-r**6;return e*(.52+.3*S(x*1.1+1)*C(z*.9)+.16*S(x*2.6+z*1.7)+.05*S(z*6+S(x*2)*2))-.04};
const sand=q=>{
  const A=small?36:72,R=small?10:22,p=[],n=[],u=[],ix=[];
  for(let i=0;i<=R;i++)for(let j=0;j<=A;j++){
    const r=i/R*ROOM,a=j/A*TAU,x=S(a)*r,z=C(a)*r,e=.05,dx=(dune(x+e,z)-dune(x-e,z))/2/e,dz=(dune(x,z+e)-dune(x,z-e))/2/e,l=Math.hypot(dx,1,dz);
    p.push(x,BASE+dune(x,z),z);n.push(-dx/l,1/l,-dz/l);u.push(x,z);
    if(i&&j){const b=i*(A+1)+j,c=b-A-1;ix.push(c-1,b-1,c,c,b-1,b)}
  }
  put(q,K.geom(p,n,u,ix),SAND,SMOOTH)
};
function nests(g){
  NESTS.forEach(([x,z],i)=>{
    const y=g(x,z);
    put(k,sweep([[1.75,-.25],[1.45,.16],[1.15,.3],[.9,.16],[.5,-.02],[0,-.06]],0,TAU,seg(28),{round:1}),SAND,SMOOTH,x,y,z);
    for(let j=0;j<(small?7:12);j++){const a=j*2.399,r=.22*Math.sqrt(j)*.95;put(k,new T.SphereGeometry(.17,seg(14),seg(10)).scale(1,1.12,1),j%5?'#f6efe0':'#e9dcc4',SMOOTH,x+S(a)*r,y+.13+(j<4?.13:0),z+C(a)*r,0,0,hash(i,j)-.5)}
    // tracks in the sand, to the water that is everywhere here
    for(let j=0;j<(small?0:9);j++)for(const s of[-1,1]){const q=2.3+j*.42,a=Math.atan2(x,z)+S(j*.4+i)*.05,X=x+S(a)*q+C(a)*s*.36,Z=z+C(a)*q-S(a)*s*.36;put(k,new T.SphereGeometry(.13,8,5).scale(1.6,.28,.7),'#c7b184',SMOOTH,X,g(X,Z),Z,0,a+s*.5,0)}
  })
}
function around(g){
  // the way in, between two stone turtles on posts
  for(let i=0;i<(small?6:12);i++){const X=(i%2-.5)*1.7+(hash(i,1)-.5)*.3,z=10+Math.floor(i/2)*1.6;blk(k,1.5,.3,1.35,X,g(X,z)-.05,z,STONE,(hash(i,3)-.5)*.08,(hash(i,4)-.5)*.2,0,.07,SMOOTH)}
  for(const s of[-1,1]){
    const x=s*3.6,z=11.4,y=g(x,z)-.2;
    blk(k,1.7,.4,1.7,x,y+.2,z,STONE);blk(k,1.2,1.7,1.2,x,y+1.2,z,PALE,0,0,0,.08,SMOOTH);blk(k,1.6,.25,1.6,x,y+2.15,z,STONE,0,0,0,.06,SMOOTH);
    K.block(x,z,1.7,1.7,y-1,y+3.3);
    tip(k,x,y+2.3,z,0,-s*.35,0,()=>{
      put(k,sweep([[.86,.14],[.9,.24],[.82,.5],[.58,.78],[.3,.92],[0,.96]],0,TAU,seg(28),{round:1}).scale(.86,1,1.05),'#a9b39a',SMOOTH);
      put(k,sweep([[0,.08],[.7,.12],[.86,.22]],0,TAU,seg(24),{round:1}).scale(.86,1,1.05),PALE,SMOOTH);
      for(let i=0;i<6;i++){const a=i/6*TAU;put(k,new T.SphereGeometry(.24,seg(12),seg(8)).scale(1,.42,1),'#8d9a7d',SMOOTH,S(a)*.44,.72,C(a)*.52,C(a)*.5,0,-S(a)*.5)}
      put(k,new T.SphereGeometry(.3,seg(16),seg(12)).scale(.85,.8,1.15),PALE,SMOOTH,0,.46,1.12);
      for(const e of[-1,1]){put(k,new T.SphereGeometry(.05,8,6),INK,SMOOTH,e*.2,.54,1.28);put(k,new T.SphereGeometry(.34,seg(12),seg(8)).scale(1.5,.3,.7),PALE,SMOOTH,e*.85,.18,.6,0,e*.6,0);put(k,new T.SphereGeometry(.24,seg(12),seg(8)).scale(1.2,.3,.7),PALE,SMOOTH,e*.7,.16,-.72,0,-e*.6,0)}
    })
  }
  rubble(k,7.5,-9,6,1.6,.8,g(7.5,-9));rubble(k,-9.5,-7,5,1.5,.8,g(-9.5,-7));
  for(let i=0;i<(small?14:48);i++){const a=i*2.399,q=9.8+hash(i,31)*5.5,x=S(a)*q,z=C(a)*q;if(Math.abs(x)<2.4&&z>0||NESTS.some(n=>Math.hypot(n[0]-x,n[1]-z)<2.4))continue;sprig(x,g(x,z)-.06,z,hash(i,33),hash(i,34),.95)}
  lamp(0,BASE+2.6,0,0,14,'#ffe2a8',1);lamp(0,BASE+HIGH+4.6,0,3,12,'#ffd890',1.4)
}
const site=NOOKKIT.add({id:'turtles',name:'The Turtle Nursery',sub:'Somebody built a temple for turtles. The turtles think that is about right.',
  hint:'In the Turtle Meadows they all come back to one small round roof.',region:'meadow',x:-1080,z:192,ry:0,r:20,
  bare:[[0,0,13.5],[0,14,6],[0,23,7]],stand:[-3,5.4,22],look:[.3,4.6,0],
  plan:()=>[0,BASE+1.3,-3.9],
  cols:[[0,0,8,13]],
  signs:[['QUIET PLEASE, NESTING',1.5,3.6,1.35,12.03,0,'#efe6d2','#4a5b52']],
  *build(o){
    small=o.small;
    const step=function*(n,at,r,f,see){k=o.open(n,at,r,see);f();yield o.part()};
    yield*step('nursery floor',[0,1,0],10,floor);
    yield*step('nursery columns',[0,7,0],12,columns);
    yield*step('nests',[0,0,0],13,()=>nests(o.g),130);
    yield*step('nursery garden',[0,1,8],14,()=>around(o.g))
  }});
return{BASE,ROOM,HIGH,NESTS,site,sand,mosaic,pic}
})();
