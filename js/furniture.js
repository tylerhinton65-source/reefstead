/* Furniture, kitchen pieces, plants and wall art. Adds to ROOMS.ITEMS, and replaces the first versions of the older pieces.
   Every piece keeps its save name and its floor size (w, d), so furniture in saved bases stays exactly where it is.
   Backs are at -z, fronts at +z. Small detail goes in k.fine. Rules are in docs/building.md, "Furniture". */
const FURNITURE=(()=>{
const T=THREE,PI=Math.PI,TAU=PI*2,S=Math.sin,C=Math.cos,{hash,fishShape,coral,blade}=MODELS,{ITEMS,CROPS,leaf,bits:{ring,pill,rr}}=ROOMS;
// one calm set of colours for the whole house
const OAK='#c0925f',WALNUT='#75503a',BIRCH='#dcc39c',CREAM='#efe7d8',OAT='#d6c6ab',CLAY='#c65f3f',OCHRE='#dba441',SAGE='#7d9a83',PINE='#446b5c',NAVY='#2d485c',BLUSH='#dda491',INK='#2a363c',BRASS='#d0a556',STEEL='#a9b6ba',WHITE='#f1f0ea',GLOW='#ffdfa8',SOIL='#4a3022',TERRA='#c9714d',STONE='#d9d6cc';
const WOOD=29,CLOTH=17,SATIN=0,METAL=2;

/* ---------- shapes ---------- */
const geom=(p,ix)=>{const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();return g};
/* a cushion: a box with truly round edges. r: how round, puff: how far the top and bottom swell, n: how finely it is made */
function soft(k,w,h,d,x,y,z,c,o={}){
  const r=Math.min(o.r??.06,w/2-.001,h/2-.001,d/2-.001),n=o.n||3,puff=o.puff??.02,H=[w/2,h/2,d/2],
    ax=H.map(a=>{const L=[-a,-a+r*.42,-a+r],m=2*(a-r);for(let i=1;i<n;i++)L.push(-a+r+m*i/n);return m>.004?[...L,a-r,a-r*.42,a]:[-a,-a+r*.42,0,a-r*.42,a]}),
    p=[],ix=[],at=new Map;
  const put=v=>{
    const j=v.map(q=>Math.round(q*2e4)).join();
    if(at.has(j))return at.get(j);
    const q=v.map((a,i)=>Math.max(-H[i]+r,Math.min(H[i]-r,a))),e=v.map((a,i)=>a-q[i]),l=Math.hypot(...e)||1,
      X=q[0]+e[0]/l*r,Y=q[1]+e[1]/l*r,Z=q[2]+e[2]/l*r,u=X/H[0],s=Z/H[2],t=Y/H[1];
    const b=(1-u*u)*(1-s*s),pinch=o.pinch?1-o.pinch*u*u*s*s:1;
    p.push(X*(1+(o.belly||0)*(1-t*t)*(1-s*s)),Y*pinch+Math.sign(Y)*puff*b*Math.min(1,Math.abs(t)*1.4)+(o.wave?o.wave*S(X*17+(o.sd||0))*S(Z*13+X*5):0),Z+Math.sign(Z)*(o.belly||0)*H[2]*(1-t*t)*(1-u*u));
    at.set(j,p.length/3-1);
    return p.length/3-1
  };
  for(const[a,b,f]of[[0,1,2],[1,2,0],[2,0,1]])for(const s of[-1,1])for(let i=0;i<ax[a].length-1;i++)for(let j=0;j<ax[b].length-1;j++){
    const v=(i,j)=>{const q=[];q[a]=ax[a][i];q[b]=ax[b][j];q[f]=s*H[f];return put(q)},A=v(i,j),B=v(i+1,j),G=v(i+1,j+1),D=v(i,j+1);
    s>0?ix.push(A,B,G,A,G,D):ix.push(A,G,B,A,D,G)
  }
  k.add(geom(p,ix),c,0,k.m(x,y,z,o.rx||0,o.ry||0,o.rz||0),o.kind??CLOTH)
}
/* cloth lying over something hw wide (to each side) and hanging down: over the sides by dx, and over the front edge z1 by dz */
function cloth(k,hw,y,z0,z1,dx,dz,c,o={}){
  const nx=o.nx||22,nz=o.nz||12,r=.05,p=[],ix=[],
    over=(a,e)=>{const t=Math.max(0,a-e+r),q=Math.min(t/r,PI/2);return[Math.min(a,e-r)+S(q)*r,(1-C(q))*r+Math.max(0,t-r*PI/2)]};
  for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){
    const a=(i/nx*2-1),A=Math.abs(a)*(hw+dx),[X,ya]=over(A,hw),[Z,yb]=dz?over((j/nz)*(z1+dz-z0),z1-z0):[(j/nz)*(z1-z0),0],dn=Math.max(ya,yb),
      f=Math.min(1,dn/.12),w=S(j*1.9+(a>0?1:4))*.012*f*(ya>yb?1:0),v=S(i*1.7+2)*.012*f*(yb>ya?1:0);
    const lump=(1-Math.min(1,dn/.05))*((o.puff??.025)*(1-Math.pow(Math.abs(a),4))+(o.wave??.008)*S(a*7+j*.9+(o.sd||0))*C(j*1.3-a*3));
    p.push(Math.sign(a)*(X+w),y-dn+lump,z0+Z+v)
  }
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i,b=a+nx+1;ix.push(a,b,a+1,a+1,b,b+1)}
  k.add(geom(p,ix),c,0,k.m(o.x||0,0,o.z||0,0,o.ry||0),CLOTH)
}
/* a wooden or painted board with softly rounded edges. y is its middle */
function board(k,w,h,d,x,y,z,c,kind=WOOD,r=.02,ry=0){
  const m=Math.min(w,h,d),e=Math.min(.01,m*.28),[a,b]=m==d?[w,h]:m==h?[w,d]:[d,h],
    g=new T.ExtrudeGeometry(rr(new T.Shape,0,0,a-e*2,b-e*2,Math.max(.002,r-e)),{depth:m-e*2,bevelEnabled:true,bevelSize:e,bevelThickness:e,bevelSegments:1,curveSegments:r<.04?2:r<.1?5:9});
  g.translate(0,0,-m/2+e);
  if(m==h&&m!=d)g.rotateX(-PI/2);else if(m!=d)g.rotateY(PI/2);
  k.add(g,c,0,k.m(x,y,z,0,ry),kind)
}
const pillow=(k,w,h,x,y,z,c,o={})=>soft(k,w,.13,h,x,y,z,c,{r:.055,puff:.035,pinch:.45,...o});
const post=(k,x,z,y0,y1,r0,r1,c,kind=WOOD,lean=0)=>k.add(new T.CylinderGeometry(r1,r0,y1-y0,12),c,0,k.m(x,(y0+y1)/2,z,lean*Math.sign(z),0,-lean*Math.sign(x)),kind);
const mug=(k,x,y,z,c)=>{k.la([[0,.003],[.03,.003],[.036,.02],[.037,.088],[.032,.088],[.031,.07],[0,.07]],x,y,z,c,0,16,SATIN);k.to(.024,.006,x+.045,y+.046,z,c,0,0,0,TAU,10)};
const pot=(k,x,y,z,r,h,c,kind=15)=>{
  k.la([[0,.002],[r*.68,.002],[r*.74,.02],[r*.96,h*.86],[r,h*.88],[r*1.02,h],[r*.9,h],[r*.88,h*.88],[0,h*.88]],x,y,z,c,0,28,kind);
  k.cy(r*.88,r*.88,.012,x,y+h*.89,z,SOIL,0,20)
};
const books=(k,x,y,z,w,sd,H=.24)=>{
  let q=x;
  for(let i=0;q<x+w-.05;i++){
    const t=.022+hash(i,sd)*.026,h=H*(.72+hash(sd,i)*.32),c=[NAVY,CLAY,SAGE,OCHRE,CREAM,PINE,BLUSH,OAT,WALNUT][hash(i*3,sd)*9|0],l=hash(i,sd*2)>.92?.16:0;
    k.bx(t*.94,h,.165,q+t/2+l*.1,y+h/2,z,c,0,0,0,l,0);
    if(h>H*.85)k.bx(t*.95,.012,.166,q+t/2+l*.1,y+h*.8,z,BRASS,0,0,0,l,0);
    q+=t+l*.12
  }
};
const candle=(k,x,y,z)=>{k.cy(.035,.035,.07,x,y+.035,z,CREAM,0,14);k.sp(.012,x,y+.085,z,'#ffd48a',1,.7,1.5,.7,8)};
/* four thin strips round a door or a picture. Much cheaper than ring() */
const trim=(k,x,y,z,w,h,t,d,c,kind)=>{for(const s of[-1,1]){k.bx(w+t*2,t,d,x,y+s*(h+t)/2,z+d/2,c,0,0,0,0,kind);k.bx(t,h,d,x+s*(w+t)/2,y,z+d/2,c,0,0,0,0,kind)}};
const handle=(k,x,y,z,w=.16)=>{k.pipe([[x-w/2,y,z],[x-w/2,y,z+.03],[x+w/2,y,z+.03],[x+w/2,y,z]],.007,BRASS)};
const edgePipe=(k,w,d,x,y,z,c)=>{
  const P=[],r=.07;
  for(const[sx,sz,a]of[[1,1,0],[-1,1,1],[-1,-1,2],[1,-1,3]])for(let i=0;i<3;i++){const t=a*PI/2+i*PI/4;P.push([x+sx*(w/2-r)+C(t)*r,y,z+sz*(d/2-r)+S(t)*r])}
  P.push(P[0]);
  k.pipe(P,.009,c)
};

/* ---------- finer shapes, shared with js/venues.js ---------- */
// a smooth round tube through points, also when thin. n: how round
const tube=(k,p,r,c,o={})=>k.add(new T.TubeGeometry(new T.CatmullRomCurve3(p.map(a=>new T.Vector3(...a)),false,'centripetal'),o.seg||p.length*5,r,o.n||9),c,o.glow||0,k.m(0,0,0),o.kind);
// flat faces with crisp edges, for nuts, dumbbells and cut glass
const facet=g=>{const q=g.index?g.toNonIndexed():g;q.computeVertexNormals();return q};
// a flat outline with soft edges, d thick, standing up and facing +z. P: points, or a shape
const slabOf=(k,P,d,x,y,z,c,kind=SATIN,o={})=>{
  const s=Array.isArray(P)?new T.Shape(P.map(a=>new T.Vector2(...a))):P,e=o.e??Math.min(.01,d*.3),
    g=new T.ExtrudeGeometry(s,{depth:d-e*2,bevelEnabled:true,bevelSize:e,bevelThickness:e,bevelOffset:-e,bevelSegments:2,curveSegments:o.n||10});
  g.translate(0,0,-d/2+e);
  k.add(g,c,o.glow||0,k.m(x,y,z,o.rx||0,o.ry||0,o.rz||0),kind)
};
// one popped kernel is a few puffs grown together
const kernel=(k,x,y,z,r,i)=>{
  for(let j=0;j<2;j++){
    const a=i*2.4+j*2.6;
    k.sp(r*(j?.62:.8),x+S(a)*r*.5,y+(hash(i,j)-.5)*r,z+C(a)*r*.5,j&&i%3==0?'#f3c766':i%2?'#fff6dc':'#fdebbd',0,1,.88,1,6)
  }
};
// a striped paper tub full of popcorn. y is its foot
const tub=(k,x,y,z,s,c)=>{
  const P=[[.036,0],[.038,.004],[.056,.125],[.058,.13]].map(q=>new T.Vector2(q[0]*s,q[1]*s)),n=16;
  for(let i=0;i<n;i++)k.add(new T.LatheGeometry(P,2,i*TAU/n,TAU/n),i%2?CREAM:c,0,k.m(x,y,z));
  k.cy(.05*s,.05*s,.004,x,y+.112*s,z,'#e9cf8f',0,16);
  k.to(.058*s,.0022*s,x,y+.13*s,z,CREAM,0,PI/2,0,TAU,24);
  for(let i=0;i<14;i++){const q=.043*s*Math.sqrt(i/14);kernel(k,x+S(i*2.4)*q,y+(.128+.022*(1-i/14)+hash(i,4)*.006)*s,z+C(i*2.4)*q,.0145*s,i)}
};
/* a cloth roof of striped lengths: it sags a little, turns over the front edge and ends in scallops.
   w wide, from z0 (high, y0) to z1 (low, y1), n stripes */
function canopy(k,w,y0,z0,y1,z1,drop,a,b,n){
  const nx=8,nz=9,q=w/n;
  for(let s=0;s<n;s++){
    const p=[],ix=[],N=nx+1;
    for(const back of[0,1])for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){
      const u=i/nx*2-1,t=Math.min(1,j/5),v=Math.max(0,j-5)/(nz-5),hang=drop*.45+drop*.55*Math.sqrt(Math.max(0,1-u*u)),
        x=-w/2+q*(s+.5)+u*q/2,sag=.03*S(t*PI)*(1+.25*C(u*PI/2)),turn=1-Math.pow(1-v,2);
      p.push(x,y0+(y1-y0)*t-sag-hang*v+(back?-.012*(1-v):0),z0+(z1-z0)*t+.02*turn-(back?.012:0))
    }
    for(const back of[0,1])for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const A=back*N*(nz+1)+j*N+i,B=A+N;back?ix.push(A,A+1,B,A+1,B+1,B):ix.push(A,B,A+1,A+1,B,B+1)}
    k.add(geom(p,ix),s%2?b:a,0,k.m(0,0,0),CLOTH)
  }
  for(const s of[-1,1])k.st([s*(w/2-.02),y0-.02,z0],[s*(w/2-.02),y1-.02,z1],.011,BRASS,8)
}

/* ---------- beds ---------- */
/* bedclothes: cloth lying over a mattress and hanging down its sides by dx, and over the foot by dz when there is one. Every layer of a bed
   has the same folds in the same places, `lift` further out than the one below it, so they never cut through each other (Tyler, Dec 31 2026).
   hw: half the mattress, y its top, l its length, z0 to z1 what this layer covers, c: its color */
