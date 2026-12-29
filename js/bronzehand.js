/* ---------- The bronze hand, on the Long Sands ----------
   A hand as high as a house reaches out of the sand. Give it a high five and it points at the closest thing you have not found yet
   (js/game/wonders.js). One global: BRONZEHAND.
   Own space: the arm stands in the middle, y 0 the sea floor, its palm looks along +z. The hand has a space of its own: the wrist is 0,
   +y is up along the fingers. FINGERS: [x, y of the knuckle, how thick, how long the three parts are]. */
const BRONZEHAND=(()=>{
const K=ATLANTIS.kit,{T,PI,TAU,S,C,mix,hash,GOLD,sweep,put,tone,lamp,hewn,blk,rubble}=K,{box,turn}=MASONRY,{sprig,amphora}=HARBOR.kit,{tip}=NOOKKIT;
const SMOOTH=47,GILT=43,BRONZE=52,GLASS=46,BZ='#b9793f',DEEP='#8a5630',RED='#a8432f',BLUE='#1f5f8c';
const WRIST=5.2,FINGERS=[[-1.62,4.15,.5,[1.75,1.15,.9]],[-.56,4.45,.54,[2.05,1.35,1]],[.55,4.4,.54,[1.95,1.3,1]],[1.6,3.95,.47,[1.5,1,.85]]],THUMB=[-2,1.35,.35];
let k,small=false;
const seg=n=>small?Math.ceil(n*.55):n;
const ball=(r,x,y,z,c,sx=1,sy=1,sz=1,kd=BRONZE,n=20)=>put(k,new T.SphereGeometry(r,seg(n),seg(n*.7)).scale(sx,sy,sz),c,kd,x,y,z);
const state={open:true};
function arm(g){
  // it comes out of the sand a little crooked, with a wide bracelet
  put(k,sweep([[2.35,-3],[2.25,0],[2.05,1.6],[1.7,3.3],[1.42,4.6],[1.4,WRIST],[1.2,WRIST+.3],[0,WRIST+.4]],0,TAU,seg(36),{round:1}).scale(1,1,.86),BZ,BRONZE);
  put(k,sweep([[1.72,2.75],[1.98,2.8],[1.86,3.9],[1.6,3.95]],0,TAU,seg(40),{round:1}).scale(1.03,1,.9),DEEP,BRONZE);
  for(const[y,r]of[[2.78,2.02],[3.9,1.9]])put(k,new T.TorusGeometry(r,.1,8,seg(44)).rotateX(PI/2).scale(1.01,1,.88),GOLD,GILT,0,y,0);
  for(let i=0;i<12;i++){const a=i/12*TAU;tip(k,S(a)*1.99,3.34,C(a)*1.72,0,a,0,()=>{turn(k,[[.3,-.1],[.32,.02],[.24,.07]],0,0,0,GOLD,GILT,12);ball(.23,0,0,.04,i%2?BLUE:RED,1,1,.6,SMOOTH,12)})}
  // stripes of an old sleeve: folds of bronze cloth at the bottom
  for(let i=0;i<(small?12:22);i++){const n=small?12:22,a=i/n*TAU;tip(k,S(a)*2.35,.2,C(a)*2.02,0,a,0,()=>put(k,sweep([[.1,-2],[.42,-1.4],[.4,.5],[.26,1.1],[0,1.35]],0,TAU,seg(9),{round:1}).scale(1,1,.6),i%2?DEEP:BZ,BRONZE))}
  K.note((x,y,z)=>y>-2&&y<WRIST+.4&&x*x+z*z*1.2<(2.6-.22*Math.max(0,y))**2,-2.8,2.8,-2.8,2.8);
  K.note((x,y,z)=>state.open&&y>WRIST&&y<WRIST+8.4&&Math.abs(z)<1&&Math.abs(x)<(y<WRIST+4.6?2.4:2.1),-2.8,2.8,-1.2,1.2)
}
function around(g){
  // fingertips of the other hand, a toe, and half a wreath: there is more of this statue down there
  for(let i=0;i<4;i++){const x=8.6+i*1.25,z=3.5-Math.abs(i-1.4)*.7,y=g(x,z);tip(k,x,y-.5,z,.3,-.35,0,()=>{put(k,sweep([[.55,-1],[.55,.6],[.47,1.15+.2*(i%2)],[.24,1.5],[0,1.58]],0,TAU,seg(18),{round:1}),BZ,BRONZE);ball(.3,0,1.05,.4,DEEP,1,1.3,.4,BRONZE,12)});K.post(x,z,.6,y-1,y+1)}
  tip(k,-9.5,g(-9.5,-3)-.5,-3,-.35,.5,0,()=>{for(const[x,r]of[[0,1.15],[1.75,.72],[3,.62],[4.1,.55]])put(k,new T.SphereGeometry(r,seg(20),seg(14)).scale(1,.95,1.5),BZ,BRONZE,x,.2,0);tip(k,0,1,.9,-.3,0,0,()=>ball(.62,0,0,0,DEEP,1,.4,1,BRONZE,14))});
  K.post(-9.5,-3,1.4,-2,g(-9.5,-3)+1);K.post(-7,-4,1.6,-2,g(-7,-4)+.6);
  tip(k,-6.5,g(-6.5,7)+.1,7,-.25,.4,.2,()=>{for(let i=0;i<(small?9:17);i++){const a=.3+i/(small?9:17)*4.3;tip(k,S(a)*1.8,0,C(a)*1.8,0,a+PI/2,.35*(i%2?1:-1),()=>put(k,sweep([[0,0],[.2,.35],[.22,.7],[0,1.25]],0,TAU,6,{round:1}).scale(1,1,.25).rotateX(PI/2),GOLD,GILT))}});
  rubble(k,5.5,-6,9,2.6,1.1,g(5.5,-6));rubble(k,-4.5,-6.5,6,2,.8,g(-4.5,-6.5));
  for(const[x,z,i,l]of[[5.6,7.2,1,1],[6.6,6.4,2,0],[-3.9,8.8,3,1]])amphora(k,x,g(x,z),z,.95,i,l);
  for(let i=0;i<(small?14:46);i++){const a=i*2.399,q=3+hash(i,31)*8.5,x=S(a)*q,z=C(a)*q;if(Math.abs(x)<2.6&&z>1.5)continue;sprig(x,g(x,z)-.06,z,hash(i,33),hash(i,34),q<5?1.25:1)}
  lamp(0,2.2,4.2,0,10,'#ffd9a0',1.4)
}
// the palm, with the lines a fortune teller reads
const palm=q=>{
  k=q;
  put(k,hewn(4.3,4.4,1.35,.45),BZ,BRONZE,0,2.35,0);
  ball(1.35,0,.35,0,BZ,1.1,.7,.6);ball(1.15,-1.25,1.5,.4,BZ,.85,1.35,.55);ball(.95,1.35,1.4,.42,BZ,.75,1.5,.45);
  FINGERS.forEach(([x,y,r])=>ball(r*1.35,x,y-.35,.3,BZ,1,.85,.8));
  for(const L of[[[-1.7,3.3],[-.6,3.05],[.6,3.2],[1.7,3.75]],[[-1.75,2.9],[-.5,2.45],[.7,2.3],[1.7,1.9]],[[-1.5,2.9],[-.55,2.2],[-.25,1.2],[-.4,.4]]])k.pipe(L.map(([x,y])=>[x,y,.72+.0*x]),.055,DEEP);
  // a ring at the back of the hand would not show, so the seal is on the wrist
  put(k,new T.TorusGeometry(1.42,.13,8,seg(36)).rotateX(PI/2).scale(1,1,.8),GOLD,GILT,0,.05,0)
};
// part j of finger i (4: the thumb), from its joint up
const bone=(i,j)=>q=>{
  k=q;
  const[,,r0,L]=i<4?FINGERS[i]:[0,0,.6,[1.7,1.35,0]],r=r0*(1-.11*j),l=L[j],end=i<4?j==2:j==1;
  ball(r*1.08,0,0,0,DEEP,1,1,1,BRONZE,16);
  put(k,sweep(end?[[r,0],[r*.98,l*.5],[r*.82,l*.85],[r*.42,l*1.08],[0,l*1.14]]:[[r,0],[r*.94,l*.5],[r*.95,l]],0,TAU,seg(20),{round:1}),BZ,BRONZE);
  if(end)ball(r*.62,0,l*.68,-r*.6,DEEP,1,1.25,.5,BRONZE,12);
  if(i==1&&j==0){put(k,sweep([[r*.98,l*.4],[r*1.2,l*.43],[r*1.2,l*.6],[r*.96,l*.63]],0,TAU,seg(24)),GOLD,GILT);ball(.34,0,l*.52,-r*1.2,'#4fd0c0',1,1,.6,GLASS,14)}
};
const site=NOOKKIT.add({id:'hand',name:'The Hand in the Sand',sub:'A bronze hand, high as a house. The rest is still down there.',
  hint:'Somebody very large is waving in the Long Sands.',region:'sands',x:1080,z:480,ry:1.18,r:18,
  bare:[[0,0,10],[0,13,8],[0,22,6]],stand:[-5,3,18],look:[.4,6.9,0],
  plan:g=>[3.4,g(3.4,4.4)+.9,4.4],
  cols:[[0,0,3,14]],
  *build(o){
    small=o.small;
    const step=function*(n,at,r,f,see){k=o.open(n,at,r,see);f();yield o.part()};
    yield*step('bronze arm',[0,3,0],8,()=>arm(o.g));
    yield*step('sand round the hand',[0,1,1],15,()=>around(o.g))
  }});
return{WRIST,FINGERS,THUMB,state,site,palm,bone}
})();
