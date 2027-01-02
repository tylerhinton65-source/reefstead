/* ---------- Food you can hold: what it looks like in your hand, in the food crate and in the pictures ----------
   One global: FOODKIT. The rules (what fills you, cooking, sharing) are in js/game/food.js.
   KINDS lists every food. `mk(k,lo)` models one piece at its real size around (0,0,0), long things along y. lo: a cheaper one, for a heap.
   Also here: the wheat that grows in the beds, the water bottle, and the food crate with its bins (BINS).
   Tyler, Dec 28 2026: about five things you grow, carry and cook. Never melons or potatoes, they belong to another game. */
const FOODKIT=(()=>{
const T=THREE,PI=Math.PI,TAU=PI*2,S=Math.sin,C=Math.cos;
const{Kit,hash,fishShape}=MODELS,{ITEMS,CROPS,leaf}=ROOMS;
const mix=(a,b,t)=>a+(b-a)*t,cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
const GLOSS=21,SKIN=24,LEAF=19,WOOD=29;
const col=c=>new T.Color(c),blend=(a,b,t)=>a.clone().lerp(b,cl(t));

/* ---- shapes ---- */
// a ball whose corners f moves: f(way out, angle round, height -1 to 1) gives [x,y,z]. The seam at the back is closed
function ball(k,n,m,f,c,kind,M){
  const g=new T.SphereGeometry(1,n,m),p=g.attributes.position;
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
    p.setXYZ(i,...f([x,y,z],Math.atan2(x,z),y))
  }
  g.computeVertexNormals();
  const N=g.attributes.normal,v=new T.Vector3;
  for(let j=0;j<=m;j++){
    const a=j*(n+1),b=a+n;
    v.set(N.getX(a)+N.getX(b),N.getY(a)+N.getY(b),N.getZ(a)+N.getZ(b)).normalize();
    N.setXYZ(a,v.x,v.y,v.z);
    N.setXYZ(b,v.x,v.y,v.z)
  }
  return k.add(g,c,0,M,kind)
}
// a leaf or a husk with two sides: along points P, w wide, cupped by u
function blade(k,P,w,out,c,tip,u=0){
  const p=[],q=[],ix=[],n=P.length-1,o=new T.Vector3(...out).normalize(),A=col(c),B=col(tip),K=[];
  P.forEach((a,j)=>{
    const t=j/n,d=new T.Vector3(...P[Math.min(n,j+1)]).sub(new T.Vector3(...P[Math.max(0,j-1)])).normalize(),s=d.clone().cross(o).normalize(),W=w*Math.pow(S(PI*(.18+.8*t)),.7);
    for(const e of[-1,0,1]){
      const h=Math.abs(e)*u*W;
      p.push(a[0]+s.x*e*W+o.x*h,a[1]+s.y*e*W+o.y*h,a[2]+s.z*e*W+o.z*h);
      q.push(e*.5+.5,t);
      K.push(blend(A,B,t*t).multiplyScalar(e?1:.86))
    }
    if(j<n)for(const e of[0,1]){const v=j*3+e;ix.push(v,v+3,v+1,v+1,v+3,v+4)}
  });
  for(const flip of[0,1]){
    const g=new T.BufferGeometry;
    g.setAttribute('position',new T.Float32BufferAttribute(p,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(q,2));
    g.setIndex(flip?ix.map((_,i)=>ix[i-i%3+2-i%3]):ix);
    g.computeVertexNormals();
    let i=0;
    k.add(g,()=>K[i++],0,null,LEAF)
  }
}
const inside=(k,M,f)=>{const o=k.o;k.o=o.clone().multiply(M);f();k.o=o};

/* ---- orange ---- */
const PEEL=col('#ef8420'),PEEL2=col('#f7a63a');
function orange(k,lo){
  ball(k,lo?12:36,lo?8:22,([x,y,z],a,h)=>{
    const dent=.94-.07*Math.exp(-((1-h)**2)*26)-.03*Math.exp(-((1+h)**2)*30),r=.043*dent*(1+(lo?0:.006*S(a*31+h*47)*S(h*53-a*17)));
    return[x*r,y*r*.95,z*r]
  },(x,y,z)=>blend(PEEL,PEEL2,.35+.4*S(y*60+x*20)+.25*y/.04),SKIN);
  k.sp(.0045,0,.0375,0,'#6d7d34',0,1.3,.6,1.3,8);
  if(lo)return;
  k.pipe([[0,.036,0],[.003,.047,.001],[.009,.054,.003]],.0016,'#7a6a3c');
  blade(k,[[.006,.05,.002],[.022,.062,.006],[.042,.058,.012],[.056,.046,.016]],.012,[0,1,.1],'#2f6e3c','#5da04b',.25)
}
// cut in half, for the picture: a white ring and ten juicy parts
function half(k){
  ball(k,32,16,([x,y,z])=>[x*.0405,Math.min(0,y)*.039,z*.0405],PEEL,SKIN);
  k.cy(.0405,.0405,.0016,0,.0004,0,'#fbe7c0',0,40);
  for(let i=0;i<10;i++){
    const a=i/10*TAU,s=new T.Shape,w=TAU/20-.07;
    s.moveTo(0,.004);
    for(let j=0;j<=6;j++){const t=mix(-w,w,j/6);s.lineTo(S(t)*.0355,C(t)*.0355)}
    s.closePath();
    k.add(new T.ExtrudeGeometry(s,{depth:.0008,bevelEnabled:true,bevelSize:.0006,bevelThickness:.0011,bevelSegments:2}).rotateX(-PI/2),(x,y,z)=>blend(PEEL2,PEEL,Math.hypot(x,z)/.036),0,k.m(0,.001,0,0,a),GLOSS)
  }
}

/* ---- tomato ---- */
function tomato(k,lo){
  const R=col('#cf2f22'),R2=col('#e8512e');
  ball(k,lo?14:40,lo?8:22,([x,y,z],a,h)=>{
    const top=Math.exp(-((1-h)**2)*12),r=.04*(1+.028*C(a*5)*(.4+top)-.17*top);
    return[x*r*1.06,y*r*.88,z*r*1.06]
  },(x,y,z)=>blend(R,R2,ss(-.01,.036,y)*.75+.25*hash(Math.round(x*200),Math.round(z*200))),GLOSS);
  const n=lo?5:6;
  for(let i=0;i<n;i++){
    const a=i/n*TAU+.3,s=S(a),c=C(a);
    blade(k,[[s*.002,.0315,c*.002],[s*.013,.0365,c*.013],[s*.024,.0345,c*.024],[s*.031,.031+.004*(i%2),c*.031]],.0052,[0,1,0],'#3d7a33','#6aa948',.2)
  }
  k.pipe([[0,.031,0],[.001,.042,.001],[.005,.05,.002]],.0024,'#4f8a3a')
}

/* ---- corn: rows of kernels on a cob, the husk pulled back. Grilled, it is darker with toasted spots ---- */
function corn(k,lo,hot){
  const L=.078,rows=lo?9:14,up=lo?10:21,A=col(hot?'#e8a926':'#f6cf3e'),B=col(hot?'#c9761b':'#eeb52a'),D=col('#4a2410');
  const n=rows*(lo?2:4),m=up*(lo?1:3);
  const wide=y=>{const t=(y+1)/2;return .0205*(1-.42*Math.pow(cl((t-.62)/.38),2.2))*(1-.12*Math.pow(1-t,4))};
  const at=(a,y)=>{
    const j=(y+1)/2*up,row=Math.floor(j),u=a/TAU*rows,e=Math.abs(((u%1)+1)%1-.5)*2,f=Math.abs(j-row-.5)*2;
    return[Math.pow(Math.max(0,1-e*e*e),.5)*Math.pow(Math.max(0,1-f*f*f),.5),Math.floor(u),row]
  };
  const g=new T.CylinderGeometry(1,1,2,n,m,true),p=g.attributes.position,K=[];
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=Math.atan2(x,z),[b,u,v]=at(a+PI,y),r=wide(y)+(lo?.001:.0042)*(b-.4);
    const h=hash(((u%rows)+rows)%rows,v),toast=hot?ss(.5,.95,hash(u*3.1,v*1.7)*.75+.45*S(a*3+1)*S(y*5)):0;
    p.setXYZ(i,x*r,y*L,z*r);
    K.push(blend(blend(A,B,h*.8),D,toast*.8).multiplyScalar(lo?1:.62+.38*b))
  }
  g.computeVertexNormals();
  let i=0;
  k.add(g,()=>K[i++],0,null,GLOSS);
  k.sp(.0125,0,L,0,hot?'#c98a2c':'#f0cf62',0,1,.75,1,12);
  k.cy(.009,.0065,.028,0,-L-.01,0,'#b9c47a',0,12);
  const H=lo?4:7;
  for(let i=0;i<H;i++){
    const a=i/H*TAU+.2,s=S(a),c=C(a),l=.062+.018*hash(i,4),o=.026+.018*hash(i,9);
    blade(k,[[s*.007,-L-.008,c*.007],[s*.023,-L+.012,c*.023],[s*(.024+o*.4),-L+l*.55,c*(.024+o*.4)],[s*(.024+o),-L+l*.72,c*(.024+o)],[s*(.03+o*1.5),-L+l*.5,c*(.03+o*1.5)]],.0165,[s,.15,c],hot?'#a08a4a':'#7fae4a',hot?'#6b5228':'#c3d68a',.3)
  }
  if(!lo&&!hot)for(let i=0;i<9;i++){const a=i*2.4;k.pipe([[S(a)*.004,L+.006,C(a)*.004],[S(a)*.012,L+.018,C(a)*.012],[S(a+.5)*.02,L+.02+.008*hash(i,2),C(a+.5)*.02]],.0006,'#d9b46a')}
}

/* ---- wheat: one ear, and a sheaf of them tied with string ---- */
function ear(k,P,s,c,tip,lo){
  // P: where it starts, d: which way it points
  const[a,d]=P,D=new T.Vector3(...d).normalize(),q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),D),n=lo?4:6;
  const M=new T.Matrix4().compose(new T.Vector3(...a),q,new T.Vector3(s,s,s));
  inside(k,M,()=>{
    for(let i=0;i<n;i++)for(const e of lo?[0]:[0,1,2]){
      const t=i/n,b=e*TAU/3+i*1.05,r=lo?0:.0032;
      k.sp(lo?.0066:.0042,S(b)*r,t*.044+.004,C(b)*r,i%2?c:tip,0,lo?1:.8,lo?1.3:1.75,lo?1:.8,lo?5:6)
    }
    const w=lo?3:8;
    for(let i=0;i<w;i++){const b=i*2.4,y=.008+i/w*.036;k.st([S(b)*.003,y,C(b)*.003],[S(b)*.013,y+.034,C(b)*.013],.00035,tip,3)}
  })
}
function wheat(k,lo){
  const n=lo?7:19;
  for(let i=0;i<n;i++){
    const a=i*2.4,r=Math.sqrt((i+.3)/n),x=S(a)*r,z=C(a)*r,y=.045+.022*hash(i,3)-.012*r,p=[x*.032,y,z*.032];
    k.pipe([[x*.026,-.105+.006*hash(i,7),z*.026],[x*.0085,-.022,z*.0085],p],lo?.0014:.0011,i%3?'#d8b154':'#c49a40');
    ear(k,[p,[x*.62,1,z*.62]],lo?1.15:1,'#dcae4a','#f0cf7c',lo)
  }
  k.to(.0125,.0028,0,-.022,0,'#b5483a',0,PI/2,0,TAU,lo?10:28);
  if(lo)return;
  k.to(.0127,.0026,0,-.027,0,'#c4543f',0,PI/2,0,TAU,28);
  k.pipe([[.011,-.024,.005],[.022,-.018,.012],[.026,-.03,.014],[.013,-.026,.007]],.0015,'#c4543f');
  k.pipe([[.012,-.024,.006],[.019,-.042,.012],[.022,-.056,.011]],.0014,'#b5483a')
}

