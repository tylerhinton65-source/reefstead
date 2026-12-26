/* The bar and the shops, built into their building: each is one piece from floor to ceiling, with its own back wall, side walls,
   lowered ceiling, name over the front and lights. One global: SHOPS.
   Everything is drawn straight, facing +z, with the back at -D/2. `bent` then curls it round the middle of a tower, so the same bar or
   shop comes in a straight version for square rooms and a curved one (name ending in `7`) that follows the glass of a round tower.
   Long things (walls, counters, shelves) go through `run` and are cut short enough to bend. Loose things (glasses, clothes, stools)
   are put in place with `put`, which moves and turns them but never bends them.
   You can walk inside: only the boxes in `solid` stop you. ITEMS[t].arc and ITEMS[t].pts tell the rest of the game (base.js, skyline.js). */
const SHOPS=(()=>{
const T=THREE,PI=Math.PI,TAU=PI*2,S=Math.sin,C=Math.cos,{hash}=MODELS,{tube,slabOf,soft,board}=FURNITURE,{drink,stool,shirt}=VENUES.bits;
const{INK,AQUA,PEARL}=SHELL,{ITEMS}=ROOMS;
const OAK='#c0925f',WALNUT='#6d4a35',BIRCH='#dcc39c',CREAM='#efe7d8',OAT='#d6c6ab',CLAY='#c65f3f',OCHRE='#dba441',SAGE='#7d9a83',PINE='#2f5a50',
  NAVY='#2d485c',BLUSH='#dda491',BRASS='#d0a556',STEEL='#a9b6ba',GLOW='#ffdfa8',DEEP='#173643',STONE='#cfc6b4';
const WOOD=29,CLOTH=17,SATIN=0,METAL=2,GLOSS=21,WALL=15,LIT=5;
const TOP=2.962,         // just under a ceiling at 2.98
  R7=6.95;               // the back of a curved one, measured from the middle of a round tower

/* ---- straight or curved ---- */
// from drawing space to where it really is. Gives x, z and the turn
const spot=(o,x,z)=>{
  if(!o.R)return[x,z,0];
  const c=o.R-o.D/2,a=x/o.R,r=c-z;
  return[r*S(a),c-r*C(a),-a]
};
// and back, for walking
const flat=(o,x,z)=>{
  if(!o.R)return[x,z];
  const c=o.R-o.D/2,r=Math.hypot(x,c-z);
  return[Math.atan2(x,c-z)*o.R,c-r]
};
function bent(k,o,f){
  const from=[k.A,k.B].map(b=>b.p.length),g=k.G.length;
  f();
  if(!o.R)return;
  const move=(p,n,i)=>{
    const[x,z,r]=spot(o,p[i],p[i+2]),c=C(r),s=S(r),u=n[i],w=n[i+2];
    p[i]=x;
    p[i+2]=z;
    n[i]=u*c+w*s;
    n[i+2]=w*c-u*s
  };
  [k.A,k.B].forEach((b,j)=>{for(let i=from[j];i<b.p.length;i+=3)move(b.p,b.n,i)});
  for(const q of k.G.slice(g)){
    const p=q.attributes.position.array,n=q.attributes.normal.array;
    for(let i=0;i<p.length;i+=3)move(p,n,i)
  }
}
const put=(k,o,x,y,z,f,ry=0)=>{
  const[X,Z,r]=spot(o,x,z);
  k.at(X,y,Z,r+ry,f)
};
/* a length of wood or metal along x with this outline. P: [z, y], going round so that the front comes first from bottom to top */
function strip(k,o,x0,x1,P,c,kd,g=0){
  const n=o.R?Math.max(1,Math.ceil((x1-x0)/.42)):1,p=[],N=[],u=[],m=P.length;
  const tri=(a,b,c,q)=>{for(const v of[a,b,c]){p.push(...v);N.push(...q);u.push(v[0],v[1])}};
  for(let i=0;i<n;i++){
    const a=x0+(x1-x0)*i/n,b=x0+(x1-x0)*(i+1)/n;
    for(let j=0;j<m;j++){
      const[z,y]=P[j],[w,h]=P[(j+1)%m],l=Math.hypot(w-z,h-y),q=[0,-(w-z)/l,(h-y)/l];
      tri([a,y,z],[b,y,z],[b,h,w],q);
      tri([a,y,z],[b,h,w],[a,h,w],q)
    }
  }
  for(let j=1;j<m-1;j++){
    const A=P[0],B=P[j],D=P[j+1];
    tri([x1,A[1],A[0]],[x1,D[1],D[0]],[x1,B[1],B[0]],[1,0,0]);
    tri([x0,A[1],A[0]],[x0,B[1],B[0]],[x0,D[1],D[0]],[-1,0,0])
  }
  const G=new T.BufferGeometry;
  G.setAttribute('position',new T.Float32BufferAttribute(p,3));
  G.setAttribute('normal',new T.Float32BufferAttribute(N,3));
  G.setAttribute('uv',new T.Float32BufferAttribute(u,2));
  k.add(G,c,g,null,kd)
}
// the same, from corner to corner, with soft edges e
const run=(k,o,x0,x1,y0,y1,z0,z1,c,kd=SATIN,e=.01,g=0)=>strip(k,o,x0,x1,e?
  [[z1,y0+e],[z1,y1-e],[z1-e,y1],[z0+e,y1],[z0,y1-e],[z0,y0+e],[z0+e,y0],[z1-e,y0]]:[[z1,y0],[z1,y1],[z0,y1],[z0,y0]],c,kd,g);
// a hair of light
const line=(k,o,x0,x1,y,z,c=GLOW,h=.014)=>run(k,o,x0,x1,y-h/2,y+h/2,z-.006,z+.006,c,LIT,0,.95);
// a flat board with an arched opening, facing +z
function arch(k,x,y0,y1,w,ow,z,d,c,kd){
  const s=new T.Shape,a=w/2,b=ow/2,r=Math.min(b,.3),p=new T.Path,t=y1-.07;
  s.moveTo(-a,y0);
  s.lineTo(a,y0);
  s.lineTo(a,y1);
  s.lineTo(-a,y1);
  s.closePath();
  p.moveTo(-b,y0+.03);
  p.lineTo(-b,t-r);
  p.absarc(-b+r,t-r,r,PI,PI/2,true);
  p.lineTo(b-r,t);
  p.absarc(b-r,t-r,r,PI/2,0,true);
  p.lineTo(b,y0+.03);
  p.closePath();
  s.holes.push(p);
  const g=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelSize:.008,bevelThickness:.008,bevelSegments:1,curveSegments:7});
  k.add(g,c,0,k.m(x,0,z),kd)
}
// upright round slats side by side
function slats(k,o,x0,x1,y0,y1,z,c,q=.075){
  const n=Math.max(1,Math.round((x1-x0)/q)),w=(x1-x0)/n,g=[];
  for(let i=0;i<n;i++)k.add(new T.CylinderGeometry(w*.5,w*.5,y1-y0,7,1,true,-PI/2,PI),c,0,k.m(x0+w*(i+.5),(y0+y1)/2,z,0,0,0,1,1,.5),WOOD)
}
// a side wall from the back to the front, with a dark foot and slats on the outside
function side(k,o,s,x,z0,z1,c,inner){
  const a=Math.min(x,x-s*.12),b=Math.max(x,x-s*.12);
  run(k,o,a,b,0,TOP,z0,z1,c,WOOD,.012);
  run(k,o,a-.012,b+.012,0,.16,z0,z1+.012,INK,WALL,.006);
  line(k,o,a-.014,b+.014,.17,z1+.004,AQUA,.012);
  k.fine(()=>{
    const n=Math.round((z1-z0-.1)/.11);
    for(let i=0;i<n;i++)k.cy(.032,.032,TOP-.62,x,(TOP-.62)/2+.18,z0+.1+i*.11,c,0,8,0,0,0)
  });
  if(inner)run(k,o,x-s*.13-.006,x-s*.13+.006,.2,2.4,z0+.4,z1-.12,inner,WALL,.004)
}
/* the lowered ceiling and the band with the name on it */
function crown(k,o,x0,x1,z0,z1,name,col,sub){
  // open at the top: nobody sees that side
  run(k,o,x0+.01,x1-.01,2.62,TOP-.004,z0+.01,z1-.1,sub||PEARL,WALL,0);
  run(k,o,x0-.008,x1+.008,2.46,TOP,z1-.1,z1,col,WOOD,.014);
  run(k,o,x0,x1,2.44,2.465,z1-.12,z1+.018,BRASS,METAL,.006);
  run(k,o,x0,x1,TOP-.03,TOP,z1-.02,z1+.018,BRASS,METAL,.006);
  line(k,o,x0+.02,x1-.02,2.435,z1-.05,GLOW,.012);
  k.fine(()=>{
    // small lamps let into it
    const n=Math.max(2,Math.round((x1-x0)/.75));
    for(let i=0;i<n;i++)for(const z of z1-z0>1.8?[z0+.8,z1-.55]:[(z0+z1)/2]){
      const x=x0+(i+.5)*(x1-x0)/n;
      k.cy(.062,.062,.014,x,2.615,z,BRASS,0,18);
      k.cy(.045,.045,.01,x,2.609,z,'#fff0d0',1,16)
    }
  });
  if(name)put(k,o,0,0,z1,()=>{
    const w=name.length*.115+.1,sag=o.R?w*w/8/(o.R-o.D):0;
    k.sign(name,w,0,2.713,.022+sag,0,'#ffe2a6',col)
  })
}

