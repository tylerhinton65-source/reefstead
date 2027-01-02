/* The park round the Hanging Gardens: a canal of glazed brick that goes all the way round the mountain, with paths, small bridges, coral
   beds, and quiet corners to sit in. Load after babylon.js and babylonrooms.js. One global: CANALPARK. js/game/canal.js has the
   current that carries you, and the fish and turtles that drift along.
   Where the canal runs is BABYLON.LOOP and loopAt(s). Here everything is placed by s (metres along the canal) and d (metres out from its
   middle, inside is below 0). Things from real Iraq: the reed halls and the round basket boats of the marshes, both 5000 years old. */
const CANALPARK=(()=>{
const K=ATLANTIS.kit,B=BABYLON,M=MASONRY,{T,PI,TAU,S,C,mix,hash,EMBER,GOLD,frame,within,note,post,block,geom,hewn,sweep,put,tone,blk,lamp}=K;
const{GL,BRICK,PALE,DARK,BLUE,DEEP,SKYB,WHITE,YEL,plant}=B.kit,{LEN,LOOP,loopAt}=B;
const DEPTH=5.6,TOP=GL-3; // how deep the canal is below its banks, and where you hang in its current
const REED='#d8ac62',REED2='#b98a46',CLAY='#c9764a',WINE='#a83a4a',TEAL='#2f9a98';
const FRONT=(LOOP.x-LOOP.r);  // the street crosses here
const crossing=s=>Math.abs(s-FRONT)<7;
let small=false,k=null;
// a space of its own at s,d: x runs along the canal, z away from its middle
const at=(s,d,y=GL,turn=0)=>{const p=loopAt(s),nx=-p.dz,nz=p.dx;return frame(p.x+nx*d,p.z+nz*d,y,Math.atan2(nx,nz)+turn)};
const grow=(F,kd,x,y,z,s,c)=>{const[a,b]=F.to(x,z);plant(kd,a,y<-.3?B.kit.bed0(a,b)-.06:F.y+y,b,s,c)};

/* ---------- the canal itself ---------- */
// a strip along the canal between two points of its cross-section. Seen from its left when you go from the first point to the second
function strip(s0,s1,[d0,y0],[d1,y1],c,kd,band=0){
  const n=Math.max(1,Math.ceil((s1-s0)/(small?6:3))),l=Math.hypot(d1-d0,y1-y0),nd=-(y1-y0)/l,ny=(d1-d0)/l,p=[],m=[],u=[],ix=[];
  for(let i=0;i<=n;i++){
    const s=mix(s0,s1,i/n),q=loopAt(s),x=-q.dz,z=q.dx;
    for(const e of[0,1]){
      const d=e?d1:d0,y=e?y1:y0;
      p.push(q.x+x*d,GL+y,q.z+z*d);
      m.push(x*nd,ny,z*nd);
      u.push(band?s/band:s,band?e:(ny>.5?d:y+20))
    }
    if(i){const j=i*2;ix.push(j-2,j-1,j,j,j-1,j+1)}
  }
  put(k,geom(p,m,u,ix),c,kd)
}
const W=LOOP.w;
function reach(s0,s1){
  // the bed: a glazed blue way between two gold lines, so that the canal is a pleasure to look into
  for(const[a,b,c,kd]of[[-W,-3.1,PALE,61],[-3.1,-2.7,YEL,62],[-2.7,2.7,BLUE,62],[2.7,3.1,YEL,62],[3.1,W,PALE,61]])strip(s0,s1,[a,-DEPTH],[b,-DEPTH],c,kd);
  // brick walls with a row of daisies
  for(const e of[-1,1]){
    const run=(L,...r)=>strip(s0,s1,...(e<0?L:[L[1],L[0]].map(q=>[-q[0],q[1]])),...r);
    run([[-W,-3],[-W,-DEPTH]],DARK,61);
    run([[-W,-2.7],[-W,-3]],SKYB,62);
    run([[-W,-1.1],[-W,-2.7]],BRICK,61);
    run([[-W,-.95],[-W,-1.1]],YEL,62);
    run([[-W,-.1],[-W,-.95]],BLUE,63,.85);
    if(crossing((s0+s1)/2))continue;
    // the path, with a blue line on each side
    run([[-12.2,-1.5],[-12.2,-.1]],DARK,61);
    run([[-12.2,-.1],[-11.6,-.1]],BLUE,62);
    run([[-11.6,-.1],[-8.3,-.1]],PALE,61);
    run([[-8.3,-.1],[-7.7,-.1]],BLUE,62);
    // the kerb is laid stone by stone
    for(let s=s0,n=Math.round((s1-s0)/2),i=0;i<n;i++){
      const L=(s1-s0)/n,m=s+(i+.5)*L,F=at(m,e*(W+.52)),bend=Math.abs(at(m+.1,0).ry-at(m-.1,0).ry)>1e-4?1+e*(W+.52)/LOOP.r:1; // longer on the outside of a bend
      k.at(F.x,F.y,F.z,F.ry,()=>blk(k,L*bend-.02,.62,1.16,0,.06+(hash(s+i,e)-.5)*.03,0,(i+Math.round(s0))%4?'#ffcf96':YEL,0,(hash(i,s)-.5)*.012,0,.09,(i+Math.round(s0))%4?61:62))
    }
  }
}
function solids(){
  for(let a=-120;a<120;a+=8)for(let b=-104;b<144;b+=8){
    const d=Math.abs(B.loopD(a+4,b+4));
    if(d>19)continue;
    note((x,y,z)=>{
      if(y>GL+.4||y<GL-9)return false;
      const q=Math.abs(B.loopD(x,z));
      if(q<W)return y<GL-DEPTH;
      const street=Math.abs(x)<7&&z>100;
      return q<12.2&&y<GL-(street?.5:.1)||q<W+1.1&&!street
    },a+.01,a+7.99,b+.01,b+7.99)
  }
}

/* ---------- small bridges ---------- */
function bridge(s,i){
  const F=at(s,0),w=1.7,L=8.9,rise=3.1,n=small?10:20;
  const top=z=>.15+(rise-.15)*(.5+.5*C(z/L*PI)),under=z=>-1.2+(rise+.75)*Math.sqrt(Math.max(0,1-(z/6.9)**2));
  within(k,F,()=>{
    // the arch
    const g=new T.Shape;
    g.moveTo(-L,-.6);
    for(let j=0;j<=n;j++){const z=mix(-L,L,j/n);g.lineTo(z,top(z))}
    g.lineTo(L,-.6);g.lineTo(6.9,-.6);
    for(let j=n;j>=0;j--){const z=mix(-6.7,6.7,j/n);g.lineTo(z,Math.max(-.6,Math.min(under(z),top(z)-.42)))}
    g.lineTo(-6.9,-.6);
    const e=new T.ExtrudeGeometry(g,{depth:w*2,bevelEnabled:false,curveSegments:1});
    e.translate(0,0,-w);e.rotateY(PI/2);
    put(k,e,i%2?BRICK:PALE,61);
    // smooth sides you can lean on, with a rounded rail along the top
    const along=(lo,hi,t,x,c,kd)=>{
      const g=new T.Shape;
      for(let j=0;j<=n;j++){const z=mix(-L,L,j/n);j?g.lineTo(z,top(z)+lo):g.moveTo(z,top(z)+lo)}
      for(let j=n;j>=0;j--){const z=mix(-L,L,j/n);g.lineTo(z,top(z)+hi)}
      const e=new T.ExtrudeGeometry(g,{depth:t,bevelEnabled:false,curveSegments:1});
      e.translate(0,0,-t/2);e.rotateY(PI/2);
      put(k,e,c,kd,x)
    };
    for(const x of[-1,1]){
      along(-.32,.1,.36,x*(w-.1),YEL,62);
      along(.1,.62,.3,x*(w-.1),BLUE,62);
      const rail=[...Array(n+1)].map((_,j)=>{const z=mix(-L,L,j/n);return new T.Vector3(x*(w-.1),top(z)+.68,z)});
      k.add(new T.TubeGeometry(new T.CatmullRomCurve3(rail),n*2,.2,small?6:10),YEL,0,null,62)
    }
    note((x,y,z)=>Math.abs(x)<w+.1&&Math.abs(z)<L&&y<top(z)+(Math.abs(x)>w-.3?.8:0)&&y>(Math.abs(z)<6.9?Math.min(under(z),top(z)-.42):-1),-w-.1,w+.1,-L,L);
    for(const x of[-1,1])for(const z of[-1,1]){
      blk(k,.8,1.9,.8,x*(w-.1),.6,z*(L-.1),DEEP,0,0,0,.08,62);
      blk(k,1,.22,1,x*(w-.1),1.6,z*(L-.1),YEL,0,0,0,.06,62);
      block(x*(w-.1),z*(L-.1),.9,.9,-1,1.7);
    }
    for(const x of[-1,1]){k.lamp(x*(w-.1),1.86,L-.1,EMBER,.16);lamp(x*(w-.1),1.9,L-.1,2.2,x>0?9:0,EMBER,1.6)}
  })
}

/* ---------- what stands along the paths ---------- */
const box=(w,h,d,x,y,z,c,e=.05,ry=0)=>k.add(hewn(w,h,d,e),c,0,k.m(x,y,z,0,ry),47);
const cushion=(x,y,z,c,s=1)=>k.add(new T.SphereGeometry(.5*s,small?8:14,small?5:8).scale(1,.36,1),c,0,k.m(x,y+.17*s,z),47);
// a bench of glazed brick that looks at the water. z 0 is its back
function bench(s,d,i){
  within(k,at(s,d,GL,d>0?PI:0),()=>{
    blk(k,3.4,.5,.95,0,.13,.55,BLUE,0,0,0,.07,62);
    blk(k,3.6,.14,1.1,0,.45,.55,YEL,0,0,0,.05,62);
    blk(k,3.4,1.25,.4,0,.5,-.1,DEEP,0,0,0,.08,62);
    for(const x of[-1,1])blk(k,.5,1.55,1.2,x*1.85,.6,.4,BRICK,0,0,0,.08,61);
    cushion(-.8,.5,.55,[WINE,TEAL,'#e0a03a'][i%3],.95);
    cushion(.7,.5,.5,['#e0a03a',WINE,TEAL][i%3],.85);
    block(0,.35,4.3,1.4,-.2,.6);block(0,-.1,3.6,.5,-.2,1.1)
  })
}
// a square tub with something tall in it
function tub(s,d,i){
  const F=at(s,d);
  within(k,F,()=>{
    blk(k,2.1,1,2.1,0,.35,0,i%2?BLUE:DEEP,0,0,0,.1,62);
    blk(k,2.4,.2,2.4,0,.86,0,YEL,0,0,0,.07,62);
    put(k,new T.CircleGeometry(.95,12).rotateX(-PI/2),'#5b4a35',47,0,.975,0);
    block(0,0,2.3,2.3,-.5,.95);
    const q=i%3;
    if(q==1){grow(F,'tree',0,.85,0,1.5,B.HUES[i%4][i%5])}
    else grow(F,q?'kelp':'cactus',0,.85,0,q?.7+hash(i,2)*.2:.72+hash(i,3)*.2,q?B.GREENS[i%5]:'#fff');
    for(let j=0;j<4;j++){const a=j*PI/2+.78;grow(F,j%2?'tuft':'brain',S(a)*.72,.92,C(a)*.72,.24,j%2?B.GREENS[j]:B.HUES[2][(i+j)%5])}
  })
}

/* ---------- quiet corners ---------- */
// four tall brick arches that lean together, like the great hall of Ctesiphon, over a round floor
function bower(s,i){
  const F=at(s,19),R=5.4,H=7.2,rib=(t,o=0)=>{const x=(t*2-1);return[x*(R+o),(H+o)*(1-Math.pow(Math.abs(x),2.6))]};
  within(k,F,()=>{
    put(k,sweep([[6.6,-2.4],[6.6,-.02],[6.1,.12],[6.1,.13]],0,TAU,small?24:48),BLUE,62);
    put(k,K.ringTop(3.2,6.1,.13,small?24:48),PALE,61);
    put(k,K.ringTop(0,3.2,.135,small?18:36),WHITE,44);
    post(0,0,6.4,-1.2,.1);
    for(let a=0;a<4;a++)k.at(0,0,0,a*PI/4+PI/8,()=>{
      const n=small?10:18;
      for(let j=0;j<n;j++){
        const A=rib(j/n),D=rib((j+1)/n),l=Math.hypot(D[0]-A[0],D[1]-A[1]),r=Math.atan2(D[1]-A[1],D[0]-A[0]);
        blk(k,l+.12,.42,.78,(A[0]+D[0])/2,(A[1]+D[1])/2-.04*a,0,(j+a)%3?BRICK:[BLUE,YEL,SKYB,YEL][a],0,0,r,.06,(j+a)%3?61:62)
      }
    });
    for(let a=0;a<8;a++){const q=a*PI/4+PI/8+PI/2;post(S(q)*(R-.1),C(q)*(R-.1),.5,0,3.4)}
    // a bench all round, open towards the water
    for(let a=0;a<6;a++){
      const q=(a-2.5)*PI/4,x=S(q)*4.3,z=C(q)*4.3;
      if(Math.abs(a-2.5)>2.4)continue;
      blk(k,2.7,.55,.9,x,.4,z,DEEP,0,q,0,.07,62);
      blk(k,2.8,.12,1,x,.74,z,YEL,0,q,0,.04,62);
      cushion(x*.98+C(q)*.5,.78,z*.98-S(q)*.5,[WINE,TEAL,'#e0a03a','#d86a9a','#4a78c8'][(a+i)%5],1);
      block(x,z,2.8,1,0,.8,q)
    }
    // the lamp in the middle hangs on a chain from where the arches meet
    k.cy?.(.025,.025,3.2,0,H-1.9,0,GOLD,0,6);
    put(k,sweep([[0,3.3],[.3,3.34],[.62,3.7],[.68,4],[.6,4],[.5,3.75],[0,3.6]],0,TAU,small?12:22,{round:1}),GOLD,43);
    k.lamp(0,4,0,EMBER,.42);
    lamp(0,4.1,0,6,15,EMBER,2.4);
    // coral grows over the arches and hangs down
    for(let j=0;j<16;j++){
      const a=(j%4)*PI/4+PI/8,t=.12+.76*hash(j,i+3),p=rib(t,.2),x=p[0]*C(a),z=-p[0]*S(a);
      grow(F,j%4==3?'beads':'drape',x,p[1],z,.55+hash(i,j)*.45,j%4==3?B.HUES[0][j%5]:B.GREENS[j%5])
    }
    grow(F,'bloom',0,H+.25,0,.9,B.HUES[i%4][1]);
    for(let j=0;j<12;j++){const a=j/12*TAU+.2;if(C(a)<-.5)continue;const c=B.HUES[(i+j)%4];grow(F,['plate','stag','fan','vase'][j%4],S(a)*7.7,-.6,C(a)*7.7,1+hash(j,i)*.6,c[j%5])}
  })
}
// a hall of bundled reeds, as they still build them in the marshes of Iraq, with a carpet and a coffee pot
function reeds(s,i){
  const F=at(s,20.5),X=3.5,H=5.4,Z0=-6.2,Z1=6.2,bend=q=>[X*Math.sign(C(q))*Math.pow(Math.abs(C(q)),.62),H*Math.pow(S(q),.8)];
  const m=small?10:20,out=(o)=>[...Array(m+1)].map((_,j)=>{const q=j/m*PI,[x,y]=bend(q);return[x+C(q)*o,y+S(q)*o]});
  within(k,F,()=>{
    blk(k,8.6,2.2,14,0,-.98,0,BRICK,0,0,0,.1,61);
    blk(k,8.8,.16,14.2,0,.08,0,BLUE,0,0,0,.05,62);
    put(k,new T.PlaneGeometry(7,12.6).rotateX(-PI/2),PALE,61,0,.17,0);
    block(0,0,8.7,14.1,-1.2,.16);
    // the mats between them: thin reeds side by side, outside and inside
    for(const[o,f]of[[.12,1],[0,-1]]){
      const P=out(o),N=small?26:78,p=[],c=[],ix=[],a=new T.Color(REED),b=new T.Color('#a87838'),q=new T.Color;
      for(let v=0;v<=N;v++){
        const lift=small?0:.022*Math.abs(S(v*PI/2)),z=mix(Z0,Z1,v/N);
        P.forEach(([x,y],w)=>{const e=w/m*PI;p.push(x+C(e)*lift*f,y+.16+S(e)*lift*f,z);q.copy(a).lerp(b,(v%2?.1:.6)+.4*hash(v>>1,o)*(v%2?.6:1));c.push(q.r,q.g,q.b)});
        if(v)for(let w=1;w<=m;w++){const A=v*(m+1)+w,B0=A-m-1;f>0?ix.push(B0-1,B0,A-1,A-1,B0,A):ix.push(B0-1,A-1,B0,B0,A-1,A)}
      }
      const g=new T.BufferGeometry;
      g.setAttribute('position',new T.Float32BufferAttribute(p,3));
      g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(p.length/3*2),2));
      g.setIndex(ix);
      g.computeVertexNormals();
      const add=()=>{let n=0;k.add(g,()=>{const w=n++%(p.length/3)*3;return q.setRGB(c[w],c[w+1],c[w+2]).clone()},0,null,47)};
      f>0?add():M.inside(k,add)
    }
    note((x,y,z)=>{const e=Math.pow(Math.abs(x)/X,1.61)+Math.pow(Math.max(0,y-.16)/H,1.25);return e>.96&&e<1.16&&y>0},-X-.5,X+.5,Z0,Z1);
    // the arches: thick bundles tied every half metre
    for(let j=0;j<7;j++){
      const z=mix(Z0,Z1,j/6),P=out(.17).map(([x,y])=>new T.Vector3(x,y+.1,z)),cv=new T.CatmullRomCurve3(P);
      k.add(new T.TubeGeometry(cv,small?14:30,j%6?.2:.3,small?6:10),REED2,0,null,47);
      if(!small)for(let q=1;q<13;q++){
        const a=cv.getPointAt(q/13),t=cv.getTangentAt(q/13);
        k.add(new T.TorusGeometry((j%6?.2:.3)+.012,.03,5,12),'#6e4f2a',0,k.m(a.x,a.y,a.z,0,PI/2,0).multiply(new T.Matrix4().makeRotationX(-Math.atan2(t.y,t.x))),47)
      }
    }
    // the far end: a wall of reed lattice between two tall bundles, open round the edges
    for(const x of[-1,1]){
      k.add(sweep([[.42,0],[.36,2],[.24,5],[.12,7.4],[0,7.5]],0,TAU,small?8:14,{round:1}),REED2,0,k.m(x*2.1,.1,Z1),47);
      post(x*2.1,Z1,.42,0,7);
      k.add(sweep([[.42,0],[.36,2],[.24,5],[.12,7],[0,7.1]],0,TAU,small?8:14,{round:1}),REED2,0,k.m(x*3.85,.1,Z0-.35),47);
      post(x*3.85,Z0-.35,.42,0,7)
    }
    for(let j=0;j<7;j++)box(.09,3.5,.09,-1.65+j*.55,1.9,Z1,REED,.02);
    for(let j=0;j<6;j++)box(3.7,.08,.08,0,.5+j*.58,Z1+.08,REED2,.02);
    block(0,Z1,3.8,.3,0,3.6);
    M.inside(k,()=>{
      // sit down: a carpet, long cushions, a brass tray with the coffee
      M.carpet(k,0,.17,.1,3.4,10.4,i%2?'#8a2f4a':'#2a5f9a');
      for(const e of[-1,1]){box(1,.34,9.4,e*2.45,.34,.2,DEEP,.12);block(e*2.45,.2,1,9.4,0,.5);for(let j=0;j<5;j++)cushion(e*2.6,.5,-3.6+j*1.9,[WINE,'#e0a03a',TEAL,'#d86a9a'][(j+i+(e>0))%4],.85)}
      put(k,sweep([[0,.26],[.62,.27],[.7,.34],[.66,.35],[.6,.3],[0,.3]],0,TAU,small?12:24,{round:1}),GOLD,43,0,0,2.2);
      put(k,sweep([[.17,0],[.2,.06],[.12,.24],[.09,.3],[.13,.36],[.05,.44],[.03,.56],[0,.57]],0,TAU,small?8:16,{round:1}),GOLD,43,0,.3,2.2);
      k.pipe([[.1,.44,2.2],[.24,.52,2.2],[.33,.66,2.2]],.03,GOLD);
      for(let j=0;j<4;j++)put(k,sweep([[.03,0],[.075,.09],[.065,.09],[.02,.02],[0,.02]],0,TAU,8),WHITE,47,S(j*1.5+.6)*.42,.3,2.2+C(j*1.5+.6)*.42);
      k.add(new T.CylinderGeometry(.02,.02,1.4,5),GOLD,0,k.m(0,H-.62,.2),43);
      put(k,sweep([[0,3.7],[.3,3.76],[.46,4.05],[.4,4.06],[.28,3.85],[0,3.8]],0,TAU,small?10:20,{round:1}),GOLD,43,0,0,.2);
    });
    k.lamp(0,4.08,.2,EMBER,.3);
    lamp(0,4,.2,4.5,14,EMBER,2.2);
    for(let j=0;j<10;j++){const e=j%2?1:-1,z=-5+(j>>1)*2.5;grow(F,['plate','stag','tree','vase','fan'][(j+i)%5],e*(5.6+hash(j,i)*1.6),-.6,z,1+hash(i,j+9)*.7,B.HUES[(i+j)%4][j%5])}
  })
}