/* ---- bread: a loaf with a dark crust, three pale cuts and a dust of flour. It lies along y so it fits a hand ---- */
function bread(k,lo){
  const L=.088,crust=col('#b5702c'),dark=col('#7d4318'),pale=col('#f1d49a'),flour=col('#f7ead0');
  const cut=(y,a)=>{let v=0;for(const c of[-.045,0,.045])v=Math.max(v,Math.exp(-(((y-c)-a*.017)**2)/.000032));return v*ss(1.05,.55,Math.abs(a))};
  ball(k,lo?16:56,lo?10:48,([x,y,z],a,h)=>{
    const w=Math.pow(1-Math.pow(Math.abs(h),2.7),.5),n=Math.hypot(x,z)||1,X=x/n,Z=z/n,Y=h*L;
    // flat below, and a cut opens up like a mouth
    const q=cut(Y,a),r=w*(1+.012*S(h*19+a*3))-(lo?.05:.1)*q*w+.05*w*(cut(Y-.006,a)+cut(Y+.006,a))*(1-q);
    return[X*r*.039,Y,Math.max(-.02,Z*r*.036)]
  },(x,y,z)=>{
    const a=Math.atan2(x,z),q=cut(y,a),n=hash(Math.round(x*900),Math.round(y*900+z*500));
    return blend(blend(blend(crust,dark,ss(.004,-.02,z)*.7+.3*ss(.055,.088,Math.abs(y))),pale,q),flour,z>0?(1-q)*ss(.62,1,n)*.5:0)
  },7*0+SKIN)
}

