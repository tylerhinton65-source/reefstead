/* ---------- What the ten cuttings of the Hanging Gardens let you grow ----------
   A coral tree and a pillar coral for the sea floor, and two for your rooms: a small coral tree in a glazed pot, and a bowl of hanging green in
   a golden stand. The shapes are HANGKIT's. TECH.PACKS.babylon opens them (tech.js); the cuttings are in js/parts.js. */
{
// one of HANGKIT's plants in one colour, s times its size
const grown=(k,kind,c,s,x=0,y=0,z=0,ry=0)=>{
  const q=k.cur.c,v0=q.length,t=new T.Color(c),was=k.o;
  k.o=was.clone().multiply(new T.Matrix4().makeScale(s,s,s).setPosition(x,y,z).multiply(new T.Matrix4().makeRotationY(ry)));
  HANGKIT.L[kind].mk(k,coarse);
  k.o=was;
  for(let i=v0;i<q.length;i+=3){
    q[i]*=t.r;
    q[i+1]*=t.g;
    q[i+2]*=t.b
  }
};
const GLAZE='#1f5fc0',SUNNY='#f0a83a';
const glazed=(k,s)=>{
  k.la([[0,0],[.2,0],[.27,.34],[.31,.35],[.31,.42],[.25,.42],[.24,.36],[0,.36]].map(p=>p.map(v=>v*s)),0,0,0,GLAZE,0,28,21);
  k.to(.295*s,.016*s,0,.3*s,0,SUNNY,0)
};
ITEMS.edentree={n:'Coral tree',w:3.4,d:3.4,h:4,out:1,root:1,sea:1,free:1,mk(k){
  grown(k,'tree','#ff6ab8',1.15);
  grown(k,'stag','#8a7bff',.6,.9,0,.7);
  grown(k,'stag','#ffb04a',.5,-.8,0,.9)
}};
ITEMS.edenpillar={n:'Pillar coral',w:1.8,d:1.8,h:5.2,out:1,root:1,sea:1,free:1,mk(k){
  grown(k,'pillar','#ffb03a',.75);
  grown(k,'tuft','#6fae45',.8,.4,0,.3)
}};
ITEMS.edenpot={n:'Small coral tree',w:.8,d:.8,h:1.5,free:1,mk(k){
  glazed(k,1);
  grown(k,'tree','#ff8fc8',.36,0,.38,0)
}};
ITEMS.edenbowl={n:'Hanging garden',w:1,d:1,h:2.1,free:1,mk(k){
  k.la([[0,0],[.42,0],[.42,.04],[.08,.08],[.03,.14],[0,.14]],0,0,0,SUNNY,0,28,2);
  k.cy(.022,.022,2,0,1.05,0,SUNNY,0);
  k.la([[0,1.42],[.2,1.45],[.4,1.6],[.42,1.62],[.38,1.63],[0,1.58]],0,0,0,GLAZE,0,28,21);
  for(let i=0;i<4;i++)grown(k,'drape',['#6fae45','#8cc04a','#4f9a5a','#a9c94e'][i],.24,Math.sin(i*1.571)*.3,1.6,Math.cos(i*1.571)*.3,i*1.571);
  grown(k,'tuft','#8cc04a',.42,0,1.58,0)
}};
COST.edentree=[1,2,2];
COST.edenpillar=[1,2,1];
COST.edenpot=[1,1,1];
COST.edenbowl=[2,1,1];
TABS.out.push('edentree','edenpillar');
TABS.home.push('edenpot','edenbowl')
}