/* ---------- coral beds: every stretch of the banks has a colour family of its own ---------- */
const FAMILY=[2,3,1,0,2,5,1,3];
const CORNERS=[]; // {s,r}: keep these spots on the outer bank free
const taken=(x,z,m=0)=>Math.abs(x)<17&&z>40||Math.abs(x)<83&&z<82&&z>-76||CORNERS.some(q=>{const a=loopAt(q.s),X=a.x-a.dz*20,Z=a.z+a.dx*20;return Math.hypot(x-X,z-Z)<q.r-m});
const colours=s=>B.HUES[FAMILY[Math.floor(s/LEN*FAMILY.length)%FAMILY.length]];
function beds(){
  const spot=(s,d)=>{const p=loopAt(s);return[p.x-p.dz*d,p.z+p.dx*d]};
  const n=small?300:1250;
  for(let i=0;i<n;i++){
    const s=hash(i,31)*LEN,e=hash(i,32)<.68?1:-1,[x,z]=spot(s,e*(14.5+Math.pow(hash(i,33),1.5)*(e>0?50:7.5)));
    // they stand together in groups, with lawn between
    if(K.n3(x*.09,3,z*.09)<.42||taken(x,z))continue;
    const f=Math.floor(s/LEN*FAMILY.length),H=colours(s),q=hash(i,34),kd=q<.07?'pillar':q<.12?'kelp':['tree','plate','stag','fan','vase','brain'][Math.floor((q*7+f*2)%4+(f%3))];
    plant(kd,x,B.kit.bed0(x,z)-.08,z,kd=='pillar'?.6+hash(i,35)*.5:kd=='kelp'?.7+hash(i,35)*.4:.8+hash(i,35)*1.1,kd=='kelp'?B.GREENS[i%5]:H[Math.floor(hash(i,36)*5)])
  }
  // green and small coral hang down the walls of the canal
  for(const e of[-1,1])for(let s=2,i=0;s<LEN;s+=small?14:4.6,i++){
    const q=hash(i,51+e),[x,z]=spot(s+q*3,e*(W-.06)),p=loopAt(s+q*3);
    if(q<.3||Math.abs(x)<9&&z>40)continue;
    plant(q<.86?'drape':'beads',x,GL+.12,z,.42+hash(i,52+e)*.42,q<.86?B.GREENS[i%5]:colours(s)[i%5],'',Math.atan2(-p.dz*-e,p.dx*-e))
  }
  // weed on the bed bends with the current: that is how you see how strong it is
  for(let i=0;i<(small?70:230);i++){
    const s=hash(i,71)*LEN,e=i%2?1:-1,d=e*(3.5+hash(i,72)*2.6),[x,z]=spot(s,d),p=loopAt(s),q=hash(i,73);
    if(Math.abs(x)<9&&z>40||K.n3(s*.05,e*3,4)<.4)continue;
    plant(q<.3?'kelp':q<.8?'tuft':'brain',x,GL-DEPTH-.05,z,q<.3?.34+q*.4:q<.8?.8+hash(i,74)*.7:.35+hash(i,74)*.3,q<.8?B.GREENS[i%5]:colours(s)[i%5]);
    if(q<.8)Object.assign(B.green[B.green.length-1],{mv:false,lean:[p.dx,p.dz,.85+hash(i,75)*.25]})
  }
  // a border right along the paths: low and bright, each colour a few metres long
  const step=small?5:1.5;
  for(const e of[-1,1])for(let s=0,i=0;s<LEN;s+=step,i++){
    if(K.n3(s*.045,e*5,2)<.4)continue;
    const[x,z]=spot(s+hash(i,41)*.8,e*(13.1+hash(i,42+e)*1.5)),run=Math.floor(s/7);
    if(taken(x,z,2.4)||BRIDGES.some(b=>Math.abs(b-s)<2.6))continue;
    const kd=['brain','stag','vase','fan'][Math.floor(hash(run,e+44)*4)];
    plant(kd,x,B.kit.bed0(x,z)-.06,z,.55+hash(i,45)*.55,colours(s)[Math.floor(hash(run,e+46)*5)])
  }
}

