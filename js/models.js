/* Fathom City models: every building and vehicle, built from code.
   Local units: a person is about 1.2 tall. y=0 is the seafloor; legs go below it.
   k.kind: 0 paint, 1 panelled hull, 2 metal, 3 window with a room behind it, 4 hazard stripes, 5 light, 7 sand, 8 rock.
   Parts added inside k.fine(...) go in a second mesh that is only drawn up close. */
const MODELS=(()=>{
const T=THREE,PI=Math.PI,TAU=PI*2,S=Math.sin,C=Math.cos,mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
/* Outlines with round corners. Where an arc meets a straight line, rounding can leave two points a billionth of a metre apart, and a soft
   edge tears open there: the notch in the coffee table (Tyler, Jan 2 2027). So every outline in the game drops such a twin,
   and one that closes ends exactly where it began */
const points=T.Path.prototype.getPoints;
T.Path.prototype.getPoints=function(n){
  const P=points.call(this,n),twin=(a,b)=>a.distanceToSquared(b)<1e-12,L=P.filter((p,i)=>!i||!twin(p,P[i-1]));
  if(L.length>3&&twin(L[0],L.at(-1)))L[L.length-1]=L[0].clone();
  return L
};
const V=(x,y,z)=>new T.Vector3(x,y,z),hash=(x,z)=>{const s=Math.sin(x*127.1+z*311.7)*43758.5453;return s-Math.floor(s)};
const WHT='#eaf1ee',HUL='#a9b3b5',CRM='#f1e4c8',GRY='#aebfc4',STL='#8b9ca3',DRK='#23343c',PET='#1a5166',COR='#f8653c',TEA='#38ecd8',AMB='#ffc877',GRN='#4aa353',LIM='#8cc63f',PNK='#ff7fa6',YEL='#ffc21f',VIO='#a77bf0',SND='#dcc08a',RED='#ff4a3a';
const KIND={[WHT]:1,[CRM]:1,[GRY]:2,[STL]:2,'#d0a556':2,'#a9b6ba':2};
// colours already worked out, so each one is only read from its text once
const CC=new Map,rgb=c=>{if(c.isColor)return c;let k=CC.get(c);if(!k)CC.set(c,k=new T.Color(c));return k};
// a closed lathe shape that was listed from the top down
const over=p=>{
  if(p[0][0]||p.at(-1)[0])return false;
  let v=0;
  for(let i=1;i<p.length;i++){const[r,y]=p[i-1],[s,z]=p[i];v+=(z-y)*(r*r+r*s+s*s)}
  return v<0
};
class Kit{
  constructor(){this.A=this.buf();this.B=this.buf();this.cur=this.A;this.G=[];this.lamps=[];this.signs=[];this.sd=1;this.o=new T.Matrix4}
  // i lists the corners of each triangle, so corners that triangles share are stored and drawn only once
  buf(){return{p:[],n:[],c:[],m:[],u:[],i:[]}}
  fine(f){const o=this.cur;this.cur=this.B;f();this.cur=o;return this}
  at(x,y,z,ry,f){const o=this.o;this.o=o.clone().multiply(this.m(x,y,z,0,ry));f();this.o=o;return this}
  m(x,y,z,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1){return new T.Matrix4().compose(V(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz,'YXZ')),V(sx,sy,sz))}
  add(geo,c,glow=0,m,kind){
    const g=geo,f=typeof c=='function',raw=f?g.attributes.position.array.slice():0;
    g.applyMatrix4(m?this.o.clone().multiply(m):this.o);
    const P=g.attributes.position.array,N=g.attributes.normal.array,Uv=g.attributes.uv&&g.attributes.uv.array,b=this.cur,K=f?0:rgb(c),kd=kind??(glow>=.9?5:this.dk??(f?0:KIND[c]??0)),sd=this.sd=(this.sd*1.37+.71)%97;
    const v0=b.p.length/3,ix=g.index?g.index.array:null,vn=ix?ix.length:P.length/3;for(let i=0;i<vn;i++)b.i.push(v0+(ix?ix[i]:i));
    for(let i=0,j=0,u=0;i<P.length;i+=3,u+=2){
      b.p.push(P[i],P[i+1],P[i+2]);
      b.n.push(N[i],N[i+1],N[i+2]);
      let k=K;
      if(f)k=rgb(c(raw[i],raw[i+1],raw[i+2]));
      b.c.push(k.r,k.g,k.b);
      b.m.push(glow,kd,this.indoor?-1-sd:sd);
      Uv?b.u.push(Uv[u],Uv[u+1]):b.u.push(0,0)
    }
    return this}
  cy(a,b,h,x,y,z,c,g=0,n=20,rx=0,ry=0,rz=0){return this.add(new T.CylinderGeometry(a,b,h,n),c,g,this.m(x,y,z,rx,ry,rz))}
  bx(w,h,d,x,y,z,c,g=0,ry=0,rx=0,rz=0,kd){return this.add(new T.BoxGeometry(w,h,d),c,g,this.m(x,y,z,rx,ry,rz),kd)}
  rb(w,h,d,r,x,y,z,c,ry=0,g=0,kd){
    const e=Math.min(.1,h*.2,d*.2,w*.2);
    w-=2*e;
    d-=2*e;
    r=Math.min(Math.max(.02,Math.min(r,w/2-.01,d/2-.01)),w*.49,d*.49);
    const s=new T.Shape,a=w/2-r,b=d/2-r;
    s.moveTo(-a,-d/2);
    s.lineTo(a,-d/2);
    s.absarc(a,-b,r,-PI/2,0);
    s.lineTo(w/2,b);
    s.absarc(a,b,r,0,PI/2);
    s.lineTo(-a,d/2);
    s.absarc(-a,b,r,PI/2,PI);
    s.lineTo(-w/2,-b);
    s.absarc(-a,-b,r,PI,PI*1.5);
    const q=new T.ExtrudeGeometry(s,{depth:h-e*2,bevelEnabled:true,bevelSize:e,bevelThickness:e,bevelSegments:2,curveSegments:5});
    q.rotateX(PI/2).translate(0,h/2-e,0);
    return this.add(q,c,g,this.m(x,y,z,0,ry),kd)
  }
  sp(r,x,y,z,c,g=0,sx=1,sy=1,sz=1,n=18,rx=0,ry=0){return this.add(new T.SphereGeometry(r,n,Math.max(5,n*.62|0)),c,g,this.m(x,y,z,rx,ry,0,sx,sy,sz))}
  to(R,r,x,y,z,c,g=0,rx=PI/2,ry=0,arc=TAU,n=44){return this.add(new T.TorusGeometry(R,r,7,n,arc),c,g,this.m(x,y,z,rx,ry))}
  cap(r,l,x,y,z,c,g=0,rx=0,ry=0,rz=0){return this.add(new T.CapsuleGeometry(r,l,6,18),c,g,this.m(x,y,z,rx,ry,rz))}
  // turned on a lathe: [how wide, how high], from the bottom up. The other way round the outside would be see-through, so a closed shape is turned over
  la(p,x,y,z,c,g=0,n=40,kd){if(over(p))p=[...p].reverse();return this.add(new T.LatheGeometry(p.map(q=>new T.Vector2(q[0],q[1])),n),c,g,this.m(x,y,z),kd)}
  st(a,b,r,c=GRY,n=7,g=0){
    const A=V(...a),d=V(...b).sub(A),L=d.length(),q=new T.Quaternion().setFromUnitVectors(V(0,1,0),d.clone().normalize());
    return this.add(new T.CylinderGeometry(r,r,L,n),c,g,new T.Matrix4().compose(A.addScaledVector(d,.5),q,V(1,1,1)))
  }
  pipe(p,r,c=GRY,g=0){const cv=new T.CatmullRomCurve3(p.map(a=>V(...a)),false,'centripetal');const thin=r<.05,n=thin?5:8;
    // a lid on both ends, or you look into a hollow tube
    for(const t of[0,1]){
      const q=new T.Quaternion().setFromUnitVectors(V(0,0,1),cv.getTangent(t).multiplyScalar(t?1:-1).normalize());
      this.add(new T.CircleGeometry(r,n),c,g,new T.Matrix4().compose(cv.getPoint(t),q,V(1,1,1)))
    }
    return this.add(new T.TubeGeometry(cv,p.length*(thin?4:7),r,n),c,g)}
  // a real rope: three strands twisted round each other. fine: rings to one turn of the strands
  cord(p,r,c='#cdb98a',fine=8){
    const cv=new T.CatmullRomCurve3(p.map(a=>V(...a)),false,'centripetal'),L=cv.getLength(),n=Math.max(4,Math.ceil(L/(r*7)*fine)),M=12,g=new T.TubeGeometry(cv,n,r,M),P=g.attributes.position,at=V(0,0,0),v=V(0,0,0),col=[];
    for(let i=0;i<=n;i++){
      const o=i*(M+1);
      at.set(0,0,0);
      for(let j=0;j<M;j++)at.add(v.fromBufferAttribute(P,o+j));
      at.multiplyScalar(1/M);
      for(let j=0;j<=M;j++){ // hollow between the strands, and darker there
        const h=Math.abs(C(1.5*(j%M/M*TAU+i/fine*TAU/3*1.0001)));
        v.fromBufferAttribute(P,o+j).sub(at).multiplyScalar(.62+.5*h).add(at);
        P.setXYZ(o+j,v.x,v.y,v.z);
        col.push(.3+.78*Math.pow(h,.8))
      }
    }
    g.computeVertexNormals();
    const b=this.cur,from=b.c.length;
    this.add(g,c,0,null,0);
    for(let i=0;i<col.length;i++)for(let e=0;e<3;e++)b.c[from+i*3+e]*=col[i];
    for(const t of[0,1])this.sp(r*.95,...cv.getPoint(t).toArray(),c,0,1,1,1,8);
    return this
  }
  /* windows */
  pane(w,h,x,y,z,ry=0,rx=0,nx=1){const g=new T.PlaneGeometry(w,h),u=g.attributes.uv;for(let i=0;i<4;i++)u.setX(i,u.getX(i)*nx);return this.add(g,AMB,1,this.m(x,y,z,rx,ry),3)}
  win(r,y,n,w,h,x=0,z=0,skip=0,off=0){
    for(let i=0;i<n;i++){
      if(skip&&hash(i+y*3,r+n)<skip)continue;
      const a=(i+off)/n*TAU,s=S(a),c=C(a);
      this.bx(w+.2,h+.2,.5,x+s*(r-.16),y,z+c*(r-.16),DRK,0,a);
      this.pane(w,h,x+s*(r+.1),y,z+c*(r+.1),a);
      this.fine(()=>this.bx(w+.34,.07,.24,x+s*(r+.12),y-h/2-.12,z+c*(r+.12),GRY,0,a))
    }
    return this
  }
  round(R,x,y,z,ry,rx=0,g=1){
    const q=new T.CircleGeometry(R,26);
    this.add(q,AMB,g,this.m(x,y,z,rx,ry),3);
    const o=this.o;
    this.o=o.clone().multiply(this.m(x,y,z,rx,ry));
    this.add(new T.TorusGeometry(R+.05,.12,8,28),STL);
    this.fine(()=>{for(let i=0;i<10;i++){const a=i/10*TAU;this.sp(.05,C(a)*(R+.06),S(a)*(R+.06),.11,DRK,0,1,1,1,6)}});
    this.o=o;
    return this
  }
  pano(r1,r2,y,h,n,x=0,z=0,seg=48){
    const g=new T.CylinderGeometry(r1,r2,h,seg,1,true),u=g.attributes.uv;
    for(let i=0;i<u.count;i++)u.setX(i,u.getX(i)*n);
    this.add(g,AMB,1,this.m(x,y,z),3);
    for(let i=0;i<n;i++){const a=i/n*TAU;this.st([x+S(a)*(r2+.03),y-h/2,z+C(a)*(r2+.03)],[x+S(a)*(r1+.03),y+h/2,z+C(a)*(r1+.03)],.06,WHT,5)}
    return this
  }
  /* small detail */
  rail(p,h=.62,c=GRY,close){
    this.fine(()=>{
      const q=close?[...p,p[0]]:p;
      for(let i=0;i<q.length-1;i++){
        const[a,b]=[q[i],q[i+1]],L=Math.hypot(b[0]-a[0],b[2]-a[2],b[1]-a[1]),n=Math.max(1,Math.round(L/1.1));
        this.st([a[0],a[1]+h,a[2]],[b[0],b[1]+h,b[2]],.045,c,5);
        this.st([a[0],a[1]+h*.5,a[2]],[b[0],b[1]+h*.5,b[2]],.025,c,4);
        for(let j=0;j<n;j++){const t=j/n,x=mix(a[0],b[0],t),y=mix(a[1],b[1],t),z=mix(a[2],b[2],t);this.st([x,y,z],[x,y+h,z],.035,c,4)}
      }
    });
    return this
  }
  ring(R,y,n=20,x=0,z=0,c=GRY,h=.62){return this.rail(Array.from({length:n},(_,i)=>[x+S(i/n*TAU)*R,y,z+C(i/n*TAU)*R]),h,c,1)}
  ladder(x,z,y0,y1,ry=0){this.fine(()=>this.at(x,0,z,ry,()=>{for(const s of[-1,1])this.st([s*.2,y0,0],[s*.2,y1,0],.035,GRY,4);for(let y=y0+.2;y<y1;y+=.34)this.bx(.4,.04,.04,0,y,0,GRY)}));return this}
  lamp(x,y,z,c=TEA,s=5){const p=V(x,y,z).applyMatrix4(this.o);this.lamps.push([p.x,p.y,p.z,c,s]);return this.sp(.17,x,y,z,c,1,1,1,1,14)}
  /* a ship's light: a flange, a ribbed glass in a cage, and a cap. Its glow breathes slowly (a size below 0 says so, see mHalo) */
  beacon(x,y,z,c=RED,s=2.6,b=1){
    const p=V(x,y+.3*b,z).applyMatrix4(this.o),L=q=>q.map(([r,h])=>[r*b,h*b]);
    this.lamps.push([p.x,p.y,p.z,c,-s]);
    this.la(L([[.24,-.02],[.24,.03],[.23,.05],[.15,.07],[.13,.09],[0,.09]]),x,y,z,DRK,0,24);
    this.la(L([[.135,.08],[.15,.1],[.15,.14],[.135,.16]]),x,y,z,STL,0,24);
    // the glass bulges out in rings, with the lamp shining through its middle
    this.la(L([[.115,.15],[.14,.17],[.14,.2],[.125,.215],[.15,.235],[.15,.27]]),x,y,z,c,1.9,24,21);
    this.la(L([[.15,.27],[.157,.285],[.157,.325],[.15,.34]]),x,y,z,rgb(c).clone().lerp(rgb('#ffffff'),.45),1,24);
    this.la(L([[.15,.34],[.15,.375],[.125,.395],[.14,.41],[.13,.44],[.1,.46]]),x,y,z,c,1.9,24,21);
    this.la(L([[.165,.445],[.17,.47],[.12,.52],[.04,.55],[0,.555]]),x,y,z,STL,0,24);
    return this.fine(()=>{
      for(let i=0;i<4;i++){
        const a=i/4*TAU+PI/4,X=x+S(a)*.185*b,Z=z+C(a)*.185*b;
        this.pipe([[x+S(a)*.2*b,y+.05*b,z+C(a)*.2*b],[X,y+.13*b,Z],[X,y+.42*b,Z],[x+S(a)*.13*b,y+.49*b,z+C(a)*.13*b]],.012*b,STL);
        this.sp(.022*b,x+S(a+.78)*.2*b,y+.055*b,z+C(a+.78)*.2*b,STL,0,1,.6,1,8)
      }
      this.to(.187*b,.011*b,x,y+.305*b,z,STL,0,PI/2,0,TAU,24)
    })
  }
  crate(x,y,z,s,c,ry=0){
    return this.fine(()=>{
      this.bx(s*1.5,s,s,x,y+s/2,z,c,0,ry);
      for(const q of[.1,.9])this.bx(s*1.55,s*.09,s*1.05,x,y+s*q,z,DRK,0,ry);
      this.at(x,y,z,ry,()=>{for(const q of[-.5,0,.5])this.bx(s*.08,s*.9,s*1.04,q*s,s/2,0,DRK)})
    })
  }
  man(x,y,z,ry=0,c=COR){return this.fine(()=>this.at(x,y,z,ry,()=>figure(this,c)))}
  vent(x,y,z,s=1,ry=0){
    return this.fine(()=>this.at(x,y,z,ry,()=>{
      this.bx(1.1*s,.55*s,.8*s,0,.28*s,0,GRY);
      for(let i=0;i<4;i++)this.bx(.9*s,.05*s,.1*s,0,(.12+i*.11)*s,.4*s,DRK);
      this.cy(.28*s,.28*s,.08*s,0,.58*s,0,DRK,0,12)
    }))
  }
  ant(x,y,z,h,c=RED){this.fine(()=>{this.cy(.03,.08,h,x,y+h/2,z,GRY,0,6);for(const t of[.45,.65])this.bx(.7*(1.2-t),.03,.03,x,y+h*t,z,GRY)});return this.beacon(x,y+h-.06,z,c,3.4,.6)}
  dish(x,y,z,r,ry=0){
    return this.at(x,y,z,ry,()=>{
      this.cy(.09,.14,.9,0,.45,0,GRY,0,8);
      this.add(new T.LatheGeometry([[0,0],[.5,.06],[.85,.22],[1,.4],[.96,.4],[.8,.26],[0,.05]].map(p=>new T.Vector2(p[0]*r,p[1]*r)),24),WHT,0,this.m(0,.95,0,.8));
      this.fine(()=>{this.st([0,.95,0],[0,.95+r*.62*.7,r*.62*.72],.03);this.sp(.09,0,.95+r*.43,r*.45,COR,0,1,1,1,8)})
    })
  }
  sign(t,w,x,y,z,ry=0,c=TEA,bg='#0c3441'){this.signs.push({t,w,c,bg,m:this.o.clone().multiply(this.m(x,y,z,0,ry))});return this}
  gl(g,m){if(m)g.applyMatrix4(this.o.clone().multiply(m));else g.applyMatrix4(this.o);this.G.push(g.index?g.toNonIndexed():g);return this}
  plant(x,y,z,s=1,c=GRN){return this.fine(()=>{for(let i=0;i<5;i++)blade(this,x+S(i*2.3)*.16*s,y,z+C(i*2.3)*.16*s,.2*s,(.7+hash(i,x)*.6)*s,i*1.3,c)})}
  /* foundations: braced legs with feet, plus the pipework under a deck */
  legs(n,r,w,top,x=0,z=0,off=.5,cross=true){const P=[];
  for(let i=0;i<n;i++){
    const a=(i+off)/n*TAU,X=x+S(a)*r,Z=z+C(a)*r;
    P.push([X,Z]);
    this.cy(w*.75,w,top+7,X,(top-7)/2,Z,PET,0,12);
    this.cy(w*1.15,w*1.15,.35,X,top-.5,Z,GRY,0,12);
    this.cy(w*2,w*2.6,.5,X,.1,Z,GRY,0,14);
    this.cy(w*1.3,w*1.9,.45,X,.5,Z,PET,0,12);
    this.fine(()=>{this.to(w*.95,.07,X,1.35,Z,YEL,0,PI/2,0,TAU,16);this.st([X*.94+x*.06,1.200,Z*.94+z*.06],[mix(X,x,.55),top-.1,mix(Z,z,.55)],w*.24,STL,7)})
  }
    if(n>2&&cross)this.fine(()=>{for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n];this.st([a[0],1,a[1]],[b[0],top-.6,b[1]],.09,STL,5);this.st([a[0],top-.6,a[1]],[b[0],1,b[1]],.09,STL,5)}});return this}
  geo(b=this.A){
    const g=new T.BufferGeometry(),f=(n,a,k)=>g.setAttribute(n,new T.Float32BufferAttribute(a,k));
    f('position',b.p,3);
    f('normal',b.n,3);
    f('color',b.c,3);
    f('mk',b.m,3);
    f('uv',b.u,2);
    g.setIndex(b.i);
    return g
  }
  glass(){
    if(!this.G.length)return null;
    const p=[],n=[];
    this.G.forEach(g=>{for(const v of g.attributes.position.array)p.push(v);for(const v of g.attributes.normal.array)n.push(v)});
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(p,3));
    g.setAttribute('normal',new T.Float32BufferAttribute(n,3));
    return g
  }
}
function figure(k,c){
  k.add(new T.CapsuleGeometry(.17,.3,2,7),c,0,k.m(0,.62,0));
  k.sp(.17,0,1.02,0,WHT,0,1,1,1,9);
  k.sp(.13,0,1.03,.08,'#ffd58a',.7,1,.75,.8,8);
  k.bx(.26,.36,.14,0,.68,-.2,DRK);
  for(const s of[-1,1]){k.st([s*.09,.42,0],[s*.1,.02,0],.075,PET,5);k.st([s*.2,.82,0],[s*.27,.5,.1],.055,c,5)}
}
function blade(k,x,y,z,w,h,ry,c){const g=new T.PlaneGeometry(w,h,1,6);
g.translate(0,h/2,0);
const p=g.attributes.position;
for(let i=0;i<p.count;i++){const t=p.getY(i)/h;p.setX(i,p.getX(i)*(.55+1.3*t-1.750*t*t)+S(t*5+ry)*.12*h/4)}
g.computeVertexNormals();
  // the other side of the leaf too, or it is gone when you look from behind
  const b=g.clone(),N=b.attributes.normal.array,I=b.index.array;
  for(let i=0;i<N.length;i++)N[i]*=-1;
  for(let i=0;i<I.length;i+=3)[I[i],I[i+1]]=[I[i+1],I[i]];
  k.add(g,c,.04,k.m(x,y,z,0,ry),0);
  k.add(b,c,.04,k.m(x,y,z,0,ry),0)}
