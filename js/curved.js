/* Furniture for round rooms: it stands with its back against a curved wall and follows it. One global: CURVEKIT.
   Everything is drawn straight, facing +z, with its back at -D/2. `curl` then bends it: long triangles are cut up first, so nothing
   has a corner where the wall has none. What must keep its own shape (a screen, a mug, a chair) goes through `put`, which only moves and turns it.
   - Each piece has a few versions, one for each kind of wall (WALLS): the small dome, the dome, the large dome and round towers, the widest
     towers, and a flat wall. Only the one for the ordinary dome is in the build list. The one that fits is picked while you aim
     (js/game/curved.js), and is an item of its own in a save: `csofa` is the dome's, `csofaS` the small dome's.
   - ITEMS[t].bend says which piece and which wall it is. ITEMS[t].arc and .pts tell the rest of the game where it stands (inRect in standing.js).
   - Never change the name, W or D of a piece here once it is live, or saved rooms end up with things inside each other. */
const CURVEKIT=(()=>{
const T=THREE,PI=Math.PI,TAU=PI*2,S=Math.sin,C=Math.cos,{hash}=MODELS,{ITEMS,leaf}=ROOMS;
const{soft,cloth,board,trim,cooker,basin,pan,kettle,TV}=FURNITURE,{pillow,post,mug,pot,books,candle,handle,edgePipe,bedding,topThings,holedTop}=FURNITURE.bits;
const OAK='#c0925f',WALNUT='#75503a',BIRCH='#dcc39c',CREAM='#efe7d8',OAT='#d6c6ab',CLAY='#c65f3f',OCHRE='#dba441',SAGE='#7d9a83',PINE='#446b5c',
  FRONTS='#527b6b',NAVY='#2d485c',BLUSH='#dda491',INK='#2a363c',BRASS='#d0a556',STEEL='#a9b6ba',WHITE='#f1f0ea',GLOW='#ffdfa8',TERRA='#c9714d',
  STONE='#d9d6cc',SOIL='#4a3022',DEEP='#3c6472';
const WOOD=29,CLOTH=17,SATIN=0,METAL=2;
// how far the back of a piece is from the middle of the room. 0 is a flat wall
const WALLS={S:2.16,'':4.36,L:6.85,W:11.95,F:0};

/* ---------- bending ---------- */
// from drawing space to where it really is: x, z and the turn
function spot(o,x,z){
  if(!o.R)return[x,z,0];
  const c=o.R-o.D/2,a=x/o.R,r=c-z;
  return[r*S(a),c-r*C(a),-a]
}
// and back
function flat(o,x,z){
  if(!o.R)return[x,z];
  const c=o.R-o.D/2,r=Math.hypot(x,c-z);
  return[Math.atan2(x,c-z)*o.R,c-r]
}
const put=(k,o,x,y,z,f,ry=0)=>{
  const[X,Z,r]=spot(o,x,z);
  k.at(X,y,Z,r+ry,f)
};
// cuts triangles that reach too far along the wall in two, always in the middle of an edge, so neighbours still meet
function cut(b,from,most){
  const I=b.i.splice(from),mid=new Map,W=[['p',3],['n',3],['c',3],['m',3],['u',2]];
  const half=(i,j)=>{
    const key=i<j?i+','+j:j+','+i;
    let v=mid.get(key);
    if(v==null){
      v=b.p.length/3;
      for(const[q,n]of W)for(let a=0;a<n;a++)b[q].push((b[q][i*n+a]+b[q][j*n+a])/2);
      mid.set(key,v)
    }
    return v
  };
  const todo=[];
  for(let q=0;q<I.length;q+=3){
    todo.push([I[q],I[q+1],I[q+2]]);
    while(todo.length){
      const t=todo.pop(),l=[0,1,2].map(e=>Math.abs(b.p[t[e]*3]-b.p[t[(e+1)%3]*3])),e=l.indexOf(Math.max(...l));
      if(l[e]<=most){b.i.push(...t);continue}
      const[A,B,D]=[t[e],t[(e+1)%3],t[(e+2)%3]],m=half(A,B);
      todo.push([A,m,D],[m,B,D])
    }
  }
}
function curl(k,o,f){
  const L=[k.A,k.B],from=L.map(b=>[b.p.length,b.i.length]);
  f();
  if(!o.R)return;
  L.forEach((b,j)=>{
    // never more than 3 mm off the true curve
    cut(b,from[j][1],Math.sqrt(8*o.R*.003));
    const{p,n}=b;
    for(let i=from[j][0];i<p.length;i+=3){
      const[x,z,r]=spot(o,p[i],p[i+2]),c=C(r),s=S(r),u=n[i],w=n[i+2];
      p[i]=x;
      p[i+2]=z;
      n[i]=u*c+w*s;
      n[i+2]=w*c-u*s
    }
  })
}

/* ---------- parts ---------- */
// a padded back made of upright rolls, which show off the curve
function rolls(k,x0,x1,y,h,z,c,q=.215,d=.17,rx=-.07){
  const n=Math.max(2,Math.round((x1-x0)/q)),w=(x1-x0)/n;
  for(let i=0;i<n;i++)soft(k,w-.004,h,d,x0+w*(i+.5),y,z,c,{r:Math.min(.075,w*.36),puff:0,belly:.06,rx,n:2})
}
function couch(k,o,n,q){
  const{W,D}=o,zb=-D/2,iw=W-.34,cw=iw/n;
  curl(k,o,()=>{
    board(k,W-.16,.1,D-.2,0,.06,-.01,WALNUT,WOOD,.03);
    soft(k,W-.03,.24,D-.06,0,.23,0,q.c,{r:.07,puff:0});
    rolls(k,-W/2+.02,W/2-.02,.6,.56,zb+.12,q.c);
    for(const s of[-1,1])soft(k,.17,.3,D-.16,s*(W/2-.095),.42,.03,q.c,{r:.075,puff:.012,n:3});
    for(let i=0;i<n;i++){
      const x=-iw/2+cw*(i+.5);
      soft(k,cw-.012,.17,D-.32,x,.43,.12,q.s,{r:.06,puff:.028,n:4});
      k.fine(()=>edgePipe(k,cw-.012,D-.32,x,.48,.12,q.p))
    }
  });
  // cushions, some with a second one leaning on it
  const P=(x,s,c,z=-.06,t=0)=>put(k,o,x,.68,z,()=>pillow(k,s,s*.94,0,0,0,c,{rx:PI/2-.42,ry:t}));
  P(-W/2+.42,.4,q.a,-.06,.24);
  P(W/2-.42,.4,q.b,-.06,-.26);
  k.fine(()=>{
    P(-W/2+.72,.33,q.d,.02,.1);
    // a throw over the front edge, between two seats, so that nobody's legs go through it
    put(k,o,iw/2-cw,0,0,()=>cloth(k,.17,.572,-.12,.5*D,0,.2,q.d,{nx:10,nz:14,puff:.008,wave:.003}))
  })
}
// low cupboards under a worktop, w wide round x. fronts: d a door, w drawers, n nothing
function low(k,x,w,fronts,sink){
  const zf=.29,fw=w/fronts.length;
  if(sink){ // open at the top, for the bowl
    board(k,w-.004,.6,.62,x,.39,-.045,PINE,SATIN,.008);
    for(const s of[-1,1])k.bx(.02,.18,.61,x+s*(w/2-.012),.77,-.045,PINE,0,0,0,0,SATIN);
    k.bx(w-.03,.17,.02,x,.775,.252,PINE,0,0,0,0,SATIN);
    holedTop(k,x,w,.7,-.01,STONE)
  }
  else{
    board(k,w-.004,.76,.62,x,.47,-.045,PINE,SATIN,.008);
    board(k,w,.04,.7,x,.88,-.01,STONE,SATIN,.012)
  }
  k.bx(w-.01,.09,.56,x,.045,-.05,INK);
  board(k,w,.1,.022,x,.95,-.348,STONE,SATIN,.008);
  [...fronts].forEach((f,i)=>{
    const X=x-w/2+fw*(i+.5);
    if(f=='d'){
      board(k,fw-.02,.71,.022,X,.48,zf-.02,FRONTS,SATIN,.008);
      k.fine(()=>{trim(k,X,.48,zf-.008,fw-.17,.56,.012,.008,PINE,SATIN);handle(k,X,.77,zf-.008,.13)})
    }
    if(f=='w')for(const[y,h]of[[.75,.17],[.52,.27],[.24,.27]]){
      board(k,fw-.02,h,.022,X,y,zf-.02,FRONTS,SATIN,.008);
      k.fine(()=>handle(k,X,y+h*.2,zf-.008,.2))
    }
  })
}
// the kitchen units: what bends with the wall, and what stands on it
const K=.75,UNIT={
  count:[(k,x)=>low(k,x,K,'w'),k=>k.fine(()=>topThings(k,0,0))],
  doors:[(k,x)=>low(k,x,K,'dd'),k=>k.fine(()=>topThings(k,0,1))],
  sink:[(k,x)=>{low(k,x,K,'dd',1);basin(k,x)},()=>{}],
  stove:[(k,x)=>{low(k,x,K,'n');cooker(k,x)},k=>{pan(k,.12,.915,-.15);k.fine(()=>kettle(k,-.13,.915,.1))}],
  fridge:[(k,x)=>k.at(x,0,0,0,()=>ITEMS.kfrid.mk(k)),()=>{}]
};
function units(k,o,L){
  const at=i=>(i-(L.length-1)/2)*K;
  curl(k,o,()=>L.forEach((u,i)=>UNIT[u][0](k,at(i))));
  L.forEach((u,i)=>put(k,o,at(i),0,0,()=>UNIT[u][1](k)))
}
// shelves of a bookcase: n bays wide, boards at these heights
function shelves(k,W,D,n,Y,c,back){
  const h=Y[Y.length-1],w=(W-.045)/n,zb=-D/2;
  for(let i=0;i<=n;i++)board(k,.04,h-.02,D-.02,-W/2+.0225+w*i,h/2+.01,0,c,WOOD,.01);
  for(const y of Y)board(k,y==h?W+.02:W-.03,.035,y==h?D:D-.03,0,y,0,c,WOOD,.01);
  board(k,W-.03,h-.05,.012,0,h/2+.02,zb+.012,back,WOOD,.004);
  k.bx(W-.08,.06,D-.07,0,.04,0,INK)
}

/* ---------- the pieces ----------
   W is how long it is along the wall, D how deep. solid: what you can't walk through, as [x0,x1,z0,z1] before bending (all of it when
   there is none). rect: the same, but not bent. sits: where people sit, along the piece. mid: only for the middle of a room */
const PIECES={
  csofa:{n:'Curved sofa',W:2.6,D:.98,h:.9,cost:[3,2,0],act:'Sit',sits:[-.75,0,.75],free:'S',
    mk:(k,o)=>couch(k,o,3,{c:'#d9cbb2',s:'#e6dac5',p:'#b9a684',a:CLAY,b:SAGE,d:OCHRE})},
  clong:{n:'Long curved sofa',W:4.6,D:.98,h:.9,cost:[5,3,0],act:'Sit',sits:[-1.7,-.85,0,.85,1.7],free:'',
    mk:(k,o)=>couch(k,o,5,{c:DEEP,s:'#4b7685',p:'#2c4d59',a:OCHRE,b:BLUSH,d:CREAM})},
  cbench:{n:'Window bench',W:2.3,D:.58,h:.6,cost:[2,1,0],act:'Sit',sits:[-.65,.65],sitz:.06,free:'F',mk(k,o){
    const{W,D}=o,n=4,w=(W-.045)/n;
    curl(k,o,()=>{
      shelves(k,W,D,n,[.075,.4],OAK,BIRCH);
      soft(k,W-.02,.11,D-.02,0,.468,0,SAGE,{r:.045,puff:.012,n:7});
      k.fine(()=>{
        edgePipe(k,W-.02,D-.02,0,.5,0,'#63806a');
        // baskets and books underneath
        for(let i=0;i<n;i++){
          const x=-W/2+.0225+w*(i+.5);
          if(i%2)books(k,x-w/2+.04,.095,.09,w*.72,i+4,.25);
          else{board(k,w-.12,.23,D-.14,x,.21,.02,OAT,CLOTH,.03);k.bx(.1,.035,.004,x,.24,D/2-.048,WALNUT,0,0,0,0,CLOTH)}
        }
      })
    });
    const P=(x,s,c,t)=>put(k,o,x,.66,-.14,()=>pillow(k,s,s*.92,0,0,0,c,{rx:PI/2-.3,ry:t}));
    P(-W/2+.28,.38,CLAY,.3);
    P(W/2-.28,.38,NAVY,-.3);
    k.fine(()=>{
      P(-W/2+.58,.32,CREAM,.1);
      put(k,o,.2,.53,.05,()=>{k.bx(.2,.02,.27,0,.005,0,NAVY,0,.4,0,0,0);k.bx(.19,.018,.26,.01,.024,0,OCHRE,0,.2,0,0,0)})
    })
  }},
  cshelf:{n:'Curved bookcase',W:2,D:.36,h:2.05,cost:[3,1,0],mk(k,o){
    const{W,D}=o,Y=[.09,.56,1.03,1.5,2.02],n=3,w=(W-.045)/n;
    curl(k,o,()=>{
      shelves(k,W,D,n,Y,WALNUT,BIRCH);
      for(const y of[1.475,1.005])k.bx(W-.1,.01,.018,0,y,D/2-.05,GLOW,.95);
      k.fine(()=>[[0,1,3,.9],[2,1,9,.62],[1,2,5,.88],[0,3,14,.5],[2,3,21,.9],[1,0,8,.55],[2,2,17,.4]].forEach(([i,j,s,f])=>
        books(k,-W/2+.05+w*i,Y[j]+.018,.02,w*f-.04,s,j?.26:.3)))
    });
    const on=(i,j,dx,f)=>put(k,o,-W/2+.0225+w*(i+.5)+dx,Y[j]+.018,.02,f);
    k.fine(()=>{
      on(1,1,0,()=>{ // a ship's bell jar with a coral
        k.cy(.12,.12,.025,0,.013,0,WALNUT,0,26,0,0,0);
        for(let i=0;i<7;i++){const a=i*2.4,h=.1+hash(i,3)*.12;k.pipe([[0,.02,0],[S(a)*.03,h*.6,C(a)*.03],[S(a)*.065,h,C(a)*.065]],.009,CLAY);k.sp(.013,S(a)*.065,h,C(a)*.065,BLUSH,0,1,1,1,6)}
        k.gl(new T.SphereGeometry(.105,20,12,0,TAU,0,PI/2),k.m(0,.15,0,0,0,0,1,1.3,1));
        k.gl(new T.CylinderGeometry(.105,.105,.13,20,1,true),k.m(0,.085,0));
        k.sp(.014,0,.295,0,BRASS,0,1,1,1,8)
      });
      on(0,2,0,()=>{ // a globe
        k.cy(.05,.06,.02,0,.01,0,WALNUT,0,18);
        k.to(.1,.007,0,.13,0,BRASS,0,0,.4,TAU,24);
        k.sp(.088,0,.13,0,'#3d8fa3',0,1,1,1,20)
      });
      on(1,3,-.12,()=>{pot(k,0,0,0,.075,.13,TERRA);for(let i=0;i<16;i++)leaf(k,0,.11,0,.17+hash(i,4)*.12,.045,i*2.4,.7-hash(i,2)*.75,.9+hash(i,6),i%3?'#4f9250':'#86b85f',3)});
      on(1,3,.16,()=>{k.la([[0,0],[.055,0],[.075,.07],[.05,.17],[.03,.23],[.04,.25],[0,.25]],0,0,0,'#4f8c8e',0,24,21)});
      on(0,3,.17,()=>{k.at(0,.12,-.03,-.12,()=>{trim(k,0,.0,0,.16,.2,.02,.02,OAK,WOOD);k.bx(.17,.21,.008,0,0,.004,'#e9d9b8');k.sp(.045,0,.01,.01,CLAY,0,1,1,.1,14)})});
      for(const i of[0,2])on(i,0,0,()=>{board(k,w-.12,.29,D-.09,0,.15,0,OAT,CLOTH,.03);k.bx(.1,.035,.004,0,.2,D/2-.043,WALNUT,0,0,0,0,CLOTH)});
      on(2,2,.17,()=>{for(let i=0;i<3;i++)k.bx(.22-i*.02,.03,.17,0,.017+i*.031,.01,[SAGE,CREAM,CLAY][i],0,i*.12-.1);k.sp(.05,0,.135,.01,BLUSH,0,1.2,.75,1,14)})
    })
  }},
  clow:{n:'Low curved shelves',W:2.2,D:.4,h:1.15,cost:[2,1,0],mk(k,o){
    const{W,D}=o,n=4,Y=[.08,.4,.72],w=(W-.045)/n;
    curl(k,o,()=>{
      shelves(k,W,D,n,Y,OAK,CREAM);
      k.fine(()=>[[0,0,31,.9],[1,1,12,.86],[2,0,27,.7],[3,1,6,.6],[3,0,19,.9]].forEach(([i,j,s,f])=>books(k,-W/2+.05+w*i,Y[j]+.018,.05,w*f-.03,s,.25)))
    });
    const on=(i,j,dx,f)=>put(k,o,-W/2+.0225+w*(i+.5)+dx,Y[j]+.018,.01,f);
    on(0,2,0,()=>{ // a round lamp
      k.la([[0,0],[.07,0],[.075,.015],[.05,.04],[.06,.1],[.035,.17],[0,.175]],0,0,0,'#4f8c8e',0,24,21);
      k.sp(.115,0,.27,0,'#ffe6bd',.72,1,.92,1,22)
    });
    on(3,2,0,()=>{pot(k,0,0,0,.1,.15,CREAM);for(let i=0;i<20;i++)leaf(k,0,.13,0,.22+hash(i,4)*.12,.05,i*2.4,1.15-hash(i,2)*.8,.5,i%3?'#3f8544':'#79b25a',3)});
    k.fine(()=>{
      on(1,2,.05,()=>{for(let i=0;i<3;i++)k.bx(.27-i*.025,.03,.2,0,.015+i*.03,0,[NAVY,OCHRE,CREAM][i],0,i*.14);k.sp(.045,0,.13,0,'#c9d8d2',0,1.1,.8,1,14)});
      on(2,2,0,()=>{ // a little sailing boat
        k.sp(.12,0,.06,0,WALNUT,0,1.15,.36,.36,16);
        k.st([0,.06,0],[0,.34,0],.005,OAK,6);
        for(const s of[-1,1]){
          const g=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute([s*.01,.1,0,s*.1,.11,.015,s*.006,.32,0],3));
          g.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,0,1],2));
          g.computeVertexNormals();
          ROOMS.both(k,()=>k.add(g,s>0?CREAM:CLAY,0,k.m(0,0,0),CLOTH))
        }
      });
      for(const[i,j]of[[0,1],[2,1],[1,0]])on(i,j,0,()=>{board(k,w-.12,.2,D-.1,0,.105,0,j?BLUSH:OAT,CLOTH,.03);k.bx(.09,.03,.004,0,.13,D/2-.048,WALNUT,0,0,0,0,CLOTH)})
    })
  }},
  ckfrid:{n:'Curved fridge',fridge:1,W:K,D:K,h:2,cost:[2,0,1],mk:(k,o)=>units(k,o,['fridge'])},
  ckcount:{n:'Curved counter, drawers',W:K,D:K,h:1.35,cost:[1,1,0],mk:(k,o)=>units(k,o,['count'])},
  ckdoors:{n:'Curved counter, doors',W:K,D:K,h:1.35,cost:[1,1,0],mk:(k,o)=>units(k,o,['doors'])},
  cksink:{n:'Curved kitchen sink',W:K,D:K,h:1.35,cost:[1,1,1],mk:(k,o)=>units(k,o,['sink'])},
  ckstove:{n:'Curved stove',W:K,D:K,h:1.35,cook:1,power:1,cost:[2,0,1],mk:(k,o)=>units(k,o,['stove'])},
  ckitch:{n:'Curved kitchen',fridge:1,W:K*5,D:K,h:2,cook:1,power:1,cost:[6,3,3],mk:(k,o)=>units(k,o,['fridge','doors','sink','count','stove'])},
  cisl:{n:'Curved breakfast bar',W:2.7,D:1.3,h:1.15,cost:[3,1,0],act:'Sit',mid:2.9,sits:[-.92,0,.92],sitz:-.42,turn:0,up:.74,
    solid:o=>[[-o.W/2,o.W/2,-.12,.6],...[-.92,0,.92].map(x=>[x-.17,x+.17,-.6,-.25])],mk(k,o){
    const{W}=o;
    curl(k,o,()=>{
      board(k,W-.16,.84,.5,0,.46,.29,NAVY,SATIN,.012);
      k.bx(W-.2,.08,.44,0,.04,.29,INK);
      board(k,W,.05,.76,0,.905,.21,OAK,WOOD,.03);
      // upright slats on the side with the stools
      const n=26;
      for(let i=0;i<n;i++)board(k,.052,.76,.02,-W/2+.13+(W-.26)*i/(n-1),.5,.03,'#3b596f',SATIN,.006);
      k.bx(W-.24,.012,.02,0,.868,-.1,GLOW,.95);
      k.pipe([-1,-.5,0,.5,1].map(x=>[x*(W/2-.14),.2,-.03]),.014,BRASS);
      for(let i=0;i<4;i++){const x=-W/2+.08+(W-.16)*(i+.5)/4;board(k,(W-.16)/4-.02,.74,.02,x,.48,.545,'#3b596f',SATIN,.008);k.fine(()=>handle(k,x,.78,.555,.16))}
    });
    for(const x of[-.92,0,.92])put(k,o,x,0,-.42,()=>{
      for(let i=0;i<4;i++){const a=i*PI/2+PI/4;k.st([S(a)*.1,.62,C(a)*.1],[S(a)*.19,0,C(a)*.19],.014,OAK,8)}
      k.to(.145,.008,0,.22,0,BRASS,0,PI/2,0,TAU,22);
      k.cy(.17,.15,.04,0,.635,0,OAK,0,24);
      soft(k,.32,.06,.32,0,.675,0,OCHRE,{r:.029,puff:.012,n:2})
    });
    k.fine(()=>{
      put(k,o,.5,.93,.3,()=>{
        k.la([[0,0],[.09,.0],[.17,.06],[.165,.066],[.085,.014],[0,.012]],0,0,0,WHITE,0,26,SATIN);
        for(let i=0;i<6;i++)k.sp(.04,S(i*1.26)*.075*(i<5),.05+(i>4?.04:0),C(i*1.26)*.075*(i<5),['#e08a35','#a9bf55','#cf4a35','#e3c04a','#e08a35','#cf4a35'][i],0,1,.92,1,12)
      });
      put(k,o,-.55,.93,.32,()=>{pot(k,0,0,0,.075,.12,SAGE);for(let i=0;i<14;i++)leaf(k,0,.1,0,.15+hash(i,3)*.06,.045,i*2.4,1.1-hash(i,2)*.8,.3,i%3?'#5fa048':'#8cc063',3)});
      for(const x of[-.92,0,.92])put(k,o,x+.13,.93,0,()=>mug(k,0,0,0,x?x>0?CLAY:CREAM:SAGE))
    })
  }},
  cdesk:{n:'Curved desk',W:2.4,D:1.25,h:1.35,cost:[3,1,1],act:'Sit',sits:[0],sitz:.5,turn:PI,play:1,
    solid:o=>[[-o.W/2,o.W/2,-o.D/2,.1],[-.28,.28,.1,o.D/2]],mk(k,o){
    const{W,D}=o,zb=-D/2;
    curl(k,o,()=>{
      board(k,W,.045,.7,0,.75,zb+.36,OAK,WOOD,.05);
      board(k,W-.1,.1,.02,0,.68,zb+.62,WALNUT,WOOD,.008);
      for(const s of[-1,1]){
        board(k,.5,.62,.58,s*(W/2-.29),.41,zb+.35,WHITE,SATIN,.03);
        k.bx(.46,.1,.52,s*(W/2-.29),.05,zb+.34,INK);
        for(let i=0;i<3;i++){board(k,.46,.18,.02,s*(W/2-.29),.2+i*.2,zb+.645,CREAM,SATIN,.01);k.fine(()=>handle(k,s*(W/2-.29),.2+i*.2,zb+.655,.14))}
      }
      // a shelf along the back with a line of light under it
      board(k,W-.2,.025,.2,0,1.0,zb+.12,OAK,WOOD,.01);
      for(const x of[-W/2+.2,-.62,.62,W/2-.2])board(k,.025,.22,.18,x,.885,zb+.12,OAK,WOOD,.006);
      k.bx(W-.3,.008,.02,0,.984,zb+.2,GLOW,.95)
    });
    put(k,o,0,1.02,zb+.13,()=>{ // the screen: tonight's tides
      board(k,.3,.014,.15,0,.007,0,INK,SATIN,.02);
      board(k,.8,.4,.03,0,.23,.0,INK,SATIN,.02);
      k.bx(.755,.355,.006,0,.23,.016,'#0b3c49',.55);
      k.fine(()=>{
        for(let i=0;i<21;i++)k.bx(.018,.05+.05*(1+S(i*.55)),.003,-.33+i*.031,.115+.025*(1+S(i*.55)),.02,i==13?'#ffc877':'#3fd6c6',.95);
        for(let i=0;i<4;i++)k.bx(.09+hash(i,3)*.15,.01,.003,-.28+hash(i,3)*.075,.37-i*.028,.02,i%3?'#7fe3d8':'#ffc877',.95);
        k.to(.05,.006,.27,.33,.02,'#ff9a6b',.95,0,0,TAU,22)
      })
    });
    k.fine(()=>{
      put(k,o,0,.773,zb+.46,()=>{
        board(k,.4,.014,.13,0,.007,0,WHITE,SATIN,.015);
        for(let r=0;r<4;r++)for(let i=0;i<11;i++)k.bx(.026,.006,.02,-.165+i*.033,.017,-.042+r*.028,r==1&&i==4?CLAY:OAT);
        k.sp(.03,.3,.01,.02,WHITE,0,.8,.55,1.25,12)
      });
      put(k,o,-.8,.773,zb+.45,()=>{k.bx(.2,.003,.27,0,.002,0,WHITE,0,.2);mug(k,.24,0,.04,TERRA)});
      put(k,o,.85,1.013,zb+.12,()=>{pot(k,0,0,0,.065,.1,SAGE);for(let i=0;i<12;i++)leaf(k,0,.09,0,.17,.04,i*2.4,.4+hash(i,4)*.7,.5,i%3?'#4c8f4d':'#7fb45c',3)});
      put(k,o,-.9,.773,zb+.2,()=>{
        k.cy(.075,.08,.018,0,.009,0,INK,0,20);
        k.pipe([[0,.02,0],[-.03,.42,-.02],[.06,.52,.06],[.13,.5,.12]],.01,BRASS);
        k.la([[.018,.046],[.041,.031],[.08,-.035],[.085,-.035],[.045,.035],[.02,.05]],.17,.46,.14,CLAY,0,20);
        k.sp(.028,.17,.44,.14,GLOW,1,1,1,1,10)
      });
      curl(k,o,()=>books(k,-1.0,1.013,zb+.12,.34,6,.2))
    });
    put(k,o,0,0,.42,()=>{
      for(let i=0;i<5;i++){const a=i/5*TAU;k.st([0,.12,0],[S(a)*.26,.07,C(a)*.26],.015,STEEL,6);k.fine(()=>k.sp(.028,S(a)*.26,.03,C(a)*.26,INK,0,1,1,1,8))}
      k.cy(.022,.026,.32,0,.28,0,STEEL,0,12);
      soft(k,.46,.09,.44,0,.475,0,CLAY,{r:.042,puff:.02});
      soft(k,.42,.44,.07,0,.86,-.23,CLAY,{r:.034,puff:0,belly:.12,rx:-.12});
      k.pipe([[0,.45,-.12],[0,.5,-.27],[0,.74,-.28]],.018,STEEL)
    },PI)
  }},
  cbed:{n:'Bed with a curved headboard',W:2.75,D:2.3,h:1.25,cost:[4,2,0],act:'Sleep',beds:o=>[[-.31,.525,middle(o)+.02]],
    solid:o=>[[-o.W/2,o.W/2,-o.D/2,-o.D/2+.5]],rect:o=>[[-.74,.74,middle(o)-1.02,middle(o)+1.02]],mk(k,o){
    const{W,D}=o,zb=-D/2,m=middle(o);
    curl(k,o,()=>{
      board(k,W,1,.05,0,.6,zb+.03,WALNUT,WOOD,.02);
      rolls(k,-W/2+.06,W/2-.06,.77,.62,zb+.1,'#8c6f8a',.23,.13,0);
      k.bx(W-.2,.012,.02,0,1.11,zb+.07,GLOW,.95);
      for(const s of[-1,1]){
        const x=s*(W/2-.3);
        board(k,.56,.03,.42,x,.5,zb+.26,OAK,WOOD,.02);
        board(k,.54,.2,.38,x,.38,zb+.26,WHITE,SATIN,.02);
        board(k,.5,.15,.02,x,.38,zb+.46,CREAM,SATIN,.008);
        k.fine(()=>handle(k,x,.38,zb+.47,.12));
        board(k,.5,.26,.3,x,.14,zb+.2,WALNUT,WOOD,.02)
      }
    });
    k.at(0,0,m,0,()=>{
      board(k,1.36,.12,1.86,0,.08,0,WALNUT,WOOD,.03);
      board(k,1.5,.12,2.02,0,.21,0,OAK,WOOD,.05);
      bedding(k,.69,.275,1.98,{duvet:'#6b5470',fold:CREAM,throw:OCHRE,accent:BLUSH,pillows:2,drop:.17,sd:7})
    });
    for(const s of[-1,1])put(k,o,s*(W/2-.27),.515,zb+.24,()=>{
      k.la([[0,0],[.055,0],[.06,.012],[.02,.03],[.015,.12],[0,.12]],0,0,0,BRASS,0,18);
      k.sp(.075,0,.18,0,'#ffe6bd',.75,1,1,1,18)
    });
    k.fine(()=>{
      put(k,o,-W/2+.46,.515,zb+.36,()=>{k.bx(.15,.025,.1,0,.013,0,NAVY,0,.3);k.bx(.14,.022,.095,0,.037,0,OCHRE,0,.1)});
      put(k,o,W/2-.45,.515,zb+.36,()=>mug(k,0,0,0,WHITE))
    })
  }},
  cnook:{n:'Cozy wall bed',W:2.4,D:1.08,h:1.1,cost:[3,2,0],act:'Sleep',beds:o=>[[-.04,.53,bow(o,1.9,.5)+(o.R&&o.R<3?-.15:0),PI/2]],free:'F',mk(k,o){
    const{W,D}=o,zb=-D/2;
    curl(k,o,()=>{
      board(k,W,.3,D-.06,0,.17,-.02,OAK,WOOD,.03);
      for(let i=0;i<3;i++){board(k,W/3-.05,.2,.02,(i-1)*(W/3-.01),.18,D/2-.045,BIRCH,WOOD,.01);k.fine(()=>handle(k,(i-1)*(W/3-.01),.21,D/2-.034,.16))}
      board(k,W,.08,.04,0,.34,D/2-.05,OAK,WOOD,.012);
      soft(k,W-.08,.18,D-.12,0,.41,0,CREAM,{r:.05,puff:.008,n:8});
      rolls(k,-W/2+.03,W/2-.03,.75,.56,zb+.09,DEEP,.23,.13,0);
      board(k,W+.02,.035,.2,0,1.055,zb+.1,OAK,WOOD,.012);
      for(const s of[-1,1])board(k,.05,s<0?.62:.5,D-.1,s*(W/2-.02),s<0?.36:.3,-.01,OAK,WOOD,.04);
      // the blanket lies across it, tucked in at the foot
      k.at(0,0,0,PI/2,()=>cloth(k,D/2-.09,.535,-.28,W/2-.08,.05,.05,CLAY,{nx:14,nz:20,puff:.02,wave:.009,sd:4,z:0}));
      k.at(0,0,0,PI/2,()=>cloth(k,D/2-.08,.555,-.34,-.12,.05,0,CREAM,{nx:14,nz:4,puff:.018,wave:.008,sd:4}));
      k.bx(W-.2,.01,.02,0,1.032,zb+.17,GLOW,.95)
    });
    put(k,o,-W/2+.32,.55,.03,()=>pillow(k,.62,.4,0,0,0,WHITE,{ry:PI/2,rx:-.12}));
    k.fine(()=>{
      put(k,o,-W/2+.62,.68,-.22,()=>pillow(k,.34,.3,0,0,0,OCHRE,{rx:PI/2-.35}));
      put(k,o,W/2-.4,1.073,zb+.1,()=>{pot(k,0,0,0,.055,.09,TERRA);for(let i=0;i<12;i++)leaf(k,0,.08,0,.14,.035,i*2.4,.5-hash(i,2)*.6,.8,i%3?'#4f9250':'#86b85f',3)});
      put(k,o,.1,1.073,zb+.1,()=>{for(let i=0;i<3;i++)k.bx(.2-i*.02,.026,.13,0,.013+i*.026,0,[NAVY,CREAM,SAGE][i],0,i*.12)});
      put(k,o,-W/2+.4,1.073,zb+.1,()=>candle(k,0,0,0))
    })
  }},
  cward:{n:'Curved wardrobe',W:1.9,D:.56,h:2.1,cost:[3,1,0],mk(k,o){
    const{W,D}=o,zf=D/2,n=4,w=(W-.04)/n;
    curl(k,o,()=>{
      board(k,W,1.96,D-.06,0,1.06,-.03,'#b98a5a',WOOD,.02);
      k.bx(W-.06,.09,D-.12,0,.045,-.03,INK);
      board(k,W+.03,.04,D,0,2.06,-.01,WALNUT,WOOD,.015);
      for(let i=0;i<n;i++){
        const x=-W/2+.02+w*(i+.5),s=i%2?-1:1;
        board(k,w-.014,1.86,.024,x,1.06,zf-.05,BIRCH,WOOD,.01);
        // a woven panel in every door
        k.bx(w-.13,1.62,.006,x,1.06,zf-.036,OAT,0,0,0,0,CLOTH);
        k.fine(()=>{
          trim(k,x,1.06,zf-.038,w-.13,1.62,.014,.012,OAK,WOOD);
          for(let j=1;j<4;j++)k.bx(w-.13,.012,.008,x,.25+j*.405,zf-.032,OAK,0,0,0,0,WOOD);
          k.st([x+s*(w/2-.035),.94,zf-.012],[x+s*(w/2-.035),1.2,zf-.012],.009,BRASS,8);
          for(const y of[.96,1.18])k.st([x+s*(w/2-.035),y,zf-.012],[x+s*(w/2-.035),y,zf-.04],.006,BRASS,6)
        })
      }
    });
    k.fine(()=>{
      put(k,o,-.55,2.08,-.02,()=>{board(k,.42,.18,.32,0,.09,0,OAT,CLOTH,.05);k.bx(.43,.02,.05,0,.1,.0,WALNUT);board(k,.34,.13,.28,.01,.25,0,CLAY,CLOTH,.04)});
      put(k,o,.45,2.08,-.02,()=>{k.la([[0,0],[.17,0],[.175,.01],[.11,.02],[.1,.1],[.07,.13],[0,.135]],0,0,0,'#d8b877',0,26,CLOTH);k.to(.103,.012,0,.035,0,NAVY,0,PI/2,0,TAU,24)})
    })
  }},
  ctv:{n:'Curved television wall',W:3,D:.5,h:1.5,power:1,tv:1,cost:[3,2,2],mk(k,o){
    const{W}=o,n=5,w=(W-.06)/n;
    curl(k,o,()=>{
      board(k,W,.34,.46,0,.29,0,OAK,WOOD,.03);
      board(k,W-.1,.1,.38,0,.07,-.01,INK,SATIN,.02);
      for(let i=0;i<n;i++){
        const x=(i-(n-1)/2)*w;
        if(i==2){k.bx(w-.03,.25,.01,x,.29,.229,INK);continue}
        k.bx(w-.02,.27,.012,x,.29,.229,BIRCH,0,0,0,0,WOOD);
        k.fine(()=>{for(let j=0;j<16;j++)k.bx(.013,.26,.012,x-w/2+.035+j*(w-.07)/15,.29,.239,OAK,0,0,0,0,WOOD)})
      }
      k.bx(W-.12,.01,.016,0,.118,.215,GLOW,.95)
    });
    k.st([-.2,.46,-.05],[-.2,.62,-.06],.014,INK,8);
    k.st([.2,.46,-.05],[.2,.62,-.06],.014,INK,8);
    board(k,.62,.014,.24,0,.468,-.04,INK,SATIN,.02);
    board(k,TV.w+.07,TV.h+.07,.045,0,TV.y,-.075,INK,SATIN,.02);
    k.bx(TV.w,TV.h,.004,0,TV.y,TV.z-.006,'#101a20');
    for(const s of[-1,1])put(k,o,s*(W/2-.42),.46,-.02,()=>{ // two speakers
      board(k,.22,.56,.24,0,.28,0,WALNUT,WOOD,.03);
      for(const[y,r]of[[.17,.08],[.36,.055]]){k.cy(r,r,.012,0,y,.122,INK,0,22,PI/2);k.sp(r*.4,0,y,.126,'#46545a',0,1,1,.4,12);k.fine(()=>k.to(r,.008,0,y,.127,BRASS,0,0,0,TAU,22))}
    });
    k.fine(()=>{
      put(k,o,0,.17,.14,()=>{board(k,.36,.07,.2,-.05,.04,0,WHITE,SATIN,.015);k.bx(.03,.008,.004,.09,.04,.102,'#6ff0c0',1)});
      put(k,o,-W/2+.17,.46,.02,()=>{pot(k,0,0,0,.07,.11,TERRA);for(let i=0;i<12;i++)leaf(k,0,.1,0,.18+hash(i,4)*.08,.04,i*2.4,.6+hash(i,2)*.7,.6,i%3?'#4f9250':'#86b85f',3)});
      put(k,o,W/2-.17,.46,.04,()=>{k.sp(.055,0,.045,0,CLAY,0,1.25,1,1,14);k.sp(.036,.06,.09,.0,CLAY,0,1,1,1,12)});
      board(k,.44,.05,.07,0,.49,.13,'#39464c',SATIN,.02)
    })
  }},
  cplant:{n:'Curved planter',W:2,D:.46,h:1.2,cost:[1,3,0],mk(k,o){
    const{W,D}=o;
    curl(k,o,()=>{
      board(k,W,.36,D-.02,0,.25,0,WHITE,15,.05);
      board(k,W-.1,.012,D-.1,0,.428,0,SOIL,20,.03);
      for(const s of[-1,1])board(k,W-.02,.022,.03,0,.44,s*(D/2-.03),OAK,WOOD,.008);
      for(const s of[-1,1])board(k,.03,.022,D-.02,s*(W/2-.03),.44,0,OAK,WOOD,.008);
      k.pipe([-1,-.5,0,.5,1].map(x=>[x*(W/2-.03),.13,D/2-.005]),.008,BRASS)
    });
    for(let i=0;i<5;i++)for(const z of[-.13,.13])put(k,o,(i-2)*(W-.3)/4,0,z,()=>post(k,0,0,0,.09,.012,.016,OAK));
    k.fine(()=>{for(let i=0;i<22;i++)put(k,o,-W/2+.12+hash(i,1)*(W-.24),.436,(hash(i,2)-.5)*(D-.18),()=>k.sp(.018+hash(i,3)*.02,0,0,0,['#8d9a9d',OAT,'#6b5240'][i%3],0,1.3,.6,1,6))})
  },pl(k,o){
    const{W}=o;
    put(k,o,-W/2+.32,.0,0,()=>ITEMS.snake.pl(k));
    put(k,o,W/2-.36,-.02,.02,()=>ITEMS.snake.pl(k),1);
    // two leafy bushes between them
    for(const[x,t]of[[-.3,1],[.34,1.15]])put(k,o,x,.42,0,()=>{for(let i=0;i<34;i++){
      const a=i*2.4,r=.02+.05*hash(i,1),u=1.35-i*.034;
      leaf(k,S(a)*r,0,C(a)*r,(.3+hash(i,2)*.12)*t,.085*t,a,u,.55,i%4?i%3?'#3f8544':'#2f6e3c':'#79b25a',4)
    }});
    // and thin strings of small leaves over the front edge
    for(let j=0;j<11;j++)put(k,o,-W/2+.13+j*(W-.26)/10+(hash(j,8)-.5)*.08,0,.13,()=>{
      const L=.14+hash(j,5)*.2,n=5+Math.round(L*22),at=t=>t<.25?[0,.45+t*.12,t*.44]:[(t-.25)*.05*S(j*3),.48-(t-.25)/.75*L,.11+S((t-.25)*4)*.016];
      k.pipe([0,.12,.25,.5,.75,1].map(at),.0045,'#5a7f45');
      for(let i=1;i<=n;i++){const[x,y,z]=at(i/n);leaf(k,x,y,z,.062,.032,(i%2?1:-1)*(.5+hash(i,j)*.7),-.35-hash(i,j+3)*.4,.4,(i+j)%3?'#5a9a4c':'#9ac86a',2)}
    })
  }},
  cbooth:{n:'Curved dining booth',W:3.3,D:1.85,h:.95,cost:[4,2,0],act:'Sit',eat:1,sits:[-1.1,-.38,.38,1.1],sitz:-.5,pose:'uses',
    solid:o=>[[-o.W/2,o.W/2,-o.D/2,-o.D/2+.72],[-1.02,1.02,-.02,.75]],mk(k,o){
    const{W,D}=o,zb=-D/2;
    curl(k,o,()=>{
      board(k,W-.1,.32,.56,0,.17,zb+.33,WALNUT,WOOD,.02);
      soft(k,W-.02,.14,.6,0,.41,zb+.36,TERRA,{r:.055,puff:.012,n:9});
      rolls(k,-W/2+.01,W/2-.01,.7,.5,zb+.1,TERRA,.22,.15,-.03);
      board(k,W+.02,.04,.14,0,.965,zb+.07,OAK,WOOD,.012);
      k.fine(()=>edgePipe(k,W-.02,.6,0,.45,zb+.36,'#9c4f34'));
      k.bx(W-.2,.01,.02,0,.06,zb+.625,GLOW,.95);
      // the table bends along with the bench
      board(k,1.96,.05,.66,0,.75,.37,OAK,WOOD,.2);
      board(k,1.5,.04,.05,0,.7,.37,WALNUT,WOOD,.01)
    });
    for(const s of[-1,1])put(k,o,s*.62,0,.37,()=>k.la([[.24,0],[.24,.018],[.17,.035],[.05,.08],[.036,.2],[.036,.58],[.08,.68],[.16,.72]],0,0,0,INK,0,24,SATIN));
    k.fine(()=>{
      [-.72,-.25,.25,.72].forEach((x,i)=>{
        put(k,o,x,.776,.19,()=>{
          k.la([[0,.0],[.085,.002],[.12,.018],[.115,.021],[.08,.009],[0,.008]],0,0,0,i%2?SAGE:CREAM,0,26,15);
          k.bx(.012,.006,.16,-.16,.004,0,STEEL,0,0,0,0,METAL);
          k.bx(.012,.006,.16,.16,.004,0,STEEL,0,0,0,0,METAL)
        });
        put(k,o,x+.17,.776,.36,()=>mug(k,0,0,0,[NAVY,CLAY,OCHRE,PINE][i]))
      });
      put(k,o,0,.776,.48,()=>{
        k.la([[0,.0],[.055,.0],[.07,.05],[.045,.12],[.035,.16],[.042,.17],[0,.17]],0,0,0,WHITE,0,22,15);
        for(let i=0;i<8;i++){
          const a=i*2.4,h=.18+hash(i,3)*.1;
          k.pipe([[0,.15,0],[S(a)*.03,.15+h*.6,C(a)*.03],[S(a)*.09,.15+h,C(a)*.09]],.004,'#5b7a3a');
          k.sp(.03,S(a)*.09,.155+h,C(a)*.09,[OCHRE,CLAY,WHITE,BLUSH][i%4],.04,1,.75,1,10)
        }
      });
      put(k,o,-.42,.776,.5,()=>candle(k,0,0,0));
      put(k,o,.42,.776,.5,()=>candle(k,0,0,0))
    })
  }}
};
// how much closer to the wall the middle of a curve is than its ends, over w metres at depth d from the back
function bow(o,w,d){const r=o.R-d;return o.R?r-Math.sqrt(Math.max(0,r*r-w*w/4)):0}
// the bed itself is straight: its head stays clear of the headboard at both corners. Here is its middle
function middle(o){return Math.min(-o.D/2+.17+bow(o,1.4,.17)+1,o.D/2-1.02)}