/* ---------- a round basket boat, tarred outside, with a coral garden or a lamp in it. js/game/canal.js floats them ---------- */
function basket(k0,i,low){
  small=low;
  const g=sweep([[0,-.62],[.7,-.6],[1.08,-.36],[1.2,0],[1.16,.24],[1.1,.27],[1.04,.22],[1.06,0],[.92,-.3],[0,-.42]],0,TAU,low?14:30,{round:1});
  k0.add(g,(x,y,z)=>new T.Color(Math.hypot(x,z)>1.1&&y<.05?'#5a4030':REED).multiplyScalar(.86+.24*(Math.floor((y+1)*9)%2)),0,null,47);
  k0.add(new T.TorusGeometry(1.12,.075,6,low?14:30).rotateX(PI/2),REED2,0,k0.m(0,.26,0),47);
  if(!low)for(let j=0;j<18;j++){const a=j/18*TAU;k0.add(new T.TorusGeometry(.085,.022,4,7),'#6e4f2a',0,k0.m(S(a)*1.12,.26,C(a)*1.12,0,a),47)}
  if(i%2){
    k0.add(sweep([[.5,-.4],[.34,0],[.52,.2],[.62,.5],[.55,.5],[.4,.25],[0,.2]],0,TAU,low?10:20,{round:1}),GOLD,0,null,43);
    k0.lamp(0,.5,0,EMBER,.36)
  }else{
    const H=HANGKIT.L,put1=(kd,x,z,s,c)=>{
      const q=new MODELS.Kit;
      H[kd].mk(q,true);
      const g=q.geo(),a=g.attributes.color,t=new T.Color(c);
      if(a)for(let v=0;v<a.count;v++)a.setXYZ(v,a.getX(v)*t.r,a.getY(v)*t.g,a.getZ(v)*t.b);
      return{g,m:new T.Matrix4().compose(new T.Vector3(x,-.3,z),new T.Quaternion,new T.Vector3(s,s,s))}
    };
    k0.extra=[['stag',.35,.2,.5,B.HUES[2][i%5]],['vase',-.4,.25,.45,B.HUES[1][i%5]],['brain',0,-.45,.5,B.HUES[3][i%5]]].map(e=>put1(...e))
  }
}