function coral(k,x,y,z,c,h,seed,lo,kd=0){const f=h/3,A=lo?5:9,B=lo?3:7;
for(let i=0;i<8;i++){const a=i/7*TAU+seed,l=i==7?h:h*(.5+hash(i,seed)*.4),t=i==7?0:.3+hash(seed,i)*.35,M=k.m(x,y,z,0,a).multiply(k.m(0,0,0,t));
  k.add(new T.CylinderGeometry(.12*f,.25*f,l,A,1,true),c,.08,M.clone().multiply(k.m(0,l/2,0)),kd);
  for(let j=0;j<(lo?2:4);j++){
    const q=l*(.38+j*(lo?.25:.16)),L=l*(lo?.38:.42-j*.06),N=M.clone().multiply(k.m(0,q,0,.75,j*PI*(lo?1:.62)+i));
    k.add(new T.CylinderGeometry(.07*f,.12*f,L,lo?4:7,1,true),c,.1,N.clone().multiply(k.m(0,L/2,0)),kd);
    k.add(new T.SphereGeometry(.09*f,A,B),c,.45,N.multiply(k.m(0,L,0)),kd)
  }
  k.add(new T.SphereGeometry(.13*f,A,B),c,.45,M.multiply(k.m(0,l,0)),kd)}}
function leaf(r,q){
  const g=new T.IcosahedronGeometry(r,2),p=g.attributes.position;
  for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),f=.86+.28*hash(Math.round((x/r)*40+q),Math.round((y/r)*40+(z/r)*23));p.setXYZ(i,x*f,y*f*.85,z*f)}
  g.computeVertexNormals();
  return g
}
function tree(k,x,y,z,s,c='#3f9b4b'){
  k.pipe([[x,y,z],[x+.15*s,y+1.1*s,z],[x,y+2.1*s,z+.1]],.13*s,'#8a5a3c');
  for(let i=0;i<6;i++){const a=i*2.4;k.add(leaf((.8+hash(i,x)*.35)*s,i),i%3?c:new T.Color(c).offsetHSL(.02,0,.09).getStyle(),.03,k.m(x+S(a)*.62*s,y+(2.1+hash(i,z)*.8)*s,z+C(a)*.62*s),0)}
}
/* rounded polygon helpers for towers */
const loop=(R,lobe,n=60,rot=0)=>Array.from({length:n},(_,i)=>{const a=i/n*TAU,r=R*(1+lobe*C(a*3));return[S(a+rot)*r,C(a+rot)*r]});
function wall(k,P,y,h,nw,kind=3,c=AMB){
  const n=P.length,p=[],u=[];
  for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n],A=i/n*nw,B=(i+1)/n*nw;p.push(a[0],y,a[1],b[0],y,b[1],b[0],y+h,b[1],a[0],y,a[1],b[0],y+h,b[1],a[0],y+h,a[1]);u.push(A,0,B,0,B,1,A,0,B,1,A,1)}
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(u,2));
  g.computeVertexNormals();
  k.add(g,c,kind==3?1:0,null,kind)
}
function slab(k,P,y,h,c,g=0){
  const s=new T.Shape(P.map(a=>new T.Vector2(a[0],-a[1]))),q=new T.ExtrudeGeometry(s,{depth:h-.12,bevelEnabled:true,bevelSize:.06,bevelThickness:.06,bevelSegments:1});
  q.rotateX(-PI/2).translate(0,y+.06,0);
  k.add(q,c,g)
}
/* one propeller of the current turbine, turning around z. s is the way it turns */
function rotor(k,s){
  const o=k.o;
  k.o=o.clone().multiply(k.m(0,0,0,PI/2)); // lathes stand along y, so tip the nose cone forward
  k.la([[.5,-.46],[.86,-.46],[.9,-.38],[.9,-.26],[.84,-.22]],0,0,0,DRK);
  k.la([[.84,-.24],[.84,.2],[.76,.5],[.58,.78],[.32,.97],[.12,1.04],[0,1.05]],0,0,0,HUL);
  k.to(.79,.035,0,.42,0,COR,0,PI/2);
  k.o=o;
  // each blade starts as a round shank inside a collar, then flattens and twists
  const N=20,at=(t,i)=>{
    const q=i/N*TAU,e=ss(.02,.26,t),chord=mix(.2,1.02-.62*Math.max(0,t-.26)/.74,e),
      thick=mix(.2,.12-.085*t,e),round=t>.93?Math.sqrt(Math.max(.02,1-((t-.93)/.075)**2)):1,tw=s*mix(1.05,.42,t);
    const x=C(q)*chord*.5*(e<.01?2:mix(2,1,e))*round-s*.1*e,z=S(q)*thick*(1-.45*e*C(q)*s);
    return[x*C(tw)+z*S(tw),.5+t*3.9,z*C(tw)-x*S(tw)]
  };
  const skin=(t0,t1,n,c,m)=>{
    const p=[],ix=[];
    for(let j=0;j<=n;j++)for(let i=0;i<N;i++)p.push(...at(mix(t0,t1,j/n),i));
    for(let j=0;j<n;j++)for(let i=0;i<N;i++){const a=j*N+i,b=j*N+(i+1)%N;ix.push(a,a+N,b,b,a+N,b+N)}
    if(t1==1){const c0=p.length/3;p.push(...at(1,0).map((v,q)=>(v+at(1,N/2)[q])/2));for(let i=0;i<N;i++)ix.push(n*N+i,c0,n*N+(i+1)%N)}
    const g=new T.BufferGeometry;
    g.setAttribute('position',new T.Float32BufferAttribute(p,3));
    g.setIndex(ix);
    g.computeVertexNormals();
    k.add(g,c,0,m,0)
  };
  for(let i=0;i<3;i++){
    const m=new T.Matrix4().makeRotationZ(i/3*TAU);
    skin(0,.8,20,'#eaf1ee',m);
    skin(.8,.84,1,DRK,m);
    skin(.84,1,9,COR,m);
    k.o=o.clone().multiply(m);
    k.cy(.29,.34,.34,0,.86,0,STL,0,24);
    k.to(.29,.035,0,1.03,0,DRK,0,PI/2,0,TAU,24);
    k.fine(()=>{for(let j=0;j<8;j++){const a=j/8*TAU;k.cy(.03,.03,.05,S(a)*.31,.98,C(a)*.31,DRK,0,6)}});
    k.o=o
  }
}
/* flanges and painted bands up the turbine's tower, modelled so they stay sharp from far away */
function towerBands(k){
  const R=y=>y<5?mix(1.2,.95,(y-2.4)/2.6):y<11?mix(.95,.7,(y-5)/6):mix(.7,.62,(y-11)/6);
  for(const y of[4.4,8.8,12.6]){
    k.cy(R(y)+.09,R(y)+.09,.12,0,y-.075,0,STL,0,36);
    k.cy(R(y)+.09,R(y)+.09,.12,0,y+.075,0,HUL,0,36);
    k.fine(()=>{for(let i=0;i<12;i++){const a=i/12*TAU;k.cy(.028,.028,.36,S(a)*(R(y)+.06),y,C(a)*(R(y)+.06),DRK,0,6)}})
  }
  for(const y of[13.6,14.1])k.la([[R(y-.12)+.012,y-.12],[R(y+.12)+.012,y+.12]],0,0,0,COR,0,36);
}

