/* The land round the Painted Arch: striped stone, a natural bridge, pools in all colours, giants in the deep, and a painter's
   hideout in the cliff. Only shapes and where they are: js/game/painted.js puts them in the sea and makes them work.
   Load after places.js. One global: PAINTEDKIT.
   PAINTEDKIT.make(H,small) needs the height of the sea floor, and gives:
     spires          round stones {x,z,y0,y1,at(y): how wide it is at that height, big: one of the giants}
     pools           {x,z,R,y}: y is the surface
     garden          corals for WILDS.dress [{kind,x,y,z,s,r,c,rx,rz}]
     solid(x,y,z)    is there stone here. top(x,z): how high it reaches (-999: none). bare(x,z): 0 where no grass grows
     room            the hideout {x,y,z,r}: y is its floor. inRoom(x,y,z)
     rock()          a generator: gives one Kit at a time, so nothing has to be made in one go. hideout() its furniture, a Kit
   All spots are in the world's own metres. The stripes follow the height, so they run on from stone to stone. */
const PAINTEDKIT=(()=>{
const T=THREE,PI=Math.PI,TAU=PI*2,S=Math.sin,C=Math.cos,{hash,Kit}=MODELS,{n3,carve}=PLACES;
const mix=(a,b,t)=>a+(b-a)*t,cl=(v,a,b)=>v<a?a:v>b?b:v,ss=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const smin=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25};
const ARCH={x:333,z:517,ry:.35};

/* ---- stripes ---- */
const PAL=['#e08a86','#ffcfae','#cf5a34','#f0a04c','#a9709c','#ffbb9c','#c04a62','#ffc58e','#e0875a','#b8566a','#ffc2a4'].map(c=>new T.Color(c));
const hard=i=>hash(i*1.7+3,i*.9+11); // how much a layer sticks out, 0 to 1
const tone=new T.Color;
// wide: how thick the layers are
const strata=(wide=1,light=1)=>(x,y,z)=>{
  const v=(y+(n3(x*.11/wide,y*.05,z*.11/wide)-.5)*3.2*wide)/(1.15*wide),i=Math.floor(v),f=v-i;
  const n=n3(x*1.3,y*2.6,z*1.3),m=n3(x*.35+9,y*.35,z*.35);
  return tone.copy(PAL[((i*7)%11+11)%11]).lerp(PAL[(((i+1)*7)%11+11)%11],ss(.72,1,f)).multiplyScalar((.62+.4*n+.22*m)*light)
};

/* ---- round stones: striped pillars with a hat ---- */
function spire(H,x,z,y1,r,sd,o={}){
  const wide=o.big?3.1:1;
  let y0=1e9;
  for(let i=0;i<8;i++)y0=Math.min(y0,H(x+S(i*PI/4)*r*1.2,z+C(i*PI/4)*r*1.2));
  y0-=o.big?3:.8;
  const h=y1-y0,cap=o.big?.93:.84,neck=o.big?.86:.72;
  const at=y=>{
    const t=(y-y0)/h;
    if(t<0||t>1)return 0;
    const v=y/(1.15*wide),i=Math.floor(v),f=v-i,l=mix(hard(i),hard(i+1),ss(.6,1,f));
    let q=mix(1.3,neck,Math.pow(t/cap,.7));
    // some carry a hard block of stone on a thin neck, the others end in a worn knob
    const hat=!o.big&&sd%3;
    if(hat)q*=1-.24*ss(cap-.14,cap-.02,t);
    if(t>cap)q=(o.big?1:hat?.92:.62)*Math.pow(Math.max(0,1-Math.pow((t-cap)/(1-cap),hat||o.big?6:2.2)),.4)*mix(.8,1,ss(cap,cap+.05,t));
    return r*q*(.84+.3*l)
  };
  return{x,z,y0,y1,r,sd,at,big:!!o.big,wide}
}
function stone(k,q,small){
  const n=(q.big?40:30)>>(small?1:0),step=(q.big?.8:.24)*(small?2:1),m=Math.ceil((q.y1-q.y0)/step);
  const g=new T.CylinderGeometry(1,1,1,n,m),p=g.attributes.position;
  // only the wall of the cylinder is used: its top ring closes by itself
  for(let i=0;i<p.count;i++){
    const y=mix(q.y0,q.y1,p.getY(i)+.5),X=p.getX(i),Z=p.getZ(i),l=Math.hypot(X,Z)||1,a=X/l,b=Z/l,w=1/q.wide;
    const r=q.at(y)*(l<.5?0:1)*(1+(n3(a*1.5+q.sd,y*.22*w,b*1.5)-.5)*.72+(n3(a*3.4+q.sd,y*.8*w,b*3.4)-.5)*.3);
    p.setXYZ(i,q.x+a*r+S(q.sd*3)*.05*(y-q.y0)*w*.5,y,q.z+b*r+C(q.sd*5)*.05*(y-q.y0)*w*.5)
  }
  g.computeVertexNormals();
  // the seam of the cylinder: both of its edges get the same direction
  const N=g.attributes.normal,row=n+1;
  for(let j=0;j<=m;j++){
    const a=j*row,b=a+n,v=new T.Vector3(N.getX(a)+N.getX(b),N.getY(a)+N.getY(b),N.getZ(a)+N.getZ(b)).normalize();
    N.setXYZ(a,v.x,v.y,v.z);
    N.setXYZ(b,v.x,v.y,v.z)
  }
  k.add(g,strata(q.wide),.02,null,8)
}

const cap=(x,y,z,a,b,r0,r1)=>{
  const bx=b[0]-a[0],by=b[1]-a[1],bz=b[2]-a[2],px=x-a[0],py=y-a[1],pz=z-a[2],t=cl((px*bx+py*by+pz*bz)/(bx*bx+by*by+bz*bz),0,1);
  return Math.hypot(px-bx*t,py-by*t,pz-bz*t)-mix(r0,r1,t)
};
const rough=(x,y,z,a=1)=>(n3(x*.45,y*.45,z*.45)-.5)*1.5*a+(n3(x*1.4,y*2.4,z*1.4)-.5)*.5*a;
// the layers of a carved stone stick out more or less, like those of the pillars
const ledge=y=>{const v=y/1.15,i=Math.floor(v);return(mix(hard(i),hard(i+1),ss(.55,1,v-i))-.5)*.75};

/* ---- the forty pinks, and four pictures ---- */
const pink=i=>new T.Color().setHSL((.9+.13*hash(i,3))%1,.55+.4*hash(i,5),.46+.4*(i/39));
const V=(a,b)=>Math.hypot(a,b);
// each picture says the colour of a spot: u and v run from 0 to 1, right and up. null: still bare canvas
const PICTURES={
  arch(u,v){
    const c=new T.Color('#2f7fb4').lerp(new T.Color('#9fdcf0'),v);
    if(v<.24+.03*S(u*9))c.set('#d9b27c').multiplyScalar(.75+v);
    const d=V((u-.5)/.36,(v-.16)/.6),q=Math.abs(d-1);
    if(q<.2&&v>.16)c.copy(PAL[Math.floor(u*17+v*11+n3(u*9,v*9,1)*3)%11]).multiplyScalar(1.05);
    // the lower right corner is not done yet
    if(u-v*.9>.66+.05*S(v*40))return null;
    return c
  },
  whale(u,v){
    const c=new T.Color('#2a78a8').lerp(new T.Color('#b5ecf0'),v);
    const x=(u-.47)/.33,y=(v-.5-.05*x*x)/.15,b=x*x+y*y,tail=u<.24&&u>.08&&Math.abs(v-.53-(.24-u)*.35)<.025+(u<.15?(.15-u)*1.1:0);
    if(b<1||tail)c.set(y<-.35&&!tail?'#e8eef0':'#22344f').multiplyScalar(.85+.3*v);
    if(V(u-.7,v-.52)<.014)c.set('#0c1420');
    return c
  },
  sunset(u,v){
    const c=new T.Color('#f7a65a').lerp(new T.Color('#c9527e'),ss(.5,1,v));
    if(V(u-.62,(v-.5)*.75)<.13)c.set('#fff0c0');
    if(v<.46){
      c.set('#2d4f7c').lerp(new T.Color('#e98a6a'),ss(.0,.46,v)*.55);
      if(Math.abs(u-.62)<.1*(1-(.46-v))&&S(v*150)>.1)c.set('#ffdca0')
    }
    // a small boat
    if(v>.43&&v<.49&&Math.abs(u-.3)<.1-(.49-v)*.5)c.set('#f4efe4');
    if(v>=.49&&v<.55&&Math.abs(u-.28)<.045)c.set('#d8573f');
    return c
  },
  fish(u,v){
    const c=new T.Color('#f3d9a6').multiplyScalar(.9+.15*n3(u*8,v*8,3)),x=(u-.52)/.27,y=(v-.42)/.19;
    if(x*x+y*y<1)c.set(S(x*7)>.45?'#ffffff':'#f0793a');
    if(u<.3&&u>.12&&Math.abs(v-.42)<(.32-u)*.75)c.set('#e2622c');
    if(V(u-.68,v-.46)<.035)c.set('#ffffff');
    if(V(u-.688,v-.46)<.017)c.set('#14202a');
    // his hat
    if(v>.6&&v<.64&&Math.abs(u-.58)<.17||v>=.64&&v<.82&&Math.abs(u-.58)<.095)c.set(v>.64&&v<.69?'#d64f7f':'#2c3442');
    return c
  }
};
function picture(k,id,w,h,small){
  const n=small?26:id=='arch'?160:96,m=Math.round(n*h/w),g=new T.PlaneGeometry(w,h,n,m),bare=new T.Color('#efe6d2');
  // every spot is the middle of nine around it, so edges look brushed instead of cut in steps
  const mid=new T.Color,U=.36/n,W=.36/m;
  k.add(g,(x,y)=>{
    mid.setRGB(0,0,0);
    for(let i=0;i<9;i++)mid.add(PICTURES[id](x/w+.5+(i%3-1)*U*1.2,y/h+.5+((i/3|0)-1)*W*1.2)||bare);
    return mid.multiplyScalar(1/9)
  },.3,null,0);
  k.bx(w,h,.02,0,0,-.02,'#d9c9a8',.1);
  for(const s of[-1,1]){
    k.bx(.07,h+.14,.07,s*(w/2+.02),0,0,'#8a6238',.1,0,0,0,29);
    k.bx(w+.1,.07,.07,0,s*(h/2+.02),0,'#8a6238',.1,0,0,0,29)
  }
}

function make(H,small){
  /* ---- where the pillars stand: two groups by the arch, a few at the pools, one on the edge, and the giants in the deep ---- */
  const up=(x,z,h)=>H(x,z)+h;
  const spires=[[304.5,507,13,1.9],[300,502.5,9,1.6],[309,501,5.6,1.35],[300,511.5,6.5,1.5],[357.5,504,11.5,1.8],[361,509,7.5,1.5],[354.5,498,14.5,2.1],
    [296.5,473,10,1.8],[293,479,14,2.1],[298.5,467.5,6,1.35],[312.5,530,9.5,1.6],[316.5,534,6,1.3]].map(([x,z,h,r],i)=>spire(H,x,z,up(x,z,h),r,i+1));
  for(const[x,z,y1,r]of[[320,566,19,6.2],[375,567,27,7.4],[302,584,9,7.2],[399,586,16,6.4],[336,594,5,5.4],[368,603,33,8]])spires.push(spire(H,x,z,y1,r,spires.length+1,{big:1}));

  /* ---- a natural bridge between the two hills on the way to the pools ---- */
  const BR=[[318.5,5,482.5],[323,11,480.5],[329,14.6,478],[335,15.8,475],[341,14.8,472.3],[346.5,11.5,470],[350.5,7.5,468.5]],BW=[3.6,3,2.2,1.75,1.95,2.8,3.6];
  const bridge=(x,y,z)=>{
    if(x<311||x>357||z<460||z>492||y>21||y<0)return 9;
    let d=9;
    for(let i=0;i<BR.length-1;i++)d=smin(d,cap(x,y,z,BR[i],BR[i+1],BW[i],BW[i+1]),1.2);
    return d>3?d:d+rough(x,y,z)-ledge(y)*.8
  };

  /* ---- the hideout: a nose of rock on the cliff below the arch, hollow inside ---- */
  const room={x:355,y:-7.4,z:549,r:5.2,h:4.4},DOOR=[-1,.1,-.22],WIN=[.12,.02,1];
  const inside=(x,y,z)=>{
    const a=(x-room.x)/room.r,b=(z-room.z)/room.r,c=(y-room.y-.9)/(room.h-.9);
    return Math.max((Math.sqrt(a*a+b*b+c*c)-1)*3.6,room.y-y)
  };
  const way=(x,y,z,d,oy,r)=>{
    // a passage from the middle of the room outward
    const l=V(d[0],d[2]),ux=d[0]/l,uz=d[2]/l,px=x-room.x,pz=z-room.z,t=px*ux+pz*uz;
    return t<0?9:Math.max(V(px*uz-pz*ux,(y-room.y-oy-t*d[1])*1.05)-r-ss(6.5,10,t)*.7,-t)
  };
  const hollow=(x,y,z)=>Math.min(inside(x,y,z),way(x,y,z,DOOR,1.75,1.45),way(x,y,z,WIN,2.1,1.9),Math.max(V(x-room.x-1.6,z-room.z+1)-.75,room.y+2.5-y));
  const nose=(x,y,z)=>{
    if(x<341||x>370||z<531||z>562||y>4||y<-34)return 9;
    let d=(Math.hypot((x-room.x)/8.1,(y+5.2)/6.2,(z-room.z)/8.1)-1)*6.6;
    d=smin(d,cap(x,y,z,[354,-6,545],[351.5,-3,536],5.6,4.4),3);
    d=smin(d,cap(x,y,z,[355,-9,548.5],[352,-31,546],6.2,2.2),3);
    if(d>3)return d;
    d+=rough(x,y,z)-ledge(y);
    return Math.max(d,-hollow(x,y,z))
  };
  const inRoom=(x,y,z)=>inside(x,y,z)<0;

  /* ---- pools ---- each has a raised rim of stone, and the ground slopes up to it in steps */
  const pools=[[304,482,7.6,0],[314.5,471.5,3.2,.5],[303.5,469.5,2.5,.2],[296.5,487.5,2.2,.7],[311.5,494,2.9,.3],[317.5,476.2,1.5,1.2],[302,494.8,1.4,.1]].map(([x,z,R,u],i)=>{
    let y=-1e9;
    for(let a=0;a<24;a++)for(const f of[0,.5,1])y=Math.max(y,H(x+S(a*TAU/24)*R*f,z+C(a*TAU/24)*R*f));
    return{x,z,R,y:y+.35+u*.6,i}
  });
  const wob=(p,a)=>1+.09*S(a*2+p.i)+.06*S(a*3+p.i*2.3)+.03*S(a*7+p.i);

  /* ---- corals round the arch, one colour to a bed, like paint on a palette ---- sandy paths run between the beds */
  const garden=[],taken=[];
  const HUES=[['#e8384f','#ff5a5f','#c92f58'],['#ff8a3c','#ff6f3c','#ffad5c'],['#ffd23c','#ffe07a','#f2b632'],['#5fd08a','#a5dc5c','#2fb893'],['#3fb4e8','#5f8ff5','#4fd4e0'],['#a96bf0','#d07af0','#7f6bea']];
  const slope=(x,z)=>[(H(x,z+1)-H(x,z-1))/2,(H(x+1,z)-H(x-1,z))/2];
  const bed=(x,z)=>{ // 0 to 5, or -1 on a path
    const a=((Math.atan2(x-ARCH.x,z-ARCH.z)-ARCH.ry)/TAU*6+12)%6,i=Math.floor(a);
    const d=V(x-ARCH.x,z-ARCH.z),edge=Math.min(a-i,i+1-a)*TAU/6*d; // metres to the nearest path
    return edge<2.7+1.1*S(d*.45+i)?-1:i
  };
  let sd=0;
  const rn=()=>hash(++sd*.713,sd*1.31);
  const add=(kind,x,z,s,c,y,flat)=>{
    const[gz,gx]=y==null?slope(x,z):[0,0],f=flat?.9:.3;
    garden.push({kind,x,y:(y??H(x,z))-.05*s,z,s,r:flat?0:rn()*TAU,c,b:s*.5,rx:gz*f,rz:-gx*f})
  };
  const clear=(x,z,r)=>taken.every(q=>V(q[0]-x,q[1]-z)>q[2]+r)&&spires.every(q=>V(q.x-x,q.z-z)>q.r*1.6+r)&&pools.every(q=>V(q.x-x,q.z-z)>q.R*1.15+2.6+r);
  const BIGS=['c_table','c_rose','c_fan','c_thicket','c_stag','c_pillars','c_brain','c_tubes','c_tree'],LOW=['anem','frill','barrel','star','anem','tubes','sea5'];
  for(const[want,list,s0,s1,low]of[[small?48:96,BIGS,.9,2.1,0],[small?60:150,LOW,1,1.9,1]])for(let t=0,n=0;t<want*30&&n<want;t++){
    const a=rn()*TAU,d=mix(17.8,31,Math.sqrt(rn())),x=ARCH.x+S(a)*d,z=ARCH.z+C(a)*d,i=bed(x,z);
    if(i<0||H(x,z)<-3)continue;
    const[gz,gx]=slope(x,z),s=mix(s0,s1,rn()*rn()),r=s*(low?.25:.75);
    if(Math.abs(gx)+Math.abs(gz)>1||!clear(x,z,r))continue;
    n++;
    taken.push([x,z,r]);
    add(list[Math.floor(rn()*list.length)],x,z,s,HUES[i][Math.floor(rn()*3)],null,low)
  }

  const solid=(x,y,z)=>{
    if(x<288||x>410||z<460||z>614||y>34)return false;
    for(const q of spires)if(y<q.y1&&y>q.y0&&V(x-q.x,z-q.z)<q.r*1.7){if(V(x-q.x,z-q.z)<q.at(y))return true}
    for(const p of pools)if(y<p.y&&V(x-p.x,z-p.z)<p.R*1.04)return true;
    return bridge(x,y,z)<0||nose(x,y,z)<0
  };
  // a wide coral on the ground never reaches into a stone (the others: js/game/stones.js)
  const WIDE={c_table:[[1.15,1.6],[1.75,1.5]],c_tree:[[1.3,.65]],c_fan:[[.9,.4]],c_stag:[[.9,.55]],c_thicket:[[.9,.75]],c_rose:[[.4,.65]],c_tubes:[[.9,.6]],c_pillars:[[.9,.5]]};
  const stuck=q=>(WIDE[q.kind]||[]).some(([y,w])=>{
    for(let i=0;i<8;i++)for(const d of[.1,.55,1])if(solid(q.x+S(i*TAU/8)*w*d*q.s,q.y+y*q.s,q.z+C(i*TAU/8)*w*d*q.s))return true;
    return false
  });
  for(let i=garden.length;i--;)if(stuck(garden[i]))garden.splice(i,1);
  const top=(x,z)=>{
    let y=-999;
    if(x<288||x>410||z<460||z>614)return y;
    for(const q of spires)if(V(x-q.x,z-q.z)<q.r*1.4)y=Math.max(y,q.y1);
    if(bridge(x,4,z)<9)for(let h=19;h>4&&h>y;h-=.5)if(bridge(x,h,z)<0){y=h;break}
    if(nose(x,-5,z)<9)for(let h=3;h>-20&&h>y;h-=.5)if(nose(x,h,z)<0){y=h;break}
    for(const p of pools)if(V(x-p.x,z-p.z)<p.R+.6)y=Math.max(y,p.y);
    return y
  };
  // life on top of the bridge, the hideout and the giants
  const perch=(x,z,kind,s,c)=>{const y=top(x,z);if(y>-900)add(kind,x,z,s,c,y-.12*s)};
  [[327,479.6],[331,477.2],[336.5,474.2],[341.5,472.4],[333.5,475.6],[324.5,480]].forEach(([x,z],i)=>perch(x,z,['c_fan','c_stag','c_fan','c_rose','anem','c_tubes'][i],1.1+.3*hash(i,4),HUES[(i*2+1)%6][i%3]));
  [[352,547],[357,551.5],[359,546.5],[353.5,541],[350,543]].forEach(([x,z],i)=>perch(x,z,['c_rose','c_fan','anem','c_table','c_stag'][i],1.2,HUES[0][i%3]));
  spires.forEach((q,i)=>{
    if(!q.big){perch(q.x,q.z,['anem','c_fan','c_rose'][i%3],.9+.3*hash(i,2),HUES[i%6][0]);return}
    for(let j=0;j<(small?4:9);j++){
      const a=j*2.4+i,d=Math.sqrt((j+.5)/9)*q.r*.62;
      add(['c_table','c_fan','c_tree','c_rose','c_stag'][(i+j)%5],q.x+S(a)*d,q.z+C(a)*d,1.5+1.3*hash(i,j),HUES[(i+(j%3?0:3))%6][j%3],q.y1-.25*(d/q.r)*3)
    }
  });

  /* ---- drips of pink paint, from the arch over the edge and down to the door ---- */
  const drips=[[342.5,519.5],[343.6,523.2],[343.2,527],[344.4,530.6],[344,534],[344.9,537.2],[344.6,540.2]];

  const bare=(x,z)=>{
    const d=V(x-ARCH.x,z-ARCH.z);
    let v=ss(30,36,d);
    for(const p of pools)v=Math.min(v,ss(p.R*1.1+2,p.R*1.1+4.5,V(x-p.x,z-p.z)));
    for(const q of spires)if(!q.big)v=Math.min(v,ss(q.r*1.4,q.r*1.4+1.2,V(x-q.x,z-q.z)));
    return v
  };

  /* ---- the shapes ---- */
  function*rock(){
    let k=new Kit;
    for(const q of spires)if(!q.big)stone(k,q,small);
    yield k;
    k=new Kit;
    for(const q of spires)if(q.big)stone(k,q,small);
    yield k;
    k=new Kit;
    k.add(carve(bridge,[313,1.5,463],[356,18.6,489],small?.85:.52,(x,y,z)=>y<H(x,z)-1.2?-1:0)[0],strata(1),.02,null,8);
    yield k;
    k=new Kit;
    // inside, the walls are pale and warm. Outside they carry the same stripes as everything here
    const out=strata(1);
    const L=carve(nose,[343,-33,532],[366,3.6,560.5],small?.75:.46,(x,y,z)=>y<H(x,z)-1.2?-1:0);
    const warm=new T.Color('#ffc99a'),paint=(x,y,z)=>{const t=ss(1.6,.3,inside(x,y,z)*.7);return out(x,y,z).lerp(warm,.45*t).multiplyScalar(1+.2*t)};
    k.add(L[0],paint,.02,null,8);
    // lamplight on the walls, fading out through the door and the window
    const{p:at,m:mk}=k.A;
    for(let i=0;i<at.length;i+=3){
      mk[i]=.02+.2*ss(2.6,.2,inside(at[i],at[i+1],at[i+2]))
    }
    yield k;
    // rims and steps round the pools, coloured by the warm water that runs over them
    k=new Kit;
    const RIM=['#fff0c4','#ffc04a','#f0803a','#c9502e','#a8492f'].map(c=>new T.Color(c));
    for(const p of pools){
      const n=small?36:p.R>5?132:60,G=[[.965,-.1],[1,.16],[1.035,.13],[1.06,-.12],[1.2,-.16],[1.235,-.42],[1.38,-.46],[1.42,-.85],[1.6,-1.4]],pos=[],col=[],ix=[];
      G.forEach(([f,h],j)=>{
        for(let i=0;i<=n;i++){
          const a=i/n*TAU,w=wob(p,a),out=f<1.05?p.R*f*w:p.R*w+(f-1)*(2.6+p.R*.45)*(1+.25*S(a*5+j)),x=p.x+S(a)*out,z=p.z+C(a)*out;
          const low=H(x,z)-.12;
          pos.push(x,j<3?p.y+h:j==8?low-.3:Math.max(low,p.y+h),z);
          const run=n3(S(a)*p.R*1.6+4,p.i,C(a)*p.R*1.6),t=cl((f-1)*6.6*(.55+.9*run),0,3.99),q=t|0;
          tone.copy(RIM[q]).lerp(RIM[q+1],t-q).multiplyScalar(.75+.4*n3(x*2,j,z*2));
          col.push(tone.r,tone.g,tone.b);
          if(j&&i){const b=j*(n+1)+i;ix.push(b-n-2,b-1,b,b-n-2,b,b-n-1)}
        }
      });
      const g=new T.BufferGeometry;
      g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
      g.setIndex(ix);
      g.computeVertexNormals();
      let i=0;
      k.add(g,()=>{const c=tone.setRGB(col[i],col[i+1],col[i+2]);i+=3;return c},.06,null,8)
    }
    // the drips lie on the ground, whichever way it slopes
    drips.forEach(([x,z],i)=>{for(let j=0;j<5;j++){
      const a=j*2.4+i,d=j?.35+.3*hash(i,j):0,X=x+S(a)*d,Z=z+C(a)*d,[gz,gx]=slope(X,Z),s=j?.1+.1*hash(j,i):.24;
      k.add(new T.SphereGeometry(s,14,8),'#ff4f9a',.3,k.m(X,H(X,Z)+.02,Z,Math.atan(gz),0,-Math.atan(gx),1,.22,1),0)
    }});
    yield k
  }
  // the water in the pools: how far out (0 to 1) goes in a.x and which pool in a.y
  function water(){
    const p=[],a=[],ix=[],n=small?32:72,rings=[.33,.66,1.0];
    for(const q of pools){
      const o=p.length/3;
      p.push(q.x,q.y,q.z);
      a.push(0,q.i);
      for(const f of rings)for(let i=0;i<n;i++){
        const t=i/n*TAU,r=q.R*f*wob(q,t);
        p.push(q.x+S(t)*r,q.y,q.z+C(t)*r);
        a.push(f,q.i)
      }
      for(let i=0;i<n;i++){
        const j=(i+1)%n;
        ix.push(o,o+1+i,o+1+j);
        for(let m=0;m<rings.length-1;m++){const b=o+1+m*n;ix.push(b+i,b+n+i,b+j,b+j,b+n+i,b+n+j)}
      }
    }
    const g=new T.BufferGeometry;
    g.setAttribute('position',new T.Float32BufferAttribute(p,3));
    g.setAttribute('a',new T.Float32BufferAttribute(a,2));
    g.setIndex(ix);
    return g
  }

  /* ---- what the painter left ---- */
  function hideout(){
    const k=new Kit,Y=room.y,W='#9a6d42';
    const put=(a,d,y,f,turn=0)=>k.at(room.x+S(a)*d,Y+y,room.z+C(a)*d,a+PI+turn,f); // faces the middle
    const shelf=(a,d)=>put(a,d,0,()=>{
      // two boards of twenty jars, so two of these make forty
      for(let r=0;r<2;r++){
        k.bx(2.3,.06,.3,0,.95+r*.62,0,W,.12,0,0,0,29);
        for(let i=0;i<10;i++){
          const c=pink(r*10+i+(a>3?20:0)),x=-1+i*.222;
          k.cy(.078,.078,.2,x,1.08+r*.62,.02,'#'+c.getHexString(),.35,12);
          k.cy(.07,.082,.04,x,1.2+r*.62,.02,'#f3ead6',.15,12)
        }
      }
      for(const s of[-1,1])k.bx(.07,1.9,.3,s*1.17,.93,0,W,.1,0,0,0,29)
    });
    shelf(2.55,3.85);
    shelf(3.75,3.85);
    // the easel, turned so that you see it from the door, with the arch still unfinished
    k.at(room.x+1.2,Y,room.z+.8,-1.25,()=>{
      for(const s of[-1,1])k.st([s*.62,0,.2],[s*.1,2.55,-.12],.035,W,7);
      k.st([0,0,-.75],[0,2.4,-.12],.035,W,7);
      k.bx(1.5,.06,.16,0,.82,.16,W,.1,0,0,0,29);
      k.o=k.o.clone().multiply(k.m(0,1.5,.12,-.13));
      picture(k,'arch',1.7,1.25,small)
    });
    // finished ones: on the wall and leaning against it
    put(1.72,4.15,2.15,()=>picture(k,'whale',1.7,1.1,small));
    put(5.55,4.1,2.1,()=>picture(k,'sunset',1.35,1,small));
    put(3.15,3.95,.62,()=>{k.o=k.o.clone().multiply(k.m(0,0,0,-.2));picture(k,'fish',1.15,.95,small)});
    // a stool, a table with brushes, two mugs and a kettle
    k.at(room.x-.1,Y,room.z+.1,0,()=>{
      k.cy(.3,.27,.08,0,.62,0,'#d64f7f',.12,22);
      for(let i=0;i<3;i++)k.st([S(i*2.1)*.12,.6,C(i*2.1)*.12],[S(i*2.1)*.3,0,C(i*2.1)*.3],.03,W,6)
    });
    k.at(room.x+2.3,Y,room.z-.9,.4,()=>{
      k.cy(.62,.62,.07,0,.78,0,W,.12,28);
      k.cy(.06,.24,.78,0,.39,0,'#5a4a40',.1,12);
      k.cy(.1,.085,.24,-.25,.93,.1,'#5f9fa0',.15,16);
      for(let i=0;i<6;i++){
        const a=i*1.05;
        k.st([-.25+S(a)*.03,.9,.1+C(a)*.03],[-.25+S(a)*.11,1.3+.05*(i%3),.1+C(a)*.11],.011,'#c79a63',5);
        k.sp(.028,-.25+S(a)*.115,1.33+.05*(i%3),.1+C(a)*.115,'#'+pink(i*7).getHexString(),.3,1,1.7,1,8)
      }
      for(const[x,z,c]of[[.18,.3,'#ffd23c'],[.36,.02,'#3fb4e8']]){k.cy(.06,.05,.12,x,.88,z,c,.15,14);k.add(new T.TorusGeometry(.035,.01,6,14),c,.15,k.m(x+.07,.88,z))}
      k.sp(.15,.05,.95,-.3,'#c9502e',.12,1,.85,1,18);
      k.st([.17,.97,-.3],[.32,1.1,-.3],.022,'#c9502e',7);
      k.add(new T.TorusGeometry(.1,.013,6,18,PI),'#3a3230',0,k.m(.05,1.04,-.3))
    });
    // a palette on the floor by the easel, blobs of paint still on it
    k.cy(.32,.32,.03,room.x+.35,Y+.05,room.z+1.55,'#d9b483',.12,22);
    for(let i=0;i<6;i++)k.sp(.06,room.x+.35+S(i*1.05)*.2,Y+.08,room.z+1.55+C(i*1.05)*.2,HUES[i][0],.35,1,.5,1,10);
    // a round rug, and paint that missed the canvas
    for(const[r,c]of[[1.9,'#c9727c'],[1.6,'#f1dcb8'],[1.3,'#b64a6c'],[.7,'#e6a552']])k.cy(r,r,.02,room.x,Y+.015+(1.9-r)*.012,room.z,c,.14,small?24:44);
    for(let i=0;i<22;i++){const a=i*2.4,d=1+3.2*hash(i,8);k.sp(.05+.09*hash(i,9),room.x+S(a)*d,Y+.01,room.z+C(a)*d,HUES[i%6][i%3],.3,1,.15,1,9)}
    // a string of round lamps along the wall
    const ring=[];
    for(let i=0;i<=12;i++){const a=.75+i*.36;ring.push([room.x+S(a)*3.9,Y+3.05-.22*(i%2),room.z+C(a)*3.9])}
    k.pipe(ring,.014,'#4a3a34');
    ring.forEach((q,i)=>{if(i%2){k.sp(.09,q[0],q[1]-.1,q[2],'#ffe2a8',1,1,1,1,12);k.lamp(q[0],q[1]-.1,q[2],'#ffc878',1.5)}});
    // hand prints by the door, one big and one small
    for(const[a,h,s,c]of[[5.02,1.5,1,'#ff4f9a'],[5.14,1.42,.72,'#3fb4e8']]){
      // walk out from the middle until the wall, so they lie flat on it
      let d=2.5;
      while(d<5.5&&inside(room.x+S(a)*d,Y+h,room.z+C(a)*d)<-.08)d+=.02;
      put(a,d,h,()=>{
        k.sp(.09*s,0,0,.01,c,.35,1,1.1,.25,12);
        for(let i=0;i<5;i++){const a=(i-2)*.36-(i?0:.5);k.st([S(a)*.07*s,C(a)*.07*s,.01],[S(a)*.2*s,C(a)*.2*s,.01],.02*s,c,6)}
      })
    }
    return k
  }
  return{spires,pools,garden,solid,top,bare,room,inRoom,rock,water,hideout,drips}
}
return{make,ARCH}
})();
