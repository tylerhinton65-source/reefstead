/* Fathom City: the diver's arms on the dive scooter. Load after models.js and places.js. One global: ARMS.
   ARMS.mk(k,{suit,trim,glove}) adds both arms to the scooter's Kit, in the scooter's own space (+z is forward).
   side: 1 or -1 makes just one arm. open:true makes a flat, swimming hand instead of a fist around a bar.
   part: 'hand' or 'sleeve' makes only that, for an arm with a wrist that bends (at ARMS.WRIST).
   'trim' makes what sits on a sleeve: cuff, buckle, wrist computer (only that with bare:1, no cuff with cuffed:1). LINE is the middle of the arm, wrist first.
   ARMS.fingers(g) takes the shape of an open left hand and gives back a function that curls its fingers.
   The gloves are sculpted as one smooth shape around the scooter's grips, so fingers really close on them. */
const ARMS=(()=>{
const T=THREE,PI=Math.PI,TAU=PI*2,S=Math.sin,C=Math.cos,mix=(a,b,t)=>a+(b-a)*t,cl=(v,a,b)=>v<a?a:v>b?b:v,ss=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const smin=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25};
const cap=(p,a,b,r0,r1)=>{
  const bx=b[0]-a[0],by=b[1]-a[1],bz=b[2]-a[2],x=p[0]-a[0],y=p[1]-a[1],z=p[2]-a[2],t=cl((x*bx+y*by+z*bz)/(bx*bx+by*by+bz*bz),0,1);
  return Math.hypot(x-bx*t,y-by*t,z-bz*t)-mix(r0,r1,t)
};
const tmp=new T.Color;
/* one hand around a crossbar. Space: w = outward along the bar, u = up, f = forward. Back of the hand up, fingers over the front and under. */
let F=[0,1,2,3].map(i=>{
  const w=-.0365+i*.0245,l=[.95,1.05,1,.84][i],r=[.0116,.012,.0115,.0102][i],b=[0,.004,.002,-.005][i];
  return{w,r,k:[w,.0355+b*.4,.008+b],p:[w+(i-1.5)*.0012,.0165,.0415*l],d:[w+(i-1.5)*.0012,-.0185*l,.0365*l],t:[w,-.0335,.009]}
});
let TH=[[-.047,.006,-.04],[-.0585,-.014,-.012],[-.05,-.0305,.018]];
function hand(p){let d=1;
  for(const q of F){
    let e=Math.min(cap(p,q.k,q.p,q.r*1.12,q.r),cap(p,q.p,q.d,q.r,q.r*.94),cap(p,q.d,q.t,q.r*.94,q.r*.82));
    e=smin(e,Math.hypot(p[0]-q.k[0],p[1]-q.k[1]-.0015,p[2]-q.k[2])-q.r*1.2,.007);
    e=smin(e,Math.hypot(p[0]-q.p[0],p[1]-q.p[1]-.001,p[2]-q.p[2]-.001)-q.r*1.07,.005);
    d=smin(d,e,.004)
  }
  let m=1;for(const q of F)m=smin(m,cap(p,[q.w*.55+.002,.0235,-.068],[q.k[0],q.k[1]-.004,q.k[2]-.006],.0172,.0128),.013);d=smin(d,m,.009);
  for(const q of F){const a=(p[2]+.066)/.066;if(a>.1&&a<1)d-=.0009*Math.exp(-((p[0]-mix(q.w*.55,q.w,a))**2)*90000)*ss(.02,.035,p[1])} // tendons
  d=smin(d,cap(p,[-.018,.013,-.066],TH[0],.0185,.0162),.018);d=smin(d,Math.min(cap(p,TH[0],TH[1],.0152,.0134),cap(p,TH[1],TH[2],.0134,.0112)),.008);
  d=smin(d,cap(p,[.004,.02,-.072],[.008,.021,-.12],.0245,.0275),.022);
  for(const q of F)d+=.0012*Math.exp(-((p[2]-q.p[2]+.002)**2+(p[1]-q.p[1]-.008)**2)*14000)*S(p[2]*1300);if(p[2]<-.07)d+=.0012*S(p[2]*560+p[0]*30)*ss(-.068,-.086,p[2]);
  return d}
const FIST=[F,TH];
// the open hand: long, easy fingers, a little apart, with the thumb lying beside them
const FLAT=[F.map((q,i)=>{
  const l=[.94,1.05,1,.82][i],w=q.w;
  return{w,r:q.r,k:q.k,p:[w*1.13,.036,.048*l],d:[w*1.24,.0325,.079*l],t:[w*1.3,.0265,.103*l]}
}),[TH[0],[-.064,.002,-.01],[-.0695,.003,.022]]];
function mk(k,o={}){[F,TH]=o.open?FLAT:FIST;
const suit=o.suit||'#2b4650',trim=o.trim||'#f8653c',glove=o.glove||'#40565e',c0=new T.Color(suit),c1=new T.Color(trim),c2=new T.Color(glove),pad=new T.Color('#141d21');
  const G=o.part!='sleeve'&&o.part!='trim'&&PLACES.carve((x,y,z)=>hand([x,y,z])*12,[o.open?-.1:-.082,-.056,-.136],[.066,.064,o.open?.126:.064],.0034)[0];
  for(const s of o.side?[o.side]:[-1,1]){if(G){const g=G.clone(),P=g.attributes.position,N=g.attributes.normal;
  if(s<0){
    for(let i=0;i<P.count;i++){P.setX(i,-P.getX(i));N.setX(i,-N.getX(i))}
    for(let i=0;i<P.count;i+=3)for(const a of[P,N])for(let j=0;j<3;j++){const A=a.array,t=A[(i+1)*3+j];A[(i+1)*3+j]=A[(i+2)*3+j];A[(i+2)*3+j]=t}
  }
    const col=(x,y,z)=>{x*=s;const c=tmp.copy(c2);c.multiplyScalar(.9+.14*(.5+.5*S(x*420)*S(z*430)));
      if(y<.004)c.lerp(pad,.8*ss(.006,-.004,y)); // grippy palm side
      let lo=1;
      for(const q of F){const a=cl((z+.066)/.07,0,1),l=mix(q.w*.55,q.w,a);const e=Math.abs(x-q.w);lo=Math.min(lo,e);if(z>.012&&e<.0085&&y>.002)c.lerp(pad,.45*ss(.0085,.0065,e)*(z>.02&&z<.036?1:.35))}
      if(z>.004&&lo>.0098)c.multiplyScalar(.45);
      if(Math.hypot(x-TH[2][0],y-TH[2][1],z-TH[2][2])<.015)c.lerp(pad,.7);if(z<-.098&&z>-.104)c.copy(c1);return c};
    k.add(g,col,0,k.m(s*.285,.078,-.155),0);
    for(const q of F){
      k.add(new T.SphereGeometry(1,18,10),trim,0,k.m(s*(.285+q.k[0]),.078+q.k[1]+q.r*.98,-.155+q.k[2]-.001,.35,0,0,.0088,.0046,.0108),0);
      k.add(new T.SphereGeometry(1,14,8),'#1a2429',0,k.m(s*(.285+q.p[0]),.078+q.p[1]+.0085,-.155+q.p[2]-.004+.0055,.95,0,0,.0074,.003,.0098),0)
    }
    // raised stitching down the back of the hand
    for(const q of F){
      const L=[];
      for(let i=0;i<7;i++){
        const f=-.05+i*.0075,w=mix(q.w*.55,q.w,(f+.066)/.07);
        let u=.062;
        for(let j=0;j<24;j++){const d=hand([w,u,f]);if(d<.0002)break;u-=Math.max(.0003,d*.8)}
        L.push([s*(.285+w),.078+u+.0002,-.155+f])
      }
      k.pipe(L,.0011,trim)
    }
    // the bar itself, with a rubber end
    if(!o.open){k.cap(.0165,.112,s*.283,.078,-.155,'#161d20',0,0,0,PI/2);k.cy(.0215,.0215,.01,s*.352,.078,-.155,trim,0,24,0,0,PI/2);k.cy(.0235,.0235,.012,s*.222,.078,-.155,'#aebfc4',0,24,0,0,PI/2)}
    }
    if(o.part=='hand')continue;
    // sleeve: a tapered forearm with real folds, then the bend of the elbow
    const cv=new T.CatmullRomCurve3([[.293,.099,-.256],[.303,.09,-.325],[.324,.052,-.43],[.356,-.02,-.55],[.405,-.13,-.7],[.47,-.27,-.9]].map(p=>new T.Vector3(p[0]*s,p[1],p[2])),false,'centripetal'),n=120,m=44,p=[],nn=[],id=[],cc=[];
    const fr=cv.computeFrenetFrames(n,false),pt=new T.Vector3,up=new T.Vector3(0,1,0),A=new T.Vector3,B=new T.Vector3,q=new T.Vector3;
    const rad=(t,a)=>{
      let r=mix(.0335,.0465,ss(0,.3,t))+.0075*Math.exp(-((t-.42)**2)*26)-.003*ss(.6,.85,t);
      const top=.5+.5*C(a);
      r*=1+.045*C(a*2+.5);
      const wr=Math.exp(-((t-.1)**2)*140),el=Math.exp(-((t-.8)**2)*34);
      r+=(wr*.0016+el*.0034)*(Math.pow(.5+.5*S(t*(el>wr?170:230)+S(a*2+1)*1.5+S(a*3)*.7),2)-.35);
      r+=.0008*S(t*61+a*3)*S(a*5+t*20);
      const bd=(a,b)=>ss(a-.004,a,t)*(1-ss(b,b+.004,t));
      r+=.0022*bd(.066,.088)+(s<0?.0022*bd(.142,.174):0);
      return r
    };
    for(let i=0;i<=n;i++){
      const t=i/n;
      cv.getPointAt(t,pt);
      const tg=fr.tangents[i];
      A.copy(up).addScaledVector(tg,-up.dot(tg)).normalize();
      B.crossVectors(tg,A).normalize();
      for(let j=0;j<m;j++){
        const a=j/m*TAU,r=rad(t,a);
        q.copy(pt).addScaledVector(A,C(a)*r).addScaledVector(B,S(a)*r);
        p.push([q.x,q.y,q.z]);
        const sd=S(a)*s,st=Math.abs(sd+.62),pn=C(a)>.12&&t>.16&&t<.74;
        const c=new T.Color().copy(c0).multiplyScalar(.92+.1*S(i*2.6)*S(j*2.8));
        if(pn&&Math.abs(S(a))<.62)c.multiplyScalar(1.42);
        if(pn&&Math.abs(Math.abs(S(a))-.64)<.05)c.copy(c1);
        if(t>.3&&t<.335)c.copy(c1);
        if(t>.064&&t<.09||s<0&&t>.14&&t<.176)c.set('#12191c');
        if(t>.345&&t<.355)c.copy(c1);
        cc.push(c)
      }
    }
    const pos=[],cl2=[],ix=(i,j)=>i*m+j%m;for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=ix(i,j),b=ix(i,j+1),c=ix(i+1,j),d=ix(i+1,j+1);id.push(a,b,c,b,d,c)}
    const bg=new T.BufferGeometry;bg.setAttribute('position',new T.Float32BufferAttribute(p.flat(),3));bg.setIndex(id);bg.computeVertexNormals();
    {
      const nr=bg.attributes.normal;
      cv.getPointAt(.5,pt);
      const i=(n/2|0)*m;
      q.set(...p[i]).sub(pt);
      if(q.x*nr.getX(i)+q.y*nr.getY(i)+q.z*nr.getZ(i)<0){for(let i=0;i<id.length;i+=3){const t=id[i+1];id[i+1]=id[i+2];id[i+2]=t}bg.setIndex(id);bg.computeVertexNormals()}
    }
    const map=new Map;p.forEach((v,i)=>map.set(new Float32Array(v).join(),cc[i]));if(o.part!='trim')k.add(bg,(x,y,z)=>map.get([x,y,z].join())||c0,0,null,0);
    // cuff, strap and buckle where glove meets sleeve. out: how much thicker the arm is than the one here
    const out=o.out||0;
    const at=(t,f)=>{cv.getPointAt(t,pt);const tg=cv.getTangentAt(t),qn=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,0,1),tg);f(new T.Matrix4().compose(pt,qn,new T.Vector3(1,1,1)))};
    if(!o.bare&&!o.cuffed)at(.012,M=>{
      k.add(new T.TorusGeometry(.0325,.0052,12,44),'#10181b',0,M);
      k.add(new T.CylinderGeometry(.0362,.0372,.021,44,1,true).rotateX(PI/2),glove,0,M.clone().multiply(k.m(0,0,.012)),0);
      k.add(new T.TorusGeometry(.0368,.0022,8,44),trim,0,M.clone().multiply(k.m(0,0,.0225)))
    });
    if(!o.bare)at(.075,M=>{k.add(new T.BoxGeometry(.017,.005,.019),'#aebfc4',0,M.clone().multiply(new T.Matrix4().makeRotationZ(s*.9)).multiply(k.m(0,.0405+out*.5,0)),2)});
    if(s<0){ // wrist computer: depth, air and heading at a glance
      at(.158,M=>{const Q=M.clone().multiply(new T.Matrix4().makeRotationZ(.28));
      const at2=(x,y,z)=>Q.clone().multiply(k.m(x,y+out,z));
      k.add(new T.CylinderGeometry(.031,.034,.013,40),'#1b262b',0,at2(0,.0455,0));
      k.add(new T.TorusGeometry(.0295,.0032,10,48).rotateX(PI/2),'#aebfc4',0,at2(0,.052,0),2);
      k.add(new T.CylinderGeometry(.0275,.0275,.002,40),'#04262c',0,at2(0,.052,0));
        for(let i=0;i<24;i++){
          const a=i/24*TAU,f=i%6==0;
          if(i>16&&i<23)continue;
          k.add(new T.BoxGeometry(f?.0022:.0012,.0008,f?.005:.003),'#38ecd8',1,at2(S(a)*.0232,.0534,C(a)*.0232).multiply(new T.Matrix4().makeRotationY(a)))
        }
        k.add(new T.BoxGeometry(.02,.0008,.0042),'#eafffb',.95,at2(0,.0534,.004));
        k.add(new T.BoxGeometry(.013,.0008,.003),'#38ecd8',1,at2(-.0035,.0534,-.004));
        k.add(new T.BoxGeometry(.008,.0008,.003),'#f8653c',1,at2(-.006,.0534,-.0095));
        for(const e of[-1,1])k.add(new T.CylinderGeometry(.0035,.0035,.006,12).rotateZ(PI/2),trim,0,at2(e*.034,.0455,.006))})}
    else if(!o.bare)at(.235,M=>{
      for(let i=0;i<3;i++)k.add(new T.BoxGeometry(.02,.0016,.0055),'#e9f3f1',.12,M.clone().multiply(new T.Matrix4().makeRotationZ(.1)).multiply(k.m(0,.0485+out*1.6-i*.0004,-.008+i*.011)),0)
    })}}
