/* ---------- The Viking ship in the Tall Kelp ----------
   Tyler's own idea, Dec 29 2026. She lies among the stalks with her dragon still looking for land. Blow the great horn on her bow and the
   northern lights come down into the sea for a while (js/game/wonders.js). One global: LONGSHIP.
   Own space: bow +z, y 0 the sea floor in the middle. SHIP is her matrix, HORN the place of the horn in her space. */
const LONGSHIP=(()=>{
const K=ATLANTIS.kit,{T,PI,TAU,S,C,mix,hash,GOLD,geom,sweep,put,tone,lamp,hewn,blk,chest}=K,{box,turn}=MASONRY,{sprig}=HARBOR.kit,{grow}=K,{tip}=NOOKKIT;
const O=OLDSHIPS.kit,{m4,pose,boxAt,rod}=O;
const PLANK=50,PAINT=47,GILT=43,BRONZE=52,OAK='#8a6238',DARKOAK='#5f4326',RED='#a8323a',CREAM='#f0e4c8',TEAL='#2f7f82',OCHRE='#dfa03c';
let k,small=false;
const SHIP=m4(0,-.35,0,-.055,0,.17);
const L=27,B=2.7,D=2.3,HULL={L,B,D,sharp:.52,rake:1.5,sheer:1.35,rows:9,stripes:[DARKOAK,DARKOAK,OAK,OAK,DARKOAK,OAK]};
const q5=z=>Math.min(1,Math.abs(z/(L/2))),keel=z=>D*1.5*q5(z)**5,gun=z=>D*(1+1.35*q5(z)**3);
const half=(z,y)=>{const v=(y-keel(z))/(gun(z)-keel(z));return v<=0?0:B*(1-q5(z)**2.7)**.62*Math.min(1,v)**.52};
const DECK=1.25,HORN=[0,DECK+1.75,7.6];
const NECK=[[0,4.6,13.1,.34,.62,1.1],[0,6.2,13.75,.36,.62,1.3],[0,8,13.9,.36,.6,1.62],[0,9.6,13.6,.36,.62,1.7],[0,10.8,13.65,.38,.68,1.25],[0,11.45,14.2,.44,.72,.45],[0,11.5,14.9,.46,.62,-.1]];
const ball=(r,x,y,z,c,sx=1,sy=1,sz=1,kd=PAINT,n=14)=>put(k,new T.SphereGeometry(r,small?8:n,small?6:n*.7|0).scale(sx,sy,sz),c,kd,x,y,z);
function shield(x,y,z,rx,ry,rz,a,b,n,s=1){ // flat boards, painted in turns, with an iron boss. Its face towards +z
  const o=k.o;
  k.o=o.clone().multiply(k.m(x,y,z,rx,ry,rz,s,s,s));
  const R=.62,m=small?2:4;
  for(let i=0;i<n*2;i++){
    const q=new T.Shape;
    q.moveTo(0,0);
    for(let j=0;j<=m;j++){const e=(i+j/m)/(n*2)*TAU;q.lineTo(S(e)*R,C(e)*R)}
    q.closePath();
    put(k,new T.ExtrudeGeometry(q,{depth:.06,bevelEnabled:false}),i%2?a:b,PAINT)
  }
  put(k,sweep([[R-.03,-.01],[R+.025,.0],[R+.025,.07],[R-.03,.085]],0,TAU,small?14:26),'#6f7a7d',BRONZE,0,0,0,PI/2);
  put(k,sweep([[.2,.06],[.19,.09],[.13,.17],[0,.21]],0,TAU,small?8:16,{round:1}),'#8a9698',BRONZE,0,0,0,PI/2);
  k.o=o
}
function hull(){
  pose(SHIP,add=>{
    const h=O.hull(HULL,add);
    O.deck(h,add,DECK,-10.2,10.2,[[-.8,-5.4,.8,-2.6]]);
    // every plank lies over the one below it: a row of ledges along the side
    for(const s of[-1,1])for(let j=2;j<9;j++){
      const P=[];
      for(let i=0;i<=(small?12:26);i++){const z=mix(-12.4,12.4,i/(small?12:26)),y=mix(keel(z),gun(z),j/9);P.push([s*(half(z,y)+.02),y,z])}
      k.pipe(P,.045,j%3?DARKOAK:OAK)
    }
    // stem and stern, up into the dragon and its tail
    TRIREME.loft(k,small,NECK,{c:OAK,n:small?10:18});
    k.pipe([[0,2.2,12.2],[0,3.6,12.95],[0,5,13.35]],.36,DARKOAK);
    const T1=[[0,2.2,-12.2],[0,3.8,-13.1],[0,6.2,-13.9],[0,8.4,-13.8],[0,9.9,-12.9],[0,10.2,-11.7],[0,9.5,-10.9],[0,8.7,-11.2],[0,8.6,-11.9],[0,9.05,-12.15]];
    k.pipe(T1,.34,OAK);k.pipe(T1.map(p=>[p[0],p[1],p[2]]).slice(1,8),.38,DARKOAK);
    for(let i=1;i<T1.length;i++)add(rod(T1[i-1],T1[i],.4));
    for(let i=1;i<NECK.length;i++)add(rod(NECK[i-1].slice(0,3),NECK[i].slice(0,3),.55))
  },20)
}
function dragon(){ // his head, looking out over the bow
  pose(SHIP,add=>{
    const o=k.o,jaw=(P,c)=>TRIREME.loft(k,small,P,{c,n:small?10:16});
    jaw([[0,11.45,14.6,.44,.44,-.1],[0,11.62,15.3,.4,.34,-.12],[0,11.5,16.1,.3,.25,-.16],[0,11.42,16.7,.26,.24,-.05],[0,11.42,16.95,.1,.1,0]],OAK);
    jaw([[0,11.1,14.6,.36,.24,-.42],[0,10.85,15.2,.32,.17,-.36],[0,10.62,15.9,.24,.13,-.2],[0,10.62,16.4,.16,.1,.1],[0,10.66,16.5,.05,.04,0]],OAK);
    // a long red tongue, and teeth
    k.pipe([[0,11.05,15],[0,10.98,15.8],[.04,11.02,16.6],[.1,10.85,17.3],[.06,10.6,17.6]],.075,RED);
    for(const s of[-1,1])for(let i=0;i<5;i++){
      const z=15.35+i*.3;
      put(k,new T.ConeGeometry(.055,.26,6),CREAM,PAINT,s*(.31-i*.035),11.24-i*.02,z,PI);
      if(i<4)put(k,new T.ConeGeometry(.05,.22,6),CREAM,PAINT,s*(.26-i*.035),10.92-i*.05,z)
    }
    for(const s of[-1,1]){
      // brow, eye, nostril, ear and a whisker of gold
      ball(.21,s*.36,11.78,14.95,CREAM,.5,1,1.15);ball(.11,s*.45,11.78,14.98,'#1a1512',.4,1,1);
      k.pipe([[s*.28,11.98,14.55],[s*.47,12.08,14.95],[s*.36,11.9,15.4]],.075,GOLD);
      ball(.1,s*.2,11.62,16.62,'#3a2416',.8,.7,1);
      k.pipe([[s*.22,11.6,16.6],[s*.62,11.75,16.2],[s*.78,11.55,15.6],[s*.6,11.4,15.3]],.035,GOLD);
      tip(k,s*.36,12,14.35,-.7,s*.35,-s*.3,()=>put(k,sweep([[.03,0],[.17,.18],[.13,.5],[0,.95]],0,TAU,small?8:12,{round:1}).scale(1,1,.5),OAK,PLANK))
    }
    // spikes down his neck, and rings of gold
    const N=[[12.1,14.4,-.5],[11.75,13.6,-.95],[11,13.05,-1.35],[10.1,12.95,-1.6],[9.1,13.05,-1.65],[8.1,13.2,-1.55],[7.1,13.12,-1.4],[6.1,12.95,-1.25]];
    N.forEach(([y,z,a],i)=>tip(k,0,y,z,a,0,0,()=>put(k,new T.ConeGeometry(.2,.75-.03*i,4).scale(.45,1,1),i%2?RED:'#c8453f',PAINT,0,.2,0)));
    for(const[i,r]of[[1,.5],[3,.5]]){
      const n=NECK[i],P=[];
      for(let j=0;j<=18;j++){const e=j/18*TAU;P.push([C(e)*(n[3]+.06),n[1]+S(e)*(n[4]+.06)*C(n[5]),n[2]-S(e)*(n[4]+.06)*S(n[5])])}
      k.pipe(P,.07,GOLD)
    }
    // carved bands that wind round him
    for(const s of[0,PI]){
      const P=[];
      for(let i=0;i<=30;i++){
        const t=i/30*4.9,a=Math.min(4,Math.floor(t)),f=t-a,p=NECK[a].map((v,q)=>mix(v,NECK[a+1][q],f)),e=t*2.6+s;
        P.push([C(e)*(p[3]+.02),p[1]+S(e)*(p[4]+.02)*C(p[5]),p[2]-S(e)*(p[4]+.02)*S(p[5])])
      }
      k.pipe(P,.05,s?OCHRE:RED)
    }
    add(rod([0,11.45,14.6],[0,11.3,16.7],.42));
    k.o=o
  },20)
}
function things(){
  pose(SHIP,add=>{
    // shields along both rails, overlapping, some gone
    const Q=[[RED,CREAM,2],[TEAL,OCHRE,4],[OCHRE,'#26353a',3],[CREAM,TEAL,2],['#26353a',RED,4]];
    for(const s of[-1,1])for(let i=0;i<15;i++){
      if(hash(i,s+4)<.14)continue;
      const z=-8.4+i*1.2,y=gun(z)-.12,x=half(z,y)+.12,q=Q[(i+(s>0?2:0))%5],yaw=Math.atan2(half(z-.5,y)-half(z+.5,y),1);
      tip(k,s*x,y,z,0,s*(PI/2-yaw),0,()=>tip(k,0,0,0,-.12,0,hash(i,s)*3,()=>shield(0,0,0,0,0,0,...q)))
    }
    // the mast, its yard, and the sail everybody was afraid of
    k.st([0,.4,.4],[-.2,14.2,-.3],.26,DARKOAK,small?7:12);add(rod([0,.4,.4],[-.2,14.2,-.3],.36));
    box(k,1.7,.6,3,0,DECK+.2,.4,DARKOAK,.1,PLANK);add(boxAt(0,DECK+.2,.4,1.7,.7,3));
    k.st([-6.4,12.6,0],[6.3,12.1,-.1],.18,OAK,8);O.sail(-.1,12.3,.15,12.4,8.8,RED,CREAM,29,2);
    put(k,sweep([[0,-.3],[.12,-.2],[.2,0],[.12,.2],[0,.3]],0,TAU,10,{round:1}),GOLD,GILT,-.2,14.4,-.3);
    tip(k,-.2,14.75,-.3,0,.4,0,()=>{
      const q=new T.Shape;
      q.moveTo(0,0);
      q.lineTo(1.9,.15);
      q.quadraticCurveTo(1.7,.7,1.1,.95);
      q.lineTo(0,.85);
      q.closePath();
      put(k,new T.ExtrudeGeometry(q,{depth:.05,bevelEnabled:false}),GOLD,GILT)
    });
    for(const s of[-1,1])for(const z of[-6.8,6.6])k.st([-.2,13.2,-.25],[s*(half(z,gun(z))-.1),gun(z),z],.035,'#b99a64',4);
    k.st([-.2,13.8,-.3],[0,5.4,13.2],.035,'#b99a64',4);k.st([-.2,13.8,-.3],[0,5,-13.3],.035,'#b99a64',4);
    // sea chests they sat on to row, oars laid down the middle and some still out
    for(let i=0;i<(small?6:12);i++){
      const s=i%2?1:-1,z=-7+Math.floor(i/2)*2.4;
      if(Math.abs(z)<1.6||z>5.6)continue;
      tip(k,s*1.45,DECK+.1,z,0,(hash(i,2)-.5)*.3,0,()=>{box(k,.55,.42,.95,0,.22,0,tone(OAK,i,.14),.04,PLANK);for(const e of[-1,1])box(k,.58,.44,.07,0,.22,e*.3,'#6f7a7d',.01,BRONZE)})
    }
    for(const s of[-1,1])for(let i=0;i<(small?6:11);i++){
      if(hash(i,s+20)<.3)continue;
      const z=-7.6+i*1.5,y=gun(z)-.62,x=half(z,y),cut=hash(i,s+30)>.75?.5:1,l=4.6*cut,a=.52+(hash(i,s)-.5)*.15,f=(hash(i,s+7)-.5)*.6,e=[s*(x+C(a)*l),y-S(a)*l,z+f*cut];
      k.st([s*(x-.9),y+.4,z-f*.15],e,.055,tone(OAK,i,.14),5);
      if(cut==1)tip(k,...e,0,s*-f*.2,-s*a,()=>box(k,1.1,.05,.2,s*.4,0,0,tone(OAK,i,.14),.015,PLANK))
    }
    for(let i=0;i<4;i++)k.st([-.5+i*.16,DECK+.18+.09*(i%2),-9.5+i*.2],[-.35+i*.14,DECK+.2+.09*(i%2),-6],.055,tone(OAK,i,.14),5);
    // the steering oar, always on the right hand side. That is why it is called starboard
    k.st([-2.1,4.2,-10.6],[-2.9,-.4,-11.6],.14,DARKOAK,8);box(k,.12,2.5,.95,-2.75,.4,-11.4,OAK,.04,PLANK);k.st([-2.1,4.1,-10.6],[-1.1,4,-10.5],.08,DARKOAK,6);
    // treasure under a torn cover, and barrels
    chest(k,.2,DECK+.05,-8,.4);
    for(const[x,z,l]of[[-1.2,3.4,0],[-1.1,4.6,0],[1.15,3.3,1]])tip(k,x,DECK+(l?.4:.05),z,l?PI/2:0,0,l?.4:0,()=>{
      put(k,sweep([[0,0],[.33,0],[.42,.35],[.42,.65],[.33,1],[0,1]],0,TAU,small?10:16,{round:1}),OAK,PLANK);
      for(const y of[.2,.8])put(k,sweep([[.375,-.05],[.41,-.05],[.41,.05],[.375,.05]],0,TAU,small?10:16),'#6f7a7d',BRONZE,0,y)
    });
    horn(add)
  },20)
}
function horn(add){ // it hangs in a frame on the bow, as long as a man
  const[x,y,z]=HORN;
  for(const s of[-1,1]){k.pipe([[s*1.05,DECK,z],[s*1,y-.2,z],[s*.75,y+.55,z],[s*.35,y+.8,z]],.09,DARKOAK);ball(.13,s*.3,y+.85,z,GOLD,1,1,1,GILT);add(rod([s*1.05,DECK,z],[s*.75,y+.5,z],.14))}
  k.st([-.4,y+.8,z],[.4,y+.8,z],.08,DARKOAK,8);
  for(const s of[-1,1])k.st([s*.18,y+.8,z],[s*.3,y+.2,z+s*.0],.02,'#b99a64',4);
  // from the mouthpiece it curves up and widens
  const P=[[-1.0,.12,-.03,.05],[-.6,-.12,0,.085],[-.1,-.14,0,.13],[.4,.04,0,.18],[.8,.36,0,.235],[1.05,.78,0,.3]],p=[],n=[],u=[],ix=[],N=small?10:18,R=small?10:24;
  const c=new T.CatmullRomCurve3(P.map(q=>new T.Vector3(q[0],q[1],q[2]))),f=new T.Vector3,t=new T.Vector3,e=new T.Vector3(0,0,1),d=new T.Vector3;
  for(let i=0;i<=R;i++){
    const v=i/R,r=mix(.045,.31,v**1.4);
    c.getPoint(v,f);c.getTangent(v,t);d.crossVectors(e,t).normalize();
    for(let j=0;j<=N;j++){const a=j/N*TAU,X=d.x*C(a),Y=d.y*C(a),Z=S(a);p.push(f.x+X*r,f.y+Y*r,f.z+Z*r);n.push(X,Y,Z);u.push(v*2,j/N)}
  }
  for(let i=0;i<R;i++)for(let j=0;j<N;j++){const a=i*(N+1)+j,b=a+N+1;ix.push(a,b,a+1,a+1,b,b+1, a,a+1,b,a+1,b+1,b)}
  const H=k.o;k.o=H.clone().multiply(k.m(x,y,z));
  k.add(geom(p,n,u,ix),(X,Y)=>X<-.2?'#f3e6c6':X<.5?'#cda873':'#8a5f36',0,null,PAINT);
  for(const v of[.04,.3,.62,.97]){
    const r=mix(.045,.31,v**1.4)+.018;
    c.getPoint(v,f);
    c.getTangent(v,t);
    const o=k.o;
    k.o=o.clone().multiply(new T.Matrix4().compose(f,new T.Quaternion().setFromUnitVectors(e,t),new T.Vector3(1,1,1)));
    put(k,new T.TorusGeometry(r,.032,6,small?12:22),GOLD,GILT);
    k.o=o
  }
  k.o=H
}
function around(o){
  const g=o.g,v=new T.Vector3;
  // rocks she ran up on
  for(const[x,z,s,q]of[[-3.4,9.5,1.7,1],[3.6,8,1.4,2],[2.4,11.6,1.9,3],[-3.8,-6.5,1.3,4],[4.2,-3,1.1,5],[-1.6,12.6,1.5,6],[5.4,5.6,.9,7],[-5.6,3.6,.8,8]]){
    blk(k,s*1.5,s*1.15,s*1.3,x,g(x,z)+s*.15,z,'#8f968c',hash(q,1)-.5,q*1.3,hash(q,2)-.5,s*.24,47);
    K.block(x,z,s*1.3,s*1.2,g(x,z)-1,g(x,z)+s*.7,q*1.3)
  }
  // shields, an axe and helmets on the sand
  [[5.8,1.4,RED,CREAM,2],[-6.2,-2,TEAL,OCHRE,4],[6.6,9,OCHRE,'#26353a',3],[-5.6,8.4,CREAM,TEAL,2]].forEach(([x,z,a,b,n],i)=>shield(x,g(x,z)+.08,z,-PI/2+(hash(i,1)-.5)*.5,(hash(i,2)-.5)*.5,i,a,b,n,1.15));
  tip(k,6.4,g(6.4,5)+.5,4.2,.5,.6,.5,()=>{
    k.st([0,-.8,0],[0,.9,0],.045,OAK,7);
    const q=new T.Shape;
    q.moveTo(.03,-.12);
    q.lineTo(.45,-.32);
    q.quadraticCurveTo(.56,0,.42,.3);
    q.lineTo(.03,.1);
    q.closePath();
    put(k,new T.ExtrudeGeometry(q,{depth:.04,bevelEnabled:false}),'#8a9698',BRONZE,0,.75,-.02)
  });
  for(const[x,z,r]of[[4.9,10.4,1],[-5,-9,2.4]])tip(k,x,g(x,z)-.03,z,.2,r,0,()=>{
    put(k,sweep([[.24,0],[.25,.1],[.2,.26],[.09,.36],[0,.38]],0,TAU,small?10:18,{round:1}),'#8a9698',BRONZE);
    for(let i=0;i<4;i++){const a=i*PI/2;k.pipe([[S(a)*.255,.08,C(a)*.255],[S(a)*.2,.28,C(a)*.2],[0,.4,0]],.02,GOLD)}
    for(const s of[-1,1])k.add(new T.TorusGeometry(.075,.022,6,14),GOLD,0,k.m(s*.09,-.01,.24),GILT)
  });
  // the kelp has taken her in: a wall of it round about, and three that grew up through the deck
  const greens=['#8c9e3d','#a3a83f','#6f8f3f'];
  for(let i=0;i<(small?8:18);i++){
    const a=2.1+hash(i,60)*2.9,r=15+hash(i,61)*6,x=S(a)*r*.8,z=C(a)*r;
    for(let j=0;j<3;j++)grow('gkelp',x+S(j*2.1)*.9,g(x,z)-.4,z+C(j*2.1)*.9,.7+hash(i,j)*.75,greens[(i+j)%3])
  }
  for(const[x,z,s]of[[-.2,-4,.8],[.3,-4.6,1],[.1,-3.4,.65],[-3.4,-9,1.1],[3.4,-7.4,1.2]])grow('gkelp',x,g(x,z)-.3,z,s,greens[1]);
  for(let i=0;i<(small?14:44);i++){const s=i%2?1:-1,z=-13+hash(i,31)*26,x=s*(3+hash(i,32)*3.4);sprig(x,g(x,z)-.06,z,hash(i,33),hash(i,34),.9)}
  for(let i=0;i<(small?3:9);i++){v.set((hash(i,41)-.5)*3,DECK+.1,-9+hash(i,42)*14).applyMatrix4(SHIP);sprig(v.x,v.y,v.z,hash(i,43)*.5,hash(i,44),.55)}
}
const settle=g=>{SHIP.elements[13]=(g(0,0)*2+g(0,9)+g(0,-9))/4-.35};
const site=NOOKKIT.add({id:'longship',name:'The Dragon in the Kelp',sub:'A Viking ship, very far south. Somebody left the horn.',
  hint:'A dragon looks out over the Tall Kelp.',region:'kelp',x:720,z:-345,ry:2.5,r:26,
  bare:[[0,-4,12],[0,8,13],[8,18,10]],stand:[13,4.5,22],look:[-.5,6.4,2],
  plan(g){settle(g);const p=new T.Vector3(.62,DECK+.95,6.3).applyMatrix4(SHIP);return[p.x,p.y,p.z]},
  cols:[[0,-9,4,6],[0,0,4,14],[0,8,4,6],[0,14,2.4,13]],
  signs:[['HALFDAN WAS HERE',1.25,0,DECK+1.25,-9.86,0,'#3a2416','#c49a63']],
  *build(o){
    small=o.small;
    settle(o.g);
    const step=function*(n,at,r,f,see){k=o.open(n,at,r,see);f();yield o.part()};
    yield*step('hull',[0,4,0],18,hull);
    yield*step('dragon',[0,10,14],6,dragon);
    yield*step('things',[0,5,0],16,()=>{things();box0()});
    yield*step('round her',[0,1,0],18,()=>around(o),140);
    // two dark lamps until the horn is blown: the lights in the sky, and the dragon's eyes
    lamp(-6,17,4,0,40,'#58ffb0',3);lamp(6,17,-6,0,40,'#a98cff',2.4)
  }});
const box0=()=>{const o=k.o;k.o=SHIP.clone();box(k,1.5,.5,.08,0,DECK+1.25,-9.93,OAK,.03,PLANK);for(const s of[-1,1])box(k,.1,1.2,.1,s*.6,DECK+.6,-9.98,DARKOAK,.02,PLANK);k.o=o};
const eyes=q=>{for(const s of[-1,1])put(q,new T.SphereGeometry(.125,12,8).scale(.42,1,1),'#8dffc4',46,s*.458,11.78,14.985,0,0,0,1)};
return{SHIP,HORN,site,eyes}
})();
