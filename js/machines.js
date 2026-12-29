/* The two machines that keep a base alive: the oxygen generator and the water filter. One global: MACHINES.
   Both are pearl cabinets with glass in front, so you can see what they do. Everything that moves runs in a loop and is one mesh each.
   Their sizes are the same as before, so they still fit where old saves have them. The rules live in js/game/life.js. */
const MACHINES=(()=>{
const T=THREE,PI=Math.PI,H=PI/2,TAU=PI*2,S=Math.sin,C=Math.cos;
const {ITEMS}=ROOMS,{hash}=MODELS;
const PEARL='#cdd7d6',HEAD='#92a4a8',SHADE='#c3cfcf',INK='#17303b',STEEL='#aebcc0',BRASS='#dd9c48',CORAL='#ff7a4d',AQUA='#7feee2',SCREEN='#07323a',LEAF='#6fdc7c',DEEP='#2aa7e0',CLEAR='#8fe4ff';

// a steel cap or foot for a glass tube, with a dark seal towards the glass (up: 1 when the glass is above it)
function collar(k,x,y,z,r,up){
  k.la([[0,-.05],[r+.035,-.05],[r+.05,-.035],[r+.05,.02],[r+.035,.035],[0,.035]],x,y,z,STEEL,0,30,2);
  k.cy(r+.02,r+.02,.03,x,y+up*.045,z,INK,0,30)
}
const tube=(k,x,y,z,r,h)=>k.gl(new T.CylinderGeometry(r,r,h,30,1,true),k.m(x,y+h/2,z));
// a soft glow in the water, without the bulb that `lamp` adds
const glow=(k,x,y,z,size)=>k.lamps.push([...new T.Vector3(x,y,z).applyMatrix4(k.o),CLEAR,size]);
// a low plinth on a dark recess, with a line of light under its edge
function foot(k,w,d){
  k.rb(w-.12,.09,d-.12,.03,0,.045,0,INK);
  k.bx(w-.09,.014,d-.09,0,.092,0,AQUA,.95,0,0,0,5);
  k.rb(w,.12,d,.05,0,.16,0,PEARL,0,0,15)
}
// a screen in a dark frame, leaning back a little: bars, and a line that says all is well
function screen(k,x,y,z,w,h,c){
  k.rb(w,h,.05,.022,x,y,z,INK,0,0,21);
  k.bx(w-.05,h-.05,.01,x,y,z+.024,SCREEN,.5,0,0,0,5);
  k.fine(()=>{
    const n=6,s=(w-.12)/n;
    for(let i=0;i<n;i++){const q=(h-.13)*(.35+.65*hash(i,n+w));k.bx(s*.55,q,.006,x-w/2+.06+s*(i+.5),y-h/2+.075+q/2,z+.031,i==n-1?BRASS:c,1,0,0,0,5)}
    k.bx(w-.12,.01,.006,x,y-h/2+.055,z+.031,c,.9,0,0,0,5)
  })
}
// a round gauge that faces you
function gauge(k,x,y,z,r,a){
  k.cy(r,r,.03,x,y,z,INK,0,24,H);
  k.to(r,r*.16,x,y,z+.015,STEEL,0,0,0,TAU,24);
  k.fine(()=>{
    k.cy(r*.86,r*.86,.006,x,y,z+.017,'#f4f6f2',.12,24,H);
    for(let i=0;i<7;i++){const q=-2.2+i*.73;k.bx(.006,r*.2,.004,x+S(q)*r*.66,y+C(q)*r*.66,z+.022,i>4?CORAL:INK,0,0,0,0,0)}
    k.st([x,y,z+.026],[x+S(a)*r*.6,y+C(a)*r*.6,z+.026],.006,CORAL,5);
    k.sp(r*.12,x,y,z+.026,INK,0,1,1,.6,8)
  })
}
// a hand wheel that faces you
function wheel(k,x,y,z,r,c){
  k.to(r,r*.17,x,y,z,c,0,0,0,TAU,20);
  k.fine(()=>{
    for(let i=0;i<3;i++){const a=i/3*TAU;k.st([x,y,z],[x+S(a)*r,y+C(a)*r,z],r*.1,c,6)}
    k.cy(r*.26,r*.26,.03,x,y,z,STEEL,0,12,H)
  })
}
/* bubbles that climb a tube for ever. The pattern repeats every `gap`, so moving it up by less than that and back again never shows.
   The highest and lowest ones stay behind the steel ends */
function rise(k,x,z,r,y0,y1,gap,n,c,big){
  for(let y=y0;y<y1-gap+.001;y+=gap)for(let i=0;i<n;i++){
    const a=i*2.4+1,q=r*(.35+.6*hash(i,3));
    k.sp(big*(.55+.6*hash(i,8)),x+S(a)*q,y+gap*(i+.5)/n,z+C(a)*q,c,.75,1,1,1,8)
  }
}

/* ---- the oxygen generator: seawater goes in below, a glowing coil splits it, and air climbs out of the glass ---- */
const O={x:.58,r:.235,z:.1,y0:.98,y1:1.86,fan:[0,.6,.405]};
ITEMS.oxygen={n:'Oxygen generator',w:1.8,d:1.15,h:2.3,out:1,mk(k){
  foot(k,1.8,1.15);
  // the body, with a bay in the middle for the glass
  k.rb(1.66,.72,.86,.1,0,.57,-.06,PEARL,0,0,15);
  for(const s of[-1,1]){
    k.rb(.46,1.24,.8,.13,s*O.x,1.5,-.08,'#afbec0',0,0,15);
    // a dark stripe up the front of each side with a slim light in it
    k.rb(.17,1.02,.03,.014,s*O.x,1.5,.32,INK,0,0,21);
    k.bx(.022,.9,.012,s*(O.x-.052),1.5,.336,AQUA,.95,0,0,0,5)
  }
  k.rb(.8,1.16,.16,.05,0,1.46,-.36,SHADE,0,0,15);
  // the head over it all, and a round chimney the air leaves by
  k.rb(1.68,.18,.9,.085,0,2.13,-.06,HEAD,0,0,15);
  k.bx(1.36,.016,.012,0,2.045,.392,AQUA,.95,0,0,0,5);
  k.la([[.25,2.2],[.25,2.235],[.23,2.25],[.19,2.25],[.19,2.226],[0,2.226]],0,0,-.06,STEEL,0,30,2);
  // the glass: a glowing heart with a brass coil round it
  collar(k,0,O.y0-.04,O.z,O.r,1);
  collar(k,0,O.y1+.04,O.z,O.r,-1);
  tube(k,0,O.y0,O.z,O.r,O.y1-O.y0);
  k.cy(.055,.055,O.y1-O.y0,0,(O.y0+O.y1)/2,O.z,CLEAR,1.15,16);
  k.pipe(Array.from({length:41},(_,i)=>{const a=i/40*TAU*5;return[S(a)*.12,O.y0+.05+i/40*(O.y1-O.y0-.1),O.z+C(a)*.12]}),.012,BRASS);
  for(const s of[-1,1]){
    k.pipe([[s*.21,O.y1+.04,O.z],[s*.33,O.y1+.04,O.z],[s*.37,O.y1+.04,O.z-.1]],.03,STEEL);
    k.pipe([[s*.21,O.y0-.04,O.z],[s*.33,O.y0-.04,O.z],[s*.37,O.y0-.04,O.z-.1]],.03,CORAL)
  }
  // the filter in front that has to be cleaned now and then. The fan sits in it
  const[fx,fy,fz]=O.fan;
  k.cy(.27,.27,.1,fx,fy,fz-.045,INK,0,34,H);
  k.to(.27,.035,fx,fy,fz+.02,STEEL,0,0,0,TAU,36);
  k.to(.225,.012,fx,fy,fz+.02,AQUA,.9,0,0,TAU,36);
  screen(k,-O.x,.66,.385,.36,.25,AQUA);
  gauge(k,O.x-.085,.7,.39,.075,.7);
  gauge(k,O.x+.095,.7,.39,.075,-.5);
  k.sign('O2',.2,O.x,.51,.386,0,'#ffffff','#0b6f86');
  k.fine(()=>{
    // a guard over the fan, screws, seams and cooling slots
    for(const r of[.09,.16])k.to(r,.006,fx,fy,fz+.045,STEEL,0,0,0,TAU,28);
    for(let i=0;i<8;i++){const a=i/8*TAU;k.st([fx+S(a)*.05,fy+C(a)*.05,fz+.045],[fx+S(a)*.25,fy+C(a)*.25,fz+.04],.005,STEEL,4)}
    for(const s of[-1,1]){
      for(let i=0;i<7;i++)k.bx(.012,.03,.4,s*(O.x+.231),1.2+i*.09,-.08,INK,0,0,0,0,0);
      for(let i=0;i<8;i++)k.bx(.045,.01,.008,s*(O.x-.052)+.055,1.1+i*.114,.337,i%2?SHADE:AQUA,i%2?0:.7,0,0,0,5);
      for(const y of[.32,.86])k.cy(.014,.014,.012,s*.7,y,.374,STEEL,0,8,H)
    }
    k.bx(1.38,.006,.006,0,.9,.371,SHADE);
    for(let i=0;i<9;i++)k.bx(.045,.012,.3,-.32+i*.08,2.222,-.4+.02,INK);
    k.rb(.2,.075,.012,.006,-O.x,.44,.374,LEAF,0,.12,15)
  });
  glow(k,0,1.42,O.z,1.7)
},dyn:[{mk(k){
  // the blades, round the middle of the vent
  const[x,y,z]=O.fan;
  for(let i=0;i<7;i++){const a=i/7*TAU;k.add(new T.BoxGeometry(.075,.17,.012),SHADE,0,k.m(x+S(a)*.12,y+C(a)*.12,z,0,0,-a).multiply(k.m(0,0,0,0,.5)))}
  k.sp(.045,x,y,z+.02,CORAL,0,1,1,.7,14)
},an(o,t){
  const a=t*5,y=O.fan[1];
  o.rotation.z=a;
  o.position.set(S(a)*y,y-C(a)*y,0)
}},{mk(k){rise(k,0,O.z,O.r-.03,O.y0-.06,O.y1+.02,.22,5,'#f2ffff',.026)},an(o,t){o.position.y=t*.32%.22}}]};

/* ---- the water filter: three glasses, from the sea to a clean cup. Sand and gravel, then charcoal, then clear water ---- */
const W={x:[-.46,0,.46],r:.17,z:.02,y0:1.08,y1:1.74};
// one layer in a glass, with a slightly domed top
const layer=(k,x,y,h,c,g=0,kd=0)=>k.la([[0,0],[W.r-.018,0],[W.r-.018,h-.015],[W.r*.6,h+.004],[0,h+.01]],x,y,W.z,c,g,26,kd);
ITEMS.filter={n:'Water filter',w:1.5,d:.95,h:2.1,out:1,stop:1,mk(k){
  const{r,z,y0,y1}=W,mid=(y0+y1)/2;
  foot(k,1.5,.95);
  k.rb(1.4,.78,.76,.1,0,.6,-.04,PEARL,0,0,15);
  // the back the glasses stand against, and the shelf over them
  k.rb(1.36,.98,.12,.05,0,1.45,-.3,SHADE,0,0,15);
  k.rb(1.42,.17,.66,.08,0,1.94,-.05,HEAD,0,0,15);
  k.bx(1.16,.016,.012,0,1.862,.272,AQUA,.95,0,0,0,5);
  W.x.forEach((x,i)=>{
    collar(k,x,y0-.04,z,r,1);
    collar(k,x,y1+.04,z,r,-1);
    tube(k,x,y0,z,r,y1-y0);
    k.bx(.22,.5,.012,x,mid,-.236,i==2?CLEAR:i?SHADE:DEEP,.55,0,0,0,5)
  });
  // the first: murky water over sand and gravel
  layer(k,W.x[0],y0,.13,'#7d8b8c',0,8);
  layer(k,W.x[0],y0+.13,.17,'#dcc48e',0,7);
  k.cy(r-.03,r-.03,.27,W.x[0],y0+.44,z,'#4f9d8e',.35,26);
  // the second: charcoal between two sheets of mesh
  layer(k,W.x[1],y0+.03,.34,'#2b3236',0,8);
  k.cy(r-.03,r-.03,.2,W.x[1],y0+.49,z,'#58b9cf',.4,26);
  for(const y of[.02,.385])k.cy(r-.012,r-.012,.014,W.x[1],y0+y,z,BRASS,0,26);
  // the third: clean water
  k.cy(r-.035,r-.035,.56,W.x[2],y0+.28,z,DEEP,.62,26);
  k.cy(r-.035,r-.035,.012,W.x[2],y0+.565,z,'#d8f8ff',.9,26);
  // from the top of one glass to the foot of the next
  for(let i=0;i<2;i++){
    const a=W.x[i],b=W.x[i+1],m=(a+b)/2;
    k.pipe([[a+.14,y1+.04,z],[m-.02,y1+.03,z+.03],[m,mid,z+.05],[m+.02,y0-.03,z+.03],[b-.14,y0-.04,z]],.024,i?STEEL:BRASS)
  }
  // seawater comes in at the side
  k.pipe([[-.71,.36,-.12],[-.735,.7,-.14],[-.73,1.2,-.14],[-.66,y1+.02,-.06],[-.6,y1+.04,z]],.034,CORAL);
  // where you drink: a lit niche with a tap, a cup and a drain
  const nx=.33,ny=.6;
  k.rb(.46,.52,.03,.014,nx,ny,.342,INK,0,0,21);
  k.bx(.39,.45,.01,nx,ny,.356,'#0d4654',.18,0,0,0,15);
  k.bx(.3,.012,.02,nx,ny+.215,.366,CLEAR,1.1,0,0,0,5);
  k.pipe([[nx,ny+.15,.35],[nx,ny+.16,.41],[nx,ny+.13,.435],[nx,ny+.08,.435]],.018,STEEL);
  k.rb(.42,.03,.14,.012,nx,ny-.235,.405,STEEL,0,0,2);
  k.la([[0,0],[.036,0],[.045,.1],[.04,.1],[.033,.012],[0,.012]],nx,ny-.22,.42,CORAL,0,20,21);
  screen(k,-.36,.74,.345,.42,.24,CLEAR);
  gauge(k,-.48,.46,.35,.075,.3);
  wheel(k,-.24,.46,.4,.075,CORAL);
  k.fine(()=>{
    // pebbles on the gravel, bits of charcoal, drain slots and screws
    for(let i=0;i<12;i++){const a=i*2.4,q=r*(.75+.12*hash(i,1));k.sp(.018+.014*hash(i,2),W.x[0]+S(a)*q,y0+.02+hash(i,4)*.1,z+C(a)*q,['#a9b3b1','#6d7a7c','#c9b9a0'][i%3],0,1,.75,1,7)}
    for(let i=0;i<14;i++){const a=i*2.4,q=r*.84;k.sp(.02+.012*hash(i,5),W.x[1]+S(a)*q,y0+.06+hash(i,6)*.27,z+C(a)*q,i%4?'#20272b':'#444e53',0,1,.8,1,6)}
    for(let i=0;i<5;i++)k.bx(.3,.004,.01,nx,ny-.218,.352+i*.024,INK);
    k.cy(.032,.032,.004,nx,ny-.135,.42,CLEAR,.5,16);
    k.st([-.24,.46,.33],[-.24,.46,.4],.016,STEEL,8);
    for(const x of[-.58,.585])for(const y of[.3,.9])k.cy(.013,.013,.012,x,y,.345,STEEL,0,8,H);
    for(let i=0;i<6;i++)k.bx(.012,.03,.34,.702,.5+i*.075,-.05,INK);
    W.x.forEach((x,i)=>{for(let q=0;q<=i;q++)k.cy(.012,.012,.008,x-i*.018+q*.036,1.94,.284,i==2?LEAF:AQUA,.95,10,H)})
  });
  glow(k,W.x[2],mid,z,1.2)
},dyn:[{mk(k){rise(k,W.x[2],W.z,W.r-.045,W.y0-.05,W.y0+.6,.13,3,'#f2ffff',.017);rise(k,W.x[0],W.z,W.r-.03,W.y0+.29,W.y0+.76,.13,1,'#c8efe2',.015)},an(o,t){o.position.y=t*.14%.13}}]};
return{}
})();