function stall(k,x,y,z,ry,c){
  k.at(x,y,z,ry,()=>{
    k.bx(2.1,.75,.8,0,.38,0,'#9a6b45');
    k.bx(2.2,.08,.95,0,.78,0,CRM);
    for(const s of[-1,1])k.st([s*1,.7,.4],[s*1,2.05,.4],.05),k.st([s*1,.7,-.5],[s*1,2.3,-.5],.05);
    for(let i=0;i<6;i++)k.bx(.37,.06,1.5,-.92+i*.37,2.2,.05,i%2?CRM:c,0,0,.2);
    k.fine(()=>{for(let i=0;i<9;i++)k.sp(.13,-.8+(i%5)*.4,.92,(i/5|0)*.32-.12,[YEL,COR,LIM,PNK][i%4],0,1,1,1,7)});
    k.lamp(0,1.95,.2,AMB,2.4)
  });
  k.man(x-S(ry)*.75,y,z-C(ry)*.75,ry,CRM)
}

const TYPES={
spire:{name:'Command Spire',r:9,h:44,pow:40,air:40,one:1,txt:'The heart of the city. Gives the first power and air.',mk(k){
  k.legs(6,7,.62,3.6);k.cy(2.6,3.2,9,0,0,0,PET,0,24);
  k.la([[2,2.5],[7.4,3],[8.6,3.7],[8.7,4.3],[8.1,4.5]],0,0,0,HUL);k.pano(7.3,8,5.2,1.5,28);k.la([[8,5.9],[8.3,6],[8.3,6.25],[6,6.6],[4.2,6.9],[4,7]],0,0,0,HUL);
  k.to(8.68,.09,0,4,0,TEA,1);k.to(8.3,.12,0,6.12,0,COR);k.ring(7.9,6.25,34);
  k.la([[4.05,6.9],[3.5,9],[2.9,13],[2.6,18],[2.7,22],[3.2,24]],0,0,0,HUL);
  for(let i=0;i<6;i++){
    const a=i/6*TAU,p=[];
    for(const[r,y]of[[6.1,6.5],[4.25,8.4],[3.25,13],[2.95,18],[3.1,22],[3.9,24.4]])p.push([S(a)*r,y,C(a)*r]);
    k.pipe(p,.26,i%2?GRY:PET);
    k.pipe(p.map(([x,y,z])=>[x*1.07,y,z*1.07]),.05,TEA,1)
  }
  for(let i=0;i<9;i++){const y=9+i*1.55,r=y<13?mix(3.5,2.9,(y-9)/4):y<18?mix(2.9,2.6,(y-13)/5):2.67;k.win(r,y,6,.95,.85,0,0,.08,.5)}
  k.la([[3.1,14.9],[4.9,15.2],[5,15.5],[4.7,15.65],[2.8,15.7]],0,0,0,HUL);
  k.to(4.98,.06,0,15.35,0,AMB,1);
  k.ring(4.75,15.65,20);
  k.fine(()=>{for(let i=0;i<6;i++){const a=i/6*TAU+.5;k.cy(.5,.42,.4,S(a)*4.1,15.85,C(a)*4.1,GRY,0,10);k.plant(S(a)*4.1,16,C(a)*4.1,1.2,i%2?GRN:LIM)}});
  k.la([[2.7,23],[5.3,24.6],[7,25.2],[7.2,25.7],[6.9,25.9]],0,0,0,HUL);
  k.pano(6.6,6.85,26.9,2,24);
  k.la([[6.55,27.9],[7.1,28],[7.15,28.4],[5.4,28.9],[4.6,29]],0,0,0,HUL);
  k.to(7.16,.1,0,25.6,0,COR);
  k.to(6.1,.07,0,24.85,0,TEA,1);
  k.ring(6.8,28.35,28);
  k.pano(3.6,4.4,29.9,1.7,14);k.la([[3.6,30.7],[4,30.8],[4,31.1],[2,32],[.9,33.6],[.5,36]],0,0,0,HUL);k.cy(.12,.3,8,0,38,0,GRY,0,10);
  k.fine(()=>{
    for(let i=0;i<3;i++)k.to(.5+.12*i,.04,0,36.4+i*1.5,0,GRY,0);
    for(const a of[.4,2.5,4.6])k.st([S(a)*2.4,31.8,C(a)*2.4],[0,38,0],.03);
    k.vent(5.4,28.75,1.5,1,1.2);
    k.vent(-5.2,28.75,-1.6,1,-1.8)
  });
  k.dish(4.6,28.6,-3.6,1.3,2.2);
  k.lamp(0,42.2,0,RED,9);
  k.lamp(0,31.6,2.6,TEA,4);
  for(let i=0;i<3;i++){
    const a=i/3*TAU+PI/3;
    k.at(S(a)*8.6,5.1,C(a)*8.6,a,()=>{k.cy(1.15,1.15,2.4,0,0,0,HUL,0,24,PI/2);k.to(1.18,.13,0,0,1.1,COR,0,0);k.to(1.18,.08,0,0,-.2,STL,0,0);k.round(.8,0,0,1.24,0);k.lamp(0,1.45,.9,AMB,3.2)})
  }
  for(let i=0;i<5;i++)k.man(S(i*1.3+.2)*7.4,6.32,C(i*1.3+.2)*7.4,i*1.3+(i%2?PI:.4),[COR,YEL,TEA,PNK,CRM][i]);k.sign(GAMENAME.toUpperCase(),5,0,7.65,5.6,0,TEA)},
  dyn:[{at:[0,31.8,0],mk(k){for(const s of[-1,1]){k.st([0,.6,0],[s*2.300,.6,0],.05);k.bx(.9,.5,.06,s*2.300,.6,0,PET)}},an:(o,t)=>o.rotation.y=t*.8},
   {at:[3.95,0,2.28],mk(k){
     k.cap(.55,.9,0,0,0,HUL);
     k.round(.42,.0,.1,.55,PI/3);
     k.lamp(0,1.1,0,AMB,2.4)
   },an:(o,t)=>{
     const u=.5-.5*C(t*.22),y=9.5+u*13;
     o.position.y=y;
     const r=y<13?mix(3.95,3.6,(y-9.5)/3.5):3.45;
     o.position.x=r*S(PI/6+PI/3-.3);
     o.position.z=r*C(PI/6+PI/3-.3)
   }}]},

pods:{name:'Pearl homes',r:5.4,h:13,pow:-4,air:-6,home:12,txt:'Small homes on stalks.',mk(k){
  const L=[[0,.2,9,2.3,.3],[3.3,1.3,5.6,1.95,1.2],[-2.8,2.4,6.8,1.85,-.9],[.5,-3.3,5,2,2.9]];
  L.forEach(([x,z,y,r,a],i)=>{const c=i==1?COR:i==3?PET:HUL;
  k.cy(.34,.55,y+6,x,(y-7)/2,z,PET,0,14);
  k.cy(1.1,1.6,.5,x,.1,z,GRY,0,18);
  k.cy(.8,1,.4,x,.5,z,PET,0,14);
  k.fine(()=>{for(let j=0;j<3;j++)k.to(.52,.06,x,1.8+j*1.1,z,GRY,0,PI/2,0,TAU,14)});
   k.la([[.4,-r*1.02],[r*.55,-r*.8],[r*.92,-r*.4],[r*1.03,0]],x,y,z,c,0,34,1);k.la([[r*1.03,.0],[r*.98,r*.32],[r*.78,r*.62],[r*.4,r*.82],[0,r*.86]],x,y,z,c==PET?CRM:c,0,34,1);
   k.to(r*1.05,.11,x,y-.02,z,DRK);k.to(r*.9,.05,x,y-r*.46,z,TEA,1);
   k.at(x,y,z,a,()=>{k.round(r*.5,0,r*.1,r*.96,0,-.06);
   for(const s of[-1,1])k.at(0,0,0,s*1.25,()=>k.round(r*.24,0,r*.14,r*.985,0,-.1));
   k.at(0,0,0,PI,()=>{k.rb(.95,1.35,.35,.15,0,-.1,r*.95,STL);k.pane(.5,.5,0,.2,r*1.13);k.fine(()=>k.bx(1.5,.09,.9,0,-.85,r*1.15,GRY));k.lamp(.75,.55,r*1.02,AMB,2.4)});
    k.la([[r*.92,-.42],[r*1.32,-.4],[r*1.34,-.3],[r*.95,-.26]],0,0,0,GRY);k.ring(r*1.28,-.28,16)});
   k.fine(()=>{
     k.cy(.26,.34,.5,x+.4,y+r*.9,z,STL,0,10);
     k.cy(.38,.38,.1,x+.4,y+r*.9+.28,z,DRK,0,10);
     k.plant(x+S(a+.7)*r*1.17,y-.28,z+C(a+.7)*r*1.17,.8,LIM);
     k.plant(x+S(a-.7)*r*1.17,y-.28,z+C(a-.7)*r*1.17,.8)
   });});
  const br=(a,b)=>{
    const A=[a[0],a[2]-.6,a[1]],B=[b[0],b[2]-.6,b[1]];
    k.pipe([A,[(A[0]+B[0])/2,(A[1]+B[1])/2+.15,(A[2]+B[2])/2],B],.42,CRM);
    k.fine(()=>{for(let i=1;i<7;i++){const t=i/7,d=Math.atan2(B[0]-A[0],B[2]-A[2]);k.to(.44,.05,mix(A[0],B[0],t),mix(A[1],B[1],t)+.12,mix(A[2],B[2],t),STL,0,0,d,TAU,14)}})
  };
  br(L[0],L[1]);br(L[0],L[2]);br(L[0],L[3]);k.ant(-.5,10.900,.2,1.900,TEA);k.dish(3.3,7.2,1.3,.55,2);k.man(1.6,8.72,2.5,.4,YEL);k.man(-2.4,6.500,4.600,.2,PNK);k.man(2.3,4.7,-4.6,2,COR)}},

terrace:{name:'Terrace homes',r:7.4,h:19,pow:-8,air:-16,home:32,txt:'Stacked decks with hanging gardens.',mk(k){
  k.legs(6,5,.5,2.8);k.cy(1.2,1.6,8,0,0,0,PET,0,20);
  const F=[[0,0,5.6,2.6],[.9,.6,5,5.3],[-.6,.9,4.4,8],[.3,-.4,3.7,10.700],[-.1,.1,2.7,13.400]];
  F.forEach(([x,z,r,y],i)=>{k.la([[0,-.25],[r+.7,-.2],[r+1.15,.02],[r+1.15,.22],[r+.9,.3],[0,.32]],x,y,z,HUL);k.to(r+1.16,.06,x,y+.1,z,i%2?TEA:AMB,1);
   k.pano(r*.97,r,y+1.28,1.9,Math.round(r*3.4),x,z);k.la([[r*.95,2.2],[r+.18,2.25],[r+.2,2.5],[r*.9,2.6]],x,y,z,i%2?COR:PET,0,40,0);
   k.ring(r+1,y+.3,22,x,z);
   for(let a=0;a<4;a++){const t=a/4*TAU+i*.7;k.at(x+S(t)*(r+.02),y+.32,z+C(t)*(r+.02),t,()=>{k.bx(.1,1.95,1.7,1.5,.98,.1,HUL);k.bx(.95,1.6,.12,0,.82,0,PET);k.pane(.55,.55,0,1.05,.08)})}
   k.fine(()=>{
     for(let a=0;a<9;a++){
       const t=a/9*TAU+i;
       const X=x+S(t)*(r+.78),Z=z+C(t)*(r+.78);
       if(a%3){
         k.rb(1.1,.36,.36,.1,X,y+.48,Z,a%2?CRM:STL,t);
         k.plant(X,y+.6,Z,1.050,a%2?GRN:LIM);
         if(a%2)k.sp(.13,X+.2,y+1.05,Z,PNK,.3,1,1,1,7);
         blade(k,X+S(t)*.35,y+.1,Z+C(t)*.35,.22,-1.300,t,'#4c9c42')
       }
     }
     k.cy(.32,.32,.05,x+S(i*2)*(r+.55),y+.85,z+C(i*2)*(r+.55),CRM,0,12);
     k.cy(.04,.04,.55,x+S(i*2)*(r+.55),y+.57,z+C(i*2)*(r+.55),GRY,0,6)
   });
   k.man(x+S(i*2+.35)*(r+.6),y+.31,z+C(i*2+.35)*(r+.6),i*2+PI,[COR,YEL,TEA,PNK,CRM][i])});
  k.la([[0,0],[2.6,0],[2.9,.12],[2.5,.5],[1.2,.8],[.8,1]],-.1,16,.1,HUL);
  k.ring(2.5,16.300,14,-.1,.1);
  tree(k,-1.1,16.300,.5,.85);
  tree(k,1.1,16.300,-.6,.7,'#e48bb0');
  k.vent(.6,16.500,1.300,.8,.4);
  k.ant(-.1,16.900,.1,2.200,TEA);
  k.at(0,0,0,.5,()=>{k.cy(.75,.75,13,4.800,8.400,0,HUL,0,18);k.pano(.78,.78,8.400,12,1,4.8,0,16);k.la([[.8,0],[.95,.2],[0,.9]],4.8,14.800,0,PET);k.lamp(4.8,15.900,0,COR,3)})}},

station:{name:'Monorail station',r:7.6,h:14,pow:-4,link:1,txt:'Homes within reach fill up all the way.',mk(k){
  k.legs(6,4.900,.55,4.300,0,0,.5,false);k.cy(1.9,2.5,13,0,5,0,HUL,0,28);k.pano(2.02,2.2,3.3,1.5,8);
  k.la([[2,3.9],[5.2,4.3],[7,5],[7.2,5.5],[7.1,5.9],[6.900,6.02],[1.9,6.05]],0,0,0,HUL);
  k.to(7.22,.09,0,5.5,0,TEA,1);
  k.la([[6.5,6.06],[6.85,6.06]],0,0,0,YEL,.25);
  k.la([[2.5,6.07],[6.1,6.07]],0,0,0,'#5d7680',0,48,2);
  for(let i=0;i<12;i++){const a=i/12*TAU+PI/12,s=S(a),c=C(a);k.pipe([[s*1.9,9.4,c*1.9],[s*3.5,10.800,c*3.5],[s*5.6,11.300,c*5.6],[s*7.3,11.100,c*7.3]],.14,HUL)}
  k.la([[1.9,9.6],[2.15,9.7],[2.3,10.2],[2.2,11.6],[1.5,12.4],[.5,12.700],[0,12.750]],0,0,0,HUL,0,36,1);
  k.to(2.32,.12,0,10.2,0,COR);
  k.fine(()=>{k.vent(.9,12,.3,.8);k.cy(.5,.6,.4,-.7,12.500,.2,STL,0,14)});
  k.to(7.3,.16,0,11.1,0,COR);
  k.to(4.6,.08,0,11.150,0,HUL);
  k.gl(new T.LatheGeometry([[2.2,10.2],[3.6,11],[5.6,11.45],[7.25,11.2]].map(p=>new T.Vector2(...p)),48));
  k.to(3.4,.07,0,10.5,0,AMB,1);
  k.pano(2.02,2.02,7.600,2.2,10);k.ring(6.95,6.05,1);
  k.fine(()=>{
    for(let i=0;i<6;i++){
      const a=i/6*TAU+.52;
      k.at(S(a)*3.600,6.06,C(a)*3.6,a,()=>{k.bx(1.7,.09,.45,0,.45,0,'#b98552');k.bx(1.7,.4,.07,0,.7,-.24,'#b98552');for(const s of[-.7,.7])k.bx(.08,.45,.4,s,.22,0,DRK)});
      k.at(S(a+.5)*5.9,6.06,C(a+.5)*5.9,a+.5,()=>{k.cy(.06,.08,2.5,0,1.25,0,GRY,0,8);k.bx(.9,.5,.1,0,2.4,0,DRK);k.bx(.78,.38,.12,0,2.4,0,i%2?TEA:AMB,1)})
    }
    for(let i=0;i<24;i++){const a=i/24*TAU;k.bx(.5,.02,.09,S(a)*6.3,6.08,C(a)*6.3,CRM,0,a)}
  });
  for(let i=0;i<4;i++){const a=i/4*TAU+.78;k.at(S(a)*7.32,11.1,C(a)*7.32,a,()=>k.sign('MONORAIL',3.4,0,.05,.18,0,'#ffffff','#d2461f'))}k.lamp(0,13.100,0,COR,3.500)},
  dyn:[{at:[0,8.8,0],mk(k){for(let i=0;i<4;i++){const a=i*PI/2;k.bx(1.5,.6,.1,S(a)*2.350,0,C(a)*2.35,DRK,0,a);k.bx(1.3,.42,.12,S(a)*2.36,0,C(a)*2.36,TEA,1,a)}},an:(o,t)=>o.rotation.y=t*.25}]},

dock:{name:'Sub dock',r:9,h:14,pow:-6,link:1,txt:'Two subs run errands around town. Also counts as transit for homes.',mk(k){
  for(const[x,z]of[[-6.400,5.6],[6.4,5.6],[-6.4,-.5],[6.4,-.5],[-5,-6],[5,-6]])k.legs(1,0,.5,3.4,x,z);
  k.rb(16,.9,5.400,.8,0,3.6,-5,HUL);
  for(const s of[-1,1]){k.rb(3,.9,10,.6,s*6.3,3.6,2.4,HUL);
  k.bx(.4,.3,9.4,s*4.700,3.95,2.4,YEL,0,0,0,0,4);
  k.bx(.1,.1,9.600,s*4.72,3.7,2.4,TEA,1);
  k.rail([[s*7.6,4.05,-2],[s*7.6,4.05,7.2],[s*5,4.05,7.2]]);
   k.fine(()=>{for(let i=0;i<4;i++){k.cy(.14,.2,.45,s*5,4.2,-.8+i*2.4,YEL,0,8);k.sp(.42,s*4.62,3.3,0+i*2.4,DRK,0,.6,1.1,1,10)}});
   k.lamp(s*7.4,5.300,7,TEA,4);
   k.st([s*7.4,4,7],[s*7.4,5.300,7],.07);
   k.lamp(s*4.900,4.5,7.3,s>0?'#5dff8a':RED,3)}
  // vaulted hangar
  for(let i=0;i<7;i++){const x=-3.600+i*1.200;k.add(new T.TorusGeometry(2.700,.16,8,24,PI),i%2?GRY:COR,0,k.m(x,4.05,-5,0,PI/2))}
  k.add(new T.CylinderGeometry(2.62,2.62,7.300,30,1,true,0,PI*.62),HUL,0,k.m(0,4.05,-5,PI/2,PI/2,-.2,1,1,1).multiply(k.m(0,0,0,0,0)),1);
  k.gl(new T.CylinderGeometry(2.6,2.6,7.300,30,1,true,0,PI),k.m(0,4.05,-5,0,0,PI/2));
  k.bx(7.300,2.4,.2,0,5.3,-7.300,HUL);for(let i=0;i<4;i++)k.pane(1.3,.9,-2.700+i*1.8,5.7,-7.42,PI);
  k.fine(()=>{k.bx(3,.9,.8,-1.900,4.5,-6.7,STL);k.bx(.8,.5,.06,-1.900,5.4,-6.4,TEA,1);k.cy(.5,.5,1.7,1.7,4.9,-6.6,COR,0,14);k.cy(.5,.5,1.7,2.9,4.9,-6.6,YEL,0,14)});
  // control tower
  k.at(-6.200,0,-5,0,()=>{
    k.cy(1.1,1.4,6,0,6.600,0,HUL,0,24);
    k.win(1.18,6.300,4,.6,.7);
    k.la([[1,9.300],[2,10],[2.1,10.2]],0,0,0,HUL);
    k.pano(2.3,2,10.900,1.5,12);
    k.la([[2.3,11.600],[2.6,11.700],[2.5,12],[.5,12.5],[0,12.5]],0,0,0,PET,0,30,1);
    k.to(2.6,.08,0,11.8,0,COR);
    k.ant(.6,12.300,0,2,RED);
    k.ladder(1.45,0,4,9.600,PI/2)
  });
  k.dish(-6.7,12.200,-5.5,.8,-.6);
  k.pipe([[7,4,-4],[7.5,4.9,-2],[7,4.200,0],[6.300,4.200,2]],.12,COR);k.pipe([[3,1.4,-6.5],[0,1.2,-6.5],[-5,1.4,-6.5]],.25,STL);
  [[6.7,5.9,COR],[6,4.5,TEA],[6.9,3.1,YEL],[-6.7,4.900,PET],[-6.2,3.4,COR]].forEach(([x,z,c],i)=>k.crate(x,4.050,z,.85,c,i*.13));
  k.crate(6.7,4.9,5.900,.85,PET,.2);
  k.sign('SUB DOCK',4.4,0,7.100,-2.2,0,AMB)},
  dyn:[{at:[0,0,0],mk(k){
    for(const s of[-1,1]){k.bx(.45,6.500,.45,s*6.3,7.300,0,COR);k.fine(()=>{for(let i=0;i<6;i++)k.st([s*6.3,4.300+i,-.2],[s*6.3,5.300+i,.3],.05,YEL,4)})}
    k.bx(13.200,.55,.7,0,10.600,0,COR);
    k.bx(12.500,.1,.75,0,10.3,0,YEL,0,0,0,0,4);
    k.bx(1.200,.5,1,0,10.2,0,DRK);
    k.lamp(2,10.2,0,AMB,3)
  },an:(o,t)=>o.position.z=2.500+S(t*.21)*3},{at:[0,8.400,0],mk(k){
    k.cy(.05,.05,3,0,.4,0,DRK,0,6);
    k.bx(1.4,.3,.5,0,-1.100,0,YEL);
    for(const s of[-1,1])k.st([s*.6,-1.2,0],[s*.5,-1.8,0],.07,DRK)
  },an:(o,t)=>{
    o.position.z=2.500+S(t*.21)*3;
    o.position.y=8.500+S(t*.5)*.5;
    o.position.x=S(t*.13)*2
  }}]},

turbine:{name:'Current turbine',r:6,h:22,pow:32,txt:'Ocean currents turn into power.',mk(k){
  k.legs(3,3.700,.5,1.600);k.cy(1.500,2.7,1.200,0,1.900,0,GRY,0,26);k.fine(()=>{for(let i=0;i<14;i++){const a=i/14*TAU;k.cy(.1,.1,.2,S(a)*2.200,2.400,C(a)*2.2,DRK,0,6)}});
  k.la([[1.2,2.4],[.95,5],[.7,11],[.62,17]],0,0,0,HUL,0,26);k.to(.85,.08,0,7.200,0,TEA,1);k.to(.74,.14,0,10.3,0,COR);k.ladder(0,.95,2.500,15.800);
  k.rb(1.200,1.300,.9,.3,0,16.900,0,PET);
  for(const s of[-1,1]){
    k.pipe([[0,16.900,0],[s*2,17.500,0],[s*4.2,17.200,0]],.36,HUL);
    k.st([0,14,0],[s*3,17.200,0],.13,STL);
    k.cap(.8,2.300,s*4.4,17.200,.1,HUL,0,PI/2);
    for(const z of[-.8,-.3,.2])k.to(.82,.07,s*4.4,17.200,z,STL,0,0,0,TAU,22);
    k.to(.83,.13,s*4.4,17.200,.9,COR,0,0,0,TAU,22);
    k.bx(.12,1.300,1.200,s*4.4,18.300,-1.300,COR);
    k.beacon(s*4.4,17.9,.1,s>0?'#3cf08c':RED,4.2,1.7);
    k.pane(.5,.35,s*5.200,17.300,.1,s*PI/2)
  }
  k.at(2.700,0,-1.900,.9,()=>{k.rb(2.200,1.700,1.500,.2,0,1.500,0,HUL);k.bx(.7,1.150,.1,-.4,1.3,.76,PET);k.pane(.5,.45,.55,1.600,.78);k.bx(.9,.1,.12,0,2.150,.78,TEA,1)});
  k.pipe([[1.2,3,-.6],[1.900,3.100,-1.200],[2.500,2.200,-1.700]],.16,COR);
  towerBands(k)},
  dyn:[-1,1].map(s=>({at:[s*4.4,17.200,2],mk:k=>rotor(k,1),an:(o,t)=>o.rotation.z=t*.95}))},

kelp:{name:'Kelp farm',r:9,h:12,pow:-3,air:44,txt:'Grows food and makes air.',mk(k){
  for(const x of[-6.500,6.500])for(const z of[-6,0,6]){k.legs(1,0,.36,1.600,x,z)}
  for(let i=-2;i<3;i++){
    k.rb(13.300,.7,1.600,.3,0,1.700,i*2.8,HUL);
    k.bx(12.700,.1,1.200,0,2.080,i*2.8,'#5b4632');
    k.bx(12.800,.09,.1,0,2.050,i*2.8+.83,PNK,1);
    k.fine(()=>{k.st([-6.300,2.350,i*2.8-.65],[6.300,2.350,i*2.8-.65],.06,GRY,6);for(let j=0;j<7;j++)k.st([-6+j*2,1.300,i*2.8],[-6+j*2,1.300,i*2.8+(i<2?2.8:0.1)],.07,STL,5)})
  }
  for(const z of[-7,7]){
    k.bx(14,.35,.35,0,10,z,HUL);
    k.bx(14,.12,.4,0,9.750,z,YEL,0,0,0,0,4);
    for(const x of[-6.800,0,6.800]){k.cy(.2,.3,15,x,3,z,HUL,0,12);k.lamp(x,10.500,z,TEA,3)}
    k.fine(()=>{for(let i=0;i<7;i++)k.st([-6.800+i*2,8.900+(i%2),z],[-4.800+i*2,8.900+((i+1)%2),z],.05,STL,4)})
  }
  k.at(-8,0,0,-PI/2,()=>{
    k.legs(2,1.500,.35,1.800,0,0,0.25);
    k.cap(1.500,2.600,0,3.200,0,HUL,0,0,0,PI/2);
    k.to(1.530,.12,.9,3.200,0,COR,0,0,PI/2);
    k.to(1.530,.12,-.9,3.200,0,COR,0,0,PI/2);
    for(const x of[-1.700,0,1.700])k.round(.48,x,3.400,1.460,0,-.1);
    k.pipe([[0,4.600,0],[0,5.700,-.4],[0,5.900,-1.600]],.2,GREENPIPE)
  });
  for(let i=0;i<3;i++){k.cy(.75,.75,2.600,8,2.700,-3+i*3,i==1?TEA:GRY,0,20);k.sp(.75,8,4,-3+i*3,HUL,0,1,.55,1);k.to(.77,.06,8,2.200,-3+i*3,DRK);k.legs(1,0,.3,1.4,8,-3+i*3)}
  k.pipe([[8,4.5,-3],[8.200,5.100,-1.500],[8,4.5,0],[8.200,5.100,1.500],[8,4.5,3]],.12,COR);
  k.crate(-5.700,2.100,7.700,.7,GRN,.1);k.man(-3,2.100,1.400,.4,YEL);k.man(4,2.100,-1.400,2,COR);k.sign('KELP + AIR',3.2,0,10,7.250,0,LIM)},
  kelp(k){
    for(let i=-2;i<3;i++)for(let j=0;j<26;j++)for(let q=0;q<2;q++)blade(k,-6.100+j*.49+hash(i,j)*.2,2.1,i*2.8+(q-.5)*.5+hash(j,q)*.2,.42,3.8+hash(i+q,j)*2.700,hash(j,i+q)*3,hash(i*3+q,j)>.6?'#4f9d36':hash(j,q)>.5?'#86ba3e':'#a9c94a')
  },
  dyn:[{at:[0,9.300,0],mk(k){
    k.rb(1.800,.8,14,.3,0,.2,0,COR);
    k.bx(1.300,.1,12.600,0,-.25,0,PNK,1);
    k.fine(()=>{for(let i=0;i<6;i++){k.cy(.1,.1,1,0,-.700,-5.600+i*2.240,GRY,0,6);k.bx(.8,.08,.5,0,-1.200,-5.600+i*2.240,STL)}});
    k.rb(1.400,1,1.900,.3,0,1,0,HUL);
    k.pane(1.100,.5,0,1.100,.97);
    k.pane(1.100,.5,0,1.100,-.97,PI);
    k.lamp(0,1.800,0,YEL,3.4)
  },an:(o,t)=>o.position.x=S(t*.16)*5.300}]},

garden:{name:'Coral garden',r:5,h:8,joy:1,txt:'Homes nearby attract more people.',mk(k){
  k.la([[0,.75],[3,.75],[3,.55],[4.5,.5],[4.8,.3],[5,-1],[5.200,-4]],0,0,0,CRM);
  k.la([[0,.9],[2.600,.9],[2.850,1.05],[3.050,1],[3.100,.6]],0,0,0,HUL);
  k.cy(2.600,2.600,.1,0,.95,0,SND,0,32);
  k.to(3.080,.05,0,.72,0,TEA,1);
  [[0,.2,PNK,3.300],[1.500,.8,COR,2],[-1.400,1,YEL,1.900],[.3,-1.500,VIO,2.200],[-1.300,-.9,COR,1.500],[1.500,-.9,'#ff5f8a',1.700]].forEach(([x,z,c,h],i)=>coral(k,x,.95,z,c,h,i));
  k.add(new T.TorusGeometry(3.950,.26,12,50,PI),HUL,0,k.m(0,.5,0,0,.6),1);
  k.add(new T.TorusGeometry(3.700,.06,6,50,PI),TEA,1,k.m(0,.5,0,0,.6));
  k.add(new T.TorusGeometry(3.950,.18,10,50,PI),COR,0,k.m(0,.5,0,0,.6+PI/2));
  k.fine(()=>{
    for(let i=0;i<4;i++){
      const a=i*PI/2;
      k.add(new T.TorusGeometry(3.500,.16,6,14,.85),'#b98552',0,k.m(0,1,0,PI/2,a-.4,0,1,1,.6));
      for(const s of[-.3,.3])k.bx(.1,.5,.3,S(a+s)*3.500,.75,C(a+s)*3.5,DRK,0,a+s);
      k.cy(.05,.09,1.700,S(a+.78)*4.500,1.300,C(a+.78)*4.5,GRY,0,8)
    }
    for(let i=0;i<14;i++)k.sp(.15+hash(i,1)*.15,S(i*2.4)*(1.600+hash(i,4)),1,C(i*2.4)*(1.6+hash(i,4)),i%2?GRY:CRM,0,1,.6,1,7);
    k.add(new T.CylinderGeometry(.5,.5,.12,5),COR,0,k.m(-.6,1.030,2.100,0,.3))
  });
  for(let i=0;i<4;i++){const a=i*PI/2+.78;k.lamp(S(a)*4.5,2.250,C(a)*4.5,AMB,3.400)}k.man(3.800,.52,1.200,-1.900,YEL);k.man(4.200,.52,.5,-1.700,PNK);k.man(-1.200,.52,-4,.3,TEA)}},

market:{name:'Harbor market',r:9,h:12,pow:-8,joy:1,need:60,txt:'Food stalls under a glass roof. Homes nearby attract more people.',mk(k){
  for(const x of[-5.600,0,5.600])for(const z of[-3.800,3.800])k.legs(1,0,.42,2.200,x,z);
  k.rb(15.600,.7,10,1.600,0,2.300,0,HUL);k.rb(14.800,.08,9.200,1.300,0,2.690,0,'#a8764c');k.rb(15.700,.12,10.100,1.600,0,2.350,0,TEA,0,1);
  for(let i=0;i<9;i++){
    const x=-6.400+i*1.600;
    k.add(new T.TorusGeometry(4.200,i%4?.1:.2,8,30,PI),i%4?HUL:COR,0,k.m(x,4,0,0,PI/2));
    for(const s of[-1,1])k.cy(.14,.18,1.500,x,3.300,s*4.200,i%4?HUL:COR,0,8)
  }
  for(const a of[.5,1.050,PI/2,2.090,2.640])k.st([-6.400,4+S(a)*4.200,C(a)*4.200],[6.400,4+S(a)*4.2,C(a)*4.2],.06,HUL);
  k.gl(new T.CylinderGeometry(4.200,4.200,12.800,36,1,true,0,PI),k.m(0,4,0,0,0,PI/2));
  [[-5,-2.700,0,COR],[-2.300,-2.700,0,TEA],[.4,-2.700,0,YEL],[3.100,-2.700,0,PNK],[-3.700,2.700,PI,VIO],[-1,2.700,PI,LIM],[1.700,2.700,PI,COR],[4.400,2.700,PI,TEA]].forEach(a=>stall(k,a[0],2.730,a[1],a[2],a[3]));
  k.fine(()=>{
    for(let r=-1;r<2;r+=2)for(let i=0;i<13;i++)k.sp(.14,-6+i,6.700-.35*S(i/2*PI)**2,r*1.200,i%2?AMB:COR,1,1,1.2,1,7);
    for(let i=0;i<9;i++)k.man(-5.500+i*1.350,2.730,(hash(i,3)-.5)*2,hash(i,9)*6,[COR,YEL,TEA,PNK,CRM,GRN][i%6]);
    for(let i=0;i<3;i++){const x=-5+i*5;k.cy(.5,.5,.06,x,3.350,0,CRM,0,14);k.cy(.05,.05,.65,x,3.020,0,DRK,0,6)}
  });
  k.lamp(-3,6.200,0,AMB,8);
  k.lamp(3,6.200,0,AMB,8);
  for(const s of[-1,1])k.at(s*6.700,0,0,s*PI/2,()=>{k.sign('HARBOR MARKET',5.600,0,5.900,.15,0,AMB,'#1b2f45');k.bx(5.900,1.150,.12,0,5.900,.05,DRK)});
  k.rail([[-7.500,2.7,-3.500],[-7.500,2.7,-1.600]]);
  k.rail([[-7.500,2.7,1.600],[-7.500,2.7,3.500]]);
  k.rail([[7.500,2.7,-3.500],[7.500,2.7,-1.600]]);
  k.rail([[7.500,2.7,1.6],[7.500,2.7,3.5]]);
  k.crate(6.800,2.7,4.200,.7,COR,.3);
  k.crate(-6.800,2.7,-4.200,.7,TEA,.2)}},

aqua:{name:'Reef aquarium',r:9,h:24,pow:-12,joy:1,need:40,txt:'A night out for the neighborhood. Homes nearby attract more people.',mk(k){
  k.legs(8,6.300,.55,2.800);
  k.la([[0,2.4],[7.200,2.600],[8.200,3.200],[8.300,3.700],[7.900,3.900]],0,0,0,HUL);
  k.pano(6.600,7.300,4.700,1.700,28);
  k.la([[7.300,5.500],[7.700,5.600],[7.700,5.950],[5.300,6.300],[4.900,6.400]],0,0,0,HUL);
  k.to(8.300,.09,0,3.500,0,AMB,1);
  k.to(7.720,.1,0,5.750,0,COR);
  k.ring(7.400,5.980,30);
  k.cy(5,5.200,.5,0,6.500,0,PET,0,44);
  k.cy(4.600,4.600,.25,0,6.850,0,SND,0,40);
  k.gl(new T.CylinderGeometry(4.900,4.900,9.500,56,1,true),k.m(0,11.400,0));
  k.gl(new T.CylinderGeometry(4.780,4.780,9.500,56,1,true),k.m(0,11.4,0));
  for(let i=0;i<8;i++){const a=i/8*TAU;k.cy(.13,.13,9.700,S(a)*4.950,11.400,C(a)*4.950,HUL,0,8)}for(const y of[9.800,13])k.to(4.950,.08,0,y,0,HUL);
  k.la([[0,6.900],[1.700,6.900],[1.400,8],[.9,9.300],[1.200,10.200],[.5,11.400],[0,11.700]],0,0,0,'#7c6f78',0,14,8);
  [[0,.2,PNK,3,11.300],[1.200,.8,COR,2.300,7.900],[-1.300,.6,YEL,2.200,8],[.8,-1.200,VIO,2.300,8],[-2.600,-1.700,PNK,2.200,6.950],[2.900,-.9,'#ff5f8a',2.300,6.950],[2,2.600,YEL,1.800,6.95],[-2.300,2.300,VIO,2,6.950]].forEach(([x,z,c,h,y],i)=>coral(k,x,y,z,c,h,i));
  k.la([[4.700,16],[5.900,16.200],[7,16.900],[7.100,17.300],[6.800,17.450]],0,0,0,HUL);
  k.pano(6.300,6.600,18.300,1.700,26);
  k.la([[6.300,19.100],[7,19.200],[7,19.550],[4,20.500],[1.500,21.100],[.8,21.900]],0,0,0,HUL);
  k.to(7.080,.09,0,17.100,0,TEA,1);
  k.to(7.020,.11,0,19.400,0,COR);
  k.ring(6.750,19.550,28);
  k.to(4.500,.12,0,16,0,'#bff8ff',1);
  // spiral ramp
  {
    const p=[];
    for(let i=0;i<=26;i++){const a=i/26*TAU*1.25;p.push([S(a)*6.050,6.300+i/26*10,C(a)*6.05])}
    k.pipe(p,.17,COR);
    k.fine(()=>p.forEach((q,i)=>{if(i<26){const a=i/26*TAU*1.25;k.bx(1.100,.1,1.300,q[0],q[1]+.2,q[2],GRY,0,a,0,0);k.st(q,[q[0]*.82,q[1],q[2]*.82],.06,STL,5)}}));
    k.rail(p.filter((_,i)=>i%2==0).map(q=>[q[0]*1.080,q[1]+.25,q[2]*1.080]))
  }
  k.at(0,0,0,0,()=>{
    k.rb(3.400,.25,2.600,.4,0,5.700,8.200,COR);
    for(const s of[-1,1])k.cy(.1,.1,3,s*1.400,4.300,9.200,GRY,0,8);
    k.rb(3.600,.4,3,.5,0,3.200,8.700,HUL);
    k.legs(2,1.200,.3,3,0,9.300,.25);
    k.pane(2,1.700,0,4.600,7.450);
    k.sign('AQUARIUM',4,0,6.400,9.300,0,TEA)
  });
  for(let i=0;i<6;i++)k.man(S(i+.4)*6.700,6.050,C(i+.4)*6.7,i+.4+PI,[COR,YEL,TEA,PNK,CRM,GRN][i]);
  k.man(-.8,3.400,9,0,PNK);
  k.man(.7,3.400,8.500,2.900,YEL);
  k.vent(2.600,20.700,1.200,1,1);
  k.ant(0,21.600,0,2,TEA);
  k.lamp(0,14,0,'#9ff6ff',16)},
  dyn:[[1,3.400,9.500,'#ffc23d'],[-1,2.700,12.200,'#ff7e5c'],[1,3.900,14,'#7fe3ff']].map(([d,r,y,c])=>({at:[0,y,0],mk(k){
    for(let i=0;i<9;i++){const a=i/9*TAU+hash(i,r)*.4,R=r+hash(i,2)*.6;k.at(S(a)*R,S(i*2)*.8,C(a)*R,a+d*PI/2,()=>fishShape(k,c,.42))}
  },an:(o,t)=>{
    o.rotation.y=d*t*.28;
    o.position.y=y+S(t*.6+r)*.3
  }}))},

lab:{name:'Marine lab',r:9,h:17,pow:-12,need:80,txt:'Each lab brings another school of fish. The first one brings a whale.',mk(k){
  k.legs(6,3.400,.5,4.200);
  for(let i=0;i<3;i++){const a=i/3*TAU;
  k.at(0,0,0,a,()=>{k.legs(2,.9,.4,3.600,0,6.200,.25);k.cy(1.750,1.750,4.800,0,5.400,4.600,HUL,0,32,PI/2);for(const z of[2.800,4,5.200,6.400])k.to(1.780,.1,0,5.400,z,z==5.200?COR:STL,0,0,0,TAU,30);
    if(i<2){
      k.gl(new T.SphereGeometry(1.700,30,20),k.m(0,5.400,7.100));
      k.to(1.700,.14,0,5.400,7.050,DRK,0,0);
      k.fine(()=>{k.cy(1.300,1.300,.12,0,4.500,7.200,STL,0,24);k.bx(1.200,.5,.4,0,4.900,7.700,PET);k.bx(1,.35,.05,0,5.300,7.800,TEA,1,0,-.3);k.man(-.3,4.550,7,.2,HUL)});
      k.lamp(0,6.700,7,AMB,3)
    }
    else{k.sp(1.750,0,5.400,7,HUL,0,1,1,.45);k.round(.9,0,5.400,7.840,0);k.at(0,3.500,8,0,()=>{k.rb(2.800,.3,1.800,.3,0,0,0,GRY);k.rail([[-1.300,.15,.8],[1.300,.15,.8]])})}
    for(const s of[-1,1])for(const z of[3.400,4.600,5.800]){k.bx(.3,.95,.95,s*1.640,5.600,z,DRK);k.pane(.75,.75,s*1.810,5.600,z,s*PI/2)}
    k.fine(()=>{k.pipe([[1.300,6.700,2.600],[1.300,7.100,4],[1.300,6.700,6]],.12,i?COR:TEA);k.bx(.8,.08,4,0,7.150,4.500,GRY);k.vent(-.5,7.150,3.400,.7,PI/2)});
    k.rail([[.45,7.180,2.600],[.45,7.180,6.400]],.5)})}
  k.la([[2.400,3.700],[3.100,4.200],[3.200,6],[3,8.500]],0,0,0,HUL);
  k.la([[2.900,8.400],[4,8.700],[4.100,9],[3.900,9.200]],0,0,0,HUL);
  k.pano(3.200,3.700,10.100,1.900,16);
  k.la([[3.200,11],[3.700,11.100],[3.700,11.400],[1,11.900],[0,11.900]],0,0,0,PET,0,36,1);
  k.to(4.100,.08,0,8.900,0,TEA,1);
  k.ring(3.550,11.400,18);
  for(let i=0;i<3;i++){
    const a=i/3*TAU+PI/3;
    k.at(S(a)*3.900,0,C(a)*3.900,a,()=>{
      k.legs(1,0,.3,2.400,0,.6);
      k.cy(.75,.85,.4,0,2.500,.6,DRK,0,18);
      k.cy(.62,.62,2.400,0,3.900,.6,['#59ff9a',TEA,'#ff9ad0'][i],.85,18);
      k.gl(new T.CylinderGeometry(.75,.75,2.500,20,1,true),k.m(0,3.900,.6));
      k.cy(.8,.75,.35,0,5.300,.6,GRY,0,18);
      k.lamp(0,3.900,.6,['#59ff9a',TEA,'#ff9ad0'][i],5)
    })
  }
  k.ant(1.500,11.700,1.300,2.800,RED);k.vent(-1.600,11.600,1.200,1);k.at(0,0,0,PI/3,()=>k.sign('MARINE LAB',3.400,0,7.600,3.500,0,TEA))},
  dyn:[{at:[0,11.900,0],mk(k){
    k.cy(.3,.4,.8,0,.4,0,GRY,0,14);
    k.dish(0,.5,0,1.900)
  },an:(o,t)=>o.rotation.y=t*.35},{at:[0,0,0],mk(k){
    k.cap(.55,1,0,0,0,YEL,0,PI/2);
    k.round(.38,0,0,1.050,0);
    for(const s of[-1,1]){k.cy(.24,.24,.5,s*.75,0,-.3,DRK,0,12,PI/2);k.st([s*.4,-.4,.5],[s*.5,-.6,1.300],.06)}
    k.lamp(0,.55,.6,'#fff0b8',3.600)
  },an:(o,t)=>{
    const a=t*.23;
    o.position.set(S(a)*8.300,9+S(t*.7)*.9,C(a)*8.3);
    o.rotation.y=a+PI/2
  }}]},

airplant:{name:'Air plant',r:8.500,h:17,pow:-20,air:120,need:110,txt:'Splits seawater into a lot of fresh air.',mk(k){
  k.legs(6,6.200,.5,2);k.la([[0,1.700],[7.500,1.800],[7.900,2.200],[7.900,2.600],[0,2.700]],0,0,0,HUL);k.to(7.920,.08,0,2.400,0,TEA,1);k.ring(7.700,2.690,34);
  [[0,-3.900,2,9],[-3.700,2.400,1.900,7.500],[3.700,2.400,1.900,7.5]].forEach(([x,z,r,h],i)=>{
    k.cy(r*1.080,r*1.150,.6,x,2.900,z,DRK,0,30);
    k.cy(r,r,h,x,3+h/2,z,HUL,0,34);
    k.sp(r,x,3+h,z,HUL,0,1,.5,1,28);
    for(let j=1;j<5;j++)k.to(r*1.020,.09,x,3+j*h/5,z,j==3?COR:STL,0,PI/2,0,TAU,30);
    const y=3+h*.8;
    k.la([[r,-.1],[r+.8,-.08],[r+.8,.05],[r,.06]],x,y,z,GRY);
    k.ring(r+.75,y+.05,14,x,z);
    k.ladder(x+r+.12,z,2.700,y,PI/2);
    k.sign(['O2','O2','H2O'][i],1.300,x+S(x/4)*(r+.06),6,z+C(x/4)*(r+.06),x/4,'#ffffff','#0b6f86');
    k.fine(()=>{k.cy(.35,.35,.5,x,3+h+r*.55,z,STL,0,12);k.cy(.5,.5,.12,x,3+h+r*.55+.3,z,COR,0,12)})
  });
  k.cy(1.500,1.700,1,0,3.200,1.300,PET,0,28);
  k.cy(1,1,7.500,0,7.300,1.300,'#8cf5ff',.75,24);
  k.gl(new T.CylinderGeometry(1.350,1.350,7.600,30,1,true),k.m(0,7.300,1.3));
  for(let i=0;i<4;i++)k.to(1.370,.1,0,4.300+i*2,1.300,HUL,0,PI/2,0,TAU,26);
  k.la([[1.500,11],[1.700,11.200],[1.700,11.800],[.8,12.600],[.6,14]],0,0,1.300,HUL);
  k.to(.62,.1,0,14,1.300,COR);
  k.lamp(0,8,1.300,'#8cf5ff',14);
  k.pipe([[0,12.300,-3.900],[0,13.500,-2.500],[0,12.900,-.6],[0,12.200,.6]],.3,COR);
  for(const s of[-1,1]){
    k.pipe([[s*3.700,11.300,2.400],[s*3.300,12.300,2.200],[s*1.700,12,1.700],[s*1,11.500,1.400]],.26,TEA);
    k.pipe([[s*1.300,3.200,1.600],[s*2,3.500,3.500],[s*3.700,3.300,4.700]],.22,STL)
  }
  k.at(0,2.700,5.400,0,()=>{k.rb(3.600,2.100,2,.3,0,1.050,0,HUL);k.pane(2,.8,.5,1.300,1.030,0,0,3);k.bx(.8,1.500,.1,-1.200,.8,1,PET);k.vent(0,2.100,0,1.100)});
  k.man(-1.600,2.700,6.900,.3,YEL);
  k.man(5.900,2.700,-1.500,1.300,COR);
  k.man(-5.500,2.700,-2.300,4,CRM)}},

tower:{name:'Skyline tower',r:8,h:47,pow:-24,air:-40,home:90,need:140,txt:'A twisting landmark with room for ninety.',mk(k){
  k.legs(6,5.500,.65,2.400);
  k.la([[0,2],[6.600,2.200],[7.600,2.900],[7.700,3.400],[7.300,3.600],[0,3.700]],0,0,0,HUL);
  k.to(7.700,.09,0,3.200,0,TEA,1);
  k.pano(4.700,4.800,4.900,2.400,18);
  k.ring(7.200,3.650,30);
  k.fine(()=>{for(let i=0;i<8;i++){const a=i/8*TAU;k.cy(.55,.45,.5,S(a)*6.200,3.900,C(a)*6.200,CRM,0,12);k.plant(S(a)*6.2,4.100,C(a)*6.2,1.500,i%2?GRN:LIM)}});
  const N=16;for(let i=0;i<N;i++){const y=6.200+i*2.200,t=i/(N-1),R=5.200*(1-.36*t*t)+(i==0?.3:0),rot=t*2.300;
    if(i==7||i==12){
      slab(k,loop(R+.7,.17,60,rot),y,.35,HUL);
      wall(k,loop(R*.62,.06,40,rot),y+.35,1.850,12);
      k.ring(R*.9,y+.35,18);
      k.fine(()=>{for(let j=0;j<6;j++){const a=j/6*TAU+rot;k.at(0,0,0,a,()=>{k.plant(0,y+.35,R*.8,1.200,j%2?LIM:GRN)})}});
      for(let j=0;j<3;j++){const a=j/3*TAU+rot;k.cy(.22,.22,1.900,S(a)*R*.92,y+1.250,C(a)*R*.92,HUL,0,10)}
      tree(k,S(rot+1)*R*.75,y+.35,C(rot+1)*R*.75,.6,j2(i));
      k.to(R*.8,.05,0,y+2.100,0,AMB,1);
      continue
    }
    slab(k,loop(R+.55,.17,60,rot),y,.32,HUL);wall(k,loop(R,.17,60,rot),y+.32,1.880,Math.round(R*4));if(i%2)slab(k,loop(R+.6,.17,60,rot),y+.1,.1,i%4==1?TEA:AMB,1);
    k.fine(()=>{const P=loop(R+.02,.17,Math.round(R*4)*1,rot);P.forEach(p=>k.st([p[0],y+.3,p[1]],[p[0],y+2.200,p[1]],.05,HUL,4))});k.rail(loop(R+.45,.17,24,rot).map(p=>[p[0],y+.32,p[1]]),.5,GRY,1)}
  const y=6.200+N*2.200,R=3.500;
  slab(k,loop(R+.5,.17,60,2.300),y,.5,HUL);
  k.ring(R*.95,y+.5,16);
  for(let i=0;i<3;i++){const a=i/3*TAU+2.300;k.pipe([[S(a)*R*.95,y+.4,C(a)*R*.95],[S(a)*R*.7,y+2,C(a)*R*.7],[0,y+4.200,0]],.16,HUL);k.lamp(S(a)*R,y+.9,C(a)*R,COR,3)}
  k.cy(.05,.2,2.200,0,y+4.700,0,GRY,0,8);
  k.lamp(0,y+5.900,0,RED,9);
  k.vent(.8,y+.5,.4,1.100);
  k.at(0,0,0,0,()=>{k.rb(3.300,.25,2.500,.4,0,6.200,5.600,COR);k.sign('SKYLINE',3.200,0,6.700,6.500,0,AMB);k.pane(1.600,1.800,0,4.650,4.900)});
  for(let i=0;i<4;i++)k.man(S(i*1.700)*6.600,3.700,C(i*1.7)*6.600,i*1.700,[COR,YEL,TEA,PNK][i])}},

yard:{name:'Shipyard',r:10,h:16,pow:-20,need:180,txt:'Builds bigger subs. Adds a cargo hauler to the docks.',mk(k){
  for(const x of[-7,0,7])for(const z of[-5,5])k.legs(1,0,.55,2,x,z);
  k.rb(18,.9,13.500,1.400,0,2.100,0,HUL);
  k.rb(16.500,.08,12,1,0,2.580,0,'#5d7680',0,0,2);
  for(const s of[-1,1]){k.bx(17,.12,.5,0,2.620,s*5.700,YEL,0,0,0,0,4);k.bx(17,.1,.12,0,2.640,s*4.900,GRY)}
  k.rb(18.100,.12,13.600,1.4,0,2.200,0,TEA,0,1);
  for(let i=0;i<5;i++){const x=-5+i*2.500;k.add(new T.TorusGeometry(2.250,.2,6,18,PI),STL,0,k.m(x,4.900,0,PI,PI/2));k.bx(.3,1,4,x,3,0,DRK)}
  // the sub on the slip: finished bow, open ribs aft
  k.cy(1.900,1.900,4.500,-2.200,5.100,0,COR,0,34,0,0,PI/2);
  k.sp(1.900,-4.450,5.100,0,HUL,0,1.150,1,1,28);
  k.at(-5.900,5.300,0,-PI/2,()=>k.round(1.050,0,0,.42,0));
  for(let i=0;i<8;i++)k.to(1.860-.05*i*(i>4),.08,.3+i*.65,5.100,0,GRY,0,0,PI/2,TAU,26);
  for(let i=0;i<8;i++){const a=i/8*TAU;k.st([0,5.100+S(a)*1.800,C(a)*1.800],[5,5.100+S(a)*1.600,C(a)*1.6],.06)}
  k.bx(1.700,1.200,1.100,-2.300,7.400,0,HUL);
  k.pane(1.200,.5,-2.300,7.500,.57);
  k.pane(1.200,.5,-2.300,7.500,-.57,PI);
  k.fine(()=>{k.bx(4.500,.1,1.500,2.500,4.100,0,'#7b8b90');k.cy(.6,.6,1.800,3.700,4.900,0,TEA,0,16,0,0,PI/2);k.bx(.9,.9,.9,1.700,4.700,0,YEL)});
  k.at(0,0,-6,0,()=>{
    k.rb(9,3.400,2.200,.4,0,4.300,0,HUL);
    k.pane(7.600,1.100,0,4.900,1.150,0,0,8);
    k.pane(7.600,1.1,0,4.900,-1.150,PI,0,8);
    k.bx(9.200,.25,2.500,0,6.100,0,PET);
    for(let i=0;i<4;i++)k.bx(1.700,1.300,.12,-3.300+i*2.200,3.400,1.110,STL);
    k.vent(-2.500,6.200,0,1.200);
    k.vent(2,6.200,0,1.200);
    k.dish(3.700,6.100,0,.8,.8);
    k.sign('SHIPYARD',4.600,0,7.100,.3,0,AMB);
    k.sign('SHIPYARD',4.600,0,7.1,.2,PI,AMB)
  });
  [[-7.300,4,COR],[-7.200,2.600,TEA],[7.300,3.800,YEL],[7.100,-3.800,PET]].forEach(([x,z,c],i)=>{k.crate(x,2.600,z,1,c,i*.2);if(i%2)k.crate(x,3.600,z,.8,STL,.4)});
  k.fine(()=>{for(let i=0;i<4;i++)k.cy(.3,.3,3.400,5.500,2.950+(i>2?.55:0),4+i%3*.62-.2,GRY,0,12,0,0,PI/2)});
  [[-3.500,3.400,3],[1,3.200,3.300],[4,-2.700,.4],[6,1.600,5]].forEach(([x,z,a],i)=>k.man(x,2.620,z,a,i%2?YEL:COR));
  for(const x of[-8.400,8.400])for(const z of[-5.800,5.800]){k.st([x,2.500,z],[x,5.500,z],.09);k.lamp(x,5.700,z,AMB,4.500)}},
  dyn:[1,-1].map(s=>({at:[0,2.600,0],mk(k){
    for(const z of[-5,5]){k.bx(1.900,.5,.7,0,.35,z,DRK);k.bx(.5,8,.5,0,4.400,z,COR);k.fine(()=>{for(let i=0;i<7;i++)k.st([-.25,.8+i,z],[.25,1.800+i,z],.05,YEL,4)})}
    k.bx(.9,.8,11.200,0,8.600,0,COR);
    k.bx(.95,.15,10.500,0,8.200,0,YEL,0,0,0,0,4);
    k.rb(1.200,.9,1.300,.2,0,7.800,s*2,HUL);
    k.pane(.9,.5,0,7.900,s*2+.67);
    k.pane(.9,.5,0,7.900,s*2-.67,PI);
    k.st([0,7.600,0],[.5*s,6,.4],.13,YEL);
    k.st([.5*s,6,.4],[0,4.900,.8],.1,YEL);
    k.sp(.2,.5*s,6,.4,DRK);
    k.lamp(0,4.750,.85,'#bfe9ff',5)
  },an:(o,t)=>o.position.x=s*3.700+S(t*.17+s)*2.600}))},

vent:{name:'Vent power plant',r:7.500,h:19,pow:220,need:220,vent:1,txt:'Sits on a hot vent down on the ledge. Enough power for a whole district.',mk(k){
  k.legs(6,6,.7,4.600);k.la([[3.300,3.600],[6.400,4],[7.300,4.600],[7.400,5.200],[7,5.500],[4.500,5.700]],0,0,0,HUL);k.to(7.420,.1,0,4.900,0,'#ff8a3c',1);k.ring(7,5.520,32);
  k.la([[4.900,5.600],[4.300,8],[3.600,11],[3.400,13],[3.700,15.500],[4.100,16.800],[3.900,16.900],[3.500,15.500],[3.200,13]],0,0,0,HUL,0,48);
  for(const[r,y,c]of[[4.450,7.500,STL],[3.700,10.700,COR],[3.450,13.400,STL]])k.to(r,.16,0,y,0,c);
  k.to(4,.14,0,16.850,0,'#ff8a3c',1);
  k.cy(3.300,3.300,.1,0,15.200,0,'#ff6a1c',1,34);
  k.cy(2.700,2.200,3,0,2.800,0,'#ff7a2c',.9,24);
  k.la([[3.500,12.200],[5.100,12.400],[5.100,12.550],[3.500,12.600]],0,0,0,GRY);k.ring(5,12.550,24);k.ladder(0,4.700,5.600,12.400);
  for(let i=0;i<6;i++){
    const a=i/6*TAU;
    k.at(0,0,0,a,()=>{
      if(i%2){
        k.cap(1,3,0,7.800,5.700,HUL);
        k.to(1.030,.09,0,8.800,5.700,'#ff8a3c',1);
        k.to(1.030,.1,0,6.900,5.700,STL);
        k.pipe([[0,10.200,5.700],[0,11.300,5.200],[0,11.500,3.800]],.32,COR);
        k.fine(()=>{k.cy(.42,.42,.12,0,6.300,6.750,RED,0,14,PI/2);k.cy(.07,.07,.4,0,6.300,6.600,GRY,0,8,PI/2)})
      }else{
        k.rb(2.400,2.300,1.800,.3,0,6.700,5.600,PET);
        k.pane(1.800,.7,0,7.100,6.530,0,0,3);
        k.fine(()=>{for(let j=0;j<5;j++)k.bx(1.900,.08,.12,0,5.900+j*.14,6.530,GRY)});
        k.vent(0,7.850,5.600,1)
      }
    })
  }
  for(let i=0;i<8;i++){const a=i/8*TAU+.2;k.at(0,0,0,a,()=>{for(const y of[8.900,14.500]){k.bx(.3,1.300,.35,0,y,y<10?3.950:3.500,'#ff9a4a',1,0,y<10?.2:-.12)}})}
  k.man(5.300,5.600,-3.700,2,YEL);
  k.man(-6.100,5.550,2.600,4.800,COR);
  k.man(.8,12.550,4.500,.2,YEL);
  k.at(0,0,0,PI/6,()=>k.sign('VENT ONE',3.200,0,9.700,4.400,0,'#ffb27a','#3a1b12'));
  k.lamp(0,16.500,0,'#ff8a3c',18);
  k.lamp(0,3,0,'#ff6a1c',14)},
  dyn:[{at:[0,15.400,0],mk(k){
    for(let i=0;i<7;i++){const a=i/7*TAU;k.add(new T.BoxGeometry(.9,.08,2.800),DRK,0,k.m(S(a)*1.700,0,C(a)*1.700,0,a,.35))}
    k.cy(.6,.6,.5,0,0,0,COR,0,18)
  },an:(o,t)=>o.rotation.y=t*1.200}]},

dome:{name:'Garden dome',r:10,h:16,pow:-18,air:24,joy:1,joyR:42,need:260,txt:'A real park with trees. Cheers up homes from far away.',mk(k){
  k.legs(8,8,.6,2);
  k.la([[0,1.500],[8.800,1.700],[9.700,2.300],[9.800,3],[9.400,3.300],[8.900,3.400]],0,0,0,HUL);
  k.to(9.820,.1,0,2.700,0,TEA,1);
  k.win(9.300,2.500,24,.9,.45);
  k.cy(8.900,8.900,.3,0,3.300,0,'#6fae4b',0,56);
  k.la([[3.300,3.470],[4.300,3.470]],0,0,0,CRM,0,48,0);
  k.cy(2.100,2.100,.1,.5,3.480,.3,'#46cfe0',.35,30);
  k.to(2.150,.14,.5,3.480,.3,CRM,0,PI/2,0,TAU,30);
  for(let i=0;i<4;i++){const a=i*PI/2;k.bx(1,.06,4.600,S(a)*6.500,3.470,C(a)*6.5,CRM,0,a)}
  const D=new T.IcosahedronGeometry(8.900,2),p=D.attributes.position,E={};
  for(let i=0;i<p.count;i+=3)for(let j=0;j<3;j++){
    const A=[p.getX(i+j),p.getY(i+j),p.getZ(i+j)],q=(j+1)%3,B=[p.getX(i+q),p.getY(i+q),p.getZ(i+q)];
    if(A[1]<-.9||B[1]<-.9)continue;
    const h=[A,B].map(v=>v.map(n=>n.toFixed(1)).join()).sort().join('|');
    if(E[h])continue;
    E[h]=1;
    k.st([A[0],Math.max(0,A[1])*1.050+3.300,A[2]],[B[0],Math.max(0,B[1])*1.050+3.300,B[2]],.085,HUL,5);
    k.fine(()=>k.sp(.16,A[0],Math.max(0,A[1])*1.050+3.300,A[2],GRY,0,1,1,1,7))
  }
  k.gl(new T.SphereGeometry(8.850,48,20,0,TAU,0,PI/2),k.m(0,3.300,0,0,0,0,1,1.050,1));
  [[-4.500,3.500,1.300],[-6,-1.500,1.100,'#e48bb0'],[4.800,4,1.200,'#e9a33c'],[5.800,-2.700,1.400],[-3,-5.600,1.150],[2.600,-5.700,1,'#e48bb0'],[-6.500,1.600,.9],[2.300,6.300,1]].forEach(a=>tree(k,a[0],3.450,a[1],a[2],a[3]));
  k.fine(()=>{
    for(let i=0;i<60;i++){const a=hash(i,1)*TAU,r=4.600+hash(i,2)*3.900;i%2?k.plant(S(a)*r,3.450,C(a)*r,.55,LIM):k.sp(.12,S(a)*r,3.600,C(a)*r,[PNK,YEL,COR,HUL][i%4],0,1,1,1,6)}
    for(let i=0;i<6;i++){const a=i/6*TAU+.4;k.bx(1.300,.08,.4,S(a)*4.600,3.850,C(a)*4.6,'#b98552',0,a);k.bx(1.3,.35,.06,S(a)*4.780,4.050,C(a)*4.780,'#b98552',0,a)}
    for(let i=0;i<11;i++){const a=i*1.700;k.man(S(a)*(3.800+(i%3)*1.600),3.480,C(a)*(3.8+(i%3)*1.6),a*2,[COR,YEL,TEA,PNK,CRM,VIO][i%6])}
  });
  k.at(0,0,0,.785,()=>{
    k.rb(3.200,2.900,2.600,.5,0,4.600,9.300,HUL);
    k.pane(1.700,1.900,0,4.400,10.670);
    k.bx(3.400,.2,1,0,6.200,10.500,COR);
    k.rb(3.600,.4,2.200,.4,0,2.900,10.900,GRY);
    k.sign('GARDEN DOME',3,0,6.600,10.450,0,LIM)
  });
  k.la([[0,12.500],[1.400,12.450],[1.500,12.700],[.7,13.200],[0,13.300]],0,0,0,HUL);
  k.ant(0,13.200,0,1.700,TEA);
  k.lamp(0,8.500,0,'#fff3c4',18)}},
};
var GREENPIPE;function j2(i){return i==7?'#3f9b4b':'#e48bb0'}
/* fish used inside the aquarium and out on the reef: nose toward +z */
function fishShape(k,c,s=1,opt={}){const K=new T.Color(c),w=opt.stripe||'#ffffff',f=(x,y,z)=>{
  const a=Math.abs(((z*3.200+.4)%1+1)%1-.5)<.16&&opt.stripe?new T.Color(w):K.clone();
  return a.lerp(new T.Color('#ffffff'),Math.max(0,-y*1.100)).lerp(new T.Color('#10303c'),Math.max(0,y-.12)*.9)
};
  // enough rings from nose to tail for the body to bend smoothly when it swims
  const g=new T.LatheGeometry([[0,-.76],[.085,-.7],[.11,-.6],[.165,-.46],[.24,-.29],[.31,-.1],[.35,.1],[.36,.28],[.32,.45],[.23,.62],[.12,.73],[0,.79]].map(p=>new T.Vector2(p[0]*s,p[1]*s)),opt.hi?13:9).rotateX(PI/2);
  g.scale(.5,opt.tall||1,1);
  k.add(g,(x,y,z)=>{const q=f(x/s,y/s,z/s),e=Math.abs(z/s-.36+Math.abs(y/s)*.25);return e<.05?q.multiplyScalar(.72):q},.05,null,11);
  const fin=(pts,c2)=>{
    const a=[];
    for(let i=1;i<pts.length-1;i++)a.push(0,pts[0][0],pts[0][1],0,pts[i][0],pts[i][1],0,pts[i+1][0],pts[i+1][1],0,pts[0][0],pts[0][1],0,pts[i+1][0],pts[i+1][1],0,pts[i][0],pts[i][1]);
    const q=new T.BufferGeometry;
    q.setAttribute('position',new T.Float32BufferAttribute(a.map(v=>v*s),3));
    q.computeVertexNormals();
    k.add(q,c2||c,.12,null,12)
  };
  fin([[0,-.66],[.36,-1.150],[.1,-1],[-.1,-1],[-.36,-1.150]]);
  const t=opt.tall||1;
  fin([[.28*t,.3],[.56*t,-.1],[.32*t,-.44],[.13*t,-.42]]);
  for(const e of[-1,1]){
    const a=[0,0,.12,e*-.07,-.16,-.2,e*.3,-.1,-.24,0,0,.12,e*.3,-.1,-.24,e*-.07,-.16,-.2].map((v,i)=>v*s+(i%3==0?e*.13*s:0)),q=new T.BufferGeometry;
    q.setAttribute('position',new T.Float32BufferAttribute(a,3));
    q.computeVertexNormals();
    k.add(q,c,.12,null,12)
  }
  fin([[-.28*t,.05],[-.5*t,-.25],[-.28*t,-.44],[-.13*t,-.42]]);
  for(const e of[-1,1]){k.add(new T.SphereGeometry(.06*s,6,4),'#ffffff',0,k.m(e*.1*s,.08*s,.55*s));k.add(new T.SphereGeometry(.035*s,5,3),'#06202a',0,k.m(e*.145*s,.085*s,.57*s))}}

