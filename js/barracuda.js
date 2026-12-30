/* ---------- A barracuda ----------
   Tyler, Dec 30 2026: "Also we need barracudas lol". Model only, js/game/barracudas.js moves them.
   One body, 1.9 long, facing +z: a silver spear with dark bars on its back, two small fins far apart, a forked tail, a big eye, and a
   lower jaw that sticks out, with the teeth showing.
   Tyler, Dec 30 2026: "Can you make the stripes on the barricudas a little less blurry?" Colors belong to the corners of a shape, so an edge
   is as soft as the next corner is far away. Here the rings of the body lie along the bars, bent like them, with two rings close together
   at every edge (`rings`). So the bars are sharp in the light shape too, for few corners. The scales are drawn by the effect, small ones (SMALL). */
const BARRAKIT=(()=>{
const T=THREE,PI=Math.PI,TAU=PI*2,S=Math.sin,C=Math.cos,{Kit,hash}=MODELS,{sheet,fin,torso,nz}=CREATURES;
const K=c=>new T.Color(c),sst=(a,b,x)=>{
  x=Math.max(0,Math.min(1,(x-a)/(b-a)));
  return x*x*(3-2*x)
};
const SMALL=120; // tells the effect to draw small scales (graphics.js, fish scales)
function build(hi){
  const k=new Kit;
  const BACK=K('#2d4450'),STEEL=K('#6f93a6'),SILVER=K('#dce8ee'),PEARL=K('#f8f8f3'),BAR=K('#1b2b36'),GREEN=K('#7fa79a'),INK=K('#0c1216'),FIN=K('#33434b'),TIP=K('#c9d3d2');
  const gillZ=y=>.382-6*(y+.012)*(y+.012),near=y=>sst(.08,.045,Math.abs(y+.01));
  const B=torso([[-.79,0,.002,.002],[-.78,0,.012,.034],[-.7,0,.024,.044],[-.58,0,.044,.057],[-.4,0,.064,.077],[-.18,.001,.078,.093],[.06,.002,.084,.101],[.24,.002,.083,.1],[.36,.001,.08,.096],[.44,0,.074,.088],
    [.52,-.001,.066,.077],[.6,-.001,.057,.064],[.68,-.002,.048,.051],[.76,-.004,.039,.038],[.84,-.007,.029,.025],[.9,-.01,.019,.015],[.935,-.012,.009,.007],[.945,-.012,.001,.001]],(s,c,z,y,w,h)=>{
    let W=w,H=h;
    const Y=y+c*H;
    // a brow over the eye, a flat top, cheeks, and room for the lower jaw
    W*=1+.07*Math.exp(-Math.pow((Y-.042)/.014,2)-Math.pow((z-.6)/.07,2))+.035*Math.exp(-Math.pow((Y+.02)/.025,2)-Math.pow((z-.49)/.045,2));
    H*=1-.09*Math.pow(Math.max(0,c),6)*sst(.4,.55,z);
    if(c<0)H*=1-.5*sst(.55,.68,z);
    return[s*W,y+c*H]
  });
  // the point of the skin where a ring that starts at z0 on its middle line crosses the angle a. bend(y): how far it lies further back there
  const cross=(a,z0,bend)=>{
    let p=B.on(a,z0);
    for(let n=0;n<2;n++)p=B.on(a,Math.max(-.79,z0-bend(p[1])));
    return p
  };
  const base=(x,y,z)=>{
    const m=nz(z*7+4,y*12+2)-.5,f=nz(z*24+5,y*30+x*9+30)-.5,h=y+.012*m+.006*f,c=SILVER.clone().lerp(PEARL,sst(-.02,-.07,h));
    c.lerp(STEEL,.75*sst(.004,.04,h));
    c.lerp(BACK,.92*sst(.046,.074,h));
    return c.lerp(GREEN,.35*sst(.02,0,Math.abs(h-.038)))
  };
  /* ---- the body, from the tail to the gills ---- */
  const BARS=21,STEPZ=.0505,chevron=y=>.6*Math.abs(y-.02),rings=[[-.79,-1],[-.77,-1],[-.745,-1]];
  for(let i=0;i<BARS;i++){
    // each bar has its own width and place
    const z=-.7+i*STEPZ+.006*(hash(i,2)-.5),w=.0105+.0045*hash(i,6),e=.0016;
    rings.push([z-w-e,-1],[z-w+e,i]);
    if(hi)rings.push([z,i]);
    rings.push([z+w-e,i],[z+w+e,-1]);
    if(hi)rings.push([z+STEPZ/2,-1])
  }
  rings.push([.35,-1],[.364,-2],[.379,-2]);
  const end=rings.length-1;
  sheet(k,hi?44:14,end,(u,v)=>{
    const z=rings[Math.round(v*end)][0],g=sst(.3,.36,z);
    return cross(u*TAU,z,y=>chevron(y)*(1-g)+(.382-gillZ(y))*g)
  },(u,v,x,y,z)=>{
    const i=rings[Math.round(v*end)][1],c=base(x,y,z).multiplyScalar(1.14); // the scales darken it a little
    // down to its middle and a little further, every second one shorter
    if(i>=0)c.lerp(BAR,.74*sst(-.03-.024*hash(i+9,4)+(i%2?.018:0),-.012+(i%2?.018:0),y)*(1-.25*sst(.07,.095,y)));
    c.lerp(PEARL,.25*sst(.006,.002,Math.abs(y-.012-.012*sst(.1,.35,z)))*sst(-.76,-.7,z)*(i<0?1:0)); // the pale line along its side
    if(i==-2)c.lerp(BAR,.55*near(y));
    return c
  },11);
  // the scales are much smaller than those of the reef fish
  for(let n=1;n<k.cur.m.length;n+=3)if(k.cur.m[n]==11)k.cur.m[n+1]=SMALL;
  // a few black blots low on its side, most of them near the tail
  for(const s of[-1,1])for(let i=0;i<(hi?9:5);i++){
    const z=-.62+.075*i+.05*hash(i,s+3),y=-.012-.035*hash(i+4,s+8),[x,Y,Z]=B.on(B.aOf(y,z,s),z),r=.007+.007*hash(i+2,s+6);
    k.sp(1,x-s*.0012,Y,Z,'#10181e',0,.0032,r*.8,r*(1+.7*hash(i,s+12)),hi?10:6)
  }
  /* ---- the head ---- its back edge is the gill cover, that stands out a little and throws a shadow */
  const rows=hi?46:15;
  sheet(k,hi?44:14,rows,(u,v)=>{
    const j=v*rows,q=Math.max(0,(j-2)/(rows-2)),z=j<1?.366:j<2?.37:.374+.571*Math.pow(q,.9),g=sst(.52,.38,z);
    const p=cross(u*TAU,z,y=>(.382-gillZ(y))*g),out=(j<1?-.03:j<2?.05:.055*sst(.56,.4,z))*near(p[1]);
    return[p[0]*(1+out),p[1],p[2]]
  },(u,v,x,y,z)=>{
    const j=v*rows,c=base(x,y,z),side=near(y);
    if(j<1.5)return c.lerp(BAR,.7*side);
    // the shine of the gill cover, and the finer plate edge in front of it
    c.lerp(PEARL,.4*sst(.0,.03,z-gillZ(y))*sst(.13,.07,z-gillZ(y))*sst(.05,.0,Math.abs(y)));
    const plate=z-.468+2.2*(y+.012)*(y+.012);
    c.lerp(BAR,.42*sst(.0075,.001,Math.abs(plate))*sst(.05,.03,Math.abs(y+.014)));
    c.lerp(PEARL,.3*sst(.02,.01,Math.abs(plate-.014))*sst(.05,.03,Math.abs(y+.014)));
    c.lerp(BACK,.55*sst(.05,.026,Math.hypot((z-.6)*.9,y-.02)));
    // darker on top and along the snout, with fine pores and folds
    c.lerp(BACK,.55*sst(.018,.05,y+.03*sst(.55,.85,z))+.2*sst(.62,.45,nz(z*60+7,y*90+x*50))*sst(-.0,.03,y));
    c.lerp(STEEL,.4*sst(.8,.93,z)*sst(-.03,.0,y));
    c.lerp(BAR,.3*sst(.004,.0005,Math.abs(y+.012-.3*(z-.52)*(z-.52)))*sst(.47,.5,z)*sst(.6,.56,z));
    c.multiplyScalar(.95+.1*nz(z*38+2,y*46+x*30));
    // the long mouth
    return c.lerp(INK,.85*sst(.6,.64,z)*sst(-.012,-.022,y-.05*(.9-z))*sst(.95,.9,z))
  },24);
  // the lower jaw is longer than the upper one, with a blunt chin
  const J=torso([[.5,-.045,.002,.002],[.53,-.047,.036,.028],[.62,-.047,.045,.027],[.7,-.043,.041,.022],[.78,-.038,.035,.0185],[.86,-.033,.028,.0165],[.93,-.028,.021,.015],[.965,-.026,.013,.0105],[.978,-.025,.001,.001]],
    (s,c,z,y,w,h)=>[s*w,y+c*h*(c>0?.5:1)]);
  sheet(k,hi?24:9,hi?26:8,(u,v)=>J.skin(u*TAU,v),(u,v,x,y,z)=>{
    const up=C(u*TAU);
    return SILVER.clone().lerp(PEARL,sst(.1,-.7,up)).lerp(STEEL,.6*sst(.84,.95,z)).lerp(INK,.85*sst(.3,.6,up))
  },24);
  // teeth: long ones in front, small ones behind, no two the same
  if(hi)for(const s of[-1,1])for(let i=0;i<8;i++){
    const z=.68+i*.034,big=i%3==1?1.7:.85+.5*hash(i+2,s+5),t=(z-.62)/.36;
    k.add(new T.ConeGeometry(.0042,.012*big,5),'#f6f3e6',0,k.m(s*(.036-.02*t),-.0285+.012*t+.004*big,z,0,0,s*.12),0);
    if(i<7)k.add(new T.ConeGeometry(.0038,.01*big,5),'#f6f3e6',0,k.m(s*(.04-.024*t),-.021+.002*t-.003*big,z+.012,PI,0,s*.12),0)
  }
  const FAN=14,top=z=>B.on(0,z)[1],low=z=>B.on(PI,z)[1];
  const put=(x,y,z,ry,rz,L,lead,trail,th,col,side=1,root=.2)=>{
    const o=k.o;
    k.o=o.clone().multiply(k.m(x,y,z,0,ry,rz));
    fin(k,L,lead,trail,t=>th*(1-.72*t),col,24,hi?12:4,hi?FAN:4,side,root);
    k.o=o
  };
  // dark fins with thin rays, one on every second corner so they are sharp, and pale at the tips
  const tone=(u,v)=>{
    const c=C(u*TAU),ray=hi?Math.round(u*FAN*2)%2:0;
    return FIN.clone().lerp(STEEL,.5*sst(.5,-.7,c)+.12*nz(u*9,v*7)).lerp(TIP,.85*sst(.78,.9,v)+.25*sst(-.6,-1,c)).lerp(INK,.5*ray*sst(.05,.15,v)*sst(.95,.75,v))
  };
  put(0,top(.1)-.008,.1,0,PI/2,.115,t=>.055-.1*t-.03*t*t,t=>-.06-.03*t,.007,tone,1,.2);
  put(0,top(-.4)-.007,-.4,0,PI/2,.12,t=>.07-.13*t-.03*t*t,t=>-.07+.03*S(t*PI*.8)-.1*t*t,.007,tone,1,.2);
  put(0,low(-.41)+.007,-.41,0,-PI/2,.11,t=>.065-.125*t-.03*t*t,t=>-.065+.03*S(t*PI*.8)-.1*t*t,.007,tone,1,.2);
  for(const t of[-1,1])put(0,t*.012,-.74,0,t*PI/2,.2,q=>.045-.2*q-.05*q*q,q=>-.09-.02*q-.17*q*q,.011,tone,1,.1);
  for(const s of[-1,1]){
    const[x,y,z]=B.on(B.aOf(-.03,.33,s),.33);
    put(x-s*.004,y,z,s*.95,s*-.55,.12,t=>.022-.02*t-.03*t*t,t=>-.026-.03*t*t,.005,tone,s,.2);
    const[a,b,c]=B.on(B.aOf(-.082,.18,s),.18);
    put(a,b+.004,c,s*.9,s*-1.1,.085,t=>.02-.03*t,t=>-.024-.045*t,.005,tone,s,.2);
    // the eye: big, yellow-gray, with a wide pupil that seems to follow you
    const[ex,ey,ez]=B.on(B.aOf(.022,.6,s),.6),r=.0235,n=hi?16:7;
    k.sp(r*1.2,ex-s*r*.62,ey,ez,'#1a262d',0,.7,1,1.06,n);
    k.sp(r,ex-s*r*.3,ey,ez,'#b9b48a',0,.7,1,1.04,n);
    k.sp(r*.66,ex+s*r*.02,ey,ez+r*.03,'#05070a',0,.68,1,1.04,n);
    k.sp(r*.17,ex+s*r*.42,ey+r*.27,ez+r*.22,'#ffffff',.7,.6,1,1,6)
  }
  return k
}
return{build}})();
