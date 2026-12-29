/* What stands in the rooms of the Hanging Gardens. js/babylon.js cuts the rooms and builds their walls; this fills them.
   Load after ishtar.js. No global: it adds its maker to BABYLON.more and the colours of the walls to BABYLON.LOOKS.
   Everything is in the gardens' own space. On the left (x below 0) the gardeners and the queen, on the right the kitchens and the king. */
(()=>{
const K=ATLANTIS.kit,B=BABYLON,M=MASONRY,{T,PI,TAU,S,C,mix,ss,hash,GOLD,EMBER,AQUA,sweep,put,geom,blk,note,post,block,bar,lamp,shard,brazier,jar,chest}=K;
const{BASE,BRICK,PALE,DARK,BLUE,DEEP,SKYB,WHITE,YEL,flat,plant,daisies}=B.kit,{WOOD,WINE,TEAL,NAVY,box,turn,table,bench,stool,plate,cup,carpet,cupboard,disc,pool,pillar}=M;
const G=B.GREENS,H=B.HUES,CLAY='#cf8658',LINEN='#efe3c8',LEAF='#7fc05a';
let k,small=false;
Object.assign(B.LOOKS,{
  bath:{c:SKYB,kd:62,top:'#cfe6e0',floor:DEEP,fk:62},
  bed:{c:'#eec0a4',top:'#f6d9b8',floor:'#e6b98e'},
  stars:{c:DEEP,kd:62,top:'#1b2c66',floor:'#24489a',fk:62},
  scent:{c:'#e3b0c4',top:'#f3d8d4'},
  cellar:{c:'#c98a68',top:'#d8a07a',floor:'#8a6a58'},
  home:{c:'#a8c49c',top:'#cfe0c4'},
  grotto:{c:'#7a7390',top:'#6a6484',floor:'#8f86a0',kd:47,fk:47},
  king:{c:'#d99a6a',top:PALE,floor:'#b86f4c'},
  young:{c:'#b9cf9a',top:'#dfe8c0'}
});

/* ---------- small things ---------- */
const pot=(x,y,z,s=1,c=CLAY,kd=47)=>{turn(k,[[0,0],[.26,0],[.36,.5],[.4,.52],[.4,.62],[.33,.62],[.3,.5],[0,.48]].map(p=>[p[0]*s,p[1]*s]),x,y,z,c,kd,14);post(x,z,.4*s,y,y+.6*s)};
const potted=(kd,x,y,z,s,c,p=1,t=CLAY)=>{pot(x,y,z,p,t,t==CLAY?47:62);plant(kd,x,y+.5*p,z,s,c,'')};
const ball=(x,y,z,r,c,kd=47,glow=0)=>k.add(new T.SphereGeometry(r,small?7:12,small?5:8),c,glow,k.m(x,y,z),kd);
const rope=(a,b,r=.03,c='#a98a5a')=>k.st(a,b,r,c,small?3:5);
// how high the ceiling is right above a spot in a room, so that whatever hangs there really hangs from something
function roof(x,y,z,or){
  const q=B.HOLES.find(q=>q.kind=='room'&&y>=q.y&&y<q.y+q.h&&Math.abs((q.ax=='z'?x:z)-q.c)<=q.w&&(q.ax=='z'?z:x)>=q.a&&(q.ax=='z'?z:x)<=q.b);
  if(!q)return or;
  const u=((q.ax=='z'?x:z)-q.c)/q.w;
  return q.y+q.h-q.rise+q.rise*Math.sqrt(Math.max(0,1-u*u))+.05
}
// a bowl on three chains, with a garden in it. y1: the ceiling, y: the bowl
function bowl(x,y,z,y1,r,o={}){
  y1=roof(x,y,z,y1);
  turn(k,[[0,-r*.62],[r*.4,-r*.55],[r*.85,-r*.2],[r,0],[r*1.06,.04],[r*.96,.08],[r*.85,-.02],[0,-.05]],x,y,z,o.c||GOLD,o.c?62:43,20);
  for(let i=0;i<3;i++){const a=i*TAU/3+.4;rope([x+S(a)*r*.97,y,z+C(a)*r*.97],[x,y+r*2.1,z],.03,GOLD)}
  rope([x,y+r*2.1,z],[x,y1,z],.035,GOLD);
  note((X,Y,Z)=>{const q=(X-x)*(X-x)+(Z-z)*(Z-z);return q<r*r&&Y>y-r*.6&&Y<y+.2},x-r,x+r,z-r,z+r);
  const n=o.n??3;
  for(let i=0;i<n;i++){const a=i*TAU/n+x;plant('drape',x+S(a)*r*.72,y+.05,z+C(a)*r*.72,.3+r*.28+hash(i,x+z)*.25,G[(i+Math.round(x+z)+50)%5],'',a)}
  plant(o.kd||'tuft',x,y-.03,z,o.s||r*.85,o.pc||G[2],'');
  if(o.lit){shard(k,x,y+r*.5,z,.13*r+.05,.8*r,0,0,o.lit);lamp(x,y+r*.6,z,3.4,o.reach||13,o.lit,o.power||1.8)}
}
const tablet=(x,y,z,ry,s=1,c=CLAY)=>{box(k,.62*s,.1*s,.82*s,x,y,z,K.tone(c,x*7+z*3+y,.14),.035,47,ry);if(!small)for(let i=0;i<4;i++)k.at(x,y,z,ry,()=>box(k,.46*s,.012,.05*s,0,.052*s,(-.26+i*.17)*s,'#8a5232',.004,47))};
// a clay duck: they were used as weights
function duck(x,y,z,ry,s,c='#ffc93a'){
  k.at(x,y,z,ry,()=>{
    const e=(a,b,c1,r,sx,sy,sz,q=c)=>k.add(new T.SphereGeometry(r*s,small?9:18,small?7:12),q,0,k.m(a*s,b*s,c1*s,0,0,0,sx,sy,sz),47);
    e(0,.42,0,.5,.9,.78,1.25);e(0,1,.42,.32,1,1,1);e(0,.55,-.62,.2,.9,.6,1.3);
    k.add(new T.ConeGeometry(.14*s,.34*s,10).scale(1.5,1,.7),'#e8743a',0,k.m(0,.94*s,.8*s,PI/2),62);
    for(const a of[-1,1]){e(a*.2,1.1,.66,.05,1,1,1,'#1c2440');e(a*.42,.5,-.05,.3,.35,.7,1.2)}
  })
}
const cushion=(x,y,z,c,s=1,ry=0)=>k.add(new T.SphereGeometry(.5*s,small?8:14,small?5:8).scale(1,.36,1),c,0,k.m(x,y+.17*s,z,0,ry),47);
const vineCeil=(x0,x1,z0,z1,y,n,seed,s=.5)=>{for(let i=0;i<n;i++){const x=mix(x0,x1,hash(i,seed)),z=mix(z0,z1,hash(seed,i));plant('drape',x,y,z,s*(.7+hash(i,seed+2)*.7),G[i%5],'',hash(i,seed+5)*TAU)}};
const lampBowl=(x,y,z,y1,c=EMBER,reach=13,p=1.7)=>{y1=roof(x,y,z,y1);rope([x,y+.3,z],[x,y1,z],.03,GOLD);turn(k,[[0,-.22],[.3,-.12],[.42,.08],[.36,.08],[0,-.04]],x,y,z,GOLD,43,14);shard(k,x,y+.25,z,.17,.7,0,0,c);lamp(x,y+.3,z,3.6,reach,c,p)};

/* ---------- the hall ---------- */
function hall(){
  const y=BASE;
  for(const[a,b]of[[1,22],[30,53.6]]){flat([[-1.9,a,1.9,b]],y+.03,{c:BLUE,kd:62});for(const s of[-1,1])flat([[s*1.9-.2,a,s*1.9+.2,b]],y+.045,{c:YEL,kd:62})}
  // bulls and dragons on glazed panels
  [[47.8,'bull'],[41.4,'dragon'],[22.2,'bull'],[15.8,'dragon']].forEach(([z,n])=>{
    for(const s of[-1,1]){
      const x=s*7.99,ry=-s*PI/2;
      blk(k,.24,5,5.2,s*7.93,y+3.3,z,BLUE,0,0,0,.05,62);
      for(const e of[-1,1]){blk(k,.34,.28,5.5,s*7.9,y+3.3+e*2.55,z,YEL,0,0,0,.05,62);blk(k,.34,5.1,.28,s*7.9,y+3.3,z+e*2.65,YEL,0,0,0,.05,62)}
      ISHTAR.beast(k,n,s*7.8,y+1.25,z,ry,-s,1.18);
      // a lamp of its own under every other one
      if(n=='bull')brazier(k,s*6.4,y,z-3.4,.7,13,EMBER,2)
    }
  });
  // gardens that hang from the vault
  [[44.6,14,'plate',1],[31.8,12,'tree',2],[19,14.5,'plate',2],[6.2,12.4,'tree',4]].forEach(([z,h,kd,q],i)=>{for(const s of[-1,1])bowl(s*4.4,h+(s>0?1:0),z,24.7,1.55,{n:5,kd,s:.62,pc:H[q][i%5],lit:i%2?EMBER:0,reach:17,power:2.4})});
  // under the shaft: a round bed with a coral tree, in the light that falls from above
  const z=-5,R=3.5;
  turn(k,[[R+.5,0],[R+.5,.35],[R,.4],[R,1.15],[R+.15,1.2],[R+.15,1.4],[R-.45,1.4],[R-.45,1.1],[0,1.15]],0,y,z,BLUE,62,40);
  put(k,new T.CylinderGeometry(R-.5,R-.5,.1,small?16:32),'#5b4a35',47,0,y+1.2,z);
  post(0,z,R+.2,y,y+1.35);
  plant('tree',0,y+1.2,z,2.5,'#ff9fd0','',1);
  for(let i=0;i<13;i++){const a=i*2.4,q=1.2+i*.13;plant(['stag','tuft','vase','brain'][i%4],S(a)*q,y+1.2,z+C(a)*q,.55+hash(i,4)*.3,i%4==1?G[i%5]:H[i%5][(i*2)%5],'')}
  lamp(0,17,z,0,24,'#bfe6ff',3.4);
  lamp(0,5,z+3.6,0,12,'#ffd0e8',1.6);
  // the wall at the end: sand comes out of a lion's mouth and hides the door
  blk(k,5.6,.5,1.1,0,y+7.9,-15.5,YEL,0,0,0,.08,62);
  for(const s of[-1,1]){blk(k,.8,8.2,.9,s*3.1,y+4.1,-15.6,BLUE,0,0,0,.08,62);block(s*3.1,-15.6,.8,.9,y,y+8)}
  ISHTAR.beast(k,'lion',-1.9,y+9.2,-15.98,0,1,1.1);ISHTAR.beast(k,'lion',1.9,y+9.2,-15.98,0,-1,1.1)
}
B.falls.push({x:0,y:BASE+7.7,z:-15.3,ry:0,h:7.6,w:4.6,out:.55,tier:20,ax:'z',s:1});

/* ---------- left: the gardeners ---------- */
function pots(){ // x -38..-16, z 26.4..41.6. Doors: front -23.75, hall side z 34, back -27
  const y=BASE;
  table(k,-34,y,34,2,8,.95,WOOD);
  for(let i=0;i<7;i++){const z=30.8+i*1.05;pot(-34+(hash(i,1)-.5)*.6,y+.95,z,.5+hash(i,2)*.4,i%3?CLAY:'#b86a44');if(i%2)plant(['tuft','stag','vase'][i%3],-34,y+1.2,z,.4,i%3?H[i%5][i%5]:G[1],'')}
  // a wall of pots, none of them the same
  for(let j=0;j<4;j++){
    blk(k,8,.14,.9,-33.4,y+.75+j*1.05,27,WOOD,0,0,0,.03,47);
    for(let i=0;i<8;i++){const q=hash(i,j+3);if(q<.12)continue;turn(k,[[0,0],[.16+.1*q,0],[.25+.08*q,.3+.2*q],[.2,.5+.25*q],[.26,.56+.25*q],[.2,.56+.25*q],[0,.4]],-37+i,y+.82+j*1.05,27,[CLAY,'#e0a070','#3f7fd0','#b86a44'][Math.floor(q*4)],q>.5&&q<.75?62:47,12)}
  }
  block(-33.4,27,8,.9,y,y+5);
  // one giant pot. Whatever it was for, nobody could lift it
  pot(-20,y,30.4,3.4,'#d9905c');plant('pillar',-20,y+1.7,30.4,.62,G[1],'');
  for(let i=0;i<9;i++)jar(k,-36.6+hash(i,8)*3.4,y,39+hash(8,i)*1.8,.55+hash(i,9)*.35,i*3+1,i==4);
  // a sledge with a coral that was on its way up
  for(const e of[-1,1])blk(k,3.8,.22,.24,-29.4,y+.14,37.6+e*.75,WOOD,0,0,0,.04,47);
  for(let i=0;i<5;i++)blk(k,.5,.12,1.9,-30.9+i*.75,y+.31,37.6,WOOD,0,0,0,.03,47);
  potted('pillar',-29.4,y+.37,37.6,.36,G[3],1.5,BLUE);rope([-27.5,y+.3,37.6],[-25.6,y+.06,38.6],.05);
  // rows of young plants on the floor, ready to be carried up
  for(let j=0;j<3;j++)for(let i=0;i<6;i++)potted(['tuft','stag','tree','vase','plate'][(i*2+j)%5],-31.4+i*.95,y,30.2+j*1.05-(i%2)*.2,.2+.12*hash(i,j),(i*2+j)%5?H[(i+j)%5][i%5]:G[i%5],.6+.25*hash(j,i),i%3?CLAY:BLUE);
  // tools on the wall
  for(let i=0;i<5;i++){const x=-31+i*.85;k.st([x,y+1.3,41.45],[x,y+3.2,41.45],.05,WOOD,6);if(i%2)blk(k,.42,.5,.07,x,y+1.2,41.42,'#c98a4a',0,0,0,.03,43);else for(const e of[-1,0,1])k.st([x+e*.13,y+1.35,41.45],[x+e*.16,y+.85,41.45],.03,'#c98a4a',4)}
  bowl(-31,y+4.6,31.4,y+7,.7,{kd:'fan',s:.6,pc:H[1][0]});bowl(-23,y+4.8,36.4,y+7.1,.75,{kd:'stag',s:.6,pc:H[0][2]});
  lampBowl(-27,y+5.1,34,y+7.55,EMBER,17,2.2)
}
function screw(){
  // a blade that winds round a shaft: both of its sides are drawn
  const q=new MODELS.Kit,L=17,N=small?80:170,r0=.24,r1=1.42,turns=6.5,p=[],n=[],u=[],ix=[];
  for(let i=0;i<=N;i++){const t=i/N,a=t*turns*TAU,y=(t-.5)*L*.97;for(const e of[0,1])for(const r of[r0,r1]){p.push(S(a)*r,y+(e?.045:-.045),C(a)*r);n.push(0,e?1:-1,0);u.push(r*3,t*40)}if(i){const v=i*4;ix.push(v-4,v,v-3,v-3,v,v+1, v-2,v-1,v+2,v+2,v-1,v+3)}}
  for(let i=0;i<=N;i++){const t=i/N,a=t*turns*TAU,y=(t-.5)*L*.97;for(const e of[-1,1]){p.push(S(a)*r1,y+e*.05,C(a)*r1);n.push(S(a),0,C(a));u.push(t*40,e)}if(i){const v=(N+1)*4+i*2;ix.push(v-2,v-1,v,v,v-1,v+1, v-2,v,v-1,v,v+1,v-1)}}
  put(q,geom(p,n,u,ix),'#d98a48',47);
  put(q,new T.CylinderGeometry(.26,.26,L,small?8:14),WOOD,47);
  for(const e of[-1,1])put(q,new T.CylinderGeometry(.42,.42,.5,small?8:14),GOLD,43,0,e*L/2,0);
  return q
}
function wheel(){
  const q=new MODELS.Kit,R=2.9;
  for(const e of[-.6,.6])q.add(new T.TorusGeometry(R,.13,6,small?20:44),WOOD,0,q.m(0,e,0,PI/2),47);
  for(let i=0;i<16;i++){const a=i/16*TAU;put(q,new T.BoxGeometry(.55,1.3,.09),i%2?WOOD:'#9a6d42',47,S(a)*R,0,C(a)*R,0,a);if(i%2==0)for(const e of[-.6,.6])q.st([0,e,0],[S(a)*R,e,C(a)*R],.07,WOOD,5)}
  put(q,new T.CylinderGeometry(.26,.26,2.4,small?8:14),GOLD,43);
  return q
}
function works(){ // x -37..-16, z 0..16, two floors high. Doors: both ends at z 8, -27 at front and back, and upstairs at -26
  const y=BASE,a=[-32.6,y+2.1,11.4],b=[-20.4,y+14,11.4],d=[b[0]-a[0],b[1]-a[1],0],l=Math.hypot(...d),t=-Math.atan2(d[0],d[1]),mid=a.map((v,i)=>(v+b[i])/2);
  B.turning.push({kit:screw(),at:mid,m:new T.Matrix4().makeRotationZ(t),rate:.55},{kit:wheel(),at:[-32.2,y+4.1,3.6],m:new T.Matrix4().makeRotationZ(PI/2),rate:-.35});
  bar(a,b,1.45);
  // the trough it turns in
  {const m=small?8:16,P=[],N=[],U=[],I=[];for(const e of[0,1])for(let i=0;i<=m;i++){const w=PI*(.98+i/m*1.04)-PI/2,r=e?1.72:1.54;for(const h of[-l/2,l/2]){P.push(-C(w)*r*1,h,S(w)*r);N.push(-C(w)*(e?1:-1),0,S(w)*(e?1:-1));U.push(i*.3,h)}if(i){const v=e*(m+1)*2+i*2;I.push(...(e?[v-2,v-1,v,v,v-1,v+1]:[v-2,v,v-1,v,v+1,v-1]))}}
    const g=geom(P,N,U,I);g.rotateY(-PI/2);put(k,g,'#b9744a',47,...mid,0,0,t)}
  for(const f of[.12,.63,.86]){const x=mix(a[0],b[0],f),h=mix(a[1],b[1],f)-1.6;for(const e of[-1,1])blk(k,.5,h-y,.5,x+.8,y+(h-y)/2,11.4+e*1.5,WOOD,0,0,0,.06,47);blk(k,.6,.5,3.7,x+.8,h,11.4,WOOD,0,0,0,.06,47);block(x+.8,9.9,.5,.5,y,h);block(x+.8,12.9,.5,.5,y,h)}
  // the basin it drinks from and the tank it fills
  blk(k,5.6,1.1,5.2,-33.6,y+.55,12.6,BLUE,0,0,0,.1,62);put(k,new T.PlaneGeometry(4.8,4.4),'#1f9c9c',46,-33.6,y+1.12,12.6,-PI/2,0,0,.12);block(-33.6,12.6,5.6,5.2,y,y+1.1);
  blk(k,3.2,1.6,5,-17.7,y+12.3,11.4,BLUE,0,0,0,.1,62);put(k,new T.PlaneGeometry(2.6,4.3),'#1f9c9c',46,-17.7,y+13.12,11.4,-PI/2,0,0,.12);block(-17.7,11.4,3.2,5,y+11.5,y+13);
  for(let i=0;i<3;i++)plant('drape',-19.4,y+13,9.8+i*1.6,.6+i*.15,G[i],'',-PI/2);
  // the wheel people walked in, and what it stands on
  for(const e of[-1.1,1.1]){blk(k,.4,4.3,.5,-32.2+e,y+2.1,2.2,WOOD,.33,0,0,.05,47);blk(k,.4,4.3,.5,-32.2+e,y+2.1,5,WOOD,-.33,0,0,.05,47)}
  note((X,Y,Z)=>Math.abs(X+32.2)<.8&&Math.hypot(Y-y-4.1,Z-3.6)<3,-33.2,-31.2,.4,6.8);
  // big wooden cogs on the wall, and buckets
  for(const[x,h,r]of[[-19.4,9.6,1.5],[-21.7,8.2,1]]){put(k,new T.CylinderGeometry(r,r,.35,small?14:28),'#9a6d42',47,x,y+h,.35,PI/2);const n=Math.round(r*9);for(let i=0;i<n;i++){const w=i/n*TAU;blk(k,.2,.3,.34,x+S(w)*(r+.1),y+h+C(w)*(r+.1),.35,WOOD,0,0,-w,.03,47)}ball(x,y+h,.6,.22,GOLD,43)}
  for(let i=0;i<5;i++)pot(-20.5+hash(i,3)*3,y,1.5+i*.9,.75+hash(i,5)*.4,'#8a5f3a');
  potted('pillar',-18.4,y,14.2,.55,G[0],1.6,BLUE);potted('tree',-35.4,y,1.7,.65,H[0][2],1.4);
  bowl(-28.5,y+10.2,5,y+15.6,.95,{n:4,kd:'plate',s:.4,pc:H[1][2],lit:EMBER,reach:19,power:2.6});
  lampBowl(-21,y+7,5.4,y+15.4,EMBER,17,2)
}
function young(){ // x -27.1..-13.9, z -4..20, y 19. Doors: front, and the left side at z 8
  const y=19,X=-20.5;
  for(const s of[-1,1])for(const z of[-.5,4,13.6]){
    if(s<0&&z==13.6)continue;
    const x=X+s*3.7;table(k,x,y,z,2,3.6,.95,WOOD);
    for(let i=0;i<8;i++){
      const a=x+(i%2-.5)*.95,b=z-1.35+(i>>1)*.9,q=hash(i,z+s);
      pot(a,y+.95,b,.42,q<.5?CLAY:BLUE,q<.5?47:62);
      plant(['tree','stag','plate','tuft','vase'][Math.floor(q*5)],a,y+1.17,b,.17+q*.08,H[Math.floor(hash(z,i)*5)][i%5],'');
      if(i%3==0)shard(k,a,y+1.75,b,.05,.2,0,0,'#d8ffb0')
    }
  }
  // the long bed in the middle, where they went when they no longer fell over
  blk(k,2.6,.8,12.4,X,y+.4,10.6,BLUE,0,0,0,.08,62);blk(k,2.9,.16,12.7,X,y+.82,10.6,YEL,0,0,0,.05,62);flat([[X-1.1,4.6,X+1.1,16.6]],y+.92,{c:'#5b4a35',kd:47});block(X,10.6,2.6,12.4,y,y+.9);
  for(let i=0;i<30;i++){const q=hash(i,51),x=X+(hash(i,52)-.5)*1.9,z=4.9+i*.39;plant(['stag','tree','tuft','vase','plate','fan'][i%6],x,y+.9,z,.28+q*.3,i%6==2?G[i%5]:H[Math.floor(q*5)][i%5],'');if(i%4==0)shard(k,x,y+1.9+q*.5,z,.05,.2,0,0,'#d8ffb0')}
  // the seedling everybody was proud of, under a crown of light
  turn(k,[[1.5,0],[1.5,.3],[1.2,.36],[1.1,1],[1.3,1.1],[1.3,1.25],[0,1.2]],X,y,-1.2,YEL,62,30);post(X,-1.2,1.4,y,y+1.2);plant('tuft',X,y+1.2,-1.2,.5,'#b8ff7a','');plant('tree',X,y+1.15,-1.2,.42,'#ff9fd0','');
  for(let i=0;i<9;i++){const a=i/9*TAU;shard(k,X+S(a)*1.5,y+3.9+.15*S(a*3),-1.2+C(a)*1.5,.09,.5,0,0,i%2?'#ffd0f0':'#d8ffb0')}
  k.add(new T.TorusGeometry(1.5,.05,6,small?20:40),GOLD,0,k.m(X,y+3.65,-1.2,PI/2),43);for(let i=0;i<3;i++){const a=i*TAU/3;rope([X+S(a)*1.5,y+3.65,-1.2+C(a)*1.5],[X,roof(X,y,-1.2),-1.2],.025,GOLD)}
  lamp(X,y+3.4,-1.2,5,14,'#e8ffc0',2.2);
  // watering jars, and a very small chair for whoever had to stay up with them
  for(let i=0;i<4;i++)jar(k,X-5.4+i*.1,y,11.8+i*1.05,.62,i*2+1);
  stool(k,X-3.4,y,13,TEAL);
  for(let i=0;i<5;i++)plant('beads',X+(i%2?-2.6:2.6),roof(X+(i%2?-2.6:2.6),y,1+i*3.7)-.1,1+i*3.7,.55,['#d8ffb0','#ffd0f0','#bfe6ff'][i%3],'',PI/2);
  lamp(X,y+4.6,11,0,13,'#d8ffd0',1.5)
}

/* ---------- left: the queen ---------- */
function home(){ // x -40..-14, z -35..-13. Doors: outer side z -24, hall side z -14.6, front -27
  // the green hills she came from, small enough to look down on. The king had them made because she missed them
  const y=BASE,cx=-26.4,cz=-26.2,W=17,D=12,nx=small?26:60,nz=small?18:42,p=[],col=[],u=[],ix=[];
  const hill=(a,b)=>{
    let h=.25*S(a*.9+b)*S(b*1.1)+.3;
    for(const[x,z,r,e]of[[-4.6,-3,3.1,3.9],[-1.2,-3.6,2.6,3],[2.8,-3.1,3.3,4.4],[6.2,-1.6,2.2,2.6],[-7,.6,1.9,2],[5.2,2.9,1.5,1.2]]){const d=Math.hypot(a-x,b-z)/r;h=Math.max(h,e*Math.pow(Math.max(0,1-d),1.25)*(1+.22*S(Math.atan2(a-x,b-z)*5+x)*d)+.15)}
    const river=Math.abs(b-1.3-1.2*S(a*.5));
    h=mix(-.12,h,ss(.25,1.1,river));
    return h*ss(0,1,Math.min(W/2-Math.abs(a),D/2-Math.abs(b))*1.4)
  };
  for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){
    const a=(i/nx-.5)*W,b=(j/nz-.5)*D,h=hill(a,b),s=Math.abs(hill(a+.2,b)-hill(a-.2,b))+Math.abs(hill(a,b+.2)-hill(a,b-.2));
    p.push(a,h,b);u.push(a,b);
    const c=new T.Color(h>2.55+.4*S(a*3+b*5)?'#ffffff':s>.62?'#a08c7c':h>1.2?'#6f9a4c':'#86c05a');
    col.push(c.r,c.g,c.b);
    if(i&&j){const v=j*(nx+1)+i;ix.push(v-nx-2,v-1,v-nx-1,v-nx-1,v-1,v)}
  }
  const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(ix);g.computeVertexNormals();
  const v0=k.cur.c.length;put(k,g,'#ffffff',47,cx,y+1,cz);for(let i=0;i<col.length;i++)k.cur.c[v0+i]=col[i];
  blk(k,W+.7,1.12,D+.7,cx,y+.46,cz,BLUE,0,0,0,.1,62);blk(k,W+1,.2,D+1,cx,y+.12,cz,YEL,0,0,0,.05,62);
  put(k,new T.PlaneGeometry(W-1.8,4.6),'#137a90',46,cx,y+1.055,cz+1.3,-PI/2,0,0,0);
  note((X,Y,Z)=>Math.abs(X-cx)<W/2+.3&&Math.abs(Z-cz)<D/2+.3&&Y<y+1.05+Math.max(0,hill(X-cx,Z-cz)),cx-9,cx+9,cz-7,cz+7);
  const on=(a,b)=>[cx+a,y+1+hill(a,b),cz+b];
  // woods, a village, and the house with the towers that was hers
  for(let i=0;i<(small?40:130);i++){const a=(hash(i,1)-.5)*(W-2),b=(hash(1,i)-.5)*(D-2),h=hill(a,b);if(h<.2||h>1.7)continue;const q=.2+hash(i,2)*.2;put(k,new T.ConeGeometry(q*.42,q*1.5,small?5:7),K.tone('#3f7a44',i,.25),47,cx+a,y+1+h+q*.7,cz+b)}
  const hut=(a,b,s,ry)=>{const[x,h,z]=on(a,b);k.at(x,h-.06,z,ry,()=>{box(k,.42*s,.32*s,.34*s,0,.16*s,0,LINEN,.01);put(k,new T.ConeGeometry(.36*s,.3*s,4),'#c8563a',47,0,.45*s,0,0,PI/4);box(k,.07*s,.1*s,.02,0,.17*s,.175*s,'#ffd98a',.002,46)})};
  for(let i=0;i<9;i++)hut(-1.6+hash(i,4)*3.6,2.7+hash(4,i)*1.9,.8+hash(i,6)*.5,i*2);
  {const[x,h,z]=on(1.1,-.9);k.at(x,h-.2,z,.3,()=>{box(k,1.2,.9,.9,0,.45,0,PALE,.02);for(const[a,b,e]of[[-.6,-.45,1.7],[.6,-.45,1.4],[.6,.45,1.5],[-.6,.45,1.2]]){put(k,new T.CylinderGeometry(.17,.19,e,small?7:12),PALE,47,a,e/2,b);put(k,new T.ConeGeometry(.25,.5,small?7:12),'#3a6ac8',47,a,e+.24,b);box(k,.08,.13,.4,a,e*.72,b,'#ffd98a',.002,46)}})}
  lamp(cx+1.1,y+3.4,cz+.6,0,7,'#ffe0a0',1.2);
  // where she sat and looked at it
  const sx=-31.5,sz=-16.6;k.at(sx,y,sz,PI,()=>{box(k,3.2,.5,1.2,0,.3,0,WOOD,.08);box(k,3,.26,1.1,0,.66,0,WINE,.1);box(k,3.2,1,.24,0,.95,-.56,WOOD,.1)});block(sx,sz,3.2,1.2,y,y+.8);cushion(sx-1,y+.75,sz,'#f0b04a',.8);cushion(sx+1,y+.75,sz,TEAL,.8);
  bowl(-37,y+4.6,-31.5,y+6.2,.75,{kd:'plate',s:.35,pc:H[4][1]});potted('pillar',-37.8,y,-17,.5,G[0],1.5,BLUE);potted('tree',-16.4,y,-33,.7,H[4][0],1.5,BLUE);potted('tree',-16.2,y,-20,.55,H[1][1],1.2);
  lampBowl(-31.5,y+6,-22,y+7.6,'#ffe2b0',17,1.9);lampBowl(-20,y+6,-25,y+7.7,'#ffe2b0',17,1.9)
}
function bedroom(){ // x -35..-13, z -31..-13, y 10. Doors: outer side z -22, hall side z -14.6, front -26
  const y=10;
  carpet(k,-24,y,-24.5,8,8,'#a8325a');carpet(k,-24,y+.06,-24.5,5.4,5.4,NAVY);
  M.bed(k,-24,y,-28.4,0,3.4,4.4,'#b03a6a');
  for(const s of[-1,1]){table(k,-24+s*3,y,-30,1.3,1.1,.8,PALE);potted('stag',-24+s*3,y+.8,-30,.38,H[s>0?1:4][2],.55,BLUE)}
  // a mirror, and everything that stood in front of it
  table(k,-16.2,y,-30.1,3.6,1.2,.95,PALE);disc(k,-16.2,y+3,-30.98,0,1.15,'#9fe0e8');stool(k,-16.2,y,-28.4,WINE);
  for(let i=0;i<7;i++){const x=-17.6+i*.46;turn(k,[[0,0],[.09,0],[.13,.14],[.05,.26],[.08,.34],[0,.34]],x,y+.95,-30.2+hash(i,3)*.35,[AQUA,'#ff9fd0',GOLD,'#c9a7ff'][i%4],i%4==2?43:46,10)}
  // a harp taller than she was
  k.at(-32,y,-28.4,.7,()=>{const P=[[0,.2,0],[-.9,1.2,0],[-1.1,2.4,0],[-.5,3.5,0]];k.pipe(P,.12,WOOD);k.pipe([[0,.2,0],[1.1,.35,0],[1.5,.5,0]],.16,GOLD);const neck=new T.CatmullRomCurve3(P.map(p=>new T.Vector3(...p)));for(let i=0;i<11;i++){const t=i/10,a=[mix(.1,1.45,t),.36+.14*t,0],b=neck.getPoint(.36+.62*t).toArray();k.st(a,b,.012,'#ffe6b0',3)}ball(-.5,3.5,0,.2,GOLD,43)});post(-32,-28.4,.8,y,y+3);
  chest(k,-33,y,-16,.4);
  // a game of twenty squares, stopped in the middle. Archaeologists found one like it in Ur, with the rules
  table(k,-29.6,y,-18.4,1.7,2.6,.7,WOOD);
  k.at(-29.6,y+.7,-18.4,0,()=>{box(k,.98,.12,2.3,0,.06,0,'#7a4a2a',.03);for(let i=0;i<8;i++)for(let j=0;j<3;j++){if(j!=1&&(i==4||i==5))continue;const r=j!=1&&(i==0||i==6)||j==1&&i==3;box(k,.26,.03,.24,(j-1)*.29,.13,-.98+i*.28,r?'#ffcf70':(i+j)%2?'#2f6fd0':LINEN,.008);if(r)for(let e=0;e<4;e++)box(k,.05,.012,.19,(j-1)*.29,.15,-.98+i*.28,'#c8403a',.004,47,e*PI/4)}for(let i=0;i<9;i++)turn(k,[[.085,0],[.085,.05],[0,.05]],((i*2)%3-1)*.29,.147,-.98+((i*5)%8)*.28,i%2?'#1c2440':'#fff6e0',47,10)});
  for(const e of[-1,1])cushion(-29.6+e*1.6,y+.02,-18.4,e>0?'#d86a9a':TEAL,1.25);
  // slippers, exactly where she stepped out of them
  for(const e of[-1,1])k.at(-22.6+e*.2,y+.13,-25.4+e*.12,.3+e*.2,()=>{k.add(new T.SphereGeometry(.2,10,7).scale(.6,.4,1.25),'#e8b04a',0,null,47);put(k,new T.ConeGeometry(.05,.2,6),GOLD,43,0,.09,.27,1.1)});
  for(let i=0;i<4;i++)plant('drape',-34.9,y+5.2,-28+i*1.4,.6+hash(i,3)*.3,G[i],'',PI/2);
  bowl(-30,y+5.2,-19,y+6.8,.8,{kd:'plate',s:.42,pc:H[1][0]});bowl(-17,y+5,-19.5,y+6.8,.8,{kd:'fan',s:.55,pc:H[4][0]});
  lampBowl(-24,y+5.5,-22,y+7.45,'#ffd0b8',17,2);lamp(-24,y+2.3,-29,0,8,'#ffc0d0',1.2);
  potted('pillar',-14.6,y,-24,.42,G[2],1.3,BLUE)
}
function cloud(){ // x -17..17, z -16..8, y 28, round the shaft. Doors: both sides z -4, front 0
  const y=28,q=B.SHAFT,r=q.r+.1;
  for(const s of[-1,1]){
    M.box(k,.28,1,r*2+.5,s*(r+.15),y+.5,q.z,BLUE,.05,62);block(s*(r+.15),q.z,.3,r*2+.5,y,y+1);
    M.box(k,r*2+.5,1,.28,0,y+.5,q.z+s*(r+.15),BLUE,.05,62);block(0,q.z+s*(r+.15),r*2+.5,.3,y,y+1)
  }
  for(let i=0;i<8;i++){const s=i%2?1:-1,j=i>>1;i<4?plant('drape',s*(r-.1),y+.95,q.z-2+j*3.6,.55,G[i%5],'',-s*PI/2):plant('drape',-1.8+(j-2)*3.6,y+.95,q.z+s*(r-.1),.55,G[i%5],'',s>0?PI:0)}
  // a sky full of small gardens
  let n=0;
  for(let i=0;i<70&&n<(small?16:30);i++){
    const x=(hash(i,21)-.5)*30,z=-15+hash(21,i)*22;
    if(Math.abs(x)<r+1.6&&Math.abs(z-q.z)<r+1.4||Math.abs(z+6.6)<1.9&&Math.abs(x)>6||Math.abs(x)<1.7&&z>-1||Math.abs(x)<2.6&&z<-9.5)continue;
    n++;
    bowl(x,y+3+hash(i,22)*2.5,z,y+6.6,.42+hash(i,23)*.4,{n:2,c:hash(i,24)<.4?BLUE:0,kd:['tuft','stag','fan','plate','vase'][n%5],s:.34,pc:n%5?H[n%5][i%5]:G[i%5],lit:n%7==0?'#ffd0e8':0,reach:11,power:1.5})
  }
  // a swing for two, looking down the shaft
  for(const s of[-1,1]){rope([s*1.1,y+.95,-12.6],[s*1.1,y+6.6,-12.6],.05);rope([s*1.1,y+.95,-11.9],[s*1.1,y+2.6,-12.6],.035)}
  box(k,2.6,.14,1,0,y+.9,-12.3,WOOD);box(k,2.4,.18,.9,0,y+1.03,-12.3,WINE,.08);cushion(-.7,y+1.1,-12.3,'#f0b04a',.7);block(0,-12.3,2.6,1,y+.8,y+1.15);
  // beds along the walls
  for(const[x0,x1,z0,z1]of[[-13,-3,-15.9,-14.2],[3,13,-15.9,-14.2],[-13,-2.6,6.3,7.9],[2.6,13,6.3,7.9],[-16.9,-15.2,-4.4,2.4],[15.2,16.9,-4.4,2.4]]){
    const X=(x0+x1)/2,Z=(z0+z1)/2;blk(k,x1-x0,.7,z1-z0,X,y+.35,Z,BLUE,0,0,0,.07,62);flat([[x0+.15,z0+.15,x1-.15,z1-.15]],y+.72,{c:'#5b4a35',kd:47});block(X,Z,x1-x0,z1-z0,y,y+.7);
    const n=small?6:12,L=Math.max(x1-x0,z1-z0)-1;for(let i=0;i<n;i++){const t=((i+.5)/n-.5)*L,q=hash(i,X+Z),l=x1-x0>z1-z0;plant(['stag','tuft','tree','vase','brain','plate','fan'][i%7],l?X+t:X+(q-.5)*.6,y+.7,l?Z+(q-.5)*.6:Z+t,.35+q*.3,i%7==1?G[i%5]:H[(i+Math.round(X)+40)%5][i%5],'')}
  }
  for(const s of[-1,1])potted('pillar',s*15.4,y,6.4,.42,G[1],1.4,BLUE),potted('tree',s*15.2,y,-14.4,.62,H[4][s>0?0:3],1.4,BLUE);
  lamp(0,y+4,-12,0,12,'#ffe0d0',1.5)
}

/* ---------- behind the falling sand ---------- */
function grotto(){ // x -8..8, z -39..-24
  const y=BASE;
  // the king's other garden: a tree of gold, with stones for fruit, that never needed water
  turn(k,[[2.6,0],[2.6,.3],[2.1,.4],[1.9,.9],[2,1.05],[0,1.05]],0,y,-31.5,'#6f6890',47,30);post(0,-31.5,2.2,y,y+1);
  const tips=[],grow=(p,d,l,r,n,s)=>{const q=p.map((v,i)=>v+d[i]*l);put(k,new T.CylinderGeometry(r*.68,r,l*1.04,small?6:10),GOLD,43,...p.map((v,i)=>(v+q[i])/2),...(e=>[e.x,e.y,e.z])(new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(...d)))));if(!n){tips.push(q);return}for(let i=0;i<3;i++){const a=s*2+i*TAU/3,v=[d[0]*.6+S(a)*.75,d[1]*.55+.32,d[2]*.6+C(a)*.75],m=Math.hypot(...v);grow(q,v.map(e=>e/m),l*.68,r*.62,n-1,s*3+i+1)}};
  grow([0,y+1,-31.5],[.05,.998,.03],1.75,.2,2,1);bar([0,y+1,-31.5],[0,y+3.4,-31.5],.35);
  tips.forEach((q,i)=>{for(let j=0;j<(small?3:7);j++)k.add(HANGKIT.leaf(.46,.2,.6,2),GOLD,0,k.m(q[0],q[1],q[2],.9+.4*S(j),j*TAU/7),43);const c=['#ff4f6a','#5fe0ff','#c98aff','#7dffb0'][i%4];put(k,new T.IcosahedronGeometry(.14,0),c,46,q[0],q[1]-.24,q[2],0,i,0,.2)});
  // crystals and glowing coral along the walls
  for(let i=0;i<(small?20:46);i++){const a=(i/46*1.86+.57)*PI,w=hash(i,1),x=S(a+PI)*(7.2-w),z=-31.5+C(a+PI)*(6.9-w);if(Math.abs(x)<2.3)continue;const h=.7+hash(i,2)*2.3;shard(k,x,y+h*.35,z,.16+hash(i,3)*.22,h,(hash(i,4)-.5)*.5,(hash(i,5)-.5)*.5,['#7fe6ff','#c9a7ff','#ff9fe0'][i%3]);if(i%5==0)post(x,z,.5,y,y+h)}
  for(let i=0;i<14;i++){const s=i%2?1:-1,x=s*(4.6+hash(i,8)*2.2),z=-37.4+hash(8,i)*11.8;plant(['stag','vase','brain','tuft'][i%4],x,y,z,.5+hash(i,9)*.5,['#8fd8ff','#d8a0ff','#ff9fe0','#9fffd8'][(i>>1)%4],'')}
  for(let i=0;i<7;i++){const x=i==3?-2.9:-4.8+i*1.6;plant('beads',x,roof(x,y,-31)-.1,-36.4+(i%3)*3.6,.75+hash(i,3)*.35,['#9fe8ff','#e0b8ff','#ffb8e8'][i%3],'',i)}
  for(let i=0;i<4;i++)chest(k,[-5.8,5.8,-5.4,5.9][i],y,[-28,-29,-35.4,-34.6][i],[1.2,-1.2,1,-1.3][i]);
  lamp(0,y+4.6,-31.5,5,14,'#c8b8ff',2.4);lamp(0,y+1.6,-36.5,0,8,'#7fe6ff',1.6)
}

