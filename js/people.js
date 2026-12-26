/* The people who come to live with you: their shapes. One global: PEOPLE.
   PEOPLE.WHO lists them. PEOPLE.parts(w,far) lists the steps that build one of them: call one a frame. A step that gives back an iterator takes a few frames. PEOPLE.finish(w,far) joins them.
   Each person is one smooth body that bends at the joints in BONES, so there are no gaps. It is modelled standing with the arms out a little (ARM).
   What is painted on (seams, stripes, pads, eyes, lips) is drawn by the effect in js/game/folk.js, sharp from any distance, and how they move is there too.
   What they do all day lives in js/game/colony.js. About 1.8 tall, facing +z. 0 is between the hips, HIP above the floor. */
const PEOPLE=(()=>{
const T=THREE,PI=Math.PI,TAU=PI*2,S=Math.sin,C=Math.cos,mix=(a,b,t)=>a+(b-a)*t,cl=(v,a,b)=>v<a?a:v>b?b:v;
const ss=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const {Kit}=MODELS,small=matchMedia('(pointer:coarse)').matches,V=(x,y,z)=>new T.Vector3(x,y,z);
const HIP=.93,ARM=.55,SH=[.172,.462,-.008],HEAD=[0,.765,-.01],EYE=[.0335,.7745,.0652,.0212],DARK='#26343a',PALE='#e9efe9';
// size: how tall. hip, waist, chest, belly, limb: how broad each part is. bust, jaw: a little shape
const WHO=[
  {id:'wren',n:'Wren',style:'twists',suit:'#e2603a',trim:'#f2e9d8',skin:'#8a5638',hair:'#2a1d1a',iris:'#5a3418',lip:'#7d3a35',size:.975,hip:1.02,waist:.86,chest:.93,belly:0,limb:.94,bust:1,jaw:.93,smile:.9},
  {id:'juno',n:'Juno',style:'tail',suit:'#2a8f96',trim:'#ffc65a',skin:'#efbf9d',hair:'#b5502a',iris:'#3f8a63',lip:'#c4605a',size:.95,hip:1,waist:.84,chest:.9,belly:0,limb:.9,bust:.85,jaw:.9,smile:1,freckles:1},
  {id:'otto',n:'Otto',style:'swept',suit:'#d9a427',trim:'#2b4a58',skin:'#c48a62',hair:'#7f868a',iris:'#3f6f94',lip:'#a5604e',size:1.02,hip:1,waist:1.12,chest:1.07,belly:1,limb:1.08,bust:0,jaw:1.1,smile:.6,beard:1}
];
// people who can move in later. Saves name colonists by their place in the list, so only ever add to the end
const MORE=[
  {id:'mara',n:'Mara',style:'afro',suit:'#7d56b8',trim:'#f3cfa2',skin:'#5f3a28',hair:'#1a1311',iris:'#3a2214',lip:'#6b2f33',size:.99,hip:1.06,waist:.94,chest:.97,belly:0,limb:1,bust:1.05,jaw:.95,nose:1.12,smile:1},
  {id:'theo',n:'Theo',style:'crop',suit:'#3f72bd',trim:'#f3f0e6',skin:'#e9b592',hair:'#c79a55',iris:'#4a7fa8',lip:'#b96a5e',size:1.03,hip:.96,waist:.96,chest:1.04,belly:0,limb:1.02,bust:0,jaw:1.06,smile:.8,beard:.4},
  {id:'ines',n:'Ines',style:'bob',suit:'#c8435f',trim:'#ffe0b0',skin:'#c99570',hair:'#3a231a',iris:'#5d6b2c',lip:'#a8434a',size:.96,hip:1.04,waist:.88,chest:.93,belly:0,limb:.95,bust:.95,jaw:.94,smile:.9},
  {id:'kofi',n:'Kofi',style:'crop',suit:'#3f9a5c',trim:'#f4e7c4',skin:'#4e3022',hair:'#14100f',iris:'#2e1b10',lip:'#5b3230',size:1.05,hip:.98,waist:1,chest:1.1,belly:0,limb:1.08,bust:0,jaw:1.08,nose:1.18,smile:1,beard:.7},
  {id:'yuki',n:'Yuki',style:'bangs',suit:'#e6e0d2',trim:'#d9534a',skin:'#f0cba8',hair:'#1d1c24',iris:'#33221a',lip:'#c4666a',size:.93,hip:.95,waist:.84,chest:.88,belly:0,limb:.88,bust:.7,jaw:.88,nose:.92,smile:.8},
  {id:'samir',n:'Samir',style:'curls',suit:'#31456e',trim:'#f0a63c',skin:'#a8714b',hair:'#241914',iris:'#4a2f1a',lip:'#8f4f45',size:1,hip:.98,waist:1.02,chest:1.02,belly:0,limb:1,bust:0,jaw:1.04,nose:1.1,smile:.9,beard:.7},
  {id:'freya',n:'Freya',style:'bun',suit:'#8fae3f',trim:'#37474f',skin:'#f0c8ad',hair:'#b9b4aa',iris:'#5f8f9a',lip:'#b5645e',size:.97,hip:1.08,waist:1.02,chest:.98,belly:0,limb:1,bust:1,jaw:.98,smile:1},
  {id:'amina',n:'Amina',style:'scarf',suit:'#1f7f78',trim:'#f2b8a0',skin:'#96603f',hair:'#1c1412',iris:'#432a18',lip:'#8a3f41',size:.95,hip:1.03,waist:.9,chest:.93,belly:0,limb:.94,bust:.9,jaw:.92,smile:1},
  {id:'bo',n:'Bo',style:'bald',suit:'#c06c2e',trim:'#2d3a42',skin:'#dba57f',hair:'#8a4526',iris:'#6b8a4a',lip:'#a85f50',size:1.06,hip:1.06,waist:1.2,chest:1.15,belly:1,limb:1.16,bust:0,jaw:1.14,nose:1.15,smile:.9,beard:1}
];
/* ---- joints: name, the one it hangs from, and where it is ---- */
const sA=S(ARM),cA=C(ARM),out=(s,u)=>[s*(SH[0]+u*sA),SH[1]-u*cA,SH[2]];
const BONES=[['hips',-1,[0,0,0]],['chest',0,[0,.16,0]],['head',1,[0,.6,-.012]],['tail',2,[0,.79,-.125]]];
for(const s of[1,-1]){
  const e=s>0?'L':'R',i=BONES.length;
  BONES.push(['arm'+e,1,out(s,0)],['elbow'+e,i,out(s,.26)],['hand'+e,i+1,out(s,.5)],['grip'+e,i+2,out(s,.585)],
    ['leg'+e,0,[s*.088,-.04,0]],['knee'+e,i+4,[s*.088,-.46,0]],['foot'+e,i+5,[s*.088,-.88,0]],['fin'+e,i+6,[s*.094,-.915,.19]])
}
const B=Object.fromEntries(BONES.map((b,i)=>[b[0],i]));

/* ---- smooth shapes ---- */
const smin=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25};
const smax=(a,b,k)=>-smin(-a,-b,k);
// a limb: thick r0 at a, thick r1 at b
function cone(x,y,z,ax,ay,az,bx,by,bz,r0,r1){
  const ux=bx-ax,uy=by-ay,uz=bz-az,px=x-ax,py=y-ay,pz=z-az,t=cl((px*ux+py*uy+pz*uz)/(ux*ux+uy*uy+uz*uz),0,1);
  const dx=px-ux*t,dy=py-uy*t,dz=pz-uz*t;
  return Math.sqrt(dx*dx+dy*dy+dz*dz)-r0-(r1-r0)*t
}
function egg(x,y,z,a,b,c,rx,ry,rz){
  const X=(x-a)/rx,Y=(y-b)/ry,Z=(z-c)/rz;
  return(Math.sqrt(X*X+Y*Y+Z*Z)-1)*Math.min(rx,ry,rz)
}
function torso(w,e,y,z){
  let d=egg(e,y,z,0,-.015,-.004,.146*w.hip,.115,.104);
  d=smin(d,egg(e,y,z,.066,-.045,-.05,.076*w.hip,.085,.068),.05);
  d=smin(d,egg(e,y,z,0,.15,0,.122*w.waist,.15,.09*w.waist),.09);
  if(w.belly)d=smin(d,egg(e,y,z,0,.11,.032,.13,.12,.105),.07);
  d=smin(d,egg(e,y,z,0,.335,-.006,.153*w.chest,.17,.107*w.chest),.08);
  d=smin(d,egg(e,y,z,.066,w.bust?.338:.365,w.bust?.062:.05,.066,w.bust?.06:.055,.045+.013*w.bust),.045);
  d=smin(d,egg(e,y,z,.075,.37,-.07,.07,.1,.045),.05);                                      // shoulder blades
  d=smin(d,cone(e,y,z,0,.455,-.014,.128*w.chest,.458,-.012,.066,.054),.06);
  return smin(d,cone(e,y,z,.03,.545,-.02,.14,.478,-.014,.04,.032),.05)
}
function body(w,x,y,z){
  const e=Math.abs(x),l=w.limb;
  let d=1;
  if(y>-.24)d=torso(w,e,y,z);
  if(y>.44)d=smin(d,cone(e,y,z,0,.5,-.016,0,.588,-.008,.062,.0595),.02);                   // collar
  if(y<.12){
    let q=cone(e,y,z,.088,-.05,-.004,.088,-.45,.002,.079*l,.051*l);
    q=smin(q,egg(e,y,z,.09,-.2,.02,.066*l,.15,.062*l),.05);
    q=smin(q,cone(e,y,z,.088,-.46,0,.088,-.84,-.006,.05*l,.037),.03);
    q=smin(q,egg(e,y,z,.09,-.59,-.02,.046*l,.115,.048*l),.04);
    q=smin(q,egg(e,y,z,.088,-.457,.03,.041*l,.058,.033*l),.012);                             // knee pad
    let b=cone(e,y,z,.088,-.725,-.006,.088,-.85,-.004,.0535*Math.sqrt(l),.047);              // boot
    b=smax(b,y+.716,.012);
    b=smin(b,cone(e,y,z,.088,-.884,-.03,.094,-.9,.098,.045,.042),.035);
    b=smin(b,egg(e,y,z,.096,-.9,.12,.047,.036,.058),.02);
    b=smin(b,smax(egg(e,y,z,.0925,-.9155,.046,.054,.05,.137),Math.abs(y+.914)-.0125,.008),.006); // sole
    q=Math.min(q,smax(b,-.929-y,.006));
    d=smin(d,q,.028)
  }
  if(e>.1&&y>-.08){
    const u=(e-SH[0])*sA+(SH[1]-y)*cA,v=(e-SH[0])*cA+(y-SH[1])*sA,Z=z-SH[2];
    let q=egg(v,u,Z,.002,.022,0,.057*l,.074,.058*l);
    q=smin(q,cone(v,u,Z,0,.02,0,0,.25,-.002,.047*l,.039*l),.03);
    q=smin(q,egg(v,u,Z,0,.13,.01,.043*l,.075,.046*l),.03);
    q=smin(q,cone(v,u,Z,0,.26,0,0,.46,.002,.04*l,.03),.02);
    q=smin(q,egg(v,u,Z,0,.325,.004,.041*l,.075,.043*l),.03);
    q=smin(q,smax(cone(v,u,Z,0,.42,.002,0,.5,.002,.04,.0365),Math.max(.434-u,u-.488),.008),.006);  // cuff
    d=smin(d,q,.045)
  }
  return d
}
function head(w,x,Y,z){
  const e=Math.abs(x),y=Y-.76,j=w.jaw,o=w.nose||1;
  let d=egg(e,y,z,0,.034,-.02,.0815,.098,.1);
  d=smin(d,egg(e,y,z,0,-.03,.014,.064,.086,.071),.04);
  d=smin(d,cone(e,y,z,.05*j,-.045,-.012,.014,-.09,.05,.022,.0215),.035);
  d=smin(d,egg(e,y,z,0,-.093,.06,.021*j,.018,.018),.02);
  d=smin(d,egg(e,y,z,.044,-.016,.053,.029,.025,.024),.03);
  d=smin(d,cone(e,y,z,.012,.04,.077,.052,.036,.056,.0125,.01),.022);
  d=smax(d,-egg(e,y,z,EYE[0]+.001,EYE[1]-.76,.0905,.024,.0138,.0165),.013);                    // eye sockets
  d=smin(d,cone(e,y,z,0,.022,.076,0,-.02,.1,.0085,.0095),.014);
  d=smin(d,egg(e,y,z,0,-.0235,.1015,.0122*o,.011,.0125),.008);
  d=smin(d,egg(e,y,z,.0112*o,-.0255,.0925,.0078*o,.0078,.0098),.007);
  d=smin(d,egg(e,y,z,0,-.053,.0735,.031,.02,.019),.02);
  d=smin(d,cone(e,y,z,.003,-.0492,.0925,.019,-.0505,.081,.0046,.0024),.005);
  d=smin(d,cone(e,y,z,0,-.0582,.091,.0145,-.0562,.082,.0056,.0032),.004);
  if(w.style!='scarf'){
    let q=egg(e+.35*(z+.012),y,z,.0855,-.004,-.014,.0085,.031,.019);                               // ears
    q=smax(q,-egg(e+.35*(z+.012),y,z,.0935,.0,-.011,.0075,.0195,.011),.005);
    d=smin(d,q,.008)
  }
  return smin(d,cone(e,y,z,0,-.215,-.02,0,-.05,-.022,.0485*j,.0465*j),.026)
}
// a gloved hand, relaxed. u down the arm from the wrist, v away from the body, thumb towards +z
const FING=[[.026,.036,.029,.0092],[.0085,.041,.033,.0096],[-.0095,.038,.031,.0092],[-.0265,.03,.025,.0083]];
function hand(v,u,z){
  let d=egg(v,u,z,0,.045,0,.0185,.047,.0375);
  d=smin(d,cone(v,u,z,0,-.03,.001,0,.015,0,.029,.024),.02);
  for(const[a,l,m,r]of FING){
    const u1=.078+l,v1=-.006,u2=u1+m*.94,v2=-.02;
    d=smin(d,smin(cone(v,u,z,.001,.07,a*.86,v1,u1,a*1.06,r*1.12,r),cone(v,u,z,v1,u1,a*1.06,v2,u2,a*1.03,r,r*.86),.004),.008)
  }
  d=smin(d,cone(v,u,z,-.004,.012,.026,-.014,.05,.05,.0135,.0112),.014);
  return smin(d,cone(v,u,z,-.014,.05,.05,-.02,.083,.054,.011,.0092),.005)
}

/* ---- a solid shape as one mesh whose corners are shared. Only looks close to the surface, so it is quick ----
   carving(...) stops to rest every few thousandths of a second, for people who are made while you play. */
function carve(f,a,b,st){
  const g=carving(f,a,b,st);
  let q;
  while(!(q=g.next()).done);
  return q.value
}
function* carving(f,a,b,st){
  let since=performance.now();
  const tired=()=>performance.now()-since>3;
  const N=[0,1,2].map(i=>Math.ceil((b[i]-a[i])/st)+1),[nx,ny,nz]=N,D=new Float32Array(nx*ny*nz),id=(i,j,k)=>i+nx*(j+ny*k),Q=5,far=Q*st*.87+2*st;
  for(let k=0;k<nz;k+=Q)for(let j=0;j<ny;j+=Q)for(let i=0;i<nx;i+=Q){
    if(!i&&tired()){yield;since=performance.now()}
    const h=(Q-1)/2*st,c=f(a[0]+i*st+h,a[1]+j*st+h,a[2]+k*st+h),skip=Math.abs(c)>far;
    for(let r=k;r<k+Q&&r<nz;r++)for(let q=j;q<j+Q&&q<ny;q++)for(let p=i;p<i+Q&&p<nx;p++)D[id(p,q,r)]=skip?c:f(a[0]+p*st,a[1]+q*st,a[2]+r*st)
  }
  const vi=new Int32Array(nx*ny*nz).fill(-1),P=[],M=[],I=[],q=new Float32Array(8),e=st*.12;
  const E=[[0,1],[0,2],[0,4],[1,3],[1,5],[2,3],[2,6],[3,7],[4,5],[4,6],[5,7],[6,7]];
  for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){
    if(!i&&tired()){yield;since=performance.now()}
    let m=0;
    for(let c=0;c<8;c++)if((q[c]=D[id(i+(c&1),j+(c>>1&1),k+(c>>2))])<0)m++;
    if(!m||m==8)continue;
    let X=0,Y=0,Z=0,n=0;
    for(const[c,d]of E){
      if(q[c]<0==q[d]<0)continue;
      const t=q[c]/(q[c]-q[d]);
      X+=(c&1)+((d&1)-(c&1))*t;Y+=(c>>1&1)+((d>>1&1)-(c>>1&1))*t;Z+=(c>>2)+((d>>2)-(c>>2))*t;
      n++
    }
    let x=a[0]+(i+X/n)*st,y=a[1]+(j+Y/n)*st,z=a[2]+(k+Z/n)*st;
    const v=f(x,y,z);
    let gx=f(x+e,y,z)-v,gy=f(x,y+e,z)-v,gz=f(x,y,z+e)-v;
    const l=Math.hypot(gx,gy,gz)||1,s=cl(v,-st*.4,st*.4);
    gx/=l;gy/=l;gz/=l;
    vi[id(i,j,k)]=P.length/3;
    P.push(x-gx*s,y-gy*s,z-gz*s);
    M.push(gx,gy,gz)
  }
  const quad=(p,r,s,t,flip)=>flip?I.push(p,s,r,p,t,s):I.push(p,r,s,p,s,t);
  for(let k=1;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){
    const o=D[id(i,j,k)]<0;
    if(o!=D[id(i+1,j,k)]<0)quad(vi[id(i,j-1,k-1)],vi[id(i,j,k-1)],vi[id(i,j,k)],vi[id(i,j-1,k)],!o);
    if(o!=D[id(i,j+1,k)]<0)quad(vi[id(i-1,j,k-1)],vi[id(i-1,j,k)],vi[id(i,j,k)],vi[id(i,j,k-1)],!o);
    if(o!=D[id(i,j,k+1)]<0)quad(vi[id(i-1,j-1,k)],vi[id(i,j-1,k)],vi[id(i,j,k)],vi[id(i-1,j,k)],!o)
  }
  const g=new T.BufferGeometry;
  g.setAttribute('position',new T.Float32BufferAttribute(P,3));
  g.setAttribute('normal',new T.Float32BufferAttribute(M,3));
  g.setIndex(I);
  return g
}