function drape(k,hw,y,l,z0,z1,dx,dz,lift,c,sd=0,nx=10){
  const r=.045,foot=l/2,E=hw-r+.004,F=foot-r+.004,R=r+lift,bend=R*PI/2,cols=[],rows=[],p=[],ix=[],
    hang=(L,e,d)=>{for(const q of[.2,.4,.6,.8,1])L.push(e+bend*q);const n=Math.max(1,Math.round((d-.04)/.05));for(let i=1;i<=n;i++)L.push(e+bend+(d-r)*i/n)};
  const side=[];
  for(let i=0;i<=nx/2;i++)side.push(E*i/(nx/2));
  hang(side,E,dx);
  for(const a of side.slice(1).reverse())cols.push(-a);
  cols.push(...side);
  const end=dz?F:z1,nz=Math.max(2,Math.round((end-z0)/.07));
  for(let j=0;j<=nz;j++)rows.push(z0+(end-z0)*j/nz);
  if(dz)hang(rows,F,dz);
  for(const b of rows)for(const a of cols){
    const A=Math.abs(a),tx=Math.max(0,A-E),tz=dz?Math.max(0,b-F):0,t=Math.max(tx,tz),d=Math.hypot(tx,tz)||1,q=Math.min(t/R,PI/2),low=Math.max(0,t-bend),
      // where it hangs it swings a little, more towards the hem. On top it is softly uneven
      u=b+(tz>tx?a:0)+(a>0?1.3:0),out=S(q)*R+Math.min(1,low/.1)*(.007+.007*S(u*23+sd)),m=1-q/(PI/2),X=Math.min(A,E),Z=dz?Math.min(b,F):b;
    p.push((a<0?-1:1)*(X+out*tx/d),y+lift+(C(q)-1)*R-low+m*(.016*(1-(X/hw)**4)+.006*S(a*8+b*3+sd)*C(b*9-a*2)),Z+out*tz/d)
  }
  const W=cols.length;
  for(let j=0;j<rows.length-1;j++)for(let i=0;i<W-1;i++){const a=j*W+i,b=a+W;ix.push(a,b,a+1,a+1,b,b+1)}
  k.add(geom(p,ix),c,0,k.m(0,0,0),CLOTH)
}
/* a made-up bed on top of a frame: mattress, sheet, duvet, pillows. hw is half the mattress width, y the underside, l its length */
function bedding(k,hw,y,l,o){
  const top=y+.2,z0=-l/2,z1=l/2,D=o.drop??.15,sd=o.sd||0,nx=o.nx?8:10;
  soft(k,hw*2,.2,l,0,y+.1,0,CREAM,{r:.05,puff:.006});
  drape(k,hw,top,l,z0+.56,z1,D,.15,.016,o.duvet,sd,nx);
  // the end folded back at the top, and a throw across the foot
  drape(k,hw,top,l,z0+.48,z0+.78,D*.86,0,.03,o.fold||CREAM,sd,nx);
  if(o.throw)k.fine(()=>{
    drape(k,hw,top,l,z1-.66,z1-.2,D*.8,0,.03,o.throw,sd,nx);
    for(const z of[z1-.62,z1-.29])drape(k,hw,top,l,z,z+.05,D*.8+.003,0,.034,CREAM,sd,nx)
  });
  const n=o.pillows||1,pw=Math.min(.64,hw*2/n-.06);
  for(let i=0;i<n;i++)pillow(k,pw,.44,(i-(n-1)/2)*(pw+.05),top+.11,z0+.23,WHITE,{rx:-.3,ry:(hash(i,o.sd||1)-.5)*.1,r:.065,puff:.045,pinch:.3});
  // a small one on the free side, or against the headboard, so it is never in a sleeper's face
  if(o.accent)k.fine(()=>n>1?pillow(k,.38,.32,.3,top+.2,z0+.5,o.accent,{rx:-.95,ry:.14,pinch:.3}):pillow(k,.36,.28,.05,top+.25,z0+.075,o.accent,{rx:-1.3,ry:.05}))
}
ITEMS.bunk={n:'Full bed',w:1.5,d:2.15,h:1.1,act:'Sleep',beds:[[-.31,.525,.04]],mk(k){
  for(const x of[-.62,.62])for(const z of[-.86,.9])post(k,x,z,0,.2,.026,.036,WALNUT);
  board(k,1.48,.11,2.08,0,.22,.02,OAK,WOOD,.05);
  // a padded headboard in a wooden frame
  board(k,1.5,.86,.07,0,.66,-1.02,OAK,WOOD,.05);
  for(let i=0;i<4;i++)soft(k,.345,.62,.09,-.525+i*.35,.74,-.965,SAGE,{r:.04,puff:0,belly:.05,n:3});
  k.fine(()=>{for(let i=0;i<4;i++)for(const y of[.62,.86])k.sp(.013,-.525+i*.35,y,-.905,PINE,0,1,1,.5,8)});
  bedding(k,.68,.275,1.98,{duvet:NAVY,fold:CREAM,throw:CLAY,accent:OCHRE,pillows:2,drop:.17,sd:2})
}};
ITEMS.twin={n:'Twin bed',w:1.05,d:2.1,h:1,act:'Sleep',beds:[[0,.505,.04]],mk(k){
  for(const s of[-1,1]){
    post(k,s*.47,-.98,0,.92,.026,.03,BIRCH);
    post(k,s*.47,.98,0,.5,.026,.03,BIRCH);
    k.sp(.036,s*.47,.94,-.98,BIRCH,0,1,1,1,12);
    k.sp(.036,s*.47,.52,.98,BIRCH,0,1,1,1,12)
  }
  board(k,.94,.2,.035,0,.8,-.98,BIRCH,WOOD,.015);
  board(k,.94,.14,.035,0,.4,.98,BIRCH,WOOD,.015);
  k.fine(()=>{for(let i=0;i<6;i++)k.st([-.34+i*.136,.3,-.98],[-.34+i*.136,.72,-.98],.012,BIRCH,8)});
  for(const s of[-1,1])board(k,.035,.13,1.92,s*.47,.25,0,BIRCH,WOOD,.012);
  board(k,.92,.03,1.92,0,.24,0,OAK);
  bedding(k,.44,.26,1.88,{duvet:SAGE,fold:CREAM,throw:OCHRE,accent:BLUSH,drop:.1,nx:18,sd:5})
}};
ITEMS.bunks={n:'Bunk bed',w:1.1,d:2.15,h:2.1,act:'Sleep',beds:[[0,.47,.04],[0,1.61,.04]],mk(k){
  for(const x of[-.5,.5])for(const z of[-1.02,1.02]){post(k,x,z,0,2.02,.036,.036,OAK);k.sp(.042,x,2.03,z,OAK,0,1,.7,1,12)}
  for(const y of[.2,1.34]){
    for(const s of[-1,1])board(k,.04,.15,2.02,s*.5,y+.02,0,OAK,WOOD,.012);
    for(const s of[-1,1])board(k,.98,.15,.04,0,y+.02,s*1.02,OAK,WOOD,.012);
    board(k,.96,.03,2,0,y,0,BIRCH);
    k.at(0,y+.02,0,0,()=>bedding(k,.45,0,1.94,{duvet:y<1?CLAY:NAVY,fold:y<1?OAT:CREAM,accent:y<1?OCHRE:SAGE,drop:.03,nx:16,sd:y}))
  }
  // rails so nobody rolls out, with a gap for the ladder
  board(k,.03,.07,2,-.5,1.78,0,OAK,WOOD,.012);
  board(k,.03,.07,1.36,.5,1.78,-.33,OAK,WOOD,.012);
  k.fine(()=>{for(let i=0;i<4;i++)k.st([.5,1.42,-.9+i*.38],[.5,1.76,-.9+i*.38],.012,OAK,8);for(let i=0;i<5;i++)k.st([-.5,1.42,-.8+i*.4],[-.5,1.76,-.8+i*.4],.012,OAK,8)});
  for(const y of[.62,.8,1.78])for(const s of[-1,1])board(k,.96,.06,.03,0,y,s*1.02,OAK,WOOD,.01);
  for(const z of[.46,.86])k.st([.535,.02,z],[.535,1.8,z],.02,WALNUT,10);
  for(let i=0;i<5;i++)k.st([.535,.3+i*.29,.46],[.535,.3+i*.29,.86],.017,WALNUT,8);
  // a reading light for each
  k.fine(()=>{for(const y of[1.08,1.98]){k.st([0,y-.26,-1.012],[0,y+.01,-1.0],.011,WALNUT,8);board(k,.12,.05,.05,0,y,-.98,WHITE,SATIN,.02);k.bx(.1,.012,.03,0,y-.03,-.97,GLOW,1)}})
}};
ITEMS.nights={n:'Nightstand',w:.5,d:.45,h:.95,mk(k){
  for(const x of[-.19,.19])for(const z of[-.16,.16])post(k,x,z,0,.17,.014,.02,WALNUT);
  board(k,.48,.36,.42,0,.34,0,OAK,WOOD,.03);
  for(const y of[.26,.42]){board(k,.42,.135,.02,0,y,.213,BIRCH,WOOD,.01);k.sp(.012,0,y,.23,BRASS,0,1,1,1,8)}
  k.la([[0,0],[.06,0],[.065,.012],[.045,.05],[.055,.1],[.03,.15],[0,.155]],-.08,.52,-.04,TERRA,0,20,15);
  k.add(new T.CylinderGeometry(.075,.12,.15,24,1,true),'#ffe6bd',.62,k.m(-.08,.75,-.04),5);
  k.sp(.04,-.08,.74,-.04,'#fff1cf',.9,1,1,1,10);
  k.fine(()=>{k.bx(.16,.025,.11,.12,.533,.06,NAVY,0,.3,0,0,0);k.bx(.15,.022,.1,.12,.557,.06,OCHRE,0,.1,0,0,0);mug(k,.14,.52,-.1,WHITE)})
}};

/* ---------- places to sit ---------- */
/* a couch w wide with n seat cushions, with its back at -z. Returns nothing; the feet stand on the floor */
function couch(k,w,n,o){
  const d=o.d||.98,ar=.17,iw=w-ar*2,cw=iw/n,zb=-d/2;
  for(const x of[-w/2+.12,w/2-.12])for(const z of[zb+.12,d/2-.14])post(k,x,z,0,.12,.016,.024,WALNUT);
  board(k,w-.06,.07,d-.08,0,.145,0,WALNUT,WOOD,.03);
  soft(k,w-.05,.2,d-.07,0,.27,0,o.c,{r:.05,puff:0});
  soft(k,w-.06,.5,.2,0,.56,zb+.12,o.c,{r:.08,puff:.012,rx:-.09,n:3});
  for(const s of[-1,1])soft(k,ar,.4,d-.05,s*(w/2-ar/2),.44,0,o.c,{r:.07,puff:.02,n:3});
  for(let i=0;i<n;i++){
    const x=-iw/2+cw*(i+.5);
    soft(k,cw-.012,.17,d-.27,x,.44,.11,o.s||o.c,{r:.055,puff:.028,n:4});
    soft(k,cw-.016,.42,.17,x,.72,zb+.27,o.s||o.c,{r:.07,puff:.01,belly:.09,rx:-.2,n:4});
    k.fine(()=>edgePipe(k,cw-.012,d-.27,x,.49,.11,o.p||o.c))
  }
}
ITEMS.sofa={n:'Sofa',w:2.2,d:.98,h:.9,act:'Sit',seat:[-.5,.62,.12],mk(k){
  couch(k,2.2,2,{c:CLAY,s:'#cd6a49',p:'#a94c30'});
  pillow(k,.4,.38,-.72,.68,-.02,OCHRE,{rx:PI/2-.42,ry:.3});
  pillow(k,.38,.36,.74,.68,-.02,PINE,{rx:PI/2-.42,ry:-.34});
  k.fine(()=>{
    pillow(k,.32,.28,-.44,.65,.06,CREAM,{rx:PI/2-.5,ry:.1});
    // the throw lies between the two seats, so that nobody's legs go through it
    cloth(k,.2,.555,-.16,.48,.0,.22,CREAM,{x:0,nx:8,nz:14,puff:.012,wave:.006});
    for(let i=0;i<9;i++)k.st([-.18+i*.045,.34,.487],[-.18+i*.045,.29,.49],.005,OAT,4)
  })
}};
ITEMS.sofa2={n:'Loveseat',w:1.55,d:.95,h:.9,act:'Sit',seat:[-.3,.62,.12],mk(k){
  couch(k,1.55,2,{c:PINE,s:'#56806f',p:'#33564a',d:.95});
  pillow(k,.38,.36,.44,.68,-.02,BLUSH,{rx:PI/2-.42,ry:-.3});
  k.fine(()=>pillow(k,.34,.3,-.46,.67,0,OAT,{rx:PI/2-.45,ry:.28}))
}};
ITEMS.sofal={n:'Corner couch',w:2.6,d:1.7,h:.9,act:'Sit',seat:[.45,.62,-.2],mk(k){
  const c='#6d8292',s='#7b909f',p='#54697a';
  k.at(0,0,-.36,0,()=>{
    couch(k,2.6,3,{c,s,p});
    pillow(k,.4,.38,.94,.68,-.02,OCHRE,{rx:PI/2-.42,ry:-.34});
    k.fine(()=>{pillow(k,.38,.36,.62,.68,-.02,CREAM,{rx:PI/2-.45,ry:-.12});pillow(k,.4,.38,-.92,.68,-.02,CLAY,{rx:PI/2-.42,ry:.3})})
  });
  // the long seat to put your feet up on
  const x=-.753;
  board(k,.88,.07,.76,x,.145,.44,WALNUT,WOOD,.03);
  for(const q of[-1.08,-.43])post(k,q,.7,0,.12,.016,.024,WALNUT);
  soft(k,.9,.2,.82,x,.27,.43,c,{r:.05,puff:0});
  soft(k,.75,.17,.74,x+.03,.44,.46,s,{r:.055,puff:.026,n:4});
  k.fine(()=>{edgePipe(k,.75,.74,x+.03,.49,.46,p);cloth(k,.2,.566,.34,.87,0,.2,OAT,{x:x+.06,nx:8,nz:12,puff:.016,wave:.002})})
}};
/* the back and the arms of a tub chair in one piece: a soft wall that runs round the seat, high behind and low in front */
function tubBack(k,w,z1,y0,hb,ha,th,lean,c,seg=26){
  const R=w/2-th/2,len=z1,all=PI*R+len*2,M=[[-.5,0],[-.5,.5],[-.5,.86],[-.36,.965],[0,1],[.36,.965],[.5,.86],[.5,.5],[.5,0]],p=[],I=[];
  const at=(d,e)=>{
    // d: how far along, from the front of one arm to the front of the other
    let x,z,nx,nz;
    if(d<len){x=-R;z=z1-d;nx=-1;nz=0}
    else if(d>all-len){x=R;z=z1-(all-d);nx=1;nz=0}
    else{const a=(d-len)/R;nx=-C(a);nz=-S(a);x=nx*R;z=nz*R}
    const f=S(PI*d/all),H=ha+(hb-ha)*f*f*(3-2*f);
    for(const[o,y]of M){const Y=y*(.86+.14*Math.sqrt(e*(2-e))),q=o*th*e+lean*y*y*f;p.push(x+nx*q,y0+H*Y,z+nz*q)}
  };
  const D=[[0,0],[.002,.5],[.014,.84],[.036,1]];
  for(const[d,e]of D)at(d,e);
  for(let i=1;i<seg;i++)at(.036+(all-.072)*i/seg,1);
  for(const[d,e]of D.reverse())at(all-d,e);
  const m=M.length,n=p.length/3/m;
  for(let i=0;i<n-1;i++)for(let j=0;j<m-1;j++){const a=i*m+j;I.push(a,a+m,a+1,a+1,a+m,a+m+1)}
  k.add(geom(p,I),c,0,null,CLOTH)
}
ITEMS.armch={n:'Armchair',w:.95,d:.95,h:1,act:'Sit',seat:[0,.6,.1],mk(k){
  for(const x of[-.29,.29])for(const z of[-.24,.34])post(k,x,z,0,.2,.014,.023,WALNUT,WOOD,.1);
  soft(k,.74,.16,.56,0,.27,.13,OCHRE,{r:.04,puff:0,n:2});
  k.at(0,0,-.02,0,()=>tubBack(k,.9,.4,.19,.72,.4,.13,.07,OCHRE));
  soft(k,.62,.18,.72,0,.43,.07,'#e2b155',{r:.065,puff:.035,n:4});
  pillow(k,.38,.34,.05,.69,-.16,NAVY,{rx:PI/2-.36,ry:.1});
  k.fine(()=>{
    edgePipe(k,.62,.72,0,.49,.07,'#b98528');
  })
}};
ITEMS.coffee={n:'Coffee table',w:1.2,d:.65,h:.42,mk(k){
  board(k,1.18,.045,.62,0,.38,0,OAK,WOOD,.28);
  board(k,1,.025,.46,0,.16,0,WALNUT,WOOD,.2);
  for(const x of[-.44,.44])for(const z of[-.19,.19])post(k,x,z,0,.37,.014,.022,WALNUT,WOOD,.1);
  k.fine(()=>{
    k.la([[0,0],[.1,.004],[.15,.045],[.14,.047],[.095,.014],[0,.012]],-.3,.403,.03,SAGE,0,24,15);
    for(let i=0;i<4;i++)k.sp(.036,-.3+S(i*1.9)*.05*(i<3?1:0),.44+(i>2?.04:0),.03+C(i*1.9)*.05*(i<3?1:0),['#e08a35',OCHRE,'#a9bf55',CLAY][i],0,1,.9,1,12);
    k.bx(.26,.022,.19,.22,.414,-.06,NAVY,0,.2,0,0,0);
    k.bx(.23,.018,.17,.22,.434,-.06,BLUSH,0,-.05,0,0,0);
    mug(k,.14,.403,.17,CREAM);
    candle(k,.43,.403,.06);
    for(let i=0;i<3;i++)k.bx(.26,.012,.18,.15,.18+i*.013,0,[CREAM,OCHRE,CLAY][i],0,i*.1,0,0,0)
  })
}};
/* a wooden chair, facing +z, around its own middle */
function chair(k,c){
  for(const x of[-.17,.17])for(const z of[-.16,.17])post(k,x,z,0,.44,.012,.019,OAK,WOOD,.09);
  board(k,.42,.035,.4,0,.45,0,OAK,WOOD,.12);
  soft(k,.38,.05,.36,0,.488,.005,c,{r:.024,puff:.014,n:2});
  k.add(new T.TorusGeometry(.22,.02,6,16,PI*.9),OAK,0,k.m(0,.8,.03,-PI/2,0,PI*.05),WOOD);
  for(const s of[-1,1])k.st([s*.17,.45,-.15],[s*.2,.8,-.05],.013,OAK,8);
  k.fine(()=>{for(let i=-1;i<2;i++)k.st([i*.07,.46,-.18],[i*.08,.8,-.19+Math.abs(i)*.02],.01,OAK,6)})
}
ITEMS.table={n:'Table and chairs',w:2.1,d:1.2,h:.95,act:'Sit',seat:[-.78,.56,0,PI/2],mk(k){
  k.la([[0,.72],[.5,.72],[.54,.735],[.545,.75],[.53,.765],[0,.766]],0,0,0,OAK,0,44,WOOD);
  k.la([[.3,0],[.3,.018],[.22,.035],[.06,.08],[.042,.2],[.042,.58],[.09,.68],[.24,.72]],0,0,0,WALNUT,0,24,WOOD);
  for(const s of[-1,1])k.at(s*.8,0,0,-s*PI/2,()=>chair(k,s>0?SAGE:CLAY));
  k.fine(()=>{
    k.cy(.2,.2,.006,0,.769,0,OAT,0,28);
    k.la([[0,.0],[.055,.0],[.07,.05],[.045,.12],[.035,.16],[.042,.17],[0,.17]],0,.772,0,WHITE,0,22,15);
    for(let i=0;i<7;i++){
      const a=i*2.4,h=.2+hash(i,3)*.1;
      k.pipe([[0,.93,0],[S(a)*.03,.93+h*.6,C(a)*.03],[S(a)*.09,.93+h,C(a)*.09]],.004,'#5b7a3a');
      k.sp(.03,S(a)*.09,.935+h,C(a)*.09,[OCHRE,CLAY,WHITE,BLUSH][i%4],.04,1,.75,1,10);
      k.sp(.012,S(a)*.09,.957+h,C(a)*.09,'#8a5a2c',0,1,.6,1,6)
    }
    for(const s of[-1,1]){k.la([[0,.0],[.09,.002],[.125,.018],[.12,.021],[.085,.009],[0,.008]],s*.33,.767,0,s>0?SAGE:CREAM,0,26,15);mug(k,s*.28,.767,s*.19,s>0?TERRA:NAVY)}
  })
}};