/* ---- fish: the same silver pink ones that swim in the pen. Grilled, it is on a stick with lemon and herbs ---- */
function fish(k,lo){
  inside(k,k.m(0,0,0,-PI/2,PI/2),()=>fishShape(k,'#ef8f78',lo?.15:.17,{tall:1.3,stripe:'#ffe3d2',hi:lo?0:1}))
}
function grilled(k,lo){
  // toasted: brown all over, paler on the belly, with dark stripes from the grill
  const K=k.cur,a=K.p.length;
  inside(k,k.m(0,.022,0,-PI/2,PI/2),()=>fishShape(k,'#c27a34',.16,{tall:1.3,hi:lo?0:1}));
  const M=k.o.clone().invert(),v=new T.Vector3,A=col('#b0622a'),B=col('#f3bd74'),D=col('#3a1c0c');
  for(let i=a;i<K.p.length;i+=3){
    v.set(K.p[i],K.p[i+1],K.p[i+2]).applyMatrix4(M);
    const l=(K.c[i]+K.c[i+1]+K.c[i+2])/3,q=blend(blend(A,B,l*1.15),D,ss(.55,.9,S((v.y+v.z*.6)*230))*.75);
    if(l<.02)continue;
    K.m[i+1]=GLOSS; // no silver shine left on it
    K.c[i]=q.r;
    K.c[i+1]=q.g;
    K.c[i+2]=q.b
  }
  k.cy(.0028,.0034,.235,0,-.012,0,'#c9a66b',0,8);
  k.add(new T.ConeGeometry(.0028,.014,8),'#8a5a30',0,k.m(0,.112,0),WOOD);
  if(lo)return;
  // a slice of lemon on the stick below it, and a sprig of green
  inside(k,k.m(0,-.066,0,.1,0,.12),()=>{
    k.cy(.021,.021,.006,0,0,0,'#f2c81f',0,32);
    for(const e of[-1,1]){
      k.cy(.0185,.0185,.0004,0,e*.0032,0,'#fdf3c4',0,32);
      for(let i=0;i<8;i++){const a=i/8*TAU;k.sp(.0062,S(a)*.0105,e*.0034,C(a)*.0105,'#f7dc52',0,.75,.08,1.1,10,0,a)}
    }
  });
  for(let i=0;i<7;i++){const a=i*2.4;blade(k,[[0,-.05,0],[S(a)*.012,-.045+.003*i,C(a)*.012],[S(a)*.024,-.044+.003*i,C(a)*.024]],.0042,[0,1,0],'#3f7f3c','#8cc063',.2)}
}

/* ---- crab: the one that walks about outside (creatures.js), made small. Steamed, it is bright orange, on a plate with lemon ---- */
const CRABS=.38;
function crab(k,lo,hot){
  const K=k.cur,a=K.p.length,RED=col('#e2441c'),SUN=col('#ff9a4a');
  if(lo){
    // plain, for the crates: eight of the real one would be more corners than the rest of the room
    const A=hot?'#e2501f':'#a8401f',B=hot?'#ff9a4a':'#d9693a';
    k.sp(.036,0,.036,0,A,0,1,.55,.68,10);
    for(const s of[-1,1]){
      for(let i=0;i<4;i++){
        const t=.45-i*.34,x=s*C(t),z=S(t);
        k.st([x*.03,.034,z*.022],[x*.056,.05,z*.05],.004,B,4);
        k.st([x*.056,.05,z*.05],[x*.084,.002,z*.075],.003,A,4)
      }
      k.st([s*.03,.036,.014],[s*.062,.04,.04],.007,B,5);
      k.sp(.0155,s*.06,.04,.058,A,0,.8,.8,1.35,7)
    }
    for(let i=a;i<K.p.length;i+=3)K.m[i+1]=GLOSS;
    return
  }
  inside(k,k.m(0,0,0,0,0,0,CRABS,CRABS,CRABS),()=>CREATURES.crab(!lo,{kit:k}));
  for(let i=a;i<K.p.length;i+=3){
    K.m[i+1]=GLOSS;
    if(!hot)continue;
    const l=(K.c[i]+K.c[i+1]+K.c[i+2])/3;
    if(l<.02)continue;
    const q=blend(RED,SUN,ss(.04,.55,l));
    K.c[i]=q.r;
    K.c[i+1]=q.g;
    K.c[i+2]=q.b
  }
}
function steamed(k,lo){
  plate(k,.096);
  inside(k,k.m(0,.006,-.006),()=>crab(k,lo,true));
  if(lo)return;
  inside(k,k.m(.06,.018,.042,.5,.3,-.25,.62,.62,.62),()=>halfLemon(k));
  sprig(k,-.058,.012,.04,5,.02)
}

/* ---- apple: round shoulders, a dimple at both ends, red with yellow streaks ---- */
const apples=(a,b,y,kind=GLOSS)=>(k,lo)=>{
  const R=col(a),R2=col(b),Y=col(y);
  ball(k,lo?14:48,lo?10:30,([x,y,z],a,h)=>{
    const top=Math.exp(-((1-h)**2)*16),low=Math.exp(-((1+h)**2)*16),r=.04*(1+.03*C(a*5)*(low+.15)),w=1+.11*h-.05*h*h;
    return[x*r*w,y*r*1.06*(1-.36*top-.2*low)+.002,z*r*w]
  },(x,y,z)=>{
    const a=Math.atan2(x,z),t=hash(Math.round(a*11),3),d=Math.hypot(x,z);
    return blend(blend(R,R2,.25+.75*t),Y,ss(.021,.006,d)*(y>0?.85:.5)+(t>.75?.22*ss(-.03,.03,y):0))
  },kind);
  k.pipe([[0,.024,0],[.002,.036,.001],[.006,.049,.003]],.0019,'#5b3f28');
  if(lo)return;
  blade(k,[[.004,.041,.002],[.018,.053,.007],[.034,.055,.013],[.046,.047,.018]],.0115,[0,1,.1],'#3f7d3a','#86b85a',.25)
};
const apple=apples('#8f1418','#c42a22','#c9b04a'),gold=apples('#dc9a1c','#ffd04a','#fff0b0',2);

