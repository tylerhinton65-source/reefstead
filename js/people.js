/* The people who come to live with you: a diver with a real face, and arms and legs that bend.
   One global: PEOPLE. PEOPLE.WHO lists them. PEOPLE.make(who) gives the parts as Kits, each around the joint it turns on.
   What they do all day lives in js/game/colony.js. About 1.75 tall, facing +z. HIP is how high the hips are when standing. */
const PEOPLE=(()=>{
const T=THREE,PI=Math.PI,TAU=PI*2,S=Math.sin,C=Math.cos,mix=(a,b,t)=>a+(b-a)*t,cl=(v,a,b)=>v<a?a:v>b?b:v;
const {Kit}=MODELS,small=matchMedia('(pointer:coarse)').matches;
const HIP=.93,DARK='#26343a',PALE='#e9efe9';
const WHO=[
  {id:'wren',n:'Wren',suit:'#e2603a',trim:'#f2e9d8',skin:'#8a5638',hair:'#241a18',style:'bun'},
  {id:'juno',n:'Juno',suit:'#2a8f96',trim:'#ffc65a',skin:'#efbf9d',hair:'#b5502a',style:'tail'},
  {id:'otto',n:'Otto',suit:'#d9a427',trim:'#2b4a58',skin:'#c48a62',hair:'#8d9499',style:'beard'}
];

/* ---- smooth shapes ---- */
const smin=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25};
const cap=(x,y,z,a,b,r)=>{
  const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],px=x-a[0],py=y-a[1],pz=z-a[2],t=cl((px*ux+py*uy+pz*uz)/(ux*ux+uy*uy+uz*uz),0,1);
  return Math.hypot(px-ux*t,py-uy*t,pz-uz*t)-r
};
const egg=(x,y,z,c,r)=>(Math.hypot((x-c[0])/r[0],(y-c[1])/r[1],(z-c[2])/r[2])-1)*Math.min(...r);
function torso(x,y,z){
  z*=1.2;
  let d=cap(x,y,z,[-.065,-.03,0],[.065,-.03,0],.112);
  d=smin(d,cap(x,y,z,[0,.05,0],[0,.2,0],.118),.08);
  d=smin(d,cap(x,y,z,[-.075,.355,.005],[.075,.355,.005],.135),.09);
  d=smin(d,cap(x,y,z,[-.165,.455,-.01],[.165,.455,-.01],.066),.06);
  return smin(d,cap(x,y,z,[0,.5,-.01],[0,.57,0],.066),.04)
}
function face(x,y,z){
  let d=egg(x,y,z,[0,.76,-.005],[.098,.118,.112]);
  d=smin(d,egg(x,y,z,[0,.69,.024],[.071,.075,.078]),.04);
  d=smin(d,cap(x,y,z,[0,.752,.1],[0,.722,.121],.0145),.02);
  d=smin(d,cap(x,y,z,[0,.55,-.015],[0,.68,-.01],.052),.03);
  const e=Math.abs(x);
  return smin(d,egg(e,y,z,[.1,.738,-.008],[.017,.033,.022]),.012)
}
function hair(x,y,z,style){
  const curl=style=='bun'?.006*S(x*95+y*30)*S(y*90)*S(z*95):.0025*S(x*170+S(y*40));
  let d=egg(x,y,z,[0,.777,-.016],[.11,.12,.124])+curl;
  // open at the face and above the collar
  d=Math.max(d,Math.min(z-.04+Math.abs(x)*.25,.822-y+Math.abs(x)*.35-z*.25),.7-y);
  if(style=='bun')d=smin(d,Math.hypot(x,y-.885,z+.075)-.052+curl*1.3,.02);
  if(style=='tail')d=smin(d,smin(cap(x,y,z,[0,.83,-.12],[0,.76,-.165],.032),cap(x,y,z,[0,.76,-.165],[0,.62,-.15],.024),.02),.02);
  if(style=='beard'){
    let b=egg(x,y,z,[0,.683,.024],[.082,.076,.091])+curl;
    b=Math.max(b,y-.735+Math.abs(z-.0)*.1,-z-.02);
    b=Math.max(b,.013-Math.hypot(x*.42,y-.689));           // room for the mouth
    b=Math.max(b,Math.min(y-.712,.05-Math.abs(x)));         // and the nose
    d=Math.min(d,b)
  }
  return d
}
let shared=null;
const carved=(f,a,b,st)=>PLACES.carve(f,a,b,st)[0];
const base=()=>shared=shared||{
  torso:carved(torso,[-.29,-.19,-.19],[.29,.62,.19],small?.032:.024),
  face:carved(face,[-.14,.53,-.15],[.14,.9,.16],small?.017:.0115)
};