/* ---------- where it all stands ---------- */
const SX=2*(LOOP.x-LOOP.r),SZ=2*(LOOP.z-LOOP.r),ARC=LOOP.r*PI/2,side=SX+ARC;
const BRIDGES=[side+SZ*.18,side+SZ*.82,side+SZ+ARC+SX/2,side+SZ+ARC+side+SZ*.18,side+SZ+ARC+side+SZ*.82];
const BOWERS=[SX+ARC/2,side+SZ+ARC/2,side+SZ+ARC+SX+ARC/2,LEN-ARC/2],HALLS=[side+SZ/2,LEN-ARC-SZ/2];
CORNERS.push(...BOWERS.map(s=>({s,r:9})),...HALLS.map(s=>({s,r:10})));
for(const[L,d,r]of[[BOWERS,19,7.4],[HALLS,20.5,8]])for(const s of L){const f=at(s,d);B.quiet.push([f.x,f.z,r])}
B.more.push(function*(o){
  small=o.small;
  const cut=[FRONT-7,FRONT+7];
  let a=0;
  solids();
  while(a<LEN-.01){
    const b=Math.min(LEN,a<cut[0]?Math.min(a+30,cut[0]):a<cut[1]?cut[1]:LEN-a<44?LEN:a+30),m=loopAt((a+b)/2),s0=a;
    yield*o.step('canal',[m.x,GL,m.z],22,()=>{k=o.kit();reach(s0,b)});
    a=b
  }
  for(const[i,s]of BRIDGES.entries()){const m=loopAt(s);yield*o.step('small bridge',[m.x,GL,m.z],11,()=>{k=o.kit();bridge(s,i)})}
  for(const[i,s]of BOWERS.entries()){const f=at(s,19);yield*o.step('bower',[f.x,GL+3,f.z],10,()=>{k=o.kit();bower(s,i)})}
  for(const[i,s]of HALLS.entries()){const f=at(s,20.5);yield*o.step('reed hall',[f.x,GL+3,f.z],10,()=>{k=o.kit();reeds(s,i)})}
  // benches and tubs, a mesh for each quarter
  for(let q=0;q<8;q++){
    const m=loopAt((q+.5)*LEN/8);
    yield*o.step('seats',[m.x,GL,m.z],50,()=>{
      k=o.kit();
      for(let i=0;i<4;i++){
        const n=q*4+i,s=(n+.5)*LEN/32;
        for(const e of[-1,1]){
          if(Math.abs(s-FRONT)<17)continue;
          if(BRIDGES.some(b=>Math.abs(b-s)<5)||e>0&&CORNERS.some(c=>Math.abs(c.s-s)<9))continue;
          (n+(e>0))%2?bench(s,e*11.7,n):tub(s,e*10.7,n+(e>0))
        }
      }
    },170)
  }
  beds();
  yield null
});
return{TOP,DEPTH,BRIDGES,BOWERS,HALLS,FRONT,basket,at}
})();