/* ---- meals from the kitchen, on a plate or in a bowl of their own ---- */
const CHINA='#f3eee2',CLAY='#c9683f',HERB='#4f8f3d';
const plate=(k,r=.082)=>{
  k.la([[0,-.012],[r*.55,-.012],[r*.6,-.009],[r,.004],[r*1.01,.007],[r*.97,.0075],[r*.62,-.002],[0,-.004]],0,0,0,CHINA,0,52,GLOSS);
  k.to(r*.93,.0011,0,.0058,0,'#3aa79a',0,PI/2,0,TAU,52)
};
const sprig=(k,x,y,z,n=5,l=.017)=>{for(let i=0;i<n;i++){const a=i*2.4;blade(k,[[x,y,z],[x+S(a)*l*.5,y+.006,z+C(a)*l*.5],[x+S(a)*l,y+.004,z+C(a)*l]],l*.27,[0,1,0],'#3f7f3c','#8cc063',.2)}};
// tomato soup: a deep clay bowl, a swirl of cream, a leaf, and a piece of toast on the rim
const soups=(broth,cream)=>(k,lo)=>{
  k.la([[0,-.036],[.034,-.036],[.036,-.03],[.052,-.022],[.069,.004],[.073,.028],[.075,.031],[.071,.031],[.066,.006],[.05,-.018],[0,-.022]],0,0,0,CLAY,0,lo?18:52,GLOSS);
  k.to(.0725,.0018,0,.0305,0,CHINA,0,PI/2,0,TAU,lo?18:52);
  k.cy(.0698,.0698,.002,0,.021,0,broth,0,lo?18:48,0,0,0);
  if(lo)return;
  const P=[];
  for(let i=0;i<=40;i++){const t=i/40,a=t*TAU*1.9,r=.006+.04*t;P.push([S(a)*r,.0226,C(a)*r])}
  k.pipe(P,.0016,cream);
  for(let i=0;i<22;i++){const a=i*2.4,r=.06*Math.sqrt((i+.5)/22);k.sp(.0011,S(a)*r,.0225,C(a)*r,i%3?'#2f4a26':'#8a2a12',0,1.4,.5,1,5)}
  sprig(k,.004,.024,-.003,5,.02);
  inside(k,k.m(.054,.034,-.03,.35,.5,-.75),()=>{inside(k,k.m(0,0,0,0,0,0,.1,.1,.1),()=>{k.rb(.5,.12,.62,.09,0,0,0,'#c98a43',0,0,SKIN);k.rb(.43,.135,.55,.08,0,0,0,'#edcb86',0,0,SKIN)})})
};
const soup=soups('#d2431f','#fbeedd'),soupc=soups('#e08a1e','#fff3d6');
// pasta: a nest of ribbons, tomato sauce over the top, a little cheese and basil
function pasta(k,lo){
  plate(k,.086);
  const n=lo?6:26;
  for(let i=0;i<n;i++){
    const a=i*2.4,r=.012+.034*hash(i,3),h=.008+.032*hash(i,7)*(1-r/.06),P=[],turn=1.6+hash(i,5)*2.2,m=lo?6:12;
    for(let j=0;j<=m;j++){const t=j/m,b=a+turn*t*PI*.7,q=r+.014*S(t*PI*2+i);P.push([S(b)*q,Math.max(.002,h+.007*S(t*PI*3+i*1.7)),C(b)*q])}
    k.pipe(P,lo?.004:.0026,i%3?'#efcf7c':'#e4bb5d')
  }
  ball(k,lo?12:30,lo?6:14,([x,y,z],a,h)=>{const r=.031*(1+.16*S(a*3+1)+.1*S(a*7));return[x*r,.032+Math.max(-.012,y*.015)+.002*S(a*5+h*9),z*r]},(x,y,z)=>blend(col('#a92c14'),col('#dd5427'),hash(Math.round(x*600),Math.round(z*600))),GLOSS);
  if(lo)return;
  for(let i=0;i<5;i++){const a=i*2.4+.5;k.sp(.0068,S(a)*.021,.043,C(a)*.021,'#c93a1e',0,1.2,.75,1,10)}
  for(let i=0;i<20;i++){const a=i*2.4,r=.026*Math.sqrt(i/20);k.bx(.007,.0012,.0016,S(a)*r,.0505-.0045*(i/20)*2.2,C(a)*r,'#fff0c4',0,a*3,0,.2)}
  sprig(k,0,.049,0,4,.019)
}
// apple pie: a woven top with the apples shining through, one slice pulled out
function pie(k,lo){
  k.la([[0,-.024],[.058,-.024],[.075,.004],[.078,.006],[.074,.008],[.056,-.018],[0,-.018]],0,0,0,'#a9b6b8',0,lo?18:48,2);
  k.cy(.0715,.06,.022,0,-.006,0,'#c9731f',0,lo?18:44);
  const N=lo?3:5;
  for(let i=0;i<N;i++)for(const s of[0,1]){
    const o=(i-(N-1)/2)*(.128/N),l=Math.sqrt(Math.max(0,.068*.068-o*o)),P=[],m=lo?2:12;
    for(let j=0;j<=m;j++){const u=(j/m*2-1)*l,y=.0095+(lo?0:.0022*C(u*PI*N/.128+(i+s)*PI));P.push(s?[o,y,u]:[u,y,o])}
    for(const e of lo?[0]:[-.0036,0,.0036])k.pipe(P.map(p=>s?[p[0]+e,p[1]-Math.abs(e)*.2,p[2]]:[p[0],p[1]-Math.abs(e)*.2,p[2]+e]),lo?.006:.003,i%2?'#dca154':'#d3923f')
  }
  // the rim, pressed with a thumb all the way round
  const M=lo?12:30;
  for(let i=0;i<M;i++){const a=i/M*TAU;k.sp(lo?.0125:.0074,S(a)*.0715,.0085,C(a)*.0715,i%2?'#d99a48':'#e5ae62',0,1.25,.8,.95,lo?5:9,0,a)}
  if(lo)return;
  for(let i=0;i<9;i++){const a=i*2.4,r=.05*Math.sqrt((i+.4)/9);k.sp(.0085,S(a)*r,.0045,C(a)*r,'#eda63c',0,1.3,.45,1,10)}
  sprig(k,.002,.013,.002,3,.016)
}
// a glass of juice with a straw and a slice on the rim. c: what is in it
const glass=(c,c2,slice)=>(k,lo)=>{
  k.la([[0,-.047],[.0235,-.047],[.0285,.03],[.0285,.033],[0,.033]],0,0,0,(x,y,z)=>blend(col(c),col(c2),ss(-.045,.035,y)),.1,lo?14:36,GLOSS);
  k.gl(new T.LatheGeometry([[0,-.054],[.026,-.054],[.028,-.05],[.0335,.052],[.0325,.053],[.0315,.052],[.0255,-.047]].map(p=>new T.Vector2(...p)),lo?14:36),k.m(0,0,0));
  if(lo)return;
  for(let i=0;i<14;i++){const a=i*2.4,r=.024*Math.sqrt((i+.5)/14);k.sp(.003+.002*hash(i,2),S(a)*r,.0335,C(a)*r,c2,.1,1,.5,1,7)}
  k.st([-.012,-.03,.004],[.02,.088,-.012],.0027,'#fdf7ea',10);
  for(let i=0;i<5;i++){const t=.62+i*.075;k.sp(.0031,mix(-.012,.02,t),mix(-.03,.088,t),mix(.004,-.012,t),'#ff6f4a',0,1,.8,1,8)}
  inside(k,k.m(-.031,.055,.006,PI/2-.15,0,.25),()=>slice(k))
};
const juiceO=glass('#f08a1c','#ffc24a',k=>{
  k.cy(.021,.021,.0045,0,0,0,PEEL,0,30);
  for(const e of[-1,1]){k.cy(.0192,.0192,.0004,0,e*.0025,0,'#fbe7c0',0,30);for(let i=0;i<9;i++){const a=i/9*TAU;k.sp(.0062,S(a)*.0112,e*.0026,C(a)*.0112,'#f79a2e',0,.68,.08,1.15,9,0,a)}}
}),juiceA=glass('#c98a26','#f0c65a',k=>{
  k.cy(.0205,.0205,.0045,0,0,0,'#bf2c22',0,30);
  for(const e of[-1,1]){k.cy(.019,.019,.0004,0,e*.0025,0,'#fbf1cf',0,30);for(let i=0;i<5;i++){const a=i/5*TAU;k.sp(.0028,S(a)*.0052,e*.0027,C(a)*.0052,'#5a3420',0,.55,.2,1.3,8,0,a)}}
});