/* ---------- working and storing ---------- */
ITEMS.desk={n:'Desk',w:1.7,d:1.25,h:1.4,act:'Sit',seat:[0,.6,.55,PI],mk(k){
  board(k,1.68,.045,.7,0,.75,-.25,OAK,WOOD,.05);
  for(const x of[-.74,.74])for(const z of[-.52,.02])if(x<0||z<0||1)post(k,x,z,0,.73,.016,.026,WALNUT,WOOD,.05);
  board(k,.4,.34,.5,.52,.55,-.26,WHITE,SATIN,.03);
  for(let i=0;i<2;i++){board(k,.36,.145,.02,.52,.47+i*.16,-.005,CREAM,SATIN,.01);k.fine(()=>handle(k,.52,.47+i*.16,.004,.12))}
  // the screen, showing tonight's tides
  k.cy(.1,.11,.016,-.14,.78,-.42,INK,0,24);
  k.st([-.14,.78,-.44],[-.14,.98,-.46],.016,STEEL,10);
  board(k,.84,.47,.035,-.14,1.17,-.45,INK,SATIN,.02);
  k.bx(.795,.425,.006,-.14,1.17,-.431,'#0b3c49',.55);
  k.fine(()=>{
    for(let i=0;i<22;i++)k.bx(.018,.05+.05*(1+S(i*.55)),.003,-.48+i*.031,1.035+.025*(1+S(i*.55)),-.426,i==13?'#ffc877':'#3fd6c6',.95);
    for(let i=0;i<5;i++)k.bx(.09+hash(i,3)*.15,.01,.003,-.44+hash(i,3)*.075,1.34-i*.028,-.426,i%3?'#7fe3d8':'#ffc877',.95);
    k.to(.06,.006,.11,1.29,-.425,'#ff9a6b',.95,0,0,TAU,22);
    board(k,.4,.014,.13,-.14,.78,-.13,WHITE,SATIN,.015);
    for(let r=0;r<4;r++)for(let i=0;i<11;i++)k.bx(.026,.006,.02,-.305+i*.033,.79,-.172+r*.028,r==1&&i==4?CLAY:OAT);
    k.sp(.03,.17,.782,-.12,WHITE,0,.8,.55,1.25,12);
    mug(k,-.68,.773,-.12,TERRA);
    pot(k,-.68,.773,-.44,.065,.1,SAGE);
    for(let i=0;i<10;i++)leaf(k,-.68,.86,-.44,.17,.04,i*2.4,.5+hash(i,4)*.6,.5,i%3?'#4c8f4d':'#7fb45c',3);
    k.cy(.075,.08,.018,.62,.782,-.42,INK,0,20);
    k.pipe([[.62,.79,-.42],[.66,1,-.46],[.58,1.2,-.4],[.5,1.24,-.34]],.01,BRASS);
    k.la([[.018,.046],[.041,.031],[.08,-.035],[.085,-.035],[.045,.035],[.02,.05]],.46,1.22,-.32,CLAY,0,20);
    k.sp(.028,.46,1.2,-.32,GLOW,1,1,1,1,10);
    books(k,.3,.773,-.44,.2,6,.2);
    k.bx(.2,.003,.27,.32,.775,-.12,WHITE,0,.2,0,0,0)
  });
  // the chair, turned to the desk
  k.at(0,0,.5,PI,()=>{
    for(let i=0;i<5;i++){const a=i/5*TAU;k.st([0,.12,0],[S(a)*.26,.07,C(a)*.26],.015,STEEL,6);k.fine(()=>k.sp(.028,S(a)*.26,.03,C(a)*.26,INK,0,1,1,1,8))}
    k.cy(.022,.026,.32,0,.28,0,STEEL,0,12);
    soft(k,.46,.09,.44,0,.475,0,NAVY,{r:.042,puff:.02});
    soft(k,.42,.44,.07,0,.86,-.23,NAVY,{r:.034,puff:0,belly:.12,rx:-.12});
    k.pipe([[0,.45,-.12],[0,.5,-.27],[0,.74,-.28]],.018,STEEL)
  })
}};
ITEMS.shelf={n:'Bookshelf',w:1.5,d:.36,h:2.1,mk(k){
  for(const s of[-1,1])board(k,.045,2.08,.34,s*.725,1.05,0,WALNUT,WOOD,.012);
  for(const y of[.09,.57,1.05,1.53,2.07])board(k,1.42,.035,.33,0,y,0,WALNUT,WOOD,.01);
  k.bx(1.42,1.98,.012,0,1.08,-.16,BIRCH,0,0,0,0,WOOD);
  k.bx(1.36,.05,.3,0,.04,0,INK);
  for(const y of[1.505,1.025])k.bx(1.36,.01,.018,0,y,.13,GLOW,.95);
  // seen from across the room the books are just a few blocks of colour
  k.fine(()=>{
    books(k,-.68,.59,.02,.72,3);
    books(k,.02,1.07,.02,.62,7);
    books(k,-.68,1.55,.02,.5,11);
    books(k,.2,.11,.02,.46,5,.3);
    for(let i=0;i<3;i++)k.bx(.25-i*.02,.03,.17,.44,.605+i*.031,.03,[SAGE,CREAM,CLAY][i],0,i*.12-.1,0,0,0);
    k.sp(.055,.44,.73,.03,BLUSH,0,1.2,.75,1,14);
    // a globe, a jar of shells, a framed picture, a trailing plant
    k.cy(.05,.06,.02,-.46,1.08,.02,WALNUT,0,18);
    k.to(.1,.007,-.46,1.2,.02,BRASS,0,0,.4,TAU,24);
    k.sp(.088,-.46,1.2,.02,'#3d8fa3',0,1,1,1,20);
    k.cy(.05,.05,.13,-.2,1.135,.03,'#bcd9d4',.1,18);
    k.cy(.053,.053,.02,-.2,1.21,.03,OAK,0,18);
    trim(k,.1,1.7,-.02,.2,.26,.02,.02,OAK,WOOD);
    k.bx(.2,.26,.008,.1,1.7,-.015,'#e9d9b8',0,0,0,0,0);
    k.sp(.05,.1,1.72,-.008,CLAY,0,1,1,.1,14);
    pot(k,.48,1.55,.02,.075,.13,TERRA);
    for(let i=0;i<15;i++)leaf(k,.48,1.66,.02,.16+hash(i,4)*.12,.045,i*2.4,.75-hash(i,2)*.7,.9+hash(i,6),i%3?'#4f9250':'#86b85f',3);
    for(const x of[-.5,-.2]){board(k,.27,.3,.28,x,.26,.01,OAT,CLOTH,.03);k.bx(.09,.035,.004,x,.3,.154,WALNUT,0,0,0,0,CLOTH)}
  })
}};
ITEMS.locker={n:'Lockers',w:1.5,d:.5,h:2,mk(k){
  const BODY='#8d9ea3',DARK='#5f7177',zf=.215;
  k.bx(1.4,.08,.38,0,.04,-.01,INK);
  board(k,1.49,1.89,.02,0,1.03,-.213,DARK,SATIN,.01);
  for(const y of[.1,1.965])board(k,1.5,.03,.45,0,y,-.005,BODY,SATIN,.01);
  for(const x of[-.74,-.25,.25,.74])board(k,.02,1.87,.45,x,1.03,-.005,BODY,SATIN,.008);
  for(const s of[-1,1]){
    const x=s*.495,c=s<0?CLAY:'#4f8c8e';
    board(k,.462,1.81,.024,x,1.03,zf,c,SATIN,.02);
    // the middle of the door is pressed in
    trim(k,x,1.03,zf+.011,.37,1.68,.008,.006,c,SATIN);
    board(k,.055,.2,.012,x-s*.17,1.02,zf+.014,STEEL,METAL,.012);
    tube(k,[[x-s*.17,.96,zf+.02],[x-s*.17,.965,zf+.045],[x-s*.17,1.075,zf+.045],[x-s*.17,1.08,zf+.02]],.008,BRASS);
    k.fine(()=>{
      // slanted air slots, hinges and a name card
      for(const y of[1.66,.24])for(let j=0;j<5;j++){k.bx(.22,.016,.004,x,y+j*.036,zf+.0125,INK);k.bx(.226,.018,.004,x,y+.013+j*.036,zf+.02,c,0,0,.7)}
      for(const y of[.35,1.03,1.71])k.cy(.008,.008,.07,x+s*.234,y,zf+.01,STEEL,0,8);
      board(k,.15,.07,.006,x,1.5,zf+.015,BRASS,METAL,.01);
      k.bx(.126,.048,.004,x,1.5,zf+.018,WHITE);
      for(let j=0;j<3;j++)k.bx(.02+hash(j,s+2)*.02,.02,.002,x-.04+j*.036,1.5,zf+.021,INK)
    })
  }
  // the one in the middle has no door: a wetsuit on a hanger, a mask, boots and a towel
  board(k,.48,.018,.42,0,1.6,-.01,BODY,SATIN,.008);
  k.cy(.009,.009,.48,0,1.54,-.03,STEEL,0,8,0,0,PI/2);
  tube(k,[[.02,1.53,-.03],[.02,1.56,-.03],[0,1.565,-.03],[0,1.5,-.03]],.004,STEEL);
  slabOf(k,[[-.07,0],[-.1,-.02],[-.17,-.12],[-.2,-.42],[-.15,-.43],[-.115,-.2],[-.11,-.52],[-.13,-.98],[-.055,-1],[-.01,-.6],[.01,-.6],[.055,-1],[.13,-.98],[.11,-.52],[.115,-.2],[.15,-.43],[.2,-.42],[.17,-.12],[.1,-.02],[.07,0]],.09,0,1.47,-.03,NAVY,CLOTH,{e:.028});
  k.fine(()=>{
    k.bx(.007,.42,.004,0,1.25,.017,OCHRE);
    for(const s of[-1,1]){k.bx(.02,.36,.004,s*.085,1.2,.0165,CLAY,0,0,0,s*.03);k.bx(.018,.34,.004,s*.085,.7,.016,CLAY,0,0,0,-s*.03)}
    for(const s of[-1,1]){soft(k,.1,.08,.25,s*.085,.16,0,INK,{r:.035,puff:.01,kind:SATIN});k.la([[0,0],[.045,0],[.05,.13],[.054,.14],[.044,.14],[0,.1]],s*.085,.18,-.07,INK,0,16,SATIN)}
    soft(k,.17,.1,.09,-.1,1.665,.06,'#2f6f86',{r:.035,puff:.006,kind:21});
    tube(k,[[-.18,1.66,.03],[-.16,1.66,-.1],[-.04,1.66,-.1],[-.02,1.66,.03]],.008,INK);
    for(let i=0;i<3;i++)soft(k,.19,.045,.24,.12,1.632+i*.045,-.02,[CREAM,SAGE,BLUSH][i],{r:.02,puff:.004,n:2})
  });
  k.fine(()=>{
    k.at(-.46,1.98,0,.1,()=>{for(let i=0;i<4;i++)soft(k,.42-i*.012,.048,.3,0,.025+i*.047,0,[OAT,NAVY,CREAM,SAGE][i],{r:.022,puff:.004,n:2,ry:i*.04-.05})});
    k.la([[0,0],[.15,0],[.17,.02],[.17,.2],[.18,.21],[.165,.215],[.155,.03],[0,.03]],.1,1.98,0,OAT,0,24,CLOTH);
    // an old diving helmet, with bolts round its window
    k.sp(.13,.52,2.1,-.02,BRASS,0,1,.95,1,24);
    k.la([[0,0],[.13,0],[.14,.015],[.12,.03],[0,.03]],.52,1.98,-.02,BRASS,0,24);
    k.cy(.075,.075,.02,.52,2.11,.1,'#16424d',0,22,PI/2,0,0);
    k.to(.075,.013,.52,2.11,.108,BRASS,0,0,0,TAU,24);
    for(let i=0;i<8;i++)k.sp(.008,.52+S(i*TAU/8)*.075,2.11+C(i*TAU/8)*.075,.122,BRASS,0,1,1,1,6)
  })
}};
ITEMS.tank={n:'Fish tank',w:1.7,d:.62,h:1.5,mk(k){
  for(const x of[-.74,.74])for(const z of[-.2,.2])post(k,x,z,0,.12,.018,.026,WALNUT);
  board(k,1.68,.52,.58,0,.38,0,OAK,WOOD,.03);
  for(const s of[-1,1]){board(k,.78,.44,.02,s*.405,.38,.292,BIRCH,WOOD,.012);k.sp(.014,s*.07,.38,.312,BRASS,0,1,1,1,10)}
  board(k,1.64,.05,.56,0,.665,0,INK,SATIN,.02);
  k.gl(new T.BoxGeometry(1.6,.74,.52),k.m(0,1.07,0));
  k.bx(1.56,.7,.01,0,1.05,-.245,'#14748c',.2);
  board(k,1.64,.07,.56,0,1.47,0,INK,SATIN,.02);
  k.bx(1.5,.014,.36,0,1.43,0,'#c9f4ff',.95);
  const g=new T.PlaneGeometry(1.55,.48,18,6).rotateX(-PI/2),p=g.attributes.position;
  for(let i=0;i<p.count;i++)p.setY(i,.045*S(p.getX(i)*5)+.02*C(p.getZ(i)*14)+.03);
  g.computeVertexNormals();
  k.add(g,'#e2cc98',0,k.m(0,.71,0),7);
  coral(k,-.5,.74,-.05,'#e88aa2',.4,1,1,10);
  coral(k,.56,.74,.06,OCHRE,.32,3,1,10);
  // a little arch to swim through
  k.add(new T.TorusGeometry(.13,.05,7,12,PI),'#8d9a96',0,k.m(.06,.72,-.06,0,.3),8);
  k.fine(()=>{
    for(let i=0;i<12;i++)blade(k,.24+hash(i,1)*.2,.74,-.16+hash(i,2)*.22,.03,.28+hash(i,3)*.24,i,i%3?'#5a9b4a':'#93bb52');
    for(let i=0;i<7;i++)blade(k,-.74+hash(i,5)*.1,.74,-.14+hash(i,2)*.24,.025,.2+hash(i,3)*.16,i,'#a34a4f');
    for(let i=0;i<14;i++)k.sp(.014+hash(i,3)*.016,-.7+hash(i,1)*1.4,.76,-.2+hash(i,7)*.42,['#8d9a9d',OAT,'#6b7a80'][i%3],0,1.2,.7,1,6);
    for(let i=0;i<8;i++)k.sp(.008+hash(i,2)*.006,.7+S(i*2)*.02,.8+i*.075,-.16,'#e8ffff',.7,1,1,1,6)
  })
},dyn:ITEMS.tank.dyn};
ITEMS.lampf={n:'Floor lamp',w:.5,d:.5,h:1.75,mk(k){
  // three turned legs with brass feet, a little shelf between them, and a pleated linen shade
  for(let i=0;i<3;i++){
    const a=i/3*TAU+.5,at=(q,y)=>[S(a)*q,y,C(a)*q],q=y=>.215-.17*y/1.28;
    const leg=(y0,y1,r0,r1,c,kd)=>{
      const A=new T.Vector3(...at(q(y0),y0)),B=new T.Vector3(...at(q(y1),y1)),d=B.clone().sub(A);
      k.add(new T.CylinderGeometry(r1,r0,d.length(),12),c,0,new T.Matrix4().compose(A.addScaledVector(d,.5),new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize()),new T.Vector3(1,1,1)),kd)
    };
    leg(.07,.7,.012,.019,OAK,WOOD);
    leg(.7,1.28,.019,.013,OAK,WOOD);
    leg(0,.075,.009,.0135,BRASS)
  }
  k.la([[0,0],[.128,0],[.136,.006],[.136,.016],[.13,.022],[0,.022]],0,.5,0,WALNUT,0,28,WOOD);
  k.la([[0,0],[.05,0],[.056,.01],[.056,.04],[.03,.055],[.012,.06],[.01,.16],[0,.16]],0,1.25,0,BRASS,0,20);
  const pleats=(r0,r1,h,flip)=>{
    const g=new T.CylinderGeometry(r1,r0,h,72,1,true),p=g.attributes.position;
    for(let i=0;i<p.count;i++){const s=i%73%2?.965:1;p.setX(i,p.getX(i)*s);p.setZ(i,p.getZ(i)*s)}
    if(flip)g.scale(-1,1,1);
    return g
  };
  k.add(pleats(.24,.165,.31),'#ffdfae',.5,k.m(0,1.55,0),5);
  k.add(pleats(.234,.159,.31,1),'#fff0d2',.7,k.m(0,1.55,0),5);
  for(const[r,y]of[[.24,1.397],[.165,1.703]])k.to(r,.007,0,y,0,WALNUT,0,PI/2,0,TAU,32);
  k.sp(.045,0,1.52,0,'#fff1cf',1,1,1.2,1,12);
  k.fine(()=>{
    for(let i=0;i<3;i++)k.st([0,1.42,0],[S(i*2.1)*.2,1.42,C(i*2.1)*.2],.003,BRASS,5);
    for(let i=0;i<8;i++)k.sp(.004,.09,1.4-i*.013,.05,BRASS,0,1,1,1,6);
    k.sp(.009,.09,1.29,.05,WALNUT,0,1,1.5,1,8);
    board(k,.13,.022,.17,-.01,.533,0,CLAY,SATIN,.006,.4);
    board(k,.11,.018,.15,0,.553,.01,CREAM,SATIN,.006,.15)
  });
  k.lamp(0,1.52,0,GLOW,2.6)
}};
const rugs=(k,s,h,c)=>k.add(new T.ExtrudeGeometry(s,{depth:.006,bevelEnabled:false,curveSegments:24}).rotateX(-PI/2),c,0,k.m(0,h,0),CLOTH);
ITEMS.rug={n:'Rug',w:2.6,d:1.8,h:.03,flat:1,mk(k){
  const R=(w,d,r)=>rr(new T.Shape,0,0,w,d,r);
  rugs(k,R(2.5,1.72,.05),.004,CLAY);
  rugs(k,R(2.36,1.58,.04),.008,CREAM);
  rugs(k,R(2.3,1.52,.04),.012,NAVY);
  k.fine(()=>{
    // woven diamonds, with small ones in between
    const dia=(x,z,a,b,c,y)=>{const s=new T.Shape;s.moveTo(a,0);s.lineTo(0,b);s.lineTo(-a,0);s.lineTo(0,-b);s.closePath();k.add(new T.ShapeGeometry(s).rotateX(-PI/2),c,0,k.m(x,y,z),CLOTH)};
    for(let i=0;i<4;i++){const x=-.84+i*.56;dia(x,0,.26,.62,CREAM,.019);dia(x,0,.21,.5,i%2?CLAY:OCHRE,.0205);dia(x,0,.12,.29,NAVY,.022);dia(x,0,.06,.14,CREAM,.0235)}
    for(let i=0;i<5;i++)for(const z of[-.6,.6])dia(-1.12+i*.56,z,.12,.11,i%2?OCHRE:BLUSH,.02);
    for(const s of[-1,1])for(let i=0;i<34;i++)k.st([s*1.25,.008,-.82+i*.05],[s*1.31,.004,-.82+i*.05+(hash(i,2)-.5)*.02],.006,CREAM,4)
  })
}};
ITEMS.rug2={n:'Round rug',w:2,d:2,h:.03,flat:1,mk(k){
  [[.98,OAT],[.9,CREAM],[.72,SAGE],[.62,CREAM],[.4,BLUSH],[.3,CREAM],[.12,SAGE]].forEach(([r,c],i)=>k.cy(r,r,.006,0,.006+i*.0025,0,c,0,48));
  k.fine(()=>{
    for(let i=0;i<16;i++){const a=i/16*TAU;k.add(new T.CircleGeometry(.055,14).rotateX(-PI/2).scale(1,1,1.5),PINE,0,k.m(S(a)*.81,.0135,C(a)*.81,0,a),CLOTH)}
    for(let i=0;i<70;i++){const a=i/70*TAU;k.st([S(a)*.97,.008,C(a)*.97],[S(a+.01)*1.02,.004,C(a+.01)*1.02],.006,OAT,4)}
  })
}};