// what you see of it from the sea, through the glass: warm lit panels between wooden ribs
function outside(k,o,x0,x1,z,c){
  const n=Math.max(1,Math.round((x1-x0)/.9)),q=(x1-x0)/n;
  run(k,o,x0,x1,0,.4,z-.02,z,INK,WALL,0);
  run(k,o,x0,x1,2.5,TOP,z-.02,z,c,WOOD,0);
  for(let i=0;i<n;i++)run(k,o,x0+i*q+.06,x0+(i+1)*q-.06,.46,2.44,z-.016,z,'#ffe3b4',WALL,0,.42);
  for(let i=0;i<=n;i++)run(k,o,x0+i*q-.05,x0+i*q+.05,.4,2.5,z-.05,z,c,WOOD,.01)
}

/* the bays of a back wall from x0 to x1: [middle, left, right]. A round tower has slim columns by the glass, 22.5 degrees to both sides:
   there the wall has a wide pier instead of a thin upright, and the column is inside it */
const PIER=R7*PI/8;
function bays(o,W,n){
  const e=[],w=[],m=o.R?n-2:n,a=o.R?PIER:W/2;
  if(o.R){e.push(-W/2);w.push(.03)}
  for(let i=0;i<=m;i++){e.push(-a+2*a*i/m);w.push(o.R&&(i==0||i==m)?.19:.035)}
  if(o.R){e.push(W/2);w.push(.03)}
  return{e,w,L:e.slice(1).map((v,i)=>{const p=e[i]+w[i],q=v-w[i+1];return[(p+q)/2,p,q]})}
}
const uprights=(k,o,V,y0,y1,z0,z1,c)=>V.e.forEach((x,i)=>run(k,o,x-V.w[i],x+V.w[i],y0,y1,z0,V.w[i]>.1?Math.max(z1,-o.D/2+.56):z1,c,WOOD,.012));

