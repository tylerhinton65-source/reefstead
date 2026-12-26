/* Rich seams far out at sea, and what goes with them: the drill that stands over one, the train car that carries
   the ore home, and the star core that runs on starstone. y=0 is the seafloor. Rules: js/game/seams.js. */
const SEAMKIT=(()=>{
const T=THREE,PI=Math.PI,TAU=PI*2,S=Math.sin,C=Math.cos;
const {Kit,TYPES,VEH,hash,C:{WHT,GRY,STL,DRK,PET,COR,TEA,AMB,YEL,RED}}=MODELS;
const STAR='#c9b4ff',STAR2='#9fdcff',ORE={iron:['#c2552f','#7a4438'],sand:['#ecd79a','#c9a869'],copper:['#2fb794','#2f7f78']};

/* a six-sided crystal: r wide, h tall, leaning by rx and rz */
function gem(k,x,y,z,r,h,rx,rz,c,glow=.42){
  const g=new T.LatheGeometry([[r*.72,-h*.18],[r,h*.12],[r*.94,h*.66],[r*.5,h*.88],[0,h]].map(p=>new T.Vector2(...p)),6).toNonIndexed();
  g.computeVertexNormals();
  k.add(g,c,glow,k.m(x,y,z,rx,x*7+z*3,rz),14)
}
const lean=(a,t)=>[C(a)*t,-S(a)*t];

/* the seam itself: split rock as wide as a room, veins of ore, starstone breaking out of the top */
function seam(k,ore,small){
  const[c0,c1]=ORE[ore],d=small?3:5;
  const L=[[0,.4,0,2.9,2.5],[2.5,.1,.9,1.7,1.5],[-2.3,.2,1.2,1.9,1.7],[.5,0,-2.6,1.9,1.4],[-1.7,0,-1.9,1.5,1.3],[1.9,.1,-1.3,1.6,2.1],[.3,-.1,2.7,1.5,1.1]];
  L.forEach(([x,y,z,r,h],i)=>{
    const rock=new T.Color('#6f6a78'),a=new T.Color(c0),b=new T.Color(c1);
    k.add(CLIFFS.hew(d,i*3+2,[r,h,r*.92],15),(X,Y,Z)=>{
      const v=S(X*2.1+i*2)*C(Z*1.8-Y*1.3)+.45*S(Y*4.2+X*3.1);
      return v>.52?a:v>.2?b:rock
    },0,k.m(x,y+h*.42,z,0,i*1.7),13)
  });
  // lumps of pure ore around the foot
  for(let i=0;i<13;i++){
    const a=i*2.4,r=3.5+hash(i,3)*1.1,s=.24+hash(i,5)*.34;
    k.add(CLIFFS.hew(small?1:2,i+30,[s,s*.8,s]),i%3?c0:c1,.06,k.m(S(a)*r,s*.3,C(a)*r,hash(i,1),a),13)
  }
  // starstone
  for(let i=0;i<11;i++){
    const a=i*2.4+.4,q=i/11,r=.3+q*1.9,h=(3.3-q*1.9)*(.75+hash(i,9)*.5),[rx,rz]=lean(a,.12+q*.62);
    gem(k,S(a)*r,2.5-q*1.5,C(a)*r,.18+h*.085,h,rx,rz,i%3==1?STAR2:STAR)
  }
  for(let i=0;i<8;i++){
    const a=i*.785+.3,r=3.7+hash(i,12)*.7,[rx,rz]=lean(a,.35+hash(i,13)*.4);
    gem(k,S(a)*r,.05,C(a)*r,.1+hash(i,14)*.08,.55+hash(i,15)*.8,rx,rz,i%2?STAR:STAR2,.5)
  }
}

/* ---- the drill: a tower on four legs, wide enough to stand over a whole seam ---- */
const LEG=5.7,TOP=11.4,HOP=[6.7,0];
function rig(k){
  const at=(sx,sz,u)=>[sx*(LEG+(1.25-LEG)*u),.2+(TOP-.2)*u,sz*(LEG+(1.25-LEG)*u)];
  const cs=[[1,1],[1,-1],[-1,-1],[-1,1]];
  cs.forEach(([sx,sz],i)=>{
    const[nx,nz]=cs[(i+1)%4];
    k.st(at(sx,sz,0),at(sx,sz,1),.26,YEL,14);
    k.cy(.3,.3,7,sx*LEG,-3,sz*LEG,PET,0,14);
    k.cy(.85,1.05,.4,sx*LEG,.18,sz*LEG,DRK,0,24);
    k.cy(.5,.62,.5,sx*LEG,.6,sz*LEG,WHT,0,20);
    for(const u of[.5,.78])k.st(at(sx,sz,u),at(nx,nz,u),.11,GRY,10);
    k.fine(()=>{
      k.st(at(sx,sz,.5),at(nx,nz,.78),.055,STL,6);
      k.st(at(nx,nz,.5),at(sx,sz,.78),.055,STL,6);
      for(let j=0;j<6;j++){const a=j*TAU/6;k.cy(.07,.07,.12,sx*LEG+S(a)*.72,.42,sz*LEG+C(a)*.72,STL,0,6)}
      for(const u of[.22,.36])k.bx(.62,.3,.62,...at(sx,sz,u),COR,0,0,0,0,4)
    });
    const w=at(sx,sz,.5);
    k.cy(.16,.28,.3,w[0]*.86,w[1]-.35,w[2]*.86,WHT,0,18);
    k.sp(.17,w[0]*.86,w[1]-.52,w[2]*.86,'#fff3c4',1,1,.6,1,12)
  });
  /* walkway round the middle */
  const m=LEG+(1.25-LEG)*.5+.35,y=5.95;
  for(const s of[-1,1]){
    k.rb(m*2+1.1,.16,1.05,.2,0,y,s*m,GRY);
    k.rb(1.05,.16,m*2-1,.2,s*m,y,0,GRY);
    k.bx(m*2+1,.1,.06,0,y-.02,s*(m+.54),TEA,1);
    k.bx(.06,.1,m*2+1,s*(m+.54),y-.02,0,TEA,1)
  }
  const e=m+.45;
  k.rail([[-e,y+.08,-e],[e,y+.08,-e],[e,y+.08,e],[-e,y+.08,e]],.7,GRY,1);
  /* engine house on top */
  k.rb(3.5,.35,3.5,.4,0,TOP,0,DRK);
  k.rb(3,1.9,2.7,.45,0,TOP+1.1,0,WHT,0,0,1);
  k.bx(3.03,.22,2.73,0,TOP+.42,0,YEL,0,0,0,0,4);
  for(const s of[-1,1]){
    k.pane(1.7,.75,0,TOP+1.25,s*1.37,s>0?0:PI,0,2);
    k.cy(.62,.62,.6,s*1.7,TOP+1,0,COR,0,28,0,0,PI/2);
    k.cy(.4,.4,.66,s*1.72,TOP+1,0,PET,0,24,0,0,PI/2)
  }
  k.fine(()=>{k.vent(-.7,TOP+2.05,.2,.7);k.vent(.7,TOP+2.05,-.4,.55);k.dish(.95,TOP+2,.85,.4,.6)});
  k.ant(-.9,TOP+2,-.8,1.9,RED);
  /* the hopper, filled by a covered chute, with a spout to load from */
  const[hx]=HOP;
  k.la([[.5,2.1],[1.55,3.5],[1.6,6.2],[1.72,6.3],[1.72,6.55],[1.5,6.6]],hx,0,0,WHT,0,36,1);
  k.to(1.63,.1,hx,4.6,0,COR);
  k.to(1.63,.05,hx,5.7,0,TEA,1);
  for(let i=0;i<4;i++){const a=PI/4+i*PI/2,x=hx+S(a)*1.45,z=C(a)*1.45;k.st([x,3.6,z],[hx+S(a)*1.75,.1,C(a)*1.75],.12,PET,10);k.cy(.32,.42,.24,hx+S(a)*1.75,.1,C(a)*1.75,DRK,0,16);k.cy(.12,.12,6,hx+S(a)*1.75,-3,C(a)*1.75,PET,0,10)}
  k.cy(.34,.5,.7,hx,1.85,0,DRK,0,20);
  k.pipe([[1.1,2.5,0],[2.6,4,0],[4.4,7.1,0],[5.9,7.7,0],[hx,6.9,0]],.4,YEL);
  k.fine(()=>{
    for(const[x,q]of[[2.6,4],[4.4,7.1],[5.9,7.7]])k.to(.44,.07,x,q,0,DRK,0,0,PI/2.6,TAU,22);
    for(let i=0;i<5;i++)k.bx(.03,.22,.34,hx+1.6,3.9+i*.32,0,i<4?TEA:AMB,1);
    k.ladder(hx,1.62,.2,6.4,0)
  });
  k.fine(()=>k.sign('SEAM DRILL',2.6,0,y+.62,m+.62,0,AMB));
  k.crate(-LEG-.2,.05,2.6,.7,COR,.4);
  k.crate(-LEG+.5,.05,3.6,.6,TEA,1.2)
}
function bit(k){
  k.cy(.34,.34,7,0,7.6,0,STL,0,24);
  for(let i=0;i<6;i++)k.cy(.42,.42,.16,0,5+i*1.05,0,i%2?DRK:COR,0,24);
  k.cy(.75,.75,.7,0,10.5,0,DRK,0,28);
  k.la([[0,1.9],[.25,2.2],[.95,3.1],[1,3.6],[.5,4.1],[.34,4.5]],0,0,0,DRK,0,30);
  for(let i=0;i<9;i++){const a=i*TAU/9;k.st([S(a)*.93,3.45,C(a)*.93],[S(a+.9)*.2,1.98,C(a+.9)*.2],.09,YEL,8);k.sp(.12,S(a)*.95,3.3,C(a)*.95,STL,0,1,1.3,1,8)}
}
TYPES.seamdrill={name:'Seam drill',r:8.4,h:15,node:2,txt:'Digs a rich seam. A train carries the ore home.',mk:rig,dyn:[{at:[0,0,0],mk:bit,an(){}}]};

/* ---- the star core: starstone turning slowly in a cradle of rings ---- */
TYPES.starcore={name:'Star core',r:4,h:9,txt:'Makes a lot of steady power from starstone.',mk(k){
  k.legs(6,2.7,.3,.8);
  k.la([[0,.85],[3,.85],[3.3,1.05],[3.3,1.4],[2.9,1.6],[1.5,1.75],[1.2,2.3],[0,2.3]],0,0,0,WHT,0,48,1);
  k.to(3.32,.07,0,1.22,0,TEA,1);
  k.to(1.25,.1,0,2.3,0,COR);
  for(let i=0;i<3;i++){
    const a=i*TAU/3,x=S(a),z=C(a);
    k.pipe([[x*2.6,1.5,z*2.6],[x*3.1,3.2,z*3.1],[x*2.9,5.6,z*2.9],[x*1.5,7.5,z*1.5],[x*.5,7.9,z*.5]],.17,WHT);
    k.pipe([[x*2.45,1.6,z*2.45],[x*2.9,3.2,z*2.9],[x*2.7,5.5,z*2.7],[x*1.4,7.3,z*1.4]],.045,STAR,1);
    k.at(S(a+PI/3)*2.5,1.5,C(a+PI/3)*2.5,a+PI/3,()=>{
      k.rb(1.1,.9,.6,.12,0,.45,0,PET);
      k.bx(.7,.4,.03,0,.55,.31,'#0a4450',.6);
      k.fine(()=>{for(let j=0;j<5;j++)k.bx(.08,.08+j*.05,.02,-.24+j*.12,.42+j*.025,.33,TEA,1)})
    })
  }
  k.la([[0,8.3],[.5,8.1],[.75,7.75],[.4,7.5],[0,7.45]],0,0,0,COR,0,28);
  k.fine(()=>{for(let i=0;i<18;i++){const a=i/18*TAU;k.cy(.06,.06,.1,S(a)*3.05,1.55,C(a)*3.05,DRK,0,6)}});
  k.lamp(0,8.45,0,STAR,4)
},dyn:[
  {at:[0,4.8,0],mk(k){gem(k,0,-1.35,0,.75,3,0,0,STAR,.75);for(let i=0;i<5;i++){const a=i*TAU/5;gem(k,S(a)*.72,-1.1,C(a)*.72,.26,1.3+(i%2)*.4,...lean(a,.3),i%2?STAR2:STAR,.7)}k.lamps.push([0,.2,0,STAR,13])},
    an:(o,t)=>{o.rotation.y=t*.35;o.position.y=4.8+S(t*.8)*.12}},
  {at:[0,4.8,0],mk(k){k.to(2,.09,0,0,0,GRY,0,0,0,TAU,60);for(let i=0;i<6;i++){const a=i*TAU/6;k.sp(.17,S(a)*2,C(a)*2,0,TEA,1,1,1,1,10)}},an:(o,t)=>{o.rotation.set(t*.5,t*.3,0)}},
  {at:[0,4.8,0],mk(k){k.to(2.35,.07,0,0,0,YEL,0,0,0,TAU,64)},an:(o,t)=>{o.rotation.set(1.2-t*.33,.4,t*.2)}}
]};

/* ---- the ore car: an open hopper as long as the other cars (5) ---- */
VEH.trainOre=k=>{
  k.rb(1.9,.6,4.7,.3,0,.62,0,PET);
  k.rb(2.02,.12,4.8,.3,0,.95,0,COR);
  for(const s of[-1,1]){
    k.bx(.1,1.15,4.5,s*1.06,1.62,0,WHT,0,0,0,s*-.09,1);
    k.bx(.2,.14,4.7,s*1.12,2.2,0,YEL,0,0,0,0,4);
    k.bx(1.96,1.15,.1,0,1.62,s*2.24,WHT,0,0,0,0,1);
    k.bx(2.3,.14,.2,0,2.2,s*2.28,YEL,0,0,0,0,4);
    k.bx(.05,.08,4.5,s*1.1,1.13,0,TEA,1);
    k.fine(()=>{for(let i=0;i<6;i++)k.bx(.08,1.05,.12,s*1.15,1.62,-2+i*.8,GRY);for(let i=0;i<3;i++)k.to(.86,.1,0,1.42,s*(2.48+i*.09),DRK,0,0,0,TAU,22)})
  }
  k.bx(2,.1,4.4,0,1.1,0,DRK)
};
/* what lies in it: broken ore with starstone on top */
function heap(k,ore){
  const[c0,c1]=ORE[ore];
  k.bx(1.9,.8,4.3,0,1.55,0,c1);
  for(let i=0;i<46;i++){
    const x=(hash(i,1)-.5)*1.75,z=(hash(i,2)-.5)*4.2,s=.17+hash(i,3)*.17;
    k.add(new T.IcosahedronGeometry(s,1),i%3?c0:c1,.06,k.m(x,1.98+(1-x*x)*.3,z,hash(i,4)*6,hash(i,5)*6),13)
  }
  for(let i=0;i<7;i++){const a=i*2.4;gem(k,S(a)*.45,2.1,-1.8+i*.6,.12,.62,...lean(a,.8),i%2?STAR:STAR2,.55)}
}
return{seam,heap,gem,STAR,HOP}
})();
