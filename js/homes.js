/* Homes inside a tower: inner walls, frosted bedroom windows and sliding doors. One global: HOMEKIT.
   The first plan is `flats`: four apartments round the elevator of a wide floor. All four are the same quarter, turned.
   A quarter has x and z from 0 up, with the elevator at 0,0. x and z below about 1 are the hallway to the doors outside.
   Only shapes and sizes are here. Who can walk where, and when a door slides open, is in js/game/homes.js. */
const HOMEKIT=(()=>{
const PI=Math.PI,H=PI/2,S=Math.sin,C=Math.cos,{band}=SKYKIT;
const WALL='#ece8de',PEARL='#dfe6e5',INK='#1d3a48',AQUA='#7feee2',WARM='#ffdfa8',OAK='#b98350',MILK='#e4f1f0',PANEL='#f4f6f2',SEAM='#8fa3a8',TILE='#c3d8d6',BRASS='#dd9c48',FROST='#b4cac9';
const TOP=2.98,THICK=.12,GAP=1.15,TALL=2.2; // the ceiling, a wall, and how wide and high a doorway is
/* light: strips in the hallway ceiling, [x, z, width, depth]. mirror: the four quarters are mirrored, not turned, on a floor that is
   longer than it is wide. walls: [x, z, x, z, where along it the middle of its door is, which way that door slides (0: two halves, both ways)] */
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
  floors:[[2.5,4.8,2.48,2.68,TILE,15]],
  light:[[.72,7.4,.05,8.4],[7.4,.72,8.4,.05]]
};
// four bigger homes for the apartment tower: a wide living room, a second bathroom, and a corner by the glass to work or read in
const SUITES={
  mirror:1,
  walls:[
    [1.2,2.7,1.2,11.75],
    [2.7,1.2,16.75,1.2],
    [1.2,2.7,2.7,1.2,1.06,0],
    [1.2,3.4,3.8,3.4],             // the bathroom
    [3.8,3.4,3.8,6.2,2.1,-1],
    [1.2,6.2,5.6,6.2,3.5,-1],      // the first bedroom
    [5.6,6.2,5.6,11.1],
    [8.6,1.2,8.6,3.9],             // the big bedroom, and a bathroom of its own
    [8.6,3.9,11.2,3.9],
    [11.2,1.2,11.2,3.9,1.35,0],
    [11.2,3.9,11.2,6,1.05,0],
    [11.2,6,15.1,6]
  ],
  posts:[[1.2,2.7],[2.7,1.2]],
  milk:[[.106,.455],[1.2,1.496]],
  floors:[[2.5,4.8,2.48,2.68,TILE,15],[9.9,2.55,2.48,2.58,TILE,15]],
  light:[[.72,7.2,.05,8],[9.7,.72,12.8,.05]]
};
const PLANS={flats:FLATS,suites:SUITES};
// a point of quarter n, in the building's own space
const turn=(n,x,z,P)=>P&&P.mirror?[[x,z],[x,-z],[-x,-z],[-x,z]][n]:[[x,z],[z,-x],[-x,-z],[-z,x]][n];
const span=([x,z,a,b])=>({l:Math.hypot(a-x,b-z),a:Math.atan2(-(b-z),a-x)});

/* one wall in its own space: x along it from 0 to l. Both sides are finished */
function piece(k,a,b){
  const l=b-a,x=(a+b)/2;
  if(l<.02)return;
  k.bx(l,TOP,THICK,x,TOP/2,0,WALL,0,0,0,0,15);
  k.bx(l+.008,.13,THICK+.03,x,.065,0,INK,0,0,0,0,15);
  k.bx(l+.006,.012,THICK+.02,x,.142,0,AQUA,.9,0,0,0,5);
  k.bx(l,.09,THICK+.05,x,TOP-.045,0,PEARL,0,0,0,0,15);
  k.fine(()=>{
    // a slim rail, and joints so a long wall is not one flat sheet
    k.bx(l,.035,THICK+.025,x,1.02,0,PEARL,0,0,0,0,15);
    for(let q=a+1.2;q<b-.5;q+=1.2)k.bx(.012,1.8,THICK+.004,q,1.97,0,'#c9c6bd',0,0,0,0,15)
  })
}
// s: the outline of the floor, for the frosted glass
function walls(k,plan,s,glass){
  const P=PLANS[plan],far=t=>s.rho?s.rho((t%(PI*2)+PI*2)%(PI*2)):s.R,rim=t=>{const r=far(t);return[S(t)*r,C(t)*r]};
  if(!P)return;
  k.indoor=true;
  for(let n=0;n<4;n++){
    const to=(x,z)=>turn(n,x,z,P),flip=!P.mirror&&n%2;
    for(const w of P.walls){
      const A=to(w[0],w[1]),B=to(w[2],w[3]),{l:L,a}=span([...A,...B]),at=w[4];
      k.at(A[0],0,A[1],a,()=>{
        // a touch longer at both ends, so corners close
        const e=THICK/2-.005;
        // but never out through the glass: where there is no doorway, the outside wall is closer in
        let l=L;
        const pokes=q=>[-1,1].some(o=>{
          const x=A[0]+C(a)*q+S(a)*o*THICK/2,z=A[1]-S(a)*q+C(a)*o*THICK/2;
          return Math.hypot(x,z)>far(Math.atan2(x,z))-.07
        });
        while(l>1&&pokes(l+e))l-=.02;
        if(at==null)return piece(k,-e,l+e);
        piece(k,-e,at-GAP/2);
        piece(k,at+GAP/2,l+e);
        k.bx(GAP,TOP-TALL,THICK,at,(TOP+TALL)/2,0,WALL,0,0,0,0,15);
        for(const s of[-1,1])k.bx(.07,TALL,THICK+.07,at+s*(GAP/2+.01),TALL/2,0,OAK,0,0,0,0,29);
        k.bx(GAP+.16,.08,THICK+.07,at,TALL+.02,0,OAK,0,0,0,0,29);
        const front=w[0]==1.2&&w[2]==2.7;
        // the hallway is on the side of the elevator
        if(front)porch(k,n,at,Math.sign(-(A[0]+B[0])*S(a)-(A[1]+B[1])*C(a)));
        if(front)for(const s of[-1,1])k.bx(.7,.03,.03,at,TALL+.2,s*(THICK/2+.02),WARM,1,0,0,0,5)
      })
    }
    for(const[u,v]of P.posts){const[x,z]=to(u,v);k.cy(.1,.1,TOP,x,TOP/2,z,PEARL,0,14)}
    for(const[u,v,W,D,c,kd]of P.floors){
      const[x,z]=to(u,v),w=flip?D:W,d=flip?W:D;
      k.bx(w,.012,d,x,.006,z,c,0,0,0,0,kd);
      k.fine(()=>{
        for(let q=-w/2+.4;q<w/2;q+=.4)k.bx(.012,.002,d,x+q,.013,z,'#9fb9b7',0,0,0,0,15);
        for(let q=-d/2+.4;q<d/2;q+=.4)k.bx(w,.002,.012,x,.013,z+q,'#9fb9b7',0,0,0,0,15)
      })
    }
    // slim lights along the hallway ceiling
    for(const[u,v,w,d]of P.light){const[x,z]=to(u,v);k.bx(flip?d:w,.02,flip?w:d,x,TOP-.012,z,WARM,1.1,0,0,0,5)}
    // frosted glass up to well over your head, and a strip of clear sea above it
    if(!glass||glass=='clear')for(const[p,q]of P.milk){
      let[a,b]=[p,q].map(t=>{const[x,z]=to(S(t),C(t));return Math.atan2(x,z)});
      if(a>b)[a,b]=[b,a];
      if(b-a>PI)[a,b]=[b,a+PI*2];
      frost(k,Array.from({length:9},(_,i)=>{
        const t=a+(b-a)*i/8,[x,z]=rim(t),[x0,z0]=rim(t-.004),[x1,z1]=rim(t+.004),l=Math.hypot(x1-x0,z1-z0);
        return[x,z,-(z1-z0)/l,(x1-x0)/l,t*s.R]
      }))
    }
  }
  k.indoor=false
}
// frosted glass along a line of points on the outline
function frost(k,L,cuts=[]){
  k.add(band(L,[[-.05,.4],[-.05,2.42]],cuts),MILK,.16,null,15);
  k.add(band(L,[[-.09,2.42],[-.09,.4]],cuts),MILK,.34,null,15);
  k.add(band(L,[[-.03,2.42],[-.03,2.47],[-.12,2.47],[-.12,2.42],[-.03,2.42]].reverse(),cuts),PEARL,0,null,15)
}
/* One leaf of a sliding door, w wide, its middle at 0, the same from both sides. It slides into the wall, so nothing on it may stand out
   more than the wall is thick. `front`: half of a front door, dark wood with a tall slip of glass. Its handle is at the +x edge.
   Otherwise a door inside a home: oak, frosted glass above and two panels below */
function leaf(k,w,front){
  const wood=front?'#75492f':OAK,deep=front?'#5b3722':'#a06d42',H=TALL-.02,
    rail=(y,h)=>k.bx(w-.02,h,.052,0,y,0,wood,0,0,0,0,29),
    both=f=>{for(const s of[-1,1])f(s)};
  k.indoor=true;
  k.bx(w,H,.034,0,H/2,0,deep,0,0,0,0,29);
  if(front){
    const g=-.05,gw=.11;
    // the frame, and slim boards on the wide side
    rail(.09,.18);
    rail(H-.07,.14);
    k.bx(w/2+g-gw/2,H,.056,(g-gw/2-w/2)/2,H/2,0,wood,0,0,0,0,29);
    k.bx(w/2-g-gw/2,H,.056,(g+gw/2+w/2)/2,H/2,0,wood,0,0,0,0,29);
    both(s=>{
      k.bx(gw,H-.32,.01,g,H/2+.02,s*.018,FROST,.22,0,0,0,15);
      for(const x of[-1,1])k.bx(.012,H-.32,.014,g+x*(gw/2-.004),H/2+.02,s*.026,BRASS,0,0,0,0,2);
      k.bx(w-.03,.13,.006,0,.085,s*.029,BRASS,0,0,0,0,2);
      // a long bar to pull, on two feet
      k.bx(.03,1.05,.018,w/2-.085,1.2,s*.048,BRASS,0,0,0,0,2);
      k.fine(()=>{
        for(const y of[.8,1.6])k.cy(.009,.009,.024,w/2-.085,y,s*.038,BRASS,0,8,PI/2);
        for(let y=.62;y<H-.2;y+=.42)k.bx(gw,.012,.012,g,y,s*.024,BRASS,0,0,0,0,2);
        for(const x of[-.7,-.42])k.bx(.007,H-.34,.004,x*w/2,H/2+.02,s*.0275,deep,0,0,0,0,29)
      })
    })
  }else{
    for(const x of[-1,1])k.bx(.13,H,.056,x*(w/2-.065),H/2,0,wood,0,0,0,0,29);
    for(const[y,h]of[[.1,.2],[.98,.16],[H-.07,.14]])rail(y,h);
    k.bx(.1,.72,.052,0,.55,0,wood,0,0,0,0,29);
    both(s=>{
      const y=(1.06+H-.14)/2,h=H-.14-1.06;
      k.bx(w-.26,h,.01,0,y,s*.018,FROST,.05,0,0,0,15);
      k.bx(.026,.32,.016,w/2-.065,1.12,s*.048,BRASS,0,0,0,0,2);
      k.fine(()=>{
        for(const x of[-1,1])k.bx(.014,h,.012,x*(w-.26)/6,y,s*.022,wood,0,0,0,0,29);
        k.bx(w-.26,.014,.012,0,y+.12,s*.022,wood,0,0,0,0,29);
        for(const q of[1.01,1.23])k.cy(.008,.008,.022,w/2-.065,q,s*.037,BRASS,0,8,PI/2);
        // the raised middle of each lower panel
        for(const x of[-1,1])k.bx((w-.36)/2-.1,.54,.012,x*((w-.36)/4+.05),.55,s*.018,wood,0,0,0,0,29)
      })
    })
  }
  k.indoor=false
}
// the number of a home in brass strokes, about 20 cm tall. side: which side of the wall it is on
const DIGIT=[[[0,0,0,1]],[[-1,1,1,1],[1,1,1,.5],[1,.5,-1,.5],[-1,.5,-1,0],[-1,0,1,0]],[[-1,1,1,1],[1,1,1,0],[-1,.5,1,.5],[-1,0,1,0]],[[-1,1,-1,.4],[-1,.4,1,.4],[1,1,1,0]]];
function number(k,n,x,y,z,side){
  for(const[a,b,c,d]of DIGIT[n]){
    const l=Math.abs(c-a)*.05,h=Math.abs(d-b)*.19;
    k.bx(l+.022,h+.022,.014,x+side*(a+c)*.025,y+(b+d)*.095,z,BRASS,.12,0,0,0,2)
  }
}
/* what makes a front door one: a brass line round the frame, and in the hallway a slim lamp on each side and the number of the home */
function porch(k,n,at,out){
  const z=out*(THICK/2+.012),x=GAP/2+.27;
  for(const s of[-1,1]){
    k.bx(.05,.5,.03,at+s*x,1.75,z,BRASS,0,0,0,0,2);
    k.bx(.03,.44,.05,at+s*x,1.75,z+out*.012,WARM,1.1,0,0,0,5);
    k.bx(.016,TALL,THICK+.09,at+s*(GAP/2-.021),TALL/2,0,BRASS,0,0,0,0,2)
  }
  k.bx(GAP+.02,.016,THICK+.09,at,TALL-.016,0,BRASS,0,0,0,0,2);
  k.rb(.2,.32,.02,.03,at-out*x,1.27,z,INK,0,0,15);
  number(k,n,at-out*x,1.175,z+out*.014,out)
}
// every door leaf of a plan, in the building's own space: where it is shut, which way it slides and how far
function leaves(plan){
  const L=[];
  for(let n=0;n<4;n++)for(const w of PLANS[plan].walls){
    if(w[4]==null)continue;
    const{l}=span(w),c=(w[2]-w[0])/l,s=(w[3]-w[1])/l,[dx,dz]=turn(n,c,s,PLANS[plan]),halves=w[5]?[[0,w[5],GAP]]:[[-GAP/4,-1,.5],[GAP/4,1,.5]],
      mid=turn(n,w[0]+c*w[4],w[1]+s*w[4],PLANS[plan]);
    for(const[o,d,far]of halves)L.push({turn:d>0&&!w[5],x:mid[0]+dx*o,z:mid[1]+dz*o,dx:dx*d*far,dz:dz*d*far,mid,a:Math.atan2(-dz,dx),half:!w[5]})
  }
  return L
}
/* light gray panels all round, just outside the glass, so a floor reads as a solid building from afar. They run from one doorway to the next.
   `tall`: each has a tall window, frosted up to your chest and clear above it. Otherwise a round one */
/* B: where the bars outside stand, as [x, z]. The panels are laid out between them, so that no window has a bar across it. one: a single
   window in each space. Gives the seams between the panels, for the columns inside */
function portholes(k,L,cuts,tall,B=[],one=false){
  const T=THREE,P=L.slice(0,-1),N=P.length,shut=i=>{const a=P[i%N],b=P[(i+1)%N];return SKYKIT.inCut(cuts,(a[0]+b[0])/2,(a[1]+b[1])/2)},
    from=Math.max(0,P.findIndex((p,i)=>shut((i+N-1)%N)&&!shut(i))),runs=[];
  // the closest spot to a bar on the line r: how far off, how far along, and the piece of r it is on
  const spot=(r,D,[x,z])=>{
    let m=[9,0,0,x,z];
    for(let i=0;i<r.length-1;i++){
      const a=r[i],u=r[i+1][0]-a[0],v=r[i+1][1]-a[1],l=u*u+v*v||1,q=Math.min(1,Math.max(0,((x-a[0])*u+(z-a[1])*v)/l)),X=a[0]+u*q,Z=a[1]+v*q,d=Math.hypot(x-X,z-Z);
      if(d<m[0])m=[d,D[i]+(D[i+1]-D[i])*q,i,X,Z]
    }
    return m
  },long=r=>{
    const D=[0];
    r.slice(1).forEach((p,i)=>D.push(D[i]+Math.hypot(p[0]-r[i][0],p[1]-r[i][1])));
    return D
  },seams=[];
  let R=null;
  for(let q=0;q<N;q++){
    const i=from+q;
    if(shut(i)){R=null;continue}
    if(!R)runs.push(R=[P[i%N]]);
    R.push(P[(i+1)%N])
  }
  if(B.length&&runs.length==1&&runs[0].length>N){ // no doorway at all: begin at a bar, or the window on the seam would be cut in half
    const r=runs[0],[,,i,x,z]=spot(r,long(r),B[0]);
    runs[0]=[[x,z],...r.slice(i+1),...r.slice(1,i+1),[x,z]].filter((p,j,A)=>!j||Math.hypot(p[0]-A[j-1][0],p[1]-A[j-1][1])>1e-3)
  }
  for(const r of runs){
    const D=long(r),all=D[D.length-1],at=l=>{
      let i=0;
      while(i<D.length-2&&D[i+1]<l)i++;
      const q=Math.min(1,(l-D[i])/((D[i+1]-D[i])||1)),a=r[i],b=r[i+1];
      return[a[0]+(b[0]-a[0])*q,a[1]+(b[1]-a[1])*q]
    };
    // where the outline bends (it does beside every doorway) a flat panel would stand off the sill, so it is cut into narrower ones
    const cut=(p,q)=>{
      const a=at(p),b=at(q),l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;
      let far=0;
      for(let i=1;i<8;i++){
        const c=at(p+(q-p)*i/8),d=((c[1]-a[1])*(b[0]-a[0])-(c[0]-a[0])*(b[1]-a[1]))/l;
        far=Math.max(far,d>0?d*.15:-d,d>0?-d:d) // how far it bends in, or a sixth of how far out
      }
      if(far<=.03||q-p<=.3)return[[p,q]];
      if(one&&q-p>2.6)return[...cut(p,p*.75+q*.25),...cut(p*.75+q*.25,p*.25+q*.75),...cut(p*.25+q*.75,q)]; // keep one in the middle
      return[...cut(p,(p+q)/2),...cut((p+q)/2,q)]
    };
    const M=[0,...B.map(b=>spot(r,D,b)).filter(m=>m[0]<1&&m[1]>.25&&m[1]<all-.25).map(m=>m[1]).sort((a,b)=>a-b),all],W=[];
    for(let i=0;i<M.length-1;i++){
      const l=M[i+1]-M[i],n=one&&B.length?1:Math.max(1,Math.round(l/2.05));
      for(let j=0;j<n;j++)W.push(...cut(M[i]+l*j/n,M[i]+l*(j+1)/n));
      seams.push(...Array.from({length:n},(_,j)=>at(M[i]+l*j/n)))
    }
    for(const[p,q]of W){
      const a=at(p),b=at(q),w=Math.hypot(b[0]-a[0],b[1]-a[1]),s=new T.Shape,o=new T.Path;
      // the outline runs so that out is to the left of where it goes
      const nx=-(b[1]-a[1])/w,nz=(b[0]-a[0])/w,x=(a[0]+b[0])/2-nx*.02,z=(a[1]+b[1])/2-nz*.02,y=Math.atan2(nx,nz);
      s.moveTo(-w/2-.01,.38);
      s.lineTo(w/2+.01,.38);
      s.lineTo(w/2+.01,3);
      s.lineTo(-w/2-.01,3);
      s.closePath();
      const hole=w>1.3,e=Math.min(.42,w*.2);
      if(hole){
        if(tall){
          const c=.16;
          o.moveTo(-e+c,.62);
          o.absarc(-e+c,.62+c,c,-PI/2,-PI,true);
          o.absarc(-e+c,2.7-c,c,PI,PI/2,true);
          o.absarc(e-c,2.7-c,c,PI/2,0,true);
          o.absarc(e-c,.62+c,c,0,-PI/2,true)
        }else o.absarc(0,1.62,.5,0,PI*2,true);
        s.holes.push(o)
      }
      const g=new T.ShapeGeometry(s,tall?3:12),h=g.clone();
      k.indoor=true;
      k.add(g,WALL,0,k.m(x-nx*.05,0,z-nz*.05,0,y+PI),15);
      k.indoor=false;
      k.add(h,PANEL,.06,k.m(x+nx*.03,0,z+nz*.03,0,y),0);
      if(hole&&tall)k.at(x,0,z,y,()=>{
        // the frame, the frosted part, and a seam beside each panel
        for(const q of[-1,1])k.bx(.05,2.08,.12,q*(e+.01),1.66,.03,PEARL,0,0,0,0,0);
        // from outside it glows warm, so the building looks lived in at night
        k.bx(e*2,.72,.02,0,.98,-.03,MILK,.3,0,0,0,15);
        k.add(new T.PlaneGeometry(e*2,.72),WARM,.5,k.m(0,.98,-.012),5);
        k.fine(()=>{
          for(const q of[.62,1.35,2.7])k.bx(e*2+.07,.05,.1,0,q,.02,PEARL,0,0,0,0,0);
          k.bx(.03,2.5,.03,w/2,1.67,.035,SEAM,0,0,0,0,2)
        })
      });
      else if(hole)k.at(x,0,z,y,()=>{
        k.to(.54,.085,0,1.62,.02,PEARL,0,0,0,PI*2,28);
        k.fine(()=>k.to(.52,.018,0,1.62,-.07,WARM,1,0,0,Math.PI*2,28))
      })
    }
  }
  return seams
}
return{PLANS,GAP,THICK,turn,walls,frost,portholes,leaf,leaves}
})();