/* ---------- right: kitchens, seeds and the bath ---------- */
function beer(){ // x 16..38, z 26.4..41.6. Doors: front 23.75, hall side z 34, back 27
  const y=BASE;
  // the oven, a beehive of clay with a fire in it
  const ox=34.6,oz=29.8;
  turn(k,[[2.4,0],[2.4,.5],[2.25,1.4],[1.7,2.4],[.8,3],[.5,3.15],[.45,3.7],[0,3.7]],ox,y,oz,'#c9774a',47,28);post(ox,oz,2.3,y,y+2.6);
  k.at(ox,y,oz,-.8,()=>{put(k,new T.CylinderGeometry(.75,.75,.3,small?12:24),'#3a1c10',47,0,1.35,2.12,PI/2-.14);k.add(new T.TorusGeometry(.78,.15,7,small?14:26),PALE,0,k.m(0,1.35,2.24,-.14),47);for(let i=0;i<5;i++)shard(k,-.4+i*.2,1.15,2.2,.1,.4+.2*(i%2),0,0,'#ff8a3a')});
  lamp(ox-1.9,y+1.7,oz+1.9,4.4,11,'#ff9a4a',2.4);
  // beer was drunk from the big jar, with straws as long as an arm, and with company
  const jx=27,jz=34.4;
  turn(k,[[0,0],[.5,0],[1.05,.9],[1.1,1.4],[.8,2],[.6,2.15],[.72,2.35],[.55,2.35],[.45,2.1],[0,2]],jx,y+.3,jz,'#d08a52',47,26);k.add(new T.TorusGeometry(1.5,.16,8,small?18:34),WOOD,0,k.m(jx,y+.3,jz,PI/2),47);post(jx,jz,1.1,y,y+2.5);
  for(let i=0;i<5;i++){const a=i/5*TAU+.3,x=jx+S(a)*2.35,z=jz+C(a)*2.35;stool(k,x,y,z,[WINE,TEAL,'#e0a03a'][i%3]);k.st([jx+S(a)*.2,y+2.1,jz+C(a)*.2],[jx+S(a)*1.45,y+3.05,jz+C(a)*1.45],.035,'#e8d080',5)}
  // jars in a row in their stand
  blk(k,1.2,.8,7,36.9,y+.4,36.8,'#b9744a',0,0,0,.08,61);block(36.9,36.8,1.2,7,y,y+2);
  for(let i=0;i<6;i++)jar(k,36.9,y+.7,34+i*1.12,.82,i*3+1);
  // bread: flat ones, round ones, and one that somebody tried to make look like the king
  table(k,30,y,28,5,1.5,.95,WOOD);
  for(let i=0;i<12;i++)k.add(new T.SphereGeometry(.24+.08*hash(i,2),small?8:14,small?5:8).scale(1,.4,1),K.tone('#d99a50',i,.2),0,k.m(28+(i%6)*.68,y+1.04+.02*(i%3),27.65+(i>5?.65:0)),47);
  k.at(32.1,y+.95,28,0,()=>{k.add(new T.SphereGeometry(.34,14,10).scale(1,.42,1.25),'#d99a50',0,k.m(0,.1,0),47);for(const e of[-1,1])ball(e*.12,.24,-.05,.035,'#5a3018');k.pipe([[-.12,.23,.12],[0,.25,.18],[.12,.23,.12]],.018,'#5a3018');for(let i=0;i<5;i++)put(k,new T.ConeGeometry(.055,.17,5),'#e8b060',47,-.2+i*.1,.2,-.36,-.9)});
  for(let i=0;i<7;i++){const x=18+(i%4)*1.15,z=28+(i>3?1.1:0);k.add(new T.SphereGeometry(.55,small?8:14,small?6:10).scale(1,1.15,.85),K.tone('#d8c08a',i,.15),0,k.m(x,y+.5,z,0,i),47);post(x,z,.5,y,y+1)}
  for(let i=0;i<9;i++){const x=19.5+i*.5;rope([x,y+6.4,40.6],[x,y+5.2-hash(i,1)*.6,40.6],.02);for(let j=0;j<5;j++)ball(x+(j%2-.5)*.14,y+5.15-hash(i,1)*.6-j*.14,40.6,.1,i%2?'#e8d9b0':'#b0344a')}
  rope([19,y+6.4,40.6],[24,y+6.4,40.6],.04);
  bowl(21,y+4.7,33,y+7.5,.75,{kd:'tuft',s:.6});lampBowl(25.5,y+5.2,31,y+7.55,EMBER,16,2);potted('pillar',18,y,39.6,.5,G[3],1.5,BLUE)
}
function seeds(){ // x 16..37, z 0..16, two floors high. Doors: both ends z 8, 27 at front and back, upstairs at 26
  const y=BASE;
  // the library of seeds: a jar for every plant there ever was
  const wall=(x0,x1,z,s,y0,rows)=>{
    const n=Math.floor((x1-x0)/.92),w=(x1-x0)/n;
    for(let j=0;j<=rows;j++)blk(k,x1-x0,.12,.8,(x0+x1)/2,y0+j*.98,z+s*.42,WOOD,0,0,0,.03,47);
    for(let i=0;i<=n;i++)blk(k,.1,rows*.98,.76,x0+i*w,y0+rows*.49,z+s*.4,WOOD,0,0,0,.02,47);
    for(let j=0;j<rows;j++)for(let i=0;i<n;i++){const q=hash(i+x0,j+z);if(q<.08)continue;const c=q<.4?CLAY:q<.55?'#e8c890':q<.7?'#3f7fd0':q<.8?'#5fae8a':'#c8623f',r=.24+.08*q;turn(k,[[0,0],[r*.7,0],[r,.24],[r*.8,.46],[r*.55,.52],[r*.62,.6],[0,.62]],x0+(i+.5)*w,y0+.07+j*.98,z+s*.46,c,q>.55&&q<.8?62:47,small?6:9);if(q>.88)shard(k,x0+(i+.5)*w,y0+.8+j*.98,z+s*.46,.05,.2,0,0,'#d8ffb0')}
    block((x0+x1)/2,z+s*.42,x1-x0,.85,y0-.3,y0+rows*.98+.1)
  };
  for(const[a,b]of[[16.8,24.2],[29.8,36.2]]){wall(a,b,0,1,y+.4,7);wall(a,b,16,-1,y+.4,7)}
  // ladders
  for(const[x,z,s]of[[22,1.9,1],[32,14.1,-1]]){for(const e of[-.35,.35])k.st([x+e,y,z],[x+e,y+7,z-s*.95],.06,WOOD,6);for(let i=1;i<10;i++)k.st([x-.35,y+i*.7,z-s*.095*i],[x+.35,y+i*.7,z-s*.095*i],.045,WOOD,5)}
  // a round table where they were sorted
  const X=26.5,Z=8;turn(k,[[1.2,0],[.9,.2],[.5,.5],[.5,.8],[1.9,.92],[2.1,1],[2.1,1.12],[0,1.12]],X,y,Z,PALE,47,30);post(X,Z,2,y,y+1.1);
  for(let i=0;i<9;i++){const a=i/9*TAU,q=1.45;plate(k,X+S(a)*q,y+1.12,Z+C(a)*q);for(let j=0;j<6;j++)ball(X+S(a)*q+.09*S(j*2.4),y+1.19,Z+C(a)*q+.09*C(j*2.4),.045,['#5a3018','#e8d080','#c8563a','#3a6a3a'][i%4])}
  // the biggest seed of all, in the middle. It has been thinking about it for 2,500 years
  k.add(new T.SphereGeometry(.62,small?14:28,small?10:18).scale(1,1.25,.9),'#8a5232',0,k.m(X,y+1.85,Z),47);k.pipe([[X,y+2.55,Z],[X+.05,y+2.85,Z],[X+.16,y+3.05,Z]],.05,LEAF);for(const e of[-1,1])k.add(HANGKIT.leaf(.42,.24,.7,3),LEAF,.15,k.m(X+.14,y+3,Z,.8,e*1.5),47);
  lamp(X,y+4.2,Z,0,12,'#ffe6b8',1.7);
  // seed pods that hang like lanterns
  for(let i=0;i<9;i++){const a=i*2.4,q=2+i*.55,x=X+S(a)*q*1.05,z=Z+C(a)*q*.62,h=y+8.2+hash(i,3)*3.4;rope([x,h+.5,z],[x,roof(x,y,z),z],.025);k.add(new T.SphereGeometry(.4,small?8:12,small?6:10).scale(1,1.45,1),['#ffb84a','#ff8a5a','#ffd98a'][i%3],.35,k.m(x,h,z),46);if(i%4==0)lamp(x,h,z,3.6,15,EMBER,2)}
  potted('pillar',35.2,y,5.2,.5,G[1],1.4,BLUE);potted('pillar',35.2,y,10.9,.5,G[2],1.4,BLUE)
}
function bath(){ // x 14..40, z -35..-13. Doors: outer side z -24, hall side z -14.6, front 27
  const y=BASE,cx=27,cz=-27,W=15,D=10;
  for(const s of[-1,1]){blk(k,W+1.4,1.3,.9,cx,y+.62,cz+s*(D/2+.2),SKYB,0,0,0,.08,62);blk(k,.9,1.3,D,cx+s*(W/2+.2),y+.62,cz,SKYB,0,0,0,.08,62);
    blk(k,W+1.8,.18,1.2,cx,y+1.36,cz+s*(D/2+.2),YEL,0,0,0,.05,62);blk(k,1.2,.18,D-.7,cx+s*(W/2+.2),y+1.36,cz,YEL,0,0,0,.05,62)}
  put(k,new T.PlaneGeometry(W,D),'#137482',46,cx,y+1.05,cz,-PI/2,0,0,0);block(cx,cz,W+1.6,D+1.6,y,y+1.05);
  for(let i=0;i<3;i++){const h=.36*(3-i);blk(k,5,h,.62,cx,y+h/2,cz+D/2+.95+i*.6,PALE,0,0,0,.05,61);block(cx,cz+D/2+.95+i*.6,5,.62,y,y+h)}
  // the smallest rule of a royal bath: the duck goes first
  duck(24.4,y+.98,-26.2,.9,1.5);duck(31.2,y+1.02,-29,-.6,.55,'#5fb8e8');duck(30.2,y+1.02,-27.7,-.4,.4,'#e87a5a');duck(29.4,y+1.02,-26.6,-.3,.3,'#8ad06a');
  // golden lions let the water in
  for(const s of[-1,0,1]){const x=cx+s*5;ISHTAR.beast(k,'lion',x,y+2.6,-34.97,0,s>0?-1:1,.95);turn(k,[[0,-.3],[.24,-.2],[.34,.05],[.27,.05],[0,-.05]],x,y+2,-34.6,GOLD,43,14)}
  for(const a of[-1,1])for(const b of[-1,1])pillar(k,cx+a*(W/2+1.9),y,cz+b*(D/2+1.4)+(b<0?.5:0),.42,6.1-(b<0?1.6:0));
  // towels, oil, and a bench
  bench(k,17.2,y,-29,4,PI/2);block(17.2,-29,.6,4,y,y+.55);for(let i=0;i<8;i++)box(k,.55,.17,.75,17.2,y+.66+(i%4)*.18,-30+(i>>2)*1.2,[LINEN,'#e8a0b0','#a8d8d0'][i%3],.06);
  for(let i=0;i<6;i++)jar(k,38.4,y,-33.6+i*.85,.5+hash(i,3)*.3,i*3+1);
  for(let i=0;i<5;i++)plant('drape',20+i*3.4,y+5.6,-34.7,.45+hash(i,2)*.2,G[i],'',0);
  potted('pillar',16,y,-33.4,.55,G[0],1.5,YEL);potted('pillar',38.4,y,-16,.5,G[2],1.5,YEL);
  lamp(cx,y+2.4,cz,0,13,'#8ff0ff',2);lampBowl(20.5,y+6,-19,y+7.4,'#fff0d0',15,1.6);lampBowl(33.5,y+6,-19,y+7.4,'#fff0d0',15,1.6)
}