const WRIST=[.291,.099,-.256];
/* Curling the fingers moves the corners themselves, so it needs no new effect. Each corner turns around the joints of
   its own finger: the tip first, then the middle, then the knuckle. curl(c,lag): c is about 0 (straight) to 1 (closed). */
function fingers(g){
  const P=g.attributes.position,N=g.attributes.normal,p0=P.array.slice(),n0=N.array.slice(),L=[],[FF,TT]=FLAT;
  for(let i=0;i<P.count;i++){
    const v=[p0[i*3]-.285,p0[i*3+1]-.078,p0[i*3+2]+.155];
    if(v[2]<-.006)continue;
    let f=-1,best=Math.min(cap(v,TT[0],TT[1],.0152,.0134),cap(v,TT[1],TT[2],.0134,.0112));
    FF.forEach((q,j)=>{
      const d=Math.min(cap(v,q.k,q.p,q.r,q.r),cap(v,q.p,q.d,q.r,q.r),cap(v,q.d,q.t,q.r,q.r));
      if(d<best){best=d;f=j}
    });
    if(f<0)continue;
    const q=FF[f];
    L.push([i*3,f,...[q.d,q.p,q.k].flatMap(j=>[j[1]+.078,j[2]-.155,ss(-.009,.009,v[2]-j[2])])])
  }
  const much=[.55,.75,.6]; // how far the tip, the middle and the knuckle go
  let was=9;
  return(c,lag=0)=>{
    if(Math.abs(c-was)<.004)return;
    was=c;
    for(const w of L){
      const i=w[0],a=c+lag*(w[1]-1.5);
      let y=p0[i+1],z=p0[i+2],ny=n0[i+1],nz=n0[i+2];
      for(let j=0;j<3;j++){
        const t=a*much[j]*w[4+j*3];
        if(!t)continue;
        const co=C(t),si=S(t),Y=w[2+j*3],Z=w[3+j*3],dy=y-Y,dz=z-Z,m=ny;
        y=Y+dy*co-dz*si;
        z=Z+dz*co+dy*si;
        ny=m*co-nz*si;
        nz=nz*co+m*si
      }
      P.array[i+1]=y;
      P.array[i+2]=z;
      N.array[i+1]=ny;
      N.array[i+2]=nz
    }
    P.needsUpdate=N.needsUpdate=true
  }
}
const LINE=[WRIST,[.303,.09,-.325],[.324,.052,-.43],[.356,-.02,-.55],[.405,-.13,-.7],[.47,-.27,-.9],[.57,-.52,-1.22]];
return{mk,fingers,WRIST,LINE}})();
