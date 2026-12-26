/* ---------- Everlights: what the galleon's relic teaches you to build ----------
   Lamps with a splinter of the same light in them. They shine for good, day and night, and need no power (`free`), so a room with one
   never goes dark. `relic` keeps them out of the build list until the relic has been to a workbench (MAGPIE.known).
   To change the reward, change the pieces here: the relic only opens whatever is marked relic:'everlight'. */
const EVERLIGHT=(()=>{
const GOLDEN='#d8a54a',LIGHT='#ffe3a0',SEA='#59f5e0';
const orb=(k,s)=>{
  k.add(new T.IcosahedronGeometry(.13*s,1),LIGHT,1,null,5);
  k.lamp(0,0,0,'#ffdf9a',2.6*s);
  for(let i=0;i<6;i++){const a=i/6*PI*2;k.add(new T.OctahedronGeometry(.03*s),SEA,1,k.m(Math.sin(a)*.2*s,0,Math.cos(a)*.2*s),5)}
};
const hoops=[[.27,.5,.31],[.33,-.38,.9]].map(([r,v,x])=>({mk:(k,s)=>k.to(r*s,.012*s,0,0,0,GOLDEN,0,0,0,PI*2,44),an:(m,t)=>m.rotation.set(x+t*v*.6,t*v,x)}));
const dyn=(y,s)=>[{at:[0,y,0],mk:k=>orb(k,s),an:(m,t)=>{m.position.y=y+Math.sin(t*.9)*.03*s;m.rotation.y=t*.3}},...hoops.map(h=>({at:[0,y,0],mk:k=>h.mk(k,s),an:h.an}))];
// a stand of three golden stems that curl round the light
const stand=(k,h,r,s)=>{
  k.la([[.27*s,-.3],[.27*s,0],[.24*s,.035*s],[.1*s,.07*s],[0,.07*s]],0,0,0,GOLDEN,0,36);
  k.la([[.1*s,.05*s],[.05*s,.12*s],[.035*s,.2*s],[.05*s,.24*s],[0,.3*s]],0,0,0,'#efe6cf',0,20);
  for(let i=0;i<3;i++){
    const a=i/3*PI*2,q=[];
    for(const[f,t]of[[.05,.05],[.1,.35],[.03,.62],[r*.75,.78],[r,.9],[r*.72,1.05]]){const b=a+t*1.5;q.push([Math.sin(b)*f*s,t*h,Math.cos(b)*f*s])}
    k.pipe(q,.022*s,GOLDEN);
    k.sp(.035*s,...q[5],SEA,.9,1,1,1,10)
  }
};
ITEMS.everin={n:'Everlight lamp',w:.6,d:.6,h:1.9,free:1,relic:'everlight',mk(k){stand(k,1.45,.36,.9)},dyn:dyn(1.5,.95)};
ITEMS.everout={n:'Everlight post',w:.9,d:.9,h:4.2,out:1,sea:1,free:1,relic:'everlight',glow:{at:[0,3.5,0],r:6.5,c:0},mk(k){stand(k,3.4,.36,2)},dyn:dyn(3.5,2)};
COST.everin=[1,1,1];
COST.everout=[2,1,1];
TABS.home.push('everin');
TABS.out.push('everout');
// is one of these lighting the room you are in?
const near=p=>base.it.some(q=>q.t=='everin'&&Math.abs(q.y-p.y)<4&&Math.hypot(q.x-p.x,q.z-p.z)<7);
return{near}
})();