/* ---------- the television. The moving picture is in js/game/home.js ---------- */
const TV={w:1.36,h:.765,y:1.06,z:-.045};
ITEMS.tv={n:'Television',w:1.8,d:.5,h:1.5,power:1,mk(k){
  for(const x of[-.76,.76])for(const z of[-.15,.15])post(k,x,z,0,.14,.015,.024,WALNUT,WOOD,.06);
  board(k,1.78,.36,.46,0,.32,0,OAK,WOOD,.03);
  // an open shelf in the middle, a sliding slatted door each side
  k.bx(.56,.26,.01,0,.32,.229,INK);
  for(const s of[-1,1]){k.bx(.54,.28,.012,s*.58,.32,.229,BIRCH,0,0,0,0,WOOD);k.fine(()=>{for(let i=0;i<17;i++)k.bx(.012,.27,.012,s*.58-.256+i*.032,.32,.239,OAK,0,0,0,0,WOOD)})}
  k.st([-.2,.5,-.05],[-.2,.62,-.06],.014,INK,8);
  k.st([.2,.5,-.05],[.2,.62,-.06],.014,INK,8);
  board(k,.62,.014,.24,0,.508,-.04,INK,SATIN,.02);
  board(k,TV.w+.07,TV.h+.07,.045,0,TV.y,-.075,INK,SATIN,.02);
  k.bx(TV.w,TV.h,.004,0,TV.y,TV.z-.006,'#101a20');
  k.fine(()=>{
    board(k,.36,.07,.2,-.05,.245,.15,WHITE,SATIN,.015);
    k.bx(.03,.008,.004,.09,.245,.252,'#6ff0c0',1);
    board(k,.44,.05,.07,0,.54,.12,'#39464c',SATIN,.02);
    pot(k,-.76,.5,.02,.07,.11,TERRA);
    for(let i=0;i<11;i++)leaf(k,-.76,.6,.02,.17+hash(i,4)*.08,.04,i*2.4,.6+hash(i,2)*.7,.6,i%3?'#4f9250':'#86b85f',3);
    k.sp(.045,.76,.545,.06,CLAY,0,1.25,1,1,14);
    k.sp(.03,.82,.59,.06,CLAY,0,1,1,1,12)
  })
}};

/* ---------- kitchen: one ready-made wall, and single pieces .75 wide that line up with each other ---------- */
const KD=.75,KC=PINE,KF='#527b6b',KT=STONE;
/* the tiled wall behind a worktop, w wide and h high, laid like bricks. A ledge closes the top, and the gap behind it:
   a line of grout up there stood clear of the tiles and flickered like a row of teeth (Tyler, Jan 2 2027) */
