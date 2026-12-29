/* ---------- Where the piece in your hand joins your base ----------
   One global: JOINS. A bright ring stands in every doorway a new piece would open, and the card says if it joins at all.
   A round room only gets its short porch once something is there, so its preview looked as if there was a gap, and a hatch stood
   flat in front of the curve (Tyler, Dec 28 2026: "I cant snap a corridor onto the new small dome"). Now the real porch is drawn too. */
const JOINS=(()=>{
const g=new T.Group,made={};
// the same effect as the ghost, so nothing new has to be prepared
const mRing=mGhost.clone();
mRing.color.set(0x9dffb0);
mRing.opacity=.85;
let was='',ring=null;
scene.add(g);

const outline=(s,w,h,r,y)=>{
  s.moveTo(-w+r,y-h);
  s.lineTo(w-r,y-h);
  s.absarc(w-r,y-h+r,r,-Math.PI/2,0);
  s.absarc(w-r,y+h-r,r,0,Math.PI/2);
  s.absarc(-w+r,y+h-r,r,Math.PI/2,Math.PI);
  s.absarc(-w+r,y-h+r,r,Math.PI,Math.PI*1.5);
  return s
};
function ringG(){
  if(ring)return ring;
  const s=outline(new T.Shape,1.62,1.68,1.4,1.23);
  s.holes.push(outline(new T.Path,1.5,1.56,1.3,1.23));
  ring=new T.ExtrudeGeometry(s,{depth:.12,bevelEnabled:false,curveSegments:12});
  ring.translate(0,0,-.06);
  return ring
}
function part(geo,x,y,z,a,mat){
  const o=new T.Mesh(geo,mat||mGhost);
  o.position.set(x,y,z);
  o.rotation.y=a;
  o.renderOrder=5;
  g.add(o)
}
// the porch of a round room on side d of one of its squares, as a door or a hatch
function porch(m,i,k,d,e){
  const[X,Z]=SKY.mid(m),Q=DOMEKIT.DOMES[m.t],a=d*Math.PI/2,x=(i*CE-X)*DZ[d]-(k*CE-Z)*DX[d],j=[Q.w,Q.R,Math.round(x*10),e].join();
  if(!made[j]){
    const K=new Kit;
    DOMEKIT.porch(K,Q,{d:0,e,x});
    made[j]=K.geo()
  }
  part(made[j],X,m.y0+m.l*LV,Z,a)
}
// a window or a plain wall, bent like the wall it goes on
function patch(m,i,k,d){
  const[X,Z]=SKY.mid(m),Q=DOMEKIT.DOMES[m.t],j='wall'+Q.w+','+Q.R,h=Math.PI/(Q.w==1?4:8)*.92;
  if(!made[j])made[j]=new T.CylinderGeometry(Q.R+.12,Q.R+.12,2.1,20,1,true,-h,h*2).translate(0,1.25,0);
  part(made[j],X,m.y0+m.l*LV,Z,ROUND.angleOf(m,i,k,d))
}
// every side of the piece that would open into a room, a corridor or a tower you have
function sides(b){
  const q={t:b.t,i:b.i,k:b.k,l:b.l,y0:b.y0,r:b.rr??b.r,w:{}},L=[];
  for(const[i,k]of cellsOf(q))for(let d=0;d<4;d++){
    const l=portOf(q,i,k,d),x=i+DX[d],z=k+DZ[d],o=(d+2)%4,m=l!=null&&cm.get(key(x,z,l));
    if(!m||m==b.mod||m.todo||b.mod&&MONO.whole(m)==b.mod||portOf(m,x,z,o)!=l||ROUND.taken(m,x,z,o,b.mod))continue;
    // both sides of a corner of a small round room are the same doorway
    if(ROUND.pair(q)&&L.some(p=>p.i==i&&p.k==k))continue;
    L.push({q,i,k,d,l,m,x,z,o})
  }
  return L
}
function show(b){
  // also while you are short of something or in the way yourself: where it goes doesn't change
  const t=b.t,wall=WALLS[t]&&b.g.visible&&b.q&&ROUND.soft(b.q.m)?b.q:null,L=PIECES[t]&&t!='found'&&b.g.visible?sides(b):[];
  b.joins=L.length;
  if(wall)b.g.visible=false;
  const j=wall?['w',t,wall.m.i,wall.m.k,wall.m.l,wall.i,wall.k,wall.d,wall.m.y0].join():L.map(p=>[t,p.i,p.k,p.d,p.l,b.y0].join()).join(';');
  if(j!=was){
    was=j;
    g.clear();
    if(wall)t=='hatch'?porch(wall.m,wall.i,wall.k,wall.d,t):patch(wall.m,wall.i,wall.k,wall.d);
    for(const p of L){
      part(ringG(),(p.i+DX[p.d]/2)*CE,b.y0+p.l*LV,(p.k+DZ[p.d]/2)*CE,p.d*Math.PI/2,mRing);
      if(ROUND.soft(p.q))porch(p.q,p.i,p.k,p.d,'door');
      if(ROUND.soft(p.m))porch({...p.m,y0:b.y0},p.x,p.z,p.o,'door')
    }
  }
  g.visible=!!j
}
const words=b=>b.joins?b.joins>1?`Joins your base in ${b.joins} places. `:'Joins your base. ':'';
const step=()=>{if(!bp)g.visible=false};
return{show,step,words}
})();
