/* The people who come to live with you: their shapes. One global: PEOPLE.
   PEOPLE.WHO lists them. PEOPLE.parts(w,far) lists the steps that build one of them: call one a frame. A step that gives back an iterator takes a few frames. PEOPLE.finish(w,far) joins them.
   Each person is one smooth body that bends at the joints in BONES, so there are no gaps. It is modelled standing with the arms out a little (ARM).
   What is painted on (seams, stripes, pads, eyes, lips) is drawn by the effect in js/game/folk.js, sharp from any distance, and how they move is there too.
   What they do all day lives in js/game/colony.js. About 1.8 tall, facing +z. 0 is between the hips, HIP above the floor. */
const PEOPLE=(()=>{
const T=THREE,PI=Math.PI,TAU=PI*2,S=Math.sin,C=Math.cos,mix=(a,b,t)=>a+(b-a)*t,cl=(v,a,b)=>v<a?a:v>b?b:v;
const ss=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const {Kit}=MODELS,small=matchMedia('(pointer:coarse)').matches,V=(x,y,z)=>new T.Vector3(x,y,z);
const HIP=.93,ARM=.55,SH=[.172,.462,-.008],HEAD=[0,.765,-.01],EYE=[.0368,.775,.0592,.0246],DARK='#26343a',PALE='#e9efe9';
// cut: 0 a bib, 1 stripes, 2 coloured shoulders, 3 a padded vest. has: something of their own (extraKit)
// size: how tall. hip, waist, chest, belly, limb: how broad each part is. bust, jaw: a little shape
// real: true human proportions, from js/real.js. cut 4: shirt, tie and slacks. age: how lined the face is, neck: how thick, thin: how bare the crown
const JERRY={id:'jerry',real:1,cut:4,n:'Jerry',style:'office',suit:'#b7c6da',trim:'#7c2630',skin:'#d9a184',hair:'#5d5148',iris:'#6b5a42',lip:'#a85f55',
  size:1,hip:1.03,waist:1.06,chest:1.02,belly:.9,limb:1.02,bust:0,jaw:.99,nose:1.05,neck:1.04,age:.8,thin:.8,shadow:.35,smile:.5};
// someone from the same office. fem: a finer skull and brow. eye, mouth: a face laid out by itself. cut 5: sweater and slacks
const NORA={id:'nora',real:1,fem:1,cut:5,n:'Nora',style:'lob',suit:'#2c6b70',trim:'#c9a24a',skin:'#e2ab88',hair:'#4b2b1c',iris:'#5b4c33',lip:'#b0585a',
  size:.95,hip:.99,waist:.84,chest:.88,belly:0,limb:.86,bust:.8,jaw:.93,nose:.8,neck:.86,age:.05,smile:.8,eye:[.0312,.7735,.0575,.016],mouth:[-.057,.0232,-.0338,1.1]};
const WHO=[
  {id:'wren',home:['tee','#e9b44c'],cut:0,has:'studs',n:'Wren',style:'twists',suit:'#e2603a',trim:'#f2e9d8',skin:'#8a5638',hair:'#2a1d1a',iris:'#5a3418',lip:'#7d3a35',size:.975,hip:1.02,waist:.86,chest:.93,belly:0,limb:.94,bust:1,jaw:.93,smile:.9},
  {id:'juno',home:['hood','#4f7f6b','#e8d9b0'],cut:2,n:'Juno',style:'tail',suit:'#2a8f96',trim:'#ffc65a',skin:'#efbf9d',hair:'#b5502a',iris:'#3f8a63',lip:'#c4605a',size:.95,hip:1,waist:.84,chest:.9,belly:0,limb:.9,bust:.85,jaw:.9,smile:1,freckles:1},
  {id:'otto',home:['tee','#6d7f8c'],cut:3,n:'Otto',style:'swept',suit:'#d9a427',trim:'#2b4a58',skin:'#c48a62',hair:'#7f868a',iris:'#3f6f94',lip:'#a5604e',size:1.02,hip:1,waist:1.12,chest:1.07,belly:1,limb:1.08,bust:0,jaw:1.1,smile:.6,beard:1}
];
// people who can move in later. Saves name colonists by their place in the list, so only ever add to the end
const MORE=[
  {id:'mara',home:['hood','#b8566b','#f0dcc0'],cut:1,has:'hoops',n:'Mara',style:'afro',suit:'#7d56b8',trim:'#f3cfa2',skin:'#5f3a28',hair:'#1a1311',iris:'#3a2214',lip:'#6b2f33',size:.99,hip:1.06,waist:.94,chest:.97,belly:0,limb:1,bust:1.05,jaw:.95,nose:1.12,smile:1},
  {id:'theo',home:['hood','#7c8a96'],cut:2,has:'goggles',n:'Theo',style:'crop',suit:'#3f72bd',trim:'#f3f0e6',skin:'#e9b592',hair:'#c79a55',iris:'#4a7fa8',lip:'#b96a5e',size:1.03,hip:.96,waist:.96,chest:1.04,belly:0,limb:1.02,bust:0,jaw:1.06,smile:.8,beard:.4},
  {id:'ines',home:['tee','#6fa3a0'],cut:1,has:'round',n:'Ines',style:'bob',suit:'#c8435f',trim:'#ffe0b0',skin:'#c99570',hair:'#3a231a',iris:'#5d6b2c',lip:'#a8434a',size:.96,hip:1.04,waist:.88,chest:.93,belly:0,limb:.95,bust:.95,jaw:.94,smile:.9},
  {id:'kofi',home:['hood','#a8492f'],cut:3,has:'headset',n:'Kofi',style:'crop',suit:'#3f9a5c',trim:'#f4e7c4',skin:'#4e3022',hair:'#14100f',iris:'#2e1b10',lip:'#5b3230',size:1.05,hip:.98,waist:1,chest:1.1,belly:0,limb:1.08,bust:0,jaw:1.08,nose:1.18,smile:1,beard:.7},
  {id:'yuki',home:['tee','#8c8fc4'],cut:0,has:'kerchief',n:'Yuki',style:'bangs',suit:'#e6e0d2',trim:'#d9534a',skin:'#f0cba8',hair:'#1d1c24',iris:'#33221a',lip:'#c4666a',size:.93,hip:.95,waist:.84,chest:.88,belly:0,limb:.88,bust:.7,jaw:.88,nose:.92,smile:.8},
  {id:'samir',home:['tee','#4d7a5a'],cut:1,has:'square',n:'Samir',style:'curls',suit:'#31456e',trim:'#f0a63c',skin:'#a8714b',hair:'#241914',iris:'#4a2f1a',lip:'#8f4f45',size:1,hip:.98,waist:1.02,chest:1.02,belly:0,limb:1,bust:0,jaw:1.04,nose:1.1,smile:.9,beard:.7},
  {id:'freya',home:['tee','#c98a94'],cut:3,has:'round',n:'Freya',style:'bun',suit:'#8fae3f',trim:'#37474f',skin:'#f0c8ad',hair:'#b9b4aa',iris:'#5f8f9a',lip:'#b5645e',size:.97,hip:1.08,waist:1.02,chest:.98,belly:0,limb:1,bust:1,jaw:.98,smile:1},
  {id:'bo',home:['tee','#4a6a94'],cut:0,has:'beanie',n:'Bo',style:'bald',suit:'#c06c2e',trim:'#2d3a42',skin:'#dba57f',hair:'#8a4526',iris:'#6b8a4a',lip:'#a85f50',size:1.06,hip:1.06,waist:1.2,chest:1.15,belly:1,limb:1.16,bust:0,jaw:1.14,nose:1.15,smile:.9,beard:1},
  {id:'mason',home:['hood','#5b7a4a'],cut:2,n:'Mason',style:'crop',suit:'#4b8fb0',trim:'#e8d3a2',skin:'#ebc0a2',hair:'#4a3222',iris:'#5c88a8',lip:'#b8756a',size:1.02,hip:.95,waist:.92,chest:1,belly:0,limb:.98,bust:0,jaw:1,smile:.9},
  {id:'diego',home:['tee','#d8d2c4'],cut:3,n:'Diego',style:'crop',suit:'#a23c3c',trim:'#e9e2d0',skin:'#c99068',hair:'#1f1613',iris:'#4b2e1b',lip:'#a4685a',size:1,hip:.96,waist:.94,chest:1.03,belly:0,limb:1,bust:0,jaw:1.02,smile:1},
  {id:'hailey',home:['hood','#c7a8cf','#fff3e6'],cut:1,n:'Hailey',style:'bun',suit:'#d77a94',trim:'#fdf0dc',skin:'#f2c8ac',hair:'#d8b274',iris:'#5f93b5',lip:'#c97068',size:.96,hip:1,waist:.85,chest:.91,belly:0,limb:.91,bust:.9,jaw:.9,smile:1},
  {id:'paige',home:['tee','#5f86a8'],cut:2,n:'Paige',style:'bob',suit:'#5a6fae',trim:'#f2c9b0',skin:'#efc4a6',hair:'#2c1f1b',iris:'#7a9a6a',lip:'#c06a66',size:.97,hip:1,waist:.86,chest:.92,belly:0,limb:.92,bust:.9,jaw:.91,smile:.9}
];
// and the neighbors (js/neighbors.js): the build of whoever they are like, in their own colors
for(const id in NEIGHBORS){
  const q=NEIGHBORS[id],w={...[...WHO,...MORE].find(o=>o.id==q.like),id,has:undefined};
  for(const k of['n','face','suit','trim','home','size'])w[k]=q[k];
  MORE.push(w)
}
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
  if(w.real)return real.body(w,x,y,z);
  const e=Math.abs(x),l=w.limb;
  let d=1;
  if(y>-.24)d=torso(w,e,y,z);
  // a padded vest, open under the arms
  if(w.cut==3&&y>.03)d-=.0125*ss(.055,.075,y)*ss(.53,.5,y)*(.78+.22*Math.abs(S((y-.06)*PI/.056)))*ss(.172,.15,e);
  if(y>.44)d=smin(d,cone(e,y,z,0,.5,-.016,0,.572,-.008,.062,.0585),.02);                   // collar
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
    const L=l*(w.bust?.93:1);
    let q=egg(v,u,Z,-.002,.026,0,.05*L,.07,.053*L);
    q=smin(q,cone(v,u,Z,0,.02,0,0,.25,-.002,.0435*L,.037*L),.03);
    q=smin(q,egg(v,u,Z,0,.13,.01,.043*l,.075,.046*l),.03);
    q=smin(q,cone(v,u,Z,0,.26,0,0,.46,.002,.04*l,.03),.02);
    q=smin(q,egg(v,u,Z,0,.325,.004,.041*l,.075,.043*l),.03);
    q=smin(q,smax(cone(v,u,Z,0,.42,.002,0,.5,.002,.04,.0365),Math.max(.434-u,u-.488),.008),.006);  // cuff
    d=smin(d,q,.045)
  }
  return d
}
// the opening between the eyelids, in eyeball sizes: how high the edge is at a, from the inner corner (-1) to the outer (1)
const LID=[a=>.52-.6*a*a+.11*a,a=>-.44+.5*a*a+.05*a];
// how far the lids come in: [upper, lower]. A smile lifts the lower one
const lids=w=>w.real?[w.fem?.09:.27,w.fem?.07:.1]:[w.bust?.03:.13,.05];
const eyeOf=w=>w.eye||(w.real?REAL.EYE:EYE),mouthOf=w=>w.mouth||(w.real?REAL.MOUTH:[-.0535,.0235,-.0325,1]);
// the face is modelled at rest, with only a part of the smile. The rest comes and goes (feel in folk.js)
const REST=.4;
const real=REAL.shapes({smin,smax,cone,egg,ss,LID,lids,SH,sA,cA,REST});
function head(w,x,Y,z){
  if(w.real)return real.head(w,x,Y,z);
  const e=Math.abs(x),y=Y-.76,j=w.jaw,o=w.nose||1,[EX,EY,EZ,ER]=EYE,[lu,ld]=lids(w);
  let d=egg(e,y,z,0,.036,-.022,.0825,.097,.1);
  d=smin(d,egg(e,y,z,0,-.022,.012,.066,.082,.068),.045);
  d=smin(d,cone(e,y,z,.049*j,-.044,-.012,.013*j,-.0855,.044,.0215,.0215),.04);
  d=smin(d,egg(e,y,z,0,-.0885,.0565,.018*j,.016,.0165),.022);                                // chin
  d=smin(d,egg(e,y,z,.0425,-.0195,.0485,.0285,.0245,.025),.03);                             // cheeks
  d=smin(d,cone(e,y,z,0,.042,.0755,.052,.0415,.052,.0105,.0095),.026);                   // brow
  if(z>.02){
    const X=(e-EX)/ER,Q=(Y-EY)/ER;
    d=smin(d,Math.sqrt((e-EX)*(e-EX)+(Y-EY)*(Y-EY)+(z-EZ)*(z-EZ))-ER*1.105,.02);            // lids over the eyeball
    d+=.0004*Math.exp(-Math.pow((Q-LID[0](X*.9)-.36)/.15,2))*ss(-.5,.1,X)*ss(1.2,.7,X);        // the crease above
    const q=Math.max(Math.max(Q-LID[0](X)+lu*(1-X*X),LID[1](X)+ld*(1-X*X)-Q)*.78,.25-(z-EZ)/ER)*ER;
    d=smax(d,-q,.0032)
  }
  d=smin(d,cone(e,y,z,0,.026,.0705,0,-.017,.0925,.0072,.0092),.018);                         // nose
  d=smin(d,egg(e,y,z,0,-.0222,.0962,.0122*o,.0108,.0118),.009);
  d=smin(d,egg(e,y,z,.0116*o,-.0252,.0868,.0074*o,.0068,.0092),.007);
  d=smin(d,egg(e,y,z,0,-.052,.0655,.034,.021,.0215),.022);
  if(z>.045&&y<-.02){
    const sm=w.smile*REST;
    // lips: two soft rolls with the line of the mouth between them, a dip under the nose, and corners that press in
    const W=mix(.0235,.0282,sm),c=cl(1-e*e/(W*W),0,1),f=Math.sqrt(c),my=-.0535+sm*8.5*e*e,t=y-my,k=(w.bust?1:.72);
    const u=t-.0031*f-.0003,l=t+.0041*f+.0003,g=(v,a)=>Math.exp(-v*v/(a*a));
    d-=(.0021*g(u,.0033)*(1-.35*g(e,.0035))+.0031*g(l,.0043))*k*ss(0,.8,c);
    d+=.0017*g(t-.0002,.0017)*ss(W+.003,W-.006,e);
    d+=.0014*Math.exp(-(Math.pow((e-W-.001)/.0045,2)+Math.pow((y-my)/.005,2)));
    d+=.0011*Math.exp(-(Math.pow(e/.0032,2)+Math.pow((y+.0405)/.006,2)));
    d+=.0012*Math.exp(-Math.pow((y+.07)/.005,2))*ss(.02,.004,e);
    const n=e-.0205-.42*(-.022-y);d+=.0006*sm*g(n,.0055)*ss(-.052,-.036,y)*ss(-.018,-.03,y)
  }
  if(w.style!='scarf'){
    const E=e+.35*(z+.012);
    let q=egg(E,y,z,.0855,-.002,-.014,.0085,.0305,.0185);                                      // ears
    q=smax(q,-egg(E,y,z,.0935,.003,-.011,.0085,.0215,.0115),.004);
    q=smin(q,egg(E,y,z,.0865,-.002,-.0035,.004,.0075,.0045),.004);
    d=smin(d,q,.008)
  }
  return smin(d,cone(e,y,z,0,-.215,-.02,0,-.045,-.024,(w.bust?.0435:.0475)*j,(w.bust?.0415:.0455)*j),.03)
}
// a gloved hand, relaxed. u down the arm from the wrist, v away from the body, thumb towards +z
const FING=[[.0262,.036,.0085,.3],[.0088,.042,.0089,.42],[-.0088,.0395,.0086,.55],[-.0256,.031,.0077,.7]]; // where across the hand, how long, how thick, how curled
function hand(v,u,z){
  let d=egg(v,u,z,0,.043,0,.0165,.046,.036);
  d=smin(d,cone(v,u,z,.001,.066,-.021,.001,.069,.021,.0125,.0135),.012);                      // knuckles
  d=smin(d,cone(v,u,z,0,-.03,.001,0,.015,0,.029,.023),.02);
  d=smin(d,egg(v,u,z,-.0085,.034,.019,.0115,.026,.0135),.012);                                // the ball of the thumb
  let g=1;
  for(const[a,l,r,c]of FING){
    let V0=.002,U0=.07,A=a*.92,b=.12;
    for(let i=0;i<3;i++){
      const L=l*[.8,.52,.42][i],V1=V0-S(b)*L,U1=U0+C(b)*L,A1=a*(1.0+.02*i);
      g=smin(g,cone(v,u,z,V0,U0,A,V1,U1,A1,r*(1.08-.08*i),r*(1-.09*i)),.002);
      V0=V1;U0=U1;A=A1;b+=c*.75
    }
  }
  d=smin(d,g,.0055);
  d=smin(d,cone(v,u,z,-.004,.012,.026,-.0125,.047,.0475,.0125,.0105),.012);
  d=smin(d,cone(v,u,z,-.0125,.047,.0475,-.0185,.074,.0535,.0105,.0092),.004);
  return smin(d,cone(v,u,z,-.0185,.074,.0535,-.0265,.093,.0525,.0094,.0078),.003)
}