function splash(k,w,h){
  const G='#b9c4bd',n=Math.round(w/.25),m=Math.round(h/.115),q=h/m;
  k.bx(w,h,.018,0,.9+h/2,-.35,'#e6ebe4',0,0,0,0,SATIN);
  k.bx(w,.016,.036,0,.9+h+.008,-.353,'#f1f4ee',0,0,0,0,SATIN);
  k.fine(()=>{
    for(let j=1;j<m;j++)k.bx(w,.004,.004,0,.9+j*q,-.34,G);
    for(let j=0;j<m;j++)for(let i=0;i<n;i++)k.bx(.004,q,.004,-w/2+(j%2?(i+.5)*w/n:i*w/n+.002),.9+(j+.5)*q,-.34,G)
  })
}
/* cupboards under a worktop, w wide. fronts: a letter for each: d door, w drawers, n nothing */
function base(k,w,fronts,o={}){
  const zf=.29;
  if(o.sink){ // open at the top, for the bowl
    board(k,w-.004,.6,.62,0,.39,-.045,KC,SATIN,.008);
    for(const s of[-1,1])k.bx(.02,.18,.61,s*(w/2-.012),.77,-.045,KC,0,0,0,0,SATIN);
    k.bx(w-.03,.17,.02,0,.775,.252,KC,0,0,0,0,SATIN)
  }
  else board(k,w-.004,.76,.62,0,.47,-.045,KC,SATIN,.008);
  k.bx(w-.01,.09,.56,0,.045,-.05,INK);
  if(o.sink)holedTop(k,0,w,.7,-.01,KT);
  else if(!o.bare)board(k,w,.04,.7,0,.88,-.01,KT,SATIN,.012);
  splash(k,w,o.up||.46);
  const fw=w/fronts.length;
  [...fronts].forEach((f,i)=>{
    const x=-w/2+fw*(i+.5);
    if(f=='d'){board(k,fw-.02,.71,.022,x,.48,zf-.02,KF,SATIN,.008);k.fine(()=>{trim(k,x,.48,zf-.008,fw-.17,.56,.012,.008,KC,SATIN);handle(k,x,.77,zf-.008,.13)})}
    if(f=='w')for(const[y,h]of[[.75,.17],[.52,.27],[.24,.27]]){board(k,fw-.02,h,.022,x,y,zf-.02,KF,SATIN,.008);k.fine(()=>handle(k,x,y+h*.2,zf-.008,.2))}
  })
}
/* the cooker front and the hob on top */
function cooker(k,x){
  board(k,.7,.72,.03,x,.48,.272,INK,SATIN,.012);
  pill(k,.5,.3,.03,.008,x,.42,.288,'#e58b45',SATIN,0,.4);
  k.fine(()=>{trim(k,x,.42,.288,.49,.29,.02,.01,STEEL,METAL);for(let i=0;i<4;i++)k.bx(.48,.005,.004,x,.33+i*.055,.298,'#7a4a2a')});
  k.pipe([[x-.26,.645,.285],[x-.26,.65,.33],[x+.26,.65,.33],[x+.26,.645,.285]],.011,STEEL);
  k.fine(()=>{for(let i=0;i<5;i++){k.cy(.022,.024,.025,x-.24+i*.12,.76,.295,i==2?'#6ff0c0':STEEL,i==2?.9:0,14,PI/2);k.bx(.004,.016,.004,x-.24+i*.12,.765,.31,INK)}});
  board(k,.6,.012,.52,x,.905,-.03,INK,SATIN,.02);
  for(const[a,b,r]of[[-.15,-.15,.085],[.15,-.15,.105],[-.15,.12,.105],[.15,.12,.075]]){
    k.to(r,.005,x+a,.912,b,r>.1?'#ff8a4a':'#5b666b',r>.1?.8:0,PI/2,0,TAU,22);
    k.fine(()=>k.to(r*.55,.004,x+a,.912,b,r>.1?'#ff8a4a':'#5b666b',r>.1?.8:0,PI/2,0,TAU,18))
  }
}
const pan=(k,x,y,z)=>{
  k.la([[0,0],[.095,0],[.11,.02],[.11,.13],[.102,.13],[.1,.02],[0,.02]],x,y,z,CLAY,0,24,SATIN);
  k.la([[.112,.13],[.1,.142],[.03,.158],[0,.16]],x,y,z,CLAY,0,24,SATIN);
  k.sp(.015,x,y+.17,z,BRASS,0,1,1,1,10);
  for(const s of[-1,1])k.to(.026,.007,x+s*.118,y+.1,z,CLAY,0,PI/2,0,TAU,10)
};
const kettle=(k,x,y,z)=>{
  k.la([[0,0],[.08,0],[.09,.02],[.075,.1],[.045,.135],[0,.14]],x,y,z,CREAM,0,22,SATIN);
  k.sp(.012,x,y+.15,z,WALNUT,0,1,1,1,8);
  k.add(new T.TorusGeometry(.065,.008,6,16,PI),WALNUT,0,k.m(x,y+.12,z));
  k.pipe([[x+.07,y+.05,z],[x+.11,y+.08,z],[x+.125,y+.12,z]],.011,CREAM)
};
/* a round-cornered sleeve: L is a list of [half width, half depth, corner, y], one ring above the other. Shut: with a floor at the last one */
function sleeve(k,x,z,L,c,kind,shut){
  const n=6,p=[],ix=[],W=n*4+4;
  for(const[a,b,r,y]of L)for(let q=0;q<4;q++)for(let i=0;i<=n;i++){const t=(q+i/n)*PI/2;p.push((q==0||q==3?1:-1)*(a-r)+C(t)*r,y,(q<2?1:-1)*(b-r)+S(t)*r)}
  for(let j=0;j<L.length-1;j++)for(let i=0;i<W;i++){const A=j*W+i,B=j*W+(i+1)%W;ix.push(A,A+W,B,B,A+W,B+W)}
  if(shut){const m=(L.length-1)*W;p.push(0,L.at(-1)[3]-.006,0);for(let i=0;i<W;i++)ix.push(m+i,p.length/3-1,m+(i+1)%W)}
  k.add(geom(p,ix),c,0,k.m(x,0,z),kind)
}
/* the sink: a real bowl of steel with round corners, in a hole in the worktop. What is under it has to leave room: base(k,w,fronts,{sink:1}) */
const BOWL={w:.5,d:.36,z:.03,low:.735};
function basin(k,x){
  const{w,d,z,low}=BOWL,a=w/2,b=d/2,zt=-.245;
  sleeve(k,x,z,[[a+.022,b+.022,.072,.899],[a+.02,b+.02,.07,.905],[a+.012,b+.012,.062,.908],[a+.003,b+.003,.053,.906],[a-.002,b-.002,.048,.898]],STEEL,METAL);
  // straight walls, one tight bend and a flat floor, each lit by itself. Shiny steel bent the light into odd shapes down there
  const A=a-.014,B=b-.014,f='#9ba8ad';
  sleeve(k,x,z,[[a-.002,b-.002,.048,.899],[A+.002,B+.002,.05,low+.022]],f,SATIN);
  sleeve(k,x,z,[[A+.002,B+.002,.05,low+.022],[A-.005,B-.005,.046,low+.006],[A-.02,B-.02,.036,low]],f,SATIN);
  k.add(new T.ShapeGeometry(rr(new T.Shape,0,0,A*2-.039,B*2-.039,.0365),6),'#a7b4b9',0,k.m(x,low,z,-PI/2),SATIN);
  k.to(.032,.005,x,low+.003,z,STEEL,0,PI/2,0,TAU,20);
  k.cy(.03,.03,.004,x,low+.002,z,INK,0,18);
  // the tap: a foot, a body, one smooth bow, and a lever that grows out of the body
  k.la([[0,0],[.034,0],[.034,.006],[.025,.012],[.022,.02],[.021,.1],[.018,.108],[0,.108]],x,.9,zt,STEEL,0,20,METAL);
  tube(k,[[x,1,zt],[x,1.12,zt],[x,1.19,zt+.012],[x,1.24,zt+.06],[x,1.25,zt+.11],[x,1.225,zt+.165],[x,1.175,zt+.185],[x,1.145,zt+.187]],.0125,STEEL,{n:10,seg:24,kind:METAL});
  k.cy(.0155,.0145,.03,x,1.135,zt+.187,STEEL,0,14);
  k.cy(.013,.013,.03,x+.03,.965,zt,STEEL,0,14,0,0,PI/2);
  k.sp(.0145,x+.045,.965,zt,STEEL,0,1,1,1,12);
  tube(k,[[x+.045,.968,zt],[x+.056,1,zt+.008],[x+.07,1.045,zt+.02]],.0062,STEEL,{n:8,seg:8,kind:METAL});
  k.sp(.0064,x+.07,1.045,zt+.02,STEEL,0,1,1,1,8);
  k.fine(()=>{
    k.la([[0,0],[.026,0],[.029,.006],[.029,.09],[.022,.108],[.01,.113],[0,.113]],x+.2,.9,zt,SAGE,0,18,SATIN);
    k.cy(.005,.005,.04,x+.2,1.03,zt,STEEL,0,8);
    k.rb(.018,.012,.045,.005,x+.2,1.052,zt+.012,STEEL,0,0,METAL)
  })
}
/* the worktop over it, with the hole. X: its middle, w and d how big */
function holedTop(k,X,w,d,z,c){
  const s=rr(new T.Shape,0,0,w,d,.012),h=rr(new T.Path,0,0,BOWL.w+.004,BOWL.d+.004,.05),P=h.getPoints(6).map(q=>new T.Vector2(q.x,q.y-BOWL.z+z));
  s.holes.push(new T.Path(P));
  slabOf(k,s,.04,X,.88,z,c,SATIN,{rx:-PI/2,e:.004,n:5})
}
function ring2(k,x,y,z,w,d){const o=k.o;k.o=o.clone().multiply(k.m(x,y,z,-PI/2));ring(k,0,0,0,w,d,.04,.016,.008,STEEL,METAL);k.o=o}
/* wall cupboards. y is their middle */
function upper(k,w,n,y,z){
  board(k,w-.004,.6,.33,0,y,z,WHITE,SATIN,.01);
  for(let i=0;i<n;i++){
    const x=-w/2+w/n*(i+.5);
    board(k,w/n-.016,.58,.02,x,y,z+.17,CREAM,SATIN,.008);
    k.fine(()=>{trim(k,x,y,z+.18,w/n-.14,.44,.01,.007,OAT,SATIN);handle(k,x+(i%2?-1:1)*(w/n/2-.09),y-.22,z+.18,.05)})
  }
  k.bx(w-.1,.012,.03,0,y-.306,z+.08,GLOW,.95)
}
/* one face of folded steel: its corners from the bottom left, seen from the front. Lit like sheetOf, but in satin: this close to the lamps, shiny steel goes white */
function fold(k,P,c){
  const V=P.map(q=>new T.Vector3(...q)),U=V[1].clone().sub(V[0]).normalize(),N=U.clone().cross(V[3].clone().sub(V[0])).normalize(),p=[],q=[],I=[];
  for(let i=0;i<=2;i++){
    const t=(i-1)*.45;
    for(const[a,b]of[[0,1],[3,2]]){
      p.push(...V[a].clone().lerp(V[b],i/2).toArray());
      q.push(...N.clone().multiplyScalar(C(t)).addScaledVector(U,S(t)).toArray())
    }
    if(i)I.push(i*2-2,i*2,i*2-1,i*2-1,i*2,i*2+1)
  }
  const g=new T.BufferGeometry;
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('normal',new T.Float32BufferAttribute(q,3));
  g.setIndex(I);
  k.add(g,c,0,null,SATIN)
}
/* the hood over the hob: a lip, a folded canopy and a square chimney, flat against the wall. It stays clear of what hangs beside it */
function hood(k,x){
  const F='#8b9aa2',E='#7c8b93',w=.3,c=.115,z0=-.38,z1=.08,z2=-.15,y0=1.665,y1=1.84,y2=2.2;
  board(k,w*2,.05,z1-z0,x,y0-.025,(z0+z1)/2,F,SATIN,.006);
  for(const[a,za,ya,b,zb,yb]of[[w,z1,y0,c,z2,y1],[c,z2,y1,c,z2,y2]]){
    fold(k,[[x-a,ya,za],[x+a,ya,za],[x+b,yb,zb],[x-b,yb,zb]],F);
    fold(k,[[x+a,ya,za],[x+a,ya,z0],[x+b,yb,z0],[x+b,yb,zb]],E);
    fold(k,[[x-a,ya,z0],[x-a,ya,za],[x-b,yb,zb],[x-b,yb,z0]],E)
  }
  k.bx(c*2,.006,z2-z0,x,y2,(z0+z2)/2,E,0,0,0,0,SATIN);
  k.bx(w*2-.06,.004,z1-z0-.06,x,y0-.051,(z0+z1)/2,'#6d797e',0,0,0,0,SATIN);
  for(const e of[-1,1])k.bx(.1,.006,.05,x+e*.15,y0-.054,z1-.1,GLOW,.95);
  k.fine(()=>{for(let i=0;i<3;i++)k.cy(.007,.007,.006,x+.16+i*.03,y0-.025,z1+.002,INK,0,10,PI/2)})
}
ITEMS.kitchen={n:'Kitchen wall',w:2.8,d:.8,h:2.3,cook:1,power:1,mk(k){
  k.at(-1.05,0,-.02,0,()=>base(k,.7,'w',{up:.69}));
  k.at(-.35,0,-.02,0,()=>{base(k,.7,'d',{sink:1,up:.69});basin(k,0)});
  k.at(.35,0,-.02,0,()=>{base(k,.7,'n',{up:.69});cooker(k,0);pan(k,.15,.915,-.15);k.fine(()=>kettle(k,-.15,.915,.12))});
  k.at(1.05,0,-.02,0,()=>base(k,.7,'dd',{up:.69}));
  k.at(-1.05,0,0,0,()=>upper(k,.7,2,1.9,-.21));
  k.at(-.35,0,0,0,()=>upper(k,.7,2,1.9,-.21));
  // the hood over the hob, and open shelves
  hood(k,.35);
  for(const y of[1.62,1.92])board(k,.66,.03,.24,1.05,y,-.26,OAK,WOOD,.01);
  k.fine(()=>{
    for(let i=0;i<4;i++)mug(k,.82+i*.13,1.636,-.24,[CREAM,CLAY,SAGE,OCHRE][i]);
    for(let i=0;i<5;i++)k.la([[0,0],[.05,0],[.09,.02],[.085,.022],[0,.01]],.9,1.937+i*.014,-.25,i%2?CREAM:SAGE,0,20,SATIN);
    for(let i=0;i<3;i++){k.cy(.04,.04,.12,1.1+i*.1,1.995,-.25,[OCHRE,'#b5673d',OAT][i],0,16);k.cy(.042,.042,.02,1.1+i*.1,2.065,-.25,OAK,0,16)}
    topThings(k,-1.05,0);
    topThings(k,1.05,1)
  })
}};
function topThings(k,x,q){
  if(q==0){
    k.la([[0,0],[.05,0],[.055,.12],[.048,.12],[.045,.02],[0,.02]],x-.2,.9,-.2,WHITE,0,18,SATIN);
    for(let i=0;i<5;i++)k.st([x-.2+S(i*2)*.02,.92,-.2],[x-.2+S(i*2)*.055,1.12,-.2+C(i*2)*.045],.006,i%2?OAK:STEEL,6);
    board(k,.34,.018,.22,x+.08,.91,.06,OAK,WOOD,.03);
    k.sp(.04,x+.02,.955,.05,'#cf4a35',0,1,.9,1,14);
    k.sp(.036,x+.11,.95,.1,'#cf4a35',0,1,.9,1,14);
    leaf(k,x+.16,.93,.03,.13,.05,1.9,.2,.2,'#6aa948',3);
    leaf(k,x+.16,.93,.03,.13,.05,1.2,.3,.2,'#86b85a',3)
  }
  if(q==1){
    board(k,.26,.3,.26,x+.12,1.05,-.16,CLAY,SATIN,.03);
    board(k,.2,.07,.02,x+.12,1.13,-.03,INK,SATIN,.008);
    k.cy(.04,.034,.08,x+.12,.945,-.02,WHITE,0,14);
    k.bx(.03,.012,.004,x+.18,1.13,-.018,'#6ff0c0',1);
    pot(k,x-.2,.9,-.12,.06,.1,OCHRE);
    for(let i=0;i<14;i++)leaf(k,x-.2,.98,-.12,.12+hash(i,3)*.06,.045,i*2.4,.4+hash(i,2)*.8,.3,i%3?'#5fa048':'#8cc063',3)
  }
}
ITEMS.kcount={n:'Counter with drawers',w:.75,d:KD,h:1.35,mk(k){base(k,.75,'w');k.fine(()=>topThings(k,0,0))}};
ITEMS.kdoors={n:'Counter with doors',w:.75,d:KD,h:1.35,mk(k){base(k,.75,'dd');k.fine(()=>topThings(k,0,1))}};
ITEMS.ksink={n:'Kitchen sink',w:.75,d:KD,h:1.35,mk(k){base(k,.75,'dd',{sink:1});basin(k,0)}};
ITEMS.kstove={n:'Stove',w:.75,d:KD,h:1.35,cook:1,power:1,mk(k){base(k,.75,'n');cooker(k,0);pan(k,.15,.915,-.15);k.fine(()=>kettle(k,-.15,.915,.12))}};
ITEMS.kcorn={n:'Corner counter',w:.75,d:KD,h:1.35,mk(k){
  // both backs are tiled, so it fits a left or a right corner once turned
  base(k,.75,'d');
  k.bx(.018,.46,.7,-.362,1.13,-.01,'#e6ebe4',0,0,0,0,SATIN);
  k.bx(.024,.016,.7,-.362,1.368,-.01,'#f1f4ee',0,0,0,0,SATIN);
  k.fine(()=>{
    for(let j=1;j<4;j++)k.bx(.004,.004,.7,-.351,.9+j*.115,-.01,'#b9c4bd');
    for(let j=0;j<4;j++)for(let i=0;i<3;i++)k.bx(.004,.115,.004,-.351,.9575+j*.115,-.335+(i+(j%2?.5:1))*.225,'#b9c4bd');
    board(k,.4,.17,.24,-.06,.99,-.14,BIRCH,WOOD,.06);
    k.bx(.3,.006,.004,-.06,1.01,-.017,WALNUT);
    k.sp(.012,-.06,.97,-.012,WALNUT,0,1,1,1,8);
    k.la([[0,0],[.06,.0],[.11,.05],[.105,.055],[.055,.012],[0,.01]],.18,.9,.14,SAGE,0,22,SATIN);
    for(let i=0;i<4;i++)k.sp(.034,.18+S(i*2.1)*.045*(i<3),.94+(i>2?.035:0),.14+C(i*2.1)*.045*(i<3),['#e08a35','#e3c04a','#e08a35','#cf4a35'][i],0,1,.92,1,12)
  })
}};
/* a flat sheet of brushed steel, lit as if it bulged a little: the soft light and dark bands across it are what makes steel look like steel.
   a, b: from where to where across, on a front that reaches from -w to w */