/* ---------- Vehicles, all facing +z ---------- */
const hullL=(k,p,x,y,z,c,sx=1,sy=1,kd=1)=>k.add(new T.LatheGeometry(p.map(a=>new T.Vector2(a[0],a[1])),30),c,0,k.m(x,y,z,PI/2,0,0,sx,1,sy),kd);
const prop=(k,x,y,z,r)=>{
  k.add(new T.TorusGeometry(r,.09*r+.03,8,24),DRK,0,k.m(x,y,z));
  k.fine(()=>{
    for(let i=0;i<4;i++)k.add(new T.BoxGeometry(r*.9,r*.2,.04),GRY,0,new T.Matrix4().makeTranslation(x,y,z).multiply(new T.Matrix4().makeRotationZ(i*PI/2)).multiply(k.m(r*.5,0,0,.5)));
    k.sp(r*.2,x,y,z,COR,0,1,1,1,8)
  })
};
const VEH={
 taxi(k){hullL(k,[[0,-2.300],[.45,-2.150],[.8,-1.500],[1.020,-.4],[1.050,.6],[.98,1.050]],0,0,0,YEL,1.080,.95);
 k.add(new T.TorusGeometry(.98,.12,10,32),WHT,0,k.m(0,0,1.050,0,0,0,1.080,.95,1));
 k.gl(new T.SphereGeometry(1,26,18,0,TAU,0,PI/2),k.m(0,0,1.050,PI/2,0,0,1.050,1.150,.93));
  k.fine(()=>{k.bx(1.300,.35,.4,0,-.45,1.500,DRK);k.bx(.9,.25,.05,0,-.15,1.600,TEA,1,0,-.5);for(const s of[-1,1])k.at(s*.38,-.72,.9,0,()=>figure(k,s>0?COR:WHT))});
  k.sp(.75,0,.05,.35,'#ffe0a3',.45,1,.9,.5,14);
  for(const s of[-1,1]){
    k.pipe([[s*.9,-.3,.6],[s*1.350,-.75,.5],[s*1.350,-1,.1]],.09,GRY);
    k.cap(.15,3,s*1.350,-1.050,-.1,DRK,0,PI/2);
    k.cap(.36,1.100,s*1.350,.1,-1.300,WHT,0,PI/2);
    k.to(.38,.07,s*1.350,.1,-.7,COR,0,0,0,TAU,18);
    prop(k,s*1.350,.1,-2.150,.42);
    k.st([s*.8,.05,-1.200],[s*1.350,.1,-1.200],.13,YEL);
    k.round(.3,s*1.070,.2,-.15,s*PI/2);
    k.round(.24,s*.98,.2,-.95,s*(PI/2+.18));
    k.sp(.2,s*.75,-.75,1.700,'#fff3c4',1,1,1,.7,10)
  }
  k.rb(1.100,.5,1.500,.35,0,1.050,-.4,WHT);
  k.bx(.12,1.200,.9,0,.95,-1.900,COR);
  k.bx(2,.1,.6,0,.1,-2.050,COR);
  k.fine(()=>{k.cy(.28,.28,.15,0,1.350,-.3,DRK,0,14);k.st([.3,1.300,-.8],[.3,2,-.8],.03);k.rail([[-.4,1.300,.2],[.4,1.300,.2]],.28)});
  k.lamp(0,1.600,-.75,TEA,2);
  k.sign('TAXI',.9,0,1.450,.15,0,'#ffffff','#d2461f')},
 cargo(k){hullL(k,[[1.150,.3],[1.250,.6],[1.250,1.900],[1.050,2.900],[.6,3.600],[0,3.850]],0,.1,1.300,COR,1.050,1);
 k.gl(new T.SphereGeometry(1.120,24,14,0,TAU,0,PI*.36),k.m(0,.55,4.050,1.150));
 k.pane(1.600,.7,0,.85,4.780,0,-.25,2);
 k.rb(1.500,.9,1.900,.4,0,1.550,2.700,WHT);
 k.pane(1.100,.4,0,1.650,3.670,0,0,2);
 for(const s of[-1,1])k.pane(1.300,.4,s*.78,1.650,2.700,s*PI/2,0,2);
  k.rb(1.100,.6,8.400,.25,0,-.75,-1.900,DRK);
  k.rb(2.700,.25,7.400,.3,0,-.35,-2,GRY);
  for(let i=0;i<3;i++)for(const s of[-1,1]){
    const c=[TEA,YEL,PET,COR,CRM,GRN][i*2+(s+1)/2],z=.4-i*2.350;
    k.bx(1.150,1.250,2.150,s*.64,.42,z,c);
    k.fine(()=>{for(let j=0;j<8;j++)k.bx(.06,1.150,.09,s*1.230,.42,z-.95+j*.27,c);k.bx(1.200,.08,2.200,s*.64,1.050,z,DRK);k.bx(1.200,.08,2.200,s*.64,-.2,z,DRK)})
  }
  k.cap(1.050,1.200,0,0,-6.500,COR,0,PI/2);
  k.bx(.18,2.400,1.300,0,.9,-7.100,WHT);
  k.bx(4,.16,1.200,0,.1,-7,WHT);
  for(const s of[-1,1]){prop(k,s*1.500,.1,-7.800,.65);k.cap(.4,1.500,s*1.500,.1,-6.700,GRY,0,PI/2);k.sp(.22,s*.9,-.5,4.400,'#fff3c4',1,1,1,.7,10);k.lamp(s*1.900,.15,-7.300,s>0?'#5dff8a':RED,2.400)}
  k.ant(0,1.900,2.200,1.300,TEA)},
 rover(k){
   k.rb(2,.6,3.600,.4,0,.95,0,YEL);
   k.rb(1.700,1.050,1.700,.35,0,1.700,.75,WHT);
   k.pane(1.350,.6,0,1.800,1.620,0,-.12,1);
   for(const s of[-1,1]){
     k.pane(1.100,.55,s*.87,1.800,.75,s*PI/2);
     for(const z of[-1.150,.05,1.250]){
       k.add(new T.CylinderGeometry(.52,.52,.42,20),DRK,0,k.m(s*1.150,.52,z,0,0,PI/2));
       k.add(new T.CylinderGeometry(.27,.27,.46,12),WHT,0,k.m(s*1.150,.52,z,0,0,PI/2));
       k.fine(()=>{for(let i=0;i<10;i++){const a=i/10*TAU;k.bx(.44,.1,.14,s*1.150,.52+S(a)*.53,z+C(a)*.53,'#33464e',0,0,-a)}})
     }
     k.sp(.15,s*.65,1.050,1.830,'#fff3c4',1,1,1,.6,9);
     k.bx(.2,.1,.06,s*.7,1,-1.820,RED,1)
   }
   k.crate(0,1.250,-.95,.8,COR);
   k.fine(()=>{k.st([-.7,1.300,-1.600],[-.7,2.500,-1.600],.04);k.rb(1.500,.12,1.300,.2,0,2.300,.75,COR)});
   k.lamp(-.7,2.500,-1.600,COR,2);
   k.lamp(.6,1.050,1.950,'#fff3c4',4);
   k.lamp(-.6,1.050,1.950,'#fff3c4',4)
 },
 manta(k){ // sightseeing glider
  const g=new T.SphereGeometry(1,40,18),p=g.attributes.position;
  for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=Math.abs(x);p.setXYZ(i,x*4.600,y*(1.050*(1-a*.75)+.08)+a*a*.7,z*2.600*(1-a*.55)-a*a*1.500)}
  g.computeVertexNormals();
  k.add(g,(x,y,z)=>y<Math.abs(x)*.03?'#e9f3f1':Math.abs(x)>3.300?TEA:PET,0,null,1);
  k.gl(new T.SphereGeometry(1.250,28,14,0,TAU,0,PI/2),k.m(0,.55,.5,0,0,0,1,.9,1.500));
  k.to(1.250,.09,0,.62,.5,WHT,0,PI/2);
  k.fine(()=>{k.rb(2,.15,3,.5,0,.55,.4,CRM);for(let i=0;i<3;i++)for(const s of[-.45,.45])k.at(s,.25,1.300-i*.85,0,()=>figure(k,[COR,YEL,PNK,CRM,TEA,GRN][i*2+(s>0?1:0)]))});
  for(const s of[-1,1]){
    k.pipe([[s*.8,.1,2.300],[s*1.100,0,2.900],[s*.9,-.15,3.300]],.13,WHT);
    k.sp(.17,s*.8,.1,2.450,'#fff3c4',1,1,1,.7,9);
    k.st([s*.6,.1,-2],[s*3.600,.45,-1.700],.05,TEA,5,1);
    prop(k,s*1.200,.05,-2.500,.36)
  }
  k.pipe([[0,.1,-2.300],[0,.15,-3.500],[0,.35,-4.800]],.09,PET);
  k.lamp(0,.35,-4.900,PNK,3);
  k.lamp(4.300,.75,-1.500,TEA,2.600);
  k.lamp(-4.300,.75,-1.500,TEA,2.600)},
 liner(k){ // a long passenger ship that glides past the edge of the reef
  hullL(k,[[0,-17],[1.100,-16],[2.300,-12],[3,-6],[3.100,6],[2.700,11],[1.700,15],[.6,17],[0,17.300]],0,0,0,WHT,1.150,1);
  hullL(k,[[0,-16.600],[2.260,-12],[2.960,-6],[3.060,6],[2.660,11],[1.660,15],[0,17]],0,-.35,0,PET,1.170,.98);
  for(const s of[-1,1])for(const[y,n,L]of[[.9,22,19],[-.4,0,0],[1.900,16,14]])if(n){
    const a=Math.asin(y/3.100),x=C(a)*3.560;
    k.add((()=>{const g=new T.PlaneGeometry(L,.6),u=g.attributes.uv;for(let i=0;i<4;i++)u.setX(i,u.getX(i)*n);return g})(),AMB,1,k.m(s*(x+.03),y,-.5,0,s*PI/2).multiply(k.m(0,0,0,-a)),3)
  }
  for(const s of[-1,1]){
    k.st([s*3.600,.1,-11],[s*3.600,.1,11],.07,TEA,6,1);
    k.pipe([[s*2.500,0,-10],[s*4.700,-.1,-11.500],[s*5,-.1,-13]],.5,WHT);
    k.cap(.95,3,s*5,-.1,-13.500,COR,0,PI/2);
    prop(k,s*5,-.1,-16,1.200);
    k.lamp(s*5,1,-13,s>0?'#5dff8a':RED,5)
  }
  k.rb(3.600,1.600,13,1.400,0,3.500,-1,WHT);
  k.pane(11,.8,1.860,3.650,-1,PI/2,0,14);
  k.pane(11,.8,-1.860,3.650,-1,-PI/2,0,14);
  k.rb(2.400,1.400,4.500,1,0,4.900,1.500,WHT);
  k.pane(1.800,.7,0,5.050,3.800,0,0,3);
  k.rb(3.700,.2,13.200,1.400,0,4.350,-1,COR);
  k.gl(new T.SphereGeometry(2.200,28,14,0,TAU,0,PI/2),k.m(0,2,10,0,0,0,1,.75,1.800));
  k.bx(.35,4.500,3.500,0,3.500,-14.500,COR);
  k.bx(8,.3,2.400,0,.3,-15.500,COR);
  k.ant(0,5.600,1,2.500,RED);
  k.dish(0,5.600,-1.500,1,.5);
  k.lamp(0,.5,17.300,'#fff3c4',10)},
 diver(k){figure(k,COR);k.cy(.1,.1,.5,-.1,.72,-.32,YEL,0,8);k.cy(.1,.1,.5,.1,.72,-.32,YEL,0,8);k.sp(.07,0,1.200,.1,'#fff6cf',1,1,1,1,6);for(const s of[-1,1])k.bx(.16,.05,.4,s*.1,0,.1,COR)},
 // plain paint, and marked as indoors so sunlight ripples don't run over it: close up they made it flash between colors
 drone(k){
   k.dk=0;
   k.indoor=true;
   k.sp(.5,0,0,0,WHT,0,1,.6,1,16);
   k.to(.52,.05,0,0,0,TEA,1,PI/2,0,TAU,20);
   k.sp(.16,0,-.02,.45,'#0c2a34',0,1,1,.6,9);
   for(const a of[.785,2.356,3.927,5.498]){k.st([0,0,0],[S(a)*.85,.1,C(a)*.85],.05);k.to(.26,.05,S(a)*.95,.12,C(a)*.95,DRK,0,PI/2,0,TAU,14)}
   k.st([.15,-.25,.2],[.2,-.7,.4],.04);
   k.st([-.15,-.25,.2],[-.2,-.7,.4],.04)
 },
};
GREENPIPE=GRN;
/* ore: iron nodules, heaps of plain sand, copper crust */
const ORE={
 // chiselled dark rock, rusty where the sea got at it, with lumps of bare gray metal breaking out of it, rusty at their foot
 iron(k,hi){
  const c=new T.Color,DARK=new T.Color('#55454a'),RUST=new T.Color('#b04c2a'),OCHRE=new T.Color('#f08a4c');
  const rock=(x,y,z)=>{
    // layers of rust through the stone, a little bent, brightest on top
    const v=S(y*19+S(x*5)*1.3+S(z*6)*1.1),w=S(x*9+2)*C(z*8)*.5+.5;
    return c.copy(DARK).multiplyScalar(.85+.35*w).lerp(RUST,Math.min(1,Math.max(0,v+.35)*1.1)).lerp(OCHRE,Math.min(1,Math.max(0,v-.35)*1.9*(.4+w)))
  };
  for(const[i,x,y,z,a,b,d]of[[3,0,.24,0,.62,.52,.56],[8,.5,.1,.24,.36,.3,.34],[12,-.46,.1,.3,.34,.34,.32],[17,-.16,.1,-.5,.4,.3,.3]])
    k.add(CLIFFS.hew(hi?3:i==3?2:1,i,[a,b,d]),rock,0,k.m(x,y,z,0,i),CLIFFS.ROCK);
  // the metal: [x, y, z, size, how it lies]
  for(const[i,x,y,z,s]of[[1,.3,.6,.22,.17],[2,.13,.72,.06,.21],[3,-.25,.63,.22,.16],[4,-.3,.52,-.24,.18],[5,.36,.47,-.2,.16],[6,.06,.44,.49,.17],
    [7,.68,.3,.34,.13],[8,-.62,.34,.42,.14],[9,-.2,.36,-.66,.13],[10,.26,.3,.52,.11]]){
    const m=k.m(x*.9,y*.9,z*.9,1.1*z+.3*S(i*2.7),i*1.9,-1.1*x);
    // chipped, not square: a few flat faces each
    const g=CLIFFS.hew(hi?2:1,i+30,[s*(1.25+.3*S(i*3)),s*(.8+.25*C(i*5)),s*1.02],8);
    k.add(g,(X,Y)=>c.set(Y>s*.3?'#dfe5ec':i%2?'#8d93a3':'#a3a6b0').lerp(RUST,Math.min(.9,Math.max(0,(.05*s-Y)/s*1.6))),.04,m,13)
  }
 },
 // plain sand heaped up by the water: one long drift and two small ones, with fine ripples. Nothing else in it (Tyler, Dec 28 2026)
 sand(k,hi){
  for(const[x,z,r,h,turn]of[[0,0,1.12,.44,.3],[.72,.42,.6,.22,.5],[-.68,-.4,.55,.18,.1]]){
    const n=hi?36:16,m=hi?14:7,p=[],ix=[];
    for(let j=0;j<=m;j++)for(let i=0;i<n;i++){
      const q=j/m,a=i/n*Math.PI*2,R=r*q*(1+.1*S(a*2+x*5)+.05*S(a*5+z*7)),X=S(a)*R,Z=C(a)*R*.86,e=1-q*q;
      p.push(X+.14*r*e,h*e*e*(1.2-.2*e)-.04+(hi?.02:.012)*S((X*C(turn)+Z*S(turn))*21+1.5*S(Z*4))*Math.sqrt(e)-(j==m?.12:0),Z);
      if(j<m){const b=j*n+i,c=j*n+(i+1)%n;ix.push(b,b+n,c,c,b+n,c+n)}
    }
    const g=new T.BufferGeometry;
    g.setAttribute('position',new T.Float32BufferAttribute(p,3));
    g.setIndex(ix);
    g.computeVertexNormals();
    k.add(g,'#e8d8b4',.02,k.m(x,0,z),7)
  }
 },
 copper(k,hi){
   const g=new T.IcosahedronGeometry(.72,hi?4:2),p=g.attributes.position;
   for(let j=0;j<p.count;j++){const x=p.getX(j),y=p.getY(j),z=p.getZ(j),f=.8+.28*S(x*5+1)*C(z*6)+.1*S(y*15+x*11);p.setXYZ(j,x*f*1.2,y*f*.85,z*f)}
   k.add(rounded(g),'#6f7f84',0,k.m(0,.25,0),8);
   for(let i=0;i<26;i++){
     const a=i*2.4,y=.97-i*.035,r=Math.sqrt(Math.max(.05,1-y*y))*.78,X=S(a)*r*1.1,Z=C(a)*r*.95;
     crystal(k,X*.92,.25+y*.56,Z*.92,.05+hash(i,1)*.055,.13+hash(i,4)*.26,Z*1.5,-X*1.5,i%4?'#2fbf9c':'#ff9a4d',13)
   }
 }};
