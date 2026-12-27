/* The inside of a room: panelled walls, trim, columns, ceiling. One global: SHELL. rooms.js calls it from wall() and cell().
   The look every building shares (Tyler, Dec 26 2026: interiors up to the level of the whales): pearl white frames, warm oak floors,
   thin aqua and warm white light lines, real edges that catch the light. Things on walls hang .07 in front of the wall, so keep
   everything here flatter than .06 between .9 and 2.4 high.
   Floors and ceilings made with `slab` tell the surface effect (graphics.js, SHELLFX) where the walls and lamps are.
   That gives soft dark corners and the lamps and windows mirrored in the floor, without any extra lights. */
const SHELL=(()=>{
const T=THREE,PI=Math.PI,{C:{NAV:N0,PET,COR,TEA,GRY,STL}}=MODELS;
const PEARL='#e3e8e6',PANEL='#dcdfdc',WAINS='#c4cbcb',GAP='#8d9899',INK='#1d3a48',WARM='#ffdfa8',AQUA='#7feee2',OAK='#ab7547';
const EDGE={open:0,win:2,pano:3}; // everything else is a wall you can't see through
const rr=(p,w,h,r)=>{
  const a=w/2,b=h/2;
  p.moveTo(-a+r,-b);
  p.lineTo(a-r,-b);
  p.absarc(a-r,-b+r,r,-PI/2,0);
  p.lineTo(a,b-r);
  p.absarc(a-r,b-r,r,0,PI/2);
  p.lineTo(-a+r,b);
  p.absarc(-a+r,b-r,r,PI/2,PI);
  p.lineTo(-a,-b+r);
  p.absarc(-a+r,-b+r,r,PI,PI*1.5);
  return p
};
/* a flat panel with rounded corners and a soft edge. Its back is at z, it is d thick and faces -z, into the room */
function panel(k,x,y,z,w,h,r,d,c,kind=15,e=.012){
  const s=rr(new T.Shape,w-e*2,h-e*2,Math.max(.01,r-e)),
    g=new T.ExtrudeGeometry(s,{depth:Math.max(.001,d-e),bevelEnabled:true,bevelSize:e,bevelThickness:e,bevelSegments:1,curveSegments:3});
  // only the front can be seen, so the back and its edge are left out
  g.translate(0,0,-d);
  k.add(cut(g,p=>p[2]<-.0005),c,0,k.m(x,y,z),kind)
}
// drop the triangles of g that keep() says no to
function cut(g,keep){
  const P=g.attributes.position.array,out={position:[],normal:[],uv:[]};
  for(let i=0;i<P.length;i+=9){
    if(![0,3,6].some(j=>keep([P[i+j],P[i+j+1],P[i+j+2]])))continue;
    for(const[n,s]of[['position',3],['normal',3],['uv',2]]){const A=g.attributes[n].array;for(let j=i/3*s;j<i/3*s+3*s;j++)out[n].push(A[j])}
  }
  const q=new T.BufferGeometry;
  for(const[n,s]of[['position',3],['normal',3],['uv',2]])q.setAttribute(n,new T.Float32BufferAttribute(out[n],s));
  return q
}
/* a moulding: the outline [out into the room, up] pulled along the wall */
function mould(k,w,z,y,P,c,kind=15){
  const p=[],u=[];
  for(let i=0;i<P.length-1;i++){
    const[a,b]=P[i],[e,f]=P[i+1],q=[[w/2,b,-a],[-w/2,b,-a],[-w/2,f,-e],[w/2,b,-a],[-w/2,f,-e],[w/2,f,-e]];
    for(const v of q){p.push(...v);u.push(v[0],v[1])}
  }
  const g=new T.BufferGeometry;
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(u,2));
  g.computeVertexNormals();
  k.add(g,c,0,k.m(0,y,z),kind)
}
/* floor or ceiling that knows its room. e: what is on each side, lamp: 0 none, 1 round lamp, 2 skylight with light lines, c: the square's place */
function slab(k,h,y,holes,col,kind,e,lamp,c){
  const s=new T.Shape;
  s.moveTo(-2.5,-2.5);
  s.lineTo(2.5,-2.5);
  s.lineTo(2.5,2.5);
  s.lineTo(-2.5,2.5);
  s.closePath();
  for(const o of holes){
    const p=new T.Path;
    if(o.r)p.absarc(o.x,-o.z,o.r,0,PI*2,true);
    else{const q=rr(new T.Path,o.w,o.d,.08).getPoints(4);q.forEach((v,i)=>i?p.lineTo(v.x+o.x,v.y-o.z):p.moveTo(v.x+o.x,v.y-o.z))}
    s.holes.push(p)
  }
  const g=new T.ExtrudeGeometry(s,{depth:h,bevelEnabled:false,curveSegments:20}).rotateX(-PI/2),u=g.attributes.uv,
    odd=v=>Math.abs(v%1)>.25?1:0,
    walls=e.reduce((n,q,d)=>n+(EDGE[q]??1)*4**d,0);
  for(let i=0;i<u.count;i++)u.setXY(i,300+walls,lamp+odd(c.x)*4+odd(c.z)*8);
  k.add(g,col,0,k.m(0,y,0),kind)
}
/* ---------- one wall: called in wall()'s own space, the inner face is at zi ---------- */
function wall(k,type,w,zi){
  const z=zi,W=w-.62; // the columns stand in the corners
  // skirting with a thin line of light, and a cornice that hides the lamps
  // a doorway leaves the middle free
  for(const[x,l]of type=='door'?[[-1.7,1.56],[1.7,1.56]]:[[0,w]])k.at(x,0,0,0,()=>{
    mould(k,l,z,0,[[.045,0],[.045,.012],[.06,.02],[.06,.13],[.045,.145],[0,.15]],INK);
    k.bx(l-.04,.012,.012,0,.158,z-.006,AQUA,.95)
  });
  mould(k,w,z,2.98,[[0,-.26],[.03,-.25],[.05,-.2],[.05,-.17],[.1,-.13],[.15,-.05],[.15,0]],PEARL);
  k.bx(w,.022,.03,0,2.785,z-.05,WARM,.95);
  if(type=='pano')return;
  if(type=='win'){
    // narrow panels beside the window, one below it
    for(const s of[-1,1])for(const[y,h]of[[1.86,1.62],[.62,.72]])panel(k,s*(w/2-.42),y,z,.36,h,.05,.034,y>1?PANEL:WAINS);
    for(const s of[-1,1])panel(k,s*.79,.46,z,1.5,.42,.05,.034,WAINS);
    return
  }
  if(type=='hatch'||type=='door'){
    // the short walls of a corridor crossing get slim ones, or they stick out through the rings of the next corridor
    const l=w<4?w/2-1.07:1.1,x=.96+l/2;
    for(const s of[-1,1]){panel(k,s*x,1.9,z,l,1.56,.07,.034,PANEL);panel(k,s*x,.6,z,l,.78,.07,.034,WAINS);rail(k,s*x,1.06,z,l+.04)}
    return
  }
  const step=w<4?w/3-.08:1.42;
  for(let i=-1;i<2;i++){panel(k,i*step,1.9,z,step-.04,1.56,.07,.034,PANEL);panel(k,i*step,.6,z,step-.04,.78,.07,.034,WAINS)}
  rail(k,0,1.06,z,W-.1)
}
// a slim metal rail with a coral line in it
function rail(k,x,y,z,w){
  panel(k,x,y,z,w,.055,.02,.045,PEARL,2,.008);
  k.fine(()=>k.bx(w-.04,.012,.004,x,y,z-.046,COR,.12))
}
/* a pearl frame round a window, with a hair of light in the reveal */
function frame(k,y,z,w,h,r,t=.13){
  const s=rr(new T.Shape,w+t*2,h+t*2,r+t);
  s.holes.push(rr(new T.Path,w,h,r));
  const g=new T.ExtrudeGeometry(s,{depth:.04,bevelEnabled:true,bevelSize:.018,bevelThickness:.018,bevelSegments:1,curveSegments:7});
  g.translate(0,0,-.058);
  k.add(cut(g,p=>p[2]<-.0005),PEARL,0,k.m(0,y,z),15);
  const l=rr(new T.Shape,w+.012,h+.012,r);
  l.holes.push(rr(new T.Path,w-.012,h-.012,r));
  k.add(new T.ExtrudeGeometry(l,{depth:.014,bevelEnabled:false,curveSegments:8}),AQUA,.95,k.m(0,y,z+.02))
}
/* ---------- the ceiling, columns and beams of one square ---------- */
function ceiling(k,e,sky,open){
  // a beam where the room goes on
  e.forEach((q,d)=>{
    if(q!='open'||d>1)return;
    k.at(0,0,0,d*PI/2,()=>{
      for(const s of[-1,1])k.at(0,0,2.5,s>0?0:PI,()=>mould(k,5,0,2.98,[[.17,0],[.17,-.1],[.14,-.13],[0,-.13]],PEARL));
      k.bx(4.4,.012,.05,0,2.846,2.5,WARM,.95)
    })
  });
  if(open)return;
  // panels between the lamp and the walls, hung a little below the ceiling
  k.at(0,2.98,0,0,()=>{
    const o=k.o;
    k.o=o.clone().multiply(k.m(0,0,0,-PI/2));
    if(sky){
      const s=rr(new T.Shape,2.92,2.92,.34);
      s.holes.push(rr(new T.Path,2.2,2.2,.25));
      const g=new T.ExtrudeGeometry(s,{depth:.05,bevelEnabled:true,bevelSize:.02,bevelThickness:.02,bevelSegments:1,curveSegments:5});
      g.translate(0,0,-.07);
      k.add(cut(g,p=>p[2]<-.0005),PEARL,0,k.m(0,0,0),15);
      // slim bars across the glass
      for(const x of[-.37,.37])k.bx(.045,2.2,.09,x,0,.36,PEARL,0,0,0,0,15)
    }else{
      for(const x of[-1,1])for(const y of[-1,1])panel(k,x*.98,y*.98,0,1.86,1.86,.1,.03,PEARL)
    }
    k.o=o
  })
}
// collars on the round corner columns, inside
function column(k,x,z){
  for(const[y,h,c]of[[.09,.18,INK],[2.8,.1,PEARL],[1.06,.05,PEARL]])k.cy(.36,.36,h,x,y,z,c,0,24);
  k.cy(.345,.345,.014,x,.2,z,AQUA,.95,24)
}
// only for looks, so none of it is drawn from far away
const near=f=>(k,...a)=>k.fine(()=>f(k,...a));
return{wall:near(wall),frame:near(frame),slab,ceiling:near(ceiling),column:near(column),panel,mould,rail,PEARL,PANEL,WAINS,GAP,INK,AQUA,WARM,OAK}
})();
