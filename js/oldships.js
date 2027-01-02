/* The ships of Farewell Harbor: two sunken traders you can swim into, a warship on its slip, one that was never finished, and an
   empty slip. Load after harbor.js, before wilds.js. One global: OLDSHIPS.
   A ship is in a space of its own: bow +z, y 0 the keel. `half` says how wide the hull is anywhere, and both the planks and the solid follow it. */
const OLDSHIPS=(()=>{
const K=ATLANTIS.kit,M=MASONRY,H=HARBOR,{T,PI,TAU,S,C,mix,cl,ss,hash,n3,GOLD,EMBER,AQUA,DARK,frame,within,note,post,block,geom,hewn,sweep,put,tone,blk,column,rubble,lamp,shard,chest,lantern,dolphinG}=K,{WOOD,WINE,TEAL,box,turn,table,stool,cup,bed,wall}=M;
const{STONE,PALE,SAND,PLASTER,CLAY,ROSE,OCHRE,SKY,WET,amphora,crate,sack,coil,fishy,roof,spot,sprig,at}=H.kit;
let k,low=false;
const m4=(...a)=>new MODELS.Kit().m(...a);
// everything f draws is in this place. f gives the solids: [test, reach], in the ship's own space
function pose(m,f,R){
  const o=k.o,I=m.clone().invert(),v=new T.Vector3,L=[];
  k.o=m.clone();f(q=>L.push(q));k.o=o;
  const x=m.elements[12],z=m.elements[14];
  note((X,Y,Z)=>{v.set(X,Y,Z).applyMatrix4(I);for(const q of L)if(q(v.x,v.y,v.z))return true;return false},x-R,x+R,z-R,z+R)
}
const boxAt=(x,y,z,w,h,d)=>(X,Y,Z)=>Math.abs(X-x)<w/2&&Math.abs(Y-y)<h/2&&Math.abs(Z-z)<d/2;
const rod=(a,b,r)=>{
  const u=b.map((v,i)=>v-a[i]),l=u.reduce((t,v)=>t+v*v,0);
  return(...p)=>{const t=cl(u.reduce((s,v,i)=>s+v*(p[i]-a[i]),0)/l,0,1);return Math.hypot(...p.map((v,i)=>v-a[i]-u[i]*t))<r}
};
/* L long, B half as wide, D deep. gone(z,y,side) below 0: a hole. stripes: colours from the keel up.
   rake, sheer: how far keel and rim sweep up at the ends. rows: this many planks that follow the rim, not level ones */
function hull(d,add){
  const{L,B,D}=d,hz=L/2,T0=.42,keel=z=>D*(d.rake||.75)*Math.abs(z/hz)**5,gun=z=>D*(1+(d.sheer||.42)*Math.abs(z/hz)**3);
  const half=(z,y)=>{const t=Math.min(1,Math.abs(z/hz)),a=keel(z),b=gun(z),v=(y-a)/(b-a);return v<=0?0:B*Math.pow(1-t**2.7,.62)*Math.pow(Math.min(1,v),d.sharp||.42)};
  const NZ=low?22:44,NV=low?7:12,gone=d.gone||(()=>1),cols=d.stripes||[WET];
  const at=(i,j,s,off)=>{const z=mix(-hz,hz,i/NZ),a=keel(z)+off,y=mix(a,gun(z),j/NV);return[s*(j?Math.max(.02,half(z,Math.max(keel(z)+.02,y))-off):.01),y,z]};
  for(const s of[-1,1])for(const off of[0,T0]){
    const p=[],n=[],u=[],ix=[],keep=(i,j)=>{if(i<0||j<0||i>=NZ||j>=NV)return true;const[,y,z]=at(i+.5,j+.5,s,0);return gone(z,y,s)>0};
    for(let i=0;i<=NZ;i++)for(let j=0;j<=NV;j++){const q=at(i,j,s,off);
    p.push(...q);
    u.push(q[2]+hz,d.rows?j/NV*d.rows*.46:q[1]*1.25);
    const e=.3,a=at(Math.max(0,i-e),j,s,off),b=at(Math.min(NZ,i+e),j,s,off),c=at(i,Math.max(0,j-e),s,off),g=at(i,Math.min(NV,j+e),s,off),U=b.map((v,x)=>v-a[x]),V=g.map((v,x)=>v-c[x]);
      let N=[U[1]*V[2]-U[2]*V[1],U[2]*V[0]-U[0]*V[2],U[0]*V[1]-U[1]*V[0]];const l=(Math.hypot(...N)||1)*(N[0]*s*(off?-1:1)<0?-1:1);n.push(...N.map(v=>v/l))}
    const id=(i,j)=>i*(NV+1)+j,flip=(s>0)==!off;
    const quad=(a,b,c,e)=>flip?ix.push(a,c,b,b,c,e):ix.push(a,b,c,b,e,c);
    for(let i=0;i<NZ;i++)for(let j=0;j<NV;j++)if(keep(i,j))quad(id(i,j),id(i+1,j),id(i,j+1),id(i+1,j+1));
    const g=geom(p,n,u,ix),v0=k.cur.m.length;
    k.add(g,(x,y,z)=>{
      const q=(y-keel(z))/(gun(z)-keel(z)),c=off?'#8f7048':cols[Math.min(cols.length-1,Math.floor(cl(q,0,.999)*cols.length))];
      return new T.Color(c).multiplyScalar(.88+.24*hash(Math.round(z*.4),Math.round(y*2.2)))
    },0,null,50);
    if(off)for(let i=v0;i<k.cur.m.length;i+=3)k.cur.m[i]=-.2
    // the torn edge of a hole shows how thick the planks are
    if(!off)for(let i=0;i<NZ;i++)for(let j=0;j<NV;j++)if(!keep(i,j)&&hash(i+s,j)<.6){
      const a=at(i+.5,j+.5,s,.2);
      const nb=[[1,0],[-1,0],[0,1],[0,-1]].find(([x,y])=>keep(i+x,j+y));
      if(nb){const b=at(i+.5+nb[0]*1.1,j+.5+nb[1]*1.1,s,.2);k.st(b,a,.1,'#7d5f3a',5)}
    }
  }
  // the rim, and the frames you see inside
  for(const s of[-1,1]){const P=[];for(let i=0;i<=16;i++){const z=mix(-hz,hz,i/16);P.push([s*Math.max(.05,half(z,gun(z))-.2),gun(z)+.03,z])}k.pipe(P,d.plain?.13:.28,d.rim||WOOD)}
  // the keel: one long timber from the bow, under her belly, to the stern
  {const P=[];for(let i=0;i<=18;i++){const z=mix(-hz,hz,i/18);P.push([0,keel(z)+(d.plain?.03:.08),z])}P.unshift([0,gun(-hz),-hz]);P.push([0,gun(hz),hz]);k.pipe(P,d.plain?.09:.24,'#6d5336')}
  if(!d.plain)for(let i=1;i<(low?6:11);i++){
    const z=mix(-hz,hz,i/(low?6:11));
    for(const s of[-1,1]){const P=[];for(let j=0;j<=5;j++){const y=mix(keel(z)+.5,gun(z)-.1,j/5);P.push([s*Math.max(.05,half(z,y)-.5),y,z])}if(gone(z,D*.5,s)>0)k.pipe(P,.12,'#7d5f3a')}
  }
  add((x,y,z)=>{
    if(Math.abs(z)>=hz)return false;const a=keel(z),b=gun(z);if(y<a||y>b+.15)return false;
    const w=half(z,y),X=Math.abs(x);if(X>w)return false;
    return(X>w-.5||y<a+.5)&&gone(z,y,Math.sign(x)||1)>0
  });
  return{half,keel,gun,hz}
}
// a deck of planks at y, from z0 to z1, with openings [x0,z0,x1,z1]
function deck(h,add,y,z0,z1,cut=[]){
  const n=Math.round((z1-z0)/.92),st=(z1-z0)/n;
  for(let i=0;i<n;i++){
    const z=z0+(i+.5)*st,w=h.half(z,y)-.3;if(w<.3)continue;
    let L=[[-w,w]];for(const c of cut)if(z>c[1]&&z<c[3])L=L.flatMap(([a,b])=>[[a,Math.min(b,c[0])],[Math.max(a,c[2]),b]]).filter(q=>q[1]-q[0]>.15);
    for(const[a,b]of L)if(hash(i,y)>.05)box(k,b-a,.18,st-.05,(a+b)/2,y,z,tone('#a58658',i,.14),.03,50)
  }
  add((x,Y,z)=>Y<y+.1&&Y>y-.42&&z>z0&&z<z1&&Math.abs(x)<h.half(z,y)&&!cut.some(c=>x>c[0]&&x<c[2]&&z>c[1]&&z<c[3]))
}
// a painted eye, so that she can see where she is going
function eyes(h,y,z){
  for(const s of[-1,1]){
    const x=h.half(z,y),q=h.half(z+.5,y),ry=s*(PI/2-Math.atan2(x-q,.5));
    k.at(s*(x+.06),y,z,ry,()=>{
      const c=(r,col,o)=>{const g=new T.CircleGeometry(r,low?12:24);put(k,g,col,47,0,0,o)};
      k.o=k.o.clone().multiply(k.m(0,0,0,0,0,0,1.5,.85,1));
      c(.72,'#2a2420',.03);
      c(.62,'#f3ead2',.05);
      c(.34,SKY,.07);
      c(.17,'#1a1512',.09)
    })
  }
}
// a sail that hangs from its yard, torn. fine: 2 for one you get close to. Two sides, so it never vanishes from behind
function sail(x,y,z,w,h,c1,c2,id,fine=1){
  for(const f of[0,1]){
    const g=new T.PlaneGeometry(w,h,(low?12:24)*fine,(low?8:16)*fine),p=g.attributes.position,ix=[],q=g.index.array,o=[];
    for(let i=0;i<p.count;i++){
      let X=p.getX(i),Y=p.getY(i);
      if(fine>1&&Math.abs(X)<w*.49&&Math.abs(Y)<h*.49){const q=w/24/fine*.8;X+=(hash(X*3,Y+id)-.5)*q;Y+=(hash(Y*3,X+id)-.5)*q;p.setY(i,Y)}
      const t=.5-Y/h;
      o.push([X,Y]);
      p.setZ(i,S(t*PI*.9)*1.5*(1-(X/w*2)**2*.5)+.12*S(X*2.3+Y)+(f?-.05:.05));
      p.setX(i,X*(1-.1*t))
    }
    for(let i=0;i<q.length;i+=3){
      const a=[0,1,2].reduce((t,j)=>[t[0]+o[q[i+j]][0]/3,t[1]+o[q[i+j]][1]/3],[0,0]),t=.5-a[1]/h;
      if(n3(a[0]*.5+id,a[1]*.5,2)>.66-.2*t||t>.8+.35*(n3(a[0]*1.2,id,1)-.5))continue;
      f?ix.push(q[i],q[i+2],q[i+1]):ix.push(q[i],q[i+1],q[i+2])
    }
    g.setIndex(ix);g.computeVertexNormals();
    k.add(g,(X)=>Math.floor((X+w/2)/(w/7))%2?c1:c2,0,k.m(x,y-h/2,z),47)
  }
}
function trader(d,m){
  const{L,B,D}=d;
  pose(m,add=>{
    const h=hull({...d,stripes:[WET,'#8a6a44','#8a6a44','#8a6a44',d.c,PLASTER]},add),dy=D*.76,hz=L/2;
    deck(h,add,dy,-hz*.86,hz*.86,[[-1.7,-1.6,1.7,2.6]]);eyes(h,D*.93,hz*.8);
    // bow and stern curl up, like the neck of a swan
    for(const[e,q]of[[1,.8],[-1,1.25]])k.pipe([[0,D*.8,e*hz*.95],[0,D*1.45,e*hz*1.0],[0,D*1.45+1.6*q,e*(hz+.5)],[0,D*1.45+3*q,e*(hz+(e<0?-.5:.2))],[0,D*1.45+3.3*q,e*(hz-(e<0?2:.5))]],.24,d.c);
    k.sp(.42,0,D*1.45+3.3*1.25,-(hz-2.2),GOLD,0,1,.8,1.5,12);
    // mast, yard and what is left of the sail
    const mh=d.mast,top=[0,mh,1.3+(-1)];k.st([0,.5,-2.6],[0,mh,-2.6],.26,WOOD,low?7:12);add(rod([0,.5,-2.6],[0,mh,-2.6],.34));
    if(d.sail){
      k.st([-5.4,mh-1.2,-2.2],[5.4,mh-.7,-2.2],.15,WOOD,7);
      sail(0,mh-1.1,-2.1,10,8.4,d.c,PLASTER,d.id);
      for(const s of[-1,1]){k.st([0,mh-.2,-2.6],[s*(B-.5),D+.4,-7],.03,'#b99a64',4);k.st([0,mh-.2,-2.6],[s*(B-.4),D+.4,3.6],.03,'#b99a64',4)}
      k.st([0,mh-.2,-2.6],[0,D*1.4,hz*.95],.03,'#b99a64',4);
      turn(k,[[.5,0],[.62,.5],[.7,1.1],[.6,1.1],[.5,.2],[0,.1]],0,mh-.3,-2.6,WOOD,50)
    }
    // the captain's little house at the back
    const z0=-hz*.8,z1=-hz*.36,w=B*.45;
    box(k,.22,2.6,z1-z0,-w,dy+1.4,(z0+z1)/2,PLASTER,.03);
    box(k,.22,2.6,z1-z0,w,dy+1.4,(z0+z1)/2,PLASTER,.03);
    box(k,w*2,2.6,.22,0,dy+1.4,z0,PLASTER,.03);
    for(const s of[-1,1])box(k,w-.9,2.6,.22,s*(w+.9)/2,dy+1.4,z1,d.c,.03);
    box(k,w*2+.7,.2,z1-z0+.8,0,dy+2.8,(z0+z1)/2,d.c,.05);
    for(const s of[-1,1]){add(boxAt(s*w,dy+1.4,(z0+z1)/2,.46,2.6,z1-z0));add(boxAt(s*(w+.9)/2,dy+1.4,z1,w-.9,2.6,.46))}
    add(boxAt(0,dy+1.4,z0,w*2,2.6,.46));
    add(boxAt(0,dy+2.75,(z0+z1)/2,w*2+.7,.46,z1-z0+.8));
    box(k,1.1,.4,2,-w+.8,dy+.35,z0+1.4,WINE,.08);box(k,1,.8,.6,w-.8,dy+.5,z0+.7,WOOD,.04,50);cup(k,w-.8,dy+.9,z0+.7);
    // steering oars, and the beam that carries them
    k.st([-B*.85,D*1.32,-hz*.735],[B*.85,D*1.32,-hz*.735],.13,WOOD,7);
    for(const s of[-1,1]){k.st([s*(B*.75),D*1.5,-hz*.72],[s*(B*.95),-.2,-hz*.86],.11,WOOD,7);box(k,.12,2.2,.8,s*(B*.95),.4,-hz*.85,WOOD,.03,50)}
    // the hold: jars in the sand, crates, and one lamp
    for(let i=0;i<(low?14:36);i++){
      const z=-hz*.55+hash(i,1)*hz*1.15,x=(hash(i,2)-.5)*B*1.1;
      if(Math.abs(x)>h.half(z,1.1)-.9||Math.abs(z-.5)<1.6&&Math.abs(x)<1.4)continue;
      amphora(k,x,h.keel(z)+.3,z,.85+hash(i,3)*.25,i,hash(i,4)<.4)
    }
    for(let i=0;i<3;i++){box(k,1,.9,1,(i-1)*1.2,.95+(i==1?.1:0),hz*.5-i*.3,'#9a7448',.03,50)}chestAt(0,.5,-hz*.62);
    const o=k.o;const c=new T.Vector3(0,dy-.8,-3.8).applyMatrix4(k.o);shard(k,0,dy-.75,-3.8,.16,.55,0,0,EMBER);lamp(c.x,c.y,c.z,4.5,12,EMBER,3.4)
  },L*.62)
}
const chestAt=(x,y,z)=>{box(k,1.5,.7,.9,x,y+.4,z,'#8a6a4a',.06);for(const s of[-1,0,1])box(k,.13,.74,.95,x+s*.6,y+.4,z,GOLD,.02,43);k.sp(.5,x,y+.72,z,GOLD,0,1.25,.4,.75,12)};
function warship(m){
  pose(m,add=>{
    const d={L:27,B:2.5,D:2.9,sharp:.5,stripes:['#3a4c5a','#3a4c5a',WINE,WINE,OCHRE]},h=hull(d,add);deck(h,add,2.3,-11.6,11.6,[[-.9,-2,.9,1.6]]);eyes(h,2.5,11);
    // a ram of bronze, a high tail, and the oars in three rows
    for(const y of[.9,1.3,1.7])put(k,new T.ConeGeometry(.26,2.6,6),'#b9793f',52,0,y,14,PI/2);k.sp(.75,0,1.3,12.9,'#b9793f',0,.7,.9,1.3,12);
    k.pipe([[0,2.4,-12.6],[0,4.6,-13.4],[0,7,-13],[0,8.2,-11.2]],.22,OCHRE);for(const s of[-1,1])k.pipe([[s*.2,4.4,-13.2],[s*.5,6.6,-12.6],[s*.5,7.4,-11]],.12,WINE);
    for(const s of[-1,1])for(let i=0;i<(low?8:15);i++){const z=-8.6+i*1.2;k.st([s*2.1,2.5,z],[s*4.1,1.2+.35*S(i),z-.3],.055,WOOD,5);box(k,.06,.5,.18,s*4.13,1.1+.35*S(i),z-.3,WOOD,.02,50)}
  },17)
}
function skeleton(m){ // the one they never finished: a keel and her ribs
  pose(m,add=>{
    box(k,.5,.6,20,0,.3,0,'#8a6a44',.06,50);add(boxAt(0,.3,0,.6,.7,20));
    for(let i=0;i<15;i++){
      const z=-9+i*1.28,t=z/10.5,b=3*Math.pow(1-Math.abs(t)**2.6,.6),q=hash(i,3)<.2?.6:1;
      for(const s of[-1,1]){
        if(hash(i,s+5)<.12)continue;
        const P=[];
        for(let j=0;j<=5;j++){const v=j/5*q;P.push([s*b*Math.pow(v,.45)+s*.1,.4+v*3.1+Math.abs(t)**4*1.5,z])}
        k.pipe(P,.14,'#9a7a50');
        add(rod(P[2],P[5],.25))
      }
    }
    for(let j=0;j<3;j++){
      const P=[];
      for(let i=0;i<=8;i++){const z=-9+i*2.2,t=z/10.5;P.push([-3.05*Math.pow(1-Math.abs(t)**2.6,.6)*Math.pow(.2+j*.22,.45)-.2,.6+(.2+j*.22)*3.1,z])}
      k.pipe(P,.13,'#b08d5c')
    }
    k.pipe([[0,.4,9.8],[0,2,10.8],[0,4.4,11.2]],.22,'#8a6a44');k.pipe([[0,.4,-9.8],[0,2,-10.8],[0,4,-11]],.22,'#8a6a44')
  },13)
}
const boat=(m,c)=>pose(m,add=>{const h=hull({L:5.4,B:1,D:1,stripes:[c,c,PLASTER],plain:1},add);for(const z of[-1,.8])box(k,1.5,.1,.4,0,.72,z,WOOD,.02,50)},4);

/* the sheds: three slips under clay roofs, sloping down into the basin. Their own space runs out from the water along +z */
const[A0,A1]=H.PLAN.sheds,SA=(A0+A1)/2,[SX,SZ]=at(SA,43.4),SH=frame(SX,SZ,0,SA),SL=Math.atan2(7,31),BAY=9.6;
// the rows of columns. The outer two stand on the middle of the side walls, well under the eaves
const COL=[-BAY*1.5-.6,-BAY/2,BAY/2,BAY*1.5+.6];
const up=z=>.3+z*Math.tan(SL);
function sheds(add){
  const W=BAY*1.5+.6;
  within(k,SH,()=>{
    put(k,hewn(W*2,1.6,31/C(SL),.08),PALE,40,0,up(15.5)-.8/C(SL),15.5,-SL);
    note((x,y,z)=>Math.abs(x)<W&&z>0&&z<31.6&&y<up(z)&&y>up(z)-4.5,-W,W,0,32);
    for(const s of[-1,1]){blk(k,1.2,10,31.6,s*W,3.4,15.6,SAND);block(s*W,15.6,1.2,31.6,-3,8.4)}
    blk(k,W*2+1.32,8,1.2,0,9.2,31.46,SAND);block(0,31.4,W*2+1.2,1.2,2,13.2);
    blk(k,W*2,.6,.6,0,13.05,30.6,WOOD,0,0,0,.05,50); // closes the slit between that wall and the gables
    for(let i=0;i<4;i++)for(let j=0;j<6;j++){const x=COL[i],z=2+j*5.6,y=i%3?up(z)-.1:8.3;if(i==2&&j==2){K.fallen(k,x+1,z,.5,.5,3,2.2,up(z));continue}column(k,x,y,z,.55,12.6-y,{ry:0});}
    for(let i=0;i<4;i++){const x=COL[i];blk(k,.9,.7,30,x,12.9,16,WOOD,0,0,0,.05,50);block(x,16,.9,30,12.55,13.25)}
    // wooden rails for the keels to slide on
    for(let i=0;i<3;i++)for(const s of[-1,1])put(k,hewn(.35,.3,30/C(SL),.03),'#7d5f3a',50,(i-1)*BAY+s*.8,up(15.5)+.14,15.5,-SL);
  });
  for(let i=0;i<3;i++)within(k,frame((i-1)*(BAY+.9),i==1?15.6:15.55,13.2,0,SH),()=>roof(k,BAY+(i==1?.5:2.3),i==1?30:30.4,0,i==1?2.6:3,{c:tone(CLAY,i,.08)}));
}
const slip=(i,z,y=.45)=>m4(SH.x,0,SH.z,0,SH.ry).multiply(m4((i-1)*BAY,up(z)+y,z,-SL,0,0));
// a picture in stone and gold: a ship under full sail with the trident on it, oars out, between two dolphins, over the waves
function relief(){
  const flat=(P,c,z,d=.12,kd=47)=>{const s=new T.Shape;P.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));s.closePath();put(k,new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false}),c,kd,0,0,z)};
  box(k,8.6,5,.2,0,0,0,'#2f6f86',.05);
  for(const s of[-1,1]){box(k,9.1,.3,.42,0,s*2.5,.06,GOLD,.05,43);box(k,.3,5.02,.42,s*4.4,0,.06,GOLD,.05,43)}
  // the sun behind her
  k.at(-2.6,1.35,.1,0,()=>{put(k,new T.CylinderGeometry(.46,.46,.1,low?14:28),GOLD,43,0,0,.05,PI/2);for(let i=0;i<12;i++)box(k,.07,.26,.07,S(i*TAU/12)*.68,C(i*TAU/12)*.68,.05,GOLD,.01,43,0)});
  // hull, with a high curled stern and a ram
  flat([[-2.2,-.5],[-2.75,.35],[-2.6,.75],[-2.3,.35],[-1.9,.02],[1.9,.02],[2.35,.3],[2.6,.72],[2.72,.6],[2.45,-.25],[3,-.72],[2.2,-.86],[-1.6,-.86]],'#8c3a2c',.1,.2);
  box(k,4.2,.12,.14,.02,-.08,.32,GOLD,.02,43);
  put(k,new T.CylinderGeometry(.17,.17,.05,14),'#f3ead2',47,2.05,-.33,.31,PI/2);put(k,new T.CylinderGeometry(.08,.08,.07,10),'#1d2a30',47,2.05,-.33,.32,PI/2);
  for(let i=0;i<9;i++)k.st([-1.6+i*.4,-.4,.33],[-1.95+i*.4,-1.4,.36],.035,'#e2c48a',5);
  // mast, sail and trident
  k.st([.1,0,.2],[.1,2.2,.2],.07,'#5a3f27',6);k.st([-1.5,1.95,.24],[1.7,1.95,.24],.06,'#5a3f27',6);
  flat([[-1.4,1.92],[1.6,1.92],[1.42,.5],[.1,.34],[-1.22,.5]],'#f3ead2',.24,.1);
  k.st([.1,.55,.38],[.1,1.75,.38],.045,GOLD,6);k.st([-.32,1.18,.38],[.52,1.18,.38],.045,GOLD,6);for(const s of[-1,1])k.st([.1+s*.42,1.18,.38],[.1+s*.42,1.62,.38],.045,GOLD,6);
  for(const s of[-1,1])k.st([s*2.35,.4,.2],[.1,2.15,.2],.025,'#e2c48a',4);
  // two dolphins in gold, and the waves
  for(const s of[-1,1]){const[g]=dolphinG(),o=k.o;k.o=o.clone().multiply(k.m(s*3.35,-.55,.2,0,0,0,1,1,.35));k.add(g.scale(.5,.5,.5),GOLD,0,k.m(0,0,0,0,s>0?PI/2+PI/2:0,0),43);k.o=o}
  for(let j=0;j<3;j++){const P=[];for(let i=0;i<=(low?20:40);i++){const x=-4.2+i/(low?20:40)*8.4;P.push([x,-1.45-j*.34+.11*S(x*3.4+j*1.9),.16+j*.03])}k.pipe(P,.07,['#bfe3dc','#7fc4c4','#f3ead2'][j])}
}
function shedThings(o){
  within(k,SH,()=>{
    // the empty slip: kept free for the biggest ship of all. A stone picture of a great ship at sea hangs on the back wall, and the
    // blocks for her wide belly are ready
    k.at(BAY,9.4,30.74,PI,()=>relief());
    for(let i=0;i<4;i++)for(const s of[-1,1]){const z=6+i*4;k.st([BAY+s*1.5,up(z)+.1,z],[BAY+s*3.5,up(z)+1.7,z],.24,WOOD,6);k.st([BAY+s*3.4,up(z)-.1,z],[BAY+s*3.4,up(z)+1.7,z],.18,WOOD,6)}
    // what the others left behind. They were in a hurry, and in a good mood
    const x=BAY,y=z=>up(z);
    crate(k,x-3,y(24),24,1.2,.3);
    crate(k,x-1.6,y(25.4),25.4,.9,1);
    coil(k,x+2.8,y(22),22,.8,4);
    sack(k,x+3,y(26),26,1.2,4);
    for(let i=0;i<4;i++)amphora(k,x-3.4+i*.8,y(28.6),28.6,1,i);
    table(k,x+2.6,y(28)-.2,28,2.6,1.4,1.1,WOOD);
    for(let i=0;i<3;i++)cup(k,x+1.8+i*.6,y(28)+.9,28);
    for(let i=0;i<7;i++)k.st([-3.4+i*.18,y(27)+i%2*.2,27],[-3.2+i*.18,y(20)+i%2*.2+.1,20],.12,'#a58658',6);
    for(let i=0;i<3;i++)lantern(k,(i-1)*BAY,13.6,20,1.6,EMBER,i==1?16:12)
  })
}
const SHIPS=[
  [{L:25,B:4.5,D:5.4,c:WINE,mast:15,sail:1,id:3},m4(-17,.1,-9,.03,.62,.1)],
  [{L:23,B:4.3,D:5.2,c:TEAL,mast:9.5,id:8,gone:(z,y,s)=>s>0?Math.hypot((z-3.2)/2.7,(y-2.6)/1.9)-1+(n3(z*1.3,y*1.3,4)-.5)*.7:1},m4(17,-.2,-2,-.04,2.5,-.3)]
];
HARBOR.more.push(function*(o){
  low=o.small;
  const run=function*(n,p,r,f,see){k=o.open(n,p,r,see);f();yield o.part()};
  for(const[d,m]of SHIPS)yield*run('trader',[m.elements[12],6,m.elements[14]],19,()=>trader(d,m),240);
  // what the wave carried up into the village: a trader on her side, and a fishing boat on a roof
  const V=H.land;
  if(V){
    const[x,z,ry]=V.SHIP,y=V.ground(x,z);
    yield*run('ship in the village',[x,y+6,z],19,()=>trader({L:24,B:4.4,D:5.2,c:'#4f7d8c',mast:14,sail:1,id:5},m4(x,y+.9,z,.06,ry,.42)),190);
    const q=V.HOUSES.find(q=>!q.hurt&&q.k=='a'&&q.n<2&&q.i%2==0);
    if(q)yield*run('boat on a roof',[q.x,q.y+5,q.z],4,()=>boat(m4(q.x+.4,q.y+4.35,q.z,.05,q.ry+.7,.16),CLAY),200)
  }
  yield*run('sheds',[S(SA)*60,7,C(SA)*60],27,sheds);
  yield*run('warship',[S(SA)*58,6,C(SA)*58],22,()=>warship(slip(0,15.5).multiply(m4(0,0,0,0,PI))),170);
  yield*run('unfinished ship',[S(SA)*60,8,C(SA)*60],16,()=>skeleton(slip(1,17)),150);
  yield*run('shed things',[S(SA)*62,8,C(SA)*62],20,()=>shedThings(o),110);
  yield*run('small boats',[0,4,0],58,()=>{
    const b=H.kit.bed0;
    boat(m4(-31,b(-31,14)+.1,14,.05,.4,.25),SKY);
    boat(m4(9,b(9,26)+.1,26,0,2.1,-.3),CLAY);
    boat(m4(-6,b(-6,-31)+.1,-31,.06,1.2,.2),OCHRE);
    const[x,z]=at(-1.38,55);
    boat(m4(x,H.PLAN.quay+1.05,z,0,.3,PI),TEAL)
  },150);
  for(let i=0;i<(low?10:30);i++){
    const[,m]=SHIPS[i%2],a=hash(i,1)*TAU,r=5.6+hash(i,2)*2,q=new T.Vector3(S(a)*r*.9,0,C(a)*r*2.1).applyMatrix4(m);
    sprig(q.x,H.kit.bed0(q.x,q.z)-.05,q.z,hash(i,3),hash(i,4))
  }
});
return{SHIPS,SH,
  // for ships in other places (js/trireme.js). use(k,small) first: the Kit they are drawn in
  kit:{use(q,s){k=q;low=!!s},hull,deck,eyes,sail,pose,boxAt,rod,m4},
  // a trader for another place (js/undercity.js): into the kit K2, where m says
  make(K2,d,m){const o=k;k=K2;trader(d,m);k=o},
  inHold:i=>new T.Vector3(0,2.6,2).applyMatrix4(SHIPS[i][1])}
})();
