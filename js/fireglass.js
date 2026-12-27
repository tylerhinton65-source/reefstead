/* Fire glass: the one material that is only found far from home, by the lava of Ember Ridge (Tyler, Dec 27 2026: "Start with just 1
   further out material"). Shapes and prices are here, the rules are in js/game/fireglass.js.
   PRICE: how much of it something costs, on top of its iron, sand and copper. The ids are pieces, things and subs; mine2 is the second
     upgrade of a mine. Only grand things for later. Never put anything here that a base needs to live. */
const FIREGLASS=(()=>{
const T=THREE,S=Math.sin,C=Math.cos;
const{Kit,ORE,hash}=MODELS;
const NAME='Fire glass',COL='#ff7a2a';
const PRICE={
  minnow:10,manatee:25,
  mine2:8,
  mbill:10,mwhale:15,pyr:40,mpos:60,
  grand:30,wide:6,long:4,oval:5,twist:5,spire:5 // the towers: for each floor
};
const HOT=[['#8a1606','#ff4a0c','#ffa030'],['#a02206','#ff6410','#ffc050'],['#701004','#f03a08','#ff7a1c']],BLACK='#241a20';
// one splinter with six sides that runs to a point. c: one colour, or three from its foot to its tip, like a flame
function shard(k,x,y,z,w,h,rx,rz,c,glow){
  const g=new T.LatheGeometry([[w*.75,-h*.25],[w,h*.5],[w*.5,h*.86],[0,h]].map(p=>new T.Vector2(...p)),6).toNonIndexed();
  g.computeVertexNormals();
  k.add(g,c.map?(X,Y)=>c[Y<h*.2?0:Y<h*.8?1:2]:c,glow,k.m(x,y,z,rx,x*9+z*5,rz),14)
}
// a clump about a metre across: glowing splinters that burst out of black glass
ORE.glass=(k,hi)=>{
  const n=hi?15:8;
  for(let i=0;i<(hi?6:4);i++){
    const a=i*2.4+.6,r=.16+i*.09,s=.3-i*.02;
    const g=new T.IcosahedronGeometry(s,0);
    k.add(g,BLACK,.02,k.m(S(a)*r,.06,C(a)*r,i,i*2,0,1.3,.8,1.1),14)
  }
  for(let i=0;i<n;i++){
    const a=i*2.4,r=.04+.36*Math.sqrt(i/n),h=(1.15-r*1.1)*(.75+hash(i,3)*.5),w=.06+hash(i,8)*.045,lean=.12+r*1.1,dark=i%5==3;
    shard(k,S(a)*r,.02,C(a)*r,w,h,lean*C(a),-lean*S(a),dark?BLACK:HOT[i%3],dark?.03:.85)
  }
};
// what a train carries on its roof (car coordinates of js/monorail.js): an open tray full of glowing splinters
function cargo(k){
  k.rb(1.15,.16,3.1,.07,0,2.72,-.2,'#e6eceb');
  k.rb(1.0,.05,2.95,.02,0,2.87,-.2,'#33464f');
  for(const e of[-1,1]){
    k.rb(.07,.2,3.0,.03,e*.5,2.92,-.2,'#e6eceb');
    k.rb(1.0,.2,.07,.03,0,2.92,-.2+e*1.5,'#e6eceb')
  }
  for(let i=0;i<34;i++){
    const x=(hash(i,1)-.5)*.76,z=(hash(i,2)-.5)*2.6-.2;
    shard(k,x,2.88,z,.07+hash(i,4)*.04,.3+hash(i,5)*.24,(hash(i,6)-.5)*1.3,(hash(i,7)-.5)*1.3,HOT[i%3],.85)
  }
  for(const z of[-1.1,.7])k.lamp(0,3.05,z,COL,2.4)
}
return{NAME,COL,PRICE,cargo}
})();