/* ---- what grows from seeds you find at the landmarks (js/game/seeds.js, WHERE) ---- */
const RIND=col('#eebf1c'),RIND2=col('#ffe25a');
function lemon(k,lo){
  ball(k,lo?12:34,lo?8:24,([x,y,z],a,h)=>{
    const r=.031*(1-.1*h*h)*(1+(lo?0:.007*S(a*29+h*41)*S(h*47-a*13))),tip=.012*Math.pow(Math.abs(h),14);
    return[x*r,y*.039+Math.sign(h)*tip,z*r]
  },(x,y)=>blend(RIND,RIND2,.4+.35*S(y*70+x*30)),SKIN);
  k.sp(.004,0,-.0505,0,'#9a9a3c',0,1.2,.6,1.2,8);
  if(!lo)blade(k,[[.002,-.051,0],[.018,-.062,.006],[.036,-.06,.012],[.05,-.05,.014]],.011,[0,-1,.1],'#2f6e3c','#5da04b',.25)
}
function halfLemon(k){
  ball(k,32,16,([x,y,z])=>[x*.031,Math.min(0,y)*.045,z*.031],RIND,SKIN);
  k.cy(.031,.031,.0016,0,.0004,0,'#fff6cf',0,36);
  for(let i=0;i<9;i++){const a=i/9*TAU;k.sp(.0088,S(a)*.0168,.0012,C(a)*.0168,'#f7d94a',0,.72,.12,1.3,10,0,a)}
}
function carrot(k,lo){
  ball(k,lo?10:28,lo?10:34,([x,y,z],a,h)=>{
    const u=(1-h)/2,r=.0205*Math.pow(1-u,.62)*(1+.35*Math.exp(-u*9))*Math.min(1,u*14+.25)*(1+(lo?0:.035*Math.max(0,S(u*70+a*1.3))));
    return[x/Math.max(.05,Math.hypot(x,z))*r,.055-u*.145,z/Math.max(.05,Math.hypot(x,z))*r]
  },(x,y,z)=>blend(col('#e8701a'),col('#f79a3a'),.5+.4*S(y*420+x*60)),SKIN);
  const n=lo?4:11;
  for(let i=0;i<n;i++){
    const a=i*2.4,l=.05+.03*hash(i,3),x=S(a)*.004,z=C(a)*.004;
    k.pipe([[x,.052,z],[x*2.4,.052+l*.6,z*2.4],[x*5,.052+l,z*5]],lo?.0022:.0014,i%2?'#5a9a42':'#76b552');
    for(let j=1;j<(lo?2:6);j++)for(const s of[-1,1]){const t=.35+j*.13,q=.012*(1.3-t);blade(k,[[x*5*t,.052+l*t,z*5*t],[x*5*t+C(a)*s*q,.056+l*t,z*5*t-S(a)*s*q],[x*5*t+C(a)*s*q*1.8,.058+l*t,z*5*t-S(a)*s*q*1.8]],.0032,[0,1,.2],'#4d9640','#86c25c')}
  }
}
function lettuce(k,lo){
  k.sp(.03,0,-.004,0,'#dbe9a0',0,1,.9,1,lo?8:18);
  const n=lo?9:30;
  for(let i=0;i<n;i++){
    const t=i/n,a=i*2.4,out=.062*(1-t*.75),h=mix(.012,.05,t),P=[];
    for(let j=0;j<=(lo?3:7);j++){const u=j/(lo?3:7);P.push([S(a)*out*S(u*1.7),-.036+(h+.036)*Math.pow(u,1.25)+(lo?0:.0024*S(u*17+i)),C(a)*out*S(u*1.7)])}
    blade(k,P,.026*(1.1-t*.45),[S(a)*.6,.7,C(a)*.6],i%3?'#8dbf4a':'#a7d060',i%4?'#5c9e36':'#79b445',.35)
  }
}
function berry(k,lo){
  ball(k,lo?10:30,lo?8:22,([x,y,z],a,h)=>{const u=(1-h)/2,r=.021*(1.06-.62*u*u)*(1+.04*S(a*3));return[x*r,y*.0265+.002*h,z*r]},(x,y,z)=>blend(col('#c5162b'),col('#ef4a45'),.45+.3*S(x*90+y*50)),GLOSS);
  if(!lo)for(let i=0;i<44;i++){const u=(i+.5)/44,h=1-2*u,q=Math.sqrt(1-h*h),a=i*2.4,r=.0214*(1.06-.62*Math.pow((1-h)/2,2))*q;k.sp(.0011,S(a)*r,h*.0265+.002*h,C(a)*r,'#ffd98a',0,.8,1.5,.8,5)}
  for(let i=0;i<(lo?4:7);i++){const a=i/(lo?4:7)*TAU;blade(k,[[0,.0275,0],[S(a)*.01,.0305,C(a)*.01],[S(a)*.02,.026,C(a)*.02]],.0055,[0,1,0],'#4d9a3c','#7cc255',.2)}
  k.pipe([[0,.027,0],[.002,.036,.001],[.006,.043,.002]],.0013,'#6f9a45')
}
// a deep bowl of leaves and tomato
function salad(k,lo){
  k.la([[0,-.034],[.03,-.034],[.032,-.03],[.052,-.018],[.07,.006],[.078,.028],[.079,.031],[.075,.031],[.066,.008],[.05,-.013],[0,-.02]],0,0,0,'#b98148',0,lo?18:52,WOOD);
  const n=lo?8:34;
  for(let i=0;i<n;i++){
    const a=i*2.4,r=.058*Math.sqrt((i+.4)/n),y=.03+.022*(1-r/.06)+.006*hash(i,2),l=.024+.012*hash(i,5),b=a+hash(i,7)*2;
    blade(k,[0,1,2,3].map(j=>{const u=j/3-.5;return[S(a)*r+S(b)*l*u*2,y+.008*S(j*1.9+i),C(a)*r+C(b)*l*u*2]}),.017,[.2*S(i),1,.2*C(i)],i%3?'#8dbf4a':'#c0dc7c',i%4?'#5c9e36':'#79b445',.35)
  }
  for(let i=0;i<(lo?3:7);i++){const a=i*2.4+.8,r=.045*Math.sqrt((i+.4)/7);k.sp(.0125,S(a)*r,.056-.012*r/.045,C(a)*r,i%2?'#d9402f':'#e8583a',0,1,.85,1,lo?8:18,0,0,0,GLOSS)}
  if(!lo)for(let i=0;i<16;i++){const a=i*2.4,r=.05*Math.sqrt((i+.4)/16);k.bx(.009,.0014,.0022,S(a)*r,.064-.016*r/.05,C(a)*r,'#fff0c4',0,a*3,.2,.2)}
}
// a small pastry shell, cream, and strawberries standing on it
function tart(k,lo){
  k.cy(.07,.056,.024,0,-.012,0,'#d8923f',0,lo?18:44);
  const M=lo?12:32;
  for(let i=0;i<M;i++){const a=i/M*TAU;k.sp(lo?.011:.0068,S(a)*.069,.002,C(a)*.069,i%2?'#d99a48':'#e9b565',0,1,1.1,1,lo?5:9)}
  k.cy(.063,.063,.004,0,.001,0,'#fff3d9',0,lo?18:40);
  const n=lo?5:12;
  for(let i=0;i<n;i++){
    const r=i?(i<5?.024:.049):0,a=i<5?i*TAU/4:(i-5)*TAU/7+.3;
    inside(k,k.m(S(a)*r,.02,C(a)*r,PI,a,0,.82,.82,.82),()=>ball(k,lo?8:20,lo?6:14,([x,y,z],b,h)=>{const u=(1+(-h))/2,q=.021*(1.06-.62*u*u);return[x*q,y*.024,z*q]},(x,y)=>blend(col('#c5162b'),col('#ef4a45'),.4+y*14),GLOSS))
  }
  if(!lo)sprig(k,.004,.043,.002,4,.017)
}
const lemonade=glass('#f0d04a','#fff0a0',k=>{
  k.cy(.0205,.0205,.0045,0,0,0,RIND,0,30);
  for(const e of[-1,1]){k.cy(.0188,.0188,.0004,0,e*.0025,0,'#fff6cf',0,30);for(let i=0;i<9;i++){const a=i/9*TAU;k.sp(.006,S(a)*.011,e*.0026,C(a)*.011,'#f7d94a',0,.68,.08,1.15,9,0,a)}}
});