/* ---- how much each joint moves a spot on the body: [joint,share,...] ---- */
function bend(x,y,z){
  const e=Math.abs(x),s=x<0?'R':'L',u=(e-SH[0])*sA+(SH[1]-y)*cA,v=(e-SH[0])*cA+(y-SH[1])*sA;
  const up=ss(.06,.28,y),nk=ss(.55,.62,y),arm=y>-.2?ss(-.055,.06,u)*ss(-.088,-.045,v):0;
  if(arm>0){
    const el=ss(-.045,.045,u-.26),h=ss(-.02,.02,u-.5);
    return[B.chest,(1-arm)*up,0,(1-arm)*(1-up),B['arm'+s],arm*(1-el),B['elbow'+s],arm*el*(1-h),B['hand'+s],arm*el*h]
  }
  if(y>.04)return[0,(1-up)*(1-nk),B.chest,up*(1-nk),B.head,nk];
  const leg=ss(.03,-.13,y+(z<0?.03:0)),l=ss(-.018,.018,x),kn=ss(.055,-.055,y+.46),ft=ss(.03,-.03,y+.865);
  if(y>-.3)return[0,1-leg,B.legL,leg*l,B.legR,leg*(1-l)];
  return[B['leg'+s],1-kn,B['knee'+s],kn*(1-ft),B['foot'+s],kn*ft]
}

