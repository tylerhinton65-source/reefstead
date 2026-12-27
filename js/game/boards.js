/* ---------- Timetables: the hanging boards in a monorail station, the clocks over its doors and the screen in the train ----------
   They all share one drawn picture, so there is one set of them: it hangs in the station you are nearest to. Redrawn four times a
   second, and only while you are near. MONO.eta works out when a train comes, by driving it ahead in thought. */
const BOARDS=(()=>{
const W=1024,H0=384,CLOCK=64,STRIP=128,ALL=H0+CLOCK+STRIP,FAR=60;
const INK='#0a1c24',MINT='#8ff5d9',AMBER='#ffd27a',PALE='#e9f3f1',DIM='#7fa3a6';
let x=null,tex=null,mat=null,mesh=null,strip=null,at=null,wait=0,seen='';
const font=(n,w=600)=>`${w} ${n}px Saira,"Arial Narrow",sans-serif`;

/* flat pictures that each show a part of the drawing: [x, y, z, turn, width, height, part of the picture as left, top, width, height] */
function sheets(L){
  const p=[],u=[],ix=[],g=new T.BufferGeometry;
  L.forEach(([X,Y,Z,r,w,h,[a,b,c,d]],n)=>{
    for(const[i,j]of[[-1,-1],[1,-1],[1,1],[-1,1]]){
      p.push(X+Math.cos(r)*i*w/2,Y+j*h/2,Z-Math.sin(r)*i*w/2);
      u.push((a+(i+1)/2*c)/W,1-(b+(1-j)/2*d)/ALL)
    }
    ix.push(n*4,n*4+1,n*4+2,n*4,n*4+2,n*4+3)
  });
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(u,2));
  g.setIndex(ix);
  return new T.Mesh(g,mat)
}
function make(){
  if(mesh)return;
  const c=document.createElement('canvas'),{UP}=STATIONKIT;
  c.width=W;
  c.height=ALL;
  x=c.getContext('2d');
  tex=new T.CanvasTexture(c);
  tex.colorSpace=T.SRGBColorSpace;
  tex.anisotropy=4;
  mat=new T.MeshBasicMaterial({map:tex,transparent:true});
  const L=[];
  for(const{y,z,w}of HALLKIT.HANG)for(const s of[1,-1])L.push([0,y,z+s*.053,s>0?0:Math.PI,w,w*.375,[0,0,W,H0]]);
  for(const s of[-1,1])L.push([s*2.162,UP+2.56,0,-s*Math.PI/2,1.76,.22,[s>0?W/2:0,H0,W/2,CLOCK]]);
  mesh=sheets(L);
  mesh.visible=false;
  scene.add(mesh);
  const q=CABKIT.STRIP;
  strip=sheets([[0,q.y+.035,q.z-.012,Math.PI,q.w,q.w/4,[0,H0+CLOCK,W/2,STRIP]],[0,q.y+.035,-q.z+.012,0,q.w,q.w/4,[0,H0+CLOCK,W/2,STRIP]]])
}
const text=(t,X,Y,c,f,al='left',most=1e4)=>{
  x.font=f;
  x.fillStyle=c;
  x.textAlign=al;
  x.textBaseline='middle';
  x.fillText(t,X,Y,most)
};
const clock=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
// what to say about one train: [text, colour, short text]
function when(r){
  if(r.off)return['No power',DIM,'No power'];
  if(r.eta==null)return['Delayed',DIM,'Delayed'];
  if(r.eta<=0)return r.stay>0?['Boarding',MINT,'Leaves in '+clock(Math.ceil(r.stay))]:['Boarding',MINT,'Boarding'];
  return[clock(Math.ceil(r.eta)),AMBER,'Next train '+clock(Math.ceil(r.eta))]
}
function draw(b){
  const R=MONO.board4(b),L=R.map(when),key=MONO.name(b)+R.map((r,i)=>r.name+r.side+L[i]).join();
  if(key==seen)return;
  seen=key;
  x.fillStyle=INK;
  x.fillRect(0,0,W,H0+CLOCK);
  x.fillStyle='#123540';
  x.fillRect(0,0,W,84);
  text('NEXT TRAINS',36,45,MINT,font(44,700));
  text(MONO.name(b),W-36,45,PALE,font(38),'right',480);
  if(!R.length){
    text('No trains here yet',W/2,190,PALE,font(60),'center');
    text('Connect a track at the platform doors',W/2,265,DIM,font(38),'center')
  }
  R.slice(0,3).forEach((r,i)=>{
    const y=136+i*96;
    if(i){x.fillStyle='#16343d';x.fillRect(36,y-49,W-72,2)}
    x.fillStyle=L[i][1];
    x.beginPath();
    x.roundRect(36,y-30,60,60,12);
    x.fill();
    text(r.side,66,y+3,INK,font(46,700),'center');
    text(r.name,124,y+2,PALE,font(56),'left',560);
    text(L[i][0],W-36,y+2,L[i][1],font(L[i][0].includes(':')?72:52,700),'right')
  });
  for(const s of[1,2]){
    const X=(s-1)*W/2,i=R.findIndex(r=>r.side==s);
    text(s,X+30,H0+34,MINT,font(44,700),'center');
    text(i<0?'No track here yet':L[i][2],X+W/4+16,H0+34,i<0?DIM:L[i][1],font(42),'center',400)
  }
  tex.needsUpdate=true
}
// the screen in the passenger car
let told='';
function next(c){
  const b=TRAIN.here(),m=b?'':Math.round(TRAIN.left()/10)*10+' m',t=b?'This is':'Next stop',n=MONO.name(b||c.to);
  if(told==t+n+m)return;
  told=t+n+m;
  x.fillStyle=INK;
  x.fillRect(0,H0+CLOCK,W/2,STRIP);
  text(t,24,H0+CLOCK+34,MINT,font(34));
  text(m,W/2-24,H0+CLOCK+34,AMBER,font(34),'right');
  text(n,24,H0+CLOCK+88,PALE,font(54),'left',W/2-48);
  tex.needsUpdate=true
}
function step(dt){
  if((wait-=dt)>0)return;
  wait=.25;
  if(!G.story){if(mesh)mesh.visible=false;return}
  make();
  if(TRAIN.c&&TRAIN.c.sit&&TRAIN.c.cab)next(TRAIN.c);
  const p=cam.position;
  let b=null,far=FAR;
  for(const q of city.b)if(q.t=='station'&&q.m){const d=Math.hypot(q.x-p.x,q.z-p.z);if(d<far){far=d;b=q}}
  mesh.visible=!!b;
  if(!b){at=null;return}
  if(at!=b){at=b;seen=''}
  mesh.position.set(b.x,b.y,b.z);
  mesh.rotation.y=b.r;
  draw(b)
}
return{step,make,when,clock,get strip(){make();return strip},get mesh(){return mesh},get at(){return at}}
})();