/* ---- the bar ---- */
// a bottle on a shelf, with few corners: there are a hundred
const flask=(k,c,h)=>{
  k.la([[.036,0],[.037,h*.56],[.013,h*.76],[.016,h*.97],[.012,h],[0,h]],0,0,0,c,.05,9,GLOSS);
  k.cy(.0392,.0392,h*.22,0,h*.28,0,CREAM,0,9)
};
const DRINKS=['#5f9e58',CLAY,OCHRE,'#4a93a3',BLUSH,'#3d6e5e','#8a5a86','#c9d6d0'];
function bar(k,o){
  const{W,D}=o,w=o.core||W,a=w/2,z0=-D/2,sk=o.back||0,zb=z0+.4+sk,V=bays(o,w-.2,o.R?9:5),front=o.counter;
  bent(k,o,()=>{
    crown(k,o,-W/2,W/2,z0,D/2,'',DEEP,'#c9b490');
    // the back: cupboards, a stone worktop, and arched niches full of bottles
    const y=z0+sk;
    run(k,o,-a,a,0,TOP,z0,y+.06,DEEP,WALL,0);
    run(k,o,-a,a,.1,.9,y+.05,zb,PINE,SATIN,.01);
    run(k,o,-a,a,0,.1,y+.05,zb-.05,INK,WALL,0);
    run(k,o,-a,a,.9,.945,y+.05,zb+.03,STONE,GLOSS,.012);
    run(k,o,-a,a,.945,1.0,y+.05,y+.09,STONE,GLOSS,.008);
    uprights(k,o,V,.945,2.62,y+.06,y+.375,WALNUT);
    const mid=V.L.length>>1;
    V.L.forEach(([x,p,q],i)=>{
      arch(k,x,1.02,2.6,q-p+.02,q-p-.06,y+.3,.05,WALNUT,WOOD);
      line(k,o,p+.08,q-.08,2.46,y+.1);
      if(i==mid)return;
      // shelves with a light under each
      for(const h of[1.02,1.44,1.86]){
        run(k,o,p,q,h,h+.03,y+.06,y+.3,OAK,WOOD,.006);
        if(h>1.1)line(k,o,p+.04,q-.04,h-.006,y+.1)
      }
    });
    // cupboard doors
    k.fine(()=>{
      const m=Math.round(w/.44),e=(w-.24)/m;
      for(let i=0;i<m;i++){
        const x=(i+.5-m/2)*e;
        run(k,o,x-e/2+.012,x+e/2-.012,.13,.87,zb-.004,zb+.014,PINE,SATIN,.006);
        run(k,o,x-e/2+.055,x+e/2-.055,.19,.81,zb+.008,zb+.018,'#386a5e',SATIN,.004);
        k.sp(.014,x+(i%2?-1:1)*(e/2-.035),.62,zb+.026,BRASS,0,1,1,1,8)
      }
    });
    // the counter: round slats, a thick top with a soft nose, and a rail for your feet
    const c0=-a+(o.gap||0)+.12,c1=a-.12,f=front;
    run(k,o,c0,c1,.06,1.02,f-.5,f-.06,DEEP,SATIN,.01);
    run(k,o,c0,c1,0,.12,f-.46,f-.09,INK,WALL,0);
    slats(k,o,c0,c1,.13,.99,f-.06,PINE);
    strip(k,o,c0-.04,c1+.02,[[f+.1,1.045],[f+.112,1.062],[f+.1,1.085],[f+.08,1.092],[f-.55,1.092],[f-.56,1.08],[f-.56,1.03],[f+.08,1.03]],WALNUT,GLOSS);
    run(k,o,c0,c1,.995,1.03,f-.52,f+.02,BRASS,METAL,.008);
    line(k,o,c0+.02,c1-.02,.99,f+.012,GLOW,.012);
    run(k,o,c0,c1,.2,.232,f+.09,f+.122,BRASS,METAL,.011);
    k.fine(()=>{for(let i=0,m=Math.round((c1-c0)/.8);i<=m;i++)run(k,o,c0+.05+(c1-c0-.13)*i/m,c0+.08+(c1-c0-.13)*i/m,.2,.23,f-.05,f+.1,BRASS,METAL,0)});
    if(o.R)outside(k,o,-a+.05,a-.05,z0,WALNUT);
    if(!o.core)for(const s of[-1,1])side(k,o,s,s*W/2,z0,D/2-.02,WALNUT)
  });
  const n=V.L.length,mid=n>>1,y=z0+sk;
  // the middle: a brass porthole with the sea in it, and the name in lights
  put(k,o,0,1.8,y+.2,()=>{
    const r=Math.min(.36,(V.L[mid][2]-V.L[mid][1])*.44);
    k.cy(r,r,.02,0,0,.0,'#1f7f93',.35,44,PI/2);
    k.to(r,.045,0,0,.03,BRASS,0,0,0,TAU,44);
    k.to(r-.05,.012,0,0,.035,AQUA,.95,0,0,TAU,40);
    k.fine(()=>{
      for(let i=0;i<10;i++){const t=i/10*TAU;k.sp(.016,S(t)*r,C(t)*r,.074,'#e2bd74',0,1,1,.6,8)}
      // an anchor
      k.st([0,-.17,.02],[0,.13,.02],.016,BRASS,8);
      k.to(.034,.011,0,.165,.02,BRASS,0,0,0,TAU,16);
      k.st([-.075,.09,.02],[.075,.09,.02],.012,BRASS,8);
      tube(k,[[-.145,-.05,.02],[-.11,-.14,.02],[0,-.18,.02],[.11,-.14,.02],[.145,-.05,.02]],.015,BRASS,{n:7})
    })
  });
  const wide=o.R?2.5:1.95;
  put(k,o,0,0,D/2,()=>k.sign(NAME.bar,wide,0,2.713,.022+(o.R?wide*wide/8/(o.R-D):0),0,'#ffe2a6',DEEP));
  k.fine(()=>{
    V.L.forEach(([x,p,q],i)=>{
      const m=Math.floor((q-p-.06)/.105),four=Math.min(5,m);
      if(i!=mid)for(let r=0;r<3;r++)for(let j=0;j<m;j++){
        if(hash(i*7+j,r+2)>.88)continue;
        put(k,o,x+(j-(m-1)/2)*.105,[1.05,1.47,1.89][r],y+.19+(j%2)*.03,()=>flask(k,DRINKS[(i*5+r*3+(j>>1)+(hash(j,i)>.7?1:0))%8],.23+hash(j+i*3,r+4)*.09))
      }
      // a row of tumblers, or a bowl of lemons, on the worktop
      if(i%2||i==mid)for(let j=0;j<four;j++)put(k,o,x+(j-(four-1)/2)*.09,.945,y+.27,()=>drinkless(k,0,0,0));
      else put(k,o,x,.945,y+.25,()=>{
        k.la([[0,0],[.06,0],[.13,.055],[.124,.06],[.05,.012],[0,.012]],0,0,0,CREAM,0,24,GLOSS);
        for(let j=0;j<6;j++)k.sp(.036,S(j*2.4)*.055*(j?1:0),.05+(j==0?.03:0),C(j*2.4)*.055,j%3==1?'#8fbf4a':'#f0cb45',0,1.15,.95,.95,11)
      })
    });
    // taps, drinks and a mat on the counter
    put(k,o,o.gap?.35:0,1.092,front-.36,()=>{
      board(k,.5,.035,.12,0,.02,0,BRASS,METAL,.012);
      for(const s of[-1,0,1]){
        tube(k,[[s*.15,.03,0],[s*.15,.24,0],[s*.15,.29,.03],[s*.15,.28,.09],[s*.15,.24,.1]],.013,BRASS,{n:9});
        board(k,.034,.15,.03,s*.15,.37,0,[CLAY,CREAM,OCHRE][s+1],GLOSS,.01)
      }
      board(k,.5,.008,.16,0,.006,.13,'#22343c',18,.02)
    });
    (o.seats||[]).forEach((x,i)=>{
      if(i%2)return;
      put(k,o,x+.14,1.092,front-.08,()=>drink(k,0,0,0,['#8e2f45','#e6c76a',OCHRE,'#7fbf6a'][(i>>1)%4],i%4==0))
    });
    // globe lamps over the counter
    const L=o.lamps;
    for(const x of L)put(k,o,x,0,front-.22,()=>{
      k.st([0,2.62,0],[0,2.17,0],.006,BRASS,6);
      k.la([[0,.1],[.03,.1],[.045,.07],[.05,.03],[.046,.03],[0,.05]],0,2.09,0,BRASS,0,18,METAL);
      k.sp(.088,0,2.05,0,'#ffeac0',.95,1,1,1,18)
    })
  });
  for(const x of o.seats)put(k,o,x,0,front+.42,()=>stool(k,0,0,.77,CLAY));
  if(o.core)wings(k,o)
}
// an empty tumbler, upside down
const drinkless=(k,x,y,z)=>k.la([[.034,0],[.034,.004],[.027,.115],[.02,.12],[0,.12]],x,y,z,'#cfe8ea',.1,12,GLOSS);
/* in a long room the wall unit goes on to both ends: a frame round the place where a door can be, then a corner to sit in */
function wings(k,o){
  const{W,D}=o,z0=-D/2+o.back,zw=-D/2,a=o.core/2;
  for(const s of[-1,1]){
    const[p,q]=[a+.0,a+1.72],X=(u,v)=>s>0?[u,v]:[-v,-u];
    for(const[u,v]of[[p,p+.14],[q,q+.14]])run(k,o,...X(u,v),0,2.47,zw,z0+.42,WALNUT,WOOD,.014);
    for(const[u,v]of[[p,p+.14],[q,q+.14]])run(k,o,...X(u-.01,v+.01),0,.16,zw,z0+.43,INK,WALL,.006);
    run(k,o,...X(p,q+.14),2.3,2.47,zw,z0+.42,WALNUT,WOOD,.012);
    line(k,o,...X(p+.16,q-.02),2.29,z0+.4);
    // the corner: a padded bench under a lit shelf
    const[u,v]=[q+.14,W/2],m=s*(u+v)/2,w=v-u;
    run(k,o,...X(u,v),0,2.47,zw,z0+.05,DEEP,WALL,0);
    run(k,o,...X(u,v),.0,.3,z0+.05,z0+.62,WALNUT,WOOD,.012);
    soft(k,w-.02,.16,.56,m,.38,z0+.35,CLAY,{r:.05,puff:.02,n:3});
    for(let i=0;i<2;i++)soft(k,w/2-.02,.5,.13,m+(i-.5)*w/2,.74,z0+.13,CLAY,{r:.05,puff:.015,n:3});
    run(k,o,...X(u,v),1.5,1.535,z0+.05,z0+.28,OAK,WOOD,.008);
    line(k,o,...X(u+.03,v-.03),1.495,z0+.08);
    k.fine(()=>{
      for(let i=0;i<4;i++)k.at(m+(i-1.5)*.13,1.535,z0+.17,0,()=>flask(k,DRINKS[(i*3+(s>0?1:4))%8],.24+hash(i,s+3)*.08));
      slabOf(k,[[-.3,0],[.3,0],[.3,.36],[-.3,.36]],.025,m,1.92,z0+.07,BRASS,METAL);
      slabOf(k,[[-.27,.03],[.27,.03],[.27,.33],[-.27,.33]],.028,m,1.92,z0+.072,'#e8dcc0',SATIN);
      // a small fish, framed
      k.sp(.1,m,2.1,z0+.088,s>0?CLAY:NAVY,0,1.35,.62,.12,18);
      slabOf(k,[[.1,0],[.19,.07],[.19,-.07]],.012,m,2.1,z0+.09,s>0?CLAY:NAVY)
    })
  }
}