/* ---- sea grapes, a handful ---- */
function grapes(k,lo){
  const n=lo?2:5;
  for(let i=0;i<n;i++){
    const a=i*2.4,x=S(a)*.02,z=C(a)*.02,h=.075+.03*hash(i,3);
    k.pipe([[x*.2,-.06,z*.2],[x*.6,-.01,z*.6],[x*1.4,h-.03,z*1.4]],.0016,'#3f8f3a');
    for(let j=0;j<(lo?7:15);j++){const u=j/15*(lo?2:1),b=j*2.4,w=.0085*(1.25-u*.5);k.sp(w,x*(.4+u)+S(b)*w*1.05,mix(-.035,h-.03,u),z*(.4+u)+C(b)*w*1.05,j%3?'#8fdc3f':'#c4f06a',.12,1,1.12,1,lo?6:12)}
  }
}

/* ---- the water bottle: clear, with a coral cap you can open with your teeth ---- */
function bottle(k){
  const side=[[0,-.095],[.028,-.095],[.0325,-.09],[.0325,-.03],[.0305,-.024],[.0305,.004],[.0325,.01],[.0325,.052],[.027,.07],[.0165,.08],[.0165,.088]];
  k.la(side.slice(0,-1).map(([r,y])=>[Math.max(0,r-.0022),y+(y<-.09?.003:-.004)]).concat([[0,.074]]),0,0,0,'#5fc4dd',.12,40,GLOSS);
  k.gl(new T.LatheGeometry(side.map(p=>new T.Vector2(...p)),40),k.m(0,0,0));
  k.cy(.0195,.0195,.02,0,.094,0,'#f8653c',0,28);
  for(let i=0;i<18;i++){const a=i/18*TAU;k.bx(.002,.018,.002,S(a)*.0195,.094,C(a)*.0195,'#d9502c',0,a)}
  k.cy(.009,.0115,.016,0,.111,0,'#eef4f2',0,20);
  k.sp(.009,0,.119,0,'#eef4f2',0,1,.5,1,16);
  k.cy(.0337,.0337,.026,0,-.01+.0,0,'#173f4c',0,40);
  // three waves on the band
  for(let j=0;j<3;j++){
    const P=[];
    for(let i=0;i<=12;i++){const a=-.6+i*.1;P.push([S(a)*.0345,-.017+j*.0068+.0014*S(i*1.05),C(a)*.0345])}
    k.pipe(P,.0011,'#8ff5e4',.6)
  }
  k.to(.0326,.0012,0,-.091,0,'#c9eef2',0,PI/2,0,TAU,40)
}

