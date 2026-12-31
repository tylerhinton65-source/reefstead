/* The water filter that stands outside, for games with the survival rules (G.craft). One global: TIDEKIT.
   A ship's cowl breathes the sea in, three plungers push it up through shells, sand and charcoal, and what comes out at the top is kept in a
   big glass float, where you see how much there is. A tilted brass ring wobbles round the neck and drives the plungers.
   Every moving part reads the same few numbers in g.userData.w, which WATER (js/game/water.js) keeps up to date:
   ph: how far round the ring is, in radians. lvl: how full the glass is, 0 to 1. rinse: 0 to 1 while it washes its sand. */
const TIDEKIT=(()=>{
const T=THREE,PI=Math.PI,H=PI/2,TAU=PI*2,S=Math.sin,C=Math.cos;
const {ITEMS}=ROOMS,{hash}=MODELS;
const PEARL='#cdd7d6',HEAD='#92a4a8',INK='#17303b',STEEL='#aebcc0',BRASS='#dd9c48',CORAL='#ff7a4d',AQUA='#7feee2',DEEP='#2aa7e0',FOAM='#f2ffff';
const COL={r:.58,y0:1.36,y1:2.86},                // the glass column
  BALL={r:.86,y:4.12},                            // the glass float over it
  RING={r:.98,y:3.12,tilt:.2},                    // the brass ring
  PUMPS=[PI/3,PI,PI*5/3],IN=PI*4/3,OUT=PI*2/3,    // what stands at which side. The front, 0, has the panel
  MOUTH=[2.12,1.86],                              // how high the middle of the cowl is, and how far out
  SAND=COL.y0+.36;                                // the sand starts here in the column
const IDLE={ph:.6,lvl:.8,rinse:0},of=o=>o.parent&&o.parent.userData.w||IDLE;

// a layer in the column, with a slightly domed top
const layer=(k,y,h,c,kd)=>k.la([[0,0],[COL.r-.03,0],[COL.r-.03,h-.02],[COL.r*.6,h+.012],[0,h+.02]],0,y,0,c,0,34,kd);
const hoop=(k,r,w,y,c,g=0)=>k.to(r,w,0,y,0,c,g,H,0,TAU,32);

function body(k){
  // four feet, long enough for uneven sand
  for(let i=0;i<4;i++){
    const a=(i+.5)/4*TAU,x=S(a),z=C(a);
    k.st([x*1.42,-1.6,z*1.42],[x*1.0,.86,z*1.0],.085,STEEL,12);
    k.la([[0,0],[.3,0],[.3,.05],[.16,.13],[0,.14]],x*1.41,-.02,z*1.41,INK,0,22,18);
    k.fine(()=>k.to(.1,.025,x*1.12,.5,z*1.12,BRASS,0,H,0,TAU,16))
  }
  // the drum
  k.la([[0,.5],[.7,.5],[.98,.62],[1.16,.8],[1.2,.98],[1.2,1.1],[1.12,1.2],[.9,1.26],[0,1.28]],0,0,0,PEARL,0,34,15);
  hoop(k,1.2,.03,1.02,INK);
  hoop(k,1.215,.013,.95,AQUA,.95);
  k.la([[.6,.36],[.66,.4],[.66,.54],[0,.54]],0,0,0,INK,0,32);
  // the column: a steel shoe, the layers, clean water, a steel collar
  k.la([[.74,1.22],[.74,1.3],[.67,1.37],[.56,1.37]],0,0,0,STEEL,0,30,2);
  layer(k,COL.y0,.2,'#e6cdb4',7);
  layer(k,COL.y0+.2,.16,'#8d9a9b',8);
  layer(k,SAND,.24,'#dcc48e',7);
  layer(k,SAND+.24,.24,'#2b3236',8);
  k.cy(COL.r-.04,COL.r-.04,COL.y1-SAND-.48,0,(COL.y1+SAND+.48)/2,0,'#3fb9e4',.55,34);
  k.gl(new T.CylinderGeometry(COL.r,COL.r,COL.y1-COL.y0,40,1,true),k.m(0,(COL.y0+COL.y1)/2,0));
  k.la([[.54,2.84],[.67,2.84],[.72,2.9],[.72,2.97],[.5,3.04],[.3,3.08],[.26,3.2],[.3,3.3],[.5,3.36],[.56,3.44],[.5,3.5],[0,3.5]],0,0,0,HEAD,0,30,15);
  hoop(k,.725,.012,2.935,AQUA,.95);
  // the float, held by brass ribs like a lantern
  k.gl(new T.SphereGeometry(BALL.r,30,18),k.m(0,BALL.y,0));
  for(let i=0;i<4;i++)k.add(new T.TorusGeometry(BALL.r+.02,.022,5,36),BRASS,0,k.m(0,BALL.y,0,0,i*PI/4,0));
  hoop(k,BALL.r+.025,.03,BALL.y,BRASS);
  k.la([[.42,-.06],[.44,0],[.36,.07],[.14,.12],[.07,.2],[0,.21]],0,BALL.y+BALL.r-.04,0,CORAL,0,30,21);
  k.cy(.022,.022,.34,0,5.24,0,STEEL,0,10);
  // three pumps
  for(const a of PUMPS)k.at(0,0,0,a,()=>{
    k.la([[0,1.05],[.21,1.05],[.21,1.14],[.165,1.18],[.165,1.86],[.2,1.9],[.2,1.99],[.1,2.03],[.075,2.03]],0,0,RING.r,CORAL,0,24,21);
    k.pipe([[0,1.75,RING.r-.12],[0,1.78,.8],[0,1.6,.7],[0,1.42,.62]],.045,STEEL);
    k.fine(()=>{for(const y of[1.32,1.52,1.72])k.to(.168,.012,0,y,RING.r,BRASS,0,H,0,TAU,22)})
  });
  // the cowl that breathes in, like the ones on an old steamer
  k.at(0,0,0,IN,()=>{
    // one smooth bend that ends level, well inside the back of the horn
    const P=[[.86,.95],[.88,1.12],[1,1.27],[1.2,1.33],[1.5,1.33],[1.82,1.33],[1.99,1.38],[2.09,1.49],[MOUTH[0],1.64],[MOUTH[0],1.78]];
    const bend=new T.CatmullRomCurve3(P.map(([y,z])=>new T.Vector3(0,y,z)),false,'centripetal');
    k.add(new T.TubeGeometry(bend,44,.19,22),PEARL,0,null,21);
    k.to(.2,.03,0,MOUTH[0],MOUTH[1]-.2,BRASS,0,0,0,TAU,24);
    k.add(new T.LatheGeometry([[.19,-.24],[.21,-.1],[.27,.0],[.38,.09],[.52,.15],[.55,.18],[.52,.2],[.4,.13],[.28,.03],[.2,-.1]].map(p=>new T.Vector2(...p)),28),PEARL,0,k.m(0,MOUTH[0],MOUTH[1],H),21);
    k.add(new T.LatheGeometry([[.5,.186],[.38,.115],[.27,.02],[.17,-.12],[0,-.14]].map(p=>new T.Vector2(...p)),28),CORAL,0,k.m(0,MOUTH[0],MOUTH[1]+.012,H),21);
    k.to(.19,.03,0,1.36,1.33,BRASS,0,H,0,TAU,24);
    k.fine(()=>{
      // a guard, so no fish gets in
      for(const r of[.16,.3,.43])k.to(r,.008,0,MOUTH[0],MOUTH[1]+.17,STEEL,0,0,0,TAU,30);
      for(let i=0;i<8;i++){const a=i/8*TAU;k.st([S(a)*.1,MOUTH[0]+C(a)*.1,MOUTH[1]+.17],[S(a)*.52,MOUTH[0]+C(a)*.52,MOUTH[1]+.18],.008,STEEL,4)}
    })
  });
  // where the old silt goes: a short stack with a cap
  k.at(0,0,0,OUT,()=>{
    k.pipe([[0,.84,.95],[0,.88,1.2],[0,1.1,1.3],[0,1.7,1.3]],.12,HEAD);
    k.la([[.12,1.66],[.17,1.7],[.17,1.8],[.13,1.84],[.1,1.8]],0,0,1.3,INK,0,22);
    k.la([[.23,1.94],[.2,1.99],[.05,2.05],[0,2.05]],0,0,1.3,CORAL,0,22,21);
    for(let i=0;i<3;i++){const a=i/3*TAU;k.st([S(a)*.15,1.78,1.3+C(a)*.15],[S(a)*.17,1.96,1.3+C(a)*.17],.014,STEEL,6)}
  });
  // the front: a gauge, a wheel and what it is
  {
    const o=k.o;
    k.o=o.clone().multiply(k.m(0,1.13,1.0,-.62)).multiply(k.m(0,-.92,0));
    k.rb(.86,.5,.3,.08,0,.92,.03,PEARL,0,0,15);
    k.rb(.76,.4,.03,.05,0,.92,.18,INK,0,0,21);
    k.cy(.12,.12,.03,-.22,.95,.2,STEEL,0,26,H);
    k.cy(.1,.1,.012,-.22,.95,.217,'#f4f6f2',.15,26,H);
    k.to(.105,.02,.22,.95,.27,CORAL,0,0,0,TAU,24);
    k.sign('WATER',.3,0,.775,.2,0,'#ffffff','#17303b');
    k.fine(()=>{
      for(let i=0;i<7;i++){const q=-2.2+i*.73;k.bx(.008,.024,.004,-.22+S(q)*.078,.95+C(q)*.078,.225,i>4?DEEP:INK,0,0,0,-q,0)}
      k.st([-.22,.95,.229],[-.22+S(.9)*.066,.95+C(.9)*.066,.229],.007,CORAL,5);
      for(let i=0;i<3;i++){const a=i/3*TAU;k.st([.22,.95,.27],[.22+S(a)*.105,.95+C(a)*.105,.27],.011,CORAL,6)}
      k.st([.22,.95,.18],[.22,.95,.28],.02,STEEL,8);
      for(const x of[-.35,.35])for(const y of[.76,1.08])k.cy(.012,.012,.012,x,y,.197,STEEL,0,8,H);
      k.bx(.05,.16,.01,0,.98,.2,AQUA,.9,0,0,0,5)
    });
    k.o=o
  }
  k.fine(()=>{
    // shells and pebbles against the glass, bits of charcoal, bolts round the drum
    const r=COL.r-.045;
    for(let i=0;i<22;i++){const a=i*2.4;k.sp(.035+.02*hash(i,2),S(a)*r,COL.y0+.04+hash(i,4)*.14,C(a)*r,['#fff1e2','#f4b8a0','#e8d2b8','#ffd9c9'][i%4],0,1,.6,1,8)}
    for(let i=0;i<20;i++){const a=i*2.4+1;k.sp(.03+.018*hash(i,3),S(a)*r,COL.y0+.23+hash(i,5)*.1,C(a)*r,['#a9b3b1','#6d7a7c','#c9b9a0'][i%3],0,1,.75,1,7)}
    for(let i=0;i<22;i++){const a=i*2.4;k.sp(.028+.016*hash(i,6),S(a)*r,SAND+.28+hash(i,7)*.17,C(a)*r,i%4?'#20272b':'#4b565b',0,1,.8,1,6)}
    for(let i=0;i<16;i++){const a=(i+.5)/16*TAU;k.cy(.02,.02,.02,S(a)*1.02,1.235,C(a)*1.02,STEEL,0,8)}
    // a limpet or two that moved in
    for(const[a,y,s]of[[2.6,.86,1],[2.75,.8,.7],[4.9,.84,.85]])k.la([[.07*s,0],[.045*s,.035*s],[0,.055*s]],S(a)*1.17,y,C(a)*1.17,'#e9dcc8',0,10)
  })
}

/* ---- the water in the float, for every twentieth it can be full: a ball with its top cut off flat ---- */
const STEPS=20,balls=[];
function water(n){
  if(balls[n])return balls[n];
  const k=new MODELS.Kit,r=BALL.r-.05,top=-r+2*r*n/STEPS,a=Math.acos(Math.max(-1,Math.min(1,-top/r))),L=[];
  for(let i=0;i<=10;i++)L.push([Math.max(0,r*S(a*i/10)),-r*C(a*i/10)]);
  k.la(L,0,BALL.y,0,DEEP,.55,24);
  if(n<STEPS){const q=r*S(a);k.la([[q,top],[q*.9,top+.006],[0,top+.006]],0,BALL.y,0,'#d8f8ff',.8,24)}
  return balls[n]=k.geo()
}

const dyn=[
  // the ring that wobbles without turning
  {mk(k){
    hoop(k,RING.r,.045,0,BRASS);
    hoop(k,.34,.04,0,BRASS);
    for(let i=0;i<6;i++){const a=(i+.5)/6*TAU;k.st([S(a)*.34,0,C(a)*.34],[S(a)*RING.r,0,C(a)*RING.r],.026,BRASS,8)}
    for(const a of PUMPS)k.sp(.075,S(a)*RING.r,0,C(a)*RING.r,STEEL,0,1,1,1,14)
  },an(o){
    const{ph}=of(o);
    // leans towards ph: down there, up on the far side
    o.rotation.set(C(ph)*RING.tilt,0,-S(ph)*RING.tilt);
    o.position.y=RING.y
  }},
  // the plungers it pushes
  ...PUMPS.map(a=>({mk(k){
    k.cy(.05,.05,1.25,S(a)*RING.r,-.62,C(a)*RING.r,STEEL,0,14);
    k.cy(.085,.085,.05,S(a)*RING.r,-.12,C(a)*RING.r,CORAL,0,16)
  },an(o){o.position.y=RING.y-S(RING.tilt)*RING.r*C(of(o).ph-a)}})),
  {mk(k){k.la([[0,0],[.1,.1],[0,.2]],0,BALL.y-.1,0,DEEP,.55,8)},an(o){
    const n=Math.max(1,Math.min(STEPS,Math.round(of(o).lvl*STEPS))),m=o.children[0],g=water(n);
    if(m.geometry!=g)m.geometry=g;
    o.visible=true
  }},
  // the screw in the cowl
  {mk(k){
    for(let i=0;i<5;i++){const a=i/5*TAU;k.add(new T.BoxGeometry(.13,.26,.014),PEARL,0,k.m(S(a)*.2,C(a)*.2,0,0,0,-a).multiply(k.m(0,0,0,0,.4)))}
    k.sp(.075,0,0,.03,BRASS,0,1,1,.9,14)
  },an(o){
    o.rotation.set(0,IN,of(o).ph*4);
    o.position.set(S(IN)*(MOUTH[1]+.115),MOUTH[0],C(IN)*(MOUTH[1]+.115))
  }},
  /* specks of the sea on their way in. They lie in shells round the mouth, each PULL times as far out as the next, so shrinking the whole
     cloud by that much and starting again never shows */
  {mk(k){
    for(let i=0;i<10;i++)for(let j=0;j<4;j++){
      const d=.3*Math.pow(1/PULL,i+j/4),a=j*TAU/4+i*.9+j*1.1,w=.2+.55*hash(j,5);
      k.sp(.011*d+.004,S(a)*w*d,C(a)*w*d,d,j%3?'#cfeede':'#8fd3a0',.35,1,1,1,5)
    }
  },an(o){
    const w=of(o),f=((w.ph/2.2)%1+1)%1,s=Math.pow(PULL,f);
    o.visible=!w.rest;
    o.rotation.set(0,IN,0);
    o.scale.setScalar(s);
    o.position.set(S(IN)*(MOUTH[1]+.1),MOUTH[0],C(IN)*(MOUTH[1]+.1))
  }},
  // clean water climbs to the top
  {mk(k){for(let y=0;y<.45;y+=.15)for(let i=0;i<9;i++){const a=i*2.4+1,q=COL.r-.034;k.sp(.012+.013*hash(i,8),S(a)*q,SAND+.5+y+.15*i/9,C(a)*q,FOAM,.75,1,1,1,5)}},
    an(o){o.position.y=((of(o).ph*.07)%.15+.15)%.15}},
  // while it washes itself, the sand boils up in the column
  {mk(k){for(let i=0;i<46;i++){const a=i*2.4,q=COL.r-.036;k.sp(.014+.012*hash(i,2),S(a)*q,.03+.55*hash(i,4),C(a)*q,i%3?'#dcc48e':'#3a4449',.1,1,1,1,5)}},an(o,t){
    const r=of(o).rinse;
    o.visible=r>.02;
    o.position.y=SAND+.46;
    o.scale.y=Math.max(.02,r);
    o.rotation.y=t*2.2
  }},
  // a brass fish on top that noses into the current
  {mk(k){
    k.sp(.15,0,0,.02,BRASS,0,.32,.72,1.35,16);
    k.add(new T.ConeGeometry(.13,.2,4),BRASS,0,k.m(0,0,-.26,H,0,0,.28,1,1));
    k.add(new T.ConeGeometry(.08,.14,4),BRASS,0,k.m(0,.12,-.02,-.5,0,0,.25,1,1));
    for(const s of[-1,1])k.sp(.018,s*.045,.03,.14,INK,0,1,1,1,8)
  },an(o,t){o.position.y=5.44;o.rotation.y=(o.parent?-o.parent.rotation.y:0)+.8+S(t*.5)*.22+S(t*1.3)*.07}}
];
const PULL=.72;
ITEMS.tidefilter={n:'Water filter',w:3.6,d:3.6,h:5.1,out:1,sea:1,round:1,legs:1.5,glow:{at:[0,4.1,0],r:5.5,c:2,still:1,halo:1.5},mk:body,dyn};
return{COL,BALL,RING,PUMPS,IN,OUT,MOUTH}
})();
// the picture in the build menu leaves out the specks of the sea: they reach so far that the filter would look tiny
ROOMS.ITEMS.tidefilter.sample=g=>{
  const L=[];
  g.updateMatrixWorld(true);
  g.traverse(o=>{if(o.isMesh&&new THREE.Box3().setFromObject(o).max.z>4)L.push(o)});
  for(const o of L)o.parent.remove(o)
};
