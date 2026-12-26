/* Homes inside a tower: inner walls, frosted bedroom windows and sliding doors. One global: HOMEKIT.
   The first plan is `flats`: four apartments round the elevator of a wide floor. All four are the same quarter, turned.
   A quarter has x and z from 0 up, with the elevator at 0,0. x and z below about 1 are the hallway to the doors outside.
   Only shapes and sizes are here. Who can walk where, and when a door slides open, is in js/game/homes.js. */
const HOMEKIT=(()=>{
const PI=Math.PI,H=PI/2,S=Math.sin,C=Math.cos,{band}=SKYKIT;
const WALL='#ece8de',PEARL='#dfe6e5',INK='#1d3a48',AQUA='#7feee2',WARM='#ffdfa8',OAK='#b98350',MILK='#e4f1f0',TILE='#c3d8d6';
const TOP=2.98,THICK=.12,GAP=1.15,TALL=2.2; // the ceiling, a wall, and how wide and high a doorway is
/* walls: [x, z, x, z, where along it the middle of its door is, which way that door slides (0: two halves, both ways)] */
const FLATS={
  walls:[
    [1.2,2.7,1.2,12.2],            // along the hallway
    [2.7,1.2,12.2,1.2],
    [1.2,2.7,2.7,1.2,1.06,0],      // the front door, on the lobby
    [1.2,3.4,3.8,3.4],             // the bathroom
    [3.8,3.4,3.8,6.2,2.1,-1],
    [1.2,6.2,5.6,6.2,3.5,-1],      // the big bedroom
    [5.6,6.2,5.6,10.88],
    [6.8,1.2,6.8,5.6,3.6,-1],      // the second bedroom
    [6.8,5.6,10.88,5.6]
  ],
  posts:[[1.2,2.7],[2.7,1.2]],
  // frosted glass, from angle to angle: the bedrooms. The living room between them keeps its view
  milk:[[.103,.475],[1.096,1.468]],
  // floors of another kind: [x, z, width, depth, color, kind]
  floors:[[2.5,4.8,2.48,2.68,TILE,15]]
};
const PLANS={flats:FLATS};
// a point of quarter n, in the building's own space
const turn=(n,x,z)=>[[x,z],[z,-x],[-x,-z],[-z,x]][n];
const span=([x,z,a,b])=>({l:Math.hypot(a-x,b-z),a:Math.atan2(-(b-z),a-x)});

/* one wall in its own space: x along it from 0 to l. Both sides are finished */
function piece(k,a,b){
  const l=b-a,x=(a+b)/2;
  if(l<.02)return;
  k.bx(l,TOP,THICK,x,TOP/2,0,WALL,0,0,0,0,15);
  k.bx(l,.13,THICK+.03,x,.065,0,INK,0,0,0,0,15);
  k.bx(l,.012,THICK+.02,x,.142,0,AQUA,.9,0,0,0,5);
  k.bx(l,.09,THICK+.05,x,TOP-.045,0,PEARL,0,0,0,0,15);
  k.fine(()=>{
    // a slim rail, and joints so a long wall is not one flat sheet
    k.bx(l,.035,THICK+.025,x,1.02,0,PEARL,0,0,0,0,15);
    for(let q=a+1.2;q<b-.5;q+=1.2)k.bx(.012,1.8,THICK+.004,q,1.97,0,'#c9c6bd',0,0,0,0,15)
  })
}
function walls(k,plan,R){
  const P=PLANS[plan];
  if(!P)return;
  for(let n=0;n<4;n++)k.at(0,0,0,n*H,()=>{
    k.indoor=true;
    for(const[x,z]of P.posts)k.cy(.1,.1,TOP,x,TOP/2,z,PEARL,0,14);
    for(const w of P.walls){
      const{l,a}=span(w),at=w[4];
      k.at(w[0],0,w[1],a,()=>{
        if(at==null)return piece(k,0,l);
        piece(k,0,at-GAP/2);
        piece(k,at+GAP/2,l);
        k.bx(GAP,TOP-TALL,THICK,at,(TOP+TALL)/2,0,WALL,0,0,0,0,15);
        for(const s of[-1,1])k.bx(.07,TALL,THICK+.07,at+s*(GAP/2+.01),TALL/2,0,OAK,0,0,0,0,29);
        k.bx(GAP+.16,.08,THICK+.07,at,TALL+.02,0,OAK,0,0,0,0,29);
        if(!w[5])for(const s of[-1,1])k.bx(.7,.03,.03,at,TALL+.2,s*(THICK/2+.02),WARM,1,0,0,0,5)
      })
    }
    for(const[x,z,w,d,c,kd]of P.floors){
      k.bx(w,.012,d,x,.006,z,c,0,0,0,0,kd);
      k.fine(()=>{
        for(let q=-w/2+.4;q<w/2;q+=.4)k.bx(.012,.002,d,x+q,.013,z,'#9fb9b7',0,0,0,0,15);
        for(let q=-d/2+.4;q<d/2;q+=.4)k.bx(w,.002,.012,x,.013,z+q,'#9fb9b7',0,0,0,0,15)
      })
    }
    // two slim lights along the hallway ceiling
    for(const s of[-1,1])k.bx(.05,.02,8.4,s*.72,TOP-.012,7.4,WARM,1.1,0,0,0,5);
    // frosted glass up to well over your head, and a strip of clear sea above it
    for(const[a,b]of P.milk){
      const L=Array.from({length:9},(_,i)=>{const t=a+(b-a)*i/8;return[S(t)*R,C(t)*R,S(t),C(t),t*R]});
      k.add(band(L,[[-.05,.4],[-.05,2.42]]),MILK,.16,null,15);
      k.add(band(L,[[-.09,2.42],[-.09,.4]]),MILK,.34,null,15);
      k.add(band(L,[[-.03,2.42],[-.03,2.47],[-.12,2.47],[-.12,2.42],[-.03,2.42]].reverse()),PEARL,0,null,15)
    }
    k.indoor=false
  })
}
// one leaf of a sliding door, w wide, its middle at 0
function leaf(k,w){
  k.indoor=true;
  k.bx(w,TALL-.02,.05,0,TALL/2,0,OAK,0,0,0,0,29);
  for(const s of[-1,1]){
    k.bx(w*.7,.5,.012,0,1.72,s*.026,MILK,.04,0,0,0,15);
    k.bx(.03,.5,.03,w*.36,1.05,s*.035,PEARL,0,0,0,0,2)
  }
  k.indoor=false
}
// every door leaf of a plan, in the building's own space: where it is shut, which way it slides and how far
function leaves(plan){
  const L=[];
  for(let n=0;n<4;n++)for(const w of PLANS[plan].walls){
    if(w[4]==null)continue;
    const{l}=span(w),c=(w[2]-w[0])/l,s=(w[3]-w[1])/l,[dx,dz]=turn(n,c,s),halves=w[5]?[[0,w[5],GAP]]:[[-GAP/4,-1,.5],[GAP/4,1,.5]],
      mid=turn(n,w[0]+c*w[4],w[1]+s*w[4]);
    for(const[o,d,far]of halves)L.push({x:mid[0]+dx*o,z:mid[1]+dz*o,dx:dx*d*far,dz:dz*d*far,mid,a:Math.atan2(-dz,dx),half:!w[5]})
  }
  return L
}
return{PLANS,GAP,THICK,turn,walls,leaf,leaves}
})();