/* ---- a solid shape as one mesh whose corners are shared. Only looks close to the surface, so it is quick ----
   carving(...) stops to rest every few thousandths of a second, for people who are made while you play. */
function carve(f,a,b,st){
  const g=carving(f,a,b,st);
  let q;
  while(!(q=g.next()).done);
  return q.value
}
// st can also be three lists of grid lines, close together where the shape is fine
const lines=(a,b,f)=>{const L=[a];while(a<b)L.push(a+=f(a));return L};
function* carving(f,a,b,st){
  let since=performance.now();
  const tired=()=>performance.now()-since>3;
  const G=st.length?st:[0,1,2].map(i=>Array.from({length:Math.ceil((b[i]-a[i])/st)+1},(_,n)=>a[i]+n*st)),[X0,Y0,Z0]=G,Q=5;
  if(st.length)st=Math.min(...G.map(L=>L.reduce((m,v,i)=>i?Math.min(m,v-L[i-1]):m,1)));
  const[nx,ny,nz]=G.map(L=>L.length),D=new Float32Array(nx*ny*nz),id=(i,j,k)=>i+nx*(j+ny*k);
  for(let k=0;k<nz;k+=Q)for(let j=0;j<ny;j+=Q)for(let i=0;i<nx;i+=Q){
    if(!i&&tired()){yield;since=performance.now()}
    const p1=X0[Math.min(nx-1,i+Q)],q1=Y0[Math.min(ny-1,j+Q)],r1=Z0[Math.min(nz-1,k+Q)],c=f((X0[i]+p1)/2,(Y0[j]+q1)/2,(Z0[k]+r1)/2),skip=Math.abs(c)>Math.hypot(p1-X0[i],q1-Y0[j],r1-Z0[k])*.7;
    for(let r=k;r<k+Q&&r<nz;r++)for(let q=j;q<j+Q&&q<ny;q++)for(let p=i;p<i+Q&&p<nx;p++)D[id(p,q,r)]=skip?c:f(X0[p],Y0[q],Z0[r])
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
    let x=mix(X0[i],X0[i+1],X/n),y=mix(Y0[j],Y0[j+1],Y/n),z=mix(Z0[k],Z0[k+1],Z/n);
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
function lock(k,p,w,h,c,n,m,shape,rib=0,kd=42,col='#ffffff'){
  if(p.length<4)n=Math.min(n,5);
  const cv=new T.CatmullRomCurve3(p,false,'centripetal'),P=[],M=[],U=[],I=[],K=[],a=V(0,0,0),t=V(0,0,0),o=V(0,0,0),b=V(0,0,0);
  shape=shape||(u=>Math.pow(S(PI*cl(.12+.88*u,0,1)),.6)*(1-.25*u));
  for(let i=0;i<=n;i++){
    const u=i/n,r=Math.max(.04,shape(u));
    cv.getPoint(u,a);cv.getTangent(u,t);
    o.copy(a).sub(c);o.addScaledVector(t,-o.dot(t)).normalize();
    b.crossVectors(t,o);
    for(let j=0;j<=m;j++){
      const q=j/m*TAU,g=1+rib*S(q*5+u*2)*S(PI*u),x=C(q)*g,y=S(q)*g;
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
  k.add(g,col,0,null,kd);
  if(kd==42&&k.o.determinant()==1)for(let i=0;i<K.length;i++)k.A.c[n0+i]=K[i]
}
/* ---- hair. Directions from the middle of the head: f round it (0 the face), l up or down, both in degrees ---- */
const LINE=[[0,44],[25,42],[45,33],[60,16],[72,2],[80,8],[92,16],[108,12],[125,-14],[180,-34]]; // the hairline. folk.js paints the same one
const line=f=>{f=Math.abs(f);for(let i=1;i<LINE.length;i++)if(f<=LINE[i][0]){const[a,b]=LINE[i-1],[c,d]=LINE[i];return mix(b,d,(f-a)/(c-a))}return -34};
const lineOf=(w,f)=>line(f)+(w.thin?REAL.thin(f,w.thin):0);
const HC=V(...HEAD),dir=(f,l)=>{f*=PI/180;l*=PI/180;return V(S(f)*C(l),S(l),C(f)*C(l))};
function onHead(w,d,up){
  let r=.2;
  for(let i=0;i<14;i++){const q=head(w,d.x*r,HC.y+d.y*r,HC.z+d.z*r);r-=q;if(q<.0004)break}
  return d.clone().multiplyScalar(r+up).add(HC)
}
const rnd=(a,b=1)=>MODELS.hash(a*1.37+.31,b*2.11+.7);
// a lock that follows the skull from one direction to another
const over=(w,a,b,up,n=5)=>Array.from({length:n+1},(_,i)=>{const u=i/n;return onHead(w,a.clone().lerp(b,u).normalize(),typeof up=='function'?up(u):up)});
// where the strands run to (or from), for the paint: folk.js draws every strand from it. Directions as in dir()
const POLE={twists:[180,48],tail:[180,30],bun:[180,58],swept:[180,-36],bob:[24,82],lob:[24,80],bangs:[180,84],crop:[180,58],afro:[180,60],curls:[180,60],scarf:[180,60],bald:[180,60],office:[180,-30]};
/* Hair is one solid shape on the skull, thin at the hairline, with grooves where it falls into locks. The strands are painted.
   Loose ends (a fringe, a ponytail) are a few big locks on top. */
function* hairKit(k,w,far){
  const st=w.style,L=(p,W,h,sh,c,rib=.12)=>lock(k,p,W,h,c||HC,far?5:12,far?5:15,sh,far?0:rib);
  const G=dir(...POLE[st]),X=V(1,0,0),Y=V(0,0,0).crossVectors(G,X).normalize();
  X.crossVectors(Y,G);
  const solid=function*(f,a,b,step,kd=46){
    const g=yield*carving(f,a,b,far?.018:small?step*1.3:step),P=g.attributes.position,N=g.attributes.normal,c0=k.A.c.length;
    k.add(g,'#ffffff',0,null,kd);
    // which way the strands run, along the surface
    for(let i=0;i<P.count;i++){
      const n=V(N.getX(i),N.getY(i),N.getZ(i)),t=kd==47?V(0,-1,0):G.clone();
      t.addScaledVector(n,-t.dot(n)).normalize();
      k.A.c[c0+i*3]=t.x*.5+.5;
      k.A.c[c0+i*3+1]=t.y*.5+.5;
      k.A.c[c0+i*3+2]=t.z*.5+.5
    }
    k.on('head')
  };
  // hair of a thickness t(el,az,front) on the skull, el and az in degrees. grooves: g(turn round the pole, distance from it)
  const cap=(t,g,edge=.0016)=>(x,y,z)=>{
    const dy=y-HC.y,dz=z-HC.z,l=Math.hypot(x,dy,dz)||1e-4,el=Math.asin(cl(dy/l,-1,1))*57.3,a=Math.atan2(x,dz)*57.3,h0=lineOf(w,a),h=h0+(w.real&&!w.fem?2.2*S(a*.9+el*.31)+1.6*S(a*2.3+1):0),c=cl((x*G.x+dy*G.y+dz*G.z)/l,-1,1),s=Math.sqrt(1-c*c);
    let d=head(w,x,y,z)-t(el,a)*ss(-3,w.real?34:15,el-h0)-(w.real?.0004:.0012);
    if(g&&!far)d+=g(Math.atan2(x*Y.x+dy*Y.y+dz*Y.z,x*X.x+dy*X.y+dz*X.z),Math.acos(c),s)*ss(0,14,el-h);
    return smax(d,(h-el)*edge*Math.min(1,l*12),.005)
  };
  const BOX=[[-.17,.655,-.18],[.17,.97,.16]],fold=(a,n)=>1-Math.pow(Math.abs(S(a*n/2)),.7);
  // locks of uneven width: they wander a little on their way
  const locks=(a,th,s)=>s*(.0042*fold(a+.16*S(th*3+a*2),13)+.0024*fold(a+.1*S(th*5+a*3)+.4,31));
  const curl=(x,y,z,f)=>S(x*f+S(y*f*.7)*.9)*S(y*f+S(z*f*.6))*S(z*f+S(x*f*.8)*.9);
  // a knot of hair at c: ropes wound round it
  const knot=function*(c,q){
    yield*solid((x,y,z)=>{
      const a=x-c.x,b=y-c.y,e=z-c.z,u=a*G.x+b*G.y+e*G.z,A=Math.atan2(a*Y.x+b*Y.y+e*Y.z,a*X.x+b*X.y+e*X.z);
      return Math.hypot(a,b,e*1.05)-.039*q+(far?0:.0042*q*fold(A+u*38/q,7))+.004*q*Math.exp(-Math.pow((Math.hypot(a,b,e)-u)/.012,2))
    },[c.x-.055,c.y-.055,c.z-.055],[c.x+.055,c.y+.055,c.z+.055],.0052)
  };
  if(st=='afro'||st=='curls'){
    const q=st=='afro'?[0,.818,-.026,.137,.128,.137,.0055,118]:[0,.81,-.018,.101,.112,.118,.0115,74];
    const f=(x,y,z)=>{const Q=y-HC.y,Z=z-HC.z,l=Math.hypot(x,Q,Z)||1e-4,el=Math.asin(cl(Q/l,-1,1))*57.3,a=Math.atan2(x,Z)*57.3;return smax(egg(x,y,z,q[0],q[1],q[2],q[3],q[4],q[5])+(far?0:q[6]*curl(x,y,z,q[7])),(line(a)-el)*.0016*Math.min(1,l*12),.006)};
    yield*solid(f,...BOX,.0072)
  }else if(st=='office'){
    // short at the sides and back, combed back
    yield*solid(cap((e,a)=>mix(.003,.0062,ss(-30,10,e))*mix(1,.45,ss(25,62,e)),(a,th,s)=>.32*locks(a,th,s)),...BOX,.0055)
  }else if(st=='crop'){
    yield*solid(cap(el=>.004+.0095*ss(18,62,el),(a,th,s)=>.0022*s*fold(a+.2*S(th*4),19)),...BOX,.0066)
  }else if(st=='scarf'){
    const f=(x,y,z)=>{
      let d=egg(x,y,z,0,.794,-.02,.1,.119,.119);
      d=smin(d,cone(x,y,z,0,.68,-.012,0,.55,-.006,.076,.104),.05);
      if(!far)d+=.0034*S((y+Math.abs(x)*.5-z*.35)*105+S(x*22))*ss(.75,.66,y)+.002*S((y-z*.5)*75+x*18)*ss(.72,.8,y);
      return smax(smax(d,-egg(x,y,z,0,.755,.1,.066,.0845,.096),.01),.545-y,.006)
    };
    k.add(yield*carving(f,[-.15,.52,-.17],[.15,.94,.17],far?.018:.0075),w.trim,0,null,48);
    return k.on((x,y)=>{const n=ss(.555,.66,y);return[B.chest,1-n,B.head,n]})
  }else if(st=='lob'){
    // to just above the shoulders, falling from a side parting and round the face
    const part=(el,a)=>.0055*Math.exp(-Math.pow((a-24-(el-40)*.12)/4.5,2))*ss(35,50,el)*ss(105,75,el);
    const top=cap((el,a)=>.0085+.0065*ss(35,75,el)-part(el,a),(a,th,s)=>.3*locks(a,th,s),.0016),f=(x,y,z)=>{
      const e=Math.abs(x),A=Math.atan2(x,z+.03),low=ss(.72,.62,y);
      let d=egg(x,y,z,0,.795,-.024,.0895,.1,.1105);
      d=smin(d,cone(e,y,z,.026,.77,-.034,.034-.004*low,.655,-.03,.0665,.0635),.03);
      if(!far)d+=.0042*fold(A+.07*S(y*24+A*2),15)*ss(.86,.78,y)+.0017*fold(A+.3+.05*S(y*30),29)*ss(.86,.78,y);
      const X=Math.abs(x-.012*ss(.78,.84,y)),q=y>.785?Math.hypot(X/.061,(y-.785)/.052)*.061-.061:X-.061+.007*ss(.76,.66,y);
      d=smax(d,-Math.max(q,.006-z),.01);
      d=smax(d,.605+.005*S(A*9+1)*(far?0:1)-.05*z-y,.012);
      return smin(smax(top(x,y,z),.805-y,.02),d,.012)
    };
    yield*solid(f,[-.13,.58,-.17],[.13,.97,.13],.0058);
    for(const[f0,f1,l1,W,u0]of[[23,-34,34,.016,.012],[23,-62,6,.015,.011],[26,58,18,.014,.011]])
      L(over(w,dir(f0,64),dir(f1,l1),u=>u0*(.8+.6*S(u*PI)-.3*u)),W,.0065,u=>(1-u*u*.8)*ss(-.12,.22,u))
  }else if(st=='bob'||st=='bangs'){
    // down from the parting to the jaw, open in front of the face
    const b=st=='bob',lo=b?.668:.69,f=(x,y,z)=>{
      const e=Math.abs(x),dy=y-HC.y,dz=z-HC.z,l=Math.hypot(x,dy,dz)||1e-4,c=cl((x*G.x+dy*G.y+dz*G.z)/l,-1,1),s=Math.sqrt(1-c*c),A=Math.atan2(x*Y.x+dy*Y.y+dz*Y.z,x*X.x+dy*X.y+dz*X.z);
      let d=egg(x,y,z,0,.798,-.02,.1015,.1075,.1165);
      d=smin(d,cone(e,y,z,.03,.775,-.03,.034,.66,-.026,.0745,b?.068:.066),.03);
      if(!far)d+=s*(.0045*fold(A+.05*S(y*40+A*3),17)+.0025*fold(A+.3,43));
      const top=b?.812+.018*ss(.055,-.045,x)-.024*ss(.02,.075,Math.abs(x-.02)):.7965-.003*S(A*31)*(far?0:1);
      d=smax(d,-Math.max(Math.max(e-(b?.0635:.0655)-.05*Math.max(0,.72-y),y-top),.012-z)*1,.012);
      return smax(d,lo+.0035*S(A*17)*(far?0:1)+.1*Math.max(0,-z)*(b?.2:.1)-y,.007)
    };
    yield*solid(f,[-.13,.64,-.16],[.13,.93,.13],.0066)
  }else if(st=='twists'){
    // rows of twists, all gathered in a bun
    yield*solid(cap(()=>.0085,(a,th,s)=>{const v=a*24/TAU,q=v-Math.floor(v)-.5;return s*(.0062*Math.pow(Math.abs(q)*2,2.2)+.0021*S(th*46+q*5+Math.floor(v)*1.7))}),...BOX,.0056);
    const c=onHead(w,G,.03);
    yield*knot(c,1);
    k.to(.028,.0075,...c.clone().addScaledVector(G,-.03).toArray(),w.suit,0,-POLE.twists[1]*PI/180-.05,0,TAU,far?10:22)
  }else if(st=='tail'||st=='bun'){
    // swept back from a side parting
    const part=(el,a)=>.006*Math.exp(-Math.pow((a-26-(el-40)*.15)/5,2))*ss(35,50,el)*ss(100,70,el);
    yield*solid(cap((el,a)=>.0105+.007*ss(30,70,el)-part(el,Math.abs(a)<100?a:-90),locks),...BOX,.0062);
    // the fringe: big soft locks across the forehead and behind the ear
    for(const[f0,f1,l1,W,u0]of[[24,-14,43,.021,.019],[25,-33,31,.02,.017],[24,-52,14,.017,.015],[22,-66,-2,.012,.012],[30,48,24,.017,.015],[32,62,4,.013,.012]])
      L(over(w,dir(f0,62),dir(f1,l1),u=>u0*(.75+.7*S(u*PI)-.55*u)),W,.0085,u=>(1-u*u*.86)*ss(-.12,.22,u));
    if(st=='bun'){yield*knot(onHead(w,G,.028),1.12);return k.on('head')}
    k.on('head');
    const c=onHead(w,G,.006);
    // the ponytail: one heavy lock and a few round it
    for(const[X,Y,W,q]of far?[[0,0,.03,1]]:[[0,0,.027,1],[.55,.2,.017,.93],[-.6,.1,.017,.97],[.1,.75,.018,.86],[-.2,-.6,.016,1.05],[.35,-.55,.012,1.1]])
      L([[0,0,0],[.012,.014,-.036],[.026,-.03,-.066],[.028,-.095,-.07],[.016,-.165*q,-.05]].map(([s,y,z],i)=>V(c.x+X*s+(i==4?X*.008:0),c.y+y+Y*s*.5,c.z+z+Y*s)),W,W*.72,u=>Math.pow(S(PI*(.13+.85*u)),.75),V(c.x,c.y-.06,c.z-.02),.14);
    k.on('tail');
    k.to(.0145,.007,c.x,c.y+.004,c.z-.014,w.trim,0,.25,0,TAU,far?8:18);
    return k.on('tail')
  }else if(st=='swept'){
    // combed back in waves, from the forehead to the neck
    yield*solid(cap((el,a)=>.006+.0145*ss(16,60,el)+.004*S(el*.13)*ss(20,50,el)*(Math.abs(a)<90?1:.4),(a,th,s)=>locks(a+.12*S(th*4),th,s)*1.1),...BOX,.0062)
  }
  yield*beard(k,w,far,L,solid);
  return k.on('head')
}
// what each of them wears besides the suit
function* extraKit(k,w,far){
  const h=w.has,n=far?10:28,gold='#d9a94a';
  if(!h)return k;
  if(h=='studs'||h=='hoops')for(const s of[-1,1])h=='hoops'?k.to(.0165,.0019,s*.0915,.7355,-.012,gold,0,0,PI/2,TAU,far?8:22):k.sp(.0042,s*.0925,.7365,-.006,gold,0,1,1,1,8);
  if(h=='round'||h=='square'){
    const c=h=='round'?'#8c4a2f':'#20262b',a=.0282,q=h=='round'?1:4,z0=.1,rim=u=>{const x=C(u),y=S(u),m=h=='round'?1:Math.pow(Math.pow(Math.abs(x),q)+Math.pow(Math.abs(y),q),-1/q);return[x*m*a*(h=='round'?1:1.02),y*m*a*(h=='round'?.97:.74)]};
    for(const s of[-1,1]){
      k.pipe(Array.from({length:n+1},(_,i)=>{const[x,y]=rim(i/n*TAU);return[s*(EYE[0]+.001)+x,EYE[1]-.003+y,z0-Math.abs(s*EYE[0]+x)*.16]}),h=='round'?.0017:.0025,c);
      k.pipe([[s*(EYE[0]+a),EYE[1]+.004,z0-.011],[s*.083,EYE[1]+.006,.05],[s*.0925,EYE[1]+.004,-.004],[s*.0925,EYE[1]-.008,-.022]],.0019,c)
    }
    k.pipe([[-.0095,EYE[1]+.002,z0-.0015],[0,EYE[1]+.0055,z0+.001],[.0095,EYE[1]+.002,z0-.0015]],.0019,c)
  }
  if(h=='headset'){
    const up=.8;
    k.pipe(Array.from({length:far?8:21},(_,i)=>{const u=PI*i/(far?7:20);return[C(u)*.0985,up-.03+S(u)*.137,-.016]}),.006,'#2b343a');
    for(const s of[-1,1]){k.cy(.0275,.0255,.02,s*.0985,.762,-.014,'#2b343a',0,far?10:22,0,0,PI/2);k.to(.0215,.0065,s*.0905,.762,-.014,'#15191c',0,0,PI/2,TAU,far?8:20);k.cy(.013,.013,.004,s*.1095,.762,-.014,w.trim,0,far?8:18,0,0,PI/2)}
    k.pipe([[.1,.75,.0],[.098,.722,.045],[.066,.7,.088]],.0023,'#2b343a');
    k.cap(.0055,.008,.06,.698,.093,'#15191c',0,0,0,1.2)
  }
  if(h=='goggles'){
    // pushed up on the forehead
    k.pipe(Array.from({length:far?12:31},(_,i)=>{const u=TAU*i/(far?11:30),p=onHead(w,dir(u*57.3,20+14*C(u)),.0135);return[p.x,p.y,p.z]}),.0052,'#2b343a');
    for(const s of[-1,1]){
      const p=onHead(w,dir(s*20,34),.017);
      k.to(.025,.0062,p.x,p.y,p.z,w.suit,0,-.5,s*.34,TAU,far?10:26);
      k.sp(.0235,p.x,p.y-.001,p.z-.002,'#2fb6c4',0,1,.86,.36,far?8:18)
    }
  }
  if(h=='kerchief'){
    const f=(x,y,z)=>{
      const a=Math.atan2(x,z+.01),R=Math.hypot(x,z+.01),v=y-.545-.012*C(a);
      let d=Math.hypot(R-.073-.004*S(a*7+y*90),v*.72)-.0185;
      d=smin(d,smax(egg(x,y,z,0,.5,.082,.042-.3*Math.max(0,.52-y),.05,.014),y-.55,.01),.012);
      return smin(d,egg(x,y,z,.004,.533,.094,.014,.013,.011),.004)
    };
    k.add(yield*carving(f,[-.115,.43,-.11],[.115,.58,.12],far?.016:.0068),w.trim,0,null,48);
    return k.on('chest')
  }
  if(h=='beanie'){
    const f=(x,y,z)=>{
      const lo=.786+z*.5,a=Math.atan2(x,z+.02),t=y-lo,cuff=ss(.04,.034,t);
      // the crown is an egg of its own, a little taller and looser than the head
      const d=smin(egg(x,y,z,0,.796,-.024,.0835,.1,.101),egg(x,y,z,0,.83,-.034,.078,.088,.088),.03)-.0085-.006*cuff+(far?0:.0011*Math.abs(S(a*30)));
      return smax(d,-t,.007)
    };
    k.add(yield*carving(f,[-.13,.7,-.17],[.13,.95,.13],far?.016:.0056),w.suit,0,null,48)
  }
  return k.on('head')
}
function* beard(k,w,far,L,solid){
  if(!(w.beard>.5))return;
  const long=w.beard==1;
  // follows the jaw from ear to ear, longest under the chin, and leaves the mouth free
  const f=(x,y,z)=>{
    const e=Math.abs(x),dy=y-HC.y,dz=z-HC.z,l=Math.hypot(x,dy,dz)||1e-4,A=Math.atan2(e,z+.03),az=Math.atan2(x,z+.05),n=ss(1.75,.5,A);
    const top=mix(.776,.7165,ss(1.2,.62,A));
    let d=head(w,x,Math.max(y,.655),z)-(long?.0135:.0062)*ss(top+.002,top-.03,y)-.0008;
    d=smax(d,.655-y,.004);
    if(long)d=smin(d,cone(e,y,z,.018,.672,.052,0,.6-.012*(w.jaw>1.12),.082,.04*w.jaw,.0135),.03);
    if(!far)d+=(long?1:.45)*(.0052*fold(az+.05*S(y*55+az*4),long?26:34)+.0026*fold(az+.4+.05*S(y*70),61))*ss(top,top-.02,y);
    d=smax(d,y-top,.006);
    d=smax(d,-(z+.03-.05*ss(.69,.66,y)),.01);
    d=smax(d,.0-(y-(long?.55:.655)),.006);
    return smax(d,-(egg(e,y,z,0,.7055,.1,.0265,.0105+.002*long,.05)),.004)
  };
  const fold=(a,n)=>1-Math.pow(Math.abs(S(a*n/2)),.7);
  yield*solid(f,[-.12,long?.555:.645,-.05],[.12,.77,.15],.0056,47);
  for(const s of[-1,1])L([V(s*.001,.7225,.1035),V(s*.013,.721,.1),V(s*.0265,.7135,.0885),V(s*.034,.701,.0755)],long?.0078:.0052,long?.0062:.004,u=>Math.pow(S(PI*(.2+.76*u)),.6),V(0,.72,.03))
}
function* faceKit(k,w,far){
  const q=small?1.35:1,g=yield*carving((x,y,z)=>head(w,x,y,z),[-.115,w.real?.52:.545,-.14],[.115,.905,.135],far?.0155:w.real?[
    lines(-.112,.112,x=>q*(Math.abs(Math.abs(x)-.032)<.021?.0019:Math.abs(x)<.055?.0028:Math.abs(x)>.074?.0032:.006)),
    lines(.52,.905,y=>q*(y>.688&&y<(w.fem?.7135:.709)?.0017:y>.745&&y<.787?.0016:y>.665&&y<.8?.0036:.0085)),
    lines(-.14,.128,z=>q*(z>.045?.0027:z>-.048&&z<.008?.0038:.0085))]:[
    lines(-.112,.112,x=>q*(Math.abs(x)<.062?.0039:.0085)),
    lines(.545,.9,y=>q*(y>.694&&y<.721?.0021:y>.748&&y<.802?.0028:y>.67&&y<.82?.0048:.0105)),
    lines(-.14,.128,z=>q*(z>.055?.0034:.0105))]);
  // skin that hair, a scarf or the collar covers is left out
  if(!far){
    const P=g.attributes.position,I=g.index.array,J=[],bald=w.style=='bald',veil=w.style=='scarf',gone=i=>{
      const x=P.getX(i),y=P.getY(i),z=P.getZ(i)-HC.z,Y=y-HC.y,a=Math.abs(Math.atan2(x,z))*57.3;
      if(y<(w.fem?.522:w.real?.535:.56)||veil&&(z<.02||Math.abs(x)>.078||y<.655||y>.86))return true;
      return!bald&&!veil&&Math.asin(cl(Y/(Math.hypot(x,Y,z)||1),-1,1))*57.3>lineOf(w,a)+11
    };
    for(let i=0;i<I.length;i+=3)if(!(gone(I[i])&&gone(I[i+1])&&gone(I[i+2])))J.push(I[i],I[i+1],I[i+2]);
    g.setIndex(J)
  }
  const c0=k.A.c.length;
  k.add(g,'#ffffff',0,null,41);
  // soft shadow in the folds, worked out once and kept in the colour: red is close by, green further round, blue how sharp an edge is
  if(w.real){
    const P=g.attributes.position,N=g.attributes.normal,f=(x,y,z,i,h)=>head(w,x+N.getX(i)*h,y+N.getY(i)*h,z+N.getZ(i)*h)/h;
    for(let i=0;i<P.count;i++){
      const x=P.getX(i),y=P.getY(i),z=P.getZ(i);
      k.A.c[c0+i*3]=cl((f(x,y,z,i,.003)+f(x,y,z,i,.007))/2,0,1);
      k.A.c[c0+i*3+1]=cl((f(x,y,z,i,.016)+f(x,y,z,i,.034))/2,0,1);
      k.A.c[c0+i*3+2]=cl(-f(x,y,z,i,-.006),0,1)
    }
  }
  k.on((x,y)=>{const n=ss(.56,.64,y);return[B.chest,1-n,B.head,n]});
  for(const s of[-1,1]){
    const EYE=eyeOf(w);
    k.add(new T.SphereGeometry(EYE[3],far?8:20,far?6:14).rotateX(PI/2),'#ffffff',0,k.m(s*EYE[0],EYE[1],EYE[2]),43);
    // eyebrows, and lashes along the edge of the lid
    if(!w.real){
    const o=w.bust?.0036:.0056,p=[[.0155,.8035],[.03,.8095],[.046,.8085],[.0605,.7985]].map(([x,y])=>{let z=.13;for(let i=0;i<9;i++)z-=head(w,x,y,z);return V(s*x,y,z+.0008)});
    lock(k,p,o,.003,HC,far?3:10,far?4:7,u=>Math.pow(S(PI*(.17+.8*u)),.55)*(1.15-.5*u),.1)
    }
    if(far)continue;
    const[EX,EY,EZ,ER]=EYE,L=[-.8,-.45,-.05,.35,.7,w.bust?1.06:.92].map((a,i)=>{const b=LID[0](a)-lids(w)[0]*(1-Math.min(1,a*a))+(i==5&&w.bust?.12:.02),R=ER*(i==5?1.12:1.1);return V(s*(EX+a*ER),EY+b*ER,EZ+Math.sqrt(Math.max(.02,R*R/ER/ER-a*a-b*b))*ER+.0004)});
    lock(k,L,(w.bust?.0021:.0014)*(w.real?.62:1),(w.bust?.0019:.0012)*(w.real?.6:1),V(s*EX,EY+.02,EZ),12,5,u=>(.35+.75*u)*ss(1.02,.86,u)+.06,0,0,'#17100e')
  }
  return k.on('head')
}
function* handKit(k,far,w){
  const bare=w.real,q=small?1.3:1,g=yield*carving(bare?real.hand:hand,[-.06,bare?-.05:-.034,-.052],[.034,.19,.078],far?.0125:bare?[
    lines(-.066,.034,()=>q*.0034),
    lines(-.05,.19,y=>q*(y<.05?.007:.0036)),
    lines(-.05,.074,()=>q*.0027)]:[
    lines(-.066,.034,()=>q*.0049),
    lines(-.034,.18,y=>q*(y<.06?.0085:.0056)),
    lines(-.05,.074,()=>q*.0037)]),o=k.o;
  const tone=bare?nails(g):0;
  for(const s of[1,-1]){
    const q=g.clone(),p=q.attributes.position,n=q.attributes.normal;
    // the shape has u pointing down the arm: turn it over, and mirror it for the other hand
    for(let i=0;i<p.count;i++){p.setX(i,p.getX(i)*s);p.setY(i,-p.getY(i));n.setX(i,n.getX(i)*s);n.setY(i,-n.getY(i))}
    if(s>0){const I=q.index.array;for(let i=0;i<I.length;i+=3){const t=I[i];I[i]=I[i+1];I[i+1]=t}}
    k.o=k.m(...out(s,.5),0,0,ARM*s);
    const c0=k.A.c.length;
    k.add(q,'#ffffff',0,null,bare?49:44);
    if(tone)for(let i=0;i<tone.length;i++)k.A.c[c0+i]=tone[i];
    const e=s>0?'L':'R',m=(x,y,z)=>{const u=(Math.abs(x)-SH[0])*sA+(SH[1]-y)*cA-.5,r=ss(.066,.094,u)*(z-SH[2]>.043?0:1);return[B['hand'+e],1-r,B['grip'+e],r]};
    k.o=o;
    k.on(m);
    k.o=k.m(...out(s,.455),0,0,ARM*s);
    if(bare){
      if(!far&&s>0){ // a watch on a leather strap
        k.pipe(Array.from({length:25},(_,i)=>{const a=i/24*TAU;return[C(a)*.0292,-.056,.002+S(a)*.0355]}),.0042,'#2a1a12');
        k.cy(.0165,.018,.008,.0305,-.056,.002,'#c9ab62',0,20,0,0,PI/2);
        k.cy(.0142,.0142,.0088,.0308,-.056,.002,'#f3f1ea',0,20,0,0,PI/2)
      }
    }else k.to(.0385,.0042,0,.021,.002,'#aebbc0',0,PI/2,0,TAU,far?8:24);
    if(!bare&&!far&&s>0){ // a dive watch
      k.cy(.021,.023,.012,.036,-.004,.004,DARK,0,18,0,0,PI/2);
      k.cy(.0165,.0165,.0135,.0365,-.004,.004,'#7fe9dc',.9,18,0,0,PI/2)
    }
    k.o=o;
    k.on('elbow'+e)
  }
  return k
}
// nails and knuckles go along in the colour of a bare hand
function nails(g){
  const P=g.attributes.position,c=[];
  for(let i=0;i<P.count;i++){
    const v=P.getX(i),u=P.getY(i),z=P.getZ(i);
    let n=0,k=0;
    for(const[V,U,A,dv,du,r]of[...real.TIPS,[-.0222,.0915,.0505,-.28,.96,.0066]]){
      // along the finger from its tip, across it, and up towards the back of the hand
      const a=(v-V)*dv+(u-U)*du,b=z-A,h=(v-V)*du-(u-U)*dv,th=r==.0066,w=th?Math.abs(h):Math.abs(b),up=th?b:h;
      const q=Math.max((w/(r*.86)),Math.abs(a+r*.1)/(r*1.12));
      if(up>r*.25&&Math.abs(a)<.02&&w<r*1.4)n=Math.max(n,1-q*.45)
    }
    for(const z0 of[.025,.008,-.008,-.024])for(const u0 of[.071,.103,.123])k=Math.max(k,Math.exp(-(Math.pow((u-u0)/.0055,2)+Math.pow((z-z0)/.007,2)))*ss(-.002,.005,v+(u-.07)*.25));
    c.push(n,k,0)
  }
  return c
}
// what goes on top of a shirt: collar, tie, belt buckle, and a lanyard with a card
function* officeKit(k,w,far){
  const n=w.neck;
  if(w.fem)return lanyard(k,w,far);
  k.add(yield*carving(real.collar(w),[-.1,.48,-.115],[.1,.572,.09],far?.009:.003),'#ffffff',0,null,40);
  k.on((x,y)=>{const q=.35*ss(.54,.57,y);return[B.chest,1-q,B.head,q]});
  const at=(y,o)=>V(0,y,onBody(w,0,y)+o),tie=(p,W,h,sh)=>lock(k,p,W,h,V(0,.3,-.2),far?6:22,far?6:12,sh,0,50,'#ffffff');
  // the blade hangs straight from the knot, over the belly
  const p=[at(.505,.007),at(.46,.008),at(.4,.008),at(.33,.008),at(.26,.008),at(.19,.008),at(.13,.007),at(.075,.008),at(.05,.013)];
  for(let i=1;i<p.length-1;i++)p[i].z=Math.max(p[i].z,(p[i-1].z+p[i+1].z)/2);
  tie(p,.041,.0036,u=>u<.965?mix(.38,1,ss(0,.85,u)):mix(1,.05,(u-.965)/.035));
  k.on(bend);
  const kn=onBody(w,0,.515)+.012;
  tie([V(0,.541,kn-.012),V(0,.531,kn-.002),V(0,.515,kn+.002),V(0,.5,kn+.001)],.0225,.0125,u=>mix(1,.62,u));
  k.on('chest');
  if(!far){
    const f=onBody(w,0,.045)+.004;
    for(const s of[-1,1]){k.rb(.004,.036,.006,.0018,s*.022,.045,f,'#6f6348');k.rb(.048,.0045,.006,.0018,0,.045+s*.0165,f,'#6f6348')}
    k.rb(.02,.004,.007,.0015,.012,.045,f+.001,'#6f6348');
    k.on('hips')
  }
  return lanyard(k,w,far)
}
// a ribbon from under the collar, and the card on it
function lanyard(k,w,far){
  const n=w.neck;
  const Y=.215,z=onBody(w,0,Y)+.03;
  for(const s of[-1,1]){
    const a=[[.066,.5],[.066,.46],[.052,.39],[.03,.31]].map(([x,y])=>V(s*x*n,y,onBody(w,s*x,y)+.005));
    lock(k,[...a,V(s*.004,Y+.058,z)],.0075,.0013,V(0,.3,-.2),far?5:16,6,()=>1,0,50,'#0000ff')
  }
  k.rb(.006,.02,.004,.0015,0,Y+.05,z+.002,'#aebbc0');
  k.rb(.058,.086,.0035,.003,0,Y,z,'#f2f1ec');
  k.rb(.0575,.02,.0042,.002,0,Y+.031,z,'#1d3f74');
  k.rb(.024,.029,.0045,.002,-.012,Y+.002,z,'#9fb4c4');
  if(!far){
    k.sp(.0062,-.012,Y+.0055,z+.0012,w.skin,0,1,1.2,.35,10);
    k.rb(.019,.0095,.005,.002,-.012,Y-.0075,z,'#5b7ba6');
    for(let i=0;i<3;i++)k.rb([.036,.028,.032][i],.0028,.0043,.001,[0,-.004,-.002][i],Y-.021-i*.0062,z,i?'#8a8f96':'#30353c');
    k.rb(.013,.0028,.0043,.001,.0155,Y+.012,z,'#8a8f96')
  }
  return k.on('chest')
}
// how far out the body is, looking from the front (or the back) at x,y
const onBody=(w,x,y,s=1)=>{if(w.on)return w.on(x,y,s);let z=.3*s;for(let i=0;i<16;i++)z-=s*body(w,x,y,z);return z};
function beltKit(k,w){
  const f=onBody(w,0,.035)+.002;
  k.rb(.05,.036,.014,.006,0,.036,f,'#aebbc0');
  k.rb(.026,.015,.018,.004,0,.036,f+.001,DARK);
  k.on('hips');
  for(const[x,W,h]of[[.088,.06,.07],[-.092,.052,.056]]){
    const z=onBody(w,x,.02);
    k.at(x,.012,z,x*6,()=>{
      k.rb(W,h,.036,.01,0,0,.006,DARK,0,0,44);
      k.rb(W+.004,h*.42,.042,.01,0,h*.32,.006,'#'+new T.Color(w.trim).multiplyScalar(.62).getHexString(),0,0,48);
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
  if(w.dome){ // a head of real size sits in a smaller helmet, closer to the shoulders
    const[y,z]=w.dome,f=.9,c=.6;
    for(const p of[k.A.p,...k.G.map(g=>g.attributes.position.array)])for(let i=0;i<p.length;i+=3){p[i]*=f;p[i+1]=(p[i+1]-c)*f+c+y;p[i+2]=p[i+2]*f+z}
  }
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
  return[half(Y0,cut+st*2,.22),half(cut,.64,.49),()=>faceKit(k,w,far),()=>hairKit(k,w,far),()=>extraKit(k,w,far),()=>handKit(k,far,w),
    w.real?()=>officeKit(k,w,far):()=>{if(!far){beltKit(k,w);zip(k,w)}},w.real?()=>{M.g.bx(.01,.01,.01,0,.3,0,DARK);M.g.gl(new T.SphereGeometry(.01,4,3),M.g.m(0,.3,0));M.g.on('chest')}:()=>gearKit(M.g,w,far)]
}
// only the diving gear, for a body that isn't made here (CAST in js/game/cast.js). w.on says how far out the suit is
function gearOnly(w,far){
  const k=new Folk;
  k.far=far;
  gearKit(k,w,far);
  return{gear:k.geo(),glass:k.glass()}
}
function finish(w,far){
  const id=w.id+(far?1:0),M=made[id],o={body:M.k.geo(),gear:M.g.geo(),glass:M.g.glass()};
  delete made[id];
  return o
}
// where the joints are, from the hips
const AT={shoulder:SH,elbow:-.26,hip:[.088,-.04,0],knee:-.42,ankle:-.42};
return{WHO,MORE,JERRY,NORA,eyeOf,mouthOf,HIP,AT,ARM,SH,HEAD,EYE,LINE,POLE,lids,REST,BONES,parts,gearOnly,finish}
})();