function sheetOf(k,a,b,y0,y1,w,m,c){
  const p=[],q=[],I=[],n=Math.max(1,Math.round((b-a)/w*5));
  for(let i=0;i<=n;i++){
    const x=a+(b-a)*i/n,t=x/w*.62;
    for(const y of[y0,y1]){p.push(x,y,0);q.push(S(t),.1,C(t))}
    if(i)I.push(i*2-2,i*2,i*2-1,i*2-1,i*2,i*2+1)
  }
  const g=new T.BufferGeometry;
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('normal',new T.Float32BufferAttribute(q,3));
  g.setIndex(I);
  k.add(g,c,0,m,METAL)
}
ITEMS.kfrid={n:'Fridge',w:.75,d:KD,h:2,fridge:1,mk(k){
  // stainless steel, so nobody takes it for a cupboard (Tyler, Jan 1 2027). The upper door is glass, so you see what is in store
  const C0='#cbd8de',SIDE='#b3c1c8',GRIP='#7d888d',IN='#eef4f2',ICE='#dff6ff';
  board(k,.72,.1,.5,0,.05,-.07,INK,SATIN,.02);
  // the box: back, sides, top and the drawer part below
  board(k,.74,.02,.58,0,.11,-.07,SIDE,METAL,.02);
  board(k,.74,.62,.58,0,.42,-.07,SIDE,METAL,.03);
  for(const s of[-1,1])board(k,.04,1.26,.58,s*.35,1.34,-.07,SIDE,METAL,.03);
  board(k,.74,.06,.58,0,1.95,-.07,SIDE,METAL,.03);
  board(k,.7,1.24,.03,0,1.34,-.34,IN,SATIN,.01);
  for(const s of[-1,1])k.bx(.006,1.2,.5,s*.327,1.33,-.07,IN,0,0,0,0,SATIN);
  k.bx(.65,.006,.5,0,.736,-.07,IN,0,0,0,0,SATIN);
  k.bx(.65,.006,.5,0,1.917,-.07,IN,0,0,0,0,SATIN);
  // cold light: down both sides and along the top
  k.bx(.56,.01,.03,0,1.908,.12,ICE,1);
  for(const s of[-1,1])k.bx(.008,1.1,.014,s*.32,1.33,.14,ICE,.9);
  // the glass door in its frame, and two drawers under it
  trim(k,0,1.335,.222,.6,1.13,.065,.045,C0,METAL);
  trim(k,0,1.335,.24,.588,1.118,.008,.03,GRIP,METAL);
  k.gl(new T.BoxGeometry(.6,1.13,.008),k.m(0,1.335,.24));
  for(const[y,h]of[[.555,.28],[.255,.28]])board(k,.73,h,.045,0,y,.245,C0,METAL,.02);
  k.pipe([[.285,1.12,.265],[.285,1.13,.31],[.285,1.54,.31],[.285,1.55,.265]],.0135,GRIP);
  for(const y of[.62,.32])k.pipe([[-.14,y,.265],[-.14,y,.305],[.14,y,.305],[.14,y,.265]],.0115,GRIP);
  // the steel itself: both drawers, round the glass, and the sides
  const F=k.m(0,0,.2685);
  for(const y of[.555,.255])sheetOf(k,-.352,.352,y-.127,y+.127,.36,F,C0);
  const D=k.m(0,0,.2555);
  for(const e of[-1,1])sheetOf(k,Math.min(e*.302,e*.36),Math.max(e*.302,e*.36),.725,1.945,.36,D,C0);
  for(const[a,b]of[[.708,.768],[1.902,1.962]])sheetOf(k,-.36,.36,a,b,.36,D,C0);
  for(const e of[-1,1])sheetOf(k,-.27,.27,.13,1.96,.3,k.m(e*.3715,0,-.07,0,e*PI/2),SIDE);
  // how cold it is in there
  k.bx(.13,.05,.004,-.2,1.9335,.2685,INK);
  k.bx(.05,.014,.003,-.215,1.9335,.271,'#8ff0ff',1);
  k.bx(.01,.01,.003,-.162,1.9335,.271,'#7dffb0',1);
  for(const y of[1.02,1.32,1.61])k.bx(.64,.012,.42,0,y,-.1,'#cfe3e6',0,0,0,0,SATIN);
  k.fine(()=>{
    for(const y of[1.02,1.32,1.61])k.bx(.64,.016,.006,0,y,.112,STEEL,0,0,0,0,METAL);
    // what is in store: fish on ice, a melon, greens, bottles, a cake and boxes
    soft(k,.34,.05,.24,-.12,.77,-.06,'#eafcff',{r:.02,puff:.012,n:2});
    for(const i of[0,1])k.at(-.16+i*.1,.815,-.05,.3+i*.25,()=>{
      k.sp(.035,0,0,0,i?'#e58b5a':'#7fa9b8',0,.7,.62,2.4,12);
      k.add(new T.ConeGeometry(.032,.05,4),i?'#c96f42':'#638c9c',0,k.m(0,0,-.1,-PI/2,0,0,.35,1,1))
    });
    k.sp(.075,.2,.815,-.06,'#4f9a4a',0,1,.95,1,18);
    for(let i=0;i<7;i++)leaf(k,-.2+S(i*2)*.03,1.035,-.06+C(i*2)*.03,.16,.07,i*.9,.3+hash(i,2)*.5,.4,i%2?'#6fb255':'#8ccc68',4);
    for(let i=0;i<4;i++)k.sp(.036,.02+(i%2)*.075,1.062,-.1+(i>>1)*.085,['#d8482f','#e0662f','#d8482f','#e6b93c'][i],0,1,.92,1,12);
    board(k,.16,.1,.18,.215,1.08,-.06,OCHRE,SATIN,.015);
    k.bx(.17,.018,.19,.215,1.135,-.06,CREAM,0,0,0,0,SATIN);
    for(let i=0;i<4;i++){
      const x=-.25+i*.075,c=['#e9f2ee','#bfe3ee','#e8a24a','#bfe3ee'][i];
      k.la([[0,0],[.028,0],[.03,.006],[.03,.12],[.014,.155],[.013,.18],[0,.18]],x,1.327,-.05,c,0,14,21);
      k.cy(.0155,.0155,.018,x,1.512,-.05,i%2?CLAY:BRASS,0,12)
    }
    k.cy(.1,.1,.075,.15,1.368,-.06,'#f4e6d2',0,26);
    k.cy(.102,.1,.018,.15,1.413,-.06,'#d9766c',0,26);
    for(let i=0;i<6;i++)k.sp(.013,.15+S(i*TAU/6)*.075,1.428,-.06+C(i*TAU/6)*.075,'#fff4e4',0,1,1,1,8);
    for(const[x,c,h]of[[-.22,SAGE,.1],[-.03,CLAY,.075],[.17,CREAM,.12]]){board(k,.17,h,.22,x,1.618+h/2,-.06,c,SATIN,.02);board(k,.178,.016,.228,x,1.626+h,-.06,WHITE,SATIN,.02)}
  })
}};
ITEMS.kwall={n:'Wall cupboard',w:.75,d:.34,h:.62,wall:1,row:1,at:1.9,mk(k){upper(k,.75,2,0,.155)}};
ITEMS.kshel={n:'Kitchen shelves',w:.75,d:.28,h:.62,wall:1,row:1,at:1.9,mk(k){
  for(const y of[-.28,.04])board(k,.74,.03,.24,0,y,.125,OAK,WOOD,.01);
  for(const x of[-.3,.3])k.pipe([[x,.05,.02],[x,-.32,.02],[x,-.3,.2]],.008,BRASS);
  k.fine(()=>{
    for(let i=0;i<4;i++)mug(k,-.26+i*.13,-.264,.12,[CREAM,CLAY,SAGE,OCHRE][i]);
    for(let i=0;i<5;i++)k.la([[0,0],[.05,0],[.09,.02],[.085,.022],[0,.01]],-.22,.056+i*.014,.12,i%2?CREAM:SAGE,0,20,SATIN);
    for(let i=0;i<3;i++){k.cy(.04,.04,.12,-.03+i*.1,.115,.12,[OCHRE,'#b5673d',OAT][i],0,16);k.cy(.042,.042,.02,-.03+i*.1,.185,.12,OAK,0,16)}
    pot(k,.28,.056,.12,.05,.08,WHITE);
    for(let i=0;i<10;i++)leaf(k,.28,.13,.12,.15,.035,i*2.4,.5-hash(i,2)*.6,.9,i%3?'#4f9250':'#86b85f',3)
  })
}};
ITEMS.kisl={n:'Kitchen island',w:1.6,d:1.25,h:1.15,act:'Sit',seat:[-.36,.74,.42,PI],mk(k){
  board(k,1.4,.8,.62,0,.48,-.25,NAVY,SATIN,.012);
  k.bx(1.34,.08,.56,0,.04,-.25,INK);
  board(k,1.58,.05,.86,0,.9,-.17,OAK,WOOD,.03);
  k.fine(()=>{
    for(let i=0;i<3;i++)trim(k,-.46+i*.46,.48,.058,.36,.56,.012,.01,'#3b596f',SATIN);
    for(let i=0;i<3;i++)k.at(-.46+i*.46,0,-.56,PI,()=>{board(k,.44,.72,.02,0,.48,0,'#3b596f',SATIN,.008);handle(k,0,.76,.01,.16)});
    k.la([[0,0],[.09,.0],[.17,.06],[.165,.066],[.085,.014],[0,.012]],.36,.926,-.2,WHITE,0,26,SATIN);
    for(let i=0;i<6;i++)k.sp(.04,.36+S(i*1.26)*.075*(i<5),.975+(i>4?.04:0),-.2+C(i*1.26)*.075*(i<5),['#e08a35','#a9bf55','#cf4a35','#e3c04a','#e08a35','#cf4a35'][i],0,1,.92,1,12);
    k.la([[0,0],[.045,0],[.055,.04],[.04,.15],[.03,.2],[.036,.21],[0,.21]],-.42,.926,-.3,SAGE,0,18,SATIN);
    for(let i=0;i<9;i++)leaf(k,-.42,1.12,-.3,.24,.03,i*2.4,1-hash(i,2)*.6,.5,i%2?'#7fa06a':'#5f8a5c',3)
  });
  for(const x of[-.36,.36])k.at(x,0,.42,0,()=>{
    for(let i=0;i<4;i++){const a=i*PI/2+PI/4;k.st([S(a)*.1,.62,C(a)*.1],[S(a)*.19,0,C(a)*.19],.014,OAK,8)}
    k.to(.145,.008,0,.22,0,BRASS,0,PI/2,0,TAU,22);
    k.cy(.17,.15,.04,0,.635,0,OAK,0,24);
    soft(k,.32,.06,.32,0,.675,0,OCHRE,{r:.029,puff:.012,n:2})
  })
}};

/* ---------- plants in pots ---------- */
const plantIt=(t,n,w,h,mk,pl)=>ITEMS[t]={n,w,d:w,h,mk,pl};
plantIt('plantp','Rubber plant',.6,1.5,k=>{
  pot(k,0,0,0,.21,.36,TERRA);
  k.la([[0,0],[.19,0],[.225,.016],[.231,.024],[.225,.03],[.214,.024],[0,.014]],0,0,0,'#a85636',0,28,15);
  for(let i=0;i<3;i++){const a=i*2.1;k.pipe([[S(a)*.04,.3,C(a)*.04],[S(a)*.07,.75,C(a)*.07],[S(a)*.13,1.15+i*.09,C(a)*.13]],.011,'#6d5136')}
},k=>{for(let j=0;j<3;j++){
  // broad oval leaves that hang a little, and a rolled up red one at the top of each stem
  const A=j*2.1,top=1.15+j*.09;
  for(let i=0;i<9;i++){
    const t=i/8,a=A+i*2.4,q=.05+.08*t;
    oval(k,S(A)*q,.5+t*(top-.52),C(A)*q,.25+.07*S(t*PI),.085-.02*t,a,.5+t*.75,.5-.2*t,['#1f5c3c','#2c6f46','#3b7d4c'][(i+j)%3])
  }
  k.la([[0,0],[.011,.02],[.009,.07],[0,.14]],S(A)*.13,top-.01,C(A)*.13,'#a8433a',0,7,0)
}});
/* a broad leaf with a long oval outline and a point, hollow along the middle */
function oval(k,x,y,z,len,w,ry,up,droop,c,n=6){
  const p=[],u=[],I=[];
  for(let i=0;i<=n;i++){
    const t=i/n,r=len*t,q=w*Math.pow(S(PI*Math.pow(t*.97+.015,.82)),.62),h=r*C(up);
    for(let s=-1;s<2;s++){
      p.push(x+S(ry)*h+C(ry)*s*q,y+r*S(up)-droop*t*t*len+Math.abs(s)*q*.26,z+C(ry)*h-S(ry)*s*q);
      u.push(s*.5+.5,t)
    }
    if(i)for(let e=i*3-3;e<i*3-1;e++)I.push(e,e+1,e+4,e,e+4,e+3)
  }
  blades(k,p,u,I,c)
}
// puts a leaf made of numbers in the kit, seen from both sides
function blades(k,p,u,I,c){
  const g=geom(p,k.leafy?[...I,...I.flatMap((v,i)=>i%3?[]:[v,I[i+2],I[i+1]])]:I);
  g.setAttribute('uv',new T.Float32BufferAttribute(u,2));
  // the normals of the front alone: with both sides in one piece they would cancel out
  if(k.leafy){const f=geom(p.slice(),I);g.setAttribute('normal',f.attributes.normal)}
  k.add(g,c,.02,null,19)
}
/* one big split leaf on a stalk: a heart with five fingers on each side, each with a round end */
function split(k,x,y,z,len,ry,up,c){
  const p=[],u=[],I=[],n=5,
    edge=t=>len*.52*Math.pow(S(PI*Math.min(1,t*.8+.17)),.7),
    put=(t,s,o)=>{
      // o: how far out of its width. The edges hang down, and so does the tip
      const w=edge(t)*o,r=len*(t+o*o*.1),q=r*C(up);
      p.push(x+S(ry)*q+C(ry)*s*w,y+r*S(up)-t*t*len*.45+w*.2-o*o*len*.13,z+C(ry)*q-S(ry)*s*w);
      u.push(s*o*.5+.5,t);
      return p.length/3-1
    };
  for(const s of[-1,1]){
    let a0=put(0,s,0);
    for(let i=0;i<n;i++){
      const a=i/n,b=(i+1)/n,g=.055,L=i?g:0,a1=put(b,s,0),
        R=[[a,b,.42],[a+L*.8,b-(i<n-1?g*.4:0),.72],[a+L*1.5+.02,b-g*.9,1]].map(([e,f,o])=>[put(e,s,o),put(f,s,o)]);
      let P=[a0,a1];
      for(const Q of R){const[e,f]=P,[g1,h]=Q;s>0?I.push(e,g1,h,e,h,f):I.push(e,h,g1,e,f,h);P=Q}
      a0=a1
    }
  }
  blades(k,p,u,I,c)
}
plantIt('monst','Monstera',.8,1.3,k=>{
  k.la([[0,.0],[.17,.0],[.23,.06],[.25,.2],[.21,.32],[.22,.34],[.19,.34],[.18,.3],[0,.3]],0,.06,0,CREAM,0,30,15);
  k.cy(.18,.18,.012,0,.37,0,SOIL,0,20);
  for(let i=0;i<3;i++){const a=i/3*TAU;post(k,S(a)*.15,C(a)*.15,0,.09,.014,.018,WALNUT)}
},k=>{for(let i=0;i<11;i++){
  const a=i*2.4,q=.21-.13*i/11+.04*hash(i,3),h=.58+i*.06;
  k.st([S(a)*.03,.36,C(a)*.03],[S(a)*q*.45,.36+(h-.36)*.66,C(a)*q*.45],.009,'#5f8a45',5);
  k.st([S(a)*q*.45,.36+(h-.36)*.66,C(a)*q*.45],[S(a)*q,h,C(a)*q],.008,'#5f8a45',5);
  split(k,S(a)*q,h,C(a)*q,.36+hash(i,5)*.08,a,.42-hash(i,2)*.3+i*.02,['#256b3c','#2f7d45','#459150'][i%3])
}});
plantIt('snake','Snake plant',.5,1.1,k=>{
  board(k,.36,.34,.36,0,.25,0,WHITE,15,.05);
  for(const x of[-.13,.13])for(const z of[-.13,.13])post(k,x,z,0,.09,.012,.016,OAK);
  k.bx(.3,.01,.3,0,.421,0,SOIL,0,0,0,0,20)
},k=>{for(let i=0;i<13;i++){
  // stiff upright blades with pale edges
  const a=i*2.4,r=.02+.09*Math.sqrt(i/13),h=.38+hash(i,2)*.32,l=(hash(i,4)-.3)*.22;
  for(const[w,c,o]of[[.034,'#c9cf72',0],[.025,i%2?'#3f7550':'#4f8659',.0025]]){const p=[],ix=[],n=6;
  for(let j=0;j<=n;j++){const t=j/n,q=w*(1-Math.pow(t,3.2))+.001,b=a+t*.5;for(const s of[-1,0,1])p.push(S(a)*(r+l*t*t)+C(b)*s*q+(s?0:S(b)*-.008),t*h,C(a)*(r+l*t*t)-S(b)*s*q+(s?0:C(b)*-.008))}
  for(let j=0;j<n;j++)for(let s=0;s<2;s++){const e=j*3+s;ix.push(e,e+1,e+4,e,e+4,e+3)}
    for(const f of o?[-o,o]:[0])k.add(geom(p.slice(),ix.slice()),c,.02,k.m(S(a)*f,.42,C(a)*f),0)}
}});
plantIt('palm','Palm',.9,2.1,k=>{
  // a woven basket
  k.la([[0,0],[.2,0],[.24,.06],[.255,.2],[.23,.34],[.235,.36],[.2,.36],[.2,.32],[0,.32]],0,0,0,'#c9a36a',0,30,CLOTH);
  k.cy(.2,.2,.012,0,.33,0,SOIL,0,20);
  k.fine(()=>{
    for(let i=0;i<5;i++)k.to([.222,.243,.256,.25,.236][i],.008,0,.04+i*.072,0,i==2?CREAM:'#a9824d',0,PI/2,0,TAU,32);
    for(const s of[-1,1])k.add(new T.TorusGeometry(.05,.01,6,12,PI),'#a9824d',0,k.m(s*.235,.35,0,0,PI/2))
  });
  for(let i=0;i<3;i++){const a=i*2.1+.4;k.pipe([[S(a)*.05,.3,C(a)*.05],[S(a)*.07,.7,C(a)*.07],[S(a)*.1,.95+i*.16,C(a)*.1]],.018,'#8a7147')}
},k=>{for(let j=0;j<3;j++){const A=j*2.1+.4,X=S(A)*.1,Z=C(A)*.1,Y=.95+j*.16;for(let i=0;i<6;i++){
  const a=i/6*TAU+j,L=.5+hash(i,j)*.12,u=.95-hash(j,i)*.35,P=t=>[X+S(a)*L*t*C(u*(1-t*.6)),Y+L*t*S(u)-t*t*L*.55,Z+C(a)*L*t*C(u*(1-t*.6))];
  k.pipe([P(0),P(.35),P(.7),P(1)],.005,'#7fa04c');
  for(let q=1;q<9;q++)for(const s of[-1,1]){const[x,y,z]=P(q/9+.03);leaf(k,x,y,z,.23*S(PI*(q/9*.75+.18)),.014,a+s*.85,.1,.6,(q+i)%3?'#4f9350':'#79b25a',2)}
}}});
plantIt('fern','Fern on a stand',.7,1.35,k=>{
  for(let i=0;i<4;i++){const a=i*PI/2+PI/4;k.st([S(a)*.13,.62,C(a)*.13],[S(a)*.19,0,C(a)*.19],.014,OAK,8)}
  k.to(.14,.012,0,.42,0,OAK,0,PI/2,0,TAU,24);
  k.at(0,.44,0,0,()=>pot(k,0,0,0,.165,.24,'#4f8c8e'))
},k=>{for(let i=0;i<26;i++){
  // a frond: two rows of leaflets that overlap along a stem, short at both ends, and the whole of it arches over
  const a=i*2.4,v=i/26,L=.36+hash(i,2)*.12,u=1.45-v*1.05,n=12,p=[],q=[],I=[],P=t=>{
    const r=L*t*C(u*(1-t*.75));
    return[S(a)*r,.66+L*t*S(u)-t*t*L*(.55+.5*v),C(a)*r]
  };
  for(let j=1;j<n;j++){
    const t=j/n,A=P(t-.045),B=P(t+.045),E=P(Math.min(1.02,t+.1)),w=L*.27*Math.pow(S(PI*(t*.8+.16)),.8);
    for(const s of[-1,1]){
      const m=p.length/3;
      p.push(...A,...B,E[0]+C(a)*s*w,E[1]-w*.28,E[2]-S(a)*s*w);
      q.push(.5,t,.5,t,.5+s*.5,t);
      I.push(...s>0?[m,m+2,m+1]:[m,m+1,m+2])
    }
  }
  blades(k,p,q,I,['#2f7439','#438c42','#5fa04c'][(i+(i>>2))%3])
}});
plantIt('cactus','Cactus trio',.7,.95,k=>{
  const rib=(x,y,z,r,h,c,n=9)=>{
    const g=new T.CapsuleGeometry(r,h,5,n*4),p=g.attributes.position;
    for(let i=0;i<p.count;i++){const a=Math.atan2(p.getX(i),p.getZ(i)),f=.9+.1*Math.abs(C(a*n/2));p.setX(i,p.getX(i)*f);p.setZ(i,p.getZ(i)*f)}
    g.computeVertexNormals();
    k.add(g,c,0,k.m(x,y,z),24)
  };
  pot(k,-.13,0,-.1,.15,.24,OCHRE);
  rib(-.13,.5,-.1,.075,.42,'#4f8a5a');
  k.pipe([[-.07,.48,-.1],[.04,.5,-.1],[.06,.6,-.1]],.035,'#4f8a5a');
  k.sp(.035,.06,.62,-.1,'#4f8a5a',0,1,1.2,1,12);
  pot(k,.17,0,.02,.12,.17,NAVY);
  k.sp(.1,.17,.23,.02,'#6a9c63',0,1,.92,1,20);
  pot(k,-.05,0,.19,.1,.13,BLUSH);
  rib(-.05,.21,.19,.05,.1,'#7fae7a',8);
  k.fine(()=>{
    for(let i=0;i<36;i++){const a=i*2.4,t=1-i/36*1.2,q=Math.sqrt(1-t*t*.98);k.sp(.005,.17+S(a)*q*.1,.23+t*.092,.02+C(a)*q*.1,CREAM,0,1,1,1,4)}
    for(const[x,y,z,c]of[[-.13,.786,-.1,'#e8638a'],[.17,.33,.02,'#ffb14a'],[-.05,.31,.19,'#e8638a']]){
      for(let i=0;i<7;i++)leaf(k,x,y-.01,z,.045,.016,i*.9,.7,.1,c,2);
      k.sp(.01,x,y+.008,z,'#ffe08a',.2,1,1,1,6)
    }
  })
});