/* ---- a Kit that also remembers which joints move each corner ---- */
class Folk extends Kit{
  constructor(){super();this.si=[];this.sw=[];this.done=0}
  // everything added since last time moves like this: a joint's name, or a function of the place
  on(how){
    const P=this.A.p,f=typeof how=='string'?null:how,b=f?0:B[how];
    for(let i=this.done;i<P.length/3;i++){
      if(!f){this.si.push(b,0,0,0);this.sw.push(1,0,0,0);continue}
      const q=f(P[i*3],P[i*3+1],P[i*3+2]),L=[];
      for(let j=0;j<q.length;j+=2)if(q[j+1]>.002)L.push([q[j],q[j+1]]);
      L.sort((a,b)=>b[1]-a[1]);
      L.length=Math.min(L.length,4);
      const t=L.reduce((n,c)=>n+c[1],0);
      for(let j=0;j<4;j++){this.si.push(L[j]?L[j][0]:0);this.sw.push(L[j]?L[j][1]/t:0)}
    }
    this.done=P.length/3;
    return this
  }
  // far away a plain box or bar will do
  rb(w,h,d,r,x,y,z,c,ry=0,g=0,kd){return this.far?this.bx(w,h,d,x,y,z,c,g,ry,0,0,kd):super.rb(w,h,d,r,x,y,z,c,ry,g,kd)}
  cap(r,l,x,y,z,c,g=0,rx=0,ry=0,rz=0){return this.far?this.cy(r*.8,r*.8,l+r*1.6,x,y,z,c,g,8,rx,ry,rz):super.cap(r,l,x,y,z,c,g,rx,ry,rz)}
  geo(){
    const g=super.geo();
    g.setAttribute('skinIndex',new T.Uint16BufferAttribute(this.si,4));
    g.setAttribute('skinWeight',new T.Float32BufferAttribute(this.sw,4));
    return g
  }
}
// one lock of hair: along points p, w wide, h thick, lying flat with its back to the point c
function lock(k,p,w,h,c,n,m,shape){
  if(p.length<4)n=Math.min(n,5);
  const cv=new T.CatmullRomCurve3(p,false,'centripetal'),P=[],M=[],U=[],I=[],K=[],a=V(0,0,0),t=V(0,0,0),o=V(0,0,0),b=V(0,0,0);
  shape=shape||(u=>Math.pow(S(PI*cl(.12+.88*u,0,1)),.6)*(1-.25*u));
  for(let i=0;i<=n;i++){
    const u=i/n,r=Math.max(.04,shape(u));
    cv.getPoint(u,a);cv.getTangent(u,t);
    o.copy(a).sub(c);o.addScaledVector(t,-o.dot(t)).normalize();
    b.crossVectors(t,o);
    for(let j=0;j<=m;j++){
      const q=j/m*TAU,x=C(q),y=S(q);
      P.push(a.x+(b.x*x*w+o.x*y*h)*r,a.y+(b.y*x*w+o.y*y*h)*r,a.z+(b.z*x*w+o.z*y*h)*r);
      const nx=x/w,ny=y/h,l=Math.hypot(nx,ny);
      M.push((b.x*nx+o.x*ny)/l,(b.y*nx+o.y*ny)/l,(b.z*nx+o.z*ny)/l);
      U.push(j/m,u);
      K.push(t.x*.5+.5,t.y*.5+.5,t.z*.5+.5);
      if(i<n&&j<m){const v=i*(m+1)+j;I.push(v,v+m+1,v+1,v+1,v+m+1,v+m+2)}
    }
  }
  const g=new T.BufferGeometry;
  g.setAttribute('position',new T.Float32BufferAttribute(P,3));
  g.setAttribute('normal',new T.Float32BufferAttribute(M,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(U,2));
  g.setIndex(I);
  // which way the hair runs goes along in the colour: the sheen needs it
  const n0=k.A.c.length;
  k.add(g,'#ffffff',0,null,42);
  if(k.o.determinant()==1)for(let i=0;i<K.length;i++)k.A.c[n0+i]=K[i]
}
/* ---- hair. Directions from the middle of the head: f round it (0 the face), l up or down, both in degrees ---- */
const LINE=[[0,44],[25,42],[45,33],[60,16],[72,2],[80,8],[92,16],[108,12],[125,-14],[180,-34]]; // the hairline. folk.js paints the same one
const line=f=>{f=Math.abs(f);for(let i=1;i<LINE.length;i++)if(f<=LINE[i][0]){const[a,b]=LINE[i-1],[c,d]=LINE[i];return mix(b,d,(f-a)/(c-a))}return -34};
const HC=V(...HEAD),dir=(f,l)=>{f*=PI/180;l*=PI/180;return V(S(f)*C(l),S(l),C(f)*C(l))};
function onHead(w,d,up){
  let r=.2;
  for(let i=0;i<14;i++){const q=head(w,d.x*r,HC.y+d.y*r,HC.z+d.z*r);r-=q;if(q<.0004)break}
  return d.clone().multiplyScalar(r+up).add(HC)
}
const rnd=(a,b=1)=>MODELS.hash(a*1.37+.31,b*2.11+.7);
// a lock that follows the skull from one direction to another
const over=(w,a,b,up,n=5)=>Array.from({length:n+1},(_,i)=>{const u=i/n;return onHead(w,a.clone().lerp(b,u).normalize(),typeof up=='function'?up(u):up)});
function hairKit(k,w,far){
  const n=far?4:7,m=far?4:5,L=(p,W,h,sh,c)=>lock(k,p,W,h,c||HC,n,m,sh);
  // a knot of hair at c, on the axis ax
  const knot=(c,ax,q,sh)=>{
    k.on('head');
    k.sp(.036*q,c.x,c.y,c.z,'#ffffff',0,1,1,1,far?8:14);
    k.A.m.forEach((v,i,a)=>{if(i%3==1&&i/3>=k.done)a[i]=42});
    const X=V(1,0,0),Y=V(0,0,0).crossVectors(ax,X);
    for(let i=0;i<(far?0:9);i++){
      const p=[];
      for(let j=0;j<=6;j++){const u=i/9*TAU+j*.36,r=(.012+.031*S(j/6*PI*.9+.25))*q;p.push(c.clone().addScaledVector(X,C(u)*r).addScaledVector(Y,S(u)*r).addScaledVector(ax,(-.03+.068*j/6)*q))}
      L(p,.0125*q,.0085,sh,c)
    }
    k.on('head')
  };
  // one solid head of hair: f gives its surface, and it stops at the hairline
  const mop=(f,st)=>{
    const q=(x,y,z)=>{const X=x,Y=y-HC.y,Z=z-HC.z,l=Math.hypot(X,Y,Z)||1e-4,el=Math.asin(cl(Y/l,-1,1))*57.3,a=Math.abs(Math.atan2(X,Z))*57.3;return smax(f(x,y,z),(line(a)-el)*.0016*Math.min(1,l*12),.006)};
    const g=carve(q,[-.17,.68,-.18],[.17,.97,.16],far?.018:st),P=g.attributes.position,n=P.count,U=new Float32Array(n*2);
    for(let i=0;i<n;i++){U[i*2]=(P.getX(i)+P.getZ(i)*.7)*4;U[i*2+1]=.55+P.getY(i)*.2}
    g.setAttribute('uv',new T.BufferAttribute(U,2));
    const c0=k.A.c.length;
    k.add(g,'#ffffff',0,null,42);
    for(let i=c0;i<k.A.c.length;i+=3){k.A.c[i]=.5;k.A.c[i+1]=1;k.A.c[i+2]=.5}
    k.on('head')
  };
  const curl=(x,y,z,f)=>S(x*f+S(y*f*.7)*.9)*S(y*f+S(z*f*.6))*S(z*f+S(x*f*.8)*.9);
  if(w.style=='afro')return mop((x,y,z)=>egg(x,y,z,0,.816,-.026,.137,.128,.137)+(far?0:.0065*curl(x,y,z,125)),.0088),beard(k,w,far,L);
  if(w.style=='curls')return mop((x,y,z)=>egg(x,y,z,0,.808,-.018,.1,.111,.117)+(far?0:.012*curl(x,y,z,78)),.0082),beard(k,w,far,L);
  if(w.style=='crop')return mop((x,y,z)=>head(w,x,y,z)-.0065-.004*ss(.83,.88,y)+(far?0:.0016*curl(x,y,z,210)),.0085),beard(k,w,far,L);
  if(w.style=='bald')return beard(k,w,far,L);
  if(w.style=='scarf'){
    const f=(x,y,z)=>{
      let d=egg(x,y,z,0,.794,-.02,.1,.119,.119);
      d=smin(d,cone(x,y,z,0,.68,-.012,0,.55,-.006,.076,.104),.05);
      d+=.0028*S((y+Math.abs(x)*.5-z*.35)*105+S(x*22))*ss(.75,.66,y)+.0016*S((y-z*.5)*75+x*18)*ss(.72,.8,y);
      return smax(smax(d,-egg(x,y,z,0,.755,.1,.066,.0845,.096),.01),.545-y,.006)
    };
    k.add(carve(f,[-.15,.52,-.17],[.15,.94,.17],far?.018:.0095),w.trim,0,null,17);
    return k.on((x,y)=>{const n=ss(.555,.66,y);return[B.chest,1-n,B.head,n]})
  }
  if(w.style=='bob'||w.style=='bangs'){ // straight down from the parting to the jaw
    const P=w.style=='bob'?22:0,lo=w.style=='bob'?.655:.678;
    for(const[N,W,t]of far?[[22,.024,0]]:[[46,.0125,0],[36,.0135,1]])for(let i=0;i<N;i++){
      const f=(w.style=='bob'?58:52)+(i+t*.5)/(N-1)*(360-2*(w.style=='bob'?58:52)),F=f>180?f-360:f,s=dir(F>0?P+20:P-20,F>150||F<-150?74:80),e=onHead(w,dir(F*1.0,10),.012+t*.004),y=lo+.012*rnd(i,t)+t*.03;
      const p=[0,.3,.6,.85].map(u=>onHead(w,s.clone().lerp(dir(F,14),u).normalize(),.006+t*.003+.008*S(u*PI*.6)));
      p.push(e,V(e.x*1.07,(e.y+y)/2,(e.z-HC.z)*1.05+HC.z),V(e.x*.97,y,(e.z-HC.z)*.95+HC.z));
      L(p,W,.0065,u=>Math.pow(S(PI*(.2+.7*u)),.45),V(0,.72,HC.z))
    }
    const N=far?8:18;
    for(let i=0;i<N;i++){
      const q=i/(N-1)*2-1,f=w.style=='bangs'?q*56:mix(P,q>0?72:-68,Math.abs(q)),l=w.style=='bangs'?25-4*rnd(i,1)-Math.abs(q)*9:mix(40,8,Math.abs(q));
      L(over(w,dir(w.style=='bangs'?q*30:P+q*8,72),dir(f,l),u=>.011+.009*S(u*PI)-.003*u),far?.022:.0125,.0065,u=>Math.pow(S(PI*(.22+.68*u)),.45))
    }
    return k.on('head')
  }
  if(w.style=='twists'){ // rows of twists, all gathered in a bun
    const g=dir(180,52),N=far?17:27,rope=u=>(.75+.25*Math.abs(S(u*PI*9)))*mix(1,.8,u);
    for(let i=0;i<N;i++){
      const f=-176+352*i/(N-1);
      L(over(w,dir(f,line(f)+1),g,u=>.004+.005*S(u*PI)),far?.015:.0112,.0085,far?null:rope)
    }
    const c=onHead(w,g,.03);
    knot(c,g,1,rope);
    k.to(.03,.008,...c.clone().addScaledVector(g,-.03).toArray(),w.suit,0,-38*PI/180-.05,0,TAU,far?10:22);
    return k.on('head')
  }
  if(w.style=='tail'||w.style=='bun'){ // swept back from a side parting into a ponytail
    const g=dir(180,w.style=='bun'?40:22);
    // three layers, all running back to the band: from the hairline, from higher up, and over the crown
    for(const[h,N,W,F]of far?[[0,16,.025,150],[24,9,.028,130]]:[[0,34,.0145,158],[13,28,.0155,150],[28,19,.017,150]])for(let i=0;i<N;i++){
      const f=-F+2*F*(i+.3*rnd(i,h))/(N-1),l=Math.min(80,line(f)-1+h),a=dir(f,l),mid=dir(f*1.12,Math.max(l+22-Math.abs(f)*.15,18));
      const p=[0,.2,.4,.6,.8,1].map(u=>{const d=a.clone().multiplyScalar((1-u)*(1-u)).addScaledVector(mid,2*u*(1-u)).addScaledVector(g,u*u).normalize();return onHead(w,d,.0025+h*.00012+(.0095+.004*rnd(i,h))*S(PI*Math.min(1,.12+u)))});
      L(p,W,.0075)
    }
    // the fringe
    for(const[f0,f1,l1,W]of[[25,-10,38,.013],[25,-23,34,.014],[24,-35,28,.014],[23,-46,20,.013],[21,-56,11,.011],[29,42,27,.013],[31,53,15,.012],[33,63,5,.01]])
      L(over(w,dir(f0,58),dir(f1,l1),u=>.012+.011*S(u*PI)-.004*u),W,.007,u=>(1-u*u*.8)*ss(-.1,.25,u));
    if(w.style=='bun'){knot(onHead(w,g,.026),g,1.08);return k.on('head')}
    k.on('head');
    const c=onHead(w,g,.006);
    for(let i=0;i<(far?5:14);i++){
      const a=i*2.4,r=.4+.6*rnd(i,7),X=C(a)*r,Y=S(a)*r;
      L([[0,0,0],[.012,.01,-.035],[.022,-.04,-.062],[.022,-.1,-.062],[.01,-.15-.03*rnd(i,9),-.045+.014*rnd(i,2)]].map(([s,y,z])=>V(c.x+X*s,c.y+y+Y*s*.5,c.z+z+Y*s)),.0145,.0095,u=>Math.pow(S(PI*(.16+.8*u)),.8),V(c.x,c.y-.06,c.z-.03))
    }
    k.on('tail');
    k.to(.0145,.007,c.x,c.y+.004,c.z-.014,w.trim,0,.25,0,TAU,far?8:18);
    return k.on('tail')
  }
  // otto: short, combed back, and a beard
  // long locks from the forehead over the top, and along the sides, down to the back of the neck
  for(const[N,l0,W]of far?[[17,0,.02]]:[[35,0,.0118],[30,1,.0125]])for(let i=0;i<N;i++){
    const q=(i+(l0?.5:0))/(N-(l0?0:1))*2-1,f=q*78,F=180-q*70,a=dir(f,line(f)+l0*9),b=dir(F,line(F)+(l0?16:1)-5*rnd(i,3)),m=dir(q*92,90-Math.abs(q)*66).multiplyScalar(1.5);
    const p=[0,.17,.34,.5,.66,.83,1].map(u=>onHead(w,a.clone().multiplyScalar((1-u)*(1-u)).addScaledVector(m,2*u*(1-u)).addScaledVector(b,u*u).normalize(),.002+l0*.0025+(.0105+.004*rnd(i,l0+4))*S(PI*Math.min(1,.16+u*.8))*(1-Math.abs(q)*.45)));
    L(p,W,.0075,u=>Math.pow(S(PI*(.14+.78*u)),.55))
  }
  return beard(k,w,far,L)
}
function beard(k,w,far,L){
  if(!(w.beard>.5))return k.on('head');
  const long=w.beard==1?1:.42;
  const rowsB=far?[[-30,9,1]]:[[-9,19,.85],[-17,21,1],[-26,21,1.1],[-34,19,1.2],[-43,15,1.25]];
  rowsB.forEach(([l0,c,s],r)=>{for(let i=0;i<c;i++){
    const f=mix(-74,74,(i+.5*(r%2))/(c-.5)),A=Math.abs(f),l=l0-(1-A/74)*(r?10:30)-(r==4?4:0);
    if(!r&&A<30)continue;
    const p=onHead(w,dir(f,l),.0005),o=dir(f,-22),q=(.034+.012*rnd(i,r))*s*(1.25-A/110)*(long<1?Math.max(long,.016/(.04*s)):1);
    L([p,p.clone().addScaledVector(o,.0085).add(V(0,-q*.45,0)),p.clone().addScaledVector(o,.007).add(V(-p.x*.14,-q,0))],far?.02:.0098-.002*rnd(i,r+5),.0068,u=>Math.pow(S(PI*(.26+.68*u)),.6))
  }});
  for(const s of[-1,1])for(let i=0;i<(far?1:3);i++){ // moustache
    const y=.7175-i*.0022;
    L([V(s*.002,y+.001,.1065),V(s*(.014+i*.002),y-.002,.1025),V(s*(.029+i*.002),y-.0105-i*.002,.0855)],.0062,.0055,u=>Math.pow(S(PI*(.2+.76*u)),.6),V(0,.72,.03))
  }
  return k.on('head')
}
function* faceKit(k,w,far){
  const g=yield*carving((x,y,z)=>head(w,x,y,z),[-.115,.545,-.14],[.115,.9,.135],far?.0155:small?.0088:.0073);
  k.add(g,'#ffffff',0,null,41);
  k.on((x,y)=>{const n=ss(.56,.64,y);return[B.chest,1-n,B.head,n]});
  for(const s of[-1,1]){
    k.add(new T.SphereGeometry(EYE[3],far?8:18,far?6:12).rotateX(PI/2),'#ffffff',0,k.m(s*EYE[0],EYE[1],EYE[2]),43);
    const o=w.bust?.0042:.0062,p=[[.0135,.7985],[.027,.8035],[.041,.8025],[.054,.794]].map(([x,y])=>{let z=.13;for(let i=0;i<9;i++)z-=head(w,x,y,z);return V(s*x,y,z+.0012)});
    lock(k,p,o,.0034,HC,far?3:9,far?4:6,u=>Math.pow(S(PI*(.17+.8*u)),.55)*(1.1-.35*u))
  }
  return k.on('head')
}
function* handKit(k,far){
  const g=yield*carving(hand,[-.046,-.034,-.052],[.034,.166,.078],far?.0125:small?.0078:.0067),o=k.o;
  for(const s of[1,-1]){
    const q=g.clone(),p=q.attributes.position,n=q.attributes.normal;
    // the shape has u pointing down the arm: turn it over, and mirror it for the other hand
    for(let i=0;i<p.count;i++){p.setX(i,p.getX(i)*s);p.setY(i,-p.getY(i));n.setX(i,n.getX(i)*s);n.setY(i,-n.getY(i))}
    if(s>0){const I=q.index.array;for(let i=0;i<I.length;i+=3){const t=I[i];I[i]=I[i+1];I[i+1]=t}}
    k.o=k.m(...out(s,.5),0,0,ARM*s);
    k.add(q,'#ffffff',0,null,44);
    const e=s>0?'L':'R',m=(x,y,z)=>{const u=(Math.abs(x)-SH[0])*sA+(SH[1]-y)*cA-.5,r=ss(.066,.094,u)*(z-SH[2]>.043?0:1);return[B['hand'+e],1-r,B['grip'+e],r]};
    k.o=o;
    k.on(m);
    k.o=k.m(...out(s,.455),0,0,ARM*s);
    k.to(.0385,.0042,0,.021,.002,'#aebbc0',0,PI/2,0,TAU,far?8:24);
    if(!far&&s>0){ // a dive watch
      k.cy(.021,.023,.012,.036,-.004,.004,DARK,0,18,0,0,PI/2);
      k.cy(.0165,.0165,.0135,.0365,-.004,.004,'#7fe9dc',.9,18,0,0,PI/2)
    }
    k.o=o;
    k.on('elbow'+e)
  }
  return k
}
// how far out the body is, looking from the front (or the back) at x,y
const onBody=(w,x,y,s=1)=>{let z=.3*s;for(let i=0;i<16;i++)z-=s*body(w,x,y,z);return z};
function beltKit(k,w){
  const f=onBody(w,0,.035)+.002;
  k.rb(.05,.036,.014,.006,0,.036,f,'#aebbc0');
  k.rb(.026,.015,.018,.004,0,.036,f+.001,DARK);
  k.on('hips');
  for(const[x,W,h]of[[.088,.06,.07],[-.092,.052,.056]]){
    const z=onBody(w,x,.02);
    k.at(x,.012,z,x*6,()=>{
      k.rb(W,h,.036,.01,0,0,.006,DARK,0,0,44);
      k.rb(W+.004,h*.42,.042,.01,0,h*.32,.006,w.trim,0,0,17);
      k.sp(.005,0,h*.16,.029,'#cfd8da',0,1,1,.6,8)
    })
  }
  return k.on('hips')
}
const zip=(k,w)=>{const y=.468,z=onBody(w,0,y)+.004;k.cap(.0038,.014,0,y,z,'#d3dadb');k.on('chest')};

/* ---- what they only wear in the water. The glass is k.G ---- */
function gearKit(k,w,far){
  const n=far?14:40,y0=.596;
  k.la([[.098,.5],[.127,.512],[.139,.536],[.139,.552],[.13,.562],[.13,.574],[.142,.582],[.145,.594],[.138,.604],[.126,.6],[.12,.57],[.098,.5]].map(([r,y])=>[r,y+.012]),0,0,-.006,PALE,0,n,0);
  k.to(.1415,.0045,0,.563,-.006,w.suit,0,PI/2,0,TAU,n);
  if(!far)for(let i=0;i<10;i++){const a=(i+.5)/10*TAU;k.sp(.0065,S(a)*.141,.545,C(a)*.141-.006,'#aebbc0',0,1,1,1,6)}
  for(const s of[-1,1])k.rb(.03,.034,.03,.006,s*.146,.588,-.006,DARK);
  k.gl(new T.SphereGeometry(.186,far?18:32,far?12:22,0,TAU,0,2.55),k.m(0,.752,-.006));
  // the lamp on top, on its own band
  k.to(.1885,.0055,0,.752,-.03,PALE,0,-.13,0,TAU,far?20:40);
  k.rb(.058,.03,.07,.012,0,.953,-.004,DARK);
  for(const s of far?[0]:[-1,1]){k.cy(.0125,.0145,.018,s*.0145,.953,.036,'#aebbc0',0,12,PI/2);k.sp(.011,s*.0145,.953,.044,'#fff3c4',1.6,1,1,.5,10)}
  k.on('chest');
  // straps over the chest, lying on the suit
  const strap=(p,W,c)=>{
    const g=[];
    for(const[x,y,s]of p)g.push(V(x,y,onBody(w,x,y,s)+s*.0045));
    lock(k,g,W,.0042,V(0,.3,0),far?8:22,6,()=>1);
    for(let i=k.done*3+1,m=k.A.m;i<m.length;i+=3)m[i]=44;
    for(let i=k.done;i<k.A.p.length/3;i++)k.A.c.splice(i*3,3,.021,.036,.045)
  };
  const wide=.093*w.chest;
  for(const s of[-1,1]){
    strap([[s*wide,.505,-1],[s*wide,.515,1],[s*wide,.45,1],[s*.09*w.chest,.36,1],[s*.105*w.waist,.24,1],[s*.112*w.waist,.17,1]],.0165);
    const z=onBody(w,s*.094*w.chest,.3);
    k.bx(.044,.03,.012,s*.094*w.chest,.29,z+.003,'#aebbc0')
  }
  strap([[-.1*w.waist,.255,1],[0,.255,1],[.1*w.waist,.255,1]],.011);
  // the box on the chest, with a gauge that glows
  const cz=onBody(w,0,.255);
  k.rb(.082,.062,.03,.01,0,.256,cz+.012,DARK);
  k.cy(.0185,.0185,.008,-.016,.258,cz+.03,'#aebbc0',0,20,PI/2);
  k.cy(.0155,.0155,.009,-.016,.258,cz+.031,'#58e6d2',.9,20,PI/2);
  if(!far)for(let i=0;i<3;i++)k.sp(.0042,.02,.272-i*.0135,cz+.028,['#7dff9a','#ffd25a','#ff6a4a'][i],1,1,1,.6,8);
  k.on(bend);
  // on the back: a shaped shell with two bottles
  const b=onBody(w,0,.33,-1);
  k.rb(.2,.35,.075,.045,0,.3,b-.028,PALE,0,0,21);
  k.rb(.11,.2,.04,.03,0,.31,b-.066,w.suit,0,0,21);
  k.bx(.05,.012,.012,0,.375,b-.088,'#58e6d2',.9);
  for(const s of[-1,1]){
    const x=s*.077,z=b-.088;
    k.cap(.052,.27,x,.27,z,w.trim,0,0,0,0);
    for(const y of[.18,.36]){k.cy(.0545,.0545,.02,x,y,z,DARK,0,far?10:24)}
    k.cy(.019,.024,.03,x,.468,z,'#aebbc0',0,14);
    k.cy(.027,.027,.016,x,.492,z,DARK,0,10);
    k.pipe([[x,.485,z+.008],[s*.1,.535,z+.03],[s*.125,.56,-.075],[s*.128,.558,-.045]],.0095,DARK);
    if(!far)for(let i=0;i<4;i++){const u=i/3;k.to(.0105,.0028,mix(x,s*.12,u),.5+.05*u,mix(z+.012,-.09,u),'#aebbc0',0,.9,s*.6,TAU,8)}
  }
  k.pipe([[.077,.49,b-.09],[.185,.47,b-.05],[.2,.36,.04],[.12,.28,cz+.02],[.04,.25,cz+.018]],.0085,DARK);
  k.on('chest');
  for(const s of[1,-1]){finKit(k,w,s,far)}
  return k
}
// a fin over the boot: a rubber pocket, a blade that bends, and a rib along each edge
function finKit(k,w,s,far){
  const e=s>0?'L':'R',x0=s*.093,m=far?6:10,n=far?6:12;
  const at=(u,q)=>{const h=mix(.055,.112,ss(0,.75,u))*(1-.1*u*u);return[x0+q*h+s*u*.02,-.915-u*.012-.012*(1-q*q)*S(u*PI)+.0035*C(q*PI*5)*ss(.1,.4,u),.11+u*.44-.05*q*q*ss(.6,1,u)*1.2]};
  for(const f of[1,-1]){
    const P=[],I=[],c=[];
    for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){
      const p=at(i/n,j/m*2-1);
      P.push(p[0],p[1]+f*.0028,p[2]);
      if(i<n&&j<m){const v=i*(m+1)+j,q=[v,v+m+1,v+1,v+1,v+m+1,v+m+2];I.push(...f>0?q:q.reverse())}
    }
    const g=new T.BufferGeometry;
    g.setAttribute('position',new T.Float32BufferAttribute(P,3));
    g.setIndex(I);
    g.computeVertexNormals();
    k.add(g,'#ffffff',0,null,45)
  }
  for(const q of[-1,1])k.pipe([0,.25,.5,.75,.97].map(u=>{const p=at(u,q*.98);return[p[0],p[1]+.002,p[2]]}),.0085,DARK);
  k.on((x,y,z)=>{const f=ss(.17,.36,z);return[B['foot'+e],1-f,B['fin'+e],f]});
  // the pocket
  k.add(new T.SphereGeometry(1,far?10:18,far?8:12),DARK,0,k.m(s*.0935,-.893,.075,.06,0,0,.058,.05,.115),44);
  k.to(.052,.0075,s*.09,-.868,-.012,DARK,0,1.05,0,TAU,far?10:26);
  k.bx(.016,.022,.012,s*.145,-.875,.0,'#aebbc0');
  return k.on('foot'+e)
}

