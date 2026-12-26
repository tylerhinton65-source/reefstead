/* The mine: a drill rig that stands over one lump of ore. y=0 is the seafloor, the lump sits in the middle.
   The rules (where it goes, how fast it digs) live in js/game/mines.js. MINEKIT.STAND is where a worker stands. */
const MINEKIT=(()=>{
const T=THREE,PI=Math.PI,TAU=PI*2,S=Math.sin,C=Math.cos;
const {Kit,TYPES,C:{HUL,GRY,STL,DRK,PET,COR,TEA,AMB,YEL}}=MODELS;
const STAND=[0,.5,2.55],BIN=[2.35,.62,0];

function rig(k){
  /* four legs lean in to a crown over the ore */
  for(let i=0;i<4;i++){
    const a=PI/4+i*PI/2,x=S(a)*2.35,z=C(a)*2.35,tx=S(a)*.42,tz=C(a)*.42;
    k.st([x,.1,z],[tx,5.1,tz],.1,YEL,12);
    k.cy(.13,.13,5,x,-2.3,z,PET,0,12);
    k.cy(.34,.42,.18,x,.12,z,DRK,0,18);
    k.fine(()=>{
      for(let j=0;j<3;j++){const q=j*TAU/3;k.cy(.04,.04,.07,x+S(q)*.25,.23,z+C(q)*.25,STL,0,6)}
      k.to(.115,.03,x*.8+tx*.2,1.1,z*.8+tz*.2,COR,0,PI/2,0,TAU,16)
    })
  }
  /* cross braces, open at the front where the worker looks in */
  const at=(i,u)=>{const a=PI/4+i*PI/2,r=2.35+(.42-2.35)*u;return[S(a)*r,.1+5*u,C(a)*r]};
  for(let i=0;i<4;i++){
    k.st(at(i,.52),at(i+1,.52),.05,GRY,8);
    k.st(at(i,.8),at(i+1,.8),.045,GRY,8);
    k.fine(()=>{k.st(at(i,.52),at(i+1,.8),.028,STL,6);k.st(at(i+1,.52),at(i,.8),.028,STL,6)})
  }
  /* the crown: motor, belt wheel and a warning light */
  k.cy(.62,.72,.24,0,5.15,0,DRK,0,28);
  k.rb(.95,.62,.8,.12,0,5.55,0,HUL);
  k.bx(.97,.1,.82,0,5.42,0,YEL,0,0,0,0,4);
  k.cy(.27,.27,.5,.55,5.55,0,PET,0,24,0,0,PI/2);
  k.fine(()=>{
    for(let i=0;i<5;i++)k.to(.275,.02,.4+i*.08,5.55,0,STL,0,0,PI/2,TAU,20);
    k.pipe([[-.4,5.75,.2],[-.8,5.7,.4],[-1.05,4.4,1],[-1.75,1.7,1.75],[-1.6,.6,2.1]],.045,DRK);
    k.vent(0,5.86,.1,.45)
  });
  k.lamp(0,6.1,-.2,AMB,3.4);
  /* two work lights that look down at the ore */
  for(const s of[-1,1]){
    k.st([s*.62,3.3,1.05],[s*.62,3.3,1.35],.035,DRK);
    k.cy(.09,.16,.18,s*.62,3.22,1.35,HUL,0,18,.7);
    k.sp(.09,s*.62,3.13,1.28,'#fff3c4',1)
  }
  /* safety ring around the hole */
  k.to(1.42,.09,0,.34,0,COR,0,PI/2,0,TAU,48);
  k.to(1.42,.035,0,.46,0,TEA,1,PI/2,0,TAU,48);
  for(let i=0;i<8;i++){const a=(i+.5)*PI/4;k.cy(.05,.06,.5,S(a)*1.42,.1,C(a)*1.42,GRY,0,10)}

  /* bucket lift from the hole up to the bin */
  k.st([.75,.35,.28],[2.05,2.35,.28],.05,GRY,8);
  k.st([.75,.35,-.28],[2.05,2.35,-.28],.05,GRY,8);
  k.at(0,0,0,0,()=>{const o=k.o;k.o=o.clone().multiply(k.m(1.4,1.35,0,0,0,.994));
    k.bx(2.3,.05,.42,0,.05,0,DRK);
    k.fine(()=>{for(let i=0;i<8;i++){k.bx(.05,.16,.4,-1+i*.29,.14,0,STL);k.bx(.15,.03,.4,-.94+i*.29,.08,0,GRY)}});
    for(const s of[-1,1])k.cy(.13,.13,.5,s*1.15,0,0,COR,0,20,PI/2);
    k.o=o});
  /* the bin, open at the top, with a chute */
  const[bx,by]=BIN;
  for(const s of[-1,1]){k.bx(1.2,1.05,.07,bx,by+.55,s*.68,HUL);k.bx(.07,1.05,1.36,bx+s*.6,by+.55,0,HUL);k.bx(1.34,.09,.12,bx,by+1.1,s*.7,YEL,0,0,0,0,4);k.bx(.12,.09,1.5,bx+s*.62,by+1.1,0,YEL,0,0,0,0,4)}
  k.bx(1.2,.07,1.36,bx,by+.04,0,DRK);
  for(const x of[-.48,.48])for(const z of[-.55,.55])k.cy(.07,.09,3,bx+x,by-1.46,z,PET,0,12);
  k.fine(()=>{
    for(const s of[-1,1])for(let i=0;i<3;i++)k.bx(.06,.95,.05,bx-.4+i*.4,by+.55,s*.73,GRY);
    k.bx(.05,.7,.34,bx+.645,by+.55,0,'#0a4450',.4);
    for(let i=0;i<5;i++)k.bx(.02,.09,.24,bx+.675,by+.28+i*.13,0,i<4?TEA:AMB,1)
  });

  /* the worker's platform and control desk */
  k.rb(1.9,.12,1.25,.12,0,.42,2.45,GRY);
  k.bx(1.92,.05,.12,0,.47,3.04,YEL,0,0,0,0,4);
  for(const s of[-1,1])k.cy(.07,.09,3,s*.75,-1.08,2.8,PET,0,12);
  k.rail([[-.92,.48,1.95],[-.92,.48,3.02],[.92,.48,3.02],[.92,.48,1.95]],.62,GRY);
  k.rb(1.15,.78,.36,.08,0,.86,1.86,PET);
  const o=k.o;
  k.o=o.clone().multiply(k.m(0,1.3,1.9,.5));
  k.rb(1.2,.09,.5,.06,0,0,0,HUL);
  k.bx(.5,.02,.3,-.26,.05,0,'#0a4450',.55);
  k.fine(()=>{
    for(let i=0;i<4;i++)k.bx(.07,.012,.05+i*.045,-.43+i*.11,.062,.1-i*.022,i==3?AMB:TEA,1);
    for(let i=0;i<6;i++)k.cy(.03,.03,.04,.12+(i%3)*.12,.06,-.09+(i/3|0)*.13,[COR,TEA,YEL,'#5dff8a',AMB,COR][i],.5,12);
    k.st([.5,.04,.05],[.5,.26,.12],.02,DRK);
    k.sp(.045,.5,.27,.125,COR)
  });
  k.o=o;
  k.crate(-1.95,.02,1.35,.5,COR,.5);
  k.fine(()=>{k.sign('MINE',1,-.02,4.05,.72,0,AMB)})
}

/* the turning part: shaft, screw blade and cutter head */
function drill(k){
  k.cy(.13,.13,3.8,0,3.1,0,STL,0,20);
  k.cy(.24,.24,.4,0,4.7,0,DRK,0,24);
  k.cy(.26,.26,.16,0,2.75,0,COR,0,24);
  const p=[],ix=[],N=90,H0=.5,H1=2.6;
  for(let i=0;i<=N;i++){
    const u=i/N,a=u*TAU*3.5,y=H0+(H1-H0)*u,r=.3+.16*(1-u);
    p.push(S(a)*.1,y,C(a)*.1,S(a)*r,y-.03,C(a)*r,S(a)*.1,y-.07,C(a)*.1);
    if(i<N){const q=i*3;for(const[c,d]of[[0,1],[1,2]])ix.push(q+c,q+d,q+c+3,q+d,q+d+3,q+c+3)}
  }
  const g=new T.BufferGeometry;
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setIndex(ix);
  g.computeVertexNormals();
  k.add(g.toNonIndexed(),YEL,0,null,2);
  k.cy(.4,.06,.5,0,.4,0,DRK,0,24);
  for(let i=0;i<6;i++){const a=i*TAU/6;k.st([S(a)*.38,.62,C(a)*.38],[S(a+.5)*.1,.14,C(a+.5)*.1],.045,STL,8);k.sp(.06,S(a)*.38,.6,C(a)*.38,'#ffe0a3',.3,1,1,1,8)}
}

TYPES.mine={name:'Mine',r:3.3,h:6,node:1,txt:'Digs the ore it stands on, all by itself.',mk:rig,dyn:[{at:[0,0,0],mk:drill,an(){}}]};
return{STAND,BIN}
})();
