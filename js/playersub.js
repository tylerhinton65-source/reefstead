/* Fathom City: the player's submarine, the Minnow.
   Load after three.js and models.js. One global: PLAYERSUB.
   Faces +z, origin at its centre, about 5.7 long and 2.7 wide. Uses only the Kit from models.js.

   The contract from the notes:  hull(k)  cockpit(k)  seat  parts[{at,mk,an}]
   Extras that make it easy to drop in:
     pilot(k)   someone in the seat, for the outside view
     screens    three live instrument displays, drawn on canvases
     beams      where the headlights sit and how far they throw
     drive()    how it handles: weighty, slow to turn, drifts to a stop
     make(build) puts it all together; see the bottom of this file
   Parts are marked in:1 when they belong to the cabin. */
const PLAYERSUB=(()=>{
const T=THREE,FT=3.28084,PI=Math.PI,TAU=PI*2,S=Math.sin,C=Math.cos,mix=(a,b,t)=>a+(b-a)*t,clamp=(v,a,b)=>v<a?a:v>b?b:v;
const {WHT,CRM,GRY,STL,DRK,PET,COR,TEA,AMB,YEL,RED}=MODELS.C,V=(x,y,z)=>new T.Vector3(x,y,z);
const BLK='#141f25',PAD='#2b4a57',LEA='#c8643c',WOOD='#a9713f',WARM='#fff1cf',LENS='#fff6d8';
// Surface kinds. Set PAINT to 0 if the game's shader has no kind 21 (glossy paint).
const K={PAINT:21,METAL:2,WALL:15,WOOD:16,FAB:17,RUB:18};

/* ---------- Curved shells: a smooth skin through a row of cross-sections ---------- */
// rows: [z, half width, half height, centre y, squareness (2 = oval)]
function shell(rows){
  const at=z=>{let i=0;while(i<rows.length-2&&z>rows[i+1][0])i++;const a=rows[i],b=rows[i+1],p=rows[i-1]||a,q=rows[i+2]||b,h=b[0]-a[0],t=clamp((z-a[0])/h,-.2,1.2),r=[];
    for(let j=1;j<5;j++){const m0=(b[j]-p[j])/(b[0]-p[0])*h,m1=(q[j]-a[j])/(q[0]-a[0])*h,t2=t*t,t3=t2*t;r.push((2*t3-3*t2+1)*a[j]+(t3-2*t2+t)*m0+(-2*t3+3*t2)*b[j]+(t3-t2)*m1)}return r};
  const raw=(z,a)=>{const[w,h,y,n]=at(z),e=2/n,s=S(a),c=C(a);return V(w*Math.sign(s)*Math.pow(Math.abs(s),e),y+h*Math.sign(c)*Math.pow(Math.abs(c),e),z)};
  const nrm=(z,a)=>{const e=.004,da=raw(z,a+e).sub(raw(z,a-e)),dz=raw(z+e,a).sub(raw(z-e,a));return dz.cross(da).normalize()};
  return{at,nrm,pt:(z,a,o=0)=>o?raw(z,a).addScaledVector(nrm(z,a),o):raw(z,a)}}
const HULL=shell([[-3.02,.13,.13,.2,2],[-2.8,.24,.25,.19,2],[-2.35,.47,.49,.15,2.05],[-1.75,.78,.76,.1,2.15],[-1.1,.99,.95,.07,2.25],[-.4,1.075,1.04,.07,2.25],[.25,1.09,1.07,.1,2.15],[.76,1.075,1.075,.12,2]]);
const SPINE=shell([[-2.62,.05,.3,.42,2],[-2.2,.13,.42,.55,2],[-1.7,.25,.42,.74,2.3],[-1.15,.34,.33,.93,2.6],[-.78,.33,.25,1.01,2.6],[-.62,.24,.13,1.03,2.3],[-.56,.1,.03,1.05,2]]);
const val=(f,z)=>typeof f=='function'?f(z):f;
// A patch of a shell between two lengths and two angles (0 = top, PI/2 = its +x side).
function skin(k,sh,o,c,kd,glow=0){
  const{z0,z1,nz=40,a0,a1,na=40,off=0,flip,holes=[]}=o,p=[],n=[],u=[],G=[];
  for(let i=0;i<=nz;i++){const z=mix(z0,z1,i/nz),A=val(a0,z),B=val(a1,z),row=[];for(let j=0;j<=na;j++){const a=mix(A,B,j/na);row.push([sh.pt(z,a,off),sh.nrm(z,a)])}G.push(row)}
  const H=holes.map(h=>({p:sh.pt(h.z,h.a),r:h.r})),mid=V(0,0,0);
  for(let i=0;i<nz;i++)for(let j=0;j<na;j++){const q=[G[i][j],G[i+1][j],G[i+1][j+1],G[i][j+1]];
  mid.set(0,0,0);
  q.forEach(v=>mid.addScaledVector(v[0],.25));
  if(H.some(h=>mid.distanceTo(h.p)<h.r))continue;
    for(const t of flip?[0,2,1,0,3,2]:[0,1,2,0,2,3]){const v=q[t],s=flip?-1:1;p.push(v[0].x,v[0].y,v[0].z);n.push(v[1].x*s,v[1].y*s,v[1].z*s);u.push(0,0)}}
  const g=new T.BufferGeometry;
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('normal',new T.Float32BufferAttribute(n,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(u,2));
  return k.add(g,c,glow,null,kd)}
// Stand on a shell: x along it, y up, z straight out.
function on(k,sh,z,a,off,f){
  const n=sh.nrm(z,a),p=sh.pt(z,a,off),up=V(0,1,0);
  up.addScaledVector(n,-up.dot(n));
  if(up.lengthSq()<.02)up.set(0,0,1).addScaledVector(n,-n.z);
  up.normalize();
  const x=up.clone().cross(n),o=k.o;
  k.o=o.clone().multiply(new T.Matrix4().makeBasis(x,up,n).setPosition(p));
  f();
  k.o=o
}
const within=(k,m,f)=>{const o=k.o;k.o=o.clone().multiply(m);f();k.o=o};
const tube=(k,P,r,c,kd,glow=0,closed=false,m=2,rad=6)=>k.add(new T.TubeGeometry(new T.CatmullRomCurve3(P.map(p=>p.isVector3?p:V(...p)),closed,'centripetal'),Math.max(4,P.length*m),r,rad,closed),c,glow,null,kd);
// A turned part whose axis points along z. Profile is [radius, z], outside running towards +z.
const turn=(k,p,x,y,z,c,kd,n=40,glow=0)=>k.add(new T.LatheGeometry(p.map(a=>new T.Vector2(a[0],a[1])),n).rotateX(PI/2),c,glow,k.m(x,y,z),kd);
const ringZ=(k,R,r,x,y,z,c,kd,glow=0,n=56,rad=8)=>k.add(new T.TorusGeometry(R,r,rad,n),c,glow,k.m(x,y,z),kd);
const disc=(k,R,x,y,z,c,glow=0,kd,n=32)=>k.add(new T.CircleGeometry(R,n),c,glow,k.m(x,y,z),kd);
// A wing: four corners (front and back of the root, front and back of the tip) and its thickness.
function foil(k,A,B,D,E,th0,th1,c,kd=K.PAINT){const a=V(...A),b=V(...B),d=V(...D),e=V(...E),N=b.clone().sub(a).cross(d.clone().sub(a)).normalize(),NS=12,M=8,p=[];
  const at=(s,t,q)=>{
    const r=a.clone().lerp(b,s),u=d.clone().lerp(e,s),h=mix(th0,th1,t)*(2.6*Math.sqrt(s)*(1-s)+.04*(1-s)+.03),w=t>.9?Math.sqrt(Math.max(0,1-((t-.9)/.1)**2)):1;
    return r.lerp(u,t).addScaledVector(N,q*h*.5*w)
  };
  for(const q of[1,-1])for(let i=0;i<NS;i++)for(let j=0;j<M;j++){
    const s0=(i/NS)**1.6,s1=((i+1)/NS)**1.6,T0=[0,.35,.7,.86,.93,.965,.985,.996,1],P=[at(s0,T0[j],q),at(s1,T0[j],q),at(s1,T0[j+1],q),at(s0,T0[j+1],q)];
    for(const v of q>0?[0,1,2,0,2,3]:[0,2,1,0,3,2])p.push(P[v].x,P[v].y,P[v].z)
  }
  const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.computeVertexNormals();smooth(g,.75);return k.add(g,c,0,null,kd)}
// Round off normals between faces that nearly line up, keep real edges sharp.
function smooth(g,lim){
  const p=g.attributes.position,n=g.attributes.normal,m={},key=i=>(p.getX(i)*500|0)+'_'+(p.getY(i)*500|0)+'_'+(p.getZ(i)*500|0),F=[];
  for(let i=0;i<p.count;i++){const v=V(n.getX(i),n.getY(i),n.getZ(i));F.push(v);(m[key(i)]||=[]).push(v)}
  for(let i=0;i<p.count;i++){const s=V(0,0,0);for(const v of m[key(i)])if(v.dot(F[i])>lim)s.add(v);s.normalize();n.setXYZ(i,s.x,s.y,s.z)}
}
// A soft-edged block. Lighter than Kit.rb and it can lean any way.
function pad(k,w,h,d,r,x,y,z,c,kd,rx=0,ry=0,rz=0){const g=new T.BoxGeometry(w,h,d,4,4,4),p=g.attributes.position,n=g.attributes.normal,a=V(0,0,0),b=V(0,0,0);
r=Math.min(r,w/2-.001,h/2-.001,d/2-.001);
const X=[w/2,h/2,d/2],sn=(v,q)=>{const e=X[q],i=Math.round((v/e+1)*2);return[-e,-e+r*.45,0,e-r*.45,e][i]};
  for(let i=0;i<p.count;i++){
    a.set(sn(p.getX(i),0),sn(p.getY(i),1),sn(p.getZ(i),2));
    b.set(clamp(a.x,-X[0]+r,X[0]-r),clamp(a.y,-X[1]+r,X[1]-r),clamp(a.z,-X[2]+r,X[2]-r));
    const q=a.clone().sub(b);
    if(q.lengthSq()>1e-9){q.normalize();n.setXYZ(i,q.x,q.y,q.z);b.addScaledVector(q,r);p.setXYZ(i,b.x,b.y,b.z)}else p.setXYZ(i,a.x,a.y,a.z)
  }
  return k.add(g,c,0,k.m(x,y,z,rx,ry,rz),kd)}
const bolt=(k,x,y,z,r=.014,c=STL)=>k.add(new T.CylinderGeometry(r,r*1.1,r*.9,6),c,0,k.m(x,y,z,PI/2),K.METAL);
// A small light with a soft halo, without the big bulb Kit.lamp adds.
const glowDot=(k,x,y,z,c,r,halo)=>{k.add(new T.SphereGeometry(r,10,7),c,1,k.m(x,y,z));if(halo){const p=V(x,y,z).applyMatrix4(k.o);k.lamps.push([p.x,p.y,p.z,c,halo*.36])}};
const text=(k,t,w,x,y,z,c=TEA,bg='#0c3441',ry=0)=>k.sign(t,w,x,y,z,ry,c,bg);

/* ---------- Layout ---------- */
const BUB={z:1.1,y:.12,r:1.08},EYE=[0,.36,.8],FLOOR=-.72,PORT=[{z:-.12,a:PI*.46,r:.25},{z:-.12,a:-PI*.46,r:.25},{z:-.8,a:PI*.45,r:.18},{z:-.8,a:-PI*.45,r:.18}];
const stripe=z=>mix(1.98,1.12,Math.pow(clamp((.76-z)/3.7,0,1),1.35)),SW=.115;
const LAMPS=[{at:[.44,1.27,.86],to:[.03,-.14,1]},{at:[-.44,1.27,.86],to:[-.03,-.14,1]},{at:[.7,-.93,1.12],to:[.1,-.2,1]},{at:[-.7,-.93,1.12],to:[-.1,-.2,1]}];
const POD={x:1.03,y:.1,z:-2.02};

/* ---------- Pieces the other subs share ---------- */
// u: how far its cable reaches towards the hull, 0 for none
function duct(k,s,u=.56){turn(k,[[.285,-.3],[.31,-.285],[.335,-.12],[.35,.06],[.345,.18],[.32,.25],[.3,.265]],0,0,0,WHT,K.PAINT,56);
turn(k,[[.3,.265],[.284,.255],[.268,.2],[.256,.06],[.262,-.12],[.285,-.3]],0,0,0,DRK,K.METAL,56);
ringZ(k,.31,.021,0,0,.252,COR,K.PAINT,0,56,8);
turn(k,[[.337,-.13],[.346,-.128],[.351,-.03],[.344,-.03]],0,0,0,COR,K.PAINT,56);
ringZ(k,.297,.008,0,0,-.297,TEA,5,.95,48,6);
      turn(k,[[0,-.3],[.03,-.285],[.062,-.22],[.082,-.12],[.086,-.045],[.05,-.04]],0,0,0,WHT,K.PAINT,28);
      for(let i=0;i<5;i++){const a=i/5*TAU+.3;foil(k,[S(a)*.07,C(a)*.07,-.06],[S(a)*.07,C(a)*.07,-.2],[S(a)*.262,C(a)*.262,-.08],[S(a)*.268,C(a)*.268,-.17],.03,.022,GRY,2)}
      k.fine(()=>{
        for(const r of[.1,.19])ringZ(k,r,.0055,0,0,.225,STL,2,0,36,5);
        for(let i=0;i<8;i++){const a=i/8*TAU;k.st([S(a)*.1,C(a)*.1,.225],[S(a)*.272,C(a)*.272,.225],.005,STL,5)}
        for(let i=0;i<18;i++){const a=i/18*TAU;within(k,new T.Matrix4().makeRotationZ(-a),()=>k.cy(.009,.009,.008,0,.352,.13,GRY,0,6))}
        if(u)tube(k,[[-s*.3,.17,.05],[-s*.42,.24,.1],[-s*u,.3,.22]],.017,BLK,K.RUB,0,false,4,8);
        pad(k,.05,.03,.2,.012,0,.357,.0,GRY,2)
      });
      glowDot(k,s*.352,.0,.02,s>0?'#ff4a3a':'#5dff8a',.022,1.5)}
function lampAt(k,L,r,big){
  within(k,new T.Matrix4().compose(V(...L.at),new T.Quaternion().setFromUnitVectors(V(0,0,1),V(...L.to).normalize()),V(1,1,1)),()=>{
    turn(k,[[0,-.2],[r*.45,-.19],[r*.78,-.14],[r*.98,-.05],[r,.05],[r*1.04,.07]],0,0,0,big?COR:STL,big?K.PAINT:2,32);
    turn(k,[[r*1.04,.05],[r*1.12,.06],[r*1.12,.095],[r*1.03,.105],[r*.93,.095],[r*.9,.05]],0,0,0,GRY,2,36);
    turn(k,[[r*.93,.09],[r*.7,.045],[r*.35,.02],[0,.015]],0,0,0,'#dfe8ea',2,30);
    disc(k,r*.34,0,0,.03,LENS,1,5,20);
    k.fine(()=>{
      for(let j=0;j<6;j++){const a=j/6*TAU;disc(k,r*.17,S(a)*r*.62,C(a)*r*.62,.062,LENS,1,5,12)}
      for(let j=0;j<5;j++)turn(k,[[r*.8,-.012],[r*1.1,-.01],[r*1.1,.0],[r*.8,.002]],0,0,-.13+j*.026,big?DRK:GRY,2,28)
    });
    k.gl(new T.SphereGeometry(r*1.9,20,5,0,TAU,0,.5).rotateX(PI/2),k.m(0,0,.09-r*1.62));
  })
}

/* ---------- Outside ---------- */
function hull(k){
  // Painted skin: white over a coral sweep over deep petrol
  const z0=-3.02,z1=.76;
  skin(k,HULL,{z0,z1,nz:76,a0:z=>-stripe(z),a1:z=>stripe(z),na:84,holes:PORT.map(p=>({...p,r:p.r+.015}))},WHT,K.PAINT);
  for(const s of[-1,1]){const A=z=>stripe(z),B=z=>stripe(z)+SW;skin(k,HULL,{z0,z1,nz:60,na:4,a0:z=>s>0?A(z):-B(z),a1:z=>s>0?B(z):-A(z),off:.006},COR,K.PAINT)}
  skin(k,HULL,{z0,z1,nz:60,na:56,a0:z=>stripe(z)+SW,a1:z=>TAU-stripe(z)-SW},PET,K.PAINT);
  // Fine lines either side of the sweep, and a running light set into it
  for(const s of[-1,1]){const P=(o,off,a=-2.9,b=.74,n=34)=>Array.from({length:n},(_,i)=>{const z=mix(a,b,i/(n-1));return HULL.pt(z,s*(stripe(z)+o),off)});
    tube(k,P(-.012,.002),.008,DRK,0,0,false,1,5);
    tube(k,P(SW+.008,.002),.008,DRK,0,0,false,1,5);
    tube(k,P(SW*.5,.004,-2,.55,28),.0125,TEA,5,1,false,1,6);
    tube(k,P(SW*.5,.0,-2.03,.58,28),.021,BLK,0,0,false,1,6)}
  // Panel seams with bolts
  const seam=(z,aa=0,bb=TAU,n=64)=>tube(k,Array.from({length:n+(bb-aa<TAU-.01?1:0)},(_,i)=>HULL.pt(z,mix(aa,bb,i/n),-.003)),.0075,'#33505b',0,0,bb-aa>TAU-.01,1,4);
  for(const z of[.42,-.46,-1.14,-1.72,-2.36])seam(z);
  k.fine(()=>{for(const z of[.42,-1.14,-1.72])for(let i=0;i<36;i++){const a=i/36*TAU+.08;on(k,HULL,z+.045,a,.001,()=>bolt(k,0,0,0,.011,Math.abs(a>PI?TAU-a:a)>stripe(z)?'#3d7387':GRY))}
    for(const s of[-1,1]){
      const ln=(a,z0,z1)=>tube(k,Array.from({length:12},(_,i)=>HULL.pt(mix(z0,z1,i/11),s*a,-.003)),.007,'#33505b',0,0,false,1,4);
      ln(.62,-1.14,.42);
      ln(.98,-1.72,-1.14);
      ln(2.5,-1.72,.42)
    }});

  // The big collar that holds the bubble
  turn(k,[[1.03,-.1],[1.1,-.1],[1.135,-.075],[1.15,-.02],[1.15,.05],[1.13,.09],[1.08,.115],[1.03,.115],[1.01,.09],[1.01,-.08],[1.03,-.1]],0,BUB.y,.78,WHT,K.PAINT,88);
  ringZ(k,1.148,.016,0,BUB.y,.795,COR,K.PAINT,0,88,6);turn(k,[[1.035,.1],[1.075,.1],[1.08,.115],[1.07,.135],[1.045,.14],[1.03,.12],[1.035,.1]],0,BUB.y,.78,BLK,K.RUB,72);
  k.fine(()=>{
    for(let i=0;i<32;i++){const a=(i+.5)/32*TAU;within(k,k.m(S(a)*1.106,BUB.y+C(a)*1.106,.884,0,0,0),()=>{k.add(new T.CylinderGeometry(.017,.019,.016,6),STL,0,k.m(0,0,0,PI/2),2)})}
    for(let i=0;i<6;i++){
      const a=i/6*TAU+PI/6;
      within(k,new T.Matrix4().makeRotationZ(-a).setPosition(0,BUB.y,.78),()=>{pad(k,.15,.05,.17,.018,0,1.155,0,STL,K.METAL);for(const x of[-.045,.045])k.cy(.012,.012,.01,x,1.184,0,DRK,0,6)})
    }
  });

  // Clear bubble, with a ring and six ribs like an old diving bell
  k.gl(new T.SphereGeometry(BUB.r,72,44,0,TAU,0,Math.acos(-.3)).rotateX(PI/2),k.m(0,BUB.y,BUB.z));
  const PR=.9,rr=BUB.r*S(PR),rz=BUB.z+BUB.r*C(PR);
  turn(k,[[rr-.022,-.018],[rr+.016,-.026],[rr+.03,-.014],[rr+.019,.022],[rr-.008,.031],[rr-.026,.018],[rr-.022,-.018]],0,BUB.y,rz,WHT,K.PAINT,80);ringZ(k,rr-.027,.009,0,BUB.y,rz,BLK,K.RUB,0,72,6);
  for(const a of[.62,PI/2,PI-.72,PI+.72,PI*1.5,TAU-.62]){const P=(R,o=0)=>Array.from({length:9},(_,i)=>{const q=mix(PR,1.82,i/8);return V(S(a)*R*S(q),BUB.y+C(a)*R*S(q),BUB.z+R*C(q))});
  tube(k,P(BUB.r+.012),.024,WHT,K.PAINT,0,false,2,8);
  tube(k,P(BUB.r-.012),.02,BLK,K.RUB,0,false,2,6);
    k.fine(()=>{for(const i of[.18,.5,.82]){const q=mix(PR,1.78,i),R=BUB.r+.035;k.add(new T.SphereGeometry(.0085,6,4),STL,0,k.m(S(a)*R*S(q),BUB.y+C(a)*R*S(q),BUB.z+R*C(q)),2)}})}

  // Portholes with real glass
  for(const p of PORT)on(k,HULL,p.z,p.a,0,()=>{
    const r=p.r;
    turn(k,[[r-.02,-.07],[r+.03,-.05],[r+.055,.0],[r+.05,.03],[r+.02,.045],[r-.012,.03],[r-.025,.0],[r-.02,-.07]],0,0,0,STL,K.METAL,44);
    ringZ(k,r-.012,.009,0,0,.034,BLK,K.RUB,0,40,6);
    k.gl(new T.SphereGeometry(r*1.9,28,8,0,TAU,0,.54).rotateX(PI/2),k.m(0,0,-r*1.6));
    k.fine(()=>{for(let i=0;i<12;i++){const a=i/12*TAU;bolt(k,S(a)*(r+.034),C(a)*(r+.034),.038,.011,GRY)}})
  });

  // Spine: machinery housing that runs into the tail
  skin(k,SPINE,{z0:-2.62,z1:-.56,nz:44,a0:-2,a1:2,na:36},COR,K.PAINT);
  tube(k,Array.from({length:22},(_,i)=>SPINE.pt(mix(-2.5,-.62,i/21),0,.004)),.018,WHT,K.PAINT,0,false,1,6);
  k.fine(()=>{
    for(const s of[-1,1]){
      for(let i=0;i<7;i++)on(k,SPINE,-1.42+i*.085,s*.95,.004,()=>{pad(k,.03,.17,.02,.008,0,0,0,BLK,0,0,.5)});
      on(k,SPINE,-1.17,s*.95,0,()=>{for(const y of[-.11,.11])pad(k,.66,.016,.018,.006,0,y,.004,GRY,2)});
      on(k,SPINE,-1.78,s*.85,.004,()=>{disc(k,.05,0,0,.004,DRK);ringZ(k,.052,.009,0,0,.004,STL,2,0,20,6);for(let i=0;i<3;i++)pad(k,.08,.006,.006,.002,0,-.024+i*.024,.007,GRY,2)})
    }
  });

  // Hatch
  within(k,k.m(0,1.15,-.12),()=>{k.la([[.38,-.09],[.4,-.03],[.385,.02],[.36,.045],[.33,.045],[.31,.02]],0,0,0,STL,0,48,2);
  k.to(.345,.018,0,.052,0,BLK,0,PI/2,0,TAU,44);
  k.la([[.33,.055],[.325,.085],[.28,.115],[.19,.14],[.13,.146]],0,0,0,COR,0,48,K.PAINT);
  k.la([[.15,.13],[.155,.155],[.14,.168],[.12,.165],[.118,.13]],0,0,0,STL,0,32,2);
  k.gl(new T.SphereGeometry(.2,24,6,0,TAU,0,.66),k.m(0,-.0,0));
    k.fine(()=>{
      for(let i=0;i<8;i++){const a=i/8*TAU+.2;within(k,k.m(S(a)*.355,.07,C(a)*.355,0,a),()=>{pad(k,.05,.03,.075,.01,0,0,0,GRY,2);k.cy(.01,.01,.02,0,.02,.0,DRK,0,6)})}
      for(const s of[-1,1])pad(k,.07,.06,.16,.02,s*.12,.05,-.39,STL,2);
      k.cy(.022,.022,.36,0,.07,-.42,GRY,0,12,0,0,PI/2);
      tube(k,[[-.1,.115,.2],[-.1,.17,.22],[.1,.17,.22],[.1,.115,.2]],.012,YEL,0,0,false,5,8)
    })});
  // Grab rails and steps
  for(const s of[-1,1]){const P=[.34,.12,-.12,-.36,-.6].map((z,i)=>HULL.pt(z,s*.55,i==0||i==4?.0:.085));
  tube(k,P,.017,YEL,0,0,false,5,8);
  k.fine(()=>{for(const z of[.12,-.36]){const a=HULL.pt(z,s*.55,0),b=HULL.pt(z,s*.55,.085);k.st(a.toArray(),b.toArray(),.013,YEL,8);on(k,HULL,z,s*.55,.004,()=>k.cy(.03,.032,.01,0,0,0,STL,0,14,PI/2))}
    for(const a of[.95,1.24])on(k,HULL,.27,s*a,0,()=>{pad(k,.2,.075,.02,.012,0,0,.0,BLK,0);tube(k,[[-.075,0,0],[-.07,0,.04],[.07,0,.04],[.075,0,0]],.01,STL,2,0,false,4,8)})})}

  // Side detail: intake louvres, service panels, filler caps, name
  k.fine(()=>{for(const s of[-1,1]){on(k,HULL,-1.42,s*1.36,.0,()=>{
    pad(k,.36,.2,.03,.02,0,0,0,STL,2);
    pad(k,.32,.165,.034,.015,0,0,.001,BLK,0);
    for(let i=0;i<6;i++)pad(k,.31,.014,.03,.005,0,-.065+i*.026,.016,GRY,2,.6)
  });
    on(k,HULL,-1.42,s*.72,.001,()=>{pad(k,.24,.18,.012,.02,0,0,0,WHT,K.PAINT);for(const x of[-1,1])for(const y of[-1,1])bolt(k,x*.098,y*.068,.008,.008);pad(k,.07,.014,.012,.004,0,-.05,.008,DRK,0)});
    on(k,HULL,.2,s*1.62,.002,()=>{k.cy(.05,.054,.02,0,0,0,STL,0,24,PI/2);k.cy(.036,.036,.026,0,0,.004,COR,0,20,PI/2);pad(k,.05,.01,.012,.003,0,0,.018,DRK,0)});
    on(k,HULL,-1.95,s*2.2,.0,()=>{ringZ(k,.06,.01,0,0,.004,STL,2,0,24,6);disc(k,.056,0,0,.004,BLK);for(let i=-1;i<2;i++)pad(k,.105,.007,.008,.002,0,i*.03,.008,GRY,2)});
    on(k,HULL,-.46+.2,s*2.32,.002,()=>{for(let i=0;i<5;i++)pad(k,.03,.2,.01,.004,-.12+i*.06,0,0,i%2?BLK:YEL,0,0,0,.45)})}});
  for(const s of[-1,1]){on(k,HULL,-.8,s*.99,.012,()=>text(k,'MINNOW',.5,0,0,0,'#ffffff','#1a5166'));on(k,HULL,-2.0,s*1.0,.022,()=>text(k,'07',.16,0,0,0,'#ffffff','#d2461f'))}

  // Tail
  foil(k,[0,.66,-1.72],[0,.42,-2.7],[0,1.42,-2.36],[0,1.36,-2.7],.12,.07,WHT);foil(k,[0,-.2,-2.1],[0,-.05,-2.78],[0,-.66,-2.55],[0,-.62,-2.8],.09,.05,PET);
  turn(k,[[0,-.14],[.05,-.135],[.1,-.1],[.128,-.03],[.13,.02]],0,.2,-3.02,STL,2,28);
  glowDot(k,0,.2,-3.165,'#ff6a4a',.034,1.6);
  k.fine(()=>{k.to(.075,.016,0,.02,-2.98,YEL,0,0,PI/2,TAU,20);tube(k,[[0,1.4,-2.45],[0,1.5,-2.42],[0,1.62,-2.5]],.012,STL,2,0,false,4,6)});
  glowDot(k,0,1.63,-2.5,'#eaffff',.022,1.1);

  // Pylons and ducted thrusters
  for(const s of[-1,1]){const X=s*POD.x;foil(k,[s*.6,.1,-1.55],[s*.42,.12,-2.42],[s*.76,.1,-1.82],[s*.76,.1,-2.24],.2,.12,PET);
    within(k,k.m(X,POD.y,POD.z),()=>duct(k,s))}

  // Ballast bottles and skids
  for(const s of[-1,1]){const x=s*.8,y=-.8;
  within(k,k.m(x,y,-.38),()=>{
    turn(k,[[0,-.8],[.07,-.785],[.13,-.72],[.155,-.62],[.155,.62],[.13,.72],[.07,.785],[0,.8]],0,0,0,CRM,K.PAINT,32);
    for(const z of[-.45,0,.45]){turn(k,[[.158,-.03],[.168,-.028],[.168,.028],[.158,.03]],0,0,z,DRK,2,32);k.fine(()=>{pad(k,.05,.04,.05,.01,s*.165,0,z,STL,2);bolt(k,s*.12,.13,z,.012)})}
    k.cy(.04,.05,.09,0,0,.82,STL,0,16,PI/2);
    k.fine(()=>{k.to(.045,.01,0,0,.875,COR,0,0,0,TAU,18);tube(k,[[0,.03,.83],[-s*.02,.12,.86],[-s*.08,.25,.72],[-s*.06,.33,.55]],.014,STL,2,0,false,5,7)})
  });
    tube(k,[[s*.56,-.98,1.46],[s*.6,-1.13,1.34],[s*.64,-1.24,1.08],[s*.65,-1.26,.6],[s*.65,-1.26,-.5],[s*.65,-1.26,-1.3],[s*.63,-1.21,-1.52]],.048,GRY,2,0,false,5,12);
    for(const z of[.9,-1.35])k.cap(.066,.22,s*.65,-1.262,z,BLK,0,PI/2);k.sp(.055,s*.56,-.98,1.46,COR,0,1,1,1,12);k.sp(.052,s*.63,-1.21,-1.53,COR,0,1,1,1,12);
    for(const z of[.62,-.38,-1.22]){
      const h=HULL.pt(z,s*2.55,-.02);
      k.st(h.toArray(),[s*.65,-1.25,z+.04],.03,STL,10);
      k.fine(()=>{
        k.cy(.06,.06,.05,s*.65,-1.225,z+.04,DRK,0,14);
        on(k,HULL,z,s*2.55,.004,()=>{k.cy(.07,.075,.02,0,0,0,STL,0,18,PI/2);for(let i=0;i<5;i++)bolt(k,S(i*1.257)*.052,C(i*1.257)*.052,.013,.008)})
      })
    }}
  // Chin: sonar dome and belly plate
  k.sp(.2,0,-1.0,.36,DRK,0,1,.55,1.25,26);
  k.to(.2,.018,0,-.99,.36,STL,0,PI/2,0,TAU,36);
  k.fine(()=>{
    for(let i=0;i<3;i++)k.to(.135-i*.045,.004,0,-1.078-i*.013,.36,TEA,.9,PI/2,0,TAU,28);
    pad(k,.5,.03,.7,.04,0,-.985,-.55,STL,2);
    for(let i=0;i<5;i++)pad(k,.4,.02,.03,.008,0,-1.0,-.78+i*.11,BLK,0)
  });

  // Headlights: a pair on the brow, a pair low on the skids
  for(const[i,L]of LAMPS.entries()){const s=Math.sign(L.at[0]),r=i<2?.125:.1;
    if(i<2)foil(k,[s*.36,1.1,.86],[s*.36,1.08,.6],[s*.44,1.22,.84],[s*.44,1.22,.68],.12,.1,WHT);else k.st([s*.7,-.93,1.02],[s*.62,-1.2,1.1],.03,STL,10);
    lampAt(k,L,r,i<2)}
  // Mast
  k.fine(()=>{within(k,k.m(.2,1.18,-.98),()=>{k.cy(.035,.045,.08,0,.03,0,STL,0,16);k.cy(.007,.014,.62,0,.36,0,GRY,0,8);for(const y of[.3,.44])k.cy(.017,.017,.02,0,y,0,DRK,0,10)})});
  glowDot(k,.2,1.86,-.98,'#ff6a4a',.02,1.1);
  k.cy(.05,.06,.12,-.2,1.24,-.98,GRY,0,18);
  // Arm shoulders
  for(const s of[-1,1]){
    within(k,k.m(s*.93,-.42,.86),()=>{
      pad(k,.13,.22,.24,.04,-s*.02,0,-.02,PET,K.PAINT);
      k.cy(.085,.085,.16,s*.03,0,.03,STL,0,24,0,0,PI/2);
      k.cy(.05,.05,.18,s*.03,0,.03,COR,0,18,0,0,PI/2);
      k.fine(()=>{for(let i=0;i<6;i++)within(k,k.m(s*.113,S(i*1.047)*.066,.03+C(i*1.047)*.066,0,PI/2),()=>bolt(k,0,0,0,.009))})
    })
  }
}

/* ---------- Inside ---------- */
// Everything on the dashboard sits on a circle around the pilot.
const DR=.68,dash=(k,ang,r,y,tilt,f)=>{
  const o=k.o;
  k.o=o.clone().multiply(new T.Matrix4().makeTranslation(0,y,EYE[2]).multiply(new T.Matrix4().makeRotationY(ang)).multiply(new T.Matrix4().makeTranslation(0,0,r)).multiply(new T.Matrix4().makeRotationY(PI)).multiply(new T.Matrix4().makeRotationX(-tilt)));
  f();
  k.o=o
};
const SCR=[{id:'map',ang:0,w:.4,h:.245,px:[640,392]},{id:'dive',ang:.66,w:.29,h:.225,px:[448,348]},{id:'ship',ang:-.66,w:.29,h:.225,px:[448,348]}],SY=.045,ST=.44;
function gauge(k,r,c=TEA,n=9){
  turn(k,[[r*.94,-.012],[r*1.16,-.01],[r*1.18,.008],[r*1.08,.018],[r*.96,.012]],0,0,0,GRY,2,32);
  disc(k,r*.98,0,0,.001,'#0b2028',0,0,28);
  k.fine(()=>{
    for(let i=0;i<n;i++){const a=mix(-2.2,2.2,i/(n-1));k.add(new T.BoxGeometry(r*.05,r*(i%2?.14:.24),.001),i>n-3?COR:WHT,.75,new T.Matrix4().makeRotationZ(-a).multiply(k.m(0,r*.78,.003)),0)}
    k.add(new T.TorusGeometry(r*.6,r*.022,4,26,2.6),c,.9,new T.Matrix4().makeRotationZ(.27).multiply(k.m(0,0,.003)))
  })
}
const knob=(k,x,y,r,c=DRK,a=0)=>{
  k.cy(r,r*1.12,r*1.1,x,y,r*.5,c,0,18,PI/2);
  k.fine(()=>{
    k.cy(r*1.4,r*1.45,.004,x,y,.002,STL,0,22,PI/2);
    k.add(new T.BoxGeometry(r*.18,r*.8,.003),WHT,.5,new T.Matrix4().makeTranslation(x,y,r*1.06).multiply(new T.Matrix4().makeRotationZ(a)).multiply(k.m(0,r*.45,0)),0)
  })
};
const toggle=(k,x,y,up,c=GRY)=>{
  k.cy(.011,.012,.006,x,y,.003,STL,0,12,PI/2);
  k.st([x,y,.004],[x,y+(up?.017:-.017),.034],.0036,c,8);
  k.add(new T.SphereGeometry(.0056,8,6),c,0,k.m(x,y+(up?.018:-.018),.035),2)
};
const button=(k,x,y,w,h,c,lit)=>{pad(k,w+.008,h+.008,.008,.003,x,y,.001,BLK,0);k.add(new T.BoxGeometry(w,h,.012),c,lit?.95:0,k.m(x,y,.004),lit?5:0)};

// The dashboard, three screens and steering column, built around EYE so another sub can move it as one piece
function helm(k,name='MINNOW'){
  /* Dashboard */
  const arc=(p,a0,a1,c,kd,g=0,n=40)=>k.add(new T.LatheGeometry(p.map(q=>new T.Vector2(q[0],q[1])),n,a0,a1-a0),c,g,k.m(0,0,EYE[2]),kd),AW=1.12;
  arc([[.52,-.3],[.505,-.27],[.505,-.235],[.52,-.215],[.615,-.115],[.622,-.1]].reverse().map(p=>p),-AW,AW,PAD,0);
  arc([[.622,-.1],[.627,-.085],[.735,.148],[.742,.162]].reverse(),-AW,AW,'#1d343e',0);
  arc([[.742,.162],[.75,.172],[.768,.174],[.785,.166],[.9,.09],[.985,-.02],[1.0,-.07],[.94,-.2],[.8,-.31],[.52,-.3]].reverse(),-AW,AW,PAD,K.FAB);
  arc([[.5,-.262],[.492,-.25],[.493,-.232],[.505,-.224],[.516,-.23]].reverse(),-AW,AW,WOOD,K.WOOD);
  arc([[.742,.165],[.737,.176],[.748,.186],[.764,.184],[.77,.172]].reverse(),-AW,AW,LEA,K.FAB);
  k.fine(()=>{for(let i=0;i<46;i++){const a=mix(-AW,AW,(i+.5)/46);k.add(new T.CapsuleGeometry(.0018,.011,2,5),CRM,0,k.m(S(a)*.751,.187,EYE[2]+C(a)*.751,PI/2,a),0)}});
  for(const s of[-1,1]){
    const q=new T.Shape([[.52,-.3],[.505,-.235],[.62,-.105],[.742,.165],[.785,.166],[.9,.09],[.985,-.02],[1,-.07],[.94,-.2],[.8,-.31]].map(p=>new T.Vector2(...p)));
    within(k,new T.Matrix4().makeTranslation(0,0,EYE[2]).multiply(new T.Matrix4().makeRotationY(s*AW-PI/2)),()=>k.add(new T.ExtrudeGeometry(q,{depth:.03,bevelEnabled:true,bevelSize:.008,bevelThickness:.008,bevelSegments:2}),WHT,0,k.m(0,0,-.015),0))
  }
  k.fine(()=>{for(const a of[-.62,0,.62])within(k,new T.Matrix4().makeTranslation(0,0,EYE[2]).multiply(new T.Matrix4().makeRotationY(a)),()=>{
    within(k,k.m(0,.033,.945,-.86),()=>{pad(k,.38,.012,.075,.005,0,0,0,'#1d343e',2);for(let i=0;i<9;i++)pad(k,.018,.014,.055,.004,-.152+i*.038,.004,0,GRY,2)});
    within(k,k.m(0,-.135,.975,.42),()=>{
      pad(k,.36,.1,.014,.01,0,0,0,'#38545f',2);
      for(const x of[-1,1])for(const y of[-1,1])bolt(k,x*.16,y*.034,.009,.007);
      for(let i=0;i<3;i++)k.cy(.013,.013,.02,-.05+i*.05,0,.012,[COR,TEA,YEL][i],i==1?.9:0,14,PI/2)
    })
  });
    for(const s of[-1,1])for(const[o,c]of[[0,COR],[.022,BLK],[.044,YEL]])tube(k,[[s*(.05+o),-.14,1.79],[s*(.12+o),-.22,1.8],[s*(.2+o),-.3,1.7],[s*(.14+o*.6),-.44,1.67],[s*(.1+o*.5),-.6,1.66]],.0095,c,K.RUB,0,false,5,7)});
    arc([[.991,-.032],[1.004,-.036],[1.007,-.05],[.998,-.056]].reverse(),-AW,AW,TEA,5,.95);
  // Pedestal and struts so the dash is held up by something
  pad(k,.34,.44,.3,.06,0,-.51,1.52,PET,K.PAINT);
  k.fine(()=>{
    for(const s of[-1,1]){
      k.st([s*.62,-.22,1.18],[s*.86,-.36,.86],.024,STL,10);
      tube(k,[[s*.1,-.33,1.5],[s*.2,-.46,1.58],[s*.17,-.66,1.6]],.016,BLK,K.RUB,0,false,5,8);
      tube(k,[[s*.05,-.33,1.52],[s*.11,-.5,1.68],[s*.09,-.68,1.63]],.012,COR,K.RUB,0,false,5,8)
    }
    for(let i=0;i<4;i++)pad(k,.2,.012,.01,.004,0,-.42-i*.03,1.369,BLK,0)
  });
  // Screens
  for(const s of SCR)dash(k,s.ang,DR,SY,ST,()=>{
    pad(k,s.w+.05,s.h+.05,.04,.018,0,0,-.006,GRY,2);
    pad(k,s.w+.024,s.h+.024,.04,.01,0,0,.0,BLK,0);
    k.bx(s.w,s.h,.004,0,0,.0195,'#04161c',0);
    k.fine(()=>{for(const x of[-1,1])for(const y of[-1,1])bolt(k,x*(s.w/2+.017),y*(s.h/2+.017),.016,.0055,STL)})
  });
  // Between the screens: tall gauges and warning lamps
  for(const s of[-1,1])dash(k,s*.345,DR+.002,SY,ST,()=>{
    for(const y of[.075,-.005])within(k,k.m(0,y,.012),()=>gauge(k,.029,y>0?TEA:AMB,7));
    k.fine(()=>{for(let i=0;i<2;i++)for(let j=0;j<3;j++)button(k,-.022+i*.044,-.058-j*.026,.032,.015,[[TEA,AMB,'#5dff8a'],[COR,TEA,WHT]][i][j],(i+j+(s>0))%3)})
  });
  // Desk slope: rows of real switches
  const DT=.82;
  for(const s of[-1,1]){dash(k,s*.26,.572,-.158,DT,()=>{
    for(let i=0;i<4;i++)knob(k,-.075+i*.05,.018,.0125,[COR,DRK,DRK,WHT][i],i*1.3-1.5);
    k.fine(()=>{for(let i=0;i<5;i++)toggle(k,-.08+i*.04,-.035,(i*7+(s>0))%3)})
  });
    dash(k,s*.62,.572,-.158,DT,()=>{
      pad(k,.17,.105,.012,.01,0,0,0,'#38545f',2);
      k.fine(()=>{
        for(let i=0;i<4;i++)for(let j=0;j<3;j++)button(k,-.057+i*.038,-.03+j*.03,.027,.019,[CRM,CRM,TEA,COR,CRM,AMB][(i*5+j*3)%6],(i*3+j*5)%4==0);
        for(const x of[-1,1])for(const y of[-1,1])bolt(k,x*.077,y*.044,.007,.005)
      })
    });
    dash(k,s*.98,DR,SY,ST,()=>{within(k,k.m(0,.035,.0),()=>gauge(k,.062,s>0?TEA:COR,11));k.fine(()=>{for(let i=0;i<3;i++)knob(k,-.04+i*.04,-.075,.011,i==1?COR:DRK,i-.6)})});
    dash(k,s*.96,.572,-.158,DT,()=>{
      k.cy(.034,.036,.012,0,0,.004,YEL,0,28,PI/2);
      k.cy(.024,.027,.02,0,0,.014,s>0?RED:'#5dff8a',s>0?.25:.5,24,PI/2);
      k.fine(()=>{for(let i=0;i<8;i++)k.add(new T.BoxGeometry(.012,.004,.002),BLK,0,new T.Matrix4().makeRotationZ(i*PI/4).multiply(k.m(.03,0,.011)),0)})
    })}
  dash(k,0,.572,-.158,DT,()=>{
    pad(k,.13,.1,.014,.012,0,0,0,STL,2);
    within(k,k.m(0,.004,.01),()=>{k.add(new T.SphereGeometry(.026,20,12),COR,0,k.m(0,0,0),K.PAINT);ringZ(k,.029,.005,0,0,.002,GRY,2,0,24,6)});
    k.fine(()=>{button(k,-.047,.0,.02,.055,TEA,1);button(k,.047,.0,.02,.055,CRM,0)})
  });
  // Top of the dash: compass housing, a cup, a pinned photo, radio handset
  within(k,k.m(0,.176,EYE[2]+.8),()=>{
    k.la([[0,-.02],[.058,-.02],[.062,0],[.05,.014],[.034,.02]],0,0,0,DRK,0,28,2);
    k.to(.05,.0045,0,.055,0,GRY,0,PI/2,0,TAU,36);
    k.to(.05,.0035,0,.055,0,GRY,0,0,0,TAU,36)
  });
  k.fine(()=>{
    dash(k,.8,.83,.15,0,()=>{
      k.la([[0,-.01],[.05,-.008],[.052,.004],[.044,.008]],0,0,0,DRK,0,24,2);
      k.la([[.0,-.003],[.034,0],[.037,.02],[.038,.085],[.034,.088],[.033,.02],[0,.012]],0,0,0,WHT,0,28,0);
      k.la([[0,.068],[.034,.068]].reverse(),0,0,0,'#4a2a17',0,20,0);
      k.to(.022,.006,.048,.045,0,WHT,0,0,0,TAU,20);
      k.to(.0375,.003,0,.028,0,COR,0,PI/2,0,TAU,28)
    });
    dash(k,-.99,.8,.215,.2,()=>{
      pad(k,.1,.075,.004,.001,0,0,0,WHT,0,0,0,.05);
      k.add(new T.PlaneGeometry(.088,.05),(x,y)=>y<-.008?'#e8c98c':x*x+(y-.012)**2<.00012?'#ffd58a':'#3aa9c4',.35,k.m(0,.006,.0028,0,0,.05),0);
      k.sp(.006,0,.036,.004,COR,0,1,1,1,8)
    });
    dash(k,-.36,.86,.13,1.35,()=>{for(let i=-3;i<4;i++)pad(k,.012,.075,.006,.003,i*.021,0,0,BLK,0)});dash(k,.36,.86,.13,1.35,()=>{for(let i=-3;i<4;i++)pad(k,.012,.075,.006,.003,i*.021,0,0,BLK,0)});
    dash(k,.2,.69,.181,.35,()=>text(k,name,.09,0,.012,.012,'#ffffff','#1a5166'))});

  /* Steering column (the wheel itself moves, see parts) */
  k.st([0,-.3,1.42],[0,-.155,1.31],.04,DRK,16);k.fine(()=>{for(let i=0;i<4;i++)k.add(new T.TorusGeometry(.043,.007,6,20),BLK,0,k.m(0,-.285+i*.022,1.385-i*.022,-PI/4),K.RUB)});

}
function chair(k){
  /* Pilot's seat */
  k.cy(.05,.06,.26,0,-.57,.6,STL,0,20);k.cy(.17,.2,.03,0,FLOOR+.02,.6,DRK,0,28);pad(k,.46,.05,.44,.02,0,-.44,.66,WHT,K.PAINT);
  pad(k,.43,.1,.42,.05,0,-.385,.67,LEA,K.FAB);for(const s of[-1,1])pad(k,.09,.11,.4,.045,s*.2,-.36,.67,'#a94f2c',K.FAB,0,0,s*.25);
  within(k,k.m(0,-.05,.41,-.14),()=>{
    pad(k,.46,.66,.05,.03,0,0,-.05,WHT,K.PAINT);
    pad(k,.36,.6,.09,.045,0,0,0,LEA,K.FAB);
    for(const s of[-1,1])pad(k,.09,.56,.13,.045,s*.19,-.01,.02,'#a94f2c',K.FAB,0,-s*.3);
    pad(k,.27,.17,.09,.045,0,.43,.0,LEA,K.FAB);
    for(const s of[-1,1])k.st([s*.07,.3,-.02],[s*.07,.38,-.01],.01,STL,8);
    k.fine(()=>{
      for(let i=0;i<5;i++)pad(k,.3,.006,.012,.003,0,-.2+i*.1,.043,'#8c3f22',K.FAB);
      for(const s of[-1,1]){pad(k,.045,.56,.012,.005,s*.1,.02,.052,DRK,K.FAB);pad(k,.05,.05,.02,.006,s*.1,.1,.058,STL,2)}
      pad(k,.2,.04,.015,.006,0,.2,-.082,DRK,0)
    })
  });

}

function cockpit(k){
  k.indoor=true;const hol=PORT.map(p=>({...p,r:p.r+.005})),zb=-1.02,zf=.8;
  // Inner walls: quilted cream above, petrol panels below
  skin(k,HULL,{z0:zb,z1:zf,nz:40,na:40,a0:-1.25,a1:1.25,off:-.055,flip:1,holes:hol},CRM,K.WALL);
  for(const s of[-1,1]){skin(k,HULL,{z0:zb,z1:zf,nz:44,na:22,a0:s>0?1.25:-1.78,a1:s>0?1.78:-1.25,off:-.055,flip:1,holes:hol},CRM,K.WALL);
  skin(k,HULL,{z0:zb,z1:zf,nz:26,na:16,a0:s>0?1.78:-2.6,a1:s>0?2.6:-1.78,off:-.055,flip:1},PET,K.WALL);
    tube(k,Array.from({length:16},(_,i)=>HULL.pt(mix(zb,zf,i/15),s*1.78,-.065)),.02,WOOD,K.WOOD,0,false,1,8);
    tube(k,Array.from({length:16},(_,i)=>HULL.pt(mix(zb+.05,.68,i/15),s*.52,-.075)),.013,WARM,5,.95,false,1,8);
    tube(k,Array.from({length:16},(_,i)=>HULL.pt(mix(zb+.02,.71,i/15),s*.52,-.06)),.028,WHT,0,0,false,1,8)}
  // Frames, with lightening holes
  for(const z of[.34,-.46]){
    const P=Array.from({length:40},(_,i)=>HULL.pt(z,mix(-2.35,2.35,i/39),-.08));
    tube(k,P,.03,WHT,0,0,false,1,8);
    k.fine(()=>{for(let i=0;i<13;i++){const a=mix(-1.6,1.6,i/12);on(k,HULL,z,a,-.112,()=>{k.cy(.011,.011,.006,0,0,0,DRK,0,10,PI/2)})}})
  }
  for(const p of PORT)on(k,HULL,p.z,p.a,-.055,()=>{
    const r=p.r;
    turn(k,[[r-.03,-.035],[r+.06,-.03],[r+.075,-.012],[r+.07,.012],[r-.03,.02],[r-.035,-.01],[r-.03,-.035]],0,0,0,WHT,0,44);
    ringZ(k,r-.022,.012,0,0,-.03,LEA,K.FAB,0,40,6);
    k.fine(()=>{for(let i=0;i<10;i++){const a=i/10*TAU;k.add(new T.SphereGeometry(.009,7,5),STL,0,k.m(S(a)*(r+.032),C(a)*(r+.032),-.034),2)}})
  });
  turn(k,[[1.0,.13],[.985,.1],[.96,.02],[.965,-.06],[1.0,-.1]],0,BUB.y,.78,WHT,0,72);turn(k,[[.968,.045],[.957,.03],[.957,-.01],[.968,-.025]],0,BUB.y,.78,LEA,K.FAB,72);
  k.fine(()=>{for(let i=0;i<28;i++){const a=(i+.5)/28*TAU;k.add(new T.SphereGeometry(.008,7,5),STL,0,k.m(S(a)*.968,BUB.y+C(a)*.968,.835),2)}});

  // Floor
  const fl=[];for(let i=0;i<=14;i++){const z=mix(zb,.84,i/14),[w,h,y]=HULL.at(Math.min(z,.76));fl.push([(w-.055)*Math.sqrt(Math.max(0,1-((FLOOR-y)/(h-.055))**2)),z])}
  {
    const s=new T.Shape;
    fl.forEach(([x,z],i)=>i?s.lineTo(x,-z):s.moveTo(x,-z));
    s.lineTo(.36,-1.5);
    s.lineTo(.3,-1.62);
    s.lineTo(-.3,-1.62);
    s.lineTo(-.36,-1.5);
    [...fl].reverse().forEach(([x,z])=>s.lineTo(-x,-z));
    k.add(new T.ExtrudeGeometry(s,{depth:.045,bevelEnabled:false}).rotateX(-PI/2),'#39515a',0,k.m(0,FLOOR-.045,0),0)
  }
  pad(k,.62,.018,1.3,.008,0,FLOOR+.008,-.22,'#22343c',K.RUB);pad(k,.5,.018,.52,.008,0,FLOOR+.008,1.26,'#22343c',K.RUB);
  for(const s of[-1,1]){k.bx(.012,.012,1.26,s*.335,FLOOR+.006,-.22,TEA,1);k.st([s*.33,FLOOR-.0,1.52],[s*.31,FLOOR,1.6],.012,YEL,8)}k.st([-.31,FLOOR,1.61],[.31,FLOOR,1.61],.014,YEL,8);
  k.fine(()=>{
    for(const s of[-1,1]){
      within(k,k.m(s*.13,FLOOR+.09,1.42,-.75),()=>{pad(k,.11,.17,.02,.01,0,0,0,STL,2);for(let i=0;i<5;i++)pad(k,.095,.012,.014,.004,0,-.06+i*.03,-.014,BLK,K.RUB)});
      k.st([s*.13,FLOOR+.07,1.46],[s*.13,FLOOR+.01,1.56],.014,STL,8)
    }
  });

  helm(k);

  /* Side consoles either side of the seat */
  for(const s of[-1,1]){pad(k,.24,.2,.86,.035,s*.58,-.36,.42,WHT,K.PAINT);
  pad(k,.2,.02,.8,.008,s*.58,-.255,.42,'#2a424c',0);
  pad(k,.18,.3,.7,.03,s*.6,-.58,.42,PET,K.PAINT);
  pad(k,.13,.05,.34,.024,s*.55,-.232,.2,LEA,K.FAB);
    within(k,k.m(s*.58,-.243,.62,-PI/2,0,PI),()=>k.fine(()=>{
      if(s<0){
        pad(k,.1,.17,.008,.004,0,-.02,0,STL,2);
        pad(k,.012,.13,.01,.003,0,-.02,.002,BLK,0);
        for(let i=0;i<7;i++)k.bx(.02,.003,.002,.03,-.08+i*.02,.005,i==3?COR:WHT,.7);
        for(let i=0;i<3;i++)button(k,-.03+i*.03,.105,.02,.02,[TEA,COR,CRM][i],i<1)
      }else{
        for(let i=0;i<3;i++)for(let j=0;j<4;j++)button(k,-.045+i*.045,-.07+j*.034,.03,.02,[CRM,TEA,CRM,AMB,CRM][(i*2+j)%5],(i+j*2)%5==1);
        for(let i=0;i<4;i++)toggle(k,-.055+i*.036,.085,i%2)
      }
    }));
    k.fine(()=>{for(let i=0;i<5;i++)pad(k,.004,.012,.4,.002,s*.459,-.32-i*.025,.42,BLK,0);tube(k,[[s*.67,-.26,.78],[s*.72,-.2,.86],[s*.8,-.16,.9]],.012,BLK,K.RUB,0,false,5,8)})}
  // Radio handset with a curly cord on the left console
  k.fine(()=>{
    within(k,k.m(.68,-.2,.36,0,.15),()=>{pad(k,.045,.03,.17,.014,0,.02,0,DRK,0);pad(k,.05,.03,.045,.014,0,.0,.065,DRK,0);pad(k,.05,.03,.045,.014,0,.0,-.065,DRK,0)});
    tube(k,Array.from({length:60},(_,i)=>{const t=i/59,a=t*TAU*11;return[.68+C(a)*.013+t*.05,-.21-S(t*PI)*.09+S(a)*.013,.28-t*.2]}),.0035,BLK,0,0,false,2,5)
  });

  chair(k);

  /* Overhead panel */
  within(k,k.m(0,1.005,.56,PI/2+.32,0,0),()=>{
    pad(k,.56,.34,.06,.03,0,0,-.02,WHT,0);
    pad(k,.5,.28,.03,.015,0,0,.004,'#38545f',2);
    k.fine(()=>{
      for(let i=0;i<9;i++)toggle(k,-.2+i*.05,.095,(i*5)%3);
      for(let i=0;i<5;i++)knob(k,-.17+i*.085,.03,.016,[DRK,COR,DRK,WHT,DRK][i],i);
      for(let i=0;i<8;i++)for(let j=0;j<2;j++)button(k,-.19+i*.054,-.04-j*.035,.036,.022,[AMB,CRM,TEA,CRM,COR][(i*3+j)%5],(i+j*3)%4==0);
      for(const x of[-1,1])for(const y of[-1,1])bolt(k,x*.235,y*.125,.02,.008)
    })
  });
  for(const s of[-1,1]){
    within(k,k.m(s*.38,.93,.52),()=>{k.la([[0,.03],[.04,.028],[.05,0],[.045,-.012]].reverse(),0,0,0,STL,0,24,2);k.add(new T.SphereGeometry(.036,18,9,0,TAU,PI/2,PI/2),WARM,1,k.m(0,-.004,0))});
    k.fine(()=>{
      tube(k,[HULL.pt(.2,s*.36,-.06).toArray(),HULL.pt(.2,s*.36,-.15).toArray(),HULL.pt(-.12,s*.36,-.17).toArray(),HULL.pt(-.4,s*.36,-.15).toArray(),HULL.pt(-.4,s*.36,-.06).toArray()],.014,YEL,0,0,false,5,8)
    })
  }
  // Conduits along the ceiling
  k.fine(()=>{
    for(const[a,r,c]of[[.12,.016,STL],[.17,.011,COR],[.21,.009,TEA],[-.14,.018,STL],[-.2,.01,YEL]])tube(k,Array.from({length:12},(_,i)=>HULL.pt(mix(zb,.36,i/11),a,-.075)),r,c,2,0,false,1,8);
    for(const z of[.2,-.2,-.7])on(k,HULL,z,0,-.075,()=>pad(k,.05,.36,.0,.0,0,0,0,DRK,0))
  });

  /* Back of the cabin */
  {
    const s=new T.Shape;
    for(let i=0;i<=48;i++){const p=HULL.pt(zb+.02,i/48*TAU,-.05);i?s.lineTo(p.x,p.y):s.moveTo(p.x,p.y)}
    k.add(new T.ExtrudeGeometry(s,{depth:.03,bevelEnabled:false}),CRM,0,k.m(0,0,zb-.02),K.WALL)
  }
  within(k,k.m(0,.06,zb+.02),()=>{pad(k,.8,1.42,.05,.16,0,-.04,0,PET,K.PAINT);
  pad(k,.66,1.28,.07,.14,0,-.04,.004,WHT,K.PAINT);
  turn(k,[[.135,-.02],[.17,-.01],[.175,.03],[.15,.045],[.13,.03]],0,.26,.03,STL,2,36);
  disc(k,.135,0,.26,.045,'#0d4a5c',.35,0,28);
  k.to(.12,.014,0,-.14,.12,COR,0,0,0,TAU,36);
  for(let i=0;i<4;i++)k.st([0,-.14,.12],[S(i*PI/2+.4)*.12,-.14+C(i*PI/2+.4)*.12,.12],.009,COR,8);
  k.cy(.024,.03,.1,0,-.14,.08,STL,0,16,PI/2);
    k.fine(()=>{
      for(const s of[-1,1])for(const y of[-.5,.42])pad(k,.09,.05,.05,.014,s*.35,y,.035,STL,2);
      for(let i=0;i<14;i++){const a=i/14*TAU;bolt(k,S(a)*.152,.26+C(a)*.152,.076,.009,GRY)}
      for(let i=0;i<4;i++)pad(k,.4,.012,.012,.004,0,-.42-i*.035,.04,BLK,0)
    });
    text(k,'ENGINE',.2,0,.52,.046,'#ffffff','#d2461f')});
  // Lockers and a small bench either side
  for(const s of[-1,1]){pad(k,.34,.36,.72,.04,s*.6,-.55,-.6,WHT,K.PAINT);
  pad(k,.33,.09,.7,.04,s*.6,-.335,-.6,s>0?'#2c8f88':LEA,K.FAB);
  k.fine(()=>{for(const z of[-.78,-.42]){pad(k,.012,.24,.3,.005,s*.428,-.57,z,CRM,0);pad(k,.02,.02,.1,.006,s*.418,-.5,z,COR,0)}});
    within(k,k.m(s*.66,.53,-.76,0,-s*PI/2,0),()=>{pad(k,.42,.22,.2,.03,0,0,0,WHT,K.PAINT);k.fine(()=>{pad(k,.38,.18,.012,.012,0,0,.1,CRM,0);pad(k,.09,.018,.022,.006,0,-.06,.11,s>0?TEA:COR,0)})})}
  k.fine(()=>{ // things people keep in a submarine
    within(k,k.m(-.66,-.02,-.46),()=>{for(const z of[-.06,.06]){}});
    within(k,k.m(.83,-.02,-.46),()=>{
      k.cap(.048,.24,-.05,0,0,RED,0);
      k.cy(.018,.026,.05,-.05,.19,0,DRK,0,12);
      tube(k,[[-.05,.2,0],[-.09,.19,.02],[-.1,.08,.04]],.009,BLK,K.RUB,0,false,5,7);
      k.to(.05,.006,-.05,.05,0,STL,0,PI/2,0,TAU,22);
      k.to(.05,.006,-.05,-.08,0,STL,0,PI/2,0,TAU,22)
    });
    for(const d of[0,.11])within(k,k.m(-.81,-.02,-.5+d),()=>{k.cap(.045,.3,.02,0,0,YEL,0);k.cy(.014,.02,.05,.02,.225,0,STL,0,10);k.to(.047,.006,.02,.06,0,DRK,0,PI/2,0,TAU,22)});
    within(k,k.m(-.62,-.27,-.62),()=>{for(let i=0;i<5;i++)pad(k,.13,.022+.006*(i%2),.18,.005,i%2*.01,.02+i*.028,0,[COR,PET,YEL,TEA,CRM][i],0,0,i*.2)});
    k.cy(.06,.045,.1,.62,-.24,-.86,COR,0,20);k.plant(.62,-.2,-.86,.36,'#4aa353');
    pad(k,.2,.13,.09,.02,.6,-.23,-.5,WHT,0);pad(k,.022,.07,.004,.001,.6,-.23,-.453,RED,0);pad(k,.07,.022,.004,.001,.6,-.23,-.453,RED,0)});
}

/* ---------- Pilot, for when you look from outside ---------- */
function pilot(k,o={}){k.indoor=!o.wet;const su=o.suit||COR,g=DRK,h=o.hands||[0,0,0];
  within(k,k.m(0,-.32,.62),()=>{
    pad(k,.3,.2,.26,.09,0,.05,0,PET,K.FAB);
    within(k,k.m(0,.28,-.03,-.08),()=>{
      k.add(new T.CapsuleGeometry(.155,.24,8,24),su,0,k.m(0,.02,0,0,0,0,1.12,1,.8),K.FAB);
      pad(k,.2,.16,.035,.015,0,.06,.125,DRK,K.RUB);
      k.bx(.05,.012,.01,-.05,.09,.146,TEA,1);
      k.bx(.03,.012,.01,.05,.09,.146,AMB,1);
      for(const s of[-1,1])pad(k,.035,.42,.03,.01,s*.09,.05,.115,DRK,K.FAB)
    });
    k.la([[.07,.47],[.105,.49],[.11,.51],[.085,.53]],0,0,0,STL,0,28,2);
    within(k,k.m(0,.64,.02),()=>{
      k.add(new T.SphereGeometry(.105,24,18),'#e0a57c',0,k.m(0,0,0,0,0,0,.92,1.08,.98),0);
      k.add(new T.SphereGeometry(.112,24,14,0,TAU,0,1.45),'#5a3420',0,k.m(0,.012,-.014,-.35),0);
      for(const s of[-1,1]){
        k.sp(.013,s*.037,.012,.093,'#1b2a30',0,1,1.2,.6,10);
        k.sp(.02,s*.1,0,0,'#d6976d',0,.6,1,1,8);
        k.cy(.034,.034,.03,s*.108,.0,0,DRK,0,20,0,0,PI/2);
        k.cy(.024,.024,.034,s*.11,.0,0,TEA,.8,16,0,0,PI/2)
      }
      k.to(.114,.01,0,.0,-.005,DRK,0,0,0,PI,28);
      k.sp(.014,0,-.018,.104,'#d6976d',0,.9,1,1,8);
      k.to(.026,.004,0,-.034,.09,'#8c4a35',0,.1,0,PI,12);
    });
    if(o.wet)within(k,k.m(0,.3,-.17),()=>{
      for(const s of[-1,1]){k.cap(.062,.3,s*.07,0,0,YEL,0);k.cy(.02,.03,.05,s*.07,.24,0,STL,0,12);for(const y of[-.1,.1])k.to(.066,.007,s*.07,y,0,DRK,0,PI/2,0,TAU,20)}
      tube(k,[[0,.25,0],[-.16,.32,.08],[-.13,.3,.26],[-.02,.27,.3]],.012,BLK,K.RUB,0,false,5,7)
    }),within(k,k.m(0,.645,.105),()=>{
      pad(k,.15,.075,.05,.025,0,.012,0,BLK,K.RUB);
      pad(k,.125,.052,.02,.02,0,.012,.02,'#8fe3ee',14);
      k.cy(.028,.03,.05,0,-.045,.01,DRK,0,16,PI/2)
    });
    for(const s of[-1,1]){
      const L=(p,r,c)=>tube(k,p,r,c,K.FAB,0,false,5,12);
      L([[s*.19,.4,0],[s*.27,.24,.06],[s*(.24+h[0]*.5),.13+h[1]*.5,.24+h[2]*.5],[s*(.17+h[0]),.17+h[1],.46+h[2]]],.052,su);
      k.sp(.066,s*.185,.4,0,su,0,1,1,1,16);
      k.sp(.05,s*(.165+h[0]),.18+h[1],.5+h[2],g,0,.9,.85,1.2,14);
      L([[s*.09,.03,.06],[s*.13,.06,.3],[s*.14,.02,.44],[s*.13,-.2,.56],[s*.13,-.34,.64]],.072,PET);
      pad(k,.1,.09,.25,.035,s*.13,-.36,.72,DRK,K.RUB)
    }
  })}

/* ---------- Moving parts. an(object, time, speed, state): state is optional ---------- */
const nul={turn:0,rise:0,thr:0,heading:0,depth:0,batt:1,air:1},P=o=>o||nul;
const propeller=(k,dir)=>{
  turn(k,[[.086,-.04],[.088,.03],[.075,.1],[.045,.155],[0,.175]],0,0,0,COR,K.PAINT,28);
  for(let i=0;i<7;i++){
    const a=i/7*TAU;
    within(k,new T.Matrix4().makeRotationZ(a),()=>{
      const n=8,p=[];
      const at=(t,s)=>{
        const r=mix(.07,.248,t),tw=mix(1.05,.42,t)*dir,w=(.05+.05*S(t*PI*.8))*(t>.92?.7:1),sw=t*t*.07*dir,h=.006*(1-t*.6);
        return[V(r*C(s*w*C(tw)/r+sw),r*S(s*w*C(tw)/r+sw),s*w*S(tw)*-1),h]
      };
      for(const q of[1,-1])for(let i=0;i<n;i++)for(let j=0;j<4;j++){
        const v=(a,b)=>{const[P,h]=at(a/n,b/2-1);const e=1-(b/2-1)**2;P.z+=q*h*e;return P},Q=[v(i,j),v(i+1,j),v(i+1,j+1),v(i,j+1)];
        for(const f of q>0?[0,1,2,0,2,3]:[0,2,1,0,3,2])p.push(Q[f].x,Q[f].y,Q[f].z)
      }
      const g=new T.BufferGeometry;
      g.setAttribute('position',new T.Float32BufferAttribute(p,3));
      g.computeVertexNormals();
      smooth(g,.6);
      k.add(g,'#c9a35a',0,null,2)
    })
  }
};
const armA=(t,s,o)=>({a:-.12+.05*S(t*.7+s)-.1*P(o).thr,b:1.02+.07*S(t*.9+s*2)+.1*P(o).thr}); // shoulder and elbow
const SH=s=>[s*1.0,-.42,.89],L1=.6;
const parts=[
  ...[1,-1].map(s=>({at:[s*POD.x,POD.y,POD.z+.03],mk:k=>propeller(k,s),an:(o,t,v=0,st)=>{
    const u=o.userData,d=u.t==null?0:clamp(t-u.t,0,.1);
    u.t=t;
    u.w=mix(u.w||0,(Math.abs(v)*2.2+Math.abs(P(st).thr)*11+.35)*(v<-.2||P(st).thr<-.1?-1:1)+P(st).turn*s*-2.5,Math.min(1,d*2.5));
    o.rotation.z+=u.w*d*s
  }})),
  {at:[0,.5,-2.71],mk(k){
    foil(k,[0,-.07,0],[0,-.03,-.27],[0,.85,0],[0,.8,-.23],.055,.045,COR);
    k.fine(()=>{for(const y of[.1,.6])k.cy(.022,.022,.09,0,y,.0,STL,0,14)})
  },an:(o,t,v,st)=>o.rotation.y=mix(o.rotation.y,-P(st).turn*.5+S(t*.6)*.012,.08)},
  ...[1,-1].map(s=>({at:[s*POD.x,POD.y,-2.43],mk(k){
    foil(k,[-.27,0,.05],[-.27,0,-.13],[.27,0,.05],[.27,0,-.13],.034,.034,COR);
    k.cy(.012,.012,.6,0,0,.02,STL,0,10,0,0,PI/2)
  },an:(o,t,v,st)=>o.rotation.x=mix(o.rotation.x,P(st).rise*.5+S(t*.8+s)*.02,.08)})),
  // Upper arms
  ...[1,-1].map(s=>({at:SH(s),mk(k){
    pad(k,.075,.095,L1,.03,0,0,L1/2,WHT,K.PAINT);
    pad(k,.08,.045,L1*.6,.018,0,0,L1*.45,COR,K.PAINT);
    k.cy(.066,.066,.12,0,0,L1,STL,0,22,0,0,PI/2);
    k.cy(.035,.035,.135,0,0,L1,COR,0,18,0,0,PI/2);
    k.fine(()=>{k.st([0,.072,.08],[0,.085,.34],.02,DRK,12);k.st([0,.085,.3],[0,.07,L1-.03],.011,GRY,10);tube(k,[[s*.045,-.03,.02],[s*.062,-.07,.25],[s*.05,-.03,L1-.03]],.011,BLK,K.RUB,0,false,5,8)})
  },an:(o,t,v,st)=>o.rotation.x=armA(t,s,st).a})),
  // Forearms with a gripper on one side and a cutter lamp on the other
  ...[1,-1].map(s=>({at:SH(s),mk(k){pad(k,.06,.075,.44,.025,0,0,.24,PET,K.PAINT);
  turn(k,[[.03,-.06],[.052,-.05],[.056,.03],[.04,.05]],0,0,.48,STL,2,26);
  k.fine(()=>{k.st([0,-.058,.08],[0,-.058,.36],.013,GRY,10);for(let i=0;i<3;i++)pad(k,.063,.08,.012,.005,0,0,.14+i*.09,YEL,0)});
    if(s>0)for(let i=0;i<3;i++){
      const a=i/3*TAU;
      within(k,new T.Matrix4().makeRotationZ(a),()=>{
        tube(k,[[0,.03,.52],[0,.085,.58],[0,.09,.66],[0,.035,.74]],.016,GRY,2,0,false,5,10);
        k.sp(.02,0,.036,.735,BLK,0,1,1,1,10);
        k.cy(.017,.017,.05,0,.036,.53,COR,0,12,0,0,PI/2)
      })
    }
    else{
      turn(k,[[.03,.0],[.045,.02],[.045,.13],[.036,.15]],0,0,.52,DRK,2,24);
      disc(k,.034,0,0,.672,TEA,1,5,18);
      for(let i=0;i<3;i++){const a=i/3*TAU;k.st([S(a)*.046,C(a)*.046,.56],[S(a)*.026,C(a)*.026,.75],.007,STL,8)}
      k.sp(.014,0,0,.752,TEA,1,1,1,1,10)
    }},
    an:(o,t,v,st)=>{const{a,b}=armA(t,s,st),h=SH(s);o.position.set(h[0],h[1]-S(a)*L1,h[2]+C(a)*L1);o.rotation.x=a-b*.55}})),
  // Camera eye under the chin
  {at:[0,-1.06,.78],mk(k){
    k.cy(.05,.06,.07,0,.05,0,STL,0,20);
    k.sp(.075,0,-.02,0,WHT,0,1,1,1,22);
    turn(k,[[.03,.04],[.046,.05],[.046,.09],[.034,.095]],0,-.02,0,DRK,2,24);
    disc(k,.034,0,-.02,.085,'#0a2630',.1,0,20);
    k.sp(.008,.03,.03,.05,RED,1,1,1,1,8)
  },an:(o,t)=>{
    o.rotation.y=S(t*.35)*.8;
    o.rotation.x=.25+S(t*.5)*.15
  }},
  /* cabin */
  {in:1,at:[0,-.145,1.3],mk(k){
    k.indoor=true;
    within(k,k.m(0,0,0,.35,PI),()=>{
      pad(k,.12,.085,.05,.025,0,0,0,DRK,0);
      disc(k,.024,0,0,.028,COR,0,K.PAINT);
      ringZ(k,.026,.004,0,0,.027,GRY,2,0,24,6);
      for(const s of[-1,1]){
        tube(k,[[s*.05,0,0],[s*.12,-.01,.0],[s*.165,.03,.005],[s*.172,.1,.0],[s*.15,.155,-.005]],.0165,BLK,K.RUB,0,false,6,12);
        tube(k,[[s*.167,.045,.004],[s*.172,.1,.0],[s*.156,.142,-.004]],.02,LEA,K.FAB,0,false,5,12);
        k.fine(()=>{
          k.cy(.008,.008,.01,s*.148,.157,.012,s>0?TEA:COR,.9,12,PI/2);
          pad(k,.03,.016,.012,.004,s*.085,.0,.02,STL,2);
          for(let i=0;i<3;i++)k.cy(.0045,.0045,.004,s*.085+(i-1)*.009,0,.028,[TEA,WHT,COR][i],.7,8,PI/2)
        })
      }
    })
  },an:(o,t,v,st)=>{
    o.rotation.z=mix(o.rotation.z,-P(st).turn*.75,.14);
    o.position.y=mix(o.position.y,-.145+P(st).rise*.022,.1);
    o.position.z=mix(o.position.z,1.3+P(st).thr*.02,.1)
  }},
  {in:1,at:[-.58,-.25,.64],mk(k){
    k.indoor=true;
    k.st([0,0,0],[0,.11,0],.008,STL,10);
    within(k,k.m(0,.125,0),()=>{pad(k,.075,.034,.036,.015,0,0,0,LEA,K.FAB);k.cy(.008,.008,.006,.03,.018,0,RED,.8,10)})
  },an:(o,t,v,st)=>o.rotation.x=mix(o.rotation.x,P(st).thr*.42,.08)},
  {in:1,at:[0,.231,EYE[2]+.8],mk(k){
    k.indoor=true;
    k.add(new T.SphereGeometry(.041,24,16),(x,y)=>Math.abs(y)<.0125?'#081a21':y>0?'#1a5166':'#b9462a',.12,null,K.PAINT);
    for(let i=0;i<24;i++){const a=i/24*TAU;k.add(new T.BoxGeometry(.0015,i%6?.007:.013,.001),i==0?COR:WHT,.8,k.m(S(a)*.0412,0,C(a)*.0412,0,a),0)}
  },an:(o,t,v,st)=>{
    o.rotation.y=-P(st).heading;
    o.rotation.z=S(t*1.1)*.03
  }},
  // Gauge needles: speed on one side, charge on the other
  ...[1,-1].map(s=>({in:1,at:(()=>{
    const m=new T.Object3D;
    const k={o:new T.Matrix4};
    let p;
    dash(k,s*.98,DR,SY,ST,()=>{p=V(0,.035,.007).applyMatrix4(k.o)});
    return p.toArray()
  })(),mk(k){
    k.indoor=true;
    k.add(new T.BoxGeometry(.005,.052,.003),COR,.6,k.m(0,.02,0),0);
    k.cy(.009,.009,.006,0,0,0,DRK,0,14,PI/2)
  },an:(o,t,v=0,st)=>{
    const u=o.userData,x=mix(-2.2,2.2,s>0?clamp(Math.abs(v)/(P(st).top||8),0,1):P(st).batt);
    u.x=mix(u.x??x,x,.08);
    o.rotation.set(0,0,0);
    o.quaternion.setFromEuler(new T.Euler(0,s*.98,0)).multiply(new T.Quaternion().setFromEuler(new T.Euler(0,PI,0))).multiply(new T.Quaternion().setFromEuler(new T.Euler(-ST,0,0))).multiply(new T.Quaternion().setFromEuler(new T.Euler(0,0,-u.x-S(t*9)*.006)))
  }})),
  // A little diver on a spring
  {in:1,at:[S(-.62)*.84,.142,EYE[2]+C(-.62)*.84],mk(k){
    k.indoor=true;
    k.cy(.03,.034,.012,0,0,0,DRK,0,22);
    tube(k,Array.from({length:30},(_,i)=>[C(i*.9)*.009,.006+i*.0011,S(i*.9)*.009]),.0016,GRY,2,0,false,2,5);
    const m=k.m(0,.036,0,0,2.55,0,.085,.085,.085);
    within(k,m,()=>MODELS.figure(k,COR))
  },an:(o,t,v,st)=>{
    o.rotation.z=S(t*3.1)*.05-P(st).turn*.22;
    o.rotation.x=C(t*2.6)*.05-P(st).thr*.12
  }},
];

/* ---------- Live screens. s: {speed,thr,turn,rise,depth,floor,heading,pitch,roll,batt,air,lights,x,z,y,ground(x,z),marks:[{x,z,name}]} ---------- */
const F=(x,w,px)=>x.font=`${w} ${px}px Saira,"Arial Narrow",Arial,sans-serif`,INK='#c9fff6',DIM='#3f8f91';
const draw={
 map(x,W,H,s,t){ // sonar: dots of seafloor ahead, nose up
  const cx=W/2,cy=H*.7,sc=5.2,ch=C(s.heading),sh=S(s.heading),sweep=(t*46)%(H*1.05);
  for(let j=0;j<27;j++)for(let i=0;i<43;i++){
    const px=8+i*14.9,py=8+j*14.1,rx=-(px-cx)/sc,rz=(cy-py)/sc,wx=s.x+rx*ch+rz*sh,wz=s.z-rx*sh+rz*ch,d=s.y-s.ground(wx,wz),q=clamp(1-d/34,0,1),dist=Math.hypot(px-cx,py-cy),a=.35+.65*Math.exp(-(((sweep-dist)%(H*1.05)+H*1.05)%(H*1.05))/150);
    const e=((-d+200)%3)/3;
    x.globalAlpha=a*(e<.24?1:.62);
    x.fillStyle=d<1.6?'#ff7a4a':d<3.6?'#ffd27a':d<7?'#7dffe6':d<14?'#2fb7b4':'#1f6f86';
    const r=(e<.24?4.6:2)+q*q*4.4;
    x.fillRect(px-r/2,py-r/2,r,r)
  }
  x.globalAlpha=1;
  x.strokeStyle='rgba(140,255,240,.28)';
  x.lineWidth=1.5;
  for(const r of[10,20,30]){x.beginPath();x.arc(cx,cy,r*sc,0,TAU);x.stroke()}
  x.strokeStyle='rgba(170,255,245,.7)';
  x.lineWidth=3;
  x.beginPath();
  x.arc(cx,cy,sweep,-PI*.96,-PI*.04);
  x.stroke();
  F(x,600,21);
  x.textAlign='center';
  for(const m of s.marks||[]){
    const dx=m.x-s.x,dz=m.z-s.z;
    let u=-(dx*ch-dz*sh)*sc,v=-(dx*sh+dz*ch)*sc;
    const l=Math.max(1,Math.abs(u)/(W/2-46),v<0?-v/(cy-34):v/(H-cy-26));
    u/=l;
    v/=l;
    x.globalAlpha=l>1?.75:1;
    x.fillStyle='#ffd27a';
    x.beginPath();
    x.moveTo(cx+u,cy+v-8);
    x.lineTo(cx+u+7,cy+v);
    x.lineTo(cx+u,cy+v+8);
    x.lineTo(cx+u-7,cy+v);
    x.fill();
    if(l>1.35){x.globalAlpha=1;continue}
    x.fillStyle='#04161c';
    x.globalAlpha=.6;
    const w=x.measureText(m.name).width+10;
    x.fillRect(cx+u-w/2,cy+v+9,w,22);
    x.globalAlpha=1;
    x.fillStyle='#ffe6b0';
    x.fillText(m.name,cx+u,cy+v+27)
  }
  x.globalAlpha=1;x.fillStyle='#fff';x.beginPath();x.moveTo(cx,cy-17);x.lineTo(cx+11,cy+13);x.lineTo(cx,cy+7);x.lineTo(cx-11,cy+13);x.fill();
  const hd=((540-s.heading*180/PI)%360+360)%360;
  x.fillStyle='rgba(4,22,28,.8)';
  x.fillRect(cx-62,0,124,38);
  x.fillStyle=INK;
  F(x,700,30);
  x.fillText(String(Math.round(hd)%360).padStart(3,'0')+'°  '+['N','NE','E','SE','S','SW','W','NW'][Math.round(hd/45)%8],cx,29)},
 dive(x,W,H,s,t){ // depth and attitude
  x.save();
  x.beginPath();
  x.rect(0,0,W*.5,H);
  x.clip();
  x.translate(W*.25,H*.5);
  x.rotate(s.roll);
  const p=s.pitch*260;
  x.fillStyle='#14738a';
  x.fillRect(-W,-H*2+p,W*2,H*2);
  x.fillStyle='#5d4a2c';
  x.fillRect(-W,p,W*2,H*2);
  x.strokeStyle='#dffcf6';
  x.lineWidth=3;
  x.beginPath();
  x.moveTo(-W,p);
  x.lineTo(W,p);
  x.stroke();
  x.lineWidth=2;
  for(let i=-4;i<5;i++)if(i){const y=p+i*45;x.globalAlpha=.6;x.beginPath();x.moveTo(-(i%2?16:30),y);x.lineTo(i%2?16:30,y);x.stroke()}
  x.restore();
  x.strokeStyle='#ffc21f';
  x.lineWidth=5;
  x.beginPath();
  x.moveTo(W*.09,H*.5);
  x.lineTo(W*.19,H*.5);
  x.lineTo(W*.25,H*.55);
  x.lineTo(W*.31,H*.5);
  x.lineTo(W*.41,H*.5);
  x.stroke();
  x.textAlign='left';
  x.fillStyle=DIM;
  F(x,600,27);
  x.fillText('Depth',W*.56,H*.13);
  x.fillText('Below keel',W*.56,H*.6);
  x.fillStyle=INK;
  F(x,700,82);
  const d=String(depthFeet(s.depth));
  x.fillText(d,W*.55,H*.38);
  const w=x.measureText(d).width;
  F(x,600,30);
  x.fillText('ft',W*.55+w+7,H*.38);
  x.fillStyle=s.floor<3?'#ff8a5a':INK;
  F(x,700,58);
  const f=String(Math.max(0,Math.round(s.floor*FT)));
  x.fillText(f,W*.55,H*.8);
  const w2=x.measureText(f).width;
  F(x,600,28);
  x.fillText('ft',W*.55+w2+7,H*.8);
  x.fillStyle='#0f4650';
  x.fillRect(W*.56,H*.88,W*.38,10);
  x.fillStyle=s.floor<3?'#ff8a5a':'#58f0dc';
  x.fillRect(W*.56,H*.88,W*.38*clamp(s.floor/30,0,1),10)},
 ship(x,W,H,s,t){ // speed and ship state
  const cx=W*.27,cy=H*.45,R=H*.33;
  x.lineCap='round';
  x.lineWidth=16;
  x.strokeStyle='#0f4650';
  x.beginPath();
  x.arc(cx,cy,R,PI*.75,PI*2.25);
  x.stroke();
  const v=clamp(Math.abs(s.speed)/(s.top||9),0,1);
  if(v>.01){x.strokeStyle=s.speed<0?'#ffd27a':'#58f0dc';x.beginPath();x.arc(cx,cy,R,PI*.75,PI*(.75+1.5*v));x.stroke()}
  x.textAlign='center';
  x.fillStyle=INK;
  F(x,700,70);
  x.fillText((Math.abs(s.speed)*1.94).toFixed(0),cx,cy+22);
  x.fillStyle=DIM;
  F(x,600,25);
  x.fillText('knots',cx,cy+54);
  x.fillStyle=s.speed<-.15?'#ffd27a':Math.abs(s.speed)<.15?DIM:INK;F(x,600,28);x.fillText(s.speed<-.15?'Reverse':Math.abs(s.speed)<.15?'Holding':s.thr>.1?'Ahead':'Drifting',cx,H*.93);
  x.lineCap='butt';
  x.textAlign='left';
  [['Power',s.batt,'#58f0dc'],['Air',s.air,'#8fd6ff'],['Hull',s.hull??1,s.hull<.3?'#ff8a5a':'#8df0a0'],...(s.hold?[['Hold',s.hold[0]/s.hold[1],'#ffd27a',s.hold.join('/')]]:[])].forEach(([n,q,c,v],i)=>{
    const y=H*(s.hold?.1+i*.18:.13+i*.21);
    x.fillStyle=DIM;
    F(x,600,26);
    x.fillText(n,W*.57,y);
    x.textAlign='right';
    x.fillStyle=INK;
    x.fillText(v||Math.round(q*100)+'%',W*.95,y);
    x.textAlign='left';
    x.fillStyle='#0f4650';
    x.fillRect(W*.57,y+9,W*.38,13);
    x.fillStyle=c;
    x.fillRect(W*.57,y+9,W*.38*Math.min(q,1),13)
  });
  x.fillStyle=s.lights?'#ffe39a':'#0f4650';
  x.beginPath();
  x.roundRect?x.roundRect(W*.57,H*.81,W*.38,44,10):x.rect(W*.57,H*.81,W*.38,44);
  x.fill();
  x.fillStyle=s.lights?'#3a2a08':DIM;
  F(x,700,25);
  x.textAlign='center';
  x.fillText(s.lights?'Lamps on':'Lamps off',W*.76,H*.81+30)}
};

/* ---------- Handling. i: {go:-1..1, turn:-1..1, rise:-1..1, fast, aim:[yaw,pitch] or null} ---------- */
const wrap=a=>((a+PI)%TAU+TAU)%TAU-PI;
const fresh=(x,y,z,yaw=0)=>({p:V(x,y,z),v:V(0,0,0),yaw,pitch:0,roll:0,wy:0,thr:0,turn:0,rise:0,speed:0});
// h: how a particular sub handles. limit is the deepest it can go, in metres (999: no limit, for the Minnow); past it the sub floats back up.
const HANDLE={top:6,fast:9,drag:.5,turn:.72,quick:1.35,push:1.3,bank:.5,tilt:.34,lift:2.3,slip:1.05,limit:999};
// how much further a sub swings by itself once nobody is steering
const coast=(s,h=HANDLE)=>s.wy/h.quick+s.turn*h.turn/2.2;
function drive(s,i,dt,h=HANDLE){const top=i.fast?h.fast:h.top;
  s.thr+=(i.go-s.thr)*Math.min(1,dt*h.push);
  let tn=i.turn,pt=i.rise*h.tilt;
  if(i.aim){
    const d=wrap(i.aim[0]-s.yaw-coast(s,h));
    tn=clamp(tn+clamp(d*2,-1,1)*Math.min(1,Math.abs(s.thr)*1.4),-1,1);
    if(!i.rise)pt=clamp(i.aim[1],-.62,.62)*Math.min(1,Math.abs(s.thr)*1.4)*(s.thr<0?0:1)
  }
  s.turn+=(tn-s.turn)*Math.min(1,dt*2.2);s.rise+=(clamp(i.rise+(i.aim?pt*1.2:0),-1,1)-s.rise)*Math.min(1,dt*2);
  s.wy+=(s.turn*h.turn-s.wy)*Math.min(1,dt*h.quick);s.yaw+=s.wy*dt;s.pitch+=(pt-s.pitch)*Math.min(1,dt*1.05);
  const f=V(S(s.yaw)*C(s.pitch),S(s.pitch),C(s.yaw)*C(s.pitch)),fw=s.v.dot(f);const side=s.v.clone().addScaledVector(f,-fw);
  const drag=h.drag,push=top*drag*(s.thr<0?.45:1);
  let nf=fw+(s.thr*push-fw*drag)*dt;
  side.multiplyScalar(Math.exp(-dt*h.slip));
  side.y+=i.rise*h.lift*dt;
  s.v.copy(f).multiplyScalar(nf).add(side);
  s.p.addScaledVector(s.v,dt);
  s.speed=nf;
  const lo=62-h.limit,over=lo-s.p.y;s.deep=clamp((over+2.5)/4,0,1);if(over>0){s.v.y+=(over*1.6-s.v.y*1.2)*dt;s.p.y+=over*Math.min(1,dt*.35)}
  s.roll+=(-s.wy*(.24*h.bank+h.bank*clamp(Math.abs(nf)/6,0,1))-s.roll)*Math.min(1,dt*1.7);return s}

/* ---------- Everything together ----------
   build(kit) is the game's own "Kit to Group" step, for example k=>build(bakeKit(k)).
   const sub=PLAYERSUB.make(build); scene.add(sub.g); each frame: sub.update(time, dt, state, inside) */
const LS=SCR.map(s=>({...s,m:(()=>{const k={o:new T.Matrix4};let m;dash(k,s.ang,DR,SY,ST,()=>{m=k.o.clone().multiply(new T.Matrix4().makeTranslation(0,0,.0225))});return m})()}));
const MINNOW={name:'Minnow',hull,cockpit,pilot,parts,screens:LS,lamps:LAMPS,bubble:{at:[0,BUB.y,BUB.z],r:BUB.r,cap:Math.acos(-.3)},seat:EYE,handling:HANDLE};
// d describes a sub: the same fields as MINNOW above. Parts may add off:[x,y,z] to sit in a moved group.
function assemble(d,build,o={}){const g=new T.Group,mk=f=>{
  const k=new MODELS.Kit;
  f(k);
  const m=build(k);
  g.add(m);
  return m
},H=mk(d.hull),I=mk(d.cockpit),B=mk(d.pilot),mv=d.parts.map(p=>{
  const m=mk(p.mk);
  m.position.set(...p.at);
  if(p.off){const w=new T.Group;w.position.set(...p.off);w.add(m);g.add(w)}
  return[m,p]
}),shine=[];
  const scr=d.screens.map(s=>{
    const q=o.small?.75:1,c=document.createElement('canvas');
    c.width=s.px[0]*q;
    c.height=s.px[1]*q;
    const x=c.getContext('2d'),t=new T.CanvasTexture(c);
    t.colorSpace=T.SRGBColorSpace;
    t.anisotropy=4;
    t.generateMipmaps=false;
    t.minFilter=T.LinearFilter;
    const m=new T.Mesh(new T.PlaneGeometry(s.w,s.h),new T.MeshBasicMaterial({map:t,fog:false}));
    m.material.color.setScalar(1.08);
    m.applyMatrix4(s.m);
    g.add(m);
    return{s,c,x,t,q}
  });
  // Headlight beams: soft cones that fade with distance
  const bm=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,uniforms:{a:{value:0},c:{value:new T.Color('#d9fff2')}},vertexShader:'varying vec3 n,w;varying float z;void main(){z=position.z;n=normalize(normalMatrix*normal);vec4 p=modelViewMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*p;}',fragmentShader:'uniform float a;uniform vec3 c;varying vec3 n,w;varying float z;void main(){float e=abs(dot(normalize(n),normalize(w)));float q=z/15.;gl_FragColor=vec4(c*a*pow(e,2.2)*pow(max(0.,1.-q),2.)*smoothstep(0.,.02,q)*smoothstep(.3,2.5,-w.z),1.);}'});
  const cone=new T.CylinderGeometry(4.3,.1,15,40,1,true).translate(0,7.5,0).rotateX(PI/2);
  const Z=d.beam||1;
  d.lamps.forEach((L,i)=>{
    const m=new T.Mesh(cone,bm);
    m.position.set(...L.at);
    m.quaternion.setFromUnitVectors(V(0,0,1),V(...L.to).normalize());
    m.scale.set((i<2?1:.8)*Z,(i<2?1:.8)*Z,(i<2?1:.7)*Z);
    m.renderOrder=4;
    m.frustumCulled=false;
    g.add(m);
    shine.push(m)
  });
  const sh=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{a:{value:1}},vertexShader:'varying vec3 n,w;void main(){n=normalize(mat3(modelMatrix)*normal);vec4 p=modelMatrix*vec4(position,1.);w=p.xyz-cameraPosition;gl_Position=projectionMatrix*viewMatrix*p;}',fragmentShader:'uniform float a;varying vec3 n,w;void main(){vec3 N=normalize(n),V=normalize(w),r=reflect(V,N);float f=pow(1.-abs(dot(N,V)),3.2);float sun=pow(max(0.,dot(r,normalize(vec3(.4,.85,.3)))),90.)*2.2+pow(max(0.,dot(r,normalize(vec3(.4,.85,.3)))),9.)*.1;float sky=smoothstep(.35,.95,r.y)*.13;gl_FragColor=vec4((vec3(.45,.95,1.)*(f*.5+sky)+vec3(1.,.97,.88)*sun)*a,1.);}'});
  const bw=d.bubble,bub=new T.Mesh(bw?new T.SphereGeometry(bw.r+.004,72,44,0,TAU,0,bw.cap).rotateX(bw.up?0:PI/2):new T.BufferGeometry,sh);
  if(bw)bub.position.set(...bw.at);
  bub.renderOrder=3;
  g.add(bub);
  const fm=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{a:bm.uniforms.a},vertexShader:'varying vec2 u;varying float f;void main(){u=uv*2.-1.;vec4 p=modelViewMatrix*vec4(0.,0.,0.,1.);vec3 d=normalize((modelViewMatrix*vec4(0.,0.,1.,0.)).xyz);f=pow(max(0.,dot(d,-normalize(p.xyz))),2.);p.xyz-=normalize(p.xyz)*.1;p.xy+=position.xy;gl_Position=projectionMatrix*p;}',fragmentShader:'uniform float a;varying vec2 u;varying float f;void main(){float r=length(u);gl_FragColor=vec4(vec3(1.,.95,.78)*a*f*5.*(pow(max(0.,1.-r),3.)+.6*pow(max(0.,1.-r*3.),2.)),1.);}'});
  d.lamps.forEach((L,i)=>{
    const m=new T.Mesh(new T.PlaneGeometry(L.f||1.7,L.f||1.7),fm);
    m.position.set(...L.at).addScaledVector(V(...L.to).normalize(),.13);
    m.quaternion.setFromUnitVectors(V(0,0,1),V(...L.to).normalize());
    m.renderOrder=5;
    m.frustumCulled=false;
    g.add(m);
    shine.push(m);
    m.userData.flare=1
  });
  g.rotation.order='YXZ';let n=0,first=true;const ex=d.extra?d.extra(g):null;
  return{d,g,hull:H,cabin:I,pilot:B,parts:mv,beam:bm.uniforms.a,sheen:sh.uniforms.a,screens:scr,
    place(s){g.position.copy(s.p);g.rotation.set(-s.pitch,s.yaw,s.roll)},
    update(t,dt,st,inside){B.visible=!inside&&!st.empty;
    H.traverse(q=>{if(q.isPoints)q.visible=!inside});
    bub.visible=!inside&&!!bw;
    for(const m of shine)if(m.userData.flare)m.visible=!inside;
    for(const[m,p]of mv){if(p.me)m.visible=!!inside;p.an(m,t,st.speed,st)}
    if(ex)ex(t,dt,st,inside);
      // one screen per call, so the cost is spread out
      const L=first?scr:(st.still||n++%3?[]:[scr[(n/3|0)%scr.length]].filter(Boolean));
      first=false;
      for(const e of L){e.x.setTransform(e.q,0,0,e.q,0,0);const[W,Hh]=e.s.px;e.x.globalAlpha=1;e.x.fillStyle='#04161c';e.x.fillRect(0,0,W,Hh);draw[e.s.id](e.x,W,Hh,st,t);e.t.needsUpdate=true}},
    redraw(){first=true}}}

const make=(build,o)=>assemble(MINNOW,build,o);

return{hull,cockpit,pilot,seat:EYE,parts,screens:SCR,draw,beams:LAMPS,drive,coast,fresh,make,assemble,MINNOW,HANDLE,paint:K,
  tools:{K,shell,skin,on,within,tube,turn,ringZ,disc,foil,smooth,pad,bolt,glowDot,text,gauge,knob,toggle,button,duct,lampAt,propeller,helm,chair,pilot,parts,LS,BLK,PAD,LEA,WOOD,WARM,LENS,EYE,FLOOR},size:{length:5.7,width:2.75,height:2.6}};
})();