/* ---------- a fruit tree you can farm: pick apples, oranges or lemons, and it bears again without planting ---------- */
ITEMS.ftree={n:'Fruit tree tub',w:1.1,d:1.1,h:2.3,tree:1,grow:[[0,0]],gy:.44,mk(k){
  // a slatted wooden tub
  k.bx(.92,.4,.92,0,.25,0,OAK,0,0,0,0,WOOD);
  for(let j=0;j<4;j++)k.at(0,0,0,j*PI/2,()=>{for(let i=0;i<4;i++)board(k,.98,.088,.03,0,.1+i*.1,.475,OAK,WOOD,.012);for(const s of[-1,1])k.bx(.06,.42,.02,s*.4,.25,.5,WALNUT,0,0,0,0,WOOD)});
  for(const x of[-.42,.42])for(const z of[-.42,.42])k.cy(.04,.04,.05,x,.025,z,INK,0,10);
  k.add(new T.PlaneGeometry(.9,.9).rotateX(-PI/2),SOIL,0,k.m(0,.452,0),20);
  k.fine(()=>{for(let i=0;i<16;i++)k.sp(.025+hash(i,1)*.03,-.4+hash(i,2)*.8,.455,-.4+hash(i,3)*.8,i%3?'#5a3b2a':'#6f5240',0,1.3,.5,1,6)});
  k.bx(.7,.012,.01,0,.445,.495,GLOW,.9)
}};
// the same tree as part of a big farm dome
ITEMS.dometree={...ITEMS.ftree,n:'Dome fruit tree',fixed:1};
function tree(f){return(k,s,r)=>{
  const H=[.34,.72,1.02,1.02][s],R=[.12,.26,.44,.44][s],n=[16,70,190,190][s],w=[.012,.022,.036,.036][s];
  k.pipe([[0,0,0],[.03*s/3,H*.4,.01],[0,H*.72,0],[.01,H,0]],w,'#7a5a3e');
  if(s)for(let i=0;i<4;i++){const a=i*1.7+.4;k.pipe([[0,H*(.5+i*.07),0],[S(a)*R*.45,H*(.72+i*.06),C(a)*R*.45],[S(a)*R*.75,H*(.88+i*.08),C(a)*R*.75]],w*.45,'#7a5a3e')}
  // a dark heart, so you can't see through the crown, then the leaves
  if(s)k.add(new T.IcosahedronGeometry(R*.6,1),f.dark,0,k.m(0,H+R*.35,0,0,0,0,1,.85,1),0);
  for(let i=0;i<n;i++){
    const t=1-(i+.5)/n*1.72,q=Math.sqrt(Math.max(0,1-t*t)),a=i*2.4,l=[.1,.17,.23,.23][s];
    leaf(k,S(a)*q*R*.66,H+R*.35+t*R*.66,C(a)*q*R*.66,l*(.8+hash(i,2)*.5),l*.3,a+(hash(i,7)-.5)*2,t*.75+.25+(hash(i,5)-.5)*.5,.7,i%4==0?f.light:i%4==1?f.dark:f.leaf,2)
  }
  if(s==2)for(let i=0;i<14;i++){
    const t=.8-i/14*1.4,q=Math.sqrt(1-t*t),a=i*2.4+1;
    for(let j=0;j<4;j++)k.sp(.016,S(a)*q*R*1.02+C(j*1.6)*.016,H+R*.35+t*R*.9,C(a)*q*R*1.02+S(j*1.6)*.016,'#fff4ee',.06,1,.7,1,5);
    k.sp(.009,S(a)*q*R*1.05,H+R*.35+t*R*.9+.008,C(a)*q*R*1.05,'#ffd76a',0,1,1,1,5)
  }
  if(s==3)for(let i=0;i<15;i++){
    const t=.72-i/15*1.35,q=Math.sqrt(1-t*t),a=i*2.4+1,x=S(a)*q*R*.98,y=H+R*.3+t*R*.86,z=C(a)*q*R*.98;
    k.sp(f.r,x,y,z,i%4?f.c:f.c2,f.glow||.02,f.sx||1,f.sy||.95,f.sx||1,12);
    k.fine(()=>k.st([x,y+f.r*.8,z],[x*.96,y+f.r*1.7,z*.96],.004,'#6b5a35',4))
  }
}}
const LEAF={leaf:'#3f8544',light:'#6fae55',dark:'#2f6e3c'};
CROPS.orange={n:'Oranges',c:'#f0862e',time:480,back:320,food:4,tree:1,mk:tree({...LEAF,c:'#f28a2b',c2:'#f6a13a',r:.052})};
CROPS.apple={n:'Apples',c:'#cf3f33',time:480,back:320,food:4,tree:1,mk:tree({leaf:'#558f45',light:'#8cbb5c',dark:'#3d7440',c:'#cf3f33',c2:'#d9763c',r:.05,sy:.9})};
CROPS.lemon={n:'Lemons',c:'#f4d13d',time:480,back:320,food:4,tree:1,mk:tree({leaf:'#4a8f4a',light:'#86bb5a',dark:'#357a45',c:'#f4d13d',c2:'#e6d75a',r:.044,sx:.9,sy:1.2})};
CROPS.gold={n:'Golden apples',one:'golden apple',c:'#f2b92e',time:900,back:700,food:2,tree:1,mk:tree({leaf:'#8a9a3f',light:'#d8c25a',dark:'#5c6f33',c:'#f7bf2e',c2:'#ffdf7a',r:.052,sy:.92,glow:.35})};

/* ---------- things for the wall. The wall is at z=0, the room at +z ---------- */
function frame(k,w,h,c,mat=CREAM,m=.07){
  trim(k,0,0,0,w-.05,h-.05,.03,.035,c,WOOD);
  k.bx(w-.04,h-.04,.008,0,0,.008,mat,0,0,0,0,SATIN);
  return[w-.05-m*2,h-.05-m*2]
}
const flat=(k,P,z,c,g=0)=>{const s=new T.Shape;P.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));s.closePath();k.add(new T.ShapeGeometry(s),c,g,k.m(0,0,z),SATIN)};
const disc=(k,r,x,y,z,c,sx=1,sy=1,n=28)=>k.add(new T.CircleGeometry(r,n),c,0,k.m(x,y,z,0,0,0,sx,sy,1),SATIN);
const hill=(w,y0,f,n=24)=>[[-w/2,y0],...Array.from({length:n+1},(_,i)=>[-w/2+w*i/n,f(i/n)]),[w/2,y0]];
/* Pictures here are carved, never drawn: everything in the frame has a front and a side, so light falls on it like on the rest of the room.
   relief: a smooth body from nose to tail. L: [x, y, half its height, half its depth], lo: only its belly */
