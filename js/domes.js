/* The domes a base begins with (Tyler, Dec 27 2026: early bases looked blocky next to the towers). One global: DOMEKIT.
   - domeC is the ordinary one. domeS and domeM came before it and are only in older bases.
   - domeS, domeM and domeC have solid walls with big round windows under a glass eye. domeL and domeF, the farm, are glass from the sill up.
   - They cover whole squares and join the same corridors as every room: a short porch reaches from the round wall to the square's edge.
     On the two by two domes both sides of a corner square lead to the same bit of wall, so only one of them can have a doorway.
   - The wall goes straight up for two metres, so furniture can stand against it. How that works is in js/game/domes.js.
   Every wall is one smooth sheet: a place on it is `x` along the wall and `y` up, and `at` says where that is in the room. */
const DOMEKIT=(()=>{
const T=THREE,PI=Math.PI,TAU=PI*2,S=Math.sin,C=Math.cos;
const{C:{GRY,COR,TEA}}=MODELS,{PIECES,bits:{hatch}}=ROOMS,{AQUA,PEARL,PANEL,WARM}=SHELL;
const HUL='#dfe6e5',SILVER='#b4c0c3',PET='#8399a0',GLOW='#fff0d4';

/* ---- surfaces: f(x,y) gives a point, P is a grid of [x,y] places, rows of the same length ---- */
function sheet(k,f,rows,c,kind,flip,glow=0,glass){
  const p=[],n=[],u=[],ix=[],W=rows[0].length,e=.004,a=new T.Vector3,b=new T.Vector3;
  for(const R of rows)for(const[x,y]of R){
    const q=f(x,y),q1=f(x+e,y),q0=f(x-e,y),r1=f(x,y+e),r0=f(x,y-e);
    a.set(q1[0]-q0[0],q1[1]-q0[1],q1[2]-q0[2]);
    b.set(r1[0]-r0[0],r1[1]-r0[1],r1[2]-r0[2]);
    a.cross(b).normalize().multiplyScalar(flip?-1:1);
    p.push(...q);
    n.push(a.x,a.y,a.z);
    u.push(x,y)
  }
  for(let j=0;j<rows.length-1;j++)for(let i=0;i<W-1;i++){
    const A=j*W+i,B=A+1,D=A+W,E=D+1;
    flip?ix.push(A,D,B,B,D,E):ix.push(A,B,D,B,E,D)
  }
  const g=new T.BufferGeometry;
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('normal',new T.Float32BufferAttribute(n,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(u,2));
  g.setIndex(ix);
  glass?k.gl(g):k.add(g,c,glow,null,kind)
}
const span=(a,b,n)=>Array.from({length:n+1},(_,i)=>a+(b-a)*i/n);
// a rounded opening: its middle x,y, size and corner; the point at angle t (0 is up)
function ringAt(o,t){
  const s=S(t),c=C(t),a=o.w/2-o.r,b=o.h/2-o.r;
  // walk out along the ray until the rounded box ends
  let lo=0,hi=9;
  for(let i=0;i<26;i++){const m=(lo+hi)/2,q=Math.max(0,Math.abs(s*m)-a),w=Math.max(0,Math.abs(c*m)-b);Math.hypot(q,w)>o.r||Math.abs(s*m)>o.w/2||Math.abs(c*m)>o.h/2?hi=m:lo=m}
  return[o.x+s*lo,o.y+c*lo]
}
function angles(o,B,n=64){
  const L=Array.from({length:n},(_,i)=>i/n*TAU);
  if(B)for(const x of[B[0],B[1]])for(const y of[B[2],B[3]])L.push((Math.atan2(x-o.x,y-o.y)+TAU)%TAU);
  L.sort((a,b)=>a-b);
  return[...L.filter((t,i)=>!i||t-L[i-1]>1e-3),TAU]
}
// the wall between an opening and the edges x0,x1,y0,y1
function holed(k,f,o,B,c,kind,flip){
  const A=angles(o,B),edge=t=>{const s=S(t),q=C(t),m=Math.min(s>1e-6?(B[1]-o.x)/s:s<-1e-6?(B[0]-o.x)/s:9e9,q>1e-6?(B[3]-o.y)/q:q<-1e-6?(B[2]-o.y)/q:9e9);return[o.x+s*m,o.y+q*m]};
  sheet(k,f,span(0,1,7).map(j=>A.map(t=>{const a=ringAt(o,t),b=edge(t);return[a[0]+(b[0]-a[0])*j,a[1]+(b[1]-a[1])*j]})),c,kind,flip)
}
const fillIn=(k,f,o,c,kind,flip,g,glass)=>sheet(k,f,[.001,.2,.4,.6,.8,1].map(j=>angles(o).map(t=>{const a=ringAt(o,t);return[o.x+(a[0]-o.x)*j,o.y+(a[1]-o.y)*j]})),c,kind,flip,g,glass);
class Loop extends T.Curve{
  constructor(P){super();this.P=P}
  getPoint(t,v=new T.Vector3){const n=this.P.length,u=(t%1+1)%1*n,i=Math.floor(u)%n,a=this.P[i],b=this.P[(i+1)%n],f=u-Math.floor(u);return v.set(a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,a[2]+(b[2]-a[2])*f)}
}
const loop=(k,P,r,c,g=0,n=8,kind)=>k.add(new T.TubeGeometry(new Loop(P),P.length,r,n,true),c,g,null,kind);

/* ---- the domes. R: how wide, up: how high the wall stands straight, cap: how high the roof is above that, eye: the round window
   on top. high: how much open water it needs above its floor ---- */
const DOMES={
  domeS:{n:'Small dome',w:1,R:2.4,up:1.9,cap:1.75,eye:.95},
  domeM:{n:'Dome',w:2,R:4.6,up:2,cap:3,eye:2.75},
  domeC:{n:'Dome',w:3,R:5.4,up:2,cap:3.3,eye:3.2}, // the ordinary dome since Dec 31 2026: doors in the middle of its sides
  domeL:{n:'Large dome',w:3,R:7.05,up:2.1,cap:4.9,glass:1},
  domeF:{n:'Farm dome',w:2,R:4.6,up:2,cap:3.2,glass:1,farm:1}
};
// sky: they are round like the towers, so js/game/skyline.js knows where the walls are. soft: a dome from this file
for(const[t,q]of Object.entries(DOMES)){
  const high=q.up+q.cap+1;
  PIECES[t]={n:q.n,w:q.w,d:q.w,high,sky:{R:q.R,a:0,solo:1,soft:1,pad:.15,tall:high}};
  if(q.farm)PIECES[t].dome={r:q.R,high};
  ROOMS.MORE[t]=(k,sp)=>dome(k,sp)
}
// the soft rim under the glass: out from the wall, and up
// and down again behind the one indoors, so no slit is left between the two
const SILL=[[-.05,-.4],[.16,-.38],[.32,-.2],[.36,0],[.3,.22],[.12,.4],[-.14,.44],[-.17,.425],[-.17,.37]];
const wideAt=({R,up,cap})=>(y,dep=0)=>y<=up?R-dep:(R-dep)*Math.sqrt(Math.max(0,1-((y-up)/(cap-dep*.8))**2));
/* a porch: from the round wall to the square's edge. o: which side (d), how far along it (x), a door or a hatch (e).
   The preview of a new piece draws one as well (js/game/joins.js) */
function porch(k,Q,o){
  const HALF=Q.w*2.5,wide=wideAt(Q);
  const slab=(P,H,z,d,c,kind)=>{const sh=new T.Shape(P.map(p=>new T.Vector2(...p)));if(H)sh.holes.push(new T.Path(H.map(p=>new T.Vector2(...p))));k.add(new T.ExtrudeGeometry(sh,{depth:d,bevelEnabled:false}),c,0,k.m(0,0,z),kind)};
  k.at(0,0,0,o.d*PI/2,()=>k.at(o.x,0,0,0,()=>{
    const IN={x:0,y:.98,w:1.72,h:2.76,r:.52},OUTR={x:0,y:1.23,w:2.96,h:3.1,r:1.35},Z=HALF-.012,A=angles(IN,null,72),B=angles(OUTR,null,72),
      wall0=(x,y,dep)=>Math.sqrt(Math.max(.01,wide(y,dep)**2-(o.x+x)**2));
    k.indoor=false;
    // both stop where the slab begins: two surfaces in one place flicker
    const tube=(O,L,dep,c,kind,flip)=>sheet(k,(t,j)=>{const[x,y]=ringAt(O,t),E=Z-.1,z=Math.min(E-.02,wall0(x,Math.max(y,-.3),dep));return[x,y,z+(E-z)*j]},[0,.5,1].map(j=>L.map(t=>[t,j])),c,kind,flip);
    tube(OUTR,B,.12,HUL,0,true);
    k.indoor=true;
    tube(IN,A,.24,'#eef2f0',15,false);
    // from behind the edge of the wall indoors to where that lining begins, or you look out to sea past the frame
    sheet(k,(t,j)=>{const g=.1*(1-j),[x,y]=ringAt({...IN,w:IN.w+g*2,h:IN.h+g*2,r:IN.r+g},t);return[x,y,Math.min(Z-.12,wall0(x,Math.max(y,-.3),.19+.05*j))]},
      [0,1].map(j=>A.map(t=>[t,j])),'#eef2f0',15,false);
    k.indoor=false;
    const ring=(O,n)=>angles(O,null,n).slice(0,-1).map(t=>ringAt(O,t));
    if(o.e=='hatch'){slab(ring(OUTR,72),null,Z-.1,.1,HUL,0);k.at(0,0,HALF-2.5,0,()=>hatch(k,2.2,2.36))}
    else slab(ring(OUTR,72),ring(IN,72).reverse(),Z-.1,.1,HUL,0);
    const P=(O,z,g)=>angles(O,null,72).slice(0,-1).map(t=>{const[x,y]=ringAt({...O,w:O.w+g*2,h:O.h+g*2,r:O.r+g},t);return[x,y,z]});
    loop(k,P(OUTR,Z-.1,.0),.07,SILVER,0,8,2);
    k.indoor=true;
    // a frame round the opening inside, on the curved wall
    const F=angles(IN,null,80).slice(0,-1).map(t=>{const[x,y]=ringAt({...IN,w:IN.w+.16,h:IN.h+.16,r:IN.r+.08},t);return[x,y,wall0(x,y,.25)]});
    loop(k,F,.075,PEARL,0,8,15);
    k.fine(()=>loop(k,angles(IN,null,64).slice(0,-1).map(t=>{const[x,y]=ringAt({...IN,w:IN.w+.36,h:IN.h+.36,r:IN.r+.18},t);return[x,y,wall0(x,Math.max(y,0),.23)]}),.02,COR,.3,5));
    const from=Math.min(wall0(.85,0,0),wall0(-.85,0,0))-.6; // the boards start under the floor of the room
    k.bx(1.72,.05,HALF-from,0,-.03,(HALF+from)/2-.02,'#ab7547',0,0,0,0,16);
    k.bx(1.2,.03,.05,0,2.33,Z-.5,WARM,.95)
  }));
}
/* a hatch in the middle of the roof (js/game/lid.js): a collar on top of the glass, a lid with a wheel, and a short ladder that hangs
   over your head, so it takes no floor */
const lidTop=({R,up,cap,eye})=>{const s=S(Math.acos(eye/R));return up+cap*s+cap*(1-s)*1.25+.12};
function lid(k,Q){
  const y=lidTop(Q),low=y-.34;
  k.indoor=false;
  k.cy(.8,.94,.4,0,y+.02,0,HUL,0,40);
  k.to(.9,.055,0,y-.1,0,SILVER,0,PI/2,0,TAU,48);
  k.to(.8,.04,0,y+.22,0,TEA,.9,PI/2,0,TAU,48);
  k.cy(.62,.74,.13,0,y+.285,0,PEARL,0,40);
  k.to(.25,.032,0,y+.45,0,COR,0,PI/2,0,TAU,32);
  k.cy(.05,.05,.12,0,y+.4,0,PET,0,14);
  for(let i=0;i<3;i++){const a=i*TAU/3;k.st([0,y+.45,0],[S(a)*.25,y+.45,C(a)*.25],.02,PET,8)}
  for(const s of[-1,1])k.pipe([[s*.55,y+.33,-.2],[s*.55,y+.52,-.12],[s*.55,y+.52,.12],[s*.55,y+.33,.2]],.025,SILVER);
  k.indoor=true;
  k.cy(.8,.7,.2,0,low+.1,0,PEARL,0,40);
  k.to(.7,.045,0,low,0,SILVER,0,PI/2,0,TAU,40);
  k.to(.6,.022,0,low-.012,0,WARM,.95,PI/2,0,TAU,40);
  k.to(.19,.026,0,low-.1,0,COR,0,PI/2,0,TAU,28);
  k.cy(.035,.035,.1,0,low-.05,0,PET,0,12);
  const end=2.02;
  for(const s of[-1,1])k.cap(.026,low-end,s*.24,(low+end)/2,-.42,SILVER);
  for(let h=end+.08;h<low-.1;h+=.27)k.st([-.24,h,-.42],[.24,h,-.42],.02,SILVER,8);
  k.indoor=false
}
function dome(k,sp){
  const Q=DOMES[sp.t],{R,up,cap,glass}=Q,N=8,{outline,rod,dry}=SKYKIT,doors=[],s={R,a:0},HALF=Q.w*2.5;
  const shut=[],small=[]; // walls somebody closed, or gave a small window
  for(const c of sp.cells)c.e.forEach((e,d)=>{
    if(e=='open'||e=='tube')return;
    const q=d*PI/2,x=c.x*5*C(q)-c.z*5*S(q),
      a=Q.w==3&&Math.abs(x)>4?q+Math.sign(x)*PI/4:q+Math.asin(x/R); // across a corner (`across` in js/game/domes.js)
    if(e=='door'||e=='hatch')doors.push({d,e,x,a,at:d%2?c.z*5:c.x*5});
    else if(e=='solid')shut.push(a);
    else if(e=='win')small.push(a)
  });
  // how wide the dome is at height y. dep: in from the outside
  const wide=wideAt(Q),
    at=(x,y,dep=0)=>{const a=x/R,q=wide(y,dep);return[S(a)*q,y,C(a)*q]},
    roof=(dep,x,f)=>{const a=x/R,q=(R-dep)*C(f);return[S(a)*q,up+(cap-dep*.8)*S(f),C(a)*q]},
    gap=(a,b)=>Math.abs(((a-b)%TAU+TAU+PI)%TAU-PI),WAY=Math.min(.62,1.5/R),free=(a,m=0)=>!doors.some(o=>gap(a,o.a)<WAY+m);
  const eyeF=glass?1.42:Math.acos(Q.eye/R),line=(y,dep,n=96)=>Array.from({length:n},(_,i)=>at(i/n*TAU*R,y,dep));
  k.indoor=true;
  // the sill stays well behind the wall. It lay just in front of it in some spots and behind it in others, which showed as a torn white
  // line all round the foot of the wall (Tyler, Jan 1 2027: "Remove the cracking seam")
  const sill=[[-.12,.4],[-.18,.38],[-.19,.35],[-.19,.204],[-.222,.2]];
  dry(k,s,outline(s,doors,96),doors,[],[],{ceil:false,sky:1,sill,...(Q.farm?{c:'#c9cfbf',kd:18}:VENUES.FLOOR[sp.t]?{c:VENUES.FLOOR[sp.t][0],kd:VENUES.FLOOR[sp.t][1]}:{})});
  // the wall, in stretches of equal size: a doorway, a window or a plain wall in each
  const H0=-.32,WTOP=up+cap*.33,n=Q.w==1?4:8,step=TAU/n;
  const slots=Array.from({length:n},(_,i)=>({a:i*step,o:null})),nearest=a=>slots.reduce((p,q)=>gap(p.a,a)<gap(q.a,a)?p:q);
  for(const a of shut)nearest(a).shut=1;
  if(Q.blind)for(const q of slots)q.shut=1; // no windows at all, only the one on top
  for(const a of small)nearest(a).small=1;
  for(const o of doors)nearest(o.a).o=o;
  const skins=[[0,HUL,0,false],[.215,PANEL,15,true]]; // just behind the dark skirting, and a hair in front of the back edge of its sill, which caught the light
  const pane=o=>{
    const A=angles(o,null,48).slice(0,-1),edge=(dep,g=0)=>A.map(t=>{const[x,y]=ringAt({...o,w:o.w+g*2,h:o.h+g*2,r:o.r+g},t);return at(x,y,dep)});
    sheet(k,(t,dep)=>{const[x,y]=ringAt(o,t);return at(x,y,dep)},[0,.12,.24].map(q=>[...A,TAU].map(t=>[t,q])),'#eef2f0',15,false);
    loop(k,edge(-.02,.06),.09,SILVER,0,7,2);
    loop(k,edge(.245,.05),.05,PEARL,0,6,15);
    k.fine(()=>{loop(k,edge(.1,-.03),.03,PET,0,5);loop(k,edge(.2,-.012),.012,AQUA,.95,4)});
    fillIn(k,(x,y)=>at(x,y,.12),o,0,0,false,0,1)
  };
  // a doorway as seen along the corridor, on the round wall. dep: the skin indoors stands closer to the middle, so the same spot of the
  // doorway is further round on it; without that the wall stuck out into the doorway (Tyler, Jan 1 2027). Both end a little
  // behind the lining of the porch, which would flicker with them
  const wayRing=(o,dep)=>t=>{const g=dep?.05:.12,[x,y]=ringAt({x:0,y:.98,w:1.72+g*2,h:2.76+g*2,r:.52+g},t);return[(o.d*PI/2+Math.asin((o.x+x)/wide(Math.max(y,0),dep)))*R,y]};
  const wrap=(x,m)=>{while(x-m>PI*R)x-=TAU*R;while(x-m<-PI*R)x+=TAU*R;return x};
  // how far a stretch goes to each side. The glass of a large dome only stops for the doorway itself, as long as nobody put up a wall.
  // On a two by two dome the doorway is not in the middle of its stretch, so there it goes on until the frame fits
  const side=Q.w>2&&glass&&!shut.length&&!small.length?TAU/24:step/2;
  for(const q of slots){
    q.lo=q.a-side;
    q.hi=q.a+side;
    if((glass||Q.w==2)&&q.o)for(const e of[-1,1]){
      const b=q.o.d*PI/2+Math.asin((q.o.x+e*(glass?1.34:1.1))/R),v=q.a+((b-q.a)%TAU+TAU+PI)%TAU-PI;
      q.lo=Math.min(q.lo,v);
      q.hi=Math.max(q.hi,v)
    }
  }
  // and the wall beside it begins where that one ends, or its edge stands in the doorway (Tyler, Jan 1 2027)
  if(!glass)slots.forEach((q,i)=>{
    if(q.o)return;
    const a=slots[(i+n-1)%n],b=slots[(i+1)%n];
    if(a.o)q.lo=q.a-step+a.hi-a.a;
    if(b.o)q.hi=q.a+step+b.lo-b.a
  });
  for(const q of slots){
    const m=q.a*R,x0=q.lo*R,x1=q.hi*R,o=q.o;
    if(o||!glass||q.shut||q.small){
      const w=Math.min(step*R-1,Q.w==1?2.2:2.75),win=o||q.shut?null:{x:m,y:1.68,w,h:Math.min(2.05,w*.86),r:Math.min(w,2.05)*.45},
        // beside a door in a small dome there is less room
        near=win&&doors.some(o=>gap(o.a,q.a)<step*1.05&&Q.w==2)&&q.a%(PI/2)<.01;
      if(win&&glass)win.w=3.4,win.h=1.36,win.y=1.6,win.r=.62;
      else if(win&&q.small)win.w=win.h=1.1,win.r=.55;
      else if(win&&Q.w==1)win.w=1.95,win.h=1.56,win.y=1.52,win.r=.72; // under the line of light
      else if(near)win.w=win.h=1.7,win.r=.85;
      for(const[dep,col,kind,flip]of skins){
        k.indoor=dep>0;
        const f=(x,y)=>at(x,y,dep),B=[x0,x1,dep?o?-.25:-.02:H0,glass?2.75:WTOP]; // beside a door it goes on under the floor, or its foot pokes up there
        if(o){
          const G=wayRing(o,dep),c0=(o.a)*R,cy=1.1,A=angles({x:0,y:.98,w:1.72,h:2.76,r:.52},null,80),
            edge=t=>{const s=S(t),c=C(t),M=Math.min(s>1e-6?(B[1]-wrap(c0,m))/s:s<-1e-6?(B[0]-wrap(c0,m))/s:9e9,c>1e-6?(B[3]-cy)/c:c<-1e-6?(B[2]-cy)/c:9e9);return[wrap(c0,m)+s*M,cy+c*M]},
            L=[...A,...[[B[0],B[2]],[B[1],B[2]],[B[0],B[3]],[B[1],B[3]]].map(([x,y])=>(Math.atan2(x-wrap(c0,m),y-cy)+TAU)%TAU)].sort((a,b)=>a-b);
          sheet(k,f,span(0,1,6).map(j=>L.map(t=>{const a=G(t),b=edge(t),ax=wrap(a[0],m);return[ax+(b[0]-ax)*j,a[1]+(b[1]-a[1])*j]})),col,kind,flip)
        }else if(win)holed(k,f,win,B,col,kind,flip);
        else sheet(k,f,span(B[2],B[3],8).map(y=>span(x0,x1,16).map(x=>[x,y])),col,kind,flip)
      }
      k.indoor=true;
      if(win)pane(win)
    }
  }
  // strips just behind the seams: the stretches bend a little differently, and thin cracks were left where they meet (Tyler, Jan 1 2027)
  const solid=q=>q.o||!glass||q.shut||q.small;
  for(const[dep,col,kind,flip]of skins){
    const back=dep?dep-.02:.02;
    k.indoor=dep>0;
    slots.forEach((q,i)=>{
      if(!solid(q)||!solid(slots[(i+1)%n]))return;
      const x=q.hi*R;
      sheet(k,(x,y)=>at(x,y,back),span(dep?-.02:H0,glass?2.75:WTOP,10).map(y=>span(x-.06,x+.06,2).map(x=>[x,y])),col,kind,flip)
    });
    if(!glass)sheet(k,(x,y)=>at(x,y,back),span(WTOP-.06,WTOP+.06,2).map(y=>span(0,TAU*R,80).map(x=>[x,y])),col,kind,flip)
  }
  k.indoor=false;
  const rim=(y,dep,r,c,g=0,kind)=>loop(k,line(y,dep,72),r,c,g,6,kind);
  if(!glass){
    // the roof: a shell that ends in a great round eye of glass
    const f0=Math.asin((WTOP-up)/cap);
    for(const[dep,col,kind,flip]of skins){
      k.indoor=dep>0;
      const g0=Math.asin((WTOP-up)/(cap-dep*.8));
      sheet(k,(x,t)=>roof(dep,x,g0+(eyeF-g0)*t),span(0,1,8).map(t=>span(0,TAU*R,80).map(x=>[x,t])),dep?'#f3f2ec':col,kind,flip,dep?.16:0)
    }
    k.indoor=false;
    rim(WTOP+.02,-.045,.045,TEA,1);
    const[er,ey]=[Q.eye,up+cap*S(eyeF)];
    k.to(er+.02,.13,0,ey+.02,0,SILVER,0,PI/2,0,TAU,64);
    k.to(er+.2,.03,0,ey+.02,0,'#a8f4ff',1,PI/2,0,TAU,64);
    k.to(er-.08,.035,0,ey-.2,0,WARM,.95,PI/2,0,TAU,64);
    const h=cap*(1-S(eyeF))*1.25+.12;
    k.gl(new T.SphereGeometry(er,48,12,0,TAU,0,PI/2),k.m(0,ey,0,0,0,0,1,h/er,1));
    for(let i=0;i<(Q.w==1?2:3);i++){const a=(i+.5)/(Q.w==1?2:3)*PI;rod(k,span(-1,1,10).map(t=>[S(a)*t*er,ey+h*Math.sqrt(Math.max(0,1-t*t))+.02,C(a)*t*er]),.045,HUL,18,6)}
    if(Q.w>1)k.to(er*.5,.04,0,ey+h*.866+.02,0,HUL,0,PI/2,0,TAU,48);
    // ribs that run up the shell, between the windows. A small dome has four wide ones, so it gets four
    for(let i=0;i<n;i++){const a=(i+.5)/n*TAU;if(!free(a,-.1))continue;
      const P=[...span(-.1,up,3).map(y=>at(a*R,y,-.02)),...span(.15,eyeF,6).map(f=>roof(-.02,a*R,f))];rod(k,P,.055,SILVER,18,6)}
    k.indoor=true;
    rim(up+.72,.27,.03,PEARL,0,15);
    rim(up+.8,.275,.02,WARM,.95,5);
    // slim ribs inside, up to the skylight
    k.fine(()=>{for(let i=0;i<N;i++){const a=(i+.5)/N*TAU;rod(k,span(Math.asin(.77/(cap-.2)),eyeF,6).map(f=>roof(.26,a*R,f)),.035,PEARL,12,6)}})
  }else{
    // glass from the sill up, open where there is a doorway
    const bits=[];
    const walls=slots.filter(q=>q.o||q.shut||q.small);
    for(let i=0;i<96;i++){
      let a=i/96*TAU,b=(i+1)/96*TAU;
      for(const q of walls)for(const t of[-TAU,0,TAU]){
        const lo=q.lo+t,hi=q.hi+t;
        if(lo<b&&hi>a)lo<=a+1e-6?a=hi:b=lo
      }
      if(b-a>1e-3)bits.push([a*R,b*R])
    }
    for(const[a,b]of bits){sheet(k,(x,y)=>at(x,y,.02),[.42,up,2.75].map(y=>[[a,y],[b,y]]),0,0,false,0,1)}
    const g0=Math.asin((2.75-up)/cap);
    sheet(k,(x,f)=>roof(.02,x,f),span(g0,eyeF,12).map(f=>span(0,TAU*R,80).map(x=>[x,f])),0,0,false,0,1);
    for(const[a,b]of bits){
      sheet(k,(x,t)=>{const z=SILL,i=Math.max(0,Math.min(7,Math.floor(t))),f=t-i,q=[z[i][0]+(z[i+1][0]-z[i][0])*f,z[i][1]+(z[i+1][1]-z[i][1])*f],A=x/R;return[S(A)*(R+q[0]),q[1],C(A)*(R+q[0])]},span(0,7.999,16).map(t=>[[a,t],[b,t]]),HUL,0,false);
      sheet(k,(x,y)=>{const A=x/R;return[S(A)*(R+.355),y,C(A)*(R+.355)]},[.05,.12].map(y=>[[a,y],[b,y]]),TEA,5,false,.95)
    }
    const M=Q.w==1?8:Q.w==2?12:16;
    for(let i=0;i<M;i++){
      const a=(i+.5)/M*TAU,q=nearest(a),
        // in a dome with walls they end on the rail above a window, never in front of it (Tyler, Dec 28 2026)
        low=free(a,.02)&&!(Q.w>2&&walls.length&&(q.small||side>.3&&!q.o&&!q.shut));
      const P=[...(low?span(.2,up,3).map(y=>at(a*R,y,-.05)):[]),...span(low?.12:g0+.02,eyeF,8).map(f=>roof(-.05,a*R,f))];
      rod(k,P,Q.farm&&i%2?.07:.075,Q.farm&&i%2?COR:HUL,20,8)
    }
    for(const f of[g0+.02,.95]){const[x,y]=[(R+.03)*C(f),up+(cap+.03)*S(f)];k.to(x,.05,0,y,0,HUL,0,PI/2,0,TAU,72)}
    const cr=(R-.02)*C(eyeF),cy=up+cap*S(eyeF);
    k.la([[cr+.2,-.1],[cr+.28,.04],[cr+.16,.2],[0,.26]],0,cy,0,HUL,0,48,0);
    k.to(cr+.27,.028,0,cy+.06,0,'#a8f4ff',1,PI/2,0,TAU,48);
    k.cy(cr+.1,cr+.1,.03,0,cy-.09,0,GLOW,.95,36);
    k.beacon(0,cy+.25,0,'#3cf08c',2.4,.7)
  }
  k.indoor=false;
  if(sp.lid)lid(k,Q);
  // underneath: a bowl
  k.la([[0,-.72],[R*.55,-.7],[R-.5,-.62],[R-.12,-.46],[R+.02,-.28],[R+.02,-.2]],0,0,0,PET,0,72,0);
  if(!glass)k.fine(()=>rim(-.27,-.03,.07,PET));
  for(const o of doors)porch(k,Q,o);
  // a post where the glass meets the wall round a door, and an end to the sill
  if(glass)for(const q of slots)if(q.o||q.shut||q.small)for(const e of[-1,1]){
    const a=e<0?q.lo:q.hi,x=a*R;
    if(slots.some(p=>p!=q&&(p.o||p.shut||p.small)&&gap(p.a,a)<side+.01)){
      // two walls side by side: a slim rib on the seam outside. Indoors the wall just goes on, a rib there looked like a crack
      if(e>0){
        k.indoor=false;
        rod(k,[...span(-.3,up,3),2.4,2.74].map(y=>at(x,y,-.01)),.03,HUL,10,6)
      }
      continue
    }
    k.indoor=false;
    rod(k,[...span(-.1,up,3),2.4,2.76].map(y=>at(x,y,-.03)),.075,HUL,14,8);
    k.at(0,0,0,a-PI/2,()=>k.add(new T.ExtrudeGeometry(new T.Shape(SILL.map(([u,v])=>new T.Vector2(R+u,v))),{depth:.05,bevelEnabled:false}),HUL,0,k.m(0,0,-.025),0))
  }
  // on top of a wall: a rail outside, a ledge up to the glass, and a warm line of light indoors
  if(glass)for(const q of slots)if(q.o||q.shut||q.small){
    k.indoor=false;
    rod(k,span(q.lo,q.hi,10).map(a=>at(a*R,2.76,-.03)),.06,HUL,18,8);
    if(!Q.farm)rod(k,span(q.lo,q.hi,10).map(a=>at(a*R,2.6,-.03)),.04,TEA,18,6,1);
    k.indoor=true;
    sheet(k,(x,d)=>at(x,2.752,d),[0,.24].map(d=>span(q.lo*R,q.hi*R,12).map(x=>[x,d])),PEARL,15,false);
    rod(k,span(q.lo,q.hi,10).map(a=>at(a*R,2.735,.235)),.035,PEARL,18,6);
    k.fine(()=>rod(k,span(q.lo,q.hi,10).map(a=>at(a*R,2.66,.225)),.018,WARM,18,5))
  }
  if(Q.farm)farm(k,R);
  const len=Math.max(0,...sp.cells.map(c=>c.legs===true?8:c.legs||0)),m=Q.w==1?4:Q.w==2?6:8;
  k.indoor=false;
  if(len)for(let i=0;i<m;i++){const a=(i+.5)/m*TAU,q=R*.66;k.st([S(a)*q,-.5,C(a)*q],[S(a)*(q+.3),-len,C(a)*(q+.3)],Q.w==1?.12:.17,HUL,14);k.la([[.2,-.2],[.34,-.1],[.36,0]],S(a)*q,-.62,C(a)*q,SILVER,0,18)}
}
// the lamps, paths and water mast of a farm dome, for the ordinary beds
function farm(k,R){
  const flat=(g,x,y,z)=>k.add(g.rotateX(-PI/2),'#dccfae',0,k.m(x,y,z),7),GROW='#ffd6ec';
  k.indoor=true;
  k.to(2.05,.09,0,4.0,0,HUL,0,PI/2,0,TAU,60);
  k.to(2.05,.05,0,3.91,0,GROW,.95,PI/2,0,TAU,60);
  for(let i=0;i<4;i++){const a=i*PI/2+PI/4;k.st([S(a)*2.05,4.05,C(a)*2.05],[S(a)*.4,5.0,C(a)*.4],.022,GRY,6)}
  flat(new T.CircleGeometry(1.02,48),0,.012,0);
  flat(new T.RingGeometry(3.06,3.72,72),0,.012,0);
  for(let d=0;d<4;d++)k.at(0,0,0,d*PI/2,()=>flat(new T.PlaneGeometry(.84,2.2),0,.01,1.95));
  k.cy(.13,.17,2.1,0,1.05,0,HUL,0,20);
  k.to(.15,.03,0,1.5,0,COR,0,PI/2,0,TAU,24);
  k.sp(.17,0,2.18,0,'#8cf5ff',.6,1,.8,1,20);
  for(let i=0;i<4;i++){const a=i*PI/2+PI/4;k.pipe([[0,1.95,0],[S(a),2.22,C(a)],[S(a)*1.95,1.95,C(a)*1.95]],.025,GRY)}
}
return{DOMES,porch,lid,lidTop,wideAt}
})();