/* ---------- right: supper, perfume, the stars and the king ---------- */
function feast(){ // on the LEFT, one floor up: x -35..-16, z 21.6..32.4, y 10. Doors: front -22.8, hall side z 27, back -26
  const y=10,z=26.6;
  carpet(k,-27.4,y,z,12.4,5.2,'#8a2f4a');
  blk(k,9.4,.2,1.9,-27.6,y+.62,z,PALE,0,0,0,.06,47);blk(k,9,.5,1.4,-27.6,y+.28,z,BLUE,0,0,0,.05,62);block(-27.6,z,9.4,1.9,y,y+.72);
  for(let i=0;i<10;i++){const s=i%2?1:-1,x=-31.6+(i>>1)*2;cushion(x,y+.05,z+s*1.75,['#e0a03a',TEAL,WINE,'#d86a9a','#4a78c8'][i%5],1.1,i);plate(k,x,y+.72,z+s*.62);cup(k,x+.45,y+.72,z+s*.6)}
  // the head of the table, for somebody who did not like to look up at people
  for(let i=0;i<6;i++)cushion(-33.3,y+.05+i*.3,z,['#e0a03a',WINE,TEAL][i%3],1.25-.05*i,i);post(-33.3,z,.6,y,y+1.9);
  for(let i=0;i<4;i++){const x=-30.9+i*2.1;turn(k,[[.3,0],[.1,.12],[.1,.22],[.5,.36],[.62,.5],[.55,.5],[0,.34]],x,y+.72,z,GOLD,43,18);for(let j=0;j<11;j++){const a=j*2.4,q=.09*Math.sqrt(j)*1.2;ball(x+S(a)*q,y+1.2+.09*(3-Math.sqrt(j)),z+C(a)*q,.11,[['#b02a40','#d8483a'],['#6a3a8a','#8a4aa8'],['#e8a030','#f0c040'],['#8a5a30','#a06a3a']][i][j%2])}}
  for(let i=0;i<8;i++){const x=-34+i*2.35;for(const e of[-1,1])if(Math.abs(x+(e>0?22.8:26))>2.3)plant('drape',x,y+4.5,z+.4+e*5.3,.62+hash(i,e+3)*.3,G[(i+e+5)%5],'',e>0?PI:0)}
  for(let i=0;i<9;i++)plant('beads',-33+i*2,roof(-26,y,z+(i%3-1)*1.4)-.1,z+(i%3-1)*1.4,.46,['#ffe0a0','#ffb8d0','#ffd0a0'][i%3],'',PI/2);
  jar(k,-17.4,y,22.8,.9,4);jar(k,-18.5,y,22.6,.7,7);potted('tree',-34,y,22.8,.6,H[2][0],1.2,BLUE);potted('tree',-17.6,y,31.3,.55,H[2][3],1.2,BLUE);
  lamp(-30.6,y+3.4,z,4.2,12,'#ffd09a',1.8);lamp(-24,y+3.4,z,4.2,12,'#ffd09a',1.8)
}
function scent(){ // x 16..35, z 21.6..32.4, y 10. Doors: front 22.8, hall side z 27, back 26
  const y=10,PAL=['#ff9fd0','#ffd98a','#8ff0ff','#c9a7ff','#9fffc0','#ff8a7a'];
  // the shelves of bottles. The first perfume maker anybody wrote down was a woman in Babylon
  for(let j=0;j<4;j++){
    blk(k,.8,.1,8.6,34.55,y+.9+j*1.05,27,'#d8b080',0,0,0,.02,47);
    for(let i=0;i<11;i++){const q=hash(i,j+11),r=.13+.1*q,h=.3+.4*hash(j,i+2);turn(k,[[0,0],[r,0],[r*1.15,h*.4],[r*.5,h*.8],[r*.35,h],[r*.55,h+.05],[0,h+.05]],34.5,y+.95+j*1.05,23.2+i*.77,PAL[Math.floor(q*6)],46,small?7:12);ball(34.5,y+1.04+j*1.05+h,23.2+i*.77,.06,GOLD,43)}
  }
  block(34.55,27,.9,8.6,y,y+4.5);
  // the still: a copper pot, a long neck, and one drop at a time
  const X=27.6,Z=27;table(k,X,y,Z,5,2,.95,PALE);
  turn(k,[[0,0],[.42,0],[.6,.4],[.5,.85],[.2,1.15],[.14,1.5],[0,1.5]],X-1.5,y+1.15,Z,'#d9773f',43,22);turn(k,[[.3,0],[.4,.2],[.3,.2],[0,.1]],X-1.5,y+.95,Z,DARK,47,12);
  k.pipe([[X-1.5,y+2.6,Z],[X-1.3,y+2.95,Z],[X-.7,y+2.9,Z],[X+.2,y+2.2,Z],[X+.5,y+1.95,Z]],.07,'#d9773f');turn(k,[[0,0],[.2,0],[.3,.24],[.1,.5],[.13,.62],[0,.62]],X+.55,y+.95,Z,'#ff9fd0',46,16);ball(X+.55,y+1.78,Z,.045,'#ff9fd0',46,.4);
  for(let i=0;i<3;i++){turn(k,[[0,0],[.3,0],[.42,.2],[.36,.2],[0,.08]],X+1.4+(i%2)*.7,y+.95,Z-.5+i*.5,GOLD,43,14);for(let j=0;j<9;j++)k.add(HANGKIT.leaf(.13,.1,.5,1),PAL[(i*2+j%2)%6],.1,k.m(X+1.4+(i%2)*.7+S(j*2.4)*.16,y+1.09,Z-.5+i*.5+C(j*2.4)*.16,1.2,j*2.4),47)}
  carpet(k,24.4,y,27,9.6,5.4,'#b8508a');
  // petals drying on strings
  for(let j=0;j<4;j++){const z=23.2+j*2.5;k.pipe([[15.95,y+5.75,z],[17,y+5.4,z],[21.5,y+4.7,z],[26,y+5.4,z]],.02,'#c8b080');rope([26,y+5.38,z],[26.3,roof(26,y,z),z],.02,'#c8b080');if(!small)for(let i=0;i<13;i++){const t=i/12*2-1,x=21.5+t*4.3,h=y+4.7+.7*t*t;for(let e=0;e<4;e++)k.add(HANGKIT.leaf(.3,.2,.4,1),PAL[(i+j)%6],.12,k.m(x,h,z,2.3,e*1.57+i),47)}}
  stool(k,X,y,Z+1.7,'#c8508a');for(let i=0;i<4;i++)jar(k,18,y,30.2+i*.1-i*.9+1,.6+.1*(i%2),i*3+2);
  potted('stag',33,y,31.4,.7,H[1][2],1,BLUE);potted('tree',17.6,y,22.8,.55,H[1][0],1.2,BLUE);
  lampBowl(27.6,y+5.6,24.4,y+7.3,'#ffe0e8',15,1.8);lampBowl(20.6,y+5.7,28.4,y+7.3,'#ffe0e8',14,1.6)
}
function stars(){ // x 13..35, z -31..-13, y 10. Doors: outer side z -22, hall side z -14.6, front 26
  const y=10,X=24,Z=-23;
  // the wheel of the year in gold on the floor
  for(const[r,w]of[[6.4,.12],[5.1,.07],[2.2,.1]])k.add(new T.TorusGeometry(r,w,5,small?30:70).scale(1,1,.4),GOLD,0,k.m(X,y+.03,Z,PI/2),43);
  for(let i=0;i<12;i++){const a=i/12*TAU;k.st([X+S(a)*2.2,y+.03,Z+C(a)*2.2],[X+S(a)*6.4,y+.03,Z+C(a)*6.4],.035,GOLD,4);for(let j=0;j<3+i%4;j++){const b=a+.12+hash(i,j)*.28,q=5.4+hash(j,i)*.8;put(k,new T.OctahedronGeometry(.1),'#fff0c0',46,X+S(b)*q,y+.07,Z+C(b)*q,0,0,0,.3)}}
  // the whole sky on strings, so that you could walk about in it. Here you can swim
  const n=small?46:120;
  for(let i=0;i<n;i++){
    const a=i*2.39996,q=Math.sqrt((i+.5)/n),x=X+S(a)*q*9.6,z=Z+C(a)*q*7.6,top=y+4.4+3.1*Math.sqrt(Math.max(0,1-Math.pow((z+22)/9,2))),h=y+(x>32&&Math.abs(z+22)<2||z>-15&&(Math.abs(x-26)<2)||x<14.5&&z>-17?5+hash(i,41)*(top-y-5.4):2+hash(i,41)*(top-y-2.4)),r=.07+.11*Math.pow(hash(i,42),3);
    if(!small)k.st([x,h,z],[x,roof(x,y,z),z],.008,'#8a90b8',3);
    k.add(new T.OctahedronGeometry(r,0).scale(1,1.5,1),['#fff4d0','#d0e6ff','#ffe0b0','#ffd0d8'][i%4],.5,k.m(x,h,z,0,i),46)
  }
  // seven that wander, and the moon
  [['#ffe9b8',.85,0,4.2,0],['#e86a4a',.3,3.2,3.6,1.2],['#f0c878',.44,-3.6,4.6,1.7],['#ffd0e0',.34,2,2.9,-3],['#a8c0ff',.26,-2.4,3,-3.4],['#d8b070',.4,5.2,4.4,-2.2]].forEach(([c,r,a,h,b],i)=>{k.add(new T.SphereGeometry(r,small?12:24,small?8:16),c,i?.12:.5,k.m(X+a,y+h,Z+b),i?47:46);rope([X+a,y+h+r,Z+b],[X+a,roof(X+a,y,Z+b),Z+b],.02,GOLD);if(i==2)k.add(new T.TorusGeometry(r*1.6,.05,5,small?16:34),GOLD,0,k.m(X+a,y+h,Z+b,1.2,.3),43)});
  lamp(X,y+4.2,Z,6,16,'#ffeccc',2.3);
  // somewhere to lie down and look up
  for(let i=0;i<9;i++)cushion(X+S(i*2.4)*.32*Math.sqrt(i)*1.3,y+.04,Z+C(i*2.4)*.32*Math.sqrt(i)*1.3,[NAVY,'#5a4a9a','#e0b04a',TEAL][i%4],1.05,i);
  table(k,15,y,-28.6,1.6,3.6,.95,WOOD);for(let i=0;i<7;i++)tablet(15+(hash(i,1)-.5)*.6,y+1.01+(i%3)*.105,-29.8+(i%4)*.75,hash(i,2)-.5);
  K.telescope(k,31.6,y,-28,2.5);post(31.6,-28,.7,y,y+2);
  lamp(33,y+3,-17,0,10,'#a8c0ff',1.5)
}
function king(){ // x 13.9..27.1, z -4..20, y 19. Doors: front, and the right side at z 8
  const y=19,X=20.5,Z=1.6;
  carpet(k,X,y,Z+1,7.4,9,'#7a2440');
  table(k,X,y,Z,4.6,1.9,1,WOOD);
  M.chair(k,X,y,Z-2.1,0,1.45,WINE);
  // in: some of it goes back a dynasty. out: one
  let n=0;
  for(const[x,z,m,s]of[[X-1.75,Z,13,1],[X-3.5,Z+.4,24,1.25],[X-3.6,Z-1.4,19,1.2],[X-4.9,Z-.4,28,1.3],[X-4.7,Z+1.7,16,1.2],[X-3.2,Z+2.6,9,1.2]]){
    const y0=y+(m==13?1:0),q=small?Math.ceil(m/2):m;
    for(let i=0;i<q;i++){n++;tablet(x+(hash(n,1)-.5)*.16+.004*i*S(x*9),y0+.06*s+i*.112*s*(m/q),z+(hash(1,n)-.5)*.14,(hash(n,3)-.5)*.6,s)}
    block(x,z,.7*s,.9*s,y0,y0+m*.112*s)
  }
  box(k,.9,.08,1.1,X+1.7,y+1.05,Z,GOLD,.02,43);tablet(X+1.7,y+1.15,Z,.1,.95);
  tablet(X-.1,y+1.05,Z+.1,.05,1.05,'#e0a070');k.st([X+.45,y+1.06,Z+.3],[X+.75,y+1.1,Z-.2],.03,'#e8d080',5);
  duck(X+.95,y+1,Z-.55,.4,.22);cup(k,X-.75,y+1,Z-.5);
  // in the greatest garden in the world, the one plant he had to water himself
  pot(X+3.9,y,Z-2,1.3,BLUE,62);k.pipe([[X+3.9,y+.7,Z-2],[X+3.95,y+1.4,Z-2],[X+4.25,y+1.75,Z-1.9],[X+4.7,y+1.5,Z-1.8]],.05,'#7a5a3a');for(let i=0;i<4;i++)k.add(HANGKIT.leaf(.5,.2,1.2,3),'#8a6a3a',0,k.m(X+4+.2*i,y+1.5+.08*i-.04*i*i,Z-1.95,2.5,i*1.7),47);for(let i=0;i<5;i++)k.add(HANGKIT.leaf(.4,.18,.3,1),'#8a6a3a',0,k.m(X+3.6+i*.32,y+.04+.01*i,Z-1.1+hash(i,5)*.5,PI/2-.1,i*2),47);
  // shelves of what was already decided
  for(const z of[13.4,17])cupboard(k,14.05,y,z,PI/2,3,3.2),block(14.5,z,.9,3,y,y+3.3);
  for(let i=0;i<10;i++)tablet(14.5,y+3.45+(i%5)*.112,12.7+(i>4?4.6:0)+hash(i,1)*.1,PI/2+hash(i,7)*.3,1);
  // his wall: himself, twice, and a lion
  blk(k,5.4,3.2,.2,X,y+3.9,-3.9,BLUE,0,0,0,.05,62);for(const e of[-1,1]){blk(k,5.8,.24,.3,X,y+3.9+e*1.65,-3.86,YEL,0,0,0,.04,62);blk(k,.24,3.3,.3,X+e*2.8,y+3.9,-3.86,YEL,0,0,0,.04,62)}ISHTAR.beast(k,'lion',X,y+2.75,-3.8,0,1,1.12);
  bench(k,25.9,y,14.5,3.6,PI/2);block(25.9,14.5,.6,3.6,y,y+.55);
  bowl(17,y+4.6,9.4,y+6.8,.7,{kd:'stag',s:.5,pc:H[3][0]});bowl(18.8,y+4.6,17,y+6.8,.7,{kd:'plate',s:.35,pc:H[3][2]});
  lampBowl(X,y+4.5,Z+3.2,y+7.35,EMBER,14,2);lampBowl(X,y+5,14,y+7.35,EMBER,13,1.5)
}