/* ---- the clothes shop ---- */
const WEAR=[CLAY,NAVY,OCHRE,SAGE,CREAM,'#4a93a3',BLUSH,PINE];
// a tailor's dummy in a jumper, on a stand
function dummy(k,c,c2,h=0){
  k.la([[0,0],[.17,0],[.175,.012],[.03,.03],[.014,.05],[.014,.78],[0,.78]],0,h,0,BRASS,0,24,METAL);
  // a skirt or wide trousers, a jumper, a neck
  k.add(new T.LatheGeometry([[.14,.92],[.175,.8],[.2,.62],[.21,.5],[.19,.5]].reverse().map(p=>new T.Vector2(...p)),26),c2,0,k.m(0,h,0,0,0,0,1,1,.74),CLOTH);
  k.add(new T.LatheGeometry([[.17,.83],[.186,.85],[.176,.9],[.145,1.02],[.16,1.16],[.185,1.3],[.17,1.38],[.1,1.43],[.062,1.445],[.055,1.47]].map(p=>new T.Vector2(...p)),26),c,0,k.m(0,h,0,0,0,0,1.08,1,.68),CLOTH);
  k.la([[.045,1.44],[.043,1.53],[.03,1.56],[0,1.565]],0,h,0,OAT,0,18,CLOTH);
  k.sp(.024,0,h+1.585,0,BRASS,0,1,1,1,12);
  for(const s of[-1,1])tube(k,[[s*.165,h+1.33,0],[s*.235,h+1.2,.01],[s*.25,h+1.02,.03],[s*.2,h+.88,.09]],.047,c,{n:10,kind:CLOTH,seg:12});
  k.fine(()=>{
    // a scarf
    k.to(.075,.03,0,h+1.44,0,c2,0,PI/2,0,TAU,22);
    pad(k,.07,.26,.03,.05,h+1.14,.128,c2,.008)
  })
}
// folded jumpers: a few soft edged slabs each, because a shop has a hundred
const pad=(k,w,h,d,x,y,z,c,e=.014,kd=CLOTH)=>{
  const o={},a=x-w/2,b=x+w/2;
  strip(k,o,a,b,[[z+d/2,y+e],[z+d/2,y+h-e],[z+d/2-e,y+h],[z-d/2+e,y+h],[z-d/2,y+h-e],[z-d/2,y+e]],c,kd)
};
const folded=(k,c,n,sd)=>{for(let i=0;i<n;i++)pad(k,.25+hash(i,sd)*.02,.043,.22,(hash(i,sd+2)-.5)*.014,i*.046,0,c[(i+sd)%c.length])};
const hat=(k,c,b)=>{
  k.la([[0,.105],[.05,.105],[.082,.085],[.092,.02],[.1,.012],[.17,.006],[.172,0],[0,0]].reverse(),0,0,0,c,0,26,CLOTH);
  k.cy(.0945,.096,.022,0,.03,0,b,0,26)
};
const boot=(k,c)=>{
  for(const s of[-1,1]){
    pad(k,.076,.024,.21,s*.055,0,.02,'#2a363c',.006,SATIN);
    k.sp(.052,s*.055,.052,.055,c,0,.68,.8,1.35,10);
    k.la([[.036,.03],[.037,.12],[.042,.25],[.036,.25],[0,.2]],s*.055,0,-.035,c,0,10,CLOTH)
  }
};
function clothes(k,o){
  const{W,D}=o,z0=-D/2,sk=o.back||0,y=z0+sk,zb=y+.46,V=bays(o,W-.24,o.R?7:3),open=o.open/2,zf=D/2;
  bent(k,o,()=>{
    crown(k,o,-W/2,W/2,z0,D/2,'','#7a3d2c');
    // a floor of its own, let in with a strip of brass
    run(k,o,-W/2+.12,W/2-.12,0,.012,zb,zf-.03,'#b3a58c',WALL,0);
    run(k,o,-W/2+.12,W/2-.12,0,.016,zf-.06,zf-.03,BRASS,METAL,0);
    run(k,o,-W/2,W/2,0,TOP,z0,y+.06,PEARL,WALL,0);
    if(o.R)outside(k,o,-W/2+.05,W/2-.05,z0,'#8a5136');
    // the back wall: tall oak bays, each lit from above
    run(k,o,-W/2+.12,W/2-.12,0,.1,y+.06,zb-.04,INK,WALL,0);
    run(k,o,-W/2+.12,W/2-.12,.1,.16,y+.06,zb,OAK,WOOD,.01);
    run(k,o,-W/2+.12,W/2-.12,2.42,2.62,y+.06,zb,OAK,WOOD,.01);
    uprights(k,o,V,.16,2.42,y+.06,zb,OAK);
    V.L.forEach(([x,a,b],i)=>{
      const t=o.bays[i];
      run(k,o,a,b,.16,2.42,y+.058,y+.075,t=='mirror'?OAK:'#e6dcc8',WALL,0);
      line(k,o,a+.03,b-.03,2.412,zb-.06);
      if(t=='hang'){
        run(k,o,a,b,1.86,1.885,y+.24,y+.265,BRASS,METAL,.009);
        run(k,o,a,b,.5,.53,y+.075,zb-.02,OAK,WOOD,.008);
        line(k,o,a+.03,b-.03,.492,zb-.06)
      }else if(t=='fold')for(const h of[.62,1.06,1.5,1.94]){
        run(k,o,a,b,h,h+.028,y+.075,zb-.02,OAK,WOOD,.008);
        line(k,o,a+.03,b-.03,h-.006,zb-.06)
      }
    });
    for(const s of[-1,1]){
      side(k,o,s,s*W/2,z0,zf-.02,'#8a5136',CREAM);
      // a show window on each side of the way in
      const[u,v]=s>0?[open,W/2-.12]:[-W/2+.12,-open];
      run(k,o,u,v,0,.12,zf-.6,zf-.05,INK,WALL,0);
      run(k,o,u,v,.12,.4,zf-.62,zf-.03,'#8a5136',WOOD,.012);
      run(k,o,u,v,.4,.425,zf-.63,zf-.02,STONE,GLOSS,.007);
      const g=new T.PlaneGeometry(v-u,2.03,o.R?5:1,1);
      k.gl(g,k.m((u+v)/2,1.44,zf-.06));
      const e=s>0?u:v;
      run(k,o,e-.028,e+.028,0,2.45,zf-.09,zf-.034,BRASS,METAL,.008);
      run(k,o,u,v,2.06,2.085,zf-.075,zf-.045,BRASS,METAL,.006)
    }
  });
  const wide=o.R?1.75:1.55;
  put(k,o,0,0,zf,()=>k.sign(NAME.clothes,wide,0,2.713,.022+(o.R?wide*wide/8/(o.R-D):0),0,'#ffe2a6','#7a3d2c'));
  // what is in the bays
  V.L.forEach(([x,a,b],i)=>{
    const t=o.bays[i],w=b-a,c3=w>.8?[-1,0,1]:w>.5?[-.5,.5]:[0];
    if(t=='hang'){
      const m=Math.floor((w-.12)/.115),one=j=>put(k,o,x+(j-(m-1)/2)*.115,1.745,y+.262,()=>shirt(k,0,0,0,WEAR[(i*3+(j>>1))%8]),PI/2-.12);
      for(let j=0;j<m;j+=2)one(j);
      k.fine(()=>{
        for(let j=1;j<m;j+=2)one(j);
        for(const s of w>.6?[-.7,.7]:[0])put(k,o,x+s*.28,.53,y+.27,()=>boot(k,s>0?WALNUT:NAVY));
        for(const s of c3)put(k,o,x+s*.28,.16,y+.27,()=>folded(k,[OAT,NAVY,SAGE],4,i+s*2+4))
      })
    }else if(t=='mirror')put(k,o,x,0,y+.09,()=>{
      const h=w/2-.05;
      slabOf(k,[[-h,.24],[h,.24],[h,2.32],[-h,2.32]],.03,0,0,0,BRASS,METAL);
      slabOf(k,[[-h+.03,.27],[h-.03,.27],[h-.03,2.29],[-h+.03,2.29]],.034,0,0,.002,'#d5dfdd',METAL)
    });
    else k.fine(()=>[.19,.648,1.088,1.528,1.968].forEach((h,r)=>c3.forEach((s,u)=>{
      const c=(i*2+r+u+7)%8;
      put(k,o,x+s*.29,h,y+.27,()=>r==4?hat(k,[OAT,NAVY,CLAY][u],[CLAY,CREAM,CREAM][u]):r==0?boot(k,[WALNUT,CLAY,NAVY][u]):folded(k,[WEAR[c],WEAR[(c+3)%8]],3+(r+u+2)%3,i+r+u+1))
    })))
  });
  // the windows: dummies, a hat, a bag
  o.show.forEach(([x,c,c2],i)=>put(k,o,x,.425,zf-.33,()=>dummy(k,c,c2),i%2?-.3:.3));
  k.fine(()=>o.extra.forEach(([x,t],i)=>put(k,o,x,.425,zf-.3,()=>{
    if(t=='hat'){k.la([[0,0],[.1,0],[.1,.012],[.02,.03],[.016,.3],[.05,.33],[0,.34]],0,0,0,OAK,0,20,WOOD);k.at(0,.3,0,0,()=>hat(k,OAT,CLAY))}
    else{soft(k,.3,.24,.13,0,.125,0,WALNUT,{r:.04,puff:.01,n:3});tube(k,[[-.08,.24,0],[-.07,.36,0],[.07,.36,0],[.08,.24,0]],.011,BRASS)}
  })));
  // the till
  put(k,o,o.till[0],0,o.till[1],()=>{
    board(k,1.0,.9,.46,0,.46,0,'#8a5136',WOOD,.02);
    board(k,1.08,.045,.54,0,.93,0,STONE,GLOSS,.03);
    k.bx(.98,.012,.02,0,.895,.24,GLOW,.95);
    k.fine(()=>{
      for(let i=0;i<13;i++)k.cy(.034,.034,.78,-.45+i*.075,.47,.225,'#8a5136',0,8,0,0,0);
      soft(k,.26,.13,.2,-.24,1.02,0,BRASS,{r:.03,puff:0,n:2,kind:METAL});
      slabOf(k,[[-.1,0],[.1,0],[.1,.12],[-.1,.12]],.02,-.24,1.1,.0,'#1d2c33',SATIN,{rx:-.3});
      k.at(.12,.953,.02,.2,()=>folded(k,[CLAY,CREAM],3,4));
      // a paper bag with handles
      slabOf(k,[[-.1,0],[.1,0],[.1,.24],[-.1,.24]],.09,.36,.953,0,CREAM);
      tube(k,[[.31,1.19,.03],[.32,1.27,.03],[.4,1.27,.03],[.41,1.19,.03]],.005,CLAY)
    })
  },o.till[2]||0);
  // a round table in the middle
  if(o.table)put(k,o,o.table[0],0,o.table[1],()=>{
    k.la([[0,0],[.24,0],[.25,.012],[.06,.04],[.035,.08],[.035,.7],[.12,.74],[0,.74]],0,0,0,BRASS,0,26,METAL);
    k.la([[0,.74],[.44,.74],[.47,.755],[.47,.775],[.45,.785],[0,.785]],0,0,0,OAK,0,40,WOOD);
    k.fine(()=>{for(let i=0;i<4;i++){const a=i*TAU/4+.4;k.at(S(a)*.26,.785,C(a)*.26,a,()=>i==3?hat(k,NAVY,CREAM):folded(k,[WEAR[i*2],WEAR[i*2+1]],3+i%2,i))}})
  })
}

