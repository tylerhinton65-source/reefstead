/* The sealed door under the temple of Atlantis: a forecourt behind the hall, down a wide stair, and a great round door with five empty
   slots. Load after masonry.js, before wilds.js. One global: SEALED. js/game/sealed.js lets it hum.
   Tyler, Dec 29 2026: a sealed door with five slots, one for the humming artifact of each landmark. It opens in dev mode only: wheel, bolts
   and frame are pieces of their own, so js/game/sealed.js can move them. SEALED.open: nothing is in the way any more.
   Space of its own: as the city's, but turned round, so +z runs from the hall down to the door. ATLANTIS.GATE says how big it is. */
const SEALED=(()=>{
const K=ATLANTIS.kit,M=MASONRY,{T,PI,TAU,S,C,hash,STONE,PALE,DARK,GOLD,AQUA,EMBER,frame,within,block,note,hewn,sweep,archWall,put,blk,column,lamp,light,glowRing,brazier,mural,stairs,tilt,shard}=K;
const G=ATLANTIS.GATE,HY=ATLANTIS.PLAN.t1[1],F=frame(0,0,0,PI),AT=[0,9.7,G.z1],R=5.6;
// the five slots, the first on top. Each is a spot on the door: how far to the side, how high
const SLOTS=[0,1,2,3,4].map(i=>[S(i/5*TAU)*3.2,C(i/5*TAU)*3.2]);
const NIGHT='#17394f',BOLTS=[0,1,2,3,4].map(i=>PI-i/5*TAU+PI/5);
let ajar=false;
// the ring in the wall that the door sits in. It stays where it is
const rim=(k,low)=>put(k,sweep([[6.35,0],[6.35,.62],[6.2,.8],[5.75,.8],[5.6,.66],[5.6,.05]],0,TAU,low?40:120),PALE,47);
// a heavy bolt between two slots, out of the door into the wall
const bolt=(k,b,low)=>k.at(S(b)*5.55,0,C(b)*5.55,b,()=>{put(k,hewn(.95,.5,2.5,.1),GOLD,43,0,.72,0);put(k,hewn(1.35,.36,.4,.08),PALE,47,0,.86,1.02);for(const e of[-1,1])k.sp(.13,e*.28,.98,-.75,PALE,0,1,.6,1,low?6:10)});
/* The wheel is drawn lying down, as rings round the middle: y is how far it stands out. Then it is stood up against the wall.
   Its rings are the rings of the city below: land and water in turn, round a heart */
function wheel(k,low){
  const n=low?40:120,m=low?10:22,ring=(P,c,kd,o)=>put(k,sweep(P,0,TAU,n,o),c,kd);
  ring([[5.6,.07],[4.2,.07],[1.9,.07]],NIGHT,47);
  ring([[5.28,.05],[5.28,.5],[5.2,.6],[4.42,.6],[4.34,.5],[4.34,.05]],GOLD,43);
  ring([[5.14,.615],[4.48,.615]],PALE,42,{band:1});
  ring([[4.06,.05],[4.06,.4],[4,.46],[2.22,.46],[2.16,.4],[2.16,.05]],PALE,47);
  // light comes through the gaps between the rings
  for(const r of[5.44,4.2,2.03])glowRing(k,r,.1,n);
  // the heart in the middle: a sun of gold round a sleeping crystal
  ring([[1.9,.05],[1.9,.5],[1.75,.72],[1.2,.9],[.72,1.02],[.6,.95],[.55,.7],[0,.7]],GOLD,43);
  for(let i=0;i<20;i++){const a=i/20*TAU,l=i%2?.5:.72;put(k,sweep([[.09,0],[0,l]],0,TAU,4),GOLD,43,S(a)*1.12,.95,C(a)*1.12,PI/2-.2,a,0)}
  shard(k,0,.95,0,.4,.8);
  // five empty slots, each a shell of gold round a dark bowl
  for(let i=0;i<5;i++){
    const a=PI-i/5*TAU,x=S(a)*3.2,z=C(a)*3.2;
    k.at(x,0,z,a,()=>{
      put(k,sweep([[.84,.44],[.84,.62],[.76,.76],[.66,.76],[.6,.66]],0,TAU,m*2),GOLD,43);
      put(k,sweep([[.6,.66],[.48,.54],[.28,.485],[0,.475]],0,TAU,m*2,{round:1}),'#0d2430',47);
      for(let j=0;j<5;j++){const b=j/5*TAU+PI;k.at(S(b)*.62,.7,C(b)*.62,b,()=>k.add(new T.TubeGeometry(new T.CatmullRomCurve3([[0,-.12,.12],[0,.16,.1],[0,.27,-.06],[0,.22,-.2]].map(p=>new T.Vector3(...p))),low?5:10,.05,low?4:7),GOLD,0,null,43))}
      // a thread of dark glass from every slot to the heart: nothing runs in it yet
      put(k,hewn(.16,.06,.62,.02),NIGHT,47,0,.47,-1.08)
    })
  }
}
function*build({open,small:low}){
  let k,part;
  M.size(low);
  const begin=(n,z,r)=>{[k,part]=open(n,[0,9,-z],r,120);part.dark=1};
  begin('sealed forecourt',30,12);
  within(k,F,()=>{
    M.inside(k,()=>{
      const h=G.y1-G.y0,L=G.z1-22.4;
      // the way in from the hall
      put(k,archWall(14.6,8.1,1.1,9.4,7.65,low?8:20),STONE,40,0,HY,22.25);
      k.at(0,HY,21.65,PI,()=>put(k,archWall(10.9,8.06,.3,9.37,7.63,low?8:20),PALE,47));
      put(k,hewn(11.6,.5,1.9,.03),PALE,47,0,HY-.21,22.6);
      // floor, walls and ceiling
      stairs(k,9,24,.25,.32,0,HY+.02,23.5);
      put(k,hewn(13.2,.6,6.4,.03),PALE,40,0,G.y0-.29,34.1);
      for(const s of[-1,1]){
        put(k,hewn(1,h+1.4,L+1.4,.03),STONE,40,s*(G.w+.5),(G.y0+G.y1)/2,22.7+L/2+.1);
        // beside the stair, three steps as wide as a man is tall, with fire on two of them
        for(let i=0;i<3;i++){const y=HY-.35-i*2.05,z=24.5+i*2.65;blk(k,2.1,y-G.y0+1,2.68,s*5.5,(y+G.y0-1)/2,z,STONE,0,0,0,.05);blk(k,2.16,.3,2.76,s*5.48,y+.1,z,PALE,0,0,0,.06,47);block(s*5.5,z,2.1,2.7,G.y0-1,y+.25)}
        brazier(k,s*5.3,HY-.1,24.5,.7,9,EMBER,.55);brazier(k,s*5.3,HY-4.2,29.8,.8,14,EMBER,1);
        // a picture on either wall: the sun, and a ship under sail
        k.at(s*(G.w-.02),10.4,33.9,-s*PI/2,()=>mural(k,2.1,s<0?0:3));
        for(const z of[31.35,36.35])column(k,s*(G.w-.62),G.y0,z,.46,h-.1,{ry:0});
      }
      put(k,hewn(13.4,.6,L+1.2,.03),STONE,40,0,G.y1+.28,22.9+L/2);
      put(k,hewn(13.2,.8,1.25,.06),PALE,47,0,G.y1-.3,22.35); // over the arch, up to the ceiling
      for(const z of[25.4,28.4,31.35,36.35])put(k,hewn(13,.5,.8,.06),PALE,47,0,G.y1-.2,z);
      put(k,hewn(14.6,h+1.4,1,.03),STONE,40,0,(G.y0+G.y1)/2,G.z1+.52)
    });
    stairsRamp(k);
    // the line of light from the hall runs to the foot of the door and stops there
    light(k,[[0,HY+.065,6.4],[0,HY+.065,23.75]],.17,{});
    light(k,[[0,G.y0+.03,31.5],[0,G.y0+.03,G.z1-.5]],.17);
    lamp(0,AT[1],G.z1-2.2,0,17,AQUA,1.25);
    block(0,G.z1+.5,13.4,1.04,G.y0-1,G.y1+1);
    note((X,Y,Z)=>!ajar&&Z>G.z1-1.3&&Z<G.z1+.2&&Math.hypot(X,Y-AT[1])<6.4,-6.5,6.5,G.z1-1.4,G.z1+.3);
    // the wall round the way in, and the floor before the stair
    note((X,Y,Z)=>Z>21.6&&Z<22.85&&Math.abs(X)<7.4&&Y>HY-.1&&Y<G.y1+.4&&(Math.abs(X)>4.7||Y>HY+2.95&&Math.hypot(X,Y-HY-2.95)>4.7),-7.4,7.4,21.6,22.9);
    block(0,22.4,13.2,2.4,G.y0-1,HY+.03);
    block(0,34,13.2,7,G.y0-1.5,G.y0+.01)
  });
  yield part;
  for(const[n,f]of[['sealed rim',()=>rim(k,low)],['sealed door',()=>wheel(k,low)],...BOLTS.map((b,i)=>['sealed bolt '+i,()=>bolt(k,b,low)])]){
    begin(n,37,8);
    within(k,F,()=>M.inside(k,()=>k.at(...AT,PI,()=>tilt(k,[0,0,0],[PI/2,0,0],1,f)),.2));
    yield part
  }
}
// a smooth strip down the middle of the stair carries the line of light
function stairsRamp(k){
  const z0=23.8,z1=z0+24*.32,y0=HY+.02,y1=G.y0,t=Math.atan2(y0-y1,z1-z0),l=Math.hypot(z1-z0,y0-y1);
  put(k,hewn(1.1,.3,l+.1,.03),PALE,47,0,(y0+y1)/2-.15/C(t)+.07,(z0+z1)/2,t);
  light(k,[[0,y0+.105,z0],[0,y1+.105,z1]],.17)
}
ATLANTIS.more.push(build);
const toWorld=(x,y,z)=>{const[a,b]=F.to(x,z),[X,Z]=ATLANTIS.toWorld(a,b);return[X,ATLANTIS.PLAN.y+y,Z]};
return{AT,SLOTS,BOLTS,toWorld,get open(){return ajar},set open(v){ajar=v}}
})();