function relief(k,L,c,z,lo=0){
  const p=[],I=[],m=7,a0=lo?PI*1.02:0,a1=lo?PI*1.62:PI*2;
  for(const[x,y,h,d]of L)for(let j=0;j<=m;j++){
    const a=(lo?a0+(a1-a0)*j/m:-PI/2+PI*j/m),g=lo?1.05:1;
    lo?p.push(x,y+S(a)*h*g,z+Math.abs(C(a*.5+.0))*d*.0+Math.sqrt(Math.max(0,1-S(a)*S(a)))*d*g):p.push(x,y+S(a)*h,z+C(a)*d)
  }
  for(let i=0;i<L.length-1;i++)for(let j=0;j<m;j++){const a=i*(m+1)+j,b=a+m+1;lo?I.push(a,a+1,b,a+1,b+1,b):I.push(a,b,a+1,a+1,b,b+1)}
  k.add(geom(p,I),c,0,null,GLOSSY)
}
const GLOSSY=21;
/* a wave cut out of wood: its crest is rounded, with a pale line of foam along it */
function wave(k,w,b,f,z,c,foam,n=18){
  const p=[],I=[],Q=[];
  for(let i=0;i<=n;i++){
    const t=i/n,x=-w/2+w*t,y=f(t);
    p.push(x,b,z+.004,x,y-.03,z+.006,x,y-.008,z+.004,x,y,z-.004);
    Q.push([x,y-.004,z+.002]);
    if(i)for(let j=0;j<3;j++){const a=i*4-4+j;I.push(a,a+4,a+1,a+1,a+4,a+5)}
  }
  k.add(geom(p,I),c,0,null,SATIN);
  if(foam)k.fine(()=>k.add(new T.TubeGeometry(new T.CatmullRomCurve3(Q.map(q=>new T.Vector3(...q))),n,.0032,4),foam,0,null,SATIN))
}
// a flat dome: the sun, or the moon
const moon=(k,r,x,y,c,z=.018)=>k.add(new T.LatheGeometry([[r,0],[r*.985,.006],[r*.85,.013],[r*.5,.018],[0,.02]].map(q=>new T.Vector2(...q)),30).rotateX(PI/2),c,.12,k.m(x,y,z),SATIN);
ITEMS.art={n:'Sea carving',w:1.3,d:.08,h:.9,wall:1,mk(k){
  const[w,h]=frame(k,1.24,.86,OAK),b=-h/2;
  k.bx(w,h,.003,0,0,.014,'#f3cda4',0,0,0,0,SATIN);
  // a low sun, half under the sea, and two long clouds
  moon(k,.115,.2,.1,'#ffe7b0');
  k.fine(()=>{for(const[x,y,l]of[[-.18,.25,.3],[-.3,.215,.2],[.36,.27,.22]])k.sp(.5*l,x,y,.02,'#fff3e0',0,1,.1,.05,12)});
  [['#6bb3b6',.03,.012,3.2],['#3f93a3',-.035,.022,4.2],['#276f88',-.115,.028,3.4],['#174d66',-.21,.03,4.6]].forEach(([c,y,a,q],i)=>
    wave(k,w,b,t=>y+a*S(t*q*PI+i*1.9),.019+i*.0085,c,i?'#dff3ee':0));
  // a sail boat between the first wave and the second
  k.at(-.2,-.008,.03,0,()=>{
    relief(k,[[-.1,.0,.004,.004],[-.085,-.006,.02,.012],[0,-.012,.03,.018],[.08,-.004,.022,.012],[.115,.008,.003,.003]],CLAY,0);
    k.st([0,.0,.004],[0,.235,.004],.0035,WALNUT,6);
    const sail=(P,c)=>{
      const[a,q,e]=P,g=geom([...a,...q,...e,(a[0]+q[0])/2,(a[1]+q[1])/2,a[2]+.003,(e[0]*2+a[0]+q[0])/4,(e[1]*2+a[1]+q[1])/4,a[2]+.016],[0,3,4,3,1,4,0,4,2,2,4,1]);
      k.add(g,c,0,null,SATIN)
    };
    sail([[.006,.225,.004],[.006,.03,.004],[.115,.03,.004]],WHITE);
    sail([[-.008,.03,.004],[-.008,.195,.004],[-.085,.03,.004]],OAT)
  });
  k.fine(()=>{for(let i=0;i<3;i++)k.at(.08+i*.11,-.2-i*.03,.056,PI/2,()=>fishShape(k,OCHRE,.035))})
}};
ITEMS.artw={n:'Carved whale',w:.8,d:.1,h:1.1,wall:1,mk(k){
  const[w,h]=frame(k,.76,1.04,INK,WHITE,.05),b=-h/2;
  k.bx(w,h,.003,0,0,.014,'#1f4a60',0,0,0,0,SATIN);
  // rings of lighter water round the moon
  [[.212,'#28586f'],[.17,'#34697f']].forEach(([r,c],i)=>k.cy(r,r,.004,.08,.2,.0165+i*.002,c,0,34,PI/2));
  moon(k,.125,.08,.2,'#f7e2b2',.02);
  k.at(0,-.02,.03,0,()=>{
    k.o=k.o.clone().multiply(k.m(0,0,0,0,0,.22));
    const L=[[-.275,-.005,.012,.006],[-.262,0,.042,.022],[-.225,.005,.068,.034],[-.15,.008,.084,.042],[-.06,.006,.08,.04],[.03,.004,.06,.03],[.11,.008,.038,.02],[.18,.018,.02,.012],[.225,.028,.012,.008]];
    relief(k,L,'#8fbecb',0);
    relief(k,L.slice(0,6),'#eef4ef',0,1);
    // its tail, and a long fin
    for(const s of[-1,1])relief(k,[[.215,.03,.012,.006],[.25,.03+s*.03,.022,.007],[.285,.03+s*.07,.014,.005],[.3,.03+s*.095,.002,.002]],'#7fb0be',0);
    k.at(-.12,-.05,.03,0,()=>{k.o=k.o.clone().multiply(k.m(0,0,0,0,0,-.95));relief(k,[[0,0,.016,.008],[.06,0,.024,.009],[.12,-.004,.016,.006],[.155,-.01,.002,.002]],'#7fb0be',0)});
    k.sp(.0075,-.215,-.012,.033,INK,0,1,1,.6,10);
    k.fine(()=>{for(let i=0;i<4;i++)k.pipe([[-.255+i*.012,-.028-i*.011,.026],[-.19,-.042-i*.011,.034-i*.004],[-.11,-.044-i*.01,.036-i*.005]],.0016,'#b9cdcc')})
  });
  // kelp at the bottom, each blade with a bend
  for(let i=0;i<9;i++){
    const x=-w/2+.03+i*(w-.06)/8,l=.12+hash(i,1)*.16,q=(hash(i,4)-.5)*.05,p=[],I=[];
    for(let j=0;j<=5;j++){const t=j/5,e=.016*(1-t*t)+.001,X=x+q*S(t*3),Y=b+l*t;p.push(X-e,Y,.018,X,Y,.03-.008*t,X+e,Y,.018);if(j)for(let m=0;m<2;m++){const a=j*3-3+m;I.push(a,a+1,a+4,a,a+4,a+3)}}
    k.add(geom(p,I),i%2?'#2f7a66':'#3f957a',0,null,SATIN)
  }
  k.fine(()=>{for(let i=0;i<7;i++)k.sp(.004+hash(i,2)*.005,-.27+hash(i,4)*.06,.1+i*.045+hash(i,7)*.03,.02,'#bfe3ea',0,1,1,.7,6)})
}};
ITEMS.artp={n:'Shadow boxes',w:1.3,d:.08,h:.95,wall:1,mk(k){
  // six small finds, each in a box of its own
  const L=[[-.38,.2,.42,.5,OAK,'#dcebe6'],[.1,.27,.38,.32,INK,'#f3dcb8'],[.46,.24,.24,.34,BRASS,'#f1ebdd'],[-.42,-.28,.32,.26,INK,'#cfe3e6'],[.0,-.16,.4,.4,OAK,'#1f4a60'],[.43,-.2,.32,.4,INK,'#eef0e2']];
  L.forEach(([x,y,w,h,c,g],i)=>k.at(x,y,0,0,()=>{
    const[a,b]=frame(k,w,h,c,WHITE,.03);
    k.bx(a,b,.003,0,0,.014,g,0,0,0,0,SATIN);
    k.fine(()=>{
      // a branch of red coral
      if(i==0){
        const Z=.03,B=(x0,y0,x1,y1,r)=>{
          k.add(new T.CylinderGeometry(r*.72,r,Math.hypot(x1-x0,y1-y0),8,1,true),'#e0543f',0,k.m((x0+x1)/2,(y0+y1)/2,Z,0,0,-Math.atan2(x1-x0,y1-y0)),GLOSSY);
          k.sp(r*.78,x1,y1,Z,'#e0543f',0,1,1,1,8)
        };
        for(const q of[[0,-.17,.005,-.06,.017],[.005,-.06,-.07,.03,.013],[.005,-.06,.06,.02,.013],[-.07,.03,-.1,.12,.01],[-.07,.03,-.03,.13,.01],[.06,.02,.035,.11,.01],[.06,.02,.11,.09,.01],[.035,.11,.05,.17,.008],[-.03,.13,-.045,.18,.008],[.0,-.1,.06,-.06,.009]])B(...q);
        k.sp(.05,0,-.18,.025,OAT,0,1.3,.4,.5,14)
      }
      // a scallop: ribs that fan out
      if(i==1){
        const p=[],I=[],n=22;
        for(let j=0;j<=n;j++){
          const t=-1.15+2.3*j/n,R=.105*(.9+.1*C(t*1.3));
          for(let q=0;q<5;q++){const u=q/4,r=.012+(R-.012)*u,z=.018+.03*S(PI*(u*.8+.12))+(j%2?.004:-.002)*u;p.push(S(t)*r,-.07+C(t)*r*1.15,z)}
          if(j)for(let q=0;q<4;q++){const e=j*5-5+q;I.push(e,e+5,e+1,e+1,e+5,e+6)}
        }
        k.add(geom(p,I),'#e88a63',0,null,GLOSSY);
        for(const s of[-1,1])k.sp(.02,s*.018,-.068,.022,'#f0a57e',0,1,.7,.5,10)
      }
      // a compass
      if(i==2){
        k.cy(.07,.07,.014,0,0,.022,BRASS,0,28,PI/2,0,0,2);
        k.cy(.058,.058,.004,0,0,.0305,'#fbf6e6',0,26,PI/2);
        for(const s of[-1,1])k.add(new T.ConeGeometry(.009,.046,4),s>0?'#c9402f':INK,0,k.m(0,0,.034,0,0,.6).multiply(k.m(0,s*.023,0,s>0?0:PI,0,0,1,1,.3)),SATIN);
        k.sp(.006,0,0,.036,BRASS,0,1,1,1,8);
        k.to(.014,.003,0,.082,.022,BRASS,0,0,0,TAU,14)
      }
      // a starfish
      if(i==3){
        const p=[0,0,.045],I=[],n=40;
        for(const[f,z]of[[.55,.036],[1,.018]])for(let j=0;j<n;j++){const a=j/n*TAU,r=f*(.034+.058*Math.pow(Math.abs(C(a*2.5)),2.2));p.push(S(a)*r,C(a)*r,z-(f<1?Math.pow(Math.abs(S(a*2.5)),2)*.01:0))}
        for(let j=0;j<n;j++){const q=(j+1)%n;I.push(0,1+q,1+j,1+j,1+q,1+n+q,1+j,1+n+q,1+n+j)}
        k.add(geom(p,I),'#f0913f',0,null,SATIN);
        k.fine(()=>{for(let j=0;j<5;j++)for(const r of[.022,.042,.062])k.sp(.0042-r*.02,S(j*TAU/5)*r,C(j*TAU/5)*r,.041-r*.16,'#ffe0a8',0,1,1,.8,6)})
      }
      // three little wooden fish
      if(i==4)for(let j=0;j<3;j++)k.at(-.055+j*.055,-.075+j*.072,.034,PI/2,()=>fishShape(k,[OCHRE,CLAY,CREAM][j],.066));
      // a pressed fern
      if(i==5){
        k.pipe([[0,-.14,.02],[.006,0,.024],[-.004,.13,.02]],.0028,PINE);
        for(let j=0;j<8;j++)for(const s of[-1,1]){
          const y0=-.1+j*.027,l=.085*Math.pow(S(PI*(j/8*.8+.2)),.8),e=.011;
          k.add(geom([0,y0,.021,s*l*.5,y0+l*.2+e,.021,s*l,y0+l*.42,.019,s*l*.5,y0+l*.2-e,.021,s*l*.5,y0+l*.2,.029],s>0?[0,3,4,3,2,4,2,1,4,1,0,4]:[0,4,3,3,4,2,2,4,1,1,4,0]),j%2?'#4f8a5a':PINE,0,null,SATIN)
        }
      }
    })
  }))
}};
ITEMS.artc={n:'Sea chart',w:1.6,d:.06,h:1,wall:1,mk(k){
  const[w,h]=frame(k,1.54,.96,WALNUT,'#e9dcbc',.02);
  k.bx(w-.06,h-.06,.003,0,0,.014,'#cfe0d6',0,0,0,0,SATIN);
  const blob=(x,y,R,q,z,c)=>flat(k,Array.from({length:30},(_,i)=>{const a=i/30*TAU,r=R*(1+.2*S(a*2+q)+.12*S(a*3+q*2)+.06*S(a*5));return[x+C(a)*r*1.3,y+S(a)*r]}),z,c);
  [[-.4,.12,.2,1],[.36,-.13,.24,3],[.1,.25,.1,5]].forEach(([x,y,R,q])=>{blob(x,y,R,q,.017,'#b3d0c8');blob(x,y,R*.72,q,.0185,'#94bcb8');blob(x,y,R*.42,q,.02,OAT)});
  k.fine(()=>{
    for(let i=-3;i<4;i++)k.bx(.0025,h-.07,.001,i*.2,0,.0205,'#8aa79c');
    for(let i=-1;i<2;i++)k.bx(w-.07,.0025,.001,0,i*.2,.0205,'#8aa79c');
    for(let i=0;i<13;i++)k.bx(.03,.006,.002,-.4+i*.06,.1-.2*S(i/12*PI*.8)*.8-i*.005,.0215,CLAY,0,0,0,-.4+i*.06);
    for(const[x,y]of[[-.4,.12],[.36,-.13]]){k.bx(.05,.009,.002,x,y,.0225,CLAY,0,0,0,PI/4);k.bx(.05,.009,.002,x,y,.0225,CLAY,0,0,0,-PI/4)}
    k.at(-.58,-.28,.0215,0,()=>{for(let i=0;i<8;i++){const a=i*PI/4,L=i%2?.05:.09;flat(k,[[C(a+.4)*.014,S(a+.4)*.014],[C(a)*L,S(a)*L],[C(a-.4)*.014,S(a-.4)*.014]],i*.0001,i%2?OCHRE:NAVY)}});
    for(const[x,y]of[[-.7,.42],[.7,.42],[-.7,-.42],[.7,-.42]])k.cy(.014,.014,.014,x,y,.03,BRASS,0,12,PI/2)
  })
}};
ITEMS.artm={n:'Woven hanging',w:.75,d:.07,h:1.1,wall:1,mk(k){
  k.st([-.36,.48,.03],[.36,.48,.03],.013,OAK,8);
  k.pipe([[-.33,.48,.03],[0,.62,.015],[.33,.48,.03]],.004,OAT);
  const st=(y,h,c)=>k.bx(.6,h,.016,0,y,.03,c,0,0,0,0,CLOTH);
  st(.42,.1,CREAM);st(.32,.1,CLAY);st(.245,.05,CREAM);st(.12,.2,OAT);st(-.005,.05,OCHRE);st(-.09,.12,PINE);
  k.fine(()=>{
    for(let i=0;i<5;i++)flat(k,[[-.24+i*.12,.03],[-.18+i*.12,.12],[-.24+i*.12,.21],[-.3+i*.12,.12]],.0395,i%2?CLAY:SAGE);
    for(let i=0;i<10;i++)flat(k,[[-.3+i*.06,-.14],[-.27+i*.06,-.05],[-.24+i*.06,-.14]],.0395,CREAM)
  });
  for(let i=0;i<25;i++){const x=-.29+i*.0242,l=.2+.17*(1-Math.abs(x)/.3);k.st([x,-.14,.03],[x+(hash(i,3)-.5)*.012,-.15-l,.028],.009,i%5==2?BLUSH:CREAM,4)}
}};
ITEMS.clock={n:'Porthole clock',w:.6,d:.08,h:.6,wall:1,mk(k){
  k.cy(.24,.24,.03,0,0,.02,WHITE,0,40,PI/2);
  k.to(.255,.032,0,0,.035,BRASS,0,0,0,TAU,40);
  k.fine(()=>{
    for(let i=0;i<12;i++){const a=i/12*TAU;k.bx(i%3?.007:.013,i%3?.025:.045,.004,S(a)*.195,C(a)*.195,.038,i?INK:CLAY,0,0,0,-a);if(i%2)k.sp(.013,S(a)*.256,C(a)*.256,.066,'#a8823c',0,1,1,.6,8)}
    disc(k,.07,0,-.09,.0365,'#cfe3de')
  })
},dyn:[[.115,.014,12],[.175,.009,24*12]].map(([L,w,q],i)=>({mk(k){
  k.bx(w,L,.004,0,L/2-.015,.046+i*.006,INK);
  if(i)k.cy(.013,.013,.008,0,0,.056,CLAY,0,14,PI/2)
},an(o){
  o.rotation.z=-(typeof city=='undefined'?.42:city.time)*TAU*(i?24:2)
}}))};

/* the grow bed is grown in js/rooms.js; this gives it a timber jacket, feet, a drip line and proper lights */
ITEMS.bedgrow.mk=k=>{
  const W=1.9,D=.95,s=rr(new T.Shape,0,0,W-.03,D-.03,.05);
  s.holes.push(rr(new T.Path,0,0,W-.15,D-.15,.04));
  k.add(new T.ExtrudeGeometry(s,{depth:.02,bevelEnabled:true,bevelSize:.012,bevelThickness:.012,bevelSegments:2,curveSegments:5}).rotateX(-PI/2),OAK,0,k.m(0,.585,0),WOOD);
  k.bx(W-.1,.44,D-.1,0,.33,0,INK);
  for(let i=0;i<4;i++)for(const q of[-1,1]){
    board(k,W-.06,.108,.03,0,.165+i*.118,q*(D/2-.035),i%2?OAK:'#b98a58',WOOD,.012);
    board(k,.03,.108,D-.08,q*(W/2-.035),.165+i*.118,0,i%2?'#b98a58':OAK,WOOD,.012)
  }
  for(const x of[-1,1])for(const z of[-1,1]){board(k,.06,.54,.06,x*(W/2-.03),.33,z*(D/2-.03),WALNUT,WOOD,.015);k.cy(.028,.02,.07,x*(W/2-.05),.035,z*(D/2-.05),BRASS,0,14)}
  const g=new T.PlaneGeometry(W-.15,D-.15,34,18).rotateX(-PI/2),p=g.attributes.position;
  for(let i=0;i<p.count;i++)p.setY(i,.022*S(p.getX(i)*21)*C(p.getZ(i)*17)+.03*hash(p.getX(i)*9,p.getZ(i)*7));
  g.computeVertexNormals();
  k.add(g,SOIL,0,k.m(0,.575,0),20);
  // arms and the light bar, with its rows of small lamps
  for(const q of[-1,1])tube(k,[[q*.86,.6,-.4],[q*.86,1.5,-.4],[q*.86,1.8,-.37],[q*.85,1.94,-.22],[q*.84,1.965,0]],.02,STEEL,{n:10,seg:24});
  soft(k,1.84,.06,.3,0,1.965,0,WHITE,{r:.028,puff:.012,n:3,kind:21});
  k.bx(1.7,.012,.2,0,1.932,0,STEEL,0,0,0,0,METAL);
  for(const z of[-.055,.055])k.bx(1.62,.008,.045,0,1.925,z,z<0?'#ffd6ec':'#fff0d8',.95);
  tube(k,[[-.86,.62,-.36],[.86,.62,-.36]],.013,INK);
  k.fine(()=>{
    for(let i=0;i<6;i++){tube(k,[[-.72+i*.29,.625,-.36],[-.72+i*.29,.7,-.3],[-.72+i*.29,.64,-.22]],.007,INK);k.cy(.011,.006,.03,-.72+i*.29,.63,-.22,TERRA,0,8)}
    for(let i=0;i<13;i++)k.bx(.012,.03,.26,-.78+i*.13,2,0,'#d5dcda');
    // the panel in front: how wet, how warm
    board(k,.34,.2,.03,.62,.36,.465,INK,SATIN,.03);
    k.bx(.16,.11,.004,.57,.37,.482,'#103a30',.1);
    for(let i=0;i<5;i++)k.bx(.018,.02+hash(i,3)*.06,.003,.51+i*.029,.33+hash(i,3)*.03,.485,'#a5e06a',.9);
    for(const y of[.41,.33])k.cy(.017,.019,.018,.72,y,.488,BRASS,0,14,PI/2);
    k.bx(.2,.1,.004,-.6,.36,.459,CREAM);
    for(let i=0;i<3;i++)leaf(k,-.6,.325,.463,.07,.03,(i-1)*1.1,.2,.05,PINE,3)
  })
};

/* the picture for "Fill this room" (js/game/furnish.js). It is never placed itself */
ITEMS.auto={n:'Fill this room',w:2.4,d:2,h:1.5,mk(k){
  k.cy(1.35,1.35,.05,0,0,.1,OAT,0,48);
  k.at(-.1,.03,-.35,0,()=>ITEMS.sofa2.mk(k));
  k.at(.98,.03,-.2,0,()=>ITEMS.lampf.mk(k));
  k.at(-.1,.03,.6,0,()=>ITEMS.coffee.mk(k));
  k.at(-1.05,.03,0,0,()=>{ITEMS.snake.mk(k);ROOMS.both(k,()=>ITEMS.snake.pl(k))})
}};

/* what shows where in the build list (js/game/buildlist.js), and what each costs in iron, sand and copper */
const TABS={
  home:['Living room','auto','sofa','sofa2','sofal','armch','coffee','table','tv','tank','shelf','lampf'],
  sleep:['Bedroom','twin','bunk','bunks','nights','locker','desk','lampf'],
  cook:['Kitchen','kitchen','kcount','kdoors','ksink','kstove','kcorn','kfrid','kwall','kshel','kisl'],
  plants:['Plants','plantp','monst','snake','palm','fern','cactus','ftree'],
  decor:['Rugs, art and signs','sign','rug','rug2','art','artw','artp','artc','artm','clock']
};
const COST={auto:[0,0,0],sign:[0,0,1],twin:[1,1,0],bunks:[3,1,0],nights:[1,0,0],sofa2:[1,1,0],sofal:[3,1,0],armch:[1,1,0],coffee:[1,0,0],tv:[1,2,2],kcount:[1,1,0],kdoors:[1,1,0],ksink:[1,1,1],kstove:[2,0,1],kcorn:[1,1,0],kfrid:[2,0,1],kwall:[1,0,0],kshel:[1,0,0],kisl:[2,1,0],
  monst:[0,2,0],snake:[0,2,0],palm:[0,2,0],fern:[1,1,0],cactus:[0,2,0],ftree:[1,4,0],rug2:[0,2,0],artw:[0,1,0],artp:[1,1,0],artc:[1,1,0],artm:[0,2,0],clock:[1,1,1]};
return{TV,TABS,COST,soft,cloth,board,tube,facet,slabOf,kernel,tub,canopy,trim,cooker,basin,pan,kettle,
  bits:{pillow,post,mug,pot,books,candle,handle,edgePipe,bedding,topThings,sleeve,holedTop,drape}} // for js/curved.js
})();