/* ---- every food. n: its name, one: the name of a single one ---- */
const KINDS={
  orange:{n:'Oranges',one:'orange',mk:orange},
  tomato:{n:'Tomatoes',one:'tomato',mk:tomato},
  corn:{n:'Corn',one:'corn',mk:corn},
  wheat:{n:'Wheat',one:'wheat',mk:wheat},
  fish:{n:'Fresh fish',one:'fish',mk:fish},
  bread:{n:'Bread',one:'loaf of bread',mk:bread},
  hotcorn:{n:'Grilled corn',one:'grilled corn',mk:(k,lo)=>corn(k,lo,true)},
  hotfish:{n:'Grilled fish',one:'grilled fish',mk:grilled},
  crab:{n:'Fresh crab',one:'crab',mk:crab},
  hotcrab:{n:'Steamed crab',one:'steamed crab',mk:steamed},
  apple:{n:'Apples',one:'apple',mk:apple},
  soup:{n:'Tomato soup',one:'bowl of tomato soup',mk:soup},
  pasta:{n:'Tomato pasta',one:'plate of pasta',mk:pasta},
  pie:{n:'Apple pie',one:'apple pie',mk:pie},
  juiceo:{n:'Orange juice',one:'glass of orange juice',mk:juiceO},
  juicea:{n:'Apple juice',one:'glass of apple juice',mk:juiceA},
  lemon:{n:'Lemons',one:'lemon',mk:lemon},
  carrot:{n:'Carrots',one:'carrot',mk:carrot},
  lettuce:{n:'Lettuce',one:'head of lettuce',mk:lettuce},
  berry:{n:'Strawberries',one:'strawberry',mk:berry},
  gold:{n:'Golden apples',one:'golden apple',mk:gold},
  soupc:{n:'Carrot soup',one:'bowl of carrot soup',mk:soupc},
  salad:{n:'Garden salad',one:'garden salad',mk:salad},
  tart:{n:'Strawberry tart',one:'strawberry tart',mk:tart},
  lemonade:{n:'Lemonade',one:'glass of lemonade',mk:lemonade},
  grapes:{n:'Sea grapes',one:'sea grapes',mk:grapes}
};
/* the pictures, a few pieces together so they fill a slot */
const lay=(k,x,y,z,rx,ry,rz,f)=>inside(k,k.m(x,y,z,rx,ry,rz),()=>f(k));
const BIG=8;
const PIC={
  orange(k){lay(k,-.02,.045,-.01,0,.6,0,orange);lay(k,.05,.04,.035,.95,.2,-.1,half)},
  tomato(k){lay(k,-.026,.036,0,.1,0,.1,tomato);lay(k,.045,.036,.022,.25,1,-.2,tomato);lay(k,.02,.036,-.05,.1,2,0,tomato)},
  corn(k){lay(k,-.022,.08,0,0,0,.35,corn);lay(k,.034,.07,.035,0,2,-.5,corn)},
  wheat(k){lay(k,0,.11,0,0,.4,-.22,wheat)},
  fish(k){lay(k,0,.06,0,0,.2,-1.25,fish)},
  bread(k){lay(k,0,.04,0,-.85,0,-1.1,bread)},
  hotcorn(k){lay(k,-.022,.08,0,0,0,.35,KINDS.hotcorn.mk);lay(k,.034,.07,.035,0,2,-.5,KINDS.hotcorn.mk)},
  hotfish(k){lay(k,0,.1,0,0,.5,-.6,grilled)},
  crab(k){lay(k,0,.02,0,.35,.35,0,crab)},
  hotcrab(k){lay(k,0,.03,0,.3,.25,0,steamed)},
  grapes(k){lay(k,0,.07,0,0,0,0,grapes)},
  apple(k){lay(k,-.028,.042,0,.1,0,.1,apple);lay(k,.048,.042,.02,.2,1.2,-.25,apple);lay(k,.014,.042,-.055,.1,2,0,apple)},
  soup(k){lay(k,0,.05,0,.12,0,0,soup)},
  pasta(k){lay(k,0,.035,0,.16,0,0,pasta)},
  pie(k){lay(k,0,.035,0,.16,0,0,pie)},
  juiceo(k){lay(k,0,.06,0,0,.4,0,juiceO)},
  juicea(k){lay(k,0,.06,0,0,.4,0,juiceA)},
  lemon(k){lay(k,-.022,.045,-.005,.2,0,1.2,lemon);lay(k,.045,.038,.03,.95,.2,-.1,halfLemon)},
  carrot(k){for(const[x,z,r]of[[-.03,-.02,.42],[.012,.01,.12],[.045,.03,-.3]])lay(k,x,.085,z,0,r,r,carrot)},
  lettuce(k){lay(k,0,.045,0,.35,0,0,lettuce)},
  berry(k){for(const[x,y,z,r]of[[-.034,.03,0,.25],[.012,.03,.03,-.2],[.046,.03,-.012,-.5],[.004,.03,-.038,.1]])lay(k,x,y,z,.15,r*4,r,berry)},
  gold(k){lay(k,0,.042,0,.12,.4,.06,gold)},
  soupc(k){lay(k,0,.05,0,.12,0,0,soupc)},
  salad(k){lay(k,0,.045,0,.22,0,0,salad)},
  tart(k){lay(k,0,.035,0,.2,0,0,tart)},
  lemonade(k){lay(k,0,.06,0,0,.4,0,lemonade)},
  bottle(k){lay(k,0,.1,0,0,0,-.18,bottle)}
};
for(const t in PIC)ITEMS['f_'+t]={n:t=='bottle'?'Water bottle':KINDS[t].n,w:.5,d:.5,h:1.6,mk:k=>inside(k,k.m(0,0,0,0,0,0,BIG,BIG,BIG),()=>PIC[t](k))};

/* ---- wheat in the beds: green blades first, then ears, and gold when it is ripe ---- */
CROPS.wheat={n:'Wheat',c:'#e0b04a',time:160,food:3,mk(k,s,r){
  const n=[7,10,12,13][s],h=[.09,.28,.5,.56][s],stem=['#7db956','#6fae4c','#8fb552','#d3aa4c'][s],few=typeof coarse!='undefined'&&coarse;
  for(let i=0;i<n;i++){
    const a=i*2.4+r,q=.13*Math.sqrt((i+.4)/n),x=S(a)*q,z=C(a)*q,H=h*(.85+.25*hash(i,r*3)),lean=.05+.12*q;
    if(s<2){leaf(k,x,0,z,H*1.15,.008+.004*s,a,1.35-.3*hash(i,2),.12,i%3?stem:'#98cc62',3);continue}
    const top=[x+S(a)*lean,H,z+C(a)*lean];
    k.st([x,0,z],top,.0035,stem,4);
    if(i%2)leaf(k,x,H*.3,z,.17,.009,a+.6,1,.5,s>2?'#c9a552':'#7fb04c',3);
    const nod=s>2?.55:.15;
    ear(k,[top,[S(a)*nod,1,C(a)*nod]],2.3,s>2?'#dba63c':'#9fbe58',s>2?'#f2cf74':'#c6d98a',few||i%2);
  }
}};

/* ---- the food crate: a slatted market stand with five bins, so you see what the colony has ----
   What lies in a bin is a mesh of its own (heap), so js/game/food.js can show as many as there are */