// how much bigger than its place says a loose rock is drawn: iron is a third bigger (Tyler, Dec 31 2026)
const ORESIZE={iron:1.35};
function crystal(k,x,y,z,w,h,rx,rz,c,kd=14){
  const g=new T.LatheGeometry([[w*.8,-h*.3],[w,h*.55],[w*.55,h*.85],[0,h]].map(p=>new T.Vector2(...p)),6).toNonIndexed();
  g.computeVertexNormals();
  k.add(g,c,.14,k.m(x,y,z,rx,x*9,rz),kd)
}
function rounded(g){
  g.computeVertexNormals();
  const p=g.attributes.position,n=g.attributes.normal,m={},key=i=>p.getX(i).toFixed(3)+p.getY(i).toFixed(3)+p.getZ(i).toFixed(3);
  for(let i=0;i<p.count;i++){const a=m[key(i)]||(m[key(i)]=[0,0,0]);a[0]+=n.getX(i);a[1]+=n.getY(i);a[2]+=n.getZ(i)}
  for(let i=0;i<p.count;i++){const a=m[key(i)],l=Math.hypot(...a)||1;n.setXYZ(i,a[0]/l,a[1]/l,a[2]/l)}
  return g
}

return{ORE,ORESIZE,Kit,TYPES,VEH,blade,coral,tree,fishShape,figure,hash,C:{HUL,WHT,CRM,GRY,STL,DRK,PET,COR,TEA,AMB,GRN,LIM,PNK,YEL,VIO,SND,RED}};
})();
