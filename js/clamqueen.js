/* ---------- The Queen and her choir, on the Table Reefs ----------
   A giant clam ten metres wide, on steps, and ten small ones round her on stone posts. Touch her pearl and they all shut; then they open one
   after the other, each with a note and a pearl of light (js/game/wonders.js). The shells are those of js/haul.js. One global: CLAMQUEEN.
   Own space: the queen sits at QUEEN, y 0 is the sea floor, you come from +z. CHOIR: [x, how high the post is, z, how big, which way]. */
const CLAMQUEEN=(()=>{
const K=ATLANTIS.kit,{T,PI,TAU,S,C,mix,hash,GOLD,sweep,put,tone,lamp,hewn,blk,column,rubble,ringTop}=K,{box,turn}=MASONRY,{sprig,amphora}=HARBOR.kit,{tip}=NOOKKIT;
const BLOCK=40,SMOOTH=47,GILT=43,PALE='#f1e4d6',STONE='#d9c3b2',ROSE='#e3a59a',SEA='#2f8f9a';
const BASE=1.3,QUEEN=[0,BASE+.25,-1.6],BIG=4.7,N=10;
const CHOIR=Array.from({length:N},(_,i)=>{const s=i%2?1:-1,j=i>>1,a=.62+j*.47,r=10.2-(j%2)*.9;return[s*S(a)*r,1.1+j*.42+(j%2)*.35,C(a)*r-1.6,1.15+.12*j,s*a+PI]});
const PEARL=[0,QUEEN[1]+1.75,QUEEN[2]+1.15];
let k,small=false;
const seg=n=>small?Math.ceil(n*.55):n;
function dais(){
  [[7.6,-3,.45],[6.9,.4,.88],[6.2,.8,BASE]].forEach(([r,y0,y1],i)=>{
    put(k,sweep([[r,y0],[r,y1-.06],[r-.06,y1]],0,TAU,seg(60)),tone(STONE,i,.08),BLOCK,0,0,-1.6);
    put(k,ringTop(i<2?r-.9:0,r-.06,y1,seg(60)),i<2?STONE:PALE,SMOOTH,0,0,-1.6);
    K.post(0,-1.6,r,y0-1,y1)
  });
  // waves of gold and blue run round the top step, and rays go out from the queen
  for(const[r,c,kd]of[[5.9,GOLD,GILT],[5.6,SEA,SMOOTH],[4.1,GOLD,GILT]])put(k,ringTop(r,r+.14,BASE+.012,seg(60)),c,kd,0,0,-1.6);
  for(let i=0;i<24;i++){const a=i/24*TAU;put(k,new T.ConeGeometry(.17,1.1,3).scale(1,1,.05).rotateX(PI/2),i%2?GOLD:SEA,i%2?GILT:SMOOTH,S(a)*4.9,BASE+.012,C(a)*4.9-1.6,0,a,0)}
  // the seat: a stone shell
  turn(k,[[2.1,0],[2,.18],[1.5,.3],[1.2,.24],[0,.2]],0,BASE,QUEEN[2],ROSE,SMOOTH,30);
  put(k,new T.TorusGeometry(2.05,.09,8,seg(44)).rotateX(PI/2),GOLD,GILT,0,BASE+.12,QUEEN[2]);
  K.note((x,y,z)=>{const X=x/5,Y=(y-BASE)/5.2;return y>BASE&&Y<1&&X*X+Y*Y<1&&z<-1.4&&z>-4.4+0*x},-5,5,-4.6,-1.2);
  K.note((x,y,z)=>y>BASE&&y<BASE+1.5&&Math.abs(x)<4.6*Math.sqrt(Math.max(0,1-((z+1.6)/5)**2))&&z>-1.6&&z<2.4&&y<BASE+.7+.25*(z+1.6),-4.6,4.6,-1.6,2.4)
}
function posts(g){
  CHOIR.forEach(([x,h,z,s,a],i)=>{
    const y=g(x,z),top=y+h;
    blk(k,1.9,.4,1.9,x,y+.1,z,STONE,0,a,0,.08);
    turn(k,[[.72,0],[.66,.14],[.52,.26],[.48,h*.5],[.52,h-.36],[.74,h-.2],[.8,h-.05],[.7,h],[0,h]].map(p=>p),x,y,z,PALE,SMOOTH,22);
    put(k,new T.TorusGeometry(.55,.06,6,seg(28)).rotateX(PI/2),GOLD,GILT,x,top-.42,z);
    // a small shell cut into its front
    tip(k,x,y+h*.5,z,0,a,0,()=>{for(let j=-2;j<=2;j++)put(k,new T.SphereGeometry(.12,8,6).scale(.5,1.5,.4),GOLD,GILT,S(j*.42)*.15,C(j*.42)*.16,.5,0,0,-j*.42)});
    K.post(x,z,.8,y-1,top+.7*s)
  })
}
function around(g){
  // two old columns with vines at the gate, and the road
  for(const s of[-1,1]){const x=s*4.4,z=10.6,y=g(x,z)-.2;column(k,x,y,z,.42,s<0?5.4:6,s<0?{}:{cut:.62});if(s<0){turn(k,[[.62,0],[.7,.2],[.5,.4],[0,.42]],x,y+5.4,z,PALE,SMOOTH,20);put(k,new T.SphereGeometry(.5,seg(22),seg(14)),'#fbeef0',SMOOTH,x,y+6.2,z,0,0,0,.35)}}
  for(let i=0;i<(small?6:14);i++){const X=(i%2-.5)*1.6+(hash(i,1)-.5)*.3,z=7+Math.floor(i/2)*1.55;blk(k,1.45,.3,1.35,X,g(X,z)-.05,z,STONE,(hash(i,3)-.5)*.08,(hash(i,4)-.5)*.2,0,.07,SMOOTH)}
  // presents people brought her
  for(const[x,z,i,l]of[[5.2,4.9,1,0],[6,4.2,2,1],[-5.6,4.6,3,0]])amphora(k,x,g(x,z),z,.85,i,l);
  for(let i=0;i<(small?7:16);i++){const a=hash(i,5)*TAU,q=5.2+hash(i,6)*.6,x=S(a)*q,z=C(a)*q-1.6;if(Math.abs(x)<1.5&&z>0)continue;put(k,new T.SphereGeometry(.09+.07*hash(i,7),12,9),i%3?'#fbeef0':'#f3b9c8',SMOOTH,x,BASE+.1,z,0,0,0,.2)}
  rubble(k,7,9,6,1.7,.8,g(7,9));
  for(let i=0;i<(small?18:62);i++){const a=i*2.399,q=7.9+hash(i,31)*7.5,x=S(a)*q,z=C(a)*q-1;if(Math.abs(x)<2.2&&z>0||CHOIR.some(n=>Math.hypot(n[0]-x,n[2]-z)<1.5))continue;sprig(x,g(x,z)-.06,z,hash(i,33),hash(i,34),1.1)}
  lamp(PEARL[0],PEARL[1]+.6,PEARL[2]+1.4,4.5,17,'#ffc9e2',2.6);
  for(let i=0;i<6;i++){const[x,h,z,s]=CHOIR[i+(i>3?2:0)];lamp(x*.93,g(x,z)+h+s,z,0,6,'#9ff0ff',1.8)}
}
const site=NOOKKIT.add({id:'clams',name:'The Clam Queen',sub:'She has held court here for four hundred years. Nobody has told a joke yet.',
  hint:'Between the red stones of the Table Reefs somebody is waiting for applause.',region:'mesa',x:288,z:336,ry:5.5,r:19,
  bare:[[0,0,13],[0,14,6],[0,22,7]],stand:[-2.5,4.6,20],look:[0,3,-1.6],
  plan:()=>[-2.9,BASE+.9,1.9],
  cols:[[0,-1.6,6,7]],
  *build(o){
    small=o.small;
    const step=function*(n,at,r,f,see){k=o.open(n,at,r,see);f();yield o.part()};
    yield*step('steps of the queen',[0,1,0],8,dais);
    yield*step('posts of the choir',[0,1,0],12,()=>posts(o.g));
    yield*step('garden of the queen',[0,1,4],15,()=>around(o.g))
  }});
return{BASE,QUEEN,BIG,CHOIR,PEARL,site}
})();