const W=1.3,D=.62,OAK='#b98a55',OAK2='#a87a48',PEARL='#e7ece9',AQUA='#7feee2',BIN=.236;
// where each bin is: x, how high, how far out, and what goes in it. The two cooked ones share with what they are made of
// Some share a bin: then it shows the one there is most of (food.js)
const BINS=[['tomato',-.5],['berry',-.5],['orange',-.25],['lemon',-.25],['corn',0],['apple',0],['gold',0],['wheat',.25],['carrot',.25],['fish',.5],['lettuce',.5],['crab',.5]].map(([t,x])=>({t,x}));
const COOKED={bread:'wheat',hotcorn:'corn',hotfish:'fish',hotcrab:'crab',soup:'tomato',pasta:'wheat',pie:'apple',juiceo:'orange',juicea:'apple',soupc:'carrot',salad:'lettuce',tart:'berry',lemonade:'lemon'};
const TILT=.42,FACE=[0,.56,.02];
const board=(k,w,h,d,x,y,z,c=OAK)=>FURNITURE.board(k,w,h,d,x,y,z,c,WOOD,.008);
function stand(k){
  for(const x of[-1,1])for(const z of[-1,1]){
    board(k,.055,z>0?.5:.8,.055,x*(W/2-.03),z>0?.25:.4,z*(D/2-.04),OAK2);
    k.cy(.03,.034,.03,x*(W/2-.03),.015,z*(D/2-.04),'#26343a',0,16)
  }
  // a shelf below with a folded sack and a basket, and slats down the sides
  board(k,W-.06,.03,D-.08,0,.16,0,OAK2);
  for(const x of[-1,1])for(let i=0;i<3;i++)board(k,.02,.075,D-.1,x*(W/2-.03),.27+i*.1,-.02-i*.03);
  k.fine(()=>{
    for(let i=0;i<3;i++)k.rb(.34-.02*i,.035,.24-.015*i,.03,-.36,.193+i*.034,0,['#d9c79c','#cdb98a','#e2d3ac'][i],.05*i,0,17);
    k.la([[0,0],[.12,0],[.15,.1],[.158,.15],[.146,.15],[.135,.02],[0,.02]],.32,.176,0,'#c79a5a',0,28,17);
    for(const y of[.04,.09,.135])k.to(.137+y*.14,.007,.32,.176+y,0,'#a97c42',0,PI/2,0,TAU,28)
  });
  // the tilted tray: a floor, a rim, walls between the bins
  inside(k,k.m(...FACE,TILT),()=>{
    board(k,W,.025,D+.02,0,0,0,OAK2);
    board(k,W,.13,.024,0,.05,D/2+.005);
    board(k,W,.13,.024,0,.05,-D/2-.005);
    for(const x of[-W/2+.012,-.375,-.125,.125,.375,W/2-.012])board(k,.02,.115,D-.01,x,.05,0);
    k.bx(W-.08,.012,.006,0,.095,D/2+.02,AQUA,.9);
    // clean paper under the food, and ice under the fish
    for(const x of new Set(BINS.map(b=>b.x))){const ice=BINS.some(b=>b.x==x&&b.t=='fish');k.rb(BIN-.01,.012,D-.05,.02,x,.018,0,ice?'#d8f0f4':'#efe6cf',0,ice?.12:0,17)}
    k.fine(()=>{for(let i=0;i<46;i++)k.sp(.011+.01*hash(i,3),.5+(hash(i,1)-.5)*.2,.03,(hash(i,5)-.5)*.5,'#e6fbff',.12,1.2,.8,1,5)})
  });
  // a board across the back with a leaf on it
  board(k,W,.16,.03,0,.9,-D/2+.02,PEARL);
  for(const x of[-1,1])board(k,.04,.24,.04,x*(W/2-.05),.86,-D/2+.02,OAK2);
  k.fine(()=>{
    const z=-D/2+.042;
    for(const s of[-1,1])blade(k,[[0,.85,z],[s*.045,.885,z+.004],[s*.075,.925,z+.004],[s*.082,.955,z]],.021,[0,0,1],'#2f8f74','#6fc48f',.1);
    k.st([0,.845,z],[0,.9,z],.004,'#2f8f74',6);
    for(const s of[-1,1]){k.bx(.32,.008,.004,s*.36,.92,z-.004,'#f8653c');k.bx(.32,.008,.004,s*.36,.885,z-.004,AQUA,.6)}
  })
}
const MOST=8; // pieces that show in a bin
// where piece i lies in a bin, in the tray's own directions
function place(t,i){
  const u=i%2?1:-1,r=Math.floor(i/2);
  if(['tomato','orange','apple','gold','lemon','berry','lettuce'].includes(t))return i<6?[u*.055,.062,-.2+(i>>1)*.165,.3*u,i*2,.2]:[0,.122,i==6?-.11:.06,.2,i,.1];
  if(t=='corn'||t=='carrot')return i<6?[u*.053,.048,-.19+(i>>1)*.02+(i%2)*.012,PI/2-.02,.12*u,0].map((v,j)=>j==2?[-.14,-.14,.13,.13,-.14,.13][i]:j==0?[-.075,0,-.075,0,.075,.075][i]:v):[i==6?-.035:.04,.092,i==6?-.13:.14,PI/2,.1*u,0];
  if(t=='crab')return i<6?[u*.055,.028,-.19+(i>>1)*.165,.1*u,i*2+u,0]:[0,.085,i==6?-.1:.07,.15,i,.1];
  if(t=='wheat')return[[-.06,-.02,.05][i%3]+.012*(i>2),.05+.034*Math.floor(i/3),(i%2?.03:-.03),PI/2,.07*u,0];
  return[[-.07,.0,.07][i%3]+.01*(i>2),.055+.028*Math.floor(i/3),i%2?.05:-.05,PI/2,(i%2?PI:0)+.12*u,0]
}
// all pieces of a bin in one mesh, piece after piece, and how many corners one piece takes
function heap(t){
  const k=new Kit;
  k.indoor=true;
  const b=BINS.find(b=>b.t==t);
  let each=0;
  inside(k,k.m(...FACE,TILT),()=>{
    for(let i=0;i<MOST;i++){
      const[x,y,z,rx,ry,rz]=place(t,i),s=t=='orange'||t=='tomato'?1.12:t=='corn'?.95:t=='fish'?.78:1;
      inside(k,k.m(b.x+x,y,z,rx,ry,rz,s,s,s),()=>KINDS[t].mk(k,true));
      if(!i)each=k.A.i.length
    }
  });
  return{geo:k.geo(),each}
}
const crate=o=>({n:'Food crate',w:W,d:D,h:1,store:1,mk:stand,...o});
ITEMS.foodbox=crate();
ITEMS.domebox=crate({fixed:1}); // the one that comes with a farm dome
FURNITURE.COST.foodbox=[2,1,0];
FURNITURE.TABS.cook.push('foodbox');
return{KINDS,BINS,COOKED,MOST,heap,bottle,Kit}
})();