/* ---- the parts ---- */
function bodyKit(w){
  const k=new Kit,B=base(),suit=new T.Color(w.suit),trim=new T.Color(w.trim),dark=new T.Color(DARK),skin=new T.Color(w.skin),t=new T.Color;
  k.add(B.torso.clone(),(x,y,z)=>{
    const e=Math.abs(x);
    if(y>.535)return dark;
    if(y>.02&&y<.062)return dark;                                  // belt
    if(z>0&&e<.008&&y>.06)return dark;                              // zip
    if(y>.4&&y<.432)return trim;                                    // chest stripe
    return t.copy(suit).multiplyScalar(e>.125&&y<.36||y<.02?.72:1)
  },0,null,17);
  const lip=new T.Color(w.skin).multiplyScalar(.62).lerp(new T.Color('#a8453c'),.35),blush=new T.Color('#e8604a');
  k.add(B.face.clone(),(x,y,z)=>{
    const e=Math.abs(x),q=Math.exp(-((e-.058)**2+(y-.722)**2)*1400)*(z>.03?1:0);
    return t.copy(skin).lerp(blush,q*.28)
  },.04,null,24);
  k.add(carved((x,y,z)=>hair(x,y,z,w.style),[-.14,.58,-.21],[.14,.96,.14],small?.017:.012),(x,y,z)=>t.set(w.hair).multiplyScalar(.85+.3*Math.abs(S(x*130+y*40+z*60))),0,null,17);
  for(const s of[-1,1]){
    k.sp(.0165,s*.037,.754,.0925,'#fbf8f2',.1,1,1.15,.75,14);
    k.sp(.0095,s*.0365,.753,.1015,'#2a1c16',0,1,1.15,.55,12);
    k.sp(.0028,s*.0365+.004,.758,.1062,'#ffffff',.8,1,1,1,6);
    k.pipe([[s*.02,.785,.103],[s*.038,.79,.099],[s*.055,.783,.087]],.0042,w.hair)
  }
  k.pipe([[-.026,.6915,.0955],[-.013,.6855,.101],[0,.684,.1025],[.013,.6855,.101],[.026,.6915,.0955]],.0036,lip);
  // pouches on the belt
  k.rb(.075,.075,.045,.012,.115,.03,.075,DARK,.5);
  k.rb(.06,.06,.04,.012,-.12,.035,.07,DARK,-.5);
  return k
}
// what they only wear in the water: helmet ring, tanks and hoses. The glass is k.G
function gearKit(w){
  const k=new Kit;
  k.to(.128,.018,0,.575,0,PALE,0,PI/2,0,TAU,36);
  k.to(.132,.007,0,.592,0,w.trim,0,PI/2,0,TAU,36);
  k.gl(new T.SphereGeometry(.182,28,20,0,TAU,0,2.38),k.m(0,.722,.004));
  k.rb(.075,.035,.07,.012,0,.915,.0,PALE);
  k.cy(.017,.022,.03,0,.915,.045,DARK,0,14,PI/2);
  k.sp(.016,0,.915,.058,'#fff3c4',1,1,1,.6,10);
  for(const s of[-1,1]){
    k.cap(.068,.3,s*.076,.29,-.21,w.trim);
    k.to(.07,.008,s*.076,.38,-.21,DARK,0,PI/2,0,TAU,20);
    k.to(.07,.008,s*.076,.2,-.21,DARK,0,PI/2,0,TAU,20);
    k.cy(.022,.022,.04,s*.076,.525,-.21,'#aebbc0',0,12);
    k.pipe([[s*.076,.54,-.21],[s*.11,.59,-.17],[s*.1,.6,-.09]],.012,DARK);
    k.pipe([[s*.105,.5,-.1],[s*.115,.53,.01],[s*.105,.45,.12],[s*.09,.25,.135],[s*.1,.12,.06]],.013,DARK)
  }
  k.rb(.2,.34,.05,.02,0,.29,-.14,DARK);
  k.lamp(0,.93,.05,'#fff3c4',.55);
  return k
}
const tube=(k,L,r0,r1,c,swell=.12)=>{
  const p=[];
  for(let i=0;i<=10;i++){const u=i/10;p.push(new T.Vector2(mix(r0,r1,u)*(1+swell*S(u*PI)),-L*u))}
  k.add(new T.LatheGeometry(p.reverse(),18),c,0,null,17)
};
function armKit(w){
  const k=new Kit;
  k.sp(.056,0,0,0,w.suit,0,1,1,1,16);
  tube(k,.26,.052,.042,w.suit);
  k.to(.05,.006,0,-.12,0,w.trim,0,PI/2,0,TAU,18);
  return k
}
function foreKit(w,s){
  const k=new Kit;
  k.sp(.043,0,0,0,w.suit,0,1,1,1,14);
  tube(k,.2,.042,.034,w.suit);
  k.cy(.041,.037,.05,0,-.205,0,DARK,0,18);
  k.to(.04,.006,0,-.182,0,w.trim,0,PI/2,0,TAU,18);
  // a relaxed hand, thumb forward
  k.sp(.04,0,-.268,.002,DARK,0,.62,1.15,1,14);
  for(let i=0;i<4;i++){
    const z=.03-i*.02,l=[.052,.06,.056,.044][i];
    k.cap(.0105,l,-s*.004,-.318,z,DARK,0,.05,0,-s*.12);
    k.cap(.0098,l*.55,-s*.014,-.318-l*.85,z,DARK,0,.05,0,-s*.5)
  }
  k.cap(.012,.04,-s*.012,-.283,.045,DARK,0,-.6,0,0);
  return k
}
function thighKit(w){
  const k=new Kit;
  k.sp(.082,0,0,0,w.suit,0,1,1,1,16);
  tube(k,.42,.079,.056,w.suit,.08);
  k.rb(.05,.09,.1,.015,0,-.2,.0,DARK);
  return k
}
function shinKit(w){
  const k=new Kit;
  k.sp(.057,0,0,0,DARK,0,1,1,1,16);
  tube(k,.4,.055,.04,w.suit,.16);
  k.to(.05,.006,0,-.3,0,w.trim,0,PI/2,0,TAU,18);
  k.cy(.05,.054,.1,0,-.385,0,DARK,0,18);
  return k
}
// the boot, and the fin that only shows in the water
function bootKit(){
  const k=new Kit;
  k.sp(.052,0,0,0,DARK,0,1,1,1,14);
  k.sp(.055,0,-.025,.055,DARK,0,.88,.72,1.75,18);
  k.rb(.095,.025,.24,.04,0,-.055,.045,PALE);
  return k
}
function finKit(w){
  const k=new Kit,g=new T.PlaneGeometry(1,1,6,10).rotateX(-PI/2),p=g.attributes.position;
  for(let i=0;i<p.count;i++){
    const u=p.getZ(i)+.5,x=p.getX(i),h=mix(.09,.2,Math.sqrt(u));
    p.setXYZ(i,x*h,-.03-u*.03+.008*C(x*PI*6),.08+u*.42+(1-4*x*x)*.03*u)
  }
  g.computeVertexNormals();
  const b=g.clone();
  b.index.array.reverse();
  b.computeVertexNormals();
  b.translate(0,-.006,0);
  k.add(g,(x,y,z)=>new T.Color(z>.4?w.trim:w.suit),0,null,18);
  k.add(b,(x,y,z)=>new T.Color(z>.4?w.trim:w.suit),0,null,18);
  k.to(.056,.012,0,-.01,.07,DARK,0,0,0,TAU,18);
  return k
}
// a net bag with what they carry
function sackKit(color){
  const k=new Kit;
  for(let i=0;i<12;i++){const a=i*2.4,y=1-2*(i+.5)/12,r=Math.sqrt(1-y*y);k.add(new T.IcosahedronGeometry(.055,1),color,.1,k.m(C(a)*r*.07,-.12+y*.085,S(a)*r*.07,i,i*2),13)}
  for(let i=0;i<4;i++)k.to(.135,.0045,0,-.12,0,PALE,0,0,i*PI/4,TAU,24);
  for(const y of[-.17,-.06])k.to(.12,.0045,0,y,0,PALE,0,PI/2,0,TAU,24);
  k.pipe([[0,.02,0],[0,.06,0],[.02,.09,0]],.01,DARK);
  return k
}
const make=w=>({body:bodyKit(w),gear:gearKit(w),arm:armKit(w),foreL:foreKit(w,1),foreR:foreKit(w,-1),thigh:thighKit(w),shin:shinKit(w),boot:bootKit(w),fin:finKit(w)});
// where the joints are, from the hips
const AT={shoulder:[.205,.455,-.008],elbow:-.26,hip:[.085,-.04,0],knee:-.42,ankle:-.42};
return{WHO,HIP,AT,make,sackKit}
})();