/* ---- put together a step at a time ---- */
const made={};
function parts(w,far){
  const id=w.id+(far?1:0),M=made[id]=made[id]||{k:new Folk,g:new Folk},st=far?.027:small?.021:.0185,k=M.k;
  M.k.far=M.g.far=far;
  const half=(a,b,wide)=>function*(){const X=Math.ceil(wide/st)*st,g=yield*carving((x,y,z)=>body(w,x,y,z),[-X,a,-.17],[X,b,.24],st);k.add(g,'#ffffff',0,null,40);k.on(bend)};
  // the two halves meet on the same grid line, a cell over each other
  const cut=-.16,Y0=cut-Math.ceil((.96+cut)/st)*st;
  return[half(Y0,cut+st*2,.22),half(cut,.64,.49),()=>faceKit(k,w,far),()=>hairKit(k,w,far),()=>handKit(k,far),()=>{if(!far){beltKit(k,w);zip(k,w)}},()=>gearKit(M.g,w,far)]
}
function finish(w,far){
  const id=w.id+(far?1:0),M=made[id],o={body:M.k.geo(),gear:M.g.geo(),glass:M.g.glass()};
  delete made[id];
  return o
}
// where the joints are, from the hips
const AT={shoulder:SH,elbow:-.26,hip:[.088,-.04,0],knee:-.42,ankle:-.42};
return{WHO,MORE,HIP,AT,ARM,SH,HEAD,EYE,LINE,BONES,parts,finish}
})();