/* ---- sizes. solid: boxes nobody can walk through, x0, x1, z0, z1, still in drawing space ---- */
const NAME={bar:'THE DEEP END',clothes:'DRY GOODS'};
const ends=(W,z0,z1)=>[-1,1].map(s=>s<0?[-W/2,-W/2+.13,z0,z1]:[W/2-.13,W/2,z0,z1]);
const KINDS={
  bar1:{n:'Bar, built in',mk:bar,does:'bar',act:'Sit',o:{W:9.36,D:2.3,core:3.36,back:.16,counter:.42,gap:.5,seats:[-.62,.1,.82,1.54].map(x=>x-.12),lamps:[-.7,.35,1.4]},
    solid:o=>[[-1.68,1.68,-1.15,-.56],[-1.1,1.6,-.14,.54],...[-1,1].flatMap(s=>[[1.68,1.82],[3.4,3.54]].map(([a,b])=>s>0?[a,b,-1.15,-.57]:[-b,-a,-1.15,-.57])),[-4.68,-3.54,-1.15,-.36],[3.54,4.68,-1.15,-.36]]},
  bar7:{n:'Curved bar',mk:bar,does:'bar',act:'Sit',o:{R:R7,W:7.1,D:2.7,counter:.5,gap:.9,seats:[-2.2,-1.1,0,1.1,2.2,3.0].map(x=>x-.1),lamps:[-2.1,-.7,.7,2.1]},
    solid:o=>[[-3.55,3.55,-1.35,-.92],[-2.55,3.55,-.06,.62],...ends(7.1,-1.35,1.35)]},
  bar3:{n:'Small bar, built in',mk:bar,does:'bar',act:'Sit',o:{W:3.36,D:2.3,back:.16,counter:.42,gap:.5,seats:[-.62,.1,.82].map(x=>x-.12),lamps:[-.7,.35]},
    solid:o=>[[-1.68,1.68,-1.15,-.56],[-1.1,1.6,-.14,.54],...ends(3.36,-1.15,1.15)]},
  clothes1:{n:'Clothes shop',mk:clothes,does:'shop',o:{W:3.36,D:2.6,back:.16,open:1.3,bays:['hang','fold','hang'],show:[[-1.1,CLAY,NAVY],[1.1,OCHRE,PINE]],extra:[],till:[1.22,-.0,-PI/2]},
    solid:o=>[[-1.68,1.68,-1.3,-.68],...ends(3.36,-1.3,1.3),[-1.68,-.63,.68,1.3],[.63,1.68,.68,1.3],[.94,1.55,-.54,.54]]},
  clothes7:{n:'Curved clothes shop',mk:clothes,does:'shop',o:{R:R7,W:7.1,D:2.7,open:2.9,bays:['fold','hang','fold','mirror','fold','hang','fold'],
    show:[[-2.95,CLAY,NAVY],[-2.1,SAGE,CREAM],[2.95,OCHRE,PINE],[2.1,CREAM,CLAY]],extra:[[-2.5,'bag'],[2.52,'hat']],till:[2.5,-.12,-PI/2+.2],table:[-1.5,-.1]},
    solid:o=>[[-3.55,3.55,-1.35,-.88],...ends(7.1,-1.35,1.35),[-3.55,-1.42,.72,1.35],[1.42,3.55,.72,1.35],[2.1,2.95,-.72,.46],[-2.1,-.9,-.6,.4]]}
};
const TREAT={bar:(o,x)=>[x,0,o.counter+.42,PI,'sit',.82],shop:(o,x)=>[x,0,-o.D/2+.86,PI,'shop']};
for(const t in KINDS){
  const q=KINDS[t],o=q.o,B=q.solid(o);
  // the space it really takes up
  let w=0,z0=9,z1=-9;
  const E=[];
  for(let i=0;i<=8;i++)for(const v of[-1,0,1]){
    const[x,z]=spot(o,(i/4-1)*o.W/2*.985,v*o.D/2*.985);
    E.push([x,z]);
    w=Math.max(w,Math.abs(x));
    z0=Math.min(z0,z);
    z1=Math.max(z1,z)
  }
  const place=u=>{const[x,z,r]=spot(o,u[0],u[2]);return[x,u[1],z,u[3]+r,...u.slice(4)]},
    at=(q.does=='bar'?o.seats:o.R?[-3,-1,1.1,.2]:[-1,0]).map(x=>place(TREAT[q.does](o,x)));
  ITEMS[t]={n:q.n,w:w*2,d:Math.max(z1,-z0)*2,h:2.96,built:1,does:q.does,uses:at,pts:E,
    arc(x,z,g=0){const[u,v]=flat(o,x,z);return B.some(([a,b,c,d])=>u>a-g&&u<b+g&&v>c-g&&v<d+g)},
    mk:k=>q.mk(k,o)};
  if(q.act){ITEMS[t].act=q.act;const m=at[1];ITEMS[t].seat=[m[0],.75,m[2],m[3]]}
}
const COST={bar1:[8,6,2],bar3:[5,4,1],bar7:[9,7,2],clothes1:[6,5,1],clothes7:[9,8,2]};
Object.assign(VENUES.COST,COST);
VENUES.TABS.fun.push(...Object.keys(COST));
return{COST,KINDS,spot}
})();