/* the soft shadow on the floor (js/game/home.js), as wide as what stands on it, and bent like it */
function shadow(o,B,Q){
  const p=[],q=[],ix=[],M=.21;
  const one=([a,b,c,d],bend)=>{
    const n=bend?Math.max(1,Math.ceil((b-a)/.3)):1,v=p.length/3;
    for(let i=0;i<=n;i++)for(const z of[c-M,d+M]){
      const x=a-M+(b-a+2*M)*i/n,[X,Z]=bend?spot(o,x,z):[x,z];
      p.push(X,0,Z);
      q.push(x-(a+b)/2,z-(c+d)/2,b-a+2*M,d-c+2*M)
    }
    for(let i=0;i<n;i++){const j=v+i*2;ix.push(j,j+1,j+2,j+2,j+1,j+3)}
  };
  for(const b of B)one(b,true);
  for(const b of Q)one(b,false);
  const g=new T.BufferGeometry;
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('q',new T.Float32BufferAttribute(q,4));
  g.setIndex(ix);
  return g
}

/* ---------- into the game ---------- */
const TABS=[],COST={};
function enlist(id,q,v,R){
  let under=null;
  const t=id+v,o={R,W:q.W,D:q.D},B=q.solid?q.solid(o):[[-o.W/2,o.W/2,-o.D/2,o.D/2]],Q=q.rect?q.rect(o):[],P=[];
  // points all over the floor it stands on, a finger inside its edges
  const steps=(a,b,m)=>{const n=Math.max(1,Math.ceil((b-a)/m));return Array.from({length:n+1},(_,i)=>a+(b-a)*i/n)};
  for(const[a,b,c,d]of B)for(const x of steps(a+.03,b-.03,.4))for(const z of steps(c+(c<=-o.D/2+.01?.06:.03),d-.03,.35))P.push(spot(o,x,z).slice(0,2));
  for(const[a,b,c,d]of Q)for(const x of steps(a+.03,b-.03,.4))for(const z of steps(c+.03,d-.03,.35))P.push([x,z]);
  const w=2*Math.max(...P.map(p=>Math.abs(p[0])))+.06,d=2*Math.max(...P.map(p=>Math.abs(p[1])))+.06;
  const I=ITEMS[t]={n:q.n,w,d,h:q.h,bend:{id,v,R,W:q.W,D:q.D,free:q.free||'F',mid:!!q.mid},pts:P,
    arc(x,z,g=0){
      const[u,s]=flat(o,x,z);
      return B.some(([a,b,c,e])=>u>a-g&&u<b+g&&s>c-g&&s<e+g)||Q.some(([a,b,c,e])=>x>a-g&&x<b+g&&z>c-g&&z<e+g)
    },
    shadow:()=>under||(under=shadow(o,B,Q)),
    mk:k=>q.mk(k,o)};
  for(const m of['cook','power','eat','act','tv'])if(q[m])I[m]=q[m];
  if(q.pl)I.pl=k=>q.pl(k,o);
  if(q.beds)I.beds=q.beds(o);
  if(q.sits){
    const L=q.sits.map(x=>{const[X,Z,r]=spot(o,x,q.sitz??.08);return[X,0,Z,r+(q.turn||0),'sit',q.up||.54]}),m=L[L.length>>1];
    I.seat=[m[0],q.up?.78:.6,m[2],m[3]];
    // nobody sits down at a desk for fun
    if(q.pose)I[q.pose]=L;else if(!q.play)I.rest=L
  }
  COST[t]=q.cost;
  return I
}
for(const id in PIECES){
  const q=PIECES[id];
  if(q.mid)enlist(id,q,'',q.mid);else for(const v in WALLS)enlist(id,q,v,WALLS[v]);
  TABS.push(id)
}
Object.assign(FURNITURE.COST,COST);
// each stands on the shelf where people look for it (GROUPS in js/game/catalog.js)
const BED=['cbed','cnook','cward'],COOK=TABS.filter(t=>t.startsWith('ck')||t=='cisl'||t=='cbooth');
Object.assign(FURNITURE.TABS,{
  round:['Living room for round walls',...TABS.filter(t=>!BED.includes(t)&&!COOK.includes(t))],
  roundbed:['Bedroom for round walls',...BED],
  roundcook:['Kitchen for round walls',...COOK]
});
return{WALLS,PIECES,LIST:TABS,spot,flat,curl,put}
})();