/* ---------- under everything ---------- */
function cellar(){ // x -20..20, z -14..52. Doors: in front at x -17 and 17, behind the falling sand. The well is at z 26
  const q=B.R.cellar,y=q.y,up=x=>y+q.h-q.rise+q.rise*Math.sqrt(1-x*x/400)-.3;
  // it still holds the water that was meant for the gardens, and the light that fell in with it
  put(k,new T.PlaneGeometry(39.6,65.6),'#0f6672',46,0,y+.34,19,-PI/2,0,0,.05);
  for(const[x,z,w,d]of[[0,19,4.6,65.6],[-17,19,4.4,65.6],[17,19,4.4,65.6],[0,-8,39,4.4],[0,43,39,4.4]]){blk(k,w,.62,d,x,y+.3+(w>30?.012:0),z,'#e6b98e',0,0,0,.06,61);block(x,z,w,d,y,y+.62)}
  // pillars as thick as the trees they carry
  for(const x of[-8.6,8.6])for(let z=-10;z<52;z+=8){
    const h=up(8.6)-y;
    turn(k,[[1.9,0],[1.9,.9],[1.5,1.2],[1.15,1.8],[1.05,h-3],[1.3,h-2.6],[1.15,h-2.3],[2,h-.7],[2.2,h-.6],[2.2,h+.4],[0,h+.4]],x,y,z,(z+10)%16?BLUE:'#e0a868',(z+10)%16?62:61,small?12:24);
    k.add(new T.TorusGeometry(1.28,.16,6,small?12:24),GOLD,0,k.m(x,y+h-2.6,z,PI/2),43);
    post(x,z,1.3,y,y+h);post(x,z,1.9,y,y+1);
    if(z%16==6)lamp(x*.72,y+4.4,z,0,17,x<0?'#7fe8e0':'#8fd0ff',2)
  }
  // the roots of the great tree and all the others came down through the roof to find it
  for(let i=0;i<(small?9:20);i++){
    const x=(hash(i,61)-.5)*33,z=-11+hash(61,i)*60;
    if(Math.abs(z-26)<4.6&&Math.abs(x)<5||z>41&&Math.abs(x)>12||Math.abs(x)<2||Math.abs(Math.abs(x)-8.6)<2.4)continue;
    const T1=up(x)+.6,P=[],m=7;
    for(let j=0;j<=m;j++){const t=j/m;P.push([x+S(i+t*4)*1.3*t,mix(T1,y+.1,t),z+C(i*2+t*3.4)*1.3*t])}
    k.pipe(P,.26+.2*hash(i,62),K.tone('#a8745a',i,.2));for(let j=0;j<m;j++)bar(P[j],P[j+1],.35);
    for(let e=0;e<4;e++){const j=2+e,[a,b,c]=P[j],w=i+e*1.7;k.pipe([[a,b,c],[a+S(w)*.9,b-.9,c+C(w)*.9],[a+S(w)*1.2,b-2.4,c+C(w)*1.2]],.08,'#c08a6a');ball(a+S(w)*1.2,b-2.45,c+C(w)*1.2,.1,'#ffb0e0',46,.4)}
    if(i%3==0)plant('beads',x,T1-1,z,.9+hash(i,63)*.6,['#9fffe8','#ffc0ea','#bfe0ff'][i%3+(i%2)],'',i)
  }
  // where light still gets in, something always grows
  for(let i=0;i<(small?14:34);i++){const s=i%2?1:-1,x=s*(4.2+hash(i,64)*8.6),z=-12+hash(64,i)*62;if(Math.abs(Math.abs(x)-8.6)<2.2||Math.abs(z+8)<3||Math.abs(z-43)<3)continue;plant(['vase','stag','tree','brain','fan'][i%5],x,y+.05,z,.7+hash(i,65)*.6,['#5fe0d0','#7a9aff','#ff9fe0','#b48aff','#8ff0ff'][(i*3)%5],'')}
  // two thousand jars of water up above, and one bucket down here, under the drip
  pot(1.4,y+.62,13,.75,WOOD);lamp(0,y+7,26,0,18,'#ffe2b0',2.6);lamp(0,y+4,-8,0,14,'#ffb0e0',1.6);
  chest(k,-2.4,y+.62,-12,.3);chest(k,2.2,y+.62,-12.3,-.25)
}

B.more.push(function*(o){
  small=o.small;
  const R={pots,works,young,home,bed:bedroom,cloud,grotto,beer,seeds,bath,feast,scent,stars,king,cellar};
  yield*o.step('hall things',[0,12,18],38,()=>{k=o.kit();M.inside(k,hall)},110);
  for(const id in R){
    const q=B.R[id],m=(q.a+q.b)/2;
    yield*o.step('in '+id,q.ax=='z'?[q.c,q.y+3,m]:[m,q.y+3,q.c],id=='cellar'?36:15,()=>{k=o.kit();M.inside(k,R[id])},34)
  }
})
})();
