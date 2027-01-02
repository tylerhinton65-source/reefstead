/* ---------- The star machine and the empty throne, in the Quiet Deep ----------
   A bronze machine of rings that still turns, and a throne for somebody nine metres tall. Turn the crank: stars fill the water, and
   somebody made of stars sits down on the throne for a while (js/game/wonders.js). One global: ORRERY.
   Own space: the machine stands at 0, the throne behind it at SEAT, both look at +z where you come from. The floor is BASE high. */
const ORRERY=(()=>{
const K=ATLANTIS.kit,{T,PI,TAU,S,C,mix,hash,GOLD,sweep,put,tone,lamp,hewn,blk,column,rubble,ringTop,shard}=K,{box,turn}=MASONRY,{sprig}=HARBOR.kit,{tip}=NOOKKIT;
const BLOCK=40,SMOOTH=47,GILT=43,BRONZE=52,LINE=45,GLASS=46,NIGHT='#27324f',DARK='#3a4562',PALE='#c9cfe0',BZ='#b9793f',DEEP='#8a5630';
const BASE=1.1,MID=[4.5,BASE+5.6,2.4],SEAT=[-4.4,BASE+3.3,-7.6],CRANK=[4.5,BASE+1.35,4.45];
let k,small=false;
const seg=n=>small?Math.ceil(n*.55):n;
const rod=(P,r,c,kd)=>put(k,new T.TubeGeometry(new T.CatmullRomCurve3(P.map(p=>new T.Vector3(...p)),false,'centripetal'),P.length<3?1:(P.length-1)*(small?4:8),r,small?5:8),c,kd);
const ball=(r,x,y,z,c,kd=GILT,n=20,glow=0)=>put(k,new T.SphereGeometry(r,seg(n),seg(n*.7)),c,kd,x,y,z,0,0,0,glow);
function floor(){
  [[13.2,-3,.36],[12.5,.3,.74],[11.8,.68,BASE]].forEach(([r,y0,y1],i)=>{
    put(k,sweep([[r,y0],[r,y1-.06],[r-.06,y1]],0,TAU,seg(72)),tone(DARK,i,.1),BLOCK,0,0,-2);
    put(k,ringTop(i<2?r-.9:0,r-.06,y1,seg(72)),i<2?DARK:NIGHT,SMOOTH,0,0,-2);
    K.post(0,-2,r,y0-1,y1)
  });
  // the twelve houses of the sky, let into the floor in gold
  for(const r of[3,5.1,5.3])put(k,ringTop(r,r+.09,BASE+.012,seg(72)),GOLD,GILT,MID[0],0,MID[2]);
  for(let i=0;i<12;i++){
    const a=i/12*TAU,x=S(a)*4.05+MID[0],z=C(a)*4.05+MID[2];
    put(k,hewn(.07,.02,1.8,.004),GOLD,GILT,x,BASE+.012,z,0,a,0);
    const b=a+PI/12;
    for(let j=0;j<5;j++){
      const X=S(b+(hash(i,j)-.5)*.34)*(3.4+hash(j,i)*1.3)+MID[0],Z=C(b+(hash(i,j)-.5)*.34)*(3.4+hash(j,i)*1.3)+MID[2];
      put(k,new T.CylinderGeometry(.07,.07,.02,6),'#dfe9ff',SMOOTH,X,BASE+.015,Z,0,0,0,.5)
    }
  }
}
function stand(){
  const[x,,z]=MID;
  // a drum with windows, wheels turn in it
  turn(k,[[2.3,0],[2.25,.25],[1.95,.4],[1.9,.5]],x,BASE,z,PALE,SMOOTH,40);
  turn(k,[[1.95,2.1],[2.1,2.2],[2.1,2.4],[1.4,2.75],[.5,3],[.34,3.4],[.3,4.6],[.55,4.8],[0,5]].map(p=>p),x,BASE,z,BZ,BRONZE,40);
  for(let i=0;i<8;i++){const a=(i+.5)/8*TAU;tip(k,x+S(a)*1.86,BASE+1.3,z+C(a)*1.86,0,a,0,()=>{box(k,.42,1.7,.3,0,0,0,PALE,.05);for(const s of[-1,1])ball(.09,0,s*.6,.17,GOLD)})}
  turn(k,[[1.2,.45],[1.2,2.2]],x,BASE,z,'#151b2c',SMOOTH,26);
  put(k,new T.TorusGeometry(2.1,.07,8,seg(48)).rotateX(PI/2),GOLD,GILT,x,BASE+2.3,z);
  K.post(x,z,2.2,BASE,BASE+2.7);K.post(x,z,.7,BASE+2.7,BASE+4.8);
  // the arms that hold the outer ring
  for(const s of[-1,1]){rod([[x+s*1.7,BASE+2.1,z],[x+s*3.6,BASE+1.7,z],[x+s*5.3,BASE+3.2,z],[x+s*5.72,MID[1],z]],.17,BZ,BRONZE);ball(.36,x+s*5.72,MID[1],z,GOLD)}
  lamp(...MID,3.2,14,'#ffd98a',2.1);
  lamp(x,BASE+1.6,z+2.6,0,6,'#ffd98a',1.2)
}
function throne(){
  const[X,Y,Z]=SEAT;
  k.at(X,BASE,Z,0,()=>{
    const h=Y-BASE;
    blk(k,7.4,.6,6.2,0,.3,.6,DARK);blk(k,6.6,.6,5.2,0,.85,.3,PALE,0,0,0,.08,SMOOTH);
    blk(k,5.4,h-1.1,4,0,(h+1.1)/2,0,NIGHT,0,0,0,.1,SMOOTH);
    blk(k,5.8,.26,4.3,0,h-.05,.1,GOLD,0,0,0,.05,GILT);
    blk(k,4,.3,3.4,0,h+.14,.15,'#6d2f4a',0,0,0,.14,SMOOTH);
    // a step for feet of that size
    blk(k,3.2,.5,1.6,0,1.3,3,PALE,0,0,0,.1,SMOOTH);
    for(const s of[-1,1]){
      // arms that end in lions
      blk(k,.85,2.1,3.6,s*2.45,h+.9,.1,NIGHT,0,0,0,.1,SMOOTH);blk(k,1.05,.3,4,s*2.45,h+2.05,.2,GOLD,0,0,0,.08,GILT);
      tip(k,s*2.45,h+1.5,2.05,0,0,0,()=>{put(k,new T.SphereGeometry(.62,seg(20),seg(14)).scale(1,1,.6),DEEP,BRONZE);
      put(k,new T.SphereGeometry(.4,seg(18),seg(12)),GOLD,GILT,0,0,.28);
      put(k,new T.SphereGeometry(.2,12,9).scale(1.1,.8,1),GOLD,GILT,0,-.12,.62);
        for(let i=0;i<14;i++){const a=i/14*TAU;put(k,new T.ConeGeometry(.12,.5,5),GOLD,GILT,S(a)*.58,C(a)*.58,.12,0,0,-a)}
        for(const e of[-1,1]){ball(.06,e*.16,.1,.62,'#1a1f30',SMOOTH,8);ball(.11,e*.3,.32,.22,GOLD)}});
      // posts of the back, each with a moon
      turn(k,[[.42,0],[.4,.3],[.3,.5],[.3,6.6],[.44,6.8],[.44,7],[0,7.1]],s*2.55,h-.2,-1.9,GOLD,GILT,18);
      tip(k,s*2.55,h+7.6,-1.9,0,0,s*.5,()=>put(k,new T.TorusGeometry(.5,.13,8,seg(24),PI*1.35),PALE,SMOOTH,0,0,0,0,0,-PI*.67+PI/2));
      K.block(X+s*2.45,.2+Z,1,3.8,Y,Y+2.2)
    }
    // the high back: a night sky with a sun on top
    const q=new T.Shape;q.moveTo(-2.4,0);q.lineTo(2.4,0);q.lineTo(2.4,5.6);q.quadraticCurveTo(2.1,7.9,0,8.7);q.quadraticCurveTo(-2.1,7.9,-2.4,5.6);q.closePath();
    const e=new T.ExtrudeGeometry(q,{depth:.4,bevelEnabled:true,bevelThickness:.1,bevelSize:.1,bevelSegments:2,curveSegments:small?6:14});e.translate(0,0,-2.1);put(k,e,NIGHT,SMOOTH,0,h,0);
    rod([[-2.42,h+.3,-1.58],[-2.42,h+5.6,-1.58],[-1.75,h+7.45,-1.58],[0,h+8.72,-1.58],[1.75,h+7.45,-1.58],[2.42,h+5.6,-1.58],[2.42,h+.3,-1.58]],.12,GOLD,GILT);
    for(let i=0;i<(small?24:60);i++){
      const x=(hash(i,1)-.5)*4.2,y=.8+hash(i,2)*6.4;
      if(Math.abs(x)>2.2-(y>5.4?(y-5.4)*.7:0))continue;
      put(k,new T.OctahedronGeometry(.05+.07*hash(i,3)).scale(1,1,.5),i%4?'#dfe9ff':GOLD,i%4?SMOOTH:GILT,x,h+y,-1.58,0,0,0,i%4?.45:0)
    }
    tip(k,0,h+9.5,-1.85,0,0,0,()=>{
      ball(.62,0,0,0,GOLD);
      for(let i=0;i<16;i++){const a=i/16*TAU,l=i%2?.55:.95;put(k,new T.ConeGeometry(.13,l,4).scale(1,1,.5),GOLD,GILT,S(a)*(.62+l/2),C(a)*(.62+l/2),0,0,0,-a)}
    });
  });
  K.block(X,Z+.1,7.4,6.2,BASE-1,BASE+.6);K.block(X,Z+.3,6.6,5.2,BASE,BASE+1.15);K.block(X,Z,5.6,4.2,BASE,Y);
  K.block(X,Z-1.9,5.3,.9,Y,Y+7.4);
  lamp(X,Y+4,Z+2.6,0,13,'#9fb4ff',2.2)
}
function around(g){
  // eight columns, each with a lamp of the sky. Two gave up
  for(let i=0;i<8;i++){
    const a=PI+(i-3.5)*.56+(i>3?.0:0),x=S(a)*11,z=C(a)*11-2;
    if(Math.hypot(x-SEAT[0],z-SEAT[2]+1)<4||x>8&&z>-2||Math.hypot(x-MID[0],z-MID[2])<6.6)continue;
    const cut=i==1||i==6?.4:0;
    column(k,x,BASE,z,.5,7,cut?{cut}:{});
    if(!cut){shard(k,x,BASE+8,z,.34,1.5,0,0,'#9fc4ff');lamp(x,BASE+8,z,3.2,9,'#9fc4ff',1.8)}
  }
  
  for(let i=0;i<(small?6:12);i++){const X=(i%2-.5)*1.7+(hash(i,1)-.5)*.3,z=12.2+Math.floor(i/2)*1.6;blk(k,1.5,.3,1.35,X,g(X,z)-.05,z,DARK,(hash(i,3)-.5)*.08,(hash(i,4)-.5)*.2,0,.07,SMOOTH)}
  // a planet that got away
  tip(k,8.5,g(8.5,12)+.75,12,.4,0,.3,()=>{ball(1.05,0,0,0,'#c98a55',BRONZE,26);put(k,new T.TorusGeometry(1.6,.1,6,seg(40)).rotateX(PI/2).scale(1,.4,1),GOLD,GILT)});
  K.post(8.5,12,1.1,-1,g(8.5,12)+1.7);
  rubble(k,-12.8,3.5,7,1.8,1,g(-12.8,3.5));rubble(k,12,-9.5,6,1.7,1,g(12,-9.5));
  for(let i=0;i<(small?14:46);i++){const a=i*2.399,q=13.8+hash(i,31)*4.5,x=S(a)*q,z=C(a)*q-2;if(Math.abs(x)<2.6&&z>0)continue;sprig(x,g(x,z)-.06,z,hash(i,33),hash(i,34),1)}
}
/* moving parts, each round its own middle */
// one ring: r how wide, w how broad. The hoop lies in the plane of x and y
const RINGS=[[5.7,.34],[5,.3],[4.35,.26],[3.7,.22]];
const ring=i=>q=>{
  k=q;
  const[r,w]=RINGS[i],c=i%2?GOLD:BZ,kd=i%2?GILT:BRONZE;
  put(k,sweep([[r,-w/2],[r,w/2],[r-.16,w/2],[r-.16,-w/2],[r,-w/2]],0,TAU,seg(84)).rotateX(PI/2),c,kd);
  const n=[36,24,48,12][i];
  for(let j=0;j<(small?n/2:n);j++){const a=j/(small?n/2:n)*TAU;put(k,hewn(.05,.06,w*(j%3?.5:.86),.01),i%2?DEEP:GOLD,i%2?BRONZE:GILT,S(a)*(r+.01),C(a)*(r+.01),0,0,0,-a)}
  for(const s of[-1,1])ball(.2,i%2?0:s*(r-.05),i%2?s*(r-.05):0,0,GOLD);
  if(i==1)tip(k,0,r+.35,0,0,0,0,()=>{ball(.26,0,0,0,'#cfe0ff',GLASS,16,.5)});
  if(i==3)rod([[0,-r,0],[0,r,0]],.05,GOLD,GILT)
};
const sun=q=>{
  k=q;
  put(k,new T.SphereGeometry(.85,seg(30),seg(20)),'#ffd27a',GLASS,0,0,0,0,0,0,.9);
  for(let i=0;i<14;i++){
    const y=1-(i+.5)/7,a=i*2.399,r=Math.sqrt(Math.max(0,1-y*y));
    tip(k,r*S(a)*.8,y*.8,r*C(a)*.8,Math.acos(y)*C(a),0,-Math.acos(y)*S(a),()=>put(k,new T.ConeGeometry(.12,.55,6),GOLD,GILT,0,.25,0))
  }
};
// [how far out, size, color, speed, what kind]
const PLANETS=[[1.45,.15,'#c9b8a6',1.6,SMOOTH],[1.95,.23,'#e8b35c',1.1,GILT],[2.45,.25,'#4fa7e0',.8,SMOOTH],[3.05,.36,'#d98b5f',.42,SMOOTH]];
const planet=i=>q=>{
  k=q;
  const[r,s,c,,kd]=PLANETS[i];
  rod([[0,-.1-i*.12,0],[r,-.1-i*.12,0]],.032,GOLD,GILT);
  rod([[r,-.1-i*.12,0],[r,0,0]],.032,GOLD,GILT);
  ball(s,r,.02,0,c,kd,18,kd==SMOOTH?.12:0);
  if(i==2)ball(.07,r+.38,.14,0,PALE,SMOOTH,10);
  if(i==3)put(k,new T.TorusGeometry(.58,.05,5,seg(30)).rotateX(PI/2).scale(1,.4,1),GOLD,GILT,r,.02,0,.35,0,0)
};
// a wheel with teeth
const wheel=(r,n)=>q=>{
  k=q;
  turn(k,[[r,-.07],[r,.07],[r*.8,.07],[r*.8,-.07],[r,-.07]],0,0,0,GOLD,GILT,30);
  for(let i=0;i<n;i++){const a=i/n*TAU;put(k,hewn(.1,.13,.14,.01),GOLD,GILT,S(a)*(r+.05),0,C(a)*(r+.05),0,a,0)}
  for(let i=0;i<4;i++)put(k,hewn(.1,.09,r*1.7,.01),BZ,BRONZE,0,0,0,0,i*PI/4,0)
};
const crank=q=>{
  k=q;
  put(k,new T.CylinderGeometry(.13,.13,.7,seg(14)).rotateX(PI/2),GOLD,GILT);
  put(k,new T.TorusGeometry(.62,.07,8,seg(34)),BZ,BRONZE,0,0,.3);
  for(let i=0;i<3;i++)tip(k,0,0,.3,0,0,i*TAU/3,()=>{rod([[0,0,0],[0,.62,0]],.05,GOLD,GILT);ball(.12,0,.62,.06,GOLD)})
};
const site=NOOKKIT.add({id:'stars',name:'The Star Machine',sub:'It still turns. Nobody is sure who it is showing the stars to.',
  hint:'In the Quiet Deep something ticks, very slowly.',region:'deep',x:456,z:72,ry:4.71,r:23,
  bare:[[0,-2,15],[0,14,7],[0,24,7]],stand:[-3.5,5.6,25],look:[.4,6.2,-3],
  plan:()=>[0,SEAT[1]+1.1,SEAT[2]+.5],
  cols:[[4.5,2.4,6.2,13],[-4.4,-7.6,4,14]],
  signs:[['SOMEBODY SAT HERE. ASK NICELY',1.7,SEAT[0],BASE+.88,SEAT[2]+2.95,0,'#c9cfe0','#27324f']],
  *build(o){
    small=o.small;
    const step=function*(n,at,r,f,see){k=o.open(n,at,r,see);f();yield o.part()};
    yield*step('floor of the stars',[0,1,-2],13,floor);
    yield*step('foot of the machine',[0,3,2],6,stand);
    yield*step('throne',[0,6,-9],8,throne);
    yield*step('columns of the sky',[0,3,0],16,()=>around(o.g))
  }});
return{BASE,MID,SEAT,CRANK,RINGS,PLANETS,site,ring,sun,planet,wheel,crank}
})();
