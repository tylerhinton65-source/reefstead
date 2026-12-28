/* Bill, the toucan on Honest Hank's shoulder at the boat dock (Tyler met one like him, Dec 27 2026). Half of him is beak, and he is not impressed.
   TOUCAN.make(mesh) gives {g, step(t,dt,eye)}: g stands on its own feet at 0 and faces +z, eye is what he stares at, in the world.
   The body and the head are two meshes, so the head can turn. Load after places.js. One global: TOUCAN. */
const TOUCAN=(()=>{
const T=THREE,PI=Math.PI,TAU=PI*2,S=Math.sin,C=Math.cos,cl=(v,a,b)=>v<a?a:v>b?b:v,ss=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const BLACK='#17181d',YELLOW='#f6d329',LIME='#9fcb3b',RED='#b3261e',FOOT='#6f8ea6',NECK=[0,.232,.022];
const smin=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25};
const egg=(x,y,z,X,Y,Z,a,b,c)=>{const p=(x-X)/a,q=(y-Y)/b,r=(z-Z)/c;return(Math.hypot(p,q,r)-1)*Math.min(a,b,c)};
const one=new T.Color,two=new T.Color;
const pick=(c,d,k)=>one.set(c).lerp(two.set(d),k);
// feathers are never one flat color
const down=(x,y,z)=>.9+.12*S(x*310+S(y*90)*2)*S(y*260+z*170);

function body(k){
  // upright, chest out: belly, chest, neck, and a back that runs down into the tail
  const f=(x,y,z)=>{
    let d=egg(x,y,z,0,.108,-.012,.066,.082,.07);
    d=smin(d,egg(x,y,z,0,.162,.012,.056,.066,.056),.05);
    d=smin(d,egg(x,y,z,0,.222,.02,.042,.045,.043),.045);
    d=smin(d,egg(x,y,z,0,.066,-.058,.036,.05,.04),.05);
    return d
  };
  const g=PLACES.carve((x,y,z)=>f(x,y,z)*12,[-.08,-.005,-.12],[.08,.285,.09],.0046)[0];
  k.add(g,(x,y,z)=>{
    // the bib: yellow, with a thin red edge below
    const a=Math.hypot(x*1.05,(y-.224)*.68),b=z>.012?a:9,n=down(x,y,z);
    if(b<.052)return pick(YELLOW,'#fff0a0',.35*ss(.2,.26,y)).multiplyScalar(n);
    if(b<.0585)return pick(RED,BLACK,ss(.0555,.0585,b)).multiplyScalar(n);
    if(y<.052&&z>-.05)return pick(RED,BLACK,ss(.04,.052,y)).multiplyScalar(n);
    return pick(BLACK,'#2c3040',.5*ss(.1,.25,y)).multiplyScalar(n)
  },0,null,0);
  // folded wings: long feathers, one over the other
  for(const s of[1,-1]){
    k.sp(1,s*.06,.142,-.018,'#1b1d24',0,.017,.068,.05,24,.16,s*.06,s*-.08);
    for(let i=0;i<6;i++)k.sp(1,s*(.059-i*.0036),.106-i*.012,-.03-i*.0085,i%2?'#20232c':'#15161b',0,.0095,.064,.02,16,.3,0,s*-.1)
  }
  // the tail, a white patch above it
  k.sp(1,0,.052,-.088,'#e9e7dd',0,.024,.028,.013,18,.45);
  for(let i=0;i<5;i++){const q=i-2;k.at(q*.0085,.034-Math.abs(q)*.002,-.088-Math.abs(q)*.002,q*.07,()=>k.sp(1,0,-.058,-.016,i%2?'#1e2129':'#14151a',0,.0125,.078,.0045,16,.26,0,q*.05))}
  // blue feet, two toes in front and two behind, holding on
  for(const s of[1,-1]){
    k.sp(1,s*.03,.036,.004,BLACK,0,.02,.03,.021,16);
    k.st([s*.03,.03,.006],[s*.031,.004,.01],.0062,FOOT,10);
    for(const[a,l]of[[-.32,.036],[.28,.038],[PI-.35,.026],[PI+.35,.026]]){
      const x=s*.031,X=S(a),Z=C(a);
      k.pipe([[x,.006,.01],[x+X*l*.5,.0085,.01+Z*l*.5],[x+X*l,-.002,.01+Z*l]],.0044,FOOT);
      k.sp(.0042,x+X*l*1.04,-.005,.01+Z*l*1.04,'#23262b',0,.7,1.6,1,8)
    }
  }
}

/* the head turns round the top of the neck, which is its 0 */
const LONG=.215,UP=.036;
const beakAt=u=>[UP+.004+.03*S(u*2.3)-.066*u*u*u,.036+LONG*u]; // the middle line: out, a little up, then down at the tip
const high=u=>.0325*Math.pow(Math.max(0,1-Math.pow(u,2.6)),.62)*(1-.22*u),wide=u=>.0185*Math.pow(Math.max(0,1-Math.pow(u,3)),.6)*(1-.3*u);
function head(k){
  const f=(x,y,z)=>smin(egg(x,y,z,0,.034,.004,.041,.043,.047),egg(x,y,z,0,-.006,.0,.0405,.045,.0415),.03);
  k.add(PLACES.carve((x,y,z)=>f(x,y,z)*12,[-.052,-.06,-.055],[.052,.088,.062],.0042)[0],(x,y,z)=>{
    // a yellow face and throat, a black cap and neck
    const cap=z+.35*Math.max(0,y-.045)*-3,n=down(x,y,z);
    return pick(BLACK,YELLOW,ss(-.008,-.002,cap-.1*Math.max(0,.02-y))).multiplyScalar(n)
  },0,null,0);
  // the beak
  const P=[],I=[],A=[],N=40,M=26;
  for(let i=0;i<=N;i++){
    const u=1-Math.pow(1-i/N,1.5),[y,z]=beakAt(u),h=high(u),w=wide(u);
    for(let j=0;j<M;j++){const a=j/M*TAU;P.push(S(a)*w*(1-.12*C(a)),y+C(a)*h,z);A.push(u,C(a))}
  }
  for(let i=0;i<N;i++)for(let j=0;j<M;j++){const a=i*M+j,b=i*M+(j+1)%M;I.push(a,a+M,b,b,a+M,b+M)}
  const g=new T.BufferGeometry;
  g.setAttribute('position',new T.Float32BufferAttribute(P,3));
  g.setIndex(I);
  g.computeVertexNormals();
  k.add(g,(x,y,z)=>{
    const u=cl((z-.036)/LONG,0,1),v=(y-beakAt(u)[0])/Math.max(.004,high(u));
    if(u<.022)return one.set('#14151a');
    pick(LIME,'#d8e04a',ss(.35,1,v)); // green, yellow along the top
    one.lerp(two.set('#6fb3a2'),.75*ss(-.35,-.9,v));
    one.lerp(two.set('#f58220'),ss(.36,.24,Math.hypot((u-.36)*1.15,(v-.28)*.42))); // the orange flame on the side
    return one.lerp(two.set('#a3202a'),ss(.74,.86,u+.05*v)).lerp(two.set('#5c1118'),ss(.93,1,u))
  },0,null,21);
  // where it opens. It turns down at the corners
  for(const s of[1,-1])k.pipe(Array.from({length:12},(_,i)=>{const u=.075+i*.08,[y,z]=beakAt(u);return[s*(wide(u)*.985+.0004),y-high(u)*(.16+.3*Math.pow(1-u,6)),z]}),.0012,'#2a1512');
  // eyes that face forward more than they should, and a flat lid for that look
  for(const s of[1,-1])k.at(s*.0335,.046,.0235,s*.92,()=>{
    k.sp(1,0,0,0,LIME,0,.0155,.0165,.008,22);k.sp(1,0,0,.0035,'#5fa83a',0,.0118,.0125,.0072,20);
    k.sp(1,0,-.0006,.0068,'#0c0b0d',0,.0086,.009,.0062,20);
    k.sp(.0019,-s*.0028,.0008,.0124,'#ffffff',.5,1,1,.6,8);
    k.sp(1,0,.0078,.0075,'#8fbf2f',0,.0122,.0062,.0088,18,.12,0,s*.16)
  })
}

function make(mesh){
  const g=new T.Group,h=new T.Group,a=new MODELS.Kit,b=new MODELS.Kit,to=new T.Vector3,at=[0,0,0],aim=[0,0,0];
  a.indoor=b.indoor=true;
  body(a);
  head(b);
  h.position.set(...NECK);
  h.add(mesh(b));
  g.add(mesh(a),h);
  h.rotation.order='YXZ';
  let next=0,bob=0;
  // a bird's head doesn't glide: it holds still, then it is suddenly somewhere else
  const step=(t,dt,eye)=>{
    g.updateWorldMatrix(true,false);
    g.worldToLocal(to.copy(eye)).sub(h.position);
    const y=cl(Math.atan2(to.x,to.z),-2.3,2.3),p=-Math.atan2(to.y-.03,Math.hypot(to.x,to.z));
    if(Math.abs(y-aim[0])>.13||Math.abs(p-aim[1])>.1){aim[0]=y;aim[1]=cl(p,-.7,.7)}
    if(t>next){ // every few seconds he looks at you from another angle. It doesn't help
      next=t+2.2+2.4*Math.abs(S(t*3.7));
      aim[2]=aim[2]?0:.42*(S(t*5.1)>0?1:-1);
      bob=1
    }
    bob=Math.max(0,bob-dt*2.5);
    for(let i=0;i<3;i++)at[i]+=(aim[i]-at[i])*Math.min(1,dt*(i>1?11:17));
    h.rotation.set(at[1],at[0],at[2]);
    h.position.y=NECK[1]-.006*S(PI*bob)
  };
  return{g,step,head:h}
}
return{make}
})();
