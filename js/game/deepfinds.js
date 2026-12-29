/* ---------- What the ten light seeds of the Lantern Deep teach you to build ----------
   A lantern willow twice your height and a cluster of crystals for the sea floor, a lantern plant in a pot for your rooms, and a tank with a
   very small axolotl. All four shine by themselves and need no power. TECH.PACKS.cave opens them (tech.js); the seeds are in js/parts.js. */
{
const POTTED='#c07048';
// crystals that lean out from one spot. n of them, the tallest h high
const cluster=(k,n,h,s=1)=>{
  for(let i=0;i<n;i++){
    const a=i*2.4,t=i?.22+.4*hash(i,3):0,l=i?h*(.3+.45*hash(i,5)):h,r=(l*.1+.05)*s,c=DEEPKIT.ICE[i%5],q=i?.12*h*hash(i,8)+.05:0;
    const g=new T.CylinderGeometry(r*.9,r*.75,l*.75,6,1).translate(0,l*.375,0).toNonIndexed(),p=new T.ConeGeometry(r*.9,l*.25,6,1).translate(0,l*.875,0).toNonIndexed();
    for(const e of[g,p]){
      e.computeVertexNormals();
      k.add(e,c,.55,k.m(Math.sin(a)*q,-.08,Math.cos(a)*q,Math.cos(a)*t,0,-Math.sin(a)*t),24)
    }
  }
};
ITEMS.capout={n:'Lantern willow',w:2.6,d:2.6,h:4.4,out:1,sea:1,free:1,glow:{at:[0,2.6,0],r:9,c:0},mk(k){
  const m={x:0,y:0,z:0,h:3,R:1.35,H:1.05,lx:.15,lz:0,id:6,c:DEEPKIT.LEAF[0],lamp:DEEPKIT.LAMP[0],kind:'willow',root:.5,plain:1};
  WILLOWS.build(k,m,!coarse);
  WILLOWS.hang(k,m,coarse?.5:.85,coarse?5:9,1.1);
  k.lamps.push([0,2.35,0,'#8fffe8',7])
}};
ITEMS.gemout={n:'Crystal cluster',w:2.4,d:2.4,h:3,out:1,root:1,sea:1,free:1,glow:{at:[0,1.4,0],r:7.5,c:0},mk(k){
  cluster(k,11,3,1.25);
  k.lamp(0,.9,.2,'#a8d8ff',6)
}};
ITEMS.capin={n:'Lantern plant',w:.6,d:.6,h:1.25,free:1,mk(k){
  const own={plain:1,glow:.4};
  k.la([[0,0],[.17,0],[.22,.27],[.25,.28],[.24,.31],[.2,.27],[0,.27]],0,0,0,POTTED,0,30);
  k.cy(.2,.2,.01,0,.268,0,'#3a2a22',0,24);
  WILLOWS.small(k,0,.26,-.1,.2,0,{...own,h:2.4,R:.85,lz:.6,c:DEEPKIT.LAMP[0],id:4},!coarse);
  WILLOWS.small(k,.08,.26,.02,.2,2.2,{...own,h:1.1,R:.5,c:DEEPKIT.LAMP[1],id:9},!coarse);
  WILLOWS.small(k,-.08,.26,.03,.2,4.1,{...own,h:.7,R:.42,c:DEEPKIT.LAMP[2],id:11},!coarse);
  k.lamps.push([0,.86,.02,'#c08040',1.8]) // only the glow: the lantern itself is the lamp
}};
ITEMS.axotank={n:'Axolotl tank',w:1.7,d:.62,h:1.5,free:1,mk(k){
  k.rb(1.7,.62,.6,.05,0,.33,0,'#3a3f5c');
  k.rb(1.64,.05,.56,.04,0,.67,0,'#20253a');
  k.gl(new T.BoxGeometry(1.6,.74,.52),k.m(0,1.07,0));
  k.bx(1.56,.68,.012,0,1.06,-.24,'#2a2f78',.3);
  k.rb(1.64,.08,.56,.04,0,1.47,0,'#20253a');
  k.bx(1.5,.02,.4,0,1.42,0,'#ffd9f0',.95);
  k.bx(1.54,.05,.46,0,.72,0,'#4a4470');
  WILLOWS.small(k,-.55,.74,-.08,.1,.4,{h:1.8,R:.8,c:DEEPKIT.LAMP[0],id:3,plain:1,glow:.5});
  WILLOWS.small(k,.62,.74,.0,.1,3.6,{h:1,R:.6,c:DEEPKIT.LAMP[1],id:6,plain:1,glow:.5});
  k.at(.34,.74,-.12,0,()=>cluster(k,6,.34))
},dyn:[{at:[0,1.05,.02],mk(k){k.o=k.m(0,0,0,0,0,0,.19,.19,.19);AXOLOTL.build(k,false);k.o=new T.Matrix4},an:(m,t)=>{
  // up and down the tank, a turn at each end, and a little rest in the middle to look at you
  const a=t*.5,x=Math.sin(a),to=Math.cos(a)>0?1:-1,w=ss(0,.35,Math.abs(Math.cos(a)));
  m.position.set(x*.42,1.03+Math.sin(t*.8)*.09,.03);
  m.rotation.set(Math.sin(t*.8+1.6)*-.12,to*PI/2*w,Math.sin(t*2.2)*.05)
}}]};
COST.capout=[1,2,2];
COST.gemout=[2,4,1];
COST.capin=[1,1,1];
COST.axotank=[1,6,2];
TABS.out.push('capout','gemout');
TABS.home.push('capin','axotank')
}
